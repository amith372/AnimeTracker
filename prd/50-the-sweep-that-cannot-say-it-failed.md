# prd/50 — The sweep that cannot say it failed

**Round thirty-three, 2026-11-20. Plan 64.** The first inherited candidate in several rounds — round
thirty-two found it while writing `prd/49` and left it with its reading paid for. The round brought a
third candidate of its own (the 60-second library poll `queryClient.ts` says does not exist) so there
was a choice to offer; the user picked this one.

**The entry, as `build_plan.md` held it:**

> `mal-monthly-sync` cannot say that it failed. `fetchDetailOrNull` (`index.ts`:73-79) swallows every
> error and returns `null`, and the walk reads `null` as "no sequel" — so a MAL 401, a 429, a 5xx and
> the 20-second timeout (`_shared/malProxy.ts`:10, which throws on every non-2xx at `:32-39`) are all
> reported to the user as **"No new seasons found"** (`app/(tabs)/index.tsx`:243). Narrow,
> client-visible, no migration. Its near relative is already specified — plan 59 gives the Library's
> notice slot a failure state of its own, so read `prd/45` before designing a second one.

**The defect is real and verified exactly as written. One sentence of the entry is wrong, and the
repo turns out to have already decided three of the things this PRD was expected to decide** — which
makes the plan smaller than it looked and its shape mostly a matter of reuse.

---

## What was verified in the sitting, and what it changed

### 1. The swallow is as described, and it has two readers, not one

`index.ts`:73-79:

```ts
async function fetchDetailOrNull(id: number): Promise<AnimeDetail | null> {
  try {
    return await malGetPublic<AnimeDetail>(`anime/${id}`, { fields: DETAIL_FIELDS });
  } catch {
    return null;
  }
}
```

`malGetPublic` (`_shared/malProxy.ts`:32-39) throws on **every** non-2xx, and `timedFetch` (`:12-22`)
throws `'MAL request timed out.'` after `REQUEST_TIMEOUT_MS = 20_000`. So the `catch` covers every
HTTP status, every network error, the timeout, and a JSON parse failure. **Nothing is logged.**

The `null` is then read in two different places, and they are not the same case:

| Site | What `null` means there | What the code does |
|---|---|---|
| `:95-96` — the **first** fetch, of the last known season | "we never got to ask about sequels at all" | `return false` → counts as *this series has no new seasons* |
| `:103-104` — a **mid-walk** fetch of a discovered sequel | "the chain continues but we lost it here" | `break` → whatever was found so far is kept, the rest is never seen |

The first produces a confident false negative. The second produces a **silently truncated** walk,
which is a different failure and needs its own answer (q2).

### 2. `:104` conflates a failure with a legitimate stop, in one expression

```ts
    if (!nextDetail || nextDetail.media_type !== 'tv') break;
```

`media_type !== 'tv'` is a **correct** reason to stop — a `sequel` edge pointing at a movie or an OVA
is not a new season, and `src/domain/seriesGrouping.ts` could not place it anyway. `!nextDetail` is a
failure. They share a `break` today, so no amount of counting at the call site can tell them apart.
**Splitting that expression is a precondition of this plan, not an option in it.**

### 3. The repo already has the convention this plan would otherwise have to invent

`src/repositories/errorMessage.ts`:64-80 states it, and it is load-bearing:

> Our functions (`supabase/functions/*`) follow one convention: a branch that *decided* something
> went wrong words its own sentence and returns a deliberate status […] while the handler's catch-all
> returns 500 with `${describeError(e)}` […] So the status is the tag, and **500 is the only one that
> means "do not show this"**.

`isUserFacingEdgeStatus` (`:81-87`) implements it, and **`__tests__/errorMessage.test.ts`:72-91
already polices it across every function** — scanning for `describeError(` and `.message}` and
failing any that is returned at a status other than 500.

Two consequences:

- **A worded, non-500 branch in this function reaches the user verbatim with no client change at
  all.** The Library's `catch` (`app/(tabs)/index.tsx`:245) already routes through
  `userFacingMessage`, and `src/api/edgeFunctions.ts` already unwraps the body.
- **The existing test polices the new branch for free.** No new test is needed for the *convention*;
  what needs a test is the wording logic (q8).

### 4. The entry's one wrong sentence: plan 59 is a different screen

`prd/45`/plan 59 gives **`app/(tabs)/recommend.tsx`** — the "For you" refresh — a failure state of its
own, because its header spinner keys on `recomputeMessage !== null`. **The Library is not that
screen and does not have that coupling.** Checked in the file:

- `syncing` and `pushing` are their own booleans (`:112`, and the spinner at `:557`/`:697` keys on
  them), while `syncMessage` (`:113`) is a plain `string | null` feeding a `Snackbar`
  (`:666`, `:843`) with `duration={4000}`.
- So **writing a failure sentence into `syncMessage` is correct here** and creates none of the
  stuck-spinner hazard plan 59 exists to avoid.

**The precedent that does apply is plan 59's *other* half and plan 55's q2: an honest count.**
`handlePushToMal` already renders `Exported 12 to MyAnimeList, 3 failed` (`:259-263`). This plan's
output is the same sentence shape for the same reason, which is q1.

### 5. A 401 here is not the user's problem, and that distinction has nowhere to go today

This function uses `malGetPublic` — the **client-id** half of the proxy, never a user bearer token
(`_shared/malProxy.ts`:31-39, and `malAuth.ts` is not imported). So:

- **401/403** means our `MAL_CLIENT_ID` is wrong, revoked, or the API has been withdrawn. **Nothing
  the user can do**, and it is precisely the case guardrail #5 exists for ("the API is unsupported
  and can change or be revoked at any time"). It is also the single most important failure to be
  able to see, and today it is indistinguishable from "no new seasons".
- **429** means we are being rate-limited, which is the one failure where *continuing* makes things
  worse — the sweep would spray N−1 more requests at an API that just said stop. §6's "unreasonable
  burden" duty is ours to discharge by choice (guardrail #3's second list), and this is a case where
  the honest reading bears on code. See q5.
- **404** on a known `mal_id` means MAL no longer has that entry. That is **not** our failure and not
  transient: counted as unreachable it would report a failure for that series every month forever.
  See q4.
- **5xx / timeout / network** is transient and is the only class a "try again later" sentence fits.

**The status is currently unreachable at the call site.** `malGetPublic` throws a plain `Error` whose
message is `MAL request failed (HTTP ${status}): ${body}`, so the number exists only inside a string.
q6.

### 6. What this plan must not quietly absorb, because it is the other candidate

Round thirty-two's second finding is **also** in `syncUserSeries`' loop, and the boundary has to be
drawn in words or this plan will drift into it:

- **This plan: MAL *read* failures**, which today return `null` and are silently absorbed.
- **The other candidate: Postgres *write* failures** (which today `throw` and abort the whole
  account's sweep, `:127`/`:135`), the **150 s budget**, `net.http_post`'s unset timeout, and the
  cron migration's placeholders.

They touch the same function and even the same loop, and they are still different defects with
different fixes. **Nothing in this plan wraps `syncOneSeries` in a `try` to isolate a throw** — that
is the other plan's, and doing it here would make its check meaningless.

### 7. Plan 63 lands first, and this plan rebases onto its signature

`prd/49`/plan 63 is **signed off and unbuilt**, and it changes `syncOneSeries(seriesId)` to
`syncOneSeries(seriesId, userId)` plus the row literal at `:112`. This plan changes that same
function's **return type** and `fetchDetailOrNull` outright.

**No conflict, one ordering rule: build 63 first.** The user has already put it ahead. Written here
because the files overlap and plan 60's lesson — *verify the entry against the other plans, not just
the repo* — is what this paragraph is.

**Also adjacent, and not a collision:** `prd/41`/plan 55's Scope names
`app/(tabs)/index.tsx`:266 — the **push** handler's catch-all message. This plan touches `:242-248`,
the **sync** handler. Different handler, different sentence, same file. And plan 55's Out list says
"any change to `malPutAuthed`'s three other callers" is out; q6 here proposes touching
`malGetPublic` only, which is not one of them.

---

## Problem

The monthly sync cannot distinguish "MyAnimeList has no new season for this show" from "we could not
ask MyAnimeList", and reports the second as the first:

1. A revoked or misconfigured `MAL_CLIENT_ID` — the guardrail-#5 case — reads as **"No new seasons
   found"** on every press, forever.
2. A rate-limited sweep keeps calling, and still reports success.
3. A mid-walk failure truncates the chain silently: some seasons are written, later ones are never
   seen, and the run reports what it found as though it were everything.
4. A scheduled run leaves **no trace at all** — no log line, no count, nothing — so the only
   evidence of a month's failure is its absence.
5. Nothing anywhere tells the user to try again later, which is the one thing that would work.

---

## Success criteria

1. A MAL read failure never reports as "no new seasons", on either caller.
2. A user pressing the button on a failing run reads a sentence that names what happened and whether
   it is worth retrying.
3. A partial run reports both halves honestly — what was found *and* what could not be checked —
   rather than rounding either to zero.
4. `media_type !== 'tv'` is still a silent, legitimate stop and is not counted as a failure.
5. A scheduled run leaves a readable trace of every failure, in the function logs, with no secret or
   personal data in it.
6. The wording logic is a pure function with its own Jest test, derived on paper from its inputs.
7. Nothing in this plan isolates a Postgres write failure, bounds the sweep's time, or touches the
   cron migration — all of which stay with round thirty-two's other candidate.

---

## Scope

**In:**

- `supabase/functions/mal-monthly-sync/index.ts` — `fetchDetailOrNull`'s replacement, the split of
  `:104`'s conflated expression, `syncOneSeries`' return type, the counts in both callers' responses,
  and the log lines.
- `supabase/functions/_shared/malProxy.ts` — **only if q6 says so**, and additively.
- `app/(tabs)/index.tsx`:242-248 — the sync handler's success and failure sentences.
- `src/repositories/SyncRepository.ts` and `src/api/edgeFunctions.ts` — the returned shape, if q1 is
  (a) or (c).
- One new pure module under `src/domain/` for the sentence, plus its Jest test.
- `SPECS.md` §6 — one clause, folded into the sentence plan 63 is already adding there.

**Out, explicitly:**

- **Write-failure isolation, the 150 s budget, `net.http_post`'s timeout, the cron placeholders.**
  Round thirty-two's other candidate, in full. Finding 6 draws the line.
- **Retrying a failed MAL call.** A retry inside a sweep with no time budget is the one change that
  could turn a slow month into a timed-out one, and the budget is the other plan's. A *user* retry is
  what criterion 2's sentence is for.
- **Caching the detail call.** `CLAUDE.md`'s Conventions: new-season detection *is* a request for
  fresh data and a cache hit there is a bug. Unchanged.
- **The walk, the cycle guard, eligibility, the three duplicated domain helpers.**
- **`malGetAuthed`, `malGetUrlAuthed`, `malPutAuthed` and their callers.** Only the public read is in
  scope, and plan 55 owns the push path.
- **Surfacing anything to the user about a *scheduled* run.** There is no channel: `pg_net` drops the
  response and nobody reads it. Criterion 5's logs are the whole of what a cron run can honestly
  offer, and inventing an in-app "last sync failed" banner is a feature, not this fix.

---

## Constraints

- **`:104` must be split** (finding 2) or none of the counting can be correct. Not an option.
- **One deploy, the user's** (`--use-api --yes`), and it must follow plan 63's.
- **The client change must survive an old deployed bundle.** Between the client landing and the
  deploy, the function returns today's shape; a missing count must read as zero rather than `NaN` or
  `undefined` in a sentence. (Round thirty-one filed exactly this class of bug against the two
  sibling proxies, now plan 61 step 4.)
- **No secret, token, URL or personal data in the log lines.** A `mal_id` and an HTTP status are
  neither — guardrail "no secrets, tokens, or PII in logs" is satisfied by naming only those two.
- **The sentence is built client-side, in `src/domain/`.** `CLAUDE.md`'s Edge-Function convention:
  the function reports counts, it does not decide what they mean. This is also what makes criterion
  6 possible, since nothing in `supabase/functions/` can be imported under Jest.
- **The 500 catch-all stays exactly as it is.** Every new branch words its own sentence at a
  non-500 status, or `errorMessage.test.ts` fails — which is the convention working, not an
  obstacle.

---

## Edge cases

1. **Every series fails.** "0 shows have new seasons, 14 couldn't be checked" is technically honest
   and reads as a success with a footnote. q1(c) exists for this case.
2. **One series, one failure.** The sentence must not say "0 of 1" in a way that implies a result.
3. **A series whose first fetch 404s permanently** (MAL deleted the entry). Reported every month
   forever unless q4 says otherwise.
4. **A mid-walk failure after a successful insert.** Rows were written *and* the walk is incomplete,
   so the run is simultaneously a success and a partial failure for the same series. q2.
5. **MAL returns 200 with a body that is not JSON.** `response.json()` throws inside `malGetPublic`,
   so it arrives at the same catch as an HTTP error but carries no status. It must fall into the
   transient class, not an `undefined`-status branch.
6. **A guest, or an account with MAL unlinked.** `runMonthlySync` returns 0 before invoking
   (`SyncRepository.ts`), so no sentence is produced at all. Unchanged, and the button is hidden
   anyway (`index.tsx`:426).
7. **The cron run with every account failing.** Nothing surfaces anywhere by design (see Scope Out);
   the logs are the trace, and that is the honest limit of this plan.
8. **A 429 on the very first call of a cron sweep.** With q5's abort, zero accounts are processed and
   the log must say *why*, or the next reader concludes the cron did not fire.

---

## Open questions

### Asked alone — it decides whether there is a client change at all

**q1. How does a run report a partial failure?**

- **(a) A 200 with counts, and the client words the sentence.** The function returns
  `{ seriesWithNewSeasons, seriesUnreachable }`; a pure `src/domain/` function turns the pair into
  text. **Recommended** — it copies plan 55's q2 and the push handler's existing
  `Exported 12 … , 3 failed`, it keeps the wording out of an Edge Function (the convention), and it
  is the only option where criterion 6's paper-derived test has something to test. Cost: a shape
  change across `edgeFunctions.ts`, `SyncRepository.ts` and the screen.
- **(b) A worded non-500 error on any failure.** Server-side only, no client change at all
  (finding 3), and the sentence reaches the user verbatim. Cheapest by a wide margin — and it throws
  away every successful series in the same run, turning a partial result into a total failure.
  Criterion 3 cannot be met this way.
- **(c) Both: counts normally, a worded error when *every* series failed.** Honest about edge case 1,
  and it means two code paths and two wordings for one feature. If q1 is (a), this is a one-line
  branch in the sentence function instead, which is where it belongs.

### Asked after q1

**q2. How is a mid-walk failure counted?** (Edge case 4: rows may already have been written for that
series.)

- **(a) The series counts as *both*** — its new seasons are reported and it is also named unreachable.
  **Recommended**: it is what actually happened, and the alternative hides an incomplete chain behind
  a success. The sentence shape ("2 shows have new seasons; 1 couldn't be fully checked") carries it.
- **(b) Only a first-fetch failure counts.** Simpler sentence; a truncated chain reports as complete,
  which is defect 3 of the Problem surviving the plan.
- **(c) Count it as unreachable only.** Hides real new seasons that were written, which the user can
  then see in their library while being told nothing was found.

**q3. How many distinct sentences does the user get?**

- **(a) Three classes** — rate-limited ("MyAnimeList is limiting requests right now; try again
  later"), not-accepting ("MyAnimeList isn't accepting requests from this app"), transient
  ("Couldn't reach MyAnimeList"). **Recommended**: it is the smallest set where criterion 2's "is it
  worth retrying" is answerable, and the 401/403 class is the one nobody can currently see
  (finding 5).
- **(b) One generic count.** "4 shows couldn't be checked." One sentence, no taxonomy, and a revoked
  Client ID looks like a flaky network forever.
- **(c) Four, with 404 its own class.** Only if q4 makes 404 a reportable state.

**q4. What happens to a 404 on a known `mal_id`?**

- **(a) Treat it as "no sequel" — a silent, legitimate stop**, like `media_type !== 'tv'`. The entry
  is gone from MAL; there is nothing to discover and nothing the user can act on. **Recommended**,
  and it keeps edge case 3 from producing a monthly false alarm.
- **(b) Count it as unreachable.** Accurate about the request and wrong about the world, and it
  reports the same series every month forever.
- **(c) Its own count, surfaced only in the logs.** The most informative and the first thing in this
  plan that no user-visible criterion asks for.

**q5. Does a 429 stop the sweep?**

- **(a) Yes — abort the account's remaining series immediately and report what was done.**
  **Recommended.** Continuing is the one case where the failure handling itself adds load to an API
  that just asked us to stop, and guardrail #3's self-imposed half ("never hammer endpoints in tight
  loops") is the standing answer to §6. The sentence then has to say the run was cut short, which is
  q3(a)'s rate-limited class.
- **(b) No — keep going and count the failures.** Treats MAL's 429 as advice. It also produces the
  most complete possible answer for the user, which is the argument for it.
- **(c) Abort the whole cron run, not just the account.** Strictly better for MAL and it means one
  account's rate limit decides for every other account in the sweep. Defensible, and it crosses into
  the other candidate's per-account isolation question.

**q6. How does the HTTP status reach the call site?** (Finding 5: it exists only inside a message
string today.)

- **(a) A typed error from `malGetPublic` only** — `class MalRequestError extends Error { status }`,
  thrown with the identical message so no existing caller changes behaviour. **Recommended**:
  additive, one function, and the three authed helpers (plan 55's territory) are untouched.
- **(b) Parse the status out of the message** with a regex at the call site. Zero blast radius, and it
  couples this function to another file's string format — the kind of coupling `__tests__` cannot see
  and a reword silently breaks.
- **(c) Give all four proxy helpers the typed error.** Consistent, and it reaches `malPutAuthed`,
  which `prd/41` explicitly fences off.

**q7. What does a scheduled run log?** (Criterion 5; there is no user to tell.)

- **(a) One `console.error` per failed fetch** with the `mal_id`, the status and the class, plus the
  per-account counts in the returned JSON. **Recommended** — the per-call line is what makes a
  pattern visible (one id failing vs every id failing), and the JSON costs nothing even unread.
- **(b) One summary line per account.** Quieter, and it cannot distinguish "this show is gone" from
  "MyAnimeList is down".
- **(c) Nothing new; counts only.** The cron run stays as silent as it is today, which is defect 4.

**q8. What is tested, and where?**

- **(a) The pure sentence function in `src/domain/`, with its expectations derived on paper**, plus a
  source scan asserting the Edge Function no longer contains a `catch` that returns `null` and that
  `:104`'s two conditions are separate branches. **Recommended**: the first is real coverage of the
  thing a user reads, the second is the regression that a later edit re-conflates them.
- **(b) The sentence function only.** The conflation at `:104` is then protected by nothing but this
  PRD.
- **(c) Add a fake-provider behavioural test** in the style of `apiCacheWriteIssued.test.ts`. Not
  available: the function calls `Deno.serve` and `Deno.env.get` at module scope and cannot be
  imported under Jest, which is why all four existing Edge Function tests are source scans.

---

## Steps (provisional until sign-off)

1. **The function's failure vocabulary.** Replace `fetchDetailOrNull` with a result that distinguishes
   a detail from a classified failure, split `:104`, and give `syncOneSeries` a return type that
   carries both halves. **Check:** the user deploys and presses "Check for new seasons" on a healthy
   account — the message is unchanged, which is what proves the refactor is behaviour-preserving
   before any new sentence exists.
2. **The counts, the wording and the logs.** The response shape per q1, the pure sentence module and
   its Jest test, the screen's two sentences, and q7's log lines. **Check:** `npx jest` green, then
   the real one — with the function's `MAL_CLIENT_ID` temporarily set to an invalid value, the button
   must say MyAnimeList isn't accepting requests rather than "No new seasons found". **That is the
   whole plan in one observation**, and it needs the user's dashboard.
3. **The one clause in `SPECS.md` §6**, folded into plan 63's sentence. **Check:** the user reads §6
   and agrees it now says what a failed read reports.

---

## SIGNED OFF 2026-11-20

**Written and signed off the same day. Eight questions, every one as recommended** — and the
re-read of the answers together produced **five** things no question contained, two of which change
the response shape this plan commits to.

| q | Answer |
|---|---|
| q1 *(asked alone)* | **(a)** A 200 with counts; the sentence is a pure `src/domain/` function. |
| q2 | **(a)** A mid-walk failure counts in **both** — the series' new seasons are reported and it is also named as not fully checked. |
| q3 | **(a)** Three classes: rate-limited, not-accepting, transient. |
| q4 | **(a)** A 404 on a known `mal_id` is a silent, legitimate stop. |
| q5 | **(a)** A 429 aborts the account's remaining series. |
| q6 | **(a)** A typed error from `malGetPublic` only. |
| q7 | **(a)** One `console.error` per failed fetch, plus counts in the returned JSON. |
| q8 | **(a)** The pure sentence test, derived on paper, plus a source scan. |

### 1. q1(a) copies the push's *shape* and deliberately not its *placement*

Found while checking q1's premise: `callMalPush` already returns `{ updated: number; failed: number }`
(`src/api/edgeFunctions.ts`:73) and `MalPushRepository.ts`:22-42 already threads both numbers through
a `DONE` progress. **So the shape is not new** — it is the one the single adjacent feature uses.

But that feature builds its sentence **inline in the screen** (`app/(tabs)/index.tsx`:259-263, a
ternary on `progress.failed > 0`). Copying the precedent whole would leave criterion 6 with nothing
to test. **q1(a) therefore takes the shape and moves the wording into `src/domain/`**, which is also
what `CLAUDE.md`'s Edge-Function convention wants (the function reports counts; it does not decide
what they mean). Recorded so a builder does not "follow the push" into an inline ternary.

### 2. q2(a) makes the two counts non-disjoint — so the shape needs a THIRD integer

**This is the interaction that changes the plan.** With q2(a), one series can be in both counts, and
a two-count sentence then double-reports it:

> Found new seasons for 1 show. 1 show couldn't be checked.

— where the "1" is **the same show**, and the user reads two. The counts are not a partition, which
no question said and the drafted shape assumed.

**Resolution, decided here rather than left to the builder:** three counts, and the two failure kinds
are distinguished in the *data* rather than in the prose.

```
{ seriesWithNewSeasons, seriesUnreachable, seriesIncomplete }
```

- `seriesUnreachable` — the first fetch failed; **we never got to ask** (`:95-96`'s site).
- `seriesIncomplete` — the walk was truncated mid-chain (`:103`'s site); **may overlap
  `seriesWithNewSeasons` by design**, which is exactly q2(a).
- `seriesWithNewSeasons` — unchanged in meaning, and the only field an old deployed bundle returns.

That makes the three sentences unambiguous: *"2 shows have new seasons. 1 wasn't fully checked."* is
true of one show appearing twice, because "wasn't fully checked" is a statement about the chain and
not a second show.

### 3. q5(a) + q2(a): the abort is reported as "stopped early", never as a count

After a 429 abort, the series the sweep never reached are a **third population** — neither asked-and-
failed nor checked. Counting them as `seriesUnreachable` would be a lie about what was attempted, and
adding a fourth integer for them is machinery for a sentence nobody needs.

**So: when the run aborts, the rate-limited sentence says the check stopped early and carries no
count of the un-attempted.** The counts describe what was attempted; the class describes why the
attempt ended. One consequence to keep: *"0 shows have new seasons"* must **not** be said in an
aborted run, because nothing was established about the rest of the library.

### 4. q3(a) + q5(a) need a precedence order, which neither question asked for

A single run can produce more than one class — a 500 on one series and a 429 on another. The sentence
is one sentence, so the order is fixed here:

1. **rate-limited** — it is terminal (q5(a) aborted the run) and it is the only class that says the
   result is incomplete by our own choice.
2. **not-accepting** (401/403) — total rather than per-series, and the only class a user cannot act
   on, so it must not be hidden behind a transient line.
3. **transient** (5xx, timeout, network, non-JSON body).

**Highest class present wins**, and the counts are reported alongside it either way.

### 5. q7(a) grants q4(c)'s benefit for free, and the classifier needs one more default

Two smaller consequences, both worth recording because they are cheap and would otherwise be
re-litigated:

- **q4 chose (a) (a 404 is silent to the user) over (c) (its own count, logs only) — and q7(a)
  delivers (c) anyway**, since a per-failure log line names the class. So a library accumulating dead
  MAL ids is visible to the developer and silent to the user, which is both answers at once and
  costs nothing. **A 404 is logged like any other failure and counted as none of the three.**
- **Edge case 5 has no status to classify.** A 200 carrying a non-JSON body makes
  `response.json()` throw a `SyntaxError` inside `malGetPublic`, which is **not** a
  `MalRequestError` and carries no `status`. The classifier's default branch must therefore be
  **transient**, not an `undefined`-status branch — and the same default covers a network error and
  the 20 s timeout's own `Error('MAL request timed out.')`.

### 6. One accepted limit, stated because q5's own reasoning argues against it

**With q5(a), a cron sweep still issues one request per remaining account after a 429.** The abort is
per account, so N accounts means up to N−1 further requests, each failing. q5's option (c) (abort the
whole cron run) was the strictly better answer *for MyAnimeList* and was not taken, because it lets
one account's rate limit decide for every other account — and per-account isolation is round
thirty-two's other candidate, not this plan's.

**Accepted on a size argument, not a principle:** this app is single-developer and
strictly non-commercial, so N is a handful. **If the account count ever grows, (c) is the answer and
this paragraph is the record of why it was deferred.**

### 7. Two things checked so nobody re-checks them

- **`__tests__/writeFailuresReported.test.ts` does not already cover this.** Its rule is this plan's
  rule — "a failed write is never swallowed without a stated reason" — but its scope is `app/` by an
  explicit decision in its own header, and the swallow here is in `supabase/functions/`. q8(a)'s scan
  is its server-side sibling, which is the framing to use in the new file's header.
- **`__tests__/errorMessage.test.ts` already polices the new wording's half of the convention**
  (`:72-91`, scanning every function for `describeError(`/`.message}` at any status but 500). No new
  test is needed for *that*, and a new worded branch at a non-500 status is checked for free.

### The steps as signed off — three, and step 1 is deliberately behaviour-preserving

1. **The failure vocabulary, with no user-visible change.** `MalRequestError { status }` in
   `_shared/malProxy.ts` (q6(a), additive, `malGetPublic` only); `fetchDetailOrNull` replaced by a
   classifier returning the detail or one of `rate-limited | not-accepting | transient | none`
   (404 → `none`, per q4(a)); `:104`'s conflated expression split so `media_type !== 'tv'` stays a
   silent stop; `syncOneSeries` returning the three-way outcome of finding 2; the 429 abort of
   q5(a); and q7(a)'s log lines. **Check:** the user deploys and presses "Check for new seasons" on a
   healthy account — **the message must be exactly what it says today.** That is what proves the
   refactor is behaviour-preserving before any new sentence exists.
2. **The counts, the sentence and the test.** The three-integer response (finding 2) through
   `edgeFunctions.ts` → `SyncRepository.ts` → the screen, defaulting absent fields to 0 so the window
   before the deploy reads as today; `src/domain/syncResult.ts` with the precedence order of
   finding 4 and the aborted-run rule of finding 3; its Jest test with every expectation derived on
   paper; q8(a)'s source scan. **Check:** `npx jest` green, then the real one — **with
   `MAL_CLIENT_ID` temporarily set to an invalid value in the dashboard, the button must say
   MyAnimeList isn't accepting requests rather than "No new seasons found."** That single observation
   is the whole plan. Restore the secret afterwards.
3. **One clause in `SPECS.md` §6**, folded into the sentence plan 63 is already adding there.
   **Check:** the user reads §6 and agrees it now says what a failed read reports.

**Build order, unchanged and not optional: plan 63 first.** It changes `syncOneSeries`' signature,
which step 1 above rebases onto.
