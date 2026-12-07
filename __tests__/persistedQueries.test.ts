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
import type { Series, SeriesEntry } from '@/domain/series';
import type { LibraryMeta } from '@/repositories/AnimeRepository';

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
    // already the source of truth — and the taste profile is, per SPECS.md, "the most personal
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
    //
    // This assertion is deliberately that weak, and it is not the guard: the shape drifted once
    // under it (plan 40 step 3, 2026-11-25) with nothing red. What catches that is the key pin two
    // describes down, which fails the TYPECHECK rather than this suite.
    expect(typeof PERSISTED_CACHE_VERSION).toBe('string');
    expect(PERSISTED_CACHE_VERSION.length).toBeGreaterThan(0);
  });
});

describe('the two persisted shapes, pinned at compile time', () => {
  // Plan 77 / prd/63. `PERSISTED_CACHE_VERSION` was held by a comment telling the next person to
  // bump it — and on 2026-11-25 (`7db10ea`, plan 40 step 3) `dropReason: DropReason | null` became
  // `dropReasons: DropReason[]`, a rename AND a retype in one commit, eighteen days after v1 was
  // set, with no bump. A renamed field is the worst case of this hazard: an old blob holds no
  // `dropReasons` key at all, so it reads `undefined`, and three of its four readers call
  // `.includes` on it. The exposure closed by itself (PERSISTED_MAX_AGE_MS discards any blob over
  // 24 hours old, so the window was about a day wide) — which is why the guard below is the cheap
  // kind rather than a golden-fixture hash.
  //
  // **The mechanism is the TYPE, not these assertions.** Each `Record<keyof T, true>` literal must
  // name every key of its shape exactly once: add a field to `Series` and `npx tsc --noEmit` fails
  // with the field named as missing here; remove or rename one and it fails naming the leftover as
  // an excess property. The `expect`s underneath only pin the three counts, which are derived from
  // the types on paper (prd/63 finding 7) and not read off what the literals produced.
  //
  // **It fires on an ADDED field too, which prd/63 criterion 3 says is acceptable and is stated
  // rather than glossed**: an added *optional* field needs no bump (an old blob is still correct
  // under the new shape), so the right answer to that typecheck failure is sometimes "add the key
  // here and do not touch the version". A failure here is a prompt to decide, not an instruction
  // to bump. Two classes must NOT reach it at all: `status` is derived rather than stored, so
  // changing `deriveSeriesStatus` changes values and not shape, and a type that widens compatibly
  // (`string` -> `string | null`) leaves every old blob valid.

  /** `Series` — 14 fields, counted off `src/domain/series.ts`. */
  const SERIES_KEYS: Record<keyof Series, true> = {
    id: true,
    title: true,
    coverUrl: true,
    genres: true,
    rootMalId: true,
    type: true,
    manualStatus: true,
    status: true,
    entries: true,
    newSeasonAvailable: true,
    newSeasonAiredAtEpochMillis: true,
    liked: true,
    dropReasons: true,
    reconcileReviewedAtEpochMillis: true,
  };

  /** `SeriesEntry` — 9 fields. Nested inside `Series.entries`, so it is persisted with it. */
  const SERIES_ENTRY_KEYS: Record<keyof SeriesEntry, true> = {
    id: true,
    malId: true,
    kind: true,
    orderIndex: true,
    title: true,
    episodeCount: true,
    watchState: true,
    airingStatus: true,
    watchedArcKeys: true,
  };

  /** `LibraryMeta` — 3 fields, the SECOND persisted shape, which the constant's comment omitted
   *  until this plan. `privacyNoticeVersion` is the third, added by plan 49 step 6 — and that is
   *  the one shape change in this repo's history that DID bump the version, which is what the
   *  guard is for. */
  const LIBRARY_META_KEYS: Record<keyof LibraryMeta, true> = {
    initialImportCompletedAt: true,
    privacyConsentedAt: true,
    privacyNoticeVersion: true,
  };

  test('the library blob is 14 fields per series and 9 per entry', () => {
    expect(Object.keys(SERIES_KEYS)).toHaveLength(14);
    expect(Object.keys(SERIES_ENTRY_KEYS)).toHaveLength(9);
  });

  test('the meta blob is 3 fields, and it is persisted too', () => {
    // Both keys are on the allowlist above, so both shapes ride the one version segment: the meta
    // row can drift on its own, and a bump for either discards the pair.
    expect(Object.keys(LIBRARY_META_KEYS)).toHaveLength(3);
    expect(shouldPersistQueryKey(libraryKeys.meta(UID))).toBe(true);
  });

  test('dropReasons is a set, and the single-value spelling it replaced does not typecheck', () => {
    // The retype class, which the key pin above cannot see: `dropReasons` could be renamed back to
    // the same name with a different type and every `Record<keyof T, true>` would stay green. This
    // is the exact mutation that happened in reverse, so it is the one retype worth asserting.
    //
    // The guard is the directive, not the `expect`: revert the field to `DropReason | null` and
    // the literal below starts typechecking, which makes the `@ts-expect-error` unused — an error
    // in its own right ("Unused '@ts-expect-error' directive"). Jest cannot see any of that, so
    // `npx tsc --noEmit` is this assertion's real gate.
    // @ts-expect-error — a single code is not a set; see the commit above for when it was.
    const reverted: Pick<Series, 'dropReasons'> = { dropReasons: 'TOO_LONG' };
    expect(reverted).toBeDefined();

    // And the live spelling, at runtime, so a reader of this file sees what the shape is.
    const canonical: Pick<Series, 'dropReasons'> = { dropReasons: ['TOO_LONG', 'LOST_INTEREST'] };
    expect(Array.isArray(canonical.dropReasons)).toBe(true);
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
