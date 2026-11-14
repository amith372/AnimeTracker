# prd/25 — The poster grid's uneven gutters

**Raised by the user 2026-11-10** with a marked-up screenshot, mid-check-23: "For you"'s poster
grid has a narrow left gutter and a wide right one, and they asked for them equal "or at least more
aesthetic size wise". Written 2026-11-14. **Signed off 2026-11-14** — build plan 39.

**The answers, five of them.** Asked on 2026-11-14 whether the grid's left edge must stay aligned
with the "Series (56)" heading above it, the user answered **yes — cap the container**. That decides
between the two real options and the rest of this file is written against it. The four open
questions below were then put up at sign-off and **all four were answered as recommended**: the cap
reaches **both** grids (Q1), there is **no maximum column count** (Q4), a window wider than the card
count gets **no special handling** (Q2), and Discover is **not in this PRD** (Q3). A fifth question
this file had never asked — whether the new function should also replace the Library's inline column
arithmetic (`app/(tabs)/index.tsx`'s `gridColumns`) — was answered **new function only**: the
Library's version answers a different question (how many columns, discounted by a scrollbar
allowance, with flexible cards taking up the slack), and one signature for both would have to carry
that allowance and that flex. All five are recorded here rather than left in a chat so the next
session does not re-ask.

---

## Corrections to this file, found at sign-off 2026-11-14

The code was read against the four claims this file makes about it. **Three are wrong, and one of
them takes step 2 with it.** They are corrected in place below; they are listed here because the
standing lesson is that a plan file's stated hazards are checked against the code rather than
trusted.

1. **The Catch up band has no `marginHorizontal: -24`.** Constraints said the band "carries its own
   padding and a `marginHorizontal: -24` that cancels `webContainer`'s gutter". That negative margin
   is on **`webHeader`** (`recommend.tsx`:1384); `webCatchUpBand` (:1392) has `padding: 22` and no
   margin. **The conclusion survives on corrected arithmetic**: Catch up's available width is
   `W − 48 − 44` against Recommended's `W − 48`, so the two still differ at the same window and
   still have to be measured separately. At a 1440px window they cap to five and six columns
   respectively, which `__tests__/cardGrid.test.ts` now pins.
2. **`webCardGrid` is not the only `flexWrap: 'wrap'` style under `app/` and `src/`.** There are
   four others — `filterButtonsRow` (`recommend.tsx`:1332), `chipWrap` (`app/s/[slug].tsx`:664),
   `chipRow` (`DropReasonChips.tsx`:81), and a comment in `index.tsx`:1224 recording that the
   Library's grid deliberately is *not* one. None holds fixed-width cards, so the claim's *point*
   holds — nothing else inherits the bug or the fix — but the grep as described does not return one
   hit.
3. **The Catch up band has no `SectionLabel`.** Criterion 2 names "the Catch up band's
   `SectionLabel`" as the thing its grid must stay flush with. `webBandSectionLabel` is used only by
   `WebForYouSections` (:965). The band's grid sits under **`CatchUpKindTabs`** (:922), so that
   control is the alignment reference there. Criterion 2 is corrected accordingly.
4. **Step 2's mechanism is a no-op.** See "Step 2 is blocked" below — this is the one that matters.

---

## Problem

On wide web the "For you" grid packs fixed-width cards into a wrapping flex row. A wrapped flex row
packs from the left, so the **left gutter is a constant 24px** while the **right gutter is 24px plus
whatever did not fit** — up to one full column short of the next card. At eight columns that
remainder is large enough to read as a mistake, which is what the screenshot shows.

**The cause is arithmetic, not a stray margin**, read off the file rather than guessed:

| | Value | Where |
|---|---|---|
| Card width | `158 + 20` = **178px** | `recommend.tsx`'s `webCard` — a 158px cover column plus a 10px gutter each side |
| Gap | **16px** | `webCardGrid`: `flexDirection: 'row'`, `flexWrap: 'wrap'`, `gap: 16` |
| Container inset | **24px** each side | `webContainer: { paddingHorizontal: 24 }` |

So the column pitch is `178 + 16 = 194px`, and for an available width `W` the grid fits
`n = floor((W + 16) / 194)` columns, leaving `W - (194n - 16)` unused — anywhere from 0 to 193px,
entirely at the right.

**This is the only wrapped grid in the app.** `webCardGrid` is the sole `flexWrap: 'wrap'` grid
under `app/` and `src/`, so nothing else inherits either the bug or the fix. It is used **twice**,
though — the Catch up band (`recommend.tsx`:923) and the Recommended sections (:968) — which is a
detail the implementation has to respect and is why step 1 below measures rather than computes.

## What the answer rules out, and why the record matters

Four fixes were named. The user's answer eliminates three of them:

1. **`justifyContent: 'space-between'`** — equalises the outer edges but makes the *inter-card* gaps
   vary by row, and blows a two-card final row across the full width. Rejected on sight, before the
   question was asked.
2. **Centre the grid** — one property, cards keep their exact 158px cover, but the grid's left edge
   then no longer aligns with the section heading. **This is what the user answered "no" to**, so
   it is out.
3. **Let the card width flex** — symmetric *and* aligned, but the cover column stops being exactly
   158px, against that constant's own stated intent. Out for the same answer: it was the third
   option and was not chosen.
4. **Cap the container at a measured multiple of 194px.** Chosen. Keeps the heading alignment and
   the exact cover size; the cost is that on a very wide window the grid is narrower than the page.

**The cost is real and is accepted, not hidden.** At a window where ten columns nearly fit, capping
to nine throws away up to 193px of usable width — the grid looks narrower than it could be. The
user chose alignment over density knowing that is the trade, and criterion 4 below is what keeps it
from going unnoticed.

## Success criteria

1. On wide web, the grid's **left and right gutters are within 1px of each other** at every window
   width from the 900px breakpoint up to at least 2560px — the measurement, not a screenshot.
2. The grid's **left edge is still flush with the control or heading directly above it** at every
   one of those widths — "Series (56)" in Recommended, and `CatchUpKindTabs` in the Catch up band,
   which has no `SectionLabel` of its own (correction 3). This is the answer the whole file is
   written against, so it is a criterion rather than a hope.
3. The **cover column is still exactly 158px** and `webCard` is still 178px wide — the fix is to the
   container, never to the card.
4. **The leftover never exceeds one column pitch (194px)**, and the sum of the two gutters is the
   leftover. A window where the gutters are even *because the grid shrank by three columns* is a
   failure, not a pass.
5. The **inter-card gap is still a uniform 16px** on every row including the last — the thing
   `space-between` would have broken.
6. **Both grids** get it: Catch up's band and Recommended's sections. They render the same
   `webCardGrid` style, and a fix that reaches one is a drift.
7. Native and narrow web are **byte-for-byte unchanged**. Neither renders this grid at all.
8. `npx jest` and `npx tsc --noEmit` clean, with the column arithmetic tested as a pure function and
   its expected values derived on paper.

## Scope

**In:**
- A pure function that answers "given an available width, how wide should the grid be" and its
  tests.
- Wiring it into `webCardGrid`'s two call sites, through whatever measures the available width.
- The comment on `webCard`'s `158 + 20` gaining a pointer to it, since that constant is now load
  bearing for something outside its own file's layout.

**Explicitly out:**
- **Any change to the card itself** — width, padding, cover size, radius, shadow, the three text
  lines. The whole point of the chosen option is that the card does not move.
- **The Library's grid.** It is a `FlatList` with `numColumns`, not a wrapped flex row, and it does
  its own column arithmetic already. It was not what the screenshot showed and it is not in this.
- **The Discover grid**, for the same reason.
- **A responsive card size** — "bigger cards on bigger screens" is a different want with its own
  design, and it is option 3, which was declined.
- **The narrow-web and native layouts.** They use the mobile register, which has no wrapped grid.
- **Centring anything.** Option 2 was the thing not chosen.

## Constraints

- **The width must be measured, not computed from the window.** The two grids sit in containers with
  different insets — the Catch up band sits inside `webContainer`'s gutter *and* its own 22px
  padding (`W − 48 − 44`), while the Recommended sections sit inside the gutter alone (`W − 48`).
  Deriving
  the available width from `useWindowDimensions()` minus the sidebar minus 48 is right for one of
  them and wrong for the other, and the error is silent: the grid just caps one column early. `onLayout`
  on the grid's own parent is the only thing that is right for both by construction.
- **`webCard`'s width is the input, not a copy.** The function takes the card width and the gap as
  arguments and the style supplies them, or the two drift and the first symptom is a cap that is one
  column off at exactly one window width.
- **The arithmetic is domain logic** and belongs in `src/domain/`, called from the screen —
  `CLAUDE.md`'s Conventions, and the reason criterion 8 can be derived on paper at all.
- **No new dependency**, no layout library. This is one `Math.floor`.
- Every expected test figure derived on paper from the inputs.

## Edge cases

- **An available width narrower than one card** (178px). `floor((177+16)/194) = 0` columns, and a
  cap of `-16px` is nonsense. The function must floor at one column, and a single card then
  overflows its container the way it already does today — no worse, and this layout is gated at
  900px so it cannot happen in practice.
- **An available width that fits exactly n columns**, e.g. 194n − 16. The leftover is 0 and the cap
  is the available width itself. The grid must not shrink by a column through an off-by-one in the
  `+16`.
- **A final row with fewer cards than columns** — the common case. It packs from the left inside the
  capped box, and the inter-card gap stays 16px. Nothing about this changes.
- **Fewer cards than fit in one row** — three recommendations on a 2560px window. The cap is still
  computed from the *available* width, so the grid box is wide and three cards sit at its left. That
  is correct and is not a gutter bug; the right-hand space is empty because there is nothing to put
  in it, not because the arithmetic failed.
- **Resize**, including the one that crosses a column boundary. `onLayout` fires on resize in
  react-native-web, so the cap recomputes; the check must include a drag across at least one
  boundary rather than only two static widths.
- **The first paint, before `onLayout` has fired**, when the measured width is 0 or undefined. The
  grid must render uncapped for that frame rather than capped to one column — a visible one-column
  flash would be worse than the bug being fixed.
- **Catch up's band versus Recommended's sections** at the same window width. They have different
  available widths, so they may legitimately cap to different column counts. That is correct, and a
  check that expects them to match would be wrong.

## Open questions

1. **Does the cap apply to the Catch up band as well as Recommended, or only to the screen the
   screenshot showed?**
   *Recommended: both.* They are one style used twice, and a band whose cards run to a ragged right
   edge directly above a grid that does not is a worse inconsistency than the original defect. The
   alternative — Recommended only — is defensible if the band's own padding already hides the
   remainder, but it does not: the band's `webCardGrid` has the same arithmetic.

2. **What happens on a window wide enough for more columns than there are cards?**
   *Recommended: nothing special — cap to what fits, let the cards sit at the left.* The grid box
   being wider than its contents is not the defect this is about. The alternative, capping to the
   card *count*, would centre-shrink the box around three cards and make a short list look like a
   layout error.

3. **Does the Discover screen's grid get the same treatment later?**
   *Recommended: not in this PRD, and record the answer either way.* It is a different component
   with a different card, and this file's criterion 7 says this change does not reach it. If it has
   the same ragged edge it deserves its own line in "What is still owed", raised from a screenshot
   the way this one was, rather than being swept in on an assumption.

4. **Is a maximum column count wanted?**
   *Recommended: no.* On a 3440px window the grid would run to sixteen columns, which is a lot of
   posters but is what the user asked for ("equal gutters"), and a cap would re-introduce exactly
   the asymmetry this removes unless it were paired with centring — which is option 2, declined.
   Worth asking because it is the one thing a very wide monitor would show that no check here will.

## Steps

**Step 1 — the arithmetic, as a pure function. DONE 2026-11-14.** `src/domain/cardGrid.ts`:
`gridWidthForCards(availableWidth, cardWidth, gap)` returning the capped width, flooring at one
column. Ten tests in `__tests__/cardGrid.test.ts`, every figure derived on paper: an exact fit, one
pixel under, one pixel over, a width narrower than one card, a zero measurement, the 1440px window
for *both* grids (six columns and five — correction 1), a 2560px window, a non-default card size to
pin that the card width and gap are arguments, and criterion 4 as a property swept across every
width from 900 to 2560. **Mutation-checked against four broken variants** — dropping the `+ gap`
term (5 of 10 fail), dropping the one-column floor (2), `ceil` for `floor` (7), forgetting the
trailing `− gap` (10 of 10) — so the suite is known to be able to fail. **Check (the user's):** none
— this step draws nothing. Ended with `npx jest` green (80 suites, 1147 tests) and `npx tsc
--noEmit` clean.

---

## Step 2 was blocked — its mechanism did not do anything · **RESOLVED 2026-11-14**

**Found at sign-off, 2026-11-14, before any of it was built.** Step 2 as written below says to set
the computed width as the grid's `maxWidth` with `alignSelf: 'flex-start'` "so the left edge stays
put". **That combination renders pixel-for-pixel what the screen renders today**, so it cannot
satisfy criterion 1. The proof is three lines:

- `webCardGrid` has no `alignSelf`, so today it stretches to its parent and its box width *is* the
  available width `A`. Cards pack from the left and wrap at `n = floor((A + 16) / 194)`.
- Capping the box to `194n − 16` makes it wrap at `floor(((194n − 16) + 16) / 194) = n` — **the same
  n**. The cards are at the same x positions.
- The box draws nothing (no background, no border), so shrinking its right edge back onto the last
  card's right edge is invisible. The left gutter is still 24 and the right is still `24 + leftover`.

**Capping only moves the leftover if the capped box is then centred**, and the two criteria say so
between them: criterion 4 says "the sum of the two gutters is the leftover" and criterion 1 says
they are equal, which is `leftover / 2` each — centring, arithmetically. The file's "Explicitly
out: Centring anything" is what forbids the only thing that works, and it does so by conflating two
different centrings: **centring the grid alone** (option 2, declined, and rightly — it pulls the
first card off its heading) is not **centring the heading and the grid together as one capped
column**, which keeps them flush with each other and satisfies criteria 1, 2, 3, 4 and 5 at once.
That second thing is also the natural reading of the answer actually given — "cap **the
container**", not "cap the grid".

**So step 2 needed one decision before it could be built**, and it was the user's, being a question
about what the page should look like rather than about code. **Answered 2026-11-14: (a), cap and
centre the column** — and, asked separately because the band is a *visible* tinted box with two
places the cap could bite, **the Catch up band narrows itself** rather than staying full width
around a capped inner column. The three candidates were:

(a) **Cap and centre the content column** — heading and grid move together, equal page gutters,
first card still under its heading. **CHOSEN.** The cost, accepted: the column no longer starts at
the page's left edge, so on a wide window the whole "For you" content sits inboard of the sidebar by
up to 96px more than it does now.
(b) **Cap and centre only inside each grid's own container**, leaving the containers where they are.
For Recommended this is the same as (a). For the Catch up band it is not: the band is a *visible*
tinted box with a border and a gradient top edge, so centring its inner column leaves the band
full-width and pulls the tabs inboard with the cards, whereas capping the band itself narrows the
tint. **Declined for the band** — a full-width band with a strip of empty tint on its right, above a
Recommended grid with no equivalent, is a worse inconsistency than the one being fixed.
(c) **Let the card width flex after all** (option 3, declined at the first asking) — symmetric and
aligned with nothing moved, at the cost of the 158px cover column being 158px only at some widths.

Step 1 is unaffected by the answer: every variant needs `194n − 16`, which is what it computes.

**Step 2 — wire it into both grids. DONE 2026-11-14, on answer (a).** `useCappedGridWidth` in
`app/(tabs)/recommend.tsx` measures an **uncapped wrapper** inside each scroll's content and returns
a `maxWidth` for the caller's own box, `undefined` until the first layout. Recommended caps each
`webBandSection` — heading and grid as one column, inset 0; Catch up caps `webCatchUpBand` itself,
inset `WEB_BAND_PADDING * 2`, so the tint ends where the cards do. Both boxes carry
`alignSelf: 'center'` (what moves the leftover) and `width: '100%'` (what stops the shrink-wrap).
The three geometry numbers are now named constants read by both the styles and the arithmetic.
Four source-level tests in `__tests__/cappedCardGrid.test.ts` pin criterion 6 and the two
properties the cap does nothing without, mutation-checked — and **the first version of that file
failed its own mutation check**: its style-body slice ran forward into later styles, so deleting
`webBandSection`'s `width: '100%'` passed on a neighbour's copy of the string. It brace-matches now.
*The original wording follows, for what it got right:* `onLayout` on the grids' parent,
the measured width through the function, the result as the box's `maxWidth`. Uncapped until the
first measurement arrives (edge case above). **Two mechanics this file had not recorded, both of
them precedents in the same files.** First, `maxWidth` needs **`width: '100%'` beside it**: on
react-native-web `alignSelf: 'flex-start'` *alone* makes a container shrink-wrap, which for a
`flexWrap` row resolves to max-content — every card on one line and no wrapping at all. `webTabs`
(`recommend.tsx`:1375–1379) and `webGridContent` (`index.tsx`:1211–1220) each carry a comment about
having hit exactly this. Second, the `onLayout` must sit on a View **inside** the scroll content
(`webBandSection`, `webCatchUpBand`), not on the scroll view's wrapper — a wrapper measurement
includes the scrollbar gutter, which is why the Library needs its `GRID_SCROLLBAR_ALLOWANCE` of 16px
(`index.tsx`:85–89) and why measuring inside the content needs no such fudge. **Check (the user's):**
on wide web, **For you → Recommended** and **Catch up**, at a few window widths including a slow
drag from 900px out to full screen — the space left of the first card and right of the last must
look equal, the first card's left edge must stay under its section heading, and the gap between
cards must not change as the window moves. **Fails if** the gutters are even because the grid lost
several columns, if the heading and the first card come apart, if the inter-card gaps vary within a
row, or if a one-column flash appears on load.

**Ordering.** 1 before 2, and the reason is the usual one: the function is where the off-by-one
lives, and a wrong cap is much easier to see in a failing test than in a browser window at the one
width that triggers it.
