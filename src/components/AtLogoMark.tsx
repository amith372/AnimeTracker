// The app's own icon artwork, reused as a small mark wherever the design calls for it — the
// login screen's centerpiece and the Library header/sidebar's leading icon.
//
// It draws assets/mark.webp, *not* the store icon it is cut from. The store icon
// (assets/icon.png, which app.json points at) is 2048×2048 RGBA and 4,489,518 bytes; requiring it
// here to draw 34–76 px made it 16.5% of the web export and 99.3% of all its image bytes, and it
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
// mark be large" decision has no asset work attached to it.
import { Image } from 'expo-image';
import { radii } from '@/theme/colors';

export function AtLogoMark({ size = 40 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/mark.webp')}
      style={{
        width: size,
        height: size,
        borderRadius: size * (radii.md / 40),
      }}
      contentFit="cover"
    />
  );
}
