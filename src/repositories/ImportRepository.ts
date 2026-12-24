// Pulls the user's full MAL list, groups it into series via the same groupIntoSeries() algorithm
// used since Phase 1, and produces the ReconcileSeries list its caller writes. Nothing is written
// to Postgres here — both callers do that themselves (addImportedSeries), the first-run import
// immediately and the additive sync once the user has ticked what they want.
//
// Phase 8 moved the list fetch and the per-anime detail fetches server-side (they need the user's
// MAL token, and the Client ID, neither of which the client holds) — see supabase/functions/
// mal-import. groupIntoSeries and the DTO-to-ReconcileSeries mapping stay here, deliberately:
// that's real domain logic (src/domain/seriesGrouping.ts), not something to duplicate into Deno
// (see SPECS.md §2, which states that split and cites CLAUDE.md's Conventions for it).
//
// That briefly made the whole import one opaque server call, which meant no "fetching details,
// N of M" progress — the reconcile screen just sat on "Fetching your MyAnimeList..." for the entire
// run. This file now drives the fetching itself again, in batches, purely so it can count them:
// ask for the list, then walk the relation closure asking for details a batch at a time, emitting
// FETCHING_DETAILS after each. The Edge Function answers "give me these DTOs" and nothing more, so
// the closure bookkeeping (which ids are still missing) lives here rather than there.
//
// Two entry points share that machinery: runImport (onboarding — the whole list) and
// runAdditiveSync (whatever's been added to the MAL list since). Both are now saved the same way,
// insert-only, alongside whatever the library already holds — the first-run import stopped being a
// destructive full replace in prd/5-reconcile-at-scale.md step 3, since an account can reach its
// first import with shows already in it (a guest who used Discover, then linked MAL) and a replace
// would silently eat every mark MAL cannot give back. See runAdditiveSync's own comment for why
// the app needs the second entry point at all.
import { callMalImportDetails, callMalImportList } from '@/api/edgeFunctions';
import type { AnimeDetailDto } from '@/api/malDataApi';
import { importedWatchState, mapMalListStatus, mergeSeriesManualStatus } from '@/domain/importStatus';
import { mapAiringStatus, type ReconcileEntry, type ReconcileSeries } from '@/domain/reconcileSeries';
import {
  groupIntoSeries,
  rejectSeriesOverlapping,
  retainSeriesOnUserList,
  type AnimeRelationInput,
  type GroupedSeries,
} from '@/domain/seriesGrouping';
import { displayTitle } from '@/domain/title';
import { untrackedListEntries, type ListedAnime, type UntrackedListEntry } from '@/domain/untrackedListEntries';
import { entryHalf } from '@/domain/types';
import { getAllSeriesOnce } from './AnimeRepository';

interface AnimeNodeDto {
  id: number;
  title: string;
  // Asked for by mal-import's list call ('list_status,num_episodes,media_type') and returned
  // untrimmed, so it rides along free — it is what lets this file say *why* a row produced nothing
  // without a second request. Optional because a field MAL declines to send is simply absent.
  media_type?: string;
}
interface AnimeListEntryDto {
  node: AnimeNodeDto;
  list_status: { status: string };
}

export type ImportProgress =
  | { kind: 'FETCHING_LIST' }
  | { kind: 'FETCHING_DETAILS'; completed: number; total: number }
  // `untracked` is the rows on the user's MAL list that produced no series at all — plan 54 step 3,
  // and the thing this import could not previously say. Always present, empty when there is nothing
  // to report, so no caller has to tell "none" from "not computed".
  | { kind: 'READY'; series: ReconcileSeries[]; untracked: UntrackedListEntry[] }
  | { kind: 'FAILED'; message: string };

// How many ids each mal-import 'details' call asks for. Small enough that the progress bar moves
// visibly and often, large enough that per-request overhead stays a rounding error next to the MAL
// calls themselves.
//
// **It must stay at or below the server's own cap**, which is `MAX_IDS_PER_REQUEST` in
// supabase/functions/_shared/importBudget.ts — 50 since plan 79, derived from the 150 s response
// deadline rather than chosen. The function **clamps** with `.slice` rather than refusing, so a
// batch above the cap would be truncated silently: the ids past it come back absent, and the code
// below reads an absent id as "MAL would not serve this" and never asks again, so shows would
// vanish from the grouping with nothing logged. 25 is well inside it and does not change here;
// `__tests__/importBudget.test.ts` asserts the ordering, because the two numbers live in files that
// cannot import each other.
const DETAIL_BATCH_SIZE = 25;

// Bounds the relation-closure walk, same guard the Edge Function used to hold: related_anime chains
// can be long, and a cycle or a very deep franchise shouldn't turn one import into hundreds of
// rounds. 5 passes has always been enough for real libraries.
const MAX_CLOSURE_PASSES = 5;

/**
 * Walks the related-anime closure out from `seedIds`, fetching details a batch at a time and
 * emitting FETCHING_DETAILS after each so the caller can render a real progress bar.
 *
 * Shared by both entry points below — the walk itself doesn't care whether it was seeded with the
 * user's whole MAL list (initial import) or just the entries they've added since (additive sync),
 * and duplicating the batching/cycle/unavailable bookkeeping for the second caller would be asking
 * for the two copies to drift.
 */
async function fetchDetailClosure(
  seedIds: number[],
  onProgress: (progress: ImportProgress) => void,
): Promise<{ detailById: Map<number, AnimeDetailDto>; lastError: unknown }> {
  const detailById = new Map<number, AnimeDetailDto>();
  // Ids MAL wouldn't return (404s on stale relation edges are common) — remembered so the closure
  // passes below don't re-request the same dead id every single pass.
  const unavailable = new Set<number>();
  let lastError: unknown = null;

  // `total` grows as each pass discovers more related ids, so the bar can move backwards slightly
  // when a new pass starts. That's honest — the real total genuinely isn't known until the closure
  // settles — and preferable to a bar that sits at 100% while work continues.
  let completed = 0;
  let total = seedIds.length;
  let queue = seedIds;

  onProgress({ kind: 'FETCHING_DETAILS', completed, total });

  for (let pass = 0; pass <= MAX_CLOSURE_PASSES; pass++) {
    const wanted = queue.filter((id) => !detailById.has(id) && !unavailable.has(id));
    if (wanted.length === 0) break;

    for (let i = 0; i < wanted.length; i += DETAIL_BATCH_SIZE) {
      const batch = wanted.slice(i, i + DETAIL_BATCH_SIZE);
      try {
        const { details } = await callMalImportDetails(batch);
        for (const [id, dto] of Object.entries(details)) detailById.set(Number(id), dto as AnimeDetailDto);
      } catch (e) {
        // One failed batch shouldn't abandon a long import — record it and carry on, same
        // best-effort stance the per-id fetches take. If *everything* fails, the callers' guard
        // turns that into a single clear error using this message.
        lastError = e;
      }
      // Anything still missing after its batch returned is one MAL wouldn't serve.
      for (const id of batch) if (!detailById.has(id)) unavailable.add(id);

      completed += batch.length;
      onProgress({ kind: 'FETCHING_DETAILS', completed, total });
    }

    // Next pass: every related id we've seen referenced but haven't resolved yet.
    const missing = new Set<number>();
    for (const detail of detailById.values()) {
      for (const related of detail.related_anime ?? []) {
        if (!detailById.has(related.node.id) && !unavailable.has(related.node.id)) missing.add(related.node.id);
      }
    }
    queue = Array.from(missing);
    total += queue.length;
  }

  return { detailById, lastError };
}

/** The user's whole MAL list, or null if the call failed (having already reported FAILED). */
async function fetchList(onProgress: (progress: ImportProgress) => void): Promise<AnimeListEntryDto[] | null> {
  onProgress({ kind: 'FETCHING_LIST' });
  try {
    const result = await callMalImportList();
    return result.entries as AnimeListEntryDto[];
  } catch (e) {
    onProgress({ kind: 'FAILED', message: describeError(e, 'fetching your list') });
    return null;
  }
}

/** Fetches + groups the user's MAL list, reporting progress via `onProgress` as it goes. */
export async function runImport(onProgress: (progress: ImportProgress) => void): Promise<void> {
  const entries = await fetchList(onProgress);
  if (entries === null) return;

  const { detailById, lastError } = await fetchDetailClosure(
    entries.map((entry) => entry.node.id),
    onProgress,
  );

  if (entries.length > 0 && detailById.size === 0) {
    onProgress({
      kind: 'FAILED',
      message: lastError
        ? describeError(lastError, 'fetching your list')
        : 'Could not reach MAL for any of your list.',
    });
    return;
  }

  const statusByMalId = new Map(entries.map((e) => [e.node.id, e.list_status.status]));
  const animeById = new Map<number, AnimeRelationInput>();
  for (const [id, dto] of detailById) animeById.set(id, toAnimeRelationInput(dto));

  // Grouping runs over the whole closure — including everything pulled in only to resolve
  // relations — so it has to be narrowed back down to series the user actually tracks before the
  // reconcile screen sees it. See retainSeriesOnUserList for why the walk stays wide.
  const grouped = retainSeriesOnUserList(groupIntoSeries(animeById), new Set(statusByMalId.keys()));
  const reconcileSeries = grouped.map((g) => toReconcileSeries(g, detailById, statusByMalId));

  onProgress({
    kind: 'READY',
    series: reconcileSeries,
    // The whole list against what came out of grouping — see toListedAnime for why this is the
    // honest comparison and not a media-type filter over the input.
    untracked: untrackedListEntries(entries.map(toListedAnime), malIdsInSeries(reconcileSeries)),
  });
}

/**
 * Finds shows added to the user's MAL list since their last import, as whole series they don't
 * already have — the additive counterpart to runImport.
 *
 * Exists because nothing else in the app ever re-reads the MAL list: mal-monthly-sync only walks
 * series already in Postgres looking for new *seasons*, so a show added on myanimelist.net after
 * onboarding stayed invisible forever, and the only remedy was a full destructive re-import.
 *
 * Strictly additive by design, which is what lets the caller skip a confirmation dialog: it reports
 * only series with no overlap at all with the existing library. A new MAL entry that turns out to
 * be a later season of something already tracked is deliberately dropped rather than merged in —
 * modifying existing rows is monthly sync's job, and keeping this path insert-only means it can
 * never clobber in-app-only state (liked, WONT_WATCH, WATCHED_FORGOT, manual statuses).
 */
export async function runAdditiveSync(onProgress: (progress: ImportProgress) => void): Promise<void> {
  const entries = await fetchList(onProgress);
  if (entries === null) return;

  // Every MAL id already in the library, across every season and movie of every series — the same
  // set useTrackedMalIds() gives Discover, read once rather than as a hook.
  let trackedMalIds: Set<number>;
  try {
    const library = await getAllSeriesOnce();
    trackedMalIds = new Set(library.flatMap((s) => s.entries.map((e) => e.malId)));
  } catch (e) {
    onProgress({ kind: 'FAILED', message: describeError(e, 'reading your library') });
    return;
  }

  const seedIds = entries.map((e) => e.node.id).filter((id) => !trackedMalIds.has(id));
  // Nothing new on MAL — the common case on a repeat run. Returning here costs exactly one MAL
  // call (the list itself) instead of walking a closure that would be discarded anyway.
  if (seedIds.length === 0) {
    onProgress({ kind: 'READY', series: [], untracked: [] });
    return;
  }

  const { detailById, lastError } = await fetchDetailClosure(seedIds, onProgress);

  if (detailById.size === 0) {
    onProgress({
      kind: 'FAILED',
      message: lastError
        ? describeError(lastError, 'fetching the new shows')
        : 'Could not reach MAL for any of the new shows.',
    });
    return;
  }

  const statusByMalId = new Map(entries.map((e) => [e.node.id, e.list_status.status]));
  const animeById = new Map<number, AnimeRelationInput>();
  for (const [id, dto] of detailById) animeById.set(id, toAnimeRelationInput(dto));

  // Retain against the *whole* MAL list, not just the new ids: a newly-added show's other seasons
  // may well already be on the list (just not in the app), and those still count as tracked-by-the-
  // user for the purpose of "is this a real series or just relation scaffolding".
  const onUserList = retainSeriesOnUserList(groupIntoSeries(animeById), new Set(statusByMalId.keys()));
  const grouped = rejectSeriesOverlapping(onUserList, trackedMalIds);
  const reconcileSeries = grouped.map((g) => toReconcileSeries(g, detailById, statusByMalId));

  // Two deliberate narrowings, and both are what keep this list from crying wolf on a repeat run:
  //
  //  - **Only the seed ids are candidates.** Every other row on the MAL list is already in the
  //    library, so it is tracked, not untracked.
  //  - **Measured against `onUserList`, before `rejectSeriesOverlapping`.** A newly-added row that
  //    turns out to be season 4 of something already tracked *is* grouped here and is then dropped
  //    on purpose (see this function's header — modifying existing rows is monthly sync's job).
  //    That is a deferral, not an inability, and reporting it as untracked would name a cause that
  //    is not the one in play.
  const seeded = new Set(seedIds);
  onProgress({
    kind: 'READY',
    series: reconcileSeries,
    untracked: untrackedListEntries(
      entries.filter((e) => seeded.has(e.node.id)).map(toListedAnime),
      malIdsInSeries(onUserList),
    ),
  });
}

function describeError(e: unknown, action: string): string {
  return e instanceof Error ? `Error while ${action}: ${e.message}` : `Unknown error while ${action}.`;
}

/**
 * Every MAL id that reached a row, across every entry of every series — what
 * `untrackedListEntries` subtracts the user's list from. Named for the ids rather than for
 * "tracked" because `runAdditiveSync` already holds a `trackedMalIds` of its own, meaning a
 * different set (the existing library), and one of the two had to stop answering to that name.
 *
 * Takes the grouped output rather than re-deciding which media types group, so the report can
 * never disagree with what the import actually produced. Typed on the two shapes' shared part
 * because both callers pass a different one (`ReconcileSeries` in one, `GroupedSeries` in the
 * other) and only `entries[].malId` is read.
 */
function malIdsInSeries(seriesList: readonly { entries: readonly { malId: number }[] }[]): Set<number> {
  return new Set(seriesList.flatMap((s) => s.entries.map((e) => e.malId)));
}

/**
 * One row of the user's MAL list, reduced to what the untracked report reads.
 *
 * Deliberately MAL's own `node.title` and not `displayTitle` — the English title lives on the
 * *detail* DTO, and the rows this report is about are exactly the ones whose detail is either
 * absent or never consulted. A title the user can match against their own MAL list is worth more
 * here than a title that would sometimes be nicer.
 */
function toListedAnime(entry: AnimeListEntryDto): ListedAnime {
  return { malId: entry.node.id, title: entry.node.title, mediaType: entry.node.media_type ?? null };
}

function toAnimeRelationInput(dto: AnimeDetailDto): AnimeRelationInput {
  return {
    id: dto.id,
    // English where MAL has one — see domain/title.ts. Same treatment as Discover, so a show
    // imported from the user's list and the same show found in Discover carry identical titles.
    title: displayTitle(dto.title, dto.alternative_titles?.en),
    mediaType: dto.media_type,
    numEpisodes: dto.num_episodes,
    relatedAnime: (dto.related_anime ?? []).map((r) => ({
      relatedId: r.node.id,
      relationType: r.relation_type,
    })),
  };
}

function toReconcileSeries(
  grouped: GroupedSeries,
  detailById: Map<number, AnimeDetailDto>,
  statusByMalId: Map<number, string>,
): ReconcileSeries {
  const rootDetail = detailById.get(grouped.rootMalId)!;

  // Only TV seasons participate in the series-level status merge — movies never affect derived
  // status, same as the rest of the status-derivation model.
  const tvSeasonStatuses = grouped.entries
    .filter((e) => entryHalf(e.kind) === 'seasons')
    .map((e) => statusByMalId.get(e.malId))
    .filter((s): s is string => s !== undefined)
    .map(mapMalListStatus);
  const manualStatus = mergeSeriesManualStatus(tvSeasonStatuses);

  const entries: ReconcileEntry[] = grouped.entries.map((entry) => {
    const rawStatus = statusByMalId.get(entry.malId);
    const imported = rawStatus !== undefined ? mapMalListStatus(rawStatus) : undefined;
    return {
      malId: entry.malId,
      kind: entry.kind,
      orderIndex: entry.orderIndex,
      title: entry.title,
      episodeCount: entry.episodeCount,
      airingStatus: mapAiringStatus(detailById.get(entry.malId)?.status),
      // MAL has no "won't watch" equivalent, so an import only ever produces these two — the user
      // adds the third state later, on the Detail screen. The COMPLETED test is not inline because
      // it is not the whole rule: see importedWatchState for the arc-tracked exclusion it carries,
      // which this path was missing and which the Add path has always had.
      watchState: importedWatchState(imported, entry),
    };
  });

  return {
    title: grouped.title,
    coverUrl: rootDetail.main_picture?.medium ?? null,
    genres: (rootDetail.genres ?? []).map((g) => g.name),
    rootMalId: grouped.rootMalId,
    type: grouped.type,
    manualStatus,
    entries,
    rating: rootDetail.mean ?? null,
  };
}
