// Server-side reader/writer for the shared `api_cache` table — the Edge Function counterpart to
// src/repositories/apiCache.ts, and the same guardrail #3 ("cache results") obligation applied to
// the one place that makes the most MAL calls by far: mal-import, which fetches one `anime/{id}`
// per list entry plus the whole related-anime closure on top.
//
// Deliberately uses the SAME key spaces and TTL as the client, because mal-import and
// mal-anime-detail request byte-identical `fields` — so an import warms the cache for
// Discover/Recommendations/preview and vice versa. If those two field lists ever diverge, the
// version segment here must diverge too, or one side reads the other's rows with fields missing
// (see the client file's DETAIL_CACHE_VERSION comment for why that failure is silent and lasts a
// full TTL).
//
// Batched on purpose: an import can look up several hundred ids, and doing that as one select per
// id would just trade MAL round trips for Postgres round trips.
//
// **Key-space-agnostic since plan 61 step 2** (prd/47-the-cache-anyone-can-write.md). This file
// held `detail:` in two string literals and had one caller; plan 61 makes `detail:` and `recs:`
// **service_role-only** (20261126000000_api_cache_write_provenance.sql) because those two key
// spaces hold a MAL response verbatim and no client should be able to author one — which means two
// more functions need the write, and `recs:` is a second key space with the same shape. So the key
// space is now a value (`DETAIL_KEYS`, `RECS_KEYS`) rather than a hardcoded prefix, and the
// read/write pair takes one.
//
// **What did NOT change, deliberately: mal-import.** It is by far the heaviest MAL caller in the
// app, and this step is a generalisation — so its two call sites still read
// `readCachedDetails` / `writeCachedDetails`, which are now one-line wrappers over the generic
// pair, and its behaviour is byte-identical. A step that both widens a helper and alters the
// import would make a regression there impossible to attribute.
import { supabaseAdmin } from './supabaseAdmin.ts';

const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days — must match src/repositories/apiCache.ts
// Keeps the `key=in.(...)` filter from growing an unbounded URL; PostgREST takes these as a query
// string, so a single select with 500+ ids risks a 414 rather than just being slow.
const SELECT_CHUNK = 200;

/** One of the two MAL-response key spaces, as a value rather than a prefix spelled at each use.
 *  Both have the same `<name>:<version>:<malId>` shape, which is why one type covers them and why
 *  `idFromKey` below can be shared. */
export interface MalIdKeySpace {
  /** The key one MAL id maps to. */
  key(id: number): string;
  /** `key=in.(...)` matches by string, so a batched select has to re-key its rows by id. */
  idFromKey(key: string): number | null;
}

/** Parses the numeric id back out of a `detail:v5:123` or `recs:v1:123` key. */
function idFromMalIdKey(key: string): number | null {
  const id = Number(key.slice(key.lastIndexOf(':') + 1));
  return Number.isFinite(id) ? id : null;
}

// **Both version segments must match the client's**, which is the rule CLAUDE.md's Conventions
// states, and nothing can import across the Deno/RN boundary to enforce it — so each is a NAMED
// constant with the client's name, and `__tests__/detailFields.test.ts` reads both files and
// asserts they agree. **Inlining either of these into the key builder below breaks that test on
// purpose**: it matches `const NAME = '...'` by name, and it caught exactly that while plan 61
// step 2 was being written. Bump neither here alone.
const DETAIL_CACHE_VERSION = 'v5'; // must match the client's DETAIL_CACHE_VERSION
const RECS_CACHE_VERSION = 'v1'; // must match the client's RECS_CACHE_VERSION

export const DETAIL_KEYS: MalIdKeySpace = {
  key: (id) => `detail:${DETAIL_CACHE_VERSION}:${id}`,
  idFromKey: idFromMalIdKey,
};

export const RECS_KEYS: MalIdKeySpace = {
  key: (id) => `recs:${RECS_CACHE_VERSION}:${id}`,
  idFromKey: idFromMalIdKey,
};

/**
 * Cache-first bulk read of one key space, by MAL id. Returns only live (within-TTL) hits — anything
 * missing or stale is simply absent from the map, leaving the caller to fetch it from MAL.
 * Never throws: a cache that's unreachable must degrade to "cold", not fail the caller.
 */
export async function readCachedByMalId<T>(space: MalIdKeySpace, ids: number[]): Promise<Map<number, T>> {
  const hits = new Map<number, T>();
  if (ids.length === 0) return hits;

  for (let i = 0; i < ids.length; i += SELECT_CHUNK) {
    const keys = ids.slice(i, i + SELECT_CHUNK).map(space.key);
    try {
      const { data, error } = await supabaseAdmin.from('api_cache').select('key, json, fetched_at').in('key', keys);
      if (error || !data) continue;
      for (const row of data) {
        if (Date.now() - Date.parse(row.fetched_at) >= CACHE_TTL_MS) continue;
        const id = space.idFromKey(row.key);
        if (id !== null) hits.set(id, row.json as T);
      }
    } catch {
      // Treated as a cache miss for this chunk — see the note above.
    }
  }
  return hits;
}

/**
 * Writes freshly-fetched values back, by MAL id. Awaited (unlike the client's fire-and-forget write)
 * because an Edge Function invocation can be torn down the moment it returns its response, which
 * would cancel an un-awaited write in flight — and best-effort: a failed cache write must never
 * fail the call that produced the data.
 *
 * **This is now the only writer of `detail:`/`recs:` rows that exists**, as of plan 61: RLS refuses
 * those two key spaces to `authenticated`, and this runs as `service_role`, which bypasses RLS
 * entirely. A failure here is therefore the difference between a warm cache and a cold one, never
 * between correct and incorrect data.
 */
export async function writeCachedByMalId<T>(space: MalIdKeySpace, values: Map<number, T>): Promise<void> {
  if (values.size === 0) return;
  const rows = Array.from(values.entries()).map(([id, json]) => ({ key: space.key(id), json: json as object }));
  for (let i = 0; i < rows.length; i += SELECT_CHUNK) {
    try {
      await supabaseAdmin.from('api_cache').upsert(rows.slice(i, i + SELECT_CHUNK), { onConflict: 'key' });
    } catch {
      // Best-effort, as above.
    }
  }
}

/** mal-import's two call sites, unchanged — see the header on why this step does not touch the
 *  heaviest MAL caller in the app. */
export function readCachedDetails<T>(ids: number[]): Promise<Map<number, T>> {
  return readCachedByMalId<T>(DETAIL_KEYS, ids);
}

export function writeCachedDetails<T>(details: Map<number, T>): Promise<void> {
  return writeCachedByMalId<T>(DETAIL_KEYS, details);
}

/** The single-id forms step 4's two proxies need. A map of one rather than a second query shape,
 *  so there is exactly one place where a key is built, a TTL is compared and a row is upserted. */
export async function readCachedOne<T>(space: MalIdKeySpace, id: number): Promise<T | null> {
  return (await readCachedByMalId<T>(space, [id])).get(id) ?? null;
}

export function writeCachedOne<T>(space: MalIdKeySpace, id: number, value: T): Promise<void> {
  return writeCachedByMalId<T>(space, new Map([[id, value]]));
}

// ── The string-keyed pair, for a key space that is not per-MAL-id ──────────────────────────────
// Plan 85 step 2. Everything above keys on a MAL id and takes the table's 30-day TTL; `discover:`
// keys on a *query* (`discover:v1:season:2026:fall:25`) and needs two TTLs rather than one, since a
// current-season list and an all-time ranking age at genuinely different rates. So the key and the
// TTL are both arguments here, where above they are neither.
//
// **Not folded into `MalIdKeySpace`**, which exists so that `idFromKey` can re-key a *batched*
// select. There is no batch here — one Discover request is one page — so the id machinery would be
// carried for nothing and `idFromMalIdKey` would have to start returning null for a legitimate key.

/**
 * Cache-first read of one arbitrary key, against a caller-supplied TTL.
 *
 * Returns null for a miss, a stale row, or any failure — a cache that is unreachable must degrade
 * to "cold", never fail the caller. The TTL is compared here rather than in SQL for the same reason
 * the batched reader does it: `fetched_at` is trigger-stamped, so the row is authoritative about
 * its own age and one comparison is cheaper than a filtered query per key.
 */
export async function readCachedKey<T>(key: string, ttlMs: number): Promise<T | null> {
  try {
    const { data, error } = await supabaseAdmin
      .from('api_cache')
      .select('json, fetched_at')
      .eq('key', key)
      .maybeSingle();
    if (error || !data) return null;
    if (Date.now() - Date.parse(data.fetched_at) >= ttlMs) return null;
    return data.json as T;
  } catch {
    // Treated as a miss — see above.
  }
  return null;
}

/**
 * Writes one freshly-fetched value back. Awaited, unlike the client's fire-and-forget write,
 * because an Edge Function invocation can be torn down the moment it returns its response, which
 * would cancel an un-awaited write in flight. Best-effort: a failed cache write must never fail the
 * call that produced the data — the cost of one is a cold cache, never wrong data.
 *
 * **A client cannot author these rows**, which is why the write belongs here at all:
 * `20261126000000`'s policies admit `^(browse|resolve):` to `authenticated` and nothing else, so a
 * `discover:` row is service-role-only by the same mechanism that protects `detail:`/`recs:`.
 */
export async function writeCachedKey<T>(key: string, value: T): Promise<void> {
  try {
    await supabaseAdmin.from('api_cache').upsert([{ key, json: value as object }], { onConflict: 'key' });
  } catch {
    // Best-effort, as above.
  }
}
