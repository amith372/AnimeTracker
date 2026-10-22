-- build_plan.md plan 19 step 1 — admit the Discover browse-list key space into `api_cache`.
-- The twentieth migration, and it must be pushed WITH 20261021000000 (plan 26a's), which is also
-- still unpushed: both rewrite the same constraint, and this file's definition is the union of
-- both, so pushing them in order leaves exactly the three branches below.
--
-- Plan 19 step 1 routes `fetchBrowseNodes`' two static branches through `apiCache.cached()`, which
-- writes `browse:v1:ranking:all:0` / `browse:v1:season:2026:fall:25`. `api_cache_key_shape` as
-- plan 26a leaves it allows only `detail|recs` and `resolve`, so without this file **every browse
-- write would be rejected with a 23514 and the cache would never hold one row** — the identical
-- failure plan 26a existed to repair, for the identical reason: `cached()`'s write-back is
-- `void supabase.from('api_cache').upsert(...)` with the promise discarded, deliberately and
-- load-bearingly, because an `anon` guest cannot write this table and Discover must keep working
-- with an unwarmed cache. A swallowed write is correct and stays; it also means a malformed-key
-- bug can never surface on its own, which is why the shape is now asserted by a test
-- (__tests__/apiCacheKeyShape.test.ts) rather than discovered twice.
--
-- **This branch is structural where plan 26a's is charset-plus-cap, and that is not a reversal of
-- its lesson.** The looseness there was warranted by what the key carries: a normalized *title*,
-- derived from text a model produced, where an over-tight pattern fails invisibly on the first
-- unanticipated input. Every component here is our own and closed: `rankingType` comes from MAL's
-- fixed ranking-type enum, `season` from `currentSeason()`'s four literals
-- (src/domain/seasonTiming.ts:20-23), the year is four digits and the offset is a page cursor we
-- compute. Nothing user-typed reaches it.
--
-- And the structure buys something a charset could not: **`search` cannot be spelled**, so "a
-- search response is never cached" is enforced by the database and not only by the type that makes
-- it unaskable. Search is per-submission and user-specific; a hit there would be wrong rather than
-- cheap, and this is the cheapest possible place to say so permanently.
--
-- No node limit in the key, on purpose — `limitNodes` trims after the fetch, so the home row and
-- the "View all" grid share one row. Nothing about that is visible in the pattern, which is the
-- point: there is no segment for it to occupy.
alter table public.api_cache drop constraint if exists api_cache_key_shape;
alter table public.api_cache add constraint api_cache_key_shape
  check (key ~ '^(detail|recs):v[0-9]+:[0-9]+$'
      or key ~ '^resolve:v[0-9]+:[a-z0-9 ]{1,200}$'
      or key ~ '^browse:v[0-9]+:(ranking:[a-z0-9_]{1,40}|season:[0-9]{4}:[a-z]{1,10}):[0-9]{1,7}$');

-- The check that proves this landed: open Discover once, then
--   select key from api_cache where key like 'browse:%' order by key;
-- Invariably empty before this migration; three rows after one visit — two seasons and the
-- ranking, each at offset 0.
