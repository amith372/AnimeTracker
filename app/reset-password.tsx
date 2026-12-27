// Where an emailed password-reset link lands — plan 21 step 3, D5. (That plan's PRD was deleted
// 2026-11-23; its D-numbers resolve with `git show 2bcecd9:prd/11-forgot-password.md`.)
//
// **Outside `app/(tabs)/`, and that is load-bearing.** The login-and-consent gate RUNS ON
// `app/(tabs)/index.tsx` — it is defined in `src/components/library/useLibraryGate.tsx` since plan
// 97 step 4, but the route is what matters here — and someone arriving came from an email with no
// session yet: a
// route inside that group would bounce them to the screen they cannot get past, which is the exact
// dead end the whole plan exists to remove. `app/s/[slug].tsx` sits outside for the same reason.
//
// **One target for every platform** (D2): the link always points at the web origin, so this screen
// is only ever really reached in a browser. A phone that somehow lands on the route finds no
// `window`, so `parseRecoveryFragment` returns null and it draws the dead-link state — the honest
// answer there, and not a crash.
//
// Four states, which are D5's five steps with the two reading steps collapsed into one:
//
//   working  — the fragment is being read and the session set. Brief, but it is a network call.
//   dead     — an expired, reused, forged or non-recovery link. One sentence, and a way to ask for
//              another. Never a white screen (success criterion 5).
//   form     — one password field. No "confirm password": that is the visibility toggle's job.
//   done     — changed, and **signed out**.
//
// **Why `done` signs out** (D5 step 5, signed off 2026-11-07): `setSession` below establishes a
// real session, so leaving it would drop the user into the Library straight from a link in an
// email. That is not what they asked for, and it is a state they cannot tell apart from a normal
// login. It also settles the edge case of a reset asked for while signed in as someone else, or as
// a guest — there is no "whose session is this" left to be wrong about.
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { supabase } from '@/account/supabaseClient';
import { PasswordField } from '@/components/PasswordField';
import { MIN_PASSWORD_LENGTH, parseRecoveryFragment } from '@/domain/recoveryLink';
import { useNoIndex } from '@/hooks/useNoIndex';
import { userFacingMessage } from '@/repositories/errorMessage';
import { layout, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

type ScreenState =
  | { kind: 'working' }
  | { kind: 'dead' }
  | { kind: 'form' }
  | { kind: 'done' };

/**
 * The dead-link sentence, as one constant.
 *
 * Worded for the case that is most likely rather than the one that is most alarming: the edge case
 * this flow has to get right is **a link opened twice**, and the second use must read as "ask for
 * another" rather than as something the user broke. So it names the three innocent causes and
 * offers the next step, and it does not repeat Supabase's own `error_description`, which is
 * developer text.
 */
const DEAD_LINK_SENTENCE =
  'This reset link has expired, has already been used, or isn’t a reset link. Ask for a new one and it’ll work.';

export default function ResetPasswordScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  const router = useRouter();
  const [state, setState] = useState<ScreenState>({ kind: 'working' });
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useNoIndex();

  // D5 steps 1-3, once on mount. Reads `window.location.hash` by hand because the tokens arrive in
  // the URL *fragment* under the implicit flow, and a fragment is invisible to
  // `useLocalSearchParams` — see src/domain/recoveryLink.ts's header.
  //
  // `cancelled` rather than an AbortController: `setSession` is a supabase-js call with no signal
  // to abort, so the only thing to guard is setting state after unmount.
  useEffect(() => {
    let cancelled = false;
    async function openRecoverySession(): Promise<void> {
      const hash = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.hash : null;
      const tokens = parseRecoveryFragment(hash);
      if (!tokens) {
        if (!cancelled) setState({ kind: 'dead' });
        return;
      }
      const { error } = await supabase.auth.setSession({
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
      });
      if (cancelled) return;
      // A well-formed fragment whose tokens the server rejects is the same dead link to the user —
      // most often a link that sat in an inbox past its expiry, which the fragment itself cannot
      // tell us about.
      setState(error ? { kind: 'dead' } : { kind: 'form' });
    }
    void openRecoverySession();
    return () => {
      cancelled = true;
    };
  }, []);

  // D5 steps 4-5. A failure keeps the user on the form with the reason, because the recovery
  // session is still good and retrying is the right move — the usual cause is a password Supabase's
  // own policy rejected, which is D6's reason for stating the rule under the field rather than
  // enforcing a second copy of it here.
  async function handleSetPassword() {
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setBusy(false);
      setMessage(userFacingMessage(error, error.message));
      return;
    }
    // The sign-out is part of succeeding, not a tidy-up after it — see the header. It runs before
    // the state flips so the `done` screen is never on display while a live recovery session is
    // still attached to it.
    await supabase.auth.signOut();
    setBusy(false);
    setState({ kind: 'done' });
  }

  // `replace`, not `push`: there is nothing behind this screen worth returning to, and a back
  // gesture onto a spent recovery link would land on the dead-link state and read as a bug.
  function goTo(path: '/onboarding/login' | '/onboarding/account') {
    router.replace(path);
  }

  if (state.kind === 'working') {
    return (
      <View style={styles.flex}>
        <View style={styles.container}>
          <Text variant="bodyLarge" style={styles.centerText}>
            Checking your link…
          </Text>
        </View>
      </View>
    );
  }

  if (state.kind === 'dead') {
    return (
      <View style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant="titleMedium" style={styles.title}>
            That link didn’t work
          </Text>
          <Text variant="bodyMedium" style={styles.body}>
            {DEAD_LINK_SENTENCE}
          </Text>
          {/* The account screen is where "Forgot your password?" lives (step 2), so this is a way
              back to the form rather than a generic exit — D5 step 2 asks for the former. */}
          <Button
            mode="contained"
            onPress={() => goTo('/onboarding/account')}
            buttonColor={colors.primary}
            style={styles.button}
          >
            Ask for a new link
          </Button>
        </ScrollView>
      </View>
    );
  }

  if (state.kind === 'done') {
    return (
      <View style={styles.flex}>
        <ScrollView contentContainerStyle={styles.container}>
          <Text variant="titleMedium" style={styles.title}>
            Password changed
          </Text>
          <Text variant="bodyMedium" style={styles.body}>
            You’re signed out everywhere this link could reach. Log in with your new password.
          </Text>
          <Button
            mode="contained"
            onPress={() => goTo('/onboarding/login')}
            buttonColor={colors.primary}
            style={styles.button}
          >
            Go to log in
          </Button>
        </ScrollView>
      </View>
    );
  }

  return (
    // KeyboardAvoidingView for the same reason the account screen has one: a password field above
    // the button that submits it, where iOS moves nothing out of the keyboard's way on its own.
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text variant="titleMedium" style={styles.title}>
          Set a new password
        </Text>
        <PasswordField
          value={password}
          onChangeText={setPassword}
          visible={passwordVisible}
          onToggleVisible={() => setPasswordVisible((shown) => !shown)}
          purpose="new"
          label="New password"
          style={styles.input}
          onSubmitEditing={password.length >= MIN_PASSWORD_LENGTH && !busy ? handleSetPassword : undefined}
        />
        {/* D6: state the rule, and let Supabase be the thing that enforces it. Said before the
            button rather than after a rejected submit. */}
        <Text variant="bodySmall" style={styles.hint}>
          At least {MIN_PASSWORD_LENGTH} characters.
        </Text>
        {message && (
          <Text variant="bodyMedium" style={styles.message}>
            {message}
          </Text>
        )}
        {/* Disabled until the stated rule is met, so the one reason it is disabled is the one
            already in writing directly above it — DESIGN.md's rule that a disabled control says
            why, without a second line to say it. */}
        <Button
          mode="contained"
          onPress={handleSetPassword}
          loading={busy}
          disabled={busy || password.length < MIN_PASSWORD_LENGTH}
          buttonColor={colors.primary}
          style={styles.button}
        >
          Set new password
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const useStyles = makeStyles((colors) => ({
  // Carries the page background so it reaches the full width of the window, with the content
  // capped at the onboarding column below — same split as app/onboarding/account.tsx.
  flex: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.md,
    width: '100%',
    maxWidth: layout.onboardingColumn,
    alignSelf: 'center',
  },
  centerText: { color: colors.textPrimary, textAlign: 'center', marginTop: spacing.xl },
  title: { color: colors.textPrimary },
  body: { color: colors.textPrimary },
  hint: { color: colors.textMuted },
  input: { backgroundColor: colors.surface },
  message: { color: colors.textMuted },
  button: { borderRadius: radii.pill },
}));
