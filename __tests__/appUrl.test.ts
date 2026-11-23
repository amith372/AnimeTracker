// src/domain/appUrl.ts — the one rule for turning a configured origin into a URL the app owns.
// plan 21 step 1.
//
// **Plan 21's PRD was deleted 2026-11-23**, gate lines 34 and 35 both having cleared. The D- and
// q-numbers and the edge cases cited below resolve with
// `git show 2bcecd9:prd/11-forgot-password.md`, its final revision.
//
// Every expectation below is derived from the rule as stated (trim, strip trailing slashes, refuse
// an empty result, append a path we own) rather than from what the implementation returned, per
// CLAUDE.md: a test written by reading the code under it records whatever that code produced,
// passes in full, and fails the day someone corrects the bug.
import { buildAppUrl, buildResetUrl, normalizeOrigin, RESET_PASSWORD_PATH } from '@/domain/appUrl';
import { buildShareUrl } from '@/domain/shareLink';

describe('normalizeOrigin', () => {
  test('leaves an already-clean origin alone', () => {
    expect(normalizeOrigin('https://animetracker.example')).toBe('https://animetracker.example');
  });

  test('strips trailing slashes, however many', () => {
    // The reason the rule exists: an origin is configured by hand in EXPO_PUBLIC_SITE_URL, and
    // `https://example.com/` + `/reset-password` is a double slash some static hosts answer with a
    // 404 rather than normalizing.
    expect(normalizeOrigin('https://animetracker.example/')).toBe('https://animetracker.example');
    expect(normalizeOrigin('https://animetracker.example///')).toBe('https://animetracker.example');
  });

  test('trims surrounding whitespace', () => {
    // A hand-edited .env line is where the stray space comes from.
    expect(normalizeOrigin('  https://animetracker.example  ')).toBe('https://animetracker.example');
  });

  test('keeps a port, which the dev origin depends on', () => {
    // plan 21 q2, answered yes 2026-11-07: http://localhost:8081 is an allowlisted reset
    // destination, so a rule that mangled the port would break the dev flow specifically.
    expect(normalizeOrigin('http://localhost:8081')).toBe('http://localhost:8081');
  });

  test('keeps a subpath, stripping only what trails', () => {
    // Only trailing slashes are stripped, so an app served under a subpath survives. Derived from
    // the anchored `/+$` in the rule, not from trying it.
    expect(normalizeOrigin('https://animetracker.example/app/')).toBe('https://animetracker.example/app');
  });

  test.each([null, undefined, '', '   ', '/', '///'])('%p has no usable origin in it', (input) => {
    // The last two matter and are not obvious: a lone slash trims to '/', strips to '', and an
    // empty string is not an origin — so it must fall to null rather than becoming the relative
    // URL '/reset-password', which in an email is a dead link rather than a link to us.
    expect(normalizeOrigin(input)).toBeNull();
  });
});

describe('buildAppUrl', () => {
  test('joins a normalized origin to the path', () => {
    expect(buildAppUrl('https://animetracker.example/', '/reset-password')).toBe(
      'https://animetracker.example/reset-password',
    );
  });

  test('is null whenever the origin is unusable, whatever the path', () => {
    // Null rather than a relative path, for both callers' shared reason: the URL leaves the app —
    // into a chat, or into an email — where nothing can repair a half-built one.
    expect(buildAppUrl(null, '/reset-password')).toBeNull();
    expect(buildAppUrl('  ', '/s/abc123')).toBeNull();
  });

  test('does not repair the path, deliberately', () => {
    // Both call sites pass a route constant of ours, never anything typed in, so normalizing the
    // path would guard against a bug no input can cause. Asserted so the absence is on purpose and
    // a future caller passing user input is forced to read this.
    expect(buildAppUrl('https://animetracker.example', 'reset-password')).toBe(
      'https://animetracker.examplereset-password',
    );
  });
});

describe('buildResetUrl', () => {
  test('the path is exactly what the Supabase allowlist has to contain', () => {
    // This is the one assertion here that guards something no code can check: Auth → URL
    // Configuration → Redirect URLs is a dashboard setting, and Supabase refuses a `redirect_to`
    // that is not on it, falling back to the project Site URL — which lands the user on the
    // Library's login gate holding a fragment nothing reads. Renaming the route without editing
    // that list breaks the feature silently, so the string is pinned here.
    expect(RESET_PASSWORD_PATH).toBe('/reset-password');
  });

  test('builds the two destinations that are allowlisted', () => {
    // plan 21 D2 (one web target for every platform) and q2 (loopback too), both signed off
    // 2026-11-07. These two strings are what must appear in the dashboard, character for
    // character.
    expect(buildResetUrl('https://animetracker-btpk.onrender.com')).toBe(
      'https://animetracker-btpk.onrender.com/reset-password',
    );
    expect(buildResetUrl('http://localhost:8081')).toBe('http://localhost:8081/reset-password');
  });

  test('is null when this build has no origin — the "no reset at all" case', () => {
    // A native build with EXPO_PUBLIC_SITE_URL unset has no origin (an app bundle has none, and
    // there is no window to fall back to), which plan 21's edge cases answer as "then there is no
    // reset at all". requestPasswordReset turns this null into a refusal rather than sending a
    // mail whose link goes nowhere useful.
    expect(buildResetUrl(null)).toBeNull();
  });
});

describe('the share link is unchanged by sharing the rule', () => {
  // plan 21 step 1 moved buildShareUrl's trailing-slash stripping into buildAppUrl. The share link
  // is built, checked and live (plan 4, gate line 9), so these restate its behaviour from
  // __tests__/shareLink.test.ts at the seam that moved — if delegating changed anything, it shows
  // up here as well as there.
  test('still strips a trailing slash and still refuses an empty slug', () => {
    expect(buildShareUrl('https://animetracker.example/', 'abc123')).toBe(
      'https://animetracker.example/s/abc123',
    );
    expect(buildShareUrl('https://animetracker.example', '   ')).toBeNull();
  });

  test('the two builders agree about an unusable origin', () => {
    // One rule means one answer. Before the move these were two copies that could disagree.
    expect(buildShareUrl('///', 'abc123')).toBeNull();
    expect(buildResetUrl('///')).toBeNull();
  });
});
