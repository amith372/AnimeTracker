// Runtime theming — the light/dark switch, and the one helper every screen's StyleSheet goes
// through.
//
// The problem this solves: a module-level `StyleSheet.create({ ... colors.background ... })` reads
// its token values *at import time*, so the palette is frozen before React ever renders and no
// amount of re-rendering can change it. `makeStyles` below moves that call behind a hook while
// keeping the style bodies byte-identical — the factory's parameter is named `colors`, so it
// shadows the module import and nothing inside the braces has to change.
//
// Palettes are built once per appearance and cached, not rebuilt per render: there are exactly two,
// and a fresh StyleSheet on every render would defeat RN's style registry.
import { useMemo } from 'react';
import { StyleSheet, useColorScheme, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { colors as lightColors, type DepthScale } from './colors';

// Same keys as the light palette, but each value widened. `colors` is declared `as const`, so a
// bare `typeof lightColors` would type every entry as its own literal hex and the dark palette
// could only ever repeat the light one.
//
// The three-stop gradients widen to a readonly 3-tuple rather than to `readonly string[]`, because
// expo-linear-gradient's `colors` prop is typed `readonly [ColorValue, ColorValue, ...ColorValue[]]`
// — an array type would compile here and fail at every call site instead.
//
// `shadows` is the one entry that is not a colour but a small object of them, so it is named rather
// than inferred: widening it by shape (`extends { sm: unknown }`) would silently catch the next
// nested token too, and this type is the thing standing between a drawing colour and a second
// appearance. Keyed by name, a new nested token has to come here and say what it is.
export type Palette = {
  [K in keyof typeof lightColors]: K extends 'shadows'
    ? DepthScale
    : (typeof lightColors)[K] extends readonly [string, string, string]
      ? readonly [string, string, string]
      : string;
};

/**
 * The dark appearance — the same warm register with its values inverted, not a different design.
 *
 * What moves and what doesn't:
 *   - The NEUTRALS invert: warm paper becomes warm near-black, warm ink becomes warm off-white.
 *     They stay *warm* (browns, not blue-greys), because a cool-grey dark theme under a warm light
 *     one reads as two different apps rather than one app at two times of day.
 *   - `primary` lightens. Control Blue at #3B6EA5 is tuned for contrast against near-white; on a
 *     dark ground it falls under 4.5:1 for text and reads muddy for fills. Lightening it is what
 *     keeps it the same *role*, and it moves further from MyAnimeList's navy rather than toward it,
 *     so the Borrowed-Blue Ban is satisfied more comfortably here than in light.
 *   - The six STATUS hues do not change at all. One Status, One Color is about meaning, and a
 *     status that shifts hue between appearances would be a different status. They were picked at
 *     mid-saturation and all clear 3:1 against the dark surface as 7-8px dots beside a text label.
 *   - `heroGradientEnd`, `heroMutedText` and `brandGradient` don't change either: they sit on
 *     saturated colour, or they *are* the mark, which is the same in both appearances.
 *   - `brandHeroGradient` IS damped, and is the one thing here that moves for a reason other than
 *     the neutrals inverting — see its override below.
 */
export const darkColors: Palette = {
  ...lightColors,
  primary: '#7BA6D6',
  // Dark's `primary` is a light blue, so content on it has to go dark rather than white — the warm
  // near-black of the page, which computes 7.3:1 against #7BA6D6 where white computed 2.54:1.
  onPrimary: '#17130F',
  // The inverted-surface token. In light it's a near-black used *behind* white text; in dark that
  // job is done by a raised warm surface instead, or the inversion would vanish into the page.
  //
  // **Raised from #3B322A, which was that sentence written down but not carried out.** At #3B322A
  // the fill computed 1.35:1 against `surface` - a selected chip whose selection was readable only
  // in its label flipping white, on the Library's primary control and on the one page strangers
  // read. #7A6A58 computes 3.24:1 against `surface` and 3.55:1 against `background`, clearing the
  // 3:1 floor a non-text control has to meet, while white on it still computes 5.21:1 and clears AA
  // for the label. That squeeze is the whole constraint: white-on-fill at 4.5:1 caps the fill's
  // luminance at 0.1833 and fill-on-surface at 3:1 floors it at 0.1369, so the value has to sit in
  // that band - #7A6A58 is at 0.1515. Still warm, because the register is warm; the lift is in
  // lightness, not in hue.
  primaryDark: '#7A6A58',
  background: '#17130F',
  surface: '#221C16',
  border: '#3A3128',
  textPrimary: '#F3EDE4',
  textMuted: '#B4A798',
  textFaint: '#8D8071',
  checkboxUnchecked: '#544A3E',
  // Selection wash: a desaturated blue lifted off the warm ground, same "this one is chosen" role
  // the light wash has.
  hoverWash: '#2A3541',
  coverPlaceholder: 'rgba(255,255,255,0.07)',
  // Light ink over the dark page, the same inversion `coverPlaceholder` makes one line up. Composited
  // over `background` this is #231F1B at 1.13:1, against light's #EDE8E1 at 1.08:1 - a hair stronger
  // on purpose, because the band's depth step is a #080604 shadow on a near-black page and does
  // almost nothing there, so the fill carries more of the separation than it does in light.
  bandTint: 'rgba(255,255,255,0.05)',
  // The meter track inverts with the neutrals: a warm tone lifted off the dark surface, not the
  // light track darkened. Worth noting that dark is the *better* appearance for this component —
  // a mid-tone status hue against a near-black track clears 3:1, where against warm paper it
  // cannot (the arithmetic is in __tests__/themeContrast.test.ts).
  meterTrack: '#4A4034',
  // The brand field, damped — the fix for the one thing in the 37-frame capture set that was
  // brightest by a wide margin. Same three hues, same journey: measured off the light stops, each
  // hue is held to within ~5 degrees (coral 5 degrees -> 5, orchid 308 -> 313, sky 209 -> 205) while
  // lightness and chroma both come down hard. Against the #17130F page, measured at each palette's
  // brightest stop, the band goes from 7.09:1 to 2.15:1 — still unmistakably a raised, coloured
  // field, and no longer the first thing the eye lands
  // on in a screen whose subject is a grid of cover art. White hero copy still clears AA on all
  // three stops with room to spare (9.7 / 10.1 / 8.6:1); the arithmetic is in
  // __tests__/themeContrast.test.ts, derived from the hexes rather than read back off this file.
  brandHeroGradient: ['#6E322C', '#55394F', '#23506F'],
  // The well inside that band. It goes the other way from light's white for the same reason light
  // went white: it is the neutral furthest from the band it sits in. Against the mid stop that is
  // 1.83:1, where dark's own `surface` (#221C16) managed 1.67:1 and read as a murky hole rather
  // than an input — which is the "void punched in a coral field" this token exists to close.
  onGradient: '#17130F',
  // ── The depth scale, re-measured for a near-black page ──────────────────────
  // Two things move, and the geometry is deliberately not one of them: `sm`/`md`/`lg` keep light's
  // offsets, blurs, opacities and Android elevations by being spread from it, so a later change to
  // how far `md` floats reaches both appearances instead of one. Only the cast colour and the
  // ground are overridden.
  //
  //   The CAST goes to a warm *true* black. `#3A2A1C` is below warm paper but above a `#17130F`
  //   page, so compositing it at `lg`'s 0.16 gave `#1D1711` — a halo LIGHTER than the page the card
  //   sits on, which reads as a glow around every card in the app. `#080604` is the same warm hue
  //   taken below the page (its channels hold `#3A2A1C`'s 1 : 0.75 : 0.5 ratio), so the cast darkens
  //   in dark exactly as it does in light. The opacities are untouched: the cast draws the edge, and
  //   it is the GROUND that carries the scale here, so there was nothing to buy by raising them.
  //
  //   The GROUNDS are the three steps, climbing off the page the way MD3's dark elevation does.
  //   `sm` is dark's own `surface` unchanged, so the scale is anchored on the value already checked
  //   and only `md` and `lg` are new. Against the page they measure 1.10 / 1.21 / 1.39, and each is
  //   1.10–1.15 off the step below it; `lg` lands on light `lg`'s 1.35 almost exactly. Why the
  //   ground and not the cast is colors.ts's `shadows` comment, and the arithmetic — including the
  //   1.09:1 ceiling that rules the cast out — is in __tests__/themeContrast.test.ts.
  //
  // theme.ts maps these same three onto Paper's `elevation.level1/2/3`, so a Paper dialog and a
  // hand-rolled card cannot land on different steps.
  shadows: {
    sm: { ...lightColors.shadows.sm, color: '#080604', ground: '#221C16' },
    md: { ...lightColors.shadows.md, color: '#080604', ground: '#2C241C' },
    lg: { ...lightColors.shadows.lg, color: '#080604', ground: '#382E24' },
  },
};

/** The palette matching the system appearance. Defaults to light when the OS reports nothing. */
export function useThemeColors(): Palette {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkColors : lightColors;
}

/** True when the dark appearance is active — for the handful of places that need a boolean rather
 * than a colour (status-bar style, gradient stops, image placeholders). */
export function useIsDark(): boolean {
  return useColorScheme() === 'dark';
}

// Mirrors the (unexported) shape StyleSheet.create constrains against. Typing the values as a bare
// `object` instead widens every literal — `flexDirection` infers as `string` rather than its union
// — and every style prop then fails to assign.
type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Turns a stylesheet into a hook. Usage:
 *
 *   const useStyles = makeStyles((colors) => ({ card: { backgroundColor: colors.surface } }));
 *   // inside a component:
 *   const styles = useStyles();
 *
 * The factory parameter is deliberately named `colors` at every call site so the existing style
 * bodies compile untouched — converting a screen is a two-line change around its stylesheet, not a
 * rewrite of every value inside it.
 */
export function makeStyles<T extends NamedStyles<T> | NamedStyles<Record<string, unknown>>>(
  factory: (colors: Palette) => T & NamedStyles<T>,
) {
  // Built lazily and kept: two appearances, two stylesheets, for the life of the process.
  let light: T | undefined;
  let dark: T | undefined;
  return function useStyles(): T {
    const scheme = useColorScheme();
    return useMemo(() => {
      if (scheme === 'dark') {
        dark ??= StyleSheet.create(factory(darkColors));
        return dark;
      }
      light ??= StyleSheet.create(factory(lightColors));
      return light;
    }, [scheme]);
  };
}
