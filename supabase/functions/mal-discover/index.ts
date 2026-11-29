// Proxies MAL's browse endpoints (season/ranking/search) — public, no Supabase session required,
// since these never needed user context even when the client called MAL directly (see the old
// authFetch.ts's client-id fallback). Kept as one function with a `type` discriminator rather than
// three, since they're one thin pass-through each.
//
// **Everything the caller sends is checked before any MAL call is made** — plan 60
// (`prd/46-the-path-the-caller-writes.md`), and `SPECS.md` §4 names this as where Discover's value
// space is enforced. The decision itself is `_shared/discoverRequest.ts`, which is import-free so
// that Jest can test it directly; that module's header has the reasoning, including why the
// refusal is by domain rather than by looking for `..`. What matters here is the shape: the
// validator runs first, so nothing caller-supplied reaches `malGetPublic` unexamined, and the
// handler's three branches are exhaustive over the union the validator returns.
import { malGetPublic } from '../_shared/malProxy.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';
import { validateDiscoverRequest } from '../_shared/discoverRequest.ts';

const BROWSE_FIELDS = 'media_type,genres,main_picture,num_episodes,start_season,status,alternative_titles';
const BROWSE_PAGE_SIZE = 25;

/**
 * One message for every refusal, deliberately: the validator returns a single answer rather than a
 * reason, so there is nothing per-field to say. That is a requirement and not a shortcut — a
 * per-field message would have to name which value was rejected, and this string is shown to the
 * user verbatim (`src/api/edgeFunctions.ts`:34 wraps a 400's body in `UserFacingError`), so it
 * must not echo a caller's value back into the UI. Shared with the malformed-body 400 below.
 */
const REFUSED = 'Discover request is outside the accepted value space';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      // A body that is not JSON at all used to throw past this handler and come back as a 500,
      // which said the server had failed at something the caller got wrong. It is a 400.
      return jsonResponse({ error: REFUSED }, 400);
    }

    const request = validateDiscoverRequest(body);
    if (!request) return jsonResponse({ error: REFUSED }, 400);

    // An unknown (or absent) `type` used to be refused by a fourth branch at the bottom of this
    // chain. The validator refuses it now, which is what makes these three exhaustive.
    const { offset } = request;
    let data;
    if (request.type === 'season') {
      data = await malGetPublic(`anime/season/${request.year}/${request.season}`, { fields: BROWSE_FIELDS, limit: BROWSE_PAGE_SIZE, offset });
    } else if (request.type === 'ranking') {
      data = await malGetPublic('anime/ranking', { ranking_type: request.rankingType, fields: BROWSE_FIELDS, limit: BROWSE_PAGE_SIZE, offset });
    } else {
      data = await malGetPublic('anime', { q: request.query, fields: BROWSE_FIELDS, limit: BROWSE_PAGE_SIZE, offset });
    }

    return jsonResponse(data);
  } catch (e) {
    return jsonResponse({ error: `mal-discover failed: ${describeError(e)}` }, 500);
  }
});
