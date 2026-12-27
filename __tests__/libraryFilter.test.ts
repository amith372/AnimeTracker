import { countByStatus, filterLibrary, type FilterableSeries } from '@/domain/libraryFilter';
import type { EntryStatusInput } from '@/domain/seriesStatus';

// The Library's chip row, search box and count lens, extracted from app/(tabs)/index.tsx by plan 97
// step 2 (`prd/97` q3 (a)). Until the move these were two `useMemo` bodies inside a 680-code-line
// component and the only way to exercise them was a device walk.
//
// **Every expected figure below is derived on paper from the fixtures, never read off what the
// implementation returned** (`CLAUDE.md`). Each row's stored `status` is written as a literal with
// its derivation stated beside it, rather than computed by calling `deriveSeriesStatus` — a fixture
// built by the function under test's own neighbour records whatever that neighbour produced, and
// `__tests__/seriesStatus.test.ts` is where that derivation is held to account.

/** A season or film, at the only three fields the filter's re-derivation reads. */
function tv(orderIndex: number, watchState: EntryStatusInput['watchState']): EntryStatusInput {
  return { kind: 'TV_SEASON', orderIndex, watchState };
}
function film(orderIndex: number, watchState: EntryStatusInput['watchState']): EntryStatusInput {
  return { kind: 'MOVIE', orderIndex, watchState };
}

// Five rows, covering the four things that can happen to one: it survives untouched, it is dropped
// by the chip or the query, it is RE-DERIVED and dropped by the lens, or it is held by a manual
// status the lens cannot touch.

// Seasons 1-2 watched of 3, one film of two watched. Paper: the season streak is the leading run
// from season 1, so 2/3; films are a plain tally, so 1/2; not everything is resolved, so partial.
const demonSlayer: FilterableSeries & { id: string } = {
  id: 'ds',
  title: 'Demon Slayer',
  manualStatus: 'NONE',
  status: { kind: 'WATCHED_PARTIAL', watchedSeasons: 2, totalSeasons: 3, watchedMovies: 1, totalMovies: 2 },
  entries: [tv(0, 'WATCHED'), tv(1, 'WATCHED'), tv(2, 'UNWATCHED'), film(0, 'WATCHED'), film(1, 'UNWATCHED')],
};

// **The row the lens exists for.** Both seasons watched, the film not. Paper: 2/2 seasons and 0/1
// films, partial overall — but under "Seasons only" the film is not in the list at all, every
// remaining entry is resolved, and the status becomes WATCHED. So it leaves the Watched X/Y tab.
const frieren: FilterableSeries & { id: string } = {
  id: 'fr',
  title: 'Frieren',
  manualStatus: 'NONE',
  status: { kind: 'WATCHED_PARTIAL', watchedSeasons: 2, totalSeasons: 2, watchedMovies: 0, totalMovies: 1 },
  entries: [tv(0, 'WATCHED'), tv(1, 'WATCHED'), film(0, 'UNWATCHED')],
};

// A manual override over an unwatched season. Paper: manual status wins outright, so DROPPED, and
// it wins under a narrowed lens too — deriveScopedSeriesStatus checks it before it counts anything.
const bleach: FilterableSeries & { id: string } = {
  id: 'bl',
  title: 'Bleach',
  manualStatus: 'DROPPED',
  status: { kind: 'DROPPED' },
  entries: [tv(0, 'UNWATCHED')],
};

// One season the user has decided not to watch. Paper: WONT_WATCH is resolved, so everything is
// resolved, so WATCHED — the whole reason that state exists.
const monster: FilterableSeries & { id: string } = {
  id: 'mo',
  title: 'Monster',
  manualStatus: 'NONE',
  status: { kind: 'WATCHED' },
  entries: [tv(0, 'WONT_WATCH')],
};

const planned: FilterableSeries & { id: string } = {
  id: 'pl',
  title: 'Vinland Saga',
  manualStatus: 'PLAN',
  status: { kind: 'PLAN' },
  entries: [tv(0, 'UNWATCHED')],
};

const library = [demonSlayer, frieren, bleach, monster, planned];
const unfiltered = { statusFilter: 'ALL', searchQuery: '', scope: 'ALL' } as const;

describe('filterLibrary', () => {
  test('returns every row, in order and untouched, with nothing filtering', () => {
    const out = filterLibrary(library, unfiltered);
    expect(out.map((s) => s.id)).toEqual(['ds', 'fr', 'bl', 'mo', 'pl']);
    // The same objects, not copies: under scope ALL nothing is re-derived, so a row's stored status
    // and every field the caller's own type carries beyond FilterableSeries reach the list intact.
    expect(out[0]).toBe(demonSlayer);
    expect(out[4]).toBe(planned);
  });

  test('is a new array, so a caller cannot sort the library in place', () => {
    expect(filterLibrary(library, unfiltered)).not.toBe(library);
  });

  test('the chip keeps only rows whose STORED status matches it', () => {
    // Paper: of the five, exactly two are WATCHED_PARTIAL (Demon Slayer, Frieren) and one each is
    // DROPPED, WATCHED and PLAN.
    expect(filterLibrary(library, { ...unfiltered, statusFilter: 'WATCHED_PARTIAL' }).map((s) => s.id)).toEqual([
      'ds',
      'fr',
    ]);
    expect(filterLibrary(library, { ...unfiltered, statusFilter: 'WATCHED' }).map((s) => s.id)).toEqual(['mo']);
    expect(filterLibrary(library, { ...unfiltered, statusFilter: 'DROPPED' }).map((s) => s.id)).toEqual(['bl']);
    // A status no row holds empties the list rather than falling back to everything.
    expect(filterLibrary(library, { ...unfiltered, statusFilter: 'WATCHED_FORGOT' })).toEqual([]);
  });

  test('the query matches a title substring, trimmed and case-insensitively', () => {
    // '  SLAYER  ' -> 'slayer', which is in 'demon slayer' and in no other title here.
    expect(filterLibrary(library, { ...unfiltered, searchQuery: '  SLAYER  ' }).map((s) => s.id)).toEqual(['ds']);
    // A substring, not a prefix: 'eren' is inside 'frieren'.
    expect(filterLibrary(library, { ...unfiltered, searchQuery: 'eren' }).map((s) => s.id)).toEqual(['fr']);
    // Whitespace alone is not a query at all -- it trims to '' and must not empty the library.
    expect(filterLibrary(library, { ...unfiltered, searchQuery: '   ' })).toHaveLength(5);
    expect(filterLibrary(library, { ...unfiltered, searchQuery: 'nothing by this name' })).toEqual([]);
  });

  test('the chip and the query compose, both having to pass', () => {
    // Paper: 'e' is in four of the five titles -- Demon Slayer, Frieren, Bleach, Monster -- and NOT
    // in 'Vinland Saga', so the query alone keeps four; the chip then narrows a two-row result to
    // the one the query also matches.
    expect(filterLibrary(library, { ...unfiltered, searchQuery: 'e' }).map((s) => s.id)).toEqual([
      'ds',
      'fr',
      'bl',
      'mo',
    ]);
    expect(
      filterLibrary(library, { statusFilter: 'WATCHED_PARTIAL', searchQuery: 'FRIEREN', scope: 'ALL' }).map(
        (s) => s.id,
      ),
    ).toEqual(['fr']);
  });

  describe('the count lens', () => {
    test('drops a row that is no longer partial through it, and keeps the one that is', () => {
      // Paper, under SEASONS: Demon Slayer counts 2 of 3 seasons with the films ignored, so it is
      // still partial and stays; Frieren counts 2 of 2 with its unwatched film ignored, so every
      // remaining entry is resolved and it reads WATCHED and leaves. Bleach is held at DROPPED by
      // its manual status, which is not WATCHED_PARTIAL, so it leaves too.
      const out = filterLibrary(library, { ...unfiltered, scope: 'SEASONS' });
      expect(out.map((s) => s.id)).toEqual(['ds']);
      expect(out[0].status).toEqual({
        kind: 'WATCHED_PARTIAL',
        watchedSeasons: 2,
        totalSeasons: 3,
        watchedMovies: 0,
        totalMovies: 0,
      });
    });

    test('counts the other half under MOVIES, and keeps a row the seasons lens would have dropped', () => {
      // Paper, under MOVIES: Demon Slayer is 1 of 2 films; Frieren is 0 of 1 and so is partial here
      // where it was WATCHED under SEASONS -- the two lenses are independent, which is the whole
      // reason the status carries two counts.
      const out = filterLibrary(library, { ...unfiltered, scope: 'MOVIES' });
      expect(out.map((s) => s.id)).toEqual(['ds', 'fr']);
      expect(out[1].status).toEqual({
        kind: 'WATCHED_PARTIAL',
        watchedSeasons: 0,
        totalSeasons: 0,
        watchedMovies: 0,
        totalMovies: 1,
      });
    });

    test('replaces the status on a copy and leaves the caller its row', () => {
      const out = filterLibrary(library, { ...unfiltered, scope: 'SEASONS' });
      expect(out[0]).not.toBe(demonSlayer);
      // The fixture still reads what it was written as: nothing is written anywhere, which is what
      // makes the lens a view and makes switching back to ALL restore every label.
      expect(demonSlayer.status).toEqual({
        kind: 'WATCHED_PARTIAL',
        watchedSeasons: 2,
        totalSeasons: 3,
        watchedMovies: 1,
        totalMovies: 2,
      });
      expect(filterLibrary(library, unfiltered)[0].status).toBe(demonSlayer.status);
    });

    test('runs after the chip and the query, over what they left', () => {
      // Paper: the query keeps Frieren alone, and the SEASONS lens then re-derives it to WATCHED and
      // drops it -- so a lens can empty a list the query had filled.
      expect(filterLibrary(library, { statusFilter: 'ALL', searchQuery: 'frieren', scope: 'SEASONS' })).toEqual([]);
    });
  });

  test('an empty library filters to an empty list under every setting', () => {
    expect(filterLibrary([], unfiltered)).toEqual([]);
    expect(filterLibrary([], { statusFilter: 'WATCHED_PARTIAL', searchQuery: 'x', scope: 'MOVIES' })).toEqual([]);
  });
});

describe('countByStatus', () => {
  test('counts the whole library by stored status, with ALL as the length', () => {
    // Paper, over the five fixtures: ALL 5, WATCHED_PARTIAL 2 (Demon Slayer, Frieren), DROPPED 1,
    // WATCHED 1, PLAN 1. The five status counts sum to ALL, which they must while every row has
    // exactly one status.
    const counts = countByStatus(library);
    expect(counts).toEqual({ ALL: 5, WATCHED_PARTIAL: 2, DROPPED: 1, WATCHED: 1, PLAN: 1 });
    expect((counts.WATCHED_PARTIAL ?? 0) + (counts.DROPPED ?? 0) + (counts.WATCHED ?? 0) + (counts.PLAN ?? 0)).toBe(
      counts.ALL,
    );
  });

  test('leaves a status no row holds ABSENT rather than zero', () => {
    // The chip row reads `counts[kind] ?? 0`, so absent and 0 are one thing to it -- and seeding all
    // six would be a second list of the statuses to keep in step with the union.
    const counts = countByStatus(library);
    expect('CURRENTLY_WATCHING' in counts).toBe(false);
    expect('WATCHED_FORGOT' in counts).toBe(false);
    expect(counts.CURRENTLY_WATCHING ?? 0).toBe(0);
  });

  test('an empty library still answers ALL, so the chip is not blank', () => {
    expect(countByStatus([])).toEqual({ ALL: 0 });
  });

  test('counts what it is given, so the screen must hand it the whole library', () => {
    // Not a property of the function so much as the contract it is used under: handing it a filtered
    // list is how every chip comes to read 0 but the one that is pressed.
    const partialOnly = filterLibrary(library, { ...unfiltered, statusFilter: 'WATCHED_PARTIAL' });
    expect(countByStatus(partialOnly)).toEqual({ ALL: 2, WATCHED_PARTIAL: 2 });
  });
});
