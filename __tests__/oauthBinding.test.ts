// Plan 80 step 5 (prd/80, signed 2026-12-11): the MAL OAuth flows are bound to the client that
// started them.
//
// **THE DEFECT, because every assertion here is shaped by it.** `mal-oauth-start` stored `user_id`
// with the `state`, and `mal-oauth-callback` wrote `mal_accounts` for that `user_id` on behalf of
// **whoever completed MAL's consent screen**. So an attacker could start "link MAL" on their own
// account, send the authorize URL to someone else, and have that person's MAL tokens land on the
// attacker's row — after which `mal-import` reads the victim's list and `mal-push` writes to it.
// The sign-in variant had the mirror defect (login CSRF): complete consent with your own MAL
// account, send the `handoff=` redirect on, and the recipient is silently signed in to your account
// and files their watch history into it.
//
// The fix is a second credential held by the client and never stored in recoverable form, plus —
// for the link variant — a session check. **Neither is redundant and this file pins both**: the
// secret proves "same client" and cannot prove "right account"; `auth.uid()` proves "right account"
// and cannot prove "this is the flow you started", which is the whole of the old defect.
//
// ⚠️ **WHAT A GREEN RUN DOES NOT PROVE.** These are source-shape assertions over Deno functions
// that cannot be executed here (no Docker, no staging database — see CLAUDE.md). They prove the
// checks are *written* and wired in the right order. They do not prove the deployed functions
// behave this way, and they cannot reach prd/80 q1's **accepted residual risk** at all: an attacker
// holding the secret for their own flow legitimately can still capture the tokens of someone who
// has never linked MAL in this app. That is a decision, not a bug, and no test can close it.
//
// The binding primitive's own behaviour is tested for real in `__tests__/bindingSecret.test.ts`
// (published FIPS vectors, not values read off the implementation), and the table's privileges in
// `__tests__/pendingLinkTable.test.ts`. **`__tests__/clientGrants.test.ts` already covers the new
// table without being extended** — its census names every client-reachable relation, so a grant on
// `mal_pending_links` turns it red; that was verified by mutation rather than assumed.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (...parts: string[]): string => readFileSync(join(repoRoot, ...parts), 'utf8');

const start = read('supabase', 'functions', 'mal-oauth-start', 'index.ts');
const callback = read('supabase', 'functions', 'mal-oauth-callback', 'index.ts');
const finalize = read('supabase', 'functions', 'mal-oauth-finalize', 'index.ts');
const exchange = read('supabase', 'functions', 'mal-session-exchange', 'index.ts');
const binding = read('supabase', 'functions', '_shared', 'binding.ts');
const nativeStore = read('src', 'account', 'bindingSecretStore.ts');
const webStore = read('src', 'account', 'bindingSecretStore.web.ts');
const edgeFunctions = read('src', 'api', 'edgeFunctions.ts');

/** Source with `//` comments stripped, so prose describing a hazard is never read as the code. */
const code = (text: string): string =>
  text
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
    .join('\n');

describe('mal-oauth-start mints the secret and keeps only its hash', () => {
  it('generates a secret and stores the hash, never the secret', () => {
    expect(code(start)).toContain('generateBindingSecret()');
    expect(code(start)).toContain('hashBindingSecret(bindingSecret)');
    expect(code(start)).toContain('binding_hash: bindingHash');
    // The row must never carry the plain secret under any column name.
    expect(code(start)).not.toMatch(/binding_secret\s*:/);
    expect(code(start)).not.toMatch(/:\s*bindingSecret\b/);
  });

  it('returns the secret in the response body', () => {
    expect(code(start)).toMatch(/jsonResponse\(\{\s*url: authorizeUrl,\s*bindingSecret\s*\}\)/);
  });

  // The one place it must never go. A secret in the authorize URL would reach MAL, the browser's
  // history and every access log on the way, which defeats the entire mechanism.
  it('never puts the secret in the authorize URL', () => {
    const buildCall = code(start).slice(code(start).indexOf('buildAuthorizeUrl({'));
    expect(buildCall.slice(0, buildCall.indexOf('}'))).not.toContain('bindingSecret');
  });
});

describe('mal-oauth-callback stages the link instead of granting it', () => {
  it('writes the pending row with the session row’s hash', () => {
    expect(code(callback)).toContain("from('mal_pending_links').insert({");
    expect(code(callback)).toContain('binding_hash: session.binding_hash');
  });

  it('hands back a finalize code rather than claiming the link is done', () => {
    expect(code(callback)).toContain('finalize=${finalizeCode}');
    expect(code(callback)).toContain("webFinish({ finalize: finalizeCode }");
    // The old success shape must be gone from what this function *emits*.
    expect(code(callback)).not.toContain("redirect('animetracker://auth?linked=1')");
    expect(code(callback)).not.toContain("webFinish({ linked: '1' }");
  });

  // The heart of it: exactly one mal_accounts upsert survives here, and it is the sign-in
  // variant's. A second would mean the link variant still writes the link itself.
  it('writes mal_accounts exactly once, for the sign-in variant only', () => {
    const upserts = code(callback).match(/from\('mal_accounts'\)\.upsert\(/g) ?? [];
    expect(upserts).toHaveLength(1);
    const upsert = code(callback).slice(code(callback).indexOf("from('mal_accounts').upsert("));
    expect(upsert.slice(0, 200)).toContain('user_id: resolvedUserId');
    // `session.user_id` is the LINK variant's owner. It may still appear in this file — the pending
    // insert legitimately uses it — but never as the owner of a mal_accounts row.
    expect(upsert.slice(0, 200)).not.toContain('session.user_id');
  });

  it('binds the sign-in variant’s handoff row too', () => {
    const handoff = code(callback).slice(code(callback).indexOf("from('mal_session_handoffs')"));
    expect(handoff.slice(0, 300)).toContain('binding_hash: session.binding_hash');
  });
});

describe('mal-oauth-finalize requires the secret AND the session', () => {
  it('refuses an unauthenticated caller', () => {
    expect(code(finalize)).toContain('getRequestUserId(req)');
    expect(code(finalize)).toMatch(/if \(!userId\) return jsonResponse\([^)]*401\)/);
  });

  // `user_id` inside the claim's own conditions is what stops a caller with a valid session for the
  // WRONG account from claiming the row at all — not merely from spending it.
  it('claims the row atomically, scoped to the caller’s own account', () => {
    const claim = code(finalize).slice(
      code(finalize).indexOf("from('mal_pending_links')"),
      code(finalize).indexOf('.select('),
    );
    expect(claim).toContain('.update({ used: true })');
    expect(claim).toContain('.eq(\'code\', finalizeCode)');
    expect(claim).toContain(".eq('user_id', userId)");
    expect(claim).toContain(".eq('used', false)");
    expect(claim).toContain(".gt('expires_at'");
    // Exactly one row is the success test — not a truthiness check, since `[]` is truthy and would
    // read a lost race as a win.
    expect(code(finalize)).toContain('claimed.length !== 1');
  });

  it('checks the binding secret before writing anything', () => {
    const source = code(finalize);
    const check = source.indexOf('bindingSecretMatches(');
    const write = source.indexOf("from('mal_accounts').upsert(");
    expect(check).toBeGreaterThan(-1);
    expect(write).toBeGreaterThan(check);
  });

  // prd/80 q1(a): the only part of the design that notices a MAL identity already belonging to
  // somebody else, and the only mitigation for the residual attack.
  it('refuses when the MAL identity belongs to a different account', () => {
    expect(code(finalize)).toContain(".eq('mal_user_id', pending.mal_user_id)");
    expect(code(finalize)).toMatch(/owner\.user_id !== userId/);
    // A read failure must throw rather than be read as "not linked", which would turn a transient
    // Postgres error into the permission this check exists to withhold.
    expect(code(finalize)).toContain('if (ownerError) throw ownerError;');
  });

  // One sentence for every refusal: "wrong secret" vs "wrong account" vs "already claimed" is an
  // oracle for anyone probing the endpoint, and none of the distinctions helps the real user.
  it('gives every refusal the same sentence', () => {
    const refusals = code(finalize).match(/jsonResponse\(\{ error: REFUSED \}, 400\)/g) ?? [];
    expect(refusals.length).toBeGreaterThanOrEqual(3);
  });

  it('returns nothing about the MAL identity', () => {
    const success = code(finalize).slice(code(finalize).indexOf('jsonResponse({ linked'));
    expect(success.slice(0, 120)).not.toContain('mal_user_id');
  });
});

describe('mal-session-exchange is the sign-in variant’s finalize', () => {
  it('requires a binding secret in the request', () => {
    expect(code(exchange)).toContain('const { code, bindingSecret } = await req.json();');
    expect(code(exchange)).toMatch(/typeof bindingSecret !== 'string'/);
  });

  it('reads the stored hash and checks it before minting a session', () => {
    const source = code(exchange);
    expect(source).toContain(".select('user_id, binding_hash')");
    const check = source.indexOf('bindingSecretMatches(');
    const mint = source.indexOf('generateLink({');
    expect(check).toBeGreaterThan(-1);
    expect(mint).toBeGreaterThan(check);
  });
});

describe('the secret never becomes durable client storage', () => {
  it('keeps it in module memory on native', () => {
    expect(code(nativeStore)).toMatch(/let pendingSecret: string \| null = null/);
    expect(code(nativeStore)).not.toContain('AsyncStorage');
  });

  it('keeps it in sessionStorage on web, never localStorage', () => {
    expect(code(webStore)).toContain('window.sessionStorage');
    expect(code(webStore)).not.toContain('localStorage');
    expect(code(webStore)).not.toContain('AsyncStorage');
  });

  // Reading clears it in both halves, so "one secret, one attempt" is structural rather than
  // something each caller has to remember.
  it('clears on read in both halves', () => {
    expect(code(nativeStore)).toContain('pendingSecret = null;');
    expect(code(webStore)).toContain('removeItem(KEY)');
  });

  // The persisted-query allowlist is the other place a value can quietly reach disk.
  it('is not in the persisted query allowlist', () => {
    expect(read('src', 'domain', 'persistedQueries.ts')).not.toContain('binding');
  });
});

describe('the client passes the secret to both finalize steps', () => {
  it('threads it through edgeFunctions', () => {
    expect(code(edgeFunctions)).toContain("invoke('mal-oauth-finalize', { finalizeCode, bindingSecret })");
    expect(code(edgeFunctions)).toContain("invoke('mal-session-exchange', { code, bindingSecret })");
  });

  // Both platforms store it at start and spend it at finish. A platform that stored it and never
  // sent it would fail every link; one that sent it without storing could not compile.
  it('remembers it at start and takes it at finish on both platforms', () => {
    for (const repo of ['malLinkRepository.ts', 'malLinkRepository.web.ts']) {
      const source = code(read('src', 'account', repo));
      expect(source).toContain('rememberBindingSecret(bindingSecret)');
    }
    expect(code(read('app', 'auth.tsx'))).toContain('takeBindingSecret()');
    expect(code(read('src', 'account', 'malLinkRepository.web.ts'))).toContain('takeBindingSecret()');
  });

  // A failed native finalize reaches the user only because the account screen seeds its message
  // from this exact param name. A rename on one side alone would make a failed link look silent.
  it('uses a param name the account screen actually reads', () => {
    expect(code(read('app', 'auth.tsx'))).toContain('params.linkError =');
    expect(code(read('app', 'onboarding', 'account.tsx'))).toContain('linkError');
  });
});

describe('the primitive stores a hash and not the secret', () => {
  it('hashes with SHA-256 and exports no reversal', () => {
    expect(code(binding)).toContain("crypto.subtle.digest('SHA-256'");
    expect(code(binding)).toContain('crypto.getRandomValues');
    expect(code(binding)).not.toContain('Math.random');
  });

  it('treats an absent stored hash as a failure', () => {
    expect(code(binding)).toContain('if (!presented || !storedHash) return false;');
  });
});
