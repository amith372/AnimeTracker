/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { ONE_PIECE_MAL_ID } from '@/domain/arcs';
import {
  importedWatchState,
  mapMalListStatus,
  mergeSeriesManualStatus,
  type ImportedEntryStatus,
} from '@/domain/importStatus';
import { mapAiringStatus } from '@/domain/reconcileSeries';
import type { ManualStatus } from '@/domain/types';

const COMPLETED: ImportedEntryStatus = { kind: 'COMPLETED' };
const manual = (status: ManualStatus): ImportedEntryStatus => ({ kind: 'MANUAL', status });

test('maps each MAL status to the expected imported status', () => {
  expect(mapMalListStatus('completed')).toEqual(COMPLETED);
  expect(mapMalListStatus('watching')).toEqual(manual('CURRENTLY_WATCHING'));
  expect(mapMalListStatus('on_hold')).toEqual(manual('CURRENTLY_WATCHING'));
  expect(mapMalListStatus('dropped')).toEqual(manual('DROPPED'));
  expect(mapMalListStatus('plan_to_watch')).toEqual(manual('PLAN'));
});

test('dropped wins over every other status', () => {
  const statuses = [COMPLETED, manual('CURRENTLY_WATCHING'), manual('DROPPED')];
  expect(mergeSeriesManualStatus(statuses)).toBe('DROPPED');
});

test('currently watching wins over plan and completed', () => {
  const statuses = [COMPLETED, manual('PLAN'), manual('CURRENTLY_WATCHING')];
  expect(mergeSeriesManualStatus(statuses)).toBe('CURRENTLY_WATCHING');
});

test('all plan_to_watch with nothing completed stays PLAN', () => {
  const statuses = [manual('PLAN'), manual('PLAN')];
  expect(mergeSeriesManualStatus(statuses)).toBe('PLAN');
});

test('completed plus plan_to_watch falls through to auto-derive as NONE', () => {
  const statuses = [COMPLETED, manual('PLAN')];
  expect(mergeSeriesManualStatus(statuses)).toBe('NONE');
});

test('all completed auto-derives as NONE', () => {
  expect(mergeSeriesManualStatus([COMPLETED, COMPLETED])).toBe('NONE');
});

test('empty list defaults to NONE', () => {
  expect(mergeSeriesManualStatus([])).toBe('NONE');
});

test('maps MAL airing status strings, defaulting unknown values to FINISHED', () => {
  expect(mapAiringStatus('currently_airing')).toBe('AIRING');
  expect(mapAiringStatus('not_yet_aired')).toBe('NOT_YET_AIRED');
  expect(mapAiringStatus('finished_airing')).toBe('FINISHED');
  expect(mapAiringStatus(null)).toBe('FINISHED');
});

// Plan 42 step 4 (prd/28 q5, answered "guard it"): the import path used to write a bare
// `COMPLETED ? 'WATCHED' : 'UNWATCHED'` with no arc-tracked exclusion, so an imported-complete One
// Piece landed as a WATCHED season over twelve unticked arcs — and the first arc tap recomputed the
// entry from the resulting key set and sent the series BACKWARDS. Every figure below is derived
// from the rule (`completed` AND tickable), never read off a run.
//
// 21 is One Piece and is the only arc-tracked id in ARC_REGISTRY today, which is why it is imported
// by name rather than written as a literal: when a second show is registered these cases should
// keep passing without an edit, and a literal would have hidden that.
describe('importedWatchState', () => {
  const entry = (malId: number) => ({ malId });

  // The defect itself. This is the assertion that was impossible to make before the rule had a
  // name: the old code's two inputs were composed inline in a repository that cannot be imported
  // without a Supabase client.
  test('a completed ARC-TRACKED entry stays UNWATCHED', () => {
    expect(importedWatchState(COMPLETED, entry(ONE_PIECE_MAL_ID))).toBe('UNWATCHED');
  });

  test('a completed ordinary entry is WATCHED', () => {
    expect(importedWatchState(COMPLETED, entry(1))).toBe('WATCHED');
    expect(importedWatchState(COMPLETED, entry(5114))).toBe('WATCHED');
  });

  // prd/28's "an imported `watching` arc-tracked entry" edge case: already right, and the guard
  // must not reach further than it needs to. CURRENTLY_WATCHING becomes a series-level manual
  // status; the entry itself stays unwatched with an empty arc list either way.
  test('a non-completed entry is UNWATCHED whether or not it is arc-tracked', () => {
    expect(importedWatchState(manual('CURRENTLY_WATCHING'), entry(ONE_PIECE_MAL_ID))).toBe('UNWATCHED');
    expect(importedWatchState(manual('CURRENTLY_WATCHING'), entry(1))).toBe('UNWATCHED');
    expect(importedWatchState(manual('DROPPED'), entry(1))).toBe('UNWATCHED');
    expect(importedWatchState(manual('PLAN'), entry(1))).toBe('UNWATCHED');
  });

  // An entry pulled in only to resolve relations, not on the user's list at all — fetchDetailClosure
  // walks wider than the list, so `statusByMalId.get` returns undefined for these.
  test('an entry that is not on the list at all is UNWATCHED', () => {
    expect(importedWatchState(undefined, entry(1))).toBe('UNWATCHED');
    expect(importedWatchState(undefined, entry(ONE_PIECE_MAL_ID))).toBe('UNWATCHED');
  });
});

// ⚠️ THE ONE ASSERTION ABOVE CANNOT MAKE, and it is the one the defect actually needed.
//
// Reverting the CALL SITE to the old inline test -- leaving importedWatchState defined, correct and
// never called -- passes every behavioural case above and the whole suite. That mutation was run and
// it survived, which makes it the only mutation in this file's bar that a behavioural test cannot
// reach: toReconcileSeries is module-private and ImportRepository.ts pulls in the Supabase client,
// so there is nothing importable to point an expectation at. So this arm reads the source instead,
// the way ten other files in this suite read a screen's source, and it is honest about asserting
// TEXT rather than behaviour.
//
// It strips comments first, and that is not boilerplate: a negative assertion over source text is
// falsified by prose ABOUT the code exactly as a positive one is satisfied by it -- plan 41 step 2
// hit this running backwards, when a comment naming `fontSize` as the thing not to add turned its
// own assertion red. The comment at the call site names the inline form it replaced, so without the
// strip this arm would fail on the fix it exists to protect.
describe('the import path routes through the rule', () => {
  const source = readFileSync(join(__dirname, '..', 'src/repositories/ImportRepository.ts'), 'utf8');
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\r\n]*/g, '');

  test('writes watchState through importedWatchState and nothing else', () => {
    const writes = code.match(/watchState:[^\n]*/g) ?? [];
    expect(writes).toEqual(['watchState: importedWatchState(imported, entry),']);
  });

  // The bare composition the guard replaced, in the shape it had on disk until 2026-12-24. Pinned
  // as a negative because re-inlining it is the specific regression -- it reads as a complete,
  // plausible rule and is wrong only in what it leaves out.
  test('no bare COMPLETED-to-WATCHED test survives anywhere in the file', () => {
    expect(code).not.toContain("'COMPLETED' ? 'WATCHED'");
  });
});
