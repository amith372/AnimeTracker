// Search/browse results grouped into whole prospective series — the RN equivalent of the old
// DiscoverRepository.kt. Reuses the same groupIntoSeries() algorithm as import (Phase 3), so a
// show with multiple seasons in one response shows up as ONE row, not one per season.
//
// MAL's list endpoints (`/anime`, `/anime/ranking`, `/anime/season/{year}/{season}`) don't return
// `related_anime` even when requested — only `/anime/{id}` does. So grouping browse results needs
// the same two-phase fetch as import: list first, then one detail call per result. Unlike import
// (which sees the user's *entire* list at once), a browse/search page is a small, arbitrary slice
// of MAL's catalog — it can easily include season 2 of a show but not season 1. Left alone,
// groupIntoSeries would only connect ids it was actually given, silently splitting one show into
// multiple rows. missingSequelPrequelIds() (ported in Phase 1 for exactly this) closes that gap by
// fetching whatever sibling seasons are missing before grouping runs.
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BROWSE_PAGE_SIZE,
  getRanking,
  getSeasonal,
  searchAnime,
  type AnimeBrowseNodeDto,
  type AnimeBrowseResponseDto,
  type AnimeDetailDto,
} from '@/api/malDataApi';
import { getAnimeDetailCachedMany, getBrowsePageCached, type CacheableBrowseQuery } from './apiCache';
import { discoverKeys } from './queryClient';
import { addSeries as addSeriesToLibrary, useTrackedMalIds } from './AnimeRepository';
import { applyAddChoice } from '@/domain/addChoice';
import type { DropReason } from '@/domain/dropReason';
import type { AddChoice } from '@/domain/statusLabel';
import { mapAiringStatus, type ReconcileEntry, type ReconcileSeries } from '@/domain/reconcileSeries';
import {
  groupIntoSeries,
  isGroupableMediaType,
  missingSequelPrequelIds,
  type AnimeRelationInput,
  type GroupedSeries,
} from '@/domain/seriesGrouping';
import { discoverEmptyCause, type DiscoverEmptyCause } from '@/domain/discoverEmptyCause';
import { displayTitle } from '@/domain/title';

export type DiscoverProgress =
  | { kind: 'FETCHING_LIST' }
  | { kind: 'FETCHING_DETAILS'; completed: number; total: number }
  | { kind: 'READY'; series: ReconcileSeries[] }
  | { kind: 'FAILED'; message: string };

const MAX_CLOSURE_PASSES = 5;
// Detail fetches were the whole slowdown here: 25 results awaited one at a time took ~15s (25
// sequential round-trips). Running a handful concurrently instead cuts that to roughly
// total-time / concurrency, while staying well short of "hammering" MAL's servers.
const DETAIL_FETCH_CONCURRENCY = 6;

/** The envelope MAL wraps every list response in, unwrapped to the one thing any caller here uses. */
const toNodes = (r: AnimeBrowseResponseDto): AnimeBrowseNodeDto[] => r.data.map((e) => e.node);

/**
 * One page of raw browse/search results. The three MAL list endpoints differ only in URL and
 * params — everything after this point (detail fetch, closure expansion, grouping, filtering) is
 * identical — so they're dispatched here rather than in three near-identical exported functions.
 *
 * Two of the three go through `apiCache` (plan 19 step 1); search does not, and cannot, because
 * `getBrowsePageCached` takes `CacheableBrowseQuery`, which has no search member. A cached search
 * would be wrong rather than cheap — it is per-submission and the user retypes it to change it.
 * The cached pair are the compliance half of guardrail #3's "cache results": `api_cache` is
 * server-side and shared across every account, so a hit survives a reload, a force-close, a second
 * device and a different user, none of which an in-memory query cache does.
 */
function fetchBrowseNodes(query: DiscoverQuery, offset: number): Promise<AnimeBrowseNodeDto[]> {
  switch (query.kind) {
    case 'RANKING':
      return getBrowsePageCached(query, offset, () => getRanking(query.rankingType, offset).then(toNodes));
    case 'SEASON':
      return getBrowsePageCached(query, offset, () =>
        getSeasonal(query.year, query.season, offset).then(toNodes),
      );
    case 'SEARCH':
      return searchAnime(query.query, offset).then(toNodes);
  }
}

/** Human-readable name for what we were doing, so a failure message says which part broke. */
function describeQuery(query: DiscoverQuery): string {
  switch (query.kind) {
    case 'RANKING':
      return 'fetching rankings';
    case 'SEASON':
      return 'fetching this season';
    case 'SEARCH':
      return 'searching';
  }
}

/** Result of one page: the grouped rows, plus whether MAL likely has more after this one. */
interface DiscoverPage {
  series: ReconcileSeries[];
  hasMore: boolean;
  /** How many results the list/search call returned, before any detail call or grouping. */
  hitCount: number;
  /**
   * How many of those are a type `groupIntoSeries` can build a row from (plan 36 step 5).
   *
   * Counted here because this is the only place the raw hits still exist — by the time grouping has
   * run, a non-groupable hit is indistinguishable from one that was never returned, which is
   * exactly why Discover could not name this cause. Free: `media_type` is already in
   * `mal-discover`'s `BROWSE_FIELDS`, so no new field and no extra request (guardrail #3).
   */
  groupableHitCount: number;
}

/**
 * Runs one page of a Discover query end to end. `nodeLimit` trims the list *before* the expensive
 * per-anime detail phase — see limitNodes.
 */
async function runDiscoverQuery(
  query: DiscoverQuery,
  onProgress: (p: DiscoverProgress) => void,
  options: { offset?: number; nodeLimit?: number } = {},
): Promise<DiscoverPage | null> {
  const { offset = 0, nodeLimit } = options;
  onProgress({ kind: 'FETCHING_LIST' });
  let nodes: AnimeBrowseNodeDto[];
  try {
    nodes = await fetchBrowseNodes(query, offset);
  } catch (e) {
    onProgress({ kind: 'FAILED', message: describeError(e, describeQuery(query)) });
    return null;
  }
  // A full page means there's probably another one; a short page is the end of the results.
  const hasMore = nodes.length === BROWSE_PAGE_SIZE;
  if (nodes.length === 0) {
    onProgress({ kind: 'READY', series: [] });
    return { series: [], hasMore: false, hitCount: 0, groupableHitCount: 0 };
  }

  // Counted on the nodes actually sent to grouping, not on the whole page: `limitNodes` trims the
  // list before the detail phase, so a hit beyond the limit was never a candidate for a row and
  // must not be counted as one that failed to become one.
  const considered = limitNodes(nodes, nodeLimit);
  const groupableHitCount = considered.filter((n) => isGroupableMediaType(n.media_type)).length;

  let series: ReconcileSeries[] = [];
  await fetchDetailsAndGroup(considered, (progress) => {
    if (progress.kind === 'READY') series = progress.series;
    onProgress(progress);
  });
  return { series, hasMore, hitCount: considered.length, groupableHitCount };
}

/**
 * Trims a browse response before the expensive part. The list call returns 25 results but the
 * Discover home screen only renders the first handful of each row, and every result costs a
 * separate `/anime/{id}` detail call (plus closure expansion) — so without this, opening Discover
 * spent roughly 75 per-anime requests to display about 30 tiles. Guardrail #3 asks us to stay
 * light on MAL's servers, and the cheapest request is the one never made. The "View All" screen
 * passes no limit, since there the whole list really is shown.
 */
function limitNodes(nodes: AnimeBrowseNodeDto[], nodeLimit?: number): AnimeBrowseNodeDto[] {
  return nodeLimit === undefined ? nodes : nodes.slice(0, nodeLimit);
}

/** Adds one Discover/Recommendations result to the library with the status the user picked, the
 * entries they ticked and — on the Dropped path — why they stopped, as a whole grouped series.
 * `applyAddChoice` is what turns those into a writable series — including the "Watched" pick,
 * which sets no manual status at all — see src/domain/addChoice.ts. Returns the new series id.
 *
 * `dropReasons` is a required argument rather than one defaulting to `[]`, on a function with two
 * callers that offer different amounts of the question: the Add dialog asks for a reason, the
 * preview screen's chip row does not and passes null. A reason silently lost on the way to
 * `add_series` would insert a perfectly good row with nothing on it, so every caller says which
 * it is. */
export async function addDiscoveredSeries(
  series: ReconcileSeries,
  choice: AddChoice,
  watchedMalIds: readonly number[],
  dropReasons: readonly DropReason[],
): Promise<string> {
  return addSeriesToLibrary(applyAddChoice(series, choice, watchedMalIds, dropReasons));
}

/** A minimal MAL node reference — just enough to fetch + group into a whole series. */
export interface AnimeIdRef {
  id: number;
  title: string;
}

/**
 * Fetches detail + groups a list of candidate anime ids into whole series — exported so
 * Recommendations (Phase 6) can reuse the exact same detail-fetch/closure-expansion/grouping
 * pipeline for its own candidate ids, instead of reimplementing it.
 */
export async function fetchDetailsAndGroup(
  nodes: AnimeIdRef[],
  onProgress: (p: DiscoverProgress) => void,
  opts?: { bypassCache?: boolean; preloadedDetails?: Map<number, AnimeDetailDto> },
): Promise<void> {
  const detailById = new Map<number, AnimeDetailDto>();
  // `preloadedDetails` is detail the caller has already fetched for these exact ids. It exists for
  // Recommendations, which fetches a detail call per candidate to rank them and then hands the
  // ranked list straight here — without this, every one of those ~150 ids got a second
  // `getAnimeDetailCached` round trip for data already sitting in memory, which was most of the
  // wall time on a warm cache. Discover's own callers pass nothing and fetch everything as before.
  // Only the ids in `nodes` are read from it; the closure expansion below asks for genuinely new
  // ids, so it keeps fetching normally.
  const nodesToFetch: AnimeIdRef[] = [];
  for (const node of nodes) {
    const preloaded = opts?.preloadedDetails?.get(node.id);
    if (preloaded === undefined) nodesToFetch.push(node);
    else detailById.set(node.id, preloaded);
  }

  let completed = detailById.size;
  onProgress({ kind: 'FETCHING_DETAILS', completed, total: nodes.length });

  // One cache round trip for every id this batch still needs, rather than one per id (plan 9
  // step 2). Best-effort per node is unchanged and now comes from the bulk read itself: a single
  // hung/broken MAL id (observed happening for real, not just hypothetically) is absent from the
  // returned map instead of aborting the whole batch, and is left out of the grouping below —
  // same as the closure-expansion loop already treats a related id it can't fetch.
  const fetchedById = await getAnimeDetailCachedMany(
    nodesToFetch.map((node) => node.id),
    {
      concurrency: DETAIL_FETCH_CONCURRENCY,
      bypass: opts?.bypassCache,
      onResolved: () => {
        completed++;
        onProgress({ kind: 'FETCHING_DETAILS', completed, total: nodes.length });
      },
    },
  );
  for (const [id, detail] of fetchedById) detailById.set(id, detail);

  if (detailById.size === 0) {
    onProgress({ kind: 'FAILED', message: 'Could not reach MAL for any of these results.' });
    return;
  }

  const animeById = new Map<number, AnimeRelationInput>();
  for (const [id, dto] of detailById) animeById.set(id, toAnimeRelationInput(dto));

  // Closure expansion: pull in any sequel/prequel siblings this batch didn't happen to include,
  // repeating until nothing's left missing (or we hit a safety cap on a pathological chain).
  for (let pass = 0; pass < MAX_CLOSURE_PASSES; pass++) {
    const missing = Array.from(missingSequelPrequelIds(animeById));
    if (missing.length === 0) break;
    // One cache round trip for the pass, then MAL calls only for what the cache didn't answer,
    // throttled to the same width as the detail stage above rather than fired off at once. A
    // pass's `missing` set scales with the batch handed to this function, and Recommendations'
    // candidate pool is now 160 — so an unbounded pass was a burst of a few hundred simultaneous
    // MAL requests, which is the "never hammer endpoints in tight loops" half of CLAUDE.md
    // guardrail #3. Total MAL request count is unchanged; only their pacing, and the number of
    // cache reads, is. Best-effort as before: a related id that can't be fetched is absent from
    // the map and simply left out of the chain.
    const fetched = await getAnimeDetailCachedMany(missing, { concurrency: DETAIL_FETCH_CONCURRENCY });
    for (const [id, detail] of fetched) {
      detailById.set(id, detail);
      animeById.set(id, toAnimeRelationInput(detail));
    }
  }

  const grouped = groupIntoSeries(animeById);
  const series = grouped.map((g) => toReconcileSeries(g, detailById));
  onProgress({ kind: 'READY', series });
}

function describeError(e: unknown, action: string): string {
  return e instanceof Error ? `Error while ${action}: ${e.message}` : `Unknown error while ${action}.`;
}

function toAnimeRelationInput(dto: AnimeDetailDto): AnimeRelationInput {
  return {
    id: dto.id,
    // English where MAL has one — see domain/title.ts. Applied at the mapping boundary so every
    // downstream consumer (grouped series title, per-entry season titles) gets it for free.
    title: displayTitle(dto.title, dto.alternative_titles?.en),
    mediaType: dto.media_type,
    numEpisodes: dto.num_episodes,
    relatedAnime: (dto.related_anime ?? []).map((r) => ({
      relatedId: r.node.id,
      relationType: r.relation_type,
    })),
  };
}

function toReconcileSeries(grouped: GroupedSeries, detailById: Map<number, AnimeDetailDto>): ReconcileSeries {
  const rootDetail = detailById.get(grouped.rootMalId)!;
  const entries: ReconcileEntry[] = grouped.entries.map((entry) => ({
    malId: entry.malId,
    kind: entry.kind,
    orderIndex: entry.orderIndex,
    title: entry.title,
    episodeCount: entry.episodeCount,
    airingStatus: mapAiringStatus(detailById.get(entry.malId)?.status),
    watchState: 'UNWATCHED',
  }));

  const startSeason = rootDetail.start_season;
  const seasonLabel = startSeason
    ? `${startSeason.season.charAt(0).toUpperCase()}${startSeason.season.slice(1)} ${startSeason.year}`
    : null;

  return {
    title: grouped.title,
    coverUrl: rootDetail.main_picture?.medium ?? null,
    genres: (rootDetail.genres ?? []).map((g) => g.name),
    rootMalId: grouped.rootMalId,
    type: grouped.type,
    manualStatus: 'NONE', // placeholder; overwritten with the user's pick on Add
    entries,
    seasonLabel,
    rating: rootDetail.mean ?? null,
  };
}

/** What to load — lets one hook back both the sectioned home screen and the "View All" grid. */
// The cacheable kinds are declared in apiCache.ts, which owns their key space, and search is added
// here — so "search is the one kind that is never cached" is a fact the compiler holds rather than
// a convention two files have to keep agreeing on.
export type DiscoverQuery = CacheableBrowseQuery | { kind: 'SEARCH'; query: string };

export type DiscoverState =
  | { kind: 'LOADING'; message: string }
  // `allTracked` is what lets a screen tell the two empty results apart: MAL returned nothing, or
  // MAL returned plenty and every one of them is already in the library. Both arrive here as an
  // empty `series`, and saying "everything's already in your library" to someone who mistyped a
  // title names a cause that had nothing to do with it (plan 22e).
  // `noneGroupable` is the third cause (plan 36 step 5): MAL returned results and not one of them
  // is a type the allowlist admits, so grouping produced nothing and "No results — check the spelling"
  // blamed the user's typing for a limit of the app. Both flags are derived from
  // `discoverEmptyCause`, which owns the precedence between them — they can never both be true.
  // `trackedMatches` carries the results that were filtered OUT for being in the library already
  // (plan 82, prd/82). It exists because `series` is the filtered list and the tracked matches had
  // no other home: `fetched` derived `allTracked` and was then dropped one line later, so the
  // screen knew a show existed, knew you owned it, and could not take you to it.
  //
  // **Populated in the all-tracked state and nowhere else** (prd/82 q2(a)): the dead end is the
  // defect, and the hiding in the partial case is a design choice nobody has complained about.
  // Switching to q2(b) — always showing tracked matches under their own heading — is a change to
  // the one condition in `trackedMatchesFor`, not to this type.
  | {
      kind: 'READY';
      series: ReconcileSeries[];
      allTracked: boolean;
      noneGroupable: boolean;
      trackedMatches: ReconcileSeries[];
    }
  | { kind: 'ERROR'; message: string };

// How long a Discover result outlives the last screen observing it. Only time *after* the last
// observer unmounts counts, so this is exactly "leave Discover, come back, still warm".
// Thirty minutes rather than `Infinity`: a sitting's worth of browsing is always a hit, while the
// cache entry every submitted search leaves behind is still reclaimed eventually.
const DISCOVER_GC_TIME_MS = 30 * 60 * 1000;

/** The idle state, for a null query (an empty search box). Not a fetch, and not an error. */
const DISCOVER_IDLE: DiscoverState = { kind: 'READY', series: [], allTracked: false, noneGroupable: false, trackedMatches: [] };

/**
 * Runs one page of a Discover query and **throws** on failure, which is what `useQuery` needs.
 *
 * `runDiscoverQuery` reports a failure through its progress callback and resolves anyway — `null`
 * when the list call broke, and `{ series: [], hasMore }` when the list arrived but every detail
 * call failed. Both are indistinguishable from "MyAnimeList has nothing" in the return value
 * alone, so the message is caught off the progress stream and rethrown here. Without this an
 * outage would render as an empty category, with no error and no retry.
 */
/**
 * What one Discover page leaves in the TanStack cache: the grouped rows, plus the two hit counts
 * the empty-cause decision needs (plan 36 step 5).
 *
 * The counts have to be cached *with* the rows rather than recomputed on the way out, because the
 * raw hits are gone by then — `fetchDiscoverPage`'s caller sees only grouped series, and a hit that
 * was never groupable is indistinguishable from one MAL never returned. Account-free, like the rows
 * themselves: both counts are facts about MAL's response and carry nothing about whose library
 * asked (see `discoverKeys`).
 */
interface CachedDiscoverPage {
  series: ReconcileSeries[];
  hitCount: number;
  groupableHitCount: number;
}

async function fetchDiscoverPage(
  query: DiscoverQuery,
  nodeLimit: number | undefined,
  onMessage: (message: string) => void,
): Promise<CachedDiscoverPage> {
  let failure: string | null = null;
  const page = await runDiscoverQuery(
    query,
    (progress) => {
      switch (progress.kind) {
        case 'FETCHING_LIST':
          onMessage('Fetching results...');
          break;
        case 'FETCHING_DETAILS':
          onMessage(`Fetching details (${progress.completed}/${progress.total})...`);
          break;
        case 'FAILED':
          failure = progress.message;
          break;
        case 'READY':
          // The rows come back as this function's return value instead, so there is nothing to do
          // here — `useQuery` owns the settled state now.
          break;
      }
    },
    { nodeLimit },
  );
  if (failure !== null) throw new Error(failure);
  // Unreachable: a null page always arrives with a FAILED message, which the line above has
  // already thrown on. Kept so the type narrows without a non-null assertion, and so a future
  // change to `runDiscoverQuery` that returns null silently cannot read as an empty category.
  if (!page) throw new Error(`Error while ${describeQuery(query)}.`);
  return { series: page.series, hitCount: page.hitCount, groupableHitCount: page.groupableHitCount };
}

/**
 * Runs a Discover query, tracks its progress, and filters out anything already in the library —
 * shared between the sectioned home screen (one call per section) and the search results.
 * `query: null` means idle (e.g. the search box is empty). Returns a `retry()` alongside the
 * state so error screens (e.g. a MAL 504) can re-run the same query without the caller needing to
 * change anything about `query` itself.
 *
 * **On TanStack Query as of plan 19 step 2**, replacing a `useState`/`useEffect`/`retryNonce` trio
 * that re-ran the whole pipeline — list call, one `/anime/{id}` per result, closure expansion,
 * grouping — every time the screen mounted. Leaving Discover and coming back now paints the rows
 * it already had.
 *
 * **This is the in-session half of the saving, and it does not replace plan 19 step 1's
 * `api_cache`** (prd/9 q2, answered against an audit that wanted step 1 deleted). This cache is in
 * memory for the life of the JS context: a web reload, a force-close, a second device or a
 * different account all start cold and re-issue every MAL call. `api_cache` is a shared Postgres
 * table, so those same cases are hits — and guardrail #3's "cache results" is an obligation to
 * MyAnimeList's servers, which a cache that evaporates on reload cannot discharge. The two are
 * complementary; neither makes the other redundant.
 *
 * Three options are set against the client-wide defaults in `queryClient.ts`, each for a reason:
 *
 * - **`retry: false`.** The default is `retry: 1`, which would silently run this entire pipeline a
 *   second time on any failure — dozens of MAL requests, against guardrail #3's "never hammer
 *   endpoints in tight loops", to redo something that just failed. The retry here is a button the
 *   user presses.
 * - **`enabled`**, so a null query costs nothing. The hook is still called unconditionally (Rules
 *   of Hooks); only the fetch is conditional.
 * - **`gcTime`**, above.
 *
 * `staleTime: Infinity` is inherited rather than set, and means here what it means for the
 * library: nothing refetches on its own. It is also what makes the client-wide
 * `refetchOnWindowFocus` a no-op for this screen — that option refetches only *stale* queries, so
 * returning to a browser tab does not quietly re-ask MyAnimeList for a season list that cannot
 * have changed.
 */
export function useDiscoverResults(
  query: DiscoverQuery | null,
  nodeLimit?: number,
): [DiscoverState, () => void] {
  const tracked = useTrackedMalIds();
  // The progress line ("Fetching details (12/25)...") has nowhere to live in TanStack Query, which
  // models a fetch as pending-then-settled with no channel in between — so it stays local state,
  // written from inside the queryFn. It is per-hook rather than per-cache-entry, which matters in
  // exactly one case: if two mounted components ever shared a key, the deduped fetch would run for
  // one of them and the other would show the generic "Loading..." fallback below. No two sections
  // share a query today, and that fallback is the old initial message either way.
  const [progressMessage, setProgressMessage] = useState<string | null>(null);

  const result = useQuery({
    queryKey: query ? discoverKeys.results(query, nodeLimit) : discoverKeys.idle,
    enabled: query !== null,
    retry: false,
    gcTime: DISCOVER_GC_TIME_MS,
    queryFn: () => {
      setProgressMessage('Loading...');
      // Non-null by `enabled` above: the queryFn does not run for a null query.
      return fetchDiscoverPage(query!, nodeLimit, setProgressMessage);
    },
  });

  const retry = result.refetch;

  if (!query) return [DISCOVER_IDLE, retry];
  // A failure already being retried reads as loading rather than as the error it is about to
  // replace — otherwise pressing Retry leaves the message and the button sitting on screen.
  if (result.isError && !result.isFetching) {
    const message = result.error instanceof Error ? result.error.message : `Error while ${describeQuery(query)}.`;
    return [{ kind: 'ERROR', message }, retry];
  }
  if (result.data === undefined) return [{ kind: 'LOADING', message: progressMessage ?? 'Loading...' }, retry];

  // The tracked filter runs here, on the way out, and never inside the query — which is what lets
  // a show added from this very screen vanish from the list with no refetch and no MAL call, and
  // what keeps the cached payload account-free (see `discoverKeys`). `fetched` is the unfiltered
  // array, and the only place the difference between "MyAnimeList returned nothing" and "every
  // result is already yours" still exists.
  const fetched = result.data.series;
  const shown = fetched.filter((s) => isNotTracked(s, tracked));
  // `allTracked` is unchanged in meaning — `discoverEmptyCause` returns ALL_TRACKED on exactly the
  // old condition (`fetched.length > 0 && shown.length === 0`). What moved is where the precedence
  // between it and the new cause is decided: once, in a tested pure function, rather than in the
  // ternary on the screen.
  const cause = discoverEmptyCause({
    shownCount: shown.length,
    groupedCount: fetched.length,
    hitCount: result.data.hitCount,
    groupableHitCount: result.data.groupableHitCount,
  });
  return [
    {
      kind: 'READY',
      series: shown,
      allTracked: cause === 'ALL_TRACKED',
      noneGroupable: cause === 'NONE_GROUPABLE',
      trackedMatches: trackedMatchesFor(fetched, tracked, cause),
    },
    retry,
  ];
}

/** A prospective series is only worth showing if none of its entries is already in the library. */
function isNotTracked(series: ReconcileSeries, tracked: Set<number>): boolean {
  return series.entries.every((e) => !tracked.has(e.malId));
}

/**
 * The results that were filtered out for being tracked already — the other half of `isNotTracked`.
 *
 * **Returns `[]` unless every match was filtered out** (prd/82 q2(a)). In that state the answer is
 * `fetched` entire, since `shown` is empty by definition; the filter is kept rather than returning
 * `fetched` directly so that relaxing the condition for q2(b) cannot leave this field quietly
 * including addable results too.
 */
function trackedMatchesFor(
  fetched: ReconcileSeries[],
  tracked: Set<number>,
  cause: DiscoverEmptyCause,
): ReconcileSeries[] {
  if (cause !== 'ALL_TRACKED') return [];
  return fetched.filter((series) => !isNotTracked(series, tracked));
}

export interface PaginatedDiscover {
  state: DiscoverState;
  retry: () => void;
  loadMore: () => void;
  loadingMore: boolean;
  hasMore: boolean;
}

/**
 * The "View All" grid's data source: the same query as a preview row, but walked page by page.
 *
 * SPECS.md §4 always described this screen as paginated; it wasn't — it rendered a single
 * `limit=25` response and never followed the offset, so a category was permanently capped at 25
 * results minus whatever the user already tracked. Pages accumulate rather than replace, and are
 * deduped by `rootMalId` because grouping can legitimately produce the same series from two
 * different pages (page 1 has season 3, page 2 has season 1, both group to one show).
 */
export function usePaginatedDiscover(query: DiscoverQuery | null): PaginatedDiscover {
  const [pages, setPages] = useState<ReconcileSeries[]>([]);
  // Accumulated across pages, not read off the first one: "View All" walks the offset, so a second
  // page's hits are as much a part of "did anything groupable come back" as the first page's.
  // Reset with `pages` whenever the query changes (plan 36 step 5).
  const [hits, setHits] = useState({ total: 0, groupable: 0 });
  const [state, setState] = useState<DiscoverState>({ kind: 'READY', series: [], allTracked: false, noneGroupable: false, trackedMatches: [] });
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);
  const tracked = useTrackedMalIds();
  const queryKey = query ? `${retryNonce}:${JSON.stringify(query)}` : null;
  const retry = () => setRetryNonce((n) => n + 1);

  // `loading` guards against a scroll that fires loadMore again while a page is still in flight,
  // which would fetch the same offset twice and double every row on the screen.
  const loading = state.kind === 'LOADING' || loadingMore;

  const loadMore = () => {
    if (!query || loading || !hasMore) return;
    setLoadingMore(true);
    runDiscoverQuery(query, () => {}, { offset })
      .then((page) => {
        if (!page) return;
        setPages((current) => dedupeByRoot([...current, ...page.series]));
        setHits((current) => ({
          total: current.total + page.hitCount,
          groupable: current.groupable + page.groupableHitCount,
        }));
        setOffset((current) => current + BROWSE_PAGE_SIZE);
        setHasMore(page.hasMore);
      })
      .finally(() => setLoadingMore(false));
  };

  useEffect(() => {
    if (!query) {
      setPages([]);
      setHits({ total: 0, groupable: 0 });
      setState({ kind: 'READY', series: [], allTracked: false, noneGroupable: false, trackedMatches: [] });
      setHasMore(false);
      return;
    }
    let cancelled = false;
    setPages([]);
    setHits({ total: 0, groupable: 0 });
    setOffset(0);
    setHasMore(false);
    setState({ kind: 'LOADING', message: 'Loading...' });

    runDiscoverQuery(
      query,
      (progress) => {
        if (cancelled) return;
        switch (progress.kind) {
          case 'FETCHING_LIST':
            setState({ kind: 'LOADING', message: 'Fetching results...' });
            break;
          case 'FETCHING_DETAILS':
            setState({ kind: 'LOADING', message: `Fetching details (${progress.completed}/${progress.total})...` });
            break;
          case 'READY':
            // The rows live in `pages`, not here — this only moves the state machine off LOADING.
            setState({ kind: 'READY', series: [], allTracked: false, noneGroupable: false, trackedMatches: [] });
            break;
          case 'FAILED':
            setState({ kind: 'ERROR', message: progress.message });
            break;
        }
      },
      { offset: 0 },
    ).then((page) => {
      if (cancelled || !page) return;
      setPages(dedupeByRoot(page.series));
      setHits({ total: page.hitCount, groupable: page.groupableHitCount });
      setOffset(BROWSE_PAGE_SIZE);
      setHasMore(page.hasMore);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  if (state.kind === 'ERROR' || (state.kind === 'LOADING' && pages.length === 0)) {
    return { state, retry, loadMore, loadingMore, hasMore };
  }
  const shown = pages.filter((s) => isNotTracked(s, tracked));
  const cause = discoverEmptyCause({
    shownCount: shown.length,
    groupedCount: pages.length,
    hitCount: hits.total,
    groupableHitCount: hits.groupable,
  });
  return {
    state: {
      kind: 'READY',
      series: shown,
      allTracked: cause === 'ALL_TRACKED',
      noneGroupable: cause === 'NONE_GROUPABLE',
      // prd/82 q3: the browse grid shares ResultsGrid and has the same dead end, so it gets the
      // same treatment. `pages` is this path's `fetched`.
      trackedMatches: trackedMatchesFor(pages, tracked, cause),
    },
    retry,
    loadMore,
    loadingMore,
    hasMore,
  };
}

/** Grouping can yield the same series from two different pages — keep the first occurrence. */
function dedupeByRoot(list: ReconcileSeries[]): ReconcileSeries[] {
  const seen = new Set<number>();
  return list.filter((s) => (seen.has(s.rootMalId) ? false : (seen.add(s.rootMalId), true)));
}
