# CLAUDE.md — AnimeTracker

Standing project guide for Claude Code. Read this before writing code each session.

## What this is

A **personal, non-commercial** app for tracking anime watch progress, built with React Native/Expo (Android, iOS, and web) and a Supabase (Postgres) backend. It reads data from the **MyAnimeList (MAL) official API v2**. Supabase Postgres is always the source of truth for what the app displays and derives — every screen reads/writes it directly, with no local database and no offline support (a direct-Postgres cutover, 2026-08-12 — see "Build phases" Phase 9+/12 for why). MAL never writes to this data. The one exception is an explicit, user-triggered **push** (`SPECS.md` §8) that copies Plan to watch / Watched / Currently watching statuses onto the signed-in user's own MAL list; MAL is otherwise read-only, and everything else in the app (grouping, status derivation, recommendations) reads from Postgres, never from a round-trip to MAL.

**Originally built as a native Kotlin/Jetpack Compose Android app** (Phases 1–5 complete, Phase 6 in progress) before being rewritten in React Native — not because the Kotlin app had problems, but so the person building it can read and explain the code themselves. The full product spec — now `SPECS.md` (data model, MAL endpoints, status derivation) plus the guardrails below — is unchanged from the Kotlin version; only the tech stack changed. Every non-trivial function should have a short comment explaining what it does and why — that convention exists specifically to support that goal, so keep following it.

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
- **A `prd/N` citation whose file is gone resolves through `build_plan.md`'s "Deleted PRDs, and
  where to read them"** — a citation key of `git show <sha>:prd/N-name.md` pointers, added
  2026-11-27, and this line is the only thing that makes it reachable. **Do not "fix" such a
  citation by editing the comment**: the number is a stable reference, the key says where the
  document went, and rewriting them by substitution is what broke thirteen pointers on 2026-11-25.
  A citation is only wrong if the *fact* it names changed, which is a different repair.
- **A check whose subject is a document is not written** (decided 2026-11-27 — see
  `build_plan.md`'s Standing lessons for the measurement behind it). Checks are things to do with
  the app. Where a documentation fact is worth holding, a test holds it; where no test can, the
  fact is written once and not re-verified.
- **Any feature or setup change these two don't already describe starts with a PRD**, signed off
  before code: problem, success criteria, scope in *and explicitly out*, constraints, edge cases,
  open questions, plus a step-by-step implementation plan. A fix, or a step the plan already names,
  needs no PRD.
- **`CHECKS.md` (repo root) is the user-facing form of the outstanding checks**, and is how a
  session hands one over. Told "continue the checks" — or told "continue" when `build_plan.md` has
  no buildable step — read it, give the user the **first unticked check** in plain language, one at
  a time, and stop. When they report a pass, tick it **in `CHECKS.md` and in `build_plan.md`'s gate
  together**; on a disagreement between the two, `build_plan.md` wins and `CHECKS.md` is corrected.
  It is a view, never a second source of truth, and it only reaches a session because this line
  exists — the same reason `docs/agents/` and `docs/research/` each need theirs.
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
2. **Tokens are secret and encrypted.** Phase 8+: MAL access/refresh tokens live server-side only, in Postgres' `mal_accounts` table. **What actually keeps them there is a column-level `GRANT`, and this guardrail named the wrong mechanism until 2026-12-02** (plan 51); `20260807000002_mal_accounts.sql`:21-49 is the ground truth, and its own header comment said so all along. Four mechanisms, each by what it prevents:
   - **`grant select (user_id, mal_user_id, created_at)` (:36) is the one that withholds the tokens** — three of the six columns, so `select access_token from mal_accounts` is a permission error even for the owner's own row. **Never issue a table-level `grant select on public.mal_accounts`:** table and column privileges **union**, with no precedence in either direction, so that single statement hands both token columns to every signed-in user (`docs/research/postgres-table-vs-column-grants.md` finding 1, from Postgres' own `GRANT` page). It is the *plausible* wrong edit — this repo issues exactly that pattern on `series` three times after adding a column — and it fails silently: no test red, nothing logged, no symptom at all.
   - **There IS a row policy, and it governs rows only.** `mal_accounts_owner_select` (:26, `for select using (auth.uid() = user_id)`) stops an owner reading anybody else's row; **RLS restricts rows, never columns**, so it is not what hides a token. "Deny-all (no policy)" was true of `mal_oauth_sessions` in the same file, never of this table. Client roles have no insert/update/delete policy *and* no such grant, so writes are shut both ways.
   - **`mal_link_status`'s `security_invoker = true` (:44-45)** is why that view cannot leak the columns it leaves out: it enforces the *querying* role's policy and grants rather than the view owner's, which is what a view would otherwise run as.
   - **A `revoke` is a trap, not the remedy.** `revoke all on public.mal_accounts` revokes the column grants along with it (same research file, finding 2, from `REVOKE`'s own Description), which would stop `mal_link_status` returning anything for anyone — so **a later migration that revokes here must re-issue the column grant in the same migration.**

   **`__tests__/clientGrants.test.ts` holds the mechanical half of this** (plan 51 step 3): every client-role grant on this table must carry a column list, and that list must be a subset of the three columns named above, so an unanticipated grant form fails rather than slipping past. It also holds the revoke trap — a migration revoking here must re-issue the column grant in the same file — and the `delete` four tables withhold. **It reads the migrations, not the deployed database**, which the test's own header states at length: the live grants need the SQL editor, where `has_column_privilege('authenticated','public.mal_accounts','access_token','SELECT')` returning false is the pass.

   Three things that follow. A **new column** on this table is unreadable by `authenticated` until a grant names it, so the fail-safe direction is the good one. A **guest** has no row for the policy to return, which is guardrail #6's "zero exposure". And the tokens are reachable by **`service_role` alone** — the Edge Functions' credential, which bypasses RLS and carries a table-level grant of its own (`20260807000003_service_role_grants.sql`:7). **There is no `security definer` back door:** `mal_refresh_token_if_needed` does read and rotate the tokens, but it is security *invoker*, and what protects it is `revoke execute … from public, anon, authenticated` with `execute` granted to `service_role` alone (:208-209). Never store the user's MAL password (OAuth means we never see it). Supabase's own session tokens (a materially lower-value secret, short-lived and rotating) live in `AsyncStorage` on-device — see `src/account/supabaseClient.ts`.
   **§4(f)'s third sentence, read:** "You agree not to store, archive or otherwise retain user
   credentials such as user ID and password information, if any." Its target is **MAL** credentials,
   which OAuth means we never see. It does **not** reach a MAL refresh token (not "user ID and
   password information" on any natural reading, and §3(c) contemplates holding tokens at all) nor
   this app's own email/password accounts (not credentials *to the API*). That reading is stated here
   rather than left unstated — but see guardrail #6, which **does** reach the tokens.
3. **API only — never scrape.** All MAL *data* comes through `https://api.myanimelist.net/v2`. **Never fetch or parse `myanimelist.net` HTML pages for data** — no titles, art, scores, genres or list contents, ever, and nothing parsed from that host reaches Postgres, a screen, a cache or a user. **Which half of this is mandated, and which is ours** — the agreement has no numeric rate limit and no caching requirement anywhere in it. **Mandated:** the scraping bar itself (§4(i), which also forecloses asking for an exception), and §6's duty not to "place any unreasonable burden on our servers", which carries no number. **Self-imposed, as how we discharge §6:** always use the `fields` query param, cache results (`src/repositories/apiCache.ts`) on a 30-day TTL, keep the monthly sync cadence, and never hammer endpoints in tight loops. Treat the second list as binding here regardless — it is the whole of our answer to an obligation with no threshold in it — but do not cite the agreement for a number it does not contain.
   **The one carve-out is MAL's own text *about* the API** — the [License & Developer Agreement](https://myanimelist.net/static/apiagreement.html) and the developer reference. Those are read, by a person or by the `research` skill, to learn what we are *allowed* to do; they are cited into `docs/research/` (see "Vendor facts") and **never parsed into the app**. Reading the terms is how this guardrail gets enforced, so it cannot be the thing the guardrail forbids. The distinction is data vs. terms, not fetching vs. not fetching: a page that would tell us about an anime is off limits whatever it costs, and a page that tells us our obligations is required reading.
4. **Attribute, don't imitate.** Show a small "Data from MyAnimeList" line in-app. Do not use MAL's logo, name, or branding as the app's identity, and don't make the UI look like the official MAL app.
   **No clause requires the attribution, and none mandates its wording** — §3(a)(xiii) is a *restriction* on Company Marks that carves attribution out as the one permitted use of them. So the line stays by our choice, and the wording is ours. **Do not adopt MAL's own example phrasing, "authorized by MyAnimeList"**: §17 bars use implying "an inaccurate sense of endorsement", and that phrase claims exactly the endorsement we do not have. The *imitation* half is squarely mandated — §3(a)(ix), §3(a)(xi) and §17.
5. **Fail gracefully.** The API is unsupported and can change or be revoked at any time. Handle errors, empty responses, and expired tokens without crashing; surface a retry.
6. **§3(c) — MAL user data is not supposed to be on our server, and some of it is. This is a named, accepted risk, not a settled question.** The clause bars maintaining, storing or processing MAL Content "that consists of personal information of MyAnimeList users or content generated by such users" on "the server-side of Your Applications", while expressly permitting **client-side** storage. **We read it as reaching our own signed-in user's own data** — the broad reading, decided 2026-11-08: the sentence carries no qualifier, and that client-side carve-out only makes sense if the clause contemplates the app's own user. The narrow reading (a security clause aimed at warehousing *other people's* data) was available and was **not** taken.
   **So do not reason as though this clause were disposed of.** Three things are in its scope: the MAL identity fields (**`mal_accounts` — and nothing in `auth.users.user_metadata` any more**: `mal_username` went on 2026-11-08 with plan 31 step 4, which stopped requesting MAL's `name` field at all and left the sidebar greeting falling back to "Welcome back", and **`mal_user_id` went on 2026-11-22 with plan 52 step 4**. Both are written as `null` on every sign-in or link — Supabase drops a null key, so that is what clears the accounts which already held them, with no migration. **This entry used to say `mal_user_id` "stays because it is what makes 'Continue with MyAnimeList' idempotent", and that was false**: the field was written in four places and read in none, and what actually makes sign-in idempotent is the `unique` constraint on `mal_accounts.mal_user_id` (`20260807000002_mal_accounts.sql`:12-14), with the derived synthetic address as a second resolution key (plan 52 step 2). **The table column stays and is load-bearing; the `user_metadata` copy was exposure with no function.**), the MAL tokens, and **the one-time import seed** — the statuses `mal-import` derives from `list_status.status`. Out of scope and not worth re-litigating: `api_cache` and every anime column (anime information is not personal information of a MAL user), and **every mark made in this app afterwards** — a `watch_state` from tapping a season, a `manual_status`, a `drop_reason`, an arc tick — which is content generated here, not obtained through the API, the same §4(f) qualifier used elsewhere. A guest account has **zero** exposure, having never linked MAL. **No episode-level progress is stored anywhere**, and none should start being.
   **What mitigates it, and what does not.** Mitigation: the data is the signed-in user's own, pulled at their request under their own OAuth grant; the app is personal, single-developer and strictly non-commercial; the seed is progressively overwritten by the user's own marks; the agreement plainly contemplates server-side applications, token refresh included. **None of that is a defence that the clause does not apply** — it applies, and conflating the two is the specific error this entry exists to prevent. The response is **disclosure under §4(b)**, not an argument: see `prd/15-server-side-storage.md`, which holds the inventory, the four options and why reverting to client-side storage (the one squarely compliant answer) was rejected. **Adding a new category of MAL-obtained user data to Postgres is a decision that goes back to the user**, not a judgment call for a session.

**Also:** the app stays strictly non-commercial. No ads, fees, subscriptions, or donations. **That is this project's choice, and it is stricter than the licence** — do not cite the agreement for the whole of it. §1(i) defines a Non-Commercial Application as one "not for profit, revenue generating or otherwise commercial in nature" and **expressly permits** applications "accepting donations **without any quotas**", adding that such an app "may include some pay per click or pay per view advertising" if non-disruptive and lawful. So **donations and modest ads would not by themselves reclassify the app**; ads additionally trigger §4(b) **notice**, not permission. What does require MAL's written authorization is earning fees through a *Commercial* Application (§3(a)(xiv)). **Keep the strict stance — the point is to stay far from the line, not to sit on it — but state it as ours.**

---

## Tech stack

- **Framework:** Expo (managed SDK), TypeScript
- **UI:** React Native Paper (Material 3) — Paper's icons render via `@expo/vector-icons` (`PaperProvider settings={{ icon }}` in `app/_layout.tsx`); do **not** add `react-native-vector-icons`, it needs native font linking Expo doesn't give you for free and caused a real bug (icons silently fell back to raw emoji glyphs) during Phase 1.
- **Navigation:** Expo Router (file-based — the file tree under `app/` *is* the navigation map)
- **Data layer:** direct Supabase Postgres reads/writes, no local database (see "What this is"). `src/repositories/AnimeRepository.ts` is the only thing screens touch for library data; `src/repositories/seriesMapping.ts` owns the row↔domain mapping. Reactivity is TanStack Query (`@tanstack/react-query`, `src/repositories/queryClient.ts`) — one query holds the whole library per user — plus a Supabase Realtime subscription (`src/repositories/realtime.ts`) that invalidates it on any remote change. **That subscription also carries a backstop worth not deleting as redundant** (plan 65): it invalidates once whenever the channel *rejoins*, and polls every 60 s **only while the channel is not subscribed** — a gap-triggered mechanism, not a timer. An unconditional 60 s poll used to live there and was removed, because prefix-matching `['library', userId]` marked all five nested keys stale and made `staleTime: Infinity` dead for the subtree; a message dropped while the channel still reports `SUBSCRIBED` is the one accepted uncovered gap. Writes are optimistic (update the cache immediately, roll back on failure) since every write is now a network round trip. **The library query is also persisted to disk** (plan 19 step 3 — `@tanstack/react-query-persist-client` + `@tanstack/query-async-storage-persister`, wired at `app/_layout.tsx`'s `PersistQueryClientProvider`), so a cold start paints the last known library and revalidates underneath instead of blocking on a round trip. **Which queries are eligible is an allowlist, in `src/domain/persistedQueries.ts`** — only `['library', userId]` and its `meta` row, deliberately *not* the share link, the taste profile or the stored "For you" list. See the offline-support note under the Rule below for why this is not a local source of truth.
- **Networking:** `fetch` + hand-written TypeScript interfaces mirroring the MAL DTOs (no extra HTTP/schema-validation library). The client never calls MAL directly at all — every MAL read/write goes through a Supabase Edge Function (`src/api/edgeFunctions.ts` → `supabase/functions/`), which is what actually holds the MAL bearer token and calls `api.myanimelist.net`.
- **Accounts + backend:** Supabase (`@supabase/supabase-js`) — Postgres + RLS for the whole data model, Supabase Auth (including anonymous sign-in for guests — see `SPECS.md` §1) for the app's own account system, Edge Functions (Deno) for MAL OAuth/token custody and MAL API proxying, Realtime (`postgres_changes`) for the reactivity described above. See `src/account/` (client) and `supabase/` (schema + functions).
- **Auth:** three ways to get a session — Supabase Auth email/password, "Continue with MyAnimeList" (auto-creates/finds a Supabase account from a MAL OAuth login), or "Continue as a guest" (Supabase anonymous auth, `src/account/guestMode.ts` — a real, temporary `auth.uid()` with full read/write access, not a read-only mode; see `SPECS.md` §1's Guest bullet). MAL linking is a separate one-time OAuth step per account. All three share the same server-terminated PKCE flow (`CodeChallengeMethod.Plain` — see `SPECS.md` §1's MAL PKCE quirk); the device only ever gets a Supabase session back, never a MAL token. The OAuth *trigger* is platform-split — `src/account/malLinkRepository.ts` (native: `expo-web-browser`'s `openAuthSessionAsync` + `expo-linking` catching the `animetracker://auth` redirect) vs. `malLinkRepository.web.ts` (web: a `window.open` popup + a `postMessage` listener, since there's no custom URL scheme in a browser) — both re-export the platform-agnostic status queries from `malLinkStatus.ts`.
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

## Where to read — the product spec is in `SPECS.md`

**The data model, the status-derivation table and all nine feature specs moved to `SPECS.md`**
(plan 2, 2026-11-08) — 32KB of *what the app is*, read on demand, against the *how to build it*
that stays here and loads every session. Nothing was reworded in the move.

Every anchor below is a literal heading in that file, so `grep -n '### 8. Push' SPECS.md` lands on
the section rather than near it.

| If you need | Anchor to grep in `SPECS.md` |
|---|---|
| What a `series` / `series_entries` / `user_library_meta` / `taste_profiles` / `recommendation_lists` / `shared_libraries` / `api_cache` row holds, and the RLS on each | `## Data model` |
| **How a status is derived** — the six statuses, the two independent seasons/movies counts, what `WONT_WATCH` does to a season streak, why manual always wins | `### Status derivation` |
| Auth — the three ways to get a session, the MAL OAuth/PKCE mechanics and the `plain` quirk, token refresh, password reset | `### 1. Auth` |
| Initial import, the MAL status mapping, why the write is insert-only, the reconcile queue | `### 2. Initial import` |
| Series grouping from `related_anime`, the English-title rule, which `media_type`s are dropped | `### 3. Series grouping` |
| Discover — the sectioned grid, `nodeLimit`, search, the not-yet-tracked filter | `### 4. Discover` |
| Edit status, and why `NONE` ("Track marks") has to be offered | `### 5. Edit status` |
| The monthly sync — server-side, `pg_cron`, dual-mode auth, the domain-logic exception | `### 6. Monthly sync` |
| Recommendations — MAL + genre scoring and its three corrections, Catch up vs For you | `### 7. Recommendations` |
| **Push to MAL** — the app's one write path, and exactly what it will and will not send | `### 8. Push to MyAnimeList` |
| The public share link, and the compliance reading behind it | `### 9. Public share link` |

**The rule that came with the split:** a new decision **replaces** the old wording outright. How a
rule came to be lives in the commit that changed it, not as a second paragraph kept beside it —
that accretion is what took this file to 65KB, and `SPECS.md` is not allowed to repeat it.

**Source comments cite `SPECS.md`, not `CLAUDE.md`, for anything in that file.** Every citation was
re-pointed in the same commit that moved the text, so no comment names a section where it no longer
is, and `__tests__/specsPointers.test.ts` is what keeps it that way — **no number is written here on
purpose** (`prd/36`): this file claimed 34 and that test's header claimed 47, at most one of which
was ever right and neither of which was the count, because citations are added and removed with
ordinary work. Cite the new file when you add one.

---

## Agent skills

**Two pointer files under `docs/agents/`, for the installed `mattpocock-skills` set** (plan 2,
2026-11-08). They follow `setup-matt-pocock-skills`' own template, written by hand because that
skill is not installed. **The pointers only work because this section exists** — nothing loads
`docs/agents/*.md` on its own, and `CLAUDE.md` is the file every session gets.

### Issue tracker

**There is none, and none should be created.** The work list is `build_plan.md`; what a step *is*
and why is its `prd/N-name.md`. No GitHub issues (the Issues tab is unused by choice, and `gh` is
not installed on this machine), no `.scratch/`, no wayfinding map. See
`docs/agents/issue-tracker.md`.

### Domain docs

**Single-context, and read in one order: `GLOSSARY.md` → `SPECS.md` → `CLAUDE.md`** — vocabulary,
then behaviour, then practice. **There is no `docs/adr/` and none should be created**: decisions live
in the PRD while a step is unlanded, in the commit message once it lands, in `DESIGN.md` for design,
and in `build_plan.md`'s "Standing lessons". See `docs/agents/domain.md` for the reasoning and for
the two term pairs this repo distinguishes on purpose.

---

## Vendor facts

**Settled vendor facts live in `docs/research/`** (plan 25 step 3), one cited Markdown file per
reading, read on demand and never auto-loaded. **A question already answered there is cited, not
re-fetched** — that is the standing rule ("read the licence page, never answer from memory") with
somewhere to put the answer, so the next session neither re-derives the reading nor trusts a
paraphrase of it. The index is `docs/research/README.md`, one line per file.

**This section is the only thing that makes those files reachable**, exactly as above: nothing loads
`docs/research/*.md` on its own. Write new readings with the `research` skill — a background agent,
primary sources only, every claim cited to the page that owns it — and add the file's line to the
index in the same sitting. A reading goes stale: each file carries the date it was read and the
source's own last-modified date where the page states one, and a fact that decides compliance is
re-read rather than assumed.

---

## Conventions

- **Comment every non-trivial function** (repositories, domain logic, DB queries, auth flow — anything not self-evident from its name) with what it does and why it exists. Not line-noise — enough that reading a file top-to-bottom explains its purpose without asking. This exists specifically so the code stays explainable; don't let it lapse.
- One Postgres backend, reactive reads via `use*` hooks (TanStack Query + Realtime invalidation); one-shot reads/writes are plain `async function`s (see Tech stack above for why the split exists).
- Every MAL API response type is a separate TS interface from the Postgres row type (`src/repositories/seriesMapping.ts`) and the domain model — map between them explicitly.
- No secrets, tokens, or PII in logs.
- **Per-anime MAL reads go through `src/repositories/apiCache.ts`** (a **shared** Postgres table, 30-day TTL, pruned daily by `pg_cron` — see `SPECS.md`'s Data model) — that's guardrail #3's "cache results" in practice, and it's what turns a repeat Recommendations visit from minutes into seconds. Server-side, `supabase/functions/_shared/apiCache.ts` is the Edge Function half of the same table, used by `mal-import` (by far the heaviest MAL caller: one `anime/{id}` per list entry plus the whole relation closure). It shares the client's **exact key space and TTL** deliberately — `mal-import` and `mal-anime-detail` request byte-identical `fields`, so an import warms Discover/Recommendations and vice versa; **if those two field lists ever diverge, the cache version segment must diverge too**, or one side silently reads the other's rows with fields missing. Two more rules: **the monthly-sync Edge Function must keep re-fetching `related_anime` directly** (new-season detection *is* a request for fresh data; a cache hit there is a bug, not an optimization), and **bump the version segment of a cache key whenever you change the `fields` you request** — an old row is still valid JSON, so nothing refetches it and the new fields silently read as `undefined` for a full TTL. The cache is shared across every account, so never wipe it wholesale from client code (`clearApiCache` was deliberately removed) — use the per-call `{ bypass: true }` option instead, which skips the read without ever deleting anyone else's warm cache.
- Prefer small, testable pure functions for grouping and status derivation (`src/domain/`) — they're the logic most likely to have bugs, and the existing Jest tests in `__tests__/` are the regression net; extend them when you touch this logic, don't just eyeball it.
- **Edge Functions (`supabase/functions/`) are MAL proxies, never a second home for domain logic.** `groupIntoSeries`, `deriveSeriesStatus`, `buildPushTargets`, etc. stay client-side in `src/domain/` and are called from there only — an Edge Function's job is "make the MAL call with the right credential and hand back the DTO," not "decide what the DTO means." The one narrow exception is `mal-import`'s related-anime closure expansion (which ids are missing, not how they group) — that's mechanical set-difference bookkeeping, not the grouping algorithm itself.
- **Cite a file that exists, or say the thing is gone** (plan 50, `prd/36` q2 rule 1). A comment may name a path that is no longer in the tree only where the **same sentence** marks it deleted, replaced or historical — `malLinkRepository.ts`:5's *"the old, now-deleted src/auth/authRepository.ts"* is the model. An unmarked dead path is the thing banned, not a dead path: naming what a file replaced is often the most useful line in a header. The sentence is the unit because every citation here wraps, and `__tests__/specsPointers.test.ts` enforces exactly this much — plus a vendor exemption, a path inside a dependency, which earns it by carrying the package name and a pinned version (`postgrest-js 2.112.2`). Two things the test cannot see, so they are on you. **Prefer describing to citing** where the name adds nothing — "the Deno port of the client's PKCE helper" outlives the helper's path. And **a false claim about a mechanism is invisible to any test**: four comments said writes go to SQLite for the three and a half months after Phase 12 deleted it, each one syntactically perfect. When you change how something works, the comments that describe it are part of the change.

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

**`SITE_URL` is also a Supabase Edge Function secret** (e.g. `https://animetracker-btpk.onrender.com`, set the same way as `MAL_CLIENT_ID` above) — `mal-oauth-callback` reads it (`Deno.env.get('SITE_URL')`) to build the redirect target for the web MAL OAuth popup's `/oauth-complete` landing (see `SPECS.md` §1). Not a secret in the confidentiality sense (it's the app's own public URL), but it has to live server-side because `mal-oauth-callback` is the thing constructing the redirect, not the client. Update it if the deployed web origin ever changes.

**The Supabase dashboard's Auth → URL Configuration → Redirect URLs list must contain the password-reset targets** (plan 21) — a dashboard-only setting, like "Allow anonymous sign-ins", that no migration, secret or `EXPO_PUBLIC_` var can set. It needs both `https://animetracker-btpk.onrender.com/reset-password` and, for development, `http://localhost:8081/reset-password`, character for character, with no trailing slash and **never a wildcard host** — the same standing rule `supabase/functions/_shared/oauthOrigin.ts` argues for the OAuth handoff code, and for the same reason: a reset link is a credential. Supabase **refuses** a `redirect_to` that isn't on this list and falls back to the project Site URL, which drops the user on the Library's login gate holding a fragment nothing reads — so a missing entry presents as a broken reset rather than as a misconfiguration. Nothing in code can read that list, which is why `__tests__/appUrl.test.ts` pins both strings: if the route is ever renamed, the dashboard is right about what Supabase will accept and `RESET_PASSWORD_PATH` is what has to move to match. See Feature specs §1.

**`GROQ_API_KEY` is a Supabase Edge Function secret too** (plan 1 step 6, set the same way as the
two above) — only `supabase/functions/taste-profile` reads it. The account it belongs to must have
**Zero Data Retention enabled** in Groq's Data Controls — specifically the **Inference APIs ZDR**
toggle, which is the one covering chat completions (the only endpoint this app calls), or **Global
ZDR**, which covers it and everything else. **ZDR is the whole of the compliance argument, and that
is a correction** (2026-11-08, from `docs/research/mal-api-agreement.md`): this paragraph used to say
§3(e) imposes a 24-hour retention cap that our own Postgres "sitting between them" satisfies, and
**neither half was right**. §3(e) is a **24-hour takedown-*on-request* duty** — content deleted on
MAL must be removed "within 24 hours after a request to do so" — not a retention limit. And §1(f)
defines MyAnimeList Content to include "any copies or derivative works thereof", so a title read out
of *our* database is still MAL Content; the database between us and Groq changes nothing. What
actually discharges the duty is that ZDR means the provider retains nothing to take down. The Batch
and Fine-tuning/LoRA toggles are irrelevant here; the app uses neither. Groq's Services Agreement
§4.2 separately bars training on inputs or outputs. **No MAL API response may ever reach the model**
— the clauses behind that rule are **§3(c)** (keep MAL Content confidential and secure) and
**§4(f)** (do not make API-obtained user personal information available to third parties), **not
§3(a)(vii)**, which this paragraph used to cite: §3(a)(vii) bars combining *the API* with
unauthorized software and, read literally, would equally bar Supabase, Expo and Render, so it cannot
tell Groq from Postgres. The rule stands, on better authority. `taste-profile` sends title strings
read from our database and nothing else, and `__tests__/tasteProfileFunction.test.ts` asserts that
function imports no MAL helper; keep it that way.

`app.json` — the `scheme` field is the **native** OAuth redirect scheme (`animetracker://`, same value the Kotlin app's intent-filter used). `expo-web-browser` + `expo-linking` read this automatically to catch the *final* redirect back from `mal-oauth-callback` on iOS/Android (see `SPECS.md` §1) — there's no manifest/intent-filter to hand-write like the old `AuthRedirectActivity`. Web doesn't use this scheme at all — `malLinkRepository.web.ts` catches the same redirect via a `postMessage` from a popup instead (see Tech stack's Auth bullet). MAL itself only ever needs the Edge Function's URL registered, never this scheme.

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

7. **Accounts, no sync** *(done)* — Supabase project + `series`/`series_entries` schema + RLS (`supabase/migrations/`); email/password sign-up/login (`src/account/`) alongside MAL login and guest mode. Scaffolding for Phase 8+: an account had no MAL data and nothing synced yet.
8. **MAL custody moves server-side** *(done, live-verified on-device)* — **and worth reading beside guardrail #6, because this move is right about one thing and wrong about another.** Taking the Client ID and the bearer tokens off the device is unambiguously the correct secret-handling choice, and it is why the tokens are no longer in reach of anyone holding the phone. But §3(c) expressly *prefers* client-side storage for MAL user data, so moving the tokens onto a server is the direction that clause disfavours — a tension recorded 2026-11-08, not a reason to undo the move. Edge Functions (`supabase/functions/mal-*`) took over the MAL OAuth exchange/refresh and all MAL API calls, and the MAL Client ID left the client entirely; "Continue with MyAnimeList" became a second way to get an account. Import/Push are gated on whether MAL is linked (`mal_link_status`); Discover-add stays ungated, having never needed a MAL account. `src/auth/` (the old per-device token store) is gone. **Design is `SPECS.md` §1**; the two bugs the emulator verification found are in the commits that fixed them.
9. **Push-only sync** and **10. Full bidirectional sync** *(both superseded 2026-08-12 — see Phase 12)* — a local `sync_outbox` draining into Supabase, then a watermark poll + Realtime pulling changes back into a local SQLite mirror. Fully replaced, not supplemented: there is no local mirror left to pull into. Kept as two numbered lines because later phases cite them; the machinery and the reasoning are in `git log` and `PLAN.md`.
11. **Monthly sync moves server-side** *(done)* — `supabase/functions/mal-monthly-sync`, scheduled by `pg_cron`/`pg_net`, also serving the client's "Check for new seasons" button. **Design is `SPECS.md` §6** (dual-mode auth, the narrow domain-logic-duplication exception). Unaffected by Phase 12 — it only ever touched Postgres.
12. **Direct-Postgres cutover + web build** *(done 2026-08-12, live-verified)* — local SQLite (Drizzle + expo-sqlite) and the Phase 9/10 sync engine (`src/sync/`) are **deleted entirely**, ~2,000 lines of it. Native and web both read/write Supabase Postgres directly with **no offline support** — the conventional server-backed client architecture, chosen rather than fallen back to, after `expo-sqlite`'s web driver proved unusable on first load. It also fixed a real bug (the per-device "has this account imported" flag re-ran onboarding on a second device — `user_library_meta` is now per-account) and removed the whole `SharedArrayBuffer`/COOP-COEP problem that had blocked web. The resulting architecture is "What this is", Tech stack, Package layout and `SPECS.md`'s Data model; **the investigation that led here is `PLAN.md` §§12a/12b, and what shipped is its §12**. Guest mode changed shape in the same phase — `SPECS.md` §1's Guest bullet.
   **Still owed from this phase, as of 2026-11-08: the Render static site, connected and verified.** Build command `npx expo export --platform web`, publish dir `dist`, SPA rewrite `/*` → `/index.html`, **no custom response headers** (the COOP/COEP requirement left with expo-sqlite). The other two items this entry used to list are **done** — anonymous sign-ins are enabled and `20260812000000_direct_postgres.sql` is applied on the remote with the CLI's migration history repaired to match (both settled 2026-10-11); `build_plan.md`'s "What is still owed" is where that is tracked now.

## Non-goals

No multi-user data sharing between accounts: no account can read another account's library, and there is no "share with user X", no inbox and no permissions model. What changed with plan 4 (`SPECS.md` §9) is that a library is no longer private *full stop* — its owner can publish it to anyone holding a URL, deliberately and revocably. No importing someone else's shared list, no comments, likes or follows, and no directory, browse or search over shared lists. No manga (anime only). No monetization of any kind. Writing back to MAL is scoped to exactly the opt-in push described in `SPECS.md` §8 — no other write path (score, dates, comments, arbitrary status edits, deleting entries from MAL) is in scope. (Accounts/server-backend were a non-goal through Phase 6; that changed with the Phase 7+ pivot above — see the standing plan doc for why.)
