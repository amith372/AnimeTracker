// The app's own public URLs — the one rule for turning a configured origin into a link.
//
// Pure and import-free so Jest can test it directly, the same split src/domain/shareLink.ts and
// displayName.ts use: reading *where* the app is served from touches `process.env`, `Platform` and
// `window`, so it lives in src/repositories/siteOrigin.ts; what a URL built from that origin looks
// like lives here.
//
// Why this file exists rather than a second copy of the rule. plan 4's share link (buildShareUrl,
// shareLink.ts) and plan 21's password reset both need "a configured origin, trailing slashes
// stripped, plus a path we own". That normalization is small enough to retype and exactly the kind
// that stays correct until it doesn't — a `https://example.com/` the share link strips and the
// reset link doesn't is a double slash some static hosts answer with a 404 rather than
// normalizing, on the one flow where the link is a credential. One rule, two callers, as
// src/account/session.ts did for `requireUserId`.

/**
 * An origin reduced to the form a path can be appended to, or null when there is nothing usable.
 *
 * Null rather than a relative path or a guess, for the reason buildShareUrl already gives: a
 * half-built link is worse than none, because both of this rule's callers produce a URL that
 * leaves the app — pasted into a chat, or sent in an email — where nothing can repair it. The
 * caller says it cannot build one instead.
 */
export function normalizeOrigin(origin: string | null | undefined): string | null {
  const base = origin?.trim().replace(/\/+$/, '');
  return base || null;
}

/**
 * `origin` + `path` as one URL, or null when the origin is unusable.
 *
 * `path` is expected to start with its own slash (`/s/`, `/reset-password`) and is not normalized:
 * both call sites are our own route constants rather than anything typed in, so a rule for
 * repairing them would be guarding against a bug no input can cause.
 */
export function buildAppUrl(origin: string | null | undefined, path: string): string | null {
  const base = normalizeOrigin(origin);
  if (!base) return null;
  return `${base}${path}`;
}

/** The route the emailed reset link lands on: `app/reset-password.tsx`, built in plan 21 step 3.
 * Outside the tabs group for the same reason `/s/` is — the login gate lives in
 * `app/(tabs)/index.tsx`, and someone arriving from an email has no session yet, so a route inside
 * that group would bounce them to the screen they cannot get past (plan 21, Constraints). */
export const RESET_PASSWORD_PATH = '/reset-password';

/**
 * Where Supabase should send someone who asked to reset their password, or null when this build
 * has no origin to send them to.
 *
 * **One target for every platform** (plan 21 D2, signed off 2026-11-07 — that PRD was deleted
 * 2026-11-23 and its D-numbers and Constraints resolve with
 * `git show 2bcecd9:prd/11-forgot-password.md`): the web app's own origin,
 * on a phone as much as in a browser. The alternative — `animetracker://reset-password` on native,
 * mirroring §1's OAuth split — means hand-parsing a token out of a URL *fragment* on the one flow
 * where getting it wrong half-applies a credential change, since supabase-js runs the implicit
 * flow here and a fragment is invisible to the router's params.
 *
 * Null is the "a native build with no configured web origin has no reset at all" case the PRD's
 * edge cases name. It is a refusal, not a fallback: Supabase answers a missing `redirect_to` with
 * the project's own Site URL, which lands the user on the Library's login gate holding a fragment
 * nothing reads — a worse outcome than being told plainly that the link cannot be sent.
 */
export function buildResetUrl(origin: string | null | undefined): string | null {
  return buildAppUrl(origin, RESET_PASSWORD_PATH);
}
