// Root layout — every screen renders inside this. Real data flows in via login + import (see
// app/(tabs)/index.tsx's auth/import gate); there's no local database to migrate or seed anymore
// (direct-Postgres cutover — see CLAUDE.md's "What this is") so the only real boot gate left is
// fonts — and as of plan 33 step 3 that gate holds back **one** of the two font loads, not both.
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { PaperProvider, Text } from 'react-native-paper';
import { isSupabaseConfigured } from '@/account/supabaseClient';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { queryClient } from '@/repositories/queryClient';
import { persistOptions } from '@/repositories/queryPersister';
import { startLibraryRealtime } from '@/repositories/realtime';
import { usePaperTheme } from '@/theme/theme';
import { useThemeColors } from '@/theme/useTheme';
import { blockingFontsToLoad, deferredFontsToLoad } from '@/theme/fonts';

type PaperIconProps = { name: string; size: number; color?: string };

// Paper renders its icons (checkboxes, chips, etc.) through this callback rather than
// auto-detecting a font — Expo apps use @expo/vector-icons since its fonts are already bundled
// by Expo, unlike react-native-vector-icons which needs manual native font linking.
//
// **This callback must not call hooks.** Paper *invokes* it — `icon({ name, color, size })`,
// inside the SettingsConsumer render prop in its own Icon component — rather than rendering it as
// `<Icon />`, so a hook here is a hook called outside any component's body. One was added with
// the dark-mode work and threw "Invalid hook call" on every screen carrying a Paper icon (an
// IconButton, a checkbox, a chip). Returning an element instead puts the appearance lookup inside
// PaperIconGlyph below, which React does render as a component, where the hook is legal.
const renderPaperIcon = (props: PaperIconProps) => <PaperIconGlyph {...props} />;

function PaperIconGlyph({ name, size, color }: PaperIconProps) {
  // The fallback follows the appearance rather than being a hardcoded black: Paper leaves `color`
  // undefined for a few of its own icons, and a black glyph on dark's near-black surface is an
  // icon that simply isn't there.
  const colors = useThemeColors();
  return <MaterialCommunityIcons name={name as never} size={size} color={color ?? colors.textPrimary} />;
}

// Hoisted so the settings object keeps one identity for the life of the process: it is a context
// value, and a fresh object every render re-renders every Paper icon in the tree.
const paperSettings = { icon: renderPaperIcon };

export default function RootLayout() {
  // Two calls, not one — plan 33 step 3 / prd/17-font-payload.md decision 1. `useFonts` returns a
  // single boolean for the map it was given, so a gate that holds back some faces and not others is
  // two calls rather than a flag. The app used to draw nothing until all eight faces resolved
  // (15,497.9 KB on a cold web load), which `ui-ux-pro-max` read as FOIT taken to its limit: not
  // invisible text but an invisible application, on the critical path for every arrival including
  // the stranger opening a share link.
  //
  // titleFontError deliberately doesn't block rendering below — falling back to the system font
  // beats never showing the app at all if a font fails to load.
  const [titleFontLoaded, titleFontError] = useFonts(blockingFontsToLoad);
  // Called for its effect and nothing else: this is what starts the body and web-serif faces
  // loading, and the render below never waits on the result. Deliberately not destructured — a
  // `loaded` flag from this call has no legitimate reader, and the one illegitimate use (adding it
  // to the early return below) is the whole thing this split undoes. Its own failure needs no
  // branch for the same reason the blocking one's doesn't: unregistered families fall back.
  useFonts(deferredFontsToLoad);
  const theme = usePaperTheme();
  // For the native header's screenOptions below. Called up here with the other hooks because the
  // two early returns underneath (backend unconfigured, fonts still loading) must not sit between
  // a hook and its component.
  const colors = useThemeColors();

  // Realtime -> query-invalidation wiring (src/repositories/realtime.ts) replaces the old
  // Phase 9/10 outbox/pull sync engine entirely — there's no local mirror to reconcile anymore,
  // just the cache TanStack Query already holds. Not gated on anything: it subscribes/resubscribes
  // itself as the auth session changes.
  useEffect(() => startLibraryRealtime(), []);

  // A blank .env used to still leave the app fully working (everything was local SQLite). Now it's
  // completely non-functional — every read/write goes straight to Postgres — so a misconfigured
  // clone should fail loudly here rather than silently render an empty library forever.
  if (!isSupabaseConfigured) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text variant="bodyLarge" style={{ textAlign: 'center' }}>
          Backend not configured — see CLAUDE.md's Setup/secrets section for EXPO_PUBLIC_SUPABASE_URL
          / EXPO_PUBLIC_SUPABASE_ANON_KEY.
        </Text>
      </View>
    );
  }

  // The title face only. Everything else paints in the system face and swaps when it arrives.
  if (!titleFontLoaded && !titleFontError) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    // `PersistQueryClientProvider` rather than a plain `QueryClientProvider` — plan 19 step 3. It
    // is the same provider plus a restore: the library is read off disk and painted, then
    // revalidated against Postgres underneath. Which queries are eligible, for how long, and why
    // it is an allowlist rather than a purge are all in `src/domain/persistedQueries.ts`; this
    // file deliberately holds no policy of its own.
    //
    // It renders children immediately rather than blocking on the restore, so a device with
    // unreadable storage behaves exactly as the app did before this existed.
    <PersistQueryClientProvider client={queryClient} persistOptions={persistOptions}>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
          <PaperProvider theme={theme} settings={paperSettings}>
            {/* "auto" rather than a hardcoded "dark": the bar's icons have to invert with the
                appearance, or they vanish into whichever background they're sitting on. */}
            <StatusBar style="auto" />
            {/* Guardrail #5's "without crashing", at the root: a render body that throws anywhere
                under the navigator used to unmount the entire tree and leave a white screen. This
                catches it inside PaperProvider, so the fallback renders with the real theme, and
                offers a Try again that re-mounts the Stack. See src/components/ErrorBoundary.tsx.
                It sits around the Stack rather than around the providers because a crash that
                took the QueryClient or the theme with it would have nothing left to draw with. */}
            <ErrorBoundary context="root" recovery="retry">
              {/* The native header had no theme at all — React Navigation drew its own default
                  #FFFFFF bar with near-black text over a #17130F page in dark, on all four screens
                  that show one (Account, Your data, New shows, Unfinished shows). Nothing else in
                  the tree handed the navigator a theme: no headerStyle, no headerTintColor, no
                  DarkTheme.
                  `surface` rather than `background` so the bar reads as a bar — MD3's top app bar
                  sits on a surface, and flush against the page the title would float with no edge.
                  In light this resolves to #FFFFFF, which is what the default already drew. */}
              <Stack
                screenOptions={{
                  headerTitleAlign: 'center',
                  headerStyle: { backgroundColor: colors.surface },
                  headerTintColor: colors.textPrimary,
                  headerTitleStyle: { color: colors.textPrimary },
                }}
              >
                {/* The bottom-tab group (Library/Discover/For you) is its own nested navigator with
                    its own header handling — headerShown false here so it doesn't get a second,
                    redundant native header on top of the tab bar. */}
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                {/* headerShown:false — the screen draws its own gradient banner with a back button,
                    see app/series/[id].tsx. */}
                <Stack.Screen name="series/[id]" options={{ headerShown: false }} />
                {/* Same reasoning as series/[id] — see app/series/preview.tsx. */}
                <Stack.Screen name="series/preview" options={{ headerShown: false }} />
                <Stack.Screen name="onboarding/login" options={{ title: 'Log in', headerShown: false }} />
                <Stack.Screen name="onboarding/account" options={{ title: 'Account' }} />
                <Stack.Screen name="onboarding/privacy" options={{ title: 'Your data' }} />
                <Stack.Screen name="auth" options={{ headerShown: false }} />
                {/* No header: it is reached by a Redirect from the Library gate, so there is nothing
                    behind it to go back to, and a back arrow on a screen that writes and then leaves
                    on its own is one tap away from an account with half an import. */}
                <Stack.Screen name="onboarding/import" options={{ headerShown: false }} />
                <Stack.Screen name="onboarding/new-shows" options={{ title: 'New shows on MyAnimeList' }} />
                {/* The reconcile review surface (app/reconcile.tsx). Outside onboarding/ because it
                    is not onboarding — it is reached from the Library's banner, whenever the user
                    feels like it, and keeps the native header's back arrow because there is almost
                    always something behind it to go back to. **Almost**: being a permanent route
                    makes /reconcile linkable and refreshable on web, and that case used to leave
                    the drained state's only button doing nothing on every tap (plan 26d). The
                    screen's exit goes through useBackDestination now, whose null case replaces to
                    the Library; the native arrow is React Navigation's own and hides itself when
                    there is nothing to pop. */}
                <Stack.Screen name="reconcile" options={{ title: 'Unfinished shows' }} />
                {/* Plan 4's public page. headerShown:false because a viewer has no app around this
                    screen — a native header would offer a back button to nothing and label the page
                    as part of an app they don't have. It draws its own heading instead. Outside
                    (tabs) deliberately: the login-and-consent gate runs on that group's index route,
                    and a stranger must
                    reach this with no session and no redirect. */}
                {/* Plan 21 step 3's password-reset landing. headerShown:false and outside
                    (tabs) for the same two reasons s/[slug] is: the person arriving has no session
                    (they came from an email), so a route inside the tabs group would bounce them
                    off the Library's login gate, and a native header would offer a back button to
                    nothing. It draws its own heading per state. */}
                <Stack.Screen name="reset-password" options={{ headerShown: false }} />
                <Stack.Screen name="s/[slug]" options={{ headerShown: false }} />
              </Stack>
            </ErrorBoundary>
          </PaperProvider>
        </SafeAreaView>
      </SafeAreaProvider>
    </PersistQueryClientProvider>
  );
}
