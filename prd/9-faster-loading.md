# PRD 9 — Faster loading, without waiting for the region move

**Status:** drafted 2026-10-20, **awaiting sign-off**. Step 1 needs no sign-off (it is a fix, and
guardrail #3 already requires it); steps 2 and 3 do.

## Problem

Loading is still slow, and the two things already done about it do not cover what is left.
Plan 9 (done 2026-10-18) took the per-anime round trips out of "For you". Plan 3 (the region move,
scheduled last and gated on the check gate) will cut ~350ms off every round trip. Neither touches
three things found 2026-10-20 by reading the code, all **independent of the region** — they make
the app faster at the current region and ~7x more again after the move.

The unit throughout is plan 3's measurement: **~390ms per Postgres round trip** to `ap-southeast-2`
from here, of which ~350ms is the edge-to-region leg.

## Findings, with evidence

**1. Discover's three list calls are not cached at all.** `fetchBrowseNodes`
(`src/repositories/DiscoverRepository.ts:48-57`) calls `getRanking` / `getSeasonal` / `searchAnime`
directly, with **no `apiCache` wrapper**. The per-anime detail calls below it *are* cached, so this
is a gap rather than a policy. The Discover home screen renders three sections
(`app/(tabs)/discover.tsx:57-59`), so **every mount makes three real MAL calls** for data that
barely moves — `ranking_type=all` changes on a timescale of weeks, the seasonal lists daily at
most. This is **guardrail #3 compliance, not only speed**: "cache results ... never hammer
endpoints" is a licence obligation, and a tab switch currently re-asks MAL three questions it
answered a minute ago.

**2. Discover's reactive reads are not on TanStack Query — and there are _two_ of them, not one.**
`useDiscoverResults` (`src/repositories/DiscoverRepository.ts:293-340`) is raw `useState` +
`useEffect`, with a hand-rolled `retryNonce` counter and a `JSON.stringify`-based `queryKey` string
standing in for deep equality. **`usePaginatedDiscover` (`:341-448`) is the worse of the pair** —
found by the 2026-10-20 over-engineering audit, after this PRD's first draft had missed it. It
carries six `useState`s and re-implements page accumulation, `hasNextPage`, `isFetchingNextPage`
and in-flight de-duplication, all of which `useInfiniteQuery` ships. Every other reactive read in
the app is a `use*` hook on TanStack Query with `staleTime: Infinity` — which `CLAUDE.md`'s Tech
stack section states as the convention; these two are the only exceptions in the codebase.

The consequence: **leaving the Discover tab and returning re-runs all three pipelines from
scratch** (3 MAL list calls, 3 bulk `api_cache` reads, 3 groupings) where `useQuery` would make a
return visit free. This is the biggest win for ordinary navigation, and collapsing both hooks
deletes roughly **90 of their 140 lines** along with every piece of machinery that exists only
because they are off-framework: both `retryNonce` counters (→ `refetch`), both `JSON.stringify`
keys and their two `eslint-disable react-hooks/exhaustive-deps` comments (→ a structural array key
TanStack hashes itself), both `cancelled` flags (→ TanStack discards superseded results), the
`loading` re-entrancy guard, and the manual `offset` cursor.

**3. Nothing persists the query cache across launches.** There is no `persistQueryClient` /
`createAsyncStoragePersister` anywhere, so `queryClient.ts`'s `staleTime: Infinity` is in-memory
only. **Every cold start — app launch, every web page reload — blocks the Library on a full round
trip** before it paints anything. Persisting to AsyncStorage would paint from disk immediately and
revalidate underneath, which is the exact stale-while-revalidate shape plan 9 step 3 already
established for "For you" ("a stale list stays on screen while the recompute runs, which is the
entire point"). Biggest cold-start win available, and entirely region-independent.

**4. The two library indexes are shaped for a sync engine that no longer exists.**
`idx_series_user_updated` and `idx_series_entries_user_updated`
(`supabase/migrations/20260807000000_series_schema.sql:35,61`) are both `(user_id, updated_at)`,
built for the Phase 9/10 watermark poll that Phase 12 deleted. The live query
(`AnimeRepository.ts:53-56`) filters `user_id` + `deleted_at is null` and orders by `title`, so the
second column is dead weight and the sort is unindexed. **Deliberately out of scope here** — at
this library size it is worth single-digit milliseconds against a 350ms RTT, and PRD 8 section 5
bars overlapping migrations with the region move. It should ride along *with* plan 3, where a fresh
project is schema-pushed anyway. Recorded so it is not rediscovered.

## Success criteria

1. Returning to the Discover tab after visiting another tab renders **instantly**, with no progress
   line and no MAL request.
2. A warm Discover visit makes **zero** MAL list calls.
3. A cold start (or web reload) paints the Library **from cache, immediately**, then revalidates —
   no blank screen, no spinner, for a user who has opened the app before.
4. **The lists and their contents are unchanged** in every case. This PRD changes only *when* data
   arrives, never *what* it is. Any content change is a defect.
5. No warm `api_cache` row is thrown away by any of this.

## Scope

**In:**

- Step 1 — cache the three Discover list responses (finding 1 above).
- Step 2 — move `useDiscoverResults` onto TanStack Query (finding 2 above).
- Step 3 — persist the query cache to AsyncStorage (finding 3 above).

**Explicitly out:**

- **The index reshape (finding 4)** — rides with plan 3.
- **Any change to what the lists contain**, to ranking, to `MAX_CANDIDATE_DETAILS`, or to
  `MAX_RECOMMENDATIONS`. Plan 9 raised the latter deliberately; speed must not be bought with yield.
- **Offline support of any kind.** See the constraint below — this is the line step 3 must not
  cross.
- **Re-architecting `apiCache`.** Its key space, TTL and version segments are correct; step 1 adds
  callers, it does not change the table.
- Image loading (`cachePolicy` / `recyclingKey` on the 11 `expo-image` call sites) — real but
  cosmetic, its own small piece of work.

## Constraints

- **Guardrail #3 is binding, and step 1 serves it.** Caching MAL responses is a licence obligation,
  not an optimisation. The corollary from `CLAUDE.md`'s Conventions still applies: **bump the
  version segment of a cache key whenever the requested `fields` change**, or an old row is still
  valid JSON and the new fields silently read `undefined` for a full TTL.
- **The monthly-sync function must keep re-fetching `related_anime` directly.** New-season
  detection *is* a request for fresh data; a cache hit there is a bug. Step 1 must not generalise
  its way into that path.
- **"No offline support" is a deliberate architecture decision** from the 2026-08-12 cutover that
  deleted ~2,000 lines of sync machinery. **Step 3 is adjacent to it and must not re-open it.**
  The distinction the sign-off turns on: a persisted *read* cache that always revalidates, with no
  local source of truth, no writes served from disk, no conflict resolution and no sync engine, is
  categorically different from offline support. If step 3 cannot be built without any of those, it
  does not get built.
- **`api_cache` is shared across every account** — never wipe it from client code. Use the
  per-call `{ bypass: true }` option.
- Every write stays optimistic with rollback; none of this changes the write path.

## Edge cases

- **A persisted cache must survive a sign-out without leaking across accounts.** `libraryKeys` is
  already keyed by `userId` and sign-out calls `removeQueries({ queryKey: libraryKeys.root })` —
  step 3 must make the *persisted* copy obey that too, or one account's library could paint on
  screen for the next person to sign in on that device. This is the sharpest failure mode in the
  PRD; the share link's cached copy (`libraryKeys.share`) is worse again, since it would offer one
  person a copy button for someone else's link.
- A persisted cache older than some bound should be discarded rather than painted — decide the
  bound (open question 3).
- AsyncStorage can be unavailable or throw (private browsing, cleared site data). Every read and
  write must be wrapped; the app must render correctly with none of it.
- Step 2 must preserve `useDiscoverResults`'s **retry** path and its **tracked-id filter**, which
  runs on every render against the live library and is what makes a newly-tracked show disappear
  from a restored list with no recompute.
- Search is the one Discover query that must **not** be cached long — `{ kind: 'SEARCH' }` is
  per-submission and user-specific. Step 1 must distinguish it from the two static sections.
- A standalone movie, a plan-to-watch show and an empty library must all still render.

## Open questions

1. **TTL per Discover section kind.** `ranking_type=all` could sit for days; seasonal lists want
   hours; search wants minutes or no cache at all. One TTL or three? *Recommendation: three — a
   long one for ranking, a short one for seasonal, none for search.*
2. **Does step 2 subsume step 1?** Putting Discover on TanStack Query with `staleTime: Infinity`
   already removes the repeat calls *within a session*. Step 1 additionally removes them **across
   sessions and across accounts** (`api_cache` is shared and server-side), and is the half that
   discharges guardrail #3. *Recommendation: both, step 1 first — it is the compliance half and
   stands alone.*

   **Answered 2026-10-20, against a claim to the contrary.** The over-engineering audit of that
   date argued step 2 is "strictly better than step 1, since it removes the repeat request rather
   than caching it". **That is wrong, and acting on it would delete the compliance half.**
   `useQuery`'s cache is **in memory, for the life of the JS context**: a web reload, an app
   force-close, a second device or a different account all start cold and re-issue all three MAL
   calls. `api_cache` is a **shared Postgres table across every account**, so those same cases are
   hits. Guardrail #3 obliges us to *cache results* so MAL's servers are not re-asked — an
   in-memory cache that evaporates on reload does not discharge a licence obligation. The two are
   complementary and **both** get built: step 1 is the durable, cross-session, cross-account half
   and the only one that is a compliance requirement; step 2 is the in-session half and the bigger
   felt win. Build step 1 first regardless, since it stands alone and needs no sign-off.
3. **How stale may a persisted cache be before it is discarded rather than painted?** A day? A
   week? Realtime invalidation covers a running app, not a cold one.
4. **Native, web, or both for step 3?** Web reloads are the more common cold start, native launches
   the more noticeable one.

## Implementation plan

**Step 1 — cache the Discover list calls.** Route `fetchBrowseNodes`' three branches through
`apiCache`'s `cached()`, with a version segment of their own and a per-kind TTL (q1); leave
`SEARCH` uncached or short-lived. No UI change. **Check:** open Discover, note the rows; switch
tabs and return — the browser Network tab shows **no new MAL request** for the two static sections,
and the rows are the same shows in the same order. Failure: a changed row, a stale "Airing this
season" after a season rolls over, or a search that stops updating.

**Step 2 — `useDiscoverResults` onto TanStack Query.** Replace the `useState`/`useEffect`/
`retryNonce` machinery with `useQuery`, keyed by the existing query shape, `staleTime: Infinity`,
preserving the progress callbacks, the retry path and the tracked-id filter. **Check:** leave
Discover and come back — the rows are **already there**, with no progress line. Press retry on a
failed section and confirm it still refetches. Both registers. Failure: a flash of empty state, a
lost retry, or a newly-tracked show still listed.

**Step 3 — persist the query cache.** Add `@tanstack/query-async-storage-persister` plus
`PersistQueryClientProvider` in `app/_layout.tsx`, wrapped in try/catch, with the sign-out purge
extended to the persisted copy and a max-age bound (q3). **Check:** open the app, let the Library
load, force-close, reopen — the Library is **on screen immediately**, then refreshes underneath.
Sign out and sign in as a different account: **no trace of the first account's library or share
link, at any moment.** Reload the web app with the network throttled: content first, not a spinner.
Failure: any cross-account leak (stop and revert), a stale library that never refreshes, or a crash
where storage is unavailable.

Each step ends with the user running its check. Nothing is pushed until confirmed.
