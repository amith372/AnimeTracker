// Discover's results on TanStack Query — plan 19 step 2 / prd/9.
//
// Two halves, for two different reasons.
//
// The first is a real unit test: `discoverKeys` is a pure function and lives in
// `src/repositories/queryClient.ts` precisely so it can be imported here — `DiscoverRepository.ts`
// itself cannot be, since it reaches AsyncStorage through the Supabase client. A cache key is the
// one part of this step whose mistakes are all silent: the wrong key does not throw, it serves the
// wrong rows or re-fetches rows it already had, and both look like the app working.
//
// The second half reads the repository's source, like `__tests__/shareRepository.test.ts`, for the
// properties a render cannot show: that a failure is thrown rather than returned as an empty
// category, and that this query opts out of the client-wide automatic retry.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { hashKey } from '@tanstack/react-query';
import { discoverKeys, libraryKeys } from '@/repositories/queryClient';

/** The three queries the Discover home screen actually issues, written out rather than built. */
const RANKING = { kind: 'RANKING', rankingType: 'all' } as const;
const THIS_SEASON = { kind: 'SEASON', year: 2026, season: 'fall' } as const;
const NEXT_SEASON = { kind: 'SEASON', year: 2026, season: 'winter' } as const;
/** The preview rows' limit — `PREVIEW_FETCH_COUNT` in app/(tabs)/discover.tsx. */
const PREVIEW = 10;

describe('a Discover key addresses exactly one fetch', () => {
  test('the key is the one written on paper', () => {
    // Derived from the function's rule, not from what it returned: a root segment, then the
    // nodeLimit (or 'all' when there is none), then the query itself.
    expect(discoverKeys.results(RANKING, PREVIEW)).toEqual(['discover', 10, RANKING]);
    expect(discoverKeys.results(RANKING)).toEqual(['discover', 'all', RANKING]);
  });

  test('the preview row and the View All grid do not share an entry', () => {
    // The row that asks for ten and the grid that asks for everything must not be served from one
    // another: a grid reading the preview's entry would be permanently capped at ten results, with
    // nothing to show that anything was missing. This is the whole reason nodeLimit is in the key.
    expect(hashKey(discoverKeys.results(RANKING, PREVIEW))).not.toBe(hashKey(discoverKeys.results(RANKING)));
  });

  test('two different queries are two different entries', () => {
    // "Airing this season" and "Coming next season" differ only by a field inside the query
    // object, so a key that stringified only `kind` would serve one row's results to both.
    expect(hashKey(discoverKeys.results(THIS_SEASON))).not.toBe(hashKey(discoverKeys.results(NEXT_SEASON)));
    expect(hashKey(discoverKeys.results(RANKING))).not.toBe(hashKey(discoverKeys.results(THIS_SEASON)));
  });

  test('the same query twice is the same entry, whatever order its fields are in', () => {
    // The property that let a structural key replace a hand-rolled `JSON.stringify(query)`:
    // TanStack sorts object keys before hashing. Without it, one object literal written
    // `{ kind, year, season }` and another written `{ year, season, kind }` would be two cache
    // entries for one fetch — and since both would *work*, the only symptom would be Discover
    // quietly asking MyAnimeList twice for the same season.
    const sameFieldsReordered = { season: 'fall', kind: 'SEASON', year: 2026 } as const;
    expect(hashKey(discoverKeys.results(sameFieldsReordered))).toBe(hashKey(discoverKeys.results(THIS_SEASON)));
  });

  test('an idle hook has an address of its own, and it is not a query', () => {
    // An empty search box must not land on any real query's entry — it would read that query's
    // results as its own.
    for (const query of [RANKING, THIS_SEASON, NEXT_SEASON]) {
      expect(hashKey(discoverKeys.idle)).not.toBe(hashKey(discoverKeys.results(query)));
      expect(hashKey(discoverKeys.idle)).not.toBe(hashKey(discoverKeys.results(query, PREVIEW)));
    }
  });
});

describe('sign-out does not wipe the catalogue, and cannot leak an account', () => {
  test('Discover sits outside the root sign-out clears', () => {
    // `realtime.ts` calls `removeQueries({ queryKey: libraryKeys.root })` on sign-out. These rows
    // are MyAnimeList catalogue data, identical for every account, so they are deliberately out of
    // its reach — the next account gets warm rows instead of another pass over MAL's servers.
    // Asserted as "the first segment differs" because that prefix is exactly what removeQueries
    // matches on.
    expect(discoverKeys.root[0]).not.toBe(libraryKeys.root[0]);
    expect(discoverKeys.results(RANKING)[0]).toBe(discoverKeys.root[0]);
    expect(discoverKeys.results(RANKING, PREVIEW)[0]).toBe(discoverKeys.root[0]);
    expect(discoverKeys.idle[0]).toBe(discoverKeys.root[0]);
  });

  test('no key carries a user id, because nothing per-account is in the payload', () => {
    // The safety argument for the line above, and the thing that would make it wrong: the moment a
    // cached Discover payload held anything about one account, leaving it in place across a
    // sign-out would be a leak rather than a saving. The tracked-id filter is the only
    // per-account part of that screen and is applied after the cache, never inside it.
    // Three segments for a real query — root, nodeLimit, query — and two for idle. Stated so a
    // fourth segment carrying an account id would have to be added here before it could be added
    // there.
    expect(discoverKeys.results(RANKING)).toHaveLength(3);
    expect(discoverKeys.results(THIS_SEASON, PREVIEW)).toHaveLength(3);
    expect(discoverKeys.idle).toHaveLength(2);
    for (const key of [discoverKeys.results(RANKING), discoverKeys.results(THIS_SEASON, PREVIEW), discoverKeys.idle]) {
      expect(hashKey(key)).not.toMatch(/user|account|uid/i);
    }
  });
});

describe('the repository, read as source', () => {
  const repository = readFileSync(join(__dirname, '..', 'src', 'repositories', 'DiscoverRepository.ts'), 'utf8');

  test('a failed Discover query throws rather than resolving to an empty list', () => {
    // `runDiscoverQuery` reports a failure through its progress callback and resolves anyway —
    // `null` for a broken list call, and `{ series: [] }` when the list arrived but every detail
    // call failed. Neither is distinguishable from "MyAnimeList has nothing" in the return value,
    // so an outage would render as an empty category with no message and no retry. The rethrow is
    // what makes it an error state, and it cannot be reached from a test without a live MAL.
    const page = repository.slice(repository.indexOf('async function fetchDiscoverPage'));
    const body = page.slice(0, page.indexOf('\n}\n'));
    expect(body).toMatch(/case 'FAILED':\s*\n\s*failure = progress\.message;/);
    expect(body).toContain('if (failure !== null) throw new Error(failure);');
  });

  test('the Discover query opts out of the client-wide automatic retry', () => {
    // `queryClient.ts` sets `retry: 1` for every query. Inherited here it would silently re-run
    // this entire pipeline on any failure — a list call plus one /anime/{id} per result plus the
    // closure expansion, dozens of requests — to redo something that just failed. That is
    // guardrail #3's "never hammer endpoints in tight loops", and the user would see only a
    // slightly slower error. The retry on this screen is a button.
    const hook = repository.slice(repository.indexOf('export function useDiscoverResults'));
    const options = hook.slice(hook.indexOf('useQuery({'), hook.indexOf('});'));
    expect(options).toContain('retry: false');
    // And the button is still wired to a real refetch, not left as a no-op by the rewrite.
    expect(hook).toContain('const retry = result.refetch;');
  });

  test('the tracked filter runs outside the query, not inside the queryFn', () => {
    // Two things depend on this. A show added from this very screen disappears from the list with
    // no refetch and no MAL call; and the cached payload stays account-free, which is what makes
    // the sign-out exemption above safe. Pinned by position: the filter must come after the
    // useQuery call, never within the queryFn passed to it.
    const hook = repository.slice(repository.indexOf('export function useDiscoverResults'));
    const queryFnStart = hook.indexOf('queryFn:');
    const queryFnEnd = hook.indexOf('});', queryFnStart);
    const filter = hook.indexOf('isNotTracked(s, tracked)');
    expect(queryFnStart).toBeGreaterThan(-1);
    expect(filter).toBeGreaterThan(queryFnEnd);
  });
});
