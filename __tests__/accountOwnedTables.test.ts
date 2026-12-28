// `delete-account`'s OWNED_TABLES is held to what the migrations actually create — plan 62 step 1,
// prd/48 q2(a)/q3(a).
//
// **The defect this comes from, because it explains the shape.** Eleven tables exist and ten carry
// a `user_id`; OWNED_TABLES listed **eight**. `mal_oauth_sessions` and `mal_session_handoffs` had
// been missing since they were created, and nothing could have noticed: `__tests__/deleteAccount.
// test.ts` has four worthwhile tests and not one of them compares the list to the schema, so the
// list drifts by construction. There was no live leak — both missing tables cascade — but
// `delete-account`'s own header says the sweep exists *so that deletion does not depend on a
// cascade being configured the way it is today*, and it failed at that one job for two tables out
// of ten. A no-op belt is not the finding; a belt with two missing notches nobody can see is.
//
// **And the failure mode is inverted, which is why a drifting list is worth a test rather than a
// comment.** `remaining` is rendered into a sentence the user reads
// (`src/account/accountRepository.ts`). A table absent from the list can never appear in
// `remaining` — so the user is told the deletion was clean *about tables nothing checked*. The
// function reports a guarantee it does not verify.
//
// ─────────────────────────────────────────────────────────────────────────────────────────────────
// ⚠️ **WHAT A GREEN RUN OF THIS FILE DOES NOT PROVE — read this before citing it.** This is prd/48's
// finding 1, which no question in that PRD contained, and it is the reason this header is long.
//
// This test compares a *list of table names* against the tables the migration SQL *declares*. It
// therefore proves that every table is accounted for in writing. It does **not** prove:
//
//   • that the sweep can actually reach a listed table's rows. The defect that genuinely leaves
//     rows behind is a `user_id` that is **null** — such a row cascades from nothing and matches no
//     `.eq('user_id', …)`. The table is listed and the column exists, so this file goes green over
//     it. `NULLABLE_USER_ID` below is the whole of what this file can do about that: it forces the
//     case to be acknowledged *in writing*, so a future nullable-`user_id` table cannot re-create
//     the defect silently. It does not make the sweep work.
//   • that any row was ever deleted. Only the live counts in the SQL editor show that, and for the
//     prune half they are the only evidence there is.
//   • that the migrations are applied on the remote. This reads files on disk.
//
// **That gap is the same defect this plan fixes, one level up**: reporting a clean result over a
// list nothing verifies. So it is written here rather than left for someone to infer from a pass.
// ─────────────────────────────────────────────────────────────────────────────────────────────────
//
// Reading migration SQL from disk is an existing idiom, not a new one —
// `__tests__/markAllWatched.test.ts`'s `read()` helper already does it; this extends it to a
// directory scan.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');

/**
 * Tables the sweep deliberately does **not** touch, each with the reason that earns it.
 *
 * Without this a naive "every table must be listed" fails on `api_cache` immediately — so the map
 * exists to tell *deliberately excluded* apart from *forgotten*, which a bare skip-list would
 * record nothing about (prd/48 q3(a)). A failure below is not a prompt to add an entry here; it is
 * the question of whether an account leaves rows behind, asked again.
 */
const EXCLUDED: Readonly<Record<string, string>> = {
  api_cache:
    'Shared by every account and holding no user data at all — a mirror of MAL\'s public catalogue. It has no `user_id` column to sweep on, and one account\'s deletion wiping a cache everyone else is warming is the same mistake that got `clearApiCache` deleted client-side. `__tests__/deleteAccount.test.ts` asserts the string is absent from the function entirely, which is the stronger form of this entry.',
  discover_call_quota:
    'Swept, but NOT through OWNED_TABLES \u2014 its key is a bucket string rather than a `user_id`, because `mal-discover` is reachable with no session at all and one row (`anon`) belongs to every session-less caller together, which no `references auth.users(id)` can express. Listing it above would fail the "every swept table has a user_id column" test truthfully. `delete-account` deletes `bucket = user:<uuid>` explicitly after the loop, and the test below asserts that line still exists \u2014 so this exclusion cannot quietly become a leak.',
};

/**
 * Tables whose `user_id` is **nullable**, with what actually removes the rows the sweep cannot
 * reach. This is prd/48 finding 1's requirement in executable form: a nullable `user_id` is the
 * one schema shape that defeats the sweep while leaving every other assertion in this file green,
 * so it has to be acknowledged in writing rather than passing silently.
 */
const NULLABLE_USER_ID: Readonly<Record<string, string>> = {
  mal_oauth_sessions:
    'Null for the "sign in with MAL" variant — there is no Supabase session yet when that flow starts (see the nullable `user_id` on `mal_oauth_sessions` in 20260807000002_mal_accounts.sql). Those rows cascade from nothing and match no `.eq(\'user_id\', …)`, so no account deletion can ever reach them. The `prune-oauth-transients` cron job is what removes them, on age rather than on ownership.',
};

/** One `create table` the migrations declare, and whether it carries a sweepable `user_id`. */
interface DeclaredTable {
  readonly name: string;
  /** Null when the table has no `user_id` column at all. */
  readonly userIdNullable: boolean | null;
}

/**
 * Every table the migration SQL creates, with its `user_id` column's nullability.
 *
 * **Keyed on the column *name*, not on the foreign key** (prd/48 q2(a)): a `user_id` that does not
 * reference `auth.users` would still be reported here, so the scan over-reports and forces a
 * written exclusion rather than quietly deciding a column is not really an owner. `primary key`
 * counts as `not null` because it is.
 */
function declaredTables(): DeclaredTable[] {
  const dir = join(repoRoot, 'supabase', 'migrations');
  const out: DeclaredTable[] = [];
  const seen = new Set<string>();

  for (const file of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
    const sql = readFileSync(join(dir, file), 'utf8');
    const creates = /create table (?:if not exists )?public\.(\w+)\s*\(([\s\S]*?)\n\);/g;
    for (let m = creates.exec(sql); m; m = creates.exec(sql)) {
      const [, name, body] = m;
      // A table created twice (`if not exists` across migrations) is one table.
      if (seen.has(name)) continue;
      seen.add(name);
      const column = body
        .split('\n')
        .map((line) => line.trim())
        .find((line) => /^user_id\b/.test(line));
      out.push({
        name,
        userIdNullable: column === undefined ? null : !/\bnot null\b|\bprimary key\b/.test(column),
      });
    }
  }

  // A column added later is still a declaration, and a migration that adds `user_id` to an
  // existing table is exactly how the next instance of this defect would arrive. Caught rather
  // than left to the `create table` form, which is the only shape used today.
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()) {
    const sql = readFileSync(join(dir, file), 'utf8');
    const alters = /alter table (?:if exists )?public\.(\w+)\s+add column (?:if not exists )?user_id\b([^;\n]*)/g;
    for (let m = alters.exec(sql); m; m = alters.exec(sql)) {
      const [, name, rest] = m;
      const existing = out.findIndex((t) => t.name === name);
      const entry = { name, userIdNullable: !/\bnot null\b/.test(rest) };
      if (existing >= 0) out[existing] = entry;
      else out.push(entry);
    }
  }

  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * The table names inside `delete-account`'s `OWNED_TABLES` array, read out of the source.
 *
 * Parsed from the array's own text rather than by scanning the whole file for quoted strings, so a
 * table named only in a comment elsewhere cannot satisfy this — the whole subject here is a list
 * that drifted while the comments around it stayed plausible.
 */
const deleteAccountSource = readFileSync(
  join(repoRoot, 'supabase', 'functions', 'delete-account', 'index.ts'),
  'utf8',
);

function ownedTables(): string[] {
  const array = /const OWNED_TABLES = \[([\s\S]*?)\] as const;/.exec(deleteAccountSource);
  // A rename or a reshape of the declaration must fail loudly: an unparsed array would otherwise
  // read as an empty list and pass nothing while looking green. The standing lesson that an anchor
  // miss looks exactly like a killed mutant.
  expect(array).not.toBeNull();
  return Array.from(array![1].matchAll(/^\s*'(\w+)',/gm), (m) => m[1]).sort();
}

describe('delete-account sweeps every table the migrations create, or says why not', () => {
  it('finds the schema it is meant to be checking', () => {
    // Without this the two assertions below pass vacuously on a parse that matched nothing — the
    // scan would report no tables, OWNED_TABLES would be "complete", and the exclusion would be
    // "not stale" only because nothing was compared. The figures are prd/48's, re-measured when
    // this test was written: eleven tables, ten with a `user_id`.
    const tables = declaredTables();
    expect(tables.length).toBeGreaterThanOrEqual(11);
    expect(tables.filter((t) => t.userIdNullable !== null).length).toBeGreaterThanOrEqual(10);
    expect(ownedTables().length).toBeGreaterThanOrEqual(10);
  });

  it('every declared table is either swept or excluded in writing', () => {
    const swept = new Set(ownedTables());
    const unaccounted = declaredTables()
      .map((t) => t.name)
      .filter((name) => !swept.has(name) && !(name in EXCLUDED));
    // Named, not counted: a count tells whoever reads the failure that something is missing and
    // not which thing, and "which" is the entire content of this defect.
    expect(unaccounted).toEqual([]);
  });

  it('the bucket-keyed table excluded above really is swept, just not through the list', () => {
    // The one EXCLUDED entry whose reason is "it IS swept, elsewhere". Without this the exclusion
    // would be a promise nothing keeps \u2014 exactly the shape this file's header warns about,
    // where a table absent from the sweep can never appear in `remaining`, so the user is told the
    // deletion was clean about something nothing checked.
    expect(deleteAccountSource).toContain("from('discover_call_quota')");
    expect(deleteAccountSource).toContain(".eq('bucket', `user:${userId}`)");
    expect(deleteAccountSource).toContain("remaining.push('discover_call_quota')");
  });

  it('no entry on either list is stale', () => {
    // The other direction, which matters when a table is *dropped*: a name in OWNED_TABLES that
    // no longer exists is a delete against nothing, and an exclusion for a table that is gone is a
    // standing permission nobody reviewed.
    const declared = new Set(declaredTables().map((t) => t.name));
    expect(ownedTables().filter((name) => !declared.has(name))).toEqual([]);
    expect(Object.keys(EXCLUDED).filter((name) => !declared.has(name))).toEqual([]);
  });

  it('every swept table actually has a user_id column to sweep on', () => {
    // The sweep is `.eq('user_id', userId)`. A listed table with no such column does not fail
    // loudly — `isMissingTable` does not cover an undefined *column*, so the error lands in
    // `remaining` and the user is shown a table name with no explanation available to them.
    const nullableOrPresent = new Map(declaredTables().map((t) => [t.name, t.userIdNullable]));
    const withoutColumn = ownedTables().filter((name) => nullableOrPresent.get(name) === null);
    expect(withoutColumn).toEqual([]);
  });

  // Finding 1, in the only form a file like this can enforce. See the header for what it does not
  // establish: this makes the case *stated*, never *handled*.
  it('every nullable user_id is acknowledged, with what reaches those rows instead', () => {
    const nullable = declaredTables()
      .filter((t) => t.userIdNullable === true)
      .map((t) => t.name);
    expect(nullable).toEqual(Object.keys(NULLABLE_USER_ID).sort());
    for (const [table, why] of Object.entries(NULLABLE_USER_ID)) {
      // A reason has to name the thing that removes the rows. The sweep provably cannot, so an
      // entry saying only "nullable by design" would record the defect as if it were the answer.
      expect([table, /prune/i.test(why)]).toEqual([table, true]);
    }
  });
});
