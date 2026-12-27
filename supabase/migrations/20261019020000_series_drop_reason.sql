-- prd/7-how-far-and-why.md §8 step 4 — the one data-model change that PRD asks for, approved as
-- specified in its §7 q9. The eighteenth migration.
--
-- Why a column at all, when the *other* half of "say how far you got and why" needed none: at
-- season granularity "where did you drop" is already in the data (tick seasons 1-3, set Dropped,
-- and "bailed during season 4" is the first unresolved entry — §1 item 1). The reason is the one
-- thing nothing in the app can express, so it is the only new column in the whole feature.
--
-- **Six fixed codes, never free text** (§4). An enum is bounded, carries no personal detail, and
-- is what was asked for — where a text box would send whatever someone typed to a third-party
-- model. The set was settled with the user on 2026-10-19: the four they named, plus two that carry
-- information nothing else does.
--
--  - TOO_LONG is what the request's own example actually describes ("60 episodes out of 170"), and
--    it is the one verdict a model can act on without touching genre at all.
--  - LOST_INTEREST is the honest common case that is *no verdict on the show*. Without it people
--    pick BORING for it, and BORING stops meaning anything.
--
-- `text` + `check`, matching manual_status's own `text` + `check` in
-- 20260807000000_series_schema.sql rather
-- than a Postgres enum, which would need a migration per added value. The check rides on the
-- `add column if not exists`, so re-running this file skips both together — and the constraint is
-- unnamed for the same reason manual_status's is: consistency with the column it is modelled on.
--
-- **No cross-column constraint tying this to manual_status = 'DROPPED'**, deliberately (§7 q6): a
-- reason survives un-dropping as a historical verdict. `tasteBucketOf` only reads one for a series
-- currently in the dropped bucket, so a stale reason is inert rather than wrong, and clearing it
-- would mean a second write path on a control that has none.
--
-- **This is one deploy, not two** (§5, and build_plan.md's 2026-10-19 lesson): the client puts
-- drop_reason into SERIES_COLUMNS in the same commit, so between that commit and this push every
-- library read would ask Postgres for a column it does not have. The two go out together.
alter table public.series
  add column if not exists drop_reason text
    check (drop_reason in ('BORING', 'REPETITIVE', 'STORY', 'CHARACTERS', 'TOO_LONG', 'LOST_INTEREST'));

-- Re-stated, not new: the grants on this table are table-wide (20260807000001_grants.sql for
-- `authenticated`, 20261015020000_service_role_library_grants.sql for `service_role`), and a
-- table-wide grant covers columns added later automatically. So these two lines change nothing
-- today — they are here because the one failure this table has actually had, three times over, is
-- a role touching it with RLS in place and no grant behind it. `anon` still gets nothing, here as
-- everywhere on this table.
grant select, insert, update, delete on public.series to authenticated;
grant select, insert, update, delete on public.series to service_role;

-- add_series enumerates its insert columns by name (its `insert into public.series` in
-- 20260812000000_direct_postgres.sql), so a
-- reason chosen in the Add dialog's Dropped path would be dropped on the floor without this —
-- which is precisely the half of step 5 most likely to fail silently, since the row would insert
-- successfully and simply arrive with no reason on it.
--
-- Replaced wholesale rather than patched: `create or replace` needs the entire body. Everything
-- below is the 2026-08-12 original with two lines added, and the original's reasoning still
-- stands: one round trip and one transaction for a series plus its entries, because a series row
-- with no entries would derive as "Watched" and be unfixable from the UI (there would be nothing
-- to tick). `security invoker`, so a caller can only ever insert rows owned by themselves.
create or replace function public.add_series(payload jsonb)
returns uuid
language plpgsql
as $$
declare
  entry jsonb;
  new_series_id uuid;
begin
  if auth.uid() is null then
    raise exception 'add_series requires an authenticated caller';
  end if;

  insert into public.series (
    user_id, title, cover_url, genres, root_mal_id, type, manual_status,
    new_season_available, new_season_aired_at, liked, drop_reason
  ) values (
    auth.uid(),
    payload->>'title',
    payload->>'cover_url',
    coalesce(payload->'genres', '[]'::jsonb),
    (payload->>'root_mal_id')::bigint,
    payload->>'type',
    payload->>'manual_status',
    coalesce((payload->>'new_season_available')::boolean, false),
    (payload->>'new_season_aired_at')::timestamptz,
    coalesce((payload->>'liked')::boolean, false),
    -- Absent key -> NULL, which the column allows: every caller before step 5 sends no reason at
    -- all, and a show added as anything but Dropped never has one. A code the check constraint
    -- does not list fails the insert rather than being silently coerced, which is the point of
    -- having the constraint.
    payload->>'drop_reason'
  )
  returning id into new_series_id;

  for entry in select * from jsonb_array_elements(coalesce(payload->'entries', '[]'::jsonb))
  loop
    insert into public.series_entries (
      series_id, user_id, mal_id, kind, order_index, title, episode_count,
      watch_state, airing_status, watched_arc_keys
    ) values (
      new_series_id,
      auth.uid(),
      (entry->>'mal_id')::bigint,
      entry->>'kind',
      (entry->>'order_index')::integer,
      entry->>'title',
      coalesce((entry->>'episode_count')::integer, 0),
      coalesce(entry->>'watch_state', 'UNWATCHED'),
      entry->>'airing_status',
      entry->'watched_arc_keys'
    );
  end loop;

  return new_series_id;
end;
$$;

-- `authenticated` only, and deliberately not `service_role` as well. The PRD's "service_role
-- granted alongside authenticated" is about the *table* grants above — the gap that silently broke
-- the monthly sync for three phases. This function is `security invoker` and raises on a caller
-- with no `auth.uid()`, which is exactly what service_role is, so granting it execute would
-- advertise a call that cannot work. Re-stated because a `create or replace` with an unchanged
-- signature keeps existing privileges and this costs a line to make checkable.
grant execute on function public.add_series(jsonb) to authenticated;
