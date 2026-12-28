// Reads GLOSSARY.md, docs/agents/domain.md and the two code sites they name, the same way
// __tests__/agentPointers.test.ts reads CLAUDE.md and docs/agents/ -- the claim is about the files
// as a set, so no one of them can be the subject on its own.
//
// What it guards. Plan 53 (prd/39, signed off 2026-11-18) answered q1 "declare, not rename": `kind`
// names two unrelated things in this codebase and always will, because the only renameable side has
// no better name available (`type` is taken by `series.type`, `state` by `watch_state`). The whole
// deliverable is therefore a declaration in two files, and a declaration is exactly the kind of
// thing that rots without a symptom:
//
//   1. **One file can lose the declaration while the other keeps it.** The glossary header and
//      domain.md's pair list are written for different readers (a person looking a word up, a skill
//      about to name a concept), so an edit to either rarely visits the other. A reader who gets
//      only one of them is back to the documented error prd/39 was written for:
//      progressMeter.ts:157 and malPush.ts:25 read `status.kind` and neither imports `EntryKind`.
//   2. **domain.md states its own count in prose** ("Three pairs ..."), so adding or dropping a
//      bullet makes the sentence above the list false. That is the count assertion below.
//   3. **The declaration describes code, and the code could stop being that shape.** If the status
//      union's discriminant were ever renamed, or `series_entries.kind` dropped, both declarations
//      would be describing a collision that no longer exists -- and the honest edit then is to
//      delete them, which is what a failure here should prompt.
//
// Why no line numbers are asserted. domain.md cites `seriesStatus.ts`:15 for `{ kind: 'PLAN' }`,
// which is right, and used to cite `EntryStatusInput`:30, where the interface is at :29. Pinning
// either would buy a test that fails on unrelated edits and says nothing about the declaration, so
// the anchors below are matched by content instead. (The off-by-one is FIXED, 2026-12-28, by plan
// 100 step 5 under prd/100 q5 (a) -- and not by renumbering to :29 but by dropping the number,
// since `EntryStatusInput` already names the thing it pointed at. That is plan 100 q1 (a)'s rule,
// which this test's own anchors were an early instance of: a citation names what it points at, and
// a line number may ride along but is never the identification. It is in CLAUDE.md's "Cite a file
// that exists" bullet. The surviving :15 keeps its number because the same sentence quotes what is
// there.)
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const glossary = read('GLOSSARY.md');
const domainDoc = read('docs/agents/domain.md');

/**
 * GLOSSARY.md's header note -- everything above `## Language`. The two-meaning words are declared
 * here rather than as headwords, which is the shape prd/39 q1 chose, so the header is the right
 * slice to assert over: a declaration moved down into the term list would be a different decision.
 */
function glossaryHeader(): string {
  const end = glossary.indexOf('\n## Language');
  expect(end).toBeGreaterThan(-1);
  return glossary.slice(0, end);
}

/**
 * domain.md's pair list: the top-level bullets under `## Use the glossary's vocabulary`, stopping
 * at the measurement-trap paragraph that follows them. Returned as one string per bullet so the
 * count is assertable against the prose count in the sentence that introduces them.
 */
function pairBullets(): string[] {
  const start = domainDoc.indexOf("## Use the glossary's vocabulary");
  expect(start).toBeGreaterThan(-1);
  const end = domainDoc.indexOf('\n**And one measurement trap', start);
  expect(end).toBeGreaterThan(start);
  const section = domainDoc.slice(start, end);
  // Split on bullets that begin a line; continuation lines are indented, so they stay attached.
  return section
    .split(/\n- /)
    .slice(1)
    .map((bullet) => bullet.trim());
}

describe('the `kind` collision is declared in both files', () => {
  it("GLOSSARY.md's header declares it, and says it is not the *Watched* case", () => {
    const header = glossaryHeader();
    expect(header).toContain('one word names two unrelated things in code: **kind**');
    // The distinction prd/39 q2 required in so many words: two concepts sharing a field name, not
    // one concept in two scopes the way *Watched* is. Losing it collapses the two declarations.
    expect(header).toContain('This is not the *Watched* case');
    expect(header).toContain('series_entries.kind');
    expect(header).toContain('src/domain/seriesStatus.ts');
  });

  it("domain.md's pair list carries it, with the same distinction", () => {
    const kindBullet = pairBullets().filter((bullet) => bullet.startsWith('**`kind`'));
    expect(kindBullet).toHaveLength(1);
    expect(kindBullet[0]).toContain('two unrelated things in code');
    expect(kindBullet[0]).toContain('this is not one concept in two scopes');
    expect(kindBullet[0]).toContain('series_entries.kind');
    expect(kindBullet[0]).toContain('src/domain/seriesStatus.ts');
  });

  it("domain.md's prose count matches the number of pairs it lists", () => {
    // The sentence introducing the list states the count in words, so a bullet added or removed
    // without touching it leaves the file contradicting itself.
    expect(domainDoc).toContain('Three pairs');
    expect(pairBullets()).toHaveLength(3);
  });

  it('both files name the same two sides of the collision', () => {
    // Cross-file agreement, which is the thing neither file can assert about itself: a reader who
    // arrives via either route is told the same two code sites.
    const kindBullet = pairBullets().find((bullet) => bullet.startsWith('**`kind`')) ?? '';
    for (const side of ['series_entries.kind', 'src/domain/seriesStatus.ts', 'TV_SEASON']) {
      expect(glossaryHeader()).toContain(side);
      expect(kindBullet).toContain(side);
    }
  });
});

describe('the code the declaration describes still has that shape', () => {
  it("the entry's kind is a stored, check-constrained column", () => {
    const schema = read('supabase/migrations/20260807000000_series_schema.sql');
    expect(schema).toContain("kind text not null check (kind in ('TV_SEASON', 'MOVIE'))");
  });

  it("the status' kind is the union discriminant, and is not stored anywhere", () => {
    const seriesStatus = read('src/domain/seriesStatus.ts');
    expect(seriesStatus).toContain("| { kind: 'PLAN' }");
    // The same module's other `kind`, sixteen lines down -- the sharpest form of the collision, and
    // the reason the declaration exists at all.
    expect(seriesStatus).toMatch(/interface EntryStatusInput \{\s*\n\s*kind: EntryKind;/);
    // "never stored anywhere: no `status` column exists, only `manual_status`" -- both files say so,
    // so a migration adding one would make both of them wrong.
    const migrations = read('supabase/migrations/20260807000000_series_schema.sql');
    expect(migrations).toContain('manual_status text not null check');
    expect(migrations).not.toMatch(/^\s*status\s+text/m);
  });
});
