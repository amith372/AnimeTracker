// Extracted from `app/(tabs)/index.tsx` by plan 97 step 3 (`prd/97` q1 (a), 2026-12-27), which put
// single-screen components under `src/components/<screen>/` rather than flat in `src/components/`:
// nothing can sit beside a route file, every file under `app/` being a route.
//
// `empty` is the flex-centring every spinner on this screen shares, and it has THREE owners since
// plan 97 step 4 — this file, `useLibraryGate.tsx` (its own spinners went with it) and
// `app/(tabs)/index.tsx` (the spinner while the library's first read is in flight). Deliberate
// under q4 (a): one line each, with no shared home worth making for one flex-centring rule.
import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { layout, radii, spacing } from '@/theme/colors';
import { fontFamilies } from '@/theme/fonts';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

export /**
 * What the Library says when it has nothing to list. Two cases, and they are deliberately
 * different kinds of thing:
 *
 *  - **An empty library** is the first screen every guest and every email signup meets, and the
 *    bare "Nothing here yet" it used to show was a dead end: the three things that could fix it
 *    were one tab away and two levels inside the ⋯ overflow. So this case is an onboarding card
 *    with the action on it — one line of purpose, then somewhere to go.
 *  - **A filtered-empty library** is not a dead end at all; the shows are there and a chip or the
 *    search box is hiding them. So it gets the one control that undoes that, and nothing else.
 *    This case can only be reached with a filter or a query actually set — with neither, the
 *    filtered list *is* the library — so the button is never offered for nothing to do.
 *
 * Both registers render this rather than keeping two copies of the same copy; the wide-web grid
 * and the phone list differ in layout, not in what the screen has to say.
 */
function LibraryEmptyState({
  libraryIsEmpty,
  malLinked,
  onFindShows,
  onImport,
  onClearFilters,
}: {
  libraryIsEmpty: boolean;
  malLinked: boolean;
  onFindShows: () => void;
  onImport: () => void;
  onClearFilters: () => void;
}) {
  const styles = useStyles();
  const colors = useThemeColors();

  if (!libraryIsEmpty) {
    return (
      <View style={styles.empty}>
        <Text variant="bodyLarge" style={styles.emptyTitle}>
          No series match your search/filter
        </Text>
        <Button mode="text" onPress={onClearFilters} textColor={colors.primary}>
          Clear filters
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.empty}>
      <View style={styles.emptyCard}>
        <Text variant="titleMedium" style={styles.emptyTitle}>
          Nothing here yet
        </Text>
        {/* Says what the app is *for*, not what the screen is missing — this is the one place a
            new account learns that tracking seasons is what makes the rest of it work. */}
        <Text variant="bodyMedium" style={styles.emptyBody}>
          Add the shows you&apos;re watching, tick off the seasons and films you&apos;ve seen, and
          AnimeTracker keeps track of what&apos;s left and what to try next.
        </Text>
        <Button mode="contained" buttonColor={colors.primary} onPress={onFindShows} style={styles.emptyButton}>
          Find shows to track
        </Button>
        {/* Only offered when MyAnimeList *isn't* linked, which is not backwards: once it is, the
            import gate above this screen has already run, so there is no list left to offer. The
            button goes to Account because linking comes first — and that is all it has to do,
            since returning here re-reads the link status and the gate then redirects straight to
            the import (see the useFocusEffect at the top of this file). */}
        {!malLinked && (
          <>
            <Button mode="outlined" onPress={onImport} style={styles.emptyButton} textColor={colors.primary}>
              Import from MyAnimeList
            </Button>
            <Text variant="bodySmall" style={styles.emptyNote}>
              Links your MyAnimeList account first.
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

// This component's own styles, not a slice of the screen's (`prd/97` q4 (a)): a component that
// moves out of a route file takes its keys with it, so neither side carries the other's.
const useStyles = makeStyles((colors) => ({
  // No `paddingTop` here, for the reason `app/(tabs)/index.tsx`'s `empty` says at length: inside a
  // `flex: 1` box with `justifyContent: 'center'` a top pad shrinks the centring box instead of
  // offsetting within it, so an 80 reads as the content sitting ~40px low rather than as an inset.
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  // The onboarding card the empty library shows. Capped at the same measure as the onboarding
  // screens and for the same reason — it is a short paragraph at bodyMedium's 14px plus a column
  // of pill buttons, which is exactly the shape that number was settled for (see layout in
  // theme/colors.ts). Not a fifth unrelated width, and on a phone the cap simply never binds.
  emptyCard: {
    width: '100%',
    maxWidth: layout.onboardingColumn,
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: { color: colors.textPrimary, fontFamily: fontFamilies.bodySemiBold, textAlign: 'center' },
  emptyBody: { color: colors.textMuted, textAlign: 'center' },
  emptyButton: { alignSelf: 'stretch' },
  // Sits directly under the Import button it qualifies, so the gap above it is closed — otherwise
  // the card's own `gap` reads it as a third, unrelated line.
  emptyNote: { color: colors.textMuted, textAlign: 'center', marginTop: -spacing.sm },
}));
