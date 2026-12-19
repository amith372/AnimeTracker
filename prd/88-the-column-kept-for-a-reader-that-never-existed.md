# prd/88 — The column kept for a reader that never existed

**Plan 88. Round fifty's pick, written 2026-12-15.** Found by the twelfth non-code sitting's sweep
of the fourth surface (`PRODUCT.md`, `PLAN.md`, `GLOSSARY.md`, `DESIGN.md`), which reached it
sideways: `GLOSSARY.md` said "**one** of six fixed codes" where the live field is a set, and chasing
that sentence into `SPECS.md` found the Data model saying the same thing — about a column nothing
writes and nothing reads.

## SIGNED OFF 2026-12-19 — q1 (a), the rest as recommended

**q1 (a) — drop it.** The one question here with no `Recommend` line, so it was **put back to the
user rather than read as one**; (c), declining, was offered as the live option this file says it is.
**q2 (a)** proceed on the paper argument, named as a paper argument in the migration's header.
**q3 (a)** the migration comment and `SPECS.md`'s Data model entry. **q4 (a)** — which this file
recommends *specifically under q1 (a)* — `drop_reasons` described alone, with no sentence about the
column that is gone. **q5 (b)** the taste-fingerprint sentence says a *set* feeds the profile.
**q6 (b)** the replay dependency stated in the new file's header. **q7 (a)** so `CG` is **spent**
and returns nothing.

**Every premise above held on re-measurement (2026-12-19) and two figures around it did not.**
**The promise lives in THREE places, not the two the Problem section counts** — `src/domain/
dropReason.ts`:36-40 repeats it verbatim, found by grepping the phrase rather than by working this
file's list. It was corrected with the other two, notwithstanding Scope → Out, whose stated reason
covers that file's *code* and not a false sentence in its *comment*; no behaviour moved, so
criterion 5 holds. **And q1 (a)'s own cost figure was off by one** — five migrations were already
pending on the remote, measured before the question was asked, so this one is the **sixth**.

**All four steps landed the same day.** Gate: `npx tsc --noEmit` clean, `npx jest` **2,012 in 124
suites green — the count did not move.** What is left is check `CG`.

---

**Status: SIGNED OFF AND BUILT. Originally: AWAITING SIGN-OFF.** No code may be written against this file until every question below
is answered. Seven questions, **q1 asked alone as a step-0 gate**, and **q1 (c) — declining — is a
live option rather than a formality**, because this repo has already decided twice that an unread
column on a user table is correct.

---

## Problem

`series.drop_reason` was added 2026-10-19 (`20261019020000_series_drop_reason.sql`:33): one `text`
column, `check (drop_reason in ('BORING', 'REPETITIVE', 'STORY', 'CHARACTERS', 'TOO_LONG',
'LOST_INTEREST'))`. Plan 40 replaced it on 2026-11-25 with `drop_reasons jsonb` — a non-empty,
de-duplicated array — backfilled every single reason into a one-element set, and rewrote `add_series`
to read `payload->'drop_reasons'`.

**It did not drop the old column, and said why, in the migration's own prose**
(`20261125000000_series_drop_reasons.sql`:67-69):

> The old column is deliberately **left in place and no longer written** — it is dropped in a later
> migration once the deployed web build has moved, which is a month behind and still reads it.

**Three things are wrong with that sentence, and they compound.**

1. **No code in this repo reads `series.drop_reason`.** Measured 2026-12-15 across `src/`, `app/`
   and `supabase/functions/`: zero hits for the singular name once `drop_reasons` is excluded. The
   only mention in the whole test suite is `__tests__/sharedLibraryFunction.test.ts`:80, which
   asserts its **absence**. So "still reads it" was not true of the tree the day it was written —
   the web build and the native build resolve one `AnimeRepository.ts`, and plan 40 step 3 changed
   it for both at once.
2. **There is no deployed web build to be a month behind.** The Render static site is the one item
   still owed from Phase 12 — `CLAUDE.md`'s Build phases says so, and `build_plan.md`'s "What is
   still owed" has carried it unverified since 2026-08-12. The condition the column waits on cannot
   arrive, because the thing it waits for does not exist.
3. **The later migration was never written, and nothing tracks it.** It is not a step in any plan,
   not a check in `CHECKS.md`, and not an entry in `build_plan.md`'s register. **The promise lives in
   exactly two places, and the second is a test header** — `__tests__/dropReason.test.ts`:7-8 repeats
   it verbatim ("backfill, stop writing, drop it in a later migration once the deployed web build has
   moved") as its stated reason for pinning the new migration rather than the old one. Its
   *conclusion* is right and its *premise* is the false one, which is the harder shape to catch: the
   test is correct, and correct for a reason that is not true.

**And the documentation went the other way.** `SPECS.md`:47 — the Data model, which `CLAUDE.md`'s
pointer table names as the authority on what a `series` row holds — still describes `drop_reason`,
"one of six codes … set from the chips on the Dropped path", with no mention of `drop_reasons`
anywhere in the file. `SPECS.md`:90 repeats the singular in the taste-fingerprint paragraph. So a
session reading the authority to learn what a `series` row holds is told to write the dead column.
(`GLOSSARY.md` said it too and **was corrected 2026-12-15**, in the sitting that wrote this file; it
is listed under Scope → Out for that reason.)

**Why this is not plan 86.** `prd/86` is `user_library_meta.last_sync_at`: a column **written twice
and read never**, with a live write path to decide about. This one is **neither written nor read** —
a decommission left half-done, with a false premise holding it open. `prd/86`'s own Scope → Out says
*"Dropping `updated_at`, which is also unread. Not measured, not this column, and a second column is
a second plan."* **This is that second plan**, measured, and it is a different column from
`updated_at` as well.

**Why it matters at all, stated honestly.** Nothing is broken for a user today. The cost is three
documented hazards, and the PRD should be read as pricing them rather than as reporting an outage:

- **A session told to write the dead column.** `SPECS.md` is read on demand by every session that
  needs the data model, and it names `drop_reason` as the field. The failure mode is a write that
  lands in a column nothing reads — silent, and invisible to every test, which is the class the
  seventh and eleventh non-code sittings both found and a mutation already proved green.
- **A `check` constraint that can still reject a write.** The old column's constraint is live. Any
  code or migration that does write it is bound by a six-value list that `src/domain/dropReason.ts`
  is no longer pinned to — `__tests__/dropReason.test.ts` pins the domain codes to **a** migration's
  check, and if the two lists ever diverge the dead column is the one holding the stale copy.
- **A promise in prose, which is the surface nothing sweeps.** Whatever q1 answers, the fix for
  *that* is to move the promise somewhere a sweep reaches, or to discharge it.

---

## Success criteria

1. **`series.drop_reason`'s status is a decision, recorded where a session will meet it** — not a
   sentence inside an applied migration. Under every answer to q1, including the decline.
2. **`SPECS.md`'s Data model names the field the app actually writes.** One entry, `drop_reasons`,
   saying it is a set, that any non-empty combination of the six codes is legal, and what order it
   is held in. `SPECS.md`:90's singular corrected in the same pass.
3. **No orphaned promise.** The `20261125000000`:67-69 sentence either comes true, or is corrected in
   place to say what was actually decided — DDL untouched, per the rule `20260812000000`:19-27 sets
   for an already-applied file.
4. **The decision is falsifiable from the repo.** Whatever q1 answers, a reader can tell from the
   tree whether it was carried out, without asking the database.
5. **No behaviour changes.** No screen, no domain module, no Edge Function, and no user-visible
   string moves under any answer. If an answer requires one, it is the wrong answer to this PRD.

---

## Scope

**In:** `SPECS.md`'s Data model entry and its §7 taste-fingerprint sentence; the
`20261125000000_series_drop_reasons.sql` comment block at :63-72; `__tests__/dropReason.test.ts`'s
header comment at :7-8 (**comment only — no assertion and no constant**); **one migration only under
q1 (a)**, written and not pushed; `build_plan.md`'s register entry and this plan's heading.

**Out, each with a reason:**

- **`src/domain/dropReason.ts` and every screen.** The app has been correct since plan 40 step 3.
  This plan changes no TypeScript at all under any answer — and an answer that wants to is out of
  scope by criterion 5.
- **`GLOSSARY.md`'s Drop reasons entry.** Already corrected 2026-12-15 by the sitting that wrote
  this file, as part of the fourth-surface repair, because it was a one-sentence documentation fix
  of the kind `CLAUDE.md` says needs no PRD. It is named here so the next reader knows it is done
  and does not fix it twice — `prd/41`'s don't-double-fix rule.
- **`user_library_meta.last_sync_at` and `updated_at`.** Plan 86's and nobody's respectively.
  Folding either in makes a one-column plan a three-column one, which is the standing lesson.
- **`series.deleted_at`.** The migration's own analogy, and genuinely different: it is **read** —
  `supabase/functions/shared-library/index.ts` filters `is null` on it. Six false sentences about it
  were fixed 2026-12-14 (the eighth non-code sitting). It is this plan's precedent, not its subject.
- **`privacy_notice_accepted_at`.** The second precedent, write-only *on purpose* and documented at
  `AnimeRepository.ts`:604-607. Same reason.
- **Actually pushing any migration.** The remote has been behind before and the user declined a push
  on 2026-12-02 for a stated reason. A migration written here is written and left; whether it is
  pushed is theirs, and step 4's check says so.
- **Asking the database anything.** There is no dev or staging database and the user cannot run SQL
  (`build_plan.md`'s standing constraints), so no step may require reading the live schema. Whether
  the old column still holds any non-null value is therefore **unknowable from here** — see
  edge case 3, which is why q2 exists.

---

## Constraints

- **The old column may hold data this repo cannot see.** The backfill ran `where drop_reason is not
  null and drop_reasons is null`, so every value it held was copied forward — but only for rows that
  existed when it ran. Nothing has written the column since, so no row can have acquired a value
  it did not already have. That reasoning is sound on paper and still cannot be confirmed against the
  database from here.
- **`20260812000000`:19-27's rule binds an applied migration:** comments may be corrected in place,
  DDL may not. A change to what the column *is* needs a new file, which is why q1 (a) is a migration
  and q1 (b)/(c) are not.
- **A `drop column` is irreversible and the remote may be behind.** If the push lands on a remote
  that has not yet applied `20261125000000`, the backfill and the drop arrive in the same push and
  the order within it is the file order — which is correct, but only because the timestamps sort
  that way. Worth stating rather than assuming.
- **No new dependency, no Edge Function touched, no screen changed, no domain logic moved.**
- **A check whose subject is a document is not written** (`CLAUDE.md`). So the documentation steps
  hand over no letter, and **`CG` is claimed conditionally: only q1 (a) produces a check at all.**
  Under (b) and (c) the letter returns unspent.

---

## Edge cases

1. **A row written between the backfill and the drop.** Impossible by construction — no code path
   writes the singular column — but the drop migration should still not assume it. A `drop column`
   needs no such guard; a *rename*-to-archive answer would.
2. **A re-run of `20261125000000`.** It is idempotent (`add column if not exists`, and the backfill's
   double condition). If the old column is dropped by a later file, re-running the earlier one fails
   on `set drop_reasons = jsonb_build_array(drop_reason)` — a column that no longer exists. Supabase
   does not re-run applied migrations, so this only bites a fresh-database replay from zero.
   **That replay is the real edge case here** and q6 asks about it directly.
3. **The column holds a value `drop_reasons` does not.** Only possible if a row was written outside
   this repo. Unknowable from here (Scope → Out), so an answer that silently discards the column's
   contents should say it is doing that rather than imply it has checked.
4. ~~**`__tests__/dropReason.test.ts` pins the domain codes to a migration's `check`.**~~
   **VERIFIED 2026-12-15, and it is not an edge case: the test is unaffected by every answer.** Its
   `MIGRATION` constant (:43) names `20261125000000_series_drop_reasons.sql`, the new file, and it
   was re-pointed there by plan 40 itself. Dropping the old column takes nothing it reads. **What it
   does carry is the false premise** (:7-8) — which is why step 3 names this file as well as the
   migration, and why criterion 3 says "no orphaned promise" rather than "no orphaned sentence".
5. **`__tests__/sharedLibraryFunction.test.ts`:80's `not.toContain('drop_reason')`** passes today and
   under every answer, since the string is a substring of `drop_reasons` and the function must
   contain neither. Named so a later reader does not "fix" the assertion into the plural and weaken
   it.
6. **Declining and then forgetting.** The failure mode of q1 (c) is that this file is deleted, the
   migration's prose still promises a drop, and the next sweep finds the same thing again. Which is
   why (c) is not free: it owes criterion 3's comment correction too.

---

## Open questions

**q1, asked alone as a step-0 gate: what should happen to `series.drop_reason`?** Nothing else here
can be answered first, and the three answers share almost no work.

(a) **Drop it.** A new migration, `drop column if exists drop_reason`, written and not pushed; the
`20261125000000`:67-69 prose corrected to say the promise was kept and when. **The strongest answer
if the column is genuinely dead, and the measurement says it is** — no reader in the repo, and no
deployed consumer to protect. Cost: a fifth or later migration pending on a remote the user has
already declined to push once, and an irreversible DDL change whose data this environment cannot
inspect first.

(b) **Keep it, and document it as residue.** No migration. The prose at :67-69 corrected to say the
condition it names cannot arrive, and the column recorded as a deliberate leftover — the shape
`deleted_at` and `privacy_notice_accepted_at` already have here. **Cheapest, reversible, and it
discharges the orphaned promise without touching DDL.** Cost: the live `check` constraint stays, and
so does the thing that makes a future divergence possible (hazard 2 above).

(c) **Decline the whole plan.** Correct `SPECS.md` alone — which is criterion 2 and is owed under
every answer — and leave the column and the migration's prose exactly as they are. **Offered as a
live option**, because this repo has twice decided an unread column on a user table is correct, and
because nothing is broken for a user. Cost: the promise stays orphaned, and criterion 3 is not met —
so a session sweeping prose finds it again, which is case 6.

**q2 — does the decision need to know whether the column holds data?** It cannot be answered from
here (no SQL editor, no staging database). Either (a) proceed on the paper argument that the backfill
copied everything and nothing has written since — which this file believes and states as reasoning,
not as verification — or (b) make q1 (a) wait on a user-run SQL read, which puts a blocking,
unrunnable-from-here step in front of a two-line migration. Recommend (a), and say in the migration's
own header that it is a paper argument.

**q3 — where does the decision get recorded so a sweep reaches it?** The migration's prose is where
this promise died. Options: (a) the migration comment **and** `SPECS.md`'s data-model entry, (b) those
two plus a line in `build_plan.md`'s register, (c) a test that asserts the column's absence (only
coherent under q1 (a), and it would have to read the migrations, not the database). Recommend (a) —
`SPECS.md` is the document a session actually opens for the data model, and the register already
carries this plan's entry.

**q4 — should `SPECS.md`'s entry name the dead column at all?** (a) Describe `drop_reasons` only, (b)
describe `drop_reasons` and add that `drop_reason` is a dropped/leftover predecessor. Recommend (b)
under q1 (b)/(c) — `CLAUDE.md`'s convention is that naming what a field replaced is often the most
useful line, and an unmarked absence teaches nothing — and (a) under q1 (a), where the column is gone
and a sentence about it is the dead-path citation that convention bans.

**q5 — what does `SPECS.md`:90's taste-fingerprint sentence become?** It says the fingerprint carries
"`drop_reason` and a coarse drop point". The fingerprint reads the **set**. (a) Change the name only,
(b) change the name and say a set of reasons is what feeds the profile. Recommend (b): the singular
there is what made the Data model entry look consistent with itself.

**q6 — does a fresh-database replay from zero matter?** Under q1 (a), replaying every migration in
order on an empty database runs `20261125000000`'s backfill *before* the new drop, so it works. But
if anyone later reorders or squashes, the backfill references a dropped column. (a) Ignore it —
nothing in this repo squashes migrations and `supabase db reset` replays in filename order, (b) make
the drop migration's header state the dependency explicitly. Recommend (b): it is one sentence and it
is exactly the kind of thing that is obvious now and invisible in six months.

**q7 — what is the check, if there is one?** Under q1 (a) the only honest check is the user pushing
the migration and the app still working on the Dropped path — reasons still save, still show, still
reach the taste profile. Under (b) and (c) the subject is documents and **no check is written**, per
`CLAUDE.md`. So: (a) claim `CG` conditionally, spending it only if q1 is (a), or (b) claim nothing
now and take the next free letter later. Recommend (a) — the `BK`/`BM`/`BN`/`BZ`/`CB`/`CC`/`CD`/`CE`/`CF`
precedent for a letter claimed by an unsigned plan, with the letter returning unspent if q1 is not (a).

---

## Implementation plan

**Step 0 — q1, and nothing else.** No file is touched until q1 is answered. Under (c), steps 2 and 3
are all that run and the plan closes with them.

**Step 1 — the migration (q1 (a) only).** A new file,
`supabase/migrations/<ts>_drop_series_drop_reason.sql`: `alter table public.series drop column if
exists drop_reason;`, plus a header saying (i) the column was replaced by `drop_reasons` on
2026-11-25 and backfilled, (ii) that no reader exists anywhere in the repo, measured, (iii) q2's
paper argument named as a paper argument, and (iv) q6 (b)'s replay dependency on
`20261125000000` running first. Written, applied nowhere.

**Step 2 — `SPECS.md`, and it is owed under every answer.** Rewrite the Data model entry to
`drop_reasons` per q4, and `SPECS.md`:90's sentence per q5. This is criterion 2 and the only step
that is unconditional.

**Step 3 — the orphaned promise, in both of its places.** Correct `20261125000000`:67-69 to say what
was decided and when — comment only, DDL untouched. Under (a) it says the drop landed and names the
new file; under (b) and (c) it says the condition it named cannot arrive and the column is residue by
decision. **And correct `__tests__/dropReason.test.ts`:7-8 in the same step**, which repeats the same
premise as its reason for pinning the new migration: the reason survives unchanged (the new
constraint is the one the app writes through), so only the false clause about a deployed web build
goes. No assertion in that file changes, and the test count must not move.

**Step 4 — bookkeeping and the check.** This plan's heading, the register entry, and under q1 (a)
only, check `CG` written into `CHECKS.md` with the letter heading advanced in the same commit (the
rule the eleventh non-code sitting added after breaking it by its own hand). Under (b)/(c), `CG`
returns unspent and this step is the heading and the register alone.

**Gate, every step:** `npx tsc --noEmit` clean and `npx jest` green. No step of this plan should move
the test count — if one does, something outside its scope was touched.
