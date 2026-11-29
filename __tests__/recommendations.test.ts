import {
  buildEraCentre,
  buildGenreAffinity,
  buildTagAffinity,
  diversifyRanked,
  droppedPenaltyWeight,
  getCatchUpEntries,
  isExcludedCandidate,
  meetsMinimumEpisodes,
  MIN_EPISODE_THRESHOLDS,
  rankCandidates,
  scoreEraCloseness,
  scoreTagOverlap,
  selectCandidatePool,
  splitCatchUpByKind,
  splitRecommendationsByType,
  tallyMalRecommendations,
  watchedDepthWeight,
  type RecommendationCandidate,
} from '@/domain/recommendations';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
import type { Series, SeriesEntry } from '@/domain/series';

function makeEntry(overrides: Partial<SeriesEntry>): SeriesEntry {
  return {
    id: '1',
    malId: 1,
    kind: 'TV_SEASON',
    orderIndex: 0,
    title: 'Entry',
    episodeCount: 12,
    watchState: 'UNWATCHED',
    airingStatus: 'FINISHED',
    watchedArcKeys: null,
    ...overrides,
  };
}

/**
 * A dropped series as the affinity builders take one: its genres, plus the entries whose resolved
 * fraction scales the penalty. `bailed('Isekai')` records no entries at all, which
 * droppedPenaltyWeight weighs at exactly 1 — the flat penalty every figure below it was derived
 * under, so none of those figures is changed by the scaling, which has its own block. `bailedAt` is for the cases that are about the scaling itself.
 */
const bailed = (...genres: string[]) => ({ genres, entries: [] });

/** A dropped series of `total` entries, the first `resolved` of them watched. */
const bailedAt = (resolved: number, total: number, ...genres: string[]) => ({
  genres,
  entries: Array.from({ length: total }, (_, i) =>
    makeEntry({ watchState: i < resolved ? 'WATCHED' : 'UNWATCHED' }),
  ),
});

const PARTIAL = {
  kind: 'WATCHED_PARTIAL',
  watchedSeasons: 1,
  totalSeasons: 2,
  watchedMovies: 0,
  totalMovies: 0,
} as const;

function makeSeries(overrides: Partial<Series> & { entries?: SeriesEntry[] }): Series {
  return {
    id: '1',
    title: 'Series',
    coverUrl: null,
    genres: [],
    rootMalId: 1,
    type: 'SERIES',
    manualStatus: 'NONE',
    status: { kind: 'WATCHED' },
    entries: [],
    newSeasonAvailable: false,
    newSeasonAiredAtEpochMillis: null,
    dropReasons: [],
    reconcileReviewedAtEpochMillis: null,
    liked: false,
    ...overrides,
  };
}

describe('getCatchUpEntries', () => {
  test('includes unwatched TV seasons from Watched X/Y series', () => {
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, orderIndex: 0, watchState: 'WATCHED' }),
        makeEntry({ id: '2', malId: 2, orderIndex: 1, watchState: 'UNWATCHED' }),
      ],
    });
    const items = getCatchUpEntries([series]);
    expect(items).toHaveLength(1);
    expect(items[0].entry.malId).toBe(2);
  });

  test('shows only the next unwatched season, not every outstanding one', () => {
    // Seasons 1-3 watched, 4-6 outstanding: the useful answer is season 4. Listing all three let
    // one half-finished show fill the screen and push every other series out of view.
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, orderIndex: 0, watchState: 'WATCHED' }),
        makeEntry({ id: '2', malId: 2, orderIndex: 1, watchState: 'WATCHED' }),
        makeEntry({ id: '3', malId: 3, orderIndex: 2, watchState: 'WATCHED' }),
        makeEntry({ id: '4', malId: 4, orderIndex: 3, watchState: 'UNWATCHED' }),
        makeEntry({ id: '5', malId: 5, orderIndex: 4, watchState: 'UNWATCHED' }),
        makeEntry({ id: '6', malId: 6, orderIndex: 5, watchState: 'UNWATCHED' }),
      ],
    });
    const items = getCatchUpEntries([series]);
    expect(items).toHaveLength(1);
    expect(items[0].entry.malId).toBe(4);
  });

  test('picks the earliest outstanding season even when an earlier one was skipped', () => {
    // A gap doesn't change what comes next: season 2 is still the earliest thing outstanding.
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, orderIndex: 0, watchState: 'WATCHED' }),
        makeEntry({ id: '2', malId: 2, orderIndex: 1, watchState: 'UNWATCHED' }),
        makeEntry({ id: '3', malId: 3, orderIndex: 2, watchState: 'WATCHED' }),
      ],
    });
    expect(getCatchUpEntries([series]).map((i) => i.entry.malId)).toEqual([2]);
  });

  test('a series can contribute both a next season and a next movie', () => {
    // Films are ordered too (trilogies), so they collapse the same way rather than listing in full.
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, kind: 'TV_SEASON', orderIndex: 0, watchState: 'UNWATCHED' }),
        makeEntry({ id: '2', malId: 2, kind: 'TV_SEASON', orderIndex: 1, watchState: 'UNWATCHED' }),
        makeEntry({ id: '3', malId: 3, kind: 'MOVIE', orderIndex: 2, watchState: 'UNWATCHED' }),
        makeEntry({ id: '4', malId: 4, kind: 'MOVIE', orderIndex: 3, watchState: 'UNWATCHED' }),
      ],
    });
    expect(getCatchUpEntries([series]).map((i) => i.entry.malId)).toEqual([1, 3]);
  });

  test('includes unwatched movies too', () => {
    // These used to be excluded, which made an unwatched film invisible twice over: absent from
    // this list, and unable to move the season count either.
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, kind: 'TV_SEASON', watchState: 'WATCHED' }),
        makeEntry({ id: '2', malId: 2, kind: 'MOVIE', watchState: 'UNWATCHED' }),
      ],
    });
    const items = getCatchUpEntries([series]);
    expect(items).toHaveLength(1);
    expect(items[0].entry.malId).toBe(2);
  });

  test("excludes entries marked won't watch", () => {
    // That mark exists precisely to stop something nagging, so it must not resurface here.
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, watchState: 'WONT_WATCH' }),
        makeEntry({ id: '2', malId: 2, kind: 'MOVIE', watchState: 'WONT_WATCH' }),
      ],
    });
    expect(getCatchUpEntries([series])).toHaveLength(0);
  });

  test('excludes series with a manual status (Plan/Currently watching/Dropped/Watched-forgot)', () => {
    const series = makeSeries({
      manualStatus: 'CURRENTLY_WATCHING',
      status: { kind: 'CURRENTLY_WATCHING' },
      entries: [makeEntry({ watchState: 'UNWATCHED' })],
    });
    expect(getCatchUpEntries([series])).toHaveLength(0);
  });

  test('a fully Watched series has nothing left to catch up on', () => {
    const series = makeSeries({
      status: { kind: 'WATCHED' },
      entries: [makeEntry({ watchState: 'WATCHED' })],
    });
    expect(getCatchUpEntries([series])).toHaveLength(0);
  });
});

describe('splitCatchUpByKind / splitRecommendationsByType', () => {
  test('catch-up items separate into seasons and movies', () => {
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, kind: 'TV_SEASON', watchState: 'UNWATCHED' }),
        makeEntry({ id: '2', malId: 2, kind: 'MOVIE', watchState: 'UNWATCHED' }),
      ],
    });
    const split = splitCatchUpByKind(getCatchUpEntries([series]));
    expect(split.seasons.map((i) => i.entry.malId)).toEqual([1]);
    expect(split.movies.map((i) => i.entry.malId)).toEqual([2]);
    expect(split.futureReleases).toHaveLength(0);
  });

  test('an entry with no episode count yet is a future release, not a skipped season', () => {
    // MAL reports num_episodes: 0 for an announced-but-unaired entry — there's nothing to watch,
    // so it must not sit in the backlog sections.
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, kind: 'TV_SEASON', watchState: 'WATCHED' }),
        makeEntry({ id: '2', malId: 2, kind: 'TV_SEASON', orderIndex: 1, episodeCount: 0, airingStatus: 'NOT_YET_AIRED' }),
      ],
    });
    const split = splitCatchUpByKind(getCatchUpEntries([series]));
    expect(split.seasons).toHaveLength(0);
    expect(split.futureReleases.map((i) => i.entry.malId)).toEqual([2]);
  });

  test('an unreleased film is a future release too, not a Movies row', () => {
    const series = makeSeries({
      status: PARTIAL,
      entries: [makeEntry({ id: '2', malId: 2, kind: 'MOVIE', episodeCount: 0 })],
    });
    const split = splitCatchUpByKind(getCatchUpEntries([series]));
    expect(split.movies).toHaveLength(0);
    expect(split.futureReleases.map((i) => i.entry.malId)).toEqual([2]);
  });

  test('airingStatus alone marks a future release, even with an episode count published', () => {
    // The real signal is MAL's own status field, not the zero-episode proxy this used to key off:
    // MAL does publish a planned episode count for some announced-but-unaired entries, and those
    // were landing in the backlog as if the user had skipped them.
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, kind: 'TV_SEASON', watchState: 'WATCHED' }),
        makeEntry({ id: '2', malId: 2, kind: 'TV_SEASON', orderIndex: 1, episodeCount: 12, airingStatus: 'NOT_YET_AIRED' }),
      ],
    });
    const split = splitCatchUpByKind(getCatchUpEntries([series]));
    expect(split.seasons).toHaveLength(0);
    expect(split.futureReleases.map((i) => i.entry.malId)).toEqual([2]);
  });

  test('a currently-airing season with episodes out stays a backlog row', () => {
    // The guard is NOT_YET_AIRED specifically, not "anything unfinished" — a season airing weekly
    // has episodes to watch right now and belongs in Seasons.
    const series = makeSeries({
      status: PARTIAL,
      entries: [
        makeEntry({ id: '1', malId: 1, kind: 'TV_SEASON', watchState: 'WATCHED' }),
        makeEntry({ id: '2', malId: 2, kind: 'TV_SEASON', orderIndex: 1, episodeCount: 6, airingStatus: 'AIRING' }),
      ],
    });
    const split = splitCatchUpByKind(getCatchUpEntries([series]));
    expect(split.seasons.map((i) => i.entry.malId)).toEqual([2]);
    expect(split.futureReleases).toHaveLength(0);
  });

  test('recommendations separate standalone movies from series', () => {
    const recommended = [
      { title: 'A Show', type: 'SERIES' },
      { title: 'A Film', type: 'STANDALONE_MOVIE' },
    ] as ReconcileSeries[];
    const split = splitRecommendationsByType(recommended);
    expect(split.shows.map((s) => s.title)).toEqual(['A Show']);
    expect(split.movies.map((s) => s.title)).toEqual(['A Film']);
  });
});

describe('tallyMalRecommendations', () => {
  const rec = (id: number, numRecommendations = 1) => ({ id, numRecommendations });

  test('liked sources count for more than unliked ones', () => {
    const likedOnly = tallyMalRecommendations([{ liked: true, recommended: [rec(100)] }]);
    const unlikedOnly = tallyMalRecommendations([{ liked: false, recommended: [rec(100)] }]);
    expect(likedOnly.get(100)!).toBeGreaterThan(unlikedOnly.get(100)!);
    expect(likedOnly.get(100)!).toBeCloseTo(3 * unlikedOnly.get(100)!);
  });

  test('a strongly-recommended candidate outscores a weakly-recommended one', () => {
    const tally = tallyMalRecommendations([
      { liked: false, recommended: [rec(1, 500), rec(2, 1)] },
    ]);
    expect(tally.get(1)!).toBeGreaterThan(tally.get(2)!);
  });

  test('strength grows sub-linearly so one blockbuster cannot dominate', () => {
    const tally = tallyMalRecommendations([
      { liked: false, recommended: [rec(1, 10), rec(2, 1000)] },
    ]);
    // 100x the recommendations must not translate into 100x the score.
    expect(tally.get(2)!).toBeLessThan(tally.get(1)! * 10);
  });

  test('tallies across multiple sources and ids independently', () => {
    const tally = tallyMalRecommendations([
      { liked: false, recommended: [rec(1), rec(2)] },
      { liked: false, recommended: [rec(2)] },
    ]);
    expect(tally.get(2)!).toBeCloseTo(2 * tally.get(1)!);
  });
});

describe('buildGenreAffinity / scoreTagOverlap', () => {
  test('liked series weight genres higher', () => {
    const affinity = buildGenreAffinity([
      { liked: true, entries: [], genres: ['Action'] },
      { liked: false, entries: [], genres: ['Comedy'] },
    ]);
    expect(affinity.get('Action')!).toBeGreaterThan(affinity.get('Comedy')!);
  });

  test('a genre on nearly every watched series counts for less than a rare one', () => {
    // "Action" is on all three; "Historical" on one. Without the frequency correction Action
    // would win purely by being ubiquitous, which says nothing about taste.
    const affinity = buildGenreAffinity([
      { liked: false, entries: [], genres: ['Action'] },
      { liked: false, entries: [], genres: ['Action'] },
      { liked: true, entries: [], genres: ['Action', 'Historical'] },
    ]);
    expect(affinity.get('Historical')!).toBeGreaterThan(affinity.get('Action')!);
  });

  test('scores a candidate by averaging its genres against the affinity profile', () => {
    const affinity = new Map([
      ['Action', 4],
      ['Comedy', 1],
    ]);
    expect(scoreTagOverlap(['Action', 'Comedy'], affinity)).toBe(2.5);
    expect(scoreTagOverlap(['Romance'], affinity)).toBe(0);
    expect(scoreTagOverlap([], affinity)).toBe(0);
  });

  test('extra unrelated genres do not inflate a candidate score', () => {
    const affinity = new Map([['Action', 4]]);
    const focused = scoreTagOverlap(['Action'], affinity);
    const padded = scoreTagOverlap(['Action', 'Romance', 'Sports', 'Horror'], affinity);
    expect(padded).toBeLessThan(focused);
  });
});

describe('isExcludedCandidate', () => {
  const candidate: RecommendationCandidate = { id: 5, genres: [], relatedIds: [6] };

  test('excludes already-tracked candidates', () => {
    expect(isExcludedCandidate(candidate, new Set([5]), new Set())).toBe(true);
  });

  test('excludes a candidate that is itself a dropped series', () => {
    expect(isExcludedCandidate(candidate, new Set(), new Set([5]))).toBe(true);
  });

  test('excludes a candidate related to a dropped series', () => {
    expect(isExcludedCandidate(candidate, new Set(), new Set([6]))).toBe(true);
  });

  test('keeps a candidate with no overlap at all', () => {
    expect(isExcludedCandidate(candidate, new Set([999]), new Set([888]))).toBe(false);
  });
});

describe('rankCandidates', () => {
  test('combines MAL tally and genre score, drops zero-signal candidates, sorts best first', () => {
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [] },
      { id: 2, genres: ['Romance'], relatedIds: [] },
      { id: 3, genres: [], relatedIds: [] }, // no genre match, no MAL tally
    ];
    const malTally = new Map([[2, 5]]);
    const genreAffinity = new Map([['Action', 2]]);

    const ranked = rankCandidates(candidates, malTally, genreAffinity);

    // 2 wins on the MAL signal, 1 places on genre alone, 3 has no signal and is dropped.
    expect(ranked.map((r) => r.id)).toEqual([2, 1]);
  });

  test('a huge raw genre score cannot swamp the MAL signal', () => {
    // The regression this guards: raw genre affinity naturally runs orders of magnitude larger
    // than a MAL tally, so adding them unnormalized made ranking effectively genre-only.
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [] }, // enormous genre score, no MAL backing
      { id: 2, genres: [], relatedIds: [] }, // top MAL tally, no genre signal
    ];
    const malTally = new Map([[2, 10]]);
    const genreAffinity = new Map([['Action', 10_000]]);

    const ranked = rankCandidates(candidates, malTally, genreAffinity);

    // Both are maxima of their own signal; MAL is weighted higher, so it should lead.
    expect(ranked[0].id).toBe(2);
  });

  test('scores stay within 0..1 regardless of raw input magnitude', () => {
    const candidates: RecommendationCandidate[] = [{ id: 1, genres: ['Action'], relatedIds: [] }];
    const ranked = rankCandidates(candidates, new Map([[1, 9_999]]), new Map([['Action', 9_999]]));
    expect(ranked[0].score).toBeGreaterThan(0);
    expect(ranked[0].score).toBeLessThanOrEqual(1);
  });

  // Plan 1 step 7's model picks. Every figure below is derived from the weights in
  // recommendations.ts — MAL 0.6, taste 0.4, model-pick bonus 0.5 — and the fixtures are built so
  // the arithmetic is short enough to state in a comment.
  describe('model picks', () => {
    test('a model pick with no MAL tally still reaches the list, below the best tallied candidate', () => {
      const candidates: RecommendationCandidate[] = [
        { id: 1, genres: ['Action'], relatedIds: [] },
        { id: 2, genres: ['Action'], relatedIds: [] },
        // 3 carries a genre the profile has never met, so it scores 0 on the only axis there is
        // and is dropped by the zero-score filter. It is here to give the genre axis a *spread*:
        // with only 1 and 2, both scoring 1, that axis is constant and `addAxis`' variance rule
        // (plan 45) drops it — which would hand the whole ranking to the MAL tally and make this
        // test's 0.4 taste half silently zero. The decoy keeps the arithmetic below the one the
        // test says it is checking. Its own exclusion is covered by the next test but one.
        { id: 3, genres: ['Mystery'], relatedIds: [] },
      ];
      // 1 is the only candidate MAL's graph links to anything watched; 2 came from the generator,
      // which is the whole situation the bonus exists for.
      const ranked = rankCandidates(
        candidates,
        new Map([[1, 10]]),
        new Map([['Action', 1]]),
        {},
        new Set([2]),
      );

      // Normalized MAL: 1 -> 10/10 = 1, 2 and 3 -> 0. Genre is the only axis with data, so it takes
      // the whole taste half: scoreTagOverlap = 1 for 1 and 2 and 0 for 3, and the max is 1, so the
      // normalized scores are 1, 1 and 0.
      //   1 = 0.6(1) + 0.4(1)         = 1.0
      //   2 = 0.6(0) + 0.4(1) + 0.5   = 0.9
      //   3 = 0.6(0) + 0.4(0)         = 0     -> filtered
      expect(ranked.map((r) => r.id)).toEqual([1, 2]);
      expect(ranked[0].score).toBeCloseTo(1.0, 10);
      expect(ranked[1].score).toBeCloseTo(0.9, 10);
    });

    test('a model pick with no signal at all survives the zero-score filter', () => {
      // Without the bonus this is the feature's silent failure: the generator runs, costs a model
      // call, and its pick scores exactly 0 on both halves and is dropped before anything renders.
      const candidates: RecommendationCandidate[] = [
        { id: 1, genres: ['Action'], relatedIds: [] },
        { id: 2, genres: [], relatedIds: [] },
      ];
      const malTally = new Map([[1, 10]]);
      const genreAffinity = new Map([['Action', 1]]);

      expect(rankCandidates(candidates, malTally, genreAffinity).map((r) => r.id)).toEqual([1]);

      const withPick = rankCandidates(candidates, malTally, genreAffinity, {}, new Set([2]));
      //   1 = 0.6(1) + 0.4(1)       = 1.0
      //   2 = 0 + 0 + 0.5           = 0.5
      expect(withPick.map((r) => r.id)).toEqual([1, 2]);
      expect(withPick[1].score).toBeCloseTo(0.5, 10);
    });

    test('a model pick is not promoted past a candidate both halves agree on', () => {
      // The bonus must be visible, not decisive — "top entries now obviously worse fits" is the
      // failure mode steps 1 and 7 share.
      const candidates: RecommendationCandidate[] = [
        { id: 1, genres: ['Action'], relatedIds: [] },
        { id: 2, genres: ['Romance'], relatedIds: [] },
      ];
      // 1 has the full MAL tally and the full genre affinity; 2 is a pick with neither.
      const ranked = rankCandidates(
        candidates,
        new Map([[1, 10]]),
        new Map([['Action', 1]]),
        {},
        new Set([2]),
      );
      //   1 = 0.6(1) + 0.4(1)     = 1.0
      //   2 = 0 + 0 + 0.5         = 0.5
      expect(ranked[0].id).toBe(1);
    });

    test('with no model picks the ranking is exactly the deterministic one', () => {
      // The degrade path, reduced to something a unit test can hold: a provider outage leaves an
      // empty pick set (see GeneratedCandidateRepository), and an empty set must change nothing.
      const candidates: RecommendationCandidate[] = [
        { id: 1, genres: ['Action'], relatedIds: [] },
        { id: 2, genres: ['Romance'], relatedIds: [] },
        { id: 3, genres: [], relatedIds: [] },
      ];
      const malTally = new Map([[2, 5]]);
      const genreAffinity = new Map([['Action', 2]]);

      const deterministic = rankCandidates(candidates, malTally, genreAffinity);
      const degraded = rankCandidates(candidates, malTally, genreAffinity, {}, new Set<number>());

      expect(degraded).toEqual(deterministic);
      // And it is still the pre-step-7 answer: 2 on the MAL signal, 1 on genre alone, 3 dropped.
      expect(degraded.map((r) => r.id)).toEqual([2, 1]);
    });
  });
});

describe('diversifyRanked', () => {
  // One fixture, used by three lambdas. Every expected order below is worked out on paper from
  // these numbers and the MMR rule `score - lambda x maxJaccard(to what's already picked)`; none
  // of them is read off what the implementation returned.
  //
  // Jaccard similarities within the fixture:
  //   a~b = 2/2 = 1      (identical sets)
  //   a~c = 1/3          (share Action; union Action/Shounen/Comedy)
  //   a~d = 0            (nothing shared)
  //   a~e = 2/3          (share Action+Shounen; union of three)
  //   c~e = 2/3          (share Action+Comedy; union of three)
  //   b~c = 1/3, b~e = 2/3, d~anything = 0
  const CANDIDATES = [
    { id: 1, score: 1.0, genres: ['Action', 'Shounen'] },
    { id: 2, score: 0.8, genres: ['Action', 'Shounen'] },
    { id: 3, score: 0.7, genres: ['Action', 'Comedy'] },
    { id: 4, score: 0.55, genres: ['Romance', 'Slice of Life'] },
    { id: 5, score: 0.5, genres: ['Action', 'Shounen', 'Comedy'] },
  ];

  test('lambda 0 leaves pure score order untouched', () => {
    // With no penalty the rule collapses to "highest score next", which is the input order.
    expect(diversifyRanked(CANDIDATES, 0).map((c) => c.id)).toEqual([1, 2, 3, 4, 5]);
  });

  test('a moderate lambda promotes a different-genre candidate over a near-duplicate', () => {
    // Derived by hand at lambda 0.3. Pick 1 outright (top score).
    //   slot 2: 2 -> 0.8-0.3(1)=0.50 | 3 -> 0.7-0.3(1/3)=0.60 | 4 -> 0.55-0=0.55
    //           5 -> 0.5-0.3(2/3)=0.30                                   => 3 (0.60)
    //   slot 3: 2 -> 0.50 | 4 -> 0.55 | 5 -> 0.5-0.3(2/3)=0.30           => 4 (0.55)
    //   slot 4: 2 -> 0.50 | 5 -> 0.30                                    => 2
    //   slot 5: 5
    expect(diversifyRanked(CANDIDATES, 0.3).map((c) => c.id)).toEqual([1, 3, 4, 2, 5]);
  });

  test('a strong lambda pushes the most distinct candidate straight to second place', () => {
    // Same fixture at lambda 1.0.
    //   slot 2: 2 -> 0.8-1=-0.20 | 3 -> 0.7-1/3=0.3667 | 4 -> 0.55 | 5 -> 0.5-2/3=-0.1667 => 4
    //   slot 3: 2 -> -0.20 | 3 -> 0.3667 | 5 -> -0.1667                                    => 3
    //   slot 4: 2 -> -0.20 | 5 -> -0.1667                                                  => 5
    //   slot 5: 2
    expect(diversifyRanked(CANDIDATES, 1.0).map((c) => c.id)).toEqual([1, 4, 3, 5, 2]);
  });

  test('nothing is dropped - the whole list comes back, only re-ordered', () => {
    // The caller slices afterwards; diversification must not silently shorten the list.
    const out = diversifyRanked(CANDIDATES, 0.3);
    expect(out).toHaveLength(CANDIDATES.length);
    expect(new Set(out.map((c) => c.id))).toEqual(new Set([1, 2, 3, 4, 5]));
  });

  test('a candidate with no genres is never penalized', () => {
    // MAL does return empty genre arrays; "we know nothing about this one" must not read as
    // "this is a duplicate of everything".
    //   slot 2: 2 -> 0.9-0.3(1)=0.60 | 3 -> 0.8-0.3(0)=0.80 => 3
    const out = diversifyRanked(
      [
        { id: 1, score: 1.0, genres: ['Action'] },
        { id: 2, score: 0.9, genres: ['Action'] },
        { id: 3, score: 0.8, genres: [] },
      ],
      0.3,
    );
    expect(out.map((c) => c.id)).toEqual([1, 3, 2]);
  });

  test('identical candidates keep their input order', () => {
    // Every slot after the first is a dead tie (0.5-0.3 = 0.2 for both), and a tie must fall to
    // the earlier candidate so the list is stable rather than reshuffling run to run.
    const out = diversifyRanked(
      [
        { id: 1, score: 0.5, genres: ['X'] },
        { id: 2, score: 0.5, genres: ['X'] },
        { id: 3, score: 0.5, genres: ['X'] },
      ],
      0.3,
    );
    expect(out.map((c) => c.id)).toEqual([1, 2, 3]);
  });

  test('a list too short to diversify comes back as-is', () => {
    const two = [
      { id: 1, score: 0.5, genres: ['X'] },
      { id: 2, score: 0.4, genres: ['X'] },
    ];
    expect(diversifyRanked(two, 0.3).map((c) => c.id)).toEqual([1, 2]);
    expect(diversifyRanked([], 0.3)).toEqual([]);
  });

  test('the production default diversifies rather than passing the list through', () => {
    // Guards the wiring, not a specific lambda: whatever DIVERSITY_LAMBDA is, it must be non-zero,
    // or every test above is testing a function the app never really applies.
    expect(diversifyRanked(CANDIDATES).map((c) => c.id)).not.toEqual([1, 2, 3, 4, 5]);
  });
});

describe('selectCandidatePool', () => {
  // Shorthand: a pool from [id, num_recommendations] pairs.
  function pool(...refs: [number, number][]) {
    return { recommended: refs.map(([id, numRecommendations]) => ({ id, numRecommendations })) };
  }

  test('one huge source series cannot crowd the three small ones out of the budget', () => {
    // The shape this function exists for. BIG recommends 50 shows, every one of them more strongly
    // recommended than anything the three small series point at, so a single global sort by MAL
    // tally spends the entire budget inside BIG and the other three are never scored at all.
    //
    // ids 100..149 at num 500 down to 451; the small series offer 10/9/8 each.
    const big = {
      recommended: Array.from({ length: 50 }, (_, i) => ({ id: 100 + i, numRecommendations: 500 - i })),
    };
    const a = pool([200, 10], [201, 9], [202, 8]);
    const b = pool([300, 10], [301, 9], [302, 8]);
    const c = pool([400, 10], [401, 9], [402, 8]);

    // Derived on paper. Pools take turns in order [big, a, b, c]:
    //   pass 1 -> 100, 200, 300, 400   (4)
    //   pass 2 -> 101, 201, 301, 401   (8)
    //   pass 3 -> 102, 202             (10 = budget, so b and c get no third turn)
    const picked = selectCandidatePool([big, a, b, c], 10);
    expect(picked).toEqual([100, 200, 300, 400, 101, 201, 301, 401, 102, 202]);

    // The success criterion stated independently of the exact order: all four are represented.
    expect(picked.some((id) => id >= 100 && id < 150)).toBe(true);
    expect(picked.some((id) => id >= 200 && id < 300)).toBe(true);
    expect(picked.some((id) => id >= 300 && id < 400)).toBe(true);
    expect(picked.some((id) => id >= 400 && id < 500)).toBe(true);
  });

  test("a series' turn spends on its own strongest recommendation, not on input order", () => {
    // Input order is 1, 2, 3; num_recommendations order is 2 (50), 3 (20), 1 (5).
    expect(selectCandidatePool([pool([1, 5], [2, 50], [3, 20])], 3)).toEqual([2, 3, 1]);
  });

  test('a candidate two series both recommend is taken once, and the second series picks again', () => {
    // A: 1 (10), 2 (5).  B: 1 (99), 3 (1).  Both point at 1.
    //   pass 1 -> A takes 1; B's best is also 1, already claimed, so it moves on and takes 3
    //   pass 2 -> A takes 2; B is exhausted
    // Forfeiting B's turn instead would have cost it its only unshared candidate.
    expect(selectCandidatePool([pool([1, 10], [2, 5]), pool([1, 99], [3, 1])], 4)).toEqual([1, 3, 2]);
  });

  test('an exhausted series is skipped rather than ending the rounds early', () => {
    // A has one candidate, B has three, budget 4.
    //   pass 1 -> 1, 10 | pass 2 -> A empty, 11 | pass 3 -> 12
    expect(selectCandidatePool([pool([1, 1]), pool([10, 9], [11, 8], [12, 7])], 4)).toEqual([
      1, 10, 11, 12,
    ]);
  });

  test('a budget smaller than the number of series gives the earliest pools the turns', () => {
    // Nothing clever to do here, but it must be deterministic rather than arbitrary.
    expect(selectCandidatePool([pool([1, 9]), pool([2, 9]), pool([3, 9])], 2)).toEqual([1, 2]);
  });

  test('fewer unique candidates than the budget returns all of them and stops', () => {
    // Every pool exhausted well inside the budget; the loop must end, not spin.
    expect(selectCandidatePool([pool([1, 5], [2, 4]), pool([2, 99], [3, 1])], 80)).toEqual([1, 2, 3]);
  });

  test('no pools, no candidates, or no budget yields nothing', () => {
    expect(selectCandidatePool([], 80)).toEqual([]);
    expect(selectCandidatePool([pool(), pool()], 80)).toEqual([]);
    expect(selectCandidatePool([pool([1, 5])], 0)).toEqual([]);
  });
});

describe('buildGenreAffinity with dropped series', () => {
  // Every number below is derived on paper from the two rules in buildGenreAffinity:
  //   positive(tag) = sum of carrying series' weights / number of carrying watched series
  //                   (weight 1, or LIKED_WEIGHT = 3 for a liked series)
  //   penalty(tag)  = droppedWeight x (sum of dropped series' weights) / (watched + dropped)
  // Every dropped series here is a `bailed(...)` — no progress recorded, which weighs exactly
  // 1 — so the penalty sum equals the drop count and these figures read the same as they did
  // before the weights existed. The describe below varies the weight on purpose.
  // All of these pass droppedWeight explicitly as 1.0 so the expectations stay pinned to a stated
  // value rather than to whatever the production default becomes.
  const watched = (...genres: string[]) => ({ liked: false, entries: [], genres });

  test('a tag only ever dropped is penalised; one only ever watched is untouched', () => {
    // Action: positive 1/1 = 1, never dropped          -> 1
    // Gag Comedy: never watched so positive 0, dropped 1/1 = 1 -> 0 - 1 = -1
    const affinity = buildGenreAffinity([watched('Action')], [bailed('Gag Comedy')], 1.0);
    expect(affinity.get('Action')).toBeCloseTo(1);
    expect(affinity.get('Gag Comedy')).toBeCloseTo(-1);
  });

  test('the penalty is a drop rate, not a drop count', () => {
    // The distinction this design turns on. A count cannot tell these two libraries apart - both
    // are just "Isekai appears among the dropped series" - yet they mean opposite things.
    const twentyWatched = Array.from({ length: 20 }, () => watched('Isekai'));
    const twentyDropped = Array.from({ length: 20 }, () => bailed('Isekai'));

    // Watched 20, dropped 1: positive 1, rate 1/21 -> 1 - 1/21 = 20/21
    const mostlyFinished = buildGenreAffinity(twentyWatched, [bailed('Isekai')], 1.0);
    expect(mostlyFinished.get('Isekai')).toBeCloseTo(20 / 21);

    // Watched 1, dropped 20: positive 1, rate 20/21 -> 1 - 20/21 = 1/21
    const mostlyAbandoned = buildGenreAffinity([watched('Isekai')], twentyDropped, 1.0);
    expect(mostlyAbandoned.get('Isekai')).toBeCloseTo(1 / 21);
  });

  test('a broad tag the user mostly finishes survives being dropped once', () => {
    // The PRD's step-0 warning in test form: MAL's flat genre list puts Shounen beside real taste
    // tags, so a user who drops one shonen among the ten they finish must not lose Shounen.
    // Shounen:    positive 9/9 = 1, rate 1/10 = 0.1 -> 0.9
    // Gag Comedy: positive 0,       rate 1/1   = 1   -> -1
    const nine = Array.from({ length: 9 }, () => watched('Shounen'));
    const affinity = buildGenreAffinity(nine, [bailed('Shounen', 'Gag Comedy')], 1.0);
    expect(affinity.get('Shounen')).toBeCloseTo(0.9);
    expect(affinity.get('Gag Comedy')).toBeCloseTo(-1);
  });

  test('a tag with any watched series is never driven negative at the default weight', () => {
    // The guarantee DROPPED_GENRE_WEIGHT = 1.0 exists to preserve. Dropped 99 times against a
    // single finished series is as lopsided as a real library can get, and it still only
    // neutralises: positive 1, rate 99/100 = 0.99 -> 0.01, above zero rather than below it.
    const ninetyNine = Array.from({ length: 99 }, () => bailed('Shounen'));
    const affinity = buildGenreAffinity([watched('Shounen')], ninetyNine, 1.0);
    expect(affinity.get('Shounen')).toBeCloseTo(0.01);
    expect(affinity.get('Shounen')!).toBeGreaterThan(0);
  });

  test('no dropped series leaves the profile exactly as it was', () => {
    // A: liked(3) + unliked(1) over 2 carrying series -> 4/2 = 2.  B: 1/1 = 1.
    const sources = [
      { liked: true, entries: [], genres: ['A'] },
      { liked: false, entries: [], genres: ['A', 'B'] },
    ];
    for (const affinity of [buildGenreAffinity(sources), buildGenreAffinity(sources, [], 1.0)]) {
      expect(affinity.get('A')).toBeCloseTo(2);
      expect(affinity.get('B')).toBeCloseTo(1);
      expect(affinity.size).toBe(2);
    }
  });

  test('a series repeating a tag cannot push the penalty past its ceiling', () => {
    // Deduped per dropped series, so this is one drop of Gag Comedy, not three: positive 0,
    // rate 1/1 = 1 -> -1. Undeduped it would read 3/3, still -1 here, but a tag that was also
    // watched would exceed the bound the weight is chosen to guarantee.
    const affinity = buildGenreAffinity(
      [watched('Shounen')],
      [bailed('Shounen', 'Shounen', 'Shounen')],
      1.0,
    );
    // positive 1, rate 1/2 = 0.5 -> 0.5. Counting the repeat would give 3/4 and 0.25.
    expect(affinity.get('Shounen')).toBeCloseTo(0.5);
  });
});

describe('droppedPenaltyWeight', () => {
  // The formula, and nothing but: weight = 1 - resolved/(total + 1). Each figure below is that
  // expression evaluated by hand on the stated entry list.
  const entries = (resolved: number, total: number) => bailedAt(resolved, total).entries;

  test('the weight falls as the user got further in before bailing', () => {
    // 6 entries, so the denominator is 7 throughout.
    expect(droppedPenaltyWeight(entries(0, 6))).toBeCloseTo(1); //      1 - 0/7
    expect(droppedPenaltyWeight(entries(1, 6))).toBeCloseTo(6 / 7); //  1 - 1/7 = 0.857...
    expect(droppedPenaltyWeight(entries(3, 6))).toBeCloseTo(4 / 7); //  1 - 3/7 = 0.571...
    expect(droppedPenaltyWeight(entries(5, 6))).toBeCloseTo(2 / 7); //  1 - 5/7 = 0.285...
    expect(droppedPenaltyWeight(entries(6, 6))).toBeCloseTo(1 / 7); //  1 - 6/7 = 0.142...
  });

  test('a one-entry series is the PRD\'s own example, and it still reads 1 unwatched', () => {
    // Black Clover is one MAL entry (the PRD §9: "season 1 of 1"), so "dropped at episode 60 of
    // 170" reaches us as a single UNWATCHED entry: 1 - 0/2 = 1, the full penalty. Resolving that
    // one entry and dropping anyway gives 1 - 1/2 = 0.5.
    expect(droppedPenaltyWeight(entries(0, 1))).toBeCloseTo(1);
    expect(droppedPenaltyWeight(entries(1, 1))).toBeCloseTo(0.5);
  });

  test('WONT_WATCH counts as progress, exactly as the meter counted it', () => {
    // 4 entries: one watched, one skipped, two outstanding. isResolved says 2 of 4 are resolved,
    // which is what the user's own meter read when they dropped the show: 1 - 2/5 = 0.6.
    const mixed = [
      makeEntry({ watchState: 'WATCHED' }),
      makeEntry({ watchState: 'WONT_WATCH' }),
      makeEntry({ watchState: 'UNWATCHED' }),
      makeEntry({ watchState: 'UNWATCHED' }),
    ];
    expect(droppedPenaltyWeight(mixed)).toBeCloseTo(0.6);
    // The same four with nothing resolved: 1 - 0/5 = 1.
    expect(droppedPenaltyWeight(entries(0, 4))).toBeCloseTo(1);
  });

  test('the weight stays inside (0, 1] with no clamp — a drop is cheapened, never erased', () => {
    // The upper end: nothing resolved is exactly 1, which is the flat count this replaced.
    expect(droppedPenaltyWeight([])).toBeCloseTo(1); // 1 - 0/1, and no division by zero
    expect(droppedPenaltyWeight(entries(0, 50))).toBeCloseTo(1);
    // The lower end: every entry resolved, which a manual DROPPED over a fully-ticked show
    // legitimately is. 1/7 and 1/51 — small, strictly positive, and reached by construction
    // rather than by a floor.
    expect(droppedPenaltyWeight(entries(6, 6))).toBeCloseTo(1 / 7);
    expect(droppedPenaltyWeight(entries(50, 50))).toBeCloseTo(1 / 51);
    for (const n of [1, 2, 6, 50]) {
      expect(droppedPenaltyWeight(entries(n, n))).toBeGreaterThan(0);
      expect(droppedPenaltyWeight(entries(0, n))).toBeLessThanOrEqual(1);
    }
  });
});

describe('buildGenreAffinity scales each drop by how far it got', () => {
  // Same two rules as the describe above, with the weight no longer pinned at 1:
  //   penalty(tag) = droppedWeight x (sum of dropped weights) / (watched + dropped series)
  // where each weight is 1 - resolved/(total + 1). Every figure is derived from those two.
  const watched = (...genres: string[]) => ({ liked: false, entries: [], genres });

  test('a deep drop costs its tags a fraction of what an early one costs', () => {
    // No watched series at all, so positive = 0 and the affinity is just minus the rate.
    //   bailed early:  weight 1,          rate 1/1       -> -1
    //   bailed at 3/6: weight 1 - 3/7 = 4/7, rate (4/7)/1 -> -0.571...
    const early = buildGenreAffinity([], [bailedAt(0, 6, 'Gag Comedy')], 1.0);
    const deep = buildGenreAffinity([], [bailedAt(3, 6, 'Gag Comedy')], 1.0);
    expect(early.get('Gag Comedy')).toBeCloseTo(-1);
    expect(deep.get('Gag Comedy')).toBeCloseTo(-4 / 7);
  });

  test('a drop that resolved every entry still counts against the tag', () => {
    // The property the (0, 1] range exists for. Six of six resolved weighs 1/7, so the tag sits
    // at -1/7: cheap, but not neutral — the user did abandon it.
    const affinity = buildGenreAffinity([], [bailedAt(6, 6, 'Gag Comedy')], 1.0);
    expect(affinity.get('Gag Comedy')).toBeCloseTo(-1 / 7);
    expect(affinity.get('Gag Comedy')!).toBeLessThan(0);
  });

  test('the rate\'s denominator still counts series, not weights', () => {
    // The two-map split in buildTagAffinity, pinned. Watched 1 Isekai; dropped 1 Isekai at 5 of 6,
    // which weighs 1 - 5/7 = 2/7.
    //   positive 1/1 = 1
    //   rate     (2/7) / (1 watched + 1 dropped) = 1/7
    //   affinity 1 - 1/7 = 6/7 = 0.857...
    // Had the weight gone into the denominator too, the rate would be (2/7)/(1 + 2/7) = 2/9 and
    // the affinity 7/9 = 0.777... — the scaling would compute and then cancel itself.
    const affinity = buildGenreAffinity([watched('Isekai')], [bailedAt(5, 6, 'Isekai')], 1.0);
    expect(affinity.get('Isekai')).toBeCloseTo(6 / 7);
    expect(affinity.get('Isekai')).not.toBeCloseTo(7 / 9);
  });

  test('two drops of one tag at different depths sum their weights', () => {
    // Watched 1 Isekai. Dropped two: one untouched (weight 1), one fully resolved (weight 1/7).
    //   penalty sum 1 + 1/7 = 8/7
    //   rate        (8/7) / (1 watched + 2 dropped) = 8/21
    //   affinity    1 - 8/21 = 13/21 = 0.619...
    // Flat counting would have given 2/3 and an affinity of 1/3 instead.
    const affinity = buildGenreAffinity(
      [watched('Isekai')],
      [bailedAt(0, 6, 'Isekai'), bailedAt(6, 6, 'Isekai')],
      1.0,
    );
    expect(affinity.get('Isekai')).toBeCloseTo(13 / 21);
  });

  test('scaling can only soften a penalty, never deepen it', () => {
    // Three drops of Shounen against one finished Shounen, each dropped halfway (2 of 3 resolved,
    // so weight 1 - 2/4 = 0.5).
    //   positive 1,  penalty sum 1.5,  rate 1.5/(1 + 3) = 0.375  -> 0.625
    // The same three drops with nothing resolved: rate 3/4 = 0.75 -> 0.25. Both above zero, and
    // the scaled one is the higher of the two by construction — the weights can only shrink a
    // numerator whose denominator is unchanged.
    const sources = [watched('Shounen')];
    const scaled = buildGenreAffinity(sources, [0, 1, 2].map(() => bailedAt(2, 3, 'Shounen')), 1.0);
    const flat = buildGenreAffinity(sources, [0, 1, 2].map(() => bailed('Shounen')), 1.0);
    expect(scaled.get('Shounen')).toBeCloseTo(0.625);
    expect(flat.get('Shounen')).toBeCloseTo(0.25);
    expect(scaled.get('Shounen')!).toBeGreaterThan(flat.get('Shounen')!);
  });

  test('the ceiling survives: a watched tag is still never inverted', () => {
    // DROPPED_GENRE_WEIGHT's proof, with weights in play. The harshest case a real library can
    // reach is 99 drops against one finished series, and the weights only make it gentler:
    //   untouched drops: rate 99/100       -> 0.01
    //   half-resolved:   each weighs 1 - 1/3 = 2/3, so rate (99 x 2/3)/100 = 66/100 -> 0.34
    // Both strictly above zero, which is the guarantee the constant is chosen to preserve.
    const untouched = Array.from({ length: 99 }, () => bailed('Shounen'));
    const halfway = Array.from({ length: 99 }, () => bailedAt(1, 2, 'Shounen'));
    const sources = [watched('Shounen')];
    expect(buildGenreAffinity(sources, untouched, 1.0).get('Shounen')).toBeCloseTo(0.01);
    expect(buildGenreAffinity(sources, halfway, 1.0).get('Shounen')).toBeCloseTo(0.34);
    for (const dropped of [untouched, halfway]) {
      expect(buildGenreAffinity(sources, dropped, 1.0).get('Shounen')!).toBeGreaterThan(0);
    }
  });

  test('a series repeating a tag contributes its weight once, not three times', () => {
    // The dedupe, now that the numerator is a sum. One drop of Shounen at 3 of 6, weight 4/7,
    // against one finished Shounen:
    //   positive 1,  rate (4/7)/(1 + 1) = 2/7  -> 5/7 = 0.714...
    // Counting the repeat would give a penalty of 12/7 over 1 + 3 series = 3/7, and 4/7 instead.
    const affinity = buildGenreAffinity(
      [watched('Shounen')],
      [bailedAt(3, 6, 'Shounen', 'Shounen', 'Shounen')],
      1.0,
    );
    expect(affinity.get('Shounen')).toBeCloseTo(5 / 7);
  });
});

describe('rankCandidates with a negative genre profile', () => {
  test('a dropped tag sinks a candidate the ranking would otherwise have put top', () => {
    // The PRD's test for this step. Candidate 1 has the stronger MAL tally AND shares the user's
    // one watched tag, so it ranks first on the old profile; it also carries a tag that only ever
    // appears in a dropped series, which is the thing the old profile could not see.
    const watchedSources = [{ liked: false, entries: [], genres: ['Psychological'] }];
    const dropped = [bailed('Gag Comedy')];
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Psychological', 'Gag Comedy'], relatedIds: [] },
      { id: 2, genres: ['Psychological'], relatedIds: [] },
    ];
    const tally = new Map([
      [1, 10],
      [2, 5],
    ]);

    // Without the negative half: affinity { Psychological: 1 }.
    //   raw genre  1 -> (1 + 0)/2 = 0.5   2 -> 1/1 = 1      (Gag Comedy unknown, reads 0)
    //   normalized 1 -> 0.5               2 -> 1
    //   raw MAL    1 -> 10                2 -> 5    => normalized 1 -> 1, 2 -> 0.5
    //   score      1 -> 0.6(1) + 0.4(0.5) = 0.80
    //              2 -> 0.6(0.5) + 0.4(1) = 0.70
    const before = rankCandidates(candidates, tally, buildGenreAffinity(watchedSources));
    expect(before.map((r) => r.id)).toEqual([1, 2]);
    expect(before[0].score).toBeCloseTo(0.8);
    expect(before[1].score).toBeCloseTo(0.7);

    // With it: affinity { Psychological: 1, Gag Comedy: -1 }.
    //   raw genre  1 -> (1 + -1)/2 = 0    2 -> 1    => normalized (max 1) 1 -> 0, 2 -> 1
    //   MAL unchanged.
    //   score      1 -> 0.6(1) + 0.4(0)   = 0.60
    //              2 -> 0.6(0.5) + 0.4(1) = 0.70   => 2 now first
    const after = rankCandidates(candidates, tally, buildGenreAffinity(watchedSources, dropped, 1.0));
    expect(after.map((r) => r.id)).toEqual([2, 1]);
    expect(after.find((r) => r.id === 1)!.score).toBeCloseTo(0.6);
    expect(after.find((r) => r.id === 2)!.score).toBeCloseTo(0.7);
  });

  test('a condemned candidate cannot swamp the MAL half of the score', () => {
    // Why normalize() floors at -1. The profile here is deliberately lopsided:
    //   Mixed: positive 1, rate 19/20 = 0.95 -> 0.05   (watched once, dropped nineteen times)
    //   Pure:  positive 0, rate 1/1   = 1    -> -1     (only ever dropped)
    // So the best genre score in the pool is 0.05 while the worst is -1, and raw normalization
    // would divide -1 by 0.05 to get -20. At 0.4 weight that is -8, which buries a MAL score that
    // can only ever reach 0.6 - the exact scale mismatch normalize exists to prevent.
    const nineteen = Array.from({ length: 19 }, () => bailed('Mixed'));
    const affinity = buildGenreAffinity(
      [{ liked: false, entries: [], genres: ['Mixed'] }],
      [...nineteen, bailed('Pure')],
      1.0,
    );
    expect(affinity.get('Mixed')).toBeCloseTo(0.05);
    expect(affinity.get('Pure')).toBeCloseTo(-1);

    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Mixed'], relatedIds: [] },
      { id: 2, genres: ['Pure'], relatedIds: [] },
    ];
    //   normalized genre 1 -> 0.05/0.05 = 1     2 -> max(-1, -20) = -1
    //   normalized MAL   1 -> 1/100 = 0.01      2 -> 1
    //   score 1 -> 0.6(0.01) + 0.4(1)  = 0.406
    //         2 -> 0.6(1)    + 0.4(-1) = 0.200  (still above zero, so it survives the filter)
    const ranked = rankCandidates(
      candidates,
      new Map([
        [1, 1],
        [2, 100],
      ]),
      affinity,
    );
    expect(ranked.map((r) => r.id)).toEqual([1, 2]);
    expect(ranked[0].score).toBeCloseTo(0.406);
    expect(ranked[1].score).toBeCloseTo(0.2);
  });
});

describe('meetsMinimumEpisodes', () => {
  // A recommended series as the "For you" list holds it. Only `kind` and `episodeCount` matter to
  // the predicate, but ReconcileEntry is a closed shape, so the rest is filled with plausible
  // values rather than cast away.
  function makeReconcile(entries: { kind: 'TV_SEASON' | 'MOVIE'; episodeCount: number }[]): ReconcileSeries {
    return {
      title: 'Candidate',
      coverUrl: null,
      genres: [],
      rootMalId: 1,
      type: entries.every((e) => e.kind === 'MOVIE') ? 'STANDALONE_MOVIE' : 'SERIES',
      manualStatus: 'NONE',
      entries: entries.map((e, i) => ({
        malId: i + 1,
        kind: e.kind,
        orderIndex: i,
        title: `Entry ${i + 1}`,
        episodeCount: e.episodeCount,
        airingStatus: e.episodeCount > 0 ? 'FINISHED' : 'NOT_YET_AIRED',
        watchState: 'UNWATCHED',
      })),
    };
  }

  test('a two-season, 25-episode series passes 24+ and fails 50+', () => {
    // 13 + 12 = 25 total TV episodes. 25 >= 12, 25 >= 24, 25 < 50 with no unknown count to save it.
    const series = makeReconcile([
      { kind: 'TV_SEASON', episodeCount: 13 },
      { kind: 'TV_SEASON', episodeCount: 12 },
    ]);
    expect(meetsMinimumEpisodes(series, 12)).toBe(true);
    expect(meetsMinimumEpisodes(series, 24)).toBe(true);
    expect(meetsMinimumEpisodes(series, 50)).toBe(false);
  });

  test('the threshold is inclusive — exactly 12 episodes passes 12+', () => {
    const series = makeReconcile([{ kind: 'TV_SEASON', episodeCount: 12 }]);
    expect(meetsMinimumEpisodes(series, 12)).toBe(true);
    expect(meetsMinimumEpisodes(series, 24)).toBe(false);
  });

  test('"Any" (0) passes anything, including a series nothing else would keep', () => {
    const series = makeReconcile([{ kind: 'TV_SEASON', episodeCount: 6 }]);
    expect(meetsMinimumEpisodes(series, 0)).toBe(true);
    expect(meetsMinimumEpisodes(series, 12)).toBe(false);
  });

  test('a series with no published episode counts passes every threshold', () => {
    // MAL reports num_episodes: 0 for announced-but-unaired entries. Unknown is not zero, so an
    // airing show with nothing published must not be hidden.
    const series = makeReconcile([
      { kind: 'TV_SEASON', episodeCount: 0 },
      { kind: 'TV_SEASON', episodeCount: 0 },
    ]);
    for (const threshold of [12, 24, 50]) {
      expect(meetsMinimumEpisodes(series, threshold)).toBe(true);
    }
  });

  test('one unknown season keeps a series its known seasons alone would fail', () => {
    // Known: 13. Unknown: one season. 13 >= 12 passes on the known sum alone; 24 and 50 are short
    // on what's known, but the real total isn't known to be short, so the series stays.
    const series = makeReconcile([
      { kind: 'TV_SEASON', episodeCount: 13 },
      { kind: 'TV_SEASON', episodeCount: 0 },
    ]);
    expect(meetsMinimumEpisodes(series, 12)).toBe(true);
    expect(meetsMinimumEpisodes(series, 24)).toBe(true);
    expect(meetsMinimumEpisodes(series, 50)).toBe(true);
  });

  test('a standalone movie is exempt, so the Movies section is untouched at every threshold', () => {
    const film = makeReconcile([{ kind: 'MOVIE', episodeCount: 1 }]);
    for (const threshold of [12, 24, 50]) {
      expect(meetsMinimumEpisodes(film, threshold)).toBe(true);
    }
  });

  test('films hanging off a series do not count toward its TV length', () => {
    // TV only: 20 episodes, which fails 24+. Were the five films summed in as well the total would
    // be 20 + 5 = 25 and the series would wrongly pass — this is the test that pins that down.
    const series = makeReconcile([
      { kind: 'TV_SEASON', episodeCount: 20 },
      { kind: 'MOVIE', episodeCount: 1 },
      { kind: 'MOVIE', episodeCount: 1 },
      { kind: 'MOVIE', episodeCount: 1 },
      { kind: 'MOVIE', episodeCount: 1 },
      { kind: 'MOVIE', episodeCount: 1 },
    ]);
    expect(meetsMinimumEpisodes(series, 12)).toBe(true);
    expect(meetsMinimumEpisodes(series, 24)).toBe(false);
  });

  test('a movie with no published runtime does not make a series exempt', () => {
    // The exemption is "no TV seasons", not "an unknown count somewhere" — the unknown film is
    // irrelevant, and the one short TV season is what decides it.
    const series = makeReconcile([
      { kind: 'TV_SEASON', episodeCount: 6 },
      { kind: 'MOVIE', episodeCount: 0 },
    ]);
    expect(meetsMinimumEpisodes(series, 12)).toBe(false);
  });

  test('the presets are Any / 12+ / 24+ / 50+', () => {
    expect(MIN_EPISODE_THRESHOLDS).toEqual([0, 12, 24, 50]);
  });
});

describe('buildTagAffinity on the studio and source axes', () => {
  test('a studio profile is the liked-weighted mean per carrying series', () => {
    // Madhouse carries two series, one liked (weight 3) and one not (weight 1): 4 / 2 = 2.0.
    // Bones carries one unliked series: 1 / 1 = 1.0.
    const affinity = buildTagAffinity([
      { liked: true, entries: [], tags: ['Madhouse'] },
      { liked: false, entries: [], tags: ['Madhouse'] },
      { liked: false, entries: [], tags: ['Bones'] },
    ]);
    expect(affinity.get('Madhouse')).toBe(2);
    expect(affinity.get('Bones')).toBe(1);
    expect(affinity.has('Trigger')).toBe(false);
  });

  test('a series MAL credits no studio to contributes nothing rather than skewing the mean', () => {
    const affinity = buildTagAffinity([
      { liked: true, entries: [], tags: ['Madhouse'] },
      { liked: false, entries: [], tags: [] },
    ]);
    // Still 3 / 1, not 3 / 2 — the studio-less series carries no tag, so it is in no denominator.
    expect(affinity.get('Madhouse')).toBe(3);
    expect(affinity.size).toBe(1);
  });

  test('source material works the same way, as a one-tag list', () => {
    // manga: (3 + 1) / 2 = 2.0. light_novel: 1 / 1 = 1.0.
    const affinity = buildTagAffinity([
      { liked: true, entries: [], tags: ['manga'] },
      { liked: false, entries: [], tags: ['manga'] },
      { liked: false, entries: [], tags: ['light_novel'] },
    ]);
    expect(affinity.get('manga')).toBe(2);
    expect(affinity.get('light_novel')).toBe(1);
  });

  test('these axes are positive-only — no dropped series are passed, so nothing can go negative', () => {
    const affinity = buildTagAffinity([{ liked: false, entries: [], tags: ['Madhouse'] }]);
    for (const value of affinity.values()) expect(value).toBeGreaterThan(0);
  });

  test('buildGenreAffinity still agrees with the generic builder it now delegates to', () => {
    const sources = [
      { liked: true, entries: [], genres: ['Action', 'Comedy'] },
      { liked: false, entries: [], genres: ['Action'] },
    ];
    const dropped = [bailed('Comedy')];
    expect(Array.from(buildGenreAffinity(sources, dropped))).toEqual(
      Array.from(
        buildTagAffinity(
          sources.map((s) => ({ liked: s.liked, tags: s.genres, entries: s.entries })),
          dropped.map((s) => ({ tags: s.genres, entries: s.entries })),
        ),
      ),
    );
  });
});

describe('buildEraCentre / scoreEraCloseness', () => {
  test('the centre is the liked-weighted mean year, skipping series with no year', () => {
    // 3 x 2010 + 1 x 2020 = 8050, over a total weight of 4 = 2012.5. The year-less series is
    // skipped entirely rather than counted as a zero, which would drag the centre to antiquity.
    const centre = buildEraCentre([
      { liked: true, entries: [], startYear: 2010 },
      { liked: false, entries: [], startYear: 2020 },
      { liked: false, entries: [], startYear: null },
    ]);
    expect(centre).toBe(2012.5);
  });

  test('a library with no years at all has no centre', () => {
    expect(buildEraCentre([{ liked: false, entries: [], startYear: null }])).toBeNull();
    expect(buildEraCentre([])).toBeNull();
  });

  test('closeness is 1 at the centre and falls linearly to 0 across the 15-year span', () => {
    expect(scoreEraCloseness(2012.5, 2012.5)).toBe(1);
    // |2020 - 2012.5| = 7.5, half the span: 1 - 7.5/15 = 0.5.
    expect(scoreEraCloseness(2020, 2012.5)).toBe(0.5);
    // Exactly a span away: 1 - 15/15 = 0.
    expect(scoreEraCloseness(1997.5, 2012.5)).toBe(0);
  });

  test('beyond the span it floors at 0 rather than going negative', () => {
    // |1990 - 2012.5| = 22.5, so the raw value is 1 - 1.5 = -0.5. Being old is not evidence of
    // anything, so the worst an era mismatch can do is contribute nothing.
    expect(scoreEraCloseness(1990, 2012.5)).toBe(0);
  });

  test('a missing year or a missing centre scores 0', () => {
    expect(scoreEraCloseness(null, 2012.5)).toBe(0);
    expect(scoreEraCloseness(2012, null)).toBe(0);
  });
});

describe('rankCandidates across all four taste axes', () => {
  // Deliberately no MAL tally anywhere in this block: every candidate tallies 0, so normalize
  // returns 0 for that half and the figures below isolate the taste half, which is what changed.
  const noTally = new Map<number, number>();
  const genreAffinity = new Map([
    ['Action', 2],
    ['Romance', 1],
  ]);

  test('every axis at its maximum earns the whole taste half', () => {
    // c1 tops all four axes; c2 is half as good on three of them and far out on the fourth.
    //   genre  raw 2 / 1  -> normalized 1 / 0.5
    //   studio raw 2 / 1  -> normalized 1 / 0.5
    //   source raw 2 / 1  -> normalized 1 / 0.5
    //   era    1 / 0.2    -> normalized 1 / 0.2   (|2000 - 2012| = 12, so 1 - 12/15 = 0.2)
    // All four participate, so the weights total 1.0 and are used as they stand:
    //   c1 taste = 0.55 + 0.20 + 0.15 + 0.10   = 1.0   -> score 0.4 x 1.0  = 0.4
    //   c2 taste = 0.275 + 0.10 + 0.075 + 0.02 = 0.47  -> score 0.4 x 0.47 = 0.188
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], studios: ['Madhouse'], source: 'manga', startYear: 2012 },
      { id: 2, genres: ['Romance'], relatedIds: [], studios: ['Bones'], source: 'light_novel', startYear: 2000 },
    ];
    const ranked = rankCandidates(candidates, noTally, genreAffinity, {
      studios: new Map([
        ['Madhouse', 2],
        ['Bones', 1],
      ]),
      sources: new Map([
        ['manga', 2],
        ['light_novel', 1],
      ]),
      eraCentre: 2012,
    });
    expect(ranked.map((r) => r.id)).toEqual([1, 2]);
    expect(ranked[0].score).toBeCloseTo(0.4);
    expect(ranked[1].score).toBeCloseTo(0.188);
  });

  test('studio, source and era together outrank a better genre fit', () => {
    // The point of the whole step, as one assertion. c1 is the best genre match and nothing else;
    // c2 is a weaker genre match that hits the user's studio, source material and era.
    //   genre  raw 2 / 0.5 -> normalized 1 / 0.25
    //   studio raw 0 / 2   -> normalized 0 / 1
    //   source raw 0 / 2   -> normalized 0 / 1
    //   era    0 / 1       -> normalized 0 / 1   (c1 is 1990, 22 years out, floored at 0)
    //   c1 taste = 0.55 x 1                         = 0.55   -> score 0.4 x 0.55   = 0.22
    //   c2 taste = 0.55 x 0.25 + 0.20 + 0.15 + 0.10 = 0.5875 -> score 0.4 x 0.5875 = 0.235
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], studios: ['Nobody'], source: 'original', startYear: 1990 },
      { id: 2, genres: ['Romance'], relatedIds: [], studios: ['Madhouse'], source: 'manga', startYear: 2012 },
    ];
    const narrowGenre = new Map([
      ['Action', 2],
      ['Romance', 0.5],
    ]);
    const withTaste = rankCandidates(candidates, noTally, narrowGenre, {
      studios: new Map([['Madhouse', 2]]),
      sources: new Map([['manga', 2]]),
      eraCentre: 2012,
    });
    expect(withTaste.map((r) => r.id)).toEqual([2, 1]);
    expect(withTaste[0].score).toBeCloseTo(0.235);
    expect(withTaste[1].score).toBeCloseTo(0.22);

    // And the order genre alone would have produced, which the new axes overturned.
    expect(rankCandidates(candidates, noTally, narrowGenre).map((r) => r.id)).toEqual([1, 2]);
  });

  test('an absent axis has its weight redistributed, not zeroed', () => {
    // Genre and era only — no studio or source profile. Participating weight is 0.55 + 0.10 =
    // 0.65, and each axis's share is its own weight over that total.
    //
    // **c2 is seven years off the era centre, not on it.** Until plan 45 both candidates sat on
    // 2012, which made the era axis score 1.0 for both — constant, and so dropped by `addAxis`'
    // variance rule, leaving genre alone and this test asserting nothing about redistribution at
    // all. An *absent* axis is this test's subject, so the two axes it does have must both vary.
    //   genre normalized 1 / 0.5
    //   era:  c1 |2012-2012| = 0  -> 1 - 0/15  = 1
    //         c2 |2005-2012| = 7  -> 1 - 7/15  = 8/15 = 0.533333   (max is 1, so unchanged)
    //   c1 taste = (0.55/0.65) x 1   + (0.10/0.65) x 1        = 1.0      -> score 0.4
    //   c2 taste = (0.55/0.65) x 0.5 + (0.10/0.65) x 0.533333
    //            = 0.423077          + 0.082051              = 0.505128 -> score 0.202051
    // c1's 0.4 is the assertion that matters: a candidate topping every axis there is data for
    // earns the entire taste half. Zeroing the two absent axes instead would give it
    // 0.4 x (0.55 + 0.10) = 0.26 — a third of the taste signal thrown away for no reason.
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], startYear: 2012 },
      { id: 2, genres: ['Romance'], relatedIds: [], startYear: 2005 },
    ];
    const ranked = rankCandidates(candidates, noTally, genreAffinity, { eraCentre: 2012 });
    expect(ranked[0].score).toBeCloseTo(0.4);
    expect(ranked[1].score).toBeCloseTo(0.202051);
  });

  test('an empty profile for an axis is the same as not having that axis at all', () => {
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], studios: ['Madhouse'], source: 'manga', startYear: 2012 },
      { id: 2, genres: ['Romance'], relatedIds: [], studios: ['Bones'], source: 'manga', startYear: 2012 },
    ];
    const empty = rankCandidates(candidates, noTally, genreAffinity, {
      studios: new Map(),
      sources: new Map(),
      eraCentre: null,
    });
    expect(empty).toEqual(rankCandidates(candidates, noTally, genreAffinity));
  });

  test('a profile with nobody to judge is skipped — no candidate carries a value on the axis', () => {
    // The user has a studio profile, but MAL credited no studio to either candidate. Judging them
    // on it would score both 0 and spend a fifth of the taste half saying nothing at all.
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [] },
      { id: 2, genres: ['Romance'], relatedIds: [] },
    ];
    const ranked = rankCandidates(candidates, noTally, genreAffinity, {
      studios: new Map([['Madhouse', 2]]),
    });
    expect(ranked).toEqual(rankCandidates(candidates, noTally, genreAffinity));
  });

  test('a candidate missing one axis is not penalised on it', () => {
    // c2 has no studio credited; c1 matches the profile. c2 must score 0 on the studio axis, not
    // below it — "we know nothing about this one" is not evidence against it, the same call as
    // genreSimilarity's empty-genre case and the episode filter's unknown counts.
    //
    // **c1 and c2 still carry identical genres — that is the control, and it must not move.** c3 is
    // added only to give the genre axis a spread: with just c1 and c2 every genre score was 1.0, so
    // `addAxis`' variance rule (plan 45) dropped the genre axis, left studio alone, and c2's 0 on
    // studio became a total score of exactly 0 — filtered out, which reads as the penalty this test
    // exists to deny. A third candidate removes the degeneracy without touching the c1/c2
    // comparison, and **c1's and c2's figures are unchanged by it**, which is the check that it
    // changed only what it was meant to.
    //   genre normalized 1 / 1 / 0.5 (c1 and c2 identical, c3 lower); studio normalized 1 / 0 / 1
    //   c1 taste = (0.55 + 0.20) / 0.75            = 1.0      -> score 0.4
    //   c2 taste = 0.55 / 0.75                     = 0.733333 -> score 0.293333
    //   c3 taste = (0.55 x 0.5 + 0.20) / 0.75      = 0.633333 -> score 0.253333
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], studios: ['Madhouse'] },
      { id: 2, genres: ['Action'], relatedIds: [] },
      { id: 3, genres: ['Romance'], relatedIds: [], studios: ['Madhouse'] },
    ];
    const ranked = rankCandidates(candidates, noTally, genreAffinity, {
      studios: new Map([['Madhouse', 2]]),
    });
    expect(ranked.map((r) => r.id)).toEqual([1, 2, 3]);
    expect(ranked[0].score).toBeCloseTo(0.4);
    expect(ranked[1].score).toBeCloseTo(0.293333);
    expect(ranked[2].score).toBeCloseTo(0.253333);
  });
});

describe('watchedDepthWeight and the positive half it weights', () => {
  // Every figure below is derived from the two rules, with the depth term now in the first:
  //   weight(series) = (liked ? LIKED_WEIGHT : DEFAULT_WEIGHT) + DEPTH_BONUS x depth
  //                    = (liked ? 3 : 1) + 1 x (entries marked WATCHED / entries)
  //   positive(tag)  = sum of carrying series' weights / number of carrying watched series
  //   penalty(tag)   = droppedWeight x (sum of dropped series' weights) / (watched + dropped)
  // Nothing here reads a figure off a run: each expectation is the arithmetic written beside it.

  /** A watched series of `total` entries, `watched` of them WATCHED and the rest UNWATCHED. */
  const deep = (watched: number, total: number, ...genres: string[]) => ({
    liked: false,
    genres,
    entries: Array.from({ length: total }, (_, i) =>
      makeEntry({ watchState: i < watched ? 'WATCHED' : 'UNWATCHED' }),
    ),
  });

  /** A watched series of `total` entries, every one of them refused rather than watched. */
  const refused = (total: number, ...genres: string[]) => ({
    liked: false,
    genres,
    entries: Array.from({ length: total }, () => makeEntry({ watchState: 'WONT_WATCH' })),
  });

  test('the fraction itself, including the two cases that are not a division', () => {
    expect(watchedDepthWeight([])).toBe(0);
    expect(watchedDepthWeight(deep(2, 2).entries)).toBe(1);
    expect(watchedDepthWeight(deep(0, 4).entries)).toBe(0);
    expect(watchedDepthWeight(deep(3, 6).entries)).toBe(0.5);
    expect(watchedDepthWeight(deep(1, 3).entries)).toBeCloseTo(1 / 3);
  });

  test('a finished series out-votes an untouched one, and a shared tag lands between them', () => {
    // The defect this plan exists for, in one assertion. A: 2 of 2 WATCHED -> weight 1 + 1 = 2.
    // B: 0 of 4 -> weight 1 + 0 = 1. Before this change both weighed exactly 1 and all three
    // figures below were 1.0.
    //   X (A only)        -> 2/1 = 2
    //   Y (B only)        -> 1/1 = 1
    //   Shared (A and B)  -> (2 + 1)/2 = 1.5
    const affinity = buildGenreAffinity([deep(2, 2, 'X', 'Shared'), deep(0, 4, 'Y', 'Shared')]);
    expect(affinity.get('X')).toBeCloseTo(2);
    expect(affinity.get('Y')).toBeCloseTo(1);
    expect(affinity.get('Shared')).toBeCloseTo(1.5);
  });

  test('a zero-progress series is not demoted - everything else is promoted', () => {
    // Criterion 5, and what keeps criterion 3 true: `entries: []` and an all-UNWATCHED series both
    // weigh exactly DEFAULT_WEIGHT, which is what every figure in this file was derived under.
    expect(buildGenreAffinity([deep(0, 5, 'Z')]).get('Z')).toBeCloseTo(1);
    expect(buildGenreAffinity([{ liked: false, entries: [], genres: ['Z'] }]).get('Z')).toBeCloseTo(1);
  });

  test('the numerator is strictly WATCHED, not isResolved - a refused season is not progress', () => {
    // q1, pinned against the reading it rejected. droppedPenaltyWeight reads `isResolved`, which
    // counts WONT_WATCH as progress; this half deliberately does not.
    //   3 WATCHED + 3 WONT_WATCH of 6 -> 1 + 3/6 = 1.5.   Under isResolved it would be 1 + 6/6 = 2.
    const mixed = buildGenreAffinity([
      { ...deep(3, 6, 'Mixed'), entries: [...deep(3, 6).entries.slice(0, 3), ...refused(3).entries] },
    ]);
    expect(mixed.get('Mixed')).toBeCloseTo(1.5);
    expect(mixed.get('Mixed')).not.toBeCloseTo(2);
  });

  test('a series the user refused entirely weighs exactly what it weighed before', () => {
    // The configuration that decides q1. Every entry WONT_WATCH derives as WATCHED, so the series
    // IS a source here - and under isResolved it would take the full bonus (2) for a show the user
    // has said they will never watch, level with one they finished. Strict leaves it at 1.
    expect(buildGenreAffinity([refused(6, 'Refused')]).get('Refused')).toBeCloseTo(1);
    // And the third reading, `watched / (watched + unwatched)`, is refused by this same fixture
    // shape: 1 watched of 6 with the other 5 refused is an unrecorded bail, and it must read 1/6
    // rather than the 1.0 that rule would give it.
    const bail = buildGenreAffinity([
      { ...deep(1, 6, 'Bail'), entries: [...deep(1, 1).entries, ...refused(5).entries] },
    ]);
    expect(bail.get('Bail')).toBeCloseTo(1 + 1 / 6);
  });

  test('a liked series at zero progress still outranks an unliked finished one', () => {
    // The Constraints' precedence, at the boundary: DEPTH_BONUS < LIKED_WEIGHT - DEFAULT_WEIGHT,
    // strictly, so 2.0 is the value that could not be chosen.
    //   liked, 0 of 5    -> 3 + 0 = 3
    //   unliked, 2 of 2  -> 1 + 1 = 2
    const affinity = buildGenreAffinity([
      { ...deep(0, 5, 'Liked'), liked: true },
      deep(2, 2, 'Finished'),
    ]);
    expect(affinity.get('Liked')).toBeCloseTo(3);
    expect(affinity.get('Finished')).toBeCloseTo(2);
    expect(affinity.get('Liked')!).toBeGreaterThan(affinity.get('Finished')!);
    // The ceiling, stated once: liked AND finished is LIKED_WEIGHT + DEPTH_BONUS = 4.
    expect(buildGenreAffinity([{ ...deep(2, 2, 'Both'), liked: true }]).get('Both')).toBeCloseTo(4);
  });

  test('step 1 of the proof still holds, and the floor it guarantees did not move', () => {
    // The assertion the whole design is arranged around (`positive >= 1`), re-derived with the
    // bonus in it. One watched series carrying the tag against 99 drops, each weighing 1:
    //   rate = 99/(1 + 99) = 0.99
    //   finished watcher:  positive 2 -> 2 - 0.99 = 1.01
    //   untouched watcher: positive 1 -> 1 - 0.99 = 0.01   (unchanged - this is the floor)
    // Both are asserted, because it is the *unchanged* one that proves the bonus raised the
    // ceiling without lifting the floor off the value `__tests__` has pinned since plan 16.
    const ninetyNine = Array.from({ length: 99 }, () => bailed('Shounen'));
    const finished = buildGenreAffinity([deep(2, 2, 'Shounen')], ninetyNine, 1.0);
    const untouched = buildGenreAffinity([deep(0, 2, 'Shounen')], ninetyNine, 1.0);
    expect(finished.get('Shounen')).toBeCloseTo(1.01);
    expect(untouched.get('Shounen')).toBeCloseTo(0.01);
    expect(untouched.get('Shounen')!).toBeGreaterThan(0);
  });

  test('a uniformly finished library is flat again - but the drop penalty bites half as hard', () => {
    // Criterion 4 as a number, and the one side effect of this plan that is not an improvement.
    // Nine finished series carry T and U; one dropped series (no progress, weight 1) carries T.
    //   with depth:    positive 2, rate 1/10 = 0.1 -> T = 1.9 against U's 2   (penalty 0.05 of U)
    //   without depth: positive 1, rate 0.1        -> T = 0.9 against U's 1   (penalty 0.10 of U)
    // The relative bite halves, exactly 1/(1 + DEPTH_BONUS). The remedy if that ever shows up on a
    // real library is DEPTH_BONUS = 0.5, never a larger DROPPED_GENRE_WEIGHT.
    const nineFinished = Array.from({ length: 9 }, () => deep(1, 1, 'T', 'U'));
    const nineUntouched = Array.from({ length: 9 }, () => deep(0, 1, 'T', 'U'));
    const withDepth = buildGenreAffinity(nineFinished, [bailed('T')], 1.0);
    const withoutDepth = buildGenreAffinity(nineUntouched, [bailed('T')], 1.0);

    expect(withDepth.get('T')).toBeCloseTo(1.9);
    expect(withDepth.get('U')).toBeCloseTo(2);
    expect(withoutDepth.get('T')).toBeCloseTo(0.9);
    expect(withoutDepth.get('U')).toBeCloseTo(1);

    // The same two figures stated as the thing criterion 4 actually claims, so a future change to
    // either number is caught here rather than inferred from the four above.
    const biteWith = (withDepth.get('U')! - withDepth.get('T')!) / withDepth.get('U')!;
    const biteWithout = (withoutDepth.get('U')! - withoutDepth.get('T')!) / withoutDepth.get('U')!;
    expect(biteWith).toBeCloseTo(0.05);
    expect(biteWithout).toBeCloseTo(0.1);
    expect(biteWith).toBeCloseTo(biteWithout / 2);
  });

  test('the studio and source axes take the same weight, not just genre', () => {
    // q4: one weight expression, every taste axis. buildTagAffinity is what the studio and source
    // axes call directly, so this is the assertion that the depth term is in the shared function
    // rather than in buildGenreAffinity's mapper.
    const affinity = buildTagAffinity([
      { liked: false, entries: deep(2, 2).entries, tags: ['Madhouse'] },
      { liked: false, entries: deep(0, 3).entries, tags: ['Bones'] },
    ]);
    expect(affinity.get('Madhouse')).toBeCloseTo(2);
    expect(affinity.get('Bones')).toBeCloseTo(1);
  });

  test('the era centre moves toward the years of the shows actually finished', () => {
    // 2010 finished (weight 2) and 2020 untouched (weight 1): (2 x 2010 + 1 x 2020)/3 = 2013.33,
    // where the same two series with no progress recorded give the plain mean, 2015.
    const centre = buildEraCentre([
      { liked: false, startYear: 2010, entries: deep(2, 2).entries },
      { liked: false, startYear: 2020, entries: deep(0, 2).entries },
    ]);
    expect(centre).toBeCloseTo(2013.333333);

    const flat = buildEraCentre([
      { liked: false, startYear: 2010, entries: [] },
      { liked: false, startYear: 2020, entries: [] },
    ]);
    expect(flat).toBe(2015);
  });

  test('a year-less series is still skipped, not weighed at zero', () => {
    // The null path is reached by absent years only - never by a zero depth, since every source
    // with a year weighs at least DEFAULT_WEIGHT.
    expect(buildEraCentre([{ liked: false, startYear: null, entries: deep(0, 4).entries }])).toBeNull();
    expect(
      buildEraCentre([
        { liked: false, startYear: 2000, entries: deep(0, 4).entries },
        { liked: false, startYear: null, entries: deep(2, 2).entries },
      ]),
    ).toBe(2000);
  });
});
