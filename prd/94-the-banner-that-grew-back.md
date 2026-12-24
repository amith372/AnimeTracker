# prd/94 — The banner that grew back

**Plan 94. Round fifty-six's pick, chosen by the user 2026-12-24** from four candidates the round
measured: this one, Phase 13's `React.memo` finding, the register's own stale candidate bookkeeping,
and the uncapped `sourceSeries` stage. Subject: **`build_plan.md`'s State-of-play block** — the
structure created on 2026-11-27 to replace a running banner, whose own first instruction is to keep
it short.

**No check letter under any answer — `CJ` stays free.** The subject is one document; every gate this
plan has is mechanical (`npx jest`, `npx tsc --noEmit`, `git cat-file -s`). That follows the
2026-11-27 rule that a check whose subject is a document is not written, and plan 83's precedent,
and `prd/87`'s, `prd/89`'s, `prd/90`'s, `prd/91`'s, `prd/92`'s and `prd/93`'s.

**Every figure below was measured in the working tree on 2026-12-24, at `efd1454`** — after plan 93
step 3 landed, which is itself one of this plan's data points. Where a figure here differs from the
round's own candidate note, the note is corrected in place and the correction is said out loud.

---

## Problem

`CLAUDE.md` says a session told "continue" reads this file **whole**. The first thing it reads is a
blockquote block that opens with this instruction, written by the user on 2026-11-27:

> **Keep this block short — append the live state and delete what it replaces, rather than stacking a
> new banner on top of the old one.** Stacking is how the last one reached 1,325 lines.

### 1. The block is now larger than the banner it replaced

| | bytes | lines | `> ###` sections |
|---|---|---|---|
| The running banner, at `cd147a8^` (2026-11-27, before the cut) | 198,248 | 2,273 | 9 |
| The State-of-play block that replaced it, at `cd147a8` | 90,613 | 1,050 | 18 |
| **The same block today, at `efd1454`** | **307,547** | **3,483** | **64** |

**×3.39 in bytes, ×3.32 in lines, ×3.56 in sections, in 27 days** — and **1.55× the banner the user
ordered cut**. The file around it went the same way: **738,855 bytes → 361,292 (−51%) → 916,717**,
so `build_plan.md` is now **24% larger than it was before the compression**, and the block is
**33.5%** of it.

### 2. 79.4% of the block is dated sitting logs

Of the 64 sections, classified by their own headings:

- **56 are dated sitting logs — 243,737 bytes, 79.4%.** *"Asked for a coding step, 2026-12-05"*, *"A
  TENTH non-code sitting, 2026-12-14"*, *"Round forty-five RAN 2026-11-30"*, *"PLAN 79 IS SIGNED OFF,
  2026-12-06"*. Each records a sitting that is over.
- **7 are live and operative — 28,385 bytes, 9.2%.** The letter line, "One PRD per sitting", "The
  open checks live in `CHECKS.md`", "Standing constraints on what a check may ask for", "Two
  decisions from 2026-11-27", "The open question nobody should keep working around", and "Plan 37
  step 3 is closed as abandoned".
- **1 is a candidate pool that says in terms that it is empty — 34,716 bytes, 11.3%.** *"The older
  candidates, carried unchanged"*, closing with *"So round thirty-six inherits NOTHING — the pool is
  empty."* Round thirty-six was twenty rounds ago.
- The preamble, carrying the instruction quoted above, is **645 bytes** — 0.2% of the block it
  governs.

**This is exactly what the 2026-11-27 cut removed**: that commit's own account of what it dropped is
*"every superseded 'continue now means X', the round-by-round candidate history, two
suspended-and-reverted rules, and the sitting-by-sitting narration of plans that have since landed."*
**All four categories are back**, and three of them are larger than they were.

### 3. Seven answers to "what does continue mean", and the live one is 2,219 lines down

The block answers its own central question seven times:

| line | claim |
|---|---|
| 14 | a mention, in the preamble's account of what was cut |
| 21 | `> ### "Continue" means **plan 59** — ~~plan 60~~` |
| 57 | `> ### CORRECTED 2026-11-29 — and twice: "continue" is now PLAN 55 STEP 3, two headings down` |
| 71 | `> ### Then "continue" moved to **plan 55**` |
| 88 | `> ### Then "continue" moved to **plan 54**` |
| 105 | `> ~~**"Continue" is now plan 78 step 1**~~` |
| **2240** | the live one — and it was **struck and rewritten by a concurrent session while this PRD
was being measured** (`efd1454`): *"Continue now means a TEST, and there are TWO of them owed"* became
*"ONE IS LEFT: PLAN 92'S STEP 3"* |

**That last row is the mechanism caught in the act**: the seventh claim was superseded during the hour
this document was written, by a session committing a test, and the six above it did not move.

The first thing a reader meets is a **section heading** naming plan 59. Line 57 retracts it and says
the operative instruction *"sits at the end rather than here"*, pointing *"two headings down"* at two
further claims that are **also** not operative. **The live answer is 2,219 lines below the first**,
inside a section about something else. This is the eighth standing lesson — *prose that is appended
to is a claim nobody retracts* — in the file the lesson was written in nine hours before this PRD.

### 4. `build_plan.md` has the letter trail plan 93 split out of `CHECKS.md`, and nobody looked at it

Plan 93 split `CHECKS.md`'s **17,149-byte** letter trail on 2026-12-24, retiring the superseded head
to `git show 7b3bd05:CHECKS.md`. **The same structure is in this file and was not touched.**

`> ### Letter for the next check written: **CJ**` is **13,997 bytes across 111 lines**:

- its **heading line alone is 4,374 bytes** — one line — with **22 em-dash-separated appended
  claims**, **9** of them a claim about which letter is next, and **31 struck letters**
  (`~~CI~~ ~~CH~~ ~~CG~~ …`);
- plus **16 per-letter paragraphs** for `BH` through `BX`, each a two-to-nine-line account of a
  claim that is spent.

The operative content of all 13,997 bytes is **one word**: `CJ`.

### 5. The block's own live sections carry the same defect

**"One PRD per sitting, and the user picks" is 9,567 bytes across 101 lines, with 15 ⚠️ and 8
parenthetical retractions** of the form *"(It read … until 2026-12-19, which was correct when written
and went stale by the act of writing the next one)"*. It says of itself, five times, that it was
stale at the moment a session read it.

**And it is wrong right now, which is how this candidate was found.** It states *"Three candidates
are left unpicked and each carries figures measured 2026-12-24"*, then:

- names **two**, not three;
- the first of the two — *"the superlatives on their own (the narrow scope of plan 93)"* — was
  **spent by plan 93 itself**, hours before the sentence was written. `CHECKS.md` holds zero of the
  three banned forms, re-measured today at `efd1454`, and `__tests__/specsPointers.test.ts` now has
  an arm that keeps it that way;
- the sentence then **ends mid-clause**: *"Round fifty-four took the"*, with the next line starting a
  new ⚠️.

A round reading that block to choose its pick reads a count that is wrong, a candidate that is
closed, and a sentence that stops.

### What this entry does NOT claim

- **Nothing is broken for a user.** No behaviour, no screen, no query, no guardrail.
- **Nothing is red.** No test reads this block — `__tests__/specsPointers.test.ts`'s five
  `build_plan.md` anchors are `## What is still owed`, `# The finished plans`, `## Deleted PRDs, and
  where to read them`, and the `# Plan N` headings. **The block is the one part of this file nothing
  checks**, which is both why it grew and why cutting it cannot go red.
- **It is not drift.** Every one of the 56 log sections was true when written. The defect is
  accumulation, not error.
- **It is not lossless to cut.** See Constraints.

---

## What is true today, measured

Measured at `efd1454`, 2026-12-24, in the working tree:

| figure | value |
|---|---|
| `build_plan.md` | 916,717 bytes, 8,453 lines |
| State-of-play block (lines 10–3492) | 307,547 bytes, 3,483 lines, 64 `> ###` sections, 90 ⚠️ |
| — dated sitting logs | 56 sections, 243,737 bytes (79.4%) |
| — live operative sections | 7 sections, 28,385 bytes (9.2%) |
| — the self-declared-empty candidate pool | 1 section, 34,716 bytes (11.3%) |
| — the preamble holding the "keep it short" rule | 645 bytes (0.2%) |
| Letter section | 13,997 bytes / 111 lines; heading line 4,374 bytes, 22 appended claims, 31 struck letters, 16 per-letter paragraphs |
| "One PRD per sitting" section | 9,567 bytes / 101 lines, 15 ⚠️, 8 retractions, 20 round references |
| "continue means" claims in the block | 7 (lines 14, 21, 57, 71, 88, 105, 2240) |
| `build_plan.md` at `cd147a8^` / `cd147a8` | 738,855 / 361,292 bytes |
| Banner at `cd147a8^` / `cd147a8` | 198,248 / 90,613 bytes |
| Ordinal citations into the sitting logs from outside this file | 5 (`prd/88` ×4, `prd/89` ×1) |
| `git show <sha>:build_plan.md` pointers already in the tree | 13, every one `fbd945d` |

### Two figures this measurement falsifies

1. **The candidate note said "three candidates are left unpicked"**; the pool holds **two**, one of
   which plan 93 closed. Corrected in §5 above. This is the same scoping error `prd/93` found in its
   own inherited note (*"4,082 bytes in one paragraph"* for a 17,149-byte trail in two) — **the second
   round running whose inherited figure was wrong, and the reason the round re-measured rather than
   carried it forward.**
2. **The block's preamble says it replaced "a 1,325-line running banner."** The banner it replaced
   was **2,273 lines** at `cd147a8^`. 1,325 is a figure about a document's own size with no date and
   no route to how it was got — **`prd/91`'s class exactly**, in the sentence that justifies the
   block's existence.

---

## Success criteria

1. **A session told "continue" finds the operative instruction without traversing the block.** One
   live answer to "what does continue mean", in the place a reader arrives.
2. **The block is smaller than the banner it replaced**, measured in bytes against `cd147a8^`'s
   198,248 — the bar its own preamble sets.
3. **Nothing that is only in the block is lost.** Every rule, lesson, decision and collision record
   that has no other home survives the cut, in this file or behind a pointer verified by content.
4. **Every pointer written resolves**, verified by reading what it points at and not by regenerating
   a sha from `git log`.
5. **No behaviour changes and no source file outside `__tests__/` is touched.** `npx tsc --noEmit`
   clean; `npx jest` green, and the suite count moves only by what this plan's own test arm adds.
6. **The five ordinal citations from `prd/88` and `prd/89` still resolve** after the cut — by a live
   section, a pointer, or a sentence that marks the thing as historical (`CLAUDE.md`'s "cite a file
   that exists, or say the thing is gone").

---

## Scope — in

- `build_plan.md`'s State-of-play block, lines 10–3492: its 56 dated sitting logs, its letter
  section, its "One PRD per sitting" section, its empty candidate pool, and its preamble.
- The seven "continue means" claims.
- The two falsified figures in "What is true today".
- One `__tests__/specsPointers.test.ts` arm, under q6.
- One `build_plan.md` Standing-lessons entry, under q5.

## Scope — out, explicitly

- **`CLAUDE.md`.** Plan 83 cut it and `build_plan.md` carries its candidate list for a further cut;
  that is a separate decision and a separate plan.
- **`CHECKS.md`.** Plan 93 did it today, all four steps.
- **`## What is still owed`, `# The finished plans`, `# The plans with work left`.** The register is
  the subject of `prd/89`; the two plan lists are this file's payload and the compressed form
  already. **A cut of the register is a second plan.** (`prd/86`'s rule: a second structure is a
  second plan.)
- **Deleting any PRD**, and the `## Deleted PRDs` citation key. Plan 90 ruled a PRD deletion the
  user's call.
- **Any behaviour change, any migration, any Edge Function, any screen, any domain logic, any
  dependency.**
- **`git log` as a store.** Nothing is pushed anywhere; the content stays in this repo's history and
  is reached by `git show`, exactly as the 2026-11-27 cut and plans 92 and 93 did.

---

## Constraints

1. **A cut of this size is the user's decision and not a session's.** `CLAUDE.md` says so of
   `CLAUDE.md`, and the 2026-11-27 cut of this very block was made *at the user's instruction*. That
   is why q1 is a step-0 gate asked alone, and why declining is a live option.
2. **The cut is not lossless by default.** Of the block's 90 ⚠️, **two are in the letter section and
   record real collisions between concurrent sessions**, and two whole sections are collision
   records (the sixth, 2026-12-03, and the ninth, 2026-12-24). `CHECKS.md` refused a full cut on
   exactly this ground, and plan 93 split rather than deleted for it.
3. **A lesson that exists only here must not leave.** `CLAUDE.md`'s archive rule: *"a rule that
   exists only there is a bug in the trim."* The 2026-11-27 cut's own distinction governs — **the cut
   is narrative, not reasoning.** Several standing lessons were derived inside these logs; the
   derivation may be the only place a figure's route survives (`prd/91`).
4. **`build_plan.md` is LF**, in the working tree and in every committed blob reachable from HEAD
   (`core.autocrlf=true` normalises on commit). **Measure in bytes; never `grep -c $'\r'`,** and
   never `git checkout` a source file to undo a step (the 2026-12-20 correction, twice).
5. **A pointer is verified by CONTENT, never regenerated from `git log`.** Five of this repo's nine
   existing pointers name a commit that is not the parent of the deletion and are correct anyway.
6. **Concurrent sessions edit this file, and two have edited this block in the same hour.** The
   letter line must be re-read on disk immediately before any write to it, and the cut must be
   committed by pathspec, never `git add -A` (the sixth, seventh and ninth collisions).
7. **No test reads this block.** Nothing here can be verified by `npx jest` today, which is the
   condition q6 exists to change and also the reason every figure in this PRD was measured by hand.
8. **A check whose subject is a document is not written** (2026-11-27). Hence q7.

---

## Edge cases

1. **A sitting log that is the sole home of a standing lesson.** The logs are where several lessons
   were first written; some were promoted to `## Standing lessons` and some were not. **The sweep for
   this is step 1 and it precedes any deletion** — the compression-owes-a-sweep lesson (the seventh
   unswept surface), applied to the compression that taught it.
2. **The five ordinal citations.** `prd/88` cites *"the twelfth non-code sitting's sweep"*, *"the
   seventh and eleventh non-code sittings"*, *"the eighth non-code sitting"* and *"the eleventh
   non-code sitting"*; `prd/89` cites another. Deleting the section an ordinal names makes those
   dangle. Criterion 6 covers it; the remedy is the same two-way one `CLAUDE.md` already defines for
   a `prd/N` citation — a pointer beside the number, or a key row.
3. **The empty pool's two live notes.** *"The older candidates, carried unchanged"* is 34,716 bytes
   of mostly-struck entries, but **two are not spent**: the gated ONA/OVA mapping (*"Do not write
   this before the number exists"*) and the twice-declined CORS wildcard note. Candidate state
   belongs in `## What is still owed`; those two must land there before the section goes, or the
   gate and the two declines are lost.
4. **The deliberate-pair prose.** `## What is still owed` quotes some entries twice on purpose, the
   earlier copy ending *"The entry, as … left it:"*, and `specsPointers.test.ts` **exempts a pair on
   that sentence and goes red if it is removed.** The pool section is outside that slice, but any
   entry moved from it into the register joins a population that test reads. Run the suite after,
   not only at the end.
5. **A concurrent session appending a new log section mid-cut.** The ninth collision's hazard in its
   quietest form: a grep of a file another session holds open returns a plausible number rather than
   an error. Re-measure immediately before the write, and commit by pathspec.
6. **The cut grows the file for one commit.** Pointer rows and the Standing-lessons entry are
   additions; the net reduction only appears once the deletions land. Plan 92's did the same. Do not
   read criterion 2 against an intermediate state.
7. **The block's preamble is the thing being corrected and the thing doing the correcting.** Its
   "keep this block short" sentence is the authority this plan relies on, and its "1,325-line"
   figure is one of the two falsified figures. Correct the figure; do not weaken the rule beside it.
8. **q6's arm could be written so that it goes red on ordinary work.** A byte ceiling on the block
   comes due the next time a session writes a legitimate paragraph, and the repair would be to edit
   the test — which is how an arm gets disarmed (`prd/87`'s reasoning, and plan 93 step 3's own
   corrected prediction about pinning 96 checkboxes). Prefer a ban on a **form** over a bound on a
   **size**.

---

## Open questions

### q1 — asked ALONE, as a step-0 gate: what is the remedy?

This decides the shape of every other step, it is a documentation cut the size of a small book, and
`CLAUDE.md` says a cut of this size is the user's. **Nothing below is written until q1 is answered.**

- **(a) Compress the dated sitting logs, the way 2026-11-27 did.** The 56 log sections
  (243,737 bytes) are replaced by nothing, or by one dated line each where something cites them;
  `git log` is the route, as it was then. The 7 live sections and the preamble stay; the pool and the
  letter trail are q3 and q4. Ends at roughly **64KB**, under criterion 2's bar. **Recommend.**
- **(b) The harder cut.** (a), plus retiring the pool to a pointer and splitting the letter trail
  down to its one operative word. Ends at roughly **20KB** — a quarter of what the block was on the
  day it was created. Costs the two live pool notes a new home (edge case 3) and leans hardest on
  Constraint 2.
- **(c) Restructure instead of cutting.** Move the 7 live sections above everything else under their
  own heading, leave the 56 logs below, delete nothing. A session reads what is operative first.
  Cheapest, reversible, loses nothing — **and does not meet criterion 2 at all**, so the block keeps
  growing and this question returns in 27 days.
- **(d) Decline.** Nothing is red, nothing is broken for a user, every sentence in the block was true
  when written, and `git log` holds the lot. **A live option**, and the cheapest defect this register
  has carried since `prd/91`.

**Stated for the record:** (a) and (b) both delete prose that records real collisions and real
findings. The round recommends (a) rather than (b) because the pool's two live notes and the letter
trail's two collision records each need a decision of their own, and bundling them into the gate
would hide those decisions inside a yes.

### q2 — the seven "continue means" claims

Under (a), (b) and (c) alike, six of the seven are superseded and the live one is 2,219 lines down.

- **(a) Delete the six, and move the live answer into the preamble**, where a reader arrives — one
  claim, dated, in one place. **Recommend.**
- (b) Keep them where they are and add a pointer at the top saying which is live. Preserves the
  trail; keeps seven claims in a file read whole.
- (c) Nothing — the live one is findable if you read the block.

### q3 — this file's own letter trail, the sibling plan 93 split

13,997 bytes whose operative content is `CJ`. Plan 93 faced the identical structure in `CHECKS.md`
and chose to **split**, not cut, because the ⚠️ entries record collisions.

- **(a) The same remedy, for the same reason:** keep the current claim and the 2 collision ⚠️, retire
  the 31 struck letters and the 16 spent per-letter paragraphs to a `git show <sha>:build_plan.md`
  pointer **verified by content**. **Recommend** — consistency with the sibling file is worth more
  here than a byte.
- (b) Cut it entirely. The collisions are already written up as their own sections and as standing
  lessons, so arguably nothing unique is in the trail.
- (c) Leave it. It is 4.6% of the block and the collisions it records are the reason this repo has a
  two-read rule for claiming a letter.

### q4 — the 34,716-byte candidate pool that says it is empty

- **(a) Move the two live notes into `## What is still owed`** — the gated ONA/OVA entry with its
  *"do not write this before the number exists"* intact, and the CORS note marked *declined twice* —
  then retire the section to a pointer. Candidate state then lives in one place. **Recommend.**
- (b) Leave it. It is cited by nothing outside this file and costs only bytes.
- (c) Move the two notes and delete the rest outright, with no pointer, on the ground that every
  other entry in it is struck.

### q5 — the "One PRD per sitting" block

It is wrong today (§5) and says of itself, five times, that it was stale when read.

- **(a) Correct it in place, dated, and strip it to the live state plus the one rule** — *a sitting
  that writes a PRD updates this block and the letter line in the same commit* — with the 8
  retractions going the way of the logs. Plus **one Standing-lessons entry**: *a block that tells the
  next session what to do is the one whose staleness nothing reveals.* **Recommend.**
- (b) Correct the three errors and leave the structure. Smallest edit; the block regrows.
- (c) Replace it with a pointer to `CLAUDE.md`'s own "What to build next" section and keep only the
  live state here.

### q6 — does a test hold any of this?

Nothing in this repo can see this block. Plan 91 **declined** a test over a document's own size
figures, on the ground that a size assertion comes due on ordinary work. Plan 93 **built** one over a
banned **form**, and it was green on arrival.

- **(a) One arm, banning a form, not bounding a size:** the State-of-play block may hold **at most one
  claim of the form "continue means / is now / moved to X"**, and the preamble is where it lives.
  Green on arrival after q2 (a), mechanical, independent of how long the block gets, and the thing it
  prevents is precisely how the block became unreadable. Home: `__tests__/specsPointers.test.ts`,
  which already reads this file four ways. **Recommend.**
- (b) A byte ceiling on the block. Directly enforces criterion 2 — and edge case 8 says it comes due
  on the next legitimate paragraph and gets "fixed" by editing the test.
- (c) No test. `prd/91`'s answer, and the subject here is a document's shape rather than a fact.

### q7 — the check letter

**No letter, under any answer.** The subject is one document; the gates are `npx jest`,
`npx tsc --noEmit` and `git cat-file -s`; nothing a user can see moves. `CJ` stays free for the next
plan that has a surface. **Recommend: accept.**

---

## Implementation plan

**Step 0 — the gate.** Put q1 to the user alone, with (d) named as live. Nothing below is written
until it is answered. Re-read the letter line and `git status` first; a concurrent session built plan
93 step 3 during this PRD's own measurement.

**Step 1 — the sweep that precedes the cut (edge case 1), and it deletes nothing.** Read all 56 log
sections for any rule, lesson, decision, figure-derivation or collision record that has **no other
home**, and list what must survive. Grep the tree for the 5 ordinal citations and for any
`git show`-style reference into the block. Output is a list, committed as nothing; it is the input to
steps 2–5. **This step runs under every answer to q1, including (d)** — under (d) it is the whole
plan, and it is worth having either way.

**Step 2 — the two falsified figures and the preamble.** Correct *"a 1,325-line running banner"* to
the measured 2,273 lines **with the date it was measured** (`CLAUDE.md`'s rule, from `prd/91`), and
correct the "three candidates" sentence in the "One PRD per sitting" block, including its truncated
clause. Under q2 (a), move the live "continue means" answer into the preamble in the same commit.
**Owed under every answer to q1 including (d)**: they are errors, not accumulation.

**Step 3 — the cut.** Under q1 (a) or (b): delete the 56 log sections, carrying forward whatever
step 1 listed, with pointer rows for anything cited. Under q1 (c): move the 7 live sections to the
top instead. One commit, pathspec-scoped, `build_plan.md` alone.

**Step 4 — the letter trail (q3) and the pool (q4).** Separate commits, because each carries a
decision of its own and the seventh collision's lesson is that two unrelated changes do not share a
heading.

**Step 5 — the test arm (q6) and the Standing-lessons entry (q5).** The arm first and red-on-arrival
if q2 (a) has not landed, green after; then the mutation bar, written into the test's own header.

**Step 6 — bookkeeping.** Compress this plan to one line in `# The finished plans` the day it lands;
update the "One PRD per sitting" block and the letter line **in the same commit as this PRD**; delete
`prd/94` when its last step lands, unless something cites it, in which case add a citation-key row in
the same commit.

**Gate, every step:** `npx tsc --noEmit` clean, `npx jest` green, `git cat-file -s` on
`build_plan.md` before and after, and the block re-measured in bytes rather than read off this file.

---

## Figures, and when they were measured

Everything numeric in this document was measured on **2026-12-24** at **`efd1454`**, in the working
tree, by reading bytes — not by `grep -c $'\r'`, not from `git log`, and not copied from the
candidate note that brought this round. Two of that note's figures were wrong and are corrected in
"Two figures this measurement falsifies". **Re-measure before acting on any of them**: this file is
edited by concurrent sessions, and the block grew by 278 bytes during the hour this PRD was written.
