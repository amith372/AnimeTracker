// Every icon-only control says what it is — in words on the screen where it can, and to a screen
// reader everywhere.
//
// What it guards (plan 22f):
//   - The Series Detail hero on a phone was three white glyphs on a gradient, one of which deletes
//     the show, with nothing naming them. The hover caption that names them on web is a no-op on
//     touch, because `useHover` is.
//   - The review's own one-line proposal — render that same caption when `Platform.OS !== 'web'` —
//     was unsound: the captions are `position: absolute, right: 0` inside a 40px wrapper and were
//     written on the premise that only one is visible at a time, so three at once overlap. The
//     standing touch label is a separate, in-flow string for that reason, and this file fails if a
//     future session "simplifies" it back onto the absolute one.
//   - Three controls had no `accessibilityLabel` at all: both Library ⋯ menus and Preview's back
//     arrow, which additionally called a bare `router.back()` where its own web register already
//     used `useBackDestination` — so a cold load dead-ended on it.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

describe("the Series Detail hero names its buttons on touch", () => {
  const detail = read('app/series/[id].tsx');

  it('renders a standing label off web, beside the hover caption rather than instead of it', () => {
    expect(detail).toContain("Platform.OS !== 'web'");
    expect(detail).toContain('styles.heroActionLabel');
    // The sentence-length caption stays hover-only: it is what web can afford and touch cannot.
    expect(detail).toMatch(/\{hovered && \(\s*<Text variant="labelSmall" style=\{styles\.heroActionCaption\}/);
  });

  // In flow, not absolute. This is the whole correction to the proposal: three absolutely
  // positioned labels anchored to the same edge land on top of each other.
  it('keeps the standing label out of absolute positioning', () => {
    const style = detail.slice(detail.indexOf('heroActionLabel: {'), detail.indexOf('heroActionLabel: {') + 200);
    expect(style).not.toContain('position:');
    expect(detail.slice(detail.indexOf('heroActionCaption: {'))).toContain("position: 'absolute'");
  });

  // All three buttons, in both registers — six call sites, because the file draws the trio twice.
  it('gives every hero button a short label', () => {
    expect((detail.match(/shortLabel=/g) ?? []).length).toBe(6);
    expect(detail).toContain('shortLabel="Remove"');
    expect(detail).toContain('shortLabel={back.shortLabel}');
    expect(detail).toContain("shortLabel={series.liked ? 'Liked' : 'Like'}");
  });
});

describe('the controls that had no label at all', () => {
  it('labels both of the Library’s ⋯ menus', () => {
    const library = read('app/(tabs)/index.tsx');
    const menus = library.match(/icon="dots-vertical"/g) ?? [];
    expect(menus.length).toBe(2);
    expect((library.match(/accessibilityLabel="More options"/g) ?? []).length).toBe(2);
  });

  it('gives Preview’s back arrow a destination instead of a bare pop', () => {
    const preview = read('app/series/preview.tsx');
    expect(preview).toContain('accessibilityLabel={back.label}');
    expect(preview).toContain('onPress={back.onPress}');
    // A cold load has nothing to pop, which is the dead end backDestination.ts exists to remove.
    expect(preview).not.toContain('onPress={() => router.back()}');
  });
});
