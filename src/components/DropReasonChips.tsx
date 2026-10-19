// "Why did you stop?" — the six fixed drop-reason codes as a wrapping chip row
// (prd/7-how-far-and-why.md §8 step 5, build_plan.md plan 16). One component rather than two,
// because the two surfaces that ask are the drop sheet on the Series Detail screen and the Add
// dialog's Dropped path, and a user who answered the question in one place should recognise it in
// the other — same wording, same order, same chips.
//
// **Fixed codes, never a text box** (§4): a reason is bound for the taste profile, which is a
// third-party model call, so an enum is what keeps the payload bounded and free of personal
// detail. src/domain/dropReason.ts owns the set and its labels, and the Postgres `check`
// constraint owns what the column will accept — a test holds those two together.
//
// **Stateless, like EntryPicker and for the same reason.** The selected code is whatever the
// caller says it is: on Detail that is the live `series.dropReason` re-read after each optimistic
// write, so the chips are a view of the real row; in the Add dialog it is the dialog's own pending
// state, since nothing exists to write to until Add is pressed.
import { View } from 'react-native';
import { Chip, Text } from 'react-native-paper';
import { DROP_REASONS, DROP_REASON_LABELS, type DropReason } from '@/domain/dropReason';
import { spacing } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';
import { fontFamilies } from '@/theme/fonts';

export function DropReasonChips({
  selected,
  onSelect,
}: {
  selected: DropReason | null;
  /**
   * Null means "clear it" — what re-tapping the chosen chip sends. A six-way choice with no way
   * back out would make one mis-tap permanent, and there is nowhere else in the app to undo it.
   */
  onSelect: (reason: DropReason | null) => void;
}) {
  const styles = useStyles();

  return (
    <View style={styles.section}>
      {/* Same register as the picker's own header, so the two questions read as a pair rather
          than as one screen and one afterthought. */}
      <Text variant="labelLarge" style={styles.header}>
        WHY DID YOU STOP?
      </Text>
      {/* Said out loud because neither part of it is visible otherwise: nothing requires an answer
          (Done is enabled regardless, and "I bailed in the first episode with no opinion" is a
          real state — §6), and re-tapping as the undo is a convention a user has no reason to
          guess at on a row of six. */}
      <Text variant="bodySmall" style={styles.hint}>
        Optional. Tap the chosen one again to clear it.
      </Text>
      {/* Wraps rather than scrolling sideways, unlike the status chip row this sits under: that
          row is five short words in a fixed order you can learn, where these are six phrases up
          to 26 characters, and a horizontal scroll would hide half the options behind a gesture
          nothing announces. Wrapping costs a line or two of dialog height and shows all six. */}
      <View style={styles.chipRow}>
        {DROP_REASONS.map((reason) => {
          const active = selected === reason;
          return (
            <Chip
              key={reason}
              selected={active}
              onPress={() => onSelect(active ? null : reason)}
              style={[styles.chip, active && styles.chipActive]}
              textStyle={active ? styles.chipTextActive : styles.chipText}
            >
              {DROP_REASON_LABELS[reason]}
            </Chip>
          );
        })}
      </View>
    </View>
  );
}

// DESIGN.md's Chips entry, matched to the Series Detail status chips this sits beneath rather than
// re-derived: Pure White at rest with a 1px Warm Hairline, Control Blue fill and onPrimary text
// when selected. `onPrimary` is a palette token precisely so the selected state stays readable in
// both appearances (plan 7 step 3, and the contrast test that holds it).
const useStyles = makeStyles((colors) => ({
  section: { marginTop: spacing.md },
  header: { color: colors.textFaint, letterSpacing: 1 },
  hint: { color: colors.textMuted, marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
  chip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fontFamilies.bodySemiBold, color: colors.textMuted },
  chipTextActive: { fontFamily: fontFamilies.bodySemiBold, color: colors.onPrimary },
}));
