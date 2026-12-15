// "Delete everything" — plan 1 step 5½. Removes every row this app holds for the calling account,
// then the account itself. Runs as service_role because deleting an auth.users record is an admin
// operation no client JWT can perform, and because no client role can delete from the token table
// (mal_accounts) at all — it carries no delete policy and no delete grant, and a column-level grant
// withholds its two token columns from reads besides (guardrail #2).
//
// Deliberately NOT a MAL proxy, unlike every other function here: it never calls MAL at all. The
// user's list on MyAnimeList is theirs and is left exactly as it is — forgetting our copy of
// someone's data is not permission to edit their data somewhere else.
//
// The shared MAL response cache is also left alone. It holds no user data (just a mirror of MAL's
// public catalogue), it is shared by every account including guests, and one account's deletion
// must never wipe a cache everyone else is warming — the same rule that got clearApiCache deleted
// client-side. That table's name appears nowhere in this file on purpose, so
// __tests__/deleteAccount.test.ts can assert its absence rather than trusting this paragraph.
//
// Order matters: the auth.users row goes first.
//
// Every per-user table below has `on delete cascade` on its user_id FK, so deleting the auth user
// is already what removes the data. Doing that first means the only failure mode is "nothing was
// deleted, retry" — whereas sweeping the rows first and then failing to delete the user would
// leave an orphaned login that signs in to an empty library, which is precisely the failure the
// step's check looks for. The explicit sweep that follows is the belt to that braces: it is a
// no-op today, and it is what still deletes the rows if a per-user table is ever added without a
// cascading FK (or with none at all).
//
// **One limit of that belt, stated here because the response below claims otherwise by omission**
// (plan 62): the sweep matches on `.eq('user_id', userId)`, so a row whose `user_id` is **null**
// is unreachable by it *and* cascades from nothing. `mal_oauth_sessions` has exactly that shape
// for the sign-in variant. Adding the table to OWNED_TABLES — which plan 62 step 1 did — cannot
// fix it; only the `prune-oauth-transients` cron job can, and that is the other half of the same
// plan. A table absent from OWNED_TABLES can never appear in `remaining`, which is why keeping
// that list honest matters at all: `remaining: []` is rendered into a sentence the user reads
// (src/account/accountRepository.ts), so an unlisted table means the user is told the deletion was
// clean about something nothing checked. __tests__/accountOwnedTables.test.ts is what holds the
// list to the schema; it cannot see the null case, and says so.
import { supabaseAdmin, getRequestUserId } from '../_shared/supabaseAdmin.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';

// Every table keyed to one account. series_entries is listed even though it cascades from series,
// for the same reason the whole sweep exists: it must not depend on another table's FK being
// configured the way it is today. A table from a plan step that hasn't been migrated onto this
// project yet is a no-op rather than a failure — see isMissingTable below.
//
// model_call_quota (plan 1 step 7) holds nothing but a per-day counter, which is not data anyone
// would think of as theirs. It is swept anyway, because the question this list answers is "does
// this account leave anything behind", and a row keyed to a deleted account's id is something
// left behind whatever it contains.
const OWNED_TABLES = [
  'series_entries',
  'series',
  'user_library_meta',
  'mal_accounts',
  'taste_profiles',
  'model_call_quota',
  'recommendation_lists',
  // Plan 4 step 1's public share link. The one row in this list whose survival would be visible
  // from outside the app: a live URL serving a deleted account's library, with nobody left who
  // could revoke it. The `on delete cascade` is what actually removes it (the auth.users row goes
  // first, above), and this is the belt to that braces.
  'shared_libraries',
  // The two OAuth transients, added by plan 62 step 1 — and `mal_oauth_sessions` is the one entry
  // in this list where **the sweep is not sufficient, and listing it here cannot make it so.**
  // Its `user_id` is nullable by design (20260807000002:46-48): the "sign in with MAL" variant has
  // no Supabase session yet when the flow starts, so those rows carry a null owner. A null
  // `user_id` cascades from nothing and matches no `.eq('user_id', …)`, so every "Continue with
  // MyAnimeList" ever started has left a row behind that no account deletion can reach. **The
  // other half is the scheduled prune** (`prune-oauth-transients`, plan 62 step 2) — this entry
  // covers only the link variant's rows, which do carry an owner.
  //
  // `mal_session_handoffs.user_id` is `not null`, so for that table the sweep is the whole of it,
  // and the prune is there because both functions mark a spent row `used: true` and leave it —
  // "short-lived" describes the validity window, not the lifetime.
  //
  // Neither row holds identity, a MAL id, an email or a token: `state`, a spent `code_verifier`,
  // `platform`, `return_origin` and timestamps. This is hygiene and an honest report, not secret
  // retention — do not re-read it as a guardrail #6 category.
  'mal_oauth_sessions',
  'mal_session_handoffs',
  // Plan 80 step 1's link-binding staging table (prd/80). **Unlike `mal_oauth_sessions` above, the
  // sweep IS sufficient here**, and that is by construction rather than luck: its `user_id` is
  // `not null`, because prd/80 q2 was signed as "sign-in keeps the handoff shape", so only the
  // link variant — which always has a session — ever writes a row. The migration's header says
  // why that was chosen over the PRD's own nullable DDL: a null owner is precisely the defect that
  // makes `mal_oauth_sessions` unreachable here forever.
  //
  // ⚠️ This is the one entry in this list whose rows **do** hold MAL access and refresh tokens, for
  // up to ten minutes before finalize moves them to `mal_accounts`. So unlike the two transients
  // above — whose comment correctly says they hold no token — a row left behind here would be
  // retained credentials. It is swept, it cascades, and `prune-oauth-transients` removes it on age
  // as a third belt.
  'mal_pending_links',
] as const;

/**
 * Whether a Postgres/PostgREST error means "that table isn't there" rather than "the delete
 * failed". taste_profiles arrives with step 6, and until then a sweep over it would otherwise turn
 * a successful deletion into a 500. PostgREST answers an unknown relation with PGRST205 (not in
 * the schema cache); 42P01 is Postgres' own undefined_table, in case it reaches us raw.
 */
function isMissingTable(error: { code?: string | null } | null): boolean {
  return error?.code === 'PGRST205' || error?.code === '42P01';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const userId = await getRequestUserId(req);
    if (!userId) return jsonResponse({ error: 'Not signed in.' }, 401);

    // Deleting the auth user cascades every table below. A guest (anonymous session) is a real
    // auth.users row too, so this works unchanged for one — nothing here special-cases them.
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (authError) return jsonResponse({ error: `Couldn’t delete the account: ${authError.message}` }, 500);

    // The sweep. Best-effort per table and reported rather than thrown: the account is already
    // gone by now, so failing the whole request would tell the user nothing was deleted when in
    // fact everything was. Anything left behind is named in the response so it's visible at all.
    const remaining: string[] = [];
    for (const table of OWNED_TABLES) {
      const { error } = await supabaseAdmin.from(table).delete().eq('user_id', userId);
      if (error && !isMissingTable(error)) remaining.push(table);
    }

    // `discover_call_quota` (plan 85) is swept HERE rather than in the loop above, and the reason
    // is structural rather than an oversight: its key is a **bucket string**, not a `user_id`.
    // `mal-discover` is reachable with no session at all, so one row — `anon` — belongs to every
    // session-less caller together, which no `references auth.users(id)` can express and no
    // `.eq('user_id', …)` can address. A signed-in caller's rows are `user:<uuid>`, so they are
    // reachable, and by the rule stated above model_call_quota they must be reached: "a row keyed
    // to a deleted account's id is something left behind whatever it contains". It holds nothing
    // but a per-day count.
    //
    // **Not added to OWNED_TABLES**: `__tests__/accountOwnedTables.test.ts` asserts that every
    // table on that list has a `user_id` column to sweep on, and this one truthfully does not.
    // That test's EXCLUDED map carries this table with a pointer to this block, and asserts this
    // delete still exists — so the exclusion cannot quietly become a leak.
    const { error: quotaError } = await supabaseAdmin
      .from('discover_call_quota')
      .delete()
      .eq('bucket', `user:${userId}`);
    if (quotaError && !isMissingTable(quotaError)) remaining.push('discover_call_quota');

    return jsonResponse({ deleted: true, remaining });
  } catch (e) {
    return jsonResponse({ error: `delete-account failed: ${describeError(e)}` }, 500);
  }
});
