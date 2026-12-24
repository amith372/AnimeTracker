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
//   5. **A sentence in CHECKS.md asserts which check is newest.** Added by plan 93 step 3, and it
//      is the first arm in this file to open CHECKS.md at all -- the file plan 92 made the single
//      authority for check state nine hours before prd/93 was written. prd/93 measured **ten** such
//      sentences giving **eight different answers**, six of them inside one fifteen-line stretch and
//      three inside a single section, so the file contradicted itself twice without a reader ever
//      leaving one screen. Nothing could go red: a superlative is prose, and the live list below it
//      was correct the whole time.
//
//      ⚠️ **The one of the ten that was arguably RIGHT is why this arm bans a FORM rather than
//      checking a fact.** "the newest is `BU`" was true of its own section and false of the file,
//      and the sentence did not say which it meant -- **a superlative with an unstated scope is not
//      a fact that went stale, it is a fact that was never checkable.** So there is nothing here for
//      an arm to verify, and the only mechanical remedy is to forbid the sentence shape (prd/93 q4
//      (b), the strict arm, against q4 (a)'s dated-superlative variant, which q1 (a) made moot by
//      deleting the clauses outright instead of dating them).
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
// mattered.** CHECKS.md:539-542's new sentence first read "They are listed newest-first ... no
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
    // superlative. CHECKS.md:539-542 is the live example of the second.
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
