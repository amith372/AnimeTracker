// Two claims, one about the hues themselves and one about where they are drawn.
//
// The hue claim is a plain unit test of `statusDotColor` over the Add pickers' five choices, with
// the expected colours derived from `src/theme/colors.ts`'s palette by hand (DESIGN.md's One
// Status, One Color rule): if two statuses ever share a hue, a dot stops distinguishing anything
// and every surface that draws one quietly loses its meaning.
//
// The placement claim reads the source, the way __tests__/sectionLabel.test.ts does: "the same
// control encodes its status the same way in both layouts" is a property of two files at once, and
// the drift it guards against is exactly how this finding arose — the wide Library's filter column
// carried colour, the phone's chip row carried words alone, 900px apart. The exclusion is as
// load-bearing as the inclusion: the Detail screen's chip row must stay dotless, because its fifth
// choice ("From watch marks") is not a status and has no hue, and four dots beside a blank fifth
// chip reads worse than none (DESIGN.md § "The Status Dot", which names this test).
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { ADD_STATUS_CHOICES } from '@/domain/statusLabel';
import { statusDotColor } from '@/theme/statusColors';
import { colors } from '@/theme/colors';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

describe('one status, one hue', () => {
  test('each Add choice has the palette colour the design doc gives its status', () => {
    // Derived from src/theme/statusColors.ts's mapping read against the palette, not from what the
    // function returned: these five are the statuses a user meets first, in the Add dialog.
    expect(statusDotColor('PLAN')).toBe(colors.violet);
    expect(statusDotColor('CURRENTLY_WATCHING')).toBe(colors.amber);
    expect(statusDotColor('WATCHED')).toBe(colors.green);
    expect(statusDotColor('DROPPED')).toBe(colors.red);
    expect(statusDotColor('WATCHED_FORGOT')).toBe(colors.slate);
  });

  test('no two Add choices share a dot', () => {
    const hues = ADD_STATUS_CHOICES.map((choice) => statusDotColor(choice));
    expect(ADD_STATUS_CHOICES).toHaveLength(5);
    expect(new Set(hues).size).toBe(hues.length);
  });
});

describe('where a status dot is drawn', () => {
  test('the Add dialog teaches the statuses with their colour, and asks its question', () => {
    const dialog = read('src/components/AddSeriesDialog.tsx');
    expect(dialog).toContain('statusDotColor(choice)');
    // The group label the list never had, in the words the wide Preview screen already uses.
    expect(dialog).toContain('<SectionLabel style={styles.addAsLabel}>Add as</SectionLabel>');
    // And no show's title rendered as a quoted string — the one place in the app that did.
    expect(dialog).not.toContain('Add "${series?.title}"');
    expect(dialog).not.toContain('How far into "${title}"');
  });

  test('the Library filter control carries its dot in both layouts', () => {
    // Two files since plan 97 step 3 (2026-12-27): the screen still draws the phone chip row, and
    // the wide column's row moved to `src/components/library/WebFilterRow.tsx` with its own styles.
    // The claim is about the control, not about the file, so both are read and the pair asserted
    // across them — one control in two layouts is the thing, wherever the two halves now live.
    const library = read('app/(tabs)/index.tsx') + read('src/components/library/WebFilterRow.tsx');
    // The wide column's row, and the phone chip row's function icon source — one control, one
    // encoding, against DESIGN.md:104's "one system wearing two layouts".
    expect(library).toContain('<View style={[styles.webFilterDot');
    expect(library).toContain('styles.filterChipDot');
    // Both read the same hue from the same function, and both give `All` the unchecked grey rather
    // than inventing a sixth colour for "everything".
    expect(library.match(/colors\.checkboxUnchecked\n? *: statusDotColor|checkboxUnchecked/g)?.length ?? 0)
      .toBeGreaterThanOrEqual(2);
  });

  test('the Series Detail chip row stays dotless', () => {
    const detail = read('app/series/[id].tsx');
    // The screen draws one dot — the status pill's, for the status the series *is* in (`:534`).
    // What must not appear is a dot inside the chip row, where the choices are offered: that row's
    // fifth chip is "From watch marks", which has no hue.
    const rowStart = detail.indexOf('ref={statusChipScrollRef}');
    const chipRow = detail.slice(rowStart, detail.indexOf('</ScrollView>', rowStart));
    expect(rowStart).toBeGreaterThan(-1);
    // `<AppChip` since build_plan.md 30a — the row's chips are the app's own Pressable chip rather
    // than Paper's. The claim below is unaffected: what matters is that no hue is read in this row.
    expect(chipRow).toContain('<AppChip');
    expect(chipRow).not.toContain('statusDotColor');
  });
});
