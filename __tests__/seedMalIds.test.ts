// plan 37 / prd/21 Q3 — which of a source series' MAL ids seed its recommendation pool.
//
// **Every expected value here is derived from the rule as the PRD states it**, not from what
// `seedMalIds` returns: the rule is "the root always, plus every entry resolved as WATCHED, root
// first, entry order after, de-duplicated". Each case below names which clause it is about, so a
// future change to the rule fails the case that owns it rather than all six at once.
//
// The two cases that decide the whole question are `wont-watch root` and `nothing watched`: both
// are libraries where the PRD's *own* recommendation ("WATCHED entries only") would return fewer
// ids than the app seeds today, which success criterion 5 forbids. They are the reason the root is
// unconditional, so they are written as tests rather than left in a comment.
import { seedMalIds } from '@/domain/recommendations';
import type { WatchState } from '@/domain/types';

/** One entry, named by what the rule cares about: its id and whether it is WATCHED. */
const entry = (malId: number, watchState: WatchState) => ({ malId, watchState });

describe('seedMalIds', () => {
  it('a one-entry series seeds its root and nothing else', () => {
    // The majority case and the regression risk prd/21 names: identical to today, which is a
    // single `recs:` call on the root.
    expect(seedMalIds({ rootMalId: 100, entries: [entry(100, 'UNWATCHED')] })).toEqual([100]);
  });

  it('adds every WATCHED non-root entry, in entry order, after the root', () => {
    // Root 100 plus 102 and 104 watched; 103 is unwatched and 105 is skipped, so neither seeds.
    // Expected by the rule: [100, 102, 104] — root first, then the two watched ones in the order
    // they appear, which is the order the entries were given.
    expect(
      seedMalIds({
        rootMalId: 100,
        entries: [
          entry(100, 'WATCHED'),
          entry(102, 'WATCHED'),
          entry(103, 'UNWATCHED'),
          entry(104, 'WATCHED'),
          entry(105, 'WONT_WATCH'),
        ],
      }),
    ).toEqual([100, 102, 104]);
  });

  it('keeps the root when the root itself is WONT_WATCH', () => {
    // A skipped season 1 with a watched season 2. `isResolved` is `!== 'UNWATCHED'`, so this
    // series is WATCHED_PARTIAL and IS a recommendation source today, seeding id 200. A rule of
    // "WATCHED entries only" would return [201] and lose a seed the app has today.
    expect(
      seedMalIds({
        rootMalId: 200,
        entries: [entry(200, 'WONT_WATCH'), entry(201, 'WATCHED')],
      }),
    ).toEqual([200, 201]);
  });

  it('keeps the root when nothing at all is watched', () => {
    // A "Track marks" series with zero marks derives WATCHED_PARTIAL and is a source today. Under
    // "WATCHED entries only" it would seed nothing and drop out of the pool entirely; the rule
    // returns the root alone, which is exactly what the app fetches for it today.
    expect(
      seedMalIds({
        rootMalId: 300,
        entries: [entry(300, 'UNWATCHED'), entry(301, 'UNWATCHED'), entry(302, 'UNWATCHED')],
      }),
    ).toEqual([300]);
  });

  it('never repeats the root, however it appears among the entries', () => {
    // The root is commonly also an entry. Counting one id twice would double it in a pool and, in
    // step 3, double its vote — the multiple-vote problem prd/21 finding 1 exists to prevent.
    expect(
      seedMalIds({
        rootMalId: 400,
        entries: [entry(400, 'WATCHED'), entry(401, 'WATCHED'), entry(400, 'WATCHED')],
      }),
    ).toEqual([400, 401]);
  });

  it('de-duplicates a repeated non-root entry id', () => {
    // Defensive against a grouping that lists one malId twice: two seeds of one id would be two
    // identical `recs:` calls and a doubled contribution. Expected [500, 501], not [500, 501, 501].
    expect(
      seedMalIds({
        rootMalId: 500,
        entries: [entry(501, 'WATCHED'), entry(501, 'WATCHED')],
      }),
    ).toEqual([500, 501]);
  });

  it('is a superset of today behaviour for every series', () => {
    // The property criterion 5 rests on, stated once over the five shapes above: whatever the
    // entries say, the first id out is the root — so the union can only ever add to the pool.
    const shapes = [
      { rootMalId: 1, entries: [] },
      { rootMalId: 2, entries: [entry(2, 'UNWATCHED')] },
      { rootMalId: 3, entries: [entry(3, 'WONT_WATCH'), entry(4, 'WATCHED')] },
      { rootMalId: 5, entries: [entry(6, 'UNWATCHED'), entry(7, 'UNWATCHED')] },
      { rootMalId: 8, entries: [entry(8, 'WATCHED'), entry(9, 'WATCHED')] },
    ];
    for (const shape of shapes) {
      expect(seedMalIds(shape)[0]).toBe(shape.rootMalId);
    }
  });
});
