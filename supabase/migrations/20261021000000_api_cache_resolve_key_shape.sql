-- build_plan.md plan 26a — the one finding of the 2026-10-20 correctness review that needs a
-- migration rather than a fix. The nineteenth migration.
--
-- `api_cache_key_shape` (20260812000000_direct_postgres.sql:28) allows exactly
-- `^(detail|recs):v[0-9]+:[0-9]+$`. `getTitleResolutionCached` writes
-- `resolve:v1:<normalized title>` (`getTitleResolutionCached` in src/repositories/apiCache.ts; the
-- version segment has since gone to v2), which matches neither the
-- prefix alternation nor the trailing digits — so **every** title-resolution write has been
-- rejected with a 23514 since the day that cache was added, and the table has never held one
-- `resolve:` row.
--
-- Why it stayed invisible, and why that makes the constraint the thing to fix rather than the
-- error handling: `cached()`'s write-back is `void supabase.from('api_cache').upsert(...)` with the
-- promise discarded (:55), and that is deliberate and load-bearing — an `anon` guest cannot write
-- this table at all, so Discover and Recommendations must survive a failed write. A swallowed write
-- is correct here and stays. It simply means a malformed-key bug can never surface on its own.
--
-- Why this is a guardrail #3 defect and not a performance regret: `getTitleResolutionCached`'s own
-- docstring (:245-248) says a *null* resolution is cached deliberately, because re-searching MAL
-- for the same invented show on every refresh "would be exactly the tight loop guardrail #3
-- forbids". With the constraint rejecting the write, that re-search happens on every single "For
-- you" refresh, for every title the model suggests, fabricated ones included. The compliance
-- argument and this line are the same thing. RESOLVE_TTL_MS is a year (:231) because a
-- title-to-id mapping is effectively permanent, so the rows designed to pay off most are precisely
-- the ones that never persisted.
--
-- **The new branch is charset-plus-cap, not the tighter word-sequence form.** `normalizeTitle`
-- (src/domain/candidateGenerator.ts:114) does NFD, strips combining accents, lowercases, maps every
-- run of anything else to a single space and trims — so its output charset is exactly `[a-z0-9 ]`,
-- and `^resolve:v[0-9]+:[a-z0-9]+( [a-z0-9]+)*$` would hold today. It is deliberately not used:
-- the lesson of this bug is that an over-tight key shape fails *invisibly*, and it still will
-- after this migration, because the fire-and-forget write is staying. The anti-spraying intent —
-- no arbitrary keys from a compromised client — survives a charset and a length cap intact.
--
-- No empty-tail branch ({1,200}, not {0,200}): `resolveOne` returns before touching the cache when
-- a title normalizes to nothing (src/repositories/GeneratedCandidateRepository.ts:72-73). That is a
-- guard at one call site rather than a property of the key space, which is why the cap's lower
-- bound records it here too.
alter table public.api_cache drop constraint if exists api_cache_key_shape;
alter table public.api_cache add constraint api_cache_key_shape
  check (key ~ '^(detail|recs):v[0-9]+:[0-9]+$'
      or key ~ '^resolve:v[0-9]+:[a-z0-9 ]{1,200}$');

-- The check that proves this landed: refresh "For you" once, then
--   select count(*) from api_cache where key like 'resolve:%';
-- Invariably zero before this migration; non-zero after.
