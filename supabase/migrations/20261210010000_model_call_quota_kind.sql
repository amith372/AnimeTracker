-- Plan 80 step 3a: the daily model-call ceiling becomes per-feature.
--
-- **Why.** `taste-profile` holds `GROQ_API_KEY` and spent no quota at all — it called the provider
-- on nothing but a consent check, so any signed-in account, **including an anonymous guest**
-- (SPECS.md §1), could call it in a loop with the anon key every bundle carries and burn the key.
-- That is the exact hole `20261011020000_model_call_quota.sql` was written to close for
-- `taste-candidates`, and it was closed on one of the two functions.
--
-- **Why a second bucket rather than the same counter.** Sharing one `calls` column would let the
-- two features starve each other: twenty-five Recommendations refreshes would leave no profile
-- generation for the rest of the day, and the 429 the user then reads names "fresh-pick requests",
-- a feature they did not touch. Worse, the two have genuinely different natural rates — a profile
-- is regenerated when the library moves, picks are refreshed on a whim — so one number cannot be
-- set correctly for both. The user chose the separate bucket (2026-12-10).
--
-- **The `kind` default is `'candidates'`, and that is a backfill, not a convenience.** Every row
-- already in this table was written by `taste-candidates`, so the default labels the existing data
-- correctly and no separate `update` is needed. The column is `not null` for the same reason the
-- primary key can include it.
alter table public.model_call_quota
  add column if not exists kind text not null default 'candidates';

-- The primary key widens from (user_id, day) to (user_id, day, kind) — which is what actually
-- separates the two counters, since `model_call_consume`'s whole mechanism is an
-- `on conflict (...) do update ... where calls < limit`. The conflict target has to name the kind
-- or both features keep colliding on one row however many columns the table has.
alter table public.model_call_quota drop constraint model_call_quota_pkey;
alter table public.model_call_quota add primary key (user_id, day, kind);

-- A check rather than an enum: the set is small and adding a member to an enum inside a
-- transaction is awkward, while a check is one `alter`. Named so a violation says what it was.
alter table public.model_call_quota
  add constraint model_call_quota_kind_known check (kind in ('candidates', 'profile'));

-- Increments today's count for one feature and reports whether the call is allowed, in one
-- statement.
--
-- The atomicity is unchanged and is still the whole point: read-then-write from an Edge Function
-- would let a phone and a browser tab both read "24 of 25" and both proceed. The `where` on the
-- conflict branch is what makes it a ceiling rather than a counter — over the limit the update
-- matches no row, RETURNING yields nothing, and v_calls stays null. The insert branch has no such
-- guard, so the first call of a day is always allowed, hence the explicit `p_limit <= 0` check,
-- without which a ceiling of zero would still permit one call a day.
--
-- `p_kind` is validated here as well as by the table constraint, and deliberately: a typo'd kind
-- would otherwise open a *third*, uncapped bucket for whoever passed it. The function is
-- `service_role`-only so no client can reach it, but the cost of being wrong is an uncapped key and
-- the cost of the check is one comparison.
create or replace function public.model_call_consume(p_user_id uuid, p_kind text, p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_calls integer;
begin
  if p_limit <= 0 then
    return false;
  end if;

  if p_kind is null or p_kind not in ('candidates', 'profile') then
    return false;
  end if;

  insert into public.model_call_quota as q (user_id, day, kind, calls)
  values (p_user_id, (now() at time zone 'utc')::date, p_kind, 1)
  on conflict (user_id, day, kind) do update
    set calls = q.calls + 1
    where q.calls < p_limit
  returning q.calls into v_calls;

  return v_calls is not null;
end;
$$;

-- security definer, so the grant is the access control: only the Edge Function's role may spend a
-- call. Without the revoke, `public` keeps the default execute grant and any client could burn
-- another account's quota by passing its id. Re-issued for the new signature — the grants on the
-- two-argument function below do not cover this one, which is a *different* function to Postgres.
revoke all on function public.model_call_consume(uuid, text, integer) from public;
revoke all on function public.model_call_consume(uuid, text, integer) from anon;
revoke all on function public.model_call_consume(uuid, text, integer) from authenticated;
grant execute on function public.model_call_consume(uuid, text, integer) to service_role;

-- **The two-argument form is kept as a shim, and only so that the deploy order cannot matter.**
--
-- `taste-candidates` is already deployed and calling `model_call_consume(p_user_id, p_limit)`. A
-- migration is pushed and an Edge Function is deployed as two separate manual steps here, so
-- between them one of the two is stale whichever order they happen in. Dropping the old signature
-- would mean that for as long as the migration led the deploy, every "fresh picks" request got a
-- 500 from a missing function — which the client degrades to the deterministic list plus a notice,
-- so it is quiet rather than loud, and quiet is how it survives for weeks unnoticed.
--
-- It delegates rather than duplicating, so there is one ceiling mechanism and not two that can
-- drift. PostgREST resolves an overload by the argument *names* it is given, so a body of
-- `{p_user_id, p_limit}` reaches this and `{p_user_id, p_kind, p_limit}` reaches the one above —
-- unambiguously, with no `explain`-style guessing.
--
-- **This is a deliberate piece of debt: drop it once both functions are deployed** and nothing
-- calls the two-argument form. It is listed in `build_plan.md` as owed rather than left to be
-- rediscovered.
create or replace function public.model_call_consume(p_user_id uuid, p_limit integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  return public.model_call_consume(p_user_id, 'candidates', p_limit);
end;
$$;

revoke all on function public.model_call_consume(uuid, integer) from public;
revoke all on function public.model_call_consume(uuid, integer) from anon;
revoke all on function public.model_call_consume(uuid, integer) from authenticated;
grant execute on function public.model_call_consume(uuid, integer) to service_role;
