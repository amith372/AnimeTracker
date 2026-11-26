// "48 shows look unfinished" — the Library's one entry point into the reconcile queue.
//
// Replaces the onboarding gate that used to stand between a MAL-linked account and its library
// (prd/5-reconcile-at-scale.md §7 q1/q3): the pass stops being a wall you clear once and becomes a
// number you can work down whenever, so it has to live on the Library rather than before it. The
// count comes from src/domain/reconcileQueue.ts, which is also what the review surface it opens
// lists (app/reconcile.tsx) — one predicate, so this number and that screen's rows can never
// disagree.
//
// Both registers render this rather than keeping two copies of the same sentence, same reasoning
// as the Library's own LibraryEmptyState: the wide-web grid and the phone list differ in layout,
// not in what the screen has to say.
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import { radii, spacing } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { usePressFeedback } from '@/hooks/usePressFeedback';

/**
 * Renders nothing at all when the queue is empty — the drained state is the Library with no banner
 * on it, not a banner saying there is nothing to do. A "0 shows look unfinished" line would be the
 * one piece of this feature that never goes away, on every launch, forever.
 */
export function ReconcileBanner({
  count,
  onPress,
  /** The wide-web Library's grid is inset 28, not the 16 the phone list uses, and the banner sits
   * directly above that grid — so at rest the two ended on different edges with nothing between
   * them to explain why. The caller owning the number is what keeps them equal: this component
   * cannot know which of two layouts it is in, and hardcoding the wider inset would misalign the
   * phone instead. The down payment on the one-measure rule for the whole wide register, which
   * DESIGN.md § Layout carries as "Owed: the measure" — still unwritten, with its own PRD. */
  style,
}: {
  count: number;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  if (count <= 0) return null;
  return (
    <Pressable
      style={({ pressed }) => [styles.banner, style, pressed && press]}
      onPress={onPress}
      accessibilityRole="button"
      // An array join, same move and same date as `PosterTile`'s: the action left an
      // `accessibilityHint` that react-native-web drops, and the pluralised count stays inside its
      // own element rather than being spliced into a longer template. Shortened to "opens the
      // list" — the banner's own text already says what the list is (`prd/56` q4(a)).
      accessibilityLabel={[`${count} ${count === 1 ? 'show looks' : 'shows look'} unfinished`, 'opens the list'].join(', ')}
    >
      <MaterialCommunityIcons name="progress-question" size={22} color={colors.amber} />
      <View style={styles.text}>
        {/* "Look unfinished", not "are unfinished": the whole premise is that the marks may be
            wrong, and half of these will turn out to be shows the user genuinely is partway
            through. A banner that asserts more than it knows is one the user learns to distrust. */}
        <Text variant="bodyLarge" style={styles.title}>
          {count} {count === 1 ? 'show looks' : 'shows look'} unfinished
        </Text>
        {/* Says nothing about MyAnimeList, although an under-marked import is the case this was
            built for: the queue is a view over the whole library, so a guest who added a
            half-watched show by hand sees this banner too, and a line about their MAL list would
            be addressing someone who has none. */}
        <Text variant="bodySmall" style={styles.body}>
          Tap to check which seasons you&apos;ve actually watched.
        </Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  // The amber tint the "New season!" badge already uses — this is the same register of message
  // (something about this library wants your attention) and inventing a second colour for it would
  // say the two were different kinds of thing. No shadow: it sits inside the list's own column
  // rather than on top of it, and DESIGN.md's depth scale is for surfaces you pick up.
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.amber,
    backgroundColor: colors.amberTint,
  },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fontFamilies.bodySemiBold, color: colors.textPrimary },
  body: { color: colors.textMuted },
}));
