# prd/43 — Two icon slots pointing at the wrong file

Round twenty-eight's second of two, written 2026-11-19 under the suspension of the one-PRD-per-sitting
rule. **A deliberate fold the user chose over two separate files**: both halves are `prd/33`
follow-ups, both touch `app.json`'s icon slots and `assets/`, and the favicon half is one line
against one deletion — too thin to be a PRD of its own. **Unsigned.**

The surface is `app.json` (two of its four icon slots), `assets/`, and one new generator script
beside the two that already exist. No app code, no domain logic, no network, no migration.

---

## What was verified in the sitting, and what it changed

**Everything below was measured from the files on 2026-11-19, not quoted from the carried entries.**
Two of the entries were accurate, one carried a superseded instruction that is now actively
misleading, and the measurement produced a fourth option nobody had listed.

**1. The favicon count is two, and that is confirmed rather than re-derived.** `md5sum`:
`assets/icon.png` and `assets/favicon.png` are both `ea8a3abd391f913068e74b4308302596`, both
**4,489,518 bytes**. `android-icon-foreground.png` is **105,173** since plan 47 step 3 and
`splash-icon.png` is gone. Round twenty-seven already corrected the stale "third copy"; this is the
re-check, not a second derivation.

**2. `build_plan.md`:4278 carries an instruction that the file itself overturns fourteen lines
later, and a reader who lands on it will conclude the shipped icon is broken.** It says *"Step 3's
inset is 27.1% per side (29.3dp), not the 21dp the PRD had written"* and then — in bold — **"A later
reader must not 'fix' 29.3 back to 21 without re-cutting the monochrome in the same commit."**
**The shipped asset is 21dp.** `assets/android-icon-foreground.png`'s alpha bbox is
`(84, 84, 348, 348)` of 432 — an inset of **19.44%**, content **66dp**. That is correct and
deliberate: `prd/33` Q8's first answer was **struck and re-decided the same day, before any asset was
cut**, and `scripts/assets/generate-adaptive-icon.py`'s header records all three candidate insets and
why 21dp was taken. So `build_plan.md`'s step-3 bullet was **a live instruction describing a decision
that was reversed**, telling a future reader to undo the right answer.
**Struck in the writing sitting, 2026-11-19, rather than left as a step** — a misleading live
instruction in the file every session reads is not something to carry for the length of a sign-off.
Recorded here because it is what the verification found, not because work is owed on it.

**3. `prd/33` Q9's option (c) — "cut a real monochrome from the AT lockup" — is not a cut, and the
measurement is what shows it.** Three reductions of `assets/icon.png` were rendered in the sitting:
- **Luminance > 205** (16.8% of the canvas): gives a clean, solid **A**, the sakura flower, and the
  tile's own frame. **The T is absent** — it is an orange/teal gradient stroke in the mid band.
- **Luminance < 110** (11.8%): the character silhouette and some stray petal fragments. No monogram.
- **Light ∪ saturated-warm**, the obvious way to recover the T: pulls in **the whole coral half of
  the background gradient**, because the T's colour family is the background's colour family.

**So no threshold isolates "AT", and there is no vector master to cut from** — `assets/icon.png` is a
2048×2048 raster and `mark.webp` is derived from it. Option (c) means **drawing**, which is a design
commission rather than housekeeping, exactly as Q9 said — but for a reason Q9 did not have.

**4. There is a fourth option, it was not on Q9's list, and it is measured: the A alone extracts
cleanly, by script.** Taking the >205 band inside a 40px frame margin and keeping the largest
connected component gives one component of **11,685 px** against a next-largest of **713** — the
letterform, unambiguously. Its bbox is **185 × 240** of 432; fitted to the 66dp safe zone and centred
it covers **7.6%** of the canvas in ink. **The placeholder chevron covers 7.1%**, so the replacement
lands within half a point of the weight the slot ships today, and it reads as a brush-stroke **A** at
48px. Rendered at both sizes in the sitting.

**5. The geometry question Q8 agonised over is already answered and paid for.**
`docs/research/android-adaptive-icon.md` finding 4 records that [DESIGN]'s only geometric statement
about the monochrome layer is Figure 6's alt text, which frames it **the same 66/108 way as the colour
layers**, and that *"neither page states a separate safe zone for the monochrome layer."* The colour
foreground now sits at 66dp. So a replacement has a stated size and nobody re-opens the vendor
discrepancy. **One asymmetry to carry, because "both at 66dp" is not "the same apparent size":** the
foreground's 66dp box holds the whole framed tile, a monochrome's holds bare ink. **Ink coverage
(7.6% against 7.1%) is the comparison that means something**, and it is the figure to hold.

**6. No new vendor read is needed, which breaks a five-round streak.** The last five plans each
opened with a q1 that was a vendor read asked alone. Everything this plan needs is already in
`docs/research/android-adaptive-icon.md`: the monochrome layer's framing (finding 4), that **no
source anywhere states what it should contain** — "no colour, alpha or silhouette requirement in
[DESIGN], [REF], the Android 13 features page, or either Expo page — only that it is 'tinted'"
(gap 6) — that **Android 16 QPR 2+ themes icons for apps that ship no monochrome layer at all**
(finding 4), and the whole `web.favicon` pipeline (finding 11). **Cite it; do not re-fetch it.**

**7. The placeholder's own recipe, measured, because a replacement should match it:** one flat RGB
(`125,125,125`) across all **13,332** opaque pixels, **748** antialiased edge pixels, everything else
fully transparent. **The alpha carries the shape and the colour is thrown away by the platform.**
That is our convention rather than a requirement — see 6 — and it should be written down as such.

**8. `favicon.png` is referenced from exactly one place**: `app.json`:24. Nothing in `src/`, `app/`,
`public/`, `scripts/` or `__tests__/` names it.

## Problem

**Two of `app.json`'s four icon slots point at the wrong file, in two different ways, and both were
left behind by plan 47.**

**`android.adaptiveIcon.monochromeImage` → a chevron that is not this app's mark.**
`assets/android-icon-monochrome.png` depicts a plain **∧**. The app's mark is a coral→blue tile
carrying a character silhouette, a brush "AT" monogram, an enso-like ring and sakura petals — the
chevron has none of it: no character, no letters, no ring. Any user on **Android 13+ with themed
icons enabled** has been shown a shape unrelated to this app since the RN rewrite (`63c771e`, where
all three icon files arrived together). It is the one slot in the set that is still wrong after plan
47, and it is wrong in the way a user can see.

**`web.favicon` → a byte-identical copy of `icon.png`.** 4,489,518 bytes of repository held for an
output the exporter converts to a **14,510-byte** `.ico`. Worse than redundant in principle:
`@expo/cli`'s `favicon.js` passes the source through `generateImageAsync` at **48 × 48** with
`resizeMode: 'contain'` before writing the ICO at sizes `[16, 32, 48]`, so **everything above 48px of
that 2048px source is discarded at build time**. The cost is repository bytes only — which is why
this half is cheap, and why it is folded in here rather than given a file.

## Success criteria

1. **Android 13+ themed mode stops showing a shape that is not this app's.** Whatever the answer to
   q1, the chevron is not still shipping when this plan lands.
2. **If a replacement mark is cut, it is cut by a committed script**, re-runnable from
   `assets/icon.png`, with its parameters and its rejected alternatives in the header — the standard
   `scripts/assets/generate-mark.py` and `generate-adaptive-icon.py` already set.
3. **The replacement's ink weight is stated and defended as a number**, not eyeballed: 7.6% of the
   432 canvas against the placeholder's 7.1%, both inside the 66dp safe zone.
4. **`assets/favicon.png` is gone and the exported `favicon.ico` is byte-identical to today's.**
   Provable rather than hopeful: the two sources are byte-identical, so the same pipeline on the same
   bytes must produce the same output — and the step re-runs the export and diffs it anyway.
5. **Repository assets fall by 4,489,518 bytes** and no runtime payload changes at all — not the web
   bundle, not the APK. (The `.ico` is the same file; the monochrome layer is tens of KB either way.)
6. ~~**`build_plan.md`:4278's superseded instruction no longer tells a reader to undo the shipped
   foreground inset.**~~ **Already done, 2026-11-19, in the sitting that found it** — see
   verification 2. Kept as a numbered criterion so the plan's record of why it changed is not
   orphaned from the change.
7. **No new vendor read**, and no fact in this plan that `docs/research/android-adaptive-icon.md`
   already holds is re-derived from the web.
8. **One device check, not two** — folded with plan 47 step 5, which is owed anyway. See q6.

## Scope

**In:**
- `app.json`: `web.favicon`, and `android.adaptiveIcon.monochromeImage` if q1 removes it.
- `assets/favicon.png`: deleted.
- `assets/android-icon-monochrome.png`: replaced or deleted, per q1.
- One new script under `scripts/assets/` if q1 is (d), beside the two that exist.
- `build_plan.md`:4278 — the superseded Q8 instruction.
- `DESIGN.md`: one line on what the themed icon depicts, if a replacement is cut (q7).
- A test assertion, **as an extension of plan 47 step 4's test rather than a competing one** (q5).

**Out, each with its reason:**
- **`assets/icon.png` itself.** It is the store icon and the source every other asset is derived
  from; 2048² is right for that slot. Nothing here shrinks it.
- **The colour foreground layer and its 21dp inset.** Settled by `prd/33` Q8's second answer and
  composed against the 66dp guarantee to 0.09dp. This plan reads that decision; it does not reopen
  it. The only thing it touches nearby is the stale *record* of it.
- **`android.adaptiveIcon.backgroundColor`.** Plan 47's, and visible only behind the colour layers.
- **Redrawing the artwork.** Option (c)'s drawing commission is the one thing this plan will not do
  on its own authority — see q1, where it stays available and is not recommended.
- **iOS.** It has no themed-icon slot in this config and no favicon.
- **`public/favicon.ico`.** Documented to win outright over `web.favicon`
  (`docs/research/android-adaptive-icon.md` finding 11), so it is a real third option for that half —
  and declined in q4, because it trades a generated artefact for a committed binary that stops
  following the artwork.

## Constraints

- **The alpha carries the shape.** Finding 7: the slot ships one flat colour over an alpha mask, and
  the platform tints it. A replacement keeps that shape of file even though **no vendor page requires
  it** (finding 6) — and the script header is where that gets said, since nothing else will.
- **Nothing is cut from the monochrome's geometry.** Its inset is evidence about a placeholder, which
  is precisely the error `prd/33` Q8 made and had to strike. The authority for a replacement's size
  is the **66dp safe zone**, and the comparison that matters is **ink coverage**, not the bbox.
- **The favicon source must stay a PNG.** `generateImageAsync` is the same pipeline that made `.webp`
  unusable in the Android icon slots on this machine (no global `sharp-cli`, and `jimp-compact` has
  no WebP decoder), and `Ico.js` parses its intermediate with `parse-png`. So "point it at
  `mark.webp`, it is 28 KB" is **not available** — a trap worth naming, because `mark.webp` is
  otherwise the obvious small file to reach for.
- **Plan 47 step 4's test is not yet written.** Steps 4 and 5 of that plan are still owed, and step 4
  is the test that pins the foreground's invariant. **This plan must not write a second test over the
  same assets** — q5.
- **The check needs a device and a themed-icon setting**, which is why q6 folds it into plan 47 step
  5 rather than asking for a second uninstall-and-rebuild cycle.

## Edge cases

- **Android 13–15 with no monochrome layer** (q1 option (b)): the launcher shows the **colour** icon
  in themed mode. Not broken, but not themed either — the app opts out of a feature it is currently
  implementing wrongly.
- **Android 16 QPR 2+ with no monochrome layer:** the OS **generates** one (finding 4). Unknown, and
  honestly so: what it generates from a gradient tile with a dark character on it is not documented,
  and this repo cannot test it.
- **Themed icons off** — which is the default: nothing in the monochrome half is visible at all, to
  anybody. That is the honest sizing of this half's user impact, and it is why it is folded with a
  one-line change rather than given a plan.
- **A launcher that does not support themed icons:** same as above.
- **The A alone as the app's themed mark** (q1 option (d)): it is half the lockup. At 48dp two
  overlapping brush letters are mush and one is legible — the measurement in finding 4 — but "the
  themed icon says A where the app says AT" is a real inconsistency, and it is the user's to accept
  or refuse.
- **The sakura speck and the tile frame** in the >205 band: both excluded by the largest-component
  rule and the 40px frame margin, with a 16:1 margin between the letterform and the next component.
  Not a tuning knob anybody has to guess at.
- **A future artwork change** breaks the extraction silently — the script would pick whatever the
  largest light component then is. The test (q5) is what turns that into a failure instead of a
  surprise.
- **`expo export` with `web.favicon` missing** is a **warning, not a failure** (finding 11), so a
  wrong path here does not fail a build — it ships a site with no favicon. Another reason the step
  re-runs the export and looks at the output rather than trusting the edit.

## Open questions

**1. What happens to the monochrome slot?** The three from `prd/33` Q9, plus the one the measurement
produced:

- **(a) Leave it.** Keeps shipping a chevron that is not this app's mark. The status quo, and the
  only option that fails criterion 1.
- **(b) Remove `monochromeImage` from `app.json`.** One line, no asset. Android 13–15 show the colour
  icon unthemed; 16 QPR 2+ generates one.
- **(c) Draw a real monochrome of the AT lockup.** Finding 3: this is a drawing commission, not an
  extraction — there is no vector master and no threshold recovers the T.
- **(d) Cut the A alone, by script.** Finding 4: measured, reproducible, 7.6% ink against the
  chevron's 7.1%, legible at 48px.

*Recommended: **(d)**.* It is the only option that both stops shipping a foreign shape **and** keeps
an authored themed icon, and the measurement is what makes it cheap — a script in the shape of the
two already in `scripts/assets/`, not a design sitting. **(b) is the honest fallback** and should be
taken without hesitation if you do not want the A standing for the app: it is one line and it is
strictly better than (a). **(c) stays available and is not recommended from here** — if the themed
icon deserves a drawn AT, that is a commission with a brief, not a step in a housekeeping plan.

**2. If (d), where does the script live and what does it take as input?**

*Recommended: **`scripts/assets/generate-monochrome.py`, regenerating from `assets/icon.png`***, beside
`generate-mark.py` and `generate-adaptive-icon.py`. Same precedent, same header convention: the
parameters (the >205 band, the 40px frame margin, the largest-component rule), the **16:1 component
margin** that makes the rule safe, the rejected alternatives from finding 3, and the one sentence
saying the alpha carries the shape because no vendor page says anything at all about content.

**3. If (d), how is the A sized on the canvas?**

*Recommended: **fitted to the 66dp safe zone and centred**, which is what produced the 7.6% figure.*
It matches the colour foreground's framing, it is what [DESIGN]'s Figure 6 describes for this layer,
and the resulting ink weight lands within half a point of what the slot ships today. The alternative
— sizing to match the chevron's ink coverage exactly — is matching a placeholder, the error Q8 had to
strike.

**4. What happens to `favicon.png`?**

- **(a) Point `web.favicon` at `./assets/icon.png` and delete `favicon.png`.**
- **(b) Commit a `public/favicon.ico` and drop the slot** — documented to win outright.
- **(c) Generate a small dedicated PNG source.**

*Recommended: **(a)**.* One line, one deletion, **−4,489,518 bytes**, no new binary, and the output
is identical **by construction** rather than by hope: byte-identical input through the same pipeline.
(b) removes the conversion too, but commits a binary that stops following the artwork — the favicon
would silently keep showing the old mark after any icon change. (c) is (b)'s cost without (b)'s
benefit, given the pipeline discards everything above 48px anyway.

**5. What holds this, given plan 47 step 4's test is owed and not yet written?**

*Recommended: **extend that test when it lands; do not write a second one now**.* Plan 47 step 4
pins the foreground's invariant over the same assets, and two tests over one directory drift apart —
`build_plan.md` plan 18 is this repo's standing bug report for exactly that. What this plan adds to
it: **`assets/favicon.png` does not exist**, **every path in `app.json`'s icon slots resolves**, and —
if (d) — the monochrome's **ink coverage and centroid**, asserted as an invariant rather than a hash,
the way plan 47 q5 already decided for the foreground. **This makes plan 47 step 4 a dependency of
this plan's step 4**, which q6 then uses.

**6. Build and check order against plan 47 steps 4 and 5, both owed?**

*Recommended: **plan 47 step 4 (the test), then this plan's code, then ONE device check covering
both**.* Plan 47 step 5 is an uninstall, a `npx expo run:android` and a look at the launcher; this
plan's check is the same cycle with themed icons switched on. Running them separately costs the user
two rebuilds for one rebuild's worth of looking. **Folding is safe here specifically because the
surfaces are disjoint** — the ordinary launcher icon is plan 47's work and the themed icon is this
plan's, so a failure still attributes cleanly to one change. That is the condition, not a hope: if
anything in this plan ever touched the colour layers, the checks would have to come apart again.

**7. Does anything get written down outside the code?**

*Recommended: **one line in `DESIGN.md`** if (d) or (c) lands — what the themed icon depicts and why
it is not the full lockup — and **the `build_plan.md`:4278 correction either way** (criterion 6).
Nothing in `CLAUDE.md`: it says nothing about icons today and this is not the change that should
start.

## Steps

**Step 1 — the sign-off.** The seven questions. **q1 is the only one with a real fork**: (b) makes
this a two-line plan and (d) makes it a four-step one. q4–q7 can be answered together.
*Check: every answer written into this file, and any that went against a recommendation says why.*

**Step 2 — the favicon, which is independent of everything else.** `app.json`'s `web.favicon` →
`./assets/icon.png`; `git rm assets/favicon.png`.
*Check (mechanical, this step's own gate): run `npx expo export --platform web` and confirm
`dist/favicon.ico` is **14,510 bytes** and byte-identical to the current output. Identical is the
pass; any difference means the pipeline is not what finding 11 says and the step stops.*

**Step 3 — the monochrome.** Assuming (d): `scripts/assets/generate-monochrome.py` with the header
Q2 describes, run once to produce `assets/android-icon-monochrome.png` (432 × 432, one flat colour
over an alpha mask, A fitted to the 66dp safe zone), `app.json` unchanged. Under (b) this step is a
one-line deletion in `app.json` plus `git rm assets/android-icon-monochrome.png`, and steps 4's
monochrome clauses fall away with it.
*Check (mechanical): re-running the script reproduces the committed file byte for byte, and the
generated `android/.../ic_launcher_monochrome.webp` exists after a prebuild.*

**Step 4 — the test, extending plan 47 step 4's.** The three assertions from q5. Every figure stated
in the test comes from this file, not from a run.

**Step 5 — the check (the user's), folded with plan 47 step 5.** One uninstall, one
`npx expo run:android`, one look:

1. **The ordinary launcher icon** — plan 47 step 5's clause, unchanged: the mark centred on a flat
   `#E6F4FE` field, nothing cropped, the character's head intact. **Failure: anything cut off at the
   mask edge.**
2. **Turn themed icons on** (Settings → Wallpaper & style → Themed icons, on Android 13+) and look
   at the home screen and the drawer. **Expected under (d):** a single tinted **A** in the system's
   theme colour, about the same visual weight as the other themed icons beside it. **Failure:** the
   chevron still there (the asset did not replace), a solid blob (the alpha did not survive), or an
   A noticeably heavier or lighter than its neighbours — which is the ink-coverage figure being
   wrong, and the fix is the fit in q3, not a redraw.
   **Expected under (b):** this app's icon is the **only** unthemed one in the row — the colour tile
   among tinted marks. That is the accepted cost of (b), not a failure.
3. **The web favicon:** open the deployed site (or `npx expo start --web`) and look at the browser
   tab. **Expected:** exactly what is there today. **Failure:** a blank or default favicon, which
   means the slot path is wrong — and recall that a missing source is only a *warning* at export, so
   the build will not have told you.
4. Report all three. Clause 2 is the one worth photographing, since it is the surface nobody has
   looked at since the RN rewrite.

---

## SIGNED OFF 2026-11-19

**All seven answered, every one as recommended, the day after the file was written.** The sitting
re-measured every load-bearing figure in this file from the assets themselves before putting
anything to the user, and **every one of them reproduced** — which is the first time in nine rounds
that a verification pass changed nothing material. What it did add is in "What the sign-off's own
measurement found" below, and one of those three items changes how step 4 must be written.

**The answers:**

1. **q1 — (d), cut the A alone, by script.** The option the measurement produced and the one that
   both stops shipping a foreign shape and keeps an authored themed icon. The accepted cost is
   stated rather than discovered: **the themed icon says A where the app says AT**, and the user
   took that in preference to (b)'s one unthemed tile in a row of tinted ones.
2. **q2 — `scripts/assets/generate-monochrome.py`, regenerating from `assets/icon.png`**, beside the
   two that already exist. Verified: `scripts/assets/` holds exactly `generate-mark.py` and
   `generate-adaptive-icon.py`, and both carry the header convention this one inherits.
3. **q3 — fitted to the 66dp safe zone and centred.** Reproduced independently: the 185 × 240 bbox
   fitted to 264 × 264 and centred gives **7.60%** ink on the 432 canvas, against the placeholder's
   measured **7.14%**. The figure in criterion 3 stands exactly as written.
4. **q4 — (a), point `web.favicon` at `./assets/icon.png` and delete `assets/favicon.png`.**
   Verified: the two files are md5-identical at 4,489,518 bytes and `favicon.png` is named from
   exactly one place, `app.json`:24.
5. **q5 — extend plan 47 step 4's test when it lands; do not write a second one.** Verified: there
   is no icon or asset test in `__tests__/` today, so there is nothing to collide with yet and
   nothing to extend yet either. **See finding 3 below — the assertions must carry a tolerance.**
6. **q6 — plan 47 step 4 (the test), then this plan's code, then ONE device check covering both.**
   The disjointness condition holds under (d): this plan touches `monochromeImage`, `web.favicon`
   and two files in `assets/`, and nothing in the colour layers.
7. **q7 — one line in `DESIGN.md`** (what the themed icon depicts and why it is not the full
   lockup), and the `build_plan.md`:4278 correction, **which was already made in the writing
   sitting** — confirmed still struck at `build_plan.md`:4328.

### What the sign-off's own measurement found

**1. The chevron and the candidate were both rendered and looked at, not inferred.** The shipped
`android-icon-monochrome.png` is a plain **∧** with none of the mark in it, at 432px and at 48px.
The extracted A reads as a brush-stroke **A** at 48px. The 48px legibility claim in finding 4 was
the one thing in this file that could not be settled by arithmetic, and it is now settled by
looking — which is also the lesson plan 47 step 3 paid for.

**2. The "next-largest of 713" is a family, not a speck.** The light band inside the 40px margin
yields **16** components: the letterform at ~11,690 px, then **714, 691, 691, 669** and smaller —
petal fragments, four of them, not one. **The 16:1 margin and the largest-component rule are
unaffected**, and the ratio in finding 4 is right. The script header (q2) should say *family of
petal fragments* rather than repeat the single figure, or the next reader measures it again.

**3. The pixel count is resampler-dependent, and this changes step 4.** An independent
LANCZOS 2048 → 432 reduction gave the largest component as **11,692 px** where the writing sitting
measured **11,685**. The bbox (**185 × 240**) and the fitted ink coverage (**7.60%**) were identical
to the digit. So the two figures that are stable across reduction paths are the ones to assert, and
the raw pixel count is not. **Two consequences, both binding:**
- **Step 4's assertions take a tolerance** — ink coverage and centroid within a stated band, never
  an exact pixel count and never a file hash. q5 had already said "an invariant rather than a hash";
  this is the measurement that shows the invariant itself needs a band.
- **Step 3's check — "re-running the script reproduces the committed file byte for byte" — is only
  true on the same Pillow build and the same resampling path.** It stays as the step's own gate
  because it is run in the same sitting on the same machine, but it is **not** a property the test
  may rely on, and the step should pin the Pillow version it was run under in the script header the
  way `generate-adaptive-icon.py` pins its numbers.

### Build order, which the answers create

**Step 2 (the favicon) is independent of all of it and can land first and alone** — one line, one
deletion, its own mechanical export-and-diff gate. **Steps 3–5 sit behind plan 47 step 4**, which q5
and q6 together make a hard dependency: the test this plan extends does not exist yet. So the order
is **plan 57 step 2 → plan 47 step 4 → plan 57 step 3 → plan 57 step 4 → one folded device check**
(plan 47 step 5's three clauses plus this plan's themed-icon and favicon clauses, one uninstall and
one `npx expo run:android` between them).
