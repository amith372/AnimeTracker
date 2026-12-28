// Email/password account screen — Phase 7's "Create account" path (see SPECS.md §1's account
// model). Reachable from the login screen and, once signed in, from the Library's more-menu.
//
// Also where "Link MyAnimeList" lives for a signed-in account that doesn't have one yet (an
// account created via "Continue with MyAnimeList" already does, and this screen doesn't offer to
// re-link it — see src/account/malLinkRepository.ts's linkMalAccount, the authenticated variant of
// the same OAuth flow used by the login screen's sign-in variant).
//
// Three render branches, not two: a real signed-in account, a guest (anonymous session — see
// src/account/guestMode.ts), and signed-out. The guest branch is what lets someone who started
// without an account upgrade in place, keeping everything they already tracked.
//
// The two signed-in branches get *different* exits, which is the one place they deliberately
// diverge. A real account has two genuinely different actions — log out ends a session you can
// come back to, Delete everything erases the library and the auth.users row. For a guest that
// difference collapses: an anonymous session can never be signed into again, so signing out
// abandons the rows on the server forever while deleting erases them, and the only thing that
// differs is invisible to the person choosing. So the guest branch has exactly one exit and it is
// the one that deletes.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type StyleProp, type TextStyle } from 'react-native';
import { Button, Dialog, Portal, Text, TextInput } from 'react-native-paper';
import { isSupabaseConfigured } from '@/account/supabaseClient';
import {
  deleteAccountAndData,
  logInWithEmail,
  logOutAccount,
  requestPasswordReset,
  RESET_REQUESTED_MESSAGE,
  changeAccountEmail,
  setAccountPassword,
  signUpWithEmail,
  useAccountSession,
} from '@/account/accountRepository';
import { useIsGuest } from '@/account/guestMode';
import { linkMalAccount, useMalLinkStatus } from '@/account/malLinkRepository';
import { isSyntheticMalEmail } from '@/domain/malAccountEmail';
import { PasswordField } from '@/components/PasswordField';
import { REPORT_EMAIL } from '@/domain/contact';
import { useHasCompletedInitialImport, useLibrary } from '@/repositories/AnimeRepository';
import { SWEEP_DROPOUT_DETAIL, droppedFromSweep } from '@/domain/sweepDropout';
import { MAL_LINK_LOST_MESSAGE } from '@/repositories/errorMessage';
import { layout, radii, spacing } from '@/theme/colors';
import { dialogStyle } from '@/theme/dialog';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

// The words on the destructive exit, which are the whole difference between the two signed-in
// branches (see the header). A pair of constants rather than inline strings so neither branch can
// quietly end up with the other's wording — for a guest, "account" and "log out" are both false,
// and this dialog is now the only thing between them and a permanent delete.
type DeleteWording = {
  button: string;
  title: string;
  // Reads first: what is, and isn't, being deleted.
  scope: string;
  // Reads second: why it can't be undone.
  warning: string;
  confirm: string;
};

const ACCOUNT_DELETE_WORDING: DeleteWording = {
  button: 'Delete everything',
  title: 'Delete everything?',
  scope:
    'This deletes everything this app stores — your library, your MyAnimeList link and the account itself. ' +
    'Your list on MyAnimeList is not touched; it stays exactly as it is on their site.',
  warning: 'It can’t be undone.',
  confirm: 'Delete everything',
};

const GUEST_DELETE_WORDING: DeleteWording = {
  button: 'Leave guest mode and delete this list',
  title: 'Leave guest mode and delete this list?',
  scope:
    'This deletes what this app has stored for your guest session — the shows you’ve tracked here and your ' +
    'MyAnimeList link. Your list on MyAnimeList is not touched; it stays exactly as it is on their site.',
  warning: 'A guest list can’t be signed into again, so this can’t be undone.',
  confirm: 'Delete this list',
};

/**
 * Why the two buttons under the form are disabled, said in words beside them.
 *
 * On arrival both fields are empty, so "Create account" and "Log in to an existing account" both
 * render disabled with nothing explaining the condition — and on the guest branch that means both
 * paths *out* of guest mode read as unavailable while the one that deletes the list reads as
 * available. `app-screens.md`'s rule for a disabled control: it stays legible and says why it is
 * disabled.
 *
 * Shown only while it is true, and in the same slot the server's own `message` uses, so the form
 * gains no permanent line of instruction for a condition that lasts until the first keystroke.
 */
function CredentialsHint({ email, password, style }: { email: string; password: string; style?: StyleProp<TextStyle> }) {
  if (email.length > 0 && password.length > 0) return null;
  return (
    <Text variant="bodySmall" style={style}>
      Enter an email and a password to create an account or log in.
    </Text>
  );
}

/**
 * "Forgot your password?" — plan 21 step 2, D1. (That plan's PRD was deleted 2026-11-23, both
 * its gate lines having cleared; its D-numbers resolve with
 * `git show 2bcecd9:prd/11-forgot-password.md`.)
 *
 * One component for the same reason `PasswordField` is one: it renders on **both** branches that
 * have a password field, and the guest branch needs it as much as the signed-out one. A guest who
 * owns an account and has forgotten its password is exactly the person stuck there — the same
 * reasoning that put "Log in to an existing account" on that branch, since without it their only
 * route to a login screen was to delete their guest list first.
 *
 * Not disabled on an empty email, deliberately. A disabled text link reads as broken rather than
 * as conditional, and the alternative — a reason line of its own beside `CredentialsHint`'s —
 * states the same requirement twice on arrival, when both are showing. The precondition is
 * answered on press instead, in the message slot every other outcome on this screen uses.
 *
 * `styles.button` rather than a compact variant, so it inherits whatever height the four text
 * buttons already here have and adds no thirteenth touch-target site (`DESIGN.md`'s Touch-Target
 * Rule, `__tests__/touchTargets.test.ts`).
 */
function ForgotPasswordLink({ onPress, disabled, style }: { onPress: () => void; disabled: boolean; style?: StyleProp<TextStyle> }) {
  return (
    <Button mode="text" onPress={onPress} disabled={disabled} style={style}>
      Forgot your password?
    </Button>
  );
}

/**
 * The standing line of help for an account that has no password to reset — plan 21 D3.
 *
 * **Shown always, never conditionally**, which is the whole point: a sentence that appeared only
 * when the typed address belonged to a MAL-created account would answer the question D4 exists to
 * refuse to answer. It is true regardless of what is in the field, so it is safe to say to
 * everyone and tells an attacker nothing.
 *
 * It renders on both the signed-out and guest branches. D3 adds nothing *else* for a guest — they
 * already have the conversion copy — but this line is not about being a guest: it is about an
 * account whose identity came from MAL, which a guest can own and try to log into from that branch
 * just as a signed-out visitor can.
 *
 * `mal-oauth-callback` mints `mal-<id>@mal-users.animetracker.app` for those accounts, so no real
 * address will ever match one and no mail could reach that domain even if it did. Without this
 * line, the honest neutral sentence from D4 is the only answer such a user ever gets, and they
 * would wait for an email that cannot arrive.
 *
 * ⚠️ **The wording changed on 2026-12-11 (plan 84) because the old one became FALSE.** It used to
 * end *"— those accounts have no password."*, which was true until this screen started offering
 * them one. The replacement had a constraint on it rather than being a free rewrite: it has to stay
 * **unconditional**, so "or your password if you've set one" covers both cases without the screen
 * ever revealing which case a typed address is in. **Making it conditional is the thing that is
 * forbidden**, not the wording — and `__tests__/credentialFields.test.ts` pins both halves now: the
 * absence of a guard on either call site, and the absence of the old absolute claim.
 */
function MalAccountHint({ style }: { style?: StyleProp<TextStyle> }) {
  return (
    <Text variant="bodySmall" style={style}>
      Signed in with MyAnimeList? Use Continue with MyAnimeList, or your password if you’ve set one.
    </Text>
  );
}

export default function AccountScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  const { session, loading } = useAccountSession();
  // Plan 84 (prd/84): the account class whose only credential is held by MyAnimeList. The predicate
  // is in src/domain/malAccountEmail.ts rather than inline so the greeting resolver and this screen
  // cannot drift — two copies of a pattern that must match mal-oauth-callback's own address format
  // character for character is exactly the drift that would show up as a mild, confusing symptom
  // (no password offered, the raw address on screen) rather than a loud one. False for a guest,
  // whose conversion path is signUpWithEmail's anonymous branch and is not this.
  const isMalOnlyAccount = isSyntheticMalEmail(session?.user.email);
  const isGuest = useIsGuest();
  const [malLinked, refreshMalLinked] = useMalLinkStatus();
  // Plan 76 step 3 (`prd/62`, q3 = both surfaces): has the link STOPPED WORKING, as against never
  // having existed? The predicate and the whole of the reasoning are in src/domain/sweepDropout.ts.
  //
  // **This screen is where the distinction was already being got wrong**, which is why q3 took it
  // as well as the Library. Both `malLinked === false` branches below are reached by two
  // populations the sweep cannot tell apart — an account that never linked, and one whose
  // `mal_accounts` row MAL's refusal deleted — and the signed-in branch told both of them "Link
  // MyAnimeList to import your list and update it from here", which addresses someone who has no
  // list to import. That sentence is correct for the first population and is the wrong thing to
  // say to the second; nothing here changes what the first population reads.
  // Reads the same `user_library_meta` row the Library's two cold-start gates do, through the same
  // shared query (AnimeRepository's useLibraryMetaValue), so mounting it here costs one request on
  // this screen rather than one per reader.
  const hasImported = useHasCompletedInitialImport();
  const malLinkHasBeenLost = droppedFromSweep({ malLinked, hasCompletedInitialImport: hasImported });
  // Only so the delete dialog can name how many shows are at stake — see trackedCountLine below.
  const { series: librarySeries, isLoading: libraryLoading, error: libraryError } = useLibrary();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // The visibility toggle's state. It exists because this screen is the guest-conversion surface:
  // the one path that makes a guest list permanent used to end with a password nobody could read
  // back, on a screen whose own copy warns that a guest list "can't be reached again".
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  // Seeded from the `linkError` param, because the MAL link no longer finishes on this screen:
  // plan 80 step 5 moved the commit to mal-oauth-finalize, which app/auth.tsx calls after the
  // redirect — and that navigates *here*, a fresh mount, so a failure set in local state by
  // linkMalAccount below would be gone before it could be read. The param is the only way a
  // finalize failure reaches a person. A `useState` initializer rather than an effect: the value
  // is known at first render and an effect would flash the screen without it.
  const { linkError } = useLocalSearchParams<{ linkError?: string }>();
  const [message, setMessage] = useState<string | null>(
    typeof linkError === 'string' ? linkError : null,
  );
  // Behind a confirmation dialog for the same reason the MAL push is (SPECS.md §8): this is
  // irreversible, and it is the user's whole library.
  // Plan 84 (prd/84): separate fields from the sign-up pair above, deliberately. Those two are the
  // "create or log in" form and are empty on arrival by design (see CredentialsHint); reusing them
  // would mean a button on the signed-in branch reading values a different form owns.
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordVisible, setNewPasswordVisible] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);
  const router = useRouter();

  // For a real (non-guest) signup this creates a brand-new account, same as always. For a guest
  // (anonymous session), signUpWithEmail instead *upgrades* that same session in place — see its
  // own comment — so this doubles as "convert your guest library to a real account".
  async function handleSignUp() {
    setBusy(true);
    setMessage(null);
    const result = await signUpWithEmail(email.trim(), password);
    setBusy(false);
    if (!result.success) {
      setMessage(result.message);
      return;
    }
    // Only mention email when a confirmation is genuinely pending — signUpWithEmail reads that off
    // the response rather than guessing. With confirmation off the session is live already and
    // useAccountSession has swapped this screen to its signed-in branch by now, so the guest wording
    // ("your list is saved") is the only message that still has somewhere to show.
    if (!result.needsConfirmation) {
      setMessage(isGuest ? 'Account created — your list is saved to it.' : 'Account created — you’re signed in.');
      return;
    }
    setMessage(
      isGuest
        ? 'Almost there — confirm the link we emailed you to finish setting up your account.'
        : 'Account created — check your email to confirm, then log in.',
    );
  }

  async function handleLogIn() {
    setBusy(true);
    setMessage(null);
    const result = await logInWithEmail(email.trim(), password);
    setBusy(false);
    if (!result.success) setMessage(result.message);
  }

  /**
   * Gives this account a password (plan 84 step 2). **Not `signUpWithEmail`** — see
   * `setAccountPassword`'s header: that helper would take its `signUp` branch for a
   * non-anonymous account and orphan the library behind a new `auth.uid()`.
   */
  const handleSetPassword = async () => {
    setMessage(null);
    setBusy(true);
    const result = await setAccountPassword(newPassword);
    setBusy(false);
    if (!result.success) {
      setMessage(result.message);
      return;
    }
    // Cleared so the password is not left sitting in a field behind a success message.
    setNewPassword('');
    setMessage('Password set — you can sign in with it from now on.');
  };

  /** Replaces the synthetic address with a real one (plan 84 step 3, q1(c)'s warned action). */
  const handleChangeEmail = async () => {
    setMessage(null);
    setBusy(true);
    const result = await changeAccountEmail(newEmail.trim());
    setBusy(false);
    if (!result.success) {
      setMessage(result.message);
      return;
    }
    setNewEmail('');
    // `pending` is always false on this project ("Confirm email" is off — docs/setup.md), but the
    // two sentences differ because a screen that claimed an unconfirmed address had taken effect
    // would be telling the user to log in with something that does not work yet.
    setMessage(
      result.pending
        ? 'Check your new email and confirm it — until then, keep signing in as before.'
        : 'Email updated — sign in with it and your password from now on.',
    );
  };

  // Asks for the reset email — plan 21 step 2, D4.
  //
  // There is nothing to branch on but success, and that is the design rather than a shortcut:
  // `requestPasswordReset` already collapses every outcome into one neutral sentence except a 429
  // and a build with no web origin, so this screen cannot accidentally reveal whether the address
  // has an account. Both messages land in the same slot as every other outcome here.
  //
  // Nothing is logged. An address typed into a reset field is exactly what CLAUDE.md's "no
  // secrets, tokens, or PII in logs" is about, and a reset request is the most sensitive thing
  // this screen does with one.
  async function handleForgotPassword() {
    // The one precondition the link cannot satisfy on its own, answered here rather than by
    // disabling it — see ForgotPasswordLink for why.
    if (!email.trim()) {
      setMessage('Enter your email above, then ask for the reset link again.');
      return;
    }
    setBusy(true);
    setMessage(null);
    const result = await requestPasswordReset(email);
    setBusy(false);
    setMessage(result.success ? RESET_REQUESTED_MESSAGE : result.message);
  }

  // The real-account branch's exit only. A guest never reaches this: signing out of an anonymous
  // session abandons its rows on the server with no way back into the same identity, which is the
  // silent half of the exit problem described in the header — so the guest branch offers
  // handleDeleteEverything instead.
  async function handleLogOut() {
    setBusy(true);
    await logOutAccount();
    setBusy(false);
  }

  // Plan 1 step 5½. deleteAccountAndData signs out on both outcomes, so on success this screen's
  // own session goes null and it re-renders as the signed-out branch while the Library's gate sends
  // the user back to login — nothing to navigate here. A failure keeps its message on screen.
  async function handleDeleteEverything() {
    setDeleteConfirmVisible(false);
    setBusy(true);
    setMessage(null);
    const result = await deleteAccountAndData();
    setBusy(false);
    if (!result.success) setMessage(result.message);
  }

  async function handleLinkMal() {
    setBusy(true);
    setMessage(null);
    const result = await linkMalAccount();
    setBusy(false);
    if (result.success) refreshMalLinked();
    else setMessage(result.message);
  }

  // The concrete stake, named in the dialog rather than left to the prose: "deletes your library"
  // is abstract where "47 shows" is not, and this dialog is the only thing standing between a
  // guest and a permanent delete. Reads the same TanStack Query the Library screen already holds,
  // so on a warm cache it costs no extra round trip.
  //
  // Omitted entirely while that read is in flight or has failed, rather than falling back to a
  // count of zero — telling someone with two hundred shows that nothing would be lost is far worse
  // than saying nothing about the number at all.
  const trackedCountLine =
    libraryLoading || libraryError
      ? null
      : librarySeries.length === 0
        ? 'Nothing has been tracked here yet.'
        : `${librarySeries.length} ${librarySeries.length === 1 ? 'show' : 'shows'} tracked here will be deleted.`;

  // Rendered in both signed-in branches (real account and guest), because both have real data and
  // both are offered the same two things: the notice to re-read, and the way out. Written once as a
  // local fragment rather than copied into each branch — a delete button that exists in one branch
  // only is exactly the kind of drift that leaves a guest with no way to delete anything. The
  // branch-specific half is passed in rather than branched on in here, so the structure (and the
  // button's existence) can't diverge even though the words have to: a guest has no "account" in
  // any sense they would recognise, and for them this is also the only exit.
  function dataSection(wording: DeleteWording) {
    return (
      <>
        <Button mode="text" onPress={() => router.push('/onboarding/privacy')} disabled={busy} style={styles.button}>
          What this app stores
        </Button>
        {/* MAL §4(c)'s abuse-reporting resource — plan 32 / prd/16-abuse-reporting.md. This screen
            and the privacy notice are the two surfaces that carry the address at all: both are
            behind a session, which is decision 1's whole line (the public share page gets the
            repository URL and no address, ever).
            Plain selectable text rather than a Button or a mailto:. A `mailto:` answers a device
            with no mail client by doing nothing, leaving the user with neither a link nor an
            address to copy; `selectable` gives them the copy without expo-clipboard and without a
            thirteenth touch-target site on this screen (DESIGN.md's Touch-Target Rule, the same
            reason ForgotPasswordLink reuses styles.button above).
            Worded for a guest as much as an account — "this app", never "your account" — since
            dataSection is the one fragment both signed-in branches share, and it promises no
            response time, which is success criterion 5. */}
        <Text variant="bodySmall" selectable style={styles.hint}>
          Something to report about this app? Email {REPORT_EMAIL}.
        </Text>
        <Button mode="outlined" onPress={() => setDeleteConfirmVisible(true)} disabled={busy} textColor={colors.red} style={styles.button}>
          {wording.button}
        </Button>
        <Portal>
          <Dialog visible={deleteConfirmVisible} onDismiss={() => setDeleteConfirmVisible(false)} style={dialogStyle}>
            <Dialog.Title>{wording.title}</Dialog.Title>
            <Dialog.Content>
              {/* Scope first, then why it can't be undone: saying what is and isn't being deleted
                  before the alarming sentence is what makes the alarm land on the right thing, and
                  it stops the one reassuring line on the screen sitting under a paragraph. */}
              <Text variant="bodyMedium">{wording.scope}</Text>
              {trackedCountLine && (
                <Text variant="bodyMedium" style={styles.dialogNote}>
                  {trackedCountLine}
                </Text>
              )}
              <Text variant="bodyMedium" style={styles.dialogNote}>
                {wording.warning}
              </Text>
              <Text variant="bodyMedium" style={styles.dialogNote}>
                The shared anime details this app caches stay; they hold nothing about you.
              </Text>
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={() => setDeleteConfirmVisible(false)}>Cancel</Button>
              <Button onPress={handleDeleteEverything} textColor={colors.red}>
                {wording.confirm}
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </>
    );
  }

  if (!isSupabaseConfigured) {
    return (
      <View style={styles.flex}>
        <View style={styles.container}>
          <Text variant="bodyLarge" style={styles.centerText}>
            Accounts aren’t set up yet.
          </Text>
        </View>
      </View>
    );
  }

  if (loading || isGuest === null) {
    return <View style={styles.flex} />;
  }

  // A guest (anonymous session, see guestMode.ts) — full read/write access to a real library, but
  // no email/password yet. Two ways to make it permanent: link MyAnimeList (works unchanged, it
  // attaches to whichever session is currently signed in), or set an email/password below, which
  // upgrades this same session in place rather than starting a new one — either way nothing already
  // added is lost. The only way to lose it is the delete at the bottom, which says so.
  if (session && isGuest) {
    return (
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text variant="titleMedium" style={styles.title}>
          Browsing as a guest
        </Text>
        <Text variant="bodySmall" style={styles.hint}>
          Your list is real and saved, but only to this device's guest session — set a password or
          link MyAnimeList below to keep it for good.
        </Text>
        {/* A guest CAN reach the lost-link state, which is not obvious and is why this branch is
            here as well: linking MyAnimeList attaches to whichever session is signed in, including
            an anonymous one, so a guest who linked and imported has a stamp — and MAL refusing
            that account's refresh token a month later deletes the row like any other. The copy
            above this is about permanence rather than importing, so it is left alone; this adds
            only the fact the guest would otherwise have no way to learn. */}
        {malLinked === false && malLinkHasBeenLost && (
          <Text variant="bodySmall" style={styles.hint}>
            {MAL_LINK_LOST_MESSAGE} {SWEEP_DROPOUT_DETAIL}
          </Text>
        )}
        {malLinked === false && (
          <Button mode="contained" onPress={handleLinkMal} loading={busy} disabled={busy} buttonColor={colors.primary} style={styles.button}>
            {malLinkHasBeenLost ? 'Link again' : 'Link MyAnimeList'}
          </Button>
        )}
        {malLinked === true && (
          <Text variant="bodySmall" style={styles.hint}>
            MyAnimeList is linked.
          </Text>
        )}
        <TextInput
          mode="outlined"
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          style={styles.input}
        />
        <PasswordField
          value={password}
          onChangeText={setPassword}
          visible={passwordVisible}
          onToggleVisible={() => setPasswordVisible((shown) => !shown)}
          purpose="either"
          style={styles.input}
        />
        <ForgotPasswordLink onPress={handleForgotPassword} disabled={busy} style={styles.button} />
        {message && (
          <Text variant="bodyMedium" style={styles.message}>
            {message}
          </Text>
        )}
        <CredentialsHint email={email} password={password} style={styles.hint} />
        <Button
          mode="contained"
          onPress={handleSignUp}
          loading={busy}
          disabled={busy || !email || !password}
          buttonColor={colors.primary}
          style={styles.button}
        >
          Create account
        </Button>
        {/* Log in, because signing out used to be a guest's only route to the login screen — so
            with one exit left, someone who already owns an account would otherwise have to delete
            their guest list to reach it. The fields above are the same two this needs. */}
        <Button mode="text" onPress={handleLogIn} disabled={busy || !email || !password} style={styles.button}>
          Log in to an existing account
        </Button>
        <Text variant="bodySmall" style={styles.hint}>
          Logging in switches to that account. This guest list stays behind and can’t be reached
          again — delete it below first if you don’t want it kept.
        </Text>
        <MalAccountHint style={styles.hint} />
        {dataSection(GUEST_DELETE_WORDING)}
      </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  if (session) {
    return (
      <View style={styles.flex}>
        {/* A ScrollView rather than the plain View this branch used to be: the MAL link, the
            notice, both exits and whatever message is on screen already come close to filling a
            short phone screen, and a fixed View clips the delete button out of reach instead of
            letting it scroll. The guest branch above has always scrolled, for the same reason. */}
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text variant="titleMedium">Signed in as</Text>
          {/* **The synthetic address must never reach the screen** (plan 84, prd/84 finding 1).
              This printed `session.user.email` unconditionally, so a MAL-created account read
              "Signed in as mal-123456@mal-users.animetracker.app" — the exact string
              src/domain/displayName.ts carries a regex to keep out of the greeting, its comment
              saying "'Welcome mal-123456' is worse than no name at all". The greeting was protected
              and this line was not. */}
          <Text variant="bodyLarge" style={styles.emailText}>
            {isMalOnlyAccount ? 'MyAnimeList' : session.user.email}
          </Text>
          {message && (
            <Text variant="bodyMedium" style={styles.message}>
              {message}
            </Text>
          )}
          {malLinked === false && (
            <>
              {/* Two sentences for two populations — plan 76 step 3. The second is the one this
                  screen used to say to everybody; it is unchanged, because criterion 4 says no
                  sentence a user already sees changes and it is still right for someone who never
                  linked. The lost-link pair is MAL_LINK_LOST_MESSAGE (the app's existing sentence
                  for this fact, on its fourth surface) plus the consequence the Library's banner
                  carries, so the two surfaces cannot drift into saying different things. */}
              {malLinkHasBeenLost ? (
                <>
                  <Text variant="bodySmall" style={styles.hint}>
                    {MAL_LINK_LOST_MESSAGE}
                  </Text>
                  <Text variant="bodySmall" style={styles.hint}>
                    {SWEEP_DROPOUT_DETAIL}
                  </Text>
                </>
              ) : (
                <Text variant="bodySmall" style={styles.hint}>
                  Link MyAnimeList to import your list and update it from here.
                </Text>
              )}
              {/* "Link again" against "Link MyAnimeList": the account has been here before, and a
                  button offering to link what the sentence above it just said had stopped working
                  reads as a different, unrelated action. Same handler either way — linkMalAccount
                  attaches to whichever session is signed in and does not care which it is. */}
              <Button mode="contained" onPress={handleLinkMal} loading={busy} disabled={busy} buttonColor={colors.primary} style={styles.button}>
                {malLinkHasBeenLost ? 'Link again' : 'Link MyAnimeList'}
              </Button>
            </>
          )}
          {malLinked === true && (
            <Text variant="bodySmall" style={styles.hint}>
              MyAnimeList is linked to this account.
            </Text>
          )}
          {/* Plan 84 (prd/84): the only credential this account class has is held by MyAnimeList,
              so signing in anywhere else means a full MAL consent round trip every time. **Two
              separate actions** (q2): a password, which is immediate and risk-free and on its own
              makes the account reachable; and an address, which carries q1(c)'s warning. */}
          {isMalOnlyAccount && (
            <>
              <Text variant="titleMedium" style={styles.title}>
                Add a password
              </Text>
              <Text variant="bodySmall" style={styles.hint}>
                Set a password and you can sign in without going through MyAnimeList each time.
                You’ll sign in with the address shown below.
              </Text>
              {/* The shared field, not a hand-rolled one — `credentialFields.test.ts` asserts that
                  exactly one file in the tree carries the secure-entry attribute, and it caught
                  this exact mistake here: the first draft was a bare TextInput missing
                  `textContentType`, so no password manager would have offered to save what is this
                  account's first password. `purpose="new"` rather than `"either"`: this is
                  unambiguously a new one, which is what makes a manager offer to generate it and to
                  UPDATE its stored entry rather than add a second. */}
              <PasswordField
                value={newPassword}
                onChangeText={setNewPassword}
                visible={newPasswordVisible}
                onToggleVisible={() => setNewPasswordVisible((v) => !v)}
                purpose="new"
                label="New password"
                style={styles.input}
                onSubmitEditing={handleSetPassword}
              />
              <Button
                mode="contained"
                onPress={handleSetPassword}
                loading={busy}
                disabled={busy || !newPassword}
                buttonColor={colors.primary}
                style={styles.button}
              >
                Set password
              </Button>
              <Text variant="bodySmall" style={styles.hint}>
                You sign in as {session.user.email}
              </Text>

              <Text variant="titleMedium" style={styles.title}>
                Use your own email instead
              </Text>
              {/* q1(c): the accepted answer was to warn, not to prevent. Changing the address
                  destroys the second key mal-oauth-callback uses to find this account from a MAL
                  identity — see changeAccountEmail's comment for the full sequence. */}
              <Text variant="bodySmall" style={styles.hint}>
                Set a real address and password reset becomes possible. Set your password first:
                afterwards, email and password are how you get in, and Continue with MyAnimeList may
                create a separate, empty account instead of finding this one.
              </Text>
              <TextInput
                mode="outlined"
                label="Your email"
                value={newEmail}
                onChangeText={setNewEmail}
                autoComplete="email"
                keyboardType="email-address"
                autoCapitalize="none"
                style={styles.input}
              />
              <Button
                mode="outlined"
                onPress={handleChangeEmail}
                loading={busy}
                disabled={busy || !newEmail}
                style={styles.button}
              >
                Change email
              </Button>
            </>
          )}
            <Button mode="outlined" onPress={handleLogOut} loading={busy} disabled={busy} style={styles.button}>
            Log out
          </Button>
          {dataSection(ACCOUNT_DELETE_WORDING)}
        </ScrollView>
      </View>
    );
  }

  return (
    // KeyboardAvoidingView, because this screen is a password field near the bottom of a scroll
    // view: on iOS nothing moves out of the keyboard's way on its own, so the field being typed
    // into and the button that submits it could both sit behind it. Android's adjustResize already
    // handles this, hence the platform-conditional behavior rather than a blanket 'padding'.
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text variant="titleMedium" style={styles.title}>
        Create an account, or log in to an existing one
      </Text>
      <Text variant="bodySmall" style={styles.hint}>
        This is separate from MyAnimeList — an account here doesn’t need or import a MAL list. You can link
        MyAnimeList to it later.
      </Text>
      <TextInput
        mode="outlined"
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        style={styles.input}
      />
      <PasswordField
        value={password}
        onChangeText={setPassword}
        visible={passwordVisible}
        onToggleVisible={() => setPasswordVisible((shown) => !shown)}
        purpose="either"
        style={styles.input}
      />
      <ForgotPasswordLink onPress={handleForgotPassword} disabled={busy} style={styles.button} />
      {message && (
        <Text variant="bodyMedium" style={styles.message}>
          {message}
        </Text>
      )}
      <CredentialsHint email={email} password={password} style={styles.hint} />
      <Button
        mode="contained"
        onPress={handleLogIn}
        loading={busy}
        disabled={busy || !email || !password}
        buttonColor={colors.primary}
        style={styles.button}
      >
        Log in
      </Button>
      <Button mode="text" onPress={handleSignUp} disabled={busy || !email || !password} style={styles.button}>
        Create account
      </Button>
      <MalAccountHint style={styles.hint} />
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((colors) => ({
  // Carries the page background, so it reaches the full width of the window while the content
  // below stops at the column.
  flex: { flex: 1, backgroundColor: colors.background },
  // The onboarding column. `width: '100%'` is load-bearing rather than redundant with maxWidth —
  // alignSelf:'center' alone makes this shrink-wrap its content, so the fields would size to their
  // placeholder text instead of the column. Sizing to the parent first and capping second is what
  // gives the cap something to cap. Same reasoning as recommend.tsx's webTabs.
  // The background lives on the full-bleed parent, not here: a capped view carrying its own colour
  // would paint a 480px stripe of it and leave the navigator's own background either side.
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: layout.onboardingColumn,
    alignSelf: 'center',
  },
  centerText: { textAlign: 'center', marginTop: spacing.xl },
  title: { color: colors.textPrimary },
  hint: { color: colors.textMuted },
  emailText: { color: colors.textPrimary },
  input: { backgroundColor: colors.surface },
  message: { color: colors.textMuted },
  button: { borderRadius: radii.pill },
  dialogNote: { marginTop: spacing.sm },
}));
