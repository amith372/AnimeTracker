// Reads the client source tree, the same way __tests__/sectionLabel.test.ts and
// __tests__/noLibraryWipe.test.ts do: what matters is a property of the source, not of one render.
// "The tree has a boundary at the root and one on the public page" is a claim about where two
// elements sit, which no snapshot of a working screen can hold — a boundary that is missing is
// invisible until something throws, which is exactly when nobody is reading tests.
//
// What it guards: zero error boundaries existed before 2026-10-22, against CLAUDE.md guardrail #5
// asking for exactly this in the app's own words, and a render body that threw took the whole tree
// down to a white screen. The regression is silent in both directions — deleting the wrapper
// typechecks and every other test passes, and so does a boundary that catches the crash and then
// says nothing to anyone.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const boundary = read('src/components/ErrorBoundary.tsx');
const rootLayout = read('app/_layout.tsx');
const sharePage = read('app/s/[slug].tsx');

/** Comment bodies discuss white screens and swallowed errors on purpose; only code lines are
 * evidence of what the component does. */
const codeLines = (body: string): string[] =>
  body.split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line));

describe('the two error boundaries', () => {
  test('the component implements the pair React requires of a boundary', () => {
    // getDerivedStateFromError is what renders the fallback; componentDidCatch is what logs. A
    // boundary with only the first swallows every crash silently, which the step's check calls a
    // failure in as many words.
    expect(boundary).toContain('static getDerivedStateFromError');
    expect(boundary).toContain('componentDidCatch');
    expect(codeLines(boundary).join('\n')).toContain('console.error');
  });

  test('the log line carries no user data', () => {
    // Guardrail: CLAUDE.md's "no secrets, tokens, or PII in logs". The log is the error's name and
    // message plus React's component stack (component names). Nothing may reach for the session,
    // the account, the library rows, or the error's cause/response body, any of which can carry an
    // email or a Supabase token.
    const logCall = boundary.slice(boundary.indexOf('console.error'), boundary.indexOf('private reset'));
    expect(logCall).toContain('error.name');
    expect(logCall).toContain('error.message');
    expect(logCall).toContain('componentStack');
    for (const forbidden of ['session', 'user', 'email', 'token', 'cause', 'library']) {
      expect(logCall.toLowerCase()).not.toContain(forbidden);
    }
  });

  test('a retry re-mounts rather than re-rendering the same instances', () => {
    // Without the key bump, "Try again" re-renders the very component instances that threw, so a
    // screen holding a bad value in useState throws again immediately and the button looks dead —
    // the step's check names a retry that does nothing as a failure.
    expect(boundary).toContain('attempt');
    expect(boundary).toContain('key={this.state.attempt}');
  });

  test('the root boundary wraps the navigator, inside the providers', () => {
    const open = rootLayout.indexOf('<ErrorBoundary');
    const stack = rootLayout.indexOf('<Stack\n');
    const close = rootLayout.indexOf('</ErrorBoundary>');
    expect(open).toBeGreaterThan(-1);
    expect(stack).toBeGreaterThan(open);
    expect(close).toBeGreaterThan(rootLayout.indexOf('</Stack>'));
    // Inside PaperProvider, not outside: the fallback uses the theme hooks, and a boundary that
    // caught the provider itself would have nothing left to draw with.
    expect(rootLayout.indexOf('<PaperProvider')).toBeLessThan(open);
    expect(rootLayout).toContain('recovery="retry"');
  });

  test('the public page gets its own boundary, and it says reload', () => {
    // The visitor has no session and nothing to navigate to, so the only recovery is a reload and
    // the message has to name it (prd/10-the-second-register.md, step 7).
    expect(sharePage).toContain('<ErrorBoundary context="shared-list" recovery="reload">');
    expect(boundary).toContain('Reload the page');
    expect(boundary).toContain('window.location.reload()');
  });
});
