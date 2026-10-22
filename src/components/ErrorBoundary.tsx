// The two error boundaries the app never had — `CLAUDE.md` guardrail #5 ("handle errors, empty
// responses, and expired tokens without crashing; surface a retry") asks for exactly this, and
// until 2026-10-22 the tree contained zero of them.
//
// What that cost: React unmounts the *whole* tree when a render body throws and nothing catches
// it, so any one bad value anywhere produced a white screen with no words and no way out but
// killing the app. The exposure is not hypothetical — the 2026-10-20 design review found three
// render-body reads of values the domain does not guarantee.
//
// **Two instances, because the two audiences have different recoveries available to them:**
//
//  - `app/_layout.tsx` wraps the `<Stack>` inside `PaperProvider`, so this fallback renders with
//    the real theme and a working **Try again** — the signed-in user still has an app around them,
//    and re-mounting the navigator is a genuine recovery from a transient bad value.
//  - `app/s/[slug].tsx` wraps the public page's own body. Its visitor has no session, no app and
//    nothing to navigate to, so the only honest instruction is **reload the page**, and the
//    message says that in words rather than offering a retry that re-runs the same render.
//
// **Why a class.** `componentDidCatch`/`getDerivedStateFromError` have no hook equivalent; React
// has never shipped one. This is the one class component in the tree and it is not a style choice.
//
// **The log carries no PII** (CLAUDE.md's "no secrets, tokens, or PII in logs"): the error's name
// and message plus React's component stack, which is a list of component names. Nothing reads the
// session, the account, the library rows or the error's own `cause`/response body, any of which
// could carry a user's email or a Supabase token. Swallowing the error silently would be its own
// failure — a crash nobody can see is a crash nobody fixes.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Component, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';

type Recovery = 'retry' | 'reload';

type ErrorBoundaryProps = {
  children: ReactNode;
  /** Names the boundary in the log line, so a crash says which of the two caught it. A constant
   * string from the call site — never a title, a slug or anything a user typed. */
  context: string;
  /** `retry` re-mounts the subtree; `reload` tells a visitor with no app around them to reload
   * the page. See the file header for why the public page gets the second one. */
  recovery: Recovery;
};

type ErrorBoundaryState = {
  /** Whether a descendant threw. Only the fact, not the error — the fallback shows the app's own
   * words, never a React/Supabase/PostgREST string written for a developer (the same rule
   * `src/repositories/errorMessage.ts` enforces for caught errors). */
  crashed: boolean;
  /** Bumped by Try again. It is the `key` of the wrapper below, which is what makes a retry a
   * fresh mount rather than a re-render of the same broken component instances — without it a
   * screen holding bad state in a `useState` would throw again immediately. */
  attempt: number;
};

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { crashed: false, attempt: 0 };

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { crashed: true };
  }

  // The logging half. React calls this *after* the fallback is already committed, so nothing the
  // user sees depends on it.
  componentDidCatch(error: Error, info: { componentStack?: string | null }): void {
    // The only console call in the client tree, and deliberate: there is no logging service here
    // and a swallowed crash is the failure mode the check explicitly looks for.
    console.error(
      `[ErrorBoundary:${this.props.context}] ${error.name}: ${error.message}`,
      info.componentStack ?? '(no component stack)',
    );
  }

  private reset = (): void => {
    this.setState((previous) => ({ crashed: false, attempt: previous.attempt + 1 }));
  };

  render(): ReactNode {
    if (this.state.crashed) {
      return <CrashFallback recovery={this.props.recovery} onRetry={this.reset} />;
    }
    return <View key={this.state.attempt} style={{ flex: 1 }}>{this.props.children}</View>;
  }
}

/**
 * What a caught crash looks like. Deliberately the same shape as
 * `src/components/LoadFailure.tsx` — muted icon, one sentence, one contained button — so a failure
 * reads the same wherever the user meets one, but with its own copy: `LoadFailure` says "we
 * couldn't read your data", which is a claim about the network and would be a lie here.
 *
 * Split out as a function component because the fallback needs the theme hooks, which the class
 * above cannot call.
 */
function CrashFallback({ recovery, onRetry }: { recovery: Recovery; onRetry: () => void }) {
  const styles = useStyles();
  const colors = useThemeColors();
  // The public page's visitor is on the web by definition (a stranger with a URL), and there
  // `location.reload()` is the recovery its message names. On native the same route is reachable
  // only in dev, so it falls back to the re-mount rather than naming an action nobody can take.
  const canReload = recovery === 'reload' && Platform.OS === 'web' && typeof window !== 'undefined';
  return (
    <View style={styles.container}>
      {/* Muted, not red: the status palette's clay red belongs to the Dropped watch-status
          (DESIGN.md's One Status, One Color rule), and this is not a status. */}
      <MaterialCommunityIcons name="alert-circle-outline" size={40} color={colors.textMuted} />
      <Text variant="titleMedium" style={styles.title}>
        Something went wrong
      </Text>
      <Text variant="bodyMedium" style={styles.body}>
        {canReload
          ? 'Reload the page to try again. Nothing on your list was changed.'
          : 'This screen stopped working. Nothing on your list was changed.'}
      </Text>
      <Button
        mode="contained"
        buttonColor={colors.primary}
        onPress={canReload ? () => window.location.reload() : onRetry}
      >
        {canReload ? 'Reload the page' : 'Try again'}
      </Button>
    </View>
  );
}

const useStyles = makeStyles((colors) => ({
  // `background`, not transparent: this replaces a whole screen, and on native the thing behind it
  // is the bare window.
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  title: { textAlign: 'center', color: colors.textPrimary },
  // textPrimary rather than textFaint for the same reason LoadFailure's message is: it is the only
  // thing on screen and sits under the 4.5:1 floor in Faint Ink.
  body: { textAlign: 'center', color: colors.textPrimary, maxWidth: 340 },
}));
