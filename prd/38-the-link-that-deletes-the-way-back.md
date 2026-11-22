# PRD 38 — The link that deletes the way back

> ## SIGNED OFF 2026-11-18 — q1 read first and alone. **It is a hard lockout, and it fires after a month**
>
> Part of the "sign off all" sitting. **q1 was answered (yes) and executed the same day**:
> `docs/research/supabase-admin-users-and-mal-token-lifetime.md`, with its index row. Both horns of
> q1's framing are now settled, and the worse one is true.
>
> **1. `auth.admin.createUser` on an already-registered email is a hard rejection. The existing user
> is NOT returned.** The Auth server finds the duplicate, binds it to a variable and throws it away,
> answering `HTTP 422` with `x-sb-error-code: email_exists`; the installed
> **@supabase/supabase-js 2.112.2** surfaces that as `{ data: { user: null }, error }`. **So this is
> a lockout, not a silent orphaning**, and the two-plan fork q1 existed to resolve collapses onto the
> expensive branch: a resolution fallback is step 1. Two cautions for the build: the 422 has been
> constant since v2.0.0 but the *message* has changed, so branch on status plus code and never on
> text; and **nothing documents this** — `POST /admin/users` is absent from Supabase's own OpenAPI
> spec, so the finding is cited to Go source at a pinned version.
>
> **2. There is no supported admin lookup by email, and none by `user_metadata`.** `listUsers` sends
> only `page` and `per_page`, so a caller **pages through every user and matches client-side**. The
> server's undocumented `filter` is unreachable from the SDK and hard-coded to `email LIKE` plus
> `full_name` — **`mal_user_id` could not be filtered on even server-side.** This is what makes
> q3(1) the only affordable answer rather than merely the tidiest. **And a trap worth the whole
> read: `generate_link` with `type: 'magiclink'` silently rewrites itself to a signup and CREATES
> the account on a miss, so it must never be used as an existence probe.**
>
> **3. MAL documents a refresh-token lifetime of ONE MONTH**, stated twice and re-armed on each
> refresh. **So the dead-token path is routine, not revoke-only**: any account away from the app for
> a month reaches it. That is what moved this plan to the front of the queue (2026-11-18). Also
> recorded: MAL's page contradicts itself on the access-token lifetime (*"One hour"* against its own
> example's `expires_in: 2415600`), so never hard-code one from it.
>
> **q2 — option 3**, the resolution gap as step 1 and the notice as a later step that can be dropped
> without leaving the first half incoherent. **q3 — option 1**, resolve by the deterministic
> synthetic email before creating; it needs no new storage and no migration, and q1 confirmed the
> branch where options 1 and 3 collapse into a documentation plan **did not happen**.
> **q5 — option 1**, a dead refresh token keeps deleting the row: the identity is recoverable by
> q3's key once that lands, and keeping the row would make a MAL identity sit in Postgres longer,
> which is the wrong direction under guardrail #6. **q6 — option 1**, a textual function test
> mutation-checked against each half turned off separately. **q7 — option 1**, the user's, with its
> cost stated before it is run: deleting your own `mal_accounts` row removes the MAL tokens and
> re-linking puts them back; the library, the marks and the taste profile are in other tables and
> are untouched.
>
> **q4 — option 1, and this one went to the user because guardrail #6 says it must.**
> `user_metadata.mal_user_id` **stops being written and is null-cleared** on every sign-in and link
> — exactly the mechanism plan 31 step 4 used for `mal_username`, retroactive with no migration. The
> argument is the guardrail's own: a MAL identity field on the server that nothing reads is pure
> §3(c) exposure, and removing it shrinks the inventory in `prd/15`. **Three files, not one** —
> `__tests__/displayName.test.ts`:95 pins the write and must be inverted in the same commit, and
> `prd/15`'s Scope sentence needs the same correction. Guardrail #6's claim that this field is "what
> makes 'Continue with MyAnimeList' idempotent" is false and goes with it: the `unique` constraint on
> `mal_accounts.mal_user_id` is what actually does that.


**Plan 52. Written 2026-11-16 by round twenty-four of the asking. NOT SIGNED OFF — seven questions,
each with a recommendation. q1 is a vendor read and is to be asked and answered alone, because what
it returns decides whether this is a lockout or an orphaning, and that changes what the other six
cost.**

| | answer |
|---|---|
| **Q1** read Supabase's admin API reference (and MAL's OAuth page) before designing against either | open — **ask this one alone** |
| **Q2** which of the two failures is in scope — the resolution gap, the silent deletion, or both | open |
| **Q3** what makes "Continue with MyAnimeList" find the right account again | open |
| **Q4** what happens to `user_metadata.mal_user_id` once it is proven unread — **a guardrail #6 decision** | open |
| **Q5** whether the row keeps being deleted on a dead refresh token | open |
| **Q6** what the test asserts, and over which files | open |
| **Q7** what the check is | open |

**Round twenty-four's pick, and a candidate the round brought — the seventh time running.** The user
chose it over the two left on the inherited list (a third `EntryKind`, the `kind` collision), both
now offered and passed over four times.

**Said plainly, because the rest of this file is detail:** when MAL refuses a refresh token, the
server **deletes the only record that says which Supabase account a MAL identity belongs to**. The
field `CLAUDE.md` guardrail #6 names, in writing, as the thing that keeps "Continue with
MyAnimeList" idempotent is **written in four places and read in none** — and the write is
best-effort with its error swallowed, so it is not even reliably present. The result is that a
MAL-path account can stop being reachable by the only credential it has.

**Not a documentation-accuracy plan, which matters because the last two were** (plans 50 and 51).
Plan 51's finding was "the code is right and the documentation is wrong". Here the documentation is
wrong **and so is the code**: the sentence in guardrail #6 describes a mechanism that would have
prevented this, and the mechanism does not exist.

---

## Problem

### What the code does, in order

1. `supabase/migrations/20260812010000_fix_mal_refresh_ambiguous_column.sql`:57-64 —
   `mal_refresh_token_if_needed`, called by every MAL-proxying Edge Function through
   `_shared/malAuth.ts`:45, asks MAL's token endpoint for a refresh. On **400 or 401** it runs
   `delete from public.mal_accounts where user_id = p_user_id` and returns `mal_linked = false`.
   Its comment states the intent and is right about it: *"drop the link entirely rather than leaving
   a row that looks linked but can't be used. The user has to re-link from the client."*
2. `supabase/functions/mal-oauth-callback/index.ts`:126 — the **sign-in** variant of "Continue with
   MyAnimeList" resolves which Supabase account this MAL identity is by
   `from('mal_accounts').select('user_id').eq('mal_user_id', me.id)`. **That table is the only
   place it looks.**
3. With the row deleted, `existing` is `null`, so :142 calls
   `auth.admin.createUser({ email: 'mal-${me.id}@mal-users.animetracker.app', … })` — an address
   that is **deterministic from the MAL id** and therefore already registered to the account the
   user is trying to get back into.
4. Whatever that call does, :148 throws on a `createError`, the handler's `catch` calls
   `finishError(e.message)`, and `app/oauth-complete.tsx`:31 carries the string to the login screen
   **verbatim**. That is the backend's own wording reaching a user, which
   `src/repositories/errorMessage.ts`:50-60 exists to prevent.

### The field that was supposed to prevent this

`CLAUDE.md` guardrail #6 says, of the two MAL identity fields it keeps in scope:

> *"`mal_user_id` stays because it is what makes "Continue with MyAnimeList" idempotent"*

`mal-oauth-callback` repeats the claim at :112 and :132, and `__tests__/displayName.test.ts`:95
**pins the write** with a comment citing `prd/15-server-side-storage.md`'s Scope.

**It is false, two ways over.** Measured 2026-11-16 by grep across `src/`, `app/`, `supabase/` and
`__tests__/`:

- **`user_metadata.mal_user_id` is written at :97, :115, :136 and :145 and read nowhere.** Not by
  the callback, not by `src/account/`, not by `src/domain/displayName.ts`, not by any Edge
  Function. The idempotency it is credited with comes entirely from `mal_accounts.mal_user_id`,
  whose `unique` constraint (`20260807000002_mal_accounts.sql`:14) carries a comment saying so.
- **Even if something read it, it would not be dependable.** Both update paths are
  `.updateUserById(…).catch(() => {})` — best-effort on purpose, and the comment at :105 says why
  (*"metadata is cosmetic bookkeeping that is not worth failing it over"*). A field whose write is
  allowed to fail silently cannot be a resolution key, which is the one job it is documented as
  having.

So a MAL identity field is retained on the server, inside guardrail #6's own scope, for a stated
reason that does not hold.

### Who is actually hurt, stated narrowly

A deleted row costs a **signed-in** user nothing permanent: the Supabase session in `AsyncStorage`
is independent of MAL, the library is untouched, and the next MAL action re-links through the
*linking* variant, which keys on `session.user_id` and never consults `mal_user_id` at all.

The damage needs **both** halves:

- the MAL link is dead (a refresh token MAL no longer accepts, or the user revoked this app in
  their MAL settings), **and**
- the device session is gone — a reinstall, a second device, a cleared browser profile, or a
  Supabase refresh token that aged out unused.

Then "Continue with MyAnimeList" is the only credential that account has. Its email is synthetic at
`mal-users.animetracker.app`, **a domain this project does not own**, so password reset is not a
route either — the same unavailability `prd/35` found for §14's email half. There is no other way
in.

### Two side effects, both silent

- **`mal-monthly-sync`**/index.ts:162 selects its work list as `from('mal_accounts').select('user_id')`.
  A deleted row removes the user from new-season detection with no notice anywhere.
- **`src/account/malLinkStatus.ts`**'s `useMalLinkStatus` is one-shot-per-mount plus a manual
  refresh, and `app/(tabs)/index.tsx`:144 re-runs it only `useFocusEffect`. The Library is already
  focused when a push fails, so the three MAL actions stay in the more-menu after the link has
  stopped existing, and nothing in `handlePushToMal` (:253-269) refreshes the status on the 403.

**What is *not* wrong, so it is not re-audited:** the 403 body itself is correct and reaches the
user properly — `isUserFacingEdgeStatus` admits it by status, and `mal-import`:146 / `mal-push`:20
word their own sentence, exactly as `errorMessage.ts` documents. The sentence is just the wrong
sentence for this cause, and it is handed over with no action attached.

---

## Success criteria

1. A MAL-path account whose `mal_accounts` row has been deleted is reachable again by "Continue with
   MyAnimeList" — it lands in **its own library**, not a new empty account and not an error.
2. No path through `mal-oauth-callback` can create a second Supabase account for a MAL identity that
   already has one.
3. No Supabase or Postgres error text reaches the login screen. Anything a user sees on a failed MAL
   sign-in is a sentence this app wrote.
4. `CLAUDE.md` guardrail #6 and `mal-oauth-callback`'s comments describe the mechanism that is
   actually load-bearing, whichever way q3 and q4 are answered.
5. A test fails if the resolution path is ever narrowed back to a single lookup that a dead link can
   empty.
6. Zero behaviour change for a signed-in user with a live link, and none at all for a guest or an
   email/password account that never linked MAL.

---

## Scope

**In:**

- `supabase/functions/mal-oauth-callback/index.ts` — the sign-in variant's account resolution and
  its failure wording.
- `CLAUDE.md` guardrail #6's `mal_user_id` sentence, and the two comments in the callback that
  repeat it.
- One new test file, plus whatever `__tests__/displayName.test.ts`:95 needs if q4 removes the write.
- The dead-link notice and the stale `useMalLinkStatus`, **only if q2 puts them in** — written as a
  separate step either way.

**Out, explicitly:**

- **Changing how tokens are stored, refreshed or who may read them.** Plan 51 owns the grant
  surface; this plan touches no policy, no grant and no view.
- **The `mal_accounts` table's columns**, unless q5 answers "keep the row", which is the one option
  here that needs a migration — and which is called out as such rather than slipped in.
- **A new table.** `CLAUDE.md`'s "flag major changes" and guardrail #6's last line both make that
  the user's call, and no option in this PRD needs one.
- **Any MAL read or write.** Nothing here asks MAL for anything it is not already asked for
  (`users/@me?fields=id`), and no new MAL-obtained field enters Postgres.
- **A user-facing "unlink MyAnimeList" control.** The repo has none today; adding one is its own
  want, not this defect.
- **Episode-level progress, or any other new MAL-obtained category.** Guardrail #6.

---

## Constraints

1. **Guardrail #6 governs the answer to q4 directly.** `mal_user_id` is one of the three things
   named in its scope. Removing it *shrinks* the §3(c) exposure, which is the direction that clause
   wants — but guardrail #6's closing line makes a change to what MAL-obtained data this app keeps
   **the user's decision, not a session's**, and that applies to taking one away as much as to
   adding one.
2. **`fields: 'id'` is pinned by test.** `__tests__/displayName.test.ts`:85-90 asserts the callback
   asks MAL for the id alone and that no `name` is requested. No option may widen that request.
3. **The best-effort metadata write is deliberate** (:105's comment). Any option that reads
   `user_metadata` must either make that write non-best-effort — which means the link can now fail
   over cosmetic bookkeeping, the thing the comment refuses — or accept a key that is sometimes
   absent.
4. **The synthetic email's shape is already load-bearing.** `mal-${id}@mal-users.animetracker.app`
   is derived from the MAL id at :143 and nowhere else; it is the reason a duplicate arises at all,
   and it is why an email-shaped resolution needs no new storage.
5. **Edge Functions are not a second home for domain logic** (`CLAUDE.md` Conventions). Resolution
   here is credential bookkeeping, not grouping or status derivation, so it stays in the function —
   but it must not grow into a decision about what a MAL list *means*.
6. **No secrets or PII in logs**, and nothing new printed. The MAL id is in scope of guardrail #6;
   it does not go into a `console.error`.
7. **Deploying a function needs `--use-api --yes`** on this machine (no Docker), and a live-project
   write is the user's act.

---

## Edge cases

- **A MAL identity whose `user_metadata` write failed.** Possible today by design (`.catch(() => {})`),
  and the case that disqualifies metadata as a sole key.
- **An email/password account that linked MAL, then lost the link.** It has a real password, so it
  is never locked out; it only loses new-season detection until it re-links. Criterion 6 says its
  behaviour must not change.
- **A user who revoked the app in MAL's own settings deliberately.** They expect MAL to be
  disconnected; they do not expect to lose their account. Same code path, opposite intent.
- **A guest.** Has never linked MAL, so none of this reaches it — zero exposure, as guardrail #6
  says of guests generally.
- **The same MAL identity signing in while already signed in to a *different* account.** The
  linking variant handles that by `session.user_id`; `mal_accounts.user_id` is the primary key and
  `mal_user_id` is unique, so the pair is already constrained. Any new resolution must not loosen
  it.
- **Two devices, one dead link.** Device A's session still works and can re-link; device B signing
  in fresh is the failing case. The fix must not require device A to act first.
- **A MAL identity that has never had a Supabase account.** The genuinely new user — must still get
  one created, which is the branch this plan is narrowing.
- **A transient MAL 5xx during refresh.** Already correct: the function raises without touching the
  row (:66-70's comment, *"don't log anyone out over this"*). Must stay that way.

---

## Open questions

### Q1 — Read Supabase's admin API reference, and MAL's OAuth page, before designing against either. **Ask and answer this one alone.**

Everything below is sized by one unread fact: **what `auth.admin.createUser` does when the email is
already registered.** If it *rejects*, this is a hard lockout and the plan's first job is a
resolution fallback. If it *returns the existing user*, there is no lockout at all — the account is
found by accident, and what is left is a deleted link, a false guardrail sentence and a raw error
string that never fires. **Two plans, one measurement**, which is plan 46's lesson applied: ask the
dependency first, in its own round, or a criterion gets written to fit whichever answer arrives.

Three things to settle in the same read, since it is one page each:

- `createUser` with a duplicate email — status, error shape, and whether the existing user comes
  back.
- Whether there is a **supported** admin lookup by email or by `user_metadata` (and if it is
  `listUsers`, whether it filters server-side or pages through every user — which decides whether
  option 3b below is even affordable).
- MAL's own OAuth page: **does it document a refresh-token lifetime?** Nothing in `docs/research/`
  does, and it is the difference between "this fires for anyone away for a month" and "this fires
  only on an explicit revoke". Reading MAL's text *about* the API is guardrail #3's named carve-out,
  so this is permitted reading, not scraping.

**Recommendation: yes, read, with the `research` skill, primary sources only, and write it to
`docs/research/` with its line in that index the same sitting** — the standing rule, and the third
time in three plans it has paid (`prd/33` q1 corrected a safe zone the repo had assumed, `prd/37`
q1 is the same shape). **Do not answer any of it from memory.**

### Q2 — Which failure is in scope?

1. **The resolution gap only** — the lockout/orphaning at `mal-oauth-callback`:126.
2. **The silent deletion only** — tell the user the link died, refresh the stale status, offer
   re-linking.
3. **Both, as separate steps.**

**Recommendation: 3, with the resolution gap as step 1 and the notice as a later step** that can be
dropped without leaving the first half incoherent. The resolution gap is the one that can cost an
account; the notice is what stops a user discovering it by pressing a button. Keeping them separate
also keeps the first step's check small.

### Q3 — What makes sign-in find the right account again?

1. **Resolve by the deterministic synthetic email** — look up `mal-${me.id}@mal-users.animetracker.app`
   before creating, and treat a hit as the existing account.
2. **Read `user_metadata.mal_user_id`** as a fallback key — which would make guardrail #6's sentence
   true.
3. **Recover from the duplicate-email failure** — attempt `createUser`, and on the duplicate error
   resolve to that address's user.
4. **Stop deleting the row** (see q5) so the question never arises.

**Recommendation: 1, subject to q1.** It needs no new storage, no migration and no change to the
best-effort metadata write; the key is derived from the MAL id the flow already has in hand, so it
cannot be absent the way metadata can. 2 is the option the documentation implies and it is the
weakest of the four for exactly the reason constraint 3 names. 3 is 1 with the error path as the
happy path, which reads as a bug fix rather than a design. **1 and 3 both collapse if q1 says
`createUser` already returns the existing user** — then the answer is a wording and documentation
plan plus q5.

### Q4 — What happens to `user_metadata.mal_user_id`, now that it is proven unread? **This one is a guardrail #6 decision, not a cleanup.**

1. **Stop writing it, and null-clear it** on every sign-in and link — the exact mechanism plan 31
   step 4 used for `mal_username`, retroactive with no migration.
2. **Keep writing it, and correct the documentation** to say what it actually is: an unread copy.
3. **Keep it and make it load-bearing** (q3 option 2).

**Recommendation: 1 — but it goes to the user, because guardrail #6 says a change to what
MAL-obtained data this app holds is theirs to make.** The argument for it is the one the guardrail
itself makes: a MAL identity field on the server with no function is pure §3(c) exposure, and plan
31 step 4 already established both the precedent and the mechanism. Two things travel with this
answer: `__tests__/displayName.test.ts`:95 **pins the write and would have to be inverted in the
same commit**, and the `prd/15` Scope sentence it cites needs the same correction — so this is three
files, not one.

### Q5 — Does a dead refresh token keep deleting the row?

1. **Yes, unchanged** — the identity is recoverable by q3's key, so the delete costs nothing once
   that lands.
2. **No — keep the identity row and clear the tokens.** `access_token` is `not null`
   (`20260807000002_mal_accounts.sql`:15), so this is a **migration** making the token columns
   nullable, plus every reader learning that `mal_linked` and "has tokens" are now different
   questions.
3. **Keep the row, mark it dead with a flag** — same migration cost, plus a new column.

**Recommendation: 1.** The delete's own comment is right that a row which looks linked but cannot be
used is worse than no row, and `mal_link_status` is read by two screens that would all need to learn
the new distinction. 2 and 3 also *increase* how long a MAL identity sits in Postgres, which is the
wrong direction under guardrail #6 — worth stating, because the same clause that makes q4's removal
attractive makes these two less so.

### Q6 — What does the test assert, and over what?

The function is Deno and cannot be imported under `jest-expo`, so the repo's convention for Edge
Functions is **source-text assertions** (`__tests__/tasteProfileFunction.test.ts`,
`__tests__/sharedLibraryFunction.test.ts`, `__tests__/deleteAccount.test.ts` all do this).

1. **Source assertions over `mal-oauth-callback`** — that the sign-in branch has a second resolution
   key, that `createUser` is not reached before it, and that no raw `e.message` goes to
   `finishError`.
2. **A pure helper in `src/domain/`** holding the resolution order, unit-tested, imported by nothing
   the function can reach — testable but a fiction, and it would put account resolution in the
   domain layer where the Conventions do not want it.
3. **Both.**

**Recommendation: 1.** It is what the three existing function tests do, and the failure it must
catch is textual — a future edit narrowing resolution back to one lookup. Whatever is asserted must
be **mutation-checked against each half turned off separately**, the standing bar since plan 46.

### Q7 — What is the check, and it is the user's?

1. **In the SQL editor, as yourself: delete your own `mal_accounts` row, sign out, press "Continue
   with MyAnimeList".** Pass = you land in your own library with your own shows. Fail = an empty
   library, or any error text. Then re-link to restore the tokens.
2. **A staging account** created for the purpose, same sequence.
3. **Read-only**: confirm by inspection that resolution has two keys, with no live exercise.

**Recommendation: 1, with its cost stated plainly before it is run** — it deletes the MAL tokens for
that account, and re-linking is what puts them back; the library, the marks and the taste profile
are in different tables and are not touched. It is the only check of the three that tests the
deployed system rather than the repo, which is the same reason `prd/37` q7 recommends its own
SQL-editor check. 3 proves the code compiles to the right shape and nothing about whether the user
can get back in.

---

## Implementation plan

**Step 1 — the sign-off, and q1 alone first.** Put q1 to the user by itself; run the read with the
`research` skill; write `docs/research/` + its index line. Only then put q2–q7, costed against what
came back. **Nothing else in this plan starts until then** — q1 decides whether step 2 exists.

**Step 2 — resolution.** Implement q3's answer in `mal-oauth-callback`'s sign-in branch, plus q6's
test, mutation-checked. Deploy is the user's act (`--use-api --yes`). Ends with q7's check.

~~**Step 3 — the wording.**~~ **LANDED 2026-11-22.** `finishError` carries no `e.message` at all
now: the catch-all hands over one of two sentences this app wrote, split on `session.user_id`
because the function serves both the sign-in and the linking flow and the user knows which they
started. **A second forwarding site the Scope list did not name went with it** — `finishError(malError
?? …)` passed **MAL's own `error` query parameter** through, so a decline read `access_denied` and,
the parameter arriving in the callback URL, supplied text was rendered in this app's UI. It is
mapped now, with `access_denied` (or a missing `code` and no error) as the decline sentence.
Criterion 3's second clause reaches that even though Scope named only the catch. **Nothing is logged
in exchange** — constraint 6 — so a failure's cause is no longer recoverable from the function, and
check U says so where it would be missed. Five assertions in
`__tests__/malAccountResolution.test.ts`, measuring the **value positions** of each `finishError`
argument rather than the whole argument (a ternary's condition is allowed to name `malError`; the
text that comes out is not), **six mutants each caught**, 1209 tests over 85 suites, `tsc` clean.
**Rode step 2's check as planned**, adding one free clause to it: press Deny on MAL's consent page
and read a sentence rather than a code. q3 option 3 stays unsigned, so a 422 from a genuine race
still reaches the catch-all and shows the generic sentence.

~~**Step 4 — the documentation, per q4.**~~ **LANDED 2026-11-22, and "no behaviour" was wrong the
moment q4 was answered option 1.** `user_metadata.mal_user_id` **stops being written and is
null-cleared** on both update calls (Supabase drops a null key, so it is retroactive with no
migration), and `createUser` now passes **no `user_metadata` at all**, having nothing to store and
nothing to clear. The documents went with it: **guardrail #6's inventory now says nothing is kept in
`user_metadata`** and records that its own *"what makes 'Continue with MyAnimeList' idempotent"*
sentence was false — the `unique` constraint on `mal_accounts.mal_user_id` does that, with the
synthetic address as the second key; `prd/15`'s inventory row became an empty one, with a
**correction note** rather than an edit for the two passages there that argue *"`mal_user_id`
stays"*, because both were about the **column** and not the metadata copy; and
`displayName.test.ts`:95 was **inverted** in the same commit. Plan 52's own test file gained
"cleared, never stored" (**one** test, not two — split, each mutation failed both halves for one
reason) and a test that the **column stays**, which is the wrong next edit a reader is most likely
to make. **Five mutants, each caught**; 1211 tests over 85 suites; `tsc` clean. **It rode check U
as clause 6** — one query in the SQL editor the check already opens, after two sign-ins that are
themselves the clearing writes.

~~**Step 5 — the notice, only if q2 said both.**~~ **LANDED 2026-11-22, and the inventory was worse
than this line assumed.** All three MAL actions are only *drawn* when the app believes MAL is
linked, and each answered a dead link differently: **"Check for new seasons" said "No new seasons
found"** (`runMonthlySync` returned 0 for an unlinked account — the worst symptom, because it looked
like success), "Export to MyAnimeList" showed `mal-push`'s accurate-but-misleading sentence with
nothing attached, and all three **stayed in the more-menu** afterwards. `reportMalLinkLost()` now
says the app's own sentence **and** calls `refreshMalLinked()`, with a **"Link again"** action to
`/onboarding/account` on the Snackbar — gated on that message, since a Link button on "No new
seasons found" would be worse than silence. The sync gate **throws** instead of returning 0. The
new-shows screen, which Scope did not name, swapped its **Retry** (the one affordance that cannot
work) for the same sentence and button. **Recognition is by message, not status** —
`isUserFacingEdgeStatus` discards the status, and 403 means "no privacy consent" in the two taste
functions — so `MAL_NOT_LINKED_MESSAGE` lives in `errorMessage.ts` and the test **pins it against
both function sources at 403**, matching on containment because `ImportRepository` prefixes its own
wrapper. Ten assertions, **six mutants each caught by exactly one**, 1221 tests over 86 suites,
`tsc` clean. **Its own check is Y**, run *inside* check U between clauses 2 and 3, where the state
it needs already exists and is restored afterwards. The other side effect this PRD names —
`mal-monthly-sync`'s cron work list dropping an unlinked account — is **not** touched: nobody is on
screen for that one, and it stays in "What is still owed".
