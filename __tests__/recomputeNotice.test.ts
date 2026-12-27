// What "For you" says when a recommendation run fails (plan 59 step 1,
// prd/45-the-refresh-that-never-comes-back.md).
//
// The defect this pins: a requested refresh that failed was indistinguishable from one that found
// nothing new — the list is *designed* not to change — and a refresh that **rejected** left the
// header spinning permanently, so the screen could not be retried without navigating away.
//
// **Every expected value below is derived from the PRD on paper**, from criterion 1 (a first load
// reaches a retryable state), q3(a) (only a requested failure speaks), q4a(a) (mapped cause plus a
// standing clause about the screen), finding 2 (that clause is conditioned on the list having
// rows) and edge case 4 (an honest empty list must not become an error view). None of it was read
// off what the function returned: a test written by reading the code under it records whatever
// that code did and passes the day someone corrects the bug.
//
// **Mutation-checked, one mutation at a time, and this table is what was measured rather than
// what was hoped for.** Seven mutations of `recomputeNotice`, each run on its own: every one fails,
// and no two produce the same set of failures, which is the property that matters — a mutation
// with the same signature as another is a case the suite cannot tell apart. (The seventh arrived
// with step 2, which is also when the sixth row's expectation changed; both were re-measured
// rather than carried over.)
//
//  | mutation of the function                       | failing cases |
//  |---|---|
//  | drop the `list === 'NONE'` branch              | both NONE rows, blank-cause/NONE, "never silent with no list" |
//  | move that branch below the `requested` test    | the unrequested NONE row, "never silent with no list" |
//  | drop the `!requested` test                     | both unrequested rows with a list, "never says anything about a run nobody asked for" |
//  | make the standing clause unconditional         | the requested EMPTY row, "never claims a list from last time", blank-cause/EMPTY, the clause implication |
//  | drop the standing clause                       | the requested ROWS row, "exactly once", the three blank-cause/ROWS rows |
//  | drop the blank-cause guard                     | the five blank-cause rows |
//  | use one shared substitute for a blank cause    | blank-cause/NONE alone |
//
// **"Each mutation fails its own case and no other" is not achievable here, and the PRD's phrase
// should be read as the property above.** Four of the cases are *property sweeps* over
// the whole input grid; a sweep that did not fire alongside the row it generalizes would be
// asserting nothing. The first draft was worse than that for a different reason, recorded at the
// blank-cause block below.
import {
  LIST_FROM_LAST_TIME,
  LOAD_FAILED_FALLBACK,
  REFRESH_FAILED_FALLBACK,
  recomputeNotice,
  type RecomputeNotice,
  type VisibleList,
} from '@/domain/recomputeNotice';

// Stands in for whatever `userFacingMessage` mapped — offline being the common one, and the only
// failure the user can act on. Its text is irrelevant to every branch here, which is the point of
// the cause arriving already user-facing.
const CAUSE = "Can't reach the server. Check your connection and try again.";

describe('recomputeNotice — the six states', () => {
  // [requested, list, expected, why this is the answer]
  const cases: [boolean, VisibleList, RecomputeNotice, string][] = [
    // Criterion 1. A cold Recommended tab with nothing stored calls `load()` with no flag, so the
    // run is unrequested in the literal sense — and it must still report, because "Loading..."
    // forever is the one symptom that costs the user the screen. This is the single case where
    // `requested` is ignored.
    [false, 'NONE', { kind: 'TERMINAL', message: CAUSE }, 'a first load has nothing to fall back on'],
    // A Retry press from the ERROR view: requested, and still nothing on screen to protect.
    [true, 'NONE', { kind: 'TERMINAL', message: CAUSE }, 'Retry pressed from the error view'],

    // q3(a). The staleness recompute recommend.tsx makes on arrival runs underneath a stored list nobody
    // asked to refresh. Edge case 4 is the EMPTY half: a valid empty READY list stays an empty
    // list, not an error view, when a recompute underneath it fails.
    [false, 'EMPTY', { kind: 'SILENT' }, 'nobody asked, and an empty list is a true answer'],
    [false, 'ROWS', { kind: 'SILENT' }, 'nobody asked, and the stored list is rendered and usable'],

    // Finding 2, the sharpest case: the user pressed refresh over an empty list. The failure is
    // worth saying; "this is the list from last time" is not, because there is no list in it.
    [true, 'EMPTY', { kind: 'NOTICE', line: CAUSE }, 'the cause alone — the clause would be false'],

    // Criterion 2, the whole point of the plan: the list stays, one line appears, and the caller
    // renders it in its own state so the refresh button comes back (finding 1).
    [
      true,
      'ROWS',
      { kind: 'NOTICE', line: `${CAUSE} ${LIST_FROM_LAST_TIME}` },
      'mapped cause plus the standing clause about the screen',
    ],
  ];

  test.each(cases)('requested=%s list=%s → %o (%s)', (requested, list, expected) => {
    expect(recomputeNotice({ requested, list, cause: CAUSE })).toEqual(expected);
  });
});

describe('the wording', () => {
  it('appends the standing clause exactly once, and after the cause', () => {
    // Twice would be the q4a sentence left whole in the fallback *and* added here — the duplication
    // REFRESH_FAILED_FALLBACK is split to prevent. Order matters too: the cause is what happened,
    // the clause is what the user is looking at because of it.
    const notice = recomputeNotice({ requested: true, list: 'ROWS', cause: CAUSE });
    expect(notice).toEqual({ kind: 'NOTICE', line: `${CAUSE} ${LIST_FROM_LAST_TIME}` });
    const line = notice.kind === 'NOTICE' ? notice.line : '';
    expect(line.split(LIST_FROM_LAST_TIME)).toHaveLength(2);
    expect(line.indexOf(LIST_FROM_LAST_TIME)).toBeGreaterThan(line.indexOf(CAUSE));
  });

  it('never claims a list from last time over an empty one', () => {
    expect(recomputeNotice({ requested: true, list: 'EMPTY', cause: CAUSE })).toEqual({
      kind: 'NOTICE',
      line: CAUSE,
    });
  });

  // A notice slot holding an empty line is a failure reporting itself as a success. Guarded
  // because the two callers build `cause` differently — one maps a caught error, one supplies a
  // fixed string — so neither is the one place to assert it.
  //
  // **One list state per case, deliberately.** The first draft asserted all three in one `it`, and
  // the mutation run showed what that costs: five of the six mutations below failed it, because a
  // case that exercises three branches reports on three branches. Split, each mutation's signature
  // names the branch it broke.
  const blankCauseCases: [string, VisibleList, RecomputeNotice][] = [
    ['', 'ROWS', { kind: 'NOTICE', line: `${REFRESH_FAILED_FALLBACK} ${LIST_FROM_LAST_TIME}` }],
    ['   ', 'ROWS', { kind: 'NOTICE', line: `${REFRESH_FAILED_FALLBACK} ${LIST_FROM_LAST_TIME}` }],
    ['\n', 'ROWS', { kind: 'NOTICE', line: `${REFRESH_FAILED_FALLBACK} ${LIST_FROM_LAST_TIME}` }],
    ['', 'EMPTY', { kind: 'NOTICE', line: REFRESH_FAILED_FALLBACK }],
    // The substitute is state-dependent, which is step 2's correction rather than step 1's design:
    // with nothing on screen there was no refresh to fail, so the error view says it could not
    // load. Both constants are only ever reached when `userFacingMessage` recognized nothing.
    ['', 'NONE', { kind: 'TERMINAL', message: LOAD_FAILED_FALLBACK }],
  ];

  test.each(blankCauseCases)('a blank cause (%j) over %s falls back to the sentence that is always true', (cause, list, expected) => {
    // `requested` is true throughout: NONE ignores it, and the other two need it to say anything
    // at all, so this set is about the guard rather than about q3.
    expect(recomputeNotice({ requested: true, list, cause })).toEqual(expected);
  });
});

describe('the four implications a wrong branch would violate', () => {
  // Swept over the whole input space rather than asserted on one row, the same shape as
  // __tests__/discoverEmptyCause.test.ts and for its reason: each of these is a property the
  // screen's behaviour depends on, not an observation about one call.
  const grid: { requested: boolean; list: VisibleList; cause: string }[] = [];
  for (const requested of [true, false]) {
    for (const list of ['NONE', 'EMPTY', 'ROWS'] as VisibleList[]) {
      for (const cause of [CAUSE, 'Your session expired. Sign in again to continue.', '']) {
        grid.push({ requested, list, cause });
      }
    }
  }

  it('never replaces a visible list with the error view', () => {
    // The `keepVisible` constraint: nothing in this plan may throw away the list that is there.
    // TERMINAL is the only return that costs the user the list, so it belongs to NONE alone.
    for (const input of grid) {
      if (recomputeNotice(input).kind === 'TERMINAL') expect(input.list).toBe('NONE');
    }
  });

  it('never says anything about a run nobody asked for', () => {
    // q3(a). The exception is NONE, which is not "saying something about the run" but the screen
    // having no other state to be in.
    for (const input of grid) {
      if (recomputeNotice(input).kind === 'NOTICE') expect(input.requested).toBe(true);
    }
  });

  it('never leaves the screen silent when there is no list to look at', () => {
    // Criterion 1 from the other side: SILENT with nothing on screen is "Loading..." forever,
    // which is the defect, so it must be unreachable for NONE at any value of the other inputs.
    for (const input of grid) {
      if (input.list === 'NONE') expect(recomputeNotice(input).kind).not.toBe('SILENT');
    }
  });

  it('only ever carries the standing clause when the list has rows', () => {
    for (const input of grid) {
      const notice = recomputeNotice(input);
      const line = notice.kind === 'NOTICE' ? notice.line : notice.kind === 'TERMINAL' ? notice.message : '';
      if (line.includes(LIST_FROM_LAST_TIME)) expect(input.list).toBe('ROWS');
    }
  });
});

describe('the screen carries the rejection path and the flag (plan 59 steps 2 and 3)', () => {
  // Same shape as __tests__/discoverEmptyCause.test.ts's screen section, and for its reason: these
  // are claims about the file rather than about one render, and a unit test of the pure function
  // cannot see a screen that never asks it. What is pinned here is the part of the plan that is
  // *structural* — which callers count as a request, and where the failure sentence is held —
  // because that is the half a future edit would undo without noticing, and it is unobservable
  // from the module's own tests.
  //
  // **Mutation-checked too, against `recommend.tsx` itself, and measured rather than assumed. Six
  // mutations of the screen, each run alone, each caught** (the last two of the six are caught by
  // `__tests__/firstViewport.test.ts`, which holds plan 14 §1a's first-viewport budget and is run
  // together with this file):
  //
  //  | mutation of the screen | failing cases |
  //  |---|---|
  //  | delete the failure clear at the start of `load` | "renders above … and clears", "at most two can render at once" |
  //  | write the notice into `recomputeMessage` (FINDING 1's regression, exactly) | "at most two can render at once" |
  //  | clear the progress message *after* writing the failure | "at most two can render at once" |
  //  | make the hydration call a request | "exactly one of the two keepVisible callers is a request" |
  //  | derive `NONE` from the count instead of `keepVisible` | "NONE can only come from keepVisible" |
  //  | never render the failure line | "renders above … and clears", "at most two can render at once" |
  //
  // Worth naming: finding 1's own regression — the failure sentence living in `recomputeMessage`,
  // which keeps a spinner where the refresh button belongs — is caught by the *ordering* assertion
  // in `firstViewport.test.ts`, not by the spinner-condition assertion below. That one checks that
  // the header does not read `failureNotice`; it cannot see a screen that never writes it.
  /// <reference types="node" />
  const screen: string = require('fs').readFileSync(
    require('path').join(__dirname, '..', 'app/(tabs)/recommend.tsx'),
    'utf8',
  );

  it('the pipeline call has a catch, and both failure paths report through one function', () => {
    // Step 2. Without the catch, a rejection reaches nothing at all — no FAILED event, no handler,
    // and no global rejection handler anywhere in the app — and the header spins forever because
    // the spinner renders for as long as recomputeMessage is non-null.
    expect(screen).toContain('.catch((e: unknown) => {');
    expect(screen).toContain('userFacingMessage(e, keepVisible ? REFRESH_FAILED_FALLBACK : LOAD_FAILED_FALLBACK)');
    // Step 4. Two call sites, one for each failure path, and the function they call is the only
    // thing that writes either surface — the two tabs on this screen having drifted apart is the
    // shape of the defect prd/45 is about, so one funnel rather than two branches.
    expect(screen).toContain('const reportFailure = (cause: string) => {');
    expect(screen.match(/reportFailure\(/g)?.length).toBe(2);
    expect(screen).toContain('recomputeNotice({ requested, list, cause })');
  });

  it('load takes a requested flag, defaulting to silence', () => {
    expect(screen).toContain('requested?: boolean');
    expect(screen).toContain('const requested = opts?.requested ?? false;');
  });

  it('exactly one of the two keepVisible callers is a request', () => {
    // The whole of q3(a). These two calls are what `requested` exists to tell apart: a refresh the
    // user pressed, and a staleness recompute the screen decided on by itself. Counted rather than
    // matched whole, so reformatting the call sites cannot fail this while the classification holds
    // — one `false` (hydration) and two `true` (the refresh button, and Retry).
    expect(screen.match(/requested: false/g)?.length).toBe(1);
    expect(screen.match(/requested: true/g)?.length).toBe(2);
    expect(screen).toContain('load({ keepVisible: true, requested: false, visibleCount: stored.series.length })');
  });

  it('NONE can only come from keepVisible, so a visible list cannot be mistaken for no list', () => {
    // Step 4's one derivation. Two independent flags could disagree, and the disagreement that
    // matters is "a list is on screen" + "the list is NONE", which would hand the user an error
    // view in place of a list they were reading (prd/45's edge case 4). The count only separates
    // ROWS from EMPTY; it can never produce NONE.
    expect(screen).toContain(
      "const list: VisibleList = !keepVisible ? 'NONE' : (opts?.visibleCount ?? 0) > 0 ? 'ROWS' : 'EMPTY';",
    );
  });

  it('the failure line is its own state, and the header spinner does not read it', () => {
    // prd/45's FINDING 1, and the single most important assertion in this file. q2(a) read
    // literally says to write the failure sentence into `recomputeMessage` — and the header renders
    // a spinner for as long as that variable is non-null, so a persistent sentence there would keep
    // a spinner where the refresh button belongs until the next load, re-creating the permanent
    // spinner this whole plan exists to remove. The slot is shared; the state is not.
    expect(screen).toContain('const [failureNotice, setFailureNotice] = useState<string | null>(null);');
    const spinnerCondition = screen.match(/\{state\.kind === 'LOADING' \|\| ([^?]*)\?/)?.[1] ?? '';
    expect(spinnerCondition).toContain('recomputeMessage !== null');
    expect(spinnerCondition).not.toContain('failureNotice');
  });

  it('the failure line renders above the generator notice, and clears at the start of a load', () => {
    // q6(a) both lines, failure first — they say different things, one about the attempt and one
    // about what the list is made of. And q5(a): cleared at the start of every load and on nothing
    // else, which has to be in `load` rather than in `report`, or a run that fails before its first
    // progress event leaves the previous sentence standing over a new attempt.
    expect(screen).toContain('setFailureNotice(null);');
    expect(screen.indexOf('{failureNotice !== null && (')).toBeGreaterThan(-1);
    expect(screen.indexOf('{failureNotice !== null && (')).toBeLessThan(
      screen.indexOf('{recomputeMessage !== null && ('),
    );
  });

  it('Retry is not handed a synthetic event in place of its options', () => {
    // prd/45's finding 7. `onRetry={load}` goes straight to a Button's onPress, so `load` was
    // called with a GestureResponderEvent as its `opts` and every option read as undefined — an
    // explicit Retry press classified as unrequested. The `() => void` prop type is what hid it,
    // so nothing but this assertion stops it coming back.
    expect(screen).toContain('onRetry={() => load({ requested: true })}');
    expect(screen).not.toContain('onRetry={load}');
  });
});
