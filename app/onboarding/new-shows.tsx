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
import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Snackbar, Text } from 'react-native-paper';
import { addImportedSeries, markLastSync } from '@/repositories/AnimeRepository';
import { userFacingMessage } from '@/repositories/errorMessage';
import { runAdditiveSync } from '@/repositories/ImportRepository';
import { entryKindLabel, numberEntriesByKind } from '@/domain/series';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import { statusLabel } from '@/domain/statusLabel';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { SquareCheckbox } from '@/components/SquareCheckbox';
import { GradientProgressBar } from '@/components/GradientProgressBar';
import { layout, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import type { ReconcileEntry, ReconcileSeries } from '@/domain/reconcileSeries';

type ScreenState =
  | { kind: 'FETCHING_LIST' }
  | { kind: 'FETCHING_DETAILS'; completed: number; total: number }
  | { kind: 'READY'; series: ReconcileSeries[] }
  | { kind: 'ERROR'; message: string }
  | { kind: 'SAVING' };

export default function NewShowsScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  const [state, setState] = useState<ScreenState>({ kind: 'FETCHING_LIST' });
  const [saveError, setSaveError] = useState<string | null>(null);
  const router = useRouter();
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
          setState({ kind: 'READY', series: progress.series });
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
    setState({ kind: 'SAVING' });
    try {
      const { failed } = await addImportedSeries(imported);
      await markLastSync();
      if (failed > 0) {
        setState({ kind: 'READY', series: imported });
        setSaveError(`${failed} of ${imported.length} shows could not be added. Try again.`);
        return;
      }
      router.back();
    } catch (e) {
      // Without this the screen sat on "Saving..." forever with no way out, and the only copy of
      // the fetched list was this component's state. Going back to READY with the same list keeps
      // the user's ticks and makes Confirm retryable.
      setState({ kind: 'READY', series: imported });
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
    return (
      <View style={styles.center}>
        <Text variant="bodyLarge" style={styles.error}>
          {state.message}
        </Text>
        <Button mode="contained" onPress={startSync}>
          Retry
        </Button>
      </View>
    );
  }

  // Finding nothing is the normal outcome of a repeat run, so it gets a real "nothing to do"
  // screen rather than an empty checklist above a Confirm button that would save nothing.
  if (state.series.length === 0) {
    return (
      <View style={styles.center}>
        <Text variant="bodyLarge">You&apos;re up to date</Text>
        <Text variant="bodyMedium" style={styles.mutedText}>
          No new shows on your MyAnimeList.
        </Text>
        <Button mode="contained" onPress={() => router.back()} buttonColor={colors.primary}>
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
        <FlatList
          data={state.series}
          keyExtractor={(s) => String(s.rootMalId)}
          renderItem={({ item }) => (
            <SeriesGroup
              series={item}
              expanded={expandedRoots.has(item.rootMalId)}
              onToggleExpanded={() => toggleExpanded(item.rootMalId)}
              onToggleEntry={toggleEntry}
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
}: {
  series: ReconcileSeries;
  expanded: boolean;
  onToggleExpanded: () => void;
  onToggleEntry: (seriesRootMalId: number, entryMalId: number) => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const status = deriveSeriesStatus(series.manualStatus, series.entries);
  const entryCount = series.entries.length;
  return (
    <View>
      <Pressable
        style={styles.seriesHeader}
        onPress={onToggleExpanded}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={series.title}
      >
        <Image source={series.coverUrl ?? undefined} style={styles.cover} contentFit="cover" />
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
      {/* Numbered by kind, the same way Detail and Preview number theirs — numberEntriesByKind is
          documented as generic over any entry with a `kind` precisely so this screen can share it,
          and until now this was the one of the three that didn't. */}
      {expanded &&
        numberEntriesByKind(series.entries).map((item) => (
          <EntryRow
            key={item.entry.malId}
            entry={item.entry}
            kindNumber={item.kindNumber}
            onPress={() => onToggleEntry(series.rootMalId, item.entry.malId)}
          />
        ))}
    </View>
  );
}

/** One season or movie on the checklist. The whole row is the target, not just the 24px box and
 * the title string: this is the single most-repeated tap in the app (a years-old MAL list is
 * hundreds of expand-tick-collapse cycles), and the row has exactly one thing it can do, so there
 * is nothing to disambiguate by aiming. Unlike Detail's EntryRow — three sibling controls in a
 * plain View, for the DOM-nesting reason commented there — this one is a single Pressable with a
 * presentational SquareCheckbox inside it, which is also what makes it one checkbox to a screen
 * reader rather than two announcing the same entry. */
function EntryRow({ entry, kindNumber, onPress }: { entry: ReconcileEntry; kindNumber: number; onPress: () => void }) {
  const styles = useStyles();
  const checked = entry.watchState === 'WATCHED';
  return (
    <Pressable
      style={styles.entryRow}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={entry.title}
    >
      <SquareCheckbox checked={checked} />
      <View style={styles.entryText}>
        <Text variant="bodyLarge">{entry.title}</Text>
        <Text variant="bodySmall" style={styles.mutedText}>
          {entryKindLabel(entry.kind, kindNumber)}
        </Text>
      </View>
    </Pressable>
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
  seriesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  seriesHeaderText: { flex: 1 },
  cover: { width: 48, height: 68, borderRadius: radii.sm, backgroundColor: colors.border },
  entryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52, paddingHorizontal: 20, paddingVertical: spacing.xs },
  entryText: { flex: 1 },
}));
