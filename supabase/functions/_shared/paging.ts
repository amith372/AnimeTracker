// The Edge Function runtime's copy of `src/repositories/paging.ts`.
//
// **A deliberate duplicate, not drift.** Deno cannot import from `src/`, so the same arrangement
// `_shared/privacyNotice.ts` has with `src/domain/consentGate.ts` applies here: one file per
// runtime, the reasoning written once in the client copy, and a test pinning the two constants
// equal so a change to one cannot quietly leave the other behind.
//
// Read `src/repositories/paging.ts`'s header for why any of this exists. The short version: a
// PostgREST `select` returns at most 1,000 rows and a short response is **not an error**, so an
// unpaged read of a large library loses rows with nothing reporting it — and because `.range()` is
// `OFFSET`/`LIMIT`, every caller must order by something **unique** last or page boundaries move
// between requests and rows get duplicated or skipped.

/** Matched to the client's `PAGE_SIZE`, and pinned equal to it by `__tests__/libraryPaging.test.ts`
 *  — the shared page and the public page must read the same library, so a difference here is a
 *  difference in what two views of one library contain. */
export const PAGE_SIZE = 1000;

/** Matched to the client's `MAX_PAGES`, same reason. Reaching it throws rather than returning a
 *  truncated list: a public share page showing a silently shortened library is the defect this
 *  module removes, and committing it here instead would be no better. */
export const MAX_PAGES = 50;

type PageResult<Row> = { data: Row[] | null; error: unknown };

/**
 * Calls `fetchPage` with successive inclusive row ranges until a short page marks the end, then
 * returns every row. The twin of the client's `fetchAllPages`; see that file for why a short page
 * is the only end-of-data signal worth trusting and why errors are thrown rather than collected.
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
    // A loop rather than `push(...rows)`: the spread passes every row as its own argument, which
    // overflows the stack at scale.
    for (const row of rows) all.push(row);
    if (rows.length < PAGE_SIZE) return all;
  }
  throw new Error(
    `Read more than ${MAX_PAGES * PAGE_SIZE} rows while loading a shared library; refusing to return a partial result.`,
  );
}
