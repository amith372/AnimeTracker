import { gridColumnsForCards, gridWidthForCards } from '@/domain/cardGrid';

// The wide-web poster card's real numbers, so the figures below are the ones the screens actually
// run: `webCard`'s width is the 158px cover column plus a 10px gutter each side
// (src/components/WebPosterCard.tsx, where the card and both constants moved in plan 101 step 2),
// and `webCardGrid`'s gap is 16 (app/(tabs)/recommend.tsx, which still owns its own grid).
const CARD = 158 + 20;
const GAP = 16;
// 178 + 16. Every expected value below is this times a whole number of columns, less one gap.
const PITCH = CARD + GAP;

describe('gridWidthForCards', () => {
  test('returns the available width unchanged when it fits a whole number of columns', () => {
    // Five columns cost 5 x 178 = 890 of card plus 4 x 16 = 64 of gap, so 954 is an exact fit.
    // Nothing is left over, and the grid must not shrink by a column through the + gap term:
    // floor((954 + 16) / 194) = floor(970 / 194) = 5 exactly.
    expect(gridWidthForCards(954, CARD, GAP)).toBe(954);
    expect(954).toBe(PITCH * 5 - GAP);
  });

  test('drops a column one pixel below an exact fit', () => {
    // floor((953 + 16) / 194) = floor(969 / 194) = 4, since 194 x 5 = 970 > 969.
    // Four columns cost 4 x 178 = 712 plus 3 x 16 = 48, which is 760.
    expect(gridWidthForCards(953, CARD, GAP)).toBe(760);
  });

  test('keeps the column one pixel above an exact fit, and gives the pixel back', () => {
    // floor((955 + 16) / 194) = floor(971 / 194) = 5, so the box is still the five-column 954 and
    // the single leftover pixel stays outside it.
    expect(gridWidthForCards(955, CARD, GAP)).toBe(954);
  });

  test('floors at one column when the room is narrower than a single card', () => {
    // floor((177 + 16) / 194) = floor(193 / 194) = 0, which would make the formula hand back
    // 194 x 0 - 16 = -16. One column instead: a lone 178px card, overflowing by 1px exactly as it
    // does today.
    expect(gridWidthForCards(177, CARD, GAP)).toBe(CARD);
  });

  test('floors at one column for a zero measurement', () => {
    // What a first paint hands in before onLayout has fired. The call site renders uncapped for
    // that frame rather than using this, but the function must still answer a width rather than a
    // negative number: floor(16 / 194) = 0, floored to 1, so 194 - 16 = 178.
    expect(gridWidthForCards(0, CARD, GAP)).toBe(CARD);
  });

  test('a 1440px window: Recommended caps to six columns', () => {
    // 1440 window - 232 sidebar (WEB_SIDEBAR_WIDTH) - 48 webContainer inset = 1160 available.
    // floor((1160 + 16) / 194) = floor(1176 / 194) = 6, since 194 x 7 = 1358 > 1176.
    // Six columns cost 6 x 178 = 1068 plus 5 x 16 = 80, which is 1148 — leaving 12px over.
    expect(gridWidthForCards(1440 - 232 - 48, CARD, GAP)).toBe(1148);
  });

  test('a 1440px window: Catch up caps to five columns, one fewer than Recommended', () => {
    // The same window, inside the Catch up band's own 22px padding: 1160 - 44 = 1116 available.
    // floor((1116 + 16) / 194) = floor(1132 / 194) = 5, since 194 x 6 = 1164 > 1132.
    // Five columns is 954. The two grids legitimately differ at one window width, which is why the
    // width is measured per grid rather than derived once from the window.
    expect(gridWidthForCards(1440 - 232 - 48 - 44, CARD, GAP)).toBe(954);
    expect(gridWidthForCards(1440 - 232 - 48, CARD, GAP)).not.toBe(gridWidthForCards(1440 - 232 - 48 - 44, CARD, GAP));
  });

  test('a 2560px window: eleven columns', () => {
    // 2560 - 232 - 48 = 2280 available. floor((2280 + 16) / 194) = floor(2296 / 194) = 11, since
    // 194 x 12 = 2328 > 2296. Eleven columns cost 11 x 178 = 1958 plus 10 x 16 = 160, which is
    // 2118 — 162px left over, under one 194px pitch.
    expect(gridWidthForCards(2560 - 232 - 48, CARD, GAP)).toBe(2118);
  });

  test('reads the card width and gap from its arguments, not from a copy of its own', () => {
    // 100px cards at a 10px gap: pitch 110, floor((500 + 10) / 110) = floor(510 / 110) = 4, and
    // four columns cost 4 x 100 = 400 plus 3 x 10 = 30, which is 430.
    expect(gridWidthForCards(500, 100, 10)).toBe(430);
  });

  test('never leaves more than one column pitch over, at any width the layout can reach', () => {
    // plan 39's criterion 4 — the PRD was deleted 2026-11-23 and resolves with
    // `git show 0475847:prd/25-even-gutters.md` — as a property rather
    // than a sample: across every width
    // from the 900px breakpoint to 2560px the box is never wider than the room it was given, never
    // more than one pitch (194px) narrower, and is always a whole number of columns — (width + gap)
    // divisible by the pitch. A result that satisfied the first two by shrinking three columns
    // would fail the third.
    for (let available = 900; available <= 2560; available++) {
      const width = gridWidthForCards(available, CARD, GAP);
      expect(width).toBeLessThanOrEqual(available);
      expect(available - width).toBeLessThan(PITCH);
      expect((width + GAP) % PITCH).toBe(0);
    }
  });
});

// The Library's wide-web grid, which asks the other question this module answers: not how wide the
// box should be, but how many columns a `FlatList` should be given. Arrived here from
// app/(tabs)/index.tsx with plan 97 step 2 (`prd/97` q3 (a), 2026-12-27) — see this module's header
// for why the two are separate functions, and for the 2026-11-14 decision this move corrected.
//
// The Library's real numbers, so every figure below is the one the screen runs: a 184px grid card,
// a 22px gap, 28px of padding either side and a 16px scrollbar discount (`GRID_CARD_WIDTH`,
// `GRID_GAP`, `GRID_PADDING`, `GRID_SCROLLBAR_ALLOWANCE`). **Every expectation is derived on paper
// from those four**, by the fit `n·card + (n−1)·gap ≤ width − allowance − 2·padding`.
const LIB_CARD = 184;
const LIB_GAP = 22;
const LIB_PADDING = 28;
const LIB_ALLOWANCE = 16;
// 184 + 22. A column is worth this much of the room, with one gap's worth handed back at the end.
const LIB_PITCH = LIB_CARD + LIB_GAP;

function libraryColumns(measuredWidth: number): number {
  return gridColumnsForCards(measuredWidth, LIB_CARD, LIB_GAP, LIB_PADDING, LIB_ALLOWANCE);
}

describe('gridColumnsForCards', () => {
  test('takes the last column at the width where it fits flush', () => {
    // Paper: five cards cost 5 x 184 = 920 plus 4 x 22 = 88, which is 1008 of content. The content
    // box is the measurement less 16 of scrollbar and 2 x 28 of padding, so 1008 needs a measured
    // 1008 + 72 = 1080 exactly. One pixel under that and the fifth column cannot fit.
    expect(libraryColumns(1080)).toBe(5);
    expect(libraryColumns(1079)).toBe(4);
    // And a pixel over changes nothing but the slack, which the flexible cards absorb.
    expect(libraryColumns(1081)).toBe(5);
  });

  test('the scrollbar discount is what refuses a column the raw measurement would allow', () => {
    // Paper: at a measured 1070 the content box is 1070 − 16 − 56 = 998, and five columns need 1008,
    // so four. Without the 16px discount the box would read 1014 and five would "fit" — which is the
    // broken row the allowance exists to prevent, and the one thing in this function that is a
    // discount rather than geometry.
    expect(libraryColumns(1070)).toBe(4);
    expect(gridColumnsForCards(1070, LIB_CARD, LIB_GAP, LIB_PADDING, 0)).toBe(5);
  });

  test('floors at one column below a single card, and for a first paint of zero', () => {
    // Paper: one card needs 184 of content, so a measured 184 + 72 = 256. At 255 the division is
    // floor(205 / 206) = 0, and at a measured 0 it is floor(−50 / 206) = −1 — a `numColumns` of 0 or
    // −1 is not something a FlatList can render, so both are floored to one overflowing column.
    expect(libraryColumns(256)).toBe(1);
    expect(libraryColumns(255)).toBe(1);
    expect(libraryColumns(0)).toBe(1);
    expect(libraryColumns(-1000)).toBe(1);
  });

  test('agrees with the width function about where a column boundary is', () => {
    // A property over every width the breakpoint allows, stated as the relationship between the two
    // functions rather than as a sample: the columns this hands a FlatList are exactly the columns
    // the box arithmetic would lay out in the same content box, for every measurement from the
    // 900px breakpoint to 2560px. If one ever gains an off-by-one the other has not, this is red.
    for (let measured = 900; measured <= 2560; measured++) {
      const room = measured - LIB_ALLOWANCE - LIB_PADDING * 2;
      const columns = libraryColumns(measured);
      expect((gridWidthForCards(room, LIB_CARD, LIB_GAP) + LIB_GAP) / LIB_PITCH).toBe(columns);
      // And the columns it claims really do fit the room it was given.
      expect(columns * LIB_CARD + (columns - 1) * LIB_GAP).toBeLessThanOrEqual(room);
    }
  });
});
