// Extracted from `app/(tabs)/index.tsx` by plan 97 step 3 (`prd/97` q1 (a), 2026-12-27), which put
// single-screen components under `src/components/<screen>/` rather than flat in `src/components/`:
// nothing can sit beside a route file, every file under `app/` being a route.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';
import { CoverImage } from '@/components/CoverImage';
import { ProgressMeter } from '@/components/ProgressMeter';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { entryProgress, hasVisibleNewSeasonAlert, type Series } from '@/domain/series';
import { meterAnnouncement, scopedProgressHalves } from '@/domain/progressMeter';
import { type CountScope } from '@/domain/seriesStatus';
import { statusLabel } from '@/domain/statusLabel';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { depth, radii, spacing } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { statusDotColor } from '@/theme/statusColors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

/** The Library's phone-register list row — cover, title, status dot + label, progress meter.
 * Its wide-web counterpart is `LibraryGridCard` beside this file; the two draw the same data in
 * two shapes and share one accessibility wording, which is why their labels are byte-identical. */
export function SeriesRow({
  series,
  scope,
  onPress,
  onLongPress,
}: {
  series: Series;
  /** The COUNT lens as it applies right now — narrows the meter exactly as it narrowed the label. */
  scope: CountScope;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  const isNew = hasVisibleNewSeasonAlert(series);
  // The meter's own numbers. Not read off `series.status`: that counts seasons as the consecutive
  // run from season 1, while the track draws the plain tally, which is the split
  // src/domain/progressMeter.ts documents and __tests__/progressMeter.test.ts pins.
  const halves = scopedProgressHalves(entryProgress(series.entries), scope);
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && press]}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={500}
      // **The action is in the LABEL, not in an `accessibilityHint`, which is what this was until
      // 2026-11-26.** `accessibilityHint` is absent from react-native-web's forwarded-prop
      // allowlist, exactly as `accessibilityState` is, so on web the hint was dropped and the
      // long-press affordance — the only place in the app it is ever stated — was announced
      // nowhere. The precedent is `preview.tsx`'s own row, which put its action clause in the label
      // for this reason four days earlier, and which `__tests__/announcedControls.test.ts` pins
      // with a negative assertion.
      //
      // **Shortened from "Opens the series. Long press to remove it from your library." to four
      // words, and the shortening is the point rather than a tidy-up.** A hint is announced late
      // and often optionally; a label is the control's *name*, read on every focus. This row
      // already carries title, status, progress and sometimes "New season available", and a user
      // arrows past fifty of them — so folding ten words of instruction in verbatim would be a real
      // native regression. "Opens the series" is already implied by `role="button"` on a row named
      // for the series, so the clause carries only what is not obvious (`prd/56` q4(a)).
      accessibilityRole="button"
      // The meter below is hidden from assistive tech, and this label *replaces* the subtree's
      // announcement — so the counts it draws reach a screen reader only from here.
      // `meterAnnouncement` decides whether there is anything to say and returns '' when there is
      // not, which `.filter(Boolean)` drops like the absent alert (prd/19-the-track-nobody-hears.md).
      // Third of four, so the row reads title → status → progress → alert.
      accessibilityLabel={[
        series.title,
        statusLabel(series.status),
        meterAnnouncement(series.status, halves),
        isNew ? 'New season available' : null,
        // Last, after the facts: the action clause belongs at the end of a name, where a screen
        // reader reaching it has already said what the row is. Character for character the same
        // string as the grid card's below — one gesture on two surfaces, so one wording.
        'long press to remove',
      ]
        .filter(Boolean)
        .join(', ')}
    >
      <CoverImage url={series.coverUrl} width={56} height={80} />
      <View style={styles.cardText}>
        <SeriesTitleText variant="titleMedium" numberOfLines={1}>
          {series.title}
        </SeriesTitleText>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: statusDotColor(series.status.kind) }]} />
          <Text variant="bodyMedium" style={styles.statusText}>
            {statusLabel(series.status)}
          </Text>
        </View>
        <ProgressMeter halves={halves} color={statusDotColor(series.status.kind)} />
        {isNew && (
          // The badge is decoration for a screen reader — the row's own accessibilityLabel already
          // says "New season available", so letting this announce again just repeats it.
          //
          // **`aria-hidden` replaces the two props that said this before** (plan 78, `prd/64` q2):
          // React Native maps it onto both of them (`View.js`:71-76), and react-native-web forwards
          // it where neither of them survives its allowlist — so this is the one spelling both
          // platforms read. **It lands on `Surface`, not on `Chip`**: Paper spreads `...rest` from
          // Chip onto Surface (`Chip.js`:166) and Surface spreads its own onto the *inner* of two
          // nested `Animated.View`s (`Surface.js`:115-119), which is the view holding the label
          // text. The outer wrapper stays unhidden and holds no text of its own; if a Paper upgrade
          // ever moved the label out there, the hiding would stop covering it silently and only a
          // devtools read would see it. The two props took this identical path, so the exposure is
          // not new.
          <Chip compact style={styles.newBadge} textStyle={styles.newBadgeText} aria-hidden={true}>
            New season!
          </Chip>
        )}
      </View>
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textFaint} />
    </Pressable>
  );
}

// This component's own styles, not a slice of the screen's (`prd/97` q4 (a)): a component that
// moves out of a route file takes its keys with it, so neither side carries the other's.
// `statusRow` and `statusDot` are also defined by `LibraryGridCard.tsx` next door — two of the three
// keys step 1 measured as crossing a boundary, both one-liners, which is what made the cut cheap.
const useStyles = makeStyles((colors) => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.shadows.sm.ground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    ...depth(colors.shadows.sm),
  },
  cardText: { flex: 1, gap: spacing.xs },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontFamily: fontFamilies.bodyRegular, color: colors.textMuted },
  // minHeight, not height: a fixed height crops its own label the moment system text scaling grows
  // it. The chip can get taller; the text must not be cut.
  newBadge: { alignSelf: 'flex-start', backgroundColor: colors.amberTint, minHeight: 24 },
  newBadgeText: { fontFamily: fontFamilies.bodySemiBold, color: colors.amber, fontSize: 11, lineHeight: 14 },
}));
