// Phase 11: the scheduled, server-side replacement for the old per-device expo-background-task
// job (src/repositories/SyncRepository.ts still exists but is now a thin proxy to this function —
// see its header comment). For every account with MAL linked, walks each eligible series' TV
// season chain forward via `sequel` relation edges and writes any newly-discovered seasons
// directly to Postgres; devices pick the change up through the normal Phase 10 pull/Realtime path,
// with no per-device network call or wake-up needed at all.
//
// Two callers, same core logic (syncUserSeries):
//  - A signed-in user's own "Check for new seasons" button (src/repositories/SyncRepository.ts) — runs just
//    that one account, synchronously, so the UI can show a result immediately.
//  - A Postgres pg_cron job (see the migration this ships with) — has no user session, so it sends
//    the public anon key as `Authorization` (satisfies the gateway's default JWT check, same as any
//    unauthenticated client call — see CLAUDE.md's Setup/secrets on why that key is safe to embed)
//    plus a separate shared `x-cron-secret` header that this function checks itself to authorize
//    the "run every account" mode, checked *before* falling through to the per-user path below.
//
// This is the only server-authored library write in the whole app, and that is exactly how the
// missing owner id below went unnoticed for so long: every other writer of series/series_entries
// runs under RLS with auth.uid() in scope (20261019020000, 20260807000004, 20260812000000) and
// mal-import writes no library rows at all. Nothing here has a session to inherit from, while
// series_entries.user_id is `not null` with no default and no trigger to fill it — so this is the
// one path that has to pass an owner id by hand, and a TypeScript row literal that simply omits
// the key is still perfectly well typed. Both callers already hold that id authoritatively (the
// button's from the request JWT, the cron branch's from mal_accounts), so syncOneSeries takes it
// as an argument and names it in the row literal, rather than reading it back off a sibling row —
// a *wrong* owner id is a quieter failure than a missing one, since it satisfies `not null`,
// writes a row nobody can see, and flips a NEW badge on a series whose season list did not change.
// See prd/49-the-season-that-cannot-be-written.md.
//
// A MAL read that fails is classified, counted and logged rather than swallowed — plan 64,
// prd/50-the-sweep-that-cannot-say-it-failed.md. Before it, every failure returned `null` and the
// walk read `null` as "no sequel", so a revoked MAL_CLIENT_ID reported "No new seasons found" on
// every press forever and a scheduled failure left no trace of any kind. This function reports
// counts and classes; the *sentence* is built client-side in src/domain/, per CLAUDE.md's
// Edge-Function convention and because nothing under supabase/functions/ can be tested under Jest.
//
// A failure is also isolated to the thing that failed — plan 66,
// prd/52-the-sweep-with-no-budget-and-no-isolation.md. There was no `try` at any of the three loop
// levels, so one bad row in one series of one account unwound to the top-level catch: every account
// after it in scan order went unswept, the counts for the accounts that had already succeeded were
// discarded with the error, and on the cron path none of it was visible by construction. Now a
// series' failure costs that series, an account's failure costs that account, and the accounts are
// read in a fixed order so the ordinal in a log line names something stable. The same plan's step 3
// adds the budget below: the sweep stops itself before the platform can stop it, and says so.
//
// Eligibility ("series currently derived as Watched or Watched X/Y", SPECS.md §6)
// reduces to a plain `manual_status = 'NONE'` filter: PLAN/CURRENTLY_WATCHING/DROPPED/WATCHED_FORGOT
// are all manual and excluded, and deriveSeriesStatus's two NONE-branches (Watched vs Watched X/Y)
// are exhaustive — so no need to duplicate that derivation logic here at all, this is genuinely
// just a WHERE clause. What *does* get duplicated below (displayTitle, mapAiringStatus,
// seasonStartEpochMillis) are three small, already-tested pure functions from src/domain/ that a
// server-authored write has no way to hand off to a client for — there's no device awake to do the
// mapping when this runs on a schedule for an account nobody has open right now. That's a narrower,
// unavoidable version of the same "mechanical, not the grouping algorithm" exception mal-import's
// closure expansion already makes; groupIntoSeries/deriveSeriesStatus/buildPushTargets etc. stay
// client-side only, same as always.
import { supabaseAdmin, getRequestUserId } from '../_shared/supabaseAdmin.ts';
import { MalRequestError, malGetPublic } from '../_shared/malProxy.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';

const DETAIL_FIELDS = 'related_anime,media_type,num_episodes,status,start_season,title,alternative_titles';

// **The chain-forming media types, server-side — the same fact as `GROUPABLE_MEDIA_TYPES`' chain-forming
// half in src/domain/seriesGrouping.ts, stated a second time because Deno cannot import from `src/`.**
//
// It is a duplicate on purpose and the duplication is the hazard: this used to be an inline
// `media_type !== 'tv'` with no name, which is why no document in the repo named it and why
// `__tests__/groupableMediaType.test.ts` — whose whole job is stopping the client's two statements of
// this fact from drifting — could not see it. It was found by `prd/102` §2.5 as the THIRD statement of
// the fact, after a plan had already gone looking for all of them, and §2.9 then found a fourth.
// Naming it here is what lets a test compare the two runtimes by source text.
//
// **`ona` joined it 2026-12-28 with the client's half (`prd/102` q1 (a)/q2 (a)), and widening one
// without the other is the specific defect to avoid**: a new ONA season of a tracked series would be
// found by a fresh import and never by the monthly sweep, so `new_season_available` would never flip
// for an ONA continuation. `ova` and `special` are deferred here exactly as they are on the client.
const CHAIN_FORMING_MEDIA_TYPES = new Set(['tv', 'ona']);
const CRON_SECRET = Deno.env.get('CRON_SECRET');

// --- The budget (plan 66 step 3, prd/52 q3(b) as corrected by its sign-off finding 1).
//
// **Both values are 120 s, and both are CHOSEN rather than derived.** The ceiling they sit under is
// a recorded vendor self-contradiction: docs/research/supabase-edge-function-limits.md has Supabase
// stating a 400 s plan-split wall clock, a flat 400 s, *and* "the max execution time is 150s", on
// its own pages. So no number here is read off a vendor page — this repo states a value and says
// why, which is the whole of q3.
//
// **Why 120 and not 130 or 140.** Nothing can interrupt an awaited fetch except its own
// AbortController, and _shared/malProxy.ts keeps its own (REQUEST_TIMEOUT_MS = 20_000 — its
// `timedFetch` was private until plan 79 step 5 exported it for malAuth.ts, and the cap is the same
// one either way; nothing about this budget changed with it). The
// budget is therefore checked *between* series and never mid-call, so the worst case is that the
// deadline passes one millisecond into a hanging call and the sweep returns at 120 + 20 = 140 s —
// inside the button's real 150 s idle-timeout deadline with 10 s to spare. Eight hanging calls
// exhaust the whole window, which is the arithmetic worth remembering (prd/52 finding 4).
//
// **Why the cron's is not larger, which is where this plan's own PRD was wrong.** It recommended
// 240 s for the scheduled run, on the correct ground that the 150 s idle timeout binds only the
// button — pg_net discards the response, and the function keeps running after its caller gives up.
// But the wall clock is **400 s on paid and 150 s on free**, and this repo has never recorded which
// plan the project is on: on free, a 240 s budget is unreachable, the platform kills the function
// first, and the stopped-early path would be dead code on the one caller that needs it. The two
// constants are kept separate anyway, exactly as q3(b) answered, so that a paid plan can later raise
// the cron's alone.
const BUTTON_BUDGET_MS = 120_000;
const CRON_BUDGET_MS = 120_000;

interface AnimeDetail {
  id: number;
  media_type: string;
  num_episodes: number | null;
  status: string | null;
  start_season?: { year: number; season: string };
  title: string;
  alternative_titles?: { en?: string };
  related_anime?: { relation_type: string; node: { id: number } }[];
}

// --- Ports of src/domain/title.ts, reconcileSeries.ts's mapAiringStatus, and seasonTiming.ts's
// seasonStartEpochMillis — see this file's header comment for why these three (and only these
// three) are duplicated rather than imported. Keep in sync with their src/domain/ originals if
// those ever change; the Jest tests for those files don't cover this copy.
function displayTitle(title: string, englishTitle?: string | null): string {
  const english = englishTitle?.trim();
  return english ? english : title;
}

function mapAiringStatus(malStatus: string | null | undefined): 'FINISHED' | 'AIRING' | 'NOT_YET_AIRED' {
  switch (malStatus) {
    case 'currently_airing':
      return 'AIRING';
    case 'not_yet_aired':
      return 'NOT_YET_AIRED';
    default:
      return 'FINISHED';
  }
}

function seasonStartEpochMillis(year: number, season: string): number {
  const month = ({ winter: 1, spring: 4, summer: 7, fall: 10 } as Record<string, number>)[season.toLowerCase()] ?? 1;
  return Date.UTC(year, month - 1, 1);
}

// --- Plan 64's failure vocabulary (prd/50-the-sweep-that-cannot-say-it-failed.md). The function
// this replaced, fetchDetailOrNull, caught everything malGetPublic can throw — every non-2xx, the
// 20 s timeout, a parse failure — logged nothing, and returned `null`, which the walk below read as
// "no sequel". So a revoked MAL_CLIENT_ID, a rate limit and a MAL outage all reported to the user as
// "No new seasons found", and a scheduled run left no trace at all.
//
// Three classes, and the client (not this function) turns them into a sentence — CLAUDE.md's
// Edge-Function convention: the function reports what happened, it does not decide what it means.
//
//  - `rate-limited`  429: MyAnimeList told us to stop asking, so continuing would add load to an
//                    API that just said no. It is the one class that aborts the account's sweep.
//  - `not-accepting` 401/403: our own client id is wrong, revoked, or the API has been withdrawn —
//                    guardrail #5, and the one failure a user cannot act on.
//  - `transient`     everything else: 5xx, the timeout, a network error, a non-JSON 200 body.
type FetchFailure = 'rate-limited' | 'not-accepting' | 'transient';

type DetailFetch =
  | { kind: 'detail'; detail: AnimeDetail }
  /** A 404 on a known mal_id: MAL no longer has the entry. q4(a) — a legitimate, silent stop, not a
   *  failure, or a library holding one dead id would report a failure every month forever. It is
   *  still logged, which is q4(c)'s benefit for free. */
  | { kind: 'gone' }
  | { kind: 'failed'; failure: FetchFailure };

/** The status is only available as a field because malGetPublic throws MalRequestError (q6(a)).
 *  Everything with no status at all — the 20 s timeout's own Error, a network error, and edge case
 *  5's SyntaxError from a 200 with a non-JSON body — falls through to `transient` by design. */
function classifyFetchFailure(status: number | null): FetchFailure {
  if (status === 429) return 'rate-limited';
  if (status === 401 || status === 403) return 'not-accepting';
  return 'transient';
}

/** A thrown Postgres failure's error *code*, and nothing else — never its message, details or hint.
 *  `describeError` (_shared/errors.ts) is deliberately NOT used in a log line here: plan 63 added a
 *  composite foreign key on `(series_id, user_id)`, and Postgres names the offending key's *values*
 *  in a constraint violation's `details`, so the one string a debugger most wants printed is the one
 *  string that would put a user id in the logs (CLAUDE.md: no secrets, tokens, or PII in logs). A
 *  SQLSTATE such as `23503` identifies the failure without identifying anybody, and the series id
 *  beside it is enough to find the row by hand in the SQL editor — prd/52's sign-off finding 5. */
function safeErrorCode(e: unknown): string {
  const code = (e as { code?: unknown } | null | undefined)?.code;
  return typeof code === 'string' && code.length > 0 ? `SQLSTATE ${code}` : 'no SQLSTATE';
}

/** One MAL detail read, classified instead of swallowed, with exactly one log line per failure
 *  (q7(a)). The line names the mal_id and the HTTP status and nothing else: no secret, no token, no
 *  URL, no user id, and not the response body — see CLAUDE.md's "no secrets, tokens, or PII in
 *  logs". The logs are the *only* trace a scheduled run can honestly leave, since pg_net drops the
 *  response and nobody reads it. */
async function fetchDetail(id: number): Promise<DetailFetch> {
  try {
    return { kind: 'detail', detail: await malGetPublic<AnimeDetail>(`anime/${id}`, { fields: DETAIL_FIELDS }) };
  } catch (e) {
    const status = e instanceof MalRequestError ? e.status : null;
    if (status === 404) {
      console.error(`mal-monthly-sync: anime/${id} returned HTTP 404 — MyAnimeList no longer has that entry; stopping this chain.`);
      return { kind: 'gone' };
    }
    const failure = classifyFetchFailure(status);
    console.error(`mal-monthly-sync: anime/${id} could not be read (HTTP ${status ?? 'no status'}) — classified ${failure}.`);
    return { kind: 'failed', failure };
  }
}

/** What one series' sync actually did. Replaces the old `boolean`, which could say only "found
 *  seasons" and therefore could not distinguish a real "nothing new" from a failed read.
 *
 *  `foundNewSeasons` and `incomplete` are NOT mutually exclusive, and that is q2(a) rather than an
 *  accident: a walk can write two seasons and then lose the chain, which is simultaneously a result
 *  and a partial failure for the same series. */
interface SeriesSyncOutcome {
  /** At least one newly-discovered season was written. */
  foundNewSeasons: boolean;
  /** The *first* fetch failed: we never got to ask about sequels at all. */
  unreachable: boolean;
  /** A *mid-walk* fetch failed: whatever was found is kept, the rest of the chain was never seen. */
  incomplete: boolean;
  /** The class of the one failed fetch, or null. At most one per series by construction — the walk
   *  ends at its first failure, whichever site it happened at. */
  failure: FetchFailure | null;
}

const NOTHING_HAPPENED: SeriesSyncOutcome = { foundNewSeasons: false, unreachable: false, incomplete: false, failure: null };

/** Walks forward from one series' last known TV season, same algorithm as the old client-side
 * syncSeries — just reading/writing Postgres directly instead of local SQLite. Returns what
 * happened (SeriesSyncOutcome) rather than the old bare `true if it wrote a season`, so a failed
 * MAL read can no longer be reported as "no new seasons".
 *
 * `userId` is the owner of `seriesId`, threaded in from the caller rather than looked up here: the
 * callers selected this series *by* that id, so the pair agrees by construction. See the header
 * comment for why this one write path has to carry an owner id at all. */
async function syncOneSeries(seriesId: string, userId: string): Promise<SeriesSyncOutcome> {
  const { data: tvSeasons, error: entriesError } = await supabaseAdmin
    .from('series_entries')
    .select('mal_id, order_index')
    .eq('series_id', seriesId)
    .eq('kind', 'TV_SEASON');
  if (entriesError || !tvSeasons || tvSeasons.length === 0) return NOTHING_HAPPENED;

  const knownTvIds = new Set(tvSeasons.map((e) => e.mal_id));
  const lastKnownSeason = tvSeasons.reduce((latest, e) => (e.order_index > latest.order_index ? e : latest));

  const first = await fetchDetail(lastKnownSeason.mal_id);
  // A failure here means we never got to ask about sequels at all, so it is *unreachable* rather
  // than *incomplete*. A 404 ('gone') is neither: MAL simply has nothing to ask about any more.
  if (first.kind === 'failed') return { foundNewSeasons: false, unreachable: true, incomplete: false, failure: first.failure };
  if (first.kind === 'gone') return NOTHING_HAPPENED;

  const discovered: AnimeDetail[] = [];
  let currentDetail = first.detail;
  let incomplete = false;
  let failure: FetchFailure | null = null;

  for (;;) {
    const sequel = (currentDetail.related_anime ?? []).find((r) => r.relation_type === 'sequel');
    if (!sequel) break;
    const sequelId = sequel.node.id;
    if (knownTvIds.has(sequelId) || discovered.some((d) => d.id === sequelId)) break; // cycle guard
    const next = await fetchDetail(sequelId);
    // The old `if (!nextDetail || nextDetail.media_type !== 'tv') break;` put a failure and a
    // legitimate stop in one expression, so no amount of counting here could tell them apart.
    // Splitting it is a precondition of plan 64, not a tidy-up: a `sequel` edge pointing at a type
    // this app cannot place is a *correct* reason to stop and must stay silent, while a lost fetch
    // truncates a chain we believed in.
    //
    // ⚠️ **That parenthetical used to read "(seriesGrouping.ts could not place it anyway)" and name a
    // movie or an OVA as the example.** It was written in terms of the allowlist, so admitting `ona`
    // on 2026-12-28 made it false where it mattered most — an ONA is now exactly a type grouping CAN
    // place, and stopping silently at one would have been the half-widening `prd/102` §2.5 describes.
    // The test is now `CHAIN_FORMING_MEDIA_TYPES` above rather than a literal, so the two runtimes
    // move together; an OVA or a movie is still a correct silent stop, and still is one.
    if (next.kind === 'failed') {
      incomplete = true;
      failure = next.failure;
      break;
    }
    if (next.kind === 'gone') break;
    if (!CHAIN_FORMING_MEDIA_TYPES.has(next.detail.media_type)) break;
    discovered.push(next.detail);
    currentDetail = next.detail;
  }

  if (discovered.length === 0) return { foundNewSeasons: false, unreachable: false, incomplete, failure };

  const newEntries = discovered.map((detail, index) => ({
    series_id: seriesId,
    // Not optional and not defaultable — see the header comment and syncOneSeries' own.
    user_id: userId,
    mal_id: detail.id,
    kind: 'TV_SEASON',
    order_index: lastKnownSeason.order_index + 1 + index,
    title: displayTitle(detail.title, detail.alternative_titles?.en),
    episode_count: detail.num_episodes ?? 0,
    watch_state: 'UNWATCHED',
    airing_status: mapAiringStatus(detail.status),
    // No device authored this write. updated_by_device_id is vestigial now (it was Phase 9/10's
    // sync-echo marker, back when clients had a local mirror to reconcile) — left null, and every
    // client just reads the row fresh via its Realtime subscription (see src/repositories/realtime.ts).
    updated_by_device_id: null,
  }));

  const { error: insertError } = await supabaseAdmin.from('series_entries').insert(newEntries);
  if (insertError) throw insertError;

  const newestSeason = discovered[discovered.length - 1].start_season;
  const airedAt = newestSeason ? new Date(seasonStartEpochMillis(newestSeason.year, newestSeason.season)).toISOString() : null;
  const { error: updateError } = await supabaseAdmin
    .from('series')
    .update({ new_season_available: true, new_season_aired_at: airedAt })
    .eq('id', seriesId);
  if (updateError) throw updateError;

  return { foundNewSeasons: true, unreachable: false, incomplete, failure };
}

/** What one account's whole sweep did. The three counts are deliberately NOT a partition —
 *  `seriesIncomplete` may overlap `seriesWithNewSeasons` (q2(a)) — which is why there are three
 *  integers and not two: a two-count sentence would read one such series as two shows.
 *
 *  `failureClasses` carries every class seen and no precedence between them; choosing which one a
 *  single sentence names is the client's job (plan 64 step 2's src/domain/ module). */
interface UserSyncResult {
  seriesWithNewSeasons: number;
  /** We never got to ask MAL about these at all. */
  seriesUnreachable: number;
  /** The chain was truncated part-way, so what was found may not be everything. */
  seriesIncomplete: number;
  failureClasses: FetchFailure[];
  /** A 429 ended the sweep before every eligible series was attempted (q5(a)). The series never
   *  reached are counted nowhere: counting them as unreachable would be a lie about what was
   *  attempted, so the honest report is "stopped early" with no number attached to it. */
  stoppedEarly: boolean;
}

/**
 * Records that one series has just been looked at, so the next run orders it behind everything it
 * has not reached yet. Plan 81.
 *
 * **Swallows its own failure**, which is the one thing worth knowing about it: the caller's result
 * is about MyAnimeList, and a sweep that found a new season must not be reported as failed because
 * a bookkeeping write did not land. The cost of a lost stamp is that this series keeps its place in
 * the rotation and is attempted again next month — the old behaviour, for one row.
 */
async function markSeriesSwept(seriesId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('series')
    .update({ last_swept_at: new Date().toISOString() })
    .eq('id', seriesId);
  if (error) {
    // No series title and no user id — the log convention this function already follows (its
    // per-account line names an ordinal rather than a user id, prd/52's sign-off finding 5).
    console.error(`mal-monthly-sync: could not stamp series ${seriesId} as swept (${error.code}); the rotation keeps its old place.`);
  }
}

/**
 * The same, one level up: records that an account has just been swept.
 *
 * **Called whether the account's sweep succeeded, failed or stopped on the budget**, for the reason
 * `markSeriesSwept` gives — an account that throws every run would otherwise sit at the head of the
 * rotation forever, which is the starvation this plan removes. An account stopped part-way is
 * correct to stamp too: its own series rotation now holds the place it reached, so the next run
 * resumes inside it rather than restarting it. The two rotations compose, and that is the point.
 *
 * It is **not** called on the button path. This column means "when the cron last swept you", and a
 * user pressing "Check for new seasons" is not the cron; letting the button write it would let
 * someone move themselves to the back of a queue they are not in.
 */
async function markAccountSwept(userId: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from('mal_accounts')
    .update({ last_swept_at: new Date().toISOString() })
    .eq('user_id', userId);
  if (error) {
    console.error(`mal-monthly-sync: could not stamp an account as swept (${error.code}); it keeps its old place in the rotation.`);
  }
}

/** All of one user's eligible series — see the header comment for why `manual_status = 'NONE'`
 * alone is the correct eligibility check.
 *
 * `deadline` is an absolute `Date.now()` value, not a duration, and it is the **run's** deadline
 * rather than this account's: the cron passes the same one to every account, so a sweep that has
 * already spent its budget stops at the next account boundary instead of each account getting a
 * fresh 120 s. See the budget constants for why the check sits between series. */
async function syncUserSeries(userId: string, deadline: number): Promise<UserSyncResult> {
  // **Oldest-swept first, not arbitrary order — plan 81.** This read had no `order` at all, so when
  // the budget ran out mid-account the next run re-swept whatever Postgres happened to return first
  // and the tail of a long library was never reached at all. `nulls first` puts a series that has
  // never been swept ahead of every series that has, so a newly added show is picked up on the next
  // run rather than waiting out a rotation, and `id` last makes the order total — without a unique
  // tiebreaker two series sharing a timestamp could swap places between runs, which is the same
  // starvation in miniature.
  const { data: eligible, error } = await supabaseAdmin
    .from('series')
    .select('id')
    .eq('user_id', userId)
    .eq('manual_status', 'NONE')
    .order('last_swept_at', { ascending: true, nullsFirst: true })
    .order('id', { ascending: true });
  if (error || !eligible) return { seriesWithNewSeasons: 0, seriesUnreachable: 0, seriesIncomplete: 0, failureClasses: [], stoppedEarly: false };

  let seriesWithNewSeasons = 0;
  let seriesUnreachable = 0;
  let seriesIncomplete = 0;
  let stoppedEarly = false;
  const failureClasses = new Set<FetchFailure>();
  let attempted = 0;

  for (const row of eligible) {
    // The budget, checked between series and never mid-call (plan 66 step 3). This is the second
    // producer of `stoppedEarly`; the 429 below is the first, and the response deliberately does not
    // say which one it was — both mean the same thing to a reader, that the result is not about the
    // whole library. The log lines tell them apart for anyone who needs it.
    if (Date.now() >= deadline) {
      stoppedEarly = true;
      console.log(
        `mal-monthly-sync: budget spent — stopped this account's sweep after ${attempted} of ${eligible.length} eligible series.`,
      );
      break;
    }
    attempted++;
    // Plan 66 criterion 1: one series' failure costs that series. syncOneSeries throws on both of
    // its writes, and before this those throws unwound past every remaining series, past every
    // remaining account, to the top-level catch — prd/52 finding 1.
    let outcome: SeriesSyncOutcome;
    try {
      outcome = await syncOneSeries(row.id, userId);
    } catch (e) {
      // Counted as `incomplete` and classified `transient`, reusing plan 64's vocabulary rather than
      // inventing a write-specific one (prd/52's Scope says to reuse the classifier, and a write
      // failure has no HTTP status to classify — the case classifyFetchFailure already sends to
      // `transient`). "Not fully checked" is what happened: the chain was walked and what it found
      // was not recorded. Two limits worth knowing rather than discovering: a throw from the
      // `series` update leaves the entry rows already written while this reports nothing found, and
      // the sentence this count feeds names MyAnimeList for a failure that was ours — the price of
      // not rewording plan 64's sentences, which criterion 5 forbids.
      outcome = { foundNewSeasons: false, unreachable: false, incomplete: true, failure: 'transient' };
      console.error(
        `mal-monthly-sync: series ${row.id} failed mid-sweep (${safeErrorCode(e)}) — counted as not fully checked; the sweep continues.`,
      );
    }
    // **Stamped after the attempt, whatever the attempt produced — plan 81, and the "whatever"
    // is the whole of it.** Stamping only successes would leave a series that fails every time
    // permanently at the head of its own rotation, spending part of the budget every month and
    // starving everything behind it — which is the bug this plan fixes, arriving from one step
    // further in. A failing series moves to the back and is retried next run, which is the right
    // trade: a run that cannot sweep a show should not thereby stop sweeping every other show.
    //
    // Best-effort, and deliberately not awaited into the outcome: this is bookkeeping about the
    // sweep, not a result of it, and failing the series because its timestamp would not write
    // would turn a cosmetic problem into a reported one. A stamp that fails means this series is
    // looked at again next month, which is exactly what used to happen to all of them.
    await markSeriesSwept(row.id);

    if (outcome.foundNewSeasons) seriesWithNewSeasons++;
    if (outcome.unreachable) seriesUnreachable++;
    if (outcome.incomplete) seriesIncomplete++;
    if (outcome.failure) failureClasses.add(outcome.failure);
    if (outcome.failure === 'rate-limited') {
      // q5(a): MAL has asked us to stop, and the remaining series would each be one more request at
      // an API that just said no. The accepted limit, recorded in prd/50's finding 6: in cron mode
      // this aborts only *this* account, so N accounts still cost up to N-1 further first requests.
      // That was taken on a size argument (N is a handful in a single-developer, non-commercial
      // app), not a principle — if the account count ever grows, aborting the whole run is right.
      stoppedEarly = true;
      console.error(
        `mal-monthly-sync: rate-limited by MyAnimeList (HTTP 429) — stopped this account's sweep after ${attempted} of ${eligible.length} eligible series.`,
      );
      break;
    }
  }

  return { seriesWithNewSeasons, seriesUnreachable, seriesIncomplete, failureClasses: [...failureClasses], stoppedEarly };
}

function isCronCall(req: Request): boolean {
  const provided = req.headers.get('x-cron-secret');
  return !!CRON_SECRET && provided === CRON_SECRET;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  // Taken before anything else this request does, including the auth round trip: the budget is a
  // bound on how long the *request* may run, and time spent before the first series is still spent.
  const startedAt = Date.now();
  try {
    if (isCronCall(req)) {
      // **Oldest-swept first — plan 81.** This was `.order('user_id')`, whose stated reason still
      // holds and is now carried by the tiebreaker: the per-account log line below names an ordinal
      // rather than a user id (PII), and "account 7 of 12" names nothing stable without a total
      // order — prd/52's sign-off finding 5.
      //
      // What a fixed order could not do is survive the budget. The sweep stops when the budget is
      // spent (plan 66 step 3) and used to restart from the top, so the accounts at the far end of
      // `user_id` order were never swept at all — not late, *never*, month after month. Ordering by
      // `last_swept_at` makes the stopping point the next run's starting point.
      //
      // `nulls first` so a newly linked account is swept on the next run rather than behind everyone
      // who has ever been swept, and `user_id` last so the order is total even when timestamps tie
      // (they will on the first run after the migration, when every row is null).
      const { data: linkedAccounts, error } = await supabaseAdmin
        .from('mal_accounts')
        .select('user_id')
        .order('last_swept_at', { ascending: true, nullsFirst: true })
        .order('user_id', { ascending: true });
      if (error) throw error;
      let usersProcessed = 0;
      let totalSeriesWithNewSeasons = 0;
      let totalSeriesUnreachable = 0;
      let totalSeriesIncomplete = 0;
      const failureClasses = new Set<FetchFailure>();
      let accountsFailed = 0;
      let stoppedEarly = false;
      const deadline = startedAt + CRON_BUDGET_MS;
      const accounts = linkedAccounts ?? [];
      for (const [index, { user_id }] of accounts.entries()) {
        // Edge case 2: the budget can expire before the first account, and the honest report is
        // "stopped early, 0 accounts swept" — neither a clean run nor an error. Edge case 3: an
        // account stopped part-way is *correct and durable*, since the seasons it did write are
        // written and the next run picks up from the new last-known season.
        if (Date.now() >= deadline) {
          stoppedEarly = true;
          console.log(
            `mal-monthly-sync: budget spent — stopped the sweep after ${index} of ${accounts.length} accounts.`,
          );
          break;
        }
        // Plan 66 criterion 2: one account's failure costs that account — and criterion 3 follows
        // from it, since the four totals accumulate out here, where a later throw can no longer
        // discard what the accounts before it found.
        try {
          const result = await syncUserSeries(user_id, deadline);
          totalSeriesWithNewSeasons += result.seriesWithNewSeasons;
          totalSeriesUnreachable += result.seriesUnreachable;
          totalSeriesIncomplete += result.seriesIncomplete;
          for (const cls of result.failureClasses) failureClasses.add(cls);
          if (result.stoppedEarly) stoppedEarly = true;
          usersProcessed++;
        } catch (e) {
          accountsFailed++;
          // `failureClasses` is deliberately left alone: it is plan 64's vocabulary for MAL *read*
          // outcomes, and an account that failed before MAL was ever consulted has no class in it.
          // accountsFailed is the signal, and on this path the logs are its only reader.
          console.error(
            `mal-monthly-sync: account ${index + 1} of ${accounts.length} could not be swept (${safeErrorCode(e)}) — ${accounts.length - index - 1} still to go.`,
          );
        } finally {
          // **`finally`, so the success and failure paths cannot drift apart** — plan 81. Both have
          // to stamp, for the reason `markAccountSwept` gives: an account that throws every run
          // would otherwise keep the head of the rotation forever and starve everything behind it,
          // which is this plan's own bug one level up. Writing it in both branches instead would be
          // two places to remember, and the failure branch is the one a later edit forgets.
          //
          // Reached only for an account this loop actually *attempted*: the budget check above
          // `break`s before the `try`, so an account the run never got to is not stamped and keeps
          // its place at the head of the next run's order.
          await markAccountSwept(user_id);
        }
      }
      // q6(a) and criterion 8: one summary line per run, because the response below goes nowhere —
      // pg_net discards it, so the function logs are the only record a scheduled run can leave.
      console.log(
        `mal-monthly-sync: swept ${usersProcessed} of ${accounts.length} accounts in ${Date.now() - startedAt} ms — ${totalSeriesWithNewSeasons} with new seasons, ${totalSeriesUnreachable} unreachable, ${totalSeriesIncomplete} not fully checked, ${accountsFailed} accounts failed${stoppedEarly ? ', stopped early' : ''}.`,
      );
      // Nothing reads this body — pg_net drops the response — so the counts are here for the one
      // reader who ever will, a developer running the function by hand. The logs are the real trace
      // of a scheduled failure (prd/50's Scope, "Out": there is no channel to a user for a cron
      // run, and inventing an in-app "last sync failed" banner is a feature, not this fix).
      // `accountsFailed` is plan 66's fourth integer (q5(a)), and the per-account isolation above is
      // what makes it mean anything.
      return jsonResponse({
        usersProcessed,
        totalSeriesWithNewSeasons,
        totalSeriesUnreachable,
        totalSeriesIncomplete,
        accountsFailed,
        stoppedEarly,
        failureClasses: [...failureClasses],
      });
    }

    const userId = await getRequestUserId(req);
    if (!userId) return jsonResponse({ error: 'Not signed in.' }, 401);
    // The whole UserSyncResult goes on the wire (plan 64 step 2): three counts, the classes seen,
    // and whether the sweep stopped early. The *sentence* is built from them in
    // src/domain/syncResult.ts — this function reports what happened and does not decide what it
    // means. A client on an older bundle than this one reads the missing fields as zero
    // (readSyncRun), so the window between the two deploys says exactly what it said before.
    //
    // `accountsFailed: 0` is plan 66 q5(a)'s fourth integer on the caller that can only ever sweep
    // one account. It is reported for shape, and src/domain/syncResult.ts reads it and then says
    // nothing with it (sign-off finding 4): "1 account couldn't be checked" tells a single-account
    // caller about a concept their screen has no notion of. **An account-level throw on this path is
    // still a 500**, deliberately — unlike the cron, this caller has a screen to show an error on,
    // and reporting it as a swept-but-failed account would word a Postgres failure as a MAL one.
    return jsonResponse({ ...(await syncUserSeries(userId, startedAt + BUTTON_BUDGET_MS)), accountsFailed: 0 });
  } catch (e) {
    return jsonResponse({ error: `mal-monthly-sync failed: ${describeError(e)}` }, 500);
  }
});
