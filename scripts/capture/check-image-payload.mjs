// Plan 46 / prd/32 steps 2 and 5 — what the web export actually weighs, and how much of it is one
// picture.
//
// Why this is a script rather than a reading. `prd/32`'s whole case is a byte count: one
// `require()` in `AtLogoMark.tsx` puts a 2048x2048, 4,489,518-byte PNG into the bundle to draw a
// 34px mark, which measured 16.5% of the web export and 99.3% of its image bytes. A claim like that
// is only worth something if the *same* arithmetic produces the before and the after, on the same
// tree — `expo export` is not reproducible across tree states (prd/32, Edge cases), so a figure
// inherited from an earlier build is not a baseline, it is a different experiment. Step 2 runs this
// to record the before; step 5 runs it again with `--baseline <that number>` to get the fall.
//
// It is also the half of success criterion 1 that no unit test can hold: the criterion is about the
// *export's* total image bytes, and a Jest test has no built `dist/` to assert against (prd/32,
// question 6, answer (a)). The suite gets the per-file ceiling; this gets the budget.
//
// Nobody needs to be at the keyboard: it runs the export itself and prints a verdict.
//
// Usage:
//   node scripts/capture/check-image-payload.mjs                     # export web, print breakdown
//   node scripts/capture/check-image-payload.mjs --baseline 4519362  # ...and the fall against it
//   node scripts/capture/check-image-payload.mjs --no-export         # measure the dist/ already there
//   node scripts/capture/check-image-payload.mjs -p android --out dist-android
//
// `--no-export` measures whatever is on disk. That is for iterating on this script, never for a
// recorded figure: the dist it finds may have been built from a different tree, which is the one
// failure mode the script exists to rule out.

import { execSync } from 'child_process';
import { readdirSync, readFileSync, rmSync, statSync, existsSync } from 'fs';
import { join, extname, relative, sep } from 'path';

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(name);
  return i === -1 ? fallback : argv[i + 1];
};
const platform = flag('--platform', flag('-p', 'web'));
const outDir = flag('--out', platform === 'web' ? 'dist' : 'dist-' + platform);
const baseline = flag('--baseline', null);
const doExport = !argv.includes('--no-export');

// Both of these are interpolated into a shell command below, so they are checked here rather than
// trusted: a plain allowlist, which is also what makes the comment on that command true.
if (!['web', 'android', 'ios'].includes(platform)) throw new Error('--platform must be web, android or ios');
if (!/^[A-Za-z0-9._-]+$/.test(outDir)) throw new Error('--out must be a plain directory name');

// One bucket per extension class. `other` is printed too rather than folded away, because a
// breakdown whose parts do not add up to the whole is the kind of figure that quietly hides the
// thing you were looking for.
const BUCKETS = {
  fonts: ['.ttf', '.otf', '.woff', '.woff2', '.eot'],
  images: ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg', '.ico', '.avif', '.bmp'],
  js: ['.js', '.mjs', '.cjs', '.hbc', '.bundle'],
};

/** Which bucket an extension falls in; everything unclaimed lands in `other`. */
function bucketOf(ext) {
  for (const [name, exts] of Object.entries(BUCKETS)) if (exts.includes(ext)) return name;
  return 'other';
}

// A native export names every asset by its content hash with **no extension** —
// `dist-android/assets/ea8a3abd391f913068e74b4308302596` is `icon.png`. So extension-sniffing alone
// reports a native export as holding zero images, which is the opposite of the finding. Both
// exports write a `metadata.json` carrying `{path, ext}` for every asset, which is what this reads;
// a native run additionally asks for `assetmap.json` (hash -> original name) so the largest asset
// can be named rather than printed as a hash.
function readSidecars(dir) {
  const ext = new Map();
  const name = new Map();
  try {
    const meta = JSON.parse(readFileSync(join(dir, 'metadata.json'), 'utf8'));
    for (const per of Object.values(meta.fileMetadata ?? {})) {
      for (const asset of per.assets ?? []) ext.set(posix(asset.path), asset.ext);
    }
  } catch {
    /* web exports of older SDKs may not have it; extensions are on the files there anyway */
  }
  try {
    const map = JSON.parse(readFileSync(join(dir, 'assetmap.json'), 'utf8'));
    for (const [hash, asset] of Object.entries(map)) name.set(hash, asset.name + '.' + asset.type);
  } catch {
    /* only written when --dump-assetmap was passed */
  }
  return { ext, name };
}

/** Every file under `dir`, with its size — depth-first, symlinks not followed. */
function walk(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path, acc);
    else if (entry.isFile()) acc.push({ path, size: statSync(path).size });
  }
  return acc;
}

const kb = (n) => (n / 1024).toFixed(1) + ' K';
const mb = (n) => (n / 1024 / 1024).toFixed(2) + ' MB';
const pct = (n, of) => (of === 0 ? '-' : ((n / of) * 100).toFixed(1) + '%');
/** The basename, with either platform's separator — the script prints POSIX paths on Windows too. */
const base = (p) => p.split(/[\\/]/).pop();
const posix = (p) => p.split(sep).join('/');

if (doExport) {
  // Removed first, deliberately. `expo export` writes into an existing directory without clearing
  // it, so a stale asset from an earlier tree would be counted as if this build had emitted it —
  // and the whole point of re-exporting (prd/32, question 7) is that the pair of figures comes from
  // one tree. The directory is gitignored build output, and this command is what regenerates it.
  if (existsSync(outDir)) {
    console.log('Removing ' + outDir + '/ so nothing from an earlier tree is counted...');
    rmSync(outDir, { recursive: true, force: true });
  }
  // `--dump-assetmap` only off web: it is what lets a hash-named native asset be reported by its
  // real filename, and it writes a ~26 KB `assetmap.json` that would otherwise show up in the web
  // baseline's `other` bucket and make two web runs incomparable over a flag.
  const args = ['expo', 'export', '--platform', platform, '--output-dir', outDir];
  if (platform !== 'web') args.push('--dump-assetmap');
  const command = 'npx ' + args.join(' ');
  console.log('Running: ' + command);
  const started = Date.now();
  // One command string through the shell, not an argv array: `npx` is a `.cmd` shim on Windows,
  // which Node 24 refuses to spawn without a shell (EINVAL), and passing an array *with* a shell is
  // deprecated. Every token here is a literal written above — nothing from argv reaches it except
  // `platform` and `outDir`, which are this repo's own flags.
  execSync(command, { stdio: 'inherit' });
  console.log('Export finished in ' + ((Date.now() - started) / 1000).toFixed(0) + 's\n');
} else {
  console.log('Measuring the ' + outDir + '/ already on disk - NOT a recorded figure (see the header).\n');
}

if (!existsSync(outDir)) throw new Error(outDir + '/ does not exist and --no-export was passed');

const sidecars = readSidecars(outDir);
// `assetmap.json` is a measurement artifact this script asked for, not payload the app ships, so it
// is left out of the totals rather than quietly counted as 26 KB of `other`.
const files = walk(outDir).filter((f) => base(f.path) !== 'assetmap.json');
const totals = { fonts: 0, images: 0, js: 0, other: 0 };
const images = [];
for (const file of files) {
  const rel = posix(relative(outDir, file.path));
  // The file's own extension where it has one, else the one `metadata.json` recorded for it.
  const ext = extname(file.path).toLowerCase() || '.' + (sidecars.ext.get(rel) ?? '');
  const bucket = bucketOf(ext);
  totals[bucket] += file.size;
  // Hash-named native assets are reported under the name `assetmap.json` gives them, with the hash
  // kept beside it so the printed line still identifies the file on disk.
  const named = sidecars.name.get(base(file.path));
  if (bucket === 'images') images.push({ ...file, label: named ? named + '  [' + rel + ']' : rel });
}
const total = Object.values(totals).reduce((a, b) => a + b, 0);

console.log('=== ' + outDir + '/  (platform ' + platform + ', ' + files.length + ' files) ===');
// Bytes beside the megabytes: `other` rounds to 0.00 MB on a web export, and a bucket that prints
// as zero is indistinguishable from a bucket that was never counted.
console.log('total      ' + mb(total).padStart(9) + '   ' + total.toLocaleString().padStart(12) + ' bytes');
for (const name of ['fonts', 'images', 'js', 'other']) {
  console.log(
    name.padEnd(10) + ' ' + mb(totals[name]).padStart(9) +
    '   ' + totals[name].toLocaleString().padStart(12) + ' bytes   (' + pct(totals[name], total) + ')',
  );
}

images.sort((a, b) => b.size - a.size);
const over1k = images.filter((f) => f.size > 1024);
console.log('\n=== images over 1 KB (' + over1k.length + ' of ' + images.length + '), largest first ===');
for (const file of over1k) {
  console.log(
    '  ' + kb(file.size).padStart(10) +
    '  ' + pct(file.size, totals.images).padStart(6) + ' of images   ' + file.label,
  );
}
if (images.length > over1k.length) {
  const small = images.slice(over1k.length).reduce((a, f) => a + f.size, 0);
  console.log('  ' + kb(small).padStart(10) + '           in the remaining ' + (images.length - over1k.length) + ' images under 1 KB');
}

console.log('\n=== verdict ===');
const largest = images[0];
if (largest) {
  console.log('  largest image: ' + largest.label + ' at ' + largest.size.toLocaleString() +
    ' bytes (' + pct(largest.size, totals.images) + ' of all image bytes)');
}
console.log('  image bytes:   ' + totals.images.toLocaleString() + ' (' + mb(totals.images) + ')');

if (platform !== 'web' && baseline === null) {
  // A native export is a recorded figure, not a gate: prd/32's success criterion 1 is written about
  // the web export's image bytes, and asserting it against an android bundle would be a check the
  // PRD never made. So the breakdown above is the whole output here.
  console.log('  (platform ' + platform + ': recorded for the record. Criterion 1 is the web export,');
  console.log('   so no pass/fail is claimed from this run.)');
} else if (baseline === null) {
  // Step 2's own check, as prd/32 wrote it: the before figure has to match what the PRD measured on
  // 2026-11-10, or the tree has moved in a way this plan did not account for and it stops here.
  const EXPECTED = 4.31 * 1024 * 1024; // "images 4.31 MB" — prd/32, Problem
  const TOLERANCE = 50 * 1024; // "within a few KB", read generously: 1.1% of the figure
  const delta = totals.images - EXPECTED;
  const sizeOk = Math.abs(delta) <= TOLERANCE;
  const nameOk = largest ? /^icon\.[0-9a-f]+\.png$/.test(base(largest.path)) : false;
  console.log('  step-2 expectation: images within ' + kb(TOLERANCE) + ' of 4.31 MB, largest named icon.<hash>.png');
  console.log('    delta vs 4.31 MB:          ' + (delta >= 0 ? '+' : '') + kb(delta));
  console.log('    size matches:              ' + (sizeOk ? 'yes' : 'NO'));
  console.log('    largest is icon.<hash>.png: ' + (nameOk ? 'yes' : 'NO'));
  console.log('  PASS: ' + (sizeOk && nameOk
    ? 'yes'
    : 'no - the tree has changed something prd/32 did not measure; the plan stops here'));
  console.log('\n  Step 5 re-runs this with: --baseline ' + totals.images);
} else {
  // Step 5: success criterion 1, measured against step 2's own number rather than the PRD's prose.
  const before = Number(baseline);
  const fall = ((before - totals.images) / before) * 100;
  const ceiling = before * 0.05;
  console.log('  baseline:      ' + before.toLocaleString() + ' (' + mb(before) + ')');
  console.log('  fall:          ' + fall.toFixed(2) + '%   (criterion 1 wants >= 95%, i.e. images <= ' + kb(ceiling) + ')');
  console.log('  PASS: ' + (fall >= 95 ? 'yes' : 'no - ' + kb(totals.images - ceiling) + ' over the ceiling'));
}
