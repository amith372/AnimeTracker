// PKCE generation, server-side. Ported from the client-side src/domain/pkce.ts that Phase 8
// deleted when MAL custody moved off the device — so there is no second implementation left to
// stay in step with, and the charset and lengths below are now the app's only ones (see SPECS.md
// §1's MAL PKCE quirk: `plain` method only, code_challenge must equal code_verifier).
const CODE_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';

function randomCodeString(length: number): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let out = '';
  for (const byte of bytes) out += CODE_CHARSET[byte % CODE_CHARSET.length];
  return out;
}

export function generateCodeVerifier(): string {
  return randomCodeString(64);
}

export function generateOAuthState(): string {
  return randomCodeString(24);
}

export function buildAuthorizeUrl(params: { clientId: string; codeVerifier: string; state: string; redirectUri: string }): string {
  const { clientId, codeVerifier, state, redirectUri } = params;
  const enc = encodeURIComponent;
  return (
    'https://myanimelist.net/v1/oauth2/authorize' +
    `?response_type=code&client_id=${enc(clientId)}&code_challenge=${enc(codeVerifier)}` +
    `&code_challenge_method=plain&state=${enc(state)}&redirect_uri=${enc(redirectUri)}`
  );
}

/** One random code for the sign-in-with-MAL session handoff (see mal_session_handoffs). */
export function generateHandoffCode(): string {
  return randomCodeString(32);
}
