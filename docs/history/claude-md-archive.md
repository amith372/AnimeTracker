# CLAUDE.md — the archive

**What this is: the narrative `CLAUDE.md` used to carry, moved out of it on 2026-12-10 so that the
file every session loads is rules and conventions.** `CLAUDE.md` went from 50KB to roughly 31KB; this
is where the difference went.

**Nothing here was reworded in the move** — the same rule the `SPECS.md` split (plan 2) was made
under, and for the same reason: a paraphrase of a correction is not the correction. Every passage
below is verbatim, under a heading naming the `CLAUDE.md` section it came from.

**Read this on demand, never automatically.** It is reachable only because `CLAUDE.md`'s
"Where the history went" section points at it — the same arrangement `docs/research/` and
`docs/agents/` have, and the same reason each of those needs its pointer.

**What was moved, and what was deliberately not.** The cut is *narrative*, not *reasoning*. In this
repo the reason a rule exists is frequently the thing that prevents the error — "table and column
privileges union, with no precedence in either direction" is why a guardrail exists and it stayed —
so what left is of four kinds:

1. **Completed build phases.** Twelve phases, eleven of them `(done)`, described in the file that
   says what to do next.
2. **Dated accounts of what a document used to say**, where the current rule is already stated. The
   correction is kept as a rule; the story of the correction is here.
3. **Settled readings of the MAL agreement**, where the conclusion is in `CLAUDE.md` and the
   argument is in `docs/research/mal-api-agreement.md` already.
4. **Anecdotes about particular past bugs**, where the rule they produced already names the hazard.

**If a rule is missing from `CLAUDE.md` and is only here, that is a bug in the trim, not a
decision.** This file has no authority: it records what was believed and when. Where it disagrees
with `CLAUDE.md`, `CLAUDE.md` wins.

---

## From `## Build phases (work in this order)` — removed entirely

`CLAUDE.md` now carries three lines in place of this: phases 1–12 are done, Phase 12's Render static
site is the one item still owed, and `build_plan.md`'s "What is still owed" is where that is tracked.

The phase list mattered while it was a plan. Eleven of its twelve entries were marked done, and the
work list has been `build_plan.md` since plan 2 — so what this section held was the history of how
the app got here, plus one outstanding item that is tracked in two places.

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


---

## From `## What this is` — the Kotlin origin

`CLAUDE.md` keeps one clause: the app was first built in Kotlin and rewritten in React Native so the person building it can read and explain the code. **The comment convention that paragraph justified is unchanged and is still in `## Conventions`** — it was never only a consequence of the rewrite, and it is the single most-cited rule in the file.

> **Originally built as a native Kotlin/Jetpack Compose Android app** (Phases 1–5 complete, Phase 6 in progress) before being rewritten in React Native — not because the Kotlin app had problems, but so the person building it can read and explain the code themselves. The full product spec — now `SPECS.md` (data model, MAL endpoints, status derivation) plus the guardrails below — is unchanged from the Kotlin version; only the tech stack changed.

---

## From guardrail #2 — the §4(f) reading

The conclusion stays in the guardrail: §4(f) does not reach a MAL refresh token or this app's own email/password accounts, **but guardrail #6 does reach the tokens**, which is the operative fact. The clause-by-clause reading is in `docs/research/mal-api-agreement.md`, which is where a reading belongs; this is the paragraph that argued it inside `CLAUDE.md`.

> **§4(f)'s third sentence, read:** "You agree not to store, archive or otherwise retain user
>    credentials such as user ID and password information, if any." Its target is **MAL** credentials,
>    which OAuth means we never see. It does **not** reach a MAL refresh token (not "user ID and
>    password information" on any natural reading, and §3(c) contemplates holding tokens at all) nor
>    this app's own email/password accounts (not credentials *to the API*). That reading is stated here
>    rather than left unstated — but see guardrail #6, which **does** reach the tokens.

---

## From guardrail #6 — the `mal_user_id` correction

The guardrail keeps the live facts: `user_metadata` holds neither `mal_username` nor `mal_user_id`, both are written as `null` on every sign-in or link (which is what clears the accounts that held them, with no migration), and **`mal_accounts.mal_user_id`'s `unique` constraint is what makes sign-in idempotent** — the table column is load-bearing. What moved here is the account of what the entry previously claimed and why that claim was false.

> **This entry used to say `mal_user_id` "stays because it is what makes 'Continue with MyAnimeList' idempotent", and that was false**: the field was written in four places and read in none, and what actually makes sign-in idempotent is the `unique` constraint on `mal_accounts.mal_user_id` (`20260807000002_mal_accounts.sql`:12-14), with the derived synthetic address as a second resolution key (plan 52 step 2). **The table column stays and is load-bearing; the `user_metadata` copy was exposure with no function.**

---

## From guardrail #6 — what mitigates the §3(c) exposure, and what does not

**The guardrail keeps the two sentences that are rules** — that none of the mitigation is a defence that the clause does not apply, and that adding a new category of MAL-obtained user data to Postgres goes back to the user. The inventory, the four options and why reverting to client-side storage was rejected are in `prd/15-server-side-storage.md`, which is the document that owns them. This is the summary that sat in `CLAUDE.md` beside it.

> **What mitigates it, and what does not.** Mitigation: the data is the signed-in user's own, pulled at their request under their own OAuth grant; the app is personal, single-developer and strictly non-commercial; the seed is progressively overwritten by the user's own marks; the agreement plainly contemplates server-side applications, token refresh included. **None of that is a defence that the clause does not apply** — it applies, and conflating the two is the specific error this entry exists to prevent. The response is **disclosure under §4(b)**, not an argument: see `prd/15-server-side-storage.md`, which holds the inventory, the four options and why reverting to client-side storage (the one squarely compliant answer) was rejected. **Adding a new category of MAL-obtained user data to Postgres is a decision that goes back to the user**, not a judgment call for a session.

---

## From `## Setup / secrets` — the GROQ / §3(e) correction

The rule stays, and is unchanged: the Groq account must have Zero Data Retention enabled (Inference APIs ZDR or Global ZDR), **ZDR is the whole of the compliance argument**, and no MAL API response may ever reach the model — on §3(c) and §4(f), not §3(a)(vii). What moved here is the account of the two things this paragraph used to say that were wrong: that §3(e) is a 24-hour retention cap (it is a takedown-on-request duty), and that our own database sitting between MAL and Groq changes anything (§1(f) makes a derived title still MAL Content).

> **ZDR is the whole of the compliance argument, and that
> is a correction** (2026-11-08, from `docs/research/mal-api-agreement.md`): this paragraph used to say
> §3(e) imposes a 24-hour retention cap that our own Postgres "sitting between them" satisfies, and
> **neither half was right**. §3(e) is a **24-hour takedown-*on-request* duty** — content deleted on
> MAL must be removed "within 24 hours after a request to do so" — not a retention limit. And §1(f)
> defines MyAnimeList Content to include "any copies or derivative works thereof", so a title read out
> of *our* database is still MAL Content; the database between us and Groq changes nothing. What
> actually discharges the duty is that ZDR means the provider retains nothing to take down. The Batch
> and Fine-tuning/LoRA toggles are irrelevant here; the app uses neither. Groq's Services Agreement
> §4.2 separately bars training on inputs or outputs. **No MAL API response may ever reach the model**
> — the clauses behind that rule are **§3(c)** (keep MAL Content confidential and secure) and
> **§4(f)** (do not make API-obtained user personal information available to third parties), **not
> §3(a)(vii)**, which this paragraph used to cite: §3(a)(vii) bars combining *the API* with
> unauthorized software and, read literally, would equally bar Supabase, Expo and Render, so it cannot
> tell Groq from Postgres. The rule stands, on better authority.

---

## From `## ⚠️ Non-negotiable guardrails` — the pre-compression text

**Every rule, prohibition and mechanism in this passage is still in `CLAUDE.md`**, and the test suite pins the six titles, the quoted phrases and the count. What the compression removed was explanatory restatement: when the guardrail was corrected and by which plan, the `mal_username`/`mal_user_id` removal dates, the long-form account of what `clientGrants.test.ts`' own header says, and the §3(c) mitigation list. The section went from 11084 bytes to 9163. This is what it said before.

> ## ⚠️ Non-negotiable guardrails (MAL API compliance)
> 
> The MAL API License & Developer Agreement binds us. These are hard rules — never violate them, even if a task seems to ask for it:
> 
> 1. **Never commit the MAL Client ID.** Phase 8+: it's a Supabase Edge Function secret (`MAL_CLIENT_ID`, set via the dashboard or `supabase secrets set`) — the client bundle never holds it at all, and no `EXPO_PUBLIC_` var carries it anymore. Never hardcode it in source, never print it in logs, never put it in the repo.
> 2. **Tokens are secret and encrypted.** Phase 8+: MAL access/refresh tokens live server-side only, in Postgres' `mal_accounts` table. **What actually keeps them there is a column-level `GRANT`, and this guardrail named the wrong mechanism until 2026-12-02** (plan 51); `20260807000002_mal_accounts.sql`:21-49 is the ground truth, and its own header comment said so all along. Four mechanisms, each by what it prevents:
>    - **`grant select (user_id, mal_user_id, created_at)` (:36) is the one that withholds the tokens** — three of the six columns, so `select access_token from mal_accounts` is a permission error even for the owner's own row. **Never issue a table-level `grant select on public.mal_accounts`:** table and column privileges **union**, with no precedence in either direction, so that single statement hands both token columns to every signed-in user (`docs/research/postgres-table-vs-column-grants.md` finding 1, from Postgres' own `GRANT` page). It is the *plausible* wrong edit — this repo issues exactly that pattern on `series` three times after adding a column — and it fails silently: no test red, nothing logged, no symptom at all.
>    - **There IS a row policy, and it governs rows only.** `mal_accounts_owner_select` (:26, `for select using (auth.uid() = user_id)`) stops an owner reading anybody else's row; **RLS restricts rows, never columns**, so it is not what hides a token. "Deny-all (no policy)" was true of `mal_oauth_sessions` in the same file, never of this table. Client roles have no insert/update/delete policy *and* no such grant, so writes are shut both ways.
>    - **`mal_link_status`'s `security_invoker = true` (:44-45)** is why that view cannot leak the columns it leaves out: it enforces the *querying* role's policy and grants rather than the view owner's, which is what a view would otherwise run as.
>    - **A `revoke` is a trap, not the remedy.** `revoke all on public.mal_accounts` revokes the column grants along with it (same research file, finding 2, from `REVOKE`'s own Description), which would stop `mal_link_status` returning anything for anyone — so **a later migration that revokes here must re-issue the column grant in the same migration.**
> 
>    **`__tests__/clientGrants.test.ts` holds the mechanical half of this** (plan 51 step 3): every client-role grant on this table must carry a column list, and that list must be a subset of the three columns named above, so an unanticipated grant form fails rather than slipping past. It also holds the revoke trap — a migration revoking here must re-issue the column grant in the same file — and the `delete` four tables withhold. **It reads the migrations, not the deployed database**, which the test's own header states at length: the live grants need the SQL editor, where `has_column_privilege('authenticated','public.mal_accounts','access_token','SELECT')` returning false is the pass.
> 
>    Three things that follow. A **new column** on this table is unreadable by `authenticated` until a grant names it, so the fail-safe direction is the good one. A **guest** has no row for the policy to return, which is guardrail #6's "zero exposure". And the tokens are reachable by **`service_role` alone** — the Edge Functions' credential, which bypasses RLS and carries a table-level grant of its own (`20260807000003_service_role_grants.sql`:7). **There is no `security definer` back door:** `mal_refresh_token_if_needed` does read and rotate the tokens, but it is security *invoker*, and what protects it is `revoke execute … from public, anon, authenticated` with `execute` granted to `service_role` alone (:208-209). Never store the user's MAL password (OAuth means we never see it). Supabase's own session tokens (a materially lower-value secret, short-lived and rotating) live in `AsyncStorage` on-device — see `src/account/supabaseClient.ts`.
>    **§4(f) does not reach a MAL refresh token** (not "user ID and password information" on any natural reading, and §3(c) contemplates holding tokens at all) **nor this app's own email/password accounts** (not credentials *to the API*) — the reading is in `docs/research/mal-api-agreement.md` and `docs/history/claude-md-archive.md`. **But guardrail #6 does reach the tokens**, which is the fact that governs.
> 3. **API only — never scrape.** All MAL *data* comes through `https://api.myanimelist.net/v2`. **Never fetch or parse `myanimelist.net` HTML pages for data** — no titles, art, scores, genres or list contents, ever, and nothing parsed from that host reaches Postgres, a screen, a cache or a user. **Which half of this is mandated, and which is ours** — the agreement has no numeric rate limit and no caching requirement anywhere in it. **Mandated:** the scraping bar itself (§4(i), which also forecloses asking for an exception), and §6's duty not to "place any unreasonable burden on our servers", which carries no number. **Self-imposed, as how we discharge §6:** always use the `fields` query param, cache results (`src/repositories/apiCache.ts`) on a 30-day TTL, keep the monthly sync cadence, and never hammer endpoints in tight loops. Treat the second list as binding here regardless — it is the whole of our answer to an obligation with no threshold in it — but do not cite the agreement for a number it does not contain.
>    **The one carve-out is MAL's own text *about* the API** — the [License & Developer Agreement](https://myanimelist.net/static/apiagreement.html) and the developer reference. Those are read, by a person or by the `research` skill, to learn what we are *allowed* to do; they are cited into `docs/research/` (see "Vendor facts") and **never parsed into the app**. Reading the terms is how this guardrail gets enforced, so it cannot be the thing the guardrail forbids. The distinction is data vs. terms, not fetching vs. not fetching: a page that would tell us about an anime is off limits whatever it costs, and a page that tells us our obligations is required reading.
> 4. **Attribute, don't imitate.** Show a small "Data from MyAnimeList" line in-app. Do not use MAL's logo, name, or branding as the app's identity, and don't make the UI look like the official MAL app.
>    **No clause requires the attribution, and none mandates its wording** — §3(a)(xiii) is a *restriction* on Company Marks that carves attribution out as the one permitted use of them. So the line stays by our choice, and the wording is ours. **Do not adopt MAL's own example phrasing, "authorized by MyAnimeList"**: §17 bars use implying "an inaccurate sense of endorsement", and that phrase claims exactly the endorsement we do not have. The *imitation* half is squarely mandated — §3(a)(ix), §3(a)(xi) and §17.
> 5. **Fail gracefully.** The API is unsupported and can change or be revoked at any time. Handle errors, empty responses, and expired tokens without crashing; surface a retry.
> 6. **§3(c) — MAL user data is not supposed to be on our server, and some of it is. This is a named, accepted risk, not a settled question.** The clause bars maintaining, storing or processing MAL Content "that consists of personal information of MyAnimeList users or content generated by such users" on "the server-side of Your Applications", while expressly permitting **client-side** storage. **We read it as reaching our own signed-in user's own data** — the broad reading, decided 2026-11-08: the sentence carries no qualifier, and that client-side carve-out only makes sense if the clause contemplates the app's own user. The narrow reading (a security clause aimed at warehousing *other people's* data) was available and was **not** taken.
>    **So do not reason as though this clause were disposed of.** Three things are in its scope: the MAL identity fields (**`mal_accounts` — and nothing in `auth.users.user_metadata` any more**: `mal_username` went on 2026-11-08 with plan 31 step 4, which stopped requesting MAL's `name` field at all and left the sidebar greeting falling back to "Welcome back", and **`mal_user_id` went on 2026-11-22 with plan 52 step 4**. Both are written as `null` on every sign-in or link — Supabase drops a null key, so that is what clears the accounts which already held them, with no migration. **`mal_accounts.mal_user_id`'s `unique` constraint is what makes sign-in idempotent** (`20260807000002_mal_accounts.sql`:12-14), with the derived synthetic address as a second resolution key (plan 52 step 2) — **the table column stays and is load-bearing; only the `user_metadata` copy went.**), the MAL tokens, and **the one-time import seed** — the statuses `mal-import` derives from `list_status.status`. Out of scope and not worth re-litigating: `api_cache` and every anime column (anime information is not personal information of a MAL user), and **every mark made in this app afterwards** — a `watch_state` from tapping a season, a `manual_status`, a `drop_reason`, an arc tick — which is content generated here, not obtained through the API, the same §4(f) qualifier used elsewhere. A guest account has **zero** exposure, having never linked MAL. **No episode-level progress is stored anywhere**, and none should start being.
>    **The mitigations do not amount to a defence that the clause does not apply** — it applies, and conflating the two is the specific error this entry exists to prevent. The response is **disclosure under §4(b)**, not an argument: `prd/15-server-side-storage.md` holds the inventory, the four options and why reverting to client-side storage was rejected; the summary that used to sit here is in `docs/history/claude-md-archive.md`. **Adding a new category of MAL-obtained user data to Postgres is a decision that goes back to the user**, not a judgment call for a session.
> 
> **Also:** the app stays strictly non-commercial. No ads, fees, subscriptions, or donations. **That is this project's choice, and it is stricter than the licence** — do not cite the agreement for the whole of it. §1(i) defines a Non-Commercial Application as one "not for profit, revenue generating or otherwise commercial in nature" and **expressly permits** applications "accepting donations **without any quotas**", adding that such an app "may include some pay per click or pay per view advertising" if non-disruptive and lawful. So **donations and modest ads would not by themselves reclassify the app**; ads additionally trigger §4(b) **notice**, not permission. What does require MAL's written authorization is earning fees through a *Commercial* Application (§3(a)(xiv)). **Keep the strict stance — the point is to stay far from the line, not to sit on it — but state it as ours.**
> 
> ---
> 
> 
