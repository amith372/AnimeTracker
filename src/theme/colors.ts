import { Platform, type ViewStyle } from 'react-native';

// Design tokens from the approved AnimeTracker design doc (claude.ai/design project
// "Anime tracker app design", turn 3 "3a" — the light-slate-body/green-ticks/soft-blue-header
// direction, which matches the base interactive prototype the doc converged on). Kept out of
// src/domain/ deliberately: that layer is pure business logic with zero presentation awareness
// (see statusLabel.ts, which is labels-only, no color) — colors are a UI concern and belong here.
//
// The neutrals are warm — paper and ink, not fog and slate. That is where all of the system's
// temperature lives, and deliberately the only place: a neutral carries no meaning, so warming one
// costs nothing semantically, while `primary` and the six status hues are left byte-identical
// because re-tinting those would change what the app *says*. Control Blue additionally sits on the
// safe side of DESIGN.md's Borrowed-Blue Ban — warming it would drift toward MyAnimeList's own
// navy, which is contractual rather than taste (CLAUDE.md guardrail #4).
//
// Note `textMuted` is deliberately no longer the same hex as `slate`, which it used to double as:
// on warm paper a cool slate body text is precisely what reads as unconverted. See DESIGN.md.
//
// ── The token rule ───────────────────────────────────────────────────────────
// **Anything with a colour in it lives in `Palette`; nothing that draws lives in a module const
// beside it.**
//
// This is a structural rule, not a tidiness preference. `useTheme.ts` builds the dark appearance as
// a spread of `Palette` and overrides the keys that move — so a colour declared *outside* that type
// cannot be overridden, cannot be re-checked when a second appearance is added, and is therefore
// light-only **by construction rather than by choice**. That is not a bug someone introduced; it is
// the one shape of bug this file can have, and it is how the brand gradient came to paint the single
// brightest field in the app onto a near-black page in dark (DESIGN.md's Token Rule).
//
// The corollary is that a palette entry may be *deliberately* appearance-invariant — `heroGradientStart`
// and `brandGradient` both are — but it has to say so, in `useTheme.ts`, by being left out of the
// override list on purpose. Pinned is a decision; unreachable is an accident.
//
// The last known violation, `shadows`, was closed on 2026-10-22: the depth scale is `colors.shadows`
// below, inside the type, and dark overrides it. It had been the same defect in the same shape — a
// module const that draws, so dark never got its own depth steps — and the move came with the three
// dark steps that made the move worth making. There is no open violation left; a grep for a
// module-level colour beside this object should return only `meterSkippedOpacity` (a number), `radii`,
// `spacing` and `layout`, none of which carry a colour.
//
// ── Light and dark ───────────────────────────────────────────────────────────
// `colors` below is the LIGHT palette and is still the direct export, so anything reading a token
// outside a React render (and any not-yet-converted screen) keeps working unchanged. Screens that
// should follow the system appearance read the active palette through `useThemeColors()` /
// `makeStyles()` in ./useTheme.ts instead; `darkColors` there is this object with only the
// neutrals and `primary` swapped.
/**
 * One step of the depth scale, as *data* rather than as style props.
 *
 * It is data for two reasons. The platform split below needs the numbers in order to emit either
 * shape, and `__tests__/themeContrast.test.ts` needs the cast colour and the ground as hexes in
 * order to do arithmetic on them — a step already flattened into `boxShadow: '0px 4px 14px rgba(…)'`
 * can only be string-matched, which would have let the dark halo that started all this through.
 *
 * `ground` is the surface a card at this step sits on, and it is the half of the step that carries
 * the dark scale — see the `shadows` comment below. It is read explicitly at the four call sites
 * that are real surfaces (`backgroundColor: colors.shadows.md.ground`) and deliberately *not*
 * folded into the spread: six of the ten call sites are a gradient, a cover wrapper or Paper's
 * Searchbar, all of which bring their own ground, and a key that silently overrode theirs in one
 * appearance only is precisely the kind of trap this plan keeps finding.
 */
export type DepthStep = {
  /** The cast shadow's colour. Never pure grey — see `shadows` below. */
  color: string;
  /** Vertical offset. Light comes from above, so there is no horizontal one. */
  offsetY: number;
  /** Blur radius, in the same units CSS `box-shadow` takes — see `depth()`. */
  blur: number;
  opacity: number;
  /** Android's own elevation, which ignores the shadow props entirely. */
  elevation: number;
  /** The ground a surface at this step draws. */
  ground: string;
};

export type DepthScale = { sm: DepthStep; md: DepthStep; lg: DepthStep };

/**
 * What `depth()` returns: the shadow props and nothing else.
 *
 * Deliberately a narrow `Pick` rather than `ViewStyle`. Two of the ten call sites spread a step into
 * a style that lands on an `expo-image` — `ImageStyle` has no `overflow: 'scroll'`, so returning the
 * whole of `ViewStyle` widens those styles out of assignability and fails the typecheck. Narrow also
 * says the true thing: this function contributes six keys, not a stylesheet.
 */
export type DepthStyle = Pick<
  ViewStyle,
  'shadowColor' | 'shadowOffset' | 'shadowOpacity' | 'shadowRadius' | 'boxShadow' | 'elevation'
>;

export const colors = {
  primary: '#3B6EA5',
  primaryDark: '#26201B',
  // Readable content *on* a `primary` fill. Split out of the Paper theme, where it was a hardcoded
  // '#FFFFFF' for both appearances: `primary` lightens to #7BA6D6 in dark, so white on it computes
  // 2.54:1 and every filled button, active chip and NEW badge was illegible the moment native dark
  // mode was switched on. Overridden in `darkColors`, so it is a palette value and not a constant.
  onPrimary: '#FFFFFF',
  // Start stop of the *Series Detail / Preview* hero banner's blue gradient — not to be confused
  // with `brandHeroGradient` below, which is the three-stop brand field on Discover and For you.
  // Start stop of the hero banner's gradient. **Deliberately its own token rather than `primary`**,
  // which is what the three hero call sites used to pass: `primary` lightens in dark, which would
  // have dragged the gradient's first half to #7BA6D6 and put the white hero title, back arrow and
  // status pill at the same 2.54:1 — in the most prominent surface in the app. The hero carries
  // white content in both appearances, so the colour under it must not move either. Pinned by
  // simply never being overridden in `darkColors`, the same way `heroGradientEnd` already is.
  heroGradientStart: '#3B6EA5',
  // End stop of the Series Detail/Preview hero banner's gradient (heroGradientStart -> this) — a
  // close-but-distinct blue from `primary`, named so it stops being a magic hex duplicated across
  // app/series/[id].tsx, app/series/preview.tsx, and src/components/web/DetailHeroCard.tsx.
  heroGradientEnd: '#4778AC',
  // Muted text *on* the blue hero gradient — the genres line under a series title. A pale tint of
  // the gradient rather than a grey, which would go muddy on colour. Named for the same reason
  // heroGradientEnd was: it was hand-typed as #D3E3F3 in three files.
  heroMutedText: '#D3E3F3',
  green: '#10B981',
  amber: '#F59E0B',
  violet: '#8B5CF6',
  red: '#D2493C',
  slate: '#64748B',
  blueAccent: '#4FA3F7',
  // Warm paper, not fog white — the single most load-bearing value in the swap.
  background: '#F5F1EA',
  // Cards stay pure white: on a warm ground it reads as a lit surface rather than
  // another shade of the same beige, and it's what gives the new shadows something
  // to lift off.
  surface: '#FFFFFF',
  border: '#E6DDCF',
  // The unfilled part of a ProgressMeter track. Its own token rather than `border`, which the
  // share page's old inline bar borrowed: a hairline between two surfaces and a 5px channel a
  // fill runs along are different jobs, and this one wants to stay legible against *both*
  // `surface` (the wide-web Detail card, the Library grid card) and `background` (the phone
  // Detail and Library screens), while a border only ever has to show on one of them. Light is a
  // touch lighter than `border` deliberately: the contrast that actually carries the number is
  // fill-against-track, not track-against-page. Figures in __tests__/themeContrast.test.ts.
  meterTrack: '#DCD2C2',
  textPrimary: '#1F1A16',
  textMuted: '#6E6259',
  textFaint: '#857868',
  checkboxUnchecked: '#D3C7B6',
  amberTint: 'rgba(245,158,11,.14)',
  // Restrained colorize pass (impeccable `colorize`, "Calm and precise" dosage): formalizes a wash
  // that was already being hand-typed as '#EEF3F8' in a couple of places (WebSidebar's active nav
  // row, Library's active web filter row) and extends it as the one hover/press feedback color for
  // pressable rows/cards — an "action, focus, selection" role, not decoration.
  // Stays primary-tinted rather than going warm-neutral: this wash marks *selection*, and a
  // selected row that reads as "slightly beiger beige" stops communicating anything. Rebalanced
  // toward the warm ground so it doesn't sit on the page like a cold patch.
  hoverWash: '#E9EDF3',
  // A soft primary-tinted wash standing in for a missing/loading cover image, replacing a flat
  // neutral-gray placeholder — same restrained-colorize pass. Only for surfaces sitting directly on
  // Fog White/Pure White; the gradient hero banners already tint their own cover placeholder
  // (rgba(255,255,255,0.15)) and are left alone.
  coverPlaceholder: 'rgba(87,66,45,0.08)',
  // The tinted ground of the wide-web Catch up band - the one structural device that groups that
  // half of the screen, and the field the brand-gradient top edge sits on. A token rather than the
  // `rgba(87,66,45,0.05)` it was hand-typed as, for the reason the Token Rule exists: a colour
  // declared outside `Palette` cannot be overridden, so on a #17130F page the band rendered as
  // nothing and took the grouping with it. Deliberately faint in both appearances - the cards on
  // top of it need a calm ground, and the band also carries a 1px `border` and a depth step. The
  // arithmetic, against each appearance's own `background`, is in __tests__/themeContrast.test.ts.
  bandTint: 'rgba(87,66,45,0.05)',
  // The app icon's own gradient, as the wordmark draws it (src/components/web/WebSidebar.tsx).
  // **Pinned in both appearances on purpose**: this is the mark, and the mark is the app icon
  // (DESIGN.md's **Control Blue** entry, use 1) — an icon that changes with the system appearance is a different icon.
  // The "AT" mark itself is assets/mark.webp - the store icon's own artwork, cut to drawn size
  // (src/components/AtLogoMark.tsx) - and cannot drift at all; this token is the wordmark beside
  // it, which has to match it.
  brandGradient: ['#FF6F61', '#C58FC0', '#4FA3F7'],
  // The same three hues as a large *field* — the Discover hero and the For-you catch-up band.
  // Its own token rather than a second reader of `brandGradient` precisely because the two roles
  // part company in dark: a mark 36px across can be full-chroma anywhere, where a 200px-tall band
  // of it on a #17130F page was by a wide margin the brightest area in the whole capture set. Same
  // split, same reason, as `heroGradientStart` being its own token rather than `primary`.
  brandHeroGradient: ['#FF6F61', '#C58FC0', '#4FA3F7'],
  // The ground of an input that sits *on* a brand field, where neither `surface` nor `background`
  // is right: in light the band is bright, so the well is white; in dark the band is damped, so the
  // well is the page's own near-black. Both readings are "the neutral furthest from the band", one
  // decision with two values — which is the whole point of it being a token. Read by AppSearchbar's
  // `onGradient` prop. In light this resolves to #FFFFFF, which is what `surface` already drew.
  onGradient: '#FFFFFF',
  // The dialog scrim — `shadows`' warm near-black #3A2A1C at 40%, which is the opacity MD3's own
  // scrim uses. Paper's unthemed default is rgba(51,47,55,0.4), a cool violet-grey, and when a
  // dialog is open it is the largest single colour field in the app: the one place a cool neutral
  // could not be argued as too small to matter (DESIGN.md's ban on cool greys).
  backdrop: 'rgba(58,42,28,0.4)',
  /**
   * The depth scale. Works *with* the hairline border and the background/surface contrast, never
   * instead of them — see DESIGN.md's Depth-With-Borders rule. Spread through `depth()`, which
   * resolves each step to the style props the platform actually wants.
   *
   * Every step carries a vertical offset and a soft blur: light comes from above, so a shadow falls
   * below. A zero-offset shadow is a glow, which is decoration pretending to be depth.
   *
   * The cast colour is warm near-black, not pure black. Grey shadows on a warm ground read as dirt;
   * tinting the shadow toward the surface it falls on is what keeps depth looking like light rather
   * than smudge.
   *
   * ── Why `ground` exists, and why light's three are the same hex ───────────────
   * **In light the scale is cast light; in dark it is raised ground.** That is not two designs, it
   * is the one measurement the arithmetic allows. A shadow can only darken what is behind it, and
   * the dark page is already `#17130F` — so the darkest a *fully opaque* true-black cast can take it
   * is 1.09:1, which is shallower than light's *shallowest* step (`sm`, at 1.13:1). Three steps
   * cannot be cut out of a 1.00–1.09 band. Raising the ground instead has the whole range: the three
   * dark grounds sit at 1.10 / 1.21 / 1.39 against the page, and `lg`'s 1.39 is light `lg`'s 1.35
   * matched. The figures, and that 1.09 ceiling, are derived by hand in
   * `__tests__/themeContrast.test.ts` (DESIGN.md § "The dark depth story" — MD3 surface steps,
   * which is what MD3 itself does in dark and for this reason).
   *
   * So light's three grounds are all `#FFFFFF`, the hex `surface` already drew at every one of those
   * call sites: one decision with two readings, the same shape `onGradient` has. Light cannot move.
   *
   * The cast does not go away in dark — it is still what draws a surface's *edge*. It only stops
   * being a glow. See `darkColors` in useTheme.ts for the one value that moves and why.
   */
  shadows: {
    /** Resting surfaces that should separate from the page without announcing themselves. */
    sm: { color: '#3A2A1C', offsetY: 1, blur: 3, opacity: 0.07, elevation: 2, ground: '#FFFFFF' },
    /** Cards you can pick up — poster cards, list rows, the searchbar. */
    md: { color: '#3A2A1C', offsetY: 4, blur: 14, opacity: 0.1, elevation: 6, ground: '#FFFFFF' },
    /** The one or two things per screen that sit above everything else, Paper's dialogs included. */
    lg: { color: '#3A2A1C', offsetY: 14, blur: 34, opacity: 0.16, elevation: 14, ground: '#FFFFFF' },
  },
} as const;

/**
 * `#rrggbb` plus an alpha, as the `rgba()` string a CSS `box-shadow` takes.
 *
 * Two decimals, no spaces, deliberately: that is character-for-character what react-native-web's own
 * `normalizeColor` emitted for these steps (it does `(a * opacity).toFixed(2)`), so the declaration
 * `depth()` writes on web is the declaration the deprecated path wrote. Matching its formatting is
 * how "light does not move" is true of the stylesheet and not merely of the rendering.
 */
function rgba(hex: string, alpha: number): string {
  const ch = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `rgba(${ch(1)},${ch(3)},${ch(5)},${alpha.toFixed(2)})`;
}

/**
 * Resolves one depth step to the shadow style props the running platform wants, which are not the
 * same props.
 *
 * `shadow*` is still the correct API on native iOS; react-native-web deprecated it and warns on
 * every dev run ("shadow* style props are deprecated. Use boxShadow"), which is the warning this
 * function retires. It is a split rather than a swap for that reason — a find-and-replace to
 * `boxShadow` would have given up iOS.
 *
 * **Web renders byte-identically across the change**, which matters because light must not move:
 * react-native-web's own `createBoxShadowValue` builds `<offsetX> <offsetY> <shadowRadius> rgba(…)`
 * from exactly these four values, mapping `shadowRadius` straight onto the CSS blur radius. Emitting
 * that string ourselves from the same numbers produces the same declaration, minus the warning.
 *
 * `elevation` rides along on both, because Android draws its own shadow from it and ignores the rest.
 */
export function depth(step: DepthStep): DepthStyle {
  const { color, offsetY, blur, opacity, elevation } = step;
  if (Platform.OS === 'web') {
    return { boxShadow: `0px ${offsetY}px ${blur}px ${rgba(color, opacity)}`, elevation };
  }
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: offsetY },
    shadowOpacity: opacity,
    shadowRadius: blur,
    elevation,
  };
}

/**
 * How far the skipped slice of a meter track is dimmed from the full status hue
 * (DESIGN.md § "Progress — two forms, and which is which": dimmed, not hatched — a real hatch
 * would mean react-native-svg, which is not a dependency, or an image shim per track in a
 * FlatList over the whole library).
 *
 * Lives here with the palette rather than inside the component because the contrast test has to
 * read it: the tone a viewer actually sees is this opacity composited over `meterTrack`, so the
 * figure is only checkable against the number the component draws with.
 *
 * 0.4 sits near the midpoint of the hue-to-track range, which is the most distinguishable a single
 * intermediate tone can be from both of its neighbours. In light that range is narrow (a mid-tone
 * fill on warm paper), so the component also leaves a 1px channel between the two slices — see
 * ProgressMeter.
 */
export const meterSkippedOpacity = 0.4;

// `xs` was added by plan 48 step 4 for one reason, recorded because the number alone does not say
// it: the 26px share-page brand row is the only site in the app where `sm` 8 is too *large* a
// fraction of the object it rounds. 8/26 is 0.308, and the mark's artwork starts losing ink above
// a ~0.25 fraction (see markRadius below), so the smallest existing token clipped the picture.
// Plan 48's success criterion 2 permits extending the scale rather than writing a one-off, and
// this is that extension. **Plan 48's PRD was deleted 2026-11-23, its last check (X) having
// cleared; its criteria and q numbers — cited three times in this file — resolve with
// `git show 6e2c568:prd/34-one-mark-six-roundnesses.md`, its final revision.**
//
// **It collides in value with a number that must stay derived.** The For-you card's cover radius is
// `radii.lg - 10` = 6, the *concentric* value (outer − inset) that the Cover-Art Shape Rule names
// as one of its two exceptions — and `__tests__/coverRadius.test.ts` pins it as that subtraction on
// purpose. Do not rewrite it as `radii.xs`: the pixels would be identical and the documented reason
// would be gone. Same number, two meanings, and only one of them is a scale step.
export const radii = { xs: 6, sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;

/**
 * The cover-art corner radius, as a function of how wide the cover is drawn.
 *
 * Before this existed the thirteen cover sites carried four radii with no relationship to size: a
 * 104px hero cover took 16 while a 158px card cover took 12 and the 200px popup took 12 too, and
 * one site wrote a raw `8` rather than naming the token. The same object drawn at three
 * roundnesses reads as three objects, so the radius is derived here and nowhere else.
 *
 * The bands are the scale, not new numbers: `sm` for list thumbs, `md` for the mid-sized covers a
 * row or a tile shows, `lg` for grids, heroes and the popup. `CoverImage` applies it; a caller
 * passes an explicit radius only where the width rule cannot speak — a cover clipped by its parent
 * (radius 0), or one inset in a rounded container, where concentricity (outer − inset) wins.
 */
export function coverRadius(width: number): number {
  if (width < 72) return radii.sm;
  if (width <= 140) return radii.md;
  return radii.lg;
}

/**
 * The app mark's corner radius, as a function of how large the mark is drawn.
 *
 * The Cover-Art Shape Rule's reasoning, applied to a second object — *the same object drawn at
 * three roundnesses reads as three objects* — because `AtLogoMark` was drawing it at **six**.
 * Before this, the radius was `size * (radii.md / 40)`, a flat 0.3 of the side, which produced
 * 7.8, 10.2, 10.8, 14.4, 19.2 and 22.8 across seven call sites: six values, none of them on the
 * scale, and the Scale-First Rule broken six times (plan 48). The `40` in that expression was this
 * component's own default `size`, **which no call site passes** — so the fraction was anchored to a
 * size the app never draws.
 *
 * It is deliberately a *separate* function from `coverRadius` rather than a reuse of it: that
 * rule's own comment and `DESIGN.md` both say it is the cover-art rule applied by `CoverImage`
 * alone, so widening it would have made two documents false to save one function (plan 48 q2).
 * The band *boundaries* are `coverRadius`'s, which is what keeps this from inventing numbers.
 *
 * **Why `xs` exists at the bottom, since this is the only caller that needs it.** The radius has to
 * stay at or below about a quarter of the side or it cuts into the artwork: measured against
 * `assets/mark.webp`, corner fractions up to 0.25 clip zero ink pixels and 0.30 clips 48 of them.
 * `sm` 8 at the 26px share-page brand row is 0.308 — above the line, and *worse* than the 0.3
 * formula it replaces. `xs` 6 is 0.231 and clips nothing. Every other site clears 0.25 on `sm`
 * or `md`, so the lowest band exists for exactly one call site and is cheaper than exempting it.
 *
 * The `> 140` band cannot be reached by any size the app draws today (the largest is the login
 * screen's 76). It is kept so this reads as the same rule as `coverRadius` rather than a lookup
 * table with a hole where its third band would be, and its edge is pinned by a test regardless.
 */
export function markRadius(size: number): number {
  if (size < 32) return radii.xs;
  if (size < 72) return radii.sm;
  if (size <= 140) return radii.md;
  return radii.lg;
}
export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;

/**
 * Widths a layout is capped at, where the cap is a design decision rather than a measurement.
 *
 * `onboardingColumn` is the four onboarding screens' measure. Those screens set only padding, so
 * on a 1920px browser every text field and pill button was drawn ~1870px wide — a pill that wide
 * reads as a banner with its label adrift in the middle, and the privacy notice ran to roughly 260
 * characters a line. 480 minus the 16px gutters leaves 448 of content: ~64 characters at
 * `bodyMedium`'s 14px, which is inside the 45–75 a line should hold, and a form column the width
 * of the Discover searchbar's existing cap rather than a fifth unrelated number. Settled with an
 * $impeccable run, 2026-10-14 — the form and the prose share one number because the prose is set
 * at 14px, where a wider column would overrun the measure rather than improve it.
 *
 * `reviewColumn` is the reconcile review surface's (app/reconcile.tsx). Deliberately **not**
 * `onboardingColumn`: prd/5-reconcile-at-scale.md §5 says a surface that lives in the app
 * permanently is not onboarding and should follow the Library's width rules instead. But the
 * Library's wide-web rule is a poster grid, and this screen is a list of rows whose checkbox has to
 * stay beside the title it belongs to rather than a monitor's width from it — the exact bug the
 * onboarding column was introduced to fix. So it is capped, one step wider at 720: a row here
 * carries cover art, a title, a status line, a drawn meter and a two-button action row, which 448
 * of content cannot hold without wrapping the buttons under each other on every show.
 *
 * Not gated on `useIsWideWeb`: the same style is already correct on a phone, where the cap simply
 * never binds, so there is no second layout to keep in step.
 */
export const layout = { onboardingColumn: 480, reviewColumn: 720 } as const;

/**
 * The floor every touch target in the app is drawn to, in dp.
 *
 * **48, not 44.** Android's Material guidance sets 48dp and iOS's HIG sets 44pt, and Android is the
 * only platform verified on a real device here (see CLAUDE.md, "What this is"), so the taller of the
 * two floors is the one that gets met. The 4dp costs one row of rhythm and buys a target that is
 * correct on both platforms instead of one that is correct on one.
 *
 * It is a single exported number rather than a literal per site because a literal per site is how
 * the same fix landed on one of two adjacent styles three separate times (build_plan.md 30a): the
 * wide-web sibling two lines under the mobile one, the two filter rows beside the genre row that
 * was lifted, and a row whose `minHeight` was cancelled by its content container's `alignItems`.
 * `AppChip` applies it last in its own style array so a call site cannot lower it; the handful of
 * targets that are not chips — a text link, a nav row, a menu row — name this constant directly.
 */
export const minTouchTarget = 48;
