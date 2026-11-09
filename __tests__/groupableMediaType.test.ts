// The types nobody groups (prd/20-the-types-nobody-groups.md, plan 36 step 2).
//
// `groupIntoSeries` keeps two MAL media types and silently produces nothing for every other one —
// an allowlist, not an exclusion list. `isGroupableMediaType` is that fact made askable, for the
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
 * Media types this repo has named as dropped, plus two shapes no enum reading is needed to judge.
 *
 * **Not presented as MAL's enum.** The first four are the values `build_plan.md`'s carried entry
 * names; the rest are here because the predicate must answer for them whatever MAL's enum turns out
 * to contain. Reading that enum off the API reference and citing it into `docs/research/` is step
 * 4's job, alongside the `fields=recommendations` question — writing it down from memory here is
 * exactly the thing `CLAUDE.md`'s vendor-facts rule forbids, and the predicate's correctness does
 * not depend on it: it rejects everything that is not one of the two it accepts.
 */
const NOT_GROUPABLE = [
  'ova',
  'ona',
  'special',
  'music',
  // A plausible-looking value this app has never decided about. Whether MAL spells it this way is
  // beside the point: an unrecognised type is not groupable until a human says what it would be.
  'tv_special',
  // Not a media type at all — the shape a typo, a renamed enum or a future value arrives in.
  'something_mal_adds_in_2027',
  '',
];

describe('isGroupableMediaType', () => {
  test('accepts exactly the two types grouping builds rows from', () => {
    expect(isGroupableMediaType('tv')).toBe(true);
    expect(isGroupableMediaType('movie')).toBe(true);
    expect(GROUPABLE_MEDIA_TYPES.size).toBe(2);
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
  });

  test.each(NOT_GROUPABLE.filter((t) => t.length > 0))('%p produces no row at all', (mediaType) => {
    // Not a short row and not a row with one entry: nothing. The union-find is seeded from `tv`
    // ids and movies attach to TV components, so a lone anime of any other type is in neither
    // collection and no series is emitted for it.
    expect(group(anime(1, mediaType))).toEqual([]);
  });

  test('a rejected type adds nothing to a row it is related to, in either direction', () => {
    // Finding 4 of the PRD, as a test, because "the ONA still produces the TV series' row" is the
    // consolation a reader reaches for and it is false. An ONA (id 2) that declares itself a side
    // story of a TV series (id 1), with the TV series present in the same batch: the row that comes
    // out is the TV series' and has exactly its one entry. The ONA is not in it.
    const rows = group(
      anime(1, 'tv', [{ relatedId: 2, relationType: 'side_story' }]),
      anime(2, 'ona', [{ relatedId: 1, relationType: 'parent_story' }]),
    );
    expect(rows).toHaveLength(1);
    expect(rows[0].entries.map((e) => e.malId)).toEqual([1]);
  });

  test('an ONA seed does not pull its own TV chain into existence', () => {
    // The other half of finding 4, and the one that matters to the recommendation pool: the closure
    // expansion walks only `tv` ids' sequel/prequel edges, so an ONA alone in a batch cannot reach
    // the TV series it belongs to. Grouping it produces nothing whatever its relations say — which
    // is why a candidate has to be judged before it is paid for, not after.
    expect(group(anime(2, 'ona', [{ relatedId: 1, relationType: 'parent_story' }]))).toEqual([]);
  });
});
