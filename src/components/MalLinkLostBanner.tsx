// "Your MyAnimeList link has stopped working." — the Library's standing notice for an account the
// monthly sweep has silently dropped.
//
// plan 76 step 3 / prd/62-the-sweep-that-forgets-you.md (q3: both this and the Account screen).
// `src/domain/sweepDropout.ts` holds the whole of the decision about *when* this appears, including
// why it stays silent while either fact is still unknown; this file only draws it.
//
// **A banner and not a Snackbar, for two independent reasons.** The first is mechanical:
// `discover.tsx` forecloses a Snackbar on a screen carrying Portals (`prd/45`), and the Library
// carries several. The second is the point of the plan — the three MAL actions already raise a
// Snackbar carrying `MAL_LINK_LOST_MESSAGE` the moment one of them is pressed, and a Snackbar is
// by nature a reply to something the user just did. The cron has nobody on screen, so what is
// needed here is a statement that is simply *true of the library* until it stops being true, which
// is what a banner is.
//
// **No dismiss (q4).** It is derived from two live reads on every render, so it clears by itself
// the instant the `mal_accounts` row comes back — a re-link needs no acknowledgement and leaves
// nothing behind, and both devices agree without a new invalidation path. The same reasoning
// ReconcileBanner's drained state rests on: the resolved state of this feature is the Library with
// no banner on it.
//
// **Neutral, not amber, and that is a rule rather than a taste.** DESIGN.md's One Status, One
// Color Rule reserves Warm Amber for Currently watching, names its three exceptions and says in
// terms that the list "does not grow by precedent" — so the fact that `ReconcileBanner` next door
// is amber is precisely not an argument for making this one amber too. It takes `surface` on a
// `border` hairline with a Control Blue icon, which borrows no status hue and mints no token
// (DESIGN.md's Token Rule).
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from 'react-native-paper';
import { radii, spacing } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { SWEEP_DROPOUT_DETAIL } from '@/domain/sweepDropout';
import { MAL_LINK_LOST_MESSAGE } from '@/repositories/errorMessage';

/**
 * Renders nothing unless the link has been lost — the caller passes the predicate's answer rather
 * than the two facts, so there is exactly one place in the app that decides this and it is tested.
 *
 * The whole row is the "Link again" action, as `ReconcileBanner`'s is: a notice the user can do
 * nothing with is `prd/38`'s complaint, and the fix for this one is a single destination
 * (`/onboarding/account`, where MyAnimeList is linked). `accessibilityLabel` names the action
 * rather than leaving it to a hint, because react-native-web drops `accessibilityHint` — the same
 * array join `PosterTile` and `ReconcileBanner` both arrived at.
 */
export function MalLinkLostBanner({
  lost,
  onLinkAgain,
  /** The wide-web Library insets its grid 28 against the phone list's 16, and this sits directly
   *  above that grid — so the caller owns the horizontal measure for the reason
   *  `ReconcileBanner`'s `style` prop exists: a component cannot know which of two layouts it is
   *  in, and hardcoding the wider inset would misalign the phone instead. */
  style,
}: {
  lost: boolean;
  onLinkAgain: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  if (!lost) return null;
  return (
    <Pressable
      style={({ pressed }) => [styles.banner, style, pressed && press]}
      onPress={onLinkAgain}
      accessibilityRole="button"
      accessibilityLabel={[MAL_LINK_LOST_MESSAGE, SWEEP_DROPOUT_DETAIL, 'opens Account'].join(' ')}
    >
      <MaterialCommunityIcons name="link-off" size={22} color={colors.primary} />
      <View style={styles.text}>
        {/* The app's existing sentence for this exact fact, reused rather than reworded —
            criterion 4 says no sentence a user already sees changes, and this constant is already
            what the sweep button, the push and the new-shows screen say. */}
        <Text variant="bodyLarge" style={styles.title}>
          {MAL_LINK_LOST_MESSAGE}
        </Text>
        {/* The half the Snackbar never had: what has been happening while nobody was looking. See
            SWEEP_DROPOUT_DETAIL for why it names neither the user nor a date. */}
        <Text variant="bodySmall" style={styles.body}>
          {SWEEP_DROPOUT_DETAIL}
        </Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  // Same geometry as ReconcileBanner on purpose — these two can appear on the same screen at the
  // same time (a dropped link and an unfinished reconcile queue are independent facts), and two
  // statements about the same list in two shapes would read as two unrelated features. Only the
  // ground and the icon differ, for the colour reason in the file header. No shadow: it sits
  // inside the list's own column rather than on top of it.
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  text: { flex: 1, gap: 2 },
  title: { fontFamily: fontFamilies.bodySemiBold, color: colors.textPrimary },
  body: { color: colors.textMuted },
}));
