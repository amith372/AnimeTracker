// app/reset-password.tsx — plan 21 step 3, D5. (That plan's PRD was deleted 2026-11-23; its
// D-numbers and Constraints resolve with `git show 2bcecd9:prd/11-forgot-password.md`.)
//
// Read as source, like __tests__/credentialFields.test.ts and __tests__/entryRowShape.test.ts, and
// for the sharper version of their reason: every claim below is about a screen that can only be
// reached by following a live link from a real inbox, so there is no render that holds any of them
// and no cheap way to reach the states they describe.
//
// Four properties, each of which fails *silently* — the screen keeps working, and nothing is wrong
// until it is wrong for a real person holding a real reset link.
/// <reference types="node" />
import { existsSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const screen = read('app/reset-password.tsx');
const rootLayout = read('app/_layout.tsx');

describe('the route is reachable with no session', () => {
  test('it sits outside the tabs group, where the login gate is', () => {
    // plan 21's Constraints: the login-and-consent gate lives in app/(tabs)/index.tsx, and someone
    // arriving from an email has no session. A route inside that group would redirect them to the
    // screen they cannot get past — the exact dead end this plan exists to remove — and it would
    // do so only for people who had actually lost their password.
    expect(existsSync(join(repoRoot, 'app/reset-password.tsx'))).toBe(true);
    const inTabs = readdirSync(join(repoRoot, 'app/(tabs)'));
    expect(inTabs.filter((name) => name.includes('reset'))).toEqual([]);
  });

  test('it is registered with no native header', () => {
    // A native header on a screen with nothing behind it offers a back button to nowhere and
    // labels the page as part of an app the visitor may not have, same as app/s/[slug].tsx.
    expect(rootLayout).toContain('<Stack.Screen name="reset-password" options={{ headerShown: false }} />');
  });
});

describe('the recovery session does not outlive the change', () => {
  test('the sign-out runs before the done state is shown', () => {
    // D5 step 5, signed off 2026-11-07. `setSession` establishes a *real* session, so leaving it
    // would drop the user into the Library straight from a link in an email — not what they asked
    // for, and indistinguishable to them from a normal login. The order is what is pinned, not
    // just the presence: a sign-out after the state flip would put the done screen on display with
    // a live recovery session still attached.
    const signOut = screen.indexOf('supabase.auth.signOut()');
    const doneFlip = screen.indexOf("setState({ kind: 'done' })");
    expect(signOut).toBeGreaterThan(-1);
    expect(doneFlip).toBeGreaterThan(-1);
    expect(signOut).toBeLessThan(doneFlip);
  });

  test('a failed change keeps the form rather than reaching done', () => {
    // The recovery session is still good after a rejected password, so retrying is the right move
    // and the done state must be unreachable on that path. The early return is what guarantees it.
    const handler = screen.slice(screen.indexOf('async function handleSetPassword'));
    const body = handler.slice(0, handler.indexOf('\n  }\n'));
    const errorBranch = body.indexOf('if (error)');
    expect(errorBranch).toBeGreaterThan(-1);
    expect(body.slice(errorBranch)).toContain('return;');
    // And the one `done` in this function comes after that branch has returned.
    expect(body.indexOf("setState({ kind: 'done' })")).toBeGreaterThan(errorBranch);
  });
});

describe('a URL carrying live tokens is not indexable', () => {
  test('robots.txt disallows the path, which is the guard that works', () => {
    // A recovery URL carries an access token and a refresh token in its own fragment. The fragment
    // never reaches a server and so cannot be logged or indexed from the request side — but the
    // page it lands on can be, and nothing on it should ever appear in a search result.
    const robots = read('public/robots.txt');
    expect(robots).toContain('Disallow: /reset-password');
    expect(robots).toContain('Disallow: /s/');
  });

  test('the screen also asks not to be indexed, through the shared hook', () => {
    // The weaker of the two guards — a crawler that does not run JavaScript never sees it — and
    // the one that catches crawlers which render before deciding what to keep.
    expect(screen).toContain('useNoIndex()');
  });

  test('there is one copy of that meta tag in the tree', () => {
    // plan 21 step 3 moved it out of app/s/[slug].tsx rather than copying it, which is plan 30's
    // whole through-line: a fix that lands on one of two adjacent sites is the defect. Two
    // hand-rolled copies of a security-relevant tag is one edit away from disagreeing.
    const out: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
        const rel = `${dir}/${entry.name}`;
        if (entry.isDirectory()) walk(rel);
        else if (/\.tsx?$/.test(entry.name) && read(rel).includes("'noindex, nofollow'")) out.push(rel);
      }
    };
    walk('src');
    walk('app');
    expect(out).toEqual(['src/hooks/useNoIndex.ts']);
  });
});

describe('no state is a white screen', () => {
  test('all four of D5\'s states render something', () => {
    // Success criterion 5: an expired, used or forged link lands on a readable screen with a way
    // to ask for another — never a white one. Each state's own heading is the evidence that the
    // branch draws rather than falling through.
    for (const kind of ['working', 'dead', 'form', 'done'] as const) {
      expect(screen).toContain(`kind: '${kind}'`);
    }
    expect(screen).toContain('Checking your link');
    expect(screen).toContain('That link didn’t work');
    expect(screen).toContain('Set a new password');
    expect(screen).toContain('Password changed');
  });

  test('both dead-end states offer somewhere to go', () => {
    // The dead link goes back to where "Forgot your password?" lives, so it is a route to another
    // link rather than a generic exit; the done state goes to login, since the sign-out above
    // means there is no session to carry anywhere else.
    expect(screen).toContain("goTo('/onboarding/account')");
    expect(screen).toContain("goTo('/onboarding/login')");
    // `replace`, so a back gesture cannot land on a spent link and read as a bug.
    expect(screen).toContain('router.replace(path)');
  });
});
