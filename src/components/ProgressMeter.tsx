// The seasons/movies rollup, drawn — the app's second progress form, beside GradientProgressBar
// (which stays the right shape for the one-off determinate task it serves on the import screen).
//
// One track per half that has entries, stacked, each full width. Equal widths rather than widths
// proportional to how many entries a half holds: the common case is many seasons and one film, and
// a proportional one-film track would be a 20px stub reading as "the film hardly matters", when
// the two halves are meant to be comparable *as progress*. Flat View fills rather than a gradient
// for the same reason the Library can afford this at all — it is a FlatList over the whole library,
// and a LinearGradient per half per row is a native view per 5px stripe.
//
// See DESIGN.md § "Progress — two forms, and which is which" for the rest of the reasoning, and
// src/domain/progressMeter.ts for the arithmetic this only draws.
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { isPartWayThrough, meterTracks } from '@/domain/progressMeter';
import type { ProgressHalves } from '@/domain/statusLabel';
import { meterSkippedOpacity, radii } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';

interface Props {
  /** The halves to draw, as produced by `entryProgress` (owner) or the share payload's tally. */
  halves: ProgressHalves;
  /** The series' status hue, from `statusDotColor` — the same colour as the dot beside it, so a
   * row reads as one statement about one show rather than two unrelated marks. */
  color: string;
  /**
   * The unfilled remainder's colour. Defaults to `meterTrack`, which is the right answer on every
   * themed surface in the app.
   *
   * It exists for the one surface that is **not** themed: the wide Series Detail hero draws this
   * on the blue hero gradient, which is deliberately appearance-invariant (`heroGradientStart` is
   * the same hex in both appearances, and every piece of text on it is a literal `#fff`). A themed
   * track there would be the plan-28 defect in miniature — content that changes register inside a
   * ground that does not — and in dark `meterTrack`'s `#4A4034` reads as a dark slot punched in a
   * blue field. The hero passes a white wash instead, the same family as the status pill's
   * `rgba(255,255,255,0.16)` sitting 20px above it.
   */
  trackColor?: string;
  style?: StyleProp<ViewStyle>;
}

/** A fraction as the CSS/RN width percentage string the fills are laid out with. */
function widthPercent(fraction: number): `${number}%` {
  return `${fraction * 100}%`;
}

export function ProgressMeter({ halves, color, trackColor, style }: Props) {
  const styles = useStyles();
  const tracks = meterTracks(halves);
  // Both gates for drawing anything live here rather than at the six call sites (the Library's
  // list row and grid card, a reconcile row, Series Detail's section counter and its wide hero's
  // figures, and the public share page), so every surface inherits the same rule with no
  // per-screen branch and none can drift from the others.
  //
  // No entries at all — a series with nothing to track gets no empty track to look at. And not
  // part-way through: on a finished or an unstarted series the track can only restate the sentence
  // beside it, so the mark is paid for and buys nothing (see isPartWayThrough for the full
  // warrant, and plan 28 step 3 for the review that narrowed it).
  if (tracks.length === 0 || !isPartWayThrough(halves)) return null;

  return (
    // Hidden from assistive tech on purpose: the counts this draws reach a screen reader through
    // the text beside it, never through the track, so announcing the subtree as well would read the
    // show's progress twice. Same call the "New season!" chip on a Library row already makes.
    //
    // Which is which, across the six call sites above. Three spell the counts into a <Text> of
    // their own, which is announced already: the share page and both Series Detail registers. The
    // other three — the Library's list row and grid card, and a reconcile row — wrap this in a
    // Pressable whose accessibilityLabel *replaces* this subtree's announcement, and whose label
    // carries no counts for any status but WATCHED_PARTIAL. So those three append the phrase
    // `meterAnnouncement` (src/domain/progressMeter.ts) decides on, and
    // __tests__/meterAnnouncement.test.ts holds all six to their side of the split. Either way
    // nothing is added to the track itself — DESIGN.md's "No per-track labels".
    //
    // **One attribute, where this used to write two** (plan 78, `prd/64` q2). React Native's own
    // `View` maps `aria-hidden` onto exactly the pair that was here —
    // `Libraries/Components/View/View.js`:71-76 sets `accessibilityElementsHidden` (@platform ios)
    // from it and `importantForAccessibility="no-hide-descendants"` (@platform android) when it is
    // strictly `true` — so native behaviour is byte-for-byte unchanged, and that mapping is the
    // warrant rather than a hope. What the pair could not do is reach the DOM: neither prop is in
    // react-native-web's forwarded-prop allowlist (`modules/forwardedProps/index.js`, no alias and
    // no fallback), while `aria-hidden` is, so on web this subtree was never hidden at all.
    // `{true}` is written out rather than left bare because `aria-hidden={false}` would set only
    // the iOS half — the two do not move together, and a future conditional site must not assume
    // they do. `__tests__/announcedControls.test.ts` is the guard, and it is not a nicety:
    // TypeScript does not type-check a JSX attribute whose name contains a hyphen, so `aria-hiden`
    // would compile, drop on web, *and* silently lose the native hiding this has today.
    <View style={[styles.stack, style]} aria-hidden={true}>
      {tracks.map((track) => (
        <View key={track.half} style={[styles.track, trackColor != null && { backgroundColor: trackColor }]}>
          {track.seen > 0 && <View style={[styles.fill, { width: widthPercent(track.seen), backgroundColor: color }]} />}
          {/* Skipped (`WONT_WATCH`) entries: counted as done — which is why they fill the track at
              all — but never watched, so they are drawn in the same hue at reduced opacity. Each
              slice is rendered only when it is non-empty, which is what makes the 1px `gap` below
              appear between the two tones and nowhere else. */}
          {track.skipped > 0 && (
            <View
              style={[
                styles.fill,
                { width: widthPercent(track.skipped), backgroundColor: color, opacity: meterSkippedOpacity },
              ]}
            />
          )}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  stack: { gap: 3 },
  // The 1px gap is the seen/skipped boundary, not decoration: in the light appearance a mid-tone
  // status hue and its 40%-opacity dim sit about 1.3:1 apart, which is a real tone difference but
  // a weak edge at 5px tall. A channel of track colour between them makes the boundary read
  // regardless. Both slices overflow the track's right edge by that pixel when a half is fully
  // resolved; `overflow: hidden` clips it, so the track still draws as full.
  track: {
    flexDirection: 'row',
    gap: 1,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.meterTrack,
    overflow: 'hidden',
  },
  fill: { height: '100%' },
}));
