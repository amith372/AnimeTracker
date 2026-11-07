// Reads the client source tree, like __tests__/pressFeedback.test.ts and
// __tests__/sectionLabel.test.ts, because "every screen that lists a series' entries splits them
// the same way" is a property of five call sites at once and no render of one of them holds it.
//
// What it guards (build_plan.md 22c): `groupEntriesByKind` is documented in `src/domain/series.ts`
// and in `DESIGN.md` as the one place that decides the Seasons/Movies split, and it had **one**
// caller. The other four surfaces each did their own thing: `EntryPicker` re-implemented the split
// with two `filter` calls and labelled both halves unconditionally, so a seasons-only show got a
// lone "Seasons" heading there and none on the Detail screen next door — the exact defect plan 13
// had fixed, surviving one component over. `preview.tsx`, `reconcile.tsx` and `new-shows.tsx`
// passed the list flat, so a film rendered between Season 2 and Season 3.
//
// None of that fails a typecheck, and the domain tests next door pass either way, because the
// function was correct the whole time — it just wasn't being called.
//
// It holds a **second** rule over the same five sites as of 2026-10-25
// (prd/12-one-entry-row.md step 1): one expression of "is this entry tracked by story arc". The
// site list is why both live here rather than in a file each — duplicating RENDER_SITES is the
// same drift these tests exist to catch.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/**
 * The five places a series' seasons and films are drawn as a list. Four screens, and the picker
 * component that two more surfaces (the Add dialog, the Detail drop sheet) draw through.
 */
const RENDER_SITES = [
  'app/series/[id].tsx',
  'app/series/preview.tsx',
  'app/reconcile.tsx',
  'app/onboarding/new-shows.tsx',
  'src/components/EntryPicker.tsx',
] as const;

describe('one split, at every site that draws an entry list', () => {
  it.each(RENDER_SITES)('%s groups through the shared helper', (site) => {
    expect(read(site)).toContain('groupEntriesByKind(');
  });

  it.each(RENDER_SITES)('%s suppresses the heading when there is only one half', (site) => {
    // The `groups.length > 1` rule. Written as a comparison against 1 at every site rather than
    // hidden in a component, because an empty half comes back as *no group*, so the count of
    // groups is the whole test for "do these headings mean anything".
    const body = read(site);
    expect(body).toMatch(/(entryGroups|groups)\.length > 1/);
  });

  it('leaves no site numbering a flat list of its own', () => {
    // `numberEntriesByKind` is still exported and still tested — `groupEntriesByKind` runs it per
    // half. But a *caller* outside the domain is a surface that numbered the entries and skipped
    // the grouping, which is exactly the shape all four of these had.
    const callers = RENDER_SITES.filter((site) => read(site).includes('numberEntriesByKind('));
    expect(callers).toEqual([]);
  });

  it('leaves no site re-deciding which entries belong to which half', () => {
    // The two `filter` calls EntryPicker had, and only those: a *filter* on `kind` partitions the
    // list, which is the grouping rule itself restated. Two sites still ask `kind === 'MOVIE'` for
    // something else entirely — whether to print an episode count, since a film has none — and
    // that is a row's business, not a partition, so the pattern is deliberately narrow.
    const deciders = RENDER_SITES.filter((site) => /filter\([^)]*'MOVIE'/.test(read(site)));
    expect(deciders).toEqual([]);
  });

  it('keeps the helper the only thing that names the two halves', () => {
    // The heading strings live in groupEntriesByKind's `label`. A screen hand-typing "Seasons" as
    // a heading is how the two surfaces came to disagree about when to show one.
    const series = read('src/domain/series.ts');
    expect(series).toContain("label: 'Seasons'");
    expect(series).toContain("label: 'Movies'");
    const handTyped = RENDER_SITES.filter((site) => /<SectionLabel[^>]*>\s*Movies/.test(read(site)));
    expect(handTyped).toEqual([]);
  });
});

/**
 * One expression of "is this entry tracked by story arc", at every site that asks.
 *
 * Same shape of defect as the grouping rule above, found the same way (prd/12-one-entry-row.md
 * §1): `src/domain/addChoice.ts` names the question as `isTickableOnAdd`, and `app/reconcile.tsx`
 * asked it again inline as `arcsForMalId(entry.malId) !== undefined`. **The two agreed** — the
 * named one is literally that comparison negated — so nothing was broken and no test could have
 * failed. What it cost is that a change to the predicate would have missed one of the two rows
 * that draw an arc-tracked entry as non-tickable, which is the shape of drift 22c found in the
 * grouping rule after it had already been written down.
 *
 * **Fetching the arcs is a different thing and stays allowed.** `app/series/[id].tsx` needs the
 * list itself to render `ArcListRow`, so its `const arcs = arcsForMalId(...)` is the data, not the
 * question. Only an explicit comparison against `undefined` is the question restated.
 */
describe('one arc predicate, at every site that asks', () => {
  it('leaves no render site comparing arcsForMalId against undefined', () => {
    const askers = RENDER_SITES.filter((site) =>
      /arcsForMalId\([^)]*\)\s*[!=]==\s*undefined/.test(read(site)),
    );
    expect(askers).toEqual([]);
  });

  it('keeps isTickableOnAdd the one place that comparison lives', () => {
    // The predicate's whole body. If this moves or is reworded, the test above guards nothing.
    expect(read('src/domain/addChoice.ts')).toContain('arcsForMalId(entry.malId) === undefined');
  });

  it('has the one shared row going through it', () => {
    // This read 'both rows ... going through it' until step 2, and named reconcile's EntryRow and
    // EntryPicker's PickerRow — the two ~60-line copies. Step 2 merged them into
    // src/components/EntryRow.tsx, so "both copies ask the same way" became "there is one copy",
    // and **this test failed on the merge**, which is the behaviour wanted: the assertion moves
    // with the code rather than being quietly deleted. The row that draws a non-tickable arc entry
    // still has to ask through the named predicate.
    expect(read('src/components/EntryRow.tsx')).toContain('isTickableOnAdd');
  });

  it('leaves no caller drawing a tick row of its own', () => {
    // The other half of the merge: a SquareCheckbox inside a caller is that caller having grown
    // another copy of the row. All three render `EntryRow` instead — reconcile and the picker from
    // step 2, the new-shows checklist from step 3, which adopted it to get the non-tickable arc
    // branch rather than growing a third copy of that branch. (The full shape guard, including
    // Detail's deliberately different sibling row, is step 4's own test.)
    const CALLERS = [
      'app/reconcile.tsx',
      'src/components/EntryPicker.tsx',
      'app/onboarding/new-shows.tsx',
    ] as const;
    const regrown = CALLERS.filter((site) => read(site).includes('<SquareCheckbox'));
    expect(regrown).toEqual([]);
  });

  it('keeps the new-shows bulk action inside the same predicate its rows use', () => {
    // Step 3's second half, and the reason it is not just a rendering change: with the arc row no
    // longer tickable, a "Mark all" that still reached it would add a watched One Piece with an
    // empty arc set. `entriesToMarkWatched` stays arc-agnostic on purpose — reconcile's bulk action
    // goes through markAllEntriesWatched, which fills the arc set server-side — so the narrowing
    // belongs at this call site, in both the write and the count that disables the button.
    const body = read('app/onboarding/new-shows.tsx');
    // Counted as plain occurrences: one narrows the write, one narrows the count.
    expect(body.split('.filter(isTickableOnAdd)').length - 1).toBe(2);
  });
});
