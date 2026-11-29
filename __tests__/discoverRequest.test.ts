// Plan 60's gate — `prd/46-the-path-the-caller-writes.md`, signed off 2026-11-20.
//
// Like `__tests__/oauthOrigin.test.ts` and unlike `__tests__/deleteAccount.test.ts`, this imports
// the Edge Function module directly rather than reading its source: `discoverRequest.ts` is written
// with no imports and no `Deno.` globals precisely so it can be tested as the pure function it is.
// A text assertion proves a check is mentioned; an import proves it is right.
//
// **Every expected value below is derived from the signed value space on paper, never read off what
// the implementation returned**, and every bound is written out as a literal rather than imported
// from the module — a test that imported `OFFSET_MAX` would still pass if `OFFSET_MAX` were the
// thing that changed. The value space, from `prd/46`'s sign-off:
//
//   type         one of `season` | `ranking` | `search`
//   offset       integer, 0 … 9,999,999, absent meaning 0
//   year         integer, 1000 … 9999
//   season       one of `winter` | `spring` | `summer` | `fall`
//   rankingType  `all`
//   query        a string, non-empty after trim, at most 200 characters
//
// The four path-rewriting payloads from `prd/46`'s finding 2 are present twice — once in the
// `year` position, as the PRD measured them, and once in the `season` position, where the season
// allowlist is the check that refuses them. They are expected to be refused by **what the value
// is**, not by anything looking for `..`, `%2e%2e`, `#` or `?`; the cases are here so that
// replacing a domain check with a character filter fails loudly.
import { validateDiscoverRequest } from '../supabase/functions/_shared/discoverRequest';

// The four payloads from prd/46's table, each of which rewrites the MAL URL if it reaches the path.
const PATH_REWRITES: ReadonlyArray<[label: string, payload: string]> = [
  ['a traversal that escapes /v2 entirely', '../../../../users/@me/animelist/x'],
  ['the same traversal percent-encoded, which `new URL()` normalises', '%2e%2e/users/@me'],
  ['a fragment, which truncates the path', '2024#'],
  ['a query string, which injects a real parameter', '2024?nsfw=true'],
];

describe('validateDiscoverRequest', () => {
  describe('accepts the requests the app actually makes', () => {
    // app/(tabs)/discover.tsx's three sections: this season, next season, all-time greats.
    it('a season request, with offset absent meaning the first page', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2026, season: 'winter' })).toEqual({
        type: 'season',
        year: 2026,
        season: 'winter',
        offset: 0,
      });
    });

    it('the ranking request, whose only producer sends `all`', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all' })).toEqual({
        type: 'ranking',
        rankingType: 'all',
        offset: 0,
      });
    });

    it('a search request', () => {
      expect(validateDiscoverRequest({ type: 'search', query: 'frieren' })).toEqual({
        type: 'search',
        query: 'frieren',
        offset: 0,
      });
    });

    // nextSeason() can reach the following calendar year, so both 2026 and 2027 must pass; all four
    // literals are reachable because the section is whichever quarter today falls in.
    it.each(['winter', 'spring', 'summer', 'fall'])('the season literal %s', (season) => {
      expect(validateDiscoverRequest({ type: 'season', year: 2027, season })).toEqual({
        type: 'season',
        year: 2027,
        season,
        offset: 0,
      });
    });

    it('the second page, whose offset is one page size', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2026, season: 'fall', offset: 25 })).toEqual({
        type: 'season',
        year: 2026,
        season: 'fall',
        offset: 25,
      });
    });

    it('offset 0 stated explicitly — 0 is a value, not a refusal', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: 0 })?.offset).toBe(0);
    });

    // `body.offset ?? 0` was the behaviour this replaced, and `??` treats null and undefined alike.
    it('offset null, which the `??` default this absorbed also meant as 0', () => {
      expect(validateDiscoverRequest({ type: 'search', query: 'frieren', offset: null })?.offset).toBe(0);
    });

    // q5's deviation, written down so a session cannot delete it as an oversight: the tighter
    // "multiple of the page size" bound was offered with its blocker measured away and declined.
    // Nothing in the app produces 37. It is admitted on purpose.
    it('offset 37 — not a multiple of the page size, and deliberately admitted', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: 37 })?.offset).toBe(37);
    });
  });

  describe('accepts both ends of every range, since a bound belongs to the space it bounds', () => {
    it('year 1000, the lowest four-digit integer', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 1000, season: 'winter' })).toEqual({
        type: 'season',
        year: 1000,
        season: 'winter',
        offset: 0,
      });
    });

    it('year 9999, the highest', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 9999, season: 'winter' })).toEqual({
        type: 'season',
        year: 9999,
        season: 'winter',
        offset: 0,
      });
    });

    // 9,999,999 is also the largest `api_cache_key_shape`'s `[0-9]{1,7}` admits — the two bounds
    // are exactly equal, which is criterion 5.
    it('offset 9,999,999, the highest the cache key constraint also admits', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: 9999999 })?.offset).toBe(9999999);
    });

    it('a query of exactly 200 characters', () => {
      const query = 'a'.repeat(200);
      expect(validateDiscoverRequest({ type: 'search', query })).toEqual({ type: 'search', query, offset: 0 });
    });
  });

  describe('repairs nothing, because a repaired request is one the client never made', () => {
    // Trimming here would change the MAL path for a legitimate request and orphan the warm
    // `api_cache` row that the untrimmed query wrote, for every account.
    it('leaves surrounding whitespace in a query exactly as sent', () => {
      expect(validateDiscoverRequest({ type: 'search', query: ' one piece ' })).toEqual({
        type: 'search',
        query: ' one piece ',
        offset: 0,
      });
    });

    it('does not lowercase a season — it refuses it', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2026, season: 'Summer' })).toBeNull();
    });

    it('does not coerce a numeric string offset — it refuses it', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: '25' })).toBeNull();
    });

    it('does not coerce a four-digit string year — it refuses it', () => {
      expect(validateDiscoverRequest({ type: 'season', year: '2026', season: 'winter' })).toBeNull();
    });
  });

  describe('refuses a path rewrite by domain, not by inspection', () => {
    // As prd/46 measured them: the payload in the `year` position, where a non-integer is what
    // refuses it.
    it.each(PATH_REWRITES)('in the year position — %s', (_label, payload) => {
      expect(validateDiscoverRequest({ type: 'season', year: payload, season: 'summer' })).toBeNull();
    });

    // The same payloads in the `season` position, with a legitimate year, so the season allowlist
    // is the thing that refuses them. These are the cases a character filter would pass.
    it.each(PATH_REWRITES)('in the season position — %s', (_label, payload) => {
      expect(validateDiscoverRequest({ type: 'season', year: 2024, season: payload })).toBeNull();
    });
  });

  describe('refuses a year outside the four-digit integers', () => {
    it('999, one below the bound', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 999, season: 'winter' })).toBeNull();
    });

    it('10000, one above it', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 10000, season: 'winter' })).toBeNull();
    });

    // Why `Number.isInteger` and not `typeof year === 'number'`: the latter admits all three of
    // these, and they reach MAL as `anime/season/2024.5/winter` and `anime/season/NaN/winter`.
    it('a fractional year', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2024.5, season: 'winter' })).toBeNull();
    });

    it('NaN', () => {
      expect(validateDiscoverRequest({ type: 'season', year: NaN, season: 'winter' })).toBeNull();
    });

    it('Infinity', () => {
      expect(validateDiscoverRequest({ type: 'season', year: Infinity, season: 'winter' })).toBeNull();
    });

    it('an absent year', () => {
      expect(validateDiscoverRequest({ type: 'season', season: 'winter' })).toBeNull();
    });
  });

  describe('refuses a season outside the four literals', () => {
    it('an uppercased one', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2026, season: 'SUMMER' })).toBeNull();
    });

    it('the empty string', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2026, season: '' })).toBeNull();
    });

    it('a season with a trailing space', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2026, season: 'summer ' })).toBeNull();
    });

    it('a number', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2026, season: 7 })).toBeNull();
    });

    it('an absent season', () => {
      expect(validateDiscoverRequest({ type: 'season', year: 2026 })).toBeNull();
    });
  });

  describe('refuses a ranking type the app does not send', () => {
    // A real MAL ranking type, and still refused: the allowlist is what we ask for, not what MAL
    // offers. Adding a section to Discover is what widens this, not a caller asking nicely.
    it('bypopularity, which MAL has and this app never requests', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'bypopularity' })).toBeNull();
    });

    it('all with a trailing space', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all ' })).toBeNull();
    });

    it('an absent ranking type', () => {
      expect(validateDiscoverRequest({ type: 'ranking' })).toBeNull();
    });

    it('a number', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 1 })).toBeNull();
    });
  });

  describe('refuses a query outside the string space', () => {
    it('the empty string', () => {
      expect(validateDiscoverRequest({ type: 'search', query: '' })).toBeNull();
    });

    it('whitespace only, which is empty after trim', () => {
      expect(validateDiscoverRequest({ type: 'search', query: '   ' })).toBeNull();
    });

    it('201 characters, one over the cap', () => {
      expect(validateDiscoverRequest({ type: 'search', query: 'a'.repeat(201) })).toBeNull();
    });

    it('a number', () => {
      expect(validateDiscoverRequest({ type: 'search', query: 2026 })).toBeNull();
    });

    it('an absent query', () => {
      expect(validateDiscoverRequest({ type: 'search' })).toBeNull();
    });

    // No charset rule was imposed (q6), so this must pass rather than be refused — a search term
    // reaches a query parameter written with `searchParams.set` and cannot reshape the URL.
    it('but accepts punctuation and non-Latin script, since no charset rule was imposed', () => {
      expect(validateDiscoverRequest({ type: 'search', query: '3-gatsu no Lion / 進撃?#&' })).toEqual({
        type: 'search',
        query: '3-gatsu no Lion / 進撃?#&',
        offset: 0,
      });
    });
  });

  describe('refuses an offset outside the bounded integers', () => {
    it('-1, one below the bound', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: -1 })).toBeNull();
    });

    it('10,000,000, one above it', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: 10000000 })).toBeNull();
    });

    it('a fractional offset', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: 25.5 })).toBeNull();
    });

    it('NaN', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: NaN })).toBeNull();
    });

    it('Infinity', () => {
      expect(validateDiscoverRequest({ type: 'ranking', rankingType: 'all', offset: Infinity })).toBeNull();
    });
  });

  describe('refuses a type outside the three branches', () => {
    it('an unknown type', () => {
      expect(validateDiscoverRequest({ type: 'anime', query: 'frieren' })).toBeNull();
    });

    // The branch keys are compared exactly, like every other value here.
    it('a known type in the wrong case', () => {
      expect(validateDiscoverRequest({ type: 'Season', year: 2026, season: 'winter' })).toBeNull();
    });

    it('an absent type', () => {
      expect(validateDiscoverRequest({ year: 2026, season: 'winter' })).toBeNull();
    });
  });

  describe('refuses a body that is not an object at all', () => {
    // `req.json()` can hand back any JSON value, not only an object — `null` among them, and
    // `typeof null === 'object'`, which is why the null case is separate from the typeof one.
    it('null', () => {
      expect(validateDiscoverRequest(null)).toBeNull();
    });

    it('undefined', () => {
      expect(validateDiscoverRequest(undefined)).toBeNull();
    });

    it('a string', () => {
      expect(validateDiscoverRequest('{"type":"search","query":"frieren"}')).toBeNull();
    });

    it('a number', () => {
      expect(validateDiscoverRequest(7)).toBeNull();
    });

    it('an array', () => {
      expect(validateDiscoverRequest([{ type: 'search', query: 'frieren' }])).toBeNull();
    });
  });
});
