// The acceptance held on the device, for the seconds or minutes before there is an account to
// attach it to — plan 34 step 2 / prd/18-consent-before-signup.md, with the record given a notice
// version by plan 49 step 7 / prd/35-an-age-and-a-version.md.
//
// **Why the device at all.** `privacy_consented_at` is a `user_library_meta` column keyed to a
// `user_id`, and the whole point of this plan is that the notice is accepted *before* that user
// exists. So the acceptance lands here first and `flushPendingPrivacyConsent()` in
// `AnimeRepository.ts` moves it onto the account once there is one.
//
// **And why not React state.** On native, `signInWithMal()` hands off to an external browser and
// the return trip lands in `app/auth.tsx` — a fresh mount, as that file's own header explains.
// Nothing held in a component survives it. AsyncStorage is already in the stack twice over
// (`src/account/supabaseClient.ts` for the session, `queryPersister.ts` for the query cache) and
// already backs web through `localStorage`, so this adds no dependency.
//
// **Not per-user**, deliberately: there is no user. It is a fact about this device having
// displayed the notice, which is exactly what §4(f) asks to be true before sign-up. **That scope is
// right for the thing this key holds and would be wrong for a fact about a person** — prd/35's
// shared-device edge case — so the notice version rides along here as a pre-sign-up convenience,
// and the account's own version is the one the compliance property rests on. The plan asked no age,
// q2 (d), so nothing about a person is stored on this key at all.
//
// **What this file does and does not decide.** It owns the key, the storage boundary and the
// failure direction; what the stored string *means* is `src/domain/consentGate.ts`'s
// `parseDeviceConsent`, beside the gate that reads it and the `formatDeviceConsent` that writes it.
// Two values under one key means a structured value, and the parse rules — blank, missing,
// throwing and now unparseable are all absence; a record with no version is behind rather than
// absent — are the kind of thing worth having in a pure, directly tested module rather than behind
// AsyncStorage.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery } from '@tanstack/react-query';
import {
  CURRENT_PRIVACY_NOTICE_VERSION,
  DeviceConsentRecord,
  formatDeviceConsent,
  parseDeviceConsent,
} from '@/domain/consentGate';
import { deviceConsentKey, queryClient } from './queryClient';

/** Namespaced the same way `queryPersister.ts`'s blob is — AsyncStorage is one flat store shared
 * with the Supabase session, so an un-prefixed key is a collision waiting to happen. **The key is
 * unchanged across plan 49 step 7's format change**: a second key would have left the old value
 * readable by nothing and would have made "has this device accepted anything" two questions. */
const STORAGE_KEY = 'animetracker-privacy-consent';

/**
 * What this device recorded about the notice, or `null` if it has recorded nothing readable.
 *
 * **A throw is an absence, never a consent** (prd/18 criterion 4, and the same rule
 * `queryPersister.ts`'s `safeStorage` applies for the same reasons): storage can be unavailable or
 * throw outright in a private window, with site data cleared, or in a preview. Failing toward
 * `null` means the notice is shown again, which costs a tap; failing the other way would mean an
 * account created without the notice ever being displayed, which is the thing this plan exists to
 * prevent.
 *
 * An empty or blank string, and since plan 49 step 7 an unparseable one, are absences on the same
 * grounds — all of that judgement lives in `parseDeviceConsent`, so a half-written record cannot
 * read as an acceptance on either side of this boundary.
 */
export async function readDeviceConsent(): Promise<DeviceConsentRecord | null> {
  try {
    return parseDeviceConsent(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    // Deliberately silent, like the persister's: it is reached once per launch at most, there is
    // nothing the user can do about it, and the fallback is simply being asked again.
    return null;
  }
}

/**
 * The same answer, reactive — what `app/(tabs)/index.tsx`'s gate reads.
 *
 * `undefined` while the storage read is in flight, which the gate renders as a spinner. It must
 * **not** be collapsed into `null`: `null` is "no acceptance, show the notice", and showing the
 * notice for the frame before AsyncStorage answers would flash it at everyone on every cold start.
 * Same tri-state discipline, and the same reason, as `useAcceptedNoticeVersion()` in
 * `AnimeRepository.ts` — which spells `undefined` the same way and for the same reason, having
 * replaced the `usePrivacyConsent()` this line used to name (plan 49 step 6).
 *
 * A TanStack query rather than a `useState`/`useEffect` pair so that `recordDeviceConsent()` can
 * publish the new value to every mounted reader — on web the gate screen is still mounted behind
 * the notice, and a plain effect would leave it holding the pre-acceptance answer.
 */
export function useDeviceConsent(): DeviceConsentRecord | null | undefined {
  const { data, isPending } = useQuery({
    queryKey: deviceConsentKey,
    queryFn: readDeviceConsent,
  });
  return isPending ? undefined : (data ?? null);
}

/**
 * Records that the notice was displayed and accepted on this device, and returns the record
 * written so the caller does not have to re-read it.
 *
 * **The version is written here and not inferred later.** Before plan 49 step 7 both the gate and
 * the flush had to assume a bare timestamp meant the current notice, which was a placeholder each
 * of them said so at: the record now carries the number of the notice the user actually read, so a
 * bump of `CURRENT_PRIVACY_NOTICE_VERSION` re-gates this device instead of silently crediting it.
 *
 * **Failures are not swallowed here**, unlike the read. A write that silently did nothing would
 * leave the user re-reading the notice on every launch with no explanation, and the screen that
 * calls this (plan 34 step 3) is the one place with somewhere to say so. ISO-8601 for `at`, which
 * is what this value eventually becomes as `privacy_consented_at`.
 */
export async function recordDeviceConsent(): Promise<DeviceConsentRecord> {
  const at = new Date().toISOString();
  const record: DeviceConsentRecord = { at, version: CURRENT_PRIVACY_NOTICE_VERSION };
  await AsyncStorage.setItem(STORAGE_KEY, formatDeviceConsent(at, CURRENT_PRIVACY_NOTICE_VERSION));
  // setQueryData, not invalidate — the same reasoning as markPrivacyConsent()'s. We know exactly
  // what was just written, and the caller navigates away in the next statement, so an invalidation
  // of a now-inactive query would only mark it stale and the gate would re-read the pre-acceptance
  // value on remount.
  queryClient.setQueryData(deviceConsentKey, record);
  return record;
}
