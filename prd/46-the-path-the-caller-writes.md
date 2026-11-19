# prd/46 — The path the caller writes

Round thirty's pick. **The carried candidate** — brought by round twenty-nine, offered then and not
taken, carried forward in `build_plan.md`'s "What is still owed" with its reading already paid for.
Written 2026-11-19. **Awaiting sign-off: nine open questions, and q1 is asked alone because its
answer decides whether this plan has three steps or five.**

The surface is `supabase/functions/mal-discover/index.ts` (one handler, three branches), one new
import-free module under `supabase/functions/_shared/`, its `__tests__/` mirror, and one sentence
in `SPECS.md` §4. No migration, no client change, no change to what MAL is asked for, no change to
`api_cache`'s key space or TTLs.

---

## What was verified in the sitting, and what it changed

**The entry as carried said: "`mal-discover` is the only public MAL proxy that validates nothing,
and the one that interpolates caller strings into a MAL path." Both halves are true and both were
re-measured. But the first thing the verification found is that the obvious way to widen this plan
is already somebody else's, and the second is that a plausible fix for it does not work.**

### 1. The widening is already plan 55's, and this plan must not take it

The natural instinct on reading the entry is "then `mal-push` has the same defect, with a bearer
token and a PUT" — and it does: `mal-push/index.ts`:22 annotates the body (`const { targets }:
{ targets: PushTarget[] }`) without checking it, `:27` interpolates `target.malId` into the path,
and `target.status` reaches MAL unvalidated against SPECS.md §8's named three. **All of that is
already written up, in detail, as plan 55 (`prd/41-the-export-that-says-nothing-happened.md`),
signed off 2026-11-18 and not yet built.** Its Scope names `mal-push/index.ts` — "the validation
gate" — in the first line of its **In** list, and its own §6 finding records `malProxy.ts`:57's raw
interpolation. Its **Out** list then says, in as many words: *"`mal-discover`'s unvalidated fields.
Real, found by the same reading, and q6 recommends leaving it out with its own entry in 'What is
still owed'."*

**So this plan is the entry plan 55 deliberately created, and its boundary is already drawn by the
plan next door.** Nothing here touches `mal-push`, `malPutAuthed`, or the push's wire gate. The one
thing that does cross the boundary is **shape**, and q1 is about exactly that.

### 2. The traversal is real, escapes `/v2` entirely, and percent-encoding defeats the obvious check

Measured, not recalled — `buildUrl` (`_shared/malProxy.ts`:25-29) hands the interpolated path to
`new URL()`, so WHATWG normalisation applies:

| `body.year` / `body.season` | the URL actually fetched |
|---|---|
| `2024` / `summer` | `…/v2/anime/season/2024/summer?fields=…` |
| `../../../../users/@me/animelist/x` / — | `https://api.myanimelist.net/users/@me/animelist/x?fields=…` |
| `%2e%2e` / `%2e%2e/users/@me` | `https://api.myanimelist.net/v2/users/@me/…` |
| `2024#` / `summer` | `…/v2/anime/season/2024?fields=…#/summer` |
| `2024?nsfw=true` / `summer` | `…/v2/anime/season/2024?nsfw=true%2Fsummer&fields=…` |

Four things follow, and the third and fourth are the ones that change what gets built:

- **The traversal leaves `/v2`.** It is not confined to the API version prefix.
- **`%2e%2e` normalises too**, so **a check that rejects a literal `..` substring is not a fix.**
  This is the single most important line in this section: the cheap-looking guard is unsound.
- **A `#` truncates the path** — everything after it becomes a fragment, which `fetch` does not
  send — so a caller can also *shorten* the path, not only lengthen it.
- **A `?` injects a real query parameter.** `nsfw=true` arrives as a genuine param. Our own
  `fields`, `limit` and `offset` are written with `searchParams.set`, so they cannot be
  *overridden*; a parameter we never set can be *added*.

### 3. The host cannot be changed, and the carried entry never said so

`anime/season///evil.example.com/summer` parses as a **path**, not an authority: the base is already
an absolute `https://api.myanimelist.net/...`, so the host survives. **This is not SSRF to an
arbitrary origin.** The blast radius is every path on `api.myanimelist.net` reachable with an
`X-MAL-CLIENT-ID` header and no bearer — which is MAL's public surface and nothing else. Recorded
here because a sign-off should not be asked to price this as something it is not: no user list is
reachable, no token is reachable, and `users/@me/*` returns 401 to a client-id header.

**What is left, after that discount, is still worth fixing**: it is our `MAL_CLIENT_ID` being
steered at paths we never chose, which is guardrail #3's §6 "unreasonable burden" duty — the one
obligation in the agreement with no number in it and therefore the one we discharge by conduct
rather than by threshold. `offset` is unbounded on all three branches, which is the same duty.

### 4. The precedent the entry cites is the weaker of the two in the repo

The entry points at `mal-anime-detail`:16 and `mal-recommendations`:31 — both
`if (typeof id !== 'number') return jsonResponse({ error: 'id must be a number' }, 400)`. **`typeof
x === 'number'` admits `NaN` and `Infinity`**, which reach MAL as the literal paths `anime/NaN` and
`anime/Infinity`. The stricter precedent is in the same tree and the entry does not mention it:
**`mal-import`:135** filters `typeof id === 'number' && Number.isFinite(id)` **and caps the array
at `MAX_IDS_PER_REQUEST = 100`**. That is the shape to copy.

### 5. The allowlist this plan needs is already written down twice, in the repo, as data

Nothing here has to be invented, and this is the finding that makes the plan small:

- **`20261023000000_api_cache_browse_key_shape.sql`** constrains the cache key to
  `^browse:v[0-9]+:(ranking:[a-z0-9_]{1,40}|season:[0-9]{4}:[a-z]{1,10}):[0-9]{1,7}$` — a four-digit
  year, a short lowercase season, a seven-digit offset, a `[a-z0-9_]` ranking type. Its own comment
  states the reason: *"`rankingType` comes from MAL's fixed ranking-type enum, `season` from
  `currentSeason()`'s four literals (src/domain/seasonTiming.ts:20-23), the year is four digits and
  the offset is a page cursor we compute. Nothing user-typed reaches it."*
- **`src/domain/seasonTiming.ts`:14** types the season as `'winter' | 'spring' | 'summer' | 'fall'`.

**So the database already refuses what the Edge Function accepts.** The constraint is the stricter
boundary, and it is the one that cannot be reached by a caller holding the anon key — which is the
whole asymmetry this plan closes. The migration's "nothing user-typed reaches it" is true of the
*client's* key and false of the *function's* body.

### 6. The real client value space is four seasons and exactly one ranking type

`app/(tabs)/discover.tsx`:70 is the **only** `RANKING` call site in the app and it sends
`rankingType: 'all'`. Seasons come from `currentSeason()` / `nextSeason()`
(`seasonTiming.ts`:18-37), which can only produce the four literals and a number year. Offsets are
multiples of `BROWSE_PAGE_SIZE`. Search alone is free text, and it is the one value that does **not**
reach a path — it goes to `q` via `searchParams.set`, where `new URL` escapes it.

### 7. A rejection from this gate is user-visible prose, by construction

`src/api/edgeFunctions.ts`:34 wraps a non-2xx body in `UserFacingError` whenever
`isUserFacingEdgeStatus(status)`, and that predicate (`errorMessage.ts`:76-82) is **true for 400**.
So the siblings' existing `'id must be a number'` *would* be shown to a user verbatim if it ever
fired. It never fires from this app's own client — which is the point — but the wording of this
gate's 400 is a decision rather than a detail. That is q7.

### 8. A pure, import-free module under `_shared/` can be unit-tested by Jest for real

The repo has both patterns and they are not equivalent. Most Edge Function tests read source **as
text** (`deleteAccount.test.ts`, `tasteProfileFunction.test.ts`, `sharedLibraryFunction.test.ts`,
`detailFields.test.ts`). But **`__tests__/oauthOrigin.test.ts`:9 imports
`../supabase/functions/_shared/oauthOrigin` directly**, and that module's header says why it can:
*"Deliberately free of imports and of `Deno.` globals, so the one piece of this with real decision
logic can be imported and tested directly by Jest … instead of having its source text asserted."*

**That precedent is available to this plan and it is strictly better than a source scan**: a text
assertion can only prove that a check is *mentioned*, where an import can prove the check is
*right*, with every expectation derived from the value space on paper. It is also why q1 and q8
interact and are asked in the same round.

---

## Problem

**`mal-discover` is the one function in this repo that puts a caller-supplied string into a MAL URL
path without looking at it, and the three things it accepts are each enumerable in a single line.**

1. `index.ts`:25 — `` `anime/season/${body.year}/${body.season}` ``. Both values arrive from
   `req.json()` and are never inspected. `new URL()` then normalises `..` and `%2e%2e` away, so the
   caller chooses the path, not us. The credential sent with it is `MAL_CLIENT_ID`.
2. `index.ts`:27 — `ranking_type: body.rankingType`, unchecked. It reaches a query parameter rather
   than a path, so it cannot reshape the URL, but it can be any string at all.
3. `index.ts`:21 — `const offset = body.offset ?? 0`, unchecked and unbounded on all three
   branches, coerced by `String()` in `buildUrl`, so `offset: 'abc'` is sent to MAL as `offset=abc`.

`verify_jwt` is on (default; `config.toml` exempts only `mal-oauth-callback`), and it is satisfied by
**the anon key, which ships in every client bundle**. So "authenticated" is not a barrier here: the
caller is anyone who has opened the web app.

**What this is not:** a path to anyone's list, to a token, or to another host. See finding 3. What
it is: our one MAL credential aimed at paths we did not choose, unbounded paging, and a boundary the
two sibling proxies already hold and the database already holds more strictly than either.

## Success criteria

1. `mal-discover` rejects, with a 400 and no MAL call made, every request whose `year`, `season`,
   `rankingType`, `query` or `offset` falls outside the value space this app can produce.
2. **A path-traversal attempt is refused by what the value *is*, never by what it looks like** — no
   `..` substring check, no `encodeURIComponent` patch, nothing that `%2e%2e` walks past.
3. Every legitimate request the app makes today still succeeds, byte-identically: same path, same
   `fields`, same `limit`, same `offset`, so **no `api_cache` key changes and no cache re-warm is
   triggered** for any account.
4. The gate's decision is a **named, exported, import-free function** with a `__tests__/` mirror
   whose every expectation is derived from the value space on paper, and which is mutation-checked:
   each mutation fails its own case and no other.
5. The three cache-key components the gate admits are **no looser than
   `api_cache_key_shape`'s own regex**, so the function can no longer accept a value the database
   would refuse.
6. `offset` is bounded.
7. Zero change to `src/`, to `app/`, to any migration, to `BROWSE_FIELDS`, to `BROWSE_PAGE_SIZE`, or
   to `PERSISTED_CACHE_VERSION`.
8. Nothing in `mal-push`, `malPutAuthed` or `malProxy.ts` is touched — plan 55 owns all three, and a
   double-fix there is a merge conflict with a signed plan.

## Scope

**In:**

- `supabase/functions/mal-discover/index.ts` — the gate, and the 400 it returns.
- One new module under `supabase/functions/_shared/` (q1), import-free and free of `Deno.` globals.
- One new `__tests__/` file (q8).
- `SPECS.md` §4 — one sentence naming where Discover's value space is enforced, mirroring the
  sentence plan 55 adds to §8.
- `build_plan.md` — plan 60's section, and the "What is still owed" entry retired.

**Out, explicitly:**

- **`mal-push`, `malPutAuthed` and `malProxy.ts`:57.** Plan 55's, signed 2026-11-18, unbuilt. See
  finding 1. The temptation to fold them in is the main way this plan goes wrong.
- **`_shared/cors.ts`'s `Access-Control-Allow-Origin: '*'`.** Offered as a fold on 2026-11-19 and
  **declined by the user again on 2026-11-19, in this round's asking.** Stays a note.
- **`mal-anime-detail`:16 and `mal-recommendations`:31.** Their `typeof id !== 'number'` admits
  `NaN`/`Infinity` (finding 4). Real, cheap, and still **out** — tightening them is a third plan's
  one-liner and folding it here would make this plan about four functions instead of one. Recorded
  as its own entry in "What is still owed" when this lands.
- **Rate limiting, a request budget, or any per-caller quota** on the public proxies. A different
  problem with a different shape (`model_call_quota` is the in-repo precedent) and not this one.
- **`new URL()` itself.** It is doing exactly what it specifies; the defect is upstream of it.
- **`api_cache` value-level cache poisoning.** Found in this sitting and **deliberately not folded
  in** — see the new candidate entry this plan adds to "What is still owed". It is a Postgres
  policy question, not a proxy question.
- Any change to what Discover shows, how it pages, or what it caches.

---

## Constraints

- **A wire gate is not domain logic, and plan 55 already argued this.** `CLAUDE.md`'s Conventions
  bar Edge Functions from being "a second home for domain logic"; `prd/41`'s Constraints answer it
  for the push — a gate refuses a value outside the contract, where domain logic *decides* which
  value to send. The same answer holds here and is **cited rather than re-derived**. `groupIntoSeries`
  and friends stay client-side; nothing moves.
- **The gate must reject, not repair.** No clamping an out-of-range offset, no lowercasing a season,
  no coercing a numeric string to a number. A repaired request is a request the client never made,
  and it would make the function's behaviour differ from the database's `check` constraint for the
  same value.
- **`%2e%2e` is the test case that disqualifies the cheap fix** (finding 2). Any answer that
  inspects the string for dangerous *characters* rather than checking the value against its
  *domain* is wrong, and the test must contain this case for that reason.
- **No `api_cache` key may change.** Criterion 3 is load-bearing: the cache is shared across every
  account, and `CLAUDE.md` forbids wiping it from client code. A gate that altered a legitimate
  request's path would orphan warm rows for everyone.
- **The error voice is already set by the siblings** (`'id must be a number'`), and by
  `shared-library`'s opposite rule — *"a public endpoint that narrates schema errors is handing a
  stranger a map."* Both apply, and they pull in different directions. q7.
- **The MAL ranking-type set is not in `docs/research/`.** `mal-api-v2-fields.md` documents
  `media_type`'s seven values verbatim; it says nothing about `ranking_type`. So any answer to q4
  that needs MAL's documented set needs a **read**, and the standing rule is to read the page, never
  answer from memory. This is why q4's recommendation is the one that needs no read.

## Edge cases

- **`offset` omitted.** `body.offset ?? 0` today; must stay valid and still mean 0.
- **`offset` as a numeric string** (`'25'`). Rejected, not coerced — nothing in the app sends one.
- **`year` as a number vs a string.** `callMalDiscover`'s type says `number`; a four-digit *string*
  reaches the same path today. Rejected: `typeof === 'number'` is the contract.
- **A year outside MAL's catalogue** (`1200`, `9999`). In the value space of "a four-digit integer"
  but not of "a season MAL has". The gate's job is the former; MAL answers the latter with its own
  404, and that 404 already has a path through `describeError`. q3 decides whether a range is
  imposed anyway.
- **`season` in the wrong case** (`'Summer'`). Rejected, not lowercased — see Constraints.
- **An unknown `type`.** Already a 400 at `:31` and unchanged. Note that an **absent** `type` also
  lands there, correctly.
- **A body that is not JSON at all.** `req.json()` throws, the outer `catch` returns a 500. Today's
  behaviour; q6 decides whether a malformed body deserves the 400 it arguably is.
- **A guest.** Identical treatment — the gate reads the body, never the caller.
- **The `#` and `?` cases from finding 2.** Both are refused by a domain check on `season`/`year`
  without being named as characters. The test names them anyway, because the next person's instinct
  will be to add a character filter.

---

## Open questions

### Asked alone — it decides the plan's shape

**q1. Where does the gate live, and is it one module or inline checks?**

The four-for-four lesson applies: this answer changes the step count, the test's *kind* (q8), and
whether `_shared/` grows a file.

- **(a) One import-free module, `supabase/functions/_shared/discoverRequest.ts`, exporting a pure
  validator; `index.ts` calls it and returns 400 on a refusal. — RECOMMENDED.** It is the only
  answer that makes criterion 4 reachable: `oauthOrigin.ts` is the in-tree precedent for exactly
  this (finding 8), and the real test it enables is the difference between proving the check exists
  and proving it is right. Five steps.
- (b) Inline `if` checks in `index.ts`, matching the two siblings' one-liners. Cheapest, and the
  test can then only be a source scan. Three steps.
- (c) A shared validator used by **both** this function and plan 55's push gate. Rejected in the
  writing: it couples an unbuilt signed plan to this one, and two call sites do not earn a shared
  abstraction. The *shape* should match; the code should not be shared.

### Asked after q1 — the value space, four questions that interact

**q2. How strict is `season`?**
- **(a) The four literals from `seasonTiming.ts`:14 — `winter|spring|summer|fall`. — RECOMMENDED.**
  It is the type the client already has, it is what MAL documents, and it is what the migration's
  comment already claims is true.
- (b) `/^[a-z]{1,10}$/`, matching `api_cache_key_shape` exactly and no more.

**q3. How strict is `year`?**
- **(a) `Number.isInteger` and `1000 ≤ year ≤ 9999`, matching the constraint's `[0-9]{4}`. —
  RECOMMENDED.** Finite by construction, so finding 4's `NaN`/`Infinity` hole is closed, and no
  value the gate admits can be refused by the database.
- (b) A real catalogue range (e.g. `1917 ≤ year ≤ current + 5`). Tighter, and it dates: a hardcoded
  upper bound is a thing that silently expires.

**q4. How strict is `rankingType`?**
- **(a) An allowlist of the one value the app sends — `'all'` — with a comment naming
  `discover.tsx`:70 as its only producer. — RECOMMENDED**, and it is the one answer needing no
  vendor read (see Constraints). Adding a ranking row later is a code change that already has to
  touch the client and the key space; failing loudly at the gate during that change is the correct
  outcome, not a trap.
- (b) MAL's documented `ranking_type` set. **Requires a read** and a `docs/research/` file, since
  `mal-api-v2-fields.md` does not cover it.
- (c) `/^[a-z0-9_]{1,40}$/`, matching the constraint. Weakest: it admits every string the database
  would store and checks nothing about meaning.

**q5. How strict is `offset`?**
- **(a) `Number.isInteger`, `0 ≤ offset ≤ 9_999_999`, matching the constraint's `[0-9]{1,7}`. —
  RECOMMENDED.** Satisfies criterion 6 without inventing a number.
- (b) A multiple of `BROWSE_PAGE_SIZE`. Rejected in the writing — `limitNodes` trims after the
  fetch and the "View all" grid's cursor is not guaranteed aligned, so this risks refusing a
  legitimate request.

**q6. Is `query` (search) validated, and is a malformed body a 400?**
- **(a) `typeof query === 'string'`, non-empty after trim, with a length cap (say 200), and **no
  charset restriction**; a non-JSON body becomes a 400 rather than a 500. — RECOMMENDED.** The
  charset half is the live lesson from `20261021000000`, quoted in the browse-key migration: an
  over-tight pattern over user-typed text "fails invisibly on the first unanticipated input", and
  this value reaches a query parameter that `new URL` escapes, not a path.
- (b) Leave `query` alone entirely. Defensible — it cannot reshape the URL — but it leaves the
  gate's coverage uneven for no gain.

### The reporting and the test

**q7. What does the 400 say?** Finding 7: a 400's body is shown to the user verbatim.
- **(a) A short developer-voiced message, matching the siblings — e.g. `'Unrecognised discover
  request.'` — with a comment recording that it is unreachable from this app's own client. —
  RECOMMENDED.** Writing user prose for an unreachable state invents a sentence nobody reads and
  implies the state is reachable; one voice across the three proxies is worth more.
- (b) A user-voiced sentence, because `isUserFacingEdgeStatus` makes it user-visible whatever we
  intend.
- (c) Return 500 so it falls through to the caller's fallback. Rejected: a malformed request is not
  a server error, and 500 is the one status the client's own rule excludes from display.
- **Either way, one obligation: the message must not echo the rejected value back.** That is both
  guardrail "no PII in logs" hygiene and `shared-library`'s rule about not handing a stranger a map.

**q8. What is the test, and what does it assert?** Depends on q1.
- **(a) If q1 is (a): a direct-import unit test, `__tests__/discoverRequest.test.ts`, on the
  `oauthOrigin.test.ts` pattern. — RECOMMENDED.** Cases derived on paper from the value space, and
  **it must include `'%2e%2e'` and `'../..'` as `season`/`year` values, plus `#` and `?`** — not
  because the gate inspects characters, but because the next person's instinct will be to make it,
  and these cases fail if anyone replaces a domain check with a character filter.
- (b) If q1 is (b): a source scan, which can assert only that each of the four fields is mentioned
  in a check. Weaker, and criterion 4 would have to be relaxed to fit it — which is the failure
  plan 46's ordering lesson exists to prevent.

**q9. Does `SPECS.md` §4 gain a sentence?**
- **(a) Yes — one sentence naming the enforced value space and the fact that the database constraint
  and the function now agree, mirroring the sentence plan 55 adds to §8. — RECOMMENDED.** §4 is
  where Discover's behaviour is specified and it currently says nothing about the boundary.
- (b) No; leave it to the code comments.

---

## Steps

*Contingent on the sign-off; q1(b) removes step 1 and merges step 2 into it, giving three steps.*

1. **The validator, as a pure import-free module.** `supabase/functions/_shared/discoverRequest.ts`
   (q1(a)), with the value space from q2–q6 and no `Deno.` globals, plus
   `__tests__/discoverRequest.test.ts` (q8(a)) — every expected value derived on paper, the four
   finding-2 cases present, and mutation-checked so each mutation fails its own case and no other.
   **Check:** the user runs `npx jest __tests__/discoverRequest.test.ts` and sees it green, with the
   case count matching the number named in the commit. Failure looks like: a mutation that no case
   catches, which the commit must report rather than hide.
2. **The gate is wired in.** `mal-discover/index.ts` calls the validator first and returns q7's 400
   before any `malGetPublic`. **Check:** the user deploys
   (`npx supabase functions deploy mal-discover --use-api --yes`), then opens Discover on the web
   app — "This Season", "Upcoming", "All-time greats" and one search all still load rows. Failure
   looks like: any of the four sections empty, or an error line, which would mean a legitimate
   request is being refused.
3. **The refusal, seen once.** A hand-issued request with a bad value, so the gate is observed
   rather than assumed. **Check:** the user runs one `curl` against the deployed function with
   `{"type":"season","year":"../../users/@me","season":"x"}` and the anon key, and sees a 400 with
   q7's message and no MAL response. Failure looks like: a 200, a 500, or any MAL JSON.
4. **`SPECS.md` §4's sentence** (q9(a)), plus the `api_cache` cross-reference: the function and
   `api_cache_key_shape` now admit the same value space, and whichever is changed first, the other
   is the thing that must move with it. **Check:** the user reads the sentence and it says that.
5. **`build_plan.md`:** plan 60's section written, the "What is still owed" entry retired, and the
   two entries this sitting leaves behind added — the `typeof id` loosening in the two sibling
   proxies, and the `api_cache` value-level poisoning finding. **Check:** no code; the user reads
   the two new entries and agrees they are candidates rather than defects already decided.

---

## SIGNED OFF 2026-11-20

**The day after it was written. All nine questions. Eight as recommended, and q5 **not** — the
user took the looser of its two bounds after being shown that the PRD's reason for rejecting the
tighter one was false. That one deviation is the first thing below, because a later session will
otherwise "fix" it.**

**q1 (a)** — one import-free `_shared/discoverRequest.ts`, asked alone. Five steps.
**q2 (a)** — the four literals from `seasonTiming.ts`:14.
**q3 (a)** — `Number.isInteger` and `1000 ≤ year ≤ 9999`.
**q4 (a)** — allowlist the one value the app sends, `'all'`, with a comment naming
`discover.tsx`:70 as its only producer. No vendor read needed, which was the point: re-checked on
the day, `docs/research/` contains **no** mention of `ranking_type` by any spelling.
**q5 (a)** — integer, `0 ≤ offset ≤ 9_999_999`. **Not (b).**
**q6 (a)** — `typeof query === 'string'`, non-empty after trim, capped at 200, **no charset
restriction**; a non-JSON body becomes a 400 rather than today's 500.
**q7 (a)** — one developer-voiced message, matching the siblings, with the standing obligation that
it must not echo the rejected value back.
**q8 (a)** — determined by q1: a direct-import unit test on `oauthOrigin.test.ts`'s pattern.
**q9 (a)** — one sentence in `SPECS.md` §4.

### The one deviation, and why a later session must not undo it

**q5(b) — "also a multiple of `BROWSE_PAGE_SIZE`" — was offered with its blocker already removed and
was still declined.** The PRD's written reason for not recommending it (*"`limitNodes` trims after
the fetch and the 'View all' cursor is not guaranteed aligned, so this risks refusing a legitimate
request"*) **is wrong, and the sign-off measured it**: `usePaginatedDiscover` is the only non-zero
offset producer in the app, it starts at 0 and only ever adds `BROWSE_PAGE_SIZE`, and
`fetchDiscoverPage` — the path every other caller takes — passes no options at all and so always
sends 0. **Every offset this app can produce is a multiple of 25**, and 400,000 scroll pages would
be needed to reach the bound q5(a) sets.

So the tighter check was available, free (the constant is already in `index.ts`:10 for `limit`), and
refused. **The reason is therefore not the alignment claim**, and a future session that re-derives
the alignment fact must not read it as licence to add `offset % BROWSE_PAGE_SIZE === 0`. It was
decided against on the day, knowing that. **What q5(a) leaves admitted, stated plainly: `offset=37`,
which nothing in the app produces.** That is accepted.

**One consequence a builder needs:** because q5(a) imposes no multiple-of check, **the shared module
needs no page-size constant at all.** `BROWSE_PAGE_SIZE` stays in `index.ts` and is not moved or
duplicated.

### What re-reading the answers together found — three things, and the second is nobody's question

**1. q2(a) and q3(a) together close the traversal by construction, not by inspection.** With
`season` restricted to four literals and `year` to an integer in range, `` `anime/season/${year}/${season}` ``
contains **no caller-supplied string at all** — so `..`, `%2e%2e`, `#` and `?` are all unreachable
because there is nothing for them to be *in*, not because anything looks for them. **The test must
still carry those four cases** (Constraints say so), and a builder should know they will pass
trivially, failing the `season` allowlist. That is the correct outcome and not a sign the cases are
redundant: they are there so that replacing a domain check with a character filter fails loudly.

**2. q7(a) and q1(a) pull apart on granularity, and the no-echo obligation resolves it.** "Matching
the siblings" means one *voice*, but the siblings return a **field-specific** message
(`'id must be a number'`), while one validator returning one answer gives a **single** message for
every refusal. Two reasons the single message is right rather than a compromise: a per-field message
would widen the validator's signature to carry a reason string nobody reads, and — decisively — a
per-field message **names which value was rejected**, which is exactly what q7's standing obligation
forbids under every option. **So: one message, not per-field, and that is a requirement and not a
shortcut.** The malformed-body 400 from q6(a) shares it.

**3. q6(a)'s 400 cannot live inside the validator.** `req.json()` throws **before** the validator
sees anything, and the validator takes `unknown`, not a `Request`. So the malformed-body case is a
`try`/`catch` around `req.json()` in `index.ts`, and putting it in the module is the obvious wrong
place to reach for.

### Criterion 5 measured, since it is the one that could have failed silently

Every bound the answers chose is **no looser than `api_cache_key_shape`'s own regex**, checked
component by component rather than asserted:

| component | the gate admits (q2–q5) | the constraint admits | verdict |
|---|---|---|---|
| `year` | integer 1000–9999 | `[0-9]{4}` | exactly equal |
| `season` | `winter\|spring\|summer\|fall` | `[a-z]{1,10}` | strictly tighter |
| `rankingType` | `all` | `[a-z0-9_]{1,40}` | strictly tighter |
| `offset` | integer 0–9,999,999 | `[0-9]{1,7}` | **exactly equal** (both max 9,999,999) |

And no legitimate request is refused: `currentSeason()` returns 2026 and `nextSeason` can reach
2027, both inside q3's range; all four season literals are lowercase and ≤ 6 characters.

### The signature the answers imply, so step 1 is not designed twice

```ts
// supabase/functions/_shared/discoverRequest.ts
// No imports, no `Deno.` globals — oauthOrigin.ts's rule, so Jest can import it (q8).

export type DiscoverRequest =
  | { type: 'season'; year: number; season: string; offset: number }
  | { type: 'ranking'; rankingType: string; offset: number }
  | { type: 'search'; query: string; offset: number };

/** The request, with `offset` defaulted, or null when it is outside the value space. */
export function validateDiscoverRequest(body: unknown): DiscoverRequest | null;
```

Three things fixed by that signature: it returns **`null`**, never a throw and never a reason string
(finding 2); `offset` is **non-optional on the way out**, so the gate owns the default and
`body.offset ?? 0` leaves `index.ts`:21; and the module's own `DiscoverRequest` replaces the local
type at `index.ts`:12-15 rather than sitting beside it.

### The steps as signed off — five

1. `_shared/discoverRequest.ts` + `__tests__/discoverRequest.test.ts`, with the `%2e%2e`, `../..`,
   `#` and `?` cases present, mutation-checked.
2. The gate wired into `mal-discover/index.ts`, including q6's `try`/`catch` around `req.json()`.
3. The refusal seen once, by hand, against the deployed function.
4. `SPECS.md` §4's sentence plus the `api_cache_key_shape` cross-reference.
5. `build_plan.md`: plan 60's section, the owed entry retired, the two new entries added.
