// Owed check H, the half that needs no TalkBack: **the grid card says the same thing the list row
// says** — title, status, progress, in that order, once. (plan 35 step 3 /
// prd/19-the-track-nobody-hears.md.)
//
// Why this half is scriptable and the other is not. TalkBack cannot be installed on
// `Samsung_Galaxy_S21` at all — `PlayStore.enabled=false` and the image is `google_apis`, not
// `google_apis_playstore` — so "hearing it" has no route here short of sideloading an APK. But the
// thing TalkBack reads is the accessibility tree, and on web that is `aria-label`, which Playwright
// reads exactly. The grid register is **wide web only** (a phone draws the list), which is why this
// clause was left over from the 2026-11-12 native sitting rather than settled with it.
//
// The expected strings are derived from the **inputs** — the entry rows counted in the add dialog's
// own picker, and which single row was ticked — and never read off what the app rendered. That is
// the repo rule, and it is the whole point here: a test that reads the label back and asserts it
// equals itself would pass against any wording at all.
//
// Usage: node scripts/capture/check-grid-announcement.mjs [--url http://localhost:8081]

import { chromium } from 'playwright';

const url = process.argv.includes('--url')
  ? process.argv[process.argv.indexOf('--url') + 1]
  : 'http://localhost:8081';

const WIDE = { width: 1440, height: 900 }; // >= WEB_WIDE_BREAKPOINT (900) -> grid register
const NARROW = { width: 880, height: 900 }; // <  WEB_WIDE_BREAKPOINT      -> list register

const results = [];
function clause(name, pass, detail) {
  results.push({ name, pass });
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ` -- ${detail}` : ''}`);
}
const say = (m) => console.log(`  ${m}`);

/** Every button-ish node's aria-label, which is what a screen reader would be handed. */
const labels = (page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[aria-label]')].map((el) => el.getAttribute('aria-label')),
  );

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: WIDE });
const page = await ctx.newPage();

// --- a guest, which is a real auth.uid() on the identical code path (check 37's finding) ---
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(3500);
for (const text of ['I understand — continue', 'Continue without an account']) {
  const b = page.getByText(text, { exact: true });
  if (await b.count()) {
    await b.first().click();
    await page.waitForTimeout(text.startsWith('Continue') ? 9000 : 3000);
  }
}
say(`library reached: ${(await page.evaluate(() => document.body.innerText)).slice(0, 60).replace(/\n/g, ' | ')}`);

// --- Discover: add one multi-entry series as "Currently watching", one entry ticked ---
// needsEntryPicker (src/domain/addChoice.ts:103) shows the picker for any non-PLAN choice on a
// series with more than one entry, so this one dialog produces exactly the state the clause wants:
// a manual CURRENTLY_WATCHING that is part-way through. A single-entry series cannot be part-way
// (isPartWayThrough needs resolved > 0 AND resolved < total), so those are skipped.
await page.goto(`${url}/discover`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(12000);

let seeded = null;
const tiles = page.locator('[aria-label]');
const count = await tiles.count();
for (let i = 0; i < count && !seeded; i++) {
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
    await page.waitForTimeout(1000);
    continue;
  }

  const title = label.split(',')[0].trim();
  // `getByRole('radio')`, not `getByText`: the add dialog's five status choices are RN-Web radios,
  // and the role wrapper swallows a pointer event aimed at the label text -- the same trap check 33
  // hit. A first run clicked the text, never reached step 2, and so recorded every multi-season
  // series as single-entry (it reported Black Clover, which Discover itself labels "2 seasons").
  await page.getByRole('radio', { name: 'Currently watching' }).first().click();
  await page.waitForTimeout(1500);

  // Step 1's primary button is **"Next"** whenever a second step is needed and "Add" only when it
  // is not (AddSeriesDialog.tsx:293, off `needsSecondStep`). A run that clicks "Add" here never
  // advances, finds no picker, and concludes the series has one entry -- which is what happened
  // before this line existed.
  const next = page.getByText('Next', { exact: true });
  if (await next.count()) {
    await next.first().click();
    await page.waitForTimeout(3000);
  }

  // Step 2 only exists for a multi-entry series -- which is exactly the filter we want.
  const picker = page.getByText(/How far into/);
  if ((await picker.count()) === 0) {
    say(`skipped (no step 2, so one entry only -- cannot be part-way): ${title}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1500);
    continue;
  }

  // The picker's own rows, which are the INPUTS the expected string is derived from.
  // Case-SENSITIVE "Season 1" / "Movie 1", and no " · ": the Discover tiles behind the modal are
  // still in the DOM and read "Black Clover, 2 seasons · Fall 2017", which a case-insensitive
  // /season/ would have counted as an entry row -- inflating the total the expected string is
  // derived from, and quietly turning this check into a comparison against a wrong prediction.
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll('[aria-label]')]
      .map((el) => el.getAttribute('aria-label'))
      .filter((l) => l && /(Season|Movie|Episode) \d/.test(l) && !l.includes(' · ') && !/Tick every/i.test(l)),
  );
  const movies = rows.filter((l) => /Movie/i.test(l)).length;
  const seasons = rows.length - movies;
  if (rows.length < 2) {
    say(`skipped (picker showed ${rows.length} row(s)): ${title}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1500);
    continue;
  }

  // Tick exactly one row -- the first -- and record which half it belongs to.
  const firstIsMovie = /Movie/i.test(rows[0]);
  await page.getByLabel(rows[0], { exact: true }).first().click();
  await page.waitForTimeout(1500);

  const addBtn = page.getByText('Add', { exact: true });
  if (!(await addBtn.count())) {
    say('no Add button in an open dialog');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1500);
    continue;
  }
  await addBtn.first().click();
  await page.waitForTimeout(5000);

  seeded = { title, seasons, movies, firstIsMovie, rows };
  say(`seeded: "${title}" -- ${seasons} season row(s), ${movies} movie row(s), ticked ${firstIsMovie ? 'a movie' : 'a season'}`);
}

if (!seeded) {
  console.log('\nCould not seed a multi-entry series -- nothing to measure. Not a result either way.');
  await browser.close();
  process.exit(2);
}

// --- the expected string, composed here from the counts above and nothing else ---
// spokenProgressPhrase (src/domain/statusLabel.ts:114): "N of M seasons", "N of M movies", joined
// with ", ", each half dropped when its total is 0. statusKindLabel: 'Currently watching'.
// meterAnnouncement returns that phrase for a part-way, non-WATCHED_PARTIAL status.
const watchedSeasons = seeded.firstIsMovie ? 0 : 1;
const watchedMovies = seeded.firstIsMovie ? 1 : 0;
const parts = [];
if (seeded.seasons > 0) parts.push(`${watchedSeasons} of ${seeded.seasons} seasons`);
if (seeded.movies > 0) parts.push(`${watchedMovies} of ${seeded.movies} movies`);
const expected = [seeded.title, 'Currently watching', parts.join(', ')].filter(Boolean).join(', ');
console.log(`\nDERIVED ON PAPER, before reading anything back:\n  "${expected}"\n`);

/** The one label on screen that begins with this series' title. */
async function cardLabel(page) {
  const all = await labels(page);
  return all.find((l) => l && l.startsWith(seeded.title) && /Currently watching/.test(l)) ?? null;
}

// --- wide: the grid register, the clause's actual subject ---
await page.setViewportSize(WIDE);
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(9000);
const gridLabel = await cardLabel(page);
await page.screenshot({ path: 'checkH-grid.png' });
clause(
  'H-grid. the grid card reads title, status, progress -- in that order, once',
  gridLabel === expected,
  `expected="${expected}" actual="${gridLabel}"`,
);

// Nothing inside the card may announce the counts a second time: ProgressMeter carries
// accessibilityElementsHidden + importantForAccessibility="no-hide-descendants", which on web is
// aria-hidden, and the card's own label replaces the subtree. A leak would read "1 of 2 seasons"
// and then "1/2 seasons" after it.
const visibleSlashLeak = gridLabel ? gridLabel.includes('/') : null;
clause(
  'H-grid. the eye wording never reaches the ear (no "N/M" in the label)',
  visibleSlashLeak === false,
  `slashInLabel=${visibleSlashLeak}`,
);

// --- narrow: the list register, for "the same row ... reads the same" ---
await page.setViewportSize(NARROW);
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(9000);
const listLabel = await cardLabel(page);
await page.screenshot({ path: 'checkH-list.png' });
clause(
  'H-grid. the grid card and the list row say the identical thing',
  listLabel !== null && listLabel === gridLabel,
  `list="${listLabel}"`,
);

await browser.close();

console.log('\nSUMMARY');
for (const r of results) console.log(`  ${r.pass ? 'PASS' : 'FAIL'}  ${r.name}`);
console.log(`  ${results.filter((r) => r.pass).length}/${results.length} passed`);
console.log('  STILL OWED on check H: hearing it with TalkBack on, which needs a device that has');
console.log('  TalkBack. Samsung_Galaxy_S21 cannot install it (PlayStore.enabled=false, google_apis).');
