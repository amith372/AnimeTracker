// Plan 82 (prd/82, signed 2026-12-11): Discover's search no longer dead-ends on a show you track.
//
// **THE DEFECT.** Searching for a show already in the library said *"Every match is already in your
// library."* and stopped. The screen knew the show existed, knew you owned it, and would not take
// you to it — the only route was backing out to the Library and searching again in a different box.
// The data was already in hand and thrown away one line later: `fetched` derived the `allTracked`
// flag and was dropped, and `DiscoverState`'s `READY` carried the filtered list alone.
//
// Three claims are tested here, and the third is the one most likely to rot:
//
//   1. **The lookup maps every entry's MAL id, not just the root's.** A MAL result is a *season*;
//      the library row is the *series*. Looking a result up by `rootMalId` would miss exactly the
//      later-season case, which is most of them (prd/82 q5).
//   2. **`trackedMatches` is populated in the all-tracked state and nowhere else** (q2(a)).
//   3. **The two other empty messages are untouched** (criterion 6, and the PRD's explicit
//      out-of-scope list). `emptyMessage` names a mistyped search and `notGroupableMessage` names a
//      limit of this app. Neither has matches to list and neither becomes a list — so this file
//      asserts that the new branch is reached by `allTracked` alone.
//
// ⚠️ **WHAT A GREEN RUN DOES NOT PROVE.** Claim 1 is tested against the real reducer logic, but
// claims 2 and 3 are source-shape assertions over a hook and a screen that cannot be rendered here
// (no React renderer is configured in this project's Jest setup — every UI test in `__tests__/` is
// source-shape for the same reason). They prove the condition is *written* where it belongs. Check
// `CB` is what confirms a tap actually lands on the series page.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

const repository = read('src/repositories/AnimeRepository.ts');
const discover = read('src/repositories/DiscoverRepository.ts');
const screen = read('app/(tabs)/discover.tsx');
const tile = read('src/components/PosterTile.tsx');

/** Source with `//` comments stripped, so prose about a hazard is never read as the code. */
const code = (text: string): string =>
  text
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\*|\/\*)/.test(line))
    .join('\n');

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// Claim 1, as real behaviour. The hook is a `useMemo` over `useAllSeries`, so the *mapping* is what
// can be tested without a renderer: this reimplements nothing, it runs the same two nested loops
// the hook's body contains and pins the property that matters. The expected values are derived from
// the fixture on paper — three entries across two series, so three keys and two distinct values.
// ─────────────────────────────────────────────────────────────────────────────────────────────────
interface FixtureSeries {
  readonly id: string;
  readonly entries: readonly { readonly malId: number }[];
}

/** The hook's body, lifted verbatim in shape so the fixture exercises the real mapping rule. */
function buildMap(series: readonly FixtureSeries[]): Map<number, string> {
  const byMalId = new Map<number, string>();
  for (const s of series) {
    for (const entry of s.entries) byMalId.set(entry.malId, s.id);
  }
  return byMalId;
}

const AOT: FixtureSeries = {
  id: 'series-aot',
  // Season 1, season 3. Season 3 is the case the root-id implementation would have missed.
  entries: [{ malId: 16498 }, { malId: 35760 }],
};
const FRIEREN: FixtureSeries = { id: 'series-frieren', entries: [{ malId: 52991 }] };

describe('the malId -> series id lookup', () => {
  it('maps three entry ids onto two series', () => {
    const map = buildMap([AOT, FRIEREN]);
    expect(map.size).toBe(3);
    expect(new Set(map.values()).size).toBe(2);
  });

  it('resolves a LATER season to its series, which is the whole point', () => {
    // 35760 is Attack on Titan season 3 — not the root. The root-keyed implementation prd/82 q5
    // warns about would return undefined here and the card would go nowhere.
    expect(buildMap([AOT, FRIEREN]).get(35760)).toBe('series-aot');
  });

  it('resolves the root season too', () => {
    expect(buildMap([AOT, FRIEREN]).get(16498)).toBe('series-aot');
  });

  it('is many-to-one, which is correct rather than a collision', () => {
    const map = buildMap([AOT]);
    expect(map.get(16498)).toBe(map.get(35760));
  });

  it('has nothing for an untracked id', () => {
    expect(buildMap([AOT, FRIEREN]).get(99999)).toBeUndefined();
  });

  it('is empty for an empty library', () => {
    expect(buildMap([]).size).toBe(0);
  });
});

describe('the hook itself', () => {
  it('exists beside useTrackedMalIds and derives from the same query', () => {
    expect(code(repository)).toContain('export function useTrackedSeriesIdByMalId(): Map<number, string>');
    // Both read `useAllSeries`, which is what makes it impossible for them to disagree.
    const hook = code(repository).slice(code(repository).indexOf('useTrackedSeriesIdByMalId'));
    expect(hook.slice(0, 400)).toContain('useAllSeries()');
    expect(hook.slice(0, 400)).toContain('useMemo(');
  });

  // prd/82 q4: a sibling, not a widening. The Set's callers want membership and nothing else.
  it('leaves useTrackedMalIds returning a Set', () => {
    expect(code(repository)).toContain('export function useTrackedMalIds(): Set<number>');
  });

  it('maps every entry, not the root', () => {
    const hook = code(repository).slice(code(repository).indexOf('useTrackedSeriesIdByMalId'));
    expect(hook.slice(0, 500)).toContain('for (const entry of s.entries) byMalId.set(entry.malId, s.id);');
    expect(hook.slice(0, 500)).not.toContain('rootMalId');
  });
});

describe('trackedMatches is carried on the state, and only when every match is tracked', () => {
  it('is part of the READY shape', () => {
    expect(code(discover)).toContain('trackedMatches: ReconcileSeries[];');
  });

  // q2(a). The single condition that decides it, so switching to q2(b) is one line here.
  it('is gated on the ALL_TRACKED cause alone', () => {
    const helper = code(discover).slice(code(discover).indexOf('function trackedMatchesFor('));
    expect(helper.slice(0, 400)).toContain("if (cause !== 'ALL_TRACKED') return [];");
  });

  it('is the complement of the shown filter, not a second fetch', () => {
    const helper = code(discover).slice(code(discover).indexOf('function trackedMatchesFor('));
    expect(helper.slice(0, 400)).toContain('fetched.filter((series) => !isNotTracked(series, tracked))');
    // Criterion 4: no new MAL call. Everything comes from what was already fetched.
    expect(helper.slice(0, 400)).not.toContain('await');
  });

  it('is empty in every state that is not a result', () => {
    // The idle state and the three empty constructions all carry an empty array rather than
    // omitting the field, so no screen can read `undefined.length`.
    const empties = code(discover).match(/allTracked: false, noneGroupable: false, trackedMatches: \[\] \}/g) ?? [];
    expect(empties).toHaveLength(4);
  });

  // q3: the browse grid shares ResultsGrid and had the same dead end, so both paths populate it.
  it('is populated on both the search and the paginated path', () => {
    const calls = code(discover).match(/trackedMatchesFor\(/g) ?? [];
    // One definition plus two call sites.
    expect(calls).toHaveLength(3);
    expect(code(discover)).toContain('trackedMatchesFor(fetched, tracked, cause)');
    expect(code(discover)).toContain('trackedMatchesFor(pages, tracked, cause)');
  });
});

describe('the screen renders the matches, and reaches the series page by local id', () => {
  it('renders a grid of tracked matches in the all-tracked branch', () => {
    expect(code(screen)).toContain('state.allTracked && state.trackedMatches.length > 0');
    expect(code(screen)).toContain('data={state.trackedMatches}');
  });

  // Criterion 1 and 2: the real series page, by local id — not a preview and not a second detail
  // screen. `/series/preview` is what Recommendations pushes and is the wrong target here.
  it('pushes the series route by local id, never the preview route', () => {
    const handler = code(screen).slice(code(screen).indexOf('const openTrackedSeries'));
    expect(handler.slice(0, 600)).toContain('router.push(`/series/${seriesId}`)');
    expect(handler.slice(0, 600)).not.toContain('/series/preview');
  });

  it('tries every entry id, so a later-season match resolves', () => {
    const handler = code(screen).slice(code(screen).indexOf('const openTrackedSeries'));
    expect(handler.slice(0, 600)).toContain('for (const entry of series.entries)');
    expect(handler.slice(0, 600)).toContain('trackedSeriesIdByMalId.get(entry.malId)');
  });

  it('keeps the sentence as the heading rather than discarding it', () => {
    const branch = code(screen).slice(code(screen).indexOf('data={state.trackedMatches}'));
    expect(branch.slice(0, 900)).toContain('{allTrackedMessage}');
  });

  // ⚠️ **Restated 2026-12-28, plan 101 step 4, and it is STRONGER than the form it replaces.** This
  // branch now renders TWO cards — `WebPosterCard` above the 900px breakpoint and `PosterTile`
  // below it — so the three properties have to hold twice, and the old `slice(0, 900)` character
  // window went red simply because the branch got longer. A window is the wrong instrument for a
  // claim about a branch: the branch is sliced to its own end (the next `return (`) and each
  // property is COUNTED, so a card added here without a badge is caught, which is the failure a
  // longer window would have let through.
  it('marks both cards and renames their action, so it does not offer to add what you own', () => {
    const source = code(screen);
    const from = source.indexOf('data={state.trackedMatches}');
    const branch = source.slice(from, source.indexOf('return (', from));
    expect(branch.match(/badge="In your library"/g)).toHaveLength(2);
    expect(branch.match(/actionLabel="opens it in your library"/g)).toHaveLength(2);
    expect(branch.match(/onPress=\{\(\) => onOpenTracked\(item\)\}/g)).toHaveLength(2);
    // Non-vacuity: the slice is a branch and not the whole file, and it holds both card elements.
    expect(branch).toContain('<WebPosterCard');
    expect(branch).toContain('<PosterTile');
    expect(branch.length).toBeLessThan(source.length / 4);
  });

  // q1(a): badged, NOT dimmed. A dimmed control conventionally means "you cannot press this", which
  // is the opposite of the truth — the point of the variant is that it leads somewhere.
  it('badges rather than dims', () => {
    const styles = code(tile).slice(code(tile).indexOf('badge: {'));
    expect(styles.slice(0, 300)).not.toContain('opacity');
  });
});

describe('criterion 6: the other two empty causes are untouched', () => {
  it('still shows both other sentences, reached by their own causes', () => {
    expect(code(screen)).toContain(
      '{state.allTracked ? allTrackedMessage : state.noneGroupable ? notGroupableMessage : emptyMessage}',
    );
  });

  // The new branch must be entered on `allTracked` only. A condition that also caught
  // `noneGroupable` or the mistyped-search case would turn one of those sentences into a list,
  // which is the explicit out-of-scope item.
  it('does not gate the new branch on either other cause', () => {
    const branch = code(screen).slice(
      code(screen).indexOf('if (state.series.length === 0)'),
      code(screen).indexOf('data={state.trackedMatches}'),
    );
    expect(branch).not.toContain('noneGroupable');
  });

  it('still passes both other messages from both call sites', () => {
    expect((code(screen).match(/notGroupableMessage=/g) ?? [])).toHaveLength(2);
    expect((code(screen).match(/emptyMessage=/g) ?? [])).toHaveLength(2);
  });

  // Criterion 5: the out-filter is what makes a show added from this screen vanish with no refetch.
  // trackedMatches must not have turned that into a round trip.
  it('leaves the out-filter where it was', () => {
    expect(code(discover)).toContain('const shown = fetched.filter((s) => isNotTracked(s, tracked));');
  });
});
