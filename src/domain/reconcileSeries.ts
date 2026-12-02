import type { DropReason } from './dropReason';
import type { AiringStatus, EntryKind, ManualStatus, SeriesType, WatchState } from './types';

/** One row on the reconcile checklist — a season/movie the user can tick before confirming import. */
export interface ReconcileEntry {
  malId: number;
  kind: EntryKind;
  orderIndex: number;
  title: string;
  episodeCount: number;
  airingStatus: AiringStatus;
  /** Reconcile only ever produces UNWATCHED or WATCHED — "won't watch" is a decision made later,
   * on the Detail screen, not something MAL's list has any equivalent of. */
  watchState: WatchState;
}

/** One grouped show on the reconcile checklist, before it's written to Postgres. */
export interface ReconcileSeries {
  title: string;
  coverUrl: string | null;
  genres: string[];
  rootMalId: number;
  type: SeriesType;
  manualStatus: ManualStatus;
  entries: ReconcileEntry[];
  /** Only populated for Discover results (e.g. "Fall 2024") — import/reconcile leaves this null. */
  seasonLabel?: string | null;
  /** MAL's own rating (0..10) for the root entry, shown on Recommendations cards. Null when MAL
   * hasn't published one (too few scores) rather than 0, so callers don't render a "0.0". */
  rating?: number | null;
  /**
   * Why the user dropped it — any subset of the six codes, when they said so in the Add dialog's
   * Dropped path, carried from there to `add_series` by `toSeriesPayload`
   * (prd/7-how-far-and-why.md §8 step 5; a set rather than one code since plan 40, prd/26).
   *
   * Optional, like the two fields above it: the import and additive-sync paths never set one,
   * since MAL has no equivalent of a reason and never will. `applyAddChoice` is the only thing
   * that fills it, and it always states it — including as `[]`.
   *
   * **Optional here and non-optional on `Series`**, which is not an inconsistency: a
   * `ReconcileSeries` is a show that may never have been asked the question, where a `Series` is a
   * row that has been through the mapping and so has an answer, even if that answer is `[]`.
   */
  dropReasons?: DropReason[];
}

export function mapAiringStatus(malStatus: string | null | undefined): AiringStatus {
  switch (malStatus) {
    case 'currently_airing':
      return 'AIRING';
    case 'not_yet_aired':
      return 'NOT_YET_AIRED';
    default:
      return 'FINISHED';
  }
}
