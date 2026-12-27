# Plan 100 — The citation that resolves to the wrong line

**Round sixty-two's pick, 2026-12-27.** Chosen by the user from four candidates the round measured —
this one fresh and hand-verified in the sitting that offered it, the other three being `DESIGN.md`'s
missing route (fresh), `build_plan.md`'s 52 plan sections (carried, re-measured) and the comment
convention's missing check (carried, **not** re-measured).

**Status: ✅ SIGNED OFF 2026-12-27, the day it was written — ALL SEVEN QUESTIONS AS RECOMMENDED.**
**q1 (a)** fix all sixteen *and* write the rule as one sentence; **q2 (a)** one arm that bans the
**form**, four exemptions enumerated; **q3 (a)** fix the two copied numbers in test comments and
state the propagation as the finding; **q4 (a)** leave `pressFeedback.test.ts`:75 and name it in the
exemption *with its reason*; **q5 (a)** fix `bd5e609`'s deferred off-by-one and rewrite its
parenthetical in the same edit; **q6 (a)** one Standing-lessons entry about the class; **q7** no
letter, so **`CK` is returned untouched and stays next.** **ALL SIX STEPS OF §8 ARISE** — no
recommended answer here is a step-removing one, where plan 98 lost two steps to its answers and plan
99's step 3 doubled. **Nothing is built.**

⚠️ **THE q1 GATE WAS NOT PUT AS A SEPARATE QUESTION, AND THAT IS A DEVIATION FROM §8 STEP 0 — recorded
here rather than smoothed over.** The user signed all seven in one instruction, with this PRD in front
of them and (d)'s argument stated in its own terms. **The gate's purpose was served and its form was
not**: declining was visibly priced, but it was never put and refused in isolation, so a later reader
must not read this status line as evidence that (d) was weighed alone. A blanket sign-off is the
user's to give; mischaracterising it is not this file's to do.

✅ **The premise was re-verified at `HEAD` (`505632c`, tree clean) before this line was written**, not
taken from §2: `src/domain/recomputeNotice.ts`:100-103 still cites `recommend.tsx`:411-414 for the
spinner condition, `app/(tabs)/recommend.tsx`:411 still reads
`return Array.from(new Set(source.flat())).sort();`, and `docs/agents/domain.md`:65 still carries
q5's `EntryStatusInput`:30. The sweep itself needed no re-run — the only commit since it ran is the
one that wrote this file.

> ⚠️ **THE TITLE IS A DELIBERATE ECHO OF PLAN 96 AND THE SHAPE IS THE SAME ONE LEVEL DOWN.** Plan 96
> was *"the citation that resolves to the wrong plan"*: a `prd/N` number that reaches a real file
> holding a real title and the wrong plan, **with no error state anywhere**. This is a `file:line`
> that reaches a real file holding real code and the wrong code. **In both cases the failure mode is
> that it resolves.** Plan 96's remedy — map by title, never by number — is the same remedy this
> plan is about to argue for one layer down, and that is an argument for the rule rather than a
> reason to think the work is already done.

---

## 1. The problem

**Sixteen line-number citations in this repo's live source, documents and migrations point at a line
that does not hold what the sentence says. Every one of them resolves. Nothing reports any of them,
and nothing can.**

`CLAUDE.md`'s rule is *"Cite a file that exists, or say the thing is gone"*, and
`__tests__/specsPointers.test.ts` enforces exactly that: **the file**. A citation can name a file
that exists, at a line that exists, and still be false — and when it is, a reader following it lands
on real code and has no way to know they were sent to the wrong place. The worst of them is
`src/domain/recomputeNotice.ts`:102, which cites `app/(tabs)/recommend.tsx`:411-414 for *"the header
shows a spinner for as long as `recomputeMessage` is non-null"*. Line 411 is
`return Array.from(new Set(source.flat())).sort();`.

**This is not a new class in this repo. It is the third time it has been seen and the first time it
has been counted.**

- **`bd5e609`, 2026-12-02, plan 53 steps 3 and 4.** `__tests__/kindDeclaration.test.ts`:23-27 names
  one instance — `docs/agents/domain.md` cites `EntryStatusInput`:30 where the interface is at :29 —
  decides against pinning line numbers in a test, **and ends: *"The off-by-one is left for a
  documentation pass to fix; correcting a line number is not this test's subject."*** **That pass has
  never happened. Twenty-five days.**
- **`a289fa6`, 2026-12-13**, titled *"SPECS.md had fallen behind three plans, and no test could
  tell"* — the same shape at the document level, corrected once with no mechanism, which is what made
  it recur as `prd/98` twelve days later.
- **The register has written the local remedy twice without generalising it.** Round forty-five's
  entry says ***"Cite the style keys, not these lines — they have all moved twice"***; the
  `mal-import` entry says ***"Cite the constant names, not the lines."*** Both are this plan's answer,
  scoped to one bullet each.

`CLAUDE.md` already contains the general form as a preference — ***"Prefer describing to citing where
the name adds nothing"*** — and the same paragraph says ***"a false claim about a mechanism is
invisible to any test"***, citing the four comments that said writes went to SQLite for three and a
half months after Phase 12 deleted it. **A wrong line number is that defect in miniature, and there
are sixteen of them.**

---

## 2. The measurement — all of it 2026-12-27, instrument named, every hit opened by hand

### 2.1 The instrument, and what it cannot see

A regex over tracked text for `<path>.<ext>`[`` ` ``]`:<line>`, resolved against `git ls-files` by
path suffix, then **every hit opened and read against the sentence citing it.** The regex is the
*finder*; the verdicts are all by hand. `prd/98` §2.5 is why that sentence is in this PRD at all —
three of four sweeps in one sitting over-counted because a regex in a ~31%-comment repo measures the
comments, and the one that held used `git`.

**Three things the instrument cannot see, stated before any figure:**

- **The `Identifier`:NNN form**, where the file comes from context rather than from the citation.
  Swept separately: **exactly two sites**, `__tests__/kindDeclaration.test.ts`:23's
  `` `EntryStatusInput`:30 `` (the known off-by-one) and `__tests__/specsPointers.test.ts`:979's
  `` `AC`:2181 `` (a `build_plan.md` line by check letter). Both known, neither moves the finding.
- **`prd/` and `build_plan.md`**, excluded by choice. They are the largest text in the repo and they
  record what was believed when written; §4 keeps them out and §9 says what that costs.
- **Whether a correct citation was ever wrong.** The instrument reads today's tree. It says nothing
  about whether the twenty correct ones have been right since they were written.

### 2.2 The population and the verdicts

**67 citations resolve across the tree. 36 of them sit outside test files**, which is the population
this PRD counts, test files being swept in §2.5. **Of those 36: 20 correct, 16 wrong.** *Wrong*
means the cited line, or any line in the cited span, does not hold the thing the citing sentence says
is there.

| Citing site | Cites | Verdict |
|---|---|---|
| `src/domain/recomputeNotice.ts`:27 | `recommend.tsx`:122-123, *"stores an empty list deliberately"* | ✗ — that is a `meetsMinimumEpisodes` comment |
| `src/domain/recomputeNotice.ts`:91 | `recommend.tsx`:238, *"the staleness recompute"* | ✗ — a JSDoc line |
| `src/domain/recomputeNotice.ts`:97 | `recommend.tsx`:181-185, *"still the best answer we have"* | ✗ — the empty-genre-selection comment |
| `src/domain/recomputeNotice.ts`:102 | `recommend.tsx`:411-414, the spinner condition | ✗ — `Array.from(new Set(...))` |
| `src/domain/recomputeNotice.ts`:15 | `DiscoverRepository.ts`:265-267 | ✓ |
| `src/domain/consentGate.ts`:162 | `index.tsx`:375, *"the call site"* | ✗ — now `useLibraryGate.tsx`:123; :375 is the session-error branch |
| `src/domain/genreSearch.ts`:44 | `recommend.tsx`:278-283, the `Object.is` bail-out | ✗ — `reportFailure`'s body |
| `src/domain/types.ts`:36 | `GLOSSARY.md`:110*"'s headword"* | ✗ — the headword is :109 |
| `src/domain/types.ts`:57 | `shared-library/index.ts`:55, *"sends a bare `string`"* | ✗ — `kind: string` is :57; :55 is blank |
| `src/repositories/sharedLibraryMapping.ts`:124 | `shared-library/index.ts`:122, `.order('title')` | ✗ — that call is :141 |
| `app/series/[id].tsx`:738 | `index.tsx`:602-607, the Library's filter row | ✗ — the row is :801; :602-607 is the `tablist` wrapper |
| `app/(tabs)/index.tsx`:814 | `DESIGN.md`:104, *"one system wearing two layouts"* | ✗ — the sentence is :131; :104 is a token line |
| `app/(tabs)/index.tsx`:223 · `app/s/[slug].tsx`:162 | `DESIGN.md`:416 | ✓ ✓ |
| `app/(tabs)/recommend.tsx`:318 | `DiscoverRepository.ts`:265-267 | ✓ |
| `supabase/functions/_shared/discoverRequest.ts`:34 | `discover.tsx`:70, *"the only `RANKING` call site"* | ✗ — it is :98 |
| `supabase/functions/_shared/discoverRequest.ts`:30, :84 | `seasonTiming.ts`:14 · `edgeFunctions.ts`:34 | ✓ ✓ |
| `supabase/functions/mal-discover/index.ts`:94 | `edgeFunctions.ts`:34 | ✓ |
| `supabase/functions/mal-oauth-callback/index.ts`:169 | `app/auth.tsx`:34, *"forwards it … as `error`"* | ✗ — the forward is :39 |
| `supabase/functions/mal-oauth-callback/index.ts`:170 | `login.tsx`:76, *"renders that string as-is"* | ✗ — the render is :81-83; :76 is the title |
| `20261015020000_service_role_library_grants.sql`:24 | `apiCache.ts`:19-27, *"the precedent"* | ✗ — an import block; the precedent is :30-45 |
| `20261124000000_series_entries_owner_fk.sql`:11 | `AnimeRepository.ts`:49-50, the `.eq('user_id')` pair | ✗ — those are :77 and :86 |
| `20260812000000`:66 · `20261021000000`:27, :35 · `20261023000000`:22 | four source targets | ✓ ✓ ✓ ✓ |
| `CLAUDE.md`:97, :105 · `20261211000000`:31, :36, :44 | five migration targets | ✓ ✓ ✓ ✓ ✓ |
| `CLAUDE.md`:297 · `docs/agents/domain.md`:65 · `docs/setup.md`:31 · `useLibraryGate.tsx`:15 | four source targets | ✓ ✓ ✓ ✓ |

### 2.3 The cut that predicts it, and it is not the citing file

⚠️ **FALSIFIED BY §8 STEP 1, 2026-12-27 — READ THIS SECTION AS THE REASONING THAT PRODUCED THE RULE, NOT AS A LIVE FINDING.** On the complete 94-citation population **six wrong citations have an append-only target**, so *“not one of the sixteen has an append-only target”* below is true only of the 36 this section measured. **The cut survives as a tendency and fails as a rule**, and q1's amended wording no longer depends on it. The figures here are left unedited on purpose: they are what was measured, and the correction belongs beside them rather than over them.

**Sort by what is being cited rather than by who is citing, and the finding becomes a rule.**

- **Target is an append-only file (a migration): 5 citations, 5 correct.** A migration is never
  edited after it is applied — this repo's own rule, stated at
  `20261015020000_service_role_library_grants.sql`:22-24 — **so a line number into one cannot drift.**
- **Target is a file edited in place: 31 citations, 16 wrong.** Source under `app/`, `src/` and
  `supabase/functions/` is 27 of those, with **14 wrong (48% correct)**; `DESIGN.md` and
  `GLOSSARY.md` are the other 4, with 2 wrong.

**Every one of the sixteen has an edited-in-place target. Not one of the five with an append-only
target is wrong.** The two migration *citations* that are wrong are wrong because they cite
**source** — so the predictor is the target, never the citer, and a rule phrased "migrations are
fine" would be the wrong rule drawn from the right data.

### 2.4 Zero are past end of file, and that is the whole reason nobody has noticed

**The only mechanically detectable form of this defect — a line number beyond the file's length —
occurs zero times in live source.** All 36 resolve. The four past-EOF hits the sweep returned were
`.impeccable/` (a skill's own dated audit) and three vendor paths inside `docs/research/`, which
`CLAUDE.md`'s vendor exemption covers. **So the cheap test catches none of the sixteen**, and any
mechanism this plan builds has to be about the *form* of a citation, not the validity of a number.

### 2.5 The sweep this PRD has not finished, and says so

**31 of the 67 citations live in `__tests__/` and are NOT all verified.** What is known:

- **All but one are in comments**, so they are the same class as the 36 and no test covers them
  either.
- **Two were checked because they duplicate a number already found wrong, and both are wrong**:
  `__tests__/statusDotSurfaces.test.ts`:61 repeats `DESIGN.md`:104 and
  `__tests__/recomputeNotice.test.ts`:62 repeats `recommend.tsx`:238. ⚠️ **So the error propagates by
  copying**, which is a finding on its own and the reason §8 step 1 exists.
- **The one exception is `__tests__/pressFeedback.test.ts`:75**, which asserts
  `expect(silent).toEqual(['src/components/SquareCheckbox.tsx:41'])` — **a line number as computed
  output, not as a citation.** It is the one line number in the repo that cannot be wrong, because
  the suite goes red when it moves. (:41 is `<Pressable`, and the suite was green at **2,076 or more**
  tests on 2026-12-27 — a floor, not a pin, since plan 97 step 5 added a suite mid-sitting and this
  repo has already turned a correct run into a reported failure three times by writing the figure
  down.) **Any arm that bans the form must exempt it, or it goes red on the one correct mechanism in
  the tree.**

### 2.6 What this sitting CLEARED, so a later round need not re-sweep it

The half of a sweep worth as much as the finds.

- **`SPECS.md`'s drift instrument is clean.** `git log -1 --format=%H -- SPECS.md` is `62ab338`, and
  `git log 62ab338..HEAD -- src/ app/ supabase/` returns **zero commits** — re-run at `56000bc` after
  the concurrent landing of §2.8, where it still returns zero. `prd/98`'s class is not open.
- **`docs/layout.md` is current for all of plan 97.** `src/components/library/` is mapped with all
  four components *and* `useLibraryGate`, including step 4's hook-not-a-component note, and
  `libraryFilter.ts`/`cardGrid.ts` are both named. (Step 5 edited this file again at `b0ac01b`; it is
  current after that edit too.)
- **`.impeccable/` is not an orphaned directory.** 81,133 bytes across seven tracked files, owned by
  the installed `impeccable` skill and referenced from `PRODUCT.md`, `DESIGN.md`,
  `app/(tabs)/index.tsx` and `src/theme/colors.ts`.
- **Every `docs/research/` file is reachable** through `docs/research/README.md`, exactly as
  *"Vendor facts"* says. The eleven that `CLAUDE.md` does not name are reached by the index, which is
  the design.

### 2.7 The round's own pitch, measured against itself

**`prd/98` §2.5's habit, continued: the pitch offered to the user said "16 of 36", and that is what
hand-verification returned — the first round in seven whose headline figure needed no correction.**
It was arrived at the slow way (36 files opened) rather than from the regex's count, which is the
whole of why. ⚠️ **One figure in the pitch WAS loose and is corrected here**: it described the wrong
citations as *"in live source, docs and migrations"*, which is true, but the two in test comments
were presented beside them as if counted, and they are not — the 16 excludes both. **The honest
statement is 16 of 36 outside `__tests__/`, plus at least 2 inside it**, and §2.5 is why "at least".

### 2.8 ⚠️ A concurrent session landed two commits while this PRD was being written, and the sweep was re-run

**`HEAD` moved from `62ab338` to `56000bc` mid-sitting** — plan 97 steps 5 (`b0ac01b`) and 6
(`56000bc`), which **finished that plan** and handed `CJ` to `CHECKS.md`. `build_plan.md` grew 4,687
bytes and `CHECKS.md` 7,168 while this file was open.

**It was caught by `git status` before this sitting's first write to a shared file, not after**,
which is the protocol working rather than a near miss — and the figures were re-measured rather than
trusted: **the citation sweep returns 67 after the landing exactly as before it**, because step 5's
new 246-line `__tests__/componentSize.test.ts` introduced no `path:line` citation at all, and
**neither commit touched a single file under `src/`, `app/` or `supabase/`** (`b0ac01b`: one test,
`build_plan.md`, `docs/layout.md`; `56000bc`: `CHECKS.md`, `build_plan.md`). **So all 36 verdicts in
§2.2 stand unaltered**, and that is stated because it was checked, not because it was assumed.

**What it changes for this plan: nothing in §2, and one thing outside it.** The live answer in
`build_plan.md` is now plan 98 step 2 then plan 99 steps 3-4, plan 97 having left the queue — so a
coding sitting that picks this plan up is no longer fourth behind three others. **`CK` was re-read in
the working tree after the landing and is still free** (q7).

---

## 3. Success criteria

1. **Every citation this plan touches points at what its sentence says is there**, verified by
   opening the cited line — **by a person, not by a regex** (`prd/98` §8 step 1's gate, which caught
   a false sentence on its first use and is now this repo's standard for a sentence about code).
2. **The sweep is finished, not sampled.** The 31 test-file citations §2.5 left unverified are
   verified, so the repo holds a complete count for the first time.
3. **Whatever q2 decides about a mechanism is built, or recorded as declined with its reason** — the
   criterion `prd/98` added after `a289fa6` corrected a document and built nothing. **This plan does
   not get to do that either**, and it is the third plan in a row to inherit that bar.
4. **`bd5e609`'s deferral is closed in terms** (q5) — either the off-by-one is fixed and the test's
   parenthetical rewritten, or the deferral is re-stated with a date on it.
5. **No behaviour change whatever.** Not one executable line under `src/`, `app/` or `supabase/`
   moves; every edit is inside a comment, a document, or a test's prose.

---

## 4. Scope

**In:**

- The 16 wrong citations of §2.2, and whatever §8 step 1's completed sweep adds to them.
- The two copied wrong numbers in test comments (§2.5), under q3.
- `docs/agents/domain.md`'s `EntryStatusInput`:30 — `bd5e609`'s deferred off-by-one (q5).
- Whatever rule q1 settles, in whichever single file it belongs.
- Whatever arm q2 settles, or its recorded decline.
- One Standing-lessons entry (q6).

**Out, explicitly:**

- ⚠️ **Re-pointing the 20 citations that are currently correct.** They are not safe; they are
  *currently true* (edge case 2). But touching them is a diff over two-thirds of the population to
  change nothing that is wrong today, and it is exactly the shape of the 2026-11-25 renumbering that
  **broke thirteen pointers by substitution** — `CLAUDE.md`'s *"never renumber a citation by
  substitution"*. **Whether the rule applies to them going forward is q1; rewriting them now is not
  offered.**
- **`prd/` and `build_plan.md`.** Excluded by instrument choice (§2.1) and kept out: a PRD records
  what was believed when it was written, and `build_plan.md` is a shared file two sessions edit. A
  citation there is a historical claim, which is the same ground `docs/history/` is out on.
- **`docs/research/` and `.impeccable/`.** The first carries `CLAUDE.md`'s vendor exemption (a
  dependency path with a pinned version); the second is a skill's dated output. Both held the only
  past-EOF hits in the tree and neither is ours to correct.
- **Pinning line numbers in a test.** `bd5e609` decided this and the reason still holds — see
  constraint 3. **Not re-opened, and deliberately not offered as a q2 option**, because offering it
  would imply it is live.
- **Changing the code any citation describes.** Every one of the sixteen is a comment that has gone
  stale against correct code. The code is right.
- **`CLAUDE.md`'s file-existence rule and its `specsPointers` arm.** Both are correct as far as they
  go. This plan adds beside them; it does not amend them.

---

## 5. Constraints

1. **Comments and documents only.** No executable line moves (criterion 5). This is what makes the
   plan deployable with no check and no device.
2. **A citation is repaired by reading the code, never by recomputing the number.** `CLAUDE.md`'s
   rule for deletion pointers — *"verified by CONTENT, never by regenerating it from `git log`"* —
   applies in full here: **five of this repo's nine deletion pointers name a commit that is not the
   parent of the deletion and are correct anyway**, so an audit that recomputes would "fix" five
   working pointers. The same trap exists one layer down.
3. ⚠️ **`bd5e609`'s decision against asserting line numbers in a test is binding.** *"Pinning those
   would buy a test that fails on unrelated edits and says nothing about the declaration."* That
   reason is not weakened by this plan's figures — it is **strengthened**, since 16 of 36 proves how
   fast the numbers move. Any mechanism here asserts about a **form**, not a number.
4. **No check whose subject is a document or a comment** — the standing bar (decided 2026-11-27).
   Where a documentation fact is worth holding, a test holds it; where no test can, the fact is
   written once and not re-verified.
5. **A test arm, if q2 builds one, goes beside the rule it extends.** `CLAUDE.md`'s file-existence
   rule is enforced in `__tests__/specsPointers.test.ts`, so a line-number rule is that rule's
   sibling and belongs in the same file — which plan 95 settled and `CLAUDE.md`'s Conventions now
   state, *"one file per document family"*. **This is written as a constraint rather than left to
   q2** because five plans in a row each paid to re-decide where such an arm lives.
6. **`build_plan.md` is shared.** Re-read it on disk immediately before writing and `git diff` it
   before committing; leave it out of any commit that does not need it.

---

## 6. Edge cases

1. **A span citation (`:265-267`, `:181-185`).** Scored correct if the fact is anywhere in the span —
   that is how §2.2 scored, and it is the generous reading. Four of the five correct span citations
   earn it honestly; `recomputeNotice.ts`:97's span misses by 90 lines and no reading saves it.
2. **The twenty correct citations are not the safe ones.** They are true today. `recommend.tsx`
   grew four wrong citations without anyone touching `recomputeNotice.ts`, and plan 97 broke two more
   by moving code out of `index.tsx`. **A fix that repairs only the sixteen leaves twenty live
   hazards**, which is the whole argument for q1 carrying a rule.
3. **An append-only target is a *good* citation and the rule must not ban it.** All five are correct
   and they carry real precision — `20261211000000`:31 cites `mal_accounts.sql`:36 for the exact
   column grant guardrail #2 turns on. Banning the form outright would cost that.
4. **The vendor exemption.** `CLAUDE.md` exempts a path inside a dependency that carries the package
   name and a pinned version (`postgrest-js 2.112.2`). A pinned dependency is append-only by
   definition, so edge case 3's reasoning already covers it — but the arm must not discover that by
   going red.
5. **`pressFeedback.test.ts`:75 is a line number as output, not as citation** (§2.5). Self-correcting
   and the one in the repo that cannot be wrong. **Any form-banning arm exempts it explicitly or it
   fails on the correct mechanism.**
6. **A citation that exists in order to record that it was wrong.** `__tests__/themeContrast.test.ts`:644
   — *"The finding prescribed `theme.ts:56`/`:58` … that would have been right"* — is the line-level
   twin of `CLAUDE.md`'s *"say the thing is gone"* exemption, and `malLinkRepository.ts`:5 is its
   model. **A historical citation is not a stale one**, and the same-sentence test is how to tell.
7. **A wrong number that has been copied.** Two already have been (§2.5). Fixing a citation means
   grepping the number, not just the site — the repair has a fan-out the defect did not.
8. **Removing a line number can lose real information.** `useLibraryGate.tsx`:15 cites
   `malLinkStatus.ts`:27 to prove `useMalLinkStatus` is not TanStack-cached — and :27 is exactly that
   function's signature. The name alone would carry it, which is the test for whether a number earns
   its place; a number that points at the thing the name already names is the one to drop.

---

## 7. Open questions

### q1 — ASKED ALONE, as a step-0 gate. What is fixed, and does a rule come with it?

The decision this plan turns on, and the only one that changes whether there is a plan.

⚠️ **AMENDED 2026-12-27, AFTER THE SIGN-OFF AND AFTER STEP 1 LANDED: (a)'s RULE IS RESTATED, BECAUSE STEP 1 FALSIFIED THE PREMISE IT WAS BUILT ON.** The signed rule was *“a citation whose target is edited in place carries no line number; a citation into an append-only file may”*, resting on §2.3's cut. **The completed sweep found six wrong citations with an append-only target**, and that the premise fails twice over: append-only protects a line from *drifting*, never from being wrong **when written**, and this repo's migrations are not append-only in their comments (`20260807000000_series_schema.sql`: five commits; one is titled *“three citations in migrations, fixed in place”*). **The amended rule is target-independent and self-verifying:**

> **A citation names what it points at — an identifier, a quoted phrase, a heading. A line number may ride along as an aid to finding it, but is never the identification itself.**

**Why this one and not a flat ban:** it catches all 52, the six append-only ones included, *and* it leaves §9's case alive — a session citing one exact line of a 900-line screen may still do so, provided the sentence says what is there. A reader who finds the name at a different line learns the number drifted; a reader given a bare number learns nothing. **It is also what makes an arm possible**: q2's arm looks for an adjacent *name*, not for a number, so it does not go stale with the line — which was constraint 3's whole objection. **Step 3 writes this sentence; the options below are the text as signed off, kept for the record.**

- **(a) Fix all sixteen, and write the rule as one sentence. ← recommended.** Repair by *describing*
  where the name alone identifies the thing (edge case 8), and by re-pointing where the line is
  load-bearing. The rule is the generalisation of what the register has already written twice:
  **a citation whose target is edited in place carries no line number; a citation into an append-only
  file may.** Cost: it is a new sentence in `CLAUDE.md`, a file this repo has twice measured as too
  long — and it constrains every future comment, not just the sixteen.
- **(b) Fix the sixteen and write no rule.** Cost: **this is `bd5e609`'s remedy and `a289fa6`'s, and
  both recurred.** `prd/98` exists because a document was corrected with no mechanism; this would be
  the third round of exactly that, and criterion 3 would be met only by declining q2 as well.
- **(c) Write the rule and fix nothing now.** Cost: sixteen known-wrong citations stay in the tree,
  recorded as known, which is worse than not knowing — and the rule's first application would be to a
  tree that visibly breaks it.
- **(d) Decline outright.** ⚠️ **Live, and its argument is real: nothing is broken.** Every citation
  resolves, no user is affected, no test is red, and the repo **already priced this once** —
  `bd5e609` looked straight at an instance and wrote *"correcting a line number is not this test's
  subject"*. On that reading the sixteen are a known, accepted cost of a repo whose comments carry
  more reasoning than most repos' documentation, and the honest act is to say so rather than to spend
  a sitting. **The counter-argument is §2.3**: 48% correct is not a cost that was priced, it is a
  citation form that does not work, and the reader it misleads is the next session.

### q2 — Does a test hold any of this, and what can a test even see?

Constraint 3 rules out asserting numbers. What is left is the form.

- **(a) One arm that bans the form, with the exemptions enumerated. ← recommended.** No `path:line`
  citation in a source comment where the target is edited in place; append-only targets, vendor paths
  with a pinned version, asserted output and same-sentence historical citations are exempt
  (edge cases 3-6). **Floor-shaped and it cannot go stale**, because it asserts about a form rather
  than a number — plan 94's q6 (a) precedent, and the same reasoning that rejected a byte ceiling
  there. Proved by mutation. Cost: the exemption list is four items on day one and every one of them
  is a place the arm can be wrong.
- **(b) An arm that re-resolves each citation by content** — each cited line must contain an expected
  token. Cost: it requires the repo to invent a citation *format* so the expectation is machine-
  readable, which is a much larger change than the defect, and it re-introduces constraint 3's
  problem through the back door: the expectation goes stale with the line.
- **(c) No arm; the rule alone.** Cost: criterion 3 then has to be met by a recorded decline with its
  reason, and the reason would have to be better than the two this class has already defeated.

### q3 — The two copied wrong numbers in test comments

- **(a) Fix them with the rest, and state the propagation as the finding. ← recommended.** They are
  the same sixteen numbers wearing a second site, and §2.5 is the evidence that a wrong citation
  spreads by copying. One grep per number, which step 1 is doing anyway.
- **(b) Leave `__tests__/` alone as a population.** Cost: it is a third of the citations and
  criterion 2 would be false.

### q4 — `pressFeedback.test.ts`:75, the one asserted line number

- **(a) Leave it, and name it in the arm's exemption with the reason. ← recommended.** It is the only
  line number in the repo that cannot be wrong. The arm must know why, or the next session reads the
  exemption as an oversight.
- **(b) Change it to a content match for consistency.** Cost: it would convert the one self-correcting
  mechanism into one more thing to maintain, to make a rule look tidier.

### q5 — `bd5e609`'s deferred off-by-one

- **(a) Fix it and rewrite the test's parenthetical to say it is done. ← recommended.** `domain.md`'s
  `EntryStatusInput`:30 → :29, or the number dropped under q1 (a)'s rule, which is the better repair
  since the identifier names the thing. **The parenthetical must change in the same edit**, or the
  test keeps deferring a thing that has happened — `CLAUDE.md`'s *"when you change how something
  works, the comments that describe it are part of the change"*.
- **(b) Leave it; it is `kindDeclaration`'s to own.** Cost: it is 25 days old, this plan is the
  documentation pass that comment is waiting for, and declining would make this the second plan to
  walk past it.

### q6 — One Standing-lessons entry, and what is it about?

- **(a) About the class: a citation that resolves is not a citation that is right, and the predictor
  is whether the target is edited in place. ← recommended.** Carries §2.4 (the detectable form catches
  none of them) and §2.3's cut as the paragraph on the instrument, the shape `prd/98` q6 (a) set.
- **(b) About the propagation — a wrong number spreads by being copied.** Cost: it is one paragraph
  of (a), not a second entry.
- **(c) Both.** Cost: the register grows by two for one sitting.

### q7 — Check letter?

**None, under every answer to every question.** The subject is comments and documents; constraint 4
bars a document-subject check as a class; nothing in scope has a user-visible surface and criterion 5
forbids one appearing. **`CK` is returned untouched and stays next** — not claimed conditionally,
because unlike rounds fifty-six, fifty-eight, fifty-nine and sixty there is no answer anywhere in §7
that could produce a check.

**Re-read in the working tree twice, before and after §2.8's concurrent landing, and `CK` was free
both times.** `build_plan.md`'s letter line (:189) says `CK` is next; `CHECKS.md` held 41 `- [ ]` and
55 `- [x]` on the first read, and plan 97 step 6 has added `CJ`'s body since, which moves the ticked
and open counts and not the letter. **The second read is the load-bearing one** — `git status` was
clean when this sitting began at `62ab338` and a session committed twice underneath it.

---

## 8. Implementation plan

**Step 0 — q1, asked alone.** All four options including (d), with (d)'s real argument stated rather
than softened. No code, no files.

**Step 1 — finish the sweep (criterion 2).** The 31 test-file citations of §2.5, opened and read one
by one, and every wrong number grepped across the tree for copies (edge case 7). **Output is a
measurement written into `build_plan.md`'s plan 100 heading, not a repair** — and if it finds the
test files are clean, the step says so, that being the more useful result. No check.

**Step 2 — the repairs.** The 16 plus whatever step 1 adds, each one fixed by reading the code it
describes (constraint 2) and each one either re-pointed or reduced to a name. **Ends with every
touched citation opened again and read back by a person** — `prd/98` §8 step 1's gate, which is now
twice-earned. No check (constraint 4). No executable line moves (criterion 5).

**Step 3 — the rule, under q1.** One sentence, in one file, with the append-only carve-out stated
rather than implied (edge case 3). Ends by reading it back against the five correct append-only
citations and the two wrong migration-to-source ones — the cases it has to be right about in both
directions.

**Step 4 — the arm, under q2.** One arm in `__tests__/specsPointers.test.ts` (constraint 5), its
four exemptions enumerated, floor-shaped, anchored so a quotation of the rule cannot satisfy it (plan
95's sentinel), and **proved by mutation with every mutation and every survivor recorded.** Under
q2 (c) this step does not arise and its decline goes into step 6's entry. Ends with `npx jest`.

**Step 5 — q5's off-by-one.** One number and one parenthetical, in the same edit. Only if q5 (a).

**Step 6 — the Standing-lessons entry (q6) and the bookkeeping.** Compress plan 100 to its heading,
return the letter line unmoved, and update the State-of-play block and "One PRD per sitting" in the
same commit (the 2026-12-15 rule).

---

## 9. What this PRD does not know

- **Whether any of the twenty correct citations was ever wrong.** `git` could answer it per citation
  — blame the citing line, blame the cited line, compare — but at twenty citations that is a sitting
  of its own, and nobody has spent it. **So "20 correct" is a statement about today and not about the
  form's reliability**, which edge case 2 is the honest reading of.
- **Whether a reader has ever actually been misled by one.** The same limit `prd/98` recorded: the
  cost is argued from the citation's role, not from an incident. There is one reader.
- **Whether `prd/` and `build_plan.md` hold the same defect at the same rate.** They are excluded by
  choice (§4) and they are the largest text in the repo. If the rate there matches, the absolute
  count is several times sixteen — and it would still be out of scope, because those files record
  what was believed when written.
- **Whether the `Identifier`:NNN form has instances the separate sweep missed.** It needs the file
  from context, so it cannot be resolved mechanically; two were found by eye.
- **What the rule costs a future comment that genuinely needs a line.** `20261211000000`:31 is the
  case that argues it does, and the append-only carve-out is the answer — but a session wanting to
  cite one exact line of a 900-line screen has no form left, and this PRD does not know whether that
  case arises.
