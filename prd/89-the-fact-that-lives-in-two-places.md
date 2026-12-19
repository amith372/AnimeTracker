# prd/89 — The fact that lives in two places

**Round fifty-one's pick, written 2026-12-16. ✅ SIGNED OFF AND BUILT 2026-12-20 — q1 (a), every
step landed, no check handed over.** Answers: **q1 (a)** a test, with (c) declined and a fourth
option (defer) offered and not taken; **q2 (b)** pointer-only entries from now on; **q3 (b)** test
first; **q4 (a)** the sentence corrected; **q5 (b)** the legend; **q6** all three lessons; **q7**
no letter, `CH` stays free; **edge case 5 (a)** the register gains a word for an abandoned plan.

> ## ⚠️ THREE THINGS IN THIS FILE ARE WRONG AGAINST THE TREE, FOUND BY RE-MEASURING AT SIGN-OFF.
>
> **1. Eight disagreements is TWELVE.** Plans **40, 44 and 45** are called "written and awaiting
> sign-off" by the register and sit in "The finished plans"; and **plan 90's entry went stale within
> twenty-four hours of being written, by the session that closed the plan it describes.**
>
> **2. Edge case 6 is BACKWARDS, and it is the costliest finding here.** It says a named-but-
> headingless plan must be scored *"unknown, not a failure"*. Measured against the tree, **every**
> plan the register called awaiting-sign-off with no heading had **landed** and been compressed to a
> one-liner — a plan is headingless here *because* it finished. The rule discards three true
> positives, saves zero false ones, and the detector it describes is **9/12 by construction**. The
> built arm reads `# The finished plans — one line each` as a second authority instead.
>
> **3. "No test reads `build_plan.md`'s contents at all" is FALSE**, and so is the Constraint that
> **"`build_plan.md` is CRLF"**. Plan 90 landed a parser for this file on 2026-12-19, so q1 (a)
> became a new `describe` in `__tests__/specsPointers.test.ts` rather than the new file this plan
> specifies, reusing that read. And the file is **LF** in the working tree and in every committed
> blob reachable from here (`core.autocrlf=true` normalises on commit) — writing it back as CRLF
> would have rewritten 8,000 line endings for no committed effect. Only `GLOSSARY.md` is still CRLF.
>
> **Also settled: the q1 coherence risk this file names as a Constraint.** `prd/87` was signed
> **2026-12-16 and finished 2026-12-19**, so this plan is the one signed second, as the Constraint
> anticipated. 87's q1 (a) was *a machine-readable table a test reads*, expressly **not** *"a test
> that parses prose"*. The answer here keeps faith with that by making the **authorities** structural
> — the finished-plans list, and a heading's first bolded state clause — and leaving only the
> register's **claim** as prose. Reading the whole heading instead of its clause is precisely what
> made this plan's first pass score the detector at 2/7 and argue against building it. Seven questions, **q1 asked alone
as a step-0 gate** — it decides whether agreement between `build_plan.md`'s two records of the same
fact is held by a test, by removing the duplication, or by nothing — and **q1 (c), holding it by
neither, is offered as a live option.** **No check letter is claimed under any answer** (q7): the
subject is one document and every gate here is mechanical, the precedent plan 83 set. **No new
dependency, no migration, no Edge Function touched, no screen changed, no domain logic moved, and no
TypeScript at all under two of the three answers.**

> ## ⚠️ THIS FILE WAS MEASURED TWICE AND WAS WRONG BOTH TIMES. BOTH CORRECTIONS ARE THE SUBJECT.
>
> **First the premise.** It was written as *"the register goes stale"* — the shape the **tenth**
> non-code sitting found on 2026-12-14, when `api_cache` *"rows can be overwritten by any signed-in
> account"* read as live in the pool three weeks after plan 61 shipped the fix. That sitting's lesson
> was **"the sweep and the register are different surfaces."**
> **Measuring it found the defect runs the other way too.** `build_plan.md`:5161 — **plan 37's own
> heading** — says *"`prd/21` is KEPT rather than deleted"*. It is deleted: the citation key row at
> :3267 carries its `git show 0d91049:` pointer, the banner says 2026-11-27, and nothing on disk
> matches `prd/21-*`. **Three sources against one, and the stale copy is the heading.** So the defect
> has no direction: this file records a plan's state in **two places** — its `# Plan N` heading and
> the register entry promoted into it — and **which copy is rotten varies**.
>
> **Then the rate, and this one matters more because it was about to decide q1.** A first pass
> measured the naive heading cross-check as *"7 flagged, only 2 real"* and this file argued from it
> that the obvious test is a trap. **Re-run with a heading matcher that actually reads the headings,
> the same 7 flags hold SIX real contradictions** — and the single false positive is **this sitting's
> own register entry, flagged for quoting a stale claim rather than making one.** The first pass was
> wrong because its `SIGNED` pattern missed `all three steps done` and `STEP 8 BUILT`, so it scored
> four real defects as noise. **The detector is good. The argument this file had built against it was
> an artefact of a weak regex**, and the four defects it hid are now numbered below.
>
> **That is the eighth form of this repo's standing lesson** — after a candidate's subject, claim,
> hazard, cost and deciding fact, a plan's named trigger, and a signed answer's premise. **Here it was
> the PRD's own framing and then the PRD's own measurement**, both caught by the sitting that wrote
> them, which is the only reason they are corrections rather than a signed-off mistake.

## Problem

**"What is still owed" is where a round goes when the `# Plan` sweep comes back empty, and that is
now thirteen sittings running** (2026-12-03 through today). It is `build_plan.md`:3548-4443 — **895
lines, 56 top-level bullets** (54 before this sitting and a concurrent one each added theirs), **11
struck or closed at the opening, 22 reading live, 44 naming at least one `plan N`, and 11 carrying an
unsigned/awaiting phrase.** Rounds forty-one through forty-eight each took their candidate from it.
**Nothing reads it.**

**No test reads `build_plan.md`'s contents at all.** `__tests__/agentPointers.test.ts`:79 names it in
an `existsSync` list and nothing more; `__tests__/specsPointers.test.ts` reads `CLAUDE.md` and
`SPECS.md` (:46-47) and then walks `.ts`/`.tsx`/`.sql` only (:69-88). Seventeen test files mention
`build_plan.md`, every one of them in a comment.

**Eight disagreements, measured against the working tree on 2026-12-16.** Six are the register
claiming a plan is unsigned when its heading says otherwise; one is an entry in two states; one is a
heading wrong where the register is right.

1. **An entry in two states, 187 lines apart — and it offers work a guardrail forbids.** The
   `mal_username` backfill entry is **struck at :4408** as *"OBSOLETE, retired 2026-11-29"*, in
   wording that says *"the backfill it contemplates cannot be written without re-adding the §3(c)
   exposure guardrail #6 records removing."* The same entry is **live at :4221**, still closing
   *"Worth a backfill function only if such an account turns out to exist."* **A round reading in
   file order meets the forbidden candidate 187 lines before the strike that kills it.**
   ⚠️ **This is the identical shape to the tenth sitting's headline find, left standing by the
   sitting whose lesson it was.** That sitting struck `api_cache` properly — **both** copies, :2653
   and :4310, carry `~~` today — and did not notice the second instance.

2. **One bullet in two states, with no second copy to disagree with.** :4077 opens *"§3(c) — now
   `prd/15-server-side-storage.md` and plan 31, written 2026-11-08, **unsigned**"*. Ten lines later
   the same bullet says *"**Step 1 signed off** 2026-11-08"* :4087) and *"**All four steps then
   landed the same day**"* (:4089). Plan 31's heading (:6955) agrees with the body. **The wrong word
   is in the opening phrase — the only part a skimming reader reads.**

3. **Plan 41, 28 days behind.** :3901 says *"written and awaiting sign-off"*; the heading (:5214)
   says **"SIGNED OFF 2026-11-18"**, with step 2 built 2026-11-26.

4. **Plan 42, the same, 17 lines later.** :3918 says *"written and awaiting sign-off"*; the heading
   (:5323) says **"SIGNED OFF 2026-11-18, all seven as recommended"**, step 2 handed over 2026-11-25.
   **Two neighbouring entries with the same false clause is what makes this a class rather than a
   slip.**

5. **Plan 33 / `prd/17`.** :3979 says *"written 2026-11-09, **unsigned**"*; the heading (:7100) says
   **"all three steps done 2026-11-09"**. The PRD is still on disk, so this is not a citation
   problem — the state word is simply wrong.

6. **Plan 49.** :4148's bullet says *"`prd/35-an-age-and-a-version.md` and **plan 49**, written and
   awaiting sign-off"*; the heading (:6656) says **"STEP 8 BUILT 2026-12-07 … THE PLAN IS DOWN TO
   CHECK `BX` ALONE"**.

7. **Plan 34 / `prd/18`, in the same bullet.** *"Now plan 34 / `prd/18-consent-before-signup.md`,
   written 2026-11-09, **unsigned**"*; the heading (:7350) says **"built out 2026-11-09; two checks
   outstanding"**. **One bullet carrying two separate false state claims is why a per-bullet fix is
   not enough on its own.**

8. **A heading wrong where the register is right** — `prd/21` *"KEPT rather than deleted"* at :5161,
   against the citation key, the banner and the disk. The inversion above.

**One more is arguable and is deliberately not counted.** :4232 calls `prd/21` *"unsigned"*, which is
literally true — it was never signed — while plan 37's step 3 is **closed as abandoned**, so a reader
takes "unsigned" for "pickable". **Whether that is a defect is a judgment, and edge case 5 is where
it is asked** rather than being quietly folded into the eight.

**And there is a deliberate duplicate that must never be flagged.** The *"dead MyAnimeList link"*
entry appears twice, **:3766 and :3793** — the first is the promotion note and
ends *"The entry, as 2026-11-22 left it:"* (:3792), quoting the second verbatim beneath it, because
plan 76's Scope rests on what the original did and did not claim.

**Why it costs something.** The register's own text records *"the fifth round running that an
inherited entry needed correcting rather than building from"*. Defect 1 is worse than a wasted round:
the candidate it offers is work guardrail #6 exists to prevent, and the only thing between a round
and it is that someone reads 187 lines further.

## Success criteria

1. **All eight disagreements are gone**, each resolved toward the side measurement supports rather
   than toward the copy that is easier to edit.
2. **The deliberate duplicate at :3766/:3793 survives untouched**, and whatever mechanism q1 chooses
   does not flag it.
3. **A session arriving at the register can tell a live candidate from a spent one** without reading
   882 lines or cross-checking a plan heading by hand.
4. **No fact about a plan's state is left restated in two places** unless q1 (a) is chosen, in which
   case the restatement is guarded instead of removed.
5. **The test count does not move** under q1 (b) or (c), and moves by exactly the new file's cases
   under (a).
6. **Nothing in `prd/`, `SPECS.md`, `CLAUDE.md` or any source file is edited.** The subject is one
   document. (`CHECKS.md` is touched only if q7 is overruled.)

## Scope

**In:**
- `build_plan.md` — the eight sites above, plus whatever q1 (b) removes.
- Under q1 (a) only: one new `__tests__/` file.

**Out, each for a stated reason:**
- **A bullet-by-bullet staleness audit of all 55.** This plan fixes the *measured* eight and installs
  at most one mechanism. A full re-measurement is the tenth sitting's work done again and is its own
  sitting — six corrections was that sitting's entire output.
- **The headings' other claims.** Defect 8 is in scope because it contradicts the register; a heading
  wrong about something only it says is a different plan.
- **`CHECKS.md`.** Its trail has the same two-places shape — the letter line lives in both files and
  has collided three times — but it is a second document and q7 takes no letter here.
- **Reversing the citation skip-list exemption.** The exemption accepted 2026-11-25 is about
  `build_plan.md`'s *narrated citations* being exempt from `specsPointers`' bare-pointer sweep. It
  says nothing about any other property of the file, so **nothing here reopens it**, and this PRD
  must not be read as doing so.
- **Deleting or compressing the register.** `CLAUDE.md` says a cut of that size is the user's
  decision, not a session's.

## Constraints

- **`build_plan.md` is CRLF**, measured in bytes, as are `CHECKS.md` and `GLOSSARY.md`. Every PRD is
  LF. A patch script that assumes LF here rewrites the whole file.
- ⚠️ **Every line number in this PRD moved while this PRD was being written.** The sitting inserted
  133 lines into the same file — a banner block, a plan heading and a register entry — and all ten
  cited numbers shifted by about 72. **They were re-measured after the insert and the figures above
  are the post-insert ones.** This is plan 51 step 2's recorded failure (*"all four line numbers
  guardrail #2 cites had moved, and plan 51 step 2's own edit is what moved them"*) met again by the
  hand writing about it. **Consequence for the build: anchor on quoted phrases, not line numbers.**
  Step 1 re-measures all eight before touching anything, and a `__tests__/` file under q1 (a) must
  locate sites by text, never by line.
- **Two sessions write this file.** Eleven concurrent sittings are recorded and seven were
  collisions. Commit with `git commit --only -- <paths>`.
- **A struck entry is kept, not deleted.** The :4312 strike says so: *"Struck rather than deleted,
  because 'the sidebar greeting falls back to Welcome back' is cited from guardrail #6 and a reader
  arriving from there needs to find this."* So defect 1's repair is a strike on the live copy, never
  a deletion of either.
- **`CLAUDE.md`'s rule governs the shape of the answer**: *"Where a documentation fact is worth
  holding, a test holds it; where no test can, the fact is written once and not re-verified."* q1 is
  that rule applied, not a free choice.
- **Plan 87 asks this same q1 about a different document** — whether `docs/setup.md`'s secret-reader
  facts are held by a table a test reads, by a test that parses prose, or by nothing. **Answering the
  two incoherently is the risk.** Neither blocks the other, but **whichever is signed second should
  be signed knowing the first's answer.**

## Edge cases

1. **The deliberate duplicate, and a concurrent build sharpened it mid-sitting.** :3766/:3793.
   Criterion 2. The cheapest exemption is the sentence that introduces it (*"The entry, as … left
   it:"*), which is already there and is load-bearing prose rather than a marker invented for a test.
   ⚠️ **While this PRD was being written, a concurrent session signed off and built plan 76 and marked
   the FIRST copy `✅ CLOSED`** — so the pair now reads *one closed, one live*, **which is exactly
   defect 1's signature.** The only thing distinguishing the deliberate pair from the forbidden one is
   that introducing sentence. **A detector that ignores it does not merely miss an exemption; it
   reports the two cases identically.**
2. **A bullet quoting a stale claim is indistinguishable from one making it — and the pattern is
   STRUCTURAL, not a one-off.** The first pass found one such false positive: **this sitting's own
   register entry**, which quotes defect 3's wording. **The concurrent session then produced a second
   within the hour, independently** — plan 76's newly-closed entry keeps its superseded promotion note
   under *"· Previously:"* and so still contains *"awaiting sign-off"* beside a plan whose heading now
   says SIGNED OFF AND BUILT. **Two, from two sessions, in one day.** So the cross-check's eight flags
   hold **six real contradictions and two self-referential false positives**, and the rule that
   handles them is not an allowlist but a convention this file already follows: **text after a
   `Previously:` or `The entry, as … left it:` marker is a quotation of a superseded state and must
   not be read as a claim.** That is implementable, and discovering it is most of what q1 (a) needs.
3. **A bullet naming several plans for several reasons.** :4148 names plans 3, 31, 32, 34 and 49, and
   carries two false state claims about two of them while being correct about the rest. A per-bullet
   verdict is therefore wrong by construction: **the unit is the claim, not the bullet.**
4. **Which side is stale varies** (defect 8). A test can report that two statements disagree; it
   cannot say which to believe. Under (a) the failure message must name both sites and refuse to
   recommend one, or it teaches the wrong repair.
5. **A plan abandoned rather than built.** Plan 37 step 3 is closed as abandoned and :4131 calls its
   PRD "unsigned" — literally true, misleading in effect. **Is that a defect?** Either (a) yes, and
   the register needs a word for abandoned, or (b) no, and the test must not flag a plan whose
   heading says ABANDONED. Answering this is cheap and skipping it leaves a known ninth site.
6. **A plan with no `# Plan N —` heading.** Plans 26 and 27 appear as `# Plan 26's one remaining
   item` and `# Plan 27 step 6`. A matcher keyed on `^# Plan (\d+)` finds 41 headings and must treat
   a named-but-headingless plan as unknown, not as a failure.
7. **Striking :4221 leaves two struck copies saying the same thing.** Acceptable — the `api_cache`
   precedent (:2653 and :4310, both struck) is exactly that, and criterion 2's reason for keeping a
   strike applies to both.
8. **Defect 2's fix is one word.** Deleting "unsigned" from :4077 is almost invisible, and must still
   be its own recorded change: the opening phrase is what a sweep reads, and the body it contradicts
   has been right since 2026-11-08.

## Open questions

**q1, asked alone as a step-0 gate: what holds agreement between a register entry and a plan
heading?** Nothing else here can be answered first; the three answers share only the eight repairs.

(a) **A test that flags the disagreement.** A new `__tests__/` file parsing `build_plan.md`: for every
register claim that a named plan is unsigned or awaiting sign-off, assert that plan's heading does not
say SIGNED OFF, BUILT or done; and for every duplicated opening phrase, assert the copies agree on
struck-ness unless the introducing sentence exempts them. **This is now the recommended answer, and
the measurement is why** — the detector's eight flags hold six real contradictions and two
self-referential false positives, so its precision against the live tree is 6/8 — the two misses being
self-referential quotations with a shared, implementable rule (edge case 2) — and not the 2/7 this
file first claimed. **Four of the eight defects above were found by the detector and by nothing else.**
Cost: edge cases 2, 5 and 6 each need an explicit rule, it is a test over prose (which plan 87 is
separately deciding), and it must anchor on text rather than line numbers.

(b) **Remove the duplication instead of guarding it.** A register entry says *"PROMOTED — it is
`prd/N` and plan N now"* and **stops there**, the plan's heading being the single authority on state.
Defects 2 through 7 cease to be possible rather than being detected. **This is `CLAUDE.md`'s own rule
— "a fact belongs in exactly one of these files" — applied inside `build_plan.md`.** Cheap, no test,
nothing to maintain. **Cost:** it strips information a reader currently gets without a jump; it does
nothing for defect 1 (two copies of one entry) or defect 8 (a wrong heading), which stay
repairs-only; and it touches 43 bullets, which is a large prose edit on a file two sessions write.

(c) **Decline the mechanism.** Make the eight repairs, write the finding into "Standing lessons", and
hold the rest by the next session's diligence. **Offered as a live option**: thirteen non-code
sittings have each found a document defect by measuring, which is evidence the practice works;
`CLAUDE.md` contemplates a fact being *"written once and not re-verified"*; and plan 86 q5 already
declined a test on measured grounds. **Cost, and it is now heavier than when this file was first
drafted: eight sites, not four, and six of them were invisible to four sittings of hand-reading.**
That is the strongest evidence against the decline, and it arrived by re-measuring.

**q2 — is the register's "PROMOTED" line the right place for a plan's state at all?** Settled by q1
(b); live under (a) and (c). (a) Keep it in both places, (b) keep it in the heading only, the register
carrying the pointer, (c) invert it — the register is the index and the heading carries no state.
Recommend (b): the heading is what the thirteen-sitting sweep reads, so it is the copy that must be
right, and a sweep reading 41 headings should not also have to read 55 bullets.

**q3 — in what order do the repairs and the mechanism land?** (a) Repairs first, then the test — the
arm is green on arrival and proves nothing. (b) Test first, watch it fail on all six it can see, then
repair. Recommend (b), the discipline plan 50 step 3 used, with that step's caveat: fix out of order
only where the arm would be red for an unrelated reason, and say so at the site. **Under (b) the test
is the thing that proves the six are real**, which is the whole of the argument for (a) over (c).

**q4 — does defect 8 get the heading corrected, or the citation-key pointer?** (a) Correct the
sentence to say `prd/21` was deleted 2026-11-27 and name the `git show` pointer, (b) correct it and
leave the original claim as struck history. Recommend (a) — `CLAUDE.md` permits a dead path only
where the same sentence marks it deleted, and one corrected sentence does that. **This is not
"repairing a `prd/N` citation by substitution"**, which is banned: the number is unchanged and the
citation still resolves through the key. What changed is whether the file exists.

**q5 — does the register gain a legend?** It has no header saying that a struck bullet is spent, that
"PROMOTED" means a plan owns it, that a bullet can be quoted twice on purpose, or what an abandoned
plan's entry looks like. (a) No legend, (b) four lines at :3548 stating exactly those. Recommend (b)
under every q1 answer **including (c)**: it is the one change that helps the next reader whether or
not a mechanism lands, and it is where edge cases 1 and 5 get written down as conventions instead of
being inferred from one sentence apiece.

**q6 — what goes into "Standing lessons"?** (a) One entry: *"`build_plan.md` holds a plan's state in
two places and either copy can be the stale one."* (b) That, plus **the two-corrections story** — the
premise that was wrong and the rate that was wrong because of a weak regex. Recommend (b). The second
is the part that cost something: a weaker matcher scored four real defects as noise and **was about to
be cited as the reason not to build the detector**, which is a measurement arguing against itself.

**q7 — what is the check?** **There is none, under any answer.** The subject is one document; q1 (a)'s
gate is `npx jest`, mechanical and run in the sitting; (b) and (c) touch prose only. `CLAUDE.md`: *"A
check whose subject is a document is not written."* **So no letter is claimed and `CH` stays free** —
plan 83's precedent (*"NO CHECK: the subject is a document, so `CC` stays free"*), deliberately unlike
`prd/88`, which claims `CG` conditionally because its q1 (a) is a migration someone must push. The
alternative, (b), is to claim `CH` in case the user wants a read of the repaired register; recommend
**not** — that is a document-check, the class dropped on 2026-11-27.

---

## Implementation plan

**Step 0 — q1 alone.** No file is touched until q1 is answered. Under (c), steps 1, 4 and 5 run and
the plan closes with them.

**Step 1 — the eight repairs, landing under every answer to q1.** **Re-measure all eight sites by
quoted phrase first** (Constraints: every number in this file moved once already, by this sitting's
own hand).
- :4221 — strike the live `mal_username` copy, pointing at :4408's strike rather than restating it,
  and name guardrail #6 so a reader arriving mid-file learns why the candidate is dead.
- :4077 — delete "unsigned" from the opening phrase; the body already says what happened.
- :3901, :3918, :3979, :4148 ×2 — each false state clause replaced by what the plan's own heading
  says, with its date. **Six claims across five bullets; :3999 carries two.**
- :5161 — plan 37's heading per q4.

**Step 2 — the mechanism (q1 (a) or (b) only).** Under **(a)**: one new `__tests__/` file, written
before step 1 if q3 is (b), anchoring on text not lines, with a failure message naming both sites and
recommending neither (edge case 4), the `Previously:` / `The entry, as … left it:` quotation rule
(edge case 2) rather than an allowlist, a rule for an abandoned plan (edge case 5) and unknown-not-failure for a
headingless plan (edge case 6). Under **(b)**: strip the state clause from every register bullet that
restates one — 43 bullets name a plan — leaving the pointer and the promotion date.

**Step 3 — mutations (q1 (a) only).** The assertion must fail when: the :4221 strike is reverted;
"unsigned" is put back at :4077; any one of the six state clauses is restored **separately**; and a
heading's SIGNED OFF is removed. And it must go **red** when the exemption sentence at :3792 is
deleted, proving that exemption is load-bearing rather than decorative. **Assert positions, not the
presence of a word** — a source-text assertion naming a symbol rather than its place is this repo's
recorded vacuity trap, and plan 79's one surviving mutation was exactly that.

**Step 4 — the legend and the lesson.** q5's lines at the register's head; q6's entry in "Standing
lessons".

**Step 5 — bookkeeping.** This plan's heading and its register entry. **No letter and no `CHECKS.md`
edit** (q7). **The "One PRD per sitting" block and the letter line are updated in the same commit as
this PRD** — the rule the eleventh non-code sitting added after breaking it by its own hand — and
since no letter is claimed, the letter line records only that `CH` is untouched.

**Gate, every step:** `npx tsc --noEmit` clean and `npx jest` green. Under q1 (b) and (c) the test
count must not move; if it does, something outside this plan's scope was touched. Write
`build_plan.md` back as **CRLF**, verified in bytes.
