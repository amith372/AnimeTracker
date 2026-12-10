// The taste-profile model proxy — plan 1 step 6. Holds GROQ_API_KEY and nothing else of substance:
// it takes three lists of titles the client already assembled, asks the model to describe the
// reader, and hands back the answer. It decides nothing about taste and makes no MAL call.
//
// Three things it is deliberately NOT:
//
//  - **Not a second home for domain logic** (CLAUDE.md's Edge Function convention). Which series
//    land in which bucket is src/domain/tasteProfile.ts's call, made client-side; this function
//    never sees a Series, a status or a MAL id, only the strings. The narrow exception the import
//    and monthly-sync functions hold doesn't apply here — there is no cron caller and no closure to
//    expand, so there was never a reason to duplicate anything.
//  - **Not a MAL proxy.** No MAL response ever reaches the model, which is the whole basis of the
//    PRD's reading of MAL agreement §3(a)(vii): the API and the model are never connected, our own
//    database sits between them. The MAL helpers are not imported, and must not be.
//  - **Not the writer of the taste_profiles row.** The client upserts it under its own RLS
//    (TasteProfileRepository.ts), so the stored profile and the fingerprint it was generated from
//    are written together by the one party that knows both.
//
// It does hold three pieces of real enforcement, and each is here because this is the thing
// actually holding the key — a client-side gate is a promise:
//
//  - **The consent check.** buildTastePayload already refuses client-side, but consent is re-read
//    from Postgres here too, so either gate alone failing cannot leak a library.
//  - **The daily ceiling** (DAILY_CALL_CEILING, plan 80 step 3). This function had none until then:
//    it called a paid provider on nothing but a consent check, which passes every time for an
//    account that has consented once, so a guest with the anon key every bundle ships could loop it
//    and burn GROQ_API_KEY. `taste-candidates` has had a ceiling since plan 1 step 7; this was the
//    half of that hole left open.
//  - **The payload caps** (capViolation). readPayload decides whether this is three lists of
//    strings; the caps decide whether it is a *plausible* three lists, so neither the request body
//    nor the prompt is unbounded.
//
// None of the three makes the titles trustworthy — they are a user's own library and the prompt is
// built from them. What the caps bound is size, not content.
import { supabaseAdmin, getRequestUserId } from '../_shared/supabaseAdmin.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';
import { acceptedCurrentNotice } from '../_shared/privacyNotice.ts';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

// A current GroqCloud production chat model (console.groq.com/docs/models), not a preview one —
// preview ids are retired without notice, and this is a user-facing button. If Groq ever retires
// it the symptom is a 404 from the call below, which degrades to "couldn't generate" rather than
// breaking the screen; change it here, in one place.
//
// It happened: `llama-3.3-70b-versatile` was decommissioned and the card started reporting a 404
// (2026-10-15). Chosen by asking Groq's own /models endpoint what it still serves rather than
// from memory, and the whole request was run against the real prompt before changing anything.
const GROQ_MODEL = 'openai/gpt-oss-120b';

// gpt-oss is a *reasoning* model, which changes two things about the call below and is the reason
// this constant exists at all. Its reasoning tokens are spent out of the same completion budget as
// the answer, so at the old 700-token ceiling the model reasoned past the limit and Groq returned
// `json_validate_failed: max completion tokens reached before generating a valid document` —
// observed, not predicted. 'low' keeps the thinking proportionate to a four-field reply; the
// measured cost of this prompt is ~250 completion tokens all in.
const GROQ_REASONING_EFFORT = 'low';

// Low but not zero. The profile should be a reading of the library rather than a different guess
// each press — but the regenerate button exists so the user can reject a bad one, and at
// temperature 0 pressing it on an unchanged library would return the same words forever, which
// makes the button a lie.
const GROQ_TEMPERATURE = 0.4;

// A profile is four short fields, and a measured call spends ~250 tokens including its reasoning.
// The headroom is for the reasoning rather than the answer (see GROQ_REASONING_EFFORT): a
// truncated response here is not a short profile, it is no profile at all, because the JSON never
// closes. Still far below anything that could bill the free tier for lines nobody reads.
const GROQ_MAX_TOKENS = 1500;

// How many model calls one account gets per UTC day for *this* feature, enforced by
// model_call_consume in Postgres (supabase/migrations/20261210010000_model_call_quota_kind.sql).
//
// **Why this function needs one at all, when it had none until plan 80 step 3**: guest mode is on
// (SPECS.md §1), so anyone who can open the app reaches a paid third-party API holding our key with
// nothing but the anon key every bundle already ships. The consent check above is not a ceiling —
// it passes every time for an account that has consented once.
//
// 10 rather than taste-candidates' 25, and against ordinary use rather than cost: a profile is a
// reading of a fixed library, so it is regenerated when the library moves or when the user rejects
// one, not browsed. Ten is several times any real day's worth and a loop reaches it in seconds.
// Hitting it is not an error — the client degrades to its no-profile state, the same path a
// provider outage takes.
//
// It is its own bucket, not a second threshold on taste-candidates' counter: see the migration for
// why one shared number cannot be set correctly for both features.
const DAILY_CALL_CEILING = 10;

// **The payload caps — plan 80 step 3, and the reason they are generous is the reject semantics.**
//
// `buildTastePayload` sends titles **uncapped** by deliberate decision (src/domain/tasteProfile.ts),
// one line per series carrying a verdict. So these are not "what the model wants" — past a few
// hundred titles more adds nothing to a taste reading — they are "above every payload a real
// library can produce", because an over-cap request is **rejected with a 400 rather than
// truncated**. A cap set at what reads well would hard-fail the heaviest real user, which is worse
// than the hole it closes. What actually bounds the cost of a large request is the ceiling above.
//
// 1,000 lines per list is beyond any personal library once grouped into series (and the plan-to-
// watch pile does not reach here at all — only series with a verdict are bucketed).
const MAX_TITLES_PER_LIST = 1000;

// 512 characters per line, derived on paper from what the client can actually compose rather than
// guessed. `droppedLine` is the longest form: the title, then a parenthetical holding the reason
// labels and the drop point. All six `DROP_REASON_LABELS` joined by `joinReasonLabels` is 97
// characters (84 of label plus 13 of ", " and " and "), the longest `DROP_POINT_PHRASES` entry
// —"dropped without finishing any of it" — is 35, and the punctuation around them is 5. So the
// annotation tops out at 137, leaving 375 for a MAL title, which is well past the longest real one.
const MAX_TITLE_LENGTH = 512;

const SYSTEM_PROMPT = [
  'You describe a person\'s taste in anime from three lists of titles they have watched or dropped.',
  'A dropped title may carry, in parentheses, why they dropped it and roughly how far in they were.',
  'Those are that person\'s own words about that one show, and nothing else is known about them.',
  'You must not guess at any further information.',
  'Infer what they seek out, what they merely tolerate, and what they avoid.',
  'The "liked" list is the strongest signal; "dropped" tells you what they bail on.',
  'Read a reason as a verdict on pacing, length, structure or writing - not on the genre it sat in.',
  'Someone who drops a long battle series as repetitive may still seek that genre out; say so if the lists support it.',
  'So "avoids" should name the shape of what they bail on rather than a genre label.',
  'How far they got matters: bailing with nothing finished is a verdict on the kind of show.',
  'Bailing after most of it is a verdict on that one show, and says little about the genre.',
  'Describe tone, pacing, structure and subject matter - not just genre labels, which the app already knows.',
  'Be specific and willing to commit to a reading. Generic filler ("enjoys a variety of genres") is useless.',
  'Never mention specific titles in the summary; describe the taste, not the library.',
  'Reply with JSON only, matching exactly:',
  '{"summary": "one or two sentences, second person", "seeksOut": ["..."], "tolerates": ["..."], "avoids": ["..."]}',
  'Each list holds 2-6 short phrases. Use an empty list if the input says nothing about it.',
].join('\n');

/**
 * The three buckets, exactly as src/domain/tasteProfile.ts's TastePayload builds them.
 *
 * Still three lists of plain strings after step 7 gave the dropped entries a reason and a how-far
 * clause — that annotation is composed into the string client-side, precisely so this stays the
 * narrowest gate it can be. See readPayload: three lists of strings, no other key accepted, and
 * nothing else can reach the provider. Widening this to objects would widen that.
 */
interface TastePayload {
  liked: string[];
  watchedNeutral: string[];
  dropped: string[];
}

/**
 * Whether the request body is the payload we expect, and only that. A wrong shape is rejected
 * before the key is spent, and — more to the point — this is what stops anything other than three
 * lists of strings being forwarded to a third party. A client that tried to send an id, an email
 * or a whole MAL response alongside the titles would fail here rather than have it relayed.
 */
function readPayload(body: unknown): TastePayload | null {
  if (!body || typeof body !== 'object') return null;
  const obj = body as Record<string, unknown>;
  const buckets = ['liked', 'watchedNeutral', 'dropped'] as const;
  if (Object.keys(obj).some((key) => !buckets.includes(key as (typeof buckets)[number]))) return null;
  const out: TastePayload = { liked: [], watchedNeutral: [], dropped: [] };
  for (const bucket of buckets) {
    const value = obj[bucket];
    if (value === undefined) continue;
    if (!Array.isArray(value) || value.some((v) => typeof v !== 'string')) return null;
    out[bucket] = value as string[];
  }
  return out;
}

/**
 * Whether the payload is within the two size caps, as a sentence naming the one it broke — or null
 * when it is fine. Separate from `readPayload` because the two reject different things: that
 * function decides whether this is a taste payload *at all* (and so what may be forwarded to a
 * third party), while this one decides whether it is one we are willing to relay. Folding them
 * together would give one message for "you sent an object where a list belongs" and "your library
 * is enormous", which are not the same news.
 *
 * **It rejects rather than truncating**, which is what the caps are sized around — see
 * MAX_TITLES_PER_LIST. Silently dropping the tail would hand the model a library it then described
 * as the user's whole taste, and the user would have no way to know which half it read.
 *
 * The bucket name is included because the client builds three lists from one library and a cap hit
 * on one of them is a real diagnostic; the offending *title* is deliberately not, since a 400 body
 * is developer text and a title read out of our database is MAL Content (CLAUDE.md guardrail #6's
 * §1(f) note).
 */
function capViolation(payload: TastePayload): string | null {
  for (const [bucket, titles] of Object.entries(payload)) {
    if (titles.length > MAX_TITLES_PER_LIST) {
      return `Too many titles in "${bucket}": ${titles.length}, where ${MAX_TITLES_PER_LIST} is the most this accepts.`;
    }
    const overlong = titles.filter((t) => t.length > MAX_TITLE_LENGTH).length;
    if (overlong > 0) {
      return `${overlong} title(s) in "${bucket}" are longer than ${MAX_TITLE_LENGTH} characters.`;
    }
  }
  return null;
}

/** The user prompt: the three lists, labelled. Nothing else — see this file's header. The dropped
 * lines arrive already annotated; this function neither composes nor inspects the annotation. */
function buildUserPrompt(payload: TastePayload): string {
  const section = (label: string, titles: string[]) =>
    titles.length > 0 ? `${label}:\n${titles.map((t) => `- ${t}`).join('\n')}` : `${label}: (none)`;
  return [
    section('Loved', payload.liked),
    section('Watched but did not mark as loved', payload.watchedNeutral),
    section('Dropped', payload.dropped),
  ].join('\n\n');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const userId = await getRequestUserId(req);
    if (!userId) return jsonResponse({ error: 'Not signed in.' }, 401);

    const apiKey = Deno.env.get('GROQ_API_KEY');
    // A plain, named failure rather than a crash: the PRD's degrade path turns this into the
    // deterministic list plus one line of notice, and it can only do that if it can tell this
    // apart from a network blip. Also the exact state step 7's check asks the user to produce by
    // revoking the key.
    if (!apiKey) return jsonResponse({ error: 'The taste profile is unavailable: no model key is configured.' }, 503);

    // The server-side half of the consent gate. Read as service_role against the owning user's own
    // row — see this file's header for why it is re-checked here at all.
    //
    // **It asks WHICH notice as of plan 49 step 6 / prd/35**, not whether one was ever accepted:
    // MAL's privacy policy §14 keeps data under the rules in force when it was collected, so an
    // account still at an older notice has not consented to this. The comparison is
    // `_shared/privacyNotice.ts`'s — a deliberate duplicate of `src/domain/consentGate.ts`'s,
    // because this runtime cannot import that file, pinned equal to it by a test. A null version is
    // BEHIND rather than absent (nothing is backfilled), which is why the column is selected and
    // not merely the timestamp.
    //
    // The 403's sentence is unchanged, and that is deliberate: "has not been accepted" is still
    // true of an account at an older notice, the client's gate re-shows the notice long before
    // anyone could read this, and `__tests__/malLinkLost.test.ts` quotes the sentence as the one
    // 403 that must never be mistaken for a dead MAL link.
    const { data: meta, error: metaError } = await supabaseAdmin
      .from('user_library_meta')
      .select('privacy_consented_at, privacy_notice_version')
      .eq('user_id', userId)
      .maybeSingle();
    if (metaError) return jsonResponse({ error: `Couldn’t check consent: ${metaError.message}` }, 500);
    if (!acceptedCurrentNotice(meta)) {
      return jsonResponse({ error: 'The privacy notice has not been accepted for this account.' }, 403);
    }

    const payload = readPayload(await req.json().catch(() => null));
    if (!payload) return jsonResponse({ error: 'Expected three lists of titles.' }, 400);

    // Before the quota, so a malformed request from our own client never costs a user one of their
    // ten calls — and before the provider either way, so an over-cap body is never relayed.
    const violation = capViolation(payload);
    if (violation) return jsonResponse({ error: violation }, 400);

    // Spent *before* the model call, not after, exactly as in taste-candidates. A provider that is
    // failing is precisely when a client is most likely to retry in a loop, so a ceiling that only
    // counted successes would be no ceiling at all in the case it most needs to be one. The cost is
    // that an outage can consume a day's allowance, which costs the user nothing they would have
    // got anyway.
    const { data: allowed, error: quotaError } = await supabaseAdmin.rpc('model_call_consume', {
      p_user_id: userId,
      p_kind: 'profile',
      p_limit: DAILY_CALL_CEILING,
    });
    if (quotaError) return jsonResponse({ error: `Couldn’t check the daily limit: ${quotaError.message}` }, 500);
    if (allowed !== true) {
      return jsonResponse(
        { error: `That is today’s limit of ${DAILY_CALL_CEILING} taste-profile requests. It resets at midnight UTC.` },
        429,
      );
    }

    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: GROQ_TEMPERATURE,
        max_tokens: GROQ_MAX_TOKENS,
        reasoning_effort: GROQ_REASONING_EFFORT,
        // Asks the provider to constrain the output to parseable JSON, so a stray sentence of
        // preamble can't cost a generation. parseTasteProfile still validates the shape
        // client-side — this narrows what arrives, it doesn't make it trustworthy.
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserPrompt(payload) },
        ],
      }),
    });

    if (!response.ok) {
      // The provider's own body is usually the only thing that says *why* (bad model id, rate
      // limit, revoked key), and it holds no user data — the request carried only titles. It is
      // logged rather than returned: this sentence is now shown to the user verbatim (see
      // src/repositories/errorMessage.ts's isUserFacingEdgeStatus), and Groq's body is JSON
      // written for a developer. The status stays in the sentence, which is what distinguishes a
      // 429 from a revoked key, and is passed through rather than flattened to 500 so a 429 stays
      // recognisably a rate limit — the one failure here that a later retry genuinely fixes.
      const detail = await response.text().catch(() => '');
      console.error(`taste-profile: provider returned ${response.status}: ${detail}`);
      return jsonResponse(
        { error: `The model provider refused the request (${response.status}).` },
        response.status === 429 ? 429 : 502,
      );
    }

    const body = await response.json();
    const content = body?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return jsonResponse({ error: 'The model returned no profile.' }, 502);

    // Parsed here only to fail fast on a non-JSON body; the authoritative narrowing is
    // parseTasteProfile client-side, where the type that the UI renders actually lives.
    let profile: unknown;
    try {
      profile = JSON.parse(content);
    } catch {
      return jsonResponse({ error: 'The model returned something that was not a profile.' }, 502);
    }

    return jsonResponse({ profile });
  } catch (e) {
    return jsonResponse({ error: `taste-profile failed: ${describeError(e)}` }, 500);
  }
});
