// What may be written to disk — plan 19 step 3 / prd/9, signed off 2026-11-07.
//
// The first half runs the **real** keys from `queryClient.ts` through the real predicate, rather
// than key literals written out here. That matters more than it usually would: if `libraryKeys.share`
// were ever restructured, a test asserting the literal `['library', uid, 'share']` would keep
// passing while the thing it protects had moved. Driving the registry's own functions through the
// predicate cannot drift from it.
//
// It is tested at all because every mistake here is silent. Persisting one query too many does not
// throw; it writes someone's share link to a shared device's disk, which prd/9 calls the sharpest
// failure mode in the PRD, and the app looks and behaves exactly the same either way.
//
// The second half reads source, for the wiring no unit test reaches: the provider at the app root,
// the sign-out delete, and the try/catch around storage that stops an unreadable disk from taking
// the whole app down on startup.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  PERSISTED_CACHE_VERSION,
  PERSISTED_MAX_AGE_MS,
  shouldPersistQueryKey,
} from '@/domain/persistedQueries';
import { discoverKeys, libraryKeys } from '@/repositories/queryClient';

/** A real Supabase `auth.uid()` shape, so nothing passes by accident of a short string. */
const UID = '4f6c1e92-7b3a-4d10-9c52-0ab1d7e8f334';
/** A second account signing in on the same device — the case the allowlist exists for. */
const OTHER_UID = 'c1d2e3f4-5a6b-7c8d-9e0f-1a2b3c4d5e6f';

describe('exactly two kinds of query reach the disk', () => {
  test('the library and its meta row, which is what a cold start blocks on', () => {
    expect(shouldPersistQueryKey(libraryKeys.library(UID))).toBe(true);
    expect(shouldPersistQueryKey(libraryKeys.meta(UID))).toBe(true);
  });

  test('the share link does not, which is the one prd/9 leads with', () => {
    // "A share URL left in the cache after another account signs in on the same device would offer
    // one person a copy button for someone else's link" — queryClient.ts's own comment. Nothing
    // about it is slow and it is read only when a dialog opens, so there is nothing to trade away.
    expect(shouldPersistQueryKey(libraryKeys.share(UID))).toBe(false);
  });

  test('the taste profile and the stored "For you" list do not', () => {
    // Both are already durable in Postgres (`taste_profiles`, `recommendation_lists`) under a
    // fingerprint this file knows nothing about, so a disk copy would duplicate a store that is
    // already the source of truth — and the taste profile is, per CLAUDE.md, "the most personal
    // thing the app stores".
    expect(shouldPersistQueryKey(libraryKeys.taste(UID))).toBe(false);
    expect(shouldPersistQueryKey(libraryKeys.recommendations(UID))).toBe(false);
  });

  test('the prefix sign-out matches on is not itself a query', () => {
    // `['library']` is what `removeQueries` is given; no query is keyed by it.
    expect(shouldPersistQueryKey(libraryKeys.root)).toBe(false);
  });

  test("Discover's rows do not, account-free though they are", () => {
    // Not a leak risk — MyAnimeList catalogue data, identical for every account (plan 19 step 2) —
    // but already covered server-side by the shared `api_cache` table, which is the half that
    // survives a reload. On disk twice for one benefit.
    expect(shouldPersistQueryKey(discoverKeys.results({ kind: 'RANKING', rankingType: 'all' }))).toBe(false);
    expect(shouldPersistQueryKey(discoverKeys.results({ kind: 'SEASON', year: 2026, season: 'fall' }, 10))).toBe(false);
    expect(shouldPersistQueryKey(discoverKeys.idle)).toBe(false);
  });

  test("someone else's shared library does not", () => {
    // Read by a viewer with no account, on a page designed to ask for nothing and record nothing.
    // Writing it to this device's disk is the one thing that page must never do.
    //
    // The one key here written as a literal rather than driven through its own function:
    // `SharedLibraryRepository.ts` reaches AsyncStorage through the Supabase client and cannot be
    // imported under Jest. Its shape is pinned against the source below instead, so the literal
    // cannot drift from the real key.
    expect(shouldPersistQueryKey(['shared-library', 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6'])).toBe(false);
  });
});

describe('a key that is not an account does not qualify', () => {
  test("the signed-out placeholder is excluded", () => {
    // Four hooks key by `userId ?? 'anonymous'` when there is no session. It is not an account and
    // holds nothing worth painting, and persisting it would put a placeholder on disk under a name
    // every signed-out device shares.
    expect(shouldPersistQueryKey(libraryKeys.library('anonymous'))).toBe(false);
    expect(shouldPersistQueryKey(libraryKeys.meta('anonymous'))).toBe(false);
  });

  test('a missing, empty or non-string account id is excluded', () => {
    expect(shouldPersistQueryKey([])).toBe(false);
    expect(shouldPersistQueryKey(['library'])).toBe(false);
    expect(shouldPersistQueryKey(['library', ''])).toBe(false);
    expect(shouldPersistQueryKey(['library', undefined])).toBe(false);
    expect(shouldPersistQueryKey(['library', 42])).toBe(false);
  });

  test('a deeper key under an account is excluded, whatever it is called', () => {
    // The allowlist is positive: a key added under `['library', userId, ...]` tomorrow is excluded
    // until someone comes here and says otherwise. That is the direction the default has to fail
    // in — a new per-account query silently inheriting disk persistence is how the share link
    // would have ended up there.
    expect(shouldPersistQueryKey(['library', UID, 'something-new'])).toBe(false);
    expect(shouldPersistQueryKey(['library', UID, 'meta', 'deeper'])).toBe(false);
  });

  test('two accounts never produce the same key', () => {
    // The structural reason a blob left on disk cannot be read by the next person to sign in: the
    // userId is in the key, so account B asks a different question and gets a miss.
    expect(libraryKeys.library(UID)).not.toEqual(libraryKeys.library(OTHER_UID));
    expect(shouldPersistQueryKey(libraryKeys.library(OTHER_UID))).toBe(true);
  });
});

describe('the two constants, derived rather than read off the code', () => {
  test('the bound is 24 hours', () => {
    // prd/9 q3, answered 2026-11-07. 24 x 60 x 60 x 1000 on paper.
    expect(PERSISTED_MAX_AGE_MS).toBe(86_400_000);
  });

  test('there is a version to bump', () => {
    // The `api_cache` hazard in CLAUDE.md's Conventions, in a second place: an old blob is still
    // valid JSON, so a changed `Series` shape would read `undefined` through this version's code
    // for one launch. The value itself does not matter; having one, and bumping it, does.
    expect(typeof PERSISTED_CACHE_VERSION).toBe('string');
    expect(PERSISTED_CACHE_VERSION.length).toBeGreaterThan(0);
  });
});

describe('the wiring, read as source', () => {
  const repoRoot = join(__dirname, '..');
  const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');
  const persister = read('src/repositories/queryPersister.ts');
  const layout = read('app/_layout.tsx');
  const realtime = read('src/repositories/realtime.ts');

  test('the app root uses the persisting provider, and holds no policy of its own', () => {
    expect(layout).toContain('<PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>');
    expect(layout).toContain('</PersistQueryClientProvider>');
    // The old provider is gone rather than nested inside the new one, which would restore nothing.
    expect(layout).not.toMatch(/<QueryClientProvider/);
    // And the options come from the repository, not from an object written out here: a maxAge or a
    // dehydrate predicate inlined in the layout is one nobody would think to look for.
    expect(layout).not.toContain('maxAge');
    expect(layout).not.toContain('shouldDehydrateQuery');
  });

  test('a pending or failed query is never written as though it were data', () => {
    // Overriding `shouldDehydrateQuery` replaces TanStack's own check, so dropping this `&&` would
    // persist an error state and paint it on the next launch. Both halves, in one expression.
    expect(persister).toMatch(
      /return defaultShouldDehydrateQuery\(query\) && shouldPersistQueryKey\(query\.queryKey\);/,
    );
  });

  test('every storage call is wrapped, so unreadable storage is a cache miss and not a blank app', () => {
    // prd/9's edge case: AsyncStorage can be unavailable or throw — a private window, cleared site
    // data — and a throw out of `getItem` during restore would take the provider down on startup.
    const bodies = [...persister.matchAll(/(getItem|setItem|removeItem): async[\s\S]*?\n  \},/g)];
    expect(bodies).toHaveLength(3);
    for (const [body] of bodies) {
      expect(body).toContain('try {');
      expect(body).toContain('} catch {');
    }
  });

  test('sign-out deletes the persisted copy too', () => {
    // Beside the in-memory `removeQueries`, in the same branch. Belt-and-braces rather than the
    // protection — the allowlist is that — but it is what stops one account's library sitting at
    // rest on a shared device after they sign out.
    const purge = realtime.slice(realtime.indexOf('if (!userId) {'));
    const branch = purge.slice(0, purge.indexOf('return;'));
    expect(branch).toContain('removeQueries({ queryKey: libraryKeys.root })');
    expect(branch).toContain('clearPersistedQueries()');
  });

  test("the shared-library key is still the shape the literal above assumes", () => {
    // Pins the one key the first half could not import. If this root is ever renamed, the literal
    // up there stops describing anything and this is what says so.
    expect(read('src/repositories/SharedLibraryRepository.ts')).toContain(
      "export const sharedLibraryKey = (slug: string) => ['shared-library', slug] as const;",
    );
  });

  test('one code path for both platforms', () => {
    // prd/9 q4, answered "both" 2026-11-07. AsyncStorage already backs web (localStorage) and
    // native, so a `Platform.OS` branch here would be more code for less behaviour.
    expect(persister).not.toContain('Platform');
  });
});
