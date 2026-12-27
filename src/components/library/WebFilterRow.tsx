// Extracted from `app/(tabs)/index.tsx` by plan 97 step 3 (`prd/97` q1 (a), 2026-12-27), which put
// single-screen components under `src/components/<screen>/` rather than flat in `src/components/`:
// nothing can sit beside a route file, every file under `app/` being a route.
import { Pressable, View } from 'react-native';
import { Text } from 'react-native-paper';
import { webAria } from '@/a11y/webAria';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { minTouchTarget, radii } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

export /** One vertical STATUS filter row in the wide-web sidebar-adjacent column — same active/onPress
 * logic as the mobile filter chips, with hover feedback added since a mouse is reliably present
 * whenever this branch renders (see the restrained colorize pass, colors.hoverWash). */
function WebFilterRow({
  label,
  count,
  dotColor,
  active,
  onPress,
}: {
  label: string;
  /** Omitted by the COUNT scope rows below the status list — a lens has no tally of its own. */
  count?: number;
  dotColor: string;
  active: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('row');
  return (
    <Pressable
      onPress={onPress}
      {...hoverHandlers}
      // `webAria`, not `accessibilityState={{ selected }}`, which this was until 2026-11-26:
      // `accessibilityState` is dropped by react-native-web's forwarded-prop allowlist before it
      // reaches the DOM, so this tab's selected state was announced nowhere on web. React Native
      // merges `aria-*` into `accessibilityState` natively, so one form serves both.
      //
      // **Through the helper rather than written inline, although `aria-selected` IS typed by RN —
      // because the rule is the interesting part.** It is emitted **only when true**: `tab` carries
      // `Implicit Value for Role: Default for aria-selected is false`, so an inactive tab with no
      // attribute is already false rather than undefined. That rule lives in one place
      // (`src/a11y/webAria.ts`) with its citation and its one recorded failure condition, instead of
      // being re-derived at each site. See `docs/research/aria-state-attributes.md`.
      accessibilityRole="tab"
      {...webAria({ selected: active })}
      // Without the count folded in, the screen reader announces "Watching 3" as one flat string
      // with no hint that the 3 is a tally rather than part of the name.
      accessibilityLabel={count === undefined ? label : `${label}, ${count} series`}
      style={({ pressed }) => [styles.webFilterRow, active && styles.webFilterRowActive, !active && hovered && styles.webFilterRowHovered, !active && pressed && press]}
    >
      <View style={[styles.webFilterDot, { backgroundColor: dotColor }]} />
      <Text style={[styles.webFilterLabel, { color: active ? colors.textPrimary : colors.textMuted }]}>{label}</Text>
      {count !== undefined && <Text style={styles.webFilterCount}>{count}</Text>}
    </Pressable>
  );
}

// This component's own styles, not a slice of the screen's (`prd/97` q4 (a)): a component that
// moves out of a route file takes its keys with it, so neither side carries the other's.
// All six keys are sole-owned: step 1 measured this as the one cut of the four that duplicates
// nothing at all.
const useStyles = makeStyles((colors) => ({
  // Not an AppChip, deliberately: this row carries no border and no fill at rest, and takes a wash
  // rather than a Control Blue fill when active, so routing it through the chip would be a redesign
  // of the wide filter column rather than a touch-target fix. It names the floor instead.
  webFilterRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: minTouchTarget, paddingHorizontal: 10, borderRadius: radii.sm },
  webFilterRowActive: { backgroundColor: colors.hoverWash },
  // Distinct from the active state. These used to share one style, so a mouse user genuinely could
  // not tell which filter was applied from the one merely under the cursor — and with selection
  // conveyed by background alone, that made the current filter unknowable.
  webFilterRowHovered: { backgroundColor: colors.coverPlaceholder },
  webFilterDot: { width: 7, height: 7, borderRadius: 4, flexShrink: 0 },
  webFilterLabel: { flex: 1, fontFamily: fontFamilies.bodyMedium, fontSize: 13.5 },
  webFilterCount: { fontFamily: fontFamilies.bodySemiBold, fontSize: 12, color: colors.textFaint },
}));
