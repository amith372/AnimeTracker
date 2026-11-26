// The client writes exactly one `api_cache` key space, and a new write-back cannot appear without
// an argument for it — plan 61 step 6, prd/47 q7(a) ("a source scan with a named allowlist of the
// write-backs that legitimately remain").
//
// **Why this is not the same test as `__tests__/apiCacheWriteIssued.test.ts`, which was narrowed in
// step 5 to assert the same invariant behaviourally.** That file drives the four cache wrappers
// that exist today through a fake client and asserts no upsert is built for a server-authored key
// space. It is the stronger evidence for those four, and it is also the whole of its reach: a
// *fifth* wrapper, or a write to `api_cache` from some other repository, is invisible to it because
// nothing calls the new code. A scan sees the tree. The two shapes are complementary and the repo
// already runs that pair elsewhere — `touchTargets.test.ts` and `writeFailuresReported.test.ts` both
// make this argument for their own subject.
//
// **What the policy actually is, so the allowlist below reads as a consequence rather than a
// preference.** As of `20261126000000_api_cache_write_provenance.sql`, RLS refuses `detail:` and
// `recs:` writes to `authenticated`: those two key spaces hold a verbatim MAL response and are
// authored by the Edge Function that made the call, as `service_role`. `browse:` (an envelope strip)
// and `resolve:` (a title→id mapping that *is* a domain decision, so it cannot move server-side at
// all) stay client-written. So one write-back legitimately remains, and it is one function.
//
// **The failure this guards is silent, which is the whole reason it is worth a test.** The
// write-back in `cached()` is fire-and-forget with both outcomes swallowed, so a client write to a
// refused key space fails on every single call and reports nothing — reads simply keep missing and
// the screen is merely slow. That is the 2026-11-13 bug (owed check B) in its exact original shape,
// and re-creating it is a one-line mistake.
//
// **Scope is the client — `src/` and `app/` — and excluding `supabase/functions/` is the point, not
// an oversight.** The Edge Function half (`supabase/functions/_shared/apiCache.ts`) is the
// *authorized* writer of `detail:`/`recs:`; scanning it would flag the fix as the defect.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** Every .ts/.tsx file under `src/` and `app/`, as [relative path, contents] pairs — the same
 * hand-rolled walk `writeFailuresReported.test.ts` and `deadCode.test.ts` use, because
 * `readdirSync`'s `recursive` option needs a newer Node than this repo pins. */
function clientSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) out.push([rel, read(rel)]);
    }
  };
  walk('src');
  walk('app');
  return out;
}

/**
 * Blanks out comments, preserving offsets and line structure so the attribution below still points
 * at the right function.
 *
 * **This exists because of a real false positive, not a hypothetical one:** `apiCache.ts`'s own
 * header quotes `void supabase.from(...).upsert(...)` as the bug it had for two plans, and that
 * file's `.then()` comment is where the lazy-thenable lesson is written down. A scanner that does
 * not know what a comment is would report the explanation of the fix as a violation of it.
 */
function stripComments(source: string): string {
  // Replaced char-for-char with spaces (newlines kept), so every index into the result is still an
  // index into the original.
  const blank = (text: string): string => text.replace(/[^\n]/g, ' ');
  return source
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/\/\/[^\n]*/g, blank);
}

/** The write verbs postgrest-js exposes. `select` is deliberately absent: **the client keeps the
 * read** — that is prd/47 finding 10, and the reason a warm detail lookup is still one Postgres
 * select rather than a function invocation. */
const WRITE_VERBS = ['upsert', 'insert', 'update', 'delete'] as const;

/** A `.from('api_cache')` access, then whitespace or a line break, then the verb. Written as two
 * steps rather than one regex so that a `.select(...)` is *seen and classified* rather than simply
 * not matched — a chained call this scanner cannot read at all is reported as unknown below, not
 * passed over. */
const TABLE_ACCESS = /\.from\(\s*['"]api_cache['"]\s*\)/g;
const NEXT_CALL = /^\s*\.\s*([A-Za-z_$][\w$]*)\s*\(/;

/** The name of the function a given offset sits inside: the last `function <name>` declared before
 * it. Enough for this file, where every access lives in a named function in one module. */
function enclosingFunction(source: string, offset: number): string {
  const declarations = /(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/g;
  let name = '(top level)';
  for (let m = declarations.exec(source); m && m.index < offset; m = declarations.exec(source)) {
    name = m[1];
  }
  return name;
}

/**
 * The write-backs that legitimately remain, each with the reason that earns it. **A failure here is
 * not a prompt to add a second line** — it is the question of which key spaces the client may
 * author, asked again, and the answer is written in RLS.
 */
const ALLOWED: ReadonlyArray<{ readonly where: string; readonly why: string }> = [
  {
    where: "src/repositories/apiCache.ts → cached → upsert",
    why: "The one client-written path, and it carries only `browse:` and `resolve:`. `browse:` stores an envelope strip; `resolve:`'s payload *is* a domain matching decision, which CLAUDE.md's Edge-Functions-are-not-a-second-home rule keeps client-side. Both are admitted by `api_cache_write_auth`'s key-scoped `with check`. Its `serverAuthored` flag is what excuses the `detail:` call site from this list.",
  },
];

/** `file → function → verb` for every write to `api_cache` from client code, sorted, so the
 * expectation is a set comparison rather than a count that passes while naming the wrong lines. */
function clientWrites(): string[] {
  const found: string[] = [];
  for (const [path, raw] of clientSourceFiles()) {
    const source = stripComments(raw);
    for (let m = TABLE_ACCESS.exec(source); m; m = TABLE_ACCESS.exec(source)) {
      const after = source.slice(m.index + m[0].length);
      const verb = NEXT_CALL.exec(after)?.[1];
      // An access whose next call cannot be read is reported, not skipped: the honest failure mode
      // for a scanner is "I could not tell", which reads as a violation and gets looked at.
      if (!verb) {
        found.push(`${path} → ${enclosingFunction(source, m.index)} → (unreadable chain)`);
        continue;
      }
      if (!(WRITE_VERBS as readonly string[]).includes(verb)) continue;
      found.push(`${path} → ${enclosingFunction(source, m.index)} → ${verb}`);
    }
  }
  return found.sort();
}

describe('the client writes only the api_cache key spaces it is allowed to', () => {
  // Derived from the allowlist above, not from a run: that one entry is the whole of what may write
  // this table from client code, so the expected list *is* the allowlist's `where` fields.
  it('the only write to api_cache from src/ or app/ is the one that is argued for', () => {
    expect(clientWrites()).toEqual(ALLOWED.map((entry) => entry.where).sort());
  });

  // The other direction, which matters when a write-back is *removed*: an allowlist entry matching
  // nothing is a standing permission nobody reviewed. The assertion above catches it as an
  // inequality; this one says so in words at the point of failure.
  it('no allowlist entry is stale', () => {
    const found = clientWrites();
    for (const entry of ALLOWED) {
      expect([entry.where, found.includes(entry.where)]).toEqual([entry.where, true]);
    }
  });

  // The read is NOT on the allowlist and must not become something that needs one. prd/47 finding
  // 10: read naively, "the cache moves server-side" turns a warm detail lookup from one Postgres
  // select into one function invocation, and Recommendations expands hundreds of candidates — a
  // visible regression sold as a security fix. Both read paths are pinned so a later tidy-up cannot
  // quietly take them with it.
  it('both client read paths survive', () => {
    const source = stripComments(read('src/repositories/apiCache.ts'));
    expect(source).toContain(".from('api_cache').select('json, fetched_at')");
    expect(source).toContain(".from('api_cache').select('key, json, fetched_at')");
  });
});

describe('every server-authored key space declares itself at its call site', () => {
  /** The key builders RLS refuses to `authenticated`, by the name they carry in `apiCache.ts`. */
  const SERVER_AUTHORED_KEYS = ['detailKey', 'recsKey'] as const;

  // **This is the half the behavioural test cannot reach, and the reason step 6 is worth building
  // after step 5 rather than folded into it.** `apiCacheWriteIssued.test.ts` drives the four
  // wrappers that exist; a fifth one added over `detailKey` — a single-id `recs:` read, say, which
  // this file's own comment records as having existed until 2026-10-23 — would be built, shipped
  // and silently failing its write on every call with that test still green, because nothing calls
  // it. Here it fails as soon as it is written.
  //
  // Two shapes satisfy the rule and both are genuinely safe: a `cached()` call carrying
  // `serverAuthored: true` (the flag is a property of the key space, not a caller's choice, which
  // is why it is set inside the file's wrappers), or `cachedManyByMalId`, whose `cachedMany` has no
  // write-back left at all — step 5 deleted it rather than putting it behind the flag, because a
  // branch no caller can reach is a branch no test can hold honest.
  it.each(SERVER_AUTHORED_KEYS)('%s is never passed to a path that could write', (keyBuilder) => {
    const source = stripComments(read('src/repositories/apiCache.ts'));
    // Every use of the builder except its own `const <name> = (id: number) =>` declaration.
    const uses = source
      .split('\n')
      .map((line, i) => [i + 1, line] as const)
      .filter(([, line]) => line.includes(keyBuilder) && !new RegExp(`const\\s+${keyBuilder}\\s*=`).test(line));

    // A use count of zero would pass every assertion below while meaning the key space had been
    // renamed out from under this test — the standing lesson that an anchor miss looks exactly like
    // a killed mutant.
    expect(uses.length).toBeGreaterThan(0);

    for (const [lineNumber, line] of uses) {
      const declared = line.includes('serverAuthored: true') || line.includes('cachedManyByMalId');
      expect([`${keyBuilder} at line ${lineNumber}`, declared]).toEqual([
        `${keyBuilder} at line ${lineNumber}`,
        true,
      ]);
    }
  });
});
