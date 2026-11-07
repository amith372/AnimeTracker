// Reads the client source tree, the same way __tests__/noLibraryWipe.test.ts and
// __tests__/sectionLabel.test.ts do, and for the same reason: "nothing in the app is silent under
// a finger" is a property of every call site at once, which no render of one screen can hold.
//
// What it guards: React Native's `Pressable` has **no** default visual feedback. Until 2026-10-22
// all 33 hand-rolled ones were bare — zero `android_ripple`, zero `({ pressed })` style callbacks,
// zero `TouchableOpacity` — and the only feedback mechanism in the tree was `useHover`, which its
// own first line calls a no-op off web. `DESIGN.md`'s interaction rule already said otherwise, so
// the document asserted a native story the code did not have.
//
// The regression is silent in the most literal sense: a new `Pressable` with a plain style object
// compiles, typechecks, renders correctly and simply does nothing when touched.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');

function screenSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (entry.name.endsWith('.tsx')) out.push([rel, readFileSync(join(repoRoot, rel), 'utf8')]);
    }
  };
  walk('src');
  walk('app');
  return out;
}

/**
 * The opening tag of every `<Pressable`, as [file, line, tag] triples.
 *
 * Scans to the first `>` at brace depth zero rather than regex-matching the whole element: a
 * `style={({ pressed }) => [...]}` prop contains both braces and `>`, so anything simpler either
 * stops inside the callback or runs past the end of the tag.
 */
function pressableTags(): Array<[string, number, string]> {
  const out: Array<[string, number, string]> = [];
  for (const [path, body] of screenSourceFiles()) {
    for (let at = body.indexOf('<Pressable'); at !== -1; at = body.indexOf('<Pressable', at + 1)) {
      let depth = 0;
      let end = at;
      while (end < body.length) {
        const c = body[end];
        if (c === '{') depth += 1;
        else if (c === '}') depth -= 1;
        else if (c === '>' && depth === 0) break;
        end += 1;
      }
      out.push([path, body.slice(0, at).split('\n').length, body.slice(at, end)]);
    }
  }
  return out;
}

const tags = pressableTags();

describe('nothing is silent under a finger', () => {
  test('finds the Pressables at all', () => {
    // Guards the assertions below: an empty scan would make them vacuously true. 33 as of this
    // step; the floor is deliberately loose, since the count moves with ordinary screen work.
    expect(tags.length).toBeGreaterThan(25);
  });

  test('every hand-rolled Pressable has a pressed style', () => {
    // The one exception is SquareCheckbox's own onPress branch, which no screen reaches — the
    // component's header comment says so and build_plan.md's 22g owns deleting it. Giving dead
    // code feedback would only make it look live.
    const silent = tags
      .filter(([, , tag]) => !tag.includes('({ pressed })'))
      .map(([path, line]) => `${path}:${line}`);
    expect(silent).toEqual(['src/components/SquareCheckbox.tsx:41']);
  });

  test('the feedback is the style callback, never android_ripple', () => {
    // plan 19 item 21 puts `removeClippedSubviews` on the phone Library list, and a ripple drawn
    // into a detached native view is the known bad pairing. Stated here because the reason lives
    // in a plan the next reader has no cause to open.
    const rippled = screenSourceFiles()
      .filter(([, body]) => body.includes('android_ripple'))
      .map(([path]) => path);
    expect(rippled).toEqual([]);
  });

  test('both treatments come from the one hook, not from per-screen copies', () => {
    // The point of the hook is that `hoverWash` and 0.92 are decided once. A screen hand-typing
    // either into a pressed style is the drift starting again.
    const hook = readFileSync(join(repoRoot, 'src/hooks/usePressFeedback.ts'), 'utf8');
    expect(hook).toContain('colors.hoverWash');
    expect(hook).toContain('opacity: 0.92');
  });
});
