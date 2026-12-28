// Why a Discover list is empty — the third cause, and the precedence between all three.
//
// plan 36 step 5 / prd/20-the-types-nobody-groups.md. `src/domain/emptyReason.ts` opens with the
// rule this module exists to keep: **naming the wrong cause is worse than naming none**, because it
// sends the user to the one control that will not fix it. Discover already told two of its empty
// results apart — MyAnimeList returned nothing, or it returned plenty and every row is already in
// the library (plan 22e, `DiscoverState.allTracked`). It had a third it could not name: MAL returned
// results and **none of them is a type this app can turn into a row**.
//
// `groupIntoSeries` builds rows only from the types in `seriesGrouping.ts`'s allowlist, so a
// search for a type outside it returns hits, groups none of them, and used to render "No results for
// X — check the spelling", which blames the user's typing for a limit of the app. That is this repo's own rule
// broken on its own screen.
//
// Pure and count-based on purpose: the four inputs are all any caller has, the decision is a table
// derivable on paper, and the precedence below is the part that would otherwise be re-decided in
// JSX by whoever touches the screen next.

/** Why a Discover list has no rows on screen — or that it has some. */
export type DiscoverEmptyCause =
  /** There are rows to render; no empty state belongs on screen at all. */
  | 'NOT_EMPTY'
  /** MAL returned groupable results, they grouped into rows, and every row is already tracked. */
  | 'ALL_TRACKED'
  /** MAL returned results and not one of them is a type the allowlist admits. */
  | 'NONE_GROUPABLE'
  /** MAL returned nothing — a mistyped search, an empty category. */
  | 'NONE_FOUND';

/**
 * Decides which of the three empty states a Discover list is in, or that it is not empty.
 *
 * The counts, each taken at the one point where it is still knowable:
 * - `shownCount` — rows after the already-tracked filter. What the grid renders.
 * - `groupedCount` — rows before that filter. The only thing that separates "all yours" from the
 *   rest, which is why `DiscoverState` has carried it since plan 22e.
 * - `hitCount` — results MAL's list/search call returned, before any detail call.
 * - `groupableHitCount` — how many of those the allowlist admits, by `isGroupableMediaType`.
 *   Free to compute: `media_type` is already in `mal-discover`'s `BROWSE_FIELDS`, so it rides along
 *   on the list response with no new field and no extra request (guardrail #3, and the PRD's
 *   criterion 3).
 *
 * **The precedence is the substance of this function, and it is the PRD's edge case, not a
 * preference.** A search can be in two states at once — some hits non-groupable *and* every row
 * that did group already tracked — and `emptyReason.ts`'s rule is to name what the user can act on.
 * "Already in your library" is actionable: they own those rows and can go look at them. "This app
 * cannot track that type" is not actionable by anyone but the developer. So **ALL_TRACKED wins**.
 *
 * The last branch is the one that keeps criterion 4 honest in the other direction: groupable hits
 * that produced no rows anyway (a detail call that failed, a `tv` entry grouping dropped) must read
 * as NONE_FOUND and **not** blame media types, or this function would have introduced a second
 * wrong cause while fixing the first.
 */
export function discoverEmptyCause(counts: {
  shownCount: number;
  groupedCount: number;
  hitCount: number;
  groupableHitCount: number;
}): DiscoverEmptyCause {
  if (counts.shownCount > 0) return 'NOT_EMPTY';
  if (counts.groupedCount > 0) return 'ALL_TRACKED';
  if (counts.hitCount > 0 && counts.groupableHitCount === 0) return 'NONE_GROUPABLE';
  return 'NONE_FOUND';
}
