// Reads CLAUDE.md and docs/research/, the same way __tests__/agentPointers.test.ts reads CLAUDE.md
// and docs/agents/, and for the same reason: the claim is about the files as a set, and nothing in
// the app imports any of them, so no other test would ever notice them going wrong.
//
// What it guards. Plan 25 step 3 (2026-11-08) gave settled vendor facts a home -- one cited
// Markdown file per reading under docs/research/, written with the `research` skill, so a
// compliance question already answered is cited rather than re-derived or trusted in paraphrase.
// Four things about that arrangement rot silently:
//
//   1. **The files reach nothing without CLAUDE.md's `## Vendor facts` block.** Nothing loads
//      docs/research/*.md on its own -- the identical failure mode plan 2 found in its own second
//      half, where two pointer documents were nearly written with no section pointing at them.
//      Delete the block and the readings keep existing while no session opens them.
//   2. **The index has to list every file, and a missing line has no symptom.** The convention is
//      "add a line in the same sitting you add a file"; a file absent from the table is reachable
//      only by someone who already knows it is there, which is precisely the person who did not
//      need it. This is the assertion worth having: it is the one an honest mistake trips.
//   3. **A reading is a dated fact.** Groq retiring a model id taught this repo that a vendor fact
//      with no date is a liability (build_plan.md's "What is still owed"). A file whose header
//      loses its source URL or its read-date cannot be re-checked, only believed.
//   4. **Guardrail #3's carve-out is what makes the MAL reading legitimate.** The guardrail forbids
//      fetching myanimelist.net HTML for data; the agreement is such a page. Reverting that
//      wording to its old absolute form -- an easy "tidy-up" -- would retroactively forbid the
//      provenance of the file the repo now cites for compliance. Both halves are pinned: the bar
//      on data scraping stays, and the carve-out that is not a loophole in it stays too.
/// <reference types="node" />
import { existsSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const claudeMd = read('CLAUDE.md');
const researchDir = join(repoRoot, 'docs/research');

/** The `## Vendor facts` section of CLAUDE.md, which is what makes docs/research/ reachable. */
function vendorFactsBlock(): string {
  const start = claudeMd.indexOf('\n## Vendor facts');
  expect(start).toBeGreaterThan(-1);
  const rest = claudeMd.slice(start + 1);
  const end = rest.indexOf('\n## ');
  return end === -1 ? rest : rest.slice(0, end);
}

/** Every reading in docs/research/, which is every .md there except the index itself. */
function readingFiles(): string[] {
  return readdirSync(researchDir)
    .filter((f) => f.endsWith('.md') && f !== 'README.md')
    .sort();
}

describe("CLAUDE.md's Vendor facts block", () => {
  it('names the directory and its index, and both exist', () => {
    const block = vendorFactsBlock();
    expect(block).toContain('docs/research/');
    expect(block).toContain('docs/research/README.md');
    expect(existsSync(researchDir)).toBe(true);
    expect(existsSync(join(researchDir, 'README.md'))).toBe(true);
  });

  it('states the rule that makes the directory worth having', () => {
    // Without this, the files are a second place to look rather than the place the answer is.
    const block = vendorFactsBlock();
    expect(block).toContain('cited, not');
    expect(block).toContain('re-fetched');
  });

  it('says what writes a reading, so the next one is written the same way', () => {
    expect(vendorFactsBlock()).toContain('`research` skill');
  });
});

describe('the docs/research index stays complete', () => {
  it('has at least the MAL agreement reading, which is the one plan 25 step 3 called load-bearing', () => {
    expect(readingFiles()).toContain('mal-api-agreement.md');
  });

  it("lists every reading file -- a file the index omits is one nobody finds", () => {
    const index = read('docs/research/README.md');
    for (const file of readingFiles()) {
      expect(index).toContain(`(${file})`);
    }
  });

  it('links nothing that does not exist', () => {
    const index = read('docs/research/README.md');
    const linked = [...index.matchAll(/\]\((?!https?:)([^)#]+\.md)\)/g)].map((m) => m[1]);
    expect(linked.length).toBeGreaterThan(0);
    for (const rel of linked) {
      expect(existsSync(join(researchDir, rel))).toBe(true);
    }
  });
});

describe('every reading is a dated fact', () => {
  it.each(readingFiles())('%s carries its source URL and the date it was read', (file) => {
    const body = read(`docs/research/${file}`);
    // The source, so the claim can be re-checked rather than believed...
    expect(body).toMatch(/https?:\/\/\S+/);
    // ...and an ISO date, so a stale reading is visible as one. The convention is the README's;
    // the value is deliberately not asserted, because a re-read is supposed to change it.
    expect(body).toMatch(/20\d\d-\d\d-\d\d/);
  });
});

describe("guardrail #3's shape, which is what authorizes a licence reading at all", () => {
  it('still forbids scraping myanimelist.net for data', () => {
    expect(claudeMd).toContain('**API only — never scrape.**');
    expect(claudeMd).toContain('Never fetch or parse `myanimelist.net` HTML pages for data');
  });

  it('carves out MAL\'s own text about the API, and only that', () => {
    expect(claudeMd).toContain('The one carve-out is MAL\'s own text *about* the API');
    // The carve-out is not a loophole: terms may be read, and nothing read that way is parsed in.
    expect(claudeMd).toContain('never parsed into the app');
  });

  it('points the carve-out at the home the reading actually lands in', () => {
    // If docs/research/ were ever dropped, this line would be the dangling half of the guardrail.
    const guardrail = claudeMd.slice(claudeMd.indexOf('**API only — never scrape.**'));
    expect(guardrail.slice(0, 2000)).toContain('docs/research/');
  });
});
