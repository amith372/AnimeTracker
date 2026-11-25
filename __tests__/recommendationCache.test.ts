// Plan 9 step 3: the stored "For you" list is rendered as-is unless the library has moved in a way
// that changes what the list would contain.
//
// Both halves are tested because both fail silently. A fingerprint that moves too readily turns
// the step back into "recompute on every visit" and nothing on screen says so; one that moves too
// rarely leaves a list that no longer matches the library, which looks like the recommendations
// are simply wrong. The expected values below are reasoned from what each library *is*, not read
// off the implementation.
//
// Plan 26c added the third thing the digest is built from: the stored taste profile's own stamp.
// Those tests are the ones that pin the fix -- a reason chip and a drop-point tick must cost
// nothing, and a regenerated profile must cost a rebuild, which is the pair the old digest had
// backwards.
import {
  isRecommendationListStale,
  parseStoredRecommendations,
  recommendationListFingerprint,
  RECOMMENDATION_ROWS_VERSION,
} from '@/domain/recommendationCache';
import type { Series } from '@/domain/series';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
import type { SeriesEntry } from '@/domain/series';

// The stamp a stored profile would carry. Opaque here on purpose: this file must not care what a
// taste fingerprint looks like, only that the list is filed under whichever one produced it.
const PROFILE = 'v2:1:watchedNeutral';
const PROFILE_AFTER_REGENERATE = 'v2:1:watchedNeutral|2:liked';

// Three seasons of a dropped show, so dropPointBucket() has something to measure: two entries is
// its minimum, and three is the smallest count where ticking one row crosses a third. Nothing in
// the list's digest may read these.
function entry(malId: number, watchState: SeriesEntry['watchState']): SeriesEntry {
  return {
    id: `entry-${malId}`,
    malId,
    title: `Season ${malId}`,
    kind: 'TV_SEASON',
    orderIndex: malId - 1,
    episodeCount: 12,
    airingStatus: 'FINISHED',
    watchState,
    watchedArcKeys: [],
  };
}

function makeSeries(overrides: Partial<Series>): Series {
  return {
    id: 'series-id',
    title: 'Series',
    coverUrl: null,
    genres: [],
    rootMalId: 9999,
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

// A finished show, a liked finished show and a dropped one: one series in each of the three
// buckets tasteFingerprint() distinguishes.
const WATCHED = makeSeries({ id: 'a', rootMalId: 1, title: 'A' });
const LIKED = makeSeries({ id: 'b', rootMalId: 2, title: 'B', liked: true });
const DROPPED = makeSeries({ id: 'c', rootMalId: 3, title: 'C', manualStatus: 'DROPPED' });
const LIBRARY = [WATCHED, LIKED, DROPPED];

describe('recommendationListFingerprint', () => {
  it('carries the row-shape version, so a shape change invalidates every stored list', () => {
    expect(recommendationListFingerprint(LIBRARY, PROFILE).startsWith(`${RECOMMENDATION_ROWS_VERSION}:`)).toBe(true);
  });

  it('does not depend on library order', () => {
    // Same three series, listed back to front. tasteFingerprint sorts by rootMalId, so a library
    // read in a different order must not recompute a list that is already correct.
    expect(recommendationListFingerprint([DROPPED, LIKED, WATCHED], PROFILE)).toBe(recommendationListFingerprint(LIBRARY, PROFILE));
  });
});

describe('isRecommendationListStale', () => {
  const fresh = recommendationListFingerprint(LIBRARY, PROFILE);

  it('treats a missing list as stale, so compute and recompute are one call', () => {
    expect(isRecommendationListStale(null, LIBRARY, PROFILE)).toBe(true);
  });

  it('holds a list that matches the library it was computed from', () => {
    expect(isRecommendationListStale(fresh, LIBRARY, PROFILE)).toBe(false);
  });

  it('moves when a series is liked', () => {
    // WATCHED goes from the neutral bucket to the liked one, which is a real ranking input
    // (LIKED_WEIGHT across four signals), so the list genuinely changes.
    const liked = [{ ...WATCHED, liked: true }, LIKED, DROPPED];
    expect(isRecommendationListStale(fresh, liked, PROFILE)).toBe(true);
  });

  it('moves when a series is dropped', () => {
    const dropped = [{ ...WATCHED, manualStatus: 'DROPPED' as const }, LIKED, DROPPED];
    expect(isRecommendationListStale(fresh, dropped, PROFILE)).toBe(true);
  });

  it('moves when a watched series is added or removed', () => {
    const added = [...LIBRARY, makeSeries({ id: 'd', rootMalId: 4, title: 'D' })];
    expect(isRecommendationListStale(fresh, added, PROFILE)).toBe(true);
    expect(isRecommendationListStale(fresh, [WATCHED, LIKED], PROFILE)).toBe(true);
  });

  it('does NOT move on a tick short of finishing, which is what makes most visits free', () => {
    // A series still part-watched stays in no bucket at all, so its progress changing cannot move
    // the fingerprint. Both of these are the same library as far as taste is concerned.
    const partial = makeSeries({
      id: 'e',
      rootMalId: 5,
      status: { kind: 'WATCHED_PARTIAL', watchedSeasons: 1, totalSeasons: 3, watchedMovies: 0, totalMovies: 0 },
    });
    const ticked = { ...partial, status: { kind: 'WATCHED_PARTIAL' as const, watchedSeasons: 2, totalSeasons: 3, watchedMovies: 0, totalMovies: 0 } };

    expect(recommendationListFingerprint([...LIBRARY, ticked], PROFILE)).toBe(
      recommendationListFingerprint([...LIBRARY, partial], PROFILE),
    );
  });

  it('moves when that same series is finally finished', () => {
    const partial = makeSeries({
      id: 'e',
      rootMalId: 5,
      status: { kind: 'WATCHED_PARTIAL', watchedSeasons: 2, totalSeasons: 3, watchedMovies: 0, totalMovies: 0 },
    });
    const finished = { ...partial, status: { kind: 'WATCHED' as const } };

    expect(recommendationListFingerprint([...LIBRARY, finished], PROFILE)).not.toBe(
      recommendationListFingerprint([...LIBRARY, partial], PROFILE),
    );
  });

  // --- plan 26c: the three things the old digest got wrong -------------------------------------

  it('does NOT move when a dropped series gains or changes its reason', () => {
    // The chip is optional, re-pickable, and read by the *profile*, not by the list -- the list is
    // built from whichever profile is already stored. So BORING and TOO_LONG on the same dropped
    // show are the same library as far as a stored list is concerned, and tapping through both
    // while making up your mind must not throw a list away and re-run the MAL walk twice.
    const boring = [WATCHED, LIKED, { ...DROPPED, dropReasons: ['BORING' as const] }];
    const toolong = [WATCHED, LIKED, { ...DROPPED, dropReasons: ['TOO_LONG' as const] }];

    expect(isRecommendationListStale(fresh, boring, PROFILE)).toBe(false);
    expect(recommendationListFingerprint(boring, PROFILE)).toBe(recommendationListFingerprint(toolong, PROFILE));
  });

  it('does NOT move when a dropped series drop point crosses a third', () => {
    // Three entries, none resolved -> dropPointBucket is 'none'; tick one and 1*3 <= 3, so it is
    // 'early'. That is a real change to the *profile's* fingerprint and must be no change at all
    // to the list's -- DropSheet is precisely a surface for ticking your way through a show you
    // have already dropped.
    const untouched = { ...DROPPED, entries: [entry(1, 'UNWATCHED'), entry(2, 'UNWATCHED'), entry(3, 'UNWATCHED')] };
    const oneTicked = { ...DROPPED, entries: [entry(1, 'WATCHED'), entry(2, 'UNWATCHED'), entry(3, 'UNWATCHED')] };

    expect(recommendationListFingerprint([WATCHED, LIKED, untouched], PROFILE)).toBe(
      recommendationListFingerprint([WATCHED, LIKED, oneTicked], PROFILE),
    );
  });

  it('moves when the stored profile is regenerated, even though the library stood still', () => {
    // The other direction of the same bug. The list's model picks come from the stored profile, so
    // a new profile over an unchanged library genuinely produces a different list -- and under the
    // old digest nothing here moved, so the user kept being served picks from the profile before.
    expect(isRecommendationListStale(fresh, LIBRARY, PROFILE_AFTER_REGENERATE)).toBe(true);
  });

  it('treats having no profile at all as its own state, not as a missing comparison', () => {
    // An account with no profile still computes and stores a list (the generator simply adds
    // nothing to it). That list is valid and must stay held; it must also be rebuilt the moment a
    // first profile exists, because from then on the generator contributes.
    const withoutProfile = recommendationListFingerprint(LIBRARY, null);

    expect(isRecommendationListStale(withoutProfile, LIBRARY, null)).toBe(false);
    expect(isRecommendationListStale(withoutProfile, LIBRARY, PROFILE)).toBe(true);
  });

  it('does NOT move when a plan-to-watch series is added -- the renderer is what hides it', () => {
    // A PLAN series is in no taste bucket, so the fingerprint cannot see it -- which is exactly
    // why the screen filters its list against the live tracked-id set on every render. This test
    // pins the division of labour rather than asserting a recompute: adding a show to Plan to
    // watch must NOT invalidate the list.
    const planned = makeSeries({ id: 'f', rootMalId: 6, manualStatus: 'PLAN', status: { kind: 'PLAN' } });
    expect(isRecommendationListStale(fresh, [...LIBRARY, planned], PROFILE)).toBe(false);
  });
});

describe('parseStoredRecommendations', () => {
  const row: ReconcileSeries = {
    title: 'A',
    coverUrl: null,
    genres: ['Action'],
    rootMalId: 1,
    type: 'SERIES',
    manualStatus: 'NONE',
    entries: [{ malId: 10, title: 'Season 1', kind: 'TV_SEASON', orderIndex: 0, episodeCount: 12, airingStatus: 'FINISHED', watchState: 'UNWATCHED' }],
  };

  it('accepts a list we wrote', () => {
    expect(parseStoredRecommendations([row])).toEqual([row]);
  });

  it('accepts an empty list, which is a real answer rather than a missing one', () => {
    expect(parseStoredRecommendations([])).toEqual([]);
  });

  it('rejects anything that is not a list', () => {
    expect(parseStoredRecommendations(null)).toBeNull();
    expect(parseStoredRecommendations({})).toBeNull();
    expect(parseStoredRecommendations('[]')).toBeNull();
  });

  it('rejects a row missing what the screen reads', () => {
    expect(parseStoredRecommendations([{ ...row, rootMalId: undefined }])).toBeNull();
    expect(parseStoredRecommendations([{ ...row, title: 42 }])).toBeNull();
    expect(parseStoredRecommendations([{ ...row, entries: undefined }])).toBeNull();
    expect(parseStoredRecommendations([{ ...row, entries: [{ title: 'no id' }] }])).toBeNull();
  });

  it('rejects the list if any row is bad, not just that row', () => {
    // Half a list is worse than none: the screen would render a short list with no sign anything
    // was dropped, and the fingerprint would still say it is fresh.
    expect(parseStoredRecommendations([row, { nope: true }])).toBeNull();
  });
});
