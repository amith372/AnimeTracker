// The rows on the user's MyAnimeList list that an import could not turn into anything, named.
//
// plan 54 step 3 / prd/40-a-third-entry-kind.md q5. Shared by both import paths — the first-run
// import (app/onboarding/import.tsx, which shows it once the save has landed) and the monthly
// "Check for new shows" (app/onboarding/new-shows.tsx, which shows it above its checklist) — so
// the one thing the import could never say reads identically wherever the user meets it. Two
// screens, which is this directory's own bar for living here.
//
// **It words nothing itself.** Every sentence comes from `src/domain/untrackedListEntries.ts`,
// because which sentence is true depends on which reasons are in the list and that is a decision
// with a table behind it, not a string a component should assemble. Same split `InlineLoadFailure`
// keeps with `userFacingMessage`.
//
// **Not an error, and styled as such**: a muted block on the page's own ground rather than
// `colors.red`. Nothing failed that the user can fix, nothing was lost on MyAnimeList, and the
// clay red is spoken for by the Dropped status (DESIGN.md's One Status, One Color rule) — the same
// reasoning `InlineLoadFailure` records for its own sentence.
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import {
  untrackedExplanation,
  untrackedHeading,
  untrackedReasonLine,
  type UntrackedListEntry,
} from '@/domain/untrackedListEntries';
import { radii, spacing } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';

export function UntrackedListNotice({
  entries,
  /**
   * How many rows to draw before collapsing the rest into a count. Omitted draws all of them,
   * which is right where the notice is the whole screen; the checklist screen caps it, because
   * there the notice sits above the list the user came for and must not push it off the page.
   */
  maxShown,
  /**
   * Layout only — the margins and padding the surrounding screen owns, the same contract
   * `SectionLabel` keeps. It lives here rather than on a wrapper View in the caller because this
   * component renders *nothing* for an empty list, and a wrapper with padding would still leave a
   * gap on the common run where there is nothing to report.
   */
  style,
}: {
  entries: readonly UntrackedListEntry[];
  maxShown?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const styles = useStyles();
  // Nothing to report is the normal case, and callers should not each need an `entries.length > 0`
  // around this — the one that forgets would draw an empty bordered box.
  if (entries.length === 0) return null;

  const shown = maxShown === undefined ? entries : entries.slice(0, maxShown);
  const hidden = entries.length - shown.length;

  return (
    <View style={[styles.container, style]}>
      {/* The count is the point of the whole step — prd/40 q1 took "report only" precisely because
          nobody knows how many entries in a real library this affects. */}
      <Text variant="bodyMedium" style={styles.heading}>
        {untrackedHeading(entries.length)}
      </Text>
      {shown.map((entry) => (
        // Title and reason in one Text rather than a row of two, so a long title wraps and the
        // reason follows it instead of being pushed off a narrow phone's right edge.
        <Text key={entry.malId} variant="bodySmall" style={styles.row}>
          {entry.title}
          {/* The dash as a string expression, not JSX text: JSX children are not escape-processed,
              so a literal — in this position renders as those six characters. */}
          <Text style={styles.reason}>{` — ${untrackedReasonLine(entry)}`}</Text>
        </Text>
      ))}
      {hidden > 0 && (
        <Text variant="bodySmall" style={styles.reason}>
          and {hidden} more
        </Text>
      )}
      {/* Last, not first: the list is what the user scans, and the sentence is what to do about it.
          It is chosen from the reasons actually present — see untrackedExplanation. */}
      <Text variant="bodySmall" style={styles.explanation}>
        {untrackedExplanation(entries)}
      </Text>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  container: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    width: '100%',
  },
  heading: { color: colors.textPrimary },
  row: { color: colors.textPrimary },
  reason: { color: colors.textMuted },
  // Faint rather than muted: the rows are the content and this is the footnote under them.
  explanation: { color: colors.textFaint, paddingTop: spacing.xs },
}));
