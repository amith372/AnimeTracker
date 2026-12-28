// Not a domain test — it reads an Edge Function's source, like __tests__/monthlySyncOwner.test.ts
// and the four other scans. The reason is the same one those give: mal-monthly-sync calls
// Deno.serve and Deno.env.get at module scope and cannot be imported under Jest, so the only thing
// a test can do with it is read it.
//
// **This is the server-side sibling of __tests__/writeFailuresReported.test.ts.** That file's rule
// is this one's rule — a failure is never swallowed without a stated reason — but its scope is
// `app/` by an explicit decision in its own header, and the swallow plan 64 removed was in
// supabase/functions/. See prd/50-the-sweep-that-cannot-say-it-failed.md, q8(a).
//
// What it catches, and both are silent regressions a user-run check cannot see:
//
//  1. **A `catch` that returns null comes back.** The original defect was six lines
//     (`catch { return null; }`) and the walk read the null as "no sequel", so every MyAnimeList
//     failure — a revoked client id, a rate limit, the 20 s timeout — reported as "No new seasons
//     found". Nothing about re-introducing it would fail a build.
//  2. **The split at the walk's stop condition gets re-conflated.** It used to read
//     `if (!nextDetail || nextDetail.media_type !== 'tv') break;`, which put a *failure* and a
//     *legitimate stop* in one expression — a sequel edge pointing at a movie is a correct reason
//     to stop, a lost fetch is not — so no amount of counting at the call site could tell them
//     apart. Splitting it is a precondition of the whole plan, and an `||` is a one-character
//     edit away from undoing it.
//
// Plan 68's lesson is why every assertion below runs against `stripped` rather than the raw source:
// **a source-text test must strip comments first**, or a prop can be documented and never rendered
// with the suite green — and the negative assertions are worse, since this file's own header
// comments quote the defect verbatim. The comment regex uses `[^\r\n]*` rather than `.` because
// this repo has mixed line endings and a per-line `//.*$` strips nothing from a CRLF file.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

/** Reads a source file with its comments removed, so a negative assertion cannot be satisfied by
 *  prose explaining the very thing it forbids. */
function strippedSource(...segments: string[]): string {
  const raw = readFileSync(join(__dirname, '..', ...segments), 'utf8');
  return raw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\r\n]*/g, '');
}

const fn = strippedSource('supabase', 'functions', 'mal-monthly-sync', 'index.ts');
const proxy = strippedSource('supabase', 'functions', '_shared', 'malProxy.ts');
const sentence = strippedSource('src', 'domain', 'syncResult.ts');

describe('mal-monthly-sync no longer swallows a MyAnimeList failure', () => {
  it('has no catch that returns null, and no empty catch', () => {
    expect(fn).not.toMatch(/catch\s*(\([^)]*\))?\s*\{\s*return\s+null\s*;?\s*\}/);
    expect(fn).not.toMatch(/catch\s*(\([^)]*\))?\s*\{\s*\}/);
  });

  it('no longer has the function that swallowed them', () => {
    expect(fn).not.toContain('fetchDetailOrNull');
  });

  it('classifies every failure into one of the three named classes', () => {
    for (const cls of ['rate-limited', 'not-accepting', 'transient']) {
      expect(fn).toContain(`'${cls}'`);
    }
  });

  it('logs each failure, which is all a scheduled run can honestly leave', () => {
    // pg_net drops the response and nobody reads it, so the logs are the only trace of a cron
    // failure that can exist at all (prd/50's Scope, "Out").
    expect(fn).toContain('console.error');
  });

  it('reads the status as a field rather than parsing it out of a message', () => {
    expect(proxy).toContain('class MalRequestError');
    expect(fn).toContain('MalRequestError');
    // q6(a) was additive on purpose: only the public read is in scope, and plan 55 owns the push.
    expect(proxy).toMatch(/throw new MalRequestError/);
  });
});

describe("the walk's reasons to stop are separate branches", () => {
  it('never ORs a failed fetch together with a media_type test', () => {
    expect(fn).not.toMatch(/\|\|[^;\n]*media_type/);
    expect(fn).not.toMatch(/media_type[^;\n]*\|\|/);
  });

  it('keeps media_type its own silent stop', () => {
    // **This read `/media_type !== 'tv'\) break;/` until plan 102 widened the stop to admit `ona`,
    // and the literal is what went red** — the assertion was pinned to one spelling of the predicate
    // rather than to the property it is about. The property is: the media-type test is a statement
    // of its own ending in a bare `break`, not a clause folded into another branch. So the shape is
    // what is matched now — a `media_type` test with no `;` or newline before its `break` — which
    // survives a change to WHICH types are admitted and still fails if the stop is merged away or
    // deleted. The two assertions above are what forbid the `||` this plan's predecessor removed.
    // The `[^|\n]` is load-bearing and was added after a mutation got past the first draft: a
    // folded `if (next.kind === 'gone' || !SET.has(next.detail?.media_type)) break;` still matches
    // `media_type...) break;`, so without excluding `|` this arm passes while the stop is NOT its
    // own — which is the one thing its name claims. (The `never ORs` arms above caught that
    // mutation, so the suite was never blind to it; this arm simply was.)
    expect(fn).toMatch(/\n\s*if \([^|\n]*media_type[^|\n]*\) break;/);
    // And the predicate is a NAMED set rather than a literal, which is what lets a test compare this
    // runtime's copy of the fact against the client's (`prd/102` q6 (a)'s owed cross-runtime arm).
    expect(fn).toMatch(/const CHAIN_FORMING_MEDIA_TYPES = new Set\(/);
  });

  it('treats a failed fetch and a deleted entry as two different branches, at BOTH fetch sites', () => {
    // Counted rather than merely matched, and that is the difference between this assertion
    // catching the regression and not: a `kind === 'failed'` test survives in syncOneSeries' first
    // fetch even when the mid-walk split is undone, so matching once proves nothing about the site
    // that actually had the defect. Two fetch sites, two of each branch — the first fetch's
    // failure is *unreachable* and the mid-walk one is *incomplete*, which is the whole reason
    // there are three counts (prd/50 finding 1).
    expect(fn.match(/kind === 'failed'/g) ?? []).toHaveLength(2);
    expect(fn.match(/kind === 'gone'/g) ?? []).toHaveLength(2);
  });
});

describe('the wire shape the client reads', () => {
  // The counts cross a process boundary, so nothing but this test fails when one side renames a
  // field: the function would keep returning a key the sentence never reads, and a failed run would
  // word itself as a healthy one. (`seriesWithNewSeasons` is excluded — it predates the plan and
  // SyncRepository.ts reads it too, so it is pinned by the existing suite already.)
  it.each(['seriesUnreachable', 'seriesIncomplete', 'failureClasses', 'stoppedEarly'])(
    'is named identically in the function and in syncResult.ts: %s',
    (field) => {
      expect(fn).toContain(field);
      expect(sentence).toContain(field);
    },
  );
});
