// MAL redirects here after the user approves/denies on MAL's own login page — public (no Supabase
// JWT present; MAL is the one calling this, as a browser redirect). `state` is how this recovers
// which mal_oauth_sessions row (and therefore which flow variant) this belongs to.
//
// Two variants, branching on whether that row's user_id was already known at mal-oauth-start:
//  - Linking (user_id known): attach MAL to that existing account, done.
//  - Sign-in (user_id null): resolve or create the Supabase account from the MAL identity, then
//    hand the client a one-time handoff code (never real session tokens) to trade at
//    mal-session-exchange — see SPECS.md §1 for why tokens never travel in a redirect URL.
//
// ⚠️ **PLAN 80 STEP 5 CHANGED WHAT THE LINK VARIANT DOES HERE, and the change is the security fix.**
// This function used to write `mal_accounts` directly for the link variant — i.e. it granted the
// link to **whoever completed MAL's consent screen**, which is what let an attacker start a link on
// their own account, send the authorize URL to someone else, and collect that person's MAL tokens.
// It now writes `mal_pending_links` and hands back a `finalize` code; `mal-oauth-finalize` is the
// only thing that writes `mal_accounts`, and it requires the binding secret **and** a matching
// `auth.uid()`. **Do not "simplify" this back into an upsert here** — see prd/80.
import { supabaseAdmin } from '../_shared/supabaseAdmin.ts';
import { exchangeAuthorizationCode } from '../_shared/malAuth.ts';
import { malGetAuthed } from '../_shared/malProxy.ts';
import { generateHandoffCode } from '../_shared/pkce.ts';

const REDIRECT_URI = `${Deno.env.get('SUPABASE_URL')}/functions/v1/mal-oauth-callback`;
// Origin of the deployed app itself (e.g. https://animetracker-btpk.onrender.com), used only by the
// web finish below. Not the same value as SUPABASE_URL — see that function's comment for why.
const SITE_URL = Deno.env.get('SITE_URL');

// Plain-text response — used only for the two edge cases below where we don't yet know which
// platform to redirect to (no session row resolved yet). Deliberately not HTML: Supabase's gateway
// downgrades any HTML-ish Content-Type to text/plain anyway (see webFinish's comment), so tags here
// would just show up as literal, visible text.
function text(body: string): Response {
  return new Response(body, { headers: { 'Content-Type': 'text/plain' } });
}

function redirect(location: string): Response {
  return new Response(null, { status: 302, headers: { Location: location } });
}

/**
 * The synthetic address a MAL-path account is created under. **Derived from the MAL id and nothing
 * else**, which is the whole reason it works as a recovery key: it is still correct for an account
 * whose `mal_accounts` row has been deleted (see the sign-in variant below).
 *
 * It exists as a function because plan 52 gave it a *second* caller. Spelled inline twice, the
 * resolution key and the address actually created could drift by one character and the only symptom
 * would be the lockout this plan removes — so `__tests__/malAccountResolution.test.ts` pins the
 * domain literal to exactly one occurrence in this file.
 */
function malAccountEmail(malUserId: number): string {
  return `mal-${malUserId}@mal-users.animetracker.app`;
}

// Deliberately 1000 and not the 50 default: `per_page` has **no documented maximum** and the server
// applies no ceiling to it in offset mode, while Supabase's own reference example asks for 1000
// (docs/research/supabase-admin-users-and-mal-token-lifetime.md, finding 2d). Fewer pages is fewer
// round trips and fewer `COUNT(*)`s, since each offset page costs one.
const USERS_PER_PAGE = 1000;
// A ceiling on the scan, so a growing table can never turn this into an unbounded loop inside a
// function that must answer within Supabase's 150-second request idle timeout
// (docs/research/supabase-edge-function-limits.md). 20 pages is 20,000 accounts.
const MAX_USER_PAGES = 20;

/**
 * Finds the Supabase user holding a given email, or null if there is none.
 *
 * **This is a full scan, not a lookup, and that is not an oversight.** There is no supported admin
 * lookup by email: `listUsers` sends only `page`/`per_page`, the server's undocumented `filter`
 * reaches `email LIKE` and `full_name` only and cannot be sent from the SDK at all, and the one
 * email-keyed route that returns a user — `generate_link` — **creates the account on a miss** when
 * asked for a magic link, so it can never be used as an existence probe. All three are cited in
 * docs/research/supabase-admin-users-and-mal-token-lifetime.md, finding 2. The scan is affordable
 * here because this app's users table is small and because it only runs when the `mal_accounts`
 * fast path missed — a first-ever MAL sign-in, or a recovery.
 *
 * Two details that are load-bearing rather than defensive:
 *
 *  - **A `listUsers` failure throws; it is never read as "no such user."** `listUsers` answers an
 *    auth error as `{ data: { users: [] }, error }` — an empty list beside the error — so a caller
 *    that only looked at `data` would read a transient 503 as "this account does not exist", create
 *    a second one, and get the 422 lockout back. Swallowing the error here re-creates the defect.
 *  - **Paging stops on a short page, never on `data.nextPage`.** supabase-js parses the `Link`
 *    header with `.substring(0, 1)`, taking only the first digit of the page number, so page 10
 *    reports itself as page 1 (same research file, finding 2d's note on the cursor-pagination gate).
 *    A short page is the only trustworthy end-of-list signal available.
 */
async function findUserIdByEmail(email: string): Promise<string | null> {
  const wanted = email.toLowerCase();
  for (let page = 1; page <= MAX_USER_PAGES; page++) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: USERS_PER_PAGE });
    if (error) throw error;
    const users = data?.users ?? [];
    const match = users.find((user) => user.email?.toLowerCase() === wanted);
    if (match) return match.id;
    if (users.length < USERS_PER_PAGE) return null;
  }
  // The ceiling was reached without an answer. Throwing is the safe direction: falling through
  // would call `createUser` for an account that may well exist further down the table, and that is
  // the 422 lockout. A thrown error reaches the user as a failed sign-in they can retry.
  throw new Error('Could not finish checking existing accounts.');
}

/**
 * Web finish: redirect the popup to our own app's /oauth-complete route, which does the
 * postMessage-to-opener + window.close() handoff (see app/oauth-complete.tsx). This used to return
 * inline HTML with a <script> tag directly from this function — Supabase's Edge Function gateway
 * now silently downgrades any HTML-ish response's Content-Type to text/plain and injects a
 * `sandbox` Content-Security-Policy (confirmed via a raw curl against the deployed function: a JSON
 * response passes through untouched, an HTML one does not), presumably to stop *.supabase.co from
 * being usable to host arbitrary live/scripted pages. That makes returning executable HTML directly
 * from this domain a dead end regardless of what headers the function itself sets — the fix is to
 * redirect to a domain we actually control instead, mirroring how the mobile variant already
 * redirects to its own animetracker:// scheme rather than trying to execute anything here.
 */
function webFinish(payload: Record<string, string>, returnOrigin?: string | null): Response {
  const qs = new URLSearchParams(payload).toString();
  // The origin mal-oauth-start allowlisted for this flow, or SITE_URL when there wasn't one —
  // which is every flow that predates plan 7 and every caller whose Origin didn't pass. The popup
  // has to land on the same origin as the window that opened it or its postMessage is never
  // delivered; see plan 8's PRD, deleted when that plan closed —
  // `git show dcb6998:prd/4-dev-oauth-origin.md`.
  return redirect(`${returnOrigin ?? SITE_URL}/oauth-complete?${qs}`);
}

Deno.serve(async (req) => {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const malError = url.searchParams.get('error');

  if (!state) return text('Invalid MAL redirect (missing state).');

  // **One statement claims the state, and that is what makes it single-use** — the twin of
  // mal-session-exchange's claim, and it had the same defect: a `select` that checked `used`
  // followed by a separate `update` that set it, so two redirects carrying one state could both
  // read `used: false` and both proceed to spend the authorization code. MAL's redirect is a URL
  // in a browser, so a double-open is ordinary rather than hypothetical.
  //
  // The conditions live in the update's own `where`, evaluated under the row lock, so the second
  // of two concurrent claims matches nothing. `select()` yields an array and exactly one row is
  // the success test; zero means expired, already claimed, or an unknown state, which are one
  // event to the user. See mal-session-exchange for why `expires_at` is compared against this
  // function's clock rather than Postgres' `now()`.
  //
  // **The claim still happens before the MAL exchange, which is deliberate and unchanged.** A
  // state that is spent and then fails at MAL is burned, and that is the right direction: the
  // alternative is a state that stays replayable for as long as MAL is unwell. The user retries
  // from the client, which mints a new one.
  const { data: claimedSessions, error: sessionError } = await supabaseAdmin
    .from('mal_oauth_sessions')
    .update({ used: true })
    .eq('state', state)
    .eq('used', false)
    .gt('expires_at', new Date().toISOString())
    .select('*');

  if (sessionError || !claimedSessions || claimedSessions.length !== 1) {
    return text('This MyAnimeList login link is no longer valid — please try again.');
  }
  const session = claimedSessions[0];

  const finishError = (message: string) =>
    session.platform === 'mobile'
      ? redirect(`animetracker://auth?malError=${encodeURIComponent(message)}`)
      : webFinish({ malError: message }, session.return_origin);

  // **The two sentences this function is allowed to fail with** (plan 52 step 3, prd/38 success
  // criterion 3). Whatever `finishError` is handed is shown to the user *verbatim*: it rides the
  // redirect as a URL parameter, app/auth.tsx's `router.replace` forwards it to the login screen as
  // `error`, and login.tsx renders that string as-is in its error `<Text>`. That path is the one failure in the whole app that
  // bypasses src/repositories/errorMessage.ts' rule — a backend `message` is written for a
  // developer, tells the user nothing they can act on, and leaks schema detail into the UI —
  // because a URL parameter never passes through userFacingMessage().
  //
  // Two rather than one because the user knows which flow they started, and `session.user_id` is
  // set only by the linking variant. Both name the retry, since every failure that reaches here is
  // retryable: a dead handoff row, a transient auth-server error, the page cap in
  // findUserIdByEmail.
  //
  // **Nothing is printed in exchange, and that cost is deliberate.** prd/38 constraint 6 forbids
  // adding a log line here, the MAL id being inside CLAUDE.md guardrail #6's scope — so a
  // failure's cause is not recoverable from this function afterwards. The alternative was showing
  // it to the user, which is the defect.
  const failedSentence = session.user_id
    ? 'Couldn’t link MyAnimeList to your account. Please try again.'
    : 'Couldn’t sign in with MyAnimeList. Please try again.';
  const cancelledSentence = session.user_id
    ? 'Linking MyAnimeList was cancelled.'
    : 'MyAnimeList sign-in was cancelled.';

  // MAL's own `error` parameter is a code written for a client — `access_denied` when the user
  // presses Deny on the consent screen — not a sentence for a person, and it used to be forwarded
  // straight through. Two reasons it is mapped instead: nobody should read `access_denied` on a
  // login screen, and it is a URL parameter, so forwarding it renders *supplied* text inside our
  // own UI. A missing `code` with no error at all is the same user-visible event as a decline.
  if (malError || !code) {
    return finishError(!malError || malError === 'access_denied' ? cancelledSentence : failedSentence);
  }

  try {
    const token = await exchangeAuthorizationCode({ code, codeVerifier: session.code_verifier, redirectUri: REDIRECT_URI });
    // `id` only. This used to request `id,name` as well and store the name as
    // `user_metadata.mal_username` for the sidebar greeting (plan 6) — **plan 31 step 4 stopped
    // doing both**: a MAL username is personal information of a MAL user, which MAL §3(c) says
    // does not belong on the server side of this application (`CLAUDE.md` guardrail #6,
    // `prd/15-server-side-storage.md`). The cheapest way not to store it is not to ask for it, so
    // the field is gone from the request rather than merely dropped on arrival. `id` stays because
    // the sign-in branch below resolves "which Supabase account is this MAL identity" by it.
    const me = await malGetAuthed<{ id: number }>(token.access_token, 'users/@me', {
      fields: 'id',
    });
    const expiresAt = new Date(Date.now() + token.expires_in * 1000).toISOString();

    if (session.user_id) {
      // Linking variant — **stage the tokens; do not attach them.** The account this ends up on is
      // decided at finalize, by whoever can present the binding secret this flow was started with
      // *and* holds a session for `session.user_id`. See the header.
      //
      // `session.binding_hash` is null only for a row written by the pre-plan-80 mal-oauth-start —
      // a flow in flight across the deploy. `mal_pending_links.binding_hash` is `not null`, so that
      // insert throws and the user gets `failedSentence` and retries into a bound flow. That is
      // prd/80 q4's accepted broken-link window, and it fails in the safe direction: an unbindable
      // link does not complete.
      const finalizeCode = generateHandoffCode();
      const { error } = await supabaseAdmin.from('mal_pending_links').insert({
        code: finalizeCode,
        user_id: session.user_id,
        mal_user_id: me.id,
        access_token: token.access_token,
        refresh_token: token.refresh_token,
        access_token_expires_at: expiresAt,
        binding_hash: session.binding_hash,
      });
      if (error) throw error;

      return session.platform === 'mobile'
        ? redirect(`animetracker://auth?finalize=${finalizeCode}`)
        : webFinish({ finalize: finalizeCode }, session.return_origin);
    }

    // Everything from here down is the sign-in variant. The dead link-variant body that used to sit
    // here — the `mal_accounts` upsert and the metadata clear — moved to mal-oauth-finalize, which
    // is where a link now commits.
    // Sign-in variant — find the Supabase account this MAL identity already belongs to, or create
    // a fresh one. MAL's API never exposes an email, so the account gets a synthetic placeholder;
    // nobody ever logs in with it directly, only via this MAL OAuth flow.
    //
    // **Two resolution keys, and the second one is why this plan exists** (plan 52 / prd/38, q3
    // option 1). `mal_refresh_token_if_needed` deletes the whole `mal_accounts` row when MAL
    // refuses a refresh token — deliberately, and MAL's refresh tokens last one month, so any
    // account away from the app for a month reaches that path. With `mal_accounts` as the only key,
    // the next "Continue with MyAnimeList" could not find the account, and `createUser` would then
    // answer a hard 422 for the duplicate synthetic email rather than returning the existing user
    // (docs/research/supabase-admin-users-and-mal-token-lifetime.md, finding 1). The account became
    // unreachable by the only credential it has. So the deleted row is no longer the only way back.
    const { data: existing } = await supabaseAdmin.from('mal_accounts').select('user_id').eq('mal_user_id', me.id).maybeSingle();

    let resolvedUserId: string;
    if (existing) {
      resolvedUserId = existing.user_id;
      // Every MAL sign-in is a free, already-paid-for chance to empty this account's MAL metadata:
      // both keys null, which is how an account that linked before 2026-11-22 loses the identifier
      // and one that linked before 2026-11-08 loses the username. See the linking variant above for
      // why null is the clear, why the identifier went, and why this write stays now that it stores
      // nothing. Best-effort for the same reason as there.
      await supabaseAdmin.auth.admin
        .updateUserById(resolvedUserId, { user_metadata: { mal_user_id: null, mal_username: null } })
        .catch(() => {});
    } else {
      // Second key: the synthetic address is *derived* from the MAL id, so it is still correct for
      // an account whose `mal_accounts` row is gone. It was never `user_metadata.mal_user_id` — the
      // field guardrail #6 used to credit with this job — because that write is best-effort with
      // its error swallowed, making it a resolution key allowed to be absent (prd/38 q3,
      // constraint 3). Plan 52 step 4 then removed the field outright, so there is nothing left to
      // be tempted by.
      const recovered = await findUserIdByEmail(malAccountEmail(me.id));
      if (recovered) {
        resolvedUserId = recovered;
      } else {
        const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
          email: malAccountEmail(me.id),
          email_confirm: true,
          // **No `user_metadata` at all.** There is nothing left to store — plan 31 step 4 removed
          // the username, plan 52 step 4 the identifier — and nothing to clear on an account being
          // made this second, so the key is absent here where the two writes above pass nulls.
          // src/domain/displayName.ts renders "Welcome back" for exactly this account class, which
          // is a shipped path rather than a degraded one.
        });
        if (createError || !created.user) throw createError ?? new Error('Failed to create account');
        resolvedUserId = created.user.id;
      }
    }

    const { error: upsertError } = await supabaseAdmin.from('mal_accounts').upsert({
      user_id: resolvedUserId,
      mal_user_id: me.id,
      access_token: token.access_token,
      refresh_token: token.refresh_token,
      access_token_expires_at: expiresAt,
    });
    if (upsertError) throw upsertError;

    const handoffCode = generateHandoffCode();
    // The handoff carries the binding hash too (prd/80 q2: the sign-in variant keeps this shape
    // rather than gaining a pending table, because `mal-session-exchange` is already its finalize
    // step). mal-session-exchange requires the matching secret, which is what stops a third party
    // who intercepts a `handoff=` redirect from trading it for a session.
    const { error: handoffError } = await supabaseAdmin
      .from('mal_session_handoffs')
      .insert({ code: handoffCode, user_id: resolvedUserId, binding_hash: session.binding_hash });
    if (handoffError) throw handoffError;

    return session.platform === 'mobile'
      ? redirect(`animetracker://auth?handoff=${handoffCode}`)
      : webFinish({ handoff: handoffCode }, session.return_origin);
  } catch {
    // The error is deliberately not read. See failedSentence above: everything that throws in this
    // block is a Postgres, auth-server or MAL-transport error whose `message` was written for a
    // developer, and this redirect's text is rendered to the user verbatim.
    return finishError(failedSentence);
  }
});
