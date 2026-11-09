// What plan 33 step 2 bought, in executable form — prd/17-font-payload.md.
//
// The app shipped 24 font weights so that 8 could be drawn. The cause was not carelessness about
// which faces to use: it was that every `@expo-google-fonts` package's generated `index.js`
// `require()`s all of its weights at module scope, so a single named import off the barrel put the
// whole family in the graph, and Metro does not tree-shake it back out. 54,568.8 KB shipped,
// 15,497.9 KB drawn, 39,070.9 KB reachable by no code path in the app.
//
// **Why this is a test.** The fix is eight import statements, and the way it comes undone is one
// import written the way every example online writes it:
//
//     import { ZenKakuGothicNew_700Bold } from '@expo-google-fonts/zen-kaku-gothic-new';
//
// That line works, typechecks, renders identically, and silently puts 11,215.0 KB back. Nothing on
// any screen changes, so no check the user runs can catch it. Same for the platform split: a
// `Platform.OS === 'web'` conditional around the serif looks like it keeps the family off native
// and does not — that exact mistake is what this step removed.
//
// Every figure and every expected name below is read off prd/17-font-payload.md's measurement table
// and DESIGN.md's type rules, not off what the implementation produced, per this repo's standing
// rule.
/// <reference types="node" />
import { readdirSync, readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

/**
 * A file with its comments removed, for the assertions that are about what a module *does*.
 *
 * Needed because these modules explain at length what they no longer do: `fonts.ts`'s comment names
 * the `Platform.OS === 'web'` conditional it replaced and `webSerifFont.ts`'s names the package it
 * deliberately does not import. Both are worth keeping and both would fail a naive substring check,
 * so the check reads the code. Good enough for these three small files — a comment containing a
 * string literal with `//` in it would confuse this, and none of them has one.
 */
const codeOf = (rel: string): string =>
  read(rel)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

const FONTS = 'src/theme/fonts.ts';
const WEB_SERIF_NATIVE = 'src/theme/webSerifFont.ts';
const WEB_SERIF_WEB = 'src/theme/webSerifFont.web.ts';

/**
 * Every `.ts`/`.tsx` file under src/ and app/, so the barrel assertion covers files added later.
 * A sweep that only looked at the two theme modules would pass while a screen imported a barrel
 * directly, which is exactly the regression shape this file exists for.
 */
function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...sourceFiles(rel));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(rel);
  }
  return out;
}

const allSources = [...sourceFiles('src'), ...sourceFiles('app')];

/** Every `@expo-google-fonts/...` module specifier in the tree, with the file that imports it. */
function fontImports(): Array<{ file: string; specifier: string; name: string }> {
  const found: Array<{ file: string; specifier: string; name: string }> = [];
  for (const file of allSources) {
    const source = read(file);
    const pattern = /import\s*\{\s*([A-Za-z0-9_]+)\s*\}\s*from\s*'(@expo-google-fonts\/[^']+)'/g;
    for (let m = pattern.exec(source); m !== null; m = pattern.exec(source)) {
      found.push({ file, name: m[1], specifier: m[2] });
    }
  }
  return found;
}

// The eight faces the app draws, from prd/17's measurement table and DESIGN.md's rules: three Zen
// Kaku Gothic New (SeriesTitleText's Medium and Bold, plus Black for the login headline and Paper's
// displayLarge), four Plus Jakarta Sans (the body/label typescale), and one Shippori Mincho (the
// Web Serif Exception's three wide-web chrome spots).
const EXPECTED_IMPORTS = [
  { specifier: '@expo-google-fonts/zen-kaku-gothic-new/500Medium', name: 'ZenKakuGothicNew_500Medium' },
  { specifier: '@expo-google-fonts/zen-kaku-gothic-new/700Bold', name: 'ZenKakuGothicNew_700Bold' },
  { specifier: '@expo-google-fonts/zen-kaku-gothic-new/900Black', name: 'ZenKakuGothicNew_900Black' },
  { specifier: '@expo-google-fonts/plus-jakarta-sans/400Regular', name: 'PlusJakartaSans_400Regular' },
  { specifier: '@expo-google-fonts/plus-jakarta-sans/500Medium', name: 'PlusJakartaSans_500Medium' },
  { specifier: '@expo-google-fonts/plus-jakarta-sans/600SemiBold', name: 'PlusJakartaSans_600SemiBold' },
  { specifier: '@expo-google-fonts/plus-jakarta-sans/700Bold', name: 'PlusJakartaSans_700Bold' },
  { specifier: '@expo-google-fonts/shippori-mincho/700Bold', name: 'ShipporiMincho_700Bold' },
];

describe('no font arrives by the barrel', () => {
  it('every @expo-google-fonts import names one weight directory', () => {
    // A barrel specifier has one segment after the scope (`@expo-google-fonts/<family>`); a weight
    // specifier has two (`@expo-google-fonts/<family>/<Weight>`). The second is the whole fix, and
    // the first is what 39,070.9 KB of dead weight came in through.
    for (const { file, specifier } of fontImports()) {
      expect({ file, specifier }).toMatchObject({
        specifier: expect.stringMatching(/^@expo-google-fonts\/[a-z0-9-]+\/[A-Za-z0-9_]+$/),
      });
    }
  });

  it('the imports are exactly the eight faces the app draws', () => {
    // Both directions matter. A ninth import is a face nothing names (dead weight, which is what
    // ShipporiMincho_800ExtraBold was until 2026-10-21); a missing one is text that silently falls
    // back to the system font on every screen.
    const actual = fontImports()
      .map(({ specifier, name }) => `${name} <- ${specifier}`)
      .sort();
    const expected = EXPECTED_IMPORTS.map(({ specifier, name }) => `${name} <- ${specifier}`).sort();
    expect(actual).toEqual(expected);
  });

  it('the sweep is reading a real tree', () => {
    // A walk that silently returned nothing would make every assertion above vacuous.
    expect(allSources.length).toBeGreaterThan(50);
    expect(allSources).toContain(FONTS);
  });
});

describe('the family names and the loaded faces are one-to-one', () => {
  /** The right-hand sides of `fontFamilies` — the strings styles pass to `fontFamily`. */
  function declaredFamilies(): string[] {
    const block = /export const fontFamilies = \{([\s\S]*?)\n\} as const;/.exec(read(FONTS));
    expect(block).not.toBeNull();
    const names: string[] = [];
    const pattern = /^\s*[A-Za-z]+: '([A-Za-z0-9_]+)',/gm;
    for (let m = pattern.exec(block![1]); m !== null; m = pattern.exec(block![1])) names.push(m[1]);
    return names;
  }

  it('every name a style can use is a face that gets loaded, and nothing else is', () => {
    // expo-font registers a face under its export name, so these two sets are the same strings or
    // the app is drawing with a family that was never registered. Eight and eight, from prd/17.
    expect(declaredFamilies().sort()).toEqual(EXPECTED_IMPORTS.map((i) => i.name).sort());
  });

  it('there are eight of them', () => {
    // Derived on paper rather than from the array's length: three display faces, four body faces,
    // one web serif. If this number changes, prd/17's table and DESIGN.md's rules change with it.
    expect(declaredFamilies()).toHaveLength(8);
  });
});

describe('native resolves no Shippori Mincho at all', () => {
  it('only the .web module imports the package', () => {
    // The assertion is about the *import*, not the word: fonts.ts mentions the family in prose and
    // registers 'ShipporiMincho_700Bold' as a family name on both platforms, which is a string and
    // costs nothing. What may not exist on a path native resolves is a reference to the package,
    // because that is what puts 42,042.3 KB of .ttf in the graph.
    const importers = fontImports()
      .filter((i) => i.specifier.startsWith('@expo-google-fonts/shippori-mincho'))
      .map((i) => i.file);
    expect(importers).toEqual([WEB_SERIF_WEB]);
  });

  it('the native half of the split imports nothing', () => {
    expect(codeOf(WEB_SERIF_NATIVE)).not.toContain('@expo-google-fonts');
  });

  it('fonts.ts has no platform conditional, which is what it had instead', () => {
    // The replaced code spread the serif behind `Platform.OS === 'web'` and claimed that kept it out
    // of the native bundle. It kept it out of the native *load*. A conditional cannot remove a
    // module from a bundle — only the resolver can — so a Platform import reappearing here means the
    // split has been undone and the 42 MB is back on native.
    expect(codeOf(FONTS)).not.toContain("from 'react-native'");
    expect(codeOf(FONTS)).not.toContain('Platform.OS');
  });

  it('both halves of the split export the same binding', () => {
    // Metro picks one of these two files by platform and fonts.ts spreads whatever it got, so a
    // rename on one side alone is a web build with no serif or a native build that cannot compile.
    for (const file of [WEB_SERIF_NATIVE, WEB_SERIF_WEB]) {
      expect(read(file)).toContain('export const webSerifFontsToLoad');
    }
    expect(read(FONTS)).toContain('...webSerifFontsToLoad');
  });
});
