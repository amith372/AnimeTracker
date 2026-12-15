// Which of two failures a library read is having — plan 72, prd/58-the-refetch-that-takes-the-screen-away.md.
//
// **The defect this exists to remove.** `useLibrary` returned `query.error` raw, with no regard for
// whether `query.data` existed, and four screens gate on it. So a library that had painted
// correctly was replaced by "Couldn't load your library." the moment a *background* refetch failed
// — which is close to the inverse of what the persisted query cache was built for (`CLAUDE.md`'s
// Tech stack: "a cold start paints the last known library and revalidates underneath instead of
// blocking on a round trip"). The revalidation, when it failed, took the paint away.
//
// **Why it is not an edge case.** `src/repositories/realtime.ts` invalidates the library query once
// per foreground, once on every channel rejoin, and every 60 s **while the Realtime channel is
// down** (`UNHEALTHY_POLL_MS`) — and a channel that is down is exactly what a dropped network
// produces. So on a flaky connection the failing refetch is re-attempted every minute, and before
// this module every attempt cost the user their screen. (prd/58's finding 3 describes an
// *unconditional* 60 s timer; plan 65 had already removed that one, and the surviving poll is the
// conditional backstop. The trigger is narrower than the PRD says and fires in precisely the state
// that matters.)
//
// **Why a pure module rather than two lines in the hook** (prd/58 q5 (a)): the rule is a precedence
// decision with four inputs' worth of consequences and one deliberate exception, and in a hook it
// would be readable-as-source but not testable. The same argument `persistedQueries.ts`'s header
// makes for living here.
//
// **This is not offline support and does not move the app towards it** (`CLAUDE.md`'s Rule). It
// decides which of two flags TanStack's observer has *already* computed gets reported; no read is
// served from disk that was not already served from disk, nothing is queued, and no write is
// affected. `PERSISTED_MAX_AGE_MS` still discards a blob over 24 hours old rather than painting
// it, so what this keeps on screen is bounded by that plus the session's own uptime.

/**
 * What a library read knows about itself, as three booleans. Deliberately NOT the query object:
 * the caller reads them off TanStack's result and `isSessionError` off the error, which keeps this
 * module free of both `@tanstack/react-query` and `src/repositories/`.
 *
 * `hasData` is "the query holds a result", not "the result is non-empty" — see `libraryReadVerdict`
 * for why an empty library counts.
 */
export type LibraryReadState = {
  hasData: boolean;
  isError: boolean;
  isSessionError: boolean;
};

/**
 * `SHOW_CONTENT` — report no error; paint whatever the query holds.
 * `REPORT_FAILURE` — report the error; the screens' `LoadFailure` branch takes the screen.
 */
export type LibraryReadVerdict = 'SHOW_CONTENT' | 'REPORT_FAILURE';

/**
 * The precedence rule, in the order the three inputs settle it.
 *
 * 1. **No error at all → `SHOW_CONTENT`.** Nothing to decide.
 * 2. **An expired session → `REPORT_FAILURE`, even with data to paint** (prd/58 q6 (a), edge case
 *    2). This is the one exception and it is deliberate: a session error is not fixed by waiting,
 *    stale content actively hides it, and every write the user then attempts will fail too. Two of
 *    the four gates offer "Go to Account" off the back of it — the only route out — and keeping the
 *    content would withdraw the offer along with the error.
 * 3. **An error with nothing to paint → `REPORT_FAILURE`.** This is the case the four gate comments
 *    were written for, and it is unchanged: a first read that fails leaves `data` undefined, so the
 *    screens still show "Couldn't load your library." with its Retry rather than "Nothing here yet".
 * 4. **An error with something to paint → `SHOW_CONTENT`.** The defect, fixed.
 *
 * **Why an EMPTY library counts as something to paint** (prd/58 q3 (a), its sharpest edge case): a
 * genuinely empty library is `data: []`, which is a *successful* read of zero series, and the user
 * should see "Nothing here yet" whether or not the refresh after it failed — it is true. The
 * alarming case the gate comments name is `data: undefined`, where the sentence would be a lie
 * about a full library, and rule 3 still catches that. The distinction is "did a read succeed",
 * never "did it return rows", which is why this module takes `hasData` and not a count.
 */
export function libraryReadVerdict(state: LibraryReadState): LibraryReadVerdict {
  if (!state.isError) return 'SHOW_CONTENT';
  if (state.isSessionError) return 'REPORT_FAILURE';
  return state.hasData ? 'SHOW_CONTENT' : 'REPORT_FAILURE';
}
