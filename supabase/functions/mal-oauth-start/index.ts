// Starts the MAL OAuth PKCE dance — callable authenticated (linking MAL to an existing Supabase
// account) or unauthenticated ("Continue with MyAnimeList", sign-in itself). See SPECS.md §1's
// account model, and for why both share this one function rather than being two separate
// endpoints: the only difference is whether `user_id` is known yet.
import { supabaseAdmin, getRequestUserId } from '../_shared/supabaseAdmin.ts';
import { buildAuthorizeUrl, generateCodeVerifier, generateOAuthState } from '../_shared/pkce.ts';
import { MAL_CLIENT_ID } from '../_shared/malAuth.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { resolveReturnOrigin } from '../_shared/oauthOrigin.ts';
import { generateBindingSecret, hashBindingSecret } from '../_shared/binding.ts';

// Fixed for every user/platform — MAL's redirect always lands on mal-oauth-callback, never on the
// client directly. This is what makes the web variant work with no custom URL scheme, and it means
// MAL's developer console only ever needs one registered redirect URI (verify this against MAL's
// actual app-registration limits before relying on it in production).
const REDIRECT_URI = `${Deno.env.get('SUPABASE_URL')}/functions/v1/mal-oauth-callback`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const { platform } = await req.json();
    if (platform !== 'mobile' && platform !== 'web') {
      return jsonResponse({ error: 'platform must be "mobile" or "web"' }, 400);
    }

    // Present -> linking variant (attach MAL to the signed-in account). Absent -> sign-in variant
    // ("Continue with MyAnimeList" itself, no Supabase session exists yet).
    const userId = await getRequestUserId(req);

    const codeVerifier = generateCodeVerifier();
    const state = generateOAuthState();

    // Plan 80 step 5 (prd/80): the client-binding secret. `state` only ever proved that a callback
    // belonged to *a* flow we started — never that the browser finishing the dance was the browser
    // that began it, which is what let an attacker send their own authorize URL to someone else and
    // collect that person's MAL tokens onto their own account. This secret goes back to **this**
    // caller and only its hash is stored, so presenting it later is evidence of being this caller.
    //
    // ⚠️ It is returned in the response BODY and must never be put in the authorize URL, the
    // redirect, or anything else that reaches MAL or a browser's history, `Referer` or access log.
    const bindingSecret = generateBindingSecret();
    const bindingHash = await hashBindingSecret(bindingSecret);

    // Where the web popup should come back to, carried on the session row alongside the verifier
    // because it has to survive the same round trip. Web only: the native flow redirects to
    // `animetracker://auth`, which has no origin to preserve. Null here means "use SITE_URL" —
    // which is what every caller got before this existed, so a rejected or absent Origin leaves
    // production behaving exactly as it did. See plan 8's PRD — deleted when that plan closed,
    // `git show dcb6998:prd/4-dev-oauth-origin.md` — for why the allowlist, and not the header,
    // is the control.
    const returnOrigin =
      platform === 'web' ? resolveReturnOrigin(req.headers.get('Origin'), Deno.env.get('SITE_URL')) : null;

    const { error } = await supabaseAdmin.from('mal_oauth_sessions').insert({
      state,
      user_id: userId,
      code_verifier: codeVerifier,
      platform,
      return_origin: returnOrigin,
      binding_hash: bindingHash,
    });
    if (error) throw error;

    const authorizeUrl = buildAuthorizeUrl({ clientId: MAL_CLIENT_ID, codeVerifier, state, redirectUri: REDIRECT_URI });
    // `bindingSecret` is the one value in this response the client must keep: sessionStorage on
    // web (scoped to the tab that opens the popup, gone when it closes) and a module-level
    // variable on native. Deliberately NOT AsyncStorage or localStorage — it should not outlive
    // the attempt. See src/account/malLinkRepository*.ts.
    return jsonResponse({ url: authorizeUrl, bindingSecret });
  } catch (e) {
    const message = e instanceof Error ? e.message : JSON.stringify(e);
    return jsonResponse({ error: `mal-oauth-start failed: ${message}` }, 500);
  }
});
