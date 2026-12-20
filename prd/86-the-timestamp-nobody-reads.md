# prd/86 — the timestamp nobody reads

**Round forty-eight's pick, written 2026-12-14. ✅ SIGNED OFF AND BUILT 2026-12-20 — q1 (b), all
seven questions as recommended, every step this plan has under that answer.** The column stays,
written on purpose and read by nothing on purpose. **(a) dropping it, (c) declining and (d) giving
it a reader were each live and none was taken.** q3 option 3 (both code and spec), q4 yes, q5 no
test, q6 `updated_at` out as an unmeasured pool line, q7 option 1 — **no check, so `CE` is spent as
a claim with no body ever written**, the `BN` precedent, and `CH` stays the next free letter.

> ## ⚠️ FOUR THINGS MOVED BETWEEN WRITING AND SIGN-OFF. THE CORE FINDING HELD; ONE CLAIM BECAME FALSE.
>
> **1. The near-synonym stopped being hypothetical — two days after this file was written.** Plan 76
> step 1 shipped `src/domain/malLinkLoss.ts` **one letter** from the existing
> `__tests__/malLinkLost.test.ts`, and was renamed rather than committed **only because this PRD had
> been read the day before**; `src/domain/sweepDropout.ts`:11 now cites `prd/86` by name for the
> class. So criterion 2 — the one thing this plan "must not finish without" — was right to be
> insisted on under every answer, the decline included.
>
> **2. `SPECS.md`'s bullet was wrong in BOTH directions, which q4 as written did not reach.** It
> named `last_sync_at`, the one column nothing reads, and named **neither `privacy_consented_at` nor
> `privacy_notice_version`** — the two every privacy gate compares — anywhere in the file. The
> corrected bullet lists all seven columns by whether anything reads them.
>
> **3. "A migration here would be the FIRST pending" is now FALSE — it would have been the SEVENTH.**
> Six are unpushed since the 26/26 push of 2026-12-06, including plan 88's own DROP migration, whose
> check `CG` is push-gated as well. **This materially changed (a)'s price**, since (a) was the only
> answer whose check depended on an act of the user's, and it would have stacked behind another.
>
> **4. Three figures drifted for the third time, and none changes the finding** — the writes are
> `AnimeRepository.ts`:**646** and :**820**, the spec sentence was :**88**, the records-value
> precedent is at :**632-633**. A stale citation is a repair; a stale fact is a retirement; these
> stayed the first kind, three times running.
>
> **Also: plan 88 is not the precedent it appears to be.** It dropped a dead column on 2026-12-19
> and `prd/88` separates the cases in terms — that column was *neither written nor read*, this one is
> written twice with a live write path to decide about. Seven questions, **q1 asked
alone as a step-0 gate** — it decides whether this is a deletion, a rename, a documented records
value or a new screen reader, and those four do not overlap. **q1 (c) is DECLINING, offered as a
live option rather than a formality**, because this repo has already decided once that a write-only
column on this very table is correct. Check `CE` claimed. **No new dependency, no Edge Function
touched, no domain logic moved, and under three of the four answers no screen changes at all.**

> ## ⚠️ THE ENTRY'S FRAMING IS INCOMPLETE, AND THE CORRECTION IS WHY THIS IS A PRD AND NOT A LINE
>
> The candidate in `build_plan.md`'s "What is still owed" is titled *"`user_library_meta.last_sync_at`
> is written in two places and read in none"*, found by round forty-three on 2026-11-29. **Every
> clause was re-measured against the tree on 2026-12-14 before this file was written. The core
> finding holds. Three things around it did not.**
>
> 1. **Every figure in it had drifted, and none of the drifts changes the finding.** The writes are
>    `AnimeRepository.ts`:**620** and :**794**, not :530 and :631; the grep returns **ten** hits, not
>    six; the spec sentence is `SPECS.md`:**81**, not :72. Corrected in the entry. A stale citation is
>    a repair; a stale fact is a retirement; these were the first kind.
> 2. **"The cron path writes no timestamp anywhere" is now FALSE, and that is the find.** Plan 81's
>    `20261211000000_sweep_rotation.sql` added `mal_accounts.last_swept_at` and
>    `series.last_swept_at`, stamped by `mal-monthly-sync` at `index.ts`:330 and :355. That migration's
>    own header says, in terms, that *"when was this account last looked at" is a question worth being
>    able to answer*. **So the repo now has a column that genuinely means "when the sweep last ran" —
>    and `user_library_meta.last_sync_at`, which does not mean that, sits beside it with no reader.**
>    The defect is sharper than the entry's title: not a dangling write, a **near-synonym**.
> 3. **The entry cites guardrail #6's `user_metadata.mal_user_id` as the precedent, and there is a
>    nearer one pointing the other way.** `user_library_meta.privacy_notice_accepted_at` is on this
>    same table, is written on both consent branches, is read by nothing, and that is **deliberate and
>    documented**: `AnimeRepository.ts`:604-607 says it is "a records value with no reader, and
>    selecting a column no gate consults would only invite one." So "written and never read" is not by
>    itself a defect in this repo. **q1 exists because of that sentence.**
>
> **What the entry got exactly right** is that it reaches three layers — a client repository, a
> migration and `SPECS.md` §6 — and that folding it into plan 76 would have made a one-screen plan a
> three-layer one. That reasoning is why it waited, and it is still correct.

## Problem

`user_library_meta.last_sync_at` (`20260812000000_direct_postgres.sql`:114) is written in two places
and read in none.

**The two writes.** `markInitialImportComplete()` (`AnimeRepository.ts`:615-620) stamps it alongside
`initial_import_completed_at` at the end of onboarding import — called twice, from
`app/onboarding/import.tsx`:101 and :148. `markLastSync()` (:791-795) stamps it alone, from
`app/onboarding/new-shows.tsx`:199, which is the "Check for new seasons" flow. The two differ
deliberately: the first throws on error because the onboarding gate depends on it, the second is
best-effort and discards the result, because failing to record when we last looked must not fail a
sync that already inserted.

**The absence of a read.** `fetchLibraryMeta` (:570-582) selects exactly three columns —
`initial_import_completed_at`, `privacy_consented_at`, `privacy_notice_version` — and the domain type
`LibraryMeta` has exactly those three fields. `last_sync_at` is not selected, not mapped, and not
reachable from any screen. A full-repo grep returns ten hits: two writes, two of their own comments,
the column definition, `SPECS.md`:81, and three in `prd/62` (the PRD that found it and chose not to
take it).

**Why it matters now rather than in November.** Plan 81 gave the server-side sweep its own
timestamps. A session or a person who next wants "when was this library last checked against MAL"
has two plausible columns to reach for, on two different tables, with the similar-sounding name
being the one that means *"when the user last pressed a button"* and holds no value anyone can read.
`prd/52` q1 — has the monthly-sync cron ever fired at all? — is the question this confusion sits
directly on top of, and its answer is now **recorded** in `mal_accounts.last_swept_at` while being
**unreadable from here**, the user having no SQL editor.

**What is NOT wrong with it.** Nothing is broken, nothing crashes, no user sees anything, and the
two writes cost one upsert each on paths that are already doing a round trip. This is a clarity
defect with a records-keeping question attached, which is exactly the class where the decline is a
real answer.

## Success criteria

1. **After this plan, `user_library_meta.last_sync_at` is one of three things and it is obvious
   which from reading the code: deleted, documented as a deliberate records value, or read by
   something.** No fourth state, and in particular not "still ambiguous but now mentioned in a PRD".
2. **Whichever answer q1 takes, the near-synonym problem is addressed in writing.** A comment or a
   `SPECS.md` sentence must make it impossible to reach for the wrong one of
   `user_library_meta.last_sync_at` and `mal_accounts.last_swept_at` — naming the other by path, with
   what each actually means. This criterion is satisfiable under **every** answer including the
   decline, and it is the one thing this plan must not finish without.
3. **No behaviour change on any screen** unless q1 is answered (d). Under (a), (b) and (c) a user
   sees nothing different, and the check says so rather than asking them to look for a change that
   is not there.
4. **No migration unless q1's answer needs one**, and if it does, it is written and **not pushed** —
   the standing position, with the remote at 26/26 as of 2026-12-06 and a push being the user's act.
5. **`npx jest` and `npx tsc --noEmit` both green, with the test count stated.** If a column is
   dropped, `__tests__/persistedQueries.test.ts`'s pinned `LibraryMeta` key set must be unaffected —
   verified by reading it, because the column is not in that type and the test should therefore not
   move at all. A test that changes here is a signal that something was misunderstood.

## Scope

**In:** `src/repositories/AnimeRepository.ts` (the two writes, their comments, and the `LibraryMeta`
doc block); one migration **only under q1 (a)**; one `SPECS.md` §6 / data-model sentence; the pool
entry marked promoted; `app/onboarding/new-shows.tsx`'s call site, only if q1 (a) removes what it
calls.

**Out, each with a reason:**

- **`mal_accounts.last_swept_at` and `series.last_swept_at`.** Plan 81's, built, stamped and
  correct. This plan reads them to *name* them and changes neither.
- **`prd/52` q1 (has the cron ever fired).** Answering it needs the SQL editor nobody here has; this
  plan makes the question easier to ask and does not ask it.
- **`privacy_notice_accepted_at`.** The sibling records value, deliberately write-only and already
  documented. It is this plan's precedent, not its subject — and widening to it would make a
  one-column plan a two-column one, the standing lesson.
- **Any new screen showing a sync time**, unless q1 is answered (d). There is **no date formatter
  anywhere in `app/` or `src/`** — verified 2026-12-14, zero hits for `toLocaleDateString`,
  `toLocaleString`, `Intl.DateTimeFormat`, `date-fns` and `dayjs` — so a visible timestamp is a new
  formatting surface, a relative-time decision and an i18n question, not a label. q1 (d) prices that
  honestly rather than hiding it.
- **Giving the cron a `user_library_meta` write.** It would make one column mean two things, which is
  the confusion this plan exists to end.
- **Dropping `updated_at`**, which is also unread. Not measured, not this column, and a second
  column is a second plan.

## Open questions

**q1, asked alone as a step-0 gate: what is `last_sync_at` for?** Nothing else in this file can be
answered first, and the four answers share almost no code.

(a) **Delete it.** A migration dropping the column, both writes stripped, `markLastSync()` deleted
outright and its one call site removed, the `SPECS.md` sentence corrected. **The strongest answer if
the column is genuinely dead**, and the one guardrail #6's `user_metadata` precedent points at: that
field was *written* null rather than left to drift. **Costs:** a migration the user must push, and it
is irreversible in the sense that any later "when did you last check" feature starts from no history
at all — every account's value resets to null the day someone wants it.

(b) **Document it as a records value and change nothing.** The `privacy_notice_accepted_at`
precedent, applied: a doc comment on both writes saying it is written on purpose, read by nothing on
purpose, and what it means — plus criterion 2's disambiguation against `last_swept_at`. **No
migration, no behaviour change, no test change.** Cheapest, keeps the history accruing, and leaves
a column that a reader must take on trust.

(c) **Decline outright — do nothing but close the entry.** A live option. The argument: nothing is
broken, the column costs one field in an upsert already being sent, and this repo has decided once
already that an unread column on this table is correct. **The argument against it is criterion 2**:
the near-synonym arrived in December and nothing anywhere names it, so the decline leaves the one
part of this that can actually mislead somebody.

(d) **Give it a reader.** Show "last checked" somewhere — the Account screen is the only plausible
home. **This is the big one and it is priced, not hinted at:** a date formatter where there is none,
a relative-vs-absolute decision, a what-does-null-say decision, and a screen check. It also exposes
the misnaming to users rather than resolving it, since the value means "when you last pressed a
button", not "when your library was last checked" — so (d) almost certainly needs a rename beside it.

**Recommended: (b).** It satisfies every criterion, needs no migration and no push, keeps whatever
history the column has, and spends the sitting on the part that can mislead a reader rather than on
a drop that buys a cleaner schema and nothing else. (a) is a close second and the right answer if
you would rather the schema carry nothing unread.

**q2. If (a): does `markLastSync()` go, or does it stay and stamp something else?** The function is
the additive sync's only bookkeeping. Option 1: delete it and its call site — the honest reading of
(a). Option 2: keep the function and have it stamp nothing, which is absurd. Option 3: keep the call
site and point it at a new column that means what the name says. **Recommended: option 1**, because
(a)'s whole premise is that nothing needs this value.

**q3. Where does criterion 2's disambiguation live?** Option 1: a comment on both writes in
`AnimeRepository.ts`. Option 2: a `SPECS.md` data-model sentence. Option 3: both, saying different
halves — the comment for the person editing the write, the spec sentence for the person looking for
a sync time. **Recommended: option 3**, and it is one sentence in each, not a duplicated paragraph —
the `CLAUDE.md` rule that a fact belongs in exactly one place is about *facts*, and these are two
different readers' needs.

**q4. Does `SPECS.md`:81 get corrected regardless of q1?** It currently lists the column with no hint
that nothing reads it. **Recommended: yes, under every answer including the decline** — the spec is
the document a session reads to learn what the app is, and "there is a column called `last_sync_at`"
without "nothing reads it" is how a session comes to believe a sync time is available.

**q5. Under (b), is a test written?** A test could assert that `fetchLibraryMeta`'s select does not
name `last_sync_at`, pinning the write-only state deliberately. **Recommended: no**, and this is the
measured answer rather than the lazy one: such a test asserts the *absence* of a read, so it goes red
the day someone legitimately adds one, and it would have to be deleted by that person as its first
step. A comment is the right instrument for a decision; a test is the right instrument for an
invariant, and this is not one. **`CLAUDE.md`'s "where no test can, the fact is written once."**

**q6. Does this plan touch `updated_at` on the same table, also unread?** **Recommended: no.** Not
measured, not the subject, and the standing lesson is that folding a second column in is how a
one-column plan becomes a schema audit. Record it as a pool line instead, explicitly unmeasured.

**q7. What does check `CE` ask, given that three of four answers change nothing a user can see?**
Option 1: nothing — strike the letter, the subject being documents (`CLAUDE.md`'s rule). Option 2:
a document read. Option 3: under (a) only, a real check — import or "Check for new seasons" still
works after the column is gone, since both writes name it today and a dropped column with a live
write is a 400 from PostgREST. **Recommended: option 3 under (a), option 1 under (b)/(c), and a
screen check under (d).** Note that **(a)'s check cannot run until the migration is pushed**, which
makes it the only answer whose check depends on an act of yours.

## Edge cases

1. **An account that imported and never pressed "Check for new seasons".** Its `last_sync_at` equals
   its `initial_import_completed_at` exactly, because `markInitialImportComplete` writes both from the
   same `now`. Any future reader must not present that as "we checked just now" — it means "we
   imported, which involved reading your list".
2. **A guest.** Never links MAL, so neither write path is reachable; but the row **does** exist,
   created by the privacy-consent write. So a guest's `last_sync_at` is null, and null means "no sync
   has ever been recorded", not "no row".
3. **An account that imported before this column existed.** The column is nullable with no default
   and nothing backfills it, so null is also "predates the cutover". Three meanings for null, which is
   an argument for (a) or for (b)'s comment being explicit.
4. **(a) and an unpushed migration.** Dropping the column locally while the remote still has it is
   harmless; the reverse — code stripped of the writes against a database that still has the column —
   is also harmless, since the column is nullable. **The dangerous order is the opposite of the usual
   one:** push the migration *after* the writes are gone, never before, because a live write naming a
   dropped column is a hard PostgREST error on the import path.
5. **`upsert` with a shrinking column set.** `markLastSync` upserts `{user_id, last_sync_at}`. Under
   (a) its removal takes the whole statement, so there is no "upsert with one column" state to worry
   about. Under (b) nothing changes.
6. **Realtime.** `user_library_meta` changes invalidate the library query via the Realtime
   subscription. Under (a) one upsert disappears, so one invalidation disappears with it — a strict
   reduction in traffic, and nothing depended on it, since the value it carried was never read.
7. **A future "last checked" feature.** Under (a) it starts from nothing. Under (b) it starts from
   whatever has accrued but must still decide what edge case 1 and 3's nulls mean. **Neither answer
   leaves a clean slate, and (b)'s comment should say so** so that the next person does not assume
   the column's history is trustworthy.

## Implementation plan

**Step 0 — the gate. Answer q1.** No file is touched before it, and under (c) the plan ends here
with the entry struck and criterion 2 unmet by your decision rather than by omission.

**Step 1 (under (b), recommended) — the two comments.** `AnimeRepository.ts`:614 and :786 each gain
one sentence: what the column means, that nothing reads it and that this is deliberate, and
`mal_accounts.last_swept_at` named by path as the column that means "when the sweep last ran". The
`privacy_notice_accepted_at` note at :604-607 is the model to follow and is cited rather than copied.

**Step 1 (under (a)) — the writes first, migration second.** Strip `last_sync_at` from :620, delete
`markLastSync` and its import and call in `app/onboarding/new-shows.tsx`, then write
`supabase/migrations/2026121X000000_drop_last_sync_at.sql` dropping the column, with a header saying
why it existed and why nothing lost anything. **Not pushed.** Edge case 4's ordering is written into
the migration's header, not just here.

**Step 2 — the spec sentence.** `SPECS.md`:79-81's `user_library_meta` bullet, corrected per q4 —
under (a) the column leaves the list, under (b) it gains the clause that nothing reads it and the
pointer to `last_swept_at`.

**Step 3 — the bookkeeping.** Mark the pool entry promoted and struck, add plan 86's heading to
`build_plan.md` with what landed, add q6's `updated_at` line to the pool as explicitly unmeasured,
and write check `CE` per q7 — or strike it, saying which answer struck it.

**Gate:** `npx tsc --noEmit` clean and `npx jest` green with the count stated, plus — under (a) only
— a confirmation that `__tests__/persistedQueries.test.ts` did not have to move, which is the
evidence that the column really was outside the persisted shape.
