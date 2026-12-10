// Reads the migrations for the *live* definition of `mal_refresh_token_if_needed` and asserts how
// it classifies a refused refresh. Like __tests__/clientGrants.test.ts, this reads the SQL and not
// the deployed database — Jest cannot reach Postgres here (no Docker, no staging DB), and the user
// cannot run SQL. What it therefore proves is that the migration *says* the right thing; that the
// remote has the migration is a separate fact, confirmed by a deploy and by check BY.
//
// **Why it finds the definition rather than being pointed at a file.** This function is defined by
// `create or replace` in more than one migration, and only the last one applied is the one that
// runs. A test pinned to a path would keep passing while a later migration quietly reinstated the
// old delete-on-any-400 behaviour — the exact class of silent regression this file exists to
// prevent. So it sorts the migrations by filename (which is their apply order, timestamps first)
// and asserts against the final definition, whichever file that turns out to be.
//
// **The defect being pinned.** The function used to delete the whole `mal_accounts` row — the MAL
// tokens with it — on *any* 400 or 401 from MAL's token endpoint. RFC 6749 §5.2 gives
// `invalid_client` and `invalid_request` the same statuses as `invalid_grant`, so a wrong or
// rotated `MAL_CLIENT_ID` unlinked every account that refreshed while it was wrong, and the delete
// was silent, so nothing afterwards could tell that from an ordinary month-old refresh token.
//
// Each assertion below is derived from that reading of §5.2 and from what the caller does with a
// raised exception, never from running the function — which is not runnable from here at all.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const MIGRATIONS = join(__dirname, '..', 'supabase', 'migrations');
const SIGNATURE = 'create or replace function public.mal_refresh_token_if_needed';

/**
 * The body of the last `create or replace` of this function across all migrations, in apply order.
 *
 * Returns the slice from the signature to the `$$;` that closes it, so an assertion about "the
 * function" cannot be satisfied by text in a neighbouring statement or in another migration's
 * older copy of the same function.
 */
function liveDefinition(): { file: string; body: string } {
  const files = readdirSync(MIGRATIONS)
    .filter((name) => name.endsWith('.sql'))
    .sort();
  const owning = files.filter((name) => readFileSync(join(MIGRATIONS, name), 'utf8').includes(SIGNATURE));
  // Two or more is the normal state (the original plus this plan's replacement); zero means the
  // function has been renamed or dropped and every assertion below is meaningless, so it is worth
  // failing loudly rather than vacuously passing on an empty string.
  expect(owning.length).toBeGreaterThan(0);
  const file = owning[owning.length - 1];
  const source = readFileSync(join(MIGRATIONS, file), 'utf8');
  const at = source.indexOf(SIGNATURE);
  const end = source.indexOf('$$;', at);
  return { file, body: source.slice(at, end === -1 ? source.length : end) };
}

const { file, body } = liveDefinition();

describe(`mal_refresh_token_if_needed, as last defined in ${file}`, () => {
  test('deletes the link in exactly one place', () => {
    // The whole fix is that the delete is reached by one condition instead of by a status range.
    // A second delete anywhere in the function means there is a second way to lose the link, and
    // the test below could then be true of only one of them.
    const deletes = body.match(/delete from public\.mal_accounts/g) ?? [];
    expect(deletes).toHaveLength(1);
  });

  test('the delete is guarded by invalid_grant', () => {
    // Derived from RFC 6749 §5.2: `invalid_grant` is the one code that means the refresh token
    // itself will never be accepted again. Everything else at 4xx is about the request or the
    // client, and says nothing about the stored token.
    //
    // The guard is located by slicing backwards from the delete to the nearest `if`, so that the
    // assertion is about the condition actually governing it rather than about `invalid_grant`
    // appearing somewhere in the file (it appears in the header comment too).
    const at = body.indexOf('delete from public.mal_accounts');
    const guard = body.lastIndexOf('if ', at);
    expect(guard).toBeGreaterThan(-1);
    expect(body.slice(guard, at)).toContain("invalid_grant");
  });

  test('the old status-only condition is gone', () => {
    // The literal shape of the bug: `if v_response.status = 400 or v_response.status = 401 then`
    // followed by the delete. SQL comments are stripped before flattening — the original has three
    // lines of comment sitting between the `then` and the `delete`, so a naive flatten matches
    // nothing and passes against the very definition it is meant to reject (observed: this
    // assertion was the one test that stayed green when the old migration was made live).
    const flattened = body.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ');
    expect(flattened).not.toMatch(/status = 400 or v_response\.status = 401 then delete/);
  });

  test('every mal_accounts column reference goes through the `ma` alias', () => {
    // **This is the trap, and it is not hypothetical — it was hit while writing this plan.** A
    // `RETURNS TABLE` column is a PL/pgSQL variable inside the body, and `mal_accounts` has an
    // `access_token` column, so an unqualified reference matches both and Postgres raises
    // `column reference "access_token" is ambiguous` (SQLSTATE 42702) on *every* call. That took
    // down mal-import, mal-push and mal-monthly-sync together once already
    // (20260812010000_fix_mal_refresh_ambiguous_column.sql).
    //
    // The hazard is specific to how this function gets changed: each revision is a whole
    // `create or replace`, so anyone re-deriving the body from the *original* migration silently
    // drops the alias. A deploy succeeds, no test here or anywhere else notices, and the first
    // symptom is every MAL feature failing at once. So the alias is pinned rather than trusted.
    expect(body).toContain('from public.mal_accounts ma');
    expect(body).toContain('delete from public.mal_accounts ma');
    expect(body).toContain('update public.mal_accounts ma');
    expect(body).toContain('returning ma.access_token');
    // And no unqualified reference survives: `access_token` must always be reached as `ma.` or as
    // a `v_`/`p_` variable, never bare. The `select ... into` list is where the original had them.
    const selectInto = body.slice(body.indexOf('select'), body.indexOf('into v_access_token'));
    expect(selectInto).not.toMatch(/(?<![.\w])access_token/);
    expect(selectInto).not.toMatch(/(?<![.\w])refresh_token/);
  });

  test('a 4xx that is not invalid_grant raises instead of deleting', () => {
    // The caller already treats a raised exception as "refresh failed" — that is the 5xx branch's
    // existing contract — so raising is what keeps the row while still telling the caller the
    // refresh did not happen. Returning `(null, false)` here instead would read to the client as
    // "this account has no MAL link", which is the user-visible half of the original defect.
    expect(body).toMatch(/raise exception 'MAL token refresh refused/);
  });

  test('an unparseable body does not delete', () => {
    // Absence of evidence is not `invalid_grant`. MAL's endpoint is a third party's and may answer
    // with an HTML error page from something in front of it; the cast has to be able to fail
    // without taking the link with it.
    expect(body).toContain('exception when others then');
    const at = body.indexOf('exception when others then');
    expect(body.slice(at, at + 120)).toContain('v_error_code := null');
  });

  test('logs the status and the error code', () => {
    // The second half of the fix, and the half that makes the first diagnosable: without this, a
    // kept row and a dead deployment look identical from outside.
    expect(body).toMatch(/raise log '[^']*mal_refresh_token_if_needed[^']*'/);
    const at = body.indexOf('raise log');
    const logLine = body.slice(at, body.indexOf(';', at));
    expect(logLine).toContain('v_response.status');
    expect(logLine).toContain('v_error_code');
  });

  test('logs no token, no user id and no MAL id', () => {
    // CLAUDE.md guardrail #2 for the tokens and #6 for a MAL identifier — the same reason
    // mal-oauth-callback prints nothing at all in its failure path. The cost is that a log line
    // cannot say whose refresh failed, and that is accepted rather than overlooked.
    //
    // Every `raise` in the function is checked, not just the `log`: an exception message is
    // written to the server log too, so a token interpolated into one of those leaks just as
    // surely.
    const raises = body.match(/raise (log|exception|warning|notice)[^;]*/g) ?? [];
    expect(raises.length).toBeGreaterThan(0);
    for (const line of raises) {
      expect(line).not.toContain('v_access_token');
      expect(line).not.toContain('v_refresh_token');
      expect(line).not.toContain('p_user_id');
      expect(line).not.toContain('p_client_id');
      expect(line).not.toContain('mal_user_id');
      // The whole body carries both tokens; interpolating it would leak them even though the
      // identifier names neither.
      expect(line).not.toContain('v_body');
      expect(line).not.toContain('v_json');
    }
  });

  test('the parts that were not meant to change did not', () => {
    // A `create or replace` rewrites the entire function, so the three things this plan was not
    // about are reasserted here: the row lock that serializes two devices refreshing at once, the
    // 5-minute expiry margin, and the rotation write. Dropping any of them would be silent.
    expect(body).toContain('for update');
    expect(body).toContain("now() + interval '5 minutes'");
    expect(body).toContain('update public.mal_accounts');
    // And the transient branch, which must still keep the row.
    expect(body).toMatch(/raise exception 'MAL token refresh failed \(HTTP %\)'/);
  });
});
