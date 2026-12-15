// Recommendations (Phase 6) — SPECS.md §7. Two independent halves feed one ranked candidate
// list: a MAL-based tally (how often each candidate shows up across every non-dropped watched
// series' own `recommendations`) and a taste profile built from those same series — genre
// affinity, plus studio, source-material and era affinity since plan 1 step 5. `liked` series
// count for more in every half, and dropped series count against the genre one.
//
// Plan 1 step 7 adds a third, optional source: a model asked for lesser-known shows that fit the
// user's written taste profile (GeneratedCandidateRepository). It is the only source that can
// reach a show MAL's recommendation graph never links to this library, and it is strictly
// additive — when it doesn't run, the two halves above produce exactly the list they did before,
// plus one line of notice saying so. The
// "Catch up" list is unrelated and purely local — no MAL calls, no ranking, just unwatched TV
// seasons inside series that are already Watched/Watched X/Y.
import { type AnimeDetailDto } from '@/api/malDataApi';
import { getAnimeDetailCachedMany, getAnimeRecommendationsCachedMany } from './apiCache';
import {
  buildEraCentre,
  buildGenreAffinity,
  buildTagAffinity,
  diversifyRanked,
  getCatchUpEntries,
  isExcludedCandidate,
  isRecommendationSource,
  rankCandidates,
  seedMalIds,
  selectCandidatePool,
  tallyMalRecommendations,
  type CatchUpItem,
  type RecommendationCandidate,
  type RecommendedRef,
} from '@/domain/recommendations';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
import { isGroupableMediaType } from '@/domain/seriesGrouping';
import { isWithinObscurityCeiling } from '@/domain/candidateGenerator';
import { fetchDetailsAndGroup, type DiscoverProgress } from './DiscoverRepository';
import { fetchGeneratedCandidates } from './GeneratedCandidateRepository';
import { saveRecommendations } from './RecommendationCacheRepository';
import { recommendationListFingerprint } from '@/domain/recommendationCache';
import { getStoredTasteProfileOnce } from './TasteProfileRepository';
import { useMemo } from 'react';
import { getAllSeriesOnce, useLibrary } from './AnimeRepository';

export type RecommendProgress =
  | { kind: 'FETCHING_SOURCES'; completed: number; total: number }
  | { kind: 'FETCHING_CANDIDATES'; completed: number; total: number }
  | { kind: 'GROUPING'; completed: number; total: number }
  /** `generatorNotice` is step 7's degrade line — null when the model's picks are in the list. */
  | { kind: 'READY'; series: ReconcileSeries[]; generatorNotice: string | null }
  | { kind: 'FAILED'; message: string };

// Bumped from 8 (Discover/Import's concurrency) to 12: unlike those, this screen is a one-shot
// action the user is actively staring at a spinner for — CLAUDE.md guardrail #3 asks us not to
// hammer MAL in *tight loops*, not to throttle a single user-triggered burst. A cold run (no cache)
// against a real-sized watched library was observed taking close to a minute; the two fetch stages
// below are the whole cost, so cutting each stage's wall time is the whole fix.
const SOURCE_FETCH_CONCURRENCY = 12;
const CANDIDATE_FETCH_CONCURRENCY = 12;
// How many rows the finished list holds. Raised from 30 at the user's request — the wide-web list
// now wraps into a vertically scrolling grid rather than a horizontal row, so a longer list is
// genuinely browsable instead of running off the edge of the window.
//
// **Counts grouped, recommendable series — not candidate ids.** It used to trim the ranked
// candidate list *before* grouping, which made it impossible to honour: grouping then collapsed
// each sequel chain into one row and the post-grouping exclusion dropped every row overlapping the
// library, so sixty ids reliably arrived as roughly half that many rows (32 observed, against a
// constant claiming 60). The slice moved below the grouping stage; this is the first number here
// that means what a reader of the screen would assume it means.
const MAX_RECOMMENDATIONS = 60;
// A watched library can easily tally 200+ unique candidates across all its series'
// recommendations, and fetching detail for every one of them made this take minutes — so the pool
// is capped. This is the one knob here that genuinely costs MAL requests (one detail call each,
// plus closure expansion), which makes it the number to lower first if this ever feels slow; the
// shared api_cache absorbs repeat runs, but a cold one really does make one call per entry here.
//
// Raised 80 → 160 once the slice above started counting rows, because 80 cannot *fill* a
// sixty-row list: grouping collapses sequel chains and the post-grouping exclusion removes
// anything touching the library, so the pool has to be comfortably larger than the row count it
// has to produce, not equal to it. This is now the only bound on the whole pipeline — everything
// downstream is a subset of it — so it is also what bounds the grouping stage's cost.
// How the budget is *divided* among the user's watched series is selectCandidatePool's job, not
// this constant's.
const MAX_CANDIDATE_DETAILS = 160;

/**
 * Reactive "Catch up" list — unwatched TV seasons inside Watched/Watched X/Y series. Purely local
 * (no MAL calls), so unlike fetchRecommendations below it needs no progress reporting.
 *
 * Passes the underlying library read's loading/error state through rather than just the items:
 * derived from an empty list, "nothing to catch up on" and "the library read failed" are the same
 * value, and the screen was rendering the failure as "you're all caught up!" — the most misleading
 * possible reading of a network error.
 *
 * **Since plan 72 that error is narrower, and this hook is why the narrowing is worth having here
 * rather than at the screen**: `useLibrary` reports a failure only when there is nothing to paint
 * (src/domain/libraryReadFailure.ts), so a failed background refetch now leaves the catch-up list
 * derived from the still-cached library instead of blanking it. What still comes through is a first
 * read that failed, and an expired session — both of which the screen must keep reporting.
 */
export function useCatchUp(): { items: CatchUpItem[]; isLoading: boolean; error: Error | null } {
  const { series, isLoading, error } = useLibrary();
  // Memoized on `series`, whose identity is stable between renders thanks to TanStack Query's
  // structural sharing. Without this, getCatchUpEntries built a fresh array on every render, which
  // the Recommendations screen then fed into a genre-options memo and a prune effect — a new
  // identity each pass defeated the memo and re-ran the effect constantly (see the guard in
  // recommend.tsx, which exists to stop that turning into an update loop).
  const items = useMemo(() => getCatchUpEntries(series), [series]);
  return { items, isLoading, error };
}

/** Runs the full MAL-based + genre-based recommendation pipeline and reports progress as it goes.
 * `bypassCache` backs the Recommendations screen's manual "refresh" action — it skips reading the
 * shared api_cache table, so a refresh gets genuinely fresh MAL data without wiping what every
 * other user has cached (see apiCache.ts's cached() for why a full-table clear would be wrong on a
 * shared cache). **It never skips a write, but as of plan 61 steps 4-5 that only describes
 * `resolve:`** — the one key space in this pipeline the client still authors. `detail:` and `recs:`
 * are written by the Edge Function that made the MAL call, and the bypass reaches *its* cache too:
 * the flag travels into the request body (plan 61 step 3), which is what keeps this a full refresh
 * rather than fresh candidates built from month-old details. */
export async function fetchRecommendations(
  onProgress: (p: RecommendProgress) => void,
  opts?: { bypassCache?: boolean },
): Promise<void> {
  const allSeries = await getAllSeriesOnce();
  const sourceSeries = allSeries.filter(isRecommendationSource);

  // Plan 9 step 3. Every exit below goes through this rather than calling onProgress directly, so
  // a finished list is always stored under the digest of the library snapshot it was computed
  // from — `allSeries`, read once above, not the live library, which may have moved during the
  // minute this pipeline takes. Storing it against a library it doesn't describe would be worse
  // than not storing it at all: the next visit would render a stale list and call it fresh.
  //
  // An empty list is stored like any other. "Nothing to recommend" is a real answer, arrived at
  // the same expensive way, and it is the answer least worth recomputing on every visit.
  //
  // Not awaited and never allowed to fail the run: the list is already correct and on its way to
  // the screen, and a cache write that couldn't happen costs one slow visit (see
  // saveRecommendations). The fingerprint is computed here rather than inside it so the snapshot,
  // not the repository's own later read, is what it describes.
  //
  // The profile stamp (plan 26c) is read from the same cache entry fetchGeneratedCandidates reads
  // the profile from, so the list is filed under the identity of the profile it actually drew its
  // model picks from — not a profile regenerated while this pipeline was running. Null when the
  // account has no profile, which is a state the run is perfectly happy in.
  const profileStamp = (await getStoredTasteProfileOnce())?.sourceFingerprint ?? null;
  const fingerprint = recommendationListFingerprint(allSeries, profileStamp);
  const finish = (series: ReconcileSeries[], generatorNotice: string | null) => {
    void saveRecommendations(series, generatorNotice, fingerprint);
    onProgress({ kind: 'READY', series, generatorNotice });
  };

  if (sourceSeries.length === 0) {
    finish([], null);
    return;
  }

  // Step 7's generator, started here and awaited after the source stage. It needs nothing from
  // that stage — only the library, already read above — so running the two concurrently hides a
  // model call plus up to twelve MAL searches inside a wait the user was paying anyway. It never
  // rejects (see fetchGeneratedCandidates' header), which is what makes starting it before anyone
  // awaits it safe rather than an unhandled rejection.
  const generatedPromise = fetchGeneratedCandidates(allSeries, { bypassCache: opts?.bypassCache });

  onProgress({ kind: 'FETCHING_SOURCES', completed: 0, total: sourceSeries.length });
  const rootMalIds = sourceSeries.map((s) => s.rootMalId);
  // A series is only "done" once *both* its key spaces have settled, which is what keeps this
  // counter meaning what it meant when the stage made two calls per series inside one lambda.
  // Both bulk reads drive the same counter, so without the pair count it would reach the total
  // twice. `unique(user_id, root_mal_id)` is what makes counting by root id safe — two source
  // series cannot share one.
  const settledSpacesByRootId = new Map<number, number>();
  let sourcesCompleted = 0;
  const countSettled = (id: number) => {
    const settled = (settledSpacesByRootId.get(id) ?? 0) + 1;
    settledSpacesByRootId.set(id, settled);
    if (settled < 2) return;
    sourcesCompleted++;
    onProgress({ kind: 'FETCHING_SOURCES', completed: sourcesCompleted, total: sourceSeries.length });
  };
  // Two bulk reads rather than two calls per series: on a warm cache this stage is now two cache
  // round trips instead of `2 × watched series` of them, which on a real library was most of the
  // wall time before the finished list could even start being computed (plan 9 step 2).
  //
  // The second half is the studio/source/era half of the taste profile. The `series` table stores
  // `genres` and no other metadata, so unlike genre these have to come from MAL — one cached
  // `anime/{rootMalId}` detail call per watched series, asked for here in the stage that was
  // already fetching per source series rather than as a stage of its own. Cheap on a warm cache
  // (mal-import writes the very same `detail:` keys for every entry in the user's list), and the
  // whole cost of a cold one is this stage going from one call per source series to two.
  //
  // Best-effort on both sides, which the bulk read gives for free: an id whose fetch failed is
  // simply absent from its map, so a series whose detail is missing still contributes to the MAL
  // tally and vice versa — the reason this used to need `allSettled` over a pair of calls. The two
  // run concurrently at the same width each, so a cold run has the same number of MAL requests in
  // flight (2 × 12) as the old twelve-series-wide loop making two calls apiece.
  const [recommendationsByRootId, detailByRootId] = await Promise.all([
    getAnimeRecommendationsCachedMany(rootMalIds, {
      concurrency: SOURCE_FETCH_CONCURRENCY,
      bypass: opts?.bypassCache,
      onResolved: countSettled,
    }),
    getAnimeDetailCachedMany(rootMalIds, {
      concurrency: SOURCE_FETCH_CONCURRENCY,
      bypass: opts?.bypassCache,
      onResolved: countSettled,
    }),
  ]);

  // Re-keyed from MAL root id to series id, which is what every consumer below is written against.
  const recommendedBySeries = new Map<string, RecommendedRef[]>();
  const detailBySeries = new Map<string, AnimeDetailDto>();
  for (const series of sourceSeries) {
    const recs = recommendationsByRootId.get(series.rootMalId);
    if (recs) {
      recommendedBySeries.set(
        series.id,
        (recs.recommendations ?? []).map((r) => ({
          id: r.node.id,
          numRecommendations: r.num_recommendations ?? 0,
        })),
      );
    }
    const detail = detailByRootId.get(series.rootMalId);
    if (detail) detailBySeries.set(series.id, detail);
  }

  const malTally = tallyMalRecommendations(
    sourceSeries.map((s) => ({ liked: s.liked, recommended: recommendedBySeries.get(s.id) ?? [] })),
  );
  // Dropped series feed two different things now: the exclusion set below, and the negative half
  // of the genre profile. Exclusion only ever removed the dropped shows themselves and their
  // relatives, which left the app unable to learn anything from a drop - the single strongest
  // signal the user gives it about what they don't want.
  const droppedSeries = allSeries.filter((s) => s.manualStatus === 'DROPPED');
  // `entries` on the *watched* side as well as the dropped one, since the positive half is now
  // scaled by how much of each series the user has actually marked watched (watchedDepthWeight) -
  // a show finished over six seasons says more about taste than an import sitting at 0/5, and
  // before this they voted identically.
  const genreAffinity = buildGenreAffinity(
    sourceSeries.map((s) => ({ liked: s.liked, genres: s.genres, entries: s.entries })),
    // Entries and not just genres, since the penalty is now scaled by how far the user got before
    // bailing (droppedPenaltyWeight) — a show abandoned in episode 1 says far more about its
    // genres than one abandoned five seasons in.
    droppedSeries.map((s) => ({ genres: s.genres, entries: s.entries })),
  );
  // The axes added beyond genre, all built from the detail fetched above and all positive-only —
  // see buildTagAffinity for why the drop signal stays genre-only. A series whose detail call
  // failed simply contributes nothing to these, the same way it already contributes nothing to the
  // tally.
  const tasteSources = sourceSeries.map((s) => ({
    liked: s.liked,
    entries: s.entries,
    detail: detailBySeries.get(s.id),
  }));
  const studioAffinity = buildTagAffinity(
    tasteSources.map((s) => ({
      liked: s.liked,
      entries: s.entries,
      tags: (s.detail?.studios ?? []).map((st) => st.name),
    })),
  );
  const sourceAffinity = buildTagAffinity(
    tasteSources.map((s) => ({
      liked: s.liked,
      entries: s.entries,
      tags: s.detail?.source ? [s.detail.source] : [],
    })),
  );
  const eraCentre = buildEraCentre(
    tasteSources.map((s) => ({
      liked: s.liked,
      entries: s.entries,
      startYear: s.detail?.start_season?.year ?? null,
    })),
  );

  const trackedMalIds = new Set(allSeries.flatMap((s) => s.entries.map((e) => e.malId)));
  const droppedMalIds = new Set(droppedSeries.flatMap((s) => s.entries.map((e) => e.malId)));

  // Which candidates are worth a detail call. The cheap exclusions (already tracked, or itself a
  // dropped series) need no fetch, so they're applied to each source series' own recommendations
  // before selection; the budget is then divided by giving every series a turn rather than by one
  // global sort — see selectCandidatePool for why letting popularity choose the pool made the
  // taste-based ranking downstream largely moot.
  //
  // This also absorbs the "no series recommended anything" early return that used to sit above:
  // that and "the exclusions left nothing" are the same outcome by two routes, and the single
  // emptiness check below covers both.
  const deterministicIds = selectCandidatePool(
    sourceSeries.map((s) => ({
      recommended: (recommendedBySeries.get(s.id) ?? []).filter(
        (r) => !trackedMalIds.has(r.id) && !droppedMalIds.has(r.id),
      ),
    })),
    MAX_CANDIDATE_DETAILS,
  );

  // ---------------------------------------------------------------------------------------------
  // TEMPORARY — `[plan37 probe]`, plan 37 step 2. Delete with step 3, which is gated on what this
  // measures (prd/21 Q4: if the union adds almost nothing, the plan closes here and nothing ships).
  //
  // **It computes the union and deliberately does not use it.** `deterministicIds` above is
  // untouched, so this run produces exactly the list the run before it did — that is step 2's own
  // check, and a changed `rows` is its failure. Both numbers have to come from ONE run on ONE
  // library, which is why the union is computed here rather than measured by building it: plan 36
  // landed step 3 before step 2's number was read, the baseline stopped existing, and the probe
  // had to be rebuilt to answer both questions at once. This is that lesson applied in advance.
  //
  // The extra `recs:` calls are exactly the cost option A would pay in step 3 — one per watched
  // non-root entry, same 30-day shared cache, same concurrency, no new field and no version bump.
  // It is deliberately NOT wired into `countSettled`: that counter expects exactly two settles per
  // root id, and feeding it a third key space would drive the progress bar past its total.
  const probeEntryIds = [
    ...new Set(sourceSeries.flatMap((series) => seedMalIds(series).filter((id) => id !== series.rootMalId))),
  ];
  const probeEntryRecs = await getAnimeRecommendationsCachedMany(probeEntryIds, {
    concurrency: SOURCE_FETCH_CONCURRENCY,
    bypass: opts?.bypassCache,
  });
  // Post-exclusion on both sides, so the two numbers are comparable: the pool is chosen from ids
  // that survive the tracked/dropped filter, and a raw count would flatter the union by including
  // shows the user already has.
  const admissible = (id: number) => !trackedMalIds.has(id) && !droppedMalIds.has(id);
  const probeRootIds = new Set<number>();
  for (const series of sourceSeries) {
    for (const ref of recommendedBySeries.get(series.id) ?? []) {
      if (admissible(ref.id)) probeRootIds.add(ref.id);
    }
  }
  const probeUnionIds = new Set(probeRootIds);
  for (const id of probeEntryIds) {
    for (const ref of probeEntryRecs.get(id)?.recommendations ?? []) {
      if (admissible(ref.node.id)) probeUnionIds.add(ref.node.id);
    }
  }
  console.log(
    `[plan37 probe] sources=${sourceSeries.length} entrySeeds=${probeEntryIds.length}` +
      ` rootIds=${probeRootIds.size} unionIds=${probeUnionIds.size} pooled=${deterministicIds.length}`,
  );
  // ---------------------------------------------------------------------------------------------

  // The generator's ids join the pool rather than forming a list of their own: they then go
  // through the same detail fetch, exclusion, ranking, diversification and grouping as every other
  // candidate, and the only thing that marks them out downstream is MODEL_PICK_BONUS. A separate
  // list would have meant a second grouping pass and a second set of exclusions to keep in step.
  //
  // They are added *outside* MAX_CANDIDATE_DETAILS, not inside it. The budget exists to cap how
  // much of the MAL recommendation graph gets a detail call; spending part of it on the twelve ids
  // that came from somewhere else entirely would trade away the deterministic pool's breadth to
  // pay for the discovery half, which is the opposite of what both are for. The extra cost is
  // bounded at twelve calls by MAX_GENERATED_TITLES.
  const generated = await generatedPromise;
  const generatedIds = generated.malIds.filter(
    (id) => !trackedMalIds.has(id) && !droppedMalIds.has(id) && !deterministicIds.includes(id),
  );
  const candidateIds = [...deterministicIds, ...generatedIds];

  if (candidateIds.length === 0) {
    finish([], generated.notice);
    return;
  }

  onProgress({ kind: 'FETCHING_CANDIDATES', completed: 0, total: candidateIds.length });
  let candidatesCompleted = 0;
  // One cache round trip for the whole pool (up to MAX_CANDIDATE_DETAILS + the generator's ids)
  // instead of one per candidate — the single biggest of the three stages plan 9 step 2 moved onto
  // the bulk read, since this is where a warm run spent ~160 sequential trips to our own Postgres.
  //
  // Best-effort per candidate is unchanged and now comes from the bulk read itself: one bad MAL id
  // (a genuine, observed failure mode — one candidate consistently timed out here, not just a
  // flaky one-off) is absent from the map rather than sinking every recommendation, and the
  // `.filter(detailById.has)` below is what drops it from consideration.
  const detailById = await getAnimeDetailCachedMany(candidateIds, {
    concurrency: CANDIDATE_FETCH_CONCURRENCY,
    bypass: opts?.bypassCache,
    onResolved: () => {
      candidatesCompleted++;
      onProgress({ kind: 'FETCHING_CANDIDATES', completed: candidatesCompleted, total: candidateIds.length });
    },
  });

  const candidates: RecommendationCandidate[] = candidateIds
    .filter((id) => detailById.has(id))
    .map((id) => {
      const detail = detailById.get(id)!;
      return {
        id,
        genres: (detail.genres ?? []).map((g) => g.name),
        relatedIds: (detail.related_anime ?? []).map((r) => r.node.id),
        studios: (detail.studios ?? []).map((s) => s.name),
        source: detail.source ?? null,
        startYear: detail.start_season?.year ?? null,
      };
    });
  // TEMPORARY PROBE — plan 36 step 2, removed by step 3, which is the step that acts on the number.
  //
  // How many candidates this run cannot become rows at all, and how many of those are the
  // generator's. Nothing is filtered here: this step changes no behaviour, and the list on screen
  // must be identical to the run before it. The number exists because the yield claim this plan was
  // written from ("an ONA recommendation silently produces no row, which will quietly lower step
  // 7's yield") has never been measured, and the three steps after this one are worth building only
  // in proportion to it.
  //
  // Counts only — no title, no id, no account data (CLAUDE.md: no secrets, tokens or PII in logs).
  // Read off `detailById` rather than through a new field on RecommendationCandidate, because
  // nothing downstream of this point can use it: the pool was already chosen, and
  // `MAX_RECOMMENDATIONS` is applied to the grouped rows at the end, so a candidate dropped here
  // frees a ranking slot and no row (prd/20-the-types-nobody-groups.md, finding 1).
  const generatedIdSet = new Set(generatedIds);
  const ungroupable = candidates.filter((c) => !isGroupableMediaType(detailById.get(c.id)?.media_type));
  console.log(
    `[plan36 probe] candidates=${candidates.length} ungroupable=${ungroupable.length}` +
      ` generated=${generatedIdSet.size} ungroupableGenerated=${ungroupable.filter((c) => generatedIdSet.has(c.id)).length}`,
  );

  const survivors = candidates.filter((c) => !isExcludedCandidate(c, trackedMalIds, droppedMalIds));
  const genresById = new Map(survivors.map((c) => [c.id, c.genres]));
  // Which of the generator's ids actually earn the ranking bonus. The obscurity ceiling is applied
  // here rather than in GeneratedCandidateRepository because this is the first point where
  // `num_list_users` exists — it arrives on the detail call every candidate needs anyway, so
  // filtering any earlier would mean fetching the same detail twice.
  //
  // A pick over the ceiling isn't removed from the pool, just stripped of its bonus: it is a real
  // show the user may genuinely not have seen, and if the tally and the taste profile rank it
  // highly on their own merits it has earned its place like anything else. What it loses is the
  // guaranteed visibility, which is reserved for the obscure picks this feature exists to surface.
  const modelPicks = new Set(
    generatedIds.filter((id) => isWithinObscurityCeiling(detailById.get(id)?.num_list_users)),
  );
  // Diversified but deliberately *not* trimmed here — MAX_RECOMMENDATIONS is applied to the
  // grouped rows at the end of this function instead. Trimming at this point threw away candidates
  // that would have grouped into rows the list then had no replacement for. Diversification still
  // has to happen before any trim, which is why it stays here: MMR's whole job is deciding which
  // candidates make the cut, and running it on an already-trimmed list would only reshuffle
  // near-duplicates instead of pulling a different one up into them.
  const ranked = diversifyRanked(
    rankCandidates(
      survivors,
      malTally,
      genreAffinity,
      { studios: studioAffinity, sources: sourceAffinity, eraCentre },
      modelPicks,
    ).map((r) => ({
      ...r,
      genres: genresById.get(r.id) ?? [],
    })),
  );

  if (ranked.length === 0) {
    finish([], generated.notice);
    return;
  }

  // The ordering key the final sort uses, since grouping below doesn't preserve order. It is
  // *position* in the diversified list (earlier = larger), not the raw score: diversifyRanked
  // deliberately promotes a lower-scoring candidate above a higher-scoring near-duplicate, and
  // re-sorting by score afterwards would quietly undo every bit of that.
  const orderById = new Map(ranked.map((r, index) => [r.id, ranked.length - index]));
  const nodesToGroup = ranked.map((r) => ({ id: r.id, title: detailById.get(r.id)!.title }));

  let grouped: ReconcileSeries[] | null = null;
  let groupingError: string | null = null;
  await fetchDetailsAndGroup(
    nodesToGroup,
    (progress: DiscoverProgress) => {
      switch (progress.kind) {
        case 'FETCHING_DETAILS':
          onProgress({ kind: 'GROUPING', completed: progress.completed, total: progress.total });
          break;
        case 'READY':
          grouped = progress.series;
          break;
        case 'FAILED':
          groupingError = progress.message;
          break;
        case 'FETCHING_LIST':
          break;
      }
    },
    // Every ranked id already has its detail in `detailById` — it is what ranking was computed
    // from — so handing the map over saves one round trip per candidate (~150 on a full pool)
    // for data this function is holding anyway. On a manual refresh those entries were fetched
    // with the cache bypassed, so they are the fresh copy a re-fetch would have produced.
    { bypassCache: opts?.bypassCache, preloadedDetails: detailById },
  );

  if (groupingError !== null) {
    onProgress({ kind: 'FAILED', message: groupingError });
    return;
  }

  // Re-apply the tracked/dropped exclusion *after* grouping, not just before it. The pre-filter
  // above can only judge the candidate ids themselves, but fetchDetailsAndGroup deliberately
  // expands each candidate outwards to its whole sequel/prequel chain — so a recommendation for
  // "Attack on Titan Season 3" gets rebuilt into the entire Attack on Titan series, whose season 1
  // the user may well already have. Without this pass those rows came back as recommendations for
  // shows already in the library, labelled with a season rather than the series. This is the same
  // rule Discover applies in useDiscoverResults; Recommendations was simply missing it.
  const recommendable = (grouped ?? []).filter((s: ReconcileSeries) =>
    s.entries.every((e) => !trackedMalIds.has(e.malId) && !droppedMalIds.has(e.malId)),
  );

  // groupIntoSeries doesn't preserve rank order (it groups by connected component), so re-sort
  // the grouped rows by the best ordering key among their constituent MAL ids — and only then
  // trim. This is the slice that used to sit above the grouping stage; here it is counting the
  // rows the user actually sees, so a list of MAX_RECOMMENDATIONS means that many shows.
  const series = recommendable
    .sort((a, b) => bestOrderKey(b, orderById) - bestOrderKey(a, orderById))
    .slice(0, MAX_RECOMMENDATIONS);
  // TEMPORARY — the second half of `[plan37 probe]`, read together with the line above. `rows`
  // against MAX_RECOMMENDATIONS is the number the whole plan is about: a pool that cannot fill 60
  // is supply-limited, and `rootIds` vs `unionIds` says whether widening the seed would help.
  // Deleted with step 3.
  console.log(`[plan37 probe] rows=${series.length}/${MAX_RECOMMENDATIONS} grouped=${recommendable.length}`);
  finish(series, generated.notice);
}

/** The best (largest) ordering key among a grouped series' entries — grouping collapses several
 * ranked candidates into one row, and the row belongs where its strongest member ranked. */
function bestOrderKey(series: ReconcileSeries, orderById: Map<number, number>): number {
  return Math.max(0, ...series.entries.map((e) => orderById.get(e.malId) ?? 0));
}
