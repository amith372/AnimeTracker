#!/usr/bin/env python
"""Regenerates assets/android-icon-monochrome.png from assets/icon.png.

Why this exists: the Android adaptive icon's monochrome layer - the one the OS
tints and shows when "Themed icons" is on, Android 13+ - was a plain chevron
with none of this app's mark in it. No character, no letters, no ring, no
petals. It arrived with the RN rewrite (63c771e) alongside the other two icon
files and nobody had looked at it since, so every user with themed icons on has
been shown a shape unrelated to this app (prd/43, plan 57).

This script cuts the one part of the mark that can be extracted from the raster
without drawing anything: the brush A.

------------------------------------------------------------------------------
WHAT IT EXTRACTS, AND WHY NOT THE WHOLE LOCKUP
------------------------------------------------------------------------------
Three reductions of assets/icon.png were rendered and looked at before this was
written (prd/43 finding 3). All three are recorded here so that a future reader
who wants the AT does not have to re-run the measurement to find out why it is
an A.

  the >205 luminance band          <- TAKEN, and it yields the A alone
      A clean A, plus the sakura and the tile frame. THE T IS ABSENT: it is a
      warm mid-band stroke, not a light one, so no luminance threshold reaches
      it.
  the <110 band                    <- NOT TAKEN
      The character silhouette. A different subject, not the monogram.
  light UNION saturated-warm       <- NOT TAKEN
      The obvious way to recover the T, and it drags in the whole coral half of
      the background with it.

So a monochrome AT is a DRAWING COMMISSION, not an extraction - there is no
vector master (icon.png is a 2048px raster and assets/mark.webp derives from
it). prd/43 q1 took the A on that basis, with the cost stated rather than
discovered: the themed icon says A where the app says AT. If that is ever
revisited, the answer is a drawn AT with a brief, not another threshold.

------------------------------------------------------------------------------
THE PARAMETERS
------------------------------------------------------------------------------
  432x432   The canvas, same as scripts/assets/generate-adaptive-icon.py and
            for the same reason: 432 = 108 * 4 (the xxxhdpi scale), so 66dp is
            exactly 264px and 21dp is exactly 84px, and prebuild upscales
            nothing.
  > 205     The luminance band, on PIL's L conversion (ITU-R 601-2 luma) of the
            432px reduction. Inside the frame margin it selects 15,432px.
  40 px     The frame margin: only pixels at least 40px from each canvas edge
            are considered. This is what excludes the tile's own light frame,
            which would otherwise be one enormous ring-shaped component.
  largest   The rule that picks the letterform out of the band, and the reason
  component it needs no tuning knob: 8-connectivity labels the band into 16
            components, the letterform at 11,692px and then a FAMILY OF PETAL
            FRAGMENTS at 714, 691, 691, 669 and smaller. A 16:1 margin to the
            next one, so there is no threshold anybody has to guess at. (Said
            as a family deliberately - prd/43's writing sitting reported "a
            next-largest of 713" as though it were one speck, and the sign-off
            found four of them.)
  66dp      The authority for the size: the component's bbox is 185 x 240 of
            432, and it is scaled to fit the 264px safe zone and centred.
            NOT sized to match the chevron's ink coverage - that would be
            matching a placeholder, which is the exact error prd/33 Q8 made and
            had to strike.
  PNG       Not WebP. Same constraint as the foreground script: @expo/
            image-utils needs a global sharp-cli to decode WebP and there is
            none on this machine, so prebuild would fail on a .webp source even
            though it WRITES .webp outputs.
  LANCZOS   The resize filter, matching the other two scripts.
  flat      The file is one flat colour (black) over an alpha mask, because the
  colour    ALPHA CARRIES THE SHAPE and the platform supplies the colour. Worth
            saying here because nothing else will: no vendor page states what a
            monochrome layer should contain, only that it is "tinted"
            (docs/research/android-adaptive-icon.md, read 2026-11-16). The
            flat-colour-over-alpha shape is what the placeholder did and what
            every tinted-icon rendering assumes; it is not a documented
            requirement.

------------------------------------------------------------------------------
INK COVERAGE, AND A CORRECTION TO THE TWO NUMBERS IN prd/43
------------------------------------------------------------------------------
prd/43 criterion 3 asks for the ink weight as a number rather than an eyeball,
and states "7.6% of the 432 canvas against the placeholder's 7.1%". Both
figures were re-measured here before being trusted, and THEY WERE NOT MEASURED
THE SAME WAY - so the comparison as written is not apples to apples.

  7.60%  reproduces exactly as the share of canvas pixels with alpha > 127
         (half coverage), and it is stable to 0.004pp across all four Pillow
         resampling filters: LANCZOS 7.6035%, BICUBIC 7.6030%, BILINEAR
         7.6062%, NEAREST 7.6051%.
  7.14%  reproduces exactly as the chevron's count of FULLY OPAQUE pixels
         (alpha == 255): 13,332 of 186,624. At alpha > 127 the same file is
         7.35%.

This script therefore reports coverage at alpha > 127 for both files, which is
the definition that survives finding 3's resampler point: counting only alpha
== 255 on an antialiased mask gives 6.61% under LANCZOS and 7.21% under BICUBIC
from identical geometry, so it is a property of the filter, not of the artwork.

Under one definition the candidate is 7.60% against the placeholder's 7.35%;
under the other, 6.61% against 7.14%. The direction flips, the magnitude does
not - either way the two are within half a point, which is what criterion 3 was
asking. DO NOT "fix" the 7.1% in prd/43 by substitution: it is a correct
alpha == 255 measurement of a different thing.

Usage: python scripts/assets/generate-monochrome.py   (from the repo root)
Needs Pillow; run under 12.3.0 if you need the committed file reproduced byte
for byte. prd/43 finding 3 is explicit that byte reproduction is only true on
the same Pillow build and the same resampling path, so it is this step's own
gate and NOT a property any test may rely on. Re-run this whenever
assets/icon.png changes, since the file is a cut of it.
"""

import hashlib
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'assets' / 'icon.png'
OUT = ROOT / 'assets' / 'android-icon-monochrome.png'

# The adaptive-icon geometry, in dp, exactly as the research file states it.
CANVAS_DP = 108
SAFE_ZONE_DP = 66
SCALE = 4                                 # the xxxhdpi scale factor
CANVAS_PX = CANVAS_DP * SCALE             # 432
CONTENT_PX = SAFE_ZONE_DP * SCALE         # 264

# The extraction parameters, each defended in the header above.
LUMINANCE_BAND = 205
FRAME_MARGIN_PX = 40
# The smallest largest-to-next-largest ratio this extraction is allowed to run
# at. Measured at 16:1; held at 10:1 so an artwork change that makes the pick
# ambiguous stops the script instead of silently cutting whatever is biggest.
MIN_COMPONENT_MARGIN = 10

# 8-connectivity, which is what reproduces prd/43's component census (16
# components, 11,692 / 714 / 691 / 691 / 669). 4-connectivity splits the same
# band into 29 and is not what the sign-off measured.
NEIGHBOURS = ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1))


def light_band(image):
    """The set of pixels brighter than LUMINANCE_BAND, inside the frame margin.

    Returns a flat bytearray of 0/1 indexed y * CANVAS_PX + x. The margin is
    applied here rather than at the labelling step so that nothing outside it
    can ever join a component.
    """
    luma = image.convert('L').load()
    band = bytearray(CANVAS_PX * CANVAS_PX)
    for y in range(FRAME_MARGIN_PX, CANVAS_PX - FRAME_MARGIN_PX):
        for x in range(FRAME_MARGIN_PX, CANVAS_PX - FRAME_MARGIN_PX):
            if luma[x, y] > LUMINANCE_BAND:
                band[y * CANVAS_PX + x] = 1
    return band


def components(band):
    """Every 8-connected component of the band, largest first, as pixel lists.

    A flood fill rather than a library call: the only labelling implementations
    available here arrived as transitive dependencies, and this is twenty lines.
    """
    seen = bytearray(len(band))
    found = []
    for start in range(len(band)):
        if not band[start] or seen[start]:
            continue
        seen[start] = 1
        stack = [start]
        pixels = []
        while stack:
            index = stack.pop()
            pixels.append(index)
            cx, cy = index % CANVAS_PX, index // CANVAS_PX
            for dx, dy in NEIGHBOURS:
                nx, ny = cx + dx, cy + dy
                if not (FRAME_MARGIN_PX <= nx < CANVAS_PX - FRAME_MARGIN_PX):
                    continue
                if not (FRAME_MARGIN_PX <= ny < CANVAS_PX - FRAME_MARGIN_PX):
                    continue
                neighbour = ny * CANVAS_PX + nx
                if band[neighbour] and not seen[neighbour]:
                    seen[neighbour] = 1
                    stack.append(neighbour)
        found.append(pixels)
    found.sort(key=len, reverse=True)
    return found


def coverage(alpha_channel):
    """Share of the canvas carrying ink, counted at half alpha.

    alpha > 127 and not alpha == 255, for the reason in the header: on an
    antialiased mask the fully-opaque count is a property of the resampling
    filter (6.61% under LANCZOS, 7.21% under BICUBIC from the same geometry)
    while this one moves by 0.004pp across all four.
    """
    data = alpha_channel.tobytes()
    return sum(1 for value in data if value > 127) / len(data)


source = Image.open(SRC)
if source.size[0] != source.size[1]:
    raise SystemExit(
        f'{SRC.name} is {source.size[0]}x{source.size[1]}, not square. The fit '
        'below centres one component on a square canvas; re-decide the geometry '
        'before regenerating.'
    )

reduced = source.convert('RGBA').resize((CANVAS_PX, CANVAS_PX), Image.LANCZOS)
band = light_band(reduced)
found = components(band)
if not found:
    raise SystemExit(
        f'nothing in {SRC.name} is brighter than {LUMINANCE_BAND} inside the '
        f'{FRAME_MARGIN_PX}px frame margin. The artwork has changed enough that '
        'this extraction no longer has a subject.'
    )

letterform = found[0]
next_largest = len(found[1]) if len(found) > 1 else 0
if next_largest and len(letterform) < MIN_COMPONENT_MARGIN * next_largest:
    raise SystemExit(
        f'the largest light component is {len(letterform)}px against a '
        f'next-largest of {next_largest}px, a margin of '
        f'{len(letterform) / next_largest:.1f}:1. Measured at 16:1 on the '
        f'artwork this was written for; below {MIN_COMPONENT_MARGIN}:1 the '
        '"largest component" rule is picking between candidates rather than '
        'finding the obvious one, and the pick needs a human.'
    )

xs = [index % CANVAS_PX for index in letterform]
ys = [index // CANVAS_PX for index in letterform]
box = (min(xs), min(ys), max(xs) + 1, max(ys) + 1)
box_w, box_h = box[2] - box[0], box[3] - box[1]

# The component as a mask of its own bounding box, so the fit below scales the
# letterform and not the empty canvas around it.
cut = Image.new('L', (box_w, box_h), 0)
cut_pixels = cut.load()
for index in letterform:
    cut_pixels[index % CANVAS_PX - box[0], index // CANVAS_PX - box[1]] = 255

# Fit to the safe zone by the longer side, preserving aspect, and centre.
# `round` rather than truncation: at 185 x 240 the scale is 264/240 = 1.1
# exactly, so the width is 203.5 and the two roundings differ by a pixel -
# 204 is the one that reproduces the 7.60% figure (203 gives 7.56%).
fit = CONTENT_PX / max(box_w, box_h)
fitted_w, fitted_h = max(1, round(box_w * fit)), max(1, round(box_h * fit))
mask = cut.resize((fitted_w, fitted_h), Image.LANCZOS)

alpha = Image.new('L', (CANVAS_PX, CANVAS_PX), 0)
offset = ((CANVAS_PX - fitted_w) // 2, (CANVAS_PX - fitted_h) // 2)
alpha.paste(mask, offset)

# One flat colour over the mask. Black, because the platform tints the layer and
# the RGB is never shown as drawn - see the header's note on what is documented.
canvas = Image.new('RGBA', (CANVAS_PX, CANVAS_PX), (0, 0, 0, 0))
canvas.putalpha(alpha)
canvas.save(OUT, 'PNG')

# Self-checks: the three ways this could silently ship something wrong.
written_alpha = Image.open(OUT).getchannel('A')
extrema = written_alpha.getextrema()
if extrema != (0, 255):
    raise SystemExit(
        f'{OUT.name} has alpha extrema {extrema}, expected (0, 255). A '
        'monochrome layer with no transparency is a solid tinted blob, and one '
        'with no opaque pixel is invisible.'
    )

written_box = written_alpha.getbbox()
safe = ((CANVAS_PX - CONTENT_PX) // 2, CANVAS_PX - (CANVAS_PX - CONTENT_PX) // 2)
if not (safe[0] <= written_box[0] and written_box[2] <= safe[1]
        and safe[0] <= written_box[1] and written_box[3] <= safe[1]):
    raise SystemExit(
        f'{OUT.name} has ink at {written_box}, outside the {SAFE_ZONE_DP}dp safe '
        f'zone {safe}. The launcher crops to that region; anything outside it '
        'can be cut off.'
    )

ink = coverage(written_alpha)
if not 0.06 <= ink <= 0.09:
    raise SystemExit(
        f'{OUT.name} covers {100 * ink:.2f}% of the canvas, outside the 6-9% '
        'band. The placeholder this replaces was 7.35% at the same threshold, '
        'and "about the same visual weight as the icons beside it" is the whole '
        'of what the check looks at.'
    )

written = OUT.read_bytes()
print(f'{OUT.relative_to(ROOT)}: {len(written)} bytes')
print(f'{len(found)} light components; letterform {len(letterform)}px, '
      f'next {next_largest}px ({len(letterform) / next_largest:.1f}:1)')
print(f'bbox {box} ({box_w}x{box_h}) fitted to {fitted_w}x{fitted_h} at {offset}')
print(f'ink coverage (alpha > 127): {100 * ink:.4f}%  '
      f'[placeholder 7.35%, prd/43 criterion 3: 7.60%]')
print(f'alpha extrema: {extrema}, alpha bbox: {written_box}')
print(f'sha256: {hashlib.sha256(written).hexdigest()}')
