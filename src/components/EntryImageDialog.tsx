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
import { InlineLoadFailure } from './InlineLoadFailure';
import { SeriesTitleText } from './SeriesTitleText';
import { previewFor, type HeldEntryPreview } from '@/domain/entryPreview';
import { getEntryPreview } from '@/repositories/EntryImageRepository';
import { NO_SUMMARY_MESSAGE } from '@/repositories/SynopsisRepository';
import { userFacingMessage } from '@/repositories/errorMessage';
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
  // Bumped by "Try again". The effect below is keyed on the entry, and a retry does not change the
  // entry — so without a dependency that moves, pressing the button would clear the held failure
  // and then sit on a spinner forever with no fetch behind it (prd/57 sign-off finding 6, which
  // prices the same counter on the two screen sites).
  const [attempt, setAttempt] = useState(0);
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
    getEntryPreview(requestedMalId)
      .then((fetched) => {
        // `cancelled` stays, but it means something different now. A late write is harmless either
        // way — the wrong entry's data fails the identity check and the right entry's data *is* the
        // right data — so this no longer guards correctness. It guards setState on an unmounted
        // tree, which is the only reason left to keep it. Said explicitly because the next reader
        // would otherwise be correct to delete it as redundant.
        if (!cancelled) {
          setHeld({ malId: requestedMalId, outcome: 'loaded', imageUrl: fetched.imageUrl, synopsis: fetched.synopsis });
        }
      })
      .catch((e: unknown) => {
        // `getEntryPreview` throws now rather than returning a success-shaped pair of nulls, which
        // is the whole of plan 71: that value was byte-identical to a successful fetch of a season
        // MAL has no synopsis for, so this dialog printed NO_SUMMARY_MESSAGE — a confident fact
        // about the show — about a request that had failed.
        //
        // The failure is tagged with the **requested** id, exactly as the success is, so a late
        // rejection for entry A cannot be drawn under entry B's title. And the sentence is worded
        // here rather than in the repository: userFacingMessage gives an offline device its own
        // actionable line ("Can't reach the server…") and everything else this fallback, because
        // mal-anime-detail flattens every MAL failure into a 500 whose body is developer text
        // (prd/57 finding 3).
        if (!cancelled) {
          setHeld({
            malId: requestedMalId,
            outcome: 'failed',
            message: userFacingMessage(e, "Couldn't load this summary just now."),
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [entry, attempt]);

  /** Re-issues the fetch for the entry on screen, and drops the failure while it is in flight.
   *
   * Both halves are required. Clearing is what puts the spinner back — and what guarantees the
   * failure can never be re-served as though it were an answer, which a stored result keyed only by
   * malId otherwise would be (prd/57 criterion 5, finding 8). The counter is what makes the effect
   * run again, the entry not having changed. No new MAL request pattern: this re-issues the same
   * getAnimeDetailCached call, which answers from the shared api_cache row if one is warm. */
  function retry() {
    setHeld(null);
    setAttempt((current) => current + 1);
  }

  /** Dismiss, dropping a held failure on the way out.
   *
   * Without this, re-opening the same entry after a failure would paint that failure on the first
   * frame — it satisfies the identity check — and keep it there until the refetch resolved. That is
   * a stale answer presented as the current one, which is the family of defect plan 69 removed from
   * this component and criterion 5 forbids. A *success* is deliberately kept: re-opening an entry
   * whose preview is already in hand is ready by construction, and that is plan 69's q2. */
  function dismiss() {
    if (held?.outcome === 'failed') setHeld(null);
    onDismiss();
  }

  return (
    <Portal>
      {/* Each branch is guarded on its own rather than wrapped together in a fragment. Paper's
          Dialog clones every child to inject a `style` (it rounds the first and last child's
          corners), so a single <>…</> child receives that style and React rejects it — a Fragment
          takes only `key` and `children`, and the console error fired every time this opened.
          React.Children.toArray drops the nulls, so Paper still sees Title and ScrollArea as its
          first and last children and styles them correctly. */}
      <Dialog visible={entry !== null} onDismiss={dismiss} style={dialogStyle}>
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
                {/* A failure draws no cover box at all. The placeholder ground is a 200x280 slab of
                    the warm `coverPlaceholder` token, and under a failure sentence it reads as
                    "this season has no art" — a second claim about the show, made by a layout
                    rather than by a word. A null `imageUrl` is a real answer (MAL omits
                    `main_picture` occasionally) and keeps its box; a failure is not. */}
                {preview?.outcome === 'loaded' ? (
                  <CoverImage url={preview.imageUrl} width={200} height={280} />
                ) : preview?.outcome === 'failed' ? null : (
                  <ActivityIndicator />
                )}
              </View>
              {preview?.outcome === 'failed' && (
                /* The retry sits inside a Paper `Dialog.ScrollArea`, which is not a pressable
                   region — so unlike the two screen sites, nothing here had to be replaced to make
                   room for a Paper Button (prd/57 finding 3). */
                <InlineLoadFailure message={preview.message} onRetry={retry} />
              )}
              {preview?.outcome === 'loaded' && (
                <Text variant="bodyMedium" style={styles.synopsis}>
                  {/* MAL has no synopsis at all for plenty of individual seasons — saying so beats
                      an unexplained empty gap under the cover. Reached only for a preview that
                      **resolved** for *this* entry: `previewFor` returns the tagged object rather
                      than a boolean, so "resolved, and empty" is tellable both from "nothing yet"
                      (null) and from "the fetch threw" (`outcome: 'failed'`). That second
                      distinction is plan 71 — this line used to be what a 429, a timeout and an
                      unreachable network all printed.

                      One string, shared with the preview screen's two registers, so one fact is
                      not worded two ways. It used to read "No summary available for this one." here
                      (prd/57 q4). */}
                  {preview.synopsis ?? NO_SUMMARY_MESSAGE}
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
