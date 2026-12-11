// The client-binding secret for the MAL OAuth flows — plan 80 step 2 (prd/80, signed 2026-12-11).
//
// WHAT THIS IS FOR. `state` proved that a callback belonged to *a* flow we started; it never proved
// the browser finishing the dance was the browser that began it. So an attacker could start "link
// MAL" on their own account, send the authorize URL to someone else, and have that person's MAL
// tokens land on the attacker's row. The binding secret is a second credential that is returned to
// the client that called `mal-oauth-start` and is **never** stored in recoverable form here, which
// is exactly what makes presenting it evidence of being that same client.
//
// THE ONE RULE: WE STORE THE HASH, NEVER THE SECRET. A Postgres read — by us, in a backup, or by
// anyone who ever gets a look at `mal_oauth_sessions` / `mal_pending_links` — must not yield
// something usable. `hashBindingSecret` is therefore the only thing that ever reaches a column, and
// the plain secret only ever travels in an `mal-oauth-start` **response body** (never a URL, so it
// is not in browser history, not in a `Referer`, and not in any access log).
//
// ⚠️ **NOT A SUBSTITUTE FOR THE SESSION CHECK.** The secret proves "same client"; it does not prove
// "right account". `mal-oauth-finalize` must *also* require `auth.uid()` to equal the pending row's
// `user_id`. And neither check closes prd/80 q1's accepted residual risk, where the attacker holds
// the secret for their own flow legitimately — see that PRD and the migration header. Do not read
// this file as the whole of the defence.
//
// Deno's Web Crypto only, deliberately: no dependency to pin, and `crypto.subtle` is what runs in
// the Edge runtime. There is no client-side twin of this file and there must not be — the client
// keeps the secret, it never hashes or verifies one.

/** Bytes of entropy in a binding secret. 32 is 256 bits, the same order as the SHA-256 it hashes to. */
const SECRET_BYTES = 32;

/** Hex of one byte array, lower case, two chars per byte — the form every column and body uses. */
function toHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0');
  return out;
}

/**
 * A fresh binding secret, for `mal-oauth-start` to return to the caller. 64 hex chars.
 * `crypto.getRandomValues` is a CSPRNG; `Math.random` would be catastrophic here and is the one
 * substitution a reviewer should look for.
 */
export function generateBindingSecret(): string {
  return toHex(crypto.getRandomValues(new Uint8Array(SECRET_BYTES)));
}

/**
 * SHA-256 of a secret, hex. This is the only form that may be written to a column — see the
 * file header. Async because `crypto.subtle.digest` is.
 */
export async function hashBindingSecret(secret: string): Promise<string> {
  const data = new TextEncoder().encode(secret);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(new Uint8Array(digest));
}

/**
 * Whether a presented secret hashes to the stored hash.
 *
 * `storedHash` is typed to accept null because `binding_hash` is a **nullable** column: a row
 * written by the pre-plan-80 `mal-oauth-start` is in flight across the deploy and has no hash. A
 * missing hash is a **failure**, not a pass — that is the whole reason this returns false rather
 * than treating absence as "nothing to check", which is how a security column gets quietly
 * disabled. prd/80 q4 accepts the resulting brief broken-link window.
 *
 * An empty presented secret is likewise a failure, so a client that forgot to keep the secret
 * cannot finalize by sending nothing.
 *
 * On the constant-time comparison, stated honestly rather than as a talisman: the values being
 * compared are **hashes**, and an attacker cannot work backwards from one to a secret, so the
 * timing channel here is of far less value than it would be on a raw token. It is written this way
 * because a length-or-prefix early return is free to avoid and because the next person to copy this
 * helper may point it at something where the channel does matter.
 */
export async function bindingSecretMatches(
  presented: string | null | undefined,
  storedHash: string | null | undefined,
): Promise<boolean> {
  if (!presented || !storedHash) return false;
  const presentedHash = await hashBindingSecret(presented);
  if (presentedHash.length !== storedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < presentedHash.length; i++) {
    diff |= presentedHash.charCodeAt(i) ^ storedHash.charCodeAt(i);
  }
  return diff === 0;
}
