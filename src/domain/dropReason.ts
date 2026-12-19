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
 * `drop_reason` column to the `drop_reasons` jsonb array that replaced it — so this list is held
 * against the new file, which is the one a write actually passes through. **The old column and its
 * own `check` were dropped on 2026-12-19** by `20261219000000_drop_series_drop_reason.sql` (plan
 * 88); this sentence used to promise that drop "once the deployed web build has moved", a
 * condition that could never arrive and that `prd/88` found repeated in three places.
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

/**
 * A set of reasons in its one canonical form: de-duplicated, and sorted into `DROP_REASONS` order.
 *
 * **Why the data is canonical rather than every reader sorting** (prd/26's Constraints): criterion
 * 6 says selecting Boring then Too long must stamp the same taste fingerprint as Too long then
 * Boring, or a reordering the user cannot see costs them a model call. That could be bought by
 * sorting inside `tasteFingerprint`, but then it is true only there — and the database cannot
 * catch a lapse, because jsonb containment ignores both order and duplicates (the `check`
 * constraint accepts `["STORY","STORY"]` quite happily). So the value is normalised once, on the
 * way in, and every reader may assume it.
 *
 * `DROP_REASONS` order rather than alphabetical: it is the order the chips are drawn in, so a
 * stored set read back in that order matches what the user saw themselves select.
 */
export function canonicalDropReasons(reasons: readonly DropReason[]): DropReason[] {
  return DROP_REASONS.filter((reason) => reasons.includes(reason));
}

/**
 * The value the `series.drop_reasons` column should hold for a given set — the one place the
 * asymmetry between the two layers is written down.
 *
 * The domain model is always an array and spells "no reasons" `[]`; Postgres spells it `NULL` and
 * **forbids `[]` outright** (prd/26 q2, and the `check` constraint's middle conjunct). So an empty
 * set is not merely tidier as `null` — sending `[]` is a rejected insert, which on the drop sheet
 * presents as a chip that will not clear.
 *
 * It exists because there are two writers — `toSeriesPayload` building an `add_series` payload and
 * `setSeriesDropReasons` updating a live row — and a rule held in two places is a rule that gets
 * fixed in one. Canonicalising here as well means neither writer has to remember to.
 */
export function dropReasonsColumn(reasons: readonly DropReason[]): DropReason[] | null {
  const canonical = canonicalDropReasons(reasons);
  return canonical.length > 0 ? canonical : null;
}

/**
 * One chip tapped: the reason is added if the set does not hold it, removed if it does.
 *
 * The whole of plan 40's request lives in this function — six chips over a single column behaved
 * as a radio group, where picking "Too long" cleared "Boring". It is pure and it returns a
 * canonical set, so the two surfaces that draw the chips (the Detail drop sheet and the Add
 * dialog's Dropped path) share one rule for what a tap means instead of each implementing a
 * toggle.
 *
 * **Re-tapping the last selected chip yields `[]`, and that is a real answer** — "I bailed in the
 * first episode with no opinion" (prd/26 q2). `[]` is what the domain spells "none"; the
 * null that Postgres stores is `seriesMapping`'s business and nothing above it needs to know.
 */
export function toggleDropReason(
  current: readonly DropReason[],
  reason: DropReason,
): DropReason[] {
  return canonicalDropReasons(
    current.includes(reason) ? current.filter((r) => r !== reason) : [...current, reason],
  );
}
