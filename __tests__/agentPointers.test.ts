// Reads CLAUDE.md and docs/agents/, the same way __tests__/specsPointers.test.ts reads CLAUDE.md
// and SPECS.md, and for the same reason: the claim is about the files as a set.
//
// What it guards. Plan 2's second half (2026-11-08) wrote the two pointer files the installed
// mattpocock-skills set expects -- docs/agents/domain.md and docs/agents/issue-tracker.md, in the
// shape setup-matt-pocock-skills' own template specifies, by hand because that skill is not
// installed. Three things about that arrangement rot silently:
//
//   1. **The pointers reach nothing without CLAUDE.md's `## Agent skills` block.** Nothing loads
//      docs/agents/*.md on its own. Delete the block, or rename a file it names, and the two
//      documents keep existing while no session ever opens them -- a failure with no symptom.
//   2. **Both files assert that `docs/adr/` does not exist and should not be created.** The moment
//      someone (or some skill, lazily, mid-session) creates it, both files are false, and the four
//      real homes for a decision -- the PRD, the commit message, DESIGN.md, build_plan.md's
//      standing lessons -- quietly acquire a fifth that nobody reads.
//   3. **The read order is the content.** GLOSSARY.md -> SPECS.md -> CLAUDE.md is vocabulary, then
//      behaviour, then practice; the original plan named CLAUDE.md alone, written before
//      GLOSSARY.md existed and before the split moved the data model out of it. A file that stops
//      naming all three in order has lost the one correction that made it worth writing.
/// <reference types="node" />
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const claudeMd = read('CLAUDE.md');
const domainDoc = read('docs/agents/domain.md');
const trackerDoc = read('docs/agents/issue-tracker.md');

/** The `## Agent skills` section of CLAUDE.md, which is what makes docs/agents/ reachable. */
function agentSkillsBlock(): string {
  const start = claudeMd.indexOf('\n## Agent skills');
  expect(start).toBeGreaterThan(-1);
  const rest = claudeMd.slice(start + 1);
  const end = rest.indexOf('\n## ');
  return end === -1 ? rest : rest.slice(0, end);
}

describe("CLAUDE.md's Agent skills block", () => {
  it('names both pointer files, and both exist', () => {
    const block = agentSkillsBlock();
    for (const rel of ['docs/agents/issue-tracker.md', 'docs/agents/domain.md']) {
      expect(block).toContain(rel);
      expect(existsSync(join(repoRoot, rel))).toBe(true);
    }
  });

  it('carries the two sub-blocks the template specifies, and not the third', () => {
    const block = agentSkillsBlock();
    expect(block).toContain('### Issue tracker');
    expect(block).toContain('### Domain docs');
    // `### Triage labels` is omitted on purpose: the `triage` skill is not installed, and the
    // template says the sub-block and triage-labels.md are both written only when it is.
    expect(block).not.toContain('### Triage labels');
    expect(existsSync(join(repoRoot, 'docs/agents/triage-labels.md'))).toBe(false);
  });
});

describe('the docs/agents pointers stay true', () => {
  it('no docs/adr/ exists, which is what both files tell a skill', () => {
    // Both documents state this as a standing instruction, not an observation. If the directory
    // ever appears, they are the things that have to change -- not this assertion.
    expect(existsSync(join(repoRoot, 'docs/adr'))).toBe(false);
    expect(domainDoc).toContain('There is no `docs/adr/`, and none should be created');
    expect(claudeMd).toContain('There is no `docs/adr/` and none should be created');
  });

  it('domain.md names the three domain docs in reading order', () => {
    const order = ['GLOSSARY.md', 'SPECS.md', 'CLAUDE.md'].map((f) => domainDoc.indexOf(`**\`${f}\`**`));
    // Each is actually present as a numbered heading...
    for (const at of order) expect(at).toBeGreaterThan(-1);
    // ...and in this order, which is the correction the original plan wording lacked.
    expect(order[0]).toBeLessThan(order[1]);
    expect(order[1]).toBeLessThan(order[2]);
  });

  it('the files it names all exist', () => {
    for (const f of ['GLOSSARY.md', 'SPECS.md', 'CLAUDE.md', 'DESIGN.md', 'build_plan.md']) {
      expect(existsSync(join(repoRoot, f))).toBe(true);
    }
  });

  it('issue-tracker.md points at the real work list and forbids the two it replaces', () => {
    expect(trackerDoc).toContain('`build_plan.md`');
    expect(trackerDoc).toContain('`prd/N-name.md`');
    expect(trackerDoc).toContain('Do not create GitHub issues');
    expect(trackerDoc).toContain('Do not create `.scratch/`');
    expect(existsSync(join(repoRoot, '.scratch'))).toBe(false);
  });
});
