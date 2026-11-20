# prd/48 — The rows the sweep does not name

**Round thirty-one, 2026-11-20. Plan 62.** The second of two PRDs written in one sitting, the
standing one-per-sitting rule having been suspended by the user for this sitting only.

**This candidate was brought by the round, not inherited** — round thirty-one inherited exactly one
real entry (`prd/47`'s), the ONA/OVA mapping being gated on a count plan 54 has not produced and the
`_shared/cors.ts` wildcard having been declined twice. That makes ten of the last twelve rounds
carried by a candidate the round found rather than one on the list.

**How it was found:** checking whether `delete-account`'s `OWNED_TABLES` covers the schema, which is
a thing no test does.

---

## What was verified in the sitting

### 1. Ten tables carry a `user_id` FK to `auth.users`. `OWNED_TABLES` lists eight

Every `create table` in `supabase/migrations/` was read. Eleven tables exist; `api_cache` is the one
with no `user_id` at all.

| Table | `user_id` | In `OWNED_TABLES`? |
|---|---|---|
| `series` | `not null` → `auth.users` | yes |
| `series_entries` | `not null` → `auth.users` | yes |
| `user_library_meta` | pk → `auth.users` | yes |
| `mal_accounts` | pk → `auth.users` | yes |
| `taste_profiles` | pk → `auth.users` | yes |
| `model_call_quota` | `not null` → `auth.users` | yes |
| `recommendation_lists` | pk → `auth.users` | yes |
| `shared_libraries` | pk → `auth.users` | yes |
| **`mal_oauth_sessions`** | **nullable** → `auth.users` | **no** |
| **`mal_session_handoffs`** | **`not null`** → `auth.users` | **no** |
| `api_cache` | — | deliberately absent, asserted by a test |

### 2. Both missing tables cascade, so there is no live leak for a linked account — the defect is in the guarantee

`mal_session_handoffs.user_id` and `mal_oauth_sessions.user_id` both carry
`references auth.users(id) on delete cascade`, and `delete-account` deletes the `auth.users` row
**first**, by design. So today those rows do go.

**That is exactly what the function's own header says the sweep must not rely on:**

> Every per-user table below has `on delete cascade` on its user_id FK, so deleting the auth user is
> already what removes the data. […] The explicit sweep that follows is the belt to that braces: it
> is a no-op today, and it is what still deletes the rows if a per-user table is ever added without
> a cascading FK (or with none at all).

The sweep exists for one job — to not depend on how a FK happens to be configured today — and it
fails at that job for two tables out of ten. **A no-op belt is not the finding; a belt with two
missing notches that nobody can see is.**

### 3. The failure mode is user-visible, and it is inverted

`remaining` is not a debug field. `accountRepository.ts`:156 renders it into a sentence the user
reads: *"Your account was deleted, but some data couldn't be removed (…)."* A clean sweep produces
`remaining: []` and the success path.

A table absent from `OWNED_TABLES` **can never appear in `remaining`**. So the report is only ever
as honest as the list, and the user is told the deletion was clean about tables nothing checked.
**The function reports a guarantee it does not verify** — which is the same failure class as a test
written by reading the code under it.

### 4. `mal_oauth_sessions` rows from the sign-in variant have `user_id = null`, and no deletion ever removes them

`20260807000002_mal_accounts.sql`:46-48 says it outright, in the comment above the table: "`user_id`
is null for the 'sign in with MAL' variant (no Supabase session yet when the flow starts) and set
for the 'link MAL to my account' variant."

A null `user_id` cascades from nothing and matches no `.eq('user_id', userId)`. **So every
"Continue with MyAnimeList" that has ever been started — completed or abandoned — has left a row
that no account deletion, present or future, will remove.** This is the one place in the app where
"delete everything" demonstrably leaves something behind, and it is reachable by adding the table to
`OWNED_TABLES` *not at all*: the sweep cannot fix it. Only a prune can.

**What those rows hold, stated precisely so this is not inflated:** `state`, `code_verifier`,
`platform` (`'mobile'`/`'web'`), `return_origin`, `created_at`, `expires_at`, `used`. **No identity,
no MAL id, no email, no token.** So this is *not* a forget-me breach and not a guardrail #6
category — it is a row that outlives the account while a user-facing sentence calls the deletion
clean.

### 5. Neither table is pruned. Anywhere

There are two `cron.schedule` calls in the repo — the monthly MAL sync
(`20260808000000_monthly_sync_cron.sql`) and the `api_cache` prune (`20260812000000`:85-89, daily at
04:00 UTC). Neither touches these tables, and nothing else deletes from them: `mal-oauth-callback`
and `mal-session-exchange` mark rows `used: true` (`:133`, `:29`) and leave them.

**So both tables grow without bound, one row per OAuth attempt, forever.** The schema comment calls
them "Short-lived rows bridging mal-oauth-start -> mal-oauth-callback" — true of the *validity
window* (`expires_at` is 10 minutes and 2 minutes respectively), false of the lifetime. The repo
plainly knows the prune idiom; it was applied to the cache and not to these.

### 6. The retained `code_verifier` is spent, and that matters for how this is framed

A `used: true` row's verifier has already been exchanged and is worthless. An *abandoned* row keeps
a live verifier for its 10-minute window and a dead one thereafter. **So the accumulation is a
storage-hygiene and honesty problem, not a secret-retention one**, and the plan should not be sold
as the latter. Said here because the opposite claim would be easy to make and wrong.

### 7. No test holds the list to the schema, which is how both tables were missed

`__tests__/deleteAccount.test.ts` has four tests: it never touches the shared MAL response cache; it
deletes the `auth.users` record itself; it requires a signed-in caller; it never calls MyAnimeList.
All four are worth having. **None compares `OWNED_TABLES` to the set of tables the migrations
create.**

So the list drifts by construction: every migration that adds a per-user table is an opportunity to
forget, with no failing test and no visible symptom. Two of ten have already been taken.

### 8. `api_cache`'s exclusion is deliberate *and* asserted, which constrains how the new test can work

The exclusion is not an oversight — the function's header gives three reasons for it, and
`deleteAccount.test.ts`:47-53 asserts the string `api_cache` appears nowhere in the source, so the
paragraph cannot quietly stop being true.

**This is the design problem of the new test.** A naive "every table in the migrations must be in
`OWNED_TABLES`" fails on `api_cache` immediately. The test has to distinguish *deliberately
excluded* from *forgotten*, which means the exclusions must be written down with their reasons
somewhere the test reads — not inferred, and not hard-coded as a bare skip.

---

## Problem

`delete-account` tells the user their account was deleted cleanly. It checks eight of the ten tables
keyed to an account to say so, and nothing tests the list against the schema, so the two it misses
are invisible. One of those two holds rows that no deletion can ever reach, because their `user_id`
is null by design — and both tables have no prune, so they accumulate one row per OAuth attempt
indefinitely while being documented as short-lived.

None of it leaks personal data today: eight tables cascade, the two missing ones cascade too, and
the unreachable rows carry no identity. **The defect is that a user-facing guarantee is asserted
without being checked, and that the mechanism which exists to make it true has two gaps nobody can
see.**

## Success criteria

1. `OWNED_TABLES` covers every table in `supabase/migrations/` that carries a `user_id` column,
   except those excluded with a written reason.
2. A test derives the expected set from the migration files and fails if a table is in neither
   `OWNED_TABLES` nor the written exclusions — so a future migration that adds a per-user table
   without updating the sweep fails CI rather than shipping.
3. `api_cache` is still excluded, still for its three stated reasons, and the existing
   source-absence assertion still passes.
4. `mal_oauth_sessions` and `mal_session_handoffs` are pruned on a schedule, so a row's lifetime is
   bounded whether or not any account is ever deleted.
5. Rows with `user_id = null` are removed by that prune — the only mechanism that can reach them.
6. The "Short-lived rows" comment no longer claims a lifetime the schema does not give.
7. No applied migration's DDL is edited; comment corrections are made in place, per the precedent in
   `20260812000000_direct_postgres.sql`:19-27.

## Scope

**In:**

- `supabase/functions/delete-account/index.ts`: the two tables added to `OWNED_TABLES`, with the
  note that the sweep is **not sufficient** for `mal_oauth_sessions`' null-user rows.
- A new test deriving the per-user table set from the migrations, with an exclusions map.
- One migration: a scheduled prune for both auth transients.
- Comment corrections in place (the "Short-lived rows" sentence).

**Out, explicitly:**

- **Any change to the cascades.** They work; the sweep is the belt, and this plan fixes the belt.
- **Deleting `api_cache` rows on account deletion.** Settled, with reasons, and asserted by a test.
- **Making `mal_oauth_sessions.user_id` `not null`.** It is null for a structural reason — there is
  no Supabase user when a sign-in flow starts — so this would break the sign-in variant. The prune,
  not the schema, is the answer.
- **Any change to the OAuth flow itself**, including deleting a handoff row at exchange time instead
  of marking it `used`. Tempting and adjacent; it changes a credential path, which `CLAUDE.md` says
  needs explicit sign-off of its own. Named in q5 rather than assumed.
- **A retention policy for anything else.** `model_call_quota`'s accumulation is already considered
  and accepted in its own migration's comment.

## Constraints

- **The migration cannot be verified from this machine.** No Docker, so `db dump` is unavailable and
  a cron job cannot be read back. The verification is the user's, in the SQL editor (q7).
- `pg_cron` is already created by `20260808000000_monthly_sync_cron.sql` and re-created
  `if not exists` by `20260812000000`. The new migration follows the same idiom so it stays
  runnable standalone.
- Both tables are **deny-all to `authenticated`/`anon`** with `revoke all`, and only `service_role`
  is granted anything. A prune runs as the cron's own role; nothing about those grants may change.
- The new test reads `.sql` files from disk. It must not depend on a live database, and it must not
  become a second hand-maintained list — that would move the drift rather than remove it.
- A prune must not race an in-flight callback: a row is only removable once it can no longer be
  exchanged, which `expires_at` already states.

## Edge cases

- **A row whose `expires_at` has passed but that is still `used = false`** — an abandoned flow. It
  is unexchangeable (both functions check expiry) and must be pruned like any other.
- **A row still inside its window** must survive the prune, which is why the condition keys on
  `expires_at` and not on `used`.
- **An account deleted mid-flow**: the cascade takes the link-variant row, and the sign-in-variant
  row has no account to cascade from, so the prune is what takes it. Both paths are covered only
  with both halves of this plan.
- **A migration that adds a table with a `user_id` that is *not* a FK to `auth.users`** — the new
  test must decide whether it keys on the column name or the reference. Keying on the column name is
  the safer failure (it over-reports, forcing a written exclusion) and is what q2 recommends.
- **A table created outside `supabase/migrations/`** is invisible to the test. There are none, and
  the test's own comment should say that is the assumption.
- **A future migration that adds a per-user table and correctly updates `OWNED_TABLES`** must pass
  with no edit to the test, which is the whole point of deriving rather than listing.

## Open questions

### Asked alone — it decides whether the plan has one half or two

**q1. Does this plan include the prune, or only the sweep's completeness?**

- **(a) Both. Recommended.** The two halves fix different things and neither covers the other: the
  sweep cannot reach a null-`user_id` row (finding 4), and the prune does not make the sweep's report
  honest (finding 3). Taking only one leaves the plan's own problem statement half-answered.
- (b) Completeness only. Cheapest, no migration, no live check — and leaves the one demonstrable
  leftover row in the app untouched.
- (c) Prune only. Fixes the real accumulation and leaves the unchecked guarantee unchecked.

### Asked after q1

**q2. How does the test learn which tables are per-user?**

- **(a) Parse `supabase/migrations/*.sql` for `create table … public.<name>` and whether the body
  declares a `user_id` column; compare the set against `OWNED_TABLES` plus a written exclusions map.
  Recommended.** Keys on the column name, not the FK (edge cases, above).
- (b) A hand-written expected list in the test. Moves the drift into a second file and would have
  missed these two tables just as easily.
- (c) Query the live database. Not available (no Docker) and would make the test
  network-dependent.

**q3. How are exclusions expressed so "deliberate" is distinguishable from "forgotten"?**
Recommended: **a map in the test from table name to a one-line reason, and a failure if a table
appears in neither `OWNED_TABLES` nor that map.** `api_cache` gets the only entry, pointing at the
function header's three reasons. A bare array of skipped names would pass the same test while
recording nothing, which is how this class of list goes stale.

**q4. What is the prune's retention, and its cadence?** Recommended: **daily at 04:00 UTC** — the
same slot and shape as the `api_cache` prune, which keeps one idiom in the repo — deleting rows whose
`expires_at` is more than **one day** past. Not "delete at expiry": a day's grace costs ~nothing at
this volume, never races a callback, and leaves a short window in which a failed sign-in can still be
looked at.

**q5. Does the plan also delete a handoff row at exchange time, instead of marking it `used`?**
Recommended: **no.** It is the better long-term shape and it touches a credential path, which is its
own sign-off under `CLAUDE.md`'s "flag major changes" rule. The prune bounds the lifetime without
touching the flow; this stays a note for a later plan.

**q6. Do both tables go into `OWNED_TABLES`, given the sweep cannot fully clear one of them?**
Recommended: **yes, both** — `mal_session_handoffs`' `user_id` is `not null` so the sweep is
complete for it, and `mal_oauth_sessions`' sweep clears the link-variant rows. **The comment beside
it must say the sweep is not sufficient there and name the prune as the other half**, or a reader
will conclude the table is fully handled.

**q7. What is the user's check?** Recommended, in the SQL editor, two counts before and after
running the prune's own statement by hand:
`select count(*) from mal_oauth_sessions where expires_at < now() - interval '1 day'` and the same
for `mal_session_handoffs` — **both must go to zero**, and
`select count(*) from mal_oauth_sessions where user_id is null` must **fall**. Plus `npx jest`
for q2's test, which is a repo check rather than a live one. **Both halves are needed**: a count that
is already zero would pass for the wrong reason, so the before-figure is part of the check.

**q8. Does the "Short-lived rows" comment get corrected in place?** Recommended: **yes**, per the
precedent (finding 5 / criterion 7). Comment only.

## Steps

1. **q1 alone, then q2–q8 in one round.** Nothing is written before q1 comes back.
2. **The two tables into `OWNED_TABLES`**, with q6's comment, plus **q2/q3's derivation test**. Pure
   repo work, no deploy, checked by `npx jest`.
3. **The prune migration**, following the `api_cache` prune's idiom, plus q8's comment correction.
   The user applies it; checked by q7's counts.
4. **Deploy `delete-account`** (`--use-api --yes`, no Docker here) and confirm with
   `supabase functions list`.

Steps 2 and 3 are independent and either may land first. Step 4 follows step 2 only.

---

## SIGNED OFF 2026-11-20

Written and signed the same day. **Eight questions, q1 asked alone as the PRD required. All eight as
recommended** — but re-reading them together produced two things no question contained, and the
first changes how the plan's own test may be read.

- **q1 (a)** — **both halves.** Asked alone. Neither covers the other: the sweep cannot reach a
  null-`user_id` row, and the prune does not make the "deleted cleanly" report honest.
- **q2 (a)** — the test parses `supabase/migrations/*.sql` for tables declaring a `user_id` column,
  keying on the column name rather than the FK so it over-reports and forces a written exclusion.
  **Feasibility verified:** `__tests__/markAllWatched.test.ts`:285-288 already reads migration SQL
  from disk with `readFileSync(join(repoRoot, rel))`, so this extends an existing idiom to a
  directory scan rather than inventing one.
- **q3 (a)** — exclusions are a map from table name to a one-line reason; the test fails when a
  table is in neither `OWNED_TABLES` nor that map. `api_cache` gets the only entry.
- **q4 (a)** — daily at 04:00 UTC, deleting rows more than **one day** past `expires_at`. **One cron
  job, not two:** see finding 2.
- **q5** — no. The handoff row keeps being marked `used` rather than deleted at exchange time; it is
  the better long-term shape and it touches a credential path, so it is its own sign-off.
- **q6 (a)** — both tables go into `OWNED_TABLES`, with the comment saying the sweep is **not
  sufficient** for `mal_oauth_sessions` and naming the prune as the other half.
- **q7 (a)** — the user's before-and-after counts, in the SQL editor, plus `npx jest`.
- **q8 (a)** — the "Short-lived rows" comment corrected in place, DDL untouched.

### 1. The interaction: a green completeness test must never be read as "deletion is complete"

q2's test and q1's prune half **do not meet, and nothing in either question says so.**

The test compares `OWNED_TABLES` to the tables the migrations declare. Under q6 both missing tables
are added, so **the test goes green.** But the defect that actually leaves rows behind — a
`user_id` that is null, so the row cascades from nothing and matches no `.eq('user_id', …)` — is
**invisible to that test**, because the table is listed and the column exists. A future migration
adding another nullable-`user_id` table would re-create this exact defect with the test still
passing.

**So two things are required of the implementation, and neither is in a question:**

- The test's own header must say what it does **not** prove: that a listed table's rows are
  actually reachable by the sweep. The only thing that proves the prune works is q7's live counts.
- The exclusions map's entry format should carry the nullable case, so a nullable-`user_id` table
  has to be acknowledged in writing rather than passing silently. Whether that becomes a second
  assertion or a documented convention is a build-time call; **what is not optional is that the
  green test stops implying a guarantee it does not check** — which is the same defect, one level
  up, as `delete-account` reporting a clean sweep over a list nothing verifies.

### 2. One cron job, not two — and the repo's idiom allows it

`20260812000000_direct_postgres.sql`:85-89 is the pattern: one `cron.schedule` with a name and a
`$$ … $$` body. That body may hold **both** deletes separated by a semicolon, so the plan ships
**one** job — `prune-oauth-transients` — rather than two with near-identical names. One name to find
in `cron.job`, one thing to unschedule, and the two tables are the same concern on the same cadence.

### 3. Checked so a builder does not re-check it: the sweep has the grants it needs

Adding `mal_oauth_sessions` and `mal_session_handoffs` to `OWNED_TABLES` means `delete-account`
issues a delete against two tables whose RLS is deny-all and whose grants exclude
`authenticated`/`anon` entirely. **`20260807000003_service_role_grants.sql`:8-9 grants
`service_role` all four verbs on both**, and `supabaseAdmin` is `service_role`. No permission
surprise, and `isMissingTable` already covers the case where a migration has not been applied yet.

### 4. What stays true from the writing, restated because it is the plan's whole frame

**There is no live leak.** Ten tables carry a `user_id`, eight are listed, and both missing ones
cascade today. The defect is that `delete-account` reports a guarantee it does not check — and
`remaining` is rendered into a sentence the user reads (`accountRepository.ts`:156), so a table
absent from the list can never appear there. **The rows that genuinely outlive every deletion
(`mal_oauth_sessions.user_id is null`) carry no identity, no MAL id, no email and no token**, so
this is hygiene and honesty, not secret retention and not a guardrail #6 category. Do not re-sell it
as one.

### The steps as signed off — three

1. The two tables into `OWNED_TABLES` with q6's comment, plus q2/q3's derivation test carrying
   finding 1's caveat in its header. Pure repo work, checked by `npx jest`.
2. The prune migration — one job (finding 2), plus q8's comment correction. **The user applies it;
   q7's before-and-after counts are the check.**
3. Deploy `delete-account` (`--use-api --yes`, no Docker here), confirmed with
   `supabase functions list`.

Steps 1 and 2 are independent and either may land first. Step 3 follows step 1 only.
