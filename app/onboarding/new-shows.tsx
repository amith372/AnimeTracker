// New shows on MyAnimeList — the "Check for new shows" screen off the Library's three-dot menu.
// Finds what has been added to the user's MAL list since their last look, lets them tick any
// seasons they have already watched, and inserts the lot alongside the library they already have.
//
// Was `onboarding/reconcile.tsx`, and carried a second mode: the first-run import, which saved
// itself as a destructive full replace behind a confirmation dialog. prd/5-reconcile-at-scale.md
// §7 q1 took that mode away — the first import now saves what MAL says immediately and has no
// checklist at all (app/onboarding/import.tsx) — so what is left here is only ever additive, and
// the file is named for the one thing it still does. Nothing in it can delete a row.
//
// The RN equivalent of ReconcileScreen.kt + ReconcileViewModel.kt collapsed into one component:
// React has no ViewModel layer of its own, so this screen's useState plays that role directly,
// same pattern as the rest of this app (screens call repository functions/hooks, no separate
// state-holder class).
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Snackbar, Text } from 'react-native-paper';
import { addImportedSeries, markLastSync } from '@/repositories/AnimeRepository';
import { useRouter } from 'expo-router';
import { MAL_LINK_LOST_MESSAGE, isMalNotLinkedError, userFacingMessage } from '@/repositories/errorMessage';
import { runAdditiveSync } from '@/repositories/ImportRepository';
import { entriesToMarkWatched, groupEntriesByKind } from '@/domain/series';
import { isTickableOnAdd } from '@/domain/addChoice';
import { SectionLabel } from '@/components/SectionLabel';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import { statusLabel } from '@/domain/statusLabel';
import { CoverImage } from '@/components/CoverImage';
import { useBackDestination } from '@/hooks/useBackDestination';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { EntryRow } from '@/components/EntryRow';
import { GradientProgressBar } from '@/components/GradientProgressBar';
import { layout, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
import { UntrackedListNotice } from '@/components/UntrackedListNotice';
import type { UntrackedListEntry } from '@/domain/untrackedListEntries';

type ScreenState =
  | { kind: 'FETCHING_LIST' }
  | { kind: 'FETCHING_DETAILS'; completed: number; total: number }
  // `untracked`: the newly-added MAL rows this screen could not turn into anything (plan 54
  // step 3). Carried on READY beside the checklist rather than replacing it — the two are
  // independent, and a run can easily have both.
  | { kind: 'READY'; series: ReconcileSeries[]; untracked: UntrackedListEntry[] }
  | { kind: 'ERROR'; message: string }
  | { kind: 'SAVING' };

export default function NewShowsScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  const router = useRouter();
  const [state, setState] = useState<ScreenState>({ kind: 'FETCHING_LIST' });
  const [saveError, setSaveError] = useState<string | null>(null);
  // Both of this screen's exits, via the same hook (plan 26d). `onboarding/new-shows` is a
  // permanent top-level route, so on web it is linkable and refreshable: loaded cold it runs the
  // sync, finds nothing, and draws "You're up to date" over a Done button with nothing underneath
  // it to pop. The hook's null case replaces to '/' instead of doing nothing. Its label is not
  // used — neither of these buttons names a destination ("Done", and a silent return after a
  // save), so there is no wording to keep true.
  const back = useBackDestination();
  // Which shows have their season list open. The list is a scan-and-correct task, not a
  // tick-everything one: a real library runs to hundreds of shows, and rendering every season of
  // every one at once buried the show titles in a wall of rows. Collapsed by default, keyed by
  // rootMalId, and held here rather than inside SeriesGroup so a row that scrolls out of the
  // FlatList's window and back doesn't silently collapse again.
  const [expandedRoots, setExpandedRoots] = useState<Set<number>>(new Set());

  function toggleExpanded(rootMalId: number) {
    setExpandedRoots((current) => {
      const next = new Set(current);
      if (!next.delete(rootMalId)) next.add(rootMalId);
      return next;
    });
  }

  const startSync = useCallback(() => {
    setState({ kind: 'FETCHING_LIST' });
    runAdditiveSync((progress) => {
      switch (progress.kind) {
        case 'FETCHING_LIST':
          setState({ kind: 'FETCHING_LIST' });
          break;
        case 'FETCHING_DETAILS':
          setState({ kind: 'FETCHING_DETAILS', completed: progress.completed, total: progress.total });
          break;
        case 'READY':
          setState({ kind: 'READY', series: progress.series, untracked: progress.untracked });
          break;
        case 'FAILED':
          setState({ kind: 'ERROR', message: progress.message });
          break;
      }
    });
  }, []);

  // Guards against a double-mount firing the MAL list fetch twice on load — same pattern as app/auth.tsx
  // and app/oauth-complete.tsx. Real-world impact confirmed via the Supabase dashboard: two
  // mal-import invocations were booting in the same second, and the platform was dropping one of
  // them (EarlyDrop) rather than queuing it, which surfaced as a generic "mal-import failed" error
  // even though neither call was individually doing anything wrong. Doesn't guard the Retry
  // button's own onPress — that one should always be allowed to start a fresh attempt.
  const ranInitialFetch = useRef(false);
  useEffect(() => {
    if (ranInitialFetch.current) return;
    ranInitialFetch.current = true;
    startSync();
  }, [startSync]);

  function toggleEntry(seriesRootMalId: number, entryMalId: number) {
    setState((current) => {
      if (current.kind !== 'READY') return current;
      return {
        ...current,
        kind: 'READY',
        series: current.series.map((s) =>
          s.rootMalId !== seriesRootMalId
            ? s
            : {
                ...s,
                entries: s.entries.map((e) =>
                  e.malId !== entryMalId
                    ? e
                    : { ...e, watchState: e.watchState === 'WATCHED' ? 'UNWATCHED' : 'WATCHED' },
                ),
              },
        ),
      };
    });
  }

  /**
   * "Mark all" for one show — plan 14's fourth place, which plan 14 predicted and build_plan.md
   * 22d collected: this was the only tick surface in the app without one, and it is the surface a
   * returning user meets **every month**, so twelve newly-finished shows cost twelve expands and
   * every season ticked by hand.
   *
   * Local state, not `markAllEntriesWatched`. The repository function writes rows by `series.id`,
   * and nothing on this screen has one: these are prospective series that exist only in this
   * component until Add to library is pressed, exactly like the Add dialog's own Mark all (see
   * AddSeriesDialog). What *is* shared is the rule — `entriesToMarkWatched` is the one answer to
   * "what does all mean", so a `WONT_WATCH` entry is left alone here for the same reason it is
   * everywhere else, even though the additive sync cannot currently produce one (MAL has no such
   * status) and the question is therefore about the next mapping, not this one.
   *
   * Reaches exactly what the rows reach, which since prd/12-one-entry-row.md step 3 **excludes an
   * arc-tracked entry** — the rows here now draw one as non-tickable, exactly as the reconcile
   * queue and the EntryPicker already did. 22d had it the other way round and said why: these rows
   * could be ticked by hand, so a button stopping short of them was the worse inconsistency. q2 of
   * that PRD removed the premise rather than living with the split.
   *
   * **`entriesToMarkWatched` stays arc-agnostic and the filter lives here**, because the two
   * callers genuinely differ: reconcile's "Watched everything" goes through `markAllEntriesWatched`,
   * which fills the arc set server-side and so may mark such an entry properly. This screen holds
   * *prospective* rows with no `series.id` and no arc write available to it, so marking one here
   * would add a watched One Piece with an empty arc set — the failure gate line 29 looks for.
   */
  function markAllEntries(seriesRootMalId: number) {
    setState((current) => {
      if (current.kind !== 'READY') return current;
      return {
        ...current,
        kind: 'READY',
        series: current.series.map((s) => {
          if (s.rootMalId !== seriesRootMalId) return s;
          const toMark = new Set(
            entriesToMarkWatched(s.entries)
              .filter(isTickableOnAdd)
              .map((e) => e.malId),
          );
          return {
            ...s,
            entries: s.entries.map((e) => (toMark.has(e.malId) ? { ...e, watchState: 'WATCHED' } : e)),
          };
        }),
      };
    });
  }

  /**
   * Writes the ticked shows and leaves. Insert-only, and back to wherever the user came from — the
   * library they already had is still there, so there is nothing to redirect them to. markLastSync
   * deliberately does not touch initial_import_completed_at (see AnimeRepository).
   *
   * No confirmation step, and none needed: addImportedSeries only ever inserts whole new series
   * (see runAdditiveSync), so there is nothing here to undo. The dialog this screen used to show
   * guarded the first-run import's destructive full replace, which no longer exists.
   */
  async function confirm() {
    if (state.kind !== 'READY') return;
    const imported = state.series;
    // Kept across SAVING so a failure can put the screen back exactly as it was — the notice is
    // part of "exactly as it was", and it cannot be recomputed without re-running the whole sync.
    const untracked = state.untracked;
    setState({ kind: 'SAVING' });
    try {
      const { failed } = await addImportedSeries(imported);
      await markLastSync();
      if (failed > 0) {
        setState({ kind: 'READY', series: imported, untracked });
        setSaveError(`${failed} of ${imported.length} shows could not be added. Try again.`);
        return;
      }
      back.onPress();
    } catch (e) {
      // Without this the screen sat on "Saving..." forever with no way out, and the only copy of
      // the fetched list was this component's state. Going back to READY with the same list keeps
      // the user's ticks and makes Confirm retryable.
      setState({ kind: 'READY', series: imported, untracked });
      setSaveError(userFacingMessage(e, 'Could not add the new shows. Your ticks are still here — try again.'));
    }
  }

  if (state.kind === 'FETCHING_LIST') {
    return <StatusView message="Fetching your MyAnimeList..." />;
  }
  if (state.kind === 'FETCHING_DETAILS') {
    return (
      <StatusView
        message={`Fetching season/movie details (${state.completed}/${state.total})...`}
        progressFraction={state.total > 0 ? state.completed / state.total : undefined}
      />
    );
  }
  if (state.kind === 'SAVING') {
    return <StatusView message="Saving..." />;
  }
  if (state.kind === 'ERROR') {
    // **A dead MyAnimeList link is the one failure Retry cannot help with** — plan 52 step 5. This
    // screen's whole job is reading the user's MAL list, so `mal-import`'s 403 arrives here
    // whenever `mal_refresh_token_if_needed` has deleted the `mal_accounts` row (MAL's refresh
    // tokens last one month). It is recognised from the message rather than from an error object
    // because that is all `runAdditiveSync` reports — which is why `isMalNotLinkedError` takes
    // `unknown` and why it matches on containment: ImportRepository prefixes "Error while fetching
    // your list:" before the sentence gets here.
    //
    // Nothing refreshes the Library's link status from this screen, and nothing needs to: it is a
    // pushed route, and the Library re-reads that status on focus when the user comes back.
    const linkLost = isMalNotLinkedError(state.message);
    return (
      <View style={styles.center}>
        <Text variant="bodyLarge" style={styles.error}>
          {linkLost ? MAL_LINK_LOST_MESSAGE : state.message}
        </Text>
        {linkLost ? (
          <Button mode="contained" onPress={() => router.push('/onboarding/account')}>
            Link again
          </Button>
        ) : (
          <Button mode="contained" onPress={startSync}>
            Retry
          </Button>
        )}
      </View>
    );
  }

  // Finding nothing is the normal outcome of a repeat run, so it gets a real "nothing to do"
  // screen rather than an empty checklist above a Confirm button that would save nothing.
  if (state.series.length === 0) {
    return (
      <View style={styles.center}>
        <Text variant="bodyLarge">You&apos;re up to date</Text>
        {/* The second line is conditional, and that is the same rule the notice itself follows: a
            run that found three ONAs and grouped none of them has NOT found "no new shows", and
            saying so over a notice listing three of them would contradict it on the same screen. */}
        <Text variant="bodyMedium" style={styles.mutedText}>
          {state.untracked.length > 0
            ? 'Nothing new that this app can track.'
            : 'No new shows on your MyAnimeList.'}
        </Text>
        <UntrackedListNotice entries={state.untracked} />
        <Button mode="contained" onPress={back.onPress} buttonColor={colors.primary}>
          Done
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* The count, the list and the confirm button share one capped column, so a row's checkbox
          stays beside the title it belongs to instead of a monitor's width from it — a wrapper
          rather than a per-row treatment. */}
      <View style={styles.column}>
        <View style={styles.countRow}>
          <Text variant="bodyMedium" style={styles.mutedText}>
            {state.series.length} new {state.series.length === 1 ? 'show' : 'shows'} found
          </Text>
          <Text variant="bodySmall" style={styles.mutedText}>
            Tap a show to tick the seasons you&apos;ve watched
          </Text>
        </View>
        {/* Above the list, inside the capped column, and capped at five rows: this screen's job is
            the checklist the user came for, so the notice has to fit in the space over it rather
            than push it off the page. The import screen, where the notice IS the screen, passes no
            cap. */}
        <UntrackedListNotice entries={state.untracked} maxShown={5} style={styles.notice} />
        <FlatList
          data={state.series}
          keyExtractor={(s) => String(s.rootMalId)}
          renderItem={({ item }) => (
            <SeriesGroup
              series={item}
              expanded={expandedRoots.has(item.rootMalId)}
              onToggleExpanded={() => toggleExpanded(item.rootMalId)}
              onToggleEntry={toggleEntry}
              onMarkAll={() => markAllEntries(item.rootMalId)}
            />
          )}
        />
        <Button mode="contained" onPress={confirm} style={styles.confirmButton} buttonColor={colors.primary}>
          Add to library
        </Button>
      </View>
      <Snackbar visible={saveError !== null} onDismiss={() => setSaveError(null)} duration={6000}>
        {saveError}
      </Snackbar>
    </View>
  );
}

function StatusView({ message, progressFraction }: { message: string; progressFraction?: number }) {
  const styles = useStyles();
  return (
    <View style={styles.center}>
      {progressFraction !== undefined ? (
        <View style={styles.progressBarWrap}>
          <GradientProgressBar progress={progressFraction} />
        </View>
      ) : (
        <ActivityIndicator size="large" />
      )}
      <Text variant="bodyLarge">{message}</Text>
    </View>
  );
}

/** One show on the checklist: a tappable header that expands to reveal its seasons/movies. The
 * header doubles as the summary — its status line ("Watched 2/5 seasons") is what tells the user
 * whether a collapsed show still needs correcting, so the list stays scannable without opening
 * every row. */
function SeriesGroup({
  series,
  expanded,
  onToggleExpanded,
  onToggleEntry,
  onMarkAll,
}: {
  series: ReconcileSeries;
  expanded: boolean;
  onToggleExpanded: () => void;
  onToggleEntry: (seriesRootMalId: number, entryMalId: number) => void;
  onMarkAll: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  const status = deriveSeriesStatus(series.manualStatus, series.entries);
  const entryCount = series.entries.length;
  // Off the shared rule, so the number and the button agree about what "all" means: disabled only
  // when the press would do nothing at all, which is the same predicate EntryPicker's uses.
  // Counted through the same predicate the rows use, so the button cannot promise a mark it
  // will not make — the defect 26e was, one level down (see EntryPicker's own count).
  const outstanding = entriesToMarkWatched(series.entries).filter(isTickableOnAdd).length;
  return (
    <View style={styles.show}>
      <Pressable
        style={({ pressed }) => [styles.seriesHeader, pressed && press]}
        onPress={onToggleExpanded}
        accessibilityRole="button"
        // `aria-expanded`, not `accessibilityState={{ expanded }}`, which this was until
        // 2026-11-23: `accessibilityState` is absent from react-native-web's forwarded-prop
        // allowlist, so on web it was dropped before reaching the DOM and this header announced no
        // expanded/collapsed state at all. React Native merges `aria-*` into `accessibilityState`
        // natively, so this form is the only one both platforms read
        // (plan 68 q1 — its PRD was deleted 2026-11-26, both plans that cited it having landed;
        // the q numbers resolve with `git show bd24110:prd/54-the-twins-that-carry-no-label.md`, its final revision).
        aria-expanded={expanded}
        accessibilityLabel={series.title}
      >
        <CoverImage url={series.coverUrl} width={48} height={68} />
        <View style={styles.seriesHeaderText}>
          <SeriesTitleText variant="titleMedium">{series.title}</SeriesTitleText>
          <Text variant="bodyMedium" style={styles.mutedText}>
            {statusLabel(status)}
          </Text>
          <Text variant="bodySmall" style={styles.mutedText}>
            {entryCount} {entryCount === 1 ? 'season/movie' : 'seasons & movies'}
          </Text>
        </View>
        <MaterialCommunityIcons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={colors.textMuted}
        />
      </Pressable>
      {/* Deliberately outside the header Pressable and visible while the show is **collapsed**,
          which is the whole point of it: the pain 22d records is twelve expands, so a button that
          needed the row open first would not pay for itself. Outside because react-native-web
          turns an accessibilityRole="button" Pressable into a real <button> and Paper's Button is
          another — nesting them logs validateDOMNesting, the same constraint written down on the
          entry rows here and on the Detail screen's.
          Marks, never clears, like the other three: the rows stay live, so an over-reach is
          corrected by unticking rather than by a second control nobody would look for. No
          confirmation and no count reported back — the header's own status line ("Watched 5/5
          seasons") is above it and updates on the press, including while collapsed. */}
      <View style={styles.actions}>
        <Button
          mode="text"
          icon="check-all"
          compact
          disabled={outstanding === 0}
          onPress={onMarkAll}
          style={styles.markAllButton}
          accessibilityLabel={`Tick every season and movie of ${series.title}`}
        >
          Mark all
        </Button>
      </View>
      {/* Numbered *and grouped* by kind, the same way Detail and Preview do it, through the same
          shared helper (build_plan.md 22c). The numbering was already shared; the Seasons/Movies
          split was not, so a newly-found film sat between two seasons on the one screen a returning
          user meets every month. A heading only when both halves exist. */}
      {expanded &&
        groupEntriesByKind(series.entries).map((group, _i, groups) => (
          <View key={group.half}>
            {groups.length > 1 && <SectionLabel style={styles.groupLabel}>{group.label}</SectionLabel>}
            {group.items.map((item) => (
              <EntryRow
                key={item.entry.malId}
                entry={item.entry}
                kindNumber={item.kindNumber}
                checked={item.entry.watchState === 'WATCHED'}
                onPress={() => onToggleEntry(series.rootMalId, item.entry.malId)}
                density="comfortable"
              />
            ))}
          </View>
        ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  // flex: 1 as well as the cap, because the FlatList inside needs a bounded height to scroll in;
  // width:'100%' first, then maxWidth — see account.tsx's container for why that order matters.
  column: { flex: 1, width: '100%', maxWidth: layout.onboardingColumn, alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: colors.background },
  error: { textAlign: 'center' },
  progressBarWrap: { width: 200 },
  confirmButton: { margin: 16, borderRadius: radii.pill },
  mutedText: { color: colors.textMuted },
  countRow: { paddingHorizontal: 16, paddingVertical: 8, gap: 2 },
  // Passed INTO the notice rather than wrapped around it, so that on the common run where there is
  // nothing to report the margins go with it — see that component's `style` prop.
  notice: { marginHorizontal: 16, marginBottom: spacing.sm },
  // The divider moved from the header onto the card when "Mark all" landed (build_plan.md 22d),
  // the same shape app/reconcile.tsx already has: with the border on the header, the button sat
  // *below* the line and read as belonging to the next show rather than to this one.
  show: { borderBottomWidth: 1, borderBottomColor: colors.border },
  seriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
    gap: 12,
  },
  actions: { flexDirection: 'row', paddingHorizontal: 16, paddingBottom: spacing.xs },
  markAllButton: { borderRadius: radii.pill },
  seriesHeaderText: { flex: 1 },
  // At the entry rows' own 20px indent, not the series header's 16 — the heading labels the rows.
  groupLabel: { paddingHorizontal: 20, paddingTop: spacing.sm, paddingBottom: 2 },
}));
