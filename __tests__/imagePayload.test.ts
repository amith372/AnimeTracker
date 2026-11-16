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
import { existsSync, readdirSync, readFileSync, statSync } from 'fs';
import { dirname, join, relative, resolve } from 'path';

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
