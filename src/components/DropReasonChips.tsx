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
// **Stateless, like EntryPicker and for the same reason.** The selected set is whatever the
// caller says it is: on Detail that is the live `series.dropReasons` re-read after each optimistic
// write, so the chips are a view of the real row; in the Add dialog it is the dialog's own pending
// state, since nothing exists to write to until Add is pressed.
//
// **A multi-select since plan 40 (prd/26).** It was a radio group in chip clothing — one code in
// one column, so picking "Too long" cleared "Boring", which is not a thing those two words mean.
// The component only reports which chip was tapped; what a tap *does* to the set is
// `toggleDropReason`, in the domain, so both surfaces agree about it.
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { AppChip } from '@/components/AppChip';
import { SectionLabel } from '@/components/SectionLabel';
import { DROP_REASONS, DROP_REASON_LABELS, type DropReason } from '@/domain/dropReason';
import { spacing } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';

export function DropReasonChips({
  selected,
  onToggle,
}: {
  /** The codes currently selected, in any order — `[]` for "they never said". */
  selected: readonly DropReason[];
  /**
   * Which chip was tapped, and nothing about what that means. The caller applies
   * `toggleDropReason`: re-tapping a selected chip removes it, which is the only way back out of
   * the choice and the one thing a row of six chips gives no other affordance for.
   *
   * **Reporting the tap rather than the new set** is what keeps this component stateless while the
   * two surfaces write to different places — a live row on Detail, pending dialog state on Add.
   */
  onToggle: (reason: DropReason) => void;
}) {
  const styles = useStyles();

  return (
    <View style={styles.section}>
      {/* Same register as the picker's own header, so the two questions read as a pair rather
          than as one screen and one afterthought. */}
      <SectionLabel>Why did you stop?</SectionLabel>
      {/* Said out loud because neither part of it is visible otherwise: nothing requires an answer
          (Done is enabled regardless, and "I bailed in the first episode with no opinion" is a
          real state — §6), and re-tapping as the undo is a convention a user has no reason to
          guess at on a row of six. */}
      {/* q7: "the chosen one" said there was exactly one of them, which stopped being true. No
          "Clear all" control either — with six independent toggles there is nothing it does that
          six taps do not, and the Add dialog's own reset already covers abandoning the choice. */}
      <Text variant="bodySmall" style={styles.hint}>
        Optional. Tap one again to remove it.
      </Text>
      {/* Wraps rather than scrolling sideways, unlike the status chip row this sits under: that
          row is five short words in a fixed order you can learn, where these are six phrases up
          to 26 characters, and a horizontal scroll would hide half the options behind a gesture
          nothing announces. Wrapping costs a line or two of dialog height and shows all six. */}
      <View style={styles.chipRow}>
        {DROP_REASONS.map((reason) => {
          const active = selected.includes(reason);
          return (
            <AppChip
              key={reason}
              label={DROP_REASON_LABELS[reason]}
              selected={active}
              onPress={() => onToggle(reason)}
            />
          );
        })}
      </View>
    </View>
  );
}

// The chips themselves carry no styles here at all any more — `AppChip`'s own defaults *are*
// DESIGN.md's Chips entry (Pure White at rest with a 1px Warm Hairline, Control Blue fill and
// onPrimary text when selected), so this row only places them.
//
// What that deleted is worth recording: six of the nine style keys here existed to reach 44dp from
// the inside, by growing the label's vertical margin, because a Paper MD3 Chip in a *wrapping*
// `View` has no cross-axis stretch to carry a container height down to its ripple. AppChip is a
// bare Pressable, so the margin arithmetic is unnecessary and the height is simply the height.
const useStyles = makeStyles((colors) => ({
  section: { marginTop: spacing.md },
  hint: { color: colors.textMuted, marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
}));
