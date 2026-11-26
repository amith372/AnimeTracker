// src/domain/syncResult.ts — plan 64 step 2's sentence, and the normalization that feeds it.
//
// **Every expectation here is derived on paper from the inputs, never read off what the
// implementation returned** (`build_plan.md`'s rule, and CLAUDE.md's). The assembly rule is fixed
// and small enough to do by hand: with no failure, one of the two strings the button has always
// said; with a failure, the clauses in a fixed order — what went wrong, whether the run was cut
// short, what was found, what could not be checked, what was not fully checked, and whether
// retrying is worth it — joined by single spaces.
//
// The three cases worth knowing are the ones that came out of the sign-off rather than out of a
// question: a series counted in two counts at once (q2(a)), an aborted run that must not claim
// "0 new seasons" (finding 3), and the precedence between classes (finding 4).
import { describeSyncRun, readSyncRun, worstFailureClass, type SyncFailureClass, type SyncRunResult } from '@/domain/syncResult';

/** A healthy run with nothing found — the zero value every case below varies from. */
function run(overrides: Partial<SyncRunResult> = {}): SyncRunResult {
  return {
    seriesWithNewSeasons: 0,
    seriesUnreachable: 0,
    seriesIncomplete: 0,
    failureClasses: [],
    stoppedEarly: false,
    accountsFailed: 0,
    ...overrides,
  };
}

describe('worstFailureClass', () => {
  it('is null when nothing failed', () => {
    expect(worstFailureClass([])).toBeNull();
  });

  it.each<[SyncFailureClass[], SyncFailureClass]>([
    [['transient'], 'transient'],
    [['not-accepting'], 'not-accepting'],
    [['rate-limited'], 'rate-limited'],
    // not-accepting outranks transient: it is total rather than per-series, and it is the one class
    // a user cannot act on, so it must not hide behind "couldn't reach MyAnimeList".
    [['transient', 'not-accepting'], 'not-accepting'],
    // rate-limited outranks both: it is terminal, and it means the result is incomplete by our own
    // choice rather than by anything MAL did to a single series.
    [['transient', 'rate-limited'], 'rate-limited'],
    [['not-accepting', 'rate-limited'], 'rate-limited'],
    [['transient', 'not-accepting', 'rate-limited'], 'rate-limited'],
  ])('picks %p -> %s', (classes, expected) => {
    expect(worstFailureClass(classes)).toBe(expected);
  });

  it('does not care what order the classes arrive in', () => {
    expect(worstFailureClass(['rate-limited', 'transient'])).toBe('rate-limited');
    expect(worstFailureClass(['transient', 'rate-limited'])).toBe('rate-limited');
  });
});

describe('describeSyncRun, with nothing failed', () => {
  // These two strings are byte-identical to what app/(tabs)/index.tsx said before this plan, and
  // they stay that way on purpose: the healthy path is what check AH measured, and this plan's
  // business is the failure path. No trailing period, and "series" per GLOSSARY.md.
  it('says nothing was found', () => {
    expect(describeSyncRun(run())).toBe('No new seasons found');
  });

  it('counts what was found', () => {
    expect(describeSyncRun(run({ seriesWithNewSeasons: 3 }))).toBe('3 series have new seasons');
  });
});

describe('describeSyncRun, with a failure', () => {
  it('names a withdrawn or misconfigured client id, and does not promise a retry', () => {
    // The guardrail #5 case, and the whole reason this plan exists: before it, this run said
    // "No new seasons found" on every press, forever.
    expect(describeSyncRun(run({ seriesUnreachable: 14, failureClasses: ['not-accepting'] }))).toBe(
      "MyAnimeList isn't accepting requests from this app. 14 series couldn't be checked. Trying again won't help.",
    );
  });

  it('reports a series that both gained seasons and lost its chain', () => {
    // q2(a): the counts are not a partition. One series here is in seriesWithNewSeasons *and*
    // seriesIncomplete, and the sentence stays true of that because "wasn't fully checked" is a
    // statement about a chain rather than the naming of a second series.
    expect(
      describeSyncRun(run({ seriesWithNewSeasons: 2, seriesIncomplete: 1, failureClasses: ['transient'] })),
    ).toBe("Couldn't reach MyAnimeList. 2 series have new seasons. 1 series wasn't fully checked. Try again later.");
  });

  it('pluralizes the verb on an incomplete count, since "series" does not change', () => {
    expect(describeSyncRun(run({ seriesIncomplete: 2, failureClasses: ['transient'] }))).toBe(
      "Couldn't reach MyAnimeList. 2 series weren't fully checked. Try again later.",
    );
  });

  it('says an aborted run stopped early, and carries no count of what it never attempted', () => {
    expect(
      describeSyncRun(
        run({ seriesWithNewSeasons: 2, seriesUnreachable: 1, failureClasses: ['rate-limited'], stoppedEarly: true }),
      ),
    ).toBe(
      'MyAnimeList is limiting requests right now. The check stopped early. 2 series have new seasons. 1 series couldn\'t be checked. Try again later.',
    );
  });

  it('never claims "no new seasons" on a run that failed', () => {
    // Finding 3, and the one consequence of q5(a) that is easy to get wrong: nothing was
    // established about the series the sweep never reached, so "0 shows have new seasons" would be
    // a claim about a library it never looked at.
    const sentence = describeSyncRun(
      run({ seriesUnreachable: 1, failureClasses: ['rate-limited'], stoppedEarly: true }),
    );
    expect(sentence).toBe(
      "MyAnimeList is limiting requests right now. The check stopped early. 1 series couldn't be checked. Try again later.",
    );
    expect(sentence).not.toContain('No new seasons');
    expect(sentence).not.toContain('0 series');
  });

  it('puts the failure first, so one failed series never reads as a success with a footnote', () => {
    // Edge cases 1 and 2. A single series, a single failure: the sentence must not imply a result.
    const sentence = describeSyncRun(run({ seriesUnreachable: 1, failureClasses: ['transient'] }));
    expect(sentence).toBe("Couldn't reach MyAnimeList. 1 series couldn't be checked. Try again later.");
    expect(sentence.startsWith("Couldn't reach MyAnimeList.")).toBe(true);
  });

  it('names only the highest-precedence class when a run produced several', () => {
    expect(
      describeSyncRun(run({ seriesUnreachable: 4, failureClasses: ['transient', 'not-accepting'] })),
    ).toBe("MyAnimeList isn't accepting requests from this app. 4 series couldn't be checked. Trying again won't help.");
  });
});

describe('readSyncRun', () => {
  it('reads the response the deployed function sent before step 2 as a healthy run', () => {
    // The constraint that matters between this client landing and the user deploying: the old
    // bundle returns one field, and the three missing counts must read as 0 rather than reaching a
    // sentence as undefined or NaN.
    expect(readSyncRun({ seriesWithNewSeasons: 0 })).toEqual(run());
    expect(describeSyncRun(readSyncRun({ seriesWithNewSeasons: 0 }))).toBe('No new seasons found');
    expect(describeSyncRun(readSyncRun({ seriesWithNewSeasons: 2 }))).toBe('2 series have new seasons');
  });

  it('survives an empty, null or undefined payload', () => {
    expect(readSyncRun({})).toEqual(run());
    expect(readSyncRun(null)).toEqual(run());
    expect(readSyncRun(undefined)).toEqual(run());
  });

  it.each([
    [-1, 0],
    [0, 0],
    [1.7, 1],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
  ])('reads a count of %p as %p', (given, expected) => {
    expect(readSyncRun({ seriesUnreachable: given }).seriesUnreachable).toBe(expected);
  });

  it('reads a non-numeric count as 0', () => {
    expect(readSyncRun({ seriesWithNewSeasons: '3' as unknown as number }).seriesWithNewSeasons).toBe(0);
  });

  it('dedupes the classes and orders them by precedence', () => {
    expect(readSyncRun({ failureClasses: ['transient', 'rate-limited', 'transient'] }).failureClasses).toEqual([
      'rate-limited',
      'transient',
    ]);
  });

  it('reads an unrecognized class as transient rather than as success', () => {
    // A later server version adding a fourth class must not make an older client word the healthy
    // sentence over a failed run — which is the exact defect this plan removes.
    expect(readSyncRun({ failureClasses: ['teapot'] }).failureClasses).toEqual(['transient']);
    expect(describeSyncRun(readSyncRun({ failureClasses: ['teapot'], seriesUnreachable: 1 }))).toBe(
      "Couldn't reach MyAnimeList. 1 series couldn't be checked. Try again later.",
    );
  });

  it('keeps a recognized class and drops an unrecognized one beside it', () => {
    expect(readSyncRun({ failureClasses: ['teapot', 'rate-limited'] }).failureClasses).toEqual(['rate-limited']);
  });

  it('wraps a malformed non-array failureClasses rather than dropping it', () => {
    // Wrapped, not discarded — so a recognizable class survives the malformed shape it arrived in,
    // and an unrecognizable one still lands on transient by the rule above. (Written expecting
    // 'transient' for both; the first case is the implementation being right and the paper
    // derivation being wrong, which is the only reason this comment exists.)
    expect(readSyncRun({ failureClasses: 'rate-limited' }).failureClasses).toEqual(['rate-limited']);
    expect(readSyncRun({ failureClasses: 'teapot' }).failureClasses).toEqual(['transient']);
    expect(readSyncRun({ failureClasses: 7 }).failureClasses).toEqual(['transient']);
  });

  it('reads stoppedEarly only from a real true', () => {
    expect(readSyncRun({ stoppedEarly: true }).stoppedEarly).toBe(true);
    expect(readSyncRun({ stoppedEarly: 'yes' }).stoppedEarly).toBe(false);
    expect(readSyncRun({}).stoppedEarly).toBe(false);
  });

  // Plan 66 q5(a)'s fourth integer. It goes through the same `count` as the other three, so the
  // same derivations hold: the figures below are read off the normalization rule (missing,
  // negative, zero and non-numeric are all 0; a fraction floors), not off a run of the code.
  it.each([
    [-2, 0],
    [0, 0],
    [1, 1],
    [2.9, 2],
    [Number.NaN, 0],
  ])('reads accountsFailed of %p as %p', (given, expected) => {
    expect(readSyncRun({ accountsFailed: given }).accountsFailed).toBe(expected);
  });

  it('reads a response from a deployment before plan 66 as 0 accounts failed', () => {
    // Same constraint as the pre-step-2 case above, one plan later: the deployed bundle sends
    // three counts and no accountsFailed, and the absent field must read as 0.
    expect(
      readSyncRun({ seriesWithNewSeasons: 1, seriesUnreachable: 0, seriesIncomplete: 0 }).accountsFailed,
    ).toBe(0);
    expect(readSyncRun({ accountsFailed: '1' as unknown as number }).accountsFailed).toBe(0);
  });
});

describe('describeSyncRun, with the budget spent and nothing broken', () => {
  // Plan 66 step 3's own branch, and it was unreachable before that step: the only producer of
  // `stoppedEarly` was a 429, which also names `rate-limited`, so there was always a failure to
  // word. Every string below is assembled on paper from the clause order in the function's doc
  // comment — the stop, then what was found, then the retry \u2014 joined by single spaces.
  it('says it stopped, and does not claim nothing was found', () => {
    // The clause that matters: NOT 'No new seasons found'. The sweep never looked at the rest of
    // the library, so zero is not something it is entitled to report.
    expect(describeSyncRun(run({ stoppedEarly: true }))).toBe('The check stopped early. Try again later.');
  });

  it('still reports what it did find before it stopped', () => {
    expect(describeSyncRun(run({ stoppedEarly: true, seriesWithNewSeasons: 3 }))).toBe(
      'The check stopped early. 3 series have new seasons. Try again later.',
    );
  });

  it('is not a failure sentence: nothing names MyAnimeList and nothing is blamed', () => {
    const said = describeSyncRun(run({ stoppedEarly: true, seriesWithNewSeasons: 1 }));
    expect(said).toBe('The check stopped early. 1 series have new seasons. Try again later.');
    expect(said).not.toContain('MyAnimeList');
    expect(said).not.toContain("Couldn't");
    expect(said).not.toContain('No new seasons found');
  });

  it('leaves the two healthy sentences exactly as they were when the budget held', () => {
    // Criterion 5: this step adds a third outcome, it does not reword the first two.
    expect(describeSyncRun(run())).toBe('No new seasons found');
    expect(describeSyncRun(run({ seriesWithNewSeasons: 1 }))).toBe('1 series have new seasons');
  });

  it('keeps the failure wording when a run both failed and stopped early', () => {
    // The 429 case, unchanged from plan 64: the failure is still named first, and the stop is a
    // clause inside it rather than a sentence of its own.
    expect(describeSyncRun(run({ stoppedEarly: true, failureClasses: ['rate-limited'] }))).toBe(
      'MyAnimeList is limiting requests right now. The check stopped early. Try again later.',
    );
  });

  it('says nothing about a failed account here either', () => {
    expect(describeSyncRun(run({ stoppedEarly: true, accountsFailed: 2 }))).toBe(
      'The check stopped early. Try again later.',
    );
  });
});

describe('describeSyncRun and accountsFailed', () => {
  // Sign-off finding 4: the count is read and then deliberately not said. Only the button builds a
  // sentence, the button sweeps exactly one account, and an account is not something its screen
  // knows about — so these two sentences are byte-identical to the same runs with the count at 0.
  it('says nothing about a failed account on a healthy run', () => {
    expect(describeSyncRun(run({ accountsFailed: 1 }))).toBe('No new seasons found');
    expect(describeSyncRun(run({ accountsFailed: 4, seriesWithNewSeasons: 2 }))).toBe('2 series have new seasons');
  });

  it('says nothing about it on a failed run either', () => {
    expect(describeSyncRun(run({ accountsFailed: 1, failureClasses: ['transient'] }))).toBe(
      "Couldn't reach MyAnimeList. Try again later.",
    );
    expect(
      describeSyncRun(run({ accountsFailed: 9, failureClasses: ['transient'], seriesIncomplete: 1 })),
    ).toBe("Couldn't reach MyAnimeList. 1 series wasn't fully checked. Try again later.");
  });
});
