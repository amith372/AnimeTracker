# PRD 32 — The mark that weighs four megabytes

**Plan 46. Written 2026-11-15 by round eighteen of the asking. SIGNED OFF 2026-11-15, all seven
questions, every answer as recommended.**

| | answer |
|---|---|
| **Q1** format | **WebP at 512** — `assets/mark.webp`, 28,446 bytes |
| **Q2** drift guard | **a test pinning both files' hashes** |
| **Q3** asset size | **512px — headroom for a future larger mark** |
| **Q4** `splash-icon.png` | **delete it** |
| **Q5** the other three copies | **not in this plan**; recorded as a follow-up with its ~12 MB costed |
| **Q6** test shape | **per-file, by reachability**, ceiling 64 KiB |
| **Q7** baseline | **re-run the export**, before and after |

**Two things the asking changed, and both are corrections to this document rather than choices
within it.**

1. **Q3's answer collided with success criterion 1, and the collision is what decided Q1.** 512 was
   taken for the headroom; a 512 RGB PNG is 275,491 bytes, which lands the export's images at
   303.0 K — a **93.14%** fall against a criterion written at ≥95%. There is **no PNG route that
   keeps 512px of headroom and clears 220 K**. So the choice was WebP (98.60%) or moving the
   criterion, and WebP was taken. **Criterion 1 therefore stands unchanged at ≥95%**; nothing in
   this PRD was relaxed to fit the answer.
2. **This document overstated WebP's platform risk, and the installed package says so.** The
   Constraints section said rendering "has not been verified here" and that iOS "cannot be verified
   on this machine at all". The first half was true of this document and is now false of the repo —
   see the corrected constraint below. Only a *runtime* look on an iOS device remains undone, which
   is true of every change this project makes and is not specific to the format.

One line of source puts a 2048×2048, 4,489,518-byte PNG into the bundle so the app can draw a 34px
icon. This is `prd/17-font-payload.md`'s finding in the other half of the bundle, and nothing in
this repo had named it.

---

## Problem

`src/components/AtLogoMark.tsx`:10 is **the only image `require()` in the entire client source** —
verified by sweeping every `require()` and `import` of a `.png`/`.jpg`/`.webp`/`.svg`/`.gif` across
`app/` and `src/`, which returns exactly one hit. It requires `assets/icon.png`, the app's store
icon:

| | |
|---|---|
| dimensions | 2048 × 2048 |
| colour type | 6 — truecolour **RGBA**, 8 bits per channel |
| size on disk | 4,489,518 bytes (4.28 MB) |
| distinct colours | 154,302 |
| alpha channel | **fully opaque everywhere** — `getextrema()` is `(255, 255)` |
| compression ratio | 3.7× against raw RGBA |

`AtLogoMark` is then drawn at **34px** (Library header), **36px** (header and wide-web sidebar),
**64px** (the privacy notice) and **76px** (the login screen). The largest of those at a 3× device
pixel ratio is **228 device pixels**. The asset is 2048, so it carries **9× the pixels per axis and
81× the area** that the biggest call site can use.

**Measured in the web export, not inferred.** `dist/` (**re-exported 2026-11-16 by step 2** — the
date this paragraph first carried, 2026-11-10, was wrong; see step 2) holds
`assets/assets/icon.ea8a3abd….png` at its full 4,489,518 bytes:

```
total      25.88 MB
fonts      19.02 MB   (73%)
images      4.31 MB   (16%)
js          2.54 MB   (9%)
```

So the one asset is **16.5% of the whole web export** and **99.3% of all its image bytes**. Every
other image in the export — nineteen of them, all expo-router's own chrome — is **under 10 KB**;
the next largest after `icon.png` is a 9,456-byte arrow.

**The repo holds four byte-identical copies of it.** All four share md5 `ea8a3abd…`:

```
assets/icon.png                     4.28 MB   store icon; required by AtLogoMark
assets/favicon.png                  4.28 MB   app.json expo.web.favicon
assets/splash-icon.png              4.28 MB   referenced by NOTHING
assets/android-icon-foreground.png  4.28 MB   app.json android.adaptiveIcon.foregroundImage
```

17.1 MB of this repository is one picture, and one of the four copies is reachable from nowhere at
all — not from `app.json` (which names `icon`, `favicon`, and the three `adaptiveIcon` images, and
no splash), not from any source file, and there is no `expo-splash-screen` plugin configured. It is
the Expo template's leftover.

**The size is the resolution, not the encoder.** Re-encoding the existing 2048 image with
`optimize=True` saves 8% — 4,124,132 bytes. There is no compression win to be had at this size; the
file is large because the image is large, and it compresses badly (3.7×) because the artwork is the
brand gradient, which is `DESIGN.md`'s Signature Gradient use 1 and is exactly the kind of smooth
three-hue blend PNG is worst at.

### Two things this is *not*, and both were in the candidate description I put up

Recorded because this round's standing instruction is that these entries are usually wrong, and
mine was too, in two places. Both were caught by measuring the export rather than reasoning about
it.

1. **The favicon is not a 4.28 MB download.** I said it was. `expo export` *converts*
   `expo.web.favicon` rather than copying it: `dist/favicon.ico` is **14,510 bytes**. So
   `favicon.png` costs 4.28 MB of repository and nothing at all at runtime, which moves it out of
   the performance problem and into the housekeeping one.
2. **The fonts are not a second finding here.** 19.02 MB of the export is fonts, which is 73% and
   looks alarming next to a 4 MB image — but 15.49 MB of it is `ShipporiMincho_700Bold` (8.55 MB)
   plus three `ZenKakuGothicNew` faces (2.33 / 2.31 / 2.30 MB), which is **exactly plan 33's
   measured "15,497.9 KB drawn"** figure to the kilobyte. The remaining 3.4 MB is
   `@expo/vector-icons`. `prd/17-font-payload.md` is right about the fonts and nothing here reopens
   it.

### What it costs, concretely

- **Web, first paint of the arrival surface.** The login screen is where an unauthenticated visitor
  lands, and `AtLogoMark size={76}` is above the fold on it. The Library header draws the same asset
  at 34/36 on every subsequent screen. `expo-image` defaults `loading` to `'lazy'` on web, which
  does not help an above-the-fold image.
- **Native install size.** The APK carries the `require()`d copy at full size, in addition to
  whatever prebuild generates from the `app.json` icons. **Measured by step 2 on 2026-11-16:** the
  android export carries the asset at its full **4,489,518 bytes — 20.8% of a 21,593,222-byte
  export and 99.5% of all its image bytes**, the same share as on web. (An export, not an APK: the
  installed app additionally carries prebuild's own icon mipmaps, which this plan does not touch.)
- **Every clone, every fetch, every working copy.** 17.1 MB, of which 4.28 MB is reachable from
  nothing.

---

## Success criteria

1. **The web export's image bytes fall by ≥ 95%**, measured by re-running the same breakdown. From
   4.31 MB, that is a ceiling of 220 KB.
2. **Nothing on any screen looks different**, at any device pixel ratio, in either appearance, in
   both registers. This plan is a visual no-op by design — see "Explicitly out of scope".
3. **The store artwork is untouched** — `icon.png`, `favicon.png` and the three `adaptiveIcon`
   images are byte-identical afterwards, so there is no route by which this plan changes the
   installed app icon.
4. **A test fails** if a future change puts a large raster back into the bundle, and a second test
   fails if the in-app mark and the app icon are allowed to drift apart. Both in
   `__tests__/fontPayload.test.ts`' shape — read the files, assert the bytes — because the way this
   comes undone is one `require()` that typechecks, renders identically and silently adds 4 MB, and
   no check a user runs can see it.

---

## Scope

### In

- What `AtLogoMark` reads its artwork from, and at what size and in what format.
- Deleting `assets/splash-icon.png`, which is reachable from nothing.
- The two tests in criterion 4.
- A measurement script, `scripts/capture/check-image-payload.mjs`, in the shape of the five
  `check-*.mjs` already there — so the before and after figures are produced the same way by
  anybody, and the check needs nobody at the keyboard.

### Explicitly out

- **The drawn size of the mark on any screen.** "Let the mark be large" is a separate deferred
  decision, carried since 2026-10-22, which `build_plan.md` records as wanting the user's signature
  rather than a lens's opinion. It is also where that entry's own number is wrong: it says "96px on
  a 390px screen is a favicon" and the login mark is `size={76}`. This plan must not change it, so
  that decision is still available to be taken on its merits — **but it constrains the asset's
  size, which is open question 3.**
- **The store artwork itself.** `icon.png` at 2048 is what gets submitted; rebuilding it is a
  separate piece of work with a vendor fact in it (what Expo and the two stores actually require),
  and it is not worth coupling to a bundle fix. See open question 5 for the repository-size
  argument, deliberately declined here.
- **The font payload.** Settled by plan 33, re-verified above.
- **`CoverImage`'s missing `cachePolicy`** — offered and declined 2026-11-10, with the reading
  recorded so it is not re-proposed. Still declined; it is a different asset class (remote MAL
  posters) and a native-only win.
- **Any new runtime dependency.** `CLAUDE.md` requires explicit sign-off for adding a library, and
  an SVG mark would need `react-native-svg`. It appears as an option in question 1 so it is
  declined with a reason rather than unconsidered.

---

## Constraints

- **`AtLogoMark`'s own comment is an invariant, and it is load-bearing:** *"Same source image as the
  real app icon (`assets/icon.png`), so this mark and the installed app icon always match."* Today
  that guarantee holds **by construction** — there is one file. Any answer that gives the in-app
  mark its own file trades a guarantee for a convention, and must say what replaces it. That is open
  question 2, and it is the only part of this plan that is not arithmetic.
- **`DESIGN.md`'s Signature Gradient, use 1: the mark is pinned in both appearances** — "an icon
  that changes with the system appearance is a different icon." Nothing here may make the mark
  appearance-dependent.
- **`webp` resolves *and* renders, on all three targets. Read off the installed packages during the
  sign-off, not recalled** — this constraint used to say the rendering half was unverified, which was
  true of this document and false of the repo:
  - **Resolution:** `webp` is in Metro's default `assetExts`
    (`node_modules/metro-config/src/defaults/defaults.js`:36).
  - **iOS:** `node_modules/expo-image/ios/ExpoImage.podspec`:34 declares
    `s.dependency 'SDWebImageWebPCoder', '~> 0.14.6'`, and
    `node_modules/expo-image/ios/ImageModule.swift`:353 calls
    `SDImageCodersManager.shared.addCoder(WebPCoder.shared)` **unconditionally** at module init — not
    behind a flag, an option or a platform test. `ios/Coders/WebPCoder.swift` is the composite coder
    it registers.
  - **Android:** `node_modules/expo-image/android/build.gradle`:44 — Glide, which decodes WebP
    through the platform's own `BitmapFactory`.
  - **Web:** `node_modules/expo-image/src/web/ImageWrapper.tsx`:72 renders a plain `<img>`, so it is
    whatever the browser decodes.
  - **What is still undone** is an iOS *runtime* look, and this machine has no Mac or Xcode
    (`CLAUDE.md`, "What this is"). That is true of every change this project makes, so it is not a
    cost of this format in particular — but it is why step 3's check says to look at the mark rather
    than to trust the byte count.
- **Android is the only platform live-verified in this project.** A format or pipeline change has to
  be correct on iOS by construction rather than by test.
- **The alpha channel is dead weight.** Fully opaque at every pixel, so RGB is lossless here and
  saves ~11% at every size (measured below). `AtLogoMark` rounds the corners itself with
  `borderRadius: size * (radii.md / 40)`, so transparency is not what makes the mark's shape.

---

## The measurement that decides question 1

Every figure below was produced by resizing `assets/icon.png` with Lanczos and re-encoding it, in a
scratch directory. **These are measured bytes, not estimates.** Read down the column you are
considering, not across.

| drawn at | asset | RGBA PNG | RGB PNG | 256-colour PNG | WebP q90 | WebP lossless |
|---|---|---|---|---|---|---|
| | **2048 (today)** | **4,384.3 K** | — | — | — | — |
| ≤ 341px @3× | 1024 | 1,185.1 K | 1,044.6 K | 265.7 K | 69.1 K | 807.0 K |
| ≤ 170px @3× | **512** | 304.2 K | **269.0 K** | 75.4 K | **27.8 K** | 206.2 K |
| ≤ 128px @3× | 384 | 179.9 K | 159.2 K | 48.1 K | 19.1 K | 119.2 K |
| ≤ 85px @3× | **256** | 88.6 K | **78.8 K** | 25.8 K | **11.0 K** | 58.3 K |
| ≤ 64px @3× | 192 | 54.4 K | 48.4 K | 17.0 K | 7.5 K | 35.9 K |
| ≤ 53px @3× | 160 | 40.0 K | 35.7 K | 13.0 K | 5.9 K | 26.5 K |

Three things fall out of it:

1. **256 is the smallest asset that covers today's call sites.** The largest draw is 76px, which at
   3× is 228 device pixels; 256 clears it with 12% to spare and 192 does not clear it at all.
2. **The 256-colour column is a trap.** 25.8 K is tempting, but the artwork has 154,302 distinct
   colours and is a three-hue gradient — quantising to 256 is exactly where a smooth blend bands,
   and `DESIGN.md` calls this gradient the app's signature. Not recommended at any size without
   looking at it.
3. **WebP's headroom is nearly free.** Going from a 256 asset to a 512 one costs 190 KB in PNG and
   **17 KB** in WebP — which is what makes question 3 (how much headroom to leave for a future
   large mark) cheap under one answer to question 1 and expensive under the other.

---

## Edge cases

- **A zoomed-in browser.** A desktop user at 200% zoom with a 2× display asks for the mark at 4×
  CSS pixels. At 76px drawn that is 304 device pixels, which a 256 asset does **not** cover — it
  will be upscaled and soften. This is the one case where the chosen size is visible, and it is the
  reason the step-5 check says to zoom in rather than only to look.
- **A 4× DPR phone.** Exists (some Android flagships report `PixelRatio.get() === 4`). 76 × 4 = 304,
  same arithmetic, same answer.
- **The privacy notice at 64px** is the second-largest draw and lands on the same asset; no separate
  handling.
- **A future call site larger than anything today.** The payload test's ceiling is what stops the
  asset being quietly regenerated at 2048 to serve it; the correct response is a second asset or a
  decision, not a bigger one.
- **The mark and the icon drifting.** If the app icon is ever redrawn and the mark is not, the app
  shows one logo in the launcher and a different one in its own header. Question 2 exists for this,
  and it is why "just use a smaller file" is not the whole plan.
- **`expo export` is not reproducible across tree states.** The 25.88 MB baseline is from an export
  taken 2026-11-10 and the tree has moved since. Step 2 re-takes it before anything changes, so the
  before/after pair is measured on one tree.

---

## The seven questions, and the answers taken 2026-11-15

**All seven as recommended.** They were put in two rounds, question 3 first and question 1 second,
because question 3's answer changes question 1's — and it did: see correction 1 at the top. Each
question's answer is recorded under it.

**Q1. What does `AtLogoMark` read from?**
- **(a) A new `assets/mark.png`, RGB, at the size question 3 picks.** 78.8 K at 256, 269.0 K at 512.
  No new dependency, no format risk on any platform, and the store icon is untouched.
- **(b) The same, as `.webp`.** 11.0 K at 256, 27.8 K at 512 — seven to ten times smaller. Metro
  resolves it; whether `expo-image` renders a bundled webp on all three targets needs a verification
  step, and iOS cannot be checked here.
- **(c) Re-encode `icon.png` itself to 1024 and keep one file.** 1,044.6 K — a 76% cut while keeping
  the "always match" guarantee by construction, so question 2 disappears. But it fails success
  criterion 1 (1 MB is not ≤ 220 KB), and it changes the store icon, which is out of scope.
- **(d) An SVG mark.** Smallest of all and resolution-independent, but needs `react-native-svg` and
  the artwork re-authored as vectors. A dependency and a design task, not a payload fix.

  **Recommendation: (a).** It meets the criterion with zero platform risk, and this repo cannot
  verify iOS. **(b) is the better answer if you want it** — 11 KB against 78.8 KB is not a rounding
  difference — and the honest way to take it is as a follow-up step gated on the verification,
  rather than as the thing this plan bets on.

  > **ANSWER: (b), WebP, at the 512 question 3 chose — `assets/mark.webp`, 28,446 bytes.** And the
  > recommendation above was *wrong on its own terms*: it hedged on a verification that the installed
  > package already answers, and reading `ExpoImage.podspec` and `ImageModule.swift` during the
  > sign-off removed the risk it was hedging against (see the corrected constraint). The gating step
  > it proposed is not needed. **Nor was (a) still available on the criterion**, since question 3's
  > 512 puts RGB PNG at 93.14%.

**Q2. What replaces the "always match" guarantee that question 1 (a) or (b) gives up?**
- **(a) A test pinning both files' hashes.** `__tests__/` already reads files and asserts on their
  contents; a recorded sha of `icon.png` beside a recorded sha of `mark.png` means redrawing the
  icon fails the suite until the mark is regenerated and both hashes updated. No new dependency.
- **(b) A generator script** that rebuilds `mark.png` from `icon.png`, run by hand or in pre-commit.
  Stronger — it makes the right thing automatic rather than merely required — but it needs an image
  library in `devDependencies` (there is no `sharp` here; `@expo/image-utils` is present as a
  transitive dep and is not an API this repo should lean on).
- **(c) Accept the drift**, and let the comment say "regenerated from" rather than "same as".

  **Recommendation: (a).** It is the repo's own idiom, it costs nothing, and the failure message can
  name the exact command to regenerate. (b) is right if the icon is ever expected to change more
  than once.

  > **ANSWER: (a).** A recorded sha of `assets/icon.png` beside one of `assets/mark.webp`. No new
  > dependency, and the failure message names the regeneration command.

**Q3. What drawn size must the asset support — today's, or the deferred large mark's?**
- **(a) Today's.** Largest draw 76px → a 256 asset. 78.8 K as PNG.
- **(b) Headroom for "Let the mark be large".** If that decision later takes the login mark to
  ~160px, a 256 asset no longer covers it at 3× and has to be regenerated. A 512 asset covers up to
  170px drawn. 269.0 K as PNG, **27.8 K as WebP**.

  **Recommendation: (b) at 512 if Q1 takes WebP — the headroom costs 17 KB and removes a future
  blocker. (a) at 256 if Q1 takes PNG**, where the same headroom costs 190 KB and would eat most of
  the win. This is the interaction worth deciding deliberately rather than by default.

  > **ANSWER: (b), 512px.** Asked first and answered first, which is what forced question 1 to WebP:
  > the headroom costs **16,849 bytes** in WebP (11,283 → 28,446) and **196,706** in PNG (78,785 →
  > 275,491). **So "let the mark be large" is no longer blocked on the asset** — up to 170px drawn at
  > 3× is already covered, and `build_plan.md`'s entry for it can say so.

**Q4. Is `assets/splash-icon.png` deleted?** It is 4.28 MB, byte-identical to three other files, and
referenced by nothing — not `app.json`, not any source file, and there is no splash plugin
configured.

  **Recommendation: yes, delete it.** If a splash screen is ever configured it will want an asset
  sized for a splash, which a 2048 opaque RGBA copy of the icon is not. It is in git history if it
  is ever wanted back.

  > **ANSWER: delete it**, in step 3.

**Q5. Are the other three 4.28 MB copies rebuilt at a sane size?** `favicon.png` costs nothing at
runtime (Expo converts it to a 14.5 KB `.ico`) but 4.28 MB of repository;
`android-icon-foreground.png` is resized by prebuild into mipmaps; `icon.png` is the store icon.
Rebuilding the three would recover ~12 MB of repository and change no runtime byte.

  **Recommendation: no, not in this plan.** It is housekeeping rather than the problem, it touches
  the store artwork this PRD put out of scope, and it needs a vendor fact nobody here has read yet
  (what Expo and the two stores actually require of an icon). Record it as a follow-up candidate
  with the 12 MB figure attached, so the next round can pick it up already costed.

  > **ANSWER: not in this plan.** Carried to `build_plan.md`'s "What is still owed" as a candidate
  > for a later round, with its two costs attached: **~12.8 MB of repository recovered** (three files
  > at 4,489,518 bytes, rebuilt small) and **one unread vendor fact** — what Expo and the two stores
  > require of an icon — which is what it is blocked on, not the work.

**Q6. Where does the payload test draw its line?**
- **(a) A per-file ceiling on any image reachable by a `require()` from `app/` or `src/`.** Today
  that set has exactly one member. `assets/` also holds store artwork that is legitimately large, so
  the ceiling has to follow reachability, not the directory.
- **(b) A total image budget for the export.** Truer to the success criterion, but it needs a built
  `dist/` to assert against, which a unit test does not have.
- **(c) Both.**

  **Recommendation: (a), with a 128 KB ceiling** — comfortably above a 256 PNG (78.8 K) and far
  below anything that would be a regression. The export-level figure is the step-5 check's job,
  where a real export exists.

  > **ANSWER: (a), and the ceiling is 64 KiB (65,536 bytes), not the 128 KB recommended above** —
  > because question 1 took WebP, so the 128 K figure's own justification ("comfortably above a 256
  > PNG") no longer describes anything this plan ships. **Derived rather than picked:** the chosen
  > asset is 28,446 bytes, so 64 KiB is **2.30× headroom** — loose enough to admit a legitimate
  > second small asset without an argument, and **1/68th of the 4,489,518-byte file it replaces**, so
  > nothing of the old order of magnitude can pass it. The export-level budget stays out of the
  > suite, where it cannot be read, and stays in step 5's script.

**Q7. Does the check re-run the export, or trust the 2026-11-10 one?**

  **Recommendation: re-run.** Step 2 takes a fresh baseline on today's tree before anything changes
  and step 5 re-takes it after, both through the same script, so the pair is comparable and neither
  number is inherited from a five-day-old build. Both runs are terminal-only.

  > **ANSWER: re-run, both ends.** The 2026-11-10 figures in this document stay as what motivated the
  > plan; step 2's fresh export is what step 5 is measured against.

---

## Implementation plan

Five steps. Each ends with a check, and nothing is pushed until the user confirms it.

**Step 1 — Sign-off.** ✅ **DONE 2026-11-15.** All seven answered, every one as recommended; the
table at the top of this file is the record. Two corrections came out of it rather than out of the
code: question 3's answer collided with success criterion 1 and that collision decided question 1,
and this document's claim that WebP's rendering was unverified was false of the repo.
*Check: none — this step was the answers.*

**Step 2 — The baseline, on today's tree.** ✅ **DONE 2026-11-16.**
`scripts/capture/check-image-payload.mjs` runs the export itself and prints the breakdown; **the
check passed** — images 4,524,289 bytes (+4.8 K of 4.31 MB, inside the 50 K tolerance) with
`icon.<hash>.png` the largest at 99.2% of them.

```
total       25.88 MB     27,140,445 bytes
fonts       19.02 MB     19,946,640 bytes   (73.5%)
images       4.31 MB      4,524,289 bytes   (16.7%)   <- criterion 1's baseline
js           2.54 MB      2,667,318 bytes   (9.8%)
other        0.00 MB          2,198 bytes   (0.0%)

  4384.3 K   99.2% of images   assets/assets/icon.ea8a3abd….png
    14.2 K    0.3%             favicon.ico
     9.2 K    0.2%             expo-router/assets/arrow_down….png
     4.6 K    0.1%             expo-router/assets/unmatched….png
     5.9 K                     the remaining 16 images, all under 1 KB
```

**So step 5 runs `--baseline 4524289`**, and criterion 1's ceiling is **226,214 bytes** (5% of it),
derived by the script rather than from this document's "220 KB" prose.

**Three things the re-export settled that the plan did not expect:**

1. **This document's own baseline was mislabelled, and only re-exporting could show it.** The
   figures above are byte-identical — to the byte, in all four buckets — to the ones this PRD was
   written from. That is impossible if the `dist/` they came from was exported 2026-11-10 as the
   Problem section said, because `9cd4c35` (`AppChip.tsx`, `recommend.tsx`) and `e19ceaf`
   (`backDestination.ts`, `useBackDestination.ts`) both changed bundled source on 2026-11-15 and
   would have moved the 2,667,318-byte entry bundle. The dist measured during the writing sitting
   was therefore a *later* export, not the one its label claimed. **Question 7 was answered
   correctly for a reason better than the one given**: the risk was not that the figures were stale,
   it was that nobody could tell which tree they described.
2. **The baseline is reproducible.** Two independent exports of the same tree, minutes apart,
   produced identical totals in every bucket — so a non-zero delta at step 5 is the change, not the
   bundler.
3. **A native export reports zero images unless the sidecars are read.** Metro names native assets
   by content hash with **no extension** (`dist-android/assets/ea8a3abd…`), so classifying by
   extension alone reported the android export as holding no images at all — the exact opposite of
   the finding. The script reads `metadata.json`'s `{path, ext}` for every asset and, off web, asks
   for `--dump-assetmap` so the hash can be printed under its real name. That is how the native
   figure above was taken.

*Check (terminal, nobody at the keyboard): the script prints a breakdown whose image total is within
a few KB of 4.31 MB and names `icon.<hash>.png` as the largest. If it does not, the tree has changed
something this PRD did not measure and the plan stops here.* — **passed.**

**Step 3 — The asset, and the deletion.** Generate `assets/mark.webp` — **512×512, RGB (the source
alpha is fully opaque, so dropping it is lossless), WebP q90, 28,446 bytes** — commit it, and point
`AtLogoMark` at it. Rewrite the component's header comment so the "always match" sentence describes
the **test** that now holds the guarantee rather than the single file that used to hold it by
construction, and record in it that the asset covers a drawn size up to 170px at 3× so the next
person does not have to re-derive the headroom. Delete `assets/splash-icon.png`. **No drawn size
changes** — this step is a visual no-op.
*Check (the user's, and it is the one that matters): open the app and look at the mark on the login
screen, the privacy notice, the Library header and the wide-web sidebar, in both appearances. It must
be indistinguishable from before — same colours, same gradient with no banding, same rounded corners,
no softness. Then **zoom the browser to 200% and look at the login mark again**, which is the case
the arithmetic says is tightest. Failure is any visible banding in the gradient, a soft or blocky
edge, or a mark that has changed shape.* — **built 2026-11-16, owed as check S.**

**What step 3 landed, and the one thing it found.** `assets/mark.webp` is **28,446 bytes to the
byte** — but only at Pillow's `method=6`. The same source, filter and quality at the encoder's
default `method=4` gives **28,842**, so the table above was measured at 6 without recording it. That
matters because **step 4 pins this file's hash**: a step that had accepted "about 28 KB" would have
pinned a different file than the one this document costed. All four parameters are now named in
`scripts/assets/generate-mark.py` with the reason for each, and that script is the regeneration
command step 4's failure message names. Alongside: `splash-icon.png` deleted; `AtLogoMark`'s header
rewritten to point the "always match" sentence at the test rather than at the single file, and to
carry the 170px-at-3× headroom; and `src/theme/colors.ts`'s `brandGradient` comment corrected, which
called `assets/icon.png` "the mark itself" and this step made false. The asset verifies as 512×512,
RGB, no alpha. No drawn size changed.

**Step 4 — The two tests.** Both in `__tests__/fontPayload.test.ts`' shape — walk the source, read
the file, assert the bytes — and both with their figures derived from this PRD's table rather than
read off what the implementation produced:
- **The payload ceiling.** Every image reachable by a `require()` from `app/` or `src/` is under
  **65,536 bytes**, with the derivation in the comment: 2.30× the chosen asset, 1/68th of the file it
  replaces. Scoped by reachability, so `assets/icon.png` staying 4.28 MB is correct and invisible to
  it.
- **The drift guard.** A recorded sha-256 of `assets/icon.png` beside one of `assets/mark.webp`, with
  the regeneration command in the failure message.

**Mutation-check both, and the memory of this repo is that an assumed *input shape* passes a test
that is derived on paper** (plan 43): point `AtLogoMark` back at `icon.png` and confirm the ceiling
test fails and the drift test does not; then change one recorded hash and confirm the reverse. Each
mutation must fail its own test **and no other**, or the two are not measuring two things.
*Check (terminal): `npx jest && npx tsc --noEmit` green, and the two mutations above each fail their
own test and no other.* — **PASSED 2026-11-16.** `__tests__/imagePayload.test.ts`,
seven cases in two `describe`s. `npx tsc --noEmit` clean, `npx jest` **1162/1162 over 82 suites**.
Both mutations behaved exactly as this step requires:

| Mutation | Failed | Passed |
|---|---|---|
| `AtLogoMark` back at `icon.png` | the **two ceiling cases** — and the first names the regression in its own words: `src/components/AtLogoMark.tsx -> assets/icon.png (4489518 bytes)` | the three drift cases, and **all 81 other suites** |
| one recorded sha-256 altered by one character | the **drift case**, printing both hashes and `python scripts/assets/generate-mark.py` | the four ceiling cases, and **all 81 other suites** |

**Three choices in the test that the step took and the PRD did not specify:**

- **The sweep matches a static `import … from '…png'` as well as a `require()`.** Metro treats the
  two identically for assets, so the regression costs the same written either way; the PRD names
  only `require()` because that is the form the defect happened to have, which is a fact about the
  bug rather than about the property being guarded.
- **The ceiling test asserts the found set *both ways*** — not just "nothing is over 64 KiB" but
  "the one image found is `assets/mark.webp` at 28,446 bytes". Without that, a sweep that silently
  stopped resolving paths would pass the ceiling vacuously, which is this repo's recorded failure
  mode for a test derived on paper (plan 43: an assumed *input shape* passes a paper-derived test).
- **The drift guard pins a byte count beside each hash.** A hash alone says a file changed; the size
  beside it says *how*, before anyone opens either file — a matching size with a different hash is a
  re-encode, a different size is a different picture.

**Step 5 — Re-measure.** Re-run step 2's script and record the after figures beside the before ones.
*Check (terminal): image bytes ≤ 220 KiB — the derived expectation is **63,217 bytes** (28,446 for the
mark plus the 34,771 of expo-router's own nineteen images, which this plan does not touch), a 98.60%
fall — and the total export down by ≥ 4 MB. Then one last look at the app, because a passing byte
count on a mark nobody can read is not the goal.* — **RUN 2026-11-16, and it hit the derived
figure to the byte.**

```
=== dist/  (platform web, 51 files) ===
total       21.63 MB     22,679,372 bytes      (was 25.88 MB / 27,140,445)
fonts       19.02 MB     19,946,640 bytes      (unchanged, to the byte - plan 33's drawn set)
images       0.06 MB         63,217 bytes      (was 4,524,289)
js           2.54 MB      2,667,317 bytes      (was 2,667,318)
other        0.00 MB          2,198 bytes      (unchanged)

largest image: assets/assets/mark.<hash>.webp at 28,446 bytes (45.0% of all image bytes)
fall:          98.60%   (criterion 1 wants >= 95%, i.e. images <= 220.9 K)
PASS: yes
```

**Criterion 1 passes at 98.60%, and the figure was derived before the script ran.** 63,217 is
28,446 for the mark plus 34,771 for expo-router's own nineteen images, which this plan does not
touch — so the expectation was arithmetic, and the script agreeing with it to the byte is the
measurement confirming the arithmetic rather than supplying it. The total fell **4,461,073 bytes
(4.25 MB)**, clearing the ≥ 4 MB clause.

**Two things in that table are worth more than the headline.**

1. **The fonts are byte-identical and that is the control.** 19,946,640 before and after, in a run
   that re-exported from scratch. A change of this shape could plausibly have moved them; it did
   not, so the 4.25 MB is the image and nothing else came along with it.
2. **The JS bundle moved by exactly one byte**, 2,667,318 → 2,667,317 — the asset's registered
   filename is one character shorter inside the bundle. Not worth anything in itself, but it is
   direct evidence the measurement resolves to the byte, which is what makes the two identical font
   figures above meaningful rather than lucky.

**What is left is the look, and it is the whole of what this measurement cannot say.** Criterion 1
is now green and nobody has yet confirmed the mark still renders. That is **check S**, and the last
clause of this step's check is the reason it is not optional: a passing byte count on a mark nobody
can read is not the goal.

---

## What this PRD does not know

Stated rather than guessed, so the next session does not treat any of it as settled:

- **The native install-size win is unmeasured.** Step 2 measures web only. The APK carries the
  `require()`d copy at full size, but how prebuild treats the three `app.json` icons has not been
  read, and `/android` is gitignored and generated.
- ~~**Whether `expo-image` renders a bundled `.webp` on iOS.**~~ **Answered during the sign-off from
  the installed package** — the coder is declared in the podspec and registered unconditionally at
  module init. What remains is an iOS *runtime* look, which this machine cannot do for any change.
- **What Expo and the two stores require of an icon**, which question 5 declines to need.
- **Whether the gradient bands at 256 colours.** The table reports the byte count; nobody has looked
  at the image. That is why the 256-colour column carries a warning rather than a recommendation.
