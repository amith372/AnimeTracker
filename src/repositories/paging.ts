// Reading every row of something, when PostgREST will only hand back a page of it.
//
// **The bug this exists for.** `fetchLibrary` read a user's whole library with two unpaged
// `select`s. Supabase caps a response at **1,000 rows** by default, and the cap is not an error —
// the request succeeds and the response is simply short. So a large library lost entries *silently*:
// no throw, no console line, no partial-result flag. What the user saw was a library missing shows,
// or shows missing seasons, with everything else behaving normally.
//
// And the ceiling is closer than "1,000 series" suggests. The `series_entries` read is the one that
// hits it first, because a series holds one row per season or film: a library of ~300 series with
// three entries each is already over. That is an ordinary library, not an extreme one.
//
// **Why offset paging needs a stable total order, which is the part that is easy to get wrong.**
// `.range(from, to)` is `OFFSET`/`LIMIT`. Postgres makes no promise about the order of rows that
// compare equal under the `ORDER BY`, and none at all without one — so between two pages the server
// may legitimately return the same row twice, or skip one, if the sort key has ties. The library
// read's `.order('title')` is **not** sufficient: two shows can share a title, and `series_entries`
// had no order at all.
//
// So every caller of `fetchAllPages` must order by something **unique** last — `id` here. That is a
// requirement of the caller rather than something this helper can enforce, which is why it is
// stated here and asserted in `__tests__/libraryPaging.test.ts` rather than left to be rediscovered
// as "a few shows go missing sometimes".
//
// There is no Deno copy of this file importable from here; `supabase/functions/_shared/paging.ts`
// is a deliberate duplicate for the Edge Function runtime, the same arrangement
// `_shared/privacyNotice.ts` has with `src/domain/consentGate.ts`.

/**
 * How many rows to ask for at a time. Set **equal to** Supabase's own default ceiling rather than
 * below it: a smaller page would mean strictly more round trips for the same data, and from this
 * project's region a round trip is ~450 ms. Asking for exactly the ceiling means a library that
 * fits in one page — every library today — costs exactly one request, as it did before paging
 * existed.
 */
export const PAGE_SIZE = 1000;

/**
 * A ceiling on the number of pages, so a server that kept answering with full pages could never
 * turn this into an unbounded loop inside a screen's data fetch. 50 pages is 50,000 rows, which is
 * far past any personal library.
 *
 * Reaching it **throws** rather than returning what it has. The precedent is
 * `mal-oauth-callback`'s `MAX_USER_PAGES`, and the reasoning is the same: silently returning a
 * truncated library is the exact defect this module was written to remove, so the one thing it must
 * not do when it runs out of room is commit that defect from a different direction.
 */
export const MAX_PAGES = 50;

/** What one page of a PostgREST read looks like, narrowed to the two fields this needs. Declared
 *  structurally rather than importing `PostgrestResponse` so the helper can be handed a plain fake
 *  in tests without constructing a Supabase client. */
type PageResult<Row> = { data: Row[] | null; error: unknown };

/**
 * Calls `fetchPage` with successive row ranges until a short page says the end has been reached,
 * and returns every row.
 *
 * `fetchPage` receives inclusive `from`/`to` bounds, matching `.range()`'s own contract, and is
 * expected to apply them to an otherwise-complete query — including that unique final `order`
 * (see this file's header, which is where the requirement is explained).
 *
 * **A short page is the end-of-data signal, and it is the only trustworthy one available.** The
 * alternatives are worse: a `count` taken alongside the first page can be stale by the second, and
 * PostgREST's `Content-Range` total costs the server a `COUNT(*)` per page. A full final page
 * costs one extra empty request, which is the right trade for never guessing.
 *
 * Errors are thrown, not collected — a half-read library must never reach the cache, because the
 * cache is persisted to disk and a truncated blob would be painted on the next cold start as
 * though it were the library.
 */
export async function fetchAllPages<Row>(
  fetchPage: (from: number, to: number) => PromiseLike<PageResult<Row>>,
): Promise<Row[]> {
  const all: Row[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const from = page * PAGE_SIZE;
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    const rows = data ?? [];
    // Pushed in a loop rather than with a spread: `all.push(...rows)` passes every row as a
    // separate argument, and at tens of thousands of rows that is a stack overflow rather than a
    // slow path.
    for (const row of rows) all.push(row);
    if (rows.length < PAGE_SIZE) return all;
  }
  throw new Error(
    `Read more than ${MAX_PAGES * PAGE_SIZE} rows while loading a library; refusing to return a partial result.`,
  );
}
