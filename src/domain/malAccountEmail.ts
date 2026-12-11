// The synthetic address a "Continue with MyAnimeList" account is created under, and the predicate
// that recognises it — plan 84 step 1 (prd/84 q4).
//
// **Why this is its own module rather than a const inside displayName.ts, where it lived until
// 2026-12-11.** It had one reader then: the greeting resolver, which excludes the address so nobody
// is shown "Welcome mal-123456". It now has a second — the account screen, which must recognise the
// class in order to offer it a password at all, and must not print the address under "Signed in as".
// A screen importing from `displayName.ts` to ask "is this a MAL account?" is the kind of dependency
// that ends with the regex copy-pasted instead, and two copies of a pattern that must match
// `mal-oauth-callback`'s `malAccountEmail` character for character is exactly the drift
// `__tests__/malAccountResolution.test.ts` already pins that function against.
//
// ⚠️ **The authority for this shape is the server, not this file.** `mal-oauth-callback`'s
// `malAccountEmail(malUserId)` mints `mal-${malUserId}@mal-users.animetracker.app` with
// `email_confirm: true`. If that ever changes, this pattern is wrong and the symptom is mild and
// confusing rather than loud: a MAL account stops being offered a password and starts seeing its own
// synthetic address on screen. There is no way to import across the client/Deno boundary, so the
// coupling is held by `__tests__/malAccountEmail.test.ts`, which reads the Edge Function's source.
//
// **The domain is one this project does not own**, which is the fact that makes the whole account
// class awkward: nothing can ever be delivered to it, so password reset is structurally impossible
// for such an account until the user sets a real address (plan 84's point).

/**
 * Matches exactly the addresses `mal-oauth-callback` mints and nothing else.
 *
 * Anchored at both ends and `\d+` rather than `.*`: a loose pattern here would silently classify a
 * real address as synthetic, which would hide a genuine email behind "Signed in with MyAnimeList"
 * and offer a password to an account that already has one. Case-insensitive because Supabase
 * lower-cases stored addresses but nothing guarantees the comparison input is.
 */
const SYNTHETIC_MAL_EMAIL = /^mal-\d+@mal-users\.animetracker\.app$/i;

/**
 * Whether this address is the placeholder a MAL-created account starts with — i.e. whether the
 * account's only credential is held by MyAnimeList.
 *
 * **Null and undefined are false, deliberately.** A session with no address at all is a guest, and
 * a guest is a different account class with its own conversion path (`signUpWithEmail`'s anonymous
 * branch). Returning true for "no email" would offer a guest the MAL-account surface and skip the
 * one that actually preserves their library.
 */
export function isSyntheticMalEmail(email: string | null | undefined): boolean {
  const trimmed = email?.trim();
  if (!trimmed) return false;
  return SYNTHETIC_MAL_EMAIL.test(trimmed);
}
