// Reads `mal-monthly-sync`'s source and the sweep-rotation migration, the way
// `__tests__/monthlySyncOwner.test.ts` reads the same function and `__tests__/clientGrants.test.ts`
// reads migrations — a service_role function against a real Postgres, with no harness here (Jest
// covers pure `src/domain/`; a local Supabase needs Docker, which is not running on this machine,
// and the user cannot run SQL).
//
// **The bug, and why no check a person can run would find it.** The cron swept accounts in
// `user_id` order and each account's series in no order at all, under a 120-second budget. When the
// budget ran out the sweep stopped and the next run **started from the same place** — so the
// accounts at the far end of that order, and the series at the far end of a long library, were
// never swept. Not late: never, month after month. And every observable thing about a run looked
// correct, because the accounts that *were* swept were swept properly and the log line honestly
// said it had stopped early. The starvation is only visible by comparing two runs a month apart,
// which is not a check anybody can be asked to perform.
//
// **What is asserted, and what is deliberately not.** This cannot execute the sweep, so it pins the
// four structural facts the fix consists of — the two orderings, and that both levels stamp on
// *every* attempted unit rather than only on success. The last of those is the one most likely to
// be "simplified" later by someone who reads the `finally` as redundant, so it is asserted as the
// `finally` and not merely as the call being present somewhere.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const root = join(__dirname, '..');
const source = readFileSync(join(root, 'supabase', 'functions', 'mal-monthly-sync', 'index.ts'), 'utf8');

/**
 * The statement a `.from('<table>')` begins, up to its terminating semicolon, picking the one whose
 * text contains `marker`.
 *
 * **The marker is not optional sugar.** This file now holds four `series` statements (the eligible
 * read, the new-season write and two stamps) and two `mal_accounts` ones (the cron's select and the
 * account stamp's update), so "the first `.from('mal_accounts')`" is the *stamp*, not the query
 * under test — which is how the first draft of this test asserted the ordering against an `update`
 * and failed for the right reason by accident. A file-level `toContain` would be worse still: it
 * would pass with the ordering on any one of the six.
 */
function statement(table: string, marker: string): string {
  const needle = `.from('${table}')`;
  for (let at = source.indexOf(needle); at !== -1; at = source.indexOf(needle, at + 1)) {
    const end = source.indexOf(';', at);
    const text = source.slice(at, end === -1 ? source.length : end);
    if (text.includes(marker)) return text;
  }
  throw new Error(`no ${needle} statement containing ${marker}`);
}

describe('the cron sweeps accounts oldest-first', () => {
  const accounts = statement('mal_accounts', "select('user_id')");

  test('orders by last_swept_at, nulls first', () => {
    // `nullsFirst` is not decoration: without it a newly linked account sorts behind everyone who
    // has ever been swept, so the account most in need of a first sweep waits out a whole rotation.
    // On the first run after the migration *every* row is null, so this is also what makes that
    // run behave like the old one instead of ordering arbitrarily.
    expect(accounts).toContain("order('last_swept_at'");
    expect(accounts).toContain('nullsFirst: true');
    expect(accounts).toContain('ascending: true');
  });

  test('keeps a unique tiebreaker, so the log ordinal still names something stable', () => {
    // The old `.order('user_id')` had a stated reason that survives the change — the per-account
    // log line names "account 7 of 12" and an ordinal means nothing without a total order
    // (prd/52's sign-off finding 5). Timestamps tie, most obviously on the first run, so the
    // tiebreaker is load-bearing rather than inherited.
    expect(accounts).toContain("order('user_id'");
    expect(accounts.indexOf("order('last_swept_at'")).toBeLessThan(accounts.indexOf("order('user_id'"));
  });

  test('the bare user_id ordering is gone', () => {
    // The literal shape of the bug. Asserted whitespace-insensitively and against the *statement*,
    // since `user_id` appears all over this file for unrelated reasons.
    expect(accounts.replace(/\s+/g, '')).not.toContain(".select('user_id').order('user_id')");
  });
});

describe('each account sweeps its series oldest-first', () => {
  // The eligible-series read is the `series` statement that filters on `manual_status`; the file's
  // other `series` statements are the new-season write and the two stamps.
  const eligible = statement('series', 'manual_status');

  test('orders by last_swept_at then id', () => {
    // This read had **no `order` at all**, which is the worse half of the bug: an unordered read
    // can return rows in a different order on consecutive runs, so a budget-truncated sweep was not
    // merely restarting from the top, it was restarting from an arbitrary place.
    expect(eligible).toContain("order('last_swept_at'");
    expect(eligible).toContain('nullsFirst: true');
    expect(eligible).toContain("order('id'");
    expect(eligible.indexOf("order('last_swept_at'")).toBeLessThan(eligible.indexOf("order('id'"));
  });
});

describe('every attempted unit is stamped, not only the successful ones', () => {
  test('a series is stamped after the attempt, outside the try/catch that classifies it', () => {
    // The decisive property. Stamping only successes leaves a series that fails every run
    // permanently at the head of its own rotation, spending budget every month and starving
    // everything behind it — the same starvation, one level in. So the stamp must sit after the
    // `catch` that turns a throw into an `incomplete` outcome, not inside the `try`.
    const loopAt = source.indexOf('for (const row of eligible)');
    expect(loopAt).toBeGreaterThan(-1);
    const stampAt = source.indexOf('await markSeriesSwept(row.id)', loopAt);
    const catchAt = source.indexOf('} catch (e) {', loopAt);
    expect(stampAt).toBeGreaterThan(-1);
    expect(catchAt).toBeGreaterThan(-1);
    expect(stampAt).toBeGreaterThan(catchAt);
  });

  test('an account is stamped in a finally, so success and failure cannot drift', () => {
    // Written as `finally` rather than in both branches on purpose: two call sites are two things
    // to remember, and the failure branch is the one a later edit drops. This assertion is what
    // stops the `finally` being "simplified" into the success path.
    const finallyAt = source.indexOf('} finally {');
    expect(finallyAt).toBeGreaterThan(-1);
    const block = source.slice(finallyAt, source.indexOf('}', source.indexOf('await markAccountSwept', finallyAt)));
    expect(block).toContain('await markAccountSwept(user_id)');
  });

  test('the account stamp is reached only for an account the run attempted', () => {
    // The budget check `break`s before the `try`, so an account the run never got to is not
    // stamped and keeps the head of the next run's order. If the stamp ever moved above that
    // check, a budget-expired run would stamp every remaining account as swept and the starvation
    // would come back inverted — the untouched accounts going to the back of the queue.
    const loopAt = source.indexOf('for (const [index, { user_id }] of accounts.entries())');
    expect(loopAt).toBeGreaterThan(-1);
    const breakAt = source.indexOf('break;', loopAt);
    const tryAt = source.indexOf('try {', loopAt);
    const stampAt = source.indexOf('await markAccountSwept(user_id)', loopAt);
    expect(breakAt).toBeLessThan(tryAt);
    expect(tryAt).toBeLessThan(stampAt);
  });

  test('neither stamp can fail the sweep', () => {
    // Both helpers swallow their own error, because the caller's result is about MyAnimeList: a
    // sweep that found a new season must not report failure because a bookkeeping write missed.
    // The cost — the row keeps its place and is retried next month — is the old behaviour for one
    // row, which is strictly better than losing the finding.
    for (const fn of ['markSeriesSwept', 'markAccountSwept']) {
      const at = source.indexOf(`async function ${fn}`);
      expect(at).toBeGreaterThan(-1);
      const body = source.slice(at, source.indexOf('\n}', at));
      expect(body).toContain('if (error)');
      expect(body).not.toContain('throw');
    }
  });

  test('the stamps name no user id or series title in their logs', () => {
    // The log convention this function already follows — its per-account line names an ordinal
    // rather than a user id (prd/52's sign-off finding 5). A series id is an internal uuid and is
    // named; a MAL id or a title would not be.
    const at = source.indexOf('async function markAccountSwept');
    const body = source.slice(at, source.indexOf('\n}', at));
    const log = body.slice(body.indexOf('console.error'));
    expect(log).not.toContain('${userId}');
  });
});

describe('the migration', () => {
  const file = readdirSync(join(root, 'supabase', 'migrations'))
    .filter((n) => n.endsWith('.sql'))
    .find((n) => n.includes('sweep_rotation'));
  const sql = readFileSync(join(root, 'supabase', 'migrations', file as string), 'utf8');

  test('adds the column to both tables', () => {
    expect(sql).toContain('alter table public.mal_accounts add column if not exists last_swept_at timestamptz');
    expect(sql).toContain('alter table public.series add column if not exists last_swept_at timestamptz');
  });

  test('issues no grant on mal_accounts — guardrail #2', () => {
    // **The assertion that matters most in this file.** `mal_accounts`' tokens are withheld by a
    // *column* grant naming three columns, and table and column privileges UNION with no
    // precedence — so a single `grant select on public.mal_accounts` here would hand both token
    // columns to every signed-in user, silently, with nothing else going red. A new column is
    // unreadable by `authenticated` until a grant names it, which is the fail-safe direction, and
    // nothing client-side wants this value.
    //
    // `__tests__/clientGrants.test.ts` holds the general form of this rule; this is the specific
    // one for the migration that adds the column, because the temptation to "make the new column
    // readable" belongs to this file.
    // Comments stripped first. This migration's own header *quotes* the forbidden statement in
    // order to warn against it, so asserting over raw text fails on the warning — the same
    // comment-versus-code trap `announcedControls.test.ts` records, and the reason that file reads
    // stripped source.
    const code = sql.replace(/--[^\n]*/g, '');
    expect(code).not.toMatch(/grant[^;]*on\s+public\.mal_accounts/i);
    expect(code).not.toMatch(/revoke[^;]*on\s+public\.mal_accounts/i);
  });

  test('the columns are nullable with no default', () => {
    // Nullable-with-no-default is what makes this deployable without a backfill: every existing row
    // reads as "never swept", `nulls first` puts them all at the front, and the first run after the
    // migration behaves exactly as the old one did while establishing the rotation as it goes. A
    // `default now()` would mark every row as just-swept and skip a whole cycle.
    expect(sql).not.toMatch(/last_swept_at\s+timestamptz[^;]*not null/i);
    expect(sql).not.toMatch(/last_swept_at\s+timestamptz[^;]*default/i);
  });

  test('indexes both orderings in the direction they are read', () => {
    // The series index leads with `user_id` because the query is always "oldest-swept series for
    // one user" — without it Postgres sorts a per-account scan, and the cost of that grows with
    // library size, which is the dimension that actually grows here.
    expect(sql).toContain('on public.series (user_id, last_swept_at asc nulls first, id asc)');
    expect(sql).toContain('on public.mal_accounts (last_swept_at asc nulls first, user_id asc)');
  });
});
