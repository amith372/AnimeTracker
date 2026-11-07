// Writing the query cache to disk, so a cold start paints instead of waiting — plan 19 step 3 /
// prd/9, signed off 2026-11-07.
//
// **This is not offline support, and must not become it.** prd/9's Constraints draw the line the
// sign-off turned on, and it is worth repeating where the code is: a persisted *read* cache that
// always revalidates, with no local source of truth, no writes served from disk, no conflict
// resolution and no sync engine, is categorically different from the ~2,000 lines of sync
// machinery the 2026-08-12 cutover deleted. Nothing here is read in place of Postgres; it is read
// *before* Postgres answers, and replaced the moment it does. The app still needs a network
// connection to do anything.
//
// **Both platforms** (prd/9 q4), with no platform branch: AsyncStorage already backs web
// (localStorage) and native, so "both" is less code than either alone. A web reload is the more
// frequent cold start; a phone launch is the more noticeable one.
//
// Which queries are eligible is decided in `src/domain/persistedQueries.ts` and not here — see
// that file's header for why the allowlist lives apart from the machinery.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { defaultShouldDehydrateQuery, type Query } from '@tanstack/react-query';
import type { PersistQueryClientOptions } from '@tanstack/react-query-persist-client';
import {
  PERSISTED_CACHE_VERSION,
  PERSISTED_MAX_AGE_MS,
  shouldPersistQueryKey,
} from '@/domain/persistedQueries';

/** Where the blob lives. Namespaced, since AsyncStorage is one flat store shared with the Supabase session. */
const STORAGE_KEY = 'animetracker-query-cache';

/**
 * AsyncStorage with every call swallowed on failure.
 *
 * prd/9's edge cases require it: storage can be unavailable or throw outright — a private window,
 * cleared site data, a browser with storage blocked — and the app has to render correctly with
 * none of it. A throw out of `getItem` during restore would take the whole provider down on
 * startup, which is a blank app in exchange for a cache miss.
 *
 * Deliberately silent rather than logged: it is reached once per launch at most, there is nothing
 * the user can do about it, and the fallback (a normal network fetch) is the behaviour the app had
 * before this file existed.
 */
const safeStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // Nothing to do — the next launch is simply a cache miss.
    }
  },
  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // See above. A failed removal is why `shouldPersistQuery` is an allowlist rather than a
      // purge: nothing about correctness may depend on a delete succeeding.
    }
  },
};

/** The persister itself. `throttleTime` bounds how often a write-heavy screen touches storage. */
export const queryPersister = createAsyncStoragePersister({
  storage: safeStorage,
  key: STORAGE_KEY,
  throttleTime: 1000,
});

/**
 * The allowlist, as TanStack wants it: a predicate over a whole `Query`.
 *
 * Two conditions, and both matter. `defaultShouldDehydrateQuery` is what keeps a pending or failed
 * query off the disk — dropping it would persist an error state and paint it on the next launch as
 * though it were data. `shouldPersistQueryKey` is this step's own decision, kept pure and apart.
 */
export function shouldPersistQuery(query: Query): boolean {
  return defaultShouldDehydrateQuery(query) && shouldPersistQueryKey(query.queryKey);
}

/**
 * Everything `PersistQueryClientProvider` needs, in one exported object so `app/_layout.tsx` holds
 * no policy of its own.
 *
 * `buster` is the version segment: a blob written under an older value is discarded rather than
 * hydrated. `maxAge` is the 24-hour bound from prd/9 q3, applied by TanStack to the blob's write
 * timestamp — past it, the whole restore is skipped, which is the "discard rather than paint" the
 * question asked for.
 */
export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister: queryPersister,
  maxAge: PERSISTED_MAX_AGE_MS,
  buster: PERSISTED_CACHE_VERSION,
  dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
};

/**
 * Deletes the persisted blob outright.
 *
 * Called from `realtime.ts`'s sign-out path, beside the in-memory `removeQueries`. It is
 * **belt-and-braces, not the protection**: the allowlist already means only `['library', userId]`
 * and its `meta` are ever on disk, and a second account's queries key by a different `userId`, so
 * one account cannot read another's rows even from a blob left in place. What this removes is the
 * copy left *at rest* on a shared device after someone signs out, which is worth deleting on its
 * own terms and costs one call.
 *
 * Not relied upon: a failed delete is swallowed by `safeStorage` above, and the design stays
 * correct without it — which is the whole argument for the allowlist.
 */
export async function clearPersistedQueries(): Promise<void> {
  await queryPersister.removeClient();
}
