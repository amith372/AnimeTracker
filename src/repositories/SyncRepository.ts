// Monthly sync — Phase 11 moved the actual work (walking each eligible series' TV season chain
// for new seasons) server-side into the mal-monthly-sync Edge Function, scheduled via pg_cron (see
// that function and its migration). This file is now just the client's window into it: the
// "Check for new seasons" button's one-shot, synchronous path — a scheduled run reaches this device through the
// normal Realtime path instead (src/repositories/realtime.ts), same as any other remote change,
// with no per-device wake-up or network call needed at all. The old per-device
// expo-background-task registration (registerBackgroundSync) is gone along with the client-side
// walk it used to trigger.
import { isMalLinked } from '@/account/malLinkRepository';
import { callMalMonthlySync } from '@/api/edgeFunctions';
import { readSyncRun, type SyncRunResult } from '@/domain/syncResult';
import { MAL_NOT_LINKED_MESSAGE, UserFacingError } from './errorMessage';
import { libraryKeys, queryClient } from './queryClient';
import { currentUserId } from '@/account/session';

/**
 * Returns what the run actually did, not just a count: three counts, which failure classes the
 * sweep met, and whether a 429 cut it short. The caller turns that into one sentence with
 * `describeSyncRun` — plan 64, prd/50-the-sweep-that-cannot-say-it-failed.md. It used to return a
 * bare `number`, which is why **every MyAnimeList failure reported as "No new seasons found"**.
 *
 * Triggers a monthly-sync run for just the current account — the "Check for new seasons" action in the Library
 * screen's overflow menu. Real (scheduled) monthly sync runs server-side for every linked account
 * regardless of whether anyone taps this; this exists because that real schedule is opaque and
 * un-triggerable on demand, and a user-visible "check right now" affordance is worth having.
 *
 * Gated on MAL being linked, same scoping the old isLoggedIn() check gave: a guest's Discover-built
 * library is real MAL data, but sync stays an opted-into-MAL-account feature, not something guests
 * get for free.
 *
 * **The gate throws rather than returning 0, as of plan 52 step 5** (`prd/38` q2's notice half).
 * The only caller is the Library's "Check for new seasons", which is only *drawn* when the screen
 * believes MAL is linked — so reaching this line means the belief is stale, which is precisely what
 * happens after `mal_refresh_token_if_needed` deletes the `mal_accounts` row (MAL's refresh tokens
 * last one month). Returning 0 made that report **"No new seasons found"**: a false negative about
 * the user's library, and the worst of the three dead-link symptoms, because it is indistinguishable
 * from the ordinary outcome. The caller recognises this error by its message
 * (`isMalNotLinkedError`), says what happened, and offers re-linking.
 */
export async function runMonthlySync(): Promise<SyncRunResult> {
  if (!(await isMalLinked())) throw new UserFacingError(MAL_NOT_LINKED_MESSAGE);
  // readSyncRun rather than the raw body: plan 64 step 2 added three counts, the failure classes
  // and `stoppedEarly`, and a function bundle deployed before that step returns none of them. The
  // normalization is what keeps `undefined` out of a sentence in the window between the two
  // deploys — see src/domain/syncResult.ts's RawSyncRun.
  const result = readSyncRun(await callMalMonthlySync());
  // The Edge Function wrote straight to Postgres — this device's own Realtime subscription will
  // pick the change up on its own shortly, but invalidating right away means the button's "N series
  // have new seasons" result and the visibly-updated Library list land together instead of the
  // list lagging a beat behind the message.
  if (result.seriesWithNewSeasons > 0) {
    const userId = await currentUserId();
    if (userId) void queryClient.invalidateQueries({ queryKey: libraryKeys.library(userId) });
  }
  return result;
}
