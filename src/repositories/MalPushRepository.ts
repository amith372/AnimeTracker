// Pushes local Plan to watch / Watched / Currently watching statuses to the signed-in user's own
// MAL list — SPECS.md §8, the app's one and only write path. Everything else in this app reads
// from MAL and writes only to SQLite; this is a separate, explicit, user-confirmed action, never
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
 * **The one term this derivation cannot bound, recorded rather than fixed:** malAuth.ts's token
 * refresh `fetch` carries no AbortSignal at all, so a hung MAL token endpoint can consume the whole
 * 150 s by itself, before the first PUT. No chunk size defends against that; it is its own defect
 * and not this step's.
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
 * A failing chunk still throws, exactly as the single call did — the honest "N of M" sentence that
 * uses `updated`/`failed` is step 4's work, not this one's.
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
    const result = await callMalPush(chunk);
    updated += result.updated;
    failed += result.failed;
    // `completed` counts targets the server has answered for, not targets sent — so it never runs
    // ahead of what is true, and the last tick equals wireTargets.length exactly.
    onProgress({ kind: 'PUSHING', completed: start + chunk.length, total: wireTargets.length });
  }

  onProgress({ kind: 'DONE', updated, failed });
}
