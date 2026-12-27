// The arithmetic behind a wrapping grid of fixed-width cards: given the room a grid has, how wide
// the grid's box should be so that no part of it is space the cards could never reach.
//
// Pure and separate from the screen that draws it (app/(tabs)/recommend.tsx's `webCardGrid`) for
// the reason this layer exists at all — the off-by-one is the part that can be wrong, and a number
// is cheaper to test than a window (plan 39, criterion 8).
//
// **Plan 39's PRD was deleted 2026-11-23**, its last check (N) having cleared. Its criteria and
// Constraints — cited twice in this file — resolve with
// `git show 0475847:prd/25-even-gutters.md`, its final revision.
//
// **Both grids' arithmetic now lives here, in TWO functions, and that is a correction of this
// sentence rather than a change of mind about it.** It read: *"Not shared with the Library's grid,
// which does its own column arithmetic inline (app/(tabs)/index.tsx's `gridColumns`)"* — asked and
// decided 2026-11-14, on the ground that threading a scrollbar allowance and a card flex through
// **one** signature buys a single definition of two different things. **That reasoning stands and
// is why `gridColumnsForCards` is a second function and not a parameter on the first**: the two
// answer different questions — how wide a wrapping grid's box should be, versus how many columns a
// FlatList should be given — and neither is expressible as the other with a flag. What changed is
// only where the Library's half is written: plan 97 step 2 (`prd/97` q3 (a), 2026-12-27) moved it
// out of a 680-code-line component, where no test could reach it, into the file that already held
// its sibling. **The claim that it is not shared was true when written and is corrected here
// because a comment that describes a mechanism is part of the change to it** (`CLAUDE.md`).

/**
 * The widest a wrapping row of `cardWidth` cards separated by `gap` can be while still being made
 * entirely of whole columns — i.e. `pitch × n − gap` for the largest `n` that fits in
 * `availableWidth`.
 *
 * **The arithmetic.** A row of `n` cards costs `n` cards plus `n − 1` gaps, so it fits when
 * `n·cardWidth + (n−1)·gap ≤ availableWidth`. Adding one phantom gap to both sides turns that into
 * `n·pitch ≤ availableWidth + gap`, which is why the `+ gap` is in the division below rather than
 * being an off-by-one someone added to make a width come out right. Dropping it would cost a
 * column at exactly the widths where the cards fit flush, which is the one width a browser check is
 * least likely to be sitting at.
 *
 * **Floored at one column.** Below `cardWidth` the division yields zero and the formula would hand
 * back a negative width, which is nonsense a layout cannot recover from. One column instead: a
 * single card then overflows its container exactly as much as it does today — no better, no worse —
 * and this grid is gated behind a 900px breakpoint, so no real window reaches it.
 *
 * **`cardWidth` and `gap` are arguments, not constants read from here.** The style that draws the
 * cards is the only thing that knows them (`webCard`'s `158 + 20` and `webCardGrid`'s `gap: 16`),
 * and a second copy in this file would drift silently — the first symptom being a grid that caps
 * one column short at one window width.
 *
 * Takes a *measured* width, never one computed from the window: the two grids this serves sit in
 * containers with different insets, so there is no single "window minus chrome" that is right for
 * both (plan 39, Constraints).
 */
export function gridWidthForCards(availableWidth: number, cardWidth: number, gap: number): number {
  const pitch = cardWidth + gap;
  const columns = Math.max(1, Math.floor((availableWidth + gap) / pitch));
  return pitch * columns - gap;
}

/**
 * How many whole `cardWidth` cards fit across a measured grid, at `gap` between them, inside
 * `padding` either side and less a `scrollbarAllowance` — the Library's wide-web grid
 * (app/(tabs)/index.tsx), where `FlatList` takes a fixed `numColumns` rather than CSS'
 * `repeat(auto-fill, minmax(…))` auto-fill keyword. The cards then divide up whatever slack is
 * left, so the result is a **column target** rather than a claim about an exact fit.
 *
 * **The arithmetic is `gridWidthForCards`' own, read for the count instead of the width.** A row of
 * `n` cards costs `n` cards and `n − 1` gaps, so adding one phantom gap to both sides turns the fit
 * into `n·pitch ≤ room + gap` — which is why the `+ gap` is in the division rather than being an
 * off-by-one someone added to make a column come out right.
 *
 * **`scrollbarAllowance` is a discount, not a measurement**, and it is the one argument here that is
 * not geometry. Desktop Chrome's classic vertical scrollbar is ~15px and the cards are laid out in
 * the FlatList's *content* box — narrower than the View that was measured by exactly that much — so
 * a `floor()` over a 206px pitch only has to be a pixel out to claim a column that cannot fit.
 * Where there is no scrollbar (overlay scrollbars, or a library too short to scroll) this errs one
 * column low in a narrow band of widths, which with flexible cards costs a little gutter on the
 * right rather than a broken row.
 *
 * **Five arguments for one expression, and that is deliberate** — see the sibling's note: the style
 * that draws the cards is the only thing that knows its width, gap and padding, and a second copy
 * of those numbers in this file would drift silently.
 *
 * **Floored at one column**, same as the sibling and for the same reason: below one card the
 * division yields zero or less, and a `numColumns` of 0 is not something a FlatList can render.
 * A measurement of 0 — what a first paint hands in before `onLayout` has fired — therefore returns
 * one column rather than a negative.
 */
export function gridColumnsForCards(
  availableWidth: number,
  cardWidth: number,
  gap: number,
  padding: number,
  scrollbarAllowance: number,
): number {
  const room = availableWidth - scrollbarAllowance - padding * 2;
  return Math.max(1, Math.floor((room + gap) / (cardWidth + gap)));
}
