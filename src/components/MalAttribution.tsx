// The attribution line — "Data from MyAnimeList", on every screen that shows their data.
//
// **Ours by choice, not by obligation**, and this comment used to say the opposite. Corrected
// 2026-11-09 (plan 32 step 2): the 2026-11-08 reading of the agreement
// (docs/research/mal-api-agreement.md) found that **no clause requires attribution at all** —
// §3(a)(xiii) is a *restriction* on MAL's Company Marks that carves attribution out as the one
// permitted use of them. So the line stays because we want it to, and its wording is ours. See
// CLAUDE.md guardrail #4, which was corrected in the same reading; this file was the last place in
// the codebase still asserting the old "obliges us", plan 31 step 2 having fixed the docs and
// missed the comment.
//
// What *is* mandated is the other half of that guardrail: not imitating MAL's identity (§3(a)(ix),
// §3(a)(xi), §17), and not implying an endorsement we do not have — which is why this says "Data
// from MyAnimeList" and never MAL's own example phrasing, "authorized by MyAnimeList".
//
// It lives here as a shared component so every screen that displays MAL data carries it, rather
// than only the login screen the user sees once.
import { Text } from 'react-native-paper';
import { makeStyles } from '@/theme/useTheme';

export function MalAttribution() {
  const styles = useStyles();
  return (
    <Text variant="labelSmall" style={styles.text}>
      Data from MyAnimeList
    </Text>
  );
}

const useStyles = makeStyles((colors) => ({
  text: { textAlign: 'center', color: colors.textMuted, paddingVertical: 6 },
}));
