// Extracted from `app/(tabs)/index.tsx` by plan 97 step 3 (`prd/97` q1 (a), 2026-12-27), which put
// single-screen components under `src/components/<screen>/` rather than flat in `src/components/`:
// nothing can sit beside a route file, every file under `app/` being a route.
import { Pressable, View } from 'react-native';
import { Text } from 'react-native-paper';
import { CoverImage } from '@/components/CoverImage';
import { ProgressMeter } from '@/components/ProgressMeter';
import { SeriesTitleText } from '@/components/SeriesTitleText';
import { entryProgress, hasVisibleNewSeasonAlert, type Series } from '@/domain/series';
import { meterAnnouncement, scopedProgressHalves } from '@/domain/progressMeter';
import { type CountScope } from '@/domain/seriesStatus';
import { statusLabel } from '@/domain/statusLabel';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { depth, radii, spacing } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { statusDotColor } from '@/theme/statusColors';
import { makeStyles } from '@/theme/useTheme';

/** The card's design width, exported because two places need the same number and only one of them
 * is a style: `gridCard`/`gridCardFlexible` below, and `app/(tabs)/index.tsx`'s column-count
 * arithmetic (`gridColumnsForCards`). The card owns its own width; the grid *container* owns the
 * gutter, the padding and the scrollbar allowance, which stay with the screen that draws it. */
export const GRID_CARD_WIDTH = 184;

export /** Wide-web poster-card grid tile — cover, title, status dot + label, matching the design doc's
 * Library grid card. Same data/onPress as SeriesRow above, just a different shape.
 *
 * `flexible` picks which of the two width styles the card wears, and it has to be told rather than
 * worked out here: at one column FlatList gives a cell no row wrapper at all, so the card's parent
 * is laid out in `column` direction, where a flexGrow would stretch the card's *height* down the
 * page instead of its width across one. */
function LibraryGridCard({
  series,
  scope,
  onPress,
  onLongPress,
  flexible,
}: {
  series: Series;
  /** The COUNT lens as it applies right now — see SeriesRow. */
  scope: CountScope;
  onPress: () => void;
  onLongPress: () => void;
  flexible: boolean;
}) {
  const styles = useStyles();
  const isNew = hasVisibleNewSeasonAlert(series);
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('card');
  const halves = scopedProgressHalves(entryProgress(series.entries), scope);
  return (
    <Pressable
      style={({ pressed }) => [flexible ? styles.gridCardFlexible : styles.gridCard, hovered && styles.gridCardHovered, pressed && press]}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={500}
      // **The action is in the LABEL, not in an `accessibilityHint`, which is what this was until
      // 2026-11-26.** `accessibilityHint` is absent from react-native-web's forwarded-prop
      // allowlist, exactly as `accessibilityState` is, so on web the hint was dropped and the
      // long-press affordance — the only place in the app it is ever stated — was announced
      // nowhere. The precedent is `preview.tsx`'s own row, which put its action clause in the label
      // for this reason four days earlier, and which `__tests__/announcedControls.test.ts` pins
      // with a negative assertion.
      //
      // **Shortened from "Opens the series. Long press to remove it from your library." to four
      // words, and the shortening is the point rather than a tidy-up.** A hint is announced late
      // and often optionally; a label is the control's *name*, read on every focus. This row
      // already carries title, status, progress and sometimes "New season available", and a user
      // arrows past fifty of them — so folding ten words of instruction in verbatim would be a real
      // native regression. "Opens the series" is already implied by `role="button"` on a row named
      // for the series, so the clause carries only what is not obvious (`prd/56` q4(a)).
      accessibilityRole="button"
      // The status, the progress track and the new-season badge are all visual; spelling them into
      // the label is what makes the card say the same thing to a screen reader that it says on
      // screen. The track's own counts come from `meterAnnouncement` for the reason given on the
      // list row above — same function, same position, same '' when there is nothing to add.
      accessibilityLabel={[
        series.title,
        statusLabel(series.status),
        meterAnnouncement(series.status, halves),
        isNew ? 'New season available' : null,
        // Character for character the list row's clause, per `prd/56` edge case 7: the same
        // gesture does the same thing on both surfaces, and two wordings for one gesture is how a
        // user learns to distrust the announcement.
        'long press to remove',
      ]
        .filter(Boolean)
        .join(', ')}
      {...hoverHandlers}
    >
      <View style={styles.gridCoverWrap}>
        <CoverImage url={series.coverUrl} width="100%" height="100%" radius={0} />
        {isNew && (
          // Hidden for the same reason as the list row's badge twenty lines up, and from the same
          // flag: this card's own accessibilityLabel already ends "New season available", so the
          // badge would announce the string twice. **This site carried NO hiding at all** — not
          // the pair the Chip wrote, not anything — so unlike its twin this is a behaviour change
          // on native as well as on web (plan 78, `prd/64` finding 6 and q4). Two Library surfaces
          // drew the same flag with the same warrant and only one of them acted on it.
          // `View.js`:71-76 is the native mapping; react-native-web's allowlist is the web half.
          <View style={styles.gridNewBadge} aria-hidden={true}>
            {/* maxFontSizeMultiplier is a visual guard on a badge that cannot grow, and has
                nothing to do with the hiding above it. */}
            <Text style={styles.gridNewBadgeText} maxFontSizeMultiplier={1.3}>
              New season!
            </Text>
          </View>
        )}
      </View>
      {/* Two lines, which is what PosterTile and WebPosterCard already give a poster title. At
          fontSize 14.5 in a 184px card one line is roughly 22 characters, so most real titles
          ellipsized on the one screen whose job is recognising your own library. The children here
          are in normal flow with no fixed height, and `gridCoverWrap`'s aspectRatio is unaffected,
          so the second line costs one line of card height and nothing else. */}
      <SeriesTitleText numberOfLines={2} style={styles.gridCardTitle}>
        {series.title}
      </SeriesTitleText>
      <View style={styles.statusRow}>
        <View style={[styles.statusDot, { backgroundColor: statusDotColor(series.status.kind) }]} />
        <Text style={styles.gridCardStatus}>{statusLabel(series.status)}</Text>
      </View>
      <ProgressMeter halves={halves} color={statusDotColor(series.status.kind)} style={styles.gridCardMeter} />
    </Pressable>
  );
}

// This component's own styles, not a slice of the screen's (`prd/97` q4 (a)): a component that
// moves out of a route file takes its keys with it, so neither side carries the other's.
// `statusRow` and `statusDot` are also defined by `SeriesRow.tsx` next door — see its own note.
const useStyles = makeStyles((colors) => ({
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  // The one-column fallback: a fixed card, since there is no row to share slack with.
  gridCard: { width: GRID_CARD_WIDTH },
  // Every wider case: the cards divide the row between them, capped at the design's 184 so a short
  // last row leaves a gutter instead of stretching into banners, and shrinkable so a count one too
  // high costs a few pixels a card rather than a wrap. minWidth:0 because the title text would
  // otherwise hold each card open at its min-content width and defeat the shrink.
  gridCardFlexible: { flexGrow: 1, flexShrink: 1, flexBasis: 0, maxWidth: GRID_CARD_WIDTH, minWidth: 0 },
  // Opacity dip on hover rather than a background wash — this precedent comes straight from the
  // approved design mockup (poster-grid cards there use style-hover="opacity:.92"); a wash would
  // mean padding the card, which shifts the cover art off its exact 184px spec.
  gridCardHovered: { opacity: 0.92 },
  // The shadow goes on the cover wrapper, not the card: the card is a transparent column with the
  // title below it, so a shadow there would outline the text block too. Shadowing the artwork is
  // what makes a poster grid read as objects on a surface.
  gridCoverWrap: { aspectRatio: 3 / 4, borderRadius: radii.lg, backgroundColor: colors.coverPlaceholder, overflow: 'hidden', ...depth(colors.shadows.md) },
  gridNewBadge: { position: 'absolute', top: 10, left: 10, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 6, backgroundColor: colors.primary },
  // 10px is already at the platform floor, so this one caps its scaling rather than growing: it's a
  // short overlay badge sitting on cover art, and it has nowhere to grow into. The card's
  // accessibilityLabel carries the same information for anyone who needs the text larger.
  // Wording matches the mobile row's chip ("New season!") rather than an all-caps variant — the
  // same nudge shouldn't be phrased two ways depending on which layout you happen to be looking at.
  gridNewBadgeText: { fontFamily: fontFamilies.bodyBold, fontSize: 10, letterSpacing: 0.4, color: colors.onPrimary },
  gridCardTitle: { fontSize: 14.5, marginTop: 11, color: colors.textPrimary },
  gridCardStatus: { fontFamily: fontFamilies.bodySemiBold, fontSize: 12.5, color: colors.textMuted },
  // The card is a plain column with no gap of its own (the title sets its own marginTop), so the
  // meter buys its own breathing room the same way.
  gridCardMeter: { marginTop: 7 },
}));
