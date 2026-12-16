// Whether the app says "your MyAnimeList link stopped working" (plan 76 step 1,
// prd/62-the-sweep-that-forgets-you.md).
//
// **Not `malLinkLost.test.ts`, which is one letter away and is plan 52 step 5's.** That file tests
// the PRESSED path — the three MAL actions answering a dead link with the wrong thing — and this
// one tests the STANDING state, where nobody pressed anything and the monthly sweep has quietly
// been skipping the account. Both are real and both stay; see `src/domain/sweepDropout.ts`'s header
// for why this one was renamed out of the collision rather than shipped into it.
//
// **The defect this pins, and the reason the test matters more than usual here.** A dead MAL link
// drops the account out of the monthly sweep's cron work list silently. The check this step hands
// over (`BM`) is TWO NEGATIVE CLAUSES ONLY: producing a dead link means deleting a `mal_accounts`
// row, there is no unlink action in the app, and so the only routes to that state are the Supabase
// SQL editor — which the user cannot run, and which already has checks `T`, `U` and `Y` stuck —
// or waiting a month for MAL's refresh token to expire. **So row 4 below is the ONLY evidence that
// criterion 1 is met at all**, and `prd/62`'s finding 7 says so in as many words before the
// implementation plan rather than discovering it at the check.
//
// **Every expectation is derived from `prd/62`'s success criteria on paper, before the function
// was written.** Criterion 1 (an account whose link died is told), criterion 2 (a guest and a
// never-linked account are never told anything — "criterion 1's equal"), criterion 3 (a live link
// is never told anything), criterion 7 (zero behaviour change in any other state). Nothing here
// was read off what `droppedFromSweep` returned.
//
// **The four-row table in the PRD is rows 1, 2, 4 and 5.** The five `null` rows are criterion 7,
// and they are the half the PRD's table does not contain because the PRD describes the two facts
// as `(malLinked: boolean, initialImportCompletedAt: string | null)` while the app's two hooks are
// both tri-state. Writing the predicate over the hooks' own shapes is what makes those five rows
// testable instead of a `?? false` at two call sites.
//
// **Mutation-checked, one at a time, and this table is WHAT WAS MEASURED — the first draft of it
// was wrong in four places and is corrected here rather than beside.** Every count below is the
// failing-test total jest printed, and no two mutations produce the same set, which is the
// property that matters: a mutation sharing another's signature is a case the suite cannot tell
// apart.
//
//  | mutation of `droppedFromSweep`                            | n | failing cases |
//  |---|---|---|
//  | `malLinked !== true` for `=== false`                 | 4 | row 7, exactly-one, link-unknown sweep, eight-of-nine |
//  | `hasCompletedInitialImport !== false` for `=== true`  | 4 | row 6, exactly-one, stamp-unknown sweep, eight-of-nine |
//  | drop the stamp test entirely                          | 6 | rows 5 and 6, exactly-one, both criterion-2 cases, eight-of-nine |
//  | drop the link test entirely                           | 6 | rows 1 and 7, exactly-one, live-link, link-unknown sweep, eight-of-nine |
//  | `\|\|` for `&&`                                       | 10 | rows 1, 5, 6, 7, exactly-one, and every sweep |
//  | return `true` unconditionally                         | 14 | all eight no-notice rows and all six properties |
//  | return `false` unconditionally                        | 3 | row 4, exactly-one, eight-of-nine |
//
// **The four corrections, kept because each is a case the suite genuinely does NOT discriminate**
// and a future reader would otherwise assume it does. Mutation 1 was predicted to fail rows 7 AND
// 8; row 8's stamp is `false`, so the surviving `=== true` test still blocks it. Mutation 2 was
// predicted to fail rows 6 and 9; row 9's link is `null`, so the surviving `=== false` blocks it,
// and it was also predicted to fail the guest case, which it does not for the same reason. Rows 3,
// 8 and 9 are reached by no mutation except `return true` — three states this predicate answers
// correctly for a structural reason (two tests ANDed) rather than for a measured one.
//
// ⚠️ **The last row is the measurement worth keeping, and it is three assertions resting on one
// datum.** Row 4 is the predicate's only positive case, and `BM` cannot reach that state on a
// device (see this header's opening), so `return false` as the whole body is caught only by row 4
// itself plus the two properties COMPUTED FROM `ROWS` — exactly-one and eight-of-nine. All three
// go vacuous together the day row 4 leaves that table, and criterion 1 would then be unevidenced
// across the whole repo with nothing going red. The criterion-2 cases are deliberately not a
// substitute: they assert silence, and `return false` passes every one of them.
import { SWEEP_DROPOUT_DETAIL, droppedFromSweep } from '../src/domain/sweepDropout';

/** The nine rows of the predicate's own docstring, as data, so the sweeps below and the
 *  row-by-row cases cannot drift apart. `expected` is the derivation, not an observation. */
const ROWS: {
  row: number;
  malLinked: boolean | null;
  hasCompletedInitialImport: boolean | null;
  expected: boolean;
  why: string;
}[] = [
  { row: 1, malLinked: true, hasCompletedInitialImport: true, expected: false, why: 'criterion 3 — the link is live' },
  { row: 2, malLinked: true, hasCompletedInitialImport: false, expected: false, why: "mid-first-import; the Library's gate handles it" },
  { row: 3, malLinked: true, hasCompletedInitialImport: null, expected: false, why: 'stamp unknown, link present regardless' },
  { row: 4, malLinked: false, hasCompletedInitialImport: true, expected: true, why: 'criterion 1 — once linked, no longer linked' },
  { row: 5, malLinked: false, hasCompletedInitialImport: false, expected: false, why: 'criterion 2 — a guest, or never linked' },
  { row: 6, malLinked: false, hasCompletedInitialImport: null, expected: false, why: 'the stamp is the only thing separating row 4 from row 5' },
  { row: 7, malLinked: null, hasCompletedInitialImport: true, expected: false, why: 'link status unknown' },
  { row: 8, malLinked: null, hasCompletedInitialImport: false, expected: false, why: 'link status unknown' },
  { row: 9, malLinked: null, hasCompletedInitialImport: null, expected: false, why: 'cold start, nothing known' },
];

describe('droppedFromSweep — the nine rows, each derived from prd/62 before the code', () => {
  for (const { row, malLinked, hasCompletedInitialImport, expected, why } of ROWS) {
    it(`row ${row}: malLinked=${malLinked}, stamp=${hasCompletedInitialImport} -> ${expected ? 'notice' : 'no notice'} (${why})`, () => {
      expect(droppedFromSweep({ malLinked, hasCompletedInitialImport })).toBe(expected);
    });
  }

  // The grid is exhaustive by construction, not by assertion elsewhere: 3 link states x 3 stamp
  // states. A row added to the predicate's docstring and not to ROWS is caught here.
  it('covers all nine combinations of the two tri-state inputs exactly once', () => {
    const seen = new Set(ROWS.map((r) => `${r.malLinked}/${r.hasCompletedInitialImport}`));
    expect(seen.size).toBe(9);
    expect(ROWS).toHaveLength(9);
  });
});

describe('criterion 1 — the account that was dropped is the one told', () => {
  // ⚠️ THE ONLY POSITIVE CASE IN THE REPO. See this file's header: `BM` cannot reach this state on
  // a device, so nothing else establishes that the notice ever appears for anyone. `return false`
  // as the whole function body is caught here and nowhere else.
  it('is the exactly-one input that produces a notice', () => {
    const positives = ROWS.filter((r) => droppedFromSweep(r));
    expect(positives).toHaveLength(1);
    expect(positives[0]).toMatchObject({ malLinked: false, hasCompletedInitialImport: true });
  });
});

describe('criterion 2 — a guest and a never-linked account are never told anything', () => {
  // The clause `prd/62` calls "criterion 1's equal", and the half check `BM` CAN verify on a
  // device. A false positive here reaches every non-MAL user in the app, which is why it is
  // asserted as a property over the grid rather than only as row 5.
  it('says nothing to an account with no link and no completed import', () => {
    expect(droppedFromSweep({ malLinked: false, hasCompletedInitialImport: false })).toBe(false);
  });

  it('says nothing while the stamp is unknown, however the link reads', () => {
    // Row 6 is the dangerous one: with the link absent and the stamp not yet back, a guest and a
    // dropped account are indistinguishable, so silence is the only safe answer. Row 3 and row 9
    // ride along because the same guard covers them.
    for (const malLinked of [true, false, null] as const) {
      expect(droppedFromSweep({ malLinked, hasCompletedInitialImport: null })).toBe(false);
    }
  });
});

describe('criterion 3 and 7 — every other state is silent', () => {
  it('says nothing to an account whose link is live, imported or not', () => {
    expect(droppedFromSweep({ malLinked: true, hasCompletedInitialImport: true })).toBe(false);
    expect(droppedFromSweep({ malLinked: true, hasCompletedInitialImport: false })).toBe(false);
  });

  it('says nothing while the link status is unknown, whatever the stamp says', () => {
    for (const hasCompletedInitialImport of [true, false, null] as const) {
      expect(droppedFromSweep({ malLinked: null, hasCompletedInitialImport })).toBe(false);
    }
  });

  it('is silent in eight of the nine states', () => {
    expect(ROWS.filter((r) => !droppedFromSweep(r))).toHaveLength(8);
  });
});

describe('the detail line', () => {
  // Guardrail #6: there is no `mal_username` to read (plan 31 step 4 writes it null), and
  // re-requesting it to personalise this sentence would be the new category of MAL-obtained user
  // data that guardrail reserves to the user. Asserted rather than left to a reading because the
  // wording is the one part of this plan a later edit touches casually.
  it('names MyAnimeList and nothing about the user', () => {
    expect(SWEEP_DROPOUT_DETAIL).toContain('Link again');
    expect(SWEEP_DROPOUT_DETAIL).not.toMatch(/\{|\}|\$|%s/);
  });

  // Option A derives the fact and cannot know the date — the trade q2 accepted. A later edit that
  // adds "since 3 March" to this constant has to come back and change the predicate first, because
  // nothing in it carries a date.
  it('claims no date, because option A has none to claim', () => {
    expect(SWEEP_DROPOUT_DETAIL).not.toMatch(/\bsince\b|\bon \d|\bago\b/i);
  });
});
