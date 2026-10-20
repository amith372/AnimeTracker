import { entryKindLabel, groupEntriesByKind, numberEntriesByKind } from '@/domain/series';
import type { EntryKind } from '@/domain/types';

function entry(kind: EntryKind, title: string) {
  return { kind, title };
}

test('numbers seasons and movies independently, each starting at 1', () => {
  const entries = [
    entry('TV_SEASON', 'Season 1'),
    entry('TV_SEASON', 'Season 2'),
    entry('MOVIE', 'Movie A'),
    entry('TV_SEASON', 'Season 3'),
    entry('MOVIE', 'Movie B'),
  ];
  expect(numberEntriesByKind(entries).map((x) => x.kindNumber)).toEqual([1, 2, 1, 3, 2]);
});

test('empty input returns empty output', () => {
  expect(numberEntriesByKind([])).toEqual([]);
});

// The pairing the three listing screens actually render: the number from numberEntriesByKind,
// worded by entryKindLabel. Expected strings written out from the two kinds and the numbers the
// test above already pins, not read off the helper.
test('labels each entry by its own kind and number', () => {
  const entries = [
    entry('TV_SEASON', 'Season 1'),
    entry('TV_SEASON', 'Season 2'),
    entry('MOVIE', 'Movie A'),
    entry('TV_SEASON', 'Season 3'),
    entry('MOVIE', 'Movie B'),
  ];
  const labels = numberEntriesByKind(entries).map((x) => entryKindLabel(x.entry.kind, x.kindNumber));
  expect(labels).toEqual(['Season 1', 'Season 2', 'Movie 1', 'Season 3', 'Movie 2']);
});

// A standalone movie is its series' only entry, so its label must still read "Movie 1" rather
// than borrowing the season wording — that generic 'TV Season'/'Movie' split is what this helper
// replaced on the reconcile screen.
test('a lone movie is Movie 1, not Season 1', () => {
  expect(entryKindLabel('MOVIE', 1)).toBe('Movie 1');
  expect(entryKindLabel('TV_SEASON', 1)).toBe('Season 1');
});

// --- groupEntriesByKind: the Detail screen's two headed sub-sections (build_plan.md plan 13) ---
// Every number below is read off the fixtures by hand: three seasons and two films in the input,
// so three season numbers 1-3 and two movie numbers 1-2, seasons group first.

describe('groupEntriesByKind', () => {
  const mixed = [
    entry('TV_SEASON', 'Season 1'),
    entry('TV_SEASON', 'Season 2'),
    entry('MOVIE', 'Movie A'),
    entry('TV_SEASON', 'Season 3'),
    entry('MOVIE', 'Movie B'),
  ];

  test('splits a mixed series into a seasons half and a movies half, seasons first', () => {
    const groups = groupEntriesByKind(mixed);
    expect(groups.map((g) => g.half)).toEqual(['seasons', 'movies']);
    expect(groups.map((g) => g.label)).toEqual(['Seasons', 'Movies']);
    expect(groups[0].items.map((i) => i.entry.title)).toEqual(['Season 1', 'Season 2', 'Season 3']);
    expect(groups[1].items.map((i) => i.entry.title)).toEqual(['Movie A', 'Movie B']);
  });

  // The whole point of grouping per half rather than slicing an already-numbered list: a film must
  // still read "Movie 1" under its own heading, not pick up the season count beside it.
  test('numbers each half from 1, exactly as the ungrouped list does', () => {
    const groups = groupEntriesByKind(mixed);
    expect(groups[0].items.map((i) => entryKindLabel(i.entry.kind, i.kindNumber))).toEqual([
      'Season 1',
      'Season 2',
      'Season 3',
    ]);
    expect(groups[1].items.map((i) => entryKindLabel(i.entry.kind, i.kindNumber))).toEqual(['Movie 1', 'Movie 2']);
  });

  // Seasons lead even when the input doesn't, so the headings can be read against progressPhrase
  // ("3/5 seasons, 2/3 movies") and the meter's tracks, which both put seasons first.
  test('puts seasons first even when a film comes first in the entry order', () => {
    const groups = groupEntriesByKind([entry('MOVIE', 'Prequel film'), entry('TV_SEASON', 'Season 1')]);
    expect(groups.map((g) => g.half)).toEqual(['seasons', 'movies']);
  });

  // An empty half is dropped, not drawn — so a caller can use groups.length > 1 as "both kinds are
  // here, the headings mean something". Most series are this case.
  test('a seasons-only series yields one group, and a standalone movie yields one', () => {
    const seasonsOnly = groupEntriesByKind([entry('TV_SEASON', 'Season 1'), entry('TV_SEASON', 'Season 2')]);
    expect(seasonsOnly).toHaveLength(1);
    expect(seasonsOnly[0].half).toBe('seasons');

    const movieOnly = groupEntriesByKind([entry('MOVIE', 'The film')]);
    expect(movieOnly).toHaveLength(1);
    expect(movieOnly[0].half).toBe('movies');
    expect(movieOnly[0].items[0].kindNumber).toBe(1);
  });

  test('a series with no entries yields no groups at all', () => {
    expect(groupEntriesByKind([])).toEqual([]);
  });
});
