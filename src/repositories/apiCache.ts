// Shared Postgres-backed cache for MAL responses — CLAUDE.md guardrail #3 ("cache results … never
// hammer endpoints in tight loops"). Direct-Postgres cutover note: this table is SHARED across
// every account (and readable by guests), not per-device like the old SQLite version, because
// anime detail/recommendations data is user-independent — one user's fetch warms it for everyone,
// including guests browsing Discover with no account of their own. See
// supabase/migrations/20260812000000_direct_postgres.sql for the table, RLS, and prune cron.
//
// Per-anime lookups are the expensive part of this app: Discover fetches one detail per browse
// result, Recommendations one per candidate *plus* one recommendations call per watched series,
// Import one per list entry — and those sets overlap heavily, both within a run and across visits,
// and now across *users* too. The underlying data (genres, relations, cover, "people who liked this
// also liked…") changes on the order of months, so a long TTL is safe.
//
// Single-key and bulk reads live side by side here: `cached()` for a genuine one-off lookup, and
// `cachedMany()` for a stage that knows every key it wants up front. On a warm cache the bulk form
// is the difference between one round trip and hundreds — see its comment.
import { supabase } from '@/account/supabaseClient';
import { mapWithConcurrency } from '@/api/concurrency';
import {
  getAnimeDetail,
  getAnimeRecommendations,
  type AnimeBrowseNodeDto,
  type AnimeDetailDto,
  type AnimeRecommendationsDto,
} from '@/api/malDataApi';
import { chunk, partitionCacheRows, type CacheRow } from './cachePartition';

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

/**
 * Generic cache-first read. On a hit within the TTL the stored JSON is returned with no network
 * call at all; otherwise `fetcher` runs and the result is written back.
 *
 * The write-back is fire-and-forget with errors swallowed — this is the one line in this file that
 * must not be gotten wrong, and it was wrong from plan 19 until 2026-11-13: see the comment on the
 * `.then()` below for why discarding the builder without it sent nothing at all.
 * Fire-and-forget because a caller with no write access must keep working on an unwarmed cache
 * rather than break. **That caller is the `anon` role — a session-less reader, i.e. the public
 * share page — not a guest *account*:** an anonymous sign-in carries `role=authenticated` with
 * `is_anonymous: true`, which `api_cache_write_auth` admits, so a guest's writes do land. The
 * distinction is worth keeping straight, because reading "a guest cannot write this table" is part
 * of what made an empty table look expected for two plans. `bypass: true` skips the read (not the write) — used by
 * the manual "refresh" action so it fetches fresh data without wiping what everyone else has cached.
 *
 * `ttlMs` overrides the 30-day default for a key space whose data ages differently — see
 * getTitleResolutionCached, where the mapping being cached is effectively permanent.
 *
 * **`serverAuthored` means "an Edge Function owns the write for this key space"** — plan 61 step 5.
 * The read is unchanged and still happens here (that is the whole of prd/47 finding 10: the client
 * keeps the read so a warm lookup stays one select rather than a function invocation); only the
 * write-back is skipped. It is not an optimisation and not cleanup: RLS refuses `detail:`/`recs:`
 * writes to `authenticated` as of 20261126000000, and because the write-back below swallows both
 * outcomes, leaving it in would mean a write that fails on every single call and reports nothing —
 * the 2026-11-13 bug re-created deliberately. **The flag is a property of the key space, not a
 * caller's choice**, which is why it is set inside this file's wrappers and absent from
 * BulkCacheOptions.
 *
 * **`fetcher` is handed the bypass, and that is plan 61 step 3** (prd/47's sign-off, finding 3).
 * `bypass` used to be consumed entirely here, at the cache boundary, and the fetcher was a
 * zero-argument closure — which was exactly right while this table was the only cache in the
 * system. Plan 61 moves the `detail:`/`recs:` write into the Edge Functions, so there is now a
 * *second* cache behind the fetcher, and a caller who asked for fresh data has to be able to say so
 * through both. A fetcher that ignores the argument (every `browse:`/`resolve:` call site) is
 * unaffected, and nothing about this step changes behaviour: it only makes freshness expressible.
 */
async function cached<T>(
  key: string,
  fetcher: (fresh: boolean) => Promise<T>,
  opts?: { bypass?: boolean; ttlMs?: number; serverAuthored?: boolean },
): Promise<T> {
  if (!opts?.bypass) {
    const { data } = await supabase.from('api_cache').select('json, fetched_at').eq('key', key).maybeSingle();
    if (data && Date.now() - Date.parse(data.fetched_at) < (opts?.ttlMs ?? CACHE_TTL_MS)) {
      return data.json as T;
    }
  }

  const fresh = await fetcher(!!opts?.bypass);
  if (opts?.serverAuthored) return fresh;
  // `.then()` is not decoration: a postgrest-js builder is a *lazy thenable* and issues its
  // `fetch` inside `then`, so a bare `void supabase.from(...).upsert(...)` never sends the request
  // at all. That is what it said here from plan 19 until 2026-11-13, which is why no client has
  // ever written a row to this table — every `browse:`/`resolve:` key space shipped and stayed
  // empty, and the only rows in `api_cache` came from the Edge Function half, which awaits.
  // Still fire-and-forget: the promise is not awaited and both outcomes are swallowed, because a
  // caller with no write access (the share page's `anon` reader) must keep working on an unwarmed
  // cache. Found by owed check B; `__tests__/apiCacheWriteIssued.test.ts` is the net.
  void supabase
    .from('api_cache')
    .upsert({ key, json: fresh as object }, { onConflict: 'key' })
    .then(
      () => {},
      () => {},
    );
  return fresh;
}

// How many keys travel in one `.in()` list. A `.in()` list is serialized into the request URL, so a
// few hundred keys would run into a URL-length limit — a failure that arrives as an opaque 4xx
// rather than as anything pointing back here. 200 keys of `detail:v5:12345` shape is roughly 3-4KB,
// comfortably inside any limit, and Recommendations' two largest stages (160 candidates, and a
// closure pass over them) each fit in one or two chunks.
//
// There was a CACHE_WRITE_CHUNK_SIZE beside this, deleted with the bulk write-back by plan 61 step
// 5. The Edge Function half has its own (SELECT_CHUNK, same 200, same reason).
const CACHE_READ_CHUNK_SIZE = 200;

/**
 * Bulk cache-first read: one round trip for every key a stage wants, then a MAL call for only the
 * keys that were absent or past the TTL.
 *
 * This exists because `cached()` makes its own round trip *per key*, and since the Phase 12
 * direct-Postgres cutover every one of those costs a full edge→region→edge leg (~350ms measured).
 * A warm Recommendations run asked for several hundred keys one at a time and spent minutes doing
 * nothing but waiting — all of it on our own Postgres, none of it on MAL. Same rows, same keys,
 * same TTL; only the number of requests changes, which moves guardrail #3 in the right direction.
 *
 * **This form no longer writes anything, as of plan 61 step 5, and that is not a gap.** Both of its
 * key spaces — `detail:` and `recs:` — are now authored by the Edge Function that made the MAL call
 * (supabase/functions/_shared/apiCache.ts), and RLS refuses them to `authenticated`. There is no
 * bulk client-written key space left, so the array upsert that used to sit at the end of this
 * function was deleted rather than left behind a flag: a branch no caller can reach is a branch no
 * test can hold honest. **If a bulk client-written key space ever appears, re-add the write and read
 * `cached()`'s `.then()` comment first** — a postgrest-js builder is a lazy thenable, and a bare
 * `void` on one sends nothing at all, which is how every client write in this file silently did
 * nothing from plan 19 until 2026-11-13.
 *
 * Semantics deliberately match `cached()` key for key:
 *  - `bypass` skips the read; with no write here it does nothing else.
 *  - `fetchOne` failures are best-effort: the key simply doesn't appear in the returned map, which
 *    is what every per-anime caller here already did with its own try/catch.
 *
 * `onResolved` fires once per key — for hits, for fetched misses and for failed misses alike — so a
 * caller's progress counter still reaches its total. Every hit fires before the first fetch is
 * awaited, which is what makes a warm stage's counter jump to its total instead of ticking.
 *
 * `concurrency` is required rather than defaulted: it is the pacing of real MAL requests, and
 * guardrail #3 is better served by each call site stating its own than by inheriting a number.
 */
async function cachedMany<T>(
  keys: string[],
  fetchOne: (key: string, fresh: boolean) => Promise<T>,
  opts: { concurrency: number; bypass?: boolean; ttlMs?: number; onResolved?: (key: string) => void },
): Promise<Map<string, T>> {
  const wanted = Array.from(new Set(keys));
  const resolved = new Map<string, T>();
  let misses = wanted;

  if (!opts.bypass) {
    const rows: CacheRow[] = [];
    // Chunks go out together: these are reads of our own Postgres, a handful of them at most, and
    // paying the ~350ms leg once per chunk sequentially would give back part of what this is for.
    await Promise.all(
      chunk(wanted, CACHE_READ_CHUNK_SIZE).map(async (part) => {
        const { data } = await supabase.from('api_cache').select('key, json, fetched_at').in('key', part);
        if (data) rows.push(...(data as CacheRow[]));
      }),
    );
    const partition = partitionCacheRows<T>(wanted, rows, {
      ttlMs: opts.ttlMs ?? CACHE_TTL_MS,
      now: Date.now(),
    });
    for (const [key, value] of partition.hits) {
      resolved.set(key, value);
      opts.onResolved?.(key);
    }
    misses = partition.misses;
  }

  await mapWithConcurrency(misses, opts.concurrency, async (key) => {
    try {
      resolved.set(key, await fetchOne(key, !!opts.bypass));
    } catch {
      // Best-effort — see the header. The key is absent from the result map and the caller drops it.
    }
    opts.onResolved?.(key);
  });

  // No write-back: see the header. The rows these fetches produce are written by the Edge Function
  // that served them, which is the only writer `detail:`/`recs:` have.
  return resolved;
}

/**
 * Runs `cachedMany` over MAL ids rather than cache keys, so no caller outside this file ever
 * builds a key — the key space and its version segment stay owned here, exactly as they are for
 * the single-id functions. Shared by both key spaces below.
 *
 * Neither takes a `serverAuthored` flag, because `cachedMany` writes nothing at all now: both of
 * these key spaces are server-authored, which is exactly why the flag only exists on `cached()`.
 */
async function cachedManyByMalId<T>(
  ids: number[],
  keyOf: (id: number) => string,
  fetchOne: (id: number, opts: { fresh: boolean }) => Promise<T>,
  opts: BulkCacheOptions,
): Promise<Map<number, T>> {
  const idByKey = new Map(ids.map((id) => [keyOf(id), id]));
  const resolved = await cachedMany<T>(ids.map(keyOf), (key, fresh) => fetchOne(idByKey.get(key)!, { fresh }), {
    concurrency: opts.concurrency,
    bypass: opts.bypass,
    onResolved: opts.onResolved && ((key) => opts.onResolved!(idByKey.get(key)!)),
  });

  const byId = new Map<number, T>();
  for (const [key, value] of resolved) byId.set(idByKey.get(key)!, value);
  return byId;
}

/** What every bulk wrapper takes: the pacing of the MAL calls its misses need, plus the same
 * `bypass` every cached read has, plus a per-id progress tick. */
export interface BulkCacheOptions {
  concurrency: number;
  bypass?: boolean;
  onResolved?: (id: number) => void;
}

// Bump the version segment of a cache key whenever the *shape* of what we request changes — a row
// cached under the old key is still valid JSON, so nothing would refetch it and the new fields
// would silently read as undefined for up to a full TTL. v2 added `alternative_titles` (English
// titles); v3 added `mean` (MAL's rating, shown on Recommendations cards); v4 added `synopsis`
// (the not-yet-tracked-show preview screen's info popup); v5 added `studios`, `source` and
// `num_list_users` (the taste axes beyond genre, and the obscurity signal). Stale rows from an
// older version simply age out and get pruned by the migration's daily cron job.
//
// `num_list_users` has no reader yet — it is step 7's obscurity ceiling and the PRD's success
// criterion 8. It is requested now anyway, because the alternative is bumping the version a second
// time later and throwing away a warm 30-day cache twice for one feature.
const DETAIL_CACHE_VERSION = 'v5';

// Written once and read by both the single and the bulk form, so the two can never drift onto
// different key spaces for the same data.
const detailKey = (id: number) => `detail:${DETAIL_CACHE_VERSION}:${id}`;

/** Cache-first `GET /anime/{id}` — used by Import, Discover and Recommendations. **Reads the cache,
 *  never writes it** (plan 61 step 5): mal-anime-detail writes this key space as `service_role`,
 *  and RLS refuses it here. */
export function getAnimeDetailCached(id: number, opts?: { bypass?: boolean }): Promise<AnimeDetailDto> {
  return cached(detailKey(id), (fresh) => getAnimeDetail(id, { fresh }), { ...opts, serverAuthored: true });
}

/** Cache-first `GET /anime/{id}` for a whole batch of ids in one cache round trip — the bulk form
 * of the call above, and the hot path of both Discover's grouping and Recommendations' candidate
 * stage. An id whose fetch fails is absent from the map rather than throwing.
 *
 * **Reads only** (plan 61 step 5). Each miss it fetches is written back by mal-anime-detail itself,
 * so a run over 160 candidates still warms the cache for everyone — one row per miss, authored by
 * the thing that held the MAL credential. */
export function getAnimeDetailCachedMany(
  ids: number[],
  opts: BulkCacheOptions,
): Promise<Map<number, AnimeDetailDto>> {
  return cachedManyByMalId(ids, detailKey, getAnimeDetail, opts);
}

// Same versioning rule as DETAIL_CACHE_VERSION above — this key was missing one, which would have
// made the next change to the `recommendations` fields silently unrefreshable for a full TTL.
const RECS_CACHE_VERSION = 'v1';

const recsKey = (id: number) => `recs:${RECS_CACHE_VERSION}:${id}`;

/** Cache-first `GET /anime/{id}?fields=recommendations` for every watched series in one cache
 * round trip — the difference between Recommendations taking ~30s and ~5s on a repeat visit.
 *
 * There is no singular form. One existed until 2026-10-23 and had no callers: plan 9 step 2
 * replaced the per-anime loop with this bulk read and left the function it had called behind.
 *
 * **Reads only**, same as the detail bulk form above and for the same reason: mal-recommendations
 * writes `recs:` itself as of plan 61 step 4. */
export function getAnimeRecommendationsCachedMany(
  ids: number[],
  opts: BulkCacheOptions,
): Promise<Map<number, AnimeRecommendationsDto>> {
  return cachedManyByMalId(ids, recsKey, getAnimeRecommendations, opts);
}

// ── Discover's three list calls ─────────────────────────────────────────────────────────────────
// The third key space, added by plan 19 step 1. `fetchBrowseNodes` called the three MAL list
// endpoints with no cache wrapper at all while the per-anime detail calls under it were cached —
// a gap rather than a policy, and the Discover home screen renders three sections, so **every
// mount asked MAL three questions it had answered a minute earlier**. Guardrail #3 ("cache
// results … never hammer endpoints") is the reason this is a fix and not an optimisation.
//
// What is cached is the *nodes array*, not the raw response: that is what `fetchBrowseNodes`
// returns, and `hasMore` is derived from its length against `BROWSE_PAGE_SIZE`, so nothing else of
// the envelope is ever read.
//
// The key deliberately carries **no node limit**. `limitNodes` trims after the fetch, so the home
// row (which asks for ~10) and the "View all" grid (which asks for all 25) read the same row —
// expanding a section a user has already seen costs nothing.
const BROWSE_CACHE_VERSION = 'v1';

// Two TTLs, not one (prd/9-faster-loading.md q1, answered 2026-10-23 as recommended), because the
// two cacheable kinds age at genuinely different rates and a single number would have to serve the
// faster one. `ranking_type=all` is a lifetime ranking over tens of thousands of shows — a week
// does not move it. A seasonal list does move: shows get added, dates firm up, and "Coming next
// season" fills in through the season before it. Six hours is well inside a day, which is the
// fastest the PRD claims those lists change.
//
// **Search is cached at no TTL because it is not cached at all** — it is per-submission and
// user-specific, the one Discover query where a hit would be wrong rather than cheap. That is a
// type-level fact here, not a runtime branch: `CacheableBrowseQuery` has no `SEARCH` member, so
// there is no way to ask this function for one, and the database constraint refuses the key shape
// as well (20261023000000_api_cache_browse_key_shape.sql).
const RANKING_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const SEASON_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours

/**
 * The Discover queries that may be cached — every kind except search.
 *
 * Declared here rather than in `DiscoverRepository.ts` so that `DiscoverQuery` can be defined as
 * this plus `SEARCH`: the exclusion then lives in one place and is checked by the compiler, where
 * a `if (query.kind !== 'SEARCH')` in the repository would be a comment with runtime syntax.
 */
export type CacheableBrowseQuery =
  | { kind: 'RANKING'; rankingType: string }
  | { kind: 'SEASON'; year: number; season: string };

/**
 * Cache-first read of one page of a Discover list query.
 *
 * `offset` is part of the key because MAL pages are stable slices, so page 2 of the all-time
 * ranking is its own answer rather than a window onto a cached page 1.
 */
export function getBrowsePageCached(
  query: CacheableBrowseQuery,
  offset: number,
  fetcher: () => Promise<AnimeBrowseNodeDto[]>,
): Promise<AnimeBrowseNodeDto[]> {
  const subject =
    query.kind === 'RANKING' ? `ranking:${query.rankingType}` : `season:${query.year}:${query.season}`;
  return cached(`browse:${BROWSE_CACHE_VERSION}:${subject}:${offset}`, fetcher, {
    ttlMs: query.kind === 'RANKING' ? RANKING_TTL_MS : SEASON_TTL_MS,
  });
}

// v2 as of plan 36 step 3, and the bump is load-bearing rather than tidy (prd/20-the-types-nobody-
// groups.md, finding 5 / open question 5). The stored value gained `mediaType`, and the filter that
// reads it fails *toward* rejection — so a v1 row, which has no `mediaType` at all, would resolve
// to `undefined` and make every warm title read as non-groupable. Not "the filter does nothing on a
// warm cache": the generator would come back empty for exactly the titles already resolved. The
// cost is a one-time re-warm of this key space for every account (one `searchAnime` per generated
// title, once), accepted when open question 5 was signed off.
const RESOLVE_CACHE_VERSION = 'v2';

// A year rather than the 30-day default. What this key space holds is a title→MAL-id mapping, and
// a show's title does not change — so the usual reason for a TTL (the data drifts) doesn't apply,
// and the PRD asks for it explicitly. The TTL is not zero only because a *failed* resolution is
// cached too (see below) and MAL's catalogue does gain entries.
const RESOLVE_TTL_MS = 365 * 24 * 60 * 60 * 1000;

/** What one title resolved to, or null when nothing on MAL matched it closely enough. */
export interface ResolvedTitle {
  malId: number | null;
  /**
   * The matched show's MAL `media_type`, or null when nothing matched (and null, not absent, when
   * MAL returned a hit without one). Stored beside the id — rather than filtered before the write —
   * so that a warm row can answer "can this become a row?" on its own, which is what keeps the
   * caller's filter independent of where it happens to sit relative to a cache boundary. It is also
   * why this key space is at v2: see RESOLVE_CACHE_VERSION above.
   */
  mediaType: string | null;
}

/**
 * Cache-first title→id resolution for plan 1 step 7's generator gate. Keyed by the *normalized*
 * title (src/domain/candidateGenerator.ts's normalizeTitle), so two spellings of one show share a
 * row instead of each paying a MAL search.
 *
 * The caller supplies `resolve` because the matching decision is domain logic and belongs in
 * src/domain, not in a cache — this function owns the key space and the TTL and nothing else.
 *
 * A null result is cached deliberately. A fabricated title is the common case this gate exists
 * for, and re-searching MAL for the same invented show on every refresh would be exactly the
 * tight loop guardrail #3 forbids. Being in the shared table is fine and in fact desirable: the
 * mapping is a fact about MAL's catalogue, identical for every account, and carries nothing about
 * whose library prompted the lookup.
 */
export function getTitleResolutionCached(
  normalizedTitle: string,
  resolve: () => Promise<ResolvedTitle>,
  opts?: { bypass?: boolean },
): Promise<ResolvedTitle> {
  return cached(`resolve:${RESOLVE_CACHE_VERSION}:${normalizedTitle}`, resolve, {
    bypass: opts?.bypass,
    ttlMs: RESOLVE_TTL_MS,
  });
}
