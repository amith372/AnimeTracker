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
// **Not shared with the Library's grid**, which does its own column arithmetic inline
// (app/(tabs)/index.tsx's `gridColumns`) and answers a different question: how many columns a
// FlatList should be given, discounted by a scrollbar allowance, with flexible cards dividing up
// whatever slack is left. That was asked and decided 2026-11-14 — a new function for the wrapped
// grid, the Library's left alone — because threading that allowance and that card flex through one
// signature buys a single definition of two different things.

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
