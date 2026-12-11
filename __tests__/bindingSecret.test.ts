// Plan 80 step 2 (prd/80): the binding-secret primitive.
//
// **Every expected value here is a published constant, not something this implementation
// produced.** The two digests are the SHA-256 test vectors from FIPS 180-4 / NIST's CAVP examples
// (the empty string, and "abc"), and the lengths come from the byte counts on paper: 32 random
// bytes is 64 hex chars, and a SHA-256 digest is 32 bytes, also 64 hex chars. That matters more
// than usual here — a test that recorded whatever `hashBindingSecret` returned would pass in full
// and still pass if the function were swapped for SHA-1, a truncated digest, or a non-cryptographic
// hash, which is precisely the substitution this file exists to catch.
//
// `_shared/binding.ts` is imported directly rather than read as text: it is plain TypeScript over
// Web Crypto with no Deno-only imports, so it runs under Jest unchanged, the way
// `_shared/discoverRequest.ts`, `_shared/pushTargets.ts` and `_shared/paging.ts` already are.
/// <reference types="node" />
import {
  bindingSecretMatches,
  generateBindingSecret,
  hashBindingSecret,
} from '../supabase/functions/_shared/binding';

// FIPS 180-4 SHA-256 of the empty input.
const SHA256_EMPTY = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
// FIPS 180-4 SHA-256 of "abc".
const SHA256_ABC = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';

describe('hashBindingSecret', () => {
  it('is really SHA-256, against the published empty-input vector', async () => {
    expect(await hashBindingSecret('')).toBe(SHA256_EMPTY);
  });

  it('is really SHA-256, against the published "abc" vector', async () => {
    expect(await hashBindingSecret('abc')).toBe(SHA256_ABC);
  });

  it('is lower-case hex of exactly 32 bytes', async () => {
    const hash = await hashBindingSecret('anything');
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it('is deterministic, which is what makes a stored hash checkable later', async () => {
    expect(await hashBindingSecret('same input')).toBe(await hashBindingSecret('same input'));
  });

  it('separates inputs that differ by one character', async () => {
    expect(await hashBindingSecret('secret-a')).not.toBe(await hashBindingSecret('secret-b'));
  });
});

describe('generateBindingSecret', () => {
  it('returns 32 bytes as 64 lower-case hex chars', () => {
    expect(generateBindingSecret()).toMatch(/^[0-9a-f]{64}$/);
  });

  // Not a randomness test — it cannot be one — but it does catch a constant, a counter, or a
  // secret accidentally derived from something stable like a timestamp truncated to seconds.
  it('does not repeat across many calls', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) seen.add(generateBindingSecret());
    expect(seen.size).toBe(500);
  });
});

describe('bindingSecretMatches', () => {
  it('accepts the secret that produced the stored hash', async () => {
    const secret = generateBindingSecret();
    expect(await bindingSecretMatches(secret, await hashBindingSecret(secret))).toBe(true);
  });

  it('rejects a different secret', async () => {
    const stored = await hashBindingSecret(generateBindingSecret());
    expect(await bindingSecretMatches(generateBindingSecret(), stored)).toBe(false);
  });

  // The deploy-window case, and the one a reviewer should care about most: `binding_hash` is a
  // nullable column, so a row written by the pre-plan-80 mal-oauth-start carries no hash. Absence
  // must be a FAILURE. Treating it as "nothing to check" is how this control gets silently
  // disabled for every in-flight row.
  it('rejects a row with no stored hash, rather than waving it through', async () => {
    const secret = generateBindingSecret();
    expect(await bindingSecretMatches(secret, null)).toBe(false);
    expect(await bindingSecretMatches(secret, undefined)).toBe(false);
    expect(await bindingSecretMatches(secret, '')).toBe(false);
  });

  it('rejects a client that presents nothing', async () => {
    const stored = await hashBindingSecret('whatever');
    expect(await bindingSecretMatches(null, stored)).toBe(false);
    expect(await bindingSecretMatches(undefined, stored)).toBe(false);
    expect(await bindingSecretMatches('', stored)).toBe(false);
  });

  // A caller must not be able to pass by handing over the stored hash it somehow read, instead of
  // the secret. The function hashes what it is given, so the hash of a hash will not match.
  it('rejects the stored hash itself being presented as the secret', async () => {
    const secret = generateBindingSecret();
    const stored = await hashBindingSecret(secret);
    expect(await bindingSecretMatches(stored, stored)).toBe(false);
  });

  it('rejects a truncated secret, so a prefix is not enough', async () => {
    const secret = generateBindingSecret();
    const stored = await hashBindingSecret(secret);
    expect(await bindingSecretMatches(secret.slice(0, 63), stored)).toBe(false);
  });
});
