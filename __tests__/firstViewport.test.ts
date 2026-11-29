// What a phone sees before it sees a recommendation.
//
// plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
// Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
// landed all five of its steps.
//
// plan 14 §1a: the Recommended tab stacked five blocks above its first result on a 390dp phone —
// the header band, the Catch up / Recommended toggle, four filter buttons wrapping to two rows,
// the taste profile card, and up to two notice lines. Step 1 collapsed the four buttons into one.
//
// Why a source test rather than a render test: "the first card is in the first viewport" is a claim
// about a 390×844 device, and nothing in this repo renders one. What *is* checkable, and is the
// thing that actually regresses, is the count — a sixth block added above the list compiles,
// typechecks, passes every other suite, and quietly puts the first card back below the fold. Same
// reasoning as __tests__/sectionLabel.test.ts, which guards a property of the source for the same
// reason: no snapshot of one screen can hold it.
//
// Every expected figure here is derived from plan 14 §1a's inventory and from how many controls
// narrow the list, not read off what the implementation happens to render.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const source = readFileSync(join(__dirname, '..', 'app/(tabs)/recommend.tsx'), 'utf8');

/**
 * The source with comments removed, newlines preserved so failures still point at a real line.
 *
 * Load-bearing here: this file's subject is JSX structure, and the screen's `{/* … *\/}` comments
 * are long, numerous, and quote the very tags being counted. Counting them would make every
 * assertion below meaningless. The one accepted limitation is a `//` inside a string literal, which
 * would take the rest of that line — the failure mode is a missed block, not an invented one.
 */
function withoutComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (block) => '\n'.repeat((block.match(/\n/g) ?? []).length))
    .replace(/\/\/[^\n]*/g, '');
}

const code = withoutComments(source);

/** Every JSX component tag in a slice, in order. Lowercase tags are host elements, not blocks. */
function tagsIn(slice: string): string[] {
  return [...slice.matchAll(/<([A-Z][A-Za-z0-9.]*)/g)].map((m) => m[1]);
}

describe('the blocks above the first recommendation', () => {
  /**
   * The `FOR_YOU` fragment's content before the list.
   *
   * Anchored by walking *backwards* from the fragment's first child to the ternary arm that opens
   * it, rather than forwards from that child — so a block inserted *above* the taste profile card
   * is inside the slice too. Anchoring on the card itself would have left exactly one blind spot,
   * at the top, which is the position a new block is most likely to be added in.
   */
  const branch = (() => {
    const list = code.indexOf('<ForYouList');
    const firstChild = code.indexOf('<TasteProfileCard');
    expect(list).toBeGreaterThan(-1);
    expect(firstChild).toBeGreaterThan(-1);
    const start = code.lastIndexOf(') : (', firstChild);
    expect(start).toBeGreaterThan(-1);
    expect(start).toBeLessThan(firstChild);
    return code.slice(start, list);
  })();

  test('there are four tags, in this order', () => {
    // Derived from plan 14 §1a minus the two blocks that are outside this fragment (the header band
    // and the toggle) and minus the filter row, which step 1 shrank but did not move: the taste
    // profile card, then three notice lines.
    //
    // **This was three until 2026-11-29, and the figure changed because the FACT changed, not to
    // make a failing assertion pass** (plan 59 step 4 added `failureNotice` — what a failed
    // *requested* refresh says, which this screen previously could not say at all). What plan
    // 14 §1a actually budgeted for is "up to two notice lines", and that is still true: see the
    // test below, which is the one carrying the property. A fifth tag here, or a third line that
    // can render at the same time as the other two, is the regression.
    expect(tagsIn(branch)).toEqual(['TasteProfileCard', 'Text', 'Text', 'Text']);
  });

  test('all three notices are conditional, and at most two can render at once', () => {
    // The notices are the reason the inventory said "up to two": a working, settled screen renders
    // none of them, so the real steady state above the list is the profile card alone. If any ever
    // became unconditional it would be a permanent line of chrome, which its own comment at the
    // site argues against ("a working run says nothing at all").
    expect(branch).toContain('{failureNotice !== null && (');
    expect(branch).toContain('{recomputeMessage !== null && (');
    expect(branch).toContain('{state.kind === \'READY\' && state.generatorNotice && (');

    // **Three conditions, but never three lines, and this is what keeps plan 14 §1a's budget
    // intact.** `failureNotice` and `recomputeMessage` are mutually exclusive by construction, so
    // the worst case above the list is a failure line plus the generator notice — two, exactly as
    // before. The two writes that establish it:
    //
    //  - every load clears the failure line before it writes any progress message, so a run in
    //    progress has a progress line and no failure line;
    //  - the one function that writes the failure line clears the progress message first, so a
    //    finished failure has a failure line and no progress line.
    //
    // Asserted as source facts because the alternative is rendering a 390×844 phone, which is the
    // same reason this whole file is a source test. If a third simultaneous line is ever genuinely
    // wanted, it is plan 14 §1a's inventory that has to be re-decided, not this assertion.
    // Each index is checked present before it is compared, because `indexOf` returns -1 for a
    // line that is gone and -1 is less than everything — the first draft of this assertion passed
    // with the clear deleted, which is the exact regression it is written against.
    const load = code.slice(code.indexOf('function load(opts?:'), code.indexOf('useEffect(() => {'));
    const clearsFailureFirst = load.indexOf('setFailureNotice(null);');
    const firstProgress = load.indexOf("report('Loading...');");
    expect(clearsFailureFirst).toBeGreaterThan(-1);
    expect(firstProgress).toBeGreaterThan(-1);
    expect(clearsFailureFirst).toBeLessThan(firstProgress);

    const reportFailure = load.slice(load.indexOf('const reportFailure ='), firstProgress);
    const clearsProgress = reportFailure.indexOf('setRecomputeMessage(null);');
    const writesFailure = reportFailure.indexOf('setFailureNotice(notice.line)');
    expect(clearsProgress).toBeGreaterThan(-1);
    expect(writesFailure).toBeGreaterThan(-1);
    expect(clearsProgress).toBeLessThan(writesFailure);
  });
});

describe('the filter row is one button on a phone and four on wide web', () => {
  /** The trigger row only — not the dialogs below it, which render into a Portal. */
  const row = (() => {
    const start = code.indexOf('styles.filterButtonsRow');
    expect(start).toBeGreaterThan(-1);
    const end = code.indexOf('</View>', start);
    expect(end).toBeGreaterThan(start);
    return code.slice(start, end);
  })();

  test('five triggers live in the row, and exactly one of them is the phone register’s', () => {
    // Five `Button`s for four controls, which is the shape step 1 left and not an off-by-one: the
    // four original triggers all survive for the wide register (genre, sort, type, length), and the
    // phone trigger is a fifth element beside them rather than a rewrite of one. So the count of
    // elements here is 4 + 1, while the count of things a user can actually set stays 4.
    expect(tagsIn(row).filter((tag) => tag === 'Button')).toHaveLength(5);
    // One reachable on a phone. This is the assertion step 1 exists for: a fifth phone button, or
    // a second one slipped in beside it, is the five-block stack coming back one button at a time.
    expect(row.match(/tab === 'FOR_YOU' && !isWideWeb/g)).toHaveLength(1);
    // The other three are wide-web only.
    expect(row.match(/tab === 'FOR_YOU' && isWideWeb/g)).toHaveLength(3);
    // And genre, the one filter Catch up shares, keeps its own button on that tab in both
    // registers — which is why it is not simply `isWideWeb` like the three above.
    expect(row).toContain("genreOptions.length > 0 && (tab === 'CATCH_UP' || isWideWeb)");
    // So, derived from those four gates: on phone Recommended one button renders, on wide-web
    // Recommended four (genre by its `isWideWeb` arm, plus the three), and on Catch up one (genre).
    // One is the number this step is about.
    expect(row.match(/isWideWeb/g)).toHaveLength(5);
  });

  test('the phone trigger is the only one that carries a count', () => {
    expect(row).toContain("{activeForYouFilterCount === 0 ? 'Filters' : `Filters (${activeForYouFilterCount})`}");
  });
});

describe('the count on that button means "narrowed", not "changed"', () => {
  test('it is derived from the filters that can hide a row', () => {
    // Not from "every control off its default". The distinction is the whole claim: the badge tells
    // the user something has been hidden, so counting the sort — which reorders and never shortens
    // — would make it say something untrue. `clearFilters` already draws the line in the same
    // place, and these two must not disagree about which controls filter.
    expect(code).toContain('const activeForYouFilterCount = activeForYouFilters.filter((label) => label !== null).length;');
  });

  test('and that list is the three narrowing controls, sort not among them', () => {
    const literal = code.slice(code.indexOf('const activeForYouFilters = ['), code.indexOf('const activeForYouFilterCount'));
    // Genre, type, length. Three — so the badge reads 0..3, and `Filters (4)` is unreachable.
    expect(literal.match(/\? null :/g)).toHaveLength(3);
    expect(literal).toContain('selectedGenres.length === 0');
    expect(literal).toContain("typeFilter === 'ALL'");
    expect(literal).toContain('minEpisodes === 0');
    expect(literal).not.toContain('sortMode');
  });
});

describe('neither register renders a filter control the other does not', () => {
  // Step 1 extracted four components so the wide register's four dialogs and the phone sheet render
  // the same control rather than two copies. A copy is how one register ends up offering an option
  // the other does not — the drift 30a was about, one layer up.
  const controls = ['GenreFilterControl', 'SortFilterControl', 'TypeFilterControl', 'LengthFilterControl'];

  test.each(controls)('%s is defined once and used twice', (name) => {
    expect(code.match(new RegExp(`function ${name}\\(`, 'g'))).toHaveLength(1);
    // Once in its own dialog, once in the phone sheet. A third use is fine in principle, but it
    // would mean a third register, which is worth noticing rather than absorbing.
    expect(code.match(new RegExp(`<${name}`, 'g'))).toHaveLength(2);
  });

  test('no radio group or checkbox row is written inline any more', () => {
    // The four controls own every one of these now. An inline `RadioButton.Item` outside them is a
    // fifth copy being born, which is what the extraction was for.
    const firstControl = code.indexOf('function GenreFilterControl');
    expect(firstControl).toBeGreaterThan(-1);
    const screen = code.slice(0, firstControl);
    expect(screen).not.toContain('<RadioButton.Item');
    expect(screen).not.toContain('<Checkbox.Item');
  });
});
