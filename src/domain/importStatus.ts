import { isTickableOnAdd } from './addChoice';
import type { ReconcileEntry } from './reconcileSeries';
import type { ManualStatus, WatchState } from './types';

/**
 * What a single imported MAL list entry means for the app. `completed` doesn't map to a
 * ManualStatus directly — it means "pre-check this entry as watched, let status derive
 * normally" (WATCHED_FORGOT has no MAL equivalent, so it's never produced here).
 */
export type ImportedEntryStatus = { kind: 'COMPLETED' } | { kind: 'MANUAL'; status: ManualStatus };

/** Maps a MAL `list_status.status` value to what it means for a single imported entry. */
export function mapMalListStatus(malStatus: string): ImportedEntryStatus {
  switch (malStatus) {
    case 'completed':
      return { kind: 'COMPLETED' };
    case 'watching':
      return { kind: 'MANUAL', status: 'CURRENTLY_WATCHING' };
    case 'on_hold':
      return { kind: 'MANUAL', status: 'CURRENTLY_WATCHING' };
    case 'dropped':
      return { kind: 'MANUAL', status: 'DROPPED' };
    case 'plan_to_watch':
      return { kind: 'MANUAL', status: 'PLAN' };
    default:
      return { kind: 'MANUAL', status: 'PLAN' };
  }
}

/**
 * What watch state an imported entry gets written with.
 *
 * `completed` on MAL means the user has seen the whole entry, so it ticks — EXCEPT for an
 * arc-tracked entry, whose watch state is derived from its per-arc checkboxes and not stored
 * directly. Without that exclusion an imported-complete One Piece lands as a WATCHED season over
 * twelve unticked arcs, and the first arc tap recomputes the entry from the resulting key set and
 * sends the series *backwards* to unwatched. That is the same lie `isTickableOnAdd` already
 * prevents on the Add path, the reconcile row and the "Mark all" control, so this asks the same
 * question through the same predicate rather than restating the rule — four paths, one rule
 * (prd/28 q5, answered "guard it" rather than "fill the arc set", which would have needed a
 * migration to carry watched_arc_keys through add_series).
 *
 * The cost is deliberate and was signed off as such: someone who finished Bleach years ago imports
 * it unwatched and ticks its arcs by hand once. An arc-tracked entry that is anything other than
 * `completed` needs nothing — it was already UNWATCHED with an empty arc list, which is right.
 *
 * `undefined` means the entry is not on the user's list at all: it reached the import only through
 * the relation closure, so there is nothing to tick.
 */
export function importedWatchState(
  imported: ImportedEntryStatus | undefined,
  entry: Pick<ReconcileEntry, 'malId'>,
): WatchState {
  return imported?.kind === 'COMPLETED' && isTickableOnAdd(entry) ? 'WATCHED' : 'UNWATCHED';
}

/**
 * Collapses each TV-season entry's imported status into the single series-level manual status.
 * Priority: dropped > currently watching > plan (only if nothing is completed) > NONE (let
 * Watched/Watched X/Y auto-derive from the per-entry watched marks). Dropped wins outright,
 * mirroring SPECS.md's rule that a dropped show stays dropped even as new seasons appear.
 */
export function mergeSeriesManualStatus(perSeasonStatuses: ImportedEntryStatus[]): ManualStatus {
  if (perSeasonStatuses.length === 0) return 'NONE';

  const manualStatuses = perSeasonStatuses
    .filter((s): s is { kind: 'MANUAL'; status: ManualStatus } => s.kind === 'MANUAL')
    .map((s) => s.status);
  if (manualStatuses.includes('DROPPED')) return 'DROPPED';
  if (manualStatuses.includes('CURRENTLY_WATCHING')) return 'CURRENTLY_WATCHING';

  const hasCompleted = perSeasonStatuses.some((s) => s.kind === 'COMPLETED');
  if (manualStatuses.includes('PLAN') && !hasCompleted) return 'PLAN';

  return 'NONE';
}
