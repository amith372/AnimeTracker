// Plan 45: `rankCandidates` drops a taste axis that scores every candidate the *same*, not only one
// with no data — and what the positive half of a tag profile actually measures.
//
// **Why the suite missed this for three rounds of the asking.** Every dropped-series fixture in
// `recommendations.test.ts` is `liked: false`, and every expected figure there reads "positive
// 9/9 = 1". The flattening was recorded as expected behaviour all along, incidental to a drop-rate
// assertion — so nothing failed, and three fixtures in that file turned out to contain an
// accidentally constant axis (they are corrected in the same commit as this file's rule). That is
// the gap this file closes: the flat cases are now the subject rather than the backdrop.
//
// **What the rule costs where it does not fire: nothing.** The first test is the regression net for
// the whole change — four axes all with spread, asserted against figures computed from the 0.6/0.4
// split and the raw axis weights, which is the arithmetic the pre-plan-45 code ran. If that test
// moves, the change is wrong, because the rule is a no-op on that fixture by construction.
//
// Every figure below is derived on paper from the inputs. None was read off a run.
import {
  buildGenreAffinity,
  rankCandidates,
  scoreTagOverlap,
  type RecommendationCandidate,
} from '@/domain/recommendations';

const noTally = new Map<number, number>();

/** The four-axis profile the fixtures below draw on. Action 2 against Romance 1 so genre has a
 *  spread without either value being negative; Mystery 0.4 gives a third rung where one is wanted. */
const genreAffinity = new Map([
  ['Action', 2],
  ['Romance', 1],
  ['Mystery', 0.4],
]);

describe('nothing moves where every axis has a spread', () => {
  test('all four axes varying: the figures are the ones the weights alone give', () => {
    // c1 tops every axis; c2 matches on genre only, and partially.
    //   genre  raw 2 / 1              -> normalized 1 / 0.5
    //   studio raw 2 / 0              -> normalized 1 / 0
    //   source raw 2 / 0              -> normalized 1 / 0
    //   era    |2012-2012| = 0 -> 1;  |2005-2012| = 7 -> 1 - 7/15 = 0.533333
    // All four vary, so the variance rule does not fire and axisWeightTotal is the full 1.0:
    //   c1 taste = 0.55(1)   + 0.20(1) + 0.15(1) + 0.10(1)        = 1.0      -> score 0.4
    //   c2 taste = 0.55(0.5) + 0        + 0       + 0.10(0.533333)
    //            = 0.275     + 0.053333                           = 0.328333 -> score 0.131333
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], studios: ['Madhouse'], source: 'manga', startYear: 2012 },
      { id: 2, genres: ['Romance'], relatedIds: [], studios: ['Bones'], source: 'original', startYear: 2005 },
    ];
    const ranked = rankCandidates(candidates, noTally, genreAffinity, {
      studios: new Map([['Madhouse', 2]]),
      sources: new Map([['manga', 2]]),
      eraCentre: 2012,
    });
    expect(ranked.map((r) => r.id)).toEqual([1, 2]);
    expect(ranked[0].score).toBeCloseTo(0.4, 10);
    expect(ranked[1].score).toBeCloseTo(0.131333, 6);
  });
});

describe('a constant axis is dropped and its weight redistributed', () => {
  test('a source every candidate shares stops taking a share of the taste half', () => {
    // Three candidates with a genre spread, and a `source` all three match — the shape every
    // account starts in, since with no `liked` series every tag in the profile is exactly 1.0 and
    // `source` is a one-element axis, so a shared source scores 1.0 for everybody.
    //   genre  raw 2 / 1 / 0.4 -> normalized 1 / 0.5 / 0.2
    //   source raw 2 / 2 / 2   -> normalized 1 / 1   / 1     <- constant
    //
    // BEFORE the rule, participating weight was 0.55 + 0.15 = 0.70 and the flat axis kept its
    // share, contributing the same 0.214286 to all three — so genre decided only 78.6% of the
    // taste half:
    //   c1 = 0.4 x ((0.55/0.70)(1)   + 0.214286) = 0.4 x 1.0      = 0.4
    //   c2 = 0.4 x ((0.55/0.70)(0.5) + 0.214286) = 0.4 x 0.607143 = 0.242857
    //   c3 = 0.4 x ((0.55/0.70)(0.2) + 0.214286) = 0.4 x 0.371429 = 0.148571
    // AFTER, genre is the only axis and takes the whole taste half:
    //   c1 = 0.4 x 1.0 = 0.4     c2 = 0.4 x 0.5 = 0.2     c3 = 0.4 x 0.2 = 0.08
    // The order does not move — it could not, the dropped axis being constant — but the *spread*
    // widens, which is the entire point: the axis that says nothing stops muting the one that does.
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], source: 'manga' },
      { id: 2, genres: ['Romance'], relatedIds: [], source: 'manga' },
      { id: 3, genres: ['Mystery'], relatedIds: [], source: 'manga' },
    ];
    const ranked = rankCandidates(candidates, noTally, genreAffinity, {
      sources: new Map([['manga', 2]]),
    });
    expect(ranked.map((r) => r.id)).toEqual([1, 2, 3]);
    expect(ranked[0].score).toBeCloseTo(0.4, 10);
    expect(ranked[1].score).toBeCloseTo(0.2, 10);
    expect(ranked[2].score).toBeCloseTo(0.08, 10);

    // And the proof that it is the *flat axis* being dropped rather than the source profile being
    // ignored: the same candidates with no source profile at all score identically.
    expect(ranked).toEqual(rankCandidates(candidates, noTally, genreAffinity));
  });

  test('an all-zero axis is dropped, with no negative number anywhere in the fixture', () => {
    // The case `normalize`'s comment said was unreachable off the genre side. The user's studio
    // profile is non-empty and both candidates carry a studio, so both halves of the old "has
    // data" test pass — and the intersection is empty, so every studio score is 0. `normalize`'s
    // `max === 0` branch then maps them all to 0: "a flat zero", the thing the redistribution was
    // built to avoid, reached with every profile value strictly positive.
    //   genre  raw 2 / 1 -> normalized 1 / 0.5
    //   studio raw 0 / 0 -> normalized 0 / 0     <- constant, via max === 0
    // BEFORE: weight 0.55 + 0.20 = 0.75, and the zero axis contributed 0 to both:
    //   c1 = 0.4 x (0.55/0.75)       = 0.4 x 0.733333 = 0.293333
    //   c2 = 0.4 x (0.55/0.75)(0.5)  = 0.4 x 0.366667 = 0.146667
    // AFTER: genre alone -> c1 = 0.4, c2 = 0.2. Both candidates gain, which is the redistribution
    // working rather than a reordering.
    const studios = new Map([
      ['Madhouse', 2],
      ['Bones', 2],
    ]);
    for (const value of studios.values()) expect(value).toBeGreaterThan(0);
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], studios: ['Ufotable'] },
      { id: 2, genres: ['Romance'], relatedIds: [], studios: ['Trigger'] },
    ];
    const ranked = rankCandidates(candidates, noTally, genreAffinity, { studios });
    expect(ranked[0].score).toBeCloseTo(0.4, 10);
    expect(ranked[1].score).toBeCloseTo(0.2, 10);
  });

  test('every axis flat: the MAL tally decides the whole ranking', () => {
    // Identical genres and no other axis, so the one axis there is scores 1.0 for both and is
    // dropped — `axisWeightTotal` is 0 and the branch that already existed for "a library with no
    // profile yet" carries this too.
    //   normalized MAL: 10/10 = 1, 5/10 = 0.5
    //   c1 = 0.6(1)   + 0.4(0) = 0.6
    //   c2 = 0.6(0.5) + 0.4(0) = 0.3
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [] },
      { id: 2, genres: ['Action'], relatedIds: [] },
    ];
    const ranked = rankCandidates(
      candidates,
      new Map([
        [1, 10],
        [2, 5],
      ]),
      new Map([['Action', 1]]),
    );
    expect(ranked.map((r) => r.id)).toEqual([1, 2]);
    expect(ranked[0].score).toBeCloseTo(0.6, 10);
    expect(ranked[1].score).toBeCloseTo(0.3, 10);
  });

  test('a single-candidate pool makes every axis flat, and that is harmless', () => {
    // A stated consequence rather than a surprise (prd/31 Constraints): with one candidate every
    // axis has exactly one score, so all four are constant and all four drop. There is no ordering
    // to get wrong, and the MAL tally alone gives 0.6(1) = 0.6 — not the 1.0 a candidate topping
    // every axis would have scored before.
    const ranked = rankCandidates(
      [{ id: 1, genres: ['Action'], relatedIds: [], studios: ['Madhouse'], source: 'manga', startYear: 2012 }],
      new Map([[1, 10]]),
      genreAffinity,
      { studios: new Map([['Madhouse', 2]]), sources: new Map([['manga', 2]]), eraCentre: 2012 },
    );
    expect(ranked).toHaveLength(1);
    expect(ranked[0].score).toBeCloseTo(0.6, 10);
  });
});

describe('the predicate must not drop an axis that does discriminate', () => {
  test('an axis where one candidate has no tags is kept, and still separates them', () => {
    // The false positive the rule must not produce. c2 has no studio credited, so it scores 0 while
    // c1 scores 1 — that axis is *not* constant and must survive, because "we know nothing about
    // this one" is still information about the other one.
    //   genre  raw 2 / 1 -> normalized 1 / 0.5
    //   studio raw 2 / 0 -> normalized 1 / 0
    //   c1 = 0.4 x (0.55 + 0.20)/0.75      = 0.4 x 1.0      = 0.4
    //   c2 = 0.4 x (0.55 x 0.5)/0.75       = 0.4 x 0.366667 = 0.146667
    const candidates: RecommendationCandidate[] = [
      { id: 1, genres: ['Action'], relatedIds: [], studios: ['Madhouse'] },
      { id: 2, genres: ['Romance'], relatedIds: [] },
    ];
    const ranked = rankCandidates(candidates, noTally, genreAffinity, {
      studios: new Map([['Madhouse', 2]]),
    });
    expect(ranked[0].score).toBeCloseTo(0.4, 10);
    expect(ranked[1].score).toBeCloseTo(0.146667, 6);
    // Dropping the studio axis instead would give c2 the full genre share, 0.4 x 0.5 = 0.2. That
    // it does not is the whole assertion: the axis is kept.
    expect(ranked[1].score).not.toBeCloseTo(0.2, 3);
  });

  test('an axis that discriminates by a little is kept — the rule takes no tolerance', () => {
    // Why the comparison is exact equality and not a near-equality. The flat cases all arise from
    // identical arithmetic on identical inputs — every score is 1/1, n/n or 0 — so there is no
    // float error to absorb, and a tolerance would buy nothing while risking this: an axis that
    // really does separate two candidates, by 0.02, being thrown away.
    //   genre raw 2 / 1.96 -> normalized 1 / 0.98, and genre is the only axis
    //   c1 = 0.4 x 1    = 0.4        c2 = 0.4 x 0.98 = 0.392
    const narrow = new Map([
      ['Action', 2],
      ['Romance', 1.96],
    ]);
    const ranked = rankCandidates(
      [
        { id: 1, genres: ['Action'], relatedIds: [] },
        { id: 2, genres: ['Romance'], relatedIds: [] },
      ],
      noTally,
      narrow,
    );
    expect(ranked.map((r) => r.id)).toEqual([1, 2]);
    expect(ranked[0].score).toBeCloseTo(0.4, 10);
    expect(ranked[1].score).toBeCloseTo(0.392, 10);
  });

  test('raw scores that differ but all normalize to zero are still flat — hence testing AFTER', () => {
    // Why the rule runs after `normalize` rather than before. Here the genre scores differ in the
    // raw — -1 against -0.5, a user whose dropped series condemn the whole pool — but the max is
    // not positive, so `normalize`'s `max === 0` branch maps both to 0. The axis is constant where
    // it is used even though it was not constant where it was computed, so a predicate placed
    // before `normalize` would keep it and let it take 0.55 of the taste half to say nothing.
    //   genre  raw -1 / -0.5 -> normalized 0 / 0   <- constant, dropped
    //   studio raw  2 /  0   -> normalized 1 / 0   <- kept, and it is the only axis left
    //   normalized MAL: 10/10 = 1, 5/10 = 0.5
    //   c1 = 0.6(1)   + 0.4(1) = 1.0
    //   c2 = 0.6(0.5) + 0.4(0) = 0.3
    // Keeping the genre axis instead would give c1 0.6 + 0.4 x (0.20/0.75) = 0.706667, so the two
    // placements are distinguishable — which is what makes this a test rather than a remark.
    const condemning = new Map([
      ['Action', -1],
      ['Romance', -0.5],
    ]);
    const ranked = rankCandidates(
      [
        { id: 1, genres: ['Action'], relatedIds: [], studios: ['Madhouse'] },
        { id: 2, genres: ['Romance'], relatedIds: [], studios: ['Bones'] },
      ],
      new Map([
        [1, 10],
        [2, 5],
      ]),
      condemning,
      { studios: new Map([['Madhouse', 2]]) },
    );
    expect(ranked[0].score).toBeCloseTo(1.0, 10);
    expect(ranked[1].score).toBeCloseTo(0.3, 10);
  });
});

describe('what the positive half of a tag profile measures', () => {
  test('with no liked series every met tag is exactly 1.0', () => {
    // `liked` is written from one place only — the heart on Series Detail's hero — nothing prompts
    // for it, and `mal-import` never sets it, so this is where every account starts and stays.
    // Each tag's value is its accumulated weight over the number of carrying series, and with every
    // series at DEFAULT_WEIGHT = 1 that is n/n:
    //   Action  1+1+1 = 3 over 3 carrying series -> 1
    //   Comedy  1     = 1 over 1                 -> 1
    //   Romance 1     = 1 over 1                 -> 1
    const affinity = buildGenreAffinity([
      { liked: false, entries: [], genres: ['Action', 'Comedy'] },
      { liked: false, entries: [], genres: ['Action'] },
      { liked: false, entries: [], genres: ['Action', 'Romance'] },
    ]);
    expect(affinity.get('Action')).toBeCloseTo(1, 10);
    expect(affinity.get('Comedy')).toBeCloseTo(1, 10);
    expect(affinity.get('Romance')).toBeCloseTo(1, 10);
    // Frequency is cancelled, not corrected for: Action appears three times as often as Comedy and
    // scores the same. That is the "says presence, not preference" the plan is named for.
    expect(affinity.get('Action')).toEqual(affinity.get('Comedy'));
  });

  test('so a candidate score becomes the fraction of its tags the library has met', () => {
    // The consequence, and the thing to understand before changing this half: `scoreTagOverlap` is
    // the *mean* over the candidate's tags, so against an all-1.0 profile it reads as "how much of
    // this show is familiar" rather than "how much of it do you like".
    const flat = new Map([
      ['Action', 1],
      ['Comedy', 1],
    ]);
    expect(scoreTagOverlap(['Action', 'Comedy'], flat)).toBeCloseTo(1, 10); // 2/2
    expect(scoreTagOverlap(['Action', 'Mystery'], flat)).toBeCloseTo(0.5, 10); // 1/2
    expect(scoreTagOverlap(['Mystery'], flat)).toBeCloseTo(0, 10); // 0/1
  });

  test('per-tag sensitivity is 1/n, so a one-element axis is binary', () => {
    // Which is why `source` goes flat first and `studio` second. A single-value axis can only ever
    // answer 1 or 0, and a two-studio co-production lands halfway.
    const studios = new Map([['Madhouse', 1]]);
    expect(scoreTagOverlap(['Madhouse'], studios)).toBeCloseTo(1, 10);
    expect(scoreTagOverlap(['Madhouse', 'Unknown'], studios)).toBeCloseTo(0.5, 10);
    expect(scoreTagOverlap(['manga'], new Map([['manga', 1]]))).toBeCloseTo(1, 10);
    expect(scoreTagOverlap(['original'], new Map([['manga', 1]]))).toBeCloseTo(0, 10);
  });

  test('and the flattening must NOT be fixed by lowering the positive half', () => {
    // `positive >= 1` for any watched tag is step 1 of DROPPED_GENRE_WEIGHT's proof, which is what
    // guarantees a drop can neutralise a tag but never invert it. The bound itself is pinned in
    // `recommendations.test.ts` — "a tag with any watched series is never driven negative at the
    // default weight" (99 drops against one watched series still leaves 0.01) and "the ceiling
    // survives". This assertion is the *other* end of the same proof, stated beside the flattening
    // so the two are read together: whatever shape the library is, the positive half is at least 1,
    // and a plan that lowers it owes a re-derivation of that weight.
    const shapes = [
      [{ liked: false, entries: [], genres: ['A'] }],
      [{ liked: true, entries: [], genres: ['A'] }],
      [
        { liked: false, entries: [], genres: ['A'] },
        { liked: false, entries: [], genres: ['A'] },
      ],
      [
        { liked: true, entries: [], genres: ['A'] },
        { liked: false, entries: [], genres: ['A'] },
      ],
    ];
    for (const sources of shapes) {
      expect(buildGenreAffinity(sources).get('A')!).toBeGreaterThanOrEqual(1);
    }
    // The mean of weights each >= DEFAULT_WEIGHT cannot fall below it, and LIKED_WEIGHT = 3 only
    // raises it: the liked-only library reads 3, the mixed pair 2.
    expect(buildGenreAffinity(shapes[1]).get('A')).toBeCloseTo(3, 10);
    expect(buildGenreAffinity(shapes[3]).get('A')).toBeCloseTo(2, 10);
  });
});
