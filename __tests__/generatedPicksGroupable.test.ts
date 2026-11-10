// Plan 36 step 3's regression net — prd/20-the-types-nobody-groups.md.
//
// What the step does is drop a generated suggestion that this app cannot turn into a row, at the
// one point where the answer is free. None of that is reachable from Jest directly: the filter
// lives in a repository that calls a MAL proxy through a Postgres-backed cache, and the prompt
// lives in a Deno Edge Function. So this reads the four files' source, the way
// __tests__/tasteCandidatesFunction.test.ts, __tests__/detailFields.test.ts and
// __tests__/apiCacheKeyShape.test.ts read theirs, and for the same reason.
//
// Three of the five tests below guard a *placement* rather than a presence, because every real way
// this step can be wrong is a placement:
//
//   - the filter inside the cached closure instead of outside it, which makes it do nothing for
//     exactly the titles it targets (finding 5 — a year-long row in a table shared by every
//     account keeps handing back its ONA id);
//   - the key space left at v1 while the stored value gained a field, which is worse than a no-op:
//     a v1 row has no `mediaType`, the predicate fails toward rejection, and every warm title
//     would read as non-groupable and be dropped;
//   - the obscurity instruction traded away for the media-type one, which would "fix" the yield by
//     deleting the feature that makes a generated pick worth having.
//
// The predicate itself — which values are groupable — is pinned against grouping's real output in
// __tests__/groupableMediaType.test.ts and is deliberately not restated here.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (...parts: string[]) => readFileSync(join(repoRoot, ...parts), 'utf8');

const generator = read('src', 'repositories', 'GeneratedCandidateRepository.ts');
const cache = read('src', 'repositories', 'apiCache.ts');
const candidatesFn = read('supabase', 'functions', 'taste-candidates', 'index.ts');
const discoverFn = read('supabase', 'functions', 'mal-discover', 'index.ts');

/** `resolveOne`'s body, from its signature to the closing brace of the function. */
function resolveOneBody(): string {
  const start = generator.indexOf('async function resolveOne(');
  expect(start).toBeGreaterThan(-1);
  const end = generator.indexOf('\n}', start);
  expect(end).toBeGreaterThan(start);
  return generator.slice(start, end);
}

/**
 * The text of the closure handed to `getTitleResolutionCached` — everything that runs *only on a
 * cache miss* and whose return value is what gets stored. Taken from the `async () => {` after the
 * call to the `{ bypass:` option that follows it, which are the two landmarks either side of it.
 */
function cachedClosure(): string {
  const body = resolveOneBody();
  const start = body.indexOf('getTitleResolutionCached(');
  expect(start).toBeGreaterThan(-1);
  const end = body.indexOf('{ bypass:', start);
  expect(end).toBeGreaterThan(start);
  return body.slice(start, end);
}

describe('plan 36 step 3 — a generated pick that cannot become a row', () => {
  test('the prompt asks for TV series and movies, and still asks for lesser-known ones', () => {
    // Both halves, in one test, because the failure worth catching is trading one for the other.
    // The media-type line names the four types it excludes, so a reader of the prompt does not
    // have to know this app's grouping rules to see what it is asking for.
    expect(candidatesFn).toContain('Only suggest TV series and movies.');
    expect(candidatesFn).toMatch(/Never suggest an OVA, ONA, special, music video or short\./);
    expect(candidatesFn).toContain('Suggest lesser-known shows.');
  });

  test('the Edge Function still decides nothing — it asks, the client enforces', () => {
    // CLAUDE.md's Edge Function convention. A prompt line is a request to a third party; the
    // allowlist is src/domain/seriesGrouping.ts's and is applied client-side. If the predicate or
    // its set ever appeared here, there would be two places to change when it widens, and the one
    // that actually gates a card would be the one nobody edited.
    expect(candidatesFn).not.toContain('isGroupableMediaType');
    expect(candidatesFn).not.toContain('GROUPABLE_MEDIA_TYPES');
    // The source file may *cite* src/domain (its comment does, as CLAUDE.md asks); what it must
    // not do is import from it. A Deno function reaching into the Expo app's module graph is the
    // shape of the duplication this guards, and an `import` is the only way to get there.
    expect(candidatesFn).not.toMatch(/^import .*(src\/domain|seriesGrouping)/m);
  });

  test('the drop uses the shared predicate, not a second copy of the allowlist', () => {
    expect(generator).toContain("import { isGroupableMediaType } from '@/domain/seriesGrouping'");
    expect(resolveOneBody()).toContain('isGroupableMediaType(mediaType)');
    // No local restatement of the two groupable values anywhere in the file.
    expect(generator).not.toMatch(/'tv'/);
    expect(generator).not.toMatch(/'movie'/);
  });

  test('the filter is applied outside the cached closure, so a warm row cannot defeat it', () => {
    // Finding 5. Inside the closure the decision would be written into the stored row; outside it
    // the row records what MAL said and the predicate is re-applied on every read.
    expect(cachedClosure()).not.toContain('isGroupableMediaType');
    const body = resolveOneBody();
    expect(body.indexOf('isGroupableMediaType')).toBeGreaterThan(body.indexOf('{ bypass:'));
    // And what the closure stores is the raw value, so the row can answer the question later.
    expect(cachedClosure()).toContain('mediaType: matchedNode?.media_type ?? null');
  });

  test('the stored value gained a field, so the key space is past v1', () => {
    // CLAUDE.md's cache rule, in the one case where ignoring it is worse than a stale read: the
    // widened value plus a v1 key would drop every warm title instead of none.
    expect(cache).toMatch(/export interface ResolvedTitle \{[^}]*mediaType: string \| null;/s);
    const version = /const RESOLVE_CACHE_VERSION = 'v([0-9]+)'/.exec(cache);
    expect(version).not.toBeNull();
    expect(Number(version![1])).toBeGreaterThanOrEqual(2);
  });

  test('knowing the media type costs no new field and no extra request', () => {
    // It rides along on the search this function was already making: `media_type` is the first
    // thing mal-discover asks for, and nothing here fetches a detail to find it out. Criterion 3
    // of the PRD, and the reason this half of the plan is the free one.
    expect(discoverFn).toMatch(/const BROWSE_FIELDS = '[^']*media_type/);
    expect(generator).not.toContain('getAnimeDetail');
    expect(generator).not.toContain('callMalAnimeDetail');
    // One MAL call per title, still: the search, and nothing after it.
    expect((resolveOneBody().match(/await searchAnime\(/g) ?? []).length).toBe(1);
  });
});
