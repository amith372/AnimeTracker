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
// write-back creates.
//
// **NARROWED BY PLAN 61 STEP 5, and the narrowing is the point rather than a concession**
// (prd/47 finding 11). `detail:` and `recs:` are now written by the Edge Function that made the MAL
// call, and RLS refuses them to `authenticated` — so the bulk assertion that used to live here
// would have been asserting nothing at all. In its place, **the same two call sites now assert the
// opposite invariant**: that the client issues no write for a server-authored key space. That is a
// stronger claim than its absence, because the failure it guards is silent — the write-back
// swallows both outcomes, so a client write left in after the policy change fails on every call and
// reports nothing, which is the 2026-11-13 bug re-created on purpose.
//
// The lazy-thenable property still has a live witness in `browse:`, which is still client-written
// (its payload is an envelope strip, and `resolve:` beside it is client-*derived* and cannot move
// server-side at all — see src/repositories/apiCache.ts).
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

import {
  getAnimeDetailCached,
  getAnimeDetailCachedMany,
  getAnimeRecommendationsCachedMany,
  getBrowsePageCached,
} from '@/repositories/apiCache';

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

});

describe('the client never writes a key space the Edge Function authors', () => {
  // No fetcher argument on any of these: the wrappers close over the real getAnimeDetail /
  // getAnimeRecommendations, which is why malDataApi is mocked at the bottom of this file. Each
  // call below is a guaranteed cache MISS (the fake client's read always misses), so every one of
  // them would have built and issued an upsert before plan 61 step 5.
  it('issues nothing for a bulk detail read', async () => {
    await getAnimeDetailCachedMany([11, 22], { concurrency: 2 });
    expect(upserts).toHaveLength(0);
  });

  it('issues nothing for a bulk recommendations read', async () => {
    await getAnimeRecommendationsCachedMany([33], { concurrency: 1 });
    expect(upserts).toHaveLength(0);
  });

  it('issues nothing for the single detail read either', async () => {
    // The single form goes through `cached()`, which still writes for browse:/resolve: — so this
    // one is about the `serverAuthored` flag being set on that call site, not about a deleted
    // write-back. The two mechanisms differ and both have to hold.
    await getAnimeDetailCached(44);
    expect(upserts).toHaveLength(0);
  });
});

jest.mock('@/api/malDataApi', () => ({
  getAnimeDetail: async (id: number) => ({ id }),
  getAnimeRecommendations: async (id: number) => ({ id }),
}));
