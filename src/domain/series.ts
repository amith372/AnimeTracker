import type { Arc } from './arcs';
import type { DropReason } from './dropReason';
import { isResolved, type AiringStatus, type EntryKind, type ManualStatus, type SeriesType, type WatchState } from './types';
import type { SeriesStatus } from './seriesStatus';
import type { ProgressHalf, ProgressHalves } from './statusLabel';

export interface SeriesEntry {
  id: string;
  malId: number;
  kind: EntryKind;
  orderIndex: number;
  title: string;
  episodeCount: number;
  watchState: WatchState;
  airingStatus: AiringStatus;
  // Per-arc checkbox state for the one entry that has arcs (see domain/arcs.ts). Null for every
  // other entry in the app.
  watchedArcKeys: string[] | null;
}

/** The fully-assembled, UI-ready view of one tracked show — what the Library/Detail screens render. */
export interface Series {
  id: string;
  title: string;
  coverUrl: string | null;
  genres: string[];
  rootMalId: number;
  type: SeriesType;
  manualStatus: ManualStatus;
  status: SeriesStatus;
  entries: SeriesEntry[];
  newSeasonAvailable: boolean;
  newSeasonAiredAtEpochMillis: number | null;
  liked: boolean;
  // Why the user stopped, or null if they never said — set from the drop sheet and the Add
  // dialog's Dropped path (domain/dropReason.ts). Deliberately *not* cleared when the status moves
  // off Dropped (prd/7-how-far-and-why.md §7 q6): it is a historical verdict, and nothing reads
  // one for a series that is not currently dropped, so a stale reason is inert rather than wrong.
  dropReason: DropReason | null;
  // When the user last confirmed this show's marks read correctly, or null if never — what takes
  // a WATCHED_PARTIAL show out of the reconcile queue (domain/reconcileQueue.ts). Epoch millis
  // for the same reason newSeasonAiredAtEpochMillis is: the row stores a timestamptz, the domain
  // model stores the number it parses to.
  reconcileReviewedAtEpochMillis: number | null;
}

const ONE_YEAR_MILLIS = 365 * 24 * 60 * 60 * 1000;

/**
 * Whether the "New season!" badge is still warranted. A season that aired over a year ago
 * (e.g. sync just hadn't run in a while) shows as a plain "Watched X/Y" instead of "new" — but
 * if we don't know the air date, default to showing it rather than silently hiding a real alert.
 */
export function hasVisibleNewSeasonAlert(series: Series, nowEpochMillis: number = Date.now()): boolean {
  if (!series.newSeasonAvailable) return false;
  if (series.newSeasonAiredAtEpochMillis === null) return true;
  return nowEpochMillis - series.newSeasonAiredAtEpochMillis <= ONE_YEAR_MILLIS;
}

/**
 * Powers the Series Detail screen's section counter — resolved-of-total for **both** halves of the
 * backlog, seasons and movies, because the section it heads lists both. Counting seasons only
 * under a "SEASONS & MOVIES" header was the defect this replaced: ticking a film moved the status
 * pill and left the counter beside it unchanged, and a standalone movie got no count at all.
 *
 * Unlike deriveSeriesStatus's season "X" (the longest *consecutive* run from season 1), both halves
 * here are plain counts — the counter answers "how much of this have I gotten through", not
 * "where's the gap". Hand the result to progressPhrase for the wording, which is what keeps this
 * and the status pill saying the same thing in the same way.
 */
export function entryProgress(entries: SeriesEntry[]): ProgressHalves {
  const half = (kind: EntryKind): ProgressHalf => {
    const of = entries.filter((e) => e.kind === kind);
    return {
      watched: of.filter((e) => isResolved(e.watchState)).length,
      total: of.length,
      // A subset of `watched`, not an addition to it — see ProgressHalf. It exists so a meter can
      // draw "counted as done, but never watched" as its own segment; no wording reads it.
      skipped: of.filter((e) => e.watchState === 'WONT_WATCH').length,
    };
  };
  return { seasons: half('TV_SEASON'), movies: half('MOVIE') };
}

/**
 * Numbers each entry within its own kind (1st season, 2nd season, ... / 1st movie, 2nd movie,
 * ...) so a season/movie list can label a row "Season 2" instead of the series-wide `orderIndex`,
 * which is 0-indexed and, for movies, offset by however many seasons precede them. Entries must
 * already be sorted by `orderIndex` (true both of a tracked Series' entries — see
 * AnimeRepository's `toDomainSeries` — and of a not-yet-tracked ReconcileSeries' entries, which
 * come pre-sorted from grouping), so a single pass in order is enough. Generic over any entry with
 * a `kind`, so both SeriesEntry (Detail screen) and ReconcileEntry (the not-yet-tracked preview
 * screen) can share it.
 */
export function numberEntriesByKind<T extends { kind: EntryKind }>(entries: T[]): { entry: T; kindNumber: number }[] {
  let seasonCount = 0;
  let movieCount = 0;
  return entries.map((entry) => {
    const kindNumber = entry.kind === 'MOVIE' ? ++movieCount : ++seasonCount;
    return { entry, kindNumber };
  });
}

/**
 * The one wording of a numbered entry — "Season 2" / "Movie 1" — for the three screens that list
 * entries (Detail, the not-yet-tracked Preview, Reconcile). It lives here with
 * numberEntriesByKind, which produces the number it takes, for the same reason progressPhrase is
 * shared by the counter and the status pill: three copies of the same ternary are three chances
 * for one screen to name a season differently from the next. Takes the number rather than
 * computing it, since only the caller knows the entry's position in its kind.
 */
export function entryKindLabel(kind: EntryKind, kindNumber: number): string {
  return kind === 'MOVIE' ? `Movie ${kindNumber}` : `Season ${kindNumber}`;
}

/**
 * Which of a series' entries a "watched everything" bulk action should flip to `WATCHED` — the
 * one answer to "what does *all* mean", shared rather than re-decided per screen.
 *
 * Three rules, and the two exclusions are the whole point of this existing as a function:
 *
 *  - **`UNWATCHED` entries are what it flips.** Seasons *and* movies: the dual count is load-bearing
 *    everywhere else in the app, so a button offered as "I've watched everything" that quietly left
 *    the films behind would be the one place it is not, and the series would stay partial after the
 *    action meant to finish it.
 *  - **`WONT_WATCH` is left alone.** A skip is a deliberate decision that already counts as
 *    resolved (see `isResolved`), so overwriting it would turn one tap into the destruction of
 *    several marks the user set by hand, and claim they watched a recap season they chose not to.
 *  - **`WATCHED` is left alone** because there is nothing to do — which is also what makes the
 *    returned length an honest "n entries marked" for the caller to report.
 *
 * Generic over the entry type, like `numberEntriesByKind`, so a caller gets its own objects back
 * and can read whatever else it needs off them (an id to write, a MAL id to expand arcs for).
 */
export function entriesToMarkWatched<T extends { watchState: WatchState }>(entries: readonly T[]): T[] {
  return entries.filter((e) => e.watchState === 'UNWATCHED');
}

/**
 * Whether every defined arc for an entry is checked — the condition setArcWatched uses to decide
 * the underlying entry's real watchState (WATCHED once true). Pure so it's independently testable.
 */
export function allArcsWatched(arcs: Arc[], watchedArcKeys: string[] | null): boolean {
  const watched = new Set(watchedArcKeys ?? []);
  return arcs.length > 0 && arcs.every((a) => watched.has(a.key));
}
