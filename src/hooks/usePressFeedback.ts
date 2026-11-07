// The touch half of the feedback story `useHover` only tells on web.
//
// `useHover` sits on every hand-rolled Pressable in the app and is, by its own first line, a
// silent no-op off web. React Native's `Pressable` has no default visual feedback of its own, so
// until 2026-10-22 all 33 of them were completely silent under a finger — no ripple, no pressed
// style, no `TouchableOpacity` anywhere in the tree. `DESIGN.md`'s interaction rule already said
// otherwise ("give new interactive elements visible feedback on interaction… Paper's built-in
// ripple/press-opacity on native"), but that third clause is true only of Paper's own components;
// none of the 33 is one. This hook is the missing half, so the document and the code agree.
//
// It invents nothing. The two treatments are the ones that rule already names, and both tokens are
// already signed off for exactly this role in both appearances:
//
//   - `row`  — a row-shaped pressable takes the Hover Wash as a background. Nav rows, filter rows,
//              menu rows, entry/tick rows, chips.
//   - `card` — a poster or grid card takes a 0.92 opacity dip instead, because it cannot take a
//              wash without padding, and padding shifts the cover art off its exact spec. A bare
//              text link (a "Read more", a "View all", a back link) takes the same treatment for
//              the same reason: there is no box to wash.
//
// Deliberately not `android_ripple`: plan 19 is about to put `removeClippedSubviews` on the phone
// Library list, and a ripple drawn into a detached native view is the known bad pairing. The
// `({ pressed })` style-callback form works identically on both platforms and on web.
//
// Press-in and release are both instant. A ~120ms ease-out on release was specified and dropped on
// 2026-10-22: RN 0.86 has no typed CSS-transition style props, the tree carries no `Animated` and
// no Reanimated, and the machinery to ease one value back was a larger change than the refinement
// was worth. Nothing here performs an entrance either way.
import { useMemo } from 'react';
import type { ViewStyle } from 'react-native';
import { useThemeColors } from '@/theme/useTheme';

export type PressShape = 'row' | 'card';

/**
 * The style to apply while a pressable of the given shape is held down.
 *
 * Spread it last in the style array so it wins, and follow the hover convention at a site that has
 * a selected state — `!active && pressed && pressStyle` — since washing over an active row's own
 * background reads as the selection being taken away rather than as a press.
 */
export function usePressFeedback(shape: PressShape): ViewStyle {
  const colors = useThemeColors();
  // Memoised on the two things it depends on: these land in the style array of list rows, where a
  // fresh object every render is a fresh style every render.
  return useMemo(
    () => (shape === 'row' ? { backgroundColor: colors.hoverWash } : { opacity: 0.92 }),
    [shape, colors.hoverWash],
  );
}
