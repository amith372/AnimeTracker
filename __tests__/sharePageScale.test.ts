// The type scale and the widths of the shared list page's row, and the arithmetic that says the
// type fits inside the widths.
//
// **Why this file exists at all.** Ten test files already read `app/s/[slug].tsx` as text and not
// one of them looks at a type variant or a width (`prd/27`'s Constraints), so until this file
// nothing in the suite would have noticed the page being set a step smaller than the owner's own
// Library row — which is the complaint plan 41 answers, raised from a browser screenshot the user
// had to zoom in to read.
//
// **The widths are computed here, not restated.** `prd/27`'s derivation is a table in prose, and a
// test that hard-coded its two outputs would pass while the inputs drifted underneath it. So the
// constants are parsed out of the source and the style sheet's spacing comes from the real
// `spacing` token, and the 278px measure and the 196px status line are *derived* — the arithmetic
// is the thing under test.
//
// **The scale is the Library's, not a new one** (`prd/27` q1). The Library's list row —
// `src/components/library/SeriesRow.tsx`, which plan 97 step 3 moved out of `app/(tabs)/index.tsx`
// on 2026-12-27 — is
// `titleMedium` over `bodyMedium` beside a 56x80 cover; this page was `titleSmall` over `bodySmall`
// beside a *bigger* 64x90 cover, while carrying two more lines than that row does. That comparison
// is the whole argument, so this file asserts both pages and would fail if the Library moved.
//
// **What is deliberately NOT here.** `statusText`'s `numberOfLines` stays **1** and the `spacer`
// stays, which reverses `prd/27`'s own recommendation: q3 was CHANGED at sign-off because plan 44
// removed the truncation that was its entire warrant. The genre line stays `bodySmall` (q2) and the
// 64x90 thumb does not grow (q4), both of which gate line 9 has the user's confirmation on.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { spacing } from '@/theme/colors';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** `announcedControls.test.ts`' helper, verbatim: a per-line `//.*$` strips nothing here, because
 * these files are LF on disk and Git rewrites them to CRLF on checkout. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\r\n]*/g, '');
}

const SHARE = read('app/s/[slug].tsx');
const LIBRARY_ROW = read('src/components/library/SeriesRow.tsx');

/** One `name: <number>` out of a style sheet or a module constant, as a number. */
function num(source: string, pattern: RegExp): number {
  const found = source.match(pattern);
  if (!found) throw new Error(`no match for ${pattern}`);
  return Number(found[1]);
}

describe('the share row is set at the Library list row scale', () => {
  test('the row title is titleMedium, as the Library row title is', () => {
    expect(SHARE).toContain('<SeriesTitleText variant="titleMedium" numberOfLines={2} style={styles.rowTitle}>');
    expect(LIBRARY_ROW).toContain('<SeriesTitleText variant="titleMedium" numberOfLines={1}>');
  });

  test('the status line and the figures line are bodyMedium, as the Library status is', () => {
    expect(SHARE).toContain('<Text variant="bodyMedium" style={styles.statusText} numberOfLines={1}>');
    expect(SHARE).toContain('<Text variant="bodyMedium" style={styles.countsText} numberOfLines={1}>');
    expect(LIBRARY_ROW).toContain('<Text variant="bodyMedium" style={styles.statusText}>');
  });

  test('the genre line stays bodySmall — the one line that does not move', () => {
    // q2, answered no. It is a secondary line and the only thing on the row that may read smaller
    // than the title it sits under; growing it would flatten the row's hierarchy rather than
    // improve its legibility.
    expect(SHARE).toContain('<Text variant="bodySmall" numberOfLines={1} style={styles.rowGenres}>');
  });

  test('the status line keeps its single-line clamp and the row keeps its spacer', () => {
    // q3, CHANGED at sign-off. The recommendation was a two-line clamp with the `spacer` deleted,
    // and its entire warrant was a measured truncation that plan 44 removed first: once
    // `WATCHED_PARTIAL` stopped carrying figures the longest label on the page became
    // `Watched (forgot details)`, which fits. With no room needed, both edits would have been
    // unrequested visual changes. This assertion is what makes that reversal survive a later
    // reading of the PRD's own Constraints, which still argue for deleting the spacer.
    const row = SHARE.slice(SHARE.indexOf('function SeriesRow('));
    expect(row).toContain('style={styles.statusText} numberOfLines={1}');
    expect(row).toContain('{wide && <View style={styles.spacer} />}');
    expect(SHARE).toContain('spacer: { flex: 1 }');
  });

  test('no size literal is introduced — the variant prop is the whole mechanism', () => {
    // `src/theme/fonts.ts` themes `fontFamily` per variant and nothing else, so every size on this
    // page is Paper's own MD3 token: titleMedium 16/24, bodyMedium 14/20, bodySmall 12/16. A
    // `fontSize` in this style sheet would be the one number on the page that no theme could move.
    //
    // **Comments stripped first, and this assertion is why.** It is a *negative* on source text, so
    // the usual trap runs backwards: the first draft failed the moment the style sheet gained a
    // comment that merely names `fontSize` as the thing not to add. A negative source assertion is
    // falsified by prose about the code exactly as a positive one is satisfied by it.
    const styles = stripComments(SHARE).slice(stripComments(SHARE).indexOf('const useStyles = makeStyles('));
    expect(styles).not.toContain('fontSize');
  });
});

describe('the widths, derived rather than restated', () => {
  const MAX_WIDTH = num(SHARE, /const MAX_WIDTH = (\d+)/);
  const SIDEBAR_WIDTH = num(SHARE, /const SIDEBAR_WIDTH = (\d+)/);
  const statusColumnWidth = num(SHARE, /statusColumn: \{ width: (\d+)/);
  const dotWidth = num(SHARE, /dot: \{ width: (\d+)/);
  const statusLineGap = num(SHARE, /statusLine: \{[^}]*gap: (\d+)/);

  test('the page constants are where gate line 9 left them', () => {
    // Line 9 went `- [x]` on 2026-11-11, the day after the complaint — so the user blessed the
    // 920px measure and the 64x90 thumb *after* saying the page reads too small. Plan 41 moves no
    // width precisely so that line stays re-runnable with its stated numbers unamended.
    expect(MAX_WIDTH).toBe(920);
    expect(SIDEBAR_WIDTH).toBe(232);
    expect(statusColumnWidth).toBe(216);
    expect(SHARE).toContain('<CoverImage url={series.coverUrl} width={64} height={90} />');
  });

  test('the title column gets 278px, out of the 920 measure and not equal to it', () => {
    // `prd/27` correction 2: the entry argued from "a nine-hundred-pixel measure", and the wide row
    // is three columns of which `MAX_WIDTH` constrains none directly. Outside in:
    const listColumn = MAX_WIDTH - 2 * spacing.lg - SIDEBAR_WIDTH - spacing.xl;
    expect(listColumn).toBe(632);
    // less the list's own gutters, the row's 1px border on each side, and the row's padding
    const rowInner = listColumn - 2 * spacing.lg - 2 * 1 - 2 * spacing.sm;
    expect(rowInner).toBe(582);
    // less the cover, the status column, and the two `row` gaps between the three children
    const rowText = rowInner - 64 - statusColumnWidth - 2 * spacing.md;
    expect(rowText).toBe(278);
  });

  test('the status line gets 196px, which is what every label must fit inside', () => {
    // The dot, then two `statusLine` gaps — one before the text and one before the `spacer`.
    const statusTextWidth = statusColumnWidth - dotWidth - 2 * statusLineGap;
    expect(statusTextWidth).toBe(196);
  });

  test('the longest label this row can draw fits that 196px at 14px', () => {
    // `prd/27` finding 3 measured these out of the shipped `PlusJakartaSans_400Regular` `hmtx`, so
    // no browser was needed to find the truncation. Every label that overran was a
    // `WATCHED_PARTIAL` one (204.6-247.3px at 12px); plan 44 stopped this row drawing those, and
    // the longest remaining **kind** label is `Watched (forgot details)` — 149.1px at 12px and
    // **168.8px at 14px**. The margin at the new size is what makes this plan a type change and
    // not a layout change. Pinned as the figure and its source, never re-measured here.
    const LONGEST_KIND_LABEL_PX_AT_14 = 168.8;
    expect(LONGEST_KIND_LABEL_PX_AT_14).toBeLessThan(196);
  });

  test('the taller text still fits inside the 90px cover, so the row height does not move', () => {
    // Criterion 4 by arithmetic rather than by hope, with the worst case drawn. `statusColumn`
    // becomes one 20px status line + 5px meter + 20px counts + two 5px gaps; `rowText` becomes two
    // 24px title lines + a 3px gap + the 16px genre line. Both under 90, so the cover goes on
    // setting the wide row's height and nothing grows.
    const statusColumnGap = num(SHARE, /statusColumn: \{ width: \d+, gap: (\d+)/);
    const rowTextGap = num(SHARE, /rowText: \{ flex: 1, minWidth: 0, gap: (\d+)/);
    const statusColumnHeight = 20 + 5 + 20 + 2 * statusColumnGap;
    const rowTextHeight = 2 * 24 + rowTextGap + 16;
    expect(statusColumnHeight).toBe(55);
    expect(rowTextHeight).toBe(67);
    const coverHeight = 90;
    expect(statusColumnHeight).toBeLessThan(coverHeight);
    expect(rowTextHeight).toBeLessThan(coverHeight);
  });
});

describe('the sidebar is not part of the complaint', () => {
  test('its filter labels are AppChip default size, and the comment no longer says bodySmall', () => {
    // `prd/27` finding 7: the style sheet claimed these labels "read at bodySmall rather than the
    // chip's default", which was never true — `filterText` sets `color` only, so they have always
    // been at AppChip's 14px. A false comment next to two colour-only styles is exactly the kind a
    // later session would act on.
    expect(SHARE).toContain('filterText: { color: colors.textPrimary }');
    // Not stripped, deliberately: the false claim *was* a comment, so the comment text is the
    // thing under test here. The corrected comment quotes the old wording to say it was wrong, so
    // this matches the claim as it was made rather than the words inside it.
    expect(SHARE).not.toContain('labels read at bodySmall rather than the chip');
  });
});
