// Screenshot + measured-bounds capture for the web build, driven by Playwright.
//
// Why this exists, and why it is committed: the October capture set in `.design-review/capture/`
// was produced by a ~150-line CDP client (`cdp.mjs`) that was never committed, so the tooling was
// gone the next time anyone needed a frame. The set it left behind is 390x844 and 1440x900 and
// nothing else, which is why a short browser window clipping the tab bar went unseen until a user
// shrank their window by hand (build_plan.md, "What is still owed", 2026-11-12).
//
// **That capture set no longer exists either** — `.design-review/` was deleted 2026-11-27 (plan 27
// step 6) and the tree was untracked, so it is not recoverable. This script is now the only way to
// get a frame, and there is no stored baseline to compare a new one against. build_plan.md records
// what the set held.
//
// It prints BOUNDS lines as well as writing a PNG, because a screenshot is evidence a human reads
// and bounds are evidence a test can read. The standing lesson in this repo is that a layout bug
// is confirmed with measured bounds, never with eyeballed pixels.
//
// Usage:
//   node scripts/capture/shot.mjs --url http://localhost:8081 --size 1440x900 --out shot.png
//   node scripts/capture/shot.mjs --size 1280x400 --guest --measure "Library,For you,Discover"
//
// Flags:
//   --url       page to open (default http://localhost:8081)
//   --size      WxH viewport, repeatable (default 1440x900)
//   --theme     light | dark (default light), set via prefers-color-scheme emulation
//   --out       PNG path; with several --size values an index is appended
//   --guest     click "Continue without an account" first, so the Library is reachable
//   --measure   comma-separated exact text labels to report bounding boxes for
//   --wait      extra milliseconds to settle after load (default 2500)

import { chromium } from 'playwright';
import { mkdirSync } from 'fs';
import { dirname, extname } from 'path';

/** Parses `--flag value` pairs and bare `--flag` switches into a plain object, collecting any
 * flag that is repeated into an array. Hand-rolled rather than pulling in a parser: this script
 * has eight options and a dependency here would be the kind of thing the repo deletes. */
function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].slice(2);
    const next = argv[i + 1];
    const value = next && !next.startsWith('--') ? (i++, next) : true;
    if (key in out) out[key] = [].concat(out[key], value);
    else out[key] = value;
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const url = args.url ?? 'http://localhost:8081';
const sizes = [].concat(args.size ?? '1440x900').map((s) => {
  const [w, h] = String(s).split('x').map(Number);
  if (!w || !h) throw new Error(`--size wants WxH, got "${s}"`);
  return { width: w, height: h };
});
const theme = args.theme === 'dark' ? 'dark' : 'light';
const waitMs = Number(args.wait ?? 2500);
const labels = args.measure ? String(args.measure).split(',').map((s) => s.trim()).filter(Boolean) : [];

/** Reports a label's box together with its nearest clipping ancestor's box. A clipped label is not
 * visible in its own bounds — the box stays the size the text wants and the *container* is what is
 * short — so measuring only the label is how this class of bug hides from a capture run. */
async function measure(page, text) {
  const node = page.getByText(text, { exact: true }).first();
  if ((await node.count()) === 0) return { text, found: false };
  const box = await node.boundingBox();
  const clip = await node.evaluate((el) => {
    let p = el.parentElement;
    while (p) {
      const style = getComputedStyle(p);
      if (style.overflow !== 'visible' || style.overflowY !== 'visible') {
        const r = p.getBoundingClientRect();
        return { tag: p.tagName.toLowerCase(), x: r.x, y: r.y, w: r.width, h: r.height, overflow: style.overflowY };
      }
      p = p.parentElement;
    }
    return null;
  });
  return { text, found: true, box, clip };
}

const browser = await chromium.launch();
try {
  for (let [i, viewport] of sizes.entries()) {
    const context = await browser.newContext({ viewport, colorScheme: theme, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
    await page.waitForTimeout(waitMs);

    // A fresh browser profile lands on the privacy notice, not the login screen — consent is
    // required before any account exists (app/onboarding/privacy.tsx), so the guest link is one
    // screen further in than you would guess. Both clicks are best-effort: a profile that has
    // already consented skips straight past the first.
    if (args.guest) {
      for (const label of [/I understand — continue/i, /Continue without an account/i]) {
        const button = page.getByText(label).first();
        if ((await button.count()) > 0) {
          await button.click();
          await page.waitForTimeout(waitMs);
        }
      }
    }

    // --resize WxH loads at the --size viewport, lets the app lay out, and only then shrinks the
    // window. That is what a user does when they minimise or drag a window smaller, and it is a
    // different code path from loading at the small size: anything that reads the window once and
    // caches it (useWindowDimensions and everything derived from it) is only wrong after a resize.
    if (args.resize) {
      const [rw, rh] = String(args.resize).split('x').map(Number);
      await page.setViewportSize({ width: rw, height: rh });
      await page.waitForTimeout(waitMs);
      console.log(`RESIZED ${viewport.width}x${viewport.height} -> ${rw}x${rh}`);
      viewport = { width: rw, height: rh };
    }

    console.log(`\n=== ${viewport.width}x${viewport.height} ${theme} ===`);
    console.log(`TITLE ${await page.title()}`);
    for (const label of labels) {
      const m = await measure(page, label);
      if (!m.found) {
        console.log(`BOUNDS ${label}: NOT FOUND`);
      } else {
        const b = m.box;
        const line = b ? `x=${b.x} y=${b.y} w=${b.width} h=${b.height} bottom=${b.y + b.height}` : 'no box';
        console.log(`BOUNDS ${label}: ${line}`);
        if (m.clip) {
          console.log(
            `  CLIPPER <${m.clip.tag}> y=${m.clip.y} h=${m.clip.h} bottom=${m.clip.y + m.clip.h} overflow-y=${m.clip.overflow}`,
          );
          if (b && b.y + b.height > m.clip.y + m.clip.h) {
            console.log(`  >>> CLIPPED by ${(b.y + b.height - (m.clip.y + m.clip.h)).toFixed(2)}px`);
          }
        }
        if (b && b.y + b.height > viewport.height) {
          console.log(`  >>> BELOW VIEWPORT by ${(b.y + b.height - viewport.height).toFixed(2)}px`);
        }
      }
    }

    if (args.out) {
      const out =
        sizes.length > 1
          ? String(args.out).replace(new RegExp(`${extname(args.out)}$`), `__${viewport.width}x${viewport.height}${extname(args.out)}`)
          : String(args.out);
      mkdirSync(dirname(out), { recursive: true });
      await page.screenshot({ path: out, fullPage: false });
      console.log(`PNG ${out}`);
    }
    await context.close();
  }
} finally {
  await browser.close();
}
