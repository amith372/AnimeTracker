# PRD 41 — The export that says nothing happened

> ## SIGNED OFF 2026-11-18 — q1 read first and alone. **The ceiling is real, it is a third one nobody modelled, and the false sentence is now a traced path rather than a hypothesis**
>
> **q1 (yes, read it) was executed the same day**:
> `docs/research/supabase-edge-function-limits.md`, with its index row. It changed the plan's shape
> and three of the questions under it.
>
> **1. The binding ceiling is the 150-second *request idle timeout*, not the wall clock and not
> CPU.** The 400 s wall clock is plan-split and the 2 s CPU budget **excludes async I/O** — four
> independent official wordings say so — and this loop is almost nothing but `await fetch`, so it
> burns wall clock at ~1 s/s and almost no CPU. What actually binds is a third ceiling the repo had
> no model of: a single `sleep` racing the whole request, armed when the worker takes over, **the
> same 150 s on free and paid**, which nothing resets. `mal-push` sends nothing until the loop ends,
> so that is the test it must pass.
>
> **2. At the user's own N it breaks.** The dialog shows **50–200** (q1's second half, answered by
> the user). The 504 fires at **N ≳ 150 / L** — ~300 at 0.5 s per PUT, 150 at 1.0 s, 75 at 2.0 s —
> so **200 targets require MAL to average under 0.75 s and are the case to assume breaks**. And
> because `malProxy.ts` caps each request at 20 s, **as few as 8 slow-but-not-timing-out PUTs can
> exhaust the whole 150 s.** Success criterion 7 is therefore in force, not conditional.
>
> **3. The false sentence is a traced path now, not a hypothesis.** The 504 arrives with an **empty
> body**. `edgeFunctions.ts`'s `invoke` tries `context.clone().json()`, which throws on empty, so
> `detail` stays `undefined`; the `UserFacingError` branch requires a detail, so it falls through to
> a plain `Error`, which `userFacingMessage` matches as neither network nor session — and returns
> the caller's fallback. **"Couldn't export to MyAnimeList. Your list wasn't changed." is exactly
> what a timed-out push prints.** Traced through our own client code, not inferred.
>
> **4. The disconnect finding, which nobody asked for and which decides the severity.** The function
> is **not torn down when the client disconnects** — the drop-cancel hook is commented out behind a
> `FIXME` in the runtime source. **The project is on the FREE plan** (answered by the user), so the
> worker is killed at 150 s alongside the 504 and **nothing lands behind the message**. On a paid
> plan it would go on PUTting for up to a further **250 seconds** after the user was told nothing
> changed. **Recorded because it is a migration hazard: moving this project to a paid plan makes
> this defect materially worse, and nothing else in the repo would say so.**
>
> ### The answers
>
> - **q1 — yes, read it alone.** Done. Four vendor self-contradictions recorded rather than
>   resolved (including the wall clock given three different ways across three official pages), and
>   two honest holes stated in-file: the hosted gateway is closed-source, so the 504's wire body is
>   documented but unverifiable, and which supervisor strategy the hosted platform runs is nowhere
>   stated.
> - **q2 — name the number.** *"Exported N of M to MyAnimeList before the export was interrupted.
>   Export again to finish the rest."* This was option (b), gated in the PRD on "only if q1 forces
>   it". q1 forced it, and **batching then made it the cheap option rather than the expensive one**:
>   the client drives the chunk loop, so it already holds the running total. **It also fixes the two
>   sibling messages** — a network drop or an expired session mid-sequence is caught by the same
>   client loop, so all three failure kinds get the honest count, not just the catch-all fallback.
> - **q3 + q5 — asked together, because both recommendations were wrong and the corrections
>   interact.** A new **import-free `supabase/functions/_shared/pushTargets.ts`** holds both the
>   validator and the path builder; `mal-push` imports it with the `.ts` extension, Jest imports it
>   without and **executes** it. `malPutAuthed` keeps its generic signature.
> - **q4 — as recommended**, and the premise was verified: `isUserFacingEdgeStatus` is true for any
>   4xx and `edgeFunctions.ts`:33 rethrows the unwrapped body as a `UserFacingError`, so a 400's
>   sentence **is** shown to the user verbatim.
> - **q6 — out of scope**, as recommended, with its own entry in "What is still owed". Premise
>   verified: `mal-discover` is a public read proxy, no bearer token, no write.
> - **q7 — as recommended.** Path verified: Export is a `malLinked`-gated row in the ⋯ dialog
>   (`app/(tabs)/index.tsx`:437-451) behind the confirm dialog.
> - **NEW — the ceiling mechanism, a question q1's answer created.** **Batch across invocations.**
>   The client slices `targets` into chunks well under the ceiling and calls `mal-push` once per
>   chunk, accumulating `updated`/`failed`. No migration, no new table, the Edge Function stays
>   dumb, and each invocation is bounded **by construction rather than by a number nobody derived** —
>   which is why it beat the cap option on plan 46's ordering lesson.
>
> ### Two corrections to this PRD's own text, found by verification before the asking
>
> **Both were mine, not the list's — the fourth round running where that is true.**
>
> - **q5's premise was false.** This file says executing Edge Function code in Jest is "a new
>   pattern, not a tweak". It is the repo's **established and preferred** pattern:
>   `__tests__/oauthOrigin.test.ts`:9 imports `supabase/functions/_shared/oauthOrigin` directly, and
>   that module's own header says it is written "free of imports and of `Deno.` globals" precisely
>   so it can be "imported and tested directly by Jest **instead of having its source text asserted
>   against the way `__tests__/deleteAccount.test.ts` is forced to**." No `moduleNameMapper` is
>   needed — Deno writes the specifier with the extension, Jest without.
> - **q3's reasoning was false.** This file argues against moving path safety into `malProxy.ts`
>   because it "touches four functions for one caller's bug". **`malPutAuthed` has exactly one
>   caller.** The GET helpers are separate functions and are untouched by changing it. The option
>   was still not taken, but on *layering* grounds — it would hardcode the
>   `anime/{id}/my_list_status` endpoint shape into a generic HTTP helper — not on cost.
>
> ### What changes below
>
> Scope's "Out" list loses **per-batch progress ticks**: batching partially reverses a Phase 8
> decision, and that is accepted deliberately. Per-*entry* ticks stay out. Success criterion 7 is
> unconditional. The implementation plan gains a step.

**Status: SIGNED OFF 2026-11-18, round twenty-seven's pick. Not built.**

Plan 55. Chosen by the user over three inherited candidates (the second preference signal, the
monochrome placeholder, the duplicate favicon). Brought by the round rather than inherited — the
eighth time in nine rounds — and found by reading the one path in this app that writes to something
outside it.

---

## Problem

### What the code does, in order

1. **`app/(tabs)/index.tsx`:215** computes `pushTargetCount` from the already-loaded library —
   `seriesList.flatMap(buildPushTargets).length`. Purely local, no MAL call.
2. **`index.tsx`:529-531** puts that number in the confirmation dialog: *"This will export N entries
   to your real MyAnimeList account…"*. This half is honest and stays.
3. **`MalPushRepository.ts`:31** recomputes the same list server-bound —
   `allSeries.flatMap(buildPushTargets)` — maps each to MAL's wire strings (`:40`) and makes **one**
   call, `callMalPush(targets)` (`:39`).
4. **`supabase/functions/mal-push/index.ts`:22** reads the body:
   ```ts
   const { targets }: { targets: PushTarget[] } = await req.json();
   ```
   That is a **type annotation, not a check**. It is erased at build. Nothing downstream looks at
   the value again.
5. **`:25-31`** loops serially and writes:
   ```ts
   for (const target of targets) {
     try {
       await malPutAuthed(accessToken, `anime/${target.malId}/my_list_status`, { status: target.status });
       updated++;
     } catch { failed++; }
   }
   ```
6. **`_shared/malProxy.ts`:57** issues it: `` `${MAL_API_BASE}/${path}` `` — raw template
   interpolation, no `new URL()`, no `encodeURIComponent` — with a 20-second `AbortController`
   timeout each (`:10`, `:14`) and a form body from `new URLSearchParams(fields)`.
7. **`index.tsx`:257-264** reports the success path: *"Exported N to MyAnimeList"*, or
   *"…, M failed"*.
8. **`index.tsx`:266** reports everything else:
   ```ts
   catch (e) { setSyncMessage(userFacingMessage(e, "Couldn't export to MyAnimeList. Your list wasn't changed.")); }
   ```

### The sentence that is false

**Step 5 writes as it goes.** Every PUT that returned before the invocation died has already changed
the user's real MyAnimeList list. There is no transaction, no staging, no rollback, and none is
possible — the writes are at MAL.

So whenever step 8 is reached after step 5 began, the app states the opposite of what happened. The
ways to reach it need **no crafted input and no unusual account**:

- the invocation hits an execution ceiling partway through the loop (**q1** — whether a real library
  can reach one is not knowable from this machine and must be read, not assumed);
- the Supabase gateway answers 5xx while the function is still running;
- the device loses its connection mid-call — the function keeps running to completion at Supabase
  and finishes the whole push, while the client resolves to an error;
- the user backgrounds or closes the app while the spinner is up.

In the third case the push **fully succeeds** and the user is told nothing was changed.

This is the only action in the app that edits state outside it, and `SPECS.md` §8:206 justifies
exposing it as a single tap on the strength of the confirmation dialog — *"this edits the user's
real MAL list, which is exactly the kind of hard-to-reverse, external-shared-state action that
deserves its own in-app confirmation"*. **The confirmation is honest and the outcome report is
not**, which is the worse half: a user who reads "your list wasn't changed" has been told not to go
and look.

Two neighbouring strings are wrong by implicature rather than outright, and are worth naming because
`userFacingMessage` reaches them first (`errorMessage.ts`:56-58): a dropped connection yields *"Can't
reach the server. Check your connection and try again."* and an expired session *"Your session
expired. Sign in again to continue."* Neither says the list was untouched, but both invite a retry
over an unknown amount of already-written state. **The retry itself is safe** — see "Constraints" —
and that is the sentence the user is owed.

### `mal-push` is the only Edge Function that reads a body and checks nothing

Thirteen functions, counted 2026-11-18:

| Function | Reads a client body | What it validates |
|---|---|---|
| `mal-anime-detail` | yes | `typeof id !== 'number'` → 400 |
| `mal-recommendations` | yes | `typeof id !== 'number'` → 400 |
| `mal-discover` | yes | the `type` discriminator only (else-branch 400) — **not** `year`, `season`, `rankingType` or `query`, which reach a URL path and query unexamined. See **q6** |
| `taste-profile` | yes | `readPayload`, 7 guard branches |
| `taste-candidates` | yes | `readPayload`, 9 guard branches |
| `shared-library` | yes | `readSlug` — type, trim, non-empty, else a deliberate 404 |
| `mal-session-exchange` | yes | 2 guards |
| `mal-oauth-start` | yes | 1 guard |
| `mal-import` | yes | 1 guard |
| `mal-oauth-callback` | yes (3 reads) | OAuth state/PKCE, not a client schema |
| `delete-account`, `mal-monthly-sync` | no | — |
| **`mal-push`** | **yes** | **nothing.** Not `Array.isArray(targets)`, not `typeof malId === 'number'`, not `status ∈ {plan_to_watch, watching, completed}` |

The two sibling *read* proxies both guard their single field. The one *write* proxy guards none of
its three. That is the inversion worth fixing on its own, before any argument about what it reaches.

### What that reaches, stated narrowly

**This is not privilege escalation and no other account is reachable.** The caller is already
signed in (`:18`) and already MAL-linked (`:20`), and the bearer token is their own OAuth grant
against their own list. A crafted body lets someone write to the MAL account they already control.
Say that plainly, because the finding is not a security hole and should not be sold as one.

What it defeats is **this app's own declared scope**:

- **`status` is forwarded unexamined** into the form body. `dropped` and `on_hold` are reachable.
  `SPECS.md` §8:211 says `DROPPED` is **never** pushed, and names the reason: *"deliberately left out
  to keep the feature's blast radius to exactly what was asked for."*
- **`malId` is a free path segment**, not a number. `manga/1/my_list_status` is reachable through the
  same PUT. "No manga (anime only)" is an explicit **Non-goal** in `CLAUDE.md`.
- **§8:204 says the compliance reading is narrow and that widening re-opens it** — §3(a)(xii) bars
  altering MyAnimeList Content, and §3(a) opens *"Except as expressly authorized under this
  Agreement"*, so the push rests on `PUT /anime/{anime_id}/my_list_status` being a documented
  endpoint of the licensed API. The sentence ends: *"it is narrow, and widening the write path
  re-opens it."* **The server imposes no width at all.**

**And here is the limit of that argument, stated so a sign-off does not overstate it.**
`manga/{id}/my_list_status` is *also* a documented endpoint, and `dropped` is *also* a documented
value, so the §3(a)(xii) reading does not collapse the instant one of them is sent. The bite is
narrower and it is about **where a promise lives**: §8:205, :207 and :211 describe the push's scope
as a property of *the application*, and today it is a property of one client-side pure function
which the Edge Function's own header (`mal-push/index.ts`:2-3) describes itself as **not**
consulting — *"this is a dumb proxy"*. A promise enforced only in the half that can be replaced is
documentation, not a boundary.

**One half of §8 *is* enforced server-side, and the plan is smaller for it.** `malPutAuthed` receives
`{ status: target.status }` and nothing else from this call site, and `new URLSearchParams` sends
exactly the keys it is given. So §8:205's *"this app never touches score, dates, episode counts,
tags, or comments"* holds today and needs no new mechanism. **The field set is safe; the field
*value* and the *path* are not.**

### No cap, no throttle, no record of what landed

`targets` is whatever arrives. The loop is serial, each PUT allowed up to 20 seconds
(`malProxy.ts`:10), and nothing bounds the total.

`CLAUDE.md` guardrail #3 is explicit that the numeric half of its caching and pacing rules is
**self-imposed**, as how this project discharges §6's duty not to *"place any unreasonable burden on
our servers"* — and that it is binding here regardless. One item on that list is **"never hammer
endpoints in tight loops."** This loop is the one place in the app that writes, it has no pacing
mechanism of any kind, and its length is set by the client.

Whether that length can reach an execution ceiling is **q1**, and it decides the plan's shape. Under
either answer, one thing is already true: **`updated` and `failed` only ever reach the client on the
success path** (`:34`), so a push that dies partway leaves no record anywhere of how far it got —
not in Postgres, not in the response, not on screen.

---

## Success criteria

1. **No user-facing message claims the list was unchanged when entries may already have been
   written.** Every failure sentence on this path is true of every state it can be reached in.
2. `mal-push` rejects a body it cannot vouch for, with a status the client turns into a sentence this
   app wrote — never raw backend text (`errorMessage.ts`'s rule).
3. Every PUT the function issues goes to `anime/{an integer}/my_list_status` with a `status` that is
   one of exactly three strings, **enforced inside the function**, not only in `buildPushTargets`.
4. `SPECS.md` §8 says where the scope is enforced, and is true of the code after this plan.
5. A test fails if a fourth status string, a non-integer id, or a non-array `targets` can reach
   `malPutAuthed` — and fails on each guard removed **separately** (the standing mutation bar).
6. **Zero behaviour change for a successful push from the real client**: the same targets, the same
   PUTs in the same order, the same `"Exported N to MyAnimeList"`.
7. **A push of the user's whole library either completes, or reports honestly how far it got.**
   *(No longer conditional — q1 found the 150 s ceiling reachable at the user's own N.)*

---

## Scope

**In:**

- `supabase/functions/mal-push/index.ts` — the validation gate, and whatever q1 forces on the loop.
- `app/(tabs)/index.tsx`:266 — the catch-all message (q2).
- `src/repositories/MalPushRepository.ts`:3 — its header says the app *"writes only to SQLite"*,
  deleted in Phase 12. **Check `prd/36`'s census first** (plan 50 triaged 12 SQLite mentions, 4 of
  them false): if this line is one of its four, leave it there and do not double-fix.
- `SPECS.md` §8 — one sentence on where the scope is enforced.
- One new test file.
- `docs/research/` — one file and its index row, **if q1 is answered yes**.

**Out, explicitly:**

- **`buildPushTargets`' decision logic.** Unchanged, and it must stay client-side: `CLAUDE.md`'s
  Conventions bar Edge Functions from being a second home for domain logic. This plan adds a *wire
  gate*, not a decision — see Constraints.
- **Widening the push** to `DROPPED`, to any second field, or to manga. That is a §3(a)(xii)
  decision and §8:204 says so; it would be its own PRD and its own §4(b) question.
- **Per-*entry* progress ticks.** Removed deliberately in Phase 8 (`MalPushRepository.ts`:24-27) and
  not coming back. **Per-*batch* ticks DO come back** — the batching answer requires a client-side
  chunk loop, which restores a real `PUSHING { completed, total }` tick per chunk. That partially
  reverses a Phase 8 decision and is **accepted deliberately**, not overlooked: it is what makes
  q2's honest count available for free.
- **`mal-discover`'s unvalidated fields.** Real, found by the same reading, and **q6** recommends
  leaving it out with its own entry in "What is still owed".
- Every other Edge Function's validation, and the `Access-Control-Allow-Origin: '*'` note round
  twenty-four filed rather than promoted.
- Any change to `malPutAuthed`'s three other callers.

---

## Constraints

- **A wire gate is not domain logic, and the precedent is in-tree.** `taste-profile`'s and
  `taste-candidates`' `readPayload` do exactly this: they check the shape of what arrived and refuse
  it, without deciding anything about meaning. `CLAUDE.md`'s rule is that a function must not
  *"decide what the DTO means"* — rejecting `status: "dropped"` as outside the wire contract is not
  deciding what to push, which `buildPushTargets` still does alone.
- **A 400 body is shown to the user verbatim.** `isUserFacingEdgeStatus` (`errorMessage.ts`:77-82)
  returns true for any 4xx — 500 is the only status that means "do not show this". So the new 400's
  sentence must be written for a person. This is a constraint on wording, and it is q4.
- **Re-exporting is idempotent.** Every PUT sets `status`; nothing increments, and §8:205's
  untouched-field rule means a repeat cannot clobber anything. That is what makes "export again"
  safe advice in q2's message, and it should be stated in the PRD rather than assumed at build time.
- **Guardrail #5** — handle errors and expired tokens without crashing, surface a retry.
- **No secrets, tokens or PII in logs**, and no raw backend text to the user.
- **Jest cannot execute a Deno Edge Function.** The repo's established pattern is a **source-reading**
  test — `__tests__/detailFields.test.ts` extracts a constant from the file's text,
  `__tests__/tasteProfileFunction.test.ts` asserts the file imports no MAL helper. There is no
  precedent for running one. This is the weakest part of the plan and is q5.
- **Deploying needs `npx supabase functions deploy mal-push --use-api --yes`** — no Docker on this
  machine, and an agent run needs `--yes` or the CLI refuses the hosted mutation. Verify with
  `functions list`.
- A **guest** with MAL linked may push (§8:206 — the gate is "is MAL linked", not "is this a real
  account"). Nothing here may change that.

---

## Edge cases

- **`targets: []`** — the client short-circuits (`MalPushRepository.ts`:33) and the dialog's Export
  button is disabled at zero (`index.tsx`:536). The function should still answer
  `{updated: 0, failed: 0}` rather than 400: an empty array is a well-formed body.
- **`targets` absent, `null`, or not an array** — currently `for…of` throws, the outer catch answers
  **500**, and `isUserFacingEdgeStatus` correctly hides it, so the user sees the fallback. After this
  plan it is a 400 with a sentence. Behaviourally similar; the point is that it becomes deliberate.
- **A duplicate `malId` in `targets`** — impossible from the real client (an entry belongs to exactly
  one series) but trivially craftable. Two PUTs with the same body: harmless and idempotent. **Not**
  something to dedupe, because deduping is a decision about what to push.
- **A `malId` that is a valid integer but not in the user's library** — the function cannot know and
  must not try. Validation here is **shape-only**; checking membership would be domain logic and
  would need a Postgres read per target.
- **MAL answers 429** — counted as `failed`, indistinguishable from a 404 or a timeout. Out of scope
  to fix, worth recording: `failed` is a number with no reasons behind it.
- **The user cancels mid-push** — no cancellation path exists; the function runs to completion
  server-side. Same shape as the dropped-connection case, and q2's message covers both.
- **A partially-complete push followed immediately by another** — safe, by the idempotence above.

---

## Open questions

### Q1 — Read Supabase's Edge Function execution limits before designing the loop. **Ask and answer this one alone.**

Does a serial loop of N PUTs, each allowed up to 20 seconds, have a wall-clock or CPU ceiling a real
library can reach — and **what does the client receive when it is hit**? A 5xx from the gateway, a
truncated response, or a hang until the SDK's own timeout?

**This forks the plan's shape, not just its size.** If the ceiling is out of reach for any plausible
library, the plan is **two steps** — validate, and tell the truth. If it is reachable, it is **three
or four** — plus a cap, batching across invocations, or a resumable record of what landed, and
success criterion 7 comes into force.

**Recommendation: yes, read it.** A q1 asked alone has now paid in **four plans out of four**
(`prd/33`, `prd/35`, `prd/37`, `prd/38`), and in three of those the reading reversed something
downstream. Nothing in `docs/research/` covers Supabase's execution limits, so this is a new file,
written with the `research` skill, primary sources only, plus its index row in the same sitting.

**The other half of the number is the user's and only they can read it:** what does the Export
dialog say — *"This will export **N** entries"* — on their own library? Please answer with that N.

### Q2 — What does the app say when the push may have half-landed?

- **(a) One honest sentence.** *"Export interrupted — some entries may already have been sent to
  MyAnimeList. Check your list there, or export again."* No new server work; the message stops
  claiming knowledge it does not have, and names the safe action.
- **(b) Report progress so the client can name a number.** Needs the function to persist or stream
  how far it got; real work, and only worth it if q1 says a mid-push death is likely rather than
  exotic.
- **(c) Leave the wording.** Rejected in the write-up, listed so the sign-off can take it: the
  sentence is false and the action is irreversible.

**Recommendation: (a) now, and (b) only if q1 forces it.** Note that (a) must also cover the two
`userFacingMessage` branches that fire *before* the fallback — the network and session sentences —
since those are reached by the most likely failure of all.

### Q3 — Where does path safety live?

- **(a) In `mal-push`.** Validate `malId` is an integer before the template string is built.
- **(b) In `malProxy.ts`.** Change `malPutAuthed` to take an id and build the path itself, so the
  shape cannot be spelled by a caller.

**Recommendation: (a).** `malPutAuthed`'s other callers do not exist (it has exactly one), but
`malGetPublic`/`malGetAuthed` share the same raw-interpolation pattern and changing the shared file's
shape invites a sweep this plan has scoped out. Validate at the one place that takes client input.
**This leaves `mal-discover` interpolating unvalidated `year` and `season` into a path** — q6.

### Q4 — What does the 400 say?

Constraint: it is shown to the user verbatim. A malformed `targets` is a **client bug**, not a user
error, and no action the user takes fixes it.

**Recommendation:** a plain sentence that describes neither the schema nor the field —
*"Something went wrong preparing the export. Nothing was sent to MyAnimeList."* — which is true,
because the gate runs before the loop. Record in the comment that it is unreachable from the real
client, so a future reader does not go looking for the user journey that produces it.

### Q5 — What does the test assert, and over what? **This is the plan's weakest part.**

- **(a) A source-reading test**, following `detailFields.test.ts` and `tasteProfileFunction.test.ts`:
  read `supabase/functions/mal-push/index.ts` and assert the three status literals and the integer
  check appear in guard positions ahead of the loop. Cheap, matches precedent, and **fragile** — it
  tests the text, not the behaviour, and a reformat can break it while a real regression slips
  through.
- **(b) Extract the gate** into a small module the test can execute, and assert on inputs and
  outputs. Stronger by far. Needs a Jest-reachable home for Deno-targeted code, which this repo has
  never built, and a `_shared/` file that Jest can import is a new pattern, not a tweak.

**Recommendation: (a), unless q1's answer puts real logic in the loop** (a cap, a batch boundary, a
resume cursor) — logic worth executing in a test is logic worth (b), and that is the moment to pay
for it. **Either way the mutation bar holds**: write the test, then remove each guard separately and
confirm each removal fails its own assertion and no other. A test that passes with a guard deleted
is not a test.

### Q6 — Is `mal-discover` in scope?

Same class, found by the same reading: `body.year` and `body.season` are interpolated into
`anime/season/${body.year}/${body.season}` with no check, and `rankingType`/`query` go into query
params unexamined.

**Recommendation: out of scope, with its own entry in "What is still owed".** It is a *public read*
proxy — no bearer token, no write, no user state — so the blast radius is a malformed MAL URL and a
500 the user never sees. Keeping this plan to the write path is `CLAUDE.md`'s small-reviewable-steps
rule, and the entry means the finding is not lost.

### Q7 — What is the check, and it is the user's?

**Two parts, and the first has a cost that must be stated before it is run.**

**Part 1 — the no-behaviour-change criterion.** Library → ⋯ → *Export to MyAnimeList*, read the
number in the dialog, confirm, and see *"Exported N to MyAnimeList"* with N matching. **This writes
to your real MyAnimeList list** — that is the feature working, not a side effect. It is idempotent,
so running it on a library you have already exported changes nothing further; a first-ever export
genuinely sets statuses on MAL.

**Part 2 — the honest message.** It cannot be reached by hand without interrupting the call.
**Recommendation:** start the export, and turn the device's network off while the spinner is up.
Read the sentence that appears and confirm it does not say your list was unchanged.

Both go into `CHECKS.md`, which is where a check's state lives. **This plan has no gate line** — it
never had one and `build_plan.md` has held no tickable line since 2026-11-27 — so a pass is recorded
there once and noted as prose on this plan's heading (2026-12-24, `prd/92` q1 (a)).

---

## Implementation plan

**Step 1 — q1's vendor read. ✅ DONE 2026-11-18.**
`docs/research/supabase-edge-function-limits.md` and its `README.md` row. Its verdict is in the
sign-off block above: the binding ceiling is the **150 s request idle timeout**, the same on free
and paid, and it is reachable at the user's own N of 50–200.

**Step 2 — the gate, in its own module.** New `supabase/functions/_shared/pushTargets.ts`, **written
with no imports and no `Deno.` globals** so Jest can execute it — follow `_shared/oauthOrigin.ts`,
which exists to demonstrate exactly this and whose header explains why. It exports the validator
(`Array.isArray(targets)`; per target `Number.isInteger(malId) && malId > 0`, and `status` one of
the three literals) and the path builder, so `mal-push` cannot spell a path any other way.
`malPutAuthed` keeps its generic signature. On any failure, one 400 with q4's sentence — the whole
body refused, not filtered, because a half-accepted push is worse than a refused one. Comment it
with what it is and is not (a wire gate, not a decision), citing `SPECS.md` §8.
**Check:** a normal export still reports the same N.

**Step 3 — batch across invocations.** `MalPushRepository.pushStatusesToMal` slices `targets` into
chunks sized well under the 150 s ceiling and calls `callMalPush` once per chunk, accumulating
`updated`/`failed` and emitting a `PUSHING { completed, total }` tick per chunk. **Derive the chunk
size on paper from the reading's `N ≳ 150 / L`, and write the derivation into the commit** — it is a
bound, not a guess, and the standing rule is that no expected figure is read off what the
implementation returned. The Edge Function is unchanged by this step: it stays a dumb proxy that
loops over whatever it is handed.
**Check:** a full export of the user's own library completes and reports the same N as the dialog.

**Step 4 — tell the truth.** q2's message, built from the count the chunk loop already holds:
*"Exported N of M to MyAnimeList before the export was interrupted. Export again to finish the
rest."* It must cover all three failure kinds the loop can catch — the catch-all, and the network
and session branches `userFacingMessage` reaches first. **Check:** part 2 of q7.

**Step 5 — the test.** q5's answer: a Jest test that **imports and executes**
`_shared/pushTargets.ts`, asserting on real inputs and outputs — a non-array body, a non-integer
`malId`, a fourth status string, and the happy path. **Every expectation derived on paper from the
rules in step 2, never read off what the implementation returned.** Run the mutation bar explicitly
— remove each guard separately, confirm each removal fails its own assertion and no other — and
write the result into the commit message.

**Step 6 — the documentation.** One sentence in `SPECS.md` §8 saying where the scope is now
enforced — the client decides *what* to push, the function refuses anything outside the three
statuses and the anime endpoint. Fix `MalPushRepository.ts`:3's SQLite claim **unless `prd/36`'s
census already owns it**. No `CLAUDE.md` change: guardrail #3's wording is right, it is the
mechanism behind it that was missing.

**Step 7 — deploy and hand over the check.** `npx supabase functions deploy mal-push --use-api
--yes`, verified with `functions list`, then q7's two parts to the user. **Nothing is pushed to git
until they confirm.**

*(Seven steps, against the two the PRD guessed at before q1 was read. Steps 3 and 4 are the ones q1
bought: the ceiling is reachable at this user's N, so batching is required rather than optional, and
success criterion 7 is unconditional.)*
