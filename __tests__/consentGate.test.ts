// Plan 34 step 2 — the ordering §4(f) asks for, as a table — and plan 49 step 5, which turns one
// column of that table from a presence test into a version comparison.
//
// **Every expected value below is written from the two PRDs, not read off the implementation.**
// `prd/18-consent-before-signup.md`'s success criteria are the original source: 1 (no account of
// any kind before the notice is displayed and accepted), 2 (the account keeps the *earliest*
// acceptance), 3 (the existing post-session gate survives as the backstop), 4 (unreadable or empty
// storage fails toward showing the notice). `prd/35-an-age-and-a-version.md` adds the rest: q4 (a)
// (an integer version, bumped by a human), q5 (a) (an account at an older version is re-gated and
// the earliest acceptance survives), its criterion 2 (a changed notice is distinguishable from the
// one consented to, with no invented consent for an account that predates the version) and three
// of its edge cases — an account with a stamp and no version, a device record from before the
// format change, and an acceptance given pre-session under one version meeting a later one.
// A test written by reading the function under it would record whatever that function does and
// pass the day the ordering breaks.
//
// **q7 (a)'s second clause lives next door**, in `__tests__/privacyNoticeVersion.test.ts` — the
// test that fails when the version constant moves without the notice text or the other way round.
// It had to wait for plan 49 step 7, which is what rewrote the copy it pins. q7 (b)'s other half,
// pinning §11's three age thresholds, is moot: q2 was answered (d) at sign-off, so no threshold
// reaches user-facing copy at all.
//
// **Plan 49 step 7 also added the device record's own parse** to the bottom of this file. It is the
// only part of this plan's storage format that is a pure function, and it is where criterion 6's
// "a half-written record still reads as absent" is actually held.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  consentDestination,
  CURRENT_PRIVACY_NOTICE_VERSION,
  formatDeviceConsent,
  parseDeviceConsent,
  type ConsentDestination,
} from '../src/domain/consentGate';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** Written relative to the constant rather than as literals, so the table says "behind", "current"
 * and "later" rather than 0, 1 and 2 — the comparison is what is specified, not the number. */
const V = CURRENT_PRIVACY_NOTICE_VERSION;
const BEHIND = V - 1;
const LATER = V + 1;
/** Any non-blank string. The *value* of the device timestamp decides nothing: it is a record of
 * when, and the gate only ever asks whether there is one and which notice it was. */
const WHEN = '2026-11-09T10:00:00.000Z';

type Row = [boolean, string | null, number | null, number | null, ConsentDestination];

/**
 * Every combination of the four inputs: 2 sessions × 7 device records × 4 account versions = 56.
 *
 * The seven device records are the states the two device inputs can really be in, each one a case
 * somebody decided:
 *
 *   (null, null)   absent — no record at all, or storage threw, or it came back empty (prd/18
 *                  criterion 4 makes those the same input on purpose)
 *   ('',   null)   blank — a cleared or half-written record
 *   ('',   V)      a version with no date beside it — half of a structured value, so not an
 *                  acceptance of anything
 *   (WHEN, null)   a record from before step 7's format change: a consent to a version nobody
 *                  recorded, which is BEHIND and not absent (prd/35's second edge case)
 *   (WHEN, BEHIND) a record of an older notice
 *   (WHEN, V)      a record of the notice as it reads now
 *   (WHEN, LATER)  a record written by a newer bundle than the one running
 *
 * The four account versions are null (no version on the row — behind, and *not* "never accepted",
 * which is `privacy_consented_at` being null and is not an input here), BEHIND, V and LATER.
 *
 * **The rule the expectations come from**, stated once so each row can be checked against it:
 * with no session the account is unknowable (there is no `user_id` to read a row by), so the
 * answer is `login` if the device has accepted the notice as it reads now and `notice` otherwise —
 * four identical rows per device state, because the function must *ignore* the account rather than
 * happen to. With a session, an account at V or later answers `app`; an account behind answers
 * `flush` if the device has accepted the current notice and `notice` if it has not.
 */
const TABLE: Row[] = [
  // --- no session: the account is unknowable, so only the device decides ---
  [false, null, null, null, 'notice'],
  [false, null, null, BEHIND, 'notice'],
  [false, null, null, V, 'notice'],
  [false, null, null, LATER, 'notice'],
  [false, '', null, null, 'notice'],
  [false, '', null, BEHIND, 'notice'],
  [false, '', null, V, 'notice'],
  [false, '', null, LATER, 'notice'],
  [false, '', V, null, 'notice'],
  [false, '', V, BEHIND, 'notice'],
  [false, '', V, V, 'notice'],
  [false, '', V, LATER, 'notice'],
  [false, WHEN, null, null, 'notice'],
  [false, WHEN, null, BEHIND, 'notice'],
  [false, WHEN, null, V, 'notice'],
  [false, WHEN, null, LATER, 'notice'],
  [false, WHEN, BEHIND, null, 'notice'],
  [false, WHEN, BEHIND, BEHIND, 'notice'],
  [false, WHEN, BEHIND, V, 'notice'],
  [false, WHEN, BEHIND, LATER, 'notice'],
  [false, WHEN, V, null, 'login'],
  [false, WHEN, V, BEHIND, 'login'],
  [false, WHEN, V, V, 'login'],
  [false, WHEN, V, LATER, 'login'],
  [false, WHEN, LATER, null, 'login'],
  [false, WHEN, LATER, BEHIND, 'login'],
  [false, WHEN, LATER, V, 'login'],
  [false, WHEN, LATER, LATER, 'login'],
  // --- a session: the account answers first, and only a behind account looks at the device ---
  [true, null, null, null, 'notice'],
  [true, null, null, BEHIND, 'notice'],
  [true, null, null, V, 'app'],
  [true, null, null, LATER, 'app'],
  [true, '', null, null, 'notice'],
  [true, '', null, BEHIND, 'notice'],
  [true, '', null, V, 'app'],
  [true, '', null, LATER, 'app'],
  [true, '', V, null, 'notice'],
  [true, '', V, BEHIND, 'notice'],
  [true, '', V, V, 'app'],
  [true, '', V, LATER, 'app'],
  [true, WHEN, null, null, 'notice'],
  [true, WHEN, null, BEHIND, 'notice'],
  [true, WHEN, null, V, 'app'],
  [true, WHEN, null, LATER, 'app'],
  [true, WHEN, BEHIND, null, 'notice'],
  [true, WHEN, BEHIND, BEHIND, 'notice'],
  [true, WHEN, BEHIND, V, 'app'],
  [true, WHEN, BEHIND, LATER, 'app'],
  [true, WHEN, V, null, 'flush'],
  [true, WHEN, V, BEHIND, 'flush'],
  [true, WHEN, V, V, 'app'],
  [true, WHEN, V, LATER, 'app'],
  [true, WHEN, LATER, null, 'flush'],
  [true, WHEN, LATER, BEHIND, 'flush'],
  [true, WHEN, LATER, V, 'app'],
  [true, WHEN, LATER, LATER, 'app'],
];

describe('consentDestination', () => {
  test.each(TABLE)(
    'session=%s at=%s deviceVersion=%s accountVersion=%s -> %s',
    (hasSession, deviceAcceptedAt, deviceAcceptedVersion, accountAcceptedVersion, expected) => {
      expect(
        consentDestination({
          hasSession,
          deviceAcceptedAt,
          deviceAcceptedVersion,
          accountAcceptedVersion,
        }),
      ).toBe(expected);
    },
  );

  test('covers every combination of its four inputs', () => {
    // The table is the specification, so it being complete is itself worth asserting: 2 × 7 × 4,
    // with no row written twice. A combination missing from the table is a case nobody decided.
    expect(TABLE).toHaveLength(56);
    const seen = new Set(
      TABLE.map(([s, at, dv, av]) => `${s}|${at === null ? 'none' : at === '' ? 'blank' : 'when'}|${dv}|${av}`),
    );
    expect(seen.size).toBe(56);
  });

  test('the version is an integer a human can bump', () => {
    // prd/35 q4 (a): not a hash and not a date. The property the gate rests on is that it is
    // ordered and countable, so `V + 1` in this file means "the next notice" rather than an
    // arbitrary other value.
    expect(Number.isInteger(CURRENT_PRIVACY_NOTICE_VERSION)).toBe(true);
    expect(CURRENT_PRIVACY_NOTICE_VERSION).toBeGreaterThanOrEqual(1);
  });

  test('never flushes when the account is already at the current notice version', () => {
    // prd/18 criterion 2 / prd/35 criterion 3, pulled out of the table because it is the one row
    // whose failure is invisible: markPrivacyConsent() upserts `now`, so a wrong answer here
    // replaces the earliest consent date with today's and nothing on any screen shows it.
    for (const deviceAcceptedAt of [null, '', WHEN, '2020-01-01T00:00:00.000Z']) {
      for (const deviceAcceptedVersion of [null, BEHIND, V, LATER]) {
        expect(
          consentDestination({
            hasSession: true,
            deviceAcceptedAt,
            deviceAcceptedVersion,
            accountAcceptedVersion: V,
          }),
        ).toBe('app');
      }
    }
  });

  test('an empty or blank device record means the notice, not consent', () => {
    // Criterion 4. A private window, cleared site data or a half-written record must read as "ask
    // again". The safe direction is the one that costs a tap — and it holds even when a version
    // survived beside the missing timestamp, which is what a partly written structured value looks
    // like (prd/35 criterion 6).
    const blanks: Array<[string, number | null]> = [
      ['', null],
      ['', V],
      ['', LATER],
    ];
    for (const [deviceAcceptedAt, deviceAcceptedVersion] of blanks) {
      expect(
        consentDestination({ hasSession: false, deviceAcceptedAt, deviceAcceptedVersion, accountAcceptedVersion: null }),
      ).toBe('notice');
      expect(
        consentDestination({ hasSession: true, deviceAcceptedAt, deviceAcceptedVersion, accountAcceptedVersion: null }),
      ).toBe('notice');
    }
  });

  test('an account with a stamp and no version reads as behind, not as consenting', () => {
    // prd/35's first edge case, and the migration's own rule: nothing is backfilled, so
    // `privacy_notice_version` is null on every account that predates it. Null must not read as
    // "fine" — that would be the invented consent §4(f) exists to prevent — and it must not read
    // as "never accepted" either, which is a different column and not an input here.
    expect(
      consentDestination({
        hasSession: true,
        deviceAcceptedAt: null,
        deviceAcceptedVersion: null,
        accountAcceptedVersion: null,
      }),
    ).toBe('notice');
    expect(
      consentDestination({
        hasSession: true,
        deviceAcceptedAt: WHEN,
        deviceAcceptedVersion: V,
        accountAcceptedVersion: null,
      }),
    ).toBe('flush');
  });

  test('a device record from before the format change re-gates rather than passing', () => {
    // prd/35's second edge case. One bare ISO string with no version beside it is a consent to a
    // version nobody wrote down, so it is behind: the notice, on both sides of the session.
    expect(
      consentDestination({
        hasSession: false,
        deviceAcceptedAt: WHEN,
        deviceAcceptedVersion: null,
        accountAcceptedVersion: null,
      }),
    ).toBe('notice');
    expect(
      consentDestination({
        hasSession: true,
        deviceAcceptedAt: WHEN,
        deviceAcceptedVersion: null,
        accountAcceptedVersion: null,
      }),
    ).toBe('notice');
  });

  test('the pre-sign-up path compares versions instead of testing presence', () => {
    // prd/35's third edge case, and the reason the `login` branch changed at all: accepted
    // pre-session under an older notice, signs up after a newer one ships. A bare presence test
    // here would make the one path this plan exists to protect the one path that skips the new
    // notice.
    expect(
      consentDestination({
        hasSession: false,
        deviceAcceptedAt: WHEN,
        deviceAcceptedVersion: BEHIND,
        accountAcceptedVersion: null,
      }),
    ).toBe('notice');
    expect(
      consentDestination({
        hasSession: false,
        deviceAcceptedAt: WHEN,
        deviceAcceptedVersion: V,
        accountAcceptedVersion: null,
      }),
    ).toBe('login');
  });

  test('a record of a later notice than this bundle shows counts as accepted', () => {
    // `>=`, not `===`. An older bundle can run against a record written by a newer one — the web
    // build is a static deploy and a native build is whatever is installed — and someone who
    // accepted a *later* notice has not been under-informed. Equality would re-gate them and then
    // write the older version back over the newer one.
    expect(
      consentDestination({
        hasSession: true,
        deviceAcceptedAt: WHEN,
        deviceAcceptedVersion: LATER,
        accountAcceptedVersion: LATER,
      }),
    ).toBe('app');
    expect(
      consentDestination({
        hasSession: false,
        deviceAcceptedAt: WHEN,
        deviceAcceptedVersion: LATER,
        accountAcceptedVersion: null,
      }),
    ).toBe('login');
  });

  test('an account signing in for the first time on a fresh device still sees the notice', () => {
    // prd/18's "a second device" edge case, and "an account created before this plan": no local
    // record, no version. The pre-session branch shows the notice and the flush then writes what
    // the old gate would have. This is criterion 3 — the plan adds a gate in front and removes
    // none.
    expect(
      consentDestination({
        hasSession: true,
        deviceAcceptedAt: null,
        deviceAcceptedVersion: null,
        accountAcceptedVersion: null,
      }),
    ).toBe('notice');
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
    // re-derived. The one argument is the account's state, which only the query knows — a notice
    // version since plan 49 step 5, because "has consented" is no longer a question §14 lets this
    // gate ask.
    expect(body).toContain('await readDeviceConsent()');
    expect(flush.slice(0, flush.indexOf('{'))).toContain('accountAcceptedVersion: number | null');
  });
});

describe('the account write, as written', () => {
  // Plan 49 step 6. Not a unit test for the same reason the flush above is not one — AnimeRepository
  // reaches the Supabase client — and the property is one **no behavioural test can see at all**: a
  // consent date quietly replaced by another perfectly valid date looks exactly like a correct one,
  // and nothing in the app renders it, so the first symptom would be a §4(b) records question
  // nobody could answer.
  const source = read('src/repositories/AnimeRepository.ts');
  const fn = source.slice(source.indexOf('export async function markPrivacyConsent'));
  const body = fn.slice(0, fn.indexOf('\n}\n') + 2);
  // Comment lines stripped, because this function's own comments quote the column name repeatedly
  // and a count that included them would be counting prose.
  const code = body.replace(/^\s*(\/\/|\*|\/\*).*$/gm, '');

  test('names the earliest-acceptance column exactly once, and only where there is none to lose', () => {
    // prd/35 q5 (a) against q5 (b), the answer the PRD names as the trap: re-gating is allowed to
    // write a version and a new "most recent" date, and is not allowed to touch
    // `privacy_consented_at`. The asymmetry is structural rather than conditional — the branch for
    // an account that already has a stamp is an `update` whose column list does not mention it — so
    // what is asserted is that the column appears once in this function's code, after the test for
    // its absence.
    expect(code.match(/privacy_consented_at/g)).toHaveLength(1);
    const guardAt = code.indexOf('existing.privacyConsentedAt === null');
    expect(guardAt).toBeGreaterThan(-1);
    expect(code.indexOf('privacy_consented_at')).toBeGreaterThan(guardAt);
    expect(code).toContain('.update(noticeAccepted)');
  });

  test('records the version on both branches', () => {
    // The other half of q5 (a), and the half a reader is likelier to drop: an account re-gated and
    // then left at its old version would be shown the notice again on every launch.
    expect(code).toContain('privacy_notice_version: CURRENT_PRIVACY_NOTICE_VERSION');
    expect(code).toContain('privacy_notice_accepted_at: now');
    // Named in both branches: spread into the insert that also stamps the earliest acceptance, and
    // the whole of the update for an account that already has one.
    expect(code).toContain('...noticeAccepted');
    expect(code).toContain('.update(noticeAccepted)');
  });

  test('reads the row fresh rather than through the cache', () => {
    // What branches on that read is whether this write may touch the earliest stamp, and a stale
    // `null` there is the one mistake nothing afterwards can undo. `ensureQueryData` — which the
    // read gates use, and which hands back whatever is cached — would be the wrong call here, and
    // it is the call a reader economising on a round trip would reach for.
    expect(code).toContain('queryClient.fetchQuery(');
    expect(code).not.toContain('ensureQueryData');
  });
});

describe('the device record, as written', () => {
  // Same reason: deviceConsent.ts imports AsyncStorage.
  const source = read('src/repositories/deviceConsent.ts');

  test('a throwing read answers null, never a consent', () => {
    // Criterion 4 at the storage boundary. Storage can be blocked or absent; the whole plan is
    // undone if that reads as "already accepted". The *contents* of the stored value are judged by
    // `parseDeviceConsent` since plan 49 step 7 — directly tested below — and what is asserted here
    // is that this boundary routes through it rather than deciding for itself, which is the same
    // one-module-decides rule the flush above is held to.
    expect(source).toMatch(/catch\s*\{[^}]*return null;/);
    expect(source).toContain('return parseDeviceConsent(await AsyncStorage.getItem(STORAGE_KEY));');
  });

  test('the write is not swallowed', () => {
    // Deliberately unlike the read. A silently failed write means the notice returns every launch
    // with no explanation, and the screen calling it is the one place that can say so.
    const write = source.slice(source.indexOf('export async function recordDeviceConsent'));
    expect(write).not.toContain('catch');
    expect(write).toContain('new Date().toISOString()');
  });

  test('writes the version it displayed rather than leaving it to be inferred', () => {
    // Plan 49 step 7, and the defect it removes: while the record was one bare timestamp, both
    // readers had to map "a record exists" to "the current version", so a device that accepted an
    // older notice was credited with the newer one. The constant is what the writer puts in the
    // record, so a bump re-gates this device.
    const write = source.slice(source.indexOf('export async function recordDeviceConsent'));
    expect(write).toContain('formatDeviceConsent(at, CURRENT_PRIVACY_NOTICE_VERSION)');
  });

  test('is not keyed per user', () => {
    // There is no user — that is the entire point. A per-user key here would be a record that
    // cannot be written at the moment it is needed.
    expect(source).toContain("'animetracker-privacy-consent'");
    expect(source).not.toContain('userId');
  });
});

// prd/35 criterion 6 — **the device record carries both values, and a half-written record still
// reads as absent** — plus q4's sub-decision (the key holds a structured value now, and
// `readDeviceConsentAt`'s rule that blank, missing and throwing are all absence survives verbatim
// with **unparseable** added as a fourth member) and the second edge case (a record from before the
// format change is a consent to an unknown version: behind, not absent and not current).
//
// Every expectation below comes from those three places. The parse is a pure function in
// `src/domain/`, so unlike the storage boundary around it this is a real unit test rather than a
// read of the source — which is the reason the judgement was put there rather than in
// `deviceConsent.ts` beside AsyncStorage.
describe('the device record, parsed', () => {
  const WHEN = '2026-11-20T09:15:00.000Z';

  test('every shape of absence answers null', () => {
    const absences: Array<[string, string | null]> = [
      // The three the rule already had. Missing is the key never written; blank is a half-written
      // or cleared value; throwing never reaches here at all, which is deviceConsent.ts's catch.
      ['missing', null],
      ['empty', ''],
      ['blank', '   '],
      // q4's fourth member. A value that opens as a JSON object is held to being one — the whole
      // reason the shape decides the branch, since a legacy record is not valid JSON either and
      // wants the opposite answer.
      ['truncated', '{"at":'],
      ['not JSON at all', '{oops'],
      ['an object with nothing in it', '{}'],
      // A version with no date beside it is half of a value. `consentDestination` makes the same
      // judgement one level up, and criterion 6 is explicit that this is the thing most likely to
      // be lost in the change.
      ['a version with no date', '{"version":1}'],
      ['a blank date', '{"at":"","version":1}'],
      ['a whitespace date', '{"at":"   ","version":1}'],
      ['a date that is not a string', '{"at":5,"version":1}'],
      // An array parses, and is not a record.
      ['an array', '[]'],
      ['an array holding a date', '["2026-11-20T09:15:00.000Z"]'],
    ];
    for (const [what, stored] of absences) {
      expect({ what, got: parseDeviceConsent(stored) }).toEqual({ what, got: null });
    }
  });

  test('a record from before the format change is behind, not absent', () => {
    // The second edge case, and the only one with a user on the other side of it today: one bare
    // ISO string under the same key, written by every build before step 7. Absent would re-ask
    // someone who did accept; current would credit them with a notice they never saw.
    expect(parseDeviceConsent(WHEN)).toEqual({ at: WHEN, version: null });
    // Not validated as a date, exactly as it never was — the only test it had to pass was being
    // non-blank, and tightening that would turn records this app wrote into absences.
    expect(parseDeviceConsent('whenever')).toEqual({ at: 'whenever', version: null });
    // Trimmed, so a stray newline from a hand-edited localStorage entry is not a different record.
    expect(parseDeviceConsent(`  ${WHEN}  `)).toEqual({ at: WHEN, version: null });
  });

  test('a structured record keeps both values', () => {
    expect(parseDeviceConsent(`{"at":"${WHEN}","version":1}`)).toEqual({ at: WHEN, version: 1 });
    // 0 and 2 are recorded as given: what they mean is `acceptedCurrentVersion`'s business, and
    // this function deciding "too old" would be the second copy of that comparison.
    expect(parseDeviceConsent(`{"at":"${WHEN}","version":0}`)).toEqual({ at: WHEN, version: 0 });
    expect(parseDeviceConsent(`{"at":"${WHEN}","version":2}`)).toEqual({ at: WHEN, version: 2 });
    // A key nobody reads is not a reason to discard a consent.
    expect(parseDeviceConsent(`{"at":"${WHEN}","version":1,"spurious":true}`)).toEqual({
      at: WHEN,
      version: 1,
    });
  });

  test('a version that is not an integer keeps the date and loses the version', () => {
    // Behind rather than absent, because an unrecognisable version is exactly "accepted some notice
    // we cannot name" — the same answer as the legacy record, reached from the other direction.
    for (const version of ['"1"', '1.5', 'null', 'true', '"behind"']) {
      expect(parseDeviceConsent(`{"at":"${WHEN}","version":${version}}`)).toEqual({
        at: WHEN,
        version: null,
      });
    }
    expect(parseDeviceConsent(`{"at":"${WHEN}"}`)).toEqual({ at: WHEN, version: null });
  });

  test('what the writer writes is what the reader reads', () => {
    // The two halves live beside each other so they cannot disagree about the format, and this is
    // the assertion that says so. A record written by this app must read as an acceptance of the
    // notice it displayed — if it did not, every launch would show the notice again.
    expect(parseDeviceConsent(formatDeviceConsent(WHEN, CURRENT_PRIVACY_NOTICE_VERSION))).toEqual({
      at: WHEN,
      version: CURRENT_PRIVACY_NOTICE_VERSION,
    });
    expect(
      consentDestination({
        hasSession: false,
        deviceAcceptedAt: WHEN,
        deviceAcceptedVersion: parseDeviceConsent(
          formatDeviceConsent(WHEN, CURRENT_PRIVACY_NOTICE_VERSION),
        )!.version,
        accountAcceptedVersion: null,
      }),
    ).toBe('login');
  });
});
