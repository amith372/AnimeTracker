// Fetches the signed-in user's MAL list, and (separately) batches of anime details — server-side,
// because the list read needs the user's own bearer token, which never leaves the server.
//
// Two phases rather than one all-in-one call, so the client can render real progress. A single
// opaque call left the reconcile screen sitting on "Fetching your MyAnimeList..." for the whole
// import with no way to report how far along it was; the client now asks for details in batches and
// counts them (see src/repositories/ImportRepository.ts). Streaming progress back over one request
// was the alternative, but React Native's fetch has no dependable streaming support, so it would
// have worked on web and silently not on Android.
//
//  - phase 'list'    -> the user's whole animelist (authed, paginated).
//  - phase 'details' -> anime/{id} details for a batch of ids (cache-first, public MAL endpoint).
//
// Grouping (groupIntoSeries) and the relation-closure bookkeeping that decides *which* ids to ask
// for next both stay client-side in src/domain/ + ImportRepository — this function only ever
// answers "give me these DTOs" (see CLAUDE.md's "Edge Functions are proxies" rule).
import { getRequestUserId } from '../_shared/supabaseAdmin.ts';
import { getValidMalAccessToken } from '../_shared/malAuth.ts';
import { malGetAuthed, malGetUrlAuthed, malGetPublic } from '../_shared/malProxy.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';
import { readCachedDetails, writeCachedDetails } from '../_shared/apiCache.ts';
import {
  DETAIL_CONCURRENCY,
  LIST_PAGE_LIMIT,
  MAX_IDS_PER_REQUEST,
  MAX_LIST_PAGES,
} from '../_shared/importBudget.ts';

// **Every bound this function works to is derived in `_shared/importBudget.ts`, not here** — plan 79
// steps 3 and 4 / prd/65. It used to declare two of them locally: `DETAIL_CONCURRENCY = 10` under
// "modest on purpose (guardrail #3)", which is still true and still why it is not raised, and
// `MAX_IDS_PER_REQUEST = 100` under "the client batches to well under this anyway", **which was the
// whole of its derivation and was wrong by construction**: ten waves of ten concurrent requests, each
// able to run to malProxy's 20 s cap, is 200 s against a 150 s response deadline. The cap is 50 now
// and the arithmetic that says why is a module a test can execute, because a comment cannot fail.

/**
 * What the `list` phase answers when the user's list needs more pages than the budget allows.
 *
 * **Worded for the user and returned at 413, not 500** — `src/repositories/errorMessage.ts`'s
 * convention is that the status is the tag: a branch that *decided* something went wrong words its
 * own sentence and picks a deliberate status, and 500 is the one status the client throws away in
 * favour of its generic fallback. So this sentence reaching the screen depends on the status beside
 * it, which is the defect plan 59 and plan 55 both traced from the other end.
 *
 * q3 (a) — fail honestly. The entry count is derived rather than written out, so it cannot go stale
 * if either constant moves. It says what happened and what did not happen; it does not blame the
 * user's list for being unreasonable (a 5,000-entry library is not), and it does not offer a retry,
 * because retrying reads the same list again.
 */
const LIST_TOO_LONG_MESSAGE = `This app can import up to ${MAX_LIST_PAGES * LIST_PAGE_LIMIT} entries in one go, and your MyAnimeList list is longer than that. Nothing was imported, and nothing on MyAnimeList was changed.`;

/** Thrown by `fetchWholeList` when the page budget is spent, so the handler can answer with the
 *  sentence above instead of letting it reach the catch-all's developer text at 500. A class rather
 *  than a sentinel string because the handler has to tell it from every other failure of the same
 *  call, and `describeError` would flatten them all into one 500. */
class ListPageBudgetExceeded extends Error {
  constructor() {
    super(`list exceeded ${MAX_LIST_PAGES} pages`);
    this.name = 'ListPageBudgetExceeded';
  }
}

interface AnimeNodeDto { id: number; title: string }
interface AnimeListEntryDto { node: AnimeNodeDto; list_status: { status: string } }
interface AnimeListResponseDto { data: AnimeListEntryDto[]; paging: { next?: string | null } }
interface AnimeDetailDto {
  id: number;
  title: string;
  media_type: string;
  related_anime?: { node: AnimeNodeDto; relation_type: string }[];
  [key: string]: unknown;
}

async function mapWithConcurrency<T, R>(items: T[], concurrency: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

// Must stay byte-identical to mal-anime-detail's DETAIL_FIELDS — that's what lets both share the
// same api_cache rows (see _shared/apiCache.ts).
const DETAIL_FIELDS = 'related_anime,media_type,num_episodes,genres,main_picture,title,alternative_titles,status,start_season,mean,synopsis,studios,source,num_list_users';

/**
 * The user's whole MAL list, following `paging.next` to the end — **or to the page budget, whichever
 * comes first** (plan 79 step 4 / prd/65 q3 (a)).
 *
 * **`limit` must keep being passed explicitly.** 1000 is the documented *maximum* for
 * `users/{user_name}/animelist` (plan 79 step 0 read it: `docs/research/mal-api-v2-fields.md`
 * Appendix A1), and the documented *default* is 100 — on that path as on every other. So dropping
 * this parameter would multiply the page count by ten with no error anywhere, and
 * `MAX_LIST_PAGES`, which is derived against a full page, would stop being true.
 * `__tests__/importBudget.test.ts` pins the number sent here against the one the budget assumes.
 *
 * **Why a budget at all, when five pages is 5,000 entries.** The loop had no bound of any kind: not a
 * page count, not an elapsed-time budget, nothing — each page capped at 20 s individually and at
 * nothing collectively. Eight slow-but-not-timing-out pages exhaust the whole 150 s on their own, and
 * what the caller gets then is a 504 with an **empty body**, which the import screen renders as its
 * generic fallback. The budget converts that into one true sentence.
 *
 * **It throws rather than returning what it has** (criterion 6, edge case 1): a partial list shaped
 * like a whole one is the worst available outcome, because the import writes what it is given and the
 * user's missing shows then look like shows they never had.
 */
async function fetchWholeList(accessToken: string): Promise<AnimeListEntryDto[]> {
  const entries: AnimeListEntryDto[] = [];
  let page = await malGetAuthed<AnimeListResponseDto>(accessToken, 'users/@me/animelist', {
    fields: 'list_status,num_episodes,media_type',
    limit: LIST_PAGE_LIMIT,
  });
  entries.push(...page.data);
  // Counts pages *read*, starting at one for the request above, so the comparison is against the
  // same quantity the budget is derived from.
  let pagesRead = 1;
  while (page.paging.next) {
    if (pagesRead >= MAX_LIST_PAGES) throw new ListPageBudgetExceeded();
    page = await malGetUrlAuthed<AnimeListResponseDto>(accessToken, page.paging.next);
    entries.push(...page.data);
    pagesRead++;
  }
  return entries;
}

/**
 * Strips a detail DTO down to what the import actually consumes (groupIntoSeries + the
 * DTO->ReconcileSeries mapping in src/repositories/ImportRepository.ts). Notably drops `synopsis`,
 * usually the single largest field, and `start_season` — an import can pull several hundred of
 * these, so shipping fields nobody reads is a real chunk of an import's wall-clock time on a slow
 * connection. The *cache* still stores the full DTO (see fetchDetails), because Discover and the
 * preview screen share those rows and do use synopsis; only what goes over the wire here is
 * trimmed.
 */
function trimForImport(dto: AnimeDetailDto): Record<string, unknown> {
  const alternativeTitles = dto.alternative_titles as { en?: string } | undefined;
  return {
    id: dto.id,
    title: dto.title,
    // Only `en` is read (displayTitle) — `ja`/`synonyms` would otherwise ride along unused.
    alternative_titles: alternativeTitles?.en ? { en: alternativeTitles.en } : undefined,
    media_type: dto.media_type,
    num_episodes: dto.num_episodes,
    related_anime: dto.related_anime,
    genres: dto.genres,
    main_picture: dto.main_picture,
    mean: dto.mean,
    status: dto.status,
  };
}

/**
 * Details for one batch of ids: shared cache first, MAL for the rest, writing the fetched ones back.
 * Best-effort per id — an id MAL won't return is simply absent from the response, and the client
 * treats that absence as "unavailable, don't ask again" rather than failing the whole import.
 */
async function fetchDetails(ids: number[]): Promise<Map<number, AnimeDetailDto>> {
  const detailById = await readCachedDetails<AnimeDetailDto>(ids);

  const toFetch = ids.filter((id) => !detailById.has(id));
  const fetched = new Map<number, AnimeDetailDto>();
  await mapWithConcurrency(toFetch, DETAIL_CONCURRENCY, async (id) => {
    try {
      const dto = await malGetPublic<AnimeDetailDto>(`anime/${id}`, { fields: DETAIL_FIELDS });
      fetched.set(id, dto);
      detailById.set(id, dto);
    } catch {
      // Left out of the response — see the note above.
    }
  });
  await writeCachedDetails(fetched);

  return detailById;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const userId = await getRequestUserId(req);
    if (!userId) return jsonResponse({ error: 'Not signed in.' }, 401);

    const body = await req.json().catch(() => ({}));
    const phase = (body as { phase?: string }).phase ?? 'list';

    if (phase === 'details') {
      const rawIds = (body as { ids?: unknown }).ids;
      if (!Array.isArray(rawIds)) return jsonResponse({ error: 'details phase requires an `ids` array.' }, 400);
      const ids = rawIds.filter((id): id is number => typeof id === 'number' && Number.isFinite(id)).slice(0, MAX_IDS_PER_REQUEST);
      // Deliberately no getValidMalAccessToken here: anime details come from MAL's public
      // client-id endpoint, so this phase needs a Supabase session but not a linked MAL account —
      // and skipping the token RPC keeps every batch request that much lighter.
      const details = await fetchDetails(ids);
      return jsonResponse({
        details: Object.fromEntries(Array.from(details.entries()).map(([id, d]) => [String(id), trimForImport(d)])),
      });
    }

    const accessToken = await getValidMalAccessToken(userId);
    if (!accessToken) return jsonResponse({ error: 'MyAnimeList is not linked to this account.' }, 403);
    return jsonResponse({ entries: await fetchWholeList(accessToken) });
  } catch (e) {
    // The one failure this function decides about rather than merely reports, so it gets its own
    // status and its own sentence ahead of the catch-all below. Logged with the budget and nothing
    // else — no user id, no list contents (CLAUDE.md: no PII in logs).
    if (e instanceof ListPageBudgetExceeded) {
      console.error(`mal-import: list page budget of ${MAX_LIST_PAGES} exhausted`);
      return jsonResponse({ error: LIST_TOO_LONG_MESSAGE }, 413);
    }
    // describeError, not `instanceof Error`: see _shared/errors.ts for why that check was hiding
    // the real cause behind a generic message.
    console.error('mal-import failed:', e);
    return jsonResponse({ error: `mal-import failed: ${describeError(e)}` }, 500);
  }
});
