// Shared poster tile — cover art + title + a short "3 seasons · 2 films · Fall 2024" subtitle.
// Used by both Discover (Phase 4) and Recommendations (Phase 6), which both show grids/rows of
// prospective ReconcileSeries the user can tap to add.
//
// The subtitle leads with the series' shape rather than its media type: "TV" was the least
// informative thing on the tile (a season count already implies it), while how many seasons and
// films the show actually is — the thing the grouping worked out and MAL's own list can't tell you
// — wasn't shown at all. See seriesShapeLabel.
import { Pressable, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
import { seriesShapeLabel } from '@/domain/seriesShape';
import { CoverImage } from './CoverImage';
import { SeriesTitleText } from './SeriesTitleText';
import { depth } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';

export function PosterTile({ series, onPress }: { series: ReconcileSeries; onPress: () => void }) {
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
      accessibilityLabel={[series.title, subtitle, 'adds it to your library'].filter(Boolean).join(', ')}
      {...hoverHandlers}
    >
      <CoverImage url={series.coverUrl} width={110} height={156} style={styles.tileCover} />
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
  tileCover: depth(colors.shadows.md),
  tileTitle: { marginTop: 4 },
  tileSubtitle: { color: colors.textMuted },
}));
