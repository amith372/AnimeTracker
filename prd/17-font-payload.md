# PRD 17 — 53 MB of fonts for 15 MB of type, and the spinner in front of it

**Status: all three steps done 2026-11-09, the same day the PRD was written. Neither of the two
checks has been run** — step 2's is an export plus a look at every screen, step 3's is a cold-cache
arrival on both registers, and step 3's is the one that needs a judgment nothing else can make
(whether the reflow as the body face swaps in is acceptable). **This PRD is deleted when those two
clear**, per `build_plan.md`'s standing lesson, not now.
**Plan 33.** Arrived from two entries in `build_plan.md`'s "What is still owed", both deferred with
their reasoning intact and neither scheduled: the `@expo-google-fonts` barrel measurement (made
2026-10-21 by `vercel-react-best-practices`, plan 27 wave A) and **D2**, the font-gate split decided
2026-10-22 from `ui-ux-pro-max`'s reading of `_layout.tsx`. They are one PRD because they are one
file, and the standing lesson from the font work itself is that opening `src/theme/fonts.ts` twice
for two related changes is the thing to avoid.

**Chosen by the user 2026-11-09**, over consent-before-sign-up and the screen-reader fix, on the
argument this document inherits rather than makes: it changes screens, and a change that lands
*after* the 34 remaining gate checks are run invalidates them. That is `build_plan.md`'s standing
lesson "Reviews go before the gate is emptied", applied to a fix rather than a review.

---

## Decisions, 2026-11-09 — this is step 1, and it is done

1. **First paint waits on the title face. D2's answer stands, now with the arithmetic in front of
   it.** The question was re-asked rather than assumed, because the 18× difference in
   bytes-before-paint was not known on 2026-10-22 and is the only thing that could have changed the
   answer. It did not: a first frame in which a show's name is the plainest text on screen is the one
   cost this project is least willing to pay, and `DESIGN.md`:243 is why. **So the blocking call is
   Zen Kaku Gothic New and the deferred call is Plus Jakarta Sans plus, on web, Shippori Mincho.**
   Web's cold first paint goes from 15,497.9 KB to **6,780.3 KB**; option C's 370.3 KB was declined
   knowingly, not overlooked.
   **One consequence to carry into step 3:** 900Black (2,246.6 KB) is in the blocking call even
   though it is not a title face, because it is the same `useFonts` map as the two faces that are.
   Splitting Zen Kaku *within itself* would save a third of the blocking load and is **not** done
   here — it would put the login screen's own headline on the deferred side, which is the first
   screen a new user sees, and that is a design call rather than a loading one.
2. **The web-only Shippori import lives behind a platform split** — a session call, not a question
   put to the user, since nothing about it is visible or outward facing.
   **Step 2 then built something narrower than this decision said, and it is recorded here rather
   than left to be found in the diff.** The decision was `src/theme/fonts.web.ts`, and it named its
   own cost: `fontFamilies` and `paperFontConfig` would exist twice and could diverge silently. What
   was built splits the **asset map only** — `src/theme/webSerifFont.ts` (empty) beside
   `webSerifFont.web.ts` (one subpath import), spread into `fontsToLoad` unconditionally — so
   `fonts.ts` stays the single definition of every family name and every caller keeps one import
   path. Same mechanism (Metro resolves `.web.ts` first, as `malLinkRepository.web.ts` already
   relies on), same property for native, without the duplication the decision had accepted. The
   test pins both halves exporting the same binding, which is the one new failure shape the split
   introduces.
3. **Question 3 needed no decision**, and is recorded as answered so it is not raised again: the
   persisted-query cache and its version segment have nothing to do with fonts, and nothing in this
   plan touches `src/domain/persistedQueries.ts`.

---

## The measurement, remade this sitting

The deferred entry's figures were taken on 2026-10-21 and quoted as ~54 MB / ~15 MB / ~39 MB.
**They are right, and they are now exact.** Every number below is `find -printf '%s'` over
`node_modules/@expo-google-fonts/`, divided by 1024, this machine, 2026-11-09 — not an estimate and
not a re-quote:

| Family | Weights shipped | Weights drawn | Shipped | Drawn | Dead |
|---|---|---|---|---|---|
| Zen Kaku Gothic New | 5 | 3 (500, 700, 900) | 11,215.0 KB | 6,780.3 KB | 4,434.7 KB |
| Plus Jakarta Sans | 14 (7 upright, 7 italic) | 4 (400, 500, 600, 700) | 1,311.5 KB | 370.3 KB | 941.2 KB |
| Shippori Mincho | 5 | 1 (700) | 42,042.3 KB | 8,347.3 KB | 33,695.0 KB |
| **Total** | **24** | **8** | **54,568.8 KB** (53.29 MB) | **15,497.9 KB** (15.14 MB) | **39,070.9 KB** (38.16 MB) |

**The cause, confirmed in the packages rather than inferred.** Each family's `index.js` is generated,
and every weight is a module-scope `require()`:

```js
export const ZenKakuGothicNew_300Light = require('./300Light/ZenKakuGothicNew_300Light.ttf');
export const ZenKakuGothicNew_400Regular = require('./400Regular/ZenKakuGothicNew_400Regular.ttf');
…
```

`src/theme/fonts.ts` imports three named exports from the first barrel and four from the second, and
**Metro does not tree-shake** — a module-scope `require` in a module that is reached is in the graph
whether or not the binding is used. So one named import pulls the family. Shippori Mincho is the
extreme case and the reason this is worth a plan at all: 41 MB of Japanese mincho shipped for one
8 MB weight drawn in three places of web chrome.

**Each weight is separately addressable, and typed.** `node_modules/@expo-google-fonts/<family>/<Weight>/`
holds the `.ttf`, an `index.js` that requires only it, and an `index.d.ts` declaring it — and the
package has **no `exports` field** (`main: index.js` only), so nothing blocks the subpath. Verified in
all three packages:

```js
// @expo-google-fonts/zen-kaku-gothic-new/500Medium/index.js
export const ZenKakuGothicNew_500Medium = require('./ZenKakuGothicNew_500Medium.ttf');
```

So `import { ZenKakuGothicNew_500Medium } from '@expo-google-fonts/zen-kaku-gothic-new/500Medium'` is
one weight, with its type, and nothing else.

---

## What that 38 MB actually costs — and the correction this PRD exists to make

**The deferred entry says the waste is "all behind `_layout.tsx`'s blocking spinner". That is the one
thing in it that is wrong, and it matters because it is what the work would have been judged on.**
The spinner waits on `useFonts(fontsToLoad)`, and `fontsToLoad` names **eight** exports. The other
sixteen weights are never loaded, never fetched by a browser and never read on a device. They are
**download and install weight, not paint-blocking weight.**

Three distinct wins, which the two deferred entries had merged into one:

1. **Subpath requires — about 38.16 MB off the asset graph.** The APK gets smaller and the Render
   static deploy gets smaller. **First paint does not move at all.**
2. **A platform split for Shippori Mincho — a further 8.15 MB off native only.** `fontsToLoad`
   already guards the family with `Platform.OS === 'web'`, and the comment above it claims this
   "keeps this out of the native bundle". **It does not**: the `import` is static and
   unconditional, so the runtime guard decides only whether expo-font *loads* the face. Native today
   ships 41 MB of a font it can never draw. With 1 and 2 together the native font payload goes
   **53.29 MB → 6.99 MB**.
3. **The gate split (D2) — the only one of the three that touches first paint.** On web, a cold cache
   downloads 15,497.9 KB of `.ttf` before the spinner clears. That is the number a user waits on, and
   subpath requires do not reduce it by one byte.

Stating this separation is most of the value of writing this down. "~39 MB" is a true figure about
the bundle; "faster first paint" is a true claim about D2; and the entry as deferred invited a step
that delivered the first and reported the second.

---

## Problem

**Two problems, one file.**

**The bundle.** 24 font files ship so that 8 can be drawn, and 16 of the 24 can never be reached by
any code path in the app. On native the arithmetic is worse than dead weight: the single largest
family in the graph is one the platform is explicitly branched out of loading.

**The paint.** `app/_layout.tsx` returns an `ActivityIndicator` and nothing else until every font
resolves:

```tsx
const [fontsLoaded, fontError] = useFonts(fontsToLoad);
…
if (!fontsLoaded && !fontError) return <View …><ActivityIndicator size="large" /></View>;
```

`ui-ux-pro-max` read this as FOIT taken to its limit — **not invisible text but an invisible
application** — and it is on the critical path for every arrival, including the stranger opening a
share link, who has no account, no stake and no reason to wait. The `fontError` branch is already
correct and stays: a font that fails to load must not cost the app its render.

---

## Success criteria

1. **No font file reaches the bundle that no style can name.** The 16 dead weights are gone from the
   graph, measured on a real export rather than argued from the source.
2. **Native ships no Shippori Mincho at all**, the family being web-only by design and unreachable
   on native by code.
3. **First paint waits on less.** What it still waits on is decision 1's answer, not an assumption of
   this document.
4. **The Title Font Rule stays true at every frame, including the first.** `DESIGN.md`:243 — text
   that names a show never renders in the body face. A first paint where both halves collapse to one
   system face would make the rule false rather than merely unstyled, which is why D2 refused to
   unblock the gate outright and why "show it in the fallback and let it all swap" is not an option
   here.
5. **Nothing about which weights are drawn changes.** The same 8 faces on the same surfaces; this is
   a loading and bundling change, not a type change. A design change to the typescale is a different
   plan with a different reviewer.
6. **A test fails if a barrel import comes back.** The dead weights return the moment someone adds
   `import { X } from '@expo-google-fonts/<family>'`, which is the natural thing to write and what
   every example online shows.

---

## Options

### A. Subpath requires only — leave the gate alone
The bundle fix on its own: `src/theme/fonts.ts` imports each weight from its own subpath, Shippori
moves behind a platform split, the gate keeps blocking on all of it.
**Rejected as the whole of the work**, kept as the half that is certain. It is the entire 38 MB and
none of the paint, and it leaves the file open for a second visit — the thing the same-file lesson
says not to do. But note what it does buy: it is the half with **no visual risk at all**, since what
loads at runtime is unchanged.

### B. Subpath requires + split the gate on the title face (D2 as decided) · **recommended as written, with decision 1 open**
Two `useFonts` calls, because `useFonts` is all-or-nothing per call: one for Zen Kaku Gothic New,
whose resolution gates the render, and one for Plus Jakarta Sans (plus Shippori on web), which the
app does not wait on. Body and label text first-paints in the system face and swaps; titles are right
from the first frame.
**Recommended because it is the decision already taken**, and because criterion 4 is the constraint
that survives every other argument. **But see decision 1: the arithmetic was not in front of D2**,
and it points the other way.

### C. Subpath requires + split the gate on the body face
The inverse: block on Plus Jakarta Sans (370.3 KB, Latin-only) and let Zen Kaku Gothic New
(6,780.3 KB, full Japanese coverage) swap in.
**This is the option with the paint win**, by a factor of 18 on bytes-before-paint. Its cost is that
every anime title on the first frame renders in the system face while the surrounding UI is already
in its real one — so the Title Font Rule does not *collapse* (two faces are still on screen) but
**inverts**: for a few hundred milliseconds the show's name is the plainest text on the screen.
Whether that is acceptable is an aesthetic judgment and the user's, not a session's.

### D. Subset the fonts to the glyphs the app can draw
Zen Kaku Gothic New is 2.2 MB per weight because it carries full Japanese coverage; a Latin subset is
of the order of a few tens of KB. Subsetting all three families would put the entire blocking load
under about 1 MB and make decision 1 almost moot.
**Rejected for this plan, and recorded because it is the biggest prize on the table.** It needs a
subsetting tool in a build this repo does not have, it is a decision about **tofu** — MAL titles can
and do carry Japanese text, and the English-title rule is a preference in the mapping, not a
guarantee about every string that reaches a screen — and it wants its own check on both registers
with Japanese titles deliberately in the library. Three obligations in one step is how a step stops
having a check.

---

## Scope

**In:**
- `src/theme/fonts.ts`: one subpath import per weight, for all three families. Eight imports where
  there are now three statements.
- **A platform split so native carries no Shippori Mincho.** Either a `fonts.web.ts` beside it (the
  mechanism `malLinkRepository.web.ts` already establishes in this repo, and which Metro resolves
  before the `.ts`) or a separate web-only module the web surfaces import. Which one is decision 2.
- **The gate split**, per decision 1: two `useFonts` calls in `app/_layout.tsx`, one blocking and
  one not, with the `fontError` behaviour preserved on both.
- **The false comment.** `src/theme/fonts.ts`'s Shippori import says the `Platform.OS` guard "keeps
  this out of the native bundle". It keeps it out of the runtime *load*. The corrected line says
  which of the two it does, and the subpath comment says why Metro makes the difference.
- **A source-reading test**, in the shape `__tests__/contact.test.ts` and `__tests__/deadCode.test.ts`
  already use here: no `@expo-google-fonts/<family>` import without a weight segment anywhere in
  `src/` or `app/`; every family named in `fontFamilies` has exactly one import behind it; Shippori
  appears in no module that native resolves. Figures derived from this document, per the standing
  rule — the test asserts what the file should say, never what the implementation happened to produce.

**Explicitly out:**
- **Font subsetting.** Option D, with its reasoning. The 38 MB this plan removes is dead weight;
  subsetting trades glyph coverage for bytes and is a different kind of decision.
- **Any change to which weights are drawn, or to the typescale.** Including the tempting one: Zen
  Kaku 900Black is 2,246.6 KB and is named by `displayBlack`, which the login title and Paper's
  `displayLarge` use. Dropping it is a design change and belongs to whoever owns `DESIGN.md`'s type
  rules.
- **The Web Serif Exception's three surfaces.** Shippori keeps drawing exactly where it draws now;
  this plan only stops shipping it where it cannot.
- **`react-native-paper`'s `configureFonts` config.** Untouched. It names family *strings*, and a
  family not yet loaded falls back — which is precisely the mechanism the gate split relies on.
- **Any other `_layout.tsx` concern.** The persister, the Realtime wiring, the error boundary and the
  `isSupabaseConfigured` branch are not in this plan's reach.
- **Measuring the JS bundle.** D2's "~23.8 MB on web" is not reproduced here and is deliberately not
  cited: the font arithmetic above does not add to it, so it is either a different measurement or a
  stale one, and this plan needs neither.

---

## Constraints

- **No new dependency**, and none is needed: subpaths are plain imports and `useFonts` is already
  imported twice over.
- **`useFonts` is all-or-nothing per call.** It returns one boolean for the map it was given, so a
  partial gate is two calls, never a flag. That note travelled with D2 and is the reason this is a
  structural change to the root layout rather than a condition.
- **Both calls' errors must stay non-blocking.** The existing comment — falling back to the system
  font beats never showing the app — is the correct behaviour and applies to the deferred call too.
- **Hooks before the early returns.** `_layout.tsx` already notes that its two early returns must not
  sit between a hook and its component; a second `useFonts` goes with the first, at the top.
- **The blocking face must be the one `SeriesTitleText` uses**, whichever decision 1 picks — or
  criterion 4 is decided by accident. `SeriesTitleText` draws `displayMedium`/`displayBold`
  (Zen Kaku 500/700); `displayBlack` (900) is not a title face, which is what makes it a candidate
  for the non-blocking call even under option B.
- **Metro resolves `.web.ts` before `.ts`**, which is what makes decision 2's first form work, and
  is already load-bearing for `malLinkRepository`.
- **Expected figures are derived on paper.** Every number in this document came from the file sizes
  and the barrel sources above; the step's check re-measures the export rather than trusting them.

---

## Edge cases

- **A font that fails mid-flight.** Two calls means two `fontError`s. Neither may block, and a failure
  in the deferred call must not be reported differently from one in the blocking call — nothing in the
  UI reads either today, and nothing should start.
- **The swap itself, on web.** Text painted in the system face and re-laid out in Plus Jakarta Sans
  reflows: different metrics, so a line can break differently and a row can change height. On a list
  that is a visible jump. It is the cost of every FOUT and is the thing the check has to look at
  rather than reason about.
- **A share page with no session.** The stranger's arrival is the one this most affects and the one
  with the least patience. It draws `SeriesTitleText` titles, so it is also where criterion 4 is most
  visible.
- **A device with the font already cached.** Second and later launches show none of this, which is
  why the check has to be run against a cleared cache on web and a fresh install on native, or it
  will measure nothing.
- **`fontFamily` naming a face that is not loaded yet.** On Android an unregistered family falls back
  to the system face; on web the CSS family simply does not resolve. Both are the intended behaviour
  of the deferred call, and neither throws — but they differ in *which* fallback face appears, so the
  two registers can look different during the swap and that is not a defect.
- **The 900Black login title.** On the first screen a new user sees, under option B it is loaded and
  right; under option C it swaps. Worth looking at directly during the check, since it is the app's
  largest single piece of type.

---

## Open questions

1. **Which face does first paint wait on — the title face (option B / D2) or the body face
   (option C)?** This is the whole of the paint win and it is an aesthetic call.
   **Recommendation: keep D2's answer — block on the title face.** The bytes favour C by 18×, but
   what C spends them on is a first frame where the show's name is the plainest text on screen, and
   the dual-register type contrast is the one thing `DESIGN.md` protects most explicitly. The honest
   version of the trade: B makes the app appear after ~6.8 MB instead of ~15.5 MB on a cold web load;
   C makes it appear after ~0.4 MB and then changes how every title looks a moment later.
2. **Where does the web-only Shippori import live — `src/theme/fonts.web.ts`, or a separate module
   that only the web surfaces import?** **Recommendation: `fonts.web.ts`**, because it is the
   mechanism already in the repo and because it keeps one import path for every caller. The cost is
   that `fonts.ts` and `fonts.web.ts` then both have to define `fontFamilies`, and a divergence
   between them is a silent one — which is what the source-reading test is for.
3. **Is the 24-hour-old-cache case worth anything here?** No, and it is noted only so it is not
   raised later: `PERSISTED_CACHE_VERSION` governs the persisted *library query*, and fonts are not
   in that cache. Nothing in this plan touches `src/domain/persistedQueries.ts`.

---

## Implementation plan

**Step 1 — sign-off.** The three questions above, question 1 being the one that changes the work.
Nothing is written before it. **No check**: this step is a decision.

**Step 2 — the bundle: subpath requires and the native split.** Option A's half, entire. Eight
subpath imports, the platform split from decision 2, the two comment corrections, and the
source-reading test. The gate is untouched by this step, so **nothing about what the user sees
changes** — which is what makes it checkable on its own.
**Check the user runs:** `npx expo export --platform web`, then look at what landed —
`dist/assets/` should hold **8** `.ttf` files, not 24, and the font bytes in it should total about
15.1 MB rather than about 53.3 MB. Then `npx expo start --web`, open the Library, Discover, For you,
Series Detail and the login screen, plus one share link at ≥900px: **every piece of type looks
exactly as it does today**, the sidebar wordmark and the page headlines still in the serif.
**Failure** is any text that has changed face, any missing glyph, a font warning in the Metro or
browser console, or a `dist/assets/` still carrying the dead weights.

**Step 3 — the paint: split the gate.** Two `useFonts` calls per decision 1, `fontError`
non-blocking on both.
**Built 2026-11-09.** `fontsToLoad` is gone, replaced by `blockingFontsToLoad` (the three Zen Kaku
weights, 6,780.3 KB) and `deferredFontsToLoad` (the four body weights plus, on web, the serif).
`app/_layout.tsx` destructures only the blocking call and **deliberately does not destructure the
deferred one** — it is called for its effect, because a `loaded` flag from it has no legitimate
reader and the one illegitimate use is putting it back in the early return. Six more assertions in
`__tests__/fontPayload.test.ts` (15 in all), including the one that makes criterion 4 executable: it
reads `SeriesTitleText` for the families *it* draws and requires each to be in the blocking map, so
the test fails both if the gate is split the wrong way round and if the Title Font Rule is broken.
Proved against a flipped gate rather than written beside the code.
**Check the user runs:** on web, with the cache cleared (a private window, or DevTools' "Disable
cache" with a hard reload), load the app and watch the arrival: **the app must appear before all the
fonts have**, and the text that is still swapping must be the half decision 1 chose to defer. Then
watch one list through the swap and say whether the reflow is acceptable — that judgment is the point
of the check and cannot be made by a test. Then the same on the Android emulator, fresh install.
**Failure** is a spinner that still waits for everything, an anime title that first paints in the
body or system face when decision 1 said it must not, a layout that jumps badly enough to misread, or
a white screen on either register.
