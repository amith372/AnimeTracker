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
// Owning the container outright makes the surface deliberate — Pure White on Fog White, one hairline
// border **and** the `md` depth step, which is DESIGN.md's **Depth-With-Borders Rule** ("a new
// surface gets a 1px Warm Hairline border *and* the step matching its role — never a shadow alone")
// satisfied by construction rather than by cancellation — and the padding real. Hover is the same
// 0.92 opacity dip every other poster card in the system uses.
//
// ⚠️ **That sentence said *"no shadow — DESIGN.md's Borders-Not-Shadows rule"* until 2026-12-28, and
// it was wrong twice:** DESIGN.md contains no rule of that name, and the rule it does contain
// requires the step this card spreads rather than forbidding it — so the comment denied a
// `...depth(colors.shadows.md)` sitting fifty lines below it. **It was reported as drift on
// 2026-10-14** (`.impeccable/critique/2026-10-14T10-58-29Z__app-tabs.md`, which names a
// *"Borders-Not-Shadows Rule" contradicted by 10 shadow call sites*) and fixed only when a review
// of this file's new header raised it again. It travelled here verbatim from `WebRecCard`, which is
// how a false citation outlives the file it was written in.
import { Pressable, View } from 'react-native';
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
  badge,
  actionLabel,
  flexible,
  onPress,
}: {
  coverUrl: string | null;
  title: string;
  meta?: string;
  /** Pre-joined genre list, mirroring the mobile cards' own genre line. Omitted when the show has
   * no genres, rather than rendering an empty row. */
  genres?: string;
  /** Short marker drawn over the cover, e.g. "In your library". Omitted for a plain card.
   * `PosterTile`'s is positioned the same way and for the same reason — see the cover block. */
  badge?: string;
  /** The clause the accessibility label ends with, naming what pressing does. Omitted where the
   * card's own title is the whole of what there is to say, which is both of For you's grids. */
  actionLabel?: string;
  /**
   * Which of the two width styles the card wears, and **it has to be told rather than worked out
   * here** — `LibraryGridCard`'s precedent, and its reason is a `FlatList` fact: at one column a
   * cell gets no row wrapper at all, so the card's parent is laid out in `column` direction, where
   * a `flexGrow` stretches the card's *height* down the page instead of its width across one.
   *
   * Required rather than defaulted, so that a new grid has to decide. For you passes `false` at
   * both of its call sites: its own grid is a `flexWrap` row of fixed-width cards whose ragged
   * right edge is dealt with by capping the column around it (plan 39), and a card that grew there
   * would undo that fix.
   *
   * ⚠️ **A flexible caller owes its grid a cap, and the cover is why.** The cover's height is the
   * fixed 222 below against a 158px cover column — 0.712, not the `aspectRatio: 3 / 4` the Library's
   * card uses — so a card drawn narrower than `WEB_CARD_WIDTH` crops its art a little more rather
   * than resizing it (`contentFit: 'cover'`, so it crops silently and never distorts). Discover does
   * not reach that state: it caps its content box with `gridWidthForCards` over the **same room**
   * its `gridColumnsForCards` count came from, and the two are the same `floor()`, so the row is
   * exactly `pitch x n - gap` and each card is exactly 178 — **checked across every window width
   * from 850 to 3000px, maximum deviation 0.000px.** A caller that makes cards flexible *without*
   * capping the box is the case this warns about, and the shrink is then a safety margin doing its
   * job, not a bug.
   */
  flexible: boolean;
  onPress: () => void;
}) {
  const styles = useStyles();
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('card');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      // An array join rather than the bare `title` this was, and the form is `PosterTile`'s: three
      // of the four parts are optional, so a ternary would have had to nest. With no badge and no
      // action clause it still joins to exactly `title`, which is what keeps For you's announcement
      // the string it has always been.
      accessibilityLabel={[title, badge, actionLabel].filter(Boolean).join(', ')}
      style={({ pressed }) => [
        styles.webCard,
        flexible ? styles.webCardFlexible : styles.webCardFixed,
        hovered && styles.webCardHovered,
        pressed && press,
      ]}
      {...hoverHandlers}
    >
      {/* The badge is positioned over the cover rather than added below the meta line, so a badged
          card is exactly as tall as a plain one and the grid's rows stay aligned — `PosterTile`'s
          decision, and the same one.
          The wrapper carries NO style on purpose: a `View` around a `width:"100%"`, 222-tall child
          is exactly that child's box, so it is what the badge positions against and it moves
          nothing. Giving it a radius and clipping the cover at `radius={0}` — `LibraryGridCard`'s
          treatment — would change For you's cover geometry, which step 2 extracted unchanged. */}
      <View>
        <CoverImage url={coverUrl} width="100%" height={222} radius={WEB_CARD_COVER_RADIUS} />
        {badge != null && badge.length > 0 ? (
          // Decoration for a screen reader: this card's own accessibilityLabel already includes the
          // badge text, so announcing it again would just repeat. `aria-hidden` is the one spelling
          // both platforms read — React Native maps it onto its two native props and
          // react-native-web forwards it where neither of those survives its allowlist (plan 78,
          // `prd/64` q2). **These two lines are one decision**: if the label ever stopped carrying
          // `badge`, hiding it here would silence it on both platforms with nothing saying so,
          // which is what `__tests__/announcedControls.test.ts` asserts about `PosterTile`'s pair.
          <View style={styles.webCardBadge} aria-hidden={true}>
            <Text style={styles.webCardBadgeText} numberOfLines={1}>
              {badge}
            </Text>
          </View>
        ) : null}
      </View>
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
  // The surface, which both variants wear. The WIDTH is the other two styles' job: the card is
  // either exactly its design width or a share of its row, and nothing else about it changes.
  webCard: {
    padding: 10,
    borderRadius: radii.lg,
    backgroundColor: colors.shadows.md.ground,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...depth(colors.shadows.md),
  },
  // The fixed variant, which is what For you has always drawn: the 158px cover column plus a 10px
  // gutter on each side, so cover and text share one inset and neither sits flush against the card
  // edge. **Read by the column arithmetic as well as drawn here**, via WEB_CARD_WIDTH: the cap
  // that evens the page's gutters is a multiple of this number plus the grid's gap, so changing it
  // changes where the grid wraps.
  webCardFixed: {
    width: WEB_CARD_WIDTH,
  },
  // Every flexible case: the cards divide the row between them, capped at the design's 178 so a
  // short last row leaves a gutter instead of stretching into banners, and shrinkable so a column
  // count one too high costs a few pixels a card rather than a wrap. `flexBasis: 0` and
  // `minWidth: 0` because the title and the cover would otherwise hold each card open at its
  // min-content width and defeat the shrink — `LibraryGridCard`'s comment, and the same two
  // properties for the same reason.
  webCardFlexible: { flexGrow: 1, flexShrink: 1, flexBasis: 0, maxWidth: WEB_CARD_WIDTH, minWidth: 0 },
  webCardHovered: { opacity: 0.92 },
  // Solid `primary` with `onPrimary` text, not a tint: the badge sits on cover art of unknown
  // colour, so a translucent fill has no predictable contrast behind it. That pair is asserted at
  // >= 4.5 by `__tests__/themeContrast.test.ts` (it is AppChip's selected tone) and measures
  // 5.30:1, so it is a known-good pair rather than a new one to re-derive. The inset and the type
  // size are `PosterTile`'s badge exactly — the same marker on two cards should not be phrased or
  // drawn two ways depending on which grid you happen to be looking at.
  webCardBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    right: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  webCardBadgeText: { color: colors.onPrimary, fontSize: 10, lineHeight: 13, textAlign: 'center' },
  webCardTitle: { fontSize: 14, marginTop: 10, width: '100%' },
  webCardMeta: { fontFamily: fontFamilies.bodyRegular, fontSize: 12.5, color: colors.textMuted, marginTop: 2 },
  // A step down from webCardMeta, not the same size: genres are the least important line on the
  // card, and giving them equal weight made the three lines read as one undifferentiated block.
  webCardGenres: { fontFamily: fontFamilies.bodyRegular, fontSize: 11.5, lineHeight: 15, color: colors.textFaint, marginTop: 3 },
}));
