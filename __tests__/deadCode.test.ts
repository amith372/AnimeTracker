// The deletions of plan 22g, held open.
//
// Dead code does not come back as dead code — it comes back as a second copy of something live,
// written by someone who did not know the first existed. Each assertion below names the thing that
// was removed and the live thing that now answers for it, so a future session reading a failure
// learns where to go instead of re-adding what it deleted.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** Every .ts/.tsx file under src/ and app/, as [relative path, contents] pairs — the same walk
 * __tests__/sectionLabel.test.ts uses, and hand-rolled for the same reason: `readdirSync`'s
 * `recursive` option needs a newer Node than this repo pins. */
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

const sources = clientSourceFiles();

describe('the client-side PKCE module is gone, and so are the packages it alone needed', () => {
  // Phase 8 moved MAL token custody server-side: the verifier and challenge are minted inside
  // supabase/functions/_shared/pkce.ts and never touch the device. The client copy survived for
  // two months with nothing but its own test importing it.
  it('nothing imports a client-side pkce module', () => {
    for (const [path, source] of sources) {
      expect([path, /from '[^']*\/pkce'/.test(source)]).toEqual([path, false]);
    }
  });

  // expo-crypto was pkce.ts's RNG and nothing else's; expo-auth-session survived only inside one
  // of its comments; expo-constants was declared and never imported at all. All three are still
  // installed transitively, so this is about what the app declares it depends on.
  it.each(['expo-crypto', 'expo-auth-session', 'expo-constants'])('%s is not a declared dependency', (pkg) => {
    const manifest = JSON.parse(read('package.json')) as { dependencies: Record<string, string> };
    expect(Object.keys(manifest.dependencies)).not.toContain(pkg);
  });
});

describe('one answer each to "who is signed in" and "how far through is this"', () => {
  // Two private copies of requireUserId had grown, identical but for the sentence they throw.
  it('defines the session helpers once', () => {
    const definitions = sources.filter(([, source]) => /(async )?function requireUserId\b/.test(source));
    expect(definitions.map(([path]) => path)).toEqual(['src/account/session.ts']);
  });

  // The share page must never derive a figure of its own: a viewer and the owner reading the same
  // show differently is the one failure src/repositories/sharedLibraryMapping.ts exists to prevent.
  it('leaves the share page with no counting of its own', () => {
    const mapping = read('src/repositories/sharedLibraryMapping.ts');
    expect(mapping).toContain('entryProgress(entries)');
    expect(mapping).not.toContain('isResolved');
    expect(mapping).not.toContain("watchState === 'WONT_WATCH'");
  });
});

describe('no CLIENT query filters a column nothing writes', () => {
  // Deletes are hard deletes here; `deleted_at` is a leftover of the Phase 9/10 sync engine and is
  // null in every row. A filter on it reads as if soft deletes were a thing in this app.
  //
  // The scope word in the name is load-bearing. This walk is src/ and app/ only, and
  // supabase/functions/shared-library/index.ts DOES filter `is null` on that column, on both the
  // series and the entry — so this assertion goes red the day the walk grows to cover
  // supabase/functions/. Widen it and you must except that file or change it; the name said
  // "nothing" until 2026-12-14 and that was never true of the whole repo.
  it('no query filters on deleted_at', () => {
    for (const [path, source] of sources) {
      expect([path, source.includes("'deleted_at'")]).toEqual([path, false]);
    }
  });
});

describe('the cache exposes only the forms that are called', () => {
  // Plan 9 step 2 replaced the per-anime recommendation loop with a bulk read and left the
  // singular behind. Same for the image-only entry fetch, which getEntryPreview replaced.
  it('has no singular recommendations fetch and no image-only entry fetch', () => {
    expect(read('src/repositories/apiCache.ts')).not.toMatch(/getAnimeRecommendationsCached\(/);
    for (const [path, source] of sources) {
      expect([path, source.includes('getEntryImageUrl')]).toEqual([path, false]);
    }
  });
});
