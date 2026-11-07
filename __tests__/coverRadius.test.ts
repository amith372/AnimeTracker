// The cover-art shape rule, as arithmetic rather than as a design note.
//
// Why this file exists: before `coverRadius`, thirteen screens each picked their own corner radius
// for the same object, and the mapping was not even monotonic in size — a 104px hero cover took 16
// while a 158px card cover took 12 and the largest cover in the app (200px) took 12 too. The rule
// replacing them is three bands over a scale that already existed, so it can be checked like one,
// and the next person who adds a cover site finds out immediately whether it is in band.
//
// Every expected value below is read off the rule's own statement — sm under 72, md through 140,
// lg above — and off `radii`, not off what the function returned.
import { coverRadius, radii } from '@/theme/colors';

describe('coverRadius', () => {
  // The five list-thumb widths the app actually draws, all of them under the 72 boundary.
  it.each([44, 48, 56, 64, 71])('gives a %ipx thumb the small radius', (width) => {
    expect(coverRadius(width)).toBe(radii.sm);
  });

  // The band's own edges, stated rather than implied: 72 is the first md width, 140 the last.
  it('switches to medium at exactly 72 and stays there through 140', () => {
    expect(coverRadius(72)).toBe(radii.md);
    expect(coverRadius(140)).toBe(radii.md);
  });

  // The two mid-sized covers in the app. Both moved when the rule landed — the Discover tile up
  // from 8, the two hero covers down from 16 — which is the whole point of having one rule.
  it.each([104, 110])('gives a %ipx cover the medium radius', (width) => {
    expect(coverRadius(width)).toBe(radii.md);
  });

  // 141 is the first lg width; 150 (the wide Detail hero), 158 (the For-you card, before its
  // concentric override) and 200 (the entry popup) are the real ones above it.
  it.each([141, 150, 158, 200])('gives a %ipx cover the large radius', (width) => {
    expect(coverRadius(width)).toBe(radii.lg);
  });

  // The band edges are the three scale steps and nothing else — a fourth value here would mean a
  // one-off literal had crept back in under the rule's name.
  it('only ever returns a value from the radius scale', () => {
    const produced = new Set([0, 1, 71, 72, 140, 141, 400].map(coverRadius));
    expect([...produced].sort((a, b) => a - b)).toEqual([radii.sm, radii.md, radii.lg]);
  });
});

// The one site the width rule does not govern. The For-you card insets its cover 10px inside a
// 16-radius card, and concentric curves want outer minus inset. Derived from those two numbers,
// not from the component: 16 - 10 = 6, where the width rule would have said 16.
describe('the For-you card override', () => {
  it('is the concentric value, which is not what the width rule would give', () => {
    expect(radii.lg - 10).toBe(6);
    expect(coverRadius(158)).not.toBe(radii.lg - 10);
  });
});
