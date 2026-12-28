// Which rows on the user's own MyAnimeList list the import could not turn into anything, and the
// words for saying so.
//
// plan 54 step 3 / prd/40-a-third-entry-kind.md q5 — the step the sign-off put first under every
// answer to q1, because it is the one that produces a number nobody has. `groupIntoSeries` builds
// rows only from the types in `seriesGrouping.ts`'s allowlist, so anything else on the user's list
// produces **no series, no reconcile row and no mention**: the one-time seed of the
// library silently omits part of the user's own list. **When this was written the allowlist was
// `tv` and `movie`, and the example given here was "an ONA, OVA or special"; plan 102 admitted
// `ona` on 2026-12-28, so the example is now an OVA or a special** — the mechanism is unchanged and
// the set is named rather than spelled out, which is what stops this sentence going stale again. Discover has named its own version of this
// since plan 36 step 5 (`discoverEmptyCause.ts`'s `NONE_GROUPABLE`); import had no equivalent, and
// that asymmetry is `prd/40`'s strongest argument.
//
// **"List entry" here is a row on the user's MyAnimeList list, not `GLOSSARY.md`'s Entry** — the
// glossary's word is a season or film *inside a series*, and the whole point of this module is the
// rows that never reached a series at all. The MAL side already spells it this way
// (`AnimeListEntryDto`), and so does the PRD.
//
// Pure, and reason-first rather than count-first, for the rule `emptyReason.ts` opens with:
// **naming the wrong cause is worse than naming none.** Two rows can be missing for two different
// reasons — a type this app does not track, and a detail call MAL did not answer — and only one of
// them is worth waiting out. `discoverEmptyCause.ts`'s last branch is the same judgement from the
// other side: a groupable hit that produced no row must not be blamed on its media type.
import { GROUPABLE_MEDIA_TYPES, isGroupableMediaType } from './seriesGrouping';

/** Why one row on the user's MyAnimeList list produced nothing. */
export type UntrackedReason =
  /**
   * Its `media_type` is not one of the two this app can turn into rows. Decided from the type MAL
   * put on the *list* row, which is why it outranks a missing detail: the type is knowable without
   * the detail call, and it is the reason that will still be true tomorrow.
   */
  | 'NOT_TRACKABLE_TYPE'
  /**
   * Its type *is* trackable, and it still produced no row — which by the import's own mechanism
   * means MAL served no detail for it (`fetchDetailClosure`'s `unavailable` set), so grouping never
   * saw it. Transient, and the one of the two worth retrying.
   */
  | 'NO_DETAILS';

/** The minimal shape this module needs from one row of the user's MyAnimeList list. */
export interface ListedAnime {
  malId: number;
  /** MAL's own title for the row, as the list call returns it. */
  title: string;
  /**
   * MAL's `media_type` for the row, or null when MAL did not say. `mal-import`'s list call already
   * asks for `media_type` (`fields: 'list_status,num_episodes,media_type'`), so this costs no new
   * field and no extra request — the same free-ride `discoverEmptyCause`'s `groupableHitCount`
   * takes.
   */
  mediaType: string | null;
}

export interface UntrackedListEntry extends ListedAnime {
  reason: UntrackedReason;
}

/**
 * The rows on `listed` that produced nothing, each with why.
 *
 * `trackedMalIds` is every MAL id that *did* reach a row — taken from the grouped output rather
 * than recomputed here, so this function can never hold a second opinion about what grouping did.
 * That is the same stance `reconcileQueue.ts` takes toward `deriveSeriesStatus`.
 *
 * **The reason is read off the media type, not off the absence.** A row whose type is not
 * trackable is reported as such whether or not its detail call also failed, because the type is
 * decisive and already known; a row whose type *is* trackable can only be missing because MAL
 * served no detail, since `retainSeriesOnUserList` keeps every series containing an on-list id and
 * a `tv` or `movie` id always lands in one. A null or unrecognised type falls to
 * NOT_TRACKABLE_TYPE through `isGroupableMediaType`'s fail-toward-rejection default, which is the
 * behaviour four other callers already depend on.
 *
 * Sorted by title then id so the list reads the same way twice — a notice that reshuffles between
 * two looks at it is one the user cannot compare against their own list.
 */
export function untrackedListEntries(
  listed: readonly ListedAnime[],
  trackedMalIds: ReadonlySet<number>,
): UntrackedListEntry[] {
  return listed
    .filter((row) => !trackedMalIds.has(row.malId))
    .map((row) => ({
      ...row,
      reason: isGroupableMediaType(row.mediaType) ? ('NO_DETAILS' as const) : ('NOT_TRACKABLE_TYPE' as const),
    }))
    .sort((a, b) => a.title.localeCompare(b.title) || a.malId - b.malId);
}

/**
 * MAL's `media_type` in words a user reads, or null when MAL did not say.
 *
 * The seven values are settled in `docs/research/mal-api-v2-fields.md` (`unknown, tv, ova, movie,
 * special, ona, music`) and cited rather than re-fetched. **An eighth falls back to MAL's own
 * string** rather than to "unknown": that page carries no changelog, so the value MAL invents next
 * is better shown verbatim than hidden behind a word this app made up.
 */
export function mediaTypeLabel(mediaType: string | null): string | null {
  if (mediaType === null || mediaType === '') return null;
  switch (mediaType) {
    case 'tv':
      return 'TV series';
    case 'movie':
      return 'Movie';
    case 'ona':
      return 'ONA';
    case 'ova':
      return 'OVA';
    case 'special':
      return 'Special';
    case 'music':
      return 'Music video';
    case 'unknown':
      return null;
    default:
      return mediaType;
  }
}

/** One row's line in the notice: what it is, or that MAL would not say what it is. */
export function untrackedReasonLine(entry: UntrackedListEntry): string {
  if (entry.reason === 'NO_DETAILS') return 'MyAnimeList didn’t return its details';
  return mediaTypeLabel(entry.mediaType) ?? 'MyAnimeList didn’t say what this is';
}

/**
 * The sentence nouns for the types this app tracks, keyed by `media_type`.
 *
 * Separate from `mediaTypeLabel` because the two answer different questions: that one labels ONE ROW
 * ("ONA"), this one names a CLASS inside a sentence ("ONAs"). Pluralising the label generically
 * would turn "TV series" into "TV seriess", so the nouns are given rather than derived.
 */
const TRACKED_TYPE_NOUNS: Record<string, string> = {
  tv: 'TV series',
  movie: 'movies',
  ona: 'ONAs',
};

/**
 * "TV series, movies and ONAs" — the types this app tracks, worded for the notice's one sentence.
 *
 * **Assembled from `GROUPABLE_MEDIA_TYPES` rather than typed out, which is the whole point**
 * (`prd/102` q5 (a)). The sentence it feeds read *"This app tracks TV series and movies"* for as
 * long as the allowlist had two members, and went false the moment plan 102 added a third — a
 * user-facing claim about what the app does, drifting from the set that decides it. Driving
 * membership off the set means the next admission updates this sentence by arithmetic instead of by
 * somebody remembering.
 *
 * `TRACKED_TYPE_NOUNS` supplies only the WORDING; the SET supplies which types appear. A type
 * admitted without a noun here falls back to its row label and then to MAL's own value, so it shows
 * up imperfectly worded rather than silently missing — the same fail-visible choice
 * `mediaTypeLabel`'s default makes for an eighth type.
 *
 * Order is the set's own insertion order, which is `tv`, `movie`, `ona` — deterministic in JS, and
 * the order a reader would put them in anyway.
 */
export function trackedTypesPhrase(): string {
  const nouns = Array.from(GROUPABLE_MEDIA_TYPES).map(
    (type) => TRACKED_TYPE_NOUNS[type] ?? mediaTypeLabel(type)?.toLowerCase() ?? type,
  );
  if (nouns.length === 0) return 'nothing';
  if (nouns.length === 1) return nouns[0];
  return `${nouns.slice(0, -1).join(', ')} and ${nouns[nouns.length - 1]}`;
}

/** The notice's heading. Counts shows, because that is what the list under it names. */
export function untrackedHeading(count: number): string {
  return `${count} ${count === 1 ? 'show' : 'shows'} on your MyAnimeList couldn’t be tracked`;
}

/**
 * The one sentence under the list, chosen by which reasons are actually in it.
 *
 * Three cases rather than one blanket sentence, for `emptyReason.ts`'s rule: the type reason is
 * permanent and the user can do nothing about it, while a missing detail is worth another look —
 * so a notice that gave both the same sentence would send half its rows to the wrong place. The
 * retry it names is real: "Check for new shows" seeds from every list id not in the library, so a
 * row that failed its detail call is exactly what that screen looks at next.
 */
export function untrackedExplanation(entries: readonly UntrackedListEntry[]): string {
  const hasType = entries.some((e) => e.reason === 'NOT_TRACKABLE_TYPE');
  const hasMissing = entries.some((e) => e.reason === 'NO_DETAILS');
  // One clause each, assembled rather than written out three times, so the menu item is named
  // identically on every path — it is a thing the user has to find, not a turn of phrase.
  const typeClause = `This app tracks ${trackedTypesPhrase()}, so the rest are left out.`;
  const retryClause = '“Check for new shows” in your library’s ⋯ menu will try them again.';
  if (hasType && hasMissing) return `${typeClause} For the others, MyAnimeList didn’t answer — ${retryClause}`;
  if (hasType) return typeClause;
  return `MyAnimeList didn’t return their details this time. ${retryClause}`;
}
