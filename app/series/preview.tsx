// Preview screen for a show that isn't in the library yet — pushed from **exactly one place**,
// app/(tabs)/recommend.tsx's "For you" → Recommended tab → tap a card. Nothing about the screen's
// name says so, and two things that look like they would reach it don't: Discover's poster tiles
// open the quick AddSeriesDialog, and Catch-up cards go to the real Detail screen. Check this
// screen from "For you" or not at all.
// Same gradient-banner/status-chip/season-list shape as the real Series Detail
// screen (app/series/[id].tsx), so a show reads the same whether you're already tracking it or
// not, but two things differ because there's nothing tracked yet: an info button shows the MAL
// synopsis (the real Detail screen has no need for that — you already know the show once you're
// tracking it), and picking a status *adds* the show rather than editing an existing one, then
// hands off to the real Detail screen for that new local id.
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator, Dialog, IconButton, Portal, Snackbar, Text } from 'react-native-paper';
import { addDiscoveredSeries } from '@/repositories/DiscoverRepository';
import { getSynopsis, NO_SUMMARY_MESSAGE } from '@/repositories/SynopsisRepository';
import { userFacingMessage } from '@/repositories/errorMessage';
import { ADD_STATUS_CHOICES, type AddChoice } from '@/domain/statusLabel';
import { defaultWatchedMalIds } from '@/domain/addChoice';
import { entryKindLabel, groupEntriesByKind } from '@/domain/series';
import { entryHalf } from '@/domain/types';
import { AppChip } from '@/components/AppChip';
import { CoverImage } from '@/components/CoverImage';
import { InlineLoadFailure } from '@/components/InlineLoadFailure';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { SectionLabel } from '@/components/SectionLabel';
import { AiringBadge } from '@/components/AiringBadge';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { EntryImageDialog, type EntryImageTarget } from '@/components/EntryImageDialog';
import { DetailHeroCard } from '@/components/web/DetailHeroCard';
import { WebShell } from '@/components/web/WebShell';
import { minTouchTarget, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { ADD_CHOICE_CHIP_LABELS } from '@/theme/statusChipLabels';
import { dialogStyle } from '@/theme/dialog';
import { fontFamilies } from '@/theme/fonts';
import { useIsWideWeb } from '@/hooks/useWebLayout';
import { useBackDestination } from '@/hooks/useBackDestination';
import type { ReconcileEntry, ReconcileSeries } from '@/domain/reconcileSeries';

export default function SeriesPreviewScreen() {
  const styles = useStyles();
  const colors = useThemeColors();
  // A bare blurb has no box to wash, so it dips. The status chips used to take a 'row' wash from
  // here; AppChip applies its own now, so there is one fewer copy of the convention to keep in step.
  const blurbPress = usePressFeedback('card');
  const { data } = useLocalSearchParams<{ data: string }>();
  const router = useRouter();
  // This screen keeps its wide-web text link (it has no corner action row to fold an exit into),
  // but it had the same hardcoded "Back to library" the Detail screen did — and it is reached
  // only from "For you", so those words were always wrong here. See src/domain/backDestination.ts.
  const back = useBackDestination();
  const insets = useSafeAreaInsets();
  const isWideWeb = useIsWideWeb();
  // Handed the whole already-fetched ReconcileSeries as a route param rather than re-fetching by
  // id — the caller (Recommendations) already has it in memory from building the "For you" list.
  const series: ReconcileSeries = useMemo(() => JSON.parse(data), [data]);

  const [imagePopupEntry, setImagePopupEntry] = useState<EntryImageTarget | null>(null);
  const [infoVisible, setInfoVisible] = useState(false);
  const [synopsis, setSynopsis] = useState<string | null>(null);
  // Distinct from `synopsis != null` because "loaded, and MAL has no summary for this one" is a
  // real outcome that has to read differently from "still fetching" — the blurb below renders
  // nothing at all in that case rather than leaving a permanent skeleton on the banner.
  const [synopsisLoaded, setSynopsisLoaded] = useState(false);
  // Plan 71. The boolean above was written to tell "loaded, and MAL has no summary" from "still
  // fetching" — and it could not, because `getSynopsis` caught every failure and resolved with the
  // same `null`, so the one distinction it exists to make was the one it could not make. The
  // repository throws now; this is where that arrives.
  const [synopsisError, setSynopsisError] = useState<string | null>(null);
  // "Try again" has to move something the effect depends on, and the show has not changed
  // (prd/57 sign-off finding 6).
  const [synopsisAttempt, setSynopsisAttempt] = useState(0);

  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Fetched on mount rather than only when the info button is tapped, because the summary is now
  // part of the page itself — the first thing you want about a show you've never heard of is what
  // it's about. Costs nothing extra: getAnimeDetailCached already holds this row for any show that
  // reached this screen via a recommendation (CLAUDE.md guardrail #3).
  useEffect(() => {
    let cancelled = false;
    getSynopsis(series.rootMalId)
      .then((text) => {
        if (cancelled) return;
        setSynopsis(text);
        setSynopsisLoaded(true);
        // A retry that succeeds has to take the failure line away, not sit beside it.
        setSynopsisError(null);
      })
      .catch((e: unknown) => {
        // A real handler, not a bare `.catch(() => {})` — which `__tests__/writeFailuresReported`
        // fails the build over, on the argument this whole plan makes. `userFacingMessage` carries
        // the offline sentence for the one failure class this path can name, and the fallback for
        // every other one, which `mal-anime-detail` flattens into a 500 of developer text (prd/57
        // finding 3). Same string at all four sites, so one failure reads one way.
        if (!cancelled) setSynopsisError(userFacingMessage(e, "Couldn't load this summary just now."));
      });
    return () => {
      cancelled = true;
    };
  }, [series.rootMalId, synopsisAttempt]);

  /** Re-fetches the summary for this show, dropping the failure while the second attempt is in
   * flight so the blurb and the dialog both go back to their loading state rather than keeping a
   * stale failure on screen. `synopsisLoaded` is deliberately left alone: it means "a fetch has
   * resolved at least once", which a retry does not undo. */
  function retrySynopsis() {
    setSynopsisError(null);
    setSynopsisAttempt((current) => current + 1);
  }

  /** The blurb under the genres line — three lines on the banner, tapping opens the full text.
   * Rendered on both the mobile banner and the wide-web hero, so it lives here rather than being
   * written twice. */
  function SummaryBlurb() {
    // **The failure REPLACES the Pressable below; it is never rendered inside it, and that is a web
    // DOM constraint rather than a layout choice.** `button` is in react-native-web's role ->
    // element map (`modules/AccessibilityUtil/propsToAccessibilityComponent.js`), so that Pressable
    // is a real `<button>` on web, and `InlineLoadFailure` holds a Paper `Button`, which is
    // another — `<button>` inside `<button>` is the one nesting React forbids (prd/57 finding 3).
    //
    // `color` is the hero tint, and the one reason this component takes an override at all: this
    // blurb draws on the gradient banner and on the wide hero, where everything around it is
    // `#fff` and both `textMuted` and `primary` are close to invisible. Same shape `CoverImage`
    // already uses for the same two surfaces — see its `placeholder` prop.
    if (synopsisError) return <InlineLoadFailure message={synopsisError} onRetry={retrySynopsis} color={colors.heroMutedText} />;
    if (!synopsisLoaded || synopsis === null) return null;
    return (
      <Pressable
        onPress={() => setInfoVisible(true)}
        style={({ pressed }) => pressed && blurbPress}
        accessibilityRole="button"
        accessibilityLabel="Read the full summary"
      >
        <Text variant="bodySmall" style={styles.summary} numberOfLines={3}>
          {synopsis}
        </Text>
{/* The blurb was tappable before this and nothing said so, while a separate ⓘ button in the
            header opened the very same dialog — two controls for one action, and the discoverable
            one was the redundant one. The icon is gone and the affordance now sits on the thing it
            acts on.

            Wording is "Read more" because that is what the Detail screen's synopsis already says
            for the same job. It is also the only option that is not wrong on one platform: this
            component renders on both, so "click" would be a lie on a phone and "tap" on a desktop.
            The two screens reveal the text differently — Detail expands in place and can offer
            "Show less", this one opens a dialog and cannot — but the invitation to read it should
            not be two different phrases. */}
        <Text variant="labelSmall" style={styles.summaryHint}>
          Read more
        </Text>
      </Pressable>
    );
  }

  // The same two headed halves the Detail screen this hands off to draws, through the same shared
  // helper (build_plan.md 22c). Before this the list was flat, which on a show with films put a
  // "Movie 1" row *between* Season 2 and Season 3 — the numbering was right and the position was
  // not, and this is the screen where a user has never seen the show's shape before.
  const entryGroups = groupEntriesByKind(series.entries);
  // One heading labels a list it excludes nothing from; see groupEntriesByKind and the Detail
  // screen's identical comparison.
  const showGroupLabels = entryGroups.length > 1;

  /** The full-summary dialog's body, built once and rendered in both registers.
   *
   * It was written twice — once in the wide-web return and once in the phone return — and the two
   * copies were the two sites prd/57 counts as one context. Both printed "No summary available."
   * from a *failed* fetch, which is the defect; a three-way branch written twice is how the next
   * one of these diverges, so it is written here instead. The order matters: a failure is neither
   * "loaded" nor "still loading", so it is asked about first.
   *
   * **Two of these three branches cannot be reached by hand today, and that is measured rather than
   * assumed — it also corrects `prd/57` finding 2.** The PRD's inventory counts the two copies of
   * this body as sites that "print a false sentence" on a failure. They cannot: the only thing that
   * opens this dialog is `SummaryBlurb`'s Pressable (`setInfoVisible(true)`), and that Pressable is
   * not rendered while the summary is null *or* while a failure is held — so a failure and a
   * resolved-but-empty answer both hide the opener, and neither the `InlineLoadFailure` nor the
   * `NO_SUMMARY_MESSAGE` branch here can be shown. The screen had a separate ⓘ button that could
   * reach them, and it was removed as a duplicate control. All three branches are written correctly
   * anyway, because what gates them is one `onPress` on another component that has been added and
   * taken away once already; the reachable version of this defect on this screen is the hero blurb
   * above. Recorded so no reader takes the dead branch for a live one, and so CHECK AC does not
   * send anyone hunting for a sentence they cannot make appear. */
  const synopsisDialogBody = synopsisError ? (
    <InlineLoadFailure message={synopsisError} onRetry={retrySynopsis} />
  ) : !synopsisLoaded ? (
    <ActivityIndicator />
  ) : (
    // Reached only once a fetch has actually resolved, which is the whole of plan 71: this sentence
    // is a claim about the show and MAL genuinely has no synopsis for plenty of them, so it stays —
    // it just stops being what a 429, a timeout or an unreachable network says. One exported string
    // shared with the entry popup, which used to say "No summary available for this one." (q4).
    <Text variant="bodyMedium">{synopsis ?? NO_SUMMARY_MESSAGE}</Text>
  );

  // Picking a status here doesn't edit anything — it's the moment this show actually joins the
  // library. Once it does, this preview no longer applies (there's a real, trackable series now),
  // so replace (not push) hands off straight to its real Detail screen.
  async function pickStatus(choice: AddChoice) {
    if (adding) return;
    setAdding(true);
    try {
      // No picker on this screen — it is a chip row, not the Add dialog, and giving it the
      // picker is its own piece of work. `defaultWatchedMalIds` is what keeps the two surfaces
      // agreeing meanwhile: "Watched" marks every entry here exactly as it does there, it is just
      // not offered the chance to untick any of them.
      // No reasons either, for the same reason there is no picker: this chip row writes the moment
      // it is tapped, with nothing between the tap and the insert to ask a second question in.
      // Dropping a show from here and then saying why means the Detail screen's own drop sheet,
      // which is one tap away on the screen this hands off to.
      const newId = await addDiscoveredSeries(series, choice, defaultWatchedMalIds(choice, series.entries), []);
      router.replace(`/series/${newId}`);
    } catch (e) {
      setAdding(false);
      setAddError(e instanceof Error ? e.message : 'Could not add this show. Please try again.');
    }
  }

  if (isWideWeb) {
    return (
      <WebShell>
      <DetailHeroCard
        coverUrl={series.coverUrl}
        title={series.title}
        statusText={series.rating != null ? `★ ${series.rating.toFixed(2)}` : undefined}
        genres={series.genres.join(' · ')}
        summary={<SummaryBlurb />}
        back={back}
      >
        <View style={styles.webEntriesColumn}>
          {series.entries.length > 0 && (
            <SectionLabel style={styles.webSectionLabel}>Seasons &amp; movies</SectionLabel>
          )}
          {/* The gap lives on this wrapper rather than on the column, so the "Seasons & movies"
              label above keeps its own spacing — two bordered lists with nothing between them
              would read as one list with a stray heading inside it. */}
          <View style={styles.webGroupList}>
          {entryGroups.map((group) => (
            <View key={group.half}>
              {showGroupLabels && <SectionLabel style={styles.webGroupLabel}>{group.label}</SectionLabel>}
              <View style={styles.webEntriesList}>
                {group.items.map((item) => (
                  <PreviewEntryRow
                    key={item.entry.malId}
                    entry={item.entry}
                    kindNumber={item.kindNumber}
                    onOpenInfo={() => setImagePopupEntry(item.entry)}
                  />
                ))}
              </View>
            </View>
          ))}
          </View>
        </View>
        <View style={styles.webStatusColumn}>
          <SectionLabel style={styles.webSectionLabel}>Add as</SectionLabel>
          <View style={styles.webStatusChipList}>
            {/* The same AppChip as the mobile row below, in its `row` variant. This column carried
                its own `minHeight: 42` — a second copy of the Detail screen's, which is how the same
                2dp shortfall came to exist in two files and be reported in one (build_plan.md 30a). */}
            {ADD_STATUS_CHOICES.map((choice) => (
              <AppChip
                key={choice}
                label={ADD_CHOICE_CHIP_LABELS[choice]}
                onPress={() => pickStatus(choice)}
                disabled={adding}
                variant="row"
                style={styles.webStatusChip}
                labelStyle={styles.webStatusChipText}
              />
            ))}
          </View>
          {adding && <ActivityIndicator style={styles.webAddingSpinner} />}
        </View>
      </DetailHeroCard>
      <EntryImageDialog entry={imagePopupEntry} onDismiss={() => setImagePopupEntry(null)} />
      <Portal>
        <Dialog visible={infoVisible} onDismiss={() => setInfoVisible(false)} style={dialogStyle}>
          <Dialog.Title>
            <SeriesTitleText variant="titleLarge">{series.title}</SeriesTitleText>
          </Dialog.Title>
          <Dialog.ScrollArea style={styles.synopsisScrollArea}>
            <ScrollView contentContainerStyle={styles.synopsisContent}>
              {synopsisDialogBody}
            </ScrollView>
          </Dialog.ScrollArea>
        </Dialog>
      </Portal>
      <Snackbar visible={addError !== null} onDismiss={() => setAddError(null)} duration={4000} style={styles.webToast}>
        {addError}
      </Snackbar>
      </WebShell>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient colors={[colors.heroGradientStart, colors.heroGradientEnd]} style={[styles.banner, { paddingTop: insets.top }]}>
        {/* Back only. The ⓘ that sat here opened the same dialog the summary blurb below already
            opens, and the blurb now says so itself — see SummaryBlurb. */}
        <View style={styles.bannerTopRow}>
          {/* `back`, not a bare router.back(): this route is reachable cold (a shared /series/
              preview URL, a reload), and on a cold load there is no history to go back to — the
              exact dead end src/domain/backDestination.ts exists to remove, which the web register
              60 lines above was already using and this one was not. Its label is the destination,
              so the icon finally says where it goes. */}
          <IconButton
            icon="arrow-left"
            iconColor="#fff"
            accessibilityLabel={back.label}
            onPress={back.onPress}
          />
        </View>
        <View style={styles.bannerContent}>
          <CoverImage url={series.coverUrl} width={104} height={148} placeholder="rgba(255,255,255,0.15)" />
          <View style={styles.bannerText}>
            <SeriesTitleText variant="headlineSmall" style={styles.bannerTitle} numberOfLines={3}>
              {series.title}
            </SeriesTitleText>
            {series.rating != null && (
              <View style={styles.ratingPill}>
                <Text variant="labelLarge" style={styles.ratingPillText}>
                  ★ {series.rating.toFixed(2)}
                </Text>
              </View>
            )}
            {series.genres.length > 0 && (
              <Text variant="bodyMedium" style={styles.genres}>
                {series.genres.join(' · ')}
              </Text>
            )}
            <SummaryBlurb />
          </View>
        </View>
      </LinearGradient>

      <Text variant="labelLarge" style={styles.addPrompt}>
        Not in your library — add it as:
      </Text>
      {/* Indicator shown, matching the Detail screen's status row and the Library's filter row:
          this row scrolls and gave no sign of it. Only half of that fix applies here — there is no
          active chip to scroll into view, because nothing is selected yet on an add screen. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        persistentScrollbar
        style={styles.statusChipRow}
        contentContainerStyle={styles.statusChipRowContent}
      >
        {ADD_STATUS_CHOICES.map((choice) => (
          <AppChip
            key={choice}
            label={ADD_CHOICE_CHIP_LABELS[choice]}
            onPress={() => pickStatus(choice)}
            disabled={adding}
          />
        ))}
        {adding && <ActivityIndicator style={styles.addingSpinner} />}
      </ScrollView>

      {series.entries.length > 0 && (
        <View style={styles.sectionLabelRow}>
          <SectionLabel>Seasons &amp; movies</SectionLabel>
        </View>
      )}
      {/* A SectionList rather than the FlatList this was, for the same reason and in the same shape
          as the Detail screen's: the two halves carry their own headings, and the headers don't
          stick because a pinned "Movies" over a handful of unpaginated rows is only ever covering
          one of them. */}
      <SectionList
        style={styles.entryList}
        sections={entryGroups.map((group) => ({ half: group.half, label: group.label, data: group.items }))}
        keyExtractor={({ entry }) => String(entry.malId)}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section }) =>
          showGroupLabels ? <SectionLabel style={styles.groupLabel}>{section.label}</SectionLabel> : null
        }
        renderItem={({ item }) => (
          <PreviewEntryRow entry={item.entry} kindNumber={item.kindNumber} onOpenInfo={() => setImagePopupEntry(item.entry)} />
        )}
      />
      <EntryImageDialog entry={imagePopupEntry} onDismiss={() => setImagePopupEntry(null)} />

      <Portal>
        <Dialog visible={infoVisible} onDismiss={() => setInfoVisible(false)} style={dialogStyle}>
          <Dialog.Title>
            <SeriesTitleText variant="titleLarge">{series.title}</SeriesTitleText>
          </Dialog.Title>
          <Dialog.ScrollArea style={styles.synopsisScrollArea}>
            <ScrollView contentContainerStyle={styles.synopsisContent}>
              {synopsisDialogBody}
            </ScrollView>
          </Dialog.ScrollArea>
        </Dialog>
      </Portal>
      <Snackbar visible={addError !== null} onDismiss={() => setAddError(null)} duration={4000}>
        {addError}
      </Snackbar>
    </View>
  );
}

/** Read-only version of the Detail screen's EntryRow — nothing here is trackable yet, so there's
 * no checkbox or won't-watch control, just what the season/movie is. Tapping the title still opens
 * the info popup, same as the real Detail screen. */
function PreviewEntryRow({ entry, kindNumber, onOpenInfo }: { entry: ReconcileEntry; kindNumber: number; onOpenInfo: () => void }) {
  const styles = useStyles();
  const press = usePressFeedback('row');
  const kindLabel = entryKindLabel(entry.kind, kindNumber);
  // Same correction as the real Detail screen's EntryRow — see the comment there for why the old
  // "doesn't count toward X/Y" was false. Nothing is tracked on this screen yet, so there is no
  // won't-watch case to fold in.
  // `episodeCount <= 0` for the same reason as the real Detail screen's EntryRow — a zero is MAL's
  // missing num_episodes seen through seriesGrouping.ts's `?? 0`, not a season with no episodes,
  // and it matters more here: this screen is where an unaired season is most likely to be looked at.
  const detail =
    entryHalf(entry.kind) === 'movies' || entry.episodeCount <= 0
      ? null
      : `${entry.episodeCount} episode${entry.episodeCount === 1 ? '' : 's'}`;
  const subtitle = detail === null ? kindLabel : `${kindLabel} · ${detail}`;

  // One label carrying the row's facts *and* what pressing does, array-joined.
  //
  // It has to carry the facts because a label on a row **replaces** the announcement its subtree
  // would have made (prd/19-the-track-nobody-hears.md, which exists because three rows' labels
  // silenced a ProgressMeter that was drawing a half-filled track). So labelling this row for its
  // action alone would mute the subtitle and `AiringBadge` below — the same defect, one screen over.
  //
  // The action is in the label rather than in an `accessibilityHint`, which is where the Library's
  // rows and `reconcile.tsx` put theirs, for one reason: `accessibilityHint` is **also** absent from
  // react-native-web's forwarded-prop allowlist, so on web it is dropped and the action would never
  // be announced at all (plan 68 q3 and its sign-off — PRD deleted 2026-11-26, resolves with
  // `git show bd24110:prd/54-the-twins-that-carry-no-label.md`, its final revision).
  //
  // Joined from an array rather than written as a template literal, for the reason `reconcile.tsx`'s
  // label is an array: the airing clause is empty on most rows, and a template would leave a
  // trailing ", " on every one of them.
  const label = [entry.title, subtitle, entry.airingStatus === 'AIRING' ? 'currently airing' : null, 'Cover art and summary']
    .filter(Boolean)
    .join(', ');

  return (
    <Pressable
      style={({ pressed }) => [styles.entryRow, pressed && press]}
      onPress={onOpenInfo}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={styles.entryText}>
        <Text variant="bodyLarge" style={styles.entryTitle} numberOfLines={1}>
          {entry.title}
        </Text>
        <Text variant="bodySmall" style={styles.entrySubtitle}>
          {subtitle}
        </Text>
      </View>
      {entry.airingStatus === 'AIRING' && <AiringBadge />}
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  container: { flex: 1, backgroundColor: colors.background },
  banner: { paddingBottom: spacing.xl, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  bannerTopRow: { flexDirection: 'row', justifyContent: 'space-between' },
  bannerContent: { flexDirection: 'row', gap: spacing.lg, paddingHorizontal: spacing.lg },
  bannerText: { flex: 1, gap: spacing.sm, paddingTop: spacing.xs },
  bannerTitle: { color: '#fff' },
  ratingPill: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: radii.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  ratingPillText: { color: '#fff', fontFamily: fontFamilies.bodyBold },
  genres: { color: colors.heroMutedText },
  // Sits on the blue banner, so it takes the same pale tint the genres line does rather than a grey
  // (which goes muddy on colour). A hair tighter than the default line height: three lines of body
  // text is already a lot of banner, and this has to leave the cover art room to breathe.
  summary: { color: colors.heroMutedText, lineHeight: 18 },
  // Matches the Detail screen's synopsisToggle in role, not in colour: that one sits on the page
  // background where colors.primary reads as a link, this one sits on the hero gradient where it
  // would not. Same weight and spacing, a colour that works on the gradient.
  summaryHint: { color: '#fff', opacity: 0.9, fontFamily: fontFamilies.bodyBold, marginTop: spacing.xs },
  addPrompt: { color: colors.textMuted, paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  // These chips commit an add *and* navigate away, so a mis-tap is the most expensive one in the
  // app. They are AppChips, which carry their own 48dp floor; this number only stops the horizontal
  // ScrollView from being squeezed to a sliver by a tall sibling list.
  //
  // The mechanism that used to live here is now in AppChip's header, where it can only be got wrong
  // once: a Paper MD3 Chip sized to its label (~32dp) and grew to its row only through the content
  // container's cross-axis stretch, which any `alignItems` on the path silently cancelled. A bare
  // Pressable has no such dependency, so this row's content container is free to align how it likes.
  statusChipRow: { marginTop: spacing.sm, flexGrow: 0, flexShrink: 0, minHeight: minTouchTarget },
  entryList: { flex: 1 },
  statusChipRowContent: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  addingSpinner: { marginLeft: spacing.sm },
  sectionLabelRow: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  entryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 60, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  entryText: { flex: 1 },
  entryTitle: { color: colors.textPrimary },
  entrySubtitle: { color: colors.textFaint, marginTop: 2 },
  synopsisScrollArea: { maxHeight: 360 },
  synopsisContent: { paddingVertical: spacing.sm },

  // --- Wide web ---
  webEntriesColumn: { flex: 1, minWidth: 0 },
  webSectionLabel: { marginBottom: 12 },
  webGroupList: { gap: spacing.md },
  webGroupLabel: { marginBottom: 6 },
  groupLabel: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.xs },
  webEntriesList: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, overflow: 'hidden' },
  webStatusColumn: { width: 240, flexShrink: 0 },
  webStatusChipList: { gap: 7, marginTop: 12 },
  // Shape only; see the identical pair on app/series/[id].tsx, which this column matches by design.
  webStatusChip: { paddingHorizontal: 16, borderRadius: radii.md - 1 },
  webStatusChipText: { fontSize: 13.5 },
  webAddingSpinner: { marginTop: 12 },
  webToast: { alignSelf: 'center', borderRadius: radii.lg, backgroundColor: colors.primaryDark },
}));
