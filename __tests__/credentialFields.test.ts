// The account screen's two forms, read as source — the same approach __tests__/sectionLabel.test.ts
// takes, and for the same reason: every claim here is about *both* branches at once, and the one
// that matters most ("a password manager can save this") is a property of four attributes being
// present, not of anything a render returns.
//
// What it guards, from plan 28 step 10:
//  - This screen is the guest-conversion surface. The one path that makes a guest list permanent
//    used to end with a password the device never recorded — no autoComplete, no textContentType,
//    no way to read back what was typed — on a screen whose own copy warns that a guest list
//    "can't be reached again".
//  - Both "Create account" and "Log in to an existing account" render disabled on arrival, so on
//    the guest branch both paths *out* read as unavailable while the one that deletes the list
//    reads as available. A disabled control has to say why.
//
// The regression in both cases is silent: the field still works, the buttons still work, and
// nothing fails until a real person loses a real account.
/// <reference types="node" />
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const account = read('app/onboarding/account.tsx');
const login = read('app/onboarding/login.tsx');

/** Every .ts/.tsx under app/ and src/, so "no second password field escaped" is a claim about the
 * whole tree rather than about the one file this step edited. */
function clientSourceFiles(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(join(repoRoot, dir), { withFileTypes: true })) {
      const rel = `${dir}/${entry.name}`;
      if (entry.isDirectory()) walk(rel);
      else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) out.push([rel, read(rel)]);
    }
  };
  walk('src');
  walk('app');
  return out;
}

describe('the password field', () => {
  test('there is exactly one in the tree, and it is the shared one', () => {
    // Two copies of these four attributes is two chances for one of them to go missing, which is
    // how the screen got here.
    const withSecureEntry = clientSourceFiles().filter(([, body]) => body.includes('secureTextEntry'));
    expect(withSecureEntry.map(([path]) => path)).toEqual(['app/onboarding/account.tsx']);
    expect(account.match(/secureTextEntry/g)).toHaveLength(1);
    // And both forms reach it rather than hand-rolling their own.
    expect(account.match(/<PasswordField/g)).toHaveLength(2);
  });

  test('it carries what a password manager needs to save a credential', () => {
    const field = account.slice(account.indexOf('function PasswordField'), account.indexOf('function CredentialsHint'));
    expect(field).toContain('autoComplete="password"');
    expect(field).toContain('textContentType="password"');
    // "password", not new-password/current-password: one field serves both Create account and Log
    // in on this screen, so it cannot honestly claim to be either.
    expect(field).not.toContain('new-password');
    expect(field).not.toContain('current-password');
  });

  test('it can be read back, and the toggle says what it does rather than what it is', () => {
    const field = account.slice(account.indexOf('function PasswordField'), account.indexOf('function CredentialsHint'));
    expect(field).toContain('secureTextEntry={!visible}');
    expect(field).toContain("icon={visible ? 'eye-off' : 'eye'}");
    expect(field).toContain("accessibilityLabel={visible ? 'Hide password' : 'Show password'}");
  });
});

describe('the two disabled controls', () => {
  test('both branches say why, on the same condition the buttons are disabled on', () => {
    // The hint's predicate and the buttons' predicate have to be the same statement, or the line
    // explains a condition that is no longer true (or fails to explain one that is).
    expect(account).toContain('email.length > 0 && password.length > 0');
    expect(account.match(/disabled=\{busy \|\| !email \|\| !password\}/g)?.length).toBe(4);
    expect(account.match(/<CredentialsHint/g)).toHaveLength(2);
  });
});

describe('the login screen names its two choices', () => {
  test('no slash does a conjunction\'s work', () => {
    const codeOnly = login.split('\n').filter((line) => !/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line)).join('\n');
    expect(codeOnly).not.toContain('create/log into');
    expect(codeOnly).toContain('Create an account or log in');
  });

  test('the two text links are drawn at different weights', () => {
    // One makes a list that cannot be signed back into; the other reaches a permanent account.
    // Rendered identically they are the same control offered twice.
    expect(login).toContain('labelStyle={styles.guestLink}');
    expect(login).toContain('labelStyle={styles.accountLink}');
    expect(login).toContain('guestLink: { fontFamily: fontFamilies.bodyRegular }');
    expect(login).toContain('accountLink: { fontFamily: fontFamilies.bodySemiBold }');
  });
});
