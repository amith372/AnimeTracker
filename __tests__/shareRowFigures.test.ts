// Why a shared row's status line names the *kind* for a part-way show while every other status
// keeps its full label, and why the figures under the meter are the row's only numbers.
//
// The warrant is arithmetic, so the arithmetic is what this file reads — derived on paper from the
// entries, never read off either function. `statusLabel` counts the **consecutive run from season
// 1** (`leadingResolvedRun`); the line under the meter counts the **plain tally** (`entryProgress`,
// which is literally what `sharedLibraryMapping` publishes as `progress`). The two agree whenever
// the owner watched in order and disagree the moment there is a gap, so a row drawing both printed
// the same thing twice on most shows and two different numbers for the same show on the rest —
// 15-23px apart, to a stranger with no way to know which number meant what (plan 44, prd/30 q1(a)).
//
// This is the same shape as __tests__/detailHeroFigures.test.ts, which pinned the same decision for
// the wide Series Detail hero (plan 28 step 9, prd/10 q2). Its sentence is the one this file
// inherits: *"printing them 20px apart is worse than printing either twice."*
//
// The second half reads the source. Two things it must be careful about, both learned at cost
// elsewhere in this directory:
//
//  - **Comments are stripped first.** Every claim below is stated at length in a comment directly
//    beside the code that implements it, so an unstripped source test passes on the prose alone
//    (`__tests__/monthlySyncFailureClassified.test.ts`'s `stripped` rule,
//    `__tests__/announcedControls.test.ts`).
//  - **`[^\r\n]*`, not `.*$`.** This repo has mixed line endings and `app/s/[slug].tsx` is CRLF on
//    disk, where a per-line `//.*$` strips nothing at all.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { entryProgress, type SeriesEntry } from '@/domain/series';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import { progressPhrase, statusKindLabel, statusLabel } from '@/domain/statusLabel';

const repoRoot = join(__dirname, '..');

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\r\n]*/g, '');
}

const read = (rel: string): string => stripComments(readFileSync(join(repoRoot, rel), 'utf8'));

function season(id: number, watchState: SeriesEntry['watchState']): SeriesEntry {
  return { id: String(id), malId: id, kind: 'TV_SEASON', orderIndex: id, title: `season ${id}`, episodeCount: 12, watchState, airingStatus: 'FINISHED', watchedArcKeys: null };
}

describe('the two lines the row used to draw', () => {
  test('watched in order, they say the same thing twice', () => {
    // Seasons 1-3 of 5 watched. The run from season 1 is 3 and the tally is also 3, so the row
    // read "Watched 3/5 seasons" directly above "3/5 seasons". Pure repetition.
    const entries = [season(1, 'WATCHED'), season(2, 'WATCHED'), season(3, 'WATCHED'), season(4, 'UNWATCHED'), season(5, 'UNWATCHED')];
    const status = deriveSeriesStatus('NONE', entries);
    expect(status.kind).toBe('WATCHED_PARTIAL');
    expect(statusLabel(status)).toBe('Watched 3/5 seasons');
    expect(progressPhrase(entryProgress(entries))).toBe('3/5 seasons');
  });

  test('with a gap, they say different things about the same show', () => {
    // Seasons 1 and 3 of 3 watched, season 2 still outstanding. The consecutive run from season 1
    // is **1** — the gap breaks the streak, which is what makes the label mean "where am I up to".
    // The tally is **2**, which is what the meter fills and the figures line prints. Both are
    // correct and they are not the same number. This is the case that makes the old row a
    // contradiction rather than a redundancy, and it is the whole reason for the change.
    const entries = [season(1, 'WATCHED'), season(2, 'UNWATCHED'), season(3, 'WATCHED')];
    const status = deriveSeriesStatus('NONE', entries);
    expect(statusLabel(status)).toBe('Watched 1/3 seasons');
    expect(progressPhrase(entryProgress(entries))).toBe('2/3 seasons');
    expect(statusLabel(status)).not.toContain('2/3');
  });

  test('the kind label carries no figures at all, which is why the status line can take it', () => {
    // The property the fix rests on: dropping to the kind cannot leave a stale number behind,
    // because there is no number in it to go stale.
    expect(statusKindLabel('WATCHED_PARTIAL')).toBe('Part-way through');
    expect(statusKindLabel('WATCHED_PARTIAL')).not.toMatch(/\d/);
  });

  test('every other status already carried no figures, so none of them loses any', () => {
    // Criterion 3, as arithmetic rather than as a reading of the row. For these five kinds
    // `statusLabel` *is* `statusKindLabel`, so the figures line is the only place their numbers
    // have ever appeared — which is why the fix had to key on the status and not delete the line.
    const others = ['PLAN', 'CURRENTLY_WATCHING', 'DROPPED', 'WATCHED', 'WATCHED_FORGOT'] as const;
    for (const kind of others) {
      expect(statusKindLabel(kind)).not.toMatch(/\d/);
    }
    // And the one DESIGN.md names explicitly: dropped at once, 0 of 4 seasons in. "Dropped" over
    // "0/4 seasons" is informative, not contradictory, so this row keeps both lines.
    const dropped = [1, 2, 3, 4].map((id) => season(id, 'UNWATCHED'));
    const status = deriveSeriesStatus('DROPPED', dropped);
    expect(statusLabel(status)).toBe('Dropped');
    expect(progressPhrase(entryProgress(dropped))).toBe('0/4 seasons');
  });
});

describe('what SeriesRow actually draws', () => {
  const page = read('app/s/[slug].tsx');
  const row = page.slice(page.indexOf('function SeriesRow('));

  test('the status line is the kind for a part-way show and the label for everything else', () => {
    expect(row).toContain(
      "status.kind === 'WATCHED_PARTIAL' ? statusKindLabel(status.kind) : statusLabel(status)",
    );
  });

  test('the figures line and its WATCHED_FORGOT suppression are unchanged', () => {
    // Not this plan's to touch, and its reason is the opposite of this one's: `WATCHED_FORGOT`
    // asserts the per-entry marks are *unknown*, so printing "0/2 seasons" would print an unknown
    // as a zero. Keyed on the status there too, so a stray resolved entry cannot defeat it.
    expect(row).toContain(
      "const counts = status.kind === 'WATCHED_FORGOT' ? '' : progressPhrase(halves);",
    );
  });

  test('the meter is still inside the figures branch, so no DESIGN.md bullet moves', () => {
    // Criterion 6 made mechanical. `DESIGN.md`'s "Progress — two forms" records that this page
    // draws the meter inside its counts branch, and that the structural accident is what keeps a
    // meter from ever appearing with no adjacent text. A later tidy-up that lifts the gate out
    // fails here rather than silently falsifying that bullet.
    const block = row.slice(row.indexOf('const statusBlock'), row.indexOf('return ('));
    const gate = block.indexOf('counts.length > 0');
    expect(gate).toBeGreaterThan(-1);
    expect(block.indexOf('<ProgressMeter')).toBeGreaterThan(gate);
    // The figures line sits inside the same branch as the meter, and the status line outside it:
    // a status whose label carries no figures still gets its line.
    expect(block.indexOf('{counts}')).toBeGreaterThan(gate);
    expect(block.indexOf('{label}')).toBeLessThan(gate);
  });

  test('the row draws the label once and the figures once', () => {
    // The defect was two renderings of the same quantity. Neither identifier may appear twice in
    // the drawn JSX, whichever register it is in — SeriesRow is deliberately one component for
    // both widths (prd/30 q2), so there is nothing here that may differ by window size.
    const jsx = row.slice(row.indexOf('const statusBlock'));
    expect(jsx.match(/\{label\}/g)).toHaveLength(1);
    expect(jsx.match(/\{counts\}/g)).toHaveLength(1);
    // And the figures reach the row through `counts` alone: no second call to either labeller
    // inside the JSX, which is the shape a "restore the real label" edit would take.
    expect(jsx).not.toContain('statusLabel(');
    expect(jsx).not.toContain('progressPhrase(');
  });

  test('nothing on this row can truncate at either type size', () => {
    // prd/27 finding 3 measured the wide register's status line at **196px** of usable width, out
    // of the shipped PlusJakartaSans_400Regular `hmtx` — and found every part-way label with both
    // halves over it, by up to 51px, with the ellipsis eating the *movies* half. Those labels are
    // exactly the ones this row stops drawing. The longest **kind** label is
    // `Watched (forgot details)` at **149.1px at 12px** and **168.8px at 14px**, so the whole set
    // this row can now draw fits at both sizes. Pinned as the figure and its source rather than
    // re-measured here: this assertion exists so a sixth, longer kind label cannot be added
    // without someone re-reading that measurement.
    const USABLE_WIDTH_PX = 196;
    const LONGEST_KIND_LABEL_PX_AT_14 = 168.8;
    expect(LONGEST_KIND_LABEL_PX_AT_14).toBeLessThan(USABLE_WIDTH_PX);
    const kinds = ['PLAN', 'CURRENTLY_WATCHING', 'DROPPED', 'WATCHED', 'WATCHED_FORGOT', 'WATCHED_PARTIAL'] as const;
    const longest = kinds.map(statusKindLabel).reduce((a, b) => (b.length > a.length ? b : a));
    expect(longest).toBe('Watched (forgot details)');
  });
});
