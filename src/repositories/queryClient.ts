// TanStack Query singleton — the RN equivalent of src/account/supabaseClient.ts's `supabase`
// singleton, and (after the SQLite → direct-Postgres cutover) the closest thing this app has to
// Drizzle's `useLiveQuery`: the server is the source of truth, and this cache is what makes reads
// reactive without a round trip on every render.
//
// `staleTime: Infinity` is deliberate, not an oversight: freshness comes from Supabase Realtime
// (src/repositories/realtime.ts) invalidating queries when the server actually changes, not from
// polling. A finite staleTime would just mean occasionally refetching data that hasn't changed.
//
// **And that sentence is now true of the whole file, which it was not until plan 65.** `realtime.ts`
// also invalidates on three *known gaps* — a native foreground, a channel rejoin, and a tick while
// the channel is down — and the last of those is the only time-based refresh left in the app. None
// of them contradicts `staleTime: Infinity`: each one follows a window in which a change could have
// arrived unseen, which is a different thing from expiring data that nothing has touched. What used
// to contradict it was an unconditional 60-second invalidation of this whole key subtree; it is
// gone, and `prd/51` records why it cost more than its name suggested.
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      retry: 1,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
    },
  },
});

// Central query-key registry for the library. Keyed by userId (not a fixed constant) so
// `removeQueries({ queryKey: libraryKeys.root })` on sign-out can drop every signed-in user's
// cached data in one call — without this, a fresh sign-in on the same device could briefly render
// the previous account's library before the first real fetch lands.
export const libraryKeys = {
  root: ['library'] as const,
  library: (userId: string) => ['library', userId] as const,
  meta: (userId: string) => ['library', userId, 'meta'] as const,
  // Plan 1 step 6's generated taste profile. Deliberately nested under the same ['library',
  // userId] root as the rest rather than given a root of its own: it is per-account data, and the
  // sign-out cleanup above drops everything under `root` in one call. A sibling root would need
  // its own removeQueries and would be forgotten exactly once — leaving one account's taste
  // description on screen after another signs in on the same device.
  taste: (userId: string) => ['library', userId, 'taste'] as const,
  // Plan 9 step 3's stored "For you" list. Under the same root, for the same reason as `taste`
  // above: it is derived from one account's library, and a list computed for one account must not
  // survive another signing in on the same device.
  recommendations: (userId: string) => ['library', userId, 'recommendations'] as const,
  // Plan 4 step 1's public share link. Under the same root as the rest, for the same reason as
  // `taste` and `recommendations` above — but here the consequence of getting it wrong is sharper
  // than a stale screen: a share URL left in the cache after another account signs in on the same
  // device would offer one person a copy button for someone else's link.
  share: (userId: string) => ['library', userId, 'share'] as const,
};

/**
 * Whether the privacy notice was accepted on *this device* — plan 34 step 3 / prd/18.
 *
 * **A root of its own, and it must stay outside `libraryKeys.root`.** Every key in that registry
 * is per-account and is dropped on sign-out, which is right for data belonging to whoever just
 * left. This is the opposite kind of fact: there is no account to key it by — that is the entire
 * reason it exists, since §4(f) wants the notice displayed *before* sign-up — and wiping it on
 * sign-out would re-show the notice to someone who has already read and accepted it, on a device
 * where the record is still sitting in AsyncStorage. The cache and the storage would then
 * disagree, which is worse than either answer.
 *
 * `sharedLibraryKey` (`SharedLibraryRepository.ts`) and `discoverKeys` below are the precedents
 * for a root outside the registry, each for its own version of "no account to key by".
 */
export const deviceConsentKey = ['device-consent'] as const;

/**
 * Discover's cached results — plan 19 step 2. **A root of its own, deliberately not under
 * `libraryKeys.root`.**
 *
 * Every key above is per-account and is wiped on sign-out, because rendering one account's data
 * to the next person to sign in on the same device ranges from stale to a real leak (see `share`).
 * This one is the opposite case and is worth stating rather than leaving to be inferred: what
 * Discover caches is MyAnimeList catalogue data — titles, covers, genres, seasons — identical for
 * every account and holding nothing about the person using the device. The per-account half of
 * that screen, *which of those shows is already tracked*, is deliberately not in the cached
 * payload; it is applied on the way out of `useDiscoverResults`, which is what keeps this
 * account-free. So sign-out leaves it alone, and the next account gets warm rows rather than
 * another pass over MyAnimeList's servers.
 *
 * `sharedLibraryKey` (`SharedLibraryRepository.ts`) is the precedent for a root outside this
 * registry, and states the same rule from the other side: it has no account to key by at all.
 */
export const discoverKeys = {
  root: ['discover'] as const,
  /**
   * One entry per (query, nodeLimit) pair.
   *
   * `query` is typed `object` rather than `DiscoverQuery`: the real type is declared beside the
   * screen's own pipeline in `DiscoverRepository.ts`, and importing it here would point this
   * module at one of its own consumers. `object` is the loosest type that still rejects a stray
   * string or id being passed where a query belongs, and TanStack hashes whatever it is given
   * structurally — **key order does not matter**, which is the property that let this replace a
   * hand-rolled `JSON.stringify` key.
   *
   * `nodeLimit` is part of the identity because it changes what was *fetched*, not just what is
   * shown: a preview row asks for ten and a "View all" grid for the lot, and serving one from the
   * other's entry would quietly cap the grid at ten.
   */
  results: (query: object, nodeLimit?: number) => ['discover', nodeLimit ?? 'all', query] as const,
  /** The address for an idle hook (an empty search box). Never fetched — see `enabled`. */
  idle: ['discover', 'idle'] as const,
};
