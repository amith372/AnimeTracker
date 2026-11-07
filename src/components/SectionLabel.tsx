// The one way the app labels a section.
//
// There were nine of these, hand-rolled: `STATUS`, `COUNT`, `KIND`, `GENRE`, `SEASONS & MOVIES`,
// `ADD AS`, and the two sheet questions — literal uppercase strings (not `textTransform`, so there
// was no single switch to throw) across four font sizes and three letter-spacing values. The
// labels themselves are useful structure; the treatment was not. Three independent rule sets read
// the tracked-caps eyebrow as a generated-page tell, including the one whose own house style
// prescribes it, and `DESIGN.md`'s Typography section has never mentioned uppercase or tracking at
// all — the treatment was in the app nine times and in the design system zero times.
//
// So: sentence case, 12px, `letterSpacing: 0`. Tracking exists to rescue caps; with the caps gone
// it goes with them. 12 rather than the 11/11.5 three of the nine used — those sat on the house
// floor, and the collapse is the moment to leave it rather than to preserve the smallest value.
// Faint Ink stays: that, and the size, are what actually make these recede.
//
// Literal caps also baked the casing into the string, which costs an i18n pass later and leaves a
// screen reader guessing at initialisms.
import type { ReactNode } from 'react';
import type { StyleProp, TextStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { fontFamilies } from '@/theme/fonts';
import { makeStyles } from '@/theme/useTheme';

type SectionLabelProps = {
  children: ReactNode;
  /** Layout only — margins and padding the surrounding screen owns. Not for type or colour. */
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
};

export function SectionLabel({ children, style, numberOfLines }: SectionLabelProps) {
  const styles = useStyles();
  return (
    <Text style={[styles.label, style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

const useStyles = makeStyles((colors) => ({
  // No `variant` on the Text above: Paper's label variants carry their own sizes and tracking,
  // which is half of what this component exists to stop. The role is stated here outright.
  label: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0,
    color: colors.textFaint,
  },
}));
