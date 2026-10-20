// Short labels for status chip rows (Series Detail, the not-yet-tracked preview screen) —
// manualStatusLabel's full text ("Auto — from your watch marks") is written for a dialog list,
// not a pill that needs to stay one line.
import type { AddChoice } from '@/domain/statusLabel';
import type { ManualStatus } from '@/domain/types';

export const MANUAL_STATUS_CHIP_LABELS: Record<ManualStatus, string> = {
  // Not "Auto", which named the mechanism and not the behaviour — it said nothing about what the
  // status is derived *from*. "Watch marks" is the phrase this screen already uses for the ticks:
  // the status column's own footnote ("watch marks stay in your account") and "Mark all" above the
  // entry list. Length is nearly free here: the phone chip row is a horizontal ScrollView, and
  // measured against the real font this fifth chip starts ~26px past the right edge of a 360px
  // screen whatever it says, so a longer label costs scroll distance, not visibility.
  NONE: 'From watch marks',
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
