import type { ReconcileSeries } from './reconcileSeries';
import type { Series, SeriesEntry } from './series';
import { entryHalf, isResolved, type EntryHalf, type WatchState } from './types';

/** Series eligible to seed recommendations from — SPECS.md's "non-dropped watched series". */
export function isRecommendationSource(series: Series): boolean {
  return series.status.kind === 'WATCHED' || series.status.kind === 'WATCHED_PARTIAL';
}

/**
 * Which of a source series' MAL ids seed its recommendation pool — plan 37, `prd/21` Q3,
 * answered 2026-11-14.
 *
 * **The root always, plus every entry the user has resolved as `WATCHED`.** Today only the root
 * seeds (`RecommendationRepository.ts` fetches `recs:` on `series.rootMalId` alone), so this is
 * additive by construction: the ids this returns are always a superset of today's one.
 *
 * **The root is unconditional, and that is the answer to the question rather than a defensive
 * default.** The PRD's own recommendation was "`watchState === 'WATCHED'` and nothing else", which
 * **shrinks** the pool on two libraries that really exist — and `prd/21`'s success criterion 5
 * forbids a shorter list:
 *
 *  - `isResolved` is `state !== 'UNWATCHED'` (`types.ts`), so **`WONT_WATCH` counts as resolved**.
 *    A series whose season 1 is skipped and whose season 2 is watched is `WATCHED_PARTIAL` with a
 *    `WONT_WATCH` root — a seed today, and a strict rule would drop it.
 *  - `deriveSeriesStatus` returns `WATCHED_PARTIAL` whenever anything is unresolved, **including a
 *    series with nothing watched at all**. A `NONE` / "Track marks" series with zero marks is a
 *    recommendation source today and would seed nothing, leaving the pool entirely.
 *
 * Keeping the root in makes "no library's list gets shorter" true **by construction**, which is
 * worth more than a test asserting it after the fact.
 *
 * Order is the root first, then watched entries in their own order, and ids are de-duplicated —
 * the root is commonly also an entry, and a pool must not count one id twice.
 */
export function seedMalIds(series: {
  rootMalId: number;
  entries: readonly { malId: number; watchState: WatchState }[];
}): number[] {
  const seeds = [series.rootMalId];
  for (const entry of series.entries) {
    if (entry.watchState !== 'WATCHED') continue;
    if (entry.malId === series.rootMalId) continue;
    if (seeds.includes(entry.malId)) continue;
    seeds.push(entry.malId);
  }
  return seeds;
}

/** An unresolved season or movie inside an otherwise Watched/Watched X/Y series — "Catch up". */
export interface CatchUpItem {
  series: Series;
  entry: SeriesEntry;
}

/**
 * What the user should watch *next* on each show they're otherwise done with. Purely local — no
 * MAL calls needed, unlike the recommendations below.
 *
 * At most two rows per series: the next unwatched season, and the next unwatched movie. Listing
 * every outstanding entry instead meant one half-finished show could occupy six rows and push
 * every other series off the screen — the list stopped being "what do I watch next" and became a
 * second copy of the library. Ticking one off simply advances the row to the one after it.
 *
 * "Next" is the *earliest* unwatched by orderIndex, not the newest: with seasons 1-3 watched, the
 * useful answer is season 4, not the season 6 you can't start yet. Movies get the same treatment
 * rather than being listed in full, because film series are frequently ordered too (a trilogy is
 * as sequential as a season chain).
 *
 * Movies count here at all, which they originally didn't — a Demon Slayer film left unwatched used
 * to be invisible twice over: absent from this list, and unable to move the season count either.
 * Entries marked WONT_WATCH are excluded — that mark exists precisely to stop something nagging.
 */
export function getCatchUpEntries(allSeries: Series[]): CatchUpItem[] {
  const items: CatchUpItem[] = [];
  for (const series of allSeries) {
    if (!isRecommendationSource(series)) continue;
    const nextSeason = nextUnwatched(series, 'seasons');
    if (nextSeason) items.push({ series, entry: nextSeason });
    const nextMovie = nextUnwatched(series, 'movies');
    if (nextMovie) items.push({ series, entry: nextMovie });
  }
  return items;
}

/**
 * The earliest-ordered entry of one half the user hasn't resolved yet, or undefined if none.
 *
 * Keyed on the half rather than the kind (plan 54 step 2) so a kind added later yields a catch-up
 * row under whichever heading `entryHalf` files it in, instead of none at all — this was one of
 * `prd/40`'s nine sites that fell through to nothing.
 */
function nextUnwatched(series: Series, half: EntryHalf): SeriesEntry | undefined {
  return series.entries
    .filter((e) => entryHalf(e.kind) === half && e.watchState === 'UNWATCHED')
    .sort((a, b) => a.orderIndex - b.orderIndex)[0];
}

/**
 * Catch-up items split into the screen's three sections. Seasons and movies are separated for the
 * same reason Catch up is separated from For you in the first place: a long list of skipped seasons
 * otherwise buries a couple of films at the bottom where they're never seen.
 *
 * The third section, Future releases, is the entries there's nothing to watch *yet*. Checked before
 * the kind split, so an unreleased film doesn't sit under Movies either. Without it, a season
 * announced years ahead sat at the top of Catch up as if it were something the user had skipped,
 * which is exactly the nagging the list is supposed to avoid. They stay listed rather than hidden:
 * "coming, nothing to do" is genuinely useful, it just isn't a backlog.
 */
export function splitCatchUpByKind(items: CatchUpItem[]): {
  seasons: CatchUpItem[];
  movies: CatchUpItem[];
  futureReleases: CatchUpItem[];
} {
  const released = items.filter((i) => !isUnreleased(i.entry));
  return {
    seasons: released.filter((i) => entryHalf(i.entry.kind) === 'seasons'),
    movies: released.filter((i) => entryHalf(i.entry.kind) === 'movies'),
    futureReleases: items.filter((i) => isUnreleased(i.entry)),
  };
}

/**
 * Nothing to watch yet (see splitCatchUpByKind).
 *
 * `airingStatus` is the real signal: it's MAL's own `status` field, mapped at every import/discover
 * boundary (see mapAiringStatus) and stored per entry, and it's what AiringBadge already reads on
 * Series Detail. This used to key off `episodeCount <= 0` instead — a proxy, on the reasoning that
 * MAL can't count episodes that don't exist yet. That's usually true but it isn't what the field
 * means, and it misfiled any entry MAL happened to publish a zero count for.
 *
 * The zero-episode case is kept as a fallback rather than dropped, because mapAiringStatus defaults
 * an absent status to FINISHED: an entry whose status MAL omitted would otherwise land in the
 * backlog as something the user had skipped, which is the exact nagging this section prevents.
 * Treating "no episodes yet" as still-unreleased fails in the safer direction.
 */
function isUnreleased(entry: SeriesEntry): boolean {
  return entry.airingStatus === 'NOT_YET_AIRED' || entry.episodeCount <= 0;
}

/**
 * The same seasons/movies split applied to the "For you" side: recommended shows and recommended
 * standalone films are different commitments (a dozen hours vs. an evening), so they get their own
 * sections rather than being interleaved by score.
 */
export function splitRecommendationsByType(recommended: ReconcileSeries[]): {
  shows: ReconcileSeries[];
  movies: ReconcileSeries[];
} {
  return {
    shows: recommended.filter((s) => s.type !== 'STANDALONE_MOVIE'),
    movies: recommended.filter((s) => s.type === 'STANDALONE_MOVIE'),
  };
}

/**
 * The thresholds the "For you" length filter offers. Presets rather than a free number: the point
 * is "is this a short or a long commitment", which three cut points answer, and a typed box would
 * need a keyboard on a screen that otherwise has none. 12 is one cour, 24 two, 50 the long-runner
 * mark (Hunter x Hunter, Bleach, Fullmetal Alchemist all sit above it).
 *
 * 0 means "Any" — no filter — so it doubles as the off switch and meetsMinimumEpisodes can take it
 * without the caller special-casing an undefined.
 */
export const MIN_EPISODE_THRESHOLDS = [0, 12, 24, 50] as const;
export type MinEpisodeThreshold = (typeof MIN_EPISODE_THRESHOLDS)[number];

/**
 * Whether a recommended series is long enough to pass an active minimum-episode filter.
 *
 * Length is the **sum of `episodeCount` across `TV_SEASON` entries only** — the question the filter
 * answers is "how many hours of television is this", and a film that happens to hang off the series
 * isn't television. Three deliberate consequences, each the subject of a test below:
 *
 *  - **A series with no TV seasons at all is exempt**, never filtered out. A standalone movie would
 *    otherwise total 0 and vanish from every threshold above Any, which would make the Movies
 *    section empty the moment the filter was touched — the filter is about TV length, so it has
 *    nothing to say about a film.
 *  - **An unknown count can never hide a series.** MAL publishes `num_episodes: 0` for anything
 *    announced-but-unaired and for some currently-airing shows, so a season with no count makes the
 *    true total unknown, not zero. When the known seasons alone don't reach the threshold but some
 *    season's count is missing, the series is kept: the real total might well clear it, and failing
 *    in the direction that doesn't silently hide things is the same call already written into
 *    `isUnreleased` above.
 *  - **Known counts are summed across seasons**, not judged per season, because "50+ episodes" is a
 *    statement about the whole show — two 25-episode seasons is a 50-episode commitment.
 *
 * Note this counts every TV season, watched or not. A recommendation is by definition a series the
 * user has none of, so there is no watched half to subtract.
 */
export function meetsMinimumEpisodes(series: ReconcileSeries, minEpisodes: number): boolean {
  if (minEpisodes <= 0) return true;
  // The seasons half is the episodic one (`entryHalf`'s role reading), which is what makes this
  // an episode-count question rather than a media-type one.
  const tvSeasons = series.entries.filter((e) => entryHalf(e.kind) === 'seasons');
  if (tvSeasons.length === 0) return true;
  const known = tvSeasons.filter((e) => e.episodeCount > 0);
  const knownTotal = known.reduce((sum, e) => sum + e.episodeCount, 0);
  if (knownTotal >= minEpisodes) return true;
  // Short on the known seasons alone — but if any season's count is missing, the total isn't
  // actually known to be short, so keep it rather than hide it.
  return known.length < tvSeasons.length;
}

// A series the user marked `liked` counts for more than one plain vote in both the MAL-tally and
// the genre-affinity profile — SPECS.md §7's "liked series count for extra weight" rule.
const LIKED_WEIGHT = 3;
const DEFAULT_WEIGHT = 1;

/** One recommendation MAL returned, with how many MAL users actually made it. */
export interface RecommendedRef {
  id: number;
  /** MAL's `num_recommendations` — 500 users recommending this means far more than 1 user did. */
  numRecommendations: number;
}

export interface RecommendationSource {
  liked: boolean;
  recommended: RecommendedRef[];
}

/**
 * Tallies each candidate id across every source series' own `recommendations`.
 *
 * Two things matter here beyond a plain count. First, a series the user `liked` counts for more
 * (SPECS.md §7's "liked series count for extra weight"). Second, MAL tells us *how many* of its
 * users made each recommendation, and that strength is the whole point of the signal — a show 500
 * people recommended off the back of something you loved is a far better bet than one 1 person
 * did. `log1p` keeps a single runaway blockbuster from drowning out everything else while still
 * ranking strong recommendations above weak ones.
 */
export function tallyMalRecommendations(sources: RecommendationSource[]): Map<number, number> {
  const tally = new Map<number, number>();
  for (const source of sources) {
    const weight = source.liked ? LIKED_WEIGHT : DEFAULT_WEIGHT;
    for (const ref of source.recommended) {
      const strength = Math.log1p(Math.max(0, ref.numRecommendations));
      tally.set(ref.id, (tally.get(ref.id) ?? 0) + weight * strength);
    }
  }
  return tally;
}

/** One source series' own MAL recommendations, already filtered to ids worth considering. */
export interface SourceCandidatePool {
  recommended: RecommendedRef[];
}

/**
 * Chooses which candidate ids are worth spending a detail fetch on, by giving every source series
 * a turn instead of letting the biggest ones spend the whole budget.
 *
 * Why this exists: the budget is real (one MAL `anime/{id}` call per candidate, see
 * MAX_CANDIDATE_DETAILS) and a watched library easily tallies 200+ unique candidates, so something
 * has to be cut. This used to be a single global sort by MAL tally, which meant popularity decided
 * the pool *before taste was ever consulted* — and because a blockbuster contributes hundreds of
 * strongly-recommended candidates while an obscure favourite contributes ten weakly-recommended
 * ones, the whole budget came almost entirely from the user's two or three biggest shows. Nothing
 * the obscure series recommended was ever scored at all, let alone ranked, so no amount of fixing
 * the ranking downstream could surface it.
 *
 * Round-robin fixes that at the only place it can be fixed: every series contributes its own best
 * candidate, then its second best, and so on until the budget runs out. The number of MAL calls is
 * unchanged — it is the same budget, drawn from across the library rather than off the top of it.
 *
 * Within a series, "best" is that series' *own* `num_recommendations`, not the global tally: the
 * question being asked of each series in turn is "of the shows you point at, which do MAL's users
 * point at hardest", which is a judgement about that series alone. The global tally still decides
 * *ranking* afterwards (see rankCandidates) — it just no longer decides who gets to be ranked.
 *
 * Turns are equal, and a `liked` series gets no larger quota, even though liked counts for extra
 * weight elsewhere. That weight already applies twice downstream, in the tally and the genre
 * profile; applying it a third time here would spend the breadth budget on preference, which is
 * the exact failure being fixed. This stage is about *who gets heard*, not who wins.
 *
 * Pool order is the caller's and decides only who gets the extra pick in a final partial round, so
 * the result is deterministic for a given library rather than shuffling between runs.
 */
export function selectCandidatePool(pools: SourceCandidatePool[], budget: number): number[] {
  // Each series' own candidates, strongest-first by that series' num_recommendations. Sorted once
  // up front and then walked by cursor, so the round-robin below stays O(total candidates).
  const queues = pools.map((pool) =>
    [...pool.recommended].sort((a, b) => b.numRecommendations - a.numRecommendations),
  );
  const cursors = queues.map(() => 0);

  const picked: number[] = [];
  const claimed = new Set<number>();
  // Stops the moment a whole pass claims nothing, which is how "every pool is exhausted" is
  // detected without recounting what is left in each one.
  let progressed = true;

  while (picked.length < budget && progressed) {
    progressed = false;
    for (let i = 0; i < queues.length && picked.length < budget; i++) {
      const queue = queues[i];
      // Advance past anything another series already claimed. Skipping rather than forfeiting the
      // turn matters: candidates overlap heavily between related shows, so a series whose top few
      // recommendations are all shared with a bigger one would otherwise contribute nothing.
      while (cursors[i] < queue.length && claimed.has(queue[cursors[i]].id)) cursors[i]++;
      if (cursors[i] >= queue.length) continue;

      const ref = queue[cursors[i]++];
      claimed.add(ref.id);
      picked.push(ref.id);
      progressed = true;
    }
  }

  return picked;
}

export interface GenreProfileSource {
  liked: boolean;
  genres: string[];
  /**
   * Every entry of the series, so watchedDepthWeight can read how much of it the user has actually
   * marked watched. Required rather than optional, for the same reason DroppedTagSource's is: a
   * caller cannot then silently forget it and get the old flat weight back with no error anywhere.
   * `[]` is a real answer meaning "no progress recorded", and weighs exactly DEFAULT_WEIGHT - which
   * is what makes adding it to an existing fixture move no expected figure.
   */
  entries: DropProgressInput[];
}

/** A series the user dropped. No `liked` field - SPECS.md only lets a *watched* series be liked. */
export interface DroppedProfileSource {
  genres: string[];
  /** Every entry of the series, so droppedPenaltyWeight can read how far the user got. */
  entries: DropProgressInput[];
}

/**
 * The minimal shape droppedPenaltyWeight needs from one of a dropped series' entries - satisfied
 * structurally by `SeriesEntry`, so no caller converts.
 */
export interface DropProgressInput {
  watchState: WatchState;
}

/**
 * How hard one dropped series counts against its own tags: `1 - resolved/(total + 1)`, a weight in
 * (0, 1] that falls as the user got further in before bailing. Dropping a 6-season show having
 * resolved none of it weighs 1; dropping it at 3 weighs 4/7; dropping it with every season
 * resolved weighs 1/7.
 *
 * *Why scale at all.* A drop is the strongest signal the user gives about what they don't want, but
 * not every drop says the same thing. Bailing in the first episode is a verdict on the kind of show
 * it is; bailing after five seasons is a verdict on *that* show - its length, its ending, its sixth
 * season - and penalising its genres as hard as the first case teaches the ranker the wrong lesson.
 * The resolved fraction is the only progress signal the app holds (the PRD's §9: episode-level
 * precision is out, by compliance as much as by cost), and it is read through `isResolved` so the
 * weight agrees with the meter the user was looking at when they dropped the show - a
 * `WONT_WATCH` season counted as done there, and counts as done here.
 *
 * *Why `total + 1` rather than `total`.* The denominator counts the entries plus the drop itself,
 * which is the one thing that is never resolved. Three properties fall out of that, none of which
 * needs a clamp or a special case: the weight is strictly positive even for a series whose every
 * entry is resolved (a manual `DROPPED` over a fully-ticked show is legal - no constraint ties the
 * two, per the PRD's q6), so a drop can be made cheap but never erased; it is exactly 1 when
 * nothing was resolved, which is the flat count this replaced, so the strongest verdict is
 * unchanged; and the denominator is at least 1, so the (unreachable in practice) entry-less series
 * divides fine.
 *
 * *Why the result can never exceed 1,* which is the part that must hold by construction: see
 * DROPPED_GENRE_WEIGHT, whose ceiling proof needs each dropped series to contribute at most 1 to a
 * rate whose denominator still counts series. `resolved >= 0` gives `weight <= 1` with no branch
 * to get wrong.
 */
export function droppedPenaltyWeight(entries: DropProgressInput[]): number {
  const resolved = entries.filter((e) => isResolved(e.watchState)).length;
  return 1 - resolved / (entries.length + 1);
}

/**
 * How far the user actually got in one *watched* series: the fraction of its entries marked
 * `WATCHED`, in [0, 1]. A fully-ticked six-season show is 1; a 3-of-6 is 0.5; a series with
 * nothing marked on it — an import sitting at 0/5, or a `NONE` "Track marks" series — is 0.
 *
 * *Why the positive half needs this at all.* Before it, `buildTagAffinity`'s positive loop read
 * one field (`liked`), so a show the user finished over six seasons and a `WATCHED_PARTIAL`
 * imported at 0/5 both contributed exactly DEFAULT_WEIGHT. The repo had already decided that is
 * wrong, in writing and for the other consumer of the same question: `tasteBucketOf`
 * (src/domain/tasteProfile.ts) excludes `WATCHED_PARTIAL` from the model's neutral bucket because
 * "it covers everything from 4/5 seasons down to 0/5, and a plan-to-watch import sitting at 0/5
 * is not a watch signal". The model draws that line categorically because its fingerprint cannot
 * afford to move; the ranker can afford the continuous version, which is this.
 *
 * *Why strict `WATCHED` and not `isResolved`,* which is the reading droppedPenaltyWeight above
 * takes. A series whose every entry is `WONT_WATCH` derives as `WATCHED` (deriveSeriesStatus's
 * `everythingResolved`), so it *is* a source here — and under an `isResolved` numerator it would
 * take the full depth bonus for a show the user has told us they are never going to watch, level
 * with one they finished. Strict leaves that series at exactly its old weight instead, which is
 * the conservative direction, and it is the reading `seedMalIds` already took for this same pool.
 * **The cost is real and is named rather than hidden:** a user who marks recap seasons
 * `WONT_WATCH` diligently gets slightly less credit for a show they have in fact finished — 5 of 6
 * reads 0.833, not 1.
 *
 * *Why a third reading must not be built.* `watched / (watched + unwatched)` — refused entries out
 * of the denominator as well — looks like it dominates both of the above: the all-`WONT_WATCH`
 * series divides 0/0 and stays put, and the diligent recap-skipper reads a full 1.0. It fails on
 * the configuration that decides it: **1 watched and 5 refused also reads 1.0**, handing the full
 * finished-bonus to what is in substance an unrecorded bail. Strict reads that same series at
 * 0.167, and low depth is the correct taste reading there, not a cost.
 *
 * The empty case returns 0 explicitly rather than dividing — the same division-by-zero that
 * droppedPenaltyWeight's `total + 1` avoids by construction, here avoided by the branch because
 * `[]` has to weigh exactly DEFAULT_WEIGHT (see DEPTH_BONUS) rather than merely something finite.
 */
export function watchedDepthWeight(entries: DropProgressInput[]): number {
  if (entries.length === 0) return 0;
  return entries.filter((e) => e.watchState === 'WATCHED').length / entries.length;
}

// How much a fully-watched series out-votes one the user has marked nothing on, in the taste half.
//
// At 1, "finished" is worth exactly one extra plain vote: a finished show counts as two watched
// shows and a liked one as three, which is an ordering a person can say out loud. The tag ratio is
// **2 : 1** (a tag carried only by finished series scores 2.0 where one carried only by untouched
// series scores 1.0), and after `normalize` the gap is B/(1 + B) = 0.5, moving a combined score by
// ~0.11 at AXIS_WEIGHTS.genre x TASTE_WEIGHT — over half the typical rank-1-to-rank-20 gap
// DIVERSITY_LAMBDA's comment measures at "often less than 0.2", so the list visibly moves rather
// than jittering.
//
// **2.0 is refused**: it equals the liked gap (LIKED_WEIGHT - DEFAULT_WEIGHT), and a heart is the
// only thing the user said on purpose, so a derivation must not reach it. 0.5 is the value to drop
// to if drops start feeling under-weighted — see DROPPED_GENRE_WEIGHT's final paragraph, which
// owns that trade and forbids the other direction.
//
// The bonus is **added** to the liked weight rather than multiplied into it, so the maximum weight
// is one number: LIKED_WEIGHT + DEPTH_BONUS = 4. Multiplying would make depth matter three times
// as much on a liked show, inflating exactly the libraries that already have a working signal.
//
// It is additive for a second, load-bearing reason: a non-negative addend keeps step 1 of
// DROPPED_GENRE_WEIGHT's proof (`positive >= 1`) true *by construction*. A depth signal expressed
// as a discount below DEFAULT_WEIGHT — "a half-watched show counts 0.5" — breaks that step, and
// with it the bound that stops a few drops inverting a broad tag like `Shounen`.
const DEPTH_BONUS = 1;

// How hard a tag the user reliably bails on counts against a candidate.
//
// 1.0 is symmetric - a tag dropped every time it appeared, none of it watched, is exactly as
// repellent (-1) as a tag watched every time is attractive (+1) - but the real reason for it is
// that 1.0 is the largest value preserving a guarantee worth having: a tag the user has watched
// *anything* in can be neutralised but never inverted.
//
// The proof, in full, because the numerator stopped being a count when droppedPenaltyWeight
// arrived and an assertion would no longer be checkable. Fix a tag; let `w` be the number of
// watched series carrying it, `d` the number of dropped ones, and `p` the sum of those dropped
// series' weights. Then:
//
//   1. `positive >= 1` whenever `w >= 1`, since every watched series contributes at least
//      DEFAULT_WEIGHT = 1 to a numerator divided by `w`. **Re-derived with the depth bonus in
//      it:** each series now contributes `(liked ? 3 : 1) + DEPTH_BONUS * depth` with
//      `depth >= 0`, so the per-series contribution is still at least DEFAULT_WEIGHT and the step
//      holds *by construction* rather than by tuning - which is the whole reason the bonus is a
//      non-negative addend and never a discount below 1 (see DEPTH_BONUS).
//      Steps 2, 3 and 4 below are **untouched** by that change: they are statements about the
//      *dropped* map, whose weights and whose series-counting denominator the bonus never enters.
//   2. `p <= d`, because droppedPenaltyWeight returns at most 1 per series.
//   3. so `dropRate = p / (w + d) <= d / (w + d) < 1` whenever `w >= 1` - the denominator still
//      counts *series*, which is what makes the bound hold however small the weights get.
//   4. therefore `affinity = positive - droppedWeight * dropRate > 1 - droppedWeight`, which at
//      1.0 is 0.
//
// Step 3 is the load-bearing one, and the reason scaling the numerator needed no retuning here: a
// weight in (0, 1] can only shrink `p`, never grow it. **Anything that lets one dropped series
// contribute more than 1 - weighting by recency, say, or counting a repeated tag twice - breaks
// the proof, not merely the tuning.** Above 1.0 a tag the user mostly finishes can be driven
// negative, which is precisely the `Shounen` wipe-out the PRD's step-0 finding warns about. So
// treat this as a ceiling, not just a starting value: if drops feel over-weighted against the real
// library, tune it down, never up.
//
// **DEPTH_BONUS already spent some of that budget, implicitly, and this is where it is written
// down.** Raising the positive half raises the pool maximum `normalize` divides by, so the drop
// penalty's force *relative to* a fully-watched tag falls by `1 / (1 + DEPTH_BONUS)` - x0.5 at the
// shipped bonus of 1. Two surfaces, not one: the ordering of the top ten, and `rankCandidates`'
// `.filter((r) => r.score > 0)`, where a net-negative candidate now lands closer to zero and is
// slightly more likely to clear a filter whose whole point is learning from dropped series. The
// remedy if that shows up is **DEPTH_BONUS = 0.5**, never a larger ceiling here: compensating by
// raising this number is exactly the direction the paragraph above forbids.
const DROPPED_GENRE_WEIGHT = 1.0;

/**
 * Builds a genre -> weight profile from the user's watched series, minus what their *dropped*
 * series say they bail on. `liked` watched series count for more.
 *
 * The positive half is a genre's accumulated weight divided by how many of the user's series carry
 * it, so the value is the mean weight per carrying series — **a liked-ness measure, and nothing
 * else.** It is not a TF-IDF-style correction and must not be described as one: a real one needs
 * the tag's frequency in a *corpus*, and this app has none. The only tag population in memory is
 * the candidate pool, built from MAL's recommendations *for the user's own shows*, so an IDF
 * against it would suppress their favourite genres hardest — a sign flip on the right answer, not
 * a cheap approximation of it.
 *
 * **What it degrades to with no `liked` series, which is where every account starts.** `liked` is
 * written from exactly one place (the heart on Series Detail's hero), nothing prompts for it, and
 * `mal-import` never sets it. **Depth is the second input, and it is what keeps that case from
 * being flat:** each series weighs
 * `(liked ? LIKED_WEIGHT : DEFAULT_WEIGHT) + DEPTH_BONUS x watchedDepthWeight(entries)`, so a
 * library holding both finished and untouched shows still orders its tags with no heart ever
 * pressed. **The flattening is not eliminated, then, it is made contingent on the library** - and
 * the libraries it helps are exactly the imported ones, which is nearly all of them. Where every
 * source series has the *same* depth (all finished, or all untouched) the positive half is a
 * constant again, now at `1 + DEPTH_BONUS` rather than 1.0: the division is `n/n`, every watched
 * tag lands at exactly that constant, and `scoreTagOverlap` returns the *fraction of a candidate's
 * tags the library has met*: the axis stops measuring preference and measures familiarity. Per-tag
 * sensitivity is `1/n`, so a one-element axis like `source` is binary and a two-studio
 * co-production scores 0.5 against a one-studio match's 1.0. `rankCandidates`'s `addAxis` is what
 * keeps that from quietly costing the other axes their share; it does not make this half sharper.
 *
 * **Do not "fix" the flattening by lowering the positive half.** That `positive >= 1` for any
 * watched tag is step 1 of `DROPPED_GENRE_WEIGHT`'s proof below, and it is the whole reason a drop
 * can neutralise a tag but never invert it. Lower it and `Shounen` goes negative on a few drops —
 * the wipe-out the negative half was designed around, pinned by
 * `__tests__/recommendations.test.ts`'s "a tag with any watched series stays above
 * `1 - droppedWeight`". A plan that changes this half owes a re-derivation of that weight and new
 * figures for every test that pins the bound.
 *
 * The negative half is a drop *rate*, not a drop count: a tag's penalty is the share of the series
 * carrying it that the user dropped, `dropped / (watched + dropped)`. A count would be frequency-
 * blind in the way that actually hurts - dropping 1 Isekai out of 21 would read exactly like
 * dropping 20 out of 21, since both are just "Isekai appears among your dropped series". The rate
 * says the useful thing instead: how often, when you meet this kind of show, do you bail on it.
 *
 * Each dropped series counts for droppedPenaltyWeight rather than for 1, so the numerator is a
 * sum of weights in (0, 1] while the denominator still counts series: a show abandoned in episode
 * 1 costs its tags the full share, one abandoned five seasons in costs a fraction of it. That
 * asymmetry between the two halves is deliberate, and it is the one DROPPED_GENRE_WEIGHT's proof
 * depends on.
 *
 * That shape is also what protects the broad tags. MAL's `genres` is one flat list mixing Genres,
 * Themes and Demographics (settled 2026-10-11 - see the PRD), so `Shounen` and `Award Winning` sit
 * in it carrying almost no taste at all, and a careless negative profile would wipe out `Shounen`
 * for a user who drops the occasional shonen among the fifty they finish. A rate cannot: a tag you
 * mostly watch has a low drop rate by construction, so it stays strongly positive, while a tag you
 * *only* ever dropped takes the full penalty.
 *
 * Per-tag values run from `-droppedWeight`, for a tag the user has *only* ever dropped and made
 * no progress in at all, up to `LIKED_WEIGHT + DEPTH_BONUS`, for one where every carrying series
 * was liked, fully watched and never dropped. In between, any tag with at least one watched series stays strictly above
 * `1 - droppedWeight` - at the default weight, strictly positive - so a drop can neutralise such
 * a tag but never invert it. See DROPPED_GENRE_WEIGHT for why that bound is the reason the default
 * is what it is. A tag the user has never met at all is absent from the map, which
 * scoreTagOverlap reads as 0.
 *
 * `droppedWeight` is a parameter for the same reason diversifyRanked's lambda is: so a test can
 * state the value its expected numbers were derived from. Production always uses the default.
 */
export function buildGenreAffinity(
  sources: GenreProfileSource[],
  dropped: DroppedProfileSource[] = [],
  droppedWeight: number = DROPPED_GENRE_WEIGHT,
): Map<string, number> {
  return buildTagAffinity(
    sources.map((s) => ({ liked: s.liked, tags: s.genres, entries: s.entries })),
    dropped.map((s) => ({ tags: s.genres, entries: s.entries })),
    droppedWeight,
  );
}

/** One watched series' tags on whichever axis is being profiled. */
export interface TagProfileSource {
  liked: boolean;
  tags: string[];
  /** Every entry of the series - see GenreProfileSource.entries for why it is required. */
  entries: DropProgressInput[];
}

/** One dropped series' tags. No `liked` — SPECS.md only lets a *watched* series be liked. */
export interface DroppedTagSource {
  tags: string[];
  /**
   * Every entry of the series. Required rather than optional, so a caller cannot silently forget
   * it and get the old flat penalty back with no error anywhere; `[]` is a real answer meaning
   * "no progress recorded", and weighs 1.
   */
  entries: DropProgressInput[];
}

/**
 * The affinity maths behind every tag-shaped taste axis — genre, studio and source all run through
 * this. `buildGenreAffinity` above is the genre-specific entry point and carries the full
 * explanation of both halves; this is the same algorithm with the axis's name taken out of it.
 *
 * **The one thing to carry over if you read this function on its own:** the positive half is the
 * mean weight per carrying series, so it is a *liked-ness* measure and not a frequency correction,
 * and with no `liked` series it is constant at 1.0 for every tag the library has met. That matters
 * most here, because studio and source are the axes where it actually goes flat — a library's
 * studios are few and its `source` values fewer, so a profile of all-1.0 tags over a pool that
 * shares them scores every candidate alike. `rankCandidates`'s `addAxis` drops such an axis rather
 * than letting it take a share of the taste half for no ordering.
 *
 * Studio and source pass no dropped series, so their profiles are positive-only. That is
 * deliberate and is what the PRD scopes to this step: the negative half was built for genre
 * specifically, where a drop *rate* over a deep ~70-tag vocabulary says something real. Over the
 * handful of studios a library touches, the same rate would be computed from one or two series and
 * would mostly be noise, and `source` has a vocabulary of about ten values, so a single dropped
 * light-novel adaptation would condemn a quarter of everything MAL has. Both axes can grow a
 * negative half later if the positive one proves out; neither gets one on no evidence.
 */
export function buildTagAffinity(
  sources: TagProfileSource[],
  dropped: DroppedTagSource[] = [],
  droppedWeight: number = DROPPED_GENRE_WEIGHT,
): Map<string, number> {
  const weighted = new Map<string, number>();
  const watchedCount = new Map<string, number>();
  for (const source of sources) {
    // Two independent statements about one series, added rather than multiplied: "I love this"
    // (`liked`) and "I have seen all of this" (depth). See DEPTH_BONUS for both halves of why.
    const weight =
      (source.liked ? LIKED_WEIGHT : DEFAULT_WEIGHT) + DEPTH_BONUS * watchedDepthWeight(source.entries);
    for (const tag of source.tags) {
      weighted.set(tag, (weighted.get(tag) ?? 0) + weight);
      watchedCount.set(tag, (watchedCount.get(tag) ?? 0) + 1);
    }
  }

  // Two maps, not one, and the split is the whole of DROPPED_GENRE_WEIGHT's proof: the penalty
  // sums each series' droppedPenaltyWeight, while the rate's denominator below keeps counting
  // *series*. Summing the weights into the denominator as well would put a half-watched drop's
  // smaller penalty over a smaller base, leaving the rate almost where it started - the scaling
  // would compute and then cancel itself.
  const droppedSeriesCount = new Map<string, number>();
  const droppedPenalty = new Map<string, number>();
  for (const source of dropped) {
    const weight = droppedPenaltyWeight(source.entries);
    // Deduped per series, unlike the positive loop above, which doesn't need it: there `weighted`
    // and `watchedCount` are incremented together, so a repeated tag cancels in the division. A
    // repeat here would inflate the numerator of a rate whose denominator counts series, pushing
    // the penalty past its intended ceiling. MAL doesn't repeat a tag, but the two halves fail
    // differently and only one of them fails safely.
    for (const tag of new Set(source.tags)) {
      droppedSeriesCount.set(tag, (droppedSeriesCount.get(tag) ?? 0) + 1);
      droppedPenalty.set(tag, (droppedPenalty.get(tag) ?? 0) + weight);
    }
  }

  const affinity = new Map<string, number>();
  for (const tag of new Set([...weighted.keys(), ...droppedSeriesCount.keys()])) {
    const watched = watchedCount.get(tag) ?? 0;
    const bailed = droppedSeriesCount.get(tag) ?? 0;
    const positive = watched === 0 ? 0 : (weighted.get(tag) ?? 0) / watched;
    const dropRate = bailed === 0 ? 0 : (droppedPenalty.get(tag) ?? 0) / (watched + bailed);
    affinity.set(tag, positive - droppedWeight * dropRate);
  }
  return affinity;
}

// How many years apart two anime have to be before they count as entirely different eras. 15 is
// one viewing generation: a 2010 show and a 2025 show share almost no production conventions, art
// pipeline or source-material fashion, while a 2010 and a 2018 show plainly do. Linear decay
// between the two, so nothing is a cliff.
const ERA_SPAN_YEARS = 15;

/**
 * The user's era centre — the `liked`-weighted mean start year of their watched series, or null
 * when not one of them has a year on it.
 *
 * Era is handled as a number rather than as tags (a decade bucket, say), unlike every other axis
 * here, for a reason worth stating: era is the one taste axis that is genuinely *ordinal*. 2014 is
 * nearly 2015 in a way that Madhouse is not nearly Bones, so bucketing throws away precisely the
 * information that makes the axis useful, and puts a cliff at a boundary (1999/2000) that means
 * nothing to anybody. A centre plus a distance keeps the ordering and has no boundary at all.
 *
 * It also has no negative half, and not only for the reasons given on buildTagAffinity: nobody
 * drops a show for being from 2013. A drop carries information about its genre and maybe its
 * studio; its year is incidental.
 */
export function buildEraCentre(
  sources: { liked: boolean; startYear: number | null; entries: DropProgressInput[] }[],
): number | null {
  let weightedSum = 0;
  let totalWeight = 0;
  for (const source of sources) {
    if (source.startYear === null) continue;
    // The same weight expression the tag axes use, for the same reason - the centre should sit
    // nearer the years of the shows the user has actually finished than of their untouched
    // imports. `totalWeight === 0 -> null` is still reached only by *absent years*, never by zero
    // weights: every source with a year weighs at least DEFAULT_WEIGHT.
    const weight =
      (source.liked ? LIKED_WEIGHT : DEFAULT_WEIGHT) + DEPTH_BONUS * watchedDepthWeight(source.entries);
    weightedSum += weight * source.startYear;
    totalWeight += weight;
  }
  return totalWeight === 0 ? null : weightedSum / totalWeight;
}

/**
 * How close one candidate's year is to the user's era centre: 1 at the centre, falling linearly to
 * 0 at ERA_SPAN_YEARS away and staying there.
 *
 * Returns 0, not a negative number, for anything beyond the span. The other axes can go negative
 * only where the user has demonstrably bailed on something (see buildTagAffinity); being old is
 * not evidence of anything, so the worst an era mismatch can do is contribute nothing.
 */
export function scoreEraCloseness(startYear: number | null, centre: number | null): number {
  if (startYear === null || centre === null) return 0;
  return Math.max(0, 1 - Math.abs(startYear - centre) / ERA_SPAN_YEARS);
}

/**
 * How well one candidate's tags line up with the user's affinity profile on that axis — the *mean*
 * affinity across its tags, not the sum. Summing rewarded candidates simply for carrying more
 * tags: an 8-genre show would out-score a 2-genre show mechanically, regardless of how well either
 * matched. Named for tags rather than genres because all three tag-shaped axes score through it —
 * genres, studios, and `source` as a one-element list.
 */
export function scoreTagOverlap(candidateTags: string[], affinity: Map<string, number>): number {
  if (candidateTags.length === 0) return 0;
  const total = candidateTags.reduce((sum, tag) => sum + (affinity.get(tag) ?? 0), 0);
  return total / candidateTags.length;
}

export interface RecommendationCandidate {
  id: number;
  genres: string[];
  /** Other MAL ids this candidate is directly related to (prequel/sequel/side-story/etc.). */
  relatedIds: number[];
  /** The three axes added alongside genre. All optional, because MAL genuinely omits each of them
   * on some anime — and because a candidate built before the v5 detail cache simply hasn't got
   * them. An absent value makes its axis contribute nothing to this candidate, never a penalty. */
  studios?: string[];
  source?: string | null;
  startYear?: number | null;
}

/** A candidate is excluded if it's already tracked, or it's a dropped series' relative — SPECS.md's
 * "exclude anything already in the list or related to dropped shows". */
export function isExcludedCandidate(
  candidate: RecommendationCandidate,
  trackedMalIds: Set<number>,
  droppedMalIds: Set<number>,
): boolean {
  if (trackedMalIds.has(candidate.id)) return true;
  if (droppedMalIds.has(candidate.id)) return true;
  return candidate.relatedIds.some((id) => droppedMalIds.has(id));
}

// How much each half of SPECS.md §7 contributes once both are on a 0..1 scale. The MAL tally is
// weighted higher because it reflects what real MAL users said about shows this user actually
// watched, whereas an affinity profile is a much blunter instrument.
//
// This split is deliberately *unchanged* by the step that added the studio/source/era axes: that
// step is about how the taste half is computed, not about how much of the answer taste gets to
// decide. Re-tuning both at once would leave no way to tell which change moved the list.
const MAL_TALLY_WEIGHT = 0.6;
const TASTE_WEIGHT = 0.4;

/**
 * What it is worth that the model named a candidate — plan 1 step 7.
 *
 * A generated candidate carries no MAL tally, and that is not a shortcoming but the entire reason
 * it was asked for: the tally can only ever score shows MAL's own recommendation graph links to
 * something the user already has, so a show outside that graph scores zero on 60% of the ranking
 * no matter how well it fits. Without a bonus a model pick could score on taste alone, land below
 * every tallied candidate, and be cut by the MAX_RECOMMENDATIONS slice — the feature would run,
 * cost a model call, and show nothing. Worse, a pick with no genre overlap either would score
 * exactly 0 and be dropped outright by the filter below.
 *
 * 0.5 puts a model pick roughly level with a candidate that half the user's watched library
 * recommends: clearly visible in the list, clearly below the handful of candidates that the tally
 * and the taste profile both agree on. It is added rather than folded into the 0.6/0.4 split so
 * that split keeps meaning what it meant before this step, and so a run with no model picks
 * produces byte-identical scores to the one before it — which is what makes the degrade path
 * testable rather than merely claimed.
 *
 * A starting value, tuned against nothing yet; PRD open question 4, same as the MMR lambda.
 */
const MODEL_PICK_BONUS = 0.5;

// How the taste half divides between its axes. Relative weights, renormalized over whichever axes
// there is actually data for (see rankCandidates), so these are ratios rather than shares.
//
//   genre  0.55 — the majority, and it stays the majority. It is the only axis with a deep
//                 vocabulary (~70-80 tags once Themes and Demographics are counted, settled
//                 2026-10-11) and the only one with a negative half that has been reasoned about
//                 and tested. This step adds colour; it does not hand over the wheel.
//   studio 0.20 — a real signal, because a studio is a house style, but a thin one: most studios
//                 appear once or twice in a library, so a match is as likely to be coincidence as
//                 taste.
//   source 0.15 — about ten possible values, so coarse by construction. Worth having as "this
//                 user finishes manga adaptations and bails on light-novel ones", not as a fine
//                 discriminator.
//   era    0.10 — the weakest, and the most incidental: it largely records *when the user started
//                 watching anime* rather than what they like. It breaks ties and nothing more.
//
// Starting values, tuned against nothing yet — PRD open question 4. They are stated here rather
// than silently inlined precisely so the next person can move them with the reasoning in view.
//
// **What these are worth in practice is less than the numbers say, and by how much depends on the
// user's library.** They are renormalized over the axes `addAxis` keeps, and `addAxis` now drops an
// axis that scores every candidate the same as well as one with no data — so the *effective* share
// of the taste half is only what actually varies. On a library with no `liked` series, which is
// where every account starts, `studio` and `source` are both flat, leaving genre + era: **65% of
// the taste half varies**, which turns `MAL_TALLY_WEIGHT`'s 60/40 into roughly **70/30**. Before
// that rule existed those flat axes kept their share and contributed a constant, so the split was
// 60/40 in name and ~70/30 in effect with nothing saying so. Hearting a few series is what gives
// studio and source a spread to have, and it is the only thing that does.
const AXIS_WEIGHTS = { genre: 0.55, studio: 0.2, source: 0.15, era: 0.1 } as const;

/** Scales values to 0..1 against the largest one present, so a max-scoring candidate gets 1. */
function normalize(values: Map<number, number>): Map<number, number> {
  const max = Math.max(0, ...values.values());
  // Every candidate at or below zero: there is no positive reference to scale against, so this half
  // contributes nothing and the other one decides.
  //
  // **Reachable on every axis, not only genre** — this comment claimed "only reachable on the genre
  // side, and only for a user whose dropped series condemn every candidate in the pool", and that
  // was false. Genre reaches it that way, but studio and source reach it with **no negative number
  // anywhere**, from nothing but an empty intersection: a library of studios {A, B} against a pool
  // drawn entirely from {C} gives every candidate a score of 0. Both halves of `addAxis`' old
  // "has data" test pass there — the profile is non-empty and candidates do carry studios — so the
  // axis used to be kept and scored "a flat zero", the exact thing the redistribution above exists
  // to avoid. `addAxis`' variance rule is what now catches it, which is why it tests *after* this
  // function rather than before.
  if (max === 0) return new Map(Array.from(values.keys(), (id) => [id, 0]));
  // Floored at -1 because a genre score can now be negative (see buildGenreAffinity) while `max` is
  // whatever the best candidate managed, and those two are independent. A pool whose best candidate
  // scores 0.05 and whose worst scores -1 would normalize the worst to -20, and 0.4 x -20 would
  // swamp the MAL half entirely - destroying the scale-matching this function exists to provide.
  // The floor keeps the output in -1..1, so either half can move a combined score by at most its
  // own weight.
  return new Map(Array.from(values, ([id, value]) => [id, Math.max(-1, value / max)]));
}

/** The taste axes beyond genre. Genre stays a separate positional argument to rankCandidates
 * rather than joining this: it is the one axis that is always present, the one with a negative
 * half, and the only one the ranking had before these three were added. */
export interface TasteAxes {
  studios?: Map<string, number>;
  sources?: Map<string, number>;
  /** From buildEraCentre — a year, not a map, because era is ordinal rather than categorical. */
  eraCentre?: number | null;
}

/**
 * Combines the MAL tally with the taste profile, drops anything with no signal at all, and sorts
 * best-first. Candidates should already be exclusion-filtered (see isExcludedCandidate).
 *
 * Every half is normalized to 0..1 *before* being combined, which matters more than it looks: they
 * are naturally on wildly different scales (a MAL tally lands in the single digits while raw genre
 * affinity summed into the hundreds), so adding them raw let genre silently swamp the MAL signal
 * almost entirely — the feature was effectively genre-only ranking despite the spec describing two
 * contributions. Normalizing first is what makes the weights mean anything.
 *
 * **An axis with no data to judge on is dropped and its weight redistributed** across the axes
 * that do have data, rather than contributing a flat zero. The difference is not cosmetic: a
 * library whose candidates carry no studio credits would otherwise hand a fifth of the taste half
 * to an axis that says nothing about anybody, quietly shrinking the genre signal for no reason.
 * The redistribution is also what makes this change inert where it has no input — before the v5
 * detail cache lands, `studios`/`source` read as undefined and the ranking is *exactly* the
 * previous genre-only one, which is the failure mode the step's own check is written to detect.
 *
 * "Has data to judge on" means both halves of the judgement: the user's profile for that axis is
 * non-empty, *and* at least one candidate carries a value on it. Either alone ranks nothing.
 *
 * `modelPicks` are the ids step 7's generator produced; each gets MODEL_PICK_BONUS added on top of
 * the two normalized halves. An empty set (the default, and what a provider outage leaves behind)
 * makes this function exactly the one that existed before that step.
 */
export function rankCandidates(
  candidates: RecommendationCandidate[],
  malTally: Map<number, number>,
  genreAffinity: Map<string, number>,
  taste: TasteAxes = {},
  modelPicks: ReadonlySet<number> = new Set<number>(),
): { id: number; score: number }[] {
  const rawMal = new Map(candidates.map((c) => [c.id, malTally.get(c.id) ?? 0]));

  // Each axis contributes a weight and a normalized per-candidate score, or nothing at all.
  const axes: { weight: number; scores: Map<number, number> }[] = [];
  function addAxis(
    weight: number,
    profileHasData: boolean,
    candidateHasValue: (c: RecommendationCandidate) => boolean,
    score: (c: RecommendationCandidate) => number,
  ) {
    if (!profileHasData || !candidates.some(candidateHasValue)) return;
    const scores = normalize(new Map(candidates.map((c) => [c.id, score(c)])));
    // **An axis that scores every candidate the same is dropped too, not just an absent one.**
    // This extends the doctrine three paragraphs up — an axis "that says nothing about anybody"
    // must not take "a fifth of the taste half" — from *no data* to *no variance*, which is the
    // case that doctrine names and the old test did not catch. The old test was "profile non-empty
    // && some candidate carries a value", and a constant axis passes both halves of it: with no
    // `liked` series every watched tag is exactly 1.0, so a `source` the whole pool shares scores
    // 1.0 everywhere, `normalize` maps every equal score to exactly 1.0, and the axis changes no
    // ordering while still consuming its share of `axisWeightTotal`.
    //
    // What that costs, derived rather than estimated. With only genre and source carrying data and
    // `source` flat, the genre axis gets 0.55/0.70 of the taste half instead of all of it — **78.6%
    // of the intended spread**. With `studio` and `source` both flat (the no-`liked` case, which is
    // where every account starts), only genre + era vary: **65%**, which turns
    // `MAL_TALLY_WEIGHT`'s 60/40 into roughly 70/30 — against that constant's own "This split is
    // deliberately *unchanged*".
    //
    // **After `normalize`, and with exact equality.** After, because an all-zero raw axis reaches
    // flatness through `normalize`'s own `max === 0` branch, so testing here catches both that and
    // ordinary constancy with one predicate where testing before would need two. Exact, because
    // these cases come from identical arithmetic on identical inputs — every score is `1/1`, `n/n`
    // or `0` — not from accumulated float error, and a tolerance would invite dropping an axis that
    // genuinely discriminates by a little. That is a worse failure than keeping one that
    // discriminates by nothing.
    //
    // **One consequence, stated rather than left to be discovered:** a single-candidate pool makes
    // *every* axis flat, so all four drop and `axisWeightTotal` is 0 and the MAL tally decides
    // alone. Harmless — with one candidate there is no ordering to get wrong — but it is why the
    // `axisWeightTotal === 0` branch below is reachable from more than an empty profile now.
    const values = Array.from(scores.values());
    if (values.every((value) => value === values[0])) return;
    axes.push({ weight, scores });
  }

  addAxis(
    AXIS_WEIGHTS.genre,
    genreAffinity.size > 0,
    (c) => c.genres.length > 0,
    (c) => scoreTagOverlap(c.genres, genreAffinity),
  );
  addAxis(
    AXIS_WEIGHTS.studio,
    (taste.studios?.size ?? 0) > 0,
    (c) => (c.studios?.length ?? 0) > 0,
    (c) => scoreTagOverlap(c.studios ?? [], taste.studios!),
  );
  addAxis(
    AXIS_WEIGHTS.source,
    (taste.sources?.size ?? 0) > 0,
    (c) => c.source != null && c.source !== '',
    (c) => scoreTagOverlap(c.source ? [c.source] : [], taste.sources!),
  );
  addAxis(
    AXIS_WEIGHTS.era,
    taste.eraCentre != null,
    (c) => c.startYear != null,
    (c) => scoreEraCloseness(c.startYear ?? null, taste.eraCentre ?? null),
  );

  const axisWeightTotal = axes.reduce((sum, a) => sum + a.weight, 0);
  const normalizedMal = normalize(rawMal);

  return candidates
    .map((c) => {
      // No axes at all is a real case — a library with no profile yet — and the MAL tally then
      // decides the whole ranking rather than everything collapsing to zero.
      const tasteScore =
        axisWeightTotal === 0
          ? 0
          : axes.reduce((sum, a) => sum + (a.weight / axisWeightTotal) * (a.scores.get(c.id) ?? 0), 0);
      return {
        id: c.id,
        score:
          MAL_TALLY_WEIGHT * (normalizedMal.get(c.id) ?? 0) +
          TASTE_WEIGHT * tasteScore +
          (modelPicks.has(c.id) ? MODEL_PICK_BONUS : 0),
      };
    })
    // Drops no-signal candidates and, now that genre affinity can go negative, net-negative ones
    // too: a candidate built from tags the user demonstrably bails on shouldn't be shown just
    // because MAL's tally likes it. That is the whole point of learning from dropped series.
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

// How hard diversification pushes back against a one-note list. Each slot's pick is scored
// `score − lambda × maxSimilarity(to what's already picked)`, so lambda is denominated in the same
// 0..1 units rankCandidates emits: at 0.3, a candidate whose genres are *identical* to something
// already picked gives up 0.3 of its score, while a genuinely different one gives up nothing.
//
// 0.3 rather than something larger because the scores coming out of rankCandidates are bunched —
// the gap between rank 1 and rank 20 is often less than 0.2 — so a lambda near 1 would reorder
// almost entirely on novelty and start promoting candidates the user has no signal for at all.
// That is the failure mode the step's check watches for ("top entries now obviously worse fits").
const DIVERSITY_LAMBDA = 0.3;

/** A ranked candidate plus the genres diversification judges similarity on. */
export interface DiversifiableCandidate {
  id: number;
  score: number;
  genres: string[];
}

/**
 * Genre overlap between two candidates as a Jaccard index — shared genres over total distinct
 * genres, 0 (nothing in common) to 1 (identical sets).
 *
 * Jaccard rather than a raw count of shared genres because the count rewards breadth: two 8-genre
 * shows sharing 3 tags would look more alike than two 2-genre shows sharing both, which is
 * backwards. A candidate with no genres at all scores 0 against everything rather than NaN — MAL
 * does return empty genre arrays, and the safe reading of "we know nothing about this one" is
 * "don't penalize it", matching how isUnreleased and the episode filter both fail toward showing
 * things rather than hiding them.
 */
function genreSimilarity(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setA = new Set(a);
  const setB = new Set(b);
  let shared = 0;
  for (const genre of setA) if (setB.has(genre)) shared++;
  const union = setA.size + setB.size - shared;
  return union === 0 ? 0 : shared / union;
}

/**
 * Re-orders an already-ranked list so the top of it isn't one genre cluster — greedy MMR (maximal
 * marginal relevance).
 *
 * Why this exists: rankCandidates is pure score order, and score is "how well does this one fit
 * the profile". Each individual answer is right and the list as a whole is useless — a library
 * with three shonen in it scores sixty shonen highest, so the user scrolls sixty variations of
 * what they've already watched. Diversity is a property of the *list*, which no per-candidate
 * score can express, so it has to be imposed at selection time.
 *
 * The algorithm: take the highest scorer outright, then fill each remaining slot with whichever
 * candidate maximizes `score − lambda × maxSimilarity(to everything already picked)`. Similarity
 * is against the *most* similar pick, not the average — the question being asked is "is this
 * basically a repeat of something up there already", and one near-duplicate is enough for it to be.
 *
 * Nothing is dropped; the whole list comes back re-ordered, so the caller's own slice decides how
 * much of it is shown. Ties fall to the higher raw score, which is the input order, making this
 * stable: identical candidates keep their relative positions instead of shuffling run to run.
 *
 * O(n²) in the candidate count, which is bounded by MAX_CANDIDATE_DETAILS (160) — a few tens of
 * thousands of set comparisons, nowhere near worth optimizing.
 *
 * `lambda` is a parameter rather than only a constant so a test can state the value its expected
 * order was derived from on paper; production always uses the default.
 */
export function diversifyRanked<T extends DiversifiableCandidate>(
  ranked: T[],
  lambda: number = DIVERSITY_LAMBDA,
): T[] {
  if (ranked.length <= 2) return [...ranked];

  const remaining = [...ranked];
  // The input is already score-sorted, so the first element is the outright best fit and is taken
  // as-is: MMR has nothing to be diverse against yet, and the top pick should be the one the
  // profile actually likes most.
  const picked: T[] = [remaining.shift()!];

  while (remaining.length > 0) {
    let bestIndex = 0;
    let bestValue = -Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const candidate = remaining[i];
      let maxSimilarity = 0;
      for (const chosen of picked) {
        const similarity = genreSimilarity(candidate.genres, chosen.genres);
        if (similarity > maxSimilarity) maxSimilarity = similarity;
      }
      const value = candidate.score - lambda * maxSimilarity;
      // Strictly greater, so a tie keeps the earlier (higher-scoring) candidate — see "stable" above.
      if (value > bestValue) {
        bestValue = value;
        bestIndex = i;
      }
    }
    picked.push(remaining.splice(bestIndex, 1)[0]);
  }

  return picked;
}
