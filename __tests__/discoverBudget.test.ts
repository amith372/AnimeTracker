// Plan 85 step 5 / `prd/85` criterion 3 and q6 — **a test that fails if any input to the Discover
// ceiling moves without the conclusion being redone.**
//
// **Why this is not a constant-pinning test.** `expect(signedInDailyRequests()).toBe(900)` would
// stay green on the day someone raised the search rate, widened the heavy-session window or
// doubled the generator's title cap, because none of those is the constant. What is asserted here
// is the **arithmetic over every input**, each input being a figure a future edit might plausibly
// move, plus the two decisions the module exists to make (what a caller is counted as, and how much
// they get).
//
// **Every figure below is derived on paper from the declared inputs**, never read off what the
// module returned (`CLAUDE.md`). The derivation, once:
//
//   search box   4 submissions/min x 120 min        = 480
//   generator    12 titles x 25 generations         = 300
//                                                     ---
//   search total                                      780
//   cold browse pages                                 120
//                                                     ---
//   signed-in daily ceiling                           900
//   anon (shared) daily ceiling                        20
//
// **Three figures cross the Deno/RN boundary, and the boundary is this file's to cross, never the
// module's** — `_shared/importBudget.ts`'s rule, applied again. `src/domain/candidateGenerator.ts`
// and `src/repositories/apiCache.ts` are client modules and `taste-candidates/index.ts` reads
// `Deno.env` at module scope, so none can be imported under Jest; all three are read as **text**,
// the way `__tests__/detailFields.test.ts` already does across the same boundary for the two cache
// versions. The module names its own copies, and this file is what makes a divergence loud.
//
// **The ordering assertions anchor on code, never on prose.** `mal-discover/index.ts` discusses
// every one of these mechanisms in its header, so an `indexOf('malGetPublic')` would measure a
// comment's position and pass on any ordering whatsoever — plan 72's vacuity trap, and plan 79's
// "a symbol's name is not its place". Each anchor below was checked against the file: `await
// malGetPublic(` and `if (!(await mayCallMal(userId)))` appear in the handler and nowhere else,
// where the bare names appear in the header repeatedly.
//
// **Mutations run, each separately, each turning this suite red and no other** — recorded in the
// commit message with what each one reddened.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  ANON_BUCKET,
  ANON_DAILY_MAL_REQUESTS,
  COLD_BROWSE_PAGES_PER_DAY,
  DAILY_FRESH_PICK_CEILING,
  HEAVY_SEARCH_MINUTES_PER_DAY,
  MAX_GENERATED_TITLES,
  SEARCH_SUBMISSIONS_PER_MINUTE,
  dailyCeiling,
  dailySearchRequests,
  isCacheableBranch,
  quotaBucket,
  signedInDailyRequests,
} from '../supabase/functions/_shared/discoverBudget';

const ROOT = join(__dirname, '..');
const read = (relativePath: string): string => readFileSync(join(ROOT, relativePath), 'utf8');

const handler = read(join('supabase', 'functions', 'mal-discover', 'index.ts'));

/** The value of one `const <NAME> = <number>;` declaration, in whichever file is passed. */
function numericConstant(source: string, name: string): number {
  const match = new RegExp(`const ${name} = ([0-9_]+)[;,]`).exec(source);
  if (!match) throw new Error(`${name} is not declared as a plain number`);
  return Number(match[1].replace(/_/g, ''));
}

/** The value of a `const <NAME> = a * b * c;` millisecond declaration, evaluated from its factors
 *  rather than from a precomputed total, since that is how both files spell their TTLs. */
function millisConstant(source: string, name: string): number {
  const match = new RegExp(`const ${name} = ([0-9 *_]+);`).exec(source);
  if (!match) throw new Error(`${name} is not declared as a product of numbers`);
  return match[1]
    .split('*')
    .map((part) => Number(part.trim().replace(/_/g, '')))
    .reduce((a, b) => a * b, 1);
}

describe('the Discover daily ceiling', () => {
  test('the search half is the box plus the generator, and they add rather than max', () => {
    // 4 x 120 = 480 from the box, 12 x 25 = 300 from title resolution. Derived here from the
    // module's own inputs so that moving any one of the four redoes the sum.
    expect(SEARCH_SUBMISSIONS_PER_MINUTE * HEAVY_SEARCH_MINUTES_PER_DAY).toBe(480);
    expect(MAX_GENERATED_TITLES * DAILY_FRESH_PICK_CEILING).toBe(300);
    expect(dailySearchRequests()).toBe(780);
    // Added, not maxed: a user can refresh their picks all day *and* search by hand. Asserted
    // rather than left to the number, because `Math.max` of the two is 480 and would read as a
    // plausible edit.
    expect(dailySearchRequests()).toBeGreaterThan(
      Math.max(SEARCH_SUBMISSIONS_PER_MINUTE * HEAVY_SEARCH_MINUTES_PER_DAY, MAX_GENERATED_TITLES * DAILY_FRESH_PICK_CEILING),
    );
  });

  test('the signed-in ceiling is the search half plus the cold browse pages', () => {
    expect(COLD_BROWSE_PAGES_PER_DAY).toBe(120);
    expect(signedInDailyRequests()).toBe(780 + 120);
    expect(signedInDailyRequests()).toBe(900);
  });

  test('the shared bucket is far smaller than a single account, which is the point of the split', () => {
    // Its legitimate population is zero — Discover is behind the Library gate, which redirects to
    // onboarding without a session — so this figure is set by demonstrability (check `CD`'s curl
    // loop must reach it by hand) rather than by traffic. What must hold is the *relation*: above
    // zero, so the function stays public by arithmetic as well as by policy (criterion 2), and far
    // below the per-account figure, so one abuser cannot spend what an account would.
    expect(ANON_DAILY_MAL_REQUESTS).toBeGreaterThan(0);
    expect(ANON_DAILY_MAL_REQUESTS).toBeLessThan(signedInDailyRequests() / 10);
  });

  test('a caller with a session gets their own bucket; everyone else shares one', () => {
    expect(quotaBucket(null)).toBe(ANON_BUCKET);
    expect(quotaBucket('b0b4f2de-0000-4000-8000-000000000001')).toBe('user:b0b4f2de-0000-4000-8000-000000000001');
    // The prefix is load-bearing: without it, a user whose id were the string 'anon' would share
    // the shared row. Asserted as a property rather than by the literal above, so dropping the
    // prefix cannot pass by coincidence.
    expect(quotaBucket('anon')).not.toBe(quotaBucket(null));
    // Two different accounts never share a row, which is what makes a per-identity ceiling one.
    expect(quotaBucket('aaa')).not.toBe(quotaBucket('bbb'));
  });

  test('guests are counted as signed-in, which is SPECS.md §1 parity', () => {
    // A guest is a real auth.uid(), so the id is present and nothing here can tell it from an
    // email account's — which is the whole point. The assertion is that the ceiling is decided by
    // the presence of an id and by nothing else about it.
    expect(dailyCeiling('any-real-auth-uid')).toBe(signedInDailyRequests());
    expect(dailyCeiling('another-one-entirely')).toBe(signedInDailyRequests());
    expect(dailyCeiling(null)).toBe(ANON_DAILY_MAL_REQUESTS);
  });

  test('search is never cacheable and the other two always are', () => {
    expect(isCacheableBranch('season')).toBe(true);
    expect(isCacheableBranch('ranking')).toBe(true);
    expect(isCacheableBranch('search')).toBe(false);
    // The union is closed — an unknown branch is not cacheable by default, so a fourth type added
    // without thinking about it fails toward "do not cache" rather than toward a wrong hit.
    expect(isCacheableBranch('anything-else')).toBe(false);
  });
});

describe('the figures that cross the Deno/RN boundary', () => {
  test('MAX_GENERATED_TITLES agrees with the client module that owns it', () => {
    const client = read(join('src', 'domain', 'candidateGenerator.ts'));
    expect(numericConstant(client, 'MAX_GENERATED_TITLES')).toBe(MAX_GENERATED_TITLES);
  });

  test('DAILY_FRESH_PICK_CEILING agrees with the quota taste-candidates actually enforces', () => {
    // This term is a hard cap rather than an estimate *because* that function spends
    // model_call_quota before it calls the model — so if it stopped doing so, the arithmetic here
    // would be resting on nothing. Both halves are asserted.
    const candidates = read(join('supabase', 'functions', 'taste-candidates', 'index.ts'));
    expect(numericConstant(candidates, 'DAILY_CALL_CEILING')).toBe(DAILY_FRESH_PICK_CEILING);
    expect(candidates).toContain('model_call_consume');
    expect(candidates).toContain('p_limit: DAILY_CALL_CEILING');
  });

  test('the season TTL keeps combined staleness inside a day, with the client cache in front', () => {
    // The inequality the server's six hours is chosen by: a user sees the client's copy of this
    // function's copy, so the worst case is the sum. prd/9 puts the fastest rate a seasonal list
    // changes at a day.
    const client = read(join('src', 'repositories', 'apiCache.ts'));
    const clientSeason = millisConstant(client, 'SEASON_TTL_MS');
    const serverSeason = millisConstant(handler, 'SEASON_TTL_MS');
    const oneDay = 24 * 60 * 60 * 1000;
    expect(clientSeason + serverSeason).toBeLessThan(oneDay);
    // Stated as a budget rather than as a sum, so that widening the CLIENT's TTL reddens this too:
    // what the server may spend is a day minus whatever the client already holds. `expect(oneDay >
    // budget)` was written here first and deleted as vacuous — it holds for any positive client
    // TTL, so it asserted nothing about this function's number at all.
    const serverBudget = oneDay - clientSeason;
    expect(serverSeason).toBeLessThanOrEqual(serverBudget);
  });

  test('the ranking TTL is the longer of the two, and is the table’s own 30 days', () => {
    const serverRanking = millisConstant(handler, 'RANKING_TTL_MS');
    const serverSeason = millisConstant(handler, 'SEASON_TTL_MS');
    expect(serverRanking).toBe(30 * 24 * 60 * 60 * 1000);
    expect(serverRanking).toBeGreaterThan(serverSeason);
  });
});

describe('where mal-discover spends the allowance', () => {
  const gate = 'if (!(await mayCallMal(userId)))';
  const malCall = 'await malGetPublic(';

  test('the gate sits ahead of every one of the three MAL calls', () => {
    // "Covers all three branches" stated as a property rather than by counting branches: there is
    // exactly one gate, there are exactly three MAL calls, and the first of them comes after it.
    // Moving the gate into the search branch puts the season call in front of it and reddens this.
    expect(handler.split(gate).length - 1).toBe(1);
    expect(handler.split(malCall).length - 1).toBe(3);
    expect(handler.indexOf(gate)).toBeGreaterThan(-1);
    expect(handler.indexOf(malCall)).toBeGreaterThan(handler.indexOf(gate));
  });

  test('nothing is spent on a request the validator refuses, or on a cache hit', () => {
    // prd/85 edge case 5: a refused request never reached MAL, so it must not cost an allowance.
    // And a hit costs MAL nothing, so it must cost the caller nothing — which is what keeps the
    // ceiling off ordinary browsing.
    const validated = handler.indexOf('const request = validateDiscoverRequest(body);');
    const cacheRead = handler.indexOf('await readCachedKey<unknown>(key, ttlMs)');
    expect(validated).toBeGreaterThan(-1);
    expect(cacheRead).toBeGreaterThan(-1);
    expect(handler.indexOf(gate)).toBeGreaterThan(validated);
    expect(handler.indexOf(gate)).toBeGreaterThan(cacheRead);
  });

  test('the refusal is a 429 the user can read, not a 500 the app would discard', () => {
    // src/repositories/errorMessage.ts's isUserFacingEdgeStatus treats 500 as the one status
    // meaning "developer text, do not show", so the status is what makes the sentence reach the
    // screen at all. Matched as the status on the ceiling's own response, not anywhere in the file.
    expect(handler).toMatch(/jsonResponse\(\{ error: CEILING_REACHED \}, 429\)/);
    expect(handler).toMatch(/const CEILING_REACHED = '[^']+'/);
    // And it names no figure, no bucket and no mechanism.
    const message = /const CEILING_REACHED = '([^']+)'/.exec(handler)![1];
    expect(message).not.toMatch(/[0-9]/);
    expect(message.toLowerCase()).not.toContain('quota');
  });

  test('the ceiling fails open, and its log carries no identity', () => {
    // prd/85 edge case 6, answered rather than defaulted: a Postgres blip must not take Discover
    // down. The `return true` on the error branch is the decision; the log is what keeps it from
    // being silent.
    const consume = handler.slice(handler.indexOf('async function mayCallMal'));
    const errorBranch = consume.slice(consume.indexOf('if (error)'), consume.indexOf('return allowed'));
    expect(errorBranch).toContain('return true');
    expect(errorBranch).toContain('console.log');
    // CLAUDE.md: no secrets, tokens or PII in logs. A bucket string is `user:<uuid>`.
    expect(errorBranch).not.toContain('bucket');
    expect(errorBranch).not.toContain('userId');
  });
});
