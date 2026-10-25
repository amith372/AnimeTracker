// Plan 5's "Edge Function error messages are unwrapped and then discarded".
//
// Two halves, and they only work together. isUserFacingEdgeStatus() decides which of our Edge
// Functions' `{error}` bodies a screen may show verbatim, and it decides it from the HTTP status
// alone — which is only sound while the functions keep their side of the convention: a branch that
// worded its own sentence returns a deliberate status, and the handler's catch-all (the one that
// interpolates describeError(e) or a raw PostgrestError message) returns 500 and nothing else.
// So the second describe block reads the function sources, the same way
// __tests__/tasteProfileFunction.test.ts and __tests__/deleteAccount.test.ts read theirs: a
// developer string returned at 403 would otherwise land in a Snackbar and no test would notice.
/// <reference types="node" />
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';
import { isUserFacingEdgeStatus, UserFacingError, userFacingMessage } from '@/repositories/errorMessage';

const functionsDir = join(__dirname, '..', 'supabase', 'functions');

/** Every deployed function's source, keyed by directory name — `_shared` holds no handler, and
 * the directory also contains loose files (deno.json) that are not functions at all. */
function functionSources(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of readdirSync(functionsDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('_')) continue;
    out[entry.name] = readFileSync(join(functionsDir, entry.name, 'index.ts'), 'utf8');
  }
  return out;
}

describe('isUserFacingEdgeStatus', () => {
  // Each figure is the status one of our own branches actually returns, read off the function
  // source rather than off the implementation: 403 is mal-import's "MyAnimeList is not linked",
  // 429 is taste-candidates' daily limit, 503 is "no model key is configured", 502 is "The model
  // returned no profile", 400 is "This login link has expired", 401 is "Not signed in."
  test.each([400, 401, 403, 429, 502, 503])('shows a deliberate %i', (status) => {
    expect(isUserFacingEdgeStatus(status)).toBe(true);
  });

  test('hides a catch-all 500', () => {
    // The only status our handlers' catch blocks use, and the only one whose body is developer
    // text. This single case is the whole reason the function exists.
    expect(isUserFacingEdgeStatus(500)).toBe(false);
  });

  test('hides anything with no status at all', () => {
    // No `context` on the error (a transport failure rather than a response) means no body was
    // unwrapped either, so there is nothing to show.
    expect(isUserFacingEdgeStatus(undefined)).toBe(false);
  });

  test('hides a 2xx or 3xx', () => {
    // Not a shape our functions produce; guarding it keeps the rule "a failure we worded",
    // not "any response carrying an error field".
    expect(isUserFacingEdgeStatus(200)).toBe(false);
    expect(isUserFacingEdgeStatus(302)).toBe(false);
  });
});

describe('userFacingMessage with an Edge Function error', () => {
  test('shows the function sentence a UserFacingError carries', () => {
    const e = new UserFacingError('MyAnimeList is not linked to this account.');
    expect(userFacingMessage(e, 'Couldn’t import your list.')).toBe('MyAnimeList is not linked to this account.');
  });

  test('still replaces a plain Error with the caller’s fallback', () => {
    // The 500 path: the string is `taste-profile failed: ${describeError(e)}` and must not render.
    const e = new Error('taste-profile failed: permission denied for table user_library_meta (42501)');
    expect(userFacingMessage(e, 'Couldn’t describe your taste just now.')).toBe('Couldn’t describe your taste just now.');
  });
});

describe('the Edge Functions’ half of the convention', () => {
  test('every error body holding developer text is returned at 500', () => {
    // describeError(e) is the catch-all's own helper and `.message}` is how a PostgrestError's
    // wording gets interpolated — the two ways a branch can carry text written for a developer.
    // Either one at a status other than 500 would now be shown to the user verbatim.
    const offenders: string[] = [];
    for (const [name, source] of Object.entries(functionSources())) {
      source.split('\n').forEach((line, i) => {
        if (!line.includes('jsonResponse(')) return;
        if (!line.includes('describeError(') && !line.includes('.message}')) return;
        const status = /,\s*(\d{3})\s*\)/.exec(line)?.[1];
        if (status !== '500') offenders.push(`${name}/index.ts:${i + 1} returns ${status ?? 'no status'}`);
      });
    }
    expect(offenders).toEqual([]);
  });

  test('at least one function actually uses the catch-all, so the scan is not vacuous', () => {
    // A scan that matches nothing passes just as happily as one that matches only 500s.
    const matched = Object.values(functionSources()).filter((s) => s.includes('describeError(e)')).length;
    expect(matched).toBeGreaterThan(0);
  });

  test('neither model function returns the provider’s own body', () => {
    // Decided 2026-10-14: the status distinguishes the failures, the provider's JSON is logged
    // instead of shown. These sentences are now displayed verbatim, so this is a copy assertion
    // as much as a privacy-of-wording one.
    for (const name of ['taste-profile', 'taste-candidates']) {
      const source = readFileSync(join(functionsDir, name, 'index.ts'), 'utf8');
      expect(source).toContain('The model provider refused the request (${response.status}).`');
      expect(source).not.toContain('(${response.status}). ${detail}');
    }
  });
});

// prd/13-three-fixes-wave-2.md step 1, which is the third half of the same convention: unwrapping
// an error and wording it well is worth nothing if the screen never catches it.
//
// `app/(tabs)/discover.tsx` awaited `addDiscoveredSeries` with no try/catch and held no error
// surface at all — `AddSeriesDialog` types `onConfirm` as returning `void` and calls it unawaited,
// so a rejected write was an unhandled rejection and the only visible effect was that nothing
// happened: dialog still open, show not added. `app/series/preview.tsx` caught the identical call
// one screen over, which is what made it an omission rather than a decision.
//
// **This is a bounded window, not a parse.** It reads the ADD_WINDOW lines ending at the call and
// the ADD_WINDOW after it, which is enough to tell "inside a try" from "no try in this function"
// and is deliberately not a brace walk — JSX, template literals and braces inside string literals
// make that unreliable on these two files for no gain. It cannot catch a try that swallows the
// error silently; the `userFacingMessage` assertion below is what covers the one screen this PRD
// put in scope.
describe('the screens’ half: a failed Add is caught and said out loud', () => {
  const appDir = join(__dirname, '..', 'app');

  /** Every `.tsx` under `app/`, recursively, as [path-relative-to-app, body] pairs — the same
   * shape __tests__/entryRowShape.test.ts walks `src/` and `app/` with. */
  function appScreens(): Array<[string, string]> {
    const out: Array<[string, string]> = [];
    const walk = (dir: string, prefix: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full, `${prefix}${entry.name}/`);
        else if (entry.name.endsWith('.tsx')) out.push([`${prefix}${entry.name}`, readFileSync(full, 'utf8')]);
      }
    };
    walk(appDir, '');
    return out;
  }

  /** Lines above and below the call the assertion reads. 15 covers both call sites with room: the
   * `try {` is 1 line above discover's call and 7 above preview's, and the `catch` is 3 and 1
   * below. A window this size cannot be passed by accident and cannot be tripped by reformatting. */
  const ADD_WINDOW = 15;

  /** The files holding an `await addDiscoveredSeries(` call, keyed by path. Import lines are
   * excluded by requiring the `await`, which is also what makes the call the statement a try can
   * wrap. */
  function addCallSites(): Array<[string, string[], number]> {
    const out: Array<[string, string[], number]> = [];
    for (const [path, body] of appScreens()) {
      const lines = body.split('\n');
      lines.forEach((line, i) => {
        if (line.includes('await addDiscoveredSeries(')) out.push([path, lines, i]);
      });
    }
    return out;
  }

  test('both of the two call sites are the ones expected, so the scan is not vacuous', () => {
    // Two, counted off the tree on 2026-10-25: Discover's Add dialog and the not-yet-tracked
    // preview screen's chip row. A third surface added later fails here on purpose — that is the
    // moment to give it a catch, not the moment to widen this list.
    expect(addCallSites().map(([path]) => path).sort()).toEqual(['(tabs)/discover.tsx', 'series/preview.tsx']);
  });

  test('every screen that adds a Discover result catches the failure', () => {
    const offenders: string[] = [];
    for (const [path, lines, i] of addCallSites()) {
      const before = lines.slice(Math.max(0, i - ADD_WINDOW), i).join('\n');
      const after = lines.slice(i + 1, i + 1 + ADD_WINDOW).join('\n');
      if (!/\btry\s*\{/.test(before)) offenders.push(`${path}:${i + 1} is not inside a try`);
      if (!/\bcatch\s*\(/.test(after)) offenders.push(`${path}:${i + 1} has no catch after it`);
    }
    expect(offenders).toEqual([]);
  });

  test('Discover words the failure with userFacingMessage rather than the backend’s own text', () => {
    const body = readFileSync(join(appDir, '(tabs)', 'discover.tsx'), 'utf8');
    expect(body).toContain('userFacingMessage(e,');
    // The point of the helper: a PostgREST or GoTrue `message` must not be what the user reads.
    //
    // Comment lines are dropped first, because this file's own prose explains that the message
    // comes from userFacingMessage and *not* from `e.message` — a scan that read comments would
    // fail on the sentence describing the fix. `\b` then keeps `state.message` out of it, which is
    // a different and legitimate read: DiscoverRepository's own describeError for a failed *list*
    // fetch, which this screen displays on purpose and which PRD 13 does not touch.
    //
    // Asserted on this one screen rather than on both, because `preview.tsx`'s raw `e.message` is
    // PRD 13 §4's deliberate exclusion (a third screen and a fourth check) and is owed, not fixed
    // — widening this would fail for a reason that PRD declined.
    const code = body
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\/?\*)/.test(line))
      .join('\n');
    expect(code).not.toMatch(/\be\.message\b/);
  });
});
