// `canonicalDropReasons` and `toggleDropReason` — the two pure functions plan 40 step 3 adds
// (prd/26-many-drop-reasons.md). A domain test, unlike its sibling `dropReason.test.ts`, which
// reads the migration.
//
// **Every figure below is derived from `DROP_REASONS` on paper**, never read off what the
// implementation returned. The order is
// `BORING(0) REPETITIVE(1) STORY(2) CHARACTERS(3) TOO_LONG(4) LOST_INTEREST(5)`, and each expected
// list is that index order applied to the input by hand.
//
// **Why these two functions are worth a test file of their own.** The toggle *is* the request —
// six chips over a single `text` column behaved as a radio group, and "tapping a second chip does
// not clear the first" is criterion 1. And the canonical form is what makes criterion 6 true by
// construction: jsonb containment ignores order and duplicates, so the `check` constraint accepts
// `["STORY","STORY"]` and `["TOO_LONG","BORING"]` without complaint. Nothing but this normalisation
// stops a reordering the user cannot see from costing them a taste-profile regeneration.
import {
  DROP_REASONS,
  canonicalDropReasons,
  dropReasonsColumn,
  toggleDropReason,
  type DropReason,
} from '@/domain/dropReason';

describe('canonicalDropReasons', () => {
  // The empty set is the normal state of every show dropped without a verdict attached, and it has
  // to survive the round trip rather than becoming anything else.
  test('an empty set stays empty', () => {
    expect(canonicalDropReasons([])).toEqual([]);
  });

  // TOO_LONG is index 4 and BORING is index 0, so the pair comes back the other way round. This is
  // the pair from the user's own report ("'Boring' and 'Too long' are not alternatives").
  test('a reversed pair is sorted into DROP_REASONS order', () => {
    expect(canonicalDropReasons(['TOO_LONG', 'BORING'])).toEqual(['BORING', 'TOO_LONG']);
  });

  // Containment accepts a duplicate — "duplicate array elements are effectively considered only
  // once" — so the database will never reject one and this is the only thing that removes it.
  test('duplicates collapse to one', () => {
    expect(canonicalDropReasons(['STORY', 'STORY'])).toEqual(['STORY']);
    expect(canonicalDropReasons(['BORING', 'STORY', 'BORING'])).toEqual(['BORING', 'STORY']);
  });

  // All six, handed over backwards: indices 5,4,3,2,1,0 come back 0..5, which is DROP_REASONS
  // itself. Permitted and self-defeating (q5 declined a cap), but it must not be the case that the
  // one input with every element is the one that breaks.
  test('all six reversed come back as DROP_REASONS', () => {
    expect(canonicalDropReasons([...DROP_REASONS].reverse())).toEqual(DROP_REASONS);
  });

  // Three out of order: LOST_INTEREST(5), CHARACTERS(3), BORING(0) -> 0,3,5.
  test('a three-element set is sorted by index, not by input order', () => {
    expect(canonicalDropReasons(['LOST_INTEREST', 'CHARACTERS', 'BORING'])).toEqual([
      'BORING',
      'CHARACTERS',
      'LOST_INTEREST',
    ]);
  });

  // The property criterion 6 actually needs, asserted directly rather than inferred from the
  // examples above: any two orderings of the same set produce the same canonical list, so they
  // produce the same fingerprint however that fingerprint is built.
  test('two orderings of the same set are indistinguishable afterwards', () => {
    const a: DropReason[] = ['BORING', 'TOO_LONG', 'STORY'];
    const b: DropReason[] = ['STORY', 'BORING', 'TOO_LONG'];
    expect(canonicalDropReasons(a)).toEqual(canonicalDropReasons(b));
    expect(canonicalDropReasons(a)).toEqual(['BORING', 'STORY', 'TOO_LONG']);
  });

  // It must not invent one. A filter over DROP_REASONS cannot produce a code that is not in it,
  // which is the reason the implementation is written that way round rather than sorting the
  // input — but that is a property of the implementation, so it is pinned here.
  test('it never returns a code that was not handed to it', () => {
    expect(canonicalDropReasons(['CHARACTERS'])).toEqual(['CHARACTERS']);
    expect(canonicalDropReasons([])).toHaveLength(0);
  });
});

describe('toggleDropReason', () => {
  // The first tap on a show with no verdict yet.
  test('a tap on an empty set selects that one', () => {
    expect(toggleDropReason([], 'BORING')).toEqual(['BORING']);
  });

  // **Criterion 1, and the whole request.** Under the old single column this returned 'TOO_LONG'
  // and the first answer was gone.
  test('a tap on a second chip does not clear the first', () => {
    expect(toggleDropReason(['BORING'], 'TOO_LONG')).toEqual(['BORING', 'TOO_LONG']);
  });

  // Re-tapping is the undo, and it removes only that one — the other half of criterion 1.
  test('re-tapping a selected chip removes only that one', () => {
    expect(toggleDropReason(['BORING', 'TOO_LONG'], 'BORING')).toEqual(['TOO_LONG']);
    expect(toggleDropReason(['BORING', 'TOO_LONG'], 'TOO_LONG')).toEqual(['BORING']);
  });

  // Re-tapping the last one yields the empty set, which q2 fixed as a real answer rather than a
  // state to be avoided: "I bailed in the first episode with no opinion".
  test('re-tapping the last selected chip yields the empty set', () => {
    expect(toggleDropReason(['STORY'], 'STORY')).toEqual([]);
  });

  // Adding BORING(0) to a set already holding TOO_LONG(4) must not append it — the result is
  // stored, and a non-canonical stored value is a fingerprint that depends on tap order.
  test('an added reason lands in index order, not at the end', () => {
    expect(toggleDropReason(['TOO_LONG'], 'BORING')).toEqual(['BORING', 'TOO_LONG']);
  });

  // A non-canonical input — which should not exist, but a stale optimistic cache or a hand-written
  // caller could produce one — comes back canonical. CHARACTERS(3) is added to STORY(2), BORING(0).
  test('it canonicalises the set it was handed, not just the element it adds', () => {
    expect(toggleDropReason(['STORY', 'BORING'], 'CHARACTERS')).toEqual([
      'BORING',
      'STORY',
      'CHARACTERS',
    ]);
  });

  // Six taps from empty select all six, in whatever order they are tapped. Derived by hand: each
  // tap adds one index, and the filter re-imposes 0..5 every time.
  test('tapping all six in reverse order selects all six, in DROP_REASONS order', () => {
    const all = [...DROP_REASONS]
      .reverse()
      .reduce<DropReason[]>((set, reason) => toggleDropReason(set, reason), []);
    expect(all).toEqual(DROP_REASONS);
  });

  // Two taps on the same chip are a no-op, which is what makes a double-tap harmless on a control
  // whose only undo is itself.
  test('two taps on the same chip return to where they started', () => {
    expect(toggleDropReason(toggleDropReason(['STORY'], 'BORING'), 'BORING')).toEqual(['STORY']);
  });

  // It does not mutate what it is handed. The callers pass `series.dropReasons` straight out of
  // the TanStack Query cache, and mutating that would change the cached row underneath React
  // without an invalidation — a stale screen that redraws correctly only on the next remote change.
  test('it does not mutate its input', () => {
    const current: DropReason[] = ['BORING'];
    toggleDropReason(current, 'TOO_LONG');
    expect(current).toEqual(['BORING']);
  });
});

describe('dropReasonsColumn', () => {
  // **The one place the two layers disagree about how to spell nothing**, and the only reason this
  // function exists rather than a ternary at each writer. The column's `check` forbids `[]`
  // (prd/26 q2's middle conjunct), so an empty set sent as `[]` is a REJECTED write — which on the
  // drop sheet presents as a chip that will not clear, not as an error anyone sees.
  test('an empty set becomes null', () => {
    expect(dropReasonsColumn([])).toBeNull();
  });

  // Anything non-empty goes as an array, so the jsonb column receives jsonb.
  test('a non-empty set stays an array', () => {
    expect(dropReasonsColumn(['BORING'])).toEqual(['BORING']);
  });

  // Canonical on the way out, so neither writer has to have remembered: TOO_LONG(4), BORING(0).
  test('it canonicalises before it decides', () => {
    expect(dropReasonsColumn(['TOO_LONG', 'BORING'])).toEqual(['BORING', 'TOO_LONG']);
    expect(dropReasonsColumn(['STORY', 'STORY'])).toEqual(['STORY']);
  });

  // All six, which the constraint permits and q5 declined to cap. Derived from DROP_REASONS by
  // hand: six inputs, six outputs, index order.
  test('all six are a legal column value', () => {
    expect(dropReasonsColumn([...DROP_REASONS].reverse())).toEqual(DROP_REASONS);
  });

  // The round trip the app actually performs: a set written through this function and read back
  // through `toDomainSeries`' `?? []` must be the set it started as. Asserted as the composition,
  // since that is the property — neither half means anything alone.
  test('the column value read back through `?? []` is the set it started as', () => {
    for (const set of [[], ['BORING'], ['BORING', 'TOO_LONG'], DROP_REASONS] as DropReason[][]) {
      expect(dropReasonsColumn(set) ?? []).toEqual(canonicalDropReasons(set));
    }
  });
});
