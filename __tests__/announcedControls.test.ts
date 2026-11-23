// Plan 68 / prd/54-the-twins-that-carry-no-label.md — two tap targets that announced no name, no
// role and no state, while their own twins carried all three.
//
// Source-text assertions, the way __tests__/statusDotSurfaces.test.ts and sectionLabel.test.ts make
// their placement claims: no test in this repo imports a component (__tests__/ imports @/domain 90
// times and @/components zero, and there is no react-native testing library), and "this control
// announces itself" is a property of a JSX element rather than of a function.
//
// **Why the repo now holds three conventions for assistive-tech state at once, which is a scoped
// decision and not drift:**
//
//   1. `aria-expanded` — three sites, all asserted below. The only form BOTH platforms read.
//      react-native-web's forwarded-prop allowlist (`modules/forwardedProps`) has `'aria-expanded'`
//      and no `accessibilityState` key at all, and `View`'s `pickProps` is a strict allowlist, so
//      `accessibilityState` is dropped before it reaches the DOM. React Native's own `View` merges
//      `aria-*` into `accessibilityState` with aria winning, so nothing is lost natively.
//   2. `accessibilityState={{ checked }}` / `{{ selected }}` — seven sites, untouched and OUT of
//      plan 68's scope. They announce no state on web, and two of them pair `role="checkbox"` with
//      no checked state, which is invalid ARIA rather than merely absent. Round thirty-eight's
//      candidate. **Deliberately not asserted here**: a test that pinned their count would fail on
//      the day someone fixed them.
//   3. `accessibilityHint` — five sites, also dropped on web by the same allowlist. That is why the
//      preview row below carries its action in the LABEL instead; see its own assertion.
//
// Every expected string here is derived from prd/54's sign-off (q1(b), q2(a), q3(a), q4) and from
// the two in-repo precedents it cites — `preview.tsx`'s own `SummaryBlurb` label and
// `reconcile.tsx`'s array-joined one — not read off what the edited files happen to contain.
//
// **Mutation-checked, five ways, each turned round separately and each failing on its own:** the
// `aria-expanded` swap reverted to `accessibilityState` (2 fail), the preview row's label deleted
// (1), its action moved into an `accessibilityHint` (1), the Detail label's wording changed (1), and
// the Detail role removed (2). A sixth attempt was a no-op and is the reason the line-ending note
// below exists — a multi-line pattern matched nothing against a CRLF file, the test stayed green, and
// for a minute that looked like a hole in the test rather than a mistake in the mutation.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');

/** Comments stripped before any assertion is made, positive or negative.
 *
 * Found the hard way while writing this file: every one of the three negative assertions below
 * failed on its first run, and all three failed against a COMMENT rather than against code — the
 * comment at each edited site explains why `accessibilityState` is not used there, and
 * `EntryRow.tsx`'s header quotes `accessibilityRole="button"` to forbid it. An absence claim that
 * reads raw source is really a claim that nobody has written the word down, which is not the claim.
 *
 * The positive assertions take the same treatment for the mirror-image reason: `toContain` over raw
 * source would be satisfied by a comment mentioning the prop, so a label could be documented and
 * never rendered and this file would still be green.
 *
 * A `//` inside a string literal (a URL, say) truncates the rest of that line, which cannot turn any
 * pattern here into a false positive — it can only hide code, and every assertion that matters is
 * positive about code being present.
 *
 * **`[^\r\n]*` rather than `.*$`, and no splitting on '\n'** — the second thing this file found the
 * hard way. The repo has mixed line endings (`app/series/[id].tsx` is CRLF on disk,
 * `app/reconcile.tsx` is LF), and a per-line `/\/\/.*$/` silently strips nothing on a CRLF file:
 * without the `m` flag `$` has to match the true end of the string, and the `\r` left by splitting
 * on '\n' is in the way. That made this helper work on two of the three files it was written for. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\r\n]*/g, '');
}

const read = (rel: string): string => stripComments(readFileSync(join(repoRoot, rel), 'utf8'));

const DETAIL = 'app/series/[id].tsx';
const PREVIEW = 'app/series/preview.tsx';
const NEW_SHOWS = 'app/onboarding/new-shows.tsx';
const RECONCILE = 'app/reconcile.tsx';

/** The three controls that report an expanded/collapsed state. The Detail synopsis is the one plan
 * 68 added; the other two were writing a prop web drops, and q1(b) brought them along. */
const EXPANDED_SITES = [DETAIL, NEW_SHOWS, RECONCILE];

/** Every file that renders a Pressable or a Paper control, for the repo-wide claim in the first
 * test. Listed rather than globbed so a new file cannot quietly escape it. */
const PROP_SITES = [
  DETAIL,
  PREVIEW,
  NEW_SHOWS,
  RECONCILE,
  'app/(tabs)/index.tsx',
  'app/(tabs)/recommend.tsx',
  'app/(tabs)/discover.tsx',
  'src/components/EntryRow.tsx',
  'src/components/AppChip.tsx',
  'src/components/AddSeriesDialog.tsx',
  'src/components/SquareCheckbox.tsx',
  'src/components/PosterTile.tsx',
  'src/components/web/WebSidebar.tsx',
];

/** The slice of a file between a start marker and the first occurrence of an end marker after it.
 * Adjacency is the whole point of these assertions — "the file mentions a label somewhere" would
 * pass with the label on the wrong element — so each claim is made against the one element's text. */
function block(source: string, start: string, end: string): string {
  const from = source.indexOf(start);
  expect(from).toBeGreaterThan(-1);
  const to = source.indexOf(end, from + start.length);
  expect(to).toBeGreaterThan(from);
  return source.slice(from, to + end.length);
}

describe('an expanded/collapsed state uses the prop both platforms read', () => {
  test.each(EXPANDED_SITES)('%s reports its state with aria-expanded', (file) => {
    expect(read(file)).toContain('aria-expanded={');
  });

  test('no site anywhere writes the expanded state as accessibilityState', () => {
    // The precise claim, and the reason it is not "no accessibilityState at all": the seven
    // checked/selected sites are out of scope and still use it (convention 2 in the header).
    for (const file of PROP_SITES) {
      expect(read(file)).not.toContain('accessibilityState={{ expanded }}');
    }
  });

  test('the Detail synopsis binds the state to the thing it actually tracks', () => {
    const detail = read(DETAIL);
    const synopsis = block(detail, 'const synopsisBlock = synopsis && (', '</Pressable>');
    expect(synopsis).toContain('aria-expanded={synopsisExpanded}');
    // The same variable drives the visible affordance, so the two can never disagree.
    expect(synopsis).toContain("{synopsisExpanded ? 'Show less' : 'Read more'}");
  });
});

describe('the Detail synopsis has a name of its own', () => {
  const detail = read(DETAIL);
  const synopsis = block(detail, 'const synopsisBlock = synopsis && (', '</Pressable>');

  test('a role, which is what makes the state legal and the spacebar work', () => {
    // react-native-web's press responder needs a button-ish role before a spacebar press counts as
    // an activation; without one the key scrolls the page instead (prd/54 finding 4).
    expect(synopsis).toContain('accessibilityRole="button"');
  });

  test('a static name, not the synopsis paragraph and not the visible toggle text', () => {
    // q2(a). With no label the computed name was the whole paragraph plus "Read more"; a name that
    // changed with the state would carry it twice.
    expect(synopsis).toContain('accessibilityLabel="Read the full summary"');
    expect(synopsis).not.toContain('accessibilityLabel={synopsisExpanded');
  });

  test('and it is the wording its twin already used, so the two screens still agree', () => {
    // preview.tsx's SummaryBlurb was written to match THIS screen's visible "Read more" (its own
    // comment says so). The label it carries is the string this screen never had.
    expect(read(PREVIEW)).toContain('accessibilityLabel="Read the full summary"');
  });
});

describe('the preview entry row says what it is and what pressing it does', () => {
  const preview = read(PREVIEW);
  const row = block(preview, 'function PreviewEntryRow(', '\n}\n');

  test('a role, so it is announced as pressable and answers the spacebar', () => {
    expect(row).toContain('accessibilityRole="button"');
    expect(row).toContain('accessibilityLabel={label}');
  });

  test('the label carries the facts its subtree would have announced, plus the action', () => {
    // q3(a). A label on a row REPLACES its subtree's announcement (prd/19), so a label naming only
    // the action would mute the subtitle and the airing badge — the plan-35 defect, one screen over.
    expect(row).toContain('entry.title');
    expect(row).toContain('subtitle');
    expect(row).toContain("entry.airingStatus === 'AIRING' ? 'currently airing' : null");
    expect(row).toContain("'Cover art and summary'");
  });

  test('array-joined, because the airing clause is empty on most rows', () => {
    // The form reconcile.tsx settled on for the same reason: a template literal would leave a
    // trailing ", " on every row with no badge.
    expect(row).toContain('.filter(Boolean)');
    expect(row).toContain(".join(', ')");
  });

  test('the action is in the label and NOT in an accessibilityHint', () => {
    // accessibilityHint is absent from react-native-web's allowlist too, so a hint would announce
    // the action on native and nothing at all on web — the platform this plan's check runs on.
    expect(row).not.toContain('accessibilityHint');
  });

  test('SummaryBlurb does not claim an expanded state it does not have', () => {
    // It opens a dialog and can never be collapsed, so the whole file stays free of the prop even
    // though its sibling screen's synopsis now carries one.
    expect(preview).not.toContain('aria-expanded');
  });
});

describe('what plan 68 must not have touched', () => {
  test("EntryRow's checkbox role survives, because its own header says it has to", () => {
    // accessibilityRole="checkbox" is absent from react-native-web's roleComponents map, so it
    // renders a div; "improving" it to button would turn the row into a real <button> containing
    // Paper IconButtons, which is the validateDOMNesting error EntryRow.tsx:13-19 records.
    const entryRow = read('src/components/EntryRow.tsx');
    expect(entryRow).toContain('accessibilityRole="checkbox"');
    expect(entryRow).not.toContain('accessibilityRole="button"');
  });

  test('the Detail screen still labels the control that opens the same dialog', () => {
    // The label text plan 68 reused for the preview row's action came from here, and the two must
    // not drift apart.
    expect(read(DETAIL)).toContain('Cover art and summary for ');
  });
});
