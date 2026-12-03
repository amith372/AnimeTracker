// The only thing screens touch to read or write library data — same role as the old SQLite-backed
// version, now backed directly by Supabase Postgres (no local mirror, see CLAUDE.md's "What this
// is"). Two kinds of exports, same split as before and for the same reason (React's reactivity is
// tied to the component lifecycle): `use*` hooks for reactive reads, built on TanStack Query
// instead of Drizzle's useLiveQuery; plain `async function`s for one-shot reads/writes, usable
// anywhere including non-component code (MalPushRepository, RecommendationRepository).
//
// The whole library is one query (`libraryKeys.library(userId)`), not one query per series —
// useSeries(id) below just selects out of it. That single cache entry is what `useCatchUp`
// (RecommendationRepository.ts) relies on for a stable object identity across renders; see
// useLibrary's comment.
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAccountSession } from '@/account/accountRepository';
import { supabase } from '@/account/supabaseClient';
import { currentUserId, requireUserId } from '@/account/session';
import type { ManualStatus, WatchState } from '@/domain/types';
import { dropReasonsColumn, type DropReason } from '@/domain/dropReason';
import { entriesToMarkWatched, type Series } from '@/domain/series';
import { consentDestination, CURRENT_PRIVACY_NOTICE_VERSION } from '@/domain/consentGate';
import { readDeviceConsentAt } from './deviceConsent';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
import { libraryKeys, queryClient } from './queryClient';
import { UserFacingError } from './errorMessage';
import {
  ENTRY_COLUMNS,
  SERIES_COLUMNS,
  fullyWatchedArcKeys,
  groupRows,
  nextArcWatchState,
  reviseSeriesEntries,
  reviseSeriesManualStatus,
  toSeriesPayload,
  type SeriesEntryRow,
  type SeriesRow,
} from './seriesMapping';

/** Every write below goes through this rather than currentUserId: a write with no signed-in owner
 * is a real error, not a guest's normal "nothing to show" state. Both live in
 * `src/account/session.ts` now — this file and ShareRepository had grown their own copies. */
const requireLibraryUserId = (): Promise<string> => requireUserId('Sign in to track shows.');

async function fetchLibrary(userId: string): Promise<Series[]> {
  const [seriesRes, entryRes] = await Promise.all([
    // Neither filters on the deleted_at column: deletes here are hard deletes and nothing in the
    // app has ever written that column (SPECS.md's Data model says so of the whole group of
    // sync-engine leftovers). A filter on a column that is null in every row is a clause the
    // planner carries for nothing, and worse, it reads as if soft deletes were a thing here.
    supabase.from('series').select(SERIES_COLUMNS).eq('user_id', userId).order('title'),
    supabase.from('series_entries').select(ENTRY_COLUMNS).eq('user_id', userId),
  ]);
  if (seriesRes.error) throw seriesRes.error;
  if (entryRes.error) throw entryRes.error;
  return groupRows(seriesRes.data as unknown as SeriesRow[], entryRes.data as unknown as SeriesEntryRow[]);
}

/**
 * Reactive whole-library read. Unlike the old SQLite version this can genuinely be "loading" (a
 * network fetch, not a local read), so unlike useAllSeries below this reports that explicitly —
 * screens that would otherwise flash "Nothing here yet" on every cold start (the Library screen)
 * should use this, not useAllSeries.
 */
export function useLibrary(): { series: Series[]; isLoading: boolean; error: Error | null } {
  const { session, loading: sessionLoading } = useAccountSession();
  const userId = session?.user.id ?? null;
  const query = useQuery({
    queryKey: libraryKeys.library(userId ?? 'anonymous'),
    queryFn: () => fetchLibrary(userId!),
    enabled: !!userId,
  });
  if (sessionLoading) return { series: [], isLoading: true, error: null };
  if (!userId) return { series: [], isLoading: false, error: null };
  return { series: query.data ?? [], isLoading: query.isPending, error: query.error as Error | null };
}

/** Reactive whole-library read for callers that don't need to distinguish "loading" from "empty"
 * (tracked-id filtering) — see useLibrary for the screens that do need to. */
export function useAllSeries(): Series[] {
  return useLibrary().series;
}

/**
 * Reactive read of one series by id, for the Detail screen — selects out of the same cached
 * library query useLibrary/useAllSeries use, rather than a separate network round trip.
 *
 * Reports loading and error alongside the series rather than collapsing all three into `null`:
 * a failed library read made this return null, which the screen rendered as "Not found" — telling
 * the user the show had been deleted when the network had merely dropped.
 */
export function useSeries(id: string): { series: Series | null; isLoading: boolean; error: Error | null } {
  const { series, isLoading, error } = useLibrary();
  return { series: series.find((s) => s.id === id) ?? null, isLoading, error };
}

/** Forces a fresh read of the library — what the retry affordance on a failed read calls. Exported
 * rather than having screens reach into queryClient/libraryKeys themselves, so the key stays owned
 * by this module. */
export async function refetchLibrary(): Promise<void> {
  const userId = await currentUserId();
  if (!userId) return;
  await queryClient.invalidateQueries({ queryKey: libraryKeys.library(userId) });
}

/** One-shot read for non-component contexts (Recommendations, Push to MAL). Reuses the cached
 * library query via fetchQuery rather than issuing a redundant round trip, so what gets pushed to
 * MAL matches exactly what's on screen. Returns [] for a guest — this is a read, not a write, so
 * "nothing to show" is the correct answer rather than an error. */
export async function getAllSeriesOnce(): Promise<Series[]> {
  const userId = await currentUserId();
  if (!userId) return [];
  return queryClient.fetchQuery({ queryKey: libraryKeys.library(userId), queryFn: () => fetchLibrary(userId) });
}

/** Reactive set of every MAL id already tracked (any season/movie in any series) — Discover uses
 * this to filter out results the user already has, whole series at a time. */
export function useTrackedMalIds(): Set<number> {
  const series = useAllSeries();
  return useMemo(() => new Set(series.flatMap((s) => s.entries.map((e) => e.malId))), [series]);
}

/**
 * Applies an optimistic update to the cached library immediately, then commits the real write.
 * On failure the optimistic change is rolled back and the error re-thrown — callers (screens) are
 * expected to catch it and show feedback (see app/series/[id].tsx's runWrite).
 *
 * No onSettled refetch on success: the server's post-write state is byte-identical to the
 * optimistic one (same fields the write actually changed), and Realtime's echo of this device's
 * own write triggers realtime.ts's debounced invalidate anyway — an immediate refetch per write
 * would mean, e.g., 12 redundant round trips for a 12-season "mark all watched".
 */
async function optimisticLibraryUpdate(
  apply: (current: Series[]) => Series[],
  commit: (userId: string) => Promise<void>,
): Promise<void> {
  const userId = await requireLibraryUserId();
  const key = libraryKeys.library(userId);
  await queryClient.cancelQueries({ queryKey: key });
  const previous = queryClient.getQueryData<Series[]>(key);
  queryClient.setQueryData<Series[]>(key, (current) => apply(current ?? []));
  try {
    await commit(userId);
  } catch (e) {
    rollbackLibrary(key, previous);
    throw e;
  }
}

/**
 * Puts the cached library back the way it was before an optimistic update that then failed.
 *
 * The `undefined` branch is the whole reason this is a function (build_plan.md 26f).
 * `setQueryData` returns early on an `undefined` value rather than clearing the entry — read in
 * `@tanstack/query-core@5.101.4`'s `queryClient.js`, `if (data === void 0) return void 0` — so
 * rolling back with a bare `setQueryData(key, previous)` is a **silent no-op** exactly when there
 * was no cached library to begin with, leaving the optimistic value in place as though the write
 * had succeeded. Removing the entry restores what "no cached library" means, and the next read
 * fetches from Postgres; writing `[]` instead would trade a wrong library for an empty one, which
 * is a different lie, not a fix. `Series[]` has no value that means "unknown", which is why
 * ShareRepository's rollbacks can get away with `?? null` and this one cannot.
 *
 * No reachable path hits that branch today — every write renders behind `useLibrary`, and
 * `getAllSeriesOnce` goes through `fetchQuery`, so the entry exists by the time anything can fail.
 * It is fixed as a latent class rather than a live bug: the next screen that writes before reading
 * would inherit it, and nothing in the file said so.
 */
function rollbackLibrary(key: readonly unknown[], previous: Series[] | undefined): void {
  if (previous === undefined) queryClient.removeQueries({ queryKey: key, exact: true });
  else queryClient.setQueryData<Series[]>(key, previous);
}

/** Sets one entry's watch state — what tap-to-mark and the "won't watch" toggle both write. */
export async function setEntryWatchState(entryId: string, watchState: WatchState): Promise<void> {
  await optimisticLibraryUpdate(
    (current) =>
      current.map((s) => {
        if (!s.entries.some((e) => e.id === entryId)) return s;
        const entries = s.entries.map((e) => (e.id === entryId ? { ...e, watchState } : e));
        return reviseSeriesEntries(s, entries);
      }),
    async () => {
      const { error } = await supabase.from('series_entries').update({ watch_state: watchState }).eq('id', entryId);
      if (error) throw error;
    },
  );
}

/**
 * Toggles one arc's checkbox for the one entry that has arcs (see domain/arcs.ts), and keeps the
 * entry's real watchState derived from the resulting set: WATCHED once every arc is checked,
 * UNWATCHED otherwise. Reads the entry's current watchedArcKeys from the already-cached library
 * instead of a separate SELECT (the whole library is already in memory client-side, unlike the old
 * SQLite version which had to query for it).
 */
export async function setArcWatched(entryId: string, arcKey: string, watched: boolean): Promise<void> {
  const userId = await requireLibraryUserId();
  const cached = queryClient.getQueryData<Series[]>(libraryKeys.library(userId)) ?? [];
  let malId: number | null = null;
  let nextKeys: string[] = [];
  for (const s of cached) {
    const entry = s.entries.find((e) => e.id === entryId);
    if (!entry) continue;
    malId = entry.malId;
    const keys = new Set(entry.watchedArcKeys ?? []);
    if (watched) keys.add(arcKey);
    else keys.delete(arcKey);
    nextKeys = Array.from(keys);
    break;
  }
  if (malId === null) return; // entry not found in cache — nothing to do
  const nextWatchState = nextArcWatchState(malId, nextKeys);

  await optimisticLibraryUpdate(
    (current) =>
      current.map((s) => {
        if (!s.entries.some((e) => e.id === entryId)) return s;
        const entries = s.entries.map((e) =>
          e.id === entryId ? { ...e, watchedArcKeys: nextKeys, watchState: nextWatchState } : e,
        );
        return reviseSeriesEntries(s, entries);
      }),
    async () => {
      const { error } = await supabase
        .from('series_entries')
        .update({ watched_arc_keys: nextKeys, watch_state: nextWatchState })
        .eq('id', entryId);
      if (error) throw error;
    },
  );
}

/**
 * Marks every still-unwatched entry of one series as `WATCHED` in **one** write — the "I've
 * watched everything" action on the reconcile review surface
 * (prd/5-reconcile-at-scale.md §8 step 4, criterion 3: finishing a multi-season show costs one
 * action, not one per season).
 *
 * A single statement rather than a loop of `setEntryWatchState` calls, which is the whole point:
 * since the Phase 12 cutover every write is a network round trip with its own optimistic update,
 * its own rollback and its own Realtime echo, so a 6-season show was six of each. One update, one
 * optimistic change, one rollback. build_plan.md plan 14 asked for exactly this, once, because the
 * same action is wanted on three more screens (the Add dialog, the drop dialog) and four
 * hand-built copies are four chances for them to disagree about what "all" means.
 *
 * *What* it marks is `entriesToMarkWatched`'s decision, not this function's — seasons and movies
 * both, `WONT_WATCH` never. See that function for why each exclusion matters.
 *
 * Deliberately not behind a confirmation dialog: a review pass over 48 shows is 48 dialogs, which
 * is the friction this whole feature exists to remove. What makes that safe is that the row stays
 * on the review surface after the action, with its per-entry checkboxes live, so a misfire is
 * undone by unticking rather than by a snackbar that has already gone.
 *
 * Returns how many entries it actually flipped, so a caller can say so. 0 is usually "nothing was
 * outstanding", in which case no round trip is made at all — and since plan 26b it can also mean
 * the server found none of the rows still there, which a caller wording it as "nothing left to
 * mark" reads correctly either way.
 */
export async function markAllEntriesWatched(seriesId: string): Promise<number> {
  const userId = await requireLibraryUserId();
  // Read off the cached library rather than a SELECT: the whole library is already in memory
  // (useLibrary's single query), same reasoning as setArcWatched above.
  const cached = queryClient.getQueryData<Series[]>(libraryKeys.library(userId)) ?? [];
  const series = cached.find((s) => s.id === seriesId);
  if (!series) return 0;
  const targets = entriesToMarkWatched(series.entries);
  if (targets.length === 0) return 0;

  // The entries tracked by arc need their arc set filled in too, or they'd read WATCHED with every
  // arc unticked — see fullyWatchedArcKeys. They cannot share the bulk update, because each
  // carries its own key list and one statement can only set one value (in practice there is at
  // most one such entry per series — One Piece is the only arc-tracked id).
  const arcKeysByEntryId = new Map<string, string[]>();
  for (const e of targets) {
    const keys = fullyWatchedArcKeys(e.malId);
    if (keys) arcKeysByEntryId.set(e.id, keys);
  }
  const plainIds = targets.filter((e) => !arcKeysByEntryId.has(e.id)).map((e) => e.id);
  const targetIds = new Set(targets.map((e) => e.id));

  // What the server says it changed, read back out of the commit closure. Reported instead of
  // `targets.length` so the count can never claim more than happened — a row deleted on another
  // device between the cache read above and this call simply is not there to update.
  let updated = 0;
  await optimisticLibraryUpdate(
    (current) =>
      current.map((s) => {
        if (s.id !== seriesId) return s;
        const entries = s.entries.map((e) =>
          targetIds.has(e.id)
            ? { ...e, watchState: 'WATCHED' as WatchState, watchedArcKeys: arcKeysByEntryId.get(e.id) ?? e.watchedArcKeys }
            : e,
        );
        return reviseSeriesEntries(s, entries);
      }),
    // One RPC, one transaction — plan 26b. This was two statements issued back to back, and
    // because optimisticLibraryUpdate rolls the whole library back on any throw, a failure of the
    // second after the first had committed redrew every row unwatched and told the user nothing
    // had saved, while the first write's rows really were watched on the server. Either both land
    // or neither does, which is a transaction, which is the database's job and not the client's.
    // See supabase/migrations/20261023010000_mark_entries_watched.sql for the whole reasoning.
    async () => {
      const { data, error } = await supabase.rpc('mark_entries_watched', {
        p_plain_ids: plainIds,
        p_arc: [...arcKeysByEntryId].map(([id, keys]) => ({ id, keys })),
      });
      if (error) throw error;
      updated = typeof data === 'number' ? data : 0;
    },
  );
  return updated;
}

/**
 * Stamps `series.reconcile_reviewed_at` — the "looks right" dismissal that takes one show out of
 * the reconcile queue for good (prd/5-reconcile-at-scale.md §3, §7 q2).
 *
 * This is the only thing that writes that column, and it is what lets the queue *drain*:
 * `WATCHED_PARTIAL` is also a perfectly normal steady state (you genuinely are 3 of 5 through
 * something), so without a dismissal every half-watched show would nag forever and the banner's
 * number could never reach zero. Nothing clears it again — a season the monthly sync adds to a
 * dismissed show does not re-queue it (§7 q5: `new_season_available` already carries that message,
 * and it is a different one).
 *
 * A timestamp rather than a boolean so "when did I last confirm this" stays answerable, matching
 * `initial_import_completed_at`'s shape. Optimistic like every other write here, which matters
 * because the row leaves the queue the moment this lands.
 */
export async function dismissReconcileReview(seriesId: string): Promise<void> {
  const reviewedAt = new Date().toISOString();
  await optimisticLibraryUpdate(
    (current) =>
      current.map((s) =>
        s.id === seriesId ? { ...s, reconcileReviewedAtEpochMillis: Date.parse(reviewedAt) } : s,
      ),
    async () => {
      const { error } = await supabase.from('series').update({ reconcile_reviewed_at: reviewedAt }).eq('id', seriesId);
      if (error) throw error;
    },
  );
}

/** Flips a series' "liked" flag — feeds into recommendation scoring (Phase 6). */
export async function setSeriesLiked(seriesId: string, liked: boolean): Promise<void> {
  await optimisticLibraryUpdate(
    (current) => current.map((s) => (s.id === seriesId ? { ...s, liked } : s)),
    async () => {
      const { error } = await supabase.from('series').update({ liked }).eq('id', seriesId);
      if (error) throw error;
    },
  );
}

/**
 * Sets (or clears) the user's manual status override for a series — SPECS.md §5's "Edit status",
 * and the only way to reach WATCHED_FORGOT, which has no MAL equivalent. Writing `NONE` clears the
 * override so status goes back to being derived from which seasons are watched.
 *
 * Purely local-to-this-write, like every status write in this app: we never PATCH/PUT/DELETE back
 * to MAL (see SPECS.md §8 for the one deliberate exception, Push).
 */
export async function setSeriesManualStatus(seriesId: string, manualStatus: ManualStatus): Promise<void> {
  await optimisticLibraryUpdate(
    (current) => current.map((s) => (s.id === seriesId ? reviseSeriesManualStatus(s, manualStatus) : s)),
    async () => {
      const { error } = await supabase.from('series').update({ manual_status: manualStatus }).eq('id', seriesId);
      if (error) throw error;
    },
  );
}

/**
 * Records — or clears — why a series was dropped. The reason chips on the Series Detail screen's
 * drop sheet (`src/components/DropSheet.tsx`, prd/7-how-far-and-why.md §8 step 5); the Add
 * dialog's own path writes its reasons through `add_series` instead, since nothing is in the
 * library to update yet.
 *
 * **Deliberately independent of `manual_status`**, as a separate write and with no constraint
 * between the two columns (§7 q6): a reason is a historical verdict, re-dropping is common, and
 * `tasteBucketOf` only reads one for a series currently in the dropped bucket — so a reason left
 * on an un-dropped show is inert rather than wrong. Clearing it on every status change would mean
 * a second write path hanging off a control that has none.
 *
 * **The whole set every time, not one chip** (plan 40, prd/26): the caller hands over the set it
 * wants the row to hold, which `toggleDropReason` has already produced from the set on screen.
 * Last write wins on the whole array, as it does on every other column, and two devices toggling
 * different chips at once agree once Realtime invalidates — no per-element merge, deliberately,
 * because that is a sync engine and this app does not have one (prd/26's edge cases).
 *
 * **`dropReasonsColumn` decides what the column holds**, shared with `toSeriesPayload`: `[]`
 * becomes NULL, because the column's `check` forbids an empty array and sending one would be a
 * rejected write rather than a tidier "none". It canonicalises too, so this function does not have
 * to trust that its caller did — and the optimistic update stores `column ?? []`, so the cache
 * holds the domain's spelling of nothing while the row holds Postgres'.
 *
 * The optimistic update stores the canonical set too, so the chips redraw from the same value
 * Postgres is about to hold rather than from the caller's ordering. A rejected write rolls back to
 * the *previous* set rather than to empty — `optimisticLibraryUpdate` does that by construction,
 * since it snapshots the cache rather than diffing it.
 */
export async function setSeriesDropReasons(
  seriesId: string,
  dropReasons: readonly DropReason[],
): Promise<void> {
  const column = dropReasonsColumn(dropReasons);
  await optimisticLibraryUpdate(
    (current) => current.map((s) => (s.id === seriesId ? { ...s, dropReasons: column ?? [] } : s)),
    async () => {
      const { error } = await supabase.from('series').update({ drop_reasons: column }).eq('id', seriesId);
      if (error) throw error;
    },
  );
}

/** Clears the "new season!" flag — called when the user opens that series' Detail screen. */
export async function clearNewSeasonAvailable(seriesId: string): Promise<void> {
  await optimisticLibraryUpdate(
    (current) => current.map((s) => (s.id === seriesId ? { ...s, newSeasonAvailable: false } : s)),
    async () => {
      const { error } = await supabase.from('series').update({ new_season_available: false }).eq('id', seriesId);
      if (error) throw error;
    },
  );
}

/**
 * Removes one series from the library entirely — the only delete the client can make against the
 * library at all, since prd/5-reconcile-at-scale.md step 5 dropped the whole-library reseed RPC
 * this file used to call. A wipe now exists in exactly one place, the delete-account Edge Function,
 * which is Account → delete everything and names what it is taking;
 * __tests__/noLibraryWipe.test.ts is what keeps that true, including by rejecting a delete here
 * that is filtered by anything other than this one series' id.
 *
 * A hard delete, matching how deletes already work here (`deleted_at` is a leftover column from the
 * retired sync engine, read by nothing — see SPECS.md's Data model). The `series_entries` rows go
 * with it via the FK's `on delete cascade`, so this is a single round trip.
 *
 * Optimistic like every other write, which matters more here than elsewhere: the user is watching
 * the row they just removed, and waiting on a network round trip before it disappears reads as a
 * broken tap. A failure puts the whole series back and re-throws for the screen to report.
 *
 * Nothing is sent to MyAnimeList — removing a show here never touches the user's real MAL list
 * (SPECS.md §8 scopes the one write path to statuses, deliberately excluding deletes).
 */
export async function deleteSeries(seriesId: string): Promise<void> {
  await optimisticLibraryUpdate(
    (current) => current.filter((s) => s.id !== seriesId),
    async () => {
      const { error } = await supabase.from('series').delete().eq('id', seriesId);
      if (error) throw error;
    },
  );
}

/**
 * Adds a single new series (from Discover/Recommendations) without touching the rest of the
 * library, via the `add_series` RPC (series + entries in one round trip — see that function's
 * migration comment: a series row with no entries would derive as "Watched" and be unfixable from
 * the UI). Returns the new series' server-assigned id, so a caller navigating straight from a
 * not-yet-tracked preview into the real Detail screen knows which id to push to.
 */
export async function addSeries(item: ReconcileSeries): Promise<string> {
  const userId = await requireLibraryUserId();
  const { data, error } = await supabase.rpc('add_series', { payload: toSeriesPayload(item) });
  if (error) {
    // unique(user_id, root_mal_id) — the show is already tracked. Surface a message worth showing
    // rather than a raw Postgres error code.
    if (error.code === '23505') throw new UserFacingError('This show is already in your library.');
    throw error;
  }
  await queryClient.invalidateQueries({ queryKey: libraryKeys.library(userId) });
  return data as string;
}

/**
 * Inserts several new series at once, leaving the rest of the library untouched — the additive MAL
 * sync's write path (see ImportRepository.runAdditiveSync).
 *
 * Calls the `add_series` RPC directly rather than looping addSeries(): that wrapper invalidates the
 * library query on every call, which for a batch would mean N refetches of the whole library for
 * one user action. One invalidation at the end instead.
 *
 * Best-effort per series, matching how Import/Discover/Push already treat batches — one show MAL
 * returned something odd for shouldn't cost the user the other nineteen. A 23505 is counted as
 * neither added nor failed: unique(user_id, root_mal_id) means the show is already there, which is
 * the desired end state, not an error worth reporting.
 */
export async function addImportedSeries(items: ReconcileSeries[]): Promise<{ added: number; failed: number }> {
  const userId = await requireLibraryUserId();
  let added = 0;
  let failed = 0;
  for (const item of items) {
    const { error } = await supabase.rpc('add_series', { payload: toSeriesPayload(item) });
    if (!error) added++;
    else if (error.code !== '23505') failed++;
  }
  await queryClient.invalidateQueries({ queryKey: libraryKeys.library(userId) });
  return { added, failed };
}

// Both of the app's cold-start gates read off this one row, in one request: whether onboarding
// import has run, and whether the privacy notice has been accepted (plan 1 step 5½, see
// supabase/migrations/20261011000000_privacy_consent.sql for why consent lives on this row rather
// than in a table of its own). Two queries would mean two sequential network hops before the
// Library can draw anything, and with no local database there is nothing to draw in the meantime.
async function fetchLibraryMeta(userId: string): Promise<LibraryMeta> {
  const { data, error } = await supabase
    .from('user_library_meta')
    .select('initial_import_completed_at, privacy_consented_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return {
    initialImportCompletedAt: data?.initial_import_completed_at ?? null,
    privacyConsentedAt: data?.privacy_consented_at ?? null,
  };
}

interface LibraryMeta {
  initialImportCompletedAt: string | null;
  privacyConsentedAt: string | null;
}

/** Marks onboarding import as done — see supabase/migrations/20260812000000_direct_postgres.sql's
 * user_library_meta table, the server-side (per-account, not per-device) replacement for the old
 * local-only sync_meta. Also stamps last_sync_at, matching what the old recordSyncRun did. */
export async function markInitialImportComplete(): Promise<void> {
  const userId = await requireLibraryUserId();
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('user_library_meta')
    .upsert({ user_id: userId, initial_import_completed_at: now, last_sync_at: now });
  if (error) throw error;
  // setQueryData, NOT invalidateQueries — invalidating caused a full re-import loop. At this point
  // the caller (onboarding/import.tsx's save) is about to router.replace('/'), so the Library
  // screen is unmounted and this query is *inactive*: invalidation therefore only marks it stale
  // without refetching. The Library then remounts, TanStack synchronously hands back the stale
  // cached value from before the import (initialImportCompletedAt: null) while refetching in the
  // background, and because that's cached-but-stale rather than absent, `isPending` is false — so
  // useHasCompletedInitialImport returns false, the gate redirects straight back to reconcile, and
  // the whole MAL import runs again before the fresh value ever lands. We know exactly what we just
  // wrote, so write it into the cache and skip the round trip entirely.
  //
  // Merged into whatever is cached rather than replacing it, since this row now carries the
  // privacy-consent gate too: writing a bare object here would blank privacyConsentedAt and bounce
  // the user who just finished importing straight back to the notice they already accepted.
  queryClient.setQueryData<LibraryMeta>(libraryKeys.meta(userId), (previous) => ({
    privacyConsentedAt: previous?.privacyConsentedAt ?? null,
    initialImportCompletedAt: now,
  }));
}

/**
 * Records that the user accepted the privacy notice (plan 1 step 5½). Upsert, not update: a brand
 * new account has no user_library_meta row yet, and consent is the first thing written to it —
 * before the import that normally creates it.
 *
 * Same setQueryData-not-invalidate reasoning as markInitialImportComplete above, and for the same
 * concrete reason: the caller navigates away immediately, so an invalidation of this now-inactive
 * query would only mark it stale, and the gate would re-read the pre-consent value on remount and
 * send the user back to the notice they just accepted.
 */
export async function markPrivacyConsent(): Promise<void> {
  const userId = await requireLibraryUserId();
  const now = new Date().toISOString();
  const { error } = await supabase
    .from('user_library_meta')
    .upsert({ user_id: userId, privacy_consented_at: now });
  if (error) throw error;
  queryClient.setQueryData<LibraryMeta>(libraryKeys.meta(userId), (previous) => ({
    initialImportCompletedAt: previous?.initialImportCompletedAt ?? null,
    privacyConsentedAt: now,
  }));
}

/**
 * Moves a device-level acceptance onto the account, if and only if the account has none — plan 34
 * step 2 / prd/18-consent-before-signup.md.
 *
 * The notice can now be accepted before any account exists (§4(f) wants it displayed and consented
 * to *before* sign-up), and that acceptance is held in `deviceConsent.ts` because there is no
 * `user_id` to key a row by yet. This is the other end of that: once a session appears, the
 * pending acceptance becomes the account's `privacy_consented_at`.
 *
 * **It routes through `consentDestination()` rather than testing the two conditions itself**, so
 * there is exactly one module that decides what the pair of records means. The row that matters is
 * the one where both are present: `markPrivacyConsent()` upserts `now`, so a flush that fired on
 * every sign-in would quietly replace the original consent date with today's, invisibly — nothing
 * in the client renders a consent date at all, so what it protects is §4(b)'s records duty
 * (prd/18 criterion 2, prd/35 criterion 3). `hasSession: true` is passed as a literal because the
 * caller only reaches this with a session in hand.
 *
 * **The argument is a notice version rather than a boolean as of plan 49 step 5 / prd/35**, which
 * is the signature change that whole step is: what the gate asks is no longer "has this account
 * consented" but "to which notice", because §14 keeps data under the rules in force when it was
 * collected. `null` means the account carries no version — behind, never "never accepted" — and is
 * what every caller passes today, there being no column read and nothing writing one yet. **The
 * write this still performs is q5 (b), the trap**, and it is reachable only because no caller can
 * yet pass a version that would flush an account that already has a stamp; **step 6 is where
 * `markPrivacyConsent()` becomes earliest-preserving** and writes `privacy_notice_version` plus
 * `privacy_notice_accepted_at` instead of overwriting `privacy_consented_at`.
 *
 * Returns whether it wrote, for the caller's own bookkeeping; a caller that does not care can
 * ignore it. Errors are **not** caught here: a failed write leaves the account without a stamp, and
 * the existing post-session gate then sends the user to the notice, where Accept writes directly
 * and reports its own failure. That degradation path is the behaviour the app already has, which is
 * why this needs no error UI of its own.
 */
export async function flushPendingPrivacyConsent(accountAcceptedVersion: number | null): Promise<boolean> {
  const deviceAcceptedAt = await readDeviceConsentAt();
  const destination = consentDestination({
    hasSession: true,
    deviceAcceptedAt,
    // The device record still holds one bare ISO string, so its version is the current one wherever
    // the record exists at all — the same placeholder app/(tabs)/index.tsx's gate passes, replaced
    // by step 7's structured record. Mapping it any other way here would make a present record read
    // as behind, and nothing can clear that until step 6 writes a version.
    deviceAcceptedVersion: deviceAcceptedAt ? CURRENT_PRIVACY_NOTICE_VERSION : null,
    accountAcceptedVersion,
  });
  if (destination !== 'flush') {
    return false;
  }
  await markPrivacyConsent();
  return true;
}

/**
 * The consent timestamp itself, read once — not the boolean usePrivacyConsent() gives a gate.
 * buildTastePayload (plan 1 step 6) wants the value rather than a yes/no because it refuses to
 * build a payload without one, and "the gate said yes" is a weaker thing to hold than the stamp
 * that says when. Reads through the TanStack cache the two cold-start gates already populated, so
 * on the normal path this costs no round trip.
 */
export async function getPrivacyConsentedAtOnce(): Promise<string | null> {
  const userId = await currentUserId();
  if (!userId) return null;
  const meta = await queryClient.ensureQueryData({
    queryKey: libraryKeys.meta(userId),
    queryFn: () => fetchLibraryMeta(userId),
  });
  return meta.privacyConsentedAt;
}

/**
 * Stamps `last_sync_at` only, for the additive sync's "we checked MAL just now" bookkeeping.
 * Deliberately not markInitialImportComplete(), which also writes initial_import_completed_at —
 * that column is the Library-vs-Reconcile onboarding gate and must keep its original timestamp.
 * Best-effort: failing to record when we last looked must not fail a sync that already inserted.
 */
export async function markLastSync(): Promise<void> {
  const userId = await currentUserId();
  if (!userId) return;
  await supabase.from('user_library_meta').upsert({ user_id: userId, last_sync_at: new Date().toISOString() });
}

/** Reactive check for whether onboarding import has completed — gates Library vs. Reconcile.
 * Tri-state preserved from the old hook: null means "still loading/unknown", not "no". */
export function useHasCompletedInitialImport(): boolean | null {
  return useLibraryMetaFlag((meta) => meta.initialImportCompletedAt != null);
}

/** Reactive check for whether this account has accepted the privacy notice — gates the whole app
 * (app/(tabs)/index.tsx), since §4(f) ties consent to the policy generally and not to one feature.
 * Tri-state like the import gate: null is "unknown yet", which must not be read as "no" or a
 * consented user flashes the notice on every cold start. */
export function usePrivacyConsent(): boolean | null {
  return useLibraryMetaFlag((meta) => meta.privacyConsentedAt != null);
}

/** The shared half of the two gates above: one query over the singleton meta row, read through a
 * selector. Both hooks mount the same query key, so the two gates on the Library screen cost one
 * request between them, not one each. */
function useLibraryMetaFlag(select: (meta: LibraryMeta) => boolean): boolean | null {
  const { session, loading: sessionLoading } = useAccountSession();
  const userId = session?.user.id ?? null;
  const query = useQuery({
    queryKey: libraryKeys.meta(userId ?? 'anonymous'),
    queryFn: () => fetchLibraryMeta(userId!),
    enabled: !!userId,
  });
  if (sessionLoading || !userId) return null;
  // A failed read answers "unknown", not "no" — the caller renders a spinner for null, which beats
  // either gate firing on a dropped connection (sending a user who has already imported back
  // through reconcile, or re-showing a notice they accepted).
  if (query.isPending || !query.data) return null;
  return select(query.data);
}
