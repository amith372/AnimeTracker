#!/usr/bin/env python
"""Regenerates assets/mark.webp from assets/icon.png.

Why this exists: AtLogoMark used to require() assets/icon.png itself - 2048x2048
RGBA, 4,489,518 bytes - to draw a mark at 34-76 px, which was 16.5% of the web
export and 99.3% of all its image bytes (prd/32). mark.webp is the drawn-size
asset; icon.png stays as the store icon that app.json points at.

Every parameter below is load-bearing, and all four were measured rather than
chosen (prd/32's table):

  512x512   leaves headroom for the deferred "let the mark be large" decision -
            covers a drawn size up to 170px at 3x DPR, against today's 76px.
  RGB       the source's alpha channel is fully opaque (getextrema() == (255,255)
            at every pixel), so dropping it is lossless and saves ~11%.
            AtLogoMark rounds its own corners with borderRadius, so transparency
            is not what makes the mark's shape.
  LANCZOS   the resize filter the PRD's figures were measured with.
  q90 /     method=6 is the encoder's slowest, smallest setting; it is 396 bytes
  method=6  under the default method=4, and the PRD's 28,446-byte figure - which
            __tests__ pins by hash - is this exact combination. Changing any one
            of these four changes the output bytes, so the hash test fails and
            points back here.

Usage: python scripts/assets/generate-mark.py   (from the repo root)
Needs Pillow. Run it only to regenerate the asset deliberately.
"""

import hashlib
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'assets' / 'icon.png'
OUT = ROOT / 'assets' / 'mark.webp'

source = Image.open(SRC)
if source.mode == 'RGBA' and source.getchannel('A').getextrema() != (255, 255):
    raise SystemExit(
        f'{SRC.name} has non-opaque pixels; dropping alpha would no longer be '
        'lossless. Re-decide the format before regenerating.'
    )

source.convert('RGB').resize((512, 512), Image.LANCZOS).save(
    OUT, 'WEBP', quality=90, method=6
)

written = OUT.read_bytes()
print(f'{OUT.relative_to(ROOT)}: {len(written)} bytes')
print(f'sha256: {hashlib.sha256(written).hexdigest()}')
