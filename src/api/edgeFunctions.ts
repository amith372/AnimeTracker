// Thin, typed wrappers around Supabase Edge Function calls — the RN-side counterpart to
// supabase/functions/*. supabase-js's `functions.invoke` automatically attaches the current
// session's access token as `Authorization: Bearer <token>` when one exists, so an authenticated
// call (mal-import, mal-push, the linking variant of mal-oauth-start) needs nothing extra; an
// unauthenticated call (mal-discover, mal-anime-detail, mal-recommendations, the sign-in variant
// of mal-oauth-start) just goes through with none.
import { supabase } from '@/account/supabaseClient';
import type { RawSyncRun } from '@/domain/syncResult';
import { UserFacingError, isUserFacingEdgeStatus } from '@/repositories/errorMessage';

async function invoke<T>(name: string, body?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    // A non-2xx response (FunctionsHttpError) carries the actual {error: "..."} body our functions
    // send via jsonResponse() on `error.context` (the raw Response) — supabase-js's own
    // `error.message` is just the generic "Edge Function returned a non-2xx status code" and hides
    // it, so unwrap the real detail here rather than losing it at every call site.
    const context = (error as { context?: Response }).context;
    let detail: string | undefined;
    const status = context?.status;
    if (context && typeof context.json === 'function') {
      try {
        const body = await context.clone().json();
        if (typeof body?.error === 'string') detail = body.error;
      } catch {
        // context wasn't JSON (or already consumed) — fall through to the generic message below.
      }
    }
    // Unwrapping the body was only half the job: every screen passes what it catches through
    // userFacingMessage(), which shows a UserFacingError and replaces anything else with its own
    // fallback. So a sentence one of our functions deliberately wrote for the user has to arrive
    // marked as one, or it is unwrapped and then discarded — which is what made "not linked",
    // "no consent", "provider refused" and "unreachable" all read as the same generic line.
    // isUserFacingEdgeStatus() is the whole rule: anything but a catch-all 500 is ours to show.
    if (detail !== undefined && isUserFacingEdgeStatus(status)) throw new UserFacingError(detail);
    throw new Error(detail ?? error.message ?? `${name} failed`);
  }
  if (data?.error) throw new Error(data.error);
  return data as T;
}

/**
 * Starts either MAL OAuth variant. **The `bindingSecret` in the response is the one value the
 * caller must keep** (plan 80 step 5, prd/80): it is what proves at finalize that the client
 * completing the flow is the client that began it. Store it with
 * `src/account/bindingSecretStore` — never in AsyncStorage or localStorage, and never in a URL.
 */
export function callMalOauthStart(
  platform: 'mobile' | 'web',
): Promise<{ url: string; bindingSecret: string }> {
  return invoke('mal-oauth-start', { platform });
}

/**
 * The sign-in variant's finalize step: trades the one-time handoff code for a real Supabase
 * session. `bindingSecret` is **required** — without it this would sign the caller in to whatever
 * account a handoff code names, which is the login-CSRF mirror of the link attack (an attacker
 * completes MAL consent with their own account and sends the redirect on). See
 * supabase/functions/mal-session-exchange.
 */
export function callMalSessionExchange(
  code: string,
  bindingSecret: string,
): Promise<{ session: { access_token: string; refresh_token: string } }> {
  return invoke('mal-session-exchange', { code, bindingSecret });
}

/**
 * The link variant's finalize step, and the only thing that writes `mal_accounts` (plan 80 step 5).
 * Requires a Supabase session — `supabase.functions.invoke` attaches it — **and** the binding
 * secret, because the session alone proves "right account" and the secret alone proves "same
 * client", and the old defect was accepting a flow that proved only the first.
 */
export function callMalOauthFinalize(
  finalizeCode: string,
  bindingSecret: string,
): Promise<{ linked: boolean }> {
  return invoke('mal-oauth-finalize', { finalizeCode, bindingSecret });
}

/** Phase 1 of an import: the user's whole MAL list. Needs MAL linked to the current account. */
export function callMalImportList(): Promise<{ entries: unknown[] }> {
  return invoke('mal-import', { phase: 'list' });
}

/** Phase 2, called once per batch so ImportRepository can report real progress — ids MAL wouldn't
 * return are simply absent from the response rather than failing the batch. */
export function callMalImportDetails(ids: number[]): Promise<{ details: Record<string, unknown> }> {
  return invoke('mal-import', { phase: 'details', ids });
}

export function callMalDiscover<T>(request: { type: 'season'; year: number; season: string; offset?: number } | { type: 'ranking'; rankingType: string; offset?: number } | { type: 'search'; query: string; offset?: number }): Promise<T> {
  return invoke('mal-discover', request);
}

// `fresh` is plan 61 step 3's fresh-read flag, and the layer it exists for is two above this one.
// Both functions cache their MAL response server-side (plan 61 step 4), so a caller that asked for
// fresh data has to be able to say so *through* the cache boundary: `cached()`'s own `bypass` is
// consumed in src/repositories/apiCache.ts and its fetcher used to be a zero-argument closure that
// could not learn what the caller wanted. Skipping this plumbing would leave the Recommendations
// refresh button re-fetching the candidate lists while serving month-old details out of the server
// cache — a half-refresh with nothing in the code wrong and no error anywhere, which is the same
// defect class plan 59 exists to remove. prd/47's sign-off, finding 3.
//
// Omitted from the payload when false, rather than sent as `fresh: false`: a function deployed
// before step 4 ignores unknown keys either way, and the absent-means-normal shape is what every
// other optional field on these invocations already does.
export function callMalAnimeDetail<T>(id: number, opts?: { fresh?: boolean }): Promise<T> {
  return invoke('mal-anime-detail', opts?.fresh ? { id, fresh: true } : { id });
}

export function callMalRecommendations<T>(id: number, opts?: { fresh?: boolean }): Promise<T> {
  return invoke('mal-recommendations', opts?.fresh ? { id, fresh: true } : { id });
}

export function callMalPush(targets: { malId: number; status: 'plan_to_watch' | 'watching' | 'completed' }[]): Promise<{ updated: number; failed: number }> {
  return invoke('mal-push', { targets });
}

/** Phase 11: runs monthly sync for just the calling user, synchronously — the "Check for new seasons" button's
 * path. A scheduled pg_cron job calls the same Edge Function for every linked account instead;
 * see supabase/functions/mal-monthly-sync's header comment.
 *
 * Typed as `RawSyncRun` rather than as the shape the sentence needs, because **every field but
 * `seriesWithNewSeasons` is optional on the wire** (plan 64 step 2): a bundle deployed before that
 * step returns the single field it always did, and `readSyncRun` is what turns either response into
 * something a sentence can be built from. Trusting the new shape here would put `undefined` in
 * front of a user for as long as the two deploys are apart. */
export function callMalMonthlySync(): Promise<RawSyncRun> {
  return invoke('mal-monthly-sync');
}

/**
 * Plan 1 step 6's taste profile. The body is the whole of what leaves the app — three lists of
 * titles, built by src/domain/tasteProfile.ts's buildTastePayload and nothing else; see
 * supabase/functions/taste-profile for why the function re-checks consent server-side before
 * spending the key. Returns the model's raw object, which parseTasteProfile narrows before any of
 * it renders.
 */
export function callTasteProfile(payload: {
  liked: string[];
  watchedNeutral: string[];
  dropped: string[];
}): Promise<{ profile: unknown }> {
  return invoke('taste-profile', payload);
}

/**
 * Plan 1 step 7's candidate generator. The body is the whole of what leaves the app — the stored
 * taste profile plus the titles the user already tracks, built by
 * src/domain/candidateGenerator.ts's buildGeneratorPayload; see supabase/functions/taste-candidates
 * for why the function re-checks consent and spends a daily quota before touching the key.
 * Returns raw title strings, every one of which still has to survive the resolution gate before it
 * can become a recommendation.
 */
export function callTasteCandidates(payload: {
  profile: { summary: string; seeksOut: string[]; tolerates: string[]; avoids: string[] };
  exclude: string[];
}): Promise<{ titles: string[] }> {
  return invoke('taste-candidates', payload);
}

/** Plan 1 step 5½'s "delete everything" — removes the signed-in account's rows and the account
 * itself. `remaining` names any table the server couldn't clear, and is empty on a clean delete;
 * see supabase/functions/delete-account for why a partial result is reported rather than thrown. */
export function callDeleteAccount(): Promise<{ deleted: boolean; remaining: string[] }> {
  return invoke('delete-account');
}

/**
 * Plan 4 step 3's read of a public share link. The only call in this file a viewer with no account
 * makes — `functions.invoke` attaches the anon key every bundle carries, which is exactly how
 * mal-discover already serves guests, so nothing here needs a session.
 *
 * Returns `null` for a slug that isn't being shared rather than throwing, because that is not an
 * error: it is the normal answer for a revoked link, a mistyped one, or one that never existed,
 * and the page renders the same plain "this list isn't being shared" for all three. Anything else
 * — a 500, a dropped connection — still throws, so the page can tell "nothing here" apart from
 * "something broke" and offer a retry only for the second.
 *
 * Deliberately not routed through `invoke` above: that helper turns a 404 into a thrown
 * UserFacingError, which would make the distinction above a string comparison.
 */
export async function callSharedLibrary(slug: string): Promise<unknown | null> {
  const { data, error } = await supabase.functions.invoke('shared-library', { body: { slug } });
  if (error) {
    const status = (error as { context?: Response }).context?.status;
    if (status === 404) return null;
    throw error;
  }
  return data;
}
