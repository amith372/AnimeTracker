# PRD 36 — The comments that cite deleted code

> ## SIGNED OFF 2026-11-18 — all seven, and **the census missed a site**
>
> Part of the "sign off all" sitting. **q5 was answered by doing the reading it demands** — this
> PRD says its sign-off "cannot skip" reading `SPECS.md` §1, and that read is what settled both
> markerless citations and turned up an eighth Class C site.
>
> **q1** all three classes, in the order A, B, C. **q2** rule 1 — "name it as gone": a citation to a
> path that does not exist is allowed only where the same sentence marks it deleted, replaced or
> historical, with rule 4 ("describe, don't cite") as the preferred style for new comments.
> **q3** option 1 — a new arm on `specsPointers.test.ts`. **q4** option 1 — a vendor marker (package
> name plus version beside the path), **sharing one implementation with q2**, since both are "a
> marker near the path". **q6** option 3 — `accountRepository.ts`:167's `useIsGuest` contradiction
> gets its own commit; the header rides along. **q7** option 4 — the user's read of the Class C sites
> **and** the re-run sweep, with q2's rule written into `CLAUDE.md`'s Conventions in the same commit.
>
> **q5 — option 3 for both, decided by reading `SPECS.md` §1 rather than by argument.**
> `malLinkRepository.web.ts`:35 cites "the plan doc's open question": §1 **does** document the popup
> decision and its same-tab fallback in full, but **frames it as settled, not open** — so the
> sentence keeps its substance and the citation goes. `mal-oauth-start/index.ts`:14 cites "the plan
> doc's open risk" about MAL's app-registration limits: **`SPECS.md` has 221 lines and not one of
> them mentions a registration limit by any spelling**, so that citation goes too and the warning
> sentence stands on its own. Neither comment loses anything a reader could use. **Option 2 — writing
> new spec text to justify a comment — was not taken**, as the PRD asks.
>
> ### Class C is 7 sites, not 6 — found by this sign-off
>
> **`src/account/malLinkRepository.web.ts`:33-34 says the flow "resolves once `mal-oauth-callback`'s
> web HTML posts its result back". There is no such HTML.** That function's own header says
> "Deliberately not HTML" and it returns `new Response(null, { status: 302, … })`;
> `app/oauth-complete.tsx` is what calls `window.opener.postMessage`. `SPECS.md` §1 records why — the
> Edge Function gateway downgrades the `Content-Type` of an HTML-ish response and injects a sandbox
> CSP, so a `<script>` served from `*.supabase.co` can never run, and the design was changed.
> **This is textbook Class C** — a false present-tense claim about a replaced architecture — and the
> PRD's table lists **line 35** of this very file for its dangling citation while missing the false
> claim **two lines above it**. The user folded it in: **Class C goes from 6 to 7**, and it is fixed
> in the same pass as q5's citation, being in the same sentence's neighbourhood.
>
> **Worth keeping about the census itself:** it was produced by grepping for *citations*, and this
> site has no path in it at all — the claim is prose. That is the same blind spot q2's rule has by
> construction, which is why criterion 3's floor and q7's human read are the things carrying it.


**Plan 50. Written 2026-11-16 by round twenty-two of the asking. NOT SIGNED OFF — seven questions,
each with a recommendation. q1 is to be asked and answered alone, before the other six are put at
all, because q1's answer is what the other six cost.**

| | answer |
|---|---|
| **Q1** which of the three classes is in scope at all | open — **ask this one alone** |
| **Q2** the rule that separates correct history from a false claim | open |
| **Q3** where the enforcement lives — a new arm on `specsPointers.test.ts`, or its own file | open |
| **Q4** how the one legitimate non-repo path is excluded without a hole | open |
| **Q5** what "the plan doc's §N" becomes, given `PLAN.md` no longer holds a §1 | open |
| **Q6** `accountRepository.ts`'s two stale paragraphs — one commit or two | open |
| **Q7** what the check is, given nothing a user can see changes | open |

**Round twenty-two's pick, and the user chose it over the two inherited candidates** — a third
`EntryKind` and the `kind` collision. **It is a candidate this round brought, not one it
inherited** — the fifth round running, which `build_plan.md` now records as the expected shape of a
round rather than a run of luck.

**What makes it worth a PRD rather than a fix.** A fix needs no PRD, and if this were "correct 12
wrong paths" it would be a fix. It is not. The 12 wrong paths are the *small* half; the large half
is **seven comments pointing at sections of a document that no longer has them**, and the decision
in the middle is a rule nobody has written down: **which mentions of a deleted module are correct
history and which are false claims.** Eight SQLite mentions are correct and valuable, four are
false, and the difference is not in the path — it is in the tense. No mechanical rule separates
those two sets, which is why the enforcement question (q3, q4) is a real one and not a formality.

---

## Problem

**`CLAUDE.md` states the warrant in its own first section**, and it is unusually direct for a
convention: *"Every non-trivial function should have a short comment explaining what it does and
why — that convention exists specifically to support that goal, so keep following it."* The goal is
the one the whole React Native rewrite exists for: **"so the person building it can read and explain
the code themselves."** The Conventions section repeats it — *"enough that reading a file
top-to-bottom explains its purpose without asking."*

**A comment that cites a deleted module fails that test in the one way a missing comment does
not.** A missing comment makes you read the code. A comment naming `src/auth/authRepository.ts`
sends you to read a file that is not there, and the failure is silent: nothing typechecks it,
nothing greps it, and the comment still reads plausibly. This is the identical hazard
`__tests__/specsPointers.test.ts` was written for, in its own words — *"the table still reads
plausibly, and `grep` just returns nothing"* — and the reason that test exists is the standing
lesson `build_plan.md` records about 19 source comments citing `prd/5` and `prd/6` by path.

### Class A — seven comments cite sections of a document that no longer has them

**This is the half neither the carried entries nor my own candidate description named, and it is the
worst of the three.**

`PLAN.md` is today, by its own first line, *"Phase 12 history (async SQLite driver, web build,
direct-Postgres cutover) + Phase 13 backlog"*. Its headings are Phase 12a, Phase 12b, Phase 12,
"Still open", Phase 13 and four subheadings. **It has no §1 and no §4**, and nothing that could be
read as one. Plan 2 (2026-11-08) moved the auth design to `SPECS.md` §1 and Discover to `SPECS.md`
§4, where they are at `SPECS.md`:140 and `SPECS.md`:168.

Seven comments still send a reader to the plan doc for them:

| site | what it says | where the content is |
|---|---|---|
| `src/account/malLinkRepository.ts`:2 | "see the plan doc's §1" | `SPECS.md` §1 |
| `src/account/malLinkRepository.web.ts`:35 | "plan doc's open question" | — (see q5) |
| `src/repositories/ImportRepository.ts`:10 | "see the plan doc's §4" | `SPECS.md` §4 |
| `supabase/functions/mal-oauth-callback/index.ts`:9 | "the plan doc's §1 for why tokens never travel in a redirect URL" | `SPECS.md` §1 |
| `supabase/functions/mal-oauth-start/index.ts`:3 | "the plan doc's §1 for why both share this one function" | `SPECS.md` §1 |
| `supabase/functions/mal-oauth-start/index.ts`:14 | "the plan doc's open risk" | — (see q5) |
| `supabase/functions/mal-session-exchange/index.ts`:3 | "the plan doc's §1 for why" | `SPECS.md` §1 |

**Why the existing test does not catch these, which is the finding.** `specsPointers.test.ts` has an
arm that bans a source comment citing a `CLAUDE.md` section number, and it works — run against the
tree today it finds **zero** offenders, and it correctly declines to flag
`src/domain/displayName.ts`:6, where *"`CLAUDE.md` guardrail #6 puts inside MAL §3(c)'s scope"* puts
a `§` near `CLAUDE.md` while the `§` belongs to the agreement. That arm was written carefully.

**But all seven of these say "the plan doc" and name no file at all**, so neither arm of the test can
see them. They are a prose reference to a document by nickname. The protection the test offers is
real and these slipped under it because they never spell the filename — and **`CLAUDE.md` itself
uses the same nickname** ("the standing plan doc", twice, in Phase 7+ and Non-goals), so the habit is
not an accident and will recur.

**One discrepancy worth recording, since both numbers are written down as facts.** `CLAUDE.md`'s
"Where to read" section says *"All 34 citations were re-pointed in the same commit that moved the
text"*; `specsPointers.test.ts`'s own header comment says *"All 47 existing citations were
re-pointed"*. The tree today holds **28** `SPECS.md §N` citations in source. At most one of 34 and 47
can have been right, and neither matches today's count — which is expected (citations are added and
removed), but it means **neither number should be cited again as the count.** Delete both or replace
them with the test.

### Class B — twelve source-path citations name a file that does not exist

Measured, not estimated: **527 distinct `src/` `app/` `supabase/` `__tests__/` path citations live in
comments** across the `.ts`/`.tsx` tree. **Twelve name a path that is not there.** The triage is what
makes this a decision:

**B1 — two were never right, and point at files that exist under a different path (2):**
- `src/repositories/SynopsisRepository.ts`:2 — says `src/app/series/preview.tsx`. The file is
  `app/series/preview.tsx`; there has never been an `src/app/`.
- `src/domain/seriesGrouping.ts`:5 — says *"The real MAL DTO (src/api/dto.ts)"*. `src/api/` holds
  `concurrency.ts`, `edgeFunctions.ts` and `malDataApi.ts`. There has never been a `dto.ts`.

These two are the cheapest and least arguable in the whole PRD: a reader following either one finds
nothing, and the right target exists and is one word away.

**B2 — four name a module Phase 8 or Phase 12 deleted, in the present tense (4 citations, 3 files):**
- `supabase/functions/_shared/pkce.ts`:1 — *"Deno port of src/domain/pkce.ts's generation logic —
  same charset/lengths, so the two stay behaviorally identical"*. There is no `src/domain/pkce.ts`,
  and no PKCE code anywhere in `src/` or `app/`. **"The two stay identical" is a claim about a pair
  of files, one of which does not exist** — and it is load-bearing, because `SPECS.md` §1's `plain`
  quirk is exactly the thing someone would want to compare.
- `supabase/functions/_shared/malProxy.ts`:1 — *"Deno port of src/api/authFetch.ts's request
  plumbing"*, then *"see the old malGet's fallback"*. Both gone.
- `supabase/functions/_shared/malAuth.ts`:2 — *"the Deno equivalent of src/api/malAuthApi.ts +
  src/auth/authRepository.ts's getValidAccessToken"*. Two dead paths in one line.

**B3 — five name a deleted module and say so (5 citations, 2 files). These are correct and must not
be touched:**
- `src/account/malLinkRepository.ts`:5 — *"the old, **now-deleted** src/auth/authRepository.ts's
  login()"*. Exemplary: it names what is gone, says it is gone, and explains what survived of it.
- `src/repositories/realtime.ts`:2, :6, :16 — three mentions of `src/sync/pull.ts`, framed as *"the
  direct-Postgres-cutover replacement for"*, *"copied verbatim from … live-verified from Phase 10"*
  and *"same role src/sync/pull.ts's 60s poll played"*. The last two are past-tense and the first
  says the mirror is gone. **:6 and :16 do not say the file is deleted**, which is the only arguable
  thing here and is q2's territory.

**B4 — one is correct as written and a mechanical check must not flag it (1):**
- `__tests__/apiCacheWriteIssued.test.ts`:6 — *"it issues its `fetch` inside `then()`
  (postgrest-js 2.112.2, `src/PostgrestBuilder.ts`)"*. That is **postgrest-js's own internal path at
  a pinned version**, and it is the citation that makes the bug report checkable. It is not a repo
  path and it is not wrong. **A path-existence test flags it**, which is q4.

### Class C — four comments state, in the present tense, that this app writes to SQLite

Phase 12 deleted local SQLite and the Phase 9/10 sync engine entirely — ~2,000 lines — on
2026-08-12. `CLAUDE.md` is emphatic that there is no local database and no offline support, and that
the persisted read cache *"is not offline support, and the distinction is load-bearing."*

**Twelve comments in the tree mention SQLite or Drizzle. Eight are correct history and valuable.**
`AnimeRepository.ts`:1 *"same role as the old SQLite-backed"*, :5 *"instead of Drizzle's
useLiveQuery"*, :58 *"Unlike the old SQLite version this can genuinely be 'loading'"*;
`queryClient.ts`:2–3; `seriesMapping.ts`:3, :57, :80; `apiCache.ts`:3; `supabaseClient.ts`:2;
`app/(tabs)/index.tsx`:370; `app/_layout.tsx`:78; `mal-monthly-sync/index.ts`:81. Every one of those
earns its keep: it tells you what changed and why the current shape is what it is. **Deleting them
would be a regression**, and that is the trap in this class.

**Four are false statements about how the app works today:**

1. **`app/series/[id].tsx`:4 — the Detail screen's file header, and the worst of the four.**
   *"All writes go straight to SQLite, which useSeries() picks back up reactively — no local
   component state holds the 'source of truth,' same principle as the old Compose screen watching
   Room's Flow."* Writes now go to an **optimistic TanStack Query cache update, then Postgres, with
   a rollback on failure**. The architectural *principle* the sentence asserts survived the cutover;
   the mechanism it names did not, and the rollback it omits is the thing a reader most needs to know
   before touching a write on that screen. This is the file header of the screen `SPECS.md` calls
   tap-to-mark.
2. **`src/repositories/MalPushRepository.ts`:3** — *"Everything else in this app reads from MAL and
   writes only to SQLite; this is a separate, explicit, user-confirmed action."* The contrast the
   sentence draws — push is the one write path *out* — is still exactly right and is `SPECS.md` §8.
   Its second term is wrong.
3. **`src/domain/reconcileSeries.ts`:17** — *"One grouped show on the reconcile checklist, before
   it's written to SQLite."*
4. **`src/domain/types.ts`:3** — *"as TypeScript string-literal unions, since that's what maps
   cleanly onto SQLite TEXT columns without a separate serialization step."* A **rationale** rather
   than a behaviour claim: the unions are still string literals and still map cleanly, now onto
   Postgres text columns. Weakest of the four, and the one most arguably left alone.

### Class C also holds the only contradiction inside a single package

**`src/account/accountRepository.ts` has two stale paragraphs, and the second is the sharpest single
site in this PRD.**

**:167, the doc comment on `useAccountSession`:**

> *Reactive account session state, unlike **src/auth's useIsLoggedIn/useIsGuest** (which only check
> once on mount, **since SecureStore has no change-notification API**)*

Three things wrong in one sentence:
- `src/auth/` was deleted in Phase 8. `CLAUDE.md` says so in as many words.
- **`useIsLoggedIn` exists nowhere in the repo.**
- **`useIsGuest` does exist** — `src/account/guestMode.ts`:34 — and **`guestMode.ts`:32 says the
  opposite of this comment about it**: *"fully reactive, since it just reads useAccountSession's own
  session state."* So one package contains two comments about the same live hook, one calling it
  reactive and one calling it not, with the non-reactive claim resting on a storage API this app
  stopped using (`supabaseClient.ts`:16 records the AsyncStorage decision and why).

**:2, the file header:**

> *alongside MAL login (**src/auth/authRepository.ts**) and guest mode. **An app account gets sync
> once Phase 9/10 land**; it has no MAL data of its own until the user optionally links MAL later*

A dead path, plus a promise about **Phases 9 and 10, which Phase 12 superseded outright** —
`build_plan.md` keeps them as two numbered lines only because later phases cite them. "Gets sync
once Phase 9/10 land" describes a future that was cancelled; what an app account actually gets is
direct Postgres reads and writes, which it has had since 2026-08-12.

**This pair is the argument for the whole PRD in miniature:** a reader checking whether `useIsGuest`
is safe to call in a render finds two authoritative comments disagreeing, and resolves it by reading
the implementation — which is the cost the convention exists to avoid.

---

## Success criteria

1. **Every source-path citation in a comment either resolves to a file that exists, or is marked as
   historical by the rule q2 settles.** Measured by the test q3 places, run against the whole tree:
   `src/`, `app/`, `supabase/`, `__tests__/`.
2. **No comment sends a reader to "the plan doc" for a section `PLAN.md` does not have.** All seven
   Class A sites either cite `SPECS.md §N` or cite `PLAN.md` by name for something it holds.
3. **No comment states that this app writes to, reads from, or stores data in SQLite.** The eight
   correct historical mentions survive unchanged — criterion 3 fails if the count of SQLite mentions
   drops below eight.
4. **`useIsGuest` is described the same way in both files that describe it.**
5. **The test fails on each of the defects this PRD names, one at a time.** Mutation-checked the way
   plan 46's `imagePayload.test.ts` was: re-introduce each class of defect separately and confirm it
   fails its own assertion **and no other**.
6. **Zero behaviour change.** `npx jest` and `npx tsc --noEmit` both clean, and no `.ts`/`.tsx`
   statement outside a comment is touched — a reviewable property, since the diff should be comments
   and one new test file.

Criterion 3's floor is deliberate and is the one that keeps this from becoming a deletion sweep.

---

## Scope

**In:**
- The 12 Class B path citations, triaged as above.
- The 7 Class A "plan doc" citations.
- The 4 Class C false SQLite claims, plus `accountRepository.ts`'s two stale paragraphs.
- One test, placed by q3, enforcing what q2's rule makes mechanical.

**Explicitly out:**
- **The eight correct SQLite/Drizzle mentions.** Not touched. Criterion 3 pins them.
- **`__tests__/apiCacheWriteIssued.test.ts`:6.** Correct as written; q4 is about not breaking it.
- ~~**`design_review.md`'s four citations to moved sections.**~~ **RESOLVED 2026-11-27 BY
  DELETION, not by repair** — the file's plan 27 step 6 condition was met (plan 28 built, the
  gate empty) and it is now `git show cd147a8:design_review.md`. **This item is out of plan 50's scope now**;
  the rest of the plan is untouched. A separate carried entry in
  `build_plan.md`, in a vendored review document rather than source, and plan 27 step 6 may delete
  the file outright. Taking it here would couple this plan to that condition.
- **Any renaming, any behaviour change, any function signature.** In particular **not** the `kind`
  collision and **not** a third `EntryKind` — the two candidates the user chose this one over.
- **Prose in `CLAUDE.md`, `SPECS.md`, `build_plan.md`, `GLOSSARY.md`, `DESIGN.md`.** Two exceptions,
  both bookkeeping and both inside q5/q7's answers: the "34 citations" line in `CLAUDE.md` and this
  plan's own line in `build_plan.md`.
- **A comment-coverage rule** ("every exported function must have a doc comment"). Tempting next to
  this work and a different, much larger decision.

---

## Constraints

- **`specsPointers.test.ts` already holds the walker this needs.** Its `citableSourceFiles()` walks
  `src`, `app`, `supabase` and `__tests__` for `.ts`/`.tsx`/`.sql`, skipping `node_modules`, and
  returns `[path, body]` pairs. A source-path arm is a filter over a list that already exists — this
  is most of why q3's "new arm" option is cheap.
- **A test that bans a pattern has to name the pattern it bans**, so it will contain dead paths as
  string literals and must exempt itself. `specsPointers.test.ts` already makes that carve-out
  explicitly, citing `sectionLabel.test.ts` as precedent. Reuse the precedent, do not invent a shape.
- **The repo has five tests of this kind already** — `specsPointers`, `agentPointers`, `vendorFacts`,
  `sectionLabel`, `noLibraryWipe` — so "a test that reads the tree as text" is an established
  pattern here, not a novelty.
- **No figure in the test may be read off the implementation.** Standing rule. The 527/12/8/4 counts
  in this PRD were derived by grep over the tree and are reproducible; any count a test asserts has
  to be derived the same way and stated in its comment.
- **`CLAUDE.md`'s "cite `SPECS.md`, not `CLAUDE.md`" rule is the governing convention** and this plan
  extends it rather than amending it. The extension — *cite a file that exists, or say the thing is
  gone* — needs writing down somewhere, which is part of q7.

---

## Edge cases

- **A path citation inside a string literal, not a comment.** The test reads whole file bodies, so
  it cannot tell a comment from a string. `persistedQueries.ts` and the Edge Functions hold path-like
  strings. Checked: none of the 527 matches is a live path-shaped string literal that would fail, but
  a future one would, and the test's comment must say what to do about it rather than leaving the
  next person to loosen the regex.
- **A citation to a file in a directory `.gitignore`s** — `/android`, `/ios`, `node_modules/`. These
  resolve on this machine and not on a fresh clone, so an existence check is machine-dependent for
  them. None exists today; the rule q2 sets should exclude them from the check rather than let the
  test pass only here.
- **A citation to a migration by filename.** `supabase/migrations/` files are dated and are
  occasionally renamed by the CLI's repair. Six comments cite "the Phase 8 migration" by description
  rather than filename, which is the safe form and should stay that way.
- **A deleted file that comes back.** `src/auth/` could in principle return under a different design.
  The rule must key on *existence*, not on a blocklist of names that were once deleted.
- **A comment correct about a *past* path and wrong about tense**, which is `realtime.ts`:6 and :16
  exactly. q2 decides whether those two are offenders or exemplars.

---

## Open questions

### Q1 — Which of the three classes is in scope? **Ask this one alone.**

The three are separable and cost very different amounts. A: 7 sites, each a one-token change
(`the plan doc's §1` → `SPECS.md §1`), two of which need a decision first. B: 12 sites, of which 5
are already correct. C: 6 sites, every one a rewritten sentence with judgment in it, and **no test
can reach any of them** — a false present-tense claim about a deleted architecture is not a pattern.

**Why this is asked alone, per plan 46's lesson** (*when one question's answer changes what another
question costs, ask them in separate rounds, dependency first*): if C is out, then q2's rule reduces
to path-existence, q3 and q4 become a 20-line arm on an existing test, q6 disappears, and the plan is
two steps. If C is in, q2 is a judgment the test cannot enforce, criterion 3's floor becomes
load-bearing, and the plan is four steps. **Asking all seven at once would produce a rule written to
fit whichever classes happened to be chosen** — the same failure the 512px/RGB-PNG ordering caught in
plan 46, where a criterion would have been quietly relaxed to fit an answer.

**Recommendation: all three, in the order A, B, C.** A is the largest reader-facing cost and the
cheapest to fix. B is the only one a test can hold. C is the one that contains an actual
contradiction between two live comments. Doing A and B without C leaves the Detail screen's header
claiming the app writes to SQLite, which is the single most misleading sentence found.

### Q2 — What is the rule that separates correct history from a false claim?

Eight SQLite mentions are right and four are wrong; three `src/sync/pull.ts` mentions are arguably
right and five dead-path citations are wrong. The difference is **tense plus an explicit marker**,
and it has never been written down. Four candidate rules:

1. **"Name it as gone."** A comment may cite a path that does not exist only if the same sentence
   says it is deleted, replaced or historical — `malLinkRepository.ts`:5's *"the old, now-deleted"*
   is the model. Mechanical enough to test: the citation must sit near one of a small set of
   markers.
2. **"Past tense is enough."** `realtime.ts`:16's *"same role src/sync/pull.ts's 60s poll played"*
   passes without a marker. Cheaper, and not mechanically checkable — tense is not a regex.
3. **"No dead paths at all."** Every citation resolves or goes. Trivially testable, and it would
   delete `realtime.ts`'s three mentions, which are the best comments in that file.
4. **"Describe, don't cite."** Dead modules are referred to by description ("the old per-device token
   store") and never by path, the way six comments already cite "the Phase 8 migration".

**Recommendation: rule 1, with rule 4 as the preferred style for new comments.** It keeps every
comment in B3 and C's correct eight intact, it is the only one of the four that is both checkable and
non-destructive, and it already describes what the best existing comments do — so it is a rule read
off the repo rather than imposed on it. Under rule 1, `realtime.ts`:6 and :16 need a marker added
(both sit within six lines of :2, which has one, so a reader is not actually misled — but the test
cannot see six lines of context, and that gap is q4's problem too).

### Q3 — Where does the enforcement live?

1. **A new arm on `specsPointers.test.ts`.** It already has the walker, the self-exemption precedent
   and a header explaining this exact hazard. Costs ~25 lines.
2. **Its own file**, `__tests__/sourcePointers.test.ts`, matching `agentPointers`/`specsPointers`/
   `vendorFacts` as a family of pointer tests.
3. **Both** — the arm for paths, a separate file for the Class A "plan doc" ban.

**Recommendation: option 1.** The hazard is the one `specsPointers.test.ts`'s own header describes,
its walker is exactly what is needed, and a second file would duplicate both. The counter-argument
is honest: that file is about `CLAUDE.md`→`SPECS.md` pointers specifically, and source-path citations
are a wider claim, so the file's name would become narrower than its contents. **If that bothers
you, option 2 and move the walker into it**, leaving `specsPointers.test.ts` importing it — but that
is a refactor of a passing test, which is a cost with no reader on the other end.

### Q4 — How is `apiCacheWriteIssued.test.ts`:6 excluded without opening a hole?

`src/PostgrestBuilder.ts` is postgrest-js's path, correctly cited at a pinned version. Four ways:

1. **Require a vendor marker.** A path is exempt if a package name and version sit beside it on the
   same line — which is exactly what that comment already does (`postgrest-js 2.112.2`). Narrow, and
   it rewards the citation's existing good form.
2. **Allowlist the file.** One line, zero cleverness, and it exempts every future dead path in that
   file too.
3. **Allowlist the exact string** `src/PostgrestBuilder.ts`. Narrower than 2, and it breaks silently
   when postgrest-js renames the file — which is fine, since the version is pinned.
4. **Require citations to be repo-relative from the root**, so a vendor path must be written
   `node_modules/@supabase/postgrest-js/src/PostgrestBuilder.ts`. Correct in principle; it makes a
   good comment longer and uglier to satisfy a test.

**Recommendation: option 1.** It is the only one that generalises — the next vendor citation passes
without a code change — and it turns the test into a statement of the convention rather than a list
of exceptions. Note the interaction with q2: under rule 1, both exemption mechanisms are "a marker
near the path", so **q2 and q4 should share one implementation**, not two.

### Q5 — What do the two markerless "plan doc" references become?

Five of the seven name a section (`§1` ×4, `§4` ×1) and are mechanical: `SPECS.md §1`, `SPECS.md §4`.
Two do not:
- `malLinkRepository.web.ts`:35 — *"plan doc's open question; popup was chosen so the app tab itself
  never navigates away."*
- `mal-oauth-start/index.ts`:14 — *"verify the actual app-registration limits before relying on it in
  production — see the plan doc's open risk."*

**Both point at content that is not in `PLAN.md` and may not be anywhere.** `PLAN.md` today has a
"Still open — needs you, not more code" section, but it is Phase 12's, not Phase 8's. Three options
each:

1. **Re-point to `SPECS.md` §1** if §1 covers the question/risk, and delete the pointer if it does
   not — the comment keeps its substance either way, since both sentences already state the decision
   and the risk in full before citing anything.
2. **Move the two items into `SPECS.md` §1** as named open items, and cite them.
3. **Leave the sentence, drop the citation.**

**Recommendation: option 1 for both, which in practice means option 3** — read `SPECS.md` §1 at the
sign-off and keep the pointer only if the content is there. Both comments are self-contained; the
citation adds nothing a reader cannot already see, and **option 2 writes new spec text to justify a
comment**, which is backwards. **This question is why Q1 is asked first**: if Class A is in scope,
answering q5 requires reading `SPECS.md` §1 in the sitting, which is the one piece of reading this
plan's sign-off cannot skip.

### Q6 — `accountRepository.ts`'s two paragraphs: one commit or two?

The file header (:2, a dead path plus the cancelled Phase 9/10 promise) and the `useAccountSession`
doc comment (:167, a dead path plus a claim `guestMode.ts` contradicts) are in one file but are
different defects. Three options:

1. **One commit**, "accountRepository's two stale paragraphs", both rewritten together.
2. **Two commits** — the header with Class A/B's citation work, :167 with Class C's claim work, since
   :167 is a *contradiction* and the header is a *stale promise*.
3. **:167 as its own commit, header folded in with the rest.** It is the only site in the PRD where
   two live comments disagree, and it is the one a reader could act on wrongly.

**Recommendation: option 3.** The `useIsGuest` contradiction is the single most defensible change
here and deserves a commit message that can be read on its own — the same reason plan 48 keeps its
radius rule as a separate commit from its sizing. The header's Phase 9/10 promise is bookkeeping and
rides along fine.

### Q7 — What is the check, given nothing a user can see changes?

Criterion 6 is zero behaviour change, so there is nothing to open and nothing to press. That makes
this the one plan in the eight where **the check cannot be a look**, and `CLAUDE.md` is explicit that
an agent verifying its own work *"only proves the code does what the agent thought."* Four options:

1. **A read.** The user opens the four Class C sites and `guestMode.ts`:32, and confirms each
   sentence is now true of the app they have been using. Precedent: checks D and E are both reads.
2. **`npx jest && npx tsc --noEmit`**, plus reading the new test's assertions. Precedent: checks E
   and G are exactly this.
3. **A one-command sweep the user runs** — the grep that produced this PRD's numbers, re-run, with
   the before/after counts stated so a wrong answer is visible as a number.
4. **Option 1 and 3 together**, with the rule q2 settles written into `CLAUDE.md`'s Conventions in the
   same commit, so the next session inherits it.

**Recommendation: option 4.** Option 3 alone is a script checking a script. Option 1 alone cannot
tell you the test works. And the rule has to be written down or this recurs — **the convention is
already in `CLAUDE.md` and was followed; what failed is that nothing said what to do when the thing a
comment cites gets deleted.** That sentence is the durable deliverable of this plan, and the test is
what keeps it true.

---

## Implementation plan

**Four steps if q1 takes all three classes, two if it takes A and B only.** Step 1 is the sign-off and
asks q1 alone.

### Step 1 — the sign-off, in two parts

**1a. Ask q1 alone.** Which classes are in scope. Nothing else is put this sitting until it is
answered, because the answer sets what q2–q7 cost.

**1b. Ask q2–q7**, in that order, with q5 read against `SPECS.md` §1 rather than answered from the
recommendation. Record every answer into this file's table, and correct the file where an answer
goes against a recommendation — the way `prd/21` records Q3 taken against its own.

**Check:** none. Step 1 produces answers in this file and no code.

### Step 2 — Class A and Class B, the citations

One commit. Re-point the five `plan doc's §N` sites; resolve the two markerless ones per q5; fix
B1's two never-right paths; apply q2's rule to B2's four and B3's two markerless mentions. Delete the
"34 citations" claim from `CLAUDE.md`'s "Where to read" and the "47" from
`specsPointers.test.ts`'s header, since neither is the count and the test is about to be the count.

**Check:** `npx jest && npx tsc --noEmit` clean, and `grep -rn "plan doc" src app supabase` returns
nothing. Failure looks like either command erroring, or any surviving "plan doc".

### Step 3 — the test

Per q3 and q4. Derive its figures by grep over the tree, state the derivation in its header, and
**mutation-check it**: re-introduce one Class B defect, one Class A defect and one vendor-path
false positive separately, and confirm each fails its own assertion and no other. Exempt the test
from itself per the `sectionLabel.test.ts` precedent.

**Check:** the user runs `npx jest` and reads the new test's assertions and its derivation comment.
Failure looks like a figure in the test with no derivation beside it, or an assertion that would
still pass with the defect present.

### Step 4 — Class C, the claims, and the rule

Two commits per q6 option 3. First: `accountRepository.ts`:167 alone, rewritten against
`guestMode.ts`:32 so the two agree. Second: the four false SQLite claims — `app/series/[id].tsx`:4
rewritten to name the optimistic cache and the rollback, `MalPushRepository.ts`:3 keeping its
contrast and losing its wrong term, `reconcileSeries.ts`:17, `types.ts`:3 — plus
`accountRepository.ts`:2, plus q2's rule written into `CLAUDE.md`'s Conventions.

**Check:** per q7 option 4 — the user reads the five sites and confirms each sentence is true of the
app they use, then re-runs the sweep and confirms the SQLite mention count has not fallen below
eight. Failure looks like a sentence still naming a mechanism that is gone, or the count at seven,
which would mean a correct historical comment was deleted along with a false one.
