// The taste profile's pure half — plan 1 step 6. Everything here is deterministic and testable:
// which of the user's series count as a verdict, what gets sent to the model, and when a stored
// profile has gone stale. The model call itself is supabase/functions/taste-profile's job, and the
// round trip is TasteProfileRepository's.
//
// As of the drop-reason work (prd/7-how-far-and-why.md step 7), a dropped series also carries the
// user's own reason for dropping it and a coarse how-far bucket. That is the half of plan 16 a
// tally cannot use: "repetitive" is a verdict on pacing and structure, and the only thing a genre
// scorer could do with it is penalise Shounen — the wipe-out DROPPED_GENRE_WEIGHT's comment warns
// about. A sentence can say the useful version instead ("bails on long-running battle shounen that
// repeat arcs"), which is why the reason reaches the profile and never the ranker.
//
// Why a model at all, when steps 3 and 5 already rank on genre, studio, source and era: those
// axes can say "likes Action, likes Ufotable, likes manga adaptations". They cannot say "watches a
// lot of shonen but only *loves* slow-burn character drama, and bails on anything built on gag
// comedy" — a distinction between tolerating and seeking out that no amount of tag arithmetic over
// the user's own library expresses. That sentence is what this profile is for, and step 7's
// generator is its only machine-side reader.
import { acceptedCurrentVersion } from './consentGate';
import { DROP_REASON_LABELS, canonicalDropReasons, type DropReason } from './dropReason';
import type { Series } from './series';
import { isResolved, type WatchState } from './types';

/**
 * What the model sends back. Free-form descriptors rather than scores or MAL ids, deliberately:
 * every number on the Recommendations screen stays deterministic and unit-tested, and the
 * deterministic ranker keeps working unchanged when no profile exists at all.
 *
 * `summary` is the only field the user reads, and the only model-authored text anywhere in the
 * app. It is confined to this one card on purpose — success criterion 5 bars model text from
 * recommendation cards, where it would read as a fact about a show rather than a guess about the
 * reader.
 */
export interface TasteProfile {
  /** One or two plain sentences describing the reader's taste, shown on the profile card. */
  summary: string;
  /** What they actively seek out — the strongest signal step 7's generator is given. */
  seeksOut: string[];
  /** What they watch but don't love. Distinguishing this from seeksOut is the whole reason the
   * payload carries a neutral bucket rather than one undifferentiated "watched" list. */
  tolerates: string[];
  /** What they bail on, inferred from dropped series. */
  avoids: string[];
}

/**
 * Exactly what leaves the app, and nothing else: three lists of strings the app already holds in
 * its own Postgres. No user id, no email, no MAL username, no MAL ids, no synopses, scores or
 * dates — see the PRD's compliance position, which rests on the model never receiving a MAL API
 * response. These are strings read out of our own database, which is functionally the same as the
 * user typing a title into Discover's search box.
 *
 * `dropped` carries a title plus, in parentheses, the user's own reason and roughly how far they
 * got — `"Black Clover (Too long, dropped without finishing any of it)"`. Deliberately **still a
 * string**, not a `{ title, reason, point }` object: the Edge Function's `readPayload` gate
 * accepts three lists of strings and rejects everything else, and that gate is the thing actually
 * standing between this app and a third party. A richer wire type would mean loosening it. See
 * `droppedLine` for why both annotations are safe to send (PRD §5's reading of §4(f): a reason is
 * typed by the user and a drop point is derived from their own ticks, so neither is "obtained
 * through the API"; an imported `num_episodes_watched` would be, and is why episode-level progress
 * is barred rather than merely expensive).
 */
export interface TastePayload {
  liked: string[];
  watchedNeutral: string[];
  dropped: string[];
}

/**
 * How far into a series the user got before dropping it, coarsely — the PRD's q8, answered "a
 * coarse bucket, never a live count". The bucket is what goes in the payload *and* in the
 * fingerprint, and being coarse is the whole reason it may go in the fingerprint at all: a live
 * resolved count would regenerate the profile and rebuild the recommendation list every time
 * someone ticked a season off a dropped show, which is the "too heavy on the model" the review was
 * asked about. Four buckets move at most three times over a series' whole life.
 */
export type DropPointBucket = 'none' | 'early' | 'half' | 'most';

/**
 * Which bucket a dropped series' progress falls in, or **null when the series has fewer than two
 * entries** — a single-entry show cannot be partway through as far as this app can see, so it has
 * no how-far answer to give.
 *
 * That null is not a technicality, it is the rule the user settled on 2026-10-20 when step 5 split
 * `needsEntryPicker` from `needsDropReason`: a one-entry dropped show is asked *why* and not *how
 * far*, because one row holds no decision about how far. Black Clover is one entry, so reporting
 * "nothing marked watched" for it would tell the model something false about the feature's own
 * example — the user watched 60 of 170 episodes; the app simply cannot see it (PRD §9). Omitting
 * the clause says only what we know.
 *
 * Thresholds are thirds, compared in integers rather than as a float fraction so a 1-of-3 or a
 * 4-of-6 lands on the same side of the line every time rather than on whichever side binary
 * rounding puts it:
 *
 *   nothing resolved            -> none    (the strongest verdict; PRD §6 keeps it valid)
 *   up to and including a third -> early
 *   up to and including two     -> half
 *   anything above that         -> most    (including every entry resolved, which a manual
 *                                           DROPPED over a fully-ticked show legitimately is)
 *
 * `isResolved`, so a `WONT_WATCH` season counts as progress here exactly as it counted on the
 * meter the user was looking at when they dropped the show — the same reading
 * `droppedPenaltyWeight` takes. The two are deliberately *not* one function: that one is a
 * continuous weight the ranker needs, this is a coarse label the model reads, and tying them
 * together would let a change to the ranker's curve start firing model calls.
 */
export function dropPointBucket(entries: { watchState: WatchState }[]): DropPointBucket | null {
  if (entries.length < 2) return null;
  const resolved = entries.filter((e) => isResolved(e.watchState)).length;
  if (resolved === 0) return 'none';
  if (resolved * 3 <= entries.length) return 'early';
  if (resolved * 3 <= entries.length * 2) return 'half';
  return 'most';
}

/** How each bucket reads in the prompt. Phrased about the *marks*, which is all the app knows —
 * "without finishing any of it" rather than "without watching any of it". */
const DROP_POINT_PHRASES: Record<DropPointBucket, string> = {
  none: 'dropped without finishing any of it',
  early: 'dropped early on',
  half: 'dropped around halfway',
  most: 'dropped after most of it',
};

/**
 * Several reason labels as one phrase — prd/26 q4: " and " between the last two, commas before
 * that. `Boring`, `Boring and Too long`, `Boring, Repetitive and Too long`.
 *
 * **Why not comma-join all of them**, which is what the single-reason line effectively did: the
 * comma is already separating the reason from the drop-point phrase inside the same parentheses,
 * so `Bravo (Boring, Too long, dropped around halfway)` reads as one flat list of three
 * annotations and loses which is which. " and " marks the reasons off as a group.
 *
 * **An honest limit of that, recorded rather than fixed:** at three or more reasons the commas
 * come back and the ambiguity q4 was avoiding partly returns — `Bravo (Boring, Repetitive and Too
 * long, dropped around halfway)`. q4 chose this knowingly, and it is reachable only by a user
 * selecting three chips on one show. A second parenthetical would fix it and is more change than
 * this earns (q4's own rejected alternative).
 *
 * Takes labels rather than codes so the caller owns the one-vocabulary rule, and so this is a
 * string function with nothing to know about `DropReason` at all.
 */
function joinReasonLabels(labels: readonly string[]): string {
  if (labels.length <= 1) return labels[0] ?? '';
  return `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`;
}

/**
 * One line of the `dropped` list: the title, plus whichever of the two annotations exist.
 *
 * The reason is sent as its **chip label** rather than its code or a second prompt-only wording.
 * One vocabulary per code is the rule `DROP_REASON_LABELS` was written under, and `build_plan.md`
 * plan 18 is the open bug report for what a short form and a long form do to each other over time.
 * "Bravo (Didn't like the story, dropped around halfway)" reads to a model as well as any phrasing
 * written specially for it would.
 *
 * Parentheses rather than an em dash because a title may well contain an em dash and none of this
 * is ever parsed back — the annotation only has to be visibly an annotation.
 */
function droppedLine(
  title: string,
  reasons: readonly DropReason[],
  point: DropPointBucket | null,
): string {
  const notes: string[] = [];
  // All of them, joined per q4 — a set since plan 40 (prd/26), one code before that. `[]` adds no
  // note at all, which is the same line a show with no verdict has always produced.
  //
  // Read in the order they are stored, which is `DROP_REASONS` order and therefore the order the
  // chips were drawn in: a user who sees "Boring and Too long" sees their own two chips left to
  // right, not the order they happened to tap them.
  if (reasons.length > 0) notes.push(joinReasonLabels(reasons.map((r) => DROP_REASON_LABELS[r])));
  if (point) notes.push(DROP_POINT_PHRASES[point]);
  return notes.length > 0 ? `${title} (${notes.join(', ')})` : title;
}

/** Which of the three buckets a series falls in, or null when it is no verdict at all. */
export type TasteBucket = 'liked' | 'watchedNeutral' | 'dropped';

/**
 * How many verdicts the library needs before a profile is worth generating. Below this the model
 * is skipped entirely and the deterministic ranking stands alone — a profile written from two
 * shows is invention, not inference, and it would be read as if it were earned.
 *
 * The PRD says "fewer than ~5 watched series"; this counts dropped series toward the five as well,
 * because a drop is a verdict the model is explicitly asked to use, and a library of two watched
 * and eight dropped shows has plenty to go on.
 */
export const MIN_TASTE_VERDICTS = 5;

/**
 * Which bucket a series speaks for, if any. The precedence is the point:
 *
 *  - **Dropped wins outright.** It is the strongest thing the user ever says about a show, and a
 *    series both liked and later dropped is a bail, not a favourite.
 *  - **A like is explicit, so it counts whatever the progress.** `liked` is user-set on watched,
 *    partially-watched and watched-forgot series alike (SPECS.md's Data model), and someone who
 *    has pressed the like button has told us more than any derivation could.
 *  - **Neutral means genuinely finished**, not merely started. `WATCHED_PARTIAL` is deliberately
 *    excluded: it covers everything from 4/5 seasons down to 0/5, and a plan-to-watch import
 *    sitting at 0/5 is not a watch signal. Restricting the bucket to WATCHED (and the manual
 *    WATCHED_FORGOT, which means "saw this years ago") is also what makes the fingerprint below
 *    move on "newly completed" and on nothing else.
 *
 * Everything else — PLAN, CURRENTLY_WATCHING, and any unliked partial — returns null. An
 * in-progress show is not yet a verdict, and counting it would mean the profile changed every
 * time the user ticked an episode.
 */
export function tasteBucketOf(series: Series): TasteBucket | null {
  if (series.manualStatus === 'DROPPED') return 'dropped';
  if (series.liked) return 'liked';
  if (series.status.kind === 'WATCHED' || series.status.kind === 'WATCHED_FORGOT') return 'watchedNeutral';
  return null;
}

/** Every series that speaks for a bucket, paired with the bucket. The shared basis of the payload
 * and the fingerprint, so the two can never disagree about what counts. */
function bucketedSeries(library: Series[]): { series: Series; bucket: TasteBucket }[] {
  const out: { series: Series; bucket: TasteBucket }[] = [];
  for (const series of library) {
    const bucket = tasteBucketOf(series);
    if (bucket) out.push({ series, bucket });
  }
  return out;
}

/** Whether the library says enough for a profile to mean anything — see MIN_TASTE_VERDICTS. */
export function hasEnoughTasteSignal(library: Series[]): boolean {
  return bucketedSeries(library).length >= MIN_TASTE_VERDICTS;
}

/**
 * Builds the de-identified payload. Throws when consent is missing rather than returning an empty
 * payload: this is the last gate in front of the only data that ever leaves the app, and "send
 * nothing" and "refuse to proceed" must not be the same code path — one of them silently succeeds.
 * The Edge Function re-checks consent server-side against Postgres for the same reason, so a bug
 * in either gate alone cannot leak a library.
 *
 * **The argument is a notice version rather than the consent timestamp as of plan 49 step 6 /
 * prd/35-an-age-and-a-version.md.** What this gate has to ask is not "did this account ever
 * accept a notice" but "did it accept the one it would be shown now": MAL's privacy policy §14
 * keeps data under the rules in force when it was collected, so an account still at an older
 * notice has consented to something other than what this payload is being built under. It is the
 * same comparison `consentDestination` makes — `acceptedCurrentVersion`, imported rather than
 * repeated — so the gate that decides what the user sees and the gate that decides what leaves the
 * app cannot drift. `null` is an account that carries no version, which is BEHIND rather than
 * absent (every account that predates `20261203000000_privacy_notice_version.sql`), and it
 * refuses.
 *
 * Titles are sent uncapped (the PRD's decision). Sorted, so two devices building the payload from
 * the same library produce byte-identical bodies and the request is genuinely idempotent.
 *
 * A reason and a drop point are attached **only in the dropped bucket**, which is what makes q6's
 * "keep the reason when a show is un-dropped" inert rather than wrong: the column survives as a
 * historical verdict, and nothing reads it while the series is liked or finished. A liked show
 * that was once dropped sends its bare title.
 */
export function buildTastePayload(library: Series[], acceptedNoticeVersion: number | null): TastePayload {
  if (!acceptedCurrentVersion(acceptedNoticeVersion)) {
    throw new Error('Cannot build a taste profile before the privacy notice has been accepted.');
  }
  const payload: TastePayload = { liked: [], watchedNeutral: [], dropped: [] };
  for (const { series, bucket } of bucketedSeries(library)) {
    payload[bucket].push(
      bucket === 'dropped'
        ? droppedLine(series.title, series.dropReasons, dropPointBucket(series.entries))
        : series.title,
    );
  }
  payload.liked.sort();
  payload.watchedNeutral.sort();
  payload.dropped.sort();
  return payload;
}

/**
 * The bucket half of the taste state, on its own: which contributing series are liked, finished or
 * dropped, and nothing about *why* a dropped one was dropped or how far in.
 *
 * It exists because two different things ask "has taste moved" and they are not the same question.
 * The profile is written from the reason and the drop point, so `tasteFingerprint` below folds
 * them in. The "For you" list is not: it is computed from whichever profile is *stored* (see
 * GeneratedCandidateRepository, which reads the row and never regenerates it), so a reason chip
 * changes nothing the list consumed, and filing the list under the full fingerprint made an
 * optional chip tap throw away a list and re-run the whole MAL walk. `recommendationCache.ts`
 * pairs this with the stored profile's own stamp instead, which is the pair the list genuinely
 * depends on.
 *
 * Unversioned on purpose — the callers own their version prefixes, because a change to what counts
 * as a bucket has to invalidate stored profiles and stored lists on their own terms.
 */
export function tasteBucketDigest(library: Series[]): string {
  return bucketedSeries(library)
    .map(({ series, bucket }) => `${series.rootMalId}:${bucket}`)
    .sort()
    .join('|');
}

/**
 * A stable digest of everything about the library that could change the profile, and nothing that
 * couldn't. Comparing this against the stored `source_fingerprint` is what decides whether a
 * profile is stale — the alternative, a timestamp TTL, would fire model calls on a library nobody
 * has touched and sit on an out-of-date profile on one that changed this morning.
 *
 * What is in it: each contributing series' `rootMalId` and its bucket, plus — for a dropped
 * series only — its reason codes and its coarse drop bucket, each `-` when absent. The reasons
 * are the sorted set joined with `+` (prd/26 q6): `1002:dropped:BORING+TOO_LONG:half`. So it moves when
 * a series is liked or unliked, dropped or undropped, or finally finished (the three triggers the
 * PRD names), when a contributing series is added or removed, and now when the user says *why*
 * they dropped something or crosses one of the three drop-point thirds on a show they dropped.
 *
 * Those last two are in because the profile genuinely reads them, and they are **safe** to put in
 * for the reason q8 settled: both change rarely and by hand. A reason is set once, from a chip. A
 * drop bucket moves at most three times across a whole series, and only on a show already marked
 * Dropped — which is not a show anyone is ticking their way through. A live resolved count in here
 * would have been the "too heavy on the model" the review was asked about, which is exactly why
 * `dropPointBucket` is coarse rather than exact.
 *
 * What is deliberately out of it: episode and season progress short of completion on anything *not*
 * dropped (a tick from 3/5 to 4/5 changes no bucket, so it must not cost a model call), PLAN and
 * CURRENTLY_WATCHING series, and the titles themselves. Titles are what gets sent, so a MAL title
 * correction does technically change the payload — but it describes the same show, so the profile
 * it would produce is the same profile, and letting a cosmetic rename invalidate the whole thing is
 * the worse trade.
 *
 * Sorted by rootMalId, so library order can never produce two fingerprints for one library. The
 * version prefix is there so a change to what counts as taste-bearing can invalidate every stored
 * fingerprint on purpose, rather than silently comparing old digests against new rules — and
 * **plan 40 (prd/26 q6) is the second such change, so it reads `v3:`.** Every stored profile is
 * therefore stale once, which the card already has a sentence for; the cost is one press of a
 * button the user owns.
 *
 * **Why the bump rather than making one reason and a one-element set stamp identically**, which is
 * achievable and would have saved that regeneration: the two encodings coinciding is a fact a
 * reader would have to know, and the next change to this format is where that trap closes. q6 took
 * the one-off cost over the standing hazard.
 *
 * **The `+` separator is chosen against the two already in use.** `:` separates the fields of a
 * segment and `|` separates segments, so either would make a two-reason show's stamp
 * indistinguishable from a different library — `1002:dropped:BORING:TOO_LONG:half` reads as a
 * five-field segment, and a collision here is a profile that silently fails to regenerate.
 */
/** The reasons field of one dropped segment: the sorted set joined with `+`, or `-` for none. */
function stampReasons(reasons: readonly DropReason[]): string {
  const canonical = canonicalDropReasons(reasons);
  return canonical.length > 0 ? canonical.join('+') : '-';
}

export function tasteFingerprint(library: Series[]): string {
  const parts = bucketedSeries(library)
    .map(({ series, bucket }) =>
      bucket === 'dropped'
        // **`canonicalDropReasons` here is belt and braces over an invariant the writers already
        // hold**, and it is worth the call in this one place: every write goes through
        // `dropReasonsColumn`, so a stored set is canonical — but *this* is the function where a
        // non-canonical value costs the user a model call, which is exactly what criterion 6
        // forbids. Cheap insurance at the only site where the failure has a price.
        ? `${series.rootMalId}:dropped:${stampReasons(series.dropReasons)}:${dropPointBucket(series.entries) ?? '-'}`
        : `${series.rootMalId}:${bucket}`,
    )
    .sort();
  return `v3:${parts.join('|')}`;
}

/**
 * Whether a stored profile still matches the library it was generated from. A missing profile is
 * stale by definition, which is what makes "generate" and "regenerate" the same call.
 */
export function isTasteProfileStale(storedFingerprint: string | null, library: Series[]): boolean {
  return storedFingerprint !== tasteFingerprint(library);
}

/**
 * Narrows whatever the model returned into a TasteProfile, or null if it is unusable.
 *
 * The model is an untrusted source of shape as much as of content: a missing field, a string where
 * a list belongs, or a null would otherwise reach the card and crash it. Returning null rather
 * than throwing lets the caller degrade to "no profile yet" — guardrail #5 one layer out, the same
 * posture the PRD sets for the provider being down.
 */
export function parseTasteProfile(raw: unknown): TasteProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const summary = typeof obj.summary === 'string' ? obj.summary.trim() : '';
  if (!summary) return null;
  return {
    summary,
    seeksOut: stringList(obj.seeksOut),
    tolerates: stringList(obj.tolerates),
    avoids: stringList(obj.avoids),
  };
}

/** Non-empty strings out of whatever the model put in a list field; anything else is dropped. */
function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).map((v) => v.trim());
}
