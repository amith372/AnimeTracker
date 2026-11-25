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
 * **This list and the `check` constraint in `20261125000000_series_drop_reasons.sql` must agree** —
 * a code here that Postgres does not allow is a write that 400s at the moment the user taps a
 * chip, and a code there that is missing here is one nothing can ever set.
 * `__tests__/dropReason.test.ts` reads the migration and holds the two together.
 *
 * **The authoritative constraint moved on 2026-11-25** (prd/26 step 2), from the single-code
 * `drop_reason` column to the `drop_reasons` jsonb array that replaced it. The old column and its
 * own `check` are still in the table, backfilled and no longer written, until a later migration
 * drops them (prd/26 q3) — so this list is held against the new file, which is the one a write
 * actually passes through.
 */
export const DROP_REASONS: DropReason[] = [
  'BORING',
  'REPETITIVE',
  'STORY',
  'CHARACTERS',
  'TOO_LONG',
  'LOST_INTEREST',
];

/**
 * What each code reads as on a chip.
 *
 * **One label per code, deliberately — not a short form and a long form.** That split exists for
 * statuses (`src/theme/statusChipLabels.ts` against `src/domain/statusLabel.ts`), and
 * `build_plan.md` plan 18 is the bug report for the two having drifted apart. A reason is only
 * ever offered as a chip, in one place, so one string is the whole vocabulary and there is nothing
 * to keep in agreement.
 *
 * Worded from the request itself (plan 16: *"'boring' 'repetitive' 'didn't like the story' 'didn't
 * like characters'"*) — the user's own words are the ones a user recognises — with the two added
 * codes kept in the same register.
 *
 * `Record<DropReason, string>` rather than a lookup function: adding a seventh code to the type
 * then fails to compile until it has a label, which is cheaper than finding a blank chip on a
 * screen. What the type cannot check is that `DROP_REASONS` above also lists it, since that is an
 * array rather than a mapped type — `__tests__/dropReason.test.ts` holds the two together.
 */
export const DROP_REASON_LABELS: Record<DropReason, string> = {
  BORING: 'Boring',
  REPETITIVE: 'Repetitive',
  STORY: "Didn't like the story",
  CHARACTERS: "Didn't like the characters",
  TOO_LONG: 'Too long',
  LOST_INTEREST: 'Lost interest',
};
