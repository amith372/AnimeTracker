// Reads the client source tree, the same way __tests__/tasteProfileFunction.test.ts and
// __tests__/deleteAccount.test.ts read a single Edge Function's, and for the same reason: what
// matters here cannot be reached from Jest any other way. There is no harness for a real Postgres
// on this machine (a local Supabase needs Docker), so "which rows can this app delete" is a
// property of the source rather than of a run.
//
// What it holds is one claim, made in prd/5-reconcile-at-scale.md (§7 q4, criterion 5) and in
// CLAUDE.md's Feature specs §2: **nothing in the app can wipe a library except Account → delete
// everything.** That is what makes "correcting a mark never destroys a won't-watch mark, a manual
// status or a `liked` flag" true by construction rather than by warning — none of those three come
// from MyAnimeList, so no import can give them back.
//
// Step 5 bought that claim by deleting replaceAllSeries and dropping the replace_library RPC
// (20261019010000_drop_replace_library.sql). The regression it guards against is silent: a future
// session re-adding a bulk "reseed the library" write would compile, typecheck, pass every other
// test, and quietly undo the position. Both files said in comments not to do it; a comment does not
// fail a build.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');

/**
 * Every .ts/.tsx file under the given directories, as [relative path, contents] pairs.
 *
 * A hand-rolled walk rather than `readdirSync(dir, { recursive: true })`, which needs a newer Node
 * than this repo pins — the point of this file is to keep working, not to use the newest call.
 * Scanning src/ and app/ (not __tests__/) is also what keeps this file from matching itself: it
 * necessarily names the very identifiers it forbids.
 */
function clientSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
        out.push([rel, readFileSync(join(repoRoot, rel), 'utf8')]);
      }
    }
  };
  walk('src');
  walk('app');
  return out;
}

const sources = clientSourceFiles();

describe('no path in the app wipes a library', () => {
  test('finds the client source tree at all', () => {
    // Guards every assertion below: a walk that silently returned nothing would make all of them
    // vacuously true, which is the one way this file could pass while meaning nothing.
    expect(sources.length).toBeGreaterThan(50);
    expect(sources.map(([path]) => path)).toContain('src/repositories/AnimeRepository.ts');
  });

  test('the destructive full-replace re-import is gone, both halves', () => {
    // The RPC name and the function that called it. Either one reappearing is the same regression,
    // and naming both means a half-revert fails too.
    const offenders = sources
      .filter(([, source]) => source.includes('replace_library') || source.includes('replaceAllSeries'))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });

  test('every delete against the library is filtered to one series by id', () => {
    // deleteSeries is the only delete the client makes here, and it removes exactly the row the
    // user pressed remove on (series_entries follows via the FK's on-delete-cascade). An unfiltered
    // delete, or one filtered by user_id, is a wipe wearing a different name — so the filter, not
    // the absence of deletes, is the assertion.
    const deletes = /from\('(series_entries|series)'\)\s*\.delete\(\)([^\n;]*)/g;
    const unfiltered: string[] = [];
    for (const [path, source] of sources) {
      for (const match of source.matchAll(deletes)) {
        if (!match[2].includes(".eq('id'")) unfiltered.push(`${path}: ${match[0].trim()}`);
      }
    }
    expect(unfiltered).toEqual([]);
  });

  test('deleteSeries still exists, so the test above has something to have checked', () => {
    // Without this, the delete assertion would also pass on a tree that had stopped deleting
    // anything — i.e. it would stop being able to fail for the right reason.
    const repository = sources.find(([path]) => path === 'src/repositories/AnimeRepository.ts');
    expect(repository?.[1]).toContain('export async function deleteSeries(');
    expect(repository?.[1]).toContain(".from('series').delete().eq('id', seriesId)");
  });
});
