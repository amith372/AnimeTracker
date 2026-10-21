# Over-engineering audit — 2026-10-20 (`ponytail-audit`, whole repo)

Not an `$impeccable` artifact; filed here so it sits beside the design critique of the same day.

**Verdict: the codebase is in good shape.** 378 exported symbols across `app/`, `src/` and
`supabase/functions/`; a reference-count sweep found **zero** unused exports except the three
listed below. No single-implementation factories, no DI container, no delegating wrapper layers,
no config knobs nobody sets, no reinvented `chunk`/`groupBy`/deep-equality. `src/domain/` is
genuinely pure and the Edge Functions are genuinely thin.

**One dominant theme:** six reactive reads are hand-rolled `useState`+`useEffect` in an app that
already pays for TanStack Query as its reactivity layer.

**Claims verified independently before filing** (2026-10-20): `src/domain/pkce.ts` has no importer
but its own test ✅ · `expo-crypto`'s only production import is inside it ✅ · `expo-auth-session`
survives only in a comment ✅ · `getAnimeRecommendationsCached` singular has zero callers ✅ ·
`getEntryImageUrl` has zero callers ✅ · `expo-constants` has zero imports ✅.

## Ranked findings

1. `src/repositories/DiscoverRepository.ts:293-448` — `useDiscoverResults` (48 ln) +
   `usePaginatedDiscover` (85 ln) + `PaginatedDiscover` (7 ln), with two `retryNonce` counters,
   two `JSON.stringify` queryKeys, two `cancelled` flags, `offset`/`pages` accumulators and a
   `loading` re-entrancy guard → `useQuery` + `useInfiniteQuery`, plus one shared
   `progressMessage(p)` for the byte-identical switches at :311-327 and :407-423. **~90 lines.**
2. `src/domain/pkce.ts` (whole file) + `__tests__/pkce.test.ts` — client-side PKCE stranded by the
   Phase 8 server-side custody move; its `RandomBytes` injection parameter exists solely for its
   own test. `supabase/functions/_shared/pkce.ts` is the live copy. **~101 lines, −2 deps**, one a
   native module.
3. `app/reconcile.tsx:438-497` + `src/components/EntryPicker.tsx:147-208` — two verbatim copies of
   the same entry row → one `EntryCheckRow`. **~55 lines**, and the "arc-tracked and won't-watch
   rows are not tickable" rule stops living twice.
4. `preview.tsx:56-79`, `[id].tsx:86-106`, `AddSeriesDialog.tsx:73-116`,
   `EntryImageDialog.tsx:24-45` — four hand-rolled fetch-into-state effects, three calling
   `getSynopsis`, with three redundant `?.trim() || null` normalisations of an already-trimmed
   value → one `useSynopsis(malId)`. **~45 lines**, and repeat opens stop re-reading `api_cache`.
5. `src/domain/backDestination.ts` + `src/hooks/useBackDestination.ts` + its test — 215 lines to
   produce one of three strings. **DECLINED 2026-10-20.** The audit itself flagged this as its
   lowest-confidence item: a `?from=` param travels in a shared URL and mislabels a cold load,
   which is the exact defect the module was built to fix. It shipped 2026-10-20 with 13 tests and
   gate line 4 is its check.
6. `recommend.tsx:421-478` — three `<Portal><Dialog>` blocks that are one component three times →
   one `<ChoiceDialog>`. **~30 lines.**
7. `src/account/malLinkStatus.ts:27-39` + `app/(tabs)/index.tsx:121-135` — `useMalLinkStatus`
   ("reactive-*ish*", by its own comment) and the `useFocusEffect` block added to work around it →
   `useQuery`; the client already sets `refetchOnWindowFocus: true`, so the workaround deletes
   itself. **~20 lines**, plus the stale-link bug class.
8. `src/domain/recommendations.ts:265-277,390-401` — `buildGenreAffinity` is now a field-renaming
   pass-through to `buildTagAffinity`, carrying two duplicate interfaces and a test asserting the
   delegation. **~25 lines**, but churns ~25 test call sites — low priority.
9. `src/repositories/MalPushRepository.ts:20-42` — `PushProgress`'s only non-terminal case is
   emitted once before a single network call, and the caller's first line discards it →
   `Promise<{updated, failed}>`. **~12 lines.**
10. `src/repositories/sharedLibraryMapping.ts:102-109` — `tally()` duplicates `entryProgress`'s
    `half()` including the load-bearing `WONT_WATCH` rule, in a file whose own header says it
    "derives nothing of its own" → widen `entryProgress`. **~12 lines.**
11. `src/repositories/EntryImageRepository.ts:8-17` — `getEntryImageUrl`, zero callers. **~12 ln.**
12. Two `requireUserId` copies (`AnimeRepository.ts:37-50`, `ShareRepository.ts:113-120`) plus the
    same 4-line `getSession()` incantation inlined at five more sites → one exported pair in
    `src/account/`. **~20 lines.**
13. `src/repositories/apiCache.ts:208-215` — `getAnimeRecommendationsCached` singular, zero
    callers. **8 lines.**
14. `src/repositories/AnimeRepository.ts:56-57` — both library selects filter `.is('deleted_at',
    null)` on a column nothing writes. **2 lines.**
15. `package.json` — `expo-constants` declared with no import anywhere. **−1 dep.** (`react-dom`
    and `react-native-screens` show no direct imports but are genuine peers — leave them.)
16. `src/api/concurrency.ts` + `mal-import/index.ts:41-52` — `mapWithConcurrency` allocates an
    ordered `R[]` two of three call sites discard. **~6 lines.**

**Net: −430 lines, −3 deps** (−250 excluding the declined finding 5).

## Where this audit is wrong, recorded so it does not resurface

It argued finding 1 is **"strictly better than plan 19 step 1"** (caching Discover's three list
calls) "since it removes the repeat request rather than caching it". **That is wrong, and acting
on it would delete the compliance half.** `useQuery` caches in memory for the life of the JS
context: a web reload, an app force-close, a second device or a different account all start cold
and re-issue the MAL calls. `api_cache` is a shared Postgres table across every account, so those
same cases are hits. Guardrail #3 obliges us to cache results so MAL's servers are not re-asked,
and an in-memory cache that evaporates on reload does not discharge a licence obligation. They are
complementary; both get built; step 1 first, since it stands alone and needs no sign-off. See
`prd/9-faster-loading.md` open question 2.
