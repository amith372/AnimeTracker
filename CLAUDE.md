# CLAUDE.md — AnimeTracker

Standing project guide for Claude Code. Read this before writing code each session.

## What this is

A **personal, non-commercial** app for tracking anime watch progress, built with React Native/Expo (Android, iOS, and web) and a Supabase (Postgres) backend. It reads data from the **MyAnimeList (MAL) official API v2**. Supabase Postgres is always the source of truth for what the app displays and derives — every screen reads/writes it directly, with no local database and no offline support (a direct-Postgres cutover, 2026-08-12 — see "Build phases" Phase 9+/12 for why). MAL never writes to this data. The one exception is an explicit, user-triggered **push** (`SPECS.md` §8) that copies Plan to watch / Watched / Currently watching statuses onto the signed-in user's own MAL list; MAL is otherwise read-only, and everything else in the app (grouping, status derivation, recommendations) reads from Postgres, never from a round-trip to MAL.

**It was first built as a native Kotlin/Jetpack Compose Android app** and rewritten in React Native so the person building it can read and explain the code themselves — which is where `## Conventions`' comment-every-non-trivial-function rule comes from, and why it is not allowed to lapse. The spec did not change in the rewrite; only the stack did. The fuller account is in `docs/history/claude-md-archive.md`. Every non-trivial function should have a short comment explaining what it does and why — that convention exists specifically to support that goal, so keep following it.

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
- **`N` in `prd/N` is the FILE's number, not the plan's** (plan 96, measured 2026-12-26). Three
  sequences run here — the **round** that produced a PRD, the **file** it was written to, and the
  **plan** it specifies — and no two agree before `prd/80`, where the file and plan numbers converged.
  **29 of the 56 PRD files on disk have a number that names a real but DIFFERENT plan**: `prd/47` is
  plan 61 while `# Plan 47` is `prd/33`'s plan, and `prd/61` is plan 75 while `# Plan 61` is
  `prd/47`'s — the two mis-resolve into each other, with a real title, date and state at the
  destination and **no error state anywhere**. **So map a PRD to its plan by its TITLE against
  `build_plan.md`'s `# Plan N —` headings**, never by its number, and never by a regex over the PRD's
  own head, which reads `prd/86` as *"Plan 76"*. **Arm 4 of `__tests__/specsPointers.test.ts` cannot
  catch this** — it asks whether a citation *resolves*, and a number that reaches the wrong plan
  resolves. ⚠️ **A session that reads only the recent PRDs learns the wrong rule**, every one of those
  being aligned, and a sweep that assumes the number is the plan returns a plausible wrong list: that
  is how this was found, and the round's own pitch for it was false in the same direction.
- **A `prd/N` citation whose file is gone resolves TWO ways, and the comment usually carries it
  (plan 90, measured 2026-12-19).** **Deletions before 2026-11-27 were pointed at the citation
  site** — `git show <sha>:prd/N-name.md` written beside the number — which is how **every such
  citation in this tree reads but one**, most of them within 12 lines of the number they resolve.
  (It was 49 of 50 when measured on 2026-12-19; plan 90 step 2 points the fiftieth, so **the figure
  to state is "all but the ones a step still owes", not a count that its own plan moves**.)
  **Deletions from 2026-11-27 on resolve through `build_plan.md`'s "Deleted PRDs, and where to read
  them"**, a citation key of the same pointers, so a deletion costs one row there instead of an edit
  to every comment that names it. **This line is the only thing that makes either reachable**, and a
  rule naming only the key would describe the minority of the tree. **18 PRDs have been deleted, two
  are cited nowhere, so 16 need a route.**
  **Never renumber a citation by substitution**: doing that across the tree is what broke thirteen
  pointers on 2026-11-25, and the number is a stable reference. **Adding a pointer beside a number is
  the repair, not the hazard** (plan 90 q5 (a)) — the two are opposite edits and only the first is
  banned. A citation is otherwise only wrong if the *fact* it names changed, which is a different
  repair again. **And a pointer is verified by CONTENT, never by regenerating it from `git log`** —
  five of this repo's nine name a commit that is not the parent of the deletion and are correct
  anyway, so an audit that recomputes them would "fix" five working pointers.
- **A check whose subject is a document is not written** (decided 2026-11-27 — see
  `build_plan.md`'s Standing lessons for the measurement behind it). Checks are things to do with
  the app. Where a documentation fact is worth holding, a test holds it; where no test can, the
  fact is written once and not re-verified.
- **Any feature or setup change these two don't already describe starts with a PRD**, signed off
  before code: problem, success criteria, scope in *and explicitly out*, constraints, edge cases,
  open questions, plus a step-by-step implementation plan. A fix, or a step the plan already names,
  needs no PRD.
- **`CHECKS.md` (repo root) is the user-facing form of the outstanding checks and the single
  authority for their state**, and is how a session hands one over. Told "continue the checks" — or
  told "continue" when `build_plan.md` has no buildable step — read it, give the user the **first
  unticked check** in plain language, one at a time, and stop. **When they report a pass, tick it
  there and nowhere else — a pass is recorded once.** `build_plan.md` stays the authority for what a
  check *is* and which plan owes it, and notes a pass as prose in that plan's own heading, which is
  not a second record and so has no state to disagree about. It only reaches a session because this
  line exists — the same reason `docs/agents/` and `docs/research/` each need theirs.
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

1. **Never commit the MAL Client ID.** It is a Supabase Edge Function secret (`MAL_CLIENT_ID`) — the client bundle never holds it and no `EXPO_PUBLIC_` var carries it. Never hardcode it in source, never print it in logs, never put it in the repo.
2. **Tokens are secret and encrypted.** MAL access/refresh tokens live server-side only, in Postgres' `mal_accounts` table. **What keeps them there is a column-level `GRANT`, not RLS** — `20260807000002_mal_accounts.sql`:21-49 is the ground truth. Four mechanisms, each named by what it prevents:
   - **`grant select (user_id, mal_user_id, created_at)` (:36) is what withholds the tokens** — three of six columns, so `select access_token from mal_accounts` is a permission error even for the owner's own row. **Never issue a table-level `grant select on public.mal_accounts`:** table and column privileges **union**, with no precedence in either direction, so that one statement hands both token columns to every signed-in user (`docs/research/postgres-table-vs-column-grants.md` finding 1). It is the *plausible* wrong edit — this repo issues exactly that pattern on `series` three times after adding a column — and it fails silently: no test red, nothing logged, no symptom.
   - **There IS a row policy, and it governs rows only.** `mal_accounts_owner_select` (:26) stops an owner reading anybody else's row; **RLS restricts rows, never columns**, so it is not what hides a token. Client roles have no insert/update/delete policy *and* no such grant, so writes are shut both ways.
   - **`mal_link_status`'s `security_invoker = true` (:44-45)** is why that view cannot leak the columns it leaves out: it enforces the *querying* role's grants rather than the view owner's.
   - **A `revoke` is a trap, not the remedy.** `revoke all on public.mal_accounts` revokes the column grants with it (same research file, finding 2), which would stop `mal_link_status` returning anything for anyone — so **a later migration that revokes here must re-issue the column grant in the same migration.**

   **`__tests__/clientGrants.test.ts` holds the mechanical half** — every client-role grant on this table must carry a column list, and that list must be a subset of the three columns above. **It reads the migrations, not the deployed database**; the live grants need the SQL editor, where `has_column_privilege('authenticated','public.mal_accounts','access_token','SELECT')` returning false is the pass.

   Three consequences. A **new column** here is unreadable by `authenticated` until a grant names it, so the fail-safe direction is the good one. A **guest** has no row for the policy to return — guardrail #6's "zero exposure". And the tokens are reachable by **`service_role` alone**, the Edge Functions' credential (`20260807000003_service_role_grants.sql`:7). **There is no `security definer` back door:** `mal_refresh_token_if_needed` reads and rotates the tokens but is security *invoker*, protected by `revoke execute … from public, anon, authenticated` with `execute` to `service_role` alone. Never store the user's MAL password (OAuth means we never see it). Supabase's own session tokens — a materially lower-value secret, short-lived and rotating — live in `AsyncStorage` on-device (`src/account/supabaseClient.ts`).
   **§4(f) does not reach a MAL refresh token** nor this app's own email/password accounts; **guardrail #6 does reach the tokens**, which is the fact that governs. Reading: `docs/research/mal-api-agreement.md`, `docs/history/claude-md-archive.md`.
3. **API only — never scrape.** All MAL *data* comes through `https://api.myanimelist.net/v2`. **Never fetch or parse `myanimelist.net` HTML pages for data** — no titles, art, scores, genres or list contents, ever, and nothing parsed from that host reaches Postgres, a screen, a cache or a user. **Which half of this is mandated, and which is ours** — the agreement has no numeric rate limit and no caching requirement anywhere in it. **Mandated:** the scraping bar itself (§4(i), which also forecloses asking for an exception), and §6's duty not to "place any unreasonable burden on our servers", which carries no number. **Self-imposed, as how we discharge §6:** always use the `fields` query param, cache results (`src/repositories/apiCache.ts`) on a 30-day TTL, keep the monthly sync cadence, and never hammer endpoints in tight loops. Treat the second list as binding regardless — it is the whole of our answer to an obligation with no threshold in it — but do not cite the agreement for a number it does not contain.
   **The one carve-out is MAL's own text *about* the API** — the [License & Developer Agreement](https://myanimelist.net/static/apiagreement.html) and the developer reference. Those are read, by a person or by the `research` skill, to learn what we are *allowed* to do; they are cited into `docs/research/` (see "Vendor facts") and **never parsed into the app**. Reading the terms is how this guardrail gets enforced, so it cannot be what the guardrail forbids. The distinction is data vs. terms, not fetching vs. not fetching.
4. **Attribute, don't imitate.** Show a small "Data from MyAnimeList" line in-app. Do not use MAL's logo, name, or branding as the app's identity, and don't make the UI look like the official MAL app. **No clause requires the attribution, and none mandates its wording** — §3(a)(xiii) is a *restriction* on Company Marks that carves attribution out as the one permitted use. So the line stays by our choice and the wording is ours. **Do not adopt MAL's own example phrasing, "authorized by MyAnimeList"**: §17 bars use implying "an inaccurate sense of endorsement", which that phrase claims. The *imitation* half is squarely mandated — §3(a)(ix), §3(a)(xi), §17.
5. **Fail gracefully.** The API is unsupported and can change or be revoked at any time. Handle errors, empty responses, and expired tokens without crashing; surface a retry.
6. **§3(c) — MAL user data is not supposed to be on our server, and some of it is. This is a named, accepted risk, not a settled question.** The clause bars maintaining, storing or processing MAL Content "that consists of personal information of MyAnimeList users or content generated by such users" on "the server-side of Your Applications", while expressly permitting **client-side** storage. **We read it as reaching our own signed-in user's own data** — the broad reading, decided 2026-11-08. The narrow reading (a security clause aimed at warehousing *other people's* data) was available and was **not** taken.
   **So do not reason as though this clause were disposed of.** Three things are in scope: the **MAL identity fields** (in `mal_accounts`, and **nothing in `auth.users.user_metadata` any more** — both `mal_username` and `mal_user_id` are written as `null` on every sign-in or link, which is what cleared the accounts that held them with no migration; **`mal_accounts.mal_user_id`'s `unique` constraint is what makes sign-in idempotent**, so the table column stays and is load-bearing), the **MAL tokens**, and **the one-time import seed** — the statuses `mal-import` derives from `list_status.status`. Out of scope and not worth re-litigating: `api_cache` and every anime column (anime information is not personal information of a MAL user), and **every mark made in this app afterwards** — a `watch_state`, a `manual_status`, a `drop_reason`, an arc tick — which is content generated here, not obtained through the API. A guest account has **zero** exposure, having never linked MAL. **No episode-level progress is stored anywhere**, and none should start being.
   **None of that is a defence that the clause does not apply** — it applies, and conflating the two is the specific error this entry exists to prevent. The response is **disclosure under §4(b)**, not an argument: `prd/15-server-side-storage.md` holds the inventory, the four options and why reverting to client-side storage was rejected. **Adding a new category of MAL-obtained user data to Postgres is a decision that goes back to the user**, not a judgment call for a session.

**Also:** the app stays strictly non-commercial. No ads, fees, subscriptions, or donations. **That is this project's choice, and it is stricter than the licence** — do not cite the agreement for the whole of it. §1(i) defines a Non-Commercial Application as one "not for profit, revenue generating or otherwise commercial in nature" and **expressly permits** applications "accepting donations **without any quotas**", adding that such an app "may include some pay per click or pay per view advertising" if non-disruptive and lawful. So **donations and modest ads would not by themselves reclassify the app**; ads additionally trigger §4(b) **notice**, not permission. What requires MAL's written authorization is earning fees through a *Commercial* Application (§3(a)(xiv)). **Keep the strict stance — the point is to stay far from the line, not to sit on it — but state it as ours.**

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

## The four documents this file points at

**`CLAUDE.md` holds rules and conventions. Four other documents hold what it used to.** None of
them loads on its own, so this table is the only thing that makes them reachable:

| If you need | Read |
|---|---|
| **Where a file goes, or what already exists** — the `app/`, `src/`, `__tests__/`, `supabase/` map | `docs/layout.md` |
| **An env var, a secret, a redirect URL, a deploy** — including the strings the Supabase dashboard must contain, and Groq's ZDR requirement | `docs/setup.md` ⚠️ read before touching any of them |
| **What the app *is*** — the data model, status derivation, the nine feature specs | `SPECS.md`, via the table below |
| **A settled vendor fact** — what the MAL agreement or a vendor's docs actually say | `docs/research/`, via "Vendor facts" |
| **Why a rule here reads the way it does** — the completed build phases, superseded wording | `docs/history/claude-md-archive.md` |
| **Whether a UI finding was already declined** — the critique scope decision, and the five prior critiques | `.impeccable/critique/`, `ignore.md` first ⚠️ read before reporting a UI defect |

**`.impeccable/critique/ignore.md` is an adjudication store, and the row above is the only thing
that makes it reachable.** It is a directory, so the count above is unchanged — and the heading's
*"four documents"* over a five-row table was raised and **withdrawn** for that same reason, so do
not re-report it. The file's own first line says it *"is the only prior-run input a critique
reads"*: it is wired into `$impeccable critique` and nothing else opens it, so every OTHER
reviewer re-raises what it declined. **Measured 2026-12-28, which is what this row rests on**
— unlike `DESIGN.md`'s missing row, where the need is still a hypothesis (`build_plan.md`'s own
candidate says so): a six-lens UI review re-raised as *critical* nearly every item `ignore.md`
priced and declined on 2026-10-14 — the missing anchors, the absent focus ring, `CoverImage`'s
missing `alt`, the sub-AA contrast — and they reached the user as defects before the file was
found. **The same hazard has a second store**: this repo also records *"measured, not a defect"*
as a TEST, so `__tests__/touchTargets.test.ts` and `themeContrast.test.ts` hold decisions and not
only invariants. The same review reported Paper's `IconButton` as under the 48dp floor by
measuring its painted 40×40 box, which is the error `touchTargets.test.ts`:362 was written to
stop — the target is 50 by `hitSlop`. **So grep `__tests__/` for an adjudication, and read
`ignore.md`, before promoting any contrast, touch-target or ARIA finding.**

**Four rules about this split.** A fact belongs in exactly one of these files, and a new decision
**replaces** the old wording outright rather than being kept beside it — that accretion is what took
this file to 65KB once already. **A figure about one of these files' own size is written only with
the date it was measured** (plan 91): nothing in this repo can check one — a pointer is checked by
resolving it and a count of code by counting the code, but a file's own size only by someone who
thinks to run `git cat-file -s`, and nobody does. The date is what tells the next reader it may have
moved. **A ratio of a past edit needs none**, describing an event rather than a state. And
**a document here describes the REPO, never the deployed project** (plan 99 q1 (a), 2026-12-27): a
schema or behaviour claim in `SPECS.md`, `GLOSSARY.md`, `DESIGN.md` or `docs/layout.md` is a claim
about the tree, and a claim about what is *deployed* — which migrations are applied, which functions
are live — belongs in `CHECKS.md`, carrying the date it was read. **`GLOSSARY.md`'s *Drop
reasons* entry is what forced this**: it said the dropped `series.drop_reason` column *"still exists
unwritten"*, which was **true of production and false of the repo** — so until this rule existed
neither reading was wrong. **That clause is deleted** (plan 99 step 2); the entry's *Avoid* guidance
stays. **The
deploy order the rule implies lives in `docs/setup.md`** — which is also **the file a session is most
likely to skip and most likely to need**: guardrail #1 stays here precisely because it must bind a
session that never opens it.

---

## Where to read — the product spec is in `SPECS.md`

**The data model, the status-derivation table and all nine feature specs moved to `SPECS.md`**
(plan 2, 2026-11-08) — almost exactly half the file as it then stood, and **53KB of *what the app
is* as of 2026-12-19** — read on demand, against the *how to build it* that stays here and loads
every session. Nothing was reworded in the move.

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

## Where the history went

**`docs/history/claude-md-archive.md` holds the narrative this file used to carry** (trimmed
2026-12-11, taking about 28% off **this** file): the twelve completed build phases, and the
dated accounts of what four passages here used to say before they were corrected. Read on demand,
never automatically.
**This section is the only thing that makes it reachable** — nothing loads `docs/history/*.md` on
its own, exactly as with `docs/research/` and `docs/agents/` below and above.

**The cut was narrative, not reasoning**, and that distinction is the rule for any future trim. In
this repo the reason a rule exists is frequently the thing that prevents the error — "table and
column privileges union, with no precedence in either direction" is *why* guardrail #2 exists, so it
stayed. What left was: completed phases, dated accounts of superseded wording, settled agreement
readings that `docs/research/` already owns, and anecdotes whose rule already names the hazard.

**The archive has no authority.** It records what was believed and when. Where it disagrees with this
file, this file wins — and a rule that exists only there is a bug in the trim, not a decision.

**Measured, so the next trim starts from a fact rather than an impression: about 85% of what is left
is rules, prohibitions and the mechanisms behind them** — **the derivation is plan 83's own heading
in `build_plan.md`**, which carries the per-section byte sizes before the cut, the regex sweep that
found only ~2.5KB of dated narrative in the whole file, and the 28% above. **A figure here is worth
nothing without the route to how it was got**, which is the whole of plan 91. This file is long
because the project is compliance-bound and has an expensive-mistake history, not because it is
padded. A further large cut means deciding that specific hazards no longer need explaining, which
is a decision for the user and not for a session — `build_plan.md` carries the candidate list.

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
- **No MAL API response may ever reach the model.** `supabase/functions/taste-profile` and
  `taste-candidates` send title strings read from our own database and nothing else; neither may
  import a MAL helper, and `__tests__/tasteProfileFunction.test.ts` and
  `__tests__/tasteCandidatesFunction.test.ts` assert exactly that. The clauses are **§3(c)** and
  **§4(f)**, and the Groq account's Zero Data Retention setting is the whole of the compliance
  argument — `docs/setup.md` holds the detail and the toggle to check. **This is not one of the six
  numbered guardrails** (that count is pinned by a test, so a seventh is a deliberate act); it is
  here because it binds a session that never opens `docs/setup.md`.
- **Per-anime MAL reads go through `src/repositories/apiCache.ts`** (a **shared** Postgres table, 30-day TTL, pruned daily by `pg_cron` — see `SPECS.md`'s Data model) — that's guardrail #3's "cache results" in practice, and it's what turns a repeat Recommendations visit from minutes into seconds. Server-side, `supabase/functions/_shared/apiCache.ts` is the Edge Function half of the same table, used by `mal-import` (by far the heaviest MAL caller: one `anime/{id}` per list entry plus the whole relation closure). It shares the client's **exact key space and TTL** deliberately — `mal-import` and `mal-anime-detail` request byte-identical `fields`, so an import warms Discover/Recommendations and vice versa; **if those two field lists ever diverge, the cache version segment must diverge too**, or one side silently reads the other's rows with fields missing. Two more rules: **the monthly-sync Edge Function must keep re-fetching `related_anime` directly** (new-season detection *is* a request for fresh data; a cache hit there is a bug, not an optimization), and **bump the version segment of a cache key whenever you change the `fields` you request** — an old row is still valid JSON, so nothing refetches it and the new fields silently read as `undefined` for a full TTL. The cache is shared across every account, so never wipe it wholesale from client code (`clearApiCache` was deliberately removed) — use the per-call `{ bypass: true }` option instead, which skips the read without ever deleting anyone else's warm cache.
- Prefer small, testable pure functions for grouping and status derivation (`src/domain/`) — they're the logic most likely to have bugs, and the existing Jest tests in `__tests__/` are the regression net; extend them when you touch this logic, don't just eyeball it.
- **Edge Functions (`supabase/functions/`) are MAL proxies, never a second home for domain logic.** `groupIntoSeries`, `deriveSeriesStatus`, `buildPushTargets`, etc. stay client-side in `src/domain/` and are called from there only — an Edge Function's job is "make the MAL call with the right credential and hand back the DTO," not "decide what the DTO means." The one narrow exception is `mal-import`'s related-anime closure expansion (which ids are missing, not how they group) — that's mechanical set-difference bookkeeping, not the grouping algorithm itself.
- **Cite a file that exists, or say the thing is gone** (plan 50, `prd/36` q2 rule 1). A comment may name a path that is no longer in the tree only where the **same sentence** marks it deleted, replaced or historical — `malLinkRepository.ts`:5's *"the old, now-deleted src/auth/authRepository.ts"* is the model. An unmarked dead path is the thing banned, not a dead path: naming what a file replaced is often the most useful line in a header. The sentence is the unit because every citation here wraps, and `__tests__/specsPointers.test.ts` enforces exactly this much — plus a vendor exemption, a path inside a dependency, which earns it by carrying the package name and a pinned version (`postgrest-js 2.112.2`). Two things the test cannot see, so they are on you. **Prefer describing to citing** where the name adds nothing — "the Deno port of the client's PKCE helper" outlives the helper's path. And **a false claim about a mechanism is invisible to any test**: four comments said writes go to SQLite for the three and a half months after Phase 12 deleted it, each one syntactically perfect. When you change how something works, the comments that describe it are part of the change.
  **And a citation names what it points at — an identifier, a quoted phrase, a heading. A line number may ride along as an aid to finding it, but is never the identification itself** (plan 100, `prd/100` q1 (a)). **52 of this tree's 94 line-number citations resolved to the wrong line**, and none of them was noticed, because a stale number lands on real code and reads exactly like a working citation — there is no error state anywhere, which is the same failure shape as a `prd/N` citation that resolves to a real but different plan. **A number still earns its place where the sentence names the thing as well:** `20261211000000`'s header cites `20260807000002_mal_accounts.sql`:36 for the three-column grant guardrail #2 turns on and calls it *“a column grant naming exactly three columns”* in the same breath, so a reader who finds it at another line learns the number drifted, where a bare number teaches nothing. **What is banned is the bare number doing the identifying** — drop it where it points at what the name already names. ⚠️ **The rule is target-independent, and an earlier draft of it was not:** it exempted append-only files on the reasoning that a migration is never edited after it is applied, and the completed sweep found six wrong citations with an append-only target. **Append-only protects a line from *drifting*, never from being wrong when it is written**, and this repo's migrations are not append-only in their comments. **The repair then broke a correct citation by its own hand**, which is the demonstration: lengthening a comment in `20261019020000_series_drop_reason.sql` pushed the `add column if not exists drop_reason text` below it down a line, and `20261219000000_drop_series_drop_reason.sql`'s header had cited that line correctly until then. Naming the DDL rather than renumbering to the new line is what fixed it — renumbering would have re-armed the same trap.
  **And a new rule about one of the four documents every session is pointed at — `CLAUDE.md`, `SPECS.md`, `build_plan.md`, `CHECKS.md` — goes in `__tests__/specsPointers.test.ts`, which already reads all four** (plan 95, `prd/95` q2 (a)). It holds nine arms; two are about the `SPECS.md` pointers its name describes and the rest are not, and that is deliberate rather than drift. **The rule exists because five plans in a row each paid to re-decide it** — `prd/36` q3, `prd/87` q2 (which chose a new file), plan 89, `prd/90` q4, `prd/92` q3 and `prd/93` q4, the last of them leaving the question open in terms. **A rule about any OTHER document still gets its own file**, which is what `agentPointers`, `setupPointers`, `vendorFacts` and `kindDeclaration` are; one file per document family is the convention and this names the family that had outgrown its file's name.

---

## Build & run

- `npx expo run:android` / `npx expo run:ios` — builds and installs on a connected device/emulator/simulator, starts the Metro dev server.
- `npx jest` — pure domain-layer tests.
- `npx tsc --noEmit` — typecheck.
- No cloud build required for either platform (EAS Build is available if ever needed for iOS without a Mac, but isn't part of the normal loop).

---

## Committing — two sessions work this repo at once

**Nine concurrent collisions have been recorded here, and every one of them cost a commit that mixed
two sessions' work or lost one session's.** The cases are in `build_plan.md`'s Standing lessons; the
rules are here because they must bind a session that never opens that file — the same reason
guardrail #1 and the no-MAL-response-to-the-model convention sit in this file rather than in
`docs/setup.md`. **Promoted 2026-12-26 by plan 94 step 1**, which found that every statement of them
lived in one block of `build_plan.md` that the same plan deletes, and nowhere else in the repo.

- **Never `git add -A`, and never `git add` your own paths either.** The index is *shared*. `git add -A`
  stages the other session's working tree; `git add <your own paths>` puts your files into that shared
  index, where the other session's next `git commit` takes them. **Both have happened.** The second is
  the counterintuitive one and it is why "commit only your own paths" is not enough on its own.
- **Commit with a pathspec, which ignores the index:** `git commit -F - -- <paths>` (or `--only`).
  **It protects the committer, not the file** — it keeps your commit clean and does nothing to stop
  another session taking a shared file *from* you. That is the seventh collision and the ninth, which
  is its mirror. There is no form that makes a shared file safe; there is only re-reading it.
- **Re-read a shared file on disk immediately before writing to it**, and again before committing
  (`git diff -- <file>`). `build_plan.md` and `CHECKS.md` are the shared files. Two sessions have
  edited the same line in one hour without clobbering each other, and that is the only reason why.
- **A read of a file another session holds open returns a plausible number, not an error.** A count
  grepped mid-write is a measurement of a half-written state and looks exactly like a measurement.
  This is the quietest form of the hazard and the one no protocol prevents — re-measure, don't trust.
- **A step that does not need a shared file leaves it out of the commit entirely.** The cheapest
  avoidance there is; prefer it whenever a step can be finished without touching one.
- **Never rewrite shared history under a live session.** A wrong commit message is better than a
  rebase under someone else's feet; record the correction in the next message instead.
- **Measure line endings by reading bytes** (`python -c` in binary mode), never with `grep -c $'\r'`
  or `awk` — **`awk` under Git Bash strips CR and reports 0 for a pure-CRLF file.** `core.autocrlf=true`
  here, so never `git checkout` a source file to undo a change: it rewrites LF→CRLF on the way out.

---

## Build phases — done, and the one thing still owed

**Phases 1 to 12 are complete and live-verified on Android.** They built the skeleton and domain
model, MAL OAuth, import/grouping/reconcile, Discover, the monthly sync, recommendations, then the
Phase 7+ account pivot: Supabase accounts, server-side MAL token custody, the server-side monthly
sync, and the direct-Postgres cutover that deleted local SQLite and the sync engine. **The
architecture they produced is described above** — "What this is", Tech stack, Package layout, and
`SPECS.md`'s Data model — so the phase list is history rather than a plan. It is in
`docs/history/claude-md-archive.md`, with the investigation in `PLAN.md` §§12a/12b.

**One item is still owed from Phase 12: the Render static site, connected and verified.** Build
command `npx expo export --platform web`, publish dir `dist`, SPA rewrite `/*` → `/index.html`, and
**no custom response headers** — the COOP/COEP requirement left with `expo-sqlite`.
`build_plan.md`'s "What is still owed" is where that is tracked, not here.

**New work does not come from this list.** It comes from `build_plan.md`, and what a step is comes
from its PRD — see "What to build next" above. A change that leaves the app uninstallable on Android
is still the bar every phase was held to.

## Non-goals

No multi-user data sharing between accounts: no account can read another account's library, and there is no "share with user X", no inbox and no permissions model. What changed with plan 4 (`SPECS.md` §9) is that a library is no longer private *full stop* — its owner can publish it to anyone holding a URL, deliberately and revocably. No importing someone else's shared list, no comments, likes or follows, and no directory, browse or search over shared lists. No manga (anime only). No monetization of any kind. Writing back to MAL is scoped to exactly the opt-in push described in `SPECS.md` §8 — no other write path (score, dates, comments, arbitrary status edits, deleting entries from MAL) is in scope. (Accounts/server-backend were a non-goal through Phase 6; that changed with the Phase 7+ pivot above — see the standing plan doc for why.)
