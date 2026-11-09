// Plan 34 step 2 — the ordering §4(f) asks for, as a table.
//
// **Every expected value below is written from `prd/18-consent-before-signup.md`, not read off the
// implementation.** The PRD's success criteria are the source: 1 (no account of any kind before the
// notice is displayed and accepted), 2 (the account keeps the *earliest* acceptance), 3 (the
// existing post-session gate survives as the backstop), 4 (unreadable or empty storage fails toward
// showing the notice). A test written by reading the function under it would record whatever that
// function does and pass the day the ordering breaks.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { consentDestination, type ConsentDestination } from '../src/domain/consentGate';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** The eight combinations, with the destination each one owes, derived from prd/18:
 *
 *   session | device record | account stamp | destination
 *   --------+---------------+---------------+------------
 *   no      | no            | (unknowable)  | notice   — the clause's own case: nothing exists yet
 *   no      | yes           | (unknowable)  | login    — displayed and accepted; carry on to sign up
 *   yes     | no            | no            | notice   — criterion 3's backstop, unchanged
 *   yes     | no            | yes           | app      — today's behaviour for everyone signed in
 *   yes     | yes           | no            | flush    — the acceptance predates the account
 *   yes     | yes           | yes           | app      — criterion 2: must NOT write
 *
 * The two no-session rows are listed twice, once per value of `accountConsented`, because with no
 * session there is no `user_id` to read a row by — the input is not merely irrelevant there but
 * unknowable, and the function must ignore it rather than happen to ignore it.
 */
const TABLE: Array<[boolean, string | null, boolean, ConsentDestination]> = [
  [false, null, false, 'notice'],
  [false, null, true, 'notice'],
  [false, '2026-11-09T10:00:00.000Z', false, 'login'],
  [false, '2026-11-09T10:00:00.000Z', true, 'login'],
  [true, null, false, 'notice'],
  [true, null, true, 'app'],
  [true, '2026-11-09T10:00:00.000Z', false, 'flush'],
  [true, '2026-11-09T10:00:00.000Z', true, 'app'],
];

describe('consentDestination', () => {
  test.each(TABLE)(
    'session=%s deviceAcceptedAt=%s accountConsented=%s -> %s',
    (hasSession, deviceAcceptedAt, accountConsented, expected) => {
      expect(consentDestination({ hasSession, deviceAcceptedAt, accountConsented })).toBe(expected);
    },
  );

  test('covers every combination of its three inputs', () => {
    // The table is the specification, so it being complete is itself worth asserting: 2 x 2 x 2,
    // with no row written twice. A combination missing from the table is a case nobody decided.
    expect(TABLE).toHaveLength(8);
    const seen = new Set(TABLE.map(([s, d, a]) => `${s}|${d === null ? 'none' : 'some'}|${a}`));
    expect(seen.size).toBe(8);
  });

  test('never flushes when the account already carries a stamp', () => {
    // Criterion 2, pulled out of the table because it is the one row whose failure is invisible:
    // markPrivacyConsent() upserts `now`, so a wrong answer here replaces the original consent date
    // with today's, on the very screen that reports that date back to the user.
    for (const deviceAcceptedAt of [null, '', '2026-11-09T10:00:00.000Z', '2020-01-01T00:00:00.000Z']) {
      expect(consentDestination({ hasSession: true, deviceAcceptedAt, accountConsented: true })).toBe('app');
    }
  });

  test('an empty or blank device record means the notice, not consent', () => {
    // Criterion 4. A private window, cleared site data or a half-written record must read as "ask
    // again". The safe direction is the one that costs a tap.
    expect(consentDestination({ hasSession: false, deviceAcceptedAt: '', accountConsented: false })).toBe('notice');
    expect(consentDestination({ hasSession: true, deviceAcceptedAt: '', accountConsented: false })).toBe('notice');
  });

  test('an account signing in for the first time on a fresh device still sees the notice', () => {
    // prd/18's "a second device" edge case, and "an account created before this plan": no local
    // record, no stamp. The pre-session branch shows the notice and the flush then writes what the
    // old gate would have. This is criterion 3 — the plan adds a gate in front and removes none.
    expect(consentDestination({ hasSession: true, deviceAcceptedAt: null, accountConsented: false })).toBe('notice');
  });
});

describe('the flush, as written', () => {
  // Not a unit test: AnimeRepository.ts reaches the Supabase client and AsyncStorage, so it cannot
  // be imported under Jest. Read as source, the way __tests__/shareRepository.test.ts and
  // __tests__/deleteAccount.test.ts read theirs, and for the same reason — the property that
  // matters is one a passing manual check would never catch, because a clobbered consent date
  // looks exactly like a correct one.
  const source = read('src/repositories/AnimeRepository.ts');
  const flush = source.slice(source.indexOf('export async function flushPendingPrivacyConsent'));
  const body = flush.slice(0, flush.indexOf('\n}\n') + 2);

  test('decides through consentDestination rather than testing the conditions itself', () => {
    // One module decides what the pair of records means. A second copy of the rule here is how the
    // two drift apart, and the one that drifts silently is this one.
    expect(body).toContain('consentDestination(');
    expect(body).toContain("!== 'flush'");
  });

  test('writes only on the flush answer', () => {
    // markPrivacyConsent() appears exactly once in the flush, after the guard returns. If it ever
    // moves above that early return, every sign-in overwrites the original consent date.
    const guardAt = body.indexOf("!== 'flush'");
    const writeAt = body.indexOf('await markPrivacyConsent()');
    expect(guardAt).toBeGreaterThan(-1);
    expect(writeAt).toBeGreaterThan(guardAt);
    expect(body.match(/markPrivacyConsent\(\)/g)).toHaveLength(1);
  });

  test('reads the device record rather than trusting a caller-supplied one', () => {
    // The acceptance is a fact about this device, and the gate screen is not where it should be
    // re-derived. The one argument is the account's state, which only the query knows.
    expect(body).toContain('await readDeviceConsentAt()');
    expect(flush.slice(0, flush.indexOf('{'))).toContain('accountConsented: boolean');
  });
});

describe('the device record, as written', () => {
  // Same reason: deviceConsent.ts imports AsyncStorage.
  const source = read('src/repositories/deviceConsent.ts');

  test('a throwing read answers null, never a consent', () => {
    // Criterion 4 at the storage boundary. Storage can be blocked or absent; the whole plan is
    // undone if that reads as "already accepted".
    expect(source).toMatch(/catch\s*\{[^}]*return null;/);
    expect(source).toContain("stored.trim() === ''");
  });

  test('the write is not swallowed', () => {
    // Deliberately unlike the read. A silently failed write means the notice returns every launch
    // with no explanation, and the screen calling it is the one place that can say so.
    const write = source.slice(source.indexOf('export async function recordDeviceConsent'));
    expect(write).not.toContain('catch');
    expect(write).toContain('new Date().toISOString()');
  });

  test('is not keyed per user', () => {
    // There is no user — that is the entire point. A per-user key here would be a record that
    // cannot be written at the moment it is needed.
    expect(source).toContain("'animetracker-privacy-consent'");
    expect(source).not.toContain('userId');
  });
});
