# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

Primary users are the developer and a small circle of people they know personally (friends/family) — not a public audience seeking this out on their own. Each person gets their own private account (Supabase Auth email/password, "Continue with MyAnimeList" OAuth, or an anonymous guest session); there is no cross-account sharing (see Capabilities and Constraints). The shared situation: someone who already has (or is actively building) a MyAnimeList watch history and wants a better way to track progress across a show's seasons and movies than MAL's own per-entry list gives them, on both phone and web.

## Product Purpose

Track anime watch progress against a user's real MyAnimeList data, automatically grouping a show's related seasons and movies into one Series with a derived watch status, so the user always knows where they left off and what to watch next. MAL is the import source; the app's own Postgres becomes the source of truth for status once something is tracked, with one explicit, opt-in action to push select statuses back to MAL. Success looks like the user trusting the app's status enough that they stop checking MAL directly for their own progress.

## Positioning

Automatic grouping of a show's seasons and movies into a single Series with a derived rollup status ("Watched 3/5 seasons") — MAL itself tracks every season/movie as a separate, unrelated list entry with no such rollup. On top of that: a "Catch up" list (the next unwatched season/movie in shows already underway) and recommendations that blend MAL's own co-recommendation tally with the user's own genre affinity. A straight MAL-list clone, or a generic tracker like AniList, would need to rebuild this status math from scratch to make the same claim.

## Operating Context

- MyAnimeList API v2 is the only external data source, and only through the official API (never scraped) — see Capabilities and Constraints.
- Supabase Postgres is the backend for every account; Supabase Auth covers three account paths (email/password, MAL OAuth sign-in, anonymous guest).
- Core workflows: initial import + reconcile from an existing MAL list; manual Discover/search/browse + add; tap-to-mark a season/movie watched or "won't watch"; manual status override with a way back to automatic; a monthly server-side sync that detects new seasons and flips a show from Watched to Watched X/Y; Recommendations (Catch-up + For You); one opt-in "push to MAL" action.
- One Expo/React Native codebase targets Android, iOS, and web. Web now has a deliberately different, desktop-oriented layout (left sidebar nav, poster-card grids, a wide two-column Series Detail) from native's mobile layout (bottom tabs, stacked lists) — see Platform.
- No offline mode: every screen needs a network connection. The one thing that survives a cold start is the library query itself, persisted to disk (`PersistQueryClientProvider`, plan 19 step 3) so the app paints the last known library and revalidates underneath — an allowlist of two keys (`src/domain/persistedQueries.ts`), deliberately not a local source of truth.

## Capabilities and Constraints

- Bound by the MyAnimeList API License & Developer Agreement: the MAL Client ID never reaches the client (Edge Function secret only); MAL access/refresh tokens are server-side only (Postgres: a column-level grant withholds the two token columns from every client role — RLS governs rows, not columns — so only service_role ever reads them); all MAL data comes through the official API, never scraped HTML; the app shows a "Data from MyAnimeList" line — **by our own choice, not by any clause**: §3(a)(xiii) is a *restriction* on Company Marks that carves attribution out as the one permitted use, so the wording is ours (and must never read "authorized by MyAnimeList", which §17 bars). The *imitation* bar is squarely mandated — §3(a)(ix), §3(a)(xi), §17 — so the app must not imitate MAL's branding or UI as its own identity; the API is unsupported and can be revoked, so failures must be handled gracefully, never crash.
- Strictly non-commercial: no ads, fees, subscriptions, or donations of any kind. **This is the project's own stance and it is stricter than the licence** — §1(i) expressly permits a Non-Commercial Application to accept donations "without any quotas" and to carry some non-disruptive pay-per-click or pay-per-view advertising, so neither would by itself reclassify the app, and ads would trigger §4(b) *notice* rather than permission. What needs MAL's written authorization is earning fees through a *Commercial* Application (§3(a)(xiv)). The point is to stay far from the line, not to sit on it — see `docs/research/mal-api-agreement.md`.
- MAL is read-only except one explicit, user-confirmed push (Plan to watch / Watching / Watched-per-entry only) — nothing else in the app round-trips to MAL for its own logic.
- No local database and no offline support (a deliberate architecture decision) — every screen reads and writes Postgres directly.
- No multi-user data sharing between accounts: no account can read another's library, and there is no "share with user X", no inbox and no permissions model. **A library is not private *full stop*, though** — since plan 4 (`SPECS.md` §9) its owner can publish it to anyone holding an unguessable URL, deliberately and revocably. No importing someone else's list, no comments, likes or follows, and no directory or search over shared lists.
- Anime only — no manga.

## Brand Commitments

- Name: "AnimeTracker" (package/bundle id `com.amith.animetracker`).
- Logo mark: an "AT" wordmark in a rounded square filled with a coral → pink → blue gradient, used as the app icon and in-app brand mark.
- Must never look like, or read as, the official MyAnimeList app or its branding — attribution, not imitation.
- Typography: Zen Kaku Gothic New for display/anime-title text and Plus Jakarta Sans for UI/body text, used everywhere; Shippori Mincho is reserved for web-only chrome headlines (sidebar wordmark, page titles, the Series Detail hero title) as of the recent web-layout work.
- The color palette is sourced from an approved external design project ("Anime tracker app design" on claude.ai/design) and should be treated as settled, not reinvented from scratch.

## Evidence on Hand

- `CLAUDE.md` and `SPECS.md` at the project root are, together, an unusually complete standing spec — `SPECS.md` holds the data model, the status-derivation rules, the MAL endpoint list and the screen-by-screen feature specs, while `CLAUDE.md` holds the guardrails, the stack and the conventions (they were one 65KB file until plan 2 split them on 2026-11-08). The **build-phase history left `CLAUDE.md` on 2026-12-10** for `docs/history/claude-md-archive.md`, which has no authority: where it disagrees with `CLAUDE.md`, `CLAUDE.md` wins. Treat both as primary evidence for anything not captured here.
- The claude.ai/design project "Anime tracker app design" is the source of both the current color palette and the web-only layout just implemented (`AnimeTracker Web.dc.html`); its `uploads/` folder holds prior exports.
- No user testimonials, marketing screenshots, or press exist, and none should be fabricated — this product doesn't market itself.

## Product Principles

1. Postgres is the source of truth for everything the app displays and derives; MAL is a read source except one explicit, narrow, user-confirmed push.
2. Status is derived automatically from what's actually marked watched, but a manual override always wins, and always has a way back to "auto."
3. Every MAL API guardrail in `CLAUDE.md` is contractual, not a style preference — never work around them for convenience.
4. Never monetize; never make cross-account data shared or public.
5. Native and web may diverge in visual language (this product is `adaptive`) but never in what the app actually does — one grouping algorithm, one status model, the same repositories and hooks underneath both.

## Accessibility & Inclusion

No formal standard is adopted, but accessibility has driven real decisions and shipped code — the earlier "none established yet" here was false. What exists: a screen-reader announcement for the Progress Meter (`meterAnnouncement`, plan 35), `src/a11y/webAria.ts` and the web ARIA work behind plans 70/73, `aria-hidden` on three decorative subtrees that is **load-bearing on Android and inert on iOS** (plan 78, settled by `docs/research/react-native-accessible-descendants.md`), contrast measured per token with `__tests__/themeContrast.test.ts` behind it, touch-target and press-feedback tests, and a status dot that is never the only channel (`GLOSSARY.md`, **Status dot**).

**Two standing constraints, because they shape what can be verified here.** No device in this dev environment can install TalkBack, so a hearing check cannot be run from here and must not be written into one; and whether an Android `contentDescription` *replaces* or merely *precedes* its children's text is unsettled by any primary source — which matters because it is the unsourced premise under `meterAnnouncement`'s three call sites.
