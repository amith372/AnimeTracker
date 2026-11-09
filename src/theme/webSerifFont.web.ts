// The web-only serif, on the one platform that draws it — plan 33 step 2 / prd/17-font-payload.md.
//
// Web half of the platform split described in webSerifFont.ts (read that one for why the split
// exists at all; this file is the short half). Metro picks this over the `.ts` on web builds.
//
// **One weight, by subpath.** `@expo-google-fonts/shippori-mincho`'s barrel `require()`s all five
// weights at module scope — 42,042.3 KB — so importing one named export from it pulled the family.
// The per-weight directory is its own entry point, typed, and requires only its own .ttf:
// 8,347.3 KB for the one face DESIGN.md's Web Serif Exception actually permits.
import { ShipporiMincho_700Bold } from '@expo-google-fonts/shippori-mincho/700Bold';

/**
 * What the deferred font load adds on web.
 *
 * Shippori Mincho draws in exactly three places, all of them wide-web chrome: the sidebar wordmark,
 * the page-level headlines (Library / Discover / For you) and the Series Detail hero title at
 * >=900px. Never on native, never below the breakpoint, and never for a show's own name — see
 * DESIGN.md's Web Serif Exception and the Title Font Rule above it.
 */
export const webSerifFontsToLoad: Record<string, number> = { ShipporiMincho_700Bold };
