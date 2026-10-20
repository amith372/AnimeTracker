// Shared "Add <series>" dialog — used by Discover (Phase 4) to pick a status before a prospective
// series is written to the library. Offers the four manual statuses plus "Watched", which is a
// derived status rather than a manual one and so means "derive it, with the entries you ticked" —
// see ADD_STATUS_CHOICES and applyAddChoice. Still no `NONE` on its own: its chip reads "From
// watch marks", and on a brand-new show with nothing watched that is indistinguishable from not
// tracking it.
//
// **Two steps since prd/7-how-far-and-why.md §8 step 2**: the status, then how far you got — and,
// on the Dropped path, why you stopped (step 5). Step 2 *replaces* step 1 rather than appending to
// it — both the status list and the summary have done their job by then, and a 12-season picker
// stacked under a 4-line blurb inside a 460px ScrollArea would put the Add button out of reach on
// a phone. It is skipped entirely when there is nothing to ask — see needsSecondStep, which is the
// union of the two questions rather than either one: a one-entry series has nothing to pick but a
// dropped one still has a reason to give.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView } from 'react-native';
import { ActivityIndicator, Button, Dialog, Portal, RadioButton, Text } from 'react-native-paper';
import { ADD_STATUS_CHOICES, addChoiceLabel, type AddChoice } from '@/domain/statusLabel';
import {
  defaultWatchedMalIds,
  isTickableOnAdd,
  needsDropReason,
  needsEntryPicker,
  needsSecondStep,
} from '@/domain/addChoice';
import type { DropReason } from '@/domain/dropReason';
import { EntryPicker } from '@/components/EntryPicker';
import { DropReasonChips } from '@/components/DropReasonChips';
import { getSynopsis } from '@/repositories/SynopsisRepository';
import { spacing } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';
import { fontFamilies } from '@/theme/fonts';
import { dialogStyle } from '@/theme/dialog';
import type { ReconcileSeries } from '@/domain/reconcileSeries';

// How much of the summary to show before clipping, when collapsed. Enough to tell whether a show
// is worth adding without opening a status picker onto a wall of text — but it expands in place
// now, because this dialog is where the decision to add is actually made and the summary is most
// of what there is to decide on. Sending someone to the show's own screen to finish a sentence
// meant cancelling the dialog they were trying to complete.
const SYNOPSIS_LINES = 4;

/**
 * What step 2 calls itself. Two headings rather than one covering both, because the step can draw
 * either question or both: with the picker up, "how far" is the thing the user is about to do and
 * the chips below are a labelled extra; with no picker — a one-entry show marked Dropped — the
 * chips are the whole step and a "how far into X?" heading would name a control that isn't there.
 */
function step2Title(title: string, showPicker: boolean): string {
  return showPicker ? `How far into "${title}"?` : `Why did you drop "${title}"?`;
}

export function AddSeriesDialog({
  series,
  onConfirm,
  onCancel,
}: {
  series: ReconcileSeries | null;
  /** The status picked, the MAL ids of every entry ticked, and the reason if one was given —
   * `applyAddChoice`'s three inputs. */
  onConfirm: (choice: AddChoice, watchedMalIds: number[], dropReason: DropReason | null) => void;
  onCancel: () => void;
}) {
  const styles = useStyles();
  const [selected, setSelected] = useState<AddChoice>('PLAN');
  // Null means "showing the status list"; a set means "showing the picker". Not a boolean plus a
  // separate set, so the step and the ticks cannot disagree about which one is live.
  const [watchedMalIds, setWatchedMalIds] = useState<ReadonlySet<number> | null>(null);
  // Held across a Back-and-change rather than cleared on one: a user who picked Dropped, said
  // "boring", went back to re-read the summary and returned should find their answer still there.
  // What stops it being written against the wrong status is `reasonToSend` below, not a reset.
  const [dropReason, setDropReason] = useState<DropReason | null>(null);
  const [synopsis, setSynopsis] = useState<string | null>(null);
  const [synopsisLoading, setSynopsisLoading] = useState(false);
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);

  // This component stays mounted while `series` toggles between null and a show, so without an
  // explicit reset the radio keeps whatever was chosen last time: add one show as Dropped and the
  // next Add dialog opens pre-set to Dropped. Plan-to-watch is the right default for a show you're
  // adding rather than one you're editing. (Same fix the Detail screen's status editor already
  // carries — it just never made it across to this dialog.)
  useEffect(() => {
    if (series !== null) {
      setSelected('PLAN');
      // And back to step 1, for the same reason and with more at stake: ticks left over from the
      // last show would be ticks against *this* one, on entries it may not even have.
      setWatchedMalIds(null);
      // And the reason, for the same reason and with the same stakes: "boring" left over from the
      // last show would be a verdict on this one.
      setDropReason(null);
      // Collapsed again for each new show, for the same reason the radio resets: the dialog
      // outlives the show it is describing, and an expanded blurb left over from the last one
      // pushes this one's Add button down for no reason the user asked for.
      setSynopsisExpanded(false);
    }
  }, [series]);

  // Deciding whether to add a show off a poster and a title alone meant opening MAL in a browser to
  // find out what it even is. The summary comes from the same cached detail response Discover
  // already fetched to build this row, so in practice it's a cache hit, not a new MAL request
  // (guardrail #3). Keyed on rootMalId — the summary is the *series'*, not one season's.
  const rootMalId = series?.rootMalId ?? null;
  useEffect(() => {
    if (rootMalId === null) return;
    let cancelled = false;
    setSynopsis(null);
    setSynopsisLoading(true);
    getSynopsis(rootMalId).then((text) => {
      if (cancelled) return;
      setSynopsis(text?.trim() || null);
      setSynopsisLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [rootMalId]);

  const entries = series?.entries ?? [];
  const picking = watchedMalIds !== null;
  // Step 2 draws whichever of its two questions has something to ask. The picker needs more than
  // one entry to hold a decision; the chips below need only a Dropped status, since why you
  // stopped is a sentence about the whole show.
  const showPicker = needsEntryPicker(selected, entries);
  /**
   * The reason this dialog will actually write — null for any status that is not Dropped, however
   * the state got there.
   *
   * One rule in one place, rather than clearing the state on every path that could change the
   * status: the only way a reason can reach `add_series` is through here, so "a reason belongs to
   * a dropped show" cannot be true on one path and forgotten on another. `applyAddChoice`
   * deliberately does not enforce it — the column has no such constraint either (§7 q6), and this
   * is the dialog's decision to make, not the domain's.
   */
  const reasonToSend = needsDropReason(selected) ? dropReason : null;

  /**
   * The primary button on step 1 — "Next" into the picker, or "Add" straight away for the two
   * cases that skip it. `defaultWatchedMalIds` is the start of the picker *and* the whole answer
   * when there is no picker, so the two paths cannot drift: "Watched" means every entry either
   * way, and a standalone movie added as Watched is marked without being asked about.
   */
  function onPrimary() {
    const defaults = defaultWatchedMalIds(selected, entries);
    if (needsSecondStep(selected, entries)) setWatchedMalIds(new Set(defaults));
    else onConfirm(selected, defaults, reasonToSend);
  }

  function toggle(malId: number) {
    setWatchedMalIds((current) => {
      const next = new Set(current ?? []);
      if (!next.delete(malId)) next.add(malId);
      return next;
    });
  }

  return (
    <Portal>
      <Dialog visible={series !== null} onDismiss={onCancel} style={dialogStyle}>
        {/* Step 2 is named after the question it is actually asking, which is not always the same
            one: a dropped one-entry show gets the chips alone, and "How far into X?" over a single
            chip row would be a heading for a control that isn't there. */}
        <Dialog.Title>{picking ? step2Title(series?.title ?? '', showPicker) : `Add "${series?.title}"`}</Dialog.Title>
        {/* Scrolls, because the summary — and now a season list — make this taller than a bare
            radio list; on a short phone the Add button would otherwise sit below the fold with no
            way to reach it. */}
        <Dialog.ScrollArea style={styles.scrollArea}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {picking ? (
              <>
                {showPicker && (
                  <EntryPicker
                    entries={entries}
                    watchedMalIds={watchedMalIds}
                    onToggle={toggle}
                    // Ticks every entry the picker can reach. Not routed through entriesToMarkWatched
                    // like the Detail header's button: that reads each entry's stored watchState, and
                    // here the only truthful record of what is ticked is this component's own set —
                    // a prospective series' entries are all UNWATCHED until Add is pressed.
                    onMarkAll={() => setWatchedMalIds(new Set(entries.filter(isTickableOnAdd).map((e) => e.malId)))}
                  />
                )}
                {/* The same chips the Series Detail screen's drop sheet offers, in the same order
                    and off the same set — a user who answered this once should recognise it. The
                    difference is where the answer goes: nothing is in the library yet, so this one
                    is pending state and rides along on `add_series`. */}
                {needsDropReason(selected) && (
                  <DropReasonChips selected={dropReason} onSelect={setDropReason} />
                )}
              </>
            ) : (
              <>
                {synopsisLoading ? (
                  <ActivityIndicator style={styles.synopsisSpinner} />
                ) : (
                  // Expands in place rather than linking away: Dialog.ScrollArea above already
                  // scrolls, so the longer text costs nothing but a scroll. Wording matches the
                  // Detail screen and the Preview blurb exactly — one phrase for one job.
                  synopsis !== null && (
                    <Pressable
                      onPress={() => setSynopsisExpanded((current) => !current)}
                      accessibilityRole="button"
                      accessibilityLabel={synopsisExpanded ? 'Collapse the summary' : 'Read the full summary'}
                    >
                      <Text
                        variant="bodySmall"
                        numberOfLines={synopsisExpanded ? undefined : SYNOPSIS_LINES}
                        style={styles.synopsis}
                      >
                        {synopsis}
                      </Text>
                      <Text variant="labelSmall" style={styles.synopsisToggle}>
                        {synopsisExpanded ? 'Show less' : 'Read more'}
                      </Text>
                    </Pressable>
                  )
                )}
                <RadioButton.Group onValueChange={(v) => setSelected(v as AddChoice)} value={selected}>
                  {ADD_STATUS_CHOICES.map((choice) => (
                    <RadioButton.Item key={choice} label={addChoiceLabel(choice)} value={choice} />
                  ))}
                </RadioButton.Group>
              </>
            )}
          </ScrollView>
        </Dialog.ScrollArea>
        {/* Pinned below the scrolling area, not inside it, which is where these buttons used to
            sit. With a radio list that was a distinction without a difference; with a 12-season
            picker above them it is the difference between "Add" being there and being 300px down
            a list the user has already finished reading. "Back" rather than "Cancel" on step 2:
            the status is still a decision in progress, and throwing it away is what the dialog's
            own dismiss already does. */}
        <Dialog.Actions>
          <Button onPress={picking ? () => setWatchedMalIds(null) : onCancel}>
            {picking ? 'Back' : 'Cancel'}
          </Button>
          <Button
            mode="contained"
            onPress={picking ? () => onConfirm(selected, [...watchedMalIds], reasonToSend) : onPrimary}
          >
            {picking || !needsSecondStep(selected, entries) ? 'Add' : 'Next'}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

const useStyles = makeStyles((colors) => ({
  scrollArea: { maxHeight: 460, paddingHorizontal: spacing.lg },
  scrollContent: { paddingVertical: spacing.sm },
  synopsis: { color: colors.textMuted, lineHeight: 19 },
  // Same colour and role as the Detail screen's synopsisToggle — this sits on a dialog surface,
  // not the hero gradient, so colors.primary reads as a link here the way it does there.
  //
  // Bold overrides Paper's labelSmall, which is Medium (500). The affordance is the one thing on
  // this dialog a user has to notice unprompted — nothing else says the clipped text continues —
  // and at 500 against muted body copy it read as more of the same paragraph.
  synopsisToggle: {
    color: colors.primary,
    fontFamily: fontFamilies.bodyBold,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  synopsisSpinner: { alignSelf: 'flex-start', marginBottom: spacing.sm },
}));
