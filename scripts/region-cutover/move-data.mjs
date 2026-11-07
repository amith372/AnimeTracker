#!/usr/bin/env node
/**
 * move-data.mjs — copy one account's six tables from the old Supabase project to the new one,
 * remapping `user_id` as it writes. Driven by wizard.sh stages 13-15 (plan 25 step 1); it is not
 * meant to be run by hand, though nothing stops you if the six env vars below are set.
 *
 * WHY THIS EXISTS AT ALL, rather than `supabase db dump`, which is what prd/8-closer-region.md
 * §8 step 6 says: that command shells out to a Docker pg_dump, and the only machine that will ever
 * run this cutover has neither Docker nor pg_dump installed. The alternative was installing
 * Postgres client tools and handling a direct-database password for six small tables belonging to
 * one real account. Signed off 2026-11-07 in favour of this.
 *
 * WHAT IT MOVES, and why only this much (prd/8-closer-region.md §4):
 *   series, series_entries, user_library_meta, taste_profiles, recommendation_lists,
 *   shared_libraries — the six tables holding what the user would miss. Everything else is left
 *   behind deliberately: `mal_accounts` (live MAL refresh tokens, which guardrail #2 keeps under
 *   server-only custody — a re-link costs one OAuth round trip), `api_cache` (shared, disposable,
 *   30-day TTL, refills itself), `model_call_quota` (a per-user-per-day ceiling; not moving it
 *   grants the account one fresh day's allowance, which is the whole consequence), and every
 *   anonymous guest account's rows (temporary by design — which is also what makes a single-uuid
 *   remap enough instead of a mapping table).
 *
 * THE ONE INVARIANT: primary keys come across verbatim. `series_entries.series_id` is an FK to
 * `series.id`, and `watched_arc_keys`/`genres`/`profile` are jsonb blobs the app reads back by
 * shape. Only `user_id` changes, and only because `auth.users` cannot be carried between two
 * Supabase platform versions (§3). Everything else is written exactly as it was read.
 *
 * Both service_role keys come in by environment and are never logged — guardrail: no secrets in
 * logs. They bypass RLS, which is the only way to read another uuid's rows at all.
 */

import { createClient } from '@supabase/supabase-js';

// Insertion order matters for exactly one pair: series before series_entries, because
// series_entries.series_id is an FK. The other four are independent of everything.
const TABLES = [
  { name: 'series', orderBy: 'id' },
  { name: 'series_entries', orderBy: 'id' },
  { name: 'user_library_meta', orderBy: 'user_id' },
  { name: 'taste_profiles', orderBy: 'user_id' },
  { name: 'recommendation_lists', orderBy: 'user_id' },
  { name: 'shared_libraries', orderBy: 'user_id' },
];

const PAGE = 1000; // Supabase's REST reads cap a response; paging is not optional on `series_entries`.
const BATCH = 200; // Keeps one failed insert's blast radius small and its error message readable.

/** Reads one required environment variable, or stops with the name of the one that is missing. */
function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`\n  Missing ${name}. wizard.sh passes all six; set them by hand only if you`);
    console.error('  are running this outside the wizard.\n');
    process.exit(2);
  }
  return value;
}

/** A service_role client with no session persistence — this is a one-shot script, not an app. */
function client(url, key) {
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/**
 * Exact row count for one uuid in one table. `head: true` asks Postgres for the count without
 * transferring the rows, which is what makes the before/after comparison cheap enough to print
 * for all six tables twice.
 */
async function countForUser(db, table, userId) {
  const { count, error } = await db
    .from(table)
    .select('user_id', { count: 'exact', head: true })
    .eq('user_id', userId);
  if (error) throw new Error(`count ${table}: ${error.message}`);
  return count ?? 0;
}

/** Exact row count for a whole table, regardless of owner — used to show what is left behind. */
async function countAll(db, table) {
  const { count, error } = await db.from(table).select('*', { count: 'exact', head: true });
  if (error) throw new Error(`count ${table} (all): ${error.message}`);
  return count ?? 0;
}

/**
 * Every row of one table belonging to one uuid, paged. Ordered by a stable column so the pages
 * cannot overlap or skip — an unordered paged read is allowed to return the same row twice.
 */
async function readAll(db, { name, orderBy }, userId) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db
      .from(name)
      .select('*')
      .eq('user_id', userId)
      .order(orderBy, { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`read ${name}: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

/** The only transformation in the whole script. See the header's invariant. */
function remap(rows, newUserId) {
  return rows.map((row) => ({ ...row, user_id: newUserId }));
}

/** Writes one table in batches, so a failure names a batch rather than a table of unknown state. */
async function writeAll(db, table, rows) {
  for (let i = 0; i < rows.length; i += BATCH) {
    const batch = rows.slice(i, i + BATCH);
    const { error } = await db.from(table).insert(batch);
    if (error) {
      throw new Error(
        `write ${table} rows ${i}-${i + batch.length - 1}: ${error.message}\n` +
          `  ${i} row(s) of ${table} were written before this. The old project is untouched.`,
      );
    }
  }
}

function heading(text) {
  console.log(`\n  ${text}`);
  console.log(`  ${'─'.repeat(text.length)}`);
}

function row(label, ...cells) {
  console.log(`    ${label.padEnd(22)}${cells.map((c) => String(c).padStart(10)).join('')}`);
}

async function main() {
  const apply = process.argv.includes('--apply');
  const force = process.argv.includes('--force');

  const oldDb = client(requireEnv('OLD_SUPABASE_URL'), requireEnv('OLD_SERVICE_ROLE_KEY'));
  const newDb = client(requireEnv('NEW_SUPABASE_URL'), requireEnv('NEW_SERVICE_ROLE_KEY'));
  const oldUserId = requireEnv('OLD_USER_ID');
  const newUserId = requireEnv('NEW_USER_ID');

  if (oldUserId === newUserId) {
    console.error('\n  OLD_USER_ID and NEW_USER_ID are the same uuid. One is from the wrong project.\n');
    process.exit(2);
  }

  console.log(`\n  ${apply ? 'APPLY' : 'DRY RUN'} — ${oldUserId}  →  ${newUserId}`);
  if (!apply) console.log('  Nothing is written in a dry run. Reads only.');

  // Read everything first, before writing anything: a read failure then costs nothing, and the
  // counts below are what the wizard asks the user to sanity-check against their own library.
  const loaded = new Map();
  heading('Rows to move, and what is deliberately left behind');
  row('table', 'yours', 'in table');
  for (const table of TABLES) {
    const rows = await readAll(oldDb, table, oldUserId);
    loaded.set(table.name, rows);
    row(table.name, rows.length, await countAll(oldDb, table.name));
  }
  console.log('\n    "in table" counts every account, so the gap is guest rows — left behind by');
  console.log('    design, since an anonymous account is temporary by definition.');

  const slugRow = (loaded.get('shared_libraries') ?? [])[0];
  if (slugRow) {
    heading('Share slug (criterion 3 — a link already given out is a promise)');
    console.log(`    ${slugRow.slug}   "${slugRow.display_name}"`);
    console.log('    Carried verbatim. The column has a random default, so a missing value here');
    console.log('    would silently mint a different slug and kill a link its owner cannot see.');
  }

  heading(`What is in the new project now (should be empty of ${newUserId.slice(0, 8)}…)`);
  let occupied = [];
  for (const table of TABLES) {
    const existing = await countForUser(newDb, table.name, newUserId);
    row(table.name, existing);
    if (existing > 0) occupied.push(table.name);
  }

  if (!apply) {
    console.log('\n  Dry run complete. Nothing was written.\n');
    return;
  }

  // The idempotence guard. Without it, a second --apply doubles every row whose PK happens not to
  // collide, and this is the one script in the repo that can put a library into a state no screen
  // in the app can explain.
  if (occupied.length > 0 && !force) {
    console.error(`\n  Refusing to write: ${occupied.join(', ')} already hold rows for this uuid.`);
    console.error('  That means a previous --apply got at least part of the way through. Clear the');
    console.error('  new project\'s six tables and re-run, or pass --force if you know why they are');
    console.error('  there. The old project is untouched either way.\n');
    process.exit(1);
  }

  heading('Writing');
  for (const table of TABLES) {
    const rows = remap(loaded.get(table.name), newUserId);
    if (rows.length === 0) {
      row(table.name, 'skipped');
      continue;
    }
    await writeAll(newDb, table.name, rows);
    row(table.name, `${rows.length} written`);
  }

  // Verification runs in the same invocation as the write, so a mismatch is seen by whoever caused
  // it rather than at the end of a session.
  heading('Verification');
  row('table', 'old', 'new', 'stray');
  let bad = 0;
  for (const table of TABLES) {
    const before = loaded.get(table.name).length;
    const after = await countForUser(newDb, table.name, newUserId);
    const stray = (await countAll(newDb, table.name)) - after;
    row(table.name, before, after, stray);
    if (before !== after || stray !== 0) bad += 1;
  }

  if (bad > 0) {
    console.error('\n  Counts do not line up. Do NOT repoint the app: it still reads the old');
    console.error('  project, so nothing is lost yet. A short count means a failed insert; a stray');
    console.error('  means a row on a uuid that is not yours.\n');
    process.exit(1);
  }

  console.log('\n  Every table matches, and no row sits on another uuid.');
  console.log('  Two things a count cannot tell you, and the wizard asks for both next:');
  console.log('    · the three shows you know, read mark by mark (criterion 2)');
  console.log('    · the share slug above, character for character (criterion 3)');
  console.log('\n  One expected difference: `version` and `updated_at` are stamped by triggers on');
  console.log('  insert, so those two columns will not match the old project. Nothing reads them');
  console.log('  client-side any more — they are bookkeeping left from the deleted sync engine.\n');
}

main().catch((error) => {
  console.error(`\n  ${error.message}\n`);
  process.exit(1);
});
