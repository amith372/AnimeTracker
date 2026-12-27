// What plan 33 steps 2 and 3 bought, in executable form — prd/17-font-payload.md.
//
// Two separate properties, and the PRD exists partly because they had been conflated: step 2 took
// 39,070.9 KB of unreachable font weights out of the bundle (download and install size, no effect
// on paint), and step 3 took first paint off the 15,497.9 KB it used to wait for (paint, no effect
// on bundle size). The first half of this file guards the bundle, the "first paint waits on the
// title face" block guards the gate.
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
const ROOT_LAYOUT = 'app/_layout.tsx';
const TITLE_TEXT = 'src/components/SeriesTitleText.tsx';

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
  const declaredFamilies = (): string[] => Object.values(familyMap());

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

/** The identifiers listed inside one of `fonts.ts`'s two load maps, comments stripped. */
function mapEntries(mapName: string): string[] {
  const block = new RegExp(`export const ${mapName} = \\{([\\s\\S]*?)\\n\\};`).exec(read(FONTS));
  expect(block).not.toBeNull();
  return block![1]
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, '').trim().replace(/,$/, ''))
    .filter((line) => line.length > 0);
}

const blockingFaces = (): string[] => mapEntries('blockingFontsToLoad');
const deferredFaces = (): string[] => mapEntries('deferredFontsToLoad');

/** `fontFamilies` as the key -> family-name pairs the styles use. */
function familyMap(): Record<string, string> {
  const block = /export const fontFamilies = \{([\s\S]*?)\n\} as const;/.exec(read(FONTS));
  expect(block).not.toBeNull();
  const out: Record<string, string> = {};
  const pattern = /^\s*([A-Za-z]+): '([A-Za-z0-9_]+)',/gm;
  for (let m = pattern.exec(block![1]); m !== null; m = pattern.exec(block![1])) out[m[1]] = m[2];
  return out;
}

describe('first paint waits on the title face and nothing else', () => {
  // prd/17-font-payload.md decision 1, 2026-11-09: D2's answer re-asked with the byte arithmetic in
  // front of it and confirmed. Blocking on the title face costs 6,780.3 KB before first paint where
  // the body face would cost 370.3 KB — eighteen times less — and the 18x was declined knowingly,
  // because what it buys is a first frame in which a show's name is the plainest text on screen.
  it('the blocking map is the three Zen Kaku Gothic New weights', () => {
    expect(blockingFaces().sort()).toEqual(
      ['ZenKakuGothicNew_500Medium', 'ZenKakuGothicNew_700Bold', 'ZenKakuGothicNew_900Black'].sort(),
    );
  });

  it('the deferred map is the four body weights plus the web serif', () => {
    expect(deferredFaces().sort()).toEqual(
      [
        'PlusJakartaSans_400Regular',
        'PlusJakartaSans_500Medium',
        'PlusJakartaSans_600SemiBold',
        'PlusJakartaSans_700Bold',
        '...webSerifFontsToLoad',
      ].sort(),
    );
  });

  it('every face SeriesTitleText can draw is in the blocking map', () => {
    // This is criterion 4 in executable form, and it reads the component rather than trusting the
    // family names: DESIGN.md's Title Font Rule says any text naming a show renders through
    // SeriesTitleText, so
    // whichever families *it* uses are the ones that must be right at the first frame. A failure
    // here means either the gate was split the wrong way round or the Title Font Rule was broken.
    const families = familyMap();
    const titleSource = read(TITLE_TEXT);
    const used = Object.entries(families)
      .filter(([key]) => titleSource.includes(`fontFamilies.${key}`))
      .map(([, value]) => value);
    expect(used.sort()).toEqual(['ZenKakuGothicNew_500Medium', 'ZenKakuGothicNew_700Bold'].sort());
    for (const face of used) expect(blockingFaces()).toContain(face);
  });

  it('the root layout blocks on one call and not the other', () => {
    // The split is two useFonts calls because useFonts returns one boolean per map — all-or-nothing
    // per call, so this cannot be a flag. What makes it a *split* rather than two loads is that the
    // early return names only the blocking call's flag; destructuring the deferred call is the one
    // step from here back to a gate that waits for everything.
    const layout = codeOf(ROOT_LAYOUT);
    expect(layout).toContain('useFonts(blockingFontsToLoad)');
    expect(layout).toContain('useFonts(deferredFontsToLoad)');
    expect(layout).not.toMatch(/\]\s*=\s*useFonts\(deferredFontsToLoad\)/);
    expect(layout).toContain('if (!titleFontLoaded && !titleFontError)');
  });

  it('there is no single map left to block on', () => {
    // `fontsToLoad` was the one gate, and an export nothing imports is how it comes back.
    expect(codeOf(FONTS)).not.toMatch(/export const fontsToLoad\b/);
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

  it('the web serif is deferred, so native never loads an empty map twice', () => {
    // Not a style point: the deferred map is the one native spreads an empty object into. If the
    // serif were in the blocking map instead, a web first paint would wait 8,347.3 KB for a face
    // that draws three pieces of chrome and no show's name.
    expect(deferredFaces()).toContain('...webSerifFontsToLoad');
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
