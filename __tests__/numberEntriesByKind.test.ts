import { entryKindLabel, numberEntriesByKind } from '@/domain/series';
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
