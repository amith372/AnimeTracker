// Where this build of the app is served from.
//
// Moved out of src/repositories/ShareRepository.ts by plan 21 step 1, which needed the same
// two-source rule for a password-reset redirect. It is deliberately *moved* rather than copied:
// the share link and the reset link now disagree about nothing, and a second private copy is the
// shape src/account/session.ts was written to end (two identical `requireUserId`s differing only
// in the sentence they threw).
//
// It lives here rather than in src/domain/ because it is not pure — it reads `process.env`,
// `Platform.OS` and `window`, none of which a domain module may touch. What a URL built from this
// origin looks like is src/domain/appUrl.ts's job, and that half is what the unit tests cover.
// src/repositories/errorMessage.ts is the precedent for a small cross-cutting module living here
// and being imported from src/account/.
import { Platform } from 'react-native';

/**
 * The app's own public origin, or null when this build has none.
 *
 * `EXPO_PUBLIC_SITE_URL` first (the client's copy of the `SITE_URL` Edge Function secret — not a
 * secret in the confidentiality sense, just the app's own public address, which the client needs
 * because the client is the thing constructing the URL). It is baked in at build time like every
 * other `EXPO_PUBLIC_` var, so a web deploy has to set it as a build-time variable.
 *
 * Falling back to the live origin on web is what makes both callers testable: run
 * `expo start --web` with no env var and the share button still produces a link that works against
 * the dev server you are already looking at. There is no such fallback on native — an app bundle
 * has no origin — so a native build with the var unset has no URL to offer, and the caller says so
 * rather than producing something broken.
 */
export function siteOrigin(): string | null {
  const configured = process.env.EXPO_PUBLIC_SITE_URL?.trim();
  if (configured) return configured;
  if (Platform.OS === 'web' && typeof window !== 'undefined') return window.location.origin;
  return null;
}
