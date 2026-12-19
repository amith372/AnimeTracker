// Reads docs/setup.md and docs/layout.md against the tree, the same way
// __tests__/agentPointers.test.ts reads docs/agents/ and __tests__/specsPointers.test.ts reads
// SPECS.md: the claim is about a pointer document agreeing with the files it points at.
//
// What it guards. CLAUDE.md's "four documents this file points at" table names five destinations.
// Three of them carry a mechanical guard; until this file, docs/setup.md and docs/layout.md carried
// none, and both had gone wrong under that regime -- docs/layout.md in seven places (found and
// repaired 2026-12-15, after five days stale) and docs/setup.md in four, every one of them a secret
// (repaired 2026-12-16, plan 87 step 1). All four of the setup defects understated the readers, three
// of them in the form "only X reads it", which is the sentence a session trusts when deciding where a
// secret may legitimately be used: undercount the readers and the second one looks like a leak.
//
// Two arms, two directions each, because one direction alone catches half the failures
// (prd/87 edge cases 3 and 4):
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
