// The share link's pure parts — plan 4 step 1; the decisions are `SPECS.md` §9.
//
// Pure so Jest can test them directly, the same split displayName.ts uses: the Postgres row and
// the live origin belong to src/repositories/ShareRepository.ts (the origin itself to
// ./siteOrigin.ts since plan 21 step 1), while what a URL looks like and what a typed-in nickname
// narrows to live here. Its one import is another domain module, so it stays testable with no
// mocking.
//
// Note what is *not* here: nothing generates a slug. The slug is a Postgres column default
// (20261015010000_shared_libraries.sql) and the client cannot write that column at all, so there
// is no client-side slug code to get wrong.
import { buildAppUrl } from './appUrl';

/** The route a shared list renders on: `app/s/[slug].tsx`, built in step 3. Outside the tabs group
 * on purpose — the login-and-consent gate lives in `app/(tabs)/index.tsx`, so a top-level route is
 * what lets a viewer with no session land here without being redirected to a login screen. */
export const SHARE_PATH_PREFIX = '/s/';

/** What Postgres will accept in `display_name` (its length check is the same number). Mirrored
 * into the TextInput's maxLength so the cap is felt while typing rather than as a failed write. */
export const MAX_SHARE_NAME_LENGTH = 60;

/**
 * The URL to show and copy, or null when there is no origin to build it from.
 *
 * Null rather than a relative path or a guess: a half-built link is worse than none, because its
 * whole purpose is to be pasted into a chat where nothing can repair it. The screen says the link
 * can't be built and shows the slug instead.
 *
 * Trailing slashes are stripped because an origin is configured by hand
 * (EXPO_PUBLIC_SITE_URL) and `https://example.com/` + `/s/abc` is a double slash that some static
 * hosts answer with a 404 rather than normalizing. That stripping is `buildAppUrl`'s as of plan 21
 * step 1, which needed the identical rule for the reset link; the empty-slug guard stays here,
 * being the one part that is about a slug rather than about an origin.
 */
export function buildShareUrl(origin: string | null | undefined, slug: string): string | null {
  const token = slug.trim();
  if (!token) return null;
  return buildAppUrl(origin, `${SHARE_PATH_PREFIX}${token}`);
}

/**
 * The nickname as it should be stored: trimmed, capped, and null when there is nothing left.
 *
 * Null is the "no nickname" value the page turns into "A shared anime list", so whitespace-only
 * input has to collapse to it — storing '  ' would publish a heading that renders as empty and
 * reads as a broken page. The cap is enforced here as well as in the TextInput and in Postgres
 * because this function is what every write goes through, and of the three it is the only one a
 * future caller cannot bypass by accident.
 */
export function normalizeShareName(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed) return null;
  return trimmed.slice(0, MAX_SHARE_NAME_LENGTH);
}
