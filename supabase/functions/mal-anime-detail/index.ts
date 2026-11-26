// Single-anime detail proxy — public (see mal-discover's comment on why: this endpoint never
// needed user context). Used by Discover tiles, Recommendations candidate expansion and the
// not-yet-tracked preview screen's synopsis.
//
// **The fourth caller this comment used to name does not exist, and the correction is plan 61 step
// 1's (prd/47's sign-off, finding 2).** It said the monthly sync's new-season check calls the
// uncached client-side wrapper around this function. Both halves are wrong since Phase 11:
// src/repositories/SyncRepository.ts imports exactly one API function, `callMalMonthlySync`, and
// touches neither this endpoint nor the cache; and mal-monthly-sync calls `malGetPublic` directly
// with its own, *shorter* DETAIL_FIELDS, so it could not share the `detail:v5:` key space even if it
// wanted to. **The monthly sync is uncached by construction**, which is what CLAUDE.md's "a cache
// hit there is a bug, not an optimization" requires — and nothing in plan 61 changes that. The
// caller that genuinely needs a fresh read is the Recommendations refresh button, which is why plan
// 61 step 3 threads a bypass flag this far down.//
// **Cache-first since plan 61 step 4** (prd/47-the-cache-anyone-can-write.md). This function had no
// cache of any kind — only mal-import did — so giving it one is the cheap half of that plan: the
// expensive half was the client losing the `detail:`/`recs:` write, which RLS now refuses
// (20261126000000_api_cache_write_provenance.sql), because those two key spaces hold a MAL response
// verbatim and nothing without the MAL credential should be able to author one.
//
// **Three properties of the shape, each deliberate.** The client **keeps its own cache read** and
// only loses the write — so a warm lookup is still one Postgres select from the device, not a
// function invocation, which is what stops a security fix from being a latency regression
// (prd/47 finding 10). The write-back is **awaited**, unlike the client's fire-and-forget one,
// because an Edge Function can be torn down the moment it returns and would cancel a write in
// flight. And it runs as `service_role` on behalf of an **unauthenticated** caller, which is the
// point of the plan rather than an oversight: these proxies are public and must not start
// requiring a session.
//
// `fresh: true` skips the cache **read** and still writes the response back — same semantics as the
// client's `bypass`, and plan 61 step 3 is the plumbing that gets the flag this far down. Its one
// caller is the Recommendations refresh button.
import { malGetPublic } from '../_shared/malProxy.ts';
import { DETAIL_KEYS, readCachedOne, writeCachedOne } from '../_shared/apiCache.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';

const DETAIL_FIELDS = 'related_anime,media_type,num_episodes,genres,main_picture,title,alternative_titles,status,start_season,mean,synopsis,studios,source,num_list_users';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const { id, fresh } = await req.json();
    // `Number.isInteger` and `> 0`, not `typeof id === 'number'`: that admitted `NaN` and
    // `Infinity` (a fix build_plan.md had homed here rather than carrying as its own candidate), and
    // step 4 gives it a second, sharper reason — the id is now part of a cache key, and
    // `api_cache_key_shape` requires `[0-9]+` in that position. A fractional or negative id would
    // build a key the constraint refuses, so the write would fail silently on every call: the
    // 2026-11-13 shape exactly.
    if (!Number.isInteger(id) || id <= 0) return jsonResponse({ error: 'id must be a positive integer' }, 400);

    if (fresh !== true) {
      const hit = await readCachedOne<object>(DETAIL_KEYS, id);
      if (hit) return jsonResponse(hit);
    }
    const data = await malGetPublic<object>(`anime/${id}`, { fields: DETAIL_FIELDS });
    await writeCachedOne(DETAIL_KEYS, id, data);
    return jsonResponse(data);
  } catch (e) {
    return jsonResponse({ error: `mal-anime-detail failed: ${describeError(e)}` }, 500);
  }
});
