// The wide-web poster card: cover, title, one meta line, one genre line.
//
// **Where it came from, and why it is here rather than in a screen folder.** It was
// `WebRecCard`, a local `function` inside `app/(tabs)/recommend.tsx`, serving Catch up and
// "For you" and exported to nobody. Plan 101 moved it out (q1 (a) / q3 (a), 2026-12-28) so
// Discover's wide-web grids can draw the same card the user was pointing at when they asked for
// *"the same layout as the for you"*. Plan 97's convention puts a single-screen component under
// `src/components/<screen>/`; a card drawn by two screens is not single-screen, so it goes flat
// here. It is not called a tile: `PosterTile` is the fixed-width 110px tile that still serves
// Discover's horizontal section rows, and two things called a tile would be worse than the
// problem.
//
// A plain Pressable, not Paper's Card. It was a Card with its own surface cancelled out
// (`backgroundColor:'transparent', elevation:0, shadowOpacity:0`) — a component used as a View with
// its defining features switched off — and padding set on it never reached the text, because Paper
// nests the children in its own ripple container. That's what left every show name flush against
// the card edge through two attempted fixes.
//
// Owning the container outright makes the surface deliberate (Pure White on Fog White, one hairline
// border, no shadow — DESIGN.md's Borders-Not-Shadows rule satisfied by construction rather than by
// cancellation) and the padding real. Hover is the same 0.92 opacity dip every other poster card in
// the system uses.
import { Pressable } from 'react-native';
import { Text } from 'react-native-paper';
import { CoverImage } from './CoverImage';
import { SeriesTitleText } from './SeriesTitleText';
import { depth, radii } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { makeStyles } from '@/theme/useTheme';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';

/**
 * The wide-web card grid's geometry, as named constants because **two places have to agree on
 * them**: the styles that draw the card, below, and whatever arithmetic works out how many of them
 * fit — `useCappedGridWidth` in `app/(tabs)/recommend.tsx`, which caps a wrapping grid's box to a
 * whole number of columns. A second copy of either number would drift, and the first symptom would
 * be a grid capped one column short at exactly one window width
 * (plan 39, Constraints — see `app/(tabs)/recommend.tsx`'s header for where that deleted PRD
 * resolves).
 *
 * **They live with the card and are imported back by its callers**, which is `src/domain/cardGrid.ts`'s
 * own rule read the other way round: that module takes card width and gap as *arguments* precisely
 * so the numbers can live next to the thing they describe.
 */
export const WEB_CARD_WIDTH = 158 + 20;
export const WEB_CARD_GAP = 16;

// The For-you card is the one properly nested enclosure in the app: a 16-radius card with a 10px
// inset on three sides of its cover. Concentric curves want the inner radius to be outer minus
// inset — it was radii.md (12), double the 6 the geometry asks for, so the cover's corner bulged
// past the card's arc instead of nesting inside it. This is the one place the width rule gives way.
const WEB_CARD_COVER_RADIUS = radii.lg - 10;

export function WebPosterCard({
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

// Its own makeStyles, per plan 97 q4 (a): an extracted component carries the styles it draws with,
// so the screen it left does not keep keys nothing in it renders. The key names are unchanged from
// `recommend.tsx`'s, deliberately — `__tests__/cappedCardGrid.test.ts` and
// `__tests__/cardGrid.test.ts` both reason about `webCard` and `webCardGrid` by name, and a rename
// in the same step as a move would make a behaviour-neutral extraction unreviewable.
const useStyles = makeStyles((colors) => ({
  // overflow:hidden + a self-width on the title keep a long show name inside the column instead of
  // spilling into the next card in the row.
  //
  // The 10px padding is what gives the title the same gutter the cover already had: the cover was
  // inset by the card surface while the title sat flush against its left and right edges, so every
  // show name read as clipped by the card it was in. Card width is the 158px cover column plus that
  // gutter on both sides, so the cover keeps its exact size.
  webCard: {
    // The 158px cover column plus a 10px gutter on each side — cover and text share one inset, so
    // neither sits flush against the card edge. **Read by the column arithmetic as well as drawn
    // here**, via WEB_CARD_WIDTH: the cap that evens the page's gutters is a multiple of this
    // number plus the grid's gap, so changing it changes where the grid wraps.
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
