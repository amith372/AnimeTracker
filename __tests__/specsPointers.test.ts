// Reads CLAUDE.md, SPECS.md and the source tree, the same way __tests__/sectionLabel.test.ts and
// __tests__/noLibraryWipe.test.ts do and for the same reason: the claim is a property of the files
// as a set, not of any render, and no screen can hold it.
//
// What it guards. Plan 2 (2026-11-08) moved the Data model, the status-derivation table and all
// nine feature specs out of CLAUDE.md into SPECS.md -- 32KB, almost exactly half the file -- and
// left behind a "Where to read" table of grep anchors, because the point of the split is that a
// session reads the spec on demand instead of every time. That arrangement has two silent failure
// modes, and both of them typecheck:
//
//   1. A heading in SPECS.md gets reworded, and every anchor pointing at it quietly stops landing.
//      Nothing else in the repo notices: the table still reads plausibly, and `grep` just returns
//      nothing. This is the same hazard build_plan.md's standing lesson records about the 19 source
//      comments citing prd/5 and prd/6 by path.
//   2. A new comment cites `CLAUDE.md §N`. Those section numbers do not exist in CLAUDE.md any
//      more -- they are SPECS.md's -- so the citation names a place its target has never been. The
//      existing citations were all re-pointed in the commit that moved the text; this is what keeps
//      the next one from drifting back. **No count is stated here on purpose** (prd/36 step 2): this
//      header claimed 47 and CLAUDE.md claimed 34, at most one was ever right, and neither was the
//      count -- citations come and go with ordinary work, so the test is the census, not a number
//      written beside it.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const claudeMd = readFileSync(join(repoRoot, 'CLAUDE.md'), 'utf8');
const specsMd = readFileSync(join(repoRoot, 'SPECS.md'), 'utf8');

/**
 * The anchors CLAUDE.md's "Where to read" table tells a session to grep for, read out of the table
 * itself rather than hardcoded here -- so adding a row to the table extends this test by itself,
 * which is the only way the pin stays honest as the table grows.
 *
 * Each row's last cell is the anchor, in backticks: `| ... | `### 8. Push to MyAnimeList` |`.
 */
function whereToReadAnchors(): string[] {
  const section = claudeMd.slice(claudeMd.indexOf('## Where to read'));
  const table = section.slice(0, section.indexOf('\n\n**The rule that came with the split'));
  const anchors: string[] = [];
  for (const line of table.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    // A data row is `| text | `anchor` |` -> ['', text, `anchor`, ''].
    if (cells.length !== 4 || !cells[2].startsWith('`')) continue;
    anchors.push(cells[2].replace(/`/g, ''));
  }
  return anchors;
}

/** Every .ts/.tsx/.sql file a comment could cite from -- the client, the tests, the backend. */
function citableSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) {
        if (entry.name === 'node_modules') continue;
        walk(rel);
      } else if (/\.(ts|tsx|sql)$/.test(entry.name)) {
        out.push([rel, readFileSync(join(repoRoot, rel), 'utf8')]);
      }
    }
  };
  walk('src');
  walk('app');
  walk('supabase');
  walk('__tests__');
  return out;
}

describe("CLAUDE.md's pointers into SPECS.md", () => {
  // Eleven rows were written by hand on 2026-11-08: Data model, Status derivation, and one per
  // feature spec 1-9. Counted off the table, not off what the parser returned -- if the parser
  // silently matched nothing, every other assertion in this block would pass vacuously.
  it('finds all eleven anchors in the Where to read table', () => {
    expect(whereToReadAnchors()).toHaveLength(11);
  });

  it('every anchor is a literal heading in SPECS.md', () => {
    for (const anchor of whereToReadAnchors()) {
      // Anchored to a line start, because that is what makes it a heading rather than a mention of
      // one in prose -- `grep -n '### 8. Push' SPECS.md` has to land on the section itself.
      const isHeading = specsMd.split('\n').some((line) => line.startsWith(anchor));
      expect(isHeading ? anchor : `${anchor} (no such heading in SPECS.md)`).toBe(anchor);
    }
  });

  it('names SPECS.md for all nine feature specs', () => {
    const anchors = whereToReadAnchors();
    for (let n = 1; n <= 9; n += 1) {
      expect(anchors.some((a) => a.startsWith(`### ${n}.`))).toBe(true);
    }
  });
});

describe('the moved sections are cited where they now live', () => {
  it('no source comment cites a CLAUDE.md section number', () => {
    // Section numbers belong to SPECS.md now. This file is exempt by necessity: it has to name the
    // pattern it forbids, same carve-out __tests__/sectionLabel.test.ts makes for itself.
    const offenders = citableSourceFiles()
      .filter(([path]) => !path.endsWith('specsPointers.test.ts'))
      .filter(([, body]) => /CLAUDE\.md(['`\s]|'s)*\s*(Feature specs?\s*)?§/.test(body))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });

  it('CLAUDE.md no longer holds the sections it points at', () => {
    // The other half of the split: if someone pastes the Data model back in, the two files both
    // claim it and the next correction lands in whichever one that session happened to read.
    expect(claudeMd).not.toMatch(/^## Data model$/m);
    expect(claudeMd).not.toMatch(/^### Status derivation/m);
    expect(claudeMd).not.toMatch(/^## Feature specs/m);
  });

  it('SPECS.md holds them exactly once each', () => {
    expect(specsMd.match(/^## Data model$/gm)).toHaveLength(1);
    expect(specsMd.match(/^### Status derivation/gm)).toHaveLength(1);
    expect(specsMd.match(/^## Feature specs/gm)).toHaveLength(1);
  });
});
