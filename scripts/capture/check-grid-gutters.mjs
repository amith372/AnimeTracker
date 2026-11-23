// Mechanics for plan 39 step 2: the wide-web poster grid's gutters.
//
// **Plan 39's PRD was deleted 2026-11-23**, its last check (N) having cleared; the Q numbers cited
// below resolve with `git show 0475847:prd/25-even-gutters.md`, its final revision.
//
// This is not the whole of owed check N — that one is the user's, because the **Recommended**
// ("For you") grid needs a recommendation supply, which needs a linked MyAnimeList account and a
// live `GROQ_API_KEY`. This answers the half a script can answer on a seeded guest, and answers it
// better than a look can: the **Catch up** band renders the identical `webCardGrid` inside the
// identical capped box, so every criterion except "both grids got it" is measurable here, at every
// window width rather than at the two or three a hand would drag to.
//
// **What is measured, and why the box rather than the cards.** The criterion is about the *box*:
// with fewer cards than columns the last card is nowhere near the right edge, and that empty space
// is correct (plan 39 Q2, answered "nothing special"). So each clause below measures the capped
// element against its own uncapped parent:
//
//   1. |leftGutter - rightGutter| <= 1px at every width from 900 to 2560. The defect was 24px
//      against up to 217px. (criterion 1)
//   2. The tabs row and the grid inside the band share a left edge, i.e. the heading and the cards
//      move together rather than the cards alone. (criterion 2)
//   3. Every card is exactly 178px wide. The fix is to the container, never the card. (criterion 3)
//   4. available - boxWidth < 194 (one column pitch), and >= 0. A box whose gutters are even
//      because it threw away three columns is a FAILURE, not a pass. (criterion 4)
//   5. Every gap between two cards in the same row is 16px, including on the last row — the thing
//      `justifyContent: 'space-between'` would have broken. (criterion 5)
//   6. No one-column box at any point during the first seconds after load: the grid must render
//      uncapped until `onLayout` has fired rather than capped to a single column.
//   7. At 800px (below the 900px breakpoint) there is no capped box at all — the mobile register
//      has no wrapped grid, so narrow web is untouched. (criterion 7, the web half)
//
// Expected figures are derived from the arithmetic restated here independently, not read off the
// page: for an available width A the box must be `194n - 16` where `n = floor((A + 16) / 194)`, and
// for the band A is the parent's width less its own 44px of padding.
//
// Usage: node scripts/capture/check-grid-gutters.mjs [--url http://localhost:8081] [--seed N]

import { chromium } from 'playwright';

const arg = (name, fallback) =>
  process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback;

const url = arg('--url', 'http://localhost:8081');
const seedTarget = Number(arg('--seed', '6'));

const CARD = 178;
const GAP = 16;
const PITCH = CARD + GAP;
const BAND_PADDING = 22;

/** The same arithmetic the app uses, written out again here so the expectation is independent. */
const expectedBox = (available) => PITCH * Math.max(1, Math.floor((available + GAP) / PITCH)) - GAP;

const results = [];
function clause(name, pass, detail) {
  results.push({ name, pass });
  console.log(`[${pass === null ? 'SKIP' : pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ` -- ${detail}` : ''}`);
}
const say = (m) => console.log(`  ${m}`);

console.log('EXPECTATIONS, fixed before measuring:');
console.log('  box width      == 194n - 16 for n = floor((available + 16) / 194)');
console.log('  |left - right| <= 1px, at every width 900..2560');
console.log('  available - box in [0, 194)');
console.log('  every card     == 178px wide; every in-row gap == 16px');
console.log('  tabs and grid share a left edge');
console.log('  no 1-column box during load; no capped box at all below 900px');
console.log('');

/**
 * Every capped box on the page, with what it needs to be judged.
 *
 * A box is found by its **computed `max-width` in px** (the way check-genre-mode finds the dialog
 * by its 400px `max-height`), narrowed to elements that actually contain cards — `webTabs` also
 * carries a px max-width and is not one of these.
 */
async function measureBoxes(page) {
  return page.evaluate(
    ({ card }) => {
      const out = [];
      for (const el of document.querySelectorAll('*')) {
        if (!getComputedStyle(el).maxWidth.endsWith('px')) continue;
        const cards = [...el.querySelectorAll('*')].filter(
          (n) => Math.abs(n.getBoundingClientRect().width - card) < 0.6,
        );
        if (cards.length < 2) continue;
        const r = el.getBoundingClientRect();
        const parent = el.parentElement;
        const ps = getComputedStyle(parent);
        const pr = parent.getBoundingClientRect();
        const availLeft = pr.left + (parseFloat(ps.paddingLeft) || 0);
        const availRight = pr.right - (parseFloat(ps.paddingRight) || 0);
        // Rows, by top edge, so the gaps measured are within a row and never between rows.
        const rects = cards.map((c) => c.getBoundingClientRect());
        const rows = [];
        for (const rect of [...rects].sort((a, b) => a.top - b.top || a.left - b.left)) {
          const row = rows.find((g) => Math.abs(g[0].top - rect.top) < 2);
          if (row) row.push(rect);
          else rows.push([rect]);
        }
        const gaps = [];
        for (const row of rows) {
          for (let i = 1; i < row.length; i++) {
            gaps.push(Math.round((row[i].left - row[i - 1].right) * 10) / 10);
          }
        }
        // The box's own children, less the absolutely-positioned gradient edge: the tabs row and
        // the grid. Their left edges are what "the heading moved with the cards" means here.
        const kids = [...el.children].filter((n) => getComputedStyle(n).position !== 'absolute');
        out.push({
          width: Math.round(r.width * 10) / 10,
          available: Math.round((availRight - availLeft) * 10) / 10,
          leftGutter: Math.round((r.left - availLeft) * 10) / 10,
          rightGutter: Math.round((availRight - r.right) * 10) / 10,
          padding: parseFloat(getComputedStyle(el).paddingLeft) || 0,
          cards: cards.length,
          cardWidths: [...new Set(rects.map((c) => Math.round(c.width * 10) / 10))],
          gaps: [...new Set(gaps)],
          kidLefts: [...new Set(kids.map((n) => Math.round(n.getBoundingClientRect().left * 10) / 10))],
          // Which of the two boxes this is. The Recommended sections carry a "Series (6)" heading
          // and no padding; the Catch up band carries 22px of padding and no such heading. Without
          // this the For-you clause below silently measured the band a second time and "passed" on
          // the band's own figures — caught 2026-11-14 because 81/81 at 1440px is arithmetically
          // the band's number and cannot be the section's (which is 6/6).
          headings: [...el.querySelectorAll('*')]
            .filter((n) => n.children.length === 0)
            .map((n) => (n.textContent || '').trim())
            .filter((t) => /^[A-Z][a-z]+ \(\d+\)$/.test(t)),
        });
      }
      return out;
    },
    { card: CARD },
  );
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 } });
const page = await ctx.newPage();

await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(3500);
for (const text of ['I understand — continue', 'Continue without an account']) {
  const b = page.getByText(text, { exact: true });
  if (await b.count()) {
    await b.first().click();
    await page.waitForTimeout(text.startsWith('Continue') ? 9000 : 3000);
  }
}
say('guest session reached');

// --- seed Catch up, exactly as check-genre-mode and owed check J do ---
await page.goto(`${url}/discover`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(12000);

const seeded = [];
const tiles = page.locator('[aria-label]');
const tileCount = await tiles.count();
for (let i = 0; i < tileCount && seeded.length < seedTarget; i++) {
  const label = await tiles.nth(i).getAttribute('aria-label');
  if (!label || !label.includes(', ')) continue;
  if (/^(View all|search|clear|More options|Library|Discover|For you)/i.test(label)) continue;
  try {
    await tiles.nth(i).click({ timeout: 4000 });
  } catch {
    continue;
  }
  try {
    await page.getByText('Add as', { exact: true }).waitFor({ timeout: 8000 });
  } catch {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(800);
    continue;
  }
  await page.getByRole('radio', { name: 'Watched', exact: true }).first().click();
  await page.waitForTimeout(1200);
  const next = page.getByText('Next', { exact: true });
  if (await next.count()) {
    await next.first().click();
    await page.waitForTimeout(2500);
  }
  if ((await page.getByText(/How far into/).count()) === 0) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    continue;
  }
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-label]')]
      .map((el) => el.getAttribute('aria-label'))
      .filter((l) => l && /(Season|Movie|Episode) \d/.test(l) && !l.includes(' · ') && !/Tick every/i.test(l)),
  );
  if (rows.length < 2) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    continue;
  }
  await page.getByLabel(rows[0], { exact: true }).first().click();
  await page.waitForTimeout(1000);
  const addBtn = page.getByText('Add', { exact: true });
  if (!(await addBtn.count())) {
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1000);
    continue;
  }
  await addBtn.first().click();
  await page.waitForTimeout(4000);
  seeded.push(label.split(',')[0].trim());
  say(`seeded ${seeded.length}/${seedTarget}: "${seeded[seeded.length - 1]}"`);
}

if (seeded.length < 2) {
  console.log('');
  console.log('Seeded fewer than two series -- no grid to measure.');
  await browser.close();
  process.exit(2);
}

// --- clause 6, sampled during the load, before anything has settled ---
await page.goto(`${url}/recommend`, { waitUntil: 'domcontentloaded' });
const seenWidths = [];
for (let t = 0; t < 60; t++) {
  const boxes = await measureBoxes(page).catch(() => []);
  for (const b of boxes) seenWidths.push(b.width);
  await page.waitForTimeout(100);
}
await page.waitForTimeout(8000);
const catchUpTab = page.getByText('Catch up', { exact: true });
if (await catchUpTab.count()) {
  await catchUpTab.first().click();
  await page.waitForTimeout(4000);
}
// Sample again now the band is on screen, so a flash is looked for on the tab switch too.
for (let t = 0; t < 20; t++) {
  const boxes = await measureBoxes(page).catch(() => []);
  for (const b of boxes) seenWidths.push(b.width);
  await page.waitForTimeout(100);
}
const oneColumn = seenWidths.filter((w) => w <= CARD + BAND_PADDING * 2 + 1);
clause(
  '6. no one-column box flashes during load',
  oneColumn.length === 0,
  `${seenWidths.length} samples, narrowest ${seenWidths.length ? Math.min(...seenWidths) : 'n/a'}px`,
);

// --- clauses 1-5, swept across the widths the layout can reach ---
const widths = [900, 901, 960, 1024, 1100, 1200, 1280, 1366, 1440, 1600, 1728, 1920, 2200, 2560];
const rows = [];
let evenFail = 0;
let shapeFail = 0;
let leftoverFail = 0;
let cardFail = 0;
let gapFail = 0;
for (const w of widths) {
  await page.setViewportSize({ width: w, height: 950 });
  await page.waitForTimeout(700);
  const boxes = await measureBoxes(page);
  if (boxes.length === 0) {
    rows.push({ w, note: 'no capped box' });
    continue;
  }
  const b = boxes[0];
  if (b.padding !== BAND_PADDING) {
    rows.push({ w, note: `box is not the Catch up band (padding ${b.padding})` });
    continue;
  }
  // The band's cards live inside its own padding, so the grid's available width is the parent's
  // less that padding, and the box is the grid plus it again.
  const wantBox = expectedBox(b.available - b.padding * 2) + b.padding * 2;
  const skew = Math.round(Math.abs(b.leftGutter - b.rightGutter) * 10) / 10;
  const leftover = Math.round((b.available - b.width) * 10) / 10;
  if (skew > 1) evenFail++;
  if (Math.abs(b.width - wantBox) > 1) shapeFail++;
  if (leftover < 0 || leftover >= PITCH) leftoverFail++;
  if (b.cardWidths.some((x) => Math.abs(x - CARD) > 0.6)) cardFail++;
  if (b.gaps.some((g) => Math.abs(g - GAP) > 0.6)) gapFail++;
  rows.push({ w, ...b, wantBox, skew, leftover });
}

console.log('');
console.log('  window  available   box  want   left  right  skew  over  cards  gaps');
for (const r of rows) {
  if (r.note) {
    console.log(`  ${String(r.w).padStart(6)}  ${r.note}`);
    continue;
  }
  console.log(
    `  ${String(r.w).padStart(6)}  ${String(r.available).padStart(9)}  ${String(r.width).padStart(4)}` +
      `  ${String(r.wantBox).padStart(4)}  ${String(r.leftGutter).padStart(5)}  ${String(r.rightGutter).padStart(5)}` +
      `  ${String(r.skew).padStart(4)}  ${String(r.leftover).padStart(4)}  ${String(r.cards).padStart(5)}  ${r.gaps.join('/')}`,
  );
}

const measured = rows.filter((r) => !r.note);
console.log('');
clause('1. left and right gutters within 1px', measured.length > 0 && evenFail === 0, `${measured.length} widths, ${evenFail} off`);
clause('4a. box is exactly 194n - 16 (+ its padding)', shapeFail === 0, `${shapeFail} widths disagree with the arithmetic`);
clause('4b. leftover is in [0, 194)', leftoverFail === 0, `${leftoverFail} widths outside`);
clause('3. every card still 178px wide', cardFail === 0, `${cardFail} widths with a resized card`);
clause('5. every in-row gap still 16px', gapFail === 0, `${gapFail} widths with a varying gap`);
clause(
  '2. tabs row and grid share a left edge',
  measured.length > 0 && measured.every((r) => r.kidLefts.length === 1),
  measured.length ? `distinct left edges per width: ${[...new Set(measured.map((r) => r.kidLefts.length))].join(',')}` : '',
);

// --- clause 7: below the breakpoint there is no capped box at all ---
await page.setViewportSize({ width: 800, height: 950 });
await page.waitForTimeout(1500);
const narrow = await measureBoxes(page);
clause('7. no capped box below the 900px breakpoint', narrow.length === 0, `${narrow.length} found at 800px`);

// --- the half this script cannot reach ---
await page.setViewportSize({ width: 1440, height: 950 });
await page.waitForTimeout(800);
const forYou = page.getByText('For you', { exact: true });
if (await forYou.count()) {
  await forYou.first().click();
  await page.waitForTimeout(9000);
}
// Only the boxes that really are Recommended sections: a heading, and no band padding. Anything
// else on screen is the Catch up band, which clauses 1-7 have already measured.
const recommended = (await measureBoxes(page)).filter((b) => b.headings.length > 0 && b.padding === 0);
clause(
  "6b. the Recommended grid (the user's half of check N)",
  recommended.length > 0
    ? recommended.every(
        (b) => Math.abs(b.leftGutter - b.rightGutter) <= 1 && Math.abs(b.width - expectedBox(b.available)) <= 1,
      )
    : null,
  recommended.length > 0
    ? recommended
        .map((b) => `${b.headings[0]} avail ${b.available} box ${b.width} want ${expectedBox(b.available)} ${b.leftGutter}/${b.rightGutter}`)
        .join(' | ')
    : "no recommendation supply on a guest -- needs a linked MAL account, so it stays the user's",
);

const failed = results.filter((r) => r.pass === false).length;
const skipped = results.filter((r) => r.pass === null).length;
console.log('');
console.log(`${results.length - failed - skipped} passed, ${failed} failed, ${skipped} skipped`);
await browser.close();
process.exit(failed > 0 ? 1 : 0);
