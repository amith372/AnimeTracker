import type { Arc } from './arcs';
import type { DropReason } from './dropReason';
import {
  entryHalf,
  isResolved,
  type AiringStatus,
  type EntryHalf,
  type EntryKind,
  type ManualStatus,
  type SeriesType,
  type WatchState,
} from './types';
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
  // Why the user stopped — any subset of the six codes, set from the drop sheet and the Add
  // dialog's Dropped path (domain/dropReason.ts). Deliberately *not* cleared when the status moves
  // off Dropped (prd/7-how-far-and-why.md §7 q6): it is a historical verdict, and nothing reads
  // one for a series that is not currently dropped, so a stale reason is inert rather than wrong.
  //
  // **A set, as of plan 40 (prd/26)** — it was one code until 2026-11-25, which made six chips
  // behave as a radio group. **`[]` is the one spelling of "they never said"**, and it is always
  // an array here even though Postgres stores NULL for none: q2 kept the database down to a single
  // representation of nothing, and this keeps TypeScript down to one too. The translation between
  // the two lives in `seriesMapping` alone, which is the layer whose whole job it is.
  //
  // **Canonical**: de-duplicated and in `DROP_REASONS` order, guaranteed by
  // `canonicalDropReasons` on every write. Readers may assume it — jsonb containment cannot, and
  // criterion 6 depends on it.
  dropReasons: DropReason[];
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
 *
 * Generic over anything carrying a `kind` and a `watchState`, the same way numberEntriesByKind
 * below is: the share page's payload entries are not `SeriesEntry`s and had a verbatim copy of
 * this counting in `src/repositories/sharedLibraryMapping.ts` until 2026-10-23, in a file whose
 * own header says it derives nothing of its own — so a viewer and the owner could have come to
 * read a half-watched show differently, which is the one thing that file exists to prevent.
 */
export function entryProgress(entries: { kind: EntryKind; watchState: WatchState }[]): ProgressHalves {
  // Partitioned by `entryHalf`, not by a `kind ===` test: an entry of a kind this build does not
  // know would otherwise be counted in neither half and so be invisible in both X/Y counts, which
  // is the same defect as the derivation bug plan 54 step 2 fixed in seriesStatus.ts.
  const half = (which: EntryHalf): ProgressHalf => {
    const of = entries.filter((e) => entryHalf(e.kind) === which);
    return {
      watched: of.filter((e) => isResolved(e.watchState)).length,
      total: of.length,
      // A subset of `watched`, not an addition to it — see ProgressHalf. It exists so a meter can
      // draw "counted as done, but never watched" as its own segment; no wording reads it.
      skipped: of.filter((e) => e.watchState === 'WONT_WATCH').length,
    };
  };
  return { seasons: half('seasons'), movies: half('movies') };
}

/**
 * The whole library's two backlogs, as one pair of resolved-of-total halves — what the Library
 * header's rollup and the share page's subheading are both built from (plan 14 step 3).
 *
 * plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
 * Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
 * landed all five of its steps.
 *
 * **Accumulated within each half and never across them.** A sum over both halves would be the
 * collapse the dual count exists to prevent (DESIGN.md's "Progress — two forms"): a reader given
 * one fraction cannot tell five finished seasons with three outstanding films from a show
 * abandoned half way. Hand the result to `progressPhrase` for the wording, which is what keeps
 * this line and the per-show labels under it saying the same thing in the same way — and which
 * drops an empty half by itself, so a library of only TV series reads "112/180 seasons" with no
 * "0/0 movies" after it.
 *
 * Four decisions, each of which is "do what the share page already does" (plan 14 §5):
 *
 * - **Every show counts, whatever its status.** `manualStatus` is not read and is not in the
 *   parameter type, so a Dropped or Watched-forgot show contributes its marks exactly as they
 *   stand. The share page's rollup does the same, and matching it is the point: the owner and a
 *   stranger reading the same library must be given the same figure. There is a real tension in
 *   that choice — a *per-show* card suppresses the counts phrase for `WATCHED_FORGOT`, because
 *   that status asserts the marks are unknown and "0/2 seasons" would print an unknown as a zero
 *   — but suppression is a per-row decision about a contradiction with the pill beside it, and a
 *   library-wide figure has no pill to contradict. Excluding those shows here would instead make
 *   the total disagree with the share page's, which §5 case 4 names as the one disagreement that
 *   must not exist.
 * - **A plain tally, not the status label's consecutive run.** `entryProgress` per show, summed, so
 *   a show watched out of order (seasons 1 and 3 but not 2) contributes 2 and not 1. The header
 *   answers "how much of this have I got through"; the pill on a row answers "where am I up to".
 *   Same pairing the Detail screen's section counter already makes.
 * - **An empty library returns zeros, not null.** `progressPhrase` then returns "", which is the
 *   caller's cue to render nothing — suppressing a "0 shows ·" above the empty state is the
 *   header's job (§5 case 1), not this function's.
 * - **A library with nothing marked is not empty.** One unwatched five-season show totals 0/5 and
 *   must print (§5 case 2); only a `total` of 0 is nothing to say.
 *
 * `skipped` is summed like the other two and stays a *subset* of `watched`, never a third column
 * to add on (see `ProgressHalf`) — the sum of subsets is a subset of the sum. No wording reads it;
 * it is carried so a library-wide meter could draw "counted as done, but never watched" without a
 * second rollup disagreeing with this one.
 *
 * Structural in its parameter — anything with `entries` carrying a `kind` and a `watchState` — so
 * the Library's `Series` and the share page's `SharedSeries` reach it unchanged, which is what
 * lets the two surfaces share it rather than keep a copy each.
 */
export function libraryTotals(
  series: { entries: { kind: EntryKind; watchState: WatchState }[] }[],
): ProgressHalves {
  const totals: ProgressHalves = {
    seasons: { watched: 0, total: 0, skipped: 0 },
    movies: { watched: 0, total: 0, skipped: 0 },
  };
  for (const show of series) {
    const halves = entryProgress(show.entries);
    for (const half of ['seasons', 'movies'] as const) {
      totals[half].watched += halves[half].watched;
      totals[half].total += halves[half].total;
      totals[half].skipped += halves[half].skipped;
    }
  }
  return totals;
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
    const kindNumber = entryHalf(entry.kind) === 'movies' ? ++movieCount : ++seasonCount;
    return { entry, kindNumber };
  });
}

/**
 * One labelled half of a series' entry list, already numbered within its own kind — what a screen
 * that lists seasons and films under separate headings renders (build_plan.md plan 13).
 *
 * The `half` key and its two values are deliberately the same pair, in the same order, as
 * `MeterHalfKind` in src/domain/progressMeter.ts: the headings below the meter name the same two
 * halves the meter draws tracks for, so a reader can line the two up without translating.
 */
export interface EntryKindGroup<T> {
  half: EntryHalf;
  /** "Seasons" / "Movies" — sentence case, matching src/components/EntryPicker.tsx's group labels. */
  label: string;
  items: { entry: T; kindNumber: number }[];
}

/**
 * Splits a series' entries into its seasons half and its films half, **dropping a half that has
 * nothing in it** (build_plan.md plan 13: "make a toggle here to separate the movies and the
 * series", settled 2026-10-20 as two headed sub-sections rather than a toggle, because a short
 * screen with no pagination has nothing to gain from hiding half its rows behind a control).
 *
 * Seasons first, the same order `progressPhrase` words the counts and `meterTracks` draws them —
 * three places naming the same two halves, so none of them may disagree about which comes first.
 *
 * **An empty half returns no group at all**, which is what lets a caller use `groups.length > 1`
 * as "this series actually has both kinds, so the headings mean something". That matches
 * `progressPhrase` and `meterTracks`, which already drop an empty half rather than wording
 * "0/0 movies" or drawing a flat track: most series have no films and a standalone movie has no
 * seasons, so a lone heading would label a list it excludes nothing from.
 *
 * Numbering runs through `numberEntriesByKind` per group, which is equivalent to numbering the
 * whole list — it counts the two kinds independently either way — so a film still reads "Movie 1"
 * under its own heading rather than restarting at the series' season count. Generic over the entry
 * type for the same reason as its neighbours here: the Detail screen's `SeriesEntry` and the
 * preview screen's `ReconcileEntry` share the wording.
 */
export function groupEntriesByKind<T extends { kind: EntryKind }>(entries: T[]): EntryKindGroup<T>[] {
  const groups: EntryKindGroup<T>[] = [];
  const halves = [
    { half: 'seasons' as const, label: 'Seasons', entries: entries.filter((e) => entryHalf(e.kind) === 'seasons') },
    { half: 'movies' as const, label: 'Movies', entries: entries.filter((e) => entryHalf(e.kind) === 'movies') },
  ];
  for (const { half, label, entries: inHalf } of halves) {
    if (inHalf.length === 0) continue;
    groups.push({ half, label, items: numberEntriesByKind(inHalf) });
  }
  return groups;
}

/**
 * The one wording of a numbered entry — "Season 2" / "Movie 1" — for the five places that list
 * entries (Detail, the not-yet-tracked Preview, Reconcile, the new-shows checklist, and
 * `EntryPicker`). It lives here with
 * numberEntriesByKind, which produces the number it takes, for the same reason progressPhrase is
 * shared by the counter and the status pill: three copies of the same ternary are three chances
 * for one screen to name a season differently from the next. Takes the number rather than
 * computing it, since only the caller knows the entry's position in its kind.
 */
export function entryKindLabel(kind: EntryKind, kindNumber: number): string {
  // Worded off the half rather than off the kind, so a kind added later reads as the half it was
  // assigned in `entryHalf` instead of silently reading "Season n" — `prd/40` measured this very
  // line rendering a third kind as "Season 3" beside an empty tick box.
  return entryHalf(kind) === 'movies' ? `Movie ${kindNumber}` : `Season ${kindNumber}`;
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
