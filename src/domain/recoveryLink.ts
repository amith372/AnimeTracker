// What a password-recovery link carries, and whether it is usable — plan 21 step 3, D5 (that
// plan's PRD was deleted 2026-11-23; its text resolves with
// `git show 2bcecd9:prd/11-forgot-password.md`)
// steps 1 and 2.
//
// Pure and import-free so Jest can test it directly, which matters more here than for most of
// src/domain/: this is the one piece of the reset flow that cannot be exercised without a real
// email, a real link and a browser, so a unit test over hand-written fragments is the only cheap
// way to cover the dead-link cases at all.
//
// **Why a fragment and not a query string.** `supabase-js` 2.x defaults to `flowType: 'implicit'`
// and this app sets `detectSessionInUrl: false` (src/account/supabaseClient.ts), so a recovery
// link arrives as `…/reset-password#access_token=…&refresh_token=…&type=recovery` and *nothing*
// consumes it unless we write this. A fragment is also invisible to `useLocalSearchParams`, which
// reads the query string only — which is why the screen reads `window.location.hash` by hand and
// hands the string to this function rather than taking router params.

/** The pair `supabase.auth.setSession` needs. Deliberately not a token *type* beyond `string`:
 * nothing here inspects, decodes or validates a JWT, and a module that looked inside one would be
 * reimplementing the server's job. */
export interface RecoveryTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * The tokens a recovery fragment carries, or null when the link cannot be used.
 *
 * **One null for every way of failing**, matching D5 step 2's single dead-link state. The three
 * ways in are an `error`/`error_description` Supabase put there itself (an expired link, or a
 * second use of a one-time one), a `type` that is not `recovery` (someone pasted a different
 * Supabase link, or arrived at the route by hand), and a missing token. They are one state because
 * the user's next move is identical in all three — ask for another link — and because the
 * difference between "expired" and "already used" is not something to make someone read.
 *
 * It deliberately does **not** surface Supabase's `error_description`. That string is written for
 * a developer ("Email link is invalid or has expired") and the edge case this flow has to get
 * right is a link opened twice, which must read as "ask for another" rather than as a failure the
 * user caused.
 *
 * Null for an absent hash also covers **native**, where there is no `window` at all. The reset
 * target is the web origin on every platform (D2), so this screen is only ever really reached in a
 * browser; a phone that somehow lands on the route gets the dead-link state, which is the honest
 * answer there rather than a crash.
 */
export function parseRecoveryFragment(hash: string | null | undefined): RecoveryTokens | null {
  if (!hash) return null;
  // URLSearchParams handles the '&'/'=' splitting and the percent-decoding; the leading '#' is the
  // only thing it will not strip for us.
  const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  if (params.get('error') || params.get('error_description')) return null;
  if (params.get('type') !== 'recovery') return null;
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  // Both or neither: `setSession` needs the pair, and a session set from an access token with no
  // refresh token would expire mid-flow with nothing able to renew it.
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken };
}

/** Supabase's own project-level minimum, stated under the field rather than enforced here.
 * D6: say the rule, let the server be the one that applies it — a second copy of a number the
 * dashboard owns is a number that goes stale the day someone raises it there. */
export const MIN_PASSWORD_LENGTH = 6;
