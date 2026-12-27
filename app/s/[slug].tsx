// The page a stranger opens — plan 4 step 3; the decisions are `SPECS.md` §9.
//
// The only screen in the app written for someone who is not a user: no account, no app, quite
// possibly no idea what MyAnimeList is. Everything that follows from that is deliberate:
//
//  - **It lives outside `app/(tabs)/`.** The login-and-consent gate runs on `app/(tabs)/index.tsx`
//    (defined in `src/components/library/useLibraryGate.tsx` since plan 97 step 4; the ROUTE is the
//    load-bearing half here), not in the root layout, so a top-level route is reached with no
//    session and without redirecting
//    anyone. Inside the tabs group this would bounce every viewer to a login screen and hand them
//    a tab bar for an app they do not have.
//  - **Nothing asks the viewer for anything.** No sign-in prompt, no consent banner, no "open in
//    the app", no analytics, no identifier, and no record that anyone looked (success criteria 7
//    and 8). The only request this page makes is the one that fetches the list.
//  - **No navigation into the app**, so there is no path from here to a screen that would ask for
//    a login.
//  - **The statuses are the app's own.** `toSharedLibrary` runs the real `deriveSeriesStatus` and
//    the labels come from the real `statusLabel`/`progressPhrase`, so this page and the owner's
//    Library can never disagree about what "Watched 3/5 seasons" means (success criterion 5).
//  - **It is visibly AnimeTracker and attributes MyAnimeList** — guardrail #4 and §3(a)(xi)/(xiii),
//    which matter more on a page a stranger sees than on one only the owner does.
//  - **It asks not to be indexed.** An unguessable slug keeps a list from being found; the meta
//    tag and `public/robots.txt`'s disallow keep a shared one from being archived and surfaced in
//    search long after it was revoked.
//
// **Layout: a status sidebar and compact rows** (chosen from three mockups, 2026-10-15). A long
// scroll of poster cards was the first build and the wrong shape for a library this size — a
// reader could see neither how much of it was finished nor which part to look at. Every row now
// carries its progress, and the sidebar is both the filter and the summary. Below the wide-web
// breakpoint the sidebar becomes two chip rows above the list, because 232px of filters beside a
// 390px phone leaves nothing for the content.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Platform, ScrollView, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { AppChip } from '@/components/AppChip';
import { CoverImage } from '@/components/CoverImage';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SectionLabel } from '@/components/SectionLabel';
import { AtLogoMark } from '@/components/AtLogoMark';
import { LoadFailure } from '@/components/LoadFailure';
import { MalAttribution } from '@/components/MalAttribution';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { REPOSITORY_URL } from '@/domain/contact';
import { libraryTotals } from '@/domain/series';
import { deriveScopedSeriesStatus, type CountScope, type SeriesStatus } from '@/domain/seriesStatus';
import {
  progressPhrase,
  statusKindLabel,
  statusLabel,
  type ProgressHalves,
} from '@/domain/statusLabel';
import { scopedProgressHalves } from '@/domain/progressMeter';
import { ProgressMeter } from '@/components/ProgressMeter';
import { useIsWideWeb } from '@/hooks/useWebLayout';
import { useSharedLibrary } from '@/repositories/SharedLibraryRepository';
import { useNoIndex } from '@/hooks/useNoIndex';
import { sharedLibraryHeading, type SharedSeries } from '@/repositories/sharedLibraryMapping';
import { userFacingMessage } from '@/repositories/errorMessage';
import { radii, spacing } from '@/theme/colors';
import { statusDotColor } from '@/theme/statusColors';
import { makeStyles } from '@/theme/useTheme';

/** The reading width for the whole page. Wider than the onboarding column because this is a
 * sidebar plus a list of rows, not prose — but narrower than the 1180 it was until 2026-10-22,
 * which left 330-450px of a 1440px window empty between a show's genres and its figures. The row
 * is a title, a genre line and a status column; past ~920 the gap between them stops reading as
 * one row. The slack the narrowing frees is partly spent on the cover below. */
const MAX_WIDTH = 920;
const SIDEBAR_WIDTH = 232;

/**
 * The buckets a viewer filters by, and the words for them.
 *
 * One deliberate difference from the app's own `statusKindLabel` — it used to be two, and the
 * reason the other one closed is worth keeping:
 *
 *  - **"Part-way through" is no longer a difference.** This page reached those words first, on the
 *    grounds that the app's "Watched X/Y" was shorthand its owner had learned and a puzzle to a
 *    stranger. Four design lenses then read the same label on the *home* screen as a template with
 *    its variables unfilled, and `statusKindLabel` adopted this wording in 2026-10-22's plan 28a.
 *    Both surfaces now say the same thing; the per-series row still shows the real figures,
 *    under the meter. As of plan 44 the row's own status line says "Part-way through" too, so
 *    the chip and the rows beneath it no longer use two different words for one bucket — the row
 *    was the last place on this page still printing the shorthand this comment calls a puzzle.
 *  - **`WATCHED_FORGOT` sits inside "Watched"**. It means "seen it, don't remember the details",
 *    which is a distinction that matters to the person tracking and to nobody else — and a bucket
 *    labelled "Watched (forgot details)" would publish something slightly embarrassing for no
 *    reader's benefit. This groups two kinds under one public word; it does not change what the
 *    app derived.
 */
const BUCKETS = [
  { key: 'WATCHED', label: 'Watched', kinds: ['WATCHED', 'WATCHED_FORGOT'] },
  { key: 'PARTIAL', label: 'Part-way through', kinds: ['WATCHED_PARTIAL'] },
  { key: 'WATCHING', label: 'Currently watching', kinds: ['CURRENTLY_WATCHING'] },
  { key: 'PLAN', label: 'Plan to watch', kinds: ['PLAN'] },
  { key: 'DROPPED', label: 'Dropped', kinds: ['DROPPED'] },
] as const satisfies readonly { key: string; label: string; kinds: readonly SeriesStatus['kind'][] }[];

type BucketKey = (typeof BUCKETS)[number]['key'];

/** Which bucket a derived status falls in. */
function bucketOf(status: SeriesStatus): BucketKey {
  const found = BUCKETS.find((bucket) => (bucket.kinds as readonly string[]).includes(status.kind));
  // Every kind is listed above; the fallback exists so a seventh status added later renders as
  // something rather than vanishing from a page that is meant to show the whole library.
  return found?.key ?? 'WATCHED';
}

/**
 * The route itself: nothing but the boundary and the page.
 *
 * The visitor here has no session, no app around the page and nowhere to navigate, so a thrown
 * render is a dead end for them in a way it is not for a signed-in user — hence `recovery="reload"`,
 * whose message names reloading rather than offering a retry that re-runs the same render. The
 * root boundary in `app/_layout.tsx` would also catch this, but it would replace the whole window
 * with the app's own in-app wording and lose the one instruction that works here.
 */
export default function SharedListScreen() {
  return (
    <ErrorBoundary context="shared-list" recovery="reload">
      <SharedListPage />
    </ErrorBoundary>
  );
}

function SharedListPage() {
  const styles = useStyles();
  useNoIndex();
  const isWide = useIsWideWeb();
  // The route param. `useLocalSearchParams` types it as string | string[]; a one-segment route
  // only ever yields a string, and the guard is here so a malformed URL falls through to the
  // function's own "isn't being shared" answer rather than throwing on the way.
  const params = useLocalSearchParams<{ slug?: string | string[] }>();
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const { library, notShared, isLoading, error, refetch } = useSharedLibrary(slug);

  const [bucket, setBucket] = useState<BucketKey | 'ALL'>('ALL');
  // Null is "both halves", the way the genre chips work — pressing a selected one clears it. A
  // second "Everything" row would be a second reset for the same page and leave two of them
  // disagreeing about what they reset.
  const [scope, setScope] = useState<Exclude<CountScope, 'ALL'> | null>(null);
  const [genre, setGenre] = useState<string | null>(null);
  const all = useMemo(() => library?.series ?? [], [library]);

  // Counts for the sidebar, and the whole-library totals in the subheading. One pass over the
  // list rather than a filter per bucket, since a large library runs this on every render the
  // filter changes.
  const summary = useMemo(() => {
    const counts: Record<string, number> = {};
    // How many shows have a seasons half and how many have a films half. A show with both is in
    // both, which is the honest answer — Demon Slayer genuinely is five seasons and two films.
    const kinds: Record<string, number> = { SEASONS: 0, MOVIES: 0 };
    for (const series of all) {
      const key = bucketOf(series.status);
      counts[key] = (counts[key] ?? 0) + 1;
      if (series.progress.seasons.total > 0) kinds.SEASONS += 1;
      if (series.progress.movies.total > 0) kinds.MOVIES += 1;
    }
    // The whole library's two backlogs, accumulated **within** each half and never across them.
    // This line read "7 of 18 seasons and films watched" until 2026-10-21 — one fraction over both
    // halves, which is the collapse DESIGN.md's two-headed-halves rule bans and the meter below it was fixed for on
    // 2026-10-18. A stranger reading a summed figure cannot tell five finished seasons with three
    // outstanding films from a show abandoned half way, and this page is the one surface a
    // stranger sees. Worded by `progressPhrase`, the same function every other rollup in the app
    // uses, so the page and the rows beneath it can never drift apart in wording or in which half
    // they drop.
    //
    // plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
    // Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
    // landed all five of its steps.
    //
    // `libraryTotals` since plan 14 step 4, where it was an accumulator written out here: the
    // owner's own Library header now states the same figure, and the two surfaces summing it
    // separately is the one way they could come to disagree about one library (criterion 3). The
    // halves it hands back are `entryProgress`'s, which is what `series.progress` already is, so
    // the figure is unchanged by the move — including for a Dropped or Watched-forgot show, whose
    // marks this rollup has always counted as they stand (plan 14 §5 case 4).
    const totals = libraryTotals(all);
    return { counts, kinds, totals };
  }, [all]);

  // Status, then kind, then genre. The order is what the counts are read against: status and kind
  // both count the whole library (so their numbers are stable as you press things), while the
  // genres on offer are rebuilt from whatever the first two left.
  const byBucket = useMemo(
    () => (bucket === 'ALL' ? all : all.filter((series) => bucketOf(series.status) === bucket)),
    [all, bucket],
  );
  const byKind = useMemo(
    () =>
      scope === 'SEASONS'
        ? byBucket.filter((series) => series.progress.seasons.total > 0)
        : scope === 'MOVIES'
          ? byBucket.filter((series) => series.progress.movies.total > 0)
          : byBucket,
    [byBucket, scope],
  );

  // Built from what the filters above already left, so a genre chip can never match nothing. The
  // selection is then applied only if it survived that rebuild, which avoids an effect to prune it
  // — switching status with a genre picked simply shows the status, rather than an empty list the
  // viewer has to work out how to escape.
  const genreOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const series of byKind) for (const g of series.genres) seen.add(g);
    return [...seen].sort();
  }, [byKind]);
  const activeGenre = genre && genreOptions.includes(genre) ? genre : null;
  const rows = useMemo(
    () => (activeGenre ? byKind.filter((series) => series.genres.includes(activeGenre)) : byKind),
    [byKind, activeGenre],
  );

  if (isLoading) {
    return (
      <View style={styles.flex}>
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      </View>
    );
  }

  // A real failure — the network, or the server. Retryable, and deliberately worded as a problem
  // on our side rather than as "this list doesn't exist", which is the next branch's answer and a
  // very different claim.
  if (error) {
    return (
      <View style={styles.flex}>
        <View style={styles.center}>
          <LoadFailure message={userFacingMessage(error, 'Couldn’t load this list.')} onRetry={refetch} />
        </View>
      </View>
    );
  }

  // Revoked, mistyped, or never real — one answer for all three. Not an error screen: there is
  // nothing wrong, and nothing for the person reading it to do.
  if (notShared || !library) {
    return (
      <View style={styles.flex}>
        <View style={styles.center}>
          <AtLogoMark size={48} />
          <Text variant="titleMedium" style={styles.emptyTitle}>
            This list isn’t being shared
          </Text>
          <Text variant="bodyMedium" style={styles.emptyBody}>
            The link may have been turned off, or it may never have been a link at all.
          </Text>
        </View>
      </View>
    );
  }

  const header = (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <AtLogoMark size={26} />
        {/* The app's own name, not MyAnimeList's. §3(a)(xi) bars making this look like a Company
            Offering, and a page a stranger lands on cold is exactly where that could go wrong. */}
        <Text variant="labelLarge" style={styles.brandText}>
          AnimeTracker
        </Text>
      </View>
      <Text variant="headlineSmall" style={styles.heading}>
        {sharedLibraryHeading(library.displayName)}
      </Text>
      <Text variant="bodyMedium" style={styles.subheading}>
        {all.length === 1 ? '1 show' : `${all.length} shows`}
        {/* "12/18 seasons, 2/4 movies" — two counts, or one when the library has only one kind,
            or nothing at all when it has neither. progressPhrase drops an empty half itself. */}
        {progressPhrase(summary.totals) ? ` · ${progressPhrase(summary.totals)} watched` : ''}
      </Text>
    </View>
  );

  const filters = (
    <StatusFilters
      counts={summary.counts}
      total={all.length}
      active={bucket}
      onSelect={(next) => setBucket(next)}
      kindCounts={summary.kinds}
      activeKind={scope}
      onSelectKind={(next) => setScope(next === scope ? null : next)}
      genres={genreOptions}
      activeGenre={activeGenre}
      onSelectGenre={(next) => setGenre(next === activeGenre ? null : next)}
      wide={isWide}
    />
  );

  const list = (
    <FlatList
      data={rows}
      // By the key `toSharedLibrary` stamped on each row, not by index into `rows`.
      //
      // The response really does carry no ids — `SharedSeriesPayload` is a hand-built whitelist and
      // leaves them out on purpose (`SPECS.md` §9) — and this comment used to conclude from that
      // that an index was fine, on the ground that the list is "rendered once per load with no
      // reordering, insertion or removal". **That was false, seventy lines from the three filters
      // that make it false:** `rows` is `all` narrowed by bucket, kind and genre, so every chip tap
      // removes rows (and clearing one inserts them), and an index key then slides every row below
      // the first change onto a different show while keeping its cell. The text re-rendered
      // correctly; the cover did not, because `expo-image` holds the previous source until the new
      // one loads — so a stranger tapping a genre saw posters paired with the wrong titles.
      //
      // `key` is the row's position in the *unfiltered* response, which filtering cannot move. See
      // `toSharedLibrary` for why that position is stable at all (the function's `.order('title')`)
      // and for what would break if it stopped being.
      //
      // **If a row on this page ever gains local state of its own** — an expander, an inline
      // control, anything React would have to carry across a re-render — note that there is still
      // no id here to key on. This stamped position is enough for a list that only ever shrinks and
      // grows in place; it is not an identity that survives the server reordering its answer.
      keyExtractor={(s) => s.key}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => <SeriesRow series={item} wide={isWide} scope={scope} />}
      ListHeaderComponent={isWide ? null : <View style={styles.narrowFilters}>{filters}</View>}
      ListEmptyComponent={
        <View style={styles.emptyRows}>
          <Text variant="bodyLarge" style={styles.emptyBody}>
            {/* Two different nothings. An empty library is the owner's, and saying "no shows match"
                there would blame a filter the viewer never touched. */}
            {all.length === 0 ? 'Nothing on this list yet.' : 'Nothing here with that filter.'}
          </Text>
        </View>
      }
      ListFooterComponent={
        <View style={styles.footer}>
          {/* Guardrail #4 / §3(a)(xiii): attribution, on the page a stranger sees as much as in
              the app. */}
          <MalAttribution />
          {/* MAL §4(c) on the one route that is genuinely public — plan 32 / prd/16. This page is
              served to anyone holding the URL, with no session and no account, so by decision 1 it
              carries the repository and **no address of the owner's**, ever: the two surfaces that
              name an address (Account, the privacy notice) both sit behind a session.
              `__tests__/contact.test.ts` asserts REPORT_EMAIL appears nowhere under `app/s/`,
              because the way this decision gets undone is a later edit adding a contact line here
              where nothing would notice.
              The weakness, recorded rather than glossed: filing anything on GitHub needs a GitHub
              account, so a stranger's route is thinner than an account holder's. Reading the
              repository needs none. The option that needed neither — a report form posting to an
              Edge Function — was offered at step 1 and declined, which is what keeps "It asks the
              viewer for nothing: no login, no tracking, no record of who looked" true.
              Worded for someone who does not own this list and may not know what the app is. */}
          <Text variant="labelSmall" selectable style={styles.reportLine}>
            Something wrong with this page? Report it at {REPOSITORY_URL}
          </Text>
        </View>
      }
    />
  );

  return (
    <View style={styles.flex}>
      <View style={styles.page}>
        {header}
        {isWide ? (
          <View style={styles.wideBody}>
            {/* Its own scroll view, so a long genre list can scroll without taking the rows with
                it — the sidebar staying put while the list moves is the whole point of this
                layout. */}
            <ScrollView style={styles.sidebar} contentContainerStyle={styles.sidebarContent}>
              {filters}
            </ScrollView>
            <View style={styles.listColumn}>{list}</View>
          </View>
        ) : (
          list
        )}
      </View>
    </View>
  );
}

/**
 * The status list and the genre chips — a sidebar on wide web, two chip rows above the list on a
 * phone. One component rather than two so the counts, the labels and the selected state cannot
 * drift between the shapes; only the direction and the chrome differ.
 */
function StatusFilters({
  counts,
  total,
  active,
  onSelect,
  kindCounts,
  activeKind,
  onSelectKind,
  genres,
  activeGenre,
  onSelectGenre,
  wide,
}: {
  counts: Record<string, number>;
  total: number;
  active: BucketKey | 'ALL';
  onSelect: (key: BucketKey | 'ALL') => void;
  kindCounts: Record<string, number>;
  activeKind: Exclude<CountScope, 'ALL'> | null;
  onSelectKind: (scope: Exclude<CountScope, 'ALL'>) => void;
  genres: string[];
  activeGenre: string | null;
  onSelectGenre: (genre: string) => void;
  wide: boolean;
}) {
  const styles = useStyles();

  // A bucket nobody's library uses is left out entirely: offering a filter that matches nothing is
  // worse than offering fewer, and on a small library most of these are empty.
  const shown = BUCKETS.filter((b) => (counts[b.key] ?? 0) > 0);
  const options: { key: BucketKey | 'ALL'; label: string; count: number; dot: string | null }[] = [
    { key: 'ALL', label: 'Everything', count: total, dot: null },
    ...shown.map((b) => ({
      key: b.key as BucketKey,
      label: b.label,
      count: counts[b.key] ?? 0,
      // The app's own status colour, so a reader who has seen the Library recognizes it and a
      // reader who hasn't still gets a consistent key down the page.
      dot: statusDotColor(b.kinds[0]),
    })),
  ];

  // AppChip in both registers — a pill in the narrow one, a full-width row in the sidebar. These
  // two rows are half of build_plan.md 30a: they sat at ~32dp, from a paddingVertical of 8 around a
  // 16px line, directly above a `genreChip` that had been lifted to 44 with a comment reasoning
  // about exactly this audience. The fix had been written once, one style key away, and this row
  // was not in the copy. Routing both through AppChip is what stops that happening a fourth time.
  //
  // No checkmark: the status options that have a dot would keep the dot and the one that does not
  // ("Everything") would sprout a tick instead, so the row would encode its selection two ways.
  // The Control Blue fill and white text already say it, and say it the same way for every option.
  const statusList = options.map((option) => {
    const selected = option.key === active;
    return (
      <AppChip
        key={option.key}
        label={option.label}
        selected={selected}
        onPress={() => onSelect(option.key)}
        variant={wide ? 'row' : 'pill'}
        tone="primaryDark"
        showCheck={false}
        // Without the count folded in, a screen reader announces "Watching 12" as one flat string
        // with no hint that the 12 is a tally rather than part of the name — the same wording the
        // Library's own wide filter column settled on.
        accessibilityLabel={option.label + ', ' + option.count + ' series'}
        style={wide ? styles.sideRowShape : undefined}
        labelStyle={selected ? styles.filterTextActive : styles.filterText}
        leading={option.dot ? <View style={[styles.dot, { backgroundColor: option.dot }]} /> : undefined}
        trailing={
          <Text variant="bodySmall" style={selected ? styles.filterCountActive : styles.filterCount}>
            {option.count}
          </Text>
        }
      />
    );
  });

  // Not a filter over *rows* but a lens over each one — the Library's own COUNT scope
  // (deriveScopedSeriesStatus), which is why picking Series hides the film half of every row's
  // progress rather than merely hiding the shows that are films. Demon Slayer under Series reads
  // "Watched 5/5 seasons"; under Movies, "Watched 1/2 movies". A show with both halves appears
  // under both, which is the honest answer rather than a duplicate.
  //
  // This is the reason it is not a plain `type` filter: that one would have put the 176 films
  // sitting inside TV series out of reach of every filter on the page, visible only under
  // Everything.
  //
  // Hidden outright unless the library actually holds both kinds. Most libraries are all series,
  // and a "Movies (0)" row is a filter that can only disappoint.
  const KINDS: { key: Exclude<CountScope, 'ALL'>; label: string }[] = [
    { key: 'SEASONS', label: 'Series' },
    { key: 'MOVIES', label: 'Movies' },
  ];
  const kindsShown = KINDS.filter((k) => (kindCounts[k.key] ?? 0) > 0);
  const kindList = kindsShown.map((k) => {
    const selected = k.key === activeKind;
    return (
      <AppChip
        key={k.key}
        label={k.label}
        selected={selected}
        onPress={() => onSelectKind(k.key)}
        variant={wide ? 'row' : 'pill'}
        tone="primaryDark"
        showCheck={false}
        accessibilityLabel={k.label + ', ' + (kindCounts[k.key] ?? 0) + ' series'}
        style={wide ? styles.sideRowShape : undefined}
        labelStyle={selected ? styles.filterTextActive : styles.filterText}
        trailing={
          <Text variant="bodySmall" style={selected ? styles.filterCountActive : styles.filterCount}>
            {kindCounts[k.key] ?? 0}
          </Text>
        }
      />
    );
  });

  const genreList = genres.map((g) => {
    const selected = g === activeGenre;
    return (
      <AppChip
        key={g}
        label={g}
        selected={selected}
        onPress={() => onSelectGenre(g)}
        tone="primaryDark"
        // Same reasoning as the status row above: this row has never drawn a tick, and adding one
        // here alone would make the three filter rows on one page read three different ways.
        showCheck={false}
        labelStyle={selected ? styles.filterTextActive : styles.filterText}
      />
    );
  });

  if (wide) {
    return (
      <>
        <SectionLabel style={styles.sideHeading}>Status</SectionLabel>
        <View style={styles.sideGroup}>{statusList}</View>
        {kindsShown.length > 1 && (
          <>
            <SectionLabel style={styles.sideHeading}>Kind</SectionLabel>
            <View style={styles.sideGroup}>{kindList}</View>
          </>
        )}
        {genres.length > 1 && (
          <>
            <SectionLabel style={styles.sideHeading}>Genre</SectionLabel>
            <View style={styles.chipWrap}>{genreList}</View>
          </>
        )}
      </>
    );
  }

  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipRow}
        contentContainerStyle={styles.chipRowContent}
      >
        {statusList}
      </ScrollView>
      {kindsShown.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipRow}
          contentContainerStyle={styles.chipRowContent}
        >
          {kindList}
        </ScrollView>
      )}
      {genres.length > 1 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipRow}
          contentContainerStyle={styles.chipRowContent}
        >
          {genreList}
        </ScrollView>
      )}
    </>
  );
}

/**
 * One show. Thumbnail, title, genres, then the status and how far through it is.
 *
 * The progress bar is the reason this layout was chosen over a poster grid: it is the one thing a
 * reader of someone else's list actually wants and a cover cannot say. On a phone the status block
 * sits under the title instead of beside it, because 216px of it next to a 44px thumbnail leaves a
 * title about four characters wide.
 *
 * Under a lens (`scope`) the status is **re-derived**, not filtered: `deriveScopedSeriesStatus` is
 * the app's own function running over one half of the entries, so "Watched 5/5 seasons" under
 * Series and "Watched 1/2 movies" under Movies are both answers the Library would give to the same
 * question. Hiding half the phrase while leaving the status pill saying something about both
 * halves would be this page inventing a third reading of the data.
 */
function SeriesRow({
  series,
  wide,
  scope,
}: {
  series: SharedSeries;
  wide: boolean;
  scope: Exclude<CountScope, 'ALL'> | null;
}) {
  const styles = useStyles();
  const status = scope
    ? deriveScopedSeriesStatus(
        series.manualStatus,
        series.entries.map((entry) => ({
          kind: entry.kind,
          orderIndex: entry.orderIndex,
          watchState: entry.watchState,
        })),
        scope,
      )
    : series.status;
  // The halves the meter and the figures count, narrowed the same way the status just was — the
  // Library's own lens function, so a viewer and the owner cannot read one show differently.
  const halves: ProgressHalves = scopedProgressHalves(series.progress, scope ?? 'ALL');
  // The *kind* for a part-way show, the full label for every other status — keyed on the status,
  // like the `counts` line below, so a stray resolved entry cannot defeat it.
  //
  // Only `WATCHED_PARTIAL`'s label carries figures, and those figures count a **different thing**
  // from the ones under the meter: `statusLabel` reads `leadingResolvedRun` — the consecutive run
  // from season 1 — while `progressPhrase` reads the plain published tally. Seasons 1 and 3 watched
  // of 3 is a run of 1 and a tally of 2, so this row used to read "Watched 1/3 seasons" above
  // "2/3 seasons", 15-23px apart, to a stranger with no way to know which number means what. Both
  // are correct; printing them that close is worse than printing either twice.
  //
  // This is the same decision `app/series/[id].tsx`'s wide hero pill took on the same facts (plan
  // 28 step 9, prd/10 q2) — there the figures stayed and the label gave way, and the warrant was
  // the distance between the two lines. The phone Detail pill keeps its figures because its rollup
  // sits ~300px lower, beside the list it labels; nothing on this row is 300px from anything.
  // So the next session's instinct to "restore the real label" here is the bug, not the fix.
  //
  // The other five statuses keep `statusLabel` verbatim, which for them *is* `statusKindLabel` —
  // written as a branch rather than calling `statusKindLabel` unconditionally so that a future
  // status whose label carries figures of its own still reaches this file's attention.
  const label =
    status.kind === 'WATCHED_PARTIAL' ? statusKindLabel(status.kind) : statusLabel(status);
  const colour = statusDotColor(status.kind);
  // The counts phrase, suppressed for `WATCHED_FORGOT` only. That status asserts the per-entry
  // marks are *unknown*, so "0/2 seasons" prints an unknown as a zero and sits under a pill saying
  // the show was watched — the one place in the system where the status label and the figures
  // beneath it say opposite things about the same show, and visible here to a stranger
  // (DESIGN.md § "Progress — two forms, and which is which"). Keyed on the **status**, not on the
  // numbers, so a stray resolved entry cannot defeat it. `DROPPED` is untouched: "0/4 seasons"
  // there says you dropped it at once, which is information rather than a contradiction.
  const counts = status.kind === 'WATCHED_FORGOT' ? '' : progressPhrase(halves);

  const statusBlock = (
    <View style={wide ? styles.statusColumn : styles.statusStacked}>
      <View style={styles.statusLine}>
        <View style={[styles.dot, { backgroundColor: colour }]} />
        <Text variant="bodyMedium" style={styles.statusText} numberOfLines={1}>
          {/* The app's own vocabulary — "Part-way through", "Dropped", "Plan to watch" and the
              rest. The figures live one line down, under the meter, and only there. */}
          {label}
        </Text>
        {wide && <View style={styles.spacer} />}
      </View>
      {counts.length > 0 && (
        <>
          {/* One track per half, never one for both summed. This page drew the sum until
              2026-10-18 — 5/5 seasons and 0/3 films as a single 62%-full bar, which is the exact
              collapse the dual count exists to prevent, and it was drawn here and nowhere else
              because the owner's own Library had no bar at all. */}
          <ProgressMeter halves={halves} color={colour} />
          <Text variant="bodyMedium" style={styles.countsText} numberOfLines={1}>
            {counts}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <View style={styles.row}>
      <CoverImage url={series.coverUrl} width={64} height={90} />
      <View style={styles.rowText}>
        <SeriesTitleText variant="titleMedium" numberOfLines={2} style={styles.rowTitle}>
          {series.title}
        </SeriesTitleText>
        {series.genres.length > 0 && (
          <Text variant="bodySmall" numberOfLines={1} style={styles.rowGenres}>
            {series.genres.join(' · ')}
          </Text>
        )}
        {!wide && statusBlock}
      </View>
      {wide && statusBlock}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  flex: { flex: 1, backgroundColor: colors.background },
  page: { flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg, gap: spacing.sm },
  header: { gap: spacing.xs, paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.md },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  brandText: { color: colors.textMuted, letterSpacing: 1 },
  heading: { color: colors.textPrimary },
  subheading: { color: colors.textMuted },
  wideBody: { flex: 1, flexDirection: 'row', gap: spacing.xl, paddingHorizontal: spacing.lg },
  sidebar: { width: SIDEBAR_WIDTH, flexGrow: 0, flexShrink: 0 },
  sidebarContent: { gap: spacing.xs, paddingBottom: spacing.xl },
  listColumn: { flex: 1 },
  listContent: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  narrowFilters: { gap: spacing.xs, marginBottom: spacing.sm },

  sideHeading: { marginTop: spacing.md, marginBottom: spacing.xs },
  sideGroup: { gap: 2 },
  // Shape and surface only, handed to AppChip's `row` variant; the height is AppChip's and is
  // applied after this. A sidebar row is not a box — it sits flush in a column and takes a fill
  // only when selected — so the chip's default hairline and resting surface are cancelled here
  // rather than the column being redrawn as a stack of pills.
  sideRowShape: { borderWidth: 0, backgroundColor: 'transparent', gap: spacing.sm },
  chipRow: { flexGrow: 0, flexShrink: 0 },
  chipRowContent: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  // `chip`, `genreChip` and `chipActive` are gone: all three filter rows on this page are AppChips
  // now, whose pill shape, hairline, resting surface, selected `primaryDark` fill and 48dp floor
  // are the component's own. Only the two text colours below are still this page's — the sizes are
  // AppChip's 14px, which these styles have never overridden. This comment used to claim the labels
  // "read at bodySmall rather than the chip's default", which was false the whole time: `filterText`
  // sets `color` and nothing else (prd/27 finding 7). The sidebar was never part of the complaint
  // plan 41 answers, and a comment saying otherwise is the kind a later session acts on.
  filterText: { color: colors.textPrimary },
  filterTextActive: { color: '#FFFFFF' },
  filterCount: { color: colors.textFaint },
  filterCountActive: { color: '#FFFFFF', opacity: 0.7 },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  rowText: { flex: 1, minWidth: 0, gap: 3 },
  // The row's type scale is **the Library list row's**, not a scale of this page's own: the title
  // is `titleMedium` and the status and figures lines are `bodyMedium`, exactly what
  // `app/(tabs)/index.tsx` sets beside its 56x80 cover. Until plan 41 this page was a step smaller
  // on every one of those — `titleSmall` over `bodySmall` — while carrying *two more lines* than
  // that row does and a *bigger* 64x90 cover, which is why it read as the small print of a screen
  // whose own owner's version was legible. The user raised it from a browser screenshot they had
  // had to zoom in to read (prd/27).
  //
  // Only the genre line stays `bodySmall` (q2): it is the one secondary line here, and a row whose
  // every line reads at 14px has no hierarchy left to read. No width moves and the 64x90 thumb does
  // not grow (q4) — gate line 9 blessed both, *after* the complaint, so plan 41 is a type change
  // and nothing else. `src/theme/fonts.ts` themes `fontFamily` per variant and never `fontSize`,
  // so the `variant` prop is the whole mechanism and no size literal belongs in this sheet.
  rowTitle: { color: colors.textPrimary },
  rowGenres: { color: colors.textMuted },
  statusColumn: { width: 216, gap: 5 },
  statusStacked: { marginTop: spacing.xs, gap: 5 },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusText: { color: colors.textPrimary, flexShrink: 1 },
  countsText: { color: colors.textMuted },
  dot: { width: 8, height: 8, borderRadius: 4 },
  spacer: { flex: 1 },

  emptyTitle: { color: colors.textPrimary, textAlign: 'center' },
  emptyBody: { color: colors.textMuted, textAlign: 'center' },
  emptyRows: { padding: spacing.xl, alignItems: 'center' },
  footer: { marginTop: spacing.lg },
  // Matches MalAttribution's own muted, centred line immediately above it, so the two read as one
  // footer rather than as a caption and an afterthought. `paddingBottom` rather than margin: this
  // is the last thing in the scroll, and a margin on the final child collapses on web.
  reportLine: { textAlign: 'center', color: colors.textMuted, paddingBottom: spacing.lg },
}));
