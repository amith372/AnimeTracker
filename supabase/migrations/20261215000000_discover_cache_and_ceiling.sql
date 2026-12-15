-- build_plan.md plan 85 steps 2 and 3 (prd/85-the-proxies-anyone-can-call.md, q1 (c)) — the
-- Discover proxy stops being an unbounded path to MyAnimeList.
--
-- **The defect.** `mal-discover` is public by design: it never calls `getRequestUserId`, its own
-- header says these proxies "must not start requiring a session", and it rests on `verify_jwt`
-- alone — which the anon key satisfies, since that key is a signed JWT shipped in every web
-- bundle. It also caches nothing server-side. So one caller holding a public key can drive one
-- MyAnimeList request per call, in a loop, on our Client ID, and nothing in this repo counts them.
--
-- **What is mandated here and what is ours.** CLAUDE.md guardrail #3 is explicit: the MAL
-- agreement carries **no numeric rate limit anywhere**, and §6's duty is not to "place any
-- unreasonable burden on our servers", with no threshold in it. The caching, the `fields` param
-- and the loop discipline are **self-imposed, as how we discharge §6**. Nothing in this file is
-- argued from a number the agreement does not contain, and nothing here may be cited as one.
--
-- Two mechanisms, because the two halves of the surface fail differently:
--
--   season / ranking   a small key space *as the app asks for it*  -> a server-side cache
--   search             a caller-supplied query, unbounded by nature -> nothing to cache
--
-- ⚠️ **AND THE CACHE ALONE DOES NOT BOUND A HOSTILE CALLER, WHICH IS WHY THE CEILING COVERS ALL
-- THREE BRANCHES AND NOT JUST `search`.** "season and ranking are a tiny, enumerable key space" is
-- true of what the app sends and false of what the function admits: `_shared/discoverRequest.ts`
-- takes any `offset` in 0..9,999,999 and any `year` in 1000..9999, so a sprayed offset is a fresh
-- key, a guaranteed cache miss and one more MAL request, every time. A cache bounds *repetition*;
-- only a counter bounds *variety*. Measured 2026-12-15, against the sign-off's own premise.

-- ── The cache key space ────────────────────────────────────────────────────────────────────────
-- A fifth key space, `discover:`, server-authored and distinct from the client's `browse:`.
--
-- **Why not share `browse:`.** The two hold different values: `browse:` holds the *nodes array*
-- with MAL's envelope stripped (src/repositories/apiCache.ts), while this holds the response
-- `mal-discover` actually returns, envelope and all. One key space holding two shapes is the
-- silent-for-a-full-TTL failure CLAUDE.md's Conventions describe, with no version bump available
-- to separate them because neither side is wrong.
--
-- **`search` still cannot be spelled**, exactly as 20261023000000 arranged for `browse:` and for
-- the same reason: a cached search would be wrong rather than cheap. The database says so as well
-- as the handler, so the two cannot drift.
--
-- Every existing branch is re-issued verbatim: `add constraint` drops the previous definition
-- first, so the newest file must carry the whole union or the branches it omits start failing
-- silently (20261023000000's own lesson, which that file learned from plan 26a).
alter table public.api_cache drop constraint if exists api_cache_key_shape;
alter table public.api_cache add constraint api_cache_key_shape
  check (key ~ '^(detail|recs):v[0-9]+:[0-9]+$'
      or key ~ '^resolve:v[0-9]+:[a-z0-9 ]{1,200}$'
      or key ~ '^browse:v[0-9]+:(ranking:[a-z0-9_]{1,40}|season:[0-9]{4}:[a-z]{1,10}):[0-9]{1,7}$'
      or key ~ '^discover:v[0-9]+:(ranking:[a-z0-9_]{1,40}|season:[0-9]{4}:[a-z]{1,10}):[0-9]{1,7}$');

-- ✅ **No RLS change is needed, and that is 20261126000000's per-key-space design paying off
-- rather than an omission.** Its two client policies admit the browse and resolve prefixes alone,
-- so a `discover:` row is already unwritable by `authenticated` — the fail-safe direction, and the same
-- property guardrail #2 relies on for a new column. `service_role` bypasses RLS, so the Edge
-- Function writes it. Anything that widens those policies must read this paragraph and that file's
-- RESIDUAL note first: `discover:` holds a MAL response verbatim and belongs with `detail:`/`recs:`
-- on the service-role side of that line, never with `browse:`/`resolve:`.

-- ── The ceiling ────────────────────────────────────────────────────────────────────────────────
-- **Why a second table rather than `model_call_quota`.** That table is keyed
-- `(user_id uuid references auth.users(id), day, kind)`, and the whole difficulty here is that
-- **this function has no user**: it is reachable with the anon key alone, which carries no `sub`.
-- A foreign key to `auth.users` cannot express "every caller presenting no session, together", so
-- the bucket is text and the counter is its own table. The mechanism is otherwise
-- 20261011020000's, deliberately — one atomic consume, not two that can drift.
create table if not exists public.discover_call_quota (
  -- `user:<uuid>` for a caller presenting a real session (email, MAL or guest alike — SPECS.md §1
  -- makes a guest a real auth.uid(), and parity is the point), `anon` for everyone else, together.
  -- Text rather than a uuid+null pair so the primary key is total: a null in a key column would
  -- make every anon caller their own row, which is the one thing the shared bucket must not be.
  bucket text not null,
  -- UTC, not the caller's local day — 20261011020000's reasoning, unchanged: a reset moment that
  -- moves with travel is harder to reason about than one that is simply "06:00 for me, always".
  day date not null,
  calls integer not null default 0,
  -- **No `references auth.users` and therefore no `on delete cascade`** — `bucket` is not always a
  -- user id, so the column cannot carry the constraint. Rows are otherwise left to accumulate
  -- exactly as model_call_quota's are (~40 bytes each).
  --
  -- **So the account sweep has to reach them explicitly, and it does.**
  -- supabase/functions/delete-account deletes `bucket = user:<uuid>` after its OWNED_TABLES loop,
  -- because that loop is an `.eq('user_id', …)` this table cannot answer. The rule being followed
  -- is that function's own, stated above model_call_quota: "a row keyed to a deleted account's id
  -- is something left behind whatever it contains". The `anon` row survives every deletion and is
  -- meant to — it belongs to no account.
  primary key (bucket, day)
);

alter table public.discover_call_quota enable row level security;

-- Deliberately no policy, which under RLS means deny-all to every client role — the shape
-- `model_call_quota`, `mal_oauth_sessions` and `mal_session_handoffs` use, and NOT the shape
-- `mal_accounts` uses (that one has an owner-select policy and a three-column grant; what
-- withholds its tokens is the column grant — CLAUDE.md guardrail #2, and the correction
-- 20261011020000:27 carries). A client that could update this row could lift its own ceiling,
-- which is the one thing this table exists to prevent.
grant select, insert, update, delete on public.discover_call_quota to service_role;

-- Increments today's count for one bucket and reports whether the call is allowed, in one
-- statement.
--
-- The atomicity is the whole point and is 20261011020000's argument verbatim: read-then-write from
-- the Edge Function would let two callers both read "999 of 1000" and both proceed. Here it is
-- sharper than it is for the model quota, because the `anon` bucket is contended by every caller
-- at once rather than by one person's two devices.
--
-- The `where` on the conflict branch is what makes it a ceiling rather than a counter: over the
-- limit the update matches no row, RETURNING yields nothing, and v_calls stays null. The insert
-- branch has no such guard, so the first call of a day is always allowed — hence the explicit
-- `p_limit <= 0` check, without which a ceiling of zero would still permit one call a day.
--
-- `p_bucket` is validated for shape as well, and deliberately: a caller cannot reach this function
-- (it is service_role-only), but a bug in the handler that passed an empty or absurd bucket would
-- otherwise open an unbounded extra bucket silently, which is the failure this whole file exists
-- to remove. The cost of the check is two comparisons.
create or replace function public.discover_call_consume(p_bucket text, p_limit integer)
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

  if p_bucket is null or char_length(p_bucket) = 0 or char_length(p_bucket) > 64 then
    return false;
  end if;

  insert into public.discover_call_quota as q (bucket, day, calls)
  values (p_bucket, (now() at time zone 'utc')::date, 1)
  on conflict (bucket, day) do update
    set calls = q.calls + 1
    where q.calls < p_limit
  returning q.calls into v_calls;

  return v_calls is not null;
end;
$$;

-- security definer, so the grant is the access control: only the Edge Function's role may spend a
-- call. Without the revoke, `public` keeps the default execute grant and any client could burn the
-- shared `anon` bucket — or another account's — by passing its bucket string.
revoke all on function public.discover_call_consume(text, integer) from public;
revoke all on function public.discover_call_consume(text, integer) from anon;
revoke all on function public.discover_call_consume(text, integer) from authenticated;
grant execute on function public.discover_call_consume(text, integer) to service_role;

-- The check that proves this landed, in the SQL editor as a signed-in (not service_role) session:
--   insert into public.api_cache (key, json) values ('discover:v1:ranking:all:0', '{}'::jsonb);
--     -> must be REFUSED: "new row violates row-level security policy"
--   select * from public.discover_call_quota;
--     -> must be REFUSED: permission denied
-- And after one Discover visit, as service_role:
--   select key from api_cache where key like 'discover:%' order by key;  -> three rows
