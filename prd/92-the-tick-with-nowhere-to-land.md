# prd/92 — The tick with nowhere to land

**Plan 92. Round fifty-four's pick, chosen by the user 2026-12-21 from the two candidates round
fifty-three measured and left.** Subject: where a check's *state* lives, which document is the
authority for it, and the three aggregate lists that each claim to say what is open.

**No check letter under any answer — `CH` stays free.** The subject is three documents and one test
file; every gate this plan has is mechanical (`npx jest`, `npx tsc --noEmit`, `git cat-file -s`).
That follows plan 83's precedent and `prd/87`'s, `prd/89`'s, `prd/90`'s and `prd/91`'s.

**Every figure below was measured in the working tree on 2026-12-21**, not copied from round
fifty-three's note. Three of that note's figures had already moved; they are corrected in place and
the movement is named where it matters.

---

## Problem

`CLAUDE.md` tells a session to tick a passed check in two places and says which of the two wins.
**One of those two places has held no tickable line since 2026-11-27, and nothing noticed.**

`CLAUDE.md`:64-65:

> When they report a pass, tick it **in `CHECKS.md` and in `build_plan.md`'s gate together**; on a
> disagreement between the two, `build_plan.md` wins and `CHECKS.md` is corrected. It is a view,
> never a second source of truth.

That sentence was written **2026-11-10** (`20a2535`, *"A checklist nothing pointed at"*), when
`build_plan.md` held **39** `- [ ]`/`- [x]` lines. The check gate was compressed on **2026-11-27**
(`cd147a8`, *"build_plan.md: 8,222 lines to 4,255"*), which took all 39 with it. `build_plan.md`
holds **zero** checkbox lines today, 24 days later.

So the instruction is unexecutable in its first half and empty in its second: the file named as the
authority for check state holds no check state in the form the rule is written over. What
`build_plan.md` actually records is a pass **in prose**, inside a `# Plan N` heading — *"CHECK `BM`
PASSED THE SAME DAY"* — which is a different thing from a tick and is not what any rule describes.

**Three statements in this repo say what is open, and no two of them agree.**

| Where | What it says | Open letters it names | Newest letter in it |
|---|---|---|---|
| `CHECKS.md`:120, the "What is left" heading | `BB`, `BA`, `AZ`, `AX`, `AW`, `AV`, `AU`, `AT`, `AS`, `AR`, `AQ`, `AP`, `AI` **AND** `AL` | **14** | `BB` (2026-11-27) |
| `build_plan.md`:1919-1926, the open-check block | heading says *"Fourteen checks are open"*; its list adds `BD` and `BE`, *"so sixteen"* | **16** | `BE` (2026-11-29) |
| `CHECKS.md`'s own body, the 42 `- [ ]` lines | the list a session is actually told to read | **42** | `CG` (2026-12-15) |

The two headline lists omit **28** and **26** open checks respectively. Neither is wrong about any
letter it names — both are *subsets*, frozen at the day they were last edited — which is why nothing
ever went red and why both read as current to a session that stops at a heading.

**And `build_plan.md`:1930 states a fact about itself that is now false:** *"every `- [x]` here is a
pass already reported, and an open one exists only in `CHECKS.md`."* There are no `- [x]` lines
there at all. The sentence was true when written and became false by the compression three lines of
heading above it, in the same file.

### The consequence that is not cosmetic

**Plan 41's one remaining step cannot be carried out as written.** Its heading reads *"STEP 3 (gate
line 9, re-run) IS WHAT IS LEFT"*, and `prd/27`:375 says:

> **Step 3 — gate line 9, re-run.** Untick it in `build_plan.md` and `CHECKS.md` together and run it

Gate line 9 exists only in `git show fbd945d:build_plan.md`. There is nothing in either file to
untick: `build_plan.md` has no checkboxes, and `CHECKS.md` has no numbered line 9 (its eight ticked
numbered checks are 13, 14, 15, 19, 28, 29, 35 and 37). A session told to "continue" and handed plan
41 step 3 today has a step whose first instruction names nothing.

**`prd/41`:442 carries the same dead instruction** — *"Both go into `CHECKS.md` and into this plan's
gate line together, per the standing rule"* — though plan 55 is down to a deploy, so nothing is
blocked behind it.

⚠️ **The trap in repairing this: under `CLAUDE.md`'s own rule the PRD wins on a conflict, so
correcting `build_plan.md`'s plan 41 heading and leaving `prd/27`:375 alone leaves the dead
instruction governing.** The two edits are one edit.

### What this entry does NOT claim

**It is not drift, and nobody should price it as drift.** Every one of the 42 open letters was
cross-checked against `build_plan.md` on 2026-12-21: **no open letter is claimed as passed
anywhere in that file**, and no ticked letter is described there as open. The two documents agree
on every letter's state. **That agreement is the claim a later round must re-test**, because it is
the only thing keeping this a documentation defect rather than a live one. It holds today.

Nothing is broken for a user. **Declining is a live answer** (q1 (d)).

---

## What is true today, measured

- `CHECKS.md`: **296,655 bytes**, 3,886 lines, **LF** (0 CRLF). **94 checkbox lines** — 42 `- [ ]`
  and 52 `- [x]`. The 52 ticked split as **41 lettered**, **8 numbered** (13, 14, 15, 19, 28, 29,
  35, 37) and **3 unlettered** (the provenance pointers, the citations with no pointer, the eight
  compressed plans, all passed 2026-11-25).
- The 42 open letters, in file order: `BL`, `BJ`, `BO`, `BR`, `CA`, `BY`, `AJ`, `BH`, `CC`, `CB`,
  `BK`, `CG`, `CD`, `BZ`, `BW`, `BX`, `BV`, `BU`, `BT`, `BS`, `BQ`, `BP`, `BI`, `BG`, `BD`, `BE`,
  `AB`, `AC`, `BA`, `BB`, `AZ`, `AX`, `AW`, `AV`, `AU`, `AT`, `AS`, `AR`, `AQ`, `AP`, `AI`, `AL`.
- **The letter arithmetic closes exactly.** `A` through `CG` is 85 letters; 83 have a checkbox line
  (42 + 41); the **two** with none are **`BN`** and **`CE`**, each claimed by a plan and struck
  without a body ever being written. `CH` is the next free letter, which agrees with
  `build_plan.md`:2003 and with `CHECKS.md`'s own trail.
- **No letter has two entries and no letter is both open and ticked** — 83 distinct, checked
  mechanically.
- `build_plan.md`: **873,436 bytes**, 8,170 lines, **LF**. **Zero** `- [ ]`/`- [x]` lines. Four
  occurrences of the string `[x]`, all of them prose *about* checkboxes (:1930, :4060, :4119, :5960).
- `CLAUDE.md`: **38,434 bytes**, 308 lines, **LF**.
- **No test reads `CHECKS.md`.** The only mention of it under `__tests__/` or `scripts/` is a
  comment in `scripts/capture/check-genre-mode.mjs`:6. Eighteen test files and three scripts read
  `build_plan.md`; `__tests__/specsPointers.test.ts` reads `CLAUDE.md`, `SPECS.md` **and**
  `build_plan.md` already (:122, :123, :132), which is why a new arm has somewhere obvious to go.

### Two figures from other PRDs that this measurement falsifies

1. **`prd/89`:181 and `prd/90`:209 both call `CHECKS.md` CRLF. It is LF** — 0 CRLF bytes in 296,655.
   So is `build_plan.md`. Only `GLOSSARY.md` among the root documents is CRLF (264 CRLF, 0 LF-only).
2. **`prd/89`:181's *"Every PRD is LF"* is false: six of 52 are CRLF** — `prd/10`, `prd/13`,
   `prd/18`, `prd/27`, `prd/36`, `prd/47`. **One of the six, `prd/27`, is in this plan's write-back
   set**, which makes this a constraint and not a trivium (see Constraints 3).

---

## Success criteria

1. **One document is named as the authority for check state, and it is the document that holds the
   state.** A session reading `CLAUDE.md` alone can tick a passed check correctly without opening
   either file first to find out whether the place it names exists.
2. **No document instructs a write to a place that is not there.** After this plan, no sentence in
   `CLAUDE.md`, `build_plan.md`, `CHECKS.md` or any `prd/*.md` tells anyone to tick or untick a line
   in `build_plan.md` while `build_plan.md` holds no checkbox lines.
3. **Plan 41 step 3 is executable** — it names a thing that exists and says how its result is
   reported.
4. **No aggregate list of open letters survives in a stale form.** Either it is gone, or it is
   complete and something goes red when it stops being.
5. **The agreement between the two files is asserted, not assumed** — a letter that is open in one
   place and passed in the other fails a test rather than waiting for a sweep.
6. **The false self-description at `build_plan.md`:1930 is corrected and dated**, saying what was
   true when written, per this repo's rule for a superseded sentence.
7. **The test count moves by the arms added and by nothing else**, and every arm is mutation-tested
   with survivors recorded in the test's own header.

---

## Scope — in

- `CLAUDE.md`:61-67 — the tick target and the authority sentence.
- `build_plan.md`:1919-1932 — the open-check block: its heading count, its 16-letter list, and the
  false `- [x]` sentence at :1930.
- `CHECKS.md`:120 — the "What is left" heading's 14-letter list.
- `build_plan.md`'s plan 41 heading and `prd/27`:375 (and `prd/41`:442) — the dead untick
  instruction, as one edit.
- `__tests__/specsPointers.test.ts` — the arms, under q3.
- Bookkeeping: this plan's heading, its register entry, the Standing-lessons entry under q5, and the
  State-of-play banner advanced to round fifty-five.

## Scope — out, explicitly

- **`CHECKS.md`'s 4,082-byte letter trail** — round fifty-three's *other* candidate, and still live
  after this plan. Same file, different remedy: that one is a deletion whose cost is the collision
  record it would take with it, this one is a rule about where state lives. **One PRD per sitting**,
  and folding them would hide the fact that the trail has an argument against cutting it.
- **Rebuilding the gate as a tickable list in `build_plan.md`** — unless q1 is answered (b), in
  which case it is the whole plan instead of this one.
- **Running, re-running or re-measuring any of the 42 open checks.** This plan does not touch what a
  check *is*, only where its state is written. No check is ticked, unticked or reworded by it.
- **The numbered and unlettered checks** (8 + 3 ticked). They are history and no rule here reaches
  them.
- **Re-pointing `prd/27` and `prd/41` wholesale.** One sentence each, named above.
- **The stale register entry at `build_plan.md`:4388** — the silent sweep dropout, closed by plan 76
  on 2026-12-16 and still carrying no PROMOTED marker. It is a one-line correction, folded into this
  plan's step 4 because the file is open anyway, and it is **not** part of this plan's subject.

---

## Constraints

1. **`CLAUDE.md` is the file every session loads, and this plan edits the section that routes a
   session to the checks at all.** A wrong edit here is the one that a session cannot recover from
   by reading something else. Keep the bullet's length: it is 7 lines today (:61-67).
2. **A check whose subject is a document is not written** (standing, 2026-11-27). So nothing in this
   plan hands the user a check, under any answer.
3. **Measure line endings in bytes before writing any file back.** `prd/27` is **CRLF** and the other
   four files in scope are **LF**, and two PRDs state the opposite about one of them. Never trust a
   document for this; `git cat-file -s` and a byte count of `\r\n` are the instruments.
4. **A concurrent session may tick a check while this plan runs.** This has happened twelve times on
   other plans. Any arm written over the open set must read the file at test time, never carry a
   baked-in list of letters.
5. **`__tests__/specsPointers.test.ts` is 50,959 bytes and already holds five `describe`s.** Adding
   a sixth is the plan-89 precedent (reuse the file that already reads these documents); the counter
   is that the file is getting long, which q3 (b) exists to price.
6. **No source file changes and no app behaviour changes.** No migration, no Edge Function, no
   dependency, no screen, no domain logic.

---

## Edge cases

1. **A letter claimed with a trail line and no body.** `BK`, `BM`, `BN`, `BZ`, `CB`, `CC`, `CD` and
   `CE` each spent a window in that state: the letter is reserved in `build_plan.md` and has no
   `- [ ]` line in `CHECKS.md` yet. **Any completeness assertion must tolerate that window**, or the
   next plan to claim a letter goes red before it writes the body — which teaches a session to edit
   the test. This is the single likeliest way to get arm 2 wrong.
2. **A letter claimed and then struck, body never written.** `BN` and `CE` are the two, and they are
   indistinguishable from case 1 by shape alone — the difference is only that nobody came back.
   An arm over "gaps in the letter sequence" therefore needs an exemption list that **grows by one
   every time a plan strikes its letter**, which is a recurring cost to accept on purpose or decline
   (q3, arm 4).
3. **The three unlettered ticked checks and the eight numbered ones** have no letter to parse. Any
   regex over `- [ ] **XX.** ` must not count them, and must not silently drop a lettered line whose
   format differs.
4. **A single-letter check.** `A` through `Z` exist and are all ticked; a pattern of `[A-Z]{2}` only
   would miss 26 lines and look like it worked.
5. **`build_plan.md` legitimately regaining checkboxes.** If a future plan rebuilds a gate there,
   arm 1 must go green rather than needing an edit — so it is written as a conditional over the
   file's own content, not as "`build_plan.md` must have no checkboxes".
6. **The `[x]` string appearing in prose.** Four places in `build_plan.md` talk about `- [x]` lines
   without being one. An arm that greps for `[x]` rather than anchoring to a line start will find
   them and be wrong in the direction that reads as a pass.
7. **The user ticks in only one place.** Under q1 (a) that becomes correct behaviour rather than an
   omission, which is a change to what a session is allowed to do and must be stated in `CLAUDE.md`
   in as many words — not left as an inference from a deleted clause.
8. **A future aggregate list somewhere else.** Nothing in this plan stops a session writing a fresh
   stale list into a document the arm does not read. That residual is named rather than solved, and
   it is q3's honest limit.

---

## Open questions

### q1 — asked ALONE, as a step-0 gate: which document is the authority for check state?

Nothing else here is answerable first. q2's remedy, q3's arms and q4's rewrite all change shape
depending on this, and a plan that answered them in order would be designing against a premise it
had not yet put to the user.

- **(a) `CHECKS.md` is the single authority for check state, and `CLAUDE.md` is rewritten to say
  so.** `build_plan.md` keeps recording a pass in prose in the owning plan's heading — which is what
  it already does — and that prose is explicitly *not* a second record to be reconciled. One tick,
  one place. **RECOMMENDED.**
  - *For:* it describes the tree as it is. 94 checkbox lines in one file, zero in the other, since
    2026-11-27. It also matches what every session has actually done for 24 days without anyone
    noticing a rule was being broken, which is evidence about which rule is the real one.
  - *Against, and it is a real argument:* `CLAUDE.md` calls `CHECKS.md` *"a view, never a second
    source of truth"*, and a view promoted to authority is a demotion of the thing it was a view of.
    The answer is that `build_plan.md` stays the authority for **what the check is and which plan
    owes it** — the split q1 (c) would write down — but only as prose, with no state to disagree
    about.
- **(b) `build_plan.md` stays the authority and a tickable gate is rebuilt in it** for the 42 open
  letters. Honest, consistent with the existing rule, and the largest answer: it reinstates 42 lines
  the user ordered compressed out of this file on 2026-11-27, and every pass thereafter is two edits
  in two files, which is the duplication `prd/89` has just spent a plan reducing elsewhere.
- **(c) Keep both and write the split down explicitly**: `CHECKS.md` authoritative for *state*,
  `build_plan.md` authoritative for *the check's definition and owner*, with no overlap. This is
  (a) plus a sentence, and the sentence is the part that matters; offered separately because it can
  be read as the conservative answer rather than a change.
- **(d) Decline.** Correct only the one sentence that is false of the file it is in
  (`build_plan.md`:1930) and leave the authority rule as written. Live, and cheap, and it leaves
  `CLAUDE.md` naming a place that does not exist — but nothing is broken for a user and the two
  files agree today.

### q2 — the three aggregate lists: delete, regenerate, or mark?

- **(a) Delete the letters from both headline lists.** `build_plan.md`:1925's 16-letter run goes; its
  block keeps the sentence that says where the live list is. `CHECKS.md`:120's heading becomes
  *"What is left"* with no letters and a pointer to the body. **RECOMMENDED** — it is the `prd/36`
  write-no-number remedy applied to a *list* instead of a count, and the block has already applied
  it to its own count (*"the number in this heading is not maintained … Read the list, not the
  number"*) while leaving the list that the number was about.
- **(b) Regenerate both to the current 42.** Correct for a day. There is no mechanism that would
  keep them current and the last two attempts stayed frozen for 24 and 22 days respectively.
- **(c) Keep both and mark each "not maintained".** Cheapest, and it preserves `CHECKS.md`'s
  top-of-file orientation — but a marked list is still read as a list, and the mark is what the
  count already carries at `build_plan.md`:1921 without having helped.

### q3 — does a test hold any of this, and which arms?

- **(a) A sixth `describe` in `__tests__/specsPointers.test.ts`, with arms 1, 2 and 3 below.**
  **RECOMMENDED** — plan 89's precedent exactly: that file already reads all three documents, and a
  new file would re-open them. Plan 87's q1 (a) is the governing principle: a fact worth holding is
  held by a test, not by the next session's diligence.
- **(b) A new `__tests__/checksPointers.test.ts`**, on plan 87's own precedent
  (`__tests__/setupPointers.test.ts`), since this is a different document pair and the host file is
  already 50,959 bytes.
- **(c) No test.** `prd/86` q5 declined one on measured grounds, so this is not a formality. The
  argument would be that these are documents about documents and a test over prose is the thing
  `prd/87` q1 explicitly ruled out.

**The arms, and what each would have caught:**

- **Arm 1 — no instruction to tick where nothing can be ticked.** If any of `CLAUDE.md`,
  `build_plan.md`, `CHECKS.md` or any `prd/*.md` contains a sentence naming `build_plan.md` together
  with tick/untick, then `build_plan.md` must hold at least one line-anchored `- [ ]`/`- [x]`.
  Conditional in both directions, so it goes green on its own the day a gate is rebuilt (edge case
  5). **Catches the defect in this PRD's title**, and today it is red on three sentences:
  `CLAUDE.md`:64, `prd/27`:375, `prd/41`:442.
- **Arm 2 — an aggregate list must be complete.** Over `CHECKS.md`'s "What is left" heading only:
  either it names no letters at all, or the set it names equals the set of `- [ ]` letters in the
  body. Narrow on purpose — a general detector for "a run of backticked letters" matches banner
  prose such as *"`BK`, `BM`, `BN`, `BZ` and `CB` all set"* and would be wrong far more often than
  right. **Limit, stated: a new aggregate list written somewhere else is not caught** (edge case 8).
- **Arm 3 — the two files agree.** No letter open in `CHECKS.md` is described as passed in
  `build_plan.md`, and no letter is both open and ticked, and no letter has two entries. This is the
  agreement the Problem section rests on, asserted instead of swept. Red cost: it reads
  `build_plan.md` for a `PASSED` claim near a backticked letter, which is prose-matching and will
  need its false-positive behaviour pinned by a mutation.
- **Arm 4 — no silent gap in the letter sequence**, with `BN` and `CE` exempted as struck.
  **Offered, not recommended**: the exemption list grows by one each time a plan strikes a letter
  (edge case 2), which teaches a session to edit the test. Take it only if a reused letter is judged
  worse than that cost — the letter trail records real collisions, so the case is arguable.

### q4 — plan 41 step 3's dead instruction

- **(a) Give it the next free letter (`CH`)** and write it into `CHECKS.md` as a check of its own.
  Spends the letter this plan otherwise returns, and q7 then changes.
- **(b) Rewrite step 3 to cite the gate line through the archive pointer** —
  `git show fbd945d:build_plan.md`, gate line 9 — and have its result reported **inside check `AR`**,
  which is already *"the same page and the same two browser widths as `AQ`"*, so the re-run is the
  same sitting and needs no new letter. **The edit lands in `build_plan.md`'s plan 41 heading AND in
  `prd/27`:375 together**, because the PRD wins on a conflict. **RECOMMENDED.**
- **(c) Leave it.** Plan 41 is not next and whoever takes it will work it out — which is the
  reasoning that produced a 24-day-old dead instruction in the first place.

### q5 — a Standing-lessons entry?

- **(a) One entry: a compression owes a sweep of the documents that name what it deleted.**
  `cd147a8` removed 39 checkbox lines and left three documents and two PRDs instructing writes to
  them; nothing in this repo issues that reminder, exactly as nothing re-reads a hold worded as a
  condition (the 2026-12-20 lesson). **RECOMMENDED** — same shape, different surface, and this is the
  seventh unswept surface by that count.
- **(b) No entry.** The rule is arguably contained in the test under q3 (a), so writing it twice is
  the duplication `prd/89` reduced.

### q6 — `build_plan.md`:1930's false sentence: corrected or struck?

- **(a) Corrected in place with the date it stopped being true**, per plan 89 q4's answer about
  plan 37's sentence. **RECOMMENDED** — the sentence explains why the file looks the way it does, so
  a reader arriving at the block still needs an answer, just a true one.
- **(b) Struck.** Shorter, and it loses the explanation.

### q7 — the check letter

**Accept: no check, `CH` stays free and is returned unspent.** The subject is three documents, two
PRD sentences and one test file; the gates are `npx jest`, `npx tsc --noEmit` and a `git cat-file -s`
byte read. **The one answer that would change this is q4 (a)**, which spends `CH` on plan 41's
re-run. Nothing else here can hand the user a check without violating the 2026-11-27 rule.

---

## Implementation plan

**Step 0 — the gate.** Put q1 to the user alone, with (a) to (d) as live options. Nothing below is
written before it is answered. Under (b) this plan is replaced by a different one (rebuild the gate)
and steps 1-4 are rewritten; under (d) only step 1's third bullet and step 4 survive.

**Step 1 — the document corrections, one commit, no test.** Under q1 (a) or (c):
1. `CLAUDE.md`:64-65 — the tick target and the authority sentence, rewritten to name one place for
   state and to say in as many words that a pass is recorded once (edge case 7). Keep the bullet to
   its present length.
2. `CHECKS.md`:120 — the "What is left" heading, per q2.
3. `build_plan.md`:1919-1932 — the heading's count, the 16-letter list per q2, and :1930's false
   sentence per q6, with the date it stopped being true.
No check: the subject is documents. Figures re-measured against the tree immediately before the
edit, never copied from this file — three of round fifty-three's had already moved by the time this
PRD was written, and this PRD's own will move too.

**Step 2 — plan 41 step 3, under q4.** `build_plan.md`'s plan 41 heading **and** `prd/27`:375 in the
same commit, since the PRD governs on a conflict. `prd/41`:442 goes with them — one sentence, same
class, and leaving it would leave the arm red under q3. **`prd/27` is CRLF**: measure in bytes
before and after, and write back what was there.

**Step 3 — the arms, under q3.** Test first, red on arrival, with the expected sets derived on paper
from the two files before the arm is written — not read off what the parser returns. Then mutation-
test each arm one at a time and **record every survivor and every wrong prediction in the test's own
header**, plan 76's precedent: a mutation table written first and corrected afterwards is worth more
than one that was right. Minimum mutations: delete a letter from the open set; mark an open letter
ticked; duplicate a letter; add a tick instruction to each of the four document classes; re-add a
checkbox line to `build_plan.md` (must go **green**, edge case 5); put `- [x]` inside prose (must
stay green, edge case 6); shorten a lettered line to a single letter (edge case 4).

**Step 4 — bookkeeping.** This plan's heading; its register entry under "What is still owed",
carrying the pointer and not the state (plan 89 q2 (b)); the Standing-lessons entry under q5; the
State-of-play banner advanced to round fifty-five, replacing rather than stacking; and the one-line
PROMOTED/CLOSED marker on the stale register entry at `build_plan.md`:4388, which reads as a live
candidate while plan 76 closed it on 2026-12-16.

**Gates for the whole plan:** `npx jest` green with the test count moved by exactly the arms added;
`npx tsc --noEmit` clean; `git cat-file -s` plus a `\r\n` count on every file written back, against
the figures in "What is true today". No device, no SQL, no deploy, no migration, no new dependency.

---

## Figures, and when they were measured

Every number in this document was taken from the working tree on **2026-12-21** at
`2ba413b`. The three that round fifty-three's note (2026-12-19) stated differently:

- **41 open / 51 ticked → 42 open / 52 ticked.** `AK` gained its body when plan 73 finished on
  2026-12-20, and `CG` was already there; the movement is a check being written, not drift.
- **The note named `build_plan.md`'s block alone.** `CHECKS.md`:120's own 14-letter heading is a
  **third** aggregate list, is the one a user reads first, and the note does not mention it.
- **The note did not have the tick target.** That `CLAUDE.md`:64 names a list compressed away on
  2026-11-27 is this PRD's finding, and it is the reason the subject is a rule rather than a count.
