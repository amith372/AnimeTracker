// The app mark's shape rule, as arithmetic rather than as a design note.
//
// Why this file exists: `AtLogoMark` drew one object at six roundnesses. The radius was
// `size * (radii.md / 40)` — a flat 0.3 of the side — so seven call sites at six sizes produced
// 7.8, 10.2, 10.8, 14.4, 19.2 and 22.8, not one of them a value on the `radii` scale, and the
// denominator `40` was the component's own default size, which no call site passes. `markRadius`
// replaces it with three bands over that scale plus one new step, so it can be checked like
// `coverRadius` is, and the next person who adds a mark site finds out immediately whether their
// size is in band. This file is deliberately that file's shape — see `__tests__/coverRadius.test.ts`.
//
// plan 48's PRD was deleted 2026-11-23, its last check (X) having cleared.
// Its criteria and q numbers — cited four times below — resolve with
// `git show 6e2c568:prd/34-one-mark-six-roundnesses.md`, its final revision,
// written by that plan's step 7.
//
// **Every expected value below is read off the rule's own statement** — `xs` under 32, `sm` from 32
// to under 72, `md` through 140, `lg` above — and off `radii`, never off what the function
// returned. A test written by reading the implementation records whatever the implementation does,
// passes in full, and keeps passing the day the implementation is wrong.
import { readFileSync } from 'fs';
import { join } from 'path';
import { coverRadius, markRadius, radii } from '@/theme/colors';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

describe('markRadius bands', () => {
  // The one site below the first boundary, and the boundary's own inside edge.
  it.each([26, 31])('gives a %ipx mark the extra-small radius', (size) => {
    expect(markRadius(size)).toBe(radii.xs);
  });

  // Each band edge stated rather than implied: 32 is the first `sm` size, 71 the last.
  it('switches to small at exactly 32 and stays there through 71', () => {
    expect(markRadius(32)).toBe(radii.sm);
    expect(markRadius(71)).toBe(radii.sm);
  });

  // The sites between the two boundaries, including the 36 both Library registers now share. 34 is
  // kept in this list although nothing draws it any more (plan 48 step 5 collapsed it into 36):
  // it is the band's evidence that collapsing the pair was free, since both values land on `sm`.
  it.each([34, 36, 48, 64])('gives a %ipx mark the small radius', (size) => {
    expect(markRadius(size)).toBe(radii.sm);
  });

  it('switches to medium at exactly 72 and stays there through 140', () => {
    expect(markRadius(72)).toBe(radii.md);
    expect(markRadius(140)).toBe(radii.md);
  });

  // The login screen, the largest size the app draws.
  it('gives the 76px login mark the medium radius', () => {
    expect(markRadius(76)).toBe(radii.md);
  });

  it('switches to large above 140', () => {
    expect(markRadius(141)).toBe(radii.lg);
  });

  // The band edges are four scale steps and nothing else. A fifth value here would mean a one-off
  // literal had crept back in under the rule's name — which is exactly what the rule replaced.
  it('only ever returns a value from the radius scale', () => {
    const produced = new Set([0, 1, 31, 32, 71, 72, 140, 141, 400].map(markRadius));
    expect([...produced].sort((a, b) => a - b)).toEqual([radii.xs, radii.sm, radii.md, radii.lg]);
  });
});

describe('the rule cannot cut the artwork', () => {
  // plan 48's success criterion 1, pinned as the property that implies it rather than by decoding an
  // image. Measured against assets/mark.webp with that document's own definition of ink (luminance
  // < 100, 29,955 pixels): corner fractions of 0.08, 0.107, 0.158, 0.20 and 0.25 clip ZERO ink
  // pixels, and 0.30 clips 48. So 0.25 is the largest fraction measured safe, and it is the bound.
  //
  // **Why the bound and not the pixel count.** Re-running that measurement on this machine returned
  // 29,458 ink pixels rather than 29,955 — a 1.7% difference in WebP decode, with the clip counts
  // themselves reproducing exactly. Plan 57 learned the same thing and took a tolerance. An
  // absolute ink total asserted here would fail on a different decoder while the rule stayed
  // correct, and putting an image decoder in the unit-test path was declined (plan 48 q6 option b).
  const SAFE_FRACTION = 0.25;

  it.each([
    [26, radii.xs],
    [34, radii.sm],
    [36, radii.sm],
    [48, radii.sm],
    [64, radii.sm],
    [76, radii.md],
  ])('keeps a %ipx mark within the safe corner fraction', (size, expected) => {
    expect(markRadius(size)).toBe(expected);
    expect(markRadius(size) / size).toBeLessThanOrEqual(SAFE_FRACTION);
  });

  // The two statements the bound is worth nothing without: the fraction it replaces was above the
  // line, and the smallest pre-existing token would still have been above it at the smallest site.
  it('is a real tightening at the site the old formula cut', () => {
    expect(26 * (radii.md / 40)).toBeCloseTo(7.8, 5);
    expect(26 * (radii.md / 40) / 26).toBeGreaterThan(SAFE_FRACTION);
    expect(radii.sm / 26).toBeGreaterThan(SAFE_FRACTION);
    expect(radii.xs / 26).toBeLessThanOrEqual(SAFE_FRACTION);
  });

  // The old rule's denominator, named so the reason it was wrong survives the deletion: 40 was
  // AtLogoMark's own default size, and no call site passes it.
  //
  // Asserted structurally rather than by searching for the old expression, because that component's
  // header now *quotes* the old formula to explain why it went — so a bare text search for it finds
  // the explanation and fails. What cannot be true of a file that still computes a radius from the
  // scale is that it does not import the scale.
  it('no longer takes its denominator from a size nothing draws', () => {
    const mark = read('src/components/AtLogoMark.tsx');
    expect(mark).toContain('borderRadius: markRadius(size)');
    expect(mark).not.toContain('borderRadius: size * (radii.md / 40)');
    expect(mark).not.toContain('import { radii }');
  });
});

describe('six is two different numbers', () => {
  // radii.xs and the For-you card's cover radius are both 6 and must not be merged. The card insets
  // its cover 10px inside a 16-radius card, and concentric curves want outer minus inset — so that
  // 6 is a subtraction the Cover-Art Shape Rule names as one of its two exceptions, while radii.xs
  // is a scale step. Rewriting the first as the second changes no pixel and deletes the reason.
  it('agree in value', () => {
    expect(radii.xs).toBe(6);
    expect(radii.lg - 10).toBe(6);
  });

  // ⚠️ **The site moved on 2026-12-28 and the claim did not** (plan 101 step 2): the card this is
  // about left `app/(tabs)/recommend.tsx` for `src/components/WebPosterCard.tsx`, taking its cover
  // radius with it, because the radius is card geometry and not screen geometry. The assertion
  // follows the subtraction rather than the file — which is the same move plan 97 step 3 had to make
  // when the Library's only tab role changed files.
  it('stays written as the subtraction at the site that means it concentrically', () => {
    const card = read('src/components/WebPosterCard.tsx');
    expect(card).toContain('const WEB_CARD_COVER_RADIUS = radii.lg - 10;');
    expect(card).not.toContain('WEB_CARD_COVER_RADIUS = radii.xs');
    // And it is not left behind in the screen as a second copy nothing reads.
    expect(read('app/(tabs)/recommend.tsx')).not.toContain('const WEB_CARD_COVER_RADIUS');
  });

  // The cover rule gained no band when the scale gained a step: its smallest value is still `sm`,
  // so nothing that draws cover art silently moved when `xs` was added for the mark.
  it('and the cover rule never returns the new step', () => {
    const covers = [0, 1, 26, 44, 71, 72, 104, 140, 158, 200, 400].map(coverRadius);
    expect(covers).not.toContain(radii.xs);
    expect(new Set(covers).size).toBe(3);
  });
});

describe('the sizes the app actually draws', () => {
  // plan 48 q6 option (c). The band assertions above are only meaningful over the real call sites,
  // so the call sites are pinned here the way __tests__/consentBeforeSignup.test.ts pins the
  // privacy notice's size={64}: a later edit then has to come through this file deliberately
  // instead of quietly putting a mark in a band nobody checked.
  const sites: Array<[string, number[]]> = [
    ['app/onboarding/login.tsx', [76]],
    ['app/onboarding/privacy.tsx', [64]],
    ['app/s/[slug].tsx', [48, 26]],
    ['app/(tabs)/index.tsx', [36, 36]],
    ['src/components/web/WebSidebar.tsx', [36]],
  ];

  /** How many times a file draws the mark at one exact size. Counted rather than merely found,
   * because after plan 48 step 5 one file draws it twice at the same size, and `toContain` cannot
   * tell one of those from two. */
  const occurrences = (source: string, size: number): number =>
    source.split(`<AtLogoMark size={${size}} />`).length - 1;

  it.each(sites)('%s draws the mark at the sizes this file checks', (file, sizes) => {
    const source = read(file);
    const wanted = new Map<number, number>();
    for (const size of sizes) wanted.set(size, (wanted.get(size) ?? 0) + 1);
    for (const [size, count] of wanted) {
      expect(occurrences(source, size)).toBe(count);
    }
  });

  // plan 48 step 5 / q4. The Library header drew 34 on the wide register and 36 on the
  // narrow one — same role, same screen, two pixels apart, with no comment at either site saying
  // why. Pinned as one size so the pair cannot drift apart again silently; the radius was never at
  // stake, since both values fall in the `sm` band.
  it('draws every header-role mark at one size', () => {
    const header = read('app/(tabs)/index.tsx');
    expect(occurrences(header, 36)).toBe(2);
    expect(header).not.toContain('<AtLogoMark size={34} />');
    expect(occurrences(read('src/components/web/WebSidebar.tsx'), 36)).toBe(1);
  });

  it('draws it nowhere else, and never at the dead default', () => {
    // The default `size = 40` is what the old formula's denominator came from. Nothing passes it,
    // and nothing calls the component bare either — if something ever does, 40 lands in the `sm`
    // band and this test is where that gets noticed.
    const drawn = sites.flatMap(([, sizes]) => sizes);
    expect(drawn).toHaveLength(7);
    expect(drawn).not.toContain(40);
    for (const [file] of sites) {
      expect(read(file)).not.toContain('<AtLogoMark />');
    }
  });
});
