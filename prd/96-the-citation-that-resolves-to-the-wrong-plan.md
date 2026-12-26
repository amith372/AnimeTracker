# prd/96 — The citation that resolves to the wrong plan

**Plan 96. Round fifty-eight's pick, chosen by the user 2026-12-26** from three candidates the round
measured: this one, `build_plan.md`'s 48 plan sections at 68.1% of the file, and Phase 13's finding 1
carried in the pool.

> ## ✅ SIGNED OFF 2026-12-26, the day it was written — **q1 (a), and every other question as recommended**
>
> **q1 was put to the user alone as a step-0 gate, all four options, and answered (a): `CLAUDE.md`.**
> **(d), declining, was live and not taken.** Then **q2 (a)** one arm in `__tests__/specsPointers.test.ts`;
> **q3 (a)** no backfill of the 33 silent PRDs; **q4 (a)** the rule and not the 29-row list; **q5 (a)** no
> fourth term pair in `docs/agents/domain.md`; **q6 (a)** one `## Standing lessons` entry; **q7** accepted,
> so **no letter — `CJ` stays free.**
>
> **STEPS 1, 4 AND 5 BUILT THE SAME DAY. STEP 2 — the arm — IS THE ONLY THING LEFT AND IT IS CODE**, held
> over at the user's instruction that this sitting build no code step. Step 3 does not arise under q3 (a).
>
> **Step 1 landed in `CLAUDE.md`'s "What to build next, and where the plan lives"**, immediately above the
> deleted-citation paragraph that uses the notation most heavily — `42,145 → 43,434` bytes, +1,289
> (`git cat-file -s`, 2026-12-26). It states all three sequences, names the convergence at `prd/80` so
> edge case 4 does not fire, gives the route (title against the headings) and says why arm 4 is blind to
> this. **Phrased as "29 of 56 name a different real plan" with its date**, not as an absolute, per
> constraint 2 and edge case 3.
>
> ⚠️ **ONE FIGURE IN THIS PRD IS CORRECTED BY BUILDING IT, AND IT IS LEFT STANDING ABOVE.** §5 priced the
> edit against *"`CLAUDE.md` is already 42,145 bytes"* and called for *"sentences, not a section"*; the
> sentences came to **1,289 bytes, a 3.1% increase**, which is within the constraint but is a paragraph
> rather than the "two or three sentences" q1 (a) proposed. **Named rather than quietly reconciled**, which
> is this plan's own subject applied to its own prose.
>
> **Step 4's entry is the TWELFTH unswept surface**, and its sharper half is not the notation but the
> round's falsified pitch: *a confidently wrong rule is worse than no rule*, produced in the act of
> reporting the problem. **It is distinguished from the eleventh in the entry itself** — the eleventh is a
> rule whose scope stopped at a file extension, this one is a notation that had no rule at all.
>
> **Step 5 recorded the unpicked candidate in "What is still owed"** with its figures and their date, so
> round fifty-nine inherits a measurement rather than a sweep, and rewrote the file's "Continue means"
> heading **in place** — the one place that names what to build — to point at step 2.
>
> **Gates: `npx jest` 2,054 in 124 suites, `npx tsc --noEmit` clean, all files LF measured in bytes.**
> Criterion 5 held as a floor and not a pin: no arm deleted, no assertion weakened, and step 2 will only
> add. Nothing pushed. Seven questions, **q1 asked alone as a step-0 gate**,
**(d) declining is live** — nothing is red, nothing is broken for a user, and every citation in the tree
resolves to *something*. **NO CHECK LETTER under any answer** (q7), so `CJ` stays free.

⚠️ **THE ROUND'S OWN PITCH WAS FALSIFIED BY MEASURING IT, AND THAT IS THE FIRST FINDING.** The candidate
was put to the user as *"`prd/N` is a round number, not a plan number"*. It is not. **Of the 23 PRD files
that state their round in their opening, ZERO have a filename number equal to that round** (measured
2026-12-26, first 1,500 bytes of each file): `prd/43` is round twenty-eight, `prd/52` is round
thirty-five, `prd/65` is round forty-six, `prd/95` is round fifty-seven. So the PRD file number is a
**third sequence**, matching neither the round that produced it nor — before `prd/80` — the plan it
specifies. The correction is recorded here rather than above itself, and **the pitch was wrong in the
direction that made the problem look smaller**: two sequences a reader could learn, where there are three.

---

## 1. The problem

**A `prd/N` citation does not say which plan it is about, and for 29 of the 56 PRD files on disk the
number names a real but *different* plan.** The reader who follows `prd/47` from a source comment to
`# Plan 47` in `build_plan.md` lands on a heading that exists, carries a real title, has a date and a
state, and is a different piece of work. **There is no error state at all.**

The worst pair mis-resolves in both directions:

| Cited | Is actually | But `# Plan N` exists and is |
|---|---|---|
| `prd/47` | plan 61 | *The icon that covers its own background* — which is **`prd/33`**'s plan |
| `prd/61` | plan 75 | *The cache anyone can write* — which is **`prd/47`**'s plan |

**Nothing in the four documents every session is pointed at states which sequence `N` belongs to.** A
grep of `CLAUDE.md`, `GLOSSARY.md`, `build_plan.md`, `CHECKS.md` and `docs/agents/` for *"round
number"*, *"PRD number"* and *"plan number"* returns **six hits, none of which states the mapping**: two
are about *claiming* a plan number under concurrency (`build_plan.md`:468, :648), one is a figure being
called "a round number" in the arithmetic sense (:2619), and two are in `CHECKS.md` — **:230** (*"PRDs
cite them by plan number"*, about check letters) and **:256**, which records a bite of the adjacent
confusion in terms: *"`… <sha>:plan 38`, which is a plan number sitting where a filename belongs and
resolves to nothing."*

**`CLAUDE.md` writes `prd/N` throughout and never says what `N` is.** The whole paragraph on how a
deleted citation resolves — *"A `prd/N` citation whose file is gone resolves TWO ways"*, the citation
key, the ban on renumbering by substitution, *"18 PRDs have been deleted, two are cited nowhere, so 16
need a route"* — is written in a notation it does not define. The rule it teaches is **how to reach the
file**; the thing a reader actually wants is **which plan this was**, and the obvious route to that is
the number, which is wrong 29 times out of 56.

⚠️ **The repo has already brushed this inside the test that guards citations.** Arm 4 of
`__tests__/specsPointers.test.ts` (*"source comments cite PRDs a reader can still reach"*) carries, in
its own header, a note that one site *"cites 'plan 14' by plan number and the only `prd/14` in the file
is inside `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md`"* — a case of the two sequences
being read as one, written down as a measurement footnote and never generalised.

**Why no test can see it.** Arm 4 asks whether a cited `prd/N` *resolves* — file on disk, or a pointer
beside it, or a citation-key row. All three mechanisms are about **reachability**. A number that reaches
the wrong plan is reachable. The dangling pointer is the visible failure and the repo has three
mechanisms for it; this is the invisible one and has none.

## 2. The measurement — all of it 2026-12-26, with the instrument named

**Figures here are not re-derivable by inspection and the instrument matters** (plan 90's 50-vs-52
lesson, met twice in plan 95). Each figure below names how it was got.

**(a) The three sequences.**

- **Round vs. file number:** of the **23** PRDs stating a round in their first 1,500 bytes, **0** have a
  filename number equal to it.
- **Plan vs. file number**, by matching each PRD's H1 title against `build_plan.md`'s `# Plan N —`
  headings and its `- **Plan N — … ·` finished-list entries, exact then single-substring: **32 diverge,
  13 align, 11 the instrument could not resolve** (title wording drifted between the PRD and the plan).
  **All 13 that align are `prd/80` or later.** Of the 11 unresolved, **5 are confirmed divergent by their
  own opening text** — `prd/16` is plan 32, `prd/18` is plan 34, `prd/31` is plan 58, `prd/37` is plan
  51, `prd/52` is plan 66 — so **32 is a floor and not a pin**.
- **So the file and plan numbers converged at `prd/80`/plan 80**, and the round number never aligned with
  either. **A session that reads the five most recent PRDs learns the wrong rule**, because for all of
  them the number happens to be right.

**(b) The collisions — the figure that makes this worth a plan.** **29 of 56** PRD files have a number
that also names a real plan which is not theirs. Derived from the same title match, intersected with the
set of plan numbers appearing anywhere in `build_plan.md` as a heading or a finished-list entry. The 29:
`prd/9, 19, 20, 26, 27, 28, 32, 33, 35, 36, 38, 39, 40, 41, 42, 43, 45, 46, 47, 49, 50, 51, 58, 60, 61,
62, 63, 64, 65`.

**(c) The surface.** `prd/N` as a literal string, counted over `.ts`, `.tsx`, `.md` and `.sql`, excluding
`node_modules`, `.git`, `android` and `ios`:

| Where | Citations | Files |
|---|---|---|
| `.ts` / `.tsx` | **814** | 200 |
| `build_plan.md` | 463 | 1 |
| `prd/*.md` | 416 | 48 |
| other `.md` | 161 | 19 |
| `.sql` | 34 | 16 |
| **total** | **1,888** | **284** |

⚠️ **This is NOT comparable to arm 4's 600, and the difference is the instrument, not drift.** Arm 4
counts citations *inside comment prose* in `.ts`/`.tsx` only, skips `supabase/migrations`, and excludes
`<sha>:prd/N-` pointer strings by a deliberate lookbehind. The table above is the raw string over four
extensions. **Neither figure corrects the other.** Plan 95 step 4 almost rewrote five correct figures on
exactly this mistake; the rule it produced applies here first.

**(d) 77 distinct `prd/N` numbers are cited somewhere in the tree against 56 files on disk**, and 21 of
the cited numbers have no file: `prd/1, 2, 3, 4, 11, 14, 21, 22, 25, 29, 30, 34, 44, 48, 53, 54, 55, 56,
57, 59, 87`. Those are the ones the existing pointer rules are for and **this plan does not touch them.**

## 3. Success criteria

1. **A session reading `CLAUDE.md` alone can tell what `N` in `prd/N` is, and knows not to read it as a
   plan number.** The file every session gets is the one that must carry it — the argument guardrail #1
   and the "Committing" section already rest on.
2. **The statement names all three sequences**, not two. The round's own falsified pitch is the proof
   that naming two is worse than naming none: it is confidently wrong.
3. **It says what the right route is**, not only what the wrong one is. A reader with `prd/47` and a
   question about its plan needs somewhere to go.
4. **Nothing is renumbered.** `CLAUDE.md` bans repairing a citation by substitution, and doing it across
   the tree broke thirteen pointers on 2026-11-25. 1,888 citations is the blast radius.
5. **No arm is deleted and no assertion weakened.** `npx jest` stays at or above its count on the day
   (**a floor, never a pin on today's tree**) and `npx tsc --noEmit` stays clean.
6. **No figure in this PRD is written into the tree without its date and its instrument.**

## 4. Scope

**In:**

- One statement of the three sequences, in the home q1 picks.
- Whatever q2 decides about a test arm.
- Whatever q3 decides about backfilling a plan declaration into the PRD files that lack one.
- One `## Standing lessons` entry if q6 says so.

**Explicitly out:**

- **Renumbering any PRD file, or any citation to one.** Criterion 4. Not available under any answer.
- **Deleting any PRD.** Round fifty-eight's sweep produced a 24-row list of "PRDs whose plan is finished,
  so they should be deleted per `CLAUDE.md`" **by assuming the number was the plan number, and the list
  was wrong.** That is the bug this plan is about, demonstrated by this plan's own sweep. Deleting a PRD
  is the user's call (plan 90's precedent, and the held-back list is now three after plan 94 step 6).
- **The 21 cited-but-missing numbers.** Covered by the citation key and the inline-pointer rule, which
  plan 90 measured and this plan does not reopen.
- **`build_plan.md`'s 48 plan sections at 453,225 bytes / 68.1% of the file**, and the ≥16 of them with
  nothing left to build (≥120,317 bytes, measured 2026-12-26) — round fifty-eight's second candidate, not
  picked. **Recorded in "What is still owed" by step 5 so round fifty-nine need not sweep for it.** Its
  claim to re-test is that the count has moved, and its real cost is that plan 89 q2 (b) made each heading
  the sole authority for its plan's state.
- **Phase 13's finding 1.** Still the pool's only entry; still needs a device reading first.
- Any source file outside `__tests__/`. No migration, no deploy, no dependency, no Edge Function, no
  screen, no domain logic.

## 5. Constraints

- **`CLAUDE.md` is already 42,145 bytes** (2026-12-26, `git cat-file -s`) and plan 83 cut 28% off it on
  the ground that a further large cut is the user's decision. **So this adds sentences, not a section**,
  and it goes where the notation is already used rather than in a new block.
- **The statement must survive the sequences converging again.** They are aligned today from `prd/80`
  on; a rule phrased as *"the number is never the plan"* will be false of the next PRD written. Phrase it
  as *"the number is not **reliably** the plan, and 29 of 56 name a different real one"*, with the date.
- **`GLOSSARY.md` is scoped to the app's language** — *"A personal tracker for how far through each anime
  you are"* — and says of itself *"this is a lookup, never a second opinion."* It already holds one
  two-namespaces disambiguation (`kind`) and one two-scopes one (`Watched`), so the shape fits; the
  subject does not. That tension is q1 (b) and is a real option, not a straw man.
- **Plan 95 q2 (a) put a new rule about one of the four documents in `__tests__/specsPointers.test.ts`**,
  which now holds **ten** arms after plan 94 step 5 landed at `bcfce81`. A rule about `CLAUDE.md` has that
  file as its home by the convention plan 95 wrote down. **But the convention says one file per document
  *family*, and this rule's subject is the `prd/` directory**, which arm 4 already owns an arm for. q2 is
  which of those two readings governs.
- **Two sessions are live in this tree.** A concurrent session committed `a10a91e` and `bcfce81` during
  this sitting, closing plan 94 and rewriting the banner this sitting had found stale. **Re-read
  `build_plan.md` and `CHECKS.md` on disk before every write to them**, and commit with a pathspec.

## 6. Edge cases

1. **A PRD whose plan was renumbered.** `prd/86`'s opening matched *"Plan 76"* under a naive regex over
   its first 1,500 bytes; it is plan 86. **A regex over a PRD's head is not a reliable instrument for the
   mapping** — the title match is — and any step that writes a mapping must verify it against
   `build_plan.md`'s heading, by content.
2. **The 11 PRDs the title instrument could not resolve.** Five are confirmed divergent by their own
   text. The other six (`prd/5, 6, 7, 8, 10, 13`) are the oldest and their titles drifted from their
   plans'. **A step that needs the number for these must read each one, not compute it.**
3. **`prd/87` is cited and gone, and plan 87 exists and is finished.** So a reader following `prd/87`
   finds no file, goes to the citation key, and separately `# Plan 87` resolves — and in this one case
   the number *is* right. **A rule stated as an absolute is falsified by its own examples**, which is
   constraint 2 restated as a case.
4. **A future PRD written when the sequences agree.** `prd/96` is plan 96. The statement must not read as
   though the author of `prd/96` had got it wrong.
5. **Backfilling a plan declaration touches 33 files** (56 minus the 23 that state one), each of which is
   cited from source. **An edit to a PRD's head is not a renumbering** and does not fall under criterion
   4 — but 33 files is the largest edit available here and q3 must price it as such.
6. **A test arm asserting the sentence exists is a sentinel, and plan 95 caught a sentinel passing on the
   arm's own prose.** `indexOf('// Reads ')` fell through to the JSDoc that quoted it. **Any arm here
   anchors its read**, and its non-vacuity assertion must be written so that deleting the sentence turns
   it red — proven by mutation, not by reasoning.
7. **`docs/agents/domain.md` names three term pairs this repo distinguishes on purpose.** This is a
   fourth, but it is process vocabulary and that file's three are all about the app. q5.

## 7. Open questions

### q1 — asked ALONE, as a step-0 gate. Where does the statement live, if anywhere?

- **(a) `CLAUDE.md`, in "What to build next, and where the plan lives"** — two or three sentences beside
  the existing `prd/N-name.md` line and above the deleted-citation paragraph that uses the notation most
  heavily. **RECOMMENDED.** The failure is a reader of a *source comment* who may never open
  `build_plan.md`'s citation key, and `CLAUDE.md` is the file every session gets. The same argument
  carried guardrail #1 and plan 94's promotion of the concurrent-write protocol.
- **(b) `GLOSSARY.md`**, as a fourth preamble disambiguation beside `Watched` and `kind`. The shape fits
  exactly — one token, several namespaces, each defined once. The scope does not: that file is the app's
  lookup and says so in its own second paragraph.
- **(c) `build_plan.md`'s "Deleted PRDs, and where to read them"** citation key, which is already where a
  `prd/N` goes to be resolved. Cheapest and closest to the resolution machinery — and reaches only a
  session that has already opened a 665 KB file and found that section.
- **(d) Decline.** Nothing is red; 1,888 citations all resolve to something; a reader who is confused
  reads the PRD's own title and sees the mismatch. **Live, and the honest case for it is that this costs
  `CLAUDE.md` bytes in the month after a 28% cut.**

### q2 — does a test arm hold any of it, and where?

- **(a) One arm in `__tests__/specsPointers.test.ts`**, per plan 95 q2 (a)'s rule for a new rule about one
  of the four documents. **RECOMMENDED if q1 is (a).** It would be arm 11.
- **(b) No arm.** The statement is a definition, and `prd/36`'s write-no-number rule plus plan 93's
  "a check whose subject is a document is not written" both point at leaving prose as prose.
- **(c) An arm, but asserting the *mapping* rather than the sentence** — that every PRD file whose head
  declares a plan declares one that `build_plan.md` actually holds. Strongest assertion available, and it
  only works for the 23 that declare one today, so it is gated on q3.

### q3 — do the 33 PRDs that declare no plan get a declaration?

- **(a) No.** 33 file edits, all of them cited from source, for a fact a reader can get from the title.
  **RECOMMENDED.**
- **(b) Yes, all 33** — one line each, verified by title against `build_plan.md`, never computed. Makes
  the mapping readable **at the destination**, which is where the reader lands, and unlocks q2 (c) as a
  total rule rather than a partial one. Cost: the largest edit in this plan, and edge case 2 says six of
  them cannot be resolved mechanically at all.
- **(c) Only new PRDs from `prd/96` on**, written into the PRD-writing instruction. Cheap, and leaves the
  29 collisions exactly as they are.

### q4 — is the list of 29 collisions written down?

- **(a) No — the rule, not the list.** **RECOMMENDED.** A 29-row table in a document is `prd/91`'s class:
  a figure about the tree with nothing to keep it current, and the number moves every time a PRD is
  written or deleted. State it as *"29 of 56 as of 2026-12-26"* with the derivation beside it.
- **(b) Yes, as a table in `build_plan.md`** beside the citation key. Resolvable at a glance; stale the
  next time a PRD lands.

### q5 — does `docs/agents/domain.md` gain a fourth term pair?

- **(a) No.** Its three pairs are the app's vocabulary and this is the repo's process vocabulary;
  conflating the two is what makes that file useful. **RECOMMENDED.**
- **(b) Yes**, since "conflating any of them is a real error" is exactly true here.

### q6 — a `## Standing lessons` entry?

- **(a) Yes, one** — *the number that identifies a document is not the number that identifies its work,
  and a notation used 1,888 times was never defined*. **RECOMMENDED**, with the round's own falsified
  pitch as the measurement, because the lesson is **a confidently wrong rule is worse than no rule** and
  this round produced one in the act of reporting it.
- **(b) No.** The twelfth entry in a list of eleven, for a fact the rule itself now states.

### q7 — check letter?

**No letter under any answer.** The subject is at most two documents and one test file; every gate is
mechanical (`npx jest`, `npx tsc --noEmit`, `git cat-file -s`). Nothing here has a user-visible surface.
`CJ` stays free — plan 83's precedent and `prd/87`'s, `89`'s, `90`'s, `91`'s, `92`'s, `93`'s, `94`'s and
`95`'s. **Read in the working tree twice over**, this file's letter line and `CHECKS.md`'s own trail, and
both said `CJ` free; a concurrent session committed `a10a91e` and `bcfce81` between the two reads, which
is why both were made.

## 8. Implementation plan

**Step 0 — the gate.** Put q1 to the user alone, all four options, before anything is written. Under (d)
the plan is one commit: this PRD, plus step 5's register entry so the measurement is not lost.

**Step 1 — the statement.** Write it into the home q1 picks. Three sentences: the three sequences exist;
the file number is not reliably the plan number and 29 of 56 name a different real plan as of 2026-12-26;
the route to a PRD's plan is **its title against `build_plan.md`'s headings**, never its number. Include
the convergence at `prd/80` by name, so a reader of the recent files knows why they look aligned.
**Gate:** `npx tsc --noEmit` clean, `npx jest` at or above its count, and the byte delta of the edited
file recorded with `git cat-file -s`.

**Step 2 — the arm**, under q2 (a) or (c). Write the mutation first: delete the sentence, confirm red;
restore, confirm green. **Anchor the read** (edge case 6) and write the non-vacuity assertion as a floor.
If q2 is (c), the arm reads each PRD's declared plan and asserts `build_plan.md` holds it.

**Step 3 — the backfill**, only under q3 (b) or (c). Verify every number by title against the heading,
by content. Never compute one from a regex over the PRD's head (edge case 1).

**Step 4 — the standing lesson**, under q6 (a). One entry, the round's falsified pitch as its
measurement, and a pointer to this PRD rather than a retelling.

**Step 5 — the bookkeeping, in the same commit as whichever step lands last.** Advance the
"One PRD per sitting" state bullets and the letter line in the same edit (the 2026-12-15 rule). **Record
round fifty-eight's unpicked candidate in "What is still owed"** — the 48 plan sections, with its figures
and their date — so round fifty-nine inherits a measurement instead of a sweep. Re-read both shared files
on disk first and commit with a pathspec.
