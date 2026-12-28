# PRD 8 — Move the project to a closer region

**Status:** **draft; q1 answered, q2 deferred to run time, q3-q6 outstanding.** Region decided
2026-10-19 as **`eu-west-3` (Paris)** on a measurement — §3. **Refreshed 2026-12-28 against the tree
and the live project**, which moved the migration count, retired the PRD 7 sequencing constraint,
and turned up the schema-parity blocker now standing first in §5. Written 2026-10-19.
**Plan reference:** `build_plan.md` plan 3 — scheduled **last**, after plans 10–18, on the user's
instruction of 2026-10-19. On any conflict that file is corrected.
**This PRD is mostly a runbook, which is unusual and deliberate.** Almost none of it is code: it is
a sequence of live-project operations, most of which only the user can perform, and the risk is
entirely in the order and in what silently fails to come across. §8 is therefore written as steps
with verifications rather than as commits.

---

## 1. Problem

Loading is slow, and the suspicion recorded on 2026-10-11 was that the Postgres region is far away.
**It is.** The project is in **`ap-southeast-2` (Sydney)** — confirmed from
`npx supabase projects list`, created 2026-08-07 — and this machine is in Israel (UTC+2). That is
close to the worst available pairing on earth.

**Measured 2026-10-19, and the old figure reproduces.** Eight authenticated REST reads against the
live project (`/rest/v1/api_cache?select=key&limit=1`, HTTP 200 each):

```
tls 0.022-0.035s        ttfb 0.371-0.437s        total 0.371-0.437s
```

TLS completes in ~25ms because it terminates at a CDN edge that is already nearby. The remaining
**~350ms is the edge → Sydney → edge leg**, paid on every request. Pure TCP RTT to
`ap-southeast-2` measures **349.3ms**, which accounts for essentially the whole gap and leaves only
~40ms of actual server work.

**Why it costs more here than it would in most apps.** Since the Phase 12 cutover there is no local
database and no offline support, so *every* screen read, *every* optimistic write's commit and
*every* MAL call is one of these round trips. A screen doing three sequential ones spends over a
second before it can draw.

**Edge Functions pay it too, and then some.** Five calls to `shared-library` with an unresolvable
slug — a function that takes no caller identity and does exactly one DB lookup before returning
404:

```
1.43s (first)   then 0.629s  0.715s  0.668s  0.672s
```

So ~670ms warm for the cheapest possible function call, against ~390ms for a bare REST read. Edge
Functions run in the project's region and reach the database locally, so they pay the same
edge→region leg plus their own invocation overhead. **Every MAL read and write in the app goes
through one of these** (guardrail: the client never calls MAL directly), so the region tax is on
Import, Discover, Recommendations and Push as much as on the Library.

### The old check was unmeasurable, which is worth fixing before anything else

`build_plan.md` plan 3's check says "re-run that curl". An **unauthenticated** request to
`/rest/v1/` is rejected by the gateway **at the edge** and never reaches the region at all — it
measures 36–193ms against this very project and would read as a pass on a project that had not
moved. The probe has to be authenticated and has to hit a real table. `api_cache` is the right one:
it is the only `anon`-readable table in the schema, so an anon-key `select` genuinely round-trips to
Postgres. §8's checks use that, not the old one.

### Candidate regions, measured rather than mapped

Best TCP RTT of 3 samples from this machine to `ec2.<region>.amazonaws.com`, which terminates
in-region. **Availability is from Supabase's own regions page, read 2026-10-19** — and it is the
constraint that decides this, not the latency:

| Region | RTT | On Supabase? |
|---|---|---|
| `il-central-1` (Tel Aviv) | **11.9 ms** | **No** — not offered |
| `eu-west-3` (Paris) | **57.0 ms** | Yes |
| `eu-south-1` (Milan) | 58.1 ms | **No** — not offered |
| `eu-central-2` (Zurich) | 61.3 ms | Yes |
| `eu-central-1` (Frankfurt) | **65.6 ms** | Yes |
| `eu-west-1` (Ireland) | 74.7 ms | Yes |
| `eu-west-2` (London) | 74.9 ms | Yes |
| `eu-north-1` (Stockholm) | 86.7 ms | Yes |
| `ap-south-1` (Mumbai) | 142.7 ms | Yes |
| `us-east-1` (N. Virginia) | 151.7 ms | Yes |
| `ap-southeast-2` (Sydney) | **349.3 ms** | Yes — **current** |

The nearest AWS region is 12ms away and **Supabase does not offer it**, which is the single fact
that caps how good this can get. Among what is offered, the field is Paris 57ms through Frankfurt
66ms — a 9ms spread, inside the noise of a 3-sample measurement — and then a cliff.

**Projected result:** ~40ms of server work on top of a 66ms RTT is a **~105ms** REST read, against
~390ms today. The `shared-library` call goes from ~670ms to roughly ~340ms, since only its network
leg improves and its invocation overhead does not.

## 2. Success criteria

1. An authenticated `api_cache` read measures **under ~120ms** `ttfb`, against ~390ms today.
2. **Not one `WONT_WATCH` mark, manual status, `liked` flag, `reconcile_reviewed_at` or (once
   PRD 7 step 4 has landed) `drop_reason` is lost.** These are precisely the marks MAL cannot give
   back; `prd/5-reconcile-at-scale.md`'s criterion 5 and `__tests__/noLibraryWipe.test.ts` exist to
   protect them, and a careless migration would destroy in one evening what those were built to
   prevent.
3. **Every live `/s/<slug>` URL still resolves.** A slug already given to another person is a
   promise; re-minting it silently breaks a link the owner cannot see is broken.
4. Every sign-in path works afterwards: email/password, Continue with MyAnimeList, guest, and MAL
   linking — on native *and* web.
5. The monthly sync and the daily `api_cache` prune are both scheduled and running on the new
   project.
6. The old project is not deleted until 1–5 are all confirmed, and is recoverable until then.

## 3. Proposed direction

**Region: `eu-west-3` (Paris)** — decided 2026-10-19 on a measurement, not an argument. 20 samples
to each candidate, **interleaved** so a transient blip could not bias one region:

| | n | min | p50 | p90 | max |
|---|---|---|---|---|---|
| `eu-west-3` (Paris) | 20 | **58.5** | **60.7** | 71.9 | 82.2 |
| `eu-central-1` (Frankfurt) | 20 | 63.2 | 65.2 | 72.3 | 81.1 |

Paris is ~4.5ms better at both the minimum and the median, consistently enough across 20 samples to
be a real difference rather than noise. The two converge in the tail (p90 within 0.4ms), so the
honest summary is **Paris by a hair, and either would be fine** — 4.5ms is 1.6% of the ~284ms this
whole exercise saves. It is chosen because nothing argues against it, not because the gap matters.

**One earlier reason for Frankfurt was wrong and is withdrawn.** An initial draft argued for
`eu-central-1` partly because Frankfurt is Supabase's **"Central EU" general region** and would
therefore have the fullest feature support. That is backwards: the regions page says general
regions *"aren't yet supported for read replicas or management via the API"*. Being a general region
is a **disadvantage**, which leads directly to the trap below.

**The trap, whichever region is picked: choose the *specific* region, never the general one.**
Supabase's dropdown offers three general regions — Americas, Europe ("Central EU (Frankfurt)"),
APAC — alongside the seventeen specific ones. A general region places the project in "an available
AWS region within that area" and gives up read replicas and **management via the API**, which is
what `npx supabase projects list` and much of §8's verification depend on. `eu-west-3` exists only
as a specific region, so picking Paris sidesteps this; it is written down because "Central EU
(Frankfurt)" and `eu-central-1` are two different entries that read as the same choice.

The one point that did favour Frankfurt and is now simply unused: the user already runs an active
project there (`EaseSalary`, `ACTIVE_HEALTHY`, created 2026-10-04), so that region is proven on this
account. Weak, since any Supabase region works, and not enough against a measured 4.5ms.

**Route: a new project plus a logical dump and restore.** There is no alternative, and two things
confirm it from Supabase's own docs (read 2026-10-19):

- **Region cannot be changed in place.** No dashboard or CLI feature exists; `supabase projects`
  has only `api-keys`, `create`, `delete` and `list`. The project-transfer page is explicit:
  *"project transfers are only transferring your projects across an organization and cannot be used
  to transfer between different regions."*
- **The paid "Restore to a New Project" clone cannot change region either** — *"The data will
  remain in the same region as the source project to ensure compliance with data residency
  requirements."* This matters because Supabase's own migration index says project migration is
  *"primarily for changing regions"* and then points paid users at that very feature. **It does not
  do the thing the index implies.** Anyone following the docs top-down lands on a same-region clone
  and may not notice. A logical dump-and-restore is the only route that moves region at all — which
*tool* performs it is step 6's business, and it is no longer `supabase db dump`.

**The blocker, and the shape of the answer: `auth.users` does not come across.**
`supabase db dump`'s own reference states *"The ignored schemas include auth, storage, and those
created by extensions"*, and no documented step restores them on the logical route — only the clone
route copies auth users, and the clone cannot change region. Meanwhile every row the app owns is
keyed to it: `series.user_id` is an FK to `auth.users`, and RLS everywhere is `auth.uid() = user_id`.
Restore the public schema alone and every library row points at a user that does not exist.

Rebuilding by re-importing from MAL is **not** an acceptable answer — it loses exactly the set in
criterion 2.

**Recommended answer: re-register, then remap the uuid.** Create the real account fresh on the new
project — **through the dashboard's Auth → Add user, with Auto Confirm ticked, not through the
app's own sign-up** (corrected 2026-11-07 while building plan 25's wizard: `.env` still points at
the old project at that point in §8, so signing up in the app would create the account in the
project being left. The row is the same row either way, and email/password login works from it
unchanged) — then rewrite `user_id` across the restored tables to the new `auth.uid()` before
anyone uses it. The reason to prefer this over hand-dumping `auth.users` is
version skew: the `auth` schema is Supabase-managed and changes between platform versions, and the
two projects would not be on the same one — the current project reports Postgres `17.6.1.155` while
the freshly-created `EaseSalary` reports `17.11.0.002`. Hand-inserting rows shaped for one `auth`
schema into another is the kind of thing that works until a login path touches a column that moved.
A `user_id` remap is a deterministic `update` over six tables with a verifiable row count, and it
never touches a Supabase-managed schema.

**What this is cheap because of:** there is **one real account**. Guest accounts are anonymous and
temporary by design, so their rows are deliberately abandoned, not migrated — which is also what
makes a single-uuid remap sufficient rather than a mapping table.

## 4. Scope

**In:**

- A new `eu-west-3` project; `supabase link` repointed; **all 32 migrations** re-pushed (counted
  2026-12-28 — this read "17, 18 after PRD 7 step 4" from 2026-10-19 until then, and a stale count
  here is how a run talks itself into believing the push finished).
- Data moved for the six tables the app owns and the user would miss: `series`, `series_entries`,
  `user_library_meta`, `taste_profiles`, `recommendation_lists`, `shared_libraries` — the last
  **with its existing `slug` preserved verbatim** (criterion 3). **Still the right six, and
  `scripts/region-cutover/move-data.mjs` reads each with `select('*')`** (verified 2026-12-28), so
  every column added to them since the wizard was built on 2026-11-07 rides across untouched —
  `user_library_meta`'s `privacy_notice_version` and `privacy_notice_accepted_at`
  (`20261203000000_privacy_notice_version.sql`) among them, which is a consent record the user would
  otherwise be asked for again. **That generality is what keeps criterion 2 safe from this file
  going stale.** The asymmetry it does *not* cover is the first constraint in §5.
- The `user_id` remap described in §3.
- All **14** Edge Functions redeployed (counted 2026-12-28 — this said 15, which was `ls` counting
  `supabase/functions/deno.json` as a function; the wizard counts directories and is right)
  (**`--use-api`**, since Docker is not installed on this machine
  and the default deploy fails in a way that is easy to scroll past).
- Edge Function secrets re-set: `MAL_CLIENT_ID`, `SITE_URL`, `CRON_SECRET`, `GROQ_API_KEY`.
- "Allow anonymous sign-ins" re-enabled (dashboard-only; no migration can do it).
- The MAL OAuth redirect URI re-registered against the new `mal-oauth-callback` URL.
- `.env` and the Render static site's build-time environment updated, and the web bundle rebuilt.
- The old project kept until every check clears.

**Explicitly out:**

- **`mal_accounts`.** Deliberately left behind and re-linked by hand. Copying live MAL refresh
  tokens between projects is the one step here that handles a real secret, and guardrail #2 puts
  those tokens under server-only custody for a reason. A re-link costs one OAuth round trip.
- **`api_cache`.** Shared, disposable, 30-day TTL, and it refills itself. Moving it would be the
  largest table for the least value.
- **`model_call_quota`.** Added to this list 2026-11-07: the table (plan 1 step 7) is newer than
  the list was, so it was simply missing rather than considered. A per-account-per-day ceiling on
  model calls — not moving it grants the account one fresh day's allowance on the day of the
  cutover, which is the entire consequence.

- **The four tables that postdate this list** — `mal_oauth_sessions`, `mal_session_handoffs`,
  `mal_pending_links` and `discover_call_quota`, enumerated 2026-12-28 against
  `supabase/migrations/`. **Out for reasons this section already gives, not new ones:** the first
  three are OAuth transients that `20261127000000_prune_oauth_transients.sql` deletes on a schedule,
  and the fourth is a per-account-per-day ceiling with exactly `model_call_quota`'s one-fresh-day
  consequence. Written down because **a session running the wizard would otherwise re-derive it**,
  and the plausible wrong answer — carrying a half-finished OAuth handoff over to a project whose
  `mal-oauth-callback` answers at a different URL — is one that nothing would report.
- **Guest (anonymous) accounts and their rows.** See §3.
- **Supabase Storage.** The app uses none — cover art is a MAL URL rendered by `expo-image`, so
  there are no buckets and the docs' storage-migration steps do not apply.
- **The Vault / `pgsodium` root key.** The docs give a curl pair for copying it; nothing in
  `supabase/` references `vault` or `pgsodium`, so this step is skipped entirely.
- **Read replicas as an alternative** to moving. A replica in Frankfurt would serve reads at ~66ms
  while writes stayed in Sydney, which suits a read-heavy app — but it needs a paid plan, is
  unsupported on general regions, and would need the client taught to route reads separately. Worth
  revisiting only if the move itself proves impossible.
- **Any schema change.** This PRD moves what exists; it changes nothing about it.
- **PRD 7's step 4 migration.** Land it before this starts or after this finishes, never during —
  see §5.

## 5. Constraints

**The two schemas must match before a row moves, and on 2026-12-28 they did not.** This constraint
was written as *"sequence against PRD 7, not alongside it"* and aimed at that PRD's
`series.drop_reason`. **That column was added and has since been dropped**
(`20261219000000_drop_series_drop_reason.sql`), so the PRD 7 wording is retired — and the hazard it
was guessing at turned out to be real in the opposite direction from the guess.

**Read off the live project 2026-12-28 with `npx supabase migration list --remote`: 26 of 32
applied, six pending** — `20261210000000` through `20261219000000`. The last of those is the `drop
column if exists drop_reason`, so **the old project still has `series.drop_reason` and a new project
pushed from this tree would not.** `move-data.mjs` reads with `select('*')`, so the payload it builds
from the old `series` carries that column and the insert into the new project is rejected for a
column that is not there. **The data move fails on its first table.**

Three things follow. **It fails loudly, and before the old project has been written to** — the good
direction, and what §8's staging is for. **The remedy is to push the six pending migrations to the
current project first**, never to teach the script to strip a column: parity is the property this
constraint actually wants, and stripping would leave the next divergence unguarded. And
**generalised, as a gate on stage 1: `migration list --remote` must show no empty remote column
before a row moves.** A schema *ahead* on the new project is survivable, an absent column taking its
default; a column the **old** project has and the new one lacks is a hard stop. `select('*')` is the
whole reason the asymmetry matters, and it is the same property §4 relies on to keep the move list
from going stale — one mechanism, good in one direction and fatal in the other.

**Both sequencing rules were satisfied on 2026-12-28, and the first one had been for five weeks.**
`build_plan.md`'s plan 3 section makes "nothing of the move begins until the check gate is empty"
one of its two rules. **The gate is empty — 34 of 34, cleared 2026-11-23** — and `CHECKS.md`'s own
header says so and names this plan: *"Nothing is holding plan 3's region move any more."*

⚠️ **The trap, and a session walked straight into it on 2026-12-28:** `CHECKS.md` also held **42
unticked checks** that day, and a `grep -c '^- \[ \]'` over the file returns all 42 without
distinguishing them. **Every one of them is below the `# Not part of the gate, but still owed`
heading** — lettered checks, outside the gate by that heading's own words — so the count answers a
different question from the one the rule asks. The session reported the gate shut, which was false,
and the user was asked to knowingly pass a gate that was already open. **Read the heading, never the
count**: the gate is the numbered lines, and the sections that hold them each say "cleared" or
"empty".

What the 42 *do* mean is narrower and still worth stating: the tree carries unverified work, so a
screen defect found after the move has more than one candidate cause. That is a caveat on
attribution, not a bar on starting — which is precisely the distinction the miscount erased.

**The MAL redirect URI is the step with the largest blast radius.** It is the
`mal-oauth-callback` function's own URL, which contains the project ref, so it changes. Until it is
re-registered on MAL's side **every** sign-in path is broken: Continue with MyAnimeList, MAL
linking, and therefore Import and Push. Whether this can be made seamless depends on something only
the user can look at — see §7 q2.

**One stale worry in the plan, now settled.** Plan 3's section warns that
`20260812000000_direct_postgres.sql` may never have been pushed to the current project, and says to
settle that first. It is settled: `build_plan.md`'s own "still owed" list records it applied with
the CLI's migration history repaired on 2026-10-11, and `migration list` showed all sixteen applied
with no drift on 2026-10-19. **Nothing is owed here** and that sentence should come out of the plan.

**What the repo already automates, and the docs list as manual.** Supabase's migration pages name
Realtime publications, database extensions and `pg_cron` jobs as things needing manual
reconfiguration. All three are in `supabase/migrations/` — `alter publication supabase_realtime add
table` in `20260807000004`, `create extension pg_cron / pg_net / http`, and `cron.schedule` for both
the monthly sync and the cache prune. **Re-pushing the migrations restores them**, which is a real
dividend of having kept the schema as code. Two cautions: `create policy` and `cron.schedule` are
**not idempotent** (already recorded in "What is still owed"), which is harmless on a brand-new
project and is exactly why this must be a *new* project rather than a re-push over something; and a
`cron.schedule` landing on the new project while the old one still has its own means **two live
monthly-sync schedules against one MAL account** until the old project is paused (§6).

**A third caution, and it undercuts the sentence above: one of those two schedules does not
survive the push.** Found 2026-11-07 while building plan 25's wizard.
`20260808000000_monthly_sync_cron.sql` hardcodes `YOUR-PROJECT-REF`, `YOUR-ANON-KEY` and
`YOUR-CRON-SECRET`, because the real values are per-project and the file is committed — they were
replaced by hand on the current project two phases ago, and that edit lives in `cron.job`, not in
the repo. A fresh push restores the placeholders: the job exists, is scheduled, and posts to a host
that does not resolve. Nothing surfaces that until the 1st of a month. The prune schedule is pure
SQL and does come across intact, so "re-pushing restores them" holds for two of the three things
and half of the third. §8 step 3's `count(*) from cron.job` = 2 passes on exactly this failure,
which is why step 3b now reads the `command` column instead of counting rows.

**No secrets in logs, and the anon key is not one.** `EXPO_PUBLIC_SUPABASE_ANON_KEY` is safe in the
client bundle by design — RLS, not key secrecy, is what protects a row. `MAL_CLIENT_ID`,
`CRON_SECRET` and `GROQ_API_KEY` are secrets and must be re-set through the dashboard or
`supabase secrets set`, never pasted into a commit, a log or this file.

**`GROQ_API_KEY`'s account must still have Zero Data Retention on** — unchanged by the move, but
re-setting the secret is a natural moment to confirm it is the same ZDR-enabled account.

**Writes to a live project need the user.** This machine can run `npx supabase projects list` and
`migration list` (reads); creating a project, pushing migrations, deploying functions, setting
secrets and touching the dashboard are the user's to run. §8 marks each step accordingly.

**`EXPO_PUBLIC_SITE_URL` does not change.** It is the app's own public address
(`https://animetracker-btpk.onrender.com`), not Supabase's. Only the Supabase URL and anon key move.

## 6. Edge cases

| Case | Expected |
|---|---|
| A live `/s/<slug>` link | The slug is inserted verbatim into the new `shared_libraries` row, overriding the column default. If it changes, a link already given to someone dies silently. |
| Both projects live at once | Two `pg_cron` monthly-sync schedules hit the same MAL account. Harmless (the sync is additive and idempotent per entry) but wasteful against guardrail #3 — pause the old project as soon as the checks clear. |
| The app opened mid-migration | It talks to whichever project `.env` named at **build** time. `EXPO_PUBLIC_*` is baked in, so a native build keeps pointing at the old project until rebuilt — which is useful: it is the rollback. |
| Sign-in attempted before the MAL URI is re-registered | Fails. Expected, and the reason q2 decides whether there is a window at all. |
| A guest session on a device at cutover | Its `auth.uid()` does not exist on the new project; the session is dead and the guest's rows are gone. Accepted (§4). |
| `reconcile_reviewed_at` / `liked` / `WONT_WATCH` after restore | Byte-identical. These are ordinary columns on `series`/`series_entries` and come across with the data dump; criterion 2 is what the step 6 check verifies row by row. |
| Realtime after restore | Restored by migration, not by hand. Verified by making a change on one device and watching a second pick it up. |
| `api_cache` empty on the new project | Correct and harmless. Discover and Recommendations are slower on first use, then warm. |
| The remap run twice | Idempotent if written as `update ... where user_id = <old>`; the second run matches nothing. Writing it as an unconditional `update` would not be — and would be a library-wide overwrite. |
| Old project deleted too early | Unrecoverable. Pause, never delete, until every check clears (criterion 6). |

## 7. Open questions

**q1 — ANSWERED 2026-10-19: `eu-west-3` (Paris).** Step 0 was run rather than argued: 20
interleaved samples each gave Paris min 58.5 / p50 60.7 against Frankfurt 63.2 / 65.2, converging
at p90. Paris by ~4.5ms, consistently, and either would have been fine. The "general region"
argument that had favoured Frankfurt was withdrawn as backwards — see §3. **The live constraint
that remains: pick the *specific* region in the dropdown, never a general one**, or read replicas
and Management-API access are given up.

**q2. Can MAL's app registration hold two redirect URIs at once?** This decides whether the cutover
has a broken-sign-in window or not. If MAL accepts a second URI, register the new
`mal-oauth-callback` URL *before* cutting over and there is no window at all. If it accepts only
one, the switch is atomic-by-necessity and the whole move wants to happen in one sitting.
**Only you can look** — it is your MAL API app's settings page. **Recommendation: check this
first**, because it changes the shape of §8 rather than one step in it.

**Status 2026-11-07: still unanswered, and no longer blocking anything.** Plan 25's wizard
(`scripts/region-cutover/wizard.sh`) asks it at its own stage 3, before a project exists, and
branches stage 17 on the answer — so the shape of the run is settled at run time rather than
guessed here. Write the answer back into this question once the run is over; it should not have to
be looked up twice.

**q3. `auth.users` — remap, or hand-dump?** §3 recommends **re-register and remap the uuid**, on the
version-skew argument (the two projects would be on different Supabase platform versions, and the
`auth` schema is theirs, not ours). The alternative is an explicit `pg_dump -t auth.users -t
auth.identities`, which preserves the uuid and avoids the remap but hand-carries rows between two
versions of a managed schema. **Recommendation: remap.**

**q4. Is the old project paused or deleted at the end, and when?** **Recommendation: paused the day
the checks clear, deleted no sooner than a month later.** It is the only rollback, it costs nothing
paused, and the failure it protects against (a mark that turns out not to have come across) is the
kind noticed weeks later rather than on the day.

**q5. Does the free plan restrict region?** Supabase's regions page says nothing about plans, and
the only plan gate found is on the clone feature. So presumably not. **Recommendation: treat as a
non-issue, but confirm at project-creation time** — it is visible the moment the region dropdown is
opened, and finding out there costs nothing.

**q6. Is `EaseSalary`'s own region a reason to co-locate?** The two projects share an organization
but no data, and nothing in either app talks to the other. **Recommendation: no — irrelevant to the
decision**, and noted only so it is not mistaken for a reason later.

## 8. Implementation plan

**Read this as a runbook, not a commit series.** Steps 2–9 are live-project operations the **user**
runs; only steps 1 and 7 touch the repo. Nothing after step 2 is reversible by `git revert`, which
is why the old project stays alive throughout.

**Step 0 — re-measure · done 2026-10-19.** 20 interleaved samples each; Paris won by ~4.5ms at the
median and `eu-west-3` is the chosen region. Figures in §3.

**Step 1 — fix the check, and the stale sentence.** Replace plan 3's unauthenticated curl with the
authenticated `api_cache` probe from §1, and delete the `20260812000000` worry from the plan (§5).
Repo-only, no project touched. *Check:* `git show` names only `build_plan.md`; the probe run against
the **current** project reports ~390ms, which is the baseline every later step is measured against.

**Step 2 — create the project** (user). **`eu-west-3` (Paris), and specifically the dropdown entry
reading "West EU (Paris)" — not a general region** (§3's trap). Name it so the two are never
confused. Record the new ref, URL and anon key. Do **not** repoint `.env` yet. *Check:* `npx supabase projects
list` shows it `ACTIVE_HEALTHY` with its region column reading exactly `eu-west-3` — anything else
means a general region was picked, and the project should be deleted and remade before any data
exists in it; the authenticated probe against it reports
**under ~120ms**, which proves the premise of this whole PRD before any data moves. Failure: an
unchanged number — stop here, the move is not worth making.

**Step 3 — schema** (user). `supabase link` to the new ref, `supabase db push` all migrations.
*Check:* `npx supabase migration list` shows all of them applied on both sides with no drift, and
`select jobname, command from cron.job` returns both expected schedules — **read the `command`
column, do not count the rows**; see step 3b for why a count of 2 is not a pass.

**Step 3b — replace the monthly-sync cron's three placeholders** (user; added 2026-11-07, see §5).
The pushed `monthly-mal-sync` job posts to `YOUR-PROJECT-REF.supabase.co` with `YOUR-ANON-KEY` and
`YOUR-CRON-SECRET`. `cron.unschedule` it and `cron.schedule` it again with the new ref, the new
anon key and the same `CRON_SECRET` set in step 4 — so this step comes **after** step 4, or the
secret it embeds is one nothing checks against. The wizard prints the whole statement with the ref
and anon key already substituted and asks only for the secret to be pasted in.
*Check:* `select jobname, command from cron.job order by jobname;` shows two jobs, and the
`command` column contains the new ref and the string `YOUR-` nowhere. Failure is invisible until
06:00 UTC on the 1st of a month, which is what makes it worth a step of its own.

**Step 4 — secrets and settings** (user). `MAL_CLIENT_ID`, `SITE_URL`, `CRON_SECRET`,
`GROQ_API_KEY` set; "Allow anonymous sign-ins" enabled. *Check:* the dashboard's secrets page lists
four names (values not displayed, and not to be pasted anywhere).

**Step 5 — functions** (user). All 15 deployed with **`--use-api`**. *Check:* `supabase functions
list` shows 15 with fresh timestamps — and per the lesson of 2026-10-17, a version number is not
proof of which commit it holds, so the real check is the next step exercising them.

**Step 6 — data, and the remap** (user, and the step that carries all the risk).
Create the real account on the new project (§3's correction: dashboard Add user, not the app), then
run `scripts/region-cutover/move-data.mjs` — a dry run first, which writes nothing, then `--apply`.
It reads the six tables from the old project, writes them to the new one with `user_id` remapped as
it goes, and carries the `shared_libraries` slug **explicitly** (criterion 3; the column has a
random default, so a missing value mints a different slug and kills a live link silently). Primary
keys come across verbatim, which is what keeps `series_entries.series_id` pointing at the right
`series`.

**Route decided 2026-11-07, replacing `supabase db dump` here:** that command shells out to a
Docker pg_dump, and this machine has neither Docker nor pg_dump — the same absence §4 already
records for `functions deploy --use-api`. The alternatives were installing Postgres client tools
and handling a direct-database password, or hand-copying jsonb columns through two SQL editors. For
six small tables belonging to one account, a script over `supabase-js` with both service_role keys
passed by environment and never written to disk was the signed-off answer. The remap happens at
write time rather than as an `update` afterwards, so there is no window in which rows sit on the
wrong uuid.
*Check,* and this is criterion 2 so do it row by row rather than by eye: pick **three shows you
know** — one with a `WONT_WATCH` entry, one with a manual status, one you have `liked` — and
confirm all three read exactly as they did on the old project. Then confirm the counts match for
all six tables, and that `select count(*) from series where user_id <> '<new uuid>'` returns **0**.
Failure: any count short, any of the three marks reset, or a stray row still on the old uuid.

**Step 7 — repoint the app** (repo + user). `.env` and the Render build-time environment take the
new URL and anon key; rebuild the web bundle; rebuild native. *Check:* the deployed web app loads
the Library from the new project (the network tab shows the new ref), and a cold
`/s/<your-slug>` still resolves — criterion 3, and the one a terminal cannot answer.

**Step 8 — MAL, re-registered and re-linked** (user). The redirect URI updated on MAL's side per
q2's answer, then MAL re-linked in-app (`mal_accounts` was deliberately not migrated). *Check:* all
four sign-in paths — email/password, Continue with MyAnimeList, guest, and MAL linking — on native
**and** web. Then one real MAL read (open Discover) and the Push confirmation dialog. Failure: any
path erroring, which almost certainly means the URI.

**Step 9 — cron, and standing down the old project** (user). Press "Check for new seasons" and
confirm it completes with no "permission denied" (the `service_role` grant gap that broke this for
three phases is restored by migration, but this is the only way to see it). Then **pause** the old
project, per q4. *Check:* the button completes; `projects list` shows the old project `INACTIVE`
and the new one `ACTIVE_HEALTHY`; the probe still reports under ~120ms a day later.

## 9. What this does not solve

- **The 12ms region we cannot have.** `il-central-1` is 5x closer than Paris and Supabase does
  not offer it. If that ever changes, this whole runbook is the thing to re-run, which is an
  argument for keeping this file rather than deleting it with its last step.
- **Edge Function invocation overhead.** ~280ms of the measured ~670ms is not network and does not
  improve. Making MAL-backed screens genuinely fast is a separate problem — part of it is already
  solved by `api_cache`, and plan 9 did the rest for "For you".
- **Offline support.** Still none, by the Phase 12 decision. A closer region makes every round trip
  cheaper; it does not remove one.
- **Phase 13's list-performance cleanup**, still open in `PLAN.md` and untouched.
- **Guest rows and `api_cache`**, both deliberately abandoned (§4).
- **The docs' own contradiction** — that the migration index recommends a clone feature which
  cannot change region — is recorded here because the next person to read those pages will hit it
  too, not because this PRD resolves it.
