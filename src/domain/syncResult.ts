// What "Check for new seasons" says when the sweep could not do all of it — plan 64 step 2
// (prd/50-the-sweep-that-cannot-say-it-failed.md).
//
// Before plan 64, every MyAnimeList read failure inside mal-monthly-sync returned `null`, the walk
// read `null` as "no sequel", and the button said **"No new seasons found"** — so a revoked
// MAL_CLIENT_ID, a rate limit, a MAL outage and a genuine "nothing new" were one sentence. Step 1
// taught the function to classify, count and log them; this file is the half that turns those
// numbers into something a person reads.
//
// **Why the wording is here and not in the Edge Function.** CLAUDE.md's Edge-Function convention:
// a function reports what happened, it does not decide what it means. The practical half of that is
// testability — nothing under supabase/functions/ can be imported under Jest (Deno.serve and
// Deno.env.get run at module scope), which is why all four existing Edge Function tests are source
// scans. A sentence built here has its expectations derived on paper in __tests__/syncResult.test.ts.
//
// **The three counts are deliberately not a partition** (`prd/50` finding 2). A series can both
// have new seasons written *and* have had its chain truncated part-way, which is q2(a): the run is
// simultaneously a result and a partial failure for that series. Two counts would have reported one
// such series as two, so there are three, and `seriesIncomplete` says something about a *chain*
// rather than naming a second series.

/** The three failure classes the sweep distinguishes. They differ in what the user should do:
 *  wait (rate-limited), wait (transient), or nothing at all (not-accepting — our own client id or
 *  MAL withdrawing the API, which is guardrail #5's case). */
export type SyncFailureClass = 'rate-limited' | 'not-accepting' | 'transient';

/** Highest-precedence first, and that order is the whole of `worstFailureClass` (finding 4).
 *
 *  One run can produce several classes — a 500 on one series and a 429 on another — and there is
 *  one sentence, so the order had to be fixed somewhere: **rate-limited** first because it is
 *  terminal (it aborted the run, so the result is incomplete by our own choice), then
 *  **not-accepting** because it is total rather than per-series and is the one class a user cannot
 *  act on, so it must not hide behind a transient line, then **transient**. */
const FAILURE_PRECEDENCE: readonly SyncFailureClass[] = ['rate-limited', 'not-accepting', 'transient'];

export interface SyncRunResult {
  /** Series that got at least one newly-discovered season written. */
  seriesWithNewSeasons: number;
  /** Series whose *first* MAL read failed: the sweep never got to ask about sequels at all. */
  seriesUnreachable: number;
  /** Series whose chain was truncated mid-walk. May overlap `seriesWithNewSeasons` by design. */
  seriesIncomplete: number;
  /** Every class seen this run, deduped and in precedence order. Empty means nothing failed. */
  failureClasses: SyncFailureClass[];
  /** A 429 ended the sweep before every eligible series was attempted. The series never reached
   *  are counted nowhere — counting them would be a lie about what was attempted (finding 3) — so
   *  this flag is the only honest way to say the result is not about the whole library. */
  stoppedEarly: boolean;
  /** Accounts whose whole sweep failed — plan 66 q5(a). **Read here and never said aloud**, which
   *  is its sign-off finding 4 rather than an omission: the button sweeps exactly one account, so
   *  this is always 0 or 1 on the only path that builds a sentence, and "1 account couldn't be
   *  checked" would tell a single-account caller about a concept their screen has no notion of. The
   *  count's real consumer is the scheduled run's log line, where accounts are the unit. It is
   *  normalized here anyway so that a reader of a SyncRunResult never has to guess whether the
   *  field survived the wire. */
  accountsFailed: number;
}

/** The function's JSON as it actually arrives, which is not the same thing as the shape above:
 *  **every field but the first may be missing.** Between this client landing and the user deploying
 *  the function, the deployed bundle returns plan 64 step 1's response — `{ seriesWithNewSeasons }`
 *  alone — and a missing count must read as zero rather than reaching a sentence as `undefined` or
 *  `NaN` (`prd/50`'s Constraints; round thirty-one filed exactly this bug against two sibling
 *  proxies). */
export interface RawSyncRun {
  seriesWithNewSeasons?: number;
  seriesUnreachable?: number;
  seriesIncomplete?: number;
  failureClasses?: unknown;
  stoppedEarly?: unknown;
  accountsFailed?: number;
}

/** A count that cannot poison a sentence: anything missing, negative, fractional or not a number at
 *  all reads as 0. */
function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(value);
}

/** Normalizes whatever the function returned into a shape the sentence can be built from.
 *
 *  **An unrecognized class is read as `transient`, never as success.** If a later server version
 *  adds a fourth class, an older client would otherwise drop it, find no classes left, and word the
 *  healthy sentence over a failed run — which is the exact defect this whole plan exists to remove.
 *  Same instinct as the Edge Function's own classifier defaulting to transient when there is no
 *  status to read at all. */
export function readSyncRun(raw: RawSyncRun | null | undefined): SyncRunResult {
  // A value that is present but not an array is wrapped rather than dropped, for the same reason:
  // `failureClasses: 'rate-limited'` is a malformed failure report, not the absence of one, and
  // dropping it would word the healthy sentence over a run that failed.
  const reported = raw?.failureClasses;
  const named: unknown[] = Array.isArray(reported) ? reported : reported == null ? [] : [reported];
  const known = FAILURE_PRECEDENCE.filter((c) => named.includes(c));
  const failureClasses = known.length === 0 && named.length > 0 ? ['transient' as SyncFailureClass] : known.slice();

  return {
    seriesWithNewSeasons: count(raw?.seriesWithNewSeasons),
    seriesUnreachable: count(raw?.seriesUnreachable),
    seriesIncomplete: count(raw?.seriesIncomplete),
    failureClasses,
    stoppedEarly: raw?.stoppedEarly === true,
    accountsFailed: count(raw?.accountsFailed),
  };
}

/** The one class a single sentence names, per `FAILURE_PRECEDENCE`. Null means nothing failed. */
export function worstFailureClass(classes: readonly SyncFailureClass[]): SyncFailureClass | null {
  return FAILURE_PRECEDENCE.find((c) => classes.includes(c)) ?? null;
}

/** What went wrong, named rather than implied. */
const FAILURE_SENTENCE: Record<SyncFailureClass, string> = {
  'rate-limited': 'MyAnimeList is limiting requests right now.',
  'not-accepting': "MyAnimeList isn't accepting requests from this app.",
  transient: "Couldn't reach MyAnimeList.",
};

/** Criterion 2's other half: *whether it is worth retrying*. `not-accepting` is the one class where
 *  the honest answer is no — our client id is wrong or revoked, or the API has been withdrawn, and
 *  no amount of pressing the button changes that. Saying "try again later" there would be the same
 *  kind of false comfort as the "No new seasons found" this plan removes. */
const RETRY_SENTENCE: Record<SyncFailureClass, string> = {
  'rate-limited': 'Try again later.',
  'not-accepting': "Trying again won't help.",
  transient: 'Try again later.',
};

/**
 * One sentence for the Library's Snackbar.
 *
 * **When nothing failed, the two strings are byte-identical to what the button has always said** —
 * `No new seasons found` and `N series have new seasons`, no trailing period, "series" per
 * GLOSSARY.md (which lists "show" under _Avoid_ for the group). That is deliberate: the healthy
 * path is what check `AH` measured, this plan's business is the failure path, and `1 series have
 * new seasons`' verb agreement is a pre-existing wording bug that is not this plan's to fix.
 *
 * **When something failed, the result is never allowed to read as a success with a footnote**
 * (edge case 1, and q1(c)'s branch collapsed into this one function per the sign-off): the failure
 * is the first thing said, and **`No new seasons found` is not said at all.** With three counts
 * there is no way to tell "every series failed" from "a few failed and the rest had nothing new",
 * so the sentence claims neither — what it reports is what was found and what was not checked, and
 * it never rounds a failure to zero.
 *
 * **A run that stopped early with nothing broken gets its own sentence**, and that branch was
 * unreachable until plan 66 step 3: before the budget existed, the only thing that set
 * `stoppedEarly` was a 429, which also put `rate-limited` in `failureClasses` — so a stopped-early
 * run always had a failure to name. A spent budget is **not a failure** (criterion 4), so it must
 * not borrow a failure sentence; and it is **not a clean finish**, so it may not say
 * `No new seasons found`, which would claim something about series the sweep never looked at.
 *
 * **`accountsFailed` is deliberately not read by this function** — plan 66's sign-off finding 4.
 * Only the button reaches a sentence, the button sweeps one account, and an account is not a thing
 * its screen knows about; the series counts already say more about the same failure.
 */
export function describeSyncRun(result: SyncRunResult): string {
  const worst = worstFailureClass(result.failureClasses);
  if (worst === null) {
    if (!result.stoppedEarly) {
      return result.seriesWithNewSeasons > 0
        ? `${result.seriesWithNewSeasons} series have new seasons`
        : 'No new seasons found';
    }
    // Nothing failed and the sweep is still not finished: the clauses reuse the two strings the
    // failure branch already uses for the same two facts, so there is one wording for "the result is
    // not about the whole library" and one for "here is what it did find". With nothing found, the
    // sentence reports only that it stopped — it does not round the unchecked series to zero.
    const stopped = ['The check stopped early.'];
    if (result.seriesWithNewSeasons > 0) stopped.push(`${result.seriesWithNewSeasons} series have new seasons.`);
    stopped.push('Try again later.');
    return stopped.join(' ');
  }

  const parts = [FAILURE_SENTENCE[worst]];
  if (result.stoppedEarly) parts.push('The check stopped early.');
  if (result.seriesWithNewSeasons > 0) parts.push(`${result.seriesWithNewSeasons} series have new seasons.`);
  if (result.seriesUnreachable > 0) parts.push(`${result.seriesUnreachable} series couldn't be checked.`);
  if (result.seriesIncomplete > 0) {
    parts.push(
      result.seriesIncomplete === 1
        ? "1 series wasn't fully checked."
        : `${result.seriesIncomplete} series weren't fully checked.`,
    );
  }
  parts.push(RETRY_SENTENCE[worst]);
  return parts.join(' ');
}
