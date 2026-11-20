# prd/52 — The sweep with no budget, no isolation, and a schedule nobody has read back

**Round thirty-five, 2026-11-21. Plan 66.** The **last candidate in the pool** — round thirty-two
found it while writing `prd/49`, round thirty-three left it, round thirty-four left it again on the
ground that its file was about to be rebased twice, and both of those rebases are now signed. Nothing
else was inherited and round thirty-four's own sweep came back empty, so this is written with no
alternative offered.

**The entry, as `build_plan.md` held it:**

> **The sweep has no budget, no isolation, and a schedule nobody has ever read back.** Four verified
> parts: N sequential MAL calls per account against the measured **150 s request idle timeout**
> (`docs/research/supabase-edge-function-limits.md`) at up to 20 s each; no `try` per series or per
> account, so one throw ends the sweep for every account behind it in `mal_accounts` scan order
> (`index.ts`:160-170); `net.http_post` called with **no `timeout_milliseconds`**
> (`20260808000000_monthly_sync_cron.sql`:20), whose default is a **vendor fact this repo has not
> read** — that is the q1-asked-alone; and that migration **still ships
> `YOUR-PROJECT-REF`/`YOUR-ANON-KEY`/`YOUR-CRON-SECRET` placeholders**, so whether the live
> `cron.job` row is even correct is unknown and unreadable from this machine. **Part of this is
> blocked on the user** (a `cron.job`/`net._http_response` read), which is why plan 63 did not fold
> it in — the shape plan 60 chose against. A round taking it should expect to split it.

**All four parts verified. The entry is right about each of them and wrong about one thing: this does
not need to be split, and the part it calls "blocked on the user" is a user-run check, which is what
every step in this repo ends with anyway.** What it is genuinely blocked on is one *read* that
decides the plan's shape — and that read is q1, asked alone, exactly as the entry predicted, just for
a different reason than it gave.

**The finding that reframes the whole plan is finding 5: the live `cron.job` row was written by a
migration that contains placeholders, so either someone edited it by hand afterwards, or the monthly
sweep has never fired in its life.** Round thirty-two found that the sweep's *write* has never
succeeded (plan 63). If q1 comes back holding placeholders, then two consecutive rounds will have
found two independent reasons the monthly sync has never once worked end to end.

---

## What was verified in the sitting, and what it changed

### 1. The isolation defect is worse than "one throw ends the sweep" — which accounts are lost is arbitrary and silent

The three levels, read top to bottom:

```ts
// :166-169, the cron path
for (const { user_id } of linkedAccounts ?? []) {
  totalSeriesWithNewSeasons += await syncUserSeries(user_id);
  usersProcessed++;
}
```

```ts
// :147-149, within one account
for (const row of eligible) {
  if (await syncOneSeries(row.id)) seriesWithNewSeasons++;
}
```

```ts
// :126-135, within one series — the two throws
const { error: insertError } = await supabaseAdmin.from('series_entries').insert(newEntries);
if (insertError) throw insertError;
…
if (updateError) throw updateError;
```

**There is no `try` at any of the three levels.** A single `insertError` on one series of one account
unwinds through `syncOneSeries` → `syncUserSeries` → the account loop → the top-level `catch` at
`:177-179`, which returns a 500. Three consequences, and the second is the one worth building for:

- **Every account after the failing one in scan order is never swept.** `select('user_id')` with no
  `order by` returns rows in whatever order Postgres produces them, so **which accounts get swept is
  arbitrary and can change between runs.** A user could go months without a sweep because another
  account's series has a bad row, and nothing anywhere would say so.
- **`usersProcessed` and `totalSeriesWithNewSeasons` are discarded on the failure path.** The counts
  accumulate in locals and are only returned at `:170`; the `catch` returns an error object instead.
  So a sweep that successfully processed nine accounts and threw on the tenth reports **nothing about
  the nine** — not even to the logs.
- **For the cron caller this is invisible by construction.** `pg_net` drops the response body
  (`prd/50`'s Scope says so, and finding 6 below has the reading). So the 500 goes nowhere, no retry
  exists, and the next signal is a month later.

**Plan 63 makes this strictly more likely to fire, not less.** Its step 3 adds `unique (id, user_id)`
and a composite FK to `series`; a composite FK is one more way for `:126`'s insert to return an
error, and plan 63's whole premise is that this insert has been failing all along.

### 2. Plan 64 already builds the vocabulary this plan needs, and explicitly scoped this out

`prd/50`'s Scope, verbatim: *"Write-failure isolation, the 150 s budget, `net.http_post`'s timeout,
the cron placeholders. Round thirty-two's other candidate, in full."* So this is the other half of a
deliberate split, not an overlap — and the half that landed first left three things behind that this
plan builds on rather than reinvents:

- **`syncOneSeries` already returns a three-way outcome** instead of a boolean (`prd/50` finding 2),
  so an "aborted" or "failed" outcome has somewhere to go.
- **A per-account abort already exists** — `prd/50` q5(a): a 429 aborts that account's remaining
  series. So "stop this account, continue the sweep" is already a shape the function knows, and
  **the write-failure isolation this plan adds is the same shape with a different trigger.**
- **The response already carries three integers** and the client already defaults absent fields to
  zero (`prd/50` step 2). A fourth count, or a fourth classification, is additive to a shape that is
  already deployed.

**So this plan is small in the code and its risk is almost entirely in the migration half.** That is
the opposite of how the entry reads.

### 3. The budget's binding ceiling is different for each caller, and for the cron it is not the one the entry names

The entry cites the **150-second request idle timeout** from
`docs/research/supabase-edge-function-limits.md`. That reading also establishes that the timeout is a
deadline on *sending a response*, and that **the function keeps running after the caller has been
told it failed.** Put those together against the two callers:

| Caller | What a 150 s breach does | What actually binds |
|---|---|---|
| **The button** (`SyncRepository.ts`, one account) | 504 with an empty body, surfaced as `FunctionsHttpError`; the user sees a failure | **the 150 s idle timeout** — real, user-visible |
| **The cron** (`pg_net`, every account) | nothing: nobody reads the response, and the function keeps sweeping | **the wall clock**, and `pg_net`'s own timeout (finding 6) |

**So the entry's framing is right for the button and wrong for the cron.** For the scheduled run, a
150-second breach is not a failure at all — it is invisible, and the sweep carries on. What stops the
cron run is the wall-clock ceiling, which that same reading records as a **vendor
self-contradiction** (plan-split 400 s/150 s, *and* a flat 400 s, *and* "the max execution time is
150s", on Supabase's own pages). **This plan must not pick one of those three numbers and build a
budget on it.** The budget has to be a value this repo chooses and states, below the smallest
credible ceiling, for its own reasons — which is q3.

### 4. The multiplier is the 20-second per-call timeout, and the arithmetic is already paid for

`_shared/malProxy.ts`:10 — `REQUEST_TIMEOUT_MS = 20_000`, armed per request at `:13-14`, and
`malGetPublic` throws on every non-2xx at `:34-37`. `syncOneSeries` makes **at least one** call (the
last known season, `:95`) plus one per discovered sequel (`:103`), all sequential, all awaited.

So per account the cost is `E × L` where `E` is the count of `manual_status = 'NONE'` series and `L`
is MAL's latency — **and the shape of that verdict is already in the repo**:
`docs/research/supabase-edge-function-limits.md` closes with exactly this arithmetic for `mal-push`
("**the 504 fires at N ≳ 150 / L**"). Cite it; do not re-derive it. **What neither that reading nor
this one has is a measured `L`**, and the honest consequence is that the budget cannot be justified
by arithmetic — only bounded by it. One slow or hanging call costs 20 seconds, so **eight hanging
calls exhaust the button's entire window**, which is the number worth writing down.

### 5. The migration cannot work as committed, so the live row is either hand-edited or has never worked

`20260808000000_monthly_sync_cron.sql`:21-24, verbatim:

```sql
url := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/mal-monthly-sync',
headers := jsonb_build_object(
  'Authorization', 'Bearer YOUR-ANON-KEY',
  'x-cron-secret', 'YOUR-CRON-SECRET',
```

`YOUR-PROJECT-REF.supabase.co` does not resolve. `YOUR-CRON-SECRET` cannot equal `CRON_SECRET`, so
`isCronCall` (`:153-156`) would return false even if it did — the request would fall through to
`getRequestUserId`, find no user, and return **401**. **So a `cron.job` row holding what this
migration commits is a job that fails every month, silently, at the network layer.**

The migration's own header (`:5-12`) tells a human to replace the placeholders *before running it*.
That instruction is to a person, not to a tool, and nothing in the repo records whether it was
followed. **Which means exactly one of two things is true, and they need different plans:**

- **The row was hand-edited** (or the migration was run with substitutions) and the job is correct —
  in which case this plan's migration half is only about making the committed file honest, and the
  risk is that a future `db reset` or fresh project silently installs the broken version.
- **The row holds the placeholders** — in which case **the monthly sweep has never fired**, every
  statement in this repo about a monthly cadence describes something that has not happened, and this
  plan has to repair a live job as well as the file.

**That is q1, and it is the one thing that cannot be read from this machine.** Memory of this repo's
tooling is the reason: the Supabase CLI is linked and logged in, but `db dump` needs Docker, which
this environment does not have, so a live `cron.job` row cannot be read back here. The user reads it
in the SQL editor in about ten seconds.

**One related vendor fact deliberately NOT asserted here:** whether pg_cron's named
`cron.schedule(jobname, …)` upserts over an existing job of the same name. If it does, re-applying
this migration after a hand-fix would clobber the live row back to placeholders — which would make
the committed file an active hazard rather than an untidy one. **This has not been read**, and no
step below depends on it; it is named so that whoever writes the migration half reads it first rather
than assuming either way.

### 6. `net.http_post`'s unset timeout — the reading

**Commissioned and LANDED 2026-11-21 with the `research` skill, per `CLAUDE.md`'s Vendor facts
section, because a default that decides a design must be read rather than remembered. It is
`docs/research/pg-net-http-post.md`, and it confirmed this section's framing while correcting two
things in the signed step list — see "What the reading changed" below.**

**The default is `5000` — five seconds**, read from the `CREATE FUNCTION` statement itself
(`sql/pg_net.sql` at `v0.20.4`, commit `698fb055`): `timeout_milliseconds int DEFAULT 5000`.
Identical at `v0.20.5` and on `master`, and no upgrade script between `0.19.7` and `0.20.4` touches
it. **Three first-party sources give three different numbers** — pg_net's shipped README says `1000`,
Supabase's own pg_net docs page says `2000` (and its page is seventeen days *newer* than the upstream
fix, so it is a live error), and the SQL file says `5000`. The SQL file wins because it is not
documentation: it is the statement `create extension` executes. **Both prose sources err toward
making the timeout look tighter than it is**, which is the direction that would have made "the sweep
is being chopped off" more plausible than it is.

**The framing in this section is confirmed.** pg_net sets the value as libcurl's `CURLOPT_TIMEOUT_MS`
(`src/core.c:104`), an all-covering client-side bound. It aborts **Postgres' side only** and sends no
cancellation of any kind — curl's pages are silent on the remote server, and
`docs/research/supabase-edge-function-limits.md` already establishes the Edge Function keeps running.
**So the sweep has never been truncated by this. It has been un-watched after five of the up to 150
seconds it is entitled to take.** The unset timeout is an **observability** defect, not a termination
one, and a longer value would not make the sweep finish — it would make `net._http_response` able to
say whether it did.

**What the reading changed, and both corrections are to things this PRD had already signed:**

1. **Step 1's second query names a column that does not exist.** The table's columns are
   `id, status_code, content_type, headers, content, timed_out, error_msg, created` — there is no
   `status`, so the signed query would have failed outright. Corrected in q1 below. The right
   predicate is **`where status_code >= 400 or error_msg is not null`** (Supabase's page has this
   one right); pg_net's own README advice of `where status_code >= 500` **cannot find a timeout at
   all**, because `insert_response` NULLs every column except `id`, `timed_out` and `error_msg` on
   the non-`CURLE_OK` branch.
2. **The 6-hour TTL is much weaker than it sounds, which makes step 1's second query worth
   running.** The setting is `pg_net.ttl` (not `net.http_response_result_ttl`, a name that appears in
   no source), default `'6 hours'`, and it is applied **by pg_net's own background worker, and only
   while that worker has other work** — the README says so in as many words, and the delete is
   `limit batch_size` (200) called once per worker iteration. **This project's pg_net worker is idle
   essentially all month**, making one request on the 1st, so **the row from the last run may well
   still be there** regardless of its age. This PRD's drafting assumed the opposite.

**And that makes step 1's second query diagnostic rather than decorative**, which is the most useful
thing the reading bought: a job that **fired and worked** records `timed_out = true` with an
`error_msg` that **names the timeout in force** (`"Timeout of %d ms reached. Total time: …"`), because
any real sweep exceeds 5 s — so a `timed_out` row is **normal, not a failure**. A job pointed at
`YOUR-PROJECT-REF.supabase.co` records a DNS/connect failure with a different `error_msg` entirely.
**The two are distinguishable from one row**, and that row would settle q1 on its own.

Three further facts worth having before step 4 is written: **a request in flight has no row in either
table** (the queue row is deleted on consumption and the response row is only inserted on
`CURLMSG_DONE` — pg_net's own source carries the `TODO` conceding it), so an empty result never means
"nothing was sent"; **the request happens whether or not anyone reads the response, but only if the
transaction commits**, which `cron.schedule`'s command does, so the repo's call is correct on that
point; and **there is no clamp in any released version** — `pg_net.max_timeout_ms` is `master`-only
and unreleased, so today `0` means no timeout and any `int4` is accepted.

### 7. Three things checked and deliberately left out

- **No index on `series (user_id, manual_status)`.** The eligibility query at `:143` filters on
  both; `idx_series_user_updated` covers the `user_id` prefix and the rest is a filter. At this
  app's row counts that is nothing, and adding an index to a personal library would be optimisation
  without a measurement.
- **`select('user_id')` on `mal_accounts` is unpaginated** (`:162`). PostgREST applies a row ceiling
  whose hosted default this repo has not read, and with a single-digit account count the question is
  moot. Named rather than fixed, so a later round does not file it as new.
- **`mal-import`'s own sequential MAL loop** has the same shape and is a different function with a
  different caller (a user watching a progress screen). Out.

---

## Problem

`mal-monthly-sync` has no failure isolation at any of its three loop levels, no bound on how long it
may run, and a schedule whose live definition nobody has ever read back. One bad row in one account's
library ends the sweep for every account behind it in an arbitrary scan order, discards the counts
for the accounts that did succeed, and — on the scheduled path — reports this to nobody. The run has
no budget, so its duration is `E × L` with no ceiling it respects, against a 150-second deadline that
is real for the button and irrelevant for the cron. And the migration that created the schedule ships
placeholder values that cannot work, so whether the monthly run has ever fired is unknown.

## Success criteria

1. **One series' failure costs that series.** A throw inside `syncOneSeries` is caught, classified,
   counted and the loop continues.
2. **One account's failure costs that account.** A throw inside `syncUserSeries` is caught, the
   account is counted as failed, and every remaining account is still swept.
3. **A partially successful sweep reports what succeeded.** The counts for completed accounts
   survive a later failure and reach the response and the logs.
4. **The sweep stops before the platform stops it**, at a budget this repo chooses and states, and
   says that it stopped early rather than reporting a clean finish.
5. **The button's behaviour on a healthy account is unchanged**, and its failure sentences remain the
   ones plan 64 established — this plan adds classifications, it does not reword.
6. **The committed migration is one a fresh project can apply and get a working job from**, or it
   refuses to install a broken one rather than installing it silently.
7. **The live `cron.job` row is known** — read once, recorded, and matching what the repo believes.
8. **Whatever the scheduled run does is recorded somewhere a person can read later**, given that its
   response is discarded by design.

## Scope

**In:**

- `supabase/functions/mal-monthly-sync/index.ts` — `try` at the series and account levels, the
  budget check, the counts that survive a failure, and the log lines. **Rebased onto plans 63 and
  64**, both signed: `syncOneSeries(seriesId, userId)` returning a three-way outcome, and the
  three-integer response.
- `supabase/migrations/` — one new migration for the schedule, per q4. **The existing
  `20260808000000` file is not edited in place** (it is applied on the remote; editing an applied
  migration is how a migration history diverges, which this project has already repaired once).
- `src/domain/syncResult.ts` — `prd/50` step 2's sentence module, extended for any new
  classification. Its Jest test extended with it, every figure derived on paper.
- `docs/research/pg-net-http-post.md` — the reading, landed in the same sitting.
- `SPECS.md` §6 — one clause on the budget and on what a partial sweep reports.

**Out, explicitly:**

- **Retrying anything.** A retry inside a sweep with no budget is the one change that could turn a
  slow month into a timed-out one; a retry inside a sweep *with* a budget spends the budget on the
  call most likely to fail again. The user's button is the retry.
- **Making the cron run's result visible in the app.** There is no channel — `pg_net` discards the
  response. Criterion 8 is served by logs and by `net._http_response`, not by an in-app banner. An
  "last sync failed" surface is a feature and needs its own PRD.
- **Caching the detail call.** `CLAUDE.md`'s Conventions: new-season detection *is* a request for
  fresh data and a cache hit there is a bug. Unchanged, and the budget must not be implemented as a
  cache.
- **The walk, the cycle guard, the eligibility filter, the three duplicated domain helpers.**
- **The failure *vocabulary* for MAL reads** — plan 64 owns it. This plan classifies *write* and
  *account-level* failures and reuses 64's classifier rather than adding a second one.
- **`mal-import`, `mal-push` and the two sibling proxies.** Different functions, different callers.
- **The missing composite index and the unpaginated `mal_accounts` read.** Finding 7.
- **Rotating `CRON_SECRET`.** If q1 shows the live row is wrong, fixing it is in scope; rotating a
  secret that may be fine is not.

## Constraints

- **Plans 63 and 64 land first.** Both are signed, both change this file, and 63 additionally adds
  the constraint that makes `:126`'s insert fail in one more way. Building this first would mean
  writing the isolation against a signature that changes twice.
- **The budget is a number this repo states, not one it reads off a vendor page.** Finding 3: the
  wall clock is a recorded vendor self-contradiction, so the budget is chosen below the smallest
  credible value and the reason is written at the constant.
- **A budget must never make a *healthy* sweep report failure.** Stopping early is a third outcome,
  not an error, and it must be distinguishable in the response and the sentence from both "nothing
  found" and "something broke" — which is exactly the distinction plan 64's three integers already
  carry.
- **The client must survive an old deployed bundle and vice versa.** Same constraint plan 64 carried:
  a count or field absent from an older deployment reads as zero, never `NaN` or `undefined`.
- **No secret, token, URL or personal data in any log line.** A `mal_id`, a `series_id`, an account
  **count** and an HTTP status are all acceptable; a `user_id` in a log line is not, and the existing
  lines do not carry one.
- **The existing applied migration is not edited.** Additive only.
- **Nothing in `supabase/functions/` becomes a home for domain logic.** The function counts and
  classifies; `src/domain/syncResult.ts` decides what the counts mean.

## Edge cases

1. **Every account fails.** The response is honest about zero successes and N failures, and the
   sentence does not read as "nothing to do".
2. **The budget expires before the first account.** Report "stopped early, 0 accounts swept" — not a
   clean run, and not an error.
3. **The budget expires mid-account.** That account is partially swept, which is *correct* and
   durable: the seasons it did write are written. The next run picks up from the new last-known
   season, so a partial sweep is self-healing rather than a state to repair.
4. **One account, the button path.** The budget must be large enough that a normal library never
   trips it, or the feature regresses into "stopped early" for everyone. The relationship between
   the budget and the 150 s deadline is q3's whole content.
5. **A throw from `supabaseAdmin` itself** (connection, not a row) — indistinguishable from a bad row
   at the call site, and treated the same. Isolation does not require telling them apart.
6. **An account with zero eligible series.** Already a no-op; must not count as a failure or as a
   success.
7. **The live `cron.job` row holds placeholders** (q1's second branch). Then criterion 7 is met by
   *creating* a correct job, and the plan grows a step the user runs.
8. **`net.http_post` times out before the sweep finishes.** Per finding 6 the sweep continues; what
   is lost is the record. The plan must not treat a timed-out invocation as a failed sweep.
9. **Two runs overlapping** — a user pressing the button while the cron run is in flight. Both write
   the same rows idempotently-ish via the known-id guard at `:102`, but nothing serialises them. Out
   of scope and named: with a monthly schedule and one user, the window is negligible.

## Open questions

### Asked alone — it decides whether this plan repairs a live job or only a file

**q1. Read the live schedule and the recent invocation history, and paste both back.** In the
Supabase SQL editor:

```sql
select jobid, jobname, schedule, active, command from cron.job;
select id, status_code, timed_out, error_msg, created
  from net._http_response order by created desc limit 20;
select name, setting from pg_settings where name like 'pg_net%';
```

**Queries corrected 2026-11-21 after the pg_net reading landed** — the signed version named a
`status` column that does not exist, and the third query was added because whether any `pg_net.*`
setting has been changed from default is unknown and cheap to find out.

**What the first query decides, and it is the whole of step 1's value:** a `command` holding the real
project ref and secret → the job exists, and step 4 is only the comment and the `CLAUDE.md` entry
(criterion 6). A `command` still holding `YOUR-PROJECT-REF` → **the monthly sweep has never run**,
and step 4 gains the user's `cron.schedule` repair plus a check that it fires. No row at all → the
migration was never applied to the remote, and the same repair applies.

**What the second query adds, now that finding 6 has the reading:** it is **diagnostic, not
decorative**, and the drafting of this PRD was wrong to expect it blank. `pg_net.ttl`'s six hours are
applied by pg_net's own worker *only while that worker has work*, and this project's worker is idle
all month — so the row from the last run may well have survived. **A `timed_out = true` row whose
`error_msg` names the timeout is the signature of a job that fired and worked** (any real sweep
exceeds 5 s), while a DNS or connect failure in `error_msg` is the signature of the placeholder URL.
**One row distinguishes them, and would settle this question on its own.** An empty result still
means nothing either way, because a request in flight has no row anywhere.

### Asked after q1

**q2. Where does the isolating `try` go — both levels, or one?**

(a) **Both** — per series inside `syncUserSeries`, and per account inside the cron loop.
(b) **Per account only**, on the argument that a series-level failure within one account is that
account's problem and the account is the unit a user cares about.

**Recommended: (a).** Criterion 1 and criterion 2 are different failures with different blast
radii, and (b) still loses every remaining series of the affected account to one bad row. The cost of
(a) over (b) is one `try` block.

**q3. What is the budget, and is it one value or two?**

(a) **One value**, ~120 s, checked before each series, applied to both callers.
(b) **Two values** — a tighter one for the button (where the 150 s idle timeout is real and
user-visible) and a looser one for the cron (where only the wall clock binds).
(c) **A count, not a clock** — cap series-per-account and accounts-per-run.

**Recommended: (b), 120 s for the button and 240 s for the cron.** Finding 3 is the reason: the two
callers have genuinely different ceilings, and collapsing them either wastes most of the cron's
window or puts the button over its deadline. (c) is rejected because the thing being bounded is
*time* — one hanging call is 20 s regardless of how few series it belongs to. **The budget is checked
between series, never mid-call**, since nothing can interrupt an awaited `fetch` except its own
`AbortController`.

**q4. How is the schedule fixed, given that `20260808000000` is already applied?**

(a) **A new migration** that re-creates the job, reading the values from Postgres settings
(`current_setting`) or from a `vault` secret rather than hardcoding them.
(b) **A new migration** that simply raises an exception if the values are still placeholders, leaving
the job's creation to the user's own SQL — so the repo refuses to install a broken job rather than
silently installing one.
(c) **Leave the migration alone**; document the manual step in `CLAUDE.md`'s Setup/secrets and treat
the live row as configuration, like the dashboard-only settings already recorded there.

**Recommended: (c) plus the comment half of (b).** This repo already has a category for
"configuration no migration can set" — the Redirect URLs list, "Allow anonymous sign-ins",
`MAL_CLIENT_ID`, `SITE_URL`, `GROQ_API_KEY` — and the cron job's URL and secret belong in it for the
same reason: they are per-project values, and committing a mechanism to inject them buys nothing for
a single-project app. What the file must stop doing is *looking* like something that works. **(a) is
the tempting answer and should be declined explicitly:** `vault`/`current_setting` plumbing is real
complexity for one row that is set once in this project's life.

**q5. Does a failed account get a count of its own in the response?**

(a) **Yes** — a fourth integer, `accountsFailed`, alongside plan 64's three.
(b) **No** — accounts are a cron-path concept and the button only ever sweeps one, so the account
outcome belongs in the logs rather than the response shape.

**Recommended: (a), with (b)'s instinct honoured in the sentence.** The count costs nothing and makes
criterion 3 checkable; `src/domain/syncResult.ts` then ignores it on the button path, where it is
always 0 or 1 and the series counts already say more.

**q6. What does the scheduled run write, given nobody reads its response (criterion 8)?**

(a) **`console.log` only** — one summary line per run plus one per failed account, read in the
dashboard's function logs.
(b) **A row in a new table** — a `sync_runs` log with counts and a timestamp, readable by the owner.
(c) **(a) now, (b) if it is ever needed.**

**Recommended: (c).** (b) is a new table, new RLS, a new `delete-account` sweep entry and a new
`prd/48`-shaped question about what deleting an account does to it — all for an observability need
that one log line may satisfy. **Explicitly: if (b) is ever wanted it is a new PRD**, because a
per-account table holding sweep history is a data-model change, and `CLAUDE.md`'s guardrail #6 makes
adding a category of per-user server-side data a decision that goes back to the user.

**q7. Does the budget get a test?**

(a) **Yes** — the deadline decision extracted as a pure predicate in `src/domain/` and unit-tested,
the shape `persistedQueries.ts` uses.
(b) **No** — assert the classification and counting in `src/domain/syncResult.ts`'s test, and leave
the clock itself untested.

**Recommended: (b).** A pure `shouldContinue(elapsed, budget)` is a comparison operator with a name;
its test would assert that `>` works. What is worth testing is that a stopped-early run produces the
right sentence, and that is `syncResult.ts`'s test either way.

**q8. One step or several?**

**Recommended: four.** (1) the isolation and the counts, with the button check; (2) the budget, with
its own check; (3) the migration comment and the `CLAUDE.md` entry, plus — if q1 says so — the user's
job repair and a check that it fires; (4) `SPECS.md` §6 and the research file's row. Step 1 is the
one that fixes a real failure and should not wait behind the budget's design.

## Steps (provisional until sign-off)

1. **Isolation and the surviving counts.** `try` per series and per account (q2), `accountsFailed`
   (q5), counts accumulated so a later throw cannot discard them, and q6's log lines. **Check:** the
   user deploys, then — in the SQL editor — makes one series' insert fail (e.g. an entry row whose
   `mal_id` collides) and presses "Check for new seasons": the run must report the other series
   rather than one error, and a second account's data must be untouched.
2. **The budget.** q3's two values, checked between series, reported as a third outcome through
   plan 64's existing shape. **Check:** with the budget temporarily set to 1 s, the button reports
   stopping early — not a failure, and not "no new seasons found".
3. **The schedule.** The migration comment, the `CLAUDE.md` Setup/secrets entry, and q1's repair if
   it is owed. **Check:** the user re-runs q1's first query and the row matches what the repo now
   says; if the job was repaired, one manual `select net.http_post(...)` with the real values returns
   a request id and the function logs show a sweep.
4. **The documents.** `SPECS.md` §6's clause, and `docs/research/pg-net-http-post.md` with its row in
   the index. **Check:** the user reads §6 and agrees it describes what a partial or stopped-early
   sweep reports.

**Order:** 1 before 2 (a budget that stops early is a failure path, and the failure paths should be
isolated before one is added), 3 independent, 4 last.

---

## SIGNED OFF 2026-11-21 — **the day it was written. Two of the eight went to the user, both came back as recommended — and the re-read corrected one of this PRD's own recommended numbers, found that the plan has NO migration at all, and turned q1 from a blocker into step 1**

**The answers.** **q1 — not answered, promoted to step 1 of the plan** with its own check, so the
branch stays in the plan rather than holding the sign-off. **q2 (a)** `try` at both the series and
the account level. **q3 (b)** two budgets — **but the cron value is corrected from 240 s to 120 s by
finding 1 below**. **q4 (c)** the schedule is configuration, not a migration; `vault`/`current_setting`
declined explicitly. **q5 (a)** `accountsFailed`, a fourth integer. **q6 (c)** `console.log` now, a
table only if it is ever needed and then as its own PRD. **q7 (b)** no separate budget test. **q8 —
CHANGED to five steps**, by q1's promotion.

**Six findings. The first corrects this PRD, the second shrinks the plan, and the fifth is a rule the
questions never asked about.**

### 1. q3's recommended 240 s for the cron is wrong unless this project is on a paid plan

The PRD recommended 120 s for the button and 240 s for the cron, on the reasoning that the cron is
bounded by the wall clock rather than the 150 s idle timeout. **That is right about which ceiling
binds and wrong about its value.** `docs/research/supabase-edge-function-limits.md` records the wall
clock as **400 s on paid and 150 s on free** — and this repo has never recorded which plan the
project is on. **On the free plan a 240 s budget is unreachable: the platform kills the function at
150 s, so the budget would never fire and the "stopped early" path this plan exists to add would be
dead code on the only caller that needs it.**

**Corrected: 120 s for both**, and the **structure** of two separate constants is kept exactly as
q3(b) answered — so that a paid plan later raises the cron's value alone, with the button's
untouched. The comment at the constants states both the 150 s free-plan wall clock and the fact that
the value is **chosen, not derived**, since the vendor gives three mutually contradictory numbers for
that ceiling.

**This is the specific error the sign-off re-read exists to catch:** the PRD argued correctly that
the budget must not be built on a vendor number, then picked one that only holds on a plan tier
nobody has verified.

### 2. q4(c) + q1-as-step-1 means this plan has **no migration at all**

The PRD's Scope said "one new migration for the schedule, per q4" and its own banner said the risk
was "almost entirely in the migration half". **Both are now wrong.** q4(c) puts the cron URL and
secret in the "configuration no migration can set" category, and q1's promotion means that if the
live row *is* broken, the repair is a `select cron.schedule(...)` the user runs in the SQL editor —
which is configuration, not schema. **So nothing in `supabase/migrations/` is touched by this plan,
additively or otherwise.** The deliverables are one Edge Function, one domain module, one test, and
three documents.

That is a materially smaller plan than the entry advertised, and it removes the one thing that would
have needed the migration-history care this project has already had to repair once.

### 3. The placeholder call fails at DNS, and the 401 is only the second-order case

The PRD said a placeholder cron call "would fail `isCronCall` and fall through to a 401". Verified
and now stated in the right order: `getRequestUserId` (`_shared/supabaseAdmin.ts`:17-24) rejects
`Bearer YOUR-ANON-KEY` at `supabaseAdmin.auth.getUser(token)` and returns null, so `index.ts`:174
answers `{ error: 'Not signed in.' }, 401`. **But `YOUR-PROJECT-REF.supabase.co` does not resolve, so
the request never reaches the function and the real failure is at the network layer** — which matters
for q1's second query, because a DNS failure and a 401 are different rows (or different silences) in
`net._http_response`. The 401 is what happens only if the URL was substituted and the secret was not.

### 4. The fourth integer needs a precedence rule on the button path, which q5 did not ask for

`accountsFailed` is always 0 or 1 when the button calls, because the button sweeps one account. **A
sentence that says "1 account couldn't be checked" to a single-account caller is worse than the
series counts it replaces** — it tells the user something about a concept their screen has no notion
of. So `src/domain/syncResult.ts` takes the count but **suppresses it whenever the caller is the
button**, falling through to plan 64's existing series-level sentence. On the cron path nothing reads
the sentence at all, so the count's only consumer is the log line. Same shape as plan 64's own
precedence work (its finding 4), and for the same reason.

### 5. q6's log line cannot name the account, and that collides with criterion 8

`CLAUDE.md`: **no secrets, tokens, or PII in logs.** A `user_id` is exactly what a person debugging
"which account failed" would want, and exactly what may not be written. **Resolved by logging the
`series_id` and the account's ordinal position in the sweep, never the `user_id`** — a `series_id` is
not personal data, and it is enough to find the owning row by hand in the SQL editor, which is the
only place anyone would be looking anyway. Criterion 8 is met without the identifier.

**And one consequence worth stating: this makes the ordinal meaningful, so the sweep must impose an
order.** `select('user_id')` has no `order by` today (finding 1 of the PRD), so "account 7 of 12"
names nothing stable. **Add `.order('user_id')`** — not for determinism's own sake but because the
log line this plan adds is useless without it. It also makes finding 1's "which accounts get swept is
arbitrary" false going forward, which is a second reason to take it.

### 6. The budget is checked between series, and that is a real limit, stated

Nothing can interrupt an awaited `fetch` except its own `AbortController`, and
`_shared/malProxy.ts`'s controller is private to `timedFetch`. **So the worst-case overshoot past the
budget is one full MAL call: 20 s.** A 120 s budget can therefore return at 140 s, which is inside
the 150 s idle timeout with 10 s of margin — and that margin is the actual reason 120 was chosen over
130 or 140. Written at the constant, because the next person to raise it needs to know what the
number is protecting.

### Two things checked so nobody re-checks them

- **`getRequestUserId` is the only auth path the cron call could fall through to**, and it has no
  branch that would treat a bogus bearer as a service call. The `isCronCall` check at `:161` runs
  first and is a plain string comparison against the secret.
- **The pg_net reading was commissioned in this sitting** and lands as
  `docs/research/pg-net-http-post.md` with its row in the index. **Nothing in the signed step list
  depends on its result** — finding 6 of the PRD already establishes that whatever the default is,
  the consequence is lost observability rather than a truncated sweep, because the Edge Function
  keeps running after its caller gives up. The reading sharpens step 1's second query and the
  `CLAUDE.md` entry; it cannot change a step.

### The steps as signed off — **five, and the first one's only output is knowledge**

1. **The read (q1).** The user runs the **three** queries as corrected above — the signed version's
   second one named a column that does not exist — and the result is recorded in this PRD. **Check:**
   the `cron.job` row either holds the real project ref and secret, or it does not, and which one
   decides whether step 4 carries a repair. **A `net._http_response` row, if one survived, settles it
   independently**: `timed_out = true` with the timeout named in `error_msg` means the job fired and
   worked; a DNS or connect failure means it never did. **A step whose deliverable is a fact is
   legitimate here**: plan 52's step 1 was its own sign-off, and plan 63's step order was deploy →
   check → migrate → check. Nothing downstream of step 1 except step 4 depends on it, so steps 2 and
   3 can be built the same day.
2. **Isolation and the surviving counts.** `try` per series and per account (q2), `.order('user_id')`
   (finding 5), `accountsFailed` (q5) with the button-path suppression of finding 4, counts
   accumulated so a later throw cannot discard them, and q6's log lines carrying `series_id` and
   ordinal only. **Check:** the user deploys, makes one series' insert fail in the SQL editor, and
   presses "Check for new seasons" — the run reports the other series rather than one error.
3. **The budget.** Two constants, **both 120 s** (finding 1), checked between series, reported
   through plan 64's existing three-integer shape as a stopped-early outcome. **Check:** with the
   budget temporarily set to 1 s, the button says it stopped early — not a failure, and not "no new
   seasons found".
4. **The schedule as configuration (q4(c)).** The `CLAUDE.md` Setup/secrets entry, the migration's
   header comment corrected so it stops implying it installs a working job, and — only if step 1 said
   so — the user's `cron.schedule` repair. **Added 2026-11-21 by the pg_net reading: whatever command
   the live job ends up holding should pass `timeout_milliseconds` explicitly**, at something above
   the cron budget (step 3's 120 s, so e.g. `150000`), **for observability and nothing else** — the
   5 s default is why every run so far has recorded a timeout rather than its real outcome, and the
   sweep was never truncated by it either way. There is no clamp in any released pg_net version, so
   the value is accepted as given. **Check:** step 1's first query re-run, matching what the repo now
   says; if a repair was needed, one manual `net.http_post` with the real values returns a request id
   and the function logs show a sweep. **With the explicit timeout in place, re-read
   `net._http_response` within six hours of that run** — it should now carry a real `status_code`
   rather than `timed_out = true`, which is the whole point of the change.
5. **The documents.** `SPECS.md` §6's clause on what a partial or stopped-early sweep reports. **The
   research file is already landed** (`docs/research/pg-net-http-post.md`, with its row in
   `docs/research/README.md`'s table), so what is left here is only §6. **Check:** the user reads §6
   and agrees.

**Build order: plans 63 and 64 first, both signed.** Step 1 can be run at any time, including before
them.
