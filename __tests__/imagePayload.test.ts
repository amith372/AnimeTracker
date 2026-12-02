// What plan 46 step 3 bought, in executable form — prd/32-the-mark-that-weighs-four-megabytes.md.
//
// Two separate properties, deliberately kept in two tests because they catch two different
// regressions and step 4 requires each to fail on its own:
//
//   1. **The payload ceiling.** No image the client code pulls into the bundle is over 64 KiB.
//   2. **The drift guard.** `assets/mark.webp` is still the 512px cut of `assets/icon.png`.
//
// **Why either is a test.** `src/components/AtLogoMark.tsx` used to `require()` the 2048x2048,
// 4,489,518-byte store icon to draw a mark at 34, 36, 64 and 76 px — 16.5% of a 25.88 MB web
// export and 99.3% of all its image bytes. It now requires `assets/mark.webp`: the same artwork at
// 512x512, RGB, WebP q90, 28,446 bytes. **Nothing on any screen changes either way.** The mark
// renders the same from either file at every size the app draws, so the 158x regression is
// invisible to every check a person can run, and the only thing that can see it is a byte count.
// That is the same reason __tests__/fontPayload.test.ts exists, and this file follows its shape:
// walk the source, read the file, assert the bytes.
//
// **And why the two halves are not one test.** The ceiling would pass on a `mark.webp` regenerated
// at the wrong resolution (a 256px cut is 11.0 K, well under), and the drift guard would pass on a
// component pointed back at `icon.png` (both files unchanged, the pin intact). Neither property
// implies the other.
//
// Every figure below is derived from prd/32's measurement table, not read off what the
// implementation produced, per this repo's standing rule.
/// <reference types="node" />
import { createHash } from 'crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, isAbsolute, join, relative, resolve } from 'path';
import { deflateSync, inflateSync } from 'zlib';

const repoRoot = join(__dirname, '..');

/**
 * The per-file ceiling, in bytes, for any image the client bundles.
 *
 * 64 KiB, and both halves of its derivation are in prd/32's table. It is **2.30x** the 28,446-byte
 * asset that is actually there — generous enough that a deliberate second mark, or a re-cut of this
 * one at a different quality, does not have to touch this number — and **1/68th** of the
 * 4,489,518-byte file it replaces, so the regression this exists for fails it by a factor of 68
 * rather than squeaking past. A number chosen to sit just above today's asset would make every
 * future image a test edit; a number anywhere near the old one would not be a ceiling at all.
 */
const CEILING_BYTES = 65_536;

/** How to put `assets/mark.webp` back, named in the failure message because that is step 4's point. */
const REGENERATE = 'python scripts/assets/generate-mark.py';

/**
 * The two assets whose relationship is the "always match" guarantee, each pinned by sha-256.
 *
 * **This pair is what replaced a guarantee that used to hold by construction.** `AtLogoMark`'s
 * header comment claimed the mark and the installed app icon always match, and before plan 46 that
 * was true because there was one file. There are now two, so the claim is only as good as whatever
 * notices them parting company — and this is that thing (prd/32 q2, chosen over a build step or a
 * pixel comparison because it is this repo's own idiom and needs no dependency).
 *
 * Either hash failing means the same thing: the two files no longer describe one picture. The fix
 * is always to re-cut the mark from the icon, never to re-record a hash to make the test quiet.
 */
const PINNED: ReadonlyArray<{ file: string; bytes: number; sha256: string }> = [
  {
    // The store icon app.json points at. 2048x2048 RGBA. Not bundled by any client code — the
    // ceiling test below must not see it, which is why that test is scoped by reachability.
    file: 'assets/icon.png',
    bytes: 4_489_518,
    sha256: '597be2f7c083e092359a933cc57703ace861f211affb8d51300107311deea0e6',
  },
  {
    // The drawn mark. 512x512, RGB (the source alpha is (255,255) at every pixel, so dropping it
    // is lossless), WebP q90 at method=6 — the encoder's default method=4 gives 28,842 from the
    // same source, so the method is part of what this hash pins.
    file: 'assets/mark.webp',
    bytes: 28_446,
    sha256: '56c9b46cd54e1427a0a42902374118093186d92641e4667ab948191c1db65935',
  },
];

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif'];

/** Every `.ts`/`.tsx` file under src/ and app/, so an image added to a new screen is covered. */
function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...sourceFiles(rel));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(rel);
  }
  return out;
}

const allSources = [...sourceFiles('src'), ...sourceFiles('app')];

/**
 * Every image file the client source pulls into the bundle, with the file that pulls it in.
 *
 * **Scoped by reachability, and that is the whole design of this sweep.** `assets/icon.png` is
 * still 4.28 MB and still shipped — as the store icon, named in `app.json`, where its size is
 * correct and this ceiling has no business looking. What matters is whether *client code* puts an
 * image in the JS bundle, because that is the thing that was costing 16.5% of the export. So the
 * sweep starts from the code, not from `assets/`.
 *
 * It matches both `require('...')` and a static `import ... from '...'`, because Metro treats the
 * two identically for assets and the regression is just as expensive written either way — the PRD
 * names only `require()` because that is the form the defect had.
 */
function bundledImages(): Array<{ importer: string; asset: string; bytes: number }> {
  const extensions = IMAGE_EXTENSIONS.join('|');
  const pattern = new RegExp(
    '(?:require\\(\\s*|from\\s*)[\'"]([^\'"]+\\.(?:' + extensions + '))[\'"]',
    'gi',
  );
  const found: Array<{ importer: string; asset: string; bytes: number }> = [];
  for (const importer of allSources) {
    const source = readFileSync(join(repoRoot, importer), 'utf8');
    for (let m = pattern.exec(source); m !== null; m = pattern.exec(source)) {
      const specifier = m[1];
      // Only a relative specifier or the '@/' alias resolves to a file in this repo; a bare package
      // specifier would be an image inside node_modules, which is not ours to hold to a ceiling.
      const absolute = specifier.startsWith('@/')
        ? join(repoRoot, 'src', specifier.slice(2))
        : specifier.startsWith('.')
          ? resolve(dirname(join(repoRoot, importer)), specifier)
          : null;
      if (absolute === null) continue;
      if (!existsSync(absolute)) {
        throw new Error(
          importer +
            ' references ' +
            specifier +
            ', which does not exist. Either the asset was deleted without its importer, or this ' +
            'sweep resolved it wrongly.',
        );
      }
      found.push({
        importer,
        asset: relative(repoRoot, absolute).split('\\').join('/'),
        bytes: statSync(absolute).size,
      });
    }
  }
  return found;
}

const sha256Of = (rel: string): string =>
  createHash('sha256').update(readFileSync(join(repoRoot, rel))).digest('hex');

describe('no image the client bundles is over 64 KiB', () => {
  it('every reachable image is under the ceiling', () => {
    const over = bundledImages()
      .filter(({ bytes }) => bytes >= CEILING_BYTES)
      .map(({ importer, asset, bytes }) => `${importer} -> ${asset} (${bytes} bytes)`);
    expect(over).toEqual([]);
  });

  it('the one image it finds is the mark, at the size prd/32 chose', () => {
    // Both directions, the same reason fontPayload asserts its import list both ways. A second
    // entry is an image nobody decided to ship; a missing one means the sweep has stopped reading
    // the tree and the ceiling above has gone vacuous. 28,446 is the measured figure from prd/32's
    // table, not statSync's answer.
    expect(bundledImages()).toEqual([
      { importer: 'src/components/AtLogoMark.tsx', asset: 'assets/mark.webp', bytes: 28_446 },
    ]);
  });

  it('the ceiling is above the asset and far below the file it replaced', () => {
    // The derivation, executable: if either inequality ever stops holding, the number above has
    // drifted from the thing it was derived from and the comment on it is no longer true.
    expect(CEILING_BYTES).toBeGreaterThan(28_446);
    expect(CEILING_BYTES).toBeLessThan(4_489_518 / 10);
  });

  it('the sweep is reading a real tree', () => {
    // A walk that silently returned nothing would make every assertion above pass for free.
    expect(allSources.length).toBeGreaterThan(50);
    expect(allSources).toContain('src/components/AtLogoMark.tsx');
  });
});

describe('the mark and the app icon cannot drift apart', () => {
  it('both assets are byte-for-byte what plan 46 measured', () => {
    const drifted = PINNED.filter(({ file, sha256 }) => sha256Of(file) !== sha256);
    if (drifted.length > 0) {
      throw new Error(
        [
          'The mark and the app icon have drifted apart.',
          '',
          ...drifted.map(
            ({ file, sha256 }) =>
              `  ${file}\n    expected ${sha256}\n    actual   ${sha256Of(file)}`,
          ),
          '',
          'These two files are one picture at two sizes, and AtLogoMark promises they match.',
          `Re-cut the mark from the icon:  ${REGENERATE}`,
          'then record the sha-256 that script prints in PINNED above.',
          'Do NOT edit a hash on its own to make this pass - that is the drift, not the fix.',
        ].join('\n'),
      );
    }
    expect(drifted).toEqual([]);
  });

  it('each pinned file is the size prd/32 recorded', () => {
    // A size as well as a hash, so a failure says *how* the file changed before anyone opens it: a
    // matching size with a different hash is a re-encode, a different size is a different picture.
    for (const { file, bytes } of PINNED) {
      expect({ file, bytes: statSync(join(repoRoot, file)).size }).toEqual({ file, bytes });
    }
  });

  it('the regeneration script the failure message names exists', () => {
    // The message is the whole value of this test, and it is worthless if it names a script that
    // has been moved or renamed.
    const script = REGENERATE.replace(/^python\s+/, '');
    expect(existsSync(join(repoRoot, script))).toBe(true);
    // It must still be the thing that writes the pinned file from the pinned source.
    const source = readFileSync(join(repoRoot, script), 'utf8');
    expect(source).toContain("'icon.png'");
    expect(source).toContain("'mark.webp'");
  });
});

// ---------------------------------------------------------------------------------------------
// Plan 47 step 4 — prd/33-the-icon-that-covers-its-own-background.md, q5 answered (a).
//
// **The invariant, in one sentence:** if `app.json` declares an Android adaptive-icon
// `backgroundImage`, the `foregroundImage` must have at least one transparent pixel.
//
// **Why that is the property and not a hash.** `assets/android-icon-foreground.png` used to be a
// byte-identical copy of `assets/icon.png` — 2048x2048, opaque at every pixel — sitting in the one
// adaptive-icon slot that must have transparency, so the launcher drew the foreground over a
// background that could never show through, and the 66dp mask cut the character's head off. A hash
// test (q5's option (b)) would have pinned whatever file was there, the broken one included, which
// is the failure mode prd/43 recorded: *an assumed input shape passes a test derived on paper.*
//
// **This test is vacuously true today, and that is deliberate.** Plan 47 q3 went to (b): the
// background is a flat `backgroundColor`, so there is no `backgroundImage` left for an opaque
// foreground to hide. The guard exists for the reintroduction — the day someone adds a
// `backgroundImage` back without looking at what the foreground is. So **it must not assert that
// the shipped foreground is transparent**: restoring the opaque foreground *alone* is a mutation
// that has to keep passing, because on its own it pairs with nothing. The mutation that proves this
// test is restoring the opaque foreground **and** the `backgroundImage` together, and that is the
// two-part mutation step 4 was amended to require (2026-11-17).
//
// **So non-vacuity cannot come from the real asset**, and it comes from the decoder instead: the
// third test below runs it over three PNGs this file builds itself, from the PNG spec rather than
// from any file on disk, with the answers derived on paper.
// ---------------------------------------------------------------------------------------------

/**
 * Does this PNG have at least one pixel that is not fully opaque?
 *
 * **Hand-rolled on `zlib` because nothing here can decode a PNG.** q5 said this test needs no new
 * dependency and the repo has none that fits: `sharp` is not installed (`Sharp.isAvailableAsync()`
 * is `false` here — prd/33 q4's read), and the only decoders under `node_modules` arrived as
 * transitive dependencies of Expo's own tooling, which is not a contract a test may lean on.
 * `zlib` is a Node builtin, so the whole decode is 8 bytes of signature, one IHDR, the IDAT stream
 * and the five PNG filter types.
 *
 * It reads **only the alpha channel**, but it still has to unfilter every byte: PNG filters are
 * defined over the whole raw scanline, so an alpha byte cannot be recovered without the colour
 * bytes beside and above it.
 *
 * **It throws rather than guesses on any shape it does not fully understand**, because the point of
 * the guard is to notice a foreground nobody looked at — and a decoder that answered "opaque,
 * probably" would turn the guard into a coin toss. Supported: 8-bit greyscale+alpha (colour type 4)
 * and 8-bit RGBA (colour type 6), non-interlaced, which is what Expo's icon pipeline accepts and
 * what `scripts/assets/generate-adaptive-icon.py` writes. A colour type with no alpha channel at
 * all and no `tRNS` chunk needs no decode: it is opaque by construction, which is a real answer and
 * the one this guard is looking for.
 */
function hasTransparentPixel(path: string): boolean {
  // Repo-relative for a real asset, absolute for a fixture this file writes - and the two
  // cannot be joined blindly, because the temp directory on this machine sits on a different
  // drive from the repository, so `join(repoRoot, absolute)` names a path that exists nowhere.
  const relativePath = isAbsolute(path) ? path : join(repoRoot, path);
  const bytes = readFileSync(relativePath);
  const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (!bytes.subarray(0, 8).equals(SIGNATURE)) {
    throw new Error(relativePath + ' is not a PNG, so this guard cannot read its alpha channel.');
  }

  // IHDR is required by the spec to be the first chunk, so its fields sit at fixed offsets.
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  const bitDepth = bytes[24];
  const colourType = bytes[25];
  const interlace = bytes[28];

  // Walk the chunk list once: every IDAT payload, and whether a tRNS was declared.
  const idat: Buffer[] = [];
  let hasTrns = false;
  for (let offset = 8; offset + 8 <= bytes.length; ) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.subarray(offset + 4, offset + 8).toString('ascii');
    if (type === 'IDAT') idat.push(bytes.subarray(offset + 8, offset + 8 + length));
    if (type === 'tRNS') hasTrns = true;
    if (type === 'IEND') break;
    offset += 12 + length; // 4 length + 4 type + payload + 4 CRC
  }

  const hasAlphaChannel = colourType === 4 || colourType === 6;
  if (!hasAlphaChannel && !hasTrns) return false;
  if (!hasAlphaChannel || bitDepth !== 8 || interlace !== 0) {
    throw new Error(
      relativePath +
        ' is colour type ' +
        colourType +
        ', ' +
        bitDepth +
        '-bit, interlace ' +
        interlace +
        (hasTrns ? ', with a tRNS chunk' : '') +
        '. This guard only decodes 8-bit greyscale+alpha or RGBA, non-interlaced. It is failing ' +
        'rather than guessing, because an adaptive-icon foreground nobody can read is exactly ' +
        'what plan 47 exists to stop shipping.',
    );
  }

  const bytesPerPixel = colourType === 6 ? 4 : 2;
  const stride = width * bytesPerPixel;
  const raw = inflateSync(Buffer.concat(idat));
  const expected = height * (stride + 1); // one filter byte per scanline
  if (raw.length !== expected) {
    throw new Error(
      relativePath +
        ' inflated to ' +
        raw.length +
        ' bytes where ' +
        width +
        'x' +
        height +
        ' at ' +
        bytesPerPixel +
        ' bytes per pixel needs ' +
        expected +
        '. The decode is wrong, not the asset.',
    );
  }

  let previous = Buffer.alloc(stride);
  let read = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[read];
    read += 1;
    const line = Buffer.from(raw.subarray(read, read + stride));
    read += stride;
    // The five filter types from the PNG spec, section 9.2. `left` and `upperLeft` are zero on the
    // first pixel of a row, which is what makes the first column decode at all.
    for (let i = 0; i < stride; i++) {
      const left = i >= bytesPerPixel ? line[i - bytesPerPixel] : 0;
      const up = previous[i];
      const upperLeft = i >= bytesPerPixel ? previous[i - bytesPerPixel] : 0;
      if (filter === 1) line[i] = (line[i] + left) & 0xff;
      else if (filter === 2) line[i] = (line[i] + up) & 0xff;
      else if (filter === 3) line[i] = (line[i] + ((left + up) >> 1)) & 0xff;
      else if (filter === 4) {
        const pa = Math.abs(up - upperLeft);
        const pb = Math.abs(left - upperLeft);
        const pc = Math.abs(left + up - 2 * upperLeft);
        line[i] = (line[i] + (pa <= pb && pa <= pc ? left : pb <= pc ? up : upperLeft)) & 0xff;
      } else if (filter !== 0) {
        throw new Error(
          relativePath + ' row ' + y + ' uses filter type ' + filter + ', which is not 0-4.',
        );
      }
    }
    for (let x = 0; x < width; x++) {
      if (line[x * bytesPerPixel + bytesPerPixel - 1] < 0xff) return true;
    }
    previous = line;
  }
  return false;
}

/**
 * An 8-bit RGBA PNG built from a list of alpha values, one pixel per entry, written to a temp file.
 *
 * **The decoder's own fixture, and every byte of it comes from the PNG spec** rather than from a
 * file anyone has looked at: signature, an IHDR naming colour type 6 at bit depth 8, one IDAT of
 * zlib-deflated scanlines each prefixed with filter type 0, and IEND. The CRCs are computed for
 * real, because a fixture only this decoder could read would prove nothing about a PNG coming out
 * of the asset pipeline. It returns the fixture’s absolute path.
 */
function writeRgbaPng(name: string, alphas: readonly number[]): string {
  const crcTable = Array.from({ length: 256 }, (_unused, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc32 = (buffer: Buffer): number => {
    let c = 0xffffffff;
    for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, payload: Buffer): Buffer => {
    const head = Buffer.alloc(4);
    head.writeUInt32BE(payload.length, 0);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), payload]);
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crc32(body), 0);
    return Buffer.concat([head, body, tail]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(alphas.length, 0); // width: one pixel per alpha
  ihdr.writeUInt32BE(1, 4); // height: a single row
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type 6 = RGBA
  // [10] compression 0, [11] filter 0, [12] interlace 0 — all already zero.

  const scanline = Buffer.alloc(1 + alphas.length * 4); // leading filter byte stays 0 = None
  alphas.forEach((alpha, index) => {
    scanline[1 + index * 4 + 3] = alpha; // R, G, B stay 0; only alpha is under test
  });

  const file = join(tmpdir(), name);
  writeFileSync(
    file,
    Buffer.concat([
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      chunk('IHDR', ihdr),
      chunk('IDAT', deflateSync(scanline)),
      chunk('IEND', Buffer.alloc(0)),
    ]),
  );
  return file;
}

describe('an opaque foreground can never be paired with a background image again', () => {
  // `app.json` is the only place the three adaptive-icon slots are named, and plan 47 is entirely
  // about which file is in which slot, so the config is read rather than restated here.
  const appConfig = JSON.parse(readFileSync(join(repoRoot, 'app.json'), 'utf8')) as {
    expo?: { android?: { adaptiveIcon?: Record<string, string | undefined> } };
  };
  const adaptiveIcon = appConfig.expo?.android?.adaptiveIcon;

  it('the guard is reading the real adaptiveIcon block', () => {
    // Without this, every assertion below passes for free on a config shape that has moved. It
    // asserts the slot exists and names a file that exists — never what is *in* that file, which is
    // what keeps the one-part mutation passing.
    expect(adaptiveIcon).toBeDefined();
    const foreground = adaptiveIcon?.foregroundImage;
    expect(typeof foreground).toBe('string');
    expect(existsSync(join(repoRoot, (foreground as string).replace(/^\.\//, '')))).toBe(true);
  });

  it('if a background image is declared, the foreground can show it through', () => {
    // The invariant. Vacuous while a flat `backgroundColor` is the background (plan 47 q3(b)), and
    // the whole of this test's job the moment that stops being true.
    const background = adaptiveIcon?.backgroundImage;
    if (background === undefined) return;
    const foreground = (adaptiveIcon?.foregroundImage as string).replace(/^\.\//, '');
    if (!hasTransparentPixel(foreground)) {
      throw new Error(
        [
          'app.json declares an adaptive-icon backgroundImage (' + background + '), but',
          foreground + ' is opaque at every pixel.',
          '',
          'The launcher composites the foreground over the background, so an opaque foreground',
          'means the background can never be seen - and the 66dp mask then crops artwork drawn to',
          'fill the full 108dp canvas. That is the exact defect plan 47 fixed',
          '(prd/33-the-icon-that-covers-its-own-background.md).',
          '',
          'Either give the foreground transparency outside its safe zone:',
          '  python scripts/assets/generate-adaptive-icon.py',
          'or drop the backgroundImage and go back to a flat backgroundColor.',
        ].join('\n'),
      );
    }
  });

  it('the transparency test can tell the two cases apart', () => {
    // Non-vacuity, and it cannot come from the shipped foreground: asserting *that* file has
    // transparency would fail the one-part mutation step 4 requires to pass. So the decoder is
    // exercised on PNGs built here from the spec, with the answers derived on paper - two opaque
    // pixels is `false`, and the same image with one alpha at 0 is `true`.
    expect(hasTransparentPixel(writeRgbaPng('at-opaque.png', [255, 255]))).toBe(false);
    expect(hasTransparentPixel(writeRgbaPng('at-transparent.png', [255, 0]))).toBe(true);
    // 254, not 0: "transparent" here means "not fully opaque", because a foreground whose alpha
    // tops out below 255 still lets the background through. A comparison written `=== 0` instead of
    // `< 0xff` survives the pair above and dies on this line.
    expect(hasTransparentPixel(writeRgbaPng('at-near-opaque.png', [255, 254]))).toBe(true);
  });

  it('it refuses a foreground it cannot read rather than calling it opaque', () => {
    // The throw is load-bearing: a silent `false` on an unreadable file would fire the guard above
    // on a perfectly good asset, and a silent `true` would switch the guard off for good.
    const notAPng = join(tmpdir(), 'at-not-a-png.png');
    writeFileSync(notAPng, Buffer.from('this is not a PNG', 'utf8'));
    expect(() => hasTransparentPixel(notAPng)).toThrow(/not a PNG/);
  });
});
