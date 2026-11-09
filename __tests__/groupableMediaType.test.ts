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
 * The documented `media_type` values that cannot become a row, plus the shapes the predicate must
 * answer for whatever the reference happens to document.
 *
 * **The enum is now cited rather than remembered, which is what step 2 deferred to step 4.**
 * `docs/research/mal-api-v2-fields.md` (read 2026-11-09 off MAL's own API v2 reference) records
 * seven values, in the reference's own order: `unknown`, `tv`, `ova`, `movie`, `special`, `ona`,
 * `music`. Two are groupable, so the five below are the documented remainder — and **`unknown` is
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
  // The five documented values that are neither `tv` nor `movie` — cited above, not recalled.
  'unknown',
  'ova',
  'special',
  'ona',
  'music',
  // Undocumented as of 2026-11-09, and here precisely for that reason: a plausible-looking value
  // this app has never decided about must still read as "not groupable".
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
