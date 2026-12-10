# Package layout — where things live

**Moved out of `CLAUDE.md` on 2026-12-10**, with the `## Setup / secrets` section, so that the file
every session loads is rules and conventions. **Nothing was reworded in the move** — the same rule
the `SPECS.md` split (plan 2) was made under.

**This is a map, not a rule**, which is why it is read on demand: it answers "where does this go"
and "what already exists", and it is the kind of document that goes stale quietly. If it disagrees
with the tree, the tree is right and this file is what needs correcting.

Reachable only because `CLAUDE.md`'s "Where to read" table points at it.

```
app/                        // Expo Router routes — file path = screen
├── _layout.tsx               // root layout: fonts, QueryClientProvider, Realtime wiring, PaperProvider, Stack
├── index.tsx                  // Library screen
├── series/[id].tsx            // Series Detail — tap-to-mark
├── onboarding/                // login (MAL sign-in/guest/email) + import (progress only) + new-shows (the additive MAL sync's checklist) + privacy + account (create/log in, link MAL, convert a guest)
├── discover.tsx                // search/browse to add unwatched anime
└── recommend.tsx               // recommendations + "catch up"
src/
├── api/                      // MAL DTOs + Edge Function client (≈ old data/remote)
│   ├── malDataApi.ts           // typed MAL DTOs — implementation calls edgeFunctions.ts, not MAL directly
│   └── edgeFunctions.ts        // typed supabase.functions.invoke() wrappers, one per Edge Function
├── repositories/              // ≈ old data/repository — the only thing screens touch
│   ├── AnimeRepository.ts      // library reads (use*  hooks, TanStack Query) + writes (optimistic)
│   ├── seriesMapping.ts        // Postgres row <-> domain Series/SeriesEntry mapping
│   ├── realtime.ts             // Realtime subscription -> query invalidation (replaces the old sync engine)
│   ├── queryClient.ts          // TanStack Query singleton + query-key registry
│   ├── TasteProfileRepository.ts // reads/writes taste_profiles; sequences payload → model → row
│   ├── ShareRepository.ts      // the owner's share link: create/rename/revoke (§9)
│   ├── SharedLibraryRepository.ts // the viewer's read of a slug, + sharedLibraryMapping.ts (payload → derived status)
│   └── apiCache.ts             // shared Postgres api_cache table — MAL response cache, guardrail #3
├── domain/                   // plain models + derivation logic (status, grouping) — pure, unit-tested
├── account/                  // Supabase account system
│   ├── supabaseClient.ts       // client singleton (AsyncStorage-backed session)
│   ├── accountRepository.ts    // email/password sign-up/login/logout + useAccountSession
│   ├── guestMode.ts             // anonymous-auth guest sign-in + useIsGuest
│   ├── malLinkStatus.ts        // platform-agnostic isMalLinked/useMalLinkStatus
│   ├── malLinkRepository.ts    // native OAuth trigger (signInWithMal/linkMalAccount)
│   └── malLinkRepository.web.ts // web OAuth trigger — Metro picks this over the .ts on web builds
├── components/                // small UI pieces shared by 2+ screens (poster tile, add-status dialog), plus ShareListDialog (the owner's share controls, off the Library's three-dot menu)
└── context/
__tests__/                   // Jest — mirrors src/domain/ 1:1
supabase/
├── migrations/                // Postgres schema + RLS for the whole data model
└── functions/                  // Edge Functions (Deno) — MAL OAuth + all MAL API proxying, plus the ones that touch no MAL at all (delete-account, taste-*, shared-library)
    └── _shared/                  // cross-function helpers (Supabase admin/anon clients, MAL fetch/token-refresh, PKCE, CORS)
```

Rule: **the UI observes reactive TanStack Query reads (`use*` hooks) over Postgres.** A write updates the cache optimistically, commits to Postgres, and rolls back on failure; a Realtime subscription invalidates the cache on any remote change (another device, the monthly-sync cron). There is no offline support — the app needs a network connection to do anything.

**A persisted read cache is not offline support, and the distinction is load-bearing** (plan 19 step 3, `prd/9-faster-loading.md`'s Constraints, where the sign-off turned on it). What is on disk is a *read* cache that always revalidates: no local source of truth, no write ever served from disk, no conflict resolution, no sync engine — categorically unlike the ~2,000 lines Phase 12 deleted. Nothing is read *instead of* Postgres; it is read *before* Postgres answers, and replaced the moment it does. Two consequences to keep: it is **bounded at 24 hours** (`PERSISTED_MAX_AGE_MS`), past which the whole blob is discarded rather than painted; and it carries a **version segment** (`PERSISTED_CACHE_VERSION`, used as the persister's `buster`) — **bump it whenever the stored `Series` shape changes**, exactly as the Conventions below require for an `api_cache` key, or one launch after the change paints last night's rows through the new code. If a future change to this cache needs a local source of truth, a disk-served write or any conflict handling, it does not get built.

---

