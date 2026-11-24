# prd/49 — The season that cannot be written

**Round thirty-two, 2026-11-20. Plan 63.** Brought by the round, like ten of the last twelve:
`build_plan.md`'s inherited pool was empty on the day (the `api_cache` entry became plan 61, the
ONA/OVA entry is gated on a count plan 54 has not produced, and the CORS note has been declined
twice), so the round had nothing to offer that it had not found itself.

The round's reading of `supabase/functions/mal-monthly-sync/index.ts` found **three** defects. The
user picked this one, and the other two are recorded in `build_plan.md`'s "What is still owed" with
their reading already paid for, which is the whole of what the other two cost.

**The entry, as the round wrote it:**

> `mal-monthly-sync` builds its new-season rows without `user_id`, and `series_entries.user_id` is
> `not null` with no default and no trigger. So the one write the whole feature exists for raises a
> not-null violation, `syncOneSeries` rethrows it, and the run 500s — in the cron sweep and behind
> the "Check for new seasons" button alike. Every other writer of that table names the column.

**The defect is real, and the sitting made it worse than the entry says in two ways and narrower in
one.** Worse: the failure is not confined to the series that found a season (it aborts the account's
whole sweep, and in cron mode every account behind it), and the only writer of
`new_season_available = true` in the entire repo is the line immediately after the failing insert —
so the Library's "NEW" badge has never once been drawn from real data. Narrower: nothing is
corrupted, no other account is reachable, and no data is lost. **The feature has simply never
performed its one write.**

---

## What was verified in the sitting, and what it changed

### 1. The insert omits `user_id`, and the column cannot take the omission

`supabase/functions/mal-monthly-sync/index.ts`:111-124 builds each row with exactly nine keys:
`series_id`, `mal_id`, `kind`, `order_index`, `title`, `episode_count`, `watch_state`,
`airing_status`, `updated_by_device_id`. There is no `user_id`.

`supabase/migrations/20260807000000_series_schema.sql`:40 declares it:

```sql
  -- Denormalized from series.user_id so RLS on this table is a flat auth.uid() = user_id check
  -- with no join required.
  user_id uuid not null references auth.users(id) on delete cascade,
```

**`not null`, no default.** Three things were checked for a filler and none exists:

- **No trigger.** The only trigger on the table is `trg_series_entries_bump_version`
  (`20260807000000`:82-86), which is `before update`, not `before insert`, and sets `version` and
  `updated_at` only.
- **No later migration touches the column.** Every `series_entries` reference across all 21
  migrations was read: grants, the RLS policy, the realtime publication, the two dropped
  `replace_library` functions, `add_series`, and `mark_entries_watched`. Not one `alter table`, not
  one default, not one `drop not null`.
- **No default in a view or PostgREST layer to fall back on** — the insert goes through
  `supabaseAdmin.from('series_entries')`, i.e. the table itself.

So the insert raises `23502 null value in column "user_id" violates not-null constraint`.

### 2. It is the only server-authored library write in the app, which is how it was missed

Every other path that has ever created a `series_entries` row supplies the owner id explicitly, and
each one has an `auth.uid()` to supply:

| Writer | Where | Owner id |
|---|---|---|
| `add_series` (the client's only write path) | `20261019020000_series_drop_reason.sql`:91-96 | `auth.uid()` |
| `replace_library` (both versions, now dropped) | `20260807000004`:50, `20260812000000`:153 | `auth.uid()` |
| **`mal-monthly-sync`** | `index.ts`:111-124 | **nothing** |

**`mal-import` writes no library rows at all** — grepped for `from('`, `insert` and `rpc(` in
`supabase/functions/mal-import/index.ts` and it has none of them. It is a read proxy; the client
groups the DTOs and writes through `add_series` (`src/repositories/AnimeRepository.ts`:444, :473).

So the monthly sync is the **only** writer in the repo with no `auth.uid()` in scope, and the only
one that has to pass an owner id rather than let Postgres take it. That is the whole mechanism of
the bug, and it is why no test, typecheck or review caught it: the TypeScript object literal is
perfectly well typed, and `supabase-js` has no schema knowledge to object with.

### 3. The failure is not confined to the series that found a season

`syncOneSeries` **rethrows** (`:127`: `if (insertError) throw insertError;`). `syncUserSeries`
(`:142-151`) loops `for (const row of eligible) { if (await syncOneSeries(row.id)) ... }` with no
`try`. The throw therefore unwinds to `Deno.serve`'s catch (`:174-176`), which returns
`{ error: 'mal-monthly-sync failed: ...' }` with status 500.

Two consequences the entry did not state:

- **Per account:** the first eligible series with an undiscovered sequel ends the sweep. Every
  series after it in the result set is never walked, including ones that would have succeeded — and
  since every insert fails identically, "would have succeeded" is empty anyway. The honest form is:
  **one new season anywhere in the library means the account syncs nothing.**
- **Per cron run:** the cron branch (`:160-170`) loops accounts the same way, with no `try` per
  account. The first account with a new season ends the sweep for **every account behind it** in
  `mal_accounts` scan order. Nothing retries, nothing records which accounts were reached, and the
  next run a month later starts from the same end of the same unordered scan.

### 4. The button reports it as a generic failure, and the retry is futile

`src/repositories/SyncRepository.ts`'s `runMonthlySync` does not catch; `app/(tabs)/index.tsx`:242-248
does:

```ts
      const count = await runMonthlySync();
      setSyncMessage(count > 0 ? `${count} series have new seasons` : 'No new seasons found');
    } catch (e) {
      setSyncMessage(userFacingMessage(e, "Couldn't check for new seasons. Try again."));
```

So an account with a discovered season reads **"Try again"** — advice that cannot work, every time,
for as long as MAL holds that sequel. An account with none reads "No new seasons found" and is
correct by accident. **The message is right for exactly the accounts that need no message.**

### 5. The `NEW` badge has never been drawn from real data

`mal-monthly-sync`:133 is the **only** place in the repo that sets `new_season_available` to `true`.
Checked by grepping every `.ts`, `.tsx` and `.sql` outside `node_modules`:

- `add_series` and both `replace_library` versions coalesce it **from a client payload**
  (`20261019020000`:78, `20260807000004`:41, `20260812000000`:145) — and
  `toSeriesPayload` (`src/repositories/seriesMapping.ts`:175-193) **never sends the key**, so the
  coalesce is always `false`.
- The only other write anywhere is `clearNewSeasonAlert`
  (`src/repositories/AnimeRepository.ts`:400), which sets it to `false`.

And line 133 sits **after** the throwing insert. So the three readers —
`app/(tabs)/index.tsx`:945 and :1019, `app/series/[id].tsx`:158-159 — have never had a `true` to
read, `hasVisibleNewSeasonAlert` has never returned `true` outside its Jest test, and
`clearNewSeasonAvailable` has never had anything to clear.

This is the finding that prices the plan. **The defect is not "a write fails"; it is "the feature
has never once produced its user-visible output."**

### 6. `build_plan.md`'s monthly-sync entry's claim is half right, and it is the half that mattered

> **The monthly sync has never actually worked, and now can.** […] `20261015020000_service_role_library_grants.sql`
> fixes it and is pushed. **The button completed cleanly on 2026-10-18** — no "permission denied",
> which is as far as a check can get on demand. A new season actually appearing is the only way to
> know the walk itself is right, so that half is waiting on the world rather than on anyone.

**"Has never actually worked" was right. "And now can" was not.** The missing `service_role` grant
was the first of two reasons, and fixing it uncovered the second rather than removing it. The
2026-10-18 clean run is fully consistent with this defect: a run that discovers nothing never
reaches `:126`, so "completed cleanly" says only that the account had no new seasons that day.

**And the entry's last sentence is the one to keep** — "waiting on the world rather than on anyone"
is exactly what made this invisible for a month, and it is what q6 below has to defeat. A check
that waits for MAL to publish a sequel is a check nobody ever runs.

### 7. The denormalized column has no constraint tying it to the parent series

RLS on `series_entries` is `auth.uid() = user_id` and nothing else (`20260807000000`:96-99). The FK
is `series_id → series(id)` alone (`:38`). **Nothing says `series_entries.user_id` must equal
`series.user_id` for the row's own `series_id`** — the comment at `:39` says "denormalized from
series.user_id" and that is the only place the invariant is written down.

It matters here because the two readers disagree about which column scopes a library:

- **The app reads entries by owner.** `src/repositories/AnimeRepository.ts`:49-50 — two selects,
  `.eq('user_id', userId)` on both.
- **The public share page reads them by the FK.** `supabase/functions/shared-library/index.ts`:54 —
  `series_entries(kind, order_index, …)` is a PostgREST embed, which joins on `series_id` and never
  looks at `series_entries.user_id`.

So a row whose two owners disagree is **invisible to its owner in the app and visible to strangers
on their share page**. Today nothing creates such a row: `add_series` passes `auth.uid()` and RLS
checks the same value, and the one unconstrained writer omits the column entirely rather than
getting it wrong. **This is a latent gap, not a live defect** — and it is in scope here only because
this plan is about to make a server write supply that column by hand, which is the first writer that
*could* get it wrong. See q3.

**What it is not:** a reachable attack. Writing an entry under another account's series needs that
series' `id`, which is a v4 UUID that appears in no response the app or the share page emits
(`shared-library`'s select is a field-by-field whitelist with no ids in it, by design and with its
own paragraph of reasoning). Say that plainly rather than selling the gap as an exposure.

### 8. The remote schema cannot be read back from this machine

Confirmed again this sitting: the Supabase CLI is reachable only through `npx`, `db dump` needs
Docker, and Docker is not running here. So **finding 1's `not null` rests on the migration file plus
`build_plan.md`'s record that all migrations are applied with no drift** (re-verified 2026-10-19,
eighteen then, 21 now). That is strong but it is not a read of the live column.

It matters more than the usual "cannot verify" note, because the two cases produce *different
symptoms*:

- **`not null` holds** (expected): the insert raises, the run 500s, nothing is written. The symptom
  is the one described above.
- **The column is nullable on the remote** (drift): the insert **succeeds** with
  `user_id = null`. Then the row is invisible to its owner (`.eq('user_id', userId)` never matches
  null) and visible on their share page (the embed does not care) — finding 7's failure mode,
  reached without any attacker, and `new_season_available` would be flipped to `true` with no
  entry to explain it.

The second case is worse *and* needs a different step 3. Hence **q1, asked alone**.

### 9. No test reads this function's source

Grepped `__tests__/` for `mal-monthly-sync` and `monthly`: two hits, both comments in
`markAllWatched.test.ts` and `reconcileQueue.test.ts`. **There is no test of this function at all.**
The repo has an established form for exactly this situation — a service_role Edge Function with no
Postgres harness — in `deleteAccount.test.ts`, `sharedLibraryFunction.test.ts`,
`tasteProfileFunction.test.ts` and `tasteCandidatesFunction.test.ts`: read the source, assert the
property a manual check will never catch. See q5.

---

## Problem

The monthly sync's only write raises a not-null violation, so:

1. No new season has ever been added to any library by the feature built for it (Phase 11).
2. The `NEW` badge, its `new_season_aired_at` gating and `clearNewSeasonAlert` are all dead paths.
3. An account holding one discoverable sequel syncs **nothing**, and its user is told "Try again".
4. A cron run ends at the first such account, silently, with no record of how far it got.
5. The repo believes this was fixed on 2026-10-15.

---

## Success criteria

1. `mal-monthly-sync` writes a new `TV_SEASON` row whose `user_id` is the owner of the parent
   series, and `new_season_available` flips to `true` on that series.
2. The owner sees the row in their own library (which requires the id to be *correct*, not merely
   present — criterion 1 is satisfied by a wrong id and this one is not).
3. The row appears on that owner's share page and on no other account's.
4. A `series_entries` insert added to any Edge Function in future without an owner id fails a Jest
   run, not a user's month.
5. `build_plan.md`'s monthly-sync entry's "and now can" is corrected in place, naming both reasons.
6. The check that proves 1–3 does not wait on MyAnimeList publishing a sequel.
7. Nothing in the swallowed-error or time-budget findings is built here, and both are recorded as
   candidates with their reading intact.

---

## Scope

**In:**

- `supabase/functions/mal-monthly-sync/index.ts` — the owner id, and only the owner id. One deploy.
- One new test file (`__tests__/monthlySyncOwner.test.ts`), form per q5.
- `supabase/migrations/` — one migration **only if q3 says so**, applied by the user.
- `SPECS.md` §6 — one sentence on where a server-authored row's owner id comes from, per q7.
- `build_plan.md`'s monthly-sync entry — the correction, and the two leftover candidates' entries.

**Out, explicitly:**

- **`fetchDetailOrNull`'s swallowed failures** (`:73-79`). A MAL 401, 429, 5xx or 20 s timeout all
  return `null`, which the walk reads as "no sequel", which the button reports as "No new seasons
  found". Real, verified (`malGetPublic` throws on every non-2xx — `_shared/malProxy.ts`:32-39), and
  **round thirty-three's**. It is the better-looking plan *after* this one: until a write can land,
  a run that reports honestly has nothing honest to report.
- **The 150 s budget, per-account isolation and the cron plumbing.** N sequential MAL calls per
  account against a measured 150 s request idle timeout
  (`docs/research/supabase-edge-function-limits.md`), 20 s per call
  (`_shared/malProxy.ts`:10), no `try` per account, `net.http_post` with no
  `timeout_milliseconds`, and `20260808000000_monthly_sync_cron.sql` still carrying
  `YOUR-PROJECT-REF`/`YOUR-ANON-KEY`/`YOUR-CRON-SECRET` placeholders. Also real, also recorded. **It
  needs a vendor read (pg_net's default timeout) and a `cron.job` read the user must run**, which is
  exactly why it is not folded in here: it would put a blocked step in the middle of buildable ones,
  the shape plan 60 chose against.
- **Error isolation for this plan's own insert.** Wrapping `syncOneSeries` in a `try` so one series
  cannot end an account's sweep is the right change and belongs with the bullet above, not here.
  Named as an edge case rather than silently inherited.
- **`updated_by_device_id`.** Stays `null`, with its existing comment. Vestigial by design.
- **Any change to eligibility, the walk, the cycle guard, or the three duplicated domain functions.**
  The algorithm is not under review; only the row it writes is.
- **Anything about the `NEW` badge's design.** Finding 5 says the badge has never rendered from real
  data. It is nonetheless built, tested (`__tests__/newSeasonAlert.test.ts`) and reviewed. If the
  first real one looks wrong, that is a new entry, not this plan.

---

## Constraints

- **One deploy, not two, and the deploy is the user's.** `supabase functions deploy
  mal-monthly-sync` is a live-project mutation: it needs `--use-api` (no Docker here) and `--yes`
  for an agent run, and by standing practice the user runs it. Until it lands, the fix is in the
  repo and the button behaves exactly as it does today.
- **If q3 adds a migration it is a second user action**, and it must be ordered *after* the deploy
  or the deploy's own check cannot run.
- **The owner id must be authoritative, not plausible.** Criterion 2 is the one that distinguishes
  them: a wrong id satisfies the not-null constraint, writes a row nobody can see, and flips a badge
  on a series whose entry list did not change. That failure is **quieter than the one being fixed**,
  which is the argument for q2's (a) over its (c).
- **`CLAUDE.md`'s Edge-Function convention is untouched.** Supplying an owner id is bookkeeping, not
  domain logic — narrower than the two exceptions already granted (`mal-import`'s closure expansion,
  this function's three duplicated pure helpers).
- **No comment may be left claiming this works.** The function's header describes writing
  "any newly-discovered seasons directly to Postgres"; after this plan that is true for the first
  time. `20261015020000`'s comment says the calls "have been failing" and that it fixes them — it
  fixed one of two reasons, and per the precedent in `apiCache.ts`'s own migration
  (**edit the comment, never the DDL, of an applied migration**) the sentence is corrected in place.

---

## Edge cases

1. **The series has no TV seasons at all.** `:89` returns false before anything. Unchanged.
2. **The series row was deleted between `syncUserSeries`' select and the insert.** The FK on
   `series_id` rejects it; with q2's (a) the owner id is still the one the select scoped to, so
   nothing is mis-attributed — the insert simply fails, and the failure is finding 3's, not this
   plan's to fix.
3. **A guest account.** Anonymous users are real `auth.users` rows and a guest's library is real, but
   `runMonthlySync` returns 0 before invoking when MAL is unlinked, and the cron draws its list from
   `mal_accounts`. A guest is therefore never swept, which is unchanged and correct.
4. **Two sequels discovered in one walk.** `order_index` is `lastKnown + 1 + index`, so both rows get
   distinct indices and both need the same owner id. The fix is per-row inside the `map`, not a
   single-row special case.
5. **The sequel is already in the library under a different series.** `unique (series_id, mal_id)` is
   per series, so this inserts a second copy under the walked series. Pre-existing behaviour of the
   walk, out of scope, noted so a reviewer does not read it as new.
6. **An existing row already violates finding 7's invariant.** If q3 adds a composite FK, the
   migration fails on such a row — on the user's live project. `not valid` plus an explicit
   `validate constraint` turns that from a failed migration into a readable report. See q4.
7. **The check's deleted row carried a `watch_state`.** q6's check deletes a watched season's row so
   the walk can rediscover it; the restored row comes back `UNWATCHED` and the user re-ticks it. That
   cost is real and must be stated in the check, not discovered by the user.
8. **The check's deleted row carried `watched_arc_keys`.** Only the One Piece entry ever does
   (`src/domain/arcs.ts`), so the check must say: **do not pick One Piece.**

---

## Open questions

### Asked alone — it decides step 3 and the check

**q1. Is `series_entries.user_id` actually `not null` on the live project?**

One statement in the SQL editor, which only the user can run:

```sql
select column_name, is_nullable, column_default
from information_schema.columns
where table_schema = 'public' and table_name = 'series_entries' and column_name = 'user_id';
```

- **(a) `NO` / no default** — the expected answer, matching the migration. The symptom is finding
  1's, the fix is q2's, and q3 is about a latent gap rather than a live one. **Recommended as the
  likely outcome, but it must be read rather than assumed** (finding 8).
- **(b) `YES`** — drift. Then rows have been written with a null owner all along: invisible to their
  owner, present on their share page, with a `NEW` badge flipped on and no entry behind it. Step 3
  stops being optional, gains a `set not null`, and the check gains a "find the orphans" query.

Everything below is written for (a) and is re-read if the answer is (b).

### Asked after q1

**q2. Where does the owner id come from?**

- **(a) Thread the `userId` both callers already hold** — `syncUserSeries(userId)` (`:142`) passes it
  to `syncOneSeries(seriesId, userId)`, which puts it in each row. Zero extra round trips, and it is
  *authoritative by construction*: `:143` selected those series with `.eq('user_id', userId)`, so
  the id and the series provably agree. The cron branch gets it from `mal_accounts` (`:161`), the
  button from `getRequestUserId` (`:172`). **Recommended.**
- **(b) Read `series.user_id` for this series id** — one extra Postgres round trip per eligible
  series, authoritative independently of the caller. Correct, and buys nothing (a) lacks while adding
  N round trips to a function that already has a time-budget problem this plan is not fixing.
- **(c) Take it from a sibling entry** — add `user_id` to the select at `:86`. No extra round trip,
  but it *propagates* whatever is already there, which is precisely the wrong property if finding 7's
  invariant is ever broken: one bad row would breed.

**q3. Does the schema get the invariant from finding 7?**

- **(a) A composite FK** — `unique (id, user_id)` on `series`, then
  `foreign key (series_id, user_id) references series(id, user_id) on delete cascade` on
  `series_entries`. Declarative, enforced against every writer including `service_role`, and it
  composes with the existing RLS `with check (auth.uid() = user_id)` to make the cross-account
  insert of finding 7 impossible rather than merely unreachable. **Recommended**, with q4 deciding
  how it is applied.
- **(b) A `before insert` trigger** filling `user_id` from the parent series. Also closes the gap and
  additionally makes the column *derived*, so no writer can get it wrong — but it silently rewrites
  what a caller passed, which is a surprise in a schema where every other write means what it says,
  and it is a function to maintain where (a) is a constraint.
- **(c) Nothing.** The gap is unreachable (finding 7) and q2(a) is authoritative, so the plan is one
  file and one test. Cheapest, and leaves the one invariant this table depends on written only in a
  comment.

**q4. If q3 is (a), how is it applied, given the migration runs against live data?**

- **(a) `not valid`, then a separate `validate constraint`** in the same migration, so a violating
  row produces a named error at a known statement rather than a failed migration of ambiguous
  extent. **Recommended** — it is two extra lines and it is the only version that tells the user
  *which* rows are wrong.
- **(b) Plain `add constraint`.** Shorter; a violating row fails the whole migration.
- **(c) A read-only audit query first, shipped in the plan's text, then a plain constraint.** The
  most careful, and it adds a third user action to a plan that already has two.

**q5. What form does the test take?**

- **(a) A source scan over every Edge Function**: find each `.from('series_entries').insert(` in
  `supabase/functions/**/*.ts` and assert the inserted literal names `user_id`. Catches the next
  function as well as this one, which is criterion 4. **Recommended**, with the regex pinned to the
  repo's existing technique (`deleteAccount.test.ts`, `entryRowShape.test.ts`).
- **(b) A narrow assertion on `mal-monthly-sync` only** — `expect(source).toContain('user_id')`.
  One line, and satisfied by the word appearing in a comment.
- **(c) Both files, one test each.**

In either case the test is **mutation-checked**: delete the key, watch it go red, put it back. A
source-scan test that cannot fail is the failure mode `build_plan.md`'s standing lesson names.

**q6. What is the check, given criterion 6 forbids waiting on MAL?**

- **(a) Delete the last TV season's row and let the sync restore it.** In the SQL editor, for a
  series with ≥2 TV seasons, `manual_status = 'NONE'` and **not One Piece**: delete the highest
  `order_index` `TV_SEASON` row, then press "Check for new seasons". The walk starts from the
  now-last season, finds the deleted one as MAL's `sequel`, and inserts it — exercising the real
  code path with a real MAL response. **The check restores its own precondition**, since the row it
  deleted is the row the sync writes back. Before the fix: "Couldn't check for new seasons. Try
  again." After: "1 series have new seasons", the season back in the list, and a `NEW` badge on the
  tile. **Recommended.** Cost: that season's `watch_state` returns `UNWATCHED` (edge case 7).
- **(b) Wait for a real new season.** Zero setup, unbounded wait, and it is the thing that hid this
  for a month.
- **(c) A hand-written `select` proving the row's `user_id`** after (a). Not an alternative — it is
  the half of (a) that proves criterion 2, and should be *part* of the check rather than a choice.

**q7. Does `SPECS.md` §6 get a sentence?**

- **(a) One sentence** saying a server-authored entry takes its owner id from the account whose
  series was selected, with no `auth.uid()` available. **Recommended** — §6 already documents the
  dual-mode auth and the domain-logic exception, and this is the third thing a reader of that
  section needs.
- **(b) Nothing.** The code comment carries it. Two of the last five PRDs were documentation plans
  and a sixth sentence is not what this one is for.

**q8. Are the two leftover findings recorded now?**

- **(a) Yes, both, in "What is still owed", with the line numbers and the measured facts this sitting
  established** — including that the swallow is the better next plan and the budget one needs a
  vendor read and a `cron.job` read. **Recommended**: round thirty-three otherwise re-derives
  what this round already paid for, and the pool is empty again.
- **(b) The swallow only.** The budget finding is three defects in one and may not survive a close
  read.

---

## Steps (provisional until sign-off)

1. **The fix.** `syncOneSeries(seriesId, userId)`; `user_id` in the row literal; the header comment
   gains the sentence from finding 2 (this is the only server-authored library write, and why that
   means the owner id is passed rather than defaulted). **Check:** q6's.
2. **The test.** `__tests__/monthlySyncOwner.test.ts`, form per q5, mutation-checked. **Check:**
   `npx jest` green, then red with the key removed, then green again.
3. **The invariant**, if q3 says so: one migration, applied by the user. **Check:** in the SQL
   editor, an insert naming another series' id with your own `user_id` must be refused — a refusal
   is the pass — and the `validate constraint` statement must report no existing violations.
4. **The corrections.** `build_plan.md`'s monthly-sync entry's "and now can"; `20261015020000`'s comment;
   `SPECS.md` §6 per q7; the two leftover candidates per q8. **Check:** the user reads the corrected
   paragraph and agrees it now names both reasons.

---

## SIGNED OFF 2026-11-20

**Written and signed off the same day. Eight questions, every one as recommended** — and two of
them only after the verification changed the option set, which is the part worth reading.

| q | Answer |
|---|---|
| q1 *(asked alone, the user's SQL editor)* | **(a)** `is_nullable = NO`, `column_default = null`. No drift; the migration is what the remote holds. |
| q2 | **(a)** Thread the `userId` both callers already hold. |
| q3 | **(a)** A composite FK — `unique (id, user_id)` on `series`, then `(series_id, user_id) → series(id, user_id) on delete cascade`. |
| q4 | **(a)** `not valid`, then a separate `validate constraint`. |
| q5 | **(a)** A literal scan over all of `supabase/functions/**`: every object literal naming `series_id:` must name `user_id:`. **Its option (b) was withdrawn, not declined** — see below. |
| q6 | **(a)** Delete the last TV season's row and let the sync restore it. |
| q7 | **(a)** One sentence in `SPECS.md` §6. |
| q8 | **(a)**, and already enacted — both leftover findings are in `build_plan.md`'s "The candidates for round thirty-three" with their line numbers and measured facts. |
| q9 *(new, from re-reading q3 against the schema)* | **(a)** Keep the existing single-column FK; the migration only adds. |

### 1. q5's option (b) was not a choice — it passes on the broken file

`expect(source).toContain('user_id')` is satisfied by the **unfixed** function: `index.ts`:143 has
`.eq('user_id', userId)` and `:161` has `for (const { user_id } of linkedAccounts ?? [])`. The PRD
warned that a `toContain` can be satisfied by a comment; it is one line worse than that — satisfied
by working code that has nothing to do with the write.

**And the shape the test must key on is not the one a reader would reach for.** `newEntries` is
built in a `const` at `:111` and passed at `:126`, so any assertion keyed to `.insert({` matches
nothing in this repo. The rule is over the **literal**: an object literal naming `series_id:` must
name `user_id:`. Verified to have exactly one subject today — `:112` — because `:87`'s
`.eq('series_id', seriesId)` is a string argument and `shared-library`:48's is prose. **So the test
is red on today's tree and green the moment step 1 lands, with no unrelated file to fix first.**

**Its known limit, named rather than discovered later:** a row built by spreading (`{ ...base,
mal_id }`) or by a helper function evades the rule. That is the same limit every source scan in
`__tests__/` carries, and the reason step 2 is mutation-checked rather than trusted.

### 2. q6(a) already proves criterion 2 — which is why (b) was redundant rather than safer

Criterion 2 is "the owner sees the row", and a *wrong* owner id satisfies criterion 1 while failing
it. The PRD offered a confirming `select` as q6(b) on the assumption that the app's view could not
distinguish them. **It can.** `AnimeRepository.ts`:49-50 reads both tables with
`.eq('user_id', userId)`, so **"the season is back in the list in the app" is itself an
owner-scoped read** — the only id that can produce it is the signed-in account's. No SQL is needed
and none should be written into the check.

### 3. The interaction neither q3 nor q4 contained — `validate constraint` is a free audit, and its result can contradict the plan

The plan asserts that nothing today creates a row whose two owners disagree (q2's authority argument
rests on it, and so does calling finding 7 *latent*). `validate constraint` tests that assertion
against **every row in the live table at once** — which no reasoning in this PRD can do, and which
the "cannot read the remote" constraint (finding 8) otherwise rules out.

So step 3's check is **two** things, not one: a mismatched insert must be refused, **and the
validate must report no violations.** If it reports any, the plan's premise is wrong, finding 7 is
live rather than latent, and the rows it names go back to the user before anything else is built.
Recorded here because a green `validate` is easy to read as "the statement ran" rather than as the
measurement it is.

### 4. The step order is now load-bearing, and the hazard is a misread rather than a breakage

The migration may not be applied **before** step 1's deploy has passed its check. Nothing breaks if
it is — the old bundle's insert still fails on `not null` before any FK is consulted — but the user
would then run q6's check against the old function, get the same 500 as today, **and read it as the
constraint's fault.** Order: deploy → check → migrate → check.

Two things that are *not* hazards, stated so a builder does not go looking:

- **A `not valid` FK is still enforced for new rows.** It skips the check on existing rows only, so
  there is no window in which a bad insert escapes — and the `validate` runs in the same migration
  anyway.
- **The FK adds no new way for this function to fail.** The id it writes is the id `:143`'s select
  scoped to, so the pair provably agrees; the only failure the FK can add is a series row deleted
  mid-walk, which the existing single-column FK already rejects identically.

### 5. What q3(a) actually buys, which its own option text understated

It closes the **asymmetry between the two readers** — the app's owner-scoped select against
`shared-library`:54's PostgREST embed, which joins on `series_id` and never consults
`series_entries.user_id`. With the FK in place a row whose owners disagree cannot exist, so the
share page can no longer be made to show an entry its owner cannot see. **Neither read changes.**
That is the sentence q7's `SPECS.md` §6 addition should carry, and it is better than the one the
PRD drafted.

### 6. Two things checked so a builder does not re-check them

- **`unique (id, user_id)` can never fail**: `id` is already the primary key, so the pair is
  trivially unique. It is also why only the FK half takes `not valid` — unique constraints do not
  support it, and here they do not need it.
- **`delete-account`'s sweep is unaffected.** `OWNED_TABLES` lists `series_entries` before `series`
  and the auth user is deleted first; with q9(a) both cascade paths remain, so nothing about that
  function's order or behaviour changes.

### The steps as signed off — four, in this order, and the order matters

1. **The fix.** `syncOneSeries(seriesId, userId)`, `user_id` in the row literal at `:112`, and the
   header comment gains finding 2's sentence (the only server-authored library write, hence the only
   one that passes an owner id rather than inheriting it). **The user deploys**
   (`--use-api --yes`). **Check:** q6(a) — in the SQL editor pick a series with two or more
   `TV_SEASON` entries, `manual_status = 'NONE'`, **not One Piece**; delete its highest-`order_index`
   `TV_SEASON` row; press "Check for new seasons". Pass: *"1 series have new seasons"*, the season
   back in the list, a `NEW` badge on the tile. Fail: *"Couldn't check for new seasons. Try again."*
   **Cost to state in the check:** that season returns `UNWATCHED` and needs re-ticking.
2. **The test.** `__tests__/monthlySyncOwner.test.ts`, q5(a)'s literal rule over
   `supabase/functions/**/*.ts`, with the spread limit in its header. **Check:** `npx jest` green;
   red with the `user_id` key removed; green again.
3. **The invariant.** One migration: `unique (id, user_id)` on `series`, the composite FK `not
   valid`, then `validate constraint`. **The user applies it, after step 1's check has passed.**
   **Check:** both halves — an insert naming another series' id with your own `user_id` is refused
   (a refusal is the pass), and the `validate` reports no existing violations.
4. **The corrections.** `build_plan.md`'s monthly-sync entry (already annotated in the writing sitting, rewritten in
   place here), `20261015020000`'s comment, and `SPECS.md` §6's sentence per q7 — carrying finding 5
   above rather than the PRD's drafted wording. **Check:** the user reads the corrected paragraph and
   agrees it names both reasons.
