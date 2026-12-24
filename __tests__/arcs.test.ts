import { ARC_REGISTRY, ONE_PIECE_ARCS, ONE_PIECE_MAL_ID, arcsForMalId } from '@/domain/arcs';
import { allArcsWatched } from '@/domain/series';

// Plan 42 step 3 (prd/28 criterion 2): the three structural invariants are asserted over EVERY show
// in ARC_REGISTRY rather than over the ONE_PIECE_ARCS literal by name, which is how all three were
// written before. The old form would have passed in full for a second show shipped with a duplicate
// key or an overlapping range, because nothing in the suite ever looked at that show — "nothing in
// the suite needs a touch, and that is the problem" is prd/28's own finding, and this is its fix.
// Figures derived on paper from src/domain/arcs.ts rather than read off a run: 1 registered show,
// 12 arcs in its list.
//
// ONE MUTANT PROVABLY SURVIVES THIS FILE, and it is recorded rather than papered over: reverting
// arcsForMalId's body to `malId === ONE_PIECE_MAL_ID ? ONE_PIECE_ARCS : undefined` while leaving
// ARC_REGISTRY in place passes all of it. With a one-entry registry the two forms are
// indistinguishable by any observation, so no test can kill it — what it would really cost is a
// SECOND show that the invariants below validate and the lookup never serves. 'is reachable
// through arcsForMalId' is the guard for that, and it is vacuous today by exactly the same
// argument: it goes red the moment a second row is added to the map, which is when the hazard
// becomes real. Four other mutants were run and all four are caught — a second show with a
// duplicate key and an overlapping range (both counts, separately), a second show with an empty
// list, an empty registry, and One Piece losing an arc.
describe('the arc registry', () => {
  // This assertion also keeps the suite from going vacuous. Every invariant below is registered by
  // a loop over the map, so an empty ARC_REGISTRY would register no tests at all and this file
  // would pass green having asserted nothing — the size check is what makes that case red instead.
  test('holds exactly the shows this app arc-tracks', () => {
    expect(ARC_REGISTRY.size).toBe(1);
    expect(Array.from(ARC_REGISTRY.keys())).toEqual([ONE_PIECE_MAL_ID]);
    expect(ARC_REGISTRY.get(ONE_PIECE_MAL_ID)).toHaveLength(12);
  });

  // The loop is the whole of the step: it grows with the map, where an assertion that names a
  // literal does not. Each show gets its own named describe, so a failure says which one broke.
  for (const [malId, arcs] of Array.from(ARC_REGISTRY)) {
    describe(`malId ${malId}`, () => {
      test('has a non-empty arc list', () => {
        expect(arcs.length).toBeGreaterThan(0);
      });

      test('has its arcs in ascending, non-overlapping episode order', () => {
        for (let i = 1; i < arcs.length; i++) {
          expect(arcs[i].episodeStart).toBeGreaterThan(arcs[i - 1].episodeStart);
          expect(arcs[i].episodeStart).toBeGreaterThan(arcs[i - 1].episodeEnd - 1);
        }
      });

      test('has a unique key for every arc', () => {
        const keys = arcs.map((a) => a.key);
        expect(new Set(keys).size).toBe(keys.length);
      });

      test('is reachable through arcsForMalId', () => {
        expect(arcsForMalId(malId)).toBe(arcs);
      });
    });
  }
});

// The lookup itself, unchanged by step 3: the identity assertion is what pins that arcsForMalId
// still hands back the registry's own array rather than a copy, which seriesMapping.ts and
// app/series/[id].tsx both rely on.
test('arcsForMalId returns the full One Piece arc list', () => {
  const arcs = arcsForMalId(ONE_PIECE_MAL_ID);
  expect(arcs).toBe(ONE_PIECE_ARCS);
  expect(arcs?.length).toBeGreaterThan(0);
});

test('arcsForMalId returns undefined for any other malId', () => {
  expect(arcsForMalId(1)).toBeUndefined();
  expect(arcsForMalId(5114)).toBeUndefined();
});

describe('allArcsWatched', () => {
  const arcs = ONE_PIECE_ARCS.slice(0, 3);
  const keys = arcs.map((a) => a.key);

  test('null or empty watchedArcKeys is false', () => {
    expect(allArcsWatched(arcs, null)).toBe(false);
    expect(allArcsWatched(arcs, [])).toBe(false);
  });

  test('a partial set is false', () => {
    expect(allArcsWatched(arcs, [keys[0]])).toBe(false);
  });

  test('the exact full set, in any order, is true', () => {
    expect(allArcsWatched(arcs, [...keys].reverse())).toBe(true);
  });

  test('the full set plus an unrelated stale key is still true', () => {
    expect(allArcsWatched(arcs, [...keys, 'some_removed_arc'])).toBe(true);
  });
});
