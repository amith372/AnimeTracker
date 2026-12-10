// Two halves, because the defect has two halves.
//
// **The behaviour** of `fetchAllPages` is genuinely testable — it is pure control flow over a
// callback — so the first half drives it with a fake page source and checks what it does at the
// boundaries. Every expected figure below is derived from the page size on paper, not read off a
// run.
//
// **The call sites** are not reachable from Jest (a Supabase query builder against a real
// Postgres), so the second half reads their source, the way `__tests__/tasteProfileFunction.
// test.ts` and `__tests__/clientGrants.test.ts` read theirs. That is the half the user asked for
// specifically: "a test that fails if either query goes back to unpaged."
//
// **What was wrong.** Both reads of a whole library were unpaged. PostgREST answers with at most
// 1,000 rows and **a short response is not an error** — so a large library silently lost rows.
// There was no throw, no log line and no partial flag; the symptom was shows missing from the
// Library, or shows missing their later seasons. The ceiling arrives sooner than it sounds, because
// `series_entries` holds one row per season or film: roughly 300 series reaches it.
//
// **And the subtle half, which a naive fix would have left in place.** `.range()` is
// `OFFSET`/`LIMIT`. Postgres does not promise a stable position for rows that tie under the
// `ORDER BY`, so paging the series read — ordered only by `title`, which two shows can share — can
// return one row on two pages and skip another, and paging `series_entries`, which had no `order`
// at all, is undefined outright. The unique final `order('id')` is what makes page boundaries fall
// in the same place on every request, so it is asserted here rather than trusted to survive.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { fetchAllPages, MAX_PAGES, PAGE_SIZE } from '../src/repositories/paging';
import {
  MAX_PAGES as SERVER_MAX_PAGES,
  PAGE_SIZE as SERVER_PAGE_SIZE,
} from '../supabase/functions/_shared/paging';

const read = (...parts: string[]) => readFileSync(join(__dirname, '..', ...parts), 'utf8');
const repository = read('src', 'repositories', 'AnimeRepository.ts');
const sharedLibrary = read('supabase', 'functions', 'shared-library', 'index.ts');

/** A fake page source holding `total` rows, which records the ranges it was asked for. Rows are
 *  their own index, so a duplicated or skipped row is visible in the result and not just in the
 *  count. */
function pageSource(total: number) {
  const ranges: [number, number][] = [];
  const all = Array.from({ length: total }, (_, i) => i);
  return {
    ranges,
    fetchPage: (from: number, to: number) => {
      ranges.push([from, to]);
      // Inclusive bounds, matching `.range()`'s own contract — the off-by-one here is the thing
      // most likely to be got wrong, so the fake implements the real semantics rather than the
      // convenient ones.
      return Promise.resolve({ data: all.slice(from, to + 1), error: null });
    },
  };
}

describe('fetchAllPages', () => {
  test('a library smaller than one page costs exactly one request', () => {
    // The case that is true of every library today, and the reason PAGE_SIZE is set equal to
    // Supabase's own ceiling rather than below it: paging must not add a round trip to the common
    // case. From this project's region a round trip is ~450 ms.
    const source = pageSource(10);
    return fetchAllPages(source.fetchPage).then((rows) => {
      expect(rows).toHaveLength(10);
      expect(source.ranges).toEqual([[0, PAGE_SIZE - 1]]);
    });
  });

  test('an empty library costs one request and returns nothing', async () => {
    const source = pageSource(0);
    expect(await fetchAllPages(source.fetchPage)).toEqual([]);
    expect(source.ranges).toHaveLength(1);
  });

  test('a library of exactly one page costs a second, empty request', async () => {
    // Derived, not observed: at exactly PAGE_SIZE rows the first page is full, and a full page is
    // indistinguishable from "there is more". So the helper must ask again and get nothing. Paying
    // one empty request here is the price of never guessing, and the alternative — trusting a
    // `count` from the first page — can be stale by the second.
    const source = pageSource(PAGE_SIZE);
    const rows = await fetchAllPages(source.fetchPage);
    expect(rows).toHaveLength(PAGE_SIZE);
    expect(source.ranges).toEqual([
      [0, PAGE_SIZE - 1],
      [PAGE_SIZE, PAGE_SIZE * 2 - 1],
    ]);
  });

  test('a library spanning three pages returns every row once, in order', async () => {
    // 2,350 = two full pages and a short one. The assertion is on the *rows*, not the count: a
    // paging bug that duplicated a boundary row would keep the length plausible while corrupting
    // the content, which is precisely what an unstable sort order does.
    const total = PAGE_SIZE * 2 + 350;
    const source = pageSource(total);
    const rows = await fetchAllPages(source.fetchPage);
    expect(rows).toHaveLength(total);
    expect(rows).toEqual(Array.from({ length: total }, (_, i) => i));
    expect(new Set(rows).size).toBe(total);
    expect(source.ranges).toHaveLength(3);
  });

  test('an error on a later page throws rather than returning a short library', async () => {
    // The whole point. A half-read library must not reach the caller, because the caller caches it
    // — and the library query is persisted to disk, so a truncated blob would be painted on the
    // next cold start as though it were the library.
    const failure = { message: 'connection reset' };
    let call = 0;
    await expect(
      fetchAllPages(() => {
        call++;
        return Promise.resolve(
          call === 1
            ? { data: Array.from({ length: PAGE_SIZE }, (_, i) => i), error: null }
            : { data: null, error: failure },
        );
      }),
    ).rejects.toBe(failure);
  });

  test('a server that never returns a short page throws at the ceiling', async () => {
    // Guards against an unbounded loop inside a screen's data fetch. Throwing rather than
    // returning what it has is deliberate: returning a truncated library here would be the
    // original defect arriving from a different direction.
    let calls = 0;
    await expect(
      fetchAllPages(() => {
        calls++;
        return Promise.resolve({ data: Array.from({ length: PAGE_SIZE }, (_, i) => i), error: null });
      }),
    ).rejects.toThrow(/refusing to return a partial result/);
    expect(calls).toBe(MAX_PAGES);
  });
});

describe('the two runtimes agree', () => {
  test('the Deno copy carries the same constants', () => {
    // `supabase/functions/_shared/paging.ts` is a deliberate duplicate, since Deno cannot import
    // from `src/` — the same arrangement `_shared/privacyNotice.ts` has with
    // `src/domain/consentGate.ts`, and pinned the same way. A difference here is a difference in
    // what the Library and the public share page consider to be the same library.
    expect(SERVER_PAGE_SIZE).toBe(PAGE_SIZE);
    expect(SERVER_MAX_PAGES).toBe(MAX_PAGES);
  });
});

describe.each([
  ['AnimeRepository.fetchLibrary', repository, 2],
  ['shared-library', sharedLibrary, 1],
])('%s pages its library read', (_name, source, expectedQueries) => {
  test('every library query goes through fetchAllPages', () => {
    expect(source).toContain('fetchAllPages');
    // Counted, so that paging one of the two queries and leaving the other unpaged fails here.
    // `fetchLibrary` reads two tables; shared-library reads one, its entries embedded.
    const uses = source.match(/fetchAllPages</g) ?? [];
    expect(uses).toHaveLength(expectedQueries);
  });

  test('every paged query applies a range', () => {
    const ranges = source.match(/\.range\(from, to\)/g) ?? [];
    expect(ranges).toHaveLength(expectedQueries);
  });

  test('no library read is left unpaged', () => {
    // The regression this file is for: someone adds a third query, or reverts one of these to a
    // bare `select`. A `.from('series')` or `.from('series_entries')` that selects library columns
    // must be inside a paged callback, which here means the same statement carries a `.range`.
    //
    // Each `.from(` of one of the two library tables is sliced to the end of its statement and
    // checked for a range. Statements that are plainly not whole-library reads are excluded by
    // their own filter: a write (`.update`/`.delete`/`.insert`) and a single-row read
    // (`.eq('id'`, `.maybeSingle()`) are scoped already and cannot be truncated by a row ceiling.
    for (const table of ['series', 'series_entries']) {
      const needle = `.from('${table}')`;
      let at = source.indexOf(needle);
      while (at !== -1) {
        const end = source.indexOf(';', at);
        const statement = source.slice(at, end === -1 ? source.length : end);
        const isScopedAlready =
          /\.update\(|\.delete\(|\.insert\(|\.upsert\(|\.eq\('id'|\.maybeSingle\(\)|\.single\(\)/.test(statement);
        if (!isScopedAlready) {
          expect(statement).toContain('.range(from, to)');
        }
        at = source.indexOf(needle, at + 1);
      }
    }
  });

  test('the paged query ends on a unique sort key', () => {
    // Without this a page boundary can move between requests: `.range()` is `OFFSET`/`LIMIT`, and
    // rows tying under the `ORDER BY` have no promised position, so one row comes back twice and
    // another never does. Two shows can share a title, so `.order('title')` alone is not enough —
    // which is why the assertion is on `id` and not merely on "there is an order".
    const ranges = [...source.matchAll(/\.range\(from, to\)/g)];
    expect(ranges).toHaveLength(expectedQueries);
    for (const match of ranges) {
      // The ordering clauses belong to the statement this range closes, so look back from it.
      const statementStart = source.lastIndexOf('.from(', match.index);
      const statement = source.slice(statementStart, match.index);
      expect(statement).toContain(".order('id')");
    }
  });
});
