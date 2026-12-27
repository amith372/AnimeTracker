// What the Library screen's chip row, search box and count lens actually do to the list — the three
// of them at once, which is the part that can be wrong.
//
// Extracted from app/(tabs)/index.tsx by plan 97 step 2 (`prd/97` q3 (a), 2026-12-27), where it was
// a `useMemo` body inside a 680-code-line component and nothing could reach it but a device walk.
// **Step 1 measured the yield before the cut** and this is two of the three functions it found: of
// the screen's nine derivations, four are one-line wrappers over already-tested domain code and
// two are not pure at all, so the genuinely screen-local pure arithmetic was 27 code lines. That
// measurement is written into `build_plan.md`'s plan 97 heading, finding (3).
//
// **Generic over the series shape rather than typed to `Series`.** The filter re-derives a row's
// status under the lens and hands back the row with that status replaced, so it must return the
// caller's own type untouched — `Series` for the Library, and whatever a later caller has. What it
// needs of a row is the four fields `FilterableSeries` names and nothing else, which is the same
// decision `EntryStatusInput` records one file over in seriesStatus.ts.

import {
  deriveScopedSeriesStatus,
  type CountScope,
  type EntryStatusInput,
  type SeriesStatus,
} from './seriesStatus';
import type { ManualStatus } from './types';

/**
 * The Library's status chip, which is the six statuses plus an "All" that is not one of them.
 *
 * Lived in app/(tabs)/index.tsx as a local type until plan 97 step 2 and came here with
 * `countByStatus`, which keys its result by it. `STATUS_FILTER_KINDS` (statusLabel.ts) is the
 * ordered subset the chip row actually draws, and is deliberately a separate thing: this type says
 * what a filter *can* be, that constant says which ones get a chip.
 */
export type StatusFilter = SeriesStatus['kind'] | 'ALL';

/** The minimal shape the filter needs from a library row — not the full domain model. */
export interface FilterableSeries {
  title: string;
  manualStatus: ManualStatus;
  status: SeriesStatus;
  entries: EntryStatusInput[];
}

/** The three things on the Library screen that can hide a row, as one value. */
export interface LibraryFilter {
  /** The status chip, or `ALL` for every status. */
  statusFilter: StatusFilter;
  /** The search box, raw — trimmed and lower-cased here so a caller cannot forget to. */
  searchQuery: string;
  /**
   * The count lens, already resolved to what it *effectively* is. The chip row that sets it only
   * exists on the Watched X/Y tab, so the screen passes `ALL` everywhere else; this function takes
   * the resolved value rather than re-deriving it, because that resolution reads `statusFilter`
   * and one of the two would then be the authority for a decision both make.
   */
  scope: CountScope;
}

/**
 * The rows the Library should draw, given the chip, the query and the lens.
 *
 * **Two passes, and the order matters.** First the chip and the query, which only ever *remove*
 * rows; then the lens, which re-derives what is left and can remove more. Running the lens first
 * would re-derive every row in the library on every keystroke for a result the query then throws
 * away.
 *
 * **Under a narrowed lens the status on each row is replaced, not annotated.** A show with every
 * season watched and one unfinished film reads (and counts as) Watched under "Seasons only", so it
 * leaves the Watched X/Y tab entirely — which is why the second pass filters on the *re-derived*
 * kind rather than the stored one. Purely a view: nothing is written, and `ALL` restores every row
 * and label untouched, because `deriveScopedSeriesStatus('ALL')` is `deriveSeriesStatus`.
 *
 * **The query matches the title and nothing else**, case-insensitively, as a substring. Deliberate:
 * the Library is the user's own list and they are looking for a show they know the name of, which
 * is a different problem from Discover's search (genreSearch.ts) over a catalogue they do not know.
 */
export function filterLibrary<T extends FilterableSeries>(series: readonly T[], filter: LibraryFilter): T[] {
  const query = filter.searchQuery.trim().toLowerCase();
  const matching = series.filter((s) => {
    if (filter.statusFilter !== 'ALL' && s.status.kind !== filter.statusFilter) return false;
    if (query && !s.title.toLowerCase().includes(query)) return false;
    return true;
  });
  if (filter.scope === 'ALL') return [...matching];
  return matching
    .map((s) => ({ ...s, status: deriveScopedSeriesStatus(s.manualStatus, s.entries, filter.scope) }))
    .filter((s) => s.status.kind === 'WATCHED_PARTIAL');
}

/**
 * How many rows each status chip is worth — the "Watching 3" in the chip's own label.
 *
 * **Counted over the whole library, never over the filtered list**, which is what makes the numbers
 * usable: a chip has to say how many rows pressing it would show, and a count of what is on screen
 * already would read 0 for every chip but the one that is pressed.
 *
 * **`ALL` is the length and is set first**, so it is present even for an empty library where no
 * other key is. Every other key is absent rather than 0 when nothing has that status — the chip row
 * reads it as `counts[kind] ?? 0`, so an absent key and a zero are one thing to a caller, and
 * seeding all six would be a second list of the statuses to keep in step with the union.
 *
 * **The lens does not reach these.** The chip row is drawn above the lens' own chips, so a count
 * that moved when the lens moved would relabel the tab the user is standing on.
 */
export function countByStatus(series: readonly { status: SeriesStatus }[]): Partial<Record<StatusFilter, number>> {
  const counts: Partial<Record<StatusFilter, number>> = { ALL: series.length };
  for (const s of series) counts[s.status.kind] = (counts[s.status.kind] ?? 0) + 1;
  return counts;
}
