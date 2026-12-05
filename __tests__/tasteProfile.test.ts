// Plan 1 step 6's pure half. Two things here are load-bearing beyond ordinary correctness:
//
//  - **The fingerprint decides when a model call fires.** The PRD's trigger rule is "liked /
//    dropped / newly completed, and nothing else"; an episode tick short of completion must cost
//    nothing. That is a behavioural promise with a bill attached, so it is asserted directly,
//    including the tick that *does* count because it finishes a series.
//  - **The payload is the only thing that ever leaves the app.** The assertion is made on the
//    serialized body rather than the object, because that is what gets sent — a field nobody reads
//    is still a field on the wire.
//
// Every expected value below is worked out from the inputs on paper (the fingerprint strings are
// spelled out in full for exactly that reason), never copied from what the implementation printed.
import { CURRENT_PRIVACY_NOTICE_VERSION } from '../src/domain/consentGate';
import {
  buildTastePayload,
  dropPointBucket,
  hasEnoughTasteSignal,
  isTasteProfileStale,
  MIN_TASTE_VERDICTS,
  parseTasteProfile,
  tasteBucketOf,
  tasteBucketDigest,
  tasteFingerprint,
} from '@/domain/tasteProfile';
import { DROP_REASONS, DROP_REASON_LABELS, type DropReason } from '@/domain/dropReason';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import type { Series, SeriesEntry } from '@/domain/series';
import type { WatchState } from '@/domain/types';

function makeSeries(overrides: Partial<Series>): Series {
  return {
    // Deliberately distinctive, and deliberately not a plausible substring of any title below:
    // two of the tests assert these never appear in the serialized payload.
    id: 'series-id-x',
    title: 'Series',
    coverUrl: null,
    genres: [],
    rootMalId: 9999,
    type: 'SERIES',
    manualStatus: 'NONE',
    status: { kind: 'WATCHED' },
    entries: [],
    newSeasonAvailable: false,
    newSeasonAiredAtEpochMillis: null,
    dropReasons: [],
    reconcileReviewedAtEpochMillis: null,
    liked: false,
    ...overrides,
  };
}

/**
 * `total` entries, the first `resolved` of them watched. Used by the drop-point cases below and by
 * the episode-tick describe at the bottom, which built its own before this existed.
 */
function entries(resolved: number, total: number, firstMalId = 4000): SeriesEntry[] {
  return Array.from({ length: total }, (_, i) => ({
    id: `entry-${firstMalId + i}`,
    malId: firstMalId + i,
    kind: 'TV_SEASON' as const,
    orderIndex: i,
    title: `Season ${i + 1}`,
    episodeCount: 12,
    watchState: (i < resolved ? 'WATCHED' : 'UNWATCHED') as WatchState,
    airingStatus: 'FINISHED' as const,
    watchedArcKeys: null,
  }));
}

/** A dropped series with a stated shape — how many entries, how many resolved, and why. */
function dropped(opts: {
  title: string;
  rootMalId: number;
  resolved?: number;
  total?: number;
  reason?: DropReason;
  /** Several, for plan 40's cases. Deliberately NOT canonicalised here — see the prose tests. */
  reasons?: DropReason[];
}): Series {
  return makeSeries({
    id: `series-id-${opts.rootMalId}`,
    title: opts.title,
    rootMalId: opts.rootMalId,
    manualStatus: 'DROPPED',
    status: { kind: 'DROPPED' },
    entries: entries(opts.resolved ?? 0, opts.total ?? 0, opts.rootMalId * 10),
    dropReasons: opts.reasons ?? (opts.reason ? [opts.reason] : []),
  });
}

const PARTIAL_1_OF_2 = {
  kind: 'WATCHED_PARTIAL',
  watchedSeasons: 1,
  totalSeasons: 2,
  watchedMovies: 0,
  totalMovies: 0,
} as const;

// The standing fixture. Five of the seven series speak for a bucket, which is exactly
// MIN_TASTE_VERDICTS — so the gate tests below can go either side of the line by adding or
// removing one.
//
//   Alpha   1001  liked, finished          -> liked
//   Bravo   1002  dropped                  -> dropped
//   Charlie 1003  finished, not liked      -> watchedNeutral
//   Delta   1004  plan to watch            -> (none)
//   Echo    1005  1 of 2 seasons, not liked-> (none)
//   Foxtrot 1006  watched-forgot           -> watchedNeutral
//   Golf    1007  1 of 2 seasons, liked    -> liked
const LIBRARY: Series[] = [
  makeSeries({ id: 'series-id-a', title: 'Alpha', rootMalId: 1001, liked: true, status: { kind: 'WATCHED' } }),
  makeSeries({ id: 'series-id-b', title: 'Bravo', rootMalId: 1002, manualStatus: 'DROPPED', status: { kind: 'DROPPED' } }),
  makeSeries({ id: 'series-id-c', title: 'Charlie', rootMalId: 1003, status: { kind: 'WATCHED' } }),
  makeSeries({ id: 'series-id-d', title: 'Delta', rootMalId: 1004, manualStatus: 'PLAN', status: { kind: 'PLAN' } }),
  makeSeries({ id: 'series-id-e', title: 'Echo', rootMalId: 1005, status: PARTIAL_1_OF_2 }),
  makeSeries({
    id: 'series-id-f',
    title: 'Foxtrot',
    rootMalId: 1006,
    manualStatus: 'WATCHED_FORGOT',
    status: { kind: 'WATCHED_FORGOT' },
  }),
  makeSeries({ id: 'series-id-g', title: 'Golf', rootMalId: 1007, liked: true, status: PARTIAL_1_OF_2 }),
];

// Derived from the table above: the five contributing series, each as `rootMalId:bucket`, sorted.
// All five ids are four digits, so the string sort and a numeric one agree.
//
// Bravo is dropped, so it carries two more slots — its reason code and its coarse drop point — and
// the fixture deliberately sets **neither**, so both read `-`. That keeps the standing fixture a
// test of the commonest drop (one nobody annotated) and leaves the annotated cases to their own
// describes below, where the figures are stated rather than inherited.
const LIBRARY_FINGERPRINT =
  'v3:1001:liked|1002:dropped:-:-|1003:watchedNeutral|1006:watchedNeutral|1007:liked';

// The notice version a consenting account carries, since plan 49 step 6 turned this gate's input
// from "when did they consent" into "which notice did they consent to" (prd/35). Derived from the
// constant rather than written as `1`, because the gate is `>=` and the point of the test below is
// that the CURRENT version passes — a literal would start testing something else the day it is
// bumped.
const ACCEPTED_VERSION = CURRENT_PRIVACY_NOTICE_VERSION;

describe('tasteBucketOf', () => {
  test.each([
    ['a liked finished series', LIBRARY[0], 'liked'],
    ['a dropped series', LIBRARY[1], 'dropped'],
    ['a finished series', LIBRARY[2], 'watchedNeutral'],
    ['a plan-to-watch series', LIBRARY[3], null],
    ['a part-watched series nobody liked', LIBRARY[4], null],
    ['a watched-forgot series', LIBRARY[5], 'watchedNeutral'],
    ['a liked part-watched series', LIBRARY[6], 'liked'],
  ])('puts %s in %s', (_label, series, expected) => {
    expect(tasteBucketOf(series as Series)).toBe(expected);
  });

  test('a dropped series counts as dropped even if it was liked first', () => {
    // The precedence that matters most: a bail is the strongest verdict the user ever gives, and
    // reading this one as a favourite would teach the generator the opposite of the truth.
    const likedThenDropped = makeSeries({ liked: true, manualStatus: 'DROPPED', status: { kind: 'DROPPED' } });
    expect(tasteBucketOf(likedThenDropped)).toBe('dropped');
  });

  test('a currently-watching series is not yet a verdict', () => {
    const watching = makeSeries({ manualStatus: 'CURRENTLY_WATCHING', status: { kind: 'CURRENTLY_WATCHING' } });
    expect(tasteBucketOf(watching)).toBeNull();
  });
});

describe('hasEnoughTasteSignal', () => {
  test('five verdicts is enough', () => {
    // The fixture contributes exactly five (see the table): two liked, two neutral, one dropped.
    expect(MIN_TASTE_VERDICTS).toBe(5);
    expect(hasEnoughTasteSignal(LIBRARY)).toBe(true);
  });

  test('four is not', () => {
    // Dropping Charlie leaves 1001, 1002, 1006, 1007 — four verdicts.
    expect(hasEnoughTasteSignal(LIBRARY.filter((s) => s.title !== 'Charlie'))).toBe(false);
  });

  test('a library of nothing but plans and part-watched shows says nothing', () => {
    // Twelve series, zero verdicts: this is the library the PRD's small-library edge case is
    // about, and generating a profile from it would be invention rather than inference.
    const noVerdicts = Array.from({ length: 12 }, (_, i) =>
      makeSeries({ rootMalId: 2000 + i, manualStatus: 'PLAN', status: { kind: 'PLAN' } }),
    );
    expect(hasEnoughTasteSignal(noVerdicts)).toBe(false);
  });
});

describe('buildTastePayload', () => {
  test('sends three sorted lists of titles and nothing else', () => {
    const payload = buildTastePayload(LIBRARY, ACCEPTED_VERSION);
    expect(payload).toEqual({
      liked: ['Alpha', 'Golf'],
      watchedNeutral: ['Charlie', 'Foxtrot'],
      dropped: ['Bravo'],
    });
  });

  test('is byte-identical whatever order the library arrives in', () => {
    // Two devices building this from the same library must produce the same body, or an idempotent
    // request isn't idempotent. Postgres gives no ordering guarantee without an ORDER BY.
    const reversed = [...LIBRARY].reverse();
    expect(JSON.stringify(buildTastePayload(reversed, ACCEPTED_VERSION))).toBe(
      JSON.stringify(buildTastePayload(LIBRARY, ACCEPTED_VERSION)),
    );
  });

  test('the serialized body carries no identifier, and no MAL id', () => {
    // Asserted on the wire format, not the object: a field nobody reads is still a field that got
    // sent. Every id in the fixture is distinctive enough that a false pass is not possible —
    // 'series-id-' appears in no title, and no title contains a four-digit number.
    const body = JSON.stringify(buildTastePayload(LIBRARY, ACCEPTED_VERSION));

    expect(body).not.toContain('series-id-');
    for (const series of LIBRARY) {
      expect(body).not.toContain(String(series.rootMalId));
      expect(body).not.toContain(series.id);
    }
    // And no key beyond the three buckets, so a field added to Series later can't ride along.
    expect(Object.keys(JSON.parse(body))).toEqual(['liked', 'watchedNeutral', 'dropped']);
  });

  test('refuses to build anything before the privacy notice is accepted', () => {
    // The last gate in front of the only data that leaves the app. It must throw rather than
    // return an empty payload: "send nothing" would silently succeed and look like a working
    // feature with an unhelpful model.
    //
    // `null` is an account carrying no version at all — every account that predates
    // `20261203000000_privacy_notice_version.sql`, which is most of them on the day step 6 ships.
    expect(() => buildTastePayload(LIBRARY, null)).toThrow(/privacy notice/i);
  });

  test('refuses an account that accepted an OLDER notice, and allows one that accepted a later', () => {
    // The whole of what plan 49 step 6 changed here, and the reason it is two assertions rather
    // than one. §14 keeps data already collected under the rules in force when it was collected, so
    // a library may not be sent under a notice its owner never saw — that is the first line, and a
    // presence check on the old consent timestamp passed it.
    //
    // The second is the `>=` half, and it is reachable rather than theoretical: the web build is a
    // static deploy and a native build is whatever is installed, so an older bundle can be reading
    // a row a newer one wrote, and someone who accepted a LATER notice has not been under-informed.
    // Derived from the constant both ways, so neither line turns into a different test on a bump.
    expect(() => buildTastePayload(LIBRARY, CURRENT_PRIVACY_NOTICE_VERSION - 1)).toThrow(/privacy notice/i);
    expect(() => buildTastePayload(LIBRARY, CURRENT_PRIVACY_NOTICE_VERSION + 1)).not.toThrow();
  });
});

describe('dropPointBucket', () => {
  // The thresholds are thirds, compared as integers: early while resolved x 3 <= total, half while
  // resolved x 3 <= total x 2, most above that. Every expectation below is that comparison done by
  // hand on the stated entry list.
  const states = (resolved: number, total: number) => entries(resolved, total);

  test('a series with fewer than two entries has no how-far answer at all', () => {
    // The rule the user settled on 2026-10-20 when step 5 split needsEntryPicker from
    // needsDropReason: one row holds no decision about how far. Black Clover is one entry, and
    // claiming "nothing finished" for it would tell the model something false about the feature's
    // own example — the 60 episodes exist, the app just cannot see them.
    expect(dropPointBucket([])).toBeNull();
    expect(dropPointBucket(states(0, 1))).toBeNull();
    expect(dropPointBucket(states(1, 1))).toBeNull();
  });

  test('nothing resolved is its own bucket, not "early"', () => {
    // "I bailed in the first episode" is the strongest verdict there is (PRD §6 keeps it valid),
    // and it is a different statement from "I watched one season of six".
    expect(dropPointBucket(states(0, 2))).toBe('none');
    expect(dropPointBucket(states(0, 6))).toBe('none');
  });

  test('six entries spread across the three thirds', () => {
    expect(dropPointBucket(states(1, 6))).toBe('early'); // 3 <= 6
    expect(dropPointBucket(states(2, 6))).toBe('early'); // 6 <= 6, the boundary, inclusive
    expect(dropPointBucket(states(3, 6))).toBe('half'); //  9 > 6, 9 <= 12
    expect(dropPointBucket(states(4, 6))).toBe('half'); // 12 <= 12, the boundary again
    expect(dropPointBucket(states(5, 6))).toBe('most'); // 15 > 12
    expect(dropPointBucket(states(6, 6))).toBe('most'); // every entry resolved, still a drop
  });

  test('the short series land where the thirds put them, with no float luck', () => {
    // 1 of 3 is exactly a third and 2 of 3 exactly two thirds; as a float both are 0.333... and
    // 0.666..., which is why the implementation multiplies instead of dividing.
    expect(dropPointBucket(states(1, 3))).toBe('early');
    expect(dropPointBucket(states(2, 3))).toBe('half');
    expect(dropPointBucket(states(3, 3))).toBe('most');
    // Two entries: one of them is half by the same arithmetic (3 > 2, but 3 <= 4).
    expect(dropPointBucket(states(1, 2))).toBe('half');
    expect(dropPointBucket(states(2, 2))).toBe('most');
  });

  test('a skipped entry counts as progress, exactly as the meter counted it', () => {
    // isResolved, not watchState === 'WATCHED'. Four entries, one watched and one skipped: two
    // resolved, 6 > 4 and 6 <= 8, so half — and the user's own meter read 2/4 when they dropped it.
    const mixed = entries(1, 4);
    mixed[1] = { ...mixed[1], watchState: 'WONT_WATCH' };
    expect(dropPointBucket(mixed)).toBe('half');
    // The same four with only the one watched: 3 <= 4, so early.
    expect(dropPointBucket(entries(1, 4))).toBe('early');
  });
});

describe('buildTastePayload annotates the dropped bucket', () => {
  // The lines are composed from the chip label and the bucket phrase, so the expectations spell
  // out the exact string that goes on the wire.
  test('a reason and a drop point both land, in that order', () => {
    const library = [...LIBRARY, dropped({ title: 'Zulu', rootMalId: 1101, resolved: 2, total: 6, reason: 'BORING' })];
    // 2 of 6 resolved is 'early' (6 <= 6), and BORING's one label is 'Boring'.
    expect(buildTastePayload(library, ACCEPTED_VERSION).dropped).toEqual([
      'Bravo',
      'Zulu (Boring, dropped early on)',
    ]);
    expect(DROP_REASON_LABELS.BORING).toBe('Boring');
  });

  test('a one-entry show gets its reason and no how-far clause', () => {
    // Black Clover's case, which is the whole reason dropPointBucket returns null here.
    const library = [...LIBRARY, dropped({ title: 'Yankee', rootMalId: 1102, total: 1, reason: 'TOO_LONG' })];
    expect(buildTastePayload(library, ACCEPTED_VERSION).dropped).toEqual(['Bravo', 'Yankee (Too long)']);
  });

  // **Plan 40's own example** (prd/26 q4, and the user's words on 2026-11-10: "'Boring' and 'Too
  // long' are not alternatives"). Two reasons join with " and " INSIDE the existing parentheses,
  // before the drop-point phrase, so the comma still separates the reasons from the how-far and
  // the three annotations do not read as one flat list. 2 of 6 resolved is 'early'.
  test('two reasons join with " and ", before the drop point', () => {
    const library = [
      ...LIBRARY,
      dropped({ title: 'Zulu', rootMalId: 1101, resolved: 2, total: 6, reasons: ['BORING', 'TOO_LONG'] }),
    ];
    expect(buildTastePayload(library, ACCEPTED_VERSION).dropped).toEqual([
      'Bravo',
      'Zulu (Boring and Too long, dropped early on)',
    ]);
  });

  // Three: commas before, " and " between the last two. **This is where q4's own ambiguity partly
  // returns** — the commas are doing two jobs in one parenthetical — and q4 chose it knowingly
  // over a second parenthetical. Pinned so that the chosen wording is the one that ships, not so
  // that it is the best one imaginable. Labels from DROP_REASON_LABELS: Boring, Repetitive, Too
  // long.
  test('three reasons take commas before the final " and "', () => {
    const library = [
      ...LIBRARY,
      dropped({ title: 'Yankee', rootMalId: 1102, total: 1, reasons: ['BORING', 'REPETITIVE', 'TOO_LONG'] }),
    ];
    expect(buildTastePayload(library, ACCEPTED_VERSION).dropped).toEqual([
      'Bravo',
      'Yankee (Boring, Repetitive and Too long)',
    ]);
  });

  // All six, which q5 declined to cap: "permitted and self-defeating, and the interesting half is
  // what the prose does with it". Derived by hand from DROP_REASON_LABELS in DROP_REASONS order.
  test('all six read as a sentence, which is the most q5 promised', () => {
    const library = [...LIBRARY, dropped({ title: 'Whiskey', rootMalId: 1104, total: 1, reasons: [...DROP_REASONS] })];
    expect(buildTastePayload(library, ACCEPTED_VERSION).dropped).toEqual([
      'Bravo',
      "Whiskey (Boring, Repetitive, Didn't like the story, Didn't like the characters, Too long and Lost interest)",
    ]);
  });

  // **The prose reads the stored order, and does NOT re-sort** — which is the asymmetry worth
  // pinning, because `tasteFingerprint` *does* canonicalise. Every write goes through
  // `dropReasonsColumn`, so a stored set is already canonical; the fingerprint defends against a
  // lapse anyway because there a lapse costs the user a model call, and here it costs nothing but
  // two words in a prompt reading in an odd order. A test that asserted re-sorting here would be
  // asserting a defence that was deliberately not built.
  test('the prose reads the set in the order it is stored', () => {
    const library = [
      ...LIBRARY,
      dropped({ title: 'Victor', rootMalId: 1105, total: 1, reasons: ['TOO_LONG', 'BORING'] }),
    ];
    expect(buildTastePayload(library, ACCEPTED_VERSION).dropped).toEqual([
      'Bravo',
      'Victor (Too long and Boring)',
    ]);
  });

  test('a drop point with no reason given still says how far', () => {
    const library = [...LIBRARY, dropped({ title: 'Xray', rootMalId: 1103, resolved: 0, total: 6 })];
    expect(buildTastePayload(library, ACCEPTED_VERSION).dropped).toEqual([
      'Bravo',
      'Xray (dropped without finishing any of it)',
    ]);
  });

  test('a drop nobody annotated is still just a title', () => {
    // Bravo, the standing fixture: no reason, no entries. This is the commonest drop in a real
    // library and it must not grow an empty parenthesis.
    expect(buildTastePayload(LIBRARY, ACCEPTED_VERSION).dropped).toEqual(['Bravo']);
  });

  test('a reason on a series that is no longer dropped is inert, not sent', () => {
    // q6: a reason survives un-dropping as a historical verdict. It is read only for a series
    // currently in the dropped bucket, so the liked and neutral lists are bare titles whatever the
    // column says — otherwise the model would be told why someone dropped a show they now like.
    const unDropped = makeSeries({
      title: 'Whisky',
      rootMalId: 1104,
      liked: true,
      status: { kind: 'WATCHED' },
      dropReasons: ['BORING'],
      entries: entries(3, 6, 11040),
    });
    const payload = buildTastePayload([...LIBRARY, unDropped], ACCEPTED_VERSION);
    expect(payload.liked).toEqual(['Alpha', 'Golf', 'Whisky']);
    expect(JSON.stringify(payload)).not.toContain('Boring');
  });

  test('every dropped entry is still a plain string', () => {
    // The wire shape the Edge Function's readPayload gate accepts — three lists of strings and no
    // other key. The annotation is composed into the string precisely so that gate stays as narrow
    // as it was; an object here would mean loosening it.
    const library = [...LIBRARY, dropped({ title: 'Zulu', rootMalId: 1101, resolved: 2, total: 6, reason: 'STORY' })];
    const body = JSON.parse(JSON.stringify(buildTastePayload(library, ACCEPTED_VERSION)));
    expect(Object.keys(body)).toEqual(['liked', 'watchedNeutral', 'dropped']);
    for (const line of body.dropped) expect(typeof line).toBe('string');
  });
});

describe('tasteFingerprint', () => {
  test('digests the contributing series and their buckets', () => {
    expect(tasteFingerprint(LIBRARY)).toBe(LIBRARY_FINGERPRINT);
  });

  test('is independent of library order', () => {
    expect(tasteFingerprint([...LIBRARY].reverse())).toBe(LIBRARY_FINGERPRINT);
  });

  test('a library with no verdicts digests to the bare version prefix', () => {
    expect(tasteFingerprint([makeSeries({ manualStatus: 'PLAN', status: { kind: 'PLAN' } })])).toBe('v3:');
  });

  test('moves when a series is liked', () => {
    // Charlie (1003) goes from watchedNeutral to liked. Nothing else changes, and the sorted
    // position of 1003 is unchanged, so only that one segment differs.
    const liked = LIBRARY.map((s) => (s.title === 'Charlie' ? { ...s, liked: true } : s));
    expect(tasteFingerprint(liked)).toBe(
      'v3:1001:liked|1002:dropped:-:-|1003:liked|1006:watchedNeutral|1007:liked',
    );
  });

  test('moves when a series is dropped', () => {
    // Delta (1004) contributed nothing as a plan-to-watch; dropped, it becomes a verdict and the
    // digest gains a sixth segment, sorted between 1003 and 1006.
    const nowDropped = LIBRARY.map((s) =>
      s.title === 'Delta' ? { ...s, manualStatus: 'DROPPED' as const, status: { kind: 'DROPPED' as const } } : s,
    );
    expect(tasteFingerprint(nowDropped)).toBe(
      'v3:1001:liked|1002:dropped:-:-|1003:watchedNeutral|1004:dropped:-:-|1006:watchedNeutral|1007:liked',
    );
  });

  test('moves when a contributing series is removed', () => {
    const withoutBravo = LIBRARY.filter((s) => s.title !== 'Bravo');
    expect(tasteFingerprint(withoutBravo)).toBe(
      'v3:1001:liked|1003:watchedNeutral|1006:watchedNeutral|1007:liked',
    );
  });

  test('does not move when a plan-to-watch series is added', () => {
    // Adding to the backlog is not a verdict, and must not cost a model call.
    const plusPlan = [...LIBRARY, makeSeries({ rootMalId: 3001, manualStatus: 'PLAN', status: { kind: 'PLAN' } })];
    expect(tasteFingerprint(plusPlan)).toBe(LIBRARY_FINGERPRINT);
  });
});

describe('tasteBucketDigest', () => {
  // Plan 26c's split. The profile reads the reason and the drop point; the stored "For you" list
  // reads neither, and filing the list under the full fingerprint made a chip tap discard it. This
  // is the narrower digest the list is filed under instead, so these two tests are what stop the
  // two notions of change being collapsed back into one.
  const bravoWith = (over: Partial<Series>) =>
    LIBRARY.map((s) => (s.title === 'Bravo' ? { ...s, ...over } : s));

  test('is the full fingerprint without its version prefix or its dropped annotations', () => {
    // The same five series in the same sorted order, each as `rootMalId:bucket` and nothing more.
    expect(tasteBucketDigest(LIBRARY)).toBe(
      '1001:liked|1002:dropped|1003:watchedNeutral|1006:watchedNeutral|1007:liked',
    );
  });

  test('a reason and a drop point leave it alone, where they move the fingerprint', () => {
    // Both of these change tasteFingerprint (the two tests below assert exactly that), and both
    // must be invisible here. Bravo is the dropped series; six entries with two resolved is
    // 'early'.
    const annotated = bravoWith({ dropReasons: ['BORING'], entries: entries(2, 6, 10020) });
    expect(tasteBucketDigest(annotated)).toBe(tasteBucketDigest(LIBRARY));
    expect(tasteFingerprint(annotated)).not.toBe(tasteFingerprint(LIBRARY));
  });

  test('un-dropping a series does move it, because that is a bucket change', () => {
    const unDropped = bravoWith({ manualStatus: 'NONE', status: { kind: 'WATCHED' } });
    expect(tasteBucketDigest(unDropped)).not.toBe(tasteBucketDigest(LIBRARY));
  });
});

describe('tasteFingerprint across a drop reason and a drop point', () => {
  // q8's answer, asserted: both go in because both change rarely and by hand, and the drop point
  // is a coarse bucket precisely so that ticking a dropped show cannot churn it.
  const bravoWith = (over: Partial<Series>) =>
    LIBRARY.map((s) => (s.title === 'Bravo' ? { ...s, ...over } : s));

  test('setting a reason moves the digest', () => {
    // Bravo's reason slot goes from '-' to 'BORING'. Nothing else about the library changes, and
    // 1002 keeps its sorted position, so exactly one segment differs.
    expect(tasteFingerprint(bravoWith({ dropReasons: ['BORING'] }))).toBe(
      'v3:1001:liked|1002:dropped:BORING:-|1003:watchedNeutral|1006:watchedNeutral|1007:liked',
    );
  });

  // **The whole set, joined with `+`** (prd/26 q6). BORING(0) and TOO_LONG(4), so the slot reads
  // `BORING+TOO_LONG` — one segment differs from LIBRARY_FINGERPRINT and 1002 keeps its position.
  test('a set stamps every code, joined with +', () => {
    expect(tasteFingerprint(bravoWith({ dropReasons: ['BORING', 'TOO_LONG'] }))).toBe(
      'v3:1001:liked|1002:dropped:BORING+TOO_LONG:-|1003:watchedNeutral|1006:watchedNeutral|1007:liked',
    );
  });

  // **CRITERION 6, and the reason `canonicalDropReasons` is called in the fingerprint at all.**
  // A reordering the user cannot see must not cost them a model call. Asserted against a stored
  // value that is deliberately NOT canonical — which nothing in the app writes, and which is
  // exactly the lapse the defence exists for.
  test('tap order cannot change the digest', () => {
    const tapped = tasteFingerprint(bravoWith({ dropReasons: ['TOO_LONG', 'BORING'] }));
    const canonical = tasteFingerprint(bravoWith({ dropReasons: ['BORING', 'TOO_LONG'] }));
    expect(tapped).toBe(canonical);
    expect(tapped).toContain('1002:dropped:BORING+TOO_LONG:-');
  });

  // A duplicate goes the same way, for the same reason: containment accepts it, so nothing in the
  // database would stop one reaching here.
  test('a duplicated code cannot change the digest either', () => {
    expect(tasteFingerprint(bravoWith({ dropReasons: ['BORING', 'BORING'] }))).toBe(
      tasteFingerprint(bravoWith({ dropReasons: ['BORING'] })),
    );
  });

  // **Adding a second reason DOES move it**, which is the half of q6 that justifies the bump: a
  // one-reason stamp and a two-reason stamp are different strings, so the profile regenerates.
  test('adding a second reason to a one-reason show moves the digest', () => {
    expect(tasteFingerprint(bravoWith({ dropReasons: ['BORING', 'TOO_LONG'] }))).not.toBe(
      tasteFingerprint(bravoWith({ dropReasons: ['BORING'] })),
    );
  });

  test('changing the reason moves it again, and clearing it goes back', () => {
    expect(tasteFingerprint(bravoWith({ dropReasons: ['TOO_LONG'] }))).toBe(
      'v3:1001:liked|1002:dropped:TOO_LONG:-|1003:watchedNeutral|1006:watchedNeutral|1007:liked',
    );
    expect(tasteFingerprint(bravoWith({ dropReasons: [] }))).toBe(LIBRARY_FINGERPRINT);
  });

  test('the drop point fills the second slot', () => {
    // Six entries with two resolved is 'early' (see dropPointBucket), so the slot reads early with
    // no reason set.
    expect(tasteFingerprint(bravoWith({ entries: entries(2, 6, 10020) }))).toBe(
      'v3:1001:liked|1002:dropped:-:early|1003:watchedNeutral|1006:watchedNeutral|1007:liked',
    );
  });

  test('a tick inside one third costs nothing; the tick that crosses into the next does not', () => {
    // The point of bucketing rather than counting. On a dropped six-season show, 1 and 2 resolved
    // are both 'early', so the first tick changes no digest and fires no model call; the third
    // crosses into 'half' and does. A live count would have moved on every one of the six.
    const atOne = tasteFingerprint(bravoWith({ entries: entries(1, 6, 10020) }));
    const atTwo = tasteFingerprint(bravoWith({ entries: entries(2, 6, 10020) }));
    const atThree = tasteFingerprint(bravoWith({ entries: entries(3, 6, 10020) }));
    expect(atOne).toBe(atTwo);
    expect(atThree).not.toBe(atTwo);
    expect(atThree).toBe(
      'v3:1001:liked|1002:dropped:-:half|1003:watchedNeutral|1006:watchedNeutral|1007:liked',
    );
    // And so the profile only goes stale on the crossing tick.
    expect(isTasteProfileStale(atOne, bravoWith({ entries: entries(2, 6, 10020) }))).toBe(false);
    expect(isTasteProfileStale(atOne, bravoWith({ entries: entries(3, 6, 10020) }))).toBe(true);
  });

  test('a one-entry dropped show cannot churn the digest by being ticked', () => {
    // Its drop point is null either way, so the slot stays '-' whether the single entry is watched
    // or not. The reason is the only thing that can move it.
    const unwatched = tasteFingerprint(bravoWith({ entries: entries(0, 1, 10020) }));
    const watched = tasteFingerprint(bravoWith({ entries: entries(1, 1, 10020) }));
    expect(unwatched).toBe(LIBRARY_FINGERPRINT);
    expect(watched).toBe(LIBRARY_FINGERPRINT);
  });

  test('a reason on a series that is not dropped is not in the digest either', () => {
    // The other half of q6's inertness: the payload ignores a stale reason, and so must the
    // staleness check — otherwise un-dropping a show would leave a profile permanently stale
    // against a field nothing sends.
    const charlieWithReason = LIBRARY.map((s) =>
      s.title === 'Charlie' ? { ...s, dropReasons: ['BORING' as const], entries: entries(3, 6, 10030) } : s,
    );
    expect(tasteFingerprint(charlieWithReason)).toBe(LIBRARY_FINGERPRINT);
  });
});

describe('tasteFingerprint across an episode tick', () => {
  // A five-season series with no manual status, so its status is genuinely derived rather than
  // hand-asserted — the thing under test is how progress interacts with the fingerprint, and
  // stating the status by hand would test nothing but the fixture.
  function tickingSeries(watchedSeasons: number): Series {
    const entries: SeriesEntry[] = Array.from({ length: 5 }, (_, i) => ({
      id: `tick-entry-${i}`,
      malId: 4000 + i,
      kind: 'TV_SEASON' as const,
      orderIndex: i,
      title: `Season ${i + 1}`,
      episodeCount: 12,
      watchState: (i < watchedSeasons ? 'WATCHED' : 'UNWATCHED') as WatchState,
      airingStatus: 'FINISHED' as const,
      watchedArcKeys: null,
    }));
    return makeSeries({
      id: 'series-id-tick',
      title: 'Hotel',
      rootMalId: 1008,
      entries,
      status: deriveSeriesStatus('NONE', entries),
    });
  }

  test('a tick short of the end changes nothing', () => {
    // 3 of 5 and 4 of 5 both derive to WATCHED_PARTIAL, which is no bucket — so the digest is the
    // fixture's own, unchanged, at both. This is the PRD's "an episode tick must not fire a model
    // call", asserted at the only place it can be.
    expect(tasteFingerprint([...LIBRARY, tickingSeries(3)])).toBe(LIBRARY_FINGERPRINT);
    expect(tasteFingerprint([...LIBRARY, tickingSeries(4)])).toBe(LIBRARY_FINGERPRINT);
  });

  test('the tick that finishes the series does change it', () => {
    // 5 of 5 derives to WATCHED, so 1008 joins the neutral bucket. It sorts last, after 1007.
    expect(tasteFingerprint([...LIBRARY, tickingSeries(5)])).toBe(
      `${LIBRARY_FINGERPRINT}|1008:watchedNeutral`,
    );
  });

  test('and so the profile only goes stale on the finishing tick', () => {
    expect(isTasteProfileStale(LIBRARY_FINGERPRINT, [...LIBRARY, tickingSeries(4)])).toBe(false);
    expect(isTasteProfileStale(LIBRARY_FINGERPRINT, [...LIBRARY, tickingSeries(5)])).toBe(true);
  });
});

describe('isTasteProfileStale', () => {
  test('a matching fingerprint is fresh', () => {
    expect(isTasteProfileStale(LIBRARY_FINGERPRINT, LIBRARY)).toBe(false);
  });

  test('no stored profile is stale by definition', () => {
    // Which is what makes "Describe my taste" and "Regenerate" one code path.
    expect(isTasteProfileStale(null, LIBRARY)).toBe(true);
  });
});

describe('parseTasteProfile', () => {
  test('accepts a well-formed profile', () => {
    expect(
      parseTasteProfile({
        summary: 'You go for slow-burn character drama.',
        seeksOut: ['slow burn', 'character drama'],
        tolerates: ['shonen action'],
        avoids: ['gag comedy'],
      }),
    ).toEqual({
      summary: 'You go for slow-burn character drama.',
      seeksOut: ['slow burn', 'character drama'],
      tolerates: ['shonen action'],
      avoids: ['gag comedy'],
    });
  });

  test('trims the summary and the descriptors', () => {
    const parsed = parseTasteProfile({ summary: '  Spaced out.  ', seeksOut: [' padded '] });
    expect(parsed).toEqual({ summary: 'Spaced out.', seeksOut: ['padded'], tolerates: [], avoids: [] });
  });

  test.each([
    ['null', null],
    ['undefined', undefined],
    ['a bare string', 'You like anime.'],
    ['an object with no summary', { seeksOut: ['a'] }],
    ['a whitespace-only summary', { summary: '   ' }],
    ['a non-string summary', { summary: 42 }],
  ])('rejects %s', (_label, raw) => {
    // Returning null rather than throwing is what lets the card degrade to "no profile yet" with
    // a working regenerate button, instead of taking the screen down — guardrail #5 one layer out.
    expect(parseTasteProfile(raw)).toBeNull();
  });

  test('drops junk out of the descriptor lists rather than failing', () => {
    // A usable summary with one malformed list is still a usable profile; the alternative is
    // throwing away a good generation over a field the user barely reads.
    const parsed = parseTasteProfile({
      summary: 'Fine.',
      seeksOut: 'not a list',
      tolerates: ['keep', 3, null, '', '  ', 'this'],
      avoids: [],
    });
    expect(parsed).toEqual({ summary: 'Fine.', seeksOut: [], tolerates: ['keep', 'this'], avoids: [] });
  });
});
