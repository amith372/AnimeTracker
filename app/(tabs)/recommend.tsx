// Recommendations screen (Phase 6) — SPECS.md §7. Two genuinely separate lists, not one blended
// feed, because they answer different questions:
//
//   "Catch up" — purely local. Unwatched TV seasons inside series that are already Watched /
//                Watched X/Y. No API calls, always instant. This is "finish what you started".
//   "For you"  — MAL-based tally + genre affinity over whole *series*. Needs the same multi-stage
//                fetch as Discover/Reconcile, so it gets the same progress-state treatment. This
//                is "try something new".
//
// They're split across a SegmentedButtons toggle rather than stacked as two sections in one
// scroll: with a large library the catch-up list runs long enough that the recommendations below
// it were effectively hidden, and conflating "seasons you skipped" with "shows you've never seen"
// blurs the distinction the two lists exist to draw in the first place.
//
// **Two deleted PRDs are cited by plan number below, and this is where their text resolves.** Plan
// 38's (the genre dialog — its Q numbers and findings) with
// `git show 5cb3e21:prd/22-genre-dialog.md`, and plan 39's (the grid's gutters — its Constraints)
// with `git show 0475847:prd/25-even-gutters.md`. Both were deleted 2026-11-23, each plan's last
// check having cleared; each hash is that PRD's final revision.
//
// Wide web (see useWebLayout.ts) reshapes both lists into **wrapping card grids inside the page's
// own vertical scroll** — Catch up inside a tinted band — to match the "AnimeTracker Web" design
// doc, using the same catchUpSections/ForYouList data and handlers as the mobile branch. See the
// isWideWeb branches below.
//
// Both wide lists were horizontal card rows once, and neither has been for some time: a sideways
// scroll gesture nobody makes on a desktop page hid everything past the window edge, and
// react-native-web gives a horizontal FlatList no visible scrollbar to hint otherwise. The full
// reasoning is on WebCatchUpSections and WebForYouSections below. Said here because this header is
// what a reader checks first, and it spent that whole period describing a shape the file no longer
// draws.
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, SectionList, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import {
  ActivityIndicator,
  Button,
  Card,
  Checkbox,
  Dialog,
  IconButton,
  Portal,
  RadioButton,
  SegmentedButtons,
  Text,
  useTheme,
} from 'react-native-paper';
import { AppChip } from '@/components/AppChip';
import { AppSearchbar } from '@/components/AppSearchbar';
import { CoverImage } from '@/components/CoverImage';
import { SectionLabel } from '@/components/SectionLabel';
import { MalAttribution } from '@/components/MalAttribution';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { LoadFailure } from '@/components/LoadFailure';
import { refetchLibrary, useTrackedMalIds } from '@/repositories/AnimeRepository';
import { isSessionError, userFacingMessage } from '@/repositories/errorMessage';
import { gridWidthForCards } from '@/domain/cardGrid';
import { emptyListState, type EmptyListState } from '@/domain/emptyReason';
import {
  DEFAULT_GENRE_MATCH_MODE,
  genreFilterLabel,
  matchesSelectedGenres,
  type GenreMatchMode,
} from '@/domain/genreFilter';
import { filterGenres, genreSearchEmptyMessage, showsGenreSearch } from '@/domain/genreSearch';
import { entryHalf } from '@/domain/types';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { fetchRecommendations, useCatchUp, type RecommendProgress } from '@/repositories/RecommendationRepository';
import { useTasteProfile } from '@/repositories/TasteProfileRepository';
import { useStoredRecommendations } from '@/repositories/RecommendationCacheRepository';
import { TasteProfileCard } from '@/components/TasteProfileCard';
import {
  meetsMinimumEpisodes,
  MIN_EPISODE_THRESHOLDS,
  splitCatchUpByKind,
  splitRecommendationsByType,
  type CatchUpItem,
  type MinEpisodeThreshold,
} from '@/domain/recommendations';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
// plan 59 step 1's module: what this screen says when a run fails, decided outside the screen so
// it can be tested (q9(a)). Step 4 is what calls it.
import {
  LOAD_FAILED_FALLBACK,
  REFRESH_FAILED_FALLBACK,
  recomputeNotice,
  type VisibleList,
} from '@/domain/recomputeNotice';
import { LinearGradient } from 'expo-linear-gradient';
import { depth, minTouchTarget, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { dialogStyle } from '@/theme/dialog';
import { fontFamilies } from '@/theme/fonts';
import { useIsWideWeb } from '@/hooks/useWebLayout';

type ScreenState =
  | { kind: 'LOADING'; message: string }
  // `generatorNotice` is plan 1 step 7's degrade line, carried up from the repository: one
  // sentence saying the model's picks aren't in this list, or null when they are. It is held on
  // the state rather than in a ref so it clears with the list it describes.
  | { kind: 'READY'; series: ReconcileSeries[]; generatorNotice: string | null }
  | { kind: 'ERROR'; message: string };

type Tab = 'CATCH_UP' | 'FOR_YOU';

// "For you" only — Catch up has no MAL rating to sort by (its entries are already-tracked local
// seasons, never fetched with `mean`). RECOMMENDED keeps the repository's own MAL-tally/genre-
// affinity ranking (see RecommendationRepository), which is lost the instant a rating sort runs.
type SortMode = 'RECOMMENDED' | 'RATING';

// "Recommended" only — Catch up's own Seasons/Movies split is already the same distinction, and it
// splits by *entry* kind rather than by what the whole series is.
type TypeFilter = 'ALL' | 'SERIES' | 'MOVIES';

const TYPE_FILTER_LABELS: Record<TypeFilter, string> = {
  ALL: 'Series & movies',
  SERIES: 'Series only',
  MOVIES: 'Movies only',
};

// "Recommended" only, same as the two above — the lengths come from meetsMinimumEpisodes, which
// counts TV seasons only, so this says nothing about the Movies section (see the predicate's own
// comment). Worded as the question being asked ("how long a commitment is this") rather than as the
// number, because "24" on a button means nothing on its own.
const MIN_EPISODE_LABELS: Record<MinEpisodeThreshold, string> = {
  0: 'Any length',
  12: '12+ episodes',
  24: '24+ episodes',
  50: '50+ episodes',
};

// A stable empty array, so the "no recommendations yet" render path doesn't hand a fresh []
// to the genre-options memo on every render and defeat it.
const EMPTY_SERIES: ReconcileSeries[] = [];

/** Drops sections with nothing in them, so an all-seasons backlog shows no empty "Movies" header. */
function nonEmptySections<T>(sections: { title: string; data: T[] }[]): { title: string; data: T[] }[] {
  return sections.filter((section) => section.data.length > 0);
}

export default function RecommendScreen() {
  const styles = useStyles();
  const router = useRouter();
  // The screen paints its own background so the sticky section headers below can match it exactly.
  // Left to the navigator's default, the header band reads as a lighter stripe over a greyer page.
  const theme = useTheme();
  const isWideWeb = useIsWideWeb();
  const { items: catchUp, isLoading: catchUpLoading, error: catchUpError } = useCatchUp();
  // Plan 1 step 6. Read unconditionally rather than only while the Recommended tab is showing:
  // the query is cached and shared, so switching tabs doesn't pay a fresh round trip on a
  // backend where every one of those is ~350ms.
  const tasteProfile = useTasteProfile();
  // Plan 9 step 3: the list this account last computed, read from Postgres so a mount or a page
  // reload renders it immediately rather than rebuilding something that usually cannot have changed.
  const storedRecommendations = useStoredRecommendations();
  const [state, setState] = useState<ScreenState>({ kind: 'LOADING', message: 'Loading...' });
  // Whether the stored list has been read and acted on. A plain flag rather than a `[]` effect,
  // because the read it waits for is asynchronous: the effect below has to re-run as the row and
  // the library arrive, and then do its work exactly once.
  const [hydrated, setHydrated] = useState(false);
  // Progress text for a recompute running *underneath* a list that is already on screen; null when
  // nothing is recomputing. Deliberately not part of ScreenState: that machine's LOADING branch
  // replaces the whole screen with a spinner, which is precisely what must not happen here.
  const [recomputeMessage, setRecomputeMessage] = useState<string | null>(null);
  // What a *failed* requested refresh says, in the same slot `recomputeMessage` renders in — and
  // its own piece of state, which is plan 59 step 4's whole mechanic (`prd/45`'s finding 1).
  //
  // "Reuse the existing notice slot" (q2(a)) read literally means writing this sentence into
  // `recomputeMessage`, and that would have re-created the symptom the plan exists to remove: the
  // header renders a spinner for as long as `recomputeMessage` is non-null (its own
  // `state.kind === 'LOADING' || recomputeMessage !== null` branch), so a
  // *persistent* failure line there keeps a spinner where the refresh button belongs until the
  // next load — and under q5(a) a failure notice is persistent by design. **The slot is shared;
  // the state is not.** Nothing but this separation makes criterion 2 reachable.
  const [failureNotice, setFailureNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('CATCH_UP');
  // Which Catch up kind is showing — Seasons / Movies / Future releases. Held by title rather than
  // an enum because the tab list is built from the sections themselves, so there's one source of
  // truth for what the three are called.
  const [catchUpKind, setCatchUpKind] = useState('Seasons');
  // Empty selection means "no filter" (every genre matches) rather than "match nothing" — a
  // dedicated ALL_GENRES sentinel would need constant special-casing everywhere this is read.
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  // Whether those genres mean "any of these" or "all of these" (plan 38 step 2b). Held here rather
  // than inside GenreFilterControl, unlike that control's search query: the predicate below reads
  // it, `clearFilters` resets it (plan 38 Q6), and the button label quotes it — three things outside
  // the dialog, where the query is read by nothing but the list it narrows.
  const [genreMode, setGenreMode] = useState<GenreMatchMode>(DEFAULT_GENRE_MATCH_MODE);
  const [genreDialogVisible, setGenreDialogVisible] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('RECOMMENDED');
  const [sortDialogVisible, setSortDialogVisible] = useState(false);
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [typeDialogVisible, setTypeDialogVisible] = useState(false);
  // 0 is "Any" — see MIN_EPISODE_THRESHOLDS. Not reset when the tab changes, the same as the sort
  // and type filters: it's only read on "Recommended", so a stale value can't affect Catch up.
  const [minEpisodes, setMinEpisodes] = useState<MinEpisodeThreshold>(0);
  const [lengthDialogVisible, setLengthDialogVisible] = useState(false);
  // plan 14's PRD was deleted 2026-11-12, its last check (gate line 33) having cleared.
  // Its § numbers resolve with `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md` — the same commit that
  // landed all five of its steps.
  //
  // The phone register's one filter entry point (plan 14 step 1). Wide web keeps the four separate
  // buttons — it has the width, and the finding was about a phone's first viewport.
  const [filtersDialogVisible, setFiltersDialogVisible] = useState(false);

  /**
   * Runs the pipeline. `keepVisible` is plan 9 step 3's whole point: a recompute that happens
   * while a list is already on screen reports its progress *beside* that list instead of replacing
   * it with a spinner, because the list that is there is still the best answer we have until a
   * better one arrives.
   *
   * **The `.catch` is plan 59 step 2, and it is the half of the reporting that was missing
   * outright** (`prd/45`'s finding 3 / q1(a)). `fetchRecommendations` has no `try`/`catch` of its
   * own and reports through the callback below, so a *rejection* — offline, an expired session, any
   * Postgres error, and the library read at its first statement is where that happens — reached
   * nothing at all: no `FAILED` event, no handler here, and no global rejection handler anywhere in
   * the app. A first load therefore sat on "Loading..." forever with no retry, and a refresh left
   * the header's `ActivityIndicator` permanently where the refresh button belongs, because the
   * spinner is rendered for as long as `recomputeMessage` is non-null (the header branch below) and only the
   * `READY`/`FAILED` branches ever cleared it. The screen could not be retried without navigating
   * away from it.
   *
   * **The catch stays here rather than inside the pipeline**, which is `prd/45`'s constraint and
   * not an accident of where it was easiest: giving `fetchRecommendations` an internal `try`/`catch`
   * that emitted `FAILED` would make every caller's error handling implicit and would change a
   * shared repository for one screen's benefit. The screen that called it is the screen that says
   * so.
   *
   * **`requested` is plan 59 step 3, and it is a *semantic* flag rather than a second
   * `keepVisible`** (`prd/45` q3(a)). The silent failure path has two callers and only one of them
   * is a request: pressing refresh, and the staleness recompute that runs on arrival when the
   * stored list no longer matches the library. `keepVisible` is true in both, so a failure message
   * keyed off it alone would greet a user who has just opened the screen with an error about work
   * nobody asked for — chrome they cannot act on, over a stored list that is rendered and usable.
   * Only a requested failure speaks, and step 4 is where it does.
   *
   * It defaults to **false**, which is the safe direction: a caller that forgets it stays silent
   * rather than inventing a complaint. The one place that is not enough is a first load, which has
   * nothing on screen and therefore reports regardless — see `recomputeNotice`'s `NONE`.
   */
  function load(opts?: {
    bypassCache?: boolean;
    keepVisible?: boolean;
    requested?: boolean;
    /** How many series are on screen as this run starts, which is what separates `recomputeNotice`'s
     *  `ROWS` from its `EMPTY` — the READY state's own count, before any filter. Only read when
     *  `keepVisible` is true, and **passed in rather than read off `state` inside this function**:
     *  the hydration call below runs in the same effect pass that sets the stored list READY, so
     *  the `state` this closure captured is still the *pre-hydration* one. Reading it here would
     *  classify a freshly hydrated list as "nothing on screen" and replace it with an error view —
     *  `prd/45`'s edge case 4, reached by the one caller the edge case is about. */
    visibleCount?: number;
  }) {
    const keepVisible = opts?.keepVisible ?? false;
    // `keepVisible` is the only thing that decides whether a list is on screen at all, so NONE can
    // only ever come from it; the count merely tells the other two apart. One derivation rather
    // than two flags that could disagree — and a disagreement here is exactly the failure that
    // would throw away a visible list.
    const list: VisibleList = !keepVisible ? 'NONE' : (opts?.visibleCount ?? 0) > 0 ? 'ROWS' : 'EMPTY';
    const requested = opts?.requested ?? false;
    const report = (message: string) => {
      if (keepVisible) setRecomputeMessage(message);
      else setState({ kind: 'LOADING', message });
    };

    /**
     * The one place a failure of this run becomes something the user sees — both failure paths go
     * through it, so they cannot drift apart (the two tabs on this screen disagreeing is the shape
     * of the defect `prd/45` is about, inside one file).
     *
     * `cause` arrives **already user-facing**, because the two paths carry different things: a
     * caught rejection is an error object and goes through `userFacingMessage`, while a `FAILED`
     * event carries a string `DiscoverRepository.ts` built out of `e.message` — developer text,
     * which q4a(c) rejected for the notice. So each caller maps its own, and the decision itself
     * stays pure in `src/domain/recomputeNotice.ts`.
     */
    const reportFailure = (cause: string) => {
      const notice = recomputeNotice({ requested, list, cause });
      // Unconditional, and before anything else: this is the line that stops the spinner and hands
      // the refresh button back, and every failure needs it whatever else it does.
      setRecomputeMessage(null);
      if (notice.kind === 'TERMINAL') setState({ kind: 'ERROR', message: notice.message });
      else if (notice.kind === 'NOTICE') setFailureNotice(notice.line);
      // SILENT does nothing on purpose — an unrequested recompute's failure over a list the user
      // can already use is not theirs to be told about (q3(a)).
    };

    // q5(a): the notice clears at the start of every load and on nothing else — no timer, no ×. It
    // has to happen here rather than in `report`, because a load that fails before its first
    // progress event would otherwise leave the previous run's sentence standing over a new attempt.
    setFailureNotice(null);
    report('Loading...');
    fetchRecommendations((progress: RecommendProgress) => {
      switch (progress.kind) {
        case 'FETCHING_SOURCES':
          report(`Checking your watched series (${progress.completed}/${progress.total})...`);
          break;
        case 'FETCHING_CANDIDATES':
          report(`Fetching candidate details (${progress.completed}/${progress.total})...`);
          break;
        case 'GROUPING':
          report(`Grouping results (${progress.completed}/${progress.total})...`);
          break;
        case 'READY':
          setRecomputeMessage(null);
          setState({ kind: 'READY', series: progress.series, generatorNotice: progress.generatorNotice });
          break;
        case 'FAILED':
          // A recompute that fails underneath a list already on screen leaves that list alone. It
          // was computed from a library that has since moved, so it is imperfect — but it is a
          // real list, and swapping it for an error message would make a background refresh worse
          // than never having tried. A *first* load has nothing to fall back on, so it reports.
          //
          // Which sentence, and why the two differ: with nothing on screen the pipeline's own
          // string goes to the full-screen ERROR view, which has the room for it and has shown it
          // since plan 9 — unchanged here. Under a visible list the notice gets one fixed sentence
          // instead, because that string is built by interpolating `e.message`
          // (`DiscoverRepository.ts`:265-267), which is exactly what `errorMessage.ts` exists to
          // keep off screen. q4a(b) asked for it verbatim and was rejected.
          reportFailure(keepVisible ? REFRESH_FAILED_FALLBACK : progress.message);
          break;
      }
    }, { bypassCache: opts?.bypassCache }).catch((e: unknown) => {
      // The path that reached nothing at all before plan 59 step 2 — see this function's header.
      //
      // `userFacingMessage` rather than `e.message`: a PostgrestError's wording is written for a
      // developer ("JWT expired"), and offline and an expired session each have their own sentence
      // there. This is the path that *can* map, which is why the `FAILED` branch above keeps the
      // pipeline's string rather than routing it through here. Two fallbacks because the two states
      // are different events — with nothing on screen there was no refresh to fail.
      reportFailure(userFacingMessage(e, keepVisible ? REFRESH_FAILED_FALLBACK : LOAD_FAILED_FALLBACK));
    });
  }

  // Hydrate from the stored list, once, as soon as both it and the library it has to be compared
  // against have been read — `isLoading` covers both, and deciding before it clears would compare
  // a stored fingerprint against an empty library and recompute on every single visit, which is
  // the bug this step exists to fix.
  //
  // Three outcomes: a stored list that still matches the library renders and costs nothing at all;
  // one that no longer matches renders anyway and a recompute runs underneath it; nothing stored
  // computes from scratch exactly as this screen always did.
  useEffect(() => {
    if (hydrated || storedRecommendations.isLoading) return;
    setHydrated(true);
    const stored = storedRecommendations.stored;
    if (!stored) {
      load();
      return;
    }
    setState({ kind: 'READY', series: stored.series, generatorNotice: stored.generatorNotice });
    // The flag is passed as false here, spelled out rather than left to the default (and spelled
    // only in the call itself, so the test below can count the classification): this is the call `prd/45`
    // q3(a) is about. The user navigated to a tab and got a list; the recompute underneath it is
    // this screen's own idea, so its failure is not theirs to be told about.
    // `visibleCount` from the stored list rather than from `state`, which this closure captured
    // before the line above set it — see `load`'s own note on the field.
    if (storedRecommendations.isStale) {
      load({ keepVisible: true, requested: false, visibleCount: stored.series.length });
    }
  }, [hydrated, storedRecommendations.isLoading, storedRecommendations.stored, storedRecommendations.isStale]);

  // Skips reading the shared api_cache table so this genuinely re-asks MAL rather than rebuilding
  // the same answer from cached data — the escape hatch for when a cached detail has gone stale.
  // Since plan 61 the detail and recommendations rows are written by the Edge Function rather than
  // by us, so the flag is forwarded into the request body as well: without that it would re-ask
  // MAL for the browse lists and read month-old details back out of the *server* cache. Doesn't
  // clear the cache either way: it's shared across every account, so wiping it here would cost
  // everyone else's warm cache too (see apiCache.ts).
  //
  // Keeps the current list on screen while it re-asks, same as a staleness recompute: the user
  // pressed refresh on a list they can see, and blanking it is the one outcome they didn't ask for.
  function refreshFromMal() {
    // The one unambiguous request on this screen: a button the user pressed, on a list they can
    // see. This is the call whose failure step 4 reports.
    // The count is the READY state's own, **before the genre/type/length filters**: a list filtered
    // to nothing still *has* a previous list, and filter emptiness has its own empty state with a
    // "Clear filters" action. Only a genuinely empty READY list drops the standing clause
    // (`prd/45`'s finding 2).
    load({
      bypassCache: true,
      keepVisible: state.kind === 'READY',
      requested: true,
      visibleCount: state.kind === 'READY' ? state.series.length : 0,
    });
  }

  // "For you" cards open the not-yet-tracked preview screen (full profile + summary + status
  // picker) rather than the quick Add dialog Discover uses — see app/series/preview.tsx.
  function openPreview(series: ReconcileSeries) {
    router.push({ pathname: '/series/preview', params: { data: JSON.stringify(series) } });
  }

  // Recommendations are computed once per load (they cost a pile of MAL calls), but the library
  // they're filtered against is live — so a show added from here, or removed from the Library,
  // re-filters this list on the spot instead of leaving a stale row that's already tracked. Same
  // guard Discover applies via useDiscoverResults; a *fresh* ranking (which a removal could change)
  // still needs the refresh button.
  const trackedMalIds = useTrackedMalIds();
  const loaded = state.kind === 'READY' ? state.series : EMPTY_SERIES;
  const recommended = useMemo(
    () => (trackedMalIds.size === 0 ? loaded : loaded.filter((s) => s.entries.every((e) => !trackedMalIds.has(e.malId)))),
    [loaded, trackedMalIds],
  );

  // The genre chips are built from whatever is actually on screen rather than from MAL's full
  // genre vocabulary — offering a filter that matches nothing is worse than offering fewer.
  // Rebuilt per tab, since the two lists have quite different genre spreads.
  const genreOptions = useMemo(() => {
    const source = tab === 'CATCH_UP' ? catchUp.map((i) => i.series.genres) : recommended.map((s) => s.genres);
    return Array.from(new Set(source.flat())).sort();
  }, [tab, catchUp, recommended]);

  // Genres selected on one tab may not exist on the other; rather than silently showing an empty
  // list under checkboxes that aren't even rendered, drop any selection that's gone stale.
  //
  // Returning `current` itself (not a same-content copy) when nothing was actually pruned keeps
  // setState a no-op, via React's Object.is bail-out: .filter() with no removals still returns a
  // *new* array every time, which is never Object.is-equal to the last one — setState → re-render
  // → effect fires again → setState, forever ("Maximum update depth exceeded").
  //
  // This used to say `genreOptions` gets a new identity on every render because useCatchUp's
  // getCatchUpEntries isn't memoized. **That is no longer true** — RecommendationRepository.ts's
  // useCatchUp now memoizes on `series`, whose identity TanStack Query's structural sharing keeps
  // stable, and its comment points back here. The guard stays anyway: it is one `===` and it is
  // what makes the bail-out independent of any caller's memoization, which is the property worth
  // having in an effect that can only fail by looping forever.
  useEffect(() => {
    setSelectedGenres((current) => {
      const pruned = current.filter((g) => genreOptions.includes(g));
      return pruned.length === current.length ? current : pruned;
    });
  }, [genreOptions]);

  function toggleGenre(g: string) {
    setSelectedGenres((current) => (current.includes(g) ? current.filter((x) => x !== g) : [...current, g]));
  }

  // OR *by default*, and now AND on request — plan 38 step 2b. The predicate and the "any"/"all"
  // wording both live in src/domain/genreFilter.ts; this is one wrapper so that both tabs below
  // cannot end up asking the question two different ways (plan 38 Q4: the mode applies to Catch up
  // as well as Recommended, because it is one selection and one dialog serving both).
  const matchesGenre = (genres: string[]) => matchesSelectedGenres(genres, selectedGenres, genreMode);
  const filteredCatchUp = catchUp.filter((item) => matchesGenre(item.series.genres));
  const matchesType = (s: ReconcileSeries) =>
    typeFilter === 'ALL' ||
    (typeFilter === 'MOVIES' ? s.type === 'STANDALONE_MOVIE' : s.type !== 'STANDALONE_MOVIE');
  const filteredRecommended = recommended.filter(
    (s) => matchesGenre(s.genres) && matchesType(s) && meetsMinimumEpisodes(s, minEpisodes),
  );
  // Rating sort only applies to "For you" — Catch up has no ranking to override in the first place.
  const sortedRecommended =
    sortMode === 'RATING'
      ? [...filteredRecommended].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1))
      : filteredRecommended;
  // Keeps its name: it is read by the button, by `activeForYouFilters` and by `catchUpEmpty`, and
  // the mode now rides inside it rather than being handled again at each of those three
  // (plan 38 finding 5).
  const genreButtonLabel = genreFilterLabel(selectedGenres, genreMode);

  // Resets the three controls that can *hide* a row, and deliberately not the sort: sorting
  // reorders the list, it never shortens it, so clearing it would undo a choice that had nothing
  // to do with the empty screen the button is being pressed from. Same rule the Library's own
  // clearFilters follows (app/(tabs)/index.tsx) — "clear filters" means the things filtering.
  const clearFilters = useCallback(() => {
    setSelectedGenres([]);
    // The mode goes back with them (plan 38 Q6) — not because a sticky "all" could strand an empty
    // list (it cannot: the predicate is inert with nothing selected), but because "Clear filters"
    // means the list comes back as it was found, and a surviving "all" would silently change what
    // the *next* genre the user picks means.
    setGenreMode(DEFAULT_GENRE_MATCH_MODE);
    setTypeFilter('ALL');
    setMinEpisodes(0);
  }, []);

  // Each filter's own on-screen label, or null when it is at its default — the shape
  // emptyListState wants, so an empty list can quote back the controls that emptied it rather
  // than blaming the genre chip for what the length chip did (plan 22e).
  const activeForYouFilters = [
    selectedGenres.length === 0 ? null : genreButtonLabel,
    typeFilter === 'ALL' ? null : TYPE_FILTER_LABELS[typeFilter],
    minEpisodes === 0 ? null : MIN_EPISODE_LABELS[minEpisodes],
  ];
  // What the single phone button counts. It is `activeForYouFilters` and not "every control that
  // is off its default", because **sort is not a filter** — it reorders a list, it never shortens
  // one, which is the same rule `clearFilters` above already follows and the reason it leaves sort
  // alone. A badge that counted it would promise the user something had been hidden.
  const activeForYouFilterCount = activeForYouFilters.filter((label) => label !== null).length;
  const forYouEmpty = emptyListState({
    anyBeforeFilters: recommended.length > 0,
    emptyMessage: 'Watch (and like) a few more shows to get recommendations',
    activeFilters: activeForYouFilters,
  });
  // Catch up takes the genre filter and nothing else — the sort, type and length chips are not
  // even rendered on that tab — so its one possible cause is the only one it can name.
  const catchUpEmpty = emptyListState({
    anyBeforeFilters: catchUp.length > 0,
    emptyMessage: "Nothing to catch up on — you're all caught up!",
    activeFilters: [selectedGenres.length === 0 ? null : genreButtonLabel],
  });

  // Both tabs separate seasons/shows from movies, for the same reason the two tabs exist at all:
  // a long list of one kind otherwise buries a couple of the other at the bottom, unseen.
  const catchUpSplit = splitCatchUpByKind(filteredCatchUp);
  // Future releases last, deliberately: it's the section with nothing to actually do, so it sits
  // below the two that are a backlog rather than competing with them for the top of the screen.
  const catchUpSections = nonEmptySections([
    { title: 'Seasons', data: catchUpSplit.seasons },
    { title: 'Movies', data: catchUpSplit.movies },
    { title: 'Future releases', data: catchUpSplit.futureReleases },
  ]);
  // Which of the three the user is looking at. Stacked sections meant a long Seasons backlog buried
  // Movies and Future releases below the fold entirely — the same burying that split Catch up from
  // Recommended in the first place, one level down. Only non-empty kinds get a tab (same rule as
  // the sections had), so this collapses to a single tab, or none, without special-casing.
  const activeCatchUpSection =
    catchUpSections.find((s) => s.title === catchUpKind) ?? catchUpSections[0];
  // The selected kind can vanish under you — tick the last unwatched movie, or pick a genre no
  // film has — so fall back to whatever's left rather than rendering a tab that no longer exists.
  // Guarded so the no-op case doesn't loop: catchUpSections is a fresh array every render.
  useEffect(() => {
    if (activeCatchUpSection && activeCatchUpSection.title !== catchUpKind) {
      setCatchUpKind(activeCatchUpSection.title);
    }
  }, [activeCatchUpSection, catchUpKind]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }, isWideWeb && styles.webContainer]}>
      {/* Tabs.Screen (see app/(tabs)/_layout.tsx) has headerShown:false, so — unlike the old
          Stack-nested version of this screen — there's no native header to hang the refresh
          action on anymore; this row replaces it. */}
      {/* A header band, not a hero — the same idiom the Library's own header uses (a surface strip
          closed by one hairline), so the two screens agree on what a header is. Discover keeps the
          gradient because it's a different kind of arrival: it opens on a question you're about to
          ask, while this opens onto a list you already own. The subtitle is what stops this reading
          as a bare title, and it earns its line by naming the two tabs directly below it. */}
      <View style={[styles.header, isWideWeb && styles.webHeader]}>
        <View style={styles.headerText}>
          <Text variant="headlineSmall" style={[styles.headerTitle, isWideWeb && styles.webHeaderTitle]}>
            For you
          </Text>
          <Text style={styles.headerSubtitle}>Finish what you started, or start something new.</Text>
        </View>
        {/* The spinner stands in for the refresh button during a recompute as well as a first
            load — it is the only thing in the header saying work is happening while the list below
            is still the old one, and it also stops a second refresh being fired into the first. */}
        {state.kind === 'LOADING' || recomputeMessage !== null ? (
          <ActivityIndicator style={styles.headerSpinner} />
        ) : (
          <IconButton icon="refresh" accessibilityLabel="Refresh recommendations" onPress={refreshFromMal} />
        )}
      </View>

      {/* Filters sit on their own row *below* the toggle, not beside it: they filter whichever tab
          the toggle selected, so reading order should match — pick the list, then narrow it. Two
          of the three only exist on Recommended, so a shared row also meant the toggle's width
          jumped every time you switched tabs. The stack-collapse this came from kept its real win
          (the Catch up band no longer repeats a title the toggle already said). */}
      <SegmentedButtons
        value={tab}
        onValueChange={(value) => setTab(value as Tab)}
        style={[styles.tabs, isWideWeb && styles.webTabs]}
        buttons={[
          {
            value: 'CATCH_UP',
            label: `Catch up${catchUp.length > 0 ? ` (${catchUp.length})` : ''}`,
            icon: 'play-circle-outline',
            style: styles.tabButton,
          },
          // "Recommended", not "For you" — the screen itself is already titled "For you", and the
          // same words twice read as a breadcrumb to nowhere rather than a choice between two lists.
          { value: 'FOR_YOU', label: 'Recommended', icon: 'star-outline', style: styles.tabButton },
        ]}
      />

      {/* A horizontal scroll of genre chips could run to a dozen-plus entries and had no
          affordance that there was more off-screen — this opens the same choices as a proper list
          in a dialog instead (Paper's anchored Menu measures its position wrong on this RN/Fabric
          version, landing the item list thousands of px off-screen — Dialog has no such anchor
          math, and "opens the list" is arguably the more literal fix anyway). */}
      {(genreOptions.length > 0 || tab === 'FOR_YOU') && (
        <View style={styles.filterButtonsRow}>
          {/* Genre is the one filter Catch up also has, so it keeps its own button there. On
              Recommended it moves inside the single sheet below, on the phone register only. */}
          {genreOptions.length > 0 && (tab === 'CATCH_UP' || isWideWeb) && (
            <Button mode="outlined" icon="filter-variant" onPress={() => setGenreDialogVisible(true)}>
              {genreButtonLabel}
            </Button>
          )}
          {/* One button instead of four (plan 14 step 1). The four buttons wrapped to two rows at
              390dp and were the largest purely-navigational block above the list, which is what
              put the first result card below the fold. The count is the badge's whole job: without
              it a collapsed row hides *that* a filter is on as well as which, and an empty list
              would then have no visible cause on the screen that caused it. */}
          {tab === 'FOR_YOU' && !isWideWeb && (
            <Button mode="outlined" icon="filter-variant" onPress={() => setFiltersDialogVisible(true)}>
              {activeForYouFilterCount === 0 ? 'Filters' : `Filters (${activeForYouFilterCount})`}
            </Button>
          )}
          {/* Sort and the series/movie filter both apply to Recommended only — Catch up isn't
              ranked (nothing to reorder) and already splits its two kinds into their own sections.
              The default sort reads "Best match", not "Recommended": the *tab* 60px above is
              already called Recommended (and is defended by name at the SegmentedButtons below),
              so one word naming both a tab and a sort chip within a thumb's width of each other
              made neither of them mean anything. The tab keeps the name; the sort describes what
              it actually orders by. `SortMode`'s 'RECOMMENDED' value is untouched — it is the
              pipeline's own word for its ranking, and never reaches the screen. */}
          {tab === 'FOR_YOU' && isWideWeb && (
            <Button mode="outlined" icon="sort" onPress={() => setSortDialogVisible(true)}>
              {sortMode === 'RATING' ? 'Top rated' : 'Best match'}
            </Button>
          )}
          {tab === 'FOR_YOU' && isWideWeb && (
            <Button mode="outlined" icon="movie-open-outline" onPress={() => setTypeDialogVisible(true)}>
              {TYPE_FILTER_LABELS[typeFilter]}
            </Button>
          )}
          {/* Length is "Recommended"-only for the reason the PRD gives: Catch up is shows you have
              already started, and hiding a committed backlog because it turned out to be long is
              the opposite of what that list is for. */}
          {tab === 'FOR_YOU' && isWideWeb && (
            <Button mode="outlined" icon="timer-outline" onPress={() => setLengthDialogVisible(true)}>
              {MIN_EPISODE_LABELS[minEpisodes]}
            </Button>
          )}
        </View>
      )}
      <Portal>
        {/* Multi-select — checkboxes rather than radio buttons, and the dialog stays open across
            taps so picking several genres in a row doesn't mean reopening it each time. */}
        <Dialog visible={genreDialogVisible} onDismiss={() => setGenreDialogVisible(false)} style={dialogStyle}>
          <Dialog.Title>Filter by genre</Dialog.Title>
          {/* The `ScrollView` is the scroller `Dialog.ScrollArea` deliberately is not: Paper's
              component only styles the box (its own doc comment says to supply `ScrollView`,
              `FlatList` etc. yourself), so `dialogScrollArea`'s maxHeight:400 clips nothing by
              itself — a genre list taller than that overflowed its own box and ran *under*
              `Dialog.Actions`, which is why the last row overlapped the buttons and every row
              past it was unreachable. `GenreFilterControl` was a `FlatList` while it owned this
              scroll area and was flattened so it could sit inside the phone sheet's `ScrollView`
              below — right for the sheet, and this was the one call site left with no
              scroller. Matches that sheet exactly. */}
          <Dialog.ScrollArea style={styles.dialogScrollArea}>
            <ScrollView>
              <GenreFilterControl
                genres={genreOptions}
                selected={selectedGenres}
                onToggle={toggleGenre}
                mode={genreMode}
                onModeChange={setGenreMode}
              />
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            {/* Resets the mode along with the selection, for the same reason `clearFilters` does
                (plan 38 Q6): this is the genre filter's own clear, the mode is part of that filter,
                and the two clears disagreeing about it is exactly the drift to avoid. */}
            <Button
              onPress={() => {
                setSelectedGenres([]);
                setGenreMode(DEFAULT_GENRE_MATCH_MODE);
              }}
            >
              Clear all
            </Button>
            <Button onPress={() => setGenreDialogVisible(false)}>Done</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      <Portal>
        <Dialog visible={sortDialogVisible} onDismiss={() => setSortDialogVisible(false)} style={dialogStyle}>
          <Dialog.Title>Sort by</Dialog.Title>
          <Dialog.Content>
            <SortFilterControl
              value={sortMode}
              onChange={(v) => {
                setSortMode(v);
                setSortDialogVisible(false);
              }}
            />
          </Dialog.Content>
        </Dialog>
      </Portal>
      <Portal>
        <Dialog visible={typeDialogVisible} onDismiss={() => setTypeDialogVisible(false)} style={dialogStyle}>
          <Dialog.Title>Show</Dialog.Title>
          <Dialog.Content>
            <TypeFilterControl
              value={typeFilter}
              onChange={(v) => {
                setTypeFilter(v);
                setTypeDialogVisible(false);
              }}
            />
          </Dialog.Content>
        </Dialog>
      </Portal>

      <Portal>
        {/* Single-select radios, closing on pick — the same shape as Sort and Show, since these are
            four mutually exclusive presets rather than the genre dialog's multi-select. */}
        <Dialog visible={lengthDialogVisible} onDismiss={() => setLengthDialogVisible(false)} style={dialogStyle}>
          <Dialog.Title>Minimum episodes</Dialog.Title>
          <Dialog.Content>
            <LengthFilterControl
              value={minEpisodes}
              onChange={(v) => {
                setMinEpisodes(v);
                setLengthDialogVisible(false);
              }}
            />
          </Dialog.Content>
        </Dialog>
      </Portal>

      {/* The phone register's one sheet (plan 14 step 1). It holds the same four controls the four
          wide-web dialogs hold, through the same four components, so neither register can drift
          into offering a filter the other does not — the drift plan 28 and 30a both exist because
          of. All four inline rather than four rows that open four more dialogs: setting two
          filters is then one visit instead of two, which is fewer taps than the four buttons it
          replaces rather than more.

          Sort lives in here too even though it is not counted by the badge. It is one of the four
          controls that were on that row, and leaving it outside would mean a fifth button on the
          very row this step exists to shorten. */}
      <Portal>
        <Dialog
          visible={filtersDialogVisible}
          onDismiss={() => setFiltersDialogVisible(false)}
          style={dialogStyle}
        >
          <Dialog.Title>Filters</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScrollArea}>
            <ScrollView>
              <SectionLabel style={styles.filterSheetLabel}>Sort by</SectionLabel>
              <SortFilterControl value={sortMode} onChange={setSortMode} />
              <SectionLabel style={styles.filterSheetLabel}>Show</SectionLabel>
              <TypeFilterControl value={typeFilter} onChange={setTypeFilter} />
              <SectionLabel style={styles.filterSheetLabel}>Minimum episodes</SectionLabel>
              <LengthFilterControl value={minEpisodes} onChange={setMinEpisodes} />
              {genreOptions.length > 0 && (
                <>
                  <SectionLabel style={styles.filterSheetLabel}>Genre</SectionLabel>
                  <GenreFilterControl
                    genres={genreOptions}
                    selected={selectedGenres}
                    onToggle={toggleGenre}
                    mode={genreMode}
                    onModeChange={setGenreMode}
                  />
                </>
              )}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            {/* `clearFilters`, not a local reset: it is the same three controls the empty state's
                own "Clear filters" button clears, and sort is deliberately not among them. */}
            <Button onPress={clearFilters}>Clear filters</Button>
            <Button onPress={() => setFiltersDialogVisible(false)}>Done</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Catch up is derived entirely from the library query, so it inherits that read's failure —
          and an empty derived list would otherwise render as "you're all caught up!", which is a
          cheerful lie about the user's own data when the real answer is a dropped connection.
          **The failure it inherits is narrower since plan 72**: `useCatchUp` passes through
          `useLibrary`'s error, which is now non-null only when there is nothing to paint, so a
          failed background refetch leaves this list derived from the still-cached library rather
          than taking the tab away. A first read that failed, and an expired session, still land
          here — see src/domain/libraryReadFailure.ts. The error arm stays FIRST: reversing it is
          how the cheerful lie gets back on screen. */}
      {tab === 'CATCH_UP' && catchUpError ? (
        <LoadFailure
          message={userFacingMessage(catchUpError, "Couldn't load your library.")}
          onRetry={() => refetchLibrary()}
          // Same reasoning as the Library's own error branch: "Sign in again" is only an
          // instruction if something on the screen carries it out, and this tab has no ⋯ menu at
          // all. See src/repositories/errorMessage.ts's isSessionError.
          {...(isSessionError(catchUpError)
            ? { secondaryLabel: 'Go to Account', onSecondary: () => router.push('/onboarding/account') }
            : {})}
        />
      ) : tab === 'CATCH_UP' && catchUpLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      ) : tab === 'CATCH_UP' ? (
        isWideWeb ? (
          <WebCatchUpSections
            sections={catchUpSections}
            active={activeCatchUpSection?.title}
            onSelectKind={setCatchUpKind}
            empty={catchUpEmpty}
            onClearFilters={clearFilters}
            onPress={(item) => router.push(`/series/${item.series.id}`)}
          />
        ) : (
          <>
            <CatchUpKindTabs
              sections={catchUpSections}
              active={activeCatchUpSection?.title}
              onSelect={setCatchUpKind}
            />
            {/* One flat list of the selected kind — the section headers went with the sections, so
                there's nothing left to stick to the top. */}
            <FlatList
              data={activeCatchUpSection?.data ?? []}
              keyExtractor={(item) => String(item.entry.id)}
              contentContainerStyle={styles.list}
              renderItem={({ item }) => <CatchUpCard item={item} onPress={() => router.push(`/series/${item.series.id}`)} />}
              ListEmptyComponent={<EmptyList empty={catchUpEmpty} onClearFilters={clearFilters} />}
            />
          </>
        )
      ) : (
        <>
          {/* Above the list rather than below it: it describes the basis of what follows, and a
              reader who disagrees with it should be able to say so before scrolling sixty rows. */}
          <TasteProfileCard view={tasteProfile} />
          {/* Step 7's one-line degrade notice. Below the profile card and above the list, because
              it is a statement about what the list below is and isn't — and only when the
              generator didn't contribute, so a working run says nothing at all rather than adding
              a permanent line of chrome. Without it, "the provider is down" and "the model had
              dull ideas" look identical from here. */}
          {/* A recompute's progress, shown beside the list rather than instead of it (plan 9 step
              3). It sits directly above the rows it is about to replace, so the list visibly stays
              put while the work happens — the alternative, a spinner where the list was, is the
              exact failure this step is written against. */}
          {/* The failure line, first of the three — q6(a): both lines, failure before the one
              about what the list is made of. They say different things (one about the attempt, one
              about the list), and two `bodySmall` siblings is the stacking this slot already used.
              It reuses `styles.generatorNotice` deliberately: `prd/45` scopes a new visual
              treatment out, so this is the same one-line register, not a new kind of thing. */}
          {failureNotice !== null && (
            <Text variant="bodySmall" style={styles.generatorNotice}>
              {failureNotice}
            </Text>
          )}
          {recomputeMessage !== null && (
            <Text variant="bodySmall" style={styles.generatorNotice}>
              {recomputeMessage}
            </Text>
          )}
          {state.kind === 'READY' && state.generatorNotice && (
            <Text variant="bodySmall" style={styles.generatorNotice}>
              {state.generatorNotice}
            </Text>
          )}
          <ForYouList
            state={state}
            series={sortedRecommended}
            empty={forYouEmpty}
            onClearFilters={clearFilters}
            // A lambda, not `load` itself — which is what this prop used to be handed (`prd/45`'s
            // finding 7, promoted to in-scope by the signature change above rather than left as a
            // follow-up, and `__tests__/recomputeNotice.test.ts` is what stops it coming back; the
            // bare form is spelled nowhere in this file, including here, so that assertion can be
            // a plain substring search). The prop is
            // typed `() => void` and handed straight to a `Button`'s `onPress`, so `load` was
            // being called with a `GestureResponderEvent` as its `opts` — every option read off a
            // synthetic event, `requested` included, which would classify an explicit Retry press
            // as something nobody asked for. It does not bite today (a Retry is only reachable
            // from the ERROR state, which reports either way), and a semantic flag read off a DOM
            // event is not a thing to leave standing.
            onRetry={() => load({ requested: true })}
            onPressCard={openPreview}
            isWideWeb={isWideWeb}
          />
        </>
      )}

      {/* WebSidebar already shows this line on wide web (it's the "left bar" the sidebar owns) —
          rendering it here too would duplicate it on every wide-web screen. */}
      {!isWideWeb && <MalAttribution />}
    </View>
  );
}

/**
 * The Seasons / Movies / Future releases selector inside Catch up — one tab per non-empty kind,
 * scrolling sideways when the three don't fit.
 *
 * Tabs rather than the stacked sections these replaced: a real backlog is mostly seasons, so Movies
 * and Future releases sat below a long grid where they were never seen. That's the same burying
 * that justified splitting Catch up from Recommended, one level down.
 *
 * Chips, matching the Library's status filters, rather than a second SegmentedButtons — a segmented
 * control directly under another segmented control reads as one broken two-row control. Counts are
 * carried on the tab because "is there anything in there" is the question the tab has to answer
 * before you'd think to open it.
 */
function CatchUpKindTabs({
  sections,
  active,
  onSelect,
}: {
  sections: { title: string; data: CatchUpItem[] }[];
  active: string | undefined;
  onSelect: (title: string) => void;
}) {
  const styles = useStyles();
  // One kind is not a choice — a lone tab would just be a label wearing a border.
  if (sections.length < 2) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // **This carries `tablist` because the chips below carry `tab`, and that is a MUST.** `tab`'s
      // Required Context Role is `tablist` at MUST level — `docs/research/aria-state-attributes.md`
      // §8, which is the authority for every ARIA claim here; before plan 73 there was no `tablist`
      // anywhere in the repo, so every `tab` in the app sat in no set at all.
      //
      // ⚠️ **The tabs are GRANDCHILDREN of this node, not children, and that is fine.** A horizontal
      // ScrollView emits a scroll element plus a separate contentContainer, so the chips sit one
      // level further down. §5.2.7 asks that a `tab` be "contained inside (or owned by)" a
      // `tablist`, and ARIA 1.2 §2 defines an owned element as "any DOM descendant of the element"
      // — descendant, not child. Third reading, finding 18, which went looking for an ambiguity
      // here and found the spec answers it outright. **What WOULD break it is a conflicting role on
      // an intervening wrapper, not the absence of one**, so do not add a role to this ScrollView's
      // contentContainer. `aria-owns` is not the escape: the spec says "SHOULD NOT use aria-owns as
      // a replacement for the DOM hierarchy".
      //
      // **These tabs control no `tabpanel`, and under ARIA 1.2 that is conformant** — `tab` has no
      // Required States and Properties row at all and panel association is a SHOULD (finding 17).
      // ⚠️ **ARIA 1.3 is a Working Draft and NON-NORMATIVE, so it is not why this is written this
      // way — but it adds a MUST that an active `tab` have a rendered `tabpanel`.** If 1.3 lands
      // with that sentence, `tab` becomes the wrong role for a chip that switches a visible section
      // rather than the right role under-decorated. Recorded 2026-12-20, not acted on.
      accessibilityRole="tablist"
      // Named because the group has no visible heading beside it, unlike the Library's two — so
      // this adds a boundary a screen reader has no other way to learn. ARIA requires no name here
      // (`tablist` has no Accessible Name Required row, finding 16); this is authoring practice.
      accessibilityLabel="Catch up sections"
      // flexGrow/flexShrink/minHeight are load-bearing next to a long list: RN's horizontal
      // ScrollView defaults to flexShrink:1, so a tall sibling list squeezes it to a sliver and
      // clips the chips. Same guard, same reason, as the Library's filter row.
      style={styles.kindTabs}
      contentContainerStyle={styles.kindTabsContent}
    >
      {sections.map((section) => (
        <AppChip
          key={section.title}
          label={section.title + ' (' + section.data.length + ')'}
          selected={section.title === active}
          onPress={() => onSelect(section.title)}
          accessibilityRole="tab"
          // No tick: these two read as tabs, and a tab announces its selection by taking the fill.
          // Adding a glyph here would also shift the label every time the kind changed.
          showCheck={false}
          style={styles.kindTab}
          labelStyle={styles.kindTabText}
        />
      ))}
    </ScrollView>
  );
}

/**
 * Sticky group heading for the Seasons/Movies (Catch up) and Series/Movies (For you) splits.
 * The background is taken from the theme rather than hardcoded because it *must* be opaque —
 * a sticky header over a transparent background lets the cards scroll visibly through the text.
 */
function SectionHeader({ title, count }: { title: string; count: number }) {
  const styles = useStyles();
  const theme = useTheme();
  return (
    <View style={[styles.sectionHeader, { backgroundColor: theme.colors.background }]}>
      {/* Counted, matching the wide-web section labels and the Catch up kind tabs — "how much is
          in here" is the same question a header has to answer on either layout. */}
      <Text variant="titleSmall">
        {title} ({count})
      </Text>
    </View>
  );
}

/** One skipped season or film, shown under its parent series' cover so it's clear which show it
 * belongs to — a movie's own title ("Mugen Train") often doesn't name the series at all. */
function CatchUpCard({ item, onPress }: { item: CatchUpItem; onPress: () => void }) {
  const styles = useStyles();
  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.cardContent}>
        <CoverImage url={item.series.coverUrl} width={64} height={90} />
        <View style={styles.cardText}>
          {/* titleText (flex:1 + minWidth:0) is load-bearing, not cosmetic: without it a long
              series title measured at its full intrinsic width and ran past the card's right edge
              instead of wrapping to the second line numberOfLines allows. Same guard
              RecommendationCard's title already carried. */}
          <SeriesTitleText variant="titleMedium" numberOfLines={2} style={styles.titleText}>
            {item.series.title}
          </SeriesTitleText>
          <Text variant="bodyMedium" numberOfLines={2} style={styles.muted}>
            {item.entry.title}
          </Text>
          {item.series.genres.length > 0 && (
            <Text variant="bodySmall" numberOfLines={1} style={styles.muted}>
              {item.series.genres.join(' · ')}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );
}

/**
 * "TV · Spring 2019 · 3 seasons" — what a recommended series *is*, at a glance. Shared by the mobile
 * card and its wide-web counterpart so the two can't drift into describing the same show differently
 * (the web card used to omit this line entirely, and showed strictly less than the phone did).
 */
function recommendationSubtitle(series: ReconcileSeries): string {
  const seasonCount = series.entries.filter((e) => entryHalf(e.kind) === 'seasons').length;
  return [
    series.type === 'STANDALONE_MOVIE' ? 'Movie' : 'TV',
    series.seasonLabel,
    seasonCount > 1 ? `${seasonCount} seasons` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * One recommended *series* (or standalone movie) — never an individual season. The subtitle spells
 * out which it is, since "3 seasons" vs "Movie" is the main thing that tells them apart at a glance
 * once the grouping has collapsed a whole sequel chain into a single row.
 */
function RecommendationCard({ series, onPress }: { series: ReconcileSeries; onPress: () => void }) {
  const styles = useStyles();
  const subtitle = recommendationSubtitle(series);

  return (
    <Card style={styles.card} onPress={onPress}>
      <Card.Content style={styles.cardContent}>
        <CoverImage url={series.coverUrl} width={64} height={90} />
        <View style={styles.cardText}>
          <View style={styles.titleRow}>
            <SeriesTitleText variant="titleMedium" numberOfLines={2} style={styles.titleText}>
              {series.title}
            </SeriesTitleText>
            {/* MAL omits `mean` outright for anime with too few scores — shown only when it published one. */}
            {series.rating != null && (
              <View style={styles.ratingBadge}>
                <Text variant="labelMedium" style={styles.ratingText}>
                  ★ {series.rating.toFixed(2)}
                </Text>
              </View>
            )}
          </View>
          <Text variant="bodySmall" style={styles.muted}>
            {subtitle}
          </Text>
          {series.genres.length > 0 && (
            <Text variant="bodySmall" numberOfLines={2} style={styles.muted}>
              {series.genres.join(' · ')}
            </Text>
          )}
        </View>
      </Card.Content>
    </Card>
  );
}

/**
 * Wide-web Catch up band — same catchUpSections data as the mobile SectionList, reshaped into the
 * design doc's tinted band, one wrapping card grid per non-empty Seasons/Movies section.
 *
 * These were horizontal rows on the theory that Catch up is always short enough to fit on one
 * screen (at most two entries per series). A real library disproves that: the Movies row ran well
 * past the window, cutting the last visible card in half and hiding the rest behind a sideways
 * scroll gesture nobody makes on a desktop page — and react-native-web gives a horizontal FlatList
 * no visible scrollbar to hint otherwise. Same reasoning, and now the same shape, as
 * WebForYouSections below; the band scrolls vertically instead, which is the gesture the page
 * already uses.
 */
function WebCatchUpSections({
  sections,
  active,
  onSelectKind,
  empty,
  onClearFilters,
  onPress,
}: {
  sections: { title: string; data: CatchUpItem[] }[];
  active: string | undefined;
  onSelectKind: (title: string) => void;
  /** Same decided state the phone register renders — see ForYouList's `empty`. */
  empty: EmptyListState;
  onClearFilters: () => void;
  onPress: (item: CatchUpItem) => void;
}) {
  const styles = useStyles();
  // The band's gradient edge is a palette entry now, damped in dark — see src/theme/colors.ts.
  const colors = useThemeColors();
  // The band is the capped box here, not the grid inside it: the tint, the border and the gradient
  // edge are visible, so a full-width band around a capped grid would leave a strip of tinted
  // nothing on its right that the Recommended grid below has no equivalent of. Decided with the
  // user 2026-11-14. `WEB_BAND_PADDING * 2` is the inset, because it is the band's own padding the
  // cards have to fit inside.
  const band = useCappedGridWidth(WEB_BAND_PADDING * 2);
  const activeSection = sections.find((s) => s.title === active) ?? sections[0];
  if (sections.length === 0) {
    return <EmptyList empty={empty} onClearFilters={onClearFilters} />;
  }
  return (
    <ScrollView style={styles.webCatchUpScroll} contentContainerStyle={styles.webCatchUpScrollContent}>
      {/* An uncapped wrapper, purely to measure — see useCappedGridWidth on why the capped box
          cannot measure itself. */}
      <View onLayout={band.onLayout}>
        <View style={[styles.webCatchUpBand, { maxWidth: band.maxWidth }]}>
          <LinearGradient
            colors={colors.brandHeroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.webBandGradientEdge}
          />
          {/* No "Catch up" title here: the segmented button directly above already says it, and its
              16px repeat sat *below* that control while claiming to head the section — the inverted
              step the whole stack-collapse was about. The tinted band is what marks the grouping now,
              which is the job a band is actually good at. */}
          <CatchUpKindTabs sections={sections} active={activeSection?.title} onSelect={onSelectKind} />
          <View style={styles.webCardGrid}>
            {(activeSection?.data ?? []).map((item) => (
              <WebRecCard
                key={String(item.entry.id)}
                coverUrl={item.series.coverUrl}
                title={item.series.title}
                meta={item.entry.title}
                genres={item.series.genres.join(' · ')}
                onPress={() => onPress(item)}
              />
            ))}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

/**
 * Wide-web "Recommended" sections — same Series/Movies split as ForYouList's SectionList.
 *
 * A wrapping grid inside one vertical scroll, not the horizontal card rows this used to be. The
 * reason: a horizontal row hides everything past the window edge behind a scroll gesture nobody
 * makes on a desktop page, so most of the recommendations were effectively invisible — this list
 * being long (dozens of results) is what made that fatal here first.
 *
 * **Catch up followed, and no longer diverges.** This comment used to end "Catch up keeps its rows
 * precisely because it's short enough to fit", which stopped being true when a real library
 * disproved the premise — see WebCatchUpSections above, which now draws the same shape for the
 * same reason. Worth stating because the two conversions are often read as one precedent, and this
 * paragraph understated how far it reached.
 */
function WebForYouSections({ series, onPress }: { series: ReconcileSeries[]; onPress: (s: ReconcileSeries) => void }) {
  const styles = useStyles();
  const split = splitRecommendationsByType(series);
  const sections = nonEmptySections([
    { title: 'Series', data: split.shows },
    { title: 'Movies', data: split.movies },
  ]);
  // Each section's heading and grid are capped and centred *together* as one column, so the first
  // card stays flush under "Series (56)" while the page's two gutters come out equal — see
  // useCappedGridWidth. Inset 0: the section itself has no padding, so its box and its grid are the
  // same width.
  const column = useCappedGridWidth(0);
  return (
    <ScrollView style={styles.webForYouScroll} contentContainerStyle={styles.webForYouSections}>
      {/* An uncapped wrapper, purely to measure. It carries the gap the scroll's content container
          used to, since it is now the only child of that container. */}
      <View style={styles.webForYouMeasure} onLayout={column.onLayout}>
        {sections.map((section) => (
          <View key={section.title} style={[styles.webBandSection, { maxWidth: column.maxWidth }]}>
            <SectionLabel style={styles.webBandSectionLabel}>
              {section.title} ({section.data.length})
            </SectionLabel>
            <View style={styles.webCardGrid}>
              {section.data.map((item) => (
                <WebRecCard
                  key={item.rootMalId}
                  coverUrl={item.coverUrl}
                  title={item.title}
                  // Rating and the "TV · 3 seasons" descriptor share one line here rather than the
                  // mobile card's badge-plus-subtitle pair — a 158px column has no room beside the
                  // title for a badge, but the information is the same.
                  meta={[item.rating != null ? `★ ${item.rating.toFixed(2)}` : null, recommendationSubtitle(item)]
                    .filter(Boolean)
                    .join(' · ')}
                  genres={item.genres.join(' · ')}
                  onPress={() => onPress(item)}
                />
              ))}
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

/**
 * The wide-web card grid's geometry, as named constants because **two places have to agree on
 * them**: the styles that draw the cards, and `useCappedGridWidth` below, which works out how wide
 * a box made of whole columns is. A second copy of either number would drift, and the first symptom
 * would be a grid capped one column short at exactly one window width
 * (plan 39, Constraints — see this file's header for where that deleted PRD resolves).
 */
const WEB_CARD_WIDTH = 158 + 20;
const WEB_CARD_GAP = 16;
/** The Catch up band's horizontal padding, which its grid sits inside of. */
const WEB_BAND_PADDING = 22;

/**
 * Caps a wide-web card grid's column to a whole number of cards, and centres it.
 *
 * **Why both halves.** A wrapping row of fixed-width cards packs from the left, so the left gutter
 * is a constant while the right one carries the whole remainder — up to one full column short of
 * the next card, which at eight columns reads as a mistake (plan 39, raised by the
 * user from a screenshot). Capping the box to `pitch x n - gap` alone would change **nothing
 * visible**: the cards wrap at the same count and sit at the same x positions, and the box draws
 * nothing. It is the centring that moves the remainder, splitting it evenly between the two sides.
 *
 * **And it is the heading's column that is capped, not the grid inside it.** Centring the grid on
 * its own would pull the first card off the section heading above it, which is the asymmetry the
 * user declined when asked; moving heading and grid together as one column keeps them flush with
 * each other and still evens the page's gutters. That distinction is the whole design and was
 * decided 2026-11-14.
 *
 * **The width is measured, never computed from the window.** The two grids this serves sit at
 * different insets — the Catch up band inside its own 22px padding as well as the page's 24px
 * gutter, the Recommended sections inside the gutter alone — so there is no single "window minus
 * chrome" that is right for both, and the error would be silent (a grid capped one column early).
 * `inset` is what the caller's own box costs; the returned cap includes it again, so it is a
 * maxWidth for that box rather than for the grid.
 *
 * The measurement has to come from an **uncapped** wrapper, which is why `onLayout` goes on a
 * parent rather than on the capped box itself: a box measuring its own capped width would hold that
 * cap forever and never grow back when the window did.
 *
 * Returns `undefined` until the first measurement arrives, which leaves the box uncapped for that
 * frame. Deliberate: a cap computed from a zero width would flash a single-column grid on load,
 * which is worse than the defect being fixed.
 */
function useCappedGridWidth(inset: number): { onLayout: (e: LayoutChangeEvent) => void; maxWidth: number | undefined } {
  const [room, setRoom] = useState(0);
  const onLayout = useCallback((e: LayoutChangeEvent) => setRoom(e.nativeEvent.layout.width), []);
  const maxWidth = useMemo(
    () => (room > 0 ? gridWidthForCards(room - inset, WEB_CARD_WIDTH, WEB_CARD_GAP) + inset : undefined),
    [room, inset],
  );
  return { onLayout, maxWidth };
}

/**
 * Shared wide-web poster card for both Catch up and For you — cover, title, one meta line.
 *
 * A plain Pressable, not Paper's Card. It was a Card with its own surface cancelled out
 * (`backgroundColor:'transparent', elevation:0, shadowOpacity:0`) — a component used as a View with
 * its defining features switched off — and padding set on it never reached the text, because Paper
 * nests the children in its own ripple container. That's what left every show name flush against
 * the card edge through two attempted fixes.
 *
 * Owning the container outright makes the surface deliberate (Pure White on Fog White, one hairline
 * border, no shadow — DESIGN.md's Borders-Not-Shadows rule satisfied by construction rather than by
 * cancellation) and the padding real. Hover is the same 0.92 opacity dip every other poster card in
 * the system uses.
 */
function WebRecCard({
  coverUrl,
  title,
  meta,
  genres,
  onPress,
}: {
  coverUrl: string | null;
  title: string;
  meta?: string;
  /** Pre-joined genre list, mirroring the mobile cards' own genre line. Omitted when the show has
   * no genres, rather than rendering an empty row. */
  genres?: string;
  onPress: () => void;
}) {
  const styles = useStyles();
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('card');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [styles.webCard, hovered && styles.webCardHovered, pressed && press]}
      {...hoverHandlers}
    >
      <CoverImage url={coverUrl} width="100%" height={222} radius={WEB_CARD_COVER_RADIUS} />
      <SeriesTitleText numberOfLines={2} style={styles.webCardTitle}>
        {title}
      </SeriesTitleText>
      {meta != null && (
        <Text numberOfLines={1} style={styles.webCardMeta}>
          {meta}
        </Text>
      )}
      {/* Two lines, matching the mobile cards — a show often carries three or four genres, and one
          line truncated mid-word says less than it costs. */}
      {genres != null && genres.length > 0 && (
        <Text numberOfLines={2} style={styles.webCardGenres}>
          {genres}
        </Text>
      )}
    </Pressable>
  );
}

/**
 * What either list says when it has nothing to show, in both registers.
 *
 * One component rather than the four copies this replaced, because the copies had drifted into
 * saying four different things about the same two situations — and three of them named the genre
 * filter for an emptiness the type or length filter had caused. The decision itself is not here:
 * src/domain/emptyReason.ts makes it, and this only draws it.
 *
 * "Clear filters" appears only when clearing them would actually reveal rows, which is the same
 * rule the Library's empty state follows — a button that visibly does nothing is worse than no
 * button, because it reads as the app having nothing to offer.
 */
function EmptyList({ empty, onClearFilters }: { empty: EmptyListState; onClearFilters: () => void }) {
  const styles = useStyles();
  const colors = useThemeColors();
  return (
    <View style={styles.center}>
      <Text variant="bodyLarge" style={styles.emptyMessage}>
        {empty.message}
      </Text>
      {empty.canClear && (
        <Button mode="text" onPress={onClearFilters} textColor={colors.primary}>
          Clear filters
        </Button>
      )}
    </View>
  );
}

/**
 * The four filter controls, each its own component so that the wide register's four dialogs and the
 * phone register's one sheet render *the same* control rather than two copies of it.
 *
 * Extracted by plan 14 step 1. Before it each control's markup lived inline in its own `Dialog`,
 * which was fine while there was exactly one place to put it; a second register meant either this
 * or a duplicate, and a duplicated radio group is how one appearance ends up offering an option the
 * other does not.
 */
function GenreFilterControl({
  genres,
  selected,
  onToggle,
  mode,
  onModeChange,
}: {
  genres: string[];
  selected: string[];
  onToggle: (genre: string) => void;
  mode: GenreMatchMode;
  onModeChange: (mode: GenreMatchMode) => void;
}) {
  const styles = useStyles();
  // The query lives here rather than in the screen, so the wide dialog and the phone sheet get the
  // same box from the same component (plan 14 step 1's whole point) without the screen holding a
  // piece of state only this control reads. It resets when the control unmounts, which is what
  // closing the dialog does — a remembered query would be a filter the user cannot see on reopen.
  const [query, setQuery] = useState('');
  const visible = filterGenres(genres, query);
  const emptyMessage = genreSearchEmptyMessage(visible.length, query);

  // Mapped rather than virtualized. It was a `FlatList` while it owned its dialog's scroll area;
  // inside the phone sheet it is one section of a `ScrollView`, and a virtualized list nested in a
  // scroll view of the same orientation loses its windowing anyway while warning about it. The data
  // is bounded by the genres actually present in the current list, so there is nothing to window.
  return (
    <>
      {/* plan 38 step 2b — the two meanings of a multi-genre selection, with "any" (the
          OR this filter has always been) as the default. `SegmentedButtons` rather than a third
          radio group: it is one ~40px row instead of two ~52px ones inside a box capped at 400px,
          and a radio pair stacked directly above a column of checkboxes asks the user to work out
          which of the two shapes they are choosing between.

          "Any of these" / "All of these" rather than "Any"/"All genres" — the latter collides with
          the button's own zero-selection label, which already means "no genre filter at all".

          Always rendered, including above a one-genre list where the two modes are the same
          predicate. The search box has a threshold because a box over three rows is a control for
          a problem the user does not have; this one is the dialog's own question, and a control
          that comes and goes is harder to find than one that is always in the same place. */}
      <SegmentedButtons
        value={mode}
        onValueChange={(v) => onModeChange(v as GenreMatchMode)}
        style={styles.genreMode}
        buttons={[
          { value: 'ANY', label: 'Any of these' },
          { value: 'ALL', label: 'All of these' },
        ]}
      />
      {/* plan 38 step 2a, Q1 — only above the threshold, and the threshold is read off
          `genres` (the whole list) rather than `visible`. Reading it off the filtered list would
          make the box delete itself the moment a query narrowed the list below ten, which is
          precisely when the user is mid-word and still typing.

          It sits *inside* the scroller rather than pinned above it, so it scrolls away with the
          list. That is deliberate: in the phone sheet this control is one section in the middle of
          a `ScrollView` with three other controls above it, where there is nothing to pin to — and
          one component rendering two different shapes per register is the drift plan 14 step 1
          exists to prevent. */}
      {showsGenreSearch(genres.length) && (
        <AppSearchbar
          placeholder="Search genres"
          value={query}
          onChangeText={setQuery}
          onClearIconPress={() => setQuery('')}
          style={styles.genreSearch}
        />
      )}
      {/* Check 27's rule on the one list that check did not reach: an empty list names what
          emptied it. Rendered instead of the rows, never beside them. */}
      {emptyMessage !== null && (
        <Text variant="bodyMedium" style={styles.genreSearchEmpty}>
          {emptyMessage}
        </Text>
      )}
      {visible.map((g) => (
        <Checkbox.Item
          key={g}
          label={g}
          status={selected.includes(g) ? 'checked' : 'unchecked'}
          onPress={() => onToggle(g)}
        />
      ))}
    </>
  );
}

function SortFilterControl({ value, onChange }: { value: SortMode; onChange: (v: SortMode) => void }) {
  return (
    <RadioButton.Group value={value} onValueChange={(v) => onChange(v as SortMode)}>
      {/* These two labels are the long forms of the button's "Best match" / "Top rated" and have to
          move with it: a button reading "Best match" that opens a dialog offering "Recommended for
          you" asks the user to work out that they are the same option. */}
      <RadioButton.Item label="Best match for your taste" value="RECOMMENDED" />
      <RadioButton.Item label="Highest rated" value="RATING" />
    </RadioButton.Group>
  );
}

function TypeFilterControl({ value, onChange }: { value: TypeFilter; onChange: (v: TypeFilter) => void }) {
  return (
    <RadioButton.Group value={value} onValueChange={(v) => onChange(v as TypeFilter)}>
      {(Object.keys(TYPE_FILTER_LABELS) as TypeFilter[]).map((option) => (
        <RadioButton.Item key={option} label={TYPE_FILTER_LABELS[option]} value={option} />
      ))}
    </RadioButton.Group>
  );
}

function LengthFilterControl({
  value,
  onChange,
}: {
  value: MinEpisodeThreshold;
  onChange: (v: MinEpisodeThreshold) => void;
}) {
  // `String()` both ways because `RadioButton.Group` is string-valued and these thresholds are
  // numbers — 0 is "Any", which is also why a falsy check would be wrong here.
  return (
    <RadioButton.Group
      value={String(value)}
      onValueChange={(v) => onChange(Number(v) as MinEpisodeThreshold)}
    >
      {MIN_EPISODE_THRESHOLDS.map((option) => (
        <RadioButton.Item key={option} label={MIN_EPISODE_LABELS[option]} value={String(option)} />
      ))}
    </RadioButton.Group>
  );
}

function ForYouList({
  state,
  series,
  empty,
  onClearFilters,
  onRetry,
  onPressCard,
  isWideWeb,
}: {
  state: ScreenState;
  series: ReconcileSeries[];
  /** What an empty list should say, and whether clearing the filters would fix it — decided by
   * src/domain/emptyReason.ts, not here, so both registers below say the same thing. */
  empty: EmptyListState;
  onClearFilters: () => void;
  onRetry: () => void;
  onPressCard: (s: ReconcileSeries) => void;
  isWideWeb: boolean;
}) {
  const styles = useStyles();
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
  if (isWideWeb) {
    if (series.length === 0) {
      return <EmptyList empty={empty} onClearFilters={onClearFilters} />;
    }
    return <WebForYouSections series={series} onPress={onPressCard} />;
  }
  const split = splitRecommendationsByType(series);
  const sections = nonEmptySections([
    { title: 'Series', data: split.shows },
    { title: 'Movies', data: split.movies },
  ]);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(s) => String(s.rootMalId)}
      contentContainerStyle={styles.list}
      stickySectionHeadersEnabled
      renderSectionHeader={({ section }) => <SectionHeader title={section.title} count={section.data.length} />}
      renderItem={({ item }) => <RecommendationCard series={item} onPress={() => onPressCard(item)} />}
      ListEmptyComponent={<EmptyList empty={empty} onClearFilters={onClearFilters} />}
    />
  );
}

// The For-you card is the one properly nested enclosure in the app: a 16-radius card with a 10px
// inset on three sides of its cover. Concentric curves want the inner radius to be outer minus
// inset — it was radii.md (12), double the 6 the geometry asks for, so the cover's corner bulged
// past the card's arc instead of nesting inside it. This is the one place the width rule gives way.
const WEB_CARD_COVER_RADIUS = radii.lg - 10;

const useStyles = makeStyles((colors) => ({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    // No background of its own — it inherits the page, so the hairline is the only thing marking
    // where the header ends. A white band was doing the separating twice over and made the header
    // read as a separate surface floating above the content rather than the top of one page.
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerText: { flex: 1, minWidth: 0 },
  headerTitle: { fontFamily: fontFamilies.displayBold, color: colors.textPrimary },
  headerSubtitle: { fontFamily: fontFamilies.bodyRegular, fontSize: 13, color: colors.textMuted, marginTop: 2 },
  tabs: { marginHorizontal: 12, marginTop: 12 },
  // Equal halves. Left to itself the control sizes each segment to its own label, so "Catch up (4)"
  // took noticeably more room than "Recommended" and the split looked like a progress bar caught
  // mid-fill rather than a choice between two peers. flex:1 zeroes the content-derived basis, so
  // the two divide the width evenly whatever the count in the label happens to be.
  tabButton: { flex: 1 },
  // See CatchUpKindTabs for why the three flex properties are load-bearing rather than decorative.
  // 52 was 44 plus room to breathe; it is now the shared floor plus the same room. The chips carry
  // their own height, so this number only stops the horizontal ScrollView from being squeezed to a
  // sliver by a tall sibling list — see CatchUpKindTabs.
  kindTabs: { flexGrow: 0, flexShrink: 0, minHeight: minTouchTarget + spacing.xs, marginTop: spacing.sm },
  kindTabsContent: { paddingHorizontal: 12, gap: spacing.sm, alignItems: 'center' },
  // Shape only now — the fill, the hairline, the selected Control Blue and the 48dp floor are
  // AppChip's, so the one number left is the one this row chose for itself. The height note that
  // used to sit here moved into the component, where it holds for all eleven chip sites at once.
  //
  // It said all of that while still setting `backgroundColor`, `borderWidth` and `borderColor`, and
  // those three landed after `activePrimary` and undid it: the *selected* tab drew a white label on
  // a white fill, 1.00:1, which is a tab with no label on it. Deleted 2026-11-15 — and AppChip now
  // applies the selected fill after the caller's style, so this comment cannot come apart from this
  // code a second time.
  kindTab: { paddingHorizontal: 14 },
  // The one key left of four: the active fill, the active foreground and the press wash are all
  // AppChip's, and only the 13px size is this row's own.
  kindTabText: { fontSize: 13 },
  filterButtonsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, paddingHorizontal: 12 },
  dialogScrollArea: { maxHeight: 400, paddingHorizontal: 0 },
  // Inset to the gutter `Checkbox.Item` leaves its own label at, so the box lines up with the rows
  // under it rather than sitting proud of them. `paddingHorizontal: 0` on the scroll area above is
  // why this needs its own margin at all.
  genreSearch: { marginHorizontal: spacing.md, marginBottom: spacing.sm },
  // The any/all toggle above that box, on the same inset for the same reason. First element in
  // the scroll area, so it carries a top margin the search box does not need.
  genreMode: { marginHorizontal: spacing.md, marginTop: spacing.sm, marginBottom: spacing.sm },
  genreSearchEmpty: { color: colors.textMuted, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  // The group headings inside the phone filter sheet. Horizontal padding because the sheet's scroll
  // area has none (Checkbox.Item and RadioButton.Item carry their own), and a little air above each
  // so four stacked groups read as four rather than as one long list.
  filterSheetLabel: { paddingHorizontal: 24, paddingTop: 12 },
  list: { padding: 12, gap: 8 },
  sectionHeader: { paddingTop: 8, paddingBottom: 4 },
  card: { marginBottom: 4, borderRadius: radii.lg, backgroundColor: colors.shadows.sm.ground, ...depth(colors.shadows.sm) },
  cardContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  // minWidth:0 lets these columns actually shrink below their content's intrinsic width — a flex
  // child's min-size defaults to its content, which is what lets a long title push a row wider than
  // its card rather than wrapping inside it.
  cardText: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  titleText: { flex: 1, minWidth: 0 },
  ratingBadge: { backgroundColor: colors.amberTint, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  ratingText: { color: colors.amber },
  muted: { color: colors.textMuted },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  headerSpinner: { marginHorizontal: 12 },
  error: { textAlign: 'center' },
  // The empty messages now quote the filters back ("Nothing here matches \"Action\" and \"24+
  // episodes\"."), so they can run to two lines; measure-capped so they wrap as a sentence rather
  // than stretching across a wide-web page.
  emptyMessage: { textAlign: 'center', maxWidth: 340, color: colors.textMuted },
  // Muted and inset to the same gutter the cards use: it is a footnote about the list, not a
  // warning about the app, and nothing about it is actionable by the user.
  generatorNotice: { color: colors.textMuted, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },

  // --- Wide web ---
  webContainer: { paddingHorizontal: 24 },
  // A two-option toggle stretched across a 1400px window reads as a banner, not a control — the
  // selected half alone was wider than the entire list it filters. Capped and pulled left instead
  // of centred, so its left edge lands on the same 32px as the "For you" title above it and the two
  // read as one column. Wide web only: on a phone the full-bleed control is the right size already.
  // width:'100%' is load-bearing, not redundant with maxWidth. alignSelf:'flex-start' alone makes
  // this container shrink-wrap its content, and since the two segments have flex:1 (a zeroed
  // basis), "shrink-wrap" resolves to their *minimum* width — icon plus an ellipsis. Sizing to the
  // parent first and capping second is what gives the cap something to cap.
  webTabs: { width: '100%', maxWidth: 520, alignSelf: 'flex-start', marginHorizontal: 8 },
  // Negative margin cancels webContainer's 24px gutter so the band spans the full content width,
  // the way a header should — matching the Library's wide-web header, which is full-bleed because
  // its own container carries no horizontal padding.
  webHeader: { marginHorizontal: -24, paddingHorizontal: 32, paddingVertical: 18 },
  webHeaderTitle: { fontFamily: fontFamilies.webSerifBold, fontSize: 26, color: colors.textPrimary },
  webCatchUpScroll: { flex: 1 },
  // The band used to sit flush against the bottom of the window with its last row half-cut. The
  // padding is the same 24px breathing room webForYouSections already leaves below its own grid.
  webCatchUpScrollContent: { paddingBottom: 24 },
  // EXPERIMENT — axis 3. The band keeps a tinted fill but takes a gradient top edge, so the brand
  // gradient appears somewhere other than the Discover hero and reads as a system rather than one
  // screen's flourish. A 3px rule, not a gradient fill: the cards on top of it need a calm ground.
  webCatchUpBand: {
    // width + alignSelf + maxWidth, all three: the maxWidth is the cap, alignSelf:'center' is what
    // splits the remainder between the two gutters instead of leaving it all on the right, and
    // width:'100%' is load-bearing rather than redundant — alignSelf alone makes this box
    // shrink-wrap its content, which for the wrapping grid inside it resolves to max-content (every
    // card on one line, no wrapping at all). webTabs above and index.tsx's webGridContent each
    // carry a comment about having hit exactly this.
    width: '100%',
    alignSelf: 'center',
    marginTop: 20,
    gap: 14,
    padding: WEB_BAND_PADDING,
    paddingTop: 25,
    borderRadius: radii.xl,
    backgroundColor: colors.bandTint,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...depth(colors.shadows.sm),
  },
  webBandGradientEdge: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  // Spacing lives on the two parents (gap) rather than here, so the first section doesn't carry a
  // leading margin now that the band's own title is gone.
  //
  // The heading and the grid are capped and centred as one column (the maxWidth arrives inline from
  // useCappedGridWidth), which is what keeps the first card flush under "Series (56)" while the
  // page's gutters come out equal. See webCatchUpBand above on why width:'100%' is required beside
  // an alignSelf that is not 'stretch'.
  webBandSection: { width: '100%', alignSelf: 'center' },
  webBandSectionLabel: { marginBottom: 8 },
  webForYouScroll: { flex: 1, marginTop: 8 },
  webForYouSections: { paddingBottom: 24 },
  // The gap between sections lives here rather than on the scroll's content container, which now
  // has this single measuring wrapper as its only child. Uncapped by design — it is what the cap is
  // measured from.
  webForYouMeasure: { width: '100%', gap: 14 },
  // Wraps to as many 158px cards as the window fits, rather than running off the right edge — see
  // WebForYouSections for why this list scrolls down and Catch up's still scrolls sideways. The
  // ragged right edge this used to leave is dealt with by capping the *column* around it, never by
  // touching the grid or the cards — plan 39.
  webCardGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: WEB_CARD_GAP },
  // overflow:hidden + a self-width on the title keep a long show name inside the column instead of
  // spilling into the next card in the row.
  //
  // The 10px padding is what gives the title the same gutter the cover already had: the cover was
  // inset by the card surface while the title sat flush against its left and right edges, so every
  // show name read as clipped by the card it was in. Card width is the 158px cover column plus that
  // gutter on both sides, so the cover keeps its exact size.
  webCard: {
    // The 158px cover column plus a 10px gutter on each side — cover and text share one inset, so
    // neither sits flush against the card edge. **Read by useCappedGridWidth as well as drawn
    // here**, via WEB_CARD_WIDTH: the column arithmetic that evens the page's gutters is a multiple
    // of this number plus the grid's gap, so changing it changes where the grid wraps.
    width: WEB_CARD_WIDTH,
    padding: 10,
    borderRadius: radii.lg,
    backgroundColor: colors.shadows.md.ground,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...depth(colors.shadows.md),
  },
  webCardHovered: { opacity: 0.92 },
  webCardTitle: { fontSize: 14, marginTop: 10, width: '100%' },
  webCardMeta: { fontFamily: fontFamilies.bodyRegular, fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
  // A step down from webCardMeta, not the same size: genres are the least important line on the
  // card, and giving them equal weight made the three lines read as one undifferentiated block.
  webCardGenres: { fontFamily: fontFamilies.bodyRegular, fontSize: 11.5, lineHeight: 15, color: colors.textFaint, marginTop: 3 },
}));
