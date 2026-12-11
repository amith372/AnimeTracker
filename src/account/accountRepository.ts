// Supabase account (email/password) sign-up/login/logout — Phase 7's new, separate identity layer
// alongside MAL login (then src/auth/authRepository.ts, deleted by Phase 8) and guest mode. An app
// account reads and writes Postgres directly, as every account has since the Phase 12 cutover
// superseded Phases 9/10; it has no MAL data of its own until the user optionally links MAL later
// (Phase 8), at which point Import/Discover-add/Push become available. See SPECS.md §1's account
// model: guest / "Continue with MyAnimeList" (Phase 8, creates an app account automatically) /
// "Create account" (this file, MAL-less until linked).
import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { callDeleteAccount } from '@/api/edgeFunctions';
import { userFacingMessage } from '@/repositories/errorMessage';
import { buildResetUrl } from '@/domain/appUrl';
import { siteOrigin } from '@/repositories/siteOrigin';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export type AccountAuthResult = { success: true } | { success: false; message: string };

// Sign-up has one more outcome than login does: whether the account is usable *now* or is waiting on
// a confirmation email. Which one you get is a project-level Supabase setting ("Confirm email"), not
// something the client picks, so the caller has to read it off the response rather than assume — the
// screen used to hardcode "check your email to confirm", which is a lie whenever confirmation is off
// (the user is already signed in) and sent people hunting for a mail that never arrives.
export type AccountSignUpResult = { success: true; needsConfirmation: boolean } | { success: false; message: string };

/**
 * Creates a new email/password account — or, if the caller is currently an anonymous guest
 * (see guestMode.ts), *upgrades* that session in place instead of creating a separate one.
 * `updateUser` keeps the same auth.uid() (and therefore every row already written under it), while
 * `signUp` would mint a new user and orphan the guest's data. This is the one thing that makes
 * "convert your guest library to a real account" possible.
 */
export async function signUpWithEmail(email: string, password: string): Promise<AccountSignUpResult> {
  if (!isSupabaseConfigured) {
    return { success: false, message: 'Accounts aren’t set up yet — Supabase isn’t configured.' };
  }
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session?.user.is_anonymous) {
    const { data, error } = await supabase.auth.updateUser({ email, password });
    if (error) return { success: false, message: error.message };
    // A pending email change parks the address in `new_email` until it's confirmed; with
    // confirmation off it lands in `email` straight away and this is empty.
    return { success: true, needsConfirmation: Boolean(data.user?.new_email) };
  }

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { success: false, message: error.message };
  // supabase-js returns a session only when the account is immediately usable. No session means the
  // project has "Confirm email" on and the account is inert until the emailed link is clicked.
  return { success: true, needsConfirmation: data.session === null };
}

/**
 * Gives the signed-in account a password, without touching anything else — plan 84 step 2
 * (prd/84, signed 2026-12-11).
 *
 * **Why this exists rather than a call to `signUpWithEmail` above, and this is the whole reason the
 * function is separate.** That helper branches on `session?.user.is_anonymous` to decide between
 * `updateUser` and `signUp`. **An account created by "Continue with MyAnimeList" is NOT anonymous**
 * — it is a permanent account with a synthetic confirmed address — so it would take the `signUp`
 * branch, mint a **new** `auth.uid()`, and leave every `series`, `series_entries`,
 * `user_library_meta` and `mal_accounts` row keyed to the old one. The user would appear to succeed,
 * land in an empty library, and have no obvious way back. **Never route this account class through
 * `signUpWithEmail`.**
 *
 * **A password alone is enough to make the account reachable**, which is why this is the first of
 * plan 84's two actions and the one that carries no risk. The synthetic address is a real,
 * `email_confirm: true` value in `auth.users.email`, so `logInWithEmail` with it works the moment a
 * password exists — no email change, and nothing that needs delivering to a domain this project
 * does not own.
 *
 * No `needsConfirmation` in the result: a password change is never gated on a confirmation email by
 * any Supabase setting, unlike an address change (see `changeAccountEmail`).
 */
export async function setAccountPassword(password: string): Promise<AccountAuthResult> {
  if (!isSupabaseConfigured) {
    return { success: false, message: 'Accounts aren’t set up yet — Supabase isn’t configured.' };
  }
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { success: false, message: error.message };
  return { success: true };
}

/**
 * Replaces the signed-in account's email address — plan 84 step 3 (prd/84 q1(c)).
 *
 * **`updateUser` keeps the same `auth.uid()`**, which is the property that matters: the library is
 * keyed to the id, not the address, so nothing moves and nothing is orphaned.
 *
 * ⚠️ **For a MAL-created account this has a consequence the caller must warn about, and prd/80 q1(c)
 * is not it — this is prd/84 q1(c).** `mal-oauth-callback`'s sign-in variant resolves "which account
 * is this MAL identity" by the `mal_accounts` row first and then by `findUserIdByEmail` on the
 * *synthetic address*. Plan 52 added that second key because `mal_refresh_token_if_needed` deletes
 * the `mal_accounts` row when MAL refuses a refresh token, and MAL's refresh tokens last a month.
 * **Changing the address destroys that second key**: if the row is later deleted, the next "Continue
 * with MyAnimeList" matches neither, falls through to `createUser`, and makes a **second, empty
 * account** while the library stays on the first. The user is not locked out — they have the
 * password this feature exists to give them — but it looks like data loss, so
 * `app/onboarding/account.tsx` warns at the point of change. **The accepted answer was to warn, not
 * to prevent**; the alternative was keeping a durable MAL-id record outside `mal_accounts`, which is
 * a new category of MAL-obtained user data on the server and so a `CLAUDE.md` guardrail #6 decision.
 *
 * `pending` is true when Supabase parked the address in `new_email` awaiting a confirmation click
 * rather than applying it. **On this project it is always false** — "Confirm email" is off, recorded
 * in `docs/setup.md` — but it is returned rather than assumed, because the setting is dashboard-only
 * and project-level, nothing in code can read it, and a screen that claimed an unconfirmed address
 * had taken effect would be telling the user to log in with something that does not work yet.
 */
export type EmailChangeResult = { success: true; pending: boolean } | { success: false; message: string };

export async function changeAccountEmail(email: string): Promise<EmailChangeResult> {
  if (!isSupabaseConfigured) {
    return { success: false, message: 'Accounts aren’t set up yet — Supabase isn’t configured.' };
  }
  const { data, error } = await supabase.auth.updateUser({ email });
  // The likeliest real rejection is the address already belonging to another account (prd/84 edge
  // case 1). Supabase's message is serviceable for that case, so it is passed through rather than
  // replaced with a guess at which of several causes applied.
  if (error) return { success: false, message: error.message };
  return { success: true, pending: Boolean(data.user?.new_email) };
}

export async function logInWithEmail(email: string, password: string): Promise<AccountAuthResult> {
  if (!isSupabaseConfigured) {
    return { success: false, message: 'Accounts aren’t set up yet — Supabase isn’t configured.' };
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { success: false, message: error.message };
  return { success: true };
}

/** D4's one sentence, shown whatever the server actually did. Module-level so the screen and the
 * test name the same string rather than two copies that drift by a word. */
export const RESET_REQUESTED_MESSAGE =
  'If that email has an account, a reset link is on its way. Check your spam folder too.';

/**
 * Where an emailed reset link should land, for this build — the configured origin plus
 * `/reset-password`, or null when there is no origin at all.
 *
 * Two lines because each half is owned elsewhere and neither is re-invented here: siteOrigin()
 * (src/repositories/siteOrigin.ts, shared with the share link) answers *where the app is*, and
 * buildResetUrl (src/domain/appUrl.ts, pure and unit-tested) answers *what the URL looks like*.
 */
function resetRedirectUrl(): string | null {
  return buildResetUrl(siteOrigin());
}

/**
 * Asks Supabase to email a password-reset link — plan 21 step 1. (Its PRD was deleted
 * 2026-11-23; the text resolves with `git show 2bcecd9:prd/11-forgot-password.md`.)
 *
 * **It never says whether the address has an account** (D4, success criterion 2). Supabase's
 * `resetPasswordForEmail` returns success for an unknown address by design, and reporting
 * otherwise would turn the screen into an account-existence oracle — which the rest of the app is
 * built to avoid (an unguessable share slug, RLS everywhere, a share page that will not say
 * whether a slug was ever real). So every outcome but two returns the same sentence.
 *
 * The two exceptions are both about the request never having been made, not about the address:
 *
 *  - **No origin.** A native build with `EXPO_PUBLIC_SITE_URL` unset has nowhere to send anyone,
 *    and this refuses rather than sending anyway: Supabase answers a missing `redirect_to` with
 *    the project's own Site URL, which drops the user on the Library's login gate holding a URL
 *    fragment nothing reads. "No reset at all" is the PRD's own answer to this case, and saying so
 *    beats a mail whose link goes nowhere useful.
 *  - **HTTP 429.** "Wait a minute and try again" is actionable, where swallowing it leaves a
 *    button that looks broken. Supabase's email rate limit is the only limit — this app adds no
 *    counter of its own, and stores nothing about who asked (success criterion 6).
 *
 * Nothing is logged, here or in the screen: an address typed into a reset field is exactly the PII
 * CLAUDE.md's "no secrets, tokens, or PII in logs" is about.
 */
export async function requestPasswordReset(email: string): Promise<AccountAuthResult> {
  if (!isSupabaseConfigured) {
    return { success: false, message: 'Accounts aren’t set up yet — Supabase isn’t configured.' };
  }
  const redirectTo = resetRedirectUrl();
  if (!redirectTo) {
    return {
      success: false,
      message: 'This build can’t send a reset link — open the web app to reset your password.',
    };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
  // 429 is the one failure worth surfacing; everything else collapses into the neutral sentence,
  // including "user not found", which is the whole point of D4.
  //
  // Supabase's own message is used rather than userFacingMessage's, as signUpWithEmail and
  // logInWithEmail above already do: on a rate limit it names the actual wait ("you can only
  // request this after N seconds"), which is the entire reason this status is not swallowed, and
  // userFacingMessage would replace it with a fallback since an AuthError is neither a network nor
  // a session error.
  if (error?.status === 429) {
    return { success: false, message: error.message || 'Too many attempts. Wait a minute and try again.' };
  }
  return { success: true };
}

export async function logOutAccount(): Promise<void> {
  if (!isSupabaseConfigured) return;
  await supabase.auth.signOut();
}

/**
 * "Delete everything" — the account's whole library, its MyAnimeList link and the account record
 * itself, irreversibly. Lives here beside logOutAccount because it is the other end of the same
 * account lifecycle; the actual deleting is an Edge Function (supabase/functions/delete-account),
 * since removing an auth.users row is a service_role operation no client JWT can do.
 *
 * Signs out locally afterwards. That isn't cosmetic: the stored session's user no longer exists,
 * so every subsequent request would fail in a way no screen has a sensible state for. Signing out
 * also clears the cached library (src/repositories/realtime.ts's resubscribe on a null user), so
 * the deleted account's data doesn't linger on screen after it's gone from the server.
 *
 * The sign-out runs even if the delete reports a failure: whatever happened server-side, the
 * caller asked to be rid of this account on this device.
 */
export async function deleteAccountAndData(): Promise<AccountAuthResult> {
  if (!isSupabaseConfigured) {
    return { success: false, message: 'Accounts aren’t set up yet — Supabase isn’t configured.' };
  }
  try {
    const { remaining } = await callDeleteAccount();
    await supabase.auth.signOut();
    if (remaining.length > 0) {
      return { success: false, message: `Your account was deleted, but some data couldn’t be removed (${remaining.join(', ')}).` };
    }
    return { success: true };
  } catch (e) {
    await supabase.auth.signOut();
    return { success: false, message: userFacingMessage(e, 'Couldn’t delete your account. Nothing was deleted — try again.') };
  }
}

/**
 * Reactive account session state, and the app's only session source: supabase-js's
 * onAuthStateChange fires on every sign-in/sign-out/token-refresh, so this hook stays live with no
 * manual refresh() call needed after signUpWithEmail/logInWithEmail/logOutAccount. Every other
 * session-derived hook is built on this one rather than on storage — guestMode.ts's useIsGuest
 * reads the session this returns, which is why it is reactive too, and that file's comment says the
 * same thing. Keep the two in step.
 */
export function useAccountSession(): { session: Session | null; loading: boolean } {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });
    return () => subscription.subscription.unsubscribe();
  }, []);

  return { session, loading };
}
