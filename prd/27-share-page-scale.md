# prd/27 — The shared list page reads too small

> ## SIGNED OFF 2026-11-18 — six as recommended, **q3 changed by the user**, q6 closed by plan 44
>
> Part of the "sign off all" sitting, and **signed after `prd/30` deliberately**, which is what
> `prd/30` q3 asked for ("land this plan first, then re-read `prd/27` before signing it"). That
> re-read is what moved q3.
>
> **q1** exactly the Library's list-row scale, no further. **q2** no — the genre line stays
> `bodySmall` 12. **q4** no — the 64×90 thumb does not grow. **q5** gate line 9 re-run in full, both
> looks. **q7** yes, a fresh capture inside step 3, asking first since it needs the user's dev server.
>
> **q3 — CHANGED. The status line is left alone: `numberOfLines` stays 1 and the `spacer` stays.**
> The recommendation was "let it wrap to two lines, delete the `spacer`", and its entire warrant was
> a measured truncation. **Plan 44 removes that truncation before this plan starts**: once
> `WATCHED_PARTIAL` stops carrying figures, the longest label on the page is
> `Watched (forgot details)` at **168.8px at 14px against 196px usable**, so nothing is cut and
> there is nothing to wrap. The `spacer` is `flex: 1` and deliberately pushes the counts to the
> bottom of the 90px row; deleting it was only ever a way to make room, so with no room needed it
> would be an unrequested visual change. **Plan 41 is therefore purely the type-scale change it was
> named for.**
>
> **q6 — no longer a question.** It asked whether to take the `WATCHED_PARTIAL` double-print here.
> Plan 44 takes it, so this plan neither takes it nor defers it.


**Raised by the user 2026-11-10** from a browser screenshot, having had to zoom in to read the
page. Carried in `build_plan.md`'s "What is still owed" until promoted 2026-11-14. **Unsigned.**

The page is `app/s/[slug].tsx` — the one screen in this app written for a stranger, and the one
screen whose reader cannot zoom with a pinch because they are on a desktop browser at arm's length.

---

## Corrections to the carried entry, found while writing this file

The "What is still owed" entry got two things wrong and missed five. They are listed first because
three of them change what the work is.

1. **"Gate line 9 is still unticked and still names them" — it is ticked.** Line 9 went `- [x]` in
   commit `6d2215c` ("The split that undid itself"), **dated 2026-11-11 — the day after this
   complaint was raised.** So the position is the opposite of what the entry describes: the user
   passed the check that blesses the 920px measure and the 64×90 thumb *after* saying the page reads
   too small. Growing the type does not "reopen a line that is still open"; it reopens a line that
   is **closed, with their own confirmation on it.** That is the single most important fact in this
   file, and it is why criterion 6 and step 3 exist. It is also why question 3's answer is the one
   that leaves both of those numbers alone.

2. **"Four small faces on a nine-hundred-pixel measure" — the measure the text actually gets is
   278px, not 920.** The wide row is three columns, and `MAX_WIDTH` is not the constraint on any of
   them. Derived from the style sheet, outside in:

   | | px | from |
   |---|---|---|
   | `page` maxWidth | 920 | `MAX_WIDTH` |
   | less `wideBody` paddingHorizontal ×2 | −32 | `spacing.lg` |
   | less `sidebar` + row gap | −232 −24 | `SIDEBAR_WIDTH`, `spacing.xl` |
   | = `listColumn` | **632** | `flex: 1` |
   | less `listContent` paddingHorizontal ×2 | −32 | `spacing.lg` |
   | less `row` border ×2 + padding ×2 | −2 −16 | `spacing.sm` |
   | = row content | **582** | |
   | less cover + two gaps + `statusColumn` | −64 −24 −216 | |
   | = **`rowText`** | **278** | `flex: 1, minWidth: 0` |

3. **Missed, and this is the finding that turns the plan from a font bump into a bug fix: the status
   label already truncates, today, at 12px.** Inside the 216px `statusColumn`, `statusLine` spends
   8px on the dot and 12px on two gaps, leaving **196px** for `statusText` (`numberOfLines={1}`,
   `flexShrink: 1`). Measured by summing advances out of the shipped TTF's own `hmtx` table —
   `PlusJakartaSans_400Regular`, which is what `bodySmall` and `bodyMedium` resolve to — with no
   browser and no dev server involved:

   | label | chars | at 12px | at 14px |
   |---|---|---|---|
   | `Watched 00/00 seasons, 00/00 movies` *(two-digit worst case)* | 35 | **247.3px** | **280.9px** |
   | `Watched 60/80 seasons, 60/80 movies` | 35 | **241.5px** | 274.2px |
   | `Watched 10/15 seasons, 10/15 movies` | 35 | **227.1px** | 257.4px |
   | `Watched 12/18 seasons, 2/4 movies` | 33 | **214.6px** | 243.2px |
   | `Watched 3/5 seasons, 2/3 movies` | 31 | **204.6px** | 232.0px |
   | `Watched (forgot details)` | 24 | 149.1px | 168.8px |
   | `Currently watching` | 18 | 114.4px | 129.6px |

   Every part-way label with **both** halves exceeds 196px and ellipsizes — by 51px in the worst
   case. The half that gets cut is the movies half, which is the exact collapse the dual count exists
   to prevent and which this page got wrong once before (`DESIGN.md`, "One track per half": "The
   share page drew exactly that until 2026-10-18").

   **Plus Jakarta Sans has proportional digits**, which is why the table needs a worst-case row and
   not just a typical one: `0` is 0.732em and `1` is 0.371em, so two labels of identical character
   length differ by 20px. **A column sized against `10/15` is not sized against `00/00`** — the first
   draft of this file recommended 280px on exactly that mistake, which would still have truncated by
   15px. Any answer that sizes a fixed box to a measured string has this cliff in it somewhere; the
   recommended answer removes the box instead.

4. **Missed: the narrow register does not have this problem.** Below the 900px
   `WEB_WIDE_BREAKPOINT`, `statusBlock` moves *inside* `rowText` as `statusStacked`, so the status
   line gets the full text column: at a 390px viewport that is 264px wide, 250px after the dot and
   its gap. The typical label fits today and still fits at 14px. The two registers have different
   constraints and only one of them is tight — which also means the register the user was reading in
   (a browser, wide) is the one that is short. That is not a coincidence.

5. **Missed: the row prints its figures twice, for exactly one status.** `label` is
   `statusLabel(status)`, which for `WATCHED_PARTIAL` *contains* the phrase
   ("Watched 12/18 seasons, 2/4 movies"), and `counts` is `progressPhrase(halves)` — the same
   figures again ("12/18 seasons, 2/4 movies") on the line under the meter. For the other five
   statuses the label is a bare kind and the counts line earns its place. **The owner's own Library
   row does not do this**: it draws `statusLabel` and the meter and no counts line at all. One
   consequence worth stating plainly: today the truncation in finding 3 is *masked* by the
   duplicate, which is the likeliest reason nobody has reported a cut-off label — and it is why the
   duplicate cannot be deleted ahead of fixing the label. **It is out of scope anyway**; see Scope
   and question 6 for why removing it is its own plan.

   **That plan now exists, and it inverts this paragraph's ordering — added 2026-11-14's seventh
   sitting.** `prd/30` (plan 44, built and the file deleted — `git show 0d91049:prd/30-doubled-figures.md`) resolves the duplicate by dropping the row's
   `WATCHED_PARTIAL` label to the status *kind*, not by deleting the counts line. "The duplicate
   cannot be deleted ahead of fixing the label" is true of the deletion branch and **moot** under
   that one: the label stops carrying figures, so there is nothing left to mask. It also **closes
   finding 3 above** — every label in the table that exceeded 196px is a `WATCHED_PARTIAL` one, and
   the longest remaining kind label is `Watched (forgot details)` at **149.1px at 12px / 168.8px at
   14px**. So if plan 44 lands first, this file's status-line recommendation (wrap to two lines,
   delete the `spacer`) is solving a truncation that no longer exists, and findings 1, 2, 4 and 6
   are what remains of this plan. `prd/30` q3 is where that ordering is decided.

6. **Missed: the page is set one step smaller than the owner's own list row, on both faces, while
   carrying more.** Read from source, not recalled:

   | | Library `SeriesRow` (owner) | share `SeriesRow` (stranger) |
   |---|---|---|
   | cover | 56×80 | **64×90** |
   | title | `titleMedium` 16px | **`titleSmall` 14px** |
   | status | `bodyMedium` 14px | **`bodySmall` 12px** |
   | genre line | none | `bodySmall` 12px |
   | counts line | none | `bodySmall` 12px |

   The page written for someone who has never seen this library has a **bigger cover and smaller
   type** than the page written for the person who already knows it, and it puts two more lines of
   text in the row. That comparison is the whole argument for what the new sizes should be: they are
   not a new scale, they are the scale this app already uses for a list row.

7. **A stale comment to fix in passing**, not a correction to the entry. The style sheet says "its
   labels read at `bodySmall` rather than the chip's default", and that is **false** —
   `filterText`/`filterTextActive` set `color` only, so the sidebar's chip labels are already at
   `AppChip`'s own 14px. The sidebar is not part of the complaint, and a comment claiming it is small
   is what would send a later reader to the wrong place.

---

## Problem

Every line of a share-page row is at the small end of the type scale: `titleSmall` 14px for the
title and `bodySmall` 12px for the genres, the status and the counts. A reader who does not know
the library, on a desktop browser at normal viewing distance, had to zoom the browser to read it.
Three of the four faces in a row are 12px, and the smallest things on the page — the attribution and
the abuse-reporting line — are 11px. Underneath the complaint, and unreported because the duplicate
line hides it, the status label is being cut off.

Corroboration, flagged for what it is — and **the file is gone**, deleted with the rest of
`.design-review/` on 2026-11-27, so this is a claim recorded rather than one re-checkable:
`.design-review/capture/shared-page__1440__light.html`, the
only captured frame of this page, counts **58 elements at 12px, 11 at 14px, 4 at 11px and 1 at
24px**. It was captured **2026-10-20**, before the 2026-10-22 narrowing from 1180 to 920 and before
plan 28 routed the filter chips through `AppChip`, so its *widths* are stale and its 12px census is
pre-chip-rework. **There is no post-narrowing capture of this page at all**, which is its own small
finding: nobody has looked at this page's current geometry in a frame.

## Success criteria

1. A row's title and status read at the same sizes the owner's own Library list row uses — the app's
   existing list scale, not a new one.
2. **No status label is ellipsized in either register, for any count the model can produce.** This
   is a regression fixed, not a nice-to-have: it fails today. "Any count" rather than "two-digit
   counts" is deliberate — finding 3's digit cliff is what a per-string width budget gets wrong.
3. The genre line stays visibly secondary to the title, so the row still reads title-first.
4. The wide row's **height does not grow**: the 90px cover still sets it, so the change costs
   vertical space on the phone register only.
5. No shared component changes. `MalAttribution`, `SectionLabel`, `AppChip`, `SeriesTitleText` and
   `ProgressMeter` are used on other screens and are untouched by this plan.
6. **Gate line 9 is explicitly reopened and re-run**, rather than left ticked against a page that
   moved. Under the recommended answer its *stated numbers do not change* — the measure stays ~920
   and the thumb stays 64×90 — so the line is re-run as written rather than re-worded.
7. The owner's own Library scale does not move. That is check 23's business (`build_plan.md`), and
   this plan must not be the thing that changes it.
8. The narrow/phone register uses the same sizes as wide. One scale, two layouts.

## Scope

**In:**
- `app/s/[slug].tsx` only: the four row faces, `statusText`'s line clamp, and the redundant
  `spacer`.
- A test pinning the row's variants and the widths they live inside, so a future change to one
  without the other fails.
- The false style-sheet comment about `bodySmall` labels (finding 7).
- Gate line 9's re-run.

**Out, explicitly:**
- **`MAX_WIDTH` and `SIDEBAR_WIDTH`.** Both stay. Under the recommended answer to question 3 no
  width moves at all, which is what keeps criterion 6 cheap. See question 3 for the alternative that
  moves them and what it costs.
- **The `WATCHED_PARTIAL` double-print (finding 5).** Removing the counts line means moving
  `ProgressMeter` out of the `counts.length > 0` branch — and `DESIGN.md` records that this branch
  is the *only* reason the share page closes the `WATCHED_FORGOT` "meter with no counts" hole, and
  that it closes it "by accident of structure rather than by rule". Untangling that reopens a
  documented hole on the one surface that does not have it, on three other surfaces' behalf. It is a
  separate plan with its own check, recorded in "What is still owed" rather than taken here.
- **`MalAttribution`'s 11px and the 11px report line.** Both are `labelSmall`; `MalAttribution` is
  shared with every screen in the app, and the report line is deliberately quiet footer text that no
  reader needs to read. Raising either is an app-wide type decision, not this page's.
- **The 64×90 thumb.** It is already the largest cover in any list in this app. See question 4.
- **The sidebar.** Its chip labels are already 14px (finding 7).
- **The Library, Discover, Recommendations and Series Detail scales.** Criterion 7.
- **Anything about what the share payload carries.** No data change, no Edge Function change, no
  `SharedLibraryRepository` change, no compliance surface touched: this is four `variant` props, a
  line clamp and a deleted `<View>`.

## Constraints

- **Letting the label wrap costs no width and, in the wide register, no height.** `statusText`'s
  longest *unbreakable* chunk is the word `Watched` at **63.3px** (`seasons,` is 61.0px, `00/00` is
  48.2px), so a two-line clamp fits every label the model can produce inside the existing 216px
  column with 138px to spare — no cliff, at any digit width, at either size.
- **Wide-register row height, with the worst case drawn:** `statusColumn` becomes 40 (two 20px
  lines) + 5 (meter) + 20 (counts) + 10 (two 5px gaps) = **75px**, and `rowText` becomes 48 (two
  24px title lines) + 3 + 16 = **67px**. Both are under the cover's **90px**, so the cover still
  sets the row height and criterion 4 holds by arithmetic rather than by hope.
- **Narrow-register row height grows, and that is where the cost lands.** `statusBlock` stacks
  inside `rowText`, so a row goes from ~110px to **~126px** with a one-line status, and to **~146px**
  on a part-way show whose label wraps. Accepted: a phone list that is 15% taller and legible beats
  one that is compact and was zoomed.
- **Only `fontFamily` is themed, never `fontSize`.** `src/theme/fonts.ts`'s `paperFontConfig` sets a
  family per variant and nothing else, so every size here is Paper's own MD3 token — `titleMedium`
  16/24/0.15, `titleSmall` 14/20/0.1, `bodyMedium` 14/20/0.25, `bodySmall` 12/16/0.4. Changing a
  `variant` prop is the whole mechanism; **no size literal is introduced anywhere.**
- **The title has room at 16px without taking any.** Measured from `ZenKakuGothicNew_700Bold`
  (which `SeriesTitleText` forces, overriding `titleSmall`'s configured family) at `titleMedium` 16px
  with `letterSpacing: 0.15`: the unchanged 278px box takes ~35.6 characters a line, **71 over the
  two lines `numberOfLines={2}` allows**. The longest title measured, "Mobile Suit Gundam:
  Iron-Blooded Orphans" (40 chars), needs 312.4px — two lines, comfortably.
- **The `spacer` is dead weight.** It is a `flex: 1` `<View>` after the text in a row whose
  `justifyContent` is already `flex-start`, so it pushes nothing; all it contributes is a 6px gap
  taken out of the label's width. Deleting it is a simplification, not a layout change.
- **No test pins these numbers today.** Ten test files read `app/s/[slug].tsx`, and not one of them
  looks at a type variant or a width — so nothing will fail to warn us, which is why step 2 adds a
  test rather than relying on the suite.
- **Measured, never eyeballed.** Every figure in this file came from summing `hmtx` advances in the
  shipped TTFs or from the style sheet's own constants. The standing rule in this repo is that a
  layout claim is confirmed with measured bounds; the browser half of that is step 3.

## Edge cases

- **A one-show library**, which line 9 names explicitly: one row on the unchanged measure. The row
  is `flex: 1` in the list column, so it fills the width regardless of count — nothing here makes a
  single row look different from the top row of fifty.
- **A fifty-show library**, line 9's other half: the type bump is per-row, so the page simply gets
  longer. Worth the check because a 16px title over two lines on fifty rows is the first time this
  page has been dense.
- **A status label that wraps.** `Watched 00/00 seasons, 00/00 movies` breaks after `seasons,`,
  leaving `00/00 movies` on the second line — a clean break at the boundary between the two halves,
  which is the one place it should break. Worth looking at in the check, because it is the only
  visible consequence of the recommended answer.
- **A title that needs three lines.** `numberOfLines={2}` ellipsizes it, as it does today — at 278px
  and 16px that is a title past ~71 characters, against ~82 today. Accepted: a two-line clamp is the
  existing rule and this plan does not change it.
- **`WATCHED_FORGOT`.** `counts` is `''`, so the meter and the counts line are both suppressed and
  only the 14px label draws. Unchanged, and must stay unchanged (see Scope).
- **A library with only movies, or only seasons.** `progressPhrase` drops the empty half, so the
  label is ~20 characters and never approaches one line's worth. Fine.
- **A viewport at exactly 899/900.** The breakpoint is unchanged; `useIsWideWeb` still flips at 900,
  where the sidebar appears and the status block moves out of `rowText`.
- **Native.** `Platform.OS === 'web'` gates `isWide`, so a phone always takes the narrow path and
  always has. The page is reachable on native only by deep link.
- **A genre line long enough to ellipsize.** Unchanged at `bodySmall` 12 in an unchanged 278px box,
  so it cuts at exactly the same place it does today.
- **A dark-register read.** Nothing here touches colour, and `makeStyles` resolves both themes from
  the same keys — but the check should be run in whichever register the original screenshot was
  taken in, since contrast and perceived size interact.

## Open questions

1. **Does the type move to the Library's list-row scale (title `titleMedium` 16, status and counts
   `bodyMedium` 14), or further?**
   *Recommended: exactly the Library's scale, and no further.* It is the one answer that introduces
   no new number and can be justified by pointing at an existing row (finding 6). Going further —
   `titleLarge` 22, say — would make this page the largest-set list in the app, which is a different
   claim than "a stranger should be able to read it", and would start pushing `rowText` past the
   cover's 90px and growing the wide row. The alternative worth naming: **status to `bodyMedium` 14
   but title left at `titleSmall` 14**, which fixes the measured truncation and leaves the title
   alone. That is the minimal fix and it is defensible, but it leaves the title the same size as the
   body text beside it, so the row would have no typographic hierarchy at all.

2. **Does the genre line move with them?**
   *Recommended: no — it stays `bodySmall` 12.* It is the only line in the row that is pure
   secondary metadata, it is the line most likely to ellipsize, and leaving it at 12 is what keeps
   criterion 3 true. If every line moves one step, the row has the same flat hierarchy it has now,
   one size up.

3. **How does the status label stop being cut: let it wrap to two lines, or widen the column to fit
   it on one?**
   *Recommended: let it wrap — `numberOfLines={1}` → `{2}`, delete the `spacer`, and change no width
   at all.* Four reasons, in order of weight. It is the only answer with **no digit cliff**: the
   longest unbreakable chunk is 63.3px against 202px available, so it cannot be defeated by a count
   nobody anticipated, which is what criterion 2 asks for. It leaves **`MAX_WIDTH` and the thumb
   untouched**, so gate line 9's stated numbers stay true and the line is re-run as written instead
   of re-worded — the cheapest possible answer to correction 1. It costs the title **nothing**: the
   278px box is kept, where 16px holds ~71 characters over two lines. And in the wide register it
   costs **no height**, because the 90px cover still dominates.
   *The alternative, measured so the trade is visible:* `statusColumn` 216 → **296** and `MAX_WIDTH`
   920 → **960** fits the 280.9px worst case on one line — but it moves both numbers gate line 9
   names, drops `rowText` to **238px** (~27.5 characters a line at 16px, *worse* than today's ~40 at
   14px), and still has a cliff one step out: a three-digit season count measures 280.0px and would
   sit 2px inside the budget. A third option, shortening the label itself, is out — `statusLabel` is
   shared with the owner's Library by design (`__tests__/statusLabel.test.ts`: "Two surfaces, one
   vocabulary").

4. **Does the 64×90 thumb grow with the type?**
   *Recommended: no.* It is already larger than the Library row's 56×80, it is what sets the wide
   row's height (and therefore what makes criterion 4 free), and the complaint was about reading,
   not about the art. Worth asking because gate line 9 names the thumb by name and a reader might
   reasonably expect both to move together — and if the answer is yes, every height figure in
   Constraints has to be redone before step 2.

5. **Does gate line 9 get re-run in full, or only its measure-and-thumb clause?**
   *Recommended: in full, both the one-show and the fifty-show looks.* Its three clauses are about
   the same rendering of the same rows, and a type change touches all of them — the two-count
   subheading sits at `bodyMedium` on the same page, and the "`Watched (forgot details)` shows no
   `0/2 seasons`" clause is the `counts`-suppression branch this plan edits around without touching.
   Re-running only one clause is the cheaper answer and would leave the other two ticked against a
   page that moved.

6. **The `WATCHED_PARTIAL` double-print (finding 5): out of scope, as recommended — or taken here?**
   *Recommended: out, with the reason recorded in "What is still owed".* Removing the counts line
   requires moving `ProgressMeter` out of the `counts.length > 0` branch, and `DESIGN.md` says that
   branch is the only thing making this page the one surface where a `WATCHED_FORGOT` series does
   not draw a meter under no counts. Fixing a repetition by reopening a documented contradiction is
   the wrong trade in a plan whose point is legibility. Worth asking because the repetition is the
   most *visible* thing in the row once the type is readable — and more so once the status label
   wraps to two lines and then repeats itself on a third. **It may not survive step 2's check**, in
   which case it becomes the next plan rather than an amendment to this one.

7. **Is a fresh capture of this page part of the work?**
   *Recommended: yes, inside step 3 rather than as its own step.* `scripts/capture/shot.mjs` is
   committed and takes `--size` and `--measure`, and there is no post-narrowing frame of this page
   in `.design-review/capture/` at all. **It needs the local dev server, which is the user's to
   start** — so step 3 asks rather than assumes. If they would rather not, the check is still
   runnable by eye and the capture is simply skipped.

## Steps

**Step 1 — the sign-off.** The seven questions above, answered. Nothing is written until they are.

**Step 2 — pin what is there, then move it.** Two halves, one commit, because a test written
against the new values proves nothing about the change having happened.

- First, `__tests__/sharePageScale.test.ts`: read `app/s/[slug].tsx` as text (the pattern
  `libraryRollup.test.ts`, `contact.test.ts` and `touchTargets.test.ts` already use on this same
  file) and assert, in one suite, the row's four `variant` values, `statusText`'s line clamp,
  `MAX_WIDTH`, `SIDEBAR_WIDTH`, the `statusColumn` width and the cover's `width`/`height` — plus
  `rowText` and the status line's available width **computed in the test** from those constants
  rather than restated, so the arithmetic in Constraints is the thing under test and not a comment.
  Every figure derived on paper. Mutation-check by changing one constant at a time and confirming
  which assertions fall.
- Then the change itself: row title `titleSmall` → `titleMedium`; `statusText` and `countsText`
  `bodySmall` → `bodyMedium`; `statusText` `numberOfLines={1}` → `{2}`; delete `spacer` and its
  `<View>`; genres, both widths and the cover unchanged. Fix the false `bodySmall` comment (finding
  7), and move the test to the new values in the same commit. Nothing else in the file moves.

**Check (the user's):** open your own `/s/<slug>` in a desktop browser, window wide. Three things.
The title should read noticeably larger than the genres beneath it. The status line should read at
the same size as the status in your own Library row. And **a show with both seasons and movies
should show its whole label — "Watched 12/18 seasons, 2/4 movies", wrapping to a second line if it
needs to, with no "…" anywhere**; that one is a bug fixed, so if it is still cut the step has
failed. Failure also looks like: a row grown taller than its 90px cover art in the wide layout, a
title clipped mid-word at two lines on a show whose title fit before, or a horizontal scrollbar.
Then shrink the window below 900 and confirm the phone-shaped layout reads at the same sizes with
nothing cut — rows there are expected to be taller than before, which is not a failure.

**Step 3 — gate line 9, re-run.** **There is nothing left to untick in either file, and the line is
read through its archive pointer: `git show fbd945d:build_plan.md`, gate line 9.** The check gate was
compressed out of `build_plan.md` on 2026-11-27, so the instruction this step carried until
2026-12-24 — *"Untick it in `build_plan.md` and `CHECKS.md` together"* — named nothing in either
place. **Report the result inside check `AR`** (2026-12-24, `prd/92` q4 (b)): `AR` is already the same
page at the same two browser widths, so the re-run is the same sitting and this step takes no letter
of its own. Run it
again: `/s/<slug>` beside your own Library, with **one show and with fifty**, both halves of the
subheading, and the `Watched (forgot details)` clause. **Its stated numbers do not need amending**
under question 3's recommended answer — the measure is still ~920 and the thumb still 64×90 — which
is the point of choosing that answer; if question 3 is answered the other way, the line's text moves
with the numbers. Optionally capture a fresh pair of frames with `scripts/capture/shot.mjs --size
1440x900` and `--size 390x844` in both themes, which needs the dev server started, so ask, do not
assume.
**Check (the user's):** line 9's own three clauses.
