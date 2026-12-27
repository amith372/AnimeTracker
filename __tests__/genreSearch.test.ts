// plan 38 step 2a — searching within the genre filter's list. (That plan's PRD was deleted
// 2026-11-23; its text resolves with
// `git show 5cb3e21:prd/22-genre-dialog.md`.)
//
// **Every expected value is derived from the PRD's answers, not from what the functions return.**
// Q1 fixed the threshold at 10, Q3 said a selected genre is filtered out like any other, and
// criterion 4 said the empty state quotes the query. Each test below names the decision it owns, so
// a change to one answer fails the test for that answer rather than the whole file.
import {
  GENRE_SEARCH_MIN_OPTIONS,
  filterGenres,
  genreSearchEmptyMessage,
  showsGenreSearch,
} from '@/domain/genreSearch';

describe('showsGenreSearch — Q1, the threshold', () => {
  it('is 10, the number the 400px box implies', () => {
    // Not a taste call: the box caps at 400px and check J measured ~52px a row (a 158px box held
    // 3), so the list starts scrolling around row 8 and 10 is the first round number past it.
    expect(GENRE_SEARCH_MIN_OPTIONS).toBe(10);
  });

  it('hides the box on a short list and shows it from the threshold up', () => {
    // 9 is below, 10 is the first that shows it, 11 stays shown. Derived from "appears at >= 10".
    expect(showsGenreSearch(0)).toBe(false);
    expect(showsGenreSearch(3)).toBe(false);
    expect(showsGenreSearch(9)).toBe(false);
    expect(showsGenreSearch(10)).toBe(true);
    expect(showsGenreSearch(11)).toBe(true);
  });
});

describe('filterGenres', () => {
  const genres = ['Action', 'Adventure', 'Comedy', 'Drama', 'Supernatural', 'Super Power'];

  it('matches case-insensitively, anywhere in the name', () => {
    // "sup" appears at the start of Supernatural and Super Power, and nowhere else in the list.
    expect(filterGenres(genres, 'sup')).toEqual(['Supernatural', 'Super Power']);
    // "ve" is inside Adventure only — a mid-word match, which is what "substring" has to mean for
    // a user typing the memorable part of a long genre name.
    expect(filterGenres(genres, 've')).toEqual(['Adventure']);
    // Case is ignored in both directions.
    expect(filterGenres(genres, 'DRAMA')).toEqual(['Drama']);
  });

  it('preserves the order it was given', () => {
    // The list arrives alphabetical (`genreOptions` sorts it). Searching must not reorder it, or
    // the same genre moves between keystrokes.
    // Derived letter by letter: Action, Adventure, Drama and Supernatural each contain an "a";
    // Comedy (c-o-m-e-d-y) and Super Power (s-u-p-e-r p-o-w-e-r) do not. Getting this wrong by eye
    // the first time is what the rule about deriving expected values on paper is for.
    expect(filterGenres(genres, 'a')).toEqual(['Action', 'Adventure', 'Drama', 'Supernatural']);
  });

  it('returns the same array identity for an empty or whitespace query', () => {
    // Identity, not equality: the screen's stale-selection effect keys on `genreOptions`, and a
    // fresh array every render is how a no-op becomes a re-render loop (recommend.tsx's stale-selection effect).
    expect(filterGenres(genres, '')).toBe(genres);
    expect(filterGenres(genres, '   ')).toBe(genres);
  });

  it('returns nothing for a query that matches nothing', () => {
    expect(filterGenres(genres, 'zzz')).toEqual([]);
  });

  it('ignores surrounding whitespace in the query', () => {
    // A trailing space is what a phone keyboard adds after a word; it must not empty the list.
    expect(filterGenres(genres, ' comedy ')).toEqual(['Comedy']);
  });

  it('Q3 — a selected genre is filtered out like any other', () => {
    // The function takes no selection at all, which is the decision made structurally rather than
    // by a branch: it CANNOT pin a selected row even if someone later wants it to. The selection
    // survives in the screen's state; only the row is gone.
    expect(filterGenres(genres, 'sup')).not.toContain('Action');
  });
});

describe('genreSearchEmptyMessage — criterion 4, the empty state names the query', () => {
  it('quotes the query when nothing matched', () => {
    // Check 27's rule applied to the one list it did not cover. Expected string composed here from
    // the rule ("name what emptied them"), not read back from the implementation.
    expect(genreSearchEmptyMessage(0, 'zzz')).toBe('No genre matches "zzz".');
  });

  it('quotes the trimmed query, not the raw one', () => {
    // The user typed a trailing space; quoting it back would show "zzz " and read as a typo in the
    // app rather than in the query.
    expect(genreSearchEmptyMessage(0, ' zzz ')).toBe('No genre matches "zzz".');
  });

  it('says nothing when rows survived', () => {
    expect(genreSearchEmptyMessage(2, 'sup')).toBeNull();
  });

  it('says nothing when there is no query, however empty the list', () => {
    // An empty list with no query is not a search failure — it is a library with no genres, whose
    // own empty state belongs to the screen, not to this control. Returning a message here would
    // put "No genre matches ''." inside a dialog the user never searched in.
    expect(genreSearchEmptyMessage(0, '')).toBeNull();
    expect(genreSearchEmptyMessage(0, '  ')).toBeNull();
  });
});
