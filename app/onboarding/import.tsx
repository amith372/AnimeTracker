// First-run MyAnimeList import — progress only, no checklist.
//
// This screen used to be the reconcile pass: it fetched the list, then handed the user a flat,
// collapsed checklist of their entire MAL history behind one Confirm button, and wrote nothing
// until they pressed it. For the audience PRODUCT.md names (a years-old list on which only
// season 1 of each finished show was ever marked) that was 250-plus expand-tick-collapse cycles
// in a single sitting, with the only copy of the import living in component state — so a reload,
// a backgrounded app or an accidental back lost every tick and re-ran the whole fetch.
//
// prd/5-reconcile-at-scale.md §7 q1 settled on option B: the import saves what MAL actually says
// the moment it has it and lands the user on a working Library, and the correcting happens later,
// against real rows, as ordinary non-destructive edits — surfaced by the Library's queue banner
// (src/components/ReconcileBanner.tsx) rather than by a gate. So all this screen does now is run
// the fetch, show how far it has got, save, and get out of the way.
//
// Two things follow from that and are deliberate:
//
//  - **The save is additive** (addImportedSeries, the insert-only `add_series` RPC), never the
//    destructive full replace this screen used to run. An account can reach a first import with a
//    library already in it — a guest who added shows in Discover and then linked MAL — and with
//    no checklist there is no longer a confirmation step in which to warn them. Insert-only means
//    there is nothing to warn about: a won't-watch mark, a manual status or a `liked` flag cannot
//    be lost by importing (PRD criterion 5).
//  - **A failed save is retried on its own**, without re-fetching. The fetched list is kept in
//    state, so the Retry on a save error re-sends what we already have; `add_series` counts a
//    duplicate (23505) as neither added nor failed, so re-sending a partially-applied batch is
//    safe and lands only what is missing.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import { addImportedSeries, markInitialImportComplete } from '@/repositories/AnimeRepository';
import { userFacingMessage } from '@/repositories/errorMessage';
import { runImport } from '@/repositories/ImportRepository';
import { GradientProgressBar } from '@/components/GradientProgressBar';
import { UntrackedListNotice } from '@/components/UntrackedListNotice';
import { layout } from '@/theme/colors';
import { makeStyles } from '@/theme/useTheme';
import type { ReconcileSeries } from '@/domain/reconcileSeries';
import type { UntrackedListEntry } from '@/domain/untrackedListEntries';

type ScreenState =
  | { kind: 'FETCHING_LIST' }
  | { kind: 'FETCHING_DETAILS'; completed: number; total: number }
  | { kind: 'SAVING'; series: ReconcileSeries[]; untracked: UntrackedListEntry[] }
  // The one state this screen stops in, and only when there is something to say: the rows on the
  // user's MAL list that produced nothing at all (plan 54 step 3). Reached *after* the save and
  // after the gate is stamped, so the one button on it is a navigation and not a commit.
  //
  // **Not a checklist and not a gate**, which is what keeps it inside prd/5's option B: there is
  // nothing to tick, nothing to confirm and nothing that can be got wrong by pressing the button.
  // What option B took away was 250 expand-tick-collapse cycles standing between the user and a
  // working library, not the import's ability to tell them what it did.
  | { kind: 'UNTRACKED'; untracked: UntrackedListEntry[] }
  // Two error states rather than one, because their retries cost very different things: a fetch
  // error has to start the MAL walk again, while a save error already holds everything it needs.
  | { kind: 'FETCH_ERROR'; message: string }
  | { kind: 'SAVE_ERROR'; message: string; series: ReconcileSeries[]; untracked: UntrackedListEntry[] };

export default function ImportScreen() {
  const styles = useStyles();
  const [state, setState] = useState<ScreenState>({ kind: 'FETCHING_LIST' });
  // The escape's own two bits of state, kept beside `state` rather than folded into the union: it
  // is an action taken *from* SAVE_ERROR, not a sixth thing the screen can be, and widening the
  // union would make every other branch carry fields that mean nothing to it. See leaveForLibrary.
  const [leaveBusy, setLeaveBusy] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const router = useRouter();

  /**
   * Writes the fetched import and leaves for the Library. Split out of the fetch so the SAVE_ERROR
   * retry can call it alone — see this file's header for why re-sending is safe.
   *
   * markInitialImportComplete is what closes the gate on app/(tabs)/index.tsx; it is stamped only
   * after a clean save, so an interrupted first run re-imports rather than stranding the user on
   * a half-filled Library with no way to finish.
   *
   * **That rule is kept, and `leaveForLibrary` below is the escape it was missing** (build_plan.md
   * 29b, prd/13-three-fixes-wave-2.md step 3). The reasoning above holds for an *interrupted* run;
   * it does not hold for one that will never succeed. A single series whose `add_series` fails
   * repeatably — a constraint the payload keeps violating rather than a blip — counts as `failed`
   * here forever, which left the stamp null forever, and app/(tabs)/index.tsx redirects any
   * MAL-linked account with a null stamp straight back to this screen. With Retry as the only
   * action on a headerless route, that was an account with no way to the Library, to Account, or
   * out at all. What was missing was the way out, not the rule.
   */
  const save = useCallback(
    async (series: ReconcileSeries[], untracked: UntrackedListEntry[]) => {
      setState({ kind: 'SAVING', series, untracked });
      try {
        const { failed } = await addImportedSeries(series);
        if (failed > 0) {
          setState({
            kind: 'SAVE_ERROR',
            message: `${failed} of ${series.length} shows could not be saved. Try again — the ones that worked are already in your library.`,
            series,
            untracked,
          });
          return;
        }
        await markInitialImportComplete();
        // The stamp first, then the notice: UNTRACKED is terminal, so anything that has to happen
        // before the user leaves has to have happened before they are shown it. An import that
        // skipped nothing — the common case — still goes straight through, which is the whole of
        // prd/5's option B and is not what this step changes.
        if (untracked.length > 0) {
          setState({ kind: 'UNTRACKED', untracked });
          return;
        }
        router.replace('/');
      } catch (e) {
        setState({
          kind: 'SAVE_ERROR',
          message: userFacingMessage(e, 'Could not save your library. Nothing was lost — try again.'),
          series,
          untracked,
        });
      }
    },
    [router],
  );

  /**
   * The way out of a save that will not succeed — the second action on SAVE_ERROR, and the whole
   * of 29b (PRD 13 §6 q1 A). Stamps the gate and leaves, so the Library stops redirecting back
   * here.
   *
   * **What makes stamping an incomplete import honest is that the missing shows are recoverable
   * from where it sends you.** "Check for new shows" off the Library's ⋯ menu runs
   * ImportRepository.runAdditiveSync, which reports series with *no overlap at all* with the
   * existing library — and a series whose `add_series` failed is wholly absent, so it has no
   * overlap and is exactly what that screen finds. The escape costs the user one menu item, not
   * their list. The button's own note says so, because a remedy nobody can find is not one.
   *
   * Deliberately not the primary action, and deliberately not gated behind a Retry count: Retry
   * stays first for the blip case, and a user reading "N of 400 could not be saved" after a second
   * attempt is better served by a visible choice than by one that appears on a schedule.
   *
   * **It catches its own failure**, which the PRD did not call for and the implementation did: the
   * stamp is itself a network write, so on the failure most likely to have caused the save error
   * in the first place — no connection — an uncaught version of this would do nothing at all and
   * say nothing, which is 29a's defect rebuilt one screen over.
   */
  const leaveForLibrary = useCallback(async () => {
    setLeaveBusy(true);
    setLeaveError(null);
    try {
      await markInitialImportComplete();
      // No setLeaveBusy(false) on this path on purpose: the screen is being replaced, and clearing
      // it would flash the button live again underneath the navigation.
      router.replace('/');
    } catch (e) {
      setLeaveBusy(false);
      setLeaveError(userFacingMessage(e, 'Could not open your library just yet. Try again in a moment.'));
    }
  }, [router]);

  const startImport = useCallback(() => {
    setState({ kind: 'FETCHING_LIST' });
    runImport((progress) => {
      switch (progress.kind) {
        case 'FETCHING_LIST':
          setState({ kind: 'FETCHING_LIST' });
          break;
        case 'FETCHING_DETAILS':
          setState({ kind: 'FETCHING_DETAILS', completed: progress.completed, total: progress.total });
          break;
        case 'READY':
          // Straight through to the write — this is the whole of option B. An empty MAL list is
          // saved as nothing and still stamps the gate, so an account with no list reaches the
          // Library's empty state instead of importing again on every launch.
          void save(progress.series, progress.untracked);
          break;
        case 'FAILED':
          setState({ kind: 'FETCH_ERROR', message: progress.message });
          break;
      }
    });
  }, [save]);

  // Guards against a double-mount firing runImport() twice — same pattern as app/auth.tsx and
  // app/oauth-complete.tsx, and kept from the screen this replaced for a measured reason: two
  // mal-import invocations were booting in the same second and the platform dropped one of them
  // (EarlyDrop) rather than queuing it, surfacing as a generic "mal-import failed". Deliberately
  // does not guard the Retry buttons — those should always start a fresh attempt.
  const ranInitialImport = useRef(false);
  useEffect(() => {
    if (ranInitialImport.current) return;
    ranInitialImport.current = true;
    startImport();
  }, [startImport]);

  if (state.kind === 'FETCH_ERROR' || state.kind === 'SAVE_ERROR') {
    return (
      <View style={styles.center}>
        <Text variant="bodyLarge" style={styles.error}>
          {state.message}
        </Text>
        <Button
          mode="contained"
          onPress={state.kind === 'SAVE_ERROR' ? () => void save(state.series, state.untracked) : startImport}
          disabled={leaveBusy}
        >
          Retry
        </Button>
        {/* SAVE_ERROR only, and the asymmetry is the point (PRD 13 §7 edge case 4): a save error is
            the one that strands the user, because the gate on app/(tabs)/index.tsx reads a stamp
            this screen is the only thing that can set. A FETCH_ERROR has nothing saved to leave
            with and no reason to mark the import done, so it keeps Retry alone. */}
        {state.kind === 'SAVE_ERROR' && (
          <>
            <Button mode="text" onPress={() => void leaveForLibrary()} loading={leaveBusy} disabled={leaveBusy}>
              Go to my library anyway
            </Button>
            {/* Names the remedy, because the honesty of stamping an incomplete import rests
                entirely on the user being able to find it — see leaveForLibrary. */}
            <Text variant="bodySmall" style={styles.note}>
              The shows that didn&apos;t save aren&apos;t lost. &ldquo;Check for new shows&rdquo; in your
              library&apos;s ⋯ menu will find them again.
            </Text>
            {leaveError !== null && (
              <Text variant="bodyMedium" style={styles.leaveError}>
                {leaveError}
              </Text>
            )}
          </>
        )}
      </View>
    );
  }

  if (state.kind === 'UNTRACKED') {
    return (
      // A ScrollView, not the `center` View the other states use: this is the one branch whose
      // height is the user's data rather than a fixed line of text, and a list of thirty ONAs on a
      // phone has to be reachable. `maxShown` is therefore left off — the notice caps itself only
      // where it sits above something else.
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        // So the button is reachable with a keyboard on web after the list, and so a short list
        // still centres rather than hugging the top.
        showsVerticalScrollIndicator
      >
        <UntrackedListNotice entries={state.untracked} />
        {/* The only action, and it commits nothing: the save has already landed and the gate is
            already stamped by the time this branch renders (see save). */}
        <Button mode="contained" onPress={() => router.replace('/')}>
          Go to my library
        </Button>
      </ScrollView>
    );
  }

  if (state.kind === 'FETCHING_DETAILS') {
    return (
      <StatusView
        message={`Reading season and movie details (${state.completed}/${state.total})...`}
        note="You'll land on your library when this finishes — nothing to tick first."
        progressFraction={state.total > 0 ? state.completed / state.total : undefined}
      />
    );
  }
  if (state.kind === 'SAVING') {
    return <StatusView message="Saving your library..." />;
  }
  return <StatusView message="Fetching your MyAnimeList..." />;
}

/** The whole of this screen's chrome: one spinner or bar, one line of what is happening, and an
 * optional second line of what happens next. Kept local rather than shared with the new-shows
 * screen — that one is a checklist with a status view bolted on, this one is nothing but the
 * status view, and the two have no reason to move together. */
function StatusView({
  message,
  note,
  progressFraction,
}: {
  message: string;
  note?: string;
  progressFraction?: number;
}) {
  const styles = useStyles();
  return (
    <View style={styles.center}>
      {progressFraction !== undefined ? (
        <View style={styles.progressBarWrap}>
          <GradientProgressBar progress={progressFraction} />
        </View>
      ) : (
        <ActivityIndicator size="large" />
      )}
      <Text variant="bodyLarge" style={styles.message}>
        {message}
      </Text>
      {note !== undefined && (
        <Text variant="bodySmall" style={styles.note}>
          {note}
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12, backgroundColor: colors.background },
  message: { color: colors.textPrimary, textAlign: 'center' },
  note: { color: colors.textMuted, textAlign: 'center', maxWidth: 320 },
  error: { color: colors.textPrimary, textAlign: 'center' },
  // `colors.red`, unlike `error` above: that one is the screen's own account of what happened and
  // sits under a Retry that addresses it, where this is the escape itself failing and needs to
  // read as a second, different problem. The palette's one error voice — the same token
  // app/onboarding/login.tsx and privacy.tsx use.
  leaveError: { color: colors.red, textAlign: 'center', maxWidth: 320 },
  progressBarWrap: { width: 200 },
  // The UNTRACKED branch's own two styles. `justifyContent: 'center'` on the *content* container,
  // not the ScrollView, so a short list sits centred and a long one scrolls from the top instead
  // of being clipped at both ends — the one layout mistake this shape invites.
  scroll: { flex: 1, backgroundColor: colors.background },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
    maxWidth: layout.onboardingColumn,
    width: '100%',
    alignSelf: 'center',
  },
}));
