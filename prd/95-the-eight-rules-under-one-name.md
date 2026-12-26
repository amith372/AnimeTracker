# PRD 95 — The eight rules under one name

> ## SIGNED OFF AND BUILT 2026-12-26 — **q1 (c), and all six steps the same day**
>
> **q1 was put to the user alone, as a step-0 gate, with all four shapes and their costs** — split by
> document family, rename, fix-what-is-false-and-write-the-home-rule, decline. **The answer is (c),
> the recommendation, and (d) was live and not taken.** The other six as recommended: **q2 (a)**
> `CLAUDE.md`'s Conventions; **q3 (b)** the index; **q4 (a)** one arm; **q5 (b)** dated floors;
> **q6** one Standing-lessons entry; **q7** accepted, so no letter and `CJ` is untouched.
>
> **Every success criterion met.** The scope sentence names all four documents and arm 9 keeps it that
> way (1); the home rule is in the file every session loads (2); no arm was deleted and no assertion
> weakened, the suite rising from 2,047 to **2,050** — exactly arm 9's three `it`s (3); every size
> figure written carries its date and its route (4); `npx tsc --noEmit` clean and no source file
> outside `__tests__/` touched but `CLAUDE.md` itself (5).
>
> ⚠️ **TWO OF THIS PRD'S OWN FIGURES WERE FALSIFIED BY BUILDING IT, and both are left standing here
> and corrected in the tree** — this document records what was believed when it was written.
> - **q3 (b) priced the header move at "a ~13 KB move".** The numbered list is **5,476 bytes**; the 13
>   KB was the whole header, most of which is the census prose that step 4 governs instead. The index
>   that replaced it is 1,655 bytes.
> - **The Problem section's "it reads four documents" is right, but this sitting's first draft of the
>   step-1 note credited the third and fourth reads to plans 89 and 92.** The blobs say **plan 90 step
>   3 (`5b10a203`, 2026-12-19)** and **plan 93 step 3 (`efd14540`, 2026-12-24)**. Corrected before the
>   commit, which is why the note says "measured from the blobs rather than recalled".
>
> ⚠️ **The mutation bar caught two defects in the arm itself, and the first is this plan's defect
> surviving its own detector.** Over the whole header, dropping `CHECKS.md` from the opening sentence
> and misspelling `SPECS.md` in it were **both green**, because the numbered entries name every
> document in prose — so line 1 could go stale again and arm 9 would pass. Narrowed to the scope
> sentence, both are red. And the sentinel appeared in the test that searched for it: with the header
> gone, `indexOf('// Reads ')` fell through to the arm's own JSDoc and the non-vacuity assertion
> passed on the arm's own prose. **Both found by running the bar, neither by reading the arm.**
>
> **One survivor, left standing: M6**, the `^` anchor on the census regex, removable with the suite
> staying green because no per-call read in this file passes a literal path. **Insurance, not active
> protection** — plan 90's lesson, and written into the arm so nobody "fixes" it.
>
> **Edge case 3 turned out to matter more than scoped.** Step 4 nearly re-derived the censuses with a
> second instrument that returned 671/208 against 544/11. **The instrument was wrong, not the
> figures**, and the header now says they are not re-derivable by inspection.
>
> **It unblocks plan 94 step 5**, which that plan's heading gates on this q1.

**Plan 95. Written 2026-12-26 by round fifty-seven of the asking. NOT SIGNED OFF — seven questions,
each with a recommendation. q1 is to be asked and answered alone, as a step-0 gate, because the four
shapes it chooses between cost one comment, one rename across 96 sites, and a pattern this repo has
never had, respectively.**

Round fifty-seven's pick, chosen by the user from two candidates the round measured — this one and
Phase 13's finding 1, the carried entry. **Brought by the round rather than inherited, which is the
seventh running** taken from a measured surface rather than from "What is still owed". **Its subject
is a test file rather than a document, which breaks a run of two.**

---

## Problem

`__tests__/specsPointers.test.ts` was born on **2026-11-08** with plan 2's split (`91a2b0c5`) at
**5,760 bytes and two `describe`s**, both about one thing: that `CLAUDE.md`'s "Where to read" table
still lands on a real heading in `SPECS.md`.

It is now **84,724 bytes, 1,367 lines, 8 `describe`s, 33 tests** — **the largest test file in the
repo**, ahead of `recommendations.test.ts` at 72,650 bytes, which tests the recommendation
algorithm. **×14.7 in bytes and ×4 in arms, in 48 days.**

**Two of the eight arms are about the thing its name says.** Arms 1 and 2 (lines 209-333) are
**6,041 bytes — 7.1% of the file**. The other six, 63,518 bytes, are: source comments citing a path
that is not there; source comments citing a deleted `prd/N`; `build_plan.md` agreeing with itself
about a plan's state; a register entry kept twice; no sentence in `CHECKS.md` saying which check is
newest; and the two state documents agreeing about where a check's state lives.

**It reads four documents** — `CLAUDE.md`:147, `SPECS.md`:148, `build_plan.md`:157, `CHECKS.md`:166
— plus the `prd/` directory and the `.ts`/`.tsx`/`.sql` tree. **Its own opening sentence says it
reads three things and names two of the four:**

> `// Reads CLAUDE.md, SPECS.md and the source tree, the same way __tests__/sectionLabel.test.ts and`

**That sentence is false, in the file whose own line 146 says *"a false claim about a mechanism is
invisible to every test in this file."*** Both files it names as precedent do still exist, so the
citation half is sound; it is the scope half that is wrong.

### The three costs, in the order that matters

**1. A home question re-litigated five plans running, with no rule to settle it and two precedents
pointing opposite ways.** Every plan that has needed somewhere to put a rule about a document has
paid to re-decide where:

| Plan | PRD | The question it asked | What it chose |
|---|---|---|---|
| 50 | `prd/36` q3 | "a new arm on `specsPointers.test.ts`, or its own file" — option 2 named `__tests__/sourcePointers.test.ts` | this file |
| 87 | `prd/87` q2 | "one test file or two?" | **a new file**, `setupPointers.test.ts` |
| 89 | — | — | this file (two arms) |
| 90 | `prd/90` q4 | "under q1 (a), where does the arm live?" | this file |
| 92 | `prd/92` q3 | a sixth `describe` here, or elsewhere | this file |
| 93 | `prd/93` q4 | left open "between plan 89's precedent and plan 87's" | this file, *"because it already reads three of the four documents"* |

**The repo does state a convention, and this file is its first named example.** `prd/87` q2's own
reasoning is ***"the existing guards are each one file per document family"***, and
`build_plan.md`:1150 names the pairs: *"`SPECS.md` has `specsPointers`, `docs/agents/` has
`agentPointers`, `docs/research/` has `vendorFacts`"*. **`specsPointers.test.ts` now holds four
documents from three families** — the spec, the plan file, the check file — so the file the
convention is stated against is the one that no longer satisfies it. ⚠️ **And the sentence stating
the convention sits inside `build_plan.md`'s State-of-play block, which is exactly what plan 94
(awaiting sign-off) proposes to compress** — so the one written record of the rule could be deleted
by the plan in front of this one, in a commit nothing would flag.

**2. Its size has been written stale in three PRDs running, and the rule against that was written
in the same stretch and does not reach it.** Measured from the blobs, not recalled:

| date | bytes | arms | what landed |
|---|---|---|---|
| 2026-11-08 | 5,760 | 2 | plan 2's split (`91a2b0c5`) |
| 2026-12-02 | 12,797 | 3 | plan 50 step 3 (`3ac3c5c2`) |
| 2026-12-19 | 29,246 | 4 | plan 91 (`08da6f07`) |
| 2026-12-20 | 50,959 | 6 | plan 89, then two PRD deletions (`2ba413b2`) |
| 2026-12-24 | 60,853 | 7 | plan 93 step 3 (`efd14540`) |
| 2026-12-24 | 84,724 | 8 | plan 92 step 3 (`8f84ea8e`) |

**55,478 bytes — 65.5% of the file — landed in the five days 2026-12-19 to 2026-12-24.** Against
that: `prd/92`:185 says *"50,959 bytes and already holds five `describe`s"* (it held six);
`prd/93`:329 corrects it to six and the file reached **seven** that day and **eight** the same day;
plan 92's heading said its arm was the seventh, then **EIGHTH**; and `prd/94`:127 says *"five
`build_plan.md` anchors"* and then lists **four**.

⚠️ **This is `prd/91`'s class exactly — a figure about a file's own size with no date and no route —
and plan 91 scoped it out by name**: its scope is a figure *a document writes about a document's own
SIZE*, and it excluded every other number. **So the rule exists, was written on 2026-12-19, and
stops at the `.md` boundary**, which is why three PRDs written after it each wrote this figure wrong.

**3. The file's own documentation convention is inconsistent, and the file says so in terms.** Its
header is **15,166 bytes across 208 lines — 17.9% of the file** — and enumerates **six** numbered
"silent failure modes" for **eight** arms. Arms 5 and 6 (plan 89's) are documented by a banner
comment in the body at line 540 instead. The header also writes **four censuses about itself** (544
path citations, 600 `prd/N` citations across 174 files, 52 dangling, 47 key-resolved) and then leaves
the question open in its own words: ***"whether a census figure should be written here at all is
still open."*** This PRD is where that gets answered.

---

## What this entry does NOT claim

- **Nothing is broken for a user.** No behaviour, no screen, no query, no migration, no guardrail.
- **Nothing is red.** `npx jest specsPointers`: **33 passed, 1 suite, 2.671 s**, measured 2026-12-26.
- **It is not dead weight, and a cut that deletes an arm is a regression dressed as a cleanup.** Every
  one of the eight guards a measured defect and several have caught live ones: the path arm caught a
  forward reference in `malAccountEmail.ts` (`build_plan.md`:5889); arm 4 exists for the one bare
  `prd/53` plan 90 step 2 repaired; arm 8's M6 mutation was red on arrival on two false positives
  until a newline bound was added. **This is `prd/36`'s Class C lesson** — deleting a correct
  historical mention looks like tidying.
- **The size is not the defect.** A large, green, 2.7-second test costs a reader nothing at runtime.
  What costs is the five plans that each paid to re-decide where a rule goes.
- **Declining is a live answer** and q1 (d) says so.

---

## Success criteria

1. **No sentence in the file makes a false claim about what the file reads.** Whatever q1 answers,
   the opening sentence names every document the file opens, or names none and says where to look.
2. **The home question is answered once, in a place a session loads**, so plan 96 does not become the
   sixth plan to ask it. Under q1 (d) this criterion is explicitly not met and that is the cost of
   declining.
3. **No arm is deleted and no assertion is weakened.** `npx jest` holds at **2,047 tests in 124
   suites** or above — a floor, never a pin (plan 92's and plan 93's wrong predictions were both
   non-vacuity assertions over-fitted to that morning's tree).
4. **Every figure this PRD writes about a file's size carries the date it was measured and the route
   it was measured by** (`git cat-file -s`, the blob history above), which is plan 91's rule applied
   to a file plan 91 excluded.
5. **`npx tsc --noEmit` clean**, and no source file outside `__tests__/` changed under any answer.

---

## Scope

**In:**

- `__tests__/specsPointers.test.ts` — its header, its arms' documentation, and under q4 one new arm.
- Under q1 (a) only: up to three new files under `__tests__/`, and the first shared helper module
  this repo would have.
- Under q1 (b) only: 96 citations of the path — 94 across 15 Markdown files, 2 in sibling test
  headers.
- `CLAUDE.md`'s Conventions, or `build_plan.md`'s Standing lessons, under q2.
- `build_plan.md`'s Standing lessons under q6, and its plan heading and letter line as bookkeeping.

**Explicitly out:**

- **Any change to what an arm asserts.** This plan moves prose and adds at most one arm; it does not
  retune a regex, relax an exemption or drop a census. Criterion 3 is the guard.
- **The other four document-reading tests** — `agentPointers`, `setupPointers`, `vendorFacts`,
  `kindDeclaration`. They are measured here (4,830 / 11,442 / 16,176 / 6,888 bytes, 2026-12-26) as
  the comparison that makes 84,724 mean something, and are not touched.
- **`recommendations.test.ts`.** Named only as the size comparison.
- **Plan 94's subject.** The State-of-play block is that plan's. This one only records that the
  convention sentence lives inside it, which is a reason for q2's answer and not a second cut.
- **Deleting any PRD**, including this one. `prd/91` and `prd/93` are both held back for reasons
  still live, and a deletion needs a citation-key row in the same commit or plan 90's arm goes red.
- **No migration, no deploy, no dependency, no Edge Function, no screen, no domain logic.**

---

## Constraints

1. **The file must keep passing while it is edited.** Arm 3's census includes `__tests__/`, so this
   file's own comments are in its own corpus: a path written into the header is a path the file then
   checks. This is a feature and it is also why a rename is not free.
2. **An arm added here is self-referential and must not exempt itself.** `prd/36` already made the
   self-exemption carve-out for string literals; a new arm under q4 reasons about *this* file, so it
   must be written so that the file satisfies it rather than being excluded from it.
3. **Byte-for-byte restoration after every mutation.** The mutation bar is run against the live file
   and restored from a byte copy, re-verified by length, `\r\n` count and SHA-256 prefix.
   **`specsPointers.test.ts` is LF — 0 CRLF in 84,724 bytes, measured 2026-12-26** — but 29 files in
   this tree are CRLF and one test file is mixed, so measure in bytes and never trust a document.
4. **No figure in the new text is read off what the implementation returned.** Every count above was
   derived from the blobs and from a parse of the file, before any edit.
5. **This file holds 8 `describe`s and 33 `it`s as of 2026-12-26.** Any step that states a number
   states it with that date, or states a floor.

---

## Edge cases

1. **A fifth document is added to the file after this plan lands.** Under q4 (a) the arm goes red
   until the header names it, which is the intended red and the whole point. Under q4 (b) nothing
   notices, which is the state today.
2. **The arm under q4 must survive a reworded header.** It asserts that each document the file
   *opens* is *named* in the header — a substring, not a sentence shape — so improving the prose
   does not go red. The failure mode `prd/87` q2 (b) warned about ("a test that teaches sessions not
   to improve the prose") is the thing to avoid.
3. **A document read inside an arm rather than at the top.** `prd/` files (line 1155) and individual
   source files (lines 198, 520) are read per-call, not as top-level constants. The arm's census must
   say which shape it counts, or it will either miss the `prd/` directory or flag every source file.
4. **`build_plan.md`:1150's convention sentence is deleted by plan 94 before this plan lands.** Then
   q2's answer is the only written record. This is an argument for q2 (a), not a blocker.
5. **q1 (b) is taken and the two sibling test headers are not updated in the same commit.** Arm 3
   goes red — correctly. The 94 Markdown citations go silently dead, which nothing checks, in the
   repo whose stated rule is "cite a file that exists, or say the thing is gone".
6. **q1 (a) is taken and an arm's helper is duplicated rather than shared.** Two copies of
   `citableSourceFiles` drift, and nothing compares them. `__tests__/` holds **124 files, all
   `.test.ts`, zero directories and zero non-test files** (2026-12-26), so a helper module is a new
   pattern and not a move into an existing one.
7. **The header's censuses are dated under q5 (b) and then go stale anyway.** A date does not stop a
   figure moving; it tells the next reader it may have. That is the whole of plan 91's claim and it is
   inherited here rather than re-argued.

---

## Open questions

### Q1 — What is the remedy? **Ask and answer this one alone, as a step-0 gate.**

The four shapes cost different things by an order of magnitude, and the rest of the questions are
only worth costing once one is chosen.

- **(a) Split by document family**, finishing the convention `prd/87` q2 states. Arms 1-2 keep the
  name and the spec; arms 3-4 move to `__tests__/sourcePointers.test.ts` — the file name `prd/36` q3
  option 2 already proposed and the user declined; arms 5-6 and 7-8 move to the plan file and the
  check file. **Cost:** three new files and **the first shared helper module in `__tests__/`**, since
  `whereToReadAnchors` is used by arms 1 and 3 and `citableSourceFiles` by arms 2 and 3, which a split
  separates. Edge case 6 is the risk.
- **(b) Rename the file** so the name stops lying: `docPointers.test.ts` or similar. **Cost: 96 sites
  name the path** — 39 in `build_plan.md`, 13 in `prd/36`, 11 in `prd/91`, and 31 more across 12
  files, plus `CLAUDE.md`×2, `CHECKS.md`×3, `docs/layout.md`, `docs/agents/domain.md`, and the headers
  of `agentPointers.test.ts` and `setupPointers.test.ts`. Arm 3's census covers the last two, so the
  test catches itself on exactly those; **the 94 Markdown citations nothing checks at all.**
- **(c) Keep the file and the name. Fix what is false, and write the home rule down.** Three edits:
  the opening sentence (criterion 1); the numbered list that enumerates six modes for eight arms
  (q3); and one sentence naming this file as the home for a rule about the four always-read documents
  (q2), so the question stops being asked. Plus, under q4, one arm.
- **(d) Decline.** Nothing is red, nothing is broken for a user, 33 tests run in 2.671 s, and `git
  log` holds the whole history. **Offered as a live option, not a formality** — but note what it
  concedes: five plans have already paid for the missing rule, plan 96 would be the sixth, and three
  PRDs running have written this file's size wrong.

**Recommendation: (c).** **The measured cost is not the file's size, it is the five plans that each
re-decided where a rule goes** — and neither (a) nor (b) pays that cost. (a) spends a new pattern on a
problem none of the five plans had, and its own split is what separates the two shared helpers. (b)
manufactures 94 unchecked dead paths to fix a name, in the repo whose rule is *"cite a file that
exists, or say the thing is gone"* — the plausible wrong edit here, and the one this file exists to
catch everywhere else. **(c) is the smallest change that makes criterion 2 reachable**, and it leaves
(a) available later as a cut rather than foreclosing it.

### Q2 — Where does the home rule get written?

Criterion 2 needs it somewhere a session loads without being told to.

- **(a) `CLAUDE.md`'s Conventions**, beside the "Cite a file that exists" bullet that already names
  this test. **It is the file every session gets**, and it already carries the one other rule about
  this test's reach.
- **(b) `build_plan.md`'s Standing lessons.** Read by every session that asks what to build, which is
  the audience that asks the home question — but it is the file plan 94 is about, and the existing
  convention sentence is already inside the part of it that may be cut.
- **(c) The test's own header.** Zero cost and zero reach: nothing loads it, and a session deciding
  where to put a new arm has not opened it yet.

**Recommendation: (a).** `CLAUDE.md` is the only one of the three that reaches a session that has not
already found the file, and `build_plan.md`:1150's copy is inside plan 94's subject (edge case 4).
**One sentence, in the bullet that already names this test** — not a new section.

### Q3 — The header's numbered list: six entries for eight arms.

- **(a) Add two entries** for plan 89's arms and keep the list where it is. Smallest edit that makes
  the list true; leaves 15,166 bytes of narrative above the first arm.
- **(b) Turn the list into an index — one line per arm, eight lines — and move each entry's narrative
  down beside the arm it describes.** The structure the file's growth demands, and it puts the
  reasoning where a reader editing an arm will see it. **Cost: a ~13 KB move with no test on it**, and
  a diff that is almost entirely relocation.
- **(c) Delete the numbered list** and rely on body banners throughout, which is plan 89's convention.

**Recommendation: (b).** The file is 17.9% preamble and the next arm makes it worse; an index scales
and a numbered essay does not. **It is a move, not a rewrite** — no sentence changes meaning, which is
what keeps criterion 3 safe and makes the diff reviewable despite its size.

### Q4 — Is there an arm, and what does it assert?

- **(a) One arm: every document this file opens as a top-level constant is named in its header.**
  Mechanically derivable — parse `readFileSync(join(repoRoot, '<X>'))` at the top level (four sites
  today: lines 147, 148, 157, 166) and assert each name appears in the header block. Non-vacuity comes
  from asserting the parse found **at least** four, never exactly four (constraint 5, and the floor
  rather than the pin).
- **(b) No arm; prose only.** The header is corrected and nothing stops the fifth document arriving
  unannounced.

**Recommendation: (a).** This is the one claim in the whole family that *is* checkable: a file's
claim about its own size is not (plan 91), and a superlative with an unstated scope is not
(`prd/93`), but *"which files do you open"* is a parse away. **It turns `CLAUDE.md`'s "a false claim
about a mechanism is invisible to any test" into a test, for the one mechanism it can reach** — and it
goes red the day a ninth arm reads a fifth document without saying so, which is precisely how the
opening sentence became false. Edge case 2 bounds it to a substring test so prose stays improvable.

### Q5 — The header's four censuses about itself.

The file leaves this open in terms. Two of this repo's rules point opposite ways: `prd/36`'s *"no
count is stated here on purpose"* (written about the citation count, in this header) and plan 91's
*"a size figure is written only with the date it was measured"*.

- **(a) Delete them.** `prd/36`'s rule applied generally: the arm is the census, so a number beside it
  is a second home that goes stale.
- **(b) Date them and state them as floors.** Plan 91's rule extended past the `.md` boundary it was
  written inside.
- **(c) Leave them.**

**Recommendation: (b).** **Deleting them deletes the route, and plan 91's whole finding is that a
figure is worth nothing without the route to how it was got.** The derivation paragraphs are why
`prd/90`'s 50 and this arm's 52 could be reconciled at all — two counts of different things, separated
by writing the arm. `prd/36`'s rule was about a count written *instead of* a test; these are written
*beside* one, with the derivation. **Date them, mark them floors, and say which rule governs and
why** — which is the sentence the header currently says is still open.

### Q6 — A Standing lessons entry?

**Recommendation: yes, one.** **A test file is a document too.** Plan 89's "a fact in two places goes
stale in either" and plan 91's "a figure about a file's own size needs its date" were both written
about `.md` files and both stop at that boundary for no reason either states — and three PRDs written
*after* plan 91 wrote this file's size wrong. One entry, naming the boundary rather than re-arguing
either rule.

### Q7 — Does this plan spend a check letter?

**Recommendation: no letter under any answer, and `CJ` stays free.** The subject is one test file and
at most two documents; every gate is mechanical (`npx jest`, `npx tsc --noEmit`, `git cat-file -s`);
nothing in it has a user-visible surface, so there is no answer that *could* spend one. The precedent
is plan 83's and `prd/87`'s, `prd/89`'s, `prd/90`'s, `prd/91`'s, `prd/92`'s, `prd/93`'s and
`prd/94`'s. **Read `build_plan.md`'s letter line in the working tree before writing anything, not the
log** — two sessions moved it in one hour on 2026-12-24 and only a read of the tree caught it.

---

## Implementation plan

**Step 0 — the gate. q1 alone.** Four shapes; the rest is costed only once one is chosen. Nothing is
written before this. Under (d) the plan closes here and this PRD is struck rather than deleted, with
its measurement left standing for a later round.

**Step 1 — the false sentence, and nothing else in the same commit** (criterion 1, under q1 (a), (b)
or (c)). The opening sentence names every document the file opens. One commit on its own, because it
is the only edit in this plan that fixes a falsehood rather than moving prose, and it should be
legible in `git log` without the ~13 KB move beside it. **Gate:** `npx jest specsPointers` green at
33 or above, `npx tsc --noEmit` clean.

**Step 2 — the arm** (q4 (a)). The parse, the assertion, and a non-vacuity arm that pins a **floor**
of four top-level document reads, never the exact set — plan 92's and plan 93's wrong predictions were
both in the non-vacuity half, and both over-fitted to the tree as it stood that morning. **Mutation
bar, run and reported per mutation:** remove `CHECKS.md` from the header sentence (expect red);
remove `checksMd`'s read (expect green — the file then genuinely reads three); rename a document in
the header only (expect red); empty the header (expect red on both the arm and its non-vacuity
assertion); add a fifth read with no header mention (expect red). **Every mutation restored from a
byte copy and re-verified by length, CRLF count and SHA-256 prefix** (constraint 3).

**Step 3 — the header becomes an index** (q3 (b)). Eight one-line entries, each arm's narrative moved
down beside it. **No sentence changes meaning**; the diff is relocation. The two body banners plan 89
left become entries 5 and 6 of the index, which is what makes the list true. **Gate:** the suite green
at its floor and `git diff --stat` showing the move, plus a read of the file top to bottom — the one
thing no test here can do.

**Step 4 — the censuses** (q5 (b)). Each of the four gains the date it was measured and the word
*floor*, and one sentence says which of `prd/36`'s rule and plan 91's governs a count written beside
the arm that computes it, closing the question the header leaves open.

**Step 5 — the home rule** (q2 (a), criterion 2). One sentence in `CLAUDE.md`'s "Cite a file that
exists" bullet naming this file as the home for a rule about the four always-read documents. **No
check letter** (q7).

**Step 6 — the bookkeeping.** `build_plan.md`'s Standing lessons entry (q6), this plan's heading
compressed to what it landed, and the letter line re-read in the working tree and left alone.
**Commit with a pathspec** — `git commit --only -F - -- <paths>` — and re-read `build_plan.md` and
`CHECKS.md` on disk immediately before, because a pathspec commits the file as the working tree has
it, including another session's uncommitted edits to the same file (the seventh collision).
