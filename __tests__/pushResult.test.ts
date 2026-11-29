// src/domain/pushResult.ts — what the Export action says, plan 55 step 4 (`prd/41` q2).
//
// **Every expectation here is derived on paper from the two assembly rules, never read off what
// the implementation returned** (`build_plan.md`'s rule, and CLAUDE.md's). The rules are small
// enough to apply by hand:
//
//   COMPLETE     →  `Exported {updated} to MyAnimeList`, plus `, {failed} failed` when failed > 0.
//                   No trailing period, byte-identical to what the button said before this plan.
//   INTERRUPTED  →  `Exported {updated} of {total} to MyAnimeList before the export was
//                   interrupted. ` + the cause sentence, one space between the two.
//
// The bar this file holds is success criterion 1: **no sentence on this path may claim the list was
// unchanged**, because mal-push writes as it loops and a dropped connection leaves the function
// running to completion at Supabase. So the forbidden-substring test below is not decoration — it
// is the defect, asserted directly.
import {
  PUSH_INTERRUPTED_FALLBACK,
  PUSH_NOT_STARTED_MESSAGE,
  describePush,
  type PushResult,
} from '@/domain/pushResult';

/** The three cause sentences an interrupted push can actually be handed, so the composed strings
 *  below are the real ones a user reads rather than a placeholder. The first two are
 *  `userFacingMessage`'s own network and session branches, verbatim; the third is this module's
 *  catch-all fallback. */
const NETWORK = "Can't reach the server. Check your connection and try again.";
const SESSION = 'Your session expired. Sign in again to continue.';

describe('describePush — a push that finished', () => {
  // Criterion 6: zero behaviour change for a successful push, down to the wording. Derived from the
  // rule, and these two strings are also what `app/(tabs)/index.tsx` built inline before step 4.
  it('says only the count when nothing failed', () => {
    expect(describePush({ kind: 'COMPLETE', updated: 12, failed: 0 })).toBe('Exported 12 to MyAnimeList');
  });

  it('names the failures when there are some', () => {
    expect(describePush({ kind: 'COMPLETE', updated: 12, failed: 3 })).toBe(
      'Exported 12 to MyAnimeList, 3 failed',
    );
  });

  // The empty push: MalPushRepository short-circuits at zero targets and reports DONE 0/0, and the
  // dialog's Export button is disabled at zero anyway — so this is reachable only if that gate
  // moves. Derived from the rule: failed is 0, so no second clause.
  it('words a zero-target push without a failure clause', () => {
    expect(describePush({ kind: 'COMPLETE', updated: 0, failed: 0 })).toBe('Exported 0 to MyAnimeList');
  });
});

describe('describePush — a push that stopped partway', () => {
  // The three failure kinds the chunk loop can catch. Each expectation is the template with the
  // numbers substituted and the cause sentence appended after one space — done on paper.
  it('leads with the count and ends with the catch-all advice', () => {
    expect(
      describePush({ kind: 'INTERRUPTED', updated: 7, total: 120, causeSentence: PUSH_INTERRUPTED_FALLBACK }),
    ).toBe(
      'Exported 7 of 120 to MyAnimeList before the export was interrupted. Export again to finish the rest.',
    );
  });

  it('leads with the count for a dropped connection too', () => {
    expect(describePush({ kind: 'INTERRUPTED', updated: 45, total: 200, causeSentence: NETWORK })).toBe(
      "Exported 45 of 200 to MyAnimeList before the export was interrupted. Can't reach the server. Check your connection and try again.",
    );
  });

  // The session case is why the count is composed with whatever sentence arrives rather than with
  // one blanket retry line: "export again" is the wrong instruction for someone who has to sign in
  // first, and `userFacingMessage` reaches this branch before the fallback.
  it('keeps the session instruction instead of telling the user to export again', () => {
    const sentence = describePush({ kind: 'INTERRUPTED', updated: 45, total: 200, causeSentence: SESSION });
    expect(sentence).toBe(
      'Exported 45 of 200 to MyAnimeList before the export was interrupted. Your session expired. Sign in again to continue.',
    );
    expect(sentence).not.toContain(PUSH_INTERRUPTED_FALLBACK);
  });

  // Derived, not special-cased: the template takes updated = 0 as it stands. Every shorter phrasing
  // ("nothing was exported") would be a claim about the in-flight chunk the client cannot make,
  // because the function is not torn down when the client disconnects.
  it('still only claims what was confirmed when the first chunk is the one that died', () => {
    expect(
      describePush({ kind: 'INTERRUPTED', updated: 0, total: 120, causeSentence: PUSH_INTERRUPTED_FALLBACK }),
    ).toBe(
      'Exported 0 of 120 to MyAnimeList before the export was interrupted. Export again to finish the rest.',
    );
  });

  // Success criterion 1, asserted as the forbidden claim rather than as a wording preference. The
  // old handler answered every one of these with "Couldn't export to MyAnimeList. Your list wasn't
  // changed." — false in all four, and in the dropped-connection case the push may have fully
  // succeeded.
  it('never says the list was unchanged, in any failure kind', () => {
    const interruptions: PushResult[] = [
      { kind: 'INTERRUPTED', updated: 0, total: 1, causeSentence: PUSH_INTERRUPTED_FALLBACK },
      { kind: 'INTERRUPTED', updated: 7, total: 120, causeSentence: NETWORK },
      { kind: 'INTERRUPTED', updated: 119, total: 120, causeSentence: SESSION },
      { kind: 'INTERRUPTED', updated: 45, total: 200, causeSentence: 'Your MyAnimeList link has stopped working.' },
    ];
    for (const result of interruptions) {
      const sentence = describePush(result);
      expect(sentence).not.toMatch(/wasn't changed|was not changed|nothing was sent|nothing happened/i);
      // And it does say how far it got, which is the whole of what the old string withheld.
      expect(sentence).toContain(`Exported ${result.kind === 'INTERRUPTED' ? result.updated : 0} of`);
    }
  });
});

describe('the two fixed sentences', () => {
  // PUSH_NOT_STARTED_MESSAGE is the one place the app may still say nothing happened, and it may
  // only say it because MalPushRepository wraps every failure from its first callMalPush onward as
  // PushInterruptedError. This asserts the claim is made in exactly one string and that it is the
  // *not-started* one — if a later edit moves that boundary, the sentence becomes false and this is
  // the test that explains why.
  it('confines the "nothing was sent" claim to the push that never started', () => {
    expect(PUSH_NOT_STARTED_MESSAGE).toContain('Nothing was sent to MyAnimeList');
    expect(PUSH_INTERRUPTED_FALLBACK).not.toMatch(/nothing/i);
  });

  // The interrupted fallback has to be an instruction on its own, because it is handed to
  // userFacingMessage as a fallback and composed after a sentence that already ends in a period.
  it('makes the catch-all fallback a standalone instruction', () => {
    expect(PUSH_INTERRUPTED_FALLBACK).toBe('Export again to finish the rest.');
  });
});
