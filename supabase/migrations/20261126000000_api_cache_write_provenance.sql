-- build_plan.md plan 61 step 1 (prd/47-the-cache-anyone-can-write.md) — the shared cache stops
-- accepting MAL-response rows from clients.
--
-- **The defect.** 20260812000000_direct_postgres.sql grants `authenticated` both `insert` and
-- `update` on `api_cache` with `with check (true)` / `using (true)`. That table is shared by every
-- account and `anon`-readable by design, sign-up is open, anonymous sign-in is enabled, and the
-- anon key is in the web bundle by design — so **any account, including a guest who needs no email
-- address, can replace any row's `json`.** What is *not* available is key-spraying (the key shape is
-- constrained three times over), bloat (the payload is capped at 200,000 bytes) or TTL-pinning
-- (`fetched_at` is trigger-stamped). The exposure is content, and only content.
--
-- **Why a check constraint is not the fix, since that is the obvious instinct.** No Postgres-side
-- mechanism can validate *provenance*: a constraint sees one row's `key` and `json` and cannot tell
-- a response MyAnimeList served from one a client invented. The strongest Postgres-only guard is a
-- payload-to-key binding (for `detail:v5:<id>`, require `json->>'id'` to match the key's id), and it
-- stops only the mismatched case — a fabricated row with the right id and a wrong title, wrong
-- genres, wrong art and wrong `related_anime` satisfies it completely. So the fix is provenance: the
-- write must be authored by something holding the MAL credential, which is an Edge Function change
-- (plan 61 steps 2–4) and this policy change. prd/47 finding 2.
--
-- **Why the policy is per-key-space rather than all-or-nothing, which nothing in this repo had
-- noticed:** an RLS `with check` is an expression over the row, so it can say *which keys* a client
-- may write. Two of the four key spaces cannot be server-authored:
--
--   detail:v5:<id>            the raw AnimeDetailDto, verbatim from MAL        -> service_role only
--   recs:v1:<id>              the raw AnimeRecommendationsDto, verbatim        -> service_role only
--   browse:v1:<subject>:<n>   MAL's nodes array, envelope stripped             -> clients keep it
--   resolve:v2:<normalized>   a ResolvedTitle — **client-derived**             -> clients keep it
--
-- `resolve:` is settled by src/repositories/apiCache.ts's own docstring: "the matching decision is
-- domain logic and belongs in src/domain, not in a cache". Moving that write server-side would move
-- the matching into an Edge Function, against CLAUDE.md's "Edge Functions are MAL proxies, never a
-- second home for domain logic" — a convention decision already taken, not a new one. `browse:` is
-- movable in principle (`toNodes` is a mechanical envelope strip) and is deliberately left alone:
-- plan 61 q1 scoped this to the two key spaces that hold a MAL response verbatim, which are also
-- the two whose poisoning reaches *stored* state rather than one screen — `detail:` carries
-- `related_anime`, which groupIntoSeries reads at import and at monthly sync, and the series rows it
-- derives outlive the cache row by any amount of time.
--
-- **THE RESIDUAL, recorded here and nowhere else.** After this migration a client can still write
-- `browse:` and `resolve:` rows for everyone, and a poisoned `browse:` row shows wrong tiles in
-- Discover while a poisoned `resolve:` row mismaps one title. That is accepted, bounded and
-- deliberate; it is not filed in prd/15, which is a §3(c) document whose single mention of
-- `api_cache` exists to *exclude* it (anime information is not personal information of a MAL user,
-- and CLAUDE.md guardrail #6 says so in terms). This is a write-integrity risk on a catalogue
-- mirror, not a privacy exposure, and the one place it belongs is the file that holds the grant.
-- **A future session widening these policies edits this file's successor and reads this paragraph
-- first.** prd/47's sign-off, finding 1.
--
-- **The grants are deliberately unchanged.** `authenticated` keeps `insert`/`update` because
-- `browse:`/`resolve:` still need them; RLS is what scopes the write, not the grant. `service_role`
-- already holds everything and bypasses RLS entirely, which is why mal-import needs no change at
-- all — it is the precedent this plan generalises rather than a casualty of it.
--
-- **Ordering, and it matters more than it looks.** Nothing warms `detail:`/`recs:` between this
-- migration being applied and plan 61 step 4 deploying the server-side write-back. The client's
-- write-back is `void supabase.from('api_cache').upsert(...)` with the promise discarded
-- (deliberately, so an unwarmed cache never breaks a screen), so a refused write is **silent**: the
-- symptom is Recommendations and Discover going slow again, not an error. Apply this with step 4's
-- deploy if that window matters.
drop policy if exists "api_cache_write_auth" on public.api_cache;
drop policy if exists "api_cache_upd_auth" on public.api_cache;

create policy "api_cache_write_client_keys" on public.api_cache
  for insert
  to authenticated
  with check (key ~ '^(browse|resolve):');

-- `using` as well as `with check`, and both are needed: `with check` alone would let a client take
-- an existing `detail:` row and rewrite it *as* a `browse:` key, which is the same poisoning by a
-- longer route. `using` decides which rows may be targeted at all.
create policy "api_cache_upd_client_keys" on public.api_cache
  for update
  to authenticated
  using (key ~ '^(browse|resolve):')
  with check (key ~ '^(browse|resolve):');

-- The check that proves this landed, and it needs BOTH halves (plan 61 q8) — in the SQL editor, as
-- a signed-in (not service_role) session:
--   insert into public.api_cache (key, json) values ('detail:v5:1', '{}'::jsonb);
--     -> must be REFUSED: "new row violates row-level security policy"
--   insert into public.api_cache (key, json) values ('browse:v1:ranking:all:0', '[]'::jsonb);
--     -> must SUCCEED
-- An "expect a refusal" on its own would pass for the wrong reason if the whole table had become
-- unwritable, which is why the pair is the check rather than the first line of it.
