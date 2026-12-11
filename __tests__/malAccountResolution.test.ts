// Plan 52 steps 2, 3 and 4 — the resolution order in mal-oauth-callback's sign-in variant (prd/38
// q6, option 1), the wording its failures are allowed to use (criterion 3), and which MAL identity
// fields it may keep in `user_metadata` (q4, option 1), all asserted over source text.
//
// Why source text and not an import: the function is Deno, calls a real Postgres and a real auth
// server, and cannot be imported under `jest-expo`. That is the same constraint
// __tests__/deleteAccount.test.ts, __tests__/tasteProfileFunction.test.ts and
// __tests__/sharedLibraryFunction.test.ts work under, and this file follows them.
//
// What it has to catch is specifically the regression that would be silent. The defect plan 52
// fixed was not a crash: `mal_refresh_token_if_needed` deletes the `mal_accounts` row when MAL
// refuses a refresh token, MAL's refresh tokens last a month, and with that row as the *only*
// resolution key the next "Continue with MyAnimeList" hit a hard 422 on the duplicate synthetic
// email and the account became unreachable. A later edit that narrowed resolution back to one
// lookup would restore that, pass every other test in the suite, and show nothing until someone
// was locked out of their own library a month later. prd/38 success criterion 5 asks for exactly
// this test, and nothing reachable from Jest can assert it any other way.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const source = readFileSync(
  join(__dirname, '..', 'supabase', 'functions', 'mal-oauth-callback', 'index.ts'),
  'utf8',
);

// ⚠️ **Plan 80 step 5 split this pair across two files, and that is why there are two sources.**
// `mal-oauth-callback` used to hold BOTH variants' `mal_accounts` upsert and BOTH metadata clears.
// It no longer writes `mal_accounts` for the *link* variant at all: that variant now stages tokens
// in `mal_pending_links` and `mal-oauth-finalize` commits them, because granting the link to
// whoever completed MAL's consent screen was the vulnerability prd/80 fixes. The two claims below
// are unchanged in substance — "the clear happens on every link or sign-in" and "the column that
// does the work stays" — but each is now satisfied by one write in each file, so counting within a
// single file would read the move as a deletion.
const finalizeSource = readFileSync(
  join(__dirname, '..', 'supabase', 'functions', 'mal-oauth-finalize', 'index.ts'),
  'utf8',
);
/** Both halves of the flow that commits a MAL identity, for the two cross-file counts below. */
const bothSources = [source, finalizeSource];

/**
 * Where a snippet first appears inside a given slice of the file.
 *
 * It takes the haystack explicitly because the first version of this file did not, and **two of its
 * assertions passed for the wrong reason**: `findUserIdByEmail` appears in its own declaration near
 * the top of the file, long before the handler, so "the fallback is consulted before `createUser`"
 * was satisfied by the declaration's position no matter what the sign-in branch actually did. Order
 * assertions have to be made inside the branch that does the resolving.
 */
function positionIn(haystack: string, snippet: string): number {
  const at = haystack.indexOf(snippet);
  expect(at).toBeGreaterThan(-1);
  return at;
}

/** The sign-in variant alone — from its own header comment to the handoff code it ends with. */
const signInBranch = source.slice(
  positionIn(source, '// Sign-in variant'),
  positionIn(source, 'const handoffCode'),
);

/** The scan helper's body alone, so an assertion about its error handling cannot be satisfied by
 * some unrelated `throw` elsewhere in the file. */
const scanHelper = source.slice(
  positionIn(source, 'async function findUserIdByEmail'),
  positionIn(source, 'Deno.serve'),
);

describe('mal-oauth-callback account resolution', () => {
  // Mutation that must fail this and only this: delete the findUserIdByEmail call from the sign-in
  // variant, leaving the mal_accounts lookup as the only key — i.e. the pre-plan-52 code.
  test('the synthetic email is a resolution key, consulted before any account is created', () => {
    // The *call* spellings, not the bare identifiers: the branch's own header comment names
    // `createUser` while explaining the 422, and matching that comment made this assertion pass
    // while measuring nothing. Same reason as positionIn's note above.
    expect(positionIn(signInBranch, 'await findUserIdByEmail(')).toBeLessThan(
      positionIn(signInBranch, 'admin.createUser({'),
    );
  });

  // Mutation that must fail this and only this: remove the mal_accounts lookup, so every sign-in
  // scans the users table. That would still work, which is why only a test can object: it throws
  // away an indexed single-row read in favour of a full scan on the hot path.
  test('the mal_accounts row is still the first key, ahead of the scan', () => {
    const fastPath = positionIn(signInBranch, ".eq('mal_user_id', me.id)");
    const scan = signInBranch.indexOf('await findUserIdByEmail(');
    // Whether the scan exists at all is the *previous* test's assertion, not this one's. Measuring
    // against it unconditionally made removing the fallback fail both tests, and the standing bar
    // is that each mutation fails its own case and no other — so when the scan is gone this test
    // still has something true to say and says it: the fast path precedes account creation.
    expect(fastPath).toBeLessThan(scan === -1 ? positionIn(signInBranch, 'admin.createUser({') : scan);
  });

  // Mutation that must fail this and only this: `if (error) throw error` → `if (error) return null`
  // (or a `.catch(() => null)` around the call). That reads a transient auth-server failure as
  // "no such account", creates a second one, and hands back the 422 lockout this plan removed.
  test('a listUsers failure is thrown, never read as "no such user"', () => {
    const scan = scanHelper;
    expect(scan).toContain('listUsers');
    expect(scan).toContain('if (error) throw error;');
    // The two ways the error could be swallowed instead.
    expect(scan).not.toContain('return null;\n  }\n  const users');
    expect(scan).not.toMatch(/\.catch\(/);
  });

  // Mutation that must fail this and only this: inline the address at the createUser call again,
  // as it was before plan 52 gave it a second caller. Two spellings of a key that must match
  // exactly is the drift this pins — and its only symptom would be the lockout itself.
  test('the synthetic address is spelled in exactly one place', () => {
    const occurrences = source.split('@mal-users.animetracker.app').length - 1;
    expect(occurrences).toBe(1);
  });

  // Not a mutation test: a standing bound. An unbounded scan inside a function that must answer
  // within Supabase's 150-second request idle timeout is a 504 with an empty body, which
  // functions.invoke() surfaces as a null-data error rather than throwing.
  test('the scan is bounded', () => {
    expect(source).toContain('MAX_USER_PAGES');
    expect(source).toMatch(/page <= MAX_USER_PAGES/);
  });
});

/**
 * Every argument handed to `finishError(...)`, read by matching parentheses rather than by regex.
 *
 * It exists because criterion 3 is a claim about *what reaches the user*, and `finishError`'s
 * argument is that text: the message rides the redirect as a URL parameter, app/auth.tsx forwards
 * it to the login screen, and login.tsx renders it verbatim. A regex over the file would be
 * satisfied by the arrow function's own declaration (`const finishError = (message: string) =>`),
 * which is the same way-of-passing-for-nothing this file's positionIn note already records.
 */
function finishErrorArguments(haystack: string): string[] {
  const call = 'finishError(';
  const args: string[] = [];
  for (let from = 0; ; ) {
    const at = haystack.indexOf(call, from);
    if (at === -1) break;
    let depth = 0;
    let i = at + call.length - 1;
    for (; i < haystack.length; i++) {
      if (haystack[i] === '(') depth++;
      else if (haystack[i] === ')' && --depth === 0) break;
    }
    args.push(haystack.slice(at + call.length, i));
    from = i + 1;
  }
  return args;
}

/**
 * The *values* a `finishError(...)` argument can produce, with any ternary condition dropped.
 *
 * The condition is allowed to mention `malError` — telling MAL's decline code apart from its other
 * codes is the whole of the mapping this step added. What must never mention it, or an error's
 * `message`, is the text that comes out the other side, so the test measures the branches and not
 * the question.
 */
function finishErrorValues(haystack: string): string[] {
  return finishErrorArguments(haystack).flatMap((arg) => {
    // A real ternary only: `??` is two question marks and `?.` is a property access, and treating
    // either as a condition would hand the test half an expression to judge.
    const condition = arg.search(/(?<!\?)\?(?![?.])/);
    const produced = condition === -1 ? arg : arg.slice(condition + 1);
    return produced.split(':').map((value) => value.trim());
  });
}

/** The two sentences, as the function spells them — the right-hand sides of both ternaries. */
function sentenceLiterals(haystack: string): string[] {
  return (haystack.match(/'[A-Z][^']*\.'/g) ?? []).map((q) => q.slice(1, -1));
}

describe('mal-oauth-callback failure wording', () => {
  // Mutation that must fail this and only this: restore the pre-plan-52-step-3 catch,
  // `catch (e) { return finishError(e instanceof Error ? e.message : '…') }`. That is how a
  // PostgREST sentence — "new row violates row-level security policy for table \"mal_accounts\"" —
  // reached the login screen, and it is the one failure path in the app that bypasses
  // src/repositories/errorMessage.ts, because a URL parameter never meets userFacingMessage().
  test('no failure hands the user text it did not write', () => {
    const values = finishErrorValues(source);
    // Two at the very least, because the function has two failure exits: the decline-or-no-code
    // return and the catch-all. The bound is derived from those, not counted off the file — a
    // tighter number would make this case fail for mutations that are another test's business.
    expect(values.length).toBeGreaterThanOrEqual(2);
    for (const value of values) {
      // The three shapes that mean "something else wrote this": an error's own message, the
      // vendor's error parameter, and the shared describeError() helper.
      expect(value).not.toMatch(/\.message|instanceof Error|describeError|malError/);
      // What is left has to be one of the two named sentences or a literal — never a free variable
      // carrying who-knows-what.
      if (!value.startsWith("'")) {
        expect(['failedSentence', 'cancelledSentence']).toContain(value);
      }
    }
  });

  // Mutation that must fail this and only this: collapse the mapping to
  // `finishError(cancelledSentence)`. MAL answers `access_denied` when the user presses Deny, and
  // every other code it can send means something went wrong rather than that they changed their
  // mind — so reading them all as "cancelled" tells the user the opposite of what happened.
  test("MAL's own error code is mapped rather than forwarded, and the decline is told apart", () => {
    expect(source).toContain("malError === 'access_denied'");
    // The forwarding spelling this step removed, in both the forms it could come back as.
    expect(source).not.toContain('finishError(malError');
    expect(source).not.toContain('malError ??');
  });

  // Mutation that must fail this and only this: make both sentences one string. The function serves
  // two flows — `session.user_id` is set by the linking variant only — and "couldn't sign in" shown
  // to someone who is already signed in and pressed Link is a sentence about a different app.
  test('the two flows get their own sentences', () => {
    const sentences = sentenceLiterals(source);
    expect(new Set(sentences).size).toBe(sentences.length);
    expect(source).toMatch(/const failedSentence = session\.user_id/);
    expect(source).toMatch(/const cancelledSentence = session\.user_id/);
  });

  // Not a mutation test: a standing bar on the prose. Every sentence this function can show ends in
  // a full stop and carries none of the giveaways that mark developer text — which is the test that
  // would still object if someone "helpfully" passed a backend string through a variable named like
  // a sentence.
  test('the sentences read as sentences', () => {
    const sentences = sentenceLiterals(source);
    expect(sentences.length).toBeGreaterThanOrEqual(4);
    for (const sentence of sentences) {
      expect(sentence).toMatch(/\.$/);
      expect(sentence).not.toMatch(/JWT|PGRST|policy|violates|HTTP|null value|undefined|row-level/i);
    }
  });

  // prd/38 constraint 6, in the one place it could be broken by accident: the honest reflex when a
  // message stops reaching the user is to log it instead, and the MAL id travelling through this
  // function is inside CLAUDE.md guardrail #6's scope. The cost — a failure whose cause is not
  // recoverable afterwards — was accepted when the constraint was signed.
  test('nothing is printed in exchange', () => {
    expect(source).not.toMatch(/console\./);
  });
});

/**
 * Every `user_metadata: { … }` object the function writes, as source text.
 *
 * It exists because the claim under test is about *where* the MAL id may live: the `mal_accounts`
 * column is load-bearing and must stay, and the `user_metadata` copy had to go, so an assertion
 * over the whole file would have to say both things about one spelling. These are the metadata
 * writes alone.
 */
function metadataWrites(haystack: string): string[] {
  return haystack.match(/user_metadata: \{[^}]*\}/g) ?? [];
}

describe('the MAL identifier is kept where it does something (prd/38 q4, plan 52 step 4)', () => {
  // Two mutations must fail this, and nothing else in this file: putting `mal_user_id: me.id` back
  // into either payload (the pre-step-4 code — a MAL identity field held server-side inside MAL
  // §3(c)'s scope, CLAUDE.md guardrail #6, that nothing in this repo reads), and turning either
  // clear into a plain omission. **They are one claim and so they are one test**: a write that
  // stores nothing is only worth keeping because null is the clear, and splitting them made each
  // mutation fail both halves for the same reason.
  //
  // Supabase merges the keys handed to `updateUserById` and drops any whose value is null, so these
  // two writes are what empty the accounts that linked MAL before 2026-11-22. An omission would
  // leave the field on every one of them forever — the trap plan 31 step 4 recorded for the
  // username, which is why that key sits beside this one.
  test('the MAL id is cleared from user_metadata, never stored in it', () => {
    // **One write in each file, two in total** — the link variant's clear moved to
    // mal-oauth-finalize with the link itself (plan 80 step 5). Still no third: createUser passes
    // no user_metadata at all, having nothing to store and nothing to clear on an account being
    // made this second.
    const writes = bothSources.flatMap((text) => metadataWrites(text));
    expect(writes).toHaveLength(2);
    expect(metadataWrites(source)).toHaveLength(1);
    expect(metadataWrites(finalizeSource)).toHaveLength(1);
    for (const write of writes) {
      expect(write).toContain('mal_user_id: null');
      expect(write).toContain('mal_username: null');
      expect(write).not.toContain('me.id');
    }
    // The clears are unconditional — a guard would spare exactly the accounts that need clearing.
    for (const text of bothSources) {
      expect(text).not.toMatch(/if \(.*\)\s*await supabaseAdmin\.auth\.admin\s*\.updateUserById/);
    }
  });

  // Mutation that must fail this and only this: delete `mal_user_id` from the mal_accounts upserts,
  // "since the field went". The column is what actually makes "Continue with MyAnimeList"
  // idempotent — its unique constraint, 20260807000002_mal_accounts.sql:12-14 — and guardrail #6
  // used to credit the metadata copy with that job. Removing it would create a second Supabase
  // account per MAL identity, which is criterion 2.
  test('the mal_accounts column stays, because it is the part that does the work', () => {
    const upsertsIn = (text: string) =>
      text.match(/from\('mal_accounts'\)\.upsert\(\{[^}]*\}/g) ?? [];
    // **One upsert in each file.** The callback keeps only the sign-in variant's, which carries
    // `me.id` straight from MAL's users/@me; finalize's carries `pending.mal_user_id`, the same id
    // read back off the row the callback staged. The value expression differs *because* the write
    // moved, so each is pinned in its own file rather than by one shared string.
    expect(upsertsIn(source)).toHaveLength(1);
    expect(upsertsIn(finalizeSource)).toHaveLength(1);
    expect(upsertsIn(source)[0]).toContain('mal_user_id: me.id');
    expect(upsertsIn(finalizeSource)[0]).toContain('mal_user_id: pending.mal_user_id');
    // And the sign-in branch's first resolution key reads that same column.
    expect(source).toContain(".eq('mal_user_id', me.id)");
    // So does finalize's q1(a) refusal, which is the one check that notices a MAL identity already
    // belonging to somebody else.
    expect(finalizeSource).toContain(".eq('mal_user_id', pending.mal_user_id)");
  });
});
