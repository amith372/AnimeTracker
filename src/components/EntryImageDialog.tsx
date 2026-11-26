// Popup opened by tapping a season/movie's title on the Series Detail screen (or the not-yet-
// tracked show preview screen) — shows the full, untruncated title, that entry's own MAL cover art,
// and a short summary of it. Entries don't carry either locally; only the parent
// Series/ReconcileSeries has a coverUrl, so this fetches fresh via the entry's malId each time it
// opens (one cached detail call for both, see getEntryPreview). Typed to the minimal shape it
// actually needs (not the full SeriesEntry) so it works for both a tracked SeriesEntry and an
// untracked ReconcileEntry without either needing to be widened to match the other.
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Dialog, Portal, Text } from 'react-native-paper';
import { CoverImage } from './CoverImage';
import { SeriesTitleText } from './SeriesTitleText';
import { previewFor, type HeldEntryPreview } from '@/domain/entryPreview';
import { getEntryPreview } from '@/repositories/EntryImageRepository';
import { spacing } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';
import { dialogStyle } from '@/theme/dialog';

export interface EntryImageTarget {
  malId: number;
  title: string;
}

export function EntryImageDialog({ entry, onDismiss }: { entry: EntryImageTarget | null; onDismiss: () => void }) {
  // One piece of state, not three, and it carries the malId it was fetched for. This component is
  // mounted once per register and never unmounts between opens — the mount is what gives Paper's
  // Dialog its exit animation — so what it fetched for the last entry is still here when the next
  // one opens. Holding `imageUrl`, `synopsis` and `loading` separately made "A's data, drawn for B"
  // a representable state that the effect then had to clear in time, and `useEffect` runs after
  // paint, so it did not: entry B's first frame was B's title over A's cover and A's summary
  // paragraph. Tagging the data with its owner removes the state instead of racing it (prd/55
  // q1(a)).
  const [held, setHeld] = useState<HeldEntryPreview | null>(null);
  const styles = useStyles();

  // The preview if it belongs to the entry now open, else null — and `null` is what both branches
  // below read as "still loading". That is the half of the fix that removes the *second* wrong
  // paint: on the first open after mount nothing is held, so the dialog spins, where before it had
  // no data and no `loading` flag set yet and so printed the no-summary sentence about an entry it
  // had not fetched. A derived value cannot be stale the way a third state variable could.
  const preview = previewFor(held, entry);

  useEffect(() => {
    if (!entry) return;
    let cancelled = false;
    // **The requested id, captured here in the closure.** Not read from `entry` when the promise
    // resolves and not kept in a ref: either would check A's data against whatever is open by then
    // and approve it, which is the original defect with extra steps. This line is what the whole
    // fix rests on.
    const requestedMalId = entry.malId;
    // No clearing, deliberately. Nothing needs clearing now — data for A fails `previewFor`'s check
    // against B — and clearing was the thing that could not be done early enough.
    getEntryPreview(requestedMalId).then((fetched) => {
      // `cancelled` stays, but it means something different now. A late write is harmless either
      // way — the wrong entry's data fails the identity check and the right entry's data *is* the
      // right data — so this no longer guards correctness. It guards setState on an unmounted tree,
      // which is the only reason left to keep it. Said explicitly because the next reader would
      // otherwise be correct to delete it as redundant.
      if (!cancelled) setHeld({ malId: requestedMalId, imageUrl: fetched.imageUrl, synopsis: fetched.synopsis });
    });
    return () => {
      cancelled = true;
    };
  }, [entry]);

  return (
    <Portal>
      {/* Each branch is guarded on its own rather than wrapped together in a fragment. Paper's
          Dialog clones every child to inject a `style` (it rounds the first and last child's
          corners), so a single <>…</> child receives that style and React rejects it — a Fragment
          takes only `key` and `children`, and the console error fired every time this opened.
          React.Children.toArray drops the nulls, so Paper still sees Title and ScrollArea as its
          first and last children and styles them correctly. */}
      <Dialog visible={entry !== null} onDismiss={onDismiss} style={dialogStyle}>
        {entry ? (
          <Dialog.Title>
            <SeriesTitleText variant="titleLarge">{entry.title}</SeriesTitleText>
          </Dialog.Title>
        ) : null}
        {/* ScrollArea rather than plain Content: a MAL synopsis runs to several paragraphs, and the
            dialog is height-capped — without this the summary would simply be cut off with no way
            to read the rest. */}
        {entry ? (
          <Dialog.ScrollArea style={styles.scrollArea}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
              <View style={styles.imageBox}>
                {preview ? (
                  <CoverImage url={preview.imageUrl} width={200} height={280} />
                ) : (
                  <ActivityIndicator />
                )}
              </View>
              {preview && (
                <Text variant="bodyMedium" style={styles.synopsis}>
                  {/* MAL has no synopsis at all for plenty of individual seasons — saying so beats
                      an unexplained empty gap under the cover. Reached only for a preview that
                      resolved for *this* entry, which is why `previewFor` returns the object rather
                      than a boolean: "resolved, and empty" has to be tellable from "nothing yet".
                      It is still the wrong sentence after a caught fetch failure, since
                      getEntryPreview returns { null, null } for that too — a separate candidate,
                      deliberately not absorbed here (prd/55 q5). */}
                  {preview.synopsis ?? 'No summary available for this one.'}
                </Text>
              )}
            </ScrollView>
          </Dialog.ScrollArea>
        ) : null}
      </Dialog>
    </Portal>
  );
}

const useStyles = makeStyles((colors) => ({
  scrollArea: { maxHeight: 460, paddingHorizontal: spacing.lg },
  scrollContent: { paddingVertical: spacing.sm, gap: spacing.lg },
  imageBox: { alignItems: 'center', justifyContent: 'center', minHeight: 220 },
  synopsis: { color: colors.textMuted, lineHeight: 21 },
}));
