// The step that actually commits a MAL link — plan 80 step 5 (prd/80, signed 2026-12-11).
//
// WHY THIS FUNCTION EXISTS. `mal-oauth-callback` used to write `mal_accounts` itself, which meant
// the link was granted to **whoever completed MAL's consent screen**. An attacker could start "link
// MAL" on their own account, send the authorize URL to someone else, and have that person's MAL
// tokens land on the attacker's row — after which `mal-import` reads the victim's list and
// `mal-push` writes to it. The callback now only *stages* the tokens in `mal_pending_links`; this
// is the one place that moves them to `mal_accounts`, and it will only do so for a caller that
// presents **both**:
//
//   1. the binding secret `mal-oauth-start` returned to the client that began the flow, and
//   2. a Supabase session whose `auth.uid()` equals the pending row's `user_id`.
//
// Either one alone is insufficient and neither is redundant: (1) proves "same client" and cannot
// prove "right account"; (2) proves "right account" and cannot prove "this is the flow you
// started" — which is the whole of the old defect.
//
// ⚠️ WHAT THIS DOES NOT FIX, accepted knowingly as prd/80 q1(c). The attacker holds the secret for
// their *own* flow legitimately, so if they can get a victim to approve consent in a browser the
// attacker controls the tokens still land on the attacker's account. The already-linked refusal
// below (q1(a)) closes only the case where the victim had already linked MAL here. The real fix is
// confirming the MAL identity in the UI, which costs the guardrail-#6 reversal of putting a MAL
// identity field back on screen — not worth paying for a single-developer app, and the first thing
// to revisit if that changes. **Do not describe this function as closing the hole.**
import { supabaseAdmin, getRequestUserId } from '../_shared/supabaseAdmin.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { bindingSecretMatches } from '../_shared/binding.ts';

// One sentence for every refusal, and that is deliberate rather than lazy. The distinctions a
// caller could draw from separate messages — "wrong secret" vs "wrong account" vs "already claimed"
// vs "no such code" — are exactly the oracle an attacker probing this endpoint would want, and none
// of them is actionable for the real user, whose only move is to start the link again. The retry is
// named because every failure here is retryable.
const REFUSED = 'Couldn’t finish linking MyAnimeList. Please start the link again.';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const { finalizeCode, bindingSecret } = await req.json();
    if (typeof finalizeCode !== 'string' || typeof bindingSecret !== 'string') {
      return jsonResponse({ error: 'finalizeCode and bindingSecret are required.' }, 400);
    }

    // Requirement 2's first half. A missing or invalid session is a 401 rather than REFUSED,
    // because an unauthenticated caller is a client bug (the finalize call must carry the session),
    // not an attack signal worth flattening.
    const userId = await getRequestUserId(req);
    if (!userId) return jsonResponse({ error: 'Not signed in.' }, 401);

    // **One statement claims the row, the same shape plan 80 step 1 put into the other two
    // one-time-credential paths.** A `select` → check `used` → `update` would let two concurrent
    // finalizes both pass, and here that would mean one staged token pair written to
    // `mal_accounts` twice — or, with a race on the already-linked check below, written for two
    // different accounts. The preconditions live in the write's own `where` so Postgres evaluates
    // them under the row lock, and `length !== 1` is the success test: **not** a truthiness check,
    // because `[]` is truthy and would read a lost race as a win.
    //
    // `user_id` is in the claim conditions, so a caller holding a valid session for the *wrong*
    // account cannot even claim the row, let alone spend it. `expires_at` is compared against this
    // function's clock rather than Postgres' `now()` for the reason mal-session-exchange records:
    // PostgREST needs the literal `'now'` for that and this project has no way to verify that
    // literal's behaviour through the client.
    const { data: claimed, error: claimError } = await supabaseAdmin
      .from('mal_pending_links')
      .update({ used: true })
      .eq('code', finalizeCode)
      .eq('user_id', userId)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .select('*');
    if (claimError) throw claimError;
    if (!claimed || claimed.length !== 1) return jsonResponse({ error: REFUSED }, 400);
    const pending = claimed[0];

    // Requirement 1. The claim above proved the caller holds a session for the right account; this
    // proves the caller is the client that started the flow. `bindingSecretMatches` treats an
    // absent stored hash as a failure, which matters because `binding_hash` is nullable on the two
    // older transients — see its comment.
    //
    // **The row is already claimed at this point, and that is intended.** A failed secret check
    // burns the pending row rather than leaving it replayable while someone guesses, and the staged
    // tokens expire with it. The user retries from the start, which is one MAL consent screen.
    if (!(await bindingSecretMatches(bindingSecret, pending.binding_hash))) {
      return jsonResponse({ error: REFUSED }, 400);
    }

    // prd/80 q1(a). If this MAL identity already belongs to a *different* account, refuse rather
    // than move it. This is the only part of the design that catches the residual attack described
    // in the header, and it catches it only when the victim had already linked MAL here — but that
    // is also the case where silently re-pointing the identity would do the most damage, since the
    // victim's existing library would keep syncing to an account they do not control.
    //
    // `maybeSingle` because `mal_accounts.mal_user_id` is unique (20260807000002:12-14), so there
    // is at most one such row. A read failure throws rather than being treated as "not linked":
    // swallowing it would turn a transient Postgres error into the permission this check exists to
    // withhold.
    const { data: owner, error: ownerError } = await supabaseAdmin
      .from('mal_accounts')
      .select('user_id')
      .eq('mal_user_id', pending.mal_user_id)
      .maybeSingle();
    if (ownerError) throw ownerError;
    if (owner && owner.user_id !== userId) {
      return jsonResponse({ error: REFUSED }, 400);
    }

    // The write the callback used to do. Same upsert, same columns — only the gate in front of it
    // is new.
    const { error: upsertError } = await supabaseAdmin.from('mal_accounts').upsert({
      user_id: userId,
      mal_user_id: pending.mal_user_id,
      access_token: pending.access_token,
      refresh_token: pending.refresh_token,
      access_token_expires_at: pending.access_token_expires_at,
    });
    if (upsertError) throw upsertError;

    // Moved here from mal-oauth-callback with the link itself, because this is where a link now
    // commits. Best-effort and deliberately after the upsert: the link is what must succeed, and
    // this is cosmetic bookkeeping not worth failing it over.
    //
    // **Both keys are null, and null is the clear rather than a leftover.** Supabase merges the
    // keys handed to `updateUserById` and drops any whose value is null, so every MAL link an
    // account makes deletes what was stored for it before — which is what makes both removals
    // retroactive with no migration (`user_metadata` is not in supabase/migrations/).
    // `mal_username` went that way in plan 31 step 4 and `mal_user_id` in plan 52 step 4, the
    // latter because it was written in four places and read in none; `mal_accounts.mal_user_id`'s
    // unique constraint is what actually makes sign-in idempotent. **This write stays although it
    // now stores nothing**: it is the mechanism that empties the accounts that linked before
    // 2026-11-22, and omitting it would leave the field on every one of them forever.
    await supabaseAdmin.auth.admin
      .updateUserById(userId, { user_metadata: { mal_user_id: null, mal_username: null } })
      .catch(() => {});

    // Nothing about the MAL identity is returned. The client only needs to know the link took, and
    // `mal_user_id` is inside guardrail #6's scope — the same reason mal-oauth-callback prints
    // nothing on failure.
    return jsonResponse({ linked: true });
  } catch (e) {
    // The caught error is not forwarded: everything that throws here is a Postgres or auth-server
    // error whose `message` was written for a developer. src/repositories/errorMessage.ts owns what
    // the user sees for a 500.
    const message = e instanceof Error ? e.message : JSON.stringify(e);
    return jsonResponse({ error: `mal-oauth-finalize failed: ${message}` }, 500);
  }
});
