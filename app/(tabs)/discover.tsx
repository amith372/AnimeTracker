// Discover screen — search MAL and browse sectioned rows (AniList-inspired layout, see SPECS.md
// §4) to add anime not yet tracked. Three states share one screen rather than three routes:
// sectioned home view, a single expanded "View All" grid, or search results — switching between
// them is just local state, so the poster tile and Add dialog only need to exist once.
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { BackHandler, FlatList, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { AppSearchbar } from '@/components/AppSearchbar';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { AddSeriesDialog } from '@/components/AddSeriesDialog';
import { MalAttribution } from '@/components/MalAttribution';
import { PosterTile } from '@/components/PosterTile';
import { WebPosterCard, WEB_CARD_GAP, WEB_CARD_WIDTH } from '@/components/WebPosterCard';
import { useTrackedSeriesIdByMalId } from '@/repositories/AnimeRepository';
import {
  addDiscoveredSeries,
  useDiscoverResults,
  usePaginatedDiscover,
  type DiscoverQuery,
  type DiscoverState,
} from '@/repositories/DiscoverRepository';
import { userFacingMessage } from '@/repositories/errorMessage';
import { gridColumnsForCards, gridWidthForCards } from '@/domain/cardGrid';
import { seriesShapeLabel } from '@/domain/seriesShape';
import { currentSeason, nextSeason } from '@/domain/seasonTiming';
import { depth, minTouchTarget, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { fontFamilies } from '@/theme/fonts';
import { useIsWideWeb } from '@/hooks/useWebLayout';
import type { AddChoice } from '@/domain/statusLabel';
import type { DropReason } from '@/domain/dropReason';
import type { ReconcileSeries } from '@/domain/reconcileSeries';

const PREVIEW_COUNT = 10;
// How many list results a preview row fetches detail for. Slightly more than it displays, because
// grouping collapses sequel chains into one row and already-tracked shows get filtered out, so a
// flat 10 would often render noticeably fewer than 10 tiles. Still far below the 25 the list
// endpoint returns — see limitNodes in DiscoverRepository for why that matters.
const PREVIEW_FETCH_COUNT = 14;

type Section = { key: string; label: string; query: DiscoverQuery };

export default function DiscoverScreen() {
  const styles = useStyles();
  // For the hero's gradient stops, which are a palette entry rather than a module const now — see
  // the token rule at the head of src/theme/colors.ts.
  const colors = useThemeColors();
  const router = useRouter();
  const isWideWeb = useIsWideWeb();
  const [searchText, setSearchText] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [expanded, setExpanded] = useState<Section | null>(null);
  const [pendingAdd, setPendingAdd] = useState<ReconcileSeries | null>(null);

  // Plan 82 (prd/82): taking a tracked match to the series page it belongs to. The series page is
  // keyed by LOCAL series id and a search result carries a `malId`, so this lookup is the one
  // genuinely new piece of machinery the feature needed.
  const trackedSeriesIdByMalId = useTrackedSeriesIdByMalId();
  /**
   * Opens the series a tracked match belongs to, or returns false if it cannot be found.
   *
   * **Every entry's MAL id is tried, not just the root's** (prd/82 q5). A MAL result is a *season*
   * and the library row is the *series*, so "Attack on Titan Season 3" has to resolve through that
   * season's own id — looking it up by `rootMalId` alone would miss exactly the later-season case,
   * which is most of them.
   *
   * **Returning false rather than navigating nowhere** is what lets the grid fall back to the plain
   * sentence. The honest case for it is a race: the series was deleted between the fetch and the
   * tap. The map comes from the live library query, so the card has usually gone already.
   */
  const openTrackedSeries = (series: ReconcileSeries): boolean => {
    for (const entry of series.entries) {
      const seriesId = trackedSeriesIdByMalId.get(entry.malId);
      if (seriesId) {
        router.push(`/series/${seriesId}`);
        return true;
      }
    }
    return false;
  };
  // What a failed Add says. Every write in this app is a network round trip to Postgres (see
  // CLAUDE.md's "What this is"), so a rejection here is an ordinary outcome rather than an
  // exceptional one — and until prd/13-three-fixes-wave-2.md step 1 this was the one write in the
  // app that reported nothing at all: no catch in handleAdd and no error surface anywhere in the
  // file, so an offline tap left the dialog open, the show unadded and the screen unchanged.
  const [addError, setAddError] = useState<string | null>(null);

  const sections = useMemo<Section[]>(() => {
    const thisSeason = currentSeason();
    const upcoming = nextSeason(thisSeason);
    // Named in the app's own voice rather than after the MAL endpoint each one calls ("All Time
    // Popular" was literally ranking_type=all). The rows are half of what this screen is for, and
    // an endpoint name tells the user nothing about why they'd read that row.
    return [
      { key: 'season-current', label: 'Airing this season', query: { kind: 'SEASON', year: thisSeason.year, season: thisSeason.season } },
      { key: 'season-next', label: 'Coming next season', query: { kind: 'SEASON', year: upcoming.year, season: upcoming.season } },
      { key: 'ranking-all', label: 'All-time greats', query: { kind: 'RANKING', rankingType: 'all' } },
    ];
  }, []);

  const [searchState, retrySearch] = useDiscoverResults(submittedQuery ? { kind: 'SEARCH', query: submittedQuery } : null);
  // Always called (never conditionally) so the Rules of Hooks hold — `expanded` only changes
  // which query is active, not whether this hook itself runs. The expanded grid is the one place
  // that pages through the whole category, so it gets the paginated hook.
  const expandedResults = usePaginatedDiscover(expanded?.query ?? null);

  /**
   * Writes the prospective series the Add dialog has finished asking about, and says so if it
   * cannot.
   *
   * **`pendingAdd` is kept on failure**, which is the whole shape of the fix (PRD 13 §6 q2 A): the
   * dialog stays open still holding the status and the ticks the user just chose, so the **Add**
   * button already on screen *is* the retry and a twelve-season picker is not re-done to repeat one
   * offline tap. It is cleared only on success, which is also what closes the dialog.
   *
   * The message comes from `userFacingMessage`, not `e.message` — so "new row violates row-level
   * security policy for table series" never reaches a user. See src/repositories/errorMessage.ts
   * for why reading `message` directly was worth stopping everywhere.
   */
  async function handleAdd(choice: AddChoice, watchedMalIds: number[], dropReasons: DropReason[]) {
    if (!pendingAdd) return;
    // Cleared as the attempt starts, not when the dialog closes: a sentence left over from the
    // failed tap would otherwise sit above a retry that is succeeding.
    setAddError(null);
    try {
      await addDiscoveredSeries(pendingAdd, choice, watchedMalIds, dropReasons);
      setPendingAdd(null);
    } catch (e) {
      setAddError(userFacingMessage(e, 'Could not add this show. Please try again.'));
    }
  }

  const showingSearch = submittedQuery.length > 0;

  // Search results and the expanded "View All" grid are local state, not routes (see this file's
  // header comment) — so Android's system Back had nothing to pop and exited the whole tab from
  // what looks and behaves like a sub-screen. This makes Back mean what the on-screen back
  // affordance means, one layer at a time, and only while there's a layer to leave: returning
  // false lets the event fall through to the navigator as usual.
  useEffect(() => {
    if (!showingSearch && !expanded) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showingSearch) {
        setSubmittedQuery('');
        setSearchText('');
        return true;
      }
      setExpanded(null);
      return true;
    });
    return () => subscription.remove();
  }, [showingSearch, expanded]);

  return (
    <View style={[styles.container, isWideWeb && styles.webContainer]}>
      {/* Tabs.Screen (see app/(tabs)/_layout.tsx) has headerShown:false, so there's no native
          header to set a title on — the hero below is what names the screen.

          EXPERIMENT — axes 3 and 4. The hero is where the brand gradient leaves the "AT" mark: the
          two arrived together because a gradient needs a surface big enough to actually read as
          one, and the hero needs something to be made of. Search lives *inside* it, so the screen
          opens on the thing you came to do rather than on a title bar above a thin input. */}
      <LinearGradient
        colors={colors.brandHeroGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, isWideWeb && styles.webHero]}
      >
        <Text style={[styles.heroTitle, isWideWeb && styles.webHeroTitle]}>Discover</Text>
        <Text style={[styles.heroSubtitle, isWideWeb && styles.webHeroSubtitle]}>
          Search anything, or start from what&apos;s airing.
        </Text>
        <AppSearchbar
          placeholder="Search anime"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={() => setSubmittedQuery(searchText.trim())}
          onClearIconPress={() => setSubmittedQuery('')}
          onGradient
          style={[styles.searchbar, isWideWeb && styles.webSearchbar]}
        />
      </LinearGradient>

      {showingSearch ? (
        <>
          {/* Searching used to replace the browse rows with no labelled way back — the only exit
              was the Searchbar's own clear icon, which doesn't read as "return to browsing". Both
              sub-states now announce themselves and carry the same explicit exit. */}
          <SubHeader
            style={styles.sectionListContent}
            label={`Results for "${submittedQuery}"`}
            onBack={() => {
              setSubmittedQuery('');
              setSearchText('');
            }}
          />
          <ResultsGrid
            state={searchState}
            onAdd={setPendingAdd}
            onRetry={retrySearch}
            emptyMessage={`No results for "${submittedQuery}" — check the spelling, or try the English title.`}
            allTrackedMessage="Every match is already in your library."
            notGroupableMessage={`Nothing matching "${submittedQuery}" is a TV series or a movie — those are the only types this app can track for now.`}
            onOpenTracked={openTrackedSeries}
          />
        </>
      ) : expanded ? (
        <>
          <SubHeader style={styles.sectionListContent} label={expanded.label} onBack={() => setExpanded(null)} />
          <ResultsGrid
            state={expandedResults.state}
            onAdd={setPendingAdd}
            onRetry={expandedResults.retry}
            emptyMessage="MyAnimeList has nothing in this list right now."
            allTrackedMessage="Everything in this list is already in your library."
            notGroupableMessage="Nothing in this list is a TV series or a movie — those are the only types this app can track for now."
            onOpenTracked={openTrackedSeries}
            onEndReached={expandedResults.loadMore}
            loadingMore={expandedResults.loadingMore}
          />
        </>
      ) : (
        <FlatList
          data={sections}
          keyExtractor={(s) => s.key}
          contentContainerStyle={[styles.sectionListContent, isWideWeb && styles.webSectionList]}
          renderItem={({ item }) => <SectionRow section={item} onViewAll={() => setExpanded(item)} onAdd={setPendingAdd} />}
        />
      )}

      {/* WebSidebar already shows this line on wide web (it's the "left bar" the sidebar owns) —
          rendering it here too would duplicate it on every wide-web screen. */}
      {!isWideWeb && <MalAttribution />}
      {/* `error` rather than a Snackbar of this screen's own: a Paper Snackbar is a Portal and so
          is the dialog, and which one wins is the kind of thing that looks right on a wide browser
          and is invisible behind the dialog on a phone. Inside the dialog it also sits next to the
          Add button it is asking the user to press again. */}
      <AddSeriesDialog
        series={pendingAdd}
        error={addError}
        onConfirm={handleAdd}
        onCancel={() => {
          setPendingAdd(null);
          setAddError(null);
        }}
      />
    </View>
  );
}

/**
 * The row that names Discover's current sub-state and gets you out of it — shared by search results
 * and the expanded "View All" grid, which are the same shape of thing: a full-screen list that
 * replaced the browse rows.
 *
 * A labelled text exit, not a bare arrow icon: the icon alone (at paddingHorizontal 4) was the only
 * affordance, and on the expanded grid it sat beside a heading with no visual relationship to the
 * row it had replaced. This is also what the Android back handler above mirrors.
 */
function SubHeader({ label, onBack, style }: { label: string; onBack: () => void; style?: ViewStyle }) {
  const styles = useStyles();
  const colors = useThemeColors();
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('row');
  return (
    <View style={[styles.subHeader, style]}>
      <Pressable
        onPress={onBack}
        accessibilityRole="button"
        accessibilityLabel="Back to browsing"
        style={({ pressed }) => [styles.subHeaderBack, hovered && styles.subHeaderBackHovered, pressed && press]}
        {...hoverHandlers}
      >
        <MaterialCommunityIcons name="chevron-left" size={18} color={colors.primary} />
        <Text style={styles.subHeaderBackText}>Browse</Text>
      </Pressable>
      <Text numberOfLines={1} style={styles.subHeaderLabel}>
        {label}
      </Text>
    </View>
  );
}

function SectionRow({ section, onViewAll, onAdd }: { section: Section; onViewAll: () => void; onAdd: (s: ReconcileSeries) => void }) {
  const styles = useStyles();
  const press = usePressFeedback('card');
  const isWideWeb = useIsWideWeb();
  const [state, retry] = useDiscoverResults(section.query, PREVIEW_FETCH_COUNT);
  const preview = state.kind === 'READY' ? state.series.slice(0, PREVIEW_COUNT) : [];

  return (
    <View style={[styles.section, isWideWeb && styles.webSection]}>
      <View style={[styles.sectionHeader, isWideWeb && styles.webSectionHeader]}>
        {/* One section-heading treatment, not Paper's variant on mobile and a custom style on web
            — same role, same voice, only the size steps up on the wider canvas. */}
        <Text style={[styles.sectionTitle, isWideWeb && styles.webSectionTitle]}>{section.label}</Text>
        <Pressable
          onPress={onViewAll}
          style={({ pressed }) => [styles.viewAllTarget, pressed && press]}
          accessibilityRole="button"
          accessibilityLabel={`View all ${section.label}`}
        >
          <Text style={styles.viewAll}>View all</Text>
        </Pressable>
      </View>
      {state.kind === 'LOADING' ? (
        <ActivityIndicator style={styles.sectionLoading} />
      ) : state.kind === 'ERROR' ? (
        <View style={styles.sectionError}>
          <Text style={styles.error}>{state.message}</Text>
          <Button onPress={retry}>Retry</Button>
        </View>
      ) : (
        <FlatList
          data={preview}
          horizontal
          keyExtractor={(s) => String(s.rootMalId)}
          contentContainerStyle={[styles.sectionList, isWideWeb && styles.webSectionList2]}
          renderItem={({ item }) => <PosterTile series={item} onPress={() => onAdd(item)} />}
        />
      )}
    </View>
  );
}

/**
 * The two numbers this screen brings to `gridColumnsForCards`, the card's own width and gap coming
 * from `WebPosterCard` (that module's rule: the thing that draws the card owns its geometry).
 *
 * `WEB_GRID_PADDING` is `webGrid`'s own padding, named rather than typed twice — the grid is
 * already inside `webContainer`'s 24px gutter, and this is the inset within it.
 * `WEB_GRID_SCROLLBAR_ALLOWANCE` is **a discount, not a measurement** (the Library's number, and
 * its reason): the cards are laid out in the `FlatList`'s content box, narrower than the box that
 * was measured by whatever a classic desktop scrollbar costs, so a `floor()` over a 194px pitch
 * only has to be a pixel out to claim a column that cannot fit. Where there is no scrollbar this
 * errs one column low in a narrow band of widths, which with flexible cards costs a little gutter
 * on the right rather than a broken row.
 */
const WEB_GRID_PADDING = 4;
const WEB_GRID_SCROLLBAR_ALLOWANCE = 16;

function ResultsGrid({
  state,
  onAdd,
  onRetry,
  emptyMessage,
  allTrackedMessage,
  notGroupableMessage,
  onOpenTracked,
  onEndReached,
  loadingMore = false,
}: {
  state: DiscoverState;
  onAdd: (s: ReconcileSeries) => void;
  onRetry: () => void;
  /** Said when MyAnimeList itself returned nothing — a mistyped search, an empty category. */
  emptyMessage: string;
  /** Said when it returned results and the already-in-your-library filter removed every one of
   * them. Two messages rather than one because the grid cannot tell them apart from `series`
   * alone, and the single message it used to show named the wrong cause for half of its uses. */
  allTrackedMessage: string;
  /** Said when MyAnimeList returned results and not one of them is a type this app can group into
   * a row — the third cause, plan 36 step 5. Without it an ONA search read as "check the spelling",
   * which blames the user's typing for a limit of the app. */
  notGroupableMessage: string;
  /**
   * Opens a match that is already in the library, by its MAL id (plan 82, prd/82). Returning false
   * means the lookup had no series id for it — see the all-tracked branch, which falls back to the
   * plain sentence in that case rather than rendering cards that go nowhere.
   */
  onOpenTracked: (series: ReconcileSeries) => boolean;
  /** Only the paginated "View All" grid passes these; search renders a single page. */
  onEndReached?: () => void;
  loadingMore?: boolean;
}) {
  const styles = useStyles();
  const isWideWeb = useIsWideWeb();
  // Measured off the grid's own wrapping View on wide web, which is what lets a fixed `numColumns`
  // behave like CSS auto-fill: the count is re-derived whenever the window changes, instead of
  // being the constant 6 this screen used from 2026-08-12 until plan 101 (`3f17f95`'s own comment
  // called it "a coarse step rather than true CSS auto-fill"). Below the breakpoint nothing reads
  // it — the mobile grid keeps its fixed 3 columns and its 110px tiles, which `prd/101` section 4
  // puts explicitly out of scope.
  const [gridWidth, setGridWidth] = useState(0);
  // How many 178px cards fit the measured width at For you's 16px gap (`prd/101` q2 (a)), inside
  // this grid's own padding and less the scrollbar the cards are really laid out inside of. The
  // Library's grid is the precedent in every part of this; `gridColumnsForCards` is shared with it.
  const gridColumns = useMemo(
    () => gridColumnsForCards(gridWidth, WEB_CARD_WIDTH, WEB_CARD_GAP, WEB_GRID_PADDING, WEB_GRID_SCROLLBAR_ALLOWANCE),
    [gridWidth],
  );
  // The count the grids are actually given. Below the breakpoint it is the fixed 3 the mobile grid
  // has always had; above it, the derived one.
  const columns = isWideWeb ? gridColumns : 3;
  /**
   * The widest box made entirely of whole columns, which the grid is capped to and centred in —
   * **this is the half that makes the grid end where For you's does**, and it is For you's own
   * mechanism (`useCappedGridWidth` in `app/(tabs)/recommend.tsx`), not a second one.
   *
   * Deriving the count alone is not enough, and the arithmetic says why: the cards are capped at
   * `WEB_CARD_WIDTH`, so a left-aligned row of them leaves every pixel the `floor()` discarded on
   * the right — up to one whole pitch, 193px. That is the user's original complaint in miniature.
   * Capping the box to `pitch x n - gap` and centring it splits the remainder between the two
   * sides instead, and the cards then fill their row exactly.
   *
   * `+ WEB_GRID_PADDING * 2` because the cap is a maxWidth for the content *box*, which carries
   * that padding, while the room was measured inside it.
   */
  const gridBoxWidth = useMemo(
    () =>
      gridWidthForCards(
        gridWidth - WEB_GRID_SCROLLBAR_ALLOWANCE - WEB_GRID_PADDING * 2,
        WEB_CARD_WIDTH,
        WEB_CARD_GAP,
      ) +
      WEB_GRID_PADDING * 2,
    [gridWidth],
  );
  /**
   * Puts a wide-web grid inside the View whose width decides its column count, and withholds it
   * until that width exists.
   *
   * **Both halves are constraint 9.** `gridColumnsForCards` floors at one column, so a grid rendered
   * against the 0 of a first paint would flash a single column before the measurement arrived — and
   * because `key` is the count, that flash would also be a remount. Waiting one frame costs nothing
   * here (the data is already in state) and the Library's grid makes the same trade.
   *
   * **The wrapper, not the list's own `onLayout`.** A FlatList measuring itself would work, but the
   * width it reports is its *box*, which is what this View reports anyway, and a wrapper is what
   * lets the list be withheld. Below the breakpoint no wrapper is added at all, so the mobile tree
   * is exactly the one it was.
   */
  const webGridMeasure = (grid: ReactNode): ReactNode =>
    isWideWeb ? (
      <View style={styles.webGridMeasure} onLayout={(e) => setGridWidth(e.nativeEvent.layout.width)}>
        {gridWidth > 0 ? grid : null}
      </View>
    ) : (
      grid
    );
  if (state.kind === 'LOADING') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text variant="bodyLarge">{state.message}</Text>
      </View>
    );
  }
  if (state.kind === 'ERROR') {
    return (
      <View style={styles.center}>
        <Text variant="bodyLarge" style={styles.error}>
          {state.message}
        </Text>
        <Button mode="contained" onPress={onRetry}>
          Retry
        </Button>
      </View>
    );
  }
  if (state.series.length === 0) {
    // **The all-tracked state is no longer a dead end** (plan 82, prd/82): it knows the shows
    // exist, knows they are yours, and now takes you to them. The sentence is kept as the heading
    // above the matches rather than replaced, because it is still the accurate description of what
    // happened — what was wrong with it was that it stopped there.
    //
    // ⚠️ **The other two causes are deliberately untouched** (prd/82 criterion 6 and its explicit
    // out-of-scope list). `emptyMessage` names a mistyped search and `notGroupableMessage` names a
    // limit of this app; neither has any matches to list, and neither becomes a list.
    if (state.allTracked && state.trackedMatches.length > 0) {
      // ⚠️ **Its `key` used to be the BREAKPOINT and had to become the count** (`prd/101`
      // constraint 2). `isWideWeb ? 'tracked-wide' : 'tracked'` was correct while the count was a
      // constant per breakpoint; with a derived count it would hold one `numColumns` across every
      // window width above 900, which is a FlatList that silently keeps its old row shape. This is
      // the smaller of the two grids and the one a fix forgets (edge case 4).
      return webGridMeasure(
        <FlatList
          data={state.trackedMatches}
          numColumns={columns}
          key={columns}
          keyExtractor={(s) => String(s.rootMalId)}
          contentContainerStyle={[styles.grid, isWideWeb && styles.webGrid, isWideWeb && { maxWidth: gridBoxWidth }]}
          columnWrapperStyle={isWideWeb && columns > 1 ? styles.webGridRow : undefined}
          ListHeaderComponent={
            <Text variant="bodyLarge" style={styles.trackedHeading}>
              {allTrackedMessage}
            </Text>
          }
          renderItem={({ item }) =>
            isWideWeb ? (
              <WebPosterCard
                coverUrl={item.coverUrl}
                title={item.title}
                meta={[seriesShapeLabel(item), item.seasonLabel].filter(Boolean).join(' · ')}
                badge="In your library"
                actionLabel="opens it in your library"
                flexible={columns > 1}
                onPress={() => onOpenTracked(item)}
              />
            ) : (
              <PosterTile
                series={item}
                badge="In your library"
                actionLabel="opens it in your library"
                onPress={() => onOpenTracked(item)}
              />
            )
          }
        />,
      );
    }
    return (
      <View style={styles.center}>
        <Text variant="bodyLarge" style={styles.emptyMessage}>
          {state.allTracked ? allTrackedMessage : state.noneGroupable ? notGroupableMessage : emptyMessage}
        </Text>
      </View>
    );
  }
  return webGridMeasure(
    <FlatList
      data={state.series}
      numColumns={columns}
      key={columns}
      keyExtractor={(s) => String(s.rootMalId)}
      contentContainerStyle={[styles.grid, isWideWeb && styles.webGrid, isWideWeb && { maxWidth: gridBoxWidth }]}
      // undefined at one column, which is not a nicety: a single-column FlatList gives its cells no
      // row wrapper at all, so a flexDirection:'row' style applied there has nothing to apply to
      // (`prd/101` constraint 3, and the Library's own gate).
      columnWrapperStyle={isWideWeb && columns > 1 ? styles.webGridRow : undefined}
      renderItem={({ item }) =>
        isWideWeb ? (
          <WebPosterCard
            coverUrl={item.coverUrl}
            title={item.title}
            // Discover has no score and no genres on a `ReconcileSeries`, so the shape line is all
            // there is for `meta` — the same string `PosterTile` draws as its subtitle below the
            // mobile tile. `genres` is left off rather than passed empty, which is what makes an
            // absent line collapse instead of leaving a gap (`prd/101` edge case 7).
            meta={[seriesShapeLabel(item), item.seasonLabel].filter(Boolean).join(' · ')}
            flexible={columns > 1}
            onPress={() => onAdd(item)}
          />
        ) : (
          <PosterTile series={item} onPress={() => onAdd(item)} />
        )
      }
      onEndReached={onEndReached}
      // Default is 2 screens ahead, which fires almost immediately on a short grid and pulls
      // pages the user may never scroll to. Half a screen keeps the fetch close to the intent.
      onEndReachedThreshold={0.5}
      ListFooterComponent={loadingMore ? <ActivityIndicator style={styles.footerLoading} /> : null}
    />,
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  // The empty messages name a cause and sometimes a thing to try, so they run longer than the one
  // line they replaced; centred and measure-capped so they read as a sentence rather than as a
  // label stretched across a six-column grid.
  emptyMessage: { textAlign: 'center', maxWidth: 340, color: colors.textMuted },
  // The same sentence as `emptyMessage`, now a heading over a grid rather than a lone centred
  // paragraph — so it is left-aligned to the grid's own edge and not measure-capped.
  trackedHeading: { color: colors.textMuted, paddingHorizontal: 4, paddingBottom: spacing.sm },
  // EXPERIMENT — the hero. Rounded only at the bottom on mobile, matching the Series Detail
  // banner's existing 30px "big media moment" exception rather than inventing a second treatment.
  hero: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    ...depth(colors.shadows.md),
  },
  heroTitle: { fontFamily: fontFamilies.displayBold, fontSize: 30, color: '#fff' },
  // White at 88% rather than a grey: on a saturated gradient a neutral grey goes muddy, while
  // translucent white keeps the hue underneath and stays legible across all three stops.
  heroSubtitle: { fontFamily: fontFamilies.bodyRegular, fontSize: 13.5, color: 'rgba(255,255,255,0.88)', marginTop: 2 },
  // Only what's specific to this screen — the shared shape (radius, surface, and the load-bearing
  // minHeight:0 on the input) lives in AppSearchbar now. No border, because this one sits inside
  // the gradient hero where an outline reads as a seam.
  searchbar: { marginTop: spacing.lg, borderWidth: 0, ...depth(colors.shadows.md) },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  error: { textAlign: 'center' },
  subHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  subHeaderBack: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 36, paddingRight: spacing.sm, paddingLeft: 2, borderRadius: 8 },
  subHeaderBackHovered: { backgroundColor: colors.hoverWash },
  subHeaderBackText: { fontFamily: fontFamilies.bodySemiBold, fontSize: 13.5, color: colors.primary },
  // flexShrink lets a long search query truncate rather than push the Browse exit off-screen.
  subHeaderLabel: { flex: 1, minWidth: 0, fontFamily: fontFamilies.bodySemiBold, fontSize: 15, color: colors.textPrimary },
  // The rows need their own breathing room from the hero now that there's no header row and no
  // searchbar margin between the two.
  sectionListContent: { paddingTop: spacing.lg },
  section: { paddingBottom: 12 },
  // No paddingVertical any more: `viewAllTarget`'s 44 is taller than the 36 this row used to be
  // (a 15px title inside 2x8 of padding), so the touch target sets the row's height and the
  // header keeps its vertical rhythm instead of growing by the difference.
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  sectionList: { paddingHorizontal: 12, gap: 12 },
  sectionLoading: { paddingVertical: 24 },
  sectionError: { alignItems: 'center', paddingVertical: 12, gap: 4 },
  sectionTitle: { fontFamily: fontFamilies.bodyBold, fontSize: 15, color: colors.textPrimary },
  viewAll: { fontFamily: fontFamilies.bodySemiBold, fontSize: 13.5, color: colors.primary },
  // The only way into a full category, and it was a bare Pressable around a Text with no height
  // at all. 44dp on the Pressable itself, centred, since the element *is* the target.
  // Not an AppChip: this is a bare text link with no box to put a border round, which is also why
  // it takes the 'card' press dip rather than the row wash. It names the shared floor instead.
  viewAllTarget: { minHeight: minTouchTarget, justifyContent: 'center' },
  grid: { padding: 8 },
  footerLoading: { paddingVertical: 16 },

  // --- Wide web ---
  webContainer: { paddingHorizontal: 24 },
  // Negative margins cancel webContainer's own 24px gutter so the hero bleeds to the edges of the
  // content area while everything below it stays inside the gutter.
  webHero: {
    marginHorizontal: -24,
    paddingTop: 40,
    paddingBottom: 32,
    paddingHorizontal: 40,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    ...depth(colors.shadows.lg),
  },
  webHeroTitle: { fontFamily: fontFamilies.webSerifBold, fontSize: 38 },
  webHeroSubtitle: { fontSize: 15 },
  webSearchbar: { maxWidth: 480, height: 44 },
  webSectionList: { paddingTop: 8 },
  webSection: { paddingBottom: 22 },
  webSectionHeader: { paddingHorizontal: 4 },
  webSectionTitle: { fontFamily: fontFamilies.bodyBold, fontSize: 17 },
  webSectionList2: { paddingHorizontal: 4, gap: 18 },
  // `width: '100%'` is load-bearing and is the Library's hard-won note: without it a vertical
  // ScrollView's contentContainerStyle does not reliably stretch to the scrollview's own cross-axis
  // width, and each row never gets the width it needs to hold more than its first few columns.
  // `alignSelf: 'center'` is what actually moves the leftover — capping a left-aligned box renders
  // pixel-for-pixel what an uncapped one does, since the cards sit at the same x positions and the
  // box draws nothing. The two together are what `useCappedGridWidth`'s callers wear (plan 39), and
  // the maxWidth itself is passed inline because it is measured.
  webGrid: { padding: WEB_GRID_PADDING, width: '100%', alignSelf: 'center', rowGap: WEB_CARD_GAP },
  // flex:1 so the list inside it still owns the scroll — the wrapper exists to be measured, and
  // adding it must not change what scrolls (`webGrid` is the Library's name for the same thing).
  webGridMeasure: { flex: 1 },
  // rowGap above spaces the ROWS; this spaces the cards within one, which `columnWrapperStyle`
  // cannot reach between. Deliberately *not* flexWrap, which is the Library's hard-won note: a
  // wrapping row lets a column count one too high render as a plausible ragged grid instead of as
  // something obviously wrong, where a single non-wrapping row of shrinkable cards cannot produce
  // a row break at all and so has nowhere to hide the miscount.
  webGridRow: { flexDirection: 'row', gap: WEB_CARD_GAP },
}));
