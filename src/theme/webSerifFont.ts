// The web-only serif, on the platform that must not ship it — plan 33 step 2 / prd/17-font-payload.md.
//
// Native half of a platform split. Metro resolves `webSerifFont.web.ts` on web and this file
// everywhere else (the same mechanism src/account/malLinkRepository.web.ts already relies on), so
// what this file does *not* import is the whole point: there is no `@expo-google-fonts/shippori-mincho`
// reference on any path a native build resolves, and therefore none of that family in the APK.
//
// **Why a split rather than the runtime guard that was here before.** src/theme/fonts.ts used to
// spread Shippori into `fontsToLoad` behind `Platform.OS === 'web'` and claim that "keeps this out
// of the native bundle". It does not. The `import` was static and unconditional, and Metro does not
// tree-shake, so the whole 42,042.3 KB family sat in the native graph for a face native can never
// draw — the guard only decided whether expo-font *loaded* it. A conditional at runtime cannot
// remove a module from a bundle; only the resolver can, which is what this file is.
//
// The split is deliberately this narrow — one asset map, not a second copy of `fonts.ts`. The PRD's
// decision 2 said `fonts.web.ts` and named its own cost: `fontFamilies` and `paperFontConfig` would
// then exist twice and could diverge silently. Splitting the *asset* instead keeps one definition of
// every family name and one import path for every caller.

/**
 * What the deferred font load adds on web, and nothing on native.
 *
 * Empty rather than absent so `fonts.ts` can spread it unconditionally: a platform branch there
 * would put back the thing this file exists to remove.
 */
export const webSerifFontsToLoad: Record<string, number> = {};
