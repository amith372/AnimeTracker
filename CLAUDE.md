# CLAUDE.md — AnimeTracker

Standing project guide for Claude Code. Read this before writing code each session.

## What this is

A **personal, non-commercial** app for tracking anime watch progress, built with React Native/Expo (Android, iOS, and web) and a Supabase (Postgres) backend. It reads data from the **MyAnimeList (MAL) official API v2**. Supabase Postgres is always the source of truth for what the app displays and derives — every screen reads/writes it directly, with no local database and no offline support (a direct-Postgres cutover, 2026-08-12 — see "Build phases" Phase 9+/12 for why). MAL never writes to this data. The one exception is an explicit, user-triggered **push** (§8) that copies Plan to watch / Watched / Currently watching statuses onto the signed-in user's own MAL list; MAL is otherwise read-only, and everything else in the app (grouping, status derivation, recommendations) reads from Postgres, never from a round-trip to MAL.

**Originally built as a native Kotlin/Jetpack Compose Android app** (Phases 1–5 complete, Phase 6 in progress) before being rewritten in React Native — not because the Kotlin app had problems, but so the person building it can read and explain the code themselves. The full product spec below (data model, MAL endpoints, status derivation, guardrails) is unchanged from the Kotlin version; only the tech stack changed. Every non-trivial function should have a short comment explaining what it does and why — that convention exists specifically to support that goal, so keep following it.

- **Package / bundle id:** `com.amith.animetracker`
- **Repo:** https://github.com/amith372/AnimeTracker
- **Build:** Expo, fully local (`npx expo run:android` / `run:ios`) — no cloud build service required. This dev environment is Windows-only (no Mac/Xcode), so iOS is coded to be cross-platform-correct but can't be locally verified here; every phase's live verification runs on Android.

---

## Working with me — ask, don't assume

This is a collaborative build. When in doubt, stop and ask; do not guess.

- **If anything is unclear or you're unsure, ask me before deciding.** Don't silently pick an approach, invent a requirement, or resolve an ambiguity on your own — surface the question and wait for my answer.
- **Flag major changes before making them.** If a task would mean a significant change — altering the data model, swapping or adding a library, changing the architecture, touching the auth flow, or anything wide-reaching or hard to reverse — describe it and get my explicit OK first.
- Prefer small, reviewable steps. When unsure how far to go, do less and check in.

Use the `AskUserQuestion` tool when a decision comes down to a few clear options.

### What to build next, and where the plan lives

- **`build_plan.md` (repo root) is the work list.** Told to "continue", read it whole, take the
  first step not marked done, build **only** that step, end with the check it names, and stop. It
  holds only unbuilt work — a landed step is compressed to one line with its date the same day.
- **`prd/N-name.md` holds what a step *is* and why** — decisions, reasoning, constraints, edge
  cases. Read on demand, never auto-loaded. On any conflict with `build_plan.md`, the PRD wins and
  the plan is corrected. The file is deleted once its last step lands.
- **Any feature or setup change these two don't already describe starts with a PRD**, signed off
  before code: problem, success criteria, scope in *and explicitly out*, constraints, edge cases,
  open questions, plus a step-by-step implementation plan. A fix, or a step the plan already names,
  needs no PRD.
- **Every step ends with a check the user runs** — what to open or press, and what failure looks
  like — written into the message and the commit, and nothing is pushed until they confirm it. An
  agent verifying its own work only proves the code does what the agent thought, which is the half
  already known.
- **Every expected test figure is derived on paper from the inputs**, never read off what the
  implementation returned. A test written by reading the code under it records whatever that code
  produced, passes in full, and fails the day someone corrects the bug.

---

## ⚠️ Non-negotiable guardrails (MAL API compliance)

The MAL API License & Developer Agreement binds us. These are hard rules — never violate them, even if a task seems to ask for it:

1. **Never commit the MAL Client ID.** Phase 8+: it's a Supabase Edge Function secret (`MAL_CLIENT_ID`, set via the dashboard or `supabase secrets set`) — the client bundle never holds it at all, and no `EXPO_PUBLIC_` var carries it anymore. Never hardcode it in source, never print it in logs, never put it in the repo.
2. **Tokens are secret and encrypted.** Phase 8+: MAL access/refresh tokens live server-side only, in Postgres' `mal_accounts` table — RLS is deny-all (no policy) and only a narrow, column-restricted view (`mal_link_status`, excluding the token columns entirely) is ever readable by the owning user; only Edge Functions running as `service_role` can read or write the actual tokens. Never store the user's MAL password (OAuth means we never see it). Supabase's own session tokens (a materially lower-value secret, short-lived and rotating) live in `AsyncStorage` on-device — see `src/account/supabaseClient.ts`.
3. **API only — never scrape.** All MAL data comes through `https://api.myanimelist.net/v2`. Never fetch or parse `myanimelist.net` HTML pages. To stay light on their servers: always use the `fields` query param, cache results (`src/repositories/apiCache.ts`), keep the monthly sync cadence, and never hammer endpoints in tight loops.
4. **Attribute, don't imitate.** Show a small "Data from MyAnimeList" line in-app. Do not use MAL's logo, name, or branding as the app's identity, and don't make the UI look like the official MAL app.
5. **Fail gracefully.** The API is unsupported and can change or be revoked at any time. Handle errors, empty responses, and expired tokens without crashing; surface a retry.

**Also:** the app stays strictly non-commercial. No ads, fees, subscriptions, or donations. Adding any of these reclassifies it as commercial and would require MAL's written permission.

---

## Tech stack

- **Framework:** Expo (managed SDK), TypeScript
- **UI:** React Native Paper (Material 3) — Paper's icons render via `@expo/vector-icons` (`PaperProvider settings={{ icon }}` in `app/_layout.tsx`); do **not** add `react-native-vector-icons`, it needs native font linking Expo doesn't give you for free and caused a real bug (icons silently fell back to raw emoji glyphs) during Phase 1.
- **Navigation:** Expo Router (file-based — the file tree under `app/` *is* the navigation map)
- **Data layer:** direct Supabase Postgres reads/writes, no local database (see "What this is"). `src/repositories/AnimeRepository.ts` is the only thing screens touch for library data; `src/repositories/seriesMapping.ts` owns the row↔domain mapping. Reactivity is TanStack Query (`@tanstack/react-query`, `src/repositories/queryClient.ts`) — one query holds the whole library per user — plus a Supabase Realtime subscription (`src/repositories/realtime.ts`) that invalidates it on any remote change. Writes are optimistic (update the cache immediately, roll back on failure) since every write is now a network round trip. **The library query is also persisted to disk** (plan 19 step 3 — `@tanstack/react-query-persist-client` + `@tanstack/query-async-storage-persister`, wired at `app/_layout.tsx`'s `PersistQueryClientProvider`), so a cold start paints the last known library and revalidates underneath instead of blocking on a round trip. **Which queries are eligible is an allowlist, in `src/domain/persistedQueries.ts`** — only `['library', userId]` and its `meta` row, deliberately *not* the share link, the taste profile or the stored "For you" list. See the offline-support note under the Rule below for why this is not a local source of truth.
- **Networking:** `fetch` + hand-written TypeScript interfaces mirroring the MAL DTOs (no extra HTTP/schema-validation library). The client never calls MAL directly at all — every MAL read/write goes through a Supabase Edge Function (`src/api/edgeFunctions.ts` → `supabase/functions/`), which is what actually holds the MAL bearer token and calls `api.myanimelist.net`.
- **Accounts + backend:** Supabase (`@supabase/supabase-js`) — Postgres + RLS for the whole data model, Supabase Auth (including anonymous sign-in for guests — see Auth below) for the app's own account system, Edge Functions (Deno) for MAL OAuth/token custody and MAL API proxying, Realtime (`postgres_changes`) for the reactivity described above. See `src/account/` (client) and `supabase/` (schema + functions).
- **Auth:** three ways to get a session — Supabase Auth email/password, "Continue with MyAnimeList" (auto-creates/finds a Supabase account from a MAL OAuth login), or "Continue as a guest" (Supabase anonymous auth, `src/account/guestMode.ts` — a real, temporary `auth.uid()` with full read/write access, not a read-only mode; see the Guest mode note below §1). MAL linking is a separate one-time OAuth step per account. All three share the same server-terminated PKCE flow (`CodeChallengeMethod.Plain` — see the MAL PKCE quirk below); the device only ever gets a Supabase session back, never a MAL token. The OAuth *trigger* is platform-split — `src/account/malLinkRepository.ts` (native: `expo-web-browser`'s `openAuthSessionAsync` + `expo-linking` catching the `animetracker://auth` redirect) vs. `malLinkRepository.web.ts` (web: a `window.open` popup + a `postMessage` listener, since there's no custom URL scheme in a browser) — both re-export the platform-agnostic status queries from `malLinkStatus.ts`.
- **Session storage:** Supabase session in `@react-native-async-storage/async-storage` (see `src/account/supabaseClient.ts` for why); MAL tokens never touch the device at all (server-side custody).
- **Background work:** monthly sync is a scheduled Supabase Edge Function (`supabase/functions/mal-monthly-sync`, `pg_cron` + `pg_net`) — no per-device background job. `src/repositories/SyncRepository.ts` is just the "Check for new seasons" button's thin client of that function.
- **Images:** `expo-image`
- **Clipboard:** `expo-clipboard` (plan 4's "Copy link"). A native module, so adding it meant a `npx expo run:android` rather than a Metro reload — worth knowing if a copy button is ever silently absent on a device.
- **State/reactivity model:** repositories (`src/repositories/`) export plain `async function`s for one-shot reads/writes, and `use*` hooks (built on TanStack Query) for reactive reads a screen re-renders on automatically — this two-part split exists because React's reactivity is tied to the component lifecycle. See `src/repositories/AnimeRepository.ts` for the pattern.
- **DI:** none needed — repositories/clients are plain module-level singletons, imported directly (the RN equivalent of the old `AppContainer`/service-locator)

Tests: Jest (`jest-expo` preset — pin `jest`/`@types/jest` to the 29.x line; `jest-expo`'s bundled `@react-native/jest-preset` currently ships Jest-29-era internals and mismatches with Jest 30, which breaks the test runner). Pure domain logic (`src/domain/`) is the highest-value thing to test — see `__tests__/`.

---

## Package layout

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

## Data model

Each MAL "anime" is a single season/movie entry. We group related entries into a **Series**.

All of the below lives in Supabase Postgres (`supabase/migrations/`), scoped per-account by RLS
(`auth.uid() = user_id`) — there is no local mirror. Ids are server-assigned `uuid`s, not
client-generated integers (a real, app-wide type change from the pre-cutover local-SQLite version:
`Series.id`/`SeriesEntry.id` are `string`, not `number`).

**`series`** — one grouped show (or one standalone movie)
- `id` (uuid PK), `user_id` (owner, FK → `auth.users`), `title`, `cover_url`, `genres: jsonb`
- `root_mal_id` — the MAL id we follow relations from (usually season 1); `unique(user_id, root_mal_id)`
- `type`: `SERIES` | `STANDALONE_MOVIE`
- `manual_status`: `PLAN` | `CURRENTLY_WATCHING` | `DROPPED` | `WATCHED_FORGOT` | `NONE`
  (When `NONE`, the effective status is derived from entries — see below.)
- `liked: boolean` — user-set on watched series (Watched / Watched X/Y / Watched-forgot) via a
  toggle on the Detail screen; feeds into recommendation scoring (see Recommendations below).
- `drop_reason` — one of six codes (`src/domain/dropReason.ts`, pinned to the migration's `check`
  by `__tests__/dropReason.test.ts`), set from the chips on the Dropped path and deliberately
  **not** cleared when the status moves off Dropped: it survives as a historical verdict, and
  nothing reads it while the series is liked or finished. Feeds the taste profile only.
- `reconcile_reviewed_at: timestamptz` — when the user last settled this show in the reconcile
  queue. Null is what puts a `WATCHED_PARTIAL` multi-entry series in the queue (§2).
- `new_season_available: boolean`, `new_season_aired_at: timestamptz` — set by the monthly sync.
- `version`/`updated_at`/`updated_by_device_id`/`deleted_at` — bookkeeping columns from the old
  sync-engine design; kept (dropping them is a pointless migration) but no longer read by anything
  client-side. Deletes today are hard deletes; `deleted_at` is unused.

**`series_entries`** — each MAL entry belonging to a series
- `id` (uuid PK), `series_id` (FK), `user_id` (denormalized, so RLS here is a flat check), `mal_id`
- `kind`: `TV_SEASON` | `MOVIE`
- `order_index` (season order within the series)
- `title`, `episode_count`
- `watch_state`: `UNWATCHED` | `WATCHED` | `WONT_WATCH` — the V / empty mark, plus a deliberate
  "skip this one" (a recap season, a filler film). `WONT_WATCH` counts as *resolved* for status
  derivation, exactly like `WATCHED`; it's what lets a show you're actually finished with reach
  Watched instead of sitting at 3/5 forever.
- `airing_status`: `FINISHED` | `AIRING` | `NOT_YET_AIRED`
- `watched_arc_keys: jsonb` — per-arc watched state for the one entry that has arcs (One Piece); see `src/domain/arcs.ts`.
- `unique(series_id, mal_id)`

**`user_library_meta`** — singleton row per account, `initial_import_completed_at`,
`last_sync_at`. Replaces the old per-device "has this device imported yet" flag — being per-account
rather than per-device is what lets signing into an already-imported account on a second device (or
browser) skip straight to the Library instead of re-running onboarding.

**`taste_profiles`** — one row per account (`user_id` PK), holding the model-generated taste
description: `profile jsonb`, `generated_at`, `source_fingerprint`. RLS is owner-only
(`auth.uid() = user_id`) — it is a description of the reader, not of a show, and the most personal
thing the app stores. The fingerprint is `src/domain/tasteProfile.ts`'s `tasteFingerprint` —
which series are liked / finished / dropped, plus, for a dropped one, *why* and roughly how far in
(`drop_reason` and a coarse three-way drop point) — and comparing it against the live library is
what makes a profile stale. So a like, a drop, a *finishing* episode tick, a drop-reason chip, or a
tick that crosses a third on a show already dropped each cost one model call, and every other tick
costs none. The **"For you" list is filed under a narrower digest** and is deliberately not
invalidated by those last two — see `recommendation_lists` below. Must never live in `api_cache` —
that table is `anon`-readable.

**`recommendation_lists`** — one row per account holding the finished "For you" list, so a mount or
a page reload renders it instead of re-running the whole MAL pipeline: `series jsonb` (the
`ReconcileSeries[]` the screen renders), `generator_notice`, `generated_at`, `source_fingerprint`.
RLS is owner-only, same as `taste_profiles` and for the same reason — it is derived from which
shows one person finished, liked and dropped. The fingerprint is `src/domain/recommendationCache.ts`'s
row-shape version plus `tasteBucketDigest` (the bucket half of the taste state, *without* the drop
reason or drop point) plus **the `source_fingerprint` of the `taste_profiles` row the list drew its
model picks from**. So a like, a drop or a *finishing* tick rebuilds the list, a regenerated profile
rebuilds it, and everything else — including an optional drop-reason chip and a tick on an
already-dropped show — costs nothing. Those last two are excluded because the pipeline reads the
*stored* profile and never regenerates it, so they change no input the list consumed; folding the
full `tasteFingerprint` in here made a chip tap discard the list and re-run the whole MAL walk
(plan 26c). The screen still filters whatever list it holds against
the live tracked-id set on every render, which is what makes a newly-tracked show disappear from a
restored list with no recompute. Must never live in `api_cache` — that table is `anon`-readable.

**`shared_libraries`** — one row per account holding the public share link (§9): `user_id` PK,
`slug` (unique, from a `replace(gen_random_uuid()::text,'-','')` column default — 122 bits),
`display_name` (the nickname the sharer types, length-checked), `created_at`. RLS owner-only and
no `anon` grant, so a stranger can never query it or enumerate who is sharing; the slug is resolved
server-side by `shared-library` as `service_role`. `authenticated` holds **column-level** grants —
`insert (user_id)`, `update (display_name)`, plus `delete` — so the client cannot write or change
a slug, and revoking really removes the row (which is what makes a revoked link permanently dead).

**`api_cache`** — the MAL response cache (guardrail #3), **shared across every account** (not
per-user): anime detail/recommendation data is user-independent, so `anon`-readable, `authenticated`-writable,
pruned daily by `pg_cron`. See `src/repositories/apiCache.ts`.

### Status derivation (the tricky part)

Statuses live **per series**. There are 6:

| Status | How it's set |
|---|---|
| `PLAN`, `CURRENTLY_WATCHING`, `DROPPED`, `WATCHED_FORGOT` | Manual (`manualStatus`) — user sets it, it sticks until changed. |
| **Watched** | Derived: `manualStatus == NONE` **and** every entry — seasons *and* movies — is resolved (`WATCHED` or `WONT_WATCH`). |
| **Watched X/Y** | Derived: `manualStatus == NONE` and anything is still `UNWATCHED`. Displayed as `Watched 3/5 seasons, 2/3 movies`. |

- **Seasons and movies are two independent counts.** A show like Demon Slayer is genuinely two backlogs — 3 of 5 seasons and 2 of 3 films — and one number hides whichever half is unfinished. Either count can be 0/0; `statusLabel` omits an empty half, so most series read `Watched 3/5 seasons` and a standalone movie reads `Watched 0/1 movies`.
- **Seasons are a consecutive run, movies are a plain tally.** X = highest consecutive resolved season from season 1, so a gap breaks the streak (seasons 1 and 3 but not 2 is "1/3") — the number means "where am I up to". Movies have no running order, so nothing to break.
- **A `WONT_WATCH` entry counts as done and does not break a season streak.** 3 watched + 1 skipped of 5 reads as 4/5.
- **A standalone movie derives from its own entry.** It has no seasons, so it's Watched only once its movie is resolved — it previously read "Watched" unconditionally, which meant an unseen film imported from a plan-to-watch list displayed as already watched.
- The **monthly sync** is what creates the flip: when a new season airs, a new `TV_SEASON` entry is added, Y grows, and a previously "Watched" show automatically becomes "Watched X/Y" and gets `newSeasonAvailable = true`.
- Manual status always wins over derived. A dropped show stays dropped even if a new season appears.

---

## Feature specs + the exact endpoints each uses

**API base:** `https://api.myanimelist.net/v2`. Authenticated calls send `Authorization: Bearer <token>`. **Phase 8+: the device never calls this base directly** — every endpoint below is proxied through a Supabase Edge Function (`supabase/functions/mal-*`), which holds the actual bearer token server-side. The endpoint list is still accurate; it's just who calls it that changed.

### 1. Auth — three ways to get a session, all sharing the same OAuth2 PKCE mechanics for MAL
- **App account (Supabase Auth):** email/password, or **"Continue with MyAnimeList"** — a MAL OAuth login that auto-creates (first time) or logs into (returning) a Supabase account matched by MAL user id, no separate password. Either way the device ends up with a Supabase session (`src/account/accountRepository.ts`'s `useAccountSession`), stored in AsyncStorage.
- **Guest (anonymous Supabase auth):** `src/account/guestMode.ts`'s `continueAsGuest()` calls `supabase.auth.signInAnonymously()` — this is a **real, temporary account** (a real `auth.uid()`, full RLS-scoped read/write), not a read-only demo mode. It persists in AsyncStorage exactly like a real session, across app restarts, until the user explicitly leaves guest mode (signs out) or converts it. Converting is in-place, not a fresh signup: `accountRepository.ts`'s `signUpWithEmail` calls `supabase.auth.updateUser({email,password})` instead of `supabase.auth.signUp(...)` when the current session `is_anonymous`, keeping the same `auth.uid()` (and every row already written under it); linking MAL works unmodified either way, since it just attaches to whatever's currently signed in. `app/onboarding/account.tsx` has a dedicated render branch for this. **Requires "Allow anonymous sign-ins" enabled in the Supabase project's Auth settings** — a dashboard-only toggle, not something a migration can turn on.
- **MAL link (per account, optional if the account wasn't created via MAL sign-in):** `linkMalAccount()` (native: `src/account/malLinkRepository.ts`; web: `malLinkRepository.web.ts`) — same OAuth dance as sign-in, but attaches to the already-known signed-in account (guest or not) instead of resolving one.
- **Password reset (email/password accounts only, plan 21 — `prd/11-forgot-password.md`):** "Forgot your password?" on `app/onboarding/account.tsx` calls `accountRepository.ts`'s `requestPasswordReset`, which hands Supabase a `redirectTo` of `<origin>/reset-password` (`src/domain/appUrl.ts`'s `buildResetUrl`, over `src/repositories/siteOrigin.ts`) — **one web target on every platform**, not a native/web split like the MAL OAuth bullet below, so a phone's link opens in the device browser and the user returns to the app to log in with the new password. The emailed link lands on `app/reset-password.tsx` (outside `(tabs)/`, so the Library's login gate can't bounce someone arriving with no session), which reads the tokens out of the URL **fragment** by hand (`src/domain/recoveryLink.ts`): supabase-js runs the implicit flow and this app sets `detectSessionInUrl: false`, so nothing consumes that fragment otherwise and `useLocalSearchParams` — query string only — cannot see it. **A successful change signs out**, so a link in an email is never itself a way into the Library. **The app never reveals whether an address has an account**: one neutral sentence (`RESET_REQUESTED_MESSAGE`) whatever the server did, and the "those accounts have no password" hint for MAL-only sign-ins is rendered unconditionally rather than when the typed address matches something. Nothing new is stored — no reset tokens, no counters, no table, no Edge Function; Supabase Auth owns the whole mechanism. The one thing it needs from outside the repo is the dashboard's Redirect URLs list — see Setup/secrets.
- **The MAL OAuth mechanics themselves** (every variant shares this): Authorize at `https://myanimelist.net/v1/oauth2/authorize` with `response_type=code`, `client_id`, `code_challenge`, `code_challenge_method=plain`, `state`, `redirect_uri` — the redirect URI is always the `mal-oauth-callback` Edge Function's own URL, **not** a client scheme/URL directly, for every platform (this is what lets web work with no custom URL scheme). MAL redirects there; the function exchanges the code (`https://myanimelist.net/v1/oauth2/token`), stores the token pair in Postgres (`mal_accounts`, RLS deny-all + column-restricted, see guardrail #2), then finishes differently per platform: **native** redirects the device to `animetracker://auth` (`?linked=1` or `?handoff=<code>`, caught by `app/auth.tsx`'s Linking listener); **web** 302-redirects the popup to this app's own `/oauth-complete` route (`app/oauth-complete.tsx`, built from a `SITE_URL` Edge Function secret — see Setup/secrets), which `postMessage`s the same payload to `window.opener` and closes itself (caught by `malLinkRepository.web.ts`'s listener), falling back to a same-tab redirect to `/onboarding/account` if the popup has no opener. **Not** inline HTML returned directly from `mal-oauth-callback` itself — that was the original design, but Supabase's Edge Function gateway silently downgrades the `Content-Type` of any HTML-ish function response to `text/plain` and injects a `sandbox` Content-Security-Policy (verified via a raw request against the deployed function; a JSON response from another function passes through untouched), so a `<script>` served from `*.supabase.co` can never execute — redirecting to a page on our own origin instead is the fix, mirroring how the mobile variant already redirects to a URL it owns rather than trying to execute anything on Supabase's domain. Either way, a `handoff` code is traded for a real Supabase session by `mal-session-exchange` — MAL tokens never travel through the redirect itself, only an opaque one-time code.
- **MAL PKCE quirk:** MAL supports only the **`plain`** method — `code_challenge` must **equal** `code_verifier` (43–128 chars). Do not SHA256 it. (`supabase/functions/_shared/pkce.ts`, which is now the only copy — it began as a Deno port of a client-side `src/domain/pkce.ts`, stranded by this same Phase 8 move and deleted 2026-10-23.)
- Access token lasts ~31 days; refresh token longer. **Every MAL-proxying Edge Function calls `getValidMalAccessToken(userId)`** (`supabase/functions/_shared/malAuth.ts`), which runs the `mal_refresh_token_if_needed` Postgres function — refreshes when within 5 minutes of expiry, inside a `SELECT ... FOR UPDATE` transaction that also makes the MAL HTTP call (via the `http` extension), so the row lock genuinely spans the network round trip. This is what lets exactly one place in the whole system ever hold/rotate a given user's MAL refresh token, coordinating a phone and a browser tab refreshing at the same moment. A refresh MAL rejects with 400/401 deletes the `mal_accounts` row (the link is genuinely dead, user must re-link); a 5xx or network error deliberately does not.

### 2. Initial import (onboarding)
- All server-side now, in one call to the **`mal-import`** Edge Function: `GET /users/@me/animelist?fields=list_status,num_episodes,media_type&limit=1000` (paginated via `paging.next`), then the related-anime detail-closure expansion (concurrent, best-effort, same shape the old client-side `mapWithConcurrency` loop had) — returns raw list entries + a detail-by-id map for the client.
- The client (`src/repositories/ImportRepository.ts`) runs `groupIntoSeries` and the DTO→`ReconcileSeries` mapping locally, same as always — that's real domain logic and deliberately was **not** duplicated into the Edge Function (see Conventions).
- Map MAL `list_status.status` → app status:
  `completed → watched entry`, `watching → CURRENTLY_WATCHING`, `dropped → DROPPED`, `plan_to_watch → PLAN`, `on_hold → CURRENTLY_WATCHING`. `WATCHED_FORGOT` has no MAL equivalent (user sets it later).
- **The import saves MAL's own marks immediately and asks nothing** (`app/onboarding/import.tsx` — progress bar, then straight to the Library). It used to hand back a checklist of the user's entire MAL history and write nothing until it was confirmed, in one unsaveable sitting; `prd/5-reconcile-at-scale.md` §7 q1 replaced that with a permanent, resumable queue over the real library, surfaced by `src/components/ReconcileBanner.tsx` on the Library ("48 shows look unfinished"). The correcting is ordinary editing of real rows from then on, first run and every run after.
- **The write is insert-only** (`addImportedSeries`, the `add_series` RPC), never the destructive full replace that preceded it: an account can reach its first import with a library already in it (a guest who added shows in Discover, then linked MAL), and with no confirmation step there is nowhere left to warn them. Insert-only means a `WONT_WATCH` mark, a manual status and a `liked` flag — none of which MAL knows — cannot be lost by importing. `replaceAllSeries` and the `replace_library` RPC are **deleted** (that PRD's step 5, 2026-10-19), so nothing in the app can wipe a library except Account → delete everything — held by `__tests__/noLibraryWipe.test.ts` rather than by a comment.
- A show is in the reconcile queue when it derives `WATCHED_PARTIAL`, has more than one entry, and `series.reconcile_reviewed_at` is null (`src/domain/reconcileQueue.ts`). The queue is a *view* over `deriveSeriesStatus`, never a second opinion on it.
- Gated on MAL being linked to the current account (`mal_link_status`) — the import screen is only reachable at all once that's true; see `app/(tabs)/index.tsx`'s gate. The additive "Check for new shows" sync (`app/onboarding/new-shows.tsx`) keeps its checklist, since there it is a handful of newly-found shows rather than a whole history.

### 3. Series grouping (from relations)
- For each imported anime: `GET /anime/{id}?fields=related_anime,media_type,num_episodes,genres,main_picture,title`.
- Build the TV chain by following `related_anime` with `relation_type` **`sequel` / `prequel`**.
- Attach related entries where `media_type == "movie"` as `MOVIE` entries **under the parent series** (e.g. a Demon Slayer film nests under the Demon Slayer series).
- A `movie` with no TV series in its relation chain becomes its own `STANDALONE_MOVIE` series, shown with a **Movie** badge.
- Dedupe carefully — chains overlap; group by connected component, don't create duplicate series.
- **Titles are English where MAL has one.** MAL's `title` is romaji ("Kimetsu no Yaiba"); request `alternative_titles` too and prefer `alternative_titles.en` ("Demon Slayer"), falling back to romaji when it's missing *or blank* — MAL often returns an empty string rather than omitting the field. This lives in `src/domain/title.ts` (`displayTitle`) and is applied at every DTO→domain mapping boundary (import, discover, sync) so every screen names the same show identically.
- **Note:** `groupIntoSeries` only handles `media_type` of `tv` and `movie` — `ova`/`ona`/`special`/`music` entries are dropped entirely rather than grouped. Fine for the user's library today, but it does mean an ONA recommendation silently produces no row.

### 4. Discover / add (manual)
- **Layout (AniList-inspired, replaces the original tab-based design):** one scrollable Discover screen made of sectioned poster-grid rows, not a `TabRow`. Each section is its own MAL call:
  - **Popular This Season** / **Upcoming Next Season** — `GET /anime/season/{year}/{season}` (current season, then next season).
  - **All Time Popular** — `GET /anime/ranking?ranking_type=all` (bypopularity/favorite variants optional additional sections).
  - Each section header has a **"View All"** link that pushes into a dedicated full-grid screen for just that category, paginated via `usePaginatedDiscover` (MAL `offset`, pages accumulate and are deduped by `rootMalId` — grouping can produce the same series from two different pages).
  - **Preview rows fetch only what they show.** The list endpoints return 25, the home screen renders ~10, and every result costs its own `/anime/{id}` call — so rows pass a `nodeLimit` that trims *before* the detail phase. Without it, opening Discover spent ~75 per-anime requests to display ~30 tiles, against guardrail #3.
  - Poster tiles are cover art + title only (no score badge — AniList's own homepage grid doesn't show one either, just the detail page).
- **Search** is a separate full-screen mode (not a tab) — a persistent search bar that takes over the screen when focused: `GET /anime?q={query}&fields=media_type,genres,main_picture,num_episodes,start_season`.
- **Filter out anything already in the local list** (surface only not-yet-tracked / unwatched), in every section and in search results. Each result has an **Add** button that creates the series/entries locally and sets a status.

### 5. Edit status
- A Postgres write via `AnimeRepository.ts` (optimistic — the UI updates immediately, then rolls back if the write fails). Tapping the status never itself talks to MAL — see §8 for the separate, explicit action that does.
- Tapping the status on the Series Detail screen opens the editor (`setSeriesManualStatus`). It offers the four deliberate statuses **plus `NONE` ("Auto — from watched seasons")** — without `NONE` there'd be no way back from a manual override to derived Watched / Watched X/Y, making any manual pick a one-way door. The Add dialogs deliberately omit `NONE`.
- This is the only way to reach `WATCHED_FORGOT`, which has no MAL equivalent (and §8 never pushes it — see below).

### 6. Monthly sync (server-side)
- **Fully server-side.** `supabase/functions/mal-monthly-sync` is scheduled via `pg_cron`/`pg_net` (`supabase/migrations/20260808000000_monthly_sync_cron.sql`, `0 6 1 * *` — 1st of the month) and does the entire walk itself: for every linked account (`mal_accounts`), for every one of that account's series with `manual_status = 'NONE'` (the SQL-level equivalent of "derived Watched / Watched X/Y" — manual statuses are excluded by definition), it re-fetches `related_anime` on `rootMalId` directly (no client `mal-anime-detail` round trip), walks new sequel edges with a cycle guard, inserts any new `TV_SEASON` `series_entries` rows straight into Postgres, and flips `new_season_available`/`new_season_aired_at` on the parent `series` row. Nothing touches the device directly — a synced account picks up the result through the normal Realtime path (`src/repositories/realtime.ts`), same as any other remote change.
- **Dual-mode auth**, since the same function serves two very different callers: the cron job (no user session — a Postgres-side scheduled HTTP call) authenticates via a custom `x-cron-secret` header checked against the `CRON_SECRET` Edge Function secret; a normal signed-in call (the client's "Check for new seasons" button) falls through to the usual per-user JWT path (`getRequestUserId`). Gateway-level `verify_jwt` stays `true` — the cron caller still sends the anon key as its bearer, same as any client.
- **Narrow, deliberate exception to "Edge Functions are MAL proxies, never a second home for domain logic"**: a scheduled cron run has no client to hand raw DTOs off to, so `mal-monthly-sync` carries small Deno ports of `displayTitle`, `mapAiringStatus`, and `seasonStartEpochMillis` — the same category of exception `mal-import`'s related-anime closure expansion already established, and called out in the function's own header comment.
- **Client-side, this is just a thin "Check for new seasons" button**: `src/repositories/SyncRepository.ts`'s `runMonthlySync()` checks `isMalLinked()`, calls `callMalMonthlySync()` (→ `mal-monthly-sync`, authenticated per-user mode), and invalidates the library query if it reports new seasons found — so the button's own result and the visibly-updated Library list land together rather than the list lagging a beat behind Realtime.
- Show the new-season list in-app; the flip from Watched → Watched X/Y is the same mechanism as the alert.

### 7. Recommendations
- **MAL-based:** aggregate `GET /anime/{id}?fields=recommendations` across all **non-dropped watched** series. Weight each candidate by MAL's own `num_recommendations` (log-scaled, so one blockbuster can't dominate) — not just a count of appearances. Series marked **`liked`** count for extra weight.
- **Genre-based:** build a genre-affinity profile from watched series; score candidates by genre overlap. `liked` series contribute more weight. Two corrections matter: divide each genre's weight by how many series carry it (otherwise the profile just measures "is this mainstream" — nearly everything is Action/Comedy), and **average** a candidate's genre scores rather than summing (otherwise more tags = higher score regardless of fit).
- **Normalize both halves to 0..1 before combining** (currently 0.6 MAL / 0.4 genre). Raw genre affinity runs orders of magnitude larger than a MAL tally, so adding them unnormalized makes ranking effectively genre-only.
- Combine, dedupe, and **exclude** anything already in the list or related to dropped shows. The exclusion must run **again after grouping**, not only on the raw candidate ids — grouping expands each candidate out to its whole sequel/prequel chain, so a recommendation for season 3 becomes the entire series, whose season 1 the user may already have.
- **Layout:** two lists behind a `SegmentedButtons` toggle, never one blended feed —
  - **"Catch up"** — what to watch **next** on each series that's Watched / Watched X/Y: at most two rows per series, its earliest `UNWATCHED` season and its earliest `UNWATCHED` movie. Purely local, no API calls. "Finish what you started." *Earliest*, not newest — with seasons 1–3 watched the useful answer is season 4, not the season 6 you can't start. Movies collapse the same way because film series are often ordered too. Listing every outstanding entry instead let one half-finished show fill the screen and turned the list into a second copy of the library. Entries marked `WONT_WATCH` never appear — that mark exists precisely to stop something nagging.
  - **"For you"** — the MAL + genre ranking above, always shown as whole **series / standalone movies**, never individual seasons. "Try something new."

  They're split rather than stacked because with a large library the catch-up list runs long enough to bury the recommendations below it.
- **Each tab is itself split into two sections**, same reasoning one level down: Catch up into **Seasons / Movies**, For you into **Series / Movies**. A long list of one kind otherwise buries a couple of the other at the bottom where they're never seen. Empty sections render no header at all. Movies were originally excluded from Catch up entirely, which made an unwatched film invisible twice over — absent from the list, and (before the dual count above) unable to move the series' status either.
- Both lists are **cards with cover art, title and genres** (not the narrow Discover poster tiles — genres don't fit in a 110px column), and both are filterable by a **genre chip row** built from the genres actually present in the current list.

### 8. Push to MyAnimeList (opt-in, explicit — the one write path in the app)
- Confirmed against the [MAL API License & Developer Agreement](https://myanimelist.net/static/apiagreement.html): no fee, no read/write distinction in the license, OAuth + Client ID already satisfy its requirements. This is the sole exception to "never write back to MAL" — everywhere else in the app, MAL is read-only and Postgres is the source of truth (see "What this is").
- Endpoint: `PUT /anime/{anime_id}/my_list_status`, form-encoded body, one `status` field sent per call (`plan_to_watch` / `watching` / `completed`). Fields that aren't sent are left untouched on MAL — this app never touches score, dates, episode counts, tags, or comments, so it can't clobber anything the user set directly on MAL's own site. Phase 8+: the client resolves *which* entries to push (`buildPushTargets`, unchanged domain logic) and sends the whole target list in one call to the **`mal-push`** Edge Function, which does the actual PUTs server-side — the Edge Function is a dumb proxy, it never re-decides what to push.
- A Library-screen button, visible only when MAL is linked (which a guest can do too, same as a real account — see §1; the gate is "is MAL linked", not "is this a real account"), behind a confirmation dialog: this edits the user's real MAL list, which is exactly the kind of hard-to-reverse, external-shared-state action that deserves its own in-app confirmation, not just a one-time approval during development.
- Scope is deliberately narrow — only three series-level statuses push, chosen because they're the ones with an unambiguous 1:1 MAL status and no risk of guessing wrong:
  - `PLAN` → every entry (season + movie) in the series gets `plan_to_watch`.
  - `CURRENTLY_WATCHING` → every entry gets `watching`.
  - `WATCHED` / `WATCHED_PARTIAL` ("Watched X/Y") → **per entry**, not per series: only entries locally marked `WATCHED` get `completed`; entries still `UNWATCHED` or marked `WONT_WATCH` are left alone. This is what makes a partially-watched series safe to push — it can't falsely mark an unseen season "completed" on MAL just because the series as a whole reads "Watched 3/5".
  - `DROPPED` and `WATCHED_FORGOT` are **never** pushed. Dropped has a direct MAL equivalent but was deliberately left out to keep the feature's blast radius to exactly what was asked for; `WATCHED_FORGOT` has no MAL equivalent at all (see §5).
- Best-effort per entry inside `mal-push` — one failed PUT doesn't abort the batch, same pattern as Import/Discover/Recommendations. Reports a final "N updated, M failed" summary (no more granular per-request progress ticks now that it's one server call, see `MalPushRepository.ts`).

### 9. Public share link (opt-in, explicit — the one read path for someone with no account)

- **One revocable link per account** (`shared_libraries`, `unique` slug from a Postgres column default), created from a popup off the Library's three-dot menu (`src/components/ShareListDialog.tsx`, `src/repositories/ShareRepository.ts`). A guest may share like any other account. Revoking deletes the row, so the old slug is permanently dead and re-sharing mints a different one.
- **The client cannot write the slug.** `authenticated` holds *column-level* grants — `insert (user_id)`, `update (display_name)` — so an unguessable slug is a privilege rather than a convention.
- **RLS stays owner-only on every table and `anon` gets no grant anywhere.** The only thing that ever reads a library it doesn't own is `supabase/functions/shared-library`, which runs as `service_role`, takes no caller identity at all, and refuses unless the slug resolves. It returns a hand-built whitelist — no ids, no entry titles, nothing about the sharer but the nickname they typed — and derives no status: the page runs the real `deriveSeriesStatus`/`statusLabel` (`src/repositories/sharedLibraryMapping.ts`), so a viewer and the owner can never read a show differently.
- **The page is `app/s/[slug].tsx`, outside `(tabs)/`** — the login-and-consent gate lives in `app/(tabs)/index.tsx`, so a viewer lands with no session and no redirect. It asks for nothing (no login, no consent, no analytics, no record of who looked) and offers no way into the app. A revoked, mistyped or never-real slug gets one plain sentence, deliberately indistinguishable.
- **Unlisted, not secret:** `public/robots.txt` disallows `/s/`, and the route sets a `noindex` meta. Attribution and the app's own name are on the page (guardrail #4, §3(a)(xi)/(xiii)).
- Compliance was read off the agreement rather than recalled — §3(a)(ii) restricts the *API*, not MyAnimeList Content; §2(b) anticipates public pages; §4(f) is about people, which is why no address, MAL username, MAL user id or account id goes near it. The full reading is in the commits that built it (plan 4, 2026-10-15/16); its PRD was deleted when the last step cleared.

---

## Conventions

- **Comment every non-trivial function** (repositories, domain logic, DB queries, auth flow — anything not self-evident from its name) with what it does and why it exists. Not line-noise — enough that reading a file top-to-bottom explains its purpose without asking. This exists specifically so the code stays explainable; don't let it lapse.
- One Postgres backend, reactive reads via `use*` hooks (TanStack Query + Realtime invalidation); one-shot reads/writes are plain `async function`s (see Tech stack above for why the split exists).
- Every MAL API response type is a separate TS interface from the Postgres row type (`src/repositories/seriesMapping.ts`) and the domain model — map between them explicitly.
- No secrets, tokens, or PII in logs.
- **Per-anime MAL reads go through `src/repositories/apiCache.ts`** (a **shared** Postgres table, 30-day TTL, pruned daily by `pg_cron` — see the Data model section) — that's guardrail #3's "cache results" in practice, and it's what turns a repeat Recommendations visit from minutes into seconds. Server-side, `supabase/functions/_shared/apiCache.ts` is the Edge Function half of the same table, used by `mal-import` (by far the heaviest MAL caller: one `anime/{id}` per list entry plus the whole relation closure). It shares the client's **exact key space and TTL** deliberately — `mal-import` and `mal-anime-detail` request byte-identical `fields`, so an import warms Discover/Recommendations and vice versa; **if those two field lists ever diverge, the cache version segment must diverge too**, or one side silently reads the other's rows with fields missing. Two more rules: **the monthly-sync Edge Function must keep re-fetching `related_anime` directly** (new-season detection *is* a request for fresh data; a cache hit there is a bug, not an optimization), and **bump the version segment of a cache key whenever you change the `fields` you request** — an old row is still valid JSON, so nothing refetches it and the new fields silently read as `undefined` for a full TTL. The cache is shared across every account, so never wipe it wholesale from client code (`clearApiCache` was deliberately removed) — use the per-call `{ bypass: true }` option instead, which skips the read without ever deleting anyone else's warm cache.
- Prefer small, testable pure functions for grouping and status derivation (`src/domain/`) — they're the logic most likely to have bugs, and the existing Jest tests in `__tests__/` are the regression net; extend them when you touch this logic, don't just eyeball it.
- **Edge Functions (`supabase/functions/`) are MAL proxies, never a second home for domain logic.** `groupIntoSeries`, `deriveSeriesStatus`, `buildPushTargets`, etc. stay client-side in `src/domain/` and are called from there only — an Edge Function's job is "make the MAL call with the right credential and hand back the DTO," not "decide what the DTO means." The one narrow exception is `mal-import`'s related-anime closure expansion (which ids are missing, not how they group) — that's mechanical set-difference bookkeeping, not the grouping algorithm itself.

---

## Setup / secrets

`.env` (gitignored — **verify `.env` itself, not just `.env*.local`, is in `.gitignore`**; Expo's default template only ignores the latter, which does *not* cover a plain `.env` file — this was a near-miss caught during the Phase 1 rewrite):
```
EXPO_PUBLIC_SUPABASE_URL=YOUR_PROJECT_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_PROJECT_ANON_KEY
EXPO_PUBLIC_SITE_URL=https://animetracker-btpk.onrender.com
```
`EXPO_PUBLIC_SITE_URL` is the client's copy of `SITE_URL` below, added by plan 4's share link: the client is the thing constructing a `/s/<slug>` URL for the user to copy, so it needs the app's own public address. Not a secret, and optional on web — `src/repositories/siteOrigin.ts`'s `siteOrigin()` (moved out of `ShareRepository.ts` by plan 21, which needed the same origin for the reset link) falls back to `window.location.origin` there, so a dev server still produces a working link. A **native** build with it unset has no origin at all and shows the slug with a note instead of a URL. It is baked in at build time like every `EXPO_PUBLIC_` var, so a web deploy must set it as a build-time variable.

Safe to expose in the client bundle — Postgres Row-Level Security (not key secrecy) is what protects a user's rows; see `supabase/migrations/`. `src/account/supabaseClient.ts` treats a blank/missing pair as "accounts not configured yet" rather than crashing, so the app keeps working with no Supabase project set up.

**The MAL Client ID is a Supabase Edge Function secret as of Phase 8** (`MAL_CLIENT_ID`, set via the dashboard's Edge Functions secrets page or `supabase secrets set MAL_CLIENT_ID=...`), never an `EXPO_PUBLIC_` var — the client bundle doesn't hold it, print it, or send it anywhere. Only `supabase/functions/_shared/malAuth.ts` reads it (`Deno.env.get('MAL_CLIENT_ID')`).

**`SITE_URL` is also a Supabase Edge Function secret** (e.g. `https://animetracker-btpk.onrender.com`, set the same way as `MAL_CLIENT_ID` above) — `mal-oauth-callback` reads it (`Deno.env.get('SITE_URL')`) to build the redirect target for the web MAL OAuth popup's `/oauth-complete` landing (see Feature specs §1). Not a secret in the confidentiality sense (it's the app's own public URL), but it has to live server-side because `mal-oauth-callback` is the thing constructing the redirect, not the client. Update it if the deployed web origin ever changes.

**The Supabase dashboard's Auth → URL Configuration → Redirect URLs list must contain the password-reset targets** (plan 21) — a dashboard-only setting, like "Allow anonymous sign-ins", that no migration, secret or `EXPO_PUBLIC_` var can set. It needs both `https://animetracker-btpk.onrender.com/reset-password` and, for development, `http://localhost:8081/reset-password`, character for character, with no trailing slash and **never a wildcard host** — the same standing rule `supabase/functions/_shared/oauthOrigin.ts` argues for the OAuth handoff code, and for the same reason: a reset link is a credential. Supabase **refuses** a `redirect_to` that isn't on this list and falls back to the project Site URL, which drops the user on the Library's login gate holding a fragment nothing reads — so a missing entry presents as a broken reset rather than as a misconfiguration. Nothing in code can read that list, which is why `__tests__/appUrl.test.ts` pins both strings: if the route is ever renamed, the dashboard is right about what Supabase will accept and `RESET_PASSWORD_PATH` is what has to move to match. See Feature specs §1.

**`GROQ_API_KEY` is a Supabase Edge Function secret too** (plan 1 step 6, set the same way as the
two above) — only `supabase/functions/taste-profile` reads it. The account it belongs to must have
**Zero Data Retention enabled** in Groq's Data Controls — specifically the **Inference APIs ZDR**
toggle, which is the one covering chat completions (the only endpoint this app calls), or **Global
ZDR**, which covers it and everything else. That is what removes the provider's 30-day
input/output storage window and squares it with MAL §3(e)'s 24 hours. The Batch and
Fine-tuning/LoRA toggles are irrelevant here; the app uses neither. Groq's Services Agreement §4.2 separately
bars training on inputs or outputs. **No MAL API response may ever reach the model** — the whole
compliance argument (the PRD's reading of §3(a)(vii)) is that our own Postgres sits between them, so
`taste-profile` sends title strings read from our database and nothing else. `__tests__/tasteProfileFunction.test.ts`
asserts that function imports no MAL helper; keep it that way.

`app.json` — the `scheme` field is the **native** OAuth redirect scheme (`animetracker://`, same value the Kotlin app's intent-filter used). `expo-web-browser` + `expo-linking` read this automatically to catch the *final* redirect back from `mal-oauth-callback` on iOS/Android (see Feature specs §1) — there's no manifest/intent-filter to hand-write like the old `AuthRedirectActivity`. Web doesn't use this scheme at all — `malLinkRepository.web.ts` catches the same redirect via a `postMessage` from a popup instead (see Tech stack's Auth bullet). MAL itself only ever needs the Edge Function's URL registered, never this scheme.

`.gitignore` must cover (already set up by the Phase 1 rewrite): `node_modules/`, `.expo/`, `.env`, `/ios`, `/android` (Expo's prebuild-generated native projects), `*.keystore`/`*.jks`/`*.p8`/`*.p12`/`*.mobileprovision`.

---

## Build & run

- `npx expo run:android` / `npx expo run:ios` — builds and installs on a connected device/emulator/simulator, starts the Metro dev server.
- `npx jest` — pure domain-layer tests.
- `npx tsc --noEmit` — typecheck.
- No cloud build required for either platform (EAS Build is available if ever needed for iOS without a Mac, but isn't part of the normal loop).

---

## Build phases (work in this order)

Same phases as the original Kotlin build — the React Native rewrite restarts from Phase 1, but the domain logic (grouping algorithm, status derivation, edge cases already found) ports over directly rather than being rediscovered.

1. **Skeleton + model** *(done — RN rewrite)* — Expo Router setup, Drizzle schema/migrations, ported `src/domain/` + Jest tests, Library + Series Detail screens driven by **fake data** run through the real grouping algorithm. Goal met: tap-to-mark works, persists across relaunch, no network yet.
2. **Auth** — OAuth2 PKCE login (`expo-auth-session`), `expo-secure-store` for tokens.
3. **Import + grouping + reconcile** — pull `@me` list, build series, reconcile screen.
4. **Discover / add** — search + browse + Add, filtered to not-yet-tracked.
5. **Monthly sync** — `expo-background-task`, new-season detection, Watched → Watched X/Y flip.
6. **Recommendations** — MAL + genre combined, plus Catch-up.

Each phase should leave the app installable and working on the Android emulator (iOS: code cross-platform-correct, not locally verified — see "What this is").

**Phases 7+ — account/sync pivot (in progress).** Adds an optional Supabase-backed account so the
same library can sync across phone and web; full design lives in the standing plan doc, not
duplicated here. Each phase leaves the app installable and working with zero behavior change for
anyone not opting in, same bar as Phases 1–6:

7. **Accounts, no sync** *(done)* — Supabase project + `series`/`series_entries` schema + RLS (`supabase/migrations/`); email/password sign-up/login (`src/account/`) alongside MAL login and guest mode. An account has no MAL data and nothing syncs yet — it's scaffolding for Phase 8+.
8. **MAL custody moves server-side** *(done, live-verified on-device)* — Edge Functions (`supabase/functions/mal-*`) take over the MAL OAuth exchange/refresh and all MAL API calls; "Continue with MyAnimeList" is now a second way to get an account (auto-created from the MAL identity, via a one-time handoff-code session exchange — see Feature specs §1); the MAL Client ID left the client entirely. Import/Push are gated on whether MAL is linked to the current account (`mal_link_status`); Discover-add stays ungated since it never needed a MAL account. `src/auth/` (the old per-device MAL token store) is gone — replaced by `src/account/malLinkRepository.ts` + `src/account/guestMode.ts`. Verified end-to-end on the Android emulator: sign-in-with-MAL, import, Library, Discover, Recommendations, and the Push confirmation dialog. Two bugs found and fixed during that verification: `mal-session-exchange` was calling Supabase's `verifyOtp` with an invalid `token_hash` + `email` combination (GoTrue rejects it — only `token_hash` + `type` is valid); and `app/auth.tsx`'s redirect raced the caller's own `WebBrowser.openAuthSessionAsync` await, so it now owns finishing the OAuth handoff itself (reads the redirect params, exchanges the handoff code, calls `setSession`, and navigates) since expo-router reliably lands there before the original caller's promise resolves.
9. **Push-only sync** *(superseded, 2026-08-12 — see Phase 12)* — was a local `sync_outbox` table draining into Supabase, one direction only. Kept as history: this is the phase that first proved writes could reach Postgres at all.
10. **Full bidirectional sync** *(superseded, 2026-08-12 — see Phase 12)* — added a watermark poll + Realtime subscription pulling Supabase's changes back down into the local SQLite mirror, with device-id echo suppression and outbox/pull conflict handling. Fully replaced, not just supplemented, by Phase 12 — there's no local mirror left to pull *into*.
11. **Monthly sync moves server-side** *(done)* — `supabase/functions/mal-monthly-sync` runs entirely server-side, scheduled by `pg_cron`/`pg_net`, and also serves the client's synchronous "Check for new seasons" button (per-user JWT mode). See Feature specs §6 for the full design (dual-mode auth, the narrow domain-logic-duplication exception). Unaffected by Phase 12 below — it already only ever touched Postgres.
12. **Direct-Postgres cutover + web build** *(done, 2026-08-12 — live-verified: `npx tsc --noEmit`, `npx jest` all 104 tests, `npx expo export` for both android and web, `npx expo prebuild --clean` for android)* — local SQLite (Drizzle + expo-sqlite) and the Phase 9/10 sync engine (`src/sync/`) are **deleted entirely**. Both native and web now read/write Supabase Postgres directly, with **no offline support** — this is the conventional server-backed client architecture, not a fallback. The trigger: Phase 12's original plan was to keep the Phase 9/10 architecture and give web the same local-SQLite mirror via `expo-sqlite`'s web driver (Web Worker + `SharedArrayBuffer` + OPFS); that driver's cold-start init reliably blew its own synchronous timeout budget on first load (`Sync operation timeout`, reproduced in both headless and real desktop Chrome — root-caused by temporarily instrumenting `node_modules/expo-sqlite`, not guessed at), and an app-level retry workaround made it worse (competing concurrent inits), not better. Rather than keep fighting an alpha driver, dropping offline support outright was the deliberate choice — it also deletes ~2,000 lines of sync machinery, fixes a real bug (the old per-device "has this account imported" flag re-ran onboarding on a second device — now `user_library_meta` is per-account), and removes the entire `wasm`/`SharedArrayBuffer`/COOP-COEP problem that blocked web in the first place. See "What this is", Tech stack, Package layout, and Data model above for the resulting architecture; PLAN.md's Phase 12b/12a sections are kept as an annotated historical record of the investigation. **Guest mode also changed shape** during this phase — see Feature specs §1's "Guest" bullet: a first draft made guests browse-only (no `auth.uid()` to write against without a local mirror), then anonymous Supabase auth was adopted instead, giving guests full read/write with no special-cased UI path anywhere in the app. **Still needs, from you, before this is fully live:** push `supabase/migrations/20260812000000_direct_postgres.sql` (this dev environment has no linked Supabase project to run `supabase db push` from); enable "Allow anonymous sign-ins" in the Supabase dashboard's Auth settings; connect the GitHub repo to a new Render static site (build command `npx expo export --platform web`, publish dir `dist`, SPA rewrite `/*` → `/index.html`, **no custom response headers needed** — the old COOP/COEP requirement is gone with expo-sqlite).

## Non-goals

No multi-user data sharing between accounts: no account can read another account's library, and there is no "share with user X", no inbox and no permissions model. What changed with plan 4 (§9) is that a library is no longer private *full stop* — its owner can publish it to anyone holding a URL, deliberately and revocably. No importing someone else's shared list, no comments, likes or follows, and no directory, browse or search over shared lists. No manga (anime only). No monetization of any kind. Writing back to MAL is scoped to exactly the opt-in push described in §8 — no other write path (score, dates, comments, arbitrary status edits, deleting entries from MAL) is in scope. (Accounts/server-backend were a non-goal through Phase 6; that changed with the Phase 7+ pivot above — see the standing plan doc for why.)
