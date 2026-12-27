// Searching within the genre filter's own list — plan 38 step 2a.
//
// **Plan 38's PRD was deleted 2026-11-23**, its last checks (L and M) having cleared. The Q
// numbers and criteria cited below resolve with
// `git show 5cb3e21:prd/22-genre-dialog.md`, its final revision.
//
// Pure, and in `src/domain/` rather than inside the dialog, for the usual reason: the threshold at
// which the box appears and the wording of "nothing matched" are both decisions the PRD made, and a
// decision that lives inside a component can only be checked by looking at it.
//
// The whole feature is substring matching over strings already in hand. No MAL call, no new data,
// no cache key — `genreOptions` is derived from series the screen already has — so guardrails #3
// and #6 are not in play here at all.

/**
 * Whether the genre list is long enough to deserve a search box — plan 38 Q1, answered: only
 * above a threshold.
 *
 * **10, and the number comes from the box rather than from taste.** `styles.dialogScrollArea` caps
 * the list at 400px and owed check J measured a genre row at ~52px (a 158px box held 3 rows), so
 * the list starts scrolling at about row 8 and 10 is the first round number safely past it. Below
 * that the list is fully visible and a search box would be a control for a problem the user does
 * not have — and it would break the short-list shape check J just measured, which is a box that
 * shrinks to its content.
 */
export const GENRE_SEARCH_MIN_OPTIONS = 10;

export function showsGenreSearch(genreCount: number): boolean {
  return genreCount >= GENRE_SEARCH_MIN_OPTIONS;
}

/**
 * The genres a query leaves visible — case-insensitive substring, and nothing cleverer.
 *
 * **Selection is deliberately not consulted** (plan 38 Q3): a selected genre excluded by the query
 * is filtered out like any other, because the alternative — pinning selected rows above the
 * results — is a visibly different list shape, and criterion 3 wants an empty query to give back
 * exactly the dialog that exists today. The selection itself survives; only the row is gone, and
 * the button's "N genres" is what says so.
 *
 * An empty or whitespace-only query returns the input **array identity unchanged**, not a copy.
 * `GenreFilterControl` maps over this, and the screen's stale-selection effect depends on
 * `genreOptions`, so handing back a fresh array on every keystroke-free render is the kind of thing
 * that turns a no-op into a re-render — the same `Object.is` bail-out
 * `recommend.tsx`'s stale-selection effect already relies on.
 */
export function filterGenres(genres: string[], query: string): string[] {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) return genres;
  return genres.filter((g) => g.toLowerCase().includes(needle));
}

/**
 * What the dialog says when a query matches no genre — plan 38 criterion 4.
 *
 * **It quotes the query**, which is check 27's rule ("name what emptied them") applied to the one
 * list that check did not cover. A bare "No genres" would leave the user looking at a list they
 * cannot see the cause of, which is the exact failure check 27 exists to prevent on the other
 * three lists.
 *
 * Returns null when there is nothing to explain, so the caller renders the list or this, never
 * both.
 */
export function genreSearchEmptyMessage(visibleCount: number, query: string): string | null {
  const trimmed = query.trim();
  if (visibleCount > 0 || trimmed.length === 0) return null;
  return `No genre matches "${trimmed}".`;
}
