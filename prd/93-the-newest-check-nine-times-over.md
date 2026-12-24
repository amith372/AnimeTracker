# prd/93 — The newest check, nine times over

**Plan 93. Round fifty-five's pick, chosen by the user 2026-12-24** from four candidates the round
measured: this one, the letter trail on its own, the superlatives on their own, and Phase 13's
`React.memo` finding. Subject: **how `CHECKS.md` orients a reader** — the superlative claims, the
letter trail and the ordering prose in its first 150 lines, in the file plan 92 made the authority
for check state earlier the same day.

**No check letter under any answer — `CJ` stays free.** The subject is one document; every gate this
plan has is mechanical (`npx jest`, `npx tsc --noEmit`, a byte read). That follows the 2026-11-27
rule and plan 83's precedent, and `prd/87`'s, `prd/89`'s, `prd/90`'s, `prd/91`'s and `prd/92`'s.

**Every figure below was measured in the working tree on 2026-12-24**, at `1286f84`, after plan 92's
steps 1, 2 and 4 landed. Two of the candidate note's own figures were wrong and are corrected in
place; the corrections are the reason this is a plan and not a tidy-up.

---

## Problem

`CHECKS.md` is now the single authority for a check's state (`prd/92` q1 (a), 2026-12-24). **Its
first 150 lines orient a reader by prose that is only ever appended to**, and nothing in this repo
retracts the claim that the append supersedes.

Plan 92 deleted two frozen aggregate *lists* from this file and from `build_plan.md`. **The same
mechanism has three more surfaces in this one file, and a list was the least of them.**

### 1. Ten superlatives, nine of them false

The file says which check is newest **ten times**, naming eight different answers. The newest open
check is `CI`, written 2026-12-24.

| Line | Claim | Dated | Verdict |
|---|---|---|---|
| :130 | *"`BB` is the newest"* | 2026-11-27 | **false** |
| :134 | *"`AZ` is the newest"* | 2026-11-26 | **false** |
| :136 | *"`AX` is the newest"* | 2026-11-26 | **false** |
| :138 | *"`AW` is the newest"* | 2026-11-26 | **false** |
| :140 | *"`AV` and `AU` are the two newest"* | 2026-11-26 | **false** |
| :144 | *"`AT` is the newest"* | 2026-11-26 | **false** |
| :538 | *"the newest is `BU`"* | 2026-12-02 | **true only if read as scoped to its own section** |
| :559 | *"The three newest are plan 59's `BG`, `BI` and `BJ`"* | 2026-11-29 | **false even within its own section** |
| :570 | *"`AZ` is the newest of all"* | 2026-11-26 | **false, and "of all" forecloses the scoped reading** |
| :2175 | *"it is the newest check here despite sorting near the top"* | 2026-11-26 | **false** |

**Six of them sit in one fifteen-line stretch** (:130-:144), each naming a different letter, mutually
exclusive by construction. **Three more sit inside one section** (`# Not part of the gate, but still
owed`, :536) — *"the newest is `BU`"*, then *"The three newest are … `BG`, `BI` and `BJ`"*, then
*"`AZ` is the newest of all"* — so that section contradicts itself twice without leaving it.

**:538 is the one that is arguably right, and it is the most instructive.** `BU` (2026-12-02) *is*
the newest check in that section; every other letter there is older. It is false only against the
file, and the sentence does not say which it means. **A superlative with an unstated scope is not a
fact that went stale — it is a fact that was never checkable**, which is why this plan is about a
*form* of sentence and not about ten edits.

### 2. The letter trail is 17,149 bytes, not 4,082 — and the candidate note measured one of its two paragraphs

Round fifty-three recorded *"one paragraph of **4,082 bytes** near the top of the file"*. Measured
today: **line 21 is 4,081 bytes** (the paragraph it meant, off by one for the newline) and **line 28
is a second paragraph of 11,870 bytes** that the note never mentions. **Lines 14-28 come to 17,149
bytes — 4.2× the figure the candidate has been carried at for five days.**

**The trail is not uniformly stale, and this is the finding that decides the remedy.** Its *tail* is
**current and correct**: the thirty-seventh and thirty-eighth entries were written today and record
`CH` and `CI` accurately, including the ninth collision. Its *head* carries a flat falsehood (see 3).
**A wholesale deletion would delete working records**, which is not what round fifty-three's framing
("the banner that was never cut") implies.

**The ordinals run sixteenth to thirty-eighth with none missing and one inversion**: the
thirty-fourth is written *before* the thirty-third, both dated 2026-12-10.

### 3. A third claim about what is open, in the authority file

`CHECKS.md`:17-19, unmarked and present-tense:

> **`AG`, plan 63 step 4's, PASSED 2026-11-25**, which closes plan 63 entire — so **`AI` (plan 64
> step 2's, written 2026-11-24) and **`AL`** (step 3's, written 2026-11-25) are the two lettered
> checks OPEN**.

**Forty-one are open.** `AI` and `AL` are both among them, so the sentence is wrong about nothing it
names — it is a frozen subset, the third this repo has found in two days and the first inside a
check body's own file rather than a heading. Plan 92 deleted the other two on 2026-12-24; **this one
was not in its Scope and survived the same sitting.**

### What this entry does NOT claim

**Nothing is broken for a user, and no check's state is wrong anywhere.** All 96 checkbox lines were
re-read today: 41 open, 55 ticked, no letter with two entries, none both open and ticked, and the
letter arithmetic closes against `prd/92`'s 2026-12-21 reading (42 − 3 ticked + `CH` + `CI` = 41;
52 + 3 = 55). **The defect is entirely in the prose a reader passes on the way to a correct list.**

**Declining is a live answer** (q1 (e)). A reader who scrolls to the checkbox lines is never misled,
and that is what `CLAUDE.md` tells a session to do.

---

## What is true today, measured

- `CHECKS.md`: **305,261 bytes**, 3,985 lines, **LF** (0 CRLF). **96 checkbox lines — 41 `- [ ]`,
  55 `- [x]`.** Newest open letter `CI`; next free letter `CJ`.
- **The orientation region**, by section:

  | Lines | What | Bytes |
  |---|---|---|
  | 1-8 | the header (rewritten by plan 92 today) | 574 |
  | 10-12 | *"THE GATE IS EMPTY — 34 of 34"* | 236 |
  | 14-28 | **the letter trail**, two paragraphs (4,081 + 11,870) | **17,149** |
  | 30-40 | cleared-gate and deleted-PRD notes | 12,812 |
  | 120-127 | the *"What is left"* heading (rewritten by plan 92 today) | 485 |
  | 129-150 | the per-letter blurbs, six superlatives among them | 2,084 |

- **Nothing reads this file.** The only mention anywhere under `__tests__/`, `scripts/`, `src/`,
  `app/` or `supabase/` is a comment at `scripts/capture/check-genre-mode.mjs`:6 saying a check lives
  here. `PLAN.md`:124 and `docs/research/react-native-accessible-descendants.md`:916 name it in prose.
  **So no test can currently go red over any of this**, which is the whole of q4's difficulty.
- **Plan 92's step 3 arm 2 would not see any of it.** That arm is scoped to the *"What is left"*
  heading alone, deliberately: `prd/92` found that a general detector for a run of backticked letters
  matches banner prose such as *"`BK`, `BM`, `BN`, `BZ` and `CB` all set"*. **Every defect in this PRD
  is that kind of prose**, so the same objection lands here and q4 has to answer it rather than
  assume a test is available.
- **The eight letters the blurb section names are all still open** — `BB`, `BA`, `AZ`, `AX`, `AW`,
  `AV`, `AU`, `AT` — so the section is wrong about *which is newest* and about nothing else.

### Two figures this measurement falsifies

1. **The letter trail is 17,149 bytes across two paragraphs, not 4,082 in one.** Round fifty-three
   measured line 21 and did not see line 28, which is 2.9× larger than the one it measured.
2. **There are ten superlatives, not the seven a `grep -c 'is the newest'` returns.** That pattern
   misses *"the newest is `BU`"* (:538) and *"The three newest are"* (:559). **The round's own first
   count was seven** and it was corrected before this PRD was written — `prd/90`'s lesson about an
   instrument deciding what a sweep can find, reaching a third surface.

---

## Success criteria

1. **No sentence in `CHECKS.md` asserts which check is newest without saying, in the sentence, what
   it is newest *of* and when that was true** — or no such sentence survives at all, depending on q1.
2. **No frozen subset of the open set survives in this file.** :17-19's *"the two lettered checks
   OPEN"* is gone or is marked as a record of its date, matching what plan 92 did to the other two.
3. **The letter trail's current tail is still readable, and every collision record on it survives.**
   Whatever q2 decides, the thirty-seventh and thirty-eighth entries and all **ten** ⚠️ markers remain
   findable — in this file or through a named pointer. (This read **three** until step 2 measured the
   split: three are in the head, seven in the tail.)
4. **A reader arriving at the top of `CHECKS.md` reaches the live list without passing a claim that
   contradicts it.**
5. **No check is ticked, unticked, reworded or re-run by this plan**, and the 41/55 split is
   unchanged by it.
6. **Any figure this plan writes into a document carries the date it was measured** (`prd/91`'s rule),
   and any figure it deletes is deleted rather than refreshed where nothing would keep it current
   (`prd/36`'s, as plan 92 applied it to a list).

---

## Scope — in

- `CHECKS.md`:130-144 — the six superlatives in the per-letter blurbs.
- `CHECKS.md`:538, :559, :570 — the three in `# Not part of the gate, but still owed`.
- `CHECKS.md`:2175 — the one inside check `AC`'s body.
- `CHECKS.md`:17-19 — the *"two lettered checks OPEN"* sentence.
- `CHECKS.md`:14-28 — the letter trail, under q2.
- `build_plan.md` — this plan's heading, its register entry, the Standing-lessons entry under q6, and
  the State-of-play banner advanced to round fifty-six.
- `__tests__/` — only under q4 (a) or (b).

## Scope — out, explicitly

- **Every check's own text.** This plan does not touch what a check asks you to do, with the single
  exception of the superlative clause at :2175 — and **the sentence it sits in stays**, because *"the
  low letter is not a mistake, `AC` was reserved on 2026-11-23"* is the useful half and is true.
- **The numbered gate and the three unlettered checks.** *"THE GATE IS EMPTY — 34 of 34"* (:10) is
  history about a structure that no longer exists and no rule here reaches it.
- **`CHECKS.md`:30-40's cleared-gate and deleted-PRD notes** (12,812 bytes). Larger than the trail's
  first paragraph and untouched by this plan: its deleted-PRD pointers are load-bearing (they are how
  three `prd/N` citations resolve) and its claims are about a cleared gate, not about what is open.
  **Named so the next round need not re-measure it**, not folded in.
- **Rewriting the ordering in `# Not part of the gate, but still owed`** — the *"Then … then … then"*
  narrative itself. q5 asks whether the ordering is worth keeping at all; this plan does not re-derive
  a recommended order for 41 checks under any answer.
- **The thirty-third/thirty-fourth inversion.** One transposed ordinal in a historical trail, which
  misleads nobody about a letter. Recorded here; not repaired, because editing the trail's body is the
  thing q2 (d) exists to weigh.
- **`build_plan.md`'s own orientation prose.** Plan 92 took its block; this plan stays in the sibling
  file. One PRD per sitting.

---

## Constraints

1. **`CHECKS.md` is the file a session hands a check over from, and plan 92 made it the authority for
   check state nine hours before this PRD was written.** A wrong edit here is one a user meets while
   deciding what to run. **The live list — all 96 checkbox lines — is not to be touched under any
   answer.**
2. **A check whose subject is a document is not written** (standing, 2026-11-27). Nothing in this plan
   hands the user a check, under any answer.
3. **Measure line endings in bytes before writing back.** `CHECKS.md` is **LF** (0 CRLF in 305,261
   bytes). Two PRDs in this repo state the opposite about it and both are wrong; `prd/92` measured it
   correctly on 2026-12-21 and it is re-measured here. Six of 53 PRDs are CRLF — `prd/10`, `prd/13`,
   `prd/18`, `prd/27`, `prd/36`, `prd/47` — and **none of them is in this plan's write-back set.**
4. **A concurrent session may tick a check, claim a letter or append to the trail while this plan
   runs.** It happened twice today, and the ninth collision took four of plan 92's corrections. **Any
   test written here must read the file at test time**, never carry a baked-in list; and **the trail
   must be re-read on disk immediately before it is edited**, because that is the line two sessions
   write to most.
5. **Do not measure a file another session holds open.** Plan 92's heading carried `40 open` for one
   commit because a `grep -c` ran while `CI`'s body was half-written, and it returned a plausible
   number rather than an error. **Check `git status` before quoting a count of this file.**
6. **No source file changes and no app behaviour changes.** No migration, no Edge Function, no
   dependency, no screen, no domain logic.

---

## Edge cases

1. **A superlative that is true of its own section.** :538 is the case, and a blanket deletion treats
   a correct sentence as a defect. **This is the single likeliest way to get q1 wrong**, in either
   direction: delete it and the section loses its only accurate signpost; keep it and the file still
   answers "which is newest" twice.
2. **A superlative doing a second job.** :2175's explains why a low letter sorts near the top, which a
   reader genuinely needs. The clause is the defect; the sentence is not.
3. **A superlative inside a `- [ ]` line's own body.** Only :2175 is, and it is under check `AC`.
   Anything written over the file must not confuse a check's body with the orientation prose, because
   the two have different owners — `build_plan.md` owns what a check is.
4. **The trail's tail is written to by two sessions on the same day.** It was today. Any edit to lines
   14-28 risks landing on top of an append made minutes earlier, and `git log` will not show it — the
   ninth collision's lesson is that only a read of the *tree* catches this.
5. **A collision record reachable only through the trail.** **Ten ⚠️ markers are on it — three in the head and seven in the tail** (corrected 2026-12-24 while building step 2; this PRD said three, which was the head alone). If q2 deletes,
   each must have a pointer written in the same commit, or the record is gone — `build_plan.md`'s
   "Deleted PRDs, and where to read them" is the shape that exists for this, and nothing equivalent
   exists for a deleted paragraph.
6. **A future superlative.** Nothing in this plan stops the next session writing *"`CJ` is the
   newest"* into a fresh blurb. **That residual is named rather than solved, and it is q4's honest
   limit** — it is also exactly what happened ten times.
7. **"Newest" meaning two different things.** Six of the ten mean *most recently written*; :570's "of
   all" reads as *most recent in the file*. A remedy that rewords rather than deletes has to pick one
   and say so, or it reproduces the ambiguity in better prose.
8. **The letter arithmetic must keep closing.** 41 + 55 = 96, and `A`–`CI` is 87 letters of which 85
   have a checkbox line; the two without are `BN` and `CE`, each claimed and struck. Any edit that
   touches a letter in prose must leave that arithmetic alone.

---

## Open questions

### q1 — asked ALONE, as a step-0 gate: what is the remedy for a superlative?

Nothing else here is answerable first. q2's scope, q4's arms and q5's ordering question all change
shape depending on it, and the answer is a *rule about a form of sentence* rather than ten edits.

- **(a) Delete the superlative clause wherever it appears, keeping the sentence around it.**
  *"**`BB` is the newest** (plan 62, 2026-11-27) — one migration push…"* becomes *"**`BB`** (plan 62,
  2026-11-27) — one migration push…"*. The date already carries everything the superlative was for,
  and it is checkable where the superlative never was. Ten clauses, nine of them false, and :538's
  true-in-scope one goes too — **by design, because its scope was never stated.** **RECOMMENDED.**
  - *For:* it is `prd/36`'s write-no-number remedy applied to a superlative, which is what plan 92
    applied to a list. The parenthetical date survives in every one of the ten, so **no information is
    lost in any of them** — this is the rare case where the defective clause is pure redundancy.
  - *Against:* the file loses its only "start here" signal, and a reader scanning 41 open checks may
    want one. q5 is where that objection is answered.
- **(b) Scope every superlative explicitly** — *"the newest in this section"*, *"the newest written
  before 2026-12-02"*. Keeps the signpost, makes each claim checkable. **The cost is that it is still
  a claim nothing maintains**: a correctly scoped superlative goes stale the next time a check is
  added to that section, and seven of these ten went stale exactly that way.
- **(c) Date every superlative instead** — *"the newest as of 2026-11-27"*. `prd/91`'s rule for a
  figure a document writes about itself, applied here. Honest and cheap. **Same objection as (b)**,
  plus the date is already there in nine of the ten, which makes the clause redundant rather than
  wrong — and a redundant clause is what (a) deletes.
- **(d) One superlative, maintained, and nine deleted.** Keep a single *"the newest open check is
  `CJ` (2026-12-24)"* at the top of the file and remove every other claim. **Offered, not
  recommended:** it is the regeneration answer plan 92 declined six hours earlier for the two lists,
  on the ground that nothing keeps such a line current — and this one would need an edit on every
  letter claimed, which is the most frequent edit this repo makes.
- **(e) Decline.** Nothing is broken for a user; a reader who scrolls reaches a correct list. Live,
  and the cheapest answer. It leaves the authority file answering its most basic orientation question
  ten times with eight answers.

### q2 — the letter trail: 17,149 bytes across two paragraphs, head stale and tail current

- **(a) Split it: retire the superseded head, keep the live tail.** Everything up to and including
  *"AND A TWENTY-FIFTH"* (line 21, 4,081 bytes — round fifty-three's whole candidate) becomes a
  pointer to `git show <sha>:CHECKS.md`; line 28's 11,870 bytes stay, because its tail is today's
  record. **RECOMMENDED** — it is the only answer that acts on the finding that the trail is not one
  thing, and it saves the larger paragraph for a later decision rather than pre-empting it.
- **(b) Delete both paragraphs**, with a pointer and with every ⚠️ collision record copied into
  `build_plan.md`'s collision blocks first (edge case 5). The full cut round fifty-three priced.
  **17,149 bytes**, and it ends the surface rather than halving it. Against: the tail is the only
  place two of today's three collision facts are written, and the copy is a second source of truth
  for them the moment it is made.
- **(c) Mark the whole trail "superseded, read `build_plan.md`'s letter line"** and change nothing
  else. Cheapest. The mark is what `build_plan.md`:1921's count already carried without helping, which
  is the argument plan 92 made against this answer for a list.
- **(d) Keep it entire.** Its own argument, intact: every ⚠️ records a real collision, `CLAUDE.md`
  says a cut this size is the user's, and the trail is the one place the *practice* of re-reading the
  letter line on disk is evidenced rather than asserted. **Live.**

### q3 — `CHECKS.md`:17-19's *"the two lettered checks OPEN"*

- **(a) Mark it as a record of its date**, the way plan 92 marked :212 nine hours ago — *"as of
  2026-11-25"*, with the sentence otherwise intact. **RECOMMENDED**, and it is the same edit, in the
  same file, for the same reason, so a different answer here needs a reason of its own.
- **(b) Delete the clause**, leaving `AG`'s pass. Shorter; loses the fact that `AI` and `AL` were once
  the only two open, which is context for why both carry such low letters.
- **(c) Fold into q2** — if the trail's head goes, this goes with it, since :17-19 is four lines above
  line 21. **Note the dependency**: under q2 (b) this question may be moot, and under q2 (a) it is not,
  because the head being retired as a *pointer* does not decide whether this sentence is quoted in it.

### q4 — does a test hold any of this?

**Read `prd/92`'s finding first: a general detector for a run of backticked letters matches ordinary
banner prose.** Every defect here is that kind of prose, so the honest starting position is that a
test is hard, not that it is owed.

- **(a) One arm, narrow: no sentence in `CHECKS.md` may contain a superlative about a check without a
  four-digit year in the same sentence.** Mechanical, anchored to a word list (`newest`, `most
  recent`, `latest`), and it goes red on exactly the ten lines measured. **RECOMMENDED if q1 is
  answered (b) or (c)**, where dated or scoped superlatives are the end state and the arm is what
  keeps them that way.
- **(b) One arm, stricter: no superlative about a check in `CHECKS.md` at all.** The enforcement of
  q1 (a), and it is simpler than (a) because it needs no date parsing. **RECOMMENDED if q1 is answered
  (a)** — it is the only arm that would stop an eleventh being written, which is edge case 6.
- **(c) No test.** `prd/86` q5 declined one on measured grounds. The argument: this is prose about
  prose, nothing reads the file today, and a word-list arm will fire on a check body that legitimately
  explains a letter's age (edge case 2 is exactly that). **The cost is that nothing stops the eleventh
  superlative**, and ten is the measured rate.
- Whichever: the arm's home is **`__tests__/specsPointers.test.ts`** (plan 89's precedent — though it
  reads `CLAUDE.md`, `SPECS.md` and `build_plan.md` and **not** `CHECKS.md`, so this would be the
  first arm to open it) or a **new `__tests__/checksPointers.test.ts`** (plan 87's precedent).
  **`specsPointers.test.ts` is 50,959 bytes with six `describe`s** — `prd/92` says five and is one
  behind — and plan 92's own step 3 will add a seventh.

### q5 — the ordering narrative in `# Not part of the gate, but still owed`

The section is a *"the newest is `BU`… Then `BT`… Then `BS`… Then `BO`… Then `BR`… Then plan 54's
pair…"* chain, built by prepending each new batch and never retracting the last claim. **That is the
mechanism behind three of the ten superlatives**, so q1 treats the symptom and this treats the cause.

- **(a) Keep the ordering, drop the superlatives, and say what the order IS** — a sentence stating
  that checks are listed newest-first and that the dates are the authority. **RECOMMENDED**: the
  ordering is genuinely useful (several of these checks must be run in a given order, and the section
  says which), and what misleads is the superlative, not the sequence.
- **(b) Leave the section alone beyond q1's clause deletions.** Minimal, and it leaves a reader to
  infer the order from nothing.
- **(c) Re-derive the order.** Out of scope as written, and it would mean pricing 41 checks.

### q6 — a Standing-lessons entry?

- **(a) One entry: prose that is appended to is a claim nobody retracts.** The list plan 92 deleted,
  the trail, the superlatives and the ordering chain are **one mechanism with four surfaces in one
  file** — each new true statement was added above the last and the last was left standing. This is
  the eighth unswept surface by `build_plan.md`'s count. **RECOMMENDED**, and it is the generalisation
  of yesterday's seventh entry rather than a repeat: that one is about a *deletion* leaving writers
  behind, this is about an *append* leaving readers behind.
- **(b) No entry.** Arguably contained in q4's arm under (a)/(b). The counter: the arm sees
  superlatives in one file, and the lesson is about appended prose anywhere.

### q7 — the check letter

**Accept: no check, `CJ` stays free and is returned unspent.** The subject is one document; the gates
are `npx jest`, `npx tsc --noEmit` and a byte read. **No answer to any question above changes this** —
unlike `prd/92`, where q4 (a) would have spent one, nothing here has a user-visible surface at all.
⚠️ **Do not write `CJ` into this plan's heading.** Plan 92's named `CH`, then `CI`, and both were
overtaken by a concurrent session inside one sitting; `build_plan.md`'s letter line is the authority
and a heading that names a letter goes stale by the hour.

---

## Implementation plan

**Step 0 — the gate.** Put q1 to the user alone, with (a) to (e) live. Nothing below is written before
it is answered. Under (e) only step 4 survives; under (d) step 1 becomes a single maintained line and
q4 changes shape.

**Step 1 — the superlatives, one commit, no test.** All ten sites, in one edit, per q1:
:130, :134, :136, :138, :140, :144 (the blurbs), :538, :559, :570 (the still-owed section), :2175
(check `AC`'s body — **clause only; the sentence stays**, edge case 2). **Re-read `git status` and
`git diff -- CHECKS.md` immediately before writing**, per constraints 4 and 5. Figures re-measured
against the tree, never copied from this file.

**Step 2 — the frozen subset and the trail, under q3 and q2.** :17-19 and lines 14-28. **The trail is
the line two sessions write to most** — re-read it on disk in the same minute it is edited, and if it
has grown since this PRD was measured, say so in the commit rather than quietly rebasing the figures.
Under q2 (a) or (b), every ⚠️ collision record gets its pointer **in the same commit**, not after.

**Step 3 — the arm, under q4.** Test first, red on arrival, with the expected set derived on paper
from the file — the ten lines above, not whatever the parser returns. Then mutation-test it one
mutation at a time and **record every survivor and every wrong prediction in the test's own header**
(plan 76's precedent). Minimum mutations: add an undated superlative (must go **red**); add a dated
one (red under q4 (b), **green** under (a)); reword to "most recent" (red — the word list is the
arm's weak point); put a superlative in a check body explaining a letter's age (**must be decided, not
discovered** — edge case 2); delete all ten (green).

**Step 4 — bookkeeping.** This plan's heading, **naming no letter** (q7); its register entry carrying
the pointer and not the state (plan 89 q2 (b)); the Standing-lessons entry under q6; and the
State-of-play banner advanced to round fifty-six, **replacing rather than stacking**.

**Gates for the whole plan:** `npx jest` green with the test count moved by exactly the arm added and
nothing else; `npx tsc --noEmit` clean; a byte read of `CHECKS.md` before and after each write, with
the `\r\n` count still **0**; and the 41/55 checkbox split unchanged. No device, no SQL, no deploy,
no migration, no dependency, no source file outside `__tests__/`.

---

## Figures, and when they were measured

Every number here was taken from the working tree on **2026-12-24** at `1286f84`, after plan 92's
steps 1, 2 and 4 had landed and after the concurrent session's `44f2f91`. **The two the candidate
note stated differently:**

- **The letter trail: 4,082 bytes → 17,149**, in two paragraphs rather than one. The note measured
  line 21 (4,081) and did not see line 28 (11,870).
- **The superlatives: seven → ten.** `grep -c 'is the newest'` misses *"the newest is `BU`"* and
  *"The three newest are"*. The round's own first count was the seven.

**And one figure of `prd/92`'s, carried forward corrected:** `CHECKS.md` is **41 open / 55 ticked**,
not the 40/55 that plan's heading briefly claimed — that count was read while a concurrent session
was mid-write, which is constraint 5 and is why it is restated here.
