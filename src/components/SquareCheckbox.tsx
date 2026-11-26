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
  // a plain View with no role of its own. Making a whole row the target needs exactly one
  // responder inside it and exactly one thing a screen reader announces — two nested checkbox
  // roles announce the same entry twice, and two nested responders risk a double toggle (a tap
  // that visibly does nothing) wherever the inner one does not swallow the event.
  //
  // **As of 2026-10-22 no call site passes it.** This used to say "Detail's rows still pass it:
  // there the box is one of three independent sibling controls" — that stopped being true when
  // Detail's rows became whole-row targets too, and a reference sweep finds all five call sites
  // (new-shows, reconcile, Detail's entry and arc rows, EntryPicker) rendering the bare box. So
  // the `onPress` branch below, and the hitSlop reasoning attached to it, are currently dead. They
  // are left in place and **not** deleted here: build_plan.md plan 22g owns that deletion, and a
  // component whose only job is a 24px box is the wrong place to decide whether a row can ever own
  // its own checkbox again. The comment is corrected so the next reader is not told a screen
  // exercises a path no screen reaches.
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
      // `aria-checked`, not `accessibilityState={{ checked }}`, which this was until 2026-11-26:
      // `accessibilityState` is absent from react-native-web's forwarded-prop allowlist
      // (`modules/forwardedProps`, and `View`'s `pickProps` is a strict allowlist), so on web it is
      // dropped before it reaches the DOM and the checked state is announced nowhere. React Native
      // merges the `aria-*` props into `accessibilityState` with aria winning, so this one form is
      // read on both platforms and nothing is lost natively.
      //
      // **It is emitted unconditionally, including when false, and that is a MUST rather than a
      // preference.** `aria-checked` is *Required* (not merely *Supported*) on `checkbox` and
      // `radio`, which carries ARIA 1.2 §5.2.2's "MUST provide a non-empty value" — see
      // `docs/research/aria-state-attributes.md`, which is the authority for every ARIA claim in
      // this plan. A role="checkbox" with no checked state is invalid ARIA, not merely quiet.
      accessibilityRole="checkbox"
      aria-checked={checked}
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
