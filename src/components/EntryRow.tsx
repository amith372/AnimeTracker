// One season or film as a tickable row — the row both the reconcile queue (`app/reconcile.tsx`)
// and the entry picker (`src/components/EntryPicker.tsx`) draw, in one component rather than the
// two near-verbatim copies that preceded it (prd/12-one-entry-row.md step 2, and the
// over-engineering audit's finding 3). The picker's own header used to say it was "copied from
// app/reconcile.tsx's EntryRow", which is the whole case for this file.
//
// **The whole row is the target, not the 24px box** (build_plan.md plan 15, built in rather than
// retrofitted): ticking is the app's primary verb and the thing a reconcile pass does hundreds of
// times, so the press area is the row — including the padding beside the box. `SquareCheckbox` is
// presentational here and takes no `onPress`, because two nested responders risk a tap that
// visibly does nothing, and two checkbox roles announce the same entry twice.
//
// **This shape is available only to a row with no other control inside it**, which is why the
// Series Detail screen's row is deliberately not folded in here (PRD 12 §5). Detail's rows carry ⓘ
// and × buttons; react-native-web turns an `accessibilityRole="button"` Pressable and each Paper
// `IconButton` into real `<button>` elements, and HTML forbids interactive content inside a button,
// so the nested version logged `validateDOMNesting` on every Detail render. `accessibilityRole=
// "checkbox"` is what makes *this* shape legal at all: it is not in react-native-web's
// `roleComponents` map, so it renders a `div`. Do not "improve" that role to `button`.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SquareCheckbox } from '@/components/SquareCheckbox';
import { entryKindLabel } from '@/domain/series';
import { isTickableOnAdd } from '@/domain/addChoice';
import { minTouchTarget, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import type { EntryKind, WatchState } from '@/domain/types';

/**
 * The least an entry has to be for this row to draw it — satisfied structurally by both
 * `ReconcileEntry` (a prospective series, keyed by MAL id because it has no row id yet) and
 * `SeriesEntry` (a tracked one). That is what lets the reconcile queue, the Add dialog and the
 * Detail drop sheet share this component without any of them converting its entries into another's
 * shape first, and it is why the id here is the **MAL** id: a prospective series has no Postgres
 * row to key on (Phase 12's uuid ids), so the MAL id is the only identifier all three have.
 */
export interface EntryRowEntry {
  malId: number;
  kind: EntryKind;
  title: string;
  watchState: WatchState;
}

/**
 * The three values that move together between the two callers, as one choice rather than three
 * props. Each was decided separately, each is still true, and they are paired here so a caller
 * cannot take one without the others:
 *
 *  - **`comfortable`** — the reconcile queue, a full-width screen. 52px rows, `bodyLarge`, and the
 *    row carries its own `spacing.xl` horizontal inset because it sits inside a full-bleed card
 *    that does not pad its children.
 *  - **`compact`** — the entry picker, inside a 460px-capped dialog that is already padded. 48px
 *    rows and `bodyMedium`, because four pixels a row is most of a season on a six-season show,
 *    and no horizontal inset of its own. Still at Material's 48dp minimum target.
 *
 * If this ever needs a fourth value, that is the signal PRD 12 §10 describes: the component is
 * becoming a configuration language and should be split back into two.
 */
export type EntryRowDensity = 'comfortable' | 'compact';

/**
 * **Two kinds of entry are shown but not tickable**, and both say why in the subtitle rather than
 * rendering a box that does nothing when tapped:
 *
 *  - An entry already marked **won't watch**. A skip already counts as resolved (SPECS.md's
 *    status derivation treats it exactly like `WATCHED`), so it is not what makes a show look
 *    unfinished, and a plain tick would be lossy in one direction — tapping back would land on
 *    `UNWATCHED`, not on the skip the user set by hand. Changing a skip belongs on the Detail
 *    screen, which has the dedicated control for it.
 *  - An entry tracked by **story arc** (One Piece — see `domain/arcs.ts`). Its watch state is
 *    *derived* from its arc checkboxes, so writing it directly here would be overwritten by the
 *    next arc tick. Detail drops the plain checkbox on those rows for the same reason, and the
 *    "Mark all" / "Watched everything" buttons above handle them properly, by filling the arc set
 *    too. The question is asked through `isTickableOnAdd` rather than against `arcsForMalId`, so
 *    this row and the header counts that sit above it cannot come to disagree about it
 *    (prd/12-one-entry-row.md step 1).
 */
export function EntryRow({
  entry,
  kindNumber,
  checked,
  onPress,
  density,
}: {
  entry: EntryRowEntry;
  kindNumber: number;
  /**
   * Resolved by the caller rather than read off `entry.watchState`, because the two callers mean
   * different things by it. The reconcile queue is looking at rows that exist in Postgres, so it
   * passes `watchState === 'WATCHED'`; the Add dialog's ticks are a pending decision that exists
   * nowhere in the data until Add is pressed, so `EntryPicker` passes its own `watchedMalIds` set.
   */
  checked: boolean;
  onPress: () => void;
  density: EntryRowDensity;
}) {
  const styles = useStyles();
  const colors = useThemeColors();
  const press = usePressFeedback('row');
  const wontWatch = entry.watchState === 'WONT_WATCH';
  const arcTracked = !isTickableOnAdd(entry);
  // "Season 2" / "Movie 1" rather than a generic "TV Season" — with a long show title truncated to
  // one line, the generic label was the only thing that could tell two same-named seasons apart,
  // and it couldn't. `kindNumber` is per-half, from `groupEntriesByKind`'s `numberEntriesByKind`.
  const kindLabel = entryKindLabel(entry.kind, kindNumber);
  // **Won't-watch is resolved before arc-tracked, deliberately.** An entry can be both — a skipped
  // arc-tracked film — and the skip is the more specific statement: it is a decision the user made
  // by hand, where "tracked by story arc" is a standing property of the show. Both of the copies
  // this replaces happened to order the ternary this way; it is a choice here rather than an
  // accident (prd/12-one-entry-row.md §8).
  const subtitle = wontWatch
    ? `${kindLabel} · Won't watch`
    : arcTracked
      ? `${kindLabel} · Tracked by story arc`
      : kindLabel;
  const rowStyle = [styles.row, density === 'comfortable' ? styles.comfortable : styles.compact];
  const titleVariant = density === 'comfortable' ? 'bodyLarge' : 'bodyMedium';

  if (wontWatch || arcTracked) {
    // No press feedback on this branch, deliberately: a row that responds to a press it will not
    // act on is worse than one that stays still.
    return (
      <View style={rowStyle}>
        <MaterialCommunityIcons
          name={wontWatch ? 'close-circle-outline' : 'format-list-bulleted'}
          size={22}
          color={colors.textFaint}
        />
        <View style={styles.rowText}>
          <Text variant={titleVariant} style={styles.mutedText} numberOfLines={1}>
            {entry.title}
          </Text>
          <Text variant="bodySmall" style={styles.mutedText}>
            {subtitle}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [rowStyle, pressed && press]}
      onPress={onPress}
      // `aria-checked`, not `accessibilityState={{ checked }}`, which this was until 2026-11-26:
      // `accessibilityState` is absent from react-native-web's forwarded-prop allowlist
      // (`modules/forwardedProps`, and `View`'s `pickProps` is a strict allowlist), so on web it is
      // dropped before it reaches the DOM and the checked state is announced nowhere. React Native
      // merges the `aria-*` props into `accessibilityState` with aria winning, so this one form is
      // read on both platforms and nothing is lost natively.
      //
      // **It is emitted unconditionally, including when false, and that is a MUST rather than a
      // preference.** `aria-checked` is *Required* (not merely *Supported*) on `checkbox` and
      // `radio`, which carries ARIA 1.2 §5.2.2's "MUST provide a non-empty value" — see
      // `docs/research/aria-state-attributes.md`, which is the authority for every ARIA claim in
      // this plan. A role="checkbox" with no checked state is invalid ARIA, not merely quiet.
      accessibilityRole="checkbox"
      aria-checked={checked}
      accessibilityLabel={`${entry.title}, ${subtitle}`}
    >
      <SquareCheckbox checked={checked} />
      <View style={styles.rowText}>
        <Text variant={titleVariant} numberOfLines={1}>
          {entry.title}
        </Text>
        <Text variant="bodySmall" style={styles.mutedText}>
          {subtitle}
        </Text>
      </View>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  comfortable: { minHeight: 52, paddingHorizontal: spacing.xl },
  compact: { minHeight: minTouchTarget },
  rowText: { flex: 1 },
  mutedText: { color: colors.textMuted },
}));
