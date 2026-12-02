# SPECS.md — AnimeTracker product spec

**What the app *is*: the data model, how a status is derived, and each feature's behaviour plus the
exact MAL endpoint it serves itself from.** Split out of `CLAUDE.md` by plan 2 on 2026-11-08, at
32KB — almost exactly half of what that file had grown to. **Nothing was reworded in the move**;
the only edits in that commit were the pointers into it.

**Read this on demand, not every session.** `CLAUDE.md` is the one that loads every time, and the
seam between them is *how to build* against *what is built*: guardrails, stack, layout, conventions
and setup stay there, behaviour lives here. Its "Where to read" table has a grep anchor for every
section below.

**Which file wins.** For behaviour, this one — `CLAUDE.md` is corrected if it contradicts it. For
practice (guardrails, conventions, how to work), `CLAUDE.md`. **A step's own PRD outranks both**,
exactly as `CLAUDE.md`'s "What to build next" says: a PRD describes work not yet landed, so where a
PRD and this file disagree the PRD is the newer statement and this file is corrected when the step
lands.

**The rule that came with the split, and the reason for it.** A new decision **replaces** the old
wording outright. How a rule came to be belongs in the commit that changed it, never as a second
paragraph kept beside it — that accretion is what took `CLAUDE.md` to 65KB, and it is the one habit
this file is not allowed to repeat.

**The guardrails are not here.** The five non-negotiable MAL-compliance rules stay in `CLAUDE.md`
deliberately, because they bind every session whether or not it reads this file. Several specs below
reference them by number; none of them restates one.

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
(`drop_reason` and a coarse drop point — four buckets, `none | early | half | most`,
`src/domain/tasteProfile.ts`'s `DropPointBucket`) — and comparing it against the live library is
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

**`api_cache`** — the MAL response cache (`CLAUDE.md` guardrail #3), **shared across every account** (not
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
- **Password reset (email/password accounts only, plan 21 — its PRD was deleted 2026-11-23, both gate lines having cleared; the design resolves with `git show 2bcecd9:prd/11-forgot-password.md`):** "Forgot your password?" on `app/onboarding/account.tsx` calls `accountRepository.ts`'s `requestPasswordReset`, which hands Supabase a `redirectTo` of `<origin>/reset-password` (`src/domain/appUrl.ts`'s `buildResetUrl`, over `src/repositories/siteOrigin.ts`) — **one web target on every platform**, not a native/web split like the MAL OAuth bullet below, so a phone's link opens in the device browser and the user returns to the app to log in with the new password. The emailed link lands on `app/reset-password.tsx` (outside `(tabs)/`, so the Library's login gate can't bounce someone arriving with no session), which reads the tokens out of the URL **fragment** by hand (`src/domain/recoveryLink.ts`): supabase-js runs the implicit flow and this app sets `detectSessionInUrl: false`, so nothing consumes that fragment otherwise and `useLocalSearchParams` — query string only — cannot see it. **A successful change signs out**, so a link in an email is never itself a way into the Library. **The app never reveals whether an address has an account**: one neutral sentence (`RESET_REQUESTED_MESSAGE`) whatever the server did, and the "those accounts have no password" hint for MAL-only sign-ins is rendered unconditionally rather than when the typed address matches something. Nothing new is stored — no reset tokens, no counters, no table, no Edge Function; Supabase Auth owns the whole mechanism. The one thing it needs from outside the repo is the dashboard's Redirect URLs list — see `CLAUDE.md`'s Setup/secrets.
- **The MAL OAuth mechanics themselves** (every variant shares this): Authorize at `https://myanimelist.net/v1/oauth2/authorize` with `response_type=code`, `client_id`, `code_challenge`, `code_challenge_method=plain`, `state`, `redirect_uri` — the redirect URI is always the `mal-oauth-callback` Edge Function's own URL, **not** a client scheme/URL directly, for every platform (this is what lets web work with no custom URL scheme). MAL redirects there; the function exchanges the code (`https://myanimelist.net/v1/oauth2/token`), stores the token pair in Postgres (`mal_accounts`, RLS deny-all + column-restricted, see `CLAUDE.md` guardrail #2), then finishes differently per platform: **native** redirects the device to `animetracker://auth` (`?linked=1` or `?handoff=<code>`, caught by `app/auth.tsx`'s Linking listener); **web** 302-redirects the popup to this app's own `/oauth-complete` route (`app/oauth-complete.tsx`, built from a `SITE_URL` Edge Function secret — see `CLAUDE.md`'s Setup/secrets), which `postMessage`s the same payload to `window.opener` and closes itself (caught by `malLinkRepository.web.ts`'s listener), falling back to a same-tab redirect to `/onboarding/account` if the popup has no opener. **Not** inline HTML returned directly from `mal-oauth-callback` itself — that was the original design, but Supabase's Edge Function gateway silently downgrades the `Content-Type` of any HTML-ish function response to `text/plain` and injects a `sandbox` Content-Security-Policy (verified via a raw request against the deployed function; a JSON response from another function passes through untouched), so a `<script>` served from `*.supabase.co` can never execute — redirecting to a page on our own origin instead is the fix, mirroring how the mobile variant already redirects to a URL it owns rather than trying to execute anything on Supabase's domain. Either way, a `handoff` code is traded for a real Supabase session by `mal-session-exchange` — MAL tokens never travel through the redirect itself, only an opaque one-time code.
- **MAL PKCE quirk:** MAL supports only the **`plain`** method — `code_challenge` must **equal** `code_verifier` (43–128 chars). Do not SHA256 it. (`supabase/functions/_shared/pkce.ts`, which is now the only copy — it began as a Deno port of a client-side `src/domain/pkce.ts`, stranded by this same Phase 8 move and deleted 2026-10-23.)
- Access token lasts ~31 days; refresh token longer. **Every MAL-proxying Edge Function calls `getValidMalAccessToken(userId)`** (`supabase/functions/_shared/malAuth.ts`), which runs the `mal_refresh_token_if_needed` Postgres function — refreshes when within 5 minutes of expiry, inside a `SELECT ... FOR UPDATE` transaction that also makes the MAL HTTP call (via the `http` extension), so the row lock genuinely spans the network round trip. This is what lets exactly one place in the whole system ever hold/rotate a given user's MAL refresh token, coordinating a phone and a browser tab refreshing at the same moment. A refresh MAL rejects with 400/401 deletes the `mal_accounts` row (the link is genuinely dead, user must re-link); a 5xx or network error deliberately does not.

### 2. Initial import (onboarding)
- All server-side now, in one call to the **`mal-import`** Edge Function: `GET /users/@me/animelist?fields=list_status,num_episodes,media_type&limit=1000` (paginated via `paging.next`), then the related-anime detail-closure expansion (concurrent, best-effort, same shape the old client-side `mapWithConcurrency` loop had) — returns raw list entries + a detail-by-id map for the client.
- The client (`src/repositories/ImportRepository.ts`) runs `groupIntoSeries` and the DTO→`ReconcileSeries` mapping locally, same as always — that's real domain logic and deliberately was **not** duplicated into the Edge Function (see `CLAUDE.md`'s Conventions).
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
- **Only `media_type` of `tv` and `movie` is grouped, and that is an allowlist of two rather than a list of exclusions** — `GROUPABLE_MEDIA_TYPES` (`src/domain/seriesGrouping.ts`), with the two values also read *individually* inside `groupIntoSeries` (`tv` seeds the season chain, `movie` attaches to it). **So the dropped set is everything else**: the other five values MAL's reference documents — `ova`, `ona`, `special`, `music` and `unknown` — plus any value MAL adds later, plus an absent or empty one. The seven documented values are a prose bullet list on a plain `string` property and **not** an `enum` (the document uses `enum` exactly once, for `AnimeSeason.season`), and MAL's versioning policy does not class adding a value to a value set as a breaking change — `docs/research/mal-api-v2-fields.md` finding 7, cited rather than re-fetched. The set therefore grows without notice, which is why `isGroupableMediaType` fails **toward** rejection; `unknown` is MAL withholding the answer and is dropped on that basis, not by oversight.
- **What dropping costs, and it is not what this note used to claim.** The one-time import runs the user's whole MAL list through `groupIntoSeries`, so a dropped list entry becomes no series — part of the user's own list omitted. It is **named** rather than silent on both import paths (`src/domain/untrackedListEntries.ts` + `src/components/UntrackedListNotice.tsx`), split by reason: `NOT_TRACKABLE_TYPE`, permanent, and `NO_DETAILS`, transient. Discover names its own cause the same way (`src/domain/discoverEmptyCause.ts`'s `NONE_GROUPABLE`). **In Recommendations it costs no visible row at all**: `MAX_RECOMMENDATIONS` is applied to the *grouped* rows and `diversifyRanked` drops nothing, so a dropped candidate displaces nothing a user can see. The real loss there is a **candidate-pool slot**, spent by `selectCandidatePool` before any media type is known (the MAL tally's edge nodes carry none), and that loss is **accepted with no probe** — `prd/20-the-types-nobody-groups.md` q6.
- **The decision: report first, and no third `EntryKind`.** `EntryKind` stays a union of two, and the two are **roles rather than formats** — chain-forming (`tv`) and attaching (`movie`) — so if the reported count ever earns it, `ona` maps to the chain-forming half and `ova`/`special` to the attaching one, through grouping's one seam, with no migration and no new vocabulary, at the price of an OVA reading "Movie 2". A third kind is **declined**: it would make `GLOSSARY.md`'s *Half* headword ("one of the **two** independent backlogs") false, take `WATCHED_PARTIAL`'s four numbers to six across nine files, and need an append-only widening of `series_entries`' `kind` check constraint that cannot be read back from this machine. Every site that reads `EntryKind` is exhaustive regardless (`entryHalf`, `src/domain/types.ts`), so adding a value is a `tsc` error rather than a series reading "Watched" with an unticked "Season 3" in it.

### 4. Discover / add (manual)
- **Layout (AniList-inspired, replaces the original tab-based design):** one scrollable Discover screen made of sectioned poster-grid rows, not a `TabRow`. Each section is its own MAL call:
  - **Popular This Season** / **Upcoming Next Season** — `GET /anime/season/{year}/{season}` (current season, then next season).
  - **All Time Popular** — `GET /anime/ranking?ranking_type=all` (bypopularity/favorite variants optional additional sections).
  - Each section header has a **"View All"** link that pushes into a dedicated full-grid screen for just that category, paginated via `usePaginatedDiscover` (MAL `offset`, pages accumulate and are deduped by `rootMalId` — grouping can produce the same series from two different pages).
  - **Preview rows fetch only what they show.** The list endpoints return 25, the home screen renders ~10, and every result costs its own `/anime/{id}` call — so rows pass a `nodeLimit` that trims *before* the detail phase. Without it, opening Discover spent ~75 per-anime requests to display ~30 tiles, against `CLAUDE.md` guardrail #3.
  - Poster tiles are cover art + title only (no score badge — AniList's own homepage grid doesn't show one either, just the detail page).
- **Search** is a separate full-screen mode (not a tab) — a persistent search bar that takes over the screen when focused: `GET /anime?q={query}&fields=media_type,genres,main_picture,num_episodes,start_season`.
- **Filter out anything already in the local list** (surface only not-yet-tracked / unwatched), in every section and in search results. Each result has an **Add** button that creates the series/entries locally and sets a status.
- **The value space these three calls may send is enforced server-side, in `supabase/functions/_shared/discoverRequest.ts`**, before any MAL call is made: `year` a four-digit integer, `season` one of the four season literals, `ranking_type` the one value the app sends (`all`), `offset` an integer 0–9,999,999, `q` a string that is non-empty after trimming and at most 200 characters — and anything else a 400, with the request refused rather than repaired. It refuses by **what the value is**, never by inspecting the string, because the season path is interpolated and `new URL()` normalises `%2e%2e` as readily as `..`. **Each of the four components that also form an `api_cache` browse key is no looser here than `api_cache_key_shape`'s own regex** (`20261023000000_api_cache_browse_key_shape.sql`), so the function can no longer accept a value the database would refuse — whichever of the two is changed first, the other is the thing that must move with it.

### 5. Edit status
- A Postgres write via `AnimeRepository.ts` (optimistic — the UI updates immediately, then rolls back if the write fails). Tapping the status never itself talks to MAL — see §8 for the separate, explicit action that does.
- Tapping the status on the Series Detail screen opens the editor (`setSeriesManualStatus`). It offers the four deliberate statuses **plus `NONE` ("Auto — from watched seasons")** — without `NONE` there'd be no way back from a manual override to derived Watched / Watched X/Y, making any manual pick a one-way door. The Add dialogs deliberately omit `NONE`.
- This is the only way to reach `WATCHED_FORGOT`, which has no MAL equivalent (and §8 never pushes it — see below).

### 6. Monthly sync (server-side)
- **Fully server-side.** `supabase/functions/mal-monthly-sync` is scheduled via `pg_cron`/`pg_net` (`supabase/migrations/20260808000000_monthly_sync_cron.sql`, `0 6 1 * *` — 1st of the month) and does the entire walk itself: for every linked account (`mal_accounts`), for every one of that account's series with `manual_status = 'NONE'` (the SQL-level equivalent of "derived Watched / Watched X/Y" — manual statuses are excluded by definition), it re-fetches `related_anime` on `rootMalId` directly (no client `mal-anime-detail` round trip), walks new sequel edges with a cycle guard, inserts any new `TV_SEASON` `series_entries` rows straight into Postgres, and flips `new_season_available`/`new_season_aired_at` on the parent `series` row. Nothing touches the device directly — a synced account picks up the result through the normal Realtime path (`src/repositories/realtime.ts`), same as any other remote change.
- **A sweep is isolated and time-boxed, so a partial result is a normal outcome rather than an error.** One series' failed write costs that series — it is counted as "not fully checked" with class `transient` and the walk goes on; one account's failure costs that account — the remaining accounts are still swept, the counts already accumulated survive it, and a fourth integer, `accountsFailed`, carries how many were lost. (That account-level isolation is the *scheduled* run's: on the button path there is one account and a throw is still a 500, because that caller has a screen to show an error on.) Both callers also run against an **absolute per-run deadline of 120 s** (`BUTTON_BUDGET_MS` / `CRON_BUDGET_MS`): the cron hands the same single deadline to every account rather than giving each a fresh budget, so a spent budget stops the sweep at the next series or account boundary. It is checked between series and never mid-request, so the worst overshoot past it is one in-flight MAL call. **Both numbers are chosen here, not derived from the platform** — the vendor's own wall-clock figures contradict each other, the free-plan ceiling is 150 s, and 120 is what leaves room under it; the two constants stay separate so a paid plan can raise the cron's alone.
- **What a run leaves in the logs, and what it may not.** A scheduled run writes one summary line per run plus one line per failure, naming the `series_id` or `mal_id`, an HTTP status or error code, and the account's **ordinal position** in the sweep — never a `user_id`, per `CLAUDE.md`'s no-PII-in-logs rule. That ordinal is the reason the account read is `.order('user_id')`: without an order, "account 7 of 12" names nothing stable.
- **Dual-mode auth**, since the same function serves two very different callers: the cron job (no user session — a Postgres-side scheduled HTTP call) authenticates via a custom `x-cron-secret` header checked against the `CRON_SECRET` Edge Function secret; a normal signed-in call (the client's "Check for new seasons" button) falls through to the usual per-user JWT path (`getRequestUserId`). Gateway-level `verify_jwt` stays `true` — the cron caller still sends the anon key as its bearer, same as any client.
- **Narrow, deliberate exception to "Edge Functions are MAL proxies, never a second home for domain logic"**: a scheduled cron run has no client to hand raw DTOs off to, so `mal-monthly-sync` carries small Deno ports of `displayTitle`, `mapAiringStatus`, and `seasonStartEpochMillis` — the same category of exception `mal-import`'s related-anime closure expansion already established, and called out in the function's own header comment.
- **Client-side, this is just a thin "Check for new seasons" button**: `src/repositories/SyncRepository.ts`'s `runMonthlySync()` checks `isMalLinked()`, calls `callMalMonthlySync()` (→ `mal-monthly-sync`, authenticated per-user mode), and invalidates the library query if it reports new seasons found — so the button's own result and the visibly-updated Library list land together rather than the list lagging a beat behind Realtime. **The button also says what the sweep could *not* do, rather than reporting a failed MyAnimeList read as "No new seasons found"**: the function returns three deliberately non-disjoint counts (series with new seasons, series it never got to ask about, series whose sequel chain was truncated mid-walk — one series can be in two of them), the failure classes it saw (`rate-limited` → `not-accepting` → `transient`, highest present wins) and whether the sweep ended early (a 429 from MAL, or the spent budget above), and `src/domain/syncResult.ts` turns those into the one sentence the Snackbar shows — naming what happened and whether retrying is worth it, and **not saying "No new seasons found" at all** on a run that failed. **A run that stopped early with nothing broken gets its own sentence** — `The check stopped early.`, plus `N series have new seasons.` if it found any, plus `Try again later.` — because a spent budget is neither a failure nor a clean finish; `No new seasons found` is not said there either, since the sweep never looked at the rest of the library. **`accountsFailed` reaches this function and is deliberately never said aloud**: the button sweeps one account, so the count is only ever 0 or 1 and a sentence about accounts would tell its caller about a concept their screen has no notion of. A *scheduled* run has no channel for any of this (`pg_net` drops the response and nobody reads it), so its only trace is the log lines above.
- **This is the only server-authored library write in the app, and it is the only one that passes an owner id by hand.** Every other writer of `series`/`series_entries` runs under RLS with `auth.uid()` in scope; this one has no session to inherit from, so `syncOneSeries` takes the `userId` its caller already holds and names it in the row literal. Enforced in the database since `20261124000000_series_entries_owner_fk.sql`: a composite foreign key `(series_id, user_id) → series(id, user_id)` makes an entry whose owner differs from its series' owner impossible. **What that buys is closing the asymmetry between the two readers** — the app reads both tables `.eq('user_id', …)`, while the public share page reads entries through a PostgREST embed that resolves on `series_id` and never consults the entry's owner — so the share page can no longer be made to show an entry its own owner cannot see. **Neither read changes.**
- Show the new-season list in-app; the flip from Watched → Watched X/Y is the same mechanism as the alert.

### 7. Recommendations
- **MAL-based:** aggregate `GET /anime/{id}?fields=recommendations` across all **non-dropped watched** series. Weight each candidate by MAL's own `num_recommendations` (log-scaled, so one blockbuster can't dominate) — not just a count of appearances. Series marked **`liked`** count for extra weight.
- **Genre-based:** build a genre-affinity profile from watched series; score candidates by genre overlap. **Each watched series votes on two inputs: whether it is `liked`, and how much of it the user has marked watched** — a series weighs `(liked ? 3 : 1) + 1 ×` (its entries marked `WATCHED`, over all its entries), so a show finished over six seasons counts as two plain votes where an import sitting at 0/5 counts as one, and a liked one counts as three whatever its progress. Strictly `WATCHED`, so a series the user marked entirely `WONT_WATCH` takes no depth at all. Two corrections matter: divide each genre's weight by how many series carry it (otherwise the profile just measures "is this mainstream" — nearly everything is Action/Comedy), and **average** a candidate's genre scores rather than summing (otherwise more tags = higher score regardless of fit).
- **Normalize both halves to 0..1 before combining** (currently 0.6 MAL / 0.4 genre). Raw genre affinity runs orders of magnitude larger than a MAL tally, so adding them unnormalized makes ranking effectively genre-only.
- Combine, dedupe, and **exclude** anything already in the list or related to dropped shows. The exclusion must run **again after grouping**, not only on the raw candidate ids — grouping expands each candidate out to its whole sequel/prequel chain, so a recommendation for season 3 becomes the entire series, whose season 1 the user may already have.
- **Layout:** two lists behind a `SegmentedButtons` toggle, never one blended feed —
  - **"Catch up"** — what to watch **next** on each series that's Watched / Watched X/Y: at most two rows per series, its earliest `UNWATCHED` season and its earliest `UNWATCHED` movie. Purely local, no API calls. "Finish what you started." *Earliest*, not newest — with seasons 1–3 watched the useful answer is season 4, not the season 6 you can't start. Movies collapse the same way because film series are often ordered too. Listing every outstanding entry instead let one half-finished show fill the screen and turned the list into a second copy of the library. Entries marked `WONT_WATCH` never appear — that mark exists precisely to stop something nagging.
  - **"For you"** — the MAL + genre ranking above, always shown as whole **series / standalone movies**, never individual seasons. "Try something new."

  They're split rather than stacked because with a large library the catch-up list runs long enough to bury the recommendations below it.
- **Each tab is itself split into two sections**, same reasoning one level down: Catch up into **Seasons / Movies**, For you into **Series / Movies**. A long list of one kind otherwise buries a couple of the other at the bottom where they're never seen. Empty sections render no header at all. Movies were originally excluded from Catch up entirely, which made an unwatched film invisible twice over — absent from the list, and (before the dual count above) unable to move the series' status either.
- Both lists are **cards with cover art, title and genres** (not the narrow Discover poster tiles — genres don't fit in a 110px column), and both are filterable by a **genre chip row** built from the genres actually present in the current list.

### 8. Push to MyAnimeList (opt-in, explicit — the one write path in the app)
- Confirmed against the [MAL API License & Developer Agreement](https://myanimelist.net/static/apiagreement.html): no fee, no read/write distinction in the license, OAuth + Client ID already satisfy its requirements. **Re-confirmed 2026-11-08 against the full agreement** (`docs/research/mal-api-agreement.md`) — there is no clause conditioning writes and none limiting them beyond the authenticated user's own list, which is all this does. The clause worth naming is **§3(a)(xii)**, which bars "delet[ing], translat[ing], edit[ing], modify[ing] or otherwise alter[ing] in any way any MyAnimeList Content … without the Company's express written authorization": a push modifies the user's own list status, and what puts it inside the clause is that §3(a) opens "Except as expressly authorized under this Agreement" and `PUT /anime/{anime_id}/my_list_status` is a documented endpoint of the very API being licensed. **That is the reading this push rests on; it is narrow, and widening the write path re-opens it.** This is the sole exception to "never write back to MAL" — everywhere else in the app, MAL is read-only and Postgres is the source of truth (see `CLAUDE.md`'s "What this is").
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
- **Unlisted, not secret:** `public/robots.txt` disallows `/s/`, and the route sets a `noindex` meta. Attribution and the app's own name are on the page (`CLAUDE.md` guardrail #4, §3(a)(xi)/(xiii)).
- Compliance was read off the agreement rather than recalled — §3(a)(ii) restricts the *API*, not MyAnimeList Content; §2(b) anticipates public pages; §4(f) is about people, which is why no address, MAL username, MAL user id or account id goes near it. The full reading is in the commits that built it (plan 4, 2026-10-15/16); its PRD was deleted when the last step cleared. **All three held when the whole agreement was read end to end on 2026-11-08** (`docs/research/mal-api-agreement.md`), which added three clauses that bear on this page and were not part of the original reading: **§3(c)**'s duty to keep MAL Content confidential and secure — satisfied here only because what the page shows is anime information plus statuses derived in our own code, with no MAL identity and no API-obtained user content on it, so **this is the clause that a future "show who shared it" feature would run into**; **§3(a)(xii)**'s bar on altering MAL Content, which is why the page displays titles as MAL gives them; and **§2(b)**, which grants MAL a licence "to access, index, and cache by any means" — so the `/s/` `robots.txt` disallow and `noindex` are not a breach (the licence is permissive, not an obligation on us) but they do frustrate a right we granted, which is worth knowing before anyone defends those tags on compliance grounds.
