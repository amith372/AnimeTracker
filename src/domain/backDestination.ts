// What the Series Detail screen's exit control *says* it does (build_plan.md plans 11 and 17).
//
// The control itself calls router.back(), and always has — it returns you to whatever screen you
// came from, which is what a back control should do. The reported bug was that its words said
// "library" whichever screen that actually was. This module is the map from "which route is
// underneath this one" to "what to call it", kept pure and apart from the navigator so the nesting
// descent below — the subtle half — can be tested without mounting one.

/** Label and action together, so no caller can wire up one without the other. */
export type BackDestination = {
  /** The sentence form, for a hover caption and for `accessibilityLabel`: "Back to library". */
  label: string;
  /** The destination alone, for a label that has to sit under a 40px icon: "Library". Plan 22f
   * made the hero's exit name itself on touch, where there is no hover to reveal the long form,
   * and "Back to recommended" under one icon in a row of three does not fit on a phone. */
  shortLabel: string;
  onPress: () => void;
};

/**
 * The structural slice of React Navigation's state this module reads. Deliberately its own loose
 * shape rather than an import of `NavigationState`: that type is recursive, carries a dozen fields
 * nothing here looks at, and would drag a navigation dependency into a domain module that has no
 * other reason for one. `readonly` throughout so a real (readonly) navigation state assigns to it.
 */
export type BackNavigatorNode = { readonly index?: number; readonly routes: readonly BackRouteNode[] };
export type BackRouteNode = { readonly name: string; readonly state?: BackNavigatorNode };

/** The words for a cold load, and for the one route that is also the app's home. */
const LIBRARY_LABEL = 'Back to library';

/**
 * Route path → words. A path is the chain of route names from the root navigator down to the
 * focused leaf, joined with "/" — see routePathBelow below.
 *
 * Only the two routes that actually push to /series/<id> are here. Both of Recommendations' tabs
 * ("For you" and "Catch up") are the one `recommend` route, so the navigator cannot tell them
 * apart and both read "Back to recommended" — which is the user's own wording for that screen, so
 * nothing is lost. **Add a case when a new screen starts pushing to Series Detail**; until then an
 * unmapped route gets the vague-but-true fallback below rather than a confident wrong name, which
 * is the whole defect this module exists to fix.
 */
const LABELS: Record<string, string> = {
  '(tabs)/index': LIBRARY_LABEL,
  '(tabs)/recommend': 'Back to recommended',
};

/** The same two destinations named in one word, for the under-icon label. Kept beside LABELS
 * rather than derived from it by stripping "Back to ": the derivation would have to re-capitalise,
 * and it would silently produce "" for the 'Back' fallback, which has no destination to name. */
const SHORT_LABELS: Record<string, string> = {
  '(tabs)/index': 'Library',
  '(tabs)/recommend': 'Recommended',
};

/**
 * Expo Router's internal root slot. **The whole app sits inside one route with this name**, and
 * missing that made every function in this file dead code for eight weeks — see
 * `unwrapInternalRoot` below.
 */
const INTERNAL_ROOT_ROUTE = '__root';

/**
 * Steps past Expo Router's internal root slot to the navigator that actually holds `(tabs)` and
 * `series/[id]` as siblings.
 *
 * **Why this exists, and it is the whole of the 2026-11-15 fix.** `useRootNavigationState()` is
 * documented as "the root navigator", which reads as the `<Stack>` in `app/_layout.tsx`. It is not.
 * It resolves to `useNavigation().getParent('__root').getState()`
 * (`expo-router/build/hooks/useRootNavigationState.js`), and that navigator is built in
 * `expo-router/build/ExpoRoot.js`:138-148 with **exactly one child** — `<Screen name="__root">` —
 * under `id: '__root'`. Expo Router's own source says so in a comment:
 * *"INTERNAL_SLOT_NAME, which is the only route in the root navigator in Expo Router"*
 * (`fork/useLinking.js`:106).
 *
 * So the state handed in is always `{ index: 0, routes: [{ name: '__root', state: <the real
 * Stack> }] }`, and the `focused <= 0` guard below fired **every single time** — on every platform,
 * from every origin. `routePathBelow` could only ever return `null`; `LABELS`, `SHORT_LABELS` and
 * the nested descent were unreachable, so the exit always read "Back to library" and always ran
 * `router.replace('/')`. A replace **remounts** the Library, which is why its filter, its search
 * box and its scroll position were all reset on the way back (`build_plan.md` plan 43, check O).
 *
 * One level, not a loop: Expo Router wraps exactly once, and a `while` here would happily walk into
 * a real single-screen navigator and report the route under *it*.
 */
function unwrapInternalRoot(root: BackNavigatorNode | undefined): BackNavigatorNode | undefined {
  if (!root || root.routes.length === 0) return root;
  const focused = root.index ?? root.routes.length - 1;
  const route: BackRouteNode | undefined = root.routes[focused];
  // Both halves are required: the name alone would unwrap a state that has not mounted its child
  // navigator yet, and `state` alone would unwrap any single-screen stack.
  if (route?.name === INTERNAL_ROOT_ROUTE && route.state) return route.state;
  return root;
}

/**
 * The route sitting under the focused one, as a "/"-joined path, or null when there is nothing
 * underneath at all — a cold load of /series/<id> from a shared link or a browser refresh.
 *
 * The descent is the point. Expo Router's root Stack holds the whole bottom-tab group as a single
 * `(tabs)` route, so the previous route's *name* is only ever "(tabs)" and says nothing about which
 * tab you were on; the tab is in that route's own nested state. Descending to the focused leaf is
 * what turns "(tabs)" into "(tabs)/recommend".
 *
 * **Takes either shape**: the raw `useRootNavigationState()` value, which carries the `__root`
 * wrapper, or an already-unwrapped navigator. Accepting both is deliberate — it is what lets the
 * tests state the inner shape directly while production passes the outer one, and it is why the
 * unwrap is a guard rather than an assumption about who called.
 */
export function routePathBelow(root: BackNavigatorNode | undefined): string | null {
  const navigator = unwrapInternalRoot(root);
  if (!navigator || navigator.routes.length === 0) return null;
  // `index` is absent only on a stale (rehydrating) partial state, where the last route is the
  // best available guess at the focused one.
  const focused = navigator.index ?? navigator.routes.length - 1;
  if (focused <= 0) return null;

  const segments: string[] = [];
  let node: BackRouteNode | undefined = navigator.routes[focused - 1];
  while (node) {
    segments.push(node.name);
    const nested: BackNavigatorNode | undefined = node.state;
    if (!nested || nested.routes.length === 0) break;
    node = nested.routes[nested.index ?? nested.routes.length - 1];
  }
  return segments.join('/');
}

/**
 * What the exit control should be called. `null` (nothing to go back to) reads "Back to library"
 * because that is both the truthful wording and the only working destination — the caller sends the
 * user to the Library outright in that case rather than calling a back that has nothing to do.
 */
export function backDestinationLabel(routePath: string | null): string {
  if (routePath === null) return LIBRARY_LABEL;
  return LABELS[routePath] ?? 'Back';
}

/**
 * The same answer in one word. A cold load reads "Library" for the reason above — that is where
 * the control actually goes — and an unmapped route keeps the honest "Back", since the whole point
 * of the fallback is that we do not know the name of the place.
 */
export function backDestinationShortLabel(routePath: string | null): string {
  if (routePath === null) return 'Library';
  return SHORT_LABELS[routePath] ?? 'Back';
}
