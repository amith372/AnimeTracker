// Owed check F — the privacy notice comes before any account exists, is reported back afterwards,
// and never re-asks or moves its date. Five of F's six clauses are browser-only; the sixth is a
// fresh emulator install and is not attempted here.
//
// Driven rather than looked at, for the reason checks 33 and 37 were: a fresh Playwright profile IS
// a private window, and the clause that matters most ("the stored date must not move") is a
// comparison of two timestamps, which a script makes exactly and a person cannot. The date is read
// from `user_library_meta` with the session's own access token, because the screen deliberately
// shows no date — it says only "You accepted this notice on this account."
//
// The account used is a guest, as in check 37: a real `auth.uid()` on the identical code path, so
// nothing waits on a password. **The one thing a guest cannot do is sign out and back in** — an
// anonymous account is destroyed on sign-out, so a second sign-in is a different user with a
// different date, and the comparison would be meaningless rather than wrong. What this script does
// instead is reload the app cold on the same session, which re-runs `consentDestination` with
// exactly the inputs the clause is about (session + device record + account stamp -> `app`, never
// `flush`). That is the substance of the clause; the literal sign-out round trip stays owed.
//
// Usage: node scripts/capture/check-privacy-gate.mjs [--url http://localhost:8081]

import { chromium } from 'playwright';
import { readFileSync } from 'fs';

const url = process.argv.includes('--url')
  ? process.argv[process.argv.indexOf('--url') + 1]
  : 'http://localhost:8081';

const env = {};
for (const line of readFileSync('.env', 'utf8').split('\n')) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
}
const SUPA = env.EXPO_PUBLIC_SUPABASE_URL;
const ANON = env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const results = [];
/** One clause's verdict, printed as it is decided so a crash still leaves a partial record. */
function clause(name, pass, detail) {
  results.push({ name, pass });
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ` -- ${detail}` : ''}`);
}

const seen = async (page, text) => (await page.getByText(text, { exact: true }).count()) > 0;

/** The session's own `privacy_consented_at`, read as the user rather than as `anon`: the row is
 * RLS-scoped to its owner, which this confirms incidentally. */
async function consentedAt(token, uid) {
  const r = await fetch(
    `${SUPA}/rest/v1/user_library_meta?select=privacy_consented_at&user_id=eq.${uid}`,
    { headers: { apikey: ANON, Authorization: `Bearer ${token}` } },
  );
  if (!r.ok) throw new Error(`meta read failed: ${r.status} ${await r.text()}`);
  const rows = await r.json();
  return rows[0]?.privacy_consented_at ?? null;
}

/** The access token and uid the app holds in localStorage, straight out of the stored session. */
const readSession = (page) =>
  page.evaluate(() => {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.includes('auth-token')) {
        try {
          const s = JSON.parse(localStorage.getItem(k));
          return { token: s.access_token, uid: s.user.id, anonymous: s.user.is_anonymous === true };
        } catch {
          return null;
        }
      }
    }
    return null;
  });

const browser = await chromium.launch();

// Clauses 1-4: one fresh profile, which is what "a private window" means here.
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(3500);

const noticeFirst = await seen(page, 'I understand — continue');
const loginTooEarly = await seen(page, 'Continue without an account');
const sessionBefore = await readSession(page);
clause(
  '1. a fresh profile opens on the notice, before any account exists',
  noticeFirst && !loginTooEarly && sessionBefore === null,
  `notice=${noticeFirst} loginVisible=${loginTooEarly} session=${sessionBefore === null ? 'none' : 'PRESENT'}`,
);

await page.getByText('I understand — continue', { exact: true }).click();
await page.waitForTimeout(3500);
const atLogin = await seen(page, 'Continue without an account');
const deviceRecord = await page.evaluate(() => localStorage.getItem('animetracker-privacy-consent'));
clause('2. accepting leads to the login screen', atLogin, `deviceRecord=${deviceRecord ?? 'MISSING'}`);

await page.getByText('Continue without an account', { exact: true }).click();
await page.waitForTimeout(9000);
const session = await readSession(page);
if (!session) throw new Error('no session after the guest sign-in');
const t1 = await consentedAt(session.token, session.uid);
console.log(`\nSESSION uid=${session.uid.slice(0, 8)} anonymous=${session.anonymous}`);
console.log(`privacy_consented_at after sign-in: ${t1}`);

// Account -> "What this app stores", which pushes /onboarding/privacy. The accepted branch must
// report the acceptance instead of offering the button again.
await page.goto(`${url}/onboarding/account`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
const storesButton = await seen(page, 'What this app stores');
if (storesButton) {
  await page.getByText('What this app stores', { exact: true }).click();
  await page.waitForTimeout(3500);
}
const reportsAccepted = await seen(page, 'You accepted this notice on this account.');
const reAsks = await seen(page, 'I understand — continue');
clause(
  '3. Account -> "What this app stores" reports the acceptance',
  storesButton && reportsAccepted && !reAsks && t1 !== null,
  `button=${storesButton} reportsAccepted=${reportsAccepted} reAsks=${reAsks} stamp=${t1 !== null}`,
);

// The flush-skip, live: a cold start with a session, a device record and an account stamp must
// answer `app`, not `flush` -- markPrivacyConsent() upserts now(), so a wrong answer here would
// silently overwrite the very date this screen reports back.
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(9000);
const reNotice = await seen(page, 'I understand — continue');
const t2 = await consentedAt(session.token, session.uid);
clause(
  '4a. a cold start does not re-ask, and does not move the date',
  !reNotice && t1 !== null && t1 === t2,
  `noticeShown=${reNotice} before=${t1} after=${t2}`,
);

// Clause 5: a share link opened in another fresh profile -- no notice, no gate.
let slug = null;
const more = page.getByLabel('More options');
if (await more.count()) {
  await more.first().click();
  await page.waitForTimeout(1500);
  if (await seen(page, 'Share your list')) {
    await page.getByText('Share your list', { exact: true }).click();
    await page.waitForTimeout(3500);
    const create = page.getByText('Share my list', { exact: true });
    if (await create.count()) {
      await create.first().click();
      await page.waitForTimeout(6000);
    }
    const text = await page.evaluate(() => document.body.innerText);
    const m = text.match(/\/s\/([A-Za-z0-9_-]{4,})/);
    slug = m ? m[1] : null;
    console.log(`\nshare dialog slug: ${slug ?? 'NOT FOUND'}`);
  }
}
await page.screenshot({ path: 'checkF-share.png' });

if (slug) {
  const viewer = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const vp = await viewer.newPage();
  await vp.goto(`${url}/s/${slug}`, { waitUntil: 'networkidle' }).catch(() => {});
  await vp.waitForTimeout(9000);
  const vNotice = await seen(vp, 'I understand — continue');
  const vGate = await seen(vp, 'Continue without an account');
  const vSession = await readSession(vp);
  const body = await vp.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 220));
  await vp.screenshot({ path: 'checkF-sharedview.png' });
  clause(
    '5. a share link in another fresh profile shows no notice and no login gate',
    !vNotice && !vGate && vSession === null,
    `notice=${vNotice} gate=${vGate} session=${vSession === null ? 'none' : 'PRESENT'}`,
  );
  console.log(`  shared page reads: ${JSON.stringify(body)}`);
  await viewer.close();
} else {
  clause('5. a share link in another fresh profile shows no notice and no login gate', false, 'no slug');
}

await browser.close();

console.log('\nSUMMARY');
for (const r of results) console.log(`  ${r.pass ? 'PASS' : 'FAIL'}  ${r.name}`);
console.log(`  ${results.filter((r) => r.pass).length}/${results.length} clauses passed`);
console.log('  STILL OWED: the literal sign-out/sign-in (needs a durable account, not a guest),');
console.log('  and the emulator fresh-install pass.');
