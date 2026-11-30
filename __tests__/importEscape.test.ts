// build_plan.md 29b / prd/13-three-fixes-wave-2.md step 3 — the way out of a first-run import that
// will never succeed.
//
// `app/onboarding/import.tsx` stamps `markInitialImportComplete()` only when `addImportedSeries`
// reports `failed === 0`, and that function counts every per-series error except a 23505 duplicate
// as failed. So one series whose `add_series` fails *repeatably* left the stamp null for good — and
// `app/(tabs)/index.tsx` redirects any MAL-linked account with a null stamp straight back to this
// screen, which offered Retry and nothing else on a route with no back affordance. The account had
// no way to the Library, to Account, or out, and a reinstall did not help: the stamp is per-account
// in Postgres, which is the Phase 12 fix working as designed.
//
// **Why this is a source read rather than a render.** Reaching the SAVE_ERROR branch means driving
// the whole MAL import — `runImport`, the Edge Function, the per-anime detail walk — to the point
// where `addImportedSeries` reports a non-zero `failed`. Mocking that is mocking the feature, and
// the resulting test would assert that the mock returned what it was told to. What actually needs
// holding is structural and invisible to both `tsc` and any render: that the branch has a second
// action at all, that it is not the primary one, that only the *save* branch has it, and that the
// stamp-on-clean-save rule it sits beside was not quietly relaxed into "stamp whenever asked".
// Same reasoning as __tests__/entryRowShape.test.ts's, which says so about a row.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const screen = readFileSync(join(__dirname, '..', 'app', 'onboarding', 'import.tsx'), 'utf8');

/** The file with comment lines dropped, for every assertion about what the code does. This screen
 * explains itself at length — the header alone argues the additive-save and retry-without-refetch
 * decisions — so a scan over the raw text would be satisfied by prose describing the opposite of
 * what shipped. Same helper as __tests__/markAllWatched.test.ts's and for the same reason. */
const code = screen
  .split('\n')
  .filter((line) => !/^\s*(\/\/|\/?\*|\{\/\*)/.test(line))
  .join('\n');

/** Occurrences of a literal, for the counts below. */
const occurrences = (body: string, literal: string): number => body.split(literal).length - 1;

/**
 * Just the error branch's render — from its guard to the end of its `return`.
 *
 * **Re-anchored 2026-11-30, when plan 54 step 3 added a second `mode="contained"` to the file.**
 * The assertion below used to count that string across the whole screen, which was exact only
 * while the file had exactly one filled button anywhere; the thing it is *about* has always been
 * which of the error branch's own two actions is the filled one, and the new button is the sole
 * action of a different, terminal branch (UNTRACKED) that stamps nothing and commits nothing.
 * Narrowing the slice is the fix; relaxing the count to 2 would have made the assertion pass for a
 * screen whose escape had been promoted to primary, which is the one thing it exists to stop.
 */
const errorBranch = code.slice(
  code.indexOf("if (state.kind === 'FETCH_ERROR'"),
  code.indexOf("if (state.kind === 'UNTRACKED')"),
);

describe('the import screen has a way out of a save that will not succeed', () => {
  test('the stamp is reachable from somewhere other than the clean-save path', () => {
    // Two calls, counted off the two places that may legitimately make it: `save`'s own
    // `failed === 0` path, and the escape. One would mean the escape does not stamp — in which
    // case pressing it lands on the Library and app/(tabs)/index.tsx bounces straight back, which
    // is the trap with an extra tap in it (PRD 13 §8 step 3's own failure description).
    expect(occurrences(code, 'markInitialImportComplete()')).toBe(2);
  });

  test('the escape is offered on the save error and not on the fetch error', () => {
    // The asymmetry is deliberate (PRD 13 §7 edge case 4): a fetch error has nothing saved to
    // leave with and no reason to mark the import done. Asserted as the guard that wraps it, since
    // that guard is the whole of the distinction.
    expect(code).toContain("state.kind === 'SAVE_ERROR' && (");
    expect(code).toContain('Go to my library anyway');
  });

  test('Retry is still the primary action', () => {
    // One `mode="contained"` in the error branch, and it is Retry's. The escape stamps an import
    // that did not finish, so it must not be the button a user presses by reflex on a blip — that
    // is the cost side of PRD 13 §6 q1 A, and the only thing holding it is which button is filled
    // in. The slice is what keeps that true of the two buttons that sit side by side; see its own
    // comment for why it is not the whole file any more.
    expect(errorBranch).not.toBe('');
    expect(occurrences(errorBranch, 'mode="contained"')).toBe(1);
    expect(errorBranch).toContain('mode="text"');
  });

  test('the escape names the remedy, not just the cost', () => {
    // "Check for new shows" runs ImportRepository.runAdditiveSync, which reports series with no
    // overlap at all with the existing library — and a series whose add_series failed is wholly
    // absent, so it is exactly what that screen finds. The whole honesty of stamping an incomplete
    // import rests on the user being able to find it, so the words are load-bearing rather than
    // decorative.
    expect(code).toContain('Check for new shows');
  });

  test('the escape catches its own failure', () => {
    // The stamp is itself a network write, so the failure most likely to have caused the save
    // error — no connection — would make an uncaught escape do nothing and say nothing: 29a's
    // defect rebuilt one screen over. Held over *both* stamp calls rather than the escape's alone,
    // since save's own has always needed the same cover.
    //
    // A bounded window, like __tests__/errorMessage.test.ts's, and 15 for the same reason: save's
    // `try` is ten lines above its stamp, because the whole `failed > 0` branch sits between them,
    // while the escape's is two. A window this size clears both and cannot be passed by accident.
    const WINDOW = 15;
    const lines = code.split('\n');
    const stampLines = lines.flatMap((line, i) => (line.includes('markInitialImportComplete()') ? [i] : []));
    expect(stampLines).toHaveLength(2);
    for (const i of stampLines) {
      const before = lines.slice(Math.max(0, i - WINDOW), i).join('\n');
      const after = lines.slice(i + 1, i + 1 + WINDOW).join('\n');
      expect(/\btry\s*\{/.test(before)).toBe(true);
      expect(/\bcatch\s*\(/.test(after)).toBe(true);
    }
    // And the caught value is worded for a person, not read off the backend — the rule
    // src/repositories/errorMessage.ts exists for. Two calls, one per catch: save's, and the
    // escape's. (Save's `failed > 0` branch words its own sentence from counts and has no caught
    // error to run through the helper, which is why this is 2 and not 3.)
    expect(occurrences(code, 'userFacingMessage(e,')).toBe(2);
  });
});

describe('the stamp-on-clean-save rule it sits beside is unchanged', () => {
  test('a partial save still reports SAVE_ERROR and still does not stamp', () => {
    // The rule is deliberate and its reasoning is in `save`'s header: an *interrupted* first run
    // should re-import rather than strand the user on a half-filled Library. 29b's fix is additive,
    // so `failed > 0` must still take the error branch and must still not stamp on its own —
    // otherwise the escape stopped being a choice and became the behaviour.
    //
    // Read as the slice from the `failed > 0` test to its `return;`, which is the whole branch.
    const start = code.indexOf('if (failed > 0)');
    expect(start).toBeGreaterThan(-1);
    const end = code.indexOf('return;', start);
    expect(end).toBeGreaterThan(start);
    const branch = code.slice(start, end);
    expect(branch).toContain("kind: 'SAVE_ERROR'");
    expect(branch).not.toContain('markInitialImportComplete');
  });

  test('an empty MAL list still stamps and still leaves', () => {
    // PRD 13 §7 edge case 3. Nothing to assert directly — zero series gives `failed === 0`, so the
    // clean path runs — but the thing that would break it is a guard on `series.length` appearing
    // in front of the stamp, which would send an account with an empty list back here on every
    // launch. That is the regression this holds, and the header comment on the READY case states
    // the intent.
    expect(code).not.toMatch(/series\.length\s*>\s*0[^)]*\)\s*\{?\s*await markInitialImportComplete/);
    expect(screen).toContain('An empty MAL list is');
  });
});
