// src/repositories/sharedLibraryMapping.ts — what a shared-library payload means (plan 4 step 3;
// the decisions are `SPECS.md` §9).
//
// **Plan 4's PRD was deleted 2026-10-16 when the plan closed, so the numbered criterion below
// resolves with `git show 9978805:prd/2-public-share.md`, its final
// revision** — `SPECS.md` §9 carries the decisions but not the criteria.
//
// The property under test is success criterion 5: a viewer and the owner must never read a
// different status for the same show. The mapping is what carries that, by handing the payload
// straight to the app's own deriveSeriesStatus instead of reading a label off the wire — so these
// cases are deliberately the awkward ones from the status rules (a broken season streak, a
// WONT_WATCH that counts as done, a manual status that overrides a complete library), checked
// through the public payload shape rather than through a Postgres row.
//
// Every figure below is counted by hand from the entries written above it, never read off what the
// implementation returned.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { deriveScopedSeriesStatus } from '@/domain/seriesStatus';
import {
  sharedLibraryHeading,
  toSharedLibrary,
  type SharedEntryPayload,
  type SharedLibraryPayload,
  type SharedSeriesPayload,
} from '@/repositories/sharedLibraryMapping';

function season(orderIndex: number, watchState: SharedEntryPayload['watchState']): SharedEntryPayload {
  return { kind: 'TV_SEASON', orderIndex, episodeCount: 12, watchState, airingStatus: 'FINISHED' };
}

function movie(orderIndex: number, watchState: SharedEntryPayload['watchState']): SharedEntryPayload {
  return { kind: 'MOVIE', orderIndex, episodeCount: 1, watchState, airingStatus: 'FINISHED' };
}

function series(overrides: Partial<SharedSeriesPayload> = {}): SharedSeriesPayload {
  return {
    title: 'Demon Slayer',
    coverUrl: 'https://example.invalid/cover.jpg',
    genres: ['Action'],
    type: 'SERIES',
    manualStatus: 'NONE',
    entries: [],
    ...overrides,
  };
}

function payload(rows: SharedSeriesPayload[], displayName: string | null = null): SharedLibraryPayload {
  return { displayName, series: rows };
}

describe('toSharedLibrary', () => {
  test('derives the two counts independently', () => {
    // 5 seasons, the first 3 watched; 3 movies, 2 of them watched. Seasons 1-2-3 are an unbroken
    // run from the start, so X is 3 of 5; movies are a plain tally, 2 of 3.
    const [row] = toSharedLibrary(
      payload([
        series({
          entries: [
            season(1, 'WATCHED'),
            season(2, 'WATCHED'),
            season(3, 'WATCHED'),
            season(4, 'UNWATCHED'),
            season(5, 'UNWATCHED'),
            movie(1, 'WATCHED'),
            movie(2, 'WATCHED'),
            movie(3, 'UNWATCHED'),
          ],
        }),
      ]),
    ).series;

    expect(row.status).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 3,
      totalSeasons: 5,
      watchedMovies: 2,
      totalMovies: 3,
    });
  });

  test('a gap in the seasons breaks the streak', () => {
    // Seasons 1 and 3 watched, 2 not. The run from season 1 stops at 1, so this is 1/3 — not 2/3.
    // A viewer reading "Watched 2/3" would be told the show is nearly finished when the next
    // thing to watch is season 2.
    const [row] = toSharedLibrary(
      payload([series({ entries: [season(1, 'WATCHED'), season(2, 'UNWATCHED'), season(3, 'WATCHED')] })]),
    ).series;

    expect(row.status).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 1,
      totalSeasons: 3,
      watchedMovies: 0,
      totalMovies: 0,
    });
  });

  test("a WONT_WATCH entry counts as done and doesn't break the streak", () => {
    // 3 watched + 1 skipped of 5: the run reaches 4. This is the mark that lets a show someone is
    // genuinely finished with stop reading as unfinished on a page they published.
    const [row] = toSharedLibrary(
      payload([
        series({
          entries: [
            season(1, 'WATCHED'),
            season(2, 'WATCHED'),
            season(3, 'WATCHED'),
            season(4, 'WONT_WATCH'),
            season(5, 'UNWATCHED'),
          ],
        }),
      ]),
    ).series;

    expect(row.status).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 4,
      totalSeasons: 5,
      watchedMovies: 0,
      totalMovies: 0,
    });
  });

  test('every entry resolved reads as Watched', () => {
    const [row] = toSharedLibrary(
      payload([series({ entries: [season(1, 'WATCHED'), season(2, 'WONT_WATCH'), movie(1, 'WATCHED')] })]),
    ).series;

    expect(row.status).toEqual({ kind: 'WATCHED' });
  });

  test('an unseen film keeps a fully-watched series partial', () => {
    // Both seasons seen, the film not: 2/2 seasons and 0/1 movies, which is partial rather than
    // Watched. The two counts are independent precisely so this case can't hide.
    const [row] = toSharedLibrary(
      payload([series({ entries: [season(1, 'WATCHED'), season(2, 'WATCHED'), movie(1, 'UNWATCHED')] })]),
    ).series;

    expect(row.status).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 2,
      totalSeasons: 2,
      watchedMovies: 0,
      totalMovies: 1,
    });
  });

  test('a manual status wins over a complete library', () => {
    // Dropped stays dropped even with every entry resolved — the owner's deliberate choice, and
    // the scope says a dropped show is published like any other.
    const [row] = toSharedLibrary(
      payload([series({ manualStatus: 'DROPPED', entries: [season(1, 'WATCHED'), season(2, 'WATCHED')] })]),
    ).series;

    expect(row.status).toEqual({ kind: 'DROPPED' });
  });

  test('a standalone movie derives from its own entry', () => {
    // No seasons at all, so this is 0/0 seasons and 0/1 movies. It must not read as Watched just
    // because it has nothing else outstanding — an unseen film imported from a plan-to-watch list
    // would otherwise be published as already watched.
    const [row] = toSharedLibrary(
      payload([series({ type: 'STANDALONE_MOVIE', entries: [movie(1, 'UNWATCHED')] })]),
    ).series;

    expect(row.status).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 0,
      totalSeasons: 0,
      watchedMovies: 0,
      totalMovies: 1,
    });
  });

  test('carries the fields the page renders, and defaults the ones a row may lack', () => {
    const [row] = toSharedLibrary(
      payload([
        series({
          title: 'Mushishi',
          coverUrl: null,
          // `genres` is jsonb; an old row can hold null, and a page that trusted it would throw on
          // .length rather than simply showing no genres.
          genres: null as unknown as string[],
          entries: [season(1, 'WATCHED')],
        }),
      ]),
    ).series;

    expect(row.title).toBe('Mushishi');
    expect(row.coverUrl).toBeNull();
    expect(row.genres).toEqual([]);
    expect(row.type).toBe('SERIES');
  });

  test('carries a plain resolved-of-total tally for the progress bar', () => {
    // 3 of 5 seasons and 2 of 3 movies resolved -> 5 of 8 overall, which is what the bar fills to.
    const [row] = toSharedLibrary(
      payload([
        series({
          entries: [
            season(1, 'WATCHED'),
            season(2, 'WATCHED'),
            season(3, 'WATCHED'),
            season(4, 'UNWATCHED'),
            season(5, 'UNWATCHED'),
            movie(1, 'WATCHED'),
            movie(2, 'WATCHED'),
            movie(3, 'UNWATCHED'),
          ],
        }),
      ]),
    ).series;

    expect(row.progress).toEqual({
      seasons: { watched: 3, total: 5, skipped: 0 },
      movies: { watched: 2, total: 3, skipped: 0 },
    });
  });

  test('the tally counts a gap that the status label does not', () => {
    // Seasons 1 and 3 watched, 2 not. The label is run-based and says 1/3 ("where am I up to");
    // the tally is 2/3 ("how much have I got through"). They are different questions and the two
    // numbers are allowed to differ — the Series Detail screen already pairs them this way. This
    // test exists so that pairing is deliberate rather than something a later change "fixes".
    const [row] = toSharedLibrary(
      payload([series({ entries: [season(1, 'WATCHED'), season(2, 'UNWATCHED'), season(3, 'WATCHED')] })]),
    ).series;

    expect(row.status).toMatchObject({ kind: 'WATCHED_PARTIAL', watchedSeasons: 1, totalSeasons: 3 });
    expect(row.progress.seasons).toEqual({ watched: 2, total: 3, skipped: 0 });
  });

  test('counts WONT_WATCH as resolved in the tally too', () => {
    // Same rule as the status derivation: the mark means "I'm done with this one", so a bar that
    // ignored it would show a show you have finished as permanently incomplete.
    const [row] = toSharedLibrary(
      payload([series({ entries: [season(1, 'WATCHED'), season(2, 'WONT_WATCH'), season(3, 'UNWATCHED')] })]),
    ).series;

    expect(row.progress.seasons).toEqual({ watched: 2, total: 3, skipped: 1 });
  });

  test('publishes the skipped subset of each half, from the watch state it already carried', () => {
    // Seasons: S1 seen, S2 skipped, S3 seen, S4 outstanding -> 3 of 4 resolved, 1 of those a skip.
    // Movies: the one film skipped -> 1 of 1 resolved, that one a skip. No new published field is
    // involved: `watchState` is already on every entry in the payload, so the viewer's bar can
    // draw "counted as done, never watched" from exactly what the page was always sent.
    const [row] = toSharedLibrary(
      payload([
        series({
          entries: [
            season(1, 'WATCHED'),
            season(2, 'WONT_WATCH'),
            season(3, 'WATCHED'),
            season(4, 'UNWATCHED'),
            movie(1, 'WONT_WATCH'),
          ],
        }),
      ]),
    ).series;

    expect(row.progress).toEqual({
      seasons: { watched: 3, total: 4, skipped: 1 },
      movies: { watched: 1, total: 1, skipped: 1 },
    });
  });

  test('a series skipped end to end reads as watched, with every resolution a skip', () => {
    // Two seasons and a film, all three WONT_WATCH: the status derives to WATCHED (the mark means
    // "I'm done with this one"), both halves are full, and every count in them is a skip. A viewer
    // must read this the same way the owner does — a full bar, entirely in the skipped tone —
    // rather than as a show watched to the end, which is the one thing the old summed bar could
    // not express at all.
    const [row] = toSharedLibrary(
      payload([series({ entries: [season(1, 'WONT_WATCH'), season(2, 'WONT_WATCH'), movie(1, 'WONT_WATCH')] })]),
    ).series;

    expect(row.status).toEqual({ kind: 'WATCHED' });
    expect(row.progress).toEqual({
      seasons: { watched: 2, total: 2, skipped: 2 },
      movies: { watched: 1, total: 1, skipped: 1 },
    });
  });

  test('gives a manual-status series real counts, which its status has none of', () => {
    // A dropped show derives to {kind:'DROPPED'} with no figures at all. "1/4 seasons in, then
    // dropped" is exactly the row a reader wants a number on, which is why the tally is computed
    // from the entries rather than read off the status.
    const [row] = toSharedLibrary(
      payload([
        series({
          manualStatus: 'DROPPED',
          entries: [season(1, 'WATCHED'), season(2, 'UNWATCHED'), season(3, 'UNWATCHED'), season(4, 'UNWATCHED')],
        }),
      ]),
    ).series;

    expect(row.status).toEqual({ kind: 'DROPPED' });
    expect(row.progress.seasons).toEqual({ watched: 1, total: 4, skipped: 0 });
  });

  test('carries what the page needs to re-derive under a lens', () => {
    // The Series/Movies filter on the public page is the Library's COUNT scope, not a row filter:
    // it re-runs the real deriveScopedSeriesStatus over one half of the entries. That only works
    // if the mapping hands the page both inputs that function takes, so this pins them.
    const entries = [
      season(1, 'WATCHED'),
      season(2, 'WATCHED'),
      season(3, 'WATCHED'),
      season(4, 'WATCHED'),
      season(5, 'WATCHED'),
      movie(1, 'WATCHED'),
      movie(2, 'UNWATCHED'),
    ];
    const [row] = toSharedLibrary(payload([series({ entries })])).series;

    expect(row.manualStatus).toBe('NONE');
    expect(row.entries).toHaveLength(7);

    const input = row.entries.map((e) => ({ kind: e.kind, orderIndex: e.orderIndex, watchState: e.watchState }));

    // Both halves: 5 of 5 seasons are done but one film is not, so the show is still partial.
    expect(row.status).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 5,
      totalSeasons: 5,
      watchedMovies: 1,
      totalMovies: 2,
    });
    // Seasons only: every season is watched and the unwatched film is out of scope, so this half
    // reads as finished — the lens is what makes "Watched" a true answer here rather than a lie.
    expect(deriveScopedSeriesStatus(row.manualStatus, input, 'SEASONS')).toEqual({ kind: 'WATCHED' });
    // Films only: 1 of 2, with no seasons counted at all.
    expect(deriveScopedSeriesStatus(row.manualStatus, input, 'MOVIES')).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 0,
      totalSeasons: 0,
      watchedMovies: 1,
      totalMovies: 2,
    });
  });

  test('an empty library maps to an empty list, not a failure', () => {
    expect(toSharedLibrary(payload([]))).toEqual({ displayName: null, series: [] });
  });
});

// Plan 67 / prd/53 — the row key, and the two things it has to be. **That PRD was deleted
// 2026-11-22**, when plan 67's last check cleared, and it reads with
// `git show d7f4397:prd/53-the-keys-that-deny-the-filters.md` — its final revision, 513 lines,
// verified by content rather than by regenerating the sha. (Added by plan 90 step 2: this was the
// one citation in the repo that resolved through neither of the two routes — no pointer here and
// no row in build_plan.md's citation key — and the 2026-11-23 sweep built to catch exactly that
// could not see it, its grep matching `prd/<n>-<name>.md` where this line names a bare number.)
//
// The defect: `app/s/[slug].tsx` keyed its FlatList by index into the **filtered** array while
// three chip filters narrow that array, so removing one row re-keyed every row below it and handed
// each cell a different show — text re-rendered correctly, covers did not. `toSharedLibrary` now
// stamps each row with its position in the **unfiltered** response instead.
//
// Every key below is counted by hand off the rows written above it. The third case is the property
// the whole plan turns on, and it is deliberately written as "these keys are NOT what an index over
// the filtered array would have given", because that is the thing that was wrong.
describe('toSharedLibrary row keys', () => {
  test('stamps each row with its position in the response', () => {
    // Four rows in this order, so the positions are 0, 1, 2, 3 and the titles pair off with them.
    const { series: rows } = toSharedLibrary(
      payload([
        series({ title: 'Akira' }),
        series({ title: 'Barakamon' }),
        series({ title: 'Cowboy Bebop' }),
        series({ title: 'Dorohedoro' }),
      ]),
    );

    expect(rows.map((row) => row.key)).toEqual(['0', '1', '2', '3']);
    expect(rows.map((row) => [row.title, row.key])).toEqual([
      ['Akira', '0'],
      ['Barakamon', '1'],
      ['Cowboy Bebop', '2'],
      ['Dorohedoro', '3'],
    ]);
  });

  test('keys stay distinct when two rows are identical in every field a reader can see', () => {
    // The first two rows share a title, a type and an entry count — the collision any
    // content-derived key would hit, and the reason the key is positional instead. React warns on
    // duplicate keys and may omit a child, so on this page a duplicate would be a show silently
    // missing from someone's public list.
    const { series: rows } = toSharedLibrary(
      payload([
        series({ title: 'Fruits Basket', type: 'SERIES', entries: [season(1, 'WATCHED')] }),
        series({ title: 'Fruits Basket', type: 'SERIES', entries: [season(1, 'WATCHED')] }),
        series({ title: 'Monster' }),
      ]),
    );

    expect(rows.map((row) => row.key)).toEqual(['0', '1', '2']);
    expect(new Set(rows.map((row) => row.key)).size).toBe(3);
  });

  test('a filtered subset keeps each row’s key — the property an index key fails', () => {
    // Five rows. Filtering to "not Action" drops positions 0 and 2, which is the worst case for an
    // index key: the very first row goes, so every survivor's position in the filtered array is
    // lower than the position it actually holds.
    const { series: rows } = toSharedLibrary(
      payload([
        series({ title: 'Akira', genres: ['Action'] }),
        series({ title: 'Barakamon', genres: ['Slice of Life'] }),
        series({ title: 'Cowboy Bebop', genres: ['Action'] }),
        series({ title: 'Dorohedoro', genres: ['Comedy'] }),
        series({ title: 'Erased', genres: ['Mystery'] }),
      ]),
    );

    const kept = rows.filter((row) => !row.genres.includes('Action'));

    // Survivors are the rows that were at 1, 3 and 4, so those are the keys they keep.
    expect(kept.map((row) => row.title)).toEqual(['Barakamon', 'Dorohedoro', 'Erased']);
    expect(kept.map((row) => row.key)).toEqual(['1', '3', '4']);

    // And the point of the plan: an index over the filtered array would have called these same
    // three rows 0, 1 and 2 — a different name for every one of them, which is exactly how a cell
    // ended up holding another show's cover.
    const asFilteredIndices = kept.map((_, index) => String(index));
    expect(asFilteredIndices).toEqual(['0', '1', '2']);
    kept.forEach((row, index) => {
      expect(row.key).not.toBe(asFilteredIndices[index]);
    });
  });
});

// The two sites the stamping depends on, read as source because neither is reachable from a call to
// `toSharedLibrary`: the consumer that has to read `key` instead of an index, and the `order by`
// that makes a position an identity in the first place. Same approach as
// __tests__/entryRowShape.test.ts, and for the same reason — "nothing keys this list by index" is a
// property of the file, not of any value the mapping returns.
describe('what the row key depends on', () => {
  const read = (rel: string): string => readFileSync(join(__dirname, '..', rel), 'utf8');

  test('the share page keys its list on the stamped key and not on an index', () => {
    const page = read('app/s/[slug].tsx');
    expect(page).toContain('keyExtractor={(s) => s.key}');
    // The exact shape this plan removed. Its return would still compile and still render.
    expect(page).not.toContain('keyExtractor={(_, index) => String(index)}');
  });

  test('the Edge Function still orders the series, which is what makes a position stable', () => {
    // toSharedLibrary's header says so, and nothing in the client can enforce it: drop this
    // `.order` and the same library can come back in a different order on the window-focus refetch
    // the page inherits, at which point the stamped positions name different shows than they did a
    // moment earlier.
    expect(read('supabase/functions/shared-library/index.ts')).toContain(".order('title')");
  });
});

describe('sharedLibraryHeading', () => {
  test('uses the name the sharer typed', () => {
    expect(sharedLibraryHeading('Amith')).toBe('Amith’s anime list');
  });

  test('falls back to a neutral phrase when there is no name', () => {
    // Never anything the app already holds about them — no address, no MyAnimeList username, no
    // account id. That is the whole of the PRD's "whose list it is" decision.
    expect(sharedLibraryHeading(null)).toBe('A shared anime list');
    expect(sharedLibraryHeading(undefined)).toBe('A shared anime list');
  });

  test('treats a blank name as no name', () => {
    // Postgres rejects '' and the client normalizes blanks to null, but a payload is a wire format
    // and a heading that renders as nothing is the sort of thing only production finds.
    expect(sharedLibraryHeading('   ')).toBe('A shared anime list');
  });

  test('trims a name rather than publishing the spaces', () => {
    expect(sharedLibraryHeading('  Amith  ')).toBe('Amith’s anime list');
  });
});
