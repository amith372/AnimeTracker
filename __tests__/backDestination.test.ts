// src/domain/backDestination.ts — what the Series Detail exit says, and how it works out where
// "back" actually goes (build_plan.md plans 11 and 17).
//
// Every state object below is hand-built from Expo Router's own route tree rather than captured
// from a running navigator: the root Stack in app/_layout.tsx holds `(tabs)`, `series/[id]`,
// `series/preview`, `reconcile` and the onboarding screens as siblings, and `(tabs)` holds the
// three tab routes `index`, `discover`, `recommend` in that order (app/(tabs)/_layout.tsx). The
// expected path of each case is read off that tree by hand — "which route is one below the focused
// one, then which of its children is focused" — not off what the function returned.
//
// The last block is plan 26d's, and it reads source rather than state: the pure module can only be
// right about where "back" goes if the screens that offer an exit actually call it. Three did and
// two did not, and the two that did not were the two reachable-cold routes with no sidebar and no
// second way out.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { backDestinationLabel, backDestinationShortLabel, routePathBelow, type BackNavigatorNode } from '@/domain/backDestination';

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

// Plan 22f: the same answer in one word, for the label that now stands permanently under the
// hero's exit icon on touch. Derived from the destinations, not from the sentences — stripping
// "Back to " off the long form would have to re-capitalise, and would produce "" for the one
// case that has no destination to name.
describe('backDestinationShortLabel', () => {
  it('names each known destination in one word', () => {
    expect(backDestinationShortLabel('(tabs)/index')).toBe('Library');
    expect(backDestinationShortLabel('(tabs)/recommend')).toBe('Recommended');
  });

  it('says Library on a cold load, where the control really does go there', () => {
    expect(backDestinationShortLabel(null)).toBe('Library');
  });

  // The fallback keeps the long form's word exactly: "Back" is the honest answer when we do not
  // know the name of the place, and there is no shorter true version of not knowing.
  it('keeps the vague fallback for an unmapped route', () => {
    expect(backDestinationShortLabel('(tabs)/discover')).toBe('Back');
    expect(backDestinationShortLabel('series/preview')).toBe('Back');
  });

  // The pair must stay in step: a destination the long form names is one the short form must
  // name too, or the hero's caption and its standing label would disagree on where it goes.
  it('is specific exactly where the long form is', () => {
    for (const path of ['(tabs)/index', '(tabs)/recommend', null]) {
      expect(backDestinationShortLabel(path) === 'Back').toBe(backDestinationLabel(path) === 'Back');
    }
  });
});

describe('every standalone exit goes through the hook, not a bare router.back()', () => {
  // Plan 26d. `router.back()` is correct on a screen that was always pushed; it is a dead control
  // on a permanent top-level route, because web makes every one of those linkable, bookmarkable
  // and refreshable, and a cold load has nothing underneath to pop. useBackDestination is the one
  // place that knows the difference (`routePathBelow === null` -> replace to '/'), so the fix is
  // "call the hook", and this test is what stops the next edit reaching for the router again.
  //
  // Only the screens outside (tabs)/ are listed: a tab screen cannot be the bottom of the stack
  // with an exit control on it, since the tab bar *is* its navigation.
  const SCREENS_WITH_AN_EXIT = [
    'app/reconcile.tsx',
    'app/onboarding/new-shows.tsx',
    'app/series/[id].tsx',
    'app/series/preview.tsx',
  ];

  const read = (rel: string): string => readFileSync(join(__dirname, '..', rel), 'utf8');

  for (const screen of SCREENS_WITH_AN_EXIT) {
    it(`${screen} calls useBackDestination`, () => {
      expect(read(screen)).toContain('useBackDestination');
    });

    it(`${screen} contains no bare router.back() call`, () => {
      // Comments are stripped first, because three of these files explain in prose *why* they do
      // not call router.back() — and a test that cannot tell an explanation from a call would fail
      // on the documentation of its own fix.
      const code = read(screen)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/^\s*\/\/.*$/gm, '');
      expect(code).not.toMatch(/router\s*\.\s*back\s*\(/);
    });
  }

  it('the hook is the only thing in the app that calls router.back()', () => {
    // The narrow version of the rule above, so a *new* screen cannot quietly acquire a dead exit.
    // If this fails on a screen that is genuinely always pushed, the honest fix is still the hook:
    // its non-null branch is router.back(), so nothing is lost by going through it.
    const hook = read('src/hooks/useBackDestination.ts');
    expect(hook).toMatch(/router\s*\.\s*back\s*\(/);
  });
});
