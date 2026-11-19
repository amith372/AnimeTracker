// A failed write is never swallowed without a stated reason — plan 58 step 3, prd/44 q5.
//
// **What this guards and why it reads the source rather than rendering anything.** The defect it
// comes from was one line: `deleteSeries(series!.id).catch(() => {})` on the Series Detail screen,
// which made a removal that failed indistinguishable from one that worked — the optimistic write
// took the row out of the Library, the rollback put it back into a list the user was no longer
// looking at, and nothing was said. Every other write in `app/` reported; this one had been
// silently not reporting since it was written. **No render of one screen can see that**, because
// what is wrong is not what the screen draws — it is the absence of a handler on a path the test
// would have to fail a network call to reach. A scan of the tree can see all of it at once, which
// is the same argument `__tests__/touchTargets.test.ts` makes for its own shape.
//
// **The rule is the allowlist, deliberately, and not "a swallow with a comment near it".** Comment
// proximity is the weaker property and would wave through the first swallow somebody writes under
// an unrelated comment. Two swallows in `app/` have a reason worth keeping; they are named below
// with that reason, and a third has to be argued for here before it can exist.
//
// **Scope is `app/` and that is a decision, not an oversight.** Repositories re-throw by contract
// (`src/repositories/AnimeRepository.ts`'s `optimisticLibraryUpdate` rolls back and re-throws for
// exactly this reason), so the screen is where a failure either becomes words or becomes nothing.
// `src/` holds no bare swallow today; if one ever appears there it is a different argument, about
// a contract rather than about a user being told.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** Every .ts/.tsx file under app/, as [relative path, contents] pairs — the same hand-rolled walk
 * `__tests__/deadCode.test.ts` and `__tests__/sectionLabel.test.ts` use, and for the same reason:
 * `readdirSync`'s `recursive` option needs a newer Node than this repo pins. */
function routeSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) out.push([rel, read(rel)]);
    }
  };
  walk('app');
  return out;
}

/**
 * A handler that discards the error and does nothing else: `.catch(() => {})` and its equivalents
 * (`(_) => {}`, `=> undefined`, `=> null`, `=> void 0`). A handler with a body is not matched and
 * is not the subject here — `app/(tabs)/index.tsx`'s `flushPendingPrivacyConsent(false).catch(...)`
 * sets a flag that turns into a visible state, and `runWrite`'s catch is the snackbar itself.
 */
const SWALLOW = /\.catch\(\s*(?:\(\s*\w*\s*\)|\w+)\s*=>\s*(?:\{\s*\}|undefined|null|void 0)\s*\)/;

/** The name of the call whose rejection is being discarded: the identifier immediately left of
 * `.catch(`, with its own argument list. Arguments containing a nested call are not matched, which
 * is reported as an unnamed swallow below rather than passed over. */
const SWALLOWED_CALL = /([A-Za-z_$][\w$]*)\s*\([^()]*\)\s*\.catch\(/;

/**
 * Lines that are comments. **This exists because of a real false positive and not a hypothetical
 * one:** `app/series/[id].tsx`'s own header on `confirmRemove` quotes the removed line,
 * `deleteSeries(...).catch(() => {})`, as the thing it replaced — so a scanner that does not know
 * what a comment is fails on the very fix this test was written to hold. A swallow written after
 * code on a line with a trailing comment is still caught, because the code is not what is trimmed.
 */
const isCommentLine = (line: string): boolean => /^\s*(?:\/\/|\/\*|\*)/.test(line);

/**
 * The two swallows that are allowed, each with the reason that earns it. **A failure here is not a
 * prompt to add a third line** — it is the question of whether the user is told, asked again.
 */
const ALLOWED: ReadonlyArray<{ readonly where: string; readonly why: string }> = [
  {
    where: 'app/onboarding/privacy.tsx → recordDeviceConsent',
    why: 'Best-effort, and written after the write that matters: the account already carries the consent stamp, so a failure costs a repeat of the notice rather than consent going unrecorded.',
  },
  {
    where: 'app/series/[id].tsx → clearNewSeasonAvailable',
    why: 'Passive dismissal of a badge, not a user-initiated write: a failure means the "New season!" nudge is still there next visit, which re-offers itself.',
  },
];

/** `file → call` for every discarded rejection in `app/`, sorted, so the expectation below is a
 * set comparison rather than a count that passes while naming the wrong lines. */
function swallowedWrites(): string[] {
  const found: string[] = [];
  for (const [path, source] of routeSourceFiles()) {
    for (const line of source.split('\n')) {
      if (isCommentLine(line) || !SWALLOW.test(line)) continue;
      const call = SWALLOWED_CALL.exec(line)?.[1] ?? `(unnamed) ${line.trim()}`;
      found.push(`${path} → ${call}`);
    }
  }
  return found.sort();
}

describe('every failed write in app/ reaches the user, or has a reason not to', () => {
  // Derived from the allowlist above, not from a run: these two are the whole of what may discard
  // a rejection, so the expected list *is* the allowlist's `where` fields in sorted order.
  it('the only discarded rejections are the two that are argued for', () => {
    expect(swallowedWrites()).toEqual(ALLOWED.map((entry) => entry.where).sort());
  });

  // The other direction, which matters when a swallow is *removed*: an allowlist entry that no
  // longer corresponds to anything is a standing permission nobody reviewed. The assertion above
  // already catches it as an inequality; this one says so in words at the point of failure.
  it('no allowlist entry is stale', () => {
    const found = swallowedWrites();
    for (const entry of ALLOWED) {
      expect([entry.where, found.includes(entry.where)]).toEqual([entry.where, true]);
    }
  });

  // prd/44 criterion 2. The two Remove paths — the Library's card menu and the Detail screen's
  // button — are the same action on two surfaces, and they failed to say the same thing for as
  // long as one of them said nothing at all. The template literals interpolate differently
  // (`target.title` against `title`), so what is pinned is the two fragments either side of the
  // name, which is the whole of the sentence the user reads.
  it('both Remove paths word the failure identically', () => {
    const OPENING = 'Couldn\'t remove "';
    const CLOSING = '". It\'s still in your library.';
    for (const path of ['app/(tabs)/index.tsx', 'app/series/[id].tsx']) {
      const source = read(path);
      expect([path, source.includes(OPENING), source.includes(CLOSING)]).toEqual([path, true, true]);
    }
  });
});
