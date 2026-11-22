// Turns whatever a repository threw into something worth showing a user.
//
// Every write in this app is a network round trip to Postgres now (see CLAUDE.md's "What this is"),
// so failures arrive as Supabase/PostgREST errors whose `message` is written for a developer, not a
// person — "JWT expired", "new row violates row-level security policy for table \"series\"". Those
// were going straight into Snackbars. A raw backend string tells the user nothing they can act on
// and leaks schema details into the UI, so screens call userFacingMessage() instead of reading
// `e.message` directly.

/**
 * An error whose message was deliberately written for the user and should be shown verbatim
 * (e.g. "This show is already in your library."). Everything else is treated as a backend string
 * and replaced with the caller's plain-language fallback — that's the whole point of the class:
 * it's the opt-in marker that says "this text is safe to display".
 */
export class UserFacingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UserFacingError';
  }
}

/** Offline/unreachable, across both platforms: RN's fetch rejects with "Network request failed",
 * browsers with "Failed to fetch" (a TypeError), and PostgREST surfaces its own connection codes.
 * Worth its own message because it's the one failure the user can actually do something about, and
 * with no offline support (deliberate — see CLAUDE.md) it's also the most common one. */
function isNetworkError(e: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  const message = e instanceof Error ? e.message : String(e ?? '');
  return /network request failed|failed to fetch|networkerror|econnrefused|fetch failed/i.test(message);
}

/**
 * An expired/invalid Supabase session. Recoverable only by signing in again, so it earns a
 * different message from a generic failure rather than sending the user to a pointless Retry.
 *
 * Exported because the message it produces tells the user to sign in again, and until plan 22e
 * nothing on screen could: the Library's error branch replaced its own header, taking the ⋯ menu
 * — the app's only route to Account — with it. A screen that can offer that route asks this, so
 * the instruction and the button that carries it out are decided by the same predicate.
 */
export function isSessionError(e: unknown): boolean {
  const code = typeof e === 'object' && e !== null && 'code' in e ? String((e as { code: unknown }).code) : '';
  const message = e instanceof Error ? e.message : String(e ?? '');
  return code === 'PGRST301' || /jwt (expired|is invalid)|invalid (jwt|refresh token)|not authenticated/i.test(message);
}

/**
 * The sentence `mal-import` and `mal-push` both answer with at 403 when the calling account has no
 * `mal_accounts` row — i.e. when the MyAnimeList link has stopped existing.
 *
 * Spelled here, in the client, because nothing can be imported across the Deno/Metro boundary, and
 * pinned against both function sources by `__tests__/malLinkLost.test.ts` so a reworded function
 * cannot silently stop matching. It is a *recognition* key, never shown: what the user reads is
 * MAL_LINK_LOST_MESSAGE below, which says what happened and comes with a way to fix it.
 */
export const MAL_NOT_LINKED_MESSAGE = 'MyAnimeList is not linked to this account.';

/**
 * What the app says when it finds the link gone — plan 52 step 5 (`prd/38` q2's "both" half).
 *
 * The function's own sentence is *accurate* and still the wrong thing to show here: it reads as a
 * configuration fact about an account that never linked, where what actually happened is that MAL
 * refused a refresh token and `mal_refresh_token_if_needed` deleted the row. MAL's refresh tokens
 * last one month, so this is routine rather than exotic. The user had just pressed an action that
 * only appears *because* the app believed the link was live, so the sentence has to say the link
 * changed, and the caller pairs it with a "Link again" action — a notice with nothing attached is
 * the complaint `prd/38` records about the old behaviour.
 */
export const MAL_LINK_LOST_MESSAGE = 'Your MyAnimeList link has stopped working.';

/**
 * Whether a caught error is the 403 above — "this account has no MAL link any more".
 *
 * `includes` rather than equality on purpose: the sentence arrives verbatim through
 * `UserFacingError` on the push and sync paths, but `ImportRepository` wraps a failure as
 * "Error while fetching your list: <message>" before anyone sees it, so an equality test would
 * answer "no" on the one path whose own screen most needs the answer.
 */
export function isMalNotLinkedError(e: unknown): boolean {
  const message = e instanceof Error ? e.message : String(e ?? '');
  return message.includes(MAL_NOT_LINKED_MESSAGE);
}

/**
 * The one place a caught error becomes Snackbar/error-view text.
 *
 * `fallback` is what the user sees for anything unrecognized, so it should name the action that
 * failed in the app's own language ("Could not save your library.") rather than describing the
 * error — the point is that the user never sees the backend's wording.
 */
export function userFacingMessage(e: unknown, fallback: string): string {
  if (e instanceof UserFacingError) return e.message;
  if (isNetworkError(e)) return "Can't reach the server. Check your connection and try again.";
  if (isSessionError(e)) return 'Your session expired. Sign in again to continue.';
  return fallback;
}

/**
 * Whether a non-2xx Edge Function response's `{error: "..."}` body was written for the user.
 *
 * Our functions (supabase/functions/*) follow one convention: a branch that *decided* something
 * went wrong words its own sentence and returns a deliberate status ("MyAnimeList is not linked to
 * this account." at 403, the daily-limit line at 429, "no model key is configured." at 503), while
 * the handler's catch-all returns 500 with `${describeError(e)}` or a raw PostgrestError message —
 * developer text. So the status is the tag, and 500 is the only one that means "do not show this".
 * `__tests__/errorMessage.test.ts` asserts the functions still hold up their half of that.
 *
 * Without this rule, src/api/edgeFunctions.ts went to real trouble to unwrap the body and then
 * every screen's userFacingMessage() threw it away, so four different taste-profile failures (no
 * consent, provider refused, unreachable, not signed in) all read as one generic sentence.
 */
export function isUserFacingEdgeStatus(status: number | undefined): boolean {
  if (status === undefined) return false;
  // 4xx/5xx only: a 2xx or 3xx carrying an `{error}` body isn't a shape our functions produce, and
  // Supabase's own gateway errors (a 404 for an undeployed function, a 546 worker boot failure)
  // don't use our body shape at all, so they fall through to the caller's fallback either way.
  return status >= 400 && status < 600 && status !== 500;
}
