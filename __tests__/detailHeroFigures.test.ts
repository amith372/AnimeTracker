// Why the wide Series Detail hero's status pill names the *kind* while the phone's names the label,
// and why the rollup is drawn in white.
//
// The first half is arithmetic, derived on paper from the entries rather than read off either
// function: `statusLabel` counts the **consecutive run** from season 1, while the rollup the meter
// draws counts the **plain tally**. The two agree in the common case and disagree the moment there
// is a gap — so a hero that showed both would print the same thing twice on most shows and two
// different numbers for the same show on the rest. That is the whole warrant for the pill dropping
// to `statusKindLabel` when the figures moved into the hero (plan 28 step 9, prd/10 q2).
//
// The second half reads the source, the way __tests__/sectionLabel.test.ts does: the hero gradient
// is appearance-invariant on purpose (`heroGradientStart` is one hex for both appearances and every
// mark on it is a literal `#fff`), so a themed token inside it would be the single thing in that
// card that changes register — which is the defect this whole plan exists to close.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { entryProgress, type SeriesEntry } from '@/domain/series';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import { progressPhrase, statusKindLabel, statusLabel } from '@/domain/statusLabel';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

function season(id: number, watchState: SeriesEntry['watchState']): SeriesEntry {
  return { id: String(id), malId: id, kind: 'TV_SEASON', orderIndex: id, title: `season ${id}`, episodeCount: 12, watchState, airingStatus: 'FINISHED', watchedArcKeys: null };
}

describe('the pill and the rollup would contradict each other', () => {
  test('with no gap they say the same thing twice', () => {
    // Seasons 1-3 of 5 watched. The run from season 1 is 3, and the tally is also 3, so the pill
    // would read "Watched 3/5 seasons" directly above a line reading "3/5 seasons".
    const entries = [1, 2, 3].map((id) => season(id, 'WATCHED')).concat([season(4, 'UNWATCHED'), season(5, 'UNWATCHED')]);
    const status = deriveSeriesStatus('NONE', entries);
    expect(statusLabel(status)).toBe('Watched 3/5 seasons');
    expect(progressPhrase(entryProgress(entries))).toBe('3/5 seasons');
  });

  test('with a gap they say different things about the same show', () => {
    // Seasons 1 and 3 watched of 3, season 2 still outstanding. The consecutive run from season 1
    // is **1** — the gap breaks the streak, which is what makes the label mean "where am I up to".
    // The tally is **2**, which is what the meter draws. Both are correct and they are not the same
    // number, so printing them 20px apart is worse than printing either twice.
    const entries = [season(1, 'WATCHED'), season(2, 'UNWATCHED'), season(3, 'WATCHED')];
    const status = deriveSeriesStatus('NONE', entries);
    expect(statusLabel(status)).toBe('Watched 1/3 seasons');
    expect(progressPhrase(entryProgress(entries))).toBe('2/3 seasons');
  });

  test('the kind label carries no figures at all, which is why the pill can take it', () => {
    expect(statusKindLabel('WATCHED_PARTIAL')).not.toMatch(/\d/);
  });
});

describe('the hero draws the rollup in white', () => {
  const detail = read('app/series/[id].tsx');
  const heroStart = detail.indexOf('figures={');
  const hero = detail.slice(heroStart, detail.indexOf('topRight={', heroStart));

  test('the hero figures exist and use no themed colour', () => {
    expect(heroStart).toBeGreaterThan(-1);
    expect(hero).toContain('color="#fff"');
    expect(hero).toContain('trackColor="rgba(255,255,255,0.28)"');
    // Not statusDotColor: blueAccent is the Watched X/Y hue, which is the status the meter draws
    // for most of the time it draws at all, and it is a blue fill on a blue gradient.
    expect(hero).not.toContain('statusDotColor');
  });

  test('the figures are in the hero only, not in the hero and the body column both', () => {
    // One figure, one place. The body column keeps the label and the Mark all button; the counter
    // and the meter it used to carry are the hero's now.
    const wideBody = detail.slice(detail.indexOf('<View style={styles.webEntriesColumn}>'), detail.indexOf('<View style={styles.webStatusColumn}>'));
    expect(wideBody).toContain('Seasons &amp; movies');
    expect(wideBody).not.toContain('ProgressMeter');
    expect(wideBody).not.toContain('progressText');
  });

  test('the phone register keeps both where they were', () => {
    // Its hero has no room for them, and its rollup sits ~300px lower beside the list it labels,
    // where nothing reads the pill and the counter as one sentence. The pill there still carries
    // the figures.
    const phone = detail.slice(detail.indexOf('<View style={styles.bannerContent}>'));
    expect(phone).toContain('statusLabel(series.status)');
    expect(phone).toContain('<ProgressMeter');
  });
});
