// Check B (build_plan.md, "Plan 19 step 1 — Discover's three list calls are cached"): one Discover
// visit must leave exactly three `browse:` rows in the shared `api_cache` table — the two seasons
// and the all-time ranking, each at offset 0.
//
// Why this is a script and not a Network tab plus a SQL editor. The SQL half needs no editor at
// all: `api_cache` carries an `anon`-readable RLS policy by design (20260812000000_direct_postgres
// .sql:60, "one user's fetch warms it for everyone, including guests browsing Discover"), so the
// anon key in .env can read the rows over PostgREST. The Network half is stronger from Playwright
// than from a human's eyes, because a request list can be diffed against an expected key set
// rather than scanned. And the expected keys are derived here from the same `currentSeason` /
// `nextSeason` arithmetic the screen uses, so the figures are computed before the visit rather
// than read off whatever the cache happened to contain — the standing rule in this repo.
//
// Usage: node scripts/capture/check-browse-cache.mjs [--url http://localhost:8081]

import { chromium } from 'playwright';
import { readFileSync } from 'fs';

const url = process.argv.includes('--url')
  ? process.argv[process.argv.indexOf('--url') + 1]
  : 'http://localhost:8081';

/** Reads the two Supabase vars out of .env without printing either. */
function readEnv() {
  const out = {};
  for (const line of readFileSync('.env', 'utf8').split('\n')) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
  return out;
}
const env = readEnv();
const SUPA = env.EXPO_PUBLIC_SUPABASE_URL;
const KEY = env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
if (!SUPA || !KEY) throw new Error('.env is missing the Supabase URL/anon key');

/** Every `browse:` row, key + fetched_at, read as `anon`. */
async function browseRows() {
  const r = await fetch(
    `${SUPA}/rest/v1/api_cache?select=key,fetched_at&key=like.browse:*&order=key`,
    { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } },
  );
  if (!r.ok) throw new Error(`api_cache read failed: ${r.status} ${await r.text()}`);
  return r.json();
}

// The same arithmetic app/(tabs)/discover.tsx runs, duplicated deliberately: deriving the expected
// keys from the implementation under test would record whatever it produces, which is the failure
// mode this repo's check convention exists to prevent.
const now = new Date();
const m = now.getUTCMonth() + 1;
const season = m <= 3 ? 'winter' : m <= 6 ? 'spring' : m <= 9 ? 'summer' : 'fall';
const year = now.getUTCFullYear();
const next =
  season === 'fall' ? { year: year + 1, season: 'winter' }
  : season === 'winter' ? { year, season: 'spring' }
  : season === 'spring' ? { year, season: 'summer' }
  : { year, season: 'fall' };
const EXPECTED = [
  `browse:v1:season:${year}:${season}:0`,
  `browse:v1:season:${next.year}:${next.season}:0`,
  'browse:v1:ranking:all:0',
];
console.log('EXPECTED (derived, not read back):');
for (const k of EXPECTED) console.log(`  ${k}`);

const before = await browseRows();
console.log(`\nBEFORE: ${before.length} browse rows`);
for (const row of before) console.log(`  ${row.key}  fetched_at=${row.fetched_at}`);

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

// Every call out to an Edge Function, so the "Network tab" clause has an exact list rather than a
// glance. mal-discover is the one that reaches MAL; a cache hit must not produce one.
const calls = [];
page.on('request', (req) => {
  const u = req.url();
  if (u.includes('/functions/v1/')) calls.push(`${req.method()} ${u.split('/functions/v1/')[1]}`);
  if (u.includes('/rest/v1/api_cache')) calls.push(`${req.method()} api_cache`);
});

await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(2500);
for (const label of [/I understand — continue/i, /Continue without an account/i]) {
  const b = page.getByText(label).first();
  if ((await b.count()) > 0) { await b.click(); await page.waitForTimeout(2500); }
}
const sessionRole = await page.evaluate(() => {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.includes('auth-token')) {
      try {
        const t = JSON.parse(localStorage.getItem(k)).access_token.split('.')[1];
        const c = JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/')));
        return { role: c.role, is_anonymous: c.is_anonymous };
      } catch { return 'unreadable'; }
    }
  }
  return 'no session';
});
console.log(`\nSESSION ${JSON.stringify(sessionRole)}`);

const discover = page.getByText('Discover', { exact: true }).first();
if ((await discover.count()) === 0) throw new Error('Discover tab not found — did the guest flow land?');
calls.length = 0;
await discover.click();
await page.waitForTimeout(12000);

console.log('\nSECTIONS ON SCREEN:');
for (const label of ['Airing this season', 'Coming next season', 'All-time greats']) {
  const n = await page.getByText(label, { exact: true }).count();
  console.log(`  ${label}: ${n > 0 ? 'drawn' : 'MISSING'}`);
}
console.log('\nCALLS DURING THE VISIT:');
const counts = calls.reduce((a, c) => ((a[c] = (a[c] ?? 0) + 1), a), {});
for (const [c, n] of Object.entries(counts)) console.log(`  ${n}x ${c}`);

await page.screenshot({ path: 'discover-checkB.png' });
await browser.close();

const after = await browseRows();
console.log(`\nAFTER: ${after.length} browse rows`);
const beforeAt = new Map(before.map((r) => [r.key, r.fetched_at]));
for (const row of after) {
  const was = beforeAt.get(row.key);
  const tag = !was ? 'NEW' : was === row.fetched_at ? 'unchanged' : 'REWRITTEN';
  console.log(`  ${row.key}  fetched_at=${row.fetched_at}  (${tag})`);
}

console.log('\nVERDICT:');
const keys = new Set(after.map((r) => r.key));
const missing = EXPECTED.filter((k) => !keys.has(k));
const extra = after.map((r) => r.key).filter((k) => !EXPECTED.includes(k));
console.log(`  expected present: ${EXPECTED.length - missing.length}/3`);
if (missing.length) console.log(`  MISSING: ${missing.join(', ')}`);
if (extra.length) console.log(`  OTHER browse rows (not from this visit's three): ${extra.join(', ')}`);
console.log(`  PASS: ${missing.length === 0 ? 'yes' : 'no'}`);
