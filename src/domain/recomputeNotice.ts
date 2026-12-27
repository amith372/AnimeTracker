// What the "For you" screen says when a recommendation run fails — and, just as importantly, when
// it says nothing at all.
//
// plan 59 step 1 / prd/45-the-refresh-that-never-comes-back.md. The screen had three failures and
// no sentence for any of them: a `FAILED` event cleared the progress line and wrote nothing in its
// place, a *rejected* run (offline, expired session, any Postgres error) escaped `load()`
// unhandled and left the header's spinner permanently where the refresh button belongs, and a
// first load that rejected sat on "Loading..." forever with no retry. The two paths carry
// different things — an error object on one, a pipeline string on the other — so the decision
// about what the user reads cannot live in either of them. It lives here, is pure, and is tested.
//
// **Pure on purpose, and `cause` arrives already user-facing.** The mapping from a thrown error to
// a sentence happens at the screen's boundary, through `src/repositories/errorMessage.ts`'s
// `userFacingMessage`, because the `FAILED` path has no error to map: its string is built out of
// `e.message` (`DiscoverRepository.ts`:265-267), which is exactly what `errorMessage.ts` exists to
// keep off screen, so that path supplies its own fixed cause instead and the pipeline's text never
// reaches the slot (prd/45 q4a, and the signature the sign-off records).

/**
 * What a list underneath a failed run looks like — the one input that is three states rather than
 * a boolean, and the reason is `prd/45`'s edge case 4 read beside its finding 2.
 *
 * The sign-off named a boolean `hasVisibleList`, defined as *the READY state's own series count,
 * pre-filter*. That is the right condition for the standing clause — a filtered-to-nothing list
 * still **has** a previous list, and filter emptiness has its own `EmptyList` with "Clear
 * filters" — but it cannot also decide the terminal case, because `fetchRecommendations` stores an
 * empty list deliberately and renders it READY. An empty-but-honest
 * READY list and a first load with nothing on screen both have a count of zero, and edge case 4
 * says the first of those must never become an error view. One tri-state says both facts once
 * (decided with the user, 2026-11-29); two booleans would have admitted a combination that cannot
 * occur.
 *
 * - `NONE` — nothing is on screen. The first load, or a Retry press from the ERROR view.
 * - `EMPTY` — a real READY list with no series in it. "Nothing to recommend" is a true answer.
 * - `ROWS` — a READY list with series in it, whatever the filters currently show.
 */
export type VisibleList = 'NONE' | 'EMPTY' | 'ROWS';

/** What the screen does with a failed run. */
export type RecomputeNotice =
  /** Say nothing and change nothing. Nobody asked for this run. */
  | { kind: 'SILENT' }
  /** One line in the notice slot above the list, which stays where it is. */
  | { kind: 'NOTICE'; line: string }
  /** The full-screen ERROR view with its "Try again" — there is no list to protect. */
  | { kind: 'TERMINAL'; message: string };

/**
 * What a **refresh** falls back to when nothing recognizable threw — the `fallback` argument the
 * boundary hands `userFacingMessage` for a run that had a list underneath it.
 *
 * `prd/45` q4a proposed one sentence, "Couldn't refresh — this is the list from last time.", and it
 * is **split in two here** because its second half is conditional and its first half is not. Left
 * whole, an unrecognized failure over a list with rows would read the clause twice (once from the
 * fallback, once from this function), and over an *empty* list it would claim a list from last
 * time that has nothing in it — finding 2's case. So the boundary passes the half that is always
 * true and this function adds the half that sometimes is.
 */
export const REFRESH_FAILED_FALLBACK = "Couldn't refresh.";

/**
 * What a **first load** falls back to instead — the full-screen error view's sentence, above its
 * "Try again".
 *
 * A second constant rather than one shared sentence, because "Couldn't refresh." is simply false
 * on the path that has nothing on screen to refresh: `prd/45`'s criterion 1 is about a cold tab
 * that has never shown a list. Both are only ever read when `userFacingMessage` recognized nothing
 * — offline and an expired session have their own sentences and are the two common failures.
 */
export const LOAD_FAILED_FALLBACK = "Couldn't load your recommendations.";

/**
 * The standing clause about the screen (q4a(a)'s second half): what the user is looking at, given
 * that the refresh they asked for did not replace it.
 *
 * Added only for `ROWS`. Over an `EMPTY` list it would be false, and `NONE` never reaches a notice.
 */
export const LIST_FROM_LAST_TIME = 'This is the list from last time.';

/**
 * Decides what a failed recommendation run shows: nothing, one line above the list, or the
 * terminal error view.
 *
 * Three rules, in this order, and the order is the substance:
 *
 * 1. **No list on screen means the error view, asked for or not.** A first load has nothing to
 *    fall back on, so it reports whether or not the user requested it — criterion 1, and the
 *    behaviour the `FAILED` branch already had for `!keepVisible`. This is the one case where
 *    `requested` is deliberately ignored, and ignoring it is what keeps a cold tab from sitting on
 *    "Loading..." forever.
 * 2. **An unrequested run never speaks** (q3(a)). The staleness recompute `recommend.tsx` makes on arrival
 *    runs underneath a stored list nobody asked to refresh; greeting a user who has just opened
 *    the screen with an error about work they did not ask for is chrome they cannot act on, and the
 *    list they came for is rendered and usable.
 * 3. **A requested run that had a list says so in one line, and the list stays.** `keepVisible`
 *    exists because "the list that is there is still the best answer we have until a better one
 *    arrives" (quoting `recommend.tsx`), so nothing here may replace it — which is why the answer
 *    is a notice rather than the `LoadFailure` component that already exists.
 *
 * The caller renders a `NOTICE` in its **own** state, in the slot `recomputeMessage` shares
 * (`prd/45`'s finding 1): the header shows a spinner for as long as `recomputeMessage` is non-null
 * (`recommend.tsx`'s header branch on `recomputeMessage !== null`), so writing a persistent
 * sentence into that variable would keep a spinner where the refresh button belongs and
 * re-create the symptom this plan exists to remove.
 *
 * Returning a value rather than writing anything is also what makes edge case 1 free: a rejection
 * and a `FAILED` event for the same run both compute a notice, the second writer wins, and no line
 * can be duplicated.
 */
export function recomputeNotice(input: {
  /** Did the user ask for this run? The refresh button and an explicit Retry do; hydration's
   *  staleness recompute does not. */
  requested: boolean;
  /** What is on screen underneath the failure — see `VisibleList`. */
  list: VisibleList;
  /** The sentence the user reads, already mapped for display by the caller. */
  cause: string;
}): RecomputeNotice {
  // Blank is not a sentence. Guarded rather than trusted because the two callers derive `cause`
  // differently — one from `userFacingMessage`, one from a fixed string — and a notice slot
  // holding an empty line is a failure that reports itself as a success. Which substitute depends
  // on the state for the same reason the two constants exist: with nothing on screen, "Couldn't
  // refresh." describes something the user did not do.
  const substitute = input.list === 'NONE' ? LOAD_FAILED_FALLBACK : REFRESH_FAILED_FALLBACK;
  const cause = input.cause.trim() === '' ? substitute : input.cause.trim();
  if (input.list === 'NONE') return { kind: 'TERMINAL', message: cause };
  if (!input.requested) return { kind: 'SILENT' };
  return { kind: 'NOTICE', line: input.list === 'ROWS' ? `${cause} ${LIST_FROM_LAST_TIME}` : cause };
}
