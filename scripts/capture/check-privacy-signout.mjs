// Owed check F, the sixth clause: sign out and sign back in, and the stored consent date must not
// move. The companion to check-privacy-gate.mjs, which cleared the other five.
//
// Why this needs its own script rather than a flag on that one: the clause needs a **durable**
// account. An anonymous (guest) account is destroyed on sign-out, so a second guest sign-in is a
// different `auth.uid()` with its own row, and comparing the two dates would be comparing two
// different users — meaningless rather than wrong. So this creates a throwaway email/password
// account, which survives being signed out of and can be signed back into.
//
// What the clause is actually about: `consentDestination(session, deviceAccepted, accountConsented)`
// must answer `app` on the second sign-in, not `flush`. `markPrivacyConsent()` upserts `now()`, so a
// wrong answer here silently overwrites the date the privacy screen reports back — and no screen
// shows the date, which is why this is read over PostgREST and not looked at.
//
// If the project has "Confirm email" ON, sign-up returns no session and the account is inert. That
// is a dashboard setting nothing here can change, so the script detects it and stops with a clear
// message instead of timing out on a screen that will never advance.
//
// Usage: node scripts/capture/check-privacy-signout.mjs [--url http://localhost:8081]

import { chromium } from 'playwright';
import { readFileSync } from 'fs';
import { randomBytes } from 'crypto';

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

// A throwaway identity, on the reserved example.com so nothing is ever delivered anywhere. The
// password is generated per run and deliberately never printed — see CLAUDE.md's "no secrets in
// logs"; the address alone is what the user needs in order to delete the account afterwards.
const email = `animetracker-checkf-${Date.now()}@example.com`;
const password = `Ck-${randomBytes(12).toString('base64url')}`;

const results = [];
function clause(name, pass, detail) {
  results.push({ name, pass });
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${name}${detail ? ` -- ${detail}` : ''}`);
}

const seen = async (page, text) => (await page.getByText(text, { exact: true }).count()) > 0;

/** The session's own `privacy_consented_at`, read as the user rather than as `anon`. */
async function consentedAt(token, uid) {
  const r = await fetch(
    `${SUPA}/rest/v1/user_library_meta?select=privacy_consented_at&user_id=eq.${uid}`,
    { headers: { apikey: ANON, Authorization: `Bearer ${token}` } },
  );
  if (!r.ok) throw new Error(`meta read failed: ${r.status} ${await r.text()}`);
  return (await r.json())[0]?.privacy_consented_at ?? null;
}

/** The stored session, straight out of the app's own localStorage key. */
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

/** The device-side record, which must survive a sign-out for the second sign-in to answer `app`. */
const deviceRecord = (page) =>
  page.evaluate(() => localStorage.getItem('animetracker-privacy-consent'));

/** Fill the email/password pair and press one of the screen's two buttons.
 *
 * Located by input type, not by label: Paper renders its `label` as a floating sibling element
 * rather than an accessible label, so `getByLabel('Email')` finds nothing on web. RN Web does map
 * `keyboardType="email-address"` to `type="email"` and `secureTextEntry` to `type="password"`,
 * which is the only distinguishing attribute either field carries (no id, no placeholder, no aria). */
async function submitCredentials(page, buttonLabel) {
  await page.locator('input[type="email"]').first().fill(email);
  await page.locator('input[type="password"]').first().fill(password);
  await page.waitForTimeout(500);
  await page.getByText(buttonLabel, { exact: true }).first().click();
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(3500);

// The notice comes first on a fresh profile — clause 1's finding, relied on here rather than
// re-asserted: accepting it is what writes the device record this clause turns on.
if (await seen(page, 'I understand — continue')) {
  await page.getByText('I understand — continue', { exact: true }).click();
  await page.waitForTimeout(3000);
}
const device1 = await deviceRecord(page);
console.log(`device record after accepting: ${device1 ?? 'MISSING'}`);

// Login screen -> the create/log-in screen.
await page.getByText('Create an account or log in', { exact: true }).first().click();
await page.waitForTimeout(2500);
await submitCredentials(page, 'Create account');
await page.waitForTimeout(9000);

// The Library, deliberately, before reading anything: `flushPendingPrivacyConsent` is called from
// exactly one place -- app/(tabs)/index.tsx:304 -- so the device acceptance becomes the account's
// stamp only once the Library has mounted with a session. Signing up leaves you on the Account
// screen ("Signed in as ..."), which never fires it; a first run that read the row straight after
// sign-up saw `null` and recorded a failure that was the script's route, not the app's behaviour.
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(10000);

const first = await readSession(page);
if (!first) {
  const msg = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 300));
  console.log('\nNO SESSION AFTER SIGN-UP — the project almost certainly has "Confirm email" ON.');
  console.log(`screen reads: ${JSON.stringify(msg)}`);
  console.log('This clause needs a durable account that can be signed into; stopping rather than guessing.');
  await browser.close();
  process.exit(2);
}
console.log(`\nSESSION 1 uid=${first.uid.slice(0, 8)} anonymous=${first.anonymous}`);

const t1 = await consentedAt(first.token, first.uid);
console.log(`privacy_consented_at on the new account: ${t1}`);
clause('6a. a new email account gets a consent stamp', t1 !== null, `stamp=${t1}`);

// Sign out from Account.
await page.goto(`${url}/onboarding/account`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(4000);
const sawLogOut = await seen(page, 'Log out');
if (sawLogOut) {
  await page.getByText('Log out', { exact: true }).first().click();
  await page.waitForTimeout(8000);
}
const sessionGone = (await readSession(page)) === null;
const device2 = await deviceRecord(page);
clause(
  '6b. signing out ends the session',
  sawLogOut && sessionGone,
  `logOutButton=${sawLogOut} sessionAfter=${sessionGone ? 'none' : 'STILL PRESENT'} deviceRecordKept=${device2 !== null}`,
);

// Sign back in as the same account — the half a guest cannot do.
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(4000);
const reNoticeBeforeLogin = await seen(page, 'I understand — continue');
if (await seen(page, 'Create an account or log in')) {
  await page.getByText('Create an account or log in', { exact: true }).first().click();
  await page.waitForTimeout(2500);
} else {
  await page.goto(`${url}/onboarding/account`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(3000);
}
await submitCredentials(page, 'Log in');
await page.waitForTimeout(8000);

// The Library again, for the same reason -- and this is the visit the clause is really about: with
// a stamp already on the account, `consentDestination` must answer `app` and leave it alone, where
// a wrong answer would be `flush` and `markPrivacyConsent()` would overwrite it with now().
await page.goto(url, { waitUntil: 'networkidle' }).catch(() => page.goto(url));
await page.waitForTimeout(10000);

const second = await readSession(page);
if (!second) throw new Error('no session after signing back in');
const sameUser = second.uid === first.uid;
const t2 = await consentedAt(second.token, second.uid);
const reNoticeAfter = await seen(page, 'I understand — continue');

console.log(`\nSESSION 2 uid=${second.uid.slice(0, 8)} sameUser=${sameUser}`);
clause(
  '6c. signing back in does not move the consent date',
  sameUser && t1 !== null && t1 === t2 && !reNoticeAfter && !reNoticeBeforeLogin,
  `sameUser=${sameUser} before=${t1} after=${t2} reAskedAtGate=${reNoticeBeforeLogin} reAskedAfter=${reNoticeAfter}`,
);

const body = await page.evaluate(() => document.body.innerText.replace(/\n/g, ' | ').slice(0, 200));
console.log(`  landed on: ${JSON.stringify(body)}`);
await page.screenshot({ path: 'checkF-signout.png' });

await browser.close();

console.log('\nSUMMARY');
for (const r of results) console.log(`  ${r.pass ? 'PASS' : 'FAIL'}  ${r.name}`);
console.log(`  ${results.filter((r) => r.pass).length}/${results.length} clauses passed`);
console.log(`  throwaway account left behind: ${email} (delete it whenever)`);
