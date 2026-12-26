# prd/98 — The mapping the code stopped following

**Plan 98. Round sixty's pick, chosen by the user 2026-12-26** from four candidates the round
measured: this one (fresh), the comment convention's missing check (fresh), the absent linter
(fresh), and the carried pool — Phase 13's finding 1, `LibraryScreen`'s two render branches, and
`build_plan.md`'s 49 plan sections.

> ## AWAITING SIGN-OFF, written 2026-12-26
>
> **Seven questions. q1 is a step-0 gate and is asked ALONE**, all four options, **and (d) —
> declining and closing this plan — is live.** **Recommendation is (a).**
>
> **`CK` CLAIMED CONDITIONALLY** (q7): spent under q5 (b) alone, returned under every other answer to
> every other question. Read in the working tree twice before the claim and `CK` was free both times.
>
> ⚠️ **THIS PRD CORRECTS ITS OWN ROUND'S PITCH, AND THE CORRECTION IS IN §2.4 — the fifth round
> running.** The candidate was put to the user as *"`SPECS.md` §2's false mapping"* **plus** a second
> false sentence at `SPECS.md`:84, the One Piece parenthetical. **There is no second false sentence.**
> Plan 42 step 3's own header says *"ONE entry today"* and *"behaviour is unchanged by the swap"*, so
> :84 is **true** and merely pre-staged to go false at plan 42 step 5. The pitch was wrong in the
> direction that made the finding look bigger, and the finding is one false sentence, not two.
>
> ⚠️ **AND THE ROUND'S OTHER THREE INSTRUMENTS ALL OVER-COUNTED, WHICH IS WHY §2 NAMES THIS ONE'S.**
> See §2.5. The instrument behind this PRD is `git`, and it is the only one of the four that held.

---

## 1. The problem

**`SPECS.md`:189 states a MAL→app status mapping that the import deliberately stopped following, and
nothing in the repo can tell.**

The bullet reads:

> Map MAL `list_status.status` → app status:
> `completed → watched entry`, `watching → CURRENTLY_WATCHING`, `dropped → DROPPED`,
> `plan_to_watch → PLAN`, `on_hold → CURRENTLY_WATCHING`.

**`completed → watched entry` is false for an arc-tracked entry.** Plan 42 step 4 (`554d342`,
2026-12-24) added `importedWatchState` (`src/domain/importStatus.ts`:54):

```ts
return imported?.kind === 'COMPLETED' && isTickableOnAdd(entry) ? 'WATCHED' : 'UNWATCHED';
```

So an imported One Piece that MAL calls `completed` lands **UNWATCHED**. That is not an oversight —
it is the signed-off answer to `prd/28` q5, and its cost was accepted in terms: *"someone who
finished Bleach years ago imports it unwatched and ticks its arcs by hand once."* The alternative
was worse: without the guard the entry lands `WATCHED` over twelve unticked arcs, and the first arc
tap recomputes the entry from the resulting key set and sends the series **backwards**.

**So the code is right and the document is wrong**, which is the direction that matters: a reader of
`SPECS.md` §2 — the file `CLAUDE.md` points at for *"what the app is"* — is told a rule the app does
not implement, about a user-visible behaviour the user will meet on their own library.

**This is the second occurrence of a class that already bit once and was fixed with no mechanism.**
On 2026-12-13, commit `a289fa6` landed under the title **"SPECS.md had fallen behind three plans,
and no test could tell"** — plans 81, 82 and 84 had each landed without touching it. That sitting
corrected the text. **It built nothing that would tell next time**, and its own title is the
statement of the gap. Twelve days later the same thing happened again.

---

## 2. The measurement — all of it 2026-12-26, with the instrument named

### 2.1 The instrument, and why it is trusted here

**`git`, not a regex over prose.** `SPECS.md`'s last commit, then every commit since it that touched
a behaviour path:

```
git log -1 --format=%H -- SPECS.md                       -> 4769da1 (plan 86, 2026-12-20)
git log --format='%h|%ad|%s' --date=short 4769da1..HEAD -- src/ app/ supabase/
```

**It returns exactly three commits**, and that is an exhaustive list rather than a sample. §2.5 is
why this sentence is here at all.

### 2.2 The three commits, each adjudicated

| Commit | Date | What it changed | Does `SPECS.md` owe it a line? |
|---|---|---|---|
| `554d342` | 2026-12-24 | Plan 42 step 4 — `importedWatchState` in `src/domain/importStatus.ts`, `ImportRepository.ts` | **YES, and worse than owing one: §2's existing sentence is now FALSE.** |
| `b5132e0` | 2026-12-24 | Plan 42 step 3 — `src/domain/arcs.ts`, `ONE_PIECE_MAL_ID` comparison → `ARC_REGISTRY` map | **No.** §2.4. |
| `f66683f` | 2026-12-20 | Plan 73 — ARIA state attributes on controls in `app/(tabs)/index.tsx` and `recommend.tsx` | **Probably not** — `SPECS.md` specs no accessibility anywhere. **q5.** |

### 2.3 How far the undocumented rule actually reaches

`isTickableOnAdd` (`src/domain/addChoice.ts`:25) is **one predicate with five call sites across four
user-facing paths**, and plan 42 step 4's comment calls it *"four paths, one rule"*:

| Path | Site |
|---|---|
| The Add dialog's entry picker | `src/domain/addChoice.ts`:155 |
| The Add write itself | `src/domain/addChoice.ts`:198 |
| The Detail / reconcile row's tick | `src/components/EntryRow.tsx`:103 |
| "Mark all watched" | `app/onboarding/new-shows.tsx`:169 and :366 |
| **The import** (plan 42 step 4) | `src/domain/importStatus.ts`:54 |

⚠️ **`SPECS.md` states this rule ZERO times.** `grep -cin 'tick' SPECS.md` returns **7**, and **all
seven are §7's taste-profile model-call accounting** (*"a like, a drop, a finishing tick …"*) — none
is about which entries may be ticked at all. §5 (Edit status) does not carry it either. **So the
document does not merely have one false sentence; it has never described the rule that sentence is
now wrong about.**

### 2.4 The second false sentence the round claimed, and does not have

`SPECS.md`:84 reads *"`watched_arc_keys: jsonb` — per-arc watched state for the one entry that has
arcs (One Piece); see `src/domain/arcs.ts`."* The round pitched this as **also** falsified by plan 42
step 3, which replaced a `malId === ONE_PIECE_MAL_ID` comparison with a registry map.

**It is not falsified.** That step's own header says **"ONE entry today"** and **"Behaviour is
unchanged by the swap: the same array reference comes back for id 21, and undefined for every other
id."** The registry generalised the *mechanism*; the *data* is still one show. **:84 is true.**

What is true about it is weaker and should be stated as the weaker thing: **it goes false the day
plan 42 step 5 lands**, that plan's remaining steps 5-7 being one show each — HxH, Naruto, Bleach.
That is **q4**, and it is a question about pre-emption, not a defect.

### 2.5 Why §2.1 names its instrument — three of this sitting's four were wrong

The round swept four directions. **The three that did not become this PRD each returned a figure
that collapsed under hand-verification, every one of them in the direction that made the finding
look bigger:**

| Sweep | First figure | After verification | What was wrong with the instrument |
|---|---|---|---|
| Missing hook dependencies | **52** of 66 sites | → 15 → **1**, and that one is safe by derivation | It did not strip comments, in a repo that is ~31% comments, and it counted `setX` setters and body-locals |
| Comment coverage, v1 | **82** undocumented | — | It walked upward over *contiguous* comment lines, so a file header separated from its function by `import`s read as absent |
| Comment coverage, v2/v3 | 66 → **39** (9.4%) | soft; the two largest entries are false | It measures **adjacency**, which is a proxy for coverage — `RecommendScreen`'s header is 4 lines above it, past one helper |

**This is `build_plan.md`'s plan-95-step-4 lesson met for the third and fourth time**, and the
reason it is in a PRD rather than only in a commit message is that the three wrong sweeps and the one
right one ran in the same hour, by the same hand, against the same tree. **The difference was not
care. It was that `git` answers the question exactly and a regex over prose answers a near-by
question approximately.** A drift between a document and the code is a question `git` can answer, and
that is the whole reason this candidate is the one that is trustworthy.

---

## 3. Success criteria

1. **`SPECS.md` §2 no longer states anything the import does not do.** The specific sentence at :189
   is true of every entry, arc-tracked included, on the day the step lands.
2. **A reader looking for "can this entry be ticked?" finds the answer in one named place**, and that
   place names `isTickableOnAdd` as the single predicate — because the defect is not only a false
   sentence but a rule with four paths and no description (§2.3).
3. **No behaviour changes.** Not one line under `src/`, `app/` or `supabase/` moves — see §4's
   explicit Out and §6's edge case 1 for why the opposite repair is refused.
4. **Whatever q3 decides about a mechanism is either built or recorded as declined with its reason**,
   rather than left as the precedent left it. `a289fa6` corrected the text and named the gap in its
   own title; this plan does not get to do the same thing twice.
5. **No figure in `SPECS.md` or `build_plan.md` is written without its date**, per plan 91.

---

## 4. Scope

**In:**

- `SPECS.md` §2's mapping bullet, and wherever q1 puts the arc-tick rule.
- Whatever q3 decides about detecting the next drift, in the test file q2 names.
- One `build_plan.md` Standing-lessons entry (q6).
- `SPECS.md`:84's One Piece parenthetical, under q4 — and only under q4.

**Out, explicitly:**

- ⚠️ **Changing the code to match the document.** This is the always-available reading of a drift and
  it is wrong here: the guard was signed off as `prd/28` q5, and removing it reintroduces the exact
  defect plan 42 step 4 was built for — an imported-complete One Piece landing `WATCHED` over twelve
  unticked arcs, then going backwards on the first arc tap. **Not offered as a q1 option**, because
  offering it would imply it is live.
- **Plan 42's steps 5-7.** Those add three shows to `ARC_REGISTRY`; they wait on check `AP` by
  `prd/28`'s own gate and are not unblocked by anything here.
- **The three swept directions of §2.5.** The absent linter and the comment-convention check are
  candidates the user did not pick; they are recorded in `build_plan.md`'s register, measured, so a
  later round inherits the measurement and not the sweep.
- **A rewrite of §2.** One bullet is false and one rule is missing. The other six bullets of that
  section are not re-read as part of this, and §§1, 3-9 are not touched.
- **Any other `SPECS.md` section.** §2.1's instrument says exactly three commits are in question and
  two of them resolve elsewhere.

---

## 5. Constraints

1. **`SPECS.md` is `CLAUDE.md`'s named answer for "what the app is"**, read on demand by a session
   that may read nothing else about behaviour. A false sentence there is read as the spec.
2. **A new rule about `CLAUDE.md`, `SPECS.md`, `build_plan.md` or `CHECKS.md` goes in
   `__tests__/specsPointers.test.ts`** (plan 95, and `CLAUDE.md`'s Conventions name it). This
   document is in that family, so **no new test file is needed** — which is q2's constraint, not its
   answer.
3. **A check whose subject is a document is not written at all** (2026-11-27, as a class). The
   subject here is a document, so the default is **no letter** — q7.
4. **Nothing in this repo can check a claim a document makes about itself**, which is the standing
   reason a figure carries its date. It is also exactly why the precedent's one-off correction did
   not hold.
5. **`SPECS.md` holds no narrative and a new decision replaces old wording outright** (`CLAUDE.md`).
   So the false sentence is **corrected, not annotated** — no struck-through clause, no "this used to
   say" beside it. The history is the commit.
6. **Two sessions work this repo.** `build_plan.md` and `CHECKS.md` are shared; re-read before
   writing and again before committing.

---

## 6. Edge cases

1. **The repair that looks symmetrical and is not.** A drift has two sides, and only one of them is
   ever the right one. Here the code was signed off and the document was not re-read; §4 refuses the
   other direction by name. **A future drift may genuinely be the code's fault**, so a mechanism
   under q3 must not assert "the document is wrong" — it can only assert that the two disagree.
2. **A test that pins today's sentence.** The obvious arm — assert `SPECS.md`:189 contains the
   corrected wording — is a **pin**, and `build_plan.md`'s standing lesson is floors, never pins.
   It would also go red the next time someone improves the prose, which is the behaviour that
   teaches a session to delete an arm.
3. **The rule's name is the only stable thing about it.** `isTickableOnAdd` has survived four paths
   and two plans. A `SPECS.md` sentence that names the *predicate* stays true as paths are added; one
   that lists today's four paths goes stale at the fifth — which already happened once, the comment in
   `importStatus.ts` saying *"four paths"* on the day it became the fifth site.
4. **q4 is a bet either way.** Generalising :84 before plan 42 step 5 lands makes the document
   describe a registry with one row in it; leaving it makes the document go false on a day nobody is
   looking at this file. Neither is free and the PRD does not know which is cheaper.
5. **`grep -cin 'tick'` returning 7 is not evidence of absence on its own.** The rule could be
   described without that word. It is not — §5 and §2's other bullets were read — but a session
   repairing this should read the sections rather than trust the count, which is §2.5's whole lesson
   turned on this PRD's own figure.
6. **A concurrent session.** Plan 42's steps 5-7 are in this file's blast radius if another session
   ever unblocks them, and plan 97's steps 2-6 touch none of this.

---

## 7. Open questions

### q1 — ASKED ALONE, as a step-0 gate. What gets written, and where?

**The gate, because it decides whether there is a plan at all and what every later step does.**
§2.3 is the reason the narrow repair may not be enough: the false sentence is wrong *about a rule the
document has never described*, so fixing only the sentence leaves a reader correctly informed about
`completed` and still unable to find out what an arc-tracked entry is.

- **(a) Correct §2's mapping bullet AND state the arc-tick rule once in §2, naming `isTickableOnAdd`
  as the single predicate. ← recommended.** One edit, in the section that owns the import, and
  criterion 2 is met. Cost: it puts a rule that governs four paths inside the *import* section, where
  three of those four paths do not live — so a reader arriving from the Add dialog does not find it.
- **(b) Correct §2's bullet only, to the minimum true sentence.** Smallest possible change, and
  defensible on `SPECS.md`'s own no-narrative rule. Cost: criterion 2 is dropped, and the rule with
  five call sites stays undescribed — the condition that let the false sentence survive 12 days
  without anyone noticing it was false.
- **(c) Correct §2 and give the arc-tick rule its own home in the status-derivation table**, which is
  where "what decides a watch state" already lives. Cost: that table is about *series* status from
  *entry* states, and this is a rule about which entries may be marked at all — a different question
  in the same neighbourhood, and `GLOSSARY.md`'s vocabulary does not currently distinguish them.
- **(d) Decline, and close this plan.** Live, and the argument is real: `SPECS.md` has exactly one
  reader, who signed off the guard that made the sentence false and therefore knows the behaviour.
  Cost: the next session is not that reader, the document is `CLAUDE.md`'s named answer for what the
  app is, and this is the second occurrence in twelve days.

### q2 — Does a test hold the corrected sentence, and in what shape?

Constraint 2 says the file is `__tests__/specsPointers.test.ts`. Edge case 2 says the obvious arm is
a pin.

- **(a) One arm asserting that §2's mapping bullet and `importStatus.ts` name the same predicate —
  i.e. that `isTickableOnAdd` appears in both. ← recommended.** Floor-shaped: it cannot be satisfied
  by prose and it does not pin wording. Mutation bar — delete the predicate's name from either side
  and the arm must go red. Cost: it holds the *link*, not the truth; a wrong sentence that happens to
  name the predicate still passes.
- **(b) No arm — the sentence is corrected and not re-verified.** `CLAUDE.md`'s rule for a
  documentation fact no test can hold. Cost: this one **can** be held, at least in the (a) sense, so
  this is choosing not to — and choosing it twice, after the precedent.
- **(c) An arm that asserts the mapping bullet lists all five MAL statuses.** Mechanical and
  genuinely floor-shaped. Cost: it is about completeness, which was never the defect; the bullet
  listed all five on the day it became false.

### q3 — Does the drift itself get a mechanism, or only this instance a fix?

**The question the precedent did not ask.** §2.1's instrument is two `git` commands and is exact.

- **(a) No mechanism; fix this instance and record the instrument in the Standing-lessons entry so the
  next sweep is two commands rather than a guess. ← recommended.** Honest about what can be
  automated here: *whether* a behaviour commit owes `SPECS.md` a line is a judgment, and §2.2's table
  shows two of three resolving "no". A test that flagged every behaviour commit would cry wolf twice
  per three. Cost: it is a note, and a note is what failed last time.
- **(b) A test arm that fails when `src/domain/` is newer than `SPECS.md` by more than N commits.**
  Mechanical and genuinely preventive. Cost: it is a **pin on the tree's shape**, goes red for
  commits that owe nothing (two of the three here), and the repo's own lesson is that an arm which
  fires on correct states gets deleted.
- **(c) A `hooks/` pre-commit reminder when a commit touches `src/domain/` without `SPECS.md`.**
  Cheaper than a test and advisory rather than blocking. Cost: a new mechanism class in a repo that
  has exactly one hook doing two things, and advisory output is the thing a session learns to ignore.

### q4 — `SPECS.md`:84's One Piece parenthetical — pre-empt, or leave?

§2.4: it is **true today** and goes false at plan 42 step 5.

- **(a) Leave it, and say nothing. ← recommended.** It is true, and plan 42 step 5 is a step that
  edits arc data — the natural place to correct it is the step that falsifies it. Cost: that step is
  blocked on check `AP` and may be months away, and its sitting has to remember.
- **(b) Generalise it now** to "the entries that have arcs — One Piece today, see `ARC_REGISTRY`".
  Cost: the document then describes a registry with one row, which reads as vaguer than the truth.
- **(c) Leave the sentence and add the obligation to plan 42 step 5's own line in `build_plan.md`.**
  Cost: a third place that has to be kept in step, which is the duplication the sixth standing lesson
  is about.

### q5 — Plan 73's ARIA state attributes: does `SPECS.md` owe them a line?

§2.2's third row, the only one this PRD left open. `SPECS.md` specs no accessibility anywhere today.

- **(a) No — accessibility is not in `SPECS.md`'s scope, and this plan says so in the Standing-lessons
  entry so the question is not re-asked. ← recommended.** Cost: the nine feature specs then
  permanently omit a user-facing dimension, by a decision made in passing here.
- **(b) Yes — one line, because the controls' announced state is user-facing behaviour.** Cost: it
  opens accessibility as a `SPECS.md` concern with one line of it written, which is worse than none.
- ⚠️ **(c) Yes, and verify it on a device.** **This is the only answer in this PRD that spends `CK`**,
  and it is not recommended: `build_plan.md`'s standing constraints record that **no device here can
  install TalkBack**, so the announced state cannot be verified as announced. (b) without the check
  is the honest version of this.

### q6 — One Standing-lessons entry, and what is it about?

- **(a) One entry about the drift class, naming §2.1's two-command instrument and the precedent.
  ← recommended.** It is the thirteenth unswept surface and the second occurrence, which is what
  makes it a lesson rather than a fix.
- **(b) One entry about §2.5 — three instruments wrong in one sitting, and why `git` held.** Cost:
  plan 95 step 4 already has this lesson; a second entry restates rather than extends it. **Better
  folded into (a) as the paragraph on the instrument.**
- **(c) Both, as two entries.** Cost: the register grows by two for one sitting's work.

### q7 — Check letter?

**`CK` under q5 (c) alone; none under every other answer to every other question.** The subject is a
document, constraint 3 bars a document-subject check as a class, and nothing else in scope has a
user-visible surface. **Claimed conditionally**, exactly as rounds fifty-six, fifty-eight and
fifty-nine claimed theirs — and like fifty-six's and fifty-eight's this is expected to resolve to
**none**, since q5 (c) is recommended against on the TalkBack constraint.

Re-read in the working tree twice before this claim and `CK` was free both times; `git status` held
only this PRD and `git log` showed no commit this sitting did not make.

---

## 8. Implementation plan

**Step 0 — q1, asked alone.** All four options including (d). No code, no files.

**Step 1 — the correction.** `SPECS.md` §2's mapping bullet made true, plus whatever q1 adds, in one
edit. Corrected rather than annotated (constraint 5). **Ends with the sentence read back against
`importStatus.ts`:54 by a person, not by a regex** — §2.5. No check (constraint 3).

**Step 2 — the arm, under q2.** One arm in `__tests__/specsPointers.test.ts` (constraint 2), proved
by mutation, non-vacuity anchored rather than satisfiable by a JSDoc (plan 95's sentinel). Ends with
`npx jest`.

**Step 3 — q3's mechanism, or its recorded decline.** Under (a) this is not a step and the reason
goes into step 5's entry; under (b) or (c) it is one, and it ends with the gate that answer implies.

**Step 4 — q4, only if (b) or (c).** One sentence, or one line on plan 42 step 5.

**Step 5 — the Standing-lessons entry (q6) and the bookkeeping.** Compress plan 98 to its heading,
advance or return the letter line, and update the State-of-play block and "One PRD per sitting" in
the same commit (the 2026-12-15 rule).

---

## 9. What this PRD does not know

- **Whether `SPECS.md` has other false sentences older than plan 86.** §2.1's instrument bounds the
  question at the document's last commit and says nothing before it. **The previous sweep
  (`a289fa6`) was bounded the same way**, so a drift that predates *both* is invisible to both — and
  nobody has ever read §§1-9 against the code end to end.
- **Whether a reader has ever actually been misled by :189.** The cost is argued from the document's
  role, not from an incident. There is one reader and they signed the change that falsified it.
- **How much of §2.3's rule belongs in `GLOSSARY.md` rather than `SPECS.md`.** "Tickable" is
  vocabulary this repo uses in code comments and in no document; q1 (c) brushes this and does not
  settle it.
- **Whether plan 42's steps 5-7 will ever land**, which decides whether q4 (a)'s bet pays.
