// Not a domain test — like __tests__/deleteAccount.test.ts and __tests__/detailFields.test.ts it
// reads source, here the migration that adds `series.drop_reasons`
// (prd/26-many-drop-reasons.md step 2).
//
// **Re-pointed 2026-11-25, from `20261019020000_series_drop_reason.sql` to
// `20261125000000_series_drop_reasons.sql`.** The reason this file is pinned to the new migration
// is unchanged and is the whole point: the constraint that decides what the app may store is the
// new one, and a test holding the TypeScript set against a constraint nothing writes through would
// pass forever while the live one drifted.
//
// **The clause that used to follow was false and is gone (2026-12-19, plan 88).** It said the old
// single-code column stays "until a later migration drops it once the deployed web build has
// moved" — there was never a deployed web build and never a reader of that column after plan 40
// step 3, so the condition could not arrive. ⚠️ **This is the harder shape to catch: the
// conclusion was right and its stated reason was not.** The column was dropped outright in
// `20261219000000_drop_series_drop_reason.sql`; nothing this file reads changes, since its
// `MIGRATION` constant already names the new file.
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
//    future `create or replace` copied from an older body would insert the row *successfully* and
//    simply arrive with no reasons on it. That is the one failure in this step with no symptom at
//    all, which the migration's own comment calls out and which a comment cannot enforce.
//  - **The two conjuncts that are not about the codes** — the type pin and the empty-array bar.
//    Containment on its own accepts `'{}'`, and without the length test `'[]'` becomes a second
//    spelling of "no reasons" beside `NULL`, which is the one thing q2 decided against.
//
// **What it cannot do, and this is why step 2 has a user-run check at all:** it never executes a
// statement. That the containment operator actually *bites* is verified by one rejected insert and
// one accepted one, not by this file.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { DROP_REASONS, DROP_REASON_LABELS } from '@/domain/dropReason';

const MIGRATION = '20261125000000_series_drop_reasons.sql';

const source = readFileSync(join(__dirname, '..', 'supabase', 'migrations', MIGRATION), 'utf8');

/**
 * The jsonb literal that is the left operand of the containment test, as written in the SQL.
 *
 * Anchored on `'...'::jsonb @> drop_reasons` and nothing looser, for the same reason the previous
 * version of this file anchored on `check (drop_reason in (`: the migration's header comment quotes
 * several jsonb literals in prose — `'{}'`, `'[]'`, `'[["BORING"]]'` — and a match for "any quoted
 * string" would read those and pass even if the constraint itself listed nothing. The `@>`
 * direction is part of the anchor deliberately: prd/26's Constraints fix it as literal-contains-
 * column, so a reversal to `drop_reasons <@ '[...]'` should fail this file and be re-read, not slip
 * through as an equivalent.
 */
function constraintLiteral(): string {
  const match = /'(\[[^']*\])'::jsonb\s*@>\s*drop_reasons/.exec(source);
  if (match === null) {
    throw new Error("no `'[...]'::jsonb @> drop_reasons` containment test in the migration");
  }
  return match[1];
}

/**
 * The codes the constraint allows, parsed out of that literal.
 *
 * `JSON.parse` rather than a regex over the quoted strings, because it establishes a second thing
 * for free: that what Postgres will be handed is well-formed JSON. A stray comma or a smart quote
 * in the literal is a migration that fails to apply, and this is the cheapest place to see it.
 */
function constraintCodes(): unknown {
  return JSON.parse(constraintLiteral());
}

/**
 * `add_series`' body with every `--` comment line stripped out.
 *
 * **Found by mutation-checking this file, not by reading it.** Swapping the values list's
 * `payload->'drop_reasons'` for `payload->>'drop_reasons'` left the `toContain` assertion below
 * *passing*, because the single-arrow spelling also appears in the comment two lines above it
 * explaining why the arrow matters. A source-reading test that matches anywhere in the file is
 * satisfied by prose about the code instead of by the code, which is the one failure mode this
 * whole class of test has — so the prose is removed before anything is asserted.
 */
function addSeriesCode(): string {
  const body = source.slice(source.indexOf('create or replace function public.add_series'));
  return body
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('--'))
    .join('\n');
}

describe('series.drop_reasons', () => {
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

  // The column must be nullable: NULL is the single spelling of "no reasons given" (q2), which is
  // the normal state of every row written before step 3 and of every show dropped without a
  // verdict attached ("I bailed in the first episode" is a valid thing to say with nothing else).
  test('the column is added nullable, as jsonb, and only if it is not already there', () => {
    expect(source).toMatch(/add column if not exists drop_reasons jsonb/i);
    expect(source).not.toMatch(/drop_reasons jsonb[^;]*not null/i);
  });

  // The two conjuncts that are not about the codes. Containment is false for an object, but
  // `jsonb_typeof` is what makes that a stated rule rather than a side effect, and the length test
  // is the whole of q2's "`[]` forbidden" — without it the database has two values meaning the
  // same thing and every reader has to compare both.
  test('the constraint pins the type to array and forbids the empty array', () => {
    expect(source).toMatch(/jsonb_typeof\s*\(\s*drop_reasons\s*\)\s*=\s*'array'/i);
    expect(source).toMatch(/jsonb_array_length\s*\(\s*drop_reasons\s*\)\s*>\s*0/i);
  });

  // NULL has to be allowed explicitly. A `check` yields NULL rather than false for a NULL input
  // and Postgres accepts that, so this conjunct is redundant to the engine — it is here because it
  // is the only place the decision "absent is NULL, not `[]`" is written down in the SQL itself.
  test('the constraint admits NULL explicitly', () => {
    expect(source).toMatch(/drop_reasons is null\s*\n?\s*or/i);
  });

  // The backfill, criterion 4. Both halves matter: `jsonb_build_array` is what turns a single code
  // into a one-element set, and the `drop_reasons is null` guard is what stops a re-run of this
  // file overwriting a set the user has since edited with the stale single code still sitting in
  // the old column.
  test('the backfill wraps each old single reason, and only where none is set', () => {
    const update = source.slice(source.indexOf('update public.series'));
    expect(update).toMatch(/set drop_reasons = jsonb_build_array\(drop_reason\)/i);
    expect(update).toMatch(/where drop_reason is not null/i);
    expect(update).toMatch(/and drop_reasons is null/i);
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
  test('add_series inserts drop_reasons', () => {
    const code = addSeriesCode();
    expect(code).toMatch(/liked, drop_reasons/i);
    expect(code).toContain("payload->'drop_reasons'");
  });

  // The arrow is load-bearing and the two spellings differ by one character. `->>` returns text,
  // so a jsonb column handed it gets the array's *text rendering* and fails the type conjunct —
  // an error at the moment someone adds a dropped show from Discover, on the one path with no
  // other way to notice. `->` returns jsonb, and an absent key yields SQL NULL either way.
  test('add_series reads the key as jsonb, not as text', () => {
    expect(addSeriesCode()).not.toContain("payload->>'drop_reasons'");
  });

  // q3: the old column is left in place and *stopped being written*. add_series naming it would be
  // a dual-write nobody asked for, and it would have to pick which of several reasons is the one —
  // a product decision disguised as a compatibility shim, which is exactly what q3 declined.
  // `(?![s_])` because `drop_reasons` contains `drop_reason` as a prefix.
  test('add_series no longer writes the old single-reason column', () => {
    expect(addSeriesCode()).not.toMatch(/drop_reason(?![s_])/);
  });
});
