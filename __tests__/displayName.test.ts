// The greeting's resolution order, as plan 31 step 4 left it: email local-part, then "Guest", then
// nothing. Every expectation is derived from those three rules on paper, not from running the
// implementation.
//
// **The MAL username is gone from this resolver**, and half of this file is about that. It used to
// win outright, read from `user_metadata.mal_username`; MAL §3(c) puts that field inside the
// server-side-storage inventory (`CLAUDE.md` guardrail #6, `prd/15-server-side-storage.md`), so
// plan 31 step 4 stopped storing it in mal-oauth-callback and stopped reading it here in the same
// step. The source assertions at the bottom are what keep both halves true, because a greeting is
// exactly the kind of cosmetic feature a later sitting would happily re-add.
import { readFileSync } from 'fs';
import { join } from 'path';
import { resolveDisplayName } from '../src/domain/displayName';

const none = { isAnonymous: false, email: null };

describe('resolveDisplayName', () => {
  it('uses the email local-part for a real account', () => {
    expect(resolveDisplayName({ ...none, email: 'amith9435@gmail.com' })).toBe('amith9435');
  });

  // The whole point of that carve-out: this address is a placeholder minted by mal-oauth-callback
  // because MAL exposes no email. Showing it would be worse than showing nothing.
  it('never shows the synthetic MAL placeholder address', () => {
    expect(resolveDisplayName({ ...none, email: 'mal-123456@mal-users.animetracker.app' })).toBeNull();
  });

  // This is the account class the step changed. Before plan 31 step 4 a MAL-created account was
  // greeted by its stored MAL username; now its only address is the synthetic placeholder, so
  // there is no honest name and the sidebar falls back to "Welcome back" — the same path already
  // shipped for accounts that linked MAL before 2026-10-14 and never had a username stored.
  it('returns null for a MAL-created account, which is now every one of them', () => {
    expect(resolveDisplayName({ isAnonymous: false, email: 'mal-999@mal-users.animetracker.app' })).toBeNull();
  });

  it('still says "Guest" for an anonymous session carrying that placeholder', () => {
    expect(resolveDisplayName({ isAnonymous: true, email: 'mal-999@mal-users.animetracker.app' })).toBe('Guest');
  });

  it('says "Guest" for a plain anonymous session', () => {
    expect(resolveDisplayName({ isAnonymous: true, email: null })).toBe('Guest');
  });

  // Settled 2026-10-14 the other way round: a guest who had linked MAL was greeted by name, on the
  // ground that of two true answers the name is the informative one. Plan 31 step 4 removed the
  // name rather than the preference, so "Guest" is the only true answer left — and note that the
  // input below is *byte-identical* to the plain-guest case above, deliberately: a linked guest has
  // no email either, so with the username gone this function can no longer tell the two apart.
  // That is the behaviour change, stated as a case rather than left to be rediscovered.
  it('cannot distinguish a guest who linked MAL from any other guest', () => {
    expect(resolveDisplayName({ isAnonymous: true, email: null })).toBe('Guest');
  });

  // Not "Guest": that would be a lie about a permanent account. The caller renders "Welcome back".
  it('returns null for a real account with no usable name', () => {
    expect(resolveDisplayName(none)).toBeNull();
  });

  it('treats blank and whitespace-only values as absent', () => {
    expect(resolveDisplayName({ isAnonymous: true, email: '  ' })).toBe('Guest');
    expect(resolveDisplayName({ ...none, email: '   ' })).toBeNull();
    expect(resolveDisplayName({ ...none, email: '@nolocal.com' })).toBeNull();
  });

  it('trims a padded address rather than rendering the padding', () => {
    expect(resolveDisplayName({ ...none, email: '  amith372@gmail.com  ' })).toBe('amith372');
  });
});

// Source-level, like __tests__/tasteProfileFunction.test.ts: a unit test on a pure function cannot
// see a field being written to `user_metadata` or read back out of a session, and those two writes
// are the actual subject of plan 31 step 4.
describe('nothing stores or reads a MAL username any more (MAL §3(c), plan 31 step 4)', () => {
  function source(...parts: string[]): string {
    return readFileSync(join(__dirname, '..', ...parts), 'utf8');
  }

  const callback = source('supabase', 'functions', 'mal-oauth-callback', 'index.ts');

  it('mal-oauth-callback asks MAL for the id alone, so no username ever arrives', () => {
    expect(callback).toContain("fields: 'id'");
    expect(callback).not.toContain("fields: 'id,name'");
    // The DTO is the second half of that: a `name` in the type is an invitation to use one.
    expect(callback).not.toContain('name?: string');
  });

  it('mal-oauth-callback writes the username nowhere, and nulls it where it may already be', () => {
    // Null is the clear: Supabase merges `user_metadata` keys and drops a key whose value is null,
    // which is how accounts that linked MAL before this step lose the stored value with no
    // migration. If this ever becomes a plain omission, existing accounts keep the field forever.
    expect(callback).toContain('mal_username: null');
    expect(callback).not.toContain('mal_username: malUsername');
    // **This line used to pin `mal_user_id: me.id` as the field that "makes Continue with
    // MyAnimeList idempotent", and plan 52 step 4 inverted it** (prd/38 q4, option 1): the claim was
    // false — `mal_accounts.mal_user_id`'s unique constraint is what does that — and the field was
    // written in four places and read in none, so it is a MAL identity field inside §3(c)'s scope
    // with no function. It is null-cleared now, by the same mechanism as the username beside it.
    // The identifier's *table* column stays and is pinned where it belongs, in
    // __tests__/malAccountResolution.test.ts.
    expect(callback).not.toContain('user_metadata: { mal_user_id: me.id');
  });

  it('the greeting reads no user_metadata at all, so a stale session cannot paint one', () => {
    const hook = source('src', 'account', 'displayName.ts');
    const resolver = source('src', 'domain', 'displayName.ts');
    expect(hook).not.toContain('user_metadata.mal_username');
    expect(hook).not.toMatch(/user_metadata as/);
    expect(hook).not.toContain('malUsername');
    // The comments in both files say `mal_username`, which is the point of them; what must be
    // absent is any code that touches it.
    expect(resolver).not.toContain('input.malUsername');
    expect(resolver).not.toContain('malUsername:');
  });
});
