// The list of a series' seasons and films with a tick per row — "how far did you get", asked in
// one component rather than re-drawn per screen (prd/7-how-far-and-why.md §3). Used by the Add
// dialog's second step and by the Series Detail screen's drop sheet (src/components/DropSheet.tsx).
//
// **The whole row is the target, not the 24px box** (build_plan.md plan 15, built in rather than
// retrofitted): a single Pressable with a presentational SquareCheckbox inside it, copied from
// app/reconcile.tsx's EntryRow and deliberately *not* from the Series Detail screen's
// three-sibling shape. Detail's rows carry a Paper IconButton for "won't watch" inside them, and
// react-native-web turns both an accessibilityRole="button" Pressable and that IconButton into
// real <button> elements — nesting them logged a validateDOMNesting error on every Detail screen
// (see app/series/[id].tsx's own comment). This row has no control inside it, so reconcile's
// shape is available here and Detail's is not. It also makes the row one checkbox to a screen
// reader rather than two announcing the same entry.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { SectionLabel } from '@/components/SectionLabel';
import { SquareCheckbox } from '@/components/SquareCheckbox';
import { entryKindLabel, groupEntriesByKind } from '@/domain/series';
import { isTickableInPicker, isTickableOnAdd } from '@/domain/addChoice';
import { radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import type { EntryKind, WatchState } from '@/domain/types';

/**
 * The least an entry has to be for this list to draw it — satisfied structurally by both
 * `ReconcileEntry` (a prospective series, keyed by MAL id because it has no row id yet) and
 * `SeriesEntry` (a tracked one). That is what lets the Add dialog and the Detail drop sheet share
 * the component without either converting its entries into the other's shape first.
 */
export interface PickerEntry {
  malId: number;
  kind: EntryKind;
  title: string;
  watchState: WatchState;
}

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
}: {
  entries: PickerEntry[];
  watchedMalIds: ReadonlySet<number>;
  onToggle: (malId: number) => void;
  onMarkAll: () => void;
  /**
   * Set by a caller whose "Mark all" is a real network write (the drop sheet's), so a second tap
   * while the first is in flight cannot send a second whole batch. The Add dialog's ticks are its
   * own local state until Add is pressed, so it passes nothing.
   */
  markAllBusy?: boolean;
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
  // Counted off the entries this list draws a tickable row for, through the same predicate the row
  // itself uses (domain/addChoice.ts): "Mark all" can reach neither an arc-tracked entry nor one
  // already marked won't watch, so a number that included either would promise something the
  // button does not do. Stating the rule a second time here is exactly how it came to disagree
  // with the row — a skip counted as outstanding, and the button rendered enabled on a series with
  // nothing left to mark (26e).
  const outstanding = entries.filter((e) => isTickableInPicker(e) && !watchedMalIds.has(e.malId)).length;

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
              <PickerRow
                key={item.entry.malId}
                entry={item.entry}
                kindNumber={item.kindNumber}
                checked={watchedMalIds.has(item.entry.malId)}
                onPress={() => onToggle(item.entry.malId)}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * One season or film. Two kinds of entry are shown but not tickable, exactly as on the reconcile
 * surface, and both say why in the subtitle rather than rendering a box that does nothing:
 *
 *  - An entry already marked **won't watch**. The skip is a deliberate decision that already counts
 *    as resolved, and a plain tick would be lossy in one direction — tapping back would land on
 *    UNWATCHED rather than on the skip. Changing it belongs on the Detail screen.
 *  - An entry tracked by **story arc**. See isTickableOnAdd for why.
 */
function PickerRow({
  entry,
  kindNumber,
  checked,
  onPress,
}: {
  entry: PickerEntry;
  kindNumber: number;
  checked: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  // The two halves of isTickableInPicker, separately, because the row needs to know *which* one
  // applies: they draw a different icon and a different subtitle. The predicate is what keeps the
  // header's count and this rule the same rule.
  const wontWatch = entry.watchState === 'WONT_WATCH';
  const arcTracked = !isTickableOnAdd(entry);
  const kindLabel = entryKindLabel(entry.kind, kindNumber);
  const subtitle = wontWatch
    ? `${kindLabel} · Won't watch`
    : arcTracked
      ? `${kindLabel} · Tracked by story arc`
      : kindLabel;

  if (wontWatch || arcTracked) {
    return (
      <View style={styles.row}>
        <MaterialCommunityIcons
          name={wontWatch ? 'close-circle-outline' : 'format-list-bulleted'}
          size={22}
          color={colors.textFaint}
        />
        <View style={styles.rowText}>
          <Text variant="bodyMedium" style={styles.mutedText} numberOfLines={1}>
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
      style={({ pressed }) => [styles.row, pressed && press]}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={`${entry.title}, ${subtitle}`}
    >
      <SquareCheckbox checked={checked} />
      <View style={styles.rowText}>
        <Text variant="bodyMedium" numberOfLines={1}>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  markAllButton: { borderRadius: radii.pill },
  list: { marginTop: spacing.xs },
  groupLabel: { marginTop: spacing.sm },
  // 48 rather than reconcile's 52: this list sits inside a 460px-capped dialog, where four pixels
  // a row is most of a season on a six-season show. Still at Material's 48dp minimum target.
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 48, paddingVertical: spacing.xs },
  rowText: { flex: 1 },
  mutedText: { color: colors.textMuted },
}));
