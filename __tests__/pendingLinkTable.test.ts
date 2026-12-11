// Plan 80 step 1 (prd/80, signed 2026-12-11): the shape of `mal_pending_links` and the binding-hash
// columns, held to what the migration actually declares.
//
// **WHY A TEST AT ALL, when the subject is DDL nobody can run here.** Every property this file
// pins fails *silently*. A stray `grant select … to authenticated` on this table would hand every
// signed-in user a ten-minute window onto somebody else's MAL access and refresh tokens, with no
// test red, nothing logged and no symptom in the app — which is the exact failure mode CLAUDE.md's
// guardrail #2 describes for `mal_accounts`, one table over. The user has no SQL editor and there
// is no staging database, so reading the migration text is the only check available before the
// push. Reading migration SQL from disk is an existing idiom here (`accountOwnedTables.test.ts`,
// `sweepRotation.test.ts`, `markAllWatched.test.ts`:285-288).
//
// **WHAT A GREEN RUN DOES NOT PROVE.** That the migration is applied on the remote; that the live
// grants match the file (only `has_table_privilege` in the SQL editor shows that); or that the
// functions enforce the binding — steps 3 to 6 own that, and their own tests will.
//
// ⚠️ **Comments are stripped before every match, and that is load-bearing rather than tidy.** This
// migration's header *quotes* `grant select` in order to forbid it, and quotes
// `public.mal_accounts` in order to say it is not touched. Matching raw text would therefore find
// the warning and call it the violation. Three files in this repo have now hit that trap
// (`sweepRotation.test.ts` was the last), so it is stated here rather than rediscovered.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const migrationPath = 'supabase/migrations/20261211010000_mal_pending_links.sql';
const raw = readFileSync(join(repoRoot, migrationPath), 'utf8');

/** The migration with every `--` line comment removed, so a warning cannot be read as a statement. */
const sql = raw
  .split('\n')
  .map((line) => line.replace(/--.*$/, ''))
  .join('\n');

/** The `create table` body for mal_pending_links, between its opening paren and the closing `);`. */
const tableBody = (): string => {
  const start = sql.indexOf('create table if not exists public.mal_pending_links');
  expect(start).toBeGreaterThan(-1);
  const open = sql.indexOf('(', start);
  const close = sql.indexOf(');', open);
  expect(close).toBeGreaterThan(open);
  return sql.slice(open, close);
};

describe('mal_pending_links is unreadable by any client role', () => {
  it('enables row level security', () => {
    expect(sql).toContain('alter table public.mal_pending_links enable row level security');
  });

  it('revokes everything from the two client roles', () => {
    expect(sql).toContain('revoke all on public.mal_pending_links from authenticated, anon');
  });

  // The whole point. Deny-all here is right *because* this table needs nothing readable by a
  // client — unlike mal_accounts, where a column grant is required to keep mal_link_status working.
  it('grants nothing to authenticated or anon, which is the mechanism', () => {
    const grants = sql.split('\n').filter((l) => /^\s*grant\b/.test(l));
    expect(grants.length).toBeGreaterThan(0);
    for (const grant of grants) {
      expect(grant).not.toMatch(/\bauthenticated\b/);
      expect(grant).not.toMatch(/\banon\b/);
    }
  });

  it('creates no RLS policy, since no client role should match one', () => {
    expect(sql).not.toMatch(/create policy[\s\S]*mal_pending_links/);
  });

  it('still grants the four DML verbs to service_role, which RLS bypass alone does not cover', () => {
    expect(sql).toContain(
      'grant select, insert, update, delete on public.mal_pending_links to service_role',
    );
  });
});

describe('guardrail #2: this migration does not touch mal_accounts privileges', () => {
  // CLAUDE.md names a bare `grant select on public.mal_accounts` as *the* plausible wrong edit,
  // because table and column privileges union with no precedence in either direction — one such
  // statement hands both token columns to every signed-in user. A revoke is the mirror trap.
  it('issues no grant and no revoke naming mal_accounts', () => {
    const statements = sql.split('\n').filter((l) => /^\s*(grant|revoke)\b/.test(l));
    for (const statement of statements) {
      expect(statement).not.toContain('mal_accounts');
    }
  });
});

describe('the columns', () => {
  it('owns the row to an account with a NOT NULL user_id, so the sweep can reach it', () => {
    // Not a tidy-up: a null owner cascades from nothing and matches no `.eq('user_id', …)`, which
    // is what makes mal_oauth_sessions' rows permanently unreachable by delete-account. prd/80 q2
    // ("sign-in keeps the handoff shape") is what makes NOT NULL possible here.
    expect(tableBody()).toMatch(
      /user_id uuid not null references auth\.users\(id\) on delete cascade/,
    );
  });

  it('stores the binding hash and requires it', () => {
    expect(tableBody()).toMatch(/binding_hash text not null/);
  });

  it('holds both MAL tokens, which is why delete-account must list it', () => {
    const body = tableBody();
    expect(body).toMatch(/access_token text not null/);
    expect(body).toMatch(/refresh_token text not null/);
    const deleteAccount = readFileSync(
      join(repoRoot, 'supabase/functions/delete-account/index.ts'),
      'utf8',
    );
    expect(deleteAccount).toContain("'mal_pending_links'");
  });

  it('carries the atomic-claim pair: a used flag and an expiry', () => {
    const body = tableBody();
    expect(body).toMatch(/used boolean not null default false/);
    expect(body).toMatch(/expires_at timestamptz not null default/);
  });

  // 10 minutes, against mal_session_handoffs' 2: the window is "MAL redirected, now come back to
  // us", and a cold native app resuming from a browser hand-off can take a while.
  it('gives the finalize window ten minutes', () => {
    expect(tableBody()).toContain("interval '10 minutes'");
  });
});

describe('the binding hash on the two existing transients', () => {
  it('adds the column to both', () => {
    expect(sql).toContain(
      'alter table public.mal_oauth_sessions add column if not exists binding_hash text',
    );
    expect(sql).toContain(
      'alter table public.mal_session_handoffs add column if not exists binding_hash text',
    );
  });

  // Deliberately nullable: a row written by the OLD mal-oauth-start is in flight across the
  // deploy and has no hash. NOT NULL would reject the column add on a non-empty table, and a
  // default would be a hash of nothing that a later reader could mistake for a real one. The
  // functions enforce presence instead — so if someone "tightens" this, the deploy is what breaks.
  it('leaves both nullable, with enforcement in the functions instead', () => {
    const adds = sql.split('\n').filter((l) => l.includes('add column if not exists binding_hash'));
    expect(adds).toHaveLength(2);
    for (const add of adds) {
      expect(add).not.toMatch(/not null/);
      expect(add).not.toMatch(/default/);
    }
  });
});

describe('the prune job', () => {
  // One job, updated in place: cron.schedule keys on the name, which is why 20261127000000 has no
  // unschedule guard and why re-issuing the whole call is how a third table gets added.
  it('keeps the existing job name rather than adding a second job', () => {
    expect(sql).toContain("'prune-oauth-transients'");
    expect(sql.match(/cron\.schedule/g) ?? []).toHaveLength(1);
    expect(sql).not.toContain('cron.unschedule');
  });

  it('prunes all three transients, the new table included', () => {
    const start = sql.indexOf('cron.schedule');
    const body = sql.slice(start);
    for (const table of [
      'public.mal_oauth_sessions',
      'public.mal_session_handoffs',
      'public.mal_pending_links',
    ]) {
      expect(body).toContain(`delete from ${table} where expires_at < now() - interval '1 day'`);
    }
  });
});
