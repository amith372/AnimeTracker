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
//
// ── What bounds this function, and what does not — plan 85 (`prd/85`, q1 (c)) ──────────────────
//
// **Validation is not a rate limit, and plan 60 never claimed it was.** This function is public on
// purpose: it does not call `getRequestUserId`, and it rests on `verify_jwt` alone — which the anon
// key satisfies, being a signed JWT shipped in every web bundle. So before plan 85 a caller holding
// only a public key could drive one MyAnimeList request per call, in a loop, on our Client ID, and
// nothing counted them.
//
// **The §6 duty is ours to discharge and carries no number.** `CLAUDE.md` guardrail #3 is explicit:
// the MAL agreement has no numeric rate limit anywhere, and §6 asks only that we not "place any
// unreasonable burden on our servers". The caching and the loop discipline are **self-imposed** as
// how we answer that. Nothing here is argued from a threshold in the agreement, because there is
// none. The whole of the reasoning, with the arithmetic, is in `_shared/discoverBudget.ts`.
//
// **Two mechanisms, because the two halves fail differently.** `season`/`ranking` are cached
// server-side, so a repeat costs MAL nothing; `search` cannot be cached at all — it is
// per-submission and a hit would be wrong rather than cheap. And **a cache bounds repetition while
// only a counter bounds variety**, so the daily ceiling covers all three branches: the validator
// admits any `offset` in 0..9,999,999, so a sprayed offset is a fresh key, a guaranteed miss and
// one more MAL request every time.
//
// **The allowance is spent per MAL request, never per invocation** — after the validator and after
// the cache read. A refused request costs nothing (nothing reached MAL), warm browsing costs
// nothing however often it repeats, and `search` always counts.
//
// **There is no cache bypass here and none should be added.** `mal-recommendations` has one for the
// refresh button (plan 61 step 3); adding one to this function would be the way around the ceiling,
// since a bypass turns every request into a miss by construction (`prd/85` edge case 7).
import { malGetPublic } from '../_shared/malProxy.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';
import { validateDiscoverRequest } from '../_shared/discoverRequest.ts';
import type { DiscoverRequest } from '../_shared/discoverRequest.ts';
import { readCachedKey, writeCachedKey } from '../_shared/apiCache.ts';
import { supabaseAdmin, getRequestUserId } from '../_shared/supabaseAdmin.ts';
import { dailyCeiling, isCacheableBranch, quotaBucket } from '../_shared/discoverBudget.ts';

const BROWSE_FIELDS = 'media_type,genres,main_picture,num_episodes,start_season,status,alternative_titles';
const BROWSE_PAGE_SIZE = 25;

/**
 * The version segment of this function's cache keys, and **it is keyed to `BROWSE_FIELDS` above**:
 * bump it in the same edit that changes what this function asks MAL for. `CLAUDE.md`'s Conventions
 * state the rule and why the failure is invisible — an old row is still valid JSON, so nothing
 * refetches it and the new fields read as `undefined` for a full TTL.
 *
 * **Deliberately not the client's `BROWSE_CACHE_VERSION`, and not its key space either.** The
 * client's `browse:` rows hold the *nodes array* with MAL's envelope stripped
 * (`src/repositories/apiCache.ts`); these hold the response this function returns, envelope and
 * all. Two shapes in one key space is the silent failure above with no bump available to separate
 * them, since neither side would be wrong. v1 because this space is new.
 */
const DISCOVER_CACHE_VERSION = 'v1';

/**
 * Two TTLs, because the two cacheable kinds age at genuinely different rates and one number would
 * have to serve the faster of them — the same split, and the same reasoning, as
 * `src/repositories/apiCache.ts`'s `RANKING_TTL_MS`/`SEASON_TTL_MS` (`prd/9` q1).
 *
 * **Season: six hours, derived against the client cache sitting in front of this one.** Shows air
 * weekly, so a seasonal list genuinely moves — entries are added, dates firm up, and "coming next
 * season" fills in through the season before it. `prd/9` put the fastest rate those lists change at
 * a day. The client holds its own copy for six hours, so the worst case a user can see is six plus
 * six, and **12h < 24h** — the inequality this number is chosen by. A full day here would make the
 * combined figure 30 hours and break it.
 *
 * **Ranking: thirty days, the table's own TTL**, because `ranking_type=all` is a lifetime ordering
 * over tens of thousands of shows. ⚠️ **Stated rather than hidden: this goes past what `prd/9`
 * claims.** That file says only "a week does not move it", and with the client's seven days in
 * front the combined worst case is 37 days. The month is this plan's decision (q3), taken on the
 * ground that a lifetime ranking's top pages are the most static thing this app reads — not an
 * extension of a sentence written about a week.
 */
const SEASON_TTL_MS = 6 * 60 * 60 * 1000;
const RANKING_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * One message for every refusal, deliberately: the validator returns a single answer rather than a
 * reason, so there is nothing per-field to say. That is a requirement and not a shortcut — a
 * per-field message would have to name which value was rejected, and this string is shown to the
 * user verbatim (`src/api/edgeFunctions.ts`:34 wraps a 400's body in `UserFacingError`), so it
 * must not echo a caller's value back into the UI. Shared with the malformed-body 400 below.
 */
const REFUSED = 'Discover request is outside the accepted value space';

/**
 * What the user reads when the ceiling refuses them — worded, and returned at **429 rather than
 * 500**, which is what makes it reach them at all: `src/repositories/errorMessage.ts`'s
 * `isUserFacingEdgeStatus` treats 500 as the one status meaning "developer text, do not show", so
 * a ceiling returned at 500 would refuse the user and tell them nothing. Plan 79 step 4's lesson,
 * where the same reasoning chose 413.
 *
 * It does not name the mechanism, the figure or which bucket was spent — a sentence that said "you
 * have used 900 of 900" would be meaningless to someone whose own browsing cost almost none of it,
 * the shared bucket being shared.
 */
const CEILING_REACHED = 'Too many Discover requests just now. Try again in a few minutes.';

/** The cache key for one cacheable request. `search` has no key and cannot be given one — see
 *  `isCacheableBranch`, and `api_cache_key_shape`, which cannot spell a `search` key either. */
function cacheKey(request: DiscoverRequest): string | null {
  if (request.type === 'season') {
    return `discover:${DISCOVER_CACHE_VERSION}:season:${request.year}:${request.season}:${request.offset}`;
  }
  if (request.type === 'ranking') {
    return `discover:${DISCOVER_CACHE_VERSION}:ranking:${request.rankingType}:${request.offset}`;
  }
  return null;
}

/**
 * Spends one unit of the caller's daily allowance, and says whether the MAL call may proceed.
 *
 * **Fails OPEN, with a log** (`prd/85` edge case 6, answered rather than defaulted): if the counter
 * itself cannot be written — a Postgres blip — the request goes through. The ceiling is a §6
 * courtesy and not a security boundary, and an outage in the thing that counts must not become an
 * outage in the thing it counts. The cost, stated: during such a blip this function is unbounded
 * again. The opposite choice would turn one transient database error into Discover being down for
 * everyone, signed-in and anonymous alike.
 *
 * **The log carries the fact and nothing else** — no bucket, no user id, no query, no MAL response
 * (`CLAUDE.md`: no secrets, tokens or PII in logs; `mal-import`:213's budget log is the model). A
 * bucket string is `user:<uuid>`, so logging it would put an account id in the function logs for
 * every blip.
 */
async function mayCallMal(userId: string | null): Promise<boolean> {
  const { data: allowed, error } = await supabaseAdmin.rpc('discover_call_consume', {
    p_bucket: quotaBucket(userId),
    p_limit: dailyCeiling(userId),
  });
  if (error) {
    console.log('mal-discover: daily ceiling unavailable, allowing the request');
    return true;
  }
  return allowed === true;
}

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

    // Cache first, and before the ceiling: a served hit costs MAL nothing, so it must cost the
    // caller nothing either. This is what keeps the ceiling off ordinary browsing — the cache is
    // shared across every account, so the first caller of the day warms a page for all of them.
    const key = cacheKey(request);
    if (key !== null) {
      const ttlMs = request.type === 'season' ? SEASON_TTL_MS : RANKING_TTL_MS;
      const hit = await readCachedKey<unknown>(key, ttlMs);
      // Returned verbatim, which is `prd/85` edge case 1: the client derives `hasMore` from the
      // returned length against BROWSE_PAGE_SIZE, so anything that reshaped or trimmed a cached
      // page would silently end a list early.
      if (hit !== null) return jsonResponse(hit);
    }

    // Only on a miss, so warm traffic pays no auth round trip either. A null id is not a refusal:
    // these proxies stay public (criterion 2) and a session-less caller simply counts against the
    // shared bucket.
    const userId = await getRequestUserId(req);
    if (!(await mayCallMal(userId))) return jsonResponse({ error: CEILING_REACHED }, 429);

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

    if (key !== null && isCacheableBranch(request.type)) await writeCachedKey(key, data);

    return jsonResponse(data);
  } catch (e) {
    return jsonResponse({ error: `mal-discover failed: ${describeError(e)}` }, 500);
  }
});
