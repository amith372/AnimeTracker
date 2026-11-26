// `previewFor` — the identity check that decides whether `EntryImageDialog` may draw what it holds.
//
// The four cases below are the ones `prd/55`'s Edge cases name, and the expected value of each was
// decided from the case itself rather than from what the function returns. The one that carries the
// whole design is the fourth: **a preview that resolved for this entry with both fields empty is a
// real answer and must be non-null**, because the dialog has to tell "MAL has no synopsis for this
// season" apart from "nothing has been fetched yet". A pair of nullable fields cannot make that
// distinction, which is why the held data is one nullable object keyed by `malId`.
//
// **The second block is plan 71's third outcome**, added when `previewFor` widened from two
// answers to three: a fetch that threw is no longer the same value as a fetch that resolved with
// nothing in it. Before that widening both repositories caught everything and returned the
// success-shaped value, so a test asserting only "a failure reaches the dialog" would have passed
// on the old code — what is proved here is the *distinction*, which is the only thing that was
// broken.
//
// The third describe block is q4's trap, and it is not optional: no test in this repo imports a
// component, so without it the suite would prove a function nobody calls. It reads the component's
// source **with comments stripped** — every claim it makes is also stated at length in a comment
// beside the code, so an unstripped read would pass on the prose alone.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';
import { previewFor, type HeldEntryPreview } from '@/domain/entryPreview';

const entryA = { malId: 1 };
const entryB = { malId: 2 };

const resolvedForA: HeldEntryPreview = {
  malId: 1,
  outcome: 'loaded',
  imageUrl: 'https://cdn.myanimelist.net/images/anime/1.jpg',
  synopsis: 'A summary of entry A.',
};

// Plan 71's third outcome. `message` is already user-facing — the dialog words it through
// `userFacingMessage`, so an offline device carries that function's own sentence here and
// everything else carries the dialog's fallback.
const failedForA: HeldEntryPreview = {
  malId: 1,
  outcome: 'failed',
  message: "Couldn't load this summary just now.",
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
    const empty: HeldEntryPreview = { malId: 1, outcome: 'loaded', imageUrl: null, synopsis: null };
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

describe('the failed outcome — plan 71, and the case the two could not be told apart in', () => {
  // Every expectation below is derived from `prd/57`'s Edge cases and criteria, not from a run.
  // The thing being proved is a *distinction*: before plan 71 both repositories caught everything
  // and returned the success-shaped value, so "the fetch threw" and "MAL has no summary" were the
  // same object. A test that only checked a failure reaches the dialog would pass on the old code.

  test('held for this entry and failed: the failure itself, so the dialog can word it', () => {
    // Not `null` — `null` is the spinner, and spinning forever is what a failure must never do.
    expect(previewFor(failedForA, entryA)).toBe(failedForA);
  });

  test("a failure is tagged, so it is told apart from a resolved-and-empty answer", () => {
    // The whole plan in two lines (criteria 1 and 2): the empty answer must still reach
    // NO_SUMMARY_MESSAGE and the failure must never reach it. Both are non-null for the same
    // entry, so the discriminant is the only thing that separates them — if a caller branched on
    // `synopsis === null` instead, it would be reading the old, collapsed state.
    const empty: HeldEntryPreview = { malId: 1, outcome: 'loaded', imageUrl: null, synopsis: null };
    expect(previewFor(empty, entryA)?.outcome).toBe('loaded');
    expect(previewFor(failedForA, entryA)?.outcome).toBe('failed');
  });

  test("a failure for a different entry is not this entry's failure", () => {
    // The identity check is one check for both outcomes, which is why the failure is held inside
    // the tagged object rather than in a second state variable beside it. A failure fetching A,
    // drawn under B's title, is the same defect `previewFor` exists to remove — a wrong claim
    // about the entry on screen — and it would be invisible to a `[error, setError]` pair.
    expect(previewFor(failedForA, entryB)).toBeNull();
  });

  test('retrying is modelled as nothing held, not as a failure being overwritten in place', () => {
    // "Try again" clears the held object and bumps an attempt counter, so the frame between the
    // press and the answer is the spinner. That is criterion 5's other half: a stored failure is
    // never left on screen as though it were the current answer, and never re-served on a later
    // open — the dialog's dismiss handler drops it too.
    expect(previewFor(null, entryA)).toBeNull();
  });
});

describe('EntryImageDialog actually uses it', () => {
  // `[^\r\n]*` rather than `.*$`: this repo has mixed line endings and a per-line `//.*$` strips
  // nothing on a CRLF file (__tests__/announcedControls.test.ts found that the hard way).
  const source = readFileSync(join(__dirname, '..', 'src/components/EntryImageDialog.tsx'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/[^\r\n]*/g, '');

  test('it imports previewFor and derives the preview from the held state', () => {
    expect(source).toContain("from '@/domain/entryPreview'");
    expect(source).toContain('previewFor(held, entry)');
  });

  test('one piece of state, not the three that made the wrong paint representable', () => {
    expect(source).toContain('useState<HeldEntryPreview | null>(null)');
    // The three that are gone. Any one of them back is the defect's shape returning: a flag or a
    // field that can describe this entry while holding the last one's data.
    expect(source).not.toContain('setLoading');
    expect(source).not.toContain('setImageUrl');
    expect(source).not.toContain('setSynopsis');
  });

  test('all three render branches read the derived preview, not a loading flag', () => {
    // Three branches since plan 71, and each one asks the derived value rather than a flag beside
    // it. The cover and the paragraph are drawn for `'loaded'` *only* — a failure must not reach
    // either, which is criterion 1 — and the failure line for `'failed'` only, which is what makes
    // the retry reachable at all (guardrail #5's second clause).
    const jsx = source.slice(source.indexOf('<Portal>'));
    expect(jsx).toContain("{preview?.outcome === 'loaded' ?");
    expect(jsx).toContain("{preview?.outcome === 'failed' &&");
    expect(jsx).toContain("{preview?.outcome === 'loaded' &&");
    expect(jsx).toContain('preview.imageUrl');
    expect(jsx).toContain('preview.synopsis ??');
    expect(jsx).toContain('<InlineLoadFailure message={preview.message} onRetry={retry} />');
    expect(jsx).not.toContain('loading');
  });

  test('the stored malId is the REQUESTED one, captured before the fetch', () => {
    // The line the whole fix rests on. Reading the id back from `entry` when the promise resolves
    // would check A's data against whatever is open by then and approve it — the original defect
    // with extra steps — so the resolve callback must not mention `entry` at all.
    expect(source).toContain('const requestedMalId = entry.malId;');
    expect(source).toContain('getEntryPreview(requestedMalId)');
    const resolve = source.slice(source.indexOf('.then('), source.indexOf('return () =>'));
    expect(resolve).toContain('malId: requestedMalId');
    expect(resolve).not.toContain('entry.malId');
  });

  test('the cancelled flag stays, and the effect no longer clears anything', () => {
    // It stays because it still stops a setState into an unmounted tree; it no longer guards
    // correctness, since a late write for the wrong entry now fails the identity check. And the
    // clearing is gone on purpose: clearing was the thing that could not be done early enough.
    expect(source).toContain('let cancelled = false;');
    expect(source).toContain('cancelled = true;');
    // Plan 71 gave the effect a second write, so the guard is asserted on both paths rather than
    // on the one `setHeld(` call there used to be: a late *rejection* for the entry just dismissed
    // must be dropped exactly as a late resolution is.
    expect(source.match(/if \(!cancelled\) \{/g)).toHaveLength(2);
  });

  test('a failure and a success are written as the same tagged shape, both with the requested id', () => {
    // The failure is held inside the tagged object, not in a `[error, setError]` pair beside it —
    // so it goes through `previewFor`'s one identity check and cannot be drawn under a different
    // entry's title. Both writes name `requestedMalId` for the same reason the success always did.
    expect(source).toContain("outcome: 'loaded'");
    expect(source).toContain("outcome: 'failed'");
    const effect = source.slice(source.indexOf('getEntryPreview(requestedMalId)'), source.indexOf('return () =>'));
    expect(effect.match(/malId: requestedMalId/g)).toHaveLength(2);
    expect(effect).not.toContain('entry.malId');
  });

  test('the failure is worded at the screen, through userFacingMessage', () => {
    // `src/domain/` holds no UI strings and the repository throws rather than wording anything, so
    // this component is where a caught error becomes a sentence. `userFacingMessage` is what gives
    // an offline device its own actionable line and everything else the fallback, which is all the
    // app can say when `mal-anime-detail` flattens every MAL failure into a 500 of developer text.
    expect(source).toContain('userFacingMessage(e, "Couldn\'t load this summary just now.")');
  });

  test('retry clears the held failure and bumps the attempt counter — both halves', () => {
    // Clearing alone would leave a spinner with no fetch behind it, the effect being keyed on the
    // entry, which a retry does not change. Bumping alone would leave the stale failure on screen
    // while the second attempt ran. And the dismiss handler drops a held failure on the way out,
    // which is criterion 5: a stored failure is never re-served on a later open as though it were
    // an answer — a success deliberately is, that being plan 69's q2.
    const retry = source.slice(source.indexOf('function retry()'), source.indexOf('function dismiss()'));
    expect(retry).toContain('setHeld(null)');
    expect(retry).toContain('setAttempt((current) => current + 1)');
    expect(source).toContain('}, [entry, attempt]);');
    const dismiss = source.slice(source.indexOf('function dismiss()'));
    expect(dismiss).toContain("if (held?.outcome === 'failed') setHeld(null);");
    expect(source).toContain('onDismiss={dismiss}');
  });

  test('the two Dialog children keep their separate guards', () => {
    // Not this plan's to tidy. Paper's Dialog clones every child to inject a style, so a single
    // fragment child receives it and React rejects it — the console error fired on every open.
    const jsx = source.slice(source.indexOf('<Dialog visible='));
    expect(jsx.match(/\{entry \? \(/g)).toHaveLength(2);
    expect(jsx).not.toContain('<>');
  });
});
