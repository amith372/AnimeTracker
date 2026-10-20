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
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActivityIndicator, Chip, Dialog, IconButton, Portal, Snackbar, Text } from 'react-native-paper';
import { addDiscoveredSeries } from '@/repositories/DiscoverRepository';
import { getSynopsis } from '@/repositories/SynopsisRepository';
import { ADD_STATUS_CHOICES, type AddChoice } from '@/domain/statusLabel';
import { defaultWatchedMalIds } from '@/domain/addChoice';
import { entryKindLabel, numberEntriesByKind } from '@/domain/series';
import { AiringBadge } from '@/components/AiringBadge';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { EntryImageDialog, type EntryImageTarget } from '@/components/EntryImageDialog';
import { DetailHeroCard } from '@/components/web/DetailHeroCard';
import { WebShell } from '@/components/web/WebShell';
import { radii, spacing } from '@/theme/colors';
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

  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  // Fetched on mount rather than only when the info button is tapped, because the summary is now
  // part of the page itself — the first thing you want about a show you've never heard of is what
  // it's about. Costs nothing extra: getAnimeDetailCached already holds this row for any show that
  // reached this screen via a recommendation (CLAUDE.md guardrail #3).
  useEffect(() => {
    let cancelled = false;
    getSynopsis(series.rootMalId).then((text) => {
      if (cancelled) return;
      setSynopsis(text);
      setSynopsisLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [series.rootMalId]);

  /** The blurb under the genres line — three lines on the banner, tapping opens the full text.
   * Rendered on both the mobile banner and the wide-web hero, so it lives here rather than being
   * written twice. */
  function SummaryBlurb() {
    if (!synopsisLoaded || synopsis === null) return null;
    return (
      <Pressable onPress={() => setInfoVisible(true)} accessibilityRole="button" accessibilityLabel="Read the full summary">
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
      // No reason either, for the same reason there is no picker: this chip row writes the moment
      // it is tapped, with nothing between the tap and the insert to ask a second question in.
      // Dropping a show from here and then saying why means the Detail screen's own drop sheet,
      // which is one tap away on the screen this hands off to.
      const newId = await addDiscoveredSeries(series, choice, defaultWatchedMalIds(choice, series.entries), null);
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
          {series.entries.length > 0 && <Text style={styles.webSectionLabel}>SEASONS &amp; MOVIES</Text>}
          <View style={styles.webEntriesList}>
            {numberEntriesByKind(series.entries).map((item) => (
              <PreviewEntryRow
                key={item.entry.malId}
                entry={item.entry}
                kindNumber={item.kindNumber}
                onOpenInfo={() => setImagePopupEntry(item.entry)}
              />
            ))}
          </View>
        </View>
        <View style={styles.webStatusColumn}>
          <Text style={styles.webSectionLabel}>ADD AS</Text>
          <View style={styles.webStatusChipList}>
            {ADD_STATUS_CHOICES.map((choice) => (
              <Pressable key={choice} disabled={adding} onPress={() => pickStatus(choice)} style={styles.webStatusChip}>
                <Text style={styles.webStatusChipText}>{ADD_CHOICE_CHIP_LABELS[choice]}</Text>
              </Pressable>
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
              {!synopsisLoaded ? <ActivityIndicator /> : <Text variant="bodyMedium">{synopsis ?? 'No summary available.'}</Text>}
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
          <IconButton icon="arrow-left" iconColor="#fff" onPress={() => router.back()} />
        </View>
        <View style={styles.bannerContent}>
          <Image source={series.coverUrl ?? undefined} style={styles.cover} contentFit="cover" />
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusChipRow} contentContainerStyle={styles.statusChipRowContent}>
        {ADD_STATUS_CHOICES.map((choice) => (
          <Chip
            key={choice}
            disabled={adding}
            onPress={() => pickStatus(choice)}
            style={styles.statusChip}
            textStyle={styles.statusChipText}
          >
            {ADD_CHOICE_CHIP_LABELS[choice]}
          </Chip>
        ))}
        {adding && <ActivityIndicator style={styles.addingSpinner} />}
      </ScrollView>

      {series.entries.length > 0 && (
        <View style={styles.sectionLabelRow}>
          <Text variant="labelLarge" style={styles.sectionLabel}>
            SEASONS &amp; MOVIES
          </Text>
        </View>
      )}
      <FlatList
        style={styles.entryList}
        data={numberEntriesByKind(series.entries)}
        keyExtractor={({ entry }) => String(entry.malId)}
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
              {!synopsisLoaded ? (
                <ActivityIndicator />
              ) : (
                <Text variant="bodyMedium">{synopsis ?? 'No summary available.'}</Text>
              )}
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
  const kindLabel = entryKindLabel(entry.kind, kindNumber);
  // Same correction as the real Detail screen's EntryRow — see the comment there for why the old
  // "doesn't count toward X/Y" was false. Nothing is tracked on this screen yet, so there is no
  // won't-watch case to fold in.
  const detail = entry.kind === 'MOVIE' ? null : `${entry.episodeCount} episode${entry.episodeCount === 1 ? '' : 's'}`;
  const subtitle = detail === null ? kindLabel : `${kindLabel} · ${detail}`;

  return (
    <Pressable style={styles.entryRow} onPress={onOpenInfo}>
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
  cover: { width: 104, height: 148, borderRadius: radii.lg, backgroundColor: 'rgba(255,255,255,0.15)' },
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
  statusChipRow: { marginTop: spacing.sm, flexGrow: 0, flexShrink: 0, minHeight: 34 },
  entryList: { flex: 1 },
  statusChipRowContent: { paddingHorizontal: spacing.lg, gap: spacing.sm, alignItems: 'center' },
  statusChip: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  statusChipText: { fontFamily: fontFamilies.bodySemiBold, color: colors.textMuted },
  addingSpinner: { marginLeft: spacing.sm },
  sectionLabelRow: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  sectionLabel: { color: colors.textFaint, letterSpacing: 1 },
  entryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 60, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.border },
  entryText: { flex: 1 },
  entryTitle: { color: colors.textPrimary },
  entrySubtitle: { color: colors.textFaint, marginTop: 2 },
  synopsisScrollArea: { maxHeight: 360 },
  synopsisContent: { paddingVertical: spacing.sm },

  // --- Wide web ---
  webEntriesColumn: { flex: 1, minWidth: 0 },
  webSectionLabel: { fontFamily: fontFamilies.bodySemiBold, fontSize: 11.5, letterSpacing: 1.4, color: colors.textFaint, marginBottom: 12 },
  webEntriesList: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, overflow: 'hidden' },
  webStatusColumn: { width: 240, flexShrink: 0 },
  webStatusChipList: { gap: 7, marginTop: 12 },
  webStatusChip: { minHeight: 42, justifyContent: 'center', paddingHorizontal: 16, borderRadius: radii.md - 1, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  webStatusChipText: { fontFamily: fontFamilies.bodySemiBold, fontSize: 13.5, color: colors.textMuted },
  webAddingSpinner: { marginTop: 12 },
  webToast: { alignSelf: 'center', borderRadius: radii.lg, backgroundColor: colors.primaryDark },
}));
