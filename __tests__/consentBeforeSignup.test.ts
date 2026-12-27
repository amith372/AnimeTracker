// Plan 34 step 3 — nothing creates an account ahead of the notice.
//
// This is prd/18-consent-before-signup.md criterion 1, and it is a *reachability* claim about
// screens, so it is read as source rather than unit-tested: Jest cannot mount `app/(tabs)/index.tsx`
// (Expo Router, Supabase, AsyncStorage), and the property that matters is not what one function
// returns but which routes can be arrived at before the gate has answered. **The gate itself is
// `src/components/library/useLibraryGate.tsx` since plan 97 step 4 (2026-12-27), not
// `app/(tabs)/index.tsx`** — the screen now only checks the answer. Same technique and same
// reason as `__tests__/deadCode.test.ts` and `__tests__/shareRepository.test.ts`.
//
// **Every expectation is derived from the PRD**, not from the code under it: criterion 1 (no
// account of any kind before the notice is displayed and accepted), criterion 3 (the existing
// post-session gate survives), criterion 5 (the share page and the password-reset route stay
// ungated), and criterion 7 (the notice's wording does not change).
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** A file's code with its comment lines removed. Several files mention `/onboarding/login` in
 * prose, and a sweep that counted those would pin a set of files that merely talk about the
 * route rather than the set that can send someone to it. */
const stripComments = (source: string): string => source.replace(/^\s*(\/\/|\*).*$/gm, '');

/** Every .ts/.tsx file under src/ and app/, as [relative path, contents] pairs — the same walk
 * __tests__/deadCode.test.ts uses, hand-rolled for the same reason (readdirSync's `recursive`
 * option needs a newer Node than this repo pins). */
function clientSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) out.push([rel, read(rel)]);
    }
  };
  walk('src');
  walk('app');
  return out;
}

/**
 * The three ways an `auth.users` row comes into existence, and the module that defines each.
 *
 * There are exactly three, per prd/18's own table: anonymous sign-in for a guest, email/password
 * sign-up, and the MAL OAuth exchange — which is the sharp one, because by the time it returns,
 * `mal_user_id` and both MAL tokens are already in `mal_accounts`.
 *
 * `linkMalAccount` is deliberately **not** on this list: it attaches MAL to an account that already
 * exists, so it is behind the session and therefore behind the gate already.
 */
const ACCOUNT_CREATING = [
  { call: 'continueAsGuest(', definedIn: 'src/account/guestMode.ts' },
  { call: 'signUpWithEmail(', definedIn: 'src/account/accountRepository.ts' },
  { call: 'signInWithMal(', definedIn: 'src/account/malLinkRepository.ts' },
] as const;

/** The two screens that may call them. Both are reached only through `/onboarding/login`, which
 * the gate hands out only once the notice has been accepted on this device. */
const ALLOWED_CALLERS = ['app/onboarding/login.tsx', 'app/onboarding/account.tsx'];

describe('no account is created ahead of the notice', () => {
  // The one case worth spelling out: `malLinkRepository` is platform-split, so `signInWithMal` is
  // defined twice (`.ts` and `.web.ts`) and re-exported from `malLinkStatus.ts`. Definitions are
  // not call sites, so the sweep below ignores the whole of `src/account/`.
  test.each(ACCOUNT_CREATING)('$call is called only from a screen behind the gate', ({ call }) => {
    const callers = clientSourceFiles()
      .filter(([path]) => !path.startsWith('src/account/'))
      // A mention inside a comment is not a call. Every real one in this repo is awaited.
      .filter(([, source]) => source.includes(`await ${call}`))
      .map(([path]) => path);
    for (const caller of callers) {
      expect(ALLOWED_CALLERS).toContain(caller);
    }
    // And it is genuinely called somewhere — otherwise this test passes by the feature not existing.
    expect(callers.length).toBeGreaterThan(0);
  });

  test('every route to the login screen is one the notice has already been past', () => {
    // `/onboarding/account.tsx` is only ever pushed from the login screen or from the signed-in
    // Account route, so the claim reduces to: who can send someone to `/onboarding/login`?
    //
    // The set is pinned rather than reasoned about per file, so that a fifth router has to be added
    // here deliberately. Each of the four is safe for its own reason, and the reasons are different:
    const routers = clientSourceFiles()
      // The route as a *string literal*, with its leading slash. Deliberately not a list of the
      // navigation calls that can take it — `reset-password.tsx` passes it to a local `goTo()`
      // helper, and a sweep that only knew about `href=`/`replace(`/`push(` missed it. The leading
      // slash is also what excludes `_layout.tsx`'s `name="onboarding/login"`, which registers the
      // route rather than navigating to it. Comment lines are stripped first, since several files
      // mention the path in prose.
      .filter(([, source]) => {
        const code = stripComments(source);
        return code.includes("'/onboarding/login'") || code.includes('"/onboarding/login"');
      })
      .map(([path]) => path);
    expect(routers.sort()).toEqual(
      [
        // The gate itself, and only on `destination === 'login'` — asserted below. Its own file
        // since plan 97 step 4; the screen it was cut out of no longer names the route at all,
        // which is why this entry MOVED rather than gaining a fifth alongside it.
        'src/components/library/useLibraryGate.tsx',
        // Where Accept sends a pre-session user: the notice has just been displayed and accepted.
        'app/onboarding/privacy.tsx',
        // The MAL OAuth landing, reporting an exchange that failed. Reached only by someone who
        // already pressed "Continue with MyAnimeList", which is already behind the notice.
        'app/auth.tsx',
        // After a password reset — an account that has existed since long before this.
        'app/reset-password.tsx',
      ].sort(),
    );
  });
});

describe('the gate', () => {
  // One named thing, which is `prd/97` criterion 2 — and every assertion in this block was already
  // written about the gate rather than about the screen, so re-pointing the read is the whole of
  // what step 4 cost here.
  const gate = read('src/components/library/useLibraryGate.tsx');

  test('decides through consentDestination, not through its own conditions', () => {
    // The ordering *is* the compliance property (prd/18 criterion 6), so it lives in one tested
    // module. A copy of the rule inlined here is how the two drift, and this is the copy that would
    // drift silently.
    // Matched as a pattern rather than as a line, because plan 49 step 5 added a second named
    // import from the same module (the notice version the comparison is against) and a third is
    // plausible. What is being pinned is where the decision comes from, not the import's shape.
    expect(gate).toMatch(/import \{[^}]*consentDestination[^}]*\} from '@\/domain\/consentGate';/);
    expect(gate).toContain('const destination = consentInputsKnown');
  });

  test('passes the account’s own version through, never a constant re-derived from it', () => {
    // Plan 49 step 6, and it is the one mutation of this step that survived everything else in the
    // suite: `accountAcceptedVersion: acceptedNoticeVersion != null ? CURRENT_... : null` reads as a
    // faithful mapping and is a defect. It reports an account at an OLDER notice as being at the
    // current one, so the re-gate q5 (a) exists for never fires — and because every account today
    // carries `null`, nothing about the app's behaviour would look wrong.
    expect(gate).toContain('accountAcceptedVersion: acceptedNoticeVersion ?? null');
  });

  test('passes the device’s own version through too', () => {
    // Plan 49 step 7, and the same defect on the other side of the gate. The device line was
    // legitimately that shape — `deviceAcceptedVersion: deviceAcceptedAt ? CURRENT_... : null`,
    // commented as a placeholder — only because the record held one bare timestamp and had no
    // version to report. It has one now, and deriving it from the timestamp's presence would credit
    // a device that accepted an older notice with the current one, which is prd/35's second edge
    // case answered the wrong way.
    expect(gate).toContain('deviceAcceptedAt: deviceConsent?.at ?? null');
    expect(gate).toContain('deviceAcceptedVersion: deviceConsent?.version ?? null');
    expect(gate).not.toContain('CURRENT_PRIVACY_NOTICE_VERSION');
  });

  test('no longer sends a session-less user straight to login', () => {
    // The whole defect, in one line: `if (!session) return <Redirect href="/onboarding/login" />`
    // ahead of the notice is what let all three auth paths create an account first. The login
    // redirect must now be reached only via the decision.
    expect(gate).not.toMatch(/if \(!session\) \{\s*return <Redirect href="\/onboarding\/login"/);
    expect(gate).toContain("if (destination === 'login') {");
    expect(gate).toContain('<Redirect href="/onboarding/login" />');
  });

  test('keeps the post-session notice as a backstop', () => {
    // Criterion 3: this plan adds a gate in front and removes none. An account made before plan 34,
    // or signed into from a second device with no local record, still gets the notice — which is
    // the `hasSession: true, device: no, account: no` row of consentGate's table.
    expect(gate).toContain("if (destination === 'notice' || flushFailed) {");
    expect(gate).toContain('<Redirect href="/onboarding/privacy" />');
  });

  test('flushes once, and falls back to the notice when the write fails', () => {
    // prd/18's offline edge case: the write throws, the account still has no stamp, and the user is
    // sent to the notice where Accept writes directly and reports its own error. No retry loop and
    // no error UI of its own — that degradation path is what the screen already did.
    expect(gate).toContain("if (destination !== 'flush') return;");
    // The argument is the account's notice version, not a boolean, since plan 49 step 5 — and
    // since step 6 it is the column rather than a placeholder, so what is pinned is that the gate
    // passes what it read (`?? null` collapsing only "not known yet", which cannot reach here
    // because `destination` is null until it resolves).
    expect(gate).toContain('flushPendingPrivacyConsent(acceptedNoticeVersion ?? null)');
    expect(gate).toContain('setFlushFailed(true)');
    expect(gate.match(/flushPendingPrivacyConsent\(/g)).toHaveLength(1);
  });
});

describe('the notice screen', () => {
  const privacy = read('app/onboarding/privacy.tsx');

  test('writes to the device pre-session and to the account otherwise', () => {
    // The two writes are not interchangeable: `markPrivacyConsent()` opens with
    // `requireLibraryUserId()`, so pre-session it has nowhere to write at all.
    expect(privacy).toContain('const preSession = !session;');
    expect(privacy).toContain('await recordDeviceConsent();');
    expect(privacy).toContain('await markPrivacyConsent();');
    const accept = privacy.slice(privacy.indexOf('async function handleAccept'));
    const deviceAt = accept.indexOf('recordDeviceConsent');
    const accountAt = accept.indexOf('markPrivacyConsent');
    expect(deviceAt).toBeGreaterThan(-1);
    // The pre-session branch returns before the account write — otherwise a sessionless Accept
    // would reach requireLibraryUserId() and throw where it should have gone to login.
    expect(deviceAt).toBeLessThan(accountAt);
    expect(accept.slice(deviceAt, accountAt)).toContain("router.replace('/onboarding/login')");
  });

  test('records the device too when the backstop gate is what demanded consent', () => {
    // prd/18's "sign out, sign back in" edge case reads "local record present, account stamp
    // present: nothing is shown, nothing is written" — which only holds if the post-session Accept
    // writes the device record as well. Without it, accepting through the backstop and then signing
    // out shows the notice a second time. Best-effort there, since the account already has the
    // stamp and the only cost of a failure is being asked again.
    const accept = privacy.slice(privacy.indexOf('async function handleAccept'));
    const body = accept.slice(0, accept.indexOf('  // Tri-state'));
    expect(body.match(/recordDeviceConsent\(/g)).toHaveLength(2);
    expect(body).toContain('await recordDeviceConsent().catch(() => {});');
  });

  test('renders rather than spins when there is no session', () => {
    // Its third job. Before plan 34 a session-less visit returned a spinner forever, which is what
    // made this screen unusable as the app's first one. The variable is the notice comparison since
    // plan 49 step 6 (`acceptedThisNotice`) rather than a presence check, but the branch is the
    // same one and `null` still means "not known yet".
    expect(privacy).toContain('if (!preSession && acceptedThisNotice === null) {');
    expect(privacy).not.toContain('if (!session || acceptedThisNotice === null)');
  });

  test('offers Accept to an account that accepted an OLDER notice', () => {
    // Plan 49 step 6, and it is the dead end that step would otherwise have shipped: the gate sends
    // a behind-version account here deliberately (prd/35 q5 (a)), and while this screen asked only
    // whether a consent stamp existed, such an account arrived to the "you accepted this" line with
    // no button on it and no way forward. The comparison is the gate's own, imported rather than
    // repeated, so the screen that shows the button and the function that demands it cannot
    // disagree about who needs one.
    expect(privacy).toContain("import { acceptedCurrentVersion } from '@/domain/consentGate';");
    expect(privacy).toContain('acceptedCurrentVersion(acceptedNoticeVersion)');
    expect(privacy).toContain('{acceptedThisNotice ? (');
    expect(privacy).not.toContain('usePrivacyConsent');
  });

  test('leads with the mark and the app name, and only pre-session', () => {
    // prd/18 decision 2. Reached from the Account screen the app has already introduced itself, so
    // the header is conditional rather than unconditional.
    expect(privacy).toContain('{preSession && (');
    expect(privacy).toContain('<AtLogoMark size={64} />');
    expect(privacy).toContain('AnimeTracker');
  });

  test('offers exactly one action', () => {
    // prd/18 decision 3: there is no decline. Named as a test so the omission stays a decision —
    // a "Not now" button added later would be a control whose only effect is to close a screen the
    // user cannot pass.
    expect(privacy.match(/<Button/g)).toHaveLength(1);
    expect(privacy).toContain('I understand — continue');
  });

  test('says nothing new', () => {
    // Criterion 7, and it has teeth: plan 32 step 2 landed this wording and **its own check has not
    // been run yet**. This plan changes *when* the notice is shown, not what it says. The eight
    // section headings are the shape of that promise.
    for (const heading of [
      'What this app stores',
      'Where it’s held',
      'What leaves the app',
      'Sharing your list',
      'Deleting it',
      'Reporting a problem',
    ]) {
      expect(privacy).toContain(heading);
    }
  });
});

describe('what stays ungated', () => {
  // Criterion 5. Both routes are served to someone with no account and no app, and the share page's
  // own notice promises it "asks the viewer for nothing: no login, no tracking, no record of who
  // looked". A consent gate in front of either would falsify that in the same month plan 32 was
  // built to keep it true — and it is the reason the new branch went in the `(tabs)` gate rather
  // than in the root layout.
  test.each(['app/s/[slug].tsx', 'app/reset-password.tsx'])('%s has no consent gate', (path) => {
    const source = read(path);
    expect(source).not.toContain('consentDestination');
    expect(source).not.toContain('useDeviceConsent');
    expect(source).not.toContain('onboarding/privacy');
  });

  test('the root layout gates nothing', () => {
    // Where a consent gate must never go: everything in the app, the share page and the reset route
    // included, mounts under it.
    const layout = read('app/_layout.tsx');
    expect(layout).not.toContain('consentDestination');
    expect(layout).not.toContain('useDeviceConsent');
  });
});
