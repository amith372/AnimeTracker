// `untrackedListEntries` and its three sentences — plan 54 step 3, `prd/40` q5's "the import stops
// being silent".
//
// **Every expectation here is derived from two documents, never from running the module:**
//  - `docs/research/mal-api-v2-fields.md` for MAL's seven `media_type` values (`unknown, tv, ova,
//    movie, special, ona, music`), which is where the labels and the trackable pair come from.
//  - `seriesGrouping.ts`'s allowlist (`tv`, `movie`) and `isGroupableMediaType`'s stated
//    fail-toward-rejection default, which is what decides a row's reason.
//
// **The reason split is the substance, and it is `emptyReason.ts`'s rule applied to import:** a row
// whose type this app does not track is permanently out, and a row whose type IS tracked and still
// produced nothing was missing a detail MAL did not serve — transient, and the only one of the two
// worth telling the user to try again. `discoverEmptyCause.ts`'s last branch is the same judgement
// from the other side, and its test pins it the same way.
//
// **The mutation bar (`prd/40` constraint 7), nine mutations, each applied alone against the whole
// 1,637-test suite. Eight are caught; the ninth is reported rather than hidden:**
//  - inverting the `isGroupableMediaType` test (a trackable type reads NOT_TRACKABLE_TYPE) → 2
//    cases: "blames the media type only where…" and the absent/unrecognised one.
//  - dropping the `!trackedMalIds.has(…)` filter, so everything is reported → 2 cases: the
//    three-rows one and "reports nothing when every row reached a series".
//  - inverting that filter, so only the tracked rows are → all 5 cases of the first block.
//  - dropping the sort → the ordering case alone.
//  - sorting on `malId` alone → the ordering case alone (the fixture's ids run against its titles
//    for exactly this).
//  - returning `mediaType` instead of null for `'unknown'` → "has no words for a type MAL
//    declined to give".
//  - returning null instead of the raw string in `mediaTypeLabel`'s `default` arm → the
//    eighth-media-type case.
//  - collapsing `untrackedExplanation`'s three cases into the type sentence → the retry case. One
//    case, three of its assertions, and Jest stops at the first — which is the retry clause.
//  - **`??` → `||` in `untrackedReasonLine` survives, and no test could catch it.** The only input
//    that distinguishes them is a label of `''`, and `mediaTypeLabel` already maps the empty string
//    to null itself, so both spellings give the same answer for every one of MAL's seven values and
//    for null. The `??` is the correct operator for what it means (a *missing* label, not a falsy
//    one) and stays; `mediaTypeLabel('')` is asserted directly below so that the day that mapping
//    changes, the premise this survivor rests on fails first.
import { readFileSync } from 'fs';
import { join } from 'path';
import {
  mediaTypeLabel,
  trackedTypesPhrase,
  untrackedExplanation,
  untrackedHeading,
  untrackedListEntries,
  untrackedReasonLine,
  type ListedAnime,
  type UntrackedListEntry,
} from '@/domain/untrackedListEntries';

function listed(malId: number, title: string, mediaType: string | null): ListedAnime {
  return { malId, title, mediaType };
}

/** A row of the shape `untrackedListEntries` hands back, for the sentence functions' own tests. */
function untracked(
  title: string,
  mediaType: string | null,
  reason: UntrackedListEntry['reason'],
): UntrackedListEntry {
  return { malId: 1, title, mediaType, reason };
}

describe('untrackedListEntries', () => {
  // The fixture, and every figure below is read off it on paper:
  //  - 101 "Attack on Titan" (tv) — reached a series, so it is tracked.
  //  - 102 "Bleach: TYBW" (tv) — did NOT reach a series, and `tv` is in the allowlist, so the only
  //    way that happens is a detail MAL did not serve → NO_DETAILS.
  //  - 103 "Cyberpunk: Edgerunners" (ona) — **in the allowlist since 2026-12-28 (plan 102), so it
  //    is now the same case as 102: `ona` cannot be the reason, and a row that reached no series
  //    despite a groupable type did so for want of a detail MAL did not serve → NO_DETAILS.**
  //  - 104 "Death Note: Rewrite" (special) — not in the allowlist → NOT_TRACKABLE_TYPE. `special`
  //    is deferred rather than rejected (`prd/102` q1 (a)), which is why this fixture still has a
  //    type-dropped row to assert on at all.
  const list = [
    listed(101, 'Attack on Titan', 'tv'),
    listed(102, 'Bleach: Thousand-Year Blood War', 'tv'),
    listed(103, 'Cyberpunk: Edgerunners', 'ona'),
    listed(104, 'Death Note: Rewrite', 'special'),
  ];
  const tracked = new Set([101]);

  it('names the three rows that reached no series, and says nothing about the one that did', () => {
    expect(untrackedListEntries(list, tracked).map((e) => e.malId)).toEqual([102, 103, 104]);
  });

  it('blames the media type only where the media type is the reason', () => {
    const byId = new Map(untrackedListEntries(list, tracked).map((e) => [e.malId, e.reason]));
    // `special` is outside the allowlist; `tv` and — since plan 102 — `ona` are inside it, so
    // neither 102 nor 103 can have been left out for its type and neither must be told it was.
    // **103 is the assertion plan 102 flipped**, and it is the one that makes the widening visible
    // in this suite rather than only in `groupableMediaType.test.ts`.
    expect(byId.get(103)).toBe('NO_DETAILS');
    expect(byId.get(104)).toBe('NOT_TRACKABLE_TYPE');
    expect(byId.get(102)).toBe('NO_DETAILS');
  });

  it('reports nothing when every row reached a series', () => {
    expect(untrackedListEntries(list, new Set([101, 102, 103, 104]))).toEqual([]);
  });

  it('treats an absent or unrecognised type as untrackable, the way isGroupableMediaType does', () => {
    const odd = [listed(201, 'No type at all', null), listed(202, 'A type from next year', 'tv_special')];
    expect(untrackedListEntries(odd, new Set()).map((e) => e.reason)).toEqual([
      'NOT_TRACKABLE_TYPE',
      'NOT_TRACKABLE_TYPE',
    ]);
  });

  it('orders by title, not by the order MAL listed them or by id', () => {
    // Ids run 301→303 against titles that sort Alpha, Beta, Gamma, so an id sort and an
    // input-order pass both produce a different list from the one asserted here.
    const scrambled = [
      listed(301, 'Gamma', 'ona'),
      listed(302, 'Alpha', 'ona'),
      listed(303, 'Beta', 'ona'),
    ];
    expect(untrackedListEntries(scrambled, new Set()).map((e) => e.title)).toEqual(['Alpha', 'Beta', 'Gamma']);
  });
});

describe('mediaTypeLabel', () => {
  // The seven values, verbatim from docs/research/mal-api-v2-fields.md.
  it('words each of the five MAL types a user can be shown', () => {
    expect(mediaTypeLabel('tv')).toBe('TV series');
    expect(mediaTypeLabel('movie')).toBe('Movie');
    expect(mediaTypeLabel('ona')).toBe('ONA');
    expect(mediaTypeLabel('ova')).toBe('OVA');
    expect(mediaTypeLabel('special')).toBe('Special');
    expect(mediaTypeLabel('music')).toBe('Music video');
  });

  it('has no words for a type MAL declined to give', () => {
    // `unknown` is MAL withholding the answer, and null is it not sending the field at all — the
    // caller's job is to say "MyAnimeList didn't say", so neither may come back as a label.
    expect(mediaTypeLabel('unknown')).toBeNull();
    expect(mediaTypeLabel(null)).toBeNull();
    expect(mediaTypeLabel('')).toBeNull();
  });

  it('shows an eighth type verbatim rather than hiding it', () => {
    // The research file records that MAL's page carries no changelog, so the next value it invents
    // is better shown as MAL spells it than behind a word this app made up.
    expect(mediaTypeLabel('tv_special')).toBe('tv_special');
  });
});

describe('the notice’s words', () => {
  it('counts shows, singular and plural', () => {
    expect(untrackedHeading(1)).toBe('1 show on your MyAnimeList couldn’t be tracked');
    expect(untrackedHeading(3)).toBe('3 shows on your MyAnimeList couldn’t be tracked');
  });

  it('gives a row its type, or says MyAnimeList would not', () => {
    // `ova` for the same reason as below: an ONA with this reason cannot happen any more. That
    // `mediaTypeLabel('ona')` is still 'ONA' is covered by its own test above.
    expect(untrackedReasonLine(untracked('An OVA', 'ova', 'NOT_TRACKABLE_TYPE'))).toBe('OVA');
    expect(untrackedReasonLine(untracked('Typeless', null, 'NOT_TRACKABLE_TYPE'))).toBe(
      'MyAnimeList didn’t say what this is',
    );
    // The reason wins over the type: this row's type IS trackable, so naming it would imply the
    // type is why it was left out.
    expect(untrackedReasonLine(untracked('A season', 'tv', 'NO_DETAILS'))).toBe(
      'MyAnimeList didn’t return its details',
    );
  });

  it('tells the user to retry only when something is worth retrying', () => {
    // **`ova`, not `ona`.** Plan 102 admitted `ona`, so an ONA carrying NOT_TRACKABLE_TYPE is a state
    // the system can no longer produce — these are synthetic inputs to a pure function, so it would
    // still have passed, but a fixture asserting an impossible combination misleads the next reader
    // about what reaches this code. `ova` is deferred and so is a real example again.
    const typeOnly = [untracked('An OVA', 'ova', 'NOT_TRACKABLE_TYPE')];
    const missingOnly = [untracked('A season', 'tv', 'NO_DETAILS')];
    const both = [...typeOnly, ...missingOnly];

    // A type this app does not track will not start being tracked by looking again, so the
    // permanent case must not send the user to the menu.
    expect(untrackedExplanation(typeOnly)).not.toContain('Check for new shows');
    expect(untrackedExplanation(missingOnly)).toContain('Check for new shows');
    expect(untrackedExplanation(both)).toContain('Check for new shows');
    // And the mixed case must still account for the permanent half, or half its rows are promised
    // a retry that will never produce them.
    //
    // **These two asserted the literal 'TV series and movies' until plan 102 admitted a third type
    // and the sentence became "TV series, movies and ONAs".** They are now asserted against
    // `trackedTypesPhrase()`, the same function the sentence is built from, so they follow the
    // allowlist instead of having to be rewritten on each admission. That makes them a WEAKER
    // statement about the wording and a STRONGER one about the property under test, which is that
    // the permanent half is accounted for at all; the phrase's own content is pinned separately
    // below, where one assertion naming real words belongs.
    expect(untrackedExplanation(both)).toContain(trackedTypesPhrase());
    expect(untrackedExplanation(missingOnly)).not.toContain(trackedTypesPhrase());
  });

  it('names the tracked types from the allowlist rather than from a sentence someone typed', () => {
    // **The one assertion here that names real words**, so `trackedTypesPhrase()` above cannot be
    // satisfied by a function that returns an empty string and makes both of those vacuous.
    //
    // Derived on paper, not read off a run: `GROUPABLE_MEDIA_TYPES` holds `tv`, `movie`, `ona` in
    // that insertion order; `TRACKED_TYPE_NOUNS` words them 'TV series', 'movies', 'ONAs'; the join
    // puts a comma between all but the last pair and 'and' before the last.
    expect(trackedTypesPhrase()).toBe('TV series, movies and ONAs');
    // And the sentence is actually built from it, rather than agreeing with it by coincidence.
    expect(untrackedExplanation([untracked('An OVA', 'ova', 'NOT_TRACKABLE_TYPE')])).toBe(
      'This app tracks TV series, movies and ONAs, so the rest are left out.',
    );
  });
});

// The two screens' wiring, which neither `tsc` nor the module's tests above can see: both will
// compile, and both will render, with the notice absent, capped wrongly, or shown before the
// import has been stamped. Same reason `__tests__/importEscape.test.ts` reads this screen's source
// rather than driving it — reaching these branches means driving a whole MAL import, and a mocked
// one would assert that the mock returned what it was told to.
describe('the two screens that show it', () => {
  const stripComments = (body: string) =>
    body
      .split('\n')
      .filter((line) => !/^\s*(\/\/|\/?\*|\{\/\*)/.test(line))
      .join('\n');
  const importScreen = stripComments(
    readFileSync(join(__dirname, '..', 'app', 'onboarding', 'import.tsx'), 'utf8'),
  );
  const newShowsScreen = stripComments(
    readFileSync(join(__dirname, '..', 'app', 'onboarding', 'new-shows.tsx'), 'utf8'),
  );

  it('is on both import paths', () => {
    // The first-run import is where prd/40 measured the cost; the monthly "Check for new shows" is
    // the same gap on the path a returning user meets every month, and the sign-off asked for both.
    expect(importScreen).toContain('<UntrackedListNotice');
    expect(newShowsScreen).toContain('<UntrackedListNotice');
  });

  it('stamps the import before it stops to show the notice', () => {
    // UNTRACKED is terminal, so anything that has to happen before the user leaves has to have
    // happened before they are shown it. app/(tabs)/index.tsx redirects any MAL-linked account
    // with a null stamp straight back to this screen, so a notice shown *instead* of the stamp
    // would be a loop with a list of ONAs in it.
    const stamp = importScreen.indexOf('await markInitialImportComplete();');
    const stop = importScreen.indexOf("setState({ kind: 'UNTRACKED'");
    expect(stamp).toBeGreaterThan(-1);
    expect(stop).toBeGreaterThan(stamp);
  });

  it('commits nothing from the branch it stops on', () => {
    // One action, and it is a navigation. The save has already landed by the time this branch
    // renders, so a second write reachable from here would be a duplicate insert on a press.
    const branch = importScreen.slice(
      importScreen.indexOf("if (state.kind === 'UNTRACKED')"),
      importScreen.indexOf("if (state.kind === 'FETCHING_DETAILS')"),
    );
    expect(branch).not.toBe('');
    expect(branch).toContain("router.replace('/')");
    expect(branch).not.toContain('addImportedSeries');
    expect(branch).not.toContain('markInitialImportComplete');
  });

  it('caps the list only where something sits under it', () => {
    // The checklist screen is the one where the notice is NOT the page: it sits above the list the
    // user came for, so it is capped. On the import screen the notice is the whole page and a cap
    // would hide rows with nothing to scroll past them to.
    expect(newShowsScreen).toContain('maxShown={5}');
    expect(importScreen).not.toContain('maxShown');
  });
});
