# Android's adaptive icon geometry, and what Expo does with each icon slot — primary-source reading

- **Sources, all four read in full:**
  1. https://developer.android.com/develop/ui/compose/system/icon_design_adaptive — Android's adaptive
     icon **design guidance**. **Three URLs resolve to this one document**, verified by following the
     redirects on 2026-11-16: `/develop/ui/views/launch/icon_design_adaptive` → **301** →
     `/develop/ui/compose/system/icon_design_adaptive`, and
     `/guide/practices/ui_guidelines/icon_design_adaptive` (**the URL Expo's own docs link to**) →
     **301** → the same. Cited below as **[DESIGN]**.
  2. https://developer.android.com/reference/android/graphics/drawable/AdaptiveIconDrawable — the
     **API reference** for the class that renders the thing. Cited below as **[REF]**.
  3. https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/ — Expo's app-icon
     **guide**. Cited below as **[EXPO-GUIDE]**.
  4. https://docs.expo.dev/versions/latest/config/app/ — Expo's **app config reference**. Cited below
     as **[EXPO-CONFIG]**.
- **Also read, as installed source in this repo** (the code that actually consumes the `app.json`
  slots, cited as **[SRC]** with file and line):
  `node_modules/@expo/prebuild-config/build/plugins/icons/withAndroidIcons.js` (**57.0.10**),
  `node_modules/@expo/image-utils/build/Image.js`, `.../build/jimp.js`, `.../build/sharp.js`
  (**0.11.4**), `node_modules/jimp-compact` (**0.16.1**), and
  `node_modules/expo/node_modules/@expo/cli/build/src/export/favicon.js`.
- **Read:** 2026-11-16
- **Each source's own stated date:**
  - **[DESIGN]** — footer, verbatim: `Last updated 2026-11-10 UTC.` HTTP `last-modified: Tue, 10 Nov
    2026 19:28:26 GMT`. The two agree.
  - **[REF]** — footer, verbatim: `Last updated 2026-08-14 UTC.` HTTP `last-modified: Fri, 14 Aug
    2026 21:37:16 GMT`. The two agree. **So [REF] is three months older than [DESIGN]** — which is
    the whole of finding 2.
  - **[EXPO-GUIDE]** — front matter, verbatim: `modificationDate: November 02, 2026`. **No date is
    rendered in the page body**, and the response carries no `Last-Modified` header.
  - **[EXPO-CONFIG]** — **states no date at all.** No "last updated" line in the body, no front
    matter date in the Markdown form, and no `Last-Modified` header (`Cache-Control: public,
    max-age=0, must-revalidate`). Its breadcrumb reads `Reference (v58.0.0)`; **the page does not
    say that number is an SDK version.** So this page's staleness cannot be assessed from the page —
    the same silence `mal-api-v2-fields.md` records for MAL's reference.

**How it was read, and its limitations.**

1. Each page was first read by a `web-fetch` agent. Those reports **located** the facts and are
   cited for nothing: two of them capped quotes at 125 characters by their own rule, and one read
   **[REF]** through a model summary of a truncated tail.
2. Every page was then re-pulled with `curl` and read locally, in the first-party plain-text form
   each site publishes — `developer.android.com/….md.txt` and `docs.expo.dev/….md` (**[EXPO-GUIDE]**
   advertises the latter itself: "This documentation is available as Markdown for AI agents and
   LLMs… append .md to any documentation URL"). **Every quoted string below is those bytes.**
   Sizes: **[DESIGN]** 10,748 B, **[REF]** 68,016 B, **[EXPO-CONFIG]** 52,368 B, **[EXPO-GUIDE]**
   12,069 B.
3. **Every "the page is silent" claim below was produced by a case-insensitive count over the whole
   downloaded file**, not by reading impression, and the counted term is named where it matters.
4. **One limitation that matters.** The `node_modules` findings are what **this machine's installed
   version** does — `@expo/prebuild-config` 57.0.10 with `@expo/image-utils` 0.11.4 and **no
   `sharp-cli` installed** (checked: absent from `node_modules/.bin` and from `npm ls -g`). Finding
   8's second half is environment-dependent and says so.
5. **[EXPO-GUIDE]** and **[EXPO-CONFIG]** each embed a block asking an agent to send feedback to
   Expo. It was ignored, and is recorded here only so a re-read is not surprised by it.

---

## 1. Finding — the canvas is **108 x 108 dp**, and all three sources agree

**[DESIGN]**, under "Design adaptive icons", verbatim:

> - Size all layers to 108x108 dp.

**[REF]**, verbatim:

> - Both foreground and background layers should be sized at 108 x 108 dp.

**[SRC]** agrees numerically: `withAndroidIcons.js:74` — `const ADAPTIVE_BASELINE_PIXEL_SIZE = 108;`
— multiplied by the density scale at `withAndroidIcons.js:364`
(`const iconSizePx = (isAdaptive ? ADAPTIVE_BASELINE_PIXEL_SIZE : LEGACY_BASELINE_PIXEL_SIZE) * scale;`)
over the five buckets declared at `withAndroidIcons.js:51–72` (`mdpi` 1, `hdpi` 1.5, `xhdpi` 2,
`xxhdpi` 3, `xxxhdpi` 4). So Expo emits the adaptive layers at **108, 162, 216, 324 and 432 px**.

**108 dp is settled.** Nothing below disturbs it.

## 2. Finding — the guaranteed-visible region: **Android's two pages print different numbers, 66 and 72, and neither page acknowledges the other**

This is the question the reading was for, and the honest answer is that the vendor contradicts
itself. Both numbers are from developer.android.com; neither is a blog post or a paraphrase.

**[DESIGN]** (newer — 2026-11-10) prints **66**, twice, and the string `72` **does not occur
anywhere in the file**:

> - Use a logo that's at least 48x48 dp. It must not exceed 66x66 dp, because the inner 66x66 dp of
>   the icon appears within the masked viewport.

and in the Figure 4 caption:

> **Figure 4.** Adaptive icons defined using foreground and background layers. The 66x66 *safe zone*
> depicted is the area that is never clipped by a shaped mask defined by an OEM.

**[REF]** (older — 2026-08-14) prints **72**, and the string `66` **does not occur anywhere in the
file**:

> - The inner 72 x 72 dp of the icon appears within the masked viewport.

**The sentence is the same sentence with a different number in it** — "The inner _N_ dp of the icon
appears within the masked viewport" — which is why this is a discrepancy and not two facts about two
things.

**What both pages do agree on** is the margin, and they agree on its wording too:

> **[DESIGN]:** The outer 18 dp on each of the four sides of the layers is reserved for masking and
> to create visual effects such as parallax or pulsing.

> **[REF]:** The outer 18 dp on each of the 4 sides of the layers is reserved for use by the system
> UI surfaces to create interesting visual effects, such as parallax or pulsing.

**The arithmetic does not reconcile them, and that is the point.** 72 + (2 × 18) = 108 exactly;
66 + (2 × 18) = 102, which is 6 dp short of the canvas. So the two numbers cannot both be "the
canvas minus the reserved margin": **72 dp is the full area left after the 18 dp inset, and 66 dp is
a smaller square inside it.** 3 dp per side separates them. **Neither page states that relationship,
neither page mentions the other's number, and neither explains the 3 dp.** That is a silence, and it
is recorded as one rather than resolved — resolving it would need a statement neither page makes.

**What this corrects in the repo, stated precisely.** The assumption on record was "108 dp canvas
with 72 dp guaranteed (18 dp reserved on each side)". That is **not invented and not wrong about its
source** — it is **[REF]** verbatim, including the 18 dp-per-side derivation. What it is, is **the
looser of two numbers the vendor publishes, from the older of the two pages, and from the page that
is not the design guidance**. The number **[DESIGN]** calls the *safe zone* — the term of art, and
the only place either page uses the phrase "safe zone" at all (`safe zone` occurs 0 times in
**[REF]**) — is **66 x 66 dp**. **[DESIGN]** is also the page Expo's own documentation sends you to
(finding 5). A design that keeps its artwork inside 66 dp satisfies both pages; one that fills 72 dp
satisfies only **[REF]**.

## 3. Finding — the safe zone is stated as a **square measurement**, not a circle; **the mask shape varies by OEM, and [DESIGN] says so outright**

**Neither page describes the guaranteed region as a circle, and neither gives a diameter.** Both
state it as an _N_ × _N_ dp area, and **[DESIGN]** names it a "safe zone" (quoted in finding 2).
Searched and absent: no diameter, no radius, no "circle" applied to the safe zone itself in either
file.

**That the mask varies is documented, not folklore.** **[DESIGN]**, verbatim:

> - **Different shapes:** an adaptive icon can display a variety of shapes across different device
>   models. For example, it can display a circular shape on one OEM device, and display a squircle
>   (a shape between a square and a circle) on another device. Each device OEM must provide a mask,
>   which the system uses to render all adaptive icons with the same shape.

and the Figure 1 caption:

> **Figure 1.** Adaptive icons support a variety of masks, which vary from one device to another.

The only shapes **[DESIGN]** names are a **circle** and a **squircle** ("a shape between a square
and a circle"); the Figure 1 alt text adds "two different kinds of squircles". It does **not** name a
teardrop or a rounded square. Figure 5's caption is "An example of how foreground and background
layers look together with a circular mask applied" — an example, not the rule.

**[REF]** says the same thing in API terms rather than design terms, and never writes "OEM" (`OEM`
occurs 0 times in it):

> This drawable supports two drawable layers: foreground and background. The layers are clipped when
> rendering using the mask defined in the device configuration.

and for the mask itself, on `getIconMask()`:

> When called before the bound is set, the returned path is identical to R.string.config_icon_mask.

So the mask is a **device configuration resource**. **[REF]** also documents the inset as an API
value, `getExtraInsetFraction()`:

> All four sides of the layers are padded with extra inset so as to provide extra content to reveal
> within the clip path when performing affine transformations on the layers.

**Also documented by [DESIGN], and relevant to any layer that is opaque to its own edge:**

> - Use icons with clean edges. The layers must not have masks or background shadows around the
>   outline of the icon.

And on the effects the 18 dp pays for:

> - **Visual effects:** an adaptive icon supports a variety of engaging visual effects, which
>   display when users place or move the icon around the home screen.

with a note, verbatim: "Animated visual effects are generated by supported launchers. Visual effects
might vary from one launcher to another."

## 4. Finding — the monochrome layer, which is the one layer both vendors describe consistently

**[DESIGN]**, the requirement:

> - If you want to support user theming of app icons, provide a single layer for the monochrome
>   version of the icon.

and the mechanism:

> - **User theming:** starting with Android 13 (API level 33), users can theme their adaptive icons.
>   If a user enables themed app icons in their system settings, and the launcher supports this
>   feature, the system uses the coloring of the user's chosen wallpaper and theme to determine the
>   tint color of the app icons for apps that have a `monochrome` layer in their adaptive icon.
>   Starting with Android 16 QPR 2, Android automatically themes app icons for apps that don't
>   provide their own.

**That last sentence is worth keeping**: on Android 16 QPR 2 and later, *not* shipping a monochrome
layer no longer means "no theming" — the OS themes the icon for you.

**[REF]**:

> An alternate drawable can be specified using `<monochrome>` tag which can be drawn in place of the
> two (background and foreground) layers. This drawable is tinted according to the device or surface
> theme.

and the constructor parameter: "`monochromeDrawable` | `Drawable`: an alternate drawable which can
be tinted per system theme color. This value may be `null`."

**Its geometry.** **[DESIGN]**'s only geometric statement about the monochrome layer is in the
Figure 6 alt text, which describes the same 66/108 framing as the color layers: "…the 16-sided icon
of a sample Android logo centered within a 66x66 safe zone. The safe zone is centered inside of a
108x108 container." The "Size all layers to 108x108 dp" bullet (finding 1) says **all** layers.
**Neither page states a separate safe zone for the monochrome layer.**

**What it should contain: both pages are silent on colour and alpha.** Searched: `transparen` and
`alpha` occur **0 times** in **[DESIGN]**. Neither page says the monochrome drawable must be
single-colour, greyscale, or alpha-only; **[REF]** says only that it is "tinted". The Android 13
feature page (https://developer.android.com/about/versions/13/features, "Themed app icons") adds the
fallback and nothing about content: it requires "both an adaptive icon and a monochromatic app icon",
says "the system uses the coloring of the user's chosen wallpaper and theme to determine the tint
color, which it then applies to the monochromatic app icon", and lists three cases where the themed
icon is not shown — "If the user hasn't enabled themed app icons", "If your app doesn't provide a
monochromatic app icon", "If the launcher doesn't support themed app icons". That page **does not**
name a `<monochrome>` element (it names only `<adaptive-icon>`), states **no** API level in the
section, and states **no** geometry.

**[SRC]** is consistent with all of it and adds one mechanical fact: a monochrome layer is emitted
only when the slot is set (`withAndroidIcons.js:207`), and the `<monochrome>` line is added to the
generated XML only then (`withAndroidIcons.js:241–242`).

## 5. Finding — what Expo documents for each `app.json` slot, verbatim

**[EXPO-CONFIG]**'s own description text, byte-exact, with the type it prints:

| Slot | Type | Description, verbatim |
|---|---|---|
| `icon` | `string` | "Local path or remote URL to an image to use for your app's icon. We recommend that you use a 1024x1024 png file. This icon will appear on the home screen and within the Expo Go app." |
| `android.icon` | `string` | "Local path or remote URL to an image to use for your app's icon on Android. If specified, this overrides the top-level `icon` key. We recommend that you use a 1024x1024 png file (transparency is recommended for the Google Play Store). This icon will appear on the home screen and within the Expo Go app." |
| `android.adaptiveIcon` | `object` | "Settings for an Adaptive Launcher Icon on Android. [Learn more]" — the link target is `/guide/practices/ui_guidelines/icon_design_adaptive`, i.e. **[DESIGN]** (finding 2's 66 dp page). |
| `android.adaptiveIcon.foregroundImage` | `string` | "Local path or remote URL to an image to use for your app's icon on Android. If specified, this overrides the top-level `icon` and the `android.icon` keys. Should follow the [specified guidelines]. This icon will appear on the home screen." |
| `android.adaptiveIcon.backgroundImage` | `string` | "Local path or remote URL to a background image for your app's Adaptive Icon on Android. **If specified, this overrides the `backgroundColor` key.** Must have the same dimensions as `foregroundImage`, and has no effect if `foregroundImage` is not specified. Should follow the [specified guidelines]." |
| `android.adaptiveIcon.monochromeImage` | `string` | "Local path or remote URL to an image representing the Android 13+ monochromatic icon. Should follow the [specified guidelines]. This icon will appear on the home screen when the user enables 'Themed icons' in system settings on a device running Android 13+." |
| `android.adaptiveIcon.backgroundColor` | `string` | "Color to use as the background for your app's Adaptive Icon on Android. Defaults to white, `#FFFFFF`. Has no effect if `foregroundImage` is not specified." plus "6 character long hex color string, for example, `'#000000'`" |
| `ios.icon` | one of: `string` matching `\.icon$`, `string`, or object with `light`/`dark`/`tinted` | "Local path or remote URL to an image to use for your app's icon on iOS. Alternatively, an object specifying different icons for various system appearances (e.g., dark, tinted) can be provided. You can also provide a path to a .icon directory. If specified, this overrides the top-level `icon` key. Use a 1024x1024 icon which follows Apple's interface guidelines for icons, including color profile and transparency." |
| `web.favicon` | `string` | "Relative path of an image to use for your app's favicon." |

**No slot prints a default** except `backgroundColor`, whose default is in its own description
(white, `#FFFFFF`).

**[EXPO-GUIDE]**'s Android section, verbatim and complete — it is four bullets and two sentences:

> The Android Adaptive Icon is formed from two separate layers — a foreground image and a background
> color or image. This allows the OS to mask the icon into different shapes and also supports visual
> effects. For Android 13 and later, the OS supports a themed app icon that uses a wallpaper and
> theme to determine the color set by the device's theme.
>
> The design you provide should follow the [Android Adaptive Icon Guidelines] for launcher icons. You
> should also:
>
> - Use **.png** files.
> - Use the `android.adaptiveIcon.foregroundImage` property to specify the path to your foreground image.
> - Use the `android.adaptiveIcon.monochromeImage` property to specify the path to your monochrome image.
> - The default background color is white; to specify a different background color, use the
>   `android.adaptiveIcon.backgroundColor` property. You can instead specify a background image using
>   the `android.adaptiveIcon.backgroundImage` property. Make sure that it has the same dimensions as
>   your foreground image.

Its "Android Adaptive Icon Guidelines" link points at
`https://developer.android.com/develop/ui/compose/system/icon_design_adaptive` — **[DESIGN]** again,
by its canonical URL this time. It also says, of `adaptiveIcon` as a whole, that it "will override
both of the previously mentioned settings".

**So on Expo's side the geometry question has exactly one documented answer: it defers to
[DESIGN].** `108`, `72`, `66` and `dp` each occur **0 times** in **[EXPO-GUIDE]**, and `dp` as a
whole word occurs **0 times** in **[EXPO-CONFIG]**.

## 6. Finding — **transparency and padding in the foreground are undocumented by Expo, and Expo's code adds no inset of its own**

**The documentation half is a pure silence, and it is the most consequential one in this reading.**

- **Does Expo say the `foregroundImage` should have transparency?** **No.** `transparen` occurs 4
  times in **[EXPO-CONFIG]** and **not once** on `foregroundImage`, `backgroundImage` or
  `monochromeImage` — the hits are `android.icon` ("transparency is recommended for the Google Play
  Store"), `ios.icon` ("including color profile and transparency"), and splash-screen entries. In
  **[EXPO-GUIDE]** the 2 hits are the splash icon ("Use a transparent background") and an iOS
  sentence; **neither is in the Android adaptive-icon section.**
- **Does Expo say to build padding or a safe-zone margin into the image?** **No.** `padding` and
  `safe zone` occur **0 times** in **[EXPO-GUIDE]**; no padding or safe-zone statement appears on
  any adaptive-icon slot in **[EXPO-CONFIG]**. The only instruction is "Should follow the specified
  guidelines", pointing at **[DESIGN]**.
- **[DESIGN]** is silent on transparency too (`transparen`/`alpha`: 0 occurrences). What it states
  instead is the positive requirement — keep the logo within the safe zone (finding 2) and "Use
  icons with clean edges" (finding 3). The nearest thing to a padding instruction in any source is
  **[DESIGN]**'s own inline XML example for a foreground layer, which wraps its shape in
  `android:insetLeft="18dp"`, `android:insetTop="18dp"`, `android:insetRight="18dp"`,
  `android:insetBottom="18dp"` — **an 18 dp inset, in the vendor's own example**. The page's prose
  does not label that as padding.

**The code half answers what the docs do not.** `withAndroidIcons.js` **applies no inset, margin or
scale-down of any kind**: searched over the whole `plugins/icons/` directory, the terms `inset`,
`padding`, `safeZone`, `safe_zone`, `72` and `66` occur **zero times**. The only transform is the
resize at `withAndroidIcons.js:364–375`, which passes `width`/`height` equal to the full
`108 × scale` and:

```js
resizeMode: 'cover',
```

So **the source image is scaled to fill the entire 108 dp canvas, edge to edge**, and `cover` crops
rather than letterboxes if the source is not square. **Expo reserves nothing**: whatever safe-zone
margin the layer is to have must already be transparent padding inside the source file, because no
part of the toolchain will add it. The two **[SRC]** comments that bear on it, verbatim:

> ```
> /**
>  * Configures adaptive icon files to be used on Android 8 and up. A foreground image must be provided,
>  * and will have a transparent background unless:
>  * - A backgroundImage is provided, or
>  * - A backgroundColor was specified
>  */
> ```
> — `withAndroidIcons.js:200–205`

and, on the non-adaptive path, at `withAndroidIcons.js:228–230`:

> ```
> // If the user only defined icon and not android.adaptiveIcon, then skip enabling the layering system
> // this will scale the image down and present it uncropped.
> ```

**That second comment is the only place anything in Expo mentions avoiding a crop, and it describes
the path taken when `adaptiveIcon` is *not* configured.**

## 7. Finding — when `backgroundImage` and `backgroundColor` are both set, **the image wins**; documented by Expo and confirmed in its code

**[EXPO-CONFIG]**, on `backgroundImage`, verbatim: "If specified, this overrides the `backgroundColor`
key." **[EXPO-GUIDE]** does not state a precedence rule; its wording is "You can instead specify a
background image" (quoted in finding 5), which implies alternatives without ranking them. So the
**config reference is the only documented answer**, and it is unambiguous.

**[SRC]** agrees, by two independent mechanisms:

- `createAdaptiveIconXmlString` (`withAndroidIcons.js:238–239`) picks the `<background>` drawable:
  `const background = backgroundImage ? '@mipmap/ic_launcher_background' : '@color/iconBackground';`
  — the colour is referenced **only** when no background image exists.
- `generateMultiLayerImageAsync` (`withAndroidIcons.js:287–288`) carries the comment
  `// backgroundImage overrides backgroundColor` above
  `backgroundColor: backgroundImage ? 'transparent' : backgroundColor ?? 'transparent',`.

Two further mechanical facts worth having: the colour is written into `colors.xml` as
`iconBackground` **regardless**, defaulting to `'#ffffff'` when the slot is unset
(`withAndroidIcons.js:123–128`) — so an unreferenced colour still appears in the generated resources;
and when `backgroundImage` is removed from a config that previously had one, the stale
`ic_launcher_background` file is deleted (`withAndroidIcons.js:309–312`).

## 8. Finding — `.webp`: **the documentation and the code give different answers, and the code's answer depends on the machine**

These files are read at prebuild time by `@expo/prebuild-config` through `@expo/image-utils`, so
Metro's `assetExts` has no bearing on them. **[SRC]** confirms the path — `withAndroidIcons.js` is a
`withDangerousMod` on `'android'` (`:100`) calling `generateImageAsync` from `@expo/image-utils`
(`:365`).

**Answer 1 — the documentation. Expo says PNG, and never mentions `.webp` for an icon.**

- **[EXPO-GUIDE]**: "Use **.png** files." in the Android adaptive-icon bullets, and "export it as
  **.png**" for the top-level icon. `webp`, `jpg`, `jpeg` and `svg` occur **0 times in the entire
  page**. Its one hard format statement is about the **splash** icon, not an app icon: "**Currently,
  only .png images are supported** to use as a splash screen icon in an Expo project. If you use
  another image format, making a production build of your app will fail."
- **[EXPO-CONFIG]**: `png` appears in the descriptions of `icon` and `android.icon` only ("a
  1024x1024 png file"). **No format at all is stated for `foregroundImage`, `backgroundImage`,
  `monochromeImage` or `web.favicon`.** The string `webp` occurs twice in the whole page and
  **both are the word "webpack"** (`web.bundler`); `jpg`, `jpeg` and `svg` occur **0 times**. So the
  reference neither permits nor forbids `.webp` in the adaptive-icon slots — it is silent.

**Answer 2 — the installed code. `.webp` is accepted by the plumbing, then decoded only if `sharp`
is available, which on this machine it is not.**

- `@expo/image-utils` recognises the extension. `Image.js:145–151` declares
  `const types = { png: 'image/png', jpeg: …, jpg: …, jpe: …, webp: 'image/webp', gif: 'image/gif' }`,
  and `ensureImageOptionsAsync` (`Image.js:179–181`) throws only when `getMimeType` returns nothing:
  `` throw new Error(`Invalid mimeType for image with source: ${icon.src}`) ``. **A `.webp` path
  passes that gate**; a `.svg` would not.
- Decoding then takes one of two branches, chosen at run time by `getSharpAsync()`
  (`Image.js:123–129`). `sharp` is used only when `Sharp.isAvailableAsync()` finds **both** a
  `sharp-cli` binary and the module ("Only mark as available when both CLI and module are found",
  `sharp.js`). Otherwise the fallback is `jimp-compact`.
- **`jimp-compact` 0.16.1 cannot decode WebP.** Its registered decoders, read from the installed
  package, are exactly `image/jpeg`, `image/png`, `image/bmp`, `image/x-ms-bmp`, `image/tiff`,
  `image/gif`; it exposes no `MIME_WEBP` constant at all.
- **Checked on this machine, not inferred:** `sharp-cli` is absent from `node_modules/.bin` and from
  the global list, `Sharp.isAvailableAsync()` returns `false`, and handing the repo's own
  `assets/mark.webp` to the installed decoder fails with, verbatim,
  `Unsupported MIME type: image/webp` — while `assets/icon.png` reads fine (2048x2048,
  `image/png`). **So in this repo as it stands, a `.webp` in an icon slot would reach the decoder
  and fail there.**

**Do the two answers agree? Partly, and the divergence is the finding.** The documentation says
PNG (for the slots it speaks about at all) and never mentions WebP; the code's *extension* gate
accepts WebP; the code's *decoder*, on this machine, does not. **A `.webp` icon is not supported in
practice here, and is nowhere documented as supported.** What cannot be said from these sources is
whether a machine **with** `sharp-cli` installed would succeed — `sharp` is a separate binary this
reading did not install or test, and neither Expo page documents a `sharp`-dependent format matrix.
That is reported as unanswered.

**One more source fact, recorded because the filenames invite a wrong inference.** Expo writes its
Android icons to `ic_launcher.webp`, `ic_launcher_round.webp`, `ic_launcher_background.webp`,
`ic_launcher_foreground.webp` and `ic_launcher_monochrome.webp` (`withAndroidIcons.js:78–82`) — **but
every code path returns PNG bytes**: `sharpBuffer.png().toBuffer()` on the sharp branch and
`jimp.getBufferAsync('image/png')` on the jimp branch (`Image.js:118`, `:82`). **The generated
`.webp` filenames therefore do not mean the pipeline handles WebP, in either direction.**

## 9. Finding — recommended source resolution, as each source states it

| Slot | What the sources state |
|---|---|
| `icon` (top level) | **[EXPO-CONFIG]**: "We recommend that you use a 1024x1024 png file." |
| `android.icon` | **[EXPO-CONFIG]**: "We recommend that you use a 1024x1024 png file (transparency is recommended for the Google Play Store)." |
| `android.adaptiveIcon.foregroundImage` | **No resolution is stated by either Expo page.** **[EXPO-GUIDE]** carries a note after the Android bullets ending "Provide an icon that's at least 512x512 pixels." — but that note opens with an Apple best-practices sentence and **does not name `foregroundImage`**, so it cannot be cited as this slot's number without overreading it. Recorded as the ambiguity it is. |
| `android.adaptiveIcon.backgroundImage` | **[EXPO-CONFIG]**: "Must have the same dimensions as `foregroundImage`"; **[EXPO-GUIDE]**: "Make sure that it has the same dimensions as your foreground image." **Relative only — no absolute number.** |
| `android.adaptiveIcon.monochromeImage` | **Not stated anywhere.** |
| `ios.icon` | **[EXPO-CONFIG]**: "Use a 1024x1024 icon…"; **[EXPO-GUIDE]**: "1024x1024 is a good size… The largest size Expo Build generates is 1024x1024." and "The icon must be exactly square. For example, a 1023x1024 icon is not valid." |
| `web.favicon` | **Not stated.** See finding 11 for what the code does with it. |

**Android states no pixel size at all.** `432`, `pixel` and `px` occur **0 times** in **[DESIGN]**,
and `432` **0 times** in **[REF]**; both speak only in dp, and **[DESIGN]** names **no density
buckets**. The px figures in finding 1 are **[SRC]**'s arithmetic, not documentation.

## 10. Finding — the legacy (pre-Android-8) icon and the round icon

**Android's design page says nothing about a legacy icon**: `legacy`, `pre-Android` and
`API level 26` occur **0 times** in **[DESIGN]**, and `legacy` **0 times** in **[REF]**. The only
placement instruction is to save the adaptive icon to `res/mipmap-anydpi-v26/ic_launcher.xml`.

**The round icon is documented, by [DESIGN] only**, verbatim:

> An optional attribute, `android:roundIcon`, is used by launchers that represent apps with circular
> icons, and may be useful if your app's icon includes a circular background as a core part of its
> design. Such launchers are required to generate app icons by applying a circular mask to
> `android:roundIcon`, and this guarantee may enable you to optimize the appearance of your app icon
> by, for example, slightly enlarging the logo and ensuring that when cropped, the circular
> background is full bleed.

**Expo documents the legacy icon in one sentence**, **[EXPO-GUIDE]**, verbatim:

> You may also want to provide a separate icon for older Android devices that do not support
> Adaptive Icons. You can do so with the `android.icon` property. This single icon would be a
> combination of your foreground and background layers.

**[SRC]** fills in what neither page states, and three details matter:

- The legacy baseline is **48 dp**, not 108 (`LEGACY_BASELINE_PIXEL_SIZE = 48`,
  `withAndroidIcons.js:73`), so legacy output is 48–192 px across the buckets.
- The legacy icon falls back to the foreground when no `icon`/`android.icon` is set:
  `const legacyIcon = icon ?? foregroundImage;` (`:154`). And when `icon` **is** set, the adaptive
  background is deliberately *not* composited under the legacy icon —
  `const legacyBackgroundImage = icon ? null : backgroundImage;` (`:159–160`), with the function
  comment at `:171–176` describing the other case: "If only adaptive icon configuration was provided,
  we create a pseudo-adaptive icon by layering the provided files… If no backgroundImage and no
  backgroundColor are provided, the background is set to transparent."
- **The round icon is emitted, and `android:roundIcon` is set in the manifest, only when
  `android.adaptiveIcon` is configured** (`:162–166`, and `setRoundIconManifest` at `:113–122`, which
  otherwise deletes the attribute). It is produced by circular-masking the **legacy** icon —
  `borderRadiusRatio: 0.5` (`:191`) — not the adaptive foreground.

## 11. Finding — `web.favicon` is processed by the same image pipeline, and always emitted as `favicon.ico`

**[EXPO-GUIDE]** does not mention it at all — `favicon` occurs **0 times** in the page. **[EXPO-CONFIG]**
gives one sentence, with no format and no resolution (finding 5).

**[SRC]**, `@expo/cli/build/src/export/favicon.js`, supplies what the docs do not: a
`./favicon.ico` in the project's public folder wins outright ("Using user-defined favicon.ico
file."); otherwise `web.favicon` is passed to **the same `generateImageAsync`** as the Android icons
— so finding 8's format constraint applies identically — with `resizeMode: 'contain'`,
`backgroundColor: 'transparent'`, at `width`/`height` 48 and the intermediate name
`favicon-48.png`; the result is then rendered to **`favicon.ico` at sizes `[16, 32, 48]`**. The ICO
writer (`Ico.js`) parses its inputs with `parse-png`, so the intermediate must be PNG — which it
always is, per finding 8's last paragraph. A missing file is a warning, not a failure: "Favicon
source file in Expo config (web.favicon) does not exist: …".

---

## What this settles for `prd/33-the-icon-that-covers-its-own-background.md`

1. **Canvas: 108 x 108 dp.** Settled, three sources agreeing (finding 1).
2. **Safe zone: 66 x 66 dp per Android's design guidance; 72 x 72 dp per the `AdaptiveIconDrawable`
   reference.** The repo's recorded 72 dp is **[REF]** verbatim and was never invented — but it is
   the older page and the non-design page, and **[DESIGN]** (the page Expo's own docs link to) is
   both newer and 6 dp tighter. **66 dp satisfies both; 72 dp satisfies only one.** The 3 dp-per-side
   gap between them is unexplained by either page and is **not** resolved here (finding 2).
3. **The region is a square measurement, not a circle diameter**, and the mask that crops it **varies
   by OEM** — documented outright, with circle and squircle the named shapes (finding 3).
4. **Nothing in Expo adds a margin.** `resizeMode: 'cover'` to the full 108 dp canvas, zero insets
   anywhere in `plugins/icons/`. Any safe-zone margin has to be transparent padding inside the source
   file (finding 6). Expo documents neither the transparency nor the padding — it defers entirely to
   **[DESIGN]**.
5. **`backgroundImage` overrides `backgroundColor`** — documented, and confirmed twice in the code
   (finding 7).
6. **`.webp` is not usable here**: undocumented by Expo, accepted by the extension gate, and rejected
   by the installed decoder with `Unsupported MIME type: image/webp` (finding 8).
7. **Resolution**: 1024x1024 for `icon`/`android.icon`/`ios.icon`; **nothing stated** for
   `foregroundImage` or `monochromeImage`; `backgroundImage` only "same dimensions as foregroundImage"
   (finding 9).

## What the sources do not say

Each was counted for across the whole downloaded file and is **absent**. This list is the part a
future session should read first.

1. **Why 66 and 72 differ.** Neither Android page cites the other, mentions the other's number, or
   explains the 3 dp per side. **The single most important gap in this reading**, and the reason
   finding 2 is reported as a vendor discrepancy rather than resolved.
2. **Whether the guaranteed region is a circle.** No diameter, no radius, no circle applied to the
   safe zone in either Android page — only _N_ × _N_ dp.
3. **Which OEM masks exist, or how far into the canvas a mask can bite.** "Each device OEM must
   provide a mask" is the whole of it; no list, and no bound beyond the safe-zone number itself.
4. **Any transparency or alpha requirement for the foreground.** `transparen`/`alpha`: 0 occurrences
   in **[DESIGN]**; nothing on `foregroundImage` in either Expo page. **No source anywhere states
   that the foreground must be transparent outside the artwork** — it is implied by the layering
   model and by the background layer being a separate layer, but **not written**.
5. **Any padding instruction from Expo.** `padding`/`safe zone`: 0 occurrences in **[EXPO-GUIDE]**.
   The only inset figure in any source is the 18 dp in **[DESIGN]**'s own XML example, which its
   prose does not label.
6. **What the monochrome layer should contain.** No colour, alpha or silhouette requirement in
   **[DESIGN]**, **[REF]**, the Android 13 features page, or either Expo page — only that it is
   "tinted".
7. **A pixel resolution for `foregroundImage` or `monochromeImage`.** Not stated by Expo. Android
   states no pixel sizes at all and names no density buckets.
8. **A format rule for the three `adaptiveIcon` slots.** **[EXPO-CONFIG]** states `png` only for
   `icon` and `android.icon`; `.webp`, `.jpg` and `.svg` are never mentioned in either Expo page,
   permitted or forbidden.
9. **Whether a machine with `sharp-cli` installed would accept `.webp`.** Not documented by Expo and
   not tested here (finding 8). Unanswered.
10. **A date on [EXPO-CONFIG].** No body date, no front-matter date, no `Last-Modified`. Its
    staleness cannot be assessed from it, and its breadcrumb `Reference (v58.0.0)` is not stated to
    be an SDK version.
11. **Whether `web.favicon` accepts anything but PNG, or at what resolution.** Documented in one
    sentence with neither; only **[SRC]** answers (finding 11).
