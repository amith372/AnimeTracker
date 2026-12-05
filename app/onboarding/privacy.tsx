// The privacy notice, and the one-time consent gate in front of it — plan 1 step 5½, with a third
// job added by plan 34 step 3 (prd/18-consent-before-signup.md).
//
// Three jobs, one screen, told apart by whether there is a session at all and then by whether this
// account has already consented:
//   - **No session**: the app's first screen, before any account exists. MAL's §4(f) wants the
//     policy displayed and consented to before *sign up*, and until plan 34 the gate tested
//     `session` first — so the account was created, and on the MAL path both tokens were already
//     on our server, before the user saw this text. Accepting here writes a record to the device
//     (there is no `user_id` to write a row by yet) and goes on to the login screen;
//     app/(tabs)/index.tsx then moves that acceptance onto the account once one exists.
//     This branch leads with the mark and the app's name — the screen has to do arrival as well as
//     notice, since it is now the first thing anyone sees.
//   - Not consented, with a session: the app is gated behind this screen (app/(tabs)/index.tsx
//     redirects here), so it shows an Accept button and nothing else to press. Consent has to come
//     *before* step 6 ever sends anything out of the app — consent that arrives after the data has
//     gone is not consent. Still reached by an account made before plan 34, or on a second device.
//   - Already accepted **this** notice: the same text, reachable from the Account screen at any
//     time, with a line saying so instead of a button. The notice has to stay readable after the
//     fact, not only at the moment it's demanded. (That line carries no date and never has —
//     plan 49 measured it; there is no date formatter anywhere in `app/` or `src/`.) **"This
//     notice" is the whole of what plan 49 step 6 changed here**: the branch used to ask whether
//     the account had a consent stamp at all, so an account at an *older* notice — which the gate
//     now sends here deliberately — would have arrived to a screen with no button on it and no way
//     forward.
//
// **There is no decline action, and that is a decision** (prd/18 decision 3): declining is leaving,
// the notice stands in front of sign-up rather than in front of the app's value, and a button whose
// only effect is to close a screen the user cannot pass is a control that does nothing.
//
// The wording is deliberately specific about what leaves the app and to whom, and deliberately
// claims nothing over the user's data that MyAnimeList's own policy wouldn't allow (their
// agreement, §4(f), requires this notice be no less protective than theirs). The "delete
// everything" action itself lives on the Account screen, next to the rest of the account
// lifecycle; this screen only points at it.
//
// **Plan 49 step 7 changed the text, which prd/18 criterion 7 said would not happen** — that plan
// changed *when* the notice was shown, not what it said, and prd/35 records the departure as a
// deliberate one rather than leaving it to be discovered. Two sections were added, both closing a
// row of docs/research/mal-privacy-policy.md's §4(f) comparison: the parental route (q3 (a)) and
// what happens when the notice itself changes (q6 (a)). **Any further edit to this copy pairs with
// `CURRENT_PRIVACY_NOTICE_VERSION`** — `__tests__/privacyNoticeVersion.test.ts` fails if the text
// moves without the number, or the number without the text, which is the one thing q4's integer
// could not give for free.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { useAccountSession } from '@/account/accountRepository';
import { AtLogoMark } from '@/components/AtLogoMark';
import { MalAttribution } from '@/components/MalAttribution';
import { REPORT_EMAIL } from '@/domain/contact';
import { acceptedCurrentVersion } from '@/domain/consentGate';
import { markPrivacyConsent, useAcceptedNoticeVersion } from '@/repositories/AnimeRepository';
import { recordDeviceConsent } from '@/repositories/deviceConsent';
import { userFacingMessage } from '@/repositories/errorMessage';
import { layout, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

export default function PrivacyScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  const router = useRouter();
  const { session } = useAccountSession();
  const acceptedNoticeVersion = useAcceptedNoticeVersion();
  // Whether this account has accepted the notice **as it reads now**, which is the question §14
  // forces and not the one this screen used to ask (see the header's third bullet). `null` here is
  // "not known yet", collapsed from the hook's `undefined` so the spinner branch below reads the
  // same as it did; `acceptedCurrentVersion` is the gate's own comparison, imported rather than
  // repeated, so this screen and `consentDestination` cannot disagree about who needs a button.
  const acceptedThisNotice =
    acceptedNoticeVersion === undefined ? null : acceptedCurrentVersion(acceptedNoticeVersion);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-session, there is no account to stamp: the acceptance goes to the device and the user goes
  // on to sign up, which is the whole point — the notice is displayed and consented to *before* an
  // account exists. app/(tabs)/index.tsx's flush attaches it to whichever account appears.
  const preSession = !session;

  // On success the gate in app/(tabs)/index.tsx stops firing, so replace (not push) — the notice
  // must not sit in the back stack for someone to swipe back into. Pre-session that means the login
  // screen rather than the Library, which the gate would only bounce back here.
  async function handleAccept() {
    setBusy(true);
    setError(null);
    try {
      if (preSession) {
        await recordDeviceConsent();
        router.replace('/onboarding/login');
        return;
      }
      await markPrivacyConsent();
      // The device record is written on this branch too, best-effort and after the write that
      // actually matters. It is a fact about *this device* having displayed the notice, and that is
      // just as true when the backstop gate is what demanded it — without this, someone who
      // accepted here and then signed out would be shown the notice all over again by the
      // pre-session branch, which is prd/18's "sign out, sign back in" edge case assuming a local
      // record that nothing had written. Swallowed because the account already carries the stamp,
      // so a failure costs a repeat of the notice rather than consent going unrecorded.
      await recordDeviceConsent().catch(() => {});
      router.replace('/');
    } catch (e) {
      setError(userFacingMessage(e, 'Couldn’t save that. Check your connection and try again.'));
      setBusy(false);
    }
  }

  // Tri-state: null means we don't know yet (see useAcceptedNoticeVersion). Showing the Accept
  // button while it's unknown would offer to re-record consent that already exists. Pre-session the
  // hook never runs a query at all (`enabled: !!userId`), so that case is excluded here rather than
  // waited on — there is no row to wait for.
  if (!preSession && acceptedThisNotice === null) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {/* prd/18 decision 2. Three lines of JSX, and the difference between "a privacy notice" and
          "AnimeTracker, and here is what it stores" — this is the first screen of the app now, and
          a wall of policy with no name on it is a worse arrival than it needs to be. Only on the
          pre-session branch: reached from the Account screen, the app has already introduced
          itself. */}
      {preSession && (
        <View style={styles.arrival}>
          <AtLogoMark size={64} />
          <Text variant="headlineMedium" style={styles.appName}>
            AnimeTracker
          </Text>
        </View>
      )}

      <Text variant="headlineSmall" style={styles.title}>
        Your data
      </Text>

      <Text variant="titleSmall" style={styles.heading}>
        What this app stores
      </Text>
      <Text variant="bodyMedium" style={styles.body}>
        Your library — the series you track, which seasons you’ve watched, and what you’ve liked or
        dropped. If you link MyAnimeList, your MyAnimeList user id and the access tokens that let
        this app read your list; those are held on the server and never stored on your device. If
        you signed up with an email address, that too. There is no analytics, advertising or
        tracking of any kind.
      </Text>

      {/* §4(f) gap 2 — plan 32 step 2, riding along with the reporting section below because it is
          the same file and the same check. MAL's own policy devotes §13 to naming Japan and the
          United States; ours named no jurisdiction at all, which was one of the five places the
          2026-11-08 comparison (docs/research/mal-privacy-policy.md) found us below their floor.
          **Coupled to plan 3.** `ap-southeast-2` is a fact about the current Supabase project, and
          the region move (prd/8-closer-region.md) changes it — so that cutover has to update this
          sentence, which is why the region is spelled out here rather than left implicit.
          Groq is described by where the company is, not by where its servers are: we know the
          former and have never read the latter, and a notice should not assert the difference. */}
      <Text variant="titleSmall" style={styles.heading}>
        Where it’s held
      </Text>
      <Text variant="bodyMedium" style={styles.body}>
        Your library and your account live in a database hosted in Sydney, Australia
        (Supabase, region ap-southeast-2). The de-identified list of titles and genres described
        below goes to Groq, a company based in the United States, which processes it and keeps
        nothing.
      </Text>

      <Text variant="titleSmall" style={styles.heading}>
        What leaves the app
      </Text>
      <Text variant="bodyMedium" style={styles.body}>
        MyAnimeList, for the anime details and recommendations you see, and — only when you ask it
        to — your own list when you export to them. Recommendations also send a de-identified list
        of anime titles and genres to an AI provider (Groq): no email, no account id, nothing that
        identifies you. Your library is private to your account. It is never shared with other
        accounts or sold. Nothing is published unless you publish it yourself — see below.
      </Text>

      {/* Plan 4 step 4. §4(f) requires the notice cover this, and it has to be written so that
          someone who reads it is not surprised by anything the feature does: what a link exposes,
          that it needs no account to open, that it stays live until revoked, and that revoking is
          immediate. Copy that overstated what stays private would be worse than none — which is
          why the paragraph above had to change in the same breath. */}
      <Text variant="titleSmall" style={styles.heading}>
        Sharing your list
      </Text>
      <Text variant="bodyMedium" style={styles.body}>
        “Share your list” creates a web link to your library. Anyone who has that link can open it
        in a browser and see every show on your list and its status — no account, no app and no
        MyAnimeList login needed — and they can pass it on. The page never shows your email
        address, your MyAnimeList username or your account id; the only name on it is one you type
        yourself, and you can leave that blank.
      </Text>
      <Text variant="bodyMedium" style={styles.body}>
        The link is unlisted — it is a long random address, it is not listed anywhere, and search
        engines are asked not to index it. It stays live until you press “Stop sharing”, which
        takes effect immediately and kills that address for good; sharing again gives you a
        different one. Nothing about who opens the page is recorded.
      </Text>

      <Text variant="titleSmall" style={styles.heading}>
        Deleting it
      </Text>
      <Text variant="bodyMedium" style={styles.body}>
        “Delete everything” on the Account screen removes your library, your MyAnimeList link and
        this account itself, permanently and immediately. It does not change your list on
        MyAnimeList — that list is yours and stays exactly as it is. If you were sharing a link, it
        stops working too.
      </Text>

      {/* prd/35 q3 (a) — plan 49 step 7, and the first of the two paragraphs this step adds.
          MAL's privacy policy §11 asks for a route by which a parent may review, correct, delete or
          revoke on a named child's behalf, and the 2026-11-08 comparison
          (docs/research/mal-privacy-policy.md) had that row below their floor.
          **It has to read coherently beside q2 (d), which is why the first sentence is there:** q1's
          re-read found §11's three numbers are the lines at which parental consent must be
          *verifiable*, not floor ages, so this app asks no age at all and that is a recorded
          decision rather than an omission — a 16+ affirmation would have been stricter than MAL's
          own policy.
          **No response period is promised**, q3 (b) declined: MAL promises none for this either
          (the 45-day figure in the reading is the CCPA verifiable-request path, a different clause),
          and a missed promise is worse than an unmade one.
          **The honest gap is written rather than papered over** — there is no settings surface
          anywhere in this app, so "review and correct" is the email and not a screen. The deletion
          half leans on what already exists: `delete-account`, reached from the Account screen and
          described two sections up. */}
      <Text variant="titleSmall" style={styles.heading}>
        If you’re a parent or guardian
      </Text>
      <Text variant="bodyMedium" selectable style={styles.body}>
        This app does not ask anyone’s age and stores nothing about one. If a child of yours has
        an account here and you want to know what it holds, have something corrected or removed, or
        take back the consent given on this notice, email {REPORT_EMAIL} and say which account you
        mean — the email address it was signed up with, or that it is a MyAnimeList login or a
        guest. There is no settings screen for any of this: that address is the route, and the
        deletion it leads to is the same permanent one described above.
      </Text>

      {/* prd/35 q6 (a) — the notification mechanism, and the second of the two paragraphs.
          §14 lets MAL amend their policy at any time with no notice period, and keeps data already
          collected under "the rules ... that applied at the time the information was collected" —
          the clause that is the whole reason this notice carries a version at all
          (`CURRENT_PRIVACY_NOTICE_VERSION` in src/domain/consentGate.ts). So the last sentence is
          not decoration: it is the promise the version column exists to be able to keep.
          **One mechanism for all three account kinds**, which is q6 (a). Email was not available
          rather than not chosen: the MAL path's address is synthetic at
          `mal-users.animetracker.app`, a domain this project does not own, with `email_confirm:
          true` so nothing ever delivers to it, and a guest has no address at all. Nothing in this
          repo sends mail except Supabase's own auth templates, which is why "no mailing list" is
          stated as a fact about the app rather than left for someone to infer. */}
      <Text variant="titleSmall" style={styles.heading}>
        If this notice changes
      </Text>
      <Text variant="bodyMedium" style={styles.body}>
        When this notice changes in a way that matters, the app shows it to you again and asks you to
        accept it before you carry on — on every kind of account, a MyAnimeList login and a
        guest included. That is the only way you will be told: this app sends no email and keeps no
        mailing list. Anything already stored stays under the version of the notice you accepted when
        it was collected.
      </Text>

      {/* MAL §4(c)'s abuse-reporting resource, and the half of plan 32 that moves §4(f) — the
          2026-11-08 comparison (docs/research/mal-privacy-policy.md) found "contact route" and
          "complaint route" among five places this notice sat below MAL's own floor, theirs being
          §15's email and postal address plus §10's named officer. **It moves them partway, not to
          the floor**, and the research file's step-3 note says so rather than recording them closed:
          this address is reachable only by someone who already has a session.
          Placed last of the sections on purpose. Someone who has just read what is stored, what
          leaves, what a share link exposes and what deleting does is exactly the person who may
          want to object, and until plan 32 there was nothing here to object to it with.
          Selectable text, no mailto: — src/domain/contact.ts's REPORT_EMAIL comment has why. */}
      <Text variant="titleSmall" style={styles.heading}>
        Reporting a problem
      </Text>
      <Text variant="bodyMedium" selectable style={styles.body}>
        If anything here worries you, or you want to report a problem with this app or something
        shared through it, email {REPORT_EMAIL}. One person reads it — there is no support team and
        no promise about how fast. If you are looking at a shared list and have no account, the
        app’s public code repository is linked at the bottom of that page.
      </Text>

      <Text variant="bodySmall" style={styles.footnote}>
        AnimeTracker is a personal, non-commercial app. Anime data comes from MyAnimeList and
        remains subject to MyAnimeList’s own privacy policy and terms.
      </Text>

      {error && (
        <Text variant="bodyMedium" style={styles.error}>
          {error}
        </Text>
      )}

      {acceptedThisNotice ? (
        <Text variant="bodySmall" style={styles.footnote}>
          You accepted this notice on this account.
        </Text>
      ) : (
        <Button
          mode="contained"
          onPress={handleAccept}
          loading={busy}
          disabled={busy}
          buttonColor={colors.primary}
          style={styles.button}
        >
          I understand — continue
        </Button>
      )}

      <MalAttribution />
    </ScrollView>
  );
}

const useStyles = makeStyles((colors) => ({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  // See account.tsx's twin of this pair for why the background and the cap are two styles.
  screen: { flex: 1, backgroundColor: colors.background },
  container: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.sm,
    width: '100%',
    maxWidth: layout.onboardingColumn,
    alignSelf: 'center',
  },
  arrival: { alignItems: 'center', gap: spacing.xs, marginBottom: spacing.md },
  appName: { color: colors.textPrimary },
  title: { color: colors.textPrimary, marginBottom: spacing.xs },
  heading: { color: colors.textPrimary, marginTop: spacing.sm },
  body: { color: colors.textPrimary },
  footnote: { color: colors.textMuted, marginTop: spacing.sm },
  error: { color: colors.red, marginTop: spacing.sm },
  button: { borderRadius: radii.pill, marginTop: spacing.md },
}));
