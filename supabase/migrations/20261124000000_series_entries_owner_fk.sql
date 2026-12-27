-- prd/49-the-season-that-cannot-be-written.md step 3, q3(a) + q4(a) + q9(a). The twenty-second
-- migration, and the only data-model change plan 63 asks for.
--
-- **What had no constraint.** `series_entries.user_id` is denormalized from `series.user_id` so
-- that RLS on the table is a flat `auth.uid() = user_id` check with no join
-- (20260807000000_series_schema.sql says exactly that, on the column itself). Nothing tied the two together. The column pointed at
-- `auth.users` and the row pointed at its parent series, and no constraint said those two had to
-- agree about who owns the row.
--
-- **Why that is worse than an inconsistency.** The app's library read is owner-scoped — both
-- tables filtered `.eq('user_id', userId)` (both `.eq` calls in src/repositories/AnimeRepository.ts's library read). The public
-- share page reads entries through a PostgREST **embed**, `series_entries(kind, order_index, …)`
-- hung off the series select (`LIBRARY_SELECT` in supabase/functions/shared-library/index.ts), which
-- resolves on
-- the `series_id` foreign key and **never consults the entry's `user_id` at all**. So a row whose
-- two owners disagree is **invisible to its owner and visible to strangers** — the share page would
-- show an entry that its own owner cannot see in the app. The two readers disagreed about which
-- column scopes a library, and that disagreement was unconstrained.
--
-- **Why now, and it is not because the bug fired.** It never has: reaching it needs a `series_id`
-- that belongs to another account, and nothing in the app emits one. What changed is plan 63 step
-- 1 (supabase/functions/mal-monthly-sync/index.ts) — the one server-authored library write in the
-- app, and therefore the first writer that could get this column **wrong** rather than absent. A
-- wrong owner id is a quieter failure than the missing one that step fixed: it satisfies `not
-- null`, writes a row nobody can see, and flips a `NEW` badge on a series whose season list did
-- not change. Step 1 threads the id its caller already holds, so the pair provably agrees; this
-- migration is what makes that a property of the database rather than of one function.
--
-- **What it buys, stated the way the sign-off corrected it rather than the way the PRD drafted
-- it:** it closes the asymmetry between the two readers. With the composite key in place a row
-- whose owners disagree cannot exist, so the share page can no longer be made to show an entry its
-- owner cannot see. **Neither read changes** — no query is rewritten, no index is replaced, and the
-- embed keeps resolving on `series_id` exactly as before.
--
-- **q9(a): the existing single-column FK stays. This migration only adds.** `series_id` keeps its
-- own `references public.series(id) on delete cascade` from the original schema, so both cascade
-- paths remain and `delete-account`'s sweep (auth user first, `series_entries` before `series`) is
-- untouched.
--
-- **`unique (id, user_id)` can never fail**: `id` is already the primary key, so the pair is
-- trivially unique. It exists only because a foreign key needs a unique constraint to point at.
-- It is also why only the FK half takes `not valid` — unique constraints do not support `not
-- valid`, and here they have no need of it.
--
-- **`not valid`, then a separate `validate constraint` (q4(a)) — and the second statement is a
-- MEASUREMENT, not a formality.** `validate constraint` tests, against every row in the live table
-- at once, the very assertion this plan rests on: that nothing today writes a row whose two owners
-- disagree. No reasoning in the PRD can establish that, and the dev machine cannot read the remote
-- schema or data back (no Docker). **If it reports a violation, the plan's premise is wrong** — the
-- disagreeing-owners row is live rather than latent — and the offending rows go back to the user
-- before anything else is built. Postgres names only the first one it finds; the enumeration query
-- is in this file's trailer.
--
-- Two things that are **not** hazards, written down so nobody goes looking:
--
--  - **A `not valid` FK is still enforced for new rows.** It skips the scan of *existing* rows and
--    nothing else, so there is no window in which a bad insert escapes — and the validate runs in
--    the same migration anyway. The split is about the lock: `add constraint` takes ACCESS
--    EXCLUSIVE while it scans, `validate constraint` takes the weaker SHARE UPDATE EXCLUSIVE.
--  - **The FK adds no new way for the monthly sync to fail.** The id it writes is the id its own
--    select scoped to, so the pair provably agrees; the only failure this constraint can add is a
--    series row deleted mid-walk, which the existing single-column FK already rejects identically.
--
-- **Re-runnable, and the order of the two drops is why.** The FK depends on the unique constraint
-- it points at, so on a second run the FK must go first or the `drop` of the unique constraint is
-- refused. The new FK is named `series_entries_series_owner_fkey` rather than
-- `series_entries_series_id_fkey` precisely so it cannot collide with — or silently replace — the
-- single-column FK q9(a) keeps.
alter table public.series_entries drop constraint if exists series_entries_series_owner_fkey;
alter table public.series drop constraint if exists series_id_user_id_key;

alter table public.series
  add constraint series_id_user_id_key unique (id, user_id);

alter table public.series_entries
  add constraint series_entries_series_owner_fkey
  foreign key (series_id, user_id) references public.series (id, user_id) on delete cascade
  not valid;

-- The audit. A failure here is a finding, not a broken migration — see the header.
alter table public.series_entries
  validate constraint series_entries_series_owner_fkey;

-- No grant changes. Constraints are not grant-gated, and the table-wide grants on both tables
-- (20260807000001_grants.sql for `authenticated`, 20261015020000_service_role_library_grants.sql
-- for `service_role`) are unaffected by adding one.
--
-- **If the validate above fails**, this enumerates every offending row rather than the one Postgres
-- names, and it is also safe to run *before* applying this file:
--
--   select e.id, e.series_id, e.user_id as entry_owner, s.user_id as series_owner, e.title
--   from public.series_entries e
--   join public.series s on s.id = e.series_id
--   where e.user_id <> s.user_id;
