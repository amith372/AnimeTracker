// Plan 52 step 2 (prd/38 q6, option 1) — the resolution order in mal-oauth-callback's sign-in
// variant, asserted over source text.
//
// Why source text and not an import: the function is Deno, calls a real Postgres and a real auth
// server, and cannot be imported under `jest-expo`. That is the same constraint
// __tests__/deleteAccount.test.ts, __tests__/tasteProfileFunction.test.ts and
// __tests__/sharedLibraryFunction.test.ts work under, and this file follows them.
//
// What it has to catch is specifically the regression that would be silent. The defect plan 52
// fixed was not a crash: `mal_refresh_token_if_needed` deletes the `mal_accounts` row when MAL
// refuses a refresh token, MAL's refresh tokens last a month, and with that row as the *only*
// resolution key the next "Continue with MyAnimeList" hit a hard 422 on the duplicate synthetic
// email and the account became unreachable. A later edit that narrowed resolution back to one
// lookup would restore that, pass every other test in the suite, and show nothing until someone
// was locked out of their own library a month later. prd/38 success criterion 5 asks for exactly
// this test, and nothing reachable from Jest can assert it any other way.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const source = readFileSync(
  join(__dirname, '..', 'supabase', 'functions', 'mal-oauth-callback', 'index.ts'),
  'utf8',
);

/**
 * Where a snippet first appears inside a given slice of the file.
 *
 * It takes the haystack explicitly because the first version of this file did not, and **two of its
 * assertions passed for the wrong reason**: `findUserIdByEmail` appears in its own declaration near
 * the top of the file, long before the handler, so "the fallback is consulted before `createUser`"
 * was satisfied by the declaration's position no matter what the sign-in branch actually did. Order
 * assertions have to be made inside the branch that does the resolving.
 */
function positionIn(haystack: string, snippet: string): number {
  const at = haystack.indexOf(snippet);
  expect(at).toBeGreaterThan(-1);
  return at;
}

/** The sign-in variant alone — from its own header comment to the handoff code it ends with. */
const signInBranch = source.slice(
  positionIn(source, '// Sign-in variant'),
  positionIn(source, 'const handoffCode'),
);

/** The scan helper's body alone, so an assertion about its error handling cannot be satisfied by
 * some unrelated `throw` elsewhere in the file. */
const scanHelper = source.slice(
  positionIn(source, 'async function findUserIdByEmail'),
  positionIn(source, 'Deno.serve'),
);

describe('mal-oauth-callback account resolution', () => {
  // Mutation that must fail this and only this: delete the findUserIdByEmail call from the sign-in
  // variant, leaving the mal_accounts lookup as the only key — i.e. the pre-plan-52 code.
  test('the synthetic email is a resolution key, consulted before any account is created', () => {
    // The *call* spellings, not the bare identifiers: the branch's own header comment names
    // `createUser` while explaining the 422, and matching that comment made this assertion pass
    // while measuring nothing. Same reason as positionIn's note above.
    expect(positionIn(signInBranch, 'await findUserIdByEmail(')).toBeLessThan(
      positionIn(signInBranch, 'admin.createUser({'),
    );
  });

  // Mutation that must fail this and only this: remove the mal_accounts lookup, so every sign-in
  // scans the users table. That would still work, which is why only a test can object: it throws
  // away an indexed single-row read in favour of a full scan on the hot path.
  test('the mal_accounts row is still the first key, ahead of the scan', () => {
    const fastPath = positionIn(signInBranch, ".eq('mal_user_id', me.id)");
    const scan = signInBranch.indexOf('await findUserIdByEmail(');
    // Whether the scan exists at all is the *previous* test's assertion, not this one's. Measuring
    // against it unconditionally made removing the fallback fail both tests, and the standing bar
    // is that each mutation fails its own case and no other — so when the scan is gone this test
    // still has something true to say and says it: the fast path precedes account creation.
    expect(fastPath).toBeLessThan(scan === -1 ? positionIn(signInBranch, 'admin.createUser({') : scan);
  });

  // Mutation that must fail this and only this: `if (error) throw error` → `if (error) return null`
  // (or a `.catch(() => null)` around the call). That reads a transient auth-server failure as
  // "no such account", creates a second one, and hands back the 422 lockout this plan removed.
  test('a listUsers failure is thrown, never read as "no such user"', () => {
    const scan = scanHelper;
    expect(scan).toContain('listUsers');
    expect(scan).toContain('if (error) throw error;');
    // The two ways the error could be swallowed instead.
    expect(scan).not.toContain('return null;\n  }\n  const users');
    expect(scan).not.toMatch(/\.catch\(/);
  });

  // Mutation that must fail this and only this: inline the address at the createUser call again,
  // as it was before plan 52 gave it a second caller. Two spellings of a key that must match
  // exactly is the drift this pins — and its only symptom would be the lockout itself.
  test('the synthetic address is spelled in exactly one place', () => {
    const occurrences = source.split('@mal-users.animetracker.app').length - 1;
    expect(occurrences).toBe(1);
  });

  // Not a mutation test: a standing bound. An unbounded scan inside a function that must answer
  // within Supabase's 150-second request idle timeout is a 504 with an empty body, which
  // functions.invoke() surfaces as a null-data error rather than throwing.
  test('the scan is bounded', () => {
    expect(source).toContain('MAX_USER_PAGES');
    expect(source).toMatch(/page <= MAX_USER_PAGES/);
  });
});
