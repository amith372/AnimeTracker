// Proxies MAL's `?fields=recommendations` read — public, same reasoning as mal-anime-detail.
//
// **Do not add `media_type` to this field list, and do not try `fields=recommendations{media_type}`,
// without reading this first.** It is the obvious optimisation and it has been investigated and
// declined (plan 36 step 4, 2026-11-09). The edge nodes here carry no media type, so a
// recommendation of a type outside the allowlist is fetched, scored and ranked and then produces no
// row, because `groupIntoSeries` builds rows only from the types `seriesGrouping.ts` admits. **The
// example here was an ONA until plan 102 admitted `ona` on 2026-12-28; an OVA or a special is the
// example now, and the loss is correspondingly smaller rather than gone.** Fixing that at *this* call is the only
// thing that would recover the loss, since the candidate pool is chosen before any media type is
// known.
//
// Two reasons it stays as it is. **MAL's reference does not document whether the brace form works
// here** — `docs/research/mal-api-v2-fields.md` read it end to end: the brace syntax is documented,
// the edge's `node` is documented as the schema that defines `media_type`, and the two are never
// written together. Not a no; a silence. **And guessing is hazardous**, which is the part worth
// carrying: `isGroupableMediaType` fails *toward* rejection, so if MAL ignores the brace and returns
// its default three-field node, `media_type` is `undefined` on every edge, every candidate reads as
// non-groupable, and a filter built on that discards the entire pool — For you goes empty with
// nothing in the code wrong.
//
// The loss was accepted deliberately rather than left unnoticed: `prd/20-the-types-nobody-groups.md`
// open question 6, signed off 2026-11-09. If this is ever revisited, the route is one hand-issued
// request written up as a dated live-behaviour note *before* any code — never code that assumes.//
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
import { RECS_KEYS, readCachedOne, writeCachedOne } from '../_shared/apiCache.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';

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
      const hit = await readCachedOne<object>(RECS_KEYS, id);
      if (hit) return jsonResponse(hit);
    }
    const data = await malGetPublic<object>(`anime/${id}`, { fields: 'recommendations' });
    await writeCachedOne(RECS_KEYS, id, data);
    return jsonResponse(data);
  } catch (e) {
    return jsonResponse({ error: `mal-recommendations failed: ${describeError(e)}` }, 500);
  }
});
