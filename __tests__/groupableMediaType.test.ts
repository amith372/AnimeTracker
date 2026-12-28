// The types nobody groups (prd/20-the-types-nobody-groups.md, plan 36 step 2).
//
// `groupIntoSeries` keeps the MAL media types in its allowlist — `tv` and `movie` when this was
// written, plus `ona` since plan 102 — and silently produces nothing for every other one: an
// allowlist, not an exclusion list. `isGroupableMediaType` is that fact made askable, for the
// two callers that need to know *before* spending anything: the recommendation pool, which pays
// for a candidate in full and gets no row, and Discover, which returns an empty list naming the
// wrong cause.
//
// The predicate is a second statement of a fact `groupIntoSeries` already encodes, so the tests
// that matter here are the ones that pin it against **grouping's actual output** rather than
// against its own set. A test that only read `GROUPABLE_MEDIA_TYPES` back would pass on the day
// someone widened the set and not the algorithm.
import {
  GROUPABLE_MEDIA_TYPES,
  groupIntoSeries,
  isGroupableMediaType,
  type AnimeRelationInput,
} from '@/domain/seriesGrouping';

/** One anime as grouping wants it, with no relations unless a test gives it some. */
function anime(id: number, mediaType: string, relatedAnime: AnimeRelationInput['relatedAnime'] = []): AnimeRelationInput {
  return { id, title: `anime ${id}`, mediaType, numEpisodes: 12, relatedAnime };
}

function group(...input: AnimeRelationInput[]) {
  return groupIntoSeries(new Map(input.map((a) => [a.id, a])));
}

/**
 * The documented `media_type` values that cannot become a row, plus the shapes the predicate must
 * answer for whatever the reference happens to document.
 *
 * **The enum is now cited rather than remembered, which is what step 2 deferred to step 4.**
 * `docs/research/mal-api-v2-fields.md` (read 2026-11-09 off MAL's own API v2 reference) records
 * seven values, in the reference's own order: `unknown`, `tv`, `ova`, `movie`, `special`, `ona`,
 * `music`. **Three are groupable since 2026-12-28, so the four below are the documented remainder**
 * — `ona` moved out of this list when plan 102 admitted it, which is the edit `prd/102` q6 (a) calls
 * "the moved values" — and **`unknown` is
 * one the repo's own carried list never named**, which is the reading earning its keep. The PRD's
 * criterion 6 is what required this: a figure read off a run, or off memory, is the thing this repo
 * does not do.
 *
 * **The last three are deliberately not claimed as MAL values.** `tv_special`, `cm` and `pv` appear
 * in that reference **zero times**, and the reference does not mark its set closed — `media_type` is
 * a plain `string` with its values in prose, while `AnimeSeason.season` is the document's one real
 * `enum` (that reading, findings 7 and 8). So these entries stand for the shape an undocumented,
 * renamed or future value arrives in, and the predicate owes the same answer for all of them. That
 * is the point of an allowlist: it rejects everything that is not one of the two it accepts, so a
 * value MAL adds tomorrow is safe by construction rather than by this list being complete.
 */
const NOT_GROUPABLE = [
  // The four documented values that are none of `tv`, `movie` or `ona` — cited above, not recalled.
  // `ova` and `special` sit here by a DECISION rather than by default: `prd/102` q1 (a) deferred both
  // rather than admitting them with `ona`, so this list is where that deferral is observable.
  'unknown',
  'ova',
  'special',
  'music',
  // Undocumented as of 2026-11-09, and here precisely for that reason: a plausible-looking value
  // this app has never decided about must still read as "not groupable".
  'tv_special',
  // Not a media type at all — the shape a typo, a renamed enum or a future value arrives in.
  'something_mal_adds_in_2027',
  '',
];

describe('isGroupableMediaType', () => {
  test('accepts each of the three types grouping builds rows from', () => {
    // **The explicit admitted set**, one assertion per member, so widening the set without teaching
    // grouping the new value cannot pass here (`prd/102` q6 (a)).
    expect(isGroupableMediaType('tv')).toBe(true);
    expect(isGroupableMediaType('movie')).toBe(true);
    expect(isGroupableMediaType('ona')).toBe(true);
    // **A FLOOR, not a pin.** This read `.toBe(2)` until plan 102 admitted `ona`, and an exact count
    // is the assertion that goes red on the next legitimate widening rather than on a defect — the
    // repeated lesson about pinning a figure to today's tree. Three is derived on paper from the
    // three accepted values above, not read off the set. What stops a SILENT widening is not this
    // number but the `rejects %p` arm below, which names every documented value that must stay out:
    // between them the seven documented types are fully covered without an exact count.
    expect(GROUPABLE_MEDIA_TYPES.size).toBeGreaterThanOrEqual(3);
  });

  test.each(NOT_GROUPABLE)('rejects %p', (mediaType) => {
    expect(isGroupableMediaType(mediaType)).toBe(false);
  });

  test('fails toward rejection on a missing value', () => {
    // MAL omits fields, and a candidate built before a cache-field change simply has not got them.
    // "We do not know what this is" has to read as "not groupable", because the alternative is
    // handing grouping something it will silently drop — which is the defect this plan is about.
    expect(isGroupableMediaType(null)).toBe(false);
    expect(isGroupableMediaType(undefined)).toBe(false);
  });

  test('is case-sensitive, matching MAL\'s own lower-case values', () => {
    // Not a nicety: `media_type` arrives lower-case from the API, so an upper-case value is a sign
    // something has been transformed on the way in. Rejecting it surfaces that rather than hiding
    // it behind a normalisation nobody asked for.
    expect(isGroupableMediaType('TV')).toBe(false);
    expect(isGroupableMediaType('Movie')).toBe(false);
  });
});

describe('the predicate agrees with what groupIntoSeries actually does', () => {
  // The drift guard, and the only reason the two statements of this fact are allowed to coexist.

  test('every accepted type produces a row on its own', () => {
    // One TV series: one season chain, one row. One movie with no TV relative: a standalone-movie
    // row. Both derived from the algorithm's two branches, not from running it and recording the
    // answer.
    expect(group(anime(1, 'tv'))).toHaveLength(1);
    expect(group(anime(2, 'movie'))).toHaveLength(1);
    // The ONA is the third branch and takes the FIRST one: it is chain-forming, so a lone ONA is a
    // one-member component and comes out a SERIES with one TV_SEASON entry — derived from the
    // algorithm, which seeds its union-find from `tv` and `ona` alike. This is `Devilman: Crybaby`,
    // the row the whole plan exists to produce, and it reads "Season 1" rather than being a film.
    expect(group(anime(3, 'ona'))).toHaveLength(1);
    // ⚠️ **The length alone does NOT distinguish the two roles, which is why the shape is asserted
    // here.** Under q2 (b) — `ona` as an ATTACHING type — a lone ONA with no chain to attach to
    // becomes a `STANDALONE_MOVIE`, which is also one row, so a count passes either way. A
    // ten-episode series filed as a film is the defect q2 (a) exists to prevent, and `type` plus
    // `kind` is where that is visible. Mutation-checked: making `ona` attaching leaves every
    // length assertion in this file green.
    const lone = group(anime(3, 'ona'));
    expect(lone[0].type).toBe('SERIES');
    expect(lone[0].entries.map((e) => e.kind)).toEqual(['TV_SEASON']);
  });

  test.each(NOT_GROUPABLE.filter((t) => t.length > 0))('%p produces no row at all', (mediaType) => {
    // Not a short row and not a row with one entry: nothing. The union-find is seeded from `tv`
    // ids and movies attach to TV components, so a lone anime of any other type is in neither
    // collection and no series is emitted for it.
    expect(group(anime(1, mediaType))).toEqual([]);
  });

  test('a rejected type adds nothing to a row it is related to, in either direction', () => {
    // Finding 4 of `prd/20`, as a test, because "the dropped entry still shows up in the TV series'
    // row" is the consolation a reader reaches for and it is false. **The subject was `ona` until
    // plan 102 admitted it and is now `special`**, which `prd/102` q1 (a) deferred — so this arm
    // keeps testing what it always tested, on a value that is still outside the allowlist. A special
    // (id 2) declaring itself a side story of a TV series (id 1), both in the same batch: the row
    // that comes out is the TV series' and has exactly its one entry.
    const rows = group(
      anime(1, 'tv', [{ relatedId: 2, relationType: 'side_story' }]),
      anime(2, 'special', [{ relatedId: 1, relationType: 'parent_story' }]),
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].entries.map((e) => e.malId)).toEqual([1]);
  });

  test('an ONA seed still does not pull its own TV chain into existence — it becomes its own row', () => {
    // **This arm's EXPECTATION was inverted by plan 102 and its SUBJECT was not.** It used to assert
    // that an ONA alone in a batch produced nothing at all; an ONA is now chain-forming, so it
    // produces a one-entry row of its own. What has NOT changed, and is the half still worth
    // pinning, is that the row contains only the ONA: the TV parent (id 1) is absent from the batch
    // and nothing here fetches it, because `missingSequelPrequelIds` walks `tv` ids ONLY and a
    // `parent_story` edge is not a sequel/prequel edge in any case. Both halves of that are
    // deliberate as of 2026-12-29 — `prd/102` §2.4 outcome 3 for the first half, and its §2.9 for
    // the second, which records the fourth statement of the allowlist fact and why it was not widened.
    const rows = group(anime(2, 'ona', [{ relatedId: 1, relationType: 'parent_story' }]));
    expect(rows).toHaveLength(1);
    expect(rows[0].entries.map((e) => e.malId)).toEqual([2]);
  });

  test('an ONA that is a sequel of a TV season merges into that chain and reads as a season', () => {
    // §2.4 outcome 2, which `prd/102` calls the desirable case and which nothing pinned before: the
    // union-find joins ends that are BOTH chain-forming, so admitting `ona` admits ONA↔TV
    // sequel/prequel edges as a consequence rather than as a second change (constraint 4).
    //
    // Derived on paper, not run: `tvIds` = {1, 2}; id 1's `sequel` edge names 2 and 2 is in the set,
    // so the two union into one component. `orderTvChain` then builds `prequelOf` = {2 -> 1}, finds
    // the root as the member with no prequel (1), walks `nextOf` = {1 -> 2}, and yields [1, 2].
    const rows = group(
      anime(1, 'tv', [{ relatedId: 2, relationType: 'sequel' }]),
      anime(2, 'ona', [{ relatedId: 1, relationType: 'prequel' }]),
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].entries.map((e) => e.malId)).toEqual([1, 2]);
    // The ONA is a SEASON, not an attached movie — which is the whole of q2 (a).
    expect(rows[0].entries.map((e) => e.kind)).toEqual(['TV_SEASON', 'TV_SEASON']);
    expect(rows[0].entries.map((e) => e.orderIndex)).toEqual([0, 1]);
  });
});
