import type { SeriesStatus } from './seriesStatus';
import type { ManualStatus } from './types';

/**
 * Generic name for a status *category*, with no series attached — used by the Library's filter
 * chips, which describe a whole bucket rather than one show.
 *
 * `WATCHED_PARTIAL` reads "Part-way through", not the literal "Watched X/Y" it used to: with no
 * series attached there are no counts to fill in, so "X/Y" shipped a template with its variables
 * still in it on the home screen. The words come from `app/s/[slug].tsx`, which had already
 * reached them for the share page's strangers — and a bucket name needs no numbers, which is
 * exactly what distinguishes it from `statusLabel` below. One vocabulary, two surfaces.
 */
export function statusKindLabel(kind: SeriesStatus['kind']): string {
  switch (kind) {
    case 'PLAN':
      return 'Plan to watch';
    case 'CURRENTLY_WATCHING':
      return 'Currently watching';
    case 'DROPPED':
      return 'Dropped';
    case 'WATCHED_FORGOT':
      return 'Watched (forgot details)';
    case 'WATCHED':
      return 'Watched';
    case 'WATCHED_PARTIAL':
      return 'Part-way through';
  }
}

/**
 * The two numbers the *wording* of a rollup is built from — resolved and total — and nothing else.
 * `progressPhrase` and `statusLabel` take this rather than the full ProgressHalf below, so the
 * thing that writes "3/5 seasons" is structurally unable to read the skipped count: drawing it is
 * prd/6-draw-the-rollup.md's job, and its criterion 7 is that no label's text moves.
 */
export interface CountedHalf {
  watched: number;
  total: number;
}

/**
 * One half of a series' backlog — seasons or movies — as resolved-of-total, plus how much of that
 * was skipped rather than seen.
 *
 * **`watched` means *resolved*, so it already includes `skipped`.** It is not "seen"; it is
 * `isResolved`, which counts `WONT_WATCH` as done exactly like `WATCHED` (the mark exists to say
 * "I'm done with this one" — SPECS.md's status-derivation rules). `skipped` is a *subset* of it,
 * never a third column to add on: a half with 4 of 5 resolved of which 1 was skipped is
 * `{ watched: 4, total: 5, skipped: 1 }`, and the seen count is `watched - skipped` = 3.
 *
 * The name stayed `watched` deliberately (prd/6-draw-the-rollup.md §7 q1): renaming it to
 * `resolved` would be more honest but touches every call site for a wording win, and that PRD's
 * criterion 7 says the step adding `skipped` draws, it does not re-word. Hence this comment.
 */
export interface ProgressHalf extends CountedHalf {
  skipped: number;
}

/**
 * The two independent halves of a series' backlog, each as resolved-of-total. Either half can be
 * 0/0 — a standalone movie has no seasons, and most series have no films.
 */
export interface ProgressHalves {
  seasons: ProgressHalf;
  movies: ProgressHalf;
}

/**
 * The counts phrase that every seasons/movies rollup in the app is built from —
 * "3/5 seasons, 2/3 movies". Shared between statusLabel (the Library row and the Detail hero's
 * status pill) and the Detail screen's section counter (see `entryProgress` in series.ts) so the
 * two can never drift apart in wording, or in which half they drop.
 *
 * They do still differ in one number, deliberately: the status pill's season count is the
 * *consecutive* run from season 1, while the section counter is a plain total. A show watched in
 * order reads identically in both; one with a gap in the middle reads differently on purpose.
 *
 * Each half is dropped when the series has none of that kind, which is the common case both ways:
 * most series have no films ("3/5 seasons") and a standalone movie has no seasons ("0/1 movies").
 * Printing "0/0 seasons" would be noise on nearly every row. With nothing at all to count this
 * returns "", leaving the caller to render nothing rather than forcing an empty label on it.
 */
export function progressPhrase(halves: { seasons: CountedHalf; movies: CountedHalf }): string {
  const parts: string[] = [];
  if (halves.seasons.total > 0) {
    parts.push(`${halves.seasons.watched}/${halves.seasons.total} seasons`);
  }
  if (halves.movies.total > 0) {
    parts.push(`${halves.movies.watched}/${halves.movies.total} movies`);
  }
  return parts.join(', ');
}

/**
 * The same counts phrase, worded for speech — "3 of 5 seasons, 2 of 3 movies".
 *
 * A second wording rather than a change to the one above, because that one builds **visible** text
 * (`statusLabel`, the Detail section counter, the share page's rollup) and
 * prd/19-the-track-nobody-hears.md's criterion 3 is that not a character of it moves. This one is
 * only ever handed to an `accessibilityLabel`, which is the single place in the app where wording
 * is read aloud and never seen — and that is the one place where `3/5` matters, because TalkBack
 * and VoiceOver read it as "three slash five seasons".
 *
 * Built from the same halves in the same order, dropping an empty half by the same rule and
 * returning "" with nothing to count, so the two can only ever differ in the separator. That is
 * the one thing worth pinning, and __tests__/meterAnnouncement.test.ts pins it: two wordings of
 * one fact is exactly the pair that drifts.
 *
 * Plurality is not inflected, so a single-film half reads "0 of 1 movies". That is
 * `progressPhrase`'s wording too, and keeping it means the ear and the eye never disagree about a
 * number neither of them doubts; a spoken-only singular was not what step 1 signed off.
 */
export function spokenProgressPhrase(halves: { seasons: CountedHalf; movies: CountedHalf }): string {
  const parts: string[] = [];
  if (halves.seasons.total > 0) {
    parts.push(`${halves.seasons.watched} of ${halves.seasons.total} seasons`);
  }
  if (halves.movies.total > 0) {
    parts.push(`${halves.movies.watched} of ${halves.movies.total} movies`);
  }
  return parts.join(', ');
}

/**
 * Turns one series' SeriesStatus into the exact text shown in the UI (Library rows, Detail
 * header). Identical to statusKindLabel except for WATCHED_PARTIAL, where this one has a series to
 * read and so prints the real counts — "Watched 3/5 seasons, 2/3 movies", worded by progressPhrase
 * above — where the bucket name can only say "Part-way through". **This half keeps its numbers**:
 * they are the whole reason a per-series label exists, and the one thing the generic name cannot
 * carry.
 */
export function statusLabel(status: SeriesStatus): string {
  if (status.kind !== 'WATCHED_PARTIAL') return statusKindLabel(status.kind);

  const phrase = progressPhrase({
    seasons: { watched: status.watchedSeasons, total: status.totalSeasons },
    movies: { watched: status.watchedMovies, total: status.totalMovies },
  });
  // Nothing to count at all can't happen alongside WATCHED_PARTIAL (a series with no entries
  // derives to WATCHED), but a bare "Watched" beats a trailing space if it ever did.
  return phrase.length > 0 ? `Watched ${phrase}` : 'Watched';
}

/** Every derived status kind, in the order the Library's filter chips show them. */
export const STATUS_FILTER_KINDS: SeriesStatus['kind'][] = [
  'CURRENTLY_WATCHING',
  'PLAN',
  'WATCHED',
  'WATCHED_PARTIAL',
  'DROPPED',
  'WATCHED_FORGOT',
];

/**
 * Label for a *manual* status — what the user explicitly picked, rather than the derived status
 * above. The two differ in one important way: `NONE` isn't a status the user sees on a series,
 * it means "I haven't overridden anything, work it out from what I've marked watched."
 */
export function manualStatusLabel(status: ManualStatus): string {
  switch (status) {
    case 'PLAN':
      return 'Plan to watch';
    case 'CURRENTLY_WATCHING':
      return 'Currently watching';
    case 'DROPPED':
      return 'Dropped';
    case 'WATCHED_FORGOT':
      return 'Watched (forgot details)';
    case 'NONE':
      // Both halves, not one: status derives from every entry — seasons *and* movies, and a
      // standalone movie from its single movie entry — so the old "from watched seasons" named
      // one of the two counts. This long form is written for a dialog list; the chip row uses the
      // short MANUAL_STATUS_CHIP_LABELS.NONE ("Track marks"), which names what drives the status
      // rather than naming a state, since this choice is "stop overriding" and not a fifth status.
      return 'Auto — from your watch marks';
  }
}

/**
 * The four statuses a user can deliberately assign, in the order pickers show them. Excludes
 * `NONE`, since "auto-derive" is only meaningful as a way to *undo* an override on a series
 * that's already tracked — the Add dialogs (Discover/Recommendations) offer these four only,
 * while the Detail screen's editor appends `NONE` so there's a way back to derived status.
 */
export const MANUAL_STATUS_CHOICES: ManualStatus[] = [
  'PLAN',
  'CURRENTLY_WATCHING',
  'DROPPED',
  'WATCHED_FORGOT',
];

/**
 * What the *Add* pickers (Discover's dialog, the not-yet-tracked preview screen) offer. It's the
 * four manual statuses plus a fifth pseudo-choice, `WATCHED`, which isn't a manual status at all:
 * "Watched" is a *derived* status (SPECS.md's status-derivation table), so picking it here means
 * "leave the status deriving and mark the entries the user ticked" — see applyAddChoice. It starts
 * with every entry ticked, which is what "I've watched this" says; the four real statuses can
 * carry ticks too, since how far you got and what you call it are two independent statements.
 * Without it there was no way to add a show you'd already started other than adding it and then
 * going into its Detail screen to tick season 1.
 */
export type AddChoice = ManualStatus | 'WATCHED';

/**
 * The five rows the Add pickers draw, in order.
 *
 * Typed `Exclude<AddChoice, 'NONE'>` rather than `AddChoice`: the list never offers `NONE` (its
 * chip would read "From watch marks", which on a brand-new show with nothing watched is
 * indistinguishable from not tracking it), and saying so in the type is what lets a caller map a
 * row straight to its status hue — `statusDotColor` has no case for `NONE`, because `NONE` is not
 * a status anyone is in.
 */
export type AddStatusChoice = Exclude<AddChoice, 'NONE'>;

export const ADD_STATUS_CHOICES: AddStatusChoice[] = [
  'PLAN',
  'CURRENTLY_WATCHING',
  'WATCHED',
  'DROPPED',
  'WATCHED_FORGOT',
];

/** Label for an Add picker row — manualStatusLabel plus the derived-status pseudo-choice. It read
 * "Watched (marks season 1)" until prd/7-how-far-and-why.md §7 q4 made it mean every entry: the
 * parenthetical existed to warn that the choice under-claimed, and nothing under-claims now. The
 * entry picker that follows is where the exact answer is given. */
export function addChoiceLabel(choice: AddChoice): string {
  return choice === 'WATCHED' ? 'Watched' : manualStatusLabel(choice);
}
