#!/usr/bin/env python
"""Regenerates assets/android-icon-foreground.png from assets/icon.png.

Why this exists: the Android adaptive icon's foreground layer was a byte-identical
copy of the store icon (assets/icon.png, 2048x2048, md5 ea8a3abd..., opaque at
every pixel including all four corners). That is the one layer in the set that
must have transparency and must keep its content inside a safe zone, and it had
neither, so two things were broken at once (prd/33, plan 47):

  * assets/android-icon-background.png could never be seen - 377,692 bytes of
    generated ic_launcher_background.webp across five densities, under an opaque
    layer - and backgroundColor "#E6F4FE" was dead for the same reason.
  * the launcher cropped the foreground to the canvas's guaranteed region, which
    cut the character's head off entirely.

This script cuts the layer the platform actually asks for: the artwork, scaled
into the safe zone, centred, with full transparency outside it.

------------------------------------------------------------------------------
THE INSET, AND WHY IT IS 21dp AND NOT THE OTHER TWO NUMBERS
------------------------------------------------------------------------------
Three candidate insets were on the table. All three are recorded here because a
future reader finding 84px where some other document says 72 or 117 must not
have to re-run plan 47's research to know which was taken and why.

  21.00 dp per side  (19.44%, content 66dp)  <- TAKEN
      Android's adaptive-icon *design guidance* guarantees the inner 66x66 dp of
      the 108dp canvas. See docs/research/android-adaptive-icon.md (read
      2026-11-16).

  18.00 dp per side  (16.67%, content 72dp)  <- NOT TAKEN
      The AdaptiveIconDrawable *API reference* says the inner 72x72 dp instead.
      Android publishes both figures, in two current first-party pages, and
      neither page acknowledges the other. 66 is taken because it satisfies both
      readings and 72 satisfies one, and because 66 is the page Expo's own
      documentation links to. Nobody knows why the two disagree; that is the
      research file's own headline gap.

  29.25 dp per side  (27.08%, content 49.5dp) <- NOT TAKEN, and this one was
      briefly signed off (prd/33 Q8) on the reasoning that it matched
      assets/android-icon-monochrome.png, whose alpha bounding box is
      (117, 123, 313, 299) of 432. That reasoning does not survive looking at
      the file: the monochrome layer is a plain chevron, NOT a monochrome
      rendition of this app's mark, so its inset is evidence about a placeholder
      and not about this artwork. Q8 was re-decided 2026-11-17 on the corrected
      facts.

What settled it is the file this plan deletes. assets/android-icon-background.png
(1024x1024, md5 63a592ff..., removed in the same commit as this script - read it
out of git history if you need it again) was not a careless duplicate: it was the
intended adaptive-icon composition, the artwork as an inset square tile on a
gradient field. Its tile edge is a hard discontinuity at exactly x=200 of 1024 -
an inset of 19.53% per side, 21.09 dp, content 65.81 dp. That is the 66dp safe
zone to within 0.09 dp. The artwork was composed against the guarantee, so
padding to the guarantee reproduces what was drawn rather than inventing a size.

------------------------------------------------------------------------------
THE OTHER PARAMETERS
------------------------------------------------------------------------------
  432x432   The canvas, and the one size that makes every figure here a whole
            number of pixels: 432 = 108 * 4, so 66dp is exactly 264px and 21dp
            is exactly 84px. It is also exactly what prebuild asks for at the
            largest density - withAndroidIcons.js:364 is
            ADAPTIVE_BASELINE_PIXEL_SIZE (108) * scale, and xxxhdpi is scale 4 -
            so nothing is upscaled. There is no density above xxxhdpi.
  PNG       Not WebP, and this is not a style choice. Expo's icon guide says
            "Use .png files", and on this machine WebP would not build at all:
            @expo/image-utils registers the MIME type so the extension gate
            passes, but decoding needs a global sharp-cli that is not installed
            here, and the jimp-compact fallback has no WebP decoder
            (Sharp.isAvailableAsync() is False; generateImageAsync throws
            "Unsupported MIME type: image/webp" on assets/mark.webp and succeeds
            on assets/icon.png). Note the trap: prebuild *writes*
            ic_launcher_foreground.webp, but every code path returns PNG bytes,
            so the output filenames say nothing about input support. plan 46's
            "WebP is simply better here" does not generalise past the JS bundle.
  RGBA      The whole point. Alpha must read (0, 255) - transparent outside the
            tile, opaque inside it - or the background layer is hidden again.
  LANCZOS   The resize filter, matching scripts/assets/generate-mark.py.

Expo adds no inset of its own: inset, padding, safeZone, 72 and 66 occur zero
times in @expo/prebuild-config/build/plugins/icons/, and the resize is
resizeMode 'cover' onto the full 108dp canvas. So the padding has to be baked
into this file and no app.json option will add it.

Usage: python scripts/assets/generate-adaptive-icon.py   (from the repo root)
Needs Pillow. Run it only to regenerate the asset deliberately - and re-run it
whenever assets/icon.png changes, since this is a cut of that file.
"""

import hashlib
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'assets' / 'icon.png'
OUT = ROOT / 'assets' / 'android-icon-foreground.png'

# The adaptive-icon geometry, in dp, exactly as the research file states it.
CANVAS_DP = 108
SAFE_ZONE_DP = 66

# 4 = the xxxhdpi scale factor, which makes the canvas 432px and every figure
# below a whole number of pixels.
SCALE = 4
CANVAS_PX = CANVAS_DP * SCALE          # 432
CONTENT_PX = SAFE_ZONE_DP * SCALE      # 264
INSET_PX = (CANVAS_PX - CONTENT_PX) // 2  # 84

assert CANVAS_PX - 2 * INSET_PX == CONTENT_PX, 'the inset must divide evenly'

source = Image.open(SRC)
if source.size[0] != source.size[1]:
    raise SystemExit(
        f'{SRC.name} is {source.size[0]}x{source.size[1]}, not square. This cut '
        'centres a square tile; re-decide the geometry before regenerating.'
    )

# The artwork is full-bleed - its non-white content fills 97.9% of the square,
# measured at three tolerances - so the whole image is the tile. Nothing is
# cropped out of it here; it is scaled down and surrounded by transparency.
tile = source.convert('RGBA').resize((CONTENT_PX, CONTENT_PX), Image.LANCZOS)

canvas = Image.new('RGBA', (CANVAS_PX, CANVAS_PX), (0, 0, 0, 0))
canvas.paste(tile, (INSET_PX, INSET_PX))
canvas.save(OUT, 'PNG')

# Self-check: the defect this whole plan is about is an opaque foreground, so the
# script refuses to leave one behind.
extrema = Image.open(OUT).getchannel('A').getextrema()
if extrema != (0, 255):
    raise SystemExit(
        f'{OUT.name} has alpha extrema {extrema}, expected (0, 255). A foreground '
        'with no transparent pixel hides the background layer - that is the bug.'
    )

written = OUT.read_bytes()
print(f'{OUT.relative_to(ROOT)}: {len(written)} bytes')
print(f'{CANVAS_PX}x{CANVAS_PX}, tile {CONTENT_PX}px inset {INSET_PX}px per side '
      f'({100 * INSET_PX / CANVAS_PX:.2f}%, {CANVAS_DP * INSET_PX / CANVAS_PX:.2f} dp)')
print(f'alpha extrema: {extrema}')
print(f'sha256: {hashlib.sha256(written).hexdigest()}')
