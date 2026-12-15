// Plan 72 / prd/58: the precedence between "the library could not be loaded" and "the library was
// loaded and the refresh since then failed".
//
// **Every expectation below is derived from the RULE, on paper, not from running the module.** The
// rule as signed off: no error -> content; a session error -> failure even with data; an error with
// nothing to paint -> failure; an error with something to paint -> content. The eight rows of the
// truth table are the three booleans enumerated, and each row's verdict is read off those four
// sentences before the module was called once. Two rows are the whole point of the plan and are
// asserted twice over, from the table and on their own: (hasData, isError, !isSessionError) is the
// defect fixed, and (hasData, isError, isSessionError) is the one exception kept.
//
// **The source-reading half is here because nothing else can see it.** `__tests__/` imports
// `@/components` zero times and there is no component-rendering infrastructure (prd/58
// Constraints), so "the four gates still take the screen when there is nothing to paint" and
// "app/s/[slug].tsx is untouched" are claims about files. They are asserted as such, and the
// headers say so rather than implying a render was observed.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { libraryReadVerdict, type LibraryReadState } from '@/domain/libraryReadFailure';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const state = (hasData: boolean, isError: boolean, isSessionError: boolean): LibraryReadState => ({
  hasData,
  isError,
  isSessionError,
});

describe('libraryReadVerdict — the truth table, derived from the rule', () => {
  // hasData, isError, isSessionError -> verdict. Written out in full rather than generated, so a
  // reader can check each row against the four sentences in the module's header.
  const table: Array<[boolean, boolean, boolean, string, string]> = [
    [false, false, false, 'SHOW_CONTENT', 'first load still in flight: no error to report'],
    [true, false, false, 'SHOW_CONTENT', 'the ordinary healthy read'],
    [false, false, true, 'SHOW_CONTENT', 'a session flag with no error is not a failure'],
    [true, false, true, 'SHOW_CONTENT', 'same, with data'],
    [false, true, false, 'REPORT_FAILURE', 'the case the four gate comments were written for'],
    [true, true, false, 'SHOW_CONTENT', 'THE DEFECT: a failed refetch over a painted library'],
    [false, true, true, 'REPORT_FAILURE', 'expired session, nothing to paint'],
    [true, true, true, 'REPORT_FAILURE', 'THE EXCEPTION: expired session with data to paint'],
  ];

  it.each(table)(
    'hasData=%s isError=%s isSessionError=%s -> %s (%s)',
    (hasData, isError, isSessionError, verdict) => {
      expect(libraryReadVerdict(state(hasData as boolean, isError as boolean, isSessionError as boolean))).toBe(verdict);
    },
  );

  it('covers every combination of the three inputs exactly once', () => {
    const keys = table.map(([h, e, s]) => `${h}${e}${s}`);
    expect(new Set(keys).size).toBe(8);
  });
});

describe('the two rows the plan turns on', () => {
  // Asserted again outside the table, because a table row can be edited to match a changed
  // implementation without anyone noticing which row it was. These two say what they mean.
  it('keeps a painted library when a background refetch fails', () => {
    expect(libraryReadVerdict(state(true, true, false))).toBe('SHOW_CONTENT');
  });

  it('still reports the failure when there is nothing to paint', () => {
    expect(libraryReadVerdict(state(false, true, false))).toBe('REPORT_FAILURE');
  });

  it('reports an expired session even over a painted library', () => {
    expect(libraryReadVerdict(state(true, true, true))).toBe('REPORT_FAILURE');
  });

  // prd/58 q3 (a), the sharpest edge case: an empty library is a SUCCESSFUL read of zero series,
  // so it is "something to paint" and the empty state is a true sentence. The module takes a
  // boolean for exactly this reason — there is no count it could consult that would not get this
  // wrong.
  it('treats an empty-but-real library as something to paint, not as no data', () => {
    expect(libraryReadVerdict(state(true, true, false))).toBe('SHOW_CONTENT');
  });
});

describe('the hook asks the rule, and asks it with the right inputs', () => {
  const repository = read('src/repositories/AnimeRepository.ts');

  it('useLibrary no longer returns query.error raw', () => {
    expect(repository).toContain('libraryReadVerdict');
    // The defect, spelled exactly as it was: the error taken with no regard for the data.
    expect(repository).not.toContain('error: query.error as Error | null');
  });

  it('passes hasData as "the query holds a result", not as a count', () => {
    expect(repository).toContain('hasData: query.data !== undefined');
    expect(repository).not.toMatch(/hasData:\s*\(?query\.data\s*\?\?\s*\[\]\)?\.length/);
  });

  it('passes the session-error exception through from the error itself', () => {
    expect(repository).toMatch(/isSessionError:\s*isSessionError\(query\.error\)/);
  });
});

describe('the four gates still take the screen when there is nothing to paint', () => {
  // criterion 2. These are the four sites prd/58 finding 7 enumerates, each recording a
  // separately-reported bug; the branch is right in precisely the case it was written for, so what
  // is pinned here is that it is still THERE and still ahead of the empty state it protects.
  //
  // **The anchors are renders, not comments** — three of the four files discuss "Nothing here yet"
  // and "Not found" in prose above the code, so an `indexOf` on the sentence alone would have
  // measured the comment's position and passed on any ordering whatsoever. Each anchor below was
  // checked against the file before it was written down.
  it('the Library gates on libraryError before it renders LibraryEmptyState', () => {
    const source = read('app/(tabs)/index.tsx');
    expect(source.indexOf('if (libraryError) {')).toBeGreaterThan(-1);
    expect(source.indexOf('if (libraryError) {')).toBeLessThan(source.indexOf('<LibraryEmptyState'));
  });

  it('the reconcile screen gates on error before "Nothing looks unfinished"', () => {
    const source = read('app/reconcile.tsx');
    expect(source.indexOf('if (error) {')).toBeGreaterThan(-1);
    expect(source.indexOf('if (error) {')).toBeLessThan(source.indexOf('<Text variant="titleMedium">Nothing looks unfinished'));
  });

  it('the Detail screen gates on libraryError before its "not in your library" branch', () => {
    const source = read('app/series/[id].tsx');
    expect(source.indexOf('if (libraryError) {')).toBeGreaterThan(-1);
    expect(source.indexOf('if (libraryError) {')).toBeLessThan(source.indexOf('if (!series) {'));
  });

  // "For you" is a ternary rather than an early return, so the ordering that matters is which arm
  // the error takes: it must be the FIRST, or an empty derived list renders "you're all caught
  // up!" over a failure.
  // The condition is matched WITH its `&&` and the arm's opening tag in one regex, deliberately:
  // `source.indexOf('catchUpError ? (')` also matches `!catchUpError ? (`, and a slice of the next
  // 200 characters still contains `<LoadFailure` when something else has been put in front of it.
  // Both of those mutations were run against the loose form and both survived it.
  it('For you takes the LoadFailure arm of its ternary first', () => {
    const source = read('app/(tabs)/recommend.tsx');
    expect(source).toMatch(/&& catchUpError \? \(\s*<LoadFailure/);
  });
});

describe('the shared-library page is out of scope and stays out', () => {
  // criterion 3. `app/s/[slug].tsx` reads a different query, explicitly excluded from the persisted
  // allowlist and belonging to a viewer with no account — so it has no cached copy to fall back on
  // and strict precedence is the only correct behaviour there. A later sweep "finishing the job"
  // is the thing this assertion exists to stop.
  it('does not ask the rule', () => {
    expect(read('app/s/[slug].tsx')).not.toContain('libraryReadVerdict');
  });
});
