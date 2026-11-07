// Wide-web Series Detail / Preview hero — the "AnimeTracker Web" design doc's single rounded card
// (gradient cover/title/status header on top, a two-column body below) instead of the mobile
// edge-to-edge gradient banner. Shared by app/series/[id].tsx and app/series/preview.tsx, which
// both already have this exact shape (cover + title + status pill + genres + a right-side action
// button) on mobile — this is a pure layout/visual wrapper, it owns no data or write logic itself.
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CoverImage } from '../CoverImage';
import { depth, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { fontFamilies } from '@/theme/fonts';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import type { BackDestination } from '@/domain/backDestination';

export function DetailHeroCard({
  coverUrl,
  title,
  statusText,
  statusColor,
  genres,
  summary,
  figures,
  topRight,
  back,
  children,
}: {
  coverUrl: string | null | undefined;
  title: string;
  /** Status pill text — omitted entirely for the not-yet-tracked preview screen. */
  statusText?: string;
  /** The status's own hue, from statusDotColor. Omitted by the preview screen, whose pill shows a
   * MAL rating rather than a watch-status, so there is no status for a dot to mean. */
  statusColor?: string;
  genres: string;
  /**
   * Optional blurb rendered under the genres line. **Only the Preview screen passes one** — and the
   * reason given here until 2026-10-22 ("on the real Detail screen you already know the show, so a
   * plot summary there is filler") described a decision that screen had reversed: `[id].tsx` does
   * render the synopsis, 40px lower, in a narrower column, clipped to three lines. It is left out
   * of the hero there because the hero is not where that screen's question is, not because the
   * screen has no synopsis — see `figures` below for what fills the slot instead.
   */
  summary?: ReactNode;
  /**
   * The rollup — the counts phrase and the progress meter — rendered under the genres line, where
   * Detail passes it and Preview does not (a show not in the library has no progress to report).
   *
   * This slot was ~70% empty on wide Detail: a 1040x273 card spending its height on a title, a
   * pill and three genre words while the screen's actual question (how far along the series is,
   * and which entry is next) sat below the fold at y ~460. Filled with the figures rather than
   * with the synopsis deliberately (DESIGN.md § "Progress — two forms, and which is which" ends
   * on the same decision): the synopsis is body copy and would have to be drawn in
   * `heroMutedText`, which measures 3.53-4.05:1 and is out of scope per `ignore.md` — the
   * figures are white and are what the screen is about.
   */
  figures?: ReactNode;
  /** Heart (Detail) or info (Preview) button, rendered top-right of the gradient header. */
  topRight?: ReactNode;
  /**
   * The "‹ Back to …" text link above the card, from `useBackDestination()` so its words name
   * where back actually goes rather than always saying "library" (build_plan.md plan 17).
   *
   * Optional because Series Detail no longer passes one: its exit moved into the gradient header's
   * corner alongside the heart and the bin, icon-only, with the destination in that button's
   * caption (plan 11). The Preview screen still uses the link — it has no corner action row to
   * join, and it is the only words on that screen.
   */
  back?: BackDestination;
  /** The two-column body (entries list + status/action column) rendered below the header. */
  children: ReactNode;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const [backHovered, backHoverHandlers] = useHover();
  const press = usePressFeedback('card');
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
      {back && (
        <Pressable
          onPress={back.onPress}
          {...backHoverHandlers}
          accessibilityRole="button"
          accessibilityLabel={back.label}
          style={({ pressed }) => [styles.backLink, pressed && press]}
        >
          <Text style={[styles.backLinkText, backHovered && styles.backLinkTextHovered]}>‹ {back.label}</Text>
        </Pressable>
      )}
      <View style={styles.card}>
        <LinearGradient colors={[colors.heroGradientStart, colors.heroGradientEnd]} style={styles.header}>
          <View style={styles.headerTopRow}>{topRight}</View>
          <View style={styles.headerContent}>
            <CoverImage url={coverUrl} width={150} height={214} placeholder="rgba(255,255,255,0.15)" />
            <View style={styles.headerText}>
              <Text style={styles.title} numberOfLines={3}>
                {title}
              </Text>
              {statusText != null && (
                <View style={styles.statusPill}>
                  {/* The dot only renders when it can carry a real status hue. A fixed pale blue
                      stood here for every one of the six statuses, which made the system's
                      signature component say nothing on the one screen that is entirely about
                      status — and sat close enough to Sky Blue (Watched X/Y) to actively mislead. */}
                  {statusColor != null && <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
                  }
                  <Text style={styles.statusPillText}>{statusText}</Text>
                </View>
              )}
              {genres.length > 0 && <Text style={styles.genres}>{genres}</Text>}
              {summary}
              {figures}
            </View>
          </View>
        </LinearGradient>
        <View style={styles.body}>{children}</View>
      </View>
    </ScrollView>
  );
}

const CARD_MAX_WIDTH = 1040;

const useStyles = makeStyles((colors) => ({
  page: { flex: 1, backgroundColor: colors.background },
  pageContent: { alignItems: 'center', paddingHorizontal: 32, paddingVertical: 24 },
  backLink: { alignSelf: 'flex-start', width: '100%', maxWidth: CARD_MAX_WIDTH, marginBottom: spacing.md },
  backLinkText: { fontFamily: fontFamilies.bodySemiBold, fontSize: 13.5, color: colors.primary },
  backLinkTextHovered: { color: colors.heroGradientEnd },
  card: { width: '100%', maxWidth: CARD_MAX_WIDTH, borderRadius: radii.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.shadows.lg.ground, ...depth(colors.shadows.lg) },
  header: { flexDirection: 'row', gap: 26, padding: 30 },
  // zIndex is load-bearing, not decoration. react-native-web gives every View `position: relative`,
  // which makes the sibling headerContent below a *positioned* element too — so with both at
  // z-index auto, paint order falls back to DOM order and headerContent, which comes later and is
  // `flex: 1` across the whole header, drew on top of these buttons. They stayed visible (it has no
  // background) but stopped receiving clicks: the heart was dead outright, and the trash button
  // only worked in the ~16px strip past headerContent's right padding. Found 2026-10-14, after the
  // heart had been silently unusable long enough to leave the recommendation ranking with no
  // `liked` signal at all.
  headerTopRow: { position: 'absolute', top: 14, right: 14, flexDirection: 'row', zIndex: 1 },
  headerContent: { flexDirection: 'row', gap: 26, flex: 1 },
  headerText: { flex: 1, minWidth: 0, paddingTop: 6, gap: 12 },
  title: { fontFamily: fontFamilies.webSerifBold, fontSize: 28, lineHeight: 34, color: '#fff' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 9, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: radii.sm, paddingHorizontal: 14, paddingVertical: 8 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusPillText: { fontFamily: fontFamilies.bodyBold, fontSize: 13, color: '#fff' },
  genres: { fontFamily: fontFamilies.bodyRegular, fontSize: 13.5, lineHeight: 22, color: colors.heroMutedText },
  body: { flexDirection: 'row', gap: 36, padding: 34, alignItems: 'flex-start' },
}));
