// The geometry of the drawn rollup: how many tracks a series' progress gets, and how much of each
// is filled. Pure and separate from the component that draws it (src/components/ProgressMeter.tsx)
// for the usual reason this layer exists — the arithmetic is the part that can be wrong, and a
// fraction is cheaper to test than a View.
import type { CountScope } from './seriesStatus';
import type { ProgressHalves } from './statusLabel';

/** Which half of the backlog a track is drawing. Also its React key — there is at most one each. */
export type MeterHalfKind = 'seasons' | 'movies';

/**
 * One drawn track: the two fractions of its width, in the order they are laid out.
 *
 * `seen` and `skipped` are **disjoint** slices of the same track, unlike the `watched`/`skipped`
 * numbers they come from (where skipped is a *subset* of watched — see ProgressHalf). Together
 * they cover the resolved part of the half, and whatever is left is the empty remainder the track
 * colour shows through.
 */
export interface MeterTrack {
  half: MeterHalfKind;
  /** Entries actually watched, as a fraction of the half: (watched - skipped) / total. */
  seen: number;
  /** Entries resolved by being skipped (`WONT_WATCH`), as a fraction: skipped / total. */
  skipped: number;
}

/**
 * The tracks to draw for one series' rollup — **one per half that has entries, never one for both
 * halves added together.** Summing them is exactly what the dual count exists to prevent: 5/5
 * seasons and 0/3 films is a finished show with three films outstanding, not a 62%-full bar
 * (prd/6-draw-the-rollup.md §1, which is the defect on the public share page this replaces).
 *
 * A 0/0 half draws nothing at all rather than an empty track, matching `progressPhrase`, which
 * already drops an empty half rather than wording "0/0 seasons" — most series have no films and a
 * standalone movie has no seasons, so an empty track would be noise on nearly every row. A series
 * with no entries whatsoever therefore gets no tracks, and the component renders nothing.
 *
 * Seasons come first, in the same order the phrase beside the meter words them.
 *
 * Note these fractions are the **plain tally**, not the status pill's consecutive run from season
 * 1: a show with seasons 1 and 3 watched reads "Watched 1/3 seasons" beside a two-thirds-full
 * track. That split is deliberate and predates the meter (see `entryProgress` and
 * `deriveSeriesStatus`) — the label answers "where am I up to", the track "how much have I got
 * through" — and it is now visible side by side for the first time, which is why it is said here
 * and tested in __tests__/progressMeter.test.ts rather than left to be rediscovered as a bug.
 */
export function meterTracks(halves: ProgressHalves): MeterTrack[] {
  const tracks: MeterTrack[] = [];
  for (const half of ['seasons', 'movies'] as const) {
    const { watched, total, skipped } = halves[half];
    if (total === 0) continue;
    tracks.push({ half, seen: (watched - skipped) / total, skipped: skipped / total });
  }
  return tracks;
}

/** A half with nothing in it — what the lens below leaves behind, and what draws no track. */
const EMPTY_HALF = { watched: 0, total: 0, skipped: 0 } as const;

/**
 * The Library's COUNT lens applied to a rollup: "count seasons only" blanks the movies half, so
 * the half the lens excludes **stops being drawn** rather than greying out or carrying on counting
 * (prd/6-draw-the-rollup.md criterion 6).
 *
 * The sibling of `deriveScopedSeriesStatus`, and deliberately the same shape of thing — a pure
 * narrowing of the inputs with nothing stored, so switching the lens back restores the full rollup
 * exactly. Used in pairs with it: whatever scope narrowed the status has to narrow the halves too,
 * or a row would draw two tracks beside a label counting one of them.
 *
 * Takes the already-counted halves rather than the entries, because both callers have them
 * already — the Library from `entryProgress`, the public page from the published tally — and a
 * blanked half costs no second pass over anything.
 */
export function scopedProgressHalves(halves: ProgressHalves, scope: CountScope): ProgressHalves {
  if (scope === 'ALL') return halves;
  return scope === 'SEASONS'
    ? { seasons: halves.seasons, movies: EMPTY_HALF }
    : { seasons: EMPTY_HALF, movies: halves.movies };
}
