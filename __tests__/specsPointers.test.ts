// Reads CLAUDE.md, SPECS.md and the source tree, the same way __tests__/sectionLabel.test.ts and
// __tests__/noLibraryWipe.test.ts do and for the same reason: the claim is a property of the files
// as a set, not of any render, and no screen can hold it.
//
// What it guards. Plan 2 (2026-11-08) moved the Data model, the status-derivation table and all
// nine feature specs out of CLAUDE.md into SPECS.md -- almost exactly half the file as it then
// stood, and 53KB as of 2026-12-19 -- and left behind a "Where to read" table of grep anchors,
// because the point of the split is that a session reads the spec on demand instead of every time.
// That arrangement has two silent failure modes, and both of them typecheck:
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
//      written beside it. **The size above carries its date for the same family of reason** (plan
//      91): this header and CLAUDE.md both said "32KB" where SPECS.md was 34,443 bytes at the split
//      and 52,939 when it was measured on 2026-12-19. A header asserts nothing, so nothing went red
//      -- and a file's own size is checkable only by someone who thinks to run `git cat-file -s`.
//      Hence the rule in CLAUDE.md's "Three rules about this split": a size figure is written only
//      with the date it was measured, while a ratio of a past edit needs none.
//   3. **A comment cites a source path that is not there, or sends a reader to "the plan doc".**
//      Added by prd/36 step 3 (plan 50). The same hazard as 1 and 2 and the same silence: nothing
//      typechecks a path inside a comment, nothing greps it, and the sentence still reads
//      plausibly. prd/36 measured 12 dangling citations and seven comments pointing at sections of
//      PLAN.md that it has not had since the 2026-11-08 split -- and the arm below is what stops
//      the thirteenth and the eighth.
//
//   4. **A comment cites `prd/N` and that PRD has been deleted, by a route no document named.**
//      Added by plan 90 step 3. CLAUDE.md said one mechanism -- build_plan.md's citation key -- and
//      the tree used another in 49 of 50 places: an inline `git show <sha>:prd/N-name.md` pointer in
//      the same file, the convention the key superseded on 2026-11-27 *going forward*. Neither
//      instrument that was supposed to catch a dangling one could see the class: `af0cb4f`'s hand
//      sweep greps for a `prd/<n>-<name>.md` string, so a bare `prd/53` has no `-<name>.md` to
//      match, and this file's own PATH_CITATION opens `(?:src|app|supabase|__tests__)/`, so no
//      `prd/` path has ever been in its census. **Two instruments blind in the same direction**, and
//      the one site they both missed -- sharedLibraryMapping.test.ts's bare `prd/53` -- is what plan
//      90 step 2 repaired.
//
//      ⚠️ **This arm does NOT reuse DELETION_MARKER, and that is the point of it** (prd/90
//      criterion 3). A comment saying "this PRD was deleted" with no pointer and no key row
//      satisfies that regex while resolving nowhere, so a word-based exemption here would pass the
//      single real defect in the repo. **What resolves a `prd/N` citation is a pointer or a row,
//      never a word.**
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
//
// **And the `prd/N` figures, derived on 2026-12-19 before the arm was written** (plan 90 step 3's
// instruction -- on paper from the tree, never read off what the assertion returned): the comment
// prose of the same file set holds **600** `prd/N` citations across **174** files naming **55**
// distinct numbers. **548 name a prd/ file that is still on disk.** Of the **52** that do not:
// **47** resolve through build_plan.md's citation key (prd/21 x5, prd/30 x2, prd/44 x4, prd/48 x6,
// prd/55 x4, prd/57 x26) and **5** through an inline pointer in their own file (prd/54 x4, and
// **prd/53 x1 -- sharedLibraryMapping.test.ts, the site plan 90 step 2 repaired**). **None is
// unresolved**, which is true only as of that step; it was one before.
//
// ⚠️ **PRD/90 PUTS THE DANGLING COUNT AT 50 AND THIS ARM MEASURES 52, AND NEITHER NUMBER IS WRONG --
// THEY COUNT DIFFERENT THINGS. Writing the arm is what separated them, and the difference matters
// more than either figure.** Two causes, in opposite directions:
//
//   - **+3, the migrations hole.** prd/2 twice and prd/4 once sit in supabase/migrations, which this
//     arm skips for the reason the paragraph above gives (edge case 3). Those are outside the census
//     by design, not missed.
//   - **-42, and this is the finding: a pointer is not a citation, and PRD_CITATION's lookbehind
//     excludes `<sha>:prd/N-` for that reason.** prd/90's census counted the pointer strings
//     themselves, so for eight numbers -- prd/2, 3, 4, 11, 14, 22, 25, 34 -- **every single
//     "citation" it counted IS the pointer**. src/domain/series.ts:118 is the shape: the comment
//     cites *"plan 14"* by plan number and the only `prd/14` in the file is inside
//     `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md`. There is nothing there for a
//     reader to fail to follow. **So prd/90's "49 of 50 carry an inline pointer" is circular for 42
//     of the 50** -- the citation and the pointer are one string -- and the eight numbers drop out of
//     this census entirely rather than resolving. The five that remain are the genuine shape: a bare
//     `prd/N` in prose, resolved by a pointer elsewhere in the same file.
//
// **These figures moved once since, on 2026-12-19, and by exactly one citation: plan 75 step 2**
// (prd/61) deleted the probe blocks in RecommendationRepository.ts, which carried that file's only
// two `prd/N` citations -- a live `prd/20` and the tree's last dangling `prd/21` in client code --
// while the guard it added to deadCode.test.ts cites `prd/61` twice. So the file count and the
// total are unchanged, the dangling count fell 53 -> 52 and the key-resolved 48 -> 47, and prd/21
// went x6 -> x5. **The arm's instrument did not change**; one of the things it counts was deleted.
// Corrected here because a figure this file writes about its own census is wrong the moment an edit
// moves it and no assertion goes red -- which is the shape prd/91 is about, not a decision taken
// ahead of it: this is only the upkeep the existing figure already implies. **Plan 91 was signed off
// later the same day and it does NOT reach this census** -- its scope is a figure a document writes
// about a document's own SIZE, and it excluded every other number by name. So these counts are
// governed by prd/36's "no count is stated here on purpose" above, not by plan 91's dated-size rule,
// and whether a census figure should be written here at all is still open.
//
// **The PRD's decisions are untouched by this** (its q1-q7 all stand, and criterion 6 still forbids
// rewriting any of the nine pointers); what the measurement corrects is the account of how many
// citations there were to resolve. **It makes the arm sharper, not weaker:** the one site the plan
// exists for -- sharedLibraryMapping.test.ts's bare prd/53 -- is still in the census and is still
// resolved by nothing but step 2's pointer, which the mutation below records.
//
// **Two things this arm cannot see, stated rather than assumed.** Edge case 2: a deleted number
// later re-used by a new PRD would put a live file in front of the deleted one and this arm would
// pass on the live file -- a sentence, not a mechanism, since the 18 deleted numbers and the live
// prd/ files do not intersect today. Edge case 7: **this goes red the day a PRD is deleted, and
// stays red until its route lands.** That is the intended red, the same cost prd/87 q4 took on for
// docs/layout.md, and the next deletion will meet it.
/// <reference types="node" />
import { existsSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const claudeMd = readFileSync(join(repoRoot, 'CLAUDE.md'), 'utf8');
const specsMd = readFileSync(join(repoRoot, 'SPECS.md'), 'utf8');
// The citation key for deleted PRDs lives here, and plan 90 step 3's arm parses its rows out
// of the table rather than hardcoding them. CRLF on disk; nothing below depends on that.
const buildPlanMd = readFileSync(join(repoRoot, 'build_plan.md'), 'utf8');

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

// A `prd/N` citation in a comment, in BOTH forms the tree uses: the path (`prd/53-the-keys-that-
// deny-the-filters.md`) and the bare number (`prd/53`, `prd/48 q2(a)`, `prd/21`'s criterion 5).
// Matching on the number alone is what makes the two one census -- a bare citation carries no
// filename to compare, so the number is the only thing both forms share. The lookbehind keeps
// `git show 0d91049:prd/21-...` from being counted as a citation of its own: a pointer is the
// answer to a citation, not another one.
const PRD_CITATION = /(?<![A-Za-z0-9/_:-])prd\/(\d+)/g;

// An inline pointer, the convention the citation key superseded on 2026-11-27 and the one 49 of the
// 50 dangling citations actually use. The sha is NOT checked against git here and must not be:
// prd/90 criterion 6 and constraint 5 -- five of the nine pointers in the tree name a commit that
// is not the parent of the deletion and are still correct, because the file was untouched in
// between, so an audit that regenerates shas would "fix" five correct pointers. What a test can
// honestly assert is that a route is present.
const INLINE_POINTER = /git show\s+[0-9a-f]{7,40}:prd\/(\d+)-/g;

/** Every `prd/N-name.md` on disk, by number -- the live half of the census. */
function livePrdNumbers(): Set<string> {
  const out = new Set<string>();
  for (const name of readdirSync(join(repoRoot, 'prd'))) {
    const m = /^(\d+)-/.exec(name);
    if (m) out.add(m[1]);
  }
  return out;
}

/**
 * The numbers build_plan.md's citation key carries a row for, parsed out of the table itself rather
 * than hardcoded -- the same self-extending shape whereToReadAnchors() uses, so adding a row for a
 * newly deleted PRD extends this test by itself. That is the whole economy the key claims ("one row
 * here instead of a rewrite of every comment that names it"), and hardcoding the six would spend it.
 *
 * Each row is `| `prd/21` | plan 37 | `git show <sha>:prd/21-name.md` | what it was |`.
 */
function citationKeyNumbers(): string[] {
  const section = buildPlanMd.slice(buildPlanMd.indexOf('## Deleted PRDs, and where to read them'));
  const out: string[] = [];
  for (const line of section.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    // A data row is `| `prd/N` | plan | pointer | prose |` -> six cells with the empty ends.
    if (cells.length !== 6 || !cells[1].startsWith('`prd/')) continue;
    const m = /prd\/(\d+)/.exec(cells[1]);
    if (m) out.push(m[1]);
  }
  return out;
}

interface PrdCitation {
  file: string;
  number: string;
}

/**
 * Every `prd/N` citation in a comment, over the same file set the path census covers: .ts and .tsx,
 * skipping supabase/migrations and this file. Scoped the same way on purpose -- a migration's
 * citation is historical by nature (prd/90 edge case 3), and this file has to spell out the
 * citations it reasons about.
 */
function prdCitations(): PrdCitation[] {
  const out: PrdCitation[] = [];
  for (const [file, body] of citableSourceFiles()) {
    if (!/\.tsx?$/.test(file)) continue;
    if (file.startsWith('supabase/migrations/')) continue;
    if (file.endsWith('specsPointers.test.ts')) continue;
    for (const sentence of commentSentences(body, false)) {
      for (const [, number] of sentence.matchAll(PRD_CITATION)) {
        out.push({ file, number });
      }
    }
  }
  return out;
}

/**
 * The numbers a given file points at itself. **Same-file, never same-block** -- prd/90 edge case 5:
 * announcedControls.test.ts cites a bare `prd/54` at :67 and :220 and carries the pointer in its
 * header 60 and 213 lines up, and a reader of a test file has its header. A proximity rule would
 * flag both as defects; they are not defects.
 */
function inlinePointersIn(body: string): Set<string> {
  const out = new Set<string>();
  for (const [, number] of body.matchAll(INLINE_POINTER)) out.add(number);
  return out;
}

// **THE MUTATION BAR -- SIX RUN AT PLAN 90 STEP 4, 2026-12-19, FIVE CAUGHT AND ONE SURVIVOR THAT IS
// MEANT TO SURVIVE.** Each was applied alone, the suite run, and the file restored by raw bytes with
// its sha256 compared before and after -- never `git checkout`, which core.autocrlf would rewrite
// from LF to CRLF (build_plan.md was one of the files mutated, so this mattered).
//
//   **M1 -- delete step 2's inline pointer.** `git show d7f4397:prd/53-...` in
//   sharedLibraryMapping.test.ts replaced with the prose "the commit before its deletion".
//   **CAUGHT by "every cited PRD resolves", that assertion alone, in this suite and no other**, and
//   the failure names the site: `__tests__/sharedLibraryMapping.test.ts -> prd/53`.
//
//   **M2 -- delete a key row.** prd/57's row in build_plan.md (the heaviest: 26 citations in nine
//   files) made unparseable. **CAUGHT TWICE, which is the right answer**: "parses the citation key,
//   not an empty table" (six rows become five) and "every cited PRD resolves" (26 offenders). The
//   first is why that count is pinned -- a key parse that silently emptied would fail OPEN, every
//   citation resolving through a set with nothing in it.
//
//   ⚠️ **M3 -- point a citation at a sha that does not contain the file.** `d7f4397` changed to
//   `0000000`, which resolves to nothing. **SURVIVED, AND MUST.** This is prd/90 criterion 6 and
//   constraint 5 working as written: five of the nine pointers in the tree name a commit that is not
//   the parent of the deletion and are still correct, because the file was untouched in between, so
//   an arm that verified shas would "fix" five correct pointers while an audit regenerating them
//   would do the same. **What this test can honestly assert is that a route is PRESENT, not that it
//   resolves** -- the shas were verified by content once, by hand, at plan 90's sitting, and that
//   reading is the record. A reader who needs the guarantee checks the content, not this file.
//
//   **M4 -- the one the PRD says must fail, and it does.** A comment citing prd/11 (deleted
//   2026-11-23, no key row) added to src/domain/consentGate.ts with a DELETION WORD and no pointer:
//   "The reasoning was in prd/11, which has been deleted and is no longer in the tree." It satisfies
//   DELETION_MARKER completely. **CAUGHT by "every cited PRD resolves"** -- because this arm does not
//   consult that regex. Had it reused the path arm's exemption, this mutation would have passed and
//   the arm would have reproduced the exact hole it was written to close.
//
//   **M5 -- empty the census.** PRD_CITATION pointed at `zzz/` instead of `prd/`. **CAUGHT by "finds
//   the census, not a fraction of it"**, which is the only thing standing between a dead regex and
//   every other assertion in this block passing vacuously.
//
//   **M6 -- not asked for by the PRD, and it is the one that proves the resolution is SAME-FILE.**
//   A bare `prd/14` citation added to consentGate.ts, which carries no prd/14 pointer, while nine
//   other files in the tree do. **CAUGHT by "every cited PRD resolves"** -- so the arm is not a
//   disguised "this number is pointed somewhere in the repo" assertion, and edge case 5's rule is
//   real in both directions: announcedControls.test.ts's bare prd/54 passes on its own header 60 and
//   213 lines up, and a citation in a file with no header of its own does not.
describe('source comments cite PRDs a reader can still reach', () => {
  // Derived in the header: 600 on 2026-12-19. The floor sits well under it so ordinary churn never
  // fails this, but a regex that silently stops matching does -- without it every assertion below
  // would pass vacuously, which is the failure mode the eleven-anchor count exists to catch for the
  // Where-to-read half of this file.
  it('finds the census, not a fraction of it', () => {
    expect(prdCitations().length).toBeGreaterThan(500);
  });

  // The same non-vacuity guard for the other input. If the table's shape changes and the parser
  // matches nothing, every citation would resolve "by key row" through an empty set -- which fails
  // open, so it is pinned to the six rows counted off the table by hand.
  it('parses the citation key, not an empty table', () => {
    expect(citationKeyNumbers()).toHaveLength(6);
    expect(citationKeyNumbers()).toEqual(expect.arrayContaining(['21', '30', '44', '48', '55', '57']));
  });

  it('every cited PRD resolves: a live file, an inline pointer in the same file, or a key row', () => {
    const live = livePrdNumbers();
    const keyRows = new Set(citationKeyNumbers());
    const pointersByFile = new Map<string, Set<string>>();
    const offenders = prdCitations()
      .filter(({ file, number }) => {
        if (live.has(number) || keyRows.has(number)) return false;
        if (!pointersByFile.has(file)) {
          pointersByFile.set(file, inlinePointersIn(readFileSync(join(repoRoot, file), 'utf8')));
        }
        return !pointersByFile.get(file)!.has(number);
      })
      .map(({ file, number }) => `${file} -> prd/${number} (no live file, no pointer here, no key row)`);
    expect(offenders).toEqual([]);
  });

  it('a deletion word is not a route', () => {
    // prd/90 criterion 3, asserted directly rather than left to a mutation: the sentence below
    // satisfies DELETION_MARKER and resolves nowhere, and the resolver above must not consult that
    // regex. Were this arm written like the path arm, the one real defect in the repo would pass.
    const wordOnly = 'prd/53 was deleted and is no longer in the tree.';
    expect(DELETION_MARKER.test(wordOnly)).toBe(true);
    expect(inlinePointersIn(wordOnly).size).toBe(0);
    expect(livePrdNumbers().has('53')).toBe(false);
    expect(citationKeyNumbers()).not.toContain('53');
  });
});
