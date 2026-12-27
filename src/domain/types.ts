// Shared vocabulary used across the domain layer, the DB schema, and the MAL API mapping.
// These mirror the enums from the original Kotlin app (EntryKind, AiringStatus, SeriesType,
// ManualStatus) as TypeScript string-literal unions, since that's what maps cleanly onto a text
// column without a separate serialization step — SQLite TEXT while this app had a local database,
// Postgres text since the Phase 12 cutover, and the unions themselves never had to change.

/** A season/movie entry belongs to exactly one of these. Each kind gets its own X/Y count. */
export type EntryKind = 'TV_SEASON' | 'MOVIE';

/**
 * The two independent backlogs a series' progress is counted in — `GLOSSARY.md`'s **Half**, named
 * here as a type rather than re-spelled as `'seasons' | 'movies'` in each of the places that read
 * it (`ProgressHalves`, `EntryKindGroup.half`, `MeterHalfKind`, `CountScope`).
 */
export type EntryHalf = 'seasons' | 'movies';

/**
 * Which half an entry of this kind is counted in — plan 54 step 2 (`prd/40` criterion 3), and the
 * **one** place in the app that answers that question.
 *
 * It exists because `EntryKind` is a union of two that the code read as a boolean: fifteen sites
 * were `kind === 'MOVIE'` / `kind === 'TV_SEASON'` tests, six of which fell through to "season"
 * and nine to nothing, so **adding a third value to `EntryKind` compiled clean and produced a
 * wrong status** (`prd/40`'s measured finding). Every one of those fifteen now asks this function
 * instead, so a new kind is a `tsc` error at the `default` below — once, in this file — rather
 * than fifteen silent fall-throughs. That is the whole of criterion 3: *adding a value to
 * `EntryKind` later cannot compile silently.*
 *
 * The split is the role reading `prd/40` sets out, not "television vs film": the **seasons** half
 * is chain-forming (ordered, episodic, what `orderTvChain` seeds a chain from), the **movies**
 * half is attaching (joins by any relation or stands alone). So a future ONA belongs with the
 * seasons and a future OVA or special with the movies — which is what makes one function enough
 * for the episode-count sites as well as the counting ones.
 *
 * Deliberately **not** a third half: `prd/40` q1 took "report only", and a third `EntryKind` was
 * declined there (it makes `GLOSSARY.md`'s **Watched** headword false, turns `WATCHED_PARTIAL`'s four
 * numbers into six across nine files, and needs a migration this machine cannot read back).
 */
export function entryHalf(kind: EntryKind): EntryHalf {
  switch (kind) {
    case 'TV_SEASON':
      return 'seasons';
    case 'MOVIE':
      return 'movies';
    default:
      return halfForUnhandledKind(kind);
  }
}

/**
 * The `default` arm of the switch above, and the reason it is a function taking `never`: when a
 * value is added to `EntryKind`, `kind` stops narrowing to `never` here and the call becomes a
 * **compile error at every exhaustive site**, which is the guard criterion 3 asks for.
 *
 * At runtime it **fails soft rather than throwing**, and that is deliberate. A kind can reach the
 * domain from outside the type system: the share page's payload types `kind` as `EntryKind`, but
 * `supabase/functions/shared-library/index.ts` declares `EntryRow.kind` a bare `string` out of Postgres,
 * so a column value this build has never heard of lands in a stranger's browser. `prd/40`'s edge
 * case is explicit that it "must not crash a stranger's page". Counting it with the seasons is
 * **exactly what every one of the fifteen sites did before this function existed** (`kind !==
 * 'MOVIE'` fell through to season), so the fail-soft path is today's behaviour rather than a new
 * one — criterion 6's zero-change requirement, held at the one place that could have broken it.
 */
function halfForUnhandledKind(kind: never): EntryHalf {
  void kind;
  return 'seasons';
}

/**
 * Where the user stands on one specific season/movie. `WONT_WATCH` is the deliberate "I'm never
 * going to see this one, stop asking" — a recap season, a filler movie — and it's why this is a
 * tri-state rather than the boolean it started as. For status derivation it counts as *resolved*
 * exactly like WATCHED (see seriesStatus.ts): a series with nothing left unresolved is Watched.
 * The distinction from WATCHED is preserved anyway, because "seen it" and "skipping it" are
 * genuinely different things to show on the Detail screen.
 */
export type WatchState = 'UNWATCHED' | 'WATCHED' | 'WONT_WATCH';

/** True when the user has made up their mind about an entry, either way. */
export function isResolved(state: WatchState): boolean {
  return state !== 'UNWATCHED';
}

/** Whether a specific season/movie has finished airing, per MAL. */
export type AiringStatus = 'FINISHED' | 'AIRING' | 'NOT_YET_AIRED';

/** A grouped show is either a whole multi-season series, or a single standalone movie. */
export type SeriesType = 'SERIES' | 'STANDALONE_MOVIE';

/**
 * The user's manual override for a series' status. NONE means "no override" — the effective
 * status is derived from which entries are watched (see seriesStatus.ts). Manual status always
 * wins over the derived one once set.
 */
export type ManualStatus = 'PLAN' | 'CURRENTLY_WATCHING' | 'DROPPED' | 'WATCHED_FORGOT' | 'NONE';
