// Turns a pick from an Add picker (Discover's dialog, the not-yet-tracked preview screen) into the
// ReconcileSeries that actually gets written to the library — the choice becomes a manual status,
// and the ticks the user made become the entries' watch states.
//
// **The ticks are the caller's, not this file's** (prd/7-how-far-and-why.md §8 step 2). It used to
// invent them: `WATCHED` marked season 1 and nothing else, on the reasoning that season 1 was all
// that was safe to assume from "I've seen this show". That hedge was correct only while there was
// no way to say anything more precise, and the entry picker is that way — so `WATCHED` now means
// every entry (§7 q4) and any other choice can carry ticks too (§7 q1 answer C: the status and how
// far you got are two independent statements, as they already are everywhere else in the model).
import { arcsForMalId } from './arcs';
import { canonicalDropReasons, type DropReason } from './dropReason';
import type { AddChoice } from './statusLabel';
import type { ReconcileEntry, ReconcileSeries } from './reconcileSeries';

/**
 * Whether an entry can be ticked while adding a show.
 *
 * Everything can except an arc-tracked one (One Piece — see domain/arcs.ts), whose watch state is
 * *derived* from its per-arc checkboxes. The Detail screen fills that arc set when it marks such an
 * entry watched; the Add path has no arc state to fill and no screen to fill it on, so a tick here
 * would be a WATCHED entry with every arc unticked — a lie the first arc tap would overwrite.
 * Reconcile's row makes the same exclusion for the same reason.
 */
export function isTickableOnAdd(entry: Pick<ReconcileEntry, 'malId'>): boolean {
  return arcsForMalId(entry.malId) === undefined;
}

/**
 * Whether the entry picker draws a tickable row for this entry — the rule above, plus the one it
 * does not cover: an entry already marked **won't watch**. A skip is a deliberate decision that
 * already counts as resolved (SPECS.md's status derivation treats it exactly like `WATCHED`), and
 * the picker draws it as its own non-tickable row with the reason in the subtitle, because a plain
 * tick would be lossy in one direction — tapping back would land on `UNWATCHED` rather than on the
 * skip. Changing a skip belongs on the Detail screen's entry list.
 *
 * It is one predicate rather than a rule stated twice because `EntryPicker` asks the question
 * twice: once per row, and once in aggregate for whether "Mark all" would do anything. Those two
 * had drifted — the row excluded a skip and the count did not, so a series of one watched season
 * and one skipped one offered an enabled "Mark all" that marked nothing and said so in a Snackbar
 * (build_plan.md 26e). `entriesToMarkWatched`, which is what that button actually writes, only
 * ever touches `UNWATCHED`, so the count was the half that was wrong.
 *
 * **This is still the rule for every row, and for a "Mark all" that cannot write arcs.** The one
 * that can has its own predicate below.
 */
export function isTickableInPicker(entry: Pick<ReconcileEntry, 'malId' | 'watchState'>): boolean {
  return entry.watchState !== 'WONT_WATCH' && isTickableOnAdd(entry);
}

/**
 * Whether a **"Mark all" that fills an arc set** should count this entry as still outstanding —
 * the rule above minus its arc clause.
 *
 * It exists because `EntryPicker`'s two callers differ in exactly one capability, and the
 * difference is real rather than cosmetic:
 *
 *  - **`AddSeriesDialog`'s "Mark all" sets its own local ticked set.** There is no `series.id` and
 *    no row to write, so reaching an arc-tracked entry would mean a `WATCHED` One Piece with none
 *    of its 12 arcs checked — the lie `isTickableOnAdd` exists to prevent. That caller keeps
 *    `isTickableInPicker`.
 *  - **`DropSheet`'s goes to `markAllEntriesWatched`**, which fills `watched_arc_keys` through
 *    `fullyWatchedArcKeys`. It genuinely can mark that entry, properly. That caller gets this one.
 *
 * Counting with the stricter rule on the drop sheet rendered **"Mark all" greyed out over a button
 * that would have worked** — on One Piece, whose only unresolved entry *is* its arc-tracked season
 * (build_plan.md 29c, prd/13-three-fixes-wave-2.md step 2). The mirror image of 26e above: there
 * the count promised more than the button did, here it promised less.
 *
 * **The rows keep the stricter rule on both surfaces, which is not an oversight.** The drop
 * sheet's per-row tick goes to `setEntryWatchState`, which writes `watch_state` and nothing else,
 * so a hand tick there really would produce the empty-arc lie; the hand path for that one row is
 * the arc checkboxes on the Detail screen underneath. So on that sheet the button reaches one row
 * the rows themselves cannot, deliberately.
 *
 * Takes only `watchState`, where `isTickableInPicker` needs `malId` too — the narrower type is the
 * point rather than an economy: this predicate cannot consult the arc table even by accident.
 *
 * The narrowing belongs to the surface, not to the rule — the same thing `prd/12-one-entry-row.md`
 * step 3 settled for `new-shows`, which computes its own count for the same reason.
 */
export function isMarkableWithArcWrite(entry: Pick<ReconcileEntry, 'watchState'>): boolean {
  return entry.watchState !== 'WONT_WATCH';
}

/**
 * Whether a surface should show the entry picker at all for this choice, or write straight away.
 *
 * Two callers ask the same question: the Add dialog, deciding whether it has a second step, and
 * the Detail screen's drop sheet (`src/components/DropSheet.tsx`), deciding whether tapping
 * **Dropped** has anything more to ask. One predicate rather than two, so the two surfaces cannot
 * come to different conclusions about a one-season show. (The `PLAN` clause is inert for the drop
 * sheet, which only ever asks about `DROPPED`.)
 *
 * Two skips, both because the picker would have nothing to ask (§3):
 *
 *  - **A single-entry series.** A standalone movie or a one-season show has one row and no
 *    decision in it, and a great many Discover adds are exactly that. On the Detail screen that
 *    one row is also already on the screen underneath, so a popup of it would say nothing new.
 *  - **`PLAN`.** Plan-to-watch means nothing watched, by definition. A picker there is a
 *    contradiction rather than a convenience.
 */
export function needsEntryPicker(choice: AddChoice, entries: readonly ReconcileEntry[]): boolean {
  return choice !== 'PLAN' && entries.length > 1;
}

/**
 * Whether this choice has a *why* to ask as well as a how-far — which is `DROPPED` and nothing
 * else (prd/7-how-far-and-why.md §7 q2, §8 step 5).
 *
 * The asymmetry is the point rather than an oversight: "where did you stop" and "why did you
 * stop" are not questions the other four statuses raise. A show on Plan to watch has no verdict
 * yet, a show you are watching has not reached one, and Watched / Watched-forgot are not verdicts
 * against the show at all.
 *
 * Takes no entries, unlike `needsEntryPicker` — a reason is a sentence about the whole show, so a
 * one-season series and a standalone movie have exactly as much to say as a six-season one. That
 * difference is the whole reason this is a second predicate instead of a clause inside that one:
 * see `needsSecondStep`.
 */
export function needsDropReason(choice: AddChoice): boolean {
  return choice === 'DROPPED';
}

/**
 * Whether a surface has anything at all to ask once the status is picked — the Add dialog's "is
 * there a step 2", and the gate on the Detail screen's drop sheet opening.
 *
 * It is the *union* of the two questions above, and that union is what fixed a gap found while
 * building step 5: `needsEntryPicker` alone skips every single-entry series, which was right while
 * the only question was how far you got (one row, no choice in it) and wrong the moment there was
 * also a why. Black Clover — the show plan 16's request was actually written about — is one entry,
 * so the literal rule would have denied a reason to the feature's own example. Decided with the
 * user on 2026-10-20: a one-entry dropped show gets the chips with no picker above them.
 *
 * The two halves stay separately callable because each surface renders them separately: the Add
 * dialog's step 2 and the drop sheet both draw the picker only when `needsEntryPicker` says there
 * is something to pick, and the chips only when `needsDropReason` says there is something to ask.
 */
export function needsSecondStep(choice: AddChoice, entries: readonly ReconcileEntry[]): boolean {
  return needsEntryPicker(choice, entries) || needsDropReason(choice);
}

/**
 * Which entries a choice ticks before the user touches anything — the picker's starting state, and
 * the whole answer for the two cases above that never show a picker.
 *
 * Only `WATCHED` ticks anything: it is the one choice that is itself a statement about entries
 * rather than a status (SPECS.md's status-derivation table — "Watched" is derived), so it starts
 * with everything ticked and unticking is how you say "all but the last two". The other four say
 * nothing about progress on their own, so they start empty and the picker is pure addition.
 */
export function defaultWatchedMalIds(choice: AddChoice, entries: readonly ReconcileEntry[]): number[] {
  if (choice !== 'WATCHED') return [];
  return entries.filter(isTickableOnAdd).map((e) => e.malId);
}

/**
 * Applies the user's Add choice and ticks to a prospective series.
 *
 * `WATCHED` deliberately does *not* set a manual status: "Watched" is derived from which entries
 * are resolved, so a manual override would be a one-way door that stops the count ever moving.
 * It leaves manualStatus on `NONE` ("Track marks") and lets the ticks speak. The other four
 * are real manual statuses and are set as picked, with their ticks applied alongside — a show
 * dropped three seasons in reads "Dropped" *and* draws 3/6 on its meter, which is the whole point
 * of plan 10.
 *
 * `watchedMalIds` is the complete statement: an entry not in it is `UNWATCHED`. That is what makes
 * unticking work in the picker, and it is safe here because a prospective series is always freshly
 * grouped from MAL with nothing marked — there is no existing mark for it to overwrite.
 *
 * `dropReasons` is written through as handed over — canonicalised, but not otherwise filtered,
 * including reasons alongside a status that is not `DROPPED`. Deliberately not guarded the way the
 * arc-tracked tick above is: the column carries no constraint tying it to `manual_status` either
 * (§7 q6 — a reason survives un-dropping as a historical verdict), so a guard here would be this
 * file disagreeing with the schema. Which choices are *offered* a reason is the dialog's rule,
 * stated once in `needsDropReason` and applied where the chips are drawn.
 *
 * It canonicalises rather than trusting the caller because this is the last thing between the
 * chips and `add_series`: the dialog's pending state is already canonical, and that is exactly the
 * kind of invariant worth not depending on at the boundary.
 */
export function applyAddChoice(
  series: ReconcileSeries,
  choice: AddChoice,
  watchedMalIds: readonly number[],
  dropReasons: readonly DropReason[],
): ReconcileSeries {
  const watched = new Set(watchedMalIds);
  return {
    ...series,
    manualStatus: choice === 'WATCHED' ? 'NONE' : choice,
    dropReasons: canonicalDropReasons(dropReasons),
    entries: series.entries.map((e) => ({
      ...e,
      // isTickableOnAdd guards the write as well as the picker: a caller that passed an
      // arc-tracked id — by hand, or from a stale set — still cannot produce that lie.
      watchState: watched.has(e.malId) && isTickableOnAdd(e) ? 'WATCHED' : 'UNWATCHED',
    })),
  };
}
