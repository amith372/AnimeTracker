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

/** Comment lines dropped. These counts are about what a file *renders* or *sets*, and a header
 * comment that names the very attribute it is explaining would otherwise read as a second copy
 * of it — which is exactly what happened when the password field moved and its new header
 * explained why. Same filter the login screen's slash test uses. */
const codeLines = (body: string): string =>
  body
    .split(/\r?\n/)
    .filter((line) => !/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(line))
    .join(' ');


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
  // plan 21 step 3 moved it to src/components/PasswordField.tsx, because the reset screen needed a
  // third one. The assertion below is what forced a move rather than a copy, and it is the same
  // assertion as before pointed at the new home — the file it names changed, the claim did not.
  const field = read('src/components/PasswordField.tsx');
  const resetScreen = read('app/reset-password.tsx');

  test('there is exactly one in the tree, and it is the shared one', () => {
    // Two copies of these four attributes is two chances for one of them to go missing, which is
    // how the screen got here in the first place.
    // **`codeLines` before the match, not the raw body** — a comment that *names* the attribute in
    // order to explain this very rule is not a second field. `app/onboarding/account.tsx` carries
    // exactly such a comment at its plan-84 call site, pointing the next reader at this assertion,
    // and matching raw text counted it as a violation. That is the comment-versus-code trap this
    // repo has now hit in five files; the helper for it was already defined at the top of this one.
    const withSecureEntry = clientSourceFiles().filter(([, body]) =>
      codeLines(body).includes('secureTextEntry'),
    );
    expect(withSecureEntry.map(([path]) => path)).toEqual(['src/components/PasswordField.tsx']);
    expect(codeLines(field).match(/secureTextEntry/g)).toHaveLength(1);
  });

  test('all four call sites reach it, rather than hand-rolling their own', () => {
    // Four, derived from the surfaces that have a password rather than from a grep: the account
    // screen's two form branches (signed-out and guest), **its "Add a password" section for a
    // MyAnimeList-created account** (plan 84, prd/84 — the one account class whose only credential
    // is held by MAL), and the reset screen's one form state.
    //
    // ⚠️ **The plan-84 site was hand-rolled first and the test above caught it**, which is the
    // clearest demonstration this file has had of why it counts rather than greps: the copy had
    // `secureTextEntry`, an `autoComplete` and a visibility toggle, and was missing
    // `textContentType` — the attribute whose absence means a password manager never offers to save
    // a credential that, for this account class, is the user's first one.
    expect(account.match(/<PasswordField/g)).toHaveLength(3);
    expect(resetScreen.match(/<PasswordField/g)).toHaveLength(1);
  });

  test('it carries what a password manager needs to save a credential, for both purposes', () => {
    // The pair is what makes a manager offer to save; which pair depends on whether the password
    // is new, and getting that wrong on the reset screen means a manager that adds a second entry
    // instead of updating the one the user just lost.
    expect(field).toContain("autoComplete={purpose === 'new' ? 'new-password' : 'password'}");
    expect(field).toContain("textContentType={purpose === 'new' ? 'newPassword' : 'password'}");
  });

  test('every call site says which purpose it means, since neither is a default', () => {
    // `purpose` is a required union precisely so a new surface cannot inherit the account screen's
    // deliberate ambiguity by saying nothing. 'either' is reasoned (one field serves both Create
    // account and Log in, so it cannot honestly claim to be either); 'new' is the reset screen's.
    expect(field).not.toMatch(/purpose\s*=\s*['"]/); // no default assigned in the signature
    expect(account.match(/purpose="either"/g)).toHaveLength(2);
    expect(resetScreen.match(/purpose="new"/g)).toHaveLength(1);
  });

  test('it can be read back, and the toggle says what it does rather than what it is', () => {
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

// plan 21 step 2, D1, D3 and D4 — the way back into an account, read as source for the
// same reason the block above is: every claim is about *both* form branches at once, and the one
// that matters most is a claim about what the screen refuses to say.
describe('the way back into an account', () => {
  const accountRepository = read('src/account/accountRepository.ts');
  const accountCode = codeLines(account);

  test('the link is on both branches, and there is one of it', () => {
    // Two, derived from the branch count rather than from a grep: plan 21 D1 puts it on the
    // signed-out branch and the guest branch, and on no other — the signed-in branch has no
    // password field, and changing a password while signed in is explicitly out of scope. The
    // definition is the third occurrence, and the words appear only there, so the two call sites
    // cannot drift into saying different things.
    expect(accountCode.match(/<ForgotPasswordLink/g)).toHaveLength(2);
    expect(accountCode.match(/function ForgotPasswordLink\(/g)).toHaveLength(1);
    expect(accountCode.match(/Forgot your password\?/g)).toHaveLength(1);
  });

  test('the MyAnimeList hint is on both branches, and is never conditional', () => {
    // **This is the security-relevant assertion in this file.** D3's line is safe to show
    // everyone precisely because it is true regardless of what is in the email field. Wrapped in
    // any condition — on the typed address, on a lookup, on anything — it would answer the
    // question D4 exists to refuse, and the screen would become the account-existence oracle that
    // success criterion 2 forbids. So what is pinned is the *absence of a guard*: a `&&` or a
    // ternary immediately before either call site is the failure.
    expect(accountCode.match(/<MalAccountHint/g)).toHaveLength(2);
    expect(accountCode.match(/function MalAccountHint\(/g)).toHaveLength(1);
    for (const match of accountCode.matchAll(/(.{40})<MalAccountHint/g)) {
      expect(match[1]).not.toMatch(/&&\s*\(?\s*$/);
      expect(match[1]).not.toMatch(/\?\s*\(?\s*$/);
    }
  });

  test('the hint does not claim these accounts have no password, which stopped being true', () => {
    // Plan 84 made the old wording false by giving the account class a password. **The sentence was
    // pinned only by its PLACEMENT before this** — the assertion above counts the call sites and
    // checks for the absence of a guard, and said nothing about the words, so the false sentence
    // could have shipped green. This is the half that was missing.
    //
    // Asserted as the absence of the ABSOLUTE CLAIM rather than as a literal of the new sentence:
    // the copy is allowed to be improved, and what must not come back is a screen telling a user
    // their account cannot have a password when it can.
    expect(accountCode).not.toMatch(/accounts have no password/i);
    expect(accountCode).not.toMatch(/have no password/i);
    // And it must still point them at the MAL route, which is the common case and the reason the
    // line exists at all — a rewrite that accommodated the new case by going vague would be worse
    // than the one it replaced.
    expect(accountCode).toContain('Use Continue with MyAnimeList');
  });

  test('the one sentence shown on success is the repository\'s, not the screen\'s', () => {
    // D4 is a property of the pair: the repository owns the wording and the screen shows it
    // unaltered. A literal re-typed here is how the two end up differing by a word, and the
    // version a user sees would then be the one nothing tests.
    expect(accountRepository).toContain('export const RESET_REQUESTED_MESSAGE');
    expect(accountRepository).toContain('If that email has an account, a reset link is on its way.');
    expect(account).toContain('RESET_REQUESTED_MESSAGE');
    expect(accountCode.match(/If that email has an account/g)).toBeNull();
  });

  test('neither the screen nor the repository can say whether an address is registered', () => {
    // Success criterion 2, asserted as the absence of every wording that would break it. Supabase
    // returns success for an unknown address by design, so the only way this screen acquires an
    // oracle is by someone adding a branch and a sentence for it — which reads perfectly
    // reasonable in a diff, and is the whole defect.
    const oracle = /not registered|no account with|doesn.t have an account|unknown email|email not found/i;
    expect(codeLines(account)).not.toMatch(oracle);
    expect(codeLines(accountRepository)).not.toMatch(oracle);
  });

  test('the only failure the ask distinguishes is the rate limit', () => {
    // The two exceptions D4 allows are both about the request never having been made rather than
    // about the address: a 429, whose message names the actual wait, and a build with no origin.
    // Any third branch on the error is a candidate oracle, so the count is pinned at one.
    const ask = accountRepository.slice(accountRepository.indexOf('export async function requestPasswordReset'));
    const body = ask.slice(0, ask.indexOf('\n}\n'));
    expect(body.match(/error\?\.status/g)).toHaveLength(1);
    expect(body).toContain('error?.status === 429');
    // The neutral return is unconditional: nothing between the 429 branch and `success: true`.
    expect(body.trimEnd().endsWith('return { success: true };')).toBe(true);
  });
});
