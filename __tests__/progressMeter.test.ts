import { entryProgress, type SeriesEntry } from '@/domain/series';
import { isPartWayThrough, meterTracks, scopedProgressHalves } from '@/domain/progressMeter';
import { deriveScopedSeriesStatus, deriveSeriesStatus } from '@/domain/seriesStatus';
import { progressPhrase, statusLabel, type ProgressHalves } from '@/domain/statusLabel';

/** A halves value with the empty halves spelled out, so each test states only what it counts. */
function halves(partial: Partial<ProgressHalves>): ProgressHalves {
  const empty = { watched: 0, total: 0, skipped: 0 };
  return { seasons: partial.seasons ?? empty, movies: partial.movies ?? empty };
}

function entry(id: number, kind: SeriesEntry['kind'], watchState: SeriesEntry['watchState']): SeriesEntry {
  return { id: String(id), malId: id, kind, orderIndex: id, title: `entry ${id}`, episodeCount: 12, watchState, airingStatus: 'FINISHED', watchedArcKeys: null };
}

describe('meterTracks', () => {
  test('draws one track per half, seasons first', () => {
    // Seasons 3 of 5 resolved with 1 of those a skip: seen = (3-1)/5 = 0.4, skipped = 1/5 = 0.2,
    // and the 0.4 left empty is the two outstanding seasons. Movies 2 of 3, nothing skipped:
    // seen = 2/3, skipped = 0.
    const tracks = meterTracks(halves({
      seasons: { watched: 3, total: 5, skipped: 1 },
      movies: { watched: 2, total: 3, skipped: 0 },
    }));
    expect(tracks).toHaveLength(2);
    expect(tracks[0].half).toBe('seasons');
    expect(tracks[0].seen).toBeCloseTo(0.4, 5);
    expect(tracks[0].skipped).toBeCloseTo(0.2, 5);
    expect(tracks[1].half).toBe('movies');
    expect(tracks[1].seen).toBeCloseTo(2 / 3, 5);
    expect(tracks[1].skipped).toBe(0);
  });

  test('never sums the two halves into one fraction', () => {
    // The defect on the public share page, as a test (DESIGN.md § "Progress — two forms, and
    // which is which", which dates it to 2026-10-18): a show with every season watched and no
    // film seen is 5/5 and 0/3, which summed would draw one track at 5/8 = 0.625 — a show
    // reading 62% done when its seasons are finished outright. Two tracks at 1.0 and 0.0 is the
    // whole point of keeping the counts apart.
    const tracks = meterTracks(halves({
      seasons: { watched: 5, total: 5, skipped: 0 },
      movies: { watched: 0, total: 3, skipped: 0 },
    }));
    expect(tracks.map((t) => t.seen)).toEqual([1, 0]);
    expect(tracks.some((t) => Math.abs(t.seen - 0.625) < 0.001)).toBe(false);
  });

  test('a 0/0 half draws no track at all', () => {
    // A standalone movie has no seasons, so it gets exactly one track and no empty seasons
    // channel above it — matching progressPhrase, which words this series as "0/1 movies".
    const tracks = meterTracks(halves({ movies: { watched: 0, total: 1, skipped: 0 } }));
    expect(tracks).toHaveLength(1);
    expect(tracks[0]).toEqual({ half: 'movies', seen: 0, skipped: 0 });
  });

  test('a series with no entries at all draws nothing', () => {
    // Derivation calls this series WATCHED and there is no count to show; the component renders
    // null off this empty list rather than an empty track.
    expect(meterTracks(halves({}))).toEqual([]);
  });

  test('a wholly skipped half fills the track entirely in the skipped tone', () => {
    // Three seasons, every one WONT_WATCH: all three resolved (the status derives to WATCHED off
    // exactly this), all three skips. So nothing was seen and the full width is the dim tone —
    // seen 0, skipped 3/3 = 1.
    const tracks = meterTracks(halves({ seasons: { watched: 3, total: 3, skipped: 3 } }));
    expect(tracks[0]).toEqual({ half: 'seasons', seen: 0, skipped: 1 });
  });

  test('an untouched half draws an empty track rather than no track', () => {
    // Four seasons, none resolved — a plan-to-watch show. §7 q5 of the PRD takes the empty 0/4
    // track deliberately: "1/4 seasons in and dropped" is exactly the row the number matters on,
    // so the meter is drawn whenever the series has entries, not only once something is resolved.
    expect(meterTracks(halves({ seasons: { watched: 0, total: 4, skipped: 0 } }))).toEqual([
      { half: 'seasons', seen: 0, skipped: 0 },
    ]);
  });

  test('seen and skipped are disjoint slices that together cover the resolved part', () => {
    // The trap ProgressHalf names, as arithmetic one level down: `skipped` is a subset of
    // `watched`, but the two drawn slices are side by side, so seen + skipped must come to
    // watched/total exactly — 3 of 4 resolved is 0.75 of the track covered, as 0.5 seen + 0.25
    // skipped. If a later change makes the component add skipped *on top* of watched, this fails.
    const half = { watched: 3, total: 4, skipped: 1 };
    const track = meterTracks(halves({ seasons: half }))[0];
    expect(track.seen).toBeCloseTo(0.5, 5);
    expect(track.skipped).toBeCloseTo(0.25, 5);
    expect(track.seen + track.skipped).toBeCloseTo(half.watched / half.total, 5);
    expect(track.seen + track.skipped).toBeLessThanOrEqual(1);
  });

  test('the track counts a plain tally while the label counts the consecutive run', () => {
    // The deliberate split, now visible side by side for the first time — seasons 1 and 3 watched,
    // 2 outstanding. The label answers "where am I up to" and stops at the gap: 1 of 3. The track
    // answers "how much have I got through": 2 of 3 = 0.666..., two-thirds full beside a label
    // that says one third. Both are right; neither is a bug to be reconciled.
    const entries = [
      entry(1, 'TV_SEASON', 'WATCHED'),
      entry(2, 'TV_SEASON', 'UNWATCHED'),
      entry(3, 'TV_SEASON', 'WATCHED'),
    ];
    expect(statusLabel(deriveSeriesStatus('NONE', entries))).toBe('Watched 1/3 seasons');
    expect(meterTracks(entryProgress(entries))[0].seen).toBeCloseTo(2 / 3, 5);
  });
});

describe('scopedProgressHalves', () => {
  const both: ProgressHalves = {
    seasons: { watched: 3, total: 5, skipped: 1 },
    movies: { watched: 2, total: 3, skipped: 0 },
  };

  test('the ALL lens changes nothing', () => {
    expect(scopedProgressHalves(both, 'ALL')).toEqual(both);
  });

  test('picking Seasons leaves no movie track to draw', () => {
    // Criterion 6: the excluded half is *gone*, not greyed out and not still counting. A blanked
    // half is 0/0, which meterTracks already drops, so one lens serves both the component and the
    // phrase beside it.
    const scoped = scopedProgressHalves(both, 'SEASONS');
    expect(scoped.movies).toEqual({ watched: 0, total: 0, skipped: 0 });
    expect(meterTracks(scoped).map((t) => t.half)).toEqual(['seasons']);
  });

  test('picking Movies leaves no season track to draw', () => {
    const scoped = scopedProgressHalves(both, 'MOVIES');
    expect(scoped.seasons).toEqual({ watched: 0, total: 0, skipped: 0 });
    expect(meterTracks(scoped).map((t) => t.half)).toEqual(['movies']);
  });

  test('never touches the half it keeps, and never touches its input', () => {
    // The lens is a view, not an edit — the same reason deriveScopedSeriesStatus re-derives rather
    // than storing an override. Switching back to All has to restore the full rollup exactly, so
    // the kept half comes through byte-identical and the original object is unchanged.
    expect(scopedProgressHalves(both, 'SEASONS').seasons).toEqual({ watched: 3, total: 5, skipped: 1 });
    expect(scopedProgressHalves(both, 'MOVIES').movies).toEqual({ watched: 2, total: 3, skipped: 0 });
    expect(both.movies).toEqual({ watched: 2, total: 3, skipped: 0 });
  });

  test('narrows the meter exactly as deriveScopedSeriesStatus narrows the label', () => {
    // Five seasons with the first three watched, and three films untouched. Under Seasons-only the
    // label is "Watched 3/5 seasons" — the movies half is dropped from the wording because it is
    // 0/0 — so the row must draw exactly one track, 3/5 = 0.6 full. Two tracks there would be a
    // meter counting a half the label no longer mentions, which is criterion 5 broken by the lens.
    const entries = [
      entry(1, 'TV_SEASON', 'WATCHED'),
      entry(2, 'TV_SEASON', 'WATCHED'),
      entry(3, 'TV_SEASON', 'WATCHED'),
      entry(4, 'TV_SEASON', 'UNWATCHED'),
      entry(5, 'TV_SEASON', 'UNWATCHED'),
      entry(6, 'MOVIE', 'UNWATCHED'),
      entry(7, 'MOVIE', 'UNWATCHED'),
      entry(8, 'MOVIE', 'UNWATCHED'),
    ];
    expect(statusLabel(deriveScopedSeriesStatus('NONE', entries, 'SEASONS'))).toBe('Watched 3/5 seasons');
    const tracks = meterTracks(scopedProgressHalves(entryProgress(entries), 'SEASONS'));
    expect(tracks).toHaveLength(1);
    expect(tracks[0].seen).toBeCloseTo(0.6, 5);
    // And unscoped, the same library row says both halves and draws both tracks.
    expect(statusLabel(deriveSeriesStatus('NONE', entries))).toBe('Watched 3/5 seasons, 0/3 movies');
    expect(meterTracks(entryProgress(entries))).toHaveLength(2);
  });
});

describe('isPartWayThrough', () => {
  test('a finished series is not part-way through, so it draws no meter', () => {
    // Three seasons, all three watched. Resolved across both halves = 3 + 0 = 3; total = 3 + 0 = 3.
    // 3 is not strictly less than 3, so the gate fails — and the label beside it already says
    // "Watched", which a full bar can only restate.
    const entries = [
      entry(1, 'TV_SEASON', 'WATCHED'),
      entry(2, 'TV_SEASON', 'WATCHED'),
      entry(3, 'TV_SEASON', 'WATCHED'),
    ];
    expect(statusLabel(deriveSeriesStatus('NONE', entries))).toBe('Watched');
    expect(isPartWayThrough(entryProgress(entries))).toBe(false);
  });

  test('an untouched series is not part-way through either', () => {
    // Four seasons, none resolved: resolved = 0, total = 4. Zero fails the lower bound, so a
    // plan-to-watch row draws no empty channel. This reverses the earlier call recorded in
    // "an untouched half draws an empty track rather than no track" above — that test still holds
    // for meterTracks, which is unchanged; the gate now sits above it in the component.
    const entries = [
      entry(1, 'TV_SEASON', 'UNWATCHED'),
      entry(2, 'TV_SEASON', 'UNWATCHED'),
      entry(3, 'TV_SEASON', 'UNWATCHED'),
      entry(4, 'TV_SEASON', 'UNWATCHED'),
    ];
    expect(isPartWayThrough(entryProgress(entries))).toBe(false);
    // The tracks themselves are still produced — nothing about the arithmetic changed.
    expect(meterTracks(entryProgress(entries))).toHaveLength(1);
  });

  test('every season watched and no film seen draws BOTH halves', () => {
    // The flagship case, and the reason the gate is per *series* and not per half: 5/5 seasons and
    // 0/3 films. Neither half is individually in progress, so a per-half rule would draw nothing
    // and delete the one example DESIGN.md builds the component around. Per series: resolved =
    // 5 + 0 = 5, total = 5 + 3 = 8, and 0 < 5 < 8 — so it draws, and it draws every half it has:
    // a full track over an empty one.
    const entries = [
      entry(1, 'TV_SEASON', 'WATCHED'),
      entry(2, 'TV_SEASON', 'WATCHED'),
      entry(3, 'TV_SEASON', 'WATCHED'),
      entry(4, 'TV_SEASON', 'WATCHED'),
      entry(5, 'TV_SEASON', 'WATCHED'),
      entry(6, 'MOVIE', 'UNWATCHED'),
      entry(7, 'MOVIE', 'UNWATCHED'),
      entry(8, 'MOVIE', 'UNWATCHED'),
    ];
    const halvesOf = entryProgress(entries);
    expect(isPartWayThrough(halvesOf)).toBe(true);
    expect(meterTracks(halvesOf).map((t) => t.seen)).toEqual([1, 0]);
  });

  test('a "watched, forgot details" series is not part-way through', () => {
    // WATCHED_FORGOT is a manual status over entries that are unmarked by definition: two seasons,
    // neither resolved, so resolved = 0 of total 2 and the gate fails with no status condition
    // anywhere in the predicate. That is the meter half of the contradiction the share page showed
    // ("Watched (forgot details)" over an empty sand track) closing for free.
    //
    // The *written* half does not fall out of this and is not this function's job: the screens
    // suppress the counts phrase on `status.kind === 'WATCHED_FORGOT'` — keyed on the status, not
    // on these numbers, precisely so a stray resolved entry cannot defeat it. Hence the assertion
    // below, which is what those screens read.
    const entries = [entry(1, 'TV_SEASON', 'UNWATCHED'), entry(2, 'TV_SEASON', 'UNWATCHED')];
    const status = deriveSeriesStatus('WATCHED_FORGOT', entries);
    expect(status.kind).toBe('WATCHED_FORGOT');
    expect(isPartWayThrough(entryProgress(entries))).toBe(false);
    // And the phrase the screens would otherwise print beneath that label: an unknown as a zero.
    expect(progressPhrase(entryProgress(entries))).toBe('0/2 seasons');
  });
});
