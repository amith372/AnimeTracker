// The app's own icon artwork, reused as a small mark wherever the design calls for it — the
// login screen's centerpiece, the Library header/sidebar's leading icon, the privacy notice, and the
// share page's brand row and empty state — seven sites at five sizes, 26 to 76.
//
// It draws assets/mark.webp, *not* the store icon it is cut from. The store icon
// (assets/icon.png, which app.json points at) is 2048×2048 RGBA and 4,489,518 bytes; requiring it
// here to draw 26–76 px made it 16.5% of the web export and 99.3% of all its image bytes, and it
// was the only image require() in the whole client source (prd/32). mark.webp is the same artwork
// at 512×512, RGB, WebP q90 — 28,446 bytes, 1/158th of the file it replaces.
//
// **The "always match" guarantee is now a test, not a single file.** It used to hold by
// construction because there was one image; it now holds because __tests__ pins a sha-256 of both
// assets/icon.png and assets/mark.webp, so changing either without regenerating the other fails.
// `python scripts/assets/generate-mark.py` is what regenerates it, and that script's header
// explains why each of its four parameters is what it is.
//
// Headroom, recorded so the next person does not re-derive it: 512px covers a drawn size up to
// 170px at 3× DPR. The largest size drawn today is 76 (the login screen), so the deferred "let the
// mark be large" decision has no asset work attached to it. **That decision was taken 2026-11-21
// and the answer was 76, unchanged** (plan 48 q3) — measured first: the login column is 400px
// tall and the screen stops working below a 504px viewport, so the size was a taste call made with
// the number in hand rather than against it.
//
// Plan 48's PRD was deleted 2026-11-23, its last check (X) having cleared. Its q numbers resolve
// with `git show 6e2c568:prd/34-one-mark-six-roundnesses.md` — its final revision,
// written by that plan's step 7.
//
// **The corner radius is not decided here.** It used to be, as `size * (radii.md / 40)` — a flat
// 0.3 of the side, which gave this one object six different roundnesses across seven call sites and
// clipped 48 ink pixels at the share page's 26px row. `markRadius(size)` in src/theme/colors.ts now
// owns it, for the same reason `coverRadius` owns cover art: a call site that can choose its own
// radius will eventually choose a fourth one. Read that function's comment for the bands and for
// why the scale grew an `xs` step.
import { Image } from 'expo-image';
import { markRadius } from '@/theme/colors';

export function AtLogoMark({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/mark.webp')}
      style={{
        width: size,
        height: size,
        borderRadius: markRadius(size),
      }}
      contentFit="cover"
    />
  );
}
