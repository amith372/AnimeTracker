// What "watched everything" means, pinned. The review surface
// (prd/5-reconcile-at-scale.md §8 step 4) is the first of four places the same bulk action was
// asked for (build_plan.md plan 14 — the Add dialog and the drop dialog want it next), so the rule
// lives in one tested function rather than being re-decided per screen.
//
// Every figure below is counted off the fixture's own entry list, not read back from the
// implementation: each case states how many entries it holds in which state, and the expectation
// is that arithmetic.
import { entriesToMarkWatched } from '@/domain/series';
import type { EntryKind, WatchState } from '@/domain/types';

/** One entry, reduced to the id a caller writes and the state the rule turns on. */
function entry(id: string, kind: EntryKind, watchState: WatchState) {
  return { id, kind, watchState };
}

describe('entriesToMarkWatched', () => {
  test('flips the unwatched seasons and leaves the watched one alone', () => {
    // 3 seasons, season 1 already watched: 2 left to flip, and their ids are s2 and s3.
    const entries = [
      entry('s1', 'TV_SEASON', 'WATCHED'),
      entry('s2', 'TV_SEASON', 'UNWATCHED'),
      entry('s3', 'TV_SEASON', 'UNWATCHED'),
    ];
    expect(entriesToMarkWatched(entries).map((e) => e.id)).toEqual(['s2', 's3']);
  });

  test('includes movies, because the dual count is load-bearing everywhere else', () => {
    // 2 unwatched seasons + 1 unwatched movie = 3 to flip. Dropping the film would leave the
    // series reading "Watched 2/2 seasons, 0/1 movies" — still partial — after the action that
    // was offered as finishing it.
    const entries = [
      entry('s1', 'TV_SEASON', 'UNWATCHED'),
      entry('s2', 'TV_SEASON', 'UNWATCHED'),
      entry('m1', 'MOVIE', 'UNWATCHED'),
    ];
    expect(entriesToMarkWatched(entries).map((e) => e.id)).toEqual(['s1', 's2', 'm1']);
  });

  test("never touches a won't-watch mark", () => {
    // 4 entries: 1 watched, 2 skipped, 1 unwatched. Only the unwatched one is returned, so the
    // two deliberate skips survive an action that claims to mark everything.
    const entries = [
      entry('s1', 'TV_SEASON', 'WATCHED'),
      entry('s2', 'TV_SEASON', 'WONT_WATCH'),
      entry('s3', 'TV_SEASON', 'UNWATCHED'),
      entry('m1', 'MOVIE', 'WONT_WATCH'),
    ];
    expect(entriesToMarkWatched(entries).map((e) => e.id)).toEqual(['s3']);
  });

  test('a series with nothing outstanding yields nothing to write', () => {
    // 2 watched + 1 skipped, so every entry is already resolved: 0 to flip. This is what lets a
    // caller skip the round trip entirely rather than sending an update that changes no row.
    const entries = [
      entry('s1', 'TV_SEASON', 'WATCHED'),
      entry('s2', 'TV_SEASON', 'WATCHED'),
      entry('m1', 'MOVIE', 'WONT_WATCH'),
    ];
    expect(entriesToMarkWatched(entries)).toEqual([]);
  });

  test('an empty entry list yields nothing', () => {
    expect(entriesToMarkWatched([])).toEqual([]);
  });

  test("hands back the caller's own objects, not copies", () => {
    // The caller reads an id and a MAL id off these to build its write (and to expand arc keys),
    // so a projection would cost it the rest of the entry.
    const unwatched = entry('s1', 'TV_SEASON', 'UNWATCHED');
    expect(entriesToMarkWatched([unwatched])[0]).toBe(unwatched);
  });
});
