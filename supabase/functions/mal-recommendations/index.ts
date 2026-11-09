// Proxies MAL's `?fields=recommendations` read — public, same reasoning as mal-anime-detail.
//
// **Do not add `media_type` to this field list, and do not try `fields=recommendations{media_type}`,
// without reading this first.** It is the obvious optimisation and it has been investigated and
// declined (plan 36 step 4, 2026-11-09). The edge nodes here carry no media type, so a
// recommendation that is an ONA is fetched, scored and ranked and then produces no row, because
// `groupIntoSeries` builds rows from `tv` and `movie` only. Fixing that at *this* call is the only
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
// request written up as a dated live-behaviour note *before* any code — never code that assumes.
import { malGetPublic } from '../_shared/malProxy.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const { id } = await req.json();
    if (typeof id !== 'number') return jsonResponse({ error: 'id must be a number' }, 400);
    const data = await malGetPublic(`anime/${id}`, { fields: 'recommendations' });
    return jsonResponse(data);
  } catch (e) {
    return jsonResponse({ error: `mal-recommendations failed: ${describeError(e)}` }, 500);
  }
});
