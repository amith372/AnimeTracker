// The net for the bug owed check B found on 2026-11-13: **the client never wrote `api_cache` at
// all**, from plan 19 until that date.
//
// Both write-backs in `src/repositories/apiCache.ts` read
// `void supabase.from('api_cache').upsert(...)`. A postgrest-js builder is a **lazy thenable** —
// it issues its `fetch` inside `then()` (postgrest-js 2.112.2, `src/PostgrestBuilder.ts`) — so a
// bare `void` on one never sends the request. Nothing failed: reads missed, writes vanished, and
// the only symptom was a screen that was merely slow. Every row that has ever been in that table
// was written by the Edge Function half, which `await`s.
//
// `__tests__/apiCacheKeyShape.test.ts` could not have caught it: that asserts the *shape of the
// key string*, and this bug is about whether a request leaves the process at all. So this file
// asserts the one thing a source read cannot — that `then` is actually reached on the builder the
// write-back creates, for both the single and the bulk path.
//
// The fake client below is deliberately lazy in the same way the real one is: `upsert()` returns
// an object that does nothing until `then` is called on it, and records when that happens. If the
// `.then(...)` in apiCache.ts is ever dropped, `issued` stays false and both tests here fail —
// checked by mutation, not assumed (reverting one site to a bare `void` fails exactly one test).
/// <reference types="node" />

/** Every upsert the code under test built, and whether each was ever executed. */
const upserts: { rows: unknown; issued: boolean }[] = [];

/** A stand-in for the real client: the read always misses, and the write is a lazy thenable. */
const fakeClient = {
  from() {
    return {
      // The single read path: .select().eq().maybeSingle(), awaited.
      select() {
        return {
          eq() {
            return { maybeSingle: async () => ({ data: null }) };
          },
          // The bulk read path: .select().in(), awaited.
          in: async () => ({ data: [] }),
        };
      },
      upsert(rows: unknown) {
        const record = { rows, issued: false };
        upserts.push(record);
        return {
          then(onFulfilled?: () => void) {
            // Executing is exactly what the real builder does here, and what `void` alone skipped.
            record.issued = true;
            onFulfilled?.();
            return Promise.resolve();
          },
        };
      },
    };
  },
};

jest.mock('@/account/supabaseClient', () => ({
  supabase: fakeClient,
  isSupabaseConfigured: true,
}));

import { getAnimeDetailCachedMany, getBrowsePageCached } from '@/repositories/apiCache';

beforeEach(() => {
  upserts.length = 0;
});

describe('the api_cache write-back actually leaves the process', () => {
  it('issues the single-key write after a miss (cached)', async () => {
    await getBrowsePageCached({ kind: 'RANKING', rankingType: 'all' }, 0, async () => [
      { id: 1, title: 'A' } as never,
    ]);

    expect(upserts).toHaveLength(1);
    // The assertion that would have caught the bug: built is not sent.
    expect(upserts[0].issued).toBe(true);
    expect(upserts[0].rows).toMatchObject({ key: 'browse:v1:ranking:all:0' });
  });

  it('issues the bulk write after a miss (cachedMany)', async () => {
    // No fetcher argument: cachedManyByMalId closes over the real getAnimeDetail, which is why
    // malDataApi is mocked at the bottom of this file.
    await getAnimeDetailCachedMany([11, 22], { concurrency: 2 });

    expect(upserts).toHaveLength(1);
    expect(upserts[0].issued).toBe(true);
    expect(upserts[0].rows).toEqual([
      { key: 'detail:v5:11', json: { id: 11 } },
      { key: 'detail:v5:22', json: { id: 22 } },
    ]);
  });
});

jest.mock('@/api/malDataApi', () => ({
  getAnimeDetail: async (id: number) => ({ id }),
  getAnimeRecommendations: async (id: number) => ({ id }),
}));
