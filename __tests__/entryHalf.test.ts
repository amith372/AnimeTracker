// `entryHalf` — the one place the app asks which half an entry kind is counted in, and the guard
// behind plan 54 step 2's criterion 3 (`prd/40`: *adding a value to `EntryKind` later cannot
// compile silently*).
//
// **The real guard is `tsc`, not this file.** `entryHalf`'s `default` arm calls a function whose
// parameter is typed `never`, so adding a value to `EntryKind` makes that call a compile error and
// every one of the fifteen sites that now routes through here gets its answer from a function the
// compiler forced someone to update. What a Jest test *can* hold is the two mappings and the
// runtime behaviour of that arm — and the second one matters, because a kind can reach the domain
// from outside the type system (see the fail-soft case below).
//
// **Every expectation is derived from `prd/40`'s role reading, not from running the function**: the
// seasons half is chain-forming (ordered, episodic), the movies half is attaching (joins by any
// relation or stands alone). That reading is also why one function serves the counting sites and
// the episode-count sites alike.
//
// **The mutation bar (`prd/40` constraint 7), eight mutations, each alone**, and three of them
// survived for reasons worth writing down rather than hiding:
//  - swapping `entryHalf`'s two cases → 80 failures across 15 suites; filing an unknown kind with
//    the movies, or throwing on it, → the four assertions below, and nothing else.
//  - reverting `entryProgress` to a kind-equality partition → the "counted in a half" assertion.
//  - **reverting `everythingResolved` to `seasons.every(…) && movies.every(…)` → nothing fails,
//    and nothing could.** `entryHalf` is total, so the two filters now exhaust the entry list and
//    the old conjunction is equivalent again. The filters are what closed `prd/40`'s criterion-2
//    gap; that line states the criterion rather than enforcing it, and `seriesStatus.ts` says so.
//  - **reverting `numberEntriesByKind` and `entryKindLabel` to their kind-equality ternaries →
//    nothing fails either**, and that is criterion 6 rather than a hole: those two sites already
//    treated an unknown kind as a season, so routing them through `entryHalf` is deliberately the
//    same answer today. What catches them is `tsc`, not Jest — see the next item.
//  - **criterion 3, the one that matters: adding `| 'ONA'` to `EntryKind` fails `tsc`**, with
//    exactly one error — `src/domain/types.ts(45,35): Argument of type '"ONA"' is not assignable
//    to parameter of type 'never'` — at the `default` arm. One error in the one place that has to
//    make the decision, after which every site reads the new kind's half. Before this step the
//    same mutation compiled clean and produced a wrong status.
import { entryProgress, groupEntriesByKind, numberEntriesByKind } from '@/domain/series';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import { entryHalf, type EntryKind } from '@/domain/types';

/** A kind no build of this app has ever had, standing in for whatever a later plan adds (an ONA,
 *  an OVA, a special) or for a `series_entries.kind` value written by something newer than the
 *  code reading it. Cast because the whole point is that the type system does not have it. */
const UNKNOWN_KIND = 'ONA' as EntryKind;

describe('entryHalf', () => {
  it('counts a TV season in the seasons half', () => {
    expect(entryHalf('TV_SEASON')).toBe('seasons');
  });

  it('counts a movie in the movies half', () => {
    expect(entryHalf('MOVIE')).toBe('movies');
  });

  // The fail-soft arm, and why it does not throw: `supabase/functions/shared-library/index.ts`:55
  // sends `kind` as a bare `string` out of Postgres, while the payload type on the client calls it
  // an `EntryKind`. So a stranger reading a shared library can be handed a kind this build has
  // never heard of, and `prd/40`'s edge case says that must not crash their page.
  //
  // 'seasons' specifically, because that is what all six of the fall-through sites did before this
  // function existed (`kind !== 'MOVIE'` → season), which is what makes criterion 6's "zero change
  // for a tv/movie library" true at the one place that could have broken it.
  it('files a kind it has never heard of with the seasons, rather than throwing', () => {
    expect(() => entryHalf(UNKNOWN_KIND)).not.toThrow();
    expect(entryHalf(UNKNOWN_KIND)).toBe('seasons');
  });
});

// The fifteen sites are not tested one by one — they now have no logic of their own to test. What
// is worth pinning is that the four *user-visible* consequences of an unknown kind are the ones
// `prd/40` measured as broken, each derived on paper from the rule above rather than read off the
// implementation.
describe('an entry of an unhandled kind, through the sites that used to drop it', () => {
  // `prd/40`'s criterion 2, and the bug that justified this step under every answer to q1: with
  // `everythingResolved` built from the two filtered lists, an unresolved entry in neither list
  // was in neither test. Derived: two resolved seasons + one unresolved entry → something is
  // outstanding → WATCHED_PARTIAL, whose seasons half now reads 2/3 because the unknown kind is
  // filed with the seasons.
  it('never lets the series derive WATCHED', () => {
    const status = deriveSeriesStatus('NONE', [
      { kind: 'TV_SEASON', orderIndex: 0, watchState: 'WATCHED' },
      { kind: 'TV_SEASON', orderIndex: 1, watchState: 'WATCHED' },
      { kind: UNKNOWN_KIND, orderIndex: 2, watchState: 'UNWATCHED' },
    ]);
    expect(status).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 2,
      totalSeasons: 3,
      watchedMovies: 0,
      totalMovies: 0,
    });
  });

  // The same list through the progress counts. Before this step `entryProgress` filtered by
  // `e.kind === kind`, so the entry was in neither half and the screen showed 2/2 seasons — a
  // complete count of an incomplete show.
  it('is counted in a half rather than in neither', () => {
    expect(
      entryProgress([
        { kind: 'TV_SEASON', watchState: 'WATCHED' },
        { kind: 'TV_SEASON', watchState: 'WATCHED' },
        { kind: UNKNOWN_KIND, watchState: 'UNWATCHED' },
      ]),
    ).toEqual({
      seasons: { watched: 2, total: 3, skipped: 0 },
      movies: { watched: 0, total: 0, skipped: 0 },
    });
  });

  // It was already numbered and grouped as a season before this step (two of the six
  // fall-throughs) — asserted so that routing both through `entryHalf` is pinned as *the same*
  // answer, which is what criterion 6 requires of the refactor.
  it('is numbered and grouped with the seasons, as it was before', () => {
    const entries = [{ kind: 'TV_SEASON' as EntryKind }, { kind: UNKNOWN_KIND }];
    expect(numberEntriesByKind(entries).map((n) => n.kindNumber)).toEqual([1, 2]);

    const groups = groupEntriesByKind(entries);
    expect(groups.map((g) => g.half)).toEqual(['seasons']);
    expect(groups[0].items).toHaveLength(2);
  });
});
