# PRD 65 — The bound that sits above the ceiling

> ## AWAITING SIGN-OFF, written 2026-12-05. Round forty-six's pick, taken over the two other
> carried candidates and over signing one of 72-77 off.
>
> **Seven questions, q1 asked alone and gating the shape of the whole plan** (it is a vendor read,
> and q3's recommendation flips on its answer). **Check `BW` is claimed.** Two Edge Function files,
> one new import-free `_shared/` module with a test, and at most one client constant. No migration,
> no new dependency, no screen touched, no domain logic moved server-side. It needs a **deploy of
> `mal-import`, which is the user's**, and that is the only thing in it a session cannot gate
> mechanically.
>
> **It corrects the pool entry it came from, in one place and in the plan's favour.** The entry says
> the 200 s worst case is "NOT live" because the only caller batches 25. That is true of the
> **details** phase and **the entry says nothing about the list phase**, where `fetchWholeList`
> passes `limit: 1000` while `docs/research/mal-api-v2-fields.md`'s finding 4 records the
> reference's only quantitative limit as **"The maximum value is 100." (default 100)** — stated
> globally for "list endpoints", not per path. **If that number governs `users/@me/animelist`, then
> MAL is silently serving 100 per page, a 600-entry library is already six pages, and the unbounded
> loop is not latent at all.** That is q1, and nothing else in this plan should be designed before
> it comes back.

> ## SIGNED OFF 2026-12-06 — **q2, q5, q6 and q7 all as recommended. q1 was answered 2026-12-05 and q3/q4 fell out of it, so the plan is now fully signed.**
>
> ### The answers
>
> - **q2 — (a), the module.** A new import-free `supabase/functions/_shared/importBudget.ts` with
>   `__tests__/importBudget.test.ts` importing and **executing** it, on `_shared/pushTargets.ts`'s
>   precedent. The duplication it accepts stays accepted: `REQUEST_TIMEOUT_MS` is named in the module
>   and lives in `malProxy.ts`, and the test reads that file **as text** to assert they agree.
> - **q5 — (a), count cap only, keep clamping.** No deadline, no `truncated` flag, no client change.
> - **q6 — (a), yes, own step and own commit.**
> - **q7 — (a), `BW`, three clauses and the user's**: the mechanical gate, the deploy, and a real
>   import — stating plainly that a healthy import never reaches a worst case, so a pass means
>   "unchanged", not "the bound works".
>
> ### ⚠️ Reading the four answers together found that **q6's premise is false**, and it is inherited from plan 55
>
> This is `prd/33`'s lesson paying for the fourth time (*after a multi-answer sign-off, re-read the
> answers together and measure what they imply, because an interaction is nobody's question*).
> **Nothing reverses — q6 stays (a) — but what it buys is not what this PRD says it buys.**
>
> **Measured, from the code and the migrations:** `postToken` has **exactly one caller**,
> `exchangeAuthorizationCode`, used by **`mal-oauth-callback` alone**. The token *refresh* does not
> go through it at all: `getValidMalAccessToken` calls the Postgres RPC
> `mal_refresh_token_if_needed`, and **that function makes the MAL call itself**, synchronously
> inside one transaction, via `extensions.http_post`
> (`20260812010000_fix_mal_refresh_ambiguous_column.sql`:52 — the live definition; the original is
> `20260807000002`:174).
>
> **So three statements have to be corrected, two of them not this PRD's:**
>
> 1. **This PRD's own Problem section** said the gap "sits in front of `mal-import`'s list phase,
>    `mal-push`'s loop, `mal-monthly-sync`'s sweep and the OAuth callback — every MAL-proxying path
>    in the app". **It sits in front of the OAuth callback and nothing else.** Corrected below.
> 2. **`PUSH_CHUNK_SIZE`'s own comment** (`src/repositories/MalPushRepository.ts`) is wrong twice:
>    it calls this "malAuth.ts's token refresh `fetch`" — it is the **authorization-code exchange**,
>    not a refresh — and says it "can consume the whole 150 s by itself, **before the first PUT**",
>    in a path (`mal-push`) that never calls `postToken` at all. **Step 6 must therefore REWRITE that
>    sentence rather than delete it as satisfied**, which is what this PRD's step 6 said to do.
> 3. **The unbounded preamble term is real and is somewhere else.** `mal-import`'s list phase and
>    `mal-push`'s loop both begin with `getValidMalAccessToken`, so the term that can hang in front of
>    them is the **in-Postgres `http_post`** — and **no `http_set_curlopt` appears anywhere in
>    `supabase/migrations/`**, so whatever that extension's default timeout is, it is the default and
>    nothing in this repo sets it. ~~**What that default is, is not established here and must not be
>    answered from memory.**~~ **ESTABLISHED 2026-12-06, after this block was written — see the note
>    under the next bullet. The premise above is still exactly right; "unbounded" was the wrong word
>    for it.**
>
> **Consequences taken, rather than left implied:**
>
> - **q6 is still worth its step, on a better argument than the one it was asked under.** It bounds
>   sign-in and MAL-linking — a real user-facing path where a hung MAL token endpoint today means a
>   callback that never answers — rather than the import and push preambles, which it does not reach.
>   Criterion 5 is met as written ("no MAL-bound `fetch` under `supabase/functions/` is un-aborted"),
>   because that criterion was about Deno `fetch` calls and `postToken` is the last one.
> - **Criterion 1's 30-second preamble budget is now a STATED ASSUMPTION rather than a bounded
>   quantity, and the PRD says so.** The budget stands as the figure the cap is derived against; what
>   has changed is that nothing in this plan makes it true. **That is a new candidate, not a new
>   step**: bounding the in-Postgres call needs a migration, on a remote already four behind, and it
>   is recorded under `build_plan.md`'s "What is still owed" instead of being smuggled in here.
>   ⚠️ **SINCE-ANSWERED, 2026-12-06 — TRUE WHEN WRITTEN, AND LEFT STANDING RATHER THAN REWRITTEN
>   because the consequence it took is still the right one** (`prd/9`'s precedent: a stale
>   measurement is corrected by dating it). The candidate it created was taken the same day and the
>   read — `docs/research/pgsql-http-timeout.md` — **retires it as a safety question**: the
>   in-Postgres call is bounded at **5000 ms** by pgsql-http's C-hardcoded `CURLOPT_TIMEOUT_MS`,
>   inside `service_role`'s inherited **8 s** `statement_timeout`, which does reach a blocking curl
>   call because Postgres' timeout handler ends in `kill(MyProcPid, SIGINT)`. So 30 s budgets a term
>   that cannot exceed ~8 s. **What is left of the candidate is ownership of the number** (a
>   function-scoped `set http.timeout_msec`; never `http_set_curlopt` in the body, which is
>   session-scoped on a pooled connection) **and one unmeasured fact — MAL's token-endpoint latency,
>   the only thing that could show five seconds is too SHORT.** The ordering premise above also went
>   stale in the candidate's favour: `38e6363` pushed all four pending migrations, so one here would
>   now be the first rather than the fifth.
> - **Scope gains one file and one sentence**: `_shared/malProxy.ts` exports its `timedFetch` for
>   `malAuth.ts` to reuse (step 5), **and `REQUEST_TIMEOUT_MS` does not move**. Relocating that
>   constant into the budget module would be tidier and would touch **eight** functions — every MAL
>   caller — against a plan whose whole scope is two Edge Function files. **Step 5 must not create a
>   third copy of the 20-second figure**, which is the shape the question's own "or `malAuth.ts` gets
>   its own" would have produced.
> - **`BW`'s deploy clause is four functions, not one** — `malAuth.ts` is imported by `mal-import`,
>   `mal-oauth-callback`, `mal-oauth-start` and `mal-push`, so all four carry the changed file. **Only
>   `mal-oauth-callback` executes the fixed line**, so the other three are redeployed to stay
>   consistent rather than to gain anything, **and one of the four is the only function in the repo
>   with `verify_jwt` off**. The check must say which function the clause is actually testing, and the
>   user may legitimately choose to deploy `mal-import` alone and leave the rest to their next deploy.
> - **q5 + q2 interaction, small but worth writing down:** the "cap exceeds `DETAIL_BATCH_SIZE`"
>   assertion crosses the Deno/RN boundary, and **the boundary is the test's to cross, never the
>   module's** — `importBudget.ts` may not import a client constant.

> ## STEP 0 IS DONE, 2026-12-05, the same sitting — **q1 is ANSWERED and it answers the cheap way**
>
> **`docs/research/mal-api-v2-fields.md` Appendix A**, same source and same method as that file's
> 2026-11-09 read, independently reproduced (one `curl`, the inline `__redoc_state` OpenAPI document
> parsed locally, all 16 paths read rather than sampled).
>
> **`GET /users/{user_name}/animelist`'s `limit` maximum is 1000**, verbatim: `{"description": "The
> maximum value is 1000.\n", … "schema": {"default": 100, "type": "integer"}}`. **So
> `fetchWholeList` is correct and already at the documented maximum**, five pages is 5,000 entries,
> and **q3 takes its cheap branch (a)** — fail honestly, because no realistic library reaches the
> budget. **q4 is moot today** and Appendix A2 records the fact it would have needed (`offset` is
> documented on this path, so a resumable read would never need a client-supplied URL).
>
> **What it found that was not asked for, and the PRD is corrected rather than left arguing it:**
>
> 1. **The existing reading's finding 4 is wrong as written** — the document states **four**
>    different `limit` maxima (1000, 500, 100, and a schema-level `maximum: 100` on two forum paths),
>    not the one global 100 that finding generalised. Corrected in place there, with its conclusion
>    untouched. **This is the sixth time in a run of sittings that building or writing a step has
>    corrected a factual claim in a document while leaving its decisions alone.**
> 2. **`default: 100` on every one of them**, including where the maximum is 1000. The ten-times
>    page-count error this question was asked to rule out **is real for any caller that omits
>    `limit`** — it is ruled out here because the parameter is passed, not because the default is
>    generous. A future edit dropping `limit` from `fetchWholeList` would make the list phase ten
>    times longer with no error anywhere.
> 3. **`paging.next` IS documented** (the shared `List` schema), so the page loop reads a sanctioned
>    field. What the reference documents nowhere is any bound on how many pages a list runs to —
>    the mechanism is theirs and the budget is ours, which is this plan.
> 4. **`fields` is not a documented parameter on this path at all** — the list is `user_name`,
>    `status`, `sort`, `limit`, `offset`, and `components.parameters` is empty — **and the app passes
>    it and depends on it**. The fields themselves are documented on the node's type (`AnimeForList`
>    carries `media_type` and `num_episodes`); what is undocumented is the way to ask for them here.
>    Reported, not resolved, and it earns one line in Constraints: **the failure mode is silent**, the
>    two fields arriving absent rather than as an error, and `groupIntoSeries` would then see every
>    row as an undecidable type.
>
> **The read took a `sha256` of the page, which the first read did not** — so the next session can
> settle "has this reference changed" in one command. It was byte-identical in length to 2026-11-09
> (1,297,898 both times), and the page still carries no date and no `Last-Modified`.

## Problem

`mal-import` is by far the heaviest MAL caller in the app — one `anime/{id}` per list entry plus the
whole related-anime closure — and **every one of its three time-consuming shapes is bounded by a
number nobody derived, by nothing at all, or by a cap that is 50 seconds above the only deadline
that matters.** Plan 55 (`prd/41`) found and fixed exactly this defect on the push path, measured
the ceiling that binds, and wrote the derivation down. **The import path was left standing**, in the
same repo, against the same ceiling, in the function that makes the most calls.

### The ceiling, already measured and not re-derived here

`docs/research/supabase-edge-function-limits.md` (read 2026-11-18, for plan 55) establishes the
numbers this PRD does arithmetic against, and they are **not** re-litigated:

- **The binding deadline is the 150-second request idle timeout**, identical on the free and paid
  plans. It is a deadline on *sending a response*, and nothing resets it.
- Not the 400 s wall clock (plan-split) and not the 2 s CPU limit (**excludes async I/O**, so a
  function that is almost entirely `await fetch` burns wall clock at ~1 s/s and almost no CPU).
- **Breaching it gives the caller a 504 with an empty body**, which `edgeFunctions.ts` turns into
  the caller's generic fallback sentence — the same false-message path plan 55 traced.
- Outbound `fetch` gets **no timeout from Deno and none from the runtime** (finding 5b), so an
  un-aborted `fetch` is unbounded in principle, not merely slow.

### What the code does, in order

**Phase `details`** (`supabase/functions/mal-import/index.ts`):

1. `getRequestUserId` — one `auth.getUser` network read, no timeout.
2. `ids` is clamped to **`MAX_IDS_PER_REQUEST = 100`** (`:28`), under a comment that says
   *"Bounds how much work one request can ask for; the client batches to well under this anyway."*
   **That is the whole of its derivation.**
3. `readCachedDetails(ids)` — `ceil(100/200) = 1` PostgREST select (`_shared/apiCache.ts`'s
   `SELECT_CHUNK = 200`), no timeout.
4. `mapWithConcurrency(toFetch, DETAIL_CONCURRENCY = 10, …)` (`:26`, `:40-51`) — ten workers pulling
   from one queue, each `malGetPublic` capped at **`REQUEST_TIMEOUT_MS = 20_000`**
   (`_shared/malProxy.ts`:11).
5. `writeCachedDetails(fetched)` — one upsert, awaited, no timeout.

**The arithmetic, derived here and not read off anything:** ten workers over 100 ids is
`ceil(100/10) = 10` sequential waves, and the worst a wave can cost is the per-request cap, so the
loop's worst case is `10 x 20 = 200 s` — **50 s past the 150 s deadline before counting the auth
read, the select or the upsert.** The declared bound permits a request that cannot possibly answer
in time.

**Phase `list`** (the default phase):

1. `getRequestUserId`, as above.
2. `getValidMalAccessToken(userId)` — the DB-locked refresh RPC, and on a refresh,
   `_shared/malAuth.ts`:21's `postToken` **`fetch` with no `AbortSignal` at all**. Unbounded.
3. `fetchWholeList` — one `malGetAuthed` for the first page with `limit: 1000`, then
   **`while (page.paging.next)`** with no page budget, no elapsed-time budget and no cap, each page
   capped at 20 s individually and at nothing collectively.

**So the list phase's worst case is `preamble + pages x 20 s`, where `pages` is a property of the
user's MAL account and `preamble` has an unbounded term in it.** Eight slow-but-not-timing-out pages
exhaust the whole 150 s on their own, exactly as plan 55 found for eight slow PUTs.

### Why "it is latent" is the wrong read, and what is actually latent

The pool entry this plan comes from is right that the **details** phase is not reached today: the
only caller is `src/repositories/ImportRepository.ts`'s `DETAIL_BATCH_SIZE = 25` (`:67`) — three
waves, `30 + 60 = 90 s`, comfortably inside — and `mal-import` has exactly one client-side caller
(`callMalImportDetails`, `src/api/edgeFunctions.ts`:57). **Two things that does not make it.**

- **The cap is the wire contract, and a wire contract that is wrong is not defence in depth.** This
  is `prd/41` q3's finding in a second place: `MAX_IDS_PER_REQUEST` exists precisely to be the
  server's own bound on what one request may ask for, and it currently certifies 100 ids as
  servable. The client's 25 is what makes the system work; the function's own stated limit is wrong
  by construction. (And the function is reachable by **any** signed-in session, anonymous ones
  included — see "Scope" for why that is deliberately *not* this plan's argument.)
- **The list phase is unbounded, and q1 has now settled how bad that is.** ~~if q1 says what the
  existing reading suggests~~ — **it does not: the documented maximum is 1000** (step 0, Appendix
  A1), so `limit: 1000` is correct and five pages is 5,000 entries. **The loop is still bounded by
  nothing**, which is the defect; what q1 removes is the claim that an ordinary library reaches it.
  **It stays worth fixing for the reason the details cap does:** a library of 5,000 is not absurd,
  the loop has no budget at any size, and the failure at the end of it is a 504 with an empty body
  rather than a sentence. And the ten-times error is real for any caller that drops the `limit`
  parameter, since the documented default is 100.

### The third term, which plan 55 recorded and deliberately left

`PUSH_CHUNK_SIZE`'s own derivation names it: *"malAuth.ts's token refresh `fetch` carries no
AbortSignal at all, so a hung MAL token endpoint can consume the whole 150 s by itself, before the
first PUT. No chunk size defends against that; it is its own defect and not this step's."* It is
this step's. ~~and it sits in front of `mal-import`'s list phase, `mal-push`'s loop,
`mal-monthly-sync`'s sweep and the OAuth callback — every MAL-proxying path in the app. Fixing it is
what makes a 30-second preamble budget a statement rather than an assumption.~~ **CORRECTED at
sign-off, 2026-12-06, and the correction is measured:** `postToken` has exactly one caller,
`exchangeAuthorizationCode`, reached only by **`mal-oauth-callback`**. The refresh goes through the
Postgres RPC `mal_refresh_token_if_needed`, which makes its own MAL call via `extensions.http_post`
inside one transaction. **So fixing `postToken` bounds sign-in and MAL-linking — not the import or
push preamble — and the 30-second preamble budget stays an assumption that this plan does not
discharge.** See the sign-off block for the three statements that had to change and for why q6 is
still worth its step.

## Success criteria

1. **No single `mal-import` invocation can ask for more work than fits inside 150 s**, by
   construction rather than by the caller's good manners: the details cap times the per-request cap
   divided by the concurrency, plus a stated preamble budget, is under 150 s with a margin.
2. **The arithmetic is written down where it can be re-derived**, in the form
   `PUSH_CHUNK_SIZE`'s comment already uses: the ceiling, the per-request cap, the preamble budget,
   the inequality, and why the chosen number rather than the next one up.
3. **A test fails if any input to that inequality moves without the conclusion being redone** —
   raising the cap, raising the concurrency, or raising `REQUEST_TIMEOUT_MS`. The test asserts the
   inequality, never the constant.
4. **The list phase has a page budget**, derived the same way, and what happens when a library
   exceeds it is a stated behaviour rather than a 504 with an empty body (q3).
5. **No MAL-bound `fetch` anywhere under `supabase/functions/` is un-aborted** (q6), so every budget
   in the repo is made of bounded terms.
6. **Nothing silently truncates an import.** A `details` response that omits an id already means
   "MAL would not serve this" to the client (`ImportRepository.ts`:119 adds it to `unavailable` for
   the rest of the import, and the grouping then runs without it) — so no change here may produce a
   partial response that is shaped like a complete one.
7. **The live import path behaves identically**: the same 25-id batches, the same progress
   reporting, the same number of MAL calls for the same library. This plan changes what the function
   *permits*, not what the app *does* — except where q3 forces a new behaviour for libraries that
   cannot be read in one call.
8. **No domain logic moves into the Edge Function.** The new module holds arithmetic over its own
   constants and nothing about anime, grouping or statuses (`CLAUDE.md`'s "Edge Functions are
   proxies" rule, and `_shared/pushTargets.ts`'s header on the distinction).

## Scope

**In:**

- `supabase/functions/mal-import/index.ts` — the details cap, the page budget, and the call sites of
  both.
- A new **import-free** `supabase/functions/_shared/importBudget.ts` (q2) holding the constants and
  the wave/page arithmetic, plus `__tests__/importBudget.test.ts` importing and **executing** it.
- `supabase/functions/_shared/malAuth.ts` — `postToken`'s missing `AbortSignal` (q6).
- At most **one** client constant: `DETAIL_BATCH_SIZE`'s comment, if q2's module gives it a bound to
  cite. **Its value does not change** (25 is already well inside any cap this plan can derive).
- The deploy of `mal-import` (and, if q6 touches it, every function importing `_shared/malAuth.ts`),
  which is the user's act.

**Out, with reasons:**

- **`DETAIL_CONCURRENCY = 10` is not raised.** Fitting 100 ids into five waves means twenty
  concurrent MAL requests, and guardrail #3's self-imposed half says *never hammer endpoints in
  tight loops*. The cap comes down; the parallelism stays where it is.
- **The §6 / anonymous-session question is not this plan's argument.** That `mal-import`'s `details`
  phase is reachable by any `auth.uid()` is the second carried candidate under
  `build_plan.md`'s "What is still owed", which the 2026-12-03 reading reframed as *a judgment about
  §6 with a 30-day cache in front of it*. Lowering the cap narrows that surface as a side effect and
  **must not be sold as fixing it**: `fetchDetails` is cache-first, so the MAL cost of a replayed id
  is zero within its TTL either way.
- **`MAX_CLOSURE_PASSES = 5`** (`ImportRepository.ts`:72) — a client-side bound on how many closure
  passes an import makes. It bounds rounds, not any one request, and no invocation's deadline
  depends on it.
- **The two Groq `fetch` calls** (`taste-candidates`:217, `taste-profile`:153) are also un-aborted.
  Same family, different function and a different latency story (one model call, not a loop), and
  sweeping them in would make a regression in either impossible to attribute. **Recorded here so it
  is not lost.**
- **`mal-monthly-sync`'s own loops.** It runs on a cron with no caller waiting, so the 150 s
  response deadline is not what binds it; plan 64/66's work owns that function.
- **Streaming progress out of either phase.** `mal-import`'s own header gives the reason (React
  Native's `fetch` has no dependable streaming), and finding 3b gives a second one: a streamed
  response that breaches the idle timeout is truncated **with status 200 and no error**.
- **Making the list phase resumable** is in scope only if q1 forces q3 onto that branch. Otherwise
  it is named as its own later PRD.

## Constraints

- **The 150 s number is not re-measured.** `docs/research/supabase-edge-function-limits.md` is the
  citation, and `CLAUDE.md`'s Vendor facts rule is that a question answered there is cited, not
  re-fetched.
- **This project is on the free plan** (answered by the user for `prd/41`), so the worker dies at
  150 s together with the 504 and nothing lands behind a timed-out import. **On a paid plan the
  function would keep fetching for up to a further 250 s** — a migration hazard worth keeping in
  one more place than `prd/41`.
- **The user cannot run SQL and there is no dev or staging database.** No clause of this plan's
  check may need either.
- **An Edge Function deploy needs `--use-api --yes`** (no Docker on this machine) and is a live
  mutation, so it is the user's.
- **A `_shared/` module that Jest is to execute may import nothing and touch no `Deno.` global** —
  `_shared/pushTargets.ts` and `_shared/oauthOrigin.ts` are the two precedents, and both headers say
  why.
- **Every figure in the test is derived on paper from the inputs**, never read off what the
  implementation returned (`CLAUDE.md`).
- **`fields` is undocumented on the path the list phase calls** (step 0, Appendix A4), and the app
  depends on it for `media_type` and `num_episodes`. **Nothing in this plan may make that dependency
  worse, and no step may "tidy" the parameter away** — but neither is closing the gap this plan's
  job: guardrail #5 already requires failing gracefully, and the honest record is in the reading.
- **`limit` must keep being passed explicitly.** The documented default is 100 against a maximum of
  1000, so dropping it would multiply the page count by ten silently. The page budget is derived
  against `limit: 1000`, and step 4's comment has to say so or the budget stops being true.

## Edge cases

1. **A library that cannot be read in one call.** q3. Whatever the answer, the failure may not be a
   504 with an empty body, and may not be a partial list shaped like a whole one — the import writes
   what it is given and the user's missing shows look like shows they never had.
2. **A `details` response missing ids the caller asked for.** Already meaningful: the client marks
   them `unavailable` for the rest of that import. So a server-side *deadline* on the details phase
   (q5) would silently drop shows from the grouping, which is why a count cap is the recommendation
   and a deadline is not.
3. **`toFetch` shorter than `ids`** — the common case, since the read is cache-first. The budget
   must be derived from `ids.length` (what the caller may ask for), not from the misses, because the
   cold-cache case is the one that has to fit.
4. **A wave whose ten requests all take 20 s.** The arithmetic's governing case, and the reason the
   worst case is `waves x 20` rather than `ids x mean latency`. A cap derived from MAL's typical
   latency would be a guess that happens to hold (plan 46's lesson, quoted in `PUSH_CHUNK_SIZE`'s
   own comment).
5. **A hung MAL token endpoint.** Consumes the whole 150 s before the first page request, today.
   q6.
6. **A page budget hit on the *first* page.** Then the user's list is unreadable for a reason that
   has nothing to do with its size, and the message must not say "your list is too large".
7. **Two `mal-import` invocations booting in the same second** get one dropped by the platform as
   `EarlyDrop` (measured, and the reason `app/onboarding/import.tsx`:186 and
   `app/onboarding/new-shows.tsx` both guard a double-mount). Nothing in this plan may increase the
   number of concurrent invocations.
8. **A cap lowered below the client's batch size** would silently truncate every batch, since the
   function `.slice`s rather than refusing. Whatever cap is chosen, it must exceed
   `DETAIL_BATCH_SIZE`, and the test should say so rather than leaving it to arithmetic two files
   apart. (A refusal instead of a `.slice` is q5's territory.)
9. **An id list with duplicates.** `ids` is not de-duplicated, so 100 copies of one id costs ten
   waves of nine cache hits and one fetch. Harmless for MAL, but it means the cap bounds *requests
   asked for*, not *distinct work*, and the derivation should say which it is.

## Open questions

### Q1 — What is the documented maximum `limit` on `users/@me/animelist`? **ANSWERED 2026-12-05: 1000.** ~~Ask and answer this one alone, before anything else.~~ Asked alone, read alone, and (a) was taken — see the step-0 block at the top for what it settles and the three things it found that nobody asked for.

`fetchWholeList` passes `limit: 1000`. `docs/research/mal-api-v2-fields.md`'s finding 4 records the
reference's **only** quantitative statement as `limit` on list endpoints, *"The maximum value is
100."*, default 100 — but states it globally, and the paths it enumerates elsewhere for a different
restriction are `/anime`, `/anime/ranking`, `/anime/season/{year}/{season}` and `/anime/suggestions`,
**not** `users/{user_name}/animelist`. So the existing reading does not settle it, and **the whole
page budget, and whether this defect is live or latent, turns on the answer**:

- **If the maximum is 1000**, the code is correct, five pages is 5,000 entries, and no realistic
  library reaches the budget — q3 takes its cheap branch.
- **If the maximum is 100**, MAL has been silently serving a tenth of what this code asks for, the
  page count is **10x** what `fetchWholeList` assumes, a 600-entry library is already at the
  deadline, and q3 must take its expensive branch.

**Reading MAL's own developer reference is expressly permitted** — guardrail #3's carve-out, "the one
carve-out is MAL's own text *about* the API", read to learn what we are allowed to do and never
parsed into the app.

- **(a) Read it, alone, as step 0, and append the finding to `docs/research/mal-api-v2-fields.md`
  with its own read date. — RECOMMENDED.** A q1 asked alone has now paid in five plans out of five,
  and this one decides a number that goes into user-facing behaviour.
- (b) Do not read; design for the worse case (assume 100) and size the budget for it. Cheap, and
  wrong in the direction of refusing libraries we could serve.
- (c) Do not read; bound the page count and leave `limit: 1000` untouched. Leaves a request
  parameter in the code that may be out of range, which is the sort of fact that decides a
  compliance-adjacent question later.

**Five of the eight success criteria do not depend on q1** — the details cap, the module, the test,
the `AbortSignal` and the no-silent-truncation rule all stand whatever it says. Only the page budget
and q3's shape move.

### Q2 — Where does the arithmetic live, and is it executable?

- **(a) A new import-free `supabase/functions/_shared/importBudget.ts`**, holding
  `REQUEST_TIMEOUT_MS`'s value as a named input, the preamble budget, the response deadline, and two
  pure functions (`worstCaseSeconds(ids, concurrency)` and the page equivalent), with
  `__tests__/importBudget.test.ts` importing and **executing** it the way
  `__tests__/pushTargets.test.ts` does. **— RECOMMENDED.** It is the only option under which
  criterion 3 is real: the test can assert the *inequality* over the declared inputs, so raising the
  cap or the concurrency or the per-request timeout turns a suite red.
- (b) Constants in `mal-import/index.ts` with the derivation in a comment, exactly as
  `PUSH_CHUNK_SIZE` has it, and no test. Cheaper, consistent with the push path — and it is the form
  that let `MAX_IDS_PER_REQUEST` drift above the ceiling in the first place.
- (c) Hardcoded constants plus a test that reads the function's **source text** (the
  `__tests__/deleteAccount.test.ts` fallback). Works, asserts spelling rather than arithmetic.

**The duplication (a) accepts, stated:** `REQUEST_TIMEOUT_MS` would exist in `malProxy.ts` and be
named again in the budget module, because `malProxy.ts` reads `Deno.env` and so can never be
imported by Jest. The test must therefore **read `malProxy.ts` as text** to assert the two agree —
the same technique `__tests__/detailFields.test.ts` already uses across the Deno/RN boundary for the
two cache versions, and the same reason: nothing can import across it.

### Q3 — What happens when a library exceeds the page budget? ~~Depends on q1.~~ **q1 came back 1000, so the recommendation is (a) and the branch below is settled** — (b) is not built, and is named as its own later PRD if a 5,000-entry library ever turns up.

- **(a) Fail honestly.** The function stops at the budget and returns an error naming the cause; the
  client shows it instead of the generic fallback. **RECOMMENDED if q1 says 1000** — five pages is
  5,000 entries, no real library reaches it, and this converts an opaque 504 into one true sentence
  for the case that does.
- **(b) Make the list phase resumable**, the way the details phase already is: the function returns
  the pages it read plus a cursor, and the client loops — which also gives the list phase the real
  progress indicator the import screen currently cannot show. **RECOMMENDED if q1 says 100**,
  because a 600-entry library is then ordinary and (a) would refuse it. Costs a wire-shape change,
  a client loop, and q4.
- (c) Return the partial list with no flag. **Rejected, named so it is not re-proposed:** the import
  would write a library missing everything past the cut, and nothing on screen or in the data would
  say so.

### Q4 — If q3 is (b), what crosses the wire as the cursor? **MOOT as of step 0** — q3 is (a), so nothing crosses the wire. Kept because Appendix A2 now records the fact it turns on (`offset` is documented on this path), so a later plan need not re-read for it.

- **(a) An integer `offset` the function turns into its own URL. — RECOMMENDED.** The function never
  fetches a client-supplied URL, which matters more than it sounds: `malGetUrlAuthed` sends **the
  user's MAL bearer token** as an `Authorization` header to whatever URL it is handed, and today
  that URL comes only from MAL's own response body. Making it client-supplied moves a token-bearing
  request onto a client-controlled target.
- (b) MAL's own `paging.next` URL, validated against an exact `https://api.myanimelist.net` origin.
  Keeps MAL's pagination semantics, and the repo already argues the exact-match rule for the OAuth
  handoff (`_shared/oauthOrigin.ts`) — so the precedent exists. Still a wider contract than (a) for
  no behavioural gain.
- (c) An opaque token the function signs. Nothing here needs it.

### Q5 — Does the details phase get a deadline as well as a count cap, and does it refuse or clamp?

- **(a) Count cap only, and keep clamping with `.slice`. — RECOMMENDED.** Bounded by construction,
  no new partial-response path, and the clamp is invisible to the only caller (which asks for 25).
  Edge case 8 is then handled by the test asserting the cap exceeds `DETAIL_BATCH_SIZE`.
- (b) Cap, plus an elapsed-time deadline that stops launching waves and marks the response
  `truncated`, which the client honours by re-asking. Strictly more robust; it adds the one failure
  mode criterion 6 forbids unless the client is changed in the same step, because an absent id
  already means "unavailable" there.
- (c) Refuse an over-cap request with a 400 instead of clamping. Honest, and it turns a client bug
  into a user-visible failure for a request the real client never sends — `INVALID_TARGETS_MESSAGE`'s
  own problem, which `prd/41` q4 answered by writing the sentence for a person.

### Q6 — Does `postToken`'s missing `AbortSignal` get fixed here?

- **(a) Yes, as its own step and its own commit. — RECOMMENDED.** It is the one term neither
  derivation can bound, plan 55 recorded it and left it, and the fix is to route it through the same
  20 s cap `malProxy.ts` already applies — which means exporting that helper or giving `malAuth.ts`
  its own, a decision for the step.
- (b) No — its own PRD. It is three lines, it is in the preamble of the phase this plan budgets, and
  deferring it leaves criterion 5 unmet.
- (c) Yes, and sweep the two Groq `fetch` calls with it. Rejected above: different function,
  different latency story, and it would make a regression in either unattributable.

### Q7 — What is the check, and whose is it?

Nothing in this plan is visible on a device except by running a real import, and most of it is
arithmetic a suite can read.

- **(a) `BW`, the user's, in three clauses. — RECOMMENDED.** (i) the mechanical gate, `npx jest` and
  `npx tsc --noEmit`, run in the sitting and named in the commit; (ii) **the deploy**, `npx supabase
  functions deploy mal-import --use-api --yes` (plus any function `malAuth.ts` change touches),
  which is the user's live mutation; (iii) a real import against their own MAL account — the only
  thing that exercises both phases end to end — looking for the same series count as before and no
  new error. **It must say plainly what it cannot establish**: a budget's worst case is not reached
  by a healthy import, so a pass means "unchanged", not "the bound works".
- (b) Mechanical only, no letter. Consistent with plan 57 steps 3-4 and plan 47 step 4 — but those
  changed nothing that had to be deployed, and this one does.
- (c) A deliberately over-cap request by `curl`, to watch the clamp or the 400. The honest test of
  the bound, and it needs the project's anon key plus a hand-built request; `BE`'s precedent says a
  curl clause that cannot be run is worth less than one that can.

## Implementation plan

**Step 0 (q1, gating). DONE 2026-12-05** — `docs/research/mal-api-v2-fields.md` Appendix A, its
index line updated in the same sitting, and finding 4's one false sentence corrected in place.
**The answer is 1000**, so q3 is (a), q4 is moot, and the page budget below is derived against a
`limit: 1000` that the reference sanctions. Three unasked-for findings are in the step-0 block at
the top of this PRD; two of them become Constraints.

**Step 1 — the budget module (q2).** `supabase/functions/_shared/importBudget.ts`: the response
deadline, the per-request cap, the preamble budget, the concurrency, the derived details cap and
page budget, each as a named constant with the inequality written out, and the two pure functions
the test executes. Import-free, no `Deno.` globals.

**Step 2 — the test (criterion 3).** `__tests__/importBudget.test.ts`: the inequality over the
declared inputs; the cap-exceeds-`DETAIL_BATCH_SIZE` assertion (edge case 8); and the cross-boundary
read of `malProxy.ts`'s `REQUEST_TIMEOUT_MS` as text. **Mutations to run and record:** raise the
details cap by one wave, raise the concurrency, raise the per-request cap, lower the deadline — each
must turn this suite red and no other.

**Step 3 — the details cap.** Replace `MAX_IDS_PER_REQUEST`'s undrived 100 with the module's derived
value and point the comment at the derivation. q5 decides clamp-or-refuse.

**Step 4 — the page budget (q3, shape set by step 0).** Bound `fetchWholeList`'s loop, and implement
whichever of q3's two branches step 0 selected. If (b), q4's cursor goes in here.

**Step 5 — the un-aborted token fetch (q6).** `_shared/malAuth.ts`'s `postToken` gets the same 20 s
cap, in its own commit, so a regression in token exchange is attributable to one change.

**Step 6 — the documentation.** `PUSH_CHUNK_SIZE`'s comment is **REWRITTEN, not deleted as
satisfied** — the sign-off found it false twice over (it is the authorization-code exchange, not a
refresh, and it is not in `mal-push`'s path at all), so the replacement sentence has to say where the
unbounded term in that function's preamble actually is: the in-Postgres `http_post`. The pool entry
in `build_plan.md` is marked promoted. **`SPECS.md` needs no sentence** — q3 came back (a), so
nothing the import does to a large library has changed. **No `CLAUDE.md` change.**
**DONE 2026-12-06**, both items — plus one `SPECS.md` §2 clause, a deviation recorded on plan 79's
own heading in `build_plan.md`, since criterion-driven scope beat the sentence count in the plan line.
⚠️ **AND CORRECTED AGAIN 2026-12-14: the replacement sentence this step wrote called the
in-Postgres `http_post` "unbounded", which the vendor read of the same day had already disproved.**
Both that paragraph and `_shared/importBudget.ts`'s `PREAMBLE_BUDGET_MS` comment now say what the two
bounds are — 5 s in C, inside an 8 s `statement_timeout` — instead of calling the term an
assumption. **A step can satisfy its own instruction and still ship a false sentence**, which is what
happened here: the instruction said *rewrite rather than delete*, and the rewrite was true of
everything except the word the whole paragraph turns on.

**Step 7 — the deploy and `BW`** (q7). The user's.
