// Why a list on screen is empty — the one place that decides whether an empty list is the user's
// data or the user's filters.
//
// Every list in the app has two ways of being empty and used to name only one of them. The For-you
// list said "No recommendations in this genre" when the *type* or *length* filter was what removed
// the last row; Catch up said the same when nothing was filtered at all. Naming the wrong cause is
// worse than naming none: it sends the user to the one control that will not fix it, and leaves
// the control that will sitting in the filter bar reading normally.
//
// The rule, carried across from the Library's own empty state (app/(tabs)/index.tsx's
// LibraryEmptyState): a list emptied by filters is not a dead end, so it names what is hiding the
// rows and offers the one control that undoes that; a list that is empty on its own merits says so
// and offers nothing, because there is nothing to undo.

/** One active filter, named exactly as the control that set it reads on screen. */
export type ActiveFilterLabel = string | null;

export interface EmptyListState {
  /** What to show. */
  message: string;
  /** Whether a "Clear filters" control belongs beside it — true only when filters are the cause. */
  canClear: boolean;
}

/**
 * Joins the active filters into the phrase that names them.
 *
 * Written out rather than `Intl.ListFormat`'d: the labels are already the app's own strings in one
 * language, and this keeps the expected sentence derivable on paper in the tests.
 */
function joinLabels(labels: string[]): string {
  if (labels.length === 1) return labels[0];
  return `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`;
}

/**
 * The message an empty list should carry, and whether "Clear filters" belongs with it.
 *
 * `anyBeforeFilters` is the list as the pipeline produced it, *before* any filter ran — that is
 * what separates "you have no recommendations yet" from "your filters removed all four of them",
 * and it is the distinction the screens could not previously make because they only ever saw the
 * filtered array. `activeFilters` carries each filter's own on-screen label, or null when that
 * filter is at its default; the labels are quoted back so the sentence points at the control the
 * user can actually press.
 */
export function emptyListState(opts: {
  anyBeforeFilters: boolean;
  /** What the list says when it is empty on its own merits — no filters involved. */
  emptyMessage: string;
  activeFilters: ActiveFilterLabel[];
}): EmptyListState {
  const named = opts.activeFilters.filter((l): l is string => l !== null && l.length > 0);
  // No rows before filtering means the filters are irrelevant whatever they are set to: clearing
  // them would reveal nothing, so offering the button would be a dead control.
  if (!opts.anyBeforeFilters || named.length === 0) {
    return { message: opts.emptyMessage, canClear: false };
  }
  return { message: `Nothing here matches ${joinLabels(named.map((l) => `"${l}"`))}.`, canClear: true };
}
