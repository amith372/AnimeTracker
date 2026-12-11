-- Plan 80 step 1 (prd/80, signed 2026-12-11): the staging table and the binding-hash columns that
-- let a MAL link be bound to the client that started it.
--
-- WHAT THIS DEFENDS AGAINST. `mal-oauth-start` stored `user_id` with the `state`, and
-- `mal-oauth-callback` wrote `mal_accounts` for that `user_id` on behalf of **whoever completed
-- MAL's consent screen**. So an attacker could start "link MAL" on their own account, send the
-- authorize URL to someone else, and have that person's MAL tokens land on the attacker's row —
-- after which `mal-import` reads the victim's list and `mal-push` writes to it. Nothing in the old
-- flow proved that the browser finishing the dance was the browser that began it.
--
-- THE FIX IS A SECOND CREDENTIAL, HELD BY THE CLIENT AND NOT BY US. `mal-oauth-start` mints 32
-- random bytes, stores only their SHA-256 here, and returns the secret in its response **body**.
-- Finalize requires the matching secret *and* a session whose `auth.uid()` equals the pending row's
-- `user_id`. See prd/80 §"Why this actually stops the attack".
--
-- ⚠️ WHAT THIS DOES **NOT** FIX, accepted knowingly as prd/80 q1(c): the attacker legitimately
-- holds the secret for their *own* flow, so a victim who has **never linked MAL here** can still
-- have their tokens captured onto the attacker's account. q1(a) — finalize refusing when the MAL
-- identity already belongs to a different account — closes only the already-linked case. The real
-- fix (confirming the MAL identity in the UI) costs the guardrail-#6 reversal of putting a MAL
-- identity field back on screen, which a single-developer app does not need to pay. **Do not read
-- this migration as closing the hole; read it as closing the third-party variant and narrowing the
-- first.**
--
-- WHY A SEPARATE TABLE RATHER THAN A `confirmed` FLAG ON `mal_accounts`. `mal_accounts` is read by
-- things that know nothing about this flow — the `mal_link_status` view,
-- `mal_refresh_token_if_needed`, and every function that calls `getValidMalAccessToken`. A flag
-- would need a filter in each, and forgetting one means an unconfirmed (possibly stolen) link
-- works. A separate table fails the other way: a reader that does not know about
-- `mal_pending_links` **cannot read a pending token at all**, because it is not in the table it
-- reads. The fail-safe direction is the one where new state is invisible to old code.
--
-- ⚠️ `user_id` IS `not null` HERE, AND THAT IS A CORRECTION TO THE PRD'S OWN DDL. prd/80 §
-- "`mal_pending_links`" wrote it nullable, commented "null for the sign-in variant" — but q2 was
-- signed as **sign-in keeps the handoff shape and gets no pending table at all**, so the sign-in
-- variant never writes this table and there is no null case to carry. Making it `not null` is not
-- a tidy-up: a null `user_id` is exactly the defect plan 62 had to fix on `mal_oauth_sessions`,
-- where such a row cascades from nothing, matches no `.eq('user_id', …)`, and is therefore
-- unreachable by `delete-account`'s sweep forever. `not null` means every row here is reachable by
-- both the cascade and the sweep, so this table needs no `NULLABLE_USER_ID` entry in
-- `__tests__/accountOwnedTables.test.ts` and cannot re-create that defect.
--
-- GUARDRAIL #2 IS NOT ENGAGED BY THIS FILE, stated because the table holds MAL tokens and the
-- reflex is to reach for a column grant. That guardrail's column-grant mechanism exists because
-- `mal_accounts` must stay partly readable for `mal_link_status`. **This table needs nothing
-- readable by any client role, so the absence of a policy IS the mechanism** — the shape
-- `mal_oauth_sessions`, `mal_session_handoffs` and `model_call_quota` already use. Do not add a
-- table-level `grant select` here to debug something. **And this migration issues no grant and no
-- revoke on `public.mal_accounts`**, which is the statement guardrail #2 forbids.
--
-- §3(c) / GUARDRAIL #6: this adds no new *category* of MAL user data. The MAL tokens are already
-- an inventoried, disclosed category (prd/15), and these rows are the same tokens in transit for at
-- most ten minutes before they move to `mal_accounts`. It does add a second table that holds them,
-- so prd/15's inventory should name it — tracked as a follow-up, not done silently here.

create table if not exists public.mal_pending_links (
  code text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  mal_user_id bigint not null,
  access_token text not null,
  refresh_token text not null,
  access_token_expires_at timestamptz not null,
  -- SHA-256 of the binding secret, hex. Never the secret itself: a Postgres read — by us, in a
  -- backup, or by anyone who ever gets a look at this table — must not yield something usable.
  binding_hash text not null,
  used boolean not null default false,
  -- 10 minutes, not the 2 of mal_session_handoffs. The window is "MAL redirected, now the client
  -- has to come back to us", and a cold native app resuming from a browser hand-off can take a
  -- while. Nothing reads an expired row: the finalize claim checks expires_at in the same statement.
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  created_at timestamptz not null default now()
);

alter table public.mal_pending_links enable row level security;
-- Deny-all to every client role. No policy and no grant: mal-oauth-callback and mal-oauth-finalize
-- run as service_role, which bypasses RLS. Nothing here is ever read directly by a client.
revoke all on public.mal_pending_links from authenticated, anon;
-- RLS bypass and table grants are SEPARATE mechanisms — service_role still needs a base grant or
-- every statement fails with "permission denied for table". 20260807000003_service_role_grants.sql
-- exists because that was learned live, on this exact pair of tables.
grant select, insert, update, delete on public.mal_pending_links to service_role;

-- The binding hash on the two existing transients.
--
-- NULLABLE, DELIBERATELY, and this is the one thing in this file that a reviewer should push back
-- on if they disagree. A row written by the *old* mal-oauth-start is in flight across the deploy
-- and has no hash; `not null` would reject the column add outright on a non-empty table without a
-- default, and a default would be a hash of nothing that some future reader could mistake for a
-- real one. The enforcement therefore lives in the functions — finalize and mal-session-exchange
-- both require a hash to be present and to match — not in the column. prd/80 q4 accepts the
-- resulting brief broken-link window instead of teaching the callback two shapes for one release.
alter table public.mal_oauth_sessions add column if not exists binding_hash text;
alter table public.mal_session_handoffs add column if not exists binding_hash text;

-- Extend the existing prune job rather than adding a second one. `cron.schedule` keys on the job
-- name and *updates* in place, which is why 20261127000000 deliberately has no `cron.unschedule`
-- guard and why re-issuing the whole call here is the correct way to add a third delete. One name
-- in cron.job, one thing to unschedule, three tables that are the same concern on the same cadence.
create extension if not exists pg_cron with schema extensions;
select cron.schedule(
  'prune-oauth-transients',
  '0 4 * * *', -- 04:00 UTC daily, alongside prune-api-cache
  $$delete from public.mal_oauth_sessions where expires_at < now() - interval '1 day';
    delete from public.mal_session_handoffs where expires_at < now() - interval '1 day';
    delete from public.mal_pending_links where expires_at < now() - interval '1 day'$$
);
