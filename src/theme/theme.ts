import { MD3DarkTheme, MD3LightTheme, configureFonts } from 'react-native-paper';
import { colors } from './colors';
import { darkColors, useIsDark, type Palette } from './useTheme';
import { paperFontConfig } from './fonts';

/** Maps our palette onto the Paper theme Paper's own components read. Both appearances go through
 * the same mapping so a Paper Button and a hand-rolled Pressable can't drift apart. */
function buildTheme(base: typeof MD3LightTheme, palette: Palette) {
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.primary,
      background: palette.background,
      surface: palette.surface,
      // Paper draws menus, dialogs and elevated cards from these rather than `surface`; left at the
      // MD3 defaults they stayed near-white and a dialog opened as a white slab in a dark app.
      //
      // They are the depth scale's three grounds rather than `surface` three times, as of plan 28
      // step 2 — Paper's three levels and our three steps are the same three levels, and a dialog
      // drawing one step while the card under it drew another is drift of exactly the kind this
      // function exists to prevent. In light all three grounds are `#FFFFFF`, which is what
      // `surface` resolved to here before, so nothing moves. In dark they climb, which is what
      // makes a dialog read as above the card beneath it instead of level with it.
      //
      // level4/5 resolve to the top step rather than being left at Paper's defaults, which in dark
      // are a cool violet-grey from a theme nobody here wrote. The scale has three steps on purpose,
      // so a component asking for a fourth gets the highest one we have — not another designer's
      // colour, and not a fourth elevation invented by omission.
      elevation: {
        ...base.colors.elevation,
        level1: palette.shadows.sm.ground,
        level2: palette.shadows.md.ground,
        level3: palette.shadows.lg.ground,
        level4: palette.shadows.lg.ground,
        level5: palette.shadows.lg.ground,
      },
      onPrimary: palette.onPrimary,
      outline: palette.border,
      outlineVariant: palette.border,
      onSurface: palette.textPrimary,
      onSurfaceVariant: palette.textMuted,
      error: palette.red,
      // ── The MD3 slots we never set ────────────────────────────────────────────────────────
      // Everything below was left at Paper's own MD3 defaults, which are a cool violet-grey family
      // (#E8DEF8, #E7E0EC, rgba(51,47,55,.4)) from a theme nobody here wrote. In an app whose one
      // written rule about neutrals is that they are warm, an unset token is not a neutral choice —
      // it is a different designer's choice, shipped.
      //
      // `secondaryContainer` is the one that actually drew: it fills the selected segment of For
      // you's Catch up / Recommended toggle, in BOTH appearances. (Every Chip in the app overrides
      // its own background, which is why the lavender showed up in exactly one place.) It goes to
      // the app's own selection wash — the token already carrying the "this one is chosen" role —
      // with `textPrimary` on top of it.
      //
      // The `on*` halves below stay on `textPrimary` deliberately, and build_plan.md 30b prescribes
      // changing them to `onPrimary` - do not. Paper reads each pair together (`SegmentedButtons`
      // takes its background from `secondaryContainer` and its foreground from
      // `onSecondaryContainer`), so matched is the whole requirement: `textPrimary` on `hoverWash`
      // is 14.68:1 in light, where `onPrimary` on it would be 1.175:1. That finding was about a Paper
      // `Chip` whose *call site* overrode the fill and the label and left the check glyph reading
      // this token - a pairing broken one level up, fixed by `src/components/AppChip.tsx` colouring
      // its own checkmark. `__tests__/themeContrast.test.ts` holds both figures.
      secondaryContainer: palette.hoverWash,
      onSecondaryContainer: palette.textPrimary,
      primaryContainer: palette.hoverWash,
      onPrimaryContainer: palette.textPrimary,
      tertiaryContainer: palette.hoverWash,
      onTertiaryContainer: palette.textPrimary,
      // MD3 wants three accents; this system has one, plus six status hues that mean things. So
      // `secondary` and `tertiary` collapse onto `primary` deliberately, rather than inventing two
      // colours no designer chose — and emphatically rather than borrowing a status hue, which
      // would leak "One Status, One Color" into controls that carry no status at all.
      secondary: palette.primary,
      onSecondary: palette.onPrimary,
      tertiary: palette.primary,
      onTertiary: palette.onPrimary,
      // The recessed-field token (flat inputs, progress tracks). `background` is what a recessed
      // field already looks like here: warm paper in light, warm near-black in dark.
      surfaceVariant: palette.background,
      // The dialog scrim — see the token's own comment in colors.ts.
      backdrop: palette.backdrop,
    },
    fonts: configureFonts({ config: paperFontConfig }),
  };
}

export const paperTheme = buildTheme(MD3LightTheme, colors);
export const paperDarkTheme = buildTheme(MD3DarkTheme, darkColors);

/** The Paper theme for the current appearance — see app/_layout.tsx. */
export function usePaperTheme() {
  return useIsDark() ? paperDarkTheme : paperTheme;
}
