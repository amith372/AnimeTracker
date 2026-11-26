// A failed summary fetch is never rendered as a fact about the show — plan 71, prd/57.
//
// **The defect this holds, in one sentence.** `getEntryPreview` and `getSynopsis` each wrapped
// their whole body in `try` and returned, for every failure, the exact value a *successful* fetch
// of a season MAL has no synopsis for returns — `{ imageUrl: null, synopsis: null }` and `null`.
// Four places read that value: three printed "No summary available.", the app's wording for a
// genuine MAL absence, and one silently omitted a section the show actually has. So a 429, the
// proxy's 20 s timeout, a revoked `MAL_CLIENT_ID` and an unreachable network all presented as a
// confident claim about the show, and none of the four offered a retry — which is the second
// clause of the guardrail one of the two swallows quoted in its own defence (CLAUDE.md #5:
// "Handle errors… without crashing; **surface a retry**").
//
// **Why this is a source scan.** No test in this repo imports a component and there is no
// `@testing-library/react-native`, so there is nothing to render. What is wrong is also not what a
// render would show: it is that two different outcomes arrive as one value, and seeing that
// requires failing a network call on a path a renderer cannot reach. A scan sees all four sites at
// once, which is `__tests__/writeFailuresReported.test.ts`'s own argument for its own shape.
//
// **Comments are stripped before every assertion, and that is not optional here.** Each of these
// sites now carries a comment naming the sentence it used to print, so an unstripped read of
// `[id].tsx` would find "No summary available" in prose and fail a negative assertion that is
// actually satisfied — and, worse, an unstripped read could pass a *positive* assertion on a
// comment while the code said nothing. The helper is copied verbatim from
// `__tests__/announcedControls.test.ts`, deliberately rather than invented: `__tests__/` already
// holds two variants of this function and a third shape would be drift.
//
// **`[^\r\n]*` rather than `.*$`, and no splitting on '\n'.** Without the `m` flag `$` has to match
// the true end of the string, so a per-line `/\/\/.*$/` silently strips nothing from a CRLF file —
// which is how `announcedControls.test.ts` came to work on two of the three files it was written
// for. This repo's line endings are mixed in the working tree (git's autocrlf decides what lands
// on disk), so no file here may be assumed either way. Note for the next reader: `prd/57` finding
// 10 recorded `app/series/[id].tsx` as CRLF, and it was LF when plan 71 was built — the helper is
// correct for both, which is the point of using it.
/// <reference types="node" />
import { readFileSync } from 'fs';
import { join } from 'path';

const repoRoot = join(__dirname, '..');

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\r\n]*/g, '');
}

const read = (rel: string): string => stripComments(readFileSync(join(repoRoot, rel), 'utf8'));

const ENTRY_IMAGE_REPO = 'src/repositories/EntryImageRepository.ts';
const SYNOPSIS_REPO = 'src/repositories/SynopsisRepository.ts';
const DIALOG = 'src/components/EntryImageDialog.tsx';
const PREVIEW = 'app/series/preview.tsx';
const DETAIL = 'app/series/[id].tsx';
const INLINE = 'src/components/InlineLoadFailure.tsx';

/** The sentence a *resolved* fetch with no synopsis produces, and the only wording any of the four
 * sites may use for it. One string for one fact: it was written two ways before plan 71 (q4). */
const ABSENCE = 'No summary available.';

/** The wording that was deleted in unifying the two. Pinned as a negative so a site cannot drift
 * back to its own sentence — which is how there came to be two of them. */
const OLD_ABSENCE = 'No summary available for this one.';

/** The fallback a failed fetch is worded with, at all three fetch sites. `userFacingMessage`
 * substitutes its own actionable line for an offline device; this is what every other failure
 * reads, because `mal-anime-detail` flattens them all into a 500 whose body is developer text and
 * 500 is the one status `isUserFacingEdgeStatus` excludes by design (prd/57 finding 3, q2(a)). */
const FAILURE = "Couldn't load this summary just now.";

describe('neither repository turns a failure into an answer', () => {
  // The whole defect was a `catch` in each file, so its absence is the assertion — not "it
  // re-throws somewhere", which a `catch` that re-threw conditionally would also satisfy.
  test.each([ENTRY_IMAGE_REPO, SYNOPSIS_REPO])('%s holds no catch at all', (file) => {
    const source = read(file);
    expect(source).not.toContain('catch');
    expect(source).not.toContain('try {');
  });

  test('getEntryPreview returns the fetched fields and nothing else', () => {
    // Specifically: no literal pair of nulls to hand back. That value was the defect — it was
    // indistinguishable from a real answer, because it *was* a real answer's shape.
    const source = read(ENTRY_IMAGE_REPO);
    expect(source).toContain('const detail = await getAnimeDetailCached(malId);');
    expect(source).not.toContain('imageUrl: null');
  });

  test('getSynopsis still returns null for the one case null means', () => {
    // Criterion 2, and the half that is easy to lose: "MAL has no synopsis for this show" is a
    // real, common answer and must keep reaching the absence sentence. Only the failures left.
    const source = read(SYNOPSIS_REPO);
    expect(source).toContain('return raw ? tidy(raw) : null;');
  });
});

describe('the absence sentence is one string, defined once', () => {
  test('SynopsisRepository exports it, with the text the three sites used to spell two ways', () => {
    expect(read(SYNOPSIS_REPO)).toContain(`export const NO_SUMMARY_MESSAGE = '${ABSENCE}';`);
  });

  test('no site writes the sentence as a literal of its own', () => {
    // Derived from q4, not from a count of what is there: the constant exists so that the number
    // of places this fact is spelled out is exactly one. A site holding its own copy is the state
    // the plan removed, whether or not the two copies happen to agree today.
    for (const file of [DIALOG, PREVIEW, DETAIL]) {
      expect([file, read(file).includes(ABSENCE)]).toEqual([file, false]);
    }
  });

  test('the longer wording is gone from the whole tree', () => {
    for (const file of [DIALOG, PREVIEW, DETAIL, SYNOPSIS_REPO, ENTRY_IMAGE_REPO]) {
      expect([file, read(file).includes(OLD_ABSENCE)]).toEqual([file, false]);
    }
  });

  test('the two sentence sites read the constant', () => {
    // `[id].tsx` is deliberately absent from this list: its summary block renders *nothing* for a
    // genuine absence ("a missing summary is not worth an empty box", its own comment), which q1
    // left standing. What q1(a) changed there is only the failure case.
    for (const file of [DIALOG, PREVIEW]) {
      const source = read(file);
      expect([file, source.includes('NO_SUMMARY_MESSAGE')]).toEqual([file, true]);
      expect([file, source.includes("from '@/repositories/SynopsisRepository'")]).toEqual([file, true]);
    }
    expect(read(DETAIL)).not.toContain('NO_SUMMARY_MESSAGE');
  });
});

describe('a failure cannot reach the absence sentence', () => {
  // The three sentence sites, each proved by the same argument in its own shape: the branch that
  // prints the absence sentence is entered only once a fetch has resolved, and the failure branch
  // is asked about first. Ordering is the assertion because both branches are reachable — the
  // defect was never an unreachable branch, it was two outcomes arriving as one value.

  test('the dialog prints it only inside the resolved branch', () => {
    const jsx = read(DIALOG).slice(read(DIALOG).indexOf('<Portal>'));
    const failureAt = jsx.indexOf("{preview?.outcome === 'failed' &&");
    const sentenceAt = jsx.indexOf('NO_SUMMARY_MESSAGE');
    expect(failureAt).toBeGreaterThan(-1);
    expect(sentenceAt).toBeGreaterThan(failureAt);
    // And the sentence's own branch is the loaded one, not a bare truthiness check on the object —
    // which is what it was, and what made a failure indistinguishable from an empty answer.
    const sentenceBranch = jsx.lastIndexOf("{preview?.outcome === 'loaded' &&", sentenceAt);
    expect(sentenceBranch).toBeGreaterThan(failureAt);
  });

  test("the preview screen's dialog body asks about the failure first", () => {
    const source = read(PREVIEW);
    const body = source.slice(source.indexOf('const synopsisDialogBody ='), source.indexOf('async function pickStatus'));
    const failureAt = body.indexOf('synopsisError ?');
    const loadingAt = body.indexOf('!synopsisLoaded ?');
    const sentenceAt = body.indexOf('NO_SUMMARY_MESSAGE');
    expect(failureAt).toBeGreaterThan(-1);
    expect(loadingAt).toBeGreaterThan(failureAt);
    expect(sentenceAt).toBeGreaterThan(loadingAt);
  });

  test('both preview registers render that one body rather than their own copy', () => {
    // The two registers were two hand-written copies of the same three-way choice, which is how a
    // fact comes to be worded twice (it already had been). Two usages, one definition.
    const source = read(PREVIEW);
    expect(source.match(/\{synopsisDialogBody\}/g)).toHaveLength(2);
    expect(source.match(/const synopsisDialogBody =/g)).toHaveLength(1);
  });
});

describe('every one of the four contexts offers a retry', () => {
  // Guardrail #5's second clause, and the count is derived from prd/57's four contexts rather than
  // from a grep: the dialog, the preview screen's summary dialog, the preview screen's hero blurb,
  // and the Detail screen's synopsis block. Two of those four are in one file, which is why this
  // asserts per-file numbers and not a total.
  const USAGES: ReadonlyArray<readonly [string, number]> = [
    [DIALOG, 1],
    [PREVIEW, 2],
    [DETAIL, 1],
  ];

  test.each(USAGES)('%s renders the shared failure line %i time(s)', (file, count) => {
    expect(read(file).match(/<InlineLoadFailure /g) ?? []).toHaveLength(count);
  });

  test('the shared component is the retry, and it says the same word LoadFailure does', () => {
    const source = read(INLINE);
    expect(source).toContain('Try again');
    expect(source).toContain('onPress={onRetry}');
  });

  test('each fetch site has a real handler and a trigger the effect depends on', () => {
    // A retry needs something to change. The two screens fetch in an effect keyed on a MAL id and
    // the dialog in one keyed on the entry, none of which a retry alters — so each carries its own
    // attempt counter, and each counter is in its effect's dependency list. A counter that is
    // bumped but not depended on is a button that does nothing, which is the failure mode here.
    const dialog = read(DIALOG);
    expect(dialog).toContain('const [attempt, setAttempt] = useState(0);');
    expect(dialog).toContain('}, [entry, attempt]);');

    const preview = read(PREVIEW);
    expect(preview).toContain('const [synopsisAttempt, setSynopsisAttempt] = useState(0);');
    expect(preview).toContain('}, [series.rootMalId, synopsisAttempt]);');

    const detail = read(DETAIL);
    expect(detail).toContain('const [synopsisAttempt, setSynopsisAttempt] = useState(0);');
    expect(detail).toContain('}, [rootMalId, synopsisAttempt]);');
  });

  test('a retry drops the failure before it re-fetches, at all three fetch sites', () => {
    // Criterion 5's other half. Leaving the failure up while the second attempt runs presents a
    // stale answer as the current one; in the dialog it would also be re-served on the next open,
    // the stored failure satisfying the identity check. So each retry clears first.
    expect(read(DIALOG)).toContain('setHeld(null);');
    for (const file of [PREVIEW, DETAIL]) {
      expect([file, read(file).includes('setSynopsisError(null);')]).toEqual([file, true]);
    }
  });
});

describe('one failure reads one way, and the wording is the app\'s own', () => {
  test.each([DIALOG, PREVIEW, DETAIL])('%s words it through userFacingMessage with the one fallback', (file) => {
    const source = read(file);
    expect([file, source.includes(`userFacingMessage(e, "${FAILURE}")`)]).toEqual([file, true]);
  });

  test('no site words a MAL failure itself', () => {
    // prd/57's Scope: naming a 429 apart from a 404 needs the Edge Function to word its own
    // sentence at a deliberate non-500 status, and therefore a deploy. The client can name exactly
    // one failure class — offline — and `userFacingMessage` already does that, so no site here may
    // invent a second vocabulary for the rest.
    for (const file of [DIALOG, PREVIEW, DETAIL]) {
      const source = read(file);
      expect([file, source.includes('429')]).toEqual([file, false]);
      expect([file, source.includes('MAL_CLIENT_ID')]).toEqual([file, false]);
    }
  });
});

describe('the failure line replaces a pressable region, never sits inside one', () => {
  // The one hard constraint in the plan, and it is a web DOM rule rather than a layout taste:
  // `button` IS in react-native-web's role -> element map, so the two screen sites' `Pressable
  // accessibilityRole="button"` is a real <button> on web — and `InlineLoadFailure` holds a Paper
  // `Button`, which is another. <button> inside <button> is the one nesting React forbids.

  test('the Detail screen chooses between the paragraph and the failure line', () => {
    const detail = read(DETAIL);
    const block = detail.slice(detail.indexOf('const synopsisBlock = synopsis && ('), detail.indexOf('const synopsisSection ='));
    // The Pressable is the paragraph only; nothing from the failure state is inside it.
    expect(block).toContain('accessibilityRole="button"');
    expect(block).not.toContain('InlineLoadFailure');
    // And the slot takes one or the other.
    const section = detail.slice(detail.indexOf('const synopsisSection ='));
    expect(section.slice(0, section.indexOf(';'))).toContain('synopsisError ?');
    expect(detail.match(/\{synopsisSection &&/g)).toHaveLength(2);
    expect(detail).not.toContain('{synopsisBlock &&');
  });

  test("the preview screen's blurb returns the failure line before it builds its Pressable", () => {
    const preview = read(PREVIEW);
    const blurb = preview.slice(preview.indexOf('function SummaryBlurb()'), preview.indexOf('const synopsisDialogBody ='));
    const failureAt = blurb.indexOf('if (synopsisError) return <InlineLoadFailure');
    const pressableAt = blurb.indexOf('<Pressable');
    expect(failureAt).toBeGreaterThan(-1);
    expect(pressableAt).toBeGreaterThan(failureAt);
    // An early return, so the Pressable is not built at all in the failure case — the one shape
    // that cannot accidentally become a nested button later.
    expect(blurb.slice(failureAt, pressableAt)).toContain('return null;');
  });

  test('the hero blurb is the only site that tints the failure line', () => {
    // It draws on the gradient banner and the wide hero, where `textMuted` and `primary` are both
    // close to invisible against surrounding `#fff` text. Same override shape `CoverImage` uses
    // for the same two surfaces. One site, by design: a second would mean the default is wrong.
    //
    // Asserted on the element rather than on the file: `color={` appears in these files for other
    // reasons (an icon's tint, a theme token on a Text), so a file-wide negative would be a claim
    // about something else — and would pass or fail for reasons that have nothing to do with this.
    const elements = (rel: string): string[] => read(rel).match(/<InlineLoadFailure [^>]*\/>/g) ?? [];
    expect(elements(PREVIEW).filter((el) => el.includes('color={colors.heroMutedText}'))).toHaveLength(1);
    expect(elements(PREVIEW)).toHaveLength(2);
    for (const file of [DIALOG, DETAIL]) {
      expect([file, elements(file).length]).toEqual([file, 1]);
      expect([file, elements(file)[0].includes('color=')]).toEqual([file, false]);
    }
  });
});
