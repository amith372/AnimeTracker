// The small, in-place version of LoadFailure: one sentence plus a contained "Try again", sized to
// sit inside a dialog's scroll area or where a paragraph of summary text would have been.
//
// **Why this exists at all, rather than four hand-written copies.** Two repositories used to
// convert every failure into the same value a successful-but-empty fetch returns, so four places
// told the user a confident fact about a show — "No summary available." — when what actually
// happened was a failed request, and none of the four offered a retry (CLAUDE.md guardrail #5's
// second clause). Fixing that at four sites means writing one state four times, which is exactly
// what LoadFailure's own header objects to: "so a failure reads the same wherever the user hits
// one." See prd/57, q3(c).
//
// **Why it is not LoadFailure itself.** That component is a whole-screen state — `flex: 1`,
// `padding: spacing.xl`, a 40px icon — and three of this one's four sites are a height-capped
// dialog scroll area or a three-line blurb on a banner. Widening LoadFailure to cover both would
// make one component answer to two layouts; it is deliberately left alone (prd/57 finding 7).
//
// **The colour override, and the precedent for it.** One of the four callers draws on the gradient
// hero banner, where everything around it is `#fff` and both `textMuted` and `primary` are close
// to invisible. Rather than branch on platform or screen, the caller passes its own tint — the
// same shape CoverImage already uses, whose header reads "the ground … is the warm
// `coverPlaceholder` token, except on the gradient hero banners, which tint their own … and pass
// `placeholder`". Same problem, same answer, documented the same way.
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

export function InlineLoadFailure({
  /** Already user-facing — callers pass `userFacingMessage(e, …)`, so an offline device gets that
   * function's own actionable sentence and everything else gets the caller's fallback. This
   * component never words a failure itself. */
  message,
  /** Re-issues the fetch for whatever is on screen. It must also clear the stored failure, or a
   * retry that fails twice has nothing to show for the second press (prd/57 criterion 5). */
  onRetry,
  /** The gradient hero banner's own tint — see the file comment. Omitted everywhere else, which
   * takes `textMuted` for the sentence and `primary` for the button. */
  color,
}: {
  message: string;
  onRetry: () => void;
  color?: string;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  return (
    <View style={styles.container}>
      <Text variant="bodySmall" style={[styles.message, color ? { color } : null]}>
        {message}
      </Text>
      {/* A Paper text Button, not a Pressable with a label: `mode="text"` is the one Paper mode
          that reads as an inline action rather than a second primary control, and the two screen
          callers REPLACE a `Pressable accessibilityRole="button"` with this rather than rendering
          it inside one — on web `button` is in react-native-web's role→element map, so that
          Pressable is a real <button> and a Paper Button inside it would be <button> in <button>,
          the one nesting React forbids (prd/57 finding 3). Nothing here may be rendered into a
          pressable region; the callers' comments say so at each site.

          `alignSelf: 'flex-start'` so the hit area is the words and not the full column width. No
          `minHeight` here deliberately: Paper sizes its own buttons and the twelve sites that name
          `minTouchTarget` are hand-rolled Pressables (__tests__/touchTargets.test.ts pins the
          count, and a thirteenth entry would be a claim about this component that is not true). */}
      <Button mode="text" onPress={onRetry} textColor={color ?? colors.primary} style={styles.button}>
        Try again
      </Button>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { gap: spacing.xs },
  // bodySmall and muted: this stands where a summary paragraph would have been, and it is a
  // transient "try again" rather than an error — the status palette's clay red is reserved for the
  // Dropped watch-status (DESIGN.md's One Status, One Color rule), same reasoning LoadFailure
  // records for its own icon.
  message: { color: colors.textMuted },
  button: { alignSelf: 'flex-start', marginLeft: -spacing.sm },
}));
