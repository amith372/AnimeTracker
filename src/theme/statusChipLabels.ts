// Short labels for status chip rows (Series Detail, the not-yet-tracked preview screen) —
// manualStatusLabel's full text ("Auto — from your watch marks") is written for a dialog list,
// not a pill that needs to stay one line.
import type { AddChoice } from '@/domain/statusLabel';
import type { ManualStatus } from '@/domain/types';

export const MANUAL_STATUS_CHIP_LABELS: Record<ManualStatus, string> = {
  // Not "Auto", which named the mechanism and not the behaviour — it said nothing about what the
  // status is derived *from*. This chip is deliberately the odd one in the row: the other four
  // name a state a show is *in*, while this one names what drives the state, because it is the
  // "stop overriding" option rather than a fifth status. "Track" is the app's own verb and
  // "marks" is the vocabulary this screen already uses — "Mark all" above the entry list, and the
  // status column's own footnote ("watch marks stay in your account").
  //
  // Chosen by the user 2026-10-20 over "Watch marks" (88.1px), "Automatic" (71.2px) and "From
  // marks" (78.8px), replacing the "From watch marks" (123.7px) that shipped earlier the same
  // day — a deliberate decision, not a default, so don't quietly reword it back.
  //
  // **"Automatic" is settled and must not be proposed again.** It was tried with real users, who
  // did not understand it — too general to say what the status comes from. A design review the
  // same day recommended it anyway, reading "Track marks" as an imperative ("track [the] marks")
  // in a row where every other tap sets a state; that reading is plausible but unanchored, and
  // tested comprehension outranks it. The review's *other* point stands and is open: the sentence
  // above defends this chip as deliberately unlike its neighbours, which is a different goal from
  // the parallelism the reword was made for. Resolve that tension before any future rewording.
  //
  // Measured at
  // 80.6px in PlusJakartaSans_600SemiBold at 14px, against the 240px wide-web status column:
  // ~127px spare, and shorter than every candidate it beat bar one. Length is nearly free on the
  // phone anyway — that chip row is a horizontal ScrollView, and measured against the real font
  // this fifth chip starts ~26px past the right edge of a 360px screen whatever it says, so a
  // longer label costs scroll distance, not visibility.
  NONE: 'Track marks',
  CURRENTLY_WATCHING: 'Watching',
  PLAN: 'Plan',
  DROPPED: 'Dropped',
  WATCHED_FORGOT: 'Forgot',
};

/** Same, for the Add pickers' extra derived-status choice (see ADD_STATUS_CHOICES). */
export const ADD_CHOICE_CHIP_LABELS: Record<AddChoice, string> = {
  ...MANUAL_STATUS_CHIP_LABELS,
  WATCHED: 'Watched',
};
