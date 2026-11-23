// src/domain/recoveryLink.ts — plan 21 step 3, D5 steps 1-2.
//
// **Plan 21's PRD was deleted 2026-11-23**; the D-number and the edge case cited below resolve
// with `git show 2bcecd9:prd/11-forgot-password.md`, its final revision.
//
// This is the cheapest coverage in the whole feature and the only coverage of its failure paths.
// Reaching the dead-link state for real means an expired link, a reused link or a forged one, each
// needing a real inbox and a browser; every one of them is a hand-written string here.
//
// Every fragment below is written from the shape Supabase's implicit flow produces, as plan 21's
// Constraints state it (`#access_token=…&refresh_token=…&type=recovery`, plus `error_description`
// on a dead link), rather than from anything the parser returned.
import { MIN_PASSWORD_LENGTH, parseRecoveryFragment } from '@/domain/recoveryLink';

/** A well-formed recovery fragment, as the live flow sends it. */
const LIVE = '#access_token=eyJhb.ACCESS.sig&refresh_token=v1refresh&expires_in=3600&token_type=bearer&type=recovery';

describe('a usable recovery link', () => {
  test('yields both tokens', () => {
    expect(parseRecoveryFragment(LIVE)).toEqual({
      accessToken: 'eyJhb.ACCESS.sig',
      refreshToken: 'v1refresh',
    });
  });

  test('works without the leading hash, since window.location.hash is the only thing that adds it', () => {
    // The screen passes `window.location.hash` straight through, which includes the '#'. Anything
    // else reading this — a test, a future deep-link branch — would not, so both are accepted.
    expect(parseRecoveryFragment(LIVE.slice(1))).toEqual(parseRecoveryFragment(LIVE));
  });

  test('ignores the fields it has no use for', () => {
    // `expires_in` and `token_type` ride along in the real fragment and are the session's
    // business, not ours. Asserted so a future reader does not take their absence as a bug.
    expect(parseRecoveryFragment('#access_token=a&refresh_token=b&type=recovery')).toEqual({
      accessToken: 'a',
      refreshToken: 'b',
    });
  });

  test('percent-decodes, because URLSearchParams is doing the parsing', () => {
    // A token is base64url and needs no decoding, but the parse is generic and this pins which
    // layer owns it — a hand-rolled split on '&' and '=' would not decode and would be a silent
    // difference the day a value carries one.
    expect(parseRecoveryFragment('#access_token=a%2Bb&refresh_token=c%3Dd&type=recovery')).toEqual({
      accessToken: 'a+b',
      refreshToken: 'c=d',
    });
  });
});

describe('every way a link is dead is the same null', () => {
  // One null, matching D5 step 2's single dead-link state: in all of these the user's next move is
  // to ask for another link, and the difference between "expired" and "already used" is not
  // something to make someone read.

  test('an expired or already-used link, which Supabase labels itself', () => {
    // The second use of a one-time link — plan 21's first edge case, and the one whose state must
    // read as "ask for another" rather than as a failure the user caused.
    expect(
      parseRecoveryFragment('#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired'),
    ).toBeNull();
    // `error_description` alone is enough: the two are not always both present.
    expect(parseRecoveryFragment('#error_description=Email+link+is+invalid+or+has+expired')).toBeNull();
  });

  test('a link that is not a recovery link, however complete it looks', () => {
    // Both tokens present and valid-looking, `type` wrong. This is a magic-link or signup
    // confirmation fragment, and treating it as a recovery would hand someone a password form off
    // a link that was never meant to authorize one.
    expect(parseRecoveryFragment('#access_token=a&refresh_token=b&type=magiclink')).toBeNull();
    expect(parseRecoveryFragment('#access_token=a&refresh_token=b&type=signup')).toBeNull();
  });

  test('no type at all', () => {
    // Someone opened /reset-password with a hand-written fragment, or an old link from before the
    // parameter existed. Absence is not recovery.
    expect(parseRecoveryFragment('#access_token=a&refresh_token=b')).toBeNull();
  });

  test('one token without the other', () => {
    // Both or neither: setSession needs the pair, and a session set from an access token with no
    // refresh token would expire mid-flow with nothing able to renew it.
    expect(parseRecoveryFragment('#access_token=a&type=recovery')).toBeNull();
    expect(parseRecoveryFragment('#refresh_token=b&type=recovery')).toBeNull();
  });

  test('an empty token counts as absent rather than as a token', () => {
    // `#access_token=&…` parses to the empty string, which is present as a key and useless as a
    // credential. A truthiness check is what makes these the same answer.
    expect(parseRecoveryFragment('#access_token=&refresh_token=b&type=recovery')).toBeNull();
    expect(parseRecoveryFragment('#access_token=a&refresh_token=&type=recovery')).toBeNull();
  });

  test.each([null, undefined, '', '#'])('%p — no fragment at all', (hash) => {
    // This is also the **native** case, and the reason it is not an error state of its own: the
    // reset target is the web origin on every platform (D2), so there is no `window` to read a
    // hash from on a phone, and the dead-link screen is the honest answer there.
    expect(parseRecoveryFragment(hash)).toBeNull();
  });

  test('a bare query string with no recovery marker', () => {
    // Guards the one shape most likely to be mistaken for valid by a future reader: the right
    // tokens arriving as a *query* string would never reach this function (it is handed
    // `location.hash`), and a fragment carrying only unrelated keys is dead.
    expect(parseRecoveryFragment('#foo=bar&baz=qux')).toBeNull();
  });
});

describe('the stated password rule', () => {
  test('is Supabase\'s own project default, and is only stated', () => {
    // D6: say the rule under the field, let the server apply it. The number is pinned because the
    // screen renders it in a sentence — if it ever disagrees with the dashboard, the sentence is
    // the thing that lied, and nothing else in the app would notice.
    expect(MIN_PASSWORD_LENGTH).toBe(6);
  });
});
