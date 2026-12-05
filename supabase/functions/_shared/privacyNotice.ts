// The server-side half of the privacy-notice gate — plan 49 step 6 /
// prd/35-an-age-and-a-version.md, signed off 2026-11-18.
//
// Deliberately free of imports and of `Deno.` globals, exactly like `_shared/pushTargets.ts` and
// `_shared/oauthOrigin.ts`, and for the reason those headers give: it can then be imported and
// EXECUTED by Jest instead of having its source text asserted at. That matters more here than it
// does for either of them, because the thing worth asserting is that **this file's number is the
// same number the client's is** — and a source-text test could only ever check that the digit
// appears somewhere.
//
// **This is a duplicate, and it is a duplicate on purpose.** `src/domain/consentGate.ts` owns
// `CURRENT_PRIVACY_NOTICE_VERSION` and `acceptedCurrentVersion` for the whole client; Edge
// Functions run in Deno with no path into `src/`, so the comparison cannot be imported and has to
// be restated. That is the same narrow duplication the monthly sync already lives with (CLAUDE.md's
// Edge Function convention, and SPECS.md §6's exception), and the rule that comes with it is the
// same: the duplication is pinned by a test rather than trusted to whoever bumps the client
// constant next. `__tests__/tasteProfileFunction.test.ts` and
// `__tests__/tasteCandidatesFunction.test.ts` both import this module and the client's and assert
// the two numbers are equal, so bumping one alone fails the suite.
//
// **Why the server checks at all.** Both callers hold the Groq key, and the client-side gates
// (`buildTastePayload`, `buildGeneratorPayload`) are a promise rather than a boundary: an anon key
// is in every bundle, so either gate failing alone must not be able to send a library to a third
// party. The functions' own headers carry the longer form of that argument.

/**
 * The notice version these functions require. **Bump it with the client's, never on its own.**
 *
 * It is not independently meaningful: it exists because this runtime cannot read
 * `src/domain/consentGate.ts`, and its only correct value is whatever that file says. See this
 * file's header for what holds the two together.
 */
export const CURRENT_PRIVACY_NOTICE_VERSION = 1;

/** The two columns of `user_library_meta` this gate reads, as a row may or may not exist. */
export interface PrivacyConsentRow {
  privacy_consented_at: string | null;
  privacy_notice_version: number | null;
}

/**
 * Whether this account has accepted the notice **as it reads now** — the question MAL's privacy
 * policy §14 forces, since data already collected stays under the rules in force when it was
 * collected and an account still at an older notice consented to something else.
 *
 * Two conditions, and they fail for different reasons worth keeping apart in a reader's head:
 *
 * - **No row, or no `privacy_consented_at`** — never accepted anything. The client gate sends such
 *   an account to the notice before it can reach either of these functions at all; this is the
 *   backstop for the case where it did not.
 * - **A `privacy_notice_version` that is null or behind** — accepted a notice, but not this one.
 *   Null is BEHIND rather than absent: every account that predates
 *   `20261203000000_privacy_notice_version.sql` carries one, and nothing is backfilled, because a
 *   backfill would invent per row exactly the consent §4(f) exists to require.
 *
 * `>=` rather than `===`, for the reason `consentGate.ts`'s twin of this comparison gives: a
 * deployed function can be older than the client bundle that wrote the row, and someone who
 * accepted a *later* notice has not been under-informed.
 */
export function acceptedCurrentNotice(row: PrivacyConsentRow | null | undefined): boolean {
  if (!row?.privacy_consented_at) return false;
  const version = row.privacy_notice_version;
  return version !== null && version !== undefined && version >= CURRENT_PRIVACY_NOTICE_VERSION;
}
