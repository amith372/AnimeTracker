// Rewritten for prd/7-how-far-and-why.md §8 step 2. The suite it replaces asserted that "Watched"
// marked season 1 and only season 1; §7 q4 reversed that, so those cases are not adjusted, they are
// gone — the behaviour they pinned is the behaviour the step removes.
//
// Extended for §8 step 5 (the reason chips): the three `needsSecondStep` / `needsDropReason`
// blocks and the two reason cases under `applyAddChoice`. The fourth argument every existing case
// now passes is `null` — "no reason given", which is what every path but the Add dialog's Dropped
// one sends and the state every row written before that step is in.
//
// Every expected figure below is worked out from the inputs in the comment above it, never read
// off what the implementation returned (CLAUDE.md).
import {
  applyAddChoice,
  defaultWatchedMalIds,
  isTickableInPicker,
  isTickableOnAdd,
  needsDropReason,
  needsEntryPicker,
  needsSecondStep,
} from '@/domain/addChoice';
import { entriesToMarkWatched } from '@/domain/series';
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

describe('isTickableInPicker', () => {
  // 26e. The picker's rule is isTickableOnAdd *plus* "not already a skip", and the bug was the
  // header's count knowing only the first half.
  const skipped = (malId: number): ReconcileEntry => ({ ...entry(malId, 0), watchState: 'WONT_WATCH' });

  it('excludes a skip as well as the arc-tracked entry', () => {
    expect(isTickableInPicker(entry(10, 0))).toBe(true);
    expect(isTickableInPicker(skipped(10))).toBe(false);
    expect(isTickableInPicker(entry(ONE_PIECE_MAL_ID, 0))).toBe(false);
  });

  it('still admits a watched entry, which is tickable and merely already ticked', () => {
    // The distinction the count depends on: a WATCHED entry is excluded by being in
    // `watchedMalIds`, not by this predicate, so unticking it is possible. A skip is excluded here,
    // which is why its row draws no box at all.
    expect(isTickableInPicker({ ...entry(10, 0), watchState: 'WATCHED' })).toBe(true);
  });

  it("agrees with what Mark all actually writes, which is the invariant 26e broke", () => {
    // A drop sheet's picker over four real rows: S1 watched, S2 skipped, S3 outstanding, and One
    // Piece. `watchedMalIds` is the WATCHED set (DropSheet.tsx), so by hand the tickable-and-
    // unticked rows are S3 alone — one. `entriesToMarkWatched` keeps only UNWATCHED, which is S3
    // and One Piece; of those, one is tickable. So both sides read 1, and the button is enabled.
    const rows: ReconcileEntry[] = [
      { ...entry(10, 0), watchState: 'WATCHED' },
      { ...entry(11, 1), watchState: 'WONT_WATCH' },
      { ...entry(12, 2), watchState: 'UNWATCHED' },
      { ...entry(ONE_PIECE_MAL_ID, 3), watchState: 'UNWATCHED' },
    ];
    const watchedMalIds = new Set(rows.filter((e) => e.watchState === 'WATCHED').map((e) => e.malId));
    const outstanding = rows.filter((e) => isTickableInPicker(e) && !watchedMalIds.has(e.malId)).length;

    expect(outstanding).toBe(1);
    expect(entriesToMarkWatched(rows).filter(isTickableInPicker).length).toBe(1);
  });

  it('reads zero on the series that used to offer an enabled button that marked nothing', () => {
    // The reported case: two entries, S1 watched and S2 skipped. Nothing is UNWATCHED, so Mark all
    // would write no rows; the old count said 1, because the skip was not in the WATCHED set.
    const rows: ReconcileEntry[] = [
      { ...entry(10, 0), watchState: 'WATCHED' },
      { ...entry(11, 1), watchState: 'WONT_WATCH' },
    ];
    const watchedMalIds = new Set([10]);

    expect(rows.filter((e) => isTickableInPicker(e) && !watchedMalIds.has(e.malId)).length).toBe(0);
    expect(entriesToMarkWatched(rows)).toEqual([]);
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

describe('needsDropReason', () => {
  // Dropped and nothing else. The other four statuses raise no verdict to record: a show on Plan
  // to watch has not been started, one being watched has not been judged, and Watched /
  // Watched-forgot are not complaints about the show at all.
  it('is true for Dropped alone', () => {
    expect(needsDropReason('DROPPED')).toBe(true);
    expect(needsDropReason('PLAN')).toBe(false);
    expect(needsDropReason('CURRENTLY_WATCHING')).toBe(false);
    expect(needsDropReason('WATCHED_FORGOT')).toBe(false);
    expect(needsDropReason('WATCHED')).toBe(false);
  });
});

describe('needsSecondStep', () => {
  // With more than one entry it agrees with needsEntryPicker exactly, because the picker alone is
  // already reason enough to have a step: four choices in, PLAN out.
  it('matches the picker on a multi-entry series', () => {
    const two = [entry(10, 0), entry(11, 1)];
    expect(needsSecondStep('WATCHED', two)).toBe(true);
    expect(needsSecondStep('CURRENTLY_WATCHING', two)).toBe(true);
    expect(needsSecondStep('DROPPED', two)).toBe(true);
    expect(needsSecondStep('WATCHED_FORGOT', two)).toBe(true);
    expect(needsSecondStep('PLAN', two)).toBe(false);
  });

  // The case the predicate exists for, and the gap it closed: one entry, so nothing to pick — but
  // Dropped still has a why. Black Clover, the show plan 16's request was written about, is a
  // single entry, so under needsEntryPicker alone the feature's own example could never have
  // carried a reason. The other four stay skipped: with nothing to pick and nothing to ask, a
  // second step would be an empty screen between the user and Add.
  it('a one-entry series gets a second step for Dropped and for nothing else', () => {
    const one = [entry(10, 0)];
    expect(needsSecondStep('DROPPED', one)).toBe(true);
    expect(needsSecondStep('WATCHED', one)).toBe(false);
    expect(needsSecondStep('CURRENTLY_WATCHING', one)).toBe(false);
    expect(needsSecondStep('WATCHED_FORGOT', one)).toBe(false);
    expect(needsSecondStep('PLAN', one)).toBe(false);
  });

  // PLAN is excluded by needsEntryPicker and is not Dropped, so neither half can let it through —
  // worth pinning separately, since "plan to watch, dropped before starting" is the one
  // combination a careless `||` could produce.
  it('never shows a step for PLAN, at any entry count', () => {
    expect(needsSecondStep('PLAN', [entry(10, 0)])).toBe(false);
    expect(needsSecondStep('PLAN', [entry(10, 0), entry(11, 1), entry(12, 2)])).toBe(false);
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
    const result = applyAddChoice(series([entry(10, 0), entry(11, 1)]), 'PLAN', [], []);
    expect(result.manualStatus).toBe('PLAN');
    expect(result.entries.every((e) => e.watchState === 'UNWATCHED')).toBe(true);
  });

  // "Watched" is a derived status, so the manual one stays NONE and the ticks carry the meaning.
  it('leaves Watched on Auto and marks exactly what was ticked', () => {
    const result = applyAddChoice(series([entry(10, 0), entry(11, 1), entry(12, 2)]), 'WATCHED', [10, 11, 12], []);
    expect(result.manualStatus).toBe('NONE');
    expect(result.entries.map((e) => e.watchState)).toEqual(['WATCHED', 'WATCHED', 'WATCHED']);
  });

  // Plan 10, the whole point of it: six seasons, three of them ticked, dropped. The status is the
  // user's word for the show; the ticks are how far they got, and both are recorded.
  it('records progress on a dropped show — the status and the ticks are independent', () => {
    const six = [entry(10, 0), entry(11, 1), entry(12, 2), entry(13, 3), entry(14, 4), entry(15, 5)];
    const result = applyAddChoice(series(six), 'DROPPED', [10, 11, 12], []);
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
    const result = applyAddChoice(series([entry(10, 0), entry(11, 1), entry(12, 2)]), 'WATCHED', [10, 12], []);
    expect(result.entries.map((e) => e.watchState)).toEqual(['WATCHED', 'UNWATCHED', 'WATCHED']);
  });

  // The guard, not the picker: an arc-tracked id passed in anyway must not produce a WATCHED entry
  // with no arcs filled. Season 12 is ticked and takes effect; One Piece is ticked and does not.
  it('refuses to mark an arc-tracked entry even when its id is in the set', () => {
    const result = applyAddChoice(
      series([entry(12, 0), entry(ONE_PIECE_MAL_ID, 1)]),
      'WATCHED',
      [12, ONE_PIECE_MAL_ID],
      [],
    );
    expect(result.entries.map((e) => e.watchState)).toEqual(['WATCHED', 'UNWATCHED']);
  });

  it('marks the movie itself for a standalone movie, which has no seasons', () => {
    const result = applyAddChoice(series([entry(20, 0, 'MOVIE')], 'STANDALONE_MOVIE'), 'WATCHED', [20], []);
    expect(result.entries[0].watchState).toBe('WATCHED');
    expect(deriveSeriesStatus(result.manualStatus, result.entries).kind).toBe('WATCHED');
  });

  // Three seasons and two films, all ticked. Every entry resolved with no manual status derives to
  // Watched — the state the old season-1-only behaviour could never reach from the Add dialog.
  // (Film ids 20 and 22, not 21: 21 is One Piece's real MAL id, and the arc guard would silently
  // leave that entry unwatched. A fixture id is only arbitrary until it collides with a real one.)
  it('a fully-ticked multi-entry show derives straight to Watched', () => {
    const entries = [entry(10, 0), entry(11, 1), entry(12, 2), entry(20, 3, 'MOVIE'), entry(22, 4, 'MOVIE')];
    const result = applyAddChoice(series(entries), 'WATCHED', [10, 11, 12, 20, 22], []);
    expect(deriveSeriesStatus(result.manualStatus, result.entries).kind).toBe('WATCHED');
  });

  // Six seasons, three ticked, on Auto. deriveSeriesStatus counts the consecutive run from season
  // 1, which here is 3 (ids 10/11/12 at orderIndex 0/1/2), out of 6 — and no movies, so 0/0.
  it('a partly-ticked show derives to Watched 3/6 seasons', () => {
    const six = [entry(10, 0), entry(11, 1), entry(12, 2), entry(13, 3), entry(14, 4), entry(15, 5)];
    const result = applyAddChoice(series(six), 'WATCHED', [10, 11, 12], []);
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
    const result = applyAddChoice(series(entries), 'WATCHED', [10, 11], []);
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
    const watched = applyAddChoice(single, 'WATCHED', defaultWatchedMalIds('WATCHED', single.entries), []);
    expect(deriveSeriesStatus(watched.manualStatus, watched.entries).kind).toBe('WATCHED');

    const planned = applyAddChoice(single, 'PLAN', defaultWatchedMalIds('PLAN', single.entries), []);
    expect(planned.manualStatus).toBe('PLAN');
    expect(planned.entries[0].watchState).toBe('UNWATCHED');
  });

  // Step 5's own case, and the one most likely to fail silently: a reason given in the dialog has
  // to survive all the way onto the object that gets written. Dropped three seasons into six,
  // because it was repetitive — the status, the ticks and the reason are three statements and all
  // three land.
  it('carries the reason through alongside the status and the ticks', () => {
    const six = [entry(10, 0), entry(11, 1), entry(12, 2), entry(13, 3), entry(14, 4), entry(15, 5)];
    const result = applyAddChoice(series(six), 'DROPPED', [10, 11, 12], ['REPETITIVE']);
    expect(result.dropReasons).toEqual(['REPETITIVE']);
    expect(result.manualStatus).toBe('DROPPED');
    expect(result.entries.filter((e) => e.watchState === 'WATCHED')).toHaveLength(3);
  });

  // **Several reasons, which is the whole of plan 40** (prd/26). Handed over in the order they
  // were tapped — TOO_LONG(4) then BORING(0) — and stored canonically, because this is the last
  // thing between the chips and `add_series` and a non-canonical stored value is a taste
  // fingerprint that depends on tap order (criterion 6).
  it('carries a whole set through, canonicalised', () => {
    const result = applyAddChoice(
      series([entry(10, 0), entry(11, 1)]),
      'DROPPED',
      [10],
      ['TOO_LONG', 'BORING'],
    );
    expect(result.dropReasons).toEqual(['BORING', 'TOO_LONG']);
  });

  // The normal state of every other add, and of every row written before step 5. Asserted as
  // `[]` rather than merely falsy: `toSeriesPayload` turns an empty set into the explicit null
  // Postgres wants (the column's `check` forbids `[]`), and it can only do that if what reaches it
  // is an array rather than `undefined`, which disappears from a JSON body entirely.
  it('leaves the reasons empty when none were given', () => {
    const result = applyAddChoice(series([entry(10, 0), entry(11, 1)]), 'DROPPED', [10], []);
    expect(result.dropReasons).toEqual([]);
  });
});
