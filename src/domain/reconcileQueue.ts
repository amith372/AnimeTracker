// Which tracked shows still look like they were never fully marked, and in what order to review
// them. The reconcile pass stopped being a one-sitting onboarding gate and became a permanent,
// resumable queue over the real library (prd/5-reconcile-at-scale.md §3 option B), and this is the
// part of it that decides what is in that queue. Pure, so the one thing that can be wrong — which
// shows get nagged about, and which stop — is unit-testable without a screen or a database.
import type { SeriesStatus } from './seriesStatus';

/**
 * The minimal shape the queue needs from a series — deliberately not the full `Series`, for the
 * same reason `EntryStatusInput` is not (seriesStatus.ts): a test should be able to state one row
 * of prd/5-reconcile-at-scale.md §6 without building a whole domain object.
 *
 * It takes the **already-derived** `status` rather than `manualStatus` + entries, because the
 * queue is a view over `deriveSeriesStatus`'s output and never a second opinion on it (the PRD's
 * §4 "explicitly out": status derivation is read, never edited). `Series` satisfies this as-is.
 */
export interface ReconcileQueueInput {
  id: string;
  title: string;
  status: SeriesStatus;
  /** Only the count is read — one entry means there is nothing to be partial about. */
  entries: readonly unknown[];
  /** When the user last confirmed this show reads correctly; null means never. */
  reconcileReviewedAtEpochMillis: number | null;
}

/**
 * Whether one show still wants a look.
 *
 * Three conditions, and each is load-bearing:
 *
 *  - **`WATCHED_PARTIAL`.** A show whose season 1 is marked and whose later seasons are not is
 *    exactly what derivation already calls partial, so the set needs no new derivation to find.
 *    A manual status (Plan, Watching, Dropped, Watched-forgot) is the user having said what this
 *    show is, and is never second-guessed; `WATCHED` has nothing outstanding to ask about.
 *  - **Never reviewed.** `WATCHED_PARTIAL` is also a perfectly normal steady state — you genuinely
 *    are 3 of 5 through something — so without this the counter could never reach zero and every
 *    half-watched show would nag forever. Dismissal is what lets the queue drain; nothing clears
 *    it again, which is why a monthly-sync season landing on a dismissed show does **not** put it
 *    back (§7 q5: `new_season_available` already carries that message, and it is a different one).
 *  - **More than one entry.** A single season, or a standalone movie sitting unwatched on a
 *    plan-to-watch list, reads `0/1` because that is true, not because anything was mismarked —
 *    there is no later season that could have gone unticked. Correcting one entry is a tap on the
 *    Detail screen, not a review pass.
 *
 * A multi-entry show with *nothing* resolved stays in: that is the under-marked years-old list
 * this whole feature is for, and a genuine plan-to-watch import carries MAL's `plan_to_watch` as
 * the `PLAN` manual status, which the first condition already excludes.
 */
export function isQueuedForReconcile(series: ReconcileQueueInput): boolean {
  return (
    series.status.kind === 'WATCHED_PARTIAL' &&
    series.reconcileReviewedAtEpochMillis === null &&
    series.entries.length > 1
  );
}

/** The queue and the number the banner shows — see `reconcileQueue`. */
export interface ReconcileQueue<T> {
  /** Every queued show, in review order. */
  queue: T[];
  /**
   * How many shows still need a look. Always `queue.length`, and returned beside it on purpose:
   * the screen filters this list by its search box before rendering, and the banner's number has
   * to keep counting the whole queue rather than whatever a search left on screen.
   */
  remainingCount: number;
}

/**
 * The library, narrowed to the shows that still want a look, in the order to review them.
 *
 * **Most entries first**, because that is where a mismark costs most: a 5-season show wrongly
 * reading "Watched 1/5" hides four seasons' worth of backlog, while a 2-season one hides one.
 * Ties break on title and then id, so the order is stable across reloads — a queue that reshuffles
 * between sittings is a queue you cannot work through.
 *
 * Generic over the series type so a caller gets its own objects back rather than a projection,
 * the same way `numberEntriesByKind` hands back the entries it was given.
 */
export function reconcileQueue<T extends ReconcileQueueInput>(library: readonly T[]): ReconcileQueue<T> {
  const queue = library.filter(isQueuedForReconcile).sort(
    (a, b) =>
      b.entries.length - a.entries.length ||
      a.title.localeCompare(b.title) ||
      a.id.localeCompare(b.id),
  );
  return { queue, remainingCount: queue.length };
}
