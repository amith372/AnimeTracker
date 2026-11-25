// What a shared-library payload means — plan 4 step 3; the decisions are `SPECS.md` §9.
//
// The seam between the public Edge Function's wire format and something a screen can render, the
// same job seriesMapping.ts does for Postgres rows and for the same reason it lives in
// repositories/ rather than domain/: src/domain/ stays free of any transport's shape.
//
// The one thing this file must get right is that **it derives nothing of its own**. The status a
// viewer reads comes from `deriveSeriesStatus` — the same function, with the same inputs, that the
// owner's Library runs (success criterion 5). The public page and the app can disagree about
// layout, colour and wording; they must never disagree about what "Watched 3/5 seasons" means.
//
// Pure and free of the Supabase client so Jest can test it directly.
import { entryProgress } from '@/domain/series';
import { deriveSeriesStatus, type SeriesStatus } from '@/domain/seriesStatus';
import type { ProgressHalves } from '@/domain/statusLabel';
import type { AiringStatus, EntryKind, ManualStatus, SeriesType, WatchState } from '@/domain/types';

/** One entry exactly as `supabase/functions/shared-library` sends it. No id, no MAL id, no title:
 * the page shows series-level status, so a season's own name has no reader (the PRD's One Piece
 * edge case settled that arc and season detail are not published). */
export interface SharedEntryPayload {
  kind: EntryKind;
  orderIndex: number;
  episodeCount: number;
  watchState: WatchState;
  airingStatus: AiringStatus;
}

/** One series as the function sends it. */
export interface SharedSeriesPayload {
  title: string;
  coverUrl: string | null;
  genres: string[];
  type: SeriesType;
  manualStatus: ManualStatus;
  entries: SharedEntryPayload[];
}

export interface SharedLibraryPayload {
  /** The nickname the sharer typed, or null. The only thing about a person in the whole response. */
  displayName: string | null;
  series: SharedSeriesPayload[];
}

/** One row on the public page: what it renders, with the status already derived. */
export interface SharedSeries {
  /**
   * This row's identity for React — the position it held in the response, stamped here because the
   * payload carries none of its own (see `SharedSeriesPayload`: no id, no MAL id, by design).
   *
   * It exists because the page *filters*: `app/s/[slug].tsx` narrows the list three ways from chips
   * a viewer taps, and until plan 67 that list was keyed by index into the **filtered** array — so
   * removing one row re-keyed every row below it and handed each cell a different show. A position
   * in the **unfiltered** response is invariant under that, which is the whole of why this field is
   * here rather than the list keying on the index it already has.
   */
  key: string;
  title: string;
  coverUrl: string | null;
  genres: string[];
  type: SeriesType;
  /** The status as the owner's Library shows it — both halves counted. */
  status: SeriesStatus;
  /**
   * The two inputs `deriveSeriesStatus` was given, kept so the page can ask the same function a
   * narrower question: "counting seasons only, where is this?" (`deriveScopedSeriesStatus`, the
   * Library's own COUNT lens). Re-deriving beats storing a second precomputed status, because the
   * scoped answer stays the real function's answer rather than this file's impression of it.
   */
  manualStatus: ManualStatus;
  entries: SharedEntryPayload[];
  /**
   * Resolved-of-total for both halves, as a plain tally.
   *
   * Deliberately *not* read off `status`: a manual status (Dropped, Currently watching) carries no
   * counts at all, so a page that took its numbers from there could only show progress for shows
   * whose status happens to be derived — which is backwards, since "1/4 seasons in and dropped" is
   * exactly the row a reader wants the number on.
   *
   * It is also a plain tally rather than the status label's leading run, so the two can give
   * different numbers for one show: seasons 1 and 3 of 3 is a run of 1 and a tally of 2. The two
   * questions are both worth answering — "where am I up to" against "how much have I got through"
   * — but **whether one surface may print both at once is a per-surface decision, and the share
   * page has now decided no** (plan 44). Series Detail's *phone* register still pairs them, its
   * rollup sitting ~300px below the pill; its *wide* register stopped in plan 28 step 9, and
   * `app/s/[slug].tsx`'s row follows the wide one — it drops a part-way show's label to the kind
   * and leaves the tally as the row's only figures. So this comment is not authority for pairing
   * the two here; the tally is published because a reader wants a number on a dropped show, which
   * is the paragraph above.
   */
  progress: ProgressHalves;
}

export interface SharedLibrary {
  displayName: string | null;
  series: SharedSeries[];
}

/**
 * The page's heading. A typed nickname if there is one, else a neutral phrase — never anything the
 * app already holds about the sharer, which is the whole of the PRD's "whose list it is" decision
 * and §4(f)'s constraint in one line.
 *
 * Takes the name rather than reading it off the payload so the empty-string case is handled in one
 * place: Postgres rejects '' and the client normalizes blanks to null, but a payload is a wire
 * format and a heading that renders as nothing is the kind of thing that only shows up in
 * production.
 */
export function sharedLibraryHeading(displayName: string | null | undefined): string {
  const name = displayName?.trim();
  return name ? `${name}’s anime list` : 'A shared anime list';
}

/**
 * Payload -> renderable rows, deriving each series' status with the app's own function.
 *
 * Entries arrive sorted by `orderIndex` (the function sorts them) and `deriveSeriesStatus` is
 * order-independent anyway — it looks for the longest consecutive run from season 1 by index, not
 * by position — so nothing re-sorts here. Genres default to an empty array rather than being
 * trusted: `genres` is `jsonb` and an old row could hold null.
 *
 * It also stamps each row's `key`, which is the one piece of information in a `SharedSeries` that
 * is not in the payload. **What makes a position usable as an identity is that the server orders:**
 * `supabase/functions/shared-library/index.ts`:122 ends the series select with `.order('title')`,
 * so the same library yields the same order on every call. That matters rather than being academic
 * — `useSharedLibrary` sets no `refetchOnWindowFocus` override and so inherits the `true` in
 * `queryClient.ts`, meaning this page really does re-fetch while someone is reading it. **If that
 * `.order('title')` is ever removed, this stamping stops being an identity and the share page's
 * `keyExtractor` has nothing stable left to read.**
 */
export function toSharedLibrary(payload: SharedLibraryPayload): SharedLibrary {
  return {
    displayName: payload.displayName ?? null,
    series: (payload.series ?? []).map((row, index) => {
      const entries = row.entries ?? [];
      return {
        key: String(index),
        title: row.title,
        coverUrl: row.coverUrl ?? null,
        genres: row.genres ?? [],
        type: row.type,
        status: deriveSeriesStatus(
          row.manualStatus,
          entries.map((entry) => ({
            kind: entry.kind,
            orderIndex: entry.orderIndex,
            watchState: entry.watchState,
          })),
        ),
        manualStatus: row.manualStatus,
        entries,
        // entryProgress, not a copy of it: `WONT_WATCH` counts as resolved here exactly as it
        // does everywhere else, and the payload already carries per-entry `watchState`, so a
        // viewer reads the same distinction the owner does from what the page was already sent.
        progress: entryProgress(entries),
      };
    }),
  };
}
