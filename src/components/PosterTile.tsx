// Shared poster tile — cover art + title + a short "3 seasons · 2 films · Fall 2024" subtitle.
// **Every render site is in `app/(tabs)/discover.tsx`** — the horizontal section preview rows, the
// all-tracked-matches grid and the main results grid — all three showing prospective
// ReconcileSeries the user can tap to add. **Recommendations does NOT use this component**, and
// never has: `app/(tabs)/recommend.tsx` draws its own cards, which on wide web is the shared
// `WebPosterCard` (a local `WebRecCard` until plan 101 step 2 moved it out), and neither imports
// nor renders this one. The header claimed it did until plan 101 step 1
// corrected it on 2026-12-28, and the claim was false in the very commit that wrote both files
// (`63c771e`, checked: that revision of `recommend.tsx` contains the string zero times) — the class
// of false mechanism claim `CLAUDE.md` names as the one no test can see, and load-bearing, because
// a session reading it priced a change here as reaching two screens when it reaches one.
//
// **Plan 101 q4 (a) narrows it further, and that has NOT landed yet:** once that plan's step 4
// gives Discover's two grids the shared `WebPosterCard`, this tile serves the horizontal section
// rows alone. That is where its FIXED width is the whole point — flex distributes along a
// horizontal scroller's own axis, so a width-flexible tile collapses those rows.
//
// The subtitle leads with the series' shape rather than its media type: "TV" was the least
// informative thing on the tile (a season count already implies it), while how many seasons and
// films the show actually is — the thing the grouping worked out and MAL's own list can't tell you
// — wasn't shown at all. See seriesShapeLabel.
//
// **Two variants since plan 82 (prd/82 q1(a)): addable, and already in your library.** A tracked
// tile carries a badge and opens the series page instead of the add dialog. It is **badged, not
// dimmed**, deliberately: a dimmed control conventionally means "you cannot press this", which is
// the opposite of the truth here — the whole point of the variant is that it IS pressable, to
// somewhere else. The caller supplies both the badge and the action clause, because this component
// has no idea which grid it is in.
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
import { seriesShapeLabel } from '@/domain/seriesShape';
import { CoverImage } from './CoverImage';
import { SeriesTitleText } from './SeriesTitleText';
import { depth } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';

export function PosterTile({
  series,
  onPress,
  badge,
  actionLabel = 'adds it to your library',
}: {
  series: ReconcileSeries;
  onPress: () => void;
  /** Short marker drawn over the cover, e.g. "In your library". Omitted for an addable tile. */
  badge?: string;
  /**
   * The clause the accessibility label ends with, naming what pressing does. It used to be the
   * hardcoded string that is now this parameter's default — which was correct for every caller
   * until a tile could lead somewhere other than the add dialog, at which point a tracked tile
   * would have announced that it adds a show the user already owns.
   */
  actionLabel?: string;
}) {
  const styles = useStyles();
  const subtitle = [seriesShapeLabel(series), series.seasonLabel].filter(Boolean).join(' · ');
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('card');

  return (
    <Pressable
      style={({ pressed }) => [styles.tile, hovered && styles.tileHovered, pressed && press]}
      onPress={onPress}
      accessibilityRole="button"
      // An array join, not the ternary template this was: the action clause moved out of an
      // `accessibilityHint` on 2026-11-26 (dropped by react-native-web's forwarded-prop allowlist,
      // so it announced nothing on web), and with three parts of which one is optional, the
      // ternary would have had to become a nested one. `.filter(Boolean)` is the form `prd/19`
      // settled on for exactly the trailing-comma reason the old ternary existed to avoid.
      accessibilityLabel={[series.title, subtitle, badge, actionLabel].filter(Boolean).join(', ')}
      {...hoverHandlers}
    >
      {/* The badge is positioned over the cover rather than added below the subtitle, so a tracked
          tile is exactly as tall as an addable one and the grid's rows stay aligned. */}
      <View style={styles.coverWrap}>
        <CoverImage url={series.coverUrl} width={110} height={156} style={styles.tileCover} />
        {badge ? (
          // Decoration for a screen reader: the Pressable's own accessibilityLabel already includes
          // this text, so announcing it again would just repeat. `aria-hidden` is the one spelling
          // both platforms read — React Native maps it onto its two native props and
          // react-native-web forwards it where neither of those survives its allowlist (plan 78,
          // prd/64 q2, the same reason the Library's new-season chip is marked this way).
          <View style={styles.badge} aria-hidden={true}>
            <Text variant="bodySmall" style={styles.badgeText} numberOfLines={1}>
              {badge}
            </Text>
          </View>
        ) : null}
      </View>
      <SeriesTitleText variant="bodyMedium" numberOfLines={2} style={styles.tileTitle}>
        {series.title}
      </SeriesTitleText>
      <Text variant="bodySmall" numberOfLines={1} style={styles.tileSubtitle}>
        {subtitle}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  tile: { width: 110, margin: 4 },
  // Same opacity-dip precedent as Library's grid card (see index.tsx) — a hover wash would mean
  // padding the tile, which shifts the cover off its exact 110px spec.
  tileHovered: { opacity: 0.92 },
  coverWrap: { width: 110, height: 156 },
  tileCover: depth(colors.shadows.md),
  // Solid `primary` with `onPrimary` text, not a tint: the badge sits on cover art of unknown
  // colour, so a translucent fill has no predictable contrast behind it. That pair is already
  // asserted at >= 4.5 by `__tests__/themeContrast.test.ts` (it is AppChip's selected tone) and
  // measures 5.30:1, so it is a known-good pair rather than a new one to re-derive.
  badge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  badgeText: { color: colors.onPrimary, fontSize: 10, lineHeight: 13, textAlign: 'center' },
  tileTitle: { marginTop: 4 },
  tileSubtitle: { color: colors.textMuted },
}));
