// Reads CLAUDE.md, SPECS.md, build_plan.md, CHECKS.md, the prd/ directory and the source tree, the
// same way __tests__/sectionLabel.test.ts and __tests__/noLibraryWipe.test.ts do and for the same
// reason: the claim is a property of the files as a set, not of any render, and no screen can hold
// it. Two of that tree's files are also opened BY NAME -- src/domain/importStatus.ts and
// src/domain/addChoice.ts -- because arm 12 asserts a link between a document sentence and the
// module it describes, which needs the module itself and not a census over it.
//
// **This sentence said "CLAUDE.md, SPECS.md and the source tree" until 2026-12-26** -- three things,
// naming two of the four documents. **Measured from the blobs rather than recalled:** buildPlanMd
// arrived with plan 90 step 3 (`5b10a203`, 2026-12-19) and checksMd with plan 93 step 3
// (`efd14540`, 2026-12-24), so the sentence was wrong about the third for **seven days** and about
// the fourth for **two**. **Eight further commits touched this file in that window** and none of them
// read line 1. Nothing went red, because a header asserts nothing; the note on buildPlanMd's own read
// below says the same thing about a different clause -- "a false claim about a mechanism is invisible
// to every test in this file" -- which is how plan 95 found this one. **Arm 9 is what makes the
// sentence checkable**: it parses every top-level
// `readFileSync(join(repoRoot, '<doc>'))` and requires each name to appear here, so the next arm to
// open a fifth document cannot leave this line behind (prd/95 q4 (a)).
//
// What it guards. Plan 2 (2026-11-08) moved the Data model, the status-derivation table and all
// nine feature specs out of CLAUDE.md into SPECS.md -- almost exactly half the file as it then
// stood, and 53KB as of 2026-12-19 -- and left behind a "Where to read" table of grep anchors,
// because the point of the split is that a session reads the spec on demand instead of every time.
//
// That arrangement had two silent failure modes, and both of them typechecked. **There are now
// FOURTEEN arms, and this is the index to them** (prd/95 q3 (b)). Each one's reasoning used to sit here as a
// numbered essay and now sits beside the arm it describes, because a reader editing an arm is looking
// at the arm. **The list below is one line each and nothing else; the "why" is at the arm.**
//
//   1. A SPECS.md heading is reworded and every "Where to read" anchor stops landing.
//   2. A comment cites `CLAUDE.md §N` for a section that moved to SPECS.md in the 2026-11-08 split.
//   3. A comment cites a source path that is not there, or sends a reader to "the plan doc".
//   4. A comment cites a `prd/N` that has been deleted, by a route no document named.
//   5. build_plan.md states a plan's state in a heading and in the register, and they disagree.
//   6. A register entry kept twice says different things about being spent.
//   7. A sentence in CHECKS.md asserts which check is newest.
//   8. A document orders a tick where nothing can be ticked, or the two state documents disagree.
//   9. This file opens a document its own opening sentence does not name.
//  10. build_plan.md names what to build twice over, and the live answer is not the one on top.
//  11. CLAUDE.md stops saying what the `N` in `prd/N` is, or says it twice.
//  12. SPECS.md section 2 and the import stop naming the same arc-tick predicate.
//  13. CLAUDE.md stops saying which backend a document describes, or says it somewhere else.
//  14. A comment cites a line number and nothing in the sentence says what is at that line.
//
// ⚠️ **Two of the six numbered entries were a SECOND HOME for an explanation that already existed.**
// Entries 5 and 6 of the old list (arms 7 and 8) each duplicated a full banner comment sitting above
// the arm itself -- prd/89's own two-places shape, in the file that holds plan 89's arms. They are
// MOVED DOWN AND JOINED TO THOSE BANNERS rather than deleted, so no sentence is lost and the
// duplication is resolved by colocation instead of by a judgment about which copy was better.
// **THE CENSUS FIGURES BELOW ARE FLOORS, READ THROUGH ONE INSTRUMENT, AND EACH CARRIES THE DATE IT
// WAS MEASURED** (prd/95 q5 (b)). Three things a reader needs before using any of them:
//
//   - **Which rule governs them, because two of this repo's point opposite ways and the question was
//     left open here until 2026-12-26.** prd/36 says "no count is stated here on purpose" and plan 91
//     says a size figure is written only with its date. **prd/36's rule is about a count written
//     INSTEAD OF a test; these are written BESIDE the arm that computes them, with the derivation
//     attached, so plan 91's is the one that applies.** Deleting them would delete the route, and
//     plan 91's whole finding is that a figure is worth nothing without the route to how it was got
//     -- it is what let prd/90's 50 and this arm's 52 be reconciled rather than "corrected".
//   - **They are floors.** Citations are added and removed by ordinary work, so a figure here is a
//     lower bound on the day named and not a quantity anyone maintains. The arm is the census; these
//     are the reasoning that priced it.
//   - ⚠️ **They are only meaningful under THIS FILE'S OWN extraction, which plan 95 step 4 verified
//     the expensive way.** A fresh instrument written alongside -- a plainer comment-stripper and a
//     looser path regex -- returned **671** path citations and **208** dangling against the 544 and
//     11 below, and **783** prd/N citations against 600. **The second instrument was the wrong one,
//     not the figures**: it swept whole non-comment lines and ignored PATH_CITATION's lookbehind and
//     PRD_CITATION's `:` exclusion. So these numbers are not re-derivable by inspection, and a later
//     round that "re-measures" them with anything but commentSentences + PATH_CITATION/PRD_CITATION
//     is measuring a different thing -- prd/90's 50-vs-52 lesson, met a second time while writing
//     this paragraph.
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
// about a document's own SIZE, and it excluded every other number by name.
// **ANSWERED 2026-12-26 BY plan 95 step 4, and the answer is the other way round from the guess this
// sentence used to make.** It read: "these counts are governed by prd/36's 'no count is stated here
// on purpose' above, not by plan 91's dated-size rule, and whether a census figure should be written
// here at all is still open." **prd/95 q5 (b) settles it as plan 91's rule** -- see the FLOORS block
// at the top of this header for why: prd/36 bars a count written INSTEAD OF a test, and every count
// here is written BESIDE the arm that computes it. The question is closed; the figures stay, dated
// and marked as floors.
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
// of the table rather than hardcoding them. **This said "CRLF on disk" until 2026-12-20, when plan
// 89 measured it: the file is LF in the working tree AND in every committed blob reachable from
// here -- `core.autocrlf=true` with no `.gitattributes` normalises on commit, so the stored form was
// never anything else, and a CRLF working tree is what a `git checkout` leaves behind rather than
// what this repo holds. Of the three files the standing note calls CRLF, only `GLOSSARY.md` still
// is.** Nothing below depends on either answer; the clause is corrected because it was false, and a
// false claim about a mechanism is invisible to every test in this file.
const buildPlanMd = readFileSync(join(repoRoot, 'build_plan.md'), 'utf8');

// The authority for check state since 2026-12-24 (prd/92 q1 (a)), and the corpus of arm 5. Read here
// rather than listed anywhere: prd/93 constraint 4 says a test written over this file must read it at
// test time, because two concurrent sessions tick checks and append to its letter trail on the same
// day -- it happened twice on the day prd/93 was written -- and a baked-in list of lines would be a
// measurement of whatever the tree held when somebody typed it. **LF, 0 CRLF in 302,687 bytes,
// measured 2026-12-24** (plan 91's dated-size rule); two PRDs in this repo call it CRLF and both are
// wrong.
const checksMd = readFileSync(join(repoRoot, 'CHECKS.md'), 'utf8');

// Arm 12's two code-side corpora: the module SPECS.md section 2 describes, and the module that owns
// the predicate it asks. Both LF on disk, measured 2026-12-28. They are read here as named literals
// rather than pulled out of citableSourceFiles() because the arm is about THESE two files and a
// census that happened to contain them would make a failure read as a missing file.
const importStatusTs = readFileSync(join(repoRoot, 'src/domain/importStatus.ts'), 'utf8');
const addChoiceTs = readFileSync(join(repoRoot, 'src/domain/addChoice.ts'), 'utf8');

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

// ---------------------------------------------------------------------------------------------
// Arm 1.
// A heading in SPECS.md gets reworded, and every anchor pointing at it quietly stops landing.
// Nothing else in the repo notices: the table still reads plausibly, and `grep` just returns
// nothing. This is the same hazard build_plan.md's standing lesson records about the 19 source
// comments citing prd/5 and prd/6 by path.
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

// ---------------------------------------------------------------------------------------------
// Arm 2.
// A new comment cites `CLAUDE.md §N`. Those section numbers do not exist in CLAUDE.md any
// more -- they are SPECS.md's -- so the citation names a place its target has never been. The
// existing citations were all re-pointed in the commit that moved the text; this is what keeps
// the next one from drifting back. **No count is stated here on purpose** (prd/36 step 2): this
// header claimed 47 and CLAUDE.md claimed 34, at most one was ever right, and neither was the
// count -- citations come and go with ordinary work, so the test is the census, not a number
// written beside it. **The size above carries its date for the same family of reason** (plan
// 91): this header and CLAUDE.md both said "32KB" where SPECS.md was 34,443 bytes at the split
// and 52,939 when it was measured on 2026-12-19. A header asserts nothing, so nothing went red
// -- and a file's own size is checkable only by someone who thinks to run `git cat-file -s`.
// Hence the rule in CLAUDE.md's "Four rules about this split": a size figure is written only
// with the date it was measured, while a ratio of a past edit needs none.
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

// ---------------------------------------------------------------------------------------------
// Arm 3.
// **A comment cites a source path that is not there, or sends a reader to "the plan doc".**
// Added by prd/36 step 3 (plan 50). The same hazard as 1 and 2 and the same silence: nothing
// typechecks a path inside a comment, nothing greps it, and the sentence still reads
// plausibly. prd/36 measured 12 dangling citations and seven comments pointing at sections of
// PLAN.md that it has not had since the 2026-11-08 split -- and the arm below is what stops
// the thirteenth and the eighth.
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

// ---------------------------------------------------------------------------------------------
// Arm 4.
// **A comment cites `prd/N` and that PRD has been deleted, by a route no document named.**
// Added by plan 90 step 3. CLAUDE.md said one mechanism -- build_plan.md's citation key -- and
// the tree used another in 49 of 50 places: an inline `git show <sha>:prd/N-name.md` pointer in
// the same file, the convention the key superseded on 2026-11-27 *going forward*. Neither
// instrument that was supposed to catch a dangling one could see the class: `af0cb4f`'s hand
// sweep greps for a `prd/<n>-<name>.md` string, so a bare `prd/53` has no `-<name>.md` to
// match, and this file's own PATH_CITATION opens `(?:src|app|supabase|__tests__)/`, so no
// `prd/` path has ever been in its census. **Two instruments blind in the same direction**, and
// the one site they both missed -- sharedLibraryMapping.test.ts's bare `prd/53` -- is what plan
// 90 step 2 repaired.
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
    expect(citationKeyNumbers()).toHaveLength(9);
    expect(citationKeyNumbers()).toEqual(
      expect.arrayContaining(['21', '30', '44', '48', '55', '56', '57', '59', '87']),
    );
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

// ---------------------------------------------------------------------------------------------
// Arm 5.
// build_plan.md records a plan's state TWICE -- in its `# Plan N --` heading and in the "What is
// still owed" register entry that was promoted into it -- and nothing made the two agree. prd/89
// measured eight disagreements on 2026-12-16; re-measured at sign-off on 2026-12-20 it is TWELVE,
// and the three the PRD's own design would have missed are why this arm reads the finished list.
//
// **q1 (a) chose a test over removing the duplication, and q2 (b) made new entries pointer-only** --
// so this arm guards a population that shrinks rather than one that grows.
//
// **The coherence problem, and how it is answered.** prd/87 asked this same q1 of docs/setup.md one
// sitting earlier and answered it with a machine-readable TABLE a test reads, expressly rejecting
// "a test that parses prose". This file's subject is prose with no table in it, so the answer here
// is to make the AUTHORITIES structural and leave only the CLAIM as prose:
//
//   1. `# The finished plans -- one line each`, parsed as `- **Plan N --`. A plan listed there has
//      landed, full stop. This is the authority prd/89's edge case 6 did not have.
//   2. A heading's STATE CLAUSE -- the first `· **...**` run on the heading line, which is where
//      every heading puts its state (`· **AWAITING SIGN-OFF, written 2026-12-16.**`, `· ✅ **SIGNED
//      OFF AND BUILT ...**`). Structural, not a keyword hunt. Measured 2026-12-20: 42 of the 44
//      headings carry one, and the two that do not are plans 26 and 27, whose headings are
//      `# Plan 26's one remaining item` and `# Plan 27 step 6` -- both already in the finished list,
//      so authority 1 covers them and a missing clause never has to mean "assume the worst".
//
// **Why the state clause and not the whole heading.** Three signed plans' headings contain the words
// AWAITING SIGN-OFF far from their clause and would each be a false positive: plan 79's prose says
// "STILL AWAITING SIGN-OFF on q2 and q5" while its clause says STEPS 1-6 ALL BUILT (a real mixed
// state, correctly read as built); plan 87's says "`prd/89` is awaiting sign-off", which is about
// ANOTHER plan; and plans 75 and 88 keep their superseded clause after `Previously:`. A regex over
// the heading scores all three wrong. Reading the clause scores all three right, and that gap is the
// whole reason prd/89's first pass measured this detector at 2/7 and argued against building it.
//
// **Why edge case 6 is INVERTED here, which is the finding that cost the most.** That edge case says
// a plan named but headingless must be treated as "unknown, not a failure". Measured against the
// tree, every plan the register calls awaiting-sign-off with no heading -- 40, 44 and 45 -- has
// LANDED and been compressed to a one-liner. A plan is headingless here BECAUSE it finished. So the
// rule as written discards three true positives and saves zero false ones, and the detector it
// describes is 9/12 by construction.
//
// **The quotation rule, which is a convention this file already follows rather than an allowlist.**
// Text after `Previously:` or `The entry, as ... left it:` is a quotation of a superseded state, not
// a claim about the present. prd/89 edge case 2 found this the hard way: its first pass's only false
// positive was its OWN register entry, quoting another entry's stale wording, and a concurrent
// session produced a second instance within the hour. The same marker is honoured on BOTH surfaces
// -- heading and register -- because plans 75 and 88 put their old clause behind it too. An
// allowlist would have had to name each case and would go stale the next time one appeared.
//
// **The deliberate duplicate must stay invisible to this arm**: the dead-MyAnimeList-link entry is
// kept twice on purpose, the first copy ending "The entry, as 2026-11-22 left it:" because plan 76's
// Scope rests on what the original did and did not claim. criterion 2. It is covered by the same
// marker, which is why that sentence is load-bearing prose and not decoration.
// **Anchored to the start of a line, and that is not fussiness.** These were bare `indexOf` calls
// until step 4's legend mentioned "`# The finished plans -- one line each`" in its prose; the slice
// then ended inside the legend and every duplicate-pair assertion passed on a near-empty register.
// A boundary found by a substring is a boundary any sentence can move.
const REGISTER_HEAD = /^## What is still owed/m;
const FINISHED_HEAD = /^# The finished plans/m;

/** Where a section starts, by its heading line. -1 if the heading is gone, which the guards catch. */
function sectionStart(head: RegExp): number {
  const m = head.exec(buildPlanMd);
  return m ? m.index : -1;
}
const QUOTATION_MARKERS = ['Previously:', 'The entry, as 2026-11-22 left it:'];

/**
 * The part of a passage that CLAIMS something, with any quoted superseded state cut off. Used on
 * register bullets and on heading lines alike -- one convention, both surfaces.
 */
function claimPart(text: string): string {
  let out = text;
  for (const marker of QUOTATION_MARKERS) {
    const at = out.indexOf(marker);
    if (at !== -1) out = out.slice(0, at);
  }
  return out;
}

/** Plan numbers in `# The finished plans -- one line each`. Landed, full stop. */
function finishedPlans(): Set<string> {
  const section = buildPlanMd.slice(sectionStart(FINISHED_HEAD));
  return new Set(Array.from(section.matchAll(/^- \*\*Plan (\d+) —/gm), (m) => m[1]));
}

/**
 * Each `# Plan N` heading's state clause: the first bolded run after the title's separator, which is
 * where the state is declared. Plans with no clause are absent from the map rather than guessed at.
 */
function headingStates(): Map<string, string> {
  const out = new Map<string, string>();
  for (const m of buildPlanMd.matchAll(/^# Plan (\d+)(.*)$/gm)) {
    const clause = /·\s*(?:✅\s*)?\*\*(.+?)\*\*/.exec(claimPart(m[2]));
    if (clause) out.set(m[1], clause[1]);
  }
  return out;
}

interface StateClaim {
  plan: string;
  phrase: string;
  bullet: string;
}

/**
 * Every place the register says a named plan is unsigned or awaiting sign-off. The unit is the
 * CLAIM, not the bullet (prd/89 edge case 3: one bullet names plans 3, 31, 32, 34 and 49 and is
 * wrong about two of them), so each phrase is tied to the nearest `plan N` written before it.
 * Verified 2026-12-20: all twelve live claims name their plan ahead of the phrase.
 *
 * `unsigned/awaiting` is skipped because prd/89's own entry uses it to DESCRIBE the phrase it is
 * counting -- a mention, not a use.
 */
function registerStateClaims(): StateClaim[] {
  const register = buildPlanMd.slice(sectionStart(REGISTER_HEAD), sectionStart(FINISHED_HEAD));
  const out: StateClaim[] = [];
  for (const bullet of register.split(/^(?=- )/m)) {
    const claim = claimPart(bullet);
    for (const m of claim.matchAll(/awaiting sign-off|\bunsigned\b/gi)) {
      const before = claim.slice(0, m.index);
      const after = claim.slice(m.index! + m[0].length);
      // `unsigned/awaiting phrase` is prd/89's own entry DESCRIBING the phrase it counts rather than
      // making the claim -- a mention, not a use, and the THIRD live instance of edge case 2's class
      // (the other two are quotations). The slash is the whole signal, on either side of the pair.
      if (after.startsWith('/') || before.endsWith('/')) continue;
      const near = Array.from(before.matchAll(/plan[s]?\s+(\d+)/gi)).pop();
      if (!near) continue;
      // A quoted phrase -- *"unsigned"* -- is a mention of another entry's wording, not a claim.
      if (/\*["“]$/.test(before)) continue;
      out.push({ plan: near[1], phrase: m[0], bullet: claim });
    }
  }
  return out;
}

describe("build_plan.md agrees with itself about a plan's state", () => {
  // Non-vacuity, the same guard the citation-key parser carries: if either authority stops matching,
  // every claim below resolves against an empty set and the arm fails OPEN. Floors rather than exact
  // counts on purpose -- an exact count goes red on ordinary churn and teaches a session to edit the
  // test (prd/87's reasoning for leaving docs/layout.md's counts unasserted). Measured 2026-12-20:
  // 41 finished plans, 42 state clauses of 44 headings, 53 top-level register bullets.
  it('finds both authorities, not an empty table', () => {
    expect(finishedPlans().size).toBeGreaterThan(30);
    expect(headingStates().size).toBeGreaterThan(35);
  });

  // **The claim parser gets a FIXTURE, not a floor, and the reason is worth more than the arm.**
  // This was first written as `expect(registerStateClaims().length).toBeGreaterThan(5)` and it went
  // red the moment step 1's repairs landed -- 11 claims down to 2. A floor on the population a plan
  // exists to EMPTY is self-defeating: q2 (b) makes new entries pointer-only, so the right end state
  // is zero claims, and a guard that demands five would come due as the convention succeeded and
  // would be "fixed" by someone re-adding a defect. The parser is pinned to a synthetic bullet
  // instead, which is non-vacuous forever and independent of how clean the register gets.
  it('the claim parser finds a claim, pinned to a fixture rather than to live defects', () => {
    const fixture = '- **X — PROMOTED.** It is `prd/9` and **plan 41** now, written and awaiting sign-off; more.';
    const found = fixture.match(/awaiting sign-off/i);
    expect(found).not.toBeNull();
    expect(claimPart(fixture)).toContain('awaiting sign-off');
    // And the live register is parsed at all -- any number, zero included, but the slice must exist.
    expect(sectionStart(REGISTER_HEAD)).toBeGreaterThan(0);
    expect(sectionStart(FINISHED_HEAD)).toBeGreaterThan(sectionStart(REGISTER_HEAD));
  });

  // The two plans edge case 6 names. They carry no state clause and this arm must still have an
  // authority for them, which is the finished list -- not a shrug.
  it('a headingless plan is answered by the finished list, not treated as unknown', () => {
    const finished = finishedPlans();
    for (const n of ['26', '27', '40', '44', '45']) {
      expect(finished.has(n)).toBe(true);
    }
    expect(headingStates().has('40')).toBe(false);
  });

  // **The hole mutation M6 found.** headingStates() omits a plan whose heading carries no parseable
  // state clause, and a register claim about such a plan then resolves against nothing and passes. So
  // the shape of a heading is asserted directly: every `# Plan N` heading either declares its state
  // in the first bolded run, or the plan is in the finished list. Measured 2026-12-20 -- 42 of 44
  // declare one, and the two that do not are plans 26 and 27, both finished. Without this, blanking
  // one heading's clause silently disarms the arm for that plan.
  it('every plan heading declares its state, or the plan has landed', () => {
    const finished = finishedPlans();
    const states = headingStates();
    const undeclared = Array.from(buildPlanMd.matchAll(/^# Plan (\d+)/gm), (m) => m[1])
      .filter((n) => !states.has(n) && !finished.has(n));
    expect(undeclared).toEqual([]);
  });

  // The failure message names BOTH sites and recommends NEITHER repair (prd/89 edge case 4): which
  // copy is stale varies -- defect 8 is a heading wrong where the register is right -- so a test that
  // suggested a side would teach the wrong fix half the time.
  it('no register entry calls a plan unsigned that this file elsewhere says has landed', () => {
    const finished = finishedPlans();
    const states = headingStates();
    const offenders = registerStateClaims()
      .filter(({ plan }) => {
        const state = states.get(plan);
        if (state && /awaiting sign-off/i.test(state)) return false;
        return finished.has(plan) || state !== undefined;
      })
      // prd/89 edge case 5, answered (a): the register gained a word for a plan closed as abandoned,
      // so "unsigned" there is true AND cannot be read as pickable. The word, not an exemption list.
      .filter(({ bullet }) => !/\babandoned\b/i.test(bullet))
      .map(({ plan, phrase }) => {
        const where = finished.has(plan) ? 'the finished plans list' : `heading: ${states.get(plan)}`;
        return `register says plan ${plan} is "${phrase}"; ${where} -- one of the two is stale, and this test cannot say which`;
      });
    expect(offenders).toEqual([]);
  });

  // The exemption is load-bearing, not decoration: delete the sentence and the deliberate duplicate
  // becomes indistinguishable from defect 1's forbidden pair. Asserted directly rather than left to
  // a mutation, because a mutation that deletes prose cannot be committed.
  it('the quotation marker is what exempts a quoted state, and it is still there', () => {
    expect(buildPlanMd).toContain('The entry, as 2026-11-22 left it:');
    const quoted = '- **X — PROMOTED.** Previously: it is `prd/9` and **plan 41** now, awaiting sign-off.';
    expect(claimPart(quoted)).not.toContain('awaiting sign-off');
    expect(claimPart('a · **AWAITING SIGN-OFF** b')).toContain('AWAITING SIGN-OFF');
  });
});

// ---------------------------------------------------------------------------------------------
// Arm 6.
// q1 (a)'s SECOND arm, and it is the one that holds the defect with teeth. The first arm compares a
// register claim against a plan's state; this one compares a register entry against ITSELF, because
// prd/89's defect 1 was an entry kept in two copies -- struck as obsolete in one place and live 184
// lines earlier, still offering a backfill that guardrail #6 forbids. No claim about any plan is
// wrong there, so the first arm is blind to it.
//
// **Why the opening phrase needs its status clause stripped, which is a vacuity fix rather than a
// nicety.** Keyed on the raw bold run, the two copies of the deliberate duplicate do NOT group at
// all -- one opens `✅ **CLOSED 2026-12-16 -- BUILT. A dead MyAnimeList link ...` and the other
// `**A dead MyAnimeList link ...`. The arm would then pass criterion 2 by never testing it, and the
// exemption prd/89 edge case 1 calls load-bearing would be decoration. Stripping the status clause
// makes the pair group, read `[struck, live]` -- which is defect 1's exact signature -- and forces
// the exemption to do real work. Measured 2026-12-20: two pairs group, and that is all of them.
const DUPLICATE_STATUS = /^(?:CLOSED|OBSOLETE|STRUCK|RETIRED|DONE|BUILT|PROMOTED)\b[^.]*\.\s*/i;

/**
 * The exemption for a copy kept on purpose: the earlier copy ENDS by introducing the next one, so the
 * marker is the last thing in its text. **Written first as "contains a quotation marker anywhere in
 * the bullet", and mutation M5 walked straight through it** -- deleting the introducing sentence left
 * the pair exempt, because the same bullet says `Previously:` further up. An exemption that a bullet
 * can earn by mentioning a word somewhere is decoration; prd/89 edge case 1 calls this sentence
 * load-bearing, and only the end-anchored form makes that true.
 */
const INTRODUCES_A_QUOTED_COPY = /(?:Previously:|The entry, as [^:\n]*left it:)$/;

interface RegisterBullet {
  key: string;
  spent: boolean;
  text: string;
}

/**
 * The register's top-level bullets, keyed by the opening phrase with any leading status clause
 * removed, and marked spent when the bullet opens struck (`~~`) or closed (`✅`).
 */
function registerBullets(): RegisterBullet[] {
  const register = buildPlanMd.slice(sectionStart(REGISTER_HEAD), sectionStart(FINISHED_HEAD));
  const out: RegisterBullet[] = [];
  for (const bullet of register.split(/^(?=- )/m)) {
    if (!bullet.startsWith('- ')) continue;
    const opening = /^- (?:~~\s*)?(?:✅\s*)?\*\*([\s\S]{20,120})/.exec(bullet);
    if (!opening) continue;
    const phrase = opening[1].replace(/\s+/g, ' ').trim().replace(DUPLICATE_STATUS, '').replace(/^[~*\s]+/, '');
    out.push({ key: phrase.slice(0, 55).toLowerCase(), spent: /^- (?:~~|✅)/.test(bullet), text: bullet });
  }
  return out;
}

/** Opening phrases the register uses more than once, with each copy's spent flag. */
function duplicateOpenings(): Map<string, RegisterBullet[]> {
  const byKey = new Map<string, RegisterBullet[]>();
  for (const b of registerBullets()) {
    if (!byKey.has(b.key)) byKey.set(b.key, []);
    byKey.get(b.key)!.push(b);
  }
  return new Map(Array.from(byKey).filter(([, copies]) => copies.length > 1));
}

// **SIX MUTATIONS, TWO SURVIVORS ON THE FIRST PASS, BOTH FIXED -- run 2026-12-20 against the live
// file and restored from a scratchpad copy each time (sha verified back to e473991ffe10c8 after
// every one).**
//
//   **M1 -- un-strike the duplicated entry.** CAUGHT: "no entry is struck in one copy and live in
//   another". This is prd/89's defect 1, the one with teeth, and no claim about any plan is wrong in
//   it -- so it is caught by this arm and by nothing in the first one.
//
//   **M2 -- put "unsigned" back on the §3(c) bullet.** CAUGHT. One word, the shortest repair in the
//   plan, and the opening phrase is the only part a skimming round reads.
//
//   **M3 -- restore plan 49's clause ALONE**, leaving the other five repaired. CAUGHT: the unit is
//   the claim, not the bullet (prd/89 edge case 3), so one restored clause in a bullet that names
//   five plans still fails.
//
//   **M4 -- restore plan 45's clause, a HEADINGLESS plan.** CAUGHT by the finished-plans authority,
//   and this is the mutation that proves edge case 6 was backwards: under the rule as the PRD wrote
//   it, plan 45 is "unknown" and M4 passes silently along with plans 40 and 44.
//
//   **M5 -- delete the sentence that introduces the deliberate duplicate.** SURVIVED THE FIRST PASS.
//   The exemption read "contains a quotation marker anywhere in the bullet", and that bullet says
//   `Previously:` further up, so deleting the introducing sentence changed nothing. Fixed by
//   anchoring the marker to the END of the copy, and M5 now fails TWO tests. prd/89 edge case 1
//   calls this sentence load-bearing; before the fix it was decoration, which is the precise thing
//   step 3 was told to prove and would have reported the opposite of.
//
//   **M6 -- blank a heading's state clause while restoring its register claim.** SURVIVED THE FIRST
//   PASS. A plan whose heading declares no state drops out of headingStates(), so the claim resolved
//   against nothing and passed -- a silent per-plan disarm. Fixed by asserting the shape directly:
//   every `# Plan N` heading declares its state or the plan has landed.
//
// **What the two survivors have in common is worth more than either.** Both were places where a
// missing thing read as "no problem" -- a deleted sentence, an absent clause. The arms were written
// to compare two present statements, and neither noticed when one side simply was not there.
describe('a register entry kept twice says the same thing about being spent', () => {
  // Non-vacuity: if the key stops grouping, every pair vanishes and the arm passes on an empty set --
  // and that is not hypothetical, it is what the first draft of this arm actually did. Pinned to the
  // two pairs that exist rather than a floor, because a pair appearing or going is a real event
  // somebody should have to look at, unlike a claim count that step 1 deliberately drives to zero.
  it('groups the duplicated openings, including the deliberate one', () => {
    expect(duplicateOpenings().size).toBe(2);
  });

  // criterion 2. The deliberate pair is kept BECAUSE plan 76's Scope rests on what the original did
  // and did not claim, and it reads [spent, live] -- defect 1's signature exactly. What separates it
  // from the forbidden pair is one sentence of ordinary prose, so that sentence is the exemption:
  // no allowlist, nothing invented for a test. prd/89 edge case 1.
  it('the deliberate duplicate is exempted by the sentence that introduces it, not by a list', () => {
    const deliberate = Array.from(duplicateOpenings().values()).find((copies) =>
      copies.some((c) => INTRODUCES_A_QUOTED_COPY.test(c.text.trimEnd())),
    );
    expect(deliberate).toBeDefined();
    expect(deliberate!.map((c) => c.spent)).toEqual([true, false]);
  });

  it('no entry is struck in one copy and live in another', () => {
    const offenders: string[] = [];
    for (const [key, copies] of duplicateOpenings()) {
      // One copy introducing the other as a quotation is the whole exemption -- end-anchored, so the
      // sentence has to actually be there (M5).
      if (copies.some((c) => INTRODUCES_A_QUOTED_COPY.test(c.text.trimEnd()))) continue;
      const spent = new Set(copies.map((c) => c.spent));
      if (spent.size > 1) {
        offenders.push(
          `"${key}" is kept in ${copies.length} copies that disagree on being spent -- a round reading ` +
            'in file order meets the live one first, and nothing here says which is right',
        );
      }
    }
    expect(offenders).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------
// Arm 7.
// prd/93 q4 (b) -- the STRICT arm: no sentence in CHECKS.md says which check is newest.
//
// **What it holds, and why it is a word list rather than a judgment.** prd/93 q1 (a) deleted ten
// superlative clauses from CHECKS.md and kept every sentence they sat in. Nothing stops an eleventh
// being written -- edge case 6, and ten is the measured rate -- so this arm is the only thing that
// does. It bans three FORMS (`newest`, `most recent`, `latest`) anywhere in the file, which is
// deliberately wider than "a superlative about a check": a general detector for the semantic class
// would have to decide what a sentence is about, and prd/92 already measured what that costs when it
// tried to detect a run of backticked letters and matched ordinary banner prose.
//
// **The price of the extra width is named rather than discovered.** A future check body that says
// "pull the latest build" goes red and has to be reworded. That is the trade q4 (b) took over q4 (a):
// (a) would have allowed a superlative carrying a four-digit year in the same sentence, and it was
// recommended only under q1 (b)/(c), where dated superlatives were to be the end state. q1 (a)
// deleted them instead, so a dated one has nothing left to be consistent with.
//
// **The rule's own announcing sentence was REWORDED, not exempted, and this arm is why that
// mattered.** CHECKS.md's new sentence first read "They are listed newest-first ... no
// sentence here says which is newest" -- a *mention* of the banned form, not a use, and it would have
// made this arm red on arrival unless an exemption were carved for it. It now reads "listed in
// reverse order of when they were written" and says in terms that it avoids the form it retires,
// **because an exemption carved for the sentence announcing a rule is the first crack in it.** There
// is therefore no exemption list here at all, which is the second thing separating this arm from
// every other one in this file.
//
// **The arm is GREEN ON ARRIVAL and that is not a weakness here** (prd/93's step-3 instruction says
// red-on-arrival; steps 1 and 2 had already landed when it was reached, so the honest form of
// "derive the expected set on paper" is the mutation bar below, run against the live file). The ten
// sites were at CHECKS.md:130, :134, :136, :138, :140, :144, :538, :559, :570 and :2175 when prd/93
// measured them on 2026-12-24; `grep -ci` over the file after step 1 returns **0** for all three
// forms, and the figure the arm pins is the floor of the corpus it reads, not that zero.
//
// **FIVE MUTATIONS, ONE WRONG PREDICTION, NO SURVIVORS -- run 2026-12-24 against the live CHECKS.md,
// restored from a scratchpad byte copy after each one (hash verified back to 01e15b2 every time, and
// the 0-CRLF count re-measured, because this file is LF and a careless write-back would flip it).**
//
//   **M1 -- add an undated superlative to a blurb** ("**`CJ`** ... is the newest check here").
//   CAUGHT. This is the defect in its plainest form and the thing that happened ten times.
//
//   **M2 -- add a DATED superlative** ("as of 2026-12-24, `CI` is the newest"). CAUGHT, which is
//   q4 (b)'s whole difference from q4 (a): under (a) this line would have been green, and under q1
//   (a) it is a form that should not come back dated either.
//
//   **M3 -- reword M1 to "most recent"**. CAUGHT. The word list is this arm's weak point and this is
//   the mutation that measures it: prd/93's own round first counted seven superlatives with
//   `grep -c 'is the newest'` and missed three, so the arm greps the three forms independently and
//   not one phrase.
//
//   **M4 -- put a superlative inside a check body explaining a letter's age** (`AC`:2181's "the low
//   letter is not a mistake" sentence, with "which is why it sorts above the newest" appended).
//   CAUGHT, **and prd/93 edge case 2 says this one must be DECIDED rather than discovered: it is a
//   red on purpose.** The sentence does real work -- a reader genuinely needs to know why `AC` sorts
//   near the top of a list its date does not match -- but it does that work with its DATE
//   ("reserved for this plan on 2026-11-23"), which is checkable, and not with a superlative, which
//   is not. The remedy for a red here is to say the date, which that sentence already does.
//
//   **M5 -- delete all ten (the shipped state)**. GREEN.
//
//   ⚠️ **THE WRONG PREDICTION WAS ABOUT THE NON-VACUITY ARM, NOT THE DETECTOR.** It was first
//   written to pin the checkbox count at 96 exactly, on the reasoning that a changed count is a real
//   event somebody should look at -- the register-duplicate arm's rule two describes above. **That
//   is right for a pair that groups and wrong for a count the project is supposed to move:** plan 92
//   made this file the place a tick lands, so every passing check now edits one of those 96 lines and
//   every new letter adds one. A pinned 96 would go red on the next check written, for a reason with
//   nothing to do with superlatives, and the fix would be to edit this test -- which is how an arm
//   gets disarmed. It pins a FLOOR instead, and the floor is what proves the reader is holding
//   CHECKS.md rather than an empty string.
//
// **The old header entry for this arm, moved here by plan 95 step 3 -- it was a second home for
// what the banner above already says** (prd/95 q3 (b)):
// **A sentence in CHECKS.md asserts which check is newest.** Added by plan 93 step 3, and it
// is the first arm in this file to open CHECKS.md at all -- the file plan 92 made the single
// authority for check state nine hours before prd/93 was written. prd/93 measured **ten** such
// sentences giving **eight different answers**, six of them inside one fifteen-line stretch and
// three inside a single section, so the file contradicted itself twice without a reader ever
// leaving one screen. Nothing could go red: a superlative is prose, and the live list below it
// was correct the whole time.
//
// ⚠️ **The one of the ten that was arguably RIGHT is why this arm bans a FORM rather than
// checking a fact.** "the newest is `BU`" was true of its own section and false of the file,
// and the sentence did not say which it meant -- **a superlative with an unstated scope is not
// a fact that went stale, it is a fact that was never checkable.** So there is nothing here for
// an arm to verify, and the only mechanical remedy is to forbid the sentence shape (prd/93 q4
// (b), the strict arm, against q4 (a)'s dated-superlative variant, which q1 (a) made moot by
// deleting the clauses outright instead of dating them).
//
// ⚠️ **This arm does NOT reuse DELETION_MARKER, and that is the point of it** (prd/90
// criterion 3). A comment saying "this PRD was deleted" with no pointer and no key row
// satisfies that regex while resolving nowhere, so a word-based exemption here would pass the
// single real defect in the repo. **What resolves a `prd/N` citation is a pointer or a row,
// never a word.**
describe('no sentence in CHECKS.md says which check is newest', () => {
  // The three forms prd/93 retired. Case-insensitive and word-bounded; `most[\s-]recent` because the
  // hyphenated spelling is the same sentence and a reader would not notice the difference.
  const CHECK_SUPERLATIVE = /\b(?:newest|most[\s-]recent|latest)\b/i;

  /** Every line of CHECKS.md carrying one of the three forms, with its line number and the hit. */
  const superlativeLines = (): string[] =>
    checksMd
      .split('\n')
      .map((line, i): string | null => {
        const hit = CHECK_SUPERLATIVE.exec(line);
        return hit ? `CHECKS.md:${i + 1} says "${hit[0]}"` : null;
      })
      .filter((x): x is string => x !== null);

  // Non-vacuity, part one: the detector works. Without this, a regex that matched nothing at all
  // would pass the arm below on any file, including the one prd/93 measured ten defects in. All four
  // strings are the mutations M1-M4 in miniature, including the dated one q4 (a) would have allowed.
  it('fires on each of the three forms, dated or not', () => {
    const shouldMatch = [
      '**`CJ`** (plan 94, 2026-12-25) — it is the newest check here.',
      'As of 2026-12-24, `CI` is the newest check on this list.',
      'The most recent check is `CI`, and the most-recent before it was `CH`.',
      'which is why it sorts above the latest of them',
    ];
    expect(shouldMatch.filter((s) => !CHECK_SUPERLATIVE.test(s))).toEqual([]);
    // And it does not fire on the form that replaced them: a date, or an ordering stated without a
    // superlative. CHECKS.md's "listed in reverse order of when they were written" is the live
    // example of the second.
    expect(CHECK_SUPERLATIVE.test('listed in reverse order of when they were written')).toBe(false);
    expect(CHECK_SUPERLATIVE.test('`CI` went to plan 42 step 4 on 2026-12-24')).toBe(false);
  });

  // Non-vacuity, part two: the corpus is really CHECKS.md. A FLOOR, not the count -- see the wrong
  // prediction above. 96 checkbox lines on 2026-12-24 (41 open, 55 ticked), and the floor is set well
  // under that because ticking a check, writing a letter and closing a plan all move it by design.
  it('is reading CHECKS.md, not an empty string', () => {
    const checkboxLines = checksMd.split('\n').filter((l) => /^\s*- \[[ x]\]/.test(l));
    expect(checkboxLines.length).toBeGreaterThan(50);
    expect(checksMd).toContain('# CHECKS.md — the list to work through');
  });

  it('holds none of the three forms, anywhere in the file', () => {
    expect(superlativeLines()).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------
// Arm 8.
// prd/92 q3 (a) -- the three arms over WHERE A CHECK'S STATE LIVES. This is the SEVENTH describe in
// this file and prd/92 constraint 5 predicted a sixth: the constraint was written on 2026-12-21
// against five, and plan 93's arm landed between the sign-off and this step. The miscount is left
// standing in the PRD and corrected here, which is the direction this repo's own rule runs.
//
// **What the three arms hold.** Plan 92 made CHECKS.md the single authority for a check's state and
// left build_plan.md recording a pass as prose in the owning plan's heading. Three claims keep that
// arrangement honest and none of them typechecks:
//
//   1. **No document instructs a tick where nothing can be ticked** (success criterion 2). CLAUDE.md
//      told a session to tick a pass "in `CHECKS.md` and in `build_plan.md`'s gate together" for the
//      24 days after `cd147a8` compressed all 39 of build_plan.md's checkbox lines away, and
//      prd/27:375 and prd/41:442 carried the same dead instruction. **Nothing could go red: an
//      instruction is prose and the place it names simply stopped existing.**
//   2. **An aggregate list of open letters is complete or it is not there** (criterion 4). Three such
//      lists existed and no two agreed; the two headline ones were frozen subsets, right about every
//      letter they named and 28 and 26 letters short.
//   3. **The two files agree** (criterion 5). The Problem section rests on "no open letter is claimed
//      passed anywhere in build_plan.md", which was swept by hand once. This asserts it.
//
// ⚠️ **ARM 1 IS NOT THE SENTENCE-LEVEL DETECTOR prd/92 SPECIFIES, AND THE DEVIATION IS THE WHOLE
// REASON THIS HEADER IS LONG.** The PRD says: "If any of CLAUDE.md, build_plan.md, CHECKS.md or any
// prd/*.md contains a sentence naming `build_plan.md` together with tick/untick, then build_plan.md
// must hold at least one line-anchored `- [ ]`/`- [x]`." **Built literally, that is red on fourteen
// sentences today and would be red forever**, because the documents that DESCRIBE this defect name
// build_plan.md and a tick word in the same breath as the defect itself -- prd/92's own Problem
// section, its success criterion 2, its own description of this arm, and build_plan.md's plan 92
// heading quoting all of it. **A plan cannot write a test that its own text fails.** So the arm
// detects the DIRECTIVE FORM instead -- a bare `tick`/`untick` with a pronoun object and an `in`/
// `into` destination that is build_plan.md -- which is the shape all three real defect sentences
// had and none of the fourteen descriptions has. Same class of move as prd/93 q4 (b): forbid a form,
// because the semantic class is not mechanically decidable.
//
// **Three exemptions, each earned by a site in the tree, and each is "the quotation marks the
// instruction as not being given here" -- the DELETION_MARKER idiom above, applied to a directive.**
//   - *The verb sits inside a double-quoted span* (odd count of `"` before it in the paragraph).
//     build_plan.md's quotation of `CLAUDE.md`'s "tick it in `build_plan.md`'s gate" is this one.
//   - *The destination is quoted but the verb is not* (a `"` inside the match). build_plan.md's
//     "`prd/27`:375 says to untick it *"in `build_plan.md` ..."*" is reported speech, and the quote
//     opens after the verb rather than before it.
//   - *The paragraph is a blockquote AND the file is a PRD.* prd/92:24 and :60 quote CLAUDE.md's tick directive
//     and prd/27:375 verbatim in `> ` blocks with no quotation marks at all. **Restricted to PRDs on
//     purpose: build_plan.md's entire State-of-play banner is `> `-prefixed**, so the unrestricted
//     form would exempt every directive ever written into the banner -- which is where a session is
//     most likely to write one.
//
// **Three limits, stated rather than discovered.** A directive whose object is a noun phrase ("tick
// the passed check in build_plan.md") is not caught -- the object list is `it`/`them`/`that`. A
// directive that puts a quotation mark between its verb and its destination is exempt, so
// `tick it in `build_plan.md`'s "gate"` would pass. And the arm reads paragraphs, not sentences, so
// a paragraph that both quotes the dead rule and issues a live one is exempt on the quotation.
//
// **Arm 1 is conditional in both directions** (edge case 5): it asserts a directive implies a
// checkbox line, so the day a plan rebuilds a tickable gate in build_plan.md the arm goes green on
// its own rather than needing an edit. The consequent is line-anchored (`^[ \t]*(?:> ?)*- \[[ x]\]`)
// because ten places in build_plan.md discuss `- [x]` lines in prose without being one -- edge case
// 6, and an arm that grepped for the bare string would read every one of them as a pass.
//
// **Arm 2 detects a RUN, not a letter** -- two or more backticked letters joined by commas or "and".
// prd/92 priced the general detector itself: a letter-mention detector matches banner prose such as
// "`BK`, `BM`, `BN`, `BZ` and `CB` all set" and is wrong far more often than right. The live
// consequence is that the one letter the repaired heading still names -- `AY`, in the parenthetical
// recording where that pass actually went -- is correctly not a list. **Its limit is edge case 8 and
// it is not solved: a fresh stale list written into a document this arm does not read is not caught.**
//
// **Arm 3's pass-claim reader is the prose-matching one.** It takes a backticked letter within 60
// characters of a pass word with no backtick and no newline between them; the newline bound is
// measured in M6 below rather than assumed.
//
// **Figures, derived from the tree on 2026-12-24 before the arms were written, by a grep and a
// Python pass that are not this parser** (prd/92 step 3's instruction): CHECKS.md holds **41 open
// and 44 ticked LETTERED** checkbox lines, plus 8 numbered and 3 unlettered ticked ones (96 lines,
// 55 ticked). 85 distinct letters, **no duplicates and no letter both open and ticked**; `A`..`CI` is
// 87 and the two with no line are `BN` and `CE`, struck without a body. build_plan.md holds **zero**
// line-anchored checkbox lines and 10 prose mentions of one. **Twelve letters are claimed passed in
// build_plan.md** -- AF AG AK AO AY BC BF BH BM CB CC CF -- and all twelve are ticked.
//
// **The arms are GREEN ON ARRIVAL and prd/92 step 3 asked for red.** Steps 1 and 2 had already
// landed when this step was reached, by the plan's own instruction to defer it to a coding sitting,
// so the three defect sentences were already repaired. The honest substitute is the mutation bar,
// run against the live documents and restored from byte copies each time -- the same answer plan 93
// step 3 reached three commits earlier, for the same reason.
//
// **NINE MUTATIONS, NO SURVIVORS, TWO WRONG PREDICTIONS -- run 2026-12-24.** The table below was
// written out in full BEFORE any of it was run and then corrected from the runs (prd/92 step 3: "a
// mutation table written first and corrected afterwards is worth more than one that was right"), so
// the two wrong predictions are recorded as predictions rather than quietly rewritten. Each mutation
// was written into the live file, `npx jest __tests__/specsPointers.test.ts` run, and the file
// restored from a byte copy taken before the edit, with its length, `\r\n` count and SHA-256 prefix
// re-measured every time: CLAUDE.md (38,542 B, 0 CRLF), build_plan.md (922,703 B, 0 CRLF) and
// CHECKS.md (302,687 B, 0 CRLF) are LF, and **prd/27 is CRLF (389 of them in 28,238 B)**, which is
// prd/92 constraint 3's point and the reason M2 was written through a byte-mode read and write.
//
//   **M1 -- restore CLAUDE.md's original tick directive** ("tick it **in `CHECKS.md` and in
//   `build_plan.md`'s gate together**"). Predicted caught by arm 1; **CAUGHT.** The defect in the
//   file every session loads, and the one the plan exists for.
//   ⚠️ **WRONG PREDICTION, AND IT WAS THIS ARM'S NON-VACUITY TEST RATHER THAN THE ARM.** The first
//   run failed TWO tests, because the non-vacuity test asserted that every directive found is
//   exempt. **That restates arm 1 unconditionally, and arm 1 is conditional** -- so on the day
//   build_plan.md regains a gate and a live directive is legitimately written, the arm would have
//   gone green and its own non-vacuity test red, which is edge case 5 defeated from inside. It now
//   counts the exempt sites alone. **Same shape as plan 93's wrong prediction three commits
//   earlier**: a non-vacuity assertion pinned to a state the project is allowed to leave.
//   **M2 -- restore prd/27:375's "Untick it in `build_plan.md` and `CHECKS.md` together"** as a bare
//   line rather than inside the quotation the repair put it in. Predicted caught; **CAUGHT**, which
//   is the measurement that the quotation -- not the file, not the date, not the repair's prose --
//   is what exempts the repaired text.
//   **M3 -- drop the `isPrd` restriction from the blockquote exemption** and put M1's directive into
//   build_plan.md's banner as a `> ` line. Predicted to survive unrestricted and be caught with the
//   restriction; **SURVIVED unrestricted, CAUGHT with it.** This is the whole justification for the
//   restriction: the banner is a blockquote from end to end.
//   **M4 -- re-add a `- [x]` line to build_plan.md** with M1 in place. Predicted green; **GREEN**,
//   and that is the required direction (edge case 5) rather than a miss.
//   **M5 -- demote that line to prose** ("It went - [x] **9. Gate line 9** in that commit, and
//   - [x] indented here too"), M1 still in place. Predicted still red; **still RED.** A mention does
//   not satisfy the consequent, which is edge case 6, and the indented second copy is the form an
//   unanchored grep would have read as a pass.
//   **M6 -- remove the newline bound from arm 3's pass-claim window.** Predicted to survive as a
//   red; **SURVIVED as a red, returning exactly `BT` and `BG`** -- both open -- from
//   "passed with no record of why. / > / > **`BT`**" and "PASSED (17 tests ...), / > `BG`". In a
//   hard-wrapped document the thing nearest a sentence's end is the start of an unrelated one, so
//   without the bound this arm would have been red on arrival on two false positives.
//   **M7 -- mark an open letter passed in build_plan.md** ("Check `AP` PASSED 2026-12-24,
//   user-reported"). Predicted caught; **CAUGHT**, returning `AP`. This is the disagreement the
//   Problem section swept for by hand and nothing re-tested.
//   **M8 -- restore CHECKS.md's fourteen-letter run** as it stood at `ea16fc6^`, then re-run with all
//   41 open letters. Predicted caught, then green; **CAUGHT, then GREEN** -- so the arm really does
//   permit "complete" and not only "absent".
//   ⚠️ **THE SECOND WRONG PREDICTION, AND M8's SECOND HALF IS WHAT FOUND IT.** The region test
//   bounded the heading at "fewer than five backticked letters", to prove it had not swallowed the
//   body. With 41 letters written into the heading, arm 2 went green and **that bound went red** --
//   a non-vacuity assertion forbidding the very state its own arm permits, so the compliant answer
//   was unreachable without editing this test. It is bounded structurally now (line count, and the
//   absence of a checkbox line). **Two wrong predictions, one shape**: both were non-vacuity
//   assertions over-fitted to the tree as it stood this morning.
//   **M9 -- duplicate a letter (`BL` twice), and separately flip one open line to `- [x]`.** Both
//   predicted caught; **both CAUGHT**, at "BL at 663, 665" and "BL:665". The duplicate matters
//   because a letter with two entries is how a tick lands on the wrong one; the flip matters because
//   it is the state two concurrent sessions can produce, which prd/92 constraint 4 says has happened
//   twelve times on other plans.
//
// **The old header entry for this arm, moved here by plan 95 step 3 -- it was a second home for
// what the banner above already says** (prd/95 q3 (b)):
// **A document orders a tick in a place that holds nothing to tick, or an aggregate list of open
// checks freezes, or the two state documents disagree.** Added by plan 92 step 3, three arms in
// one describe at the foot of this file. CLAUDE.md told every session for 24 days to record a
// pass "in `CHECKS.md` and in `build_plan.md`'s gate together" after `cd147a8` compressed all 39
// of that gate's checkbox lines away, and two PRDs carried the same dead instruction -- one of
// them blocking plan 41's last step, whose first sentence named nothing. **An instruction is
// prose and the place it names can stop existing in another file's commit**, which is why this
// is the sixth silent failure mode and not a documentation tidy-up.
describe("the documents agree about where a check's state lives", () => {
  /** Every document a tick directive could be written into: the three roots plus every PRD. */
  const stateDocuments = (): Array<[string, string]> => {
    const out: Array<[string, string]> = [
      ['CLAUDE.md', claudeMd],
      ['build_plan.md', buildPlanMd],
      ['CHECKS.md', checksMd],
    ];
    for (const name of readdirSync(join(repoRoot, 'prd')).sort()) {
      if (name.endsWith('.md')) {
        out.push([`prd/${name}`, readFileSync(join(repoRoot, 'prd', name), 'utf8')]);
      }
    }
    return out;
  };

  // The directive form, not the semantic class -- see the header. A bare `tick`/`untick` (never
  // `ticked`/`ticking`, which are records rather than orders), a pronoun object, optional markdown
  // emphasis, then an `in`/`into` whose destination within the same paragraph is build_plan.md.
  const TICK_DIRECTIVE =
    /\b(?:un)?tick\s+(?:it|them|that)\s*[*_"'`]*\s*(?:in|into)\b[^\n]{0,120}?build_plan\.md/gi;

  // A checkbox line, anchored, blockquote prefix tolerated. Edge case 6: ten places in
  // build_plan.md talk about `- [x]` lines without being one, and all ten fail this anchor.
  const CHECKBOX_LINE = /^[ \t]*(?:> ?)*- \[[ x]\]/;

  /** Paragraphs, unwrapped: these documents are hard-wrapped, so a directive spans lines. */
  type Paragraph = { text: string; line: number; blockquote: boolean };
  const paragraphsOf = (body: string): Paragraph[] => {
    const out: Paragraph[] = [];
    let buf: string[] = [];
    let start = 1;
    let blockquote = false;
    const flush = (): void => {
      if (buf.length) out.push({ text: buf.join(' '), line: start, blockquote });
      buf = [];
      blockquote = false;
    };
    body.split('\n').forEach((raw, i) => {
      if (!raw.trim()) {
        flush();
        return;
      }
      if (!buf.length) start = i + 1;
      if (/^\s*>/.test(raw)) blockquote = true;
      buf.push(raw.replace(/^[\s>]+/, ''));
    });
    flush();
    return out;
  };

  type Directive = { where: string; text: string; exempt: boolean };

  /**
   * Every tick directive naming build_plan.md, with the exemption decided per site. Returns the
   * exempt ones too, so the non-vacuity assertion can prove the detector is finding anything at all
   * -- the live sites are all exemptions, so a census of unexempt hits alone would be an empty set
   * whether the detector worked or not.
   */
  const tickDirectives = (): Directive[] => {
    const out: Directive[] = [];
    for (const [where, body] of stateDocuments()) {
      const isPrd = where.startsWith('prd/');
      for (const para of paragraphsOf(body)) {
        TICK_DIRECTIVE.lastIndex = 0;
        let m: RegExpExecArray | null;
        while ((m = TICK_DIRECTIVE.exec(para.text)) !== null) {
          const quotesBefore = (para.text.slice(0, m.index).match(/"/g) ?? []).length;
          const verbInsideQuote = quotesBefore % 2 === 1;
          const destinationQuoted = m[0].includes('"');
          out.push({
            where: `${where}:${para.line}`,
            text: m[0],
            exempt: verbInsideQuote || destinationQuoted || (isPrd && para.blockquote),
          });
        }
      }
    }
    return out;
  };

  // Non-vacuity for arm 1. Several directives are in the tree today, every one of them a quotation
  // of the three that were repaired; if the detector broke, this drops and the arm below would pass
  // on a file full of defects.
  it('finds the tick directives that are there, exemptions included', () => {
    // Counted over the EXEMPT ones alone, deliberately. Asserting that every site is exempt would
    // restate arm 1 unconditionally, and arm 1 is conditional -- so the day build_plan.md regains a
    // gate and a live directive is written, this would go red where edge case 5 says it must not.
    const found = tickDirectives();
    expect(found.filter((d) => d.exempt).length).toBeGreaterThanOrEqual(4);
    // And it reads the directive form rather than co-occurrence: these two name build_plan.md and a
    // tick word and are a record and a report, not an order. Both are live sentences in the tree.
    const notDirectives = [
      'They were ticked here and in `build_plan.md` on the user\u2019s report,',
      '`CLAUDE.md` tells a session to tick a passed check in `build_plan.md`',
    ];
    for (const s of notDirectives) {
      TICK_DIRECTIVE.lastIndex = 0;
      expect(TICK_DIRECTIVE.test(s)).toBe(false);
    }
    // While the form itself still matches, in both spellings. M1 and M2 in miniature.
    for (const s of [
      'When they report a pass, tick it **in `CHECKS.md` and in `build_plan.md`\u2019s gate together**',
      'Untick it in `build_plan.md` and `CHECKS.md` together and run it',
    ]) {
      TICK_DIRECTIVE.lastIndex = 0;
      expect(TICK_DIRECTIVE.test(s)).toBe(true);
    }
  });

  // ARM 1, conditional in both directions: a live directive is allowed only while build_plan.md
  // actually holds a line somebody could tick. Zero such lines today, so the antecedent must be
  // empty; the day a plan rebuilds the gate, this passes without an edit.
  it('no document orders a tick in build_plan.md while it holds no checkbox line', () => {
    const tickable = buildPlanMd.split('\n').filter((l) => CHECKBOX_LINE.test(l));
    if (tickable.length > 0) return;
    expect(tickDirectives().filter((d) => !d.exempt)).toEqual([]);
  });

  // ---- the letters CHECKS.md holds, read at test time (prd/92 constraint 4) ------------------
  // A lettered checkbox line. Edge case 3: the 8 numbered and 3 unlettered ticked lines have no
  // letter and must not be counted. Edge case 4: `{1,2}` because A..Z all exist and a two-letter-only
  // pattern would miss 26 lines and look like it worked.
  const LETTERED_CHECKBOX = /^[ \t]*(?:> ?)*- \[([ x])\] \*\*([A-Z]{1,2})\./;

  type LetterLine = { letter: string; ticked: boolean; line: number };
  const letterLines = (): LetterLine[] =>
    checksMd
      .split('\n')
      .map((l, i): LetterLine | null => {
        const m = LETTERED_CHECKBOX.exec(l);
        return m ? { letter: m[2], ticked: m[1] === 'x', line: i + 1 } : null;
      })
      .filter((x): x is LetterLine => x !== null);

  const openLetters = (): string[] => letterLines().filter((l) => !l.ticked).map((l) => l.letter);

  // ---- arm 2: an aggregate list in the "What is left" heading is complete or absent -----------
  // A RUN of letters, which is the list form -- two or more joined by commas or "and". A single
  // backticked letter is a mention, and the repaired heading has exactly one (`AY`, recording where
  // that pass went). See the header for why the general detector was priced and rejected.
  const LETTER_RUN = /`[A-Z]{1,2}`(?:\s*(?:,|and)\s*`[A-Z]{1,2}`)+/g;

  /** The heading's own prose: from "# What is left" to the first check blurb under it. */
  const whatIsLeftHeading = (): string => {
    const lines = checksMd.split('\n');
    const head = lines.findIndex((l) => /^# What is left\b/.test(l));
    expect(head).toBeGreaterThan(-1);
    let end = head + 1;
    while (end < lines.length && !/^\*\*`[A-Z]{1,2}`/.test(lines[end])) end++;
    return lines.slice(head, end).join('\n');
  };

  it('finds the heading and the first blurb under it, not the whole file', () => {
    const region = whatIsLeftHeading();
    expect(region).toContain('# What is left');
    // Bounded STRUCTURALLY, not by letter count: a region that swallowed the body would make the arm
    // below vacuous in the direction that reads as a pass. ⚠️ **This was a bound of "fewer than five
    // backticked letters" until M8b measured what that costs**: arm 2's own "names every open letter"
    // branch writes 41 of them into this region, so the complete-list answer the arm permits was
    // unreachable without editing this test -- a non-vacuity assertion that forbids the compliant
    // state, which is how an arm gets disarmed by the next person to meet it.
    expect(region.split('\n').length).toBeLessThan(20);
    expect(region).not.toContain('- [ ] **');
    // The run detector itself works, on the list plan 92 step 1 deleted and on a two-letter minimum.
    LETTER_RUN.lastIndex = 0;
    expect(LETTER_RUN.test('**`BB`**, `BA`, `AZ`, `AX`, `AW`, `AV` and `AU` are open')).toBe(true);
    LETTER_RUN.lastIndex = 0;
    expect(LETTER_RUN.test('(`AY`, the one pass that parenthetical recorded, is where')).toBe(false);
    LETTER_RUN.lastIndex = 0;
  });

  it('the "What is left" heading names every open letter or none', () => {
    const runs = whatIsLeftHeading().match(LETTER_RUN) ?? [];
    if (runs.length === 0) return;
    const named = new Set(runs.flatMap((r) => r.match(/[A-Z]{1,2}/g) ?? []));
    expect([...named].sort()).toEqual([...new Set(openLetters())].sort());
  });

  // ---- arm 3: the two files agree -------------------------------------------------------------
  // A pass claim in build_plan.md: a backticked letter within 60 characters of a pass word, with no
  // backtick and no newline between them. M6 is the measurement of the newline bound.
  const PASS_WORD = 'PASSED|PASSES|[Pp]assed|[Pp]asses';
  const claimedPassed = (): Set<string> => {
    const out = new Set<string>();
    for (const m of buildPlanMd.matchAll(/`([A-Z]{1,2})`([^`\n]{0,60})/g)) {
      if (new RegExp(PASS_WORD).test(m[2])) out.add(m[1]);
    }
    const reverse = new RegExp(`(?:${PASS_WORD})([^\`\\n]{0,60})\`([A-Z]{1,2})\``, 'g');
    for (const m of buildPlanMd.matchAll(reverse)) out.add(m[2]);
    return out;
  };

  // Non-vacuity for arm 3, both halves. A FLOOR on the letter lines, not the count -- plan 93's arm
  // records why: ticking a check, writing a letter and closing a plan all move it by design, and a
  // pinned count goes red for a reason that has nothing to do with this arm. 85 lettered lines and
  // 12 pass claims on 2026-12-24.
  it('is reading both files, not two empty strings', () => {
    expect(letterLines().length).toBeGreaterThan(70);
    expect(claimedPassed().size).toBeGreaterThan(8);
    expect(checksMd).toContain('# CHECKS.md');
    expect(buildPlanMd).toContain('# build_plan.md');
  });

  it('no letter open in CHECKS.md is claimed passed in build_plan.md', () => {
    const claimed = claimedPassed();
    expect(openLetters().filter((L) => claimed.has(L))).toEqual([]);
  });

  it('no letter is both open and ticked', () => {
    const lines = letterLines();
    const ticked = new Set(lines.filter((l) => l.ticked).map((l) => l.letter));
    const both = lines.filter((l) => !l.ticked && ticked.has(l.letter));
    expect(both.map((l) => `${l.letter}:${l.line}`)).toEqual([]);
  });

  it('no letter has two checkbox lines', () => {
    const seen = new Map<string, number[]>();
    for (const l of letterLines()) seen.set(l.letter, [...(seen.get(l.letter) ?? []), l.line]);
    const twice = [...seen.entries()].filter(([, at]) => at.length > 1);
    expect(twice.map(([letter, at]) => `${letter} at ${at.join(', ')}`)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------
// Arm 9.
// Arm 9 -- THE HEADER NAMES EVERY DOCUMENT THIS FILE OPENS. Added by plan 95 step 2 (prd/95 q4 (a)),
// and it is the only arm here whose subject is this file.
//
// Why it exists. Line 1 said "Reads CLAUDE.md, SPECS.md and the source tree" from 2026-11-08 until
// 2026-12-26 -- correct when written with two documents, wrong about the third for seven days and
// the fourth for two, across eight commits that touched this file. **Nothing could go red: a header
// asserts nothing.** That is the hazard CLAUDE.md states as "a false claim about a mechanism is
// invisible to any test", and this arm is that claim turned into a test for the one part of it a
// parse can reach.
//
// ⚠️ **What this arm can check and what it cannot, stated rather than assumed.** A file's claim
// about its own SIZE is uncheckable (plan 91 -- nothing re-derives it, hence the dated-figure rule),
// and a superlative with an unstated scope was never a fact at all (prd/93 q4 (b)). But *"which
// files do you open"* is a parse away: the four reads below are top-level `const`s at column 0 with
// a literal path, so the set is extractable without running anything. **This arm asserts naming, not
// prose**, and over the SCOPE SENTENCE rather than the whole block: a substring, so the sentence can
// be reworded freely. prd/87 q2 (b) names the failure mode
// being avoided -- "a test that teaches sessions not to improve the prose".
//
// **The non-vacuity assertion is a FLOOR, never a pin** (prd/95 constraint 5). Plan 92 and plan 93
// each shipped a wrong prediction in exactly this half, both of them an assertion over-fitted to the
// tree as it stood that morning: one restated a conditional arm unconditionally, the other forbade
// the very state its own arm permits. A ninth arm reading a fifth document is ordinary work this
// plan must not make red -- only *failing to name it* is the defect -- so the floor is four and the
// count is free to rise.
//
// **Scope: top-level reads only, and that is deliberate** (prd/95 edge case 3). `prd/` files and
// individual source files are read per-call inside helpers, indented, and a census that counted
// those would flag every file in the tree. The header names those two corpora in prose instead,
// which is all a reader needs.
describe('the header names every document this file opens', () => {
  /** This file's own source. `__filename` rather than a literal path, so the arm follows a rename. */
  const ownSource = readFileSync(__filename, 'utf8');

  /**
   * The SCOPE CLAIM alone -- the `// Reads …` paragraph at the top, ending at the first blank comment
   * line -- and NOT the whole header block.
   *
   * ⚠️ **This started as the whole header and the mutation bar caught it, which is why the narrower
   * window is the arm.** Taking everything above the first `import` left M1 and M2 GREEN: deleting
   * `CHECKS.md` from the opening sentence, and misspelling `SPECS.md` in it, both passed, because the
   * numbered entries further down the block name every document in prose. The arm would have gone on
   * passing while line 1 went stale again -- **the exact defect it was written for, surviving its own
   * detector.** The scope claim is the sentence a reader trusts, so it is the sentence under test.
   *
   * ⚠️ **And it is anchored at index 0 rather than found with `indexOf`, which the bar also forced.**
   * The comment you are reading contains the string `// Reads` too, so under M3 -- the whole header
   * deleted -- `indexOf` fell through to THIS paragraph and the non-vacuity assertion passed on the
   * arm's own prose. **A sentinel a test searches for must not appear in the test that searches for
   * it.** The scope claim is the file's first paragraph, so `startsWith` says exactly that and cannot
   * be satisfied from anywhere else.
   */
  const scopeClaim = ownSource.startsWith('// Reads ')
    ? ownSource.slice(0, ownSource.indexOf('\n//\n'))
    : '';

  /**
   * Every document opened as a top-level constant: `const x = readFileSync(join(repoRoot, 'y'), …)`
   * anchored at column 0, which is what makes it top-level rather than a per-call read in a helper.
   *
   * ⚠️ **The `^` anchor is INSURANCE, not active protection, and the mutation bar proved it rather
   * than the reverse.** M6 removed the anchor and the suite stayed GREEN: the three per-call reads in
   * this file all pass a *variable* (`rel`, `file`) or a multi-segment path (`join(repoRoot, 'prd',
   * name)`), so none of them matches `join(repoRoot, '<literal>')` with or without the anchor. **Do
   * not "simplify" it away on that evidence** -- it is what keeps an indented literal read, the day
   * someone writes one inside a helper, out of a census that is supposed to be the top-level four.
   * This is plan 90's lesson in a second form: a thing that is correct and currently unexercised
   * looks exactly like a thing that is unnecessary.
   */
  function documentsOpened(): string[] {
    const out: string[] = [];
    for (const m of ownSource.matchAll(/^const \w+ = readFileSync\(join\(repoRoot, '([^']+)'\)/gm)) {
      out.push(m[1]);
    }
    return out;
  }

  it('is reading this file and found its scope claim, not an empty string', () => {
    expect(ownSource).toContain('the header names every document this file opens');
    expect(scopeClaim).toContain('// Reads ');
    // Bounded at both ends: long enough to be the sentence, short enough not to be the whole block.
    expect(scopeClaim.length).toBeGreaterThan(80);
    expect(scopeClaim.length).toBeLessThan(600);
  });

  it('finds at least the four documents known to be opened', () => {
    // A FLOOR, not a pin: a fifth read is ordinary work and must not go red here.
    const opened = documentsOpened();
    expect(opened.length).toBeGreaterThanOrEqual(4);
    for (const doc of ['CLAUDE.md', 'SPECS.md', 'build_plan.md', 'CHECKS.md']) {
      expect(opened).toContain(doc);
    }
  });

  it('names each of them in the header', () => {
    const unnamed = documentsOpened().filter((doc) => !scopeClaim.includes(doc));
    // The failure message names the documents, so the repair is to the sentence and is obvious.
    expect(unnamed).toEqual([]);
  });
});
// ---------------------------------------------------------------------------------------------
// Arm 10.
// Arm 10 -- THE BLOCK NAMES WHAT TO BUILD IN ONE PLACE. Added by plan 94 step 5 (prd/94 q6 (a)),
// and the one arm here whose subject is build_plan.md's SHAPE rather than its contents.
//
// Why it exists. build_plan.md's State-of-play block is the first thing a session told "continue"
// reads, and it is supposed to carry exactly one answer. By 2026-12-26 it carried **seven** -- six of
// them superseded -- and **the live one sat 2,219 lines below the first**, which was an undated
// heading naming plan 59. A session that read from the top and stopped at the first answer it found
// was told to build a plan that had landed weeks earlier. **Nothing could go red: every one of the
// seven was a true statement on the day it was written**, and prose that is appended to is a claim
// nobody retracts (build_plan.md's eighth standing lesson, which this is the arm for).
//
// plan 94 q2 (a) deleted the six and moved the live one into the preamble. This arm is what keeps it
// to one.
//
// ⚠️ **It bans a FORM, it does not bound a SIZE, and that choice is the whole of q6.** q6 (b) was a
// byte ceiling on the block -- it would enforce criterion 2 directly and it was declined, because
// prd/94 edge case 8 says it comes due on the next legitimate paragraph and then gets "fixed" by
// editing the test, which is how an arm gets disarmed. Plan 91 declined a test over a document's own
// size figures for the same reason. **A form is independent of how long the block gets**, and the
// form is precisely what made the block unreadable.
//
// ⚠️ **"At most one", never "exactly one", and the difference is deliberate.** q6 (a) says *at most*
// one claim of the form. A preamble that names what to build without using the three verbs -- "→
// **PLAN 96 STEP 1**, and nothing else is live" -- is a perfectly good answer and this arm must not
// make it red. **Only a SECOND claim, or a claim outside the preamble, is the defect.** The arm
// therefore proves nothing about whether an answer exists; `CHECKS.md` and the plan headings are
// where a session goes when the preamble is silent.
//
// ⚠️ **THERE IS NO MENTION EXEMPTION, and that is plan 93's precedent taken on purpose** (arm 7 above
// records it). A sentence *about* the retired form -- the compression record's *"collectively they
// answered 'what does continue mean' seven times"* at the head of the block -- survives this arm
// because it is not the form, not because anything here lets it through. The one in the pre-cut file
// was worded *"every superseded 'continue now means X'"* and **would have fired**; it was reworded by
// plan 94 step 3 before this arm existed. **A future sitting writing about the rule must word its
// mention so it is not a use**, exactly as prd/93's announcing sentence was reworded rather than
// exempted, because an exemption carved for the sentence announcing a rule is the first crack in it.
//
// **Scope: the State-of-play block alone, and everything below it is out.** plan 94's own heading in
// `# The plans with work left` quotes the form twice while explaining the cut, and `prd/94` does the
// same -- those are records of a decision, not instructions to a session, and they are nowhere a
// reader looking for "what do I build" would stop. The block is where the instruction lives, so the
// block is the corpus.
//
// **SEVEN MUTATIONS, SIX CAUGHT, ONE SURVIVOR RECORDED -- run 2026-12-26 against the live
// build_plan.md, restored from a scratchpad byte copy after each one (sha256 verified back to
// 665,124 bytes and 0 CRLF every time, because this file is LF and `core.autocrlf=true` would flip it
// on a careless write-back).**
//
//   **M1 -- restore the superseded plan-59 heading to the top of the block** (`> ### "Continue" means
//   **plan 59**`). CAUGHT, two ways at once: two claims, and the second one outside the preamble. This
//   is the defect in the exact shape it had, and it is the mutation the arm exists for.
//
//   **M2 -- move the live claim OUT of the preamble**, into the "What is still owed" pointer section
//   near the foot of the block, leaving the count at one. CAUGHT by the preamble half alone, which is
//   the half M1 cannot isolate. **This is the state the block spent 29 days in** -- one live answer,
//   2,219 lines down -- and a count-only arm would have passed it.
//
//   **M3 -- reword a second claim to "moved to" instead of "means"** (`> ### Then "continue" moved to
//   **plan 54**`). CAUGHT. The verb list is this arm's weak point and this is the mutation that
//   measures it: the six historical claims used three different verbs, and prd/94 q6 (a) names all
//   three rather than the one that happens to be live.
//
//   **M4 -- a second claim in lower case with no quotes and no emphasis** ("continue now means plan
//   42 step 5"). CAUGHT. The quoting and emphasis around the word are optional in the pattern for
//   this reason -- six of the seven carried `**`, `~~` or `"` and the seventh would not have.
//
//   **M5 -- delete the preamble heading entirely**, leaving the block with no claim at all. GREEN,
//   and that is "at most one" working as specified rather than a hole. A block that names nothing is
//   a different defect, with a different remedy, and no test in this repo claims it.
//
//   **M6 -- rename the `> ## State of play` heading**, so the preamble boundary cannot be found.
//   CAUGHT, and ⚠️ **the prediction about WHICH HALF caught it was wrong, which is the one wrong
//   prediction in this bar.** It was written as "caught by the non-vacuity arm, not by the
//   assertion". **Both went red**, and the second is the `-1` fallback doing its job: with no
//   boundary, `at < -1` is false for every claim, so the live and legitimate claim reads as "outside
//   the preamble" and the assertion fails too. The fallback was written as a guard against a silent
//   half-disarm and it turns out to be the louder of the two signals. **The non-vacuity arm is still
//   what names the CAUSE** -- "found its preamble" is a readable failure where "not in the preamble"
//   sends a reader hunting a claim that is where it belongs. Had the fallback been `text.length`
//   instead, M6 would have been caught by the non-vacuity arm alone, which is the arm as predicted
//   and a worse arm than the one here.
//
//   ⚠️ **M7 -- the SURVIVOR, recorded rather than fixed. Put a claim in the unquoted region BELOW the
//   block** (immediately under `## Current state, 2026-11-07`). GREEN, and correctly so under the
//   scope paragraph above -- but it is worth knowing that the scope is an assumption about where a
//   reader stops, not a mechanism. A seventh claim written there would be invisible to this arm. The
//   reason not to widen it is plan 94's own heading and `prd/94`, which both quote the form
//   legitimately and would go red. **This is plan 90's lesson in a third form: the boundary that
//   makes an arm quiet is the boundary that makes it correct, and the two cannot be told apart from
//   inside.**
describe('build_plan.md names what to build in one place', () => {
  // The form prd/94 q6 (a) retired: the word `continue` -- in any quoting or emphasis the six
  // historical claims used -- followed by one of three verbs. Word-bounded so `continueAsGuest` is
  // not a hit, and `now\s+` optional so "now means" and "means" are one pattern rather than two.
  const CONTINUE_CLAIM = /["*_~]*\bcontinue\b["*_~]*\s*(?:now\s+)?(?:means|is\s+now|moved\s+to)\b/gi;

  /**
   * The State-of-play block, and the offset where its preamble ends.
   *
   * Delimited by shape, not by its own text: from the file's FIRST `> ## ` heading to the first
   * unquoted `## ` heading. Both ends are stable under the cut -- the block is the one blockquoted
   * region above `## Current state, 2026-11-07` and has been since 2026-11-27 -- and neither end is
   * the sentence under test, which would be circular. The preamble ends at `> ## State of play`,
   * the second of the block's headings.
   */
  function stateOfPlayBlock(): { text: string; firstLine: number; preambleEnd: number } {
    const start = buildPlanMd.indexOf('\n> ## ') + 1;
    const below = buildPlanMd.slice(start).search(/^## /m);
    const text = buildPlanMd.slice(start, below < 0 ? undefined : start + below);
    const preambleEnd = text.indexOf('\n> ## State of play');
    return {
      text,
      firstLine: buildPlanMd.slice(0, start).split('\n').length,
      // -1 would make every claim "in the preamble" and quietly half-disarm the arm; M6 is the
      // mutation that found it. The non-vacuity arm below is what refuses the fallback.
      preambleEnd: preambleEnd < 0 ? -1 : preambleEnd,
    };
  }

  /** Every claim of the retired form in the block, with its line in the file and whether it is home. */
  function continueClaims(): Array<{ at: string; inPreamble: boolean }> {
    const { text, firstLine, preambleEnd } = stateOfPlayBlock();
    const out: Array<{ at: string; inPreamble: boolean }> = [];
    for (const m of text.matchAll(CONTINUE_CLAIM)) {
      const at = m.index ?? 0;
      const line = firstLine + text.slice(0, at).split('\n').length - 1;
      out.push({ at: `build_plan.md:${line} says "${m[0]}"`, inPreamble: at < preambleEnd });
    }
    return out;
  }

  // Non-vacuity, part one: the detector works. The six strings below are the six claims the block
  // actually carried, read verbatim out of `git show 919a14e:build_plan.md` -- the commit before plan
  // 94 step 3's cut, verified by reading it rather than by regenerating a sha from `git log`
  // (CLAUDE.md's rule) -- and they are the mutations M1, M3 and M4 in their original wording. Three
  // verbs across six sentences is why q6 (a) names three.
  it('fires on each of the six claims the block carried', () => {
    const wereThere = [
      '> ### "Continue" means **plan 59** — ~~plan 60~~',
      '> ### CORRECTED 2026-11-29 — and twice: **"continue" is now PLAN 55 STEP 3**, two headings down',
      '> ### Then "continue" moved to **plan 55**, and its step 2 landed the same day',
      '> ### Then "continue" moved to **plan 54**, and its step 2 landed 2026-11-30',
      '> ~~**"Continue" is now plan 78 step 1**~~ — **BUILT 2026-12-02**',
      '> ⚠️ ~~**"Continue" now means a TEST, and there are TWO of them owed**~~',
      // M4's lower-case, unquoted, unemphasised variant, which none of the six was and the seventh
      // would not have been.
      'continue now means plan 42 step 5',
    ];
    expect(wereThere.filter((s) => !new RegExp(CONTINUE_CLAIM.source, 'i').test(s))).toEqual([]);
  });

  // Non-vacuity, part two: and it does NOT fire on the sentences that legitimately say the word.
  // Every one of these is real -- the first two are in the block today, the rest were in the pre-cut
  // file -- and the last is a button label a user presses, which no test may ever make red.
  it('does not fire on a mention, an instruction, or a button', () => {
    const areFine = [
      '> "continue the checks", read that file and give the user the first unticked one.',
      '> written; collectively they answered *"what does continue mean"* seven times and buried',
      '**Tell a session "continue" and this is the file it reads**',
      '**So a coding "continue" was a PICK again** — offered as the four this',
      '> it is the answer to the next "continue" that asks for code.',
      '`src/account/guestMode.ts` claimed `continueAsGuest` "resumes, if one is already active"',
      'sign out, press "Continue with MyAnimeList" — it costs the MAL tokens',
    ];
    expect(areFine.filter((s) => new RegExp(CONTINUE_CLAIM.source, 'i').test(s))).toEqual([]);
  });

  // Non-vacuity, part three: the corpus really is the block, and its preamble really was found. The
  // size assertions are FLOORS and deliberately slack (prd/95 constraint 5, and plan 92's and plan
  // 93's wrong predictions were both in this half) -- the block was 21,080 bytes across 243 lines on
  // 2026-12-26, down from 313,283 across 3,532, and **plan 94's whole purpose is to drive it down
  // further**, so a floor here is set at the point below which the block is no longer a block at all.
  // M6 is the mutation this arm catches and the assertion one catches nothing of.
  it('is reading the State-of-play block, and found its preamble', () => {
    const { text, preambleEnd } = stateOfPlayBlock();
    expect(text.length).toBeGreaterThan(1000);
    expect(text).toContain('> ## State of play');
    expect(text).toContain('> ### Letter for the next check written');
    // The preamble is a real prefix of the block, at both ends: found, and not the whole thing.
    expect(preambleEnd).toBeGreaterThan(200);
    expect(preambleEnd).toBeLessThan(text.length);
  });

  it('holds at most one claim of the retired form, in the preamble', () => {
    const claims = continueClaims();
    // Named in the failure message, so the repair is to the sentence and needs no second reading.
    expect(claims.map((c) => c.at).slice(1)).toEqual([]);
    expect(claims.filter((c) => !c.inPreamble).map((c) => c.at)).toEqual([]);
  });
});

// **Arm 11 — the notation statement (prd/96 q2 (a), 2026-12-27).** plan 96 step 1 wrote into
// CLAUDE.md's "What to build next, and where the plan lives" the one thing no document in this repo
// had ever said: what the `N` in `prd/N` actually is. **Three sequences run here** — the round that
// produced a PRD, the file it was written to, and the plan it specifies — and **29 of the 56 PRD
// files on disk carry a number that names a real but DIFFERENT plan** (measured 2026-12-26, a floor
// and not a pin). `prd/47` is plan 61 while `# Plan 47` is `prd/33`'s plan, and `prd/61` is plan 75
// while `# Plan 61` is `prd/47`'s, so the two mis-resolve into each other with a real title, date and
// state at the destination. **Arm 4 above is structurally blind to this**: it asks whether a citation
// *resolves*, and a number that reaches the wrong plan resolves.
//
// **What this arm holds, and what it cannot.** It cannot check the mapping itself — that needs a
// title match against `build_plan.md`'s headings read by a person (prd/96 edge case 1: a regex over a
// PRD's own head reads `prd/86` as *"Plan 76"*, and six of the oldest PRDs have titles that drifted
// from their plans'). What it holds is that **the statement is still there, in that section, once**,
// and that it still carries the three things criteria 2 and 3 asked of it: all three sequences, the
// route, and the convergence at `prd/80` that makes a reader of the recent files see aligned numbers
// and infer the wrong rule.
//
// ⚠️ **The read is ANCHORED, and that is prd/96 edge case 6 taken from plan 95's scar.** Plan 95's
// non-vacuity assertion searched `indexOf('// Reads ')` and fell through to the arm's own JSDoc,
// which quoted the string — the sentinel appeared in the test that searched for it, and the
// assertion passed on the test's own prose. **`^- \*\*` pins this to the start of a top-level
// bullet**, so a sentence elsewhere that quotes the rule (plan 96's heading in build_plan.md does,
// and so does this comment) cannot satisfy it. The corpus is CLAUDE.md alone for the same reason.
//
// **"Exactly one, in the section", on arm 10's shape.** A second copy is the defect plan 89 is
// about, and the section test is what catches a copy that drifts out of the section it was put in --
// so the two halves catch M4 and M5 respectively and neither catches the other's.
//
// **FIVE MUTATIONS, ALL FIVE CAUGHT — run 2026-12-27 against the live CLAUDE.md, restored from a
// scratchpad byte copy after each one (43,434 bytes and 0 CRLF verified back every time; this file
// is LF and `core.autocrlf=true` would flip it on a careless write-back).**
//
//   **M1 — delete the bullet outright.** CAUGHT, and **by BOTH halves, where this note first
//   predicted the count alone** — `toHaveLength(1)` fails on zero sites and the content assertion
//   fails on an empty bullet, so the one defect reads as two failures. That is noise rather than a
//   hole and it is recorded instead of smoothed, on plan 94 M6's precedent: a wrong prediction about
//   which half fires is the thing a mutation bar is for. This is the defect the arm exists for: the
//   statement is prose, nothing imports it, and plan 83 cut 28% off this file on the ground that a
//   further cut is available.
//
//   **M2 — delete the word `round` from the three-sequences sentence**, leaving two named. CAUGHT by
//   the content assertion. **This is the mutation that matters most**, because criterion 2 says
//   naming two is worse than naming none: the round's own pitch for this plan named two and was
//   confidently wrong in the direction that made the problem look smaller.
//
//   **M3 — delete the route sentence** ("map a PRD to its plan by its TITLE..."). CAUGHT by the
//   content assertion. A statement of the wrong route without the right one leaves a reader holding
//   `prd/47` with nowhere to go, which is criterion 3.
//
//   **M4 — move the bullet, verbatim, into "The four documents this file points at"**, two sections
//   down. GREEN on the count, CAUGHT by the in-section half. The section is where the notation is
//   used most heavily and is the home q1 (a) picked; a reader of the deleted-citation paragraph two
//   bullets below is the reader this is for.
//
//   **M5 — a second copy of the bullet lower in the same section.** CAUGHT by the count, with both
//   line numbers in the failure message. prd/96 constraint 1 is that this adds sentences and not a
//   section, and two copies is how a sentence becomes a section.
describe("CLAUDE.md says what `N` in `prd/N` is, in one place", () => {
  // Anchored to a top-level bullet opener, never a bare `indexOf` of the sentence (edge case 6).
  // The emphasis is part of the pattern because every bullet in this section carries it, and the
  // backticks are what make the token a notation rather than a letter.
  const NOTATION_CLAIM = /^- \*\*`N` in `prd\/N`/gm;

  /**
   * The section plan 96 q1 (a) chose, delimited by shape: from its own `### ` heading to the next
   * `---` rule, both of which are structure rather than the sentence under test. Returns byte
   * offsets into CLAUDE.md so a claim's position can be tested against them without re-slicing.
   */
  function planLivesSection(): { text: string; start: number; end: number } {
    const start = claudeMd.indexOf('\n### What to build next, and where the plan lives') + 1;
    const below = claudeMd.slice(start).search(/^---$/m);
    const end = below < 0 ? claudeMd.length : start + below;
    return { text: claudeMd.slice(start, end), start, end };
  }

  /** Every anchored notation claim in CLAUDE.md, with its line, its bullet, and whether it is home. */
  function notationClaims(): Array<{ at: string; bullet: string; inSection: boolean }> {
    const { start, end } = planLivesSection();
    const out: Array<{ at: string; bullet: string; inSection: boolean }> = [];
    for (const m of claudeMd.matchAll(NOTATION_CLAIM)) {
      const at = m.index ?? 0;
      // A bullet runs to the next top-level bullet, or to the end of the file for the last one.
      const rest = claudeMd.slice(at);
      const next = rest.slice(1).search(/^- /m);
      out.push({
        at: `CLAUDE.md:${claudeMd.slice(0, at).split('\n').length}`,
        bullet: next < 0 ? rest : rest.slice(0, next + 1),
        inSection: at >= start && at < end,
      });
    }
    return out;
  }

  // Non-vacuity, part one: the detector fires on the opener as written and on the rewordings a
  // later edit might plausibly make, and NOT on a sentence that merely quotes it. The last three are
  // the shapes plan 95's sentinel took -- indented, mid-sentence, and inside a comment -- and every
  // one of them would have satisfied an unanchored read.
  it('fires on a bullet and not on a quotation of one', () => {
    const areClaims = [
      "- **`N` in `prd/N` is the FILE's number, not the plan's** (plan 96, measured 2026-12-26). Three",
      '- **`N` in `prd/N` names the file it was written to**, and three sequences run here',
    ];
    const areNot = [
      "  - **`N` in `prd/N` is the FILE's number** -- a nested bullet, which is not the statement",
      "CLAUDE.md says **`N` in `prd/N` is the FILE's number, not the plan's**, and the route is a title",
      "// **`N` in `prd/N` is the FILE's number, not the plan's** -- quoted in a test's own header",
      '> - **`N` in `prd/N` is the FILE\'s number** -- a blockquoted copy in build_plan.md',
    ];
    const fire = (s: string) => new RegExp(NOTATION_CLAIM.source, 'm').test(s);
    expect(areClaims.filter((s) => !fire(s))).toEqual([]);
    expect(areNot.filter(fire)).toEqual([]);
  });

  // Non-vacuity, part two: the corpus really is that section. The size assertions are FLOORS and
  // deliberately slack (prd/95 constraint 5, and plan 92's and plan 93's wrong predictions were both
  // in this half) -- the section was 5,559 characters / 5,599 bytes on 2026-12-27, measured by this
  // arm's own slice, and the floor sits where it would no longer be the section at all. Both ends are named, so a renamed heading or a deleted rule is a
  // readable failure rather than a silently empty corpus.
  it('is reading the section the statement was put in', () => {
    const { text, start, end } = planLivesSection();
    expect(text.length).toBeGreaterThan(3000);
    expect(end).toBeGreaterThan(start);
    expect(text).toContain('### What to build next, and where the plan lives');
    expect(text).toContain('`prd/N-name.md` holds what a step *is* and why');
  });

  it('states it once, in that section', () => {
    const claims = notationClaims();
    // Named in the failure message, so a second copy is repaired without a second reading.
    expect(claims.map((c) => c.at).slice(1)).toEqual([]);
    expect(claims.map((c) => c.at)).toHaveLength(1);
    expect(claims.filter((c) => !c.inSection).map((c) => c.at)).toEqual([]);
  });

  it('names all three sequences, the route, and the convergence', () => {
    const [claim] = notationClaims();
    const bullet = claim?.bullet ?? '';
    // Criterion 2: all three, because naming two is confidently wrong. Criterion 3: the right route,
    // not only the wrong one. Constraint 2: the convergence, so a reader of the aligned recent files
    // does not conclude their authors erred.
    expect(bullet).toContain('**round**');
    expect(bullet).toContain('**file**');
    expect(bullet).toContain('**plan**');
    expect(bullet).toMatch(/by its TITLE against/);
    expect(bullet).toContain('`# Plan N —`');
    expect(bullet).toContain('`prd/80`');
  });
});

// ---------------------------------------------------------------------------------------------
// **Arm 12 -- the import's predicate, named on both sides (prd/98 q2 (a), 2026-12-27).** Plan 98
// existed because SPECS.md section 2 stated `completed -> watched entry` for twelve days after
// `importedWatchState` stopped doing that: the import guards the write with the arc predicate, so an
// arc-tracked entry MAL calls `completed` lands UNWATCHED on purpose. The document was wrong and the
// code was right, and **nothing in the repo could tell** -- a false sentence in a document asserts
// nothing. Step 1 corrected the bullet and stated the capability rule; this arm is what keeps the two
// sides tied together.
//
// **What it holds, and what it deliberately does not.** It holds the LINK, not the truth: section 2
// and `importStatus.ts` must name the same predicate. A sentence that names `isTickableOnAdd` and
// then says something false about it still passes, and q2 (a) was signed off in those terms -- the
// alternative shapes were a wording pin (which the next legitimate rewording turns red) or nothing
// at all. What the link does catch is the drift that actually happened in both directions: a
// document edit that drops the predicate's name, and a code change that stops asking it.
//
// ⚠️ **The predicate's name is EXTRACTED from the code, never written here.** A literal
// `isTickableOnAdd` in this file would make a rename of the function fail at the test and say
// nothing about which side fell behind. Taking it from `importStatus.ts`'s own import statement means
// a rename follows the code and goes red **at SPECS.md**, which is the document that then owes a
// sentence -- the defect class in one failure message. **This is also plan 100's rule applied to a
// test**: the arm names what it points at rather than where it sits, and no line number appears in
// it or in this comment.
//
// **Why `addChoice.ts` is read too.** Without it, "names the same predicate" is satisfiable by a
// string that is no longer a function: delete `isTickableOnAdd` from `addChoice.ts`, leave the
// import behind, and the document and the import still agree about a name that means nothing. The
// export assertion is what makes the named thing a predicate. It is a FLOOR over the imported set --
// an extra import from `addChoice` is ordinary work and must not go red here, so the arm requires
// that **at least one** imported name is documented, not that every one is.
//
// **The corpus is section 2 alone, heading to the next `### `**, for the same reason arm 11's is one
// CLAUDE.md section: the predicate is named exactly once in SPECS.md today (2026-12-28, a floor and
// not a pin), and an arm over the whole document would pass on a mention anywhere in it -- including
// the status-derivation table, which q1 (c) considered as a home and q1 (a) rejected.
//
// **FOUR MUTATIONS, ALL FOUR CAUGHT -- run 2026-12-28, each file restored from a scratchpad byte copy
// afterwards (SPECS.md 56,681 bytes / 0 CRLF and importStatus.ts 0 CRLF verified back each time;
// `core.autocrlf=true` here would flip either on a careless write-back).**
//
//   **M1 -- delete the predicate's name from SPECS.md section 2**, leaving the bullet's prose
//   describing the rule without naming it. CAUGHT by the documented-name assertion. This is the
//   defect the arm exists for and the one a reader cannot see: the bullet still reads correctly.
//
//   **M2 -- move the whole arc-tick bullet, verbatim, into the status-derivation table.** CAUGHT, by
//   the same assertion, because the corpus is section 2 and not the file. The bullet would be true
//   where it landed and a reader arriving from the import would not find it, which is exactly what
//   the section corpus is for.
//
//   **M3 -- drop the guard from `importedWatchState` and the import with it**, so the mapping
//   reverts to the sentence plan 98 came from. CAUGHT, and **by BOTH halves where this note first
//   predicted the import-side one alone** -- with nothing asked, nothing can be documented either, so
//   one defect reads as two failures. That is noise rather than a hole and it is recorded instead of
//   smoothed, on plan 94 M6's and arm 11 M1's precedent: a wrong prediction about which half fires is
//   what a mutation bar is for. **This is the mutation that makes the arm two-directional**: the code
//   can fall behind the document as easily as the reverse, and this arm is the only thing in the repo
//   that would notice. ⚠️ **It also proved the extraction is immune to the module's own prose** --
//   `importedWatchState`'s JSDoc still named the predicate after the mutation, and the arm went red
//   anyway, because the name is read off the `import` statement and not off the file.
//
//   **M4 -- delete `export function isTickableOnAdd` from `addChoice.ts`** while leaving the import
//   and the document alone. CAUGHT by the export assertion, which was written for precisely this and
//   is the half a "just check both files mention it" arm would not have had.
describe('SPECS.md section 2 and the import name the same predicate', () => {
  /**
   * SPECS.md's "2. Initial import" section, delimited by shape -- its own heading to the next `### `
   * -- both of which are structure rather than the sentence under test. The same slice arm 11 takes
   * over a CLAUDE.md section, and for the same reason: a mention elsewhere in the file must not
   * satisfy an arm about where a rule lives.
   */
  function initialImportSection(): string {
    const start = specsMd.indexOf('\n### 2. Initial import') + 1;
    if (start < 1) return '';
    // From BELOW the heading line, so section 2's own `### ` is not read as its own terminator.
    const body = start + specsMd.slice(start).indexOf('\n');
    const below = specsMd.slice(body).indexOf('\n### ');
    return below < 0 ? specsMd.slice(start) : specsMd.slice(start, body + below + 1);
  }

  /**
   * Every value `importStatus.ts` pulls out of `addChoice` and then actually uses -- the predicates
   * the import ASKS, read off its own import statement. `import type` is excluded by the pattern:
   * a type is not a question the import asks at runtime.
   */
  function predicatesTheImportAsks(): string[] {
    const stmt = /^import \{([^}]*)\} from '\.\/addChoice';/m.exec(importStatusTs);
    if (!stmt) return [];
    return stmt[1]
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name.length > 0 && !name.startsWith('type '))
      // Used, not merely imported: the name has to appear again below the statement that brought it
      // in, or the import is dead and the rule is not being asked at all.
      .filter((name) => importStatusTs.slice(stmt.index + stmt[0].length).includes(name));
  }

  // Non-vacuity: all three corpora are the files they are supposed to be. The section figure is a
  // FLOOR and deliberately slack (prd/95 constraint 5) -- 4,478 characters on 2026-12-28, measured by
  // this arm's own slice, with the floor where it would no longer be the section at all.
  it('is reading section 2 and both modules, not three empty strings', () => {
    const section = initialImportSection();
    expect(section.length).toBeGreaterThan(2000);
    expect(section).toContain('### 2. Initial import');
    expect(section).toContain('Map MAL `list_status.status`');
    expect(importStatusTs).toContain('export function importedWatchState');
    expect(addChoiceTs).toContain('export function');
  });

  it('the import asks a predicate, and addChoice exports it', () => {
    const asked = predicatesTheImportAsks();
    // A floor: one or more, never a pin on today's single import.
    expect(asked.length).toBeGreaterThanOrEqual(1);
    // Named in the failure message, so a rename is repaired without a second reading.
    const notExported = asked.filter((name) => !addChoiceTs.includes(`export function ${name}(`));
    expect(notExported).toEqual([]);
  });

  it('section 2 names one of them', () => {
    const asked = predicatesTheImportAsks();
    const section = initialImportSection();
    const documented = asked.filter((name) => section.includes(name));
    // On failure this prints what the import asks, so the repair is "name one of these in section
    // 2" and the sentence to write is already in hand; on a pass it is the empty array either way.
    expect(documented.length === 0 ? asked : []).toEqual([]);
    expect(documented.length).toBeGreaterThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------------------------
// **Arm 13 -- which backend a document describes (prd/99 q5, as amended 2026-12-27).** Plan 99 found
// `GLOSSARY.md` asserting that a dropped column *"still exists unwritten"* -- **true of the deployed
// project and false of the repo**, so until q1 (a)'s rule existed neither reading was wrong and
// nothing could adjudicate between them. The rule plan 99 step 1 wrote settles the subject: a schema
// or behaviour claim in one of these documents is a claim about **the tree**, and a claim about what
// is deployed belongs in `CHECKS.md` with the date it was read.
//
// ⚠️ **q5 AS SIGNED OFF NAMED ONE ARM AND THE PLAN WROTE THREE RULES -- this is the second of the two
// that are held.** The other is in `__tests__/setupPointers.test.ts`, for the deploy-order rule q4
// put in `docs/setup.md`; the third, `build_plan.md`'s write-no-number clause, is **deliberately
// unheld** because an assertion over the *absence* of a number goes red on the next legitimate dated
// figure and is then "fixed" by editing the test. Its decline is recorded in `prd/99` q5, not here.
// The general form, which is the lesson: **count the rules a plan writes, not the rules its test
// question mentions.**
//
// **What it holds, and what no test here can.** Edge case 2 of that PRD bounds it hard: **nothing in
// this repo can see production.** The arm holds that the rule is *written*, in the paragraph that
// owns it, naming the destination and the date requirement -- never that a document obeys it. A
// document that states a deployed fact as though it were a repo fact is exactly what `GLOSSARY.md`
// did, and only a reader catches that.
//
// **The corpus is the "Four rules about this split" paragraph alone**, and that is the anchor doing
// the work (plan 95's sentinel, arm 11's shape): the rule is quoted in `build_plan.md`, in `prd/99`
// and in this comment, and a corpus of CLAUDE.md -- let alone of the tree -- would be satisfied by
// any of them. The paragraph opener is matched at column 0, so a quotation inside another paragraph
// is not a paragraph opener and cannot stand in for it.
//
// **FIVE MUTATIONS, ALL FIVE CAUGHT -- run 2026-12-28 against the live CLAUDE.md, restored from a
// scratchpad byte copy after each one (44,197 bytes and 0 CRLF verified back every time; this repo is
// `core.autocrlf=true` and a careless write-back would flip an LF document).**
//
//   **M1 -- delete the subject rule's clause from the paragraph**, leaving the other three rules.
//   CAUGHT. This is the defect the arm exists for: the rule is prose, nothing imports it, and
//   `CLAUDE.md` is under standing pressure to shrink -- plan 83 cut 28% and named a further cut as
//   available.
//
//   **M2 -- move the clause, verbatim, into the Conventions section.** CAUGHT by the paragraph
//   corpus, which is the whole reason the corpus is a paragraph. It would read correctly where it
//   landed and a reader of the four-documents table -- the reader it is for -- would not meet it.
//
//   **M3 -- delete `CHECKS.md` from the clause**, leaving "belongs elsewhere". CAUGHT. A rule that
//   says where a fact does NOT go and not where it DOES is the shape that sends a session looking for
//   a home and inventing one; `prd/99` q1 (a) is a routing rule, not a prohibition.
//
//   **M4 -- drop the "carrying the date it was read" tail.** CAUGHT. Without it the rule licenses an
//   undated claim about production in `CHECKS.md`, which is the same class plan 91 is about and would
//   re-open it in the one file the rule sends those facts to.
//
//   **M5 -- rename the paragraph opener** to "Rules about this split". CAUGHT by ALL THREE
//   assertions, where this note first predicted the non-vacuity one alone: an empty corpus satisfies
//   nothing, so one defect reads as three failures. **That is why the non-vacuity assertion names the
//   opener** -- it is the only one of the three whose message says "the paragraph moved" rather than
//   "the rule is gone", and it is the first to run. The over-count is recorded rather than smoothed,
//   on arm 11 M1's and arm 12 M3's precedent. **It is the mutation that proves the anchor is
//   load-bearing** rather than decoration, and the one a routine edit might actually make.
describe('CLAUDE.md says which backend a document describes, where the split rules live', () => {
  // Column-0 anchored: a quotation of the rule inside another paragraph, in another document or in
  // this comment is not a paragraph opener and cannot satisfy it.
  const SPLIT_RULES = /^\*\*Four rules about this split\.\*\*/gm;

  /**
   * The "Four rules about this split" paragraph -- opener to the next blank line, both of which are
   * structure rather than the sentence under test. Returns every occurrence, so a second copy is a
   * readable failure rather than a silent first-match win.
   */
  function splitRuleParagraphs(): string[] {
    const out: string[] = [];
    for (const m of claudeMd.matchAll(SPLIT_RULES)) {
      const at = m.index ?? 0;
      const below = claudeMd.indexOf('\n\n', at);
      out.push(below < 0 ? claudeMd.slice(at) : claudeMd.slice(at, below));
    }
    return out;
  }

  // Non-vacuity: the corpus is that paragraph and there is exactly one of it. The size figure is a
  // FLOOR and deliberately slack (prd/95 constraint 5) -- 1,616 characters on 2026-12-28, measured by
  // this arm's own slice, with the floor where it would no longer be the paragraph that holds four
  // rules. The opener is named in the assertion so M5 reads as "the paragraph moved".
  it('is reading the split-rules paragraph, and there is one of it', () => {
    const paragraphs = splitRuleParagraphs();
    expect(claudeMd).toContain('**Four rules about this split.**');
    expect(paragraphs).toHaveLength(1);
    expect(paragraphs[0].length).toBeGreaterThan(700);
    expect(paragraphs[0]).toContain('A fact belongs in exactly one of these files');
  });

  it('states which backend a document describes, and routes the other kind', () => {
    const [paragraph] = splitRuleParagraphs();
    // The subject rule: the repo is what a document here describes, the deployed project is not.
    expect(paragraph).toMatch(/\bREPO\b/);
    expect(paragraph).toMatch(/deployed/);
    // The destination, because a routing rule that names no home sends a session to invent one.
    expect(paragraph).toContain('`CHECKS.md`');
    // And the date, without which the rule licenses an undated production claim in that very file.
    expect(paragraph).toMatch(/date it was read/);
  });

  it('names the documents it governs, as a floor', () => {
    const [paragraph] = splitRuleParagraphs();
    // A FLOOR over the documents named on 2026-12-28, never a pin: naming a fifth is ordinary work
    // and must not go red here, and the failure message names whichever one left.
    const governed = ['`SPECS.md`', '`GLOSSARY.md`', '`DESIGN.md`', '`docs/layout.md`'];
    expect(governed.filter((doc) => !paragraph.includes(doc))).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------
// Arm 14.
// **A line number in a comment does the identifying by itself, and then the line moves.** Added by
// prd/100 q2 (a) (plan 100 step 4), and it is arm 3's sibling one layer down: arm 3 holds that a
// cited PATH is there, this holds that a cited LINE is not the only thing saying what is there.
//
// **The measurement that bought it, 2026-12-27, every hit opened by hand: 94 line-number citations
// in this tree and 52 of them resolved to a line that did not hold what the citing sentence said --
// 55%.** Nothing had ever reported one. **ZERO were past end of file**, which is the whole reason:
// the only mechanically detectable form does not occur, because a stale number lands on real code
// and reads exactly like a working citation. `src/domain/recomputeNotice.ts` cited
// `app/(tabs)/recommend.tsx`:411-414 for the spinner condition where :411 was a `sort()` return, and
// four of that file's five citations were wrong the same way.
//
// **What the arm asserts, and it is deliberately NOT the numbers.** prd/100 constraint 3 is binding
// here -- `bd5e609` decided against pinning line numbers in a test and 52-of-94 strengthens that
// reason rather than weakening it. So the assertion is about the **form**: a `file:line` citation in
// comment prose must sit in a sentence that also NAMES what it points at -- an identifier, a quoted
// phrase, a heading. **A number beside a name is legal and stays legal**: a reader who finds the
// name at another line learns the number drifted, where a bare number teaches nothing. That is
// CLAUDE.md's rule verbatim and the fourth assertion below holds that the rule is still written.
//
// ⚠️ **THE RULE IS TARGET-INDEPENDENT, AND THE SIGNED-OFF ONE WAS NOT.** q2 (a) as signed exempted
// append-only targets, on the premise that a migration is never edited after it runs. **Step 1
// falsified it: six of the 52 wrong citations HAVE an append-only target**, and this repo's
// migrations are not append-only in their comments -- `20260807000000_series_schema.sql` has five
// commits, one of them titled "three citations in migrations, fixed in place". Append-only protects
// a line from *drifting*; it never protected one from being wrong when it was written. **So this arm
// does not skip supabase/migrations, which is where it differs from arm 3** -- arm 3's hole is about
// a path that existed when the migration ran, a defect that genuinely expires, and this one is not.
//
// **The four exemptions q2 (a) enumerates, and which two are code** (prd/100 edge cases 3-6):
//
//   1. **Append-only targets -- RETIRED, and subsumed rather than dropped.** Edge case 3's case is
//      `20261211000000`'s header citing `20260807000002_mal_accounts.sql`:36 for the column grant
//      guardrail #2 turns on. It passes here with no exemption at all, because the same sentence
//      calls it "a column grant naming exactly three columns". **That is the demonstration that the
//      name test costs nothing the append-only exemption was protecting** -- and it licenses none of
//      the six.
//   2. **A vendor path at a pinned version** (edge case 4), sharing VENDOR_MARKER with arm 3 as the
//      q4 sign-off requires. `src/account/guestMode.ts` cites `GoTrueClient.ts`:804 for
//      `signInAnonymously`'s shape at auth-js 2.112.2; a pinned dependency cannot move under the
//      citation, and the version in the sentence is what proves it is pinned.
//   3. **A same-sentence historical citation** (edge case 6), which is the line-level twin of arm 3's
//      DELETION_MARKER and of CLAUDE.md's "say the thing is gone". `__tests__/themeContrast.test.ts`
//      quotes a finding that *prescribed* `theme.ts`:56, and `__tests__/kindDeclaration.test.ts` says
//      `domain.md` *used to cite* `EntryStatusInput`:30. **Renumbering either destroys a record**, so
//      the marker words are what exempt them.
//   4. **A line number asserted as OUTPUT, not cited in prose** (edge case 5, q4 (a)) --
//      `__tests__/pressFeedback.test.ts`'s `expect(silent).toEqual(['src/components/SquareCheckbox.tsx:41'])`.
//      **It is the one line number in this repo that cannot be wrong**: the test recomputes it from
//      the source every run, so when the Pressable moves the suite goes red and the number is
//      corrected by the failure. **It is out of this census by construction and not by a clause** --
//      the corpus is comment prose -- and it is named here anyway because q4 (a) requires the reason
//      to be written down, or the next session reads its survival as an oversight. ⚠️ **The converse
//      bit once:** step 2 broke the build repairing a citation inside a single-quoted string literal
//      in `__tests__/accountOwnedTables.test.ts`, so **a citation is not always in a comment** even
//      though every one this arm can see is.
//
// **Two things this arm cannot see, stated rather than assumed.** It cannot tell whether the name is
// the RIGHT name -- prd/100 criterion 1 puts that on a person reading the cited line, which is what
// caught two false verdicts in step 1 and a false sentence of step 3's own. And it reads comment
// prose only: a citation in a string literal, in JSX text or in a markdown link (CHECKS.md carries
// eight of those, and two were wrong) is outside it.
//
// **SIX OFFENDERS ON ITS FIRST RUN, ALL SIX REPAIRED IN THE SAME COMMIT, AND NONE OF THEM WAS AMONG
// THE 52.** Step 1's sweep scored whether a number RESOLVED; this one scores the form, so it reads a
// different population -- six sentences whose numbers were all CORRECT and in which the number was
// still the only thing identifying anything. `app/onboarding/login.tsx` cited `privacy.tsx`:321-322
// for a three-part style split (now the `screen` and `container` pair, which is the remedy the
// register had already written twice by hand -- "cite the style keys, not these lines"),
// `supabase/functions/_shared/discoverRequest.ts` cited `seasonTiming.ts`:14 for the season union
// (now `YearSeason`'s `season`), `app/onboarding/account.tsx` cited `app-screens.md`:835 for a rule
// it then stated in full, and three test files cited each other's helpers by line (now `read()`,
// `codeLines` and the `stripped` rule). **Each was repaired by opening the cited line and naming what
// is there, never by renumbering** (prd/100 constraint 2). **That the arm earned six repairs on the
// day it was written is the argument for it**: the rule had been in CLAUDE.md for hours and the tree
// already broke it in six places nobody had looked at.
//
// **FIVE MUTATIONS, ALL FIVE CAUGHT -- run 2026-12-28, each file restored from a scratchpad byte copy
// and verified back (`core.autocrlf=true` here, and `app/onboarding/login.tsx` is one of the CRLF
// files at 182 CRLF in 11,193 bytes, so a careless write-back flips its line endings).**
//
//   **M1 -- strip the names out of a legal citation**, turning `20261211000000_sweep_rotation.sql`'s
//   "withheld by a *column* grant naming exactly three columns (`20260807000002_mal_accounts.sql`:36)
//   ... a table-level `grant select on public.mal_accounts`" into the path and number alone. CAUGHT,
//   and the failure named the file and the number. **This is the defect itself** and it is what the
//   six repaired sites looked like.
//
//   **M2 -- re-point a repaired citation back to a bare number**, `privacy.tsx`'s `screen`/`container`
//   pair back to `:321-322`. CAUGHT. The regression shape: the repair is a few words long and an
//   editor tightening a comment undoes it without noticing. ⚠️ **It is also what found a defect in the
//   failure MESSAGE** -- the charset has to allow `(` for `app/(tabs)/`, so a citation inside brackets
//   reported as `(privacy.tsx:321-322`. Stripped at the capture, because that string is the repair
//   instruction a session acts on.
//
//   **M3 -- delete the rule's clause from CLAUDE.md's citation bullet**, leaving the arm in place.
//   CAUGHT by the fourth assertion, which exists for exactly this: CLAUDE.md is under standing
//   pressure to shrink (plan 83 cut 28% and named a further cut as available) and a rule nothing
//   imports is the first thing to go. The census assertions stayed green, which is the point -- the
//   tree can comply with a rule nobody can read any more.
//
//   **M4 -- move the clause, verbatim and whole, into the "Four rules about this split" paragraph.**
//   CAUGHT by the bullet corpus, which is why the corpus is one bullet. ⚠️ **Arm 13, whose corpus IS
//   that paragraph, stayed green with the rule parked inside it** -- so the two arms do not cover for
//   each other and a rule landing in the wrong paragraph is caught in exactly one place.
//
//   **M5 -- break the instrument** by giving LINE_CITATION arm 3's `(?:src|app|supabase|__tests__)/`
//   prefix. CAUGHT TWICE, where this note first predicted the floor alone: the census fell from 29 to
//   **8** and the fixture assertion went red with it. **Two thirds of this population cite a bare
//   filename** (`20260807000002_mal_accounts.sql`:36, `theme.ts`:56, `EntryRow.tsx`:13-19), so a
//   prefix-matching regex passes over most of it while reporting a green arm -- which is how step 1's
//   first finder under-counted 94 citations as 67. The over-count is recorded rather than smoothed,
//   on arm 11 M1's, arm 12 M3's and arm 13 M5's precedent.
describe('a line number in a comment never identifies the thing on its own', () => {
  // A `file:line` citation in prose: any filename with a real extension, optionally closed by a
  // backtick before the colon, then one line or a span. **No path prefix is required** -- unlike arm
  // 3's PATH_CITATION, because most of this census names a bare file, and `.md` is included because
  // a document citation drifts exactly as a source one does.
  const LINE_CITATION = /(?<![A-Za-z0-9@_-])([A-Za-z0-9_\-./()[\]]*[A-Za-z0-9_)\]]\.(?:tsx?|sql|md))`?:(\d+(?:-\d+)?)/g;

  // Exemption 3: the sentence marks its own citation historical. DELETION_MARKER is arm 3's, shared
  // deliberately -- "the old, now-deleted X:12" is one rule, not two -- and these are the words the
  // line-level cases actually use.
  const HISTORICAL_MARKER = /\b(used to cite|prescribed|said until|measured (?:them )?on|as of|was at|were at)\b/i;

  interface NumberedCitation {
    file: string;
    cited: string;
    sentence: string;
  }

  /**
   * Does this sentence name what the citation points at? A backticked span that is not the cited
   * path itself, a quoted phrase, or a section mark -- the three forms CLAUDE.md's rule lists.
   *
   * It cannot tell a right name from a wrong one; that is criterion 1's person. What it tells is
   * whether a reader has anything but the number to go on, which is the whole of the rule.
   *
   * ⚠️ **The name has to be MARKED, and that makes the arm stricter than the rule in one
   * direction.** A sentence that names its target in plain prose -- "a column grant naming exactly
   * three columns" with no backticks anywhere -- satisfies a reader and not this predicate, because
   * nothing distinguishes a prose name from the rest of a sentence. **Found by the fixtures below
   * rather than reasoned out**: the first draft of the legal list wrote exactly that sentence and the
   * arm fired on it. No live site is affected (this repo backticks its identifiers) and the remedy
   * when one is, is a pair of backticks rather than an exemption -- but a session meeting a red here
   * on a citation it believes legal should read this paragraph before widening anything.
   */
  function namesTheThing(sentence: string, path: string): boolean {
    for (const [, inner] of sentence.matchAll(/`([^`]+)`/g)) {
      if (inner === path) continue;
      if (inner.startsWith(`${path}:`)) continue;
      return true;
    }
    return /["\u201c\u201d]/.test(sentence) || /§|###/.test(sentence);
  }

  /**
   * Every `file:line` citation in comment prose, over the same tree arm 3 reads -- migrations
   * INCLUDED (see the banner: the append-only premise was falsified), and this file excluded, which
   * is the same self-exemption arms 2 and 3 take because it has to spell out the form it forbids.
   */
  function numberedCitations(): NumberedCitation[] {
    const out: NumberedCitation[] = [];
    for (const [file, body] of citableSourceFiles()) {
      if (file.endsWith('specsPointers.test.ts')) continue;
      for (const sentence of commentSentences(body, /\.sql$/.test(file))) {
        for (const [, path, line] of sentence.matchAll(LINE_CITATION)) {
          // A leading `(` or `[` is punctuation the charset has to allow mid-path for `app/(tabs)/`,
          // and it rides into the capture when the citation sits in brackets. Stripped here because
          // this string IS the repair instruction in the failure message.
          out.push({ file, cited: `${path.replace(/^[([]+/, '')}:${line}`, sentence });
        }
      }
    }
    return out;
  }

  /** The citation bullet in CLAUDE.md's Conventions, opener to the blank line below it. */
  function citationBullets(): string[] {
    const out: string[] = [];
    for (const m of claudeMd.matchAll(/^- \*\*Cite a file that exists, or say the thing is gone\*\*/gm)) {
      const at = m.index ?? 0;
      const below = claudeMd.indexOf('\n\n', at);
      out.push(below < 0 ? claudeMd.slice(at) : claudeMd.slice(at, below));
    }
    return out;
  }

  // Non-vacuity. **29 citations on 2026-12-28**, measured by this arm's own extraction after step 4's
  // six repairs -- a FLOOR and deliberately slack (prd/95 constraint 5), since citations come and go
  // with ordinary work. The floor sits where a prefix-requiring or backtick-requiring regex would
  // fall through it, which is the failure this assertion is for: every assertion below passes
  // vacuously on an empty census.
  it('finds the census, not a fraction of it', () => {
    const cited = numberedCitations();
    expect(cited.length).toBeGreaterThan(18);
    // Bare filenames are the majority and a prefix-matching regex would miss them, so the shape is
    // named rather than left to the total.
    expect(cited.filter((c) => !/^(src|app|supabase|__tests__)\//.test(c.cited)).length).toBeGreaterThan(8);
    // And migrations are in, which is this arm's one deliberate difference from arm 3.
    expect(cited.some((c) => c.file.startsWith('supabase/migrations/'))).toBe(true);
  });

  // Non-vacuity, part two: the predicate fires on the form and not on the exemptions. Pinned to
  // FIXTURES rather than to live sites (arm 5's and arm 10's shape) -- a live site gets repaired and
  // the test then proves nothing, which is how a "does not fire" assertion rots.
  it('fires on a bare number and not on one that rides beside a name', () => {
    const fires = (sentence: string): boolean => {
      const hits = [...sentence.matchAll(LINE_CITATION)];
      if (hits.length === 0) return false;
      return hits.some(([, path]) => !namesTheThing(sentence, path));
    };
    const banned = [
      'Reading migration SQL from disk is an existing idiom -- markAllWatched.test.ts:285-288 does it.',
      'The same four `src/domain/seasonTiming.ts`:14 types.',
      'See privacy.tsx:321-322 for the split.',
    ];
    const legal = [
      // A number beside a name, which the rule keeps legal in terms -- edge case 3's own case, quoted
      // from `20261211000000_sweep_rotation.sql` with its backticks intact, because the backticks are
      // what the predicate can see (see namesTheThing's note).
      'Those tokens are withheld by a *column* grant naming exactly three columns' +
        ' (`20260807000002_mal_accounts.sql`:36), and a table-level `grant select on' +
        ' public.mal_accounts` here would hand both token columns to every signed-in user.',
      // Exemption 2, by version; exemption 3, by marker word.
      '`signInAnonymously` is unconditional (auth-js 2.112.2, `GoTrueClient.ts`:804).',
      'domain.md used to cite `EntryStatusInput`:30, where the interface is at :29.',
      // And a path with no number is arm 3's business, never this one's.
      'The direct-Postgres-cutover replacement for src/sync/pull.ts.',
    ];
    expect(banned.filter((s) => !fires(s))).toEqual([]);
    expect(legal.filter(fires)).toEqual([]);
  });

  // Exemption 4, held as a property of the CORPUS rather than as a clause, which is the honest shape:
  // `__tests__/pressFeedback.test.ts` carries `src/components/SquareCheckbox.tsx:41` as an asserted
  // value and must never enter this census. **Both halves are asserted**, so it cannot pass by the
  // string having quietly left the file -- that is the difference between a structural exclusion and
  // a vacuous one, and it goes red the day somebody widens the corpus past comment prose.
  it('a line number asserted as output is outside the census, not exempted inside it', () => {
    const asserted = readFileSync(join(repoRoot, '__tests__/pressFeedback.test.ts'), 'utf8');
    expect(asserted).toContain('src/components/SquareCheckbox.tsx:41');
    expect(numberedCitations().filter((c) => c.file.endsWith('pressFeedback.test.ts'))).toEqual([]);
  });

  it('no comment lets a bare line number do the identifying', () => {
    const offenders = numberedCitations()
      .filter(({ sentence }) => !VENDOR_MARKER.test(sentence))
      .filter(({ sentence }) => !DELETION_MARKER.test(sentence) && !HISTORICAL_MARKER.test(sentence))
      .filter(({ sentence, cited }) => !namesTheThing(sentence, cited.replace(/:[\d-]+$/, '')))
      // Named in the failure message with the number, so the repair starts by opening that line --
      // which is constraint 2's method and the only one that does not re-arm the defect.
      .map(({ file, cited }) => `${file} -> ${cited}`);
    expect(offenders).toEqual([]);
  });

  // The rule the arm enforces is still written, and still in the bullet that owns the citation
  // family. Column-0 anchored on the bullet opener, so a quotation of the rule in this comment, in
  // build_plan.md or in prd/100 cannot stand in for it (plan 95's sentinel).
  it('CLAUDE.md still states the rule, in the bullet that owns citations', () => {
    const bullets = citationBullets();
    expect(bullets).toHaveLength(1);
    const [bullet] = bullets;
    // A FLOOR on the bullet, measured by this arm's own slice on 2026-12-28.
    expect(bullet.length).toBeGreaterThan(1500);
    // The rule, and all three of the forms a citation may name its target by.
    expect(bullet).toMatch(/a citation names what it points at/i);
    expect(bullet).toContain('an identifier, a quoted phrase, a heading');
    // The half a shortening edit drops first: that a number beside a name stays legal. Without it
    // the rule reads as a flat ban and costs edge case 3 its precision.
    expect(bullet).toMatch(/A number still earns its place/);
    // And that it is target-independent, which is the clause step 1 had to buy twice.
    expect(bullet).toMatch(/target-independent/);
  });
});
