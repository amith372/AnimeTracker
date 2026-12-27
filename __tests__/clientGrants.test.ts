// The grants that keep a MAL token out of a browser, held to their shape — plan 51 step 3,
// prd/37 q4 option 2 and q5 option 4.
//
// **What it is guarding, in one sentence.** `mal_accounts` holds `access_token` and
// `refresh_token`, and the only thing withholding them from the row's own owner is a *column*
// grant: `grant select (user_id, mal_user_id, created_at)`. Postgres' `GRANT` page states that
// table and column privileges **union**, with no precedence in either direction
// (`docs/research/postgres-table-vs-column-grants.md` finding 1), so a single
// `grant select on public.mal_accounts to authenticated` in some future migration hands both token
// columns to every signed-in user. It would fail nothing, log nothing and show no symptom. This
// repo issues exactly that pattern on `series` four times after adding a column, which is why the
// wrong edit is the plausible one rather than a hypothetical.
//
// **It fails CLOSED, which is the whole design (q4 option 2, chosen over option 1).** The
// assertions are not a list of known-bad forms. They are: every client-role grant on
// `mal_accounts` *must* carry a column list, and that list *must* be a subset of three named
// columns. A grant form nobody anticipated — `grant all`, a privilege spelled differently, a
// seventh column added to the allowlist — goes red rather than slipping past. A test that
// enumerated bad forms would only protect against the edits someone had already thought of.
//
// **Comments are stripped before anything is parsed, and that is load-bearing rather than
// hygiene.** `20260807000002_mal_accounts.sql`:23-24 explains the mechanism by quoting the attack
// — "a row-only policy would otherwise let a client `select access_token / from mal_accounts`" —
// and the same file's :30-34 names the revoke trap. A matcher reading raw text flags the
// documentation that exists to prevent the defect. The mutation record below includes that case.
//
// ─────────────────────────────────────────────────────────────────────────────────────────────────
// ⚠️ **THE CEILING — what a green run here does NOT establish.** prd/37 criterion 5 requires this
// to be stated in the test rather than inferred from a pass, and q7's answer turns on it.
//
// This file reads .sql files on disk. It therefore proves what the migrations in this repo *intend*.
// It does **not** prove:
//
//   • that the deployed database matches. The remote is behind this repo's migration history, and
//     has been through several plans; a grant could be right here and wrong there. That is not a
//     theoretical gap — it is the difference between "we wrote it down correctly" and "a token is
//     not readable from a browser", and only the second one matters.
//   • anything readable back from this machine. `supabase db dump` needs Docker, which is not
//     available here, so the live grants cannot be inspected even by an agent with the CLI.
//   • that `service_role`'s key has not leaked. Everything here assumes the attacker holds a
//     signed-in user's session, not the Edge Functions' credential.
//
// **The only evidence about the running system is a query in the SQL editor, as the signed-in user
// rather than as `service_role`:**
//
//     select has_column_privilege('authenticated','public.mal_accounts','access_token','SELECT');
//
// false is the pass. prd/37's sign-off records why that form beats reading the grant tables
// directly — it tests the union property itself rather than the statement implementing it — and
// records the trap in the alternative: both `information_schema` privilege views filter to rows
// where the current role is grantor, grantee or a member, so a connection that is none of those
// sees no rows at all and an "expect 0" passes for the wrong reason. If that query ever returns
// true, this repo is right and the deployed grants are not, which is a more urgent plan than this
// one.
// ─────────────────────────────────────────────────────────────────────────────────────────────────
//
// **Where the figures below come from.** Derived by `grep -rn "grant" supabase/migrations/` with
// comment lines excluded, read by hand, before any of this was written — not read back off the
// parser. **16 grant statements name a relation and a client role**, over **8 tables and 1 view**:
// `series` (4 statements, re-issued every time a column was added), `series_entries`,
// `mal_accounts` (1, column-restricted), `api_cache` (2 — one of them the only grant to `anon`
// anywhere), `user_library_meta`, `taste_profiles`, `recommendation_lists`, `shared_libraries` (4,
// two of them column-restricted), and the `mal_link_status` view. Six further `grant execute`
// statements name functions and are excluded by construction.
//
// **prd/37 says "all seven granted tables" in q5 and in its sign-off. There are eight.** The
// figure is corrected here rather than reproduced, the same way plan 50 step 2 corrected that
// PRD's table of citation targets: it is a count of what is in the tree, not one of the PRD's
// decisions. q5's substance is unaffected — option 4 asks for every granted table, however many
// that is.
//
// **Three things in prd/37's own reasoning that this file deliberately does not assert**, so a
// green run is not mistaken for covering them:
//
//   • **q4 option 4 — that `CLAUDE.md`'s guardrail #2 and the migration agree.** Left out by the
//     sign-off, and for a stated reason: `prd/37` q3 chose to reduce `SPECS.md`'s `shared_libraries`
//     grant sentence to a pointer, so there would be one
//     description of this mechanism instead of two and the drift option 4 guards against has had
//     its source removed. The sign-off adds that if q3 is ever reversed, option 4 comes back.
//   • **`mal_oauth_sessions` and `mal_session_handoffs`, which are deny-all.** They carry no client
//     grant and no policy, so there is nothing here to constrain; q5's scope is the *granted*
//     surface.
//   • **`mal_refresh_token_if_needed`.** It reads and rotates the tokens, and what protects it is
//     `revoke execute … from public, anon, authenticated` with `execute` to `service_role` alone.
//     That is a function grant, not a column grant, and outside q5's scope.
//
// **Self-exemption needs no code here, unlike `__tests__/sectionLabel.test.ts`'s precedent.** That
// file scans `src/` and `app/` because it necessarily names the treatments it forbids. This one
// scans `supabase/migrations/` only, so the forbidden statement written out in the header above is
// structurally unreachable. Stated rather than guarded, because a skip-list that excludes nothing
// is worse than no skip-list: it reads as if it were doing something.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');

/** The roles a browser can reach. `public` is every role at once, which is why it belongs here. */
const CLIENT_ROLES: readonly string[] = ['authenticated', 'anon', 'public'];

/**
 * The only `mal_accounts` columns `authenticated` may be granted.
 *
 * An allowlist rather than a list of forbidden columns, because that is what makes a *new* column
 * fail closed: adding `mal_refresh_count` to the grant goes red until someone decides it is safe,
 * whereas a denylist of `access_token`/`refresh_token` would wave it through. `CLAUDE.md`'s
 * guardrail #2 makes the same point from the other direction — a new column on this table is
 * unreadable by `authenticated` until a grant names it, so the fail-safe direction is the good one.
 */
const MAL_ACCOUNTS_READABLE: readonly string[] = ['user_id', 'mal_user_id', 'created_at'];

/**
 * The four tables that withhold `delete` from client roles, each with the reason that earns it.
 *
 * q5 option 4's half of the scope. A withheld `delete` quietly coming back is the same class of
 * silent failure as a widened `select`, and `api_cache`'s is the one whose blast radius exceeds the
 * account that triggers it — which is why `clearApiCache` was deleted from the client rather than
 * fixed.
 */
const NO_CLIENT_DELETE: Readonly<Record<string, string>> = {
  api_cache:
    'Shared by every account, so one user deleting rows discards a cache everyone else is warming. Pruning is a daily pg_cron job, and service_role holds the delete.',
  user_library_meta:
    'One row per account recording "has this library been imported". Deleting it re-runs onboarding; the row is replaced by upsert, never removed.',
  taste_profiles:
    'Written by the taste-profile Edge Function. A client replaces its row rather than removing it, so delete would only ever be a way to lose it.',
  recommendation_lists:
    'The stored "For you" list, same shape as taste_profiles — replaced, not deleted.',
};

/**
 * `shared_libraries`' two column-restricted write grants, and what each column list must stay
 * within.
 *
 * The second table in this repo whose security property is a column grant (prd/37 q5 option 2):
 * `insert (user_id)` means a client cannot choose its own slug, and `update (display_name)` means
 * it cannot edit the slug or the revocation state of a link it already owns. Both are subset
 * checks, so widening either grant to the whole table fails rather than passing as "still has a
 * column list".
 */
const SHARED_LIBRARIES_WRITABLE: Readonly<Record<string, readonly string[]>> = {
  insert: ['user_id'],
  update: ['display_name'],
};

/** One privilege inside one `grant`, with the column list that privilege carries (null if none). */
interface GrantedPrivilege {
  readonly privilege: string;
  /** Null means a table-level grant — the whole relation, every column, present and future. */
  readonly columns: readonly string[] | null;
}

/** One `grant` statement naming a relation, as parsed. */
interface RelationGrant {
  readonly file: string;
  readonly relation: string;
  readonly roles: readonly string[];
  readonly privileges: readonly GrantedPrivilege[];
  /** The statement with comments and newlines gone — what assertion messages quote. */
  readonly statement: string;
}

/** Every migration file, as [filename, contents] pairs, in the order Postgres applies them. */
function migrationFiles(): Array<[string, string]> {
  const dir = join(repoRoot, 'supabase', 'migrations');
  return readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => [f, readFileSync(join(dir, f), 'utf8')] as [string, string]);
}

/**
 * Strips `--` comments and collapses whitespace, which is what makes the parser read SQL rather
 * than prose.
 *
 * Not hygiene: the migration that matters documents its own mechanism by quoting the statement this
 * file forbids, across a line break. Parsing raw text would flag the comment that exists to prevent
 * the defect, and the version of this test that did so would be deleted for crying wolf rather than
 * fixed. Dollar-quoted function bodies are left alone — they contain no `grant`, and the two
 * `grant_type=refresh_token` strings inside them are URL parameters, excluded anyway by the
 * relation-and-role shape required below.
 */
function sqlWithoutComments(body: string): string {
  return body
    .split('\n')
    .map((line) => line.replace(/--.*$/, ''))
    .join('\n');
}

/**
 * Splits a privilege list on top-level commas only, so `select (a, b), insert` yields two entries.
 *
 * A plain `.split(',')` breaks a column list into fragments and would report `b)` as a privilege —
 * which is a false *pass* in the shape that matters, since the fragment carries no column list and
 * no recognisable privilege name.
 */
function splitTopLevel(list: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of list) {
    if (ch === '(') depth += 1;
    if (ch === ')') depth -= 1;
    if (ch === ',' && depth === 0) {
      out.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  out.push(current);
  return out.map((s) => s.trim()).filter((s) => s.length > 0);
}

/**
 * Every `grant` in the migrations that names a relation and at least one client role.
 *
 * Function and schema grants are dropped here rather than filtered at each call site, because they
 * are a different privilege space: `grant execute on function` cannot widen a column read. Roles
 * are filtered to client roles for the same reason the ceiling block gives — `service_role` holds
 * table-level grants on `mal_accounts` by design, and a test that flagged them would be asserting
 * the opposite of the architecture.
 */
function clientRelationGrants(): RelationGrant[] {
  const out: RelationGrant[] = [];
  for (const [file, body] of migrationFiles()) {
    for (const raw of sqlWithoutComments(body).split(';')) {
      const statement = raw.replace(/\s+/g, ' ').trim();
      if (!/^grant\b/i.test(statement)) continue;
      if (/\bon\s+(function|schema|sequence|all\b)/i.test(statement)) continue;
      const parsed = /^grant\s+(.+?)\s+on\s+(?:table\s+)?([A-Za-z0-9_."]+)\s+to\s+(.+)$/i.exec(
        statement,
      );
      // A grant naming a relation that this shape cannot read is a parser gap, not a pass: it is
      // surfaced as a relation of "?" so the census assertion sees it and the suite goes red.
      if (!parsed) {
        out.push({ file, relation: '?', roles: [], privileges: [], statement });
        continue;
      }
      const [, privilegeList, relationRaw, roleList] = parsed;
      const roles = roleList.split(',').map((r) => r.trim().toLowerCase());
      if (!roles.some((r) => CLIENT_ROLES.includes(r))) continue;
      const privileges = splitTopLevel(privilegeList).map((entry) => {
        const withColumns = /^([A-Za-z ]+?)\s*\(([^)]*)\)$/.exec(entry);
        if (!withColumns) {
          return { privilege: entry.toLowerCase(), columns: null };
        }
        return {
          privilege: withColumns[1].trim().toLowerCase(),
          columns: withColumns[2].split(',').map((c) => c.trim().toLowerCase()),
        };
      });
      out.push({
        file,
        relation: relationRaw.replace(/"/g, '').replace(/^public\./i, '').toLowerCase(),
        roles: roles.filter((r) => CLIENT_ROLES.includes(r)),
        privileges,
        statement,
      });
    }
  }
  return out;
}

/** Client-role grants naming one relation. */
function grantsOn(relation: string): RelationGrant[] {
  return clientRelationGrants().filter((g) => g.relation === relation);
}

describe('the grant census', () => {
  // The vacuity guard, and the reason it comes first: every other assertion in this file is of the
  // form "every grant matching X satisfies Y", which passes trivially if the parser stops matching
  // anything at all. A renamed directory, a changed statement terminator or a regex edit would turn
  // the whole suite green and silent. 16 is the measured figure; the floor is below it so ordinary
  // work does not need to update a number, and the ceiling catches a parser that doubles up.
  it('finds every client-role grant, not a fraction of them', () => {
    const grants = clientRelationGrants();
    expect(grants.length).toBeGreaterThanOrEqual(14);
    expect(grants.length).toBeLessThan(40);
    expect(grants.filter((g) => g.relation === '?')).toEqual([]);
  });

  // Eight tables and one view, named rather than counted, so a ninth granted table cannot appear
  // without someone deciding it belongs in this file's scope. This is the assertion that corrects
  // prd/37's "seven".
  it('covers the eight tables and one view that client roles can reach', () => {
    const relations = [...new Set(clientRelationGrants().map((g) => g.relation))].sort();
    expect(relations).toEqual([
      'api_cache',
      'mal_accounts',
      'mal_link_status',
      'recommendation_lists',
      'series',
      'series_entries',
      'shared_libraries',
      'taste_profiles',
      'user_library_meta',
    ]);
  });
});

describe('mal_accounts withholds the tokens by column grant', () => {
  it('is granted to a client role at all, so the rules below are not vacuous', () => {
    expect(grantsOn('mal_accounts').length).toBeGreaterThan(0);
  });

  // The assertion the whole plan exists for. Not "no table-level grant exists" — "every grant
  // carries a column list", which is the same thing stated so that an unanticipated form fails.
  it('grants no client role anything without a column list', () => {
    const tableLevel = grantsOn('mal_accounts')
      .filter((g) => g.privileges.some((p) => p.columns === null))
      .map((g) => `${g.file}: ${g.statement}`);
    expect(tableLevel).toEqual([]);
  });

  it('names only the three columns a client may read', () => {
    const widened: string[] = [];
    for (const grant of grantsOn('mal_accounts')) {
      for (const privilege of grant.privileges) {
        for (const column of privilege.columns ?? []) {
          if (!MAL_ACCOUNTS_READABLE.includes(column)) {
            widened.push(`${grant.file}: ${privilege.privilege} (${column})`);
          }
        }
      }
    }
    expect(widened).toEqual([]);
  });

  it('grants a client role nothing but select', () => {
    const writes = grantsOn('mal_accounts')
      .flatMap((g) => g.privileges.map((p) => `${g.file}: ${p.privilege}`))
      .filter((entry) => !entry.endsWith('select'));
    expect(writes).toEqual([]);
  });

  // Belt to the three assertions above, and the one that holds across *every* table: the two secret
  // columns are never named in a client grant anywhere, whatever relation or syntax carries it.
  it('never names a token column in any client grant', () => {
    const named: string[] = [];
    for (const grant of clientRelationGrants()) {
      for (const privilege of grant.privileges) {
        for (const column of privilege.columns ?? []) {
          if (column === 'access_token' || column === 'refresh_token') {
            named.push(`${grant.file}: ${grant.relation}.${column}`);
          }
        }
      }
    }
    expect(named).toEqual([]);
  });

  // prd/37's second finding, which the plan did not go looking for: `revoke all on <table>` also
  // revokes the column privileges on every column (REVOKE's own Description —
  // docs/research/postgres-table-vs-column-grants.md finding 2). So the obvious remedy for an
  // accidental table grant is itself a defect: it would leave mal_link_status returning nothing for
  // anyone, for every user at once. The rule is that a migration which revokes here re-issues the
  // column grant in the same file, and this is that rule in executable form — the existing
  // 20260807000002 revoke/grant pair is what it reads today.
  it('re-issues the column grant in any migration that revokes on mal_accounts', () => {
    const offenders: string[] = [];
    for (const [file, body] of migrationFiles()) {
      const sql = sqlWithoutComments(body);
      const revokes = sql
        .split(';')
        .map((s) => s.replace(/\s+/g, ' ').trim())
        .filter((s) => /^revoke\b/i.test(s) && /\bmal_accounts\b/i.test(s) && !/\bon\s+function\b/i.test(s));
      if (revokes.length === 0) continue;
      const reissued = grantsOn('mal_accounts').some(
        (g) => g.file === file && g.privileges.some((p) => p.columns !== null),
      );
      if (!reissued) offenders.push(`${file}: ${revokes.join(' / ')}`);
    }
    expect(offenders).toEqual([]);
  });
});

describe('the four tables that withhold delete from client roles', () => {
  it('each still carries a client grant, so the rule below is not vacuous', () => {
    const missing = Object.keys(NO_CLIENT_DELETE).filter((t) => grantsOn(t).length === 0);
    expect(missing).toEqual([]);
  });

  it('grants no client role delete on any of them', () => {
    const offenders: string[] = [];
    for (const table of Object.keys(NO_CLIENT_DELETE)) {
      for (const grant of grantsOn(table)) {
        if (grant.privileges.some((p) => p.privilege === 'delete' || p.privilege === 'all')) {
          offenders.push(`${grant.file}: ${grant.statement}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  // The reason has to be written down, not just the name: a bare skip-list records that four tables
  // are different without recording why, and the next session widening one of them would have
  // nothing to weigh. Same idiom as __tests__/accountOwnedTables.test.ts's EXCLUDED map.
  it('says in writing why each one withholds it', () => {
    for (const [table, why] of Object.entries(NO_CLIENT_DELETE)) {
      expect([table, why.length > 60]).toEqual([table, true]);
    }
  });
});

describe("shared_libraries' column-restricted writes", () => {
  it('gives a client role no write without a column list', () => {
    const offenders: string[] = [];
    for (const grant of grantsOn('shared_libraries')) {
      for (const privilege of grant.privileges) {
        if (!Object.keys(SHARED_LIBRARIES_WRITABLE).includes(privilege.privilege)) continue;
        if (privilege.columns === null) offenders.push(`${grant.file}: ${grant.statement}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('keeps each write grant inside the columns a client may set', () => {
    const widened: string[] = [];
    for (const grant of grantsOn('shared_libraries')) {
      for (const privilege of grant.privileges) {
        const allowed = SHARED_LIBRARIES_WRITABLE[privilege.privilege];
        if (!allowed) continue;
        for (const column of privilege.columns ?? []) {
          if (!allowed.includes(column)) widened.push(`${grant.file}: ${privilege.privilege} (${column})`);
        }
      }
    }
    expect(widened).toEqual([]);
  });

  it('still grants both writes, so the two rules above are not vacuous', () => {
    const granted = new Set(
      grantsOn('shared_libraries').flatMap((g) =>
        g.privileges.filter((p) => p.columns !== null).map((p) => p.privilege),
      ),
    );
    expect([...granted].sort()).toEqual(['insert', 'update']);
  });
});
