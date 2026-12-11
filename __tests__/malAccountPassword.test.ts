// Plan 84 (prd/84, signed 2026-12-11): giving a MyAnimeList-created account its own password.
//
// **THE DEFECT.** An account created by "Continue with MyAnimeList" has no password, so signing in
// on any other browser or device means a full MAL OAuth round trip through MAL's consent screen,
// every time. Its only credential is held by MyAnimeList and its only address is a synthetic
// placeholder at a domain this project does not own — which also makes password reset structurally
// impossible for it.
//
// ⚠️ **THE ONE ASSERTION THAT MATTERS MOST IS THE `signUp` ONE, and it guards a silent data loss.**
// `signUpWithEmail` branches on `session?.user.is_anonymous` to choose between `updateUser` and
// `signUp`. A MAL account is **not** anonymous, so routing this feature through that helper would
// take the `signUp` branch, mint a **new** `auth.uid()`, and leave every `series`,
// `series_entries`, `user_library_meta` and `mal_accounts` row keyed to the old one. The user would
// appear to succeed, land in an empty library, and have no obvious way back. Nothing would throw and
// no other test in this repo would notice.
//
// ⚠️ **WHAT A GREEN RUN DOES NOT PROVE.** These are source-shape assertions: there is no React
// renderer configured in this project's Jest setup (every UI test in `__tests__/` is source-shape
// for that reason) and `supabase.auth.updateUser` cannot be called here. They prove the right call
// is written in the right place and the wrong one is absent. Check `CC` is what confirms a password
// actually signs you in. The predicate's own behaviour is tested for real in
// `__tests__/malAccountEmail.test.ts`.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (...parts: string[]): string => readFileSync(join(repoRoot, ...parts), 'utf8');

const repository = read('src', 'account', 'accountRepository.ts');
const screen = read('app', 'onboarding', 'account.tsx');

/** Source with comment lines removed, so prose naming a hazard is never read as the code. */
const code = (text: string): string =>
  text
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line))
    .join('\n');

/** The body of one exported function, from its signature to the next top-level close. */
const body = (text: string, signature: string): string => {
  const start = text.indexOf(signature);
  expect(start).toBeGreaterThan(-1);
  const end = text.indexOf('\n}\n', start);
  expect(end).toBeGreaterThan(start);
  return text.slice(start, end);
};

describe('setAccountPassword cannot orphan the library', () => {
  it('exists and updates the current user', () => {
    const fn = body(repository, 'export async function setAccountPassword(');
    expect(code(fn)).toContain('supabase.auth.updateUser({ password })');
  });

  // The assertion this file exists for. `signUp` anywhere in this function is the data loss.
  it('never calls signUp, and never delegates to signUpWithEmail', () => {
    const fn = code(body(repository, 'export async function setAccountPassword('));
    expect(fn).not.toContain('signUp');
    expect(fn).not.toContain('is_anonymous');
  });

  // It must not touch the address either: plan 84 q2 made these two separate actions precisely so
  // the risk-free one carries no risk. A stray `email` here would drag q1(c)'s consequence into it.
  it('changes the password and nothing else', () => {
    const fn = code(body(repository, 'export async function setAccountPassword('));
    expect(fn).not.toMatch(/updateUser\(\{[^}]*email/);
  });

  it('reports a failure rather than swallowing it', () => {
    const fn = code(body(repository, 'export async function setAccountPassword('));
    expect(fn).toContain('if (error) return { success: false, message: error.message };');
  });
});

describe('changeAccountEmail', () => {
  it('updates the address and keeps the same account', () => {
    const fn = code(body(repository, 'export async function changeAccountEmail('));
    expect(fn).toContain('supabase.auth.updateUser({ email })');
    expect(fn).not.toContain('signUp');
  });

  // Edge case 6. "Confirm email" is off on this project (docs/setup.md), so `pending` is always
  // false — but it is READ rather than assumed, because the setting is dashboard-only and nothing in
  // code can see it. A screen that claimed an unconfirmed address had taken effect would be telling
  // the user to sign in with something that does not work yet.
  it('reports whether the change is parked awaiting confirmation', () => {
    const fn = code(body(repository, 'export async function changeAccountEmail('));
    expect(fn).toContain("pending: Boolean(data.user?.new_email)");
  });

  it('passes the rejection through, since a taken address is the likely one', () => {
    const fn = code(body(repository, 'export async function changeAccountEmail('));
    expect(fn).toContain('message: error.message');
  });
});

describe('the screen offers this to exactly one account class', () => {
  it('derives the class from the shared predicate, not an inline pattern', () => {
    expect(code(screen)).toContain("import { isSyntheticMalEmail } from '@/domain/malAccountEmail';");
    expect(code(screen)).toContain('const isMalOnlyAccount = isSyntheticMalEmail(session?.user.email);');
    // An inline copy here is the drift prd/84 q4 moved the predicate to prevent. Asserted as the
    // absence of a REGEX for the domain rather than of the domain's name, because the screen's
    // prose legitimately mentions the address format in two comments — including one explaining
    // this very rule.
    expect(code(screen)).not.toMatch(/animetracker\\\.app/);
    expect(code(screen)).not.toMatch(/\/\^mal-/);
  });

  it('gates the whole new section on it', () => {
    expect(code(screen)).toContain('{isMalOnlyAccount && (');
    // Criterion 4: an ordinary account and a guest must see nothing new. One gate, so there is no
    // second branch that could drift out of step with it.
    expect((code(screen).match(/isMalOnlyAccount && \(/g) ?? [])).toHaveLength(1);
  });

  // Finding 1. This line printed `session.user.email` unconditionally, so a MAL account read
  // "Signed in as mal-123456@mal-users.animetracker.app" — the exact string displayName.ts carries
  // a regex to keep out of the greeting. The greeting was protected and this line was not.
  it('never prints the synthetic address as the account\'s identity', () => {
    expect(code(screen)).toContain("{isMalOnlyAccount ? 'MyAnimeList' : session.user.email}");
    // ⚠️ **There is exactly ONE remaining raw print and it is deliberate** — prd/84's criterion 5
    // was refined while building this, because the implementation surfaced a tension the PRD had
    // not: until the user changes their address, the synthetic one IS the username they type to
    // sign in, so "set a password" without showing it would hand them a password and no username.
    // What criterion 5 is actually about is the address reading as the account's NAME — the
    // "Welcome mal-123456" failure displayName.ts exists to prevent. Showing it once, labelled as
    // the thing you sign in with, is functional rather than that failure.
    //
    // So: one print, and it must be inside the new section rather than in the identity line above.
    const prints = code(screen).match(/\{session\.user\.email\}/g) ?? [];
    expect(prints).toHaveLength(1);
    const signInLine = code(screen).indexOf('You sign in as {session.user.email}');
    expect(signInLine).toBeGreaterThan(code(screen).indexOf('const isMalOnlyAccount'));
  });

  it('wires both buttons to the repository, not to signUpWithEmail', () => {
    expect(code(screen)).toContain('await setAccountPassword(newPassword)');
    expect(code(screen)).toContain('await changeAccountEmail(newEmail.trim())');
    const handlers = code(screen).slice(
      code(screen).indexOf('const handleSetPassword'),
      code(screen).indexOf('const handleRequestReset') > -1
        ? code(screen).indexOf('const handleRequestReset')
        : undefined,
    );
    expect(handlers).not.toContain('signUpWithEmail');
  });

  // q2: two actions, not one. A single button doing both would attach q1(c)'s warning to the half
  // that carries no risk.
  it('keeps the password and the email as separate actions', () => {
    expect(code(screen)).toContain('Set password');
    expect(code(screen)).toContain('Change email');
    expect(code(screen)).toContain('const handleSetPassword');
    expect(code(screen)).toContain('const handleChangeEmail');
  });

  // q1(c) was accept-and-warn. The warning is the entire mitigation, so its absence is the whole
  // decision silently reversed.
  it('warns, at the email field, that MAL sign-in may create a separate account', () => {
    const section = code(screen).slice(code(screen).indexOf('Use your own email instead'));
    expect(section.slice(0, 1200)).toContain('separate, empty account');
  });

  it('uses separate state from the sign-up form, which is empty by design', () => {
    expect(code(screen)).toContain("const [newPassword, setNewPassword] = useState('')");
    expect(code(screen)).toContain("const [newEmail, setNewEmail] = useState('')");
  });
});
