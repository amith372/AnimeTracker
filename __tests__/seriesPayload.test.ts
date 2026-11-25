// What `toSeriesPayload` hands the `add_series` RPC, held against what that function's SQL
// actually reads — prd/7-how-far-and-why.md §8 step 5's second half, and the one the PRD calls
// "the one most likely to be silently dropped".
//
// It is worth a test of its own precisely because its failure is invisible. A payload missing
// `drop_reasons` inserts a perfectly good series row with every other column correct; the only
// symptom is a reason the user chose being gone next time they look, with nothing in any log and
// no error anywhere. So this reads the migration and checks each key the function consumes is a
// key the builder produces — the same technique `__tests__/dropReason.test.ts` uses on the `check`
// constraint, and for the same reason: the two halves live in two languages and nothing else
// compiles them together.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { toSeriesPayload } from '@/repositories/seriesMapping';
import type { ReconcileEntry, ReconcileSeries } from '@/domain/reconcileSeries';

// The migration that last replaced add_series. A later one replacing it again has to be named
// here, which is deliberate: this file is only honest about the version of the function that is
// actually deployed, and a stale path would quietly test nothing.
const migration = readFileSync(
  join(__dirname, '..', 'supabase', 'migrations', '20261125000000_series_drop_reasons.sql'),
  'utf8',
);

/** Just the `add_series` body, so a `payload->>` elsewhere in the file cannot be mistaken for one
 * of its reads. */
const addSeriesBody = migration.slice(migration.indexOf('create or replace function public.add_series'));

function entry(malId: number, orderIndex: number): ReconcileEntry {
  return {
    malId,
    kind: 'TV_SEASON',
    orderIndex,
    title: `Entry ${malId}`,
    episodeCount: 12,
    airingStatus: 'FINISHED',
    watchState: 'UNWATCHED',
  };
}

function series(overrides: Partial<ReconcileSeries> = {}): ReconcileSeries {
  return {
    title: 'Test show',
    coverUrl: null,
    genres: ['Action'],
    rootMalId: 1,
    type: 'SERIES',
    manualStatus: 'NONE',
    entries: [entry(10, 0), entry(11, 1)],
    ...overrides,
  };
}

describe('toSeriesPayload', () => {
  // A reason chosen in the Add dialog's Dropped path, present under the snake_case key the SQL
  // reads. The whole of step 5's Add-side half is this one key arriving — as an array since
  // plan 40 (prd/26), because the column is jsonb and `add_series` reads it with a single arrow.
  test('carries drop_reasons when the user gave a reason', () => {
    expect(toSeriesPayload(series({ manualStatus: 'DROPPED', dropReasons: ['BORING'] }))).toMatchObject({
      manual_status: 'DROPPED',
      drop_reasons: ['BORING'],
    });
  });

  // Several, which is what plan 40 added. Handed over as tapped — TOO_LONG(4) then BORING(0) —
  // and sent in DROP_REASONS order, because the stored value is the canonical one (criterion 6:
  // containment ignores order, so nothing downstream would catch a reordering).
  test('sends a whole set, canonicalised', () => {
    const payload = toSeriesPayload(series({ dropReasons: ['TOO_LONG', 'BORING'] }));
    expect(payload.drop_reasons).toEqual(['BORING', 'TOO_LONG']);
  });

  // The field is optional on the domain object — the import and additive-sync paths never set one
  // — and `null` is what Postgres has to receive, not a missing key. They behave identically
  // through `payload->'drop_reasons'`, but `undefined` disappears from a JSON body entirely, so
  // asserting the key is present and null is asserting the thing a reader can check.
  test('sends an explicit null when no reason was given', () => {
    const payload = toSeriesPayload(series());
    expect(payload.drop_reasons).toBeNull();
    expect('drop_reasons' in payload).toBe(true);
  });

  // **An empty set is `null` on the wire, not `[]`** — the inverse of `toDomainSeries`' `?? []`,
  // and not a cosmetic choice: the column's `check` forbids an empty array (prd/26 q2), so sending
  // one would be a rejected insert rather than a tidier way of saying "no reasons". This is the
  // one case where the domain's spelling of nothing and Postgres' differ, so it is pinned.
  test('an empty set becomes null rather than an empty array', () => {
    const payload = toSeriesPayload(series({ dropReasons: [] }));
    expect(payload.drop_reasons).toBeNull();
  });

  /**
   * Every key this builder sends is a key the deployed function reads — checked in that direction
   * and not the other, because only that direction is a bug.
   *
   * A key the builder sends and the SQL ignores is silently lost, which is the whole failure this
   * file exists for: `dropReasons` instead of `drop_reasons` would insert cleanly and record
   * nothing. The reverse is legitimate and three keys are deliberately in it —
   * `new_season_available`, `new_season_aired_at` and `liked` are read with a `coalesce` and never
   * sent, because a show being added has no new season and is not liked yet, so the column
   * defaults are the right answer and repeating them in the payload would be the client asserting
   * something it does not know.
   *
   * The SQL side is derived rather than listed by hand: a hand-written list would be a second
   * copy of the function's signature with the same drift problem the real one has.
   */
  test('sends no key add_series would ignore', () => {
    const readByFunction = new Set([...addSeriesBody.matchAll(/payload->>?'([a-z_]+)'/g)].map((m) => m[1]));
    const payload = toSeriesPayload(series({ dropReasons: ['TOO_LONG'] }));
    const sent = Object.keys(payload);
    // Seven: title, cover_url, genres, root_mal_id, type, manual_status, drop_reasons — plus
    // entries, which the loop reads as `payload->'entries'`. Counted so that a builder reduced to
    // an empty object cannot pass this test by having nothing left to check.
    expect(sent).toHaveLength(8);
    for (const key of sent) {
      expect([...readByFunction]).toContain(key);
    }
  });
});
