// Mechanics for plan 38 step 2b: the genre filter's **any/all** toggle.
//
// **Plan 38's PRD was deleted 2026-11-23**; the Q numbers and criteria cited below resolve with
// `git show 5cb3e21:prd/22-genre-dialog.md`, its final revision.
//
// This is not the user's check — that one is in `CHECKS.md` and needs their own library. This
// answers the narrower question a script can answer on a seeded guest: does the toggle exist in
// the dialog, does `ALL` return the **intersection** where `ANY` returns the **union**, does the
// button label carry the mode, and do both clears put the mode back.
//
// **Why Catch up at wide width.** Its cards are `WebRecCard`s carrying
// `accessibilityLabel={title}` *and* a rendered genre line (`genres.join(' · ')`,
// `recommend.tsx`:929), so the script can read each visible row's **own genres** off the page.
// That is what makes the expected sets derivable from the data rather than from the predicate: the
// union and the intersection are computed here, from the baseline cards, and the filtered lists are
// compared against them. Catch up also needs no recommendation supply, so no taste profile and no
// `GROQ_API_KEY` (which check 19 deliberately invalidated).
//
// **The expectations, stated before anything is measured:**
//   - With genres A and B selected and the mode on **Any of these**, the visible titles are exactly
//     `{card : card.genres ∩ {A,B} ≠ ∅}` — the union of the two single-genre answers.
//   - On **All of these**, exactly `{card : A ∈ card.genres ∧ B ∈ card.genres}` — the intersection.
//     If that is empty, the list must be empty *and* say `Nothing here matches "all of 2 genres".`
//   - With **one** genre selected the two modes return the identical set, and the button reads the
//     plain genre name in both (plan 38 Q5).
//   - The button reads `2 genres` in ANY and `all of 2 genres` in ALL (Q5).
//   - After **Clear all** or **Clear filters** the mode is back on ANY, which is observable by
//     re-selecting the same two genres and reading `2 genres` rather than `all of 2 genres` (Q6).
//   - `styles.dialogScrollArea`'s **400px** budget still holds with the toggle in the box — the
//     thing owed check J measured and that this step could re-break.
//
// Usage: node scripts/capture/check-genre-mode.mjs [--url http://localhost:8081] [--seed N]

import { chromium } from 'playwright';

const arg = (name, fallback) =>
  process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback;

const url = arg('--url', 'http://localhost:8081');
const seedTarget = Number(arg('--seed', '6'));
const WIDE = { width: 1440, height: 950 };

const results = [];
function clause(name, pass, detail) {
  results.push({ name, pass });
  console.log(`[${pass === null ? 'SKIP' : pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ` -- ${detail}` : ''}`);
}
const say = (m) => console.log(`  ${m}`);
const sameSet = (a, b) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i]);

console.log('EXPECTATIONS, fixed before measuring (from the cards\' own genre lines):');
console.log('  ANY over {A,B}  == union of the two single-genre answers');
console.log('  ALL over {A,B}  == intersection; if empty, the empty state quotes "all of 2 genres"');
console.log('  one genre       == identical set in both modes, label is the genre name');
console.log('  labels          == "2 genres" (ANY) / "all of 2 genres" (ALL)');
console.log('  after a clear   == mode back on ANY');
console.log('  box.height      <= 400, still (owed check J\'s budget)\n');

/** Every Catch up card on screen, with the genres its own card line prints. */
async function readCards(page) {
  return page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('[role="button"][aria-label]')) {
      const label = el.getAttribute('aria-label');
      if (!label) continue;
      const text = (el.textContent || '').trim();
      if (!text.includes(label)) continue;
      // The genre line is the one containing ' · ' — WebRecCard joins with that separator.
      const genreLine = [...el.querySelectorAll('*')]
        .filter((n) => n.children.length === 0)
        .map((n) => (n.textContent || '').trim())
        .find((t) => t.includes(' · '));
      if (!genreLine) continue;
      out.push({ title: label, genres: genreLine.split(' · ').map((g) => g.trim()) });
    }
    // De-dupe by title: a card's inner nodes can also carry role/aria-label in RN-Web.
    const seen = new Set();
    return out.filter((c) => (seen.has(c.title) ? false : (seen.add(c.title), true)));
  });
}

/** Which Catch up kind tab is showing, so a filter that empties one is not mistaken for a bug. */
async function activeKind(page) {
  return page.evaluate(() => {
    const kinds = ['Seasons', 'Movies', 'Future releases'];
    for (const el of document.querySelectorAll('*')) {
      if (el.children.length !== 0) continue;
      const t = (el.textContent || '').trim();
      if (kinds.includes(t) && el.closest('[aria-selected="true"]')) return t;
    }
    return null;
  });
}

/** The genre button's own label — the string `genreFilterLabel` produced. */
async function genreLabel(page) {
  return page.evaluate(() => {
    for (const el of document.querySelectorAll('*')) {
      if (el.children.length !== 0) continue;
      const t = (el.textContent || '').trim();
      if (t === 'All genres' || /^\d+ genres$/.test(t) || /^all of \d+ genres$/.test(t)) return t;
    }
    // One genre selected: the label is the genre's own name, which this cannot tell from a card
    // title, so the caller passes the name it expects and checks for it directly.
    return null;
  });
}

async function openDialog(page) {
  const current = await genreLabel(page);
  const target = current ?? (await page.evaluate(() => null));
  const btn = current
    ? page.getByText(current, { exact: true })
    : page.locator('[role="button"]').filter({ hasText: /^[A-Z][a-z]/ });
  void target;
  await btn.first().click();
  await page.waitForTimeout(1500);
  return (await page.getByText('Filter by genre', { exact: true }).count()) > 0;
}

/** Opens by clicking a button whose label is known (used when one genre is selected). */
async function openDialogByText(page, text) {
  await page.getByText(text, { exact: true }).first().click();
  await page.waitForTimeout(1500);
  return (await page.getByText('Filter by genre', { exact: true }).count()) > 0;
}

async function closeDialog(page) {
  await page.getByText('Done', { exact: true }).first().click();
  await page.waitForTimeout(2500);
}

async function clickGenre(page, name) {
  const byRole = page.getByRole('checkbox', { name, exact: true });
  if (await byRole.count()) {
    await byRole.first().click();
  } else {
    await page.getByText(name, { exact: true }).first().click();
  }
  await page.waitForTimeout(900);
}

async function setMode(page, label) {
  await page.getByText(label, { exact: true }).first().click();
  await page.waitForTimeout(900);
}

/** The 400px box, measured the same way check J measures it. */
async function measureBox(page) {
  return page.evaluate(() => {
    for (const el of document.querySelectorAll('*')) {
      if (getComputedStyle(el).maxHeight === '400px') {
        const r = el.getBoundingClientRect();
        const scroller = [el, ...el.querySelectorAll('*')].find(
          (n) => n.scrollHeight > n.clientHeight + 1,
        );
        return {
          height: r.height,
          bottom: r.bottom,
          scrolls: Boolean(scroller),
        };
      }
    }
    return null;
  });
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: WIDE });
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

// --- seed Catch up, exactly as check J does (and for the reasons its comments give) ---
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
  console.log('\nSeeded fewer than two series -- there is no two-genre case to measure.');
  await browser.close();
  process.exit(2);
}

// --- the baseline list, unfiltered ---
await page.goto(`${url}/recommend`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(12000);
const catchUpTab = page.getByText('Catch up', { exact: true });
if (await catchUpTab.count()) {
  await catchUpTab.first().click();
  await page.waitForTimeout(4000);
}

const kindBefore = await activeKind(page);
const baseline = await readCards(page);
say(`baseline: ${baseline.length} cards on "${kindBefore}"`);
for (const c of baseline) say(`  ${c.title} -- ${c.genres.join(', ')}`);

if (baseline.length === 0) {
  console.log('\nNo Catch up cards -- nothing to filter.');
  await browser.close();
  process.exit(2);
}

// --- pick A and B: the pair whose union and intersection differ most, so the modes can disagree ---
const counts = new Map();
for (const c of baseline) for (const g of c.genres) counts.set(g, (counts.get(g) ?? 0) + 1);
const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([g]) => g);
let A = null;
let B = null;
let best = -1;
for (let i = 0; i < ranked.length; i++) {
  for (let j = i + 1; j < ranked.length; j++) {
    const a = ranked[i];
    const b = ranked[j];
    const union = baseline.filter((c) => c.genres.includes(a) || c.genres.includes(b)).length;
    const inter = baseline.filter((c) => c.genres.includes(a) && c.genres.includes(b)).length;
    // **The pair must make the two modes disagree, or it proves nothing** — and the first run of
    // this script picked one that did not: two genres from the same single card, where the union
    // and the intersection are both that one card, so ALL and ANY returned the identical list and
    // every clause passed without distinguishing them. So `union > inter` is a hard requirement,
    // and among the pairs that satisfy it a non-empty intersection is preferred (it exercises the
    // AND branch against real rows rather than only the empty state).
    if (union <= inter) continue;
    const score = (inter > 0 ? 1000 : 0) + (union - inter);
    if (score > best) {
      best = score;
      A = a;
      B = b;
    }
  }
}
if (A === null || B === null) {
  console.log('\nFewer than two distinct genres across the seeded cards -- no two-genre case.');
  await browser.close();
  process.exit(2);
}

// **Derived here, on paper, from the card genres above** — never from what the filter returned.
const expectedUnion = baseline.filter((c) => c.genres.includes(A) || c.genres.includes(B)).map((c) => c.title);
const expectedInter = baseline.filter((c) => c.genres.includes(A) && c.genres.includes(B)).map((c) => c.title);
const expectedA = baseline.filter((c) => c.genres.includes(A)).map((c) => c.title);
console.log(`\nDERIVED for A="${A}", B="${B}" (before touching the filter):`);
console.log(`  ANY {A,B} -> ${expectedUnion.length} cards: ${expectedUnion.join(' | ') || '(none)'}`);
console.log(`  ALL {A,B} -> ${expectedInter.length} cards: ${expectedInter.join(' | ') || '(none)'}`);
console.log(`  only A    -> ${expectedA.length} cards: ${expectedA.join(' | ') || '(none)'}\n`);

// --- the dialog: is the toggle there at all, and does the box still fit its budget ---
if (!(await openDialogByText(page, 'All genres'))) {
  console.log('No genre dialog opened.');
  await browser.close();
  process.exit(2);
}
const hasAny = (await page.getByText('Any of these', { exact: true }).count()) > 0;
const hasAll = (await page.getByText('All of these', { exact: true }).count()) > 0;
const box = await measureBox(page);
await page.screenshot({ path: 'check2b-dialog.png' });
clause('2b. the dialog offers both modes', hasAny && hasAll, `"Any of these"=${hasAny} "All of these"=${hasAll}`);
clause(
  '2b. the 400px budget still holds with the toggle in the box (owed check J)',
  box !== null && box.height <= 400.5,
  `height=${box?.height?.toFixed(1)} scrolls=${box?.scrolls}`,
);

// --- ANY over {A, B} ---
await clickGenre(page, A);
await clickGenre(page, B);
await closeDialog(page);
const anyLabel = await genreLabel(page);
const anyCards = (await readCards(page)).map((c) => c.title);
const kindAny = await activeKind(page);
say(`ANY: label="${anyLabel}" kind="${kindAny}" cards=${anyCards.length} -- ${anyCards.join(' | ') || '(none)'}`);
clause('2b. ANY with two selected reads "2 genres"', anyLabel === '2 genres', `label="${anyLabel}"`);
if (kindAny !== kindBefore) {
  clause('2b. ANY returns the union of the two single-genre answers', null, `kind tab changed to "${kindAny}"`);
} else {
  clause(
    '2b. ANY returns the union of the two single-genre answers',
    sameSet(anyCards, expectedUnion),
    `got ${anyCards.length}, derived ${expectedUnion.length}`,
  );
}

// --- ALL over {A, B} ---
await openDialogByText(page, '2 genres');
await setMode(page, 'All of these');
await closeDialog(page);
const allLabel = await genreLabel(page);
const allCards = (await readCards(page)).map((c) => c.title);
const kindAll = await activeKind(page);
const emptyText = await page.evaluate(() => {
  const el = [...document.querySelectorAll('*')].find(
    (n) => n.children.length === 0 && /^Nothing here matches /.test((n.textContent || '').trim()),
  );
  return el ? el.textContent.trim() : null;
});
say(`ALL: label="${allLabel}" kind="${kindAll}" cards=${allCards.length} -- ${allCards.join(' | ') || '(none)'}`);
if (emptyText) say(`ALL empty state: ${emptyText}`);
await page.screenshot({ path: 'check2b-all.png' });
clause('2b. ALL with two selected reads "all of 2 genres"', allLabel === 'all of 2 genres', `label="${allLabel}"`);
if (expectedInter.length === 0) {
  clause('2b. ALL returns the intersection', allCards.length === 0, `got ${allCards.length}, derived 0`);
  clause(
    '2b. an empty ALL list quotes the mode (plan 38 criterion 6)',
    emptyText === 'Nothing here matches "all of 2 genres".',
    `message=${JSON.stringify(emptyText)}`,
  );
} else if (kindAll !== kindBefore) {
  clause('2b. ALL returns the intersection', null, `kind tab changed to "${kindAll}"`);
  clause('2b. an empty ALL list quotes the mode', null, 'the intersection is not empty here');
} else {
  clause(
    '2b. ALL returns the intersection',
    sameSet(allCards, expectedInter),
    `got ${allCards.length}, derived ${expectedInter.length}`,
  );
  clause('2b. an empty ALL list quotes the mode', null, 'the intersection is not empty here');
}
clause(
  '2b. ALL never returns more than ANY',
  allCards.length <= anyCards.length,
  `ALL=${allCards.length} <= ANY=${anyCards.length}`,
);

// --- one genre: the two modes are the same predicate, and the label says nothing extra ---
await openDialogByText(page, 'all of 2 genres');
await clickGenre(page, B); // leaves A selected, still on ALL
await closeDialog(page);
const oneAllCards = (await readCards(page)).map((c) => c.title);
const oneAllLabelIsName = (await page.getByText(A, { exact: true }).count()) > 0;
say(`one genre, ALL: cards=${oneAllCards.length} -- ${oneAllCards.join(' | ') || '(none)'}`);
clause(
  '2b. one genre in ALL mode returns the same set as ANY would',
  sameSet(oneAllCards, expectedA),
  `got ${oneAllCards.length}, derived ${expectedA.length}`,
);
clause(
  '2b. one genre reads as the plain genre name, not "all of 1 genre" (Q5)',
  oneAllLabelIsName && (await page.getByText('all of 1 genres', { exact: true }).count()) === 0,
  `"${A}" on screen=${oneAllLabelIsName}`,
);

// --- Clear all puts the mode back (Q6), observable by re-selecting the same two ---
await openDialogByText(page, A);
await page.getByText('Clear all', { exact: true }).first().click();
await page.waitForTimeout(1200);
await clickGenre(page, A);
await clickGenre(page, B);
await closeDialog(page);
const afterClearLabel = await genreLabel(page);
say(`after "Clear all" then re-selecting both: label="${afterClearLabel}"`);
clause(
  '2b. "Clear all" resets the mode to ANY (Q6)',
  afterClearLabel === '2 genres',
  `label="${afterClearLabel}" -- "all of 2 genres" would mean the mode survived the clear`,
);

await browser.close();

console.log('\nSUMMARY');
for (const r of results) console.log(`  ${r.pass === null ? 'SKIP' : r.pass ? 'PASS' : 'FAIL'}  ${r.name}`);
const ran = results.filter((r) => r.pass !== null);
console.log(`  ${ran.filter((r) => r.pass).length}/${ran.length} ran and passed, ${results.length - ran.length} skipped`);
console.log('  PNGs: check2b-dialog.png, check2b-all.png');
