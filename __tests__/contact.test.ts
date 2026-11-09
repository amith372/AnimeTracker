// What plan 32 decided about where a contact address may appear, in executable form.
//
// prd/16-abuse-reporting.md, step 1 decision 1: MAL §4(c) wants "a resource for users of Your
// Applications to report abuse", and the user's answer was that **no address of theirs goes on a
// public route**. So the app has two kinds of surface and they are not interchangeable:
//
//   - **Behind a session** — app/onboarding/account.tsx and app/onboarding/privacy.tsx — carries
//     REPORT_EMAIL. Only someone who already has an account in this app can read it.
//   - **Public** — app/s/[slug].tsx, served to anyone holding a share URL with no session and no
//     account — carries REPOSITORY_URL and no address at any point.
//
// **Why this is a test and not just a comment.** Every other part of plan 32 fails loudly: a
// missing section is visible on the screen the check opens. The one thing that fails *silently* is
// a later edit adding a helpful "questions? email ..." line to the share page, which looks like an
// improvement, breaks the only decision the user made about their own exposure, and would be caught
// by nobody. These assertions are written from the PRD rather than from what the implementation
// produced, per this repo's standing rule.
/// <reference types="node" />
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { REPORT_EMAIL, REPOSITORY_URL } from '@/domain/contact';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const ACCOUNT_SCREEN = 'app/onboarding/account.tsx';
const PRIVACY_SCREEN = 'app/onboarding/privacy.tsx';
const SHARE_PAGE = 'app/s/[slug].tsx';

const authGated = [ACCOUNT_SCREEN, PRIVACY_SCREEN];

describe('the two constants', () => {
  it('REPORT_EMAIL is an address and not a placeholder', () => {
    // Derived on paper from what the constant is for: a string a human can read off a screen and
    // type into their mail client. The shape check is deliberately loose -- this is not an email
    // validator, it is a guard against the file landing with `<contact email>` still in it, which
    // is exactly the state docs/research/mal-4b-notice.md is in by design and this file must not be.
    expect(REPORT_EMAIL).toMatch(/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/);
  });

  it('REPOSITORY_URL is the public repository, over https', () => {
    // https rather than http because it is rendered for a stranger to copy, and the repo path
    // because what makes this an acceptable answer to decision 1 is that it is already public --
    // any other URL would be a different decision.
    expect(REPOSITORY_URL).toBe('https://github.com/amith372/AnimeTracker');
  });

  it('they are different kinds of thing, so neither can be swapped for the other', () => {
    expect(REPOSITORY_URL).not.toContain('@');
    expect(REPORT_EMAIL).not.toContain('http');
  });
});

describe('decision 1 — the address stays off every public route', () => {
  it('REPORT_EMAIL appears nowhere in the share page', () => {
    // The load-bearing assertion of this file. app/s/ is the whole of what an unauthenticated
    // stranger is served, so the address being absent from it *is* the decision.
    expect(read(SHARE_PAGE)).not.toContain(REPORT_EMAIL);
  });

  it('REPORT_EMAIL appears nowhere else under app/s/ either, including files added later', () => {
    // Written as a directory sweep rather than a check of the one known file, because the failure
    // this guards against is a *new* route under app/s/ -- a second public page would otherwise be
    // outside the assertion above while being exactly as public.
    const dir = join(repoRoot, 'app', 's');
    const files = require('fs').readdirSync(dir, { withFileTypes: true }) as Array<{ name: string; isFile: () => boolean }>;
    const sources = files.filter((f) => f.isFile() && /\.(ts|tsx)$/.test(f.name));
    expect(sources.length).toBeGreaterThan(0); // the sweep is worthless if it sweeps nothing
    for (const file of sources) {
      expect(readFileSync(join(dir, file.name), 'utf8')).not.toContain(REPORT_EMAIL);
    }
  });

  it('the share page offers the repository instead, so the stranger has some route', () => {
    // Decision 1 removed something from this page; this is the half that put something back. A
    // public page with neither an address nor a repository link would satisfy the assertion above
    // and fail §4(c) entirely.
    expect(read(SHARE_PAGE)).toContain('REPOSITORY_URL');
  });
});

describe('the auth-gated surfaces carry the address, from the one constant', () => {
  it.each(authGated)('%s renders REPORT_EMAIL', (rel) => {
    const source = read(rel);
    expect(source).toContain("from '@/domain/contact'");
    expect(source).toContain('REPORT_EMAIL');
  });

  it.each(authGated)('%s does not inline the address as a literal', (rel) => {
    // Success criterion 3: one constant, not three literals that drift. A screen holding its own
    // copy would keep passing the test above while being the thing that breaks when the address
    // changes.
    expect(read(rel)).not.toContain(REPORT_EMAIL);
  });
});

describe('decision 4 — visible text, never a mailto:', () => {
  // Asserted against the two constructs that actually *make* a mailto link rather than against the
  // word, which was this file's first attempt and was wrong: all three surfaces carry comments
  // explaining why there is no mailto, and a bare substring check fails on the explanation. The
  // narrower patterns cannot match prose, because prose does not contain `href=` or `openURL(`.
  const MAILTO_HREF = /href=\{?\s*[`'"]mailto:/;
  const MAILTO_OPEN = /openURL\(\s*[`'"]mailto:/;

  it.each([...authGated, SHARE_PAGE])('%s renders no mailto: href and opens no mailto: URL', (rel) => {
    // A mailto: answers a device with no registered mail client by doing nothing at all, leaving
    // the user with neither a working link nor an address to copy. The three surfaces render the
    // address (or the URL) as selectable text instead.
    const source = read(rel);
    expect(source).not.toMatch(MAILTO_HREF);
    expect(source).not.toMatch(MAILTO_OPEN);
  });
});

describe('the attribution comment, corrected in the same step', () => {
  it('no longer claims the agreement obliges the attribution', () => {
    // plan 32 step 2 picked this up on the way past: src/components/MalAttribution.tsx was the last
    // place in the codebase asserting the pre-2026-11-08 reading. No clause requires attribution --
    // §3(a)(xiii) is a restriction on Company Marks that permits it -- and guardrail #4 was
    // corrected to say so while this comment was missed.
    // The claim, not the word: the corrected comment *quotes* the old "obliges us" in order to say
    // it was wrong, so a ban on the word fails on the correction itself. What must be gone is the
    // assertion -- the agreement obliging us to show the line.
    const source = read('src/components/MalAttribution.tsx');
    expect(source).not.toMatch(/\bobliges us to show\b/);
    expect(source).toMatch(/by choice, not by obligation/i);
    expect(source).toMatch(/no clause requires attribution/i);
  });
});

describe('the files this plan touches all exist', () => {
  it.each([...authGated, SHARE_PAGE, 'src/domain/contact.ts'])('%s', (rel) => {
    // A renamed route would otherwise turn every assertion above into a thrown ENOENT rather than
    // a legible failure.
    expect(existsSync(join(repoRoot, rel))).toBe(true);
  });
});
