// MAL token exchange + the server-side "get me a valid access token for this user" choke point —
// the Deno equivalent of two things Phase 8 deleted from the client, src/api/malAuthApi.ts and
// src/auth/authRepository.ts's getValidAccessToken, now centralized here since every MAL-proxying
// function needs it. Concurrency safety against
// MAL's refresh-token rotation lives in Postgres (mal_refresh_token_if_needed, see the Phase 8
// migration), not in this process — this file just calls that RPC.
import { supabaseAdmin } from './supabaseAdmin.ts';
import { describeError } from './errors.ts';
import { timedFetch } from './malProxy.ts';

const MAL_TOKEN_URL = 'https://myanimelist.net/v1/oauth2/token';
export const MAL_CLIENT_ID = Deno.env.get('MAL_CLIENT_ID')!;

export interface MalTokenResponse {
  token_type: string;
  expires_in: number;
  access_token: string;
  refresh_token: string;
}

/**
 * The one MAL call this file makes, under the same 20 s cap every other MAL call in the repo carries
 * — plan 79 step 5 / prd/65 q6 (a).
 *
 * **It was a bare `fetch` with no `AbortSignal` until then**, and Deno gives an outbound `fetch` no
 * timeout of its own, so a hung MAL token endpoint was unbounded in principle rather than slow. What
 * that actually cost is narrower than plan 55 recorded when it found this and left it:
 * **`postToken` has exactly one caller, `exchangeAuthorizationCode`, reached only by
 * `mal-oauth-callback`** — the token *refresh* never comes through here, because
 * `getValidMalAccessToken` calls the Postgres RPC `mal_refresh_token_if_needed` and that function
 * makes its own MAL call inside one transaction. So this bounds **sign-in and MAL-linking**, where a
 * hang meant an OAuth callback that never answered, and it does **not** bound the import or push
 * preamble (prd/65's sign-off block measured that and corrected three statements about it, this one
 * included).
 *
 * `timedFetch` is imported from `malProxy.ts` rather than reimplemented here, so the 20-second figure
 * stays in two places in the repo instead of three.
 */
async function postToken(body: Record<string, string>): Promise<MalTokenResponse> {
  const response = await timedFetch(MAL_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body).toString(),
  });
  if (!response.ok) throw new Error(`MAL token request failed (HTTP ${response.status})`);
  return response.json();
}

/** First-time exchange of the authorization code from the OAuth redirect — used by mal-oauth-callback. */
export function exchangeAuthorizationCode(params: { code: string; codeVerifier: string; redirectUri: string }): Promise<MalTokenResponse> {
  return postToken({
    client_id: MAL_CLIENT_ID,
    grant_type: 'authorization_code',
    code: params.code,
    code_verifier: params.codeVerifier,
    redirect_uri: params.redirectUri,
  });
}

/**
 * The access token every MAL-proxying function should use for a given user — refreshes server-side
 * (via the DB-locked RPC) if needed, or returns null if the user has no MAL link at all, or if the
 * link is dead and was just cleared (see mal_refresh_token_if_needed's 400/401 handling).
 */
export async function getValidMalAccessToken(userId: string): Promise<string | null> {
  const { data, error } = await supabaseAdmin.rpc('mal_refresh_token_if_needed', {
    p_user_id: userId,
    p_client_id: MAL_CLIENT_ID,
  });
  // Wrapped in a real Error (not `throw error`): a PostgrestError is a plain object here, so
  // throwing it raw made every caller's `e instanceof Error` check fail and replace the actual
  // Postgres message with a generic "<function> failed" — see errors.ts.
  if (error) throw new Error(`mal_refresh_token_if_needed failed: ${describeError(error)}`);
  const row = data?.[0];
  if (!row || !row.mal_linked) return null;
  return row.access_token;
}
