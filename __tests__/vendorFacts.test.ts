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
import { GROUPABLE_MEDIA_TYPES } from '@/domain/seriesGrouping';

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

  it('separates the rate-limit discipline we chose from the one the agreement imposes', () => {
    // The agreement has no numeric rate limit and no caching requirement. Citing it for our own
    // 30-day TTL would be citing a number that is not there -- which is how a self-imposed rule
    // becomes an imagined obligation, and then an excuse ("the licence says 30 days, so 30 is fine").
    expect(claudeMd).toContain('Which half of this is mandated, and which is ours');
    expect(claudeMd).toContain('**Self-imposed, as how we discharge §6:**');
  });
});

describe('guardrail #6, the one that records a tension rather than a rule', () => {
  /** Guardrail #6's text, which runs to the end of the numbered list. */
  function sixth(): string {
    const start = claudeMd.indexOf('6. **§3(c)');
    expect(start).toBeGreaterThan(-1);
    const rest = claudeMd.slice(start);
    const end = rest.indexOf('\n**Also:**');
    return end === -1 ? rest : rest.slice(0, end);
  }

  it('names the clause and the reading that was chosen', () => {
    const g = sixth();
    expect(g).toContain('§3(c)');
    expect(g).toContain('the broad reading');
    // The narrow reading has to be visible as *rejected*, not absent -- otherwise a future session
    // re-derives it as though it were a fresh idea and quietly reverses the decision.
    expect(g).toContain('was **not** taken');
  });

  it('does not read as permission, which is the whole risk of writing it down', () => {
    const g = sixth();
    // The failure mode this guards: "CLAUDE.md mentions 3(c), so 3(c) is handled."
    expect(g).toContain('do not reason as though this clause were disposed of');
    expect(g).toContain('None of that is a defence that the clause does not apply');
  });

  it('keeps the inventory honest in both directions', () => {
    const g = sixth();
    // In scope...
    expect(g).toContain('auth.users.user_metadata');
    expect(g).toContain('the one-time import seed');
    // ...and out, so nobody spends a sitting "fixing" api_cache or the user's own marks.
    expect(g).toContain('api_cache');
    expect(g).toContain('not obtained through the API');
    // The standing prohibition that came with it.
    expect(g).toContain('No episode-level progress is stored anywhere');
  });

  it('points at the PRD that holds the options and the rejected one', () => {
    expect(sixth()).toContain('prd/15-server-side-storage.md');
  });
});

describe('the guardrail numbers source files cite by number', () => {
  // app/s/[slug].tsx, app/series/[id].tsx, app/series/preview.tsx and app/_layout.tsx all cite
  // "guardrail #3/#4/#5" in comments, as do several docs. Inserting a guardrail rather than
  // appending one would silently re-point every one of those citations at the wrong rule -- a
  // failure with no symptom, since a comment cannot be typechecked. Guardrail #6 was appended for
  // exactly this reason. These assertions are the thing that keeps that true.
  it.each([
    [1, 'Never commit the MAL Client ID.'],
    [2, 'Tokens are secret and encrypted.'],
    [3, 'API only — never scrape.'],
    [4, "Attribute, don't imitate."],
    [5, 'Fail gracefully.'],
  ])('#%i is still "%s"', (n, title) => {
    expect(claudeMd).toContain(`${n}. **${title}**`);
  });

  it('has exactly six numbered guardrails, so a seventh is a deliberate act', () => {
    const section = claudeMd.slice(
      claudeMd.indexOf('## ⚠️ Non-negotiable guardrails'),
      claudeMd.indexOf('\n**Also:**'),
    );
    expect(section.match(/^\d+\. \*\*/gm)).toHaveLength(6);
  });
});

describe('the non-commercial stance says whose rule it is', () => {
  it('is stated as this project\'s choice, not as the licence\'s test', () => {
    // §1(i) expressly permits non-quota donations and some non-disruptive pay-per-click advertising
    // inside a Non-Commercial Application. The old wording ("adding any of these reclassifies it as
    // commercial") was wrong about two of its four items, and a guardrail that is wrong about what
    // the agreement says is worse than one that is merely strict.
    expect(claudeMd).toContain('stricter than the licence');
    expect(claudeMd).toContain('without any quotas');
    expect(claudeMd).not.toContain('Adding any of these reclassifies it as commercial');
  });
});

// Plan 31 step 3. docs/research/mal-4b-notice.md is the one file in this repo written to be pasted
// into a licensor's support form, which makes it the one file where a leaked secret leaves the
// machine on purpose and a wrong sentence is a representation to MAL rather than a stale comment.
// These assertions cover what the step's check cannot: a human reading it "as MAL would" will catch
// a bad argument and miss a 32-character hex string.
describe('the §4(b) notice carries no secret and no claim we have to retract', () => {
  const notice = read('docs/research/mal-4b-notice.md');

  it('contains no credential, only placeholders', () => {
    // A MAL Client ID is 32 hex characters (guardrail #1). Nothing of that shape belongs in a file
    // whose whole purpose is to be copied somewhere else.
    expect(notice).not.toMatch(/\b[0-9a-f]{32}\b/i);
    expect(notice).not.toMatch(/MAL_CLIENT_ID\s*=/);
    // No real address either: the contact line is a placeholder the user fills when pasting, so the
    // repo never carries their email, and the draft still says where reports go.
    expect(notice).not.toMatch(/[\w.+-]+@(?!mal-users)[\w-]+\.[a-z]{2,}/i);
    expect(notice).toContain('<contact email>');
    expect(notice).toContain('<registered app name>');
  });

  it('is unmistakably a draft, since sending it is the user\'s act', () => {
    expect(notice).toContain('not sent');
    expect(notice).toContain('Sending is the user');
  });

  it('says the things the step exists to say', () => {
    // Four substantive requirements from prd/15-server-side-storage.md's step 3 check.
    expect(notice).toContain('non-commercial');
    expect(notice).toContain('§3(c)');
    expect(notice).toContain('the broad reading');
    expect(notice).toContain('§4(b)');
    // The architecture, which is the half a notice is tempted to leave vague.
    expect(notice).toMatch(/Postgres/);
    expect(notice).toMatch(/refresh tokens/);
  });

  it('does not argue the clause away, which is decision 1 held to in front of MAL', () => {
    // The guardrail's failure mode, restated where it would cost most: a notice that discloses and
    // then explains why the disclosure does not matter is option A's rejected defence in a letter.
    expect(notice).toContain('I am not writing to argue that the clause does not reach me');
  });

  it('asks for a review, not for a permission the agreement does not offer', () => {
    expect(notice).toContain('invite review');
    expect(notice).not.toMatch(/please approve/i);
    expect(notice).not.toMatch(/request(ing)? (your )?permission/i);
    // §17 bars implying endorsement, and MAL's own example phrasing is the trap guardrail #4 names.
    expect(notice).not.toMatch(/authorized by MyAnimeList/i);
  });

  it('is a first notice and says so, which is the fact the user corrected', () => {
    // prd/15's decision 5 said a notice had been sent; the user said on 2026-11-08 that none had.
    // If this file ever reverts to update framing, that correction has been lost.
    expect(notice).toContain('first notice, not an update');
    expect(notice).toContain('nothing was ever sent');
  });
});

describe("the API-reference reading, which is the enum's only citation", () => {
  // Plan 36 step 4. `__tests__/groupableMediaType.test.ts` stopped guessing MAL's media_type values
  // and started citing docs/research/mal-api-v2-fields.md for them. That citation is a comment, and
  // a comment cannot be typechecked -- so if the reading is ever re-read and its list changes, the
  // test that depends on it would keep asserting the old set in silence. These two assertions are
  // what make the citation load-bearing rather than decorative.
  //
  // Deliberately NOT asserted: how the file frames its answer on sub-field selection. That answer
  // is "the reference does not document it", and whether the plan records it as a refusal is a
  // decision still open to the user -- pinning the wording here would quietly veto it.
  const reading = 'docs/research/mal-api-v2-fields.md';

  /** The seven values the reference documents, in its own order. */
  const DOCUMENTED = ['unknown', 'tv', 'ova', 'movie', 'special', 'ona', 'music'];

  it('exists and is in the index, like every other reading', () => {
    expect(readingFiles()).toContain('mal-api-v2-fields.md');
    expect(read('docs/research/README.md')).toContain('(mal-api-v2-fields.md)');
  });

  it('records all seven documented media types, so the enum has one home', () => {
    const body = read(reading);
    for (const value of DOCUMENTED) {
      expect(body).toContain(`\`${value}\``);
    }
  });

  it('still says the three undocumented values are undocumented', () => {
    // The finding most likely to be "tidied" into a flat claim that they do not exist. The reading
    // may only say the page is silent about them -- it made no live call and cannot say more.
    const body = read(reading);
    expect(body).toContain('tv_special');
    expect(body).toMatch(/zero times/);
  });

  it('the groupable allowlist names only values the reference documents', () => {
    // Catches a typo'd or invented addition to GROUPABLE_MEDIA_TYPES ('tv_series', 'film'). It does
    // NOT catch widening the allowlist to a real MAL value -- that is a SPECS.md decision about a
    // third EntryKind, and groupableMediaType.test.ts pins the set's size against grouping itself.
    for (const value of GROUPABLE_MEDIA_TYPES) {
      expect(DOCUMENTED).toContain(value);
    }
  });
});
