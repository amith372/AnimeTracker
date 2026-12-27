// Reads the client source tree, the same way __tests__/noLibraryWipe.test.ts does and for the same
// reason: what matters here is a property of the source, not of a render. "Every section heading
// reads as the same element" is not something a snapshot of one screen can hold — it is a claim
// about all of them at once.
//
// What it guards: nine hand-rolled eyebrow labels (four font sizes, three letter-spacing values,
// literal uppercase strings rather than `textTransform`, so there was no single switch) collapsed
// into src/components/SectionLabel.tsx on 2026-10-22 — sentence case, 12px, letterSpacing 0. A
// tenth, app/reconcile.tsx's, upper-cased at render and so was invisible to the review's own grep.
//
// The regression is silent: a future session adding a tracked-caps heading to one new screen
// compiles, typechecks and passes everything else, and the drift starts again from one site.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');

/**
 * Every .ts/.tsx file under src/ and app/, as [relative path, contents] pairs.
 *
 * A hand-rolled walk rather than `readdirSync(dir, { recursive: true })`, which needs a newer Node
 * than this repo pins. Scanning src/ and app/ (not __tests__/) is also what keeps this file from
 * matching itself: it necessarily names the very treatments it forbids.
 */
function clientSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
        out.push([rel, readFileSync(join(repoRoot, rel), 'utf8')]);
      }
    }
  };
  walk('src');
  walk('app');
  return out;
}

const sources = clientSourceFiles();
/** Comment bodies name the old treatment on purpose; only code lines are evidence of it. */
const codeLines = (body: string): string[] =>
  body.split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line));

describe('one section-label treatment', () => {
  test('finds the client source tree at all', () => {
    // Guards every assertion below: a walk that returned nothing would make them vacuously true.
    expect(sources.length).toBeGreaterThan(50);
    expect(sources.map(([path]) => path)).toContain('src/components/SectionLabel.tsx');
  });

  test('the component states the three values the nine disagreed on', () => {
    const [, body] = sources.find(([path]) => path === 'src/components/SectionLabel.tsx')!;
    expect(body).toContain('fontSize: 12');
    expect(body).toContain('letterSpacing: 0');
    expect(body).toContain('color: colors.textFaint');
  });

  test('no screen tracks out a label of its own', () => {
    // letterSpacing survives in exactly two places, neither an eyebrow: the share page's wordmark
    // and the grid's "New season!" overlay badge, both brand/chrome rather than a section heading.
    // Anything else is the old treatment coming back.
    const allowed = new Set([
      'src/components/SectionLabel.tsx',
      'src/components/web/WebSidebar.tsx',
      'app/s/[slug].tsx',
      // The badge, not the screen: plan 97 step 3 moved the Library's grid tile and its styles to
      // this file on 2026-12-27, and `app/(tabs)/index.tsx` now tracks out nothing at all.
      'src/components/library/LibraryGridCard.tsx',
    ]);
    const offenders = sources
      .filter(([path]) => !allowed.has(path))
      .filter(([, body]) => codeLines(body).some((line) => line.includes('letterSpacing')));
    expect(offenders.map(([path]) => path)).toEqual([]);
  });

  test('no heading is a shouted literal, and none shouts at render', () => {
    // The six strings the review anchored, plus the render-time upper-case reconcile used. A JSX
    // text node in caps is the tell; SCREAMING_CASE identifiers and enum values are not, so this
    // matches only a line that is a bare capitalised phrase between tags or on its own.
    const shouted = /(^|>)\s*(STATUS|COUNT|KIND|GENRE|ADD AS|SEASONS &amp; MOVIES|WHY DID YOU STOP\?|HOW FAR DID YOU GET\?)\s*(<|$)/;
    // `charAt(0).toUpperCase()` is sentence-casing a season name, the opposite move — excluded by
    // shape rather than by filename, so a shouted heading in a repository file is still caught.
    const shouts = (line: string): boolean =>
      line.includes('.toUpperCase()') && !line.includes('charAt(0).toUpperCase()');
    const offenders = sources.filter(([, body]) =>
      codeLines(body).some((line) => shouted.test(line) || shouts(line)),
    );
    expect(offenders.map(([path]) => path)).toEqual([]);
  });
});
