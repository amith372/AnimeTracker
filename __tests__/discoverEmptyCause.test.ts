// Discover's third empty cause (plan 36 step 5, prd/20-the-types-nobody-groups.md).
//
// The defect: `groupIntoSeries` builds rows only from the types its allowlist admits, so a search
// for one outside it returned hits, grouped none of them, and rendered "No results for X — check the
// spelling, or try the English title." **The worked example here was an ONA until plan 102 admitted
// `ona` on 2026-12-28; an OVA or a special is the example now.** That blames the user's typing for a limit of the app, against
// `src/domain/emptyReason.ts`'s own opening rule that naming the wrong cause is worse than naming
// none — this repo's rule, broken on its own screen.
//
// **Every expected value below is derived from the PRD's criterion 4 and its edge cases, on paper.**
// The table is what the four counts *mean*, not what the function returned when it was first run:
// a test written by reading the implementation records whatever that implementation did and passes
// the day someone breaks it.
import { discoverEmptyCause, type DiscoverEmptyCause } from '@/domain/discoverEmptyCause';

/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');
const read = (rel: string): string => readFileSync(join(repoRoot, rel), 'utf8');

describe('discoverEmptyCause', () => {
  // [shown, grouped, hits, groupableHits, cause, why this is the answer]
  const cases: [number, number, number, number, DiscoverEmptyCause, string][] = [
    // Rows on screen: no empty state belongs there at all, whatever the counts behind it say.
    [3, 3, 25, 25, 'NOT_EMPTY', 'three rows render'],
    [2, 5, 25, 25, 'NOT_EMPTY', 'three of five are tracked and two still render'],
    [1, 1, 25, 1, 'NOT_EMPTY', 'one groupable hit out of 25, and it renders'],

    // The plan 22e cause, unchanged: results grouped into rows and every row is already owned.
    [0, 4, 25, 25, 'ALL_TRACKED', 'four rows grouped, all four already tracked'],
    [0, 1, 1, 1, 'ALL_TRACKED', 'the single hit grouped and is already tracked'],

    // The PRD's two-causes-at-once edge case: twenty hits could never be rows AND the five that
    // could are already owned. The tracked cause wins, which is `emptyReason`'s rule -- name what
    // the user can act on, and they can act on their own library.
    //
    // **It does not test the branch order, and the first draft of this test claimed it did.** With
    // five groupable hits, `NONE_GROUPABLE`'s own condition (`groupableHitCount === 0`) is already
    // false, so the two causes cannot collide here however the branches are ordered. The collision
    // is resolved by how `noneGroupable` is *defined*, not by which `if` comes first -- a flipped
    // precedence leaves this row passing, which is how the error was found.
    [0, 2, 25, 5, 'ALL_TRACKED', 'some hits ungroupable, every row that grouped is tracked'],

    // The row that *does* pin the branch order, and it is defensive rather than observed: rows
    // grouped while no hit was groupable. Unreachable through the real pipeline -- grouping seeds
    // from `tv` ids and attaches movies to them, so with neither among the hits there is nothing to
    // seed and `groupedCount` cannot exceed 0 (the PRD's finding 4: an ONA seed pulls in no chain).
    // Pinned anyway, because the function is pure and total and a caller computing these counts
    // differently tomorrow must still get the actionable cause.
    [0, 2, 25, 0, 'ALL_TRACKED', 'defensive: order matters only here, and tracked still wins'],

    // The new cause: MAL returned things and not one of them can become a row.
    [0, 0, 25, 0, 'NONE_GROUPABLE', 'a full page of hits, none groupable'],
    [0, 0, 1, 0, 'NONE_GROUPABLE', 'searching the exact title of a single ONA'],

    // MAL genuinely returned nothing — the mistyped search the old message was written for.
    [0, 0, 0, 0, 'NONE_FOUND', 'no hits at all'],

    // Criterion 4 in the other direction: groupable hits that produced no rows anyway must NOT
    // blame media types. Blaming them here would be a second wrong cause introduced by the fix.
    [0, 0, 25, 25, 'NONE_FOUND', 'every hit was groupable and still no rows — not a type problem'],
    [0, 0, 25, 7, 'NONE_FOUND', 'seven groupable hits produced no rows — not a type problem'],
  ];

  test.each(cases)(
    'shown=%i grouped=%i hits=%i groupable=%i → %s (%s)',
    (shownCount, groupedCount, hitCount, groupableHitCount, expected) => {
      expect(discoverEmptyCause({ shownCount, groupedCount, hitCount, groupableHitCount })).toBe(expected);
    },
  );

  // The first draft asserted here that ALL_TRACKED and NONE_GROUPABLE are never both true, which
  // is a tautology: the function returns one enum value, so no two string comparisons against it
  // can both hold. It passed everything, including a deliberately broken implementation. What is
  // worth pinning instead is the two implications the screen's messages depend on being true --
  // each says a cause is never *claimed* without the condition that justifies it.
  describe('the two implications a wrong message would violate', () => {
    const grid: { shownCount: number; groupedCount: number; hitCount: number; groupableHitCount: number }[] = [];
    for (const shownCount of [0, 1, 3]) {
      for (const groupedCount of [0, 1, 3]) {
        for (const hitCount of [0, 1, 25]) {
          for (const groupableHitCount of [0, 1, 7, 25]) {
            // Only combinations that could describe one real page: you cannot show more rows than
            // grouped, nor have more groupable hits than hits.
            if (shownCount <= groupedCount && groupableHitCount <= hitCount) {
              grid.push({ shownCount, groupedCount, hitCount, groupableHitCount });
            }
          }
        }
      }
    }

    it('never says NONE_GROUPABLE unless nothing at all was groupable', () => {
      // The message tells the user this app cannot track any of these types. Saying that while a
      // groupable hit existed would name the wrong cause for whatever really emptied the list --
      // criterion 4, and the defect this whole plan is about, reintroduced backwards.
      for (const counts of grid) {
        if (discoverEmptyCause(counts) === 'NONE_GROUPABLE') {
          expect(counts.groupableHitCount).toBe(0);
          expect(counts.hitCount).toBeGreaterThan(0);
        }
      }
    });

    it('never says ALL_TRACKED unless rows grouped and none survived the filter', () => {
      // The plan 22e message: "already in your library". With no grouped rows there is nothing in
      // the library to point at, which is the bug that message was written to fix.
      for (const counts of grid) {
        if (discoverEmptyCause(counts) === 'ALL_TRACKED') {
          expect(counts.groupedCount).toBeGreaterThan(0);
          expect(counts.shownCount).toBe(0);
        }
      }
    });
  });
});

describe('the screen and the repository actually carry the third cause', () => {
  // Same shape as __tests__/emptyStateCause.test.ts, and for its reason: the property at stake is
  // "no screen hard-codes one cause for an emptiness it cannot tell apart", which is a claim about
  // the files rather than about one render. A unit test of the pure function cannot see a screen
  // that never asks it.
  const repository = read('src/repositories/DiscoverRepository.ts');
  const screen = read('app/(tabs)/discover.tsx');

  test('the repository derives both flags from the pure function, not inline', () => {
    expect(repository).toContain('discoverEmptyCause');
    expect(repository).toContain("allTracked: cause === 'ALL_TRACKED'");
    expect(repository).toContain("noneGroupable: cause === 'NONE_GROUPABLE'");
    // The old inline condition must be gone from both hooks, or one of them keeps its own opinion.
    expect(repository).not.toContain('shown.length === 0 }');
  });

  test('the groupable count is taken off the list response, not off grouping', () => {
    // The whole point of counting at the list stage: `media_type` is already in BROWSE_FIELDS, so
    // this costs no new field and no extra request (guardrail #3, criterion 3). Counting after
    // grouping would be free of charge and useless — a non-groupable hit is by then
    // indistinguishable from one MAL never returned, which is why the cause was unnameable.
    expect(repository).toContain('isGroupableMediaType(n.media_type)');
    expect(repository).toContain('groupableHitCount');
  });

  test('all three messages are distinct props and all three are rendered', () => {
    expect(screen).toContain('notGroupableMessage');
    // The ternary must consult the new flag; a render that only knows two causes cannot name three.
    expect(screen).toContain('state.noneGroupable ? notGroupableMessage : emptyMessage');
    // Both call sites pass it -- search and the "View All" grid. Three occurrences: the prop
    // declaration, plus one per call site.
    expect(screen.match(/notGroupableMessage/g)?.length).toBeGreaterThanOrEqual(3);
  });

  test('the new message names what is trackable and offers nothing to press', () => {
    // emptyReason.ts's rule: a list empty on its own merits says so and offers nothing, because
    // there is nothing to undo. And it must not name a media type the counts never established --
    // all they say is that nothing was a type the allowlist admits, which is a weaker claim than
    // "this is an OVA" and the only one the list response supports.
    //
    // Asserted against the two message *values*, not the whole file: the first draft of this test
    // searched the file for 'ONA' and caught the prop's own doc comment, which is allowed to say
    // why the message exists. What must not name a type is the sentence the user reads.
    // Two patterns, not one: the search message is a template literal that *contains* double
    // quotes (it quotes the user's query back), so a single character class over both delimiters
    // truncates it at the first inner quote. That is how the second draft of this test failed.
    const templated = [...screen.matchAll(/notGroupableMessage=\{`([\s\S]*?)`\}/g)].map((m) => m[1]);
    const literal = [...screen.matchAll(/notGroupableMessage="([^"]*)"/g)].map((m) => m[1]);
    const values = [...templated, ...literal];
    expect(values).toHaveLength(2);
    for (const value of values) {
      expect(value).toContain('is a TV series or a movie');
      expect(value).toContain('this app can track for now');
      expect(value).not.toMatch(/OVA|ONA|special|music/);
    }
  });
});
