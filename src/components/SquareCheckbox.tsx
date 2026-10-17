// The 24x24 rounded-square, green-filled checkmark from the Series Detail design — purpose-built
// for that screen's watched-mark look. Paper's own Checkbox component is untouched and still used
// everywhere else in the app (Library filters, Reconcile); this isn't a global Checkbox restyle.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { useThemeColors } from '@/theme/useTheme';

export function SquareCheckbox({
  checked,
  onPress,
  accessibilityLabel,
}: {
  checked: boolean;
  // Optional, and its absence means "the row above me owns the gesture": the box then renders as
  // a plain View with no role of its own. Reconcile's row is a single action, so making the whole
  // row the target needs exactly one responder inside it and exactly one thing a screen reader
  // announces — two nested checkbox roles announce the same entry twice, and two nested
  // responders risk a double toggle (a tap that visibly does nothing) wherever the inner one does
  // not swallow the event. Detail's rows still pass it: there the box is one of three independent
  // sibling controls, not the row's only verb.
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const colors = useThemeColors();
  // Drawn identically in both modes — only who listens for the tap changes.
  const box = (
    <View style={boxStyle(checked, colors.green, colors.checkboxUnchecked)}>
      {checked && <MaterialCommunityIcons name="check-bold" size={14} color="#fff" />}
    </View>
  );
  if (onPress === undefined) return box;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={accessibilityLabel}
      // The 24px box is a visual spec, not a target size: on its own it's about a quarter of the
      // area Material (48dp) and the HIG (44pt) require, for what is the app's primary verb — and
      // this is the control a reconcile pass taps hundreds of times. hitSlop grows the touch area
      // to 48x48 without touching the drawn box. It lives here rather than at each call site so
      // Series Detail, the arc rows, and Reconcile all inherit it.
      hitSlop={12}
    >
      {box}
    </Pressable>
  );
}

/** The 24x24 visual spec itself, pulled out so the presentational box cannot drift from the
 * pressable one. */
function boxStyle(checked: boolean, green: string, unchecked: string) {
  return {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: checked ? green : unchecked,
    backgroundColor: checked ? green : 'transparent',
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };
}
