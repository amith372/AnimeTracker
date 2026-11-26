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
// 61 step 3 threads a bypass flag this far down.
import { malGetPublic } from '../_shared/malProxy.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';

const DETAIL_FIELDS = 'related_anime,media_type,num_episodes,genres,main_picture,title,alternative_titles,status,start_season,mean,synopsis,studios,source,num_list_users';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const { id } = await req.json();
    if (typeof id !== 'number') return jsonResponse({ error: 'id must be a number' }, 400);
    const data = await malGetPublic(`anime/${id}`, { fields: DETAIL_FIELDS });
    return jsonResponse(data);
  } catch (e) {
    return jsonResponse({ error: `mal-anime-detail failed: ${describeError(e)}` }, 500);
  }
});
