// Not a domain test — like __tests__/deleteAccount.test.ts and __tests__/detailFields.test.ts it
// reads source, here the migration that adds `series.drop_reason`
// (prd/7-how-far-and-why.md §8 step 4).
//
// **What it is for, stated plainly so it is not mistaken for something else:** it does not check
// that the six codes are the *right* six — that was a product decision taken with the user on
// 2026-10-19 and no test can hold it. It checks that the two copies of the set agree. There are
// necessarily two, because one lives in TypeScript (`DROP_REASONS`, what the chips offer) and the
// other in a Postgres `check` constraint (what the database will accept), and nothing but this
// file connects them.
//
// What it catches, and why each one is silent without it:
//
//  - **A code added to `DROP_REASONS` and not to the constraint.** The chip renders, the user taps
//    it, and the write fails with a constraint violation — at the moment of the tap, on a control
//    that worked a release ago. Nothing in a typecheck or a build sees it.
//  - **A code in the constraint that TypeScript does not list.** Nothing can ever set it, and a
//    row carrying it (written by an older client) is a value the `DropReason` type says is
//    impossible.
//  - **`add_series` losing the column.** The function enumerates its insert columns by name, so a
//    future `create or replace` copied from the pre-step-4 body would insert the row *successfully*
//    and simply arrive with no reason on it. That is the one failure in this step with no symptom
//    at all, which the migration's own comment calls out and which a comment cannot enforce.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { DROP_REASONS, DROP_REASON_LABELS } from '@/domain/dropReason';

const source = readFileSync(
  join(__dirname, '..', 'supabase', 'migrations', '20261019020000_series_drop_reason.sql'),
  'utf8',
);

/**
 * The codes the `check (drop_reason in (...))` clause allows, read out of the SQL.
 *
 * Deliberately anchored on `drop_reason in (` rather than on any quoted string in the file: the
 * migration's header comment names several codes in prose (TOO_LONG, LOST_INTEREST, BORING), and a
 * looser match would read those and pass even if the constraint itself listed nothing.
 */
function constraintCodes(): string[] {
  const clause = /check\s*\(\s*drop_reason\s+in\s*\(([^)]*)\)/i.exec(source);
  if (clause === null) throw new Error('no `check (drop_reason in (...))` clause in the migration');
  return [...clause[1].matchAll(/'([^']*)'/g)].map((m) => m[1]);
}

describe('series.drop_reason', () => {
  // Six, from the set settled with the user: the four they named plus TOO_LONG and
  // LOST_INTEREST. Written as a number as well as a comparison because `toEqual` on two
  // same-length lists is the one case a careless edit to both files could satisfy.
  test('the constraint allows exactly six codes', () => {
    expect(constraintCodes()).toHaveLength(6);
  });

  // Order included, not just membership: the constraint is also the documentation of the set, and
  // reading it against DROP_REASONS is easier when the two are in the same order.
  test('the constraint and DROP_REASONS are the same set, in the same order', () => {
    expect(constraintCodes()).toEqual(DROP_REASONS);
  });

  // No duplicates in the TypeScript list — a duplicate would pass the comparison above only if it
  // were duplicated in the SQL too, but it would also silently render the same chip twice.
  test('DROP_REASONS has no duplicates', () => {
    expect(new Set(DROP_REASONS).size).toBe(DROP_REASONS.length);
  });

  // The column must be nullable: "dropped with no reason given" is the normal state of every row
  // written before step 5, and a reason is never required (§6 — "I bailed in the first episode" is
  // a valid thing to say with nothing else attached).
  test('the column is added nullable, and only if it is not already there', () => {
    expect(source).toMatch(/add column if not exists drop_reason text/i);
    expect(source).not.toMatch(/drop_reason text[^;]*not null/i);
  });

  // Step 5 put the codes on screen, so the ordered list and the label map have to cover the same
  // set. TypeScript already catches a code with no label — DROP_REASON_LABELS is a
  // Record<DropReason, string>, which is exhaustive — but it cannot catch the other direction:
  // DROP_REASONS is a plain array, so a seventh code added to the type and labelled would compile
  // while never appearing as a chip, which looks exactly like the feature working.
  test('every labelled code is offered, and every offered code is labelled', () => {
    expect([...DROP_REASONS].sort()).toEqual(Object.keys(DROP_REASON_LABELS).sort());
  });

  // Six distinct, non-empty strings. A blank label renders a chip the user cannot read and a
  // duplicate renders two chips that look like the same answer, and neither is a type error.
  test('the labels are six distinct non-empty strings', () => {
    const labels = Object.values(DROP_REASON_LABELS);
    expect(labels.every((l) => l.trim().length > 0)).toBe(true);
    expect(new Set(labels).size).toBe(6);
  });

  // add_series has to carry it in both halves — the column list and the values list. Asserting
  // only one would pass a function that names the column and inserts nothing into it, which
  // Postgres rejects, and a function that inserts a value into the wrong column, which it does not.
  test('add_series inserts drop_reason', () => {
    const body = source.slice(source.indexOf('create or replace function public.add_series'));
    expect(body).toMatch(/liked, drop_reason/i);
    expect(body).toContain("payload->>'drop_reason'");
  });
});
