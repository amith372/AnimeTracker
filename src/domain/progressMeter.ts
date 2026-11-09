// The geometry of the drawn rollup: how many tracks a series' progress gets, and how much of each
// is filled. Pure and separate from the component that draws it (src/components/ProgressMeter.tsx)
// for the usual reason this layer exists — the arithmetic is the part that can be wrong, and a
// fraction is cheaper to test than a View.
import type { CountScope, SeriesStatus } from './seriesStatus';
import { spokenProgressPhrase, type ProgressHalves } from './statusLabel';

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
 * (DESIGN.md § "Progress — two forms, and which is which", which records this as the defect the
 * public share page drew until 2026-10-18).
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

/**
 * Whether a series is **part-way through** — some of its entries resolved, some not — which is the
 * one condition under which it draws a meter at all (`ProgressMeter` gates on this; DESIGN.md
 * § "Progress — two forms, and which is which", which dates the narrowing to 2026-10-22).
 *
 * Counted across **both halves together, not per half.** That is the load-bearing clause: the case
 * `DESIGN.md` builds the whole component around is 5/5 seasons over 0/3 films, where *neither half
 * is individually in progress*, so a per-half rule would draw nothing and delete the flagship
 * example — a full track stacked over an empty one, which is the dual count as geometry rather
 * than as a sentence. A per-series gate keeps it, and keeps every half the series has.
 *
 * Why narrow at all, when the meter used to draw on every tracked row: on a finished or an
 * unstarted series the label and the track **cannot disagree**, so the bar restates the sentence
 * beside it by construction rather than by taste. The one configuration where the meter says
 * something the label cannot is a gap in the middle — seasons 1 and 3 watched reads "Watched 1/3
 * seasons" (the consecutive run) beside a two-thirds-full track (the plain tally, see
 * `meterTracks`) — and that only arises part-way through, which is exactly this set.
 *
 * A `WATCHED_FORGOT` series falls out for free: its entries are unmarked by definition, so nothing
 * is resolved and the gate fails. The counts phrase beside it is suppressed separately, keyed on
 * the status rather than on these numbers (`app/s/[slug].tsx`, `app/series/[id].tsx`) — a stray
 * resolved entry must not be able to defeat that suppression. `DROPPED` keeps both its meter and
 * its counts: "dropped 1/4 seasons in" is informative, not contradictory.
 */
export function isPartWayThrough(halves: ProgressHalves): boolean {
  const resolved = halves.seasons.watched + halves.movies.watched;
  const total = halves.seasons.total + halves.movies.total;
  return resolved > 0 && resolved < total;
}

/**
 * What a row that draws this meter must add to its own `accessibilityLabel` — the counts, worded
 * for speech — or `''` when there is nothing to add.
 *
 * **Why this exists at all.** The component is `accessibilityElementsHidden` on the warrant that
 * the text beside it already spells the same counts. That is true on the three surfaces which draw
 * them in a `<Text>` of their own (the share page, both Series Detail registers) and false on the
 * three which wrap the meter in a `Pressable` carrying an explicit `accessibilityLabel` (the
 * Library list row, the Library grid card, a reconcile row) — because such a label **replaces** the
 * subtree's announcement, and the only text in it is the title and `statusLabel`. So a
 * "Currently watching" show four of its seven seasons in drew a half-filled track and announced
 * *"title, Currently watching"*: the progress was on screen and not in the announcement
 * (prd/19-the-track-nobody-hears.md).
 *
 * One function rather than the same condition inlined in three screens, because three call sites is
 * the number at which a rule drifts — and this rule has three clauses, each of which is a trap:
 *
 *  - **The meter has to be drawn.** The two gates below are the component's own, in its order, so a
 *    row can never announce a track that is not there. A finished or an unstarted series announces
 *    nothing because it shows nothing, and its label and track cannot disagree anyway.
 *  - **`WATCHED_PARTIAL` announces nothing.** Its label is the one of six that carries counts
 *    already, so appending would read the progress twice — and *worse*, the two numbers can
 *    disagree: `statusLabel` prints the consecutive run from season 1 while the track draws the
 *    plain tally (see `meterTracks`), so seasons 1 and 3 watched is "Watched 1/3 seasons" beside a
 *    two-thirds-full track. This plan announces the meter's numbers where there are none; it does
 *    not adjudicate between the two counting rules.
 *  - **`WATCHED_FORGOT` announces nothing.** Its counts are deliberately suppressed on every
 *    surface that could show them (plan 28 step 3), and a stray resolved entry is the only way such
 *    a series passes `isPartWayThrough` and draws a track at all. Announcing a count here would be
 *    the app telling a screen-reader user a number it refuses to show anyone else, which is a worse
 *    failure than the silence this function exists to fix. So that one rare configuration keeps a
 *    silent track.
 *
 * Takes the halves **the meter was handed**, not the series' entries, and that is load-bearing: on
 * the Library both the status and the halves have already been through the count lens
 * (`deriveScopedSeriesStatus` and `scopedProgressHalves` above), so a phrase built from them is
 * scoped exactly as the label is. Reaching for a fresh `entryProgress` here would announce films
 * the user had just asked the screen to stop counting.
 *
 * Returns text for someone else's label and never reaches the component: the track itself stays
 * unannounced (DESIGN.md's "No per-track labels" — a second announcing node per row, in a FlatList
 * over a whole library, is what that rule exists to prevent).
 */
export function meterAnnouncement(status: SeriesStatus, halves: ProgressHalves): string {
  if (meterTracks(halves).length === 0 || !isPartWayThrough(halves)) return '';
  if (status.kind === 'WATCHED_PARTIAL' || status.kind === 'WATCHED_FORGOT') return '';
  return spokenProgressPhrase(halves);
}
