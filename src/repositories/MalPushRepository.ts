// Pushes local Plan to watch / Watched / Currently watching statuses to the signed-in user's own
// MAL list — SPECS.md §8, the app's one and only write path. Everything else in this app reads
// from MAL and writes only to its own Postgres rows; this is a separate, explicit,
// user-confirmed action, never
// run automatically (no background task, no auto-trigger on status change).
//
// Phase 8: the actual per-entry PUTs happen inside the mal-push Edge Function, rather than this
// device firing N concurrent PUTs directly at MAL — see supabase/functions/mal-push.
// buildPushTargets (which entries get pushed, and as what) stays client-side domain logic,
// unchanged.
//
// Plan 55 step 3 (`prd/41`): that is now *several* calls rather than one, because a single call
// carrying every target cannot finish inside Supabase's 150-second request idle timeout at this
// user's own library size. The chunk loop below is what bounds each invocation **by construction**;
// PUSH_CHUNK_SIZE's comment carries the derivation.
import { callMalPush } from '@/api/edgeFunctions';
import { buildPushTargets, type PushStatus } from '@/domain/malPush';
import { getAllSeriesOnce } from './AnimeRepository';

const STATUS_TO_MAL: Record<PushStatus, 'plan_to_watch' | 'watching' | 'completed'> = {
  PLAN_TO_WATCH: 'plan_to_watch',
  WATCHING: 'watching',
  COMPLETED: 'completed',
};

export type PushProgress =
  | { kind: 'PUSHING'; completed: number; total: number }
  | { kind: 'DONE'; updated: number; failed: number };

/**
 * A push that began and then stopped — plan 55 step 4 (`prd/41` q2).
 *
 * It exists so the count survives the throw. Before the chunk loop there was nothing to carry:
 * `updated`/`failed` only ever reached the client on the success path, so a push that died partway
 * left no record anywhere of how far it got — not in Postgres, not in the response, not on screen,
 * which is why the screen had nothing truer to say than "your list wasn't changed".
 *
 * **`updated` is entries MAL confirmed, not chunks sent.** Targets in the chunk that threw are
 * unknown to the client and are counted nowhere: the function is **not** torn down when the client
 * disconnects (`docs/research/supabase-edge-function-limits.md`), so some of them may well have
 * landed. Counting them either way would be a claim this side cannot make — the same rule
 * `syncResult.ts`'s `stoppedEarly` follows for series the sweep never reached.
 *
 * `reason` is the original error, untouched, so the screen can still ask `isMalNotLinkedError` /
 * `userFacingMessage` about it. This class carries numbers and nothing else; the wording is
 * `src/domain/pushResult.ts`'s. Named `reason` rather than `cause` to stay clear of `Error`'s own
 * ES2022 `cause` property.
 */
export class PushInterruptedError extends Error {
  readonly updated: number;
  readonly total: number;
  readonly reason: unknown;

  constructor(updated: number, total: number, reason: unknown) {
    super(`Push interrupted after ${updated} of ${total} entries.`);
    this.name = 'PushInterruptedError';
    this.updated = updated;
    this.total = total;
    this.reason = reason;
  }
}

/**
 * How many targets one mal-push invocation is allowed to carry — plan 55 step 3.
 *
 * **Derived on paper from docs/research/supabase-edge-function-limits.md, not measured and not
 * guessed.** Three facts from that reading and from malProxy.ts, and one arithmetic step:
 *
 *  1. The binding ceiling is the **150 s request idle timeout** — the same on free and paid, armed
 *     when the worker takes over, and reset by nothing. mal-push sends no bytes until its loop
 *     ends, so the *whole* invocation must finish inside it. (Not the 400 s wall clock, which is
 *     plan-split, and not the 2 s CPU budget, which excludes async I/O.)
 *  2. Each PUT is capped at **20 s** by `REQUEST_TIMEOUT_MS` in supabase/functions/_shared/
 *     malProxy.ts, so the worst case a single target can cost the loop is 20 s, not MAL's average.
 *  3. Before the loop, mal-push spends an auth read plus `getValidMalAccessToken`. Budget **30 s**
 *     for that preamble.
 *
 *  Worst case per invocation = 30 s + C × 20 s < 150 s  ⇒  C < 6. C = 6 lands exactly on 150 s
 *  with no margin, so **C = 5**: 30 + 100 = 130 s, a 20 s margin against the only deadline that
 *  matters. At the dialog's own N of 50–200 that is 10–40 invocations, each bounded whatever MAL's
 *  latency does — which is the point. A chunk sized off MAL's *typical* 0.5 s/PUT would be a guess
 *  that happens to hold, and `prd/41`'s batching answer was chosen over a cap precisely because
 *  "bounded by construction" beats "bounded by a number nobody derived" (plan 46's lesson).
 *
 * **The one term this derivation cannot bound — and plan 79 found this paragraph wrong twice about
 * what it is.** It used to read "malAuth.ts's token refresh `fetch` carries no AbortSignal at all,
 * so a hung MAL token endpoint can consume the whole 150 s by itself, before the first PUT". Two
 * errors, both measured at plan 79's sign-off (prd/65): that `fetch` was the **authorization-code
 * exchange**, not a refresh, and it is **not in this path at all** — `postToken`'s only caller is
 * `exchangeAuthorizationCode`, reached only by `mal-oauth-callback`. It is bounded now anyway (plan
 * 79 step 5 routes it through malProxy's 20 s `timedFetch`).
 *
 * **The term in front of this loop is the token refresh, which happens in Postgres — and it IS
 * bounded, which is the correction this paragraph has now had twice.**
 * `getValidMalAccessToken` calls the RPC `mal_refresh_token_if_needed`, and that function makes
 * MAL's token call itself, inside one transaction, via `extensions.http_post`. This comment used to
 * end "so the 30 s preamble above remains an **assumption** rather than a bound", reasoning from
 * the fact that no `http_set_curlopt` appears anywhere in supabase/migrations/. **The premise holds;
 * the inference did not.** docs/research/pgsql-http-timeout.md (2026-12-06) measured the default at
 * **5000 ms**, hardcoded in C rather than carried by the GUC — and `http.timeout_msec` defaults to
 * `0` meaning "do not override", so reading the GUC alone concludes "unbounded" and is wrong.
 * `service_role`'s inherited **8 s** `statement_timeout` bounds the whole statement on top of that,
 * blocking curl call included, because Postgres' timeout handler ends in `kill(MyProcPid, SIGINT)`
 * and that is the signal the extension hooks.
 *
 * **So the 30 s above is a budget for a term that cannot exceed ~8 s, and is 0 ms on any invocation
 * that does not need a refresh.** No chunk size defends against it and none has to. A migration
 * could still own the figure rather than inherit it, which is why the entry stays in
 * build_plan.md's "What is still owed" — as ownership, not as a safety gap.
 */
const PUSH_CHUNK_SIZE = 5;

/**
 * Runs the push across the whole library, **one bounded mal-push invocation per PUSH_CHUNK_SIZE
 * targets**, accumulating the server's `updated`/`failed` across them and emitting a
 * 'PUSHING' { completed, total } tick per chunk.
 *
 * Why chunked rather than one call: a single invocation carrying every target hits the 150 s idle
 * timeout at this user's own library size, and the 504 that comes back has an **empty body**, which
 * walks past edgeFunctions.ts's UserFacingError branch and lands on the caller's fallback string —
 * `prd/41`'s whole defect. Chunking makes the honest count available for free, because the loop
 * holds the running total on the client where the sentence is written.
 *
 * The PUTs are the same PUTs in the same order as before, and a push that needs one chunk makes one
 * call, so success criterion 6's "zero behaviour change for a successful push" holds.
 *
 * **Per-*batch* ticks are back and per-*entry* ticks are still gone**, which partially reverses a
 * Phase 8 decision and is accepted deliberately (`prd/41`'s Scope).
 *
 * **A failing chunk throws `PushInterruptedError`, carrying the running total** (step 4). From the
 * first `callMalPush` onward every failure is wrapped, which is what lets the screen's *unwrapped*
 * catch still say "nothing was sent": reaching it means the target list itself could not be built.
 * Keep that boundary where it is — `PUSH_NOT_STARTED_MESSAGE`'s truth depends on it.
 */
export async function pushStatusesToMal(onProgress: (p: PushProgress) => void): Promise<void> {
  const allSeries = await getAllSeriesOnce();
  const targets = allSeries.flatMap(buildPushTargets);

  if (targets.length === 0) {
    onProgress({ kind: 'DONE', updated: 0, failed: 0 });
    return;
  }

  const wireTargets = targets.map((t) => ({ malId: t.malId, status: STATUS_TO_MAL[t.status] }));
  let updated = 0;
  let failed = 0;

  onProgress({ kind: 'PUSHING', completed: 0, total: wireTargets.length });
  for (let start = 0; start < wireTargets.length; start += PUSH_CHUNK_SIZE) {
    const chunk = wireTargets.slice(start, start + PUSH_CHUNK_SIZE);
    let result;
    try {
      result = await callMalPush(chunk);
    } catch (e) {
      // The count as of the last chunk the server answered for. Nothing is assumed about this
      // chunk in either direction — see PushInterruptedError's comment.
      throw new PushInterruptedError(updated, wireTargets.length, e);
    }
    updated += result.updated;
    failed += result.failed;
    // `completed` counts targets the server has answered for, not targets sent — so it never runs
    // ahead of what is true, and the last tick equals wireTargets.length exactly.
    onProgress({ kind: 'PUSHING', completed: start + chunk.length, total: wireTargets.length });
  }

  onProgress({ kind: 'DONE', updated, failed });
}
