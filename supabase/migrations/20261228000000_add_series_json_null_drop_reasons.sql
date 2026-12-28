-- `add_series` rejected every insert whose payload carried `"drop_reasons": null`, which is every
-- insert the app makes for a show with no drop reasons — so the whole of a first MAL import, and
-- every "Add" from Discover or Recommendations.
--
-- **The defect, exactly.** `20261125000000_series_drop_reasons.sql` added the column with a check
-- reading `drop_reasons is null or (jsonb_typeof(drop_reasons) = 'array' and ...)`, and gave
-- `add_series` the single-arrow `payload->'drop_reasons'` to feed it. That file's own comment
-- states the assumption it rests on — "An absent key yields SQL NULL, which the column allows" —
-- and the key is NOT absent. `toSeriesPayload` in `src/repositories/seriesMapping.ts` sets
-- `drop_reasons: dropReasonsColumn(item.dropReasons ?? [])`, and `dropReasonsColumn` in
-- `src/domain/dropReason.ts` returns `null` for the empty set, so the key is present and holds
-- JSON null. In jsonb, `->` on a present null key yields the jsonb scalar `'null'`, not SQL NULL:
-- `drop_reasons is null` is false for it and `jsonb_typeof` reports `'null'`, not `'array'`, so
-- both arms of the check fail and the insert raises 23514.
--
-- **Why `setSeriesDropReasons` was never affected, which is why this hid.** That path writes the
-- column through a PostgREST table update (`supabase.from('series').update({ drop_reasons })`),
-- where a JSON null in the request body becomes SQL NULL. Only the RPC path carries the null
-- inside a jsonb argument, where it stays JSON null. Editing drop reasons on a tracked show
-- therefore worked throughout, and `add_series` did not.
--
-- **The fix is `nullif(..., 'null'::jsonb)`** — map the jsonb scalar null to SQL NULL and let the
-- check's own first arm accept it. Deliberately server-side rather than in `toSeriesPayload`:
-- every already-installed build sends the key, and a `create or replace` repairs all of them at
-- once. The client is left unchanged, so "no reasons" keeps its single spelling at the boundary.
--
-- Nothing else in the body changes. It is `20261125000000`'s function verbatim but for that one
-- expression and this header, and `20261219000000_drop_series_drop_reason.sql` only dropped the
-- older singular column, so that file remains the last definition this replaces.
--
-- ⚠️ **NOT VERIFIED AGAINST A DATABASE FROM HERE.** This project has no dev or staging database and
-- Docker is not installed on this machine, so the reasoning above is read off the migration, the
-- two source files named, and documented jsonb semantics. The verification is the check the user
-- runs: a first MAL import on a fresh account saves all of its shows.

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
    -- Still the single arrow, for the reason 20261125000000 gives: the value is a jsonb array and
    -- `->>` would hand the column its text rendering. `nullif` is what this file adds — an absent
    -- key already yields SQL NULL and is unaffected, a present `null` becomes SQL NULL instead of
    -- the jsonb scalar the check rejects, and a real array is untouched, so a code the constraint
    -- does not list still fails the insert rather than being silently coerced.
    nullif(payload->'drop_reasons', 'null'::jsonb)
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

-- Restated, not new: `create or replace` preserves grants, so this changes nothing today. It is
-- here for the reason 20261125000000 gives for restating the table grants — the one failure this
-- table has actually had is a role reaching it with RLS in place and no grant behind it.
grant execute on function public.add_series(jsonb) to authenticated;
