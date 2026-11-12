// Contrast guarantees the two palettes have to keep, as arithmetic rather than as a design note.
//
// Why this file exists: `onPrimary` was a hardcoded '#FFFFFF' in the Paper theme for both
// appearances while `primary` lightens from #3B6EA5 to #7BA6D6 in dark. Nobody saw it, because
// app.json pinned `userInterfaceStyle` to "light" and no native build could reach the dark palette
// at all. The moment that string changed, every filled button and active chip would have been
// white-on-pale-blue. A palette is a set of numbers, so the rule it has to satisfy can be checked
// like one — and the next person to adjust a hex finds out immediately rather than on a device.
//
// Every expected figure below is computed from the hexes by hand (WCAG 2.1 relative luminance,
// then (L1+0.05)/(L2+0.05)) and written here as the target, not read back off this implementation.
import { readFileSync } from 'fs';
import { join } from 'path';
import { Platform } from 'react-native';
import { colors, depth, meterSkippedOpacity } from '@/theme/colors';
import { darkColors } from '@/theme/useTheme';

/** WCAG 2.1 relative luminance of an #rrggbb string. */
function luminance(hex: string): number {
  const to = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * to(1) + 0.7152 * to(3) + 0.0722 * to(5);
}

/** WCAG contrast ratio between two #rrggbb strings, 1..21. */
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * An `rgba(r,g,b,a)` wash composited over an opaque `#rrggbb`, as the `#rrggbb` it becomes.
 *
 * Needed because two palette entries are washes rather than hexes, and a wash has no contrast of
 * its own — only the flattened result does, and that result is what the eye is handed.
 */
function flatten(wash: string, over: string): string {
  const parts = wash.replace(/[a-z()\s]/g, '').split(',').map(Number);
  const [r, g, b, a] = parts as [number, number, number, number];
  const ch = (i: number, fg: number) => Math.round(a * fg + (1 - a) * parseInt(over.slice(i, i + 2), 16));
  const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, '0');
  return `#${hex(ch(1, r))}${hex(ch(3, g))}${hex(ch(5, b))}`;
}

describe('luminance/contrast helpers', () => {
  // Anchors with known answers, so a bug in the helpers can't make the real assertions vacuous.
  it('puts black-on-white at the 21:1 ceiling and a colour against itself at the 1:1 floor', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    expect(contrast('#3B6EA5', '#3B6EA5')).toBeCloseTo(1, 5);
  });

  // Same reason, for flatten(): a fully opaque wash is its own colour, and a fully transparent one
  // is the ground. By hand, half of white over black is #808080.
  it('composites a wash at the two ends and at the midpoint', () => {
    expect(flatten('rgba(255,255,255,1)', '#000000')).toBe('#FFFFFF');
    expect(flatten('rgba(255,255,255,0)', '#221C16')).toBe('#221C16');
    expect(flatten('rgba(255,255,255,0.5)', '#000000')).toBe('#808080');
  });
});

describe('content on a primary fill', () => {
  // Derived by hand: L(#3B6EA5) = 0.1481, so white gives 1.05/0.1981 = 5.30:1.
  it('clears AA in light, where onPrimary is white on Control Blue', () => {
    expect(contrast(colors.onPrimary, colors.primary)).toBeCloseTo(5.3, 1);
    expect(contrast(colors.onPrimary, colors.primary)).toBeGreaterThanOrEqual(4.5);
  });

  // Derived by hand: L(#7BA6D6) = 0.3635, L(#17130F) = 0.00682, so 0.4135/0.05682 = 7.28:1.
  it('clears AA in dark, where primary lightens and onPrimary has to go dark to follow', () => {
    expect(contrast(darkColors.onPrimary, darkColors.primary)).toBeCloseTo(7.28, 1);
    expect(contrast(darkColors.onPrimary, darkColors.primary)).toBeGreaterThanOrEqual(4.5);
  });

  // The regression this file was written for. 1.05/0.4135 = 2.54:1 — the figure the design
  // critique reported, kept here as the thing that must never be the shipped pairing again.
  it('would have failed at 2.54:1 had onPrimary stayed white in dark', () => {
    expect(contrast('#FFFFFF', darkColors.primary)).toBeCloseTo(2.54, 1);
    expect(darkColors.onPrimary).not.toBe('#FFFFFF');
  });
});

describe('the hero gradient is appearance-invariant', () => {
  // The hero carries white text, a white back arrow and a white status pill in *both* appearances,
  // so neither stop may move between palettes — which is why the start is its own token and not
  // `primary`. If someone overrides either in darkColors, these two fail.
  it('uses the same two stops in both palettes', () => {
    expect(darkColors.heroGradientStart).toBe(colors.heroGradientStart);
    expect(darkColors.heroGradientEnd).toBe(colors.heroGradientEnd);
  });

  it('does not start at primary, which lightens in dark', () => {
    expect(darkColors.heroGradientStart).not.toBe(darkColors.primary);
  });

  // By hand: L(#3B6EA5) = 0.1481 -> 5.30:1; L(#4778AC) = 0.1776 -> 1.05/0.2276 = 4.61:1.
  // The end stop is the darker constraint of the two, so AA is checked at both ends.
  it('carries white text at AA across both stops', () => {
    expect(contrast('#FFFFFF', colors.heroGradientStart)).toBeCloseTo(5.3, 1);
    expect(contrast('#FFFFFF', colors.heroGradientEnd)).toBeCloseTo(4.61, 1);
    expect(contrast('#FFFFFF', colors.heroGradientEnd)).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps heroMutedText legible on both stops, as large-text AA at minimum', () => {
    // The genres line under a series title. By hand L(#D3E3F3) = 0.752581 and
    // L(#4778AC) = 0.177511, so 0.802581 / 0.227511 = 3.53:1 — over the 3:1 large-text bar, under
    // the 4.5:1 body-text one, which is what "muted" buys and why it is only ever used for that
    // one secondary line.
    expect(contrast(colors.heroMutedText, colors.heroGradientEnd)).toBeCloseTo(3.53, 1);
    expect(contrast(colors.heroMutedText, colors.heroGradientEnd)).toBeGreaterThanOrEqual(3);
  });
});

describe('One Status, One Color', () => {
  // A status that shifted hue between appearances would read as a different status, so the six
  // status hues are the part of the palette that deliberately does not move.
  // These six are exactly the hues statusDotColor maps the six SeriesStatus kinds onto, so the
  // list is the status palette itself rather than a sample of it.
  it('keeps every status hue byte-identical across the two palettes', () => {
    for (const key of ['green', 'amber', 'violet', 'red', 'slate', 'blueAccent'] as const) {
      expect(darkColors[key]).toBe(colors[key]);
    }
  });

  it('keeps the brand mark byte-identical across the two palettes', () => {
    // `brandGradient` is the wordmark beside the "AT" mark, and the mark is the app icon — an icon
    // that changed with the system appearance would be a different icon. This used to be enforced
    // by the gradient living *outside* the palette, which also made the Discover hero light-only
    // by construction (the defect plan 28 step 1 exists to close). It is now a palette entry that
    // is pinned on purpose: left out of darkColors' override list, and held here.
    expect(colors.brandGradient).toHaveLength(3);
    expect(darkColors.brandGradient).toEqual(colors.brandGradient);
  });
});

describe('the brand field, damped in dark', () => {
  // Hand-derived relative luminances, used throughout this block:
  //   light stops  #FF6F61 = 0.334906   #C58FC0 = 0.353175   #4FA3F7 = 0.345639
  //   dark stops   #6E322C = 0.057786   #55394F = 0.054322   #23506F = 0.072422
  //   page (dark)  #17130F = 0.006877
  // The two figures that carry the result, both taken at each palette's BRIGHTEST stop, which is
  // the honest worst case: #C58FC0 against the dark page is 0.403175/0.056877 = 7.09:1, and
  // #23506F against it is 0.122422/0.056877 = 2.15:1. The band is still a raised coloured field;
  // it is no longer what the eye lands on first in a screen whose subject is a grid of cover art.
  // (Note which stop is brightest differs between the palettes — orchid in light, sky in dark —
  // because damping a hue by eye does not preserve their order. Hence `brightest` below rather
  // than a fixed index.)
  const brightest = (stops: readonly string[]) => Math.max(...stops.map(luminance));

  it('is NOT appearance-invariant — which is the entire point of the step', () => {
    expect(darkColors.brandHeroGradient).not.toEqual(colors.brandHeroGradient);
  });

  it('starts from the light stops the mark still uses', () => {
    // The field and the mark part company only in dark. If a future edit re-tints light's band,
    // the mark and the hero it sits above stop matching, and this is where that shows up.
    expect(colors.brandHeroGradient).toEqual(colors.brandGradient);
  });

  it('damps every stop rather than darkening one', () => {
    // A band damped at one stop reads as a gradient into a hole. All three come down together.
    for (let i = 0; i < 3; i += 1) {
      expect(luminance(darkColors.brandHeroGradient[i])).toBeLessThan(luminance(colors.brandHeroGradient[i]));
    }
  });

  it('stops being the brightest thing on the dark page', () => {
    // 7.09:1 before, 2.15:1 after — derived above from the hexes, not read off this palette.
    expect(contrast(colors.brandHeroGradient[1], darkColors.background)).toBeCloseTo(7.09, 1);
    expect(contrast(darkColors.brandHeroGradient[2], darkColors.background)).toBeCloseTo(2.15, 1);
    expect(brightest(darkColors.brandHeroGradient)).toBeLessThan(brightest(colors.brandHeroGradient) / 3);
  });

  it("still carries the hero's white copy at AA on all three dark stops", () => {
    // 1.05/0.107798 = 9.74:1, 1.05/0.104370 = 10.06:1, 1.05/0.122397 = 8.58:1. The hero's title,
    // subtitle, back arrow and status pill are pinned white in both appearances by an explicit
    // written decision, so damping the ground underneath them is only safe if this holds.
    expect(contrast('#FFFFFF', darkColors.brandHeroGradient[0])).toBeCloseTo(9.74, 1);
    expect(contrast('#FFFFFF', darkColors.brandHeroGradient[1])).toBeCloseTo(10.06, 1);
    expect(contrast('#FFFFFF', darkColors.brandHeroGradient[2])).toBeCloseTo(8.58, 1);
    for (const stop of darkColors.brandHeroGradient) {
      expect(contrast('#FFFFFF', stop)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('separates the search well from the band it sits in, in both appearances', () => {
    // The well is the neutral furthest from the band in each appearance, which is why it is white
    // in light and the page's own near-black in dark. Against the mid stop:
    //   light  1.05/0.403175         = 2.60:1
    //   dark   0.104322/0.056877     = 1.83:1
    // and the value it replaced in dark, `surface` #221C16 = 0.012287, managed
    //   0.104322/0.062287 = 1.67:1
    // — a murkier hole than the page itself gives, with none of the page's familiarity.
    expect(contrast(colors.onGradient, colors.brandHeroGradient[1])).toBeCloseTo(2.6, 1);
    expect(contrast(darkColors.onGradient, darkColors.brandHeroGradient[1])).toBeCloseTo(1.83, 1);
    expect(contrast(darkColors.surface, darkColors.brandHeroGradient[1])).toBeCloseTo(1.67, 1);
    expect(contrast(darkColors.onGradient, darkColors.brandHeroGradient[1])).toBeGreaterThan(
      contrast(darkColors.surface, darkColors.brandHeroGradient[1]),
    );
  });

  it('keeps the input text legible on the dark well', () => {
    // Paper reads `onSurface` for the input's own text, which is `textPrimary` in both appearances.
    // #F3EDE4 = 0.852251 against #17130F = 0.006877 is 0.902251/0.056877 = 15.86:1.
    expect(contrast(darkColors.textPrimary, darkColors.onGradient)).toBeCloseTo(15.86, 1);
    expect(contrast(darkColors.textMuted, darkColors.onGradient)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('Muted Ink as a supporting sentence on the page', () => {
  // The token every secondary line on the Library sits in: the header's rollup figure, and — since
  // plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
  // Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
  // landed all five of its steps.
  //
  // plan 14 step 5 — the sentence beside the `Count` scope row that explains why a show carries two
  // numbers. Both registers draw it on `background` (`container` and `webContainer` both set it),
  // so this is the one pair of numbers behind "legible in both appearances", and neither of those
  // lines is large-scale text: 4.5:1 is the floor that applies, not 3:1.
  //
  // Light: #6E6259 = 0.139838 against #F5F1EA = 0.882290 is 0.932290/0.189838 = 4.91... — computed
  // 5.25:1 with the exact luminances below. Dark: #B4A798 = 0.424264 against #17130F = 0.006877 is
  // 0.474264/0.056877 = 8.34... — 7.85:1 exact. Both figures were computed from the hexes before
  // this file was touched, and the assertion is the AA floor plus the exact ratio, so a palette
  // change that keeps it legible but moves it still reports.
  it('clears AA for body text in both appearances', () => {
    expect(contrast(colors.textMuted, colors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(darkColors.textMuted, darkColors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.textMuted, colors.background)).toBeCloseTo(5.25, 1);
    expect(contrast(darkColors.textMuted, darkColors.background)).toBeCloseTo(7.85, 1);
  });
});

describe("Faint Ink's recorded AA shortfall, and the dark value that clears it", () => {
  // DESIGN.md's Faint Ink bullet carries four figures and tells the reader not to re-assert AA
  // "without re-measuring" — while the file itself said, one section down, that "the arithmetic is
  // in __tests__/themeContrast.test.ts, not in this file's prose". It was not: none of the four was
  // pinned here, and two of them had drifted to 3.80 and 4.28 against hexes that compute 3.82 and
  // 4.30. Corrected in the document 2026-11-07 and pinned here, which is where that sentence says
  // the numbers live.
  //
  // The conclusion never moved — both light figures are under 4.5:1 either way — so this is about
  // a document being right rather than about a colour being wrong.
  it('falls short of AA in light, on both light grounds', () => {
    expect(contrast(colors.textFaint, colors.background)).toBeCloseTo(3.82, 1);
    expect(contrast(colors.textFaint, colors.surface)).toBeCloseTo(4.3, 1);
    expect(contrast(colors.textFaint, colors.background)).toBeLessThan(4.5);
    expect(contrast(colors.textFaint, colors.surface)).toBeLessThan(4.5);
  });

  it('clears it in dark, which is the one place dark comes out ahead', () => {
    // The asymmetry DESIGN.md's Dark neutrals row claims, as arithmetic: 4.80 on the page and 4.38
    // on the raised surface. Only the page clears 4.5, so the claim is deliberately narrow — and
    // the `toBeGreaterThan` below is what stops "dark is better here" being carried further than
    // the page it is true of.
    expect(contrast(darkColors.textFaint, darkColors.background)).toBeCloseTo(4.8, 1);
    expect(contrast(darkColors.textFaint, darkColors.surface)).toBeCloseTo(4.38, 1);
    expect(contrast(darkColors.textFaint, darkColors.background)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(darkColors.textFaint, darkColors.surface)).toBeLessThan(4.5);
    expect(contrast(darkColors.textFaint, darkColors.background)).toBeGreaterThan(
      contrast(colors.textFaint, colors.background),
    );
  });
});

describe('the ProgressMeter track and its dimmed skipped slice', () => {
  // The meter's fill is a status hue, and those do not move between appearances (above), so the
  // track underneath is the thing that has to be defined in both — and the only thing that can
  // make a half-full bar unreadable. Three boundaries matter, in descending order of importance:
  // fill-against-track (which is what carries the number), skipped-against-fill (DESIGN.md
  // § "Progress — two forms, and which is which": a skipped entry must look different from a
  // watched one), and track-against-page (so an empty track is visible at all).
  //
  // Hand-derived luminances, used throughout this block:
  //   #DCD2C2 (light track) 0.65204   #4A4034 (dark track)    0.05371
  //   #FFFFFF (light surface) 1.0     #221C16 (dark surface)  0.01228
  //   #F5F1EA (light page)  0.88272   #17130F (dark page)     0.00682
  //   #4FA3F7 (blueAccent)  0.34563   #10B981 (green)         0.36393

  /** Alpha-composites `fg` over `bg` in sRGB, the way a View's `opacity` is drawn over its parent. */
  function blend(fg: string, bg: string, alpha: number): string {
    const channel = (i: number) => {
      const mixed = alpha * parseInt(fg.slice(i, i + 2), 16) + (1 - alpha) * parseInt(bg.slice(i, i + 2), 16);
      return Math.round(mixed).toString(16).padStart(2, '0');
    };
    return `#${channel(1)}${channel(3)}${channel(5)}`;
  }

  it('composites a known tone, so the blend helper cannot make the figures below vacuous', () => {
    // Half-way between black and white is 127.5 -> 128 = #808080, and a fully opaque blend is the
    // foreground untouched.
    expect(blend('#FFFFFF', '#000000', 0.5)).toBe('#808080');
    expect(blend('#4FA3F7', '#DCD2C2', 1)).toBe('#4fa3f7');
  });

  it('separates a status fill from the track, comfortably in dark and only weakly in light', () => {
    // blueAccent is the WATCHED_PARTIAL hue, so this is the boundary on nearly every meter drawn.
    // Light: 0.70204 / 0.39563 = 1.77:1. Dark: 0.39563 / 0.10371 = 3.82:1, clear of the 3:1 WCAG
    // 1.4.11 asks of a graphical object.
    expect(contrast(colors.blueAccent, colors.meterTrack)).toBeCloseTo(1.77, 1);
    expect(contrast(darkColors.blueAccent, darkColors.meterTrack)).toBeCloseTo(3.82, 1);
    expect(contrast(darkColors.blueAccent, darkColors.meterTrack)).toBeGreaterThanOrEqual(3);
    // And green, the WATCHED hue: 0.70204 / 0.41393 = 1.70:1 light, 0.41393 / 0.10371 = 3.99:1 dark.
    expect(contrast(colors.green, colors.meterTrack)).toBeCloseTo(1.7, 1);
    expect(contrast(darkColors.green, darkColors.meterTrack)).toBeCloseTo(3.99, 1);
  });

  it('cannot reach 3:1 in light at any track value, which is why the component also draws a 1px channel', () => {
    // Not a value to tune, a ceiling: the lightest possible track is white, and a mid-tone hue
    // against white is 1.05 / (0.34563 + 0.05) = 2.65:1 — under 3:1 before the track has any
    // colour of its own at all. So the light appearance buys its fill/skipped boundary with the
    // 1px gap in ProgressMeter's track style rather than with contrast. Recorded here as a known
    // bounded limit, the way the white-on-green checkmark below is.
    expect(contrast('#FFFFFF', colors.blueAccent)).toBeCloseTo(2.65, 1);
    expect(contrast(colors.blueAccent, colors.meterTrack)).toBeLessThan(3);
  });

  it('puts the dimmed skipped slice strictly between the fill and the empty track', () => {
    // The skipped slice is the hue at `meterSkippedOpacity` over the track, so what a viewer sees
    // is the composite: #4FA3F7 at 0.4 over #DCD2C2 is (164,191,215) = #a4bfd7, L 0.50118, and
    // over #4A4034 is (76,104,130) = #4c6882, L 0.12969. Both sit between their two neighbours,
    // which is what makes the slice read as "counted, but not watched" rather than as either.
    for (const palette of [colors, darkColors]) {
      const dimmed = blend(palette.blueAccent, palette.meterTrack, meterSkippedOpacity);
      const between = [luminance(palette.blueAccent), luminance(dimmed), luminance(palette.meterTrack)].sort((a, b) => a - b);
      expect(between[1]).toBeCloseTo(luminance(dimmed), 10);
    }
  });

  it('separates the dimmed slice from both neighbours, by more in dark than in light', () => {
    // Light, by hand: against the fill 0.55118 / 0.39563 = 1.39:1, against the track
    // 0.70204 / 0.55118 = 1.27:1 — the narrow range the test above explains, and the reason for
    // the 1px channel. Dark: 0.39563 / 0.17969 = 2.20:1 against the fill and
    // 0.17969 / 0.10371 = 1.73:1 against the track, roughly half a stop better on both sides.
    const light = blend(colors.blueAccent, colors.meterTrack, meterSkippedOpacity);
    expect(contrast(light, colors.blueAccent)).toBeCloseTo(1.39, 1);
    expect(contrast(light, colors.meterTrack)).toBeCloseTo(1.27, 1);
    const dark = blend(darkColors.blueAccent, darkColors.meterTrack, meterSkippedOpacity);
    expect(contrast(dark, darkColors.blueAccent)).toBeCloseTo(2.2, 1);
    expect(contrast(dark, darkColors.meterTrack)).toBeCloseTo(1.73, 1);
  });

  it('keeps an empty track visible on both the page and a card, in both appearances', () => {
    // The meter is drawn on `background` (the phone Detail and Library screens) and on `surface`
    // (the wide-web Detail card, the Library grid card), so it has to show on both. Light:
    // 1.05 / 0.70204 = 1.50:1 on white, 0.93272 / 0.70204 = 1.33:1 on warm paper. Dark:
    // 0.10371 / 0.06228 = 1.67:1 on the raised surface, 0.10371 / 0.05682 = 1.83:1 on the page.
    // Deliberately subtle in light — the same register as the share page's old bar, which used
    // `border` on white at 1.35:1 — because the contrast that carries meaning is the fill's.
    expect(contrast(colors.meterTrack, colors.surface)).toBeCloseTo(1.5, 1);
    expect(contrast(colors.meterTrack, colors.background)).toBeCloseTo(1.33, 1);
    expect(contrast(darkColors.meterTrack, darkColors.surface)).toBeCloseTo(1.67, 1);
    expect(contrast(darkColors.meterTrack, darkColors.background)).toBeCloseTo(1.83, 1);
  });

  it('inverts the track with the neutrals rather than pinning it like a status hue', () => {
    // A track is a neutral — it carries no meaning, so it follows the appearance. This is the
    // mirror image of the One Status, One Color assertion above, and fails if someone "tidies up"
    // by giving the two palettes one shared track value.
    expect(darkColors.meterTrack).not.toBe(colors.meterTrack);
    expect(luminance(darkColors.meterTrack)).toBeLessThan(luminance(darkColors.textPrimary));
    expect(luminance(colors.meterTrack)).toBeLessThan(luminance(colors.surface));
  });
});

describe('the depth scale, measured twice', () => {
  // plan 28 step 2. `shadows` used to be a module const outside `Palette`, so dark could not
  // override it and never got depth steps of its own at all. These are the figures that decided
  // what dark's steps are made of, and the ceiling that ruled out the alternative.
  //
  // Alpha-composites are done with the same `blend` the meter block above uses, re-declared here so
  // the two describes stay independent.
  function blend(fg: string, bg: string, alpha: number): string {
    const channel = (i: number) => {
      const mixed = alpha * parseInt(fg.slice(i, i + 2), 16) + (1 - alpha) * parseInt(bg.slice(i, i + 2), 16);
      return Math.round(mixed).toString(16).padStart(2, '0');
    };
    return `#${channel(1)}${channel(3)}${channel(5)}`;
  }

  it('is inside the palette, so dark can and does override it', () => {
    // The structural assertion, not an aesthetic one: this is the whole token rule at the head of
    // colors.ts, checked. If someone moves `shadows` back out to a module const, dark's values
    // become unreachable and this fails rather than silently shipping one appearance's depth.
    expect(darkColors.shadows).not.toEqual(colors.shadows);
    expect(darkColors.shadows.lg.color).not.toBe(colors.shadows.lg.color);
  });

  it('keeps the geometry appearance-invariant, moving only the cast colour and the ground', () => {
    // Dark's steps are spread from light's, so offsets, blurs, opacities and Android elevations are
    // shared by construction. This is what stops a later "md should float a little higher" from
    // reaching one appearance only — the bug class the whole step exists to close, one level down.
    for (const step of ['sm', 'md', 'lg'] as const) {
      const [light, dark] = [colors.shadows[step], darkColors.shadows[step]];
      expect(dark.offsetY).toBe(light.offsetY);
      expect(dark.blur).toBe(light.blur);
      expect(dark.opacity).toBe(light.opacity);
      expect(dark.elevation).toBe(light.elevation);
      expect(dark.color).not.toBe(light.color);
      expect(dark.ground).not.toBe(light.ground);
    }
  });

  it('cannot move light: all three light grounds are the hex surface already drew', () => {
    // The four call sites that take a ground were `backgroundColor: colors.surface` before this
    // step. Light's grounds are one value, Pure White, so those four are byte-identical and the
    // "light stays byte-identical" criterion is held here rather than by looking at a screen.
    expect(colors.shadows.sm.ground).toBe(colors.surface);
    expect(colors.shadows.md.ground).toBe(colors.surface);
    expect(colors.shadows.lg.ground).toBe(colors.surface);
  });

  it('casts three distinguishable steps in light, which is the measurement dark has to match', () => {
    // The cast composited over Warm Paper at each step's own opacity. By hand: #3A2A1C at 0.07 over
    // #F5F1EA is (232,227,220) = #e8e3dc, L 0.77261 -> 0.93272/0.82261 = 1.13:1; at 0.10,
    // (226,221,213) = #e2ddd5, L 0.72686 -> 1.20:1; at 0.16, (215,209,201) = #d7d1c9, L 0.64265
    // -> 0.93272/0.69265 = 1.35:1.
    const steps = (['sm', 'md', 'lg'] as const).map((s) =>
      contrast(blend(colors.shadows[s].color, colors.background, colors.shadows[s].opacity), colors.background),
    );
    expect(steps[0]).toBeCloseTo(1.13, 1);
    expect(steps[1]).toBeCloseTo(1.2, 1);
    expect(steps[2]).toBeCloseTo(1.35, 1);
  });

  it('would have drawn a halo LIGHTER than the dark page had the light cast carried over', () => {
    // The defect. #3A2A1C sits below Warm Paper but *above* a #17130F page, so compositing it at
    // lg's 0.16 gives (29,23,17) = #1d1711, L 0.00914 against the page's 0.00684 — a glow around
    // every card in the app, in the one appearance nobody had re-measured.
    const glow = blend(colors.shadows.lg.color, darkColors.background, colors.shadows.lg.opacity);
    expect(glow).toBe('#1d1711');
    expect(luminance(glow)).toBeGreaterThan(luminance(darkColors.background));
  });

  it("darkens the page in dark the way it does in light, now that the cast is a true black", () => {
    // #080604 at 0.16 over #17130F is (21,17,13) = #15110d, L 0.00589 — below the page's 0.00684.
    // Asserted per step, because a cast that darkens at lg and lightens at sm would still be a bug
    // and only lg is composited above.
    for (const step of ['sm', 'md', 'lg'] as const) {
      const cast = blend(darkColors.shadows[step].color, darkColors.background, darkColors.shadows[step].opacity);
      expect(luminance(cast)).toBeLessThan(luminance(darkColors.background));
    }
    expect(blend(darkColors.shadows.lg.color, darkColors.background, darkColors.shadows.lg.opacity)).toBe('#15110d');
  });

  it('could not have carried the scale on the cast at all — the ceiling is 1.09:1', () => {
    // The figure behind DESIGN.md § "The dark depth story", and the reason this test exists
    // rather than a comment. A cast can only darken, and the dark page is already near-black: at
    // alpha 1.0 — denser than any shadow would ever be drawn — the warm true black reaches
    // 0.05/0.0019 = 1.09:1 against the page. Light's SHALLOWEST step is 1.13:1. So three steps
    // cannot be cut from the cast in dark at any opacity, which is why the ground carries them.
    //
    // Recorded as a ceiling, not a value to tune: if a later revision tries to buy dark's depth by
    // raising these opacities, this is the arithmetic that says it cannot work.
    const ceiling = contrast(darkColors.shadows.lg.color, darkColors.background);
    expect(ceiling).toBeCloseTo(1.09, 2);
    const lightShallowest = contrast(
      blend(colors.shadows.sm.color, colors.background, colors.shadows.sm.opacity),
      colors.background,
    );
    expect(lightShallowest).toBeCloseTo(1.13, 1);
    expect(ceiling).toBeLessThan(lightShallowest);
  });

  it('gives dark three distinguishable grounds, the top one matching light’s top step', () => {
    // By hand, against the #17130F page (L 0.00684): #221C16 L 0.012285 -> 0.062285/0.056842 =
    // 1.10:1; #2C241C L 0.018811 -> 1.21:1; #382E24 L 0.029221 -> 0.079221/0.056842 = 1.39:1.
    // That top figure is light lg's 1.35:1 matched, so the scale reads the same height in both.
    const page = darkColors.background;
    expect(contrast(darkColors.shadows.sm.ground, page)).toBeCloseTo(1.1, 2);
    expect(contrast(darkColors.shadows.md.ground, page)).toBeCloseTo(1.21, 2);
    expect(contrast(darkColors.shadows.lg.ground, page)).toBeCloseTo(1.39, 2);
    const lightTop = contrast(
      blend(colors.shadows.lg.color, colors.background, colors.shadows.lg.opacity),
      colors.background,
    );
    expect(contrast(darkColors.shadows.lg.ground, page)).toBeGreaterThanOrEqual(lightTop);
  });

  it('separates each dark step from the step below it, not just from the page', () => {
    // The edge case DESIGN.md § "The dark depth story" names: a card has to be distinguishable
    // from a dialog, not only from the page. By hand: #2C241C against #221C16 is
    // 0.068811/0.062285 = 1.10:1, and #382E24 against #2C241C is 0.079221/0.068811 = 1.15:1.
    // Strictly climbing, so a card can never be level with the dialog over it.
    expect(contrast(darkColors.shadows.md.ground, darkColors.shadows.sm.ground)).toBeCloseTo(1.1, 2);
    expect(contrast(darkColors.shadows.lg.ground, darkColors.shadows.md.ground)).toBeCloseTo(1.15, 2);
    const ls = [darkColors.background, darkColors.shadows.sm.ground, darkColors.shadows.md.ground, darkColors.shadows.lg.ground].map(luminance);
    expect(ls).toEqual([...ls].sort((a, b) => a - b));
  });

  it('anchors the dark scale on the surface hex that was already signed off', () => {
    // sm's ground is dark's own `surface`, unchanged — so only md and lg are new values, and the
    // mobile Library row and For-you card that already drew `surface` in dark did not move either.
    expect(darkColors.shadows.sm.ground).toBe(darkColors.surface);
  });

  it('resolves a step to the shadow props the platform wants, from the same four numbers', () => {
    // The `shadow*`-vs-`boxShadow` split (the debt this step was told to pay in the same sitting).
    // Native keeps `shadow*`, which is still correct on iOS; web gets `boxShadow`, which retires
    // react-native-web's deprecation warning on every dev run.
    //
    // Web renders identically across the change by construction: rnw's own `createBoxShadowValue`
    // builds `<offsetX> <offsetY> <shadowRadius> rgba(...)` from exactly these values, with
    // `(a * opacity).toFixed(2)` for the alpha — so the declaration below is the one it emitted.
    const originalOS = Platform.OS;
    try {
      (Platform as unknown as { OS: string }).OS = 'ios';
      expect(depth(colors.shadows.md)).toEqual({
        shadowColor: '#3A2A1C',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 14,
        elevation: 6,
      });
      (Platform as unknown as { OS: string }).OS = 'web';
      expect(depth(colors.shadows.md)).toEqual({ boxShadow: '0px 4px 14px rgba(58,42,28,0.10)', elevation: 6 });
      // And dark's cast reaches the web declaration too — the point of the move into `Palette`.
      expect(depth(darkColors.shadows.lg)).toEqual({ boxShadow: '0px 14px 34px rgba(8,6,4,0.16)', elevation: 14 });
    } finally {
      (Platform as unknown as { OS: string }).OS = originalOS;
    }
  });

  it('emits no shadow* prop on web, which is the whole point of the split', () => {
    // Asserted as absence rather than as presence: the deprecation fires on `shadowColor`,
    // `shadowOffset`, `shadowOpacity` OR `shadowRadius` being present at all, so a resolver that
    // helpfully kept them "for native" would re-introduce the warning it was written to remove.
    const originalOS = Platform.OS;
    try {
      (Platform as unknown as { OS: string }).OS = 'web';
      for (const palette of [colors, darkColors]) {
        for (const step of ['sm', 'md', 'lg'] as const) {
          expect(Object.keys(depth(palette.shadows[step])).sort()).toEqual(['boxShadow', 'elevation']);
        }
      }
    } finally {
      (Platform as unknown as { OS: string }).OS = originalOS;
    }
  });
});

describe('white still works where it was deliberately left in place', () => {
  // Two groups of literals were *not* converted, and these are the figures that justify that.
  // primaryDark: a near-black in light, a raised warm surface in dark — white reads on both.
  it('keeps white legible on primaryDark in both appearances (the active filter chips)', () => {
    expect(contrast('#FFFFFF', colors.primaryDark)).toBeGreaterThanOrEqual(4.5);
    // By hand: L(#7A6A58) = 0.15152, so 1.05/0.20152 = 5.21:1.
    expect(contrast('#FFFFFF', darkColors.primaryDark)).toBeCloseTo(5.21, 1);
    expect(contrast('#FFFFFF', darkColors.primaryDark)).toBeGreaterThanOrEqual(4.5);
  });

  // The other half of that squeeze, and the finding it fixes (build_plan.md 22b): a *fill* is a
  // non-text control, so 1.4.11 asks 3:1 of it against what it sits on. At the old #3B322A the
  // selected chip was 1.35:1 against `surface` — present only in its label going white, which is
  // one cue doing the work of two, on the Library's primary control and on the share page.
  //
  // Both bounds are asserted, because they pull against each other: raising the fill until it
  // reads against the surface is the same move as pushing white off it. #7A6A58 sits inside the
  // window (L = 0.15152, where white-at-4.5 caps L at 0.18333 and surface-at-3 floors it at
  // 0.13687); a value outside it fails one of these two tests rather than neither.
  it('makes a selected chip visible as a fill in dark, not only as white text', () => {
    // By hand: L(#221C16) = 0.01229, so 0.20152/0.06229 = 3.24:1 against the surface it sits on,
    // and 0.20152/0.05682 = 3.55:1 against the page behind that.
    expect(contrast(darkColors.primaryDark, darkColors.surface)).toBeCloseTo(3.24, 1);
    expect(contrast(darkColors.primaryDark, darkColors.surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(darkColors.primaryDark, darkColors.background)).toBeCloseTo(3.55, 1);
    // The figure this replaced, kept so it cannot come back unnoticed.
    expect(contrast('#3B322A', darkColors.surface)).toBeCloseTo(1.35, 1);
  });

  // The Catch up band's ground, the other half of 22b. It is the one token here whose value is an
  // `rgba()` rather than a hex, so the figure is of the *composite*: the wash flattened onto the
  // page it is drawn over, which is what a viewer's eye is given.
  it('keeps the Catch up band visible in both appearances, at about the same strength', () => {
    // By hand, 0.05 of #57422D over #F5F1EA = #EDE8E1 (L = 0.80107), against the page's
    // L = 0.86386: 0.91386/0.85107 = 1.07:1. And 0.05 of #FFFFFF over #17130F = #231F1B
    // (L = 0.01376), against the page's L = 0.00682: 0.06376/0.05682 = 1.12:1.
    expect(colors.bandTint).toBe('rgba(87,66,45,0.05)');
    expect(darkColors.bandTint).toBe('rgba(255,255,255,0.05)');
    expect(contrast(flatten(colors.bandTint, colors.background), colors.background)).toBeCloseTo(1.07, 1);
    expect(contrast(flatten(darkColors.bandTint, darkColors.background), darkColors.background)).toBeCloseTo(1.12, 1);
    // The bug it fixes: the light wash, left unoverridden, is all but invisible on the dark page —
    // which is what the band did until 2026-10-23, taking the grouping with it. By hand, 0.05 of
    // #57422D over #17130F = #1A1511 (L = 0.00817), giving 0.05817/0.05682 = 1.02:1 — a band that
    // is there in the stylesheet and not on the screen.
    expect(contrast(flatten(colors.bandTint, darkColors.background), darkColors.background)).toBeCloseTo(1.02, 2);
  });

  it('keeps the checkbox tick legible on green, which is the same hue in both', () => {
    // SquareCheckbox draws a white check on a colors.green fill. By hand L(#10B981) = 0.363931,
    // giving 1.05 / 0.413931 = 2.54:1. That is below body-text AA *and* below the 3:1 WCAG 1.4.11
    // asks of a graphical object — a real pre-existing finding, but not this step's to fix: it is
    // identical in both appearances (green is a status hue, and One Status, One Color pins it), so
    // dark mode neither caused it nor worsens it. Asserted as a known, bounded value so that a
    // future tweak to green cannot quietly make it worse while nobody is looking.
    expect(contrast('#FFFFFF', colors.green)).toBeCloseTo(2.54, 1);
    expect(darkColors.green).toBe(colors.green);
  });
});

// The glyph beside the label, which the rest of this file measured and this describe block does not.
//
// The finding (build_plan.md 30b) was that a selected chip's checkmark was invisible in light:
// Paper resolved an unstyled `Chip`'s check to `theme.colors.onSecondaryContainer`, which
// `src/theme/theme.ts` routes to `palette.textPrimary`, while five call sites overrode the chip's
// *fill* to `primaryDark` and its *label* to white and left the icon alone. Near-black on
// near-black. The assertion at "keeps white legible on primaryDark" above covered the label and
// stopped there, which is exactly how a glyph goes unmeasured for three assessments.
//
// What fixed it was not re-routing the token. It was `src/components/AppChip.tsx` (30a): the app's
// chips are no longer Paper Chips, and AppChip colours its own check to the same value as the label
// beside it, chosen by the same `tone` prop. So the two cannot drift apart - the pairing is
// structural, and these cases are the arithmetic that says the structure is sound.
describe('a selected chip’s checkmark, on each of the two fills it can sit on', () => {
  // AppChip: `tone="primary"` takes `colors.onPrimary`, `tone="primaryDark"` takes '#FFFFFF' - the
  // label's colour in both cases. The figures are therefore the label figures, which is the point;
  // they are repeated here against the glyph so that a future change to one and not the other
  // fails rather than merely looking slightly off on a screenshot.
  it('reads on the Control Blue fill the status chips use, in both appearances', () => {
    // Same pair as 'content on a primary fill' above: 5.30:1 light, 7.28:1 dark.
    expect(contrast(colors.onPrimary, colors.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(darkColors.onPrimary, darkColors.primary)).toBeGreaterThanOrEqual(4.5);
  });

  it('reads on the primaryDark fill the filter chips use, in both appearances', () => {
    // By hand: L(#26201B) = 0.01524, so 1.05/0.06524 = 16.09:1 in light. Dark is the 5.21:1 above.
    expect(contrast('#FFFFFF', colors.primaryDark)).toBeCloseTo(16.09, 1);
    expect(contrast('#FFFFFF', colors.primaryDark)).toBeGreaterThanOrEqual(4.5);
    expect(contrast('#FFFFFF', darkColors.primaryDark)).toBeGreaterThanOrEqual(4.5);
  });

  // The figure the finding reported, kept so that the condition it describes cannot return without
  // a red suite. By hand: L(#1F1A16) = 0.01088 against L(#26201B) = 0.01524, so
  // 0.06524/0.06088 = 1.07:1 - a mark that is in the render tree and not on the screen.
  it('records the 1.07:1 the unstyled Paper check actually had', () => {
    expect(contrast(colors.textPrimary, colors.primaryDark)).toBeCloseTo(1.07, 2);
  });
});

// Why `onSecondaryContainer` was *not* re-routed, which is the other half of 30b and the less
// obvious half.
//
// The finding prescribed `theme.ts:56`/`:58` → `palette.onPrimary`. That would have been right for
// a chip whose fill the call site had overridden - and wrong for the token's only live consumer.
// Paper reads `secondaryContainer` and `onSecondaryContainer` as a *pair*
// (`SegmentedButtons/utils.ts`: background is `theme.colors.secondaryContainer`, foreground is
// `checkedColor ?? theme.colors.onSecondaryContainer`, and no call site here passes `checkedColor`).
// theme.ts sets both halves, so the pair is matched and reads; it was the chips that broke the
// pairing by overriding one half at the call site, and 30a removed every one of those.
//
// So the prescribed change would have taken the one control that does read the token - the Catch up
// / Recommended toggle on app/(tabs)/recommend.tsx - from 14.68:1 to 1.175:1 in light: the same bug,
// moved. These cases hold the pairing and record that counterfactual, because the plan file names
// the wrong fix and a later reader will find it there.
describe('the MD3 container tokens stay paired with their own fill', () => {
  // The *routing* is read out of theme.ts and the values out of the palettes, which is the only
  // version of this that bites. A case asserting `contrast(colors.textPrimary, colors.hoverWash)`
  // would restate today's routing as its own premise and then pass whatever theme.ts did next -
  // and a change to theme.ts is precisely the failure this guards. Importing the built theme would
  // be better still, but theme.ts pulls src/theme/fonts.ts and its font binaries, which jest-expo
  // does not resolve; the source is the next-best handle on the same fact.
  const themeSource = readFileSync(join(__dirname, '..', 'src/theme/theme.ts'), 'utf8');

  /** Which palette entry theme.ts assigns to an MD3 slot, e.g. 'secondaryContainer' → 'hoverWash'. */
  const routeOf = (slot: string): string => {
    const found = new RegExp(`^\\s*${slot}: palette\\.(\\w+),`, 'm').exec(themeSource);
    if (!found) throw new Error(`theme.ts no longer routes ${slot} to a palette entry`);
    return found[1];
  };

  const valueIn = (palette: typeof colors | typeof darkColors, slot: string): string =>
    (palette as unknown as Record<string, string>)[routeOf(slot)];

  it('keeps the selected segment of the Catch up / Recommended toggle legible', () => {
    // The one control in the app that reads the pair: Paper's SegmentedButtons takes its background
    // from `secondaryContainer` and its foreground from `checkedColor ?? onSecondaryContainer`, and
    // no call site here passes `checkedColor`.
    //
    // By hand: L(#1F1A16) = 0.01088, L(#E9EDF3) = 0.84363, so 0.89363/0.06088 = 14.68:1 light.
    // And L(#F3EDE4) = 0.85224, L(#2A3541) = 0.03420, so 0.90224/0.08420 = 10.72:1 dark.
    expect(contrast(valueIn(colors, 'onSecondaryContainer'), valueIn(colors, 'secondaryContainer')))
      .toBeCloseTo(14.68, 1);
    expect(contrast(valueIn(darkColors, 'onSecondaryContainer'), valueIn(darkColors, 'secondaryContainer')))
      .toBeCloseTo(10.72, 1);
  });

  it('is what the prescribed 30b fix would have broken', () => {
    // By hand: 1.05/0.89363 = 1.175:1 in light, and 0.08420/0.05682 = 1.482:1 in dark. Both worse
    // than the 1.07:1 the finding set out to fix, on a control that was never part of it.
    expect(contrast(colors.onPrimary, colors.hoverWash)).toBeCloseTo(1.175, 3);
    expect(contrast(darkColors.onPrimary, darkColors.hoverWash)).toBeCloseTo(1.482, 3);
  });

  // The structural claim the two cases above rest on, stated once over every pair the theme sets:
  // an `on*Container` token is the readable foreground of the `*Container` beside it, not of some
  // other fill a call site happens to have painted. A re-route of either half, or a fourth pair
  // added later, has to come past this.
  it.each([
    ['secondaryContainer', 'onSecondaryContainer'],
    ['primaryContainer', 'onPrimaryContainer'],
    ['tertiaryContainer', 'onTertiaryContainer'],
  ])('pairs %s with %s', (fillSlot, onSlot) => {
    for (const palette of [colors, darkColors]) {
      const fill = valueIn(palette, fillSlot);
      const on = valueIn(palette, onSlot);
      // Both have to be hexes for the ratio to mean anything - a wash would need flattening first.
      expect(`${on} ${fill}`).toMatch(/^#[0-9A-Fa-f]{6} #[0-9A-Fa-f]{6}$/);
      expect(contrast(on, fill)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
