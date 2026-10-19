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
 * Which entries a choice ticks before the user touches anything — the picker's starting state, and
 * the whole answer for the two cases above that never show a picker.
 *
 * Only `WATCHED` ticks anything: it is the one choice that is itself a statement about entries
 * rather than a status (CLAUDE.md's status-derivation table — "Watched" is derived), so it starts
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
 * It leaves manualStatus on `NONE` (Auto) and lets the ticks speak. The other four are real manual
 * statuses and are set as picked, with their ticks applied alongside — a show dropped three seasons
 * in reads "Dropped" *and* draws 3/6 on its meter, which is the whole point of plan 10.
 *
 * `watchedMalIds` is the complete statement: an entry not in it is `UNWATCHED`. That is what makes
 * unticking work in the picker, and it is safe here because a prospective series is always freshly
 * grouped from MAL with nothing marked — there is no existing mark for it to overwrite.
 */
export function applyAddChoice(
  series: ReconcileSeries,
  choice: AddChoice,
  watchedMalIds: readonly number[],
): ReconcileSeries {
  const watched = new Set(watchedMalIds);
  return {
    ...series,
    manualStatus: choice === 'WATCHED' ? 'NONE' : choice,
    entries: series.entries.map((e) => ({
      ...e,
      // isTickableOnAdd guards the write as well as the picker: a caller that passed an
      // arc-tracked id — by hand, or from a stale set — still cannot produce that lie.
      watchState: watched.has(e.malId) && isTickableOnAdd(e) ? 'WATCHED' : 'UNWATCHED',
    })),
  };
}
