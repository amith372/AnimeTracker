// Where a cold start goes, given what the device and the account each know about the privacy
// notice — plan 34 step 2 / prd/18-consent-before-signup.md, signed off 2026-11-09.
//
// **This function is the compliance property**, which is the whole reason it is a pure module in
// `src/domain/` rather than a fourth `if` in `app/(tabs)/index.tsx` (prd/18 criterion 6). MAL's
// §4(f) requires the privacy policy be "displayed and consented to" before sign-up; the gate as it
// stood tested `session` first, so on all three auth paths the account already existed by the time
// the notice appeared — sharpest on the MAL path, where `mal_user_id` and both tokens are in
// `mal_accounts` before the user has been told what the app stores. The *ordering* is the thing
// that has to be right, so it is the thing a test should be able to read.
//
// **The device record is why there are two sources at all.** `privacy_consented_at` is a
// `user_library_meta` column keyed to a `user_id` that does not exist yet, so an acceptance given
// before sign-up is held on the device (`src/repositories/deviceConsent.ts`) and attached to the
// account afterwards. Hence three inputs, not two.

/**
 * The four things a cold start can do about the notice.
 *
 * - `notice` — show it. The pre-sign-up case, and also the backstop for an account that predates
 *   this plan or is being signed into from a second device (prd/18 criterion 3: this plan adds a
 *   gate in front and removes nothing).
 * - `login`  — the notice has been displayed and accepted on this device, but there is no account
 *   yet. Carry on to `/onboarding/login`, which is otherwise untouched.
 * - `flush`  — the acceptance was given before the account existed, and the account has no stamp.
 *   Write it through `markPrivacyConsent()` once, then carry on.
 * - `app`    — nothing to show and nothing to write.
 */
export type ConsentDestination = 'notice' | 'login' | 'flush' | 'app';

/** What the gate knows at the moment it decides. */
export interface ConsentGateInput {
  /** Whether a Supabase session exists. A guest is a session (anonymous auth) like any other. */
  hasSession: boolean;
  /**
   * The ISO timestamp written when the notice was accepted on this device, or `null` when there
   * is none — **including when storage threw or came back empty**. prd/18 criterion 4: a private
   * window, cleared site data or a throwing accessor must mean "ask again", never "assume
   * consent", so the absent case and the unreadable case are deliberately the same input here.
   */
  deviceAcceptedAt: string | null;
  /**
   * Whether *this account* already carries a `privacy_consented_at` stamp. The caller resolves the
   * hook's tri-state (`usePrivacyConsent()` returns `null` for "not known yet") before calling —
   * a spinner is not one of this function's answers, because "unknown" is not a destination.
   */
  accountConsented: boolean;
}

/**
 * The whole decision, in one place.
 *
 * **The row that matters most is the last one**: a session, a device record *and* an account stamp
 * answers `app`, not `flush`. `markPrivacyConsent()` upserts `now`, so flushing on every sign-in
 * would overwrite the original consent date, and it would do it **with no symptom at all**: nothing
 * in app/ or src/ renders that date — app/onboarding/privacy.tsx's "You accepted this notice on
 * this account" carries no date and there is no date formatter in the client — so what the earliest
 * stamp protects is the §4(b) records duty (prd/18 criterion 2), not a line on a screen. That is
 * also why losing it would go unnoticed. This comment said "the very screen that reports that date
 * back to the user" until plan 49 measured it; app/(tabs)/index.tsx:375, the call site, had it
 * right. Making the flush conditional on the *account* having no stamp, rather than on the device
 * having a record, is the difference.
 *
 * With no session the account's state is not merely irrelevant but unknowable — there is no
 * `user_id` to read a row by — so both no-session rows ignore `accountConsented` entirely.
 */
export function consentDestination({
  hasSession,
  deviceAcceptedAt,
  accountConsented,
}: ConsentGateInput): ConsentDestination {
  // An empty string is not an acceptance. It is what a half-written or cleared record looks like,
  // and criterion 4 says every such case fails toward showing the notice.
  const deviceAccepted = deviceAcceptedAt !== null && deviceAcceptedAt !== '';

  if (!hasSession) return deviceAccepted ? 'login' : 'notice';
  if (accountConsented) return 'app';
  return deviceAccepted ? 'flush' : 'notice';
}
