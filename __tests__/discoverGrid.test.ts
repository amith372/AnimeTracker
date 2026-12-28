// Plan 101 (prd/101, signed 2026-12-28): Discover's wide-web grid was 708px wide at every window
// width above 900px.
//
// **THE DEFECT.** `numColumns` was the constant `const numColumns = isWideWeb ? 6 : 3`, and
// `PosterTile` is rigid (`width: 110, margin: 4`), so a wide-web grid was `6 x 118` = 708px
// left-aligned however wide the window was. On the ~1650px window the user raised it from, roughly
// 900px of the page was space the cards could never reach, and the titles clipped at the same time.
//
// **Two things here are mechanical and the rest is a browser at a window width**, which is the class
// `CLAUDE.md` sends to a user-run check (`CK`). The two are q6 (a):
//
//   1. **Neither grid carries a numeric `numColumns` literal.** The defect's own shape — it goes red
//      if anyone re-hardcodes a count, which is the cheap repair a later session would reach for.
//   2. **Each grid's `key` is derived from the same expression as its `numColumns`.** Constraint 2's
//      bug, and the half **no manual check can see**: the tracked grid keyed on `isWideWeb`, which
//      is correct only while the count is constant per breakpoint. With a derived count that key
//      holds one row shape across every window above 900 — and a FlatList that fails to remount
//      looks like nothing at all.
//
// **Both arms are floors on a FORM, not pins on a count** (`build_plan.md`'s standing lesson): they
// say what may not appear and what must be derived from what, never how many grids there are.
//
// ⚠️ **WHAT A GREEN RUN DOES NOT PROVE.** Nothing here renders — no React renderer is configured in
// this project's Jest setup, which is why every UI test in `__tests__/` reads source. It cannot see
// whether the grid actually fills the window, whether the column count falls as the window narrows,
// whether paging still fires, or whether `alignSelf: 'center'` centres a FlatList's content
// container on react-native-web. **`CK` is what confirms all four.**
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const SCREEN = 'app/(tabs)/discover.tsx';

/** Source with comment lines stripped, so prose *about* the defect is never read as the defect.
 * A guard rather than something a current comment requires — see the arm that proves it, and the
 * first draft's false claim recorded there. The comments in that screen discuss `numColumns` and
 * both grids' keys at length, so a sentence that quotes one is a single edit away. */
const code = (text: string): string =>
  text
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
    .join('\n');

/** Every `numColumns={...}` in the screen, as the text between the braces. Brace-matched rather
 * than read to the first `}`, so an expression containing one of its own cannot end it early. */
function numColumnsValues(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(/numColumns=\{/g)) {
    let depth = 0;
    const open = m.index! + m[0].length - 1;
    for (let i = open; i < source.length; i++) {
      if (source[i] === '{') depth++;
      else if (source[i] === '}' && --depth === 0) {
        out.push(source.slice(open + 1, i));
        break;
      }
    }
  }
  return out;
}

/** The same, for `key={...}` on a FlatList. A `keyExtractor` is a different prop and is not matched:
 * the pattern requires the `key` to start an attribute, so `keyExtractor={` cannot satisfy it. */
function flatListKeys(source: string): string[] {
  const out: string[] = [];
  for (const m of source.matchAll(/\skey=\{/g)) {
    let depth = 0;
    const open = m.index! + m[0].length - 1;
    for (let i = open; i < source.length; i++) {
      if (source[i] === '{') depth++;
      else if (source[i] === '}' && --depth === 0) {
        out.push(source.slice(open + 1, i));
        break;
      }
    }
  }
  return out;
}

/** The expression a `const` in the screen is bound to, or null if there is no such binding. Used to
 * follow `numColumns={columns}` back to what `columns` actually is. */
function binding(source: string, name: string): string | null {
  const m = new RegExp(`\\bconst ${name}\\s*=\\s*`).exec(source);
  if (m === null) return null;
  const start = m.index + m[0].length;
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') depth--;
    else if (c === ';' && depth === 0) return source.slice(start, i);
  }
  return source.slice(start);
}

/** `value` plus every expression reachable from it **while the expression is a bare identifier** —
 * `columns`, then `isWideWeb ? gridColumns : 3`, and no further. This is the chain the literal ban
 * below is applied to, and it stops where it does on purpose: following identifiers *inside* an
 * expression reaches `WEB_GRID_PADDING`, whose binding is the number 4, and a ban on literals would
 * then fire on the padding constant rather than on a column count.
 *
 * ⚠️ **The first draft did not walk this at all** and a mutation proved it: reading
 * `numColumns={columns}` alone, putting the literal back one line away — `const columns = isWideWeb
 * ? 6 : 3` — passed every assertion in this file. A rule about a prop has to be a rule about what
 * the prop resolves to. */
function chain(source: string, value: string, depth = 4): string[] {
  const out = [value];
  let current = value.trim();
  for (let i = 0; i < depth && /^[A-Za-z_$][\w$]*$/.test(current); i++) {
    const next = binding(source, current);
    if (next === null) break;
    out.push(next);
    current = next.trim();
  }
  return out;
}

/** Whether `expr` reaches the column arithmetic, following the `const` bindings of every identifier
 * in it. Separate from `chain` because the two questions want different walks: *does a literal
 * appear in what this prop is* is a question about the direct chain, where *is any of this measured*
 * is a question about everything it depends on. Naming the function rather than a number is what
 * keeps the assertion a rule about form — any arithmetic over a measured width satisfies it. */
function reachesMeasurement(source: string, expr: string, depth = 3): boolean {
  if (expr.includes('gridColumnsForCards')) return true;
  if (depth === 0) return false;
  for (const id of expr.match(/[A-Za-z_$][\w$]*/g) ?? []) {
    const bound = binding(source, id);
    if (bound !== null && reachesMeasurement(source, bound, depth - 1)) return true;
  }
  return false;
}

describe('the instrument reads the screen at all', () => {
  // Non-vacuity before either arm, because both are assertions about a set: if the read or the
  // comment stripper stopped working, an empty set would satisfy every `every()` below.
  // A FLOOR, not a pin — this screen has two grids today and a third would not make it red.
  it('finds both grids', () => {
    const source = code(read(SCREEN));
    expect(numColumnsValues(source).length).toBeGreaterThanOrEqual(2);
    expect(flatListKeys(source).length).toBeGreaterThanOrEqual(2);
  });

  // The stripper proved against a fixture rather than against this screen's own prose, which is the
  // honest version of a claim a first draft got wrong: it asserted that the screen quotes the
  // retired `isWideWeb ? 6 : 3` in a comment and that stripping removes it, and the screen does not
  // quote it — the comment there names the retired form in words. **So the stripper is a guard, not
  // a thing any current comment requires**, and saying otherwise would have been a false claim about
  // a mechanism in a test written to catch false claims about mechanisms. It still earns its place:
  // the comments in that file discuss `numColumns` and keys at length, and a future sentence that
  // quotes a prop is one edit away.
  it('the comment stripper removes a prop written in prose', () => {
    expect(code('// numColumns={6}\nconst real = 1;')).not.toContain('numColumns');
    expect(code('  // key={isWideWeb ? 1 : 2}\nconst real = 1;')).not.toContain('key=');
    expect(code('const real = 1;')).toContain('const real = 1;');
  });
});

describe('arm 1: no grid takes a hardcoded column count on wide web', () => {
  // The defect's own shape. `isWideWeb ? 6 : 3` was the whole bug: a literal above the breakpoint
  // cannot respond to a window, and `floor()`-ing a measured width is the only thing that can.
  //
  // The MOBILE literal is deliberately still allowed and must be: `prd/101` section 4 puts the
  // narrow grid explicitly out of scope, where 3 fixed columns of 110px tiles is the design. So the
  // rule is about the wide branch, which is why it is phrased as "no bare number and no conditional
  // whose true-branch is a number" rather than "no digits anywhere".
  it('every numColumns resolves to a measurement, with no literal anywhere in the chain', () => {
    const source = code(read(SCREEN));
    const values = numColumnsValues(source).map((v) => v.trim());
    for (const value of values) {
      // The value itself is a name, so the arm cannot be satisfied by deleting the prop. `columns`
      // is that name today; the assertion is that it IS a name, not that it is this one.
      expect(value).toMatch(/^[A-Za-z_$][\w$]*$/);
      const hops = chain(source, value);
      for (const hop of hops) {
        // A bare literal — `numColumns={6}`, or `const columns = 6`.
        expect(hop.trim()).not.toMatch(/^\d+$/);
        // A breakpoint ternary whose wide branch is a literal — `isWideWeb ? 6 : 3`, which is the
        // exact form this plan removed, at whatever remove from the prop it is written.
        expect(hop).not.toMatch(/\?\s*\d+/);
      }
      // And what it resolves to was measured. This is the half that catches a literal hidden behind
      // a name — `isWideWeb ? SIX : 3` passes the two bans above and fails here.
      expect(reachesMeasurement(source, hops[hops.length - 1])).toBe(true);
    }
  });
});

describe('arm 2: a grid keys on its own column count', () => {
  // Constraint 2, and the bug a person cannot see. A FlatList whose numColumns changes must change
  // `key` with it or it keeps its old row shape; the tracked grid keyed on `isWideWeb ? 'tracked-wide'
  // : 'tracked'`, which distinguishes the two BREAKPOINTS and not the counts within one. Every
  // window above 900 shared one key, so the grid would have held whatever shape it first mounted
  // with — and a remount that does not happen produces no symptom to notice.
  it('every FlatList key is the same expression as that grid numColumns', () => {
    const source = code(read(SCREEN));
    const counts = numColumnsValues(source).map((v) => v.trim());
    const keys = flatListKeys(source).map((v) => v.trim());
    // One key per grid, so the two lists are the same length and can be compared pairwise. If a
    // FlatList ever lacks a key this goes red, which is the right answer: an underived key and an
    // absent one have the same consequence.
    expect(keys).toHaveLength(counts.length);
    expect(keys).toEqual(counts);
    // The specific retired form, named so a reader knows what this arm is about. A key that names
    // the breakpoint is the failure; a key that names the count is the fix.
    for (const key of keys) expect(key).not.toContain('isWideWeb');
  });
});
