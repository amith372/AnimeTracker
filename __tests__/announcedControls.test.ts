// Plan 68 — two tap targets that announced no name, no role and no state, while their own twins
// carried all three.
//
// **Plan 68's PRD was deleted 2026-11-26**, both plans whose own PRDs cited it — plan 69's `prd/55`
// and plan 70's `prd/56` — having landed. Every `prd/54` reference below is to that file, and
// resolves with
// `git show bd24110:prd/54-the-twins-that-carry-no-label.md` — its final revision, written by
// plan 68's own sign-off.
//
// Source-text assertions, the way __tests__/statusDotSurfaces.test.ts and sectionLabel.test.ts make
// their placement claims: no test in this repo imports a component (__tests__/ imports @/domain 90
// times and @/components zero, and there is no react-native testing library), and "this control
// announces itself" is a property of a JSX element rather than of a function.
//
// **Plan 70 / prd/56 — the props that stop at the allowlist — landed 2026-11-26, and conventions 2
// and 3 below END THERE.** This header used to describe three coexisting conventions as a scoped
// decision. Two of the three were the exception; both are closed, so what follows is one rule with
// one documented exception, and the counts are now asserted rather than withheld:
//
//   1. **One `aria-*` prop per state, for every control in the repo.** `aria-expanded` (three
//      sites), `aria-checked` (five), `aria-selected` (two, via `webAria`), `aria-current` (one, via
//      `webAria`), and **`aria-hidden` (three, plan 78 — the rule covers HIDING too, which it did
//      not before).** react-native-web's forwarded-prop allowlist (`modules/forwardedProps`) carries
//      the `aria-*` keys and **no `accessibilityState` key at all**, and `View`'s `pickProps` is a
//      strict allowlist, so `accessibilityState` is dropped before it reaches the DOM. React
//      Native's own `View` merges `aria-*` into `accessibilityState` with aria winning, so nothing
//      is lost natively.
//   2. **`accessibilityState` survives at exactly ONE site, `AppChip.tsx`, and that is deliberate.**
//      Nine of its eleven callers render a real `<button>`, whose state attribute is `aria-pressed`
//      — and `aria-pressed` is *inert on native*: no declaration and no runtime handling anywhere in
//      `node_modules/react-native/`. So for those nine chips `accessibilityState` is the only native
//      channel there is. **Asserted below as present**, not merely unasserted: a reader finishing
//      the sweep would silently mute nine chips on phones.
//   3. **`accessibilityHint` is gone from the repo entirely**, its five sites' actions folded into
//      their labels as shortened clauses. The preview row below was the precedent, four days early.
//
// **Plan 78 / prd/64 landed 2026-12-02 and the pair that HID a subtree is the last one to go** —
// `accessibilityElementsHidden` + `importantForAccessibility="no-hide-descendants"`, replaced by one
// `aria-hidden={true}` at three sites. Plan 70 refused this pair on the grounds that it had no
// single cross-platform spelling; it has one, and React Native itself is what makes that true
// (`Libraries/Components/View/View.js`:71-76 writes exactly those two props from `aria-hidden`,
// iOS's from any value and Android's only from a strict `true`). So this is **convention 1
// finished, not a fourth convention** — the exception list shrinks. Two things about it are worth
// keeping in front of a reader:
//
//   - **`aria-hidden={false}` is asymmetric.** It sets the iOS prop and leaves Android's unset. No
//     site in scope is conditional and the literal is written out at each, but a future conditional
//     one must not assume the two halves move together.
//   - **The hiding stops at decoration, deliberately.** The Library row's status `Text` duplicates
//     its own label as surely as the badge does, and it stays exposed; the test below says why in
//     full. The short form: the whole subtree is redundant with the label, ARIA 1.2 §7.1 keeps the
//     text content of excluded descendants on purpose, and hiding one of five such nodes would be
//     arbitrary. `aria-hidden` is the one instrument that reaches what `button`'s own Children
//     Presentational characteristic leaves behind — §7.1's same SHOULD NOT sentence, minus the
//     text-content carve-out — which is why this plan is a real change and not a spelling one.
//     Cited to `docs/research/aria-state-attributes.md`'s second reading (findings 10-15), read off
//     ARIA 1.2 and Core-AAM **1.1** §5.1.1; Core-AAM 1.2 does not mention children-presentational
//     at all and is a Candidate Recommendation Draft besides.
//
// **The emission rules are NOT uniform and the differences are normative, not stylistic**, which is
// why `src/a11y/webAria.ts` exists and why `__tests__/webAria.test.ts` is its own file:
// `aria-checked` is *Required* on `checkbox`/`radio` and may never be omitted, `aria-selected` is
// omitted when false (`tab` has an implicit default of false), and `aria-current="false"` is not
// emitted by choice. All of it is cited to `docs/research/aria-state-attributes.md`, read off the
// W3C ARIA 1.2 Recommendation — cite that, never a paraphrase, and never ARIA 1.3.
//
// Every expected string here is derived from prd/54's sign-off (q1(b), q2(a), q3(a), q4) and
// prd/56's (q1(a), q2(a), q3(a), q4(a), plus step 0's two re-answers) and from the in-repo
// precedents they cite — `preview.tsx`'s own `SummaryBlurb` label and `reconcile.tsx`'s
// array-joined one — not read off what the edited files happen to contain.
//
// **Plan 70's additions were mutation-checked six ways on 2026-11-26, each turned round separately,
// each failing on its own, and each mutation asserting that it had applied** — the lesson plan 68
// paid for, where a mutation that silently did not apply read as a hole in the test. The six:
// `accessibilityState` restored at a checkbox, `AppChip`'s surviving `accessibilityState` deleted,
// `aria-selected` written inline instead of through `webAria` (so the omit-when-false rule is
// bypassed), `aria-selected` put back on the sidebar's `role="link"`, one `accessibilityHint`
// restored, and the grid card's action clause reworded away from the list row's.
//
// **Plan 68's own five, each turned round separately and each failing on its own:** the
// `aria-expanded` swap reverted to `accessibilityState` (2 fail), the preview row's label deleted
// (1), its action moved into an `accessibilityHint` (1), the Detail label's wording changed (1), and
// the Detail role removed (2). A sixth attempt was a no-op and is the reason the line-ending note
// below exists — a multi-line pattern matched nothing against a CRLF file, the test stayed green, and
// for a minute that looked like a hole in the test rather than a mistake in the mutation.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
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

const APP_CHIP = 'src/components/AppChip.tsx';
const SIDEBAR = 'src/components/web/WebSidebar.tsx';
const LIBRARY = 'app/(tabs)/index.tsx';
/** The Library's own pieces, moved out of the screen by plan 97 step 3 (`prd/97` q1 (a),
 * 2026-12-27). Every claim below that was about a *control* rather than about the screen follows
 * the control to its file; the screen keeps the two tablist containers and the phone chip row. */
const LIBRARY_ROW = 'src/components/library/SeriesRow.tsx';
const LIBRARY_CARD = 'src/components/library/LibraryGridCard.tsx';
const LIBRARY_FILTER = 'src/components/library/WebFilterRow.tsx';

/** The five sites whose role requires `aria-checked`, with the expression each binds it to.
 * Derived from prd/56 finding 5's table, re-measured against the files on 2026-11-26. */
const CHECKED_SITES: ReadonlyArray<readonly [string, string]> = [
  ['src/components/SquareCheckbox.tsx', 'aria-checked={checked}'],
  ['src/components/EntryRow.tsx', 'aria-checked={checked}'],
  ['src/components/AddSeriesDialog.tsx', 'aria-checked={selected}'],
  [DETAIL, 'aria-checked={watched}'],
];

/** Every .ts/.tsx file under app/ and src/, as [path, comment-stripped source] pairs — the same
 * hand-rolled walk `__tests__/writeFailuresReported.test.ts` and `deadCode.test.ts` use (readdirSync's
 * `recursive` option needs a newer Node than this repo pins).
 *
 * **A walk rather than the hand-listed `PROP_SITES` below, and the difference is the point.** A list
 * was right while seven sites were a deliberate exception: it named what was in scope. Now that the
 * convention admits exactly one exception, the claim is about the whole tree, and a list would let
 * a new file quietly carry the old prop. `PROP_SITES` stays for plan 68's own narrower claim. */
function allSources(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (/\.tsx?$/.test(entry.name)) out.push([rel, read(rel)]);
    }
  };
  walk('app');
  walk('src');
  return out;
}

/** Every file that renders a Pressable or a Paper control, for plan 68's narrower claim. Listed
 * rather than globbed so a new file cannot quietly escape it. */
const PROP_SITES = [
  DETAIL,
  PREVIEW,
  NEW_SHOWS,
  RECONCILE,
  'app/(tabs)/index.tsx',
  LIBRARY_ROW,
  LIBRARY_CARD,
  LIBRARY_FILTER,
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

describe('plan 70 — one prop per state, everywhere, with one exception that is named', () => {
  test('accessibilityState survives at exactly one site in the repo, and it is AppChip', () => {
    // Both directions in one assertion, because each alone is a half-truth. Deleting the last one
    // would mute nine chips on native (`aria-pressed` has no runtime handling in React Native at
    // all); adding a twelfth anywhere else would be a state announced nowhere on web.
    const carrying = allSources()
      .filter(([, source]) => source.includes('accessibilityState'))
      .map(([path]) => path);
    expect(carrying).toEqual([APP_CHIP]);
    expect(read(APP_CHIP)).toContain('accessibilityState={{ selected, checked: selected }}');
  });

  test('accessibilityHint is gone from the whole tree', () => {
    // Dropped by the same allowlist, so every one of the five announced its action on native only.
    // The clauses moved into the labels; the prop has no remaining legitimate use here.
    const carrying = allSources()
      .filter(([, source]) => source.includes('accessibilityHint'))
      .map(([path]) => path);
    expect(carrying).toEqual([]);
  });

  test("AppChip's accessibilityState no longer carries the key that was redundant", () => {
    // `disabled` was redundant rather than dead, on both platforms: RNW's Pressable emits
    // `aria-disabled` from its own `disabled` prop and RN's merges `disabled` into
    // `accessibilityState` with precedence — and AppChip passes `disabled` to that same Pressable.
    // One of the twelve props needed no translation at all (prd/56 finding 3).
    expect(read(APP_CHIP)).not.toContain('checked: selected, disabled');
  });
});

describe('plan 70 — the five sites whose role REQUIRES the attribute', () => {
  test.each(CHECKED_SITES)('%s binds it to the thing it draws', (file, expression) => {
    expect(read(file)).toContain(expression);
  });

  test('the Detail screen has two of them — the entry row and the arc row', () => {
    // Counted, because the two are different Pressables twenty lines apart and a sweep that fixed
    // the first and missed the second is exactly how this defect came to exist in eleven places.
    expect(read(DETAIL).match(/aria-checked=\{watched\}/g)).toHaveLength(2);
  });

  test('every role that requires it has it, and nothing writes the state the old way', () => {
    // The pairing is the claim, not the attribute's presence: ARIA makes `aria-checked` *Required*
    // on `checkbox` and `radio` (§5.2.2's "MUST provide a non-empty value"), so a `role="checkbox"`
    // with no checked state is invalid ARIA rather than merely quiet. Measured over the tree so a
    // new checkbox cannot be written without one.
    for (const [path, source] of allSources()) {
      if (path === APP_CHIP) continue;
      const declaresRole = /accessibilityRole="(checkbox|radio)"/.test(source);
      expect([path, declaresRole, declaresRole && source.includes('aria-checked=')]).toEqual([
        path,
        declaresRole,
        declaresRole,
      ]);
    }
  });

  test('AppChip emits it too, and with the Required fallback rather than a bare boolean', () => {
    // Its `selected` has no default any more, so a radio-role caller that passes nothing would
    // otherwise emit no attribute at all — which the Required rule forbids.
    expect(read(APP_CHIP)).toContain("{ 'aria-checked': selected ?? false }");
  });
});

describe('plan 70 — the two attributes that are omitted when false', () => {
  test('the Library tab and AppChip go through webAria rather than writing aria-selected inline', () => {
    // The rule is the reason: `tab` carries an implicit default of false, so an explicit `false`
    // adds nothing — and `aria-selected={active}` inline would emit it. Routing through the helper
    // is what keeps that rule, and its citation, in one place instead of at each site.
    expect(read(LIBRARY_FILTER)).toContain('{...webAria({ selected: active })}');
    expect(read(LIBRARY_FILTER)).not.toContain('aria-selected={');
    expect(read(LIBRARY)).not.toContain('aria-selected={');
    expect(read(APP_CHIP)).toContain('webAria({ selected })');
    expect(read(APP_CHIP)).not.toContain('aria-selected={');
  });

  test('AppChip branches three ways on its role, because one attribute cannot serve all three', () => {
    // A button's state attribute is `aria-pressed`, a tab's is `aria-selected`, a radio's is
    // `aria-checked`, and §8.6 makes the wrong one both an author violation and a no-op. The nine
    // default-role chips are toggle buttons, so `pressed` is the branch that matters most.
    const chip = read(APP_CHIP);
    expect(chip).toContain("accessibilityRole === 'radio'");
    expect(chip).toContain("accessibilityRole === 'tab'");
    expect(chip).toContain('webAria({ pressed: selected })');
  });

  test("AppChip's selected prop has no default, so a non-toggle announces no toggle state", () => {
    // `preview.tsx`'s two "add with this status" chips pass no `selected`: they are one-shot
    // actions. With `= false` they would have announced `aria-pressed="false"` — a toggle state
    // they do not have — which is why dropping the default was a step rather than an edge case.
    expect(read(APP_CHIP)).not.toContain('selected = false');
  });

  test('the sidebar says which page you are on, with the only globally valid attribute', () => {
    // `aria-selected` is NOT valid on `role="link"` (§8.6), so the one-word substitution would have
    // been invalid ARIA rather than merely quiet. `aria-current` is the only one of these four that
    // is global, which is what makes it legal here — and it is emitted only when true.
    const sidebar = read(SIDEBAR);
    expect(sidebar).toContain('{...webAria({ currentPage: active })}');
    expect(sidebar).not.toContain('aria-selected');
    expect(sidebar).not.toContain('accessibilityState');
  });
});

describe('plan 70 — the five actions that moved from a hint into a label', () => {
  test('the Library list row and grid card carry the identical clause', () => {
    // prd/56 edge case 7, and the reason it is an assertion rather than a note: the same gesture on
    // two surfaces, so two wordings would teach a user that the announcement is unreliable. **One
    // file each since plan 97 step 3, which is why the count moved from two-in-one-file to
    // one-in-each**: the pair is still the claim, and a surface that dropped its clause or reworded
    // it fails on its own file rather than on a total that another file could make up.
    expect(read(LIBRARY_ROW).match(/'long press to remove'/g)).toHaveLength(1);
    expect(read(LIBRARY_CARD).match(/'long press to remove'/g)).toHaveLength(1);
    // And the screen itself no longer announces the gesture at all, both surfaces having left it.
    expect(read(LIBRARY)).not.toContain('long press to remove');
  });

  test('each of the other three carries its own shortened clause', () => {
    // The strings are q4(a)'s, signed off one at a time. Each says only what `role="button"` on a
    // row named for the thing does not already imply.
    expect(read(RECONCILE)).toContain("'shows its seasons and films'");
    expect(read('src/components/PosterTile.tsx')).toContain("'adds it to your library'");
    expect(read('src/components/ReconcileBanner.tsx')).toContain("'opens the list'");
  });

  test('the two template-literal labels became array joins', () => {
    // `PosterTile`'s was a ternary (to avoid a trailing comma on a row with no subtitle) and
    // `ReconcileBanner`'s a pluralised template. Both are arrays now, which is the form prd/19
    // settled on for the same reason the ternary existed.
    for (const file of ['src/components/PosterTile.tsx', 'src/components/ReconcileBanner.tsx']) {
      expect([file, read(file).includes(".join(', ')")]).toEqual([file, true]);
    }
    expect(read('src/components/PosterTile.tsx')).toContain('.filter(Boolean)');
  });

  test('no label states an action the role already implies', () => {
    // The ten-word hint said "Opens the series. Long press to remove it from your library." A
    // label is the name read on every focus, on a row a user arrows past fifty times, so the
    // "Opens the series" half was dropped rather than folded in.
    for (const file of [LIBRARY, LIBRARY_ROW, LIBRARY_CARD]) {
      expect([file, read(file).includes('Opens the series')]).toEqual([file, false]);
    }
  });
});

/** The three subtrees that are hidden from assistive tech, with the element each attribute has to
 * sit on. Anchored to a style key rather than to a line number: `styles.newBadge` and
 * `styles.gridNewBadge` are each used at exactly one site, and the badge's line number has already
 * drifted three times across the rounds that looked at it (1058 → 1085 → 1121). */
const HIDDEN_SITES: ReadonlyArray<readonly [string, string]> = [
  ['src/components/ProgressMeter.tsx', '<View style={[styles.stack, style]}'],
  [LIBRARY_ROW, '<Chip compact style={styles.newBadge}'],
  [LIBRARY_CARD, '<View style={styles.gridNewBadge}'],
];

describe('plan 78 — the subtree hidden with one attribute both platforms read', () => {
  test.each(HIDDEN_SITES)('%s hides the right element, by name (%s)', (file, anchor) => {
    // **By name, because the typecheck cannot do it.** TypeScript does not type-check a JSX
    // attribute whose name contains a hyphen (`zzz-nonsense={x}` compiles where `zzzNonsense={x}`
    // is a TS2322), and react-native-web drops an unknown `aria-*` silently. So `aria-hiden={true}`
    // would compile, drop on web, AND lose the native hiding that `accessibilityElementsHidden`
    // provided here before plan 78 — strictly worse than the status quo, with nothing in the
    // toolchain saying a word. This assertion is the only guard there is.
    //
    // Asserted on the ELEMENT, not on the file: the two Library sites sat in `index.tsx` twenty
    // lines apart until plan 97 step 3 split them, so "the file contains the attribute" would have
    // passed with one of them bare — which is how the grid card came to be the one surface of the
    // two that hid nothing at all. One file each now makes the per-element anchor cheap rather than
    // necessary, and it stays: the claim is about the element, and a second badge in either file
    // would satisfy a per-file form while leaving the named one unhidden.
    expect(block(read(file), anchor, '>')).toContain('aria-hidden={true}');
  });

  test('both props it replaced are gone from the whole tree', () => {
    // The pair is `@platform ios` + `@platform android` and RN's own `View` writes exactly it from
    // `aria-hidden` (`Libraries/Components/View/View.js`:71-76), so nothing native is lost — while
    // neither prop appears anywhere in react-native-web's forwarded-prop allowlist, deprecated
    // aliases included, so nothing web ever worked. This is convention 1 reaching its last pair:
    // the exception list SHRINKS rather than gaining a fourth entry.
    for (const prop of ['accessibilityElementsHidden', 'importantForAccessibility']) {
      const carrying = allSources()
        .filter(([, source]) => source.includes(prop))
        .map(([path]) => path);
      expect([prop, carrying]).toEqual([prop, []]);
    }
  });

  test('exactly these five files hide anything, and each Library surface hides once', () => {
    // Counted for the reason plan 70's counts are: a site appearing unnoticed is a subtree muted on
    // both platforms by whoever read this convention as "hide the decorations". Growing the list is
    // a decision, which is what `prd/64` q4 was.
    //
    // **`PosterTile.tsx` is the third, added by plan 82 (prd/82 q1(a)), and it earns it on exactly
    // the Library badge's argument.** Its "In your library" marker is decoration layered ON the
    // cover, and the tile's own `accessibilityLabel` already carries that same text — so leaving it
    // announced would repeat it, which is the case the test below distinguishes from hiding visible
    // text that is part of the content. **It hides once**, and the count is asserted so a second
    // site cannot appear in that file unexamined.
    //
    // **Three files became four on 2026-12-27 without a surface being added**: plan 97 step 3 moved
    // the Library's list row and grid tile into files of their own, so the two hides that were one
    // file's are now one file's each. The count that matters is still two Library surfaces, and it
    // is asserted per file for the reason the element anchors above are.
    //
    // **Four became FIVE on 2026-12-28, and this one IS a new surface** (plan 101 step 3, q5 (a)):
    // `WebPosterCard.tsx` gained an optional badge so Discover's all-tracked grid can draw the same
    // card For you draws, and it earns the hide on exactly `PosterTile`'s argument — the marker is
    // decoration layered ON the cover and the card's own `accessibilityLabel` already carries the
    // same text. **It is the first growth of this list that is a decision rather than a move**, so
    // unlike the 2026-12-27 line above, the count changing is the point and not an artefact.
    const carrying = allSources()
      .filter(([, source]) => source.includes('aria-hidden'))
      .map(([path]) => path)
      .sort();
    expect(carrying).toEqual(
      [
        LIBRARY_ROW,
        LIBRARY_CARD,
        'src/components/ProgressMeter.tsx',
        'src/components/PosterTile.tsx',
        'src/components/WebPosterCard.tsx',
      ].sort(),
    );
    expect(read(LIBRARY_ROW).match(/aria-hidden=\{true\}/g)).toHaveLength(1);
    expect(read(LIBRARY_CARD).match(/aria-hidden=\{true\}/g)).toHaveLength(1);
    expect(read('src/components/PosterTile.tsx').match(/aria-hidden=\{true\}/g)).toHaveLength(1);
    expect(read('src/components/WebPosterCard.tsx').match(/aria-hidden=\{true\}/g)).toHaveLength(1);
  });

  test('the poster badge is hidden only because the tile’s own label already says it', () => {
    // The asymmetry that makes the hide legitimate: if the label ever stopped carrying `badge`,
    // hiding the badge would silence it on both platforms with nothing saying so. These two lines
    // are one decision and are asserted together for that reason.
    const tile = read('src/components/PosterTile.tsx');
    expect(tile).toContain('[series.title, subtitle, badge, actionLabel]');
    expect(block(tile, '<View style={styles.badge}', '>')).toContain('aria-hidden={true}');
  });

  test('the shared web card badge is hidden on the same pair, and it is the same decision', () => {
    // `PosterTile`'s arm one above, applied to the card plan 101 gave a badge to. The asymmetry is
    // what makes the hide legitimate, so the label and the hide are asserted together: if the label
    // ever stopped carrying `badge`, hiding the badge would silence it on both platforms with
    // nothing saying so.
    //
    // The label is an array join of FOUR parts of which three are optional, and the join is what
    // keeps For you's own announcement unchanged — with no badge and no action clause it collapses
    // to the bare title the card announced before plan 101 (step 2's neutrality, asserted rather
    // than described).
    const card = read('src/components/WebPosterCard.tsx');
    expect(card).toContain('[title, badge, actionLabel]');
    expect(card).toContain('.filter(Boolean)');
    expect(block(card, '<View style={styles.webCardBadge}', '>')).toContain('aria-hidden={true}');
  });

  test('the status text beside the meter is NOT hidden, and that asymmetry is deliberate', () => {
    // `prd/64` q5. The row's status `Text` duplicates `statusLabel` inside a labelled Pressable
    // exactly as the badge duplicates the label's "New season available" clause — so the obvious
    // next step is to hide it too, and the answer is no. By that argument the row's ENTIRE subtree
    // is redundant with its label (title, status, cover, chevron), which is what the `button`
    // role's own Children Presentational characteristic is for; and ARIA 1.2 §7.1 keeps the text
    // content of excluded descendants precisely so a user agent that ignores the characteristic
    // still conveys something. Hiding one of those five and not the other four would be arbitrary.
    // **The badge is separable because it is decoration layered ON the content rather than part of
    // it.** Hiding visible text a sighted user reads is a different decision, and it is not this
    // one's.
    expect(block(read(LIBRARY_ROW), '<Text variant="bodyMedium" style={styles.statusText}', '>')).not.toContain(
      'aria-hidden',
    );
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

// ---------------------------------------------------------------------------------------------
// Plan 73 (prd/59-four-roles-with-no-container.md), q1 (a) and q5 (a): every `role="tab"` in the app
// sat with NO container role anywhere in the repo -- `grep -rn "tablist\|radiogroup" app/ src/`
// returned nothing. `tab`'s Required Context Role is `tablist` at **MUST** level, so these were a
// conformance failure rather than an omission; docs/research/aria-state-attributes.md §8 owns that,
// and the third reading (findings 16-18, 2026-12-20) settled the three things §8 did not.
//
// **Only the `tab` sites are contained. The two `radio` sites are deliberately left**, their
// grouping being a SHOULD rather than a MUST (§8 again) and `AddSeriesDialog`'s rows each already
// announcing two radios -- a `radiogroup` there would own both, and plan 70 looked at hiding Paper's
// inner one and declined. q1 (a); the shortfall is recorded, not fixed.
//
// **Why the assertion is (file, LABEL) pairs and not "a file with a tab also has a tablist".** The
// containment form cannot clear q5 (a)'s bar, which is plan 53 q6's rule: the test is not written
// unless it fails on **each site's container removed separately**. `index.tsx` holds TWO groups but
// only one `accessibilityRole="tab"` literal, in the shared `WebFilterRow` -- so under the
// containment form, deleting the Count container leaves the Status one and the file still "has a
// tablist". One of the three mutations would survive and the test would be reporting on two sites
// while appearing to cover three. Pairing each container with the name q3 (a) gave it is what makes
// all three independently falsifiable, and it is not prd/59 q5 (c)'s pinned count either: it names
// WHICH groups must exist, so adding a fourth screen does not make it red.
//
// **`read()` strips comments, and here that is load-bearing rather than hygiene:** the three source
// comments this plan wrote say "tablist" about a dozen times between them, so against raw text every
// assertion below would pass on prose alone.
const RECOMMEND = 'app/(tabs)/recommend.tsx';

/** The three groups plan 73 contains, each as [file, accessible name]. Derived from the screens, not
 * from the PRD, which undercounted: prd/59 finding 4 says four sites and the fifth group -- the
 * Library's conditionally-mounted Count set -- is the one it missed. */
const EXPECTED_TABLISTS: ReadonlyArray<readonly [string, string]> = [
  [LIBRARY, 'Status'],
  [LIBRARY, 'Count'],
  [RECOMMEND, 'Catch up sections'],
];

/**
 * The opening JSX tag that each `accessibilityRole="tablist"` sits in, so a container can be read
 * together with its label. Expands back to the `<` and forward to the matching `>`, tracking brace
 * depth so a `style={{...}}` or an arrow function in the same tag cannot end it early.
 */
function tablistTags(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(/accessibilityRole="tablist"/g)) {
    const open = source.lastIndexOf('<', m.index);
    let depth = 0;
    let end = m.index!;
    for (let i = open; i < source.length; i++) {
      const c = source[i];
      if (c === '{') depth++;
      else if (c === '}') depth--;
      else if (c === '>' && depth === 0) {
        end = i;
        break;
      }
    }
    out.push(source.slice(open, end + 1));
  }
  return out;
}

describe('every role="tab" in the app sits inside a tablist', () => {
  // Non-vacuity before anything else: if the walk or the comment-stripper stopped working, every
  // assertion below would pass over an empty set. prd/56's own census guard, same reason.
  it('reads the screens at all', () => {
    expect(allSources().length).toBeGreaterThan(20);
    expect(read(LIBRARY)).toContain('WebFilterRow');
    expect(read(RECOMMEND)).toContain('CatchUpKindTabs');
  });

  // The three containers, each identified by the name q3 (a) gave it. This is the arm that makes
  // each site independently falsifiable -- see the header for why containment alone cannot.
  it('the three containers exist, each with its own accessible name', () => {
    const found = new Set<string>();
    for (const [file] of EXPECTED_TABLISTS) {
      for (const tag of tablistTags(read(file))) {
        const label = /accessibilityLabel="([^"]+)"/.exec(tag);
        if (label) found.add(`${file} :: ${label[1]}`);
      }
    }
    expect([...found].sort()).toEqual(EXPECTED_TABLISTS.map(([f, l]) => `${f} :: ${l}`).sort());
  });

  // The tree-wide invariant, over the walk rather than a hand-list, so a NEW screen that adds a tab
  // role is caught too. This is the claim prd/59's criterion 2 actually makes.
  // ⚠️ **The container and the tab can now be in DIFFERENT FILES, and the invariant had to be
  // restated rather than relaxed** (plan 97 step 3, 2026-12-27). `WebFilterRow` left
  // `app/(tabs)/index.tsx` carrying the only `accessibilityRole="tab"` literal in the app, while both
  // tablist containers stayed with the screen that mounts it -- so the old form, *a file with a tab
  // has a tablist*, went red on a move that changed no rendered tree at all. The restatement: a file
  // satisfies the MUST either by carrying a tablist itself, or by being a component whose EVERY
  // importer does. An importerless file with a bare tab role is still an offender, so the arm cannot
  // be satisfied by extracting the tab into a file nobody uses.
  it('no file carries a tab role without a tablist, in it or in every file that mounts it', () => {
    const sources = allSources();
    /** Files importing `path`, matched on the module's own basename: every import in this repo is
     * either `@/...` or relative, and both end in the file name without its extension. */
    const importersOf = (path: string): string[] => {
      const moduleName = path.replace(/^.*\//, '').replace(/\.tsx?$/, '');
      return sources
        .filter(([other, src]) => other !== path && new RegExp(`from '[^']*/${moduleName}'`).test(src))
        .map(([other]) => other);
    };
    const offenders = sources
      .filter(([, src]) => src.includes('accessibilityRole="tab"') && !src.includes('"tablist"'))
      .filter(([path]) => {
        const importers = importersOf(path);
        return importers.length === 0 || !importers.every((i) => read(i).includes('"tablist"'));
      })
      .map(([path]) => `${path} has role="tab" and no tablist -- tab's required context is a MUST`);
    expect(offenders).toEqual([]);
    // Non-vacuity: the restatement is only sound while the exemption it opens is actually in use,
    // and on a tree where no file took it this arm would be the old one wearing new code.
    expect(importersOf(LIBRARY_FILTER)).toEqual([LIBRARY]);
    expect(read(LIBRARY_FILTER)).toContain('accessibilityRole="tab"');
    expect(read(LIBRARY_FILTER)).not.toContain('"tablist"');
  });

  // prd/59 edge case 3: the two Library groups are SIBLINGS, and getting the Status wrapper's
  // boundary wrong nests one tablist inside the other -- which would claim the Count set is part of
  // the Status set. Proven by there being a closing tag between them.
  it('the Library\'s two tablists are siblings, not nested', () => {
    const src = read(LIBRARY);
    const status = src.indexOf('accessibilityLabel="Status"');
    const count = src.indexOf('accessibilityLabel="Count"');
    expect(status).toBeGreaterThan(-1);
    expect(count).toBeGreaterThan(status);
    expect(src.slice(status, count)).toContain('</View>');
  });

  // **Criterion 4, and this arm exists because a mutation survived without it.** Adding a wrapper to
  // carry a role must not change the layout, and the Status rows took their 2px spacing from
  // `webFilterColumnContent` when they were its direct children. Wrapping them moved that spacing to
  // `webFilterTablist`, so the two have to stay equal -- and dropping the wrapper's `gap` was
  // invisible to every other assertion here, since nothing else reads a style. The claim is the
  // EQUALITY rather than the literal: a repo-wide restyle may change both, and should.
  it('the Status tablist keeps the row spacing it took over from its parent', () => {
    const src = read(LIBRARY);
    const parent = /webFilterColumnContent: \{[^}]*gap: (\d+)/.exec(src);
    const wrapper = /webFilterTablist: \{[^}]*gap: (\d+)/.exec(src);
    expect(parent).not.toBeNull();
    expect(wrapper).not.toBeNull();
    expect(wrapper![1]).toBe(parent![1]);
  });

  // Criterion 3: no DOM element may change. react-native-web picks the element from the role via
  // `roleComponents`, and neither of these roles is in it -- 19 entries, measured 2026-12-20 against
  // the installed react-native-web 0.21.2 (modules/AccessibilityUtil/propsToAccessibilityComponent).
  // So a `View` with role="tablist" stays a div carrying an attribute. Asserted here because the
  // claim is the whole reason this plan could add a container role without a visual review, and
  // prd/59 finding 2 records it as the entry's named hazard FALSIFIED.
  it('neither container role is one react-native-web swaps the element for', () => {
    const rnw = readFileSync(
      join(repoRoot, 'node_modules/react-native-web/dist/modules/AccessibilityUtil/propsToAccessibilityComponent.js'),
      'utf8',
    );
    const table = rnw.slice(rnw.indexOf('var roleComponents'), rnw.indexOf('var emptyObject'));
    expect(table).toContain('listitem');
    expect(table).not.toContain('tablist');
    expect(table).not.toContain('radiogroup');
  });
});
