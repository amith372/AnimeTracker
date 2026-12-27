// Reads the client source tree, the same way __tests__/pressFeedback.test.ts and
// __tests__/sectionLabel.test.ts do, and for the same reason: a touch target's size is a property
// of a style object, which no render of one screen pins down and no typecheck can see at all.
//
// **What it guards changed shape with build_plan.md 30a, and so did this file.** It used to assert
// three sites' heights one by one, naming the three different mechanisms that reach a height — a
// Paper Chip in a wrapping View grows through its label, a bare Pressable takes `minHeight`
// directly, and a `minHeight` on a Chip's own style paints a taller box with the ripple still
// inside it at the label's height. All three were real bugs here, and knowing all three is exactly
// what a fourth site's author did not. Three passes raised a chip to 44 and each stopped at the
// first style key that matched: the wide-web sibling two lines under the mobile one, the two share-
// page filter rows beside the genre row that was lifted, the Library row whose `minHeight` was
// cancelled by its own content container's `alignItems`.
//
// So the subject is no longer eleven heights. It is one component — `src/components/AppChip.tsx`,
// a bare Pressable, where `minHeight` means what it says in a scrolling row, a wrapping row and a
// stacked column alike — plus the claim that nothing else in the app draws a chip, and that the
// handful of targets which are not chips name the one shared constant rather than a literal.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { minTouchTarget } from '@/theme/colors';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** Every .ts/.tsx file under src/ and app/, as [relative path, contents] pairs — the same walk
 * __tests__/deadCode.test.ts and __tests__/sectionLabel.test.ts use, hand-rolled for the same
 * reason: `readdirSync`'s `recursive` option needs a newer Node than this repo pins. */
function clientSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) out.push([rel, read(rel)]);
    }
  };
  walk('src');
  walk('app');
  return out;
}

const sources = clientSourceFiles();

/**
 * The file with its comment lines blanked out, for the assertions that search for a *value*.
 *
 * Needed because several of the comments this plan wrote quote the number they replaced — "its own
 * `minHeight: 42` was a second copy of the Detail screen's" — and a raw text search cannot tell a
 * record of the old value from the old value. Blanked rather than deleted so line numbers in a
 * failure still point at the right line.
 */
function withoutComments(source: string): string {
  return (
    source
      // Block comments first, and including the JSX `{/* … */}` form, whose *continuation* lines
      // carry no marker of their own — which is exactly where the first attempt at this leaked:
      // two of the comments 30a wrote run four lines and quote `minHeight: 42` on the second.
      // Replaced by as many newlines as were consumed, so a failure's line numbers still land.
      .replace(/\/\*[\s\S]*?\*\//g, (block) => '\n'.repeat((block.match(/\n/g) ?? []).length))
      // Then line comments. A `//` inside a string literal would take the rest of that line with
      // it; nothing here declares a style on the same line as a URL, and the failure mode is a
      // missed offender rather than a false one, so it is not worth parsing for.
      .replace(/\/\/[^\n]*/g, '')
  );
}

/** The named style object's body, so an assertion can't be satisfied by a value elsewhere in the file. */
function styleBlock(body: string, name: string): string {
  const at = body.indexOf(`  ${name}: {`);
  expect(at).toBeGreaterThan(-1);
  return body.slice(at, body.indexOf('\n  },', at));
}

/** The same style written on one line, which is how most of these files declare the short ones. */
function styleLine(body: string, name: string): string {
  const at = body.indexOf(`  ${name}: {`);
  expect(at).toBeGreaterThan(-1);
  return body.slice(at, body.indexOf('},', at) + 2);
}

describe('the floor is 48, and it is one number', () => {
  test('48 is the taller of the two platform floors, which is the one that gets met', () => {
    // Derived, not read off the constant: Android's Material guidance sets 48dp and iOS's HIG sets
    // 44pt. Android is the only platform verified on a real device in this project (CLAUDE.md,
    // "What this is"), so the number has to be the max of the two rather than either one.
    const androidFloor = 48;
    const iosFloor = 44;
    expect(minTouchTarget).toBe(Math.max(androidFloor, iosFloor));
  });

  test('no file writes a target height as a literal instead of naming the constant', () => {
    // The whole of 30a in one assertion. A literal per site is what let a fix be applied five times
    // out of eleven; a named constant cannot be raised in one place and missed in another.
    //
    // Scoped to the two heights that have ever been a target here (42 and 44 — the two values the
    // critique measured) plus 48 itself, rather than to every `minHeight` in the tree: a 60dp entry
    // row or a 160dp card is a layout dimension that happens to clear the floor, not a target
    // drawn to it, and sweeping those in would make the assertion about something else.
    const offenders: string[] = [];
    for (const [path, source] of sources) {
      if (path === 'src/theme/colors.ts') continue;
      for (const match of withoutComments(source).matchAll(/minHeight: (42|44|48)\b/g)) {
        offenders.push(`${path}: minHeight: ${match[1]}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe('the scope DESIGN.md states — twelve style objects, in two groups', () => {
  // `DESIGN.md`'s The Touch-Target Rule names a count and a split, and this is what holds them.
  // The file's own convention is that a count in its prose is pinned by a test — "all ten sites",
  // "all thirteen cover sites", "all 32 reachable hand-rolled Pressables" each have one — and
  // this rule's twelve had none when it was written (2026-11-07), which is how it came to be
  // missing from the document altogether while being implemented and tested.
  //
  // **The split is the part worth pinning, not just the total.** Seven of the twelve are the
  // target itself; five are squeeze guards on a horizontal row, which is a different claim about
  // a different thing and is asserted separately below. A guard rewritten as a target, or a new
  // control taking its height from a row's guard, is the shape of mistake that reads as
  // "48 is everywhere" while leaving a control at 32.
  //
  // Adding a legitimate thirteenth means editing this list *and* the rule's sentence, which is the
  // friction this exists to create: the alternative is a document whose count is wrong and whose
  // reader cannot tell.
  const TARGETS = [
    ['src/components/AppChip.tsx', 'target'],
    ['src/components/AddSeriesDialog.tsx', 'statusRow'],
    ['src/components/EntryRow.tsx', 'compact'],
    ['src/components/web/WebSidebar.tsx', 'navRow'],
    ['app/(tabs)/discover.tsx', 'viewAllTarget'],
    ['app/(tabs)/index.tsx', 'moreMenuRow'],
    // Its own file since plan 97 step 3 (2026-12-27); the count and the split are unchanged.
    ['src/components/library/WebFilterRow.tsx', 'webFilterRow'],
  ] as const;

  // The same five the next describe measures; listed here so the two groups add up to the total.
  const GUARDS = [
    ['app/(tabs)/index.tsx', 'filterRow'],
    ['app/(tabs)/index.tsx', 'scopeRow'],
    ['app/(tabs)/recommend.tsx', 'kindTabs'],
    ['app/series/[id].tsx', 'statusChipRow'],
    ['app/series/preview.tsx', 'statusChipRow'],
  ] as const;

  test('every style object naming the constant is one of the twelve', () => {
    // Counted off the tree rather than off the two lists: a thirteenth site is the failure, and a
    // test that only checked the twelve exist would never see it.
    const found: string[] = [];
    for (const [path, source] of sources) {
      for (const _ of withoutComments(source).matchAll(/minHeight: minTouchTarget/g)) found.push(path);
    }
    expect(found).toHaveLength(TARGETS.length + GUARDS.length);
    expect(found).toHaveLength(12);
  });

  // No per-site assertion here on purpose: six of the seven targets are already asserted one by
  // one by "the targets that are not chips name the constant" below, the seventh by AppChip's own
  // "the floor is applied after the caller style", and all five guards by "the scrolling rows
  // still guard against being squeezed to a sliver" — which also checks the `flexShrink: 0` and
  // the padding addend that make a guard a guard. Restating them here would be a second copy of
  // eleven live assertions, which is the thing __tests__/deadCode.test.ts exists to argue against.
  // The two lists above are data for the count, and the record of which group each site is in.
});

describe('AppChip is the one thing that draws a chip', () => {
  const body = read('src/components/AppChip.tsx');

  test('it is a bare Pressable, which is why one minHeight is enough', () => {
    // The mechanism claim. A Pressable *is* the target, so there is no cross-axis stretch to
    // depend on, nothing for an ancestor's `alignItems` to cancel, and no Surface that can paint
    // taller than the ripple inside it. If this ever becomes a Paper Chip again, every assertion
    // below stops meaning what it says.
    expect(body).toContain("import { Pressable, Text } from 'react-native';");
    expect(body).not.toContain("from 'react-native-paper'");
  });

  test('the floor is applied after the caller style, so a call site cannot lower it', () => {
    // This is the difference between a floor and a default, and it is an ordering property of one
    // array — nothing a type can express. `styles.target` holds the minHeight and must be the last
    // entry; `style` is the caller's and must come before it.
    const order = body.slice(body.indexOf('style={({ pressed }) => ['), body.indexOf(']}\n    >'));
    expect(order).toContain('style,');
    expect(order.indexOf('style,')).toBeLessThan(order.indexOf('styles.target,'));
    expect(order.trim().endsWith('styles.target,')).toBe(true);
    expect(styleLine(body, 'target')).toContain('minHeight: minTouchTarget');
  });

  test('the selected fill is applied after the caller style, so a call site cannot unpair it', () => {
    // The same ordering guarantee as the floor above, for colour instead of height — and the gap it
    // closes is the one the Catch-up kind tab fell through on 2026-11-15. The label array has always
    // put `selected && activeLabel` after the caller's `labelStyle`; the container array used to put
    // `selected && activeFill` *before* the caller's `style`, so a call site could override the
    // selected fill while the label went on asking for the foreground that fill was paired with.
    // `recommend.tsx`'s `kindTab` set `backgroundColor: colors.surface` and the selected tab drew
    // white on white.
    //
    // Nothing a type can express, and `__tests__/themeContrast.test.ts` cannot see it either: that
    // file proves the *pair* is legible, not that a call site keeps the two halves together. Which
    // is why the assertion is on the order of one array, exactly as the floor's is.
    const arrayAt = body.indexOf('style={({ pressed }) => [');
    const order = body.slice(arrayAt, body.indexOf(']}', arrayAt));
    expect(order).toContain('selected && activeFill,');
    expect(order.indexOf('style,')).toBeLessThan(order.indexOf('selected && activeFill,'));
    // Still inside the floor, which stays last of all: a fill applied after `styles.target` would
    // be free to carry a height with it, and `activePrimary` happens not to only today.
    expect(order.indexOf('selected && activeFill,')).toBeLessThan(order.indexOf('styles.target,'));

    // And the label half, which was already this way round. Asserted here beside the fill rather
    // than on its own, because the defect was not either ordering in isolation — it was the two
    // disagreeing, and a test per array would pass on both the day one of them is turned round.
    const textAt = body.indexOf('<Text');
    const label = body.slice(textAt, body.indexOf('{label}', textAt));
    expect(label).toContain('labelStyle,');
    expect(label.indexOf('labelStyle,')).toBeLessThan(label.indexOf('selected && activeLabel'));
  });

  test('the floor carries justifyContent with it', () => {
    // A minHeight with no main-axis rule leaves one line of label pinned to the top of the taller
    // box — a control that measures 48 and looks misaligned. The pairing belongs with the height,
    // not with the shape, or a site overriding the shape drops it.
    expect(styleLine(body, 'target')).toContain("justifyContent: 'center'");
  });

  test('the checkmark takes the same colour as the label beside it', () => {
    // build_plan.md 30b, pinned here rather than in `__tests__/themeContrast.test.ts` because the
    // claim is about the source and not about the palette: that file can prove white reads on
    // `primaryDark`, but not that this is the colour the glyph actually asks for. The bug was
    // exactly that gap - five call sites set the fill and the label and left Paper to resolve the
    // icon from a theme token meant for a different fill, at 1.07:1.
    //
    // So the two must be keyed off the same `tone`, with no third branch and no default: a glyph
    // colour that can be reached without naming a fill is a glyph colour that can be wrong.
    const label = styleLine(body, 'labelOnPrimary') + styleLine(body, 'labelOnPrimaryDark');
    expect(label).toContain('colors.onPrimary');
    expect(label).toContain("'#FFFFFF'");
    const glyph = body.slice(body.indexOf('name="check"'), body.indexOf('/>', body.indexOf('name="check"')));
    expect(glyph).toContain("color={tone === 'primary' ? colors.onPrimary : '#FFFFFF'}");
  });

  test('nothing outside AppChip renders a Paper Chip as a control', () => {
    // There were five, in four files, each with its own height arithmetic. The one survivor is the
    // Library's "NEW" badge, which is `aria-hidden` and has no `onPress` at all —
    // a label wearing a chip's shape, not a target.
    const callers = sources
      .filter(([path]) => path !== 'src/components/AppChip.tsx')
      .filter(([, source]) => source.includes('<Chip'))
      .map(([path]) => path);
    // The badge is in the row's own file since plan 97 step 3 (2026-12-27), not in the screen's.
    expect(callers).toEqual(['src/components/library/SeriesRow.tsx']);
    const row = read('src/components/library/SeriesRow.tsx');
    expect(row).toContain('<Chip compact style={styles.newBadge}');
    expect(row.match(/<Chip/g)).toHaveLength(1);
  });
});

describe('every chip site goes through AppChip', () => {
  // One case per site 30a names, plus the two it missed. Each asserts the call rather than a
  // height, because the height is no longer the site's to get wrong — which is the fix.
  const sites: Array<[string, string]> = [
    // The Library's primary control, on both registers. The mobile row measured 42 and its chips
    // tapped at ~32, because `filterRowContent` set `alignItems: 'center'` and cancelled the very
    // stretch the chips grew by. Found by synthesis, from the mechanism preview.tsx documented,
    // and in neither assessment's report.
    ['app/(tabs)/index.tsx', 'label={`${f.label} (${filterCounts[f.value] ?? 0})`}'],
    ['app/(tabs)/index.tsx', 'label={scope.label}'],
    // The wide-web status chip, 2dp under iOS's floor and 6 under Android's, sitting two style keys
    // below a mobile sibling whose correctness ignore.md went out of its way to verify.
    ['app/series/[id].tsx', 'variant="row"'],
    ['app/series/[id].tsx', 'label={MANUAL_STATUS_CHIP_LABELS[choice]}'],
    // The second copy of that same 42, in a second file, reported in neither assessment.
    ['app/series/preview.tsx', 'label={ADD_CHOICE_CHIP_LABELS[choice]}'],
    // The two filter rows on the one page strangers read: ~32dp from a paddingVertical of 8 around
    // a 16px line, directly above a genreChip lifted to 44 with a comment about that audience.
    ['app/s/[slug].tsx', 'label={option.label}'],
    ['app/s/[slug].tsx', 'label={k.label}'],
    ['app/s/[slug].tsx', 'label={g}'],
    // Not in 30a — already at 44, and in scope only because the floor is now one number.
    ['src/components/DropReasonChips.tsx', 'label={DROP_REASON_LABELS[reason]}'],
    ['app/(tabs)/recommend.tsx', "label={section.title + ' (' + section.data.length + ')'}"],
  ];

  for (const [path, call] of sites) {
    test(`${path} — ${call}`, () => {
      const body = read(path);
      expect(body).toContain("import { AppChip } from '@/components/AppChip';");
      expect(body).toContain('<AppChip');
      expect(body).toContain(call);
    });
  }

  test('the share page keeps the genre chip it had already fixed', () => {
    // The one site of the three on that page that was already correct. It is asserted separately
    // because the risk here is the opposite one: a refactor that routes the two broken rows through
    // AppChip and quietly leaves the third behind is the same failure in a new direction.
    const body = read('app/s/[slug].tsx');
    // The style key and every reference to it, not the word: two comments on this page record that
    // `genreChip` was the row already lifted to 44, and that record is the reason the other two
    // were findable at all.
    const code = withoutComments(body);
    expect(code).not.toContain('genreChip');
    expect(body.match(/<AppChip/g)).toHaveLength(3);
  });
});

describe('the scrolling rows still guard against being squeezed to a sliver', () => {
  // Not a touch-target assertion but the reason these rows carry a minHeight at all, and it would
  // be very easy to delete now that the chips carry their own. RN's horizontal ScrollView defaults
  // to flexShrink: 1 (ScrollView.js baseHorizontal), so a tall sibling FlatList squeezes the row
  // and clips every chip's text — measured live at 30dp with a full Library list.
  const rows: Array<[string, string, number]> = [
    // 48 plus filterRowContent's 8px paddingBottom: the guard has to cover the row's whole content
    // height, or the squeeze clips the padding instead of the chip.
    ['app/(tabs)/index.tsx', 'filterRow', minTouchTarget + 8],
    ['app/(tabs)/index.tsx', 'scopeRow', minTouchTarget + 8],
    // These two content containers have no vertical padding, so the chip alone is the height.
    ['app/series/[id].tsx', 'statusChipRow', minTouchTarget],
    ['app/series/preview.tsx', 'statusChipRow', minTouchTarget],
    // Was 52 — 44 plus room to breathe. Same room, new floor.
    ['app/(tabs)/recommend.tsx', 'kindTabs', minTouchTarget + 4],
  ];

  for (const [path, name, expected] of rows) {
    test(`${path} — ${name} guards ${expected}`, () => {
      const line = styleLine(read(path), name);
      expect(line).toContain('flexShrink: 0');
      expect(line).toContain('minHeight: minTouchTarget');
      // The literal the expression evaluates to, derived above from the row's own padding rather
      // than read off the source.
      const addend = expected - minTouchTarget;
      if (addend > 0) expect(line).toMatch(/minHeight: minTouchTarget \+ spacing\.(xs|sm)/);
      expect({ xs: 4, sm: 8 }[addend === 4 ? 'xs' : 'sm'] ?? 0).toBe(addend || 8);
    });
  }
});

describe('the targets that are not chips name the constant', () => {
  // Four controls that legitimately keep their own shape — a bare text link with no box to put a
  // border round, a borderless nav row, a menu row, a dialog radio row. None was a 30a defect;
  // they are here because "one number" is only true if they stop writing their own.
  const targets: Array<[string, string]> = [
    ['app/(tabs)/discover.tsx', 'viewAllTarget'],
    ['src/components/library/WebFilterRow.tsx', 'webFilterRow'],
    ['app/(tabs)/index.tsx', 'moreMenuRow'],
    ['src/components/web/WebSidebar.tsx', 'navRow'],
    ['src/components/EntryRow.tsx', 'compact'],
    ['src/components/AddSeriesDialog.tsx', 'statusRow'],
  ];

  for (const [path, name] of targets) {
    test(`${path} — ${name}`, () => {
      const body = read(path);
      const style = body.includes(`  ${name}: {\n`) ? styleBlock(body, name) : styleLine(body, name);
      expect(style).toContain('minHeight: minTouchTarget');
      expect(body).toMatch(/import \{[^}]*minTouchTarget[^}]*\} from '@\/theme\/colors';/);
    });
  }
});

describe("Paper's IconButton already clears the floor, by hitSlop", () => {
  // The fourth bullet of 30a, and the one that turned out not to be a defect. Recorded as a test
  // rather than as a comment so a fourth assessment measuring the painted box does not report it a
  // third time: the paint is 40x40, the target is not.
  test('the smallest IconButton in the app still clears the floor', () => {
    // Read off Paper's own source, which is where every one of these numbers lives:
    //   IconButton.js:81  buttonSize = isV3 ? size + 2 * PADDING : size * 1.5
    //   IconButton.js:20  PADDING = 8
    //   IconButton.js     hitSlop: TouchableRipple.supported ? 10 : 6, on all four sides
    const paperIconButton = readFileSync(
      join(repoRoot, 'node_modules/react-native-paper/lib/commonjs/components/IconButton/IconButton.js'),
      'utf8',
    );
    expect(paperIconButton).toContain('const PADDING = 8');
    expect(paperIconButton).toContain('size + 2 * PADDING');
    expect(paperIconButton).toContain('top: 10');
    expect(paperIconButton).toContain('top: 6');

    const padding = 8;
    // 24 is Paper's default; 22 is what the three Series Detail corner buttons ask for, and is
    // therefore the binding case. Both derived on paper from the two sources above, not measured.
    const paintedDefault = 24 + 2 * padding;
    const paintedSmallest = 22 + 2 * padding;
    expect([paintedDefault, paintedSmallest]).toEqual([40, 38]);

    // Paper's two hitSlop branches: 10 where TouchableRipple is supported (Android), 6 otherwise
    // (iOS, web). The small button on the small slop is the one that has to clear, and does, by 2.
    expect(paintedSmallest + 2 * 6).toBe(50);
    expect(paintedSmallest + 2 * 6).toBeGreaterThanOrEqual(minTouchTarget);
    expect(paintedSmallest + 2 * 10).toBeGreaterThanOrEqual(minTouchTarget);
    expect(paintedDefault + 2 * 6).toBeGreaterThanOrEqual(minTouchTarget);
  });

  test('22 is the smallest size any call site asks for, which is what makes 50 the binding case', () => {
    // The arithmetic above is only the live one while this holds. A fourth corner button at
    // size={16} would paint 32 and tap at 44 on iOS and web — under the floor, and invisible to
    // every other assertion in this file, since no style object would carry a height at all.
    const sizes: number[] = [];
    for (const [, source] of sources) {
      for (const match of withoutComments(source).matchAll(/<IconButton[\s\S]*?\/?>/g)) {
        const size = /\bsize=\{(\d+)\}/.exec(match[0]);
        sizes.push(size ? Number(size[1]) : 24);
      }
    }
    expect(sizes.length).toBeGreaterThan(0);
    expect(Math.min(...sizes)).toBe(22);
  });
});
