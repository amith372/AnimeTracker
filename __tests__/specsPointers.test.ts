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
//   3. **A comment cites a source path that is not there, or sends a reader to "the plan doc".**
//      Added by prd/36 step 3 (plan 50). The same hazard as 1 and 2 and the same silence: nothing
//      typechecks a path inside a comment, nothing greps it, and the sentence still reads
//      plausibly. prd/36 measured 12 dangling citations and seven comments pointing at sections of
//      PLAN.md that it has not had since the 2026-11-08 split -- and the arm below is what stops
//      the thirteenth and the eighth.
//
// **How the figures below were derived** (prd/36 step 3's instruction, and all of it by the same
// extraction this file performs, re-run 2026-12-02): the comment prose of every .ts/.tsx/.sql file
// under src, app, supabase and __tests__ holds **544** citations of a repo path -- **518** in
// .ts/.tsx and **26** in .sql. **Eleven name a path that does not exist**, and every one of them is
// exempt on purpose: nine in .ts/.tsx (eight marking the target as deleted, one the postgrest-js
// vendor path at a pinned version) and two in supabase/migrations.
//
// **The arm runs over .ts/.tsx and skips supabase/migrations, which is a deliberate hole.** prd/36
// measured its census over the .ts/.tsx tree, and a migration is an append-only dated record: its
// comments describe the schema at the moment it ran, so "this path does not exist today" is not the
// same defect there that it is in live code. The two dangling citations in migrations were read by
// hand instead of asserted over.
/// <reference types="node" />
import { existsSync, readFileSync, readdirSync } from 'fs';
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

// A repo-path citation inside a comment: `src/...`, `app/...`, `supabase/...` or `__tests__/...`
// ending in a real extension. The extension requirement is what keeps an import-style reference
// (`src/domain/consentGate`, no suffix) and a package name (`@supabase/supabase-js`) out of the
// census -- neither is a claim about a file on disk, and only such a claim can dangle. The
// lookbehind drops the `@scope/` case for the same reason.
const PATH_CITATION = /(?<![A-Za-z0-9@/_-])((?:src|app|supabase|__tests__)\/[A-Za-z0-9_\-./()[\]]*?\.(?:tsx?|sql))/g;

// q2 rule 1: a citation to a path that does not exist is allowed where the same sentence marks the
// target deleted, replaced or historical. These are the words that do it -- "replacement" included
// because realtime.ts:2 uses exactly that form ("the direct-Postgres-cutover replacement for
// src/sync/pull.ts"), which is the rule being satisfied and not evaded.
const DELETION_MARKER = /\b(deleted|removed|gone|superseded|replacement|replaced|no longer)\b/i;

// q4 option 1, sharing one implementation with q2 as the sign-off requires: a package name and a
// version beside the path. This is what exempts apiCacheWriteIssued.test.ts:6's
// `src/PostgrestBuilder.ts` -- postgrest-js's own internal path at a pinned 2.112.2 -- without an
// allowlist, so the next vendor citation in good form passes with no change here.
const VENDOR_MARKER = /[A-Za-z0-9@./-]+\s+\d+\.\d+\.\d+/;

/** The nickname Class A was made of: seven comments said it, and none named a file. */
const PLAN_DOC_NICKNAME = /plan doc/i;

interface PathCitation {
  file: string;
  path: string;
  /** The comment sentence the path sits in -- the unit q2's rule is written in terms of. */
  sentence: string;
}

/**
 * Comment prose, split into sentences. Consecutive comment lines are joined into one block first,
 * because every citation in this repo wraps across lines -- a line-by-line reader would see
 * "copied verbatim from" and "the now-deleted src/sync/pull.ts" as separate claims and would hold
 * the second to a rule the first satisfies.
 */
function commentSentences(body: string, sqlComments: boolean): string[] {
  const blocks: string[] = [];
  let current: string[] = [];
  for (const raw of body.split('\n')) {
    const line = raw.trim();
    const isComment = sqlComments
      ? line.startsWith('--')
      : line.startsWith('//') || line.startsWith('*') || line.startsWith('/*');
    if (isComment) {
      current.push(line.replace(/^(--|\/+|\/\*+|\*+\/?)\s?/, ''));
    } else if (current.length > 0) {
      blocks.push(current.join(' '));
      current = [];
    }
  }
  if (current.length > 0) blocks.push(current.join(' '));
  return blocks.flatMap((block) => block.split(/(?<=[.!?])\s+/));
}

/**
 * Every repo-path citation in a comment, over the files prd/36's census covered: .ts and .tsx,
 * skipping supabase/migrations (append-only dated records -- see the header) and this file, which
 * has to spell out the paths it forbids. Same self-exemption __tests__/sectionLabel.test.ts makes.
 */
function pathCitations(): PathCitation[] {
  const out: PathCitation[] = [];
  for (const [file, body] of citableSourceFiles()) {
    if (!/\.tsx?$/.test(file)) continue;
    if (file.startsWith('supabase/migrations/')) continue;
    if (file.endsWith('specsPointers.test.ts')) continue;
    for (const sentence of commentSentences(body, false)) {
      for (const [, path] of sentence.matchAll(PATH_CITATION)) {
        out.push({ file, path, sentence });
      }
    }
  }
  return out;
}

describe('source comments cite paths that are there', () => {
  // Derived in the header: 518 in .ts/.tsx on 2026-12-02. The floor is well under that so ordinary
  // deletion never fails this, but a regex that silently stops matching does -- without it every
  // assertion below would pass vacuously, which is the failure mode the eleven-anchor count above
  // exists to catch for the other half of this file.
  it('finds the census, not a fraction of it', () => {
    expect(pathCitations().length).toBeGreaterThan(400);
  });

  it('every cited path exists, unless its sentence marks it gone or names a vendor version', () => {
    const offenders = pathCitations()
      .filter(({ path }) => !existsSync(join(repoRoot, path)))
      .filter(({ sentence }) => !DELETION_MARKER.test(sentence) && !VENDOR_MARKER.test(sentence))
      .map(({ file, path }) => `${file} -> ${path}`);
    expect(offenders).toEqual([]);
  });

  it('no comment sends a reader to "the plan doc"', () => {
    // PLAN.md is Phase 12 history plus a Phase 13 backlog and has had no §1 or §4 since plan 2
    // moved that content to SPECS.md. Seven comments used the nickname, so neither arm above could
    // see them -- they named no file at all. CLAUDE.md uses the same nickname twice, which is why
    // this is a ban rather than a one-time fix.
    const offenders = citableSourceFiles()
      .filter(([file]) => !file.endsWith('specsPointers.test.ts'))
      .filter(([file, body]) =>
        commentSentences(body, /\.sql$/.test(file)).some((s) => PLAN_DOC_NICKNAME.test(s)),
      )
      .map(([file]) => file);
    expect(offenders).toEqual([]);
  });
});
