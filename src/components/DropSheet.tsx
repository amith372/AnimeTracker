// The sheet that follows the Series Detail screen's **Dropped** chip — "how far did you get?",
// asked at the moment the user says they stopped (prd/7-how-far-and-why.md §8 step 3,
// build_plan.md plan 10). It replaces a five-navigation round trip: leave the screen, open the
// Library, find the show, open Detail, tick.
//
// **Write first, then ask** (PRD §3, §7 q2). The chip has already written `DROPPED` by the time
// this opens, and every tick in here is a real write of its own — so dismissing is not a cancel,
// because there is nothing pending to lose. That asymmetry with the Add dialog (which asks, then
// writes once on Add) is deliberate: a dialog that could swallow a status change the user had
// already made would be a regression on a control that works today.
//
// It therefore holds no state at all. The ticks are read off the live library through `series`,
// which re-renders on each optimistic write, so this is a view of the real rows rather than a
// second copy of them that could disagree with the list underneath. The reason chips step 5 added
// work the same way, off `series.dropReasons`.
//
// **Two questions, independently present** (step 5): how far you got needs more than one entry to
// be worth asking, where why you stopped is a sentence about the whole show and so is asked of a
// standalone movie exactly as of a six-season series. That is why the picker is gated and the
// chips are not — see needsSecondStep, which is also what decides this sheet opens at all.
import { ScrollView, View } from 'react-native';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { EntryPicker } from '@/components/EntryPicker';
import { DropReasonChips } from '@/components/DropReasonChips';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { needsEntryPicker } from '@/domain/addChoice';
import type { DropReason } from '@/domain/dropReason';
import { spacing } from '@/theme/colors';
import { dialogStyle } from '@/theme/dialog';
import { makeStyles } from '@/theme/useTheme';
import { statusDotColor } from '@/theme/statusColors';
import { MANUAL_STATUS_CHIP_LABELS } from '@/theme/statusChipLabels';
import type { Series, SeriesEntry } from '@/domain/series';

export function DropSheet({
  visible,
  series,
  onDismiss,
  onToggleEntry,
  onMarkAll,
  markAllBusy,
  onToggleReason,
}: {
  visible: boolean;
  series: Series;
  onDismiss: () => void;
  /** Flips one entry between watched and unwatched. The caller owns the write, since it also owns
   * the screen's rollback and its Snackbar — see app/series/[id].tsx's runWrite. */
  onToggleEntry: (entry: SeriesEntry) => void;
  onMarkAll: () => void;
  markAllBusy: boolean;
  /** Sets or clears the reason. Its own write, for the same reason each tick is: the sheet holds
   * nothing pending, so there is nothing for a dismiss to lose. */
  /** Which reason chip was tapped. The screen applies `toggleDropReason` and writes the set. */
  onToggleReason: (reason: DropReason) => void;
}) {
  const styles = useStyles();
  // The Add dialog's own rule, reused rather than restated, exactly as app/series/[id].tsx does
  // for whether to open this sheet at all. The literal 'DROPPED' is honest: this sheet exists for
  // no other status.
  const picking = needsEntryPicker('DROPPED', series.entries);
  // The ticked set is derived from the rows rather than held locally — see the header comment.
  // `WONT_WATCH` is deliberately absent: the picker draws a skip as its own non-tickable row, and
  // ticking one would be lossy in one direction, since tapping back would land on `UNWATCHED`
  // rather than back on the skip. Changing a skip stays on the entry list underneath.
  const watchedMalIds = new Set(
    series.entries.filter((e) => e.watchState === 'WATCHED').map((e) => e.malId),
  );

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss} style={dialogStyle}>
        <Dialog.Title>
          <SeriesTitleText variant="titleLarge">{series.title}</SeriesTitleText>
        </Dialog.Title>
        <Dialog.ScrollArea style={styles.scrollArea}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* The Status Dot paired with its label, which DESIGN.md asks of any surface showing a
                show's status — not a second Dropped chip, and not a new indicator. */}
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: statusDotColor('DROPPED') }]} />
              <Text variant="labelLarge" style={styles.statusLabel}>
                {MANUAL_STATUS_CHIP_LABELS.DROPPED}
              </Text>
            </View>
            {/* See noteText below for what this says and why it changes. */}
            <Text variant="bodySmall" style={[styles.note, !picking && styles.noteOnly]}>
              {noteText(picking)}
            </Text>
            {picking && (
              <EntryPicker
                entries={series.entries}
                watchedMalIds={watchedMalIds}
                onToggle={(malId) => {
                  const entry = series.entries.find((e) => e.malId === malId);
                  if (entry) onToggleEntry(entry);
                }}
                onMarkAll={onMarkAll}
                markAllBusy={markAllBusy}
                // This sheet's "Mark all" is app/series/[id].tsx's, which goes to
                // markAllEntriesWatched and fills an arc-tracked entry's watched_arc_keys — so it
                // reaches one row more than the Add dialog's does, and the count that disables it
                // has to know (29c). Without this, dropping One Piece — whose only unresolved
                // entry *is* its arc-tracked season — greyed the button out over a press that
                // would have worked. The rows above stay non-tickable for that entry either way:
                // onToggleEntry writes watch_state alone, and the arc checkboxes on the screen
                // underneath are its hand path.
                marksArcs
              />
            )}
            {/* Read off the live row, like the ticks above — so a reason set here survives a
                relaunch by being the row rather than by being remembered. */}
            <DropReasonChips selected={series.dropReasons} onToggle={onToggleReason} />
          </ScrollView>
        </Dialog.ScrollArea>
        {/* Pinned below the scrolling area for the same reason the Add dialog's buttons are: a
            12-season picker would otherwise push the way out 300px down a list the user has
            already finished with. One button, because there is nothing to cancel. */}
        <Dialog.Actions>
          <Button mode="contained" onPress={onDismiss}>
            Done
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

/**
 * Both halves of what plan 10 says this dialog has to state out loud. The status is already saved,
 * so closing loses nothing; and the ticks are inert as far as the status goes, because a manual
 * status wins over derivation everywhere. Without that second sentence, ticking three seasons and
 * watching the pill stay "Dropped" reads as a bug rather than as the design.
 *
 * It is dropped along with the picker on a one-entry series rather than kept as a standing
 * reassurance: there is nothing to tick there, so it would answer a question the screen never
 * raised. A plain function rather than two strings interpolated in the JSX, because a line break
 * between text and an expression inside a `<Text>` is not a space and the sentence would have run
 * together on exactly one of the two paths.
 */
function noteText(showingPicker: boolean): string {
  const saved = 'Already saved — closing this keeps it.';
  if (!showingPicker) return saved;
  return `${saved} Tick what you watched to record how far you got; it won't move the status off Dropped.`;
}

const useStyles = makeStyles((colors) => ({
  // The same cap as the Add dialog's step 2, and for the same reason — see dialogStyle and that
  // dialog's own note on keeping its action button reachable on a short phone.
  scrollArea: { maxHeight: 460, paddingHorizontal: spacing.lg },
  scrollContent: { paddingVertical: spacing.sm },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusLabel: { color: colors.textPrimary },
  note: { color: colors.textMuted, lineHeight: 19, marginTop: spacing.xs, marginBottom: spacing.md },
  // With no picker between the note and the chips, the two components' own margins stack into a
  // 24px gap — React Native does not collapse them — which reads as a missing section rather than
  // as breathing room. The chips' own marginTop is the whole spacing in that layout.
  noteOnly: { marginBottom: 0 },
}));
