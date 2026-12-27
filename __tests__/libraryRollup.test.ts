// One rollup, two surfaces — plan 14 step 4, criterion 3.
//
// plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
// Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
// landed all five of its steps.
//
// The owner's Library header and the share page's subheading state the same library's headline
// figure. They are rendered by different files, from different shapes (`Series` off Postgres,
// `SharedSeries` off the public Edge Function's wire format), to different readers. The property
// held here is that the *figure* is the same one: both go through `libraryTotals` and then
// `progressPhrase`, and neither keeps an accumulator of its own.
//
// Two halves to the file, because the claim has two halves. The first is behavioural and runs the
// real share-page mapping; the second reads the two screens' source, for the reason
// __tests__/firstViewport.test.ts gives — a second accumulator written back into either file
// compiles, typechecks and passes every other suite while quietly telling two readers different
// things.
//
// Every figure is counted by hand from the entries written above it.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { libraryTotals, type SeriesEntry } from '@/domain/series';
import { progressPhrase } from '@/domain/statusLabel';
import {
  toSharedLibrary,
  type SharedEntryPayload,
  type SharedSeriesPayload,
} from '@/repositories/sharedLibraryMapping';

const repoRoot = join(__dirname, '..');

/**
 * A file's source with its comments removed, newlines preserved so a failure still points at a
 * real line. The same helper __tests__/firstViewport.test.ts carries, and load-bearing for the
 * same reason: the assertions below are about what these two screens *render*, and both files
 * carry long comments that quote the very strings being looked for — including the old figure
 * this step replaced. Counting a comment would let a commented-out call satisfy a check, and would
 * let a comment fail one. The accepted limitation is a `//` inside a string literal, whose failure
 * mode is a missed match rather than an invented one.
 */
function withoutComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (block) => '\n'.repeat((block.match(/\n/g) ?? []).length))
    .replace(/\/\/[^\n]*/g, '');
}

const read = (rel: string): string => withoutComments(readFileSync(join(repoRoot, rel), 'utf8'));

/* -------------------------------------------------------------------------- */
/* One library, described twice                                               */
/* -------------------------------------------------------------------------- */

// Show A: seasons 1 and 2 seen, season 3 outstanding -> 2/3. One film seen of two -> 1/2.
// Show B, Dropped: season 1 seen, season 2 outstanding -> 1/2. No films.
// Show C, Watched-forgot, a standalone film, not marked -> 0/1 movies, no seasons.
// Seasons: watched 2 + 1 = 3, total 3 + 2 = 5.  Movies: watched 1 + 0 = 1, total 2 + 1 = 3.
const EXPECTED_PHRASE = '3/5 seasons, 1/3 movies';

function sharedSeason(orderIndex: number, watchState: SharedEntryPayload['watchState']): SharedEntryPayload {
  return { kind: 'TV_SEASON', orderIndex, episodeCount: 12, watchState, airingStatus: 'FINISHED' };
}

function sharedMovie(orderIndex: number, watchState: SharedEntryPayload['watchState']): SharedEntryPayload {
  return { kind: 'MOVIE', orderIndex, episodeCount: 1, watchState, airingStatus: 'FINISHED' };
}

function sharedSeries(overrides: Partial<SharedSeriesPayload>): SharedSeriesPayload {
  return {
    title: 'A show',
    coverUrl: null,
    genres: ['Action'],
    type: 'SERIES',
    manualStatus: 'NONE',
    entries: [],
    ...overrides,
  };
}

/** The library as the public Edge Function would send it, through the real mapping. */
const viewersLibrary = toSharedLibrary({
  displayName: 'Ami',
  series: [
    sharedSeries({
      entries: [
        sharedSeason(0, 'WATCHED'),
        sharedSeason(1, 'WATCHED'),
        sharedSeason(2, 'UNWATCHED'),
        sharedMovie(3, 'WATCHED'),
        sharedMovie(4, 'UNWATCHED'),
      ],
    }),
    sharedSeries({
      manualStatus: 'DROPPED',
      entries: [sharedSeason(0, 'WATCHED'), sharedSeason(1, 'UNWATCHED')],
    }),
    sharedSeries({
      manualStatus: 'WATCHED_FORGOT',
      type: 'STANDALONE_MOVIE',
      entries: [sharedMovie(0, 'UNWATCHED')],
    }),
  ],
}).series;

function ownersEntry(id: number, kind: SeriesEntry['kind'], watchState: SeriesEntry['watchState']): SeriesEntry {
  return {
    id: String(id),
    malId: id,
    kind,
    orderIndex: id,
    title: `entry ${id}`,
    episodeCount: 12,
    watchState,
    airingStatus: 'FINISHED',
    watchedArcKeys: null,
  };
}

/** The same three shows, in the shape the owner's Library holds them in. */
const ownersLibrary = [
  {
    manualStatus: 'NONE' as const,
    entries: [
      ownersEntry(1, 'TV_SEASON', 'WATCHED'),
      ownersEntry(2, 'TV_SEASON', 'WATCHED'),
      ownersEntry(3, 'TV_SEASON', 'UNWATCHED'),
      ownersEntry(4, 'MOVIE', 'WATCHED'),
      ownersEntry(5, 'MOVIE', 'UNWATCHED'),
    ],
  },
  {
    manualStatus: 'DROPPED' as const,
    entries: [ownersEntry(6, 'TV_SEASON', 'WATCHED'), ownersEntry(7, 'TV_SEASON', 'UNWATCHED')],
  },
  {
    manualStatus: 'WATCHED_FORGOT' as const,
    entries: [ownersEntry(8, 'MOVIE', 'UNWATCHED')],
  },
];

describe('the owner and a stranger are given the same figure', () => {
  it('words the library the viewer is sent as 3/5 seasons, 1/3 movies', () => {
    expect(progressPhrase(libraryTotals(viewersLibrary))).toBe(EXPECTED_PHRASE);
  });

  it('words the same library, held as the owner holds it, identically', () => {
    expect(progressPhrase(libraryTotals(ownersLibrary))).toBe(EXPECTED_PHRASE);
  });

  it('counts the Dropped and the Watched-forgot show on both sides, or neither', () => {
    // The two shapes agree on more than a string: the halves themselves match. If one surface ever
    // excluded a status the other counted, the seasons total would differ by 2 and the movies
    // total by 1 — the three shows above are chosen so that dropping either status is visible in
    // the numbers rather than only in the wording.
    expect(libraryTotals(viewersLibrary)).toEqual(libraryTotals(ownersLibrary));
    expect(libraryTotals(ownersLibrary)).toEqual({
      seasons: { watched: 3, total: 5, skipped: 0 },
      movies: { watched: 1, total: 3, skipped: 0 },
    });
  });
});

/* -------------------------------------------------------------------------- */
/* Neither screen keeps a rollup of its own                                   */
/* -------------------------------------------------------------------------- */

const SURFACES: Array<[string, string]> = [
  ['app/(tabs)/index.tsx', read('app/(tabs)/index.tsx')],
  ['app/s/[slug].tsx', read('app/s/[slug].tsx')],
];

describe('both surfaces reach the rollup through the same two functions', () => {
  it.each(SURFACES)('%s imports libraryTotals from the domain', (path, source) => {
    expect([path, /import \{[^}]*\blibraryTotals\b[^}]*\} from '@\/domain\/series'/.test(source)]).toEqual([
      path,
      true,
    ]);
  });

  it.each(SURFACES)('%s words it with progressPhrase', (path, source) => {
    expect([path, /import \{[^}]*\bprogressPhrase\b[^}]*\} from '@\/domain\/statusLabel'/.test(source)]).toEqual([
      path,
      true,
    ]);
  });

  it.each(SURFACES)('%s calls libraryTotals over the whole library, once', (path, source) => {
    expect([path, (source.match(/libraryTotals\(/g) ?? []).length]).toEqual([path, 1]);
  });

  it.each(SURFACES)('%s keeps no accumulator of its own', (path, source) => {
    // The shape that would reintroduce a second opinion: a `+=` onto a half's `watched` or `total`.
    // Both files held exactly this before step 4 — the share page as a written-out loop, the
    // Library as a reduce over every entry's watchState.
    expect([path, /\.(watched|total)\s*\+=/.test(source)]).toEqual([path, false]);
  });

  // One per register, and the count is the point rather than the presence. The Library renders
  // two headers — phone and wide web — from one component, so a figure dropped from *one* of them
  // leaves the other's intact: a presence check passes while half the screens the step names have
  // lost the line. Confirmed by removing the phone register's suffix, which a `.test()` on the
  // whole file did not notice.
  const SUFFIX_SITES: Array<[string, string, number]> = [
    ['app/(tabs)/index.tsx', read('app/(tabs)/index.tsx'), 2],
    ['app/s/[slug].tsx', read('app/s/[slug].tsx'), 1],
  ];

  it.each(SUFFIX_SITES)('%s suffixes the figure the same way, on each of its registers', (path, source, sites) => {
    // " · <figure> watched". Pinned because the figure matching while the words around it do not
    // is the failure plan 14 §8 describes as "the two disagree": the check is run by eye, against a
    // share link, and a different affix makes two identical figures look like two figures.
    expect([path, (source.match(/ · \$\{[A-Za-z.()\s]+\} watched/g) ?? []).length]).toEqual([path, sites]);
  });
});

describe('the figure the Library header replaced does not come back', () => {
  const library = read('app/(tabs)/index.tsx');

  it('no longer tallies watched entries across both halves', () => {
    // "136 entries watched": one number over seasons and films together, with no denominator at
    // all — the collapse DESIGN.md's two-headed-halves rule bans, and the figure the share page itself was fixed for on
    // 2026-10-21. `libraryTotals` + `progressPhrase` answer for it now.
    expect(library.includes('watchedEntryCount')).toBe(false);
    expect(library.includes('entries watched')).toBe(false);
  });

  it('does not count only WATCHED, leaving a skipped entry out of the rollup', () => {
    // The old reduce filtered on `watchState === 'WATCHED'`, so a deliberately skipped season was
    // missing from the figure while counting as resolved everywhere else in the app. `isResolved`
    // — inside `entryProgress`, inside `libraryTotals` — is the one rule now.
    expect(/watchState === 'WATCHED'\)\.length/.test(library)).toBe(false);
  });

  it('suppresses the whole line on an empty library rather than reading "0 series"', () => {
    // plan 14 §5 case 1. Guarded on the library's length, not on the phrase: the phrase is also ""
    // for a library whose shows have no entries at all, and that is not the empty-state case.
    expect((library.match(/seriesList\.length > 0 && \(/g) ?? []).length).toBe(2);
  });
});
