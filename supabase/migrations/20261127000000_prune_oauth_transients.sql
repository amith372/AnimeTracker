-- Plan 62 step 2 (prd/48, q4(a)): a scheduled prune for the two OAuth transient tables.
--
-- WHY THIS EXISTS. `mal_oauth_sessions` and `mal_session_handoffs` were never pruned anywhere.
-- Two `cron.schedule` calls already existed when this was written — the monthly sync
-- (20260808000000) and the `api_cache` prune (20260812000000) — and neither touched these. Both
-- the OAuth start/callback functions and `mal-session-exchange` mark a spent row `used = true` and
-- leave it. So the repo plainly knew the prune idiom; it was applied to the cache and not to these.
--
-- 20260807000002's comment calls them "Short-lived rows". That is true of the **validity window**
-- (10 minutes and 2 minutes respectively, enforced by `expires_at`) and false of the **lifetime**,
-- which was unbounded. **That sentence is corrected in `20260807000002` itself, not restated here**
-- (q8(a)) — comment only, never the DDL of an applied migration, the same rule 20260812000000:19-27
-- applies to itself. A `comment on table` in this file was considered and dropped: it would be new
-- DDL where an edited comment was what was signed off, and it would put the explanation somewhere
-- a reader of the table's own definition would not find it.
--
-- THE HALF THAT ONLY THIS CAN FIX, and it is the reason the plan has two halves rather than one.
-- `delete-account`'s sweep matches `.eq('user_id', userId)`. `mal_oauth_sessions.user_id` is
-- **nullable by design** (20260807000002:46-48: the "sign in with MAL" variant has no Supabase
-- session yet when the flow starts), so those rows cascade from nothing *and* match no sweep.
-- Every "Continue with MyAnimeList" ever started has left one behind. Plan 62 step 1 added the
-- table to `OWNED_TABLES` — which makes the function's report honest for the *link* variant and
-- cannot reach the sign-in variant at all. Only age can, which is what this job uses.
--
-- WHAT THESE ROWS HOLD, stated because the opposite claim would be easy to make and wrong:
-- `state`, a **spent** `code_verifier`, `platform`, `return_origin`, `used` and three timestamps.
-- No identity, no MAL id, no email, no token. This is hygiene and an honest deletion report, not
-- secret retention, and **not a CLAUDE.md guardrail #6 category** — do not re-sell it as one.
--
-- ONE JOB, NOT TWO. 20260812000000:99-103 is the idiom, and its `$$ … $$` body takes both deletes
-- separated by a semicolon. One name in `cron.job`, one thing to unschedule, and the two tables
-- are the same concern on the same cadence.
--
-- `expires_at + 1 day` rather than `expires_at`: the windows are minutes, so a day is already
-- enormous slack, and it keeps a row readable for as long as anyone could plausibly be debugging
-- the flow that produced it. Nothing reads an expired row — both functions check `expires_at` —
-- so the grace period costs correctness nothing.
--
-- NOT IN SCOPE, and each was considered: making `mal_oauth_sessions.user_id` `not null` (it is
-- null for a structural reason and that would break the sign-in variant), and deleting a handoff
-- row at exchange time instead of marking it `used` (the better long-term shape, but it touches a
-- credential path and is its own sign-off — prd/48 q5, answered "no").

-- pg_cron is created by 20260808000000 and again by 20260812000000; `if not exists` is what keeps
-- each of those runnable standalone, and this follows the same form for the same reason.
create extension if not exists pg_cron with schema extensions;

-- No `cron.unschedule` first, deliberately: `cron.schedule` keys on the job name and *updates* an
-- existing job rather than adding a second one, which is why neither 20260808000000 nor
-- 20260812000000 guards its own call. A guard here would be a statement shape this repo has never
-- run, and the person who would have to debug it has no SQL editor — the idiom is the safer choice.
select cron.schedule(
  'prune-oauth-transients',
  '0 4 * * *', -- 04:00 UTC daily, alongside prune-api-cache
  $$delete from public.mal_oauth_sessions where expires_at < now() - interval '1 day';
    delete from public.mal_session_handoffs where expires_at < now() - interval '1 day'$$
);
