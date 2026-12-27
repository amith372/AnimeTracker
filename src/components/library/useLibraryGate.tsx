// Extracted from `app/(tabs)/index.tsx` by plan 97 step 4 (`prd/97` §8 step 4, 2026-12-27) — the one
// extraction in that plan that is a finding rather than a tidy. `docs/layout.md` already recorded the
// shape of the problem in its own map as a parenthetical: *"Library screen — AND the login-and-consent
// gate"*. This is the "AND".
//
// ⚠️ **A HOOK, NOT A COMPONENT, AND STEP 1'S MEASUREMENT IS WHY.** It counted what crosses this seam:
// **zero props in, three values out** — `malLinked`, `refreshMalLinked` and `isGuest`, which the
// Library needs after the gate has let it through (the more-menu's three MyAnimeList actions, and
// whether the Account row reads "Create account"). A component cannot hand a value back to its parent,
// so the shape the measurement implies is a hook that returns both the redirect and the three values.
// Edge case 1's six-prop tripwire — *"if that is six props the extraction has made things worse"* — is
// not hit: it is zero in and three out.
//
// **`malLinked` crosses rather than being read twice, and that is a network fact, not a style
// preference.** `useMalLinkStatus` (`src/account/malLinkStatus.ts`:27) holds a local `useState` and
// fires a `mal_link_status` read per mount — it is **not** TanStack-cached, so a second call site is a
// second round trip on every Library mount.
//
// **In `components/library/` rather than in `src/hooks/`**, which `docs/layout.md` reserves for
// *cross-screen* React hooks. This one serves exactly one screen, and q1 (a)'s whole argument is that
// a screen's own pieces group under its own name.
import { Redirect, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { useAccountSession } from '@/account/accountRepository';
import { useIsGuest } from '@/account/guestMode';
import { useMalLinkStatus } from '@/account/malLinkRepository';
import { consentDestination } from '@/domain/consentGate';
import { flushPendingPrivacyConsent, useAcceptedNoticeVersion, useHasCompletedInitialImport } from '@/repositories/AnimeRepository';
import { useDeviceConsent } from '@/repositories/deviceConsent';
import { spacing } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';

/** What the gate hands back: where this cold start goes, if anywhere, plus the three values the
 * screen behind it still needs. `redirect` non-null means the screen must return it and draw
 * nothing — a spinner while an input is still unknown, or a `<Redirect>` to the notice, the login
 * choices or the import. `null` means the gate has let this session through. */
export type LibraryGate = {
  redirect: ReactElement | null;
  /** Tri-state: `null` only while the one-per-mount read is in flight, which `redirect` covers. */
  malLinked: boolean | null;
  refreshMalLinked: () => void;
  isGuest: boolean | null;
  /** The fourth value, and step 1's census missed it: `droppedFromSweep` needs it for the
   * dead-link banner. Handed back rather than re-read on the CONSISTENCY argument — the gate
   * returns what it read, and three of four doing so with the fourth fetched again at the call
   * site is the inconsistency. Unlike `malLinked` it would have been *free* to re-read, being a
   * TanStack query over the `user_library_meta` row rather than a per-mount `useState`; free is
   * what makes a second call site permissible, not what makes it right. */
  hasImported: boolean | null;
};

/**
 * What decides where a cold start lands — the whole of it, in one named thing (`prd/97` criterion 2).
 *
 * **The branch chain below is in the order it was in the screen, and the order is the compliance
 * property**: privacy consent is settled before anything else this account's data could be used for,
 * the MAL import included. See the comments on each branch, which moved with it unchanged.
 */
export function useLibraryGate(): LibraryGate {
  const styles = useStyles();
  const { session, loading: sessionLoading } = useAccountSession();
  const isGuest = useIsGuest();
  const [malLinked, refreshMalLinked] = useMalLinkStatus();
  const hasImported = useHasCompletedInitialImport();
  // Reads the same user_library_meta row as hasImported, in the same request — see
  // AnimeRepository's useLibraryMetaValue.
  const acceptedNoticeVersion = useAcceptedNoticeVersion();
  // The acceptance held on *this device*, for the window before an account exists — plan 34 step 3
  // / prd/18, and a record with a notice version in it since plan 49 step 7. `undefined` means the
  // AsyncStorage read is still in flight.
  const deviceConsent = useDeviceConsent();
  // Set when the flush below fails (offline, typically). The account then still has no stamp, so
  // the user goes to the notice and Accept writes it directly and reports its own error — which is
  // the behaviour this screen already had, and the reason the flush needs no error UI of its own.
  const [flushFailed, setFlushFailed] = useState(false);
  // Re-read whether MyAnimeList is linked every time this screen comes back into focus.
  //
  // useMalLinkStatus fetches once per mount (there's no realtime source to subscribe to for it),
  // but linking happens on the Account screen, which is *pushed on top* of this one — so the
  // Library never unmounts and never re-fetched. The result was that someone who had just linked
  // their account came back to a Library still convinced they hadn't: the import gate below didn't
  // fire, so their MyAnimeList list was never offered for import, and all three MyAnimeList actions
  // in the more-menu stayed hidden, until the app was restarted outright. Worst on web, where a
  // brand-new account is most likely to link MyAnimeList as its first action and "just relaunch the
  // app" isn't an instinct.
  useFocusEffect(
    useCallback(() => {
      refreshMalLinked();
    }, [refreshMalLinked]),
  );

  // Where this cold start goes as far as the privacy notice is concerned — plan 34 step 3 / prd/18.
  //
  // **The ordering is the compliance property, so it is not spelled out here**: `consentDestination`
  // (src/domain/consentGate.ts) owns the whole table and is what the tests read. MAL's §4(f) wants
  // the policy displayed and consented to *before* sign-up, and until this branch existed the gate
  // tested `session` first — so on all three auth paths the account was created, and on the MAL
  // path both tokens were already in `mal_accounts`, before the user saw a word of the notice.
  //
  // `null` while any input is still unknown, which renders as the same spinner as the gates below
  // rather than guessing. The account's answer collapses the hook's tri-state only once `session`
  // is present *and* that tri-state has resolved, which is what the second clause is for — without
  // it, a signed-in user with a device record would read as `flush` for the frames before their
  // row arrives.
  //
  // **Both versions are now read rather than assumed — plan 49 step 6 for the account, step 7 for
  // the device, and neither line derives one from the other's presence any more.**
  // `consentDestination` asks which version of the notice each side accepted (§14: data stays under
  // the rules in force when it was collected). The account answers with
  // `user_library_meta.privacy_notice_version` through `useAcceptedNoticeVersion()`, where
  // `undefined` is "not known yet" and `null` is an account carrying no version — behind, which
  // every account that predates `20261203000000_privacy_notice_version.sql` is. The device answers
  // with the `version` in its own structured record, where `null` is the same thing: a record
  // written before step 7's format change, which is behind rather than absent (prd/35's second edge
  // case). Both nulls are clearable, which is the whole of what steps 6 and 7 bought — the notice is
  // shown, and Accept writes a version on both sides without disturbing the earliest consent date.
  const consentInputsKnown =
    !sessionLoading && deviceConsent !== undefined && (!session || acceptedNoticeVersion !== undefined);
  const destination = consentInputsKnown
    ? consentDestination({
        hasSession: !!session,
        deviceAcceptedAt: deviceConsent?.at ?? null,
        deviceAcceptedVersion: deviceConsent?.version ?? null,
        accountAcceptedVersion: acceptedNoticeVersion ?? null,
      })
    : null;

  // The pending acceptance becoming the account's own, once. Deliberately conditional on the
  // *account* not being at the current notice version (which is what `destination === 'flush'`
  // means) and not on the device having a record: markPrivacyConsent() upserts `now`, so a flush on
  // every sign-in would replace the original consent date with today's — invisibly, since nothing
  // on screen shows that date. On success the meta cache updates and `destination` becomes 'app',
  // so this runs at most once; on failure nothing retries it here and the user is sent to the
  // notice instead.
  useEffect(() => {
    if (destination !== 'flush') return;
    let cancelled = false;
    // The account's own version, read off the column since plan 49 step 6. `null` — an account
    // carrying none — is still the common case and the only one that reaches a flush today, since
    // the device side cannot yet report a version of its own; the gate re-decides on it rather than
    // trusting this screen's reading of it.
    flushPendingPrivacyConsent(acceptedNoticeVersion ?? null).catch(() => {
      if (!cancelled) setFlushFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [destination]);

  // The branch chain as an immediately-invoked function rather than as a series of early returns
  // from the hook itself: a hook has to return the three values above whichever branch it takes, so
  // the returns that used to end `LibraryScreen` now end this instead. Nothing about the ordering or
  // the conditions changed in the move, which is what makes the branches below readable against the
  // git history of `app/(tabs)/index.tsx`.
  const redirect = ((): ReactElement | null => {
    if (sessionLoading || isGuest === null || malLinked === null || destination === null) {
      return (
        <View style={styles.empty}>
          <ActivityIndicator size="large" />
        </View>
      );
    }
    // Privacy consent comes before everything else the app would do with this account's data (plan 1
    // step 5½) — including the MAL import below, which is itself a bulk read of the user's list — and
    // as of plan 34 before the account exists at all. A guest hits this gate too: nothing
    // special-cases an anonymous session, because every reason the notice exists applies to them
    // unchanged.
    //
    // Both ways to the notice are here. `destination === 'notice'` is the new pre-session case *and*
    // the old post-session backstop, which plan 34 keeps rather than replaces — an account made
    // before that plan, or signed into from a second device with no local record, still gets the
    // notice. `flushFailed` is the offline case: the write threw, the account has no stamp, so the
    // notice is where Accept writes it directly and reports its own error.
    if (destination === 'notice' || flushFailed) {
      return <Redirect href="/onboarding/privacy" />;
    }
    // No session, but the notice has been displayed and accepted on this device -> on to the
    // login/account/guest choices. A guest is itself a session now (anonymous auth, see
    // guestMode.ts), so this only catches someone who hasn't made any choice yet.
    if (destination === 'login') {
      return <Redirect href="/onboarding/login" />;
    }
    // 'flush' — the effect above is writing the pending acceptance onto the account. One round trip,
    // then `destination` becomes 'app'; the notice is deliberately *not* shown again in the meantime.
    if (destination === 'flush' || !session) {
      return (
        <View style={styles.empty}>
          <ActivityIndicator size="large" />
        </View>
      );
    }
    // Neither a guest nor an account with no MAL linked ever has a MAL list to import, so both skip
    // straight to the (possibly empty) library instead of onboarding/import — only a MAL-linked
    // account needs that gate.
    //
    // This is now the *whole* of what the import stands in front of: one fetch with a progress bar,
    // which saves itself and comes straight back. Nothing is asked of the user on the way through,
    // so there is no longer a pass to abandon here — the shows that look mismarked are waited for
    // on this screen instead, via the banner below.
    if (malLinked) {
      if (hasImported === null) {
        return (
          <View style={styles.empty}>
            <ActivityIndicator size="large" />
          </View>
        );
      }
      if (!hasImported) {
        return <Redirect href="/onboarding/import" />;
      }
    }
    return null;
  })();

  return { redirect, malLinked, refreshMalLinked, isGuest, hasImported };
}

// This hook's own styles (`prd/97` q4 (a)). `empty` is the spinner's flex-centring and it now has
// three owners — this file, `LibraryEmptyState.tsx` and the screen, which still draws a spinner of
// its own while the library's first read is in flight. One line each, named rather than shared: see
// step 4's finding in `build_plan.md`.
const useStyles = makeStyles(() => ({
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingHorizontal: spacing.lg },
}));
