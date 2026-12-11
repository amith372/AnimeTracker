// Plan 84 (prd/84, signed 2026-12-11): the synthetic-address predicate, and the account class it
// identifies.
//
// **WHY THIS MATTERS MORE THAN A REGEX TEST USUALLY WOULD.** `isSyntheticMalEmail` decides three
// separate things: whether the greeting shows a name, whether the account screen prints a raw
// address a person should never see, and **whether the account is offered a password at all**. Get
// it wrong in the loose direction and a real address is classified as synthetic — hiding a genuine
// email behind "MyAnimeList" and offering a password to an account that already has one. Get it
// wrong in the tight direction and the account class this whole feature exists for is never
// recognised, so the feature silently does not appear. Neither failure throws.
//
// **The pattern's authority is the server, not the client**, and that coupling is the thing a
// regex test cannot see on its own: `mal-oauth-callback`'s `malAccountEmail(malUserId)` is what
// actually mints these addresses. There is no way to import across the client/Deno boundary, so the
// last describe block below reads that function's source and checks the two agree. If the server
// format ever changes, that is the assertion that fails rather than a user discovering it.
//
// Every expected value here is derived from the format `mal-${id}@mal-users.animetracker.app` on
// paper, not from what the implementation returned.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { isSyntheticMalEmail } from '../src/domain/malAccountEmail';
import { resolveDisplayName } from '../src/domain/displayName';

describe('isSyntheticMalEmail accepts exactly what the callback mints', () => {
  it('matches a plain synthetic address', () => {
    expect(isSyntheticMalEmail('mal-123456@mal-users.animetracker.app')).toBe(true);
  });

  it('matches a one-digit and a long id, since MAL ids have no fixed width', () => {
    expect(isSyntheticMalEmail('mal-1@mal-users.animetracker.app')).toBe(true);
    expect(isSyntheticMalEmail('mal-99999999999999@mal-users.animetracker.app')).toBe(true);
  });

  it('ignores case, because nothing guarantees the comparison input is lower-cased', () => {
    expect(isSyntheticMalEmail('MAL-123@MAL-USERS.ANIMETRACKER.APP')).toBe(true);
  });

  it('tolerates surrounding whitespace', () => {
    expect(isSyntheticMalEmail('  mal-123@mal-users.animetracker.app  ')).toBe(true);
  });
});

describe('it rejects everything else, which is the direction that protects a real address', () => {
  it('rejects an ordinary address', () => {
    expect(isSyntheticMalEmail('someone@example.com')).toBe(false);
  });

  // The anchoring cases. A pattern without `^`/`$` would accept all three, and the symptom would be
  // a genuine email hidden behind "MyAnimeList" plus a password offer to an account that has one.
  it('rejects an address that merely CONTAINS the synthetic form', () => {
    expect(isSyntheticMalEmail('x+mal-123@mal-users.animetracker.app')).toBe(false);
    expect(isSyntheticMalEmail('mal-123@mal-users.animetracker.app.evil.com')).toBe(false);
    expect(isSyntheticMalEmail('notmal-123@mal-users.animetracker.app')).toBe(false);
  });

  it('rejects a non-numeric id, which the callback cannot produce', () => {
    expect(isSyntheticMalEmail('mal-abc@mal-users.animetracker.app')).toBe(false);
    expect(isSyntheticMalEmail('mal-@mal-users.animetracker.app')).toBe(false);
  });

  it('rejects a lookalike domain', () => {
    expect(isSyntheticMalEmail('mal-123@mal-users.animetracker.com')).toBe(false);
    expect(isSyntheticMalEmail('mal-123@animetracker.app')).toBe(false);
  });

  // A guest has no address at all, and a guest is a DIFFERENT account class with its own conversion
  // path (signUpWithEmail's anonymous branch, which upgrades the session in place and keeps the
  // library). Returning true here would offer a guest the wrong surface and skip the one that
  // preserves their rows.
  it('treats absent as false, so a guest is never mistaken for a MAL account', () => {
    expect(isSyntheticMalEmail(null)).toBe(false);
    expect(isSyntheticMalEmail(undefined)).toBe(false);
    expect(isSyntheticMalEmail('')).toBe(false);
    expect(isSyntheticMalEmail('   ')).toBe(false);
  });
});

describe('the move out of displayName.ts changed nothing about the greeting', () => {
  // The predicate was a module-private const in displayName.ts until plan 84 step 1. The claim that
  // this was a MOVE and not a rewrite is carried by that file's own 12 tests, which were not
  // touched — these three re-state the part that depends on the predicate, so a future edit to
  // malAccountEmail.ts cannot quietly change what the sidebar greets.
  it('still refuses to greet a synthetic address', () => {
    expect(resolveDisplayName({ isAnonymous: false, email: 'mal-123@mal-users.animetracker.app' })).toBeNull();
  });

  it('still greets a real local part', () => {
    expect(resolveDisplayName({ isAnonymous: false, email: 'ada@example.com' })).toBe('ada');
  });

  it('still calls an anonymous session Guest', () => {
    expect(resolveDisplayName({ isAnonymous: true, email: null })).toBe('Guest');
  });
});

describe('the client pattern agrees with the server that mints the address', () => {
  const callback = readFileSync(
    join(__dirname, '..', 'supabase', 'functions', 'mal-oauth-callback', 'index.ts'),
    'utf8',
  );

  it('finds the server function it is checking against', () => {
    // The vacuity guard: if this template is ever renamed or reformatted, the assertion below would
    // otherwise pass by matching nothing.
    expect(callback).toContain('function malAccountEmail(malUserId: number): string');
  });

  it('accepts an address built the way the server builds it', () => {
    // The template, read out of the server source rather than retyped, with a real id substituted.
    const match = callback.match(/return `(mal-\$\{malUserId\}@[^`]+)`/);
    expect(match).not.toBeNull();
    const built = match![1].replace('${malUserId}', '987654');
    expect(isSyntheticMalEmail(built)).toBe(true);
  });

  it('is spelled in exactly one place on the client', () => {
    // The point of the move (prd/84 q4). Two copies of a pattern that must match the server
    // character for character is the drift this guards, and its only symptom would be the feature
    // quietly not appearing.
    const predicate = readFileSync(join(__dirname, '..', 'src', 'domain', 'malAccountEmail.ts'), 'utf8');
    // Comment lines stripped: this file's own header NAMES the domain in order to explain where the
    // authority for it lives, and that prose is not a second copy of the pattern. Counting raw text
    // would read the explanation as the violation -- the trap this repo has now hit in five files.
    const codeOnly = predicate
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
      .join('\n');
    expect(codeOnly.split('mal-users').length - 1).toBe(1);
  });
});
