// Owed check J: **the genre dialog scrolls**, on a long list *and* on a short one.
// (plan 38 step 1 — the bug the user reported 2026-11-10 with a screenshot, mid-check-32.)
//
// Why a script, and why a browser. The broken dialog is `recommend.tsx`:490, opened at :432 on
// `genreOptions.length > 0 && (tab === 'CATCH_UP' || isWideWeb)` — so Catch up at any width, or
// For you at >= 900px. The phone register's For you keeps its genres in the Filters sheet at
// :573, which always had its own `ScrollView` and was never the defect. This runs **Catch up**,
// because that path needs no recommendation supply (and so no taste profile, and so not the
// `GROQ_API_KEY` that check 19 deliberately invalidated) — only part-way-watched series, which a
// guest can seed for itself in one dialog each.
//
// **The thresholds are stated before anything is measured**, which is this repo's rule about
// expected figures: they come from the style constant and the JSX sibling order, never from what
// the implementation returned.
//   - `styles.dialogScrollArea` is `{ maxHeight: 400, paddingHorizontal: 0 }`
//     (`recommend.tsx`:1227). So the scroll box may never be taller than **400px**, on either
//     list length. That number is the whole budget.
//   - `Dialog.Actions` is the **next sibling** after that box, so a correct layout puts
//     `actions.top >= box.bottom`. An **overlap** is `actions.top < lastRow.bottom`, and that is
//     exactly what the screenshot showed: "Delinquents" drawn over the buttons.
//   - **Clipping, not rect arithmetic — and the first run of this script got this wrong too.** A
//     working scroller's overflowed children still *lay out* below the box: `scrollHeight=520` in
//     a `clientHeight=398` viewport means the last row's `getBoundingClientRect().bottom` is
//     ~107px past `box.bottom`, and that is correct, not a defect. Clipping is visual. So the
//     measurement is a **hit test**: at the point where the overflowed last row lies,
//     `document.elementFromPoint` must return something that is **not** that row — the dialog
//     surface or the actions row. Unclipped, as before the fix, the genre text is painted there and
//     is what answers. That is the difference the screenshot showed, and rect comparison cannot
//     see it in either direction.
//   - **Long list:** `scrollHeight > clientHeight` (there is something to scroll), and after
//     scrolling to the end the last genre is **inside** the box.
//   - **Short list:** `scrollHeight === clientHeight` (nothing to scroll), the box is **shorter
//     than 400** (it shrank to its content rather than reserving the full budget), and
//     `actions.top - lastRow.bottom` is small — no empty gap. This half is not optional: a
//     scroller inside a `maxHeight` box is the exact flex/shrink shape the standing short-list
//     lesson was learned on, and only the short state can fail it.
//
// Usage: node scripts/capture/check-genre-scroll.mjs [--url http://localhost:8081] [--seed N]

import { chromium } from 'playwright';

const arg = (name, fallback) =>
  process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback;

const url = arg('--url', 'http://localhost:8081');
const seedTarget = Number(arg('--seed', '6')); // series to add, to push the genre list past 400px
const WIDE = { width: 1440, height: 950 };

const results = [];
function clause(name, pass, detail) {
  results.push({ name, pass });
  console.log(`[${pass === null ? 'SKIP' : pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ` -- ${detail}` : ''}`);
}
const say = (m) => console.log(`  ${m}`);

console.log('THRESHOLDS, fixed before measuring (from styles.dialogScrollArea and the JSX order):');
console.log('  box.height <= 400            the maxHeight budget, both list lengths');
console.log('  actions.top >= box.bottom    Dialog.Actions is the next sibling, not an overlay');
console.log('  overflow is CLIPPED            elementFromPoint at the overflowed row is not that row');
console.log('  long:  scrollHeight > clientHeight, and the last genre reachable by scrolling');
console.log('  short: scrollHeight == clientHeight, box.height < 400, no gap above the actions\n');

/**
 * Measures the open genre dialog: its scroll box, the first and last genre row, and the actions
 * row. Found by **role and content** rather than by class name, so a Paper version bump does not
 * silently make this measure the wrong box: the scroller is the nearest ancestor of the genre
 * checkboxes whose computed `max-height` is the 400px budget.
 */
async function measureDialog(page, genreNames) {
  return page.evaluate(
    ({ names }) => {
      // The scroll box first, then the rows **inside it** — not a document-wide text match. A
      // document-wide match counted 20 rows for 11 genres on the first run, because every
      // `Checkbox.Item` also carries an icon-font glyph leaf and the glyph was in the name list.
      let box = null;
      for (const el of document.querySelectorAll('*')) {
        if (getComputedStyle(el).maxHeight === '400px') {
          box = el;
          break;
        }
      }
      if (!box) return { error: 'no element carrying the 400px maxHeight budget' };

      // Genre names are ASCII; a Material icon glyph lives in a private-use plane, so one
      // codepoint test separates them without naming any particular glyph.
      const isGlyph = (t) => [...t].some((c) => c.codePointAt(0) > 0x2fff);
      const texts = [...box.querySelectorAll('*')].filter(
        (el) =>
          el.children.length === 0 &&
          names.includes((el.textContent || '').trim()) &&
          !isGlyph((el.textContent || '').trim()),
      );
      if (!texts.length) return { error: 'no genre rows inside the box' };
      // The scroller itself is the descendant of that box which actually overflows.
      let scroller = box;
      if (box) {
        const cands = [box, ...box.querySelectorAll('*')].filter((el) => {
          const cs = getComputedStyle(el);
          return cs.overflowY === 'auto' || cs.overflowY === 'scroll' || cs.overflow === 'auto';
        });
        if (cands.length) scroller = cands[0];
      }

      const rowRects = texts.map((el) => {
        const r = el.getBoundingClientRect();
        return { text: el.textContent.trim(), top: r.top, bottom: r.bottom };
      });
      rowRects.sort((a, b) => a.top - b.top);

      const actionEl = [...document.querySelectorAll('*')].find(
        (el) => el.children.length === 0 && (el.textContent || '').trim() === 'Clear all',
      );

      const br = box ? box.getBoundingClientRect() : null;

      // **The clipping hit test.** Where does the browser say the pixels at the overflowed last
      // row belong? Clipped, the answer is the dialog surface or the actions row; unclipped, it is
      // the genre row itself, painted over whatever is there — which is the reported bug.
      const lastEl = texts[texts.length - 1];
      const lr = lastEl.getBoundingClientRect();
      const probe = { x: lr.left + Math.min(40, lr.width / 2), y: lr.top + lr.height / 2 };
      const atPoint = document.elementFromPoint(probe.x, probe.y);
      const hit = {
        x: Math.round(probe.x),
        y: Math.round(probe.y),
        insideBox: atPoint ? box.contains(atPoint) : null,
        isTheRow: atPoint ? atPoint === lastEl || lastEl.contains(atPoint) || atPoint.contains(lastEl) : null,
        text: atPoint ? (atPoint.textContent || '').trim().slice(0, 40) : null,
        tag: atPoint ? atPoint.tagName : null,
      };

      return {
        rowCount: rowRects.length,
        firstRow: rowRects[0],
        lastRow: rowRects[rowRects.length - 1],
        hit,
        box: br && { top: br.top, bottom: br.bottom, height: br.height },
        scroll: scroller
          ? { scrollHeight: scroller.scrollHeight, clientHeight: scroller.clientHeight, scrollTop: scroller.scrollTop }
          : null,
        actions: actionEl
          ? (() => {
              const r = actionEl.getBoundingClientRect();
              return { top: r.top, bottom: r.bottom };
            })()
          : null,
        sameEl: scroller === box,
      };
    },
    { names: genreNames },
  );
}

/** Scrolls the genre box to its end, so "is the last row reachable" is answered by doing it. */
async function scrollBoxToEnd(page) {
  return page.evaluate(() => {
    for (const el of document.querySelectorAll('*')) {
      if (getComputedStyle(el).maxHeight !== '400px') continue;
      const cands = [el, ...el.querySelectorAll('*')].filter((n) => n.scrollHeight > n.clientHeight + 1);
      if (!cands.length) return null;
      const s = cands[0];
      s.scrollTop = s.scrollHeight;
      return { scrollTop: s.scrollTop, scrollHeight: s.scrollHeight, clientHeight: s.clientHeight };
    }
    return null;
  });
}

/** The genre names the dialog is currently offering, read off the checkbox rows' own labels. */
async function openGenreDialog(page) {
  const btn = page
    .locator('[role="button"], button')
    .filter({ hasText: /^(All genres|\d+ genres|[A-Z][a-z]+)$/ });
  // The Genre button is the one whose label is the genre-button label (recommend.tsx:306):
  // "All genres" with nothing selected, which is the state every run starts in.
  const allGenres = page.getByText('All genres', { exact: true });
  if (await allGenres.count()) {
    await allGenres.first().click();
  } else if (await btn.count()) {
    await btn.first().click();
  } else {
    return false;
  }
  await page.waitForTimeout(1800);
  return (await page.getByText('Filter by genre', { exact: true }).count()) > 0;
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: WIDE });
const page = await ctx.newPage();

// --- a guest: a real auth.uid() on the identical code path (check 37's finding) ---
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(3500);
for (const text of ['I understand — continue', 'Continue without an account']) {
  const b = page.getByText(text, { exact: true });
  if (await b.count()) {
    await b.first().click();
    await page.waitForTimeout(text.startsWith('Continue') ? 9000 : 3000);
  }
}
say(`library reached: ${(await page.evaluate(() => document.body.innerText)).slice(0, 50).replace(/\n/g, ' | ')}`);

// --- seed Catch up: multi-entry series, **"Watched"**, exactly one entry ticked ---
// **"Watched", not "Currently watching", and the first run of this script got it wrong.** Catch up
// is `getCatchUpEntries` -> `isRecommendationSource`, which admits only `WATCHED` and
// `WATCHED_PARTIAL` (`src/domain/recommendations.ts`:34) — a manual `CURRENTLY_WATCHING` is not a
// recommendation source at all, so a run seeded that way left Catch up empty, `genreOptions` empty
// and no genre button to open. "Watched" is the one **derived** choice in `ADD_STATUS_CHOICES`
// (`AddSeriesDialog.tsx`:3 — "derive it, with the entries you ticked"), so one tick of two rows
// derives `WATCHED_PARTIAL`, and the unticked season is then the Catch up row.
// Each added series contributes its own genres, which is how the list gets long enough to overflow
// the 400px box — the quantity this check needs and the only reason to add more than one.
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

  const title = label.split(',')[0].trim();
  // getByRole('radio'), not getByText: the status choices are RN-Web radios and the role wrapper
  // swallows a pointer event aimed at the label text (the trap check 33 and check H both hit).
  await page.getByRole('radio', { name: 'Watched', exact: true }).first().click();
  await page.waitForTimeout(1200);

  const next = page.getByText('Next', { exact: true });
  if (await next.count()) {
    await next.first().click();
    await page.waitForTimeout(2500);
  }
  if ((await page.getByText(/How far into/).count()) === 0) {
    // One entry only, so it cannot be part-way and will not reach Catch up.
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
  seeded.push(title);
  say(`seeded ${seeded.length}/${seedTarget}: "${title}"`);
}

if (!seeded.length) {
  console.log('\nSeeded nothing -- Catch up will be empty and there is no dialog to measure.');
  console.log('Not a result either way.');
  await browser.close();
  process.exit(2);
}

// --- the dialog, on Catch up ---
await page.goto(`${url}/recommend`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(12000);
const catchUpTab = page.getByText('Catch up', { exact: true });
if (await catchUpTab.count()) {
  await catchUpTab.first().click();
  await page.waitForTimeout(4000);
}

const genreNames = await page.evaluate(() => {
  // Open nothing yet: the names come from the dialog once it is open. Placeholder for the first
  // pass, replaced below.
  return [];
});
void genreNames;

if (!(await openGenreDialog(page))) {
  console.log('\nNo genre button on Catch up -- genreOptions is empty, so nothing to measure.');
  await browser.close();
  process.exit(2);
}

// The genre rows' own labels, which is what the measurement needs to find them in the DOM.
const names = await page.evaluate(() => {
  const out = [];
  for (const el of document.querySelectorAll('[aria-label]')) {
    const l = el.getAttribute('aria-label');
    if (l && /^[A-Z][A-Za-z' -]+$/.test(l.trim()) && l.length < 28) out.push(l.trim());
  }
  // Checkbox.Item renders its label as text; fall back to leaf text inside the dialog.
  return [...new Set(out)];
});

// Paper's Checkbox.Item does not set aria-label, so read the leaf text inside the scroll box.
const genreList = await page.evaluate(() => {
  let box = null;
  for (const el of document.querySelectorAll('*')) {
    if (getComputedStyle(el).maxHeight === '400px') {
      box = el;
      break;
    }
  }
  if (!box) return [];
  return [...new Set(
    [...box.querySelectorAll('*')]
      .filter((el) => el.children.length === 0 && (el.textContent || '').trim())
      .map((el) => el.textContent.trim())
      .filter((t) => t.length > 1 && t.length < 30 && ![...t].some((c) => c.codePointAt(0) > 0x2fff)),
  )];
});
void names;

say(`genres offered: ${genreList.length} -- ${genreList.slice(0, 8).join(', ')}${genreList.length > 8 ? ', ...' : ''}`);

const long = await measureDialog(page, genreList);
if (long.error) {
  console.log(`\nCould not measure: ${long.error}`);
  await browser.close();
  process.exit(2);
}
await page.screenshot({ path: 'checkJ-long.png' });

const isLong = long.scroll && long.scroll.scrollHeight > long.scroll.clientHeight + 1;
say(
  `measured: rows=${long.rowCount} box.height=${long.box?.height?.toFixed(1)} ` +
    `scrollHeight=${long.scroll?.scrollHeight} clientHeight=${long.scroll?.clientHeight} ` +
    `lastRow.bottom=${long.lastRow?.bottom?.toFixed(1)} box.bottom=${long.box?.bottom?.toFixed(1)} ` +
    `actions.top=${long.actions?.top?.toFixed(1)}`,
);
say(`hit test at the overflowed row: <${long.hit?.tag}> "${long.hit?.text}" isTheGenreRow=${long.hit?.isTheRow}`);

if (!isLong) {
  console.log('\n  NOTE: this list does not overflow 400px, so it is the SHORT state, not the long');
  console.log('  one. The long half needs more genres than a guest could seed here.');
}

clause(
  'J. the scroll box is never taller than its 400px budget',
  long.box !== null && long.box.height <= 400.5,
  `height=${long.box?.height?.toFixed(1)}`,
);
clause(
  'J. the actions row sits below the box, not over the content',
  long.actions !== null && long.box !== null && long.actions.top >= long.box.bottom - 0.5,
  `actions.top=${long.actions?.top?.toFixed(1)} >= box.bottom=${long.box?.bottom?.toFixed(1)}`,
);
if (isLong) {
  // The content overflows, so the last row LAYS OUT below the box -- correct for a scroller. The
  // question is whether it PAINTS there, which is the hit test, not the rect comparison.
  clause(
    'J. the overflowing content is clipped by its box, not painted past it',
    long.hit !== null && long.hit.isTheRow === false,
    `at (${long.hit?.x}, ${long.hit?.y}) the browser answers <${long.hit?.tag}> "${long.hit?.text}" ` +
      `-- insideBox=${long.hit?.insideBox}, isTheGenreRow=${long.hit?.isTheRow}`,
  );
  clause(
    'J. the overflowing rows cannot reach the actions row',
    long.hit !== null && long.hit.isTheRow === false && long.actions !== null && long.box !== null &&
      long.actions.top >= long.box.bottom - 0.5,
    `clipped at box.bottom=${long.box?.bottom?.toFixed(1)}, actions.top=${long.actions?.top?.toFixed(1)}`,
  );
} else {
  clause('J. the overflowing content is clipped by its box, not painted past it', null, 'nothing overflows here');
  clause('J. the overflowing rows cannot reach the actions row', null, 'nothing overflows here');
}

if (isLong) {
  const after = await scrollBoxToEnd(page);
  await page.waitForTimeout(600);
  const scrolled = await measureDialog(page, genreList);
  await page.screenshot({ path: 'checkJ-long-scrolled.png' });
  say(`after scrolling to the end: scrollTop=${after?.scrollTop} lastRow.bottom=${scrolled.lastRow?.bottom?.toFixed(1)}`);
  clause(
    'J-long. the last genre becomes reachable by scrolling, inside the box',
    scrolled.lastRow !== null &&
      scrolled.box !== null &&
      scrolled.lastRow.bottom <= scrolled.box.bottom + 0.5 &&
      scrolled.lastRow.top >= scrolled.box.top - 0.5,
    `lastRow=[${scrolled.lastRow?.top?.toFixed(1)}, ${scrolled.lastRow?.bottom?.toFixed(1)}] ` +
      `box=[${scrolled.box?.top?.toFixed(1)}, ${scrolled.box?.bottom?.toFixed(1)}]`,
  );
  clause(
    'J-long. the list scrolls, not the whole dialog',
    after !== null && after.scrollTop > 0,
    `the box's own scrollTop moved to ${after?.scrollTop}`,
  );
} else {
  clause('J-long. the last genre becomes reachable by scrolling', null, 'no list long enough here');
  clause('J-long. the list scrolls, not the whole dialog', null, 'no list long enough here');
}

// --- the short state: deselect nothing, just narrow the source list ---
// Ticking genres does not shorten the dialog (it offers every genre either way), so the short
// state is produced the way a real short library produces it: a fresh guest with ONE series
// added, whose handful of genres cannot fill 400px.
await page.keyboard.press('Escape');
await page.waitForTimeout(1200);

const ctx2 = await browser.newContext({ viewport: WIDE });
const page2 = await ctx2.newPage();
await page2.goto(url, { waitUntil: 'networkidle' }).catch(() => page2.goto(url));
await page2.waitForTimeout(3500);
for (const text of ['I understand — continue', 'Continue without an account']) {
  const b = page2.getByText(text, { exact: true });
  if (await b.count()) {
    await b.first().click();
    await page2.waitForTimeout(text.startsWith('Continue') ? 9000 : 3000);
  }
}
await page2.goto(`${url}/discover`, { waitUntil: 'domcontentloaded' });
await page2.waitForTimeout(12000);

let shortSeeded = false;
const tiles2 = page2.locator('[aria-label]');
const n2 = await tiles2.count();
for (let i = 0; i < n2 && !shortSeeded; i++) {
  const label = await tiles2.nth(i).getAttribute('aria-label');
  if (!label || !label.includes(', ')) continue;
  if (/^(View all|search|clear|More options|Library|Discover|For you)/i.test(label)) continue;
  try {
    await tiles2.nth(i).click({ timeout: 4000 });
  } catch {
    continue;
  }
  try {
    await page2.getByText('Add as', { exact: true }).waitFor({ timeout: 8000 });
  } catch {
    await page2.keyboard.press('Escape');
    await page2.waitForTimeout(800);
    continue;
  }
  await page2.getByRole('radio', { name: 'Watched', exact: true }).first().click();
  await page2.waitForTimeout(1200);
  const next2 = page2.getByText('Next', { exact: true });
  if (await next2.count()) {
    await next2.first().click();
    await page2.waitForTimeout(2500);
  }
  if ((await page2.getByText(/How far into/).count()) === 0) {
    await page2.keyboard.press('Escape');
    await page2.waitForTimeout(1000);
    continue;
  }
  const rows2 = await page2.evaluate(() =>
    [...document.querySelectorAll('[aria-label]')]
      .map((el) => el.getAttribute('aria-label'))
      .filter((l) => l && /(Season|Movie|Episode) \d/.test(l) && !l.includes(' · ') && !/Tick every/i.test(l)),
  );
  if (rows2.length < 2) {
    await page2.keyboard.press('Escape');
    await page2.waitForTimeout(1000);
    continue;
  }
  await page2.getByLabel(rows2[0], { exact: true }).first().click();
  await page2.waitForTimeout(1000);
  const add2 = page2.getByText('Add', { exact: true });
  if (!(await add2.count())) {
    await page2.keyboard.press('Escape');
    await page2.waitForTimeout(1000);
    continue;
  }
  await add2.first().click();
  await page2.waitForTimeout(4000);
  shortSeeded = true;
  say(`short-state guest seeded with one series: "${label.split(',')[0].trim()}"`);
}

if (!shortSeeded) {
  clause('J-short. no scrollbar, no gap, actions directly under the last row', null, 'could not seed one series');
} else {
  await page2.goto(`${url}/recommend`, { waitUntil: 'domcontentloaded' });
  await page2.waitForTimeout(12000);
  const t2 = page2.getByText('Catch up', { exact: true });
  if (await t2.count()) {
    await t2.first().click();
    await page2.waitForTimeout(4000);
  }
  if (!(await openGenreDialog(page2))) {
    clause('J-short. no scrollbar, no gap, actions directly under the last row', null, 'no genre button');
  } else {
    const shortNames = await page2.evaluate(() => {
      let box = null;
      for (const el of document.querySelectorAll('*')) {
        if (getComputedStyle(el).maxHeight === '400px') {
          box = el;
          break;
        }
      }
      if (!box) return [];
      return [...new Set(
        [...box.querySelectorAll('*')]
          .filter((el) => el.children.length === 0 && (el.textContent || '').trim())
          .map((el) => el.textContent.trim())
          .filter((t) => t.length > 1 && t.length < 30 && ![...t].some((c) => c.codePointAt(0) > 0x2fff)),
      )];
    });
    const short = await measureDialog(page2, shortNames);
    await page2.screenshot({ path: 'checkJ-short.png' });
    say(
      `short measured: rows=${short.rowCount} box.height=${short.box?.height?.toFixed(1)} ` +
        `scrollHeight=${short.scroll?.scrollHeight} clientHeight=${short.scroll?.clientHeight} ` +
        `gap=${short.actions && short.lastRow ? (short.actions.top - short.lastRow.bottom).toFixed(1) : '?'}`,
    );
    clause(
      'J-short. nothing to scroll on a list that fits',
      short.scroll !== null && short.scroll.scrollHeight <= short.scroll.clientHeight + 1,
      `scrollHeight=${short.scroll?.scrollHeight} clientHeight=${short.scroll?.clientHeight}`,
    );
    clause(
      'J-short. the box shrank to its content instead of reserving all 400px',
      short.box !== null && short.box.height < 400,
      `height=${short.box?.height?.toFixed(1)} rows=${short.rowCount}`,
    );
    clause(
      'J-short. the actions row is still directly under the last genre, with no gap',
      short.actions !== null && short.lastRow !== null && short.actions.top - short.lastRow.bottom < 60,
      `gap=${short.actions && short.lastRow ? (short.actions.top - short.lastRow.bottom).toFixed(1) : '?'}px`,
    );
  }
}

await browser.close();

console.log('\nSUMMARY');
for (const r of results) console.log(`  ${r.pass === null ? 'SKIP' : r.pass ? 'PASS' : 'FAIL'}  ${r.name}`);
const ran = results.filter((r) => r.pass !== null);
console.log(`  ${ran.filter((r) => r.pass).length}/${ran.length} ran and passed, ${results.length - ran.length} skipped`);
console.log('  PNGs: checkJ-long.png, checkJ-long-scrolled.png, checkJ-short.png');
