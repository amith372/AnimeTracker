# Plan 101 — The grid that stops at 708px

**Raised by the user 2026-12-28**, from a screenshot of Discover on a ~1650px window, with the target
named in the same breath: *"the discover's grid should have the same layout as the for you"*.

**Status: ✅ SIGNED OFF 2026-12-28, the day it was written, ALL SEVEN QUESTIONS AS RECOMMENDED.
✅ STEPS 1-6 ARE ALL BUILT, 2026-12-28, and the plan is down to step 7's bookkeeping and the one
check the user runs, `CK`.**

**What landed, and the findings each step produced** — `build_plan.md`'s plan 101 heading is the
record, and each step's commit message is the full one:

1. **`PosterTile`'s header** (`86a792b`). ⚠️ §2.3 called the "Recommendations uses it" claim *stale*
   and it was **never true**: `git log -S` over `app/` and `src/` returns four commits, none touching
   `recommend.tsx`, and the revision that created both files contains the string zero times. So the
   sentence was false in the commit that wrote it.
2. **The card extracted** to `src/components/WebPosterCard.tsx` (`1a67929`), neutrality **checked
   mechanically**: the props and JSX differ from `HEAD`'s by the single word `export`, and the five
   style objects compare equal value by value. ⚠️ **Two test invariants had to be restated**, both red
   on a move that changed no rendered tree — plan 97 step 3's shape.
3. **`flexible` and `badge`** (`e07d7e1`), and ⚠️ **one prescription in §8 step 3 was NOT followed**:
   the cover stays at its concentric `radii.lg - 10` rather than being clipped at `radius={0}`, because
   §2.7(b) reasons from `coverRadius(width)` and this card has never passed a width. See the heading.
4. **Both grids derived** (`5d5a4cb`). ⚠️ **Capping and centring the box is an addition to the step as
   written**, and criterion 1 is why — deriving the count alone still leaves up to one pitch of slack
   on the right. ⚠️ **And a residual is recorded rather than rounded away**: at the widths where the
   16px scrollbar discount tips the floor, the two grids differ by half a column, because constraint 8
   requires that discount and For you's cap does not apply it.
   ✅ **AND IT FIXED A SECOND DEFECT NOBODY HAD NAMED, found by a parallel UI review after the step
   landed and verified here against `e07d7e1`:** `webGrid` was `{ padding: 4, gap: 18 }` passed as a
   `contentContainerStyle`, and under `numColumns` a `FlatList` wraps each row in its own
   `flexDirection: 'row'` View — so that `gap` resolved to **rowGap only**, its columnGap having no
   siblings to act on. **The 18px horizontal gutter that style named had never been drawn**; the
   only horizontal separation between tiles was `PosterTile`'s own `margin: 4`, i.e. **8px against
   26px vertically**, and `discover.tsx` had zero `columnWrapperStyle` while the Library had both
   the fix and the comment explaining it. Step 4's `columnWrapperStyle` is what draws it, so the
   step repaired this in passing — **and had the step been built without it, the gutter would have
   gone from 8px to zero**, `WebPosterCard` carrying no margin of its own.
5. **The two arms** (`6c34575`). ⚠️ **Arm 1's first draft passed a mutation that put the defect back
   one line away**; it now follows the `const` bindings. **Six mutations, all six caught.**
6. **The two document edits** (`9a0178d`), plus the third geometry site checked and left alone.

⚠️ **Step 7 is NOT built**: `build_plan.md` and `CHECKS.md` were both held by a concurrent session with
substantial uncommitted edits through the whole coding sitting, and `CLAUDE.md`'s cheapest avoidance —
*"a step that does not need a shared file leaves it out of the commit entirely"* — is the one followed.
**`CK` therefore still has no body.**

⚠️ **AND §8's CHECK NEEDS ONE CLAUSE ADDED WHEN IT IS WRITTEN, which is the same review's finding
and is right:** every clause as drafted — the right-hand edge, paging, the falling count, the
section rows — **is satisfied by a grid whose cards touch edge to edge**, because a missing column
gutter moves no edge. So `CK` must also name **a visible gap between the cards in a row**. The
gutter is drawn today (step 4's `columnWrapperStyle`), so this is a check that can see a
regression rather than one that reports a known defect.

✅ **The q1 gate was put ALONE, in a call of its own, as §8 requires** — one question, the three shapes
drawn side by side, and each one's cost inside its own option rather than only in this file: (b)'s
cheapness *and* the fact that a 110px tile at twelve columns still clips the titles in the screenshot,
(c)'s lost virtualization and rebuilt paging. **So (b) was refused in isolation**, which is the thing a
blanket sign-off cannot show. **Plan 100's heading is the counter-example this is written against** — it
records in terms that its own q1 gate was *not* put separately, and the difference between the two is
worth keeping legible.

**The seven answers:** q1 (a) the same card as For you — §2.6's **shape 4**; q2 (a) **For you's 178/16
kept, `DESIGN.md`:260 corrected**; q3 (a) `src/components/WebPosterCard.tsx`; q4 (a) **`PosterTile`
survives on the horizontal section rows alone**; q5 (a) the shared card gains an optional `badge`;
q6 (a) **two arms in a new `__tests__/discoverGrid.test.ts`**; q7 (a) **`CK` spent** — read off
`CHECKS.md`'s trail rather than carried from §7, and claimed there as the fortieth entry with **no
body**, no step being built.

⚠️ **One figure of mine was wrong and is corrected rather than quietly dropped.** Between q1 and q2 I
described `DESIGN.md`'s 184/22 and For you's 178/16 as *"three cards apart"* at a ~1650px window. Derived
properly — `floor((room + gap) / (cardWidth + gap))` over ~1418px of content less 56 padding and 16
scrollbar — it is **≈7 columns against ≈6: one column**. The error made q2 look more consequential than
it is, and q2 was put with the corrected figure in the question itself.

**ALL SEVEN STEPS ARISE AND NONE IS BUILT.** Steps 1, 6 and 7 are document and comment work, step 5 is
the test arms, **steps 2-4 are the code** — so this plan cannot be finished in a non-code sitting, and
the sitting that signed it off wrote none.

> ⚠️ **READ §2.6 BEFORE PRICING ANYTHING.** The plan heading in `build_plan.md` offers three shapes.
> **All three were verified against the tree and all three are real — and a fourth exists that
> dominates them**, because the heading treats "For you's card" and "For you's grid mechanism" as one
> choice when they are two. The fourth shape is this PRD's recommendation and it is not in the
> heading.

---

## 1. The problem

**Discover's wide-web grid is 708 pixels wide at every window width above 900px, and the window the
user is looking at is ~1650.** Roughly 900px of the page is space the cards can never reach, and the
show titles are clipped at the same time — not as a second defect, but as the same one seen from
closer up.

The arithmetic, not an impression:

- `app/(tabs)/discover.tsx` takes a **constant** column count — `const numColumns = isWideWeb ? 6 : 3`
  — and the same literal pair appears again on the all-tracked-matches grid above it.
- `PosterTile` is **rigid**: its style is `tile: { width: 110, margin: 4 }`, and its cover is pinned
  at `width={110} height={156}`.
- So a wide-web Discover grid is `6 × (110 + 4 + 4)` = **708px**, left-aligned, whatever the window
  does.

The clipped titles — *"Even the Student Counc…"*, every truncated *"· Fall 20…"* — are a 2-line
`SeriesTitleText` and a 1-line subtitle inside 110px. Widen the column and they stop clipping; nothing
else needs to change about them.

**Nothing made this worse.** The constant has been there since `3f17f95` (2026-08-12, *"Add wide-web
layout: sidebar nav, poster-card grids, wide Series Detail"*), and the file says so itself, in the
comment directly above it: *"numColumns must stay a fixed number (FlatList requirement), so this is a
coarse step rather than true CSS auto-fill, but it tracks the isWideWeb breakpoint closely enough."*
What changed around it is that **the Library grid got measured sizing and Discover did not**, so two
grids in the same app now disagree about what a wide window is for. The user is comparing them
side-by-side, which is why the complaint arrived now and not in August.

---

## 2. The measurement — all of it 2026-12-28, instruments named

### 2.1 The instrument

`grep -n` over the three files, then reading each hit in place; `git log --format="%h %ad %s"` for the
one commit claim. **No figure here is read off a running app**, and none is read off the screenshot:
the screenshot is what *raised* the defect, and the arithmetic above is what confirms it. The one
measurement the screenshot does carry — tiles at 110×156 — agrees with the style, which is why the
two are stated together.

### 2.2 Discover's three `PosterTile` render sites, and the one that is not a grid

`grep -rn PosterTile` over `app/` and `src/` returns **three render sites, all in
`app/(tabs)/discover.tsx`**:

| Line | Container | Shape |
|---|---|---|
| 320 | `SectionRow`'s **horizontal** `FlatList` | a scroller, not a grid |
| 406 | the all-tracked-matches grid | `numColumns={isWideWeb ? 6 : 3}` |
| 435 | the main results grid | `numColumns` (the constant above) |

**The first one is the constraint that is easy to miss**, and the heading names it correctly: a tile
that becomes width-flexible means something different inside a horizontal scroller, where flex
distributes along the scroll axis. The tile must keep a fixed width there or the section rows
collapse. **Any shape that changes `PosterTile`'s own width therefore needs two variants, not one.**

### 2.3 ⚠️ `PosterTile`'s own header is stale, and this is the first finding

Its first comment block reads: *"Used by both Discover (Phase 4) and Recommendations (Phase 6), which
both show grids/rows of prospective ReconcileSeries the user can tap to add."*

**Recommendations does not use `PosterTile`.** `app/(tabs)/recommend.tsx` neither imports nor renders
it — its wide-web card is the local `WebRecCard` and its mobile card is its own. The sentence is a
false claim about a mechanism, which `CLAUDE.md`'s Conventions name as the class no test can see, and
it is load-bearing here: a session reading that header would price a `PosterTile` change as reaching
two screens when it reaches one. **Correcting it is step 1 of this plan and happens before any layout
work**, because every later estimate rests on it.

### 2.4 The target the user named, read rather than assumed

"For you" is `app/(tabs)/recommend.tsx`'s wide-web branch:

- The grid is `webCardGrid` = `{ flexDirection: 'row', flexWrap: 'wrap', gap: WEB_CARD_GAP }` — **CSS
  wrapping, not a column count.**
- Its width comes from `useCappedGridWidth`, which measures an **uncapped** wrapper with `onLayout`
  and caps the section's column with `gridWidthForCards(room − inset, WEB_CARD_WIDTH, WEB_CARD_GAP) + inset`.
- `WEB_CARD_WIDTH = 158 + 20`, `WEB_CARD_GAP = 16`.
- The card is `WebRecCard` — cover, title, a one-line `meta` (`★ 8.42 · TV · 3 seasons`), and a
  `genres` line. **It is a local `function` in that file and is not exported.**
- Both its call sites render with `section.data.map(...)` inside a `ScrollView`. **No virtualization,
  no paging** — and the file says why: its list is bounded.

### 2.5 The Library's grid, which is the other half of the precedent

`app/(tabs)/index.tsx` is the measured-sizing pattern already in this repo, and every piece this plan
needs is in it:

- `onLayout` on the grid's wrapping `View` sets `gridWidth`;
- `gridColumnsForCards(gridWidth, GRID_CARD_WIDTH, GRID_GAP, GRID_PADDING, GRID_SCROLLBAR_ALLOWANCE)`
  derives the count (`184 / 22 / 28 / 16`);
- the `FlatList` takes that count, with `columnWrapperStyle={gridColumns > 1 ? styles.webGridRow : undefined}`;
- and `LibraryGridCard` takes a **`flexible` prop** — `gridCard: { width: GRID_CARD_WIDTH }` versus
  `gridCardFlexible: { flexGrow: 1, flexShrink: 1, flexBasis: 0, maxWidth: GRID_CARD_WIDTH, minWidth: 0 }`
  — because *"at one column FlatList gives a cell no row wrapper at all, so the card's parent is laid
  out in `column` direction, where a flexGrow would stretch the card's height down the page."*

**`src/domain/cardGrid.ts` already exports both halves of the arithmetic**, and its header records why
they are two functions rather than one with a flag: they answer different questions — how wide a
*wrapping grid's box* should be, versus how many *columns a FlatList* should be given. Both take card
width and gap **as arguments, not constants**, precisely so a second caller can pass its own. **This
plan needs no new arithmetic and must not add any.**

### 2.6 ⚠️ A fourth shape exists, and it dominates the heading's three

The heading frames the choice as three:

1. **Keep the `FlatList`, derive `numColumns`** with `gridColumnsForCards`, let `PosterTile` flex.
   Keeps paging and virtualization. **Does not give the user For you's card** — answers the
   empty-space half and not the *"same layout"* half.
2. **Adopt `WebRecCard` and the wrapping grid wholesale.** Matches the screenshot. **Costs
   virtualization and needs paging rebuilt on a scroll listener.**
3. **Keep `PosterTile`, adopt only the wrapping grid.** Same cost to paging as 2, without the richer
   card.

**The framing's hidden assumption is that For you's card and For you's grid mechanism are one
choice.** They are not. `WebRecCard` is a presentational component taking four strings and an
`onPress`; it knows nothing about how it is laid out. So:

4. ✅ **Keep the `FlatList` and derive `numColumns` (shape 1's mechanism), and render the extracted
   `WebRecCard` as its `renderItem` (shape 2's card).**

This is **visually** shape 2 — the same card at the same width, filling to the same right-hand edge —
and **mechanically** shape 1: `onEndReached`, `onEndReachedThreshold={0.5}` and virtualization all
untouched. The thing the user sees is the card and the fill; FlatList-versus-flex-wrap is invisible to
them, and it is the only part of shapes 2 and 3 that costs anything.

**What it costs that shape 1 does not:** `WebRecCard` must leave `recommend.tsx`, gain a `flexible`
prop on `LibraryGridCard`'s precedent, and gain a badge for the tracked variant. That is real work,
and §5 and §6 price it.

### 2.7 Two further findings, both from `DESIGN.md`

**(a) The design doc's wide-web grid spec is 184/22, not For you's 178/16.** `DESIGN.md`:260 —
*"Poster/grid cards target a ~184px column with 22px gaps"*. Those are the **Library's** numbers
(`GRID_CARD_WIDTH = 184`, `GRID_GAP = 22`), not For you's. So *"the same layout as the for you"* and
*"what the design doc says a wide-web grid is"* are **two different widths**, and this plan cannot
satisfy both by accident. **q2 is that question**, and it would have been discovered in code.

**(b) A flexible card's cover radius is already answered, by precedent.** `DESIGN.md`:365 and
`coverRadius(width)` put a 110px tile's cover at `md` (12) and a 158px card's at `lg` (16) — so
widening the column **crosses a radius band**. A card whose width is not known at render cannot pass a
width at all, and the documented exception is *"a cover clipped by its parent (radius 0)"*:
`LibraryGridCard` already renders `<CoverImage url={…} width="100%" height="100%" radius={0} />`
inside a rounded wrapper. **The answer is to follow that, not to invent a third treatment.**
`__tests__/coverRadius.test.ts` pins the pure function only — `it.each([104, 110])` — and **no call
site**, so no test blocks this.

**(c) ⚠️ `SPECS.md`:245 states the 110px column as a *reason*, and q1 (a) makes it false.** §7's
Recommendations spec says both rec lists are *"cards with cover art, title and genres (**not the narrow
Discover poster tiles — genres don't fit in a 110px column**), and both are filterable by a genre chip
row."* That parenthetical is a design argument resting on the exact number this plan changes: at ~178px
genres *do* fit, which is why For you's card has them. **So the sentence survives as a statement about
the mobile tile and goes false as a statement about Discover on wide web.** It is the third document
this plan touches, and it would have been discovered by nobody — the claim is in the Recommendations
section, not the Discover one. `__tests__/specsPointers.test.ts` cannot see it: a sentence that
describes a mechanism wrongly still resolves.

### 2.8 What is not at risk

- **Component size.** `CEILING` in `__tests__/componentSize.test.ts` is 400 code lines and the
  `EXCEPTIONS` list is four `app/` components, **none of them in `discover.tsx`**; the largest
  component in that file is `DiscoverScreen` at roughly 215 code lines (523 lines in the file, four
  top-level declarations). There is headroom, and shape 4 *removes* lines from `recommend.tsx`.
- **The accessibility tests.** `__tests__/announcedControls.test.ts` and
  `__tests__/trackedMatches.test.ts` both read `PosterTile.tsx` as source, but every assertion is
  about the label join, the single `aria-hidden={true}`, and the badge block. **None is about width.**

---

## 3. Success criteria

1. **On web at ≥900px, Discover's results grid ends on the same right-hand edge as "For you"'s grid at
   the same window width**, to within one gutter. This is the user's own complaint, stated as the thing
   to check.
2. **The column count falls as the window narrows**, rather than the cards clipping — down to and
   through the 900px breakpoint, where the mobile layout takes over.
3. **Paging still works.** Scrolling the expanded results to the end still loads the next page: the
   `onEndReached` path is exercised after the change, not merely present in the source.
4. **The horizontal section rows are unchanged.** Their tiles keep a fixed width and the rows still
   scroll.
5. **No new arithmetic.** The column count or box width comes from `src/domain/cardGrid.ts`'s existing
   exports, with this screen's own width/gap/padding passed as arguments.
6. **No figure in this plan's code is read off a running app.** Every width, gap and count that lands
   is either an existing constant or derived on paper from one.
7. **`PosterTile`'s header no longer claims Recommendations uses it** (§2.3), whatever shape is
   chosen — including the shape that deletes nothing.
8. **No document is left describing a width the app no longer draws.** Three say something about this
   geometry — `DESIGN.md`:260, `DESIGN.md`:365 and `SPECS.md`:245 — and each is either still true
   after the change or rewritten in the same commit that makes it false.

---

## 4. Scope

**In:**

- `app/(tabs)/discover.tsx`'s two grids (lines 396 and 427 as the column counts stand), their
  containers, and the measurement that feeds them.
- `PosterTile`'s header comment (§2.3), unconditionally.
- Under shapes 2–4: extracting `WebRecCard` out of `app/(tabs)/recommend.tsx` to a shared home, and
  giving it a `flexible` variant and a badge.
- `DESIGN.md`'s wide-web grid paragraph, **if and only if** q2 picks a width that contradicts it.
- `SPECS.md`:245's parenthetical (§2.7(c)), under q1 (a) or (c) — rewritten, not annotated, to say
  which tile the 110px argument is about.

**Out, explicitly:**

- **The mobile/narrow-web Discover grid.** `numColumns` is 3 below the breakpoint and nothing about
  the complaint reaches it. A measured count on a phone is a different plan.
- **The Discover hero, the search bar and the section headers.** The hero's full-bleed treatment is
  `DESIGN.md`'s and is not in question.
- **For you itself.** Its grid is the target, not the subject. If shape 4 extracts its card, the
  extraction must be behaviour-neutral there — same geometry, same content, same two call sites.
- **Virtualization anywhere else**, and any change to `onEndReachedThreshold`.
- **`gridWidthForCards` / `gridColumnsForCards` themselves.** They take arguments for this reason.
- **Native.** `useIsWideWeb` is `Platform.OS === 'web' && width >= 900`; nothing here compiles into a
  phone layout.
- **The Library grid.** It is the precedent, not the work.

---

## 5. Constraints

1. **`numColumns` must stay a fixed number for a `FlatList`** — this is the RN API, not a style
   choice, and it is why the constant exists. Measuring and re-deriving it is the only way a
   `FlatList` gets auto-fill behaviour, and it is already done once in this repo.
2. **A `FlatList` whose `numColumns` changes must change `key` with it.** Both grids already do
   (`key={numColumns}`, `key={isWideWeb ? 'tracked-wide' : 'tracked'}`), and the tracked grid's key is
   the one that would be wrong under a derived count — it keys on the *breakpoint*, not the count.
   **That is a bug this plan must not leave behind.**
3. **`columnWrapperStyle` must be `undefined` at one column.** The Library's
   `gridColumns > 1 ? styles.webGridRow : undefined` is not a nicety: a single-column `FlatList` gives
   its cells no row wrapper, and a `flexDirection: 'row'` style applied there has nothing to apply to.
4. **A flexible card needs `flexBasis: 0` and `minWidth: 0`.** `LibraryGridCard`'s comment records
   why: without them the cover and the title hold each card open at its min-content width and defeat
   the shrink.
5. **The horizontal `SectionRow` tile keeps a fixed width** (§2.2).
6. **`WebRecCard` cannot move to `src/components/<screen>/`.** Plan 97's convention puts
   single-screen components under a screen folder; a component used by Discover *and* For you is not
   single-screen, so it goes flat in `src/components/`. Naming matters here — `PosterTile` already
   exists, so the new file must not be a second thing called a tile.
7. **`WEB_CARD_WIDTH` and `WEB_CARD_GAP` must stay with whatever draws the card.** `cardGrid.ts`'s
   own rule: *"`cardWidth` and `gap` are arguments, not constants read from here"*, and a second copy
   drifts silently — *"the first symptom being a grid that caps one column short at one window
   width."* If the card moves, those constants move with it and `recommend.tsx` imports them back.
8. **The scrollbar allowance is a discount, not a measurement.** `GRID_SCROLLBAR_ALLOWANCE = 16` in
   the Library exists because the cards are laid out in the `FlatList`'s *content* box, narrower than
   the `View` that was measured. A derived Discover count needs the same discount or it claims a
   column that cannot fit.
9. **`undefined` until the first measurement.** `useCappedGridWidth` returns no cap until `onLayout`
   fires, deliberately: *"a cap computed from a zero width would flash a single-column grid on load."*
   `gridColumnsForCards` floors at 1 for the same frame. Whichever is used, the first paint must not
   be a one-column flash.
10. **Nothing in this plan touches a MAL call.** The grid draws what Discover already fetched; no new
    `fields`, no new request, no cache key change. Guardrail #3 is not engaged.

---

## 6. Edge cases

1. **Exactly 900px**, where `useIsWideWeb` flips. The mobile grid's fixed 3 columns takes over, and
   the derived count at 901px must not be *fewer* than 3 or the grid visibly narrows as the window
   widens. At 900 − 32 padding − 16 scrollbar = 852 room, a 178px card at 16 gap gives
   `floor((852 + 16) / 194)` = **4**. Safe, and derived on paper.
2. **One column.** Constraint 3. Reachable only on a resize animation or a wide web view that reports
   a narrow content box; it must render, not crash.
3. **A zero measurement on first paint.** Constraint 9.
4. **The all-tracked-matches grid**, which has its own `numColumns` literal and its own key
   (constraint 2). It is the smaller of the two grids and is the one a fix forgets.
5. **The horizontal section row** (§2.2, constraint 5).
6. **A tracked tile in the new card.** `PosterTile` draws its badge *over the cover*, deliberately, so
   a tracked tile is exactly as tall as an addable one and the rows stay aligned. `WebRecCard` has no
   badge at all. Under shapes 2 and 4 the badge has to be added **without** changing card height, and
   the `aria-hidden={true}` + label-carries-the-badge pair that `announcedControls.test.ts` asserts
   must come with it.
7. **A card with no genres and no score.** `WebRecCard`'s `meta` and `genres` are pre-joined strings
   from the caller; Discover has neither a score nor genres on a `ReconcileSeries`, so it would pass
   `seriesShapeLabel(series)` and `series.seasonLabel` into `meta` and an empty `genres`. **An empty
   line must collapse, not leave a gap** — otherwise For you's cards and Discover's are different
   heights on the same page, which is the opposite of what was asked for.
8. **A very long title at the wider column.** Widening to ~178 does not make `numberOfLines={2}`
   unnecessary; it makes it bite less often. Keep it.
9. **A resize while a page load is in flight.** Changing `numColumns` changes the `FlatList`'s `key`,
   which remounts the list. Whatever `onEndReached` had started must not leave the list showing a
   spinner that never clears, or drop the loaded page.
10. **Dark mode and hover.** Both cards take the same 0.92 opacity dip (`DESIGN.md`'s Hover Wash
    rule); whichever card lands keeps it, and does not grow a wash.

---

## 7. Open questions

### q1 — ✅ ANSWERED 2026-12-28: **(a), the same card.** Asked alone, as a step-0 gate.

> **The answer, recorded before the reasoning below it:** (a) — Discover's results take For you's card,
> laid out to fill the window, with paging and virtualization kept. **§2.6's shape 4 is the shape.**
> The three options were put with their costs drawn side by side; **(b) was declined with its
> cheapness visible** and (c) with its virtualization loss visible, so neither was refused only on
> this file's say-so.

**The question as it was put — what does *"the same layout as the for you"* mean, the same card, or a grid that fills the width?**

This is the gate because **every other question is priced differently under each answer**, and because
the two readings produce visibly different screens. Stated plainly so the answer is not inferred:

- (a) ✅ **The same card.** Discover's results become `WebRecCard`s — bigger cover, unclipped title, a
  meta line — laid out so they fill the window, with paging and virtualization kept. **Shape 4.**
  *Recommended.* It is what the words say, it is what the screenshot shows, and the only part of For
  you it declines is the part the user cannot see.
- (b) **A grid that fills the width, keeping today's tile.** Shape 1: measured `numColumns`, a
  flexible `PosterTile`, no card change. Cheapest by a wide margin, touches one file plus the header
  fix, and answers the ~900px of dead space. **Does not answer the sentence the user wrote.**
- (c) **The same card *and* the same mechanism** — shape 2, wrapping grid and all. Only pick this if
  the paging behaviour is itself unwanted.
- (d) **Something else / the premise is wrong.**

**Why (a) and not (b):** the user named a target screen rather than describing a symptom. The clipped
titles in their screenshot are inside the 110px tile, and a 110px tile at eight columns still clips
them — (b) fixes the gutter and leaves the clipping, which would read as the complaint half-answered.

**Why (a) and not (c):** For you's grid is unvirtualized *because its list is bounded* and the file
says so. Discover's is not bounded — it pages. Adopting an unvirtualized grid there means rebuilding
`onEndReached` on a scroll listener for no visible gain, which is work spent on making the invisible
half match too.

### q2 — ✅ ANSWERED: **(a), For you's 178/16 kept and `DESIGN.md`:260 corrected.** Which column width: For you's 178/16, or `DESIGN.md`'s 184/22?

§2.7(a). The two are three cards apart at 1650px, and one of them makes a document false.

- (a) ✅ **For you's `WEB_CARD_WIDTH` / `WEB_CARD_GAP` (178 / 16), unchanged**, and `DESIGN.md`:260's
  *"~184px column with 22px gaps"* is corrected to name both widths and which grid wears each.
  *Recommended.* q1 (a) asks for For you's card, and a card at a width it was not designed for is a
  new design rather than a shared one. The *"~"* in that doc line is already doing approximate work;
  what it cannot do is describe two grids as one number.
- (b) **184 / 22, and For you's card is re-sized to match.** Makes the doc true as written and makes
  all three wide-web grids identical — but it is a visible change to a screen nobody complained
  about, which §4 puts out of scope.
- (c) **184 / 22 for Discover only**, so Discover matches the Library and For you matches neither.
  Three grids, two widths, and the doc true about two of them.

### q3 — ✅ ANSWERED: **(a), `src/components/WebPosterCard.tsx`.** Where does the shared card live, and what is it called?

Constraint 6 rules out `src/components/discover/`. `PosterTile` already occupies the obvious noun.

- (a) ✅ **`src/components/WebPosterCard.tsx`**, exporting the component plus `WEB_CARD_WIDTH` and
  `WEB_CARD_GAP` (constraint 7), with `recommend.tsx` importing all three. *Recommended* — "web" says
  exactly when it renders, "poster card" is `DESIGN.md`'s own words for this object, and it does not
  collide with "tile".
- (b) **`src/components/RecCard.tsx`**, keeping the name it has. Smaller diff; the name then names the
  screen it is leaving.
- (c) **Leave it in `recommend.tsx` and export it from there.** A route file exporting a component to
  another route file — `docs/layout.md`'s structure says no, and plan 97 spent four steps saying so.

### q4 — ✅ ANSWERED: **(a), it stays and serves the horizontal section rows alone.** Does `PosterTile` stay, and does it keep all three sites?

Under q1 (a), the main grid and the tracked grid both get the new card; the horizontal section row
does not.

- (a) ✅ **`PosterTile` stays, serving the horizontal section rows alone**, and its header is rewritten
  to say so — one screen, one container, fixed width by design. *Recommended.* The component is then
  *simpler* than it is today, not vestigial, and §2.3's correction and this one are the same edit.
- (b) **`PosterTile` is deleted and the section rows take `WebPosterCard` at a fixed width.** One card
  in the app. But the section row is a 110px-pitch scroller on mobile too, where no "web" card
  belongs, so this trades a second component for a second variant.
- (c) **`PosterTile` keeps the tracked-matches grid as well**, so only the main grid changes. Two
  grids on one screen with two different cards: the defect, re-introduced smaller.

### q5 — ✅ ANSWERED: **(a), the shared card gains an optional `badge`.** Does the badge go on the shared card, or does the tracked grid keep today's tile?

Edge case 6. `WebRecCard` has no badge; `PosterTile`'s is positioned over the cover so heights stay
equal.

- (a) ✅ **`WebPosterCard` gains an optional `badge` prop, drawn over the cover exactly as
  `PosterTile`'s is**, carrying the `aria-hidden={true}` and the label-join that
  `announcedControls.test.ts` asserts as one decision. *Recommended* — it is a copy of a solved
  problem, and q4 (a) needs it for the tracked grid.
- (b) **No badge; the tracked-matches grid keeps `PosterTile`.** That is q4 (c) by another route.

### q6 — ✅ ANSWERED: **(a), two arms in a new `__tests__/discoverGrid.test.ts`.** Does a test hold any of this?

Criteria 1–4 are things on a screen at a window width, which is the class `CLAUDE.md` sends to a
user-run check. But two things here *are* mechanical.

- (a) ✅ **Two arms, both over source, in a new `__tests__/discoverGrid.test.ts`**: that neither grid
  in `discover.tsx` carries a numeric `numColumns` literal above the breakpoint (the defect's own
  shape, and it goes red if someone re-hardcodes it), and that each grid's `key` is derived from the
  same expression its `numColumns` is (constraint 2's bug, which is invisible on any single window
  width). **Both are floors on a form, not pins on a count** — `build_plan.md`'s standing lesson.
  *Recommended.*
- (b) **One arm**, the `numColumns` literal only. The key bug is the one that would survive a manual
  check, so dropping it drops the half a person cannot see.
- (c) **No test; the check covers it.** The check covers the *fill*. It cannot see a key that keys on
  the wrong thing, because a remount looks like nothing.
- (d) **Extend `__tests__/cardGrid.test.ts` instead.** That file is about the arithmetic, which this
  plan does not touch. A rule about a screen does not belong in a test about a pure function.

### q7 — ✅ ANSWERED: **(a), spend `CK`** — verified free against `CHECKS.md`'s trail before the question was put, not carried from this file. Check letter?

`CHECKS.md`'s next free letter is **`CK`** — returned untouched by plans 98, 99 and 100, each of which
owed no check. This plan **does** owe one: criteria 1–4 are a browser at two window widths, which no
test reaches.

- (a) ✅ **Spend `CK`.** *Recommended.* One check covering all four: wide window, narrow window, paging,
  and the section rows.
- (b) **Two letters**, splitting the grid fill from the paging regression. Two visits to the same
  screen for one change.

---

## 8. Implementation plan

**Step 0 — ask q1 alone.** Not a step that writes anything. The gate exists because (b) is a
one-file change and (a) is a four-file one, and a blanket sign-off would price (a) without anyone
having refused (b) in isolation. **Record the answer in this file's status line before step 1.**

1. **Correct `PosterTile`'s header** (§2.3, criterion 7). Unconditional — it is true under every
   answer to q1, it is the finding the rest of the plan rests on, and under q4 (a) it is the same edit
   that records the component's new single purpose. No check: `CLAUDE.md`'s constraint bars a
   document-subject check as a class, and a comment is a document.
2. **Extract the card** (q1 (a)/(c), q2, q3). `WebRecCard` and its two constants leave
   `recommend.tsx` for `src/components/WebPosterCard.tsx`; `recommend.tsx` imports them and renders
   **identically** — same geometry, same content, same two call sites. **Behaviour-neutral on For you
   by construction**, which is what makes it a step of its own rather than part of step 3.
3. **Give the card a `flexible` variant and a `badge`** (q5), on `LibraryGridCard`'s precedent:
   `flexGrow/flexShrink/flexBasis: 0/maxWidth/minWidth: 0` (constraint 4), badge over the cover with
   its `aria-hidden` and label-join (edge case 6), cover clipped by the wrapper at `radius={0}`
   (§2.7(b)). For you keeps passing `flexible={false}` and no badge, so step 2's neutrality holds.
4. **Measure and derive both of Discover's grids.** `onLayout` on each grid's wrapper,
   `gridColumnsForCards` with this screen's own width/gap/padding/scrollbar allowance (constraint 8),
   `columnWrapperStyle` gated on `> 1` (constraint 3), and **both `key`s derived from the count**
   (constraint 2). The horizontal section row is not touched (constraint 5).
5. **The two test arms** (q6 (a)), in a new `__tests__/discoverGrid.test.ts`.
6. **The two document edits**, neither carrying a check: `DESIGN.md`:260 under q2 (a), naming both
   widths and which grid wears each; and `SPECS.md`:245's parenthetical under q1 (a) (§2.7(c)),
   rewritten rather than annotated.
7. **Bookkeeping**: `build_plan.md`'s plan 101 heading, `CHECKS.md`'s `CK`, and this file's status
   line. `build_plan.md` and `CHECKS.md` are **shared files** — re-read each on disk immediately
   before writing and `git diff` it before committing (`CLAUDE.md`'s Committing section).

**The check the user runs (`CK`, q7 (a)):** on web at a wide window, open Discover and confirm the
results grid ends on the same right-hand edge as "For you" at that same window width; scroll an
expanded section to the bottom and confirm a further page loads; narrow the window toward 900px and
confirm the column count **falls** rather than the cards clipping; and confirm a section preview row
still scrolls sideways with its tiles at their old width. **Failure looks like** a grid that still
stops short of the edge, titles still clipping at a wide window, a section row whose tiles have lost
their width or stretched, or an expanded list that stops loading more.

---

## 9. What this PRD does not know

- **What the user's exact window width was.** "~1650px" is their description. Nothing here depends on
  the figure — the defect is a constant 708px at *every* width above 900 — but the "~900px of dead
  space" in §1 is arithmetic on an approximate number and should be read that way.
- **Whether react-native-web's `FlatList` virtualization is actually doing anything on this screen
  today.** §2.6 prices shape 2 as *costing* virtualization, which assumes there is some to lose. If
  it turns out RNW renders every row regardless, shapes 2 and 4 converge in cost and only the card
  question is left. **Not measured, and not worth measuring before q1 is answered** — under q1 (a) it
  changes nothing, because shape 4 keeps the `FlatList` either way.
- **How the new card looks at eight or nine columns on a 1650px window.** The cards fill; whether
  nine 178px cards across reads better than six wider ones is a judgement the check is for, and q2 is
  where a different answer would be recorded.
- **Whether Discover's items can carry a score or genres.** `WebRecCard`'s `meta` and `genres` are
  strings from the caller, and a `ReconcileSeries` has neither. Edge case 7 settles the *layout*
  question (an empty line collapses); whether Discover should *acquire* that data is a different plan
  and is out of scope here.
