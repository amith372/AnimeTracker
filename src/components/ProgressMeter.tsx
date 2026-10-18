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
// See prd/6-draw-the-rollup.md for the rest of the reasoning, and src/domain/progressMeter.ts for
// the arithmetic this only draws.
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { meterTracks } from '@/domain/progressMeter';
import type { ProgressHalves } from '@/domain/statusLabel';
import { meterSkippedOpacity, radii } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';

interface Props {
  /** The halves to draw, as produced by `entryProgress` (owner) or the share payload's tally. */
  halves: ProgressHalves;
  /** The series' status hue, from `statusDotColor` — the same colour as the dot beside it, so a
   * row reads as one statement about one show rather than two unrelated marks. */
  color: string;
  style?: StyleProp<ViewStyle>;
}

/** A fraction as the CSS/RN width percentage string the fills are laid out with. */
function widthPercent(fraction: number): `${number}%` {
  return `${fraction * 100}%`;
}

export function ProgressMeter({ halves, color, style }: Props) {
  const styles = useStyles();
  const tracks = meterTracks(halves);
  // No entries at all — a series with nothing to track gets no empty track to look at.
  if (tracks.length === 0) return null;

  return (
    // Hidden from assistive tech on purpose: every surface that draws this already spells the same
    // counts into the text beside it (and, on a Library row, into the row's own
    // accessibilityLabel), so announcing it again would read the show's progress twice. Same call
    // the "New season!" chip on that row already makes.
    <View
      style={[styles.stack, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {tracks.map((track) => (
        <View key={track.half} style={styles.track}>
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
