// Redirect target for MAL's OAuth callback (animetracker://auth). expo-router's own Linking
// listener always lands here on the incoming deep link — independent of, and reliably faster than,
// WebBrowser.openAuthSessionAsync's promise resolving back in whichever screen originally opened
// the browser (src/account/malLinkRepository.ts's signInWithMal/linkMalAccount). That screen can
// already be unmounted (replaced by this one) by the time its own await continues, so relying on it
// to finish the sign-in — read the handoff code, exchange it, setSession, navigate — silently lost
// the result. This screen is the one reliable landing spot, so it does that work itself instead.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { callMalOauthFinalize, callMalSessionExchange } from '@/api/edgeFunctions';
import { takeBindingSecret } from '@/account/bindingSecretStore';
import { supabase } from '@/account/supabaseClient';

export default function AuthCallbackScreen() {
  const router = useRouter();
  const { handoff, finalize, linked, malError } = useLocalSearchParams<{
    handoff?: string;
    // Plan 80 step 5 (prd/80): the link variant's one-time finalize code. It replaced `linked=1`,
    // which used to mean "the server already attached MAL" — the server no longer does that, so a
    // link is not complete until the finalize call below succeeds.
    finalize?: string;
    linked?: string;
    malError?: string;
  }>();
  // Guards against the effect re-running on a benign param-identity change — the handoff code is
  // single-use server-side anyway, but a double-run would still waste a network round trip.
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    (async () => {
      // Could be a failed "Continue with MyAnimeList" or a failed "Link MyAnimeList" — the redirect
      // URL is identical for both (see mal-oauth-callback's finishError), so there's no way to tell
      // which screen to send the error back to. Login is the reasonable default landing spot.
      if (typeof malError === 'string') {
        router.replace({ pathname: '/onboarding/login', params: { error: malError } });
        return;
      }
      if (typeof handoff === 'string') {
        try {
          // The binding secret this device kept at mal-oauth-start. Reading it clears it, so a
          // failed attempt cannot re-present a secret the next attempt's row was not minted with.
          // A missing one means the app was killed mid-flow: the exchange refuses and the user
          // retries, which is the accepted cost of not persisting it (bindingSecretStore.ts).
          const bindingSecret = takeBindingSecret();
          if (!bindingSecret) throw new Error('Please try signing in with MyAnimeList again.');
          const { session } = await callMalSessionExchange(handoff, bindingSecret);
          const { error } = await supabase.auth.setSession(session);
          if (error) throw error;
          router.replace('/');
        } catch (e) {
          const message = e instanceof Error ? e.message : 'Login failed.';
          router.replace({ pathname: '/onboarding/login', params: { error: message } });
        }
        return;
      }
      // The link variant's finalize (plan 80 step 5). This is where a link now commits: the
      // callback only staged the tokens, and mal-oauth-finalize requires this secret *and* the
      // signed-in session before it will write mal_accounts.
      if (typeof finalize === 'string') {
        const params: { linkError?: string } = {};
        try {
          const bindingSecret = takeBindingSecret();
          if (!bindingSecret) throw new Error('Please try linking MyAnimeList again.');
          await callMalOauthFinalize(finalize, bindingSecret);
        } catch (e) {
          params.linkError = e instanceof Error ? e.message : 'Linking failed.';
        }
        // Either way the account screen is the right landing spot — a fresh mount re-queries
        // mal_link_status, so a success needs no client-side state change and a failure shows its
        // sentence beside a link that is still unlinked. `linkError` is the param name
        // app/onboarding/account.tsx seeds its `message` from — see the comment there; a name it
        // does not read would make a failed link look like a silent success.
        router.replace({ pathname: '/onboarding/account', params });
        return;
      }
      if (linked === '1') {
        // Pre-plan-80 shape, kept only for a redirect already in flight across the deploy: the
        // server used to attach MAL itself and send `linked=1`. Nothing emits this any more.
        router.replace('/onboarding/account');
        return;
      }
      router.replace('/');
    })();
  }, [handoff, finalize, linked, malError, router]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
