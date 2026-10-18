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
import { colors, logoGradient, meterSkippedOpacity } from '@/theme/colors';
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

describe('luminance/contrast helpers', () => {
  // Anchors with known answers, so a bug in the helpers can't make the real assertions vacuous.
  it('puts black-on-white at the 21:1 ceiling and a colour against itself at the 1:1 floor', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 1);
    expect(contrast('#3B6EA5', '#3B6EA5')).toBeCloseTo(1, 5);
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

  it('keeps the brand gradient out of the palette entirely, so it cannot drift', () => {
    expect(logoGradient).toHaveLength(3);
    expect(Object.values(colors)).not.toContain(logoGradient[0]);
  });
});

describe('the ProgressMeter track and its dimmed skipped slice', () => {
  // The meter's fill is a status hue, and those do not move between appearances (above), so the
  // track underneath is the thing that has to be defined in both — and the only thing that can
  // make a half-full bar unreadable. Three boundaries matter, in descending order of importance:
  // fill-against-track (which is what carries the number), skipped-against-fill (criterion 3 of
  // prd/6-draw-the-rollup.md: a skipped entry must look different from a watched one), and
  // track-against-page (so an empty track is visible at all).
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

describe('white still works where it was deliberately left in place', () => {
  // Two groups of literals were *not* converted, and these are the figures that justify that.
  // primaryDark: a near-black in light, a raised warm surface in dark — white reads on both.
  it('keeps white legible on primaryDark in both appearances (the active filter chips)', () => {
    expect(contrast('#FFFFFF', colors.primaryDark)).toBeGreaterThanOrEqual(4.5);
    // By hand: L(#3B322A) = 0.0338, so 1.05/0.0838 = 12.5:1.
    expect(contrast('#FFFFFF', darkColors.primaryDark)).toBeCloseTo(12.5, 1);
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
