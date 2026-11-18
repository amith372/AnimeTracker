# docs/research — settled vendor facts, each cited to the page that owns it

One Markdown file per **reading**, not per question. Each file is the durable form of a reading this
project would otherwise do twice: a claim followed back to the primary source that owns it, quoted,
dated, and left where the next session can cite it instead of re-deriving it or trusting a
paraphrase in a commit message.

**Reached only through `CLAUDE.md`'s `## Vendor facts` section** — nothing loads this directory on
its own, and a file nobody is pointed at is a file nobody reads. Add a line here in the same sitting
you add a file, or the file is invisible.

**Written with the `research` skill**: a background agent, primary sources only (the official page,
the spec, the first-party API — never a secondary write-up of one), every claim cited to the page
that owns it. A reading that cannot reach its source **writes nothing** rather than guessing.

**A reading is a dated fact.** Every file carries the date it was read and the source's own
last-modified date where the page states one. A fact that decides a compliance question is re-read
before it is leaned on again; a fact that decides a build choice is cited as of its date.

## The files

| File | The reading | Read on |
|---|---|---|
| [mal-api-agreement.md](mal-api-agreement.md) | The MyAnimeList API License & Developer Agreement — the clauses behind the public share link (§9), the push to MAL (§8), the 24-hour retention window, the "obtained through the API" qualifier, attribution, and revocability. The one a future compliance question asks again. | 2026-11-08 |
| [mal-privacy-policy.md](mal-privacy-policy.md) | MyAnimeList's own privacy policy, read end to end — and the **§4(f) "no less protective" comparison** against `app/onboarding/privacy.tsx`, which the agreement reading above left owed. 21 protections rated, the five silences that fall short of the floor, the claims our notice makes that MAL's could not, and the timing half of §4(f) that the consent gate does not meet. MAL amends this policy at any time with no notice period, so it is a re-read, not a settled fact. **§§11 and 14 re-read 2026-11-18** (plan 49 / `prd/35` q1) and **unchanged** — the three age thresholds (13 US / 16 Europe / 13 elsewhere), §14's notify-by-email-on-material-change mechanism with **no notice period**, and the page's own `LAST UPDATED: October 16, 2026` all stand. §§1–10, 12, 13 and 15 were **not** re-read. | 2026-11-08; §§11, 14 re-read 2026-11-18 |
| [mal-api-v2-fields.md](mal-api-v2-fields.md) | MAL's **official API v2 reference**, read for plan 36 step 4: whether `fields` admits sub-field selection on an edge's `node` (it documents the brace syntax, and never writes `recommendations{…}` or `node{…}` anywhere), and **the `media_type` values, verbatim** — `unknown, tv, ova, movie, special, ona, music`, seven, as prose rather than as an OpenAPI `enum`, with no `tv_special`/`cm`/`pv` in the page at all. Its most consequential finding is a **silence**: the reference carries no date, no changelog and no `Last-Modified`, so its own staleness cannot be assessed from it. | 2026-11-09 |
| [android-adaptive-icon.md](android-adaptive-icon.md) | **Android's adaptive icon geometry and Expo's icon slots**, read for `prd/33`. Settles the 108x108 dp canvas (three sources agreeing) and **corrects the safe zone**: Android's design guidance says **66x66 dp**, while the `AdaptiveIconDrawable` reference says **72x72 dp** — the repo's assumed 72 was the older, non-design page, and the discrepancy is reported, not resolved. Also: the mask varies by OEM and the region is square, not a circle; `backgroundImage` overrides `backgroundColor`; **Expo adds no inset at all** (`resizeMode: 'cover'` to the full canvas), so any safe-zone margin must be transparent padding in the source file; and `.webp` is undocumented by Expo and **fails in the installed decoder**. Its biggest silence: neither Expo page states a transparency or padding rule for `foregroundImage`, and the app config reference carries **no date of its own**. | 2026-11-16 |
| [postgres-table-vs-column-grants.md](postgres-table-vs-column-grants.md) | **PostgreSQL's own `GRANT`/`REVOKE`/5.8 pages on table-level vs column-level privileges**, read for `prd/37` q1. **Confirms the `mal_accounts` security claim**: the two levels **union** ("either the specific column or its whole table" — stated three times over, in `GRANT`'s Notes, `has_column_privilege` and `has_any_column_privilege`), so a later table-level `grant select` would expose `access_token`. And the trap in reverse: `revoke all on <table>` **also destroys existing column grants**, so undoing an accidental table grant breaks `mal_link_status` unless the column grant is re-issued. Both facts verbatim-identical from PostgreSQL **8.4 through 18**, so the version is irrelevant. For a test: **`table_privileges` is the view to read, `column_privileges` is not** — a table grant appears there as a row per column, so it cannot prove a table grant is absent. Two silences: the doc pages carry **no date and no `Last-Modified`** (commit dates given instead), and `information_schema`'s own page never says whether a column grant yields a `table_privileges` row — answered from the view's SQL, read from the official mirror because the primary host returns 429. | 2026-11-18 |
| [supabase-admin-users-and-mal-token-lifetime.md](supabase-admin-users-and-mal-token-lifetime.md) | **Supabase Auth's admin API and MAL's OAuth token lifetimes**, read for `prd/38` q1. Settles three things from the Auth server's **own Go source** (`supabase/auth` v2.198.0) because no documentation page states them: `createUser` on an already-registered email is a **hard 422 `email_exists`** that finds the existing user and **throws it away** — `data.user` comes back `null`, and this has been the behaviour since v2.0.0 (2021), so branch on status+code, never on the message. There is **no admin lookup by email and none by `user_metadata`**: `listUsers` sends only `page`/`per_page` (default 50, **no documented maximum**), the server's undocumented `filter` reaches only `full_name`, and the one email-keyed route that returns a user (`generate_link`) writes a recovery token — with `type: 'magiclink'` **creating** the user on a miss. And MAL **does** document a refresh-token lifetime: **one month**, re-armed on each refresh. Two vendor self-contradictions recorded, not resolved: MAL's "Access Token lifetime: One hour" against its own example's `expires_in: 2415600`, and its two consecutive sentences on whether an old refresh token survives. **`POST /admin/users` is absent from Supabase's own OpenAPI spec**, and MAL's page carries no date by any spelling. | 2026-11-18 |
| [mal-4b-notice.md](mal-4b-notice.md) | **Not a reading — the drafted §4(b) notification to MAL**, kept here because it is the thing the agreement reading produced and because what MAL eventually replies belongs beside the clause it answers. Draft only: **nothing has been sent**, and sending is the user's act. Four placeholders to fill and one decision (§4(c)) flagged inside it. | drafted 2026-11-08 |

## Not here, deliberately

So neither is re-proposed as a gap:

- **Groq's retention terms** (Zero Data Retention, Services Agreement §4.2's bar on training) live in
  `CLAUDE.md`'s "Setup / secrets", which is the only place that has to be read to configure the key
  correctly. The *MAL* half of that argument — the 24-hour window — is in the file above, since it is
  a clause of the MAL agreement rather than a fact about Groq.
- **Supabase's self-contradiction on whether a paid restore can change region** lives in
  `prd/8-closer-region.md`, which is a live runbook for work not yet done. It moves here if that PRD
  is ever deleted with the finding still worth keeping.
