// The reconcile review surface — the shows that still look like they were never fully marked, and
// the controls to settle each one.
//
// This is what makes the queue *drainable*, and it is the last piece of
// prd/5-reconcile-at-scale.md's option B (§3): the reconcile pass stopped being a 250-row
// onboarding gate that saved nothing and could not be abandoned, and became a permanent, resumable
// list over the real library. Everything here edits rows that are already in Postgres, so closing
// the app mid-pass loses nothing and re-fetches nothing — criteria 1 and 5 hold by construction
// rather than by any machinery on this screen.
//
// Three ways to settle a show, which is the whole screen:
//
//  - **"Watched everything"** — one write for every outstanding season and film
//    (markAllEntriesWatched), so finishing a 5-season show costs one action, not five (criterion 3).
//  - **Per-entry ticks** — for the genuinely half-watched show, where the answer is "seasons 1-3,
//    not 4". The show then reads correctly and stays in the queue, which is what the third control
//    is for.
//  - **"Looks right"** — dismissReconcileReview, the one thing that writes
//    `reconcile_reviewed_at`. Without it a show you really are 3/5 through would nag forever and
//    the banner's number could never reach zero (criterion 4).
//
// **A settled show does not vanish.** It moves to a "Settled just now" group at the bottom, with
// its checkboxes still live, which is what makes a mis-tap recoverable without an undo snackbar —
// the row is still there to correct. The counter above counts the *queue*, not what is on screen,
// so it falls as shows are settled even though the list only grows.
//
// Not under app/onboarding/: this screen lives in the app permanently (§5), is reached from the
// Library's banner rather than from a gate, and keeps its own width cap rather than the onboarding
// column — see layout.reviewColumn.
//
// One register, not two, and no WebShell. It is shaped exactly like onboarding/new-shows — a
// pushed, native-headered, capped column of rows with checkboxes — so the wide-web case is the
// same list in a wider gutter rather than a different layout, and the header's own back arrow is
// the way out. WebShell (the sidebar for routes outside (tabs)) exists for Series Detail, where
// the critique's point was that a screen you *browse from* must not lose the app's navigation;
// this is a task you finish and leave, and it is the one screen where a sidebar's three
// destinations are a way to abandon a pass halfway.
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ActivityIndicator, Button, Snackbar, Text } from 'react-native-paper';
import { CoverImage } from '@/components/CoverImage';
import { useBackDestination } from '@/hooks/useBackDestination';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { SectionLabel } from '@/components/SectionLabel';
import { AppSearchbar } from '@/components/AppSearchbar';
import { LoadFailure } from '@/components/LoadFailure';
import { ProgressMeter } from '@/components/ProgressMeter';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { SquareCheckbox } from '@/components/SquareCheckbox';
import {
  dismissReconcileReview,
  markAllEntriesWatched,
  refetchLibrary,
  setEntryWatchState,
  useLibrary,
} from '@/repositories/AnimeRepository';
import { userFacingMessage } from '@/repositories/errorMessage';
import { arcsForMalId } from '@/domain/arcs';
import { reconcileQueue } from '@/domain/reconcileQueue';
import { entryKindLabel, entryProgress, groupEntriesByKind, type Series, type SeriesEntry } from '@/domain/series';
import { statusLabel } from '@/domain/statusLabel';
import { statusDotColor } from '@/theme/statusColors';
import { layout, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

/**
 * One rendered item. A flat array of these rather than two FlatLists, so the whole screen scrolls
 * as one list and the 250-show case stays virtualized (§6) — a heading is just another row.
 */
type Row =
  | { kind: 'HEADING'; key: string; label: string }
  | { kind: 'SHOW'; key: string; series: Series; settled: boolean };

export default function ReconcileReviewScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  // The drained state's one exit, via the same hook Series Detail uses (plan 26d). `reconcile` is
  // a permanent top-level route, so on web it is linkable, bookmarkable and refreshable — and a
  // cold load has nothing underneath it to pop, which made a bare router.back() a button that did
  // nothing on every tap, on the one screen that offers no other way out by design. The hook's
  // null case replaces to '/' instead.
  //
  // Its `label` is taken for the accessibility label, which is what that string is for, while the
  // visible copy stays this screen's own: the only route that pushes here is the Library (its
  // banner and its wide-web row), so both wordings name the same place, and "your library" is the
  // deliberate copy of a primary button rather than an under-icon caption.
  const back = useBackDestination();
  const { series: library, isLoading, error } = useLibrary();
  const [searchQuery, setSearchQuery] = useState('');
  // Which shows have their season list open, by series id. Collapsed by default and held here
  // rather than inside the row, for the same reason the new-shows checklist does it: a row that
  // scrolls out of the FlatList's window and back must not silently collapse again.
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  // Shows acted on during *this* sitting. Not persisted and not meant to be: it exists only so a
  // show the user just settled stays on screen (see the header comment), and a fresh visit
  // correctly shows a clean queue.
  const [settledHere, setSettledHere] = useState<Set<string>>(new Set());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const { queue, remainingCount } = useMemo(() => reconcileQueue(library), [library]);

  const toggleExpanded = useCallback((seriesId: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (!next.delete(seriesId)) next.add(seriesId);
      return next;
    });
  }, []);

  // The shows settled in this sitting that have actually left the queue. A show the user ticked a
  // season on is still queued (it is still partial), so it stays in the list above rather than
  // being counted as done — "settled" means the queue no longer holds it, not "was touched".
  const settledShows = useMemo(() => {
    const queuedIds = new Set(queue.map((s) => s.id));
    return library.filter((s) => settledHere.has(s.id) && !queuedIds.has(s.id));
  }, [library, queue, settledHere]);

  // Search filters the data, not the rendered rows (§6), and it filters both groups: a show you
  // just settled is exactly the one you might search for to undo. The counter above is deliberately
  // not filtered — see reconcileQueue's remainingCount.
  const rows = useMemo<Row[]>(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = (s: Series) => !query || s.title.toLowerCase().includes(query);
    const built: Row[] = queue
      .filter(matches)
      .map((s) => ({ kind: 'SHOW' as const, key: s.id, series: s, settled: false }));
    const settled = settledShows.filter(matches);
    if (settled.length > 0) {
      built.push({ kind: 'HEADING', key: 'settled-heading', label: 'Settled just now' });
      built.push(...settled.map((s) => ({ kind: 'SHOW' as const, key: s.id, series: s, settled: true })));
    }
    return built;
  }, [queue, settledShows, searchQuery]);

  /**
   * Runs one of the two settling actions and reports it. Both go through here so a failure reads
   * the same way, and so that show's two buttons are disabled while its write is in flight: the
   * writes are optimistic (the row changes before the server answers), so without this a second
   * tap on "Watched everything" would send the same batch again.
   *
   * The per-entry tick deliberately does **not** use this — see onToggleEntry.
   */
  const runWrite = useCallback(async (seriesId: string, write: () => Promise<void>, fallback: string) => {
    setBusyId(seriesId);
    setSettledHere((current) => new Set(current).add(seriesId));
    try {
      await write();
    } catch (e) {
      setMessage(userFacingMessage(e, fallback));
    } finally {
      setBusyId(null);
    }
  }, []);

  const onMarkAllWatched = useCallback(
    (series: Series) =>
      runWrite(
        series.id,
        async () => {
          const marked = await markAllEntriesWatched(series.id);
          setMessage(
            marked === 0
              ? `Nothing left to mark on "${series.title}".`
              : `Marked ${marked} ${marked === 1 ? 'entry' : 'entries'} watched on "${series.title}".`,
          );
        },
        `Couldn't mark "${series.title}" watched. Nothing was changed.`,
      ),
    [runWrite],
  );

  const onDismiss = useCallback(
    (series: Series) =>
      runWrite(
        series.id,
        async () => {
          await dismissReconcileReview(series.id);
          setMessage(`"${series.title}" won't be asked about again.`);
        },
        `Couldn't dismiss "${series.title}". It's still in the list.`,
      ),
    [runWrite],
  );

  /**
   * One season or film ticked. Not routed through runWrite above, and not gated on a busy flag:
   * correcting a 5-season show is five taps in a row, and each is its own network round trip, so
   * disabling the rows between them would make the common case feel broken on exactly the
   * connection this feature exists for. A double tap here is only a toggle back, which is the
   * user's own doing rather than a duplicated batch.
   *
   * It still records the show as settled-here, so the tick that finally completes a show moves its
   * row down to the settled group instead of removing it from the screen.
   */
  const onToggleEntry = useCallback(async (series: Series, entry: SeriesEntry) => {
    setSettledHere((current) => new Set(current).add(series.id));
    try {
      await setEntryWatchState(entry.id, entry.watchState === 'WATCHED' ? 'UNWATCHED' : 'WATCHED');
    } catch (e) {
      setMessage(userFacingMessage(e, `Couldn't update "${entry.title}". Nothing was changed.`));
    }
  }, []);

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  // Before the empty state, not after it: a failed read leaves the library empty, which would
  // otherwise render as "Nothing looks unfinished" — telling the user their pass is done when the
  // network merely dropped. Same ordering the Library screen uses, for the same reason.
  if (error) {
    return (
      <View style={styles.container}>
        <LoadFailure
          message={userFacingMessage(error, "Couldn't load your library.")}
          onRetry={() => refetchLibrary()}
        />
      </View>
    );
  }
  // The drained state — and it has to be reachable, since a counter that can never hit zero is
  // criterion 4's whole point. Only shown when nothing was settled in this sitting either;
  // finishing the last show leaves the list on screen with its "Settled just now" group, which is
  // a better end to a pass than the screen emptying itself out from under the final tap.
  if (remainingCount === 0 && settledShows.length === 0) {
    return (
      <View style={styles.center}>
        <MaterialCommunityIcons name="check-circle-outline" size={44} color={colors.green} />
        <Text variant="titleMedium">Nothing looks unfinished</Text>
        <Text variant="bodyMedium" style={styles.centerBody}>
          Every show in your library reads the way you marked it. We&apos;ll ask again if a show
          starts looking half-marked.
        </Text>
        <Button
          mode="contained"
          buttonColor={colors.primary}
          onPress={back.onPress}
          accessibilityLabel={back.label}
        >
          Back to your library
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.column}>
        <View style={styles.intro}>
          {/* The queue's number, not the list's: it keeps counting the whole queue while a search
              narrows what is on screen, and it is the same figure the Library's banner shows (one
              predicate, see src/domain/reconcileQueue.ts). */}
          <Text variant="titleMedium">
            {remainingCount === 0
              ? 'All clear'
              : `${remainingCount} ${remainingCount === 1 ? 'show looks' : 'shows look'} unfinished`}
          </Text>
          <Text variant="bodyMedium" style={styles.mutedText}>
            {remainingCount === 0
              ? 'Nothing left to check. Anything you settled is below, if you want to change it.'
              : 'These are the shows where some seasons are ticked and some are not — usually an import that only ever marked season 1. Settle each one, or say it looks right.'}
          </Text>
        </View>
        <AppSearchbar
          placeholder="Search these shows"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onClearIconPress={() => setSearchQuery('')}
          style={styles.searchbar}
        />
        <FlatList
          data={rows}
          keyExtractor={(row) => row.key}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) =>
            item.kind === 'HEADING' ? (
              <SectionLabel style={styles.heading}>{item.label}</SectionLabel>
            ) : (
              <QueuedShow
                series={item.series}
                settled={item.settled}
                busy={busyId === item.series.id}
                expanded={expanded.has(item.series.id)}
                onToggleExpanded={() => toggleExpanded(item.series.id)}
                onMarkAllWatched={() => onMarkAllWatched(item.series)}
                onDismiss={() => onDismiss(item.series)}
                onToggleEntry={(entry) => onToggleEntry(item.series, entry)}
              />
            )
          }
          // A search that matches nothing is not a dead end — the shows are there and the query is
          // hiding them — so it gets the one control that undoes that, and nothing else. Same
          // split the Library's empty state makes.
          ListEmptyComponent={
            <View style={styles.center}>
              <Text variant="bodyLarge">No shows match your search</Text>
              <Button mode="text" textColor={colors.primary} onPress={() => setSearchQuery('')}>
                Clear search
              </Button>
            </View>
          }
          // The 250-show case this feature was written for: only rows near the viewport mount an
          // Image, rather than every cover loading on first paint.
          removeClippedSubviews
          initialNumToRender={8}
        />
      </View>
      <Snackbar visible={message !== null} onDismiss={() => setMessage(null)} duration={4000}>
        {message}
      </Snackbar>
    </View>
  );
}

/**
 * One show in the review list: a header that expands to its seasons and films, over the two
 * actions that settle it.
 *
 * The header doubles as the summary — its status line and drawn meter are what tell the user
 * whether a collapsed show still needs correcting, so a pass stays scannable without opening every
 * row. The actions sit outside the expansion deliberately: "watched everything" and "looks right"
 * are answerable from the summary alone, and hiding them behind a chevron would make the common
 * case two taps instead of one.
 */
function QueuedShow({
  series,
  settled,
  busy,
  expanded,
  onToggleExpanded,
  onMarkAllWatched,
  onDismiss,
  onToggleEntry,
}: {
  series: Series;
  /** Already out of the queue, settled during this sitting — see the file header. */
  settled: boolean;
  busy: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
  onMarkAllWatched: () => void;
  onDismiss: () => void;
  onToggleEntry: (entry: SeriesEntry) => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  const dismissed = series.reconcileReviewedAtEpochMillis !== null;
  return (
    <View style={styles.show}>
      <Pressable
        style={({ pressed }) => [styles.showHeader, pressed && press]}
        onPress={onToggleExpanded}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${series.title}, ${statusLabel(series.status)}`}
        accessibilityHint="Shows the seasons and films you can tick"
      >
        <CoverImage url={series.coverUrl} width={48} height={68} />
        <View style={styles.showHeaderText}>
          <SeriesTitleText variant="titleMedium" numberOfLines={2}>
            {series.title}
          </SeriesTitleText>
          {/* The status line, and for a settled row the green tick that says so. Settled rows are
              marked by this plus the heading above them rather than by being dimmed: an opacity on
              the row would take its already-muted status text under the contrast ratio
              __tests__/themeContrast.test.ts holds the rest of the app to, to say something the
              heading has already said. */}
          <View style={styles.statusLine}>
            {settled && <MaterialCommunityIcons name="check-circle" size={14} color={colors.green} />}
            <Text variant="bodySmall" style={styles.mutedText}>
              {/* Settled-and-dismissed is the one state the status line cannot say on its own: the
                  show still reads "Watched 3/5", which is exactly the point — it was correct all
                  along. So the dismissal is named rather than inferred. */}
              {settled && dismissed ? `Looks right · ${statusLabel(series.status)}` : statusLabel(series.status)}
            </Text>
          </View>
          {/* The same rollup the Library rows and the Detail counter draw, in the same hue as this
              status — prd/6-draw-the-rollup.md. This is the screen where "how far along does this
              read" is the actual question, so the picture belongs here more than anywhere. */}
          <ProgressMeter
            halves={entryProgress(series.entries)}
            color={statusDotColor(series.status.kind)}
            style={styles.meter}
          />
        </View>
        <MaterialCommunityIcons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={colors.textMuted}
        />
      </Pressable>
      <View style={styles.actions}>
        <Button
          mode="outlined"
          icon="check-all"
          compact
          disabled={busy}
          onPress={onMarkAllWatched}
          textColor={colors.green}
          style={styles.actionButton}
        >
          Watched everything
        </Button>
        {/* Offered even on a settled row, and it is not a no-op there: a show settled by marking
            everything watched has left the queue on its status alone, so it has no
            `reconcile_reviewed_at` yet — unticking a season would put it straight back. Hidden
            only once the column really is stamped, since nothing clears it (see
            dismissReconcileReview) and a second dismissal would write the same thing again. */}
        {!dismissed && (
          <Button mode="text" icon="check" compact disabled={busy} onPress={onDismiss} style={styles.actionButton}>
            Looks right
          </Button>
        )}
        {busy && <ActivityIndicator size={16} style={styles.actionSpinner} />}
      </View>
      {/* The two headed halves, through the shared `groupEntriesByKind` (build_plan.md 22c). This
          list was flat, so a film sat between two seasons on the one screen whose whole job is
          "how far did you get" - and the question is asked twice over, once per half. A heading
          only when there are two of them, the same comparison the Detail screen makes. */}
      {expanded &&
        groupEntriesByKind(series.entries).map((group, _i, groups) => (
          <View key={group.half}>
            {groups.length > 1 && <SectionLabel style={styles.groupLabel}>{group.label}</SectionLabel>}
            {group.items.map((item) => (
              <EntryRow
                key={item.entry.id}
                entry={item.entry}
                kindNumber={item.kindNumber}
                onPress={() => onToggleEntry(item.entry)}
              />
            ))}
          </View>
        ))}
    </View>
  );
}

/**
 * One season or film, tickable. The whole row is the target rather than the 24px box — this is the
 * app's single most-repeated tap (step 0 of the same PRD made the same change on the checklist
 * screen), and the row has exactly one thing it can do, so there is nothing to disambiguate by
 * aiming. A single Pressable with a presentational SquareCheckbox inside it, which is also what
 * makes it one checkbox to a screen reader rather than two announcing the same entry.
 *
 * **Two kinds of entry are shown but not tickable here**, and both are deliberate:
 *
 *  - A `WONT_WATCH` entry. A skip already counts as resolved, so it is not what makes this show
 *    look unfinished, and a plain tick would be lossy in one direction — tapping back would land
 *    on `UNWATCHED`, not on the skip the user set by hand. Changing a skip belongs on the Detail
 *    screen, which has the dedicated control for it.
 *  - An entry tracked by story arc (One Piece — see domain/arcs.ts). Its watch state is *derived*
 *    from its arc checkboxes, so writing it directly here would be overwritten by the next arc
 *    tick. Detail drops the plain checkbox on those rows for the same reason; "Watched everything"
 *    above handles them properly, by filling the arc set too.
 *
 * Both say why in the subtitle rather than rendering a box that does nothing when tapped.
 */
function EntryRow({
  entry,
  kindNumber,
  onPress,
}: {
  entry: SeriesEntry;
  kindNumber: number;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const entryPress = usePressFeedback('row');
  const watched = entry.watchState === 'WATCHED';
  const wontWatch = entry.watchState === 'WONT_WATCH';
  const arcTracked = arcsForMalId(entry.malId) !== undefined;
  const kindLabel = entryKindLabel(entry.kind, kindNumber);
  const subtitle = wontWatch
    ? `${kindLabel} · Won't watch`
    : arcTracked
      ? `${kindLabel} · Tracked by story arc`
      : kindLabel;

  if (wontWatch || arcTracked) {
    return (
      <View style={styles.entryRow}>
        <MaterialCommunityIcons
          name={wontWatch ? 'close-circle-outline' : 'format-list-bulleted'}
          size={22}
          color={colors.textFaint}
        />
        <View style={styles.entryText}>
          <Text variant="bodyLarge" style={styles.mutedText} numberOfLines={1}>
            {entry.title}
          </Text>
          <Text variant="bodySmall" style={styles.mutedText}>
            {subtitle}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.entryRow, pressed && entryPress]}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: watched }}
      accessibilityLabel={`${entry.title}, ${subtitle}`}
    >
      <SquareCheckbox checked={watched} />
      <View style={styles.entryText}>
        <Text variant="bodyLarge" numberOfLines={1}>
          {entry.title}
        </Text>
        <Text variant="bodySmall" style={styles.mutedText}>
          {subtitle}
        </Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  // flex: 1 as well as the cap, because the FlatList inside needs a bounded height to scroll in;
  // width:'100%' before maxWidth, which is the order react-native-web needs to honour both.
  column: { flex: 1, width: '100%', maxWidth: layout.reviewColumn, alignSelf: 'center' },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  centerBody: { textAlign: 'center', color: colors.textMuted, maxWidth: 360 },
  intro: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.xs },
  searchbar: { marginHorizontal: spacing.lg, marginVertical: spacing.md },
  listContent: { paddingBottom: spacing.xl },
  heading: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  show: { borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: spacing.sm },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  showHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  showHeaderText: { flex: 1, gap: 2 },
  meter: { marginTop: spacing.xs },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  actionButton: { borderRadius: radii.pill },
  actionSpinner: { marginLeft: spacing.xs },
  // Aligned with entryRow's own paddingHorizontal below, not with the show header's: the heading
  // labels the rows, so it sits at their indent rather than at the card's.
  groupLabel: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: 2 },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 52,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xs,
  },
  entryText: { flex: 1 },
  mutedText: { color: colors.textMuted },
}));
