// A single season/movie's own cover art, for the Series Detail screen's title-tap popup. No new
// cache table needed — getAnimeDetailCached already fetches+caches `main_picture` as part of its
// normal detail fetch (30-day TTL, shared Postgres table, see apiCache.ts), and that field has
// been part of its field set since before this repository existed, so no DETAIL_CACHE_VERSION
// bump either.
import { getAnimeDetailCached } from './apiCache';

/** Cover art *and* summary for one season/movie, for the title-tap popup. Both fields come from the
 * same cached detail response, so this is deliberately one call rather than an image fetch and a
 * synopsis fetch back to back — those would be two round trips to the shared api_cache table for
 * data that arrives together. Each half is independently nullable: MAL genuinely omits a synopsis
 * for many individual seasons.
 *
 * The image-only function this replaced was deleted 2026-10-23, having survived since this one
 * took over as nothing but the name in the sentence above. */
export interface EntryPreview {
  imageUrl: string | null;
  synopsis: string | null;
}

/** Throws on failure, and that is the point of the function.
 *
 * It used to `catch` everything and return `{ imageUrl: null, synopsis: null }` — byte-identical to
 * a *successful* fetch of a season MAL has no synopsis for, which is a real and common case. So the
 * dialog that consumes this printed "No summary available for this one.", the app's wording for a
 * genuine MAL absence, about a request that had failed: a 429, the proxy's 20 s timeout, a revoked
 * `MAL_CLIENT_ID` and an unreachable network all presented as a confident fact about the show. The
 * caller could not tell them apart because the two were the same value.
 *
 * Re-throwing is the contract `__tests__/writeFailuresReported.test.ts`'s header already states for
 * this layer — "repositories re-throw by contract… the screen is where a failure either becomes
 * words or becomes nothing" — and the authority is the guardrail the twin swallow quoted in its own
 * defence: CLAUDE.md guardrail #5 is two clauses, "without crashing" *and* "surface a retry", and a
 * swallowed failure satisfies the first by making the second impossible. The caller now words it
 * through `userFacingMessage` and offers that retry (prd/57 q5, settled by verification). */
export async function getEntryPreview(malId: number): Promise<EntryPreview> {
  const detail = await getAnimeDetailCached(malId);
  return {
    imageUrl: detail.main_picture?.large ?? detail.main_picture?.medium ?? null,
    synopsis: detail.synopsis?.trim() || null,
  };
}
