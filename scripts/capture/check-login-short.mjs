// Mechanics for plan 74 step 2 (prd/60 q4 (a) + q5 (a) + q7 (a)): the login screen at every
// viewport height from 900px down to 240px.
//
// **What this proves and what it does not.** It proves the DOM in this machine's headless Chromium,
// at one width at a time, on a web build. It says nothing about a phone: `ScrollView` is a real
// native scroller there and nothing here touches it, which is why prd/60's check ends with one
// human drag as well as this sweep. It also cannot prove criterion 4's "pixel-identical to today",
// because today's code is gone — what it asserts instead is the two invariants the fix PROMISED in
// its place (clause 4 below), and the 26px upward shift the sign-off accepted is derived here, not
// discovered.
//
// **The defect it exists to catch is invisible to a look**: below 504px the "Create an account or
// log in" button was drawn correctly, in the right place, and simply did not respond, because the
// attribution line floated over it at `bottom: 24` and swallowed the tap.
//
// Clauses, each naming the success criterion it serves:
//
//   1. At every height, a click at the centre of each of the three controls reaches THAT control
//      ("Continue with MyAnimeList", "Continue without an account", "Create an account or log in"),
//      after scrolling it into view. Anything else under the point is a failure, and before the fix
//      the third one returned the attribution line. (criterion 1)
//   2. The column scrolls exactly when it has to: `scrollHeight > clientHeight` iff the content is
//      taller than the window, and NOT otherwise. A screen that always scrolls fails this as surely
//      as one that never does. (criterion 2)
//   3. The brand mark's top edge is reachable: with the scroller at the top it is at y >= 0. Under
//      `justifyContent: 'center'` an overflowing column overhangs both ends, and the top overhang is
//      the one that cannot be scrolled back to. (criterion 2, the edge case prd/60 names at 240px)
//   4. The attribution line is present, reads "Data from MyAnimeList", and at every height >= 504 its
//      bottom edge sits at H - 24 while the column's centre sits at (H - 52) / 2 — the two things the
//      replaced `bottom: 24` wrapper used to guarantee and the 26px shift that was accepted in
//      exchange. (criteria 3 and 4)
//
// **The expectations are derived before anything is measured.** The required content height is read
// ONCE, at 900px where nothing overflows, as the column's own height plus the attribution block's;
// every "should it scroll?" below is then that number against the window, never the page's own
// `scrollHeight` compared with itself. The 504 threshold is prd/60 finding 1's arithmetic re-derived:
// a 400px column centred in H has its bottom edge at H/2 + 200, the attribution's top edge is at
// H - 52, and those are equal at H = 504.
//
// Usage: node scripts/capture/check-login-short.mjs [--url http://localhost:8081] [--width 390]
// Run it against a CLEARED dev server (`npx expo start --clear`). A warm one on this machine has
// returned byte-identical bounds while the source on disk said otherwise -- see prd/60 Constraints.

import { chromium } from 'playwright';

const arg = (name, fallback) =>
  process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback;

const url = arg('--url', 'http://localhost:8081');
const width = Number(arg('--width', '390'));

const CONTROLS = [
  'Continue with MyAnimeList',
  'Continue without an account',
  'Create an account or log in',
];
const ATTRIBUTION = 'Data from MyAnimeList';
const ATTRIBUTION_GAP = 24; // the `paddingBottom` that replaced `bottom: 24`

// 900 down to 240, dense around the 504 boundary the arithmetic predicts and around 400, where the
// mark starts to overhang the top. The floor is 240 because the tab-bar measurement used 240, so
// the two sets of numbers can be read together (prd/60 q7 (a)).
const HEIGHTS = [900, 800, 700, 620, 560, 520, 510, 505, 504, 503, 496, 480, 460, 440, 420, 400,
  380, 360, 330, 300, 270, 240];

const results = [];
function clause(name, pass, detail) {
  results.push({ name, pass });
  console.log(`[${pass === null ? 'SKIP' : pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ` -- ${detail}` : ''}`);
}
const say = (m) => console.log(`  ${m}`);

/**
 * The scroller, the column, the mark and the attribution, measured together.
 *
 * The scroller is found by computed `overflow-y` rather than by any class name: react-native-web
 * renders ScrollView as a plain div and its class names are generated. The column is that
 * scroller's content container's first child -- the View that carries `justifyContent: 'center'`.
 */
async function measure(page, attributionText) {
  return page.evaluate((attrText) => {
    const texts = [...document.querySelectorAll('*')].filter((n) => (n.textContent || '').trim() === attrText && n.children.length === 0);
    const attribution = texts[0] || null;
    let scroller = null;
    for (const el of document.querySelectorAll('*')) {
      const oy = getComputedStyle(el).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && attribution && el.contains(attribution)) { scroller = el; break; }
    }
    if (!scroller) return { found: false };
    const content = scroller.firstElementChild;              // the contentContainerStyle div
    const column = content ? content.firstElementChild : null; // styles.container
    const attrBlock = attribution ? attribution.parentElement : null;
    const mark = column ? column.firstElementChild : null;   // AtLogoMark
    const r = (el) => { const b = el.getBoundingClientRect(); return { top: Math.round(b.top * 10) / 10, bottom: Math.round(b.bottom * 10) / 10, height: Math.round(b.height * 10) / 10 }; };
    return {
      found: true,
      clientHeight: scroller.clientHeight,
      scrollHeight: scroller.scrollHeight,
      scrollTop: Math.round(scroller.scrollTop),
      column: column ? r(column) : null,
      mark: mark ? r(mark) : null,
      attribution: attribution ? r(attribution) : null,
      attributionBlock: attrBlock ? r(attrBlock) : null,
      attributionText: attribution ? (attribution.textContent || '').trim() : null,
    };
  }, attributionText);
}

/** Hit-test one control's centre, after scrolling it into view. Returns what was actually hit. */
async function hitTest(page, label) {
  return page.evaluate((text) => {
    const leaves = [...document.querySelectorAll('*')].filter((n) => (n.textContent || '').trim() === text && n.children.length === 0);
    if (leaves.length === 0) return { present: false };
    // The pressable, not the label: react-native-web puts the touch handlers on an ancestor div.
    let control = leaves[0];
    while (control.parentElement && control.getAttribute('role') !== 'button' && control.tagName !== 'BUTTON') {
      control = control.parentElement;
      if (control === document.body) break;
    }
    control.scrollIntoView({ block: 'center' });
    const b = control.getBoundingClientRect();
    const x = Math.round(b.left + b.width / 2);
    const y = Math.round(b.top + b.height / 2);
    const hit = document.elementFromPoint(x, y);
    return {
      present: true,
      x, y,
      inside: !!hit && (control.contains(hit) || hit.contains(control)),
      hitText: hit ? (hit.textContent || '').trim().slice(0, 40) : null,
      role: control.getAttribute('role') || control.tagName,
    };
  }, label);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width, height: 900 } });
const page = await ctx.newPage();

/** Reach the login screen. The privacy notice stands in front of it on a fresh profile. */
async function openLogin(query) {
  await page.goto(`${url}/onboarding/login${query}`, { waitUntil: 'domcontentloaded' }).catch(() => {});
  await page.waitForTimeout(6000);
  const notice = page.getByText('I understand — continue', { exact: true });
  if (await notice.count()) {
    await notice.first().click();
    await page.waitForTimeout(3000);
    await page.goto(`${url}/onboarding/login${query}`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(5000);
  }
}

async function sweep(label, query) {
  console.log('');
  console.log(`=== ${label} ===`);
  await page.setViewportSize({ width, height: 900 });
  await openLogin(query);

  const base = await measure(page, ATTRIBUTION);
  if (!base.found) {
    clause(`${label}: the login screen rendered a scroller`, false, 'no scroller found -- is the dev server on this URL, and is this the login screen?');
    return;
  }

  // THE ONE DERIVED NUMBER, taken at 900px where nothing overflows: what the content needs.
  const required = Math.round(base.column.height + base.attributionBlock.height);
  say(`required content height at ${width}px wide: ${base.column.height} (column) + ${base.attributionBlock.height} (attribution block) = ${required}`);
  say(`so the screen should scroll below ${required}px of viewport and not at or above it`);

  const rows = [];
  let hitFail = 0, scrollFail = 0, markFail = 0, promiseFail = 0, textFail = 0, missing = 0;

  for (const h of HEIGHTS) {
    await page.setViewportSize({ width, height: h });
    await page.waitForTimeout(450);
    await page.evaluate(() => { for (const el of document.querySelectorAll('*')) { const oy = getComputedStyle(el).overflowY; if (oy === 'auto' || oy === 'scroll') el.scrollTop = 0; } });
    await page.waitForTimeout(150);

    const m = await measure(page, ATTRIBUTION);
    if (!m.found) { missing++; rows.push({ h, note: 'no scroller' }); continue; }

    // clause 3, read with the scroller at the top
    const markOk = m.mark !== null && m.mark.top >= -0.6;
    if (!markOk) markFail++;

    // clause 4: text, and the two promised invariants above 504
    if (m.attributionText !== ATTRIBUTION) textFail++;
    let promiseOk = true;
    if (h >= 504) {
      const bottomEdge = m.attributionBlock.bottom - ATTRIBUTION_GAP; // the line's own bottom edge
      const columnCentre = (m.column.top + m.column.bottom) / 2;
      promiseOk = Math.abs(bottomEdge - (h - ATTRIBUTION_GAP)) <= 1.2 && Math.abs(columnCentre - (h - 52) / 2) <= 2;
      if (!promiseOk) promiseFail++;
    }

    // clause 2, against the number derived at 900 rather than against the page's own state
    const shouldScroll = required > h;
    const doesScroll = m.scrollHeight > m.clientHeight + 1;
    if (shouldScroll !== doesScroll) scrollFail++;

    // clause 1, each control scrolled into view and hit-tested at its centre
    const hits = [];
    for (const c of CONTROLS) {
      const hit = await hitTest(page, c);
      if (!hit.present || !hit.inside) hitFail++;
      hits.push(hit.present ? (hit.inside ? 'ok' : `HIT "${hit.hitText}"`) : 'ABSENT');
    }
    await page.evaluate(() => { for (const el of document.querySelectorAll('*')) { const oy = getComputedStyle(el).overflowY; if (oy === 'auto' || oy === 'scroll') el.scrollTop = 0; } });

    rows.push({ h, markTop: m.mark ? m.mark.top : null, attrBottom: m.attributionBlock.bottom - ATTRIBUTION_GAP, columnCentre: Math.round(((m.column.top + m.column.bottom) / 2) * 10) / 10, shouldScroll, doesScroll, promiseOk, hits });
  }

  console.log('');
  console.log('  height  markTop  lineBottom  colCentre  scroll(want/got)  hit tests');
  for (const r of rows) {
    if (r.note) { console.log(`  ${String(r.h).padStart(6)}  ${r.note}`); continue; }
    console.log(
      `  ${String(r.h).padStart(6)}  ${String(r.markTop).padStart(7)}  ${String(r.attrBottom).padStart(10)}` +
        `  ${String(r.columnCentre).padStart(9)}  ${String(r.shouldScroll).padStart(5)}/${String(r.doesScroll).padEnd(5)}` +
        `     ${r.hits.join(', ')}`,
    );
  }
  console.log('');

  const n = rows.filter((r) => !r.note).length;
  clause(`${label} 1. all three controls hit-testable at every height`, missing === 0 && hitFail === 0, `${n} heights, ${hitFail} failed hit-tests of ${n * 3}`);
  clause(`${label} 2. scrolls iff the content needs it (> ${required}px)`, scrollFail === 0, `${scrollFail} heights disagree with the derived requirement`);
  clause(`${label} 3. the brand mark's top edge is reachable`, markFail === 0, `${markFail} heights with the mark above y=0 at scrollTop 0`);
  clause(`${label} 4. the line reads "${ATTRIBUTION}", and sits at H - 24 with the column centred in H - 52 above 504px`, textFail === 0 && promiseFail === 0, `${textFail} text mismatches, ${promiseFail} heights off the promised geometry`);
}

console.log('EXPECTATIONS, fixed before measuring:');
console.log('  every control hit-testable at every height 900..240, after scrollIntoView');
console.log('  scrollHeight > clientHeight  iff  required content height > window height');
console.log('  mark top >= 0 with the scroller at the top, at every height');
console.log(`  line bottom edge == H - ${ATTRIBUTION_GAP} and column centre == (H - 52) / 2, at every H >= 504`);
console.log(`  width ${width}px, url ${url}`);

await sweep('plain', '');
await sweep('with error', '?error=Something%20went%20wrong%20signing%20you%20in.');

const failed = results.filter((r) => r.pass === false).length;
console.log('');
console.log(`${results.length - failed} passed, ${failed} failed`);
await browser.close();
process.exit(failed > 0 ? 1 : 0);
