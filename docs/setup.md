# Setup and secrets

**Moved out of `CLAUDE.md` on 2026-12-10**, with `## Package layout`, so that the file every session
loads is rules and conventions. **Nothing was reworded in the move** — the same rule the `SPECS.md`
split (plan 2) was made under.

⚠️ **Read this before touching an env var, a secret, a redirect URL or a deploy.** It holds several
facts that no code can check and that a session cannot derive: which secrets are Edge Function
secrets rather than `EXPO_PUBLIC_` vars, the exact strings the Supabase dashboard's Redirect URLs
list must contain, and the Zero Data Retention requirement on the Groq account.

**The one rule that did NOT move is guardrail #1** — never commit the MAL Client ID. That is a
guardrail and stayed in `CLAUDE.md`, because it has to bind a session that never opens this file.

Reachable only because `CLAUDE.md`'s "Where to read" table points at it.

---

## Deploy order — migrations first, except when the migration drops something

**Push migrations, then deploy functions.** `npx supabase db push --remote --yes`, then
`npx supabase functions deploy <slugs> --use-api --yes` (`--remote` because `db push` now defaults to
the local stack and fails with `ECONNREFUSED 127.0.0.1:54322` without it; `--use-api` because there is
no Docker on this machine; `--yes` because an agent run has no TTY to confirm at).

**The order matters because the cheap half is the dangerous one.** A function deploy needs no database
decision, so it is the command a session reaches for first — and a function deployed ahead of its
migration calls a table that is not there.

**The live instance is not hypothetical, as of 2026-12-27.**
`supabase/functions/mal-oauth-callback/index.ts`:225 inserts into `mal_pending_links` with
`if (error) throw error`, and `20261211010000_mal_pending_links.sql` is unapplied on the remote.
**Deploying the functions alone today would make MAL account linking wholly non-functional in
production.** It fails closed, as `prd/80` q4 intended, so the failure would be total and visible
rather than silent. Nothing is broken right now only because **both halves are behind by the same four
plans' work** (80, 81, 85, 88) and the deployed callback predates that write by 33 days — **the safety
is an accident of consistency, not a property of the system.**

⚠️ **The one exception, and it is not optional: a migration that DROPS something a deployed function
still reads is safe only AFTER that function's deploy, or in neither order.**
`20261219000000_drop_series_drop_reason.sql` is exactly that shape — pushing it first removes a column
from under whatever is live. It happens to be safe here because plan 88's own header establishes that
no code reads the singular column, **which is a finding about that one migration and not a general
licence**. For a destructive migration, read what the deployed function actually reads before choosing
an order. A flat "migrations always first" is wrong for this case, and a session that follows it
blindly will break something.

**Read the current gap rather than trusting any number written here** — the remote changes without
anyone touching this repo:

```
npx supabase migration list --remote   # a migration with an empty remote column is unapplied
npx supabase functions list            # updated_at is the deploy time, epoch ms
```

Both are read-only. ⚠️ **Their limit, which bounds every claim either can support: they report the
control plane, not the schema.** They say which migration files the remote has recorded as applied,
never that the column shapes match — and this project has no SQL editor and no dev or staging
database, so nothing here can check the schema itself.

**Whether to push at all is the user's call**, and was declined once (2026-12-02). `CHECKS.md` is
where the deployed state is recorded, each reading carrying its date.

`.env` (gitignored — **verify `.env` itself, not just `.env*.local`, is in `.gitignore`**; Expo's default template only ignores the latter, which does *not* cover a plain `.env` file — this was a near-miss caught during the Phase 1 rewrite):
```
EXPO_PUBLIC_SUPABASE_URL=YOUR_PROJECT_URL
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_PROJECT_ANON_KEY
EXPO_PUBLIC_SITE_URL=https://animetracker-btpk.onrender.com
```
`EXPO_PUBLIC_SITE_URL` is the client's copy of `SITE_URL` below, added by plan 4's share link: the client is the thing constructing a `/s/<slug>` URL for the user to copy, so it needs the app's own public address. Not a secret, and optional on web — `src/repositories/siteOrigin.ts`'s `siteOrigin()` (moved out of `ShareRepository.ts` by plan 21, which needed the same origin for the reset link) falls back to `window.location.origin` there, so a dev server still produces a working link. A **native** build with it unset has no origin at all and shows the slug with a note instead of a URL. It is baked in at build time like every `EXPO_PUBLIC_` var, so a web deploy must set it as a build-time variable.

Safe to expose in the client bundle — Postgres Row-Level Security (not key secrecy) is what protects a user's rows; see `supabase/migrations/`. `src/account/supabaseClient.ts` treats a blank/missing pair as "accounts not configured yet" rather than crashing, so the app keeps working with no Supabase project set up.

**There are FOUR Edge Function secrets in all** — `MAL_CLIENT_ID`, `SITE_URL`, `CRON_SECRET` and
`GROQ_API_KEY` — each set from the dashboard's Edge Functions secrets page or with `supabase secrets
set NAME=...`, and each described below. **Three further names are read by `supabase/functions/` and
must NOT be set by hand**: `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are
injected by the platform. **No client file reads any of the four** — verified 2026-12-16 by grepping
every `Deno.env.get` in the repo, all thirteen of which are under `supabase/functions/` — so a `src/`
file that *mentions* one of these names is a comment about it, never a read.

**The asserted copy of that list is this table** — `__tests__/setupPointers.test.ts` parses it and
checks it against every `Deno.env.get('<NAME>')` call site under `supabase/functions/`, in both
directions. **If the prose below ever disagrees with the table, the prose is what is wrong**, because
the table is the half a test can see. The three `EXPO_PUBLIC_` vars are deliberately **not** rows
here: nothing under `supabase/functions/` reads them, they are listed in the `.env` block above, and
putting them in would mean the test needed an exemption list — the hole q3 of `prd/87` exists to
avoid.

| Name | Kind | Read by |
|---|---|---|
| `CRON_SECRET` | Edge Function secret | `supabase/functions/mal-monthly-sync/index.ts` |
| `GROQ_API_KEY` | Edge Function secret | `supabase/functions/taste-candidates/index.ts`, `supabase/functions/taste-profile/index.ts` |
| `MAL_CLIENT_ID` | Edge Function secret | `supabase/functions/_shared/malAuth.ts`, `supabase/functions/_shared/malProxy.ts` |
| `SITE_URL` | Edge Function secret | `supabase/functions/mal-oauth-callback/index.ts`, `supabase/functions/mal-oauth-start/index.ts` |
| `SUPABASE_ANON_KEY` | platform-injected | `supabase/functions/_shared/supabaseAnon.ts` |
| `SUPABASE_SERVICE_ROLE_KEY` | platform-injected | `supabase/functions/_shared/supabaseAdmin.ts` |
| `SUPABASE_URL` | platform-injected | `supabase/functions/_shared/supabaseAdmin.ts`, `supabase/functions/_shared/supabaseAnon.ts`, `supabase/functions/mal-oauth-callback/index.ts`, `supabase/functions/mal-oauth-start/index.ts` |

**"Read by" means the file holding the `Deno.env.get` call, not every file that uses the value**
(`prd/87` edge case 2): `mal-oauth-start` *imports* `MAL_CLIENT_ID` from `_shared/malAuth.ts` and is a
user of the secret, not a reader of the variable — the question this table answers is *where must
this be set*, and the answer is the same either way. **Seven rows, not the six `prd/87` q3 predicted**:
four Edge Function secrets plus three platform-injected is seven, and the PRD's arithmetic was one
short. Thirteen call sites in all.

⚠️ **The reader lists below were wrong in four places until 2026-12-16** (plan 87 step 1), and all
four were wrong the same way: this document named **fewer** readers than the tree has, three of them
in the form "only X reads it", and `CRON_SECRET` was missing altogether. That is the shape to watch
for when editing them, because "only X reads it" is the sentence a session trusts when deciding
*where a secret may be used* — undercount the readers and the second one looks like a violation.

**The MAL Client ID is a Supabase Edge Function secret as of Phase 8** (`MAL_CLIENT_ID`, set via the dashboard's Edge Functions secrets page or `supabase secrets set MAL_CLIENT_ID=...`), never an `EXPO_PUBLIC_` var — the client bundle doesn't hold it, print it, or send it anywhere. **Two files read it**, each with its own `Deno.env.get('MAL_CLIENT_ID')`: `supabase/functions/_shared/malAuth.ts`, which **exports** the value so the OAuth functions import it rather than reading the environment again, and `supabase/functions/_shared/malProxy.ts`, which keeps its own. (Until 2026-12-16 this read "only `malAuth.ts`" — and it is the sentence attached to **guardrail #1**, so the one secret that guardrail exists for was the one whose readers were understated.)

**`SITE_URL` is also a Supabase Edge Function secret** (e.g. `https://animetracker-btpk.onrender.com`, set the same way as `MAL_CLIENT_ID` above) — **two functions read it** (`Deno.env.get('SITE_URL')`): `mal-oauth-callback`, which builds the redirect target for the web MAL OAuth popup's `/oauth-complete` landing (see `SPECS.md` §1), and `mal-oauth-start`, which passes it to `resolveReturnOrigin` as the origin a web popup is allowed to be returned to. Not a secret in the confidentiality sense (it's the app's own public URL), but it has to live server-side because `mal-oauth-callback` is the thing constructing the redirect, not the client. Update it if the deployed web origin ever changes.

**`CRON_SECRET` is a Supabase Edge Function secret too** (set the same way as the two above), and
**unlike `SITE_URL` it is a secret in the confidentiality sense** — it is the whole of what
distinguishes a legitimate scheduled run from anyone who found the function's URL. It authenticates
the **scheduled** half of the monthly sync, the half with nobody signed in:
`supabase/functions/mal-monthly-sync` reads it and compares it against the request's `x-cron-secret`
header in `isCronCall`, and that header is sent by the `pg_cron`/`pg_net` job that
`supabase/migrations/20260808000000_monthly_sync_cron.sql` installs. **Unset, it fails closed rather
than open**: the guard is `!!CRON_SECRET && provided === CRON_SECRET`, so `isCronCall` returns false
for *every* call, the scheduled request falls through to the signed-in-user path, carries no user
JWT, and is answered `401 Not signed in.` **No account is swept at all** — the safe direction, and
also a silent one, since a cron run has nobody on screen to see the 401. The dual-mode auth this is
the server half of is in `SPECS.md` §6. ⚠️ **This secret was absent from this document entirely until
2026-12-16**; its only record anywhere was that migration's own header comment, which is not a place
a session setting up secrets looks — and a document whose stated job is the list of Edge Function
secrets was missing one of the four.

**The Supabase dashboard's Auth → URL Configuration → Redirect URLs list must contain the password-reset targets** (plan 21) — a dashboard-only setting, like "Allow anonymous sign-ins", that no migration, secret or `EXPO_PUBLIC_` var can set. It needs both `https://animetracker-btpk.onrender.com/reset-password` and, for development, `http://localhost:8081/reset-password`, character for character, with no trailing slash and **never a wildcard host** — the same standing rule `supabase/functions/_shared/oauthOrigin.ts` argues for the OAuth handoff code, and for the same reason: a reset link is a credential. Supabase **refuses** a `redirect_to` that isn't on this list and falls back to the project Site URL, which drops the user on the Library's login gate holding a fragment nothing reads — so a missing entry presents as a broken reset rather than as a misconfiguration. Nothing in code can read that list, which is why `__tests__/appUrl.test.ts` pins both strings: if the route is ever renamed, the dashboard is right about what Supabase will accept and `RESET_PASSWORD_PATH` is what has to move to match. See Feature specs §1.

**"Confirm email" is OFF on the live project** (Authentication → Sign In / Providers) — read off the
dashboard 2026-12-11 and written down here because **nothing in the repo recorded it and two
features turn on it**. `src/account/accountRepository.ts`'s `signUpWithEmail` reads
`needsConfirmation` off each response rather than assuming, which is correct and stays — but it
means a reader cannot tell from the code which way the project is set, and the two behaviours are
very different: with it **on**, `signUp` returns no session and the account is inert until a link is
clicked, and `updateUser({ email })` parks the new address in `new_email` until confirmed. With it
**off**, as it is, both take effect immediately. **Plan 84's email change is only deliverable
because it is off** — the address a MAL-created account starts with is at
`mal-users.animetracker.app`, a domain this project does not own, so a confirmation mail could never
arrive and a pending change would never complete. It is a dashboard-only setting, like "Allow
anonymous sign-ins" and the Redirect URLs list above, that no migration, secret or `EXPO_PUBLIC_`
var can set — **and it is project-level, so turning it on would also make every ordinary sign-up
wait for a mail.** Re-read it from the dashboard rather than trusting this line if a sign-up or an
email change ever behaves unexpectedly.

**`GROQ_API_KEY` is a Supabase Edge Function secret too** (plan 1 step 6, set the same way as the
two above) — **two functions read it**, each with its own `Deno.env.get('GROQ_API_KEY')`:
`supabase/functions/taste-profile` and `supabase/functions/taste-candidates`. The account it belongs to must have
**Zero Data Retention enabled** in Groq's Data Controls — specifically the **Inference APIs ZDR**
toggle, which is the one covering chat completions (the only endpoint this app calls), or **Global
ZDR**, which covers it and everything else. **ZDR is the whole of the compliance argument** — the provider retains nothing to take down. Two things this paragraph used to claim were wrong (that §3(e) is a 24-hour retention cap, and that our own database sitting between MAL and Groq matters); both corrections are in `docs/history/claude-md-archive.md`, read off `docs/research/mal-api-agreement.md`. Groq's Services Agreement §4.2 separately bars training on inputs or outputs. **No MAL API response may ever reach the model** — on **§3(c)** (keep MAL Content confidential and secure) and **§4(f)** (do not make API-obtained user personal information available to third parties), **not §3(a)(vii)**, which bars combining *the API* with unauthorized software and would equally bar Supabase, Expo and Render. **Both** send title strings
read from our database and nothing else, and `__tests__/tasteProfileFunction.test.ts` and
`__tests__/tasteCandidatesFunction.test.ts` each assert that their own function imports no MAL
helper; keep it that way. **Naming only `taste-profile` here — as this paragraph did until
2026-12-16 — contradicted `CLAUDE.md`'s Conventions**, which has always named both as the
model-touching functions, and left a session reading only this file believing `taste-candidates`
never calls the model: precisely the belief that convention exists to prevent.

`app.json` — the `scheme` field is the **native** OAuth redirect scheme (`animetracker://`, same value the Kotlin app's intent-filter used). `expo-web-browser` + `expo-linking` read this automatically to catch the *final* redirect back from `mal-oauth-callback` on iOS/Android (see `SPECS.md` §1) — there's no manifest/intent-filter to hand-write like the old `AuthRedirectActivity`. Web doesn't use this scheme at all — `malLinkRepository.web.ts` catches the same redirect via a `postMessage` from a popup instead (see Tech stack's Auth bullet). MAL itself only ever needs the Edge Function's URL registered, never this scheme.

`.gitignore` must cover (already set up by the Phase 1 rewrite): `node_modules/`, `.expo/`, `.env`, `/ios`, `/android` (Expo's prebuild-generated native projects), `*.keystore`/`*.jks`/`*.p8`/`*.p12`/`*.mobileprovision`.

---

