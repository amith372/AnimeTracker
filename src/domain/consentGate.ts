// Where a cold start goes, given what the device and the account each know about the privacy
// notice — plan 34 step 2 / prd/18-consent-before-signup.md, signed off 2026-11-09, with the
// version comparison added by plan 49 step 5 / prd/35-an-age-and-a-version.md, signed off
// 2026-11-18.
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
// account afterwards. Hence two sources, not one.
//
// **What plan 49 changed, and why it is a version rather than a boolean.** MAL's privacy policy
// §14 lets them amend at any time and says data already collected stays under "the rules ... that
// applied at the time the information was collected" — a floor that cannot be met at all without
// knowing *which* notice someone accepted. So "has consented" is not a question this gate can
// answer any more; "has consented to the notice as it reads now" is. Both sides of the decision
// therefore carry a version, and both compare it against `CURRENT_PRIVACY_NOTICE_VERSION` below.
// An integer rather than a hash of the notice text or a date (prd/35 q4 (a)): §14's duty attaches
// to *material* changes, and an integer is the only one of the three a human bumps deliberately —
// a hash re-gates on a typo and a date re-gates on an edit that changed nothing.
//
// **A version we cannot name is BEHIND, not absent.** `null` on either side means "accepted some
// version that was never recorded" — every account that predates
// `20261203000000_privacy_notice_version.sql`, and every device record written before step 7's
// format change — and the answer for it is to show the notice. It deliberately does *not* mean
// "never accepted": that is `privacy_consented_at` being null, which is a different column and not
// an input here. Nothing is backfilled, because a backfill would invent per row exactly the
// consent §4(f) exists to require (the migration's own rule, and prd/35's first edge case).

/**
 * The version of the notice text that `app/onboarding/privacy.tsx` currently shows.
 *
 * **Bump this by hand, and only for a change that is material** — that judgement is the reason
 * prd/35 q4 chose an integer over a content hash, and it is a judgement an artefact cannot make.
 * Bumping it re-gates every account and every device at the older version, which is q5 (a): the
 * notice is shown again, the new version and a new "most recent acceptance" timestamp are written,
 * and `privacy_consented_at` — the EARLIEST acceptance, which answers §4(b)'s records duty — is
 * never overwritten.
 *
 * **It stays 1 across plan 49 step 7's rewrite of the notice, and that is a decision rather than
 * an oversight.** Bumping is how an account or a device that accepted an *earlier* notice gets
 * shown the new one — and no record anywhere names version 1, because nothing had ever written a
 * version before step 6 and step 6's write has not reached production (the column is in a pending
 * migration). Every record in existence is `null`, which is behind, so every one of them is shown
 * the new text whatever this number says; a bump would re-gate the same people twice over and leave
 * 1 as a version no human ever read. **1 is now the text as step 7 rewrote it**, which is what
 * "earns its name" meant when this comment was written at step 5.
 *
 * **The cost an integer carries and the other two answers do not is that it can be forgotten** —
 * the notice edited with the number left alone. That is `__tests__/privacyNoticeVersion.test.ts`
 * (prd/35 q7 (a), written at step 7 because it has to pin the copy step 7 rewrites): it fails if
 * the notice's text changes without this number moving, **and** if this number moves without the
 * text changing. The pairing is what buys back a content hash's only advantage.
 */
export const CURRENT_PRIVACY_NOTICE_VERSION = 1;

/**
 * The four things a cold start can do about the notice.
 *
 * - `notice` — show it. The pre-sign-up case; the backstop for an account that predates plan 34 or
 *   is being signed into from a second device (prd/18 criterion 3: this plan adds a gate in front
 *   and removes nothing); and, since plan 49, the re-gate for anyone at an older version.
 * - `login`  — the notice as it reads now has been displayed and accepted on this device, but there
 *   is no account yet. Carry on to `/onboarding/login`, which is otherwise untouched.
 * - `flush`  — the acceptance was given before the account existed, or before this version of the
 *   notice, and the account is not at the current version. **What the write must do is q5 (a), and
 *   it is not symmetrical:** record the version and the most recent acceptance
 *   (`privacy_notice_version`, `privacy_notice_accepted_at`) and leave `privacy_consented_at`
 *   exactly as it is. Writing `now` into that column is q5 (b), the answer prd/35 names as the
 *   trap, and `markPrivacyConsent()` does it today by upserting — so step 6 is where that write
 *   becomes earliest-preserving, and until it does, no caller passes a version that can reach this
 *   answer with a stamp already on the row.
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
   * An empty string is checked again below rather than trusted to the boundary, because failing
   * the wrong way costs an account created without the notice and failing this way costs a tap.
   */
  deviceAcceptedAt: string | null;
  /**
   * Which version of the notice that device record was an acceptance of, or `null` for a record
   * that does not say — which is every record written before step 7's format change, and reads as
   * behind rather than as absent (prd/35's second edge case: re-asking someone who did accept is
   * the cost, and inventing a version they never saw is the thing that must not happen).
   *
   * **It is the device, not the person.** `deviceConsent.ts` is deliberately not keyed per user —
   * "a fact about this device having displayed the notice" — which is the right scope for *having
   * been shown a document* and the wrong scope for anything about a person. prd/35's shared-device
   * edge case is why that asymmetry is written down: the account-side value is the one that
   * matters, and this one is a pre-sign-up convenience.
   */
  deviceAcceptedVersion: number | null;
  /**
   * Which version of the notice *this account* has accepted (`user_library_meta`'s
   * `privacy_notice_version`), or `null` for an account that carries no version — see the header:
   * behind, not absent, and never backfilled.
   *
   * The caller resolves the hook's three values (`useAcceptedNoticeVersion()` returns `undefined`
   * for "not known yet", and `null` for an account carrying no version, which *is* an answer)
   * before calling — a spinner is not one of this function's answers, because "unknown" is not a
   * destination.
   */
  accountAcceptedVersion: number | null;
}

/**
 * Whether a recorded version counts as having accepted the notice as it reads now.
 *
 * **`>=`, not `===`**, and the difference is reachable: an older bundle of the app can be running
 * against a record written by a newer one (the web build is a static deploy and a native build is
 * whatever is installed), and someone who accepted a *later* notice than the one this code shows
 * has not been under-informed. Equality there would re-gate them and then write the older version
 * back over the newer one.
 *
 * **Exported as of plan 49 step 6, because there are five gates and not one.** Besides
 * `consentDestination` below, `src/domain/tasteProfile.ts` and `src/domain/candidateGenerator.ts`
 * each refuse to build a payload without consent, and both now ask this question rather than
 * testing a timestamp for presence (prd/35's table of five presence checks). One comparison in one
 * place is the point: a second copy of `>=` is how the gate that decides what the user sees and
 * the gate that decides what leaves the app drift apart, and the one that drifts silently is the
 * second.
 *
 * **The two Edge Function gates cannot import this, and carry a duplicate instead** —
 * `supabase/functions/_shared/privacyNotice.ts`, the Deno half, because `supabase/functions/` is a
 * separate runtime with no path into `src/`. That is the same narrow duplication the monthly sync
 * already lives with (CLAUDE.md's Edge Function convention), and it is pinned rather than trusted:
 * `__tests__/tasteProfileFunction.test.ts` and `__tests__/tasteCandidatesFunction.test.ts` both
 * assert the server's constant is the same number as this file's.
 */
export function acceptedCurrentVersion(version: number | null): boolean {
  return version !== null && version >= CURRENT_PRIVACY_NOTICE_VERSION;
}

/**
 * The whole decision, in one place.
 *
 * **The row that matters most is the last one**: a session and an account already at the current
 * version answers `app`, not `flush`. `markPrivacyConsent()` upserts `now`, so flushing on every
 * sign-in would overwrite the original consent date, and it would do it **with no symptom at all**:
 * nothing in app/ or src/ renders that date — app/onboarding/privacy.tsx's "You accepted this
 * notice on this account" carries no date and there is no date formatter in the client — so what
 * the earliest stamp protects is the §4(b) records duty (prd/18 criterion 2, prd/35 criterion 3),
 * not a line on a screen. That is also why losing it would go unnoticed. This comment said "the
 * very screen that reports that date back to the user" until plan 49 measured it;
 * the call site had it right (`app/(tabs)/index.tsx` then,
 * `src/components/library/useLibraryGate.tsx` since plan 97 step 4 moved the gate into a hook). Making the flush conditional on the
 * *account* not being at the current version, rather than on the device having a record, is the
 * difference.
 *
 * With no session the account's state is not merely irrelevant but unknowable — there is no
 * `user_id` to read a row by — so both no-session branches ignore `accountAcceptedVersion`
 * entirely. The `login` branch compares the device's version for the reason prd/35's third edge
 * case gives: it is the one path this plan exists to protect, so a bare presence test there would
 * make it the one path that skips a changed notice.
 */
export function consentDestination({
  hasSession,
  deviceAcceptedAt,
  deviceAcceptedVersion,
  accountAcceptedVersion,
}: ConsentGateInput): ConsentDestination {
  // An empty string is not an acceptance. It is what a half-written or cleared record looks like,
  // and criterion 4 says every such case fails toward showing the notice — including a record that
  // somehow carries a version with no date beside it, which is half of a structured value and not
  // an acceptance of anything.
  const deviceAccepted =
    deviceAcceptedAt !== null && deviceAcceptedAt !== '' && acceptedCurrentVersion(deviceAcceptedVersion);

  if (!hasSession) return deviceAccepted ? 'login' : 'notice';
  if (acceptedCurrentVersion(accountAcceptedVersion)) return 'app';
  return deviceAccepted ? 'flush' : 'notice';
}

/**
 * What the device's own record of the acceptance holds — plan 49 step 7 / prd/35 q4.
 *
 * Two values where there used to be one bare ISO string, because the gate above needs to know
 * *which* notice that device displayed, not merely that it displayed one. `at` is the acceptance
 * timestamp (still ISO-8601, still the value that eventually becomes `privacy_consented_at`);
 * `version` is the notice it was an acceptance of, or `null` for a record that does not say.
 *
 * **`null` is behind, never absent** — the same rule as the account side, and prd/35's second edge
 * case is precisely about it: a record written before this format change is one bare timestamp with
 * no version beside it, and reading it as absent would re-ask someone who did accept while reading
 * it as current would credit them with a notice they never saw. Behind is the third answer, and it
 * costs one more display of the notice.
 */
export interface DeviceConsentRecord {
  /** When the notice was accepted on this device, ISO-8601. Never blank — a blank is an absence. */
  at: string;
  /** Which notice that was, or `null` for a record that does not name one (behind, not absent). */
  version: number | null;
}

/**
 * The stored string as a record, or `null` for every form of absence.
 *
 * **prd/18 criterion 4's rule had to survive this change verbatim, with one member added**: a
 * missing key, a blank value and a throwing accessor were already deliberately the same input, and
 * q4 adds **unparseable** as a fourth. All four answer `null`, which the gate reads as "show the
 * notice" — the direction where a mistake costs a tap rather than an account created without the
 * notice ever being displayed.
 *
 * **Why the shape decides which branch runs, rather than a `try` around everything.** A legacy
 * record is a bare timestamp, which is not valid JSON, so `JSON.parse` throwing cannot tell "the
 * old format" from "half a byte of garbage" — and those two want opposite answers (behind vs.
 * absent). So a value that opens as a JSON object or array is held to being one, and anything else
 * is read as the old format. `{oops` is therefore absence and `2026-01-01T00:00:00.000Z` is a
 * consent to an unknown version, which is what prd/35's second edge case asks for.
 *
 * A structured record with no usable `at` is absence too: a version with no date beside it is half
 * of a value, and `consentDestination` makes the same judgement one level up for the same reason.
 * A structured record whose `version` is not an integer keeps the date and loses the version —
 * behind, because an unrecognisable version is exactly "accepted some notice we cannot name".
 */
export function parseDeviceConsent(stored: string | null): DeviceConsentRecord | null {
  if (stored === null) return null;
  const trimmed = stored.trim();
  if (trimmed === '') return null;

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return null;
    }
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    const { at, version } = parsed as { at?: unknown; version?: unknown };
    if (typeof at !== 'string' || at.trim() === '') return null;
    return { at, version: Number.isInteger(version) ? (version as number) : null };
  }

  // The old format: one bare ISO string under the same key. Not validated as a date, exactly as it
  // never was — the only test it ever had to pass was being non-blank, and tightening that here
  // would turn records this app itself wrote into absences.
  return { at: trimmed, version: null };
}

/**
 * A record as it goes to storage — the other half of `parseDeviceConsent`, kept beside it so the
 * two cannot disagree about the format.
 *
 * `version` is a plain `number` and not `number | null` on purpose: a writer always knows which
 * notice it just displayed, and a record written with no version would be one this app had to
 * re-gate on the next launch for no reason.
 */
export function formatDeviceConsent(at: string, version: number): string {
  return JSON.stringify({ at, version });
}
