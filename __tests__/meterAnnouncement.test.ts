// The track nobody hears (prd/19-the-track-nobody-hears.md, plan 35 step 2).
//
// `ProgressMeter` is hidden from assistive tech on the warrant that the text beside it says the
// same counts. On three of its six call sites there is no such text — the row's own
// accessibilityLabel replaces the subtree's announcement and carries only the title and
// `statusLabel` — so a part-way show drew a half-filled track and announced nothing about it.
// `meterAnnouncement` is the one decision those three rows will share.
//
// Every expected value below is derived from that document's tables and from the two arithmetic
// rules in src/domain/progressMeter.ts, not read off what the function returned. The two that must
// come back empty — a WATCHED_PARTIAL row and a WATCHED_FORGOT one — are the two the step-1
// sign-off turned on, so they are named in full rather than folded into a loop.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { entryProgress, type SeriesEntry } from '@/domain/series';
import { isPartWayThrough, meterAnnouncement, meterTracks, scopedProgressHalves } from '@/domain/progressMeter';
import { deriveScopedSeriesStatus, deriveSeriesStatus, type SeriesStatus } from '@/domain/seriesStatus';
import { progressPhrase, spokenProgressPhrase, statusLabel, type ProgressHalves } from '@/domain/statusLabel';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** `read` with comments removed — for the one assertion below that is about what the component
 * RENDERS rather than about what any file says.
 *
 * It exists because plan 78 caught this file green for the wrong reason. "The meter itself stays
 * hidden" asserted `toContain('accessibilityElementsHidden')` over raw source; when that prop was
 * replaced by `aria-hidden`, the assertion went on passing because the new comment at the site
 * NAMES the old prop while explaining the mapping. A `toContain` over raw source is a claim that
 * somebody has written the word down, which is not the claim this test means to make — the same
 * finding `__tests__/announcedControls.test.ts`'s own `stripComments` header records, arrived at
 * from the other direction. The regex pair is that file's too, and for its reason: this repo has
 * mixed line endings, so `[^\r\n]*` rather than `.*$`. */
const readCode = (rel: string): string =>
  read(rel)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\r\n]*/g, '');

/** A halves value with the empty halves spelled out, so each test states only what it counts. */
function halves(partial: Partial<ProgressHalves>): ProgressHalves {
  const empty = { watched: 0, total: 0, skipped: 0 };
  return { seasons: partial.seasons ?? empty, movies: partial.movies ?? empty };
}

function entry(id: number, kind: SeriesEntry['kind'], watchState: SeriesEntry['watchState']): SeriesEntry {
  return { id: String(id), malId: id, kind, orderIndex: id, title: `entry ${id}`, episodeCount: 12, watchState, airingStatus: 'FINISHED', watchedArcKeys: null };
}

/** Part-way through: 3 of 5 seasons resolved, no films. Resolved 3, total 5, so 0 < 3 < 5 — the
 * gate passes and a track is drawn at 3/5. The halves every by-status row below is read against. */
const PART_WAY = halves({ seasons: { watched: 3, total: 5, skipped: 0 } });

/** The four statuses whose label carries no counts of its own and whose counts are not suppressed.
 * `statusLabel` is `statusKindLabel` verbatim for each, so a drawn track goes unannounced without
 * this function. (A manual status can only be one of the first three; `WATCHED` arrives here as a
 * derived status, and is covered because the function must answer for every kind, not only for the
 * kinds a screen happens to reach today.) */
const ANNOUNCING_KINDS: SeriesStatus['kind'][] = ['PLAN', 'CURRENTLY_WATCHING', 'DROPPED', 'WATCHED'];

describe('spokenProgressPhrase', () => {
  test('words both halves for the ear, seasons first', () => {
    // The same two halves progressPhrase words as "3/5 seasons, 2/3 movies", with the slash a
    // screen reader reads aloud as "slash" replaced by the word the visible text means.
    expect(spokenProgressPhrase(halves({
      seasons: { watched: 3, total: 5, skipped: 1 },
      movies: { watched: 2, total: 3, skipped: 0 },
    }))).toBe('3 of 5 seasons, 2 of 3 movies');
  });

  test('drops a half the series has none of', () => {
    // Most series have no films and a standalone movie has no seasons; "0 of 0 seasons" would be
    // noise on nearly every row, and the visible phrase already declines to word it.
    expect(spokenProgressPhrase(halves({ seasons: { watched: 1, total: 2, skipped: 0 } }))).toBe('1 of 2 seasons');
    expect(spokenProgressPhrase(halves({ movies: { watched: 0, total: 1, skipped: 0 } }))).toBe('0 of 1 movies');
  });

  test('words nothing at all as the empty string', () => {
    expect(spokenProgressPhrase(halves({}))).toBe('');
  });

  test('says exactly what the visible phrase says, differing only in the separator', () => {
    // The drift guard the second wording is worth: one fact worded twice is the pair that comes
    // apart, so the spoken form is pinned *as* the visible form with the slash read out. If either
    // function ever drops a half the other keeps, or reorders them, this fails rather than
    // shipping an announcement that disagrees with the screen.
    const cases: ProgressHalves[] = [
      halves({ seasons: { watched: 3, total: 5, skipped: 1 }, movies: { watched: 2, total: 3, skipped: 0 } }),
      halves({ seasons: { watched: 0, total: 4, skipped: 0 } }),
      halves({ movies: { watched: 1, total: 1, skipped: 0 } }),
      halves({}),
    ];
    for (const h of cases) {
      expect(spokenProgressPhrase(h)).toBe(progressPhrase(h).replace(/(\d+)\/(\d+)/g, '$1 of $2'));
      expect(spokenProgressPhrase(h)).not.toContain('/');
    }
  });
});

describe('meterAnnouncement — a drawn track, by status kind', () => {
  test.each(ANNOUNCING_KINDS)('a part-way %s row announces the counts', (kind) => {
    // 3 of 5 seasons resolved. The label for each of these four is the bucket name and nothing
    // else — "Plan to watch", "Currently watching", "Dropped", "Watched" — so this phrase is the
    // only thing saying how far through the show is.
    expect(meterAnnouncement({ kind } as SeriesStatus, PART_WAY)).toBe('3 of 5 seasons');
    expect(statusLabel({ kind } as SeriesStatus)).not.toMatch(/\d/);
  });

  test('a part-way WATCHED_PARTIAL row announces nothing, because its label already counts', () => {
    // The one label of six that carries numbers: "Watched 3/5 seasons". Appending the phrase would
    // read the progress twice — and the two numbers need not even agree (see the disagreement
    // suite below), so this row keeps exactly the announcement it has today.
    const status: SeriesStatus = { kind: 'WATCHED_PARTIAL', watchedSeasons: 3, totalSeasons: 5, watchedMovies: 0, totalMovies: 0 };
    expect(statusLabel(status)).toBe('Watched 3/5 seasons');
    expect(meterAnnouncement(status, PART_WAY)).toBe('');
  });

  test('a part-way WATCHED_FORGOT row announces nothing, because nobody else is shown the number', () => {
    // Step 1's decision, and the only open question that shaped the function. Those counts are
    // deliberately suppressed on both Detail registers and the share page (plan 28 step 3); a
    // stray resolved entry is the only way such a series draws a track at all. Announcing here
    // would tell a screen-reader user a figure the app withholds from everyone else.
    expect(meterAnnouncement({ kind: 'WATCHED_FORGOT' }, PART_WAY)).toBe('');
  });

  test('announces both halves when both are drawn', () => {
    // The flagship case, as geometry: 5 of 5 seasons over 0 of 3 films. Resolved 5, total 8, so
    // the per-series gate passes and the component draws a full track over an empty one — and the
    // announcement names both halves, in that order, for the same reason the two tracks are never
    // summed into one fraction.
    const both = halves({ seasons: { watched: 5, total: 5, skipped: 0 }, movies: { watched: 0, total: 3, skipped: 0 } });
    expect(isPartWayThrough(both)).toBe(true);
    expect(meterAnnouncement({ kind: 'CURRENTLY_WATCHING' }, both)).toBe('5 of 5 seasons, 0 of 3 movies');
  });

  test('counts a skipped entry as resolved, exactly as the track fills for it', () => {
    // 5 seasons, 4 resolved, one of those a WONT_WATCH skip. `watched` already includes `skipped`
    // (see ProgressHalf), so the phrase is 4 of 5 — the same 0.8 of the track covered, as 0.6 seen
    // plus 0.2 in the dim tone. The announcement reads the resolved count and never the split.
    const skipped = halves({ seasons: { watched: 4, total: 5, skipped: 1 } });
    expect(meterAnnouncement({ kind: 'DROPPED' }, skipped)).toBe('4 of 5 seasons');
  });
});

describe('meterAnnouncement — no track drawn, so nothing announced', () => {
  // Four configurations in which the component returns null. Nothing may be announced about a
  // track that is not there — and on a finished or an unstarted series the label and the track
  // cannot disagree anyway, which is why the gate was narrowed to part-way in the first place.
  const silent: Array<[string, ProgressHalves]> = [
    // 3 of 3 seasons: resolved 3, total 3, and 3 is not strictly less than 3.
    ['a finished series', halves({ seasons: { watched: 3, total: 3, skipped: 0 } })],
    // 0 of 4: resolved 0 fails the lower bound.
    ['an unstarted series', halves({ seasons: { watched: 0, total: 4, skipped: 0 } })],
    // Nothing to count at all: meterTracks returns no tracks, and "0 of 0 seasons" is not a phrase
    // either wording function will produce.
    ['a series with no entries', halves({})],
    // Three seasons, every one WONT_WATCH: all three resolved, so the series is finished rather
    // than part-way — a full track in the dim tone, were it drawn at all.
    ['a wholly skipped series', halves({ seasons: { watched: 3, total: 3, skipped: 3 } })],
  ];

  test.each(silent)('%s announces nothing, for any status', (_name, h) => {
    for (const kind of [...ANNOUNCING_KINDS, 'WATCHED_FORGOT' as const]) {
      expect(meterAnnouncement({ kind } as SeriesStatus, h)).toBe('');
    }
    expect(
      meterAnnouncement(
        { kind: 'WATCHED_PARTIAL', watchedSeasons: 0, totalSeasons: 0, watchedMovies: 0, totalMovies: 0 },
        h,
      ),
    ).toBe('');
  });
});

describe("the announced numbers are the meter's, and no row announces two that disagree", () => {
  /** Seasons 1 and 3 watched of 3 — the one configuration where the label and the track differ.
   * The consecutive run from season 1 stops at the gap: 1 of 3. The plain tally does not: 2 of 3. */
  const gap = [
    entry(1, 'TV_SEASON', 'WATCHED'),
    entry(2, 'TV_SEASON', 'UNWATCHED'),
    entry(3, 'TV_SEASON', 'WATCHED'),
  ];

  test('a manual status over a gap announces the tally the track draws', () => {
    // Marked "Currently watching" by hand, so the label is the bucket name and carries no number.
    // The track is two-thirds full, and two thirds is what is announced — not the consecutive run,
    // which is the number nothing on this row is drawing.
    const status = deriveSeriesStatus('CURRENTLY_WATCHING', gap);
    const h = entryProgress(gap);
    expect(status.kind).toBe('CURRENTLY_WATCHING');
    expect(statusLabel(status)).toBe('Currently watching');
    expect(meterTracks(h)[0].seen).toBeCloseTo(2 / 3, 5);
    expect(meterAnnouncement(status, h)).toBe('2 of 3 seasons');
  });

  test('the derived status over the same gap announces nothing at all', () => {
    // Left to derive, the same three entries are WATCHED_PARTIAL and the label reads "Watched 1/3
    // seasons". Appending "2 of 3 seasons" there would announce both counting rules in one breath
    // — the double announcement, with two different numbers in it, that this plan must not create.
    const status = deriveSeriesStatus('NONE', gap);
    expect(statusLabel(status)).toBe('Watched 1/3 seasons');
    expect(meterAnnouncement(status, entryProgress(gap))).toBe('');
  });
});

describe('the count lens narrows the announcement exactly as it narrows the label', () => {
  /** 5 seasons with the first 3 watched, and 3 films untouched, marked "Currently watching". */
  const withFilms = [
    entry(1, 'TV_SEASON', 'WATCHED'),
    entry(2, 'TV_SEASON', 'WATCHED'),
    entry(3, 'TV_SEASON', 'WATCHED'),
    entry(4, 'TV_SEASON', 'UNWATCHED'),
    entry(5, 'TV_SEASON', 'UNWATCHED'),
    entry(6, 'MOVIE', 'UNWATCHED'),
    entry(7, 'MOVIE', 'UNWATCHED'),
    entry(8, 'MOVIE', 'UNWATCHED'),
  ];

  test('unscoped, it names both halves', () => {
    // Resolved 3, total 8: part-way, two tracks, and both halves worded.
    const status = deriveSeriesStatus('CURRENTLY_WATCHING', withFilms);
    expect(meterAnnouncement(status, entryProgress(withFilms))).toBe('3 of 5 seasons, 0 of 3 movies');
  });

  test('under the Seasons lens it mentions no films', () => {
    // The lens blanks the movies half to 0/0, so the row draws one track and the phrase drops the
    // half it excludes. An announcement built from a fresh entryProgress would read out the three
    // films the user had just asked the screen to stop counting.
    const status = deriveScopedSeriesStatus('CURRENTLY_WATCHING', withFilms, 'SEASONS');
    const scoped = scopedProgressHalves(entryProgress(withFilms), 'SEASONS');
    expect(meterTracks(scoped).map((t) => t.half)).toEqual(['seasons']);
    expect(meterAnnouncement(status, scoped)).toBe('3 of 5 seasons');
  });

  test('under the Movies lens it mentions no seasons, and says nothing when no track is drawn', () => {
    // Movies-only leaves 0 of 3 films resolved: resolved 0 of total 3 fails the gate, no track is
    // drawn, and nothing is announced — the lens can take a row from announcing to silent, and
    // must, because it takes the track away too.
    const status = deriveScopedSeriesStatus('CURRENTLY_WATCHING', withFilms, 'MOVIES');
    const scoped = scopedProgressHalves(entryProgress(withFilms), 'MOVIES');
    expect(isPartWayThrough(scoped)).toBe(false);
    expect(meterAnnouncement(status, scoped)).toBe('');
  });
});

// The placement claim, read off the source the way __tests__/statusDotSurfaces.test.ts reads it:
// "the counts reach assistive technology on all six call sites" is a property of six files at
// once, and the drift it guards against is exactly how this hole arose — the component was hidden
// on a warrant about its surroundings, and two surfaces were later added that do not hold it.
describe('where the announcement is wired, and where it must not be', () => {
  /** The three labels that replace the meter's subtree, so the phrase is its only channel.
   * The Library's two are their own files since plan 97 step 3 (2026-12-27) moved them out of
   * `app/(tabs)/index.tsx`, which now draws no meter itself — one label per file, which is why
   * the per-file count below no longer needs a special case for the screen that held both. */
  const WIRED = [
    'src/components/library/SeriesRow.tsx',
    'src/components/library/LibraryGridCard.tsx',
    'app/reconcile.tsx',
  ];
  /** The three call sites that already announce through a <Text> of their own. */
  const ALREADY_SPOKEN = ['app/s/[slug].tsx', 'app/series/[id].tsx'];

  test('six call sites draw the meter, across five files', () => {
    // The number ProgressMeter.tsx's comment now states. Two on the Library (list row and grid
    // card), two on Series Detail (section counter and the wide hero's figures), one on the
    // reconcile row, one on the share page. A seventh appearing here is a surface nobody has
    // decided the announcement question for.
    const counts = [...WIRED, ...ALREADY_SPOKEN].map((f) => [f, read(f).split('<ProgressMeter').length - 1]);
    expect(counts).toEqual([
      ['src/components/library/SeriesRow.tsx', 1],
      ['src/components/library/LibraryGridCard.tsx', 1],
      ['app/reconcile.tsx', 1],
      ['app/s/[slug].tsx', 1],
      ['app/series/[id].tsx', 2],
    ]);
  });

  test('each of the three labels appends the phrase, from the halves the meter was handed', () => {
    // `series.status` and `halves` by name, not a fresh entryProgress: on the Library both have
    // already been through the count lens, and a label built from anything else would announce a
    // half the user asked the screen to stop counting.
    for (const file of WIRED) {
      const source = read(file);
      expect([file, source.includes("from '@/domain/progressMeter'")]).toEqual([file, true]);
      expect([file, source.split('meterAnnouncement(series.status, halves)').length - 1]).toEqual([
        file,
        1,
      ]);
    }
  });

  test('no label is built by concatenation, so an empty phrase cannot leave a dangling comma', () => {
    // The reconcile row's label was a template literal until plan 35 step 3. All three are joined
    // arrays now, and '' is dropped by .filter(Boolean) exactly as an absent new-season alert is.
    for (const file of WIRED) {
      const source = read(file);
      expect([file, /accessibilityLabel=\{`/.test(source)]).toEqual([file, false]);
      expect([file, source.includes('.filter(Boolean)')]).toEqual([file, true]);
    }
  });

  test('the three surfaces that already speak their counts are left alone', () => {
    // Appending there would read the progress twice — and on a WATCHED_FORGOT series the share
    // page and both Detail registers deliberately suppress these counts (plan 28 step 3), which
    // only holds while nothing else announces them.
    for (const file of ALREADY_SPOKEN) {
      expect([file, read(file).includes('meterAnnouncement')]).toEqual([file, false]);
    }
  });

  test('the meter itself stays hidden and unlabelled', () => {
    // Criterion 4, and DESIGN.md's "No per-track labels": the function returns text for someone
    // else's label and never reaches the component. A second announcing node per row, in a
    // FlatList over a whole library, is what that rule exists to prevent.
    // The spelling is `aria-hidden` as of plan 78 (`prd/64` q2) — one attribute where there were
    // two, mapped onto both of the old ones by RN's own `View` and, unlike them, forwarded to the
    // DOM on web. The claim here is unchanged: this subtree is hidden and has no name of its own.
    // Read off COMMENT-STRIPPED source, which is what makes it a claim about the rendered element;
    // see `readCode` above for the false pass that forced the distinction.
    const meter = readCode('src/components/ProgressMeter.tsx');
    expect(meter).toContain('aria-hidden={true}');
    expect(meter).not.toContain('accessibilityElementsHidden');
    expect(meter).not.toContain('importantForAccessibility');
    // Matched as a prop or a prop type, not as a word: the file's own comment explains that the
    // three rows' `accessibilityLabel` replaces this subtree, which is why it must not have one.
    expect(meter).not.toMatch(/accessibilityLabel\s*[=:?]/);
    expect(meter).not.toMatch(/accessibilityRole\s*[=:?]/);
  });
});
