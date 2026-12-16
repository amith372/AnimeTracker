# prd/87 — the two documents no test can reach

**Round forty-nine's pick, written 2026-12-15. SIGNED OFF 2026-12-16, all seven questions.**

**q1 was asked ALONE first, as the step-0 gate requires, and answered (a):** the facts are held by a
machine-readable secrets table in `docs/setup.md` **and a test that reads it** — not by a test that
parses prose, and not by the next session's diligence. The other six were then taken **as
recommended**: **q2** one file, `__tests__/setupPointers.test.ts`, two `describe`s; **q3** yes, the
three platform-injected Supabase vars are listed and marked as such, so there is **no exemption list
at all** and criterion 1's tree→document direction has no hole; **q4** yes, the `docs/layout.md` arm
asserts the tree→document direction too, **and a red the day someone adds `src/anything/` is correct
rather than noise**; **q5** the corrections land first, in their own commit, then the test; **q6** no
`SPECS.md` §6 sentence for `CRON_SECRET`; **q7** check `CF`, two commands and one read.

**So `CF` is spent unconditionally.** The only clause that would have returned the letter was q1 (c),
and it was not taken. **No new dependency, no Edge Function touched, no migration, no screen changed,
and no domain logic moved.**

> ## ⚠️ THIS PRD HAS NO ENTRY IN "WHAT IS STILL OWED", AND THAT IS THE POINT
>
> Every round since forty-one took its candidate from that register. **This one was found by
> measuring a document instead**, in the same sitting that repaired `docs/layout.md` — the eleventh
> non-code sitting running, after the `# Plan` sweep came back empty for the eleventh time.
>
> **The structural fact, measured 2026-12-15.** `CLAUDE.md`'s "The four documents this file points
> at" table names five reading destinations. **Three carry a mechanical guard** — `SPECS.md` has
> `__tests__/specsPointers.test.ts`, `docs/agents/` has `agentPointers.test.ts`, `docs/research/`
> has `vendorFacts.test.ts`. **Two carry none**: `docs/layout.md` and `docs/setup.md`.
>
> ⚠️ **Plan 83 recorded this on 2026-12-11 as a grep over `__tests__/` returning nothing,
> and that grep no longer returns nothing — it returns one hit, which makes the case STRONGER
> rather than weaker.** `__tests__/malAccountPassword.test.ts`:82 cites `docs/setup.md` as its
> authority for an edge case — *"'Confirm email' is off on this project (docs/setup.md), so
> `pending` is always…"*. It does not assert anything **about** the document; it **depends on** a
> claim the document is the only record of. **So a test's own correctness now rests on an unguarded
> document, which is the opposite of a guard.** (That file landed with plan 84 on 2026-12-11, the
> same day plan 83 measured the grep as empty — the third thing this sitting met that went stale
> inside a day.)
>
> **And both were wrong when checked.** `docs/layout.md` was wrong in seven places and **was
> repaired in the sitting that wrote this file** — it carried a `src/context/` that does not exist,
> no `app/(tabs)/` group at all (so three of its six screen paths did not resolve), six missing
> routes including `s/[slug].tsx`, four missing `src/` directories, a `__tests__/` claim of a 1:1
> mirror where there are 120 test files to 39 domain modules, and the wrong root provider. It had
> been stale for five days with 1,943 tests green.
>
> **`docs/setup.md` is wrong in four places and is NOT repaired — this plan is where that happens**,
> because unlike the map it is a compliance-adjacent document and its errors are all about secrets.

## Problem

`docs/setup.md` is the document `CLAUDE.md` marks ⚠️ *"read before touching any of them"* and calls
**"the one a session is most likely to skip and most likely to need"**. Its stated job is to hold
"facts that no code can check and that a session cannot derive: which secrets are Edge Function
secrets rather than `EXPO_PUBLIC_` vars".

**Four of those facts are wrong, measured against the tree on 2026-12-15, and all four are the same
shape: the document names fewer readers of a secret than the tree has.**

1. **`MAL_CLIENT_ID` — "Only `supabase/functions/_shared/malAuth.ts` reads it".** Two files do:
   `_shared/malAuth.ts`:12 and **`_shared/malProxy.ts`:10**, each its own `Deno.env.get('MAL_CLIENT_ID')`.
   This is the sentence attached to **guardrail #1**.
2. **`GROQ_API_KEY` — "only `supabase/functions/taste-profile` reads it".** Two functions do:
   `taste-profile/index.ts`:214 and **`taste-candidates/index.ts`:178**. `CLAUDE.md`'s own
   Conventions already names **both** as the model-touching functions, so the two documents
   disagree — and the paragraph this sentence sits in is the repo's whole ZDR compliance argument.
3. **`SITE_URL` — "`mal-oauth-callback` reads it".** Two functions do: `mal-oauth-callback`:26 and
   **`mal-oauth-start`:52**.
4. **`CRON_SECRET` is absent from the document entirely.** It is a real Edge Function secret, set by
   `supabase secrets set CRON_SECRET=…`, read at `mal-monthly-sync/index.ts`:63 and compared at
   :462, and it is what authenticates the cron path of the monthly sync. **Its only documentation
   anywhere is a comment inside `20260808000000_monthly_sync_cron.sql`:7** — not a place a session
   setting up secrets looks. A document whose job is the list of Edge Function secrets is missing
   one of the four.

**✅ Guardrail #1 is INTACT and this plan does not touch it.** Every `MAL_CLIENT_ID` mention in
`src/` is a comment (`syncResult.ts`:6, `EntryImageRepository.ts`:27, both about what a revoked
client id looked like); **no client file reads any of these four secrets**, verified by grepping
every `Deno.env.get` in the repo. The defect is documentary, not a leak.

**Why the shape matters more than any one sentence.** All four errors understate, and three take the
"only X reads it" form. That is the exact sentence a session trusts when deciding *where a secret may
be used* — and a document that undercounts readers makes a second reader look like a violation and a
third look like the first. The `GROQ_API_KEY` one is the sharpest: a session reading only this file
would believe `taste-candidates` never calls the model, which is precisely the belief the
no-MAL-response-reaches-the-model convention exists to prevent.

**And nothing will catch the next one.** Every error here is invisible to the suite, the typechecker
and the linter. The same class was measured three times in eight days — the `SPECS.md` drift
(2026-12-13, mutation-tested green), the `deleted_at` sentences (2026-12-14, six of them), the
unbounded-preamble comments (2026-12-14) — and each time the finding was that **no test reads the
content of a sentence**. The three guarded documents in that table got their guards for this reason.
These two are the two that did not.

## Success criteria

1. **Every secret read anywhere in `supabase/functions/` is named in `docs/setup.md`, and every
   file that reads it is named.** Measured by grep, not by reading: the set of
   `Deno.env.get('<NAME>')` call sites in `supabase/functions/` and the set the document names agree
   exactly, in both directions.
2. **The four defects above are corrected**, and the `GROQ_API_KEY` paragraph no longer disagrees
   with `CLAUDE.md`'s Conventions about which functions reach the model.
3. **`CRON_SECRET` is documented where secrets are documented** — what it is, that it is
   dashboard-set, what reads it, and what breaks if it is unset (`isCronCall` returns false for
   every call, so the scheduled sweep authenticates as nothing).
4. **Under q1 (a) or (b): a test fails when any of the four defects is reintroduced, one at a
   time.** Four mutations, run and recorded in the test's own header, with the survivors named if
   any.
5. **The suite's counts move only by the test added** — no existing test edited, no source file
   touched. `npx tsc --noEmit` clean.
6. **No secret VALUE enters any document or test.** The names are public; the values are not. A test
   that reads `docs/setup.md` must assert over names and paths only, and must not read `.env`.

## Scope

**In:**
- The four corrections to `docs/setup.md`.
- Under q1 (a): a machine-readable secrets table in `docs/setup.md`, and a new
  `__tests__/setupPointers.test.ts` asserting it against `supabase/functions/` in both directions.
- Under q1 (a)/(b), and subject to q4: a `docs/layout.md` arm in the same test — every path the map
  names exists, and every directory under `app/` and `src/` is named in the map.
- One line in `build_plan.md` and, if a letter is spent, its `CHECKS.md` trail line.

**Out, explicitly:**
- **Any change to a secret's value, location or custody.** This plan documents what is; it does not
  move `MAL_CLIENT_ID`, consolidate the two `Deno.env.get` reads into one module, or alter who holds
  what. The second `MAL_CLIENT_ID` read in `malProxy.ts` may well be worth folding into `malAuth.ts`
  — **it is not folded here**, and that is a candidate for "What is still owed", not a step
  smuggled into a documentation plan.
- **`docs/history/claude-md-archive.md`.** It is the third unguarded destination, and it is
  explicitly without authority (`CLAUDE.md`: "The archive has no authority"), so a test asserting
  its claims would assert a record of what was once believed. Named here so a later round does not
  read its absence as an oversight.
- **The `CLAUDE.md` pointer table itself.** `specsPointers.test.ts` already guards the "Where to
  read" anchors into `SPECS.md`; whether the five-row "four documents" table deserves the same is a
  separate question and a separate plan.
- **Any `EXPO_PUBLIC_` change.** The three vars the document lists are the three in the code,
  verified 2026-12-15 — that half is correct and is left alone except as a test subject.
- **Re-reading any vendor page.** Nothing here turns on what a vendor says; it turns on what this
  repo's own files do.

## Constraints

- **The user cannot run SQL and there is no dev or staging database.** Nothing in this plan needs
  either, which is part of why it is a good one for this machine.
- **A check whose subject is a document is not written** (`CLAUDE.md`). The corrections alone
  therefore hand over **no** check; a check exists only if a test does, and then its subject is the
  test.
- **`docs/setup.md` and `docs/layout.md` are LF**; `build_plan.md` and `CHECKS.md` are CRLF.
  Measure in bytes (`d.count(b'\r\n')` against `d.count(b'\n')`) — `grep -c $'\r'` and `awk` under
  Git Bash both lie about this, each recorded in `build_plan.md`.
- **Comment-only edits to an applied migration are allowed; DDL edits are not.** No migration is
  edited at all here, but `20260808000000_monthly_sync_cron.sql` is the source for `CRON_SECRET` and
  the temptation to "tidy" it should be resisted.
- A concurrent session works this repo. Commit with a pathspec (`git commit --only -- <paths>`); a
  bare `git add` of one's own paths has already caused two collisions.

## Open questions

**q1 — asked ALONE, as a step-0 gate. How are these facts held?** Everything below is written
differently under each answer, so nothing starts before this is answered.

- **(a) A machine-readable secrets table in `docs/setup.md`, and a test that reads it.** One small
  table — secret, kind (Edge Function secret / platform-injected / `EXPO_PUBLIC_`), and the files
  that read it — with the prose left as prose for the *why*. The test parses the table, greps
  `supabase/functions/` for every `Deno.env.get`, and asserts the two sets match both ways.
  **RECOMMENDED.** It is this repo's own split, stated in `CLAUDE.md`: "where a documentation fact
  is worth holding, a test holds it; where no test can, the fact is written once and not
  re-verified." And reading a structured list out of a Markdown document is established practice
  here three times over — `vendorFacts.test.ts` reads `docs/research/README.md`'s index lines,
  `agentPointers.test.ts` reads the two pointer files, `kindDeclaration.test.ts` reads
  `GLOSSARY.md`'s header.
- **(b) No table; the test parses the prose.** Cheaper to the document, dearer to the test: it would
  have to find "reads it" sentences and extract paths from them, and it goes red on a rewording that
  changed no fact. The failure mode is a test that teaches sessions not to improve the prose.
- **(c) No test. The four corrections, and these two documents stay held by sessions.** The honest
  case for it: this is the eleventh non-code sitting, the suite is 120 files, and a test over prose
  is a maintenance surface. **Offered as a live option, not a formality** — but note what it
  concedes: `docs/layout.md` went five days wrong and `docs/setup.md` is wrong in four places *now*,
  both under the regime (c) proposes to continue. Under (c) no letter is spent and `CF` returns.

**q2 — one test file or two?** `docs/setup.md` and `docs/layout.md` are different subjects (secrets
vs. a file map). **Recommendation: one file, `__tests__/setupPointers.test.ts`, two `describe`s** —
the thing being asserted is the same thing (a pointer document agrees with the tree), the existing
guards are each one file per document family, and two near-identical files invite a change to one
and not the other.

**q3 — does the table list the three platform-injected Supabase vars?** `SUPABASE_URL`,
`SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are read in `supabase/functions/` (four, one and
one call sites) but are injected by the platform, not set by hand. If they are not in the table,
criterion 1's tree→document direction needs an exemption list, which is a hole.
**Recommendation: list them, marked platform-injected, and have no exemption list at all.** A
session setting up a fresh project needs to know these are the ones *not* to set, and a document
that says so is better than a test that skips them silently. Six rows total, which is not a burden.

**q4 — does the `docs/layout.md` arm assert the tree→document direction?** Document→tree (every path
named exists) is uncontroversial. The reverse — every directory under `app/` and `src/` is named in
the map — is what would have caught four of today's seven defects, **and it goes red the day someone
adds `src/anything/`**. **Recommendation: yes, assert it, and treat the red as correct.** Adding a
directory and not telling the map is exactly the event the map exists to survive; a one-line edit
clears it. The weaker alternative is to assert only the directories that exist today, which pins
nothing. (Under this answer the arm would have been red on arrival yesterday and is green only
because the map was repaired first — see q5.)

**q5 — do the corrections land before the test, or with it?** The test is red on arrival if the
document is wrong. **Recommendation: corrections first, in their own commit, then the test.** It is
plan 50 step 3's precedent, where one citation had to be fixed out of step order "because the arm
would otherwise have been red on arrival", and it keeps the diff that changes *facts* separate from
the diff that adds a *guard*. It also means (c) is still reachable after step 1.

**q6 — does `CRON_SECRET` also earn a sentence in `SPECS.md` §6?** §6 describes the monthly sync's
dual-mode auth. **Recommendation: no.** §6 already describes the two modes; the secret's *name* and
how it is set are setup facts, not behaviour, and `SPECS.md` holds what the app is. Revisit only if
§6 turns out to describe the cron mode without saying anything authenticates it.

**q7 — what is the check, if there is one?** **Recommendation: `CF`, two commands and one read** —
`npx jest __tests__/setupPointers.test.ts` green, `npx tsc --noEmit` clean, and the user reads the
corrected secrets table against nothing but its own claim that it is complete. Under q1 (c), no
letter.

## Edge cases

1. **A secret read inside a comment, not code.** `src/domain/syncResult.ts`:6 and
   `EntryImageRepository.ts`:27 both name `MAL_CLIENT_ID` in prose. The grep must match the call
   form (`Deno.env.get('NAME')`), not the bare name, or every comment becomes a reader. This is the
   case that would make the test wrong in the most confusing direction — reporting a client file as
   holding a secret.
2. **A secret read through a re-export.** `mal-oauth-start`:7 imports `MAL_CLIENT_ID` from
   `_shared/malAuth.ts` rather than reading the environment. It is a *user* of the secret but not a
   *reader* of the variable. The table must pick one meaning and say which; **recommendation: the
   env read**, because the question the document answers is "where must this be set", and name the
   import chain in prose if it helps.
3. **A function added with a new secret.** The tree→document direction turns red, which is the
   intended behaviour and should be stated in the test's header so the next session fixes the
   document rather than the test.
4. **A secret removed from the code but left in the table.** The document→tree direction catches it.
   Both directions are needed; one alone passes half the failures.
5. **`.env` must never be read by the test.** The three `EXPO_PUBLIC_` names come from `src/`/`app/`
   source, never from the file that holds their values. A test that reads `.env` to check the
   document would put a value one `expect` away from a failure message.
6. **The table and the prose disagree after a later edit.** The table is the asserted copy; if the
   prose contradicts it, the prose is what is wrong. Say so in the document, once.
7. **`docs/layout.md`'s illustrative lists.** The map names 11 of 24 repository modules on purpose
   and says so. The document→tree direction must assert that named paths exist, **never** that
   every file is named — the latter would turn a map into a manifest and make it useless.

## Implementation plan

**Step 0 — the gate.** Ask q1 alone. Nothing below is written until it is answered; under (c) only
step 1 runs and the plan closes there.

**Step 1 — the four corrections to `docs/setup.md`** (lands under every answer to q1, including
(c)). `MAL_CLIENT_ID` names both readers; `GROQ_API_KEY` names both functions and stops
contradicting `CLAUDE.md`'s Conventions; `SITE_URL` names both; `CRON_SECRET` gets a paragraph —
dashboard-set, read by `mal-monthly-sync`, and unset means `isCronCall` is false for every call.
State explicitly that no client file reads any of them, so a reader does not take the second reader
for a leak. **One commit, LF preserved, measured in bytes.**

**Step 2 — the secrets table** (q1 (a) only). Six rows per q3, placed above the prose it summarizes,
with one sentence saying the table is the asserted copy (edge case 6).

**Step 3 — `__tests__/setupPointers.test.ts`, the setup arm** (q1 (a)/(b)). Parse the table; grep
`supabase/functions/` for `Deno.env.get('<NAME>')` call sites; assert both directions. **Derive the
expected sets on paper first** — four Edge Function secrets, two platform-injected plus one
service-role, and the reader counts measured above — then write the test, never the reverse.

**Step 4 — the `docs/layout.md` arm** (q4 (yes)). Every path the map names resolves; every directory
under `app/` and `src/` is named. The second half is the one that matters.

**Step 5 — the mutations.** Reintroduce each of the four defects separately and record in the test's
header which assertion caught it, naming any survivor. A header claiming a test would catch
something is worth exactly what the run showed — `build_plan.md`'s standing bar, applied to a
sentence rather than a figure.

**Step 6 — bookkeeping.** `build_plan.md` compressed to one line with its date; `CHECKS.md` gets
`CF`'s body if a letter was spent, or the letter goes back if not.
