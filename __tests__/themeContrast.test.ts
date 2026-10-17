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
import { colors, logoGradient } from '@/theme/colors';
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
