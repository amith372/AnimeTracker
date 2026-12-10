// Reads the two Edge Functions that consume a one-time credential, the same way
// __tests__/tasteCandidatesFunction.test.ts and __tests__/sharedLibraryFunction.test.ts read
// theirs, and for the same reason: a Deno function that talks to a real Postgres cannot be reached
// from Jest at all (a local Supabase needs Docker, which is not running on this machine, and there
// is no staging database).
//
// **What it catches, and why a source-text test is the only thing that can.** Both functions used
// to `select` a row, check its `used` column in TypeScript, and then `update` it in a second
// statement. That is a time-of-check-to-time-of-use race: two requests carrying the same code or
// the same state both read `used: false`, both pass the check, and both proceed — one MAL
// authorization code spent twice, or one handoff code minting two Supabase sessions. Neither
// function's behaviour differs in the single-request case, so **nothing else in this repo could
// tell the broken version from the fixed one**: no test went red, no log line appeared, and the
// race needs genuine concurrency to show itself even against a real database.
//
// The fix is to put the preconditions inside the `update`'s own `where`, where Postgres evaluates
// them under the row lock. The assertions below therefore pin the *shape* of the claim rather than
// its result — the three things that have to be true for it to be atomic:
//
//   1. the write is an `update({ used: true })`, not a bare `select`;
//   2. `.eq('used', false)` is on that same call chain, so the precondition is the write's;
//   3. the outcome is read back with `.select(...)`, because an `update` that matches no row is
//      not an error — without the read-back a lost race is indistinguishable from a won one.
//
// And one negative assertion, which is the regression that would actually get written: the
// separate `update({ used: true })` statement that used to follow the check. Re-adding it is how
// this defect comes back, so its absence is asserted rather than implied.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const functionDir = (name: string) =>
  join(__dirname, '..', 'supabase', 'functions', name, 'index.ts');

const sessionExchange = readFileSync(functionDir('mal-session-exchange'), 'utf8');
const oauthCallback = readFileSync(functionDir('mal-oauth-callback'), 'utf8');

/**
 * The slice of a function's source that holds one chained Supabase call, starting at the table
 * name and running to the end of the statement.
 *
 * Why a slice rather than the whole file: every assertion below is about three fragments appearing
 * *in the same call chain*, and a whole-file `toContain` cannot tell that from the same three
 * fragments scattered across three unrelated statements — which is precisely the broken version
 * (it contained `used` and an `update` too, just not in one statement). The slice is taken from
 * the table reference to the next blank line, which is where each of these chains ends.
 */
function claimChain(source: string, table: string): string {
  const at = source.indexOf(`.from('${table}')`);
  expect(at).toBeGreaterThan(-1);
  const end = source.indexOf('\n\n', at);
  return source.slice(at, end === -1 ? source.length : end);
}

describe.each([
  ['mal-session-exchange', sessionExchange, 'mal_session_handoffs', 'code'],
  ['mal-oauth-callback', oauthCallback, 'mal_oauth_sessions', 'state'],
])('%s claims its one-time credential atomically', (_name, source, table, keyColumn) => {
  const chain = claimChain(source, table);

  test('the claim is an update, with the key in the same chain', () => {
    // An `update` rather than a `select` is the whole fix: the row is claimed by writing to it,
    // so Postgres serializes two attempts on it instead of letting both read the old value.
    expect(chain).toContain(".update({ used: true })");
    expect(chain).toContain(`.eq('${keyColumn}',`);
  });

  test("`used: false` is a condition of the write, not a check before it", () => {
    // The assertion that distinguishes fixed from broken. In the broken version this fragment did
    // not exist at all — the column was read into TypeScript and compared there.
    expect(chain).toContain(".eq('used', false)");
  });

  test('expiry is a condition of the same write', () => {
    // The user's "also check expires_at in the same condition if practical". Hoisting this back
    // out into a TypeScript comparison would re-open a smaller version of the same race: a row
    // could expire between the read and the write.
    expect(chain).toContain(".gt('expires_at',");
  });

  test('the outcome is read back, so a lost race is detectable', () => {
    // A PostgREST `update` that matches zero rows succeeds with an empty array. Without the
    // read-back there is nothing to branch on and the function would carry on as though it had
    // won — which is worse than the original bug, not better.
    expect(chain).toMatch(/\.select\(/);
  });

  test('exactly one row is the success test', () => {
    // `length !== 1` rather than a truthiness check on the array: `[]` is truthy in JavaScript, so
    // `if (!claimed)` alone would treat a lost race as a win. Spelled as the count so that the
    // thing being asserted is the thing the user asked for — "continue only if exactly one row
    // came back".
    expect(source).toMatch(/\.length !== 1/);
  });

  test('the old two-statement pattern is gone', () => {
    // How the defect comes back: someone re-adds the trailing `update` that marked the row used
    // after the check. The claim above is the only write to `used` either function may make, so a
    // second one anywhere in the file is the regression.
    const writes = source.match(/\.update\(\{ used: true \}\)/g) ?? [];
    expect(writes).toHaveLength(1);
    // And the comparison the check used to be. Either spelling of it reaching back into the file
    // means the precondition has left the statement that enforces it.
    expect(source).not.toContain('.used ||');
    expect(source).not.toContain('session.used');
    expect(source).not.toContain('handoff.used');
  });
});
