// MAL request plumbing, server-side. Ported from the client-side src/api/authFetch.ts that
// Phase 8 deleted, and split into a public half (client-id header — search/ranking/season/
// anime-detail/recommendations never needed user context even back when the client made these
// calls itself) and an authed half (bearer token — the user's own list and the push write, which
// genuinely need it). No refresh-and-retry-on-401 loop here: unlike the client once did, callers
// already got a *freshly validated* token from getValidMalAccessToken (malAuth.ts) moments
// before, via the DB-locked refresh RPC, so a 401 here means something actually failed rather
// than "the stored expiry was stale."
const MAL_API_BASE = 'https://api.myanimelist.net/v2';
const MAL_CLIENT_ID = Deno.env.get('MAL_CLIENT_ID')!;
const REQUEST_TIMEOUT_MS = 20_000;

/**
 * Every MAL request in this file, under a 20 s cap — and **exported since plan 79 step 5 / prd/65
 * q6 (a)**, for `_shared/malAuth.ts`'s `postToken`, which had no `AbortSignal` at all.
 *
 * Exported rather than copied **so the 20-second figure exists twice in the repo and not three
 * times** (`prd/65`'s sign-off says so in as many words). The two places are this constant and
 * `_shared/importBudget.ts`'s named copy of it, which exists only because Jest can never import this
 * file — it reads `Deno.env` at module scope — and `__tests__/importBudget.test.ts` asserts the two
 * agree by reading this file as text.
 *
 * Deno gives an outbound `fetch` no timeout and neither does the runtime
 * (`docs/research/supabase-edge-function-limits.md` finding 5b), so an un-aborted one is unbounded in
 * principle rather than merely slow — which is why this wrapper is the thing every caller has to go
 * through rather than a nicety.
 */
export async function timedFetch(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (e) {
    if (controller.signal.aborted) throw new Error('MAL request timed out.');
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}

function buildUrl(path: string, params: Record<string, string | number>): string {
  const url = new URL(`${MAL_API_BASE}/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
  return url.toString();
}

/**
 * The HTTP status as a *field*, not buried in a message string — added for plan 64 (q6(a),
 * `prd/50-the-sweep-that-cannot-say-it-failed.md`), because mal-monthly-sync has to tell four
 * failures apart to report them honestly: 429 (we are rate-limited and must stop asking), 401/403
 * (our own MAL_CLIENT_ID is wrong or the API has been withdrawn — guardrail #5, and nothing the
 * user can act on), 404 (MAL deleted that entry; a legitimate stop, not a failure) and everything
 * else (transient). Parsing the number back out of `MAL request failed (HTTP 429): …` would work
 * until someone reworded the message.
 *
 * Deliberately additive and deliberately `malGetPublic` only: the three authed helpers below throw
 * plain Errors and keep doing so (plan 55 owns the push path). The message is byte-identical to the
 * string this used to throw, so every existing caller — all of which just let it reach their
 * handler's 500 catch-all via describeError — behaves exactly as before.
 */
export class MalRequestError extends Error {
  readonly status: number;

  constructor(status: number, body: string) {
    super(`MAL request failed (HTTP ${status}): ${body}`);
    this.name = 'MalRequestError';
    this.status = status;
  }
}

/** For endpoints that never needed user context: search, ranking, season, anime detail, recommendations. */
export async function malGetPublic<T>(path: string, params: Record<string, string | number>): Promise<T> {
  const response = await timedFetch(buildUrl(path, params), { headers: { 'X-MAL-CLIENT-ID': MAL_CLIENT_ID } });
  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new MalRequestError(response.status, body);
  }
  return response.json();
}

/** The user's own list (mal-import) — requires a bearer token, no client-id fallback possible. */
export async function malGetAuthed<T>(accessToken: string, path: string, params: Record<string, string | number>): Promise<T> {
  const response = await timedFetch(buildUrl(path, params), { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!response.ok) throw new Error(`MAL request failed (HTTP ${response.status})`);
  return response.json();
}

/** `paging.next` from a previous getAnimeList response — MAL builds the full URL for us. */
export async function malGetUrlAuthed<T>(accessToken: string, fullUrl: string): Promise<T> {
  const response = await timedFetch(fullUrl, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!response.ok) throw new Error(`MAL request failed (HTTP ${response.status})`);
  return response.json();
}

/** SPECS.md §8's one write path — only `status` is ever sent, every other field stays untouched on MAL. */
export async function malPutAuthed<T>(accessToken: string, path: string, fields: Record<string, string>): Promise<T> {
  const response = await timedFetch(`${MAL_API_BASE}/${path}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
  });
  if (!response.ok) throw new Error(`MAL request failed (HTTP ${response.status})`);
  return response.json();
}
