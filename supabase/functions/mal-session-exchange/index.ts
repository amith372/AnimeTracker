// Trades a one-time "sign in with MAL" handoff code (see mal-oauth-callback) for a real Supabase
// session. Public but code-gated: the code is single-use, short-TTL, and only ever transmitted
// over the redirect (never the session tokens themselves — see SPECS.md §1 for why).
//
// Mechanics: mint a magic-link token server-side via the Admin API (this does NOT send an email —
// generateLink just creates the token, we consume it ourselves), then redeem it with a plain
// (non-admin) client's verifyOtp to get back an actual access/refresh token pair, exactly as if
// the user had clicked a real magic link.
import { supabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { supabaseAnon } from '../_shared/supabaseAnon.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const { code } = await req.json();
    if (typeof code !== 'string') return jsonResponse({ error: 'code is required' }, 400);

    // **One statement claims the code, and that is what makes it single-use.** This was a
    // `select` that checked `used`, followed by a separate `update` that set it — so two requests
    // carrying the same code could both read `used: false`, both pass the check, and both go on to
    // mint a session. A handoff code rides in a redirect URL (see mal-oauth-callback), which is
    // exactly the kind of thing that gets opened twice: a double-tap on the link, a browser
    // prefetch beside the real navigation, a retry after a timeout the first attempt survived.
    //
    // The `used: false` and `expires_at` conditions are part of the **update's own** `where`, not
    // read beforehand, so Postgres evaluates them while holding the row lock: of two concurrent
    // updates the second re-checks the condition after the first commits, matches no row, and
    // returns nothing. `select()` without `maybeSingle()` is deliberate — it yields an array, and
    // "exactly one row came back" is the success test. Zero rows means expired, already used, or
    // no such code, and all three are the same event to the user.
    //
    // `expires_at` is compared against this function's clock rather than Postgres' `now()`:
    // PostgREST would need the literal `'now'` for that, and the behaviour of that literal through
    // the client is not something this project can verify against a database (there is no staging
    // DB here). The skew between an edge runtime and Postgres is seconds against a lifetime of
    // minutes, and the old code read the same clock.
    const { data: claimed, error: handoffError } = await supabaseAdmin
      .from('mal_session_handoffs')
      .update({ used: true })
      .eq('code', code)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .select('user_id');

    if (handoffError) throw handoffError;
    if (!claimed || claimed.length !== 1) {
      return jsonResponse({ error: 'This login link has expired or was already used.' }, 400);
    }
    const handoff = claimed[0];

    const { data: userData, error: userError } = await supabaseAdmin.auth.admin.getUserById(handoff.user_id);
    if (userError || !userData.user?.email) throw userError ?? new Error('Account not found');

    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'magiclink',
      email: userData.user.email,
    });
    if (linkError || !linkData.properties?.hashed_token) throw linkError ?? new Error('Could not create sign-in link');

    // token_hash alone (with type) is the whole credential here — GoTrue's verifyOtp rejects a
    // token_hash call that also carries `email` ("Only the token_hash and type should be
    // provided"), since email only belongs to the separate token+email+type variant.
    const { data: verifyData, error: verifyError } = await supabaseAnon.auth.verifyOtp({
      type: 'magiclink',
      token_hash: linkData.properties.hashed_token,
    });
    if (verifyError || !verifyData.session) throw verifyError ?? new Error('Could not verify sign-in link');

    return jsonResponse({ session: verifyData.session });
  } catch (e) {
    return jsonResponse({ error: `mal-session-exchange failed: ${describeError(e)}` }, 500);
  }
});
