// Why a show was dropped — a fixed set of six codes, never free text
// (prd/7-how-far-and-why.md §4, build_plan.md plan 16).
//
// Fixed because of where it goes: a reason reaches the taste profile, which is a third-party model
// call, and an enum is bounded, carries no personal detail and is translatable, where a text box
// would send whatever someone typed. It is also the only part of "why did you drop" that is new
// data — *where* they dropped is already in the ticks (§1 item 1).
//
// **The ranker never reads these directly** (§4, plan 16 item 3). "Boring" and "repetitive" are
// verdicts on pacing and execution, not on genre, and the only thing a genre scorer can do with
// one is penalise Shounen — the same wipe-out `DROPPED_GENRE_WEIGHT`'s comment warns about, now
// with a justification attached. They feed the *profile*, whose prose can say something a tally
// cannot ("bails on long-running battle shounen that repeat arcs").
export type DropReason =
  | 'BORING'
  | 'REPETITIVE'
  | 'STORY'
  | 'CHARACTERS'
  | 'TOO_LONG'
  | 'LOST_INTEREST';

/**
 * Every code, in the order the chips offer them — the four the user named first, then the two
 * added with them on 2026-10-19 because they carry information the other four cannot:
 *
 *  - `TOO_LONG` is what the request's own example describes ("60 episodes out of 170"), and the
 *    one verdict a model can act on without touching genre at all.
 *  - `LOST_INTEREST` is the honest common case that is *no verdict on the show*. Without it people
 *    pick `BORING` for it, and `BORING` stops meaning anything.
 *
 * **This list and the `check` constraint in `20261019020000_series_drop_reason.sql` must agree** —
 * a code here that Postgres does not allow is a write that 400s at the moment the user taps a
 * chip, and a code there that is missing here is one nothing can ever set.
 * `__tests__/dropReason.test.ts` reads the migration and holds the two together.
 */
export const DROP_REASONS: DropReason[] = [
  'BORING',
  'REPETITIVE',
  'STORY',
  'CHARACTERS',
  'TOO_LONG',
  'LOST_INTEREST',
];
