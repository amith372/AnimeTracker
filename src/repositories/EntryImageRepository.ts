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

export async function getEntryPreview(malId: number): Promise<EntryPreview> {
  try {
    const detail = await getAnimeDetailCached(malId);
    return {
      imageUrl: detail.main_picture?.large ?? detail.main_picture?.medium ?? null,
      synopsis: detail.synopsis?.trim() || null,
    };
  } catch {
    return { imageUrl: null, synopsis: null };
  }
}
