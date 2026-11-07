-- One transaction for "Mark all watched", replacing two statements the client issued back to back.
--
-- The defect (build_plan.md plan 26b, found by the correctness review 2026-10-20).
-- `markAllEntriesWatched` committed a bulk `update ... in (plain ids)` and *then* a separate
-- per-entry `update ... eq (id)` for each arc-tracked entry, because each of those also writes its
-- own `watched_arc_keys` and PostgREST cannot set a different value per row in one statement.
-- `optimisticLibraryUpdate` treats the whole commit callback as a single unit: any throw restores
-- the pre-write cache for the entire library and rethrows, and the screen then says "That didn't
-- save — nothing was marked."
--
-- So: a series holding One Piece (the one arc-tracked id) plus films, all unwatched. Tap Mark all.
-- The bulk write commits the films. The arc write fails. The cache is rolled back, every row
-- redraws unwatched, and the user is told nothing saved — while the films are watched on the
-- server. The screen self-corrects only when Realtime echoes the committed rows, so the user reads
-- a false message and then watches it silently reverse.
--
-- A function is the fix rather than a cleverer client call because the two writes genuinely cannot
-- be one PostgREST statement, and "either both or neither" is a transaction, which is a thing the
-- database has and the client does not. `entriesToMarkWatched` — which rows to touch — stays
-- client-side in `src/domain/`, so this does not make an exception to CLAUDE.md's rule that domain
-- logic lives there: the caller still decides, and this only commits the decision atomically.
--
-- **This is one deploy, not two** (the same rule 20261019020000_series_drop_reason.sql states, and
-- the lesson of 2026-10-19). The client calls this function in the same commit that adds the file,
-- so between that commit and `supabase db push` the Mark all buttons on Series Detail and on the
-- reconcile screen fail with "function does not exist". Push before trusting the button.
create or replace function public.mark_entries_watched(p_plain_ids uuid[], p_arc jsonb)
returns integer
language plpgsql
security invoker
as $$
declare
  arc jsonb;
  updated integer := 0;
  batch integer;
begin
  -- Matching add_series: an unauthenticated caller gets a clear error rather than a silent no-op.
  -- RLS is what actually scopes the updates below (every policy on series_entries is
  -- `auth.uid() = user_id`), and the explicit predicate on each statement is defence in depth, not
  -- the protection itself.
  if auth.uid() is null then
    raise exception 'mark_entries_watched requires an authenticated caller';
  end if;

  -- The common case, and usually the only one: every entry that has no arcs takes the same two
  -- values, so they go in one statement. `array_length` is null rather than 0 for an empty array,
  -- which is why the guard tests for null.
  if p_plain_ids is not null and array_length(p_plain_ids, 1) is not null then
    update public.series_entries
       set watch_state = 'WATCHED'
     where id = any(p_plain_ids)
       and user_id = auth.uid();
    get diagnostics batch = row_count;
    updated := updated + batch;
  end if;

  -- One statement each, because each carries its own key list. There is exactly one arc-tracked
  -- id today (One Piece — src/domain/arcs.ts), so this loop runs 0 or 1 times in practice; it is
  -- written as a loop because the client builds a map and nothing promises it stays single.
  for arc in select * from jsonb_array_elements(coalesce(p_arc, '[]'::jsonb))
  loop
    update public.series_entries
       set watch_state = 'WATCHED',
           watched_arc_keys = arc->'keys'
     where id = (arc->>'id')::uuid
       and user_id = auth.uid();
    get diagnostics batch = row_count;
    updated := updated + batch;
  end loop;

  -- How many rows the server actually changed, which is not always how many the client asked for:
  -- a row deleted on another device between the read and this call simply is not there. The
  -- caller reports this number rather than its own target count, so the message can never claim
  -- more than happened.
  return updated;
end;
$$;

-- `authenticated` only, and deliberately not `service_role` — the function raises on a caller with
-- no `auth.uid()`, which is exactly what service_role is, so granting it execute would advertise a
-- call that cannot work. Same reasoning as add_series', restated because a `create or replace`
-- with an unchanged signature keeps whatever privileges already exist and this costs one line to
-- make checkable.
grant execute on function public.mark_entries_watched(uuid[], jsonb) to authenticated;
