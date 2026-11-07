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
import { addSeries as addSeriesToLibrary, useTrackedMalIds } from './AnimeRepository';
import { applyAddChoice } from '@/domain/addChoice';
import type { DropReason } from '@/domain/dropReason';
import type { AddChoice } from '@/domain/statusLabel';
import { mapAiringStatus, type ReconcileEntry, type ReconcileSeries } from '@/domain/reconcileSeries';
import { groupIntoSeries, missingSequelPrequelIds, type AnimeRelationInput, type GroupedSeries } from '@/domain/seriesGrouping';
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
    return { series: [], hasMore: false };
  }

  let series: ReconcileSeries[] = [];
  await fetchDetailsAndGroup(limitNodes(nodes, nodeLimit), (progress) => {
    if (progress.kind === 'READY') series = progress.series;
    onProgress(progress);
  });
  return { series, hasMore };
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
 * `dropReason` is a required argument rather than one defaulting to null, on a function with two
 * callers that offer different amounts of the question: the Add dialog asks for a reason, the
 * preview screen's chip row does not and passes null. A reason silently lost on the way to
 * `add_series` would insert a perfectly good row with nothing on it, so every caller says which
 * it is. */
export async function addDiscoveredSeries(
  series: ReconcileSeries,
  choice: AddChoice,
  watchedMalIds: readonly number[],
  dropReason: DropReason | null,
): Promise<string> {
  return addSeriesToLibrary(applyAddChoice(series, choice, watchedMalIds, dropReason));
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
  | { kind: 'READY'; series: ReconcileSeries[]; allTracked: boolean }
  | { kind: 'ERROR'; message: string };

/**
 * Runs a Discover query, tracks its progress, and filters out anything already in the library —
 * shared between the sectioned home screen (one call per section) and the "View All" grid.
 * `query: null` means idle (e.g. the search box is empty). Returns a `retry()` alongside the
 * state so error screens (e.g. a MAL 504) can re-run the same query without the caller needing to
 * change anything about `query` itself.
 */
export function useDiscoverResults(
  query: DiscoverQuery | null,
  nodeLimit?: number,
): [DiscoverState, () => void] {
  const [state, setState] = useState<DiscoverState>({ kind: 'READY', series: [], allTracked: false });
  const [retryNonce, setRetryNonce] = useState(0);
  const tracked = useTrackedMalIds();
  const queryKey = query ? `${retryNonce}:${nodeLimit ?? 'all'}:${JSON.stringify(query)}` : null;
  const retry = () => setRetryNonce((n) => n + 1);

  useEffect(() => {
    if (!query) {
      setState({ kind: 'READY', series: [], allTracked: false });
      return;
    }
    let cancelled = false;
    setState({ kind: 'LOADING', message: 'Loading...' });

    const onProgress = (progress: DiscoverProgress) => {
      if (cancelled) return;
      switch (progress.kind) {
        case 'FETCHING_LIST':
          setState({ kind: 'LOADING', message: 'Fetching results...' });
          break;
        case 'FETCHING_DETAILS':
          setState({ kind: 'LOADING', message: `Fetching details (${progress.completed}/${progress.total})...` });
          break;
        case 'READY':
          // Unfiltered here — the tracked filter runs once, on the way out of the hook, so this
          // array stays the record of what MAL actually returned.
          setState({ kind: 'READY', series: progress.series, allTracked: false });
          break;
        case 'FAILED':
          setState({ kind: 'ERROR', message: progress.message });
          break;
      }
    };

    runDiscoverQuery(query, onProgress, { nodeLimit });

    return () => {
      cancelled = true;
    };
    // queryKey is a stable, deep-equality-safe stand-in for `query` itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey]);

  if (state.kind !== 'READY') return [state, retry];
  const shown = state.series.filter((s) => isNotTracked(s, tracked));
  return [{ kind: 'READY', series: shown, allTracked: state.series.length > 0 && shown.length === 0 }, retry];
}

/** A prospective series is only worth showing if none of its entries is already in the library. */
function isNotTracked(series: ReconcileSeries, tracked: Set<number>): boolean {
  return series.entries.every((e) => !tracked.has(e.malId));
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
 * CLAUDE.md §4 always described this screen as paginated; it wasn't — it rendered a single
 * `limit=25` response and never followed the offset, so a category was permanently capped at 25
 * results minus whatever the user already tracked. Pages accumulate rather than replace, and are
 * deduped by `rootMalId` because grouping can legitimately produce the same series from two
 * different pages (page 1 has season 3, page 2 has season 1, both group to one show).
 */
export function usePaginatedDiscover(query: DiscoverQuery | null): PaginatedDiscover {
  const [pages, setPages] = useState<ReconcileSeries[]>([]);
  const [state, setState] = useState<DiscoverState>({ kind: 'READY', series: [], allTracked: false });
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
        setOffset((current) => current + BROWSE_PAGE_SIZE);
        setHasMore(page.hasMore);
      })
      .finally(() => setLoadingMore(false));
  };

  useEffect(() => {
    if (!query) {
      setPages([]);
      setState({ kind: 'READY', series: [], allTracked: false });
      setHasMore(false);
      return;
    }
    let cancelled = false;
    setPages([]);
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
            setState({ kind: 'READY', series: [], allTracked: false });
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
  return {
    state: { kind: 'READY', series: shown, allTracked: pages.length > 0 && shown.length === 0 },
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
