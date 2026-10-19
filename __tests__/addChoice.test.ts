// Rewritten for prd/7-how-far-and-why.md §8 step 2. The suite it replaces asserted that "Watched"
// marked season 1 and only season 1; §7 q4 reversed that, so those cases are not adjusted, they are
// gone — the behaviour they pinned is the behaviour the step removes.
//
// Every expected figure below is worked out from the inputs in the comment above it, never read
// off what the implementation returned (CLAUDE.md).
import { applyAddChoice, defaultWatchedMalIds, isTickableOnAdd, needsEntryPicker } from '@/domain/addChoice';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import { ONE_PIECE_MAL_ID } from '@/domain/arcs';
import type { ReconcileEntry, ReconcileSeries } from '@/domain/reconcileSeries';

function entry(malId: number, orderIndex: number, kind: ReconcileEntry['kind'] = 'TV_SEASON'): ReconcileEntry {
  return {
    malId,
    kind,
    orderIndex,
    title: `Entry ${malId}`,
    episodeCount: 12,
    airingStatus: 'FINISHED',
    watchState: 'UNWATCHED',
  };
}

function series(entries: ReconcileEntry[], type: ReconcileSeries['type'] = 'SERIES'): ReconcileSeries {
  return {
    title: 'Test show',
    coverUrl: null,
    genres: [],
    rootMalId: 1,
    type,
    manualStatus: 'NONE',
    entries,
  };
}

describe('isTickableOnAdd', () => {
  it('excludes the one arc-tracked entry and nothing else', () => {
    expect(isTickableOnAdd(entry(10, 0))).toBe(true);
    expect(isTickableOnAdd(entry(ONE_PIECE_MAL_ID, 0))).toBe(false);
  });
});

describe('needsEntryPicker', () => {
  // Two entries, so there is a choice to make, on each of the four choices that can carry ticks.
  it('is shown for every choice but PLAN once a series has more than one entry', () => {
    const two = [entry(10, 0), entry(11, 1)];
    expect(needsEntryPicker('WATCHED', two)).toBe(true);
    expect(needsEntryPicker('CURRENTLY_WATCHING', two)).toBe(true);
    expect(needsEntryPicker('DROPPED', two)).toBe(true);
    expect(needsEntryPicker('WATCHED_FORGOT', two)).toBe(true);
    expect(needsEntryPicker('PLAN', two)).toBe(false);
  });

  // One entry: nothing to pick between, whatever the choice. A standalone movie is this case.
  it('is skipped for a single-entry series, on every choice', () => {
    const one = [entry(10, 0)];
    expect(needsEntryPicker('WATCHED', one)).toBe(false);
    expect(needsEntryPicker('DROPPED', one)).toBe(false);
    expect(needsEntryPicker('PLAN', one)).toBe(false);
  });
});

describe('defaultWatchedMalIds', () => {
  // Three seasons, ids 10/11/12. "Watched" means all of them (§7 q4), so the expected set is the
  // three ids as given.
  it('ticks every entry for Watched', () => {
    expect(defaultWatchedMalIds('WATCHED', [entry(10, 0), entry(11, 1), entry(12, 2)])).toEqual([10, 11, 12]);
  });

  // Two seasons and a film. The dual count means the film is as much "the show" as the seasons,
  // so all three ids are expected, not just the two TV ones.
  it('includes movies, not just seasons', () => {
    expect(defaultWatchedMalIds('WATCHED', [entry(10, 0), entry(11, 1), entry(20, 2, 'MOVIE')])).toEqual([10, 11, 20]);
  });

  // One ordinary season (12) and One Piece (21). 21 is derived from its arcs and the Add path has
  // no arc state, so only 12 is expected.
  it('leaves an arc-tracked entry out', () => {
    expect(defaultWatchedMalIds('WATCHED', [entry(12, 0), entry(ONE_PIECE_MAL_ID, 1)])).toEqual([12]);
  });

  // The other four choices say nothing about progress on their own — the picker is where that is
  // said — so every one of them starts empty however many entries there are.
  it('ticks nothing for the four real statuses', () => {
    const three = [entry(10, 0), entry(11, 1), entry(12, 2)];
    expect(defaultWatchedMalIds('PLAN', three)).toEqual([]);
    expect(defaultWatchedMalIds('CURRENTLY_WATCHING', three)).toEqual([]);
    expect(defaultWatchedMalIds('DROPPED', three)).toEqual([]);
    expect(defaultWatchedMalIds('WATCHED_FORGOT', three)).toEqual([]);
  });
});

describe('applyAddChoice', () => {
  it('sets the manual status for the four deliberate statuses', () => {
    const result = applyAddChoice(series([entry(10, 0), entry(11, 1)]), 'PLAN', []);
    expect(result.manualStatus).toBe('PLAN');
    expect(result.entries.every((e) => e.watchState === 'UNWATCHED')).toBe(true);
  });

  // "Watched" is a derived status, so the manual one stays NONE and the ticks carry the meaning.
  it('leaves Watched on Auto and marks exactly what was ticked', () => {
    const result = applyAddChoice(series([entry(10, 0), entry(11, 1), entry(12, 2)]), 'WATCHED', [10, 11, 12]);
    expect(result.manualStatus).toBe('NONE');
    expect(result.entries.map((e) => e.watchState)).toEqual(['WATCHED', 'WATCHED', 'WATCHED']);
  });

  // Plan 10, the whole point of it: six seasons, three of them ticked, dropped. The status is the
  // user's word for the show; the ticks are how far they got, and both are recorded.
  it('records progress on a dropped show — the status and the ticks are independent', () => {
    const six = [entry(10, 0), entry(11, 1), entry(12, 2), entry(13, 3), entry(14, 4), entry(15, 5)];
    const result = applyAddChoice(series(six), 'DROPPED', [10, 11, 12]);
    expect(result.manualStatus).toBe('DROPPED');
    expect(result.entries.map((e) => e.watchState)).toEqual([
      'WATCHED',
      'WATCHED',
      'WATCHED',
      'UNWATCHED',
      'UNWATCHED',
      'UNWATCHED',
    ]);
  });

  // The ticked set is the complete statement, so an entry left out of it is UNWATCHED even where
  // the ids are not contiguous — seasons 1 and 3 of 3 ticked, season 2 not.
  it('an entry absent from the set is unwatched, including in the middle of a run', () => {
    const result = applyAddChoice(series([entry(10, 0), entry(11, 1), entry(12, 2)]), 'WATCHED', [10, 12]);
    expect(result.entries.map((e) => e.watchState)).toEqual(['WATCHED', 'UNWATCHED', 'WATCHED']);
  });

  // The guard, not the picker: an arc-tracked id passed in anyway must not produce a WATCHED entry
  // with no arcs filled. Season 12 is ticked and takes effect; One Piece is ticked and does not.
  it('refuses to mark an arc-tracked entry even when its id is in the set', () => {
    const result = applyAddChoice(series([entry(12, 0), entry(ONE_PIECE_MAL_ID, 1)]), 'WATCHED', [12, ONE_PIECE_MAL_ID]);
    expect(result.entries.map((e) => e.watchState)).toEqual(['WATCHED', 'UNWATCHED']);
  });

  it('marks the movie itself for a standalone movie, which has no seasons', () => {
    const result = applyAddChoice(series([entry(20, 0, 'MOVIE')], 'STANDALONE_MOVIE'), 'WATCHED', [20]);
    expect(result.entries[0].watchState).toBe('WATCHED');
    expect(deriveSeriesStatus(result.manualStatus, result.entries).kind).toBe('WATCHED');
  });

  // Three seasons and two films, all ticked. Every entry resolved with no manual status derives to
  // Watched — the state the old season-1-only behaviour could never reach from the Add dialog.
  // (Film ids 20 and 22, not 21: 21 is One Piece's real MAL id, and the arc guard would silently
  // leave that entry unwatched. A fixture id is only arbitrary until it collides with a real one.)
  it('a fully-ticked multi-entry show derives straight to Watched', () => {
    const entries = [entry(10, 0), entry(11, 1), entry(12, 2), entry(20, 3, 'MOVIE'), entry(22, 4, 'MOVIE')];
    const result = applyAddChoice(series(entries), 'WATCHED', [10, 11, 12, 20, 22]);
    expect(deriveSeriesStatus(result.manualStatus, result.entries).kind).toBe('WATCHED');
  });

  // Six seasons, three ticked, on Auto. deriveSeriesStatus counts the consecutive run from season
  // 1, which here is 3 (ids 10/11/12 at orderIndex 0/1/2), out of 6 — and no movies, so 0/0.
  it('a partly-ticked show derives to Watched 3/6 seasons', () => {
    const six = [entry(10, 0), entry(11, 1), entry(12, 2), entry(13, 3), entry(14, 4), entry(15, 5)];
    const result = applyAddChoice(series(six), 'WATCHED', [10, 11, 12]);
    expect(deriveSeriesStatus(result.manualStatus, result.entries)).toMatchObject({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 3,
      totalSeasons: 6,
      watchedMovies: 0,
      totalMovies: 0,
    });
  });

  // Two seasons and one film; the seasons ticked, the film not. The seasons half completes (2/2)
  // and the movies half does not (0/1) — which is the case the dual count exists for, and the one
  // a seasons-only picker would have got wrong.
  it('keeps the two halves separate when only the seasons are ticked', () => {
    const entries = [entry(10, 0), entry(11, 1), entry(20, 2, 'MOVIE')];
    const result = applyAddChoice(series(entries), 'WATCHED', [10, 11]);
    expect(deriveSeriesStatus(result.manualStatus, result.entries)).toMatchObject({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 2,
      totalSeasons: 2,
      watchedMovies: 0,
      totalMovies: 1,
    });
  });

  // The two no-picker paths, end to end: what defaultWatchedMalIds hands applyAddChoice when the
  // dialog skips step 2. A single-season show added as Watched must still reach Watched, and a
  // PLAN add must still touch nothing.
  it('the picker-less paths land where they did before', () => {
    const single = series([entry(10, 0)]);
    const watched = applyAddChoice(single, 'WATCHED', defaultWatchedMalIds('WATCHED', single.entries));
    expect(deriveSeriesStatus(watched.manualStatus, watched.entries).kind).toBe('WATCHED');

    const planned = applyAddChoice(single, 'PLAN', defaultWatchedMalIds('PLAN', single.entries));
    expect(planned.manualStatus).toBe('PLAN');
    expect(planned.entries[0].watchState).toBe('UNWATCHED');
  });
});
