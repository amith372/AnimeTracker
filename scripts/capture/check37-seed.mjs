// Check 37, web half — seeds a driveable account so the check can run with nobody at the keyboard.
//
// Why a guest: the two halves of check 37 are about the *mechanism* — which queries reach disk,
// whether the first paint waits on the network, and whether one account can see another's rows —
// and none of that reads the account's kind. A guest is a real `auth.uid()` with full read/write
// (SPECS.md §1's Guest bullet), reachable in two clicks with no password, which is the only way a
// script can hold a populated library of its own. What it cannot stand in for is the owner's real
// MAL-linked library; that stays a human look.
//
// Discover-add is ungated by design (Phase 8: it never needed a MAL account), so this builds the
// library the same way a person would — through the app's own write path, not by inserting rows.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'fs';

const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  if (!argv[i].startsWith('--')) continue;
  const key = argv[i].slice(2);
  const next = argv[i + 1];
  args[key] = next && !next.startsWith('--') ? (i++, next) : true;
}
const profile = args.profile;
const outDir = args.out;
const url = args.url ?? 'http://localhost:8081';
const want = Number(args.count ?? 6);
mkdirSync(outDir, { recursive: true });

const log = [];
const say = (...m) => {
  console.log('[seed]', ...m);
  log.push(m.join(' '));
};

const ctx = await chromium.launchPersistentContext(profile, {
  headless: true,
  viewport: { width: 1280, height: 900 },
});
const page = ctx.pages()[0] ?? (await ctx.newPage());
page.on('console', (m) => {
  if (m.type() === 'error') say('page error:', m.text().slice(0, 120));
});

/** Clicks through whichever gates stand between a cold profile and a guest Library. The privacy
 * notice is first by construction (plan 34 step 3) and may or may not have been accepted already
 * on this profile, so both are probed rather than assumed. */
async function toGuestLibrary() {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  const accept = page.getByText('I understand — continue', { exact: true });
  if (await accept.count()) {
    say('privacy notice shown -> accepting');
    await accept.first().click();
    await page.waitForTimeout(3000);
  }
  const guest = page.getByText('Continue without an account', { exact: true });
  if (await guest.count()) {
    say('login screen -> continuing as guest');
    await guest.first().click();
    await page.waitForTimeout(6000);
  }
  const txt = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 160));
  say('landed on:', JSON.stringify(txt));
}

await toGuestLibrary();

try {
  // --- Discover, and add `want` shows through the real dialog ---
  // By URL, not by clicking the nav: the tab label is also plain text in the sidebar, and a click
  // that lands on the text node instead of the Pressable leaves you on the Library with the add
  // loop then clicking the Library's own filter chips, which carry role=button too.
  await page.goto(`${url}/discover`, { waitUntil: 'domcontentloaded' });
  // Wait for a real poster rather than a fixed delay: the three sections each resolve a MAL
  // browse plus per-anime details through the Edge Functions, which on a cold api_cache is the
  // "Fetching details (12/25)" stage and takes far longer than any sensible sleep.
  try {
    await page.locator('[role="button"][aria-label*=", "]').first().waitFor({ timeout: 120000 });
    say('Discover rows populated');
  } catch {
    say('Discover never populated within 120s');
  }
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${outDir}/seed-discover.png` });

  const added = [];
  for (let i = 0; i < want; i++) {
    // Re-query every iteration: an added show leaves the row at once (the tracked filter runs
    // outside the query cache — check 36), so the grid shifts under us between adds.
    const tiles = page.locator('[role="button"][aria-label]');
    const n = await tiles.count();
    let clicked = null;
    for (let t = 0; t < n; t++) {
      const label = (await tiles.nth(t).getAttribute('aria-label')) ?? '';
      // A poster tile's label is "<title>, <subtitle>" (PosterTile.tsx); everything else on this
      // screen — search, clear, the per-section "View all" — fails one of these two tests.
      if (!label.includes(', ') || /^(View all|search|clear|More options)/i.test(label)) continue;
      if (added.includes(label)) continue;
      try {
        await tiles.nth(t).click({ timeout: 4000 });
        clicked = label;
        break;
      } catch {}
    }
    if (!clicked) {
      say(`no addable tile found on pass ${i + 1}`);
      break;
    }
    // The dialog's own marker, so a missed click is distinguishable from a missing button.
    try {
      await page.getByText('Add as', { exact: true }).waitFor({ timeout: 8000 });
    } catch {
      say(`dialog never opened for ${clicked.slice(0, 40)}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(1200);
      continue;
    }
    const addBtn = page.getByText('Add', { exact: true });
    if (await addBtn.count()) {
      await addBtn.first().click();
      await page.waitForTimeout(3500);
      added.push(clicked);
      say(`added (${added.length}/${want}): ${clicked.split(',')[0]}`);
    } else {
      say('no Add button in an open dialog');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(1500);
    }
  }

  // --- back to the Library, and let it settle so the persister writes ---
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(10000);
  await page.screenshot({ path: `${outDir}/seed-library.png` });
  const libText = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 300));
  say('library reads:', JSON.stringify(libText));

  // --- a share link, so phase two has a slug to scan for ---
  await page.getByLabel('More options').first().click();
  await page.waitForTimeout(1200);
  await page.getByText('Share your list', { exact: true }).click();
  await page.waitForTimeout(3500);
  const create = page.getByText('Share my list', { exact: true });
  if (await create.count()) {
    await create.first().click();
    await page.waitForTimeout(5000);
  }
  await page.screenshot({ path: `${outDir}/seed-share.png` });
  const shareText = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 300));
  say('share dialog:', JSON.stringify(shareText));
  const done = page.getByText('Done', { exact: true });
  if (await done.count()) await done.first().click();
  await page.waitForTimeout(3000);

  // --- what actually reached disk ---
  const cache = await page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => x.includes('animetracker-query-cache'));
    const raw = k ? localStorage.getItem(k) ?? '' : '';
    let parsed = {};
    try {
      parsed = JSON.parse(raw);
    } catch {}
    const qs = parsed.clientState?.queries ?? [];
    const lib = qs.find((q) => Array.isArray(q.queryKey) && q.queryKey[0] === 'library' && q.queryKey.length === 2);
    return {
      bytes: raw.length,
      buster: parsed.buster,
      keys: qs.map((q) => q.queryKey),
      titles: (lib?.state?.data ?? []).map((s) => s.title),
      lsKeys: Object.keys(localStorage),
    };
  });
  say(`persisted: ${cache.bytes} bytes, buster=${cache.buster}`);
  say('persisted keys:', JSON.stringify(cache.keys));
  say(`library on disk: ${cache.titles.length} series`, JSON.stringify(cache.titles.slice(0, 10)));
  writeFileSync(`${outDir}/seed.json`, JSON.stringify({ added, cache }, null, 2));
} catch (e) {
  say('ERROR:', e.message);
  await page.screenshot({ path: `${outDir}/seed-error.png` }).catch(() => {});
} finally {
  writeFileSync(`${outDir}/seed-log.txt`, log.join('\n'));
  await page.waitForTimeout(2000); // persister throttleTime is 1s
  await ctx.close();
}
