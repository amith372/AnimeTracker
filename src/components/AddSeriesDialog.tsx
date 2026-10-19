// Shared "Add <series>" dialog — used by Discover (Phase 4) to pick a status before a prospective
// series is written to the library. Offers the four manual statuses plus "Watched", which is a
// derived status rather than a manual one and so means "Auto, with the entries you ticked" — see
// ADD_STATUS_CHOICES and applyAddChoice. Still no `NONE` on its own: bare Auto on a brand-new show
// with nothing watched is indistinguishable from not tracking it.
//
// **Two steps since prd/7-how-far-and-why.md §8 step 2**: the status, then how far you got. Step 2
// *replaces* step 1 rather than appending to it — both the status list and the summary have done
// their job by then, and a 12-season picker stacked under a 4-line blurb inside a 460px
// ScrollArea would put the Add button out of reach on a phone. It is skipped entirely for the two
// cases with nothing to ask (a single-entry series, and PLAN) — see needsEntryPicker.
import { useEffect, useState } from 'react';
import { Pressable, ScrollView } from 'react-native';
import { ActivityIndicator, Button, Dialog, Portal, RadioButton, Text } from 'react-native-paper';
import { ADD_STATUS_CHOICES, addChoiceLabel, type AddChoice } from '@/domain/statusLabel';
import { defaultWatchedMalIds, isTickableOnAdd, needsEntryPicker } from '@/domain/addChoice';
import { EntryPicker } from '@/components/EntryPicker';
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

export function AddSeriesDialog({
  series,
  onConfirm,
  onCancel,
}: {
  series: ReconcileSeries | null;
  /** The status picked, and the MAL ids of every entry ticked — `applyAddChoice`'s two inputs. */
  onConfirm: (choice: AddChoice, watchedMalIds: number[]) => void;
  onCancel: () => void;
}) {
  const styles = useStyles();
  const [selected, setSelected] = useState<AddChoice>('PLAN');
  // Null means "showing the status list"; a set means "showing the picker". Not a boolean plus a
  // separate set, so the step and the ticks cannot disagree about which one is live.
  const [watchedMalIds, setWatchedMalIds] = useState<ReadonlySet<number> | null>(null);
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

  /**
   * The primary button on step 1 — "Next" into the picker, or "Add" straight away for the two
   * cases that skip it. `defaultWatchedMalIds` is the start of the picker *and* the whole answer
   * when there is no picker, so the two paths cannot drift: "Watched" means every entry either
   * way, and a standalone movie added as Watched is marked without being asked about.
   */
  function onPrimary() {
    const defaults = defaultWatchedMalIds(selected, entries);
    if (needsEntryPicker(selected, entries)) setWatchedMalIds(new Set(defaults));
    else onConfirm(selected, defaults);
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
        <Dialog.Title>{picking ? `How far into "${series?.title}"?` : `Add "${series?.title}"`}</Dialog.Title>
        {/* Scrolls, because the summary — and now a season list — make this taller than a bare
            radio list; on a short phone the Add button would otherwise sit below the fold with no
            way to reach it. */}
        <Dialog.ScrollArea style={styles.scrollArea}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {picking ? (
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
          <Button mode="contained" onPress={picking ? () => onConfirm(selected, [...watchedMalIds]) : onPrimary}>
            {picking || !needsEntryPicker(selected, entries) ? 'Add' : 'Next'}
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
