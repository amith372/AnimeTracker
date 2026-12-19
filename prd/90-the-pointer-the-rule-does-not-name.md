# prd/90 — The pointer the rule does not name

**Round fifty-two's pick, written 2026-12-19. SIGNED OFF 2026-12-19, all seven questions, every one
as recommended.**

**q1 was asked ALONE first, as the step-0 gate requires, and answered (a):** the route from a
dangling `prd/N` citation to its document is held by **a test over every such citation, plus the
documentation** — not by the next hand sweep, which is the arrangement that produced the one defect.
**(c), the repair alone, was offered as a live option and declined.** The other six then went as
recommended: **q2 (a)** the one dangling citation takes an **inline pointer** in that test's comment,
matching its 49 neighbours; **q3 (a)** the citation key **stays at six rows**, gaining one sentence
saying it is the route for deletions from 2026-11-27 on; **q4 (a)** the arm lives **in
`__tests__/specsPointers.test.ts`**, where the hole is; **q5 (a)** `CLAUDE.md`'s *"Do not 'fix' such a
citation by editing the comment"* **is amended** — substitution banned explicitly, adding a pointer
permitted; **q6 (a) and (b)** — **both** entries go into "Standing lessons", the instrument lesson and
the ninth form; **q7 accepted** — **no check letter under any answer**, so **`CH` stays free**.

**So every step below is live except that nothing is gated on a user-run check.** The subject is two
documents and one comment, and every gate here is mechanical — plan 83's precedent, and `prd/89`'s.
**No new dependency, no migration, no Edge Function touched, no screen changed, no domain logic
moved.**

> ## ⚠️ THE CANDIDATE'S HEADLINE FIGURE WAS 50 AND THE DEFECT IS 1. BOTH NUMBERS ARE THIS SITTING'S OWN, AND THE SECOND ONE IS WHY THIS FILE IS WORTH WRITING.
>
> **Round fifty-two brought this candidate rather than inheriting it**, and measured it in the order
> that produced the error. The first pass read `CLAUDE.md`'s rule — *"A `prd/N` citation whose file is
> gone resolves through `build_plan.md`'s 'Deleted PRDs, and where to read them'"* — counted the key's
> **six rows**, enumerated every `prd/N` citation in the tree, and found **50 of them naming ten
> deleted PRDs with no row**. That figure is correct and it was about to be the subject.
>
> **It is not the defect.** A second pass asked how each of those 50 actually resolves, and **49 carry
> an inline `git show <sha>:prd/N-name.md` pointer in the same file** — a mechanism `CLAUDE.md` never
> names and `build_plan.md` describes only to explain why it was replaced. **47 of the 49 sit within
> 12 lines of the citation they resolve**; the other two are later bare references inside a file whose
> header carries it.
>
> **So the count of citations a reader cannot follow is ONE**, and the finding moved from a missing
> table to **a rule that names the mechanism the tree does not use**.
> **That is the ninth form of the standing lesson** — after a candidate's subject, claim, hazard, cost
> and deciding fact, a plan's named trigger, a signed answer's premise and a PRD's description of its
> own inputs: **this time it is the round's own headline figure, measured correctly and meaning
> something else.** `prd/89`'s sitting recorded that *a measurement arguing against its own subject is
> still a hypothesis*. This is the same instrument pointed the other way: **a measurement arguing FOR
> its subject is a hypothesis too, and the way to test it is to ask what the sites it counted actually
> do.**

---

## Problem

**`CLAUDE.md` states one mechanism, universally, and the tree uses another in 49 of 50 places.**

The rule, quoted from `CLAUDE.md`'s "What to build next" section:

> **A `prd/N` citation whose file is gone resolves through `build_plan.md`'s "Deleted PRDs, and
> where to read them"** — a citation key of `git show <sha>:prd/N-name.md` pointers, added
> 2026-11-27, and this line is the only thing that makes it reachable. **Do not "fix" such a
> citation by editing the comment**.

`build_plan.md`'s key says the same thing from the other side: it *"exists so that deleting a PRD
costs one row here instead of a rewrite of every comment that names it"*, and names the cost it
avoids — *"doing it by blanket substitution is what broke thirteen pointers on 2026-11-25"*.

### What is actually in the tree, measured 2026-12-19

**18 PRD files have ever been deleted** (`git log --diff-filter=D --name-only -- prd/`). **Six have a
key row** — `prd/21`, `prd/30`, `prd/44`, `prd/48`, `prd/55`, `prd/57`, all at `0d91049`, and all six
were resolved this sitting (239, 347, 307, 360, 384 and 505 lines respectively). **Twelve have no
row.** Of those twelve, **two are cited nowhere in the tree** — `prd/1-recommendation-variety.md` and
`prd/29-back-where-you-were.md` — so they need no route and the honest denominator is **16, not 18**,
a number nothing currently writes down.

**The other ten are cited 50 times across 42 files**, in `src/`, `app/`, `__tests__/`,
`supabase/functions/`, `supabase/migrations/` and nowhere else:

| Cited | Times | Deleted | The pointer in use |
|---|---|---|---|
| `prd/14-what-the-owners-screens-dont-say.md` | 9 | 2026-11-12 (`8ba8fe9`) | `git show 00fbc8d:` |
| `prd/54-the-twins-that-carry-no-label.md` | 9 | 2026-11-26 (`8e96143`) | `git show bd24110:` |
| `prd/11-forgot-password.md` | 8 | 2026-11-23 (`0beaee3`) | `git show 2bcecd9:` |
| `prd/4-dev-oauth-origin.md` | 5 | 2026-10-14 (`03a7ee1`) | `git show dcb6998:` |
| `prd/22-genre-dialog.md` | 5 | 2026-11-23 (`0beaee3`) | `git show 5cb3e21:` |
| `prd/2-public-share.md` | 4 | 2026-10-16 (`6c9bd9f`) | `git show 9978805:` |
| `prd/25-even-gutters.md` | 4 | 2026-11-23 (`0beaee3`) | `git show 0475847:` |
| `prd/34-one-mark-six-roundnesses.md` | 4 | 2026-11-23 (`75bf6c3`) | `git show 6e2c568:` |
| `prd/3-welcome-greeting.md` | 1 | 2026-10-14 (`766a3c0`) | `git show 03a7ee1:` |
| `prd/53-the-keys-that-deny-the-filters.md` | 1 | 2026-11-22 (`7b9ad6a`) | **none at the site** |

**Every one of those nine pointers resolves, and resolves to the document's final revision.** Verified
by content hash rather than by eye: `git show <inline>:<path>` and `git show <parent-of-deletion>:<path>`
hash identically for all nine. ⚠️ **Five of the nine name a commit that is NOT the parent of the
deletion** (`prd/14`, `prd/22`, `prd/25`, `prd/34`, `prd/54`) **and are still correct**, because the
file was untouched between that commit and its deletion. **So "the sha is wrong" cannot be read off a
`git log` comparison — only off the content**, which is the trap for anyone who tries to audit these
by regenerating the shas.

### The inline convention is the older one, and it was superseded rather than abandoned

Its commits say so: *"Delete plan 14's PRD, and re-point what cited it"* (`8ba8fe9`, 2026-11-12),
*"Re-point the thirteen citations to two PRDs deleted yesterday"* (`8c0efb0`, 2026-11-23), *"Point the
twelve citations that named a deleted PRD with no pointer"* (`af0cb4f`, 2026-11-23), *"Delete three of
the seven PRDs, 59 citations re-pointed first"* (`0beaee3`, 2026-11-23), *"Delete prd/54, the deletion
plan 70 owed"* (`8e96143`, 2026-11-26). **The key arrived 2026-11-27, one day after the last of them**,
to stop the *rewrite* those commits performed — and the pointers they had already written were
correctly left where they were.

**Nothing is wrong with that history. What is wrong is the account of it**, in three ways:

1. **`CLAUDE.md`'s sentence is universal and the tree is not.** A session that meets
   `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` in a comment has no account of what
   it is looking at, because the only mechanism it has been told about is a table in another file.
2. **"Do not 'fix' such a citation by editing the comment" reads as forbidding the dominant form.**
   It was written against *substitution* — rewriting `prd/5` to `prd/7` across a tree, which is what
   broke thirteen pointers — and it is right about that. But read plainly, it also forbids *adding* a
   pointer beside a citation, which is exactly the repair the one dangling citation needs and exactly
   what 49 comments already carry.
3. **A third and fourth copy exist and no document mentions them.** `build_plan.md` itself holds
   **18** `git show …:prd/…` strings — **six in the key's rows and twelve in prose** — covering **16**
   of the 18 deleted PRDs (every one except `prd/3` and `prd/14`). `CHECKS.md` holds four more and
   `SPECS.md` one. So the "one row here" economy the key claims is, in that file, a row *and* a prose
   mention for ten of the twelve it does not list.

### The one citation that resolves nowhere, and why the sweep built to catch it could not

**`__tests__/sharedLibraryMapping.test.ts`:350** — `// Plan 67 / prd/53 — the row key, and the two
things it has to be.` It is a **bare number**, the file carries no pointer for it, and `prd/53` has no
key row. `prd/53-the-keys-that-deny-the-filters.md` is plan 67's, deleted 2026-11-22 in `7b9ad6a`
(*"check Z passed: plan 67 is closed, and its candidates outlive its section"*), and it reads with
**`git show d7f4397:prd/53-the-keys-that-deny-the-filters.md`**, 513 lines.

⚠️ **`af0cb4f` IS the sweep for precisely this, it ran on 2026-11-23, and its own commit message names
`prd/53` and gives `d7f4397`.** It pointed that PRD's sites in `build_plan.md`'s banner and plan 67's
entry — and missed this one, **by construction rather than by inattention**: the message states the
instrument, *"a second grep — every `prd/<n>-<name>.md` string in a tracked file, against `ls prd/`"*,
and a bare `prd/53` has no `-<name>.md` to match. **The sweep that would have caught it could not see
its shape.**

### And no test can see any of this class

`__tests__/specsPointers.test.ts`'s arm 3 bans a comment citing a path that is not there. Its
`PATH_CITATION` regex opens `(?:src|app|supabase|__tests__)/`, so **no `prd/` path has ever been
inside its 544-citation census**, and the eleven dangling paths that census exempts include none of
these 50. ⚠️ **Its exemption would also be the wrong one here.** `DELETION_MARKER` passes a sentence
containing *deleted*, *removed*, *gone*, *superseded*, *replaced* or *no longer* — and a comment
saying *"this PRD was deleted"* with no pointer and no row satisfies it while resolving nowhere.
**What resolves a `prd/N` citation is a pointer or a row, not a word**, so a `prd/` arm that reused
that exemption would pass the single real defect in the repo.

**Two instruments, blind in the same direction**: `af0cb4f`'s grep needs a filename, and
`specsPointers`' regex needs a directory prefix it does not list. Neither can see a bare `prd/53`.

---

## Success criteria

1. **How a dangling `prd/N` citation resolves is written once, names both mechanisms, and
   `CLAUDE.md`'s rule points at it rather than contradicting it.** A session meeting an inline
   pointer knows what it is; a session deleting a PRD knows which route to use.
2. **`__tests__/sharedLibraryMapping.test.ts`:350 resolves** — by whichever route q2 picks.
3. **Whatever holds criterion 2 is not a word-based exemption**, for the reason measured above.
4. **The denominator is stated: 18 deleted, two cited nowhere, 16 needing a route**, so the key's six
   rows stop reading as an incomplete census of something.
5. **No citation is edited by substitution**, and no `prd/N` number is renumbered. The 2026-11-25
   breakage is the thing this plan must not re-enact while repairing its documentation.
6. **The nine inline pointers are left alone.** They are correct, verified by content, and
   regenerating them from `git log` would replace five of nine with a different-but-equivalent sha
   for no gain.

---

## Scope

### In

- `CLAUDE.md`'s "What to build next" rule: the sentence naming the key, and the "do not fix by
  editing the comment" sentence beside it.
- `build_plan.md`'s "Deleted PRDs, and where to read them" section: its claim about what keeps
  citations resolvable, and the denominator.
- The one dangling citation in `__tests__/sharedLibraryMapping.test.ts`.
- Under q1 (a) only: a `prd/` arm, wherever q4 puts it.

### Out

- **Rewriting any of the 49 inline pointers**, in any direction, including "normalising" them to the
  parent-of-deletion sha. Criterion 6.
- **Deleting any PRD**, including the three held back on 2026-11-27 (`prd/31`, `prd/38`, `prd/56`)
  whose reasons are written and unchanged, and `prd/26`. A deletion is its own decision.
- **`build_plan.md`'s prose pointers.** Twelve of them duplicate or extend the key, which is
  `prd/89`'s subject one fact over; **this plan does not de-duplicate them**, and q3 is where the
  question of whether the key should absorb them is asked rather than answered here.
- **Bare `prd/N` citations inside `build_plan.md`'s own prose.** There are hundreds, the file is the
  register itself, and no census that scans source reaches them.
- The two deleted-but-uncited PRDs' pointers in `build_plan.md` prose. They are the only route to
  `prd/1` and `prd/29` and they stay.

---

## Constraints

1. **Anchor on quoted phrases, not line numbers.** `build_plan.md` grows by a hundred lines a
   sitting, two sessions work it at once, and plan 51 step 2's recorded failure was its own edit
   moving the four line numbers guardrail #2 cites. `prd/89` turned this into an instruction; this
   file inherits it.
2. **`prd/87` q1, `prd/89` q1 and this file's q1 are the same question asked of three documents** —
   a test over prose, a single home, or neither. **`prd/87` was signed (a): a machine-readable table
   plus a test that reads it.** Answering this one incompatibly with that is the risk, and it is a
   constraint rather than a hope.
3. **Line endings, measured in bytes** (`d.count(b'\r\n')` against `d.count(b'\n')`): `build_plan.md`
   and `CHECKS.md` are CRLF; `CLAUDE.md`, `SPECS.md` and every `prd/` file are LF. `GLOSSARY.md` is
   CRLF too, though this plan does not touch it.
4. **Never `git checkout` a source file** — `core.autocrlf=true` rewrites LF to CRLF and breaks the
   tests that slice source on `'\n}\n'`.
5. **A pointer sha is verified by content, not by derivation.** State the method where the plan
   touches one, because five of nine would fail a naive audit.
6. **Commit with a pathspec and read `git status` for the shared files immediately before.** Eight
   concurrent collisions are recorded in `build_plan.md`; the seventh's lesson is that `--only`
   protects the index and never the file.

---

## Edge cases

1. **A future PRD deleted while cited nowhere.** `prd/1` and `prd/29` are that case today. A test
   asserting *"every deleted PRD has a row"* would be **wrong** — the obligation attaches to a
   citation, not to a deletion. Any arm written here is over citations.
2. **A number deleted and later re-used.** None today: the 18 deleted numbers and the live `prd/` files do not
   intersect (measured 2026-12-19, before this file was added). A re-use would make a live file shadow a deleted one, and a `prd/` arm that
   checks `existsSync` first would silently pass. Worth a sentence, not a mechanism.
3. **Citations inside `supabase/migrations/`.** Three of the 50 are there, and `specsPointers` skips
   that directory on purpose (an append-only dated record describes the schema at the moment it ran).
   A `prd/` arm inherits that hole unless q4 says otherwise — and inheriting it is defensible, since
   a migration's citation is historical by nature.
4. **A citation in a `.md` file under `docs/`.** The census found none, but `docs/research/` and
   `docs/history/` both cite plan numbers freely and a future reading could cite a PRD. An arm scoped
   to `.ts`/`.tsx` would not see it.
5. **The two later bare `prd/54` references in `announcedControls.test.ts`** (:67 and :220) resolve
   through that file's own header 60 and 213 lines up. A proximity rule would flag them; a
   same-file rule would not. **They are not defects** — a reader of a test file has its header — so
   any arm must be same-file, not same-block.
6. **`prd/53`'s own `build_plan.md` sites were pointed by `af0cb4f` and plan 67's section has since
   been compressed.** Check the pointer survived that compression before claiming the number is
   covered anywhere at all.
7. **A test over citations goes red the day a PRD is deleted, until its route lands.** That is the
   intended red — the same cost `prd/87` q4 took on deliberately for `docs/layout.md` — but it must
   be stated, because the next deletion will meet it.
8. **The shas depend on history not being rewritten.** This repo has twice decided not to rewrite
   shared history under a live session (`a0f0f8e`, and again at the sixth collision), so the
   pointers are stable for the same reason the collisions were left standing.

---

## Open questions

**q1, asked alone as a step-0 gate: what holds the route from a dangling `prd/N` citation to its
document?** Nothing below is written until this is answered.

- **(a) A test, plus the documentation.** Extend the census to `prd/` paths and bare `prd/N`
  citations: every one resolves to a live file, an inline `git show` pointer in the same file, or a
  key row — **and the exemption is a pointer or a row, never a word.** **Recommended.** It is the
  only answer that catches the next survivor, and the survivor it would have caught is not
  hypothetical: `af0cb4f` ran the hand sweep, named `prd/53` in its own message, and missed this site
  anyway. The cost is one arm and the red described in edge case 7.
- **(b) Documentation only.** Name both mechanisms, state the denominator, fix the one citation,
  write no test. Cheapest, and it leaves the next bare citation to the next hand sweep — which is
  the arrangement that produced the defect.
- **(c) The repair alone.** Fix `sharedLibraryMapping.test.ts`:350 and change no document. **A live
  option**, on the ground that one dangling citation in 50 is a good hit rate for a convention and
  that `CLAUDE.md` is already 85% rules by measurement. It accepts that the rule keeps describing a
  mechanism the tree mostly does not use.

**q2 — which route does the one dangling citation take?** (a) An inline pointer in that test's
comment, matching all 49 of its neighbours. (b) A `prd/53` row in the key, matching what `CLAUDE.md`
says. (c) Both. **Recommended: (a)** — the file is the only citation site, the pointer belongs where
the reader is, and it is what the other 49 do; but note it is the form the "do not fix by editing the
comment" sentence appears to forbid, which is why q5 exists.

**q3 — does the key stay as six rows, or absorb the other ten?** (a) Stays, with one sentence saying
what it is: the route for deletions **from 2026-11-27 on**, the earlier ones being pointed at their
sites. (b) Absorbs all sixteen, so one table answers every number and the inline pointers become
redundant-but-harmless. **Recommended: (a)** — (b) writes ten rows whose only reader is a session
that could have read the comment it was already looking at, and `prd/89` is the plan that owns
duplication inside this file.

**q4 — under q1 (a), where does the arm live?** (a) In `__tests__/specsPointers.test.ts`, beside the
census it extends, sharing `commentSentences`. (b) Its own file. **Recommended: (a)** — the hole is
in that file's regex and the fix belongs where the hole is; `prd/36` q6's two-commit convention
covers landing it separately.

**q5 — does `CLAUDE.md`'s "Do not 'fix' such a citation by editing the comment" get amended?** It is
right about substitution and wrong about addition, and q2 (a) is an edit to a comment. (a) Amend it
to ban *substitution* explicitly and permit *adding a pointer*. (b) Leave it and let q2 (b) keep the
repair out of comments entirely. **Recommended: (a)**, because 49 comments already carry what (b)
would pretend is forbidden.

**q6 — what goes into `build_plan.md`'s "Standing lessons"?** (a) One entry: **a sweep's instrument
decides what it can find, and two of this repo's cannot see a bare `prd/N`** — `af0cb4f`'s grep needs
`-<name>.md`, `specsPointers`' regex needs a directory prefix it does not list. (b) Also the ninth
form of the headline lesson, that a measurement arguing *for* its subject is still a hypothesis.
(c) Neither; the PRD holds it. **Recommended: (a) and (b)** — (b) is where the sitting's actual cost
went, and the lesson section is the only place a cleared session reads it.

**q7 — what is the check?** **There is none, under any answer.** The subject is two documents and one
comment; q1 (a)'s gate is `npx jest`, q1 (b)'s and (c)'s are a grep and a `git show`, and all three
are mechanical — plan 83's precedent and `prd/89`'s. **`CH` stays free.** Accept or override.

---

## Implementation plan

**Step 0 — the gate.** Ask q1 alone. Nothing below is written until it is answered. Under (c) only
step 2 runs and the plan closes there.

**Step 1 — the documentation, in one commit** (q1 (a)/(b)). `build_plan.md`'s key section gains: the
denominator (18 deleted, two cited nowhere, 16 needing a route), the sentence q3 chooses, and a named
account of the inline convention with its date and the commits that performed it. `CLAUDE.md`'s rule
is re-pointed to name both mechanisms and, under q5 (a), to ban substitution rather than editing.
**Quoted phrases as anchors, not line numbers** (constraint 1), and both files written back in their
own line endings, measured in bytes.

**Step 2 — the one repair** (lands under every answer, including (c)).
`__tests__/sharedLibraryMapping.test.ts`:350 gets the route q2 picks. **The pointer is
`d7f4397`, verified by content this sitting (513 lines), not regenerated** — and the commit says it
was verified that way, because constraint 5 is invisible to any reader who recomputes it.

**Step 3 — the `prd/` arm** (q1 (a) only). Extend the census per q4: `prd/N-name.md` paths *and* bare
`prd/N` citations, same-file pointer resolution (edge case 5), `existsSync` for live files, the key's
rows parsed out of `build_plan.md` rather than hardcoded — the same self-extending shape
`whereToReadAnchors()` already uses, so a new row extends the test by itself. **Derive the expected
figures on paper first** — 769 `prd/N` citations in the tree, of which 719 name a live file or a key
row, 50 name neither, 49 of those 50 are pointed and one is not — then write the arm, never the reverse.

**Step 4 — the mutations** (q1 (a) only). Reintroduce each defect separately and record in the test's
header which assertion caught it, naming any survivor: delete the `prd/53` pointer; delete one key
row; point a citation at a sha that does not contain the file; add a comment citing a deleted PRD
with a *deletion word* and no pointer (**the one that must fail** — it is `DELETION_MARKER`'s
exemption applied to this class, and if it passes, the arm reproduces the hole it was written to
close); and break the regex so the census empties, which the floor assertion must catch.

**Step 5 — bookkeeping.** `build_plan.md` compressed to one line with its date, the "One PRD per
sitting" block advanced to round fifty-three, and the letter line left at `CH` with q7's reason
written beside it rather than assumed.
