// Two Google Fonts: Zen Kaku Gothic New for display/headline text and anime/show titles (via
// SeriesTitleText, src/components/SeriesTitleText.tsx), Plus Jakarta Sans for body/label/UI text.
// A third font, Shippori Mincho (a Japanese mincho serif), was tried for titles per the original
// design doc but its thin Latin companion glyphs read as hard to read on English titles, so it was
// dropped in favor of a bolder Zen Kaku Gothic New weight instead — see SeriesTitleText. It's back
// as of the web-only design-doc reskin (see useWebLayout.ts), but only for web chrome-level
// headlines (sidebar wordmark, page titles, Series Detail hero title on wide web) — never for
// SeriesTitleText or anything native, so the legibility call above still stands there. It arrives
// through ./webSerifFont, which is a platform split rather than an import — see that file.
//
// **Every weight is imported from its own subpath, and that is load-bearing** — plan 33 step 2 /
// prd/17-font-payload.md. Each `@expo-google-fonts` package's `index.js` is generated and
// `require()`s *every* weight at module scope, so a single named import off the barrel put the whole
// family in the graph: 24 weights at 54,568.8 KB shipped so that the 8 below could be drawn, with
// 39,070.9 KB of it reachable by no code path in the app. Metro does not tree-shake, so nothing
// removed it later. A per-weight directory is its own typed entry point requiring only its own .ttf,
// which is what the eight imports below are.
//
// **If you add a weight, import it the same way** and add it to `fontFamilies` — a face loaded that
// no style names is dead weight (there was one, ShipporiMincho_800ExtraBold, until 2026-10-21), and
// a family name no face is loaded under is text that silently falls back to the system font.
// `__tests__/fontPayload.test.ts` fails on either.
import { ZenKakuGothicNew_500Medium } from '@expo-google-fonts/zen-kaku-gothic-new/500Medium';
import { ZenKakuGothicNew_700Bold } from '@expo-google-fonts/zen-kaku-gothic-new/700Bold';
import { ZenKakuGothicNew_900Black } from '@expo-google-fonts/zen-kaku-gothic-new/900Black';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_500Medium } from '@expo-google-fonts/plus-jakarta-sans/500Medium';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { webSerifFontsToLoad } from './webSerifFont';

/**
 * The faces first paint waits for — plan 33 step 3 / prd/17-font-payload.md decision 1.
 *
 * `app/_layout.tsx` draws nothing until these three resolve, and draws the app without the rest.
 * **It is the title face deliberately, and against the byte arithmetic**: this map is 6,780.3 KB
 * where the deferred one is 370.3 KB on native, so blocking on the body face instead would have the
 * app appear after eighteen times less. What that buys is a first frame in which every anime title
 * renders in the system face while the UI around it is already styled — DESIGN.md's Title Font Rule
 * (any text naming a show renders through SeriesTitleText, never the body font) inverted rather than
 * merely unstyled, with a show's name as the plainest text on screen. That was put to the user with
 * both numbers on 2026-11-09 and declined.
 *
 * So the rule for anything added here: a face `SeriesTitleText` can draw belongs in this map, and
 * everything else belongs in the deferred one. `ZenKakuGothicNew_900Black` is the one exception and
 * is here for a different reason — it is the login screen's own headline, the first type a new user
 * ever sees, and deferring it would make the app's largest single piece of type the one that swaps.
 */
export const blockingFontsToLoad = {
  ZenKakuGothicNew_500Medium,
  ZenKakuGothicNew_700Bold,
  ZenKakuGothicNew_900Black,
};

/**
 * The faces that arrive while the app is already on screen.
 *
 * Loaded by a second `useFonts` call rather than a flag, because `useFonts` returns one boolean for
 * the whole map it was given — all-or-nothing per call, so a partial gate is two calls. Text in
 * these families first paints in the system face and re-renders when they land: on Android an
 * unregistered `fontFamily` falls back, on web the CSS family simply does not resolve, and neither
 * throws. The reflow that follows is the cost of the split and is real — different metrics, so a
 * line can break differently and a row can change height.
 */
export const deferredFontsToLoad = {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  // Web-only, and empty on native — ./webSerifFont is a platform split, so native resolves a module
  // that imports no Shippori Mincho at all. The `Platform.OS === 'web'` conditional this replaced
  // kept the family out of the native *load* while leaving all 42,042.3 KB of it in the native
  // bundle, which is the one thing its comment claimed it did not.
  //
  // Deferred rather than blocking even on web, where it is 8,347.3 KB on its own: it draws only the
  // sidebar wordmark, three page headlines and the wide-web hero title, none of which is a show's
  // name (DESIGN.md's Web Serif Exception), so nothing about the Title Font Rule turns on it.
  ...webSerifFontsToLoad,
};

// Once loaded, a Google Font's family name (usable in a fontFamily style) is exactly its export
// key above — expo-font registers it under that name.
export const fontFamilies = {
  displayBlack: 'ZenKakuGothicNew_900Black',
  displayBold: 'ZenKakuGothicNew_700Bold',
  displayMedium: 'ZenKakuGothicNew_500Medium',
  bodyRegular: 'PlusJakartaSans_400Regular',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemiBold: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
  // Web-only chrome headlines (see the import comment above) — do not use on native. There was a
  // `webSerifExtraBold` (ShipporiMincho_800ExtraBold) here until 2026-10-21, declared and
  // registered but named by no style anywhere in the app; a weight nothing draws is a weight to
  // delete, not to keep in case. Deleting it saved no bytes at the time, because the barrel it came
  // from `require()`d all five weights unconditionally — the subpath imports above are what finally
  // collected that saving, along with the other fifteen dead weights.
  //
  // **This name stays defined on native even though nothing loads the face there**, because the
  // styles that use it (WebSidebar, DetailHeroCard, the three screens' web header titles) live in
  // files native also compiles. It is a string either way; what the platform split removes is the
  // 8,347.3 KB asset, not the name.
  webSerifBold: 'ShipporiMincho_700Bold',
} as const;

/** react-native-paper's configureFonts({ config }) shape — one entry per MD3 typescale variant. */
export const paperFontConfig = {
  displayLarge: { fontFamily: fontFamilies.displayBlack },
  displayMedium: { fontFamily: fontFamilies.displayBold },
  displaySmall: { fontFamily: fontFamilies.displayBold },
  headlineLarge: { fontFamily: fontFamilies.displayBold },
  headlineMedium: { fontFamily: fontFamilies.displayBold },
  headlineSmall: { fontFamily: fontFamilies.displayBold },
  titleLarge: { fontFamily: fontFamilies.bodyBold },
  titleMedium: { fontFamily: fontFamilies.bodyBold },
  titleSmall: { fontFamily: fontFamilies.bodySemiBold },
  labelLarge: { fontFamily: fontFamilies.bodySemiBold },
  labelMedium: { fontFamily: fontFamilies.bodySemiBold },
  labelSmall: { fontFamily: fontFamilies.bodyMedium },
  bodyLarge: { fontFamily: fontFamilies.bodyRegular },
  bodyMedium: { fontFamily: fontFamilies.bodyRegular },
  bodySmall: { fontFamily: fontFamilies.bodyRegular },
};
