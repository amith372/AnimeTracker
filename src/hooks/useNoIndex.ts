// "Do not index this page", for the two routes that are reachable with no session.
//
// Moved out of app/s/[slug].tsx by plan 21 step 3, which needed the same tag on
// app/reset-password.tsx. Moved rather than copied for the reason plan 30's whole through-line was
// about: a fix that lands on one of two adjacent sites is the defect, and a second hand-rolled
// copy of a security-relevant meta tag is exactly the kind that stays correct until someone edits
// one of them.
import { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Asks search engines not to index the current page, for as long as it is the one on screen.
 *
 * Written against the DOM rather than through `expo-router/head`: that component is a
 * react-helmet-async wrapper needing a `Head.Provider` at the app root, which is a change to every
 * screen for the sake of one meta tag. Four lines here, removed on unmount, affect nothing else.
 *
 * **It is the weaker of the two guards and knows it** — a crawler that does not run JavaScript
 * never sees it. `public/robots.txt` is the one that does the work (`Disallow: /s/` and
 * `Disallow: /reset-password`); this catches the crawlers that render a page before deciding what
 * to keep.
 *
 * The two callers want it for different reasons, and the reset screen's is the sharper of them: a
 * share page is unlisted rather than secret, while a recovery URL carries an access token and a
 * refresh token in its own fragment. A fragment is never sent to a server and so cannot be logged
 * or indexed from the request side — but the page it lands on can be, and a crawler that rendered
 * it would be rendering a page built from a live credential.
 */
export function useNoIndex(): void {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const tag = document.createElement('meta');
    tag.name = 'robots';
    tag.content = 'noindex, nofollow';
    document.head.appendChild(tag);
    return () => tag.remove();
  }, []);
}
