# PRD 14 — What the owner's own screens don't say

**Status:** **SIGNED OFF 2026-11-06**, written the same day. **q1 = A** (the four filter buttons
collapse into one), **q2 = A** (the Library header states the rollup *and* the explanation goes
beside the `Count` scope row); q3 = **no** and q4 = **yes**, both as recommended.

**All five steps are built** — 1-4 on 2026-11-06, 5 on 2026-11-07. `npx tsc --noEmit` clean,
**808 tests** (765 + 11 in `__tests__/firstViewport.test.ts` + 9 in `libraryTotals.test.ts` + 16 in
`libraryRollup.test.ts` + 6 in `countScopeHint.test.ts` + 1 in `themeContrast.test.ts`). Steps 2
and 3 are `npx jest` and are green. **Steps 1, 4 and 5 are looked at, and those three checks are
outstanding and are the user's — they are `build_plan.md`'s gate line 33, one sitting.** Nothing is
pushed. Delete this file once that line clears.

**§1b is overstated, and step 4 corrected it.** It says the Library header "has no rollup at all —
it is the title and the filter row, and nothing else". Both registers in fact carried
`48 series · 136 entries watched`: one tally across both halves, counting only `WATCHED` so a
skipped entry was missing from it, and with no denominator at all. That is the collapse
`DESIGN.md:416` bans and the figure the share page itself was fixed for on 2026-10-21, so the right
move was to **replace** it rather than add a line beside it — which also keeps §4's no-new-chrome
constraint trivially. The finding's substance holds: the owner was not given the dual count and a
stranger was.

**Plan reference:** `build_plan.md` plan 30, finding **30d** — "A's open items that three plans did
not touch". That section carried four items forward from Assessment A (2026-10-20) so they would
not be lost when that critique file is deleted.

**All four were re-verified in the working tree on 2026-11-06, and two of them are already done:**

| 30d item | state |
|---|---|
| The hero's three white glyphs name themselves only on hover, so a phone sees no words | **Already built.** `HeroActionButton` (`app/series/[id].tsx:720-757`) takes a `shortLabel` and renders it permanently under the icon when `Platform.OS !== 'web'`. Not in `HEAD` — it lives only in the uncommitted working tree, which is why `git log -S shortLabel` finds no commit for it. |
| The bin sits one 40px target from the exit × | **Already built, and in `HEAD`.** The `close` button is now last in `heroActions`, with the reason in a comment at `app/series/[id].tsx:450-451`: *"Last, so the exit is the corner itself — and so the destructive bin is no longer the button at the very edge."* |
| Recommended stacks five blocks before the first phone result | **Live.** §1a below. |
| Nothing in the app teaches the dual count | **Live.** §1b below. |

So this PRD covers two items, not four. The two that were done are recorded above rather than
silently dropped, because 30d's whole purpose was to stop them being lost — and because the plan's
preamble claims every item in it was re-verified before being written, which for 30d was not true.

**Written against the working tree.** ~55 files from plans 22, 23, 28, 29 and 30 are uncommitted, so
`origin/master` does not contain `AppChip.tsx`, `EntryRow.tsx` or the hero `shortLabel` at all.
Every line number below was read in the tree on 2026-11-06.

---

## 1. Problem

One theme, from two directions: **the owner's own screens tell them less than the app tells
everyone else.** A stranger holding a share link is given the library's headline figure in the
first line they read. The owner is given four filter buttons and a paragraph about their own taste
before the first recommendation, and is never given that headline figure at all.

### 1a. Recommended buries its first result on a phone

`app/(tabs)/recommend.tsx`, the `FOR_YOU` branch, in render order on a 390dp phone:

1. **Header band** (`:373-387`) — "For you", the subtitle "Finish what you started, or start
   something new.", and a refresh `IconButton`.
2. **`SegmentedButtons`** (`:394`) — Catch up / Recommended.
3. **Filter row** (`:436-468`) — **four** outlined Paper `Button`s: genre, sort, type, length.
   Three of the four exist on this tab only. At 390dp these wrap to two rows.
4. **`TasteProfileCard`** (`:585`) — prose about the reader.
5. **Up to two notice lines** (`:595-604`) — the recompute message and the generator notice.

Then `ForYouList`, whose own first child is a `Series` `SectionLabel`, and only then the first card.

Every one of those five has a reason, and three of the five carry a comment arguing for exactly
where they sit — the filter row is below the toggle because *"reading order should match — pick the
list, then narrow it"*, the taste card is above the list because *"a reader who disagrees with it
should be able to say so before scrolling sixty rows"*, the notice is above the list because *"it
is a statement about what the list below is and isn't"*. **Each argument is sound and the stack is
still wrong**, which is why this is a decision and not a fix: the question is not which block is
misplaced, it is that a screen called "For you" opens on five things that are not for you.

The wide-web register is not affected — it has the width to put the filters and the profile beside
the grid rather than above it.

### 1b. The owner never sees the figure their shared page gives strangers

`src/domain/statusLabel.ts`'s `progressPhrase` is the app's one wording of the dual count. It is
called in exactly three places:

- `app/s/[slug].tsx:275` — the **share page's subheading**, library-wide: *"18 shows · 12/18
  seasons, 2/4 movies watched"*. The first line a stranger reads.
- `app/s/[slug].tsx:589` — per show, inside a shared card.
- `app/series/[id].tsx:191` — per show, on the owner's Detail screen.

There is no library-wide call. **The owner's Library header has no rollup at all** — it is the
title and the filter row, and nothing else.

What the owner does have is a *lens* without a *figure*: `COUNT_SCOPES`
(`app/(tabs)/index.tsx:64-68`, rendered at `:672-689`) offers "Seasons & movies / Seasons only /
Movies only", and it appears **only when the Watched X/Y filter is selected**. So the one control
in the app that exists purely to let you read the two counts separately is reachable only after you
have already understood that there are two counts and gone looking for the filter that reveals it.

The dual count is, per 30d, *"the product's one real idea"* — two independent backlogs rather than
one percentage (`CLAUDE.md`, "Seasons and movies are two independent counts"). The app states it
per show, on two screens, and nowhere says it about the library as a whole or explains why it is
two numbers.

---

## 2. Success criteria

1. On a 390×844 phone, opening Recommended puts **at least one complete result card** in the first
   viewport, with no scrolling, in both appearances.
2. Nothing that is removed from that first viewport becomes unreachable — every filter, the taste
   profile and both notices stay available, at no more than one tap.
3. The Library's header states the library-wide dual count, in `progressPhrase`'s words, so the
   owner and a stranger reading the same library are given the same figure. Verified by both
   surfaces calling the same function, as `app/s/[slug].tsx:16` already asserts for the per-show
   labels.
4. A reader meeting "Watched 3/5 seasons, 2/3 movies" for the first time can find out why it is two
   numbers without leaving the app.
5. `npx tsc --noEmit` clean; `npx jest` green with new cases for any new domain function; no new
   MAL calls of any kind (both items are reads of Postgres data already in the query cache).

---

## 3. Scope

**In:**

- The phone render order of `app/(tabs)/recommend.tsx`'s `FOR_YOU` branch.
- A library-wide dual-count line in `app/(tabs)/index.tsx`'s header, both registers.
- One place that explains why the count is two numbers.
- Tests for any new pure function, and a test pinning that the Library and the share page word the
  rollup with the same function.

**Explicitly out:**

- **The wide-web Recommended layout.** It has the room; it is not the finding.
- **Catch up's render order.** The finding names Recommended. Catch up has one filter button, not
  four, and no taste card.
- **Changing what the dual count *is*,** or how it derives. `deriveSeriesStatus`, `statusLabel`,
  `progressPhrase` and `CountScope` are untouched — this is about surfacing them.
- **Removing any filter, the taste card, or either notice.** Criterion 2.
- **Onboarding.** A teaching line is not a tour; no new screen, no coach marks, nothing that
  appears once and then can't be found again.
- **The two 30d items already built** (the hero labels and the bin). Recorded in the header table,
  not re-done.
- **Committing or pushing anything.** Three checks from 30a-30c are already outstanding.

---

## 4. Constraints

- **`useHover` is a no-op off web** (`src/hooks/useHover.ts`), so nothing explanatory may depend on
  hover — this is the same mistake 30d's first item was about, and it must not be repeated in the
  fix for its fourth.
- **`progressPhrase` drops an empty half by itself** (`app/s/[slug].tsx:273-274`), so a library of
  only TV series must read "112/180 seasons" and not "112/180 seasons, 0/0 movies". The Library
  must not re-implement that trimming.
- **The guest case.** A guest account is a real account with a real library, so the header line has
  to behave for a library of 0 shows, 1 show, and a show with neither half resolved.
- **The library query is one query for the whole library** (`CLAUDE.md`, Tech stack), so a rollup
  costs no extra round trip — but it must be memoized off that query rather than recomputed per
  render, since the Library re-renders on every filter tap.
- **No new chrome on the wide register** without checking `DESIGN.md`'s header rules — the Library
  and Recommend headers are both "a surface strip closed by one hairline"
  (`app/(tabs)/recommend.tsx:367-371`), and a second line in one of them and not the other is
  drift of the kind plan 28 exists to prevent.

---

## 5. Edge cases

1. **Zero shows.** The Library's empty state already owns that screen (`app/(tabs)/index.tsx:780`);
   the rollup line must not render a "0 shows · " above it.
2. **One show, nothing marked.** `progressPhrase` returns "0/5 seasons" — correct, and must not be
   suppressed as though it were empty.
3. **A library of only standalone movies.** The seasons half is 0/0 and must be dropped, per §4.
4. **A library whose every show is Dropped or Watched-forgot.** `app/s/[slug].tsx:583-587` records
   that a `WATCHED_FORGOT` show's marks are *unknown*, so "0/2 seasons" would print an unknown as a
   zero. Whatever the share page does with those shows in its rollup, the Library must do the same
   — this is the one place the two could legitimately disagree, and they must not.
5. **A recompute in flight** on Recommended: whatever the reordering does, the notice must still
   land above the rows it describes, which is plan 9 step 3's point.
6. **Both notices at once** (recompute message *and* generator notice) — two lines, still above the
   list, still not pushing the first card out of the viewport.
7. **A filter that empties the list.** The first viewport then holds an empty state, not a card;
   criterion 1 is about an unfiltered open.

---

## 6. Open questions

**q1 (blocking) — how does Recommended's first card reach the first viewport?**

- **A (recommended): collapse the four filter buttons into one.** A single `Filters` outlined
  button showing a count when any is non-default, opening one sheet with all four controls. This is
  the largest block that is pure chrome, it is already four taps' worth of dialogs, and the
  existing reading-order argument survives intact — the row stays below the toggle, it is just one
  button wide instead of two rows tall. Cost: one more tap to reach a filter.
- **B: collapse the `TasteProfileCard` to one line on phone,** tappable to expand. Bigger saving
  than A, but it demotes the one thing on the screen that explains the ranking, and its comment's
  argument ("a reader who disagrees with it should be able to say so before scrolling") is
  specifically about it being *read*, not merely reachable.
- **C: both A and B.**
- **D: drop the header subtitle on this screen.** Cheapest, smallest saving, and the subtitle's own
  comment says it "earns its line by naming the two tabs directly below it".

**q2 (blocking) — what does the Library header say, and does it teach or just state?**

- **A (recommended): state it, and teach it where the lens already is.** The header carries
  `progressPhrase`'s rollup — "48 shows · 112/180 seasons, 24/40 movies watched" — and the
  explanation goes next to the `Count` scope row, which is the control the sentence is actually
  about. One line there, permanently, not a dismissible tip.
- **B: state it only.** The figure in the header, no explanation anywhere. Closes criterion 3,
  leaves criterion 4 open.
- **C: a dedicated explanation elsewhere** (a line in the empty state, or under Account). Reachable
  but far from the numbers it explains.

**q3 (non-blocking) — should the `Count` scope row appear on more than the Watched X/Y filter?**
It is currently gated to that one tab because *"everywhere else there's nothing to scope"*, which
is true of the *rows* but not of the header figure, if the header figure gains a scope. Recommended
answer: **no** — leave the gate alone, and let the header line always read both halves. Changing
the gate is a change to what the filter row means, and that is not this PRD's subject.

**q4 (non-blocking) — does the wide-web Library header get the same line?**
Recommended: **yes**, for the §4 drift reason, and because the wide register has the room. Flagged
separately because it is the one part of this that touches a layout the finding did not name.

---

## 7. Implementation plan

Each step ends with a check the user runs, per `CLAUDE.md`. Steps 1-2 are q1; steps 3-5 are q2.

1. **One filters button on phone** (q1=A). **Built 2026-11-06.** On the phone register the four
   `Button`s in the `FOR_YOU` row become one `Filters` button carrying the non-default count,
   opening one sheet with all four controls inline. Wide web keeps its four buttons and four
   dialogs.

   **"Reused, not rewritten" meant extracting them**, which this step's wording did not say and
   should have: each control's markup lived inline in its own `Dialog`, so a second register could
   only have a copy. There are now four components — `GenreFilterControl`, `SortFilterControl`,
   `TypeFilterControl`, `LengthFilterControl` — and both registers render the same one, because a
   duplicated radio group is how one register ends up offering an option the other does not.

   Three decisions inside it, each recorded in a comment at the site:
   - **The badge counts `activeForYouFilters`, so sort is not counted.** Sort reorders a list, it
     never shortens one — the rule `clearFilters` already follows. A badge counting it would promise
     that something had been hidden.
   - **Sort is still *in* the sheet**, uncounted. It was one of the four buttons, and leaving it out
     would mean a fifth button on the row this step exists to shorten.
   - **All four inline, not four rows opening four dialogs.** Setting two filters is then one visit
     rather than two — fewer taps than the four buttons it replaces, where the row-of-rows shape
     would have been more. The genre list stops being a `FlatList` for this: inside the sheet it is
     one section of a `ScrollView`, and a virtualized list nested in a scroll view of the same
     orientation loses its windowing while warning about it. It is bounded by the genres present in
     the current list, so there is nothing to window.

   *Check:* Recommended on a phone — one filters button, every filter still reachable, the count on
   the button matching what you set.
2. **Measure the first viewport.** **Built 2026-11-06** as
   `__tests__/firstViewport.test.ts`, 11 cases: the three blocks inside the `FOR_YOU` fragment above
   the list in order, both notices still conditional, the row's five `Button`s with exactly one
   reachable on a phone, the badge's count derived from the three *narrowing* filters with sort
   excluded, and each of the four extracted controls defined once and used twice.

   Two things the writing of it settled:
   - **The slice is anchored backwards.** It walks back from the fragment's first child to the
     ternary arm that opens it, rather than forwards from that child, because anchoring on the card
     would leave a blind spot at exactly the position a new block is most likely to be added.
   - **The row holds five `Button`s, not four**, which this plan's own §1a wording implied. All four
     original triggers survive for the wide register and the phone trigger is a fifth element beside
     them, so 4 + 1 elements serve 4 settable controls. The first figure derived for the test was 4
     and was wrong; re-derived rather than copied off the failure.

   Three breakages were confirmed to turn it red: a sixth block above the list, sort folded into the
   badge's count, and a second button reachable on a phone.
   *Check:* `npx jest` — green.
3. **A pure `libraryTotals(series)` in `src/domain/`.** **Built 2026-11-06** in
   `src/domain/series.ts`, beside the `entryProgress` it is the sum of, with
   `__tests__/libraryTotals.test.ts` (9 cases, every figure derived on paper from the entries
   listed beside it).

   **Case 4 was settled by reading `app/s/[slug].tsx`, and the answer is "count them".** That
   file's rollup memo (`:158-182`) sums every show's `progress` with **no status filter at all**,
   so a Dropped or Watched-forgot show contributes its marks as they stand. There is a real tension
   in that, and it is not a contradiction: the *per-show* card at `:583-587` does suppress the
   counts phrase for `WATCHED_FORGOT`, because that status asserts the marks are unknown and
   "0/2 seasons" would sit under a pill saying the show was watched — but suppression is a
   per-row decision about a contradiction with the pill beside it, and a library-wide figure has no
   pill to contradict. Excluding those shows here would have made the header disagree with the
   share page, which §5 case 4 names as the one disagreement that must not exist.

   Three more decisions, each recorded in the function's own comment:
   - **The parameter type cannot see status.** It is structural — anything with `entries` carrying
     a `kind` and a `watchState` — so `manualStatus` is not merely ignored, it is unreadable, and
     both the Library's `Series` and the share page's `SharedSeries` reach it unchanged. That is
     what lets step 4 give the two surfaces one function rather than a copy each.
   - **A plain tally, not the status label's consecutive run.** A show watched out of order
     contributes 2 of 3 where its own pill reads 1/3. Both are right and they answer different
     questions; the test pins the pair so the difference is deliberate rather than discovered.
   - **An empty library returns zeros, not null**, and `progressPhrase` turns those into "".
     Suppressing a "0 shows ·" above the empty state is the header's job (§5 case 1), not this
     function's — while a library with one unwatched five-season show totals 0/5 and must print
     (§5 case 2).

   Two breakages were confirmed to turn the test red: accumulating both halves into one, and
   dropping `skipped` from the sum.
   *Check:* `npx jest` — green, 785 tests.
4. **The Library header line,** both registers. **Built 2026-11-06.** One memo,
   `progressPhrase(libraryTotals(seriesList))`, serving both headers; it replaced the
   `watchedEntryCount` reduce described above. The share page's own rollup — a written-out
   accumulator in its `summary` memo — now calls `libraryTotals` too, which is what makes the two
   surfaces share the figure rather than agree about it by hand. `__tests__/libraryRollup.test.ts`,
   16 cases.

   Four decisions, each recorded at its site:
   - **The count noun was left alone: the Library says "48 series", the share page "18 shows".**
     `GLOSSARY.md` names the thing a *Series* and lists "show" under *Avoid*, while the share page
     is written for a stranger; the **figure** is what criterion 3 and §8's check are about, and
     both surfaces now word it with the same two functions, down to the ` · … watched` affix the
     test pins. Unifying the noun would mean re-wording a stranger-facing page this PRD did not
     name. Flagged rather than done.
   - **The wide register keeps the figure on its header row**, not on a second line under the
     title. Both this header and Recommend's are "a surface strip closed by one hairline", and a
     second line in one and not the other is the drift §4 names. The phone register has no room on
     its row, which is why that one already stacks.
   - **An empty library renders no line at all**, rather than "0 series" over the empty state that
     already owns the screen (§5 case 1). Guarded on the library's length and not on the phrase,
     because the phrase is also "" for a library whose shows have no entries — which is not that
     case.
   - **A test that holds "both registers", not just "somewhere in the file".** The suffix check
     counts sites — 2 in the Library, 1 on the share page — after a probe that removed the figure
     from the phone register alone passed a presence check. A single component renders both
     headers, so presence is satisfied by either one of them.

   Three breakages were confirmed to turn it red: the share page accumulating its own totals again,
   the Library tallying `watchState === 'WATCHED'` again, and the figure dropped from one register.
   *Check:* the Library on a phone and a wide window, light and dark; the figure matching what your
   own share link says.
5. **The teaching line** beside the `Count` scope row (q2=A). **Built 2026-11-07.** One sentence,
   the same words in both registers: *"Seasons and movies are counted separately — one number
   would hide whichever half you haven't finished."* Under the chip row on a phone, under the three
   `Count` rows in the wide filter column. `__tests__/countScopeHint.test.ts`, 6 cases, plus one
   new case in `__tests__/themeContrast.test.ts`.

   Five decisions, each recorded at the site:
   - **Permanent plain `Text`, with nothing to hover and nothing to dismiss.** §4's constraint, and
     the one this step most had to honour: `useHover` is a no-op off web, so a tooltip would say
     nothing at all on a phone — the exact mistake 30d's first item was about, in the fix for its
     fourth. The test fails if either sentence acquires a wrapper carrying `&&` or a ternary.
   - **Below the control, not above it.** The chips are what the sentence is about, so it reads as
     their supporting text. It also *cannot* go inside the phone row, which is a horizontal
     `ScrollView` a sentence would scroll off the edge of.
   - **"movies", not "films"** — `GLOSSARY.md`'s word, and the word the three chips above it use.
   - **Both registers, same sentence.** A line in one and not the other is §4's drift; the test
     counts two occurrences rather than checking for one, because a single component renders both
     headers and a presence check is satisfied by either.
   - **13px on the phone, 12px in the 200px filter column**, both Muted Ink on the page. That is
     **5.25:1 in light and 7.85:1 in dark** — computed from the hexes, now pinned in
     `__tests__/themeContrast.test.ts`, which had no `textMuted`-on-`background` case at all
     despite the header's own count line already using it. Both clear AA for body text, so
     "legible in both appearances" is arithmetic rather than a judgement.

   Two breakages were confirmed to turn it red: the phone sentence gated on `hovered`, and the wide
   register's sentence deleted.
   *Check:* Library → **Part-way through** (the filter's live label; §1b wrote it as "Watched X/Y")
   — one sentence saying why there are two numbers, legible in both appearances, no hover involved.

---

## 8. The check, when this is built

Steps 1, 4 and 5 are looked at; steps 2 and 3 are run. The whole of it is one sitting:

- Recommended on a phone, unfiltered, light and dark: **a complete result card in the first
  viewport**, and one filters button that still reaches all four filters.
- The Library on a phone and a wide window: a rollup line in the header whose figure **matches your
  own share link's subheading exactly**. If the two disagree, that is the failure — it is the one
  thing both surfaces are supposed to read off the same function.
- Library → Watched X/Y: one sentence by the `Count` row explaining the two numbers.
- `npx jest`, `npx tsc --noEmit`.

**Failure looks like** a first viewport that still needs a scroll; a filters button whose count
disagrees with what is actually filtered; a header figure that differs from the share page's; a
library of only TV series reading "0/0 movies"; or an empty library rendering "0 shows ·" above its
onboarding card.
