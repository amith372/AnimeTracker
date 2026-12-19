# prd/91 — The figure that prices the next cut

**Round fifty-three's pick, written 2026-12-19. Awaiting sign-off.** Seven questions, **q1 asked
alone as a step-0 gate** — it decides whether a self-describing figure is corrected, removed, or
held by a test — and **q1 (d), declining, is offered as a live option**, because a wrong
parenthetical in a trim note is the cheapest defect this register has ever carried. **No check
letter is claimed under any answer** (q7): the subject is one document and one test header, and every
gate here is mechanical — the precedent plan 83 set and `prd/89` and `prd/90` each followed, so
**`CH` stays free.** **No new dependency, no migration, no Edge Function touched, no screen changed,
no domain logic moved, and no TypeScript at all under three of the four answers.**

> ## ⚠️ FOUR OF THIS FILE'S OWN CLAIMS WERE MEASURED AND SURVIVED, AND ONE CANDIDATE DEFECT WAS WITHDRAWN. READ THIS BEFORE ANSWERING ANYTHING.
>
> **The round went looking for a class — figures `CLAUDE.md` writes about itself — and found six.
> Only two of them are defects.** The sitting that wrote this measured each one rather than counting
> the class and pricing it, which is `prd/90` q6 (b)'s lesson applied in advance: **a measurement
> arguing FOR its subject is a hypothesis too**, and a round that had stopped at "six unguarded
> figures" would have shipped four pointless edits.
>
> **What held, so no later round re-tests it.** *"That accretion is what took this file to 65KB once
> already"*, stated **twice** (in the split rules and again in the `SPECS.md` section): `fc4237f`
> (2026-11-07) is **65,522 bytes**, the maximum in the file's whole history, so both statements are
> true. *"The nine feature specs"* / *"all nine feature specs"*, also twice: `SPECS.md` holds exactly
> nine `### N.` headings. *"32KB, almost exactly half the file"*: at the split `CLAUDE.md` was
> **33,421** bytes and `SPECS.md` **34,443**, so `SPECS.md` was **50.8%** of the pair — the "almost
> exactly half" is right, and it is only the 32KB beside it that is not.
>
> **And one was measured and WITHDRAWN, which is the one worth keeping.** The heading *"The four
> documents this file points at"* sits above a table with **five rows**, and that reads as an
> off-by-one. **It is not.** `docs/research/` is a directory with an index rather than a document,
> and the prose beneath — *"Four other documents hold what it used to"* — is true of exactly four
> (`docs/layout.md`, `docs/setup.md`, `SPECS.md`, the archive), because `docs/research/` holds new
> readings rather than relocated text. **`__tests__/setupPointers.test.ts` already holds both halves
> knowingly**: its header quotes the *"four documents this file points at"* phrase and says in the
> same sentence that the table *"names five destinations"*. The repo is not confused here, and a
> round that "corrected" the heading would be regenerating a correct pointer — **`prd/90`'s
> five-working-shas finding in a second form.**

## Problem

**`CLAUDE.md` is the one document every session loads, and it states five quantitative facts about
the documentation set itself. Nothing re-measures any of them.** One is false under every reading
available to it, one is stale in the direction that reads as current, and three hold. The two that
are wrong are the two that price a decision `CLAUDE.md` expressly reserves to the user.

### The one that is false under every reading, measured 2026-12-19

`## Where the history went` opens: ***"`docs/history/claude-md-archive.md` holds the narrative this
file used to carry** (trimmed 2026-12-10, 50KB → ~43KB)"*. Both halves of that parenthetical are
wrong, and **three independent sources say so**.

- **The date.** The trim is `1ac13e3`, whose author and commit dates are identical at
  **2026-12-11 01:22:24 +0200**. `build_plan.md`'s plan 83 heading says **"BUILT 2026-12-11"**. Two
  against one.
- **The figure.** That commit's own subject line reads ***"Plan 83: CLAUDE.md 50KB to 36KB, and the
  premise was wrong"***. Measured with `git cat-file -s`: **50,538 → 36,421 bytes**. The stated
  ~43KB is **7KB above the result**, and 43,820 bytes is what `CLAUDE.md` weighed on **2026-11-10**
  (`20a2535`) — a month before the cut. **So the figure is not a loose approximation of the right
  number; it is an accurate figure for the wrong date.**
- **The third source is arithmetic, one file away.** `build_plan.md`'s plan 83 heading states the
  cut as **28%**. From 50,538, a 28% cut lands at 36,387 — the measured 36,421. **From ~43KB it is a
  15% cut**, so `CLAUDE.md`'s figure contradicts a percentage written down in the same repo about
  the same commit.
- **And there is no second reading that rescues it.** The parenthetical attaches by position to the
  **archive**, which is **25,847 bytes**. `CLAUDE.md` is **37,561 bytes** today. No file in this repo
  has ever been ~43KB at the moment that sentence describes.

### The one that is stale in the direction that reads as current

`## Where to read` says the spec moved *"(plan 2, 2026-11-08) — **32KB** of what the app is, read on
demand"*. `SPECS.md` was **34,443 bytes at birth** (`91a2b0c`) and is **52,939 bytes today** — the
figure is 7% low at its own date and **64% below the file a session would actually open.** It is
correctly dated, so it is a historical figure rather than a false one; but it is **the only size
`CLAUDE.md` gives for `SPECS.md`**, in the sentence whose whole argument is that the file is read on
demand because of what it costs.

**And it lives in two places, the second a test header.** `__tests__/specsPointers.test.ts`'s header
says the split moved the specs *"-- 32KB, almost exactly half the file --"*. Same number, same
staleness, and **a header asserts nothing, so no run goes red when it drifts.** That is the shape
plan 88 found (*"the promise lives in two places and the second is a TEST HEADER"*) and the shape
`prd/36` is named for.

### The one whose method exists and is unreachable from it

*"**Measured, so the next trim starts from a fact rather than an impression: about 85% of what is
left is rules, prohibitions and the mechanisms behind them.**"* **The figure is not unmethodical —
its method is one file away and nothing points at it.** `build_plan.md`'s plan 83 heading carries
the whole derivation: per-section byte sizes before the cut (guardrails 11,787, setup 6,387, tech
stack 5,672, build phases 5,149, package layout 4,617, conventions 4,323), a regex sweep for
dated-narrative sentences finding **~2.5KB in the whole file**, 11% saved by moving the phases, and
**28% from the structural move of two reference sections**. **So the defect here is a missing
pointer, not a missing measurement** — and this is the second time in one sitting that the round's
own framing needed correcting before it could be written down.

### Why the two wrong figures matter more than their size

Both sit in the paragraph that ends: *"A further large cut means deciding that specific hazards no
longer need explaining, **which is a decision for the user and not for a session** —
`build_plan.md` carries the candidate list."* **The user is told to decide, and handed a 7KB-wrong
starting point to decide from.** A session pricing the next trim off *"50KB → ~43KB"* believes the
last cut recovered 7KB when it recovered 14, and will conclude that trimming this file barely works.

### What guards any of this: nothing

Three of the five destinations in `CLAUDE.md`'s table now carry a mechanical guard —
`__tests__/specsPointers.test.ts`, `__tests__/agentPointers.test.ts`, `__tests__/setupPointers.test.ts`
— and **every one of them guards pointers, not figures.** `specsPointers.test.ts` reads `CLAUDE.md`
itself and asserts that its grep anchors land, that no comment cites a `CLAUDE.md §N`, that no
comment cites a dead source path, and (plan 90 step 3) that no `prd/N` citation dangles. It carries
the stale 32KB **in its own header** and asserts nothing about it.

### The remedy is in this repo already, taken three times, and never applied to a size

Both `CLAUDE.md` and `specsPointers.test.ts` state it in nearly the same words: ***"No count is
stated here on purpose** (`prd/36` step 2): this header claimed 47 and `CLAUDE.md` claimed 34, at
most one was ever right, and neither was the count."* `build_plan.md` applied the same remedy to its
own open-check block — *"the number in this heading is not maintained ... Read the list, not the
number."* **So this repo has decided three times that a number it writes about itself is a
liability, and the size figures were never in scope of any of the three.**

## Success criteria

1. **No sentence in `CLAUDE.md` states a size or composition figure that is false against the tree**,
   measured the day the step runs.
2. **The plan 83 trim date agrees with its own commit and with `build_plan.md`** — one date, three
   sources.
3. **The 85% figure is reachable from its method**, or it is gone. A reader deciding the next trim
   can get to the derivation without knowing plan 83's number.
4. **The three figures that hold are untouched** — 65KB (twice), nine feature specs (twice), "almost
   exactly half". A round that edits them has made the `prd/90` mistake.
5. **The withdrawn "four documents" heading is not "corrected"**, and the reason is written somewhere
   a later round reads before re-measuring it.
6. **Nothing in the guardrails, the nine specs, the pointer tables or any research file changes.**
7. **No figure introduced by this plan can go stale silently** — whatever replaces a number is either
   derivable on demand, marked as of a date, or absent.

## Scope

### In

- **`CLAUDE.md`'s `## Where the history went`** — the trim date and the size figures.
- **`CLAUDE.md`'s `## Where to read`** — the 32KB.
- **`CLAUDE.md`'s 85% sentence** — its pointer to the method, per q4.
- **`__tests__/specsPointers.test.ts`'s header** — its duplicate 32KB.
- **Under q1 (c) only:** an arm that measures what a figure claims.
- **`build_plan.md`** — this round's bookkeeping, and a Standing-lessons entry under q5.
- **Under q6 (a):** one sentence of rule in `CLAUDE.md`'s "Two rules about this split".

### Out, each for a stated reason

- **The 65KB claim, the nine-specs claim and "almost exactly half".** All three measured 2026-12-19
  and all three true. **Touching them is the defect this plan is about, pointed the other way.**
- **The "four documents" heading.** Measured and withdrawn in the ⚠️ block above; `setupPointers`'
  header already records both readings.
- **Trimming `CLAUDE.md` any further.** The file's own closing sentence reserves that to the user.
  **This plan makes the decision honest; it does not take it**, and nothing here should be read as
  arguing for or against a cut.
- **`CHECKS.md`'s open-check count and the authority inversion.** Measured this same sitting and
  offered to the user as the alternative candidate: **41 open checks against a `build_plan.md` block
  naming sixteen**, and `CLAUDE.md` saying *"`build_plan.md` wins"* where `build_plan.md` says *"an
  open one exists only in `CHECKS.md`"*. **The two files were cross-checked letter by letter and they
  agree on every one**, so there is no live drift — it is an aggregate list and a second document,
  with a different remedy. `prd/89` named it and scoped it out, and **nothing here reopens it.**
- **`CHECKS.md`'s 4,082-byte letter-trail paragraph.** The same accretion the user ordered cut from
  `build_plan.md` on 2026-11-27, left standing in the sibling file. Recorded in `build_plan.md`'s
  register by this sitting; it is a compression decision, which `CLAUDE.md` says is the user's.
- **Every other number in `CLAUDE.md`.** The file is full of counts that describe the *tree* — three
  of six columns, thirteen functions, a 30-day TTL, 60 s polls. Those have other guards and other
  readers. **This plan's class is a figure a document writes about a document.**
- **The archive's own claims.** *"A rule that exists only there is a bug in the trim"* was measured
  this sitting and **holds** — the four rule-shaped passages in `docs/history/claude-md-archive.md`
  are the superseded guardrail wording quoted as dated history, which is exactly what the archive is
  for. Not in scope and not to be re-measured by this plan.

## Constraints

1. **Quoted phrases as anchors, never line numbers.** Every line number named here will have moved:
   `prd/90` step 1 and plan 51 step 2 each recorded their own edits pushing the lines they cited.
2. **`CLAUDE.md` is LF; `build_plan.md` is CRLF.** Measured in **bytes**
   (`d.count(b'\r\n')` against `d.count(b'\n')`), as every PRD here is LF. A patch script that
   assumes one rewrites the other entire.
3. **A byte figure is stated in the unit it was measured in.** "50KB → 36KB" is the commit's own
   rounding of 50,538 → 36,421; any figure this plan writes says which it is, or is not written.
4. **Re-measure from the tree, not from this file.** Every figure above is as of 2026-12-19, and
   `CLAUDE.md` is edited by ordinary work — plan 90 step 1 edited it today. A step re-runs the
   measurement first and reports it, as plan 90 step 1 did.
5. **The two true figures are not regenerated.** `prd/90` found that five of nine pointers name a
   commit that is not the parent of the deletion and are correct anyway, so an audit that recomputes
   them "fixes" five working pointers. **Same hazard, same instruction.**
6. **No figure replaces another unmethodical figure.** If a number stays, its method is reachable
   from it in one hop.

## Edge cases

1. **A concurrent session edits `CLAUDE.md` mid-step.** Thirteen concurrent sittings are on record
   and the seventh collision was the pathspec form itself failing. Re-read in the **working tree**
   immediately before writing, and commit only this plan's own paths.
2. **Under q1 (c), the arm's own assertion is a figure that goes stale** — which is the thing this
   PRD is about. **The arm must compute both sides and compare them, never compare one side to a
   literal**, or it becomes the sixth instance of the class.
3. **A size arm with a tolerance is a figure in disguise.** A tolerance narrow enough to mean
   something goes red on ordinary edits; one wide enough to survive them asserts nothing. That is the
   vacuity trap plan 72 and plan 51 each recorded, and it is the strongest argument for q1 (b).
4. **`specsPointers.test.ts`'s 32KB is in a header, so nothing goes red when it is removed either.**
   No existing arm covers it, and no arm this plan adds should pretend to.
5. **Removing the 85% figure costs `build_plan.md`'s trim-candidate list its only stated basis.**
   Read what that list actually cites before touching the sentence — under q4 (a) nothing is removed
   and this case does not arise.
6. **The trim figures must come from `git rev-parse <sha>:CLAUDE.md` piped to `git cat-file -s`.**
   `git log --stat`'s line counts are not bytes, and a path that moved returns nothing.
7. **`CLAUDE.md`'s `<title>`-equivalent — its own first line and the pointer table — must not be
   touched by a size edit.** Three tests read that table by its exact phrases.

## Open questions

**q1, asked ALONE as a step-0 gate: what holds a figure `CLAUDE.md` writes about itself?** Nothing
below is written until this is answered, and under (d) the plan closes at step 0.

- **(a) Correct the figures and leave it there.** The trim date becomes 2026-12-11, the figure
  becomes what the commit says, the 32KB becomes today's number in both places. One commit, no test,
  and the class recurs the next time either file changes.
- **(b) Apply the `prd/36` remedy a third time: remove the size figures, keep what the sentences are
  actually for, and leave no number to go stale.** — **RECOMMENDED.** This repo has already decided
  twice that a number it writes about itself is a liability (`specsPointers`' header and
  `CLAUDE.md`'s citation paragraph, then `build_plan.md`'s check block), and **a size cannot be
  guarded by a test without becoming edge case 3.** The trim sentence keeps its corrected date and
  loses its byte range; the `SPECS.md` sentence keeps "read on demand" as its own reason, which is
  the argument the 32KB was decoration on.
- **(c) Correct them and add an arm to `specsPointers.test.ts` that re-derives every size figure.**
  Honest, and it is the only option that makes the class *impossible* rather than discouraged — but
  see edge cases 2 and 3: the arm either recomputes the number on every run, in which case it cannot
  fail, or it pins a tolerance, in which case it is the thing it guards against.
- **(d) Decline.** A wrong parenthetical in a trim note changes no code and breaks no build, and the
  figure's only reader is a human deciding a cut they were already told is theirs. **Offered as a
  live option** — this is by some distance the cheapest defect in the register, and the repo has
  twice decided that an unread field is correct where the cost of removing it exceeded the cost of
  keeping it.

**q2 — what replaces the trim parenthetical, under (a) or (b)?** (a) **The date alone —
"(trimmed 2026-12-11)"** — RECOMMENDED: the sentence's job is to say the narrative moved and when,
and `git log -- docs/history/claude-md-archive.md` is one command for anyone who needs the rest.
(b) The date plus a ratio — "(trimmed 2026-12-11, about a quarter of the file)" — a figure that
stays true longer than a byte count but is still a figure. (c) The date plus both byte figures marked
**as of that commit**, which is accurate and re-arms the class the moment the file moves again.

**q3 — the 32KB, in `CLAUDE.md` and in `specsPointers.test.ts`'s header.** (a) **Both removed** —
RECOMMENDED: a figure in two places is precisely what `prd/36` and plan 88 are named for, and
correcting it in both re-arms it in both. The test header keeps "almost exactly half the file",
which is true and dated. (b) Both corrected to today's bytes. (c) `CLAUDE.md`'s removed and the test
header's kept as a historical note about the split — defensible, since a header is where a dated
fact belongs, and it is the option to take if the user wants the split's size preserved anywhere.

**q4 — the 85% sentence.** (a) **Keep the figure and point it at its method** — one clause naming
`build_plan.md`'s plan 83 heading, where the per-section byte sizes, the ~2.5KB narrative sweep and
the 28% are all written down — **RECOMMENDED**, because the figure is sound and only unreachable.
(b) Keep it and restate the method inline, which duplicates into `CLAUDE.md` the thing the split
exists to keep out. (c) Remove it and say the composition is not measured — the honest form of q1
(b) taken to its end, and the one that costs the trim decision its basis (edge case 5).

**q5 — what goes into `build_plan.md`'s "Standing lessons"?** (a) **One entry: a figure a document
writes about ITSELF has no reader who can check it** — the fifth surface, after plan headings, the
register, the pointer documents and readership. A pointer is checkable by resolving it and a count of
code is checkable by counting the code; **a file's own size is checkable only by someone who thinks
to run `git cat-file -s`, and nobody does.** RECOMMENDED. (b) Two, adding the negative result — four
of six claims in this class held, so the class is a hazard and not a condemnation. (c) None; the PRD
is the record.

**q6 — does `CLAUDE.md` gain a rule?** (a) **Yes, one sentence in "Two rules about this split":** a
figure about a document's own size is not written, the same way a citation count is not — RECOMMENDED
under q1 (b), since the removal without the rule invites the next session to put a number back.
(b) No: three precedents already exist in comments and this would be a fourth statement of one rule.
(c) Yes, but in `build_plan.md`'s Standing lessons only, leaving `CLAUDE.md` shorter — which is the
answer most consistent with plan 83's own purpose.

**q7 — what is the check?** **There is none, under any answer.** The subject is one document and one
test header; the gates are `npx jest`, `npx tsc --noEmit` and a `git cat-file -s`, and all three are
mechanical — plan 83's precedent, `prd/89`'s and `prd/90`'s. **`CH` stays free.** Accept or override.

---

## Implementation plan

**Step 0 — the gate.** Ask q1 alone. Nothing below is written until it is answered. **Under (d) the
plan closes here** and the measurements in this file stand as the record.

**Step 1 — re-measure, then edit `CLAUDE.md`, in one commit** (q1 (a)/(b)/(c)). **Re-run every figure
against the working tree first and report it in the commit**, per constraint 4 and plan 90 step 1's
precedent: `git cat-file -s` on `1ac13e3:CLAUDE.md` and its parent, on `91a2b0c:SPECS.md`, on
`fc4237f:CLAUDE.md`, and `wc -c` on the four live files. Then the trim sentence takes q2's form, the
`SPECS.md` sentence takes q3's, the 85% sentence takes q4's, and — under q6 (a) — the split rules
gain their sentence. **Quoted phrases as anchors, LF preserved, measured in bytes.**

**Step 2 — the test header** (q1 (a)/(b)/(c), and it lands under all three).
`__tests__/specsPointers.test.ts`'s header takes q3's answer for its own copy of the 32KB. **No
assertion changes and no test is added here** — the header is prose, which is why nothing caught it.

**Step 3 — the arm** (q1 (c) ONLY). An arm in `specsPointers.test.ts` that reads each size claim out
of `CLAUDE.md` by its quoted phrase and compares it to a figure it computes from the tree in the same
run. **Both sides computed, neither hardcoded** (edge case 2), and **no tolerance** (edge case 3) —
if neither can be satisfied, say so and return to q1, because an arm that cannot fail is worse than
the figure it replaces.

**Step 4 — the mutations** (q1 (c) ONLY). Reintroduce each defect separately and record in the
header which assertion caught it, naming any survivor: restore "~43KB"; restore the 2026-12-10 date;
restore the 32KB; change `SPECS.md`'s true size without touching `CLAUDE.md`; and break the
phrase-matching regex so the census empties — **which a floor assertion must catch**, the trap
`prd/90` step 4 names.

**Step 5 — bookkeeping.** `build_plan.md` compressed to one line with its date, q5's Standing-lessons
entry, the "One PRD per sitting" block advanced to round fifty-four, and the letter line left at
`CH` with q7's reason written beside it rather than assumed. **The `CHECKS.md` trail and the
candidate-B measurements go into the register as a candidate**, not into this plan.
