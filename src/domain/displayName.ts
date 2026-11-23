// Who the sidebar greets — originally plan 6 (its PRD was deleted when its last check cleared and
// resolves with `git show 03a7ee1:prd/3-welcome-greeting.md`), narrowed by plan 31 step 4 /
// `prd/15-server-side-storage.md`.
//
// **The MAL username used to win here and is gone on purpose.** It was read from
// `user_metadata.mal_username`, which is personal information of a MAL user held on our server —
// one of the three things `CLAUDE.md` guardrail #6 puts inside MAL §3(c)'s scope. Plan 31 step 4
// stopped storing it, so this resolver stops reading it: a greeting is not worth the one piece of
// the §3(c) inventory that was costing nothing to keep. The consequence is that a MAL-created
// account (whose only address is the synthetic placeholder below) now has no name to show and the
// caller renders "Welcome back" — the same path already shipped for accounts that linked MAL
// before 2026-10-14 and never got a username stored.
//
// Pure and import-free so Jest can test the resolution order directly; the hook that feeds it a
// live Supabase session lives in src/account/displayName.ts.

/** The synthetic address mal-oauth-callback mints for an account created by "Continue with
 * MyAnimeList" — MAL's API never exposes a real email. It is a placeholder nobody ever logs in
 * with, so it must never reach the screen: "Welcome mal-123456" is worse than no name at all, and
 * it is the exact failure this feature exists to avoid. */
const SYNTHETIC_MAL_EMAIL = /^mal-\d+@mal-users\.animetracker\.app$/i;

export interface DisplayNameInput {
  /** A Supabase anonymous session — a real, temporary account, not a read-only mode. */
  isAnonymous: boolean;
  email: string | null | undefined;
}

/**
 * The name to greet, or null when there is no honest one to show (the caller says "Welcome back").
 *
 * Order, and why each step beats the one after it:
 *
 *  1. **Email local-part**, ignoring the synthetic MAL placeholder above. Beats "Guest" because an
 *     account with an email is not a guest.
 *  2. **"Guest"** for an anonymous session with nothing better.
 *  3. **null** — a real account with no usable address, which now includes every account created
 *     by "Continue with MyAnimeList". Deliberately not "Guest", which would be a lie about a
 *     permanent account.
 */
export function resolveDisplayName(input: DisplayNameInput): string | null {
  const email = input.email?.trim();
  if (email && !SYNTHETIC_MAL_EMAIL.test(email)) {
    const localPart = email.split('@')[0]?.trim();
    if (localPart) return localPart;
  }

  if (input.isAnonymous) return 'Guest';

  return null;
}
