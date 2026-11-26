// `previewFor` — the identity check that decides whether `EntryImageDialog` may draw what it holds.
//
// The four cases below are the ones `prd/55`'s Edge cases name, and the expected value of each was
// decided from the case itself rather than from what the function returns. The one that carries the
// whole design is the fourth: **a preview that resolved for this entry with both fields empty is a
// real answer and must be non-null**, because the dialog has to tell "MAL has no synopsis for this
// season" apart from "nothing has been fetched yet". A pair of nullable fields cannot make that
// distinction, which is why the held data is one nullable object keyed by `malId`.
import { previewFor, type HeldEntryPreview } from '@/domain/entryPreview';

const entryA = { malId: 1 };
const entryB = { malId: 2 };

const resolvedForA: HeldEntryPreview = {
  malId: 1,
  imageUrl: 'https://cdn.myanimelist.net/images/anime/1.jpg',
  synopsis: 'A summary of entry A.',
};

describe('previewFor decides whose data may be drawn', () => {
  test('nothing held: null, which the dialog reads as "still loading"', () => {
    // The first open after mount. Before this function existed the dialog had no data and no
    // "loading" flag set yet, so it printed the no-summary sentence about an entry it had not
    // fetched — the second of the two wrong paints, and the one the clear-on-dismiss and
    // useLayoutEffect alternatives would both have left in place.
    expect(previewFor(null, entryA)).toBeNull();
  });

  test('held for this entry: the preview itself, so it paints with no spinner and no refetch', () => {
    // Opening the same entry twice in a row. Today's code is accidentally right here; this makes it
    // deliberately right. There is no state from which the component could choose to re-fetch, and
    // per the sign-off that is the answer to q2 rather than a gap — do not add a refetch path.
    expect(previewFor(resolvedForA, entryA)).toBe(resolvedForA);
  });

  test('held for a different entry: null, which is the defect this plan exists to remove', () => {
    // Entry A's cover and A's summary paragraph under B's title. The wrong state is now
    // unrepresentable: A's data is not data *for* B, so there is nothing to clear in time.
    expect(previewFor(resolvedForA, entryB)).toBeNull();
  });

  test('held for this entry with both fields empty: NON-null, because that is a real answer', () => {
    // MAL omits a synopsis for plenty of individual seasons, and `getEntryPreview` also returns
    // `{ null, null }` for a caught failure. Either way the dialog must reach the fallback sentence
    // and an empty cover box rather than spinning forever — so "resolved, and empty" has to be
    // distinguishable from "nothing held", and it is, by the object existing at all.
    const empty: HeldEntryPreview = { malId: 1, imageUrl: null, synopsis: null };
    expect(previewFor(empty, entryA)).toBe(empty);
    expect(previewFor(empty, entryA)).not.toBeNull();
  });

  test('no entry open: null whatever is held', () => {
    // The dialog is dismissed. Paper keeps it mounted through its exit animation, so this is asked
    // during that window — and with nothing open there is nothing the held data could belong to.
    expect(previewFor(resolvedForA, null)).toBeNull();
    expect(previewFor(null, null)).toBeNull();
  });

  test('dismissed mid-flight, then re-opened: the spinner, not an empty answer', () => {
    // `cancelled` stops the first load from writing, so nothing was ever stored for that entry.
    // The check must read that as "not mine" — which it does, there being no held object at all —
    // and not as "mine, and empty". The two are the same on screen only if this returns the wrong
    // one of them.
    const afterCancelledLoad: HeldEntryPreview | null = null;
    expect(previewFor(afterCancelledLoad, entryA)).toBeNull();
  });

  test('identity is the malId alone, not the object', () => {
    // A fresh object with the same id is the same entry: the captured target and the entry now in
    // props are different objects on every open, since Series Detail hands the dialog a new one
    // each time. Comparing by reference would make the check always fail and always spin.
    expect(previewFor(resolvedForA, { malId: 1 })).toBe(resolvedForA);
    // And a different id is a different entry even where every other field matches, which is what
    // makes this a check on *whose* data it is rather than on whether any data exists.
    const sameContentDifferentEntry: HeldEntryPreview = { ...resolvedForA, malId: 2 };
    expect(previewFor(sameContentDifferentEntry, entryA)).toBeNull();
  });
});
