// src/domain/backDestination.ts — what the Series Detail exit says, and how it works out where
// "back" actually goes (build_plan.md plans 11 and 17).
//
// Every state object below is hand-built from Expo Router's own route tree rather than captured
// from a running navigator: the root Stack in app/_layout.tsx holds `(tabs)`, `series/[id]`,
// `series/preview`, `reconcile` and the onboarding screens as siblings, and `(tabs)` holds the
// three tab routes `index`, `discover`, `recommend` in that order (app/(tabs)/_layout.tsx). The
// expected path of each case is read off that tree by hand — "which route is one below the focused
// one, then which of its children is focused" — not off what the function returned.
import { backDestinationLabel, routePathBelow, type BackNavigatorNode } from '@/domain/backDestination';

/** The bottom-tab group's own state, with `focusedTab` as its index into [index, discover, recommend]. */
function tabsRoute(focusedTab: number) {
  return {
    name: '(tabs)',
    state: {
      index: focusedTab,
      routes: [{ name: 'index' }, { name: 'discover' }, { name: 'recommend' }],
    },
  };
}

/** The root Stack with Series Detail pushed on top of whatever `below` is. */
function rootWithDetailOver(below: BackNavigatorNode['routes'][number]): BackNavigatorNode {
  return { index: 1, routes: [below, { name: 'series/[id]' }] };
}

describe('routePathBelow', () => {
  it('descends into the tab group rather than stopping at "(tabs)"', () => {
    // Library tab focused (index 0 of the three) with Detail pushed over the group.
    expect(routePathBelow(rootWithDetailOver(tabsRoute(0)))).toBe('(tabs)/index');
  });

  it('names the recommend route when that was the focused tab', () => {
    // index 2 of [index, discover, recommend]. Both "For you" and "Catch up" are this one route.
    expect(routePathBelow(rootWithDetailOver(tabsRoute(2)))).toBe('(tabs)/recommend');
  });

  it('names the discover route when that was the focused tab', () => {
    expect(routePathBelow(rootWithDetailOver(tabsRoute(1)))).toBe('(tabs)/discover');
  });

  it('returns a plain name for a route with no nested navigator under it', () => {
    // reconcile is a leaf of the root Stack — no `state`, so the descent stops after one segment.
    expect(routePathBelow(rootWithDetailOver({ name: 'reconcile' }))).toBe('reconcile');
  });

  it('is null on a cold load, where Detail is the only route in the stack', () => {
    // A shared /series/<id> link or a browser refresh: index 0, nothing underneath.
    expect(routePathBelow({ index: 0, routes: [{ name: 'series/[id]' }] })).toBeNull();
  });

  it('is null for an absent or empty state', () => {
    expect(routePathBelow(undefined)).toBeNull();
    expect(routePathBelow({ index: 0, routes: [] })).toBeNull();
  });

  it('reads the route below the focused one, not the last one in the stack', () => {
    // Three routes with the *middle* one focused — which is what the state looks like mid-pop,
    // before the popped route is removed. The answer is the one below index 1, not below index 2.
    const state: BackNavigatorNode = {
      index: 1,
      routes: [tabsRoute(2), { name: 'series/[id]' }, { name: 'reconcile' }],
    };
    expect(routePathBelow(state)).toBe('(tabs)/recommend');
  });

  it('falls back to the last route when a stale state carries no index', () => {
    // A rehydrating partial state has no `index`. With three routes and no index the focused one
    // is taken as routes[2], so the route below it is routes[1] — the tab group, on Discover.
    const state: BackNavigatorNode = {
      routes: [{ name: 'onboarding/login' }, tabsRoute(1), { name: 'series/[id]' }],
    };
    expect(routePathBelow(state)).toBe('(tabs)/discover');
  });

  it('keeps descending through more than one level of nesting', () => {
    // Nothing in the app nests this deep today; the loop is written to handle it, so it is pinned.
    const state: BackNavigatorNode = {
      index: 1,
      routes: [
        { name: 'a', state: { index: 1, routes: [{ name: 'b' }, { name: 'c', state: { index: 0, routes: [{ name: 'd' }] } }] } },
        { name: 'series/[id]' },
      ],
    };
    expect(routePathBelow(state)).toBe('a/c/d');
  });
});

describe('backDestinationLabel', () => {
  it('names the Library for the Library tab', () => {
    expect(backDestinationLabel('(tabs)/index')).toBe('Back to library');
  });

  it("uses the user's own word for the recommendations screen", () => {
    // Reported 2026-10-19: "It should say back to recommended."
    expect(backDestinationLabel('(tabs)/recommend')).toBe('Back to recommended');
  });

  it('says the Library when there is nothing to go back to', () => {
    // A cold load has no history, so the Library is both the truthful wording and the only
    // working destination — the hook navigates there outright rather than calling back().
    expect(backDestinationLabel(null)).toBe('Back to library');
  });

  it('is vague rather than wrong for a route it does not know', () => {
    // The defect this module exists to fix is a confident wrong destination name. An unmapped
    // route gets a true-but-unspecific "Back" until someone adds a case for it.
    expect(backDestinationLabel('(tabs)/discover')).toBe('Back');
    expect(backDestinationLabel('reconcile')).toBe('Back');
    expect(backDestinationLabel('series/preview')).toBe('Back');
  });
});
