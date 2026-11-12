// plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
// Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
// landed all five of its steps.
//
// plan 14 step 3 — the library-wide rollup the Library header states and the share page's
// subheading already states. Every figure below is derived from the entries listed beside it, on
// paper, and never read off what the implementation returned.
import { entryProgress, libraryTotals, type SeriesEntry } from '@/domain/series';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import { progressPhrase } from '@/domain/statusLabel';

/** A full `SeriesEntry`, so the cases below pass the shape the Library's own `Series` carries. */
function entry(id: number, kind: SeriesEntry['kind'], watchState: SeriesEntry['watchState']): SeriesEntry {
  return {
    id: String(id),
    malId: id,
    kind,
    orderIndex: id,
    title: `entry ${id}`,
    episodeCount: 12,
    watchState,
    airingStatus: 'FINISHED',
    watchedArcKeys: null,
  };
}

function show(...entries: SeriesEntry[]) {
  return { entries };
}

describe('libraryTotals', () => {
  test('sums within each half and never across them', () => {
    // Show A: S1 watched, S2 won't-watch (resolved), S3 outstanding -> 2/3 seasons, 1 skipped.
    //         M1 watched -> 1/1 movies.
    // Show B: S1 and S2 both watched -> 2/2 seasons, no movies at all.
    // Show C: a standalone film, outstanding -> no seasons, 0/1 movies.
    // Seasons: watched 2 + 2 + 0 = 4, total 3 + 2 + 0 = 5, skipped 1 + 0 + 0 = 1.
    // Movies:  watched 1 + 0 + 0 = 1, total 1 + 0 + 1 = 2, skipped 0.
    const library = [
      show(
        entry(1, 'TV_SEASON', 'WATCHED'),
        entry(2, 'TV_SEASON', 'WONT_WATCH'),
        entry(3, 'TV_SEASON', 'UNWATCHED'),
        entry(4, 'MOVIE', 'WATCHED'),
      ),
      show(entry(5, 'TV_SEASON', 'WATCHED'), entry(6, 'TV_SEASON', 'WATCHED')),
      show(entry(7, 'MOVIE', 'UNWATCHED')),
    ];
    expect(libraryTotals(library)).toEqual({
      seasons: { watched: 4, total: 5, skipped: 1 },
      movies: { watched: 1, total: 2, skipped: 0 },
    });
    // The wording the header renders from it — two halves, both present.
    expect(progressPhrase(libraryTotals(library))).toBe('4/5 seasons, 1/2 movies');
  });

  test('an empty library totals zero in both halves, and words as nothing at all', () => {
    // Section 5 case 1. Zeros rather than null: `progressPhrase` turns a pair of empty halves into
    // "", which is the header's cue to render no line above the empty state. Deciding *that* is
    // the header's job, not this function's.
    expect(libraryTotals([])).toEqual({
      seasons: { watched: 0, total: 0, skipped: 0 },
      movies: { watched: 0, total: 0, skipped: 0 },
    });
    expect(progressPhrase(libraryTotals([]))).toBe('');
  });

  test('one show with nothing marked is 0 of its total, not nothing to say', () => {
    // Section 5 case 2. Five seasons, none of them resolved -> 0/5, and 0/0 movies. "0/5 seasons"
    // is the correct line for a library you have added one show to and watched none of;
    // suppressing it as though it were the empty case is the failure this pins.
    const library = [
      show(
        entry(1, 'TV_SEASON', 'UNWATCHED'),
        entry(2, 'TV_SEASON', 'UNWATCHED'),
        entry(3, 'TV_SEASON', 'UNWATCHED'),
        entry(4, 'TV_SEASON', 'UNWATCHED'),
        entry(5, 'TV_SEASON', 'UNWATCHED'),
      ),
    ];
    expect(libraryTotals(library)).toEqual({
      seasons: { watched: 0, total: 5, skipped: 0 },
      movies: { watched: 0, total: 0, skipped: 0 },
    });
    expect(progressPhrase(libraryTotals(library))).toBe('0/5 seasons');
  });

  test('a library of only films drops the seasons half rather than printing 0/0', () => {
    // Section 5 case 3. Two standalone movies, one seen -> movies 1/2, seasons 0/0. The half is
    // still returned as zeros; `progressPhrase` is what drops it, and this is the test that the
    // Library does not have to re-implement that trimming (section 4).
    const library = [show(entry(1, 'MOVIE', 'WATCHED')), show(entry(2, 'MOVIE', 'UNWATCHED'))];
    expect(libraryTotals(library)).toEqual({
      seasons: { watched: 0, total: 0, skipped: 0 },
      movies: { watched: 1, total: 2, skipped: 0 },
    });
    expect(progressPhrase(libraryTotals(library))).toBe('1/2 movies');
  });

  test('a Dropped or Watched-forgot show counts its marks exactly as they stand', () => {
    // Section 5 case 4, settled by matching `app/s/[slug].tsx`'s own rollup, which sums every
    // show's progress with no status filter at all. The function cannot do otherwise:
    // `manualStatus` is not in its parameter type.
    // Dropped show: S1 watched, S2 and S3 outstanding -> 1/3.
    // Watched-forgot show: both seasons outstanding -> 0/2.
    // Seasons: watched 1 + 0 = 1, total 3 + 2 = 5.
    const library = [
      show(
        entry(1, 'TV_SEASON', 'WATCHED'),
        entry(2, 'TV_SEASON', 'UNWATCHED'),
        entry(3, 'TV_SEASON', 'UNWATCHED'),
      ),
      show(entry(4, 'TV_SEASON', 'UNWATCHED'), entry(5, 'TV_SEASON', 'UNWATCHED')),
    ];
    expect(libraryTotals(library)).toEqual({
      seasons: { watched: 1, total: 5, skipped: 0 },
      movies: { watched: 0, total: 0, skipped: 0 },
    });
    expect(progressPhrase(libraryTotals(library))).toBe('1/5 seasons');
  });

  test('is the sum of entryProgress per show, so it reads a status-carrying library the same way', () => {
    // Two shows handed over with the manual statuses they would really carry. A status-bearing
    // object is accepted and changes nothing, which is the structural guarantee that the owner's
    // header and the stranger's subheading cannot diverge by status.
    const dropped = {
      manualStatus: 'DROPPED' as const,
      entries: [entry(1, 'TV_SEASON', 'WATCHED'), entry(2, 'TV_SEASON', 'UNWATCHED')],
    };
    const forgot = {
      manualStatus: 'WATCHED_FORGOT' as const,
      entries: [entry(3, 'TV_SEASON', 'UNWATCHED'), entry(4, 'MOVIE', 'UNWATCHED')],
    };
    // Seasons: 1 + 0 of 2 + 1 = 1/3. Movies: 0/1.
    expect(libraryTotals([dropped, forgot])).toEqual({
      seasons: { watched: 1, total: 3, skipped: 0 },
      movies: { watched: 0, total: 1, skipped: 0 },
    });
    // And the halves are literally entryProgress's, added up.
    const a = entryProgress(dropped.entries);
    const b = entryProgress(forgot.entries);
    expect(libraryTotals([dropped, forgot])).toEqual({
      seasons: {
        watched: a.seasons.watched + b.seasons.watched,
        total: a.seasons.total + b.seasons.total,
        skipped: a.seasons.skipped + b.seasons.skipped,
      },
      movies: {
        watched: a.movies.watched + b.movies.watched,
        total: a.movies.total + b.movies.total,
        skipped: a.movies.skipped + b.movies.skipped,
      },
    });
  });

  test('is a plain tally, so a gap counts where the status label would not', () => {
    // One show, seasons 1 and 3 resolved and season 2 not. The rollup counts 2 of 3; the status
    // pill on that show's own row reads 1/3, because its X is the consecutive run from season 1.
    // Both are right and they answer different questions (how much have I got through / where am
    // I up to) — this pins that the header is the first of the two, deliberately.
    const entries = [
      entry(1, 'TV_SEASON', 'WATCHED'),
      entry(2, 'TV_SEASON', 'UNWATCHED'),
      entry(3, 'TV_SEASON', 'WATCHED'),
    ];
    expect(libraryTotals([show(...entries)]).seasons).toEqual({ watched: 2, total: 3, skipped: 0 });
    const status = deriveSeriesStatus('NONE', entries);
    expect(status.kind).toBe('WATCHED_PARTIAL');
    if (status.kind === 'WATCHED_PARTIAL') expect(status.watchedSeasons).toBe(1);
  });

  test('sums skipped as a subset of watched, never as a third column', () => {
    // Show A: three seasons, every one won't-watch -> 3/3 resolved, all three of them skips.
    // Show B: two seasons watched -> 2/2 resolved, none skipped.
    // Seasons: watched 3 + 2 = 5, total 5, skipped 3 + 0 = 3 — so the entries actually *seen* are
    // watched - skipped = 2, and the sum of two subsets is still a subset of the sum.
    const library = [
      show(
        entry(1, 'TV_SEASON', 'WONT_WATCH'),
        entry(2, 'TV_SEASON', 'WONT_WATCH'),
        entry(3, 'TV_SEASON', 'WONT_WATCH'),
      ),
      show(entry(4, 'TV_SEASON', 'WATCHED'), entry(5, 'TV_SEASON', 'WATCHED')),
    ];
    const totals = libraryTotals(library);
    expect(totals.seasons).toEqual({ watched: 5, total: 5, skipped: 3 });
    expect(totals.seasons.skipped).toBeLessThanOrEqual(totals.seasons.watched);
    // The wording never reads skipped, so a fully-skipped library still reads as fully resolved.
    expect(progressPhrase(totals)).toBe('5/5 seasons');
  });

  test('a show with no entries contributes nothing and does not break the sum', () => {
    // A real row can hold no entries (a series whose grouping dropped every ONA/special —
    // SPECS.md §3's note). It adds 0 to both halves rather than throwing, and the one real
    // show beside it is still counted: 1/2 seasons.
    const library = [
      show(),
      show(entry(1, 'TV_SEASON', 'WATCHED'), entry(2, 'TV_SEASON', 'UNWATCHED')),
    ];
    expect(libraryTotals(library)).toEqual({
      seasons: { watched: 1, total: 2, skipped: 0 },
      movies: { watched: 0, total: 0, skipped: 0 },
    });
  });
});
