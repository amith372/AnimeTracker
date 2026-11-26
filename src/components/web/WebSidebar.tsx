// The left nav column of the wide-web layout (see useWebLayout.ts) — logo + wordmark, the three
// primary routes (Library/Discover/For you), and the MAL attribution line, matching the
// "AnimeTracker Web" design doc's sidebar. Deliberately just route nav: the design doc's sidebar
// also has a STATUS quick-filter section, but that's Library-screen-local state (searchQuery/
// statusFilter live in app/(tabs)/index.tsx), so it's rendered there instead of lifted up into this
// shared, cross-route component — see the plan this was built from for the reasoning.
import { usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text as NativeText, View } from 'react-native';
import { Text } from 'react-native-paper';
import { AtLogoMark } from '@/components/AtLogoMark';
import { MalAttribution } from '@/components/MalAttribution';
import { minTouchTarget, radii, spacing } from '@/theme/colors';
import { makeStyles, useThemeColors } from '@/theme/useTheme';
import { fontFamilies } from '@/theme/fonts';
import { WEB_SIDEBAR_WIDTH } from '@/hooks/useWebLayout';
import { webAria } from '@/a11y/webAria';
import { useHover } from '@/hooks/useHover';
import { usePressFeedback } from '@/hooks/usePressFeedback';
import { useDisplayName } from '@/account/displayName';

// Gradient-clipped text — a web-only CSS trick (background-clip:text) with no RN Paper/StyleSheet
// equivalent, so it bypasses the typed style system with a plain object. Only ever rendered here,
// which only ever mounts on web (see useIsWideWeb), so there's no native fallback to maintain.
//
// A function of the palette rather than a module const: the token rule at the head of
// src/theme/colors.ts is that nothing which draws holds its own colour. `brandGradient` happens to
// be pinned across both appearances (it is the mark), so the three stops this returns are in fact
// the same either way — but it is pinned *in useTheme.ts, on purpose*, which is the difference
// between a decision and a value nobody can reach.
function gradientWordmarkStyle(brand: readonly [string, string, string]) {
  return {
    backgroundImage: `linear-gradient(92deg, ${brand[0]}, ${brand[1]} 52%, ${brand[2]})`,
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    color: 'transparent',
  } as Record<string, string>;
}

const NAV_ITEMS = [
  { href: '/', label: 'Library' },
  { href: '/discover', label: 'Discover' },
  { href: '/recommend', label: 'For you' },
] as const;

export function WebSidebar() {
  const styles = useStyles();
  const colors = useThemeColors();
  const pathname = usePathname();
  const router = useRouter();
  const { name, loading: nameLoading } = useDisplayName();

  return (
    <View style={styles.sidebar}>
      <View style={styles.brandRow}>
        <AtLogoMark size={36} />
        <NativeText style={[styles.wordmark, gradientWordmarkStyle(colors.brandGradient)]}>AnimeTracker</NativeText>
      </View>
      {/* Nothing at all while the session resolves — see useDisplayName for why a greeting that
          corrects who it is addressing is worse than one that arrives a beat late. "Welcome back"
          is the honest fallback for a real account whose name we could not resolve; "Guest" there
          would be a lie about a permanent account. */}
      {!nameLoading && (
        <Text style={styles.greeting} numberOfLines={1}>
          {name != null ? `Welcome ${name}` : 'Welcome back'}
        </Text>
      )}
      <View style={styles.navList}>
        {NAV_ITEMS.map((item) => (
          <NavRow key={item.href} label={item.label} active={pathname === item.href} onPress={() => router.push(item.href)} />
        ))}
      </View>
      <View style={styles.footer}>
        <MalAttribution />
      </View>
    </View>
  );
}

function NavRow({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  const styles = useStyles();
  const colors = useThemeColors();
  const [hovered, hoverHandlers] = useHover();
  const press = usePressFeedback('row');
  return (
    <Pressable
      onPress={onPress}
      {...hoverHandlers}
      accessibilityRole="link"
      // `aria-current="page"`, not `accessibilityState={{ selected: active }}`, which this was until
      // 2026-11-26 — and the old prop was wrong twice over. `accessibilityState` is absent from
      // react-native-web's forwarded-prop allowlist, so it never reached the DOM; and
      // **`aria-selected` is not a valid attribute on `role="link"` in the first place**, so the
      // obvious one-word substitution would have been invalid ARIA rather than merely quiet. ARIA
      // 1.2 §8.6: authors MUST only use non-global states on a role supporting them, and user
      // agents MUST ignore them otherwise — a conformance violation *and* a no-op.
      // `aria-current` is the attribute for "this is the page you are on", `page` is its token, and
      // it is **the only one of these four that is global**, which is what makes it legal here.
      // See `docs/research/aria-state-attributes.md`.
      //
      // **No native half to preserve, which is why `accessibilityState` is deleted here rather than
      // kept as it is in `AppChip`.** `useWebLayout.ts` gates this whole component on
      // `Platform.OS === 'web'`, so it never renders on native at all and the prop it used to write
      // could not have been read even if it were forwarded. A web-only attribute in a web-only
      // component is free of the tension `AppChip`'s header describes.
      {...webAria({ currentPage: active })}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.navRow, active && styles.navRowActive, !active && hovered && styles.navRowHovered, !active && pressed && press]}
    >
      <View style={[styles.navDot, { backgroundColor: active ? colors.primary : colors.checkboxUnchecked }]} />
      <Text style={[styles.navLabel, { color: active ? colors.textPrimary : colors.textMuted }]}>{label}</Text>
    </Pressable>
  );
}

const useStyles = makeStyles((colors) => ({
  sidebar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: WEB_SIDEBAR_WIDTH,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    zIndex: 10,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: spacing.lg, paddingBottom: spacing.lg + 2 },
  wordmark: { fontFamily: fontFamilies.webSerifBold, fontSize: 17, letterSpacing: -0.2, color: colors.textPrimary },
  // Hangs off the brand row above rather than starting a block of its own: brandRow already pays
  // the bottom padding, so this only needs to clear the nav list beneath it.
  greeting: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 13,
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    marginTop: -spacing.sm,
  },
  navList: { gap: 2, paddingHorizontal: spacing.md },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: minTouchTarget,
    paddingHorizontal: 14,
    borderRadius: radii.sm + 2,
  },
  navRowActive: { backgroundColor: colors.hoverWash },
  // A weaker wash than the active row's, so the current route stays distinguishable from whatever
  // the cursor happens to be over — these previously shared one style.
  navRowHovered: { backgroundColor: colors.coverPlaceholder },
  navDot: { width: 7, height: 7, borderRadius: 2, flexShrink: 0 },
  navLabel: { fontFamily: fontFamilies.bodySemiBold, fontSize: 14 },
  footer: { marginTop: 'auto', paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
}));
