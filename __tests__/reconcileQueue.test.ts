import { isQueuedForReconcile, reconcileQueue, type ReconcileQueueInput } from '@/domain/reconcileQueue';
import { deriveSeriesStatus } from '@/domain/seriesStatus';
import type { EntryKind, ManualStatus, WatchState } from '@/domain/types';

/** One entry, written as the two things the queue's inputs actually turn on. */
type Spec = [kind: EntryKind, watchState: WatchState];

/**
 * A queue input whose `status` comes from the real `deriveSeriesStatus`, never hand-written — the
 * queue is a view over derivation's output, so a fixture that asserted its own status could
 * disagree with the app and still pass.
 */
function show(opts: {
  id?: string;
  title?: string;
  entries: Spec[];
  manualStatus?: ManualStatus;
  reviewedAt?: number | null;
}): ReconcileQueueInput {
  const entries = opts.entries.map(([kind, watchState], i) => ({ kind, orderIndex: i, watchState }));
  return {
    id: opts.id ?? 'id-1',
    title: opts.title ?? 'A Show',
    status: deriveSeriesStatus(opts.manualStatus ?? 'NONE', entries),
    entries,
    reconcileReviewedAtEpochMillis: opts.reviewedAt ?? null,
  };
}

const WATCHED: Spec = ['TV_SEASON', 'WATCHED'];
const UNWATCHED: Spec = ['TV_SEASON', 'UNWATCHED'];
const SKIPPED: Spec = ['TV_SEASON', 'WONT_WATCH'];

describe('isQueuedForReconcile', () => {
  test('a half-marked multi-season show is the case the queue exists for', () => {
    // Season 1 ticked, seasons 2 and 3 not: derivation reads 1/3 seasons, so WATCHED_PARTIAL,
    // never reviewed, three entries. All three conditions hold.
    expect(isQueuedForReconcile(show({ entries: [WATCHED, UNWATCHED, UNWATCHED] }))).toBe(true);
  });

  test('a single-entry series never enters the queue', () => {
    // One unwatched season is 0/1 — WATCHED_PARTIAL, never reviewed — but there is no second
    // season that could have gone unticked, so there is nothing to be partial about.
    expect(isQueuedForReconcile(show({ entries: [UNWATCHED] }))).toBe(false);
  });

  test('an unwatched standalone movie off a plan-to-watch list stays out', () => {
    // 0/1 movies is correct and not a reconcile question. Same one-entry rule as above, reached
    // by the other kind, which is why both rows of the PRD's table are tested rather than one.
    expect(isQueuedForReconcile(show({ entries: [['MOVIE', 'UNWATCHED']] }))).toBe(false);
  });

  test('skipped entries count as resolved, so a finished show is not queued', () => {
    // 3 watched + 2 WONT_WATCH of 5 leaves nothing unresolved, so derivation returns WATCHED and
    // the first condition fails — a show you are actually done with must not nag.
    const finished = show({ entries: [WATCHED, WATCHED, WATCHED, SKIPPED, SKIPPED] });
    expect(finished.status.kind).toBe('WATCHED');
    expect(isQueuedForReconcile(finished)).toBe(false);
  });

  test('a skip does not rescue a show that still has something outstanding', () => {
    // 3 watched + 1 skipped + 1 unwatched of 5: still WATCHED_PARTIAL, so still queued.
    expect(isQueuedForReconcile(show({ entries: [WATCHED, WATCHED, WATCHED, SKIPPED, UNWATCHED] }))).toBe(true);
  });

  test('a gap in the seasons is queued like any other partial show', () => {
    // Seasons 1 and 3 of 3 watched: the status pill reads 1/3 (the run breaks at the gap) rather
    // than 2/3, but the queue only reads the *kind*, so the figure behind it changes nothing.
    const gapped = show({ entries: [WATCHED, UNWATCHED, WATCHED] });
    expect(gapped.status).toEqual({
      kind: 'WATCHED_PARTIAL',
      watchedSeasons: 1,
      totalSeasons: 3,
      watchedMovies: 0,
      totalMovies: 0,
    });
    expect(isQueuedForReconcile(gapped)).toBe(true);
  });

  test('a dismissed show never returns', () => {
    // Same half-marked show as the first test, with a review timestamp on it: genuinely being 1/3
    // through something is a normal steady state, and dismissal is what lets the counter reach zero.
    expect(
      isQueuedForReconcile(show({ entries: [WATCHED, UNWATCHED, UNWATCHED], reviewedAt: 1_760_000_000_000 })),
    ).toBe(false);
  });

  test('a new season on a dismissed show does not re-queue it', () => {
    // The monthly sync adds a fourth season, so the status flips back to WATCHED_PARTIAL and the
    // entry count grows — but the dismissal still holds. "There is new material" is the
    // new-season badge's message, not the review queue's.
    const synced = show({ entries: [WATCHED, WATCHED, WATCHED, UNWATCHED], reviewedAt: 1_760_000_000_000 });
    expect(synced.status.kind).toBe('WATCHED_PARTIAL');
    expect(isQueuedForReconcile(synced)).toBe(false);
  });

  test('a show added with only season 1 marked queues, however it was added', () => {
    // Discover's "Watched" choice marks the first season and leaves manualStatus NONE
    // (applyAddChoice), so an additively-synced or hand-added show reaches the queue by exactly
    // the same rule as an imported one — there is no separate path to keep in step.
    expect(isQueuedForReconcile(show({ entries: [WATCHED, UNWATCHED] }))).toBe(true);
  });

  test('a show with nothing marked at all still queues', () => {
    // 0/4 with no manual status is the under-marked list this feature is for, not a plan-to-watch
    // show — an imported plan_to_watch carries the PLAN manual status, excluded below.
    expect(isQueuedForReconcile(show({ entries: [UNWATCHED, UNWATCHED, UNWATCHED, UNWATCHED] }))).toBe(true);
  });

  test.each<ManualStatus>(['PLAN', 'CURRENTLY_WATCHING', 'DROPPED', 'WATCHED_FORGOT'])(
    'a %s show is never queued, however its entries read',
    (manualStatus) => {
      // Manual status wins over derivation everywhere else in the app, and the queue is no
      // exception: the user has already said what this show is.
      expect(isQueuedForReconcile(show({ entries: [WATCHED, UNWATCHED, UNWATCHED], manualStatus }))).toBe(false);
    },
  );
});

describe('reconcileQueue', () => {
  test('orders by entry count, then title, then id', () => {
    // Four queued shows with 2, 3, 3 and 5 entries. Most entries first puts the 5 at the front
    // and the 2 at the back; the two 3s tie and break on title, A before B.
    const library = [
      show({ id: 'b', title: 'Bleach', entries: [WATCHED, UNWATCHED, UNWATCHED] }),
      show({ id: 'd', title: 'Durarara', entries: [WATCHED, UNWATCHED] }),
      show({ id: 'a', title: 'Attack on Titan', entries: [WATCHED, UNWATCHED, UNWATCHED] }),
      show({
        id: 'c',
        title: 'Code Geass',
        entries: [WATCHED, UNWATCHED, UNWATCHED, UNWATCHED, UNWATCHED],
      }),
    ];
    expect(reconcileQueue(library).queue.map((s) => s.id)).toEqual(['c', 'a', 'b', 'd']);
  });

  test('same title and same entry count still order deterministically', () => {
    // Two shows a grouping quirk named identically: the id breaks the tie, so the order survives
    // a reload rather than depending on which row Postgres returned first.
    const library = [
      show({ id: 'zz', title: 'Fate', entries: [WATCHED, UNWATCHED] }),
      show({ id: 'aa', title: 'Fate', entries: [WATCHED, UNWATCHED] }),
    ];
    expect(reconcileQueue(library).queue.map((s) => s.id)).toEqual(['aa', 'zz']);
  });

  test('leaves the shows that are not queued out, and counts only the rest', () => {
    // Of five shows, two qualify (the 3-season and the 2-season half-marked ones); the finished
    // one, the dropped one and the standalone movie do not. So the queue is 2 long and reads
    // longest-first.
    const library = [
      show({ id: 'finished', title: 'Finished', entries: [WATCHED, WATCHED] }),
      show({ id: 'partial-2', title: 'Partial Two', entries: [WATCHED, UNWATCHED] }),
      show({ id: 'dropped', title: 'Dropped', entries: [WATCHED, UNWATCHED], manualStatus: 'DROPPED' }),
      show({ id: 'partial-3', title: 'Partial Three', entries: [WATCHED, UNWATCHED, UNWATCHED] }),
      show({ id: 'movie', title: 'A Movie', entries: [['MOVIE', 'UNWATCHED']] }),
    ];
    const { queue, remainingCount } = reconcileQueue(library);
    expect(queue.map((s) => s.id)).toEqual(['partial-3', 'partial-2']);
    expect(remainingCount).toBe(2);
  });

  test('an empty library has an empty queue and a zero count', () => {
    expect(reconcileQueue([])).toEqual({ queue: [], remainingCount: 0 });
  });

  test('a library with nothing to review reaches zero', () => {
    // The PRD's criterion 4: the number can actually reach zero. Three shows — one dismissed, one
    // finished, one single-entry — and none of them qualifies.
    const library = [
      show({ id: '1', entries: [WATCHED, UNWATCHED], reviewedAt: 1_760_000_000_000 }),
      show({ id: '2', entries: [WATCHED, WATCHED] }),
      show({ id: '3', entries: [UNWATCHED] }),
    ];
    expect(reconcileQueue(library)).toEqual({ queue: [], remainingCount: 0 });
  });

  test('a 250-show import counts every queued show, not a page of them', () => {
    // 250 shows, every third one dismissed. Indices 0..249, dismissed when i % 3 === 0 — that is
    // ceil(250/3) = 84 dismissed, so 250 - 84 = 166 queued, each with 2 entries.
    const library = Array.from({ length: 250 }, (_, i) =>
      show({
        id: 's' + i,
        title: 'Show ' + i,
        entries: [WATCHED, UNWATCHED],
        reviewedAt: i % 3 === 0 ? 1_760_000_000_000 : null,
      }),
    );
    const { queue, remainingCount } = reconcileQueue(library);
    expect(remainingCount).toBe(166);
    expect(queue).toHaveLength(166);
  });

  test("hands back the caller's own objects, not copies", () => {
    // Generic over the series type so the screen keeps whatever it passed in — the review surface
    // needs the whole series to render a row, not a projection of it.
    const queued = show({ entries: [WATCHED, UNWATCHED] });
    expect(reconcileQueue([queued]).queue[0]).toBe(queued);
  });
});
