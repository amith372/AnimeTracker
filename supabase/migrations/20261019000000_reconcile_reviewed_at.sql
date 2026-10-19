-- prd/5-reconcile-at-scale.md step 2 — the one data-model change that PRD requests, approved as
-- specified in its §7 q2.
--
-- Reconcile stops being a one-sitting onboarding gate and becomes a permanent queue over the real
-- library: "48 shows still look unfinished". The set is already computable without this column —
-- a show whose season 1 is marked and whose later seasons are not is exactly what
-- deriveSeriesStatus calls WATCHED_PARTIAL — but it has no way to *drain*, because being 3 of 5
-- through something is also a perfectly normal steady state. Without a reviewed mark every
-- half-watched show would nag forever and the counter could never reach zero.
--
-- A nullable timestamp rather than a boolean, so "when did I last confirm this reads correctly"
-- stays answerable, matching user_library_meta.initial_import_completed_at's existing shape.
-- Nothing ever clears it: a monthly-sync season landing on a dismissed show must not put it back
-- in the queue (§7 q5 — new_season_available already carries that message, and it is a different
-- one), so the counter cannot rise on its own.
alter table public.series
  add column if not exists reconcile_reviewed_at timestamptz;

-- Belt and braces, and deliberately not a new column-level grant. The grants on this table are
-- table-wide (20260807000001_grants.sql for `authenticated`, 20261015020000_service_role_library_grants.sql
-- for `service_role`), and a table-wide grant covers columns added later automatically — unlike
-- shared_libraries, where `authenticated` holds column-level grants precisely so the client cannot
-- write the slug. So these two statements change nothing today; they are here because the one
-- failure this table has actually had, three times over, is a role touching it with RLS in place
-- and no grant behind it, and re-stating them costs a line and makes the intent checkable.
--
-- `anon` still gets nothing, here as everywhere on this table: the public share page reaches these
-- rows only through an Edge Function that resolves a slug first.
grant select, insert, update, delete on public.series to authenticated;
grant select, insert, update, delete on public.series to service_role;
