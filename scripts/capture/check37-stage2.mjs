// Check 37, web half — stage 2: drive and MEASURE the two halves against a signed-in profile.
//
// Phase one ("the cache paints"): reload with the two heavy library reads delayed 6s and every
// other Supabase call delayed 0.5s, then ask one arithmetic question — did the Library's text
// appear BEFORE `series`/`series_entries` responded? Delaying only the data layer rather than
// blanket-throttling is deliberate: a dev bundle over a 50KB/s pipe would dominate the clock and
// measure Metro, not the cache. Everything is read off the page's own performance timeline, so
// paint marks and network timings share one clock.
//
// Phase two ("no leak"): sample document.innerText every 40ms through sign-out -> guest, and
// report any sample containing a title from the first account's library or its share slug. A
// human watching for a flash can blink; this cannot.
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
const phase = args.phase ?? 'one';
const [vw, vh] = String(args.size ?? '1280x900').split('x').map(Number);
const url = args.url ?? 'http://localhost:8081';
const tag = `${phase}-${vw}`;
mkdirSync(outDir, { recursive: true });

const HEAVY = /\/rest\/v1\/(series|series_entries)\?/;
const SUPA = /supabase\.co\//;
const HEAVY_DELAY = 6000;
const OTHER_DELAY = 500;

const log = [];
const say = (...m) => {
  console.log(`[${tag}]`, ...m);
  log.push(m.join(' '));
};

/** Pulls the first account's series titles and the cache's size straight out of localStorage, so
 * the leak scan in phase two compares against real rows rather than a guess at what was on screen. */
async function readCache(page) {
  return page.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => x.includes('animetracker-query-cache'));
    if (!k) return { present: false, bytes: 0, keys: [], titles: [] };
    const raw = localStorage.getItem(k) ?? '';
    let parsed = {};
    try {
      parsed = JSON.parse(raw);
    } catch {}
    const qs = parsed.clientState?.queries ?? [];
    const lib = qs.find((q) => Array.isArray(q.queryKey) && q.queryKey[0] === 'library' && q.queryKey.length === 2);
    return {
      present: true,
      bytes: raw.length,
      buster: parsed.buster,
      ageMs: parsed.timestamp ? Date.now() - parsed.timestamp : null,
      keys: qs.map((q) => q.queryKey),
      titles: (lib?.state?.data ?? []).map((s) => s.title).filter(Boolean),
    };
  });
}

const ctx = await chromium.launchPersistentContext(profile, {
  headless: true,
  viewport: { width: vw, height: vh },
});
const page = ctx.pages()[0] ?? (await ctx.newPage());

try {
  // Warm load, unthrottled: this is what proves there is a signed-in library to measure at all.
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  const cache = await readCache(page);
  if (!cache.titles.length) {
    say('NO LIBRARY IN CACHE — is this profile signed in?', JSON.stringify(cache.keys));
    await page.screenshot({ path: `${outDir}/${tag}-nolibrary.png` });
    throw new Error('no library');
  }
  say(`warm: ${cache.titles.length} series on disk, ${cache.bytes} bytes, buster=${cache.buster}, age=${Math.round((cache.ageMs ?? 0) / 1000)}s`);
  say('cached query keys:', JSON.stringify(cache.keys));

  const probes = cache.titles.slice(0, 40);
  await page.addInitScript((titles) => {
    window.__needles = titles;
    window.__t = [];
    setInterval(() => {
      const txt = document.body ? document.body.innerText : '';
      const hits = window.__needles.filter((x) => txt.includes(x));
      window.__t.push({ t: Math.round(performance.now()), len: txt.length, hits: hits.length, first: hits[0] ?? null });
    }, 40);
  }, probes);

  if (phase === 'one') {
    await page.route(SUPA, async (route) => {
      const d = HEAVY.test(route.request().url()) ? HEAVY_DELAY : OTHER_DELAY;
      await new Promise((r) => setTimeout(r, d));
      await route.continue();
    });
    say(`routes armed: library reads +${HEAVY_DELAY}ms, other Supabase +${OTHER_DELAY}ms`);

    await page.reload({ waitUntil: 'commit' });
    const firstText = page.getByText(probes[0], { exact: false }).first();
    let painted = null;
    try {
      await firstText.waitFor({ timeout: 25000 });
      painted = Math.round(await page.evaluate(() => performance.now()));
      await page.screenshot({ path: `${outDir}/${tag}-firstcontent.png` });
    } catch {
      say('TITLE NEVER APPEARED within 25s');
    }
    // Past PERIODIC_MS (60s). With `staleTime: Infinity` a restored query is never stale, so
    // nothing refetches it on mount — realtime.ts's periodic invalidation is the backstop that
    // makes this a revalidating read cache rather than a stale one, and 9s of watching would have
    // reported "paints and never refreshes" as a fact when it is only an artefact of the window.
    await page.waitForTimeout(Number(args.settle ?? 75000));
    await page.screenshot({ path: `${outDir}/${tag}-settled.png` });

    const timeline = await page.evaluate(() => window.__t ?? []);
    const res = await page.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .filter((e) => e.name.includes('/rest/v1/') || e.name.includes('/functions/v1/') || e.name.includes('/auth/v1/'))
        .map((e) => ({
          name: e.name.replace(/^https?:\/\/[^/]+/, '').split('&')[0].slice(0, 70),
          start: Math.round(e.startTime),
          end: Math.round(e.responseEnd),
        }))
    );
    const firstHit = timeline.find((s) => s.hits > 0);
    const heavy = res.filter((r) => /\/rest\/v1\/series/.test(r.name));
    const heavyEnd = heavy.length ? Math.max(...heavy.map((r) => r.end)) : null;
    const mal = res.find((r) => r.name.includes('mal_link_status'));
    say('--- RESULT phase one ---');
    say('first sample with a real series title:', firstHit ? `${firstHit.t}ms ("${firstHit.first}")` : 'NONE');
    say('locator-confirmed paint at:', painted !== null ? `${painted}ms` : 'n/a');
    say('library reads finished at:', heavyEnd !== null ? `${heavyEnd}ms` : 'none seen');
    say('mal_link_status:', mal ? `${mal.start}->${mal.end}ms` : 'none seen');
    say(
      'VERDICT:',
      firstHit && heavyEnd !== null && firstHit.t < heavyEnd
        ? `PAINTED ${heavyEnd - firstHit.t}ms BEFORE the library responded`
        : 'did NOT beat the library read'
    );
    const empty = timeline.filter((s) => s.len < 40).length;
    say(`samples with a near-empty body (spinner): ${empty} of ${timeline.length} (~${empty * 40}ms)`);
    writeFileSync(`${outDir}/${tag}-timeline.json`, JSON.stringify({ timeline, res, firstHit, heavyEnd, painted }, null, 2));
    say('requests seen:', JSON.stringify(res));
  } else {
    // --- phase two: the account switch ---
    await page.waitForTimeout(1500);
    // Learn this account's share slug first, so the scan can look for it too.
    await page.getByLabel('More options').first().click();
    await page.getByText('Share your list', { exact: true }).click();
    await page.waitForTimeout(3500);
    const dialogText = await page.evaluate(() => document.body.innerText);
    const m = dialogText.match(/\/s\/([A-Za-z0-9_-]{4,})/);
    const slug = m ? m[1] : null;
    say('share link on account one:', slug ? `/s/${slug}` : 'none created');
    await page.screenshot({ path: `${outDir}/${tag}-share-owner.png` });
    // Dismiss via the dialog's own action, not Escape: Paper's Dialog on web keeps its backdrop
    // ("Close modal") mounted when Escape is ignored, and that backdrop then intercepts every
    // later click — which is what made the first run of this phase time out on the ⋯ menu.
    const doneBtn = page.getByText('Done', { exact: true });
    if (await doneBtn.count()) await doneBtn.first().click();
    else await page.locator('[data-testid="modal-backdrop"]').first().click();
    await page.waitForTimeout(1500);
    const backdrops = await page.locator('[data-testid="modal-backdrop"]').count();
    say(`share dialog closed, backdrops remaining: ${backdrops}`);

    // Set the needles here rather than leaning on addInitScript: that only runs on a navigation,
    // and this phase deliberately never reloads — the whole point is to watch an SPA transition.
    await page.evaluate(({ titles, extra }) => {
      window.__needles = extra ? [...titles, extra] : [...titles];
      window.__scan = [];
      window.__iv = setInterval(() => {
        const txt = document.body ? document.body.innerText : '';
        const hits = window.__needles.filter((x) => txt.includes(x));
        window.__scan.push({
          t: Math.round(performance.now()),
          len: txt.length,
          hits: hits.length,
          first: hits[0] ?? null,
          path: location.pathname,
        });
      }, 40);
    }, { titles: probes, extra: slug });

    let shotN = 0;
    const shooter = setInterval(() => {
      const i = shotN++;
      page.screenshot({ path: `${outDir}/${tag}-frame-${String(i).padStart(3, '0')}.png` }).catch(() => {});
    }, 300);

    say('signing out...');
    await page.getByLabel('More options').first().click();
    await page.waitForTimeout(1200);
    // The ⋯ menu names this screen differently per session kind — "Account" for a real account,
    // "Create account" for a guest (app/(tabs)/index.tsx), since a guest's account screen is the
    // conversion surface.
    const accountItem = page.getByText('Account', { exact: true });
    const createItem = page.getByText('Create account', { exact: true });
    if (await accountItem.count()) await accountItem.first().click();
    else await createItem.first().click();
    await page.waitForTimeout(3000);
    const logOut = page.getByText('Log out', { exact: true });
    if (await logOut.count()) {
      await logOut.first().click();
      say('exit path: Log out (real account)');
    } else {
      // A guest has exactly one exit and it deletes the list (account.tsx's header explains why).
      // It ends at the same supabase.auth.signOut() as Log out, so resubscribeRealtime(null) —
      // removeQueries + clearPersistedQueries — runs identically; that is what this phase tests.
      await page.getByText('Leave guest mode and delete this list', { exact: true }).first().click();
      await page.waitForTimeout(1800);
      await page.getByText('Delete this list', { exact: true }).first().click();
      say('exit path: guest exit (delete + sign out)');
    }
    await page.waitForTimeout(5000);
    await page.screenshot({ path: `${outDir}/${tag}-after-logout.png` });

    const afterOut = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 200));
    say('screen after log out:', JSON.stringify(afterOut));
    const understand = page.getByText('I understand — continue', { exact: true });
    if (await understand.count()) {
      await understand.first().click();
      await page.waitForTimeout(2500);
    }
    const guestBtn = page.getByText('Continue without an account', { exact: true });
    if (await guestBtn.count()) {
      await guestBtn.first().click();
    } else {
      say('NO GUEST BUTTON FOUND');
    }
    await page.waitForTimeout(9000);
    clearInterval(shooter);
    await page.screenshot({ path: `${outDir}/${tag}-guest-library.png` });

    const scan = await page.evaluate(() => window.__scan ?? []);
    const dirty = scan.filter((s) => s.hits > 0);
    const switchAt = scan.findIndex((s) => s.path.includes('onboarding'));
    say('--- RESULT phase two ---');
    say(`samples taken: ${scan.length} (~${scan.length * 40}ms of the flow), frames: ${shotN}`);
    say(`samples containing a first-account title or the slug: ${dirty.length}`);
    if (dirty.length) say('last dirty sample:', JSON.stringify(dirty[dirty.length - 1]));
    const sinceSwitch = switchAt >= 0 ? scan.slice(switchAt).filter((s) => s.hits > 0) : [];
    say(`dirty samples after the first onboarding screen appeared: ${sinceSwitch.length}`);
    const guestText = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 220));
    say('guest library reads:', JSON.stringify(guestText));

    const after = await readCache(page);
    say(`persisted cache after the switch: ${after.bytes} bytes, keys=${JSON.stringify(after.keys)}`);

    // --- now sign IN as the second account ---
    // Signing out leaves the Account screen on its signed-out branch, which has no guest button —
    // that is on /onboarding/login, so go back through the root gate rather than hunting for it.
    // The sampler reinstalls itself on navigation (addInitScript), so the watch continues across
    // the reload; the slug is appended here because the first init script only carried titles.
    if (slug) await page.addInitScript((s) => { window.__needles = [...(window.__needles ?? []), s]; }, slug);
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(4000);
    const accept2 = page.getByText('I understand — continue', { exact: true });
    if (await accept2.count()) {
      await accept2.first().click();
      await page.waitForTimeout(2500);
    }
    const guest2 = page.getByText('Continue without an account', { exact: true });
    if (await guest2.count()) {
      await guest2.first().click();
      say('signing in as guest #2');
    } else {
      say('STILL no guest button at the login gate');
    }
    await page.waitForTimeout(12000);
    await page.screenshot({ path: `${outDir}/${tag}-second-account.png` });
    const scan2 = await page.evaluate(() => window.__t ?? []);
    const dirty2 = scan2.filter((s) => s.hits > 0);
    say(`second sign-in watched: ${scan2.length} samples, dirty: ${dirty2.length}`);
    if (dirty2.length) say('LEAK on the way in:', JSON.stringify(dirty2[0]));
    const second = await readCache(page);
    say(`second account's cache: ${second.bytes} bytes, keys=${JSON.stringify(second.keys)}, series=${second.titles.length}`);
    const secondText = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 200));
    say('second account library reads:', JSON.stringify(secondText));
    writeFileSync(`${outDir}/${tag}-scan2.json`, JSON.stringify({ scan2, dirty2, second }, null, 2));

    // The guest's share dialog must FETCH, not show something already there.
    const reqs = [];
    page.on('request', (r) => {
      if (r.url().includes('shared_libraries')) reqs.push(r.url().slice(0, 60));
    });
    await page.getByLabel('More options').first().click();
    await page.getByText('Share your list', { exact: true }).click();
    await page.waitForTimeout(3500);
    await page.screenshot({ path: `${outDir}/${tag}-share-guest.png` });
    const guestDialog = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 260));
    say('guest share dialog:', JSON.stringify(guestDialog));
    say(`shared_libraries requests after opening it: ${reqs.length}`);
    writeFileSync(`${outDir}/${tag}-scan.json`, JSON.stringify({ scan, dirty, slug, after }, null, 2));
  }
} catch (e) {
  say('ERROR:', e.message);
} finally {
  writeFileSync(`${outDir}/${tag}-log.txt`, log.join('\n'));
  await ctx.close();
}
