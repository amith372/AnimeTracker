# prd/30 — The share row prints its figures twice, in two different numbers

> ## SIGNED OFF 2026-11-18 — all seven as recommended
>
> Part of the "sign off all" sitting, and **taken first of the twelve**, because q1 also decides plan
> 41's shape. **Every load-bearing claim was verified in code first**, and all four hold:
> `statusLabel` returns the bare `statusKindLabel` for five kinds and composes figures only for
> `WATCHED_PARTIAL`; `watchedSeasons` is `leadingResolvedRun(seasons)` against `progressPhrase`'s
> plain tally, so the two lines really can disagree; the wide Detail hero's comment at
> `app/series/[id].tsx` is verbatim what correction 2 quotes, including "One figure, one place"; and
> `ProgressMeter` gates inside the component on `tracks.length === 0 || !isPartWayThrough(halves)`.
>
> **q1 (a)** — the status label drops to `statusKindLabel` for `WATCHED_PARTIAL`; the counts line
> stays. **q2** both registers. **q3** this plan lands **before** plan 41, which is then re-read
> before signing — done, and it moved plan 41's q3. **q4** no, the meter's gate does not move.
> **q5** the spoken slash stays out of scope. **q6** yes, the stale `sharedLibraryMapping.ts`
> sentence is fixed in the same step as the code. **q7** no, `WATCHED_FORGOT`'s row label is left
> alone.
>
> **What q1(a) actually puts on the page, worth stating because it is the visible half:** the row's
> status line for a part-way show becomes **"Part-way through"** — which is the exact wording this
> page's own `BUCKETS` filter chip already uses, so the row stops being the one place on the page
> still using the phrasing that comment calls "a puzzle to a stranger".


**Found 2026-11-14 while writing `prd/27-share-page-scale.md`, and deliberately left out of it**
(that file's finding 5, and its scope note). Carried in `build_plan.md`'s "What is still owed" until
promoted 2026-11-14, round sixteen of the asking, when the user chose it over §4(f)'s minimum-age
gap, §4(f)'s policy-change version and the taste profile's flattened positive half. **Unsigned.**

The surface is one function: `SeriesRow` in `app/s/[slug].tsx`, the row a stranger reads on a
published list. Nothing else in the app does this.

---

## Corrections to the carried entry, found while writing this file

**The entry describes a repetition and prescribes deleting the counts line. Both halves are wrong:
it is not a repetition, and the counts line is the wrong line to delete.** That is this file's
value — the question the user has to answer is now a two-way choice with a precedent attached,
rather than a one-way instruction with a hazard attached.

1. **It is not "the same figures twice". The two lines can print *different numbers for the same
   show*.** `statusLabel` reads `status.watchedSeasons`, which is `leadingResolvedRun(seasons)` —
   the **consecutive run from season 1** (`src/domain/seriesStatus.ts:85`). The counts line reads
   `progressPhrase(halves)`, built from the published tally — the **plain count**
   (`src/domain/progressMeter.ts:41-46`). They agree whenever the user watched in order and diverge
   the moment there is a gap. Derived on paper, not read off either function: seasons 1 and 3
   watched of 3 gives a run of **1** and a tally of **2**, so the row reads

   > ● Watched 1/3 seasons
   > ▬▬▬▬▬▬▬░░░
   > 2/3 seasons

   to someone who has never seen this library and has no way to know which number means what. On a
   show watched in order it is mere repetition; on a show with a gap it is a contradiction.

2. **The repo has already decided this exact case, and it decided it the other way round from what
   the entry prescribes.** `app/series/[id].tsx:389-396` — plan 28 step 9, `prd/10` q2 — dropped the
   **wide Detail hero's status pill** to `statusKindLabel` precisely because "a pill reading 'Watched
   3/5 seasons' directly above a line reading '4/5 seasons, 2/3 movies' states the same thing twice
   and, part-way through a series with a gap in it, states it in two different numbers". The figures
   stayed; **the label gave way.** `__tests__/detailHeroFigures.test.ts` holds that decision with
   both arithmetic cases, and its comment on the gap case is the sentence this plan inherits:
   *"printing them 20px apart is worse than printing either twice."*

   That comment also supplies the **distinguishing test** for when `statusLabel` may keep its
   numbers: the phone register keeps it "because its rollup sits ~300px lower, beside the list it
   labels, where nothing reads the two as one sentence." On the share row they are inside one
   `View` with `gap: 5` either side of a 5px (one track) or 13px (two tracks) meter — **15px to
   23px of non-text between the two lines**, so the 20px the hero's own test calls unacceptable sits
   inside that range. The share row is the adjacent case, not the distant one.

3. **The entanglement the entry names is real but it is the wrong size, and under the recommended
   answer it does not arise at all.** The entry says removing the counts line "means gating the
   meter separately, which reopens that hole". Verified: `ProgressMeter` gates **inside the
   component** — `src/components/ProgressMeter.tsx:58`, `tracks.length === 0 ||
   !isPartWayThrough(halves)` — so an ordinary `WATCHED_FORGOT` series has nothing resolved, fails
   the part-way gate and draws no track whatever the call site does. The hole is **only** the
   stray-resolved-entry configuration that `src/domain/progressMeter.ts`'s `meterAnnouncement`
   already names as "that one rare configuration". Round fifteen's count of **two** `DESIGN.md`
   bullets moving is right — but it is right only for the branch that deletes the counts line, and
   that branch is not recommended.

4. **The decisive fact the entry does not contain: deleting the counts line would strip information
   from five statuses to fix one.** Only `WATCHED_PARTIAL`'s label carries figures
   (`src/domain/statusLabel.ts`'s `statusLabel`: every other kind returns the bare
   `statusKindLabel`). So for `DROPPED`, `CURRENTLY_WATCHING`, `PLAN`, `WATCHED` and
   `WATCHED_FORGOT` the counts line is the **only** place the figures appear — and `DESIGN.md`
   keeps `DROPPED`'s deliberately ("dropped 0/4 seasons in is informative, not contradictory").
   A global deletion is wrong on its face; whatever is done has to be keyed on the status, exactly
   as the suppression one line above it already is.

5. **The page's own filter bar already rejected this wording, in writing.**
   `app/s/[slug].tsx:71-75` — the `BUCKETS` comment — says "Part-way through" was reached **on this
   page first**, "on the grounds that the app's 'Watched X/Y' was shorthand its owner had learned
   and a puzzle to a stranger." The chip at the top of the page says "Part-way through"; every row
   under that chip then says "Watched 12/18 seasons, 2/4 movies", which is the exact phrasing that
   sentence calls a puzzle. **The row is the one place on this page still using the wording the page
   argued against.** The same comment ends "the per-series row still shows the real figures" — which
   the recommended answer honours exactly: the figures stay, on the counts line, under the meter.
   Only the status line's copy of them goes.

6. **`src/repositories/sharedLibraryMapping.ts:69-73` is stale in its warrant.** It explains that
   `progress` is a plain tally rather than the label's leading run, says the divergence "is not a
   bug and not new", and cites "the Series Detail screen already pairs `entryProgress`'s tally with
   `statusLabel`'s run for the same reason". That is true of the **phone** register and false of the
   **wide** one since plan 28 step 9 took the pairing out. Left alone, it is the comment a later
   session would read as authority for keeping the pairing here.

7. **The entry says this wants "the same sitting as the screen-reader half of that `DESIGN.md`
   bullet". It does not, and the reason is worth keeping.** Under the recommended answer the share
   page's meter stays inside its counts branch, so that bullet's warrant — "The warrant holds on the
   share page, which draws the meter inside its counts branch" — stays true, unedited. The
   screen-reader hole it records is on the Library's list row, the Library's grid card and a
   reconcile row, none of which this plan touches.

---

## Problem

On a published list, a `WATCHED_PARTIAL` row states its progress twice, ~15–23px apart, in two
numbers that are each correct under a different counting rule and that disagree whenever the owner
watched out of order. The reader is a stranger with no way to know that one line counts a
consecutive run and the other a plain tally, and no reason to expect two numbers at all.

Two further costs, both already measured elsewhere:

- **It masks a live truncation.** `prd/27` finding 3 measured the wide register's status line at
  196px of usable width and showed that **every** part-way label with both halves exceeds it — by
  51px in the worst case — and that the half the ellipsis eats is the **movies** half, "the exact
  collapse the dual count exists to prevent". Nobody has reported it because the full figures are
  printed directly underneath. That is the duplicate doing useful work, which is why `prd/27`
  scoped its removal out rather than taking it.
- **It is read aloud twice.** The row is a plain `View` of `Text`s with no `accessibilityLabel`, so
  both lines are announced. A part-way show's progress is spoken, then spoken again in different
  numbers.

## Success criteria

1. A `WATCHED_PARTIAL` share row states its progress **once**.
2. No share row, in either register, prints two figures for the same show that can disagree.
3. **Every status keeps its figures.** The five statuses whose label carries none still show the
   counts line; `DROPPED`'s "0/4 seasons" is explicitly kept.
4. **No status label on the share page truncates**, at the current 12px or at `prd/27`'s proposed
   14px. (Satisfied by construction under the recommended answer — see Constraints.)
5. Nothing on any other surface changes: the owner's Library row, both Series Detail registers, the
   reconcile queue and the Add flows are untouched, and `statusLabel` itself is unmodified.
6. No `DESIGN.md` bullet needs rewriting. (This is a criterion, not an observation — it is the
   cheapest test of whether the chosen branch is the one the system already implies.)
7. The decision is pinned by a test that derives the gap case on paper, in the shape
   `__tests__/detailHeroFigures.test.ts` already established.

## Scope

**In:**
- One expression in `app/s/[slug].tsx`'s `SeriesRow` — what `label` is built from.
- One stale sentence in `src/repositories/sharedLibraryMapping.ts`'s `progress` comment.
- One new test file pinning the arithmetic and the chosen branch.

**Out, each with its reason:**
- **`statusLabel` itself.** It is correct and five other call sites depend on it. This is a decision
  about what *this row* draws, not about the function.
- **The owner's own Library row.** It draws `statusLabel` and a meter and no counts line, so it has
  nothing doubled. Criterion 5.
- **The phone Series Detail pill.** Same decision already taken, the other way, on the distance
  warrant in correction 2. Not reopened.
- **The `WATCHED_FORGOT` meter hole** (`DESIGN.md`, "Progress — two forms"). Untouched under the
  recommended answer; see correction 3 and question 4.
- **The three screen-reader holes** (Library list row, Library grid card, reconcile row). `prd/19`
  owns them and none is on this page. Correction 7.
- **The slash in speech.** The counts `<Text>` has no `accessibilityLabel`, so TalkBack reads
  "12 slash 18 seasons". Pre-existing on this page and both Detail registers;
  `spokenProgressPhrase` exists but `prd/19` deliberately scoped itself to the three `Pressable`
  surfaces. This plan halves how often it is heard and fixes none of it. Question 5.
- **Everything in `prd/27`** — the font sizes, the 278px column, the title wrap, the cover. Two
  separate plans on one file; question 3 is how they are ordered.
- **`WATCHED_FORGOT`'s label on the row.** Found while writing this file and left out on purpose:
  the `BUCKETS` comment groups it under the public word "Watched" because a bucket reading "Watched
  (forgot details)" "would publish something slightly embarrassing for no reader's benefit" — and
  then every row inside that bucket publishes exactly that. Real, adjacent, and a different
  decision (it would lose information rather than de-duplicate it). Question 7.

## Constraints

- **The fix must be keyed on the status, not on the numbers.** Correction 4. The line directly above
  (`counts`, suppressed for `WATCHED_FORGOT`) is already keyed that way, for the stated reason that
  "a stray resolved entry cannot defeat it". The same discipline applies here.
- **One component, both registers.** `SeriesRow`'s own comment (`app/s/[slug].tsx:353`) says it is
  "one component rather than two so the counts, the labels and the selected state cannot" drift. A
  register-conditional label would be the first thing in it that differs by width. Question 2.
- **The published payload does not change.** `sharedLibraryMapping.ts` derives the status and the
  tally client-side from what was already published; no Edge Function, migration or payload shape is
  involved. `supabase/functions/shared-library` is untouched.
- **After the recommended answer, nothing on this page truncates** — read straight off `prd/27`
  finding 3's table, which measured advances out of the shipped `PlusJakartaSans_400Regular`
  `hmtx`. The longest kind label is `Watched (forgot details)`: **149.1px at 12px, 168.8px at
  14px**, against 196px of usable width. Every label that exceeded 196px was a `WATCHED_PARTIAL`
  one (204.6–247.3px), and those are exactly the ones that stop being drawn. So criterion 4 holds
  without any width, font or wrap change — which is what makes this plan independent of plan 41
  rather than queued behind it.

## Edge cases

- **A gap in the middle** — seasons 1 and 3 of 3. The case that makes this a contradiction rather
  than a repetition. Run 1, tally 2. This is the test's second case.
- **Watched in order** — seasons 1–3 of 5. Run 3, tally 3. Pure repetition. The test's first case.
- **A `WONT_WATCH` entry.** `isResolved` counts it as done, so it fills the tally *and* can extend
  the run. Both lines move together; no new disagreement. Nothing to do, recorded so it is not
  mistaken for a third case.
- **The count lens.** A viewer filtering to seasons-only gets `deriveScopedSeriesStatus` and
  `scopedProgressHalves` applied in step, so the label and the counts are already scoped
  identically. Dropping the label to the kind removes a number from a scoped pair; it cannot
  desynchronise one.
- **A series with no movies** (the common case). `progressPhrase` drops the empty half, so the
  counts line reads "3/5 seasons" and remains the only figures on the row. Fine.
- **`WATCHED_PARTIAL` with nothing to count at all.** `statusLabel` guards it with a bare
  "Watched"; `deriveSeriesStatus` returns `WATCHED` for a series with no entries, so it is
  unreachable. Noted because the recommended answer removes that guard's only reader on this page.
- **A `WATCHED_PARTIAL` series with zero marks.** `deriveSeriesStatus` returns `WATCHED_PARTIAL`
  even when nothing is watched (plan 37 step 1 found this). Its row reads "Part-way through" over
  "0/5 seasons" and no meter, since `isPartWayThrough` needs one resolved entry. Honest, and
  strictly clearer than today's "Watched 0/5 seasons" over "0/5 seasons".

## Open questions

**1. Which line gives way?**
 - **(a) The status label drops to `statusKindLabel` for `WATCHED_PARTIAL`; the counts line stays.**
 - (b) The counts line is suppressed for `WATCHED_PARTIAL`; the label keeps its figures.

*Recommended: **(a)**, on four grounds, none of them taste.* It is the decision the wide Detail hero
already took on identical facts (correction 2). It moves **no** `DESIGN.md` bullet, where (b) moves
two (correction 3). It satisfies criterion 4 by construction and so closes `prd/27` finding 3
without touching a width (Constraints). And it is what this page's own `BUCKETS` comment already
argues for (correction 5). (b) additionally leaves the row's only figures inside the one line that
is measured to truncate, and leaves a meter with no adjacent text for that status — the shape
`DESIGN.md` calls a hole.

**2. Does (a) apply to both registers, or only the wide one?** `prd/27` finding 4 measured the
narrow register at 250px of usable width, where the part-way label fits today and still fits at
14px — so the *truncation* is wide-only.

*Recommended: **both registers**.* The defect being fixed is the duplication, which is
register-independent; the truncation is a second symptom that happens to be wide-only. A split would
make this the only place in the app where one show's status reads two different ways at two window
widths, and `SeriesRow` exists as one component specifically so its labels cannot diverge
(Constraints).

**3. Does this land before or after plan 41, and does plan 41 change shape?** This is the one
question that reaches outside this file, and it is the user's because both plans are unsigned.
`prd/27`'s finding 3 is described there as "the finding that turns the plan from a font bump into a
bug fix" — and under (a) that finding is **fully closed** before plan 41 starts, since no remaining
label exceeds 196px at either size (Constraints). `prd/27`'s recommended answer for the status line
(wrap to two lines, delete the `spacer`) would then be solving a truncation that no longer exists.

*Recommended: land **this plan first**, then re-read `prd/27` before signing it.* `prd/27`'s other
findings — the page being set one step smaller than the owner's own row while carrying two more
lines, the 278px column, the title wrap — are untouched by this and stand on their own. The reverse
order also works but wastes plan 41's status-line work. **Not recommended: folding the two into one
plan** — `prd/27` has seven questions of its own and this has one that decides everything.

**4. Does the meter's gate have to move?** Under (a), no: the `counts.length > 0` branch is
untouched, so the structural accident `DESIGN.md` records survives exactly as it is. Under (b), yes,
and two bullets move with it.

*Recommended: answer 1 as (a) and this question closes with no code.* Asked separately only because
the carried entry asserted the gate move unconditionally, and that assertion is what made this look
like a bigger piece of work than it is.

**5. Is the spoken slash in scope?** Under (a) a part-way row's figures reach a screen reader
**once** instead of twice, from the counts `<Text>`, still as "12 slash 18 seasons".

*Recommended: out of scope, recorded here.* It is pre-existing, it is identical on both Series
Detail registers, and `prd/19` already drew the line at the three `Pressable` surfaces whose
`accessibilityLabel` *replaces* the subtree. This plan strictly improves the announcement and
creates no new hole — worth stating, since "we removed a line of text" is the shape of change that
usually does.

**6. Is correction 6's stale comment fixed in this plan?**

*Recommended: yes, one sentence, in the same step as the code.* It is the comment a later session
would cite as the reason to keep the pairing, and it is nine lines from the mapping this plan's
behaviour depends on. Leaving it is how a corrected decision gets quietly re-argued.

**7. Does `WATCHED_FORGOT`'s row label change too?** The `BUCKETS` comment deliberately publishes it
as "Watched"; the row then publishes "Watched (forgot details)".

*Recommended: **no**, leave it.* It is a real inconsistency and it is the opposite kind of change —
de-duplicating removes a redundant statement, while this would remove a true one, and the status is
the owner's own honest answer about their own list. Raised here because step 2 edits that exact
expression, so an unasked question would be found by a later round rather than by this one. If the
user wants it, it is one more ternary and belongs in this plan's step 2, not a new file.

## Steps

**Step 1 — the sign-off.** The seven questions above. Question 1 decides the whole shape, question 3
decides this plan's position relative to plan 41, and 4 closes on 1's answer. Nothing is written
until they are answered.

**Step 2 — the change, and the comment.** Assuming 1(a) and 2 (both registers):

- `app/s/[slug].tsx`, `SeriesRow`: build `label` from `statusKindLabel(status.kind)` for
  `WATCHED_PARTIAL` and `statusLabel(status)` otherwise — keyed on the status, like the `counts`
  line directly above it (Constraints). The comment must carry the **why**, not the what: the two
  counting rules, that they disagree on a gap, the 15–23px that makes them one sentence, and the
  citation to `app/series/[id].tsx`'s hero pill as the same decision on the same facts. Per
  `CLAUDE.md`'s Conventions, and because the next session's instinct will be to "restore the real
  label".
- `src/repositories/sharedLibraryMapping.ts`: correct the `progress` comment's warrant (correction
  6) — Series Detail's **phone** register pairs the run and the tally, its wide register stopped in
  plan 28 step 9, and this page now follows the wide one.
- `app/s/[slug].tsx`'s `BUCKETS` comment: one clause noting the row now agrees with the chip, since
  that comment's "one deliberate difference" list is where a reader checks whether the page is
  self-consistent.

**Step 3 — the test.** `__tests__/shareRowFigures.test.ts`, modelled on
`__tests__/detailHeroFigures.test.ts` and for the same reason: the arithmetic is the warrant, so the
arithmetic is what a test should be able to read.

- **Derived on paper, from the entries, never read off either function.** Watched in order (1–3 of
  5): run 3, tally 3 → `statusLabel` "Watched 3/5 seasons", `progressPhrase` "3/5 seasons". With a
  gap (1 and 3 of 3): run **1**, tally **2** → "Watched 1/3 seasons" against "2/3 seasons". These
  two pairs are the whole case for the change.
- `statusKindLabel('WATCHED_PARTIAL')` contains no digit — the property that lets the status line
  take it.
- Source-read, the way `detailHeroFigures.test.ts`'s second half reads the hero: `SeriesRow`'s
  `label` is `statusKindLabel` for `WATCHED_PARTIAL`, the `counts` line and its `WATCHED_FORGOT`
  suppression are **unchanged**, and the meter is still inside the `counts.length > 0` branch — the
  last of those being criterion 6 made mechanical, so a later "tidy-up" that moves the gate fails
  here rather than in `DESIGN.md`.
- One assertion against `prd/27`'s measured 196px: the longest **kind** label is 149.1px at 12px, so
  the set of labels this row can draw has no member that truncates. Pinned as the figure and its
  source, not re-measured here.

**Check (the user's).** On the published share page, in a browser **narrower than 900px** and again
**at or above 900px** — the two registers draw the status block in different places and the check
has to see both:

1. Find a show that is part-way through. Its row should read a status line with **no numbers in it**
   ("Part-way through"), then the meter, then one line of figures ("12/18 seasons, 2/4 movies").
   **Failure looks like:** the figures appearing twice, or the status line ending in an ellipsis.
2. Find a **dropped** show, or a **currently watching** one. Its figures line must still be there.
   **Failure looks like:** the counts line missing from a row whose status carries no numbers —
   that would be criterion 3 broken, and it is the one way this change could lose information.
3. If you have a show you watched **out of order** (an early season unwatched, a later one watched),
   look at it specifically. The two numbers that used to disagree are now one number.
   **Failure looks like:** any two figures on that row that are not the same.
