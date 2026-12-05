// prd/35 q7 (a), written at plan 49 step 7 — **the notice's text and its version number, pinned to
// each other.**
//
// **Why this exists at all.** q4 chose an integer version over a content hash of the notice,
// because §14's duty attaches to *material* change and an integer is the only form of the three a
// human bumps deliberately — a hash re-gates on a typo. The cost it carries, and the one a hash
// would not, is written into `CURRENT_PRIVACY_NOTICE_VERSION`'s own doc: **an integer can be
// forgotten.** Someone edits the notice, leaves the number alone, and every account that accepted
// the old text is silently credited with having read the new one — which is §14's "rules in force
// when it was collected" failing with no symptom whatsoever, since nothing in the app displays
// either value. This file is where that hash's single advantage is bought back.
//
// **Both directions, because the mistake has two shapes.** The copy moving without the number is
// the common one. The number moving without the copy is the other: a bump re-gates every account
// and every device, which means showing the notice to people whose notice did not change — friction
// for nothing, and a version in the records that no human ever read.
//
// **What is derived and what is not.** The digest below cannot be derived on paper; it is the
// *mechanism*, and it is read off the file by construction. What is derived from prd/35 rather than
// from the implementation is the behaviour under mutation, and it was run rather than reasoned:
// one word of the copy changed makes the equality fail; the constant bumped to 2 with the copy
// untouched makes the recorded-digest test fail; the constant bumped *and* a digest copied across
// for 2 makes the distinctness test fail; and a change to a style or a comment alone leaves all of
// it green, which is what stops this being a tripwire on the whole file.
//
// **What it deliberately does not hold.** q7 (b)'s other limb was to pin §11's three age
// thresholds against docs/research/mal-privacy-policy.md. **q2 was answered (d) — no age gate — so
// there is no threshold in user-facing copy to pin**, and the assertion is dropped rather than
// written against nothing. The screen's *behaviour* (which branch shows a button, which shows a
// spinner, what Accept writes) is `__tests__/consentBeforeSignup.test.ts`'s; this file reads the
// words only.
/// <reference types="node" />
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import { CURRENT_PRIVACY_NOTICE_VERSION } from '../src/domain/consentGate';
import { REPORT_EMAIL } from '../src/domain/contact';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/**
 * The notice as a reader sees it, out of the screen that renders it.
 *
 * Comments go first — both JSX blocks and line comments — because the reasoning beside this copy is
 * revised constantly and none of it is the notice. What is left is the body of every `Text` and the
 * label of the `Button`, which between them are every user-facing word on the screen; whitespace is
 * collapsed, so re-wrapping a paragraph is not a change to it. `{REPORT_EMAIL}` is substituted with
 * the address itself rather than left as the expression, because the address *is* part of the notice
 * — q3 (a)'s parental route is that line — and it lives in another file.
 */
function noticeCopy(): string {
  const source = read('app/onboarding/privacy.tsx')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  const bodies = [...source.matchAll(/<(Text|Button)\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) =>
    m[2].replace(/\{REPORT_EMAIL\}/g, REPORT_EMAIL).replace(/\s+/g, ' ').trim(),
  );
  return bodies.filter((line) => line !== '').join('\n');
}

const digest = (text: string): string => createHash('sha256').update(text, 'utf8').digest('hex');

/**
 * One digest per notice version that has ever been shown.
 *
 * **Add a row, never edit one.** A row records what a given version of the notice said, which is
 * the fact §14 makes load-bearing; editing one in place to make a test green is the exact move this
 * file exists to catch. There is only one row because the version has only ever been 1 — step 7
 * rewrote the text under the same number deliberately, no record anywhere naming a version yet (see
 * the constant's own doc).
 */
const NOTICE_DIGESTS: Record<number, string> = {
  1: '25426082d609dca6b16b0bab815b3c210f32f944d7dfcbec01015c992a9361ef',
};

describe('the notice text and its version', () => {
  test('the extracted copy is the notice, not an accident of the regex', () => {
    // Non-vacuity, and the only thing in this file that would survive the extractor breaking: an
    // extractor that matched nothing would hash the empty string and fail the equality below with
    // no hint as to why. Every section heading the screen renders, named here from reading the
    // screen's own structure — what this asserts is that each one is *reached*, not what it says.
    const copy = noticeCopy();
    for (const heading of [
      'Your data',
      'What this app stores',
      'Where it’s held',
      'What leaves the app',
      'Sharing your list',
      'Deleting it',
      'If you’re a parent or guardian',
      'If this notice changes',
      'Reporting a problem',
    ]) {
      expect(copy).toContain(heading);
    }
    // The substitution, not the expression — see noticeCopy()'s doc.
    expect(copy).toContain(REPORT_EMAIL);
    expect(copy).not.toContain('{REPORT_EMAIL}');
  });

  test('the current version has a digest recorded for it', () => {
    // This is the arm that catches a bump with no rewrite: the number moves, no row is added, and
    // there is nothing to compare against. Reported as its own failure rather than as a mismatch,
    // because "you bumped the version and changed nothing" and "you changed the notice" are
    // different mistakes with different fixes.
    expect(Object.keys(NOTICE_DIGESTS)).toContain(String(CURRENT_PRIVACY_NOTICE_VERSION));
  });

  test('the notice as rendered matches the digest recorded for the current version', () => {
    // And this is the arm that catches a rewrite with no bump — the common shape, and the one with
    // no symptom in the app at all, since neither the version nor the consent date is ever
    // displayed.
    expect(digest(noticeCopy())).toBe(NOTICE_DIGESTS[CURRENT_PRIVACY_NOTICE_VERSION]);
  });

  test('every version up to the current one has a distinct digest', () => {
    // Two things at once. No gaps: a version that was shown and then skipped over leaves §14's
    // "the rules in force when it was collected" with nothing to answer for whoever accepted it.
    // And no duplicates: a bump whose row is the previous row's digest copied across would satisfy
    // both arms above while meaning the notice never changed, which is the bump this file is meant
    // to refuse.
    const versions = Array.from({ length: CURRENT_PRIVACY_NOTICE_VERSION }, (_, i) => i + 1);
    expect(Object.keys(NOTICE_DIGESTS).map(Number).sort((a, b) => a - b)).toEqual(versions);
    expect(new Set(Object.values(NOTICE_DIGESTS)).size).toBe(versions.length);
  });
});
