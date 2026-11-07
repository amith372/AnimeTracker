// The navigator half of src/domain/backDestination.ts: reads where the user came from and hands
// back the words and the action together, so a screen can offer one exit control that is honest
// about where it goes (build_plan.md plans 11 and 17).
//
// `useRootNavigationState()` is the root Stack's state — the navigator that holds (tabs),
// series/[id], reconcile and the onboarding screens as siblings. It is read rather than
// subscribed to because the route underneath this one cannot change while this one is on top of
// it; the hook re-reads on every render of the screen that calls it, which is more than enough.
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
