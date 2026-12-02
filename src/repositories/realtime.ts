// Realtime -> TanStack Query invalidation. The direct-Postgres-cutover replacement for
// src/sync/pull.ts's watermark-poll-and-merge — there's no local mirror to merge into anymore, so
// a remote change just needs to invalidate the library query and let the next fetch pick it up.
//
// The Realtime subscription shape (channel name, filter, event) is copied verbatim from
// the now-deleted src/sync/pull.ts's resubscribeRealtime — that shape is live-verified from
// Phase 10, and it's now the mechanism the whole reactive layer depends on, so it's deliberately
// not "improved".
import { AppState, type NativeEventSubscription } from 'react-native';
import { REALTIME_SUBSCRIBE_STATES, type RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from '@/account/supabaseClient';
import { libraryKeys, queryClient } from './queryClient';
import { clearPersistedQueries } from './queryPersister';

const DEBOUNCE_MS = 2000;
// How often the library is re-read **while the Realtime channel is not subscribed** — plan 65,
// prd/51-the-poll-the-design-comment-denies.md. It used to be `PERIODIC_MS`, and it used to run
// unconditionally for the life of the process, which is why the rename is part of the fix: a
// constant called `PERIODIC_MS` is what let a conditional backstop read as an unconditional one.
//
// **What the old timer actually cost, since "it refetched the library once a minute" was not it.**
// `invalidateQueries` on the `['library', userId]` *prefix* is a partial key match (query-core
// 5.107.1 falls through to `partialMatchKey` whenever `exact` is unset), and queryClient.ts nests
// `meta`, `taste`, `recommendations` and `share` under that prefix on purpose. So one tick marked
// five queries stale and refetched the active ones: three selects a minute with the Library open,
// five once "For you" had been visited. Worse, the *mark* outlived the mount — the share link and
// the taste profile could never be served from cache again, which made `staleTime: Infinity` dead
// for the whole subtree. The nesting is right (one `removeQueries` on sign-out drops every
// per-account key — see queryClient.ts); the unconditional match was wrong.
//
// **What replaces it, and the distinction that decided the shape:** the question was never
// "periodic or not" but **"is a gap known to have occurred?"** Every invalidation left in this file
// follows a real change or a known gap — a `postgres_changes` event, a foreground, a rejoin, or a
// channel that is currently down — so each one is deliberately broad, and there is nothing left for
// an `exact: true` to qualify.
//
// **The one gap nothing here covers, named rather than implied:** a message the server drops while
// the channel still reports `SUBSCRIBED` — the quota case. `subscribe`'s status callback fires on
// channel-level events only (SUBSCRIBED / TIMED_OUT / CLOSED / CHANNEL_ERROR, read from the
// installed realtime-js), so no client-side signal can see it. That is accepted: the old 60-second
// timer did not detect it either, it only hid it behind an hour of waste every hour.
const UNHEALTHY_POLL_MS = 60_000;

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let unhealthyPoll: ReturnType<typeof setInterval> | null = null;
/** Whether *this* channel has reached `SUBSCRIBED` at least once. Reset in `resubscribeRealtime`
 *  beside the channel it describes, never module-global across sign-ins. It exists because the
 *  status callback fires on the **initial** join too, and invalidating there would refetch the
 *  library immediately after its first fetch — a doubled cold start on every launch, the opposite
 *  of what plan 19 step 3's persisted cache bought. */
let hasBeenSubscribed = false;
/** Which channel the surviving status callbacks belong to. `removeChannel` fires `CLOSED` on the
 *  channel it is tearing down, and it does so *after* `resubscribeRealtime` has already installed
 *  the next one — so without this, signing in as a second account (or any resubscribe) would start
 *  a down-poll on behalf of a dead channel while the live one was perfectly healthy. A callback
 *  whose generation is no longer current returns and does nothing. */
let channelGeneration = 0;

/** Stops the down-poll if one is running. Called from three places, and all three are needed: on
 *  resubscribe, on reaching `SUBSCRIBED`, and in `startLibraryRealtime`'s disposer. Dropping the
 *  first would leave a sign-out during a network outage re-creating queries for the account that
 *  just left. */
function stopUnhealthyPoll(): void {
  if (!unhealthyPoll) return;
  clearInterval(unhealthyPoll);
  unhealthyPoll = null;
}

/** Starts the down-poll, if it is not already running — the backstop for a channel that is down
 *  while HTTP still works. It goes through `requestInvalidate`, not `invalidateQueries`, so a tick
 *  that lands beside a foreground or a rejoin collapses into one refetch rather than three. */
function startUnhealthyPoll(userId: string): void {
  if (unhealthyPoll) return;
  unhealthyPoll = setInterval(() => requestInvalidate(userId), UNHEALTHY_POLL_MS);
}

/** Debounced invalidate — a run of `add_series` calls fires many Realtime events in quick
 * succession (one per row, and addImportedSeries makes one call per series), so this collapses a
 * burst into a single refetch. */
function requestInvalidate(userId: string): void {
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void queryClient.invalidateQueries({ queryKey: libraryKeys.library(userId) });
  }, DEBOUNCE_MS);
}

let realtimeChannel: RealtimeChannel | null = null;

/** (Re)subscribes to the current session's own rows — called once up front and again on every auth
 * state change, since the filter is baked in per-user at subscribe time. On sign-out (userId null)
 * this also clears every cached library query, so a second account signing in on the same device
 * never briefly renders the previous account's data — and, since plan 19 step 3, the copy of it
 * written to disk. */
function resubscribeRealtime(userId: string | null): void {
  // Both belong to the channel being replaced, so both are reset here rather than anywhere else:
  // the generation bump is what makes the outgoing channel's `CLOSED` callback a no-op, and the
  // flag is what keeps the *next* channel's first `SUBSCRIBED` from counting as a rejoin.
  channelGeneration += 1;
  hasBeenSubscribed = false;
  stopUnhealthyPoll();
  if (realtimeChannel) {
    void supabase.removeChannel(realtimeChannel);
    realtimeChannel = null;
  }
  if (!userId) {
    queryClient.removeQueries({ queryKey: libraryKeys.root });
    // The persisted copy, deleted outright rather than left to be overwritten by the next
    // throttled write. **Belt-and-braces, not the protection**: only `['library', userId]` and its
    // `meta` are ever on disk (`src/domain/persistedQueries.ts`), and a second account's queries
    // key by a different `userId`, so one account could not read another's rows even from a blob
    // left in place. What this removes is the copy left at rest on a shared device. Fire-and-forget
    // and swallowed on failure, because nothing about correctness may depend on a delete
    // succeeding — which is the whole argument for the allowlist being an allowlist.
    void clearPersistedQueries();
    return;
  }
  realtimeChannel = supabase
    .channel(`sync-${userId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'series', filter: `user_id=eq.${userId}` },
      () => requestInvalidate(userId),
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'series_entries', filter: `user_id=eq.${userId}` },
      () => requestInvalidate(userId),
    )
    .subscribe(makeStatusHandler(userId, channelGeneration));
}

/** The channel's own health, turned into the two things this file does about it: invalidate once
 *  when a gap ends, and poll while a gap is in progress.
 *
 *  `SUBSCRIBED` after a previous `SUBSCRIBED` means the channel rejoined, and events may have been
 *  missed in between — which is exactly the reconnect half of what the removed timer was there
 *  for, now fired when it is known to be needed instead of once a minute forever. Anything else
 *  (`TIMED_OUT`, `CHANNEL_ERROR`, `CLOSED`) means the channel is not delivering, so the poll takes
 *  over until it is. */
function makeStatusHandler(userId: string, generation: number) {
  return (status: REALTIME_SUBSCRIBE_STATES): void => {
    if (generation !== channelGeneration) return;
    if (status === REALTIME_SUBSCRIBE_STATES.SUBSCRIBED) {
      stopUnhealthyPoll();
      if (hasBeenSubscribed) requestInvalidate(userId);
      hasBeenSubscribed = true;
      return;
    }
    startUnhealthyPoll(userId);
  };
}

/** Called once from app/_layout.tsx. Returns an unsubscribe function for the effect cleanup. */
export function startLibraryRealtime(): () => void {
  supabase.auth.getSession().then(({ data: { session } }) => resubscribeRealtime(session?.user.id ?? null));
  const { data: authSubscription } = supabase.auth.onAuthStateChange((_event, session) =>
    resubscribeRealtime(session?.user.id ?? null),
  );

  // Re-reads the session at the moment the app foregrounds rather than capturing it once — a
  // closure over the session at startLibraryRealtime()-call-time would go stale the moment the
  // user signs in or out later, silently disabling this backstop for the rest of the app's life.
  const appStateSubscription: NativeEventSubscription = AppState.addEventListener('change', (state) => {
    if (state !== 'active') return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) requestInvalidate(session.user.id);
    });
  });

  // **There is deliberately no unconditional timer here any more** (plan 65). What used to sit at
  // this spot invalidated the five-key subtree every 60 seconds whether or not anything had
  // happened; the gap it covered is now covered by `makeStatusHandler` above, which can tell a
  // healthy channel from a broken one. Do not re-add one: see the comment at `UNHEALTHY_POLL_MS`
  // for what it costs and for the single case that is accepted as uncovered.
  return () => {
    if (realtimeChannel) void supabase.removeChannel(realtimeChannel);
    authSubscription.subscription.unsubscribe();
    appStateSubscription.remove();
    stopUnhealthyPoll();
    if (debounceTimer) clearTimeout(debounceTimer);
  };
}
