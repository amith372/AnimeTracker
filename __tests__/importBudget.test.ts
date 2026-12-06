// Plan 79 step 2 / `prd/65` criterion 3 — **a test that fails if any input to the budget moves
// without the conclusion being redone.**
//
// **Why this file exists at all, and why it is not a constant-pinning test.** `MAX_IDS_PER_REQUEST`
// was 100 under a comment that said only "the client batches to well under this anyway" — ten waves
// of ten concurrent requests, each able to run to the 20 s per-request cap, so the function's own
// declared bound certified 200 s of fetching against a 150 s deadline. A test asserting
// `MAX_IDS_PER_REQUEST === 50` would have been just as green on the day someone raised the
// concurrency, lowered the deadline or widened the per-request cap, because none of those is the
// constant. **So what is asserted here is the inequality**, over every input it has, and each of
// those inputs is a figure a future edit might plausibly move.
//
// **Every figure below is derived on paper from the four declared inputs**, never read off what the
// module returned (`CLAUDE.md`). The derivation, once, so the rest of the file can refer to it:
//
//   deadline 150_000, margin 20_000  ->  budget      130_000
//   preamble 30_000, per request 20_000, concurrency 10
//
//   details, 50 ids: ceil(50/10) = 5 waves  ->  30_000 + 100_000 = 130_000  <= 130_000   fits
//   details, 60 ids: ceil(60/10) = 6 waves  ->  30_000 + 120_000 = 150_000  >  130_000   does not
//   list,    5 pages:                           30_000 + 100_000 = 130_000  <= 130_000   fits
//   list,    6 pages:                           30_000 + 120_000 = 150_000  >  130_000   does not
//
// **The "does not" rows are half the point** — criterion 2 asks for "why the chosen number rather
// than the next one up", and that is only a claim if one more wave is asserted to break the
// inequality. Six waves spend the deadline exactly, leaving nothing for the auth read, the cache
// select, the write-back or the JSON.
//
// **Two things cross the Deno/RN boundary, and the boundary is this file's to cross, never the
// module's** (`prd/65`'s sign-off, the q5+q2 interaction). `_shared/malProxy.ts` reads `Deno.env` at
// module scope and `src/repositories/ImportRepository.ts` reaches the Supabase client, so neither can
// be imported under Jest; both are read as **text**, the way `__tests__/detailFields.test.ts` already
// does across the same boundary for the two cache versions.
//
// **Mutations run, each separately, each turning this suite red and no other** (plan 79 step 2's
// instruction): the details cap raised by one wave (50 -> 60), `DETAIL_CONCURRENCY` raised (10 -> 20),
// `malProxy.ts`'s `REQUEST_TIMEOUT_MS` raised (20_000 -> 30_000), `RESPONSE_DEADLINE_MS` lowered
// (150_000 -> 120_000), `MAX_LIST_PAGES` raised (5 -> 6), the `limit` dropped from `fetchWholeList`'s
// query, and `mal-import` re-declaring a local cap of its own. Recorded in the commit message with
// what each one reddened.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import {
  DETAIL_CONCURRENCY,
  LIST_PAGE_LIMIT,
  MAL_REQUEST_TIMEOUT_MS,
  MAX_IDS_PER_REQUEST,
  MAX_LIST_PAGES,
  PREAMBLE_BUDGET_MS,
  RESPONSE_DEADLINE_MS,
  SAFETY_MARGIN_MS,
  fitsResponseDeadline,
  worstCaseDetailMs,
  worstCaseListMs,
} from '../supabase/functions/_shared/importBudget';

const ROOT = join(__dirname, '..');
const read = (relativePath: string): string => readFileSync(join(ROOT, relativePath), 'utf8');

/** 130_000 — written as the subtraction rather than as a literal, because what the budget *is* is
 *  "the deadline less the margin" and a literal here would survive either moving. */
const BUDGET_MS = RESPONSE_DEADLINE_MS - SAFETY_MARGIN_MS;

describe('the arithmetic', () => {
  it('counts waves, not requests', () => {
    // Edge case 4: the governing case is a wave whose every request runs to the cap, so the worst
    // case is waves x cap. 25 ids at 10 in flight is three waves (10, 10, 5) — the ceiling, not 2.5.
    expect(worstCaseDetailMs(25, 10)).toBe(30_000 + 3 * 20_000);
    expect(worstCaseDetailMs(10, 10)).toBe(30_000 + 20_000);
    expect(worstCaseDetailMs(11, 10)).toBe(30_000 + 2 * 20_000);
    // No ids is still the preamble: there is nothing to divide, and the auth read happens anyway.
    expect(worstCaseDetailMs(0, 10)).toBe(30_000);
  });

  it('has no concurrency term for pages, because the loop cannot have one', () => {
    // Each page's URL arrives in the previous page's `paging.next`, so pages are strictly
    // sequential — five of them is five caps, not fewer.
    expect(worstCaseListMs(5)).toBe(30_000 + 5 * 20_000);
    expect(worstCaseListMs(0)).toBe(30_000);
  });

  it('refuses a nonsensical concurrency rather than reporting that it fits', () => {
    // A `0` would make this `Infinity` and a negative one would make it negative — and a negative
    // worst case reads as "fits", which is the one wrong answer this function must not give.
    expect(() => worstCaseDetailMs(50, 0)).toThrow(RangeError);
    expect(() => worstCaseDetailMs(50, -1)).toThrow(RangeError);
    expect(() => worstCaseDetailMs(50, 2.5)).toThrow(RangeError);
    expect(() => worstCaseDetailMs(-1, 10)).toThrow(RangeError);
    expect(() => worstCaseListMs(-1)).toThrow(RangeError);
  });

  it('spends the budget, and the next wave up breaks it', () => {
    expect(BUDGET_MS).toBe(130_000);
    expect(fitsResponseDeadline(130_000)).toBe(true);
    expect(fitsResponseDeadline(130_001)).toBe(false);
    expect(fitsResponseDeadline(150_000)).toBe(false);
  });
});

describe('the details cap', () => {
  it('fits inside the deadline with the margin intact', () => {
    // Criterion 1, as the inequality rather than as a constant: this is the assertion that goes red
    // if the cap, the concurrency, the per-request cap, the preamble or the deadline moves.
    expect(fitsResponseDeadline(worstCaseDetailMs(MAX_IDS_PER_REQUEST, DETAIL_CONCURRENCY))).toBe(true);
    expect(worstCaseDetailMs(MAX_IDS_PER_REQUEST, DETAIL_CONCURRENCY)).toBe(130_000);
  });

  it('is the largest cap that does — one more wave does not fit', () => {
    // Criterion 2's "why this number rather than the next one up". One more wave is
    // `MAX_IDS_PER_REQUEST + DETAIL_CONCURRENCY` ids, written that way so the claim stays true of
    // whatever the two are rather than of 60.
    const oneMoreWave = MAX_IDS_PER_REQUEST + DETAIL_CONCURRENCY;
    expect(fitsResponseDeadline(worstCaseDetailMs(oneMoreWave, DETAIL_CONCURRENCY))).toBe(false);
    expect(worstCaseDetailMs(60, 10)).toBe(150_000);
  });

  it('exceeds the client’s batch size, which the clamp makes load-bearing', () => {
    // Edge case 8, and q5 (a)'s cost: the function `.slice`s rather than refusing, so a cap below
    // DETAIL_BATCH_SIZE would truncate every batch *silently* — the client reads an absent id as
    // "MAL would not serve this" and never asks again, so shows would vanish from the grouping with
    // nothing logged and no error. Read as text because ImportRepository reaches the Supabase client.
    const declared = /const DETAIL_BATCH_SIZE = (\d+);/.exec(read('src/repositories/ImportRepository.ts'));
    expect(declared).not.toBeNull();
    const batchSize = Number(declared![1]);
    expect(batchSize).toBe(25);
    expect(MAX_IDS_PER_REQUEST).toBeGreaterThan(batchSize);
  });
});

describe('the page budget', () => {
  it('fits, and one more page does not', () => {
    expect(fitsResponseDeadline(worstCaseListMs(MAX_LIST_PAGES))).toBe(true);
    expect(fitsResponseDeadline(worstCaseListMs(MAX_LIST_PAGES + 1))).toBe(false);
  });

  it('is derived against the `limit` the function actually sends', () => {
    // The constraint this pins: the documented default is 100 against a maximum of 1000, so an edit
    // that dropped `limit` would multiply the page count by ten with no error anywhere and the
    // budget above would stop being true. Asserting the number in the query matches the number the
    // budget was derived against is the only way that edit goes red.
    const source = read('supabase/functions/mal-import/index.ts');
    // The query must pass the module's constant, not a literal of its own: a literal is how the two
    // numbers drift, and an absent parameter is how the page count silently decuples.
    expect(source).toContain('limit: LIST_PAGE_LIMIT');
    expect(source).not.toMatch(/limit:\s*\d/);
    // 1000 is read off MAL's own reference, not off this code — plan 79 step 0, Appendix A1,
    // verbatim "The maximum value is 1000." for `users/{user_name}/animelist`.
    expect(LIST_PAGE_LIMIT).toBe(1000);
  });

  it('is enforced inside the loop, before the request it is meant to prevent', () => {
    // The whole defect was a `while (page.paging.next)` with no budget of any kind.
    //
    // **This assertion was written the lazy way first and a mutation caught it**: "the source
    // contains MAX_LIST_PAGES and LIST_TOO_LONG_MESSAGE" stays green with the guard deleted from the
    // loop, because the import line names the constant and the message is still declared. So what is
    // asserted is the guard's *position*: inside the loop, and ahead of the fetch — a guard after
    // `malGetUrlAuthed` would allow one page more than the budget, which is the off-by-one this
    // shape invites.
    const source = read('supabase/functions/mal-import/index.ts');
    const fn = source.slice(source.indexOf('async function fetchWholeList'));
    const body = fn.slice(0, fn.indexOf('\n}\n') + 2);
    const loopAt = body.indexOf('while (page.paging.next)');
    const guardAt = body.indexOf('if (pagesRead >= MAX_LIST_PAGES) throw new ListPageBudgetExceeded();');
    const fetchAt = body.indexOf('malGetUrlAuthed');
    expect(loopAt).toBeGreaterThan(-1);
    expect(guardAt).toBeGreaterThan(loopAt);
    expect(fetchAt).toBeGreaterThan(guardAt);
  });

  it('answers the user’s own sentence rather than the catch-all’s 500', () => {
    // criterion 4 and q3 (a): the behaviour has to be stated, and a sentence returned at 500 is one
    // `errorMessage.ts` deliberately discards in favour of the screen's generic fallback — so
    // letting this error reach the catch-all would leave the budget invisible to the person it
    // refuses. The pairing of the message with a non-500 status is the whole of the fix.
    const source = read('supabase/functions/mal-import/index.ts');
    const handled = /if \(e instanceof ListPageBudgetExceeded\)[\s\S]*?jsonResponse\(\{ error: LIST_TOO_LONG_MESSAGE \}, (\d{3})\)/.exec(source);
    expect(handled).not.toBeNull();
    const status = Number(handled![1]);
    expect(status).not.toBe(500);
    expect(status).toBeGreaterThanOrEqual(400);
    expect(status).toBeLessThan(600);
  });
});

describe('the figures that live on the other side of the boundary', () => {
  it('names the same per-request cap malProxy enforces', () => {
    // q2's accepted duplication, held rather than trusted: malProxy.ts reads Deno.env at module
    // scope, so Jest cannot import it, so the figure is named twice and this is the assertion that
    // the two agree. Raising one without the other is exactly the edit criterion 3 exists for.
    const declared = /const REQUEST_TIMEOUT_MS = ([\d_]+);/.exec(read('supabase/functions/_shared/malProxy.ts'));
    expect(declared).not.toBeNull();
    expect(Number(declared![1].replace(/_/g, ''))).toBe(MAL_REQUEST_TIMEOUT_MS);
  });

  it('is the only declaration of either cap — mal-import does not keep its own', () => {
    // The form the defect came in: a constant declared beside the code that uses it, with its
    // derivation in a comment that cannot fail. If a future edit re-declares either cap locally, the
    // module and the function disagree and this suite would otherwise still pass.
    const source = read('supabase/functions/mal-import/index.ts');
    expect(source).toContain("from '../_shared/importBudget.ts'");
    expect(source).not.toMatch(/const MAX_IDS_PER_REQUEST\s*=/);
    expect(source).not.toMatch(/const DETAIL_CONCURRENCY\s*=/);
    expect(source).not.toMatch(/const MAX_LIST_PAGES\s*=/);
  });

  it('declares nothing about anime, and imports nothing at all', () => {
    // Criterion 8 and the constraint that makes this file possible: a `_shared/` module Jest is to
    // execute may import nothing and touch no `Deno.` global. Asserted on the source rather than
    // inferred from the fact that this suite runs, because the day it stops being true the failure
    // is a module-resolution error whose cause is not obvious.
    const source = read('supabase/functions/_shared/importBudget.ts');
    const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    expect(code).not.toMatch(/^\s*import\s/m);
    expect(code).not.toContain('Deno.');
    for (const word of ['series', 'anime', 'status', 'genre']) {
      expect(code.toLowerCase()).not.toContain(word);
    }
  });
});

// prd/65 criterion 5 — **no MAL-bound `fetch` anywhere under `supabase/functions/` is un-aborted**,
// so that every budget in the repo is made of bounded terms. Plan 79 step 5 closed the last one
// (`_shared/malAuth.ts`'s `postToken`); this is what stops the next one being added.
//
// It is a scan rather than three named assertions because the thing being held is a property of the
// directory: Deno gives an outbound `fetch` no timeout and neither does the runtime, so a new bare
// `fetch` to MAL would be unbounded in principle and would look exactly like the three that were
// fine. **The two Groq calls are the stated exception**, scoped out of this plan with a reason —
// different provider, one model call rather than a loop, and sweeping them in would make a
// regression in either unattributable (prd/65's Scope, which also records that they too are
// un-aborted so the fact is not lost).
describe('criterion 5 — every MAL-bound fetch is aborted', () => {
  const functionsDir = join(ROOT, 'supabase', 'functions');

  /** Every `.ts` file under supabase/functions/, including `_shared/`. */
  function functionFiles(): string[] {
    const out: string[] = [];
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (entry.name.endsWith('.ts')) out.push(full);
      }
    };
    walk(functionsDir);
    return out;
  }

  it('finds the directory it is scanning, so the scan is not vacuous', () => {
    // A scan that matched nothing would pass just as happily as one that matched only good calls —
    // the lesson __tests__/errorMessage.test.ts already writes down for its own scan.
    const files = functionFiles();
    expect(files.length).toBeGreaterThan(10);
    expect(files.some((f) => f.endsWith('malAuth.ts'))).toBe(true);
  });

  it('has no bare fetch left but the two Groq calls', () => {
    const offenders: string[] = [];
    for (const file of functionFiles()) {
      readFileSync(file, 'utf8')
        .split('\n')
        .forEach((line, i) => {
          // `timedFetch(` contains `fetch(`, so the wrapper's own callers have to be excluded by
          // name rather than by pattern.
          const bare = /(?<![A-Za-z])fetch\(/.test(line) && !line.includes('timedFetch(');
          if (!bare) return;
          // malProxy's own single call — the one that carries the signal, and the reason every
          // other caller can go through it.
          if (line.includes('signal: controller.signal')) return;
          // The stated exception, matched on the URL constant rather than on the filename so that a
          // second bare fetch in either of those files is still caught.
          if (line.includes('fetch(GROQ_URL')) return;
          offenders.push(`${file.slice(ROOT.length + 1)}:${i + 1} ${line.trim()}`);
        });
    }
    expect(offenders).toEqual([]);
  });

  it('routes the token exchange through the shared wrapper rather than its own copy', () => {
    // The sign-off's instruction in as many words: step 5 must not create a third copy of the
    // 20-second figure. So `malAuth.ts` imports `timedFetch` and declares no timeout of its own.
    const malAuth = read('supabase/functions/_shared/malAuth.ts');
    expect(malAuth).toContain("import { timedFetch } from './malProxy.ts';");
    expect(malAuth).toContain('await timedFetch(MAL_TOKEN_URL, {');
    expect(malAuth).not.toMatch(/TIMEOUT_MS\s*=/);
    expect(malAuth).not.toContain('AbortController');
  });
});
