// SPECS.md §8's one write path, server-side: receives push targets the client already resolved
// via src/domain/malPush.ts's buildPushTargets (that decision logic stays client-side — this is a
// dumb proxy, same rule as every other MAL-proxying function). Requires a signed-in, MAL-linked
// user; best-effort per entry, matching the old MalPushRepository's behavior.
import { getRequestUserId } from '../_shared/supabaseAdmin.ts';
import { getValidMalAccessToken } from '../_shared/malAuth.ts';
import { malPutAuthed } from '../_shared/malProxy.ts';
import { handleOptions, jsonResponse } from '../_shared/cors.ts';
import { describeError } from '../_shared/errors.ts';
// The wire contract, in a module Jest can execute — plan 55 step 2. The two local declarations
// that used to sit here were a *type annotation* on `await req.json()`, erased at build, which is
// why this function was the only one of the thirteen that read a client body and checked nothing.
import { INVALID_TARGETS_MESSAGE, malListStatusPath, parsePushTargets } from '../_shared/pushTargets.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return handleOptions();
  try {
    const userId = await getRequestUserId(req);
    if (!userId) return jsonResponse({ error: 'Not signed in.' }, 401);
    const accessToken = await getValidMalAccessToken(userId);
    if (!accessToken) return jsonResponse({ error: 'MyAnimeList is not linked to this account.' }, 403);

    // One gate, before the loop, refusing the whole body rather than filtering it — so a 400 here
    // means nothing was sent, which is what lets INVALID_TARGETS_MESSAGE say so. A 4xx body is
    // shown to the user verbatim (`errorMessage.ts`'s isUserFacingEdgeStatus), so the sentence is
    // the module's and not this handler's.
    const targets = parsePushTargets(await req.json().catch(() => null));
    if (!targets) return jsonResponse({ error: INVALID_TARGETS_MESSAGE }, 400);

    let updated = 0;
    let failed = 0;
    for (const target of targets) {
      try {
        // The path is built by the module, never spelled here: that is what makes SPECS.md §8's
        // "anime/{an integer}/my_list_status, one of exactly three statuses" a property of the
        // wire rather than of one client-side function this file does not consult.
        await malPutAuthed(accessToken, malListStatusPath(target.malId), { status: target.status });
        updated++;
      } catch {
        failed++;
      }
    }

    return jsonResponse({ updated, failed });
  } catch (e) {
    return jsonResponse({ error: `mal-push failed: ${describeError(e)}` }, 500);
  }
});
