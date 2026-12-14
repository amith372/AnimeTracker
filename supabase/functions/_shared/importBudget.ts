// What one `mal-import` invocation is allowed to ask for, and the arithmetic that says why — plan
// 79 step 1 / `prd/65-the-bound-above-the-ceiling.md` (q2 (a)).
//
// **Deliberately free of imports and of `Deno.` globals**, exactly like `_shared/pushTargets.ts` and
// `_shared/oauthOrigin.ts`, and for the reason those headers give: it can then be imported and
// EXECUTED by Jest (`__tests__/importBudget.test.ts`) rather than having its source text asserted
// against. That is the whole of why q2 chose this shape over `PUSH_CHUNK_SIZE`'s comment-only form —
// a comment cannot fail. The one assertion only an executing test can make is the **inequality**, so
// raising a cap, the concurrency or the per-request timeout turns a suite red instead of quietly
// re-permitting a request that cannot answer in time.
//
// **What this is: arithmetic over its own constants. What it is NOT: domain logic.** Nothing here
// knows about anime, grouping or statuses (`CLAUDE.md`'s "Edge Functions are proxies" rule, criterion
// 8). It also deliberately does **not** import anything client-side: the one cross-boundary fact
// this plan needs — that the cap exceeds `ImportRepository.ts`'s `DETAIL_BATCH_SIZE` — is the
// **test's** to cross and never this module's (`prd/65`'s sign-off, the q5+q2 interaction).
//
// **The defect it exists to remove.** `MAX_IDS_PER_REQUEST` was 100 under the comment *"Bounds how
// much work one request can ask for; the client batches to well under this anyway"*, which is the
// whole of its derivation. Ten workers over 100 ids is ten sequential waves, each able to cost the
// 20 s per-request cap, so the declared bound permitted 200 s of fetching against a 150 s deadline —
// a wire contract certifying as servable a request that cannot possibly answer. Plan 55 found and
// fixed the same defect on the push path (`PUSH_CHUNK_SIZE`); this is the import path.

/**
 * The deadline everything here is derived against: Supabase's **request idle timeout**.
 *
 * Measured for plan 55 and **cited, never re-measured** —
 * `docs/research/supabase-edge-function-limits.md` (read 2026-11-18): identical on the free and paid
 * plans, a deadline on *sending a response*, and nothing resets it. Not the 400 s wall clock and not
 * the 2 s CPU limit, which excludes async I/O — a function that is almost entirely `await fetch`
 * burns wall clock at about a second per second and almost no CPU.
 *
 * **What breaching it looks like, which is why a bound is worth having:** the caller gets a 504 with
 * an **empty body**, and `src/repositories/errorMessage.ts` turns that into the screen's generic
 * fallback sentence. So an import that runs out of time today reports nothing about why.
 */
export const RESPONSE_DEADLINE_MS = 150_000;

/**
 * How much of the deadline is left unspent, so that the worst case is a bound and not a coincidence.
 *
 * 20 s, which is `PUSH_CHUNK_SIZE`'s own margin on the push path — one whole per-request cap in
 * hand. It absorbs what no term here measures: the auth read, the cache select, the write-back
 * upsert, JSON of a few hundred DTOs, and cold-start.
 */
export const SAFETY_MARGIN_MS = 20_000;

/**
 * The preamble each phase pays before its loop starts — **generous, and now known to be generous
 * rather than merely hoped to be.**
 *
 * The list phase begins with `getValidMalAccessToken`, which calls the Postgres RPC
 * `mal_refresh_token_if_needed`; on a refresh **that function makes MAL's token call itself**, inside
 * one transaction, via `extensions.http_post`. `prd/65`'s sign-off recorded that term as a *stated
 * assumption this plan does not discharge*, on the ground that no `http_set_curlopt` appears
 * anywhere in `supabase/migrations/` — that premise is still exactly true, **but the conclusion
 * drawn from it was wrong, and the vendor read settled it the same day
 * (`docs/research/pgsql-http-timeout.md`, 2026-12-06).**
 *
 * **Two independent bounds sit on it, neither of them ours.** pgsql-http's default is **5000 ms** as
 * `CURLOPT_TIMEOUT_MS`, *hardcoded in C* (`http.c`:864-867, byte-identical from `v1.5.0` to
 * `master`) rather than carried by the GUC — and the GUC is the trap, since `http.timeout_msec`
 * defaults to `0` under an `if (g_timeout_msec > 0)` guard, so reading it and stopping concludes
 * "unbounded", the opposite of the truth. Over the whole statement sits `service_role`'s inherited
 * **8 s** `statement_timeout`, which is *not* inert against a blocking `curl_easy_perform`:
 * Postgres' `StatementTimeoutHandler` ends in `kill(MyProcPid, SIGINT)`, the one signal pgsql-http
 * hooks to abort a transfer.
 *
 * **So 30 s is budgeted for a term that cannot exceed ~8 s, with the http call inside it capped at
 * 5 s — conservative, not unsound** — and on most invocations the term is **0 ms**, the function
 * returning the cached token with no network call while it has more than five minutes left. A
 * timeout *raises* (`XX000`), rolling the transaction back and leaving the stored tokens untouched,
 * so the failure direction is fail-safe too.
 *
 * **What a migration here would buy is ownership of the number, not safety** — both bounds are
 * defaults this repo does not set — and it stays a candidate rather than a step
 * (`build_plan.md`'s "What is still owed"). Three facts remain unverified from this machine, all
 * needing SQL or a stopwatch: the live extension version, whether the roles still carry Supabase's
 * documented timeouts, and MAL's own token-endpoint latency — the last being the only one that
 * could show five seconds is too *short*.
 *
 * Used for both phases though the `details` phase's preamble is strictly cheaper — it skips the token
 * RPC entirely (by design: anime details come from MAL's public client-id endpoint) and pays one auth
 * read, one cache select and one upsert. Being conservative on the cheaper side costs nothing and
 * keeps one figure instead of two.
 */
export const PREAMBLE_BUDGET_MS = 30_000;

/**
 * The per-request cap every MAL call already carries — `REQUEST_TIMEOUT_MS` in
 * `supabase/functions/_shared/malProxy.ts`.
 *
 * **Named here rather than imported, and that duplication is q2's accepted cost:** `malProxy.ts`
 * reads `Deno.env` at module scope, so Jest can never import it, and a module Jest can never import
 * cannot be the source of a figure a Jest test has to do arithmetic with.
 * **`__tests__/importBudget.test.ts` reads that file as text and asserts the two numbers agree**, the
 * same technique `__tests__/detailFields.test.ts` already uses across this boundary for the two cache
 * versions. The constant is **not** moved here: it would touch all eight MAL-calling functions,
 * against a plan whose scope is two Edge Function files.
 */
export const MAL_REQUEST_TIMEOUT_MS = 20_000;

/**
 * How many MAL requests the `details` phase has in flight at once.
 *
 * **Not raised, and that is a decision rather than an omission** (`prd/65`'s Scope): fitting 100 ids
 * into five waves would mean twenty concurrent requests, and guardrail #3's self-imposed half says
 * never hammer endpoints in tight loops. The cap below comes down instead; the parallelism stays
 * where `mal-import` has always had it.
 *
 * It lives here rather than in `mal-import/index.ts` because criterion 3 requires that **raising it**
 * turns the suite red — which it cannot do if the number the function uses and the number the test
 * does arithmetic with are two different declarations.
 */
export const DETAIL_CONCURRENCY = 10;

/**
 * The most ids one `details` request may ask for — **50, derived rather than chosen.**
 *
 * ```
 * waves(50)  = ceil(50 / 10) = 5     ->  30_000 + 5 * 20_000 = 130_000  <= 130_000   fits
 * waves(60)  = ceil(60 / 10) = 6     ->  30_000 + 6 * 20_000 = 150_000  >  130_000   does not
 * ```
 *
 * **Why 50 and not the next one up**, which is criterion 2's requirement: six waves spends the whole
 * 150 s deadline exactly, leaving nothing for the auth read, the cache select, the write-back or the
 * JSON — so the first wave that is merely slow rather than timed out breaches the deadline and the
 * caller gets the empty-bodied 504. Five waves leave a full per-request cap in hand.
 *
 * **It bounds requests asked for, not distinct work** (`prd/65` edge case 9): `ids` is not
 * de-duplicated, so fifty copies of one id costs five waves of forty-nine cache hits and one fetch.
 * And it is derived from `ids.length` rather than from the cache misses (edge case 3) because the
 * cold-cache case is the one that has to fit — `fetchDetails` is cache-first, so the misses are
 * usually fewer and always unknown at the moment the request is admitted.
 *
 * **It must stay above the client's batch size.** `src/repositories/ImportRepository.ts`'s
 * `DETAIL_BATCH_SIZE` is 25, the function **clamps** with `.slice` rather than refusing (q5 (a)), and
 * a cap below the batch size would therefore truncate every batch silently — ids the client asked for
 * would come back absent, which it reads as "MAL would not serve this" and never asks for again
 * (edge case 8). The test asserts that ordering rather than leaving it to arithmetic two files apart.
 */
export const MAX_IDS_PER_REQUEST = 50;

/**
 * How many entries one page of the user's MAL list asks for.
 *
 * **1000 is the documented maximum for `users/{user_name}/animelist`** — plan 79 step 0, recorded in
 * `docs/research/mal-api-v2-fields.md`'s Appendix A1, verbatim *"The maximum value is 1000."* So
 * `fetchWholeList` was already at the ceiling and this is a record of the fact, not a change.
 *
 * **The page budget below is derived against this number, so it must keep being passed explicitly.**
 * The documented **default is 100**, on every path including this one, so an edit that dropped the
 * parameter would multiply the page count by ten with no error anywhere — the list phase would take
 * ten times as long and the budget below would stop being true. The test pins the `limit` the
 * function actually sends against this constant for exactly that reason.
 */
export const LIST_PAGE_LIMIT = 1000;

/**
 * The most pages the `list` phase will read — **5, derived the same way as the details cap.**
 *
 * ```
 * 5 pages  ->  30_000 + 5 * 20_000 = 130_000  <= 130_000   fits
 * 6 pages  ->  30_000 + 6 * 20_000 = 150_000  >  130_000   does not
 * ```
 *
 * Pages are sequential (each request needs the previous response's `paging.next`), so the worst case
 * is pages times the per-request cap with no concurrency to divide by.
 *
 * **At `LIST_PAGE_LIMIT` that is 5,000 entries**, which is why q3 took its cheap branch: the loop had
 * no budget at any size, and the honest fix for a size no real library reaches is to stop and say so
 * rather than to build a resumable read (which would cost a wire-shape change, a client loop, and a
 * token-bearing request pointed at a client-supplied URL). A 5,000-entry library is its own later
 * PRD, named in `prd/65` q3 (b) so it is not re-invented from scratch.
 */
export const MAX_LIST_PAGES = 5;

/**
 * The worst a `details` request for `ids` ids at `concurrency` in flight can cost.
 *
 * **`waves x the per-request cap`, not `ids x some mean latency`** — `prd/65` edge case 4, and plan
 * 46's lesson as quoted in `PUSH_CHUNK_SIZE`'s own comment: a bound derived from MAL's typical
 * latency is a guess that happens to hold. The governing case is a wave whose ten requests all run
 * to the 20 s cap.
 *
 * `prd/65` q2 names this `worstCaseSeconds`; it is milliseconds here, because every constant beside
 * it is. Throws rather than clamping on a nonsensical concurrency: a `0` would make this `Infinity`
 * and a negative one would make it negative, and both would read as "fits".
 */
export function worstCaseDetailMs(ids: number, concurrency: number): number {
  if (!Number.isInteger(ids) || ids < 0) throw new RangeError(`ids must be a non-negative integer, got ${ids}`);
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new RangeError(`concurrency must be a positive integer, got ${concurrency}`);
  }
  return PREAMBLE_BUDGET_MS + Math.ceil(ids / concurrency) * MAL_REQUEST_TIMEOUT_MS;
}

/**
 * The worst reading `pages` pages of the user's list can cost. The page equivalent of the above, and
 * there is no concurrency term because the loop cannot have one: each page's URL arrives in the
 * previous page's `paging.next`.
 */
export function worstCaseListMs(pages: number): number {
  if (!Number.isInteger(pages) || pages < 0) throw new RangeError(`pages must be a non-negative integer, got ${pages}`);
  return PREAMBLE_BUDGET_MS + pages * MAL_REQUEST_TIMEOUT_MS;
}

/**
 * Whether a worst case leaves the margin intact — the inequality both caps are chosen by, in one
 * place so that neither cap can be re-derived against a different rule.
 */
export function fitsResponseDeadline(worstCaseMs: number): boolean {
  return worstCaseMs <= RESPONSE_DEADLINE_MS - SAFETY_MARGIN_MS;
}
