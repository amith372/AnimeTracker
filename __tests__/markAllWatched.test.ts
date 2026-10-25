// What "watched everything" means, pinned. The review surface
// (prd/5-reconcile-at-scale.md §8 step 4) was the first of the places the same bulk action was
// asked for (build_plan.md plan 14), so the rule lives in one tested function rather than being
// re-decided per screen. **All four surfaces now have one** — Series Detail, reconcile, the shared
// `EntryPicker` (the Add dialog and the drop sheet), and as of 2026-10-23 the monthly sync's
// new-shows checklist, which 22d found was the only tick surface without it and the one a
// returning user meets every month. The second describe block below is what holds that.
//
// Every figure below is counted off the fixture's own entry list, not read back from the
// implementation: each case states how many entries it holds in which state, and the expectation
// is that arithmetic.
import { readFileSync } from 'fs';
import { join } from 'path';
import { entriesToMarkWatched } from '@/domain/series';
import { isMarkableWithArcWrite, isTickableInPicker } from '@/domain/addChoice';
import { ONE_PIECE_ARCS, ONE_PIECE_MAL_ID } from '@/domain/arcs';
// The one import here that is not from src/domain/: `fullyWatchedArcKeys` is what
// markAllEntriesWatched actually calls, and the drop sheet's whole claim to the looser count is
// that it fills a *complete* arc set. seriesMapping.ts imports nothing but domain modules, so this
// costs the suite no Supabase client — see its header for why it sits in repositories/ at all.
import { fullyWatchedArcKeys } from '@/repositories/seriesMapping';
import type { EntryKind, WatchState } from '@/domain/types';

/** One entry, reduced to the id a caller writes and the state the rule turns on. */
function entry(id: string, kind: EntryKind, watchState: WatchState) {
  return { id, kind, watchState };
}

describe('entriesToMarkWatched', () => {
  test('flips the unwatched seasons and leaves the watched one alone', () => {
    // 3 seasons, season 1 already watched: 2 left to flip, and their ids are s2 and s3.
    const entries = [
      entry('s1', 'TV_SEASON', 'WATCHED'),
      entry('s2', 'TV_SEASON', 'UNWATCHED'),
      entry('s3', 'TV_SEASON', 'UNWATCHED'),
    ];
    expect(entriesToMarkWatched(entries).map((e) => e.id)).toEqual(['s2', 's3']);
  });

  test('includes movies, because the dual count is load-bearing everywhere else', () => {
    // 2 unwatched seasons + 1 unwatched movie = 3 to flip. Dropping the film would leave the
    // series reading "Watched 2/2 seasons, 0/1 movies" — still partial — after the action that
    // was offered as finishing it.
    const entries = [
      entry('s1', 'TV_SEASON', 'UNWATCHED'),
      entry('s2', 'TV_SEASON', 'UNWATCHED'),
      entry('m1', 'MOVIE', 'UNWATCHED'),
    ];
    expect(entriesToMarkWatched(entries).map((e) => e.id)).toEqual(['s1', 's2', 'm1']);
  });

  test("never touches a won't-watch mark", () => {
    // 4 entries: 1 watched, 2 skipped, 1 unwatched. Only the unwatched one is returned, so the
    // two deliberate skips survive an action that claims to mark everything.
    const entries = [
      entry('s1', 'TV_SEASON', 'WATCHED'),
      entry('s2', 'TV_SEASON', 'WONT_WATCH'),
      entry('s3', 'TV_SEASON', 'UNWATCHED'),
      entry('m1', 'MOVIE', 'WONT_WATCH'),
    ];
    expect(entriesToMarkWatched(entries).map((e) => e.id)).toEqual(['s3']);
  });

  test('a series with nothing outstanding yields nothing to write', () => {
    // 2 watched + 1 skipped, so every entry is already resolved: 0 to flip. This is what lets a
    // caller skip the round trip entirely rather than sending an update that changes no row.
    const entries = [
      entry('s1', 'TV_SEASON', 'WATCHED'),
      entry('s2', 'TV_SEASON', 'WATCHED'),
      entry('m1', 'MOVIE', 'WONT_WATCH'),
    ];
    expect(entriesToMarkWatched(entries)).toEqual([]);
  });

  test('an empty entry list yields nothing', () => {
    expect(entriesToMarkWatched([])).toEqual([]);
  });

  test("hands back the caller's own objects, not copies", () => {
    // The caller reads an id and a MAL id off these to build its write (and to expand arc keys),
    // so a projection would cost it the rest of the entry.
    const unwatched = entry('s1', 'TV_SEASON', 'UNWATCHED');
    expect(entriesToMarkWatched([unwatched])[0]).toBe(unwatched);
  });
});

// Reads the source tree, like __tests__/entryKindGroups.test.ts and for the same reason: "every
// surface that ticks entries offers the bulk action" is a property of four files at once, and the
// one that lacked it for a year compiled and typechecked perfectly well without it.
/// <reference types="node" />
describe('every tick surface offers the bulk action', () => {
  const repoRoot = join(__dirname, '..');
  const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

  /** The four surfaces that draw a tickable entry list. `EntryPicker` serves two of them. */
  const TICK_SURFACES = [
    'app/series/[id].tsx',
    'app/reconcile.tsx',
    'app/onboarding/new-shows.tsx',
    'src/components/EntryPicker.tsx',
  ] as const;

  it.each(TICK_SURFACES)('%s offers a bulk action', (surface) => {
    // Either wording: Detail and the picker say "Mark all", reconcile says "Watched everything".
    expect(read(surface)).toMatch(/Mark all|Watched everything/);
  });

  it.each(TICK_SURFACES)('%s decides what "all" means through the shared rule', (surface) => {
    // The two shapes the four take: a real write reads each entry's stored state through
    // `entriesToMarkWatched` (Detail, reconcile via markAllEntriesWatched, new-shows on its own
    // pending rows), and the Add dialog's picker is handed a set by a caller whose entries are all
    // UNWATCHED until Add is pressed. What none of them does is re-test `watchState` inline.
    const body = read(surface);
    expect(/entriesToMarkWatched|markAllEntriesWatched|onMarkAll/.test(body)).toBe(true);
  });

  it('leaves the new-shows checklist marking its own pending rows, not writing to Postgres', () => {
    // The distinction that makes this surface different from the other three: there is no
    // `series.id` to write to until Add to library is pressed, so a `markAllEntriesWatched` call
    // here would be a write against an id that does not exist yet.
    const body = read('app/onboarding/new-shows.tsx');
    expect(body).toContain('entriesToMarkWatched(');
    // A *call*, not a mention: the file names the repository function in the comment that says why
    // it does not use it, and that sentence is worth keeping.
    expect(body).not.toContain('markAllEntriesWatched(');
    expect(body).not.toMatch(/import[^;]*markAllEntriesWatched/);
  });
});

// build_plan.md 29c / prd/13-three-fixes-wave-2.md step 2 — the half of "what does all mean" the
// two `EntryPicker` callers do *not* share.
//
// `EntryPicker` counted outstanding rows through `isTickableInPicker`, which excludes an
// arc-tracked entry. Right for `AddSeriesDialog` (its Mark all sets a local ticked set, so it has
// no row and no arc write) and wrong for `DropSheet`, whose Mark all is `markAllEntriesWatched` —
// which *does* fill `watched_arc_keys` through `fullyWatchedArcKeys`. So dropping One Piece, whose
// only unresolved entry is its arc-tracked season, greyed the button out over a press that would
// have worked. The mirror image of 26e: there the count promised more than the button did.
describe('what a "Mark all" can reach depends on whether it can write arcs', () => {
  /** One entry, reduced to what the two predicates read: a MAL id (for the arc lookup) and a
   * state. Distinct from `entry()` above, whose row id is what the *write* path needs. */
  function pickerEntry(malId: number, watchState: WatchState) {
    return { malId, watchState };
  }

  /**
   * `EntryPicker`'s own count, restated here on purpose.
   *
   * The `!watchedMalIds.has` clause deliberately stayed in the component (PRD 13 q3 A: a caller
   * that passed a number instead would restate the arithmetic, which is 26e reintroduced one level
   * up), so a test of the predicates alone could not tell 0 from 1 on the fixtures below. What
   * stops this copy drifting is the source scan in the next describe block, which pins that the
   * component still chooses between these same two predicates and nothing else.
   */
  function outstanding(
    entries: ReadonlyArray<{ malId: number; watchState: WatchState }>,
    marksArcs: boolean,
  ): number {
    const isOutstanding = marksArcs ? isMarkableWithArcWrite : isTickableInPicker;
    const watchedMalIds = new Set(entries.filter((e) => e.watchState === 'WATCHED').map((e) => e.malId));
    return entries.filter((e) => isOutstanding(e) && !watchedMalIds.has(e.malId)).length;
  }

  test('the show the defect was on: the arc season is outstanding only to the caller that can fill it', () => {
    // One Piece as the drop sheet sees it at the moment of the bug: 2 entries, the arc-tracked
    // season still UNWATCHED and its film already WATCHED.
    //
    // Counted off that list, not off a run. Add dialog: the arc entry is excluded by the predicate
    // and the film is in the ticked set, so nothing is left — 0, and its button is correctly
    // greyed. Drop sheet: the film is still in the ticked set, but the arc entry now counts —
    // 1, and its button must be live.
    const entries = [
      pickerEntry(ONE_PIECE_MAL_ID, 'UNWATCHED'),
      pickerEntry(13, 'WATCHED'),
    ];
    expect(outstanding(entries, false)).toBe(0);
    expect(outstanding(entries, true)).toBe(1);
    // And the press is not a no-op: `entriesToMarkWatched` is arc-agnostic and always was, so the
    // write the enabled button makes has exactly that one entry in it. 1 UNWATCHED of the 2.
    expect(entriesToMarkWatched(entries)).toHaveLength(1);
  });

  test('an ordinary unwatched season is outstanding to both, so the flag only ever adds', () => {
    // The same series plus an UNWATCHED season — 3 entries. Add dialog: the extra season alone, 1.
    // Drop sheet: that season and the arc entry, 2. This is the direction guarantee: switching the
    // flag on can only raise the count, never lower it, so no caller's working button can be
    // turned off by this change.
    const entries = [
      pickerEntry(ONE_PIECE_MAL_ID, 'UNWATCHED'),
      pickerEntry(13, 'WATCHED'),
      pickerEntry(99, 'UNWATCHED'),
    ];
    expect(outstanding(entries, false)).toBe(1);
    expect(outstanding(entries, true)).toBe(2);
    expect(entriesToMarkWatched(entries)).toHaveLength(2);
  });

  test('a skip is still resolved under either rule, which is 26e surviving', () => {
    // 1 WATCHED season + 1 WONT_WATCH film, no arc entry: every entry is resolved, so both counts
    // are 0 and both buttons are greyed. The arc clause is the only thing the new predicate drops
    // — had it dropped the skip clause too, this fixture would offer an enabled "Mark all" that
    // marked nothing, which is exactly the Snackbar 26e removed.
    const entries = [pickerEntry(1, 'WATCHED'), pickerEntry(2, 'WONT_WATCH')];
    expect(outstanding(entries, false)).toBe(0);
    expect(outstanding(entries, true)).toBe(0);
    expect(entriesToMarkWatched(entries)).toEqual([]);
  });

  test('an arc-tracked entry already marked wont-watch is reached by neither', () => {
    // The one case where the two predicates agree about the arc entry itself: a skip outranks the
    // arc question, because `WONT_WATCH` already counts as resolved everywhere in the model. 1
    // entry, 0 outstanding either way.
    const entries = [pickerEntry(ONE_PIECE_MAL_ID, 'WONT_WATCH')];
    expect(outstanding(entries, false)).toBe(0);
    expect(outstanding(entries, true)).toBe(0);
  });

  test('the arc set the enabled button fills is the whole set, not a partial one', () => {
    // What makes the drop sheet's count honest rather than a different lie: `markAllEntriesWatched`
    // fills every defined arc for the entry, so `fullyWatchedArcKeys` must hand back one key per
    // arc. A shorter list would mean the button marks the season watched over an incomplete arc
    // set, which is the thing `isTickableOnAdd` exists to prevent.
    expect(fullyWatchedArcKeys(ONE_PIECE_MAL_ID)).toHaveLength(ONE_PIECE_ARCS.length);
    // 12, counted off the ONE_PIECE_ARCS literal: East Blue, Alabasta, Sky Island, Water 7,
    // Thriller Bark, Summit War, Fish-Man Island, Dressrosa, Whole Cake Island, Wano, Egghead,
    // Elbaf. Spelled out because the figure is the thing being pinned, and because a `key:` count
    // over the file reads 13 — the `Arc` type declares one too.
    expect(ONE_PIECE_ARCS).toHaveLength(12);
    // And nothing else in the app is arc-tracked, which is what makes 29c narrow: the defect needed
    // this one id *and* for its row to be the series' last unresolved one.
    expect(fullyWatchedArcKeys(13)).toBeNull();
  });
});

// The component half of the above: that `EntryPicker` still chooses between those two predicates,
// and that each caller still makes the choice its own write can honour. None of this is
// load-bearing for a typecheck — `marksArcs` is optional, so a caller that silently loses it
// compiles and renders a greyed-out button, which is the defect itself coming back.
describe('each EntryPicker caller asks for the rule its own write can honour', () => {
  const repoRoot = join(__dirname, '..');
  const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

  it('the picker selects between the two shared predicates rather than restating either', () => {
    const body = read('src/components/EntryPicker.tsx');
    expect(body).toContain('marksArcs ? isMarkableWithArcWrite : isTickableInPicker');
    // The clause that stayed here, which is why the flag is a boolean and not a count.
    expect(body).toContain('!watchedMalIds.has(e.malId)');
    // No inline re-test of either rule — `arcsForMalId` and a bare `WONT_WATCH` comparison are the
    // two expressions the shared predicates exist to be the only home of.
    expect(body).not.toContain('arcsForMalId');
    expect(body).not.toMatch(/watchState !== 'WONT_WATCH'/);
  });

  /** A file with its comment lines dropped, so an assertion about the *code* is not satisfied — or
   * tripped — by prose. Both callers name `marksArcs` in a comment explaining their choice, so an
   * assertion over the raw text would pass for the drop sheet and fail for the Add dialog on the
   * strength of the sentences alone. Same technique as __tests__/errorMessage.test.ts's. */
  const code = (rel: string): string =>
    read(rel)
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\/?\*)/.test(line))
      .join('\n');

  it('the drop sheet passes marksArcs, because markAllEntriesWatched fills the arc set', () => {
    expect(code('src/components/DropSheet.tsx')).toContain('marksArcs');
  });

  it('the Add dialog does not, because it has no row to write an arc set to', () => {
    // Asserted as an absence, and it is the assertion that matters most of the three: `marksArcs`
    // is an optional prop, so this caller acquiring it would compile, typecheck and render — a
    // watched One Piece with none of its arcs checked, which is the lie the whole predicate split
    // exists to keep impossible.
    expect(code('src/components/AddSeriesDialog.tsx')).not.toContain('marksArcs');
  });
});

// Plan 26b: the commit is one transaction, not two statements with a rollback that lies.
//
// The old shape issued a bulk `.in('id', plainIds)` update and then a per-arc-entry `.eq('id')`
// update. `optimisticLibraryUpdate` treats the whole callback as one unit, so a failure of the
// second after the first had committed rolled the cache back over data that had really landed and
// told the user nothing was marked. A source test rather than a behavioural one because what
// failed was the *shape* of the commit, and the shape is what must not come back.
describe('mark all commits atomically', () => {
  const repoRoot = join(__dirname, '..');
  const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');
  const repository = read('src/repositories/AnimeRepository.ts');
  const migration = read('supabase/migrations/20261023010000_mark_entries_watched.sql');

  /** `markAllEntriesWatched`'s body alone — the file holds a dozen other writes that legitimately
   * use the PostgREST builder, and only this one had two statements to collapse. */
  const body = repository.slice(
    repository.indexOf('export async function markAllEntriesWatched'),
    repository.indexOf('export async function dismissReconcileReview'),
  );

  it('issues exactly one write, through the RPC', () => {
    expect(body).toContain("supabase.rpc('mark_entries_watched'");
    // The two statements it replaced. Either returning is the defect returning.
    expect(body).not.toContain(".in('id'");
    expect(body).not.toContain("from('series_entries')");
  });

  it('sends both halves in that one call', () => {
    expect(body).toContain('p_plain_ids: plainIds');
    expect(body).toMatch(/p_arc: \[\.\.\.arcKeysByEntryId\]/);
  });

  // The client sends `{id, keys}` objects and the function reads `->>'id'` and `->'keys'`. These
  // are two files that must agree on a shape no type checks, which is exactly the kind of pair
  // that drifts silently.
  it('agrees with the migration on the argument names and the arc shape', () => {
    expect(migration).toContain('mark_entries_watched(p_plain_ids uuid[], p_arc jsonb)');
    expect(migration).toContain("arc->>'id'");
    expect(migration).toContain("arc->'keys'");
  });

  // security invoker is what makes RLS apply, and the grant is what makes the call reachable at
  // all. The function would otherwise run as its owner and quietly ignore every policy on the
  // table — the one way a fix like this turns into a much worse bug than the one it replaced.
  it('runs as the caller and is granted only to authenticated', () => {
    expect(migration).toContain('security invoker');
    expect(migration).toContain('grant execute on function public.mark_entries_watched(uuid[], jsonb) to authenticated;');
    expect(migration).not.toMatch(/mark_entries_watched[^;]*to service_role/);
  });

  // The count the user is shown is the server's, not the client's own target list — a row deleted
  // on another device between the cache read and the call simply is not there to update.
  it('reports the server’s row count rather than the target count', () => {
    expect(body).toContain('return updated;');
    expect(body).not.toContain('return targets.length;');
  });
});
