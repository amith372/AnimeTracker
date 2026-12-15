// Plan 19 step 1's regression net, and the test plan 26a should have had.
//
// `api_cache` carries a check constraint on `key`. The client writes that key through
// `cached()`/`cachedMany()`, whose write-back is fire-and-forget with the promise discarded and
// errors swallowed — deliberately, because a session-less reader cannot write the table at all and
// Discover must keep working with an unwarmed cache. The consequence is that **a key the
// constraint rejects produces no error anywhere**: the write 23514s into the void, every read
// misses, and the only symptom is a screen that is merely slow. That is exactly how
// `resolve:v1:<title>` went from the day it shipped to plan 26a without one row ever landing.
//
// A second way to send nothing was live alongside this one until 2026-11-13: the discarded builder
// was never executed either, so no key of any shape was written. That is a different invariant and
// `__tests__/apiCacheWriteIssued.test.ts` holds it — this file asserts only the string.
//
// So the invariant is asserted here instead of discovered: every key space `apiCache.ts` writes
// must be admitted by the live constraint, and the constraint must still refuse what it is there
// to refuse. A new key space added without a migration branch fails this test rather than failing
// silently in production.
//
// It reads both files' source, the way __tests__/shareRepository.test.ts and
// __tests__/deleteAccount.test.ts read theirs. Nothing here mocks Supabase: what matters is the
// *shape of the string*, which is a property of the two texts and not of a round trip.
/// <reference types="node" />
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const cacheSource = readFileSync(join(repoRoot, 'src', 'repositories', 'apiCache.ts'), 'utf8');

/**
 * The constraint as the database will actually hold it: the newest migration that redefines
 * `api_cache_key_shape` wins, because each one drops the previous definition first. Found by
 * filename order, which is the order the CLI applies them in.
 */
function liveKeyShapePatterns(): string[] {
  const dir = join(repoRoot, 'supabase', 'migrations');
  const defining = readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .filter((f) => /add constraint api_cache_key_shape/.test(readFileSync(join(dir, f), 'utf8')));
  expect(defining.length).toBeGreaterThan(0);

  const newest = readFileSync(join(dir, defining[defining.length - 1]), 'utf8');
  // Only the `add constraint` statement — bounded at BOTH ends, which it was not until plan 85.
  // The start bound keeps the explanatory comments above it, which quote older and rejected
  // patterns in prose, from being mistaken for live ones. **The end bound was missing**, so
  // everything after the statement counted too: plan 85's migration quotes the RLS policy's own
  // `key ~ '^(browse|resolve):'` while explaining why a `discover:` row needs no policy change,
  // and that one line of prose silently became a fourth branch admitting every `browse:` key of
  // any shape. Caught by the "still refuses" test below, which is what that test is for.
  const start = newest.indexOf('add constraint api_cache_key_shape');
  const statement = newest.slice(start, newest.indexOf(';', start));
  const patterns = Array.from(statement.matchAll(/key ~ '([^']+)'/g)).map((m) => m[1]);
  expect(patterns.length).toBeGreaterThan(0);
  return patterns;
}

// Postgres POSIX regexes, compiled as JavaScript ones. Sound only because these particular
// patterns use the subset the two dialects agree on — anchors, classes, bounded repetition,
// alternation, groups. If a future branch reaches for a POSIX-only construct (`[[:alpha:]]`, a
// non-greedy quantifier's differing semantics), this helper is the thing to revisit.
const admits = (key: string) => liveKeyShapePatterns().some((p) => new RegExp(p).test(key));

/** The prefix of every key space the client writes, read off the template literals that build them. */
function clientKeyPrefixes(): string[] {
  const matches = Array.from(cacheSource.matchAll(/`([a-z]+):\$\{[A-Z_]*CACHE_VERSION\}/g));
  return Array.from(new Set(matches.map((m) => m[1]))).sort();
}

/** The value of one `const <NAME> = 'v<n>'` version segment, so a bump does not break this file. */
function version(name: string): string {
  const match = new RegExp(`const ${name} = '(v[0-9]+)'`).exec(cacheSource);
  if (!match) throw new Error(`${name} is not declared in apiCache.ts`);
  return match[1];
}

describe('api_cache key shape', () => {
  test('the client writes exactly four key spaces', () => {
    // Stated as an exact list rather than "contains browse", because the failure this guards is a
    // *fifth* space added with no migration branch. A new one here is meant to fail until the
    // constraint has been widened for it.
    expect(clientKeyPrefixes()).toEqual(['browse', 'detail', 'recs', 'resolve']);
  });

  test('every key space the client writes is admitted by the live constraint', () => {
    // One representative key per space, each spelled out by hand from the builder in apiCache.ts
    // rather than produced by calling it — a key built by the code under test would agree with
    // that code whatever it does, which is the whole failure mode here.
    const samples: Record<string, string> = {
      detail: `detail:${version('DETAIL_CACHE_VERSION')}:52991`,
      recs: `recs:${version('RECS_CACHE_VERSION')}:52991`,
      resolve: `resolve:${version('RESOLVE_CACHE_VERSION')}:sousou no frieren`,
      browse: `browse:${version('BROWSE_CACHE_VERSION')}:ranking:all:0`,
    };
    for (const prefix of clientKeyPrefixes()) {
      expect(samples[prefix]).toBeDefined();
      expect(admits(samples[prefix])).toBe(true);
    }
  });

  test('admits every browse key the Discover screen can produce', () => {
    const v = version('BROWSE_CACHE_VERSION');
    // The three sections of the Discover home screen (app/(tabs)/discover.tsx), at offset 0, plus
    // the second page the "View all" grid asks for. The season words are currentSeason()'s four
    // literals (src/domain/seasonTiming.ts:20-23); `fall` is the longest at four characters and
    // `bypopularity` the longest ranking type MAL defines, at twelve.
    expect(admits(`browse:${v}:season:2026:fall:0`)).toBe(true);
    expect(admits(`browse:${v}:season:2027:winter:0`)).toBe(true);
    expect(admits(`browse:${v}:ranking:all:0`)).toBe(true);
    expect(admits(`browse:${v}:ranking:bypopularity:0`)).toBe(true);
    expect(admits(`browse:${v}:season:2026:fall:25`)).toBe(true);
    // BROWSE_PAGE_SIZE is 25, so a deep "View all" scroll walks 25, 50, 75 … — four digits is
    // reachable in principle and the pattern allows seven.
    expect(admits(`browse:${v}:ranking:all:1000`)).toBe(true);
  });

  test('refuses a cached search, which is the one list call that must never be cached', () => {
    // Search is per-submission and user-specific: a hit would be wrong rather than cheap. The type
    // already makes it unaskable (`CacheableBrowseQuery` has no SEARCH member), and this is the
    // database saying the same thing, so the two cannot drift apart.
    const v = version('BROWSE_CACHE_VERSION');
    expect(admits(`browse:${v}:search:frieren:0`)).toBe(false);
    expect(cacheSource).toContain('export type CacheableBrowseQuery');
    expect(cacheSource).not.toMatch(/kind: 'SEARCH'/);
  });

  test('still refuses the arbitrary keys the constraint exists to refuse', () => {
    // The anti-spraying intent: no key a compromised client invents may land. These are the cases
    // worth keeping, not an exhaustive list.
    expect(admits('detail:v5:not-a-number')).toBe(false);
    expect(admits('detail:5:52991')).toBe(false); // no `v` on the version segment
    expect(admits('browse:v1:ranking:all')).toBe(false); // no offset
    expect(admits('browse:v1:season:26:fall:0')).toBe(false); // a two-digit year
    expect(admits('resolve:v1:')).toBe(false); // an empty title, which resolveOne returns before
    expect(admits('arbitrary')).toBe(false);
    expect(admits('')).toBe(false);
  });

  // ── The server-authored key space, plan 85 step 2 ──────────────────────────────────────────
  // `discover:` is written by supabase/functions/mal-discover, not by the client, so it is absent
  // from clientKeyPrefixes() above by design — the "exactly four" assertion is about what the
  // CLIENT writes and must not grow a fifth member. These are the same invariant from the server
  // side, and they matter for the same reason: that function's write-back is best-effort and
  // swallows its errors (supabase/functions/_shared/apiCache.ts), so a key the constraint rejects
  // produces no error anywhere and the only symptom is Discover going slow again.
  const discoverVersion = (): string => {
    const source = readFileSync(join(repoRoot, 'supabase', 'functions', 'mal-discover', 'index.ts'), 'utf8');
    const match = /const DISCOVER_CACHE_VERSION = '(v[0-9]+)'/.exec(source);
    if (!match) throw new Error('DISCOVER_CACHE_VERSION is not declared in mal-discover/index.ts');
    return match[1];
  };

  test('admits every discover key mal-discover can produce', () => {
    const v = discoverVersion();
    // Spelled out by hand from the builder in that file rather than produced by calling it — a key
    // built by the code under test would agree with that code whatever it does.
    expect(admits(`discover:${v}:season:2026:fall:0`)).toBe(true);
    expect(admits(`discover:${v}:season:2027:winter:25`)).toBe(true);
    expect(admits(`discover:${v}:ranking:all:0`)).toBe(true);
    expect(admits(`discover:${v}:ranking:bypopularity:1000`)).toBe(true);
  });

  test('refuses a cached search on the server side too', () => {
    // The third of three mechanisms saying search is never cached, and the only one a client
    // cannot route around: the type (CacheableBrowseQuery has no SEARCH member), the handler
    // (isCacheableBranch), and this. A `search` key cannot be spelled at all.
    const v = discoverVersion();
    expect(admits(`discover:${v}:search:frieren:0`)).toBe(false);
  });

  test('the discover branch is a separate key space from the client\u2019s browse one', () => {
    // Two shapes, one prefix would be the silent-for-a-full-TTL failure CLAUDE.md's Conventions
    // describe: `browse:` holds the nodes array with MAL's envelope stripped, `discover:` holds the
    // response verbatim. Neither side would be wrong, so no version bump could separate them.
    const browse = version('BROWSE_CACHE_VERSION');
    expect(admits(`browse:${browse}:ranking:all:0`)).toBe(true);
    expect(admits(`discover:${discoverVersion()}:ranking:all:0`)).toBe(true);
    expect(`browse:${browse}`).not.toEqual(`discover:${discoverVersion()}`);
  });

  test('the two unpushed migrations agree on one definition', () => {
    // Plan 26a's migration and this step's both redefine the same constraint and neither has been
    // pushed. The newest wins, so the newest has to carry *every* branch — if plan 26a's `resolve`
    // branch were dropped on the way, the title cache would break the day both landed, and only
    // the slow symptom would show. This is that assertion.
    const v = version('RESOLVE_CACHE_VERSION');
    expect(admits(`resolve:${v}:cowboy bebop`)).toBe(true);
    expect(admits(`detail:${version('DETAIL_CACHE_VERSION')}:1`)).toBe(true);
    // Plan 85's migration is a third file redefining the same constraint, so the rule above now
    // has one more branch to carry. `browse:` is the one it would be easiest to drop while adding
    // `discover:`, the two patterns being near-identical.
    expect(admits(`browse:${version('BROWSE_CACHE_VERSION')}:season:2026:fall:0`)).toBe(true);
  });
});
