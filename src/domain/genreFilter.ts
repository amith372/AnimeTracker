// What picking two genres *means* — plan 38 step 2b.
//
// **Plan 38's PRD was deleted 2026-11-23**, its last checks (L and M) having cleared. The Q
// numbers and findings cited below resolve with
// `git show 5cb3e21:prd/22-genre-dialog.md`, its final revision.
//
// The filter has always been OR: pick Action and Comedy, see anything tagged either. That was a
// recorded decision, not a default (the comment it replaces in `recommend.tsx` said so in as many
// words), and it was right about one thing and silent about another. OR is the correct *default*,
// because the checkbox list reads as a list of things you are interested in. What it never offered
// was a way to say "both". So this module **adds the second meaning with OR still the default** —
// it does not flip the predicate.
//
// Pure and in `src/domain/` for `CLAUDE.md`'s usual reason, and for one specific to this pair: the
// predicate and the label have to agree about what "one genre selected" means (they are the same
// filter in both modes — plan 38 Q5), and two decisions that must agree are far easier to hold to
// that when they can be checked on paper side by side.
//
// No MAL call and no new data: both functions read `genreOptions`, derived from series the screen
// already has. Guardrails #3 and #6 are not in play.

/**
 * Whether the selected genres must *all* be present, or just one of them.
 *
 * `'ANY'` is today's OR and the default — see `DEFAULT_GENRE_MATCH_MODE`. Spelled as a two-value
 * union rather than a boolean `requireAll` so the call sites read as the control does.
 */
export type GenreMatchMode = 'ANY' | 'ALL';

/**
 * The mode a screen starts in, and returns to when "Clear filters" is pressed (plan 38 Q6).
 *
 * Named rather than written as a bare `'ANY'` at both of those sites: the default and the reset
 * are the same decision, and a second literal is how they come apart.
 */
export const DEFAULT_GENRE_MATCH_MODE: GenreMatchMode = 'ANY';

/**
 * Whether one row's genres satisfy the current selection under the current mode.
 *
 * **The empty-selection short-circuit is load-bearing in both modes.** With nothing selected the
 * filter is off, so every row matches whatever the mode says — which is also why a sticky `'ALL'`
 * cannot strand an empty list behind a cleared selection (plan 38 finding 3). Removing this line
 * would make `'ALL'` with no selection vacuously true by `every`'s own definition but `'ANY'` with
 * no selection match *nothing*, i.e. an empty screen the moment the user cleared their genres.
 *
 * With exactly one genre selected the two modes are the same predicate — `some` and `every` over a
 * one-element selection ask the identical question — which is the equivalence `genreFilterLabel`
 * below is careful not to claim a distinction about.
 */
export function matchesSelectedGenres(genres: string[], selected: string[], mode: GenreMatchMode): boolean {
  if (selected.length === 0) return true;
  // `selected.every(... genres.includes ...)`, not the other way round: "all of the genres I picked
  // are on this show", never "this show has no genre I did not pick". The second reading would
  // reject every show carrying an extra genre, which is almost all of them.
  if (mode === 'ALL') return selected.every((s) => genres.includes(s));
  return genres.some((g) => selected.includes(g));
}

/**
 * How the selection reads on screen — the filter button, and both tabs' empty states.
 *
 * **One string carries the mode everywhere it needs to go** (plan 38 finding 5): the screen feeds
 * this to the genre button, to `activeForYouFilters` (Recommended's empty state) and to
 * `catchUpEmpty`'s single label, so quoting the mode here satisfies check 27's "name what emptied
 * them" on both tabs with no second code path. In `'ALL'` mode an empty list is the *normal*
 * outcome of picking three genres, and "3 genres" alone would not say why nothing matched.
 *
 * **Exactly one genre reads as the plain genre name in both modes** (plan 38 Q5), because the
 * predicate above is making no distinction there — "all of 1 genre" would claim one. So an empty
 * Recommended list with Action selected still reads *Nothing here matches "Action".*, unchanged
 * from today, and with three it reads *Nothing here matches "all of 3 genres".*
 *
 * Lower-case "all of", matching the existing "3 genres": these strings are quoted mid-sentence by
 * `emptyListState` far more often than they are read as a button's own title.
 */
export function genreFilterLabel(selected: string[], mode: GenreMatchMode): string {
  if (selected.length === 0) return 'All genres';
  if (selected.length === 1) return selected[0];
  return mode === 'ALL' ? `all of ${selected.length} genres` : `${selected.length} genres`;
}
