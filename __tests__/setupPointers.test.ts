// Reads docs/setup.md and docs/layout.md against the tree, the same way
// __tests__/agentPointers.test.ts reads docs/agents/ and __tests__/specsPointers.test.ts reads
// SPECS.md: the claim is about a pointer document agreeing with the files it points at.
//
// What it guards. CLAUDE.md's "four documents this file points at" table names six destinations
// (five until 2026-12-28, when the .impeccable/critique/ row was added).
// Three of them carry a mechanical guard; until this file, docs/setup.md and docs/layout.md carried
// none, and both had gone wrong under that regime -- docs/layout.md in seven places (found and
// repaired 2026-12-15, after five days stale) and docs/setup.md in four, every one of them a secret
// (repaired 2026-12-16, plan 87 step 1). All four of the setup defects understated the readers, three
// of them in the form "only X reads it", which is the sentence a session trusts when deciding where a
// secret may legitimately be used: undercount the readers and the second one looks like a leak.
//
// **THREE arms now.** The first two are two directions each, because one direction alone catches
// half the failures (prd/87 edge cases 3 and 4); the third holds a rule rather than a correspondence
// and says so in its own banner:
//
//   1. **The secrets table.** Every `Deno.env.get('<NAME>')` call site under supabase/functions/ is a
//      table row naming that file, and every row names a file that really holds that call. A new
//      function with a new secret turns the tree->document direction red; THAT IS THE INTENDED
//      BEHAVIOUR -- fix the document, not this test. A secret deleted from the code but left in the
//      table turns the document->tree direction red.
//   2. **The file map.** Every path docs/layout.md's tree names resolves, and every directory under
//      app/ and src/ is named by it. The second half is the one that matters, and it is the one that
//      goes red the day someone adds src/anything/ -- also correct rather than noise (prd/87 q4):
//      adding a directory without telling the map is exactly the event the map exists to survive, and
//      a one-line edit clears it. The document->tree half deliberately does NOT assert that every
//      file is named: the map names 11 of 24 repository modules on purpose and says so, and asserting
//      completeness would turn a map into a manifest (edge case 7).
//   3. **The deploy order.** docs/setup.md states that migrations are pushed before functions are
//      deployed, and states the destructive-migration carve-out with it. Unlike arms 1 and 2 this is
//      not a document-vs-tree correspondence and CANNOT be: nothing in this repo can see production
//      (prd/99 edge case 2). It holds that the rule is WRITTEN, never that it was followed.
//
// Figures derived on paper from the grep BEFORE this file existed, never read back off it: thirteen
// `Deno.env.get` call sites under supabase/functions/ and none anywhere else in the repo; seven
// distinct names -- four Edge Function secrets (CRON_SECRET 1 reader, GROQ_API_KEY 2, MAL_CLIENT_ID
// 2, SITE_URL 2) and three platform-injected (SUPABASE_ANON_KEY 1, SUPABASE_SERVICE_ROLE_KEY 1,
// SUPABASE_URL 4); thirteen directories under app/ and src/.
//
// NO SECRET VALUE IS READ HERE AND NONE MAY BE (prd/87 criterion 6). The names are public; the values
// are not. This file never opens .env -- a test that checked the document against the file holding the
// values would put one of them an `expect` away from a failure message.
//
// Four mutations run 2026-12-19, one per defect plan 87 step 1 corrected, each reintroduced alone
// and the document restored byte-identical between runs (git checkout is banned here -- core.autocrlf
// would rewrite an LF document on the way back):
//   - MAL_CLIENT_ID's row cut back to malAuth.ts only    -> CAUGHT by the tree->document arm
//   - GROQ_API_KEY's row cut back to taste-profile only  -> CAUGHT by the tree->document arm
//   - SITE_URL's row cut back to mal-oauth-callback only -> CAUGHT by the tree->document arm
//   - CRON_SECRET's row deleted entirely                 -> CAUGHT by the tree->document arm
// All four land on the same assertion, which is the point rather than a weakness: all four defects
// were the same defect, a reader list shorter than the tree, and that is the direction a document
// drifts in. The document->tree direction is the one that catches the opposite drift (edge case 4),
// and mutation 6 below is what shows it is not vacuous.
// Two further mutations on the map arm:
//   - src/a11y/ renamed in the map      -> CAUGHT by BOTH arms (the path stops resolving AND the
//                                          directory stops being named)
//   - app/reconcile.tsx renamed in the map -> CAUGHT by the document->tree arm alone
// NO SURVIVORS. The parser was also dumped once before any of this: 51 paths, every one a real file
// or directory, so neither map assertion is passing over an empty list.
/// <reference types="node" />
import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { join, posix } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** Every .ts file under a directory, as repo-relative POSIX paths. */
function tsFilesUnder(rel: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(join(repoRoot, dir))) {
      const child = posix.join(dir, name);
      if (statSync(join(repoRoot, child)).isDirectory()) walk(child);
      else if (child.endsWith('.ts') || child.endsWith('.tsx')) out.push(child);
    }
  };
  walk(rel);
  return out.sort();
}

/**
 * Where each env name is read, as name -> the files holding the call. Matches the CALL form, never
 * the bare name: src/domain/syncResult.ts and src/repositories/EntryImageRepository.ts both mention
 * MAL_CLIENT_ID in prose, and counting a comment as a reader would report a client file as holding a
 * secret -- the most confusing direction this test could be wrong in (prd/87 edge case 1).
 */
function envReadsUnder(rel: string): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const file of tsFilesUnder(rel)) {
    const source = read(file);
    for (const match of source.matchAll(/Deno\.env\.get\(\s*'([A-Z0-9_]+)'\s*\)/g)) {
      const name = match[1];
      const files = found.get(name) ?? [];
      if (!files.includes(file)) files.push(file);
      found.set(name, files);
    }
  }
  return found;
}

type SecretRow = { name: string; kind: string; readers: string[] };

/** The rows of docs/setup.md's secrets table -- the asserted copy of the reader lists. */
function secretsTable(): SecretRow[] {
  const lines = read('docs/setup.md').split('\n');
  const header = lines.findIndex((line) => /^\|\s*Name\s*\|\s*Kind\s*\|\s*Read by\s*\|/.test(line));
  expect(header).toBeGreaterThan(-1);
  const rows: SecretRow[] = [];
  for (let i = header + 2; i < lines.length && lines[i].startsWith('|'); i += 1) {
    const cells = lines[i].split('|').slice(1, -1);
    expect(cells).toHaveLength(3);
    const name = cells[0].match(/`([^`]+)`/);
    expect(name).not.toBeNull();
    rows.push({
      name: (name as RegExpMatchArray)[1],
      kind: cells[1].trim(),
      readers: [...cells[2].matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort(),
    });
  }
  return rows;
}

describe("docs/setup.md's secrets table agrees with supabase/functions/", () => {
  const rows = secretsTable();
  const reads = envReadsUnder('supabase/functions');

  it('has a row per name, with no duplicates and only the two kinds', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect(new Set(rows.map((r) => r.name)).size).toBe(rows.length);
    for (const row of rows) {
      expect(['Edge Function secret', 'platform-injected']).toContain(row.kind);
      expect(row.readers.length).toBeGreaterThan(0);
      // Names and paths only: a cell holding anything but a path under supabase/functions/ is the
      // first step towards a cell holding a value.
      for (const reader of row.readers) expect(reader.startsWith('supabase/functions/')).toBe(true);
    }
  });

  it('document -> tree: every row names files that really hold that call', () => {
    for (const row of rows) {
      for (const reader of row.readers) {
        expect(existsSync(join(repoRoot, reader))).toBe(true);
        expect(read(reader)).toMatch(new RegExp(`Deno\\.env\\.get\\(\\s*'${row.name}'\\s*\\)`));
      }
    }
  });

  it('tree -> document: every name the code reads is a row, and the row names every reader', () => {
    for (const [name, files] of reads) {
      const row = rows.find((r) => r.name === name);
      expect(row).toBeDefined();
      expect((row as SecretRow).readers).toEqual([...files].sort());
    }
    // And no row names a secret the code has stopped reading.
    for (const row of rows) expect([...reads.keys()]).toContain(row.name);
  });

  it('guardrail #1: nothing outside supabase/functions/ reads any of them', () => {
    // The document states this outright, so it is worth asserting rather than trusting: the client
    // bundle must never hold MAL_CLIENT_ID, and the same goes for the service-role key.
    expect([...envReadsUnder('src').keys()]).toEqual([]);
    expect([...envReadsUnder('app').keys()]).toEqual([]);
  });
});

/** Repo-relative POSIX paths named by docs/layout.md's tree, with its box-drawing art stripped. */
function mappedPaths(): string[] {
  const doc = read('docs/layout.md');
  const block = doc.slice(doc.indexOf('```') + 3, doc.indexOf('```', doc.indexOf('```') + 3));
  const stack: string[] = [];
  const paths: string[] = [];
  for (const raw of block.split('\n')) {
    const line = raw.split('//')[0].replace(/\s+$/, '');
    if (line === '') continue;
    const connector = line.match(/^((?:(?:│   )|(?:    ))*)(?:├── |└── )(\S+)/);
    if (connector) {
      // stack[0] is the root (`app`), so an entry at tree depth d sits at index d + 1.
      const depth = connector[1].length / 4;
      stack.length = depth + 2;
      stack[depth + 1] = connector[2].replace(/\/$/, '');
      paths.push(stack.join('/'));
      continue;
    }
    const root = line.match(/^(\S+)\//);
    if (root) {
      stack.length = 1;
      stack[0] = root[1];
      paths.push(root[1]);
    }
  }
  return paths;
}

describe("docs/layout.md's map agrees with the tree", () => {
  // The map's roots are prefixed in-place by mappedPaths(); each entry below is already full.
  const paths = mappedPaths();

  it('names the four roots and a useful number of entries', () => {
    for (const root of ['app', 'src', '__tests__', 'supabase']) expect(paths).toContain(root);
    expect(paths.length).toBeGreaterThan(30);
  });

  it('document -> tree: every path it names resolves', () => {
    for (const path of paths) {
      // One entry stands for two files, written as the platform split it is.
      const candidates = path.includes('(.web)')
        ? [path.replace('(.web)', ''), path.replace('(.web)', '.web')]
        : [path];
      for (const candidate of candidates) {
        expect([candidate, existsSync(join(repoRoot, candidate))]).toEqual([candidate, true]);
      }
    }
  });

  it('tree -> document: every directory under app/ and src/ is named', () => {
    const dirs: string[] = [];
    const walk = (dir: string): void => {
      for (const name of readdirSync(join(repoRoot, dir))) {
        const child = posix.join(dir, name);
        if (statSync(join(repoRoot, child)).isDirectory()) {
          dirs.push(child);
          walk(child);
        }
      }
    };
    walk('app');
    walk('src');
    for (const dir of dirs) {
      // Named outright, or named by a path inside it -- `app/s` is named by `app/s/[slug].tsx`.
      const named = paths.some((p) => p === dir || p.startsWith(`${dir}/`));
      expect([dir, named]).toEqual([dir, true]);
    }
  });
});

// ---------------------------------------------------------------------------------------------
// **Arm 3 -- the deploy order and its carve-out (prd/99 q5 (a), as amended 2026-12-27).** Plan 99
// measured the live instance: `supabase/functions/mal-oauth-callback` inserts into
// `mal_pending_links` with `if (error) throw error`, and that table's migration is unapplied on the
// remote, so **deploying the functions ahead of the migrations would make MAL linking wholly
// non-functional in production.** Nothing is broken today only because both halves are behind by the
// same four plans' work -- *"the safety is an accident of consistency, not a property of the
// system"*. The rule q4 (a) put in docs/setup.md is what a session reads instead of guessing, and a
// function deploy is the cheap half, so it is the command a session reaches for first.
//
// **What this arm holds, and what NO test here can.** It holds that the rule is **written**, in the
// section that owns it, with the exception stated as its own claim. It cannot hold that anyone
// followed it: `supabase migration list` and `supabase functions list` report the control plane and
// are read-only, there is no dev or staging database, and the deployed state lives in CHECKS.md with
// the date it was read -- which is the companion rule, held by arm 13 of
// __tests__/specsPointers.test.ts. **prd/99 q5 accepted that limit in terms** rather than claiming
// more, and this banner is where it is recorded.
//
// **Two things, because one of them is the half a session would drop first.** The order is the easy
// claim; the carve-out is the one that keeps the rule honest -- **a migration that drops something a
// deployed function still reads is safe only AFTER that function's deploy, or in neither order.** A
// flat "migrations always first" is wrong for exactly that case, and `20261219000000`'s own
// drop-column migration is that shape. So the arm requires the carve-out to be a claim of its own,
// positioned after the order it qualifies.
//
// ⚠️ **The anchor is a PARAGRAPH OPENER at column 0, not an `indexOf` of the sentence** (plan 95's
// sentinel, which fell through to a test's own JSDoc). docs/setup.md has exactly two Markdown
// headings in its whole body, so a heading-delimited section here would be most of the file; its real
// structure is bold paragraph openers, and that is what the arm reads. A quotation of either rule
// inside another paragraph is not a paragraph opener and cannot satisfy it.
//
// **FIVE MUTATIONS, ALL FIVE CAUGHT -- run 2026-12-28, docs/setup.md restored from a scratchpad byte
// copy after each one (16,757 bytes and 0 CRLF verified back every time; `git checkout` is banned
// here, as the header above already says, because core.autocrlf would rewrite an LF document).**
//
//   **M1 -- reverse the order**, to "Deploy functions, then push migrations", with the two commands
//   swapped to match. CAUGHT by the opener's own ordering assertion. This is the defect that would
//   actually break production and the one a hurried session would write, the function deploy needing
//   no database decision.
//
//   **M2 -- delete the order claim's paragraph outright.** CAUGHT: no paragraph holds both commands.
//
//   **M3 -- delete the carve-out paragraph**, leaving a flat "migrations first". CAUGHT by the
//   carve-out assertion. **This is the mutation that matters most**, because what is left reads as a
//   complete rule and is wrong for every destructive migration -- and plan 88 has already shipped one.
//
//   **M4 -- demote the carve-out to a clause inside the order paragraph**, so the rule and its
//   exception are one claim. CAUGHT by the position assertion, which then finds the carve-out at the
//   same offset as the order it is supposed to qualify. An exception folded into the sentence it
//   qualifies is how it gets skimmed.
//
//   **M5 -- strip the two commands from the order claim**, leaving the prose. CAUGHT. The commands
//   carry `--remote`, `--use-api` and `--yes`, none of which a session derives: without them the rule
//   is advice rather than something anyone can run.
describe('docs/setup.md states the deploy order and its carve-out', () => {
  const setupMd = read('docs/setup.md');

  /**
   * Every bold paragraph opener in docs/setup.md, with its offset. A paragraph starts at column 0 by
   * construction, which is the anchoring: an indented or mid-sentence quotation is not one of these.
   * The optional warning sign is part of the opener's vocabulary in this file, not decoration.
   */
  function boldParagraphs(): Array<{ at: number; text: string }> {
    const out: Array<{ at: number; text: string }> = [];
    let at = 0;
    for (const chunk of setupMd.split('\n\n')) {
      if (/^(?:⚠️ )?\*\*/.test(chunk)) out.push({ at, text: chunk });
      at += chunk.length + 2;
    }
    return out;
  }

  /** The paragraph that states the order: the one holding both commands, below the section heading. */
  function orderClaim(): { at: number; text: string } | undefined {
    const heading = setupMd.indexOf('\n## Deploy order');
    return boldParagraphs().find(
      (p) =>
        p.at > heading &&
        /`npx supabase db push/.test(p.text) &&
        /`npx supabase functions deploy/.test(p.text),
    );
  }

  /** The carve-out: a claim of its own about a migration that drops what a deployed function reads. */
  function carveOutClaim(): { at: number; text: string } | undefined {
    return boldParagraphs().find((p) => /\bdrops?\b/i.test(p.text) && /deployed function/i.test(p.text));
  }

  // Non-vacuity: the corpus is this document and it still has the shape the arm reads. The size
  // figure is a FLOOR carrying its date (plan 91) -- 16,757 bytes on 2026-12-28 -- and the paragraph
  // count floor is what fails loudly if the bold-opener convention is ever abandoned.
  it('is reading docs/setup.md and finds its paragraph openers', () => {
    expect(setupMd.length).toBeGreaterThan(8000);
    expect(setupMd).toContain('## Deploy order');
    expect(boldParagraphs().length).toBeGreaterThan(10);
  });

  it('the order is stated, migrations before functions, with both commands', () => {
    const claim = orderClaim();
    // Named, so M2 and M5 read as "no paragraph holds both commands" rather than as a crash.
    expect(claim?.text ?? 'no paragraph under ## Deploy order holds both commands').toContain(
      'npx supabase db push',
    );
    const text = claim?.text ?? '';
    // The order as a fact about the commands...
    expect(text.indexOf('db push')).toBeLessThan(text.indexOf('functions deploy'));
    // ...and as a fact about the claim itself, so a reworded sentence is still checked for its
    // order rather than for its words. The opener is the bold run that begins the paragraph.
    const opener = /^(?:⚠️ )?\*\*([^*]+)\*\*/.exec(text)?.[1] ?? '';
    expect(opener).toMatch(/migrations/i);
    expect(opener).toMatch(/functions/i);
    expect(opener.search(/migrations/i)).toBeLessThan(opener.search(/functions/i));
  });

  it('the destructive-migration carve-out is a claim of its own, after the order', () => {
    const carveOut = carveOutClaim();
    const order = orderClaim();
    expect(carveOut?.text ?? 'no paragraph states the destructive-migration carve-out').toMatch(
      /\bdrops?\b/i,
    );
    // It has to say the flat order does not hold for that case -- an exception, not a footnote.
    expect(carveOut?.text ?? '').toMatch(/exception|not optional|only AFTER|neither order/i);
    // And it has to be its own paragraph, below the rule it qualifies (M4).
    expect(carveOut?.at ?? -1).toBeGreaterThan(order?.at ?? 0);
  });
});
