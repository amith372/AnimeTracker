# PRD 9 — Faster loading, without waiting for the region move

**Status:** drafted 2026-10-20. Step 1 needed no sign-off (it is a fix, and guardrail #3 already
requires it) and was **built 2026-10-23**. **Step 2 was signed off 2026-11-07** — asked for with its
open questions attached, and it had none left of its own, so it was a go-ahead rather than a
decision — and **built the same day**. **Step 3 was signed off 2026-11-07** too — q3 and q4 as
recommended, plus a third question the PRD implied but never asked (what gets written to disk)
— and **built the same day**. The whole PRD is now built; it stays on disk until its three checks
clear (gate lines 36 and 37, and step 1's Network-tab look).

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
(`AnimeRepository.ts`'s `fetchLibrary`) filters `user_id` and orders by `title` — it filtered
`deleted_at is null` too when this was measured, and that clause has since gone, which does not
change the conclusion. So the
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

   ✅ **Answered 2026-11-07: 24 hours**, as recommended. The cache always revalidates underneath,
   so a longer bound buys no correctness — what it costs is a visibly wrong first paint (a season
   the monthly cron added, ticks made on another device) before the real data lands. A day covers
   opening the app most days, which is the case this exists for. `PERSISTED_MAX_AGE_MS` in
   `src/domain/persistedQueries.ts`, pinned at 86,400,000 by its test.
4. **Native, web, or both for step 3?** Web reloads are the more common cold start, native launches
   the more noticeable one.

   ✅ **Answered 2026-11-07: both**, as recommended, **with no platform branch at all**. AsyncStorage
   already backs web (localStorage) and native, so "both" is genuinely less code than either alone;
   a test asserts `queryPersister.ts` contains no `Platform`.
5. **Which queries get written to disk?** — not asked by this PRD when it was drafted, and it had
   to be. The persister writes **everything** by default, `libraryKeys.share` included, which is
   the leak the edge-case list leads with.

   ✅ **Answered 2026-11-07: an allowlist of the library and its meta row**, as recommended, over
   the alternative of persisting the lot and extending sign-out's `removeQueries` to the disk copy.
   That alternative is the shape the edge-case list was written for, and it makes the leak
   impossible only as long as nobody forgets the second half. An allowlist makes it impossible by
   construction — the same reasoning as `shared_libraries`' column-level grants (the client
   *cannot* write a slug) and `__tests__/noLibraryWipe.test.ts` (nothing in the app *can* wipe a
   library). It also fails in the right direction: a per-account query added tomorrow is excluded
   until someone comes and says otherwise, which is exactly how the share link would otherwise have
   ended up on disk.

## Implementation plan

**Step 1 — cache the Discover list calls.** Route `fetchBrowseNodes`' three branches through
`apiCache`'s `cached()`, with a version segment of their own and a per-kind TTL (q1); leave
`SEARCH` uncached or short-lived. No UI change. **Check:** open Discover, note the rows; switch
tabs and return — the browser Network tab shows **no new MAL request** for the two static sections,
and the rows are the same shows in the same order. Failure: a changed row, a stale "Airing this
season" after a season rolls over, or a search that stops updating.

**Step 2 — `useDiscoverResults` onto TanStack Query.** · **signed off and done 2026-11-07 —
`tsc --noEmit` clean, 871 tests pass (861 + 10 new) over 63 suites, `npx expo export --platform web`
clean. Its check is gate line 36 and is NOT yet run.**

`useQuery` keyed by the query shape, `staleTime: Infinity` inherited from the client, and the
`useState`/`useEffect`/`retryNonce` trio gone. Four things the implementation settled that this
paragraph had only implied:

- **A failure had to start throwing.** `runDiscoverQuery` reports a failure through its progress
  callback and *resolves anyway* — `null` for a broken list call, `{ series: [] }` when the list
  arrived but every detail call failed. Neither is distinguishable from "MyAnimeList has nothing"
  in the return value, so `fetchDiscoverPage` catches the message off the progress stream and
  rethrows it. Without that, an outage would render as an empty category with no message and no
  retry — a regression the old callback-driven state machine did not have.
- **`retry: false`, explicitly.** `queryClient.ts` sets `retry: 1` for every query, which inherited
  here would silently re-run the whole pipeline — a list call, one `/anime/{id}` per result, the
  closure expansion — on any failure. That is guardrail #3's "never hammer endpoints in tight
  loops" for no gain, and the only visible symptom would be a slower error. The retry on this
  screen is a button.
- **The progress line stays local state.** TanStack models a fetch as pending-then-settled with no
  channel in between, and "Fetching details (12/25)..." is rendered by both the search view and the
  View All grid, so it is written from inside the queryFn into a `useState` and falls back to the
  old "Loading..." if nothing wrote it.
- **The key went into `queryClient.ts`'s registry under a root of its own, not `libraryKeys`.**
  That root is wiped on sign-out; Discover's rows are MyAnimeList catalogue data, identical for
  every account, so the next account gets them warm. What makes that safe rather than a leak is
  that the tracked-id filter is applied *outside* the query — which is also what lets a show added
  from this screen vanish with no refetch. Moving it there is what made it importable under Jest
  (`DiscoverRepository.ts` reaches AsyncStorage through the Supabase client and cannot be), so the
  key is covered by real unit tests rather than by reading its source.

**10 tests** in `__tests__/discoverQueryCache.test.ts` — seven over `discoverKeys` and `hashKey`,
three reading the repository for what a render cannot show. The load-bearing pair: that the preview
row's key and the View All grid's key differ (one served from the other caps the grid at ten
results, with nothing to show anything is missing), and that **`retry: false` is still there**.
Both confirmed by breaking them and watching them fail, then reverting. `emptyStateCause.test.ts`'s
`allTracked` guard fired on this change — the test working — and was rewritten to pin the
*relationship* between the filtered and unfiltered names rather than one quoted expression.

**Deliberately not widened to `usePaginatedDiscover`**, the adjacent hook on the same screen, which
still has its own `useState`/`useEffect`/`retryNonce`. It accumulates pages rather than holding one
result, so it is `useInfiniteQuery` and a different piece of work, not the same edit twice. Flagged
here rather than left to be noticed, since plan 30's through-line is that a fix landing on one of
two adjacent sites is the defect.

**Check (yours — gate line 36).** Open Discover and let the three rows load. Leave the tab and come
back: **the rows are already there, with no spinner and no progress line.** Then submit a search,
leave, come back to it. Then press **Retry** on a section you have made fail (airplane mode, or
throttle the network in the browser's Network tab) and confirm it refetches. Then **add a show from
Discover** and confirm it leaves the row immediately — with no refetch in the Network tab. Both
registers. **Failure looks like** a flash of empty state or a spinner on return, a retry button that
does nothing, a newly-added show still listed, or an error that reads as an empty category instead
of an error.

**Step 3 — persist the query cache.** · **signed off and done 2026-11-07 — `tsc --noEmit` clean,
889 tests pass (871 + 18 new) over 64 suites, `npx expo export --platform web` clean. Its check is
gate line 37 and is NOT yet run.**

`@tanstack/query-async-storage-persister` + `@tanstack/react-query-persist-client` (both pure JS, so
no `expo run:android` — a Metro reload is enough), and `app/_layout.tsx`'s `QueryClientProvider`
becomes a `PersistQueryClientProvider`. Three files, and the split between them is the design:

- **`src/domain/persistedQueries.ts`** — the allowlist (q5) and the two constants, pure. In
  `domain/` rather than beside the machinery for two reasons: it is the security-relevant half, and
  `queryPersister.ts` reaches AsyncStorage and so cannot be imported under Jest, which would have
  left the one decision that matters tested by reading its own source.
- **`src/repositories/queryPersister.ts`** — the persister, the `shouldDehydrateQuery` adapter, and
  `clearPersistedQueries`. Every one of the three storage calls is individually wrapped in
  try/catch: a throw out of `getItem` during restore would take the provider down on startup, which
  is a blank app in exchange for a cache miss.
- **`app/_layout.tsx`** — the provider and nothing else. A test asserts no `maxAge` and no
  `shouldDehydrateQuery` appear there, because policy inlined in a layout is policy nobody looks
  for.

**Two things worth stating that the plan did not.** `defaultShouldDehydrateQuery` is **ANDed** with
the allowlist rather than replaced — overriding `shouldDehydrateQuery` replaces TanStack's own
success check, and without it a *failed* library query would be written to disk and painted on the
next launch as though it were data. And `buster` carries a cache version, which is the `api_cache`
hazard from `CLAUDE.md`'s Conventions in a second place: an old blob is still valid JSON, so a
changed `Series` shape reads `undefined` through the new code for a full launch unless the version
moves with it.

**The sign-out delete is belt-and-braces, not the protection.** `realtime.ts` now calls
`clearPersistedQueries()` beside its `removeQueries`, fire-and-forget and swallowed on failure —
because the allowlist is what makes a leak impossible: only `['library', userId]` and its `meta` are
ever on disk, and a second account's queries key by a different `userId`, so one account could not
read another's rows even from a blob left in place. What the delete removes is the copy left *at
rest* on a shared device, which is worth deleting on its own terms.

**18 tests** in `__tests__/persistedQueries.test.ts`. The first half runs the **real** keys from
`queryClient.ts` through the real predicate rather than literals — if `libraryKeys.share` were ever
restructured, a test asserting the literal would keep passing while the thing it protects had moved.
The load-bearing pair: **the share link is excluded**, and **a failed query is never written as
though it were data**. Both confirmed by breaking them and watching them fail, then reverting.

**Check (yours — gate line 37).** Sign in, let the Library paint, then **force-close and reopen**:
the Library is **on screen immediately** and refreshes underneath, no spinner first. Reload the
**web** app with the network throttled in the Network tab: content first. Then the one that must not
fail — **sign out and sign in as a different account** (a guest will do) and watch the whole way
in: **no trace of the first account's library, and no share link, at any moment.** Open the share
dialog on the second account and confirm it fetches rather than showing something already there.
Both registers. **Failure looks like** any flash of the first account's library or share link (stop,
and tell me — that is a revert, not a tweak), a Library that paints and then never refreshes, a
spinner on a warm start (nothing is being restored), or a crash on a device with storage blocked —
try a private window.

Each step ends with the user running its check. Nothing is pushed until confirmed.
