# Package layout — where things live

**Moved out of `CLAUDE.md` on 2026-12-10**, with the `## Setup / secrets` section, so that the file
every session loads is rules and conventions. **Nothing was reworded in the move** — the same rule
the `SPECS.md` split (plan 2) was made under.

**This is a map, not a rule**, which is why it is read on demand: it answers "where does this go"
and "what already exists", and it is the kind of document that goes stale quietly. If it disagrees
with the tree, the tree is right and this file is what needs correcting.

⚠️ **It did go stale, and nothing noticed for five days** — corrected 2026-12-15 against the tree,
after the map had been carrying a `src/context/` that does not exist, no `app/(tabs)/` group at all
(so three of its six screen paths did not resolve), six missing routes including `s/[slug].tsx`,
four missing `src/` directories, and a `__tests__/` claim of a 1:1 mirror where there were 120 test
files to 39 domain modules. **Every directory that exists is named here now, so an absent one is a
real absence.**

✅ **A test reads this file as of 2026-12-19** — `__tests__/setupPointers.test.ts`, plan 87 step 4.
Plan 83 measured that nothing did and left it standing; that is no longer true. It asserts **paths,
in both directions**: every path the tree below names resolves, and every directory under `app/` and
`src/` is named here. ⚠️ **It does NOT assert the counts** — "24 modules", "11 of 24", "124 files",
"41 domain modules" — and those are therefore still held by a session measuring them, and still drift.
They were measured again on 2026-12-19 and two of them had: 120 test files was 124, and 39 domain
modules was 41. A count assertion was considered and left out, because it would go red on every test
file added, which teaches a session to edit the test rather than the map.

Reachable only because `CLAUDE.md`'s "Where to read" table points at it.

```
app/                        // Expo Router routes — file path = screen
├── _layout.tsx               // root layout: fonts, PersistQueryClientProvider, Realtime wiring,
│                             //   SafeAreaProvider, PaperProvider, ErrorBoundary, Stack
├── (tabs)/                   // the 3 primary screens as a bottom tab group; wide web swaps the bar
│   │                         //   for a left sidebar (src/hooks/useWebLayout.ts)
│   ├── _layout.tsx             // the tab group itself
│   ├── index.tsx               // Library screen — AND the route the login-and-consent gate runs on
│   │                         //   (the gate itself: src/components/library/useLibraryGate.tsx)
│   ├── discover.tsx            // search/browse to add unwatched anime
│   └── recommend.tsx           // recommendations + "catch up"
├── series/[id].tsx            // Series Detail — tap-to-mark
├── series/preview.tsx         // not-yet-tracked preview, reached from "For you" alone
├── onboarding/                // login (MAL sign-in/guest/email) + import (progress only) + new-shows (the additive MAL sync's checklist) + privacy + account (create/log in, link MAL, convert a guest)
├── auth.tsx                   // native MAL OAuth redirect target (animetracker://auth)
├── oauth-complete.tsx         // web MAL OAuth popup landing page
├── reconcile.tsx              // the reconcile review surface — a resumable queue, not a gate
├── reset-password.tsx         // where an emailed reset link lands
└── s/[slug].tsx                // the public share page a stranger opens (SPECS.md §9)
                               //   the last four, and series/*, sit OUTSIDE (tabs)/ on purpose:
                               //   the gate runs on (tabs)/index.tsx and would bounce them
src/
├── api/                      // MAL DTOs + Edge Function client (≈ old data/remote)
│   ├── malDataApi.ts           // typed MAL DTOs — implementation calls edgeFunctions.ts, not MAL directly
│   ├── edgeFunctions.ts        // typed supabase.functions.invoke() wrappers, one per Edge Function
│   └── concurrency.ts          // bounded parallelism for fan-out reads
├── repositories/              // ≈ old data/repository — the only thing screens touch. 24 modules;
│   │                          //   the ones below are the load-bearing ones, not the whole list
│   ├── AnimeRepository.ts      // library reads (use*  hooks, TanStack Query) + writes (optimistic)
│   ├── seriesMapping.ts        // Postgres row <-> domain Series/SeriesEntry mapping
│   ├── realtime.ts             // Realtime subscription -> query invalidation (replaces the old sync engine)
│   ├── queryClient.ts          // TanStack Query singleton + query-key registry
│   ├── queryPersister.ts       // the disk persister behind PersistQueryClientProvider
│   ├── TasteProfileRepository.ts // reads/writes taste_profiles; sequences payload → model → row
│   ├── ShareRepository.ts      // the owner's share link: create/rename/revoke (§9)
│   ├── SharedLibraryRepository.ts // the viewer's read of a slug, + sharedLibraryMapping.ts (payload → derived status)
│   ├── SyncRepository.ts       // thin client of the monthly-sync Edge Function
│   ├── MalPushRepository.ts    // the app's one write path to MAL (§8)
│   └── apiCache.ts             // shared Postgres api_cache table — MAL response cache, guardrail #3
├── domain/                   // plain models + derivation logic (status, grouping) — pure, unit-tested
├── account/                  // Supabase account system
│   ├── supabaseClient.ts       // client singleton (AsyncStorage-backed session)
│   ├── accountRepository.ts    // email/password sign-up/login/logout + useAccountSession
│   ├── guestMode.ts             // anonymous-auth guest sign-in + useIsGuest
│   ├── malLinkStatus.ts        // platform-agnostic isMalLinked/useMalLinkStatus
│   ├── malLinkRepository.ts    // native OAuth trigger (signInWithMal/linkMalAccount)
│   ├── malLinkRepository.web.ts // web OAuth trigger — Metro picks this over the .ts on web builds
│   └── bindingSecretStore(.web).ts // the OAuth binding secret, same platform split
├── components/                // UI pieces below the route level — those shared by 2+ screens (poster tile, add-status dialog, ShareListDialog), AND one subdirectory per screen for the pieces only that screen draws (plan 97 q1 (a), 2026-12-27: every file under app/ is a route, so nothing can sit beside the route file that uses it)
│   ├── web/                     // wide-web chrome: WebShell (sidebar + inset) for the routes outside (tabs)/, WebSidebar, DetailHeroCard
│   └── library/                 // app/(tabs)/index.tsx's own pieces: SeriesRow (phone list), LibraryGridCard (wide-web grid tile + GRID_CARD_WIDTH), LibraryEmptyState, WebFilterRow, and useLibraryGate — a HOOK rather than a component, because the login-and-consent gate hands three values back to the screen behind it (plan 97 step 4); single-screen, so not in hooks/
├── hooks/                     // cross-screen React hooks — useWebLayout (the web layout gate), useBackDestination, useHover, usePressFeedback, useNoIndex
├── theme/                     // Paper theme, colours, fonts, status-chip labels/colours
└── a11y/                      // webAria.ts — the three ARIA attributes RN does not type, and when each is emitted
__tests__/                   // Jest — 125 files (2026-12-27, not asserted). Mostly src/domain/,
                             //   but NOT a 1:1 mirror of it — 42 domain modules:
                             //   several read migrations, SPECS.md, GLOSSARY.md, docs/agents/ and
                             //   supabase/functions/ as text (clientGrants, specsPointers,
                             //   agentPointers, kindDeclaration, deadCode, …)
supabase/
├── migrations/                // Postgres schema + RLS for the whole data model
└── functions/                  // Edge Functions (Deno) — MAL OAuth + all MAL API proxying, plus the ones that touch no MAL at all (delete-account, taste-*, shared-library)
    └── _shared/                  // cross-function helpers (Supabase admin/anon clients, MAL fetch/token-refresh, PKCE, CORS)
```

Rule: **the UI observes reactive TanStack Query reads (`use*` hooks) over Postgres.** A write updates the cache optimistically, commits to Postgres, and rolls back on failure; a Realtime subscription invalidates the cache on any remote change (another device, the monthly-sync cron). There is no offline support — the app needs a network connection to do anything.

**A persisted read cache is not offline support, and the distinction is load-bearing** (plan 19 step 3, `prd/9-faster-loading.md`'s Constraints, where the sign-off turned on it). What is on disk is a *read* cache that always revalidates: no local source of truth, no write ever served from disk, no conflict resolution, no sync engine — categorically unlike the ~2,000 lines Phase 12 deleted. Nothing is read *instead of* Postgres; it is read *before* Postgres answers, and replaced the moment it does. Two consequences to keep: it is **bounded at 24 hours** (`PERSISTED_MAX_AGE_MS`), past which the whole blob is discarded rather than painted; and it carries a **version segment** (`PERSISTED_CACHE_VERSION`, used as the persister's `buster`) — **bump it whenever the stored `Series` shape changes**, exactly as the Conventions below require for an `api_cache` key, or one launch after the change paints last night's rows through the new code. If a future change to this cache needs a local source of truth, a disk-served write or any conflict handling, it does not get built.

---
