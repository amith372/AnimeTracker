-- prd/26-many-drop-reasons.md step 2 — the migration, and nothing else. The twenty-third migration.
--
-- **The request, in one sentence** (the user, 2026-11-10, mid-check-6): "Boring" and "Too long" are
-- not alternatives, and today picking the second clears the first. `series.drop_reason` is a single
-- `text` code, so the chips behave as a radio group that calls itself a set of chips.
--
-- Four things happen here and nothing client-side happens at all: the new column, its constraint,
-- the backfill, and `create or replace add_series` reading the new key. **Steps 2 and 3 are one
-- deploy** (prd/26's Ordering, and the same rule 20261019020000_series_drop_reason.sql states) —
-- they are two steps only so the constraint can be verified on its own, by a live insert, before
-- any screen depends on it. Between this file and step 3 the app still reads `drop_reason` and is
-- unchanged.
--
-- **Why a jsonb array in a NEW column** (q1): `jsonb` over `text[]` purely for precedent —
-- `series_entries.watched_arc_keys` is already a jsonb array of codes and supabase-js round-trips
-- it without ceremony. A new column rather than `alter column ... type` so the change is reversible
-- and the old data is never in flight.
--
-- **Why not a side table, which is what the carried entry asked for.** Its whole justification was
-- that an array "loses the `check` constraint that currently makes an impossible code a 400 at
-- write time". That is false, and the PostgreSQL docs were read rather than recalled to confirm it:
-- a containment test is one immutable expression over the row's own column and a literal, which is
-- all `ddl-constraints.html` §5.5.1 requires (the only restriction is on referencing *other*
-- rows), and `datatype-json.html` §8.14.3 gives the two properties the set relies on — "Order of
-- array elements is not significant" and "duplicate array elements are effectively considered only
-- once". So a side table would cost a join on the library query, the hottest query in the app, to
-- buy a guarantee the array keeps for free.
--
-- **Why the constraint has three conjuncts and not one** (q1, and the nested/non-array edge case):
-- containment alone would accept `'{}'`, and `'[]'` would mean "no reasons" a second way. So the
-- type is pinned, the empty array is forbidden, and `NULL` is the one spelling of nothing (q2) —
-- which keeps `?? null` in seriesMapping and every `if (reason)` test meaning what it means today.
-- `'[["BORING"]]'` fails too: containment does not flatten, so a nested array is not one of the six
-- scalar elements on the left.
--
-- **The direction is deliberate**: literal `@>` column, not column `<@` literal. The two are the
-- same test, but the json functions page's worked examples are written the first way.
--
-- The check rides on the `add column if not exists`, so re-running this file skips both together,
-- and the constraint is unnamed for the same reason `manual_status`'s and `drop_reason`'s are:
-- consistency with the columns it is modelled on.
alter table public.series
  add column if not exists drop_reasons jsonb
    check (
      drop_reasons is null
      or (jsonb_typeof(drop_reasons) = 'array'
          and jsonb_array_length(drop_reasons) > 0
          and '["BORING","REPETITIVE","STORY","CHARACTERS","TOO_LONG","LOST_INTEREST"]'::jsonb
              @> drop_reasons)
    );

-- Re-stated, not new, exactly as 20261019020000 re-stated it and for the same reason: the grants on
-- this table are table-wide (20260807000001_grants.sql for `authenticated`,
-- 20261015020000_service_role_library_grants.sql for `service_role`) and a table-wide grant covers
-- columns added later automatically, so these two lines change nothing today. They are here because
-- the one failure this table has actually had, three times over, is a role touching it with RLS in
-- place and no grant behind it. `anon` still gets nothing.
grant select, insert, update, delete on public.series to authenticated;
grant select, insert, update, delete on public.series to service_role;

-- The backfill (q3). Every existing single reason becomes a one-element set, so no row loses a
-- reason and no row acquires one — criterion 4, and the `count(*)` in step 2's check is this
-- statement's verification.
--
-- `where drop_reasons is null` as well as `drop_reason is not null`, so a re-run of this file
-- cannot overwrite a set the user has since edited with the stale single code sitting in the old
-- column. The old column is deliberately **left in place and no longer written** here.
--
-- ⚠️ **THE PROMISE THIS PARAGRAPH USED TO MAKE WAS KEPT, BUT ITS STATED CONDITION WAS FALSE FROM
-- THE DAY IT WAS WRITTEN. Corrected in place 2026-12-19 — comment only, DDL untouched, per the rule
-- 20260812000000:19-27 sets for an applied file.** It said the column "is dropped in a later
-- migration once the deployed web build has moved, which is a month behind and still reads it".
-- No code in this repo ever read the singular column after step 3 of this same plan — the web and
-- native builds resolve one `AnimeRepository.ts`, changed for both at once — and there is no
-- deployed web build at all, the Render static site being the one item still owed from Phase 12.
-- So the condition could not arrive, and the drop was never written or tracked anywhere.
-- **`20261219000000_drop_series_drop_reason.sql` is the file that drops it**, written 2026-12-19
-- on the measurement in `prd/88-the-column-kept-for-a-reader-that-never-existed.md` rather than on
-- the condition above. ⚠️ **That file must run after this one on any replay** — the backfill below
-- reads `drop_reason`.
--
-- The paragraph also compared itself to `deleted_at`, a leftover column that nothing writes
-- (SPECS.md's Data model). That analogy is retired with the promise: `deleted_at` **is** read —
-- shared-library filters `is null` on it — so it is residue of a different kind, and six false
-- sentences about it were fixed 2026-12-14 for exactly this reason.
update public.series
  set drop_reasons = jsonb_build_array(drop_reason)
  where drop_reason is not null
    and drop_reasons is null;

-- add_series enumerates its insert columns by name (its `insert into public.series` in
-- 20260812000000_direct_postgres.sql), which
-- is why 20261019020000 already had to replace this whole body once. Left alone it would insert a
-- row **successfully, with no reasons on it** — the one failure in this step with no symptom at
-- all, which is why __tests__/dropReason.test.ts carries a clause for it rather than trusting this
-- comment.
--
-- Replaced wholesale rather than patched: `create or replace` needs the entire body. This is
-- 20261019020000's version with `drop_reason` swapped for `drop_reasons` in both the column list
-- and the values list, and the original's reasoning still stands: one round trip and one
-- transaction for a series plus its entries, because a series row with no entries would derive as
-- "Watched" and be unfixable from the UI (there would be nothing to tick). `security invoker`, so a
-- caller can only ever insert rows owned by themselves.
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
    new_season_available, new_season_aired_at, liked, drop_reasons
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
    -- `payload->'drop_reasons'` with a SINGLE arrow: the value is a jsonb array, not text, so the
    -- `->>` the old single code used would hand the column the array's text rendering and fail the
    -- type conjunct of the constraint. An absent key yields SQL NULL, which the column allows —
    -- every caller until step 3 sends no reasons at all, and a show added as anything but Dropped
    -- never has any. A code the constraint does not list fails the insert rather than being
    -- silently coerced, which is the point of having the constraint.
    payload->'drop_reasons'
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

-- `authenticated` only, and deliberately not `service_role` as well — re-stated for the third time
-- because a `create or replace` with an unchanged signature keeps existing privileges, and this
-- costs a line to make checkable. The function is `security invoker` and raises on a caller with no
-- `auth.uid()`, which is exactly what service_role is, so granting it execute would advertise a
-- call that cannot work.
grant execute on function public.add_series(jsonb) to authenticated;
