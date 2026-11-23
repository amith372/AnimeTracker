// plan 38 step 2b — "any of these" vs "all of these".
//
// **Plan 38's PRD was deleted 2026-11-23**, its last checks (L and M) having cleared. The Q
// numbers, findings and criteria cited below resolve with
// `git show 5cb3e21:prd/22-genre-dialog.md`, its final revision.
//
// Every expected value below is derived on paper from the inputs, never read off what the
// implementation returned (CLAUDE.md's rule). Where that was hard — the three-genre AND cases —
// the membership is written out in the comment beside the case, so the derivation is checkable
// without re-running anything.
//
// Two kinds of test here, deliberately:
//   - the predicate and the label, as pure functions;
//   - a read of `recommend.tsx` itself for the answers plan 38 gave that are properties of the
//     *screen* rather than of a function: the mode applies to both tabs (Q4), both clears reset it
//     (Q6), and the badge never counts it (Q7). The same source-reading shape
//     __tests__/emptyStateCause.test.ts uses, and for the same reason.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  DEFAULT_GENRE_MATCH_MODE,
  genreFilterLabel,
  matchesSelectedGenres,
} from '../src/domain/genreFilter';
import { emptyListState } from '../src/domain/emptyReason';

describe('the default mode is the OR this filter has always been', () => {
  // plan 38 criterion 5: a library that never touches the toggle sees today's list.
  it('is ANY', () => {
    expect(DEFAULT_GENRE_MATCH_MODE).toBe('ANY');
  });
});

describe('an empty selection matches everything, in both modes', () => {
  // The short-circuit. Without it `ALL` would be vacuously true (every() over []) while `ANY`
  // matched nothing (some() over []), i.e. an empty screen the moment the user cleared a genre.
  it.each([['ANY' as const], ['ALL' as const]])('%s: a row with genres matches', (mode) => {
    expect(matchesSelectedGenres(['Action', 'Comedy'], [], mode)).toBe(true);
  });

  it.each([['ANY' as const], ['ALL' as const]])('%s: a row with no genres at all still matches', (mode) => {
    expect(matchesSelectedGenres([], [], mode)).toBe(true);
  });
});

describe('ANY is unchanged from the predicate it replaces', () => {
  // Selected: Action, Comedy. `genres.some(g => selected.includes(g))`.
  const selected = ['Action', 'Comedy'];

  it('matches a row carrying one of the two', () => {
    // ['Action'] — Action is selected.
    expect(matchesSelectedGenres(['Action'], selected, 'ANY')).toBe(true);
  });

  it('matches a row carrying the other, plus one nobody picked', () => {
    // ['Comedy', 'Drama'] — Comedy is selected; Drama is irrelevant.
    expect(matchesSelectedGenres(['Comedy', 'Drama'], selected, 'ANY')).toBe(true);
  });

  it('matches a row carrying both', () => {
    expect(matchesSelectedGenres(['Action', 'Comedy'], selected, 'ANY')).toBe(true);
  });

  it('rejects a row carrying neither', () => {
    expect(matchesSelectedGenres(['Drama'], selected, 'ANY')).toBe(false);
  });

  it('rejects a row with no genres at all', () => {
    expect(matchesSelectedGenres([], selected, 'ANY')).toBe(false);
  });
});

describe('ALL requires every selected genre to be present', () => {
  const two = ['Action', 'Comedy'];
  const three = ['Action', 'Comedy', 'Drama'];

  it('accepts a row carrying exactly the two', () => {
    expect(matchesSelectedGenres(['Action', 'Comedy'], two, 'ALL')).toBe(true);
  });

  it('accepts a row carrying the two plus extras', () => {
    // Extras are not grounds for rejection: `selected.every(s => genres.includes(s))` asks "are
    // all of my picks on this show", not "does this show have only my picks" — the reversed
    // reading would reject almost every show.
    expect(matchesSelectedGenres(['Drama', 'Action', 'Romance', 'Comedy'], two, 'ALL')).toBe(true);
  });

  it('rejects a row carrying only one of the two', () => {
    // ['Action'] — Comedy is missing.
    expect(matchesSelectedGenres(['Action'], two, 'ALL')).toBe(false);
  });

  it('rejects a row carrying neither', () => {
    expect(matchesSelectedGenres(['Drama'], two, 'ALL')).toBe(false);
  });

  it('rejects a row carrying two of three', () => {
    // Selected Action, Comedy, Drama; the row has Action and Comedy — Drama is missing.
    expect(matchesSelectedGenres(['Action', 'Comedy'], three, 'ALL')).toBe(false);
  });

  it('accepts a row carrying all three, in any order', () => {
    expect(matchesSelectedGenres(['Drama', 'Action', 'Comedy'], three, 'ALL')).toBe(true);
  });

  it('is not fooled by a repeated genre on the row', () => {
    // ['Action', 'Action'] holds one distinct genre; Comedy is still missing.
    expect(matchesSelectedGenres(['Action', 'Action'], two, 'ALL')).toBe(false);
  });
});

describe('with exactly one genre selected the two modes are the same predicate', () => {
  // plan 38 Q5's premise, and the reason the label claims no distinction at one genre. `some` and
  // `every` over a one-element selection ask the identical question.
  const selected = ['Action'];
  const rows: Array<[string[], boolean]> = [
    [[], false],
    [['Action'], true],
    [['Comedy'], false],
    [['Action', 'Comedy'], true],
  ];

  it.each(rows)('row %j → %s in both modes', (genres, expected) => {
    expect(matchesSelectedGenres(genres, selected, 'ANY')).toBe(expected);
    expect(matchesSelectedGenres(genres, selected, 'ALL')).toBe(expected);
  });
});

describe('the label carries the mode, and only where it means something', () => {
  it.each([['ANY' as const], ['ALL' as const]])('%s with nothing selected reads "All genres"', (mode) => {
    expect(genreFilterLabel([], mode)).toBe('All genres');
  });

  it.each([['ANY' as const], ['ALL' as const]])('%s with one selected reads the plain genre name', (mode) => {
    expect(genreFilterLabel(['Action'], mode)).toBe('Action');
  });

  it('ANY with two selected is unchanged from today', () => {
    expect(genreFilterLabel(['Action', 'Comedy'], 'ANY')).toBe('2 genres');
  });

  it('ANY with three selected is unchanged from today', () => {
    expect(genreFilterLabel(['Action', 'Comedy', 'Drama'], 'ANY')).toBe('3 genres');
  });

  it('ALL with two selected says so', () => {
    expect(genreFilterLabel(['Action', 'Comedy'], 'ALL')).toBe('all of 2 genres');
  });

  it('ALL with three selected is plan 38 Q5 verbatim', () => {
    expect(genreFilterLabel(['Action', 'Comedy', 'Drama'], 'ALL')).toBe('all of 3 genres');
  });
});

describe('both empty states say what emptied them, in ALL mode', () => {
  // Check 27's rule applied to the mode (plan 38 criterion 6). The sentences are emptyListState's,
  // derived from its own documented shape: `Nothing here matches <quoted labels>.`
  it('Catch up, whose only filter is the genre one', () => {
    const label = genreFilterLabel(['Action', 'Comedy', 'Drama'], 'ALL');
    expect(
      emptyListState({
        anyBeforeFilters: true,
        emptyMessage: "Nothing to catch up on — you're all caught up!",
        activeFilters: [label],
      }),
    ).toEqual({ message: 'Nothing here matches "all of 3 genres".', canClear: true });
  });

  it('Recommended, where the mode sits beside the other two filters', () => {
    const label = genreFilterLabel(['Action', 'Comedy'], 'ALL');
    // joinLabels puts " and " between two: `"all of 2 genres" and "Series only"`.
    expect(
      emptyListState({
        anyBeforeFilters: true,
        emptyMessage: 'Watch (and like) a few more shows to get recommendations',
        activeFilters: [label, 'Series only', null],
      }),
    ).toEqual({
      message: 'Nothing here matches "all of 2 genres" and "Series only".',
      canClear: true,
    });
  });

  it('one genre in ALL mode reads exactly as it does today', () => {
    const label = genreFilterLabel(['Action'], 'ALL');
    expect(
      emptyListState({
        anyBeforeFilters: true,
        emptyMessage: "Nothing to catch up on — you're all caught up!",
        activeFilters: [label],
      }).message,
    ).toBe('Nothing here matches "Action".');
  });
});

describe('the screen wires the mode where plan 38 says it goes', () => {
  const screen = readFileSync(join(__dirname, '..', 'app/(tabs)/recommend.tsx'), 'utf8');

  it('asks the domain predicate, not an inline OR', () => {
    expect(screen).toContain('matchesSelectedGenres(genres, selectedGenres, genreMode)');
    // The predicate this replaced. Its return is identical in ANY mode, which is exactly why a
    // leftover copy would survive unnoticed.
    expect(screen).not.toContain('genres.some((g) => selectedGenres.includes(g))');
  });

  it('applies it to both tabs through one wrapper (Q4)', () => {
    expect(screen).toContain('const filteredCatchUp = catchUp.filter((item) => matchesGenre(item.series.genres));');
    expect(screen).toContain('matchesGenre(s.genres)');
  });

  it('resets the mode from "Clear filters" (Q6)', () => {
    const body = screen.slice(screen.indexOf('const clearFilters'), screen.indexOf('const activeForYouFilters'));
    expect(body).toContain('setGenreMode(DEFAULT_GENRE_MATCH_MODE)');
  });

  it('resets the mode from the genre dialog\'s own "Clear all" too', () => {
    // Both clears or neither: a "Clear all" that left ALL standing would change what the next
    // genre picked meant, which is the thing Q6 answered against.
    const dialog = screen.slice(screen.indexOf('<Dialog.Title>Filter by genre'), screen.indexOf('>Done<'));
    expect(dialog).toContain('setGenreMode(DEFAULT_GENRE_MATCH_MODE)');
  });

  it('never counts the mode in the filter badge (Q7)', () => {
    const literal = screen.slice(
      screen.indexOf('const activeForYouFilters = ['),
      screen.indexOf('const activeForYouFilterCount'),
    );
    expect(literal).not.toContain('genreMode');
    // Still the three narrowing controls — the mode is carried *inside* the genre label, so the
    // badge reads 0..3 exactly as before.
    expect(literal.match(/\? null :/g)).toHaveLength(3);
  });

  it('offers the toggle through the one shared control, so neither register lacks it', () => {
    // GenreFilterControl renders in the wide dialog and in the phone sheet (plan 14 step 1).
    expect(screen.match(/onModeChange=\{setGenreMode\}/g)).toHaveLength(2);
  });
});
