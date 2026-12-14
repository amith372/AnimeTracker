# prd/85 — the proxies anyone can call

**Round forty-seven's pick, written 2026-12-14. Awaiting sign-off.** Seven questions, q1 asked
alone because it decides whether this is a one-function plan or a four-function one. Check `CD`
claimed. No new dependency, no screen touched, and no domain logic moved server-side.

> ## ⚠️ THE ENTRY'S FRAMING IS WRONG, AND THE CORRECTION IS THE REASON TO READ THIS FILE
>
> The candidate in `build_plan.md`'s "What is still owed" is titled *"Every Edge Function answers
> `Access-Control-Allow-Origin: *`, where the repo argues the exact-match rule in writing for the
> OAuth handoff"*, and it prices the exposure as: a stranger mints an **anonymous session**, then
> drives **`mal-import`'s `details` phase**, **100 ids at concurrency 10**, through our Client ID.
> **Every clause of that sentence was measured against the tree before this PRD was written, and
> three of them have stopped being true or were never the sharp end.**
>
> 1. **`mal-import`'s `details` phase is the WRONG TARGET, and it is the best-defended MAL caller
>    in the repo.** It requires `getRequestUserId(req)` to return a real id (`index.ts`:186-187, so
>    the anon key alone is a 401), it is **cache-first** (`fetchDetails` fetches only the misses,
>    `:165-167`), and its cap is now **50, not 100** — plan 79 halved it on 2026-12-06 and derived
>    the figure. The entry's own two later annotations already said the cache makes it cost MAL at
>    most once per id per 30-day TTL. **It is not where the §6 exposure is.**
> 2. **Three MAL proxies need NO SESSION AT ALL — not an anonymous one, none** — and that is a
>    deliberate, documented decision rather than an oversight. `mal-discover`:1-2, 
>    `mal-anime-detail`:1 and `mal-recommendations`:1 each say "public" in their first line, and
>    `mal-anime-detail`:26-28 states the design directly: it "runs as `service_role` on behalf of an
>    **unauthenticated** caller, which is the point of the plan rather than an oversight: these
>    proxies are public and must not start requiring a session." None of the three calls
>    `getRequestUserId`. They rest on `verify_jwt` alone — **and the anon key IS a signed JWT**,
>    shipped in the public web bundle as `EXPO_PUBLIC_SUPABASE_ANON_KEY`
>    (`src/account/supabaseClient.ts`:9). So the sign-in step the entry builds its whole scenario
>    on is **not needed** for three of the four functions.
> 3. **`mal-discover` IS THE UNBOUNDED SURFACE, and the entry never names it.** It is public, it
>    requires no session, and **it has no server-side cache of any kind** — `grep` for `apiCache`
>    under that function returns nothing, where `mal-anime-detail` and `mal-recommendations` both
>    read and write one. The `browse:`/`resolve:` key spaces are **client-side**
>    (`src/repositories/apiCache.ts`:332), which an abuser simply does not use. And its `search`
>    branch takes a caller-supplied **query string**, so the key space it would need is unbounded
>    by nature: no two searches share a cache entry. **One public function, no session, no cache,
>    arbitrary query, our Client ID.**
>
> **So the candidate is right that there is a §6 question and wrong about where.** The CORS header
> is not the exposure and this PRD does not treat it as one — see "Scope out". What is in scope is
> the duty `CLAUDE.md` guardrail #3 makes ours to discharge: §6's "not to place any unreasonable
> burden on our servers", which **carries no number**, so nothing here may be argued from a
> threshold in the agreement.

> ## THE REPO HAS ALREADY ANSWERED THIS QUESTION ONCE, FOR A DIFFERENT KEY, AND BUILT THE MECHANISM
>
> This is the finding that makes the plan cheap, and it was found by reading the migrations rather
> than by designing anything. `20261011020000_model_call_quota.sql`:3-7 states the problem in terms
> that need **one word changed** to be this PRD's problem:
>
> > "guest mode is on (SPECS.md §1), so anyone who can open the app can reach a paid third-party API
> > holding our key. One request per refresh caps a *well-behaved* client; it caps nothing about a
> > client that calls the Edge Function in a loop with the anon key every bundle already carries.
> > The ceiling is the only thing between that and the key's rate limit."
>
> Swap "a paid third-party API" for "MAL" and that is the candidate, written in this repo in
> October and acted on. **The mechanism exists and is already per-feature:** `model_call_quota`,
> an atomic `on conflict … do update … where calls < limit` ceiling (`model_call_consume`), keyed
> `(user_id, day, kind)` since plan 80 step 3a widened it (`20261210010000_model_call_quota_kind.sql`),
> with a `check (kind in ('candidates', 'profile'))` and `service_role`-only execution. Its own
> header already argues why Postgres rather than in-memory counting: "Edge Function instances are
> ephemeral and there are several of them, so a counter in one process is not a ceiling."
>
> ⚠️ **AND THE MECHANISM DOES NOT FIT THE FUNCTIONS THAT NEED IT, WHICH IS q1.** `model_call_quota`
> is keyed on `user_id` with a `references auth.users(id)` foreign key. **The three public proxies
> have no user**, by a design decision their own comments defend. So "reuse the quota table" is
> available for `mal-import`'s `details` phase — the one caller that does not need it — and
> unavailable for `mal-discover`, which does. **Any ceiling on a function with no user identity has
> to be keyed on something else, and what that something is, is the question this plan turns on.**

## Problem

**Our one MAL Client ID is reachable by anyone holding a public key, at a rate nothing in this repo
bounds.** `mal-discover` proxies MAL's `season`, `ranking` and `search` endpoints. It requires no
Supabase session, caches nothing server-side, and validates its input thoroughly
(`_shared/discoverRequest.ts`, plan 60) — **validation is not a rate limit**, and plan 60 never
claimed it was. A caller with the anon key, which every web visitor is served, can call it in a
loop. Each call is one MAL request.

`CLAUDE.md` guardrail #3 is explicit about which half of this is mandated and which is ours:
§4(i) bars scraping and §6 bars placing "any unreasonable burden on our servers", **with no number
anywhere in the agreement**, and the caching, the `fields` param and the monthly cadence are
**self-imposed, as how we discharge §6**. A function that can be driven without bound is a hole in
our own answer, not a breach of a clause with a threshold in it. **State it that way or not at
all** — the guardrail says never to cite the agreement for a number it does not contain.

**What is NOT the problem, so nobody prices it twice.** CORS is not access control — `curl` ignores
it entirely — so the wildcard header is not the exposure and tightening it would stop nothing here.
Two earlier reads already closed the facts this used to wait on:
`docs/research/supabase-anonymous-signin-limits.md` (2026-12-03) found the **30/hour/IP** anonymous
sign-up cap real, documented four times over, and **deciding nothing** — it bounds *sessions* where
the burden comes from *invocations*, and **no first-party page documents any inbound rate limit on
an Edge Function at all**. This PRD's finding 2 above is worse than that read knew: for three of the
four functions, **not even one sign-in is needed.** And `api_cache` poisoning is already shut — plan
61 made `detail:`/`recs:` `service_role`-only (`20261126000000`), so the fallback worry of filling
the cache instead is not available.

## Success criteria

1. **`mal-discover` cannot be driven without bound by a caller holding only the anon key**, and
   what bounds it is a mechanism that survives a deploy and several concurrent function instances
   — not an in-memory counter, for `20261011020000`'s stated reason.
2. **The three public proxies stay public.** No answer to any question here makes
   `mal-anime-detail`, `mal-discover` or `mal-recommendations` require a Supabase session; that
   decision is defended in all three headers and in `prd/47`, and reversing it is out of scope.
3. **A legitimate user never meets the ceiling.** The figure is derived on paper from the app's own
   worst-case behaviour (Discover paging at `BROWSE_PAGE_SIZE = 25`, a Recommendations refresh, a
   search session), written into the constant's own comment, and **not read off what felt safe**.
4. **A refusal says what happened**, in a sentence the screen can show. `errorMessage.ts` discards
   a 500 in favour of the generic fallback, so a ceiling returned at 500 refuses the user without
   telling them why — plan 79 step 4's lesson, and the reason it used 413.
5. **No MAL response and no user data reaches a log.** `CLAUDE.md`: no secrets, tokens or PII in
   logs; the existing budget log (`mal-import`:213) is the model — the figure and nothing else.
6. **Guest parity is preserved or its loss is deliberate.** `SPECS.md` §1 makes a guest a real
   `auth.uid()` with full read/write; a ceiling that makes Discover worse for guests than for
   signed-in users is a product decision, and q4 asks it rather than assuming it.
7. **The §6 reasoning is written down once**, as ours rather than as a clause, where the next
   session will find it — so this is not re-litigated from memory a fourth time.

## Scope

**In:** `supabase/functions/mal-discover/index.ts`; one migration, if q1's answer needs one; one
`_shared/` module for the ceiling decision, import-free so Jest can execute it (the
`_shared/pushTargets.ts` / `_shared/importBudget.ts` precedent); one test; one `SPECS.md` §4
sentence; the pool entry marked promoted.

**Out, each with a reason:**

- **The CORS wildcard itself.** Not access control, so changing it fixes nothing in this problem.
  If it is ever worth doing it is a separate, cosmetic plan — and note `mal-oauth-callback` is the
  **only** function that does *not* send the wildcard, and also the only one with `verify_jwt` off,
  which is the inversion of what anyone would guess.
- **Making the public proxies require a session.** Criterion 2.
- **`mal-import`'s `details` phase.** Cache-first, session-gated, capped at 50 by a derived figure.
  The entry's named target, and measurement says it is the wrong one.
- **CAPTCHA.** Supabase's own documented mitigation for anonymous-sign-in abuse, and irrelevant
  here: the three proxies take no sign-in to reach.
- **Deleting accumulated anonymous users.** `delete from auth.users` is SQL this project cannot run
  (memory, and `docs/research/supabase-anonymous-signin-limits.md`'s own warning).
- **Any per-IP scheme implemented in the function.** Supabase's answer is bring-your-own-Redis;
  there is no dependency budget here for that, and `x-forwarded-for` is caller-controlled.

## Open questions

**q1, asked alone, because every other answer depends on it: what is a ceiling on `mal-discover`
keyed on, given that the function has no user?**

(a) **A server-side cache on the `browse:` key space, and no ceiling at all.** `season` and
`ranking` are a tiny, enumerable key space — the same shape `mal-anime-detail` already caches — so
a server-side cache would make repeated calls cost MAL **nothing**, which is what guardrail #3's
"cache results" asks for in the first place. **It does not bound `search`**, whose key space is
unbounded by nature. Cheapest, fixes the majority of the surface, and leaves the sharp edge.

(b) **A ceiling keyed on the JWT's `sub` where there is one, and a shared bucket where there is
not.** Honest about what it can do: it bounds signed-in and guest callers individually and gives
every bare-anon-key caller one common allowance. The shared bucket is a **denial-of-service against
our own logged-out web visitors** the moment anyone abuses it, which may be disqualifying.

(c) **(a) for `season`/`ranking` plus a ceiling on `search` alone**, keyed as in (b). Matches the
measurement: cache the cacheable, bound the uncacheable, and accept the shared bucket only on the
one branch where no cache can help. **Recommended** — but it is the largest of the three and q1 is
asked alone precisely so this is your call and not a session's.

(d) **Decline, and write the §6 reasoning down instead.** A live option and not a formality: the
burden is one MAL request per call against an API with no documented rate limit, nobody has observed
abuse, and criterion 7 is satisfiable on its own. **If this is the answer the plan is steps 6 and 7
only** — and the entry below it in "What is still owed" was retired on exactly this kind of
reasoning, so the precedent exists.

**q2 — if a cache goes in (q1 a or c), does `mal-discover` share `api_cache` or get its own key
space?** Recommendation: **share it, with a new `discover:` prefix**, and extend
`20261126000000`'s per-key-space RLS so clients cannot author one — the migration's own comment
already explains why the policy is per-key-space rather than all-or-nothing, so the shape is
precedented. ⚠️ **And bump the version segment**: `CLAUDE.md` requires it whenever the requested
`fields` change, and `BROWSE_FIELDS` here differs from the client's.

**q3 — what is the TTL?** The shared table is 30 days. Recommendation: **a shorter TTL for
`season`**, because the current season's ranking genuinely changes, and 30 days for `ranking`. This
needs a figure derived rather than picked, and q3 is where you set the derivation, not the number.

**q4 — does a signed-in user get a higher allowance than a bare anon-key caller?** Recommendation:
**yes, and guests count as signed-in** (`SPECS.md` §1's parity). The cost is that a logged-out
visitor browsing Discover on the web gets the shared bucket.

**q5 — what does a refusal look like to the user?** Recommendation: **429 with a worded sentence**,
not 500, and the sentence says "too many requests, try again in a few minutes" without naming the
mechanism. Criterion 4, and plan 79 step 4's 413 is the model.

**q6 — is the ceiling tested, and how?** Recommendation: the decision function lives in an
import-free `_shared/` module that **Jest executes**, with the arithmetic asserted rather than the
source text — `prd/65`'s one surviving mutation is the warning here: *a source-text assertion that
names a symbol rather than its place is vacuous.*

**q7 — check `CD`'s shape.** Recommendation: **two parts, both yours** — Discover still pages
normally after the deploy (the regression half, which matters more than the ceiling half), and one
`curl` loop against the function with the anon key showing the refusal. ⚠️ **The `curl` half needs
the anon key in a shell**, so it is yours to run and the line must say so.

## Edge cases

1. **A cache hit must not change what Discover shows.** `season` paging is offset-based and
   `hasMore` is derived from the returned length against `BROWSE_PAGE_SIZE`; a cache that returns a
   short page would end the list early.
2. **The ceiling must not fire during the initial import.** The import drives Discover-adjacent
   reads; if any of them route through a bounded path, a first-run user meets the ceiling on their
   first day. Criterion 3 is what this is measured against.
3. **Two devices, one account.** The atomicity `model_call_consume` exists for — phone and browser
   tab both reading "24 of 25" — applies to any new counter identically.
4. **A shared bucket already exhausted when a legitimate visitor arrives.** The honest consequence
   of q1 (b)/(c), and the reason (a) is on the list.
5. **`search` with an empty or one-character query.** Already refused by `validateDiscoverRequest`,
   but a ceiling must not count a refused request as a MAL call — nothing reached MAL.
6. **The ceiling's own table write failing.** Fail **open** or **closed**? Recommendation: open,
   with a log — a Postgres blip must not take Discover down — and this is the one place where that
   trade is written rather than defaulted.
7. **`fresh: true`.** The Recommendations refresh button bypasses the cache deliberately (plan 61
   step 3). If a `discover:` cache gains a bypass, it must not become the way around the ceiling.

## Implementation plan

**Step 0 — a gate, and it is yours.** q1 is answered before anything is written, because (a), (c)
and (d) are three different plans. **No code until it comes back.**

**Step 1 — the §6 reasoning, written down (criterion 7).** One paragraph, in
`mal-discover/index.ts`'s header, saying what bounds this function and what does not, and stating
the §6 duty as **ours** rather than as a threshold. **This step lands under every answer to q1,
including (d)** — it is the whole of the plan under (d) and the first thing to read under the
others.

**Step 2 — the server-side cache** (q1 a/c, q2, q3): `readCachedOne`/`writeCachedOne` on a
`discover:` key space, version segment set from this function's own `BROWSE_FIELDS`, with the RLS
extension as its own migration.

**Step 3 — the ceiling decision**, as an import-free `_shared/` module, with the figure derived on
paper in its own comment from the app's worst case (criterion 3).

**Step 4 — wire it into the handler**, ahead of `malGetPublic` and **after** the validator, so a
refused request costs no allowance (edge case 5), answering 429 with a worded sentence (q5).

**Step 5 — the test** (q6): Jest executes the module, asserts the arithmetic, and the mutation bar
is run per guard with any survivor written into the test's own header.

**Step 6 — the documentation.** One `SPECS.md` §4 sentence on where Discover's rate is now bounded,
the pool entry marked promoted, and this file deleted when the last step lands. **No `CLAUDE.md`
change** — guardrail #3 already says the caching and the loop discipline are ours; this adds no
seventh guardrail (that count is pinned by a test).

**Step 7 — the deploy and `CD`** (q7). One function deploy, plus a migration under q1 (a)/(c).
Yours.
