// Login screen — the RN equivalent of the old LoginScreen.kt. Shown whenever index.tsx's gate
// finds no Supabase session and no guest flag; on success it navigates back to the Library.
//
// Phase 8: "Log in with MyAnimeList" is now the sign-in-with-MAL flow (signInWithMal) — it creates
// or finds a Supabase account automatically from the MAL identity, so it both logs in *and* links
// MAL in one step (see src/account/malLinkRepository.ts and SPECS.md §1's account model). Someone who
// wants an account with no MAL data at all still has the separate email/password path below.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { signInWithMal } from '@/account/malLinkRepository';
import { continueAsGuest } from '@/account/guestMode';
import { AtLogoMark } from '@/components/AtLogoMark';
import { MalAttribution } from '@/components/MalAttribution';
import { layout, radii } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { fontFamilies } from '@/theme/fonts';

export default function LoginScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  const router = useRouter();
  // app/auth.tsx lands the user back here (a fresh mount) with `error` set when the MAL OAuth
  // redirect it received couldn't be turned into a session — see its header comment for why that
  // screen, not this one's own signInWithMal() await, owns reporting the outcome.
  const { error: routedError } = useLocalSearchParams<{ error?: string }>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(routedError ?? null);

  async function handleLogin() {
    setLoading(true);
    setError(null);
    const result = await signInWithMal();
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    // Native's signInWithMal() resolves via app/auth.tsx, which has already navigated to '/' by the
    // time this await returns (see its header comment) — so this call is a no-op there. Web's
    // resolves from malLinkRepository.web.ts's postMessage listener instead, which only updates the
    // Supabase session and never navigates anything itself; without this, a successful web login
    // just leaves the user sitting on this same screen looking unchanged (session updated, but
    // nothing ever redirects away from it) — same fix handleContinueAsGuest already has below.
    router.replace('/');
  }

  // Anonymous Supabase auth (see guestMode.ts) — a guest gets a real, if temporary, session and
  // therefore a real working library (add/track/mark, all of it), not just a read-only browse.
  // index.tsx's gate routes them straight past onboarding/import, which needs a linked MAL
  // account to import from — Discover/Add still work, so a guest can build a library by hand.
  async function handleContinueAsGuest() {
    setLoading(true);
    setError(null);
    const result = await continueAsGuest();
    setLoading(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    router.replace('/');
  }

  // plan 74 / prd/60: a ScrollView, not the plain View this screen used to be. Below a 504px
  // viewport the centred column is taller than the window, and with nothing scrollable the brand
  // mark left the top of the screen irrecoverably (prd/60 finding 1 derives the 504 on paper: the
  // column is 400px, so its bottom edge at (H - 400) / 2 + 400 meets the attribution's top edge at
  // H - 52 exactly at H = 504). `flexGrow: 1` rather than `flex: 1` on the content container is
  // what keeps a column that DOES fit from scrolling — a plain `flex: 1` there does not.
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.container}>
        <AtLogoMark size={76} />
        <Text variant="headlineMedium" style={styles.title}>
          AnimeTracker
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Track your anime watch progress using your MyAnimeList list.
        </Text>
        {error && (
          <Text variant="bodyMedium" style={styles.error}>
            {error}
          </Text>
        )}
        <Button
          mode="contained"
          onPress={handleLogin}
          loading={loading}
          disabled={loading}
          style={styles.loginButton}
          buttonColor={colors.primary}
        >
          Continue with MyAnimeList
        </Button>
        {/* Regular weight, where the account link below is semibold. The two were rendered
            identically — same mode, same size, same weight — and they are not the same kind of
            choice: this one makes a list that cannot be signed back into, and the one below reaches
            a permanent account. Drawn alike they read as one control offered twice. */}
        <Button mode="text" onPress={handleContinueAsGuest} disabled={loading} labelStyle={styles.guestLink}>
          Continue without an account
        </Button>
        {/* Disclosed here, where the risk is actually taken, rather than only at the exit where it
            is too late to have chosen otherwise. A guest session is a real, anonymous Supabase
            account (guestMode.ts): it survives restarts, but there is no password or email to sign
            back into it with, so anything signing it out — including logging into a real account
            from the Account screen — strands the list for good. One line, not a dialog: this is the
            safe, reversible choice at the moment it is made, and it should stay one tap. */}
        <Text variant="bodySmall" style={styles.guestNote}>
          A guest list has no email or password to sign back in with, so signing out loses it. You can
          turn it into a real account later from Account, and keep everything you&apos;ve tracked.
        </Text>
        {/* Separate from MAL sign-in above — see app/onboarding/account.tsx. Doesn't require or
            import a MAL list; MyAnimeList can be linked to it later from that screen. */}
        {/* "Or create/log into an account" until 2026-10-22 — the one label in the app with a slash
            doing a conjunction's work, which also made it the only label a reader had to parse
            rather than read. The words now say both things in one sentence. */}
        <Button
          mode="text"
          onPress={() => router.push('/onboarding/account')}
          disabled={loading}
          labelStyle={styles.accountLink}
        >
          Create an account or log in
        </Button>
      </View>
      {/* prd/60 q2 (a), with the wrapper REPLACED rather than deleted — the one deviation from the
          sign-off, and criterion 4 is why. The line used to be `position: 'absolute', bottom: 24`,
          which finding 4 shows a ScrollView does not rescue: an absolutely-positioned child of the
          content container is positioned against the CONTENT box, so it either lands in the same
          place (content fits) or hides under the last button (content taller) — the overlap moves
          rather than going. In flow it cannot overlap anything. But made the last child of the
          CENTRED column it would also climb ~204px at a 900px window, which criterion 4 forbids at
          any height that works today; so the controls take the growing box and the line sits below
          it, leaving its bottom edge at H - 24 exactly as before. The residual, stated rather than
          hidden: the column centres in H - 52 instead of H, so it sits 26px higher at every
          height. Unlike the nine in-flow call sites this one therefore keeps a style key. */}
      <View style={styles.attribution}>
        <MalAttribution />
      </View>
    </ScrollView>
  );
}

const useStyles = makeStyles((colors) => ({
  // The three-part split the sibling onboarding screens already use (`privacy.tsx`'s `screen` and
  // `container` pair, account.tsx, reset-password.tsx): the colour on the ScrollView itself so it
  // paints the whole screen including any overscroll, the growth on the content container, and
  // the layout on the column inside it. `content` deliberately carries NOTHING but the growth
  // — padding or a gap here would sit between the column and the attribution line and move it
  // off H - 24.
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1 },
  // prd/60 q1 (a) — the scroll alone. No `maxWidth`/`alignSelf` is adopted from the sibling idiom:
  // this screen caps its three TEXT blocks individually (see below) and lets the controls
  // shrink-wrap, and a 480px box round the pill and the mark would be a visible change on a wide
  // window — criterion 4 again. `flexGrow: 1` with RN's default `flexShrink: 0` is what makes this
  // column take the spare height when there is some and push the content container past the
  // viewport when there is not.
  container: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  title: { fontFamily: fontFamilies.displayBlack, color: colors.textPrimary },
  // This screen already centred its column, so the controls were never the problem — they
  // shrink-wrap. The two text blocks do not: an error from the server (now shown verbatim where a
  // function wrote it for the user) would otherwise set as one line the full width of the window.
  subtitle: { textAlign: 'center', color: colors.textMuted, maxWidth: layout.onboardingColumn },
  error: { color: colors.red, textAlign: 'center', maxWidth: layout.onboardingColumn },
  loginButton: { borderRadius: radii.pill, minWidth: 240 },
  // Capped and pulled up tight under the guest button it qualifies — the container's 16px gap
  // would otherwise read it as a fourth, unrelated choice rather than a note on the third.
  guestNote: { textAlign: 'center', color: colors.textMuted, maxWidth: layout.onboardingColumn, marginTop: -12 },
  // The two text links, deliberately different weights — see their call sites. The guest one keeps
  // Paper's own label weight; the account one is set in the body semibold the app uses wherever a
  // text link is the more consequential of two.
  guestLink: { fontFamily: fontFamilies.bodyRegular },
  accountLink: { fontFamily: fontFamilies.bodySemiBold },
  // 24px below the line, matching the `bottom: 24` this replaced: the Text's own paddingVertical
  // of 6 is inside its 28px, so the visible bottom edge still lands at H - 24 when the column has
  // spare height to give. `alignItems` because the centring it used to inherit from the container
  // (an absolutely-positioned child still takes the parent's cross-axis alignment) is now this
  // wrapper's own job.
  attribution: { paddingBottom: 24, alignItems: 'center' },
}));
