// The navigator half of src/domain/backDestination.ts: reads where the user came from and hands
// back the words and the action together, so a screen can offer one exit control that is honest
// about where it goes (build_plan.md plans 11 and 17).
//
// `useRootNavigationState()` is **not** the root Stack's state, and believing it was is what broke
// this hook from the day it was written until 2026-11-15. It resolves to
// `getParent('__root').getState()`, and that navigator holds **exactly one route** — Expo Router's
// internal slot — with the Stack that actually holds (tabs), series/[id], reconcile and the
// onboarding screens as siblings nested *inside* it. `routePathBelow` steps past that wrapper now;
// `src/domain/backDestination.ts`'s `unwrapInternalRoot` carries the full account and the citations.
//
// What it cost: `below` was `null` on every call, so this hook always took the `router.replace('/')`
// branch below. The label was always right by coincidence (a replace to '/' does land on the
// Library, and "Back to library" is what null reads as) while the *action* silently rebuilt the
// Library from scratch — losing its filter, its search text and its scroll position every time
// (build_plan.md plan 43, checks O and P).
//
// It is read rather than subscribed to because the route underneath this one cannot change while
// this one is on top of it; the hook re-reads on every render of the screen that calls it, which is
// more than enough.
import { useRootNavigationState, useRouter } from 'expo-router';
import {
  backDestinationLabel,
  backDestinationShortLabel,
  routePathBelow,
  type BackDestination,
} from '@/domain/backDestination';

export function useBackDestination(): BackDestination {
  const router = useRouter();
  const rootState = useRootNavigationState();
  const below = routePathBelow(rootState);
  return {
    label: backDestinationLabel(below),
    shortLabel: backDestinationShortLabel(below),
    // One state read answers both questions: `below === null` is the same fact as
    // `router.canGoBack() === false`, and it is also what tells us there is no name to use. A
    // cold load goes to the Library outright — router.back() there has nothing to pop, which is
    // how a shared /series/<id> link used to dead-end on a control that did nothing.
    onPress: () => {
      if (below === null) router.replace('/');
      else router.back();
    },
  };
}
