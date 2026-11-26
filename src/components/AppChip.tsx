// The app's one pick-one-of-a-set control: the filter chips, status chips, kind chips, genre chips
// and drop-reason chips, in both registers.
//
// **It exists because the unit of work was wrong, not the work.** Three separate passes raised a
// chip to 44dp and each stopped at the first style key that matched, leaving its sibling two lines
// below untouched — the wide-web status chip beside the mobile one, the two share-page filter rows
// beside the genre row that was lifted, the Library filter row whose `minHeight` was cancelled by
// its own content container (build_plan.md 30a). Eleven call sites each owned a height, so a fix
// could only ever be applied eleven times and was applied five.
//
// **A bare `Pressable`, deliberately not Paper's `Chip`.** Paper's MD3 Chip sizes to its label
// (~32dp) and grows to its row only because a horizontal ScrollView's content container stretches
// its children on the cross axis — so `minHeight` on the chip paints a taller Surface with the
// ripple still at the label's height, `minHeight` on the row does nothing inside a *wrapping* View,
// and an `alignItems: 'center'` anywhere on the path silently cancels the whole mechanism. Every
// one of those three was a real bug here. A Pressable *is* the target, so `minHeight` means what it
// says in a scrolling row, a wrapping row and a stacked column alike, and no caller has to know
// which of the three it is in.
//
// **The floor is applied last** (`styles.target`, after the caller's `style`), which is what makes
// it a floor rather than a default: `minTouchTarget` cannot be lowered from a call site, so a
// twelfth chip cannot be written wrong. `__tests__/touchTargets.test.ts` pins that ordering.
//
// **The selected fill is applied after the caller's `style` too, and for the same reason.** It used
// to come *before* it, while the label array has always put `selected && activeLabel` after
// `labelStyle` — an asymmetry that let a call site override the selected **fill** but never the
// selected **foreground**. `recommend.tsx`'s `kindTab` did exactly that: its
// `backgroundColor: colors.surface` landed after `activePrimary` and undid it, so the selected
// Catch-up kind tab drew `onPrimary` white on `surface` white — 1.00:1 in light and 1.10:1 in dark,
// against the 5.30:1 the pairing gives (build_plan.md, 2026-11-15). That is the same bug class as
// 30b's invisible checkmark, which was fixed one layer short: the glyph was made immune, the label
// was not. Both halves of the pair are the component's now, and `tone` is the only way to choose
// between them.
//
// **Its role is a prop, it defaults to `button`, and that decides which ARIA state attribute it
// may emit — so this one component is a deliberate two-prop site.** Nine of the eleven call sites
// pass no `accessibilityRole` and therefore render a real `<button>` (`button` IS in
// react-native-web's `roleComponents` map), and a button's state attribute is `aria-pressed`, which
// React Native neither types nor reads. The other two pass a role whose attribute RN *does* read.
// The table, which is the thing to check before changing any of it:
//
//   | `accessibilityRole` | web                              | native                  |
//   |---------------------|----------------------------------|-------------------------|
//   | `button` (default)  | `aria-pressed`, via `webAria`    | `accessibilityState`    |
//   | `tab`               | `aria-selected`, only when true  | merged from `aria-*`    |
//   | `radio`             | `aria-checked`, always           | merged from `aria-*`    |
//
// **`accessibilityState` is KEPT here and nowhere else in the repo, and that is deliberate.** It is
// dropped by react-native-web's forwarded-prop allowlist, so on web it says nothing — but
// `aria-pressed` is *inert on native* (no declaration and no runtime handling anywhere in
// `node_modules/react-native/`), so for the nine button-role chips it is the only native channel
// there is. Both keys stay for the reason its own comment below already gave. **Do not "finish the
// sweep" by deleting it**; `__tests__/announcedControls.test.ts` asserts it survives.
//
// **Three ARIA facts above are cited, not asserted** — `docs/research/aria-state-attributes.md`,
// read off the W3C ARIA 1.2 Recommendation. The one that most looks like a style choice is not one:
// `aria-checked` is *Required* on `radio` (§5.2.2, "MUST provide a non-empty value") where
// `aria-selected` on a `tab` may be omitted when false, because `tab` has an implicit default and
// `radio`'s attribute is not optional at all.
//
// What it deliberately does *not* unify is colour. Two selected fills are in use — `primaryDark`
// for the filters that narrow a list, `primary` for the chips that set a status — and collapsing
// them is a design decision, not a touch-target fix.
import type { ReactNode } from 'react';
import { Pressable, Text } from 'react-native';
import type { LayoutChangeEvent, StyleProp, TextStyle, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { webAria } from '@/a11y/webAria';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { minTouchTarget, radii, spacing } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

/**
 * Which fill the selected state takes, and therefore what colour its label has to be.
 *
 * `primary` is Control Blue, whose readable foreground is the appearance-aware `onPrimary`;
 * `primaryDark` is dark in both appearances, so its label is plain white and stays the 16:1 that
 * `__tests__/themeContrast.test.ts` already asserts. Pairing the two is the point of the prop — a
 * fill without its foreground is how a chip ends up with an invisible mark on it.
 */
export type AppChipTone = 'primary' | 'primaryDark';

/**
 * `pill` is a chip in a row: it hugs its label. `row` is the same control drawn as a full-width
 * rounded row — the wide-web registers of the Library filter column and the share page's sidebar,
 * and the Series Detail status column — where the label stretches and any trailing count is pushed
 * to the far edge.
 */
export type AppChipVariant = 'pill' | 'row';

export function AppChip({
  label,
  /** No default, deliberately — `boolean | undefined`, where `undefined` means "this chip has no
   * selection concept at all". `preview.tsx`'s two "add with this status" chips pass nothing: they
   * are one-shot actions, not toggles, and a `= false` default would have them announce
   * `aria-pressed="false"`, claiming a toggle state they do not have. Still falsy for every style
   * branch that reads it, so nothing visual changes (`prd/56` sign-off §4). */
  selected,
  onPress,
  onLayout,
  /** A status dot or glyph before the label. When given, it replaces the selected checkmark. */
  leading,
  /** A count or glyph after the label. In `row` the stretched label pushes it to the trailing edge. */
  trailing,
  variant = 'pill',
  tone = 'primary',
  /** Enables the web-only hover wash. Off by default — a phone has no hover, and the hook is a
   * silent no-op there, so this only ever switches on a treatment the wide registers asked for. */
  hover = false,
  /** `button` by default. A site whose set is genuinely exclusive passes `radio`, and the two
   * Catch-up kind tabs pass `tab` — each keeps the role it already announced. */
  accessibilityRole = 'button',
  accessibilityLabel,
  /** Shape only — padding, radius, width, margins. Neither the height floor nor the selected fill
   * is overridable: both are applied after this. */
  style,
  /** Size and resting colour of the label, where a site wants something other than the default. */
  labelStyle,
  /** Suppresses the checkmark a selected chip otherwise draws, for a set whose selection is already
   * unmistakable from its fill and which was never drawing one. */
  showCheck = true,
  /** For the two add screens, whose chips commit a write: they go inert while one is in flight so a
   * second tap cannot start a second add. Dimmed as well as unpressable, since a control that
   * silently ignores a tap reads as broken rather than as busy. */
  disabled = false,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  leading?: ReactNode;
  trailing?: ReactNode;
  variant?: AppChipVariant;
  tone?: AppChipTone;
  hover?: boolean;
  accessibilityRole?: 'button' | 'radio' | 'tab';
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  showCheck?: boolean;
  disabled?: boolean;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  const [hovered, hoverHandlers] = useHover();

  const activeFill = tone === 'primary' ? styles.activePrimary : styles.activePrimaryDark;
  const activeLabel = tone === 'primary' ? styles.labelOnPrimary : styles.labelOnPrimaryDark;
  // A leading element and a checkmark are the same slot, which is also how Paper's Chip behaved:
  // a chip that carries a status dot keeps showing the dot when selected rather than hiding the
  // one piece of information it was drawn to carry.
  const check = selected && showCheck && !leading;

  return (
    <Pressable
      onPress={onPress}
      onLayout={onLayout}
      disabled={disabled}
      {...(hover ? hoverHandlers : null)}
      accessibilityRole={accessibilityRole}
      // **The native half, and the one surviving `accessibilityState` in the repo.** `checked` as
      // well as `selected`: a radio announces the former and a button the latter, and sending both
      // costs nothing while letting one component serve all three roles. It stays because
      // `aria-pressed` is inert on native, so this is the nine button-role chips' only channel
      // there — see the table in the header before deleting it.
      //
      // **`disabled` is gone from it, with nothing put back, because it was redundant rather than
      // dead — on both platforms.** react-native-web's `Pressable` emits `aria-disabled` from its
      // own `disabled` prop (`dist/exports/Pressable/index.js`), and React Native's merges
      // `disabled` into `accessibilityState` *with precedence* (`Pressable.js`) — and this
      // component passes `disabled` to that same `Pressable` above. One of the twelve props this
      // plan swept needed no translation at all (`prd/56` finding 3).
      accessibilityState={{ selected, checked: selected }}
      // **The web half, branched on the role, per the table in the header.** Each branch is the one
      // attribute ARIA 1.2 allows for that role; `aria-checked` is written directly because RN types
      // it and because it is *Required* on `radio` and so may never be omitted, while the other two
      // go through `webAria`, which is where the "omit when false" rule and its citation live.
      //
      // `?? false` on the radio branch is that Required rule in code: a `role="radio"` with no
      // checked state is invalid ARIA, so a caller that passed no `selected` still gets `false`.
      {...(accessibilityRole === 'radio'
        ? { 'aria-checked': selected ?? false }
        : accessibilityRole === 'tab'
          ? webAria({ selected })
          : webAria({ pressed: selected }))}
      accessibilityLabel={accessibilityLabel ?? label}
      // Hover and press both follow the standing convention from useHover/usePressFeedback: a wash
      // over an already filled chip reads as the selection being taken away rather than as a press.
      style={({ pressed }) => [
        styles.chip,
        variant === 'row' ? styles.row : styles.pill,
        !selected && hover && hovered && styles.hovered,
        !selected && pressed && press,
        disabled && styles.disabled,
        style,
        // After the caller's `style`, so a call site cannot take the selected fill away while the
        // label goes on wearing the foreground that fill was paired with. See the header comment.
        selected && activeFill,
        // Last, so the floor is a floor. See the header comment.
        styles.target,
      ]}
    >
      {leading}
      {check && (
        <MaterialCommunityIcons
          name="check"
          size={18}
          // Explicit, because this is the glyph's whole history: Paper resolved an unstyled chip's
          // checkmark to `onSecondaryContainer`, which this theme routes to near-black text, and on
          // a `primaryDark` fill that computes 1.07:1 — a mark that is simply not there in light
          // (build_plan.md 30b). Here it takes the same colour as the label beside it by
          // construction, so the two cannot drift apart again.
          color={tone === 'primary' ? colors.onPrimary : '#FFFFFF'}
        />
      )}
      <Text
        numberOfLines={1}
        style={[styles.label, variant === 'row' && styles.labelStretch, labelStyle, selected && activeLabel]}
      >
        {label}
      </Text>
      {trailing}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pill: { paddingHorizontal: spacing.md, borderRadius: radii.pill },
  // A hair wider in padding and tighter in radius than the pill: these are full-width rows in a
  // column, where a pill radius reads as a lozenge and a 12px inset reads as cramped.
  row: { paddingHorizontal: spacing.md + 2, borderRadius: radii.md },
  activePrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  activePrimaryDark: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  hovered: { backgroundColor: colors.hoverWash, borderColor: colors.hoverWash },
  // Opacity rather than a greyed fill, which is what Paper's own disabled Chip did: the dim has to
  // read the same against Pure White, Fog White and the near-black of dark, and one alpha does that
  // where three hardcoded greys would not.
  disabled: { opacity: 0.5 },
  label: { fontFamily: fontFamilies.bodySemiBold, fontSize: 14, color: colors.textMuted },
  // The label is also what gives way when a long label and a trailing count together overflow the
  // column, rather than the count being pushed off the edge — hence flex, not flexGrow.
  labelStretch: { flex: 1, minWidth: 0 },
  labelOnPrimary: { color: colors.onPrimary },
  labelOnPrimaryDark: { color: '#FFFFFF' },
  // `justifyContent` belongs with the floor, not with the shape: a minHeight with no main-axis rule
  // leaves a single line of label pinned to the top of the taller box.
  target: { minHeight: minTouchTarget, justifyContent: 'center' },
}));
