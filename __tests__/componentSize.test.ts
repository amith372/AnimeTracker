// Plan 97 step 5 (`prd/97` q6 (a), §8 step 5) — the one thing in this repo that counts component
// lines, and the reason it exists is edge case 6: *"nothing in this repo counts component lines, and
// nothing will unless a test does. If no test holds criterion 1, it is true on the day it lands and
// unverified after."* That is `CLAUDE.md`'s "a false claim about a mechanism is invisible to any test"
// pointed at this plan's own success criterion, and this file is the answer to it.
//
// **A FLOOR, NOT A PIN, IN BOTH HALVES** (q6 (a)). A pin on today's tree goes red on the next
// legitimate change and teaches a session to edit the test; a floor only goes red on the thing it is
// about. So:
//
//   1. **No NEW component function in `app/` exceeds 400 code lines.** The 400 is asserted as a
//      constant of its own, so relaxing it is a visible, reviewable edit rather than a number quietly
//      drifting inside an expectation.
//   2. **Today's four exceptions MAY ONLY SHRINK.** Each is named with the figure it was measured at
//      and the date, and asserted with `toBeLessThanOrEqual`. A refactor that takes `LibraryScreen` to
//      550 passes; one that takes it to 601 fails. **Each exception is a standing record of
//      unfinished work rather than a number this arm tolerates.**
//   3. **An exception that drops under 400 must leave the list.** Otherwise the four decay into
//      permanent grandfathering, and the arm would keep claiming work is outstanding after it is done.
//
// ⚠️ **`LibraryScreen`'s 600 IS `prd/97` CRITERION 1**, restated at the user's decision on 2026-12-26
// from an unreachable 400 and landed by step 4 at exactly 600 — met with no margin at all. Once this
// file exists, that criterion is mechanically held rather than true-on-the-day, which is the whole of
// edge case 6. The margin being zero is an argument for the two render branches (332 code lines,
// `build_plan.md`'s "What is still owed"), not a reason to call the ceiling comfortable.
//
// ⚠️ **THE HOLE THIS ARM CANNOT SEE, NAMED RATHER THAN CLOSED: `app/` IS THE WHOLE OF ITS SCOPE, AND
// PLAN 97 STEP 3 BUILT AN ESCAPE ROUTE OUT OF IT.** A 700-line component moved to
// `src/components/<screen>/` leaves this arm's sight entirely. Nothing is exploiting that today — the
// five files under `src/components/library/` measure 40 to 79 code lines — and the scope is `app/`
// because that is what q6 (a) decided. **Widening it to `src/components/` is a criterion change, which
// belongs in a PRD and not in a session**; it is recorded in `build_plan.md`'s "What is still owed".
//
// **Why the span parser is real code with a mutation proof** (plan 95's bar): it is an instrument,
// instruments can be wrong, and an instrument that under-counts makes every assertion below pass over
// a tree that has outgrown them. The mutations run against it are in plan 97's heading.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** A file's lines, with CR stripped. ⚠️ **One file under `app/` is CRLF on disk** —
 * `app/onboarding/login.tsx`, 181 of 181 line endings, measured in bytes on 2026-12-27 — and a
 * `split('\n')` leaves its lines ending in `\r`, so `line === '}'` is false for every one of them
 * and `LoginScreen` parses as a component that never closes. **It failed exactly that way on the
 * first run of this arm**, which is the instrument being wrong in the direction that loses a
 * component rather than mis-sizing one. `core.autocrlf=true` here, so the mix is normal and this
 * tolerance is not a workaround for one file: never "fix" it by rewriting that file's endings. */
const linesOf = (rel: string): string[] => read(rel).split(/\r?\n/);

/** The ceiling, as a constant of its own so that relaxing it is an edit someone has to make on
 * purpose and a reviewer can see. `prd/97` criterion 1's original figure, which step 1 measured as
 * unreachable for `LibraryScreen` by the steps that plan actually had — hence the exceptions below,
 * which is what "weakened to what the work reaches" means in practice. */
const CEILING = 400;

/**
 * The four `app/` components that exceeded `CEILING` when this arm was written, with the code-line
 * count each was measured at. **Dated exceptions that may only shrink** — see the header.
 *
 * `LibraryScreen` is `prd/97` criterion 1 and was 680 before plan 97: steps 2 and 4 took it to 600
 * (step 3 took nothing off the component, all four of its targets already being sibling functions
 * outside it). The other three are untouched by plan 97 and carry step 1's own figures — q2 (a)
 * deliberately scoped that plan to one screen, so two of these are work this plan declined and
 * `AccountScreen` is one step 1 found by census that `prd/97` §2 never measured at all, having
 * ranked by FILE where criterion 1 is about COMPONENTS.
 */
const EXCEPTIONS: ReadonlyArray<readonly [string, string, number]> = [
  // [file, component, code lines when measured]
  ['app/(tabs)/index.tsx', 'LibraryScreen', 600], // 2026-12-27, plan 97 step 4 (was 680)
  ['app/series/[id].tsx', 'SeriesDetailScreen', 488], // 2026-12-26, plan 97 step 1
  ['app/(tabs)/recommend.tsx', 'RecommendScreen', 486], // 2026-12-26, plan 97 step 1
  ['app/onboarding/account.tsx', 'AccountScreen', 462], // 2026-12-26, plan 97 step 1
];

/** Every .ts/.tsx file under `app/`, hand-rolled for the reason every other walk in this suite is
 * (readdirSync's `recursive` option needs a newer Node than this repo pins). */
function appSourceFiles(): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) out.push(rel);
    }
  };
  walk('app');
  return out.sort();
}

/** A component function declaration: a `function` whose name is capitalised. Every component in
 * `app/` is a declaration rather than an arrow assigned to a const — asserted below, because the
 * day one is written the other way this pattern stops seeing it. */
const DECLARATION = /^(?:export default function|export function|function) ([A-Z]\w*)/;

type Component = {
  file: string;
  name: string;
  /** The declaration line through its closing brace, inclusive. */
  lines: string[];
  /** Lines that are neither blank nor comment-only. */
  code: number;
};

/**
 * §2's instrument, with one deliberate difference, and the difference is a finding of this plan.
 *
 * §2 took a span as running *"to the line before the next `^function`"*, which is right only while
 * the component has a next function to stop at. ⚠️ **Plan 97 step 3 broke exactly that**: once the
 * four sibling components left `app/(tabs)/index.tsx`, `LibraryScreen` was the only declaration in
 * the file, so its span ran to EOF and swallowed the 157-line `useStyles` object — **700 code lines
 * where the component is 600**, a 17% over-count that looks precisely like a measurement. So the span
 * here ends at the first column-0 `}`, which is where a top-level declaration's body closes under
 * this repo's formatting, and which reproduces step 1's three untouched figures (488 / 486 / 462)
 * exactly. A trailing brace that is not the function's own would end the span EARLY and under-count,
 * so the structural arm below asserts the shape rather than trusting it.
 *
 * "Comment" is §2's definition: a line whose first non-space characters are `//`, `*` or `/*`. It
 * counts a line of a block comment and a line of prose inside JSX alike, which is the point — this
 * repo's comment convention is a floor, and a count that punished it would be an argument for
 * deleting comments.
 */
function componentsIn(file: string): Component[] {
  const lines = linesOf(file);
  const found: Component[] = [];
  for (let i = 0; i < lines.length; i++) {
    const match = DECLARATION.exec(lines[i]);
    if (!match) continue;
    let close = -1;
    for (let j = i + 1; j < lines.length; j++) {
      if (lines[j] === '}') {
        close = j;
        break;
      }
    }
    if (close === -1) {
      found.push({ file, name: match[1], lines: lines.slice(i), code: -1 });
      continue;
    }
    const span = lines.slice(i, close + 1);
    const code = span.filter((line) => {
      const trimmed = line.trim();
      return trimmed !== '' && !trimmed.startsWith('//') && !trimmed.startsWith('*') && !trimmed.startsWith('/*');
    }).length;
    found.push({ file, name: match[1], lines: span, code });
  }
  return found;
}

const ALL: Component[] = appSourceFiles().flatMap(componentsIn);

describe('the instrument, before anything it measures', () => {
  // Non-vacuity first, and it is anchored at index 0 rather than on the presence of a string: a
  // parser that drifted onto the JSDoc above a declaration would still "find" the component and
  // would over-count every one of them by the length of its own documentation. `lines[0]` being the
  // declaration itself is the thing no comment can satisfy.
  test('every span begins at its own declaration line, not at the prose above it', () => {
    expect(ALL.length).toBeGreaterThan(30);
    for (const component of ALL) {
      expect([component.file, component.name, DECLARATION.test(component.lines[0])]).toEqual([
        component.file,
        component.name,
        true,
      ]);
      expect(component.lines[0]).toContain(`function ${component.name}`);
    }
  });

  test('every span closes on a brace of its own, and no two overlap', () => {
    // The column-0 `}` heuristic's one failure mode is ending a span early on a brace that belongs
    // to something nested. Two structural properties catch it: a span whose last line is not `}` was
    // never closed at all (`code: -1`), and spans within a file must be disjoint and in order — an
    // early close followed by the same file's next declaration would still be ordered, but a span
    // that ran PAST the next declaration would not be.
    for (const component of ALL) {
      expect([component.file, component.name, component.code]).not.toEqual([
        component.file,
        component.name,
        -1,
      ]);
      expect(component.lines[component.lines.length - 1]).toBe('}');
    }
    for (const file of appSourceFiles()) {
      const inFile = componentsIn(file);
      const starts = inFile.map((c) => linesOf(file).indexOf(c.lines[0]));
      for (let i = 1; i < inFile.length; i++) {
        expect([file, inFile[i].name, starts[i] > starts[i - 1] + inFile[i - 1].lines.length - 1]).toEqual([
          file,
          inFile[i].name,
          true,
        ]);
      }
    }
  });

  test('no component in app/ is written as an arrow, which is what the pattern would miss', () => {
    // The pattern only sees `function Name`. If a component is ever written `const Name = (...) =>`
    // it escapes the whole arm silently, so the escape is asserted shut rather than assumed. A
    // capitalised const holding DATA is fine and common (`app/s/[slug].tsx`'s `BUCKETS`), so what is
    // banned is specifically one that takes parameters and returns.
    const offenders: string[] = [];
    for (const file of appSourceFiles()) {
      for (const line of linesOf(file)) {
        if (/^(?:export )?const [A-Z]\w* *(?::[^=]*)?= *(?:\(|function\b|React\.memo|memo\()/.test(line)) {
          offenders.push(`${file}: ${line.trim()}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe('no new component in app/ outgrows its route file', () => {
  test('the ceiling is 400, stated once', () => {
    // Asserted so that relaxing it costs an edit to a line whose only job is to say what the rule is.
    // `prd/97` criterion 1's own figure; weakening it for a specific component is what EXCEPTIONS is
    // for, and weakening it for everything is a decision for the user.
    expect(CEILING).toBe(400);
  });

  test('every component over the ceiling is one of the four named exceptions', () => {
    // Counted off the tree rather than off the list: a fifth is the failure this arm exists for, and
    // a test that only checked the four would never see it.
    const over = ALL.filter((c) => c.code > CEILING).map((c) => `${c.file} :: ${c.name}`);
    expect(over.sort()).toEqual(EXCEPTIONS.map(([file, name]) => `${file} :: ${name}`).sort());
  });

  test.each(EXCEPTIONS)('%s :: %s may only shrink from %i', (file, name, measured) => {
    const component = ALL.find((c) => c.file === file && c.name === name);
    expect(component).toBeDefined();
    expect(component!.code).toBeLessThanOrEqual(measured);
  });

  test('an exception that has come under the ceiling has been taken off the list', () => {
    // The third half of the floor. Without this the four grandfather themselves: a component
    // refactored to 380 would keep its row, and the row is a standing claim that the work is still
    // outstanding. Clearing it is a one-line deletion, which is the friction this creates on purpose.
    const stale = EXCEPTIONS.filter(([file, name]) => {
      const component = ALL.find((c) => c.file === file && c.name === name);
      return component !== undefined && component.code <= CEILING;
    }).map(([file, name]) => `${file} :: ${name} is now under ${CEILING} — delete its row`);
    expect(stale).toEqual([]);
  });
});
