// Library screen — Phase 1's home screen. Lists every tracked series with its derived/manual
// status; tapping one opens its Detail screen. Also has the search-by-name + filter-by-status bar
// from the original Kotlin LibraryScreen (both purely local — filtering the already-loaded list,
// no MAL calls — unlike Discover's search which hits the API).
//
// Also doubles as the auth + import gate: this is the app's initial route, so it's the natural
// place to check login state and redirect to onboarding/login if there's no stored token, and
// then check import state and redirect to onboarding/import if the user hasn't imported their
// MAL list yet — mirroring how AnimeTrackerApp.kt's top-level `if (!isLoggedIn)` /
// `if (!hasCompletedInitialImport)` branches worked.
//
// What it no longer gates is the *reconcile pass*. That used to be the same redirect: the import
// screen handed back a 250-row checklist and wrote nothing until it was confirmed, so a new
// account's first sight of the app was a task it could not finish or save. The import now writes
// MAL's own marks straight through (app/onboarding/import.tsx) and the correcting happens here
// instead, whenever the user feels like it, behind ReconcileBanner — see
// prd/5-reconcile-at-scale.md §7 q1/q3.
//
// Wide web (see useWebLayout.ts) swaps the row-list for the "AnimeTracker Web" design doc's
// poster-card grid + a vertical status-filter column, both driven by the exact same
// filteredList/filterCounts/statusFilter/searchQuery state and handlers as the mobile branch below
// — see LibraryScreen's isWideWeb branch near the bottom of the render.
import { Redirect, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Chip, Dialog, IconButton, Portal, Snackbar, Text } from 'react-native-paper';
import { CoverImage } from '@/components/CoverImage';
import { SectionLabel } from '@/components/SectionLabel';
import { AppChip } from '@/components/AppChip';
import { webAria } from '@/a11y/webAria';
import { AppSearchbar } from '@/components/AppSearchbar';
import { useIsGuest } from '@/account/guestMode';
import { useAccountSession } from '@/account/accountRepository';
import { useMalLinkStatus } from '@/account/malLinkRepository';
import { deleteSeries, flushPendingPrivacyConsent, refetchLibrary, useAcceptedNoticeVersion, useHasCompletedInitialImport, useLibrary } from '@/repositories/AnimeRepository';
import { useDeviceConsent } from '@/repositories/deviceConsent';
import { consentDestination } from '@/domain/consentGate';
import { MAL_LINK_LOST_MESSAGE, isMalNotLinkedError, isSessionError, userFacingMessage } from '@/repositories/errorMessage';
import { droppedFromSweep } from '@/domain/sweepDropout';
import { LoadFailure } from '@/components/LoadFailure';
import { runMonthlySync } from '@/repositories/SyncRepository';
import { PushInterruptedError, pushStatusesToMal } from '@/repositories/MalPushRepository';
import { MalAttribution } from '@/components/MalAttribution';
import { AtLogoMark } from '@/components/AtLogoMark';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { ShareListDialog } from '@/components/ShareListDialog';
import { ReconcileBanner } from '@/components/ReconcileBanner';
import { MalLinkLostBanner } from '@/components/MalLinkLostBanner';
import { STATUS_FILTER_KINDS, progressPhrase, statusKindLabel, statusLabel } from '@/domain/statusLabel';
import { entryProgress, hasVisibleNewSeasonAlert, libraryTotals, type Series } from '@/domain/series';
import { reconcileQueue } from '@/domain/reconcileQueue';
import { describeSyncRun } from '@/domain/syncResult';
import { PUSH_INTERRUPTED_FALLBACK, PUSH_NOT_STARTED_MESSAGE, describePush } from '@/domain/pushResult';
import { buildPushTargets } from '@/domain/malPush';
import { statusDotColor } from '@/theme/statusColors';
import { depth, layout, minTouchTarget, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { dialogStyle } from '@/theme/dialog';
import { fontFamilies } from '@/theme/fonts';
import { useIsWideWeb } from '@/hooks/useWebLayout';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { type CountScope, type SeriesStatus } from '@/domain/seriesStatus';
// The chip/search/lens arithmetic, and the chip's own counts, as of plan 97 step 2 (`prd/97`
// q3 (a)) — they were two `useMemo` bodies in this component and `StatusFilter` was declared
// here. `__tests__/libraryFilter.test.ts` is what can now reach them.
import { countByStatus, filterLibrary, type StatusFilter } from '@/domain/libraryFilter';
import { gridColumnsForCards } from '@/domain/cardGrid';
import { meterAnnouncement, scopedProgressHalves } from '@/domain/progressMeter';
import { ProgressMeter } from '@/components/ProgressMeter';

// The Watched X/Y tab's "count what?" lens — see deriveScopedSeriesStatus for why this is a view
// toggle rather than a stored setting.
const COUNT_SCOPES: { value: CountScope; label: string }[] = [
  { value: 'ALL', label: 'Seasons & movies' },
  { value: 'SEASONS', label: 'Seasons only' },
  { value: 'MOVIES', label: 'Movies only' },
];

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  ...STATUS_FILTER_KINDS.map((kind) => ({ value: kind as StatusFilter, label: statusKindLabel(kind) })),
];

// Matches the grid card's width and webGridRow's gap below — kept as constants because the
// column-count math needs the same numbers the styles use.
const GRID_CARD_WIDTH = 184;
const GRID_GAP = 22;
const GRID_PADDING = 28;
// Desktop Chrome's classic vertical scrollbar is ~15px wide, and the cards are laid out in the
// FlatList's *content* box — narrower than the View we measure by exactly that much. floor() over a
// 206px pitch only has to be a pixel out to claim a column that cannot fit, so the measured width
// is discounted before the division. Where there is no scrollbar (overlay scrollbars, or a library
// short enough not to scroll) this errs one column low in a narrow band of widths, which with the
// flexible cards below costs a little gutter on the right rather than a broken row.
const GRID_SCROLLBAR_ALLOWANCE = 16;

export default function LibraryScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  const menuPress = usePressFeedback('row');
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
  const { series: seriesList, isLoading: libraryLoading, error: libraryError } = useLibrary();
  const router = useRouter();
  const isWideWeb = useIsWideWeb();
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  // Whether the message currently in the Snackbar is the dead-link one, which is the only message
  // on this screen that comes with an action attached. Separate from the message itself so the
  // Snackbar does not have to recognise its own text.
  const [linkLost, setLinkLost] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  // Which half of the backlog the "Watched X/Y" tab counts. A view lens only — see
  // deriveScopedSeriesStatus; nothing about the series is changed, so switching back to All puts
  // every hidden movie count straight back.
  const [countScope, setCountScope] = useState<CountScope>('ALL');
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);
  // Measured via onLayout on the grid's wrapping View — drives numColumns below so the wide-web
  // poster grid keeps growing to more columns on a wider window (the fluid "auto-fill" behavior
  // FlatList's fixed numColumns can't express on its own) while still getting real virtualization.
  const [gridWidth, setGridWidth] = useState(0);
  const [pushing, setPushing] = useState(false);
  const [pushConfirmVisible, setPushConfirmVisible] = useState(false);
  // Plan 4's share controls, a dialog rather than a screen (see ShareListDialog's header).
  const [shareVisible, setShareVisible] = useState(false);
  // The series a long-press is offering to remove, or null. Long-press rather than a visible
  // per-row button: removal is rare next to the tapping this list exists for, and a delete affordance
  // on every row is one mis-tap away from losing a show's whole watch history.
  const [pendingRemoval, setPendingRemoval] = useState<Series | null>(null);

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

  // How many 184px cards fit across the measured grid width at the fixed 22px gap/28px padding,
  // less the scrollbar the cards are actually laid out inside of. **The arithmetic moved to
  // src/domain/cardGrid.ts beside `gridWidthForCards` in plan 97 step 2** — that file's header had
  // named this expression as the one it deliberately did not share, and correcting that sentence
  // was part of the move. The four numbers stay here because the styles below are the only thing
  // that knows them (that file's own `arguments, not constants` rule).
  const gridColumns = useMemo(
    () => gridColumnsForCards(gridWidth, GRID_CARD_WIDTH, GRID_GAP, GRID_PADDING, GRID_SCROLLBAR_ALLOWANCE),
    [gridWidth],
  );

  // Resets all three things that can hide a row — the status chip, the search box and the
  // Watched X/Y count lens — rather than only the one the user is most likely looking at. The
  // empty state can't tell which of them is responsible, and clearing two of three would leave
  // the list still empty with the button already pressed.
  const clearFilters = useCallback(() => {
    setStatusFilter('ALL');
    setSearchQuery('');
    setCountScope('ALL');
  }, []);

  // The lens as it actually applies, which is not the same as what the chip remembers: its chip
  // row only exists on the Watched X/Y tab, so a scope picked there is inert everywhere else —
  // switching to All has to restore full labels *and* full meters. One value, read by the status
  // re-derivation below and by every row's meter, so the two cannot narrow differently.
  const effectiveScope: CountScope = statusFilter === 'WATCHED_PARTIAL' ? countScope : 'ALL';

  // The rows to draw: the chip, the query and the lens applied together, in src/domain/libraryFilter.ts
  // since plan 97 step 2. The lens re-derives each row and can drop it — a show with every season
  // watched and an unfinished film reads Watched under "Seasons only" and leaves this tab — and the
  // ordering of the two passes is load-bearing, which is why it is stated at the function rather
  // than here. `effectiveScope`, not `countScope`: the resolution above is the authority.
  const filteredList = useMemo(
    () => filterLibrary(seriesList, { statusFilter, searchQuery, scope: effectiveScope }),
    [seriesList, searchQuery, statusFilter, effectiveScope],
  );

  // How many shows still look like they were never fully marked — the banner's number. Read
  // through reconcileQueue rather than counted here, so this figure and the rows the review
  // surface lists (app/reconcile.tsx) come from the one predicate and cannot drift apart (see
  // src/domain/reconcileQueue.ts).
  const reconcileRemaining = useMemo(() => reconcileQueue(seriesList).remainingCount, [seriesList]);

  // Has this account's MyAnimeList link stopped working? — plan 76 step 2 (`prd/62`).
  //
  // **This step adds no query: it joins two reads that were already on this screen.** `malLinked`
  // is the `mal_link_status` view and `hasImported` is `initial_import_completed_at`, and the
  // predicate in src/domain/sweepDropout.ts is what decides what the pair means — including the
  // five tri-state rows, which are not a formality here: the gate below returns early whenever
  // `malLinked` is null, but with `malLinked === false` this screen renders with `hasImported`
  // still null (row 6), and answering "notice" there would tell every guest in the app that their
  // MyAnimeList link had stopped working for as long as the meta row took to arrive.
  //
  // Not memoized, unlike the four figures around it: two booleans compared against literals is
  // cheaper than the dependency array that would guard it.
  //
  // **Its freshness is the focus effect above**, which is why that effect is load-bearing for this
  // too and not only for the more-menu. `useMalLinkStatus` is one-shot-per-mount, the Account
  // screen is pushed on top of this one rather than replacing it, and a notice built on a stale
  // link status is the defect `prd/38` recorded one screen over — so a user who links from the
  // banner comes back to the Library and the banner is gone, with no dismiss needed (q4).
  const malLinkHasBeenLost = droppedFromSweep({ malLinked, hasCompletedInitialImport: hasImported });

  // Per-status counts for the filter chips ("Watching 3") — cheap, same list already loaded, and
  // counted over the whole library rather than over `filteredList` so a chip says what pressing it
  // would show (src/domain/libraryFilter.ts, plan 97 step 2).
  const filterCounts = useMemo(() => countByStatus(seriesList), [seriesList]);

  // Purely local — computed straight from the already-loaded library, no MAL call — so the
  // confirmation dialog can tell the user exactly how many MAL entries a push will touch before
  // they commit to it. Same decision logic the push itself uses (SPECS.md §8), just previewed.
  const pushTargetCount = useMemo(() => seriesList.flatMap(buildPushTargets).length, [seriesList]);

  // plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
  // Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
  // landed all five of its steps.
  //
  // The library's headline figure, in the same words the share page's subheading gives a stranger:
  // both surfaces reach it through `libraryTotals` and then `progressPhrase`, so the owner and a
  // visitor reading the same library can never be told different things about it (plan 14 §1b,
  // criterion 3 — `__tests__/libraryRollup.test.ts` fails if either surface stops going through
  // those two).
  //
  // It replaced "136 entries watched" — one tally across both halves, with no denominator at all.
  // That is the collapse DESIGN.md:416 bans and that the share page itself was fixed for on
  // 2026-10-21: a single number cannot tell five finished seasons with three outstanding films
  // from a show abandoned half way, and without a total it cannot say how far through anything you
  // are either. (plan 14 §1b described this header as having no rollup. It had the wrong one, which
  // is the better reason to change it — re-read before building, per plan 30b's lesson.)
  //
  // Memoized for the reason the figure it replaced was: the wide-web header renders it beside the
  // search box, so an unmemoized walk over every entry of every series ran on each keystroke.
  const rollupPhrase = useMemo(() => progressPhrase(libraryTotals(seriesList)), [seriesList]);

  // What the three MyAnimeList actions do when the link turns out to be gone — plan 52 step 5
  // (`prd/38` q2's "both" half).
  //
  // **Two things have to happen, and the second is why this is a function rather than a message.**
  // `mal_refresh_token_if_needed` deletes the whole `mal_accounts` row when MAL refuses a refresh
  // token, and MAL's refresh tokens last one month, so any account away for a month arrives here.
  // `useMalLinkStatus` is one-shot-per-mount with the focus effect above as its only refresh — and
  // the Library is *already* focused when a push fails, so without this call the three MAL actions
  // stay in the more-menu offering something that cannot work. Refreshing takes them away.
  //
  // The sentence is the app's own (MAL_LINK_LOST_MESSAGE) rather than the function's accurate but
  // misleading "not linked to this account", and it is paired with a "Link again" action on the
  // Snackbar: a notice the user can do nothing with is the thing `prd/38` objects to.
  // `message` overrides the default sentence for the one caller that has more to say than "the link
  // stopped working" — an interrupted push, which knows how far it got (plan 55 step 4). The
  // Snackbar's "Link again" action and the linkLost flag are the same either way; only the wording
  // changes, so a caller cannot accidentally drop the affordance by passing its own text.
  function reportMalLinkLost(message: string = MAL_LINK_LOST_MESSAGE) {
    setLinkLost(true);
    setSyncMessage(message);
    refreshMalLinked();
  }

  async function handleSync() {
    setMoreMenuVisible(false);
    setLinkLost(false);
    setSyncing(true);
    try {
      // The sentence is built in src/domain/syncResult.ts, not here — plan 64 step 2
      // (prd/50-the-sweep-that-cannot-say-it-failed.md). The push handler below words its own
      // `Exported 12 …, 3 failed` inline, and this deliberately does not copy that half of the
      // precedent: a sweep has three counts, three failure classes with a precedence between them
      // and an aborted-run rule, and a ternary in a screen is where none of that can be tested.
      // With nothing failed, describeSyncRun returns the two strings this line used to build.
      setSyncMessage(describeSyncRun(await runMonthlySync()));
    } catch (e) {
      // Before plan 52 step 5 this could not happen: runMonthlySync returned 0 for an unlinked
      // account, so a dead link reported "No new seasons found" — a false negative about the
      // user's own library, and the only one of the three symptoms that looked like success.
      if (isMalNotLinkedError(e)) reportMalLinkLost();
      else setSyncMessage(userFacingMessage(e, "Couldn't check for new seasons. Try again."));
    } finally {
      setSyncing(false);
    }
  }

  // The confirmation dialog is what makes this safe to expose as a single tap — see SPECS.md §8.
  // This is the only place in the app that writes to the user's real MAL account.
  //
  // Plan 55 step 4 (`prd/41` q2): every sentence this handler can produce is built by
  // src/domain/pushResult.ts, for the reason handleSync's comment above gives about its own
  // wording — four outcomes with a precedence between them is not a thing a ternary in a screen can
  // be tested on. What this function still owns is *classification*, because that is
  // errorMessage.ts's job and the push path's own modules do not import it.
  async function handlePushToMal() {
    setPushConfirmVisible(false);
    setLinkLost(false);
    setPushing(true);
    try {
      await pushStatusesToMal((progress) => {
        if (progress.kind !== 'DONE') return;
        setSyncMessage(describePush({ kind: 'COMPLETE', updated: progress.updated, failed: progress.failed }));
      });
    } catch (e) {
      // A push that began and stopped: the count is the first thing said, in all three failure
      // kinds, and the old "Your list wasn't changed." is gone from this path entirely — mal-push
      // writes as it loops, so it was false of every state it could be reached in.
      //
      // The cause sentence still comes from userFacingMessage, which reaches the network and
      // session branches before the fallback. Both of those end in an instruction of their own
      // ("Check your connection and try again.", "Sign in again to continue."), which is why the
      // fallback is the plain "Export again to finish the rest." rather than a line appended to
      // all three — telling someone whose session expired to export again is the wrong advice.
      if (e instanceof PushInterruptedError) {
        // The path prd/38 names gets the count in front of its own sentence: the user pressed the
        // one write action in the app and the link had stopped existing underneath it. It keeps the
        // Snackbar's "Link again" action — a notice with nothing attached is prd/38's complaint —
        // and now also says how far the export got, which MAL_LINK_LOST_MESSAGE alone could not.
        //
        // `e.reason` and not `e` on both branches: PushInterruptedError's own message is developer
        // text, so userFacingMessage would correctly refuse to show it and fall back, silently
        // dropping a real network or session diagnosis.
        const linkLost = isMalNotLinkedError(e.reason);
        const sentence = describePush({
          kind: 'INTERRUPTED',
          updated: e.updated,
          total: e.total,
          causeSentence: linkLost ? MAL_LINK_LOST_MESSAGE : userFacingMessage(e.reason, PUSH_INTERRUPTED_FALLBACK),
        });
        if (linkLost) reportMalLinkLost(sentence);
        else setSyncMessage(sentence);
        return;
      }
      // Unwrapped, so no chunk was ever sent — pushStatusesToMal wraps everything from its first
      // callMalPush onward. That is the one state in which the app can still say nothing happened,
      // and PUSH_NOT_STARTED_MESSAGE's comment records that it depends on that boundary.
      if (isMalNotLinkedError(e)) reportMalLinkLost();
      else setSyncMessage(userFacingMessage(e, PUSH_NOT_STARTED_MESSAGE));
    } finally {
      setPushing(false);
    }
  }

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
  // Avoids a flash of "Nothing here yet" while the library's first fetch is still in flight —
  // useAllSeries()/useLibrary() can genuinely be loading now (a network read), unlike the old
  // SQLite-backed version.
  if (libraryLoading) {
    return (
      <View style={styles.empty}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  // Before the empty state, not after it: a failed read leaves `seriesList` empty, so without this
  // branch the screen renders "Nothing here yet" to someone with a full library — the single most
  // alarming way to report a dropped connection (see the impeccable critique this came from).
  //
  // **Which failures reach here is narrower since plan 72, and the branch itself is unchanged.**
  // `useLibrary` now reports an error only when there is nothing to paint, so this fires for a
  // FIRST read that failed (the case the sentence above was written about) and for an expired
  // session — not for a background refetch failing over a library already on screen, which used to
  // replace correct content with "Couldn't load your library." every 60 s on a dropped connection.
  // See src/domain/libraryReadFailure.ts. Do not "simplify" this by moving it after the empty
  // state: the case it protects against is still live and still reachable.
  if (libraryError) {
    return (
      <View style={styles.container}>
        <LoadFailure
          message={userFacingMessage(libraryError, "Couldn't load your library.")}
          onRetry={() => refetchLibrary()}
          // The one case where this screen's message names an action: "Your session expired. Sign
          // in again to continue." — and this branch has just replaced the header that held the ⋯
          // menu, which is the app's only route to Account. Without this the instruction is
          // unfollowable from the screen giving it (plan 22e). Try again stays the primary: a
          // Supabase session can refresh itself underneath this, so retrying is still the cheaper
          // of the two things to try first.
          {...(isSessionError(libraryError)
            ? { secondaryLabel: 'Go to Account', onSecondary: () => router.push('/onboarding/account') }
            : {})}
        />
      </View>
    );
  }

  /**
   * The Library's one Snackbar, built once and drawn by both registers (the wide-web toast and the
   * phone one) — they were two identical copies, and plan 52 step 5 would have made it two
   * identical copies of a conditional action instead.
   *
   * The action exists only for the dead-link message, and it is the whole point of that message:
   * `/onboarding/account` is where MyAnimeList is linked, so the notice carries the fix rather than
   * leaving the user to find it. The longer duration goes with it — 4 seconds is right for "No new
   * seasons found" and too short for a sentence with a button in it.
   */
  const syncSnackbar = (style?: StyleProp<ViewStyle>) => (
    <Snackbar
      visible={syncMessage !== null}
      onDismiss={() => {
        setSyncMessage(null);
        setLinkLost(false);
      }}
      duration={linkLost ? 10000 : 4000}
      action={
        linkLost
          ? {
              label: 'Link again',
              onPress: () => {
                setSyncMessage(null);
                setLinkLost(false);
                router.push('/onboarding/account');
              },
            }
          : undefined
      }
      style={style}
    >
      {syncMessage}
    </Snackbar>
  );

  const moreMenu = (
    <Portal>
      <Dialog visible={moreMenuVisible} onDismiss={() => setMoreMenuVisible(false)} style={styles.moreMenuDialog}>
        <Dialog.Content style={styles.moreMenuContent}>
          {/* Distinct from "Check for new seasons" below, which only re-walks series already in the library
              looking for new seasons and never re-reads the MyAnimeList list itself — so a show
              added on myanimelist.net after onboarding was invisible to the app entirely. This is
              the only thing besides onboarding that reads that list. No confirmation dialog: the
              additive sync only ever inserts whole new series (see runAdditiveSync), so unlike
              "Export to MyAnimeList" there's nothing here to undo. */}
          {malLinked && (
            <Pressable
              style={({ pressed }) => [styles.moreMenuRow, pressed && menuPress]}
              accessibilityRole="menuitem"
              onPress={() => {
                setMoreMenuVisible(false);
                router.push('/onboarding/new-shows');
              }}
            >
              <MaterialCommunityIcons name="playlist-plus" size={22} color={colors.textPrimary} />
              <Text variant="bodyLarge">Check for new shows</Text>
            </Pressable>
          )}
          {/* Nothing to sync without MyAnimeList linked, so the refresh action is meaningless
              (and runMonthlySync itself is a no-op) otherwise — hidden rather than shown-but-dead. */}
          {malLinked && (
            <Pressable style={({ pressed }) => [styles.moreMenuRow, pressed && menuPress]} accessibilityRole="menuitem" onPress={handleSync}>
              <MaterialCommunityIcons name="refresh" size={22} color={colors.textPrimary} />
              {/* "Check for new seasons", not "Sync now" — it sits next to "Check for new shows"
                  above, and a name like "Sync now" gave no way to tell the two apart, even though
                  that one re-reads the MAL list and this one only walks existing series for new
                  seasons. The shows/seasons contrast is what carries the distinction now. */}
              <Text variant="bodyLarge">Check for new seasons</Text>
            </Pressable>
          )}
          {/* The one write path in the app (SPECS.md §8) — never shown without MyAnimeList
              linked, since there's nowhere to push to. Gated behind a confirm dialog, not a
              direct tap: this edits the user's real MyAnimeList list. */}
          {malLinked && (
            <Pressable
              style={({ pressed }) => [styles.moreMenuRow, pressed && menuPress]}
              accessibilityRole="menuitem"
              onPress={() => {
                setMoreMenuVisible(false);
                setPushConfirmVisible(true);
              }}
            >
              <MaterialCommunityIcons name="cloud-upload-outline" size={22} color={colors.textPrimary} />
              <Text variant="bodyLarge">Export to MyAnimeList</Text>
            </Pressable>
          )}
          {/* Plan 4's public share link — opens ShareListDialog below rather than pushing a
              screen, since it is a handful of controls you dip into and leave. Not gated on
              `malLinked`, unlike the three items above: sharing publishes what is in our own
              Postgres and never touches MAL, so an account that imported nothing and added shows
              by hand can still share. */}
          <Pressable
            style={({ pressed }) => [styles.moreMenuRow, pressed && menuPress]}
            accessibilityRole="menuitem"
            onPress={() => {
              setMoreMenuVisible(false);
              setShareVisible(true);
            }}
          >
            <MaterialCommunityIcons name="link-variant" size={22} color={colors.textPrimary} />
            <Text variant="bodyLarge">Share your list</Text>
          </Pressable>
          {/* Phase 7's app-account system — see app/onboarding/account.tsx, which is also where
              signing out, converting a guest session to a real account, and linking MyAnimeList
              (if not already linked) all live now. Reachable at every session state — a guest is
              always signed in now (anonymous auth, see guestMode.ts), so there's no separate
              "Log in" item to show only when signed out; Account itself branches on isGuest. */}
          <Pressable
            style={({ pressed }) => [styles.moreMenuRow, pressed && menuPress]}
            accessibilityRole="menuitem"
            onPress={() => {
              setMoreMenuVisible(false);
              router.push('/onboarding/account');
            }}
          >
            <MaterialCommunityIcons name="account-circle-outline" size={22} color={colors.textPrimary} />
            <Text variant="bodyLarge">{isGuest ? 'Create account' : 'Account'}</Text>
          </Pressable>
        </Dialog.Content>
      </Dialog>
    </Portal>
  );

  // Removal is optimistic (see AnimeRepository.deleteSeries), so the row disappears on confirm and
  // reappears if the write fails — the snackbar is what explains why it came back.
  async function handleRemove() {
    const target = pendingRemoval;
    setPendingRemoval(null);
    if (!target) return;
    try {
      await deleteSeries(target.id);
      setSyncMessage(`Removed "${target.title}"`);
    } catch (e) {
      setSyncMessage(userFacingMessage(e, `Couldn't remove "${target.title}". It's still in your library.`));
    }
  }

  const removeConfirmDialog = (
    <Portal>
      <Dialog visible={pendingRemoval !== null} onDismiss={() => setPendingRemoval(null)} style={dialogStyle}>
        <Dialog.Title>Remove from library?</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">
            &quot;{pendingRemoval?.title}&quot; and everything you&apos;ve marked watched on it will be removed.
            Your MyAnimeList account isn&apos;t touched.
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={() => setPendingRemoval(null)}>Cancel</Button>
          <Button textColor={colors.red} onPress={handleRemove}>
            Remove
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );

  const pushConfirmDialog = (
    <Portal>
      <Dialog visible={pushConfirmVisible} onDismiss={() => setPushConfirmVisible(false)} style={dialogStyle}>
        <Dialog.Title>Export to MyAnimeList?</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">
            {pushTargetCount === 0
              ? 'Nothing to export — no Plan to watch, Watched, or Currently watching shows to send.'
              : `This will export ${pushTargetCount} entr${pushTargetCount === 1 ? 'y' : 'ies'} to your real MyAnimeList account, to match your Plan to watch, Watched, and Currently watching shows here. Dropped and Watched-forgot shows are left alone.`}
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={() => setPushConfirmVisible(false)}>Cancel</Button>
          <Button onPress={handlePushToMal} disabled={pushTargetCount === 0}>
            Export
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );

  if (isWideWeb) {
    return (
      <View style={styles.webContainer}>
        <View style={styles.webHeader}>
          {/* 36, the same as the narrow register below and the sidebar — this was 34 until plan 48
              step 5, two pixels off its own sibling with nothing at either site saying why. Same
              role, same screen, two registers: plan 48 q4 read the difference as an accident
              rather than a decision, and nothing turned up to contradict that. (Plan 48's PRD was
              deleted 2026-11-23, its last check (X) having cleared; its q numbers resolve with
              `git show 6e2c568:prd/34-one-mark-six-roundnesses.md` — its final revision, written by that plan's step 7.) Both fall in markRadius's
              `sm` band either way, so the radius never depended on it. */}
          <AtLogoMark size={36} />
          <Text style={styles.webHeaderTitle}>Library</Text>
          <AppSearchbar
            placeholder="Search your library"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.webSearchbar}
            onSurface
          />
          {(syncing || pushing) && <ActivityIndicator style={styles.headerSpinner} />}
          {/* Stays on the header row rather than becoming a second line under the title: both
              this header and Recommend's are "a surface strip closed by one hairline", and a
              second line in one and not the other is exactly the drift plan 14 §4 names. The phone
              register has no room on its row, which is why that one stacks. */}
          {seriesList.length > 0 && (
            <Text style={styles.webHeaderCount}>
              {seriesList.length} series{rollupPhrase ? ` · ${rollupPhrase} watched` : ''}
            </Text>
          )}
          {/* Labelled because it is icon-only and is the app's only route to Account, the share
              link, both syncs and the export — a screen reader announcing "button" there reaches
              none of them. */}
          <IconButton
            icon="dots-vertical"
            accessibilityLabel="More options"
            onPress={() => setMoreMenuVisible(true)}
          />
        </View>
        <View style={styles.webBody}>
          <View style={styles.webFilterColumn}>
            <View style={styles.webFilterColumnContent}>
              <SectionLabel style={styles.webFilterHeading}>Status</SectionLabel>
              {/* **A wrapper that exists only to carry `tablist`, and it goes round the rows ALONE.**
                  Every `WebFilterRow` renders `accessibilityRole="tab"`, whose Required Context Role
                  is `tablist` at MUST level — `docs/research/aria-state-attributes.md` §8. The role
                  cannot go on `webFilterColumnContent` above, because that would put the two
                  independent choices (Status and Count) in ONE set and claim eight tabs where there
                  are two separate single-choice filters; plan 73 q4 (a).
                  ⚠️ **It is NOT here because a `tablist` may not hold other children — it may.**
                  ARIA 1.2 §5.2.6 carries no such requirement at either MUST or SHOULD level (third
                  reading, finding 16, which went looking for that rule and found it absent), so the
                  heading and the prose below would have been permitted inside it. ARIA 1.3's draft
                  ADDS that MUST, but 1.3 is a Working Draft with no normative standing and is not
                  the reason for this wrapper. The reason is the two-sets-are-not-one problem above.
                  ⚠️ **`gap: 2` is load-bearing, not decoration.** These rows used to be direct
                  children of `webFilterColumnContent`, which spaces its children by 2; collapsing
                  them into one flex child moves that spacing to the wrapper, and without it the
                  rows go flush. Criterion 4: a wrapper added for a role must not change the
                  layout. */}
              <View style={styles.webFilterTablist} accessibilityRole="tablist" accessibilityLabel="Status">
                {STATUS_FILTERS.map((f) => (
                  <WebFilterRow
                    key={f.value}
                    label={f.label}
                    count={filterCounts[f.value] ?? 0}
                    dotColor={f.value === 'ALL' ? colors.checkboxUnchecked : statusDotColor(f.value as SeriesStatus['kind'])}
                    active={statusFilter === f.value}
                    onPress={() => setStatusFilter(f.value)}
                  />
                ))}
              </View>
              {statusFilter === 'WATCHED_PARTIAL' && (
                <View style={styles.webScopeBlock}>
                  <SectionLabel style={styles.webFilterHeading}>Count</SectionLabel>
                  {/* The second `tablist`, SIBLING to Status rather than nested in it — edge case 3
                      is that getting this boundary wrong puts one tablist inside another. This set
                      mounts and unmounts with the WATCHED_PARTIAL filter (edge case 1), which is
                      fine: a container that comes and goes with its own children is still a set.
                      **No `gap` here, deliberately:** `webScopeBlock` spaces nothing, so these rows
                      are flush today and must stay flush. */}
                  <View accessibilityRole="tablist" accessibilityLabel="Count">
                    {COUNT_SCOPES.map((scope) => (
                      <WebFilterRow
                        key={scope.value}
                        label={scope.label}
                        dotColor={colors.checkboxUnchecked}
                        active={countScope === scope.value}
                        onPress={() => setCountScope(scope.value)}
                      />
                    ))}
                  </View>
                  {/* The same sentence, verbatim — see the phone register below for why it exists
                      and why it is plain permanent text. Both registers carry it because a line in
                      one and not the other is the drift plan 14 §4 names, and because this column
                      is where a wide window's reader meets the lens. A point smaller than the
                      phone's, matching this 200px column's own small type (`webFilterCount`)
                      rather than the phone's body scale. */}
                  <Text style={styles.webScopeHint}>
                    Seasons and movies are counted separately — one number would hide whichever
                    half you haven’t finished.
                  </Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.webGrid} onLayout={(e) => setGridWidth(e.nativeEvent.layout.width)}>
            {/* Above the grid rather than in the header row: it is a statement about this list,
                and the header is already carrying the logo, search, counts and overflow. It now
                pushes app/reconcile.tsx — the review surface — rather than selecting the
                Watched X/Y chip beside it, which was the standing-in answer to "which ones?" until
                that screen existed (prd/5-reconcile-at-scale.md step 3). The chip shows every
                partial show, including the ones already dismissed; the screen shows the queue. */}
            {/* Above ReconcileBanner, not below it: a dead link is a statement about why this
                list may be out of date at all, and the reconcile queue is a statement about what
                is in it. Both can be on screen at once — they are independent facts — and the one
                that explains the other goes first. Shares webBanner's measure for the reason that
                style prop exists (see the component). */}
            <MalLinkLostBanner
              lost={malLinkHasBeenLost}
              onLinkAgain={() => router.push('/onboarding/account')}
              style={styles.webBanner}
            />
            <ReconcileBanner
              count={reconcileRemaining}
              onPress={() => router.push('/reconcile')}
              style={styles.webBanner}
            />
            {filteredList.length === 0 ? (
              <LibraryEmptyState
                libraryIsEmpty={seriesList.length === 0}
                malLinked={malLinked}
                onFindShows={() => router.push('/discover')}
                onImport={() => router.push('/onboarding/account')}
                onClearFilters={clearFilters}
              />
            ) : gridWidth > 0 ? (
              <FlatList
                key={gridColumns}
                data={filteredList}
                numColumns={gridColumns}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.webGridContent}
                columnWrapperStyle={gridColumns > 1 ? styles.webGridRow : undefined}
                renderItem={({ item }) => (
                  <LibraryGridCard
                    series={item}
                    scope={effectiveScope}
                    flexible={gridColumns > 1}
                    onPress={() => router.push(`/series/${item.id}`)}
                    onLongPress={() => setPendingRemoval(item)}
                  />
                )}
                // A library this size (a real user's had 200+ series) is exactly what virtualization
                // is for — only rows near the viewport ever mount an Image, instead of every cover
                // loading at once on first paint (see the impeccable `optimize` pass this came from).
                removeClippedSubviews
                initialNumToRender={gridColumns * 4}
              />
            ) : null}
          </View>
        </View>
        {moreMenu}
        {pushConfirmDialog}
        <ShareListDialog visible={shareVisible} onDismiss={() => setShareVisible(false)} />
        {removeConfirmDialog}
        {syncSnackbar(styles.webToast)}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AtLogoMark size={36} />
        {/* Title over a stats line, the same two-line header shape the For you screen uses — the
            wide-web layout has room to sit this count out on the header row, which a phone doesn't,
            so it goes under the title rather than being dropped. */}
        <View style={styles.headerText}>
          <Text variant="headlineSmall" style={styles.headerTitle}>
            Library
          </Text>
          {/* Gone entirely on an empty library, rather than reading "0 series" over the empty
              state that already owns that screen and says what to do about it (plan 14 §5 case 1).
              One show with nothing marked is *not* that case: it reads "1 series · 0/5 seasons",
              which is true and is the figure asked for (§5 case 2). The " · … watched" half drops
              itself when there is nothing to count, because `progressPhrase` returns "" — a
              library of only TV series reads "112/180 seasons" with no "0/0 movies" after it, and
              this screen does not re-implement that trimming (§4). */}
          {seriesList.length > 0 && (
            <Text style={styles.headerCount}>
              {seriesList.length} series{rollupPhrase ? ` · ${rollupPhrase} watched` : ''}
            </Text>
          )}
        </View>
        {(syncing || pushing) && <ActivityIndicator style={styles.headerSpinner} />}
        {/* Same control, same label — see the wide-web header above. */}
        <IconButton
          icon="dots-vertical"
          accessibilityLabel="More options"
          onPress={() => setMoreMenuVisible(true)}
        />
      </View>
      <AppSearchbar
        placeholder="Search your library"
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={styles.searchbar}
      />
      {/* Under the searchbar and above the chips, where a statement about this list belongs. Taps
          through to app/reconcile.tsx — see the wide-web copy above for why that replaced
          selecting the Watched X/Y chip. */}
      {/* Same order and same reasoning as the wide-web copy above. */}
      <MalLinkLostBanner lost={malLinkHasBeenLost} onLinkAgain={() => router.push('/onboarding/account')} />
      <ReconcileBanner count={reconcileRemaining} onPress={() => router.push('/reconcile')} />
      {/* Chips, not a dropdown/menu — Paper's anchored Menu measures its position wrong on this
          RN/Fabric version, landing the item list thousands of px off-screen. A plain Chip row has
          no anchor math to get wrong. Horizontal-scrolling rather than wrapping — wrapping pushed
          the list down a full row per extra status, which added up to 4 rows for the 7 filters.
          The scrollbar is shown (and kept persistent on Android) rather than hidden — a chip
          half-visible at the screen edge with no scrollbar reads as clipped/broken text rather
          than "more to scroll".
          flexShrink:0 + minHeight on filterRow are load-bearing, not decorative: RN's horizontal
          ScrollView defaults to flexShrink:1 (ScrollView.js baseHorizontal), and the FlatList below
          has no `style` so its flexBasis is its full content height — with 50+ rows that dwarfs
          this row's ~42dp natural height, so Yoga squeezed this row down to a sliver and clipped
          every chip's text. Confirmed via uiautomator: row measured 30dp with a full list, jumped
          to the correct 42dp once the list was filtered empty. flex:1 on the FlatList (below) is
          the other half of the fix — it stops the list from reporting that huge flexBasis. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        persistentScrollbar
        style={styles.filterRow}
        contentContainerStyle={styles.filterRowContent}
      >
        {STATUS_FILTERS.map((f) => (
          <AppChip
            key={f.value}
            label={`${f.label} (${filterCounts[f.value] ?? 0})`}
            selected={statusFilter === f.value}
            onPress={() => setStatusFilter(f.value)}
            tone="primaryDark"
            // The same dot the wide layout's filter column carries, on the same control. This is
            // one control with two layouts, and it was encoding its statuses two different ways
            // 900px apart — colour on a monitor, words alone on a phone — against DESIGN.md:104's
            // "one system wearing two layouts". `All` takes the unchecked grey the wide column
            // gives it, since "everything" is not a status with a hue.
            //
            // A plain child View now, where it used to be a function `icon` source handed to Paper
            // so the dot stayed the app's own 7px View rather than a glyph approximating one. The
            // 18px wrapper that centred it inside Paper's icon slot went with the Paper Chip.
            leading={
              <View
                style={[
                  styles.filterChipDot,
                  {
                    backgroundColor:
                      f.value === 'ALL'
                        ? colors.checkboxUnchecked
                        : statusDotColor(f.value as SeriesStatus['kind']),
                  },
                ]}
              />
            }
          />
        ))}
      </ScrollView>
      {/* Only meaningful on the one tab whose rows carry two counts — everywhere else there's
          nothing to scope. */}
      {statusFilter === 'WATCHED_PARTIAL' && (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.scopeRow}
            contentContainerStyle={styles.filterRowContent}
          >
            <SectionLabel style={styles.scopeLabel}>Count</SectionLabel>
            {COUNT_SCOPES.map((scope) => (
              <AppChip
                key={scope.value}
                label={scope.label}
                selected={countScope === scope.value}
                onPress={() => setCountScope(scope.value)}
                tone="primaryDark"
              />
            ))}
          </ScrollView>
          {/* The one place the app explains why a show carries two numbers (plan 14 §1b, q2=A).
              It sits here because this row is the control the sentence is about — the lens for
              reading the two counts apart — and until now that lens was reachable only by someone
              who had already worked out that there were two.

              Four things about it, each a decision:
              - **Permanent, and plain text.** Not a tooltip, not a dismissible tip, not a coach
                mark. `useHover` is a no-op off web (src/hooks/useHover.ts), so anything that only
                appears on hover says nothing at all on a phone — which is the exact mistake 30d's
                first item was about, and this is the fix for its fourth.
              - **Below the chips, not above them.** The control comes first and the note supports
                it, the way Material's supporting text sits under the field it explains. It cannot
                go *inside* the row: that is a horizontal ScrollView, where a sentence would scroll
                off the edge.
              - **"movies", not "films"** — GLOSSARY.md's word, and the word the three chips
                directly above it use.
              - **13px Muted Ink on the page**, which is 5.25:1 in light and 7.85:1 in dark (pinned
                in __tests__/themeContrast.test.ts), so it clears AA for body text in both
                appearances rather than being legible in one. Same token and size as the header's
                count line, the screen's other supporting sentence. */}
          <Text style={styles.scopeHint}>
            Seasons and movies are counted separately — one number would hide whichever half you
            haven’t finished.
          </Text>
        </>
      )}
      <FlatList
            style={styles.list}
            contentContainerStyle={styles.listContent}
            data={filteredList}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <SeriesRow
                series={item}
                scope={effectiveScope}
                onPress={() => router.push(`/series/${item.id}`)}
                onLongPress={() => setPendingRemoval(item)}
              />
            )}
            ListEmptyComponent={
              <LibraryEmptyState
                libraryIsEmpty={seriesList.length === 0}
                malLinked={malLinked}
                onFindShows={() => router.push('/discover')}
                onImport={() => router.push('/onboarding/account')}
                onClearFilters={clearFilters}
              />
            }
          />
      {moreMenu}
      {pushConfirmDialog}
      <ShareListDialog visible={shareVisible} onDismiss={() => setShareVisible(false)} />
      {removeConfirmDialog}
      <MalAttribution />
      {syncSnackbar()}
    </View>
  );
}

/**
 * What the Library says when it has nothing to list. Two cases, and they are deliberately
 * different kinds of thing:
 *
 *  - **An empty library** is the first screen every guest and every email signup meets, and the
 *    bare "Nothing here yet" it used to show was a dead end: the three things that could fix it
 *    were one tab away and two levels inside the ⋯ overflow. So this case is an onboarding card
 *    with the action on it — one line of purpose, then somewhere to go.
 *  - **A filtered-empty library** is not a dead end at all; the shows are there and a chip or the
 *    search box is hiding them. So it gets the one control that undoes that, and nothing else.
 *    This case can only be reached with a filter or a query actually set — with neither, the
 *    filtered list *is* the library — so the button is never offered for nothing to do.
 *
 * Both registers render this rather than keeping two copies of the same copy; the wide-web grid
 * and the phone list differ in layout, not in what the screen has to say.
 */
function LibraryEmptyState({
  libraryIsEmpty,
  malLinked,
  onFindShows,
  onImport,
  onClearFilters,
}: {
  libraryIsEmpty: boolean;
  malLinked: boolean;
  onFindShows: () => void;
  onImport: () => void;
  onClearFilters: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();

  if (!libraryIsEmpty) {
    return (
      <View style={styles.empty}>
        <Text variant="bodyLarge" style={styles.emptyTitle}>
          No series match your search/filter
        </Text>
        <Button mode="text" onPress={onClearFilters} textColor={colors.primary}>
          Clear filters
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.empty}>
      <View style={styles.emptyCard}>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          Nothing here yet
        </Text>
        {/* Says what the app is *for*, not what the screen is missing — this is the one place a
            new account learns that tracking seasons is what makes the rest of it work. */}
        <Text variant="bodyMedium" style={styles.emptyBody}>
          Add the shows you&apos;re watching, tick off the seasons and films you&apos;ve seen, and
          AnimeTracker keeps track of what&apos;s left and what to try next.
        </Text>
        <Button mode="contained" buttonColor={colors.primary} onPress={onFindShows} style={styles.emptyButton}>
          Find shows to track
        </Button>
        {/* Only offered when MyAnimeList *isn't* linked, which is not backwards: once it is, the
            import gate above this screen has already run, so there is no list left to offer. The
            button goes to Account because linking comes first — and that is all it has to do,
            since returning here re-reads the link status and the gate then redirects straight to
            the import (see the useFocusEffect at the top of this file). */}
        {!malLinked && (
          <>
            <Button mode="outlined" onPress={onImport} style={styles.emptyButton} textColor={colors.primary}>
              Import from MyAnimeList
            </Button>
            <Text variant="bodySmall" style={styles.emptyNote}>
              Links your MyAnimeList account first.
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

function SeriesRow({
  series,
  scope,
  onPress,
  onLongPress,
}: {
  series: Series;
  /** The COUNT lens as it applies right now — narrows the meter exactly as it narrowed the label. */
  scope: CountScope;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  const isNew = hasVisibleNewSeasonAlert(series);
  // The meter's own numbers. Not read off `series.status`: that counts seasons as the consecutive
  // run from season 1, while the track draws the plain tally, which is the split
  // src/domain/progressMeter.ts documents and __tests__/progressMeter.test.ts pins.
  const halves = scopedProgressHalves(entryProgress(series.entries), scope);
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && press]}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={500}
      // **The action is in the LABEL, not in an `accessibilityHint`, which is what this was until
      // 2026-11-26.** `accessibilityHint` is absent from react-native-web's forwarded-prop
      // allowlist, exactly as `accessibilityState` is, so on web the hint was dropped and the
      // long-press affordance — the only place in the app it is ever stated — was announced
      // nowhere. The precedent is `preview.tsx`'s own row, which put its action clause in the label
      // for this reason four days earlier, and which `__tests__/announcedControls.test.ts` pins
      // with a negative assertion.
      //
      // **Shortened from "Opens the series. Long press to remove it from your library." to four
      // words, and the shortening is the point rather than a tidy-up.** A hint is announced late
      // and often optionally; a label is the control's *name*, read on every focus. This row
      // already carries title, status, progress and sometimes "New season available", and a user
      // arrows past fifty of them — so folding ten words of instruction in verbatim would be a real
      // native regression. "Opens the series" is already implied by `role="button"` on a row named
      // for the series, so the clause carries only what is not obvious (`prd/56` q4(a)).
      accessibilityRole="button"
      // The meter below is hidden from assistive tech, and this label *replaces* the subtree's
      // announcement — so the counts it draws reach a screen reader only from here.
      // `meterAnnouncement` decides whether there is anything to say and returns '' when there is
      // not, which `.filter(Boolean)` drops like the absent alert (prd/19-the-track-nobody-hears.md).
      // Third of four, so the row reads title → status → progress → alert.
      accessibilityLabel={[
        series.title,
        statusLabel(series.status),
        meterAnnouncement(series.status, halves),
        isNew ? 'New season available' : null,
        // Last, after the facts: the action clause belongs at the end of a name, where a screen
        // reader reaching it has already said what the row is. Character for character the same
        // string as the grid card's below — one gesture on two surfaces, so one wording.
        'long press to remove',
      ]
        .filter(Boolean)
        .join(', ')}
    >
      <CoverImage url={series.coverUrl} width={56} height={80} />
      <View style={styles.cardText}>
        <SeriesTitleText variant="titleMedium" numberOfLines={1}>
          {series.title}
        </SeriesTitleText>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: statusDotColor(series.status.kind) }]} />
          <Text variant="bodyMedium" style={styles.statusText}>
            {statusLabel(series.status)}
          </Text>
        </View>
        <ProgressMeter halves={halves} color={statusDotColor(series.status.kind)} />
        {isNew && (
          // The badge is decoration for a screen reader — the row's own accessibilityLabel already
          // says "New season available", so letting this announce again just repeats it.
          //
          // **`aria-hidden` replaces the two props that said this before** (plan 78, `prd/64` q2):
          // React Native maps it onto both of them (`View.js`:71-76), and react-native-web forwards
          // it where neither of them survives its allowlist — so this is the one spelling both
          // platforms read. **It lands on `Surface`, not on `Chip`**: Paper spreads `...rest` from
          // Chip onto Surface (`Chip.js`:166) and Surface spreads its own onto the *inner* of two
          // nested `Animated.View`s (`Surface.js`:115-119), which is the view holding the label
          // text. The outer wrapper stays unhidden and holds no text of its own; if a Paper upgrade
          // ever moved the label out there, the hiding would stop covering it silently and only a
          // devtools read would see it. The two props took this identical path, so the exposure is
          // not new.
          <Chip compact style={styles.newBadge} textStyle={styles.newBadgeText} aria-hidden={true}>
            New season!
          </Chip>
        )}
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textFaint} />
    </Pressable>
  );
}

/** Wide-web poster-card grid tile — cover, title, status dot + label, matching the design doc's
 * Library grid card. Same data/onPress as SeriesRow above, just a different shape.
 *
 * `flexible` picks which of the two width styles the card wears, and it has to be told rather than
 * worked out here: at one column FlatList gives a cell no row wrapper at all, so the card's parent
 * is laid out in `column` direction, where a flexGrow would stretch the card's *height* down the
 * page instead of its width across one. */
function LibraryGridCard({
  series,
  scope,
  onPress,
  onLongPress,
  flexible,
}: {
  series: Series;
  /** The COUNT lens as it applies right now — see SeriesRow. */
  scope: CountScope;
  onPress: () => void;
  onLongPress: () => void;
  flexible: boolean;
}) {
  const styles = useStyles();
  const isNew = hasVisibleNewSeasonAlert(series);
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('card');
  const halves = scopedProgressHalves(entryProgress(series.entries), scope);
  return (
    <Pressable
      style={({ pressed }) => [flexible ? styles.gridCardFlexible : styles.gridCard, hovered && styles.gridCardHovered, pressed && press]}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={500}
      // **The action is in the LABEL, not in an `accessibilityHint`, which is what this was until
      // 2026-11-26.** `accessibilityHint` is absent from react-native-web's forwarded-prop
      // allowlist, exactly as `accessibilityState` is, so on web the hint was dropped and the
      // long-press affordance — the only place in the app it is ever stated — was announced
      // nowhere. The precedent is `preview.tsx`'s own row, which put its action clause in the label
      // for this reason four days earlier, and which `__tests__/announcedControls.test.ts` pins
      // with a negative assertion.
      //
      // **Shortened from "Opens the series. Long press to remove it from your library." to four
      // words, and the shortening is the point rather than a tidy-up.** A hint is announced late
      // and often optionally; a label is the control's *name*, read on every focus. This row
      // already carries title, status, progress and sometimes "New season available", and a user
      // arrows past fifty of them — so folding ten words of instruction in verbatim would be a real
      // native regression. "Opens the series" is already implied by `role="button"` on a row named
      // for the series, so the clause carries only what is not obvious (`prd/56` q4(a)).
      accessibilityRole="button"
      // The status, the progress track and the new-season badge are all visual; spelling them into
      // the label is what makes the card say the same thing to a screen reader that it says on
      // screen. The track's own counts come from `meterAnnouncement` for the reason given on the
      // list row above — same function, same position, same '' when there is nothing to add.
      accessibilityLabel={[
        series.title,
        statusLabel(series.status),
        meterAnnouncement(series.status, halves),
        isNew ? 'New season available' : null,
        // Character for character the list row's clause, per `prd/56` edge case 7: the same
        // gesture does the same thing on both surfaces, and two wordings for one gesture is how a
        // user learns to distrust the announcement.
        'long press to remove',
      ]
        .filter(Boolean)
        .join(', ')}
      {...hoverHandlers}
    >
      <View style={styles.gridCoverWrap}>
        <CoverImage url={series.coverUrl} width="100%" height="100%" radius={0} />
        {isNew && (
          // Hidden for the same reason as the list row's badge twenty lines up, and from the same
          // flag: this card's own accessibilityLabel already ends "New season available", so the
          // badge would announce the string twice. **This site carried NO hiding at all** — not
          // the pair the Chip wrote, not anything — so unlike its twin this is a behaviour change
          // on native as well as on web (plan 78, `prd/64` finding 6 and q4). Two Library surfaces
          // drew the same flag with the same warrant and only one of them acted on it.
          // `View.js`:71-76 is the native mapping; react-native-web's allowlist is the web half.
          <View style={styles.gridNewBadge} aria-hidden={true}>
            {/* maxFontSizeMultiplier is a visual guard on a badge that cannot grow, and has
                nothing to do with the hiding above it. */}
            <Text style={styles.gridNewBadgeText} maxFontSizeMultiplier={1.3}>
              New season!
            </Text>
          </View>
        )}
      </View>
      <SeriesTitleText numberOfLines={1} style={styles.gridCardTitle}>
        {series.title}
      </SeriesTitleText>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: statusDotColor(series.status.kind) }]} />
        <Text style={styles.gridCardStatus}>{statusLabel(series.status)}</Text>
      </View>
      <ProgressMeter halves={halves} color={statusDotColor(series.status.kind)} style={styles.gridCardMeter} />
    </Pressable>
  );
}

/** One vertical STATUS filter row in the wide-web sidebar-adjacent column — same active/onPress
 * logic as the mobile filter chips, with hover feedback added since a mouse is reliably present
 * whenever this branch renders (see the restrained colorize pass, colors.hoverWash). */
function WebFilterRow({
  label,
  count,
  dotColor,
  active,
  onPress,
}: {
  label: string;
  /** Omitted by the COUNT scope rows below the status list — a lens has no tally of its own. */
  count?: number;
  dotColor: string;
  active: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('row');
  return (
    <Pressable
      onPress={onPress}
      {...hoverHandlers}
      // `webAria`, not `accessibilityState={{ selected }}`, which this was until 2026-11-26:
      // `accessibilityState` is dropped by react-native-web's forwarded-prop allowlist before it
      // reaches the DOM, so this tab's selected state was announced nowhere on web. React Native
      // merges `aria-*` into `accessibilityState` natively, so one form serves both.
      //
      // **Through the helper rather than written inline, although `aria-selected` IS typed by RN —
      // because the rule is the interesting part.** It is emitted **only when true**: `tab` carries
      // `Implicit Value for Role: Default for aria-selected is false`, so an inactive tab with no
      // attribute is already false rather than undefined. That rule lives in one place
      // (`src/a11y/webAria.ts`) with its citation and its one recorded failure condition, instead of
      // being re-derived at each site. See `docs/research/aria-state-attributes.md`.
      accessibilityRole="tab"
      {...webAria({ selected: active })}
      // Without the count folded in, the screen reader announces "Watching 3" as one flat string
      // with no hint that the 3 is a tally rather than part of the name.
      accessibilityLabel={count === undefined ? label : `${label}, ${count} series`}
      style={({ pressed }) => [styles.webFilterRow, active && styles.webFilterRowActive, !active && hovered && styles.webFilterRowHovered, !active && pressed && press]}
    >
      <View style={[styles.webFilterDot, { backgroundColor: dotColor }]} />
      <Text style={[styles.webFilterLabel, { color: active ? colors.textPrimary : colors.textMuted }]}>{label}</Text>
      {count !== undefined && <Text style={styles.webFilterCount}>{count}</Text>}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  // flex:1 moved off the title and onto its wrapper — the title is no longer the header's only
  // stretchy child now that the stats line sits under it.
  headerText: { flex: 1, minWidth: 0 },
  headerTitle: { fontFamily: fontFamilies.displayBold, color: colors.textPrimary },
  headerCount: { fontFamily: fontFamilies.bodyRegular, fontSize: 13, color: colors.textMuted, marginTop: 2 },
  headerSpinner: { marginRight: spacing.xs },
  // Placement only — the shared shape lives in AppSearchbar.
  searchbar: { marginHorizontal: spacing.lg, marginTop: spacing.sm },
  // The guard is the row's whole content height, not the chip's: a 48dp AppChip over
  // filterRowContent's 8px paddingBottom is 56, and a guard set to the chip alone would still let
  // the squeeze below clip the padding. Derived from the two numbers rather than typed as 56.
  filterRow: { marginTop: spacing.md, flexGrow: 0, flexShrink: 0, minHeight: minTouchTarget + spacing.sm },
  // Same flexGrow/flexShrink/minHeight guards as filterRow above — a horizontal ScrollView next to
  // a long FlatList gets squeezed to a sliver without them (see filterRow's comment).
  scopeRow: { flexGrow: 0, flexShrink: 0, minHeight: minTouchTarget + spacing.sm },
  scopeLabel: { marginRight: spacing.xs },
  scopeHint: { fontFamily: fontFamilies.bodyRegular, fontSize: 13, lineHeight: 18, color: colors.textMuted, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  // `alignItems: 'center'` is now merely cosmetic, and that is the point of the change above it.
  // It used to be a bug: a Paper Chip only grew to this row because the content container stretched
  // its children on the cross axis, and centring them cancelled that — so the row measured 42 and
  // every chip in it still tapped at ~32, on the Library's primary control. AppChip is a bare
  // Pressable carrying its own floor, so there is no stretch left to cancel and the alignment is
  // free to say what it means. See src/components/AppChip.tsx.
  filterRowContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, gap: spacing.sm, alignItems: 'center' },
  // The same 7px as webFilterDot below, and as every other status dot in the app. The 18px box
  // that used to wrap it went with Paper's Chip, whose icon slot it existed to centre inside.
  filterChipDot: { width: 7, height: 7, borderRadius: 4 },
  // Same shape as theme/dialog.ts's shared cap, just tighter: this Dialog stands in for a menu
  // (Paper's anchored Menu mismeasures on this RN/Fabric version), and a menu of four short rows
  // reads as mostly empty space at the full dialog width.
  moreMenuDialog: { alignSelf: 'center', width: '90%', maxWidth: 320, marginHorizontal: 0 },
  moreMenuContent: { gap: spacing.xs },
  moreMenuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: minTouchTarget, paddingVertical: spacing.sm, paddingHorizontal: spacing.xs, borderRadius: radii.sm },
  list: { flex: 1 },
  listContent: { padding: spacing.lg, gap: spacing.sm, flexGrow: 1 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.shadows.sm.ground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    ...depth(colors.shadows.sm),
  },
  cardText: { flex: 1, gap: spacing.xs },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontFamily: fontFamilies.bodyRegular, color: colors.textMuted },
  // minHeight, not height: a fixed height crops its own label the moment system text scaling grows
  // it. The chip can get taller; the text must not be cut.
  newBadge: { alignSelf: 'flex-start', backgroundColor: colors.amberTint, minHeight: 24 },
  newBadgeText: { fontFamily: fontFamilies.bodySemiBold, color: colors.amber, fontSize: 11, lineHeight: 14 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingHorizontal: spacing.lg },
  // The onboarding card the empty library shows. Capped at the same measure as the onboarding
  // screens and for the same reason — it is a short paragraph at bodyMedium's 14px plus a column
  // of pill buttons, which is exactly the shape that number was settled for (see layout in
  // theme/colors.ts). Not a fifth unrelated width, and on a phone the cap simply never binds.
  emptyCard: {
    width: '100%',
    maxWidth: layout.onboardingColumn,
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: { color: colors.textPrimary, fontFamily: fontFamilies.bodySemiBold, textAlign: 'center' },
  emptyBody: { color: colors.textMuted, textAlign: 'center' },
  emptyButton: { alignSelf: 'stretch' },
  // Sits directly under the Import button it qualifies, so the gap above it is closed — otherwise
  // the card's own `gap` reads it as a third, unrelated line.
  emptyNote: { color: colors.textMuted, textAlign: 'center', marginTop: -spacing.sm },

  // --- Wide web ---
  webContainer: { flex: 1, backgroundColor: colors.background },
  webHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: 32, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
  webHeaderTitle: { fontFamily: fontFamilies.webSerifBold, fontSize: 24, color: colors.textPrimary },
  webSearchbar: { flex: 1, maxWidth: 440, height: 42 },
  webHeaderCount: { fontFamily: fontFamilies.bodyMedium, fontSize: 13, color: colors.textMuted },
  webBody: { flex: 1, flexDirection: 'row' },
  webFilterColumn: { width: 200, flexShrink: 0, flexDirection: 'column', borderRightWidth: 1, borderRightColor: colors.border },
  webFilterColumnContent: { padding: spacing.lg, gap: 2 },
  // The 2 is this column's own row spacing, moved here from `webFilterColumnContent` when the
  // Status rows gained a `tablist` wrapper (plan 73): they were its direct children and took their
  // gap from it. The two numbers must stay equal, or the Status rows and the Count block below
  // sit at different rhythms.
  webFilterTablist: { gap: 2 },
  webScopeBlock: { marginTop: spacing.lg },
  webScopeHint: { fontFamily: fontFamilies.bodyRegular, fontSize: 12, lineHeight: 17, color: colors.textMuted, marginTop: spacing.sm },
  webFilterHeading: { marginBottom: spacing.sm },
  // Not an AppChip, deliberately: this row carries no border and no fill at rest, and takes a wash
  // rather than a Control Blue fill when active, so routing it through the chip would be a redesign
  // of the wide filter column rather than a touch-target fix. It names the floor instead.
  webFilterRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: minTouchTarget, paddingHorizontal: 10, borderRadius: radii.sm },
  webFilterRowActive: { backgroundColor: colors.hoverWash },
  // Distinct from the active state. These used to share one style, so a mouse user genuinely could
  // not tell which filter was applied from the one merely under the cursor — and with selection
  // conveyed by background alone, that made the current filter unknowable.
  webFilterRowHovered: { backgroundColor: colors.coverPlaceholder },
  webFilterDot: { width: 7, height: 7, borderRadius: 4, flexShrink: 0 },
  webFilterLabel: { flex: 1, fontFamily: fontFamilies.bodyMedium, fontSize: 13.5 },
  webFilterCount: { fontFamily: fontFamilies.bodySemiBold, fontSize: 12, color: colors.textFaint },
  webGrid: { flex: 1 },
  // width:'100%' is load-bearing on react-native-web: without it, a vertical ScrollView's
  // contentContainerStyle doesn't reliably stretch to the scrollview's own cross-axis width inside
  // a flexDirection:'row' ancestor, so each grid row below never gets the width it needs to hold
  // more than its first few columns — confirmed live (only 3 columns rendered on a window with
  // room for 7+).
  // rowGap, not gap: `columnWrapperStyle` below spaces the cards *within* a row, and it cannot
  // reach between rows — so without this a card's status text sits directly against the next row's
  // cover art. It also covers the one-column case, which has no column wrapper at all. Matched to
  // the horizontal gutter so the grid breathes the same amount in both directions.
  webGridContent: { padding: GRID_PADDING, width: '100%', rowGap: GRID_GAP },
  // GRID_PADDING, not a 28 typed again: the banner's whole job here is to end on the same edge as
  // the grid below it, so the two have to read one number. See ReconcileBanner's `style` prop.
  webBanner: { marginHorizontal: GRID_PADDING },
  // Deliberately *not* flexWrap. It used to be, and that is what let a column count one too high
  // render as a plausible-looking ragged grid — six cards, then a seventh alone on a line of its
  // own — rather than as something obviously wrong. A single non-wrapping row of shrinkable cards
  // cannot produce a row break at all, so the miscount has nowhere to show up.
  webGridRow: { flexDirection: 'row', gap: GRID_GAP },
  // The one-column fallback: a fixed card, since there is no row to share slack with.
  gridCard: { width: GRID_CARD_WIDTH },
  // Every wider case: the cards divide the row between them, capped at the design's 184 so a short
  // last row leaves a gutter instead of stretching into banners, and shrinkable so a count one too
  // high costs a few pixels a card rather than a wrap. minWidth:0 because the title text would
  // otherwise hold each card open at its min-content width and defeat the shrink.
  gridCardFlexible: { flexGrow: 1, flexShrink: 1, flexBasis: 0, maxWidth: GRID_CARD_WIDTH, minWidth: 0 },
  // Opacity dip on hover rather than a background wash — this precedent comes straight from the
  // approved design mockup (poster-grid cards there use style-hover="opacity:.92"); a wash would
  // mean padding the card, which shifts the cover art off its exact 184px spec.
  gridCardHovered: { opacity: 0.92 },
  // The shadow goes on the cover wrapper, not the card: the card is a transparent column with the
  // title below it, so a shadow there would outline the text block too. Shadowing the artwork is
  // what makes a poster grid read as objects on a surface.
  gridCoverWrap: { aspectRatio: 3 / 4, borderRadius: radii.lg, backgroundColor: colors.coverPlaceholder, overflow: 'hidden', ...depth(colors.shadows.md) },
  gridNewBadge: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 6, backgroundColor: colors.primary },
  // 10px is already at the platform floor, so this one caps its scaling rather than growing: it's a
  // short overlay badge sitting on cover art, and it has nowhere to grow into. The card's
  // accessibilityLabel carries the same information for anyone who needs the text larger.
  // Wording matches the mobile row's chip ("New season!") rather than an all-caps variant — the
  // same nudge shouldn't be phrased two ways depending on which layout you happen to be looking at.
  gridNewBadgeText: { fontFamily: fontFamilies.bodyBold, fontSize: 10, letterSpacing: 0.4, color: colors.onPrimary },
  gridCardTitle: { fontSize: 14.5, marginTop: 11, color: colors.textPrimary },
  gridCardStatus: { fontFamily: fontFamilies.bodySemiBold, fontSize: 12.5, color: colors.textMuted },
  // The card is a plain column with no gap of its own (the title sets its own marginTop), so the
  // meter buys its own breathing room the same way.
  gridCardMeter: { marginTop: 7 },
  webToast: { alignSelf: 'center', borderRadius: radii.lg, backgroundColor: colors.primaryDark },
}));
