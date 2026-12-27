// Series Detail screen — cover art, status, genres, and every season/movie in the series.
// Tapping an entry's checkbox toggles its watched flag; tapping its title opens a popup with the
// full name and that entry's own cover art. Tapping a status chip applies it immediately. Every
// write here is optimistic: the TanStack Query cache is updated first, the write then commits to
// Postgres, and a failure rolls the cache back and surfaces the error
// (src/repositories/AnimeRepository.ts owns all three parts). useSeries() picks the cache change
// back up reactively, so no local component state holds the "source of truth" — the same principle
// as the old Compose screen watching Room's Flow, with a network round trip in the middle that the
// Room version never had.
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator, Button, Dialog, IconButton, Portal, Snackbar, Text } from 'react-native-paper';
import {
  useSeries,
  deleteSeries,
  refetchLibrary,
  setEntryWatchState,
  setArcWatched,
  setSeriesLiked,
  setSeriesManualStatus,
  setSeriesDropReasons,
  clearNewSeasonAvailable,
  markAllEntriesWatched,
} from '@/repositories/AnimeRepository';
import { userFacingMessage } from '@/repositories/errorMessage';
import { LoadFailure } from '@/components/LoadFailure';
import { InlineLoadFailure } from '@/components/InlineLoadFailure';
import { MANUAL_STATUS_CHOICES, progressPhrase, statusKindLabel, statusLabel } from '@/domain/statusLabel';
import { needsDropReason } from '@/domain/addChoice';
import { toggleDropReason } from '@/domain/dropReason';
import { entryKindLabel, entryProgress, groupEntriesByKind, hasVisibleNewSeasonAlert, type Series, type SeriesEntry } from '@/domain/series';
import { isPartWayThrough } from '@/domain/progressMeter';
import { entryHalf } from '@/domain/types';
import { arcsForMalId, type Arc } from '@/domain/arcs';
import { getSynopsis } from '@/repositories/SynopsisRepository';
import { AppChip } from '@/components/AppChip';
import { CoverImage } from '@/components/CoverImage';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { SectionLabel } from '@/components/SectionLabel';
import { AiringBadge } from '@/components/AiringBadge';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { SquareCheckbox } from '@/components/SquareCheckbox';
import { EntryImageDialog } from '@/components/EntryImageDialog';
import { DropSheet } from '@/components/DropSheet';
import { MalAttribution } from '@/components/MalAttribution';
import { ProgressMeter } from '@/components/ProgressMeter';
import { DetailHeroCard } from '@/components/web/DetailHeroCard';
import { WebShell } from '@/components/web/WebShell';
import { minTouchTarget, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { dialogStyle } from '@/theme/dialog';
import { statusDotColor } from '@/theme/statusColors';
import { MANUAL_STATUS_CHIP_LABELS } from '@/theme/statusChipLabels';
import { fontFamilies } from '@/theme/fonts';
import { useIsWideWeb } from '@/hooks/useWebLayout';
import { useHover } from '@/hooks/useHover';
import { useBackDestination } from '@/hooks/useBackDestination';
import type { ManualStatus } from '@/domain/types';

// "Liked" only makes sense once there's something to have an opinion on — shown for any status
// that means the user has actually watched some of the series (fully, partially, or "forgot to
// mark"), not for Plan/Currently watching/Dropped.
const LIKEABLE_STATUS_KINDS: Series['status']['kind'][] = ['WATCHED', 'WATCHED_PARTIAL', 'WATCHED_FORGOT'];

// The editor offers NONE on top of the four deliberate statuses — without it there'd be no way
// back from a manual override to the derived Watched / Watched X/Y, making any manual pick a
// one-way door. (The Add dialogs deliberately omit NONE; you'd never *add* a show as auto-derived.)
const EDITABLE_STATUS_CHOICES: ManualStatus[] = [...MANUAL_STATUS_CHOICES, 'NONE'];

export default function SeriesDetailScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  const synopsisPress = usePressFeedback('card');
  const { id } = useLocalSearchParams<{ id: string }>();
  const { series: liveSeries, isLoading: libraryLoading, error: libraryError } = useSeries(id);
  // Whether a Remove is in flight, and the copy of the series that keeps this screen on its feet
  // while it is — plan 58 step 2, prd/44 q4.
  //
  // **Why a held copy rather than a flag alone.** `deleteSeries` is optimistic, so the series
  // leaves the cache the instant the write is made; `liveSeries` goes undefined, the `!liveSeries`
  // branch below wins, and the whole main return — *including the confirm dialog, which is rendered
  // inside it* — unmounts. The dialog would therefore vanish at exactly the moment it is supposed
  // to be showing that the removal is running, and a failure would read as "This show isn't in your
  // library." flashing up and then flipping back to the show. This hold is what makes "await the
  // write, then navigate" possible at all; it is not a safety net around it.
  //
  // Written during render on purpose: it is the standard previous-value ref, it writes the same
  // value every time for a given render, and nothing reads it except the line below. An effect
  // would be one render too late — the render where `liveSeries` first goes undefined is the one
  // that needs it.
  const [removing, setRemoving] = useState(false);
  const heldSeries = useRef<Series | null>(null);
  if (liveSeries) heldSeries.current = liveSeries;
  const series = liveSeries ?? (removing ? heldSeries.current : null);
  // The one way off this screen, and the words for it. Every exit below — the corner button in
  // both registers, the load-failure escape hatch, the not-in-library empty state, and leaving
  // after a remove — goes through this, so they cannot disagree about where "back" is or dead-end
  // on a cold load (build_plan.md plans 11 and 17).
  const back = useBackDestination();
  const insets = useSafeAreaInsets();
  const isWideWeb = useIsWideWeb();
  const [imagePopupEntry, setImagePopupEntry] = useState<SeriesEntry | null>(null);
  // The phone status chip row scrolls, and the active chip can be off-screen to the right — see
  // the row itself for why reordering the chips was rejected as the fix. The active chip reports
  // its own x through onLayout (there is no measuring a Paper Chip from outside it), and this
  // effect scrolls to it. Unanimated deliberately: this is where the row *starts*, not a motion
  // the user should watch happen.
  const statusChipScrollRef = useRef<ScrollView>(null);
  const [activeChipX, setActiveChipX] = useState<number | null>(null);
  useEffect(() => {
    if (activeChipX === null) return;
    // Back off by one gutter so the chip lands inset rather than flush against the edge, where a
    // chip reads as cut off rather than as the first thing in the row.
    statusChipScrollRef.current?.scrollTo({ x: Math.max(0, activeChipX - spacing.lg), animated: false });
  }, [activeChipX]);
  // One Snackbar channel for both halves of what this screen has to say — a write that failed, and
  // "Mark all"'s count. Two Snackbars would be two Portals racing for the same strip of screen;
  // app/reconcile.tsx settled on a single `message` for the same pair for the same reason.
  const [message, setMessage] = useState<string | null>(null);
  const [removeConfirmVisible, setRemoveConfirmVisible] = useState(false);
  // Opened *after* the Dropped chip's own write lands — see onPickStatus.
  const [dropSheetVisible, setDropSheetVisible] = useState(false);
  // "Mark all" is the one control here that isn't fire-and-forget: it is a single write standing in
  // for several, so a second tap while the first is in flight would send a second whole batch.
  const [markAllBusy, setMarkAllBusy] = useState(false);
  const [synopsis, setSynopsis] = useState<string | null>(null);
  // Collapsed to a few lines by default and expandable on tap: a MAL synopsis regularly runs to
  // several paragraphs, which would push the season list — the thing this screen is actually for —
  // off the bottom of the phone screen.
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);
  // Plan 71. `getSynopsis` used to catch everything and return the same `null` it returns for "MAL
  // has no summary for this show", and this screen renders nothing at all for that `null` — so a
  // failed fetch silently removed a section the show actually has. No false sentence; the same
  // false belief, which is why prd/57's q1 answered (a) and brought this site along with the three
  // that did print one.
  const [synopsisError, setSynopsisError] = useState<string | null>(null);
  // "Try again" has to change something the effect below depends on: the show has not changed, so
  // the id it is keyed on has not either (prd/57 sign-off finding 6).
  const [synopsisAttempt, setSynopsisAttempt] = useState(0);

  // The show's own summary, matching the one the preview screen shows before you add it (a tracked
  // show shouldn't be the version with *less* information). Same cached detail response the rest of
  // the app reads, keyed on the series' root MAL id, so this is normally a cache hit rather than a
  // MAL request. A null result renders nothing at all — a missing summary is not worth an empty box.
  const rootMalId = series?.rootMalId ?? null;
  useEffect(() => {
    if (rootMalId === null) return;
    let cancelled = false;
    getSynopsis(rootMalId)
      .then((text) => {
        if (!cancelled) {
          setSynopsis(text?.trim() || null);
          // A retry that succeeds has to take the failure line away, not sit beside it.
          setSynopsisError(null);
        }
      })
      .catch((e: unknown) => {
        // A real handler, not a bare `.catch(() => {})` — which `__tests__/writeFailuresReported`
        // would fail the build over, and rightly: its header is the argument this whole plan makes.
        // `userFacingMessage` carries the offline sentence for the one failure class the app can
        // name here, and this fallback for every other (prd/57 finding 3). The wording is the same
        // string the entry popup and the preview screen use, so one failure reads one way.
        if (!cancelled) setSynopsisError(userFacingMessage(e, "Couldn't load this summary just now."));
      });
    return () => {
      cancelled = true;
    };
  }, [rootMalId, synopsisAttempt]);

  /** Re-fetches the summary. Clearing the error first is what makes the screen go quiet rather
   * than keep a stale failure on screen while the second attempt is in flight — this block renders
   * nothing while loading, which is its existing behaviour and deliberately unchanged. */
  function retrySynopsis() {
    setSynopsisError(null);
    setSynopsisAttempt((current) => current + 1);
  }

  // Every write here is now a network call that can fail (optimistic — see AnimeRepository.ts —
  // so it rolls back on its own, but the user still needs to be told why their tap didn't stick).
  // Wraps the fire-and-forget writes below rather than making every onPress an async handler.
  function runWrite(write: () => Promise<void>) {
    write().catch((e) => setMessage(userFacingMessage(e, "That didn't save — your change was undone.")));
  }

  // "New season!" is a nudge to come look, not a persistent status — opening the series it's
  // about is the natural point to dismiss it, same as reading a notification.
  useEffect(() => {
    // Passive/background dismissal, not a user-initiated write — a failure here just means the
    // badge reappears next visit, not worth a snackbar. Explicit catch to avoid an unhandled
    // rejection warning.
    if (series?.newSeasonAvailable) clearNewSeasonAvailable(series.id).catch(() => {});
  }, [series?.id, series?.newSeasonAvailable]);

  // Three genuinely different reasons there's no series to show, which all used to render the same
  // "Not found" dead end — with no back button, on a screen that has no tab bar of its own.
  if (libraryLoading) {
    return (
      <View style={styles.empty}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  if (libraryError) {
    return (
      <LoadFailure
        message={userFacingMessage(libraryError, "Couldn't load this show.")}
        onRetry={() => refetchLibrary()}
        secondaryLabel={back.label}
        onSecondary={back.onPress}
      />
    );
  }
  if (!series) {
    return (
      <View style={styles.empty}>
        <Text variant="bodyLarge" style={styles.emptyText}>
          This show isn&apos;t in your library.
        </Text>
        <Button mode="contained" buttonColor={colors.primary} onPress={back.onPress}>
          {back.label}
        </Button>
      </View>
    );
  }

  const canLike = LIKEABLE_STATUS_KINDS.includes(series.status.kind);
  // "3/5 seasons, 2/3 movies" — the same phrase the status pill above the list is built from, so
  // the two can be read against each other at a glance. Empty only for a series with no entries,
  // which grouping can't produce; both registers below render no count rather than a blank one.
  // Both halves of the backlog, resolved-of-total, as the numbers *and* as the meter under them.
  // Deliberately a plain tally in both: the status pill in the hero above counts the consecutive
  // run from season 1 instead, so a show watched out of order says "Watched 1/3 seasons" up there
  // beside a two-thirds-full track down here. Documented in src/domain/progressMeter.ts and
  // tested — not a disagreement to be "fixed".
  const progress = entryProgress(series.entries);
  // Suppressed for `WATCHED_FORGOT` only, and keyed on the status rather than on the numbers so a
  // stray resolved entry cannot defeat it: that status says the per-entry marks are *unknown*, and
  // "0/2 seasons" prints an unknown as a zero directly under a hero pill reading "Watched (forgot
  // details)". Same rule, same warrant and the same one exception as the share page's figures
  // (DESIGN.md § "Progress — two forms, and which is which") — `DROPPED` keeps its count, which
  // is informative. The tick list below still shows every entry unticked, so nothing about the
  // show becomes unknowable here.
  const progressText = series.status.kind === 'WATCHED_FORGOT' ? '' : progressPhrase(progress);

  // Seasons and films as two headed halves rather than one orderIndex run (build_plan.md plan 13,
  // asked for 2026-10-19 as "separate the movies and the series"). Settled 2026-10-20 as
  // sub-sections rather than the toggle the request worded: this screen has no pagination, so
  // headings show everything at once with no state to hold and nothing hidden — which is what
  // src/components/EntryPicker.tsx already does in the Add dialog and the drop sheet, and what
  // Recommendations does inside each of its two tabs.
  //
  // No `CountScope` lens here, deliberately: nothing is narrowed, so the counts phrase and the
  // meter above still speak for the whole series and cannot drift from the list below them
  // (src/domain/progressMeter.ts's rule is about a scope that *hides* a half).
  const entryGroups = groupEntriesByKind(series.entries);
  // The headings only earn their place when there are two of them. A seasons-only show — most of
  // them, including the six-season screenshot this was asked about — would otherwise get a lone
  // "Seasons" label over a list it excludes nothing from, directly under a section header that
  // already says SEASONS & MOVIES. Same rule as progressPhrase and meterTracks dropping an empty
  // half; groupEntriesByKind returns no group for one, which is what makes this one comparison.
  const showGroupLabels = entryGroups.length > 1;

  // One row renderer for both registers: the arc-tracked entry (One Piece) gets a different row,
  // and that choice was previously written out twice — once per layout — which is one place for
  // the two to disagree about it.
  function renderEntry(item: { entry: SeriesEntry; kindNumber: number }) {
    const arcs = arcsForMalId(item.entry.malId);
    return arcs ? (
      <ArcListRow
        key={item.entry.id}
        entry={item.entry}
        arcs={arcs}
        kindNumber={item.kindNumber}
        onOpenInfo={() => setImagePopupEntry(item.entry)}
        runWrite={runWrite}
      />
    ) : (
      <EntryRow
        key={item.entry.id}
        entry={item.entry}
        kindNumber={item.kindNumber}
        onOpenInfo={() => setImagePopupEntry(item.entry)}
        runWrite={runWrite}
      />
    );
  }

  // Commits first, then navigates — plan 58 step 2, prd/44.
  //
  // **It used to navigate first and swallow the error** (`deleteSeries(...).catch(() => {})`), on
  // the reasoning that the Library it returned to would show the failure. That was false twice
  // over: the Library has a snackbar path and uses it for *its own* Remove, but nothing lets a
  // write fired from this screen address the screen it returns to — and the other screen that can
  // be returned to, Recommendations, has no reporting surface at all. The fallback the old comment
  // offered, "the rolled-back row is itself the visible feedback", holds only while the row happens
  // to be on screen: the Library is a virtualised grid and the user has by then been taken
  // somewhere else. So a failed Remove was indistinguishable from a successful one.
  //
  // `removing` holds the screen up for the round trip (see the hold at the top of this component),
  // so the dialog stays put with a pending Remove and nothing moves until the write answers.
  async function confirmRemove() {
    if (!series) return;
    const { id: seriesId, title } = series;
    setRemoving(true);
    try {
      await deleteSeries(seriesId);
      setRemoveConfirmVisible(false);
      // The same exit the corner button uses, not a bare router.back(): on a cold load of
      // /series/<id> there is nothing to pop, which would have left the user looking at the Detail
      // screen of a series that no longer exists. `removing` is deliberately *not* cleared here —
      // this screen is on its way out, and clearing it would drop the hold and flash the
      // not-in-library branch between the write landing and the navigation finishing.
      back.onPress();
    } catch (e) {
      // Cleared before the message, so the restored series (optimisticLibraryUpdate rolls back
      // before it re-throws) is what renders under the snackbar rather than the held copy.
      setRemoving(false);
      setRemoveConfirmVisible(false);
      // The Library's own sentence, word for word (app/(tabs)/index.tsx's handleRemove): one
      // failure should not be described two ways by two screens, and this one names the outcome
      // rather than the mechanism — the show is still there, which is the thing the user needs.
      setMessage(userFacingMessage(e, `Couldn't remove "${title}". It's still in your library.`));
    }
  }

  /**
   * A status chip's write, plus the one status that has something more to ask
   * (prd/7-how-far-and-why.md §8 step 3, build_plan.md plan 10). Shared by both registers, so the
   * phone chip row and the wide-web status column cannot drift apart on this.
   *
   * **Write first, then ask** (PRD §3, §7 q2): **Dropped** commits exactly as the other four do
   * and *then* opens the drop sheet, so dismissing the sheet can never swallow the status change
   * the user has just made. Dropped is the only one of the five with more to say — "where did you
   * stop" is not a question the other four raise — and that asymmetry is the point rather than an
   * oversight.
   *
   * Re-tapping an already-dropped show reopens the sheet, which is deliberate: it is the only way
   * back in to correct how far you got, and the repeated status write is idempotent.
   */
  function onPickStatus(choice: ManualStatus) {
    runWrite(() => setSeriesManualStatus(series!.id, choice));
    // needsDropReason, not needsEntryPicker: the sheet now carries two questions, and only the
    // "how far" half needs more than one entry to be worth asking. A one-season show or a
    // standalone movie still has a *why*, which is what step 5 found — Black Clover, the show
    // plan 16 was written about, is a single entry. The sheet itself drops the picker.
    if (needsDropReason(choice)) setDropSheetVisible(true);
  }

  /**
   * "Mark all" — every outstanding season *and* film of this series in one write
   * (build_plan.md plan 14, prd/7-how-far-and-why.md §8 step 1). The repository call is the same
   * one the reconcile review surface uses, which is the point: four screens were each asked for
   * this action, and `entriesToMarkWatched` is the single place that decides what "all" means —
   * notably that a `WONT_WATCH` mark is left exactly where the user put it.
   *
   * No confirmation dialog and no undo (PRD §7 q5), matching reconcile: what makes one tap
   * replacing six safe is that the entry list stays on screen underneath with every checkbox
   * live, so a misfire is corrected by unticking rather than by chasing a Snackbar.
   *
   * Not routed through `runWrite` above, which is fire-and-forget: this one has a result to report
   * on success too — including the honest "nothing to do" when the series is already resolved,
   * which costs no round trip at all.
   */
  async function onMarkAll() {
    setMarkAllBusy(true);
    try {
      const marked = await markAllEntriesWatched(series!.id);
      setMessage(
        marked === 0
          ? 'Nothing left to mark — everything here is watched or skipped.'
          : `Marked ${marked} ${marked === 1 ? 'entry' : 'entries'} watched.`,
      );
    } catch (e) {
      setMessage(userFacingMessage(e, "That didn't save — nothing was marked."));
    } finally {
      setMarkAllBusy(false);
    }
  }

  // Shared by both layouts — same control, same wording, just placed differently in each header.
  // Offered even when nothing is outstanding rather than disabled: "everything here is watched or
  // skipped" is a useful answer, and a greyed-out button makes the user work out why on their own.
  const markAllButton = series.entries.length > 0 && (
    <Button
      mode="outlined"
      icon="check-all"
      compact
      disabled={markAllBusy}
      onPress={onMarkAll}
      textColor={colors.green}
      style={styles.markAllButton}
      accessibilityLabel="Mark every season and movie watched"
    >
      Mark all
    </Button>
  );

  // Shared by both layouts — same text, same tap-to-expand, just placed differently.
  //
  // The name is static and the state is a separate prop, deliberately: with no `accessibilityLabel`
  // at all the computed name was the whole synopsis paragraph followed by "Read more", and a name
  // that changed to "Show less" on press would carry the state a second time, under a control the
  // user already has focus on. The wording is `preview.tsx`'s `SummaryBlurb` verbatim — that label
  // was written to match *this* screen's visible "Read more" (see its comment), and this is the
  // screen that never had one (plan 68 q2 — its PRD was deleted 2026-11-26, both plans that cited
  // it having landed; the q numbers here and below resolve with `git show bd24110:prd/54-the-twins-that-carry-no-label.md`,
  // its final revision).
  //
  // **`aria-expanded`, not `accessibilityState={{ expanded }}` — do not "correct" this back.**
  // `accessibilityState` is absent from react-native-web's forwarded-prop allowlist
  // (`modules/forwardedProps`, and `View`'s `pickProps` is a strict allowlist), so on web it is
  // dropped before it reaches the DOM and announces nothing. React Native's own `View` merges the
  // `aria-*` props into `accessibilityState` with aria winning, so this one form is read on both
  // platforms. `role="button"` is what makes the state legal to claim — and is also what makes
  // Space work: react-native-web's press responder needs a button-ish role before it will treat a
  // spacebar press as an activation, and without one the key scrolls the page instead (prd/54).
  const synopsisBlock = synopsis && (
    <Pressable
      style={({ pressed }) => pressed && synopsisPress}
      onPress={() => setSynopsisExpanded((current) => !current)}
      accessibilityRole="button"
      accessibilityLabel="Read the full summary"
      aria-expanded={synopsisExpanded}
    >
      <Text
        variant="bodyMedium"
        numberOfLines={synopsisExpanded ? undefined : 3}
        style={styles.synopsis}
      >
        {synopsis}
      </Text>
      <Text variant="labelSmall" style={styles.synopsisToggle}>
        {synopsisExpanded ? 'Show less' : 'Read more'}
      </Text>
    </Pressable>
  );

  // What actually goes in the summary slot: the paragraph above, or the failure line *instead of*
  // it. Two names rather than one nested expression, because the two are different things — one is
  // the show's summary and one is a report that there is no summary to show — and because the
  // choice is what plan 71 added.
  //
  // **The failure REPLACES the Pressable and is never rendered inside it, which is a web DOM
  // constraint rather than a layout preference.** `button` is in react-native-web's role ->
  // element map (`modules/AccessibilityUtil/propsToAccessibilityComponent.js`), so the Pressable
  // above is a real `<button>` on web — and `InlineLoadFailure` holds a Paper `Button`, which is
  // another. `<button>` inside `<button>` is the one nesting React actually forbids. Round
  // thirty-seven's clearance of this hazard does not reach here: what it cleared was a Pressable
  // "whose subtree holds no `<button>`", and this one's would (prd/57 sign-off finding 3).
  const synopsisSection = synopsisError ? (
    <InlineLoadFailure message={synopsisError} onRetry={retrySynopsis} />
  ) : (
    synopsisBlock
  );

  // Built once and rendered in both registers, same as removeConfirmDialog below: it is the same
  // sheet on a phone and on a wide window, and only the chip that opens it is laid out
  // differently. Rendered before the Snackbar in both branches so "Mark all"'s count lands on top
  // of the sheet rather than behind it — two Portals stack in the order they are mounted.
  const dropSheet = (
    <DropSheet
      visible={dropSheetVisible}
      series={series}
      onDismiss={() => setDropSheetVisible(false)}
      // One real write per tick, exactly as the entry rows below do it: the sheet is a view of
      // those rows, not a pending edit of them (see DropSheet's header comment).
      onToggleEntry={(entry) =>
        runWrite(() => setEntryWatchState(entry.id, entry.watchState === 'WATCHED' ? 'UNWATCHED' : 'WATCHED'))
      }
      onMarkAll={onMarkAll}
      markAllBusy={markAllBusy}
      // Its own write, like each tick: a reason is one column on the series row, independent of
      // manual_status by design (prd/7-how-far-and-why.md §7 q6), so nothing here has to be
      // sequenced against the Dropped write that opened the sheet.
      //
      // The screen owns what a tap *means*, because it is the thing holding the current set:
      // `toggleDropReason` turns the tapped chip plus the live row into the set to store, and the
      // write is the whole array (plan 40, prd/26). Read off `series`, which is re-read after each
      // optimistic write, so two quick taps compose instead of the second overwriting the first.
      onToggleReason={(reason) =>
        runWrite(() => setSeriesDropReasons(series.id, toggleDropReason(series.dropReasons, reason)))
      }
    />
  );

  const removeConfirmDialog = (
    <Portal>
      {/* `dismissable={false}` only while the write is in flight: a backdrop press there would
          close the one thing showing that anything is happening, and the screen behind it is being
          held up by `removing` rather than by the cache. */}
      <Dialog
        visible={removeConfirmVisible}
        onDismiss={() => setRemoveConfirmVisible(false)}
        dismissable={!removing}
        style={dialogStyle}
      >
        <Dialog.Title>Remove from library?</Dialog.Title>
        <Dialog.Content>
          <Text variant="bodyMedium">
            &quot;{series.title}&quot; and everything you&apos;ve marked watched on it will be removed from your
            library. Your MyAnimeList account isn&apos;t touched, and you can add the show again from Discover.
          </Text>
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={() => setRemoveConfirmVisible(false)} disabled={removing}>
            Cancel
          </Button>
          <Button textColor={colors.red} onPress={() => void confirmRemove()} loading={removing} disabled={removing}>
            Remove
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );

  if (isWideWeb) {
    return (
      <WebShell>
      <DetailHeroCard
        coverUrl={series.coverUrl}
        title={series.title}
        // The *kind*, not `statusLabel` — on this register the figures moved into the hero's own
        // rollup line below (`figures`), and a pill reading "Watched 3/5 seasons" directly above a
        // line reading "4/5 seasons, 2/3 movies" states the same thing twice and, part-way through
        // a series with a gap in it, states it in two different numbers: the status label counts
        // the consecutive run from season 1, the rollup counts the plain tally. One figure, one
        // place. The phone register keeps `statusLabel` in its pill because its rollup sits ~300px
        // lower, beside the list it labels, where nothing reads the two as one sentence.
        statusText={statusKindLabel(series.status.kind)}
        statusColor={statusDotColor(series.status.kind)}
        genres={series.genres.join(' · ')}
        // What fills the hero's content slot — see DetailHeroCard's `figures` prop for why it is
        // the figures and not the synopsis. Both halves are drawn in white on the appearance-
        // invariant gradient: the hue is already carried by the pill's dot a line above, and
        // `blueAccent` (the Watched X/Y hue, which is the status the meter draws for most of the
        // time it draws at all) on a blue gradient would be a fill that cannot be seen.
        figures={
          // Nothing to show rather than an empty row: a series with no entries has no rollup, and a
          // "Watched (forgot details)" one has its counts deliberately suppressed (plan 28 step 3)
          // and may still have a meter to draw, so the gate is the union of the two halves.
          progressText.length > 0 || isPartWayThrough(progress) ? (
            <View style={styles.heroFigures}>
              {progressText.length > 0 && <Text style={styles.heroFiguresText}>{progressText}</Text>}
              <ProgressMeter
                halves={progress}
                color="#fff"
                trackColor="rgba(255,255,255,0.28)"
                style={styles.heroFiguresMeter}
              />
            </View>
          ) : undefined
        }
        // No `back` link above the card: the exit is the `close` button in the corner below,
        // same as the phone register (build_plan.md plan 11). The text link that used to sit here
        // was the only visible words on the screen, and they were the ones plan 17 reported as
        // wrong — removing them removes the lie rather than correcting it, and the destination is
        // now carried by the button's hover caption and its accessibilityLabel.
        // Every button says what it does on hover — on web only, since the caption rides
        // useHover and touch has no hover (see HeroActionButton; the parenthetical that used to
        // claim a long-press here was left over from the Paper Tooltip that was removed). They
        // are icon-only and one is destructive, so `accessibilityLabel` carries the same words on
        // both registers: the critique flagged unlabeled IconButtons, and the heart had no
        // accessibilityLabel at all, so it was unreadable to a screen reader as well as ambiguous
        // to everyone else.
        topRight={
          <View style={styles.heroActions}>
            {canLike && (
              <HeroActionButton
                icon={series.liked ? 'heart' : 'heart-outline'}
                // Red only when filled. The outline stays white so it reads as an available
                // action against the gradient rather than a permanently-on state.
                iconColor={series.liked ? colors.red : '#fff'}
                caption={series.liked ? 'Remove from liked' : 'Like to improve recommendations'}
                // State, not action, for this one alone: under a filled red heart "Liked" says
                // what is true, and the action is the obvious undo of it. The other two labels
                // are actions because nothing about their icons says what has happened.
                shortLabel={series.liked ? 'Liked' : 'Like'}
                accessibilityLabel={series.liked ? 'Remove from liked' : 'Mark as liked'}
                onPress={() => runWrite(() => setSeriesLiked(series.id, !series.liked))}
              />
            )}
            <HeroActionButton
              icon="trash-can-outline"
              iconColor="#fff"
              caption="Remove from library"
              shortLabel="Remove"
              accessibilityLabel="Remove from library"
              onPress={() => setRemoveConfirmVisible(true)}
            />
            {/* Last, so the exit is the corner itself — and so the destructive bin is no longer
                the button at the very edge. */}
            <HeroActionButton
              icon="close"
              iconColor="#fff"
              caption={back.label}
              shortLabel={back.shortLabel}
              accessibilityLabel={back.label}
              onPress={back.onPress}
            />
          </View>
        }
      >
        <View style={styles.webEntriesColumn}>
          {synopsisSection && <View style={styles.webSynopsisBlock}>{synopsisSection}</View>}
          {/* The label and the button only. The counts phrase and the meter that used to sit here
              are in the hero now (see `figures` above) — they are the screen's headline figure,
              and below the fold at y ~460 was the one place they could not act as one. The phone
              register still carries both here, where its hero has no room for them. */}
          <View style={styles.webSectionLabelRow}>
            <SectionLabel>Seasons &amp; movies</SectionLabel>
            <View style={styles.webSectionActions}>{markAllButton}</View>
          </View>
          {/* One bordered card per half, each under its own label — see entryGroups above for why
              this is two sections rather than the toggle the request worded. */}
          <View style={styles.webEntriesGroups}>
            {entryGroups.map((group) => (
              <View key={group.half}>
                {showGroupLabels && <SectionLabel style={styles.webGroupLabel}>{group.label}</SectionLabel>}
                <View style={styles.webEntriesList}>{group.items.map(renderEntry)}</View>
              </View>
            ))}
          </View>
        </View>
        <View style={styles.webStatusColumn}>
          <SectionLabel>Status</SectionLabel>
          <View style={styles.webStatusChipList}>
            {/* The same AppChip as the mobile row 500 lines above, in its `row` variant — which is
                the whole of build_plan.md 30a's through-line. This column used to be a `WebStatusChip`
                of its own whose `minHeight: 42` sat two style keys under a mobile sibling that had
                been checked and found correct, so the fix that lifted the phone never reached the
                monitor. One component, so there is no sibling left to miss. */}
            {EDITABLE_STATUS_CHOICES.map((choice) => (
              <AppChip
                key={choice}
                label={MANUAL_STATUS_CHIP_LABELS[choice]}
                selected={series.manualStatus === choice}
                onPress={() => onPickStatus(choice)}
                variant="row"
                hover
                accessibilityRole="radio"
                style={styles.webStatusChip}
                labelStyle={styles.webStatusChipText}
              />
            ))}
          </View>
          {/* Attribution is deliberately NOT repeated here. On the wide layout WebSidebar's footer
              already carries "Data from MyAnimeList" for the whole shell — which is exactly why
              discover.tsx and recommend.tsx guard theirs — so saying it again 400px to the right
              put the same sentence on screen twice. What is left is the half the sidebar does not
              say. The phone branch below keeps its own <MalAttribution />: it has no sidebar, and
              guardrail #4 is not satisfied by a line on a layout this device never renders. */}
          <Text style={styles.webStatusFootnote}>Watch marks stay in your account</Text>
        </View>
      </DetailHeroCard>
      <EntryImageDialog entry={imagePopupEntry} onDismiss={() => setImagePopupEntry(null)} />
      {removeConfirmDialog}
      {dropSheet}
      <Snackbar visible={message !== null} onDismiss={() => setMessage(null)} duration={4000} style={styles.webToast}>
        {message}
      </Snackbar>
      </WebShell>
    );
  }

  return (
    <View style={styles.container}>
      {/* The gradient banner draws its own exit — see app/_layout.tsx, which sets
          headerShown:false for this route so there's no native header underneath it. */}
      <StatusBar style="light" />
      {/* The gradient itself extends behind the status bar (an intentional edge-to-edge look),
          but the action buttons need to sit below it — paddingTop: insets.top pushes just the
          interactive content down without adding a visible seam in the gradient. */}
      <LinearGradient colors={[colors.heroGradientStart, colors.heroGradientEnd]} style={[styles.banner, { paddingTop: insets.top }]}>
        <View style={styles.bannerTopRow}>
          {/* Same trio as the wide-web hero above, same captions and same red fill — see there.
              The left of this row used to hold a bare arrow-left; it moved into this group so
              both registers exit from the same corner (build_plan.md plan 11). */}
          <View style={styles.heroActions}>
            {canLike && (
              <HeroActionButton
                icon={series.liked ? 'heart' : 'heart-outline'}
                iconColor={series.liked ? colors.red : 'rgba(255,255,255,0.85)'}
                caption={series.liked ? 'Remove from liked' : 'Like to improve recommendations'}
                shortLabel={series.liked ? 'Liked' : 'Like'}
                accessibilityLabel={series.liked ? 'Remove from liked' : 'Mark as liked'}
                onPress={() => runWrite(() => setSeriesLiked(series.id, !series.liked))}
              />
            )}
            <HeroActionButton
              icon="trash-can-outline"
              iconColor="rgba(255,255,255,0.85)"
              caption="Remove from library"
              shortLabel="Remove"
              accessibilityLabel="Remove from library"
              onPress={() => setRemoveConfirmVisible(true)}
            />
            <HeroActionButton
              icon="close"
              iconColor="rgba(255,255,255,0.85)"
              caption={back.label}
              shortLabel={back.shortLabel}
              accessibilityLabel={back.label}
              onPress={back.onPress}
            />
          </View>
        </View>
        <View style={styles.bannerContent}>
          <CoverImage url={series.coverUrl} width={104} height={148} placeholder="rgba(255,255,255,0.15)" />
          <View style={styles.bannerText}>
            <SeriesTitleText variant="headlineSmall" style={styles.bannerTitle} numberOfLines={3}>
              {series.title}
            </SeriesTitleText>
            <View style={styles.statusPill}>
              <View style={[styles.statusDot, { backgroundColor: statusDotColor(series.status.kind) }]} />
              <Text variant="labelLarge" style={styles.statusPillText}>
                {statusLabel(series.status)}
              </Text>
            </View>
            {series.genres.length > 0 && (
              <Text variant="bodyMedium" style={styles.genres}>
                {series.genres.join(' · ')}
              </Text>
            )}
          </View>
        </View>
      </LinearGradient>

      {/* The five choices need ~469px of a 360px screen, so the row scrolls and the active chip
          can start past the right edge — on a show set to "Track marks" (last in the row) the
          control that says what the screen is currently doing was simply off-screen, with the
          indicator hidden on top of that.
          Two fixes, deliberately not a third: scroll the active chip into view on mount, and show
          the scroll indicator (`persistentScrollbar` matches the Library's filter row, which
          solved the same problem with the same prop in app/(tabs)/index.tsx). **Not** reordering the choices
          to put the active one first — that re-opens what statusChipLabels.ts argues, moves a
          control the user has learned, and would change the wide register too, where all five
          render as a stacked column with nothing clipped and the order is a reading order. */}
      <ScrollView
        ref={statusChipScrollRef}
        horizontal
        showsHorizontalScrollIndicator
        persistentScrollbar
        style={styles.statusChipRow}
        contentContainerStyle={styles.statusChipRowContent}
      >
        {EDITABLE_STATUS_CHOICES.map((choice) => {
          const active = series.manualStatus === choice;
          return (
            <AppChip
              key={choice}
              label={MANUAL_STATUS_CHIP_LABELS[choice]}
              selected={active}
              onPress={() => onPickStatus(choice)}
              onLayout={active ? (e) => setActiveChipX(e.nativeEvent.layout.x) : undefined}
            />
          );
        })}
      </ScrollView>

      {synopsisSection && <View style={styles.synopsisRow}>{synopsisSection}</View>}

      {/* Gated on there being entries at all, not on there being *seasons*: the old
          `seasons > 0` gate meant a standalone movie's Detail screen got no header and no count,
          so the one thing it has to track was the one thing with no number attached to it. */}
      {series.entries.length > 0 && (
        <View style={styles.sectionHeader}>
          {/* The count moved off the label's baseline and under it when "Mark all" arrived: on a
              360px phone "SEASONS & MOVIES" and "3/5 seasons, 2/3 movies" already fill the row,
              so a third item on it would have squeezed one of the two into an ellipsis. Sitting
              directly above the meter it labels is where DESIGN.md's Progress Meter rules want
              the counts phrase anyway. */}
          <View style={styles.sectionLabelRow}>
            <SectionLabel>Seasons &amp; movies</SectionLabel>
            {markAllButton}
          </View>
          {progressText.length > 0 && (
            <Text variant="labelLarge" style={styles.sectionCount}>
              {progressText}
            </Text>
          )}
        </View>
      )}
      <ProgressMeter halves={progress} color={statusDotColor(series.status.kind)} style={styles.sectionMeter} />

      {/* A SectionList rather than the FlatList this was, so the two halves carry their own
          headings (see entryGroups above). Headers deliberately don't stick: the list is a handful
          of rows with no pagination, so a pinned "Movies" would only ever be covering a row. */}
      <SectionList
        style={styles.entryList}
        sections={entryGroups.map((group) => ({ half: group.half, label: group.label, data: group.items }))}
        keyExtractor={({ entry }) => String(entry.id)}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) =>
          showGroupLabels ? (
            <SectionLabel style={styles.groupLabel}>{section.label}</SectionLabel>
          ) : null
        }
        renderItem={({ item }) => renderEntry(item)}
      />
      <EntryImageDialog entry={imagePopupEntry} onDismiss={() => setImagePopupEntry(null)} />
      {removeConfirmDialog}
      {dropSheet}
      {/* This screen displays MAL data (cover art, episode counts, synopsis) and was the only one
          in the app carrying no attribution line — guardrail #4 asks for it wherever that data is
          shown, not just on the list screens. The wide-web branch above says the same thing in its
          status column footnote. */}
      <MalAttribution />
      <Snackbar visible={message !== null} onDismiss={() => setMessage(null)} duration={4000}>
        {message}
      </Snackbar>
    </View>
  );
}

/**
 * One season/movie, with each decision kept as its own control: **the row toggles watched**, the
 * ⓘ button opens the full-title/cover-art/summary popup, and the × button toggles "won't watch".
 * Three separate gestures rather than one that cycles through or conflates them.
 *
 * The row body used to open the popup and only the 24px box ticked the entry (build_plan.md plan
 * 15, asked for 2026-10-19: "check the box by clicking on the row of it instead of only on the
 * actual box"). That is a *reassignment* rather than an addition — the big target now belongs to
 * the action taken hundreds of times instead of the one taken occasionally — so the popup needed
 * somewhere to go, and it got its own icon (decided 2026-10-20, over a long-press, which is
 * invisible on a phone and on web: the same discoverability problem plan 11 hit with the hero's
 * hover captions).
 */
/**
 * A hero icon button that names itself on hover.
 *
 * Paper's own `Tooltip` was tried first and removed: it waits 1500ms before hiding, draws a 32px
 * near-black Material pill that belongs to a different design language than this gradient header,
 * and its press container sets `cursor: 'default'`, which silently removed the pointer cursor from
 * the two buttons it wrapped.
 *
 * This is small white text on the gradient instead. It is absolutely positioned so appearing and
 * disappearing never reflows the row, and `useHover` is a no-op off-web (touch has no hover). The
 * caption therefore cannot be the only place something important is said — `accessibilityLabel`
 * carries the same meaning and is what both platforms surface to a screen reader. The caption says
 * what the button is *for* rather than what it is ("Like to improve recommendations"), because
 * nothing else in the app mentions that liking a show changes what it suggests.
 *
 * **On touch there is a second, standing label** (plan 22f): the hover caption left a phone with
 * three unnamed white glyphs on a gradient, one of which deletes the show. The review's proposed
 * one-liner — render the same caption when `Platform.OS !== 'web'` — does not work: the captions
 * are absolute at `right: 0` of their own 40px wrapper and were written on the premise that only
 * one is ever visible, so all three at once overlap into one unreadable line. The standing label
 * is therefore a *different* string in normal flow: one word, under its own icon, sized by its own
 * slot. The long caption stays the web register's, where hover can afford the sentence.
 */
function HeroActionButton({
  icon,
  iconColor,
  caption,
  shortLabel,
  accessibilityLabel,
  onPress,
}: {
  icon: string;
  iconColor: string;
  caption: string;
  /** One word, shown permanently under the icon on touch — see the standing label below. */
  shortLabel: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const styles = useStyles();
  const [hovered, hoverHandlers] = useHover();
  return (
    <View style={styles.heroAction}>
      <IconButton
        icon={icon}
        iconColor={iconColor}
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        {...hoverHandlers}
      />
      {hovered && (
        <Text variant="labelSmall" style={styles.heroActionCaption} numberOfLines={1}>
          {caption}
        </Text>
      )}
      {Platform.OS !== 'web' && (
        <Text variant="labelSmall" style={styles.heroActionLabel} numberOfLines={1}>
          {shortLabel}
        </Text>
      )}
    </View>
  );
}

function EntryRow({
  entry,
  kindNumber,
  onOpenInfo,
  runWrite,
}: {
  entry: SeriesEntry;
  kindNumber: number;
  onOpenInfo: () => void;
  runWrite: (write: () => Promise<void>) => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  const watched = entry.watchState === 'WATCHED';
  const wontWatch = entry.watchState === 'WONT_WATCH';
  const toggleWatched = () => runWrite(() => setEntryWatchState(entry.id, watched ? 'UNWATCHED' : 'WATCHED'));
  const toggleWontWatch = () => runWrite(() => setEntryWatchState(entry.id, wontWatch ? 'UNWATCHED' : 'WONT_WATCH'));

  // "Season 2" / "Movie 1" rather than a generic "TV Season" — with a long show title truncated
  // to one line, that generic label was the only thing that could tell two same-named seasons
  // apart, and it couldn't.
  const kindLabel = entryKindLabel(entry.kind, kindNumber);
  // A season adds its episode count; a movie adds nothing. It used to add "doesn't count toward
  // X/Y", which stopped being true when the dual count landed — a film is its own half of the
  // rollup now (seriesStatus.ts's watchedMovies/totalMovies, and WATCHED needs both halves
  // resolved), so the row was flatly contradicting the counter above it. There's no runtime or
  // release year on a SeriesEntry to put there instead, so "Movie 1" alone is what's left, and it
  // is the part that was carrying the meaning anyway.
  // A zero count means "MAL did not say", not "this season has no episodes": MAL omits
  // num_episodes for a season that has not finished airing, and seriesGrouping.ts turns the
  // missing field into `?? 0`. Printing it gave "Season 3 · 0 episodes" beside a badge reading
  // Currently airing — two claims about the same row that cannot both hold. Nothing is the honest
  // rendering of an unknown, and the kind label alone is what the movie case already falls back to.
  const detail =
    entryHalf(entry.kind) === 'movies' || entry.episodeCount <= 0
      ? null
      : `${entry.episodeCount} episode${entry.episodeCount === 1 ? '' : 's'}`;
  const trailing = wontWatch ? "Won't watch" : detail;
  const subtitle = trailing === null ? kindLabel : `${kindLabel} · ${trailing}`;
  const airing = entry.airingStatus === 'AIRING';

  // The row is still a plain View with sibling controls, not one Pressable wrapping the others.
  // react-native-web turns accessibilityRole="button" into a real <button> (see
  // propsToAccessibilityComponent's roleComponents map), and Paper's IconButtons below render two
  // more — HTML forbids interactive content inside a button, so the nested version logged a
  // validateDOMNesting error on every Detail screen. Siblings are also what a screen reader and
  // the tab key want here: three independent actions, not one button hiding two.
  //
  // What *is* new is where the big target starts: the tick Pressable carries the row's own left
  // padding and vertical padding, so the gutter left of the checkbox toggles too, and the box
  // inside it is presentational (no onPress — see SquareCheckbox: two nested responders risk a
  // double toggle, and two checkbox roles announce the same entry twice). "checkbox" is not in
  // react-native-web's roleComponents map, so this one renders a div, which is also why the two
  // buttons have to stay outside it rather than ride along inside the row's press area.
  return (
    <View style={styles.entryRow}>
      <Pressable
        style={({ pressed }) => [styles.entryToggle, pressed && press]}
        onPress={toggleWatched}
      // `aria-checked`, not `accessibilityState={{ checked }}`, which this was until 2026-11-26:
        // `accessibilityState` is absent from react-native-web's forwarded-prop allowlist
        // (`modules/forwardedProps`, and `View`'s `pickProps` is a strict allowlist), so on web it is
        // dropped before it reaches the DOM and the checked state is announced nowhere. React Native
        // merges the `aria-*` props into `accessibilityState` with aria winning, so this one form is
        // read on both platforms and nothing is lost natively.
        //
        // **It is emitted unconditionally, including when false, and that is a MUST rather than a
        // preference.** `aria-checked` is *Required* (not merely *Supported*) on `checkbox` and
        // `radio`, which carries ARIA 1.2 §5.2.2's "MUST provide a non-empty value" — see
        // `docs/research/aria-state-attributes.md`, which is the authority for every ARIA claim in
        // this plan. A role="checkbox" with no checked state is invalid ARIA, not merely quiet.
        accessibilityRole="checkbox"
        aria-checked={watched}
        accessibilityLabel={airing ? `${entry.title}, ${subtitle}, currently airing` : `${entry.title}, ${subtitle}`}
      >
        <SquareCheckbox checked={watched} />
        <View style={styles.entryText}>
          <Text variant="bodyLarge" style={wontWatch ? styles.wontWatchTitle : styles.entryTitle} numberOfLines={1}>
            {entry.title}
          </Text>
          <Text variant="bodySmall" style={styles.entrySubtitle}>
            {subtitle}
          </Text>
          {/* Under the subtitle rather than at the end of the row, where it used to sit. It is
              information, not a control, and the row now ends with two 48px buttons — a fixed
              111px badge between them and a flexing title left that title ~49px on a 360px phone.
              In the text block it competes with nothing, and an airing row's title is now wider
              than it was before this change rather than narrower. The words stay: a bare green dot
              would make colour the only channel (see AiringBadge). */}
          {airing && (
            <View style={styles.entryBadgeRow}>
              <AiringBadge />
            </View>
          )}
        </View>
      </Pressable>
      <View style={styles.entryActions}>
        <IconButton
          icon="information-outline"
          iconColor={colors.textFaint}
          size={22}
          style={styles.iconButtonTarget}
          onPress={onOpenInfo}
          accessibilityLabel={`Cover art and summary for ${entry.title}`}
        />
        <IconButton
          icon={wontWatch ? 'close-circle' : 'close-circle-outline'}
          iconColor={wontWatch ? colors.red : colors.textFaint}
          size={22}
          // Paper sizes an IconButton's container from its icon, which at 22 lands well under the
          // 44pt/48dp minimum. The glyph stays 22; the tappable area doesn't.
          style={styles.iconButtonTarget}
          onPress={toggleWontWatch}
          accessibilityLabel={wontWatch ? `Un-skip ${entry.title}` : `Mark ${entry.title} as won't watch`}
        />
      </View>
    </View>
  );
}

/**
 * Arc-level version of EntryRow, used for the one entry that has arcs defined (see domain/arcs.ts
 * — currently only One Piece). Same header shape as EntryRow, with the ⓘ button for the popup,
 * followed by one watched row per arc — no won't-watch control here, an arc is either watched or
 * not. The header's own watched/won't-watch controls are dropped: this entry's watchState is
 * derived entirely from the arc checkboxes (see setArcWatched), not set directly, which is why
 * the header carries no tick target of its own while every arc row below it is one (plan 15).
 */
function ArcListRow({
  entry,
  arcs,
  kindNumber,
  onOpenInfo,
  runWrite,
}: {
  entry: SeriesEntry;
  arcs: Arc[];
  kindNumber: number;
  onOpenInfo: () => void;
  runWrite: (write: () => Promise<void>) => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  const watchedKeys = new Set(entry.watchedArcKeys ?? []);

  return (
    <View>
      {/* Same shape as EntryRow above, and for the same reason: sibling controls in a plain
          container. The header has nothing to tick — its state is the arcs' — so its text is a
          plain View now that the popup has moved to the ⓘ button, rather than a press target
          that would be the one row on this screen where tapping the text does something. */}
      <View style={styles.entryRow}>
        <View style={styles.entryToggle}>
          <View style={styles.entryText}>
            <Text variant="bodyLarge" style={styles.entryTitle} numberOfLines={1}>
              {entry.title}
            </Text>
            <Text variant="bodySmall" style={styles.entrySubtitle}>
              Season {kindNumber} · {watchedKeys.size} of {arcs.length} arcs
            </Text>
          </View>
        </View>
        <View style={styles.entryActions}>
          <IconButton
            icon="information-outline"
            iconColor={colors.textFaint}
            size={22}
            style={styles.iconButtonTarget}
            onPress={onOpenInfo}
            accessibilityLabel={`Cover art and summary for ${entry.title}`}
          />
        </View>
      </View>
      {arcs.map((arc) => {
        const watched = watchedKeys.has(arc.key);
        // The whole arc row is the target (plan 15), which it can be outright here: unlike an
        // entry row it holds no other control, so this is reconcile's and EntryPicker's single
        // Pressable shape rather than Detail's sibling one, with the box presentational inside it.
        return (
          <Pressable
            key={arc.key}
            style={({ pressed }) => [styles.entryRow, styles.arcRow, pressed && press]}
            onPress={() => runWrite(() => setArcWatched(entry.id, arc.key, !watched))}
            // `aria-checked`, for the same reason and on the same authority as the entry row
            // above: `accessibilityState` never reaches the DOM on web, and `aria-checked` is
            // *Required* on `checkbox`, so it is emitted whether or not the arc is ticked.
            accessibilityRole="checkbox"
            aria-checked={watched}
            accessibilityLabel={arc.title}
          >
            <SquareCheckbox checked={watched} />
            <View style={styles.entryText}>
              <Text variant="bodyMedium" style={styles.entryTitle}>
                {arc.title}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  banner: { paddingBottom: spacing.xl, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  // flex-end, not space-between: the row holds one group now that the exit joined the heart and
  // the bin, and space-between with a single child pushes it to the *left* — the opposite corner
  // from the one it is meant to live in.
  bannerTopRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  heroActions: { flexDirection: 'row', alignItems: 'center' },
  heroAction: { alignItems: 'center' },
  // Absolute so showing it never shifts the buttons beside it. `top` clears the 40px IconButton
  // container (36px icon box + its 6px margin, less a couple to sit close).
  //
  // `right: 0` rather than centred: these buttons sit at the right edge of the header, and a
  // caption long enough to be useful ("Like to improve recommendations") would run off the card,
  // which clips it — the card sets overflow: hidden. Anchored right, it grows inward over the
  // gradient instead. Only one is ever visible at a time, so the two cannot collide.
  heroActionCaption: {
    position: 'absolute',
    top: 40,
    right: 0,
    color: '#fff',
    opacity: 0.92,
    fontSize: 11,
  },
  // The touch register's standing label. In normal flow, not absolute: it is always there, so
  // there is no appearance to avoid reflowing, and being in flow is what gives each label its own
  // width and stops the three from overlapping the way the absolute caption would.
  //
  // Full white rather than the caption's 0.92: that opacity was chosen for a line that appears
  // under a cursor and is read once, and this one is permanent screen furniture at 11px on a
  // gradient, where the two or three points of contrast are worth more than the softness.
  // marginTop pulls it up into the IconButton's own 6px margin so the row grows by the text, not
  // by the text plus a gap.
  heroActionLabel: { marginTop: -6, color: '#fff', fontSize: 11 },
  bannerContent: { flexDirection: 'row', gap: spacing.lg, paddingHorizontal: spacing.lg },
  bannerText: { flex: 1, gap: spacing.sm, paddingTop: spacing.xs },
  bannerTitle: { color: '#fff' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusPillText: { color: '#fff', fontFamily: fontFamilies.bodyBold },
  genres: { color: colors.heroMutedText },
  // The guard is the row's whole content height. These chips are AppChips, so each one carries its
  // own floor; this number only stops the horizontal ScrollView from being squeezed to a sliver by
  // a tall sibling, and the content has no vertical padding to add to the chip.
  statusChipRow: { marginTop: spacing.lg, flexGrow: 0, flexShrink: 0, minHeight: minTouchTarget },
  entryList: { flex: 1 },
  statusChipRowContent: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  synopsisRow: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  synopsis: { color: colors.textMuted, lineHeight: 21 },
  // Bold for the same reason as AddSeriesDialog's — see there.
  synopsisToggle: { color: colors.primary, fontFamily: fontFamilies.bodyBold, marginTop: spacing.xs },
  sectionHeader: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  // centre-aligned, not baseline: the row now pairs text with a button, and a button has no text
  // baseline to align to — on web it would hang below the label by its own padding.
  sectionLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  sectionCount: { color: colors.textFaint, marginTop: spacing.xs },
  // Paper's outlined Button draws a square-ish 20px corner by default; the pill is what every
  // other button in the app uses (DESIGN.md, Buttons), and the negative right margin pulls its
  // own ripple padding back so the label lines up with the count and meter below it.
  markAllButton: { borderRadius: radii.pill, marginRight: -spacing.xs },
  // Sits under the whole header block rather than inside it, so the counts phrase and the meter
  // it labels stay adjacent (DESIGN.md's Progress Meter rules) without the meter stretching the
  // label row that now also carries a button.
  sectionMeter: { marginHorizontal: spacing.lg, marginBottom: spacing.sm },
  // The row's own padding moved into the two children below it (plan 15): the tick Pressable owns
  // the left and vertical padding so the gutter beside the checkbox is tappable, and the button
  // group owns the right. A row that kept its own padding would have an untappable frame around
  // the target the request was about.
  entryRow: { flexDirection: 'row', alignItems: 'center', minHeight: 60, borderBottomWidth: 1, borderBottomColor: colors.border },
  // alignSelf stretch, not the row's `center`: the press area has to be the full height of the
  // row, while its contents stay vertically centred inside it.
  entryToggle: { flex: 1, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingLeft: spacing.lg, paddingVertical: spacing.sm },
  entryActions: { flexDirection: 'row', alignItems: 'center', paddingRight: spacing.lg },
  iconButtonTarget: { width: 48, height: 48, margin: 0 },
  // Its own line under the subtitle, in a row so the badge sizes to its content instead of
  // stretching the width of the text block — see the comment at its call site.
  entryBadgeRow: { flexDirection: 'row', marginTop: 6 },
  // Supplies its own padding on both sides now that entryRow carries none, and the gap the row
  // used to hold — an arc row is a single Pressable, not a row of siblings.
  arcRow: { gap: spacing.md, paddingLeft: spacing.xl, paddingRight: spacing.lg, paddingVertical: spacing.sm },
  entryText: { flex: 1 },
  // The phone register's section heading, between the SEASONS & MOVIES header and the rows it
  // labels. Indented to the rows' own left padding so the two line up.
  groupLabel: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs },
  entryTitle: { color: colors.textPrimary },
  entrySubtitle: { color: colors.textFaint, marginTop: 2 },
  // Struck through rather than hidden — a skipped season still belongs in the list, it just
  // shouldn't read as something outstanding.
  wontWatchTitle: { textDecorationLine: 'line-through', color: colors.textFaint },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl, backgroundColor: colors.background },
  emptyText: { textAlign: 'center', color: colors.textPrimary },

  // --- Wide web ---
  webEntriesColumn: { flex: 1, minWidth: 0 },
  webSynopsisBlock: { marginBottom: 20 },
  webSectionLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md, marginBottom: 12 },
  webSectionActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  // The hero's rollup line. White and literal, like every other mark inside this gradient: the
  // header is appearance-invariant by design (see theme/colors.ts's heroGradientStart), so a themed
  // token here would be the one thing in it that changes register.
  heroFigures: { gap: 8, marginTop: 2 },
  heroFiguresText: { fontFamily: fontFamilies.bodySemiBold, fontSize: 13, color: '#fff' },
  // Capped: at the hero's full ~670px the 5px track reads as a rule across the card rather than as
  // a measure of something, and the phone register's meter is ~330px.
  heroFiguresMeter: { maxWidth: 420 },
  // One card per half, so the two halves read as two lists rather than one list with a label
  // dropped into the middle of it.
  webEntriesGroups: { gap: spacing.lg },
  webGroupLabel: { marginBottom: 6 },
  webEntriesList: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, overflow: 'hidden' },
  webStatusColumn: { width: 240, flexShrink: 0 },
  webStatusChipList: { gap: 7, marginTop: 12 },
  // Shape only — the fill, the border, the hover wash, the active foreground and the 48dp floor all
  // come from AppChip now. The two numbers kept are the ones this column chose for itself: a 16px
  // inset and a radius one under `md`, concentric inside the entries card beside it.
  webStatusChip: { paddingHorizontal: 16, borderRadius: radii.md - 1 },
  webStatusChipText: { fontSize: 13.5 },
  webStatusFootnote: { fontFamily: fontFamilies.bodyRegular, fontSize: 11, lineHeight: 17.6, color: colors.textFaint, marginTop: 20 },
  webToast: { alignSelf: 'center', borderRadius: radii.lg, backgroundColor: colors.primaryDark },
}));
