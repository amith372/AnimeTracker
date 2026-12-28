// The value space `mal-discover` accepts — plan 60 (`prd/46-the-path-the-caller-writes.md`).
//
// Why this exists: `mal-discover` interpolated two caller-supplied values straight into a MAL URL
// path (`anime/season/${year}/${season}`) and never looked at either. `_shared/malProxy.ts`'s
// `buildUrl` hands that path to `new URL()`, so WHATWG normalisation applies and the caller — not
// us — chose the path. `year = '../../../../users/@me/animelist/x'` left the `/v2` prefix
// entirely, and the credential sent with it is `MAL_CLIENT_ID`. `verify_jwt` is no barrier: it is
// satisfied by the anon key, which ships in every client bundle.
//
// **The refusal is by domain, never by inspection.** No `..` substring test, no
// `encodeURIComponent` patch, no character filter. `%2e%2e` normalises to `..` as well, so a
// substring test is unsound — it is the case that disqualifies the obvious fix. With `season`
// restricted to four literals and `year` to an integer, the path contains no caller-supplied
// string at all, so `..`, `%2e%2e`, `#` and `?` are unreachable because there is nothing for them
// to be *in*. `__tests__/discoverRequest.test.ts` carries all four anyway, so that swapping a
// domain check for a character filter fails loudly.
//
// **Reject, never repair.** No clamping an out-of-range offset, no lowercasing a season, no
// trimming a query, no coercing a numeric string. A repaired request is a request the client never
// made, and it would make this function disagree with `api_cache_key_shape`'s `check` constraint
// for the same value — the three cache-key components below are deliberately no looser than that
// constraint's own regex (`20261023000000_api_cache_browse_key_shape.sql`), so this gate can no
// longer admit a value the database would refuse.
//
// Deliberately free of imports and of `Deno.` globals, on `oauthOrigin.ts`'s rule, so Jest can
// import the decision logic directly instead of asserting its source text the way
// `__tests__/deleteAccount.test.ts` is forced to. A text assertion proves a check is mentioned; an
// import proves it is right.

/** The four seasons MAL names, the same four `YearSeason`'s `season` union carries in
 *  `src/domain/seasonTiming.ts`. */
const SEASONS: string[] = ['winter', 'spring', 'summer', 'fall'];

/**
 * The one ranking type this app sends. `app/(tabs)/discover.tsx`'s `ranking-all` section is the
 * only `RANKING` call site and it sends `'all'`; nothing else produces one. Deliberately an allowlist of what we ask
 * for rather than MAL's documented set, which `docs/research/` does not record at all.
 */
const RANKING_TYPES: string[] = ['all'];

const YEAR_MIN = 1000;
const YEAR_MAX = 9999;

/**
 * `offset` is bounded but not required to be a multiple of the page size. Every offset this app
 * can produce *is* a multiple of 25 — `usePaginatedDiscover` is the only non-zero producer and it
 * starts at 0 and only ever adds `BROWSE_PAGE_SIZE` — and the tighter check was offered with that
 * measurement in hand and **declined** on 2026-11-20 (`prd/46`'s q5). So `offset=37` is admitted
 * and nothing in the app produces it: that is accepted, not an oversight, and re-deriving the
 * alignment fact is not licence to add the multiple-of check back. The bound matches
 * `api_cache_key_shape`'s `[0-9]{1,7}` exactly.
 */
const OFFSET_MIN = 0;
const OFFSET_MAX = 9_999_999;

/** No charset rule — a search term is a search term. Only a length ceiling, and non-emptiness. */
const QUERY_MAX_LENGTH = 200;

export type DiscoverRequest =
  | { type: 'season'; year: number; season: string; offset: number }
  | { type: 'ranking'; rankingType: string; offset: number }
  | { type: 'search'; query: string; offset: number };

/**
 * `offset`, defaulted to 0 when absent, or null when it is outside the value space. Absent must
 * keep meaning 0: that is what `index.ts`'s `body.offset ?? 0` meant, and the default moves here
 * so `offset` can be non-optional on the way out and the handler never has to think about it.
 *
 * Null, not 0, for a refusal — 0 is a legitimate value and a falsy sentinel would admit every bad
 * offset as the first page.
 */
function validateOffset(raw: unknown): number | null {
  const offset = raw ?? 0;
  if (!Number.isInteger(offset)) return null;
  if ((offset as number) < OFFSET_MIN || (offset as number) > OFFSET_MAX) return null;
  return offset as number;
}

/**
 * The whole decision, for all three branches: the request with `offset` defaulted, or null when
 * any field falls outside the value space this app can produce.
 *
 * Returns null rather than throwing and rather than naming a reason. One refusal, one answer: the
 * caller turns it into a single message that does not say which field was rejected and does not
 * echo the rejected value back (`prd/46` q7 — and `src/api/edgeFunctions.ts`:34 shows this
 * verbatim to the user for a 400, so the wording is user-visible prose).
 *
 * `Number.isInteger`, not `typeof x === 'number'` — the latter admits `NaN` and `Infinity`, which
 * reach MAL as `offset=NaN`. `mal-import`:135 is the shape copied here.
 */
export function validateDiscoverRequest(body: unknown): DiscoverRequest | null {
  if (typeof body !== 'object' || body === null) return null;
  const fields = body as Record<string, unknown>;

  const offset = validateOffset(fields.offset);
  if (offset === null) return null;

  if (fields.type === 'season') {
    const { year, season } = fields;
    if (!Number.isInteger(year) || (year as number) < YEAR_MIN || (year as number) > YEAR_MAX) return null;
    if (typeof season !== 'string' || !SEASONS.includes(season)) return null;
    return { type: 'season', year: year as number, season, offset };
  }

  if (fields.type === 'ranking') {
    const { rankingType } = fields;
    if (typeof rankingType !== 'string' || !RANKING_TYPES.includes(rankingType)) return null;
    return { type: 'ranking', rankingType, offset };
  }

  if (fields.type === 'search') {
    const { query } = fields;
    if (typeof query !== 'string') return null;
    if (query.trim().length === 0) return null;
    if (query.length > QUERY_MAX_LENGTH) return null;
    return { type: 'search', query, offset };
  }

  // An unknown `type` — and an absent one, which lands here correctly. This used to be a 400 at
  // the bottom of the handler's branch chain; it moves into the gate, which is what makes that
  // chain exhaustive over the union above.
  return null;
}
