# prd/62 — The sweep that forgets you

Round forty-three, 2026-11-29. **Plan 76. Check `BM`.**

**An inherited candidate, not one the round brought** — the third time in fifteen rounds that the
pick was already in the pool. It is the dead MyAnimeList link that drops an account out of the
monthly sweep, put up against two others (Phase 13's unmemoized list rows, and the three untested
domain-logic ports in `mal-monthly-sync`) and chosen by the user.

**Its mechanism was already traced**, in `prd/61`'s sitting an hour earlier, and this PRD does not
re-derive it: `20260807000002_mal_accounts.sql`:177 deletes the row on a 400/401, and
`mal-monthly-sync`:404 draws its work list from that table. What this sitting added is **why a
message is not the whole fix** — finding 2 — and **where the missing fact already lives** —
finding 3.

**The letter line was re-read twice**, as the rule requires. It paid for the fifth time: the first
read said `BL`, and by the second a concurrent session had taken it for plan 56 step 2 and advanced
the line to `BM`. `git log` showed no commit this session made; the other session's work was
uncommitted in the tree.

---

## The carried entry, in full, as `build_plan.md` held it

> **A dead MyAnimeList link drops the account out of the monthly sweep's work list, silently — the
> one side effect `prd/38` names that plan 52 did NOT fix, recorded here 2026-11-22 rather than
> invented into step 5.** `mal-monthly-sync`:162 draws its list as
> `from('mal_accounts').select('user_id')`, and `mal_refresh_token_if_needed` deletes that row when
> MAL refuses a refresh token — so the account stops being swept for new seasons with nothing said
> anywhere. **Why it was left:** every surface step 5 could reach is one a user had just pressed,
> and this one has **nobody on screen** — the cron runs monthly at 03:00. A notice would mean either
> a stored "we dropped you" fact the app reads later, or an email, and neither exists today; the
> second is a new category of outbound message rather than a fix. **It is also not as bad as it
> sounds now that step 2 landed:** the user's next "Continue with MyAnimeList" finds their own
> account again and re-links, which puts the row back, and the three MAL actions now *say* the link
> has stopped working instead of failing quietly. So the gap is "the sweep misses you until you next
> open the app and act", not "you are gone for good". **If it is ever picked up, it wants a PRD** —
> what is stored, who reads it and when, is exactly the sort of decision `CLAUDE.md` says starts
> with one.

---

## What was verified in the sitting

Eight findings. **Three change the plan** (2, 3 and 7), one supplies the enforcement (4), and one
closes a question that has been open since `prd/52` (6).

### Finding 1 — the entry's line number has drifted, and the delete has one too

`mal-monthly-sync`'s work list is at **:404**, not :162. The entry inherited :162 from `prd/38`:157,
which was right in November. The delete is `20260807000002_mal_accounts.sql`:**177**, inside
`mal_refresh_token_if_needed`'s 400/401 branch:

```sql
if v_response.status = 400 or v_response.status = 401 then
  -- Dead refresh token ... so drop the link entirely rather than leaving a row that looks linked
  -- but can't be used. The user has to re-link from the client.
  delete from public.mal_accounts where user_id = p_user_id;
```

**A transient failure is correctly distinguished already** (`:181-184` raises instead of deleting),
so there is no over-deletion bug underneath this one. The delete is right; what follows it is not.

### Finding 2 — the sweep cannot tell "link died" from "never linked", and *that* is the defect

This is the finding that most changes the plan, and the entry does not contain it.

`mal-monthly-sync`:404 selects `from('mal_accounts').select('user_id')`. **A guest, and an
email/password account that never linked MAL, are also absent from that table and also not
swept — correctly.** The work list is a *link* list doing duty as an *eligibility* list, and from
inside it the two populations are identical. `app/(tabs)/index.tsx`:397 states the eligibility rule
in as many words: "Neither a guest nor an account with no MAL linked ever has a MAL list to
import".

So **a message alone is not the fix**. Anything that says "we stopped checking for your new
seasons" has to be shown to the first population and withheld from the second, and the work list
cannot distinguish them. The plan's real content is supplying that distinction — not wording a
sentence.

### Finding 3 — the distinguishing fact already exists, and needs no new column and no new write

`user_library_meta.initial_import_completed_at` is the fact, and it is already durable.

- **It is written from exactly one screen.** `markInitialImportComplete()`
  (`AnimeRepository.ts`:525) has two call sites, `app/onboarding/import.tsx`:88 (a clean save) and
  :126 (`leaveForLibrary`, 29b's escape from a save that will not succeed). Nothing else in `app/`
  or `src/` calls it.
- **Only a MAL-linked account ever reaches that screen.** `app/(tabs)/index.tsx`:397-407 is
  `if (malLinked) { if (!hasImported) return <Redirect href="/onboarding/import" /> }`. A guest or
  an unlinked account is never sent there, so never stamps.
- **It survives the delete.** `user_library_meta.user_id` cascades from `auth.users`
  (`20260812000000_direct_postgres.sql`:112), not from `mal_accounts`. Deleting the
  `mal_accounts` row leaves the stamp untouched.

**So "no `mal_accounts` row **and** a non-null `initial_import_completed_at`" already means, today,
exactly "this account once had a working MAL link and no longer does".** No new column, no new
write, nothing stored at the moment of the delete.

**And the inference is unambiguous because no deliberate unlink exists.** A grep of `src/`, `app/`
and `supabase/` for `unlink` finds **one comment and no code** — there is no "Unlink MyAnimeList"
action anywhere. The only three ways the row leaves are MAL refusing a refresh token, account
deletion, and hand-run SQL. Account deletion is not a false positive either: `delete-account`:52-53
removes `user_library_meta` **and** `mal_accounts` together, so neither record survives it.

> ⚠️ **This is a hazard the moment an unlink feature is added**, and whatever is built here must
> carry a comment saying so at the predicate. A user who unlinks on purpose would satisfy the same
> two conditions and be told their link "stopped working". That is a `prd/36`-class trap being
> created deliberately, so it gets the comment `prd/36` exists to make possible.

### Finding 4 — `last_sync_at` is written in two places and read in none

`AnimeRepository.ts`:530 (`markInitialImportComplete`) and :631 (the additive sync's bookkeeping)
both write it. **Nothing in `src/`, `app/`, `__tests__/` or `supabase/` reads it** — a full-repo
grep returns six hits, and all six are the two writes, the column definition, two of its own
comments, and `SPECS.md`:72.

**This is the same shape as the error guardrail #6 records in as many words** about
`user_metadata.mal_user_id`: "the field was written in four places and read in none, and ... that
was false". It is also misnamed for the purpose this plan would want it for: it means *"when the
user last pressed Check for new seasons"*, never *"when the sweep last ran"* — the cron path writes
no timestamp at all (finding 5).

**It is recorded as a new pool entry and is OUT of this plan's scope** unless q5 pulls it in. The
standing lesson is that folding makes a one-function plan a four-function one, and this one reaches
a client repository, a migration and `SPECS.md`.

### Finding 5 — the cron leaves no durable trace of any kind, by design

`mal-monthly-sync`'s cron branch writes series rows and **nothing else**: no per-account timestamp,
no run record, no counter. Its own comment at :446-448 says why — "the response below goes nowhere —
pg_net discards it, so the function logs are the only record a scheduled run can leave."

### Finding 6 — this closes `prd/52` q1's open question, and that should be deliberate

`build_plan.md`'s open-question block names `prd/52` q1 — **whether the monthly-sync cron has ever
fired at all** — as part of the no-SQL gap. Finding 5 is *why* it is unanswerable: there is nothing
to read but Edge Function logs, and no row anywhere says a sweep happened.

So a plan that makes the cron leave a durable per-account trace answers that question as a side
effect. **q6 asks whether to take it**, rather than letting it arrive by accident — because the
cheapest version of this plan (finding 3's derivation) does *not* answer it, and the user may want
it more than the notice.

### Finding 7 — the state this plan responds to cannot be produced on this machine

The second plan-shaping finding, and it has to be said before the implementation plan rather than
discovered at the check.

Producing a dead MAL link means deleting a `mal_accounts` row. There is **no unlink action**
(finding 3), so the only routes are the SQL editor and waiting a month for MAL's refresh token to
expire. **The user cannot run SQL**, which is the standing constraint — and it is already what
blocks checks `T`, `U` and `Y`, all three unticked, all three written around "In the Supabase SQL
editor, as yourself" (`CHECKS.md`:2003).

**What *is* producible is the whole false-positive half**, and that is the half that would reach
every non-MAL user. So `BM` is written as two negative clauses the user can actually run, with the
positive case pinned by a unit test and **named in the check as not established** — the same shape
the banner describes for `AU`, `AX` and `BB`: hand over the runnable half and say what it does not
prove. **Do not write a clause that needs the SQL editor**, and do not write one that needs a
month.

### Finding 8 — the user-pressed path is already correct and must not be touched

The button path (`mal-monthly-sync`:470-484) returns 500 on an account-level throw *deliberately*,
"unlike the cron, this caller has a screen to show an error on", and plan 52 step 5 gives it
`MAL_LINK_LOST_MESSAGE` — "Your MyAnimeList link has stopped working." — paired with a "Link again"
action. `errorMessage.ts`:58-70 holds the reasoning.

**The gap is the cron alone.** Nothing in this plan changes a sentence a user already sees.

---

## What `prd/50` already decided about this, and why this PRD does not re-argue it

`mal-monthly-sync`:452-455 carries `prd/50`'s Scope verbatim:

> there is no channel to a user for a cron run, and inventing an in-app "last sync failed" banner is
> a feature, not this fix.

**That was right, and this PRD is that feature.** It is not a correction of `prd/50` and must not be
written as one. What changed is only that the feature now has a PRD of its own, which is what
`CLAUDE.md` asks for.

---

## Four options

| | What it is | What it costs |
|---|---|---|
| **A** | **Derive it, say it in-app.** The app reads "no `mal_accounts` row + non-null `initial_import_completed_at`" and shows a notice with a "Link again" action. No schema change, no new write, no change to the Edge Function. | The notice cannot say **when** the link died, only that it has. And it is a client-side read, so nobody is told until they next open the app — which is also true of every other option but D. |
| **B** | **Store a dropped-at fact.** A `mal_link_lost_at` column on `user_library_meta`, written by `mal_refresh_token_if_needed` at the delete, read by the app. | A migration, and a write inside a `security definer` function that currently only touches `mal_accounts`. Buys the date, and makes the fact explicit rather than inferred — which is what survives an unlink feature being added. |
| **C** | **Make the sweep's own report honest.** The cron counts accounts it can see against accounts that once linked, and its summary log line says "N accounts dropped". Plus B or A for the user-facing half. | Answers finding 6 and `prd/52` q1. Costs a second query in the cron branch, and the count is only readable in the function logs — so on its own it tells the *developer*, not the user. |
| **D** | **Email the user.** | **Out.** No outbound email exists in this app at all, it is a new category of outbound message rather than a fix (the entry says so), and the only address on file for a MAL-path account is synthetic at `mal-users.animetracker.app`, a domain this project does not own — `prd/38`:149-152. |

**Recommended: A, with C's log line as the cheap half of finding 6.** A is the only option that adds
no storage and no new write, and finding 3 is what makes it available — the fact is already there.
The argument for B is real and is q2's: an inferred fact is a fact that a later feature can falsify,
and B is the version that survives an unlink action being added. **D is not offered as a choice.**

---

## Guardrail #6 — checked, and this adds no new category

Guardrail #6 says adding a new category of MAL-obtained user data to Postgres is a decision that
goes back to the user. **Nothing here is one, under any option.**

"Your MyAnimeList link stopped working" is **content generated in this app** — the same §4(f)
qualifier the guardrail already applies to a `watch_state`, a `manual_status` and a `drop_reason`.
It is not obtained through the API; it is our own record of our own failed request. Option B's
`mal_link_lost_at` is a timestamp of an event on our server, and `initial_import_completed_at`
(option A) is already in Postgres and already out of scope.

**One thing this plan must not do:** address the user by their MAL name in the notice. There is no
`mal_username` to read — plan 31 step 4 stopped requesting the field and writes it `null` — and
re-requesting it to personalise a notice would be exactly the new category the guardrail reserves to
the user.

---

## Success criteria

1. An account whose MAL link has died is **told so**, in the app, without having to press one of the
   three MAL actions to find out.
2. **A guest, and an account that never linked MAL, are never told anything.** This is criterion 1's
   equal and is the half `BM` can actually verify.
3. An account with a **live** MAL link is never told anything.
4. **No sentence a user already sees changes.** `MAL_LINK_LOST_MESSAGE` and the three MAL actions'
   behaviour are untouched (finding 8).
5. The predicate that decides criteria 1–3 is a **pure function in `src/domain/`** with a unit test,
   not a condition inlined in a screen — so the positive case finding 7 cannot reach is covered by
   something.
6. The predicate carries a comment naming the unlink hazard (finding 3's warning box), so the trap
   is documented at the site where it would be sprung.
7. **Zero behaviour change for an account in any other state**, including one mid-import and one
   whose stamp is null because its first import never completed.

---

## Scope

**In**

- A pure predicate in `src/domain/` over (has `mal_accounts` row, `initial_import_completed_at`),
  with its test.
- The read that feeds it — `mal_link_status` is already readable by the owning user, and
  `getLibraryMeta` (`AnimeRepository.ts`:507) already selects `initial_import_completed_at`.
- One notice surface, with a "Link again" action, on whichever screen q3 picks.
- Option C's log line in `mal-monthly-sync`'s cron branch, if q6 takes it.
- `SPECS.md` §6, if the sweep's behaviour or its report changes.

**Out, explicitly**

- **`last_sync_at`'s write-only state** (finding 4) — its own pool entry, unless q5 pulls it in.
- **Any email or push notification.** Option D.
- **Any change to the 400/401 delete itself.** It is correct (finding 1).
- **Any change to the user-pressed sync path, to `MAL_LINK_LOST_MESSAGE`, or to the three MAL
  actions.** Finding 8.
- **Re-requesting `mal_username`** for the notice's wording. Guardrail #6 above.
- **An unlink feature.** It would falsify option A's inference, and it is not this plan's question.
- **Phase 13's list rows and the three `mal-monthly-sync` ports** — the two candidates put up
  beside this one and not chosen. They stay in the pool with this sitting's reading attached.

---

## Edge cases

1. **An account mid-first-import whose link dies.** Stamp is null, row is gone, so option A's
   predicate says nothing — and `index.tsx`'s gate also stops redirecting, so the user lands in a
   Library holding a partial list with no explanation. **This is the one state where A is silent and
   B is not**, and q2 should be answered knowing it.
2. **A re-link.** "Continue with MyAnimeList" restores the row; the stamp is still non-null, so no
   re-import is triggered and the notice must clear on the same read. It must not need a dismiss.
3. **An account deleted through `delete-account`.** Both rows go (finding 3), so no notice can fire
   for a user who no longer exists.
4. **A guest who converts to an email account and links MAL, then loses the link.** Normal path —
   the stamp is written on the import that follows the link, so the predicate behaves.
5. **A transient MAL outage at refresh time.** `:181-184` raises instead of deleting, so the row
   survives and nothing fires. Correct today, and the plan must not widen the predicate to cover a
   row that is merely stale.
6. **Two devices.** The notice is derived from a Postgres read, so both devices agree without a new
   invalidation path; the Realtime subscription already invalidates the library query on remote
   change.
7. **An unlink feature added later.** Finding 3's hazard. Under A it misfires; under B it does not.
8. **The cron's count under option C when the whole project has one account.** The log line reads
   "0 dropped" forever, which is a true statement that establishes nothing — and is why C is offered
   as the cheap half of finding 6 rather than as the answer to it.

---

## Constraints

- **No SQL in the check** (standing). Finding 7 is the consequence, and it is not negotiable here:
  three checks are already stuck on it.
- **No TalkBack** (standing).
- **The emulator, a device and Metro all need the user's consent** before anything starts.
- **The cron has nobody on screen.** Whatever is built is read later, by a user who opens the app.
- **`mal_accounts` withholds its two token columns from every client role, and takes no client
  write at all.** It is **not** deny-all, which is what this entry said until 2026-12-03: there is
  an owner-select policy, and a column-level `grant select (user_id, mal_user_id, created_at)` is
  what actually hides the tokens (`CLAUDE.md` guardrail #2,
  `supabase/migrations/20260807000002_mal_accounts.sql`). The app learns "is there a row" through
  `mal_link_status`, the column-restricted view, rather than by selecting the table.
- **Edge Functions are not a second home for domain logic** (`CLAUDE.md`). The predicate is
  `src/domain/`; option C's count is mechanical bookkeeping in the function, which is the same
  narrow class as `mal-import`'s closure expansion.
- **Every expected test figure is derived on paper.** The predicate is a truth table, so derive all
  four rows before writing it.

---

## Open questions

**q1 is asked alone.** The ordering lesson has now paid in four plans out of four, and here the
dependency is total: q2 through q7 are all unanswerable until q1 says what the deliverable is, and
under one answer there is no UI at all.

**q1. What is this plan's deliverable — the user being told, or the sweep being observable?** The
entry conflates them, and they are two different plans.

- **(a) The user is told, in-app.** *(Recommended — it is the thing the entry complains about.)*
- **(b) The sweep's own report only** — a count in the cron's summary log line, no UI anywhere. A
  developer learns; a user does not.
- **(c) Both.**
- **(d) Decline, and record the gap as accepted.** Defensible: the entry itself says "the gap is
  'the sweep misses you until you next open the app and act', not 'you are gone for good'", and the
  three MAL actions already say the link has stopped working the moment one is pressed.

**Asked after q1 comes back, and only if it says (a) or (c):**

**q2. Derive the fact, or store it?** Option A against option B. A adds nothing and is available
today (finding 3); B costs a migration and a write inside `mal_refresh_token_if_needed`, and buys
the date, edge case 1, and immunity to finding 3's unlink hazard. **No recommendation offered
here** — A is the cheaper engineering and B is the more honest record, and which matters more is the
user's call.

**q3. Which surface carries the notice** — the Library (where a MAL-linked user lands), the Account
screen (where the link's status already lives), or both? Note that the Library is also where the
three MAL actions sit in the ⋯ menu, which is the menu whose items stop working.

**q4. Does the notice persist until the link is restored, or is it dismissible?** Edge case 2 says
it must clear on a successful re-link without a dismiss; whether it can *also* be dismissed while
still broken is the question.

**q5. Does this plan touch `last_sync_at`?** Finding 4 — written twice, read nowhere, and misnamed
for the purpose. Default is **no** (it is its own entry); taking it in means a migration, a client
repository and `SPECS.md` §6.

**q6. Does the cron leave a durable trace, answering `prd/52` q1?** Finding 6. The cheap version is
option C's log line; the real version is a per-account or per-run row, which is a bigger plan than
this one and would be the thing that finally says whether the cron has ever fired.

**q7. `BM` is two negative clauses and cannot reach the positive case** (finding 7). Confirm that is
accepted, or name a route to the dead-link state that needs neither the SQL editor nor a month of
waiting. **If one exists, I have not found it.**

---

## Implementation plan

Written for q1 = (a) and q2 = A, the recommended pair. **q2 = B inserts a migration step before
step 1 and changes step 1's inputs; q1 = (b) deletes steps 2–4 and leaves step 5 alone; q1 = (d)
closes the plan with no code and one pool edit.**

**Step 1 — the predicate, pure and tested.** A function in `src/domain/` taking the two facts
(`malLinked: boolean`, `initialImportCompletedAt: string | null`) and returning whether the link has
been lost. Four rows, all derived on paper before the code:

| `malLinked` | stamp | Result | Why |
|---|---|---|---|
| true | non-null | no notice | criterion 3 |
| true | null | no notice | mid-first-import; the gate handles it |
| false | non-null | **notice** | criterion 1 — finding 3's inference |
| false | null | no notice | guest, or never-linked — criterion 2 |

The comment at this function names the unlink hazard (criterion 6). Its test asserts all four rows
and is mutation-checked by turning each row's answer over separately. **Gate: `npx jest`,
`npx tsc --noEmit`.**

**Step 2 — wire the two reads.** `useMalLinkStatus` already answers the first and `getLibraryMeta`
already selects the second; this step adds no query, it joins two that exist. Watch
`useMalLinkStatus`'s known shape — one-shot-per-mount plus a manual refresh, re-run on
`useFocusEffect` (`prd/38`:158-161) — because a notice built on a stale status is the defect
`prd/38` recorded, one screen over.

**Step 3 — the notice, on q3's screen**, with a "Link again" action that runs the existing link
flow. Reuses whatever notice slot that screen has; **adds no Snackbar** — `discover.tsx`:205-208
forecloses one on a screen carrying Portals, and `prd/45` is the plan that learned it.

**Step 4 — `SPECS.md` §6**, one sentence, if and only if the sweep's described behaviour changed.
Under A it did not, so this step may be empty — and an empty step is closed as empty, not padded.

**Step 5 — option C's log line**, if q6 takes it: one count in the cron's summary, which is the
honest cheap half of finding 6. Out if q6 declines.

**Step 6 — the pool.** Retire this entry; add finding 4's `last_sync_at` entry; attach this
sitting's reading to the two candidates that were not picked. **And correct two stale entries this
round found independently of the pick** — Phase 13's finding 2 is already fixed
(`RecommendationRepository.ts`:100 memoizes `useCatchUp` exactly as the backlog prescribes), and the
`mal_username` backfill entry is obsolete (plan 31 step 4 removed the field, so *every* account now
reads "Welcome back" and the backfill it contemplates cannot be written).

**Check `BM`** — written at step 3, run by the user, two clauses and a stated limit:

1. **Sign in as a guest** (or an email account that has never linked MAL), open the app.
   **Expected:** no notice about MyAnimeList anywhere. This is criterion 2, and it is the clause
   that matters most — a false positive here reaches every non-MAL user.
2. **Sign in as your MAL-linked account.** **Expected:** no notice, and the three MAL actions still
   in the ⋯ menu. This is criterion 3.
3. **What this does not establish, said up front:** the positive case. Producing a dead link needs
   the SQL editor or a month's wait (finding 7), so criterion 1 is covered by step 1's test alone.
   **If check `U` is ever run, clause 2 of it is this state** — read the notice while that row is
   deleted, exactly as check `Y` is run inside `U`.
