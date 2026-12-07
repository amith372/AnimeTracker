// Which cached queries may be written to disk — plan 19 step 3 / prd/9, signed off 2026-11-07.
//
// Pure, and in `src/domain/` rather than beside the persister, for two reasons. It is the
// security-relevant half of step 3: the PRD calls a persisted query leaking across accounts "the
// sharpest failure mode in the PRD", and the share link's cached copy worse again, since it would
// offer one person a copy button for someone else's link. And `queryPersister.ts` reaches
// AsyncStorage, so it cannot be imported under Jest — keeping the decision here is what lets it be
// unit-tested rather than read as source.
//
// **An allowlist, not a purge** (the third question, answered 2026-11-07 with the other two). The
// persister writes everything by default, and the alternative design was to persist the lot and
// extend sign-out's `removeQueries` to the disk copy. That makes the leak impossible only as long
// as nobody forgets the second half; an allowlist makes it impossible by construction, which is
// the same reasoning behind `shared_libraries`' column-level grants (the client *cannot* write a
// slug) and `__tests__/noLibraryWipe.test.ts` (nothing in the app *can* wipe a library).

/**
 * How long a persisted cache may be painted before it is discarded instead.
 *
 * 24 hours, answered as prd/9 q3. The cache always revalidates underneath, so a longer bound buys
 * no correctness — what it costs is a visibly wrong first paint: a new season the monthly cron
 * added, or ticks made on another device, shown as they were a week ago before the real data
 * lands. A day covers opening the app most days, which is the case this exists for.
 *
 * TanStack applies this to the whole persisted blob (its write timestamp against this bound), not
 * per query — so "older than this" means the entire restore is skipped, which is exactly the
 * discard-rather-than-paint the question asked for.
 */
export const PERSISTED_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 86,400,000

/**
 * The cache version. Bumping it discards every persisted blob written under the old value.
 *
 * The same hazard `CLAUDE.md`'s Conventions make a standing rule for `api_cache` keys: an old
 * entry is still valid JSON, so nothing refetches it and a renamed or removed field silently
 * reads `undefined`. Here the stored shape is `Series[]` as `seriesMapping.ts` builds it **and
 * `LibraryMeta` as `AnimeRepository.ts` builds it**, both keys below being persisted — **bump this
 * whenever either shape changes**, or one launch after the change paints last night's rows through
 * this version's code.
 *
 * **v2, plan 49 step 6:** `LibraryMeta` gained `privacyNoticeVersion`, and a blob written under v1
 * has no such field. Restored, it would read as `undefined` — which that gate's hook defines as
 * "not known yet" — so a cold start would hold the spinner until the network answered, and hold it
 * indefinitely offline, where v1 would have painted. Discarding the blob instead puts that launch
 * on the no-cache path it would have taken before any of this was persisted. The cost is one slow
 * cold start per device, once.
 *
 * **This instruction was once missed, which is why a test now stands behind it** (plan 77 /
 * prd/63). On 2026-11-25, plan 40 step 3 renamed `dropReason: DropReason | null` to
 * `dropReasons: DropReason[]` — a rename *and* a retype — eighteen days after v1 was set, and
 * nothing was bumped. A rename is the worst case here: an old blob holds no `dropReasons` key at
 * all, so it reads `undefined`, and three of that field's four readers call `.includes` on it.
 * `__tests__/persistedQueries.test.ts` now pins both shapes' key sets as
 * `Record<keyof T, true>` literals, so adding, removing or renaming a field fails
 * `npx tsc --noEmit` **with the field named**, and reverting `dropReasons` to a single value fails
 * it too.
 *
 * **What limits a missed bump is `PERSISTED_MAX_AGE_MS` above, not this constant.** That bound
 * discards the whole blob after 24 hours, so the 2026-11-25 exposure was about a day wide and
 * closed by itself: a stale shape can only reach new code on a device that relaunches within a day
 * of the deploy. That is the reason the guard is a cheap key pin rather than a serialized fixture,
 * and the reason the drift above is recorded here rather than answered with a third version — v2
 * already discarded every blob v1 ever wrote, so a bump today would cost every device a slow cold
 * start and protect nobody.
 *
 * **Not every shape change needs a bump, and treating it as a reflex is how the number stops
 * meaning anything.** A field added as *optional* leaves every old blob correct, and a type that
 * widens compatibly (`string` → `string | null`) does too; `status` is derived rather than stored,
 * so changing `deriveSeriesStatus` changes values and not shape, and revalidation fixes a stale
 * value on the same launch. The pin fires on an addition as well as a removal — deliberately, as a
 * prompt to decide rather than an instruction. **The one case worth watching: a field added as
 * optional and later made required needs a bump at the SECOND change, not the first, and both look
 * identical at the key level.**
 */
export const PERSISTED_CACHE_VERSION = 'v2';

/** The placeholder userId a signed-out hook keys by (`libraryKeys.library(userId ?? 'anonymous')`). */
const NO_ACCOUNT = 'anonymous';

/**
 * Whether a query with this key may be persisted to disk.
 *
 * Exactly two shapes pass, both from `queryClient.ts`'s `libraryKeys`:
 *
 *   `['library', userId]`           — the library itself, the one query every cold start blocks on
 *   `['library', userId, 'meta']`   — `user_library_meta`, read on the same path to decide whether
 *                                     onboarding runs, so persisting the library without it would
 *                                     still pause the first paint on a round trip
 *
 * Everything else is excluded on purpose:
 *
 * - `['library', userId, 'share']` — the leak the PRD leads with. Nothing about it is slow, and
 *   it is read only when a dialog opens.
 * - `['library', userId, 'taste']` and `[..., 'recommendations']` — both already durable in
 *   Postgres (`taste_profiles`, `recommendation_lists`), so a disk copy duplicates a store that is
 *   already the source of truth, under a fingerprint this file knows nothing about.
 * - `['discover', ...]` — account-free MyAnimeList catalogue data, and already covered server-side
 *   by the shared `api_cache` table, which is the half that survives a reload anyway.
 * - `['shared-library', slug]` — someone else's library, read by a viewer with no account. Writing
 *   it to this device's disk is the one thing that page is designed never to do.
 * - `['library']` alone — the prefix `removeQueries` matches on, never a query of its own.
 * - A signed-out `['library', 'anonymous']` — not an account, and nothing worth painting.
 */
export function shouldPersistQueryKey(key: readonly unknown[]): boolean {
  if (key[0] !== 'library') return false;
  const userId = key[1];
  if (typeof userId !== 'string' || userId === '' || userId === NO_ACCOUNT) return false;
  if (key.length === 2) return true;
  return key.length === 3 && key[2] === 'meta';
}
