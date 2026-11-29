// What the Export action says when it finishes, and what it says when it does not — plan 55 step 4
// (prd/41-the-export-that-says-nothing-happened.md, q2).
//
// **The defect this file exists to remove.** `app/(tabs)/index.tsx` used to answer every failure on
// this path with *"Couldn't export to MyAnimeList. Your list wasn't changed."* — one string, for
// every way the push can die. But mal-push writes as it loops, so every PUT that returned before
// the invocation ended has already changed the user's real MyAnimeList list. There is no
// transaction, no staging and no rollback, and none is possible: the writes are at MAL. So that
// sentence stated the opposite of what happened, and it needed no crafted input to reach — a
// dropped connection mid-call leaves the function running to completion at Supabase, which means
// the push can succeed **in full** while the client resolves to an error.
//
// It is the worse half of the pair, too: SPECS.md §8:206 justifies exposing this as a single tap on
// the strength of the confirmation dialog, and the dialog's "this will export N entries" is honest.
// A user who then reads "your list wasn't changed" has been told not to go and look.
//
// **Why the wording is here and not in the screen.** The same argument syncResult.ts makes, and the
// screen's own handleSync comment already named this file's absence as the gap: a push now has four
// outcomes with a precedence between them, and a ternary in a screen is where none of that can be
// tested. Plan 55 step 3's chunk loop is what makes the honest count available at all — the client
// drives the chunking, so it holds the running total where the sentence is built.

/** What the chunk loop managed before it stopped, and why it stopped.
 *
 *  `COMPLETE` is every chunk answered for; `INTERRUPTED` is a chunk that threw. There is no third
 *  kind for "never started": nothing was sent in that case, so no count exists and the screen's own
 *  fallback covers it (see `PUSH_NOT_STARTED_MESSAGE`). */
export type PushResult =
  | { kind: 'COMPLETE'; updated: number; failed: number }
  | {
      kind: 'INTERRUPTED';
      /** Entries MAL confirmed. **Not** `updated + failed`: a target MAL refused was not exported,
       *  and "Exported N" has to mean exported. */
      updated: number;
      /** Every target the push set out to send — the same N the confirmation dialog showed. */
      total: number;
      /** What went wrong, already turned into a sentence by `userFacingMessage` (which owns the
       *  network and session branches and the caller's fallback). Passed in rather than classified
       *  here so this module stays pure and `errorMessage.ts` keeps being the one place a caught
       *  error becomes text — `prd/41`'s instruction that `errorMessage.ts` is not imported by the
       *  push path's own module. */
      causeSentence: string;
    };

/**
 * The fallback the screen hands `userFacingMessage` for an **interrupted** push, replacing the false
 * "Your list wasn't changed."
 *
 * **Why "export again" is safe advice and not a guess:** every PUT sets `status` and nothing
 * increments, and §8:205's untouched-field rule means a repeat cannot clobber a score, a date or an
 * episode count. Re-exporting is idempotent, so finishing the job is the correct instruction even
 * when an unknown amount of it already landed.
 *
 * It is the *catch-all* cause only. A network drop or an expired session reach their own sentences
 * inside `userFacingMessage` first, and both of those already end in an instruction of their own —
 * which is why this module composes the count with whatever sentence arrives rather than appending
 * one blanket retry line to all three.
 */
export const PUSH_INTERRUPTED_FALLBACK = 'Export again to finish the rest.';

/**
 * What the screen says when the push failed **before its first chunk was sent** — building the
 * target list threw, so nothing reached MAL.
 *
 * This is the one state in which the app can still say nothing happened, and it can only say it
 * because `MalPushRepository` wraps everything from the first `callMalPush` onward as
 * `INTERRUPTED`: reaching the screen's plain catch therefore *means* no chunk was ever sent. Stated
 * here so a later edit that moves that boundary knows this sentence depends on it.
 */
export const PUSH_NOT_STARTED_MESSAGE = "Couldn't start the export. Nothing was sent to MyAnimeList.";

/**
 * One sentence for the Library's Snackbar.
 *
 * **The two success strings are byte-identical to what the button has always said** —
 * `Exported N to MyAnimeList` and `Exported N to MyAnimeList, M failed`, no trailing period. That
 * is success criterion 6: a push that completes behaves exactly as it did before this plan, down to
 * the wording.
 *
 * **The interrupted sentence leads with the count**, in every one of the three failure kinds the
 * chunk loop can catch, and it never claims anything about the entries it did not hear back about.
 * "Exported 7 of 120" says what was confirmed; the cause sentence says what went wrong and what to
 * do. What it deliberately does **not** do is assert that the remaining 113 were not written —
 * because in the dropped-connection case they may well have been, and success criterion 1 is that
 * every sentence on this path is true of every state it can be reached in.
 *
 * `updated: 0` takes the same wording rather than a special case. "Exported 0 of 120 to
 * MyAnimeList before the export was interrupted" is slightly stiff and it is *true*, where every
 * shorter phrasing ("nothing was exported") would be a claim about the in-flight chunk that the
 * client cannot make.
 */
export function describePush(result: PushResult): string {
  if (result.kind === 'COMPLETE') {
    return result.failed > 0
      ? `Exported ${result.updated} to MyAnimeList, ${result.failed} failed`
      : `Exported ${result.updated} to MyAnimeList`;
  }
  return `Exported ${result.updated} of ${result.total} to MyAnimeList before the export was interrupted. ${result.causeSentence}`;
}
