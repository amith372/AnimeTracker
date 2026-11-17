# PRD 33 — The icon that covers its own background

**Plan 47. Written 2026-11-16 by round nineteen of the asking. SIGNED OFF 2026-11-17 — all seven
questions answered, every one as recommended, in three rounds (q1 alone on 2026-11-16, then
q2/q5/q6/q7 together with q3 held back, then q3). An eighth question the sign-off raised was
answered in the same sitting.**

| | answer |
|---|---|
| **Q1** read the geometry first | **YES — done 2026-11-16: `docs/research/android-adaptive-icon.md`. It corrected the safe zone and reversed q4.** |
| **Q2** what the foreground becomes | **(a) the existing artwork, padded, transparent outside it** |
| **Q3** what the background becomes | **(b) `backgroundColor` alone — `android-icon-background.png` deleted** |
| **Q4** new asset or rewrite in place | **rewrite `android-icon-foreground.png` in place, as a PNG** (answered by q1's read) |
| **Q5** what holds criterion 1 | **(a) assert the invariant: a declared `backgroundImage` requires a transparent foreground pixel** |
| **Q6** `favicon.png` in this plan | **no — follow-up, recorded as unblocked** |
| **Q7** the check | **the full look: drawer, home, recents, and the themed icon** |
| **Q8** how big the padded foreground is | **RE-DECIDED 2026-11-17 before any asset was cut: the 66dp safe zone — 21dp (19.44%) per side.** The first answer (match the monochrome, 27.1%) was taken on a false premise and is struck below. |
| **Q9** the monochrome layer is a placeholder | **leave it — a follow-up candidate, not this plan** |

**Q8 did not exist when this PRD was written.** It was raised by the sign-off, out of the
combination q2(a) + q3(b), and it is recorded below with the other seven. The shape of it is the one
these sign-offs keep producing: **the answers interact, and the interaction is a decision nobody
wrote down.** See Q8.

**q1 was asked alone and answered alone, which is the ordering plan 46's sign-off taught — and it
earned its keep twice over.** The read **corrected the safe zone** this document was written
against and **reversed q4's recommendation outright**. Had q2–q4 been asked in the same round, this
plan would have been signed off committing to a WebP asset the toolchain on this machine cannot
read, sized to a safe zone 3dp per side too generous.

**What the read returned, in full in `docs/research/android-adaptive-icon.md` (read 2026-11-16):**

- **The 108dp canvas is confirmed** by three independent sources.
- **The safe zone is a vendor discrepancy, not a number.** Android's *design guidance* (last
  updated 2026-11-10) says the inner **66×66 dp**; the `AdaptiveIconDrawable` *API reference* (last
  updated 2026-08-14) says the inner **72×72 dp**. Neither page mentions the other's figure or
  explains the gap. **This PRD's 72 was therefore never invented — it is the API reference
  verbatim** — but it is the older page and the non-design page, and the 66 page is the one Expo's
  own documentation links to. **This plan adopts 66**, because 66 satisfies both and 72 satisfies
  one. Every measurement below has been re-derived against it.
- **Expo adds no inset of any kind.** `resizeMode: 'cover'` onto the full 108dp canvas; `inset`,
  `padding`, `safeZone`, `72` and `66` occur **zero times** in
  `@expo/prebuild-config/build/plugins/icons/`. **Any safe-zone margin must be transparent padding
  baked into the source file.** This is the operative fact for step 3 and it comes from the source,
  not the docs.
- **`.webp` is unusable in these slots on this machine**, which is q4. See the corrected
  constraint and q4 below.
- **No source states a transparency requirement for the foreground**, and no source states a
  padding instruction. Both are implied by the layering model and neither is written down.

**The candidate was new this round**, found while finishing plan 46, and it is the second round
running to promote something the asking brought rather than inherited. It is also the thing
`prd/32`'s "What this PRD does not know" recorded in as many words: *"how prebuild treats the three
`app.json` icons has not been read."* It has now been read.

**The whole defect is one file being in the wrong slot.** `assets/android-icon-foreground.png` is a
**byte-identical copy of `assets/icon.png`** (md5 `ea8a3abd…`, 4,489,518 bytes) — full-bleed,
2048×2048, and opaque at every pixel. It is wired into `app.json` as the Android adaptive icon's
**foreground layer**, which is the one layer in the set that is required to have transparency and
required to keep its content inside a safe zone. It has neither.

Two consequences, and **the first is proved by this repo alone with no vendor fact needed at all**:

1. **`assets/android-icon-background.png` can never be seen.** It is a genuinely different
   image — 544,703 bytes, 1024×1024, its own composition — and it is shipped at five densities,
   **377,692 bytes of generated resources**, underneath a foreground that is opaque at every pixel
   including all four corners. `backgroundColor: "#E6F4FE"` is dead for the same reason. Nothing
   about Android's spec is needed to see this: an opaque layer over another layer hides it.
2. **The launcher crops the artwork, and what it crops is the subject.** This half depends on one
   number — how much of the 108dp foreground canvas Android guarantees — which is **the one vendor
   fact this plan has to read**, and is the same fact `prd/32` q5 was blocked on.

---

## Problem

### What is actually on disk

Every figure below is measured, not recalled.

```
   4,489,518  ea8a3abd  assets/icon.png                    2048x2048  RGBA  alpha=(255,255)
   4,489,518  ea8a3abd  assets/favicon.png                 2048x2048  RGBA  alpha=(255,255)
   4,489,518  ea8a3abd  assets/android-icon-foreground.png 2048x2048  RGBA  alpha=(255,255)
     544,703  63a592ff  assets/android-icon-background.png 1024x1024  RGB
      28,446  86c03e62  assets/mark.webp                    512x512   RGB     <- plan 46
       4,140  1e097dab  assets/android-icon-monochrome.png  432x432   RGBA  alpha=(0,255)
```

`alpha=(255,255)` is `getextrema()` on the alpha channel: the minimum and the maximum are both 255,
so **there is no transparent pixel anywhere in the foreground layer**. Sampled directly, all four
corners of `android-icon-foreground.png` read `(255,255,255,255)` — opaque white — and the centre
reads `(184,142,166,255)`.

### And what prebuild generated from it

`android/` is gitignored and generated, but it is on disk from the 2026-11-12 build, so **this does
not have to be reasoned about from the plugin source — the output can be read.** At xxxhdpi:

```
  222,678  ic_launcher_foreground.webp   432x432  RGBA  alpha=(255,255)   <- opaque everywhere
  165,365  ic_launcher_background.webp   432x432  RGBA  alpha=(255,255)   <- underneath it
    5,325  ic_launcher_monochrome.webp   432x432  RGBA  alpha=(0,255)     <- has transparency
   54,091  ic_launcher.webp              192x192  RGBA                    (legacy, pre-Android 8)
```

and `mipmap-anydpi-v26/ic_launcher.xml` is exactly the layering that makes the first two a problem:

```xml
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome"/>
</adaptive-icon>
```

**`ic_launcher_background.webp` totals 377,692 bytes across the five density buckets** (mdpi 17,371
· hdpi 34,542 · xhdpi 55,167 · xxhdpi 105,247 · xxxhdpi 165,365) and not one byte of it can reach a
screen.

### ~~The one thing in the set that is right, and why it is the strongest evidence here~~ — **WRONG, corrected 2026-11-17 by looking at the file**

**This section was the PRD's strongest argument and it does not survive rendering the image.** It
said `android-icon-monochrome.png` "was made by someone who knew the rule the foreground breaks",
and inferred from that that the set was *designed* as two layers, which is what q2's recommendation
and the whole of Q8 then rested on.

**The file is a plain thick chevron.** No character, no "AT" lockup, no ring, no blossom — it is
not a monochrome rendition of this app's artwork at all. Its measurements were right (alpha bbox
`(117, 123, 313, 299)` of 432, inset 27.1% per side, real transparency `alpha=(0,255)`) and the
inference drawn from them was wrong: **those are a placeholder's proportions, and they say nothing
about how large this artwork is meant to be.** It is inside both the 66dp and 72dp readings because
almost anything small and centred is.

**What is actually the strongest evidence, and it is the file this plan deletes.**
`assets/android-icon-background.png` is not a careless duplicate either — it is **the intended
adaptive-icon composition**: the artwork as an inset square tile on a gradient field. Its tile edge
is a hard discontinuity at exactly **x=200 of 1024**, i.e. an inset of **19.53% per side, 21.09dp,
content 65.81dp**. **That is the 66dp safe zone to within 0.09dp** — under one pixel at every
density. The artwork was composed against the guarantee by whoever drew it, which is a far stronger
statement of intent than a chevron's margins, and it is why **Q8 was re-decided to 21dp**.

So the set is not uniformly careless, but not for the reason given here before: **the background
layer is the considered one** and the monochrome layer is the placeholder. Two slots were filled
with a copy of the store icon; a third was filled with something that is not this app. **The
oversight is larger than this PRD thought, not smaller** — see Q9.

*(The deleted file is in git history at the commit before plan 47 step 3, which is where to read
the measurement back from.)*

### What the user actually sees

Rendering the central region of the *generated* `ic_launcher_foreground.webp` — **264px of 432**,
which is 66/108 and is **re-derived against the read rather than assumed** — gives a crop in which
**the character's head is gone entirely, the circular brush stroke is sliced on both sides, the
cherry blossom is clipped, and the "T" very nearly touches the edge.** Then the launcher's own
shape mask (circle or squircle — the two Android names, and it is documented as varying by OEM)
trims the corners *inside* that.

**The correction made this worse, not better.** Written against 72dp the crop was 288px of 432 and
cut the head *above the eyes*; at the 66dp the design guidance states, 84px per side comes off
instead of 72 and the head is lost altogether. **The two readings differ by 3dp per side and that
is the difference between a damaged subject and an absent one**, which is the clearest possible
argument for having read the number before cutting any asset.

**Nobody in this project has ever looked at the installed launcher icon**, which is the only reason
a defect this plain survived to round nineteen. It is not on any screen the app draws, so no check
in `CHECKS.md` and no capture in `.design-review/` covers it.

### Two things this is *not*

- **It is not an iOS problem, and that is checked rather than assumed.**
  `node_modules/@expo/prebuild-config/build/plugins/icons/withIosIcons.js`:183-203 generates a
  single 1024px icon with `removeTransparency: true` and `backgroundColor: '#ffffff'` for the
  light and tinted appearances. Our source is already fully opaque, so iOS gets exactly what it
  should from `app.json`'s `icon` and nothing here reaches it.
- **It is not plan 46 reopened.** Plan 46 was about an image in the **JS bundle** and it is closed:
  the web export's images are 63,217 bytes and `AtLogoMark` draws a 28,446-byte asset. This is about
  which image sits in which **`app.json` slot**, which plan 46 touched not at all — its q5
  deliberately declined the *bytes* of the duplicates and recorded the reason.

---

## Success criteria

1. **The background layer is visible, or it is gone.** After this plan, either the foreground has
   transparency where the background is meant to show through, or `backgroundImage` is removed from
   `app.json` and the 377,692 bytes of generated `ic_launcher_background.webp` stop being built.
   **No state in which an opaque layer is shipped over a hidden one survives this plan.**
2. **The whole subject of the artwork survives the mask.** Nothing that reads as the subject — the
   character's head, the "AT", the enclosing ring — falls outside the safe zone, measured against
   the number question 1 reads from the vendor rather than from this document.
3. **The user looks at the installed icon on the launcher and says it is right.** Criterion 1 and 2
   are both arithmetic over pixels; this is the one that is not, and it is the step's check. Plan
   46's lesson applies directly: a passing byte count on a mark nobody can read is not the goal.
4. **A test makes the first criterion un-undoable.** An opaque foreground beside a `backgroundImage`
   is exactly the configuration that is here now, so nothing stops it coming back.
5. **No change to any drawn mark in the app.** `AtLogoMark` and `mark.webp` are out of scope
   entirely; this plan does not touch a pixel the app itself renders.

---

## Scope

### In

- `app.json`'s `android.adaptiveIcon` block, and whichever of its three images change.
- Regenerating or re-cutting `assets/android-icon-foreground.png`, and deciding the fate of
  `assets/android-icon-background.png`.
- One test, in `__tests__/imagePayload.test.ts`'s shape, holding criterion 1.
- **One vendor read, written into `docs/research/` as the Vendor facts section requires** — the
  adaptive-icon geometry, which is also what unblocks `prd/32` q5.

### Explicitly out

- **The web favicon and the store icon's own bytes.** `favicon.png` is the third byte-identical
  copy and `prd/32` q5 declined it with the figure attached: `expo export` *converts* it, so it
  costs 4.28 MB of repository and nothing at runtime. **It becomes cheap once question 1's vendor
  read is done** and is recommended as a follow-up, not as part of this plan — see question 6.
- **iOS**, for the reason given above: Expo already handles it and our source is already opaque.
- **Any change to the artwork itself.** This plan re-slices an existing picture into the layers the
  platform asks for. Redrawing the mark, changing its colours, or changing what it depicts is a
  design decision and is not here.
- **`AtLogoMark`, `mark.webp` and anything the app draws.** Plan 46 is closed.
- **"Let the mark be large"**, which is a separate candidate on the asking's list and stays there.
- **The splash screen.** `splash-icon.png` was deleted by plan 46 and no `expo-splash-screen`
  plugin is configured; nothing here adds one.

---

## Constraints

- **`/android` is gitignored and generated**, so nothing in this plan edits it. The source of truth
  is `app.json` plus `assets/`, and the generated resources are evidence, not a deliverable.
  **A `npx expo run:android` is therefore required to see the result** — the emulator rule in
  `CHECKS.md` applies, and a session does not start it.
- **The check needs a device and it needs a fresh install.** A launcher icon is cached by the
  launcher; `adb shell pm clear` does not refresh it and in practice an uninstall/reinstall does.
  This is the only part of this plan that cannot be done in a terminal.
- **The new asset must be a PNG, and this corrects what this document said before the read.** It
  said "any new asset this plan cuts should be WebP for the same reason plan 46's was". **That is
  wrong here, and q1's read is what caught it.** Expo's icon guide says "Use **.png** files", and
  the code agrees in practice on this machine: `@expo/image-utils` registers `webp` as a known MIME
  type so the extension gate passes, but decoding needs `sharp`, which requires a global
  `sharp-cli` that **is not installed here**, so it falls back to `jimp-compact` 0.16.1 whose
  decoder list has no WebP. **Verified in this repo rather than inferred** —
  `Sharp.isAvailableAsync()` returns `false`, and `generateImageAsync` on `assets/mark.webp` fails
  with `Unsupported MIME type: image/webp` while `assets/icon.png` succeeds. Note the trap:
  prebuild *writes* `ic_launcher_foreground.webp`, but every code path returns PNG bytes, so **the
  `.webp` output filenames say nothing about WebP input support.** The artwork still compresses
  badly — `prd/32` measured 3.7×, which is what the Signature Gradient costs — so a padded PNG
  foreground will not be small, and criterion 1 does not ask it to be.
- **Expo scales the foreground to the full adaptive canvas and adds no inset whatsoever**, which
  q1's read confirmed by exhaustive search rather than by reading one line: `withAndroidIcons.js`
  :364 is `iconSizePx = ADAPTIVE_BASELINE_PIXEL_SIZE * scale` with `ADAPTIVE_BASELINE_PIXEL_SIZE =
  108`, the resize is `resizeMode: 'cover'`, and **`inset`, `padding`, `safeZone`, `72` and `66`
  occur zero times anywhere in `@expo/prebuild-config/build/plugins/icons/`.** So padding has to be
  **inside the image** and no Expo option will add it.
- **`backgroundColor` loses to `backgroundImage` and the source says so**, twice:
  `generateMultiLayerImageAsync` passes `backgroundColor: backgroundImage ? 'transparent' : …`, and
  `createAdaptiveIconXmlString` emits `@mipmap/ic_launcher_background` whenever a `backgroundImage`
  exists, `@color/iconBackground` otherwise. So "keep the colour as a fallback behind the image" is
  not a thing the config can express.
- **The legacy icon is a separate path, on a different baseline, and is unaffected.**
  `withAndroidIcons.js`:159 reads `const legacyBackgroundImage = icon ? null : backgroundImage;` —
  because `app.json` sets `icon`, the pre-Android-8 `ic_launcher.webp` is cut from `icon.png` with
  no background layer, and it is not masked. **Its baseline is 48dp, not 108** (q1's read), so it
  is not scaled like the adaptive layers and none of the safe-zone arithmetic applies to it. It
  currently looks correct and must keep looking correct.
- **The round icon comes from the legacy icon, not the adaptive foreground** (q1's read):
  `android:roundIcon` is written to the manifest **only when `android.adaptiveIcon` is configured**,
  and is generated by circular-masking the *legacy* icon at `borderRadiusRatio: 0.5`. So q3(b)
  — deleting `backgroundImage` while keeping the `adaptiveIcon` block — leaves it in place.

---

## Edge cases

- **An OEM mask that is more aggressive than the spec's safe zone.** The guaranteed region is a
  guarantee, not a maximum; a launcher may show more. Designing to the guarantee is the only safe
  rule, and it means the icon will often appear with more margin than it strictly needs.
- **Monochrome (themed icons, Android 13 / API 33+).** Already correct and this plan must not
  disturb it. If the foreground gains padding, the two layers should end up with *similar* insets —
  a themed icon noticeably smaller or larger than the colour one is a new cosmetic defect
  introduced by the fix. **And one fact from q1's read that raises the stakes slightly: "Starting
  with Android 16 QPR 2, Android automatically themes app icons for apps that don't provide their
  own."** Ours does provide one, so this plan keeps us on the authored path rather than the
  generated one — a reason not to touch the monochrome layer beyond matching its inset.
- **The round icon.** Generated by circular-masking the legacy icon, so it is unaffected by every
  branch here — but it is a second thing to glance at during the check, since it is what some
  launchers actually draw.
- **A launcher that caches the old icon.** Named under Constraints; it will read as "the fix did
  nothing" if it is not anticipated.
- **The app is currently installed on the emulator as a guest** (`CHECKS.md`'s state note). A
  reinstall for this check wipes it again, which costs nothing here but is worth knowing before
  someone restores a MAL session and then reinstalls over it.

---

## The seven questions

Every one carries a recommendation. **Question 1 is asked first and alone, deliberately** — plan
46's lesson, in its own words: *when one question's answer changes what another question costs, ask
them in separate rounds, dependency first.* Q1 is a vendor read, and q2 and q3 cannot be costed
until it lands.

### Q1 — Read the adaptive-icon geometry before deciding anything else?

This PRD has used **108dp canvas / 72dp guaranteed / 18dp per side** throughout, and **only the 108
is verified here** (`withAndroidIcons.js`:74). The 72 is the number every measurement in the
Problem section is scaled by, and it has not been read from a primary source in this project.

It is also precisely the fact `prd/32` q5 recorded as blocking the duplicate-icon cleanup: *"what
Expo and the two stores require of an icon."* One read settles both.

> **RECOMMENDED: yes — one `research` run, written to `docs/research/`, before q2 and q3 are
> answered.** Primary sources only: Android's adaptive-icon documentation for the canvas and safe
> zone, and Expo's own icon documentation for what it expects in each `app.json` slot. The Vendor
> facts section of `CLAUDE.md` requires the file and the index line in the same sitting.
> **Note the asymmetry this preserves: criterion 1 does not depend on the answer** — an opaque layer
> hides the one beneath it whatever the geometry — so if the read goes badly, half this plan still
> proceeds.
>
> **ANSWER 2026-11-16: yes, as recommended — and it was worth it twice over.**
> `docs/research/android-adaptive-icon.md`. **The safe zone is 66dp, not the 72 this document
> assumed**, on a vendor discrepancy between two primary Android pages that neither acknowledges;
> re-deriving the crop against it turned "the head is cut above the eyes" into "the head is gone".
> **And it reversed q4**: `.webp` is unusable in these slots on this machine, verified empirically
> in this repo. **One thing it could not settle, recorded rather than smoothed over: why Android
> publishes 66 and 72 in the same sentence template.** Taking 66 is a decision made under that
> uncertainty, not a reading of a settled fact.

### Q2 — What should the foreground layer be?

- **(a) The existing artwork, padded into the safe zone and cut with transparency outside it.** The
  mark shrinks within the icon; the background layer shows around it.
- **(b) The existing artwork, padded, on an opaque field — and `backgroundImage` removed.** One
  layer does everything; the second is deleted rather than hidden.
- **(c) The mark alone (the "AT" and the ring) on transparency, with the character and the blossom
  dropped**, which is what a foreground layer is conventionally for.

> **RECOMMENDED: (a)**, and the monochrome layer is the reason. It is inset at 27.1% and carries
> real transparency, so the set was designed as two layers; (a) is the only option that finishes
> that design rather than overruling it. (c) changes what the icon depicts, which Scope puts out of
> bounds. (b) is the cheapest and is the honest fallback if q1's read says the background layer
> cannot be made to work — it satisfies criterion 1 by deletion, which the criterion explicitly
> allows.
>
> **ANSWER 2026-11-17: (a), as recommended.** The artwork is kept, padded, and cut with
> transparency outside the pad. **Two consequences the answer carries, both live for step 3:** the
> background layer becomes a layer that will actually be *seen*, which is what made q3 a real
> question rather than a formality — it was held out of the same round for exactly that reason;
> and the pad's size became a decision in its own right, which is **Q8**.

### Q3 — What does the background layer become?

Today it is a full rendition of the icon on a gradient field — i.e. the whole picture again, not a
backdrop. Under (a) it would show *around* a padded foreground, so the two would overlap into the
mark drawn twice at two sizes.

- **(a) Re-cut it to the gradient field alone**, no mark, which is what a background layer is for.
- **(b) Replace it with `backgroundColor` alone** and delete the image — the XML then emits
  `@color/iconBackground`, confirmed in the plugin source.
- **(c) Leave it.**

> **RECOMMENDED: (b).** It satisfies criterion 1 outright, removes 544,703 bytes of repository and
> 377,692 of generated resources, and the existing `#E6F4FE` is already in `app.json` waiting to be
> used. (a) is the prettier answer and wants a design decision this plan has put out of scope — the
> gradient field is `DESIGN.md`'s Signature Gradient and choosing a crop of it is not housekeeping.
> **(c) is the only option that fails criterion 1** and is listed to be ruled out explicitly.
>
> **ANSWER 2026-11-17: (b), as recommended, and asked in its own round after q2.** The padded mark
> sits on flat `#E6F4FE`; `assets/android-icon-background.png` is deleted and `backgroundImage`
> comes out of `app.json`, so the plugin emits `@color/iconBackground`.
> **Note what this does to the shipped set: after this plan there is no `backgroundImage` at all**,
> so q5's test stops being a statement about the current files and becomes a guard against the pair
> being reintroduced. That is the form it was recommended in and it does not change — but it is
> worth saying plainly, because a reader who checks the test against `app.json` will find its
> premise false by design.

### Q4 — Does the new foreground get its own asset, or is `android-icon-foreground.png` rewritten in place?

> **RECOMMENDED: rewrite in place, keeping the filename — and keeping `.png`.** `app.json` already
> names it and the name is accurate; a new filename would leave the old one in the tree as a fourth
> copy, which is the problem this plan is adjacent to.
>
> **CORRECTED 2026-11-16 by q1's read, and this is the half that changed.** This question
> previously recommended converting it to **WebP** for plan 46's reasons. **That would not have
> built.** Expo's icon guide says "Use `.png` files"; `@expo/image-utils` registers `webp` as a
> MIME type so the extension gate passes, but decoding needs `sharp` — a global `sharp-cli` that is
> **not installed here** — and the `jimp-compact` fallback has no WebP decoder. Checked in this
> repo, not inferred: `Sharp.isAvailableAsync()` is `false` and `generateImageAsync` on
> `assets/mark.webp` fails with `Unsupported MIME type: image/webp`. **So the foreground stays a
> PNG, and plan 46's "WebP is simply better here" does not generalise past the JS bundle** — the
> bundler and the prebuild toolchain read images through completely different code.

### Q5 — What holds criterion 1?

- **(a) A test asserting that if `app.json` declares a `backgroundImage`, the `foregroundImage` has
  at least one transparent pixel.** Reads both files and the config; needs no new dependency,
  since the hash test already reads image bytes.
- **(b) A test pinning the foreground's hash**, like plan 46's drift guard.
- **(c) A comment in `app.json`.** (`app.json` admits no comments; listed to be ruled out.)

> **RECOMMENDED: (a), and it is the only one that states the actual invariant.** (b) would pin
> whatever is there, including the current broken file, which is exactly the failure mode plan 43
> recorded: *an assumed input shape passes a test derived on paper.* Under q3's recommended (b) the
> test still has work to do — it asserts the pair is never reintroduced, so it reads as "if there is
> a background image, the foreground must be able to show it".
>
> **ANSWER 2026-11-17: (a), as recommended.** And since q3 went to (b), that last clause is now the
> whole of the test's job: it is a reintroduction guard, vacuously true against the shipped
> `app.json` and failing the moment someone pairs an opaque foreground with a background image
> again. **The mutation in step 4 is therefore two-part** — restoring the opaque foreground *alone*
> must **not** fail it, since there is no `backgroundImage` left to pair with, so the mutation that
> proves the test is restoring **both**. Step 4 says so now; the one-part mutation the PRD
> originally specified would have "passed" while testing nothing.

### Q6 — Does `favicon.png` get dealt with in this plan?

It is the third 4.28 MB copy. `prd/32` q5 declined it as blocked on q1's vendor fact, which this
plan is about to pay for anyway.

> **RECOMMENDED: no — a follow-up, named in `build_plan.md` the day this lands.** Keeping it out
> holds this plan to one subject, and the saving is repository bytes only (`expo export` converts
> the favicon to a 14,510-byte `.ico`, measured in `prd/32`). **But the blocker genuinely clears
> here**, so it should be recorded as unblocked rather than left looking expensive.
>
> **ANSWER 2026-11-17: no, as recommended.** It goes into `build_plan.md`'s "What is still owed" as
> **unblocked** the day plan 47 lands, carrying `prd/32` q5's measurement with it so the next reader
> does not re-derive the 14,510 bytes.

### Q7 — What is the check, given it needs a device?

> **RECOMMENDED: an uninstall, a `npx expo run:android`, and a look at the launcher** — the icon in
> the app drawer, on the home screen, and in the recents switcher, plus the themed (monochrome)
> icon if the device's launcher offers it. **The user starts the emulator and the build**, per rule
> 1. Failure is a cropped head, a mark that has become noticeably smaller or larger than the
> monochrome version, or a visible seam between the two layers.
>
> **ANSWER 2026-11-17: the full look, as recommended — all four surfaces, the themed icon
> included.** The themed icon is not optional padding on this check: it is the surface **Q8 was
> answered to protect**, and the only one that can show the colour and themed marks drawing at
> different sizes. **One clause of the recommendation is now dead and should not be looked for** —
> under q3(b) there is a flat colour behind a transparent pad, so there are no two images to seam.
> What replaces it: `#E6F4FE` reading as a flat field, with the mark centred in it.

### Q8 — How big is the padded foreground? *(raised by the sign-off, 2026-11-17)*

**Not one of the original seven**, and it exists only because q2 went to (a). "Padded into the safe
zone" names a *maximum*, not a size — and the set already contains a layer that answered the same
question differently.

**Measured in the sitting, from the file rather than from this document:**
`assets/android-icon-monochrome.png`'s alpha bounding box is `(117, 123, 313, 299)` of 432, i.e.
insets of **27.1 / 28.5 / 27.5 / 30.8%** and a content box of **49 × 44 dp** of the 108dp canvas.
The 66dp safe zone is an inset of **19.44%** per side. So a foreground padded to the safe-zone
boundary draws the mark **66dp wide against the themed icon's 49dp — 1.35×**, which is the second
item on q7's own failure list. **The two numbers already in this PRD were never compatible**, and
nothing said so because nothing had put them side by side.

- **(a) Match the monochrome layer:** 27.1% per side, content ≈49dp.
- **(b) Fill the safe zone:** 21dp per side (19.44%), content 66dp, monochrome untouched.
- **(c) Fill the safe zone and re-cut the monochrome to 66dp as well.**

> **RECOMMENDED: (a).** It is what the monochrome entry under Edge cases already asks for in words
> ("the two layers should end up with *similar* insets"), and it is **inside both the 66dp and 72dp
> readings** — the one option that does not stake the icon on the vendor discrepancy this plan could
> not resolve. (b) ships a known q7 failure. (c) edits the one asset in the set that is currently
> right, which Edge cases forbids, and doubles the assets to cut.
>
> ~~**ANSWER 2026-11-17: (a), as recommended.** The foreground is padded to 27.1% per side
> (29.3dp of 108), not the 66dp safe-zone boundary…~~
>
> **STRUCK AND RE-DECIDED the same day, before any asset was cut, as (b) — the 66dp safe zone,
> 21dp (19.44%) per side.** The first answer was taken on the premise that
> `android-icon-monochrome.png` is this app's mark drawn as a second layer. **It is a chevron that
> is not this app's mark** (see the corrected Problem section), so "match the monochrome" was
> matching a placeholder, and q7's "noticeably smaller or larger than the monochrome version"
> compares two different pictures and cannot fail.
>
> **What replaced that premise is a measurement, not a preference:** the tile in
> `android-icon-background.png` — the only artefact in the set drawn by whoever drew the icon — is
> inset **19.53% per side (21.09dp), content 65.81dp**, which is the 66dp safe zone to **0.09dp**.
> The artwork was composed against the guarantee. Padding to the guarantee therefore *reproduces
> what was drawn* instead of inventing a size, and the ~44% excess margin the struck answer
> accepted in writing is not a cost anyone has to pay.
>
> **The check clause that moves with it:** q7's failure list loses "a mark noticeably smaller or
> larger than the monochrome version" — meaningless once the two layers depict different things.
> What replaces it is Q9's finding, which the look will also show: the themed icon is a chevron.
>
> **The lesson, and it is the second one this plan has produced about taking recommendations:**
> plan 46 said ask dependency-first; this plan's sign-off said re-read answers together because an
> interaction is nobody's question. Q8 adds the blunter one — **the sign-off measured the file the
> PRD pointed at and never looked at it.** `getbbox()` on an alpha channel cannot tell you the
> shape is wrong. One `Image.open(...).resize(...)` and a glance would have caught it before a
> question was asked, let alone answered twice.

### Q9 — The monochrome layer is a placeholder. In scope? *(raised by step 3, 2026-11-17)*

Found while re-deriving Q8. `assets/android-icon-monochrome.png` depicts a chevron, not this app's
mark, so **on Android 13+ themed-icon mode this app currently shows a shape that has nothing to do
with it** — and has since the RN rewrite (`63c771e`, where all three files arrived together).

- **(a) Leave it; record it as a follow-up candidate.**
- **(b) Remove `monochromeImage` from `app.json`.** Android 13–15 then does not theme the icon at
  all (the colour icon is shown in themed mode); Android 16 QPR2+ generates one from the colour
  layers.
- **(c) Cut a real monochrome from the AT lockup in this plan.**

> **RECOMMENDED: (a).** Scope puts "any change to the artwork itself" out of this plan, and
> reducing a gradient illustration to one colour is a design decision about what survives, not
> housekeeping. (b) is one line and stops shipping a wrong mark, but it trades an authored themed
> icon for a generated or absent one — the direction this PRD's Edge cases argued against.
>
> **ANSWER 2026-11-17: (a), as recommended.** Recorded in `build_plan.md`'s candidate list with the
> finding attached. **It is the second follow-up this plan has created** — the other is `favicon.png`
> (q6) — and the two are related only in that both are the duplicate-icon cleanup `prd/32` q5 left
> behind.

---

## Implementation plan

**Step 1 — The sign-off.** Put the seven questions above to the user, **q1 first and alone**, since
q2, q3 and q4 are all costed against its answer. Record every answer in this file.
*Check: the answers are written down here, and any that went against the recommendation says why.*
— **DONE 2026-11-17, in three rounds, and no answer went against a recommendation.** q1 alone
(2026-11-16, step 2 ran the same day); then q2, q5, q6 and q7 together with **q3 deliberately held
back**, because q2(b) would have deleted the background layer and made q3 moot — plan 46's ordering
lesson applied a second time inside one plan. q2 came back (a), so q3 was asked in its own round and
went to (b). **The sign-off also produced an eighth question** (Q8, the pad's size), found by
measuring the monochrome layer rather than quoting this PRD's own figures, and answered the same
sitting. **One clause of the plan died in the sign-off and one grew:** q7's "visible seam" is
unlookable under q3(b), and step 4's mutation became two-part.

**Step 2 — The vendor read** (q1). One `research` run into `docs/research/`, primary sources only,
plus its line in `docs/research/README.md` the same sitting. It must settle: the adaptive-icon
canvas and its guaranteed-visible region; what Expo expects in `foregroundImage`, `backgroundImage`
and `monochromeImage`; and whether a `.webp` is accepted in those slots (q4).
*Check (terminal, nobody at the keyboard): the file exists, carries its read date, and every claim
cites the page that owns it. The 72dp figure this PRD assumed is either confirmed or corrected — and
if it is corrected, every measurement in the Problem section is re-derived against the real number
before step 3 starts.* — **DONE 2026-11-16, and the check's conditional clause fired.**
`docs/research/android-adaptive-icon.md` (37 KB) plus its row in the index, same sitting.
**72 was corrected to 66** and the Problem section has been re-derived against it: 264px of 432,
84px per side, and a crop in which the head is gone rather than clipped. **Two of the read's
load-bearing claims were re-verified here rather than taken on the agent's word** — both Android
quotes are in the file, and the `.webp` failure was reproduced directly
(`Sharp.isAvailableAsync() === false`; `generateImageAsync` on `assets/mark.webp` throws
`Unsupported MIME type: image/webp`, on `assets/icon.png` succeeds).

**Step 3 — The layers.** Cut the new foreground **as a PNG** (q4, corrected), **delete
`assets/android-icon-background.png` and `app.json`'s `backgroundImage`** (q3), leaving
`backgroundColor: "#E6F4FE"` to be emitted as `@color/iconBackground`. Extend
`scripts/assets/generate-mark.py` (or add a sibling) so the cut is reproducible and its parameters
are recorded, exactly as plan 46 required of `mark.webp`.

**The inset is 21dp per side — 19.44% of 108 — the safe zone itself** (Q8, as re-decided). **The
script's header must record all three candidate numbers and why this one was taken**, citing
`docs/research/android-adaptive-icon.md`: 21dp (the 66dp design-guidance safe zone, taken); 18dp
(the API reference's 72dp, not taken); 29.25dp (the monochrome chevron's inset, the struck first
answer). It must also record **the measurement that settled it** — the deleted
`android-icon-background.png`'s tile at 19.53% / 21.09dp / content 65.81dp — because deleting that
file removes the evidence from the working tree.

— **DONE 2026-11-17.** `scripts/assets/generate-adaptive-icon.py` cuts
`assets/android-icon-foreground.png`: **432×432** (= 108dp × 4, the xxxhdpi scale, which makes 66dp
exactly 264px and 21dp exactly 84px, so no figure here rounds), RGBA PNG, LANCZOS, artwork centred
with full transparency outside. **4,489,518 → 105,173 bytes.** `android-icon-background.png`
deleted and `backgroundImage` removed from `app.json`; `backgroundColor` stays.
*Check (terminal): `npx expo prebuild --platform android` regenerates `mipmap-*`, and the generated
`ic_launcher_foreground.webp` now has `alpha` extrema of `(0, 255)` rather than `(255, 255)` — or,
under q3(b), `ic_launcher_background.webp` is gone from all five density folders.* — **BOTH halves
pass, and prebuild cleared `android/` first so nothing stale could fake it.** All five
`ic_launcher_foreground.webp` read `alpha=(0, 255)`; `ic_launcher_background.webp` is **gone from
all five**; `ic_launcher.xml` now reads `<background android:drawable="@color/iconBackground"/>`
and `colors.xml` carries `#E6F4FE`. **Generated foreground+background bytes: 861,034 → 219,102, a
74.6% fall**, and **4,929,048 bytes recovered from the repository**. The legacy `ic_launcher.webp`
and `ic_launcher_round.webp` are **byte-identical at all five densities**, which is the constraint
about the 48dp baseline holding in practice. And the thing the plan is actually for: the generated
foreground's alpha bbox is **exactly `(84, 84, 348, 348)`** — the safe zone to the pixel — so the
66dp crop that used to lose the character's head now contains the whole artwork.
*Check (terminal): `npx expo prebuild --platform android` regenerates `mipmap-*`, and the generated
`ic_launcher_foreground.webp` now has `alpha` extrema of `(0, 255)` rather than `(255, 255)` — or,
under q3(b), `ic_launcher_background.webp` is gone from all five density folders.*

**Step 4 — The test** (q5). In `__tests__/imagePayload.test.ts`, whose sweep already reads image
bytes. **The mutation is two-part, per q5's answer:** because q3(b) removes `backgroundImage`
entirely, restoring the opaque foreground *alone* must **not** fail this test — there is nothing for
it to pair with. The mutation that proves the test is **restoring the opaque foreground and the
`backgroundImage` together**, which must fail it, **and fail it alone**. Run the one-part mutation
as well and confirm it *passes*: a test that fails on the foreground by itself is testing the wrong
thing.
*Check (terminal): `npx jest && npx tsc --noEmit` green, and the mutation fails its own test and no
other.*

**Step 5 — The look** (q7). The user's, and it is the only check that can see the thing this plan is
for.
*Check: as q7 describes — uninstall, rebuild, and look at the launcher.*

---

## What this PRD does not know

Stated rather than guessed, so the next session does not treat any of it as settled. **Rewritten
2026-11-16 after q1's read: four of the five original entries are now answered, and the read
raised three of its own.**

**Answered by q1's read** — kept as one line each so nobody re-opens them:
- ~~The 72dp safe zone is assumed, not read.~~ Read. It is **66dp** per Android's design guidance,
  against 72dp in the API reference; this plan takes 66. See the new unknown below.
- ~~Whether `.webp` is accepted in the three `app.json` icon slots.~~ **No**, on this machine, and
  the docs say `.png` regardless. q4 was reversed.
- ~~Whether Expo insets the foreground for us.~~ **It does not**, confirmed by exhaustive search of
  the plugin directory.
- ~~Whether iOS is affected.~~ Was already answered before the read and the read did not disturb it.

**Still open, and the first is the read's own headline gap:**
- **Why Android publishes 66 and 72 in the same sentence template**, in two current first-party
  pages, neither acknowledging the other. **Taking 66 is a decision made under that uncertainty,
  not a reading of a settled fact**, and if the icon ever looks over-margined that is the first
  thing to revisit. 66 was chosen because it satisfies both readings and because it is the page
  Expo's own documentation links to.
- **Whether a machine with `sharp-cli` installed would accept `.webp` in these slots.** Not
  documented by Expo, not tested here. It does not matter while this plan ships a PNG, but it
  would decide the question differently on a CI box.
- **No source states a transparency requirement for the foreground, or a padding instruction.**
  Both are implied by the layering model; neither is written down by Android or Expo. So step 3's
  design follows from the geometry rather than from an instruction, which is worth knowing if
  anyone ever asks where the rule came from.
- **No pixel resolution is stated for `foregroundImage` or `monochromeImage`.** The icon guide's
  "at least 512x512 pixels" sits in a note that does not name the slot; Android states no pixel
  sizes at all. So the source resolution is ours to choose.
- **What the monochrome layer should contain** (colour, alpha, silhouette). No source says — only
  that it is tinted. Ours is already correct-looking and this plan does not touch it.
- **Expo's app config reference carries no date of any kind** — no body date, no front matter, no
  `Last-Modified`. Its staleness cannot be assessed from it, exactly the silence
  `mal-api-v2-fields.md` records for MAL's reference.
- **Whether the Play Store's own listing icon has the same problem.** A separate upload, not built
  from `app.json`, and nobody has looked.
- **The install-size effect is one-sided and small.** Removing the background layer saves 377,692
  bytes of generated resources; the foreground is likely to grow slightly if it gains padding and
  stays a PNG at this resolution. Nobody has measured the APK either way, and `prd/32`'s own
  "native install-size win is unmeasured" note still stands.
- **What the artwork is *supposed* to look like at launcher size.** This plan infers the intent
  from the monochrome layer's 27.1% inset. That is good evidence and it is not the same as being
  told.
