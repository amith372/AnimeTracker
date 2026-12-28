// Where the capped grid column is wired, read off the source — the three properties that make
// plan 39's fix work, each of which is invisible in a browser until exactly the window width that
// breaks it. (That plan's PRD was deleted 2026-11-23; its text resolves with
// `git show 0475847:prd/25-even-gutters.md`.)
//
// Source-reading rather than rendering, the way __tests__/statusDotSurfaces.test.ts does, because
// all three claims are about two call sites agreeing with each other and with a style object. The
// arithmetic itself is tested properly in __tests__/cardGrid.test.ts; this file only pins that it
// is reached from both grids, with the two properties beside it that it does nothing without.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const screen = readFileSync(join(__dirname, '..', 'app', '(tabs)', 'recommend.tsx'), 'utf8');
/** The card the grid is made of, in its own module since plan 101 step 2 — the two constants the
 * arithmetic reads are declared here and imported by the screen. */
const card = readFileSync(join(__dirname, '..', 'src', 'components', 'WebPosterCard.tsx'), 'utf8');

/**
 * The body of one named style object, and **only** that one — brace-matched rather than sliced
 * forward to the next `}`.
 *
 * Written this way after the slicing version failed its own mutation check: a style declared on one
 * line (`webBandSection: { ... },`) ran forward into the styles after it, so deleting its
 * `width: '100%'` still "passed" on a later style's copy of the same string. A test that cannot
 * fail is worse than no test, and this one guards a property whose absence is invisible until a
 * grid stops wrapping at all.
 */
function styleBody(name: string): string {
  const open = screen.indexOf(`${name}: {`);
  if (open === -1) throw new Error(`no style named ${name}`);
  let depth = 0;
  for (let i = screen.indexOf('{', open); i < screen.length; i++) {
    if (screen[i] === '{') depth++;
    else if (screen[i] === '}' && --depth === 0) return screen.slice(open, i + 1);
  }
  throw new Error(`unterminated style ${name}`);
}

describe('the wide-web card grid is capped in both places it is drawn', () => {
  test('both grids go through the capping hook', () => {
    // Criterion 6: `webCardGrid` is one style used twice — the Catch up band and the Recommended
    // sections — and a fix that reaches one of them is a drift, not a fix. Two uses of the style,
    // two calls of the hook.
    expect(screen.match(/styles\.webCardGrid/g)).toHaveLength(2);
    expect(screen.match(/useCappedGridWidth\(/g)).toHaveLength(3); // one definition, two calls
    expect(screen).toContain('maxWidth: band.maxWidth');
    expect(screen).toContain('maxWidth: column.maxWidth');
  });

  test('each capped box centres itself and keeps an explicit width', () => {
    // The two properties the cap does nothing without, and which this repo has got wrong twice
    // before (see webTabs' and index.tsx's webGridContent's own comments).
    //
    // `alignSelf: 'center'` is what actually moves the leftover: capping a left-aligned box renders
    // pixel-for-pixel what an uncapped one does, since the cards wrap at the same count and the box
    // draws nothing. `width: '100%'` is what stops the box shrink-wrapping to max-content once its
    // alignSelf is no longer 'stretch' — which for a flexWrap row means every card on one line and
    // no wrapping whatsoever.
    for (const style of ['webCatchUpBand', 'webBandSection']) {
      expect(styleBody(style)).toContain("width: '100%'");
      expect(styleBody(style)).toContain("alignSelf: 'center'");
    }
  });

  test('the card width and the gap are the constants the arithmetic reads, not literals', () => {
    // The hook multiplies up WEB_CARD_WIDTH + WEB_CARD_GAP, so a literal left in either style is a
    // second copy of a number that has to match. The symptom of a drift is a grid capped one column
    // short at one window width, which no screenshot would be taken at.
    //
    // ⚠️ **The two constants and the card they size left this screen on 2026-12-28** (plan 101 step
    // 2, `src/components/WebPosterCard.tsx`), and the claim is unchanged: it is still that one
    // declaration feeds both the card's width and the grid's arithmetic. **It is now stronger, not
    // weaker** — the drift this guards against is a second *declaration*, and with the card in a
    // module of its own the screen can only get the numbers by importing them, which the last
    // assertion pins. The card keeps `width:`, the screen keeps `gap:`, because the screen still
    // owns its own grid.
    expect(card).toContain('export const WEB_CARD_WIDTH = 158 + 20;');
    expect(card).toContain('export const WEB_CARD_GAP = 16;');
    expect(card).toContain('width: WEB_CARD_WIDTH,');
    expect(screen).toContain('gap: WEB_CARD_GAP }');
    expect(screen).toContain("import { WebPosterCard, WEB_CARD_GAP, WEB_CARD_WIDTH } from '@/components/WebPosterCard';");
    expect(screen).not.toMatch(/const WEB_CARD_(WIDTH|GAP)\b/);
    // The band's padding is the inset its own cap has to add back, so it is a constant for the same
    // reason.
    expect(screen).toContain('const WEB_BAND_PADDING = 22;');
    expect(screen).toContain('padding: WEB_BAND_PADDING,');
    expect(screen).toContain('useCappedGridWidth(WEB_BAND_PADDING * 2)');
  });

  test('neither grid is capped before it has been measured', () => {
    // A cap computed from a zero width would flash a one-column grid on load, which is worse than
    // the defect being fixed — so the hook returns undefined until onLayout has fired, and the
    // measurement comes from an uncapped wrapper rather than from the capped box itself (which
    // would hold its own cap forever and never grow back with the window).
    expect(screen).toContain('room > 0 ? gridWidthForCards(');
    expect(screen).toContain('onLayout={band.onLayout}');
    expect(screen).toContain('onLayout={column.onLayout}');
  });
});
