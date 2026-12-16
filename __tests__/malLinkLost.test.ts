// Plan 52 step 5 (prd/38 q2's "both" half) — what the app does when the MyAnimeList link turns out
// to be gone.
//
// **The PRESSED path only. `__tests__/sweepDropout.test.ts` is the other half** (plan 76,
// `prd/62`): the standing state, where nobody pressed anything and the monthly sweep has been
// skipping the account since MAL refused its refresh token. This file was nearly given a neighbour
// called `malLinkLoss.test.ts`; it was renamed before landing, which is the only reason these two
// are told apart by their names rather than by opening them.
//
// The defect was not an error that failed to appear. It was three actions that are only *offered*
// because the app believes MAL is linked, each answering a dead link with the wrong thing: "Check
// for new seasons" said **"No new seasons found"** (runMonthlySync returned 0 for an unlinked
// account, so the worst symptom looked like success), "Export to MyAnimeList" showed mal-push's
// own accurate-but-misleading "not linked to this account" with nothing attached to it, and all
// three stayed in the more-menu afterwards, because useMalLinkStatus is one-shot-per-mount and the
// Library is already focused when a push fails.
//
// Two kinds of assertion, doing different jobs. The first describe is an ordinary unit test of the
// predicate, including the two shapes the message really arrives in. The second reads source text:
// the Edge Functions are Deno and the screens are TSX over a FlatList and a Supabase client, so the
// wiring cannot be imported here — the same constraint __tests__/errorMessage.test.ts works under,
// and the reason the recognition key is pinned against both function sources rather than trusted.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  MAL_LINK_LOST_MESSAGE,
  MAL_NOT_LINKED_MESSAGE,
  UserFacingError,
  isMalNotLinkedError,
  userFacingMessage,
} from '@/repositories/errorMessage';

function source(...parts: string[]): string {
  return readFileSync(join(__dirname, '..', ...parts), 'utf8');
}

describe('isMalNotLinkedError', () => {
  it('recognises the sentence as it arrives from mal-push and the sync gate', () => {
    // Both reach a screen as a UserFacingError, which userFacingMessage shows verbatim — so what
    // the predicate sees is the function's own sentence, unchanged.
    const thrown = new UserFacingError(MAL_NOT_LINKED_MESSAGE);
    expect(userFacingMessage(thrown, 'something else')).toBe(MAL_NOT_LINKED_MESSAGE);
    expect(isMalNotLinkedError(thrown)).toBe(true);
  });

  it('recognises it wrapped, which is how the import path reports it', () => {
    // ImportRepository's describeError is `Error while ${action}: ${e.message}` — written out from
    // that rule rather than copied off a run, so the expectation is derived and not observed.
    const wrapped = new Error('Error while fetching your list: ' + MAL_NOT_LINKED_MESSAGE);
    expect(isMalNotLinkedError(wrapped)).toBe(true);
  });

  it('accepts a bare string, because one screen only ever gets the message', () => {
    // app/onboarding/new-shows.tsx holds `{ kind: 'ERROR', message }` and nothing else: the error
    // object is consumed inside runAdditiveSync.
    expect(isMalNotLinkedError('Error while fetching your list: ' + MAL_NOT_LINKED_MESSAGE)).toBe(true);
    expect(isMalNotLinkedError(MAL_NOT_LINKED_MESSAGE)).toBe(true);
  });

  it('says no to everything else, including the failures it sits beside', () => {
    expect(isMalNotLinkedError(null)).toBe(false);
    expect(isMalNotLinkedError(undefined)).toBe(false);
    expect(isMalNotLinkedError(new Error('Network request failed'))).toBe(false);
    expect(isMalNotLinkedError(new Error('mal-push failed: 503'))).toBe(false);
    // The other 403 in this codebase, which must never be read as a dead MAL link: taste-candidates
    // and taste-profile both answer "The privacy notice has not been accepted for this account."
    expect(
      isMalNotLinkedError(new UserFacingError('The privacy notice has not been accepted for this account.')),
    ).toBe(false);
    // And the app's own sentence is not the recognition key — it is what the key produces.
    expect(isMalNotLinkedError(new Error(MAL_LINK_LOST_MESSAGE))).toBe(false);
  });
});

describe('the dead-link path, over source text', () => {
  // Mutation that must fail this and only this: reword the client's constant. The functions own the
  // wire format and the client only recognises it, so a drift is silent — every dead link would
  // fall through to a generic message and the menu would stay stale, exactly as before.
  it('the recognition key is what both functions actually answer with, at 403', () => {
    for (const fn of ['mal-import', 'mal-push']) {
      const fnSource = source('supabase', 'functions', fn, 'index.ts');
      // The status matters as much as the sentence: isUserFacingEdgeStatus admits anything but a
      // 500, so a developer string at 403 would be shown and this sentence at 500 would be thrown
      // away. __tests__/errorMessage.test.ts owns that rule; this pins these two sites to it.
      expect(fnSource).toContain(MAL_NOT_LINKED_MESSAGE + "' }, 403)");
    }
  });

  // Mutation that must fail this and only this: `throw new UserFacingError(...)` → `return 0`, the
  // pre-step-5 code. Nothing crashes; the button just reports "No new seasons found" about a
  // library it never looked at.
  it('runMonthlySync refuses rather than reporting nothing found', () => {
    const sync = source('src', 'repositories', 'SyncRepository.ts');
    expect(sync).toContain('throw new UserFacingError(MAL_NOT_LINKED_MESSAGE)');
    expect(sync).not.toMatch(/isMalLinked\(\)\)\) return 0/);
  });

  // Mutation that must fail this and only this: drop either `isMalNotLinkedError` branch, so that
  // action falls through to its generic fallback. The user then reads "Couldn't export to
  // MyAnimeList" — true, unactionable, and with all three MAL actions still on offer.
  it("both of the Library's MAL actions route a dead link to one place", () => {
    const library = source('app', '(tabs)', 'index.tsx');
    // Two catches, handleSync's and handlePushToMal's, so two occurrences and a split of three.
    expect(library.split('if (isMalNotLinkedError(e)) reportMalLinkLost();')).toHaveLength(3);
  });

  // Mutation that must fail this and only this: remove `refreshMalLinked()` from the handler. The
  // sentence appears and the menu keeps offering all three actions — the half of this defect that
  // outlives the message, since the Library is already focused and its focus effect will not fire.
  //
  // Plan 55 step 4 gave the handler a parameter, so the slice is anchored on the name alone and the
  // *default* is what pins the sentence. That default is the point: an interrupted push passes its
  // own wording (the count in front of the same sentence), and every other caller must keep getting
  // MAL_LINK_LOST_MESSAGE without asking for it.
  it('the dead-link handler takes the actions away as well as saying so', () => {
    const library = source('app', '(tabs)', 'index.tsx');
    const handler = library.slice(
      library.indexOf('function reportMalLinkLost('),
      library.indexOf('async function handleSync()'),
    );
    expect(handler).toContain('message: string = MAL_LINK_LOST_MESSAGE');
    expect(handler).toContain('setSyncMessage(message)');
    expect(handler).toContain('refreshMalLinked()');
  });

  // Mutation that must fail this and only this: make the Snackbar's action unconditional. Every
  // ordinary message — "No new seasons found", "Exported 12 to MyAnimeList" — would then carry a
  // "Link again" button, which is worse than no notice at all.
  it('the Snackbar offers the fix only for the dead-link message', () => {
    const library = source('app', '(tabs)', 'index.tsx');
    expect(library).toMatch(/action=\{\s*linkLost/);
    expect(library).toContain("label: 'Link again'");
    expect(library).toContain("router.push('/onboarding/account')");
  });

  // Mutation that must fail this and only this: leave the new-shows screen offering Retry. Retry is
  // the one affordance that cannot work here — the next attempt makes the same call and gets the
  // same 403.
  it('the new-shows screen stops offering Retry for a dead link', () => {
    const screen = source('app', 'onboarding', 'new-shows.tsx');
    expect(screen).toContain('isMalNotLinkedError(state.message)');
    expect(screen).toContain('MAL_LINK_LOST_MESSAGE');
    expect(screen).toContain("router.push('/onboarding/account')");
  });
});
