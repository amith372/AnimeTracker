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
type PngHeader = {
  path: string;
  width: number;
  height: number;
  bitDepth: number;
  colourType: number;
  interlace: number;
  hasTrns: boolean;
  idat: Buffer[];
};

/**
 * A PNG's IHDR fields and its IDAT payloads, without decoding anything.
 *
 * Split out from the alpha decode below because two different questions are asked of these files:
 * "does this have a transparent pixel at all" (which a colour type with no alpha channel answers
 * without any decode) and "what is every alpha value" (which needs the whole inflate-and-unfilter).
 */
function readPngHeader(path: string): PngHeader {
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
  const header: PngHeader = {
    path: relativePath,
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
    bitDepth: bytes[24],
    colourType: bytes[25],
    interlace: bytes[28],
    hasTrns: false,
    idat: [],
  };

  // Walk the chunk list once: every IDAT payload, and whether a tRNS was declared.
  for (let offset = 8; offset + 8 <= bytes.length; ) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.subarray(offset + 4, offset + 8).toString('ascii');
    if (type === 'IDAT') header.idat.push(bytes.subarray(offset + 8, offset + 8 + length));
    if (type === 'tRNS') header.hasTrns = true;
    if (type === 'IEND') break;
    offset += 12 + length; // 4 length + 4 type + payload + 4 CRC
  }
  return header;
}

/**
 * Every alpha value in an 8-bit, non-interlaced, alpha-bearing PNG, row-major.
 *
 * **Hand-rolled on `zlib` because nothing here can decode a PNG.** prd/33 q5 said this test needs
 * no new dependency and the repo has none that fits: `sharp` is not installed (`Sharp
 * .isAvailableAsync()` is `false` here - prd/33 q4's read), and the only decoders under
 * `node_modules` arrived as transitive dependencies of Expo's own tooling, which is not a contract
 * a test may lean on. `zlib` is a Node builtin, so the whole decode is the IDAT stream and the five
 * PNG filter types.
 *
 * It reads **only the alpha channel**, but it still has to unfilter every byte: PNG filters are
 * defined over the whole raw scanline, so an alpha byte cannot be recovered without the colour
 * bytes beside and above it.
 *
 * **It throws rather than guesses on any shape it does not fully understand.** Supported: 8-bit
 * greyscale+alpha (colour type 4) and 8-bit RGBA (colour type 6), non-interlaced, which is what
 * Expo's icon pipeline accepts and what both scripts in `scripts/assets/` write.
 */
function decodeAlpha(header: PngHeader): Uint8Array {
  const { path, width, height, bitDepth, colourType, interlace, hasTrns } = header;
  if ((colourType !== 4 && colourType !== 6) || bitDepth !== 8 || interlace !== 0) {
    throw new Error(
      path +
        ' is colour type ' +
        colourType +
        ', ' +
        bitDepth +
        '-bit, interlace ' +
        interlace +
        (hasTrns ? ', with a tRNS chunk' : '') +
        '. This guard only decodes 8-bit greyscale+alpha or RGBA, non-interlaced. It is failing ' +
        'rather than guessing, because an icon layer nobody can read is exactly what plans 47 and ' +
        '57 exist to stop shipping.',
    );
  }

  const bytesPerPixel = colourType === 6 ? 4 : 2;
  const stride = width * bytesPerPixel;
  const raw = inflateSync(Buffer.concat(header.idat));
  const expected = height * (stride + 1); // one filter byte per scanline
  if (raw.length !== expected) {
    throw new Error(
      path +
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

  const alpha = new Uint8Array(width * height);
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
        throw new Error(path + ' row ' + y + ' uses filter type ' + filter + ', which is not 0-4.');
      }
    }
    for (let x = 0; x < width; x++) {
      alpha[y * width + x] = line[x * bytesPerPixel + bytesPerPixel - 1];
    }
    previous = line;
  }
  return alpha;
}

/**
 * Does this PNG have at least one pixel that is not fully opaque?
 *
 * **A colour type with no alpha channel at all and no `tRNS` chunk needs no decode**: it is opaque
 * by construction, which is a real answer and the one plan 47's guard is looking for.
 */
function hasTransparentPixel(path: string): boolean {
  const header = readPngHeader(path);
  const hasAlphaChannel = header.colourType === 4 || header.colourType === 6;
  if (!hasAlphaChannel && !header.hasTrns) return false;
  return decodeAlpha(header).some((value) => value < 0xff);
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

// ---------------------------------------------------------------------------------------------
// Plan 57 step 4 - prd/43-two-icon-slots-pointing-at-the-wrong-file.md, q5's three assertions,
// written here as an extension of plan 47 step 4's test rather than as a second file over the same
// assets (q5 and q6; build_plan.md plan 18 is this repo's standing bug report for two tests over
// one directory drifting apart).
//
// **The three:** `assets/favicon.png` is gone, every path in `app.json`'s icon slots resolves, and
// the monochrome layer's ink coverage and position are what the cut produced - asserted as an
// invariant with a band, never as a hash.
//
// **Why a band and not a hash, and this is the sign-off's own finding 3.** The extraction reduces a
// 2048px source to 432px, and the pixel count that falls out of that is resampler-dependent: the
// writing sitting measured the letterform at 11,685px and an independent LANCZOS reduction gave
// 11,692. The two figures that did NOT move are the bbox (185 x 240) and the fitted ink coverage,
// so those are what this asserts, with a tolerance on each. A hash, or an exact pixel count, would
// pin this file to one Pillow build.
//
// **Every figure below is derived on paper from the geometry, not read off the asset.** The chain:
// the canvas is 432 (108dp at the xxxhdpi scale of 4) and the safe zone 264 (66dp); the letterform's
// bbox in the source reduction is 185 x 240 (prd/43 finding 4); fitting the longer side to the safe
// zone is a scale of 264/240 = 1.1 exactly, so the fitted size is round(185 x 1.1) = 204 by 264;
// centring that on 432 puts it at ((432-204)/2, (432-264)/2) = (114, 84). Everything asserted here
// follows from those five numbers.
// ---------------------------------------------------------------------------------------------

/** The adaptive-icon geometry, in px at the xxxhdpi scale of 4, as both asset scripts state it. */
const CANVAS_PX = 108 * 4; // 432
const SAFE_ZONE_PX = 66 * 4; // 264

/** The letterform's bounding box in the 432px reduction of `assets/icon.png` - prd/43 finding 4. */
const SOURCE_BOX_W = 185;
const SOURCE_BOX_H = 240;

/** The fit: longer side to the safe zone, preserving aspect, centred. Pure arithmetic. */
const FITTED_H = SAFE_ZONE_PX; // 264, the longer side
const FITTED_W = Math.round((SOURCE_BOX_W * SAFE_ZONE_PX) / SOURCE_BOX_H); // round(203.5) = 204
const INK_BOX = {
  left: (CANVAS_PX - FITTED_W) / 2, // 114
  top: (CANVAS_PX - FITTED_H) / 2, // 84
  right: (CANVAS_PX + FITTED_W) / 2, // 318
  bottom: (CANVAS_PX + FITTED_H) / 2, // 348
};

/**
 * How much of the canvas the themed mark inks, and the band it has to stay inside.
 *
 * **Counted at alpha > 127, and the threshold is load-bearing.** On an antialiased mask the
 * fully-opaque count is a property of the resampling filter - 6.61% under LANCZOS against 7.21%
 * under BICUBIC from identical geometry - while the half-coverage figure moves by 0.004pp across
 * all four Pillow filters. prd/43's criterion 3 states 7.60%, and that is this threshold's number;
 * its companion figure for the placeholder, 7.1%, is a count of fully opaque pixels instead, so the
 * two numbers in the sign-off were not measured the same way. See the header of
 * `scripts/assets/generate-monochrome.py`.
 *
 * **The band is +/- 0.20pp**, which holds two independent derivations of the same quantity: the
 * component scaled geometrically (11,692 x 1.1^2 / 432^2 = 7.58%) and criterion 3's stated 7.60%.
 * It is also narrow enough to exclude the chevron this plan replaced, which inks 7.35% at this
 * threshold - so criterion 1 ("the chevron is not still shipping") has a number behind it and not
 * just a file swap.
 */
const INK_COVERAGE = 0.076;
const INK_TOLERANCE = 0.002;

/** Where the themed mark comes from, named in the failure messages because that is their point. */
const REGENERATE_MONOCHROME = 'python scripts/assets/generate-monochrome.py';

describe('the icon slots point at files that exist, and at the right ones', () => {
  const appConfig = JSON.parse(readFileSync(join(repoRoot, 'app.json'), 'utf8')) as {
    expo?: {
      icon?: string;
      ios?: { icon?: string };
      android?: { adaptiveIcon?: Record<string, string | undefined> };
      web?: { favicon?: string };
    };
  };
  const expo = appConfig.expo ?? {};

  /** Every `app.json` key that names an image file, with the key for the failure message. */
  const slots: Array<[string, string | undefined]> = [
    ['icon', expo.icon],
    ['ios.icon', expo.ios?.icon],
    ['android.adaptiveIcon.foregroundImage', expo.android?.adaptiveIcon?.foregroundImage],
    ['android.adaptiveIcon.backgroundImage', expo.android?.adaptiveIcon?.backgroundImage],
    ['android.adaptiveIcon.monochromeImage', expo.android?.adaptiveIcon?.monochromeImage],
    ['web.favicon', expo.web?.favicon],
  ];

  it('every icon slot that is declared resolves to a file in the repo', () => {
    // `expo export` treats a missing `web.favicon` source as a WARNING, not a build failure
    // (prd/43 finding 11 / docs/research/android-adaptive-icon.md), so a wrong path here ships a
    // site with no favicon and tells nobody. This is the thing that tells somebody.
    const missing = slots
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => [key, (value as string).replace(/^\.\//, '')] as const)
      .filter(([, file]) => !existsSync(join(repoRoot, file)))
      .map(([key, file]) => `${key} -> ${file}`);
    expect(missing).toEqual([]);
  });

  it('the slot list is reading a real config and not an empty one', () => {
    // Without this the assertion above passes for free if `expo` or the keys ever move.
    expect(slots.filter(([, value]) => value !== undefined).length).toBeGreaterThanOrEqual(3);
    expect(expo.icon).toBe('./assets/icon.png');
  });

  it('assets/favicon.png is gone and nothing names it', () => {
    // prd/43 q4(a): it was a byte-identical 4,489,518-byte copy of `assets/icon.png`, and the
    // exporter resizes whatever it is given to 48x48 before writing the .ico, so the copy bought
    // nothing. Both halves are asserted - the file, and any slot pointing back at it - because
    // restoring one without the other is the regression that would ship a broken favicon silently.
    expect(existsSync(join(repoRoot, 'assets/favicon.png'))).toBe(false);
    expect(slots.filter(([, value]) => value?.includes('favicon.png'))).toEqual([]);
  });
});

describe('the themed icon is this app\'s mark at the weight the plan sized it', () => {
  const monochrome = 'assets/android-icon-monochrome.png';
  const header = readPngHeader(monochrome);
  const alpha = decodeAlpha(header);

  /** The ink's bounding box, counted at any alpha above zero. */
  const inkBox = (): { left: number; top: number; right: number; bottom: number } => {
    let left = header.width;
    let top = header.height;
    let right = 0;
    let bottom = 0;
    for (let y = 0; y < header.height; y++) {
      for (let x = 0; x < header.width; x++) {
        if (alpha[y * header.width + x] === 0) continue;
        if (x < left) left = x;
        if (y < top) top = y;
        if (x + 1 > right) right = x + 1;
        if (y + 1 > bottom) bottom = y + 1;
      }
    }
    return { left, top, right, bottom };
  };

  it('the layer is the canvas both asset scripts cut to', () => {
    // 432 = 108dp at the xxxhdpi scale of 4, which is what prebuild asks for at the largest
    // density and the one size that makes 66dp a whole number of pixels. A layer at any other
    // size is being upscaled by somebody.
    expect([header.width, header.height]).toEqual([CANVAS_PX, CANVAS_PX]);
  });

  it('the alpha carries the shape', () => {
    // The slot ships one flat colour over an alpha mask and the platform tints it. Extrema of
    // (0, 255) is the whole of that contract: no transparent pixel is a solid tinted blob, and no
    // opaque pixel is an invisible icon.
    let min = 255;
    let max = 0;
    for (const value of alpha) {
      if (value < min) min = value;
      if (value > max) max = value;
    }
    expect([min, max]).toEqual([0, 255]);
  });

  it('the ink sits inside the 66dp safe zone, centred', () => {
    // Derived, not measured: the fitted mark is 204 x 264 and centring it on 432 puts it at
    // (114, 84). +/- 2px because whether the outermost antialiased row clears alpha 0 is a
    // property of the resampling filter, which finding 3 says not to pin.
    const box = inkBox();
    expect(box.left).toBeGreaterThanOrEqual(INK_BOX.left - 2);
    expect(box.top).toBeGreaterThanOrEqual(INK_BOX.top - 2);
    expect(box.right).toBeLessThanOrEqual(INK_BOX.right + 2);
    expect(box.bottom).toBeLessThanOrEqual(INK_BOX.bottom + 2);
    // The launcher crops to the safe zone, so "inside it" is the clause that matters most.
    const inset = (CANVAS_PX - SAFE_ZONE_PX) / 2; // 84
    expect(box.left).toBeGreaterThanOrEqual(inset);
    expect(box.top).toBeGreaterThanOrEqual(inset);
    expect(box.right).toBeLessThanOrEqual(CANVAS_PX - inset);
    expect(box.bottom).toBeLessThanOrEqual(CANVAS_PX - inset);
    // Centred on both axes - q5's "centroid", read as the ink's bounding-box centre. A mass
    // centroid of a brush letterform cannot be derived on paper from this file, and a figure read
    // off the implementation is the one thing this repo's test rule forbids.
    expect(Math.abs((box.left + box.right) / 2 - CANVAS_PX / 2)).toBeLessThanOrEqual(2);
    expect(Math.abs((box.top + box.bottom) / 2 - CANVAS_PX / 2)).toBeLessThanOrEqual(2);
  });

  it('it inks the weight criterion 3 sized it to', () => {
    const inked = alpha.reduce((count, value) => (value > 127 ? count + 1 : count), 0);
    const coverage = inked / (CANVAS_PX * CANVAS_PX);
    if (Math.abs(coverage - INK_COVERAGE) > INK_TOLERANCE) {
      throw new Error(
        [
          `${monochrome} inks ${(100 * coverage).toFixed(4)}% of the canvas, outside the`,
          `${(100 * (INK_COVERAGE - INK_TOLERANCE)).toFixed(2)}-` +
            `${(100 * (INK_COVERAGE + INK_TOLERANCE)).toFixed(2)}% band.`,
          '',
          'That band is criterion 3: the themed mark should read at about the same weight as the',
          'icons beside it in the launcher. Two things land outside it - a redrawn mark, which',
          'needs this number re-derived rather than widened, and the chevron placeholder this',
          'replaced, which inks 7.35% at this threshold and is what criterion 1 is about.',
          '',
          `Re-cut it:  ${REGENERATE_MONOCHROME}`,
          'Do NOT widen the band to make this pass without saying what changed and why.',
        ].join('\n'),
      );
    }
    expect(Math.abs(coverage - INK_COVERAGE)).toBeLessThanOrEqual(INK_TOLERANCE);
  });

  it('the derivation behind those numbers still holds', () => {
    // The arithmetic, executable. If the fit ever stops being "longer side to the safe zone,
    // centred", these constants are describing something nobody is cutting any more.
    expect(FITTED_W).toBe(204);
    expect(FITTED_H).toBe(264);
    expect([INK_BOX.left, INK_BOX.top, INK_BOX.right, INK_BOX.bottom]).toEqual([114, 84, 318, 348]);
    expect(SAFE_ZONE_PX).toBeLessThan(CANVAS_PX);
  });

  it('the script the failure message names exists and still writes these two files', () => {
    const script = REGENERATE_MONOCHROME.replace(/^python\s+/, '');
    expect(existsSync(join(repoRoot, script))).toBe(true);
    const source = readFileSync(join(repoRoot, script), 'utf8');
    expect(source).toContain("'icon.png'");
    expect(source).toContain("'android-icon-monochrome.png'");
  });
});
