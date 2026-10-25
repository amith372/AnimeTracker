// The list of a series' seasons and films with a tick per row — "how far did you get", asked in
// one component rather than re-drawn per screen (prd/7-how-far-and-why.md §3). Used by the Add
// dialog's second step and by the Series Detail screen's drop sheet (src/components/DropSheet.tsx).
//
// **The rows themselves are `src/components/EntryRow.tsx`**, shared with the reconcile queue as
// of prd/12-one-entry-row.md step 2. This file used to carry its own copy of that row — "copied
// from app/reconcile.tsx's EntryRow", by its own former admission — and the two had already come
// to ask the arc-tracked question through two different expressions. What is left here is the
// picker's own job: the two headed halves, the "Mark all" button, and the count that disables it.
//
// That count is the one thing the two callers do not share — see `marksArcs` below, and 29c for
// the show it was wrong on.
import { View } from 'react-native';
import { Button } from 'react-native-paper';
import { SectionLabel } from '@/components/SectionLabel';
import { EntryRow, type EntryRowEntry } from '@/components/EntryRow';
import { groupEntriesByKind } from '@/domain/series';
import { isMarkableWithArcWrite, isTickableInPicker } from '@/domain/addChoice';
import { radii, spacing } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';

/**
 * `watchedMalIds` is the ticked set rather than a flag on each entry, because the Add dialog's
 * ticks are a pending decision that exists nowhere in the data until Add is pressed. A caller
 * working on real rows passes the set its entries already imply.
 */
export function EntryPicker({
  entries,
  watchedMalIds,
  onToggle,
  onMarkAll,
  markAllBusy = false,
  marksArcs = false,
}: {
  entries: EntryRowEntry[];
  watchedMalIds: ReadonlySet<number>;
  onToggle: (malId: number) => void;
  onMarkAll: () => void;
  /**
   * Set by a caller whose "Mark all" is a real network write (the drop sheet's), so a second tap
   * while the first is in flight cannot send a second whole batch. The Add dialog's ticks are its
   * own local state until Add is pressed, so it passes nothing.
   */
  markAllBusy?: boolean;
  /**
   * Whether this caller's `onMarkAll` can fill an arc-tracked entry's `watched_arc_keys`. Only the
   * drop sheet's can — it goes to `markAllEntriesWatched`; the Add dialog's sets a local ticked set
   * and has no row to write, so it leaves this alone.
   *
   * **It changes the count that disables the button and nothing else.** The rows stay non-tickable
   * for such an entry on both surfaces, because a per-row tick writes `watch_state` alone. See
   * `isMarkableWithArcWrite` in domain/addChoice.ts for why that asymmetry is right.
   */
  marksArcs?: boolean;
}) {
  const styles = useStyles();
  // Seasons and films are two counts everywhere else in the app, so they are two groups here — a
  // picker that lumped them would be the one surface that disagrees, and a dropped show with an
  // unseen film would read as finished on the half nobody could see (§7 q3).
  //
  // Through the shared `groupEntriesByKind` rather than the two `filter` calls this re-implemented
  // (build_plan.md 22c): the split was the same, but the *heading* rule was not — this list
  // labelled "Seasons" on a seasons-only show where the Detail screen next door suppressed it,
  // which is the defect plan 13 fixed surviving one component over.
  const groups = groupEntriesByKind(entries);
  // Two headings earn their place; one does not label a list it excludes nothing from. The same
  // `groups.length > 1` comparison the Detail screen makes, for the same reason, and it works
  // because an empty half comes back as no group at all.
  const showGroupLabels = groups.length > 1;
  // Counted through a predicate from domain/addChoice.ts rather than a rule restated here, because
  // restating it is exactly how the count came to disagree with the row: a skip counted as
  // outstanding, and the button rendered enabled on a series with nothing left to mark (26e).
  //
  // **Which** predicate is the caller's to say. The two callers' "Mark all" genuinely reach
  // different sets — the drop sheet's fills an arc-tracked entry's keys and the Add dialog's
  // cannot — and counting with the Add dialog's rule on the drop sheet greyed the button out over
  // a press that would have worked (29c, the mirror of 26e). What does *not* move to the caller is
  // the `!watchedMalIds.has` half: that stays here so neither surface restates the arithmetic,
  // which is the whole reason this is a flag and not a number passed in.
  const isOutstanding = marksArcs ? isMarkableWithArcWrite : isTickableInPicker;
  const outstanding = entries.filter((e) => isOutstanding(e) && !watchedMalIds.has(e.malId)).length;

  return (
    <View>
      <View style={styles.header}>
        <SectionLabel>How far did you get?</SectionLabel>
        {/* Marks, never clears — the same one-way action as the Detail header's and reconcile's,
            and the rows below stay live, so an over-reach is corrected by unticking rather than by
            a second button nobody would find. Disabled only when it would do nothing at all. */}
        <Button
          mode="outlined"
          icon="check-all"
          compact
          disabled={markAllBusy || outstanding === 0}
          onPress={onMarkAll}
          style={styles.markAllButton}
          accessibilityLabel="Tick every season and movie"
        >
          Mark all
        </Button>
      </View>
      <View style={styles.list}>
        {groups.map((group) => (
          <View key={group.half}>
            {showGroupLabels && <SectionLabel style={styles.groupLabel}>{group.label}</SectionLabel>}
            {group.items.map((item) => (
              <EntryRow
                key={item.entry.malId}
                entry={item.entry}
                kindNumber={item.kindNumber}
                checked={watchedMalIds.has(item.entry.malId)}
                onPress={() => onToggle(item.entry.malId)}
                density="compact"
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  markAllButton: { borderRadius: radii.pill },
  list: { marginTop: spacing.xs },
  groupLabel: { marginTop: spacing.sm },
}));
