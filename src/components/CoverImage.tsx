// The one way the app draws cover art.
//
// Thirteen screens drew a poster with `expo-image` directly, and between them they carried four
// corner radii with no relationship to the cover's size, one raw literal `8`, three different
// placeholder colours and no `transition` at all — so every cover hard-cut from its placeholder
// to the artwork the instant it decoded. That is the same object rendered as several objects.
// This component is where those four decisions are made once:
//
//   - the radius comes from `coverRadius(width)` (see src/theme/colors.ts) unless a caller
//     overrides it, which only two kinds of site may: one clipped by its parent (radius 0) and
//     one inset in a rounded container, where concentricity — outer radius minus the inset —
//     beats the width rule;
//   - the ground under a loading or missing cover is the warm `coverPlaceholder` token, except on
//     the gradient hero banners, which tint their own (the token's comment says so) and pass
//     `placeholder`;
//   - `transition` crossfades from that ground to the artwork, so a cover arriving mid-scroll
//     fades in rather than snapping. A cover that never loads simply stays on the ground.
import { Image } from 'expo-image';
import type { DimensionValue, StyleProp } from 'react-native';
import type { ImageStyle } from 'expo-image';
import { coverRadius } from '@/theme/colors';
import { useThemeColors } from '@/theme/useTheme';

// 180ms: long enough to read as a fade rather than a cut, short enough that a fast scroll doesn't
// leave a column of half-faded posters behind it.
const COVER_TRANSITION_MS = 180;

type CoverImageProps = {
  /** The MAL cover URL. Null/undefined draws the placeholder ground and nothing else. */
  url?: string | null;
  width: DimensionValue;
  height: DimensionValue;
  /**
   * Overrides the width rule. Only for a cover whose parent already clips it (pass 0) or one inset
   * in a rounded container (pass outer − inset). A non-numeric `width` has no rule to apply, so
   * those sites must pass this.
   */
  radius?: number;
  /** The gradient hero banners' own cover ground — see the file comment. */
  placeholder?: string;
  style?: StyleProp<ImageStyle>;
};

export function CoverImage({ url, width, height, radius, placeholder, style }: CoverImageProps) {
  const colors = useThemeColors();
  const borderRadius = radius ?? (typeof width === 'number' ? coverRadius(width) : 0);
  return (
    <Image
      source={url ?? undefined}
      contentFit="cover"
      transition={COVER_TRANSITION_MS}
      style={[
        { width, height, borderRadius, backgroundColor: placeholder ?? colors.coverPlaceholder },
        style,
      ]}
    />
  );
}
