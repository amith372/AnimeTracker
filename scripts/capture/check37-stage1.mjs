// Check 37, web half — stage 1: open a persistent browser profile and wait for a human sign-in.
//
// Two stages because only a person can sign in: this one launches a headed Chromium against a
// user-data-dir on disk, parks on the app, and polls localStorage until the Library has actually
// painted from a real account. Closing the context flushes that profile to disk, so stage 2
// relaunches the same dir and finds the session and the persisted query cache already there.
import { chromium } from 'playwright';

const profile = process.argv[2];
const url = process.argv[3] ?? 'http://localhost:8081';
const deadline = Date.now() + Number(process.argv[4] ?? 9) * 60 * 1000;

/** Reads the whole localStorage back as key -> length, plus a parse of the persisted query blob.
 * Scans by substring rather than by exact key: AsyncStorage's web driver is free to namespace
 * what it writes, and guessing its prefix is how this fails silently. */
async function probe(page) {
  return page.evaluate(() => {
    const keys = Object.keys(localStorage);
    const cacheKey = keys.find((k) => k.includes('animetracker-query-cache'));
    const authKey = keys.find((k) => k.includes('auth-token'));
    let queries = [];
    let bytes = 0;
    if (cacheKey) {
      const raw = localStorage.getItem(cacheKey) ?? '';
      bytes = raw.length;
      try {
        queries = (JSON.parse(raw).clientState?.queries ?? []).map((q) => ({
          key: q.queryKey,
          rows: Array.isArray(q.state?.data) ? q.state.data.length : typeof q.state?.data,
        }));
      } catch {}
    }
    return { keys, cacheKey, authKey, bytes, queries };
  });
}

const ctx = await chromium.launchPersistentContext(profile, {
  headless: false,
  viewport: null,
  args: ['--window-size=1280,900', '--window-position=40,40'],
});
const page = ctx.pages()[0] ?? (await ctx.newPage());
await page.goto(url, { waitUntil: 'domcontentloaded' });
console.log('[stage1] browser open at', url, '- sign in by hand now');

let last = null;
while (Date.now() < deadline) {
  await page.waitForTimeout(2000);
  try {
    const p = await probe(page);
    const lib = p.queries.find((q) => Array.isArray(q.key) && q.key[0] === 'library' && q.key.length === 2);
    const sig = `${p.authKey ? 'auth' : 'noauth'} ${p.bytes} ${p.queries.length}`;
    if (sig !== last) {
      console.log('[stage1]', sig, JSON.stringify(p.queries.map((q) => q.key)));
      last = sig;
    }
    if (p.authKey && lib && typeof lib.rows === 'number' && lib.rows > 0) {
      console.log('[stage1] SIGNED IN. cacheKey=', p.cacheKey, 'bytes=', p.bytes);
      console.log('[stage1] localStorage keys:', JSON.stringify(p.keys));
      console.log('[stage1] queries:', JSON.stringify(p.queries));
      console.log('[stage1] uid=', lib.key[1], 'series=', lib.rows);
      await page.waitForTimeout(3000); // let the throttled persister flush (1s throttleTime)
      await ctx.close();
      console.log('[stage1] profile flushed to', profile);
      process.exit(0);
    }
  } catch (e) {
    console.log('[stage1] probe failed:', e.message);
  }
}
console.log('[stage1] TIMED OUT waiting for sign-in');
await ctx.close();
process.exit(1);
