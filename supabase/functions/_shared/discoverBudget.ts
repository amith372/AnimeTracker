// What one caller may ask `mal-discover` to fetch from MyAnimeList in a day, and the arithmetic
// that says why — build_plan.md plan 85 step 3 (`prd/85-the-proxies-anyone-can-call.md`, q1 (c)).
//
// **Deliberately free of imports and of `Deno.` globals**, exactly like `_shared/importBudget.ts`,
// `_shared/pushTargets.ts` and `_shared/oauthOrigin.ts`, and for the reason those headers give: it
// can then be imported and EXECUTED by Jest (`__tests__/discoverBudget.test.ts`) rather than having
// its source text asserted against. A comment cannot fail; an executing inequality can.
//
// **What this is: arithmetic over its own constants, plus the keying decision. What it is NOT:
// domain logic.** Nothing here knows about anime, grouping or statuses (`CLAUDE.md`'s "Edge
// Functions are proxies, never a second home for domain logic").
//
// ── Why a ceiling at all ───────────────────────────────────────────────────────────────────────
//
// **The §6 reasoning, stated as ours.** `CLAUDE.md` guardrail #3 divides this question in two: the
// MAL agreement contains **no numeric rate limit anywhere**, and §6's duty is not to "place any
// unreasonable burden on our servers", which carries no threshold. The caching, the `fields` param,
// the monthly cadence and the loop discipline are **self-imposed, as how we discharge §6**. So
// nothing here is argued from a number in the agreement, because there is none — this is our own
// answer to an obligation with no figure in it, and it is written down once, here, so the next
// session neither re-derives it nor cites a clause for a threshold it does not contain.
//
// **The surface.** `mal-discover` is public on purpose (its own header, and `prd/47`): it never
// calls `getRequestUserId` and rests on `verify_jwt` alone — which the anon key satisfies, being a
// signed JWT shipped in every web bundle. One caller holding a public key can therefore drive one
// MAL request per call, in a loop, on our Client ID.
//
// ⚠️ **A CACHE BOUNDS REPETITION; ONLY A COUNTER BOUNDS VARIETY — which is why this covers all
// three branches and not `search` alone.** `prd/85` q1 (c) framed `season`/`ranking` as "a tiny,
// enumerable key space" needing only a cache. That is true of what the app sends and false of what
// the function admits: `_shared/discoverRequest.ts` takes any `offset` in 0..9,999,999 and any
// `year` in 1000..9999, so a sprayed offset is a fresh key, a guaranteed cache miss and one more
// MAL request, every time. Measured against the sign-off's own premise on 2026-12-15 and put back
// to the user, who widened the answer rather than accepting the residual.
//
// **The allowance is spent per MAL REQUEST, never per invocation** — the handler consumes after the
// cache read misses and after the validator has passed. Three consequences, each deliberate: warm
// browsing costs nothing however often it is repeated (so the cache, not the counter, is what
// carries legitimate traffic); a refused request costs no allowance, because nothing reached MAL
// (`prd/85` edge case 5); and `search`, which is never cached, always counts.
//
// ⚠️ **THE RESIDUAL, recorded here because the keying is honest about what it cannot do.** A
// per-identity ceiling is bypassable by minting identities: anonymous sign-in is on (`SPECS.md`
// §1), capped at **30 per hour per IP** (`docs/research/supabase-anonymous-signin-limits.md`, read
// 2026-12-03), so one address can hold 30 fresh buckets an hour — 30 x the signed-in ceiling below.
// That read's own finding was that the cap "bounds sessions where the burden comes from
// invocations", and this is the same fact from the other side. **It is accepted, not overlooked.**
// The two mechanisms that would close it are both scoped out by `prd/85` with reasons: a per-IP
// scheme (`x-forwarded-for` is caller-controlled, and Supabase's answer is bring-your-own-Redis,
// which there is no dependency budget for) and CAPTCHA (irrelevant — reaching this function takes
// no sign-in at all). What the ceiling does buy is that the cost of abuse stops being free and
// starts being bookkeeping, and that the ordinary case is bounded by a number we chose on purpose.

// ── The inputs, each a figure some future edit might plausibly move ────────────────────────────

/**
 * The fastest a person submits searches from the Discover box, per minute.
 *
 * **Four, i.e. one every fifteen seconds, and deliberately faster than a human.** Search is
 * submit-driven, not debounced per keystroke — `app/(tabs)/discover.tsx`'s `onSubmitEditing` is the
 * only producer — and each submission paints a grid that costs this list call plus a per-anime
 * detail call for each hit, so fifteen seconds is less than the time to read one result set. The
 * bound is meant to be unreachable rather than typical; criterion 3 is that a legitimate user never
 * meets the ceiling.
 *
 * A repeat of the same query inside half an hour costs nothing at all: TanStack holds the result
 * under `staleTime: Infinity` with `DISCOVER_GC_TIME_MS` (30 min) of grace, so only a genuinely
 * new submission reaches this function.
 */
export const SEARCH_SUBMISSIONS_PER_MINUTE = 4;

/**
 * How long a day's heaviest plausible search session runs, in minutes.
 *
 * **Two full hours of nothing but searching**, which no real session approaches — the alternative
 * shape, "sessions per day x minutes per session", multiplies two judgments where this multiplies
 * one, so the generosity sits in a single number that can be argued with.
 */
export const HEAVY_SEARCH_MINUTES_PER_DAY = 120;

/**
 * The most titles one "fresh picks" generation asks this function to resolve.
 *
 * **12, and it is `src/domain/candidateGenerator.ts`'s `MAX_GENERATED_TITLES`** — the second
 * consumer of the search branch, which `prd/85` does not name at all:
 * `GeneratedCandidateRepository.ts`'s `resolveOne` spends one `searchAnime` per suggested title, at
 * `RESOLVE_CONCURRENCY` 6.
 *
 * **Named here rather than imported, on `MAL_REQUEST_TIMEOUT_MS`'s precedent**: that module is
 * client-side and reaches the Supabase client, so Jest can import it but this Deno module must not.
 * `__tests__/discoverBudget.test.ts` reads that file as text and asserts the two agree, the
 * technique `__tests__/detailFields.test.ts` and `__tests__/importBudget.test.ts` already use
 * across this boundary.
 */
export const MAX_GENERATED_TITLES = 12;

/**
 * How many "fresh picks" generations one account may run in a day.
 *
 * **25, and it is `supabase/functions/taste-candidates/index.ts`'s `DAILY_CALL_CEILING`** — an
 * existing, atomic, Postgres-side ceiling (`model_call_quota`, 20261011020000), so this term is a
 * **hard cap and not an estimate**: the generation that would ask for a 26th batch of titles is
 * refused before it reaches the model, and therefore before it reaches this function. Named here
 * and asserted against that file by the test, for the same reason as the constant above.
 */
export const DAILY_FRESH_PICK_CEILING = 25;

/**
 * How many distinct `season`/`ranking` pages one caller may find **cold** in a day.
 *
 * Only a cache miss spends an allowance, so this term is not "pages browsed" but "pages nobody has
 * asked for yet today". The Discover home screen has three sections (two seasons and the ranking)
 * and the "View all" grid pages at `BROWSE_PAGE_SIZE` 25; **120 is forty pages deep in each of the
 * three, every one of them cold** — which is already beyond what the grid can show, and the cache
 * is shared across every account, so in practice the first caller of the day warms a page for
 * everyone else.
 */
export const COLD_BROWSE_PAGES_PER_DAY = 120;

/**
 * What the shared bucket gets — every caller presenting no session, together.
 *
 * ✅ **Its legitimate population is zero, and that is measured rather than assumed.** The Library
 * gate (`app/(tabs)/index.tsx`) is the app's initial route and redirects to onboarding without a
 * session, so Discover is unreachable without one — email, MAL or guest alike, and a guest is a
 * real `auth.uid()` (`SPECS.md` §1). **So `prd/85` q4's stated cost, "a logged-out visitor browsing
 * Discover on the web gets the shared bucket", has nobody in it**, and edge case 4 — a shared
 * bucket already exhausted when a legitimate visitor arrives — cannot arise from this app. The one
 * session-less surface, the public share page `app/s/[slug].tsx`, does not browse or search.
 *
 * **So the figure is set by demonstrability rather than by traffic**, and that is the honest
 * derivation: it must stay above zero, because criterion 2 says these proxies stay public and a
 * ceiling of zero would make this one private by arithmetic; and it must be small enough that
 * check `CD`'s `curl` loop reaches the refusal by hand in under a minute. Twenty.
 */
export const ANON_DAILY_MAL_REQUESTS = 20;

/** The bucket string for a caller with no session — one row, shared, by design. */
export const ANON_BUCKET = 'anon';

// ── The arithmetic ─────────────────────────────────────────────────────────────────────────────

/**
 * The search half of a signed-in caller's day: the box, plus the generator.
 *
 * ```
 * box        4/min x 120 min            = 480
 * generator  12 titles x 25 generations = 300
 *                                        ---
 *                                         780
 * ```
 *
 * The two are added rather than maxed because they are independent: a user can refresh their picks
 * all day *and* search by hand, and the generator's searches are made in bursts of up to twelve at
 * concurrency six while the box's are one at a time.
 */
export function dailySearchRequests(): number {
  return (
    SEARCH_SUBMISSIONS_PER_MINUTE * HEAVY_SEARCH_MINUTES_PER_DAY +
    MAX_GENERATED_TITLES * DAILY_FRESH_PICK_CEILING
  );
}

/**
 * The whole of a signed-in caller's daily allowance — **900, derived rather than chosen.**
 *
 * ```
 * search (above)        780
 * cold browse pages     120
 *                      ----
 *                       900
 * ```
 *
 * **Why not rounded to 1000:** the sum is the claim. A round number would be a figure chosen after
 * the fact and dressed as a derivation, which is the thing `CLAUDE.md` forbids ("never read off
 * what the implementation returned"). Every term above is generous in its own right; the generosity
 * belongs in the terms, where it can be argued with, and not in a rounding step at the end.
 */
export function signedInDailyRequests(): number {
  return dailySearchRequests() + COLD_BROWSE_PAGES_PER_DAY;
}

/**
 * The bucket a caller's allowance is counted against.
 *
 * `user:<uuid>` for anyone presenting a real session, one shared `anon` row for everyone else.
 * **Guests get their own bucket like any other account** — `SPECS.md` §1 makes a guest a real
 * `auth.uid()` with full read/write, and `prd/85` q4 preserves that parity deliberately rather than
 * letting guest mode degrade into a second class on this one screen.
 *
 * The prefix is what keeps the two name spaces from colliding: without it, an `anon` bucket and a
 * (impossible, but free to exclude) user whose id is the string `anon` would share a row.
 */
export function quotaBucket(userId: string | null): string {
  return userId === null ? ANON_BUCKET : `user:${userId}`;
}

/**
 * The daily ceiling that applies to a caller.
 *
 * Takes the id rather than the bucket so that the two decisions — what you are counted as, and how
 * much you get — cannot be made from different readings of the same request.
 */
export function dailyCeiling(userId: string | null): number {
  return userId === null ? ANON_DAILY_MAL_REQUESTS : signedInDailyRequests();
}

/**
 * Whether a branch's response may be served from, and written to, the shared cache.
 *
 * `search` is the one that may not, and it is not a matter of cost: a cached search would be
 * **wrong** rather than cheap, being per-submission and user-specific. Three mechanisms say so and
 * this is the third — the client's `CacheableBrowseQuery` has no `SEARCH` member (a type-level
 * fact), `api_cache_key_shape` cannot spell a `search` key (a database fact), and this is the
 * handler's own. Deliberately redundant: each of the three is reachable without the others.
 */
export function isCacheableBranch(type: string): boolean {
  return type === 'season' || type === 'ranking';
}
