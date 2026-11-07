// Reads the client source tree, the same way __tests__/pressFeedback.test.ts and
// __tests__/entryKindGroups.test.ts do, and for the same reason: "there is one tickable entry row"
// is a property of every file that could draw a second one, which no render of the one that exists
// can hold.
//
// What it guards (prd/12-one-entry-row.md step 4). Step 2 merged `app/reconcile.tsx`'s `EntryRow`
// and `src/components/EntryPicker.tsx`'s `PickerRow` — the same ~60 lines twice, which is the
// over-engineering audit's finding 3 — into `src/components/EntryRow.tsx`, and step 3 gave
// `app/onboarding/new-shows.tsx` the same row. **None of that is load-bearing for a typecheck.** A
// fourth surface can hand-roll `Pressable` + `SquareCheckbox` + `accessibilityRole="checkbox"`
// tomorrow, and it will compile, render correctly and look right — which is exactly how the second
// copy came about, with `EntryPicker`'s own header recording that it was "copied from
// app/reconcile.tsx's EntryRow".
//
// **Division of labour with `__tests__/entryKindGroups.test.ts`**, which reads the same files:
// that one holds the two *rules* — one Seasons/Movies split, one arc predicate — over the five
// named render sites, which is where each actually drifted. This one holds the row's *shape*, over
// the whole tree rather than a list of sites, and the two shapes PRD 12 §5 keeps out of the shared
// component on purpose.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/** Plain occurrences of a literal, for the counts that distinguish Detail's three row styles. */
const occurrences = (body: string, literal: string): number => body.split(literal).length - 1;

/** Every file under `src/` and `app/` with one of these extensions, as [path, body] pairs. */
function sourceFiles(suffixes: readonly string[]): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (suffixes.some((suffix) => entry.name.endsWith(suffix))) out.push([rel, read(rel)]);
    }
  };
  walk('src');
  walk('app');
  return out;
}

interface PressableElement {
  path: string;
  line: number;
  /** The opening tag, which is where the role lives. */
  tag: string;
  /** Everything between that tag and its matching close, which is where a checkbox lives. */
  children: string;
}

/**
 * Every `<Pressable …>…</Pressable>` in the tree, split into its opening tag and its children.
 *
 * The tag is scanned to the first `>` at brace depth zero, exactly as `pressFeedback.test.ts` does
 * and for the same reason: a `style={({ pressed }) => [...]}` prop holds both braces and a `>`, so
 * anything simpler stops inside the callback. The children are then taken to the *matching* close,
 * counting further opens, so a nested row is attributed to the inner element rather than swallowed
 * by the outer one. A self-closing `<Pressable … />` gets no children at all rather than
 * everything up to the next unrelated close tag — it cannot be a row, having nothing inside it.
 */
function pressableElements(): PressableElement[] {
  const out: PressableElement[] = [];
  for (const [path, body] of sourceFiles(['.tsx'])) {
    for (let at = body.indexOf('<Pressable'); at !== -1; at = body.indexOf('<Pressable', at + 1)) {
      let depth = 0;
      let tagEnd = at;
      while (tagEnd < body.length) {
        const c = body[tagEnd];
        if (c === '{') depth += 1;
        else if (c === '}') depth -= 1;
        else if (c === '>' && depth === 0) break;
        tagEnd += 1;
      }
      const tag = body.slice(at, tagEnd);
      const line = body.slice(0, at).split('\n').length;
      if (body[tagEnd - 1] === '/') {
        out.push({ path, line, tag, children: '' });
        continue;
      }
      let open = 1;
      let scan = tagEnd + 1;
      while (scan < body.length && open > 0) {
        const nextOpen = body.indexOf('<Pressable', scan);
        const nextClose = body.indexOf('</Pressable>', scan);
        if (nextClose === -1) break;
        if (nextOpen !== -1 && nextOpen < nextClose) {
          open += 1;
          scan = nextOpen + '<Pressable'.length;
        } else {
          open -= 1;
          scan = nextClose + '</Pressable>'.length;
        }
      }
      out.push({ path, line, tag, children: body.slice(tagEnd, scan) });
    }
  }
  return out;
}

const pressables = pressableElements();

/** The row shape itself: a press area with a checkbox inside it. */
const rowShapes = pressables.filter((el) => el.children.includes('<SquareCheckbox'));

describe('one tickable row shape, plus the two exceptions that are named', () => {
  test('the shape exists three times, in two files', () => {
    // Derived from prd/12-one-entry-row.md §1's table of five surfaces and §5's two exclusions,
    // not from a grep over the tree: `reconcile.tsx`, `EntryPicker.tsx` and `new-shows.tsx` all
    // draw the shared row, so the shape exists **once** for the three of them; `preview.tsx` has
    // no tick and no checkbox at all, so none; and Series Detail is excluded permanently and has
    // **two** of its own — the tick target at the head of its sibling row, and `ArcListRow`'s one
    // row per story arc, which holds no other control and so can be a single `Pressable` outright.
    // 1 + 0 + 2, over two files.
    //
    // A third copy is what this counts, and it fails whichever way one arrives: a new file in the
    // map, or a third shape inside Detail.
    const byFile: Record<string, number> = {};
    for (const el of rowShapes) byFile[el.path] = (byFile[el.path] ?? 0) + 1;
    expect(byFile).toEqual({
      'src/components/EntryRow.tsx': 1,
      'app/series/[id].tsx': 2,
    });
  });

  test('every one of them is a checkbox, and none of them is a button', () => {
    // `accessibilityRole="checkbox"` is what makes this shape legal on web at all: it is not in
    // react-native-web's `roleComponents` map, so it renders a `div`, where `button` renders a
    // real `<button>` — and HTML forbids interactive content inside one. PRD 12 §6 states it as a
    // constraint and `EntryRow.tsx`'s header says not to "improve" the role; this is the thing
    // that notices if someone does.
    const wrongRole = rowShapes
      .filter((el) => !el.tag.includes('accessibilityRole="checkbox"'))
      .map((el) => `${el.path}:${el.line}`);
    expect(wrongRole).toEqual([]);
  });

  test('no press area in the tree has another button inside it', () => {
    // The `validateDOMNesting` defect, asserted over every `Pressable` rather than over Detail's
    // row alone, because nothing about it is specific to that file: a Paper `IconButton` and a
    // Paper `Button` each render a real `<button>` on web. Folding Detail's siblings into one
    // wrapping `Pressable` — the tidy-looking change PRD 12 §5 exists to refuse — is what this
    // catches, and it would otherwise surface only as a console error on every Detail render.
    expect(pressables.length).toBeGreaterThan(25); // an empty scan would pass the line below
    const nested = pressables
      .filter((el) => /<(IconButton|Button)[\s/>]/.test(el.children))
      .map((el) => `${el.path}:${el.line}`);
    expect(nested).toEqual([]);
  });

  test("Detail's row keeps the tick and the two buttons as siblings", () => {
    const body = read('app/series/[id].tsx');
    // Three uses of the row style, and which is which is the point. Two are **containers** — the
    // entry row and `ArcListRow`'s header, each a plain `View` holding a tick half and an actions
    // half — and the third is an arc row, a single `Pressable` because it carries no other
    // control. A container that became the `Pressable` drops the second count without changing
    // the first.
    expect(occurrences(body, 'styles.entryRow')).toBe(3);
    expect(occurrences(body, '<View style={styles.entryRow}>')).toBe(2);
    // And both of the ⓘ/× groups stay outside the press area, in a `View` of their own.
    expect(occurrences(body, 'styles.entryActions')).toBe(2);
    expect(occurrences(body, '<View style={styles.entryActions}>')).toBe(2);
  });
});

describe('the arc question has one expression in the whole tree', () => {
  test('exactly one file compares arcsForMalId against undefined', () => {
    // `entryKindGroups.test.ts` asserts this of the five render sites, which is where the second
    // expression actually lived — reconcile's inline `!== undefined`, removed by step 1. Here it
    // is asserted of every `.ts` and `.tsx` under `src/` and `app/`, which is where the next one
    // would appear: a repository or a hook restating the predicate is the same drift one layer
    // down, in a file that would be on no list of render sites.
    //
    // **Fetching the arcs stays allowed**, which is why the pattern is the comparison and not the
    // call. `app/series/[id].tsx` needs the list itself to render `ArcListRow`, and
    // `src/repositories/seriesMapping.ts` needs it to fill the arc set a bulk mark writes. Both
    // use the value; neither asks the question.
    const askers = sourceFiles(['.ts', '.tsx'])
      .filter(([, body]) => /arcsForMalId\([^)]*\)\s*[!=]==\s*undefined/.test(body))
      .map(([path]) => path);
    expect(askers).toEqual(['src/domain/addChoice.ts']);
  });
});
