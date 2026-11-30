// supabase/functions/_shared/pushTargets.ts — the wire contract of SPECS.md §8's one write path,
// plan 55 step 5 (`prd/41` q5, whose own premise the sign-off corrected).
//
// **This test IMPORTS AND EXECUTES the Edge Function module**, the way
// `__tests__/oauthOrigin.test.ts` does and unlike `__tests__/deleteAccount.test.ts` /
// `__tests__/detailFields.test.ts`, which are forced to assert on source text. That is possible
// because `pushTargets.ts` is written free of imports and of `Deno.` globals for exactly this
// reason; Deno writes the specifier with the `.ts` extension and Jest writes it without, and no
// `moduleNameMapper` is needed. `prd/41` q5 recommended a source-reading test and was wrong about
// the precedent — this is the repo's preferred shape for testable Edge Function logic.
//
// **Every expectation below is derived on paper from two documents, never read off what the
// implementation returned** (`build_plan.md`'s standing rule):
//
//   SPECS.md §8:209 — the endpoint is `PUT /anime/{anime_id}/my_list_status` and the status field
//                     is one of `plan_to_watch` / `watching` / `completed`. That sentence is where
//                     both the path shape and the three literals come from.
//   plan 55 step 2  — three shape rules, in `prd/41`'s own wording: `targets` is an array; each
//                     `malId` is a positive integer; each `status` is one of those three. On any
//                     failure **the whole body is refused and never filtered**, because a
//                     half-accepted push would report a count the user cannot reconcile.
//
// The bar: §8 describes the push's scope as a property of *this application*, and until step 2 it
// was a property of one client-side pure function that `mal-push`'s own header says it does not
// consult. These assertions are that promise, held at the wire.
//
// **The mutation bar was run per guard** (step 5's instruction), each clause removed separately and
// alone: the body-object guard, `Array.isArray`, the target-object guard, each of the three clauses
// of the id check, each of the two of the status check, the rebuild, the path's re-check, `return
// null` → `continue` (filter instead of refuse), `anime` → `manga`, and a fourth value appended to
// `PUSH_STATUSES`. Each fails its own assertions and no others.
//
// **Two clauses survived, and the reason is that neither has runtime behaviour of its own** —
// recorded here rather than papered over with an assertion that cannot exist:
//  - `typeof malId !== 'number'` is unreachable as a *behaviour*, because `Number.isInteger`
//    returns false for everything that is not a number — a digit string, `null`, a boxed
//    `new Number(5114)`, `5114n` — so no input distinguishes the clause's presence.
//  - `typeof status !== 'string'` likewise: `Array.prototype.includes` compares by SameValueZero
//    and never coerces, so a non-string (and a `new String('completed')`) misses the list anyway.
// What both clauses buy is **narrowing**, not checking: they are what let the rebuild below push
// `{ malId, status: status as PushStatus }` without a cast on `malId`. Removing either compiles
// only with a cast added, which is the cost a reader should see — so they stay, and the bar's
// honest result is "no survivor that a test could have caught".
import {
  INVALID_TARGETS_MESSAGE,
  PUSH_STATUSES,
  malListStatusPath,
  parsePushTargets,
} from '../supabase/functions/_shared/pushTargets';

/** A well-formed target, written out by hand from the two field names the spec names. 5114 is
 *  Fullmetal Alchemist: Brotherhood's MAL id — any positive integer serves, and using a real one
 *  keeps the path assertion below readable as the URL it becomes. */
const VALID = { malId: 5114, status: 'completed' as const };

describe('PUSH_STATUSES — the three wire values, and only three', () => {
  // Straight from SPECS.md §8:209's parenthesis, in its order. This assertion is the reason a
  // fourth status cannot be added quietly: §8:204's §3(a)(xii) reading is what makes widening the
  // write path a decision with its own PRD, and this is where that decision gets caught.
  it('is exactly MAL\'s three', () => {
    expect([...PUSH_STATUSES]).toEqual(['plan_to_watch', 'watching', 'completed']);
  });

  // The domain's `PushStatus` is uppercase (`PLAN` / `CURRENTLY_WATCHING` / `WATCHED`) and
  // `MalPushRepository`'s STATUS_TO_MAL maps it onto these. A domain value leaking into this list
  // would mean the mapping had been skipped somewhere, so none may appear in it.
  it('holds no uppercase domain value', () => {
    for (const status of PUSH_STATUSES) {
      expect(status).toBe(status.toLowerCase());
    }
  });

  // `dropped` and `on_hold` are documented MAL values the app deliberately never sends (§8:211's
  // "no other write path"), which is precisely why they must not be in the list.
  it('excludes the MAL statuses this app does not send', () => {
    expect(PUSH_STATUSES).not.toContain('dropped');
    expect(PUSH_STATUSES).not.toContain('on_hold');
  });
});

describe('parsePushTargets — bodies it accepts', () => {
  it('returns a single well-formed target typed', () => {
    expect(parsePushTargets({ targets: [VALID] })).toEqual([{ malId: 5114, status: 'completed' }]);
  });

  // One body per status, so the `includes` check is exercised on each of the three rather than on
  // whichever one happened to come first.
  it.each(PUSH_STATUSES)('accepts the status %s', (status) => {
    expect(parsePushTargets({ targets: [{ malId: 1, status }] })).toEqual([{ malId: 1, status }]);
  });

  // The module's own rule: `[]` is a **well-formed** body and answers `{updated: 0, failed: 0}`.
  // Refusing it would turn a no-op into a 400 carrying a sentence about something going wrong.
  // Asserted as not-null separately, because `toEqual([])` would also pass for `null` under a
  // looser matcher and the distinction here is "valid" vs "refused".
  it('accepts an empty array as a well-formed no-op', () => {
    const parsed = parsePushTargets({ targets: [] });
    expect(parsed).not.toBeNull();
    expect(parsed).toEqual([]);
  });

  // `mal-push` PUTs in iteration order, so order is part of the contract rather than incidental.
  it('preserves order across several targets', () => {
    expect(
      parsePushTargets({
        targets: [
          { malId: 1, status: 'plan_to_watch' },
          { malId: 2, status: 'watching' },
          { malId: 3, status: 'completed' },
        ],
      }),
    ).toEqual([
      { malId: 1, status: 'plan_to_watch' },
      { malId: 2, status: 'watching' },
      { malId: 3, status: 'completed' },
    ]);
  });

  // The rebuild, which is the half of step 2 a shape check alone would not give: a target is
  // reconstructed from its two fields, so nothing a caller attached beside them can reach the
  // loop. `score` and `num_watched_episodes` are the two §8:209 promises are about — "this app
  // never touches score, dates, episode counts, tags, or comments" — so they are what the extra
  // keys are named after.
  it('rebuilds each target, dropping anything attached beside the two fields', () => {
    const parsed = parsePushTargets({
      targets: [{ malId: 5114, status: 'watching', score: 10, num_watched_episodes: 64, tags: 'x' }],
    });
    expect(parsed).toEqual([{ malId: 5114, status: 'watching' }]);
    expect(Object.keys(parsed![0]).sort()).toEqual(['malId', 'status']);
  });
});

describe('parsePushTargets — bodies it refuses whole', () => {
  // Guard 1, the body itself. `await req.json().catch(() => null)` in `mal-push` makes `null` the
  // real shape of an unparseable request, so it is the first case rather than a contrived one.
  it.each([
    ['null (an unparseable request body)', null],
    ['undefined', undefined],
    ['a string', 'targets'],
    ['a number', 7],
    ['a boolean', true],
  ])('refuses %s', (_label, body) => {
    expect(parsePushTargets(body)).toBeNull();
  });

  // Guard 2, the `targets` field. A top-level array reaches here rather than guard 1 — `typeof []`
  // is `'object'` — and is refused because its `.targets` is undefined, which is the behaviour to
  // pin: the gate wants the field, not an array-shaped body.
  it.each([
    ['an object with no targets field', {}],
    ['a top-level array', [VALID]],
    ['targets: null', { targets: null }],
    ['targets: a string', { targets: 'plan_to_watch' }],
    ['targets: an array-like object', { targets: { 0: VALID, length: 1 } }],
  ])('refuses %s', (_label, body) => {
    expect(parsePushTargets(body)).toBeNull();
  });

  // Guard 3, the target. A primitive in the array cannot carry the two fields, and a `null`
  // element would throw on destructuring if the guard were not there.
  it.each([
    ['a null element', { targets: [null] }],
    ['a bare number', { targets: [5114] }],
    ['a bare string', { targets: ['5114'] }],
  ])('refuses a target that is %s', (_label, body) => {
    expect(parsePushTargets(body)).toBeNull();
  });

  // Guard 4, the id — one case per clause of `typeof malId !== 'number' || !Number.isInteger ||
  // malId <= 0`. These are the inputs that would otherwise be interpolated into a URL path, which
  // is what makes this the guard criterion 3 is about.
  it.each([
    ['a string of digits', '5114'],
    ['a fraction', 1.5],
    ['NaN', NaN],
    ['Infinity', Infinity],
    ['zero', 0],
    ['a negative id', -5114],
    ['missing', undefined],
    ['null', null],
  ])('refuses a malId that is %s', (_label, malId) => {
    expect(parsePushTargets({ targets: [{ malId, status: 'completed' }] })).toBeNull();
  });

  // Guard 5, the status. `dropped` is the case `prd/41` names: a documented MAL value, craftable
  // today, and outside what SPECS.md §8 says this app ever sends.
  it.each([
    ['dropped — a real MAL status this app never sends', 'dropped'],
    ['on_hold', 'on_hold'],
    ['the uppercase domain value', 'COMPLETED'],
    ['an empty string', ''],
    ['missing', undefined],
    ['a number', 1],
  ])('refuses a status that is %s', (_label, status) => {
    expect(parsePushTargets({ targets: [{ malId: 5114, status }] })).toBeNull();
  });

  // The rule that makes this a gate rather than a filter, and the one with a user-visible
  // consequence: one bad target poisons the whole body. If it filtered instead, the user would be
  // told how many entries were exported with no way to learn the rest were dropped on the way out
  // rather than failed at MAL.
  it('refuses the whole array when a single target is bad, rather than filtering it', () => {
    expect(
      parsePushTargets({
        targets: [
          { malId: 1, status: 'watching' },
          { malId: 2, status: 'dropped' },
          { malId: 3, status: 'completed' },
        ],
      }),
    ).toBeNull();
  });
});

describe('INVALID_TARGETS_MESSAGE — q4\'s sentence', () => {
  // It is shown verbatim (`errorMessage.ts`'s isUserFacingEdgeStatus is true for any 4xx), so it
  // has to read as a sentence for a person. Naming the field or the schema would be developer
  // text in front of a user who cannot act on it — a malformed body is a client bug.
  it('names neither the schema nor the field', () => {
    expect(INVALID_TARGETS_MESSAGE).not.toMatch(/targets|malId|status|array|integer|JSON|schema/i);
  });

  // The half that is load-bearing: the gate runs before the loop issues its first PUT, so this is
  // the one sentence on the whole push path that may truthfully say nothing was sent. Success
  // criterion 1 forbids that claim everywhere else — see `__tests__/pushResult.test.ts`.
  it('states that nothing was sent, which is true because the gate runs before the first PUT', () => {
    expect(INVALID_TARGETS_MESSAGE).toContain('Nothing was sent to MyAnimeList.');
  });
});

describe('malListStatusPath', () => {
  // Derived from SPECS.md §8:209's `PUT /anime/{anime_id}/my_list_status`, with the leading slash
  // dropped because `malProxy.ts` composes the base URL.
  it('spells the documented anime endpoint', () => {
    expect(malListStatusPath(5114)).toBe('anime/5114/my_list_status');
  });

  // The other endpoint the same MAL API exposes, which §8 says this app never touches. Written as
  // its own assertion because "no caller can reach manga/{id}/my_list_status by composing its own
  // string" is half of success criterion 3.
  it('cannot spell the manga endpoint', () => {
    expect(malListStatusPath(5114)).not.toContain('manga');
  });

  // The id re-check at the point of interpolation — unreachable through `mal-push`'s real path,
  // which is the point: it makes the guarantee structural rather than sequential, so a later
  // caller that builds a target some other way gets a thrown Error instead of a malformed PUT.
  it.each([
    ['zero', 0],
    ['a negative id', -1],
    ['a fraction', 1.5],
    ['NaN', NaN],
    ['Infinity', Infinity],
  ])('throws for %s rather than interpolating it', (_label, malId) => {
    expect(() => malListStatusPath(malId)).toThrow();
  });

  // The erased-annotation case, which is the defect this whole plan started from: a `string` that
  // only had a `number` type on it at build time. Cast through `as never` so the call compiles
  // the way the un-gated original did.
  it('throws for a value only a type annotation called a number', () => {
    expect(() => malListStatusPath('5114' as never)).toThrow();
  });
});
