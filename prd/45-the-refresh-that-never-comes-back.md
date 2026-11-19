# prd/45 — The refresh that never comes back

Round twenty-nine's pick. **The carried candidate**, left behind by round twenty-eight
(`prd/44`'s finding 3) and chosen by the user on 2026-11-19 over the two `mal-discover` options the
round brought. Written 2026-11-19. **SIGNED OFF 2026-11-19, the day it was written — all nine
questions, every one as recommended. See the `## SIGNED OFF` block at the foot of this file: three
things the re-read of the answers together found are recorded there, and a builder must carry all
three. One of them makes q2's answer, taken literally, re-create the very symptom this plan
exists to remove.**

The surface is `app/(tabs)/recommend.tsx` (one function, one branch, one line of JSX), one new pure
module in `src/domain/` with its test, and — if q7 says so — `src/repositories/EntryImageRepository.ts`
plus `src/components/EntryImageDialog.tsx`. No migration, no Edge Function, no MAL call, no change
to what the recommendation pipeline computes.

---

## What was verified in the sitting, and what it changed

**The entry as carried said: "`app/(tabs)/recommend.tsx` has no `Snackbar` at all, so it is the one
return surface in the app that cannot report anything." The grep is true. Three of the five things
the reading found change what to build, and one of them is a worse defect than the entry
describes.**

**1. The screen already has a reporting slot, so "add a Snackbar" is probably the wrong fix.**
`recomputeMessage` (`recommend.tsx`:150) is rendered as a one-line `bodySmall` directly above the
list at :687-691, and its own comment says what it is for: *"A recompute's progress, shown beside
the list rather than instead of it (plan 9 step 3). It sits directly above the rows it is about to
replace."* The `FAILED` branch at :209-215 **clears that slot** (`setRecomputeMessage(null)`) and
writes nothing into it. So the screen is not missing a surface; it has one and empties it at the
moment it has something to say.

**And a Snackbar here would be a regression, on this repo's own reasoning.** `discover.tsx`:205-208
rejected exactly that: *"a Paper Snackbar is a Portal and so is the dialog, and which one wins is
the kind of thing that looks right on a wide browser and is invisible behind the dialog on a
phone."* Recommendations carries **five** Portal dialogs — genre, sort, type, length, and the phone
register's combined filters sheet (their visibility flags are at :164, :166, :168, :171, :179) — so
it is the screen that reasoning applies to most, not least.

**2. The silent branch has two callers, and only one of them is a request.** `load({ keepVisible })`
is reached from `refreshFromMal` (:248, the header's refresh button) **and** from the hydration
effect at :238, which fires a staleness recompute underneath a stored list on arrival, with nobody
having pressed anything. `keepVisible` is true in both cases and is therefore **not** the flag that
distinguishes them. The one-line fix the entry implies — put a message where the `null` goes —
would greet a user who just opened the screen with an error about work they never asked for. **This
needs a third piece of state threaded through `load`, not a message.** It is q3.

**3. The branch that reports is unreachable for the most likely failure, and the symptom is worse
than silence.** `fetchRecommendations` (`RecommendationRepository.ts`:109-112) has **no `try`/`catch`
anywhere in it** — `awk` over the function body and `grep -c 'try {'` returns 0 — and `load()` calls
it at :194 **without `await` and without `.catch()`**. Its first two statements are
`await getAllSeriesOnce()` (:113) and `await getStoredTasteProfileOnce()` (:134), both of which go
through `queryClient.fetchQuery`/`ensureQueryData` and **reject** when the Postgres read fails.
`retry: 1` (`queryClient.ts`:15) means that resolves after two attempts, in seconds.

So, with the network off:

- **A first load** never emits `FAILED`. `state` stays `{ kind: 'LOADING', message: 'Loading...' }`
  **forever** — a spinner and the word "Loading…" with no error and no retry, on both registers
  (`ForYouList`:1313-1319).
- **A refresh** leaves `recomputeMessage` at `'Loading...'` **forever**, and the header's
  `state.kind === 'LOADING' || recomputeMessage !== null` test at :411-414 keeps the
  `ActivityIndicator` where the refresh button was. **The screen cannot be retried without leaving
  it**, because the only control that would retry it has been replaced by a spinner — and the
  spinner's own comment says it is there to stop "a second refresh being fired into the first."
- Either way there is an **unhandled promise rejection**.

The reported defect — a failure that says nothing — is reachable only in the narrower case where
the pipeline got far enough to fail politely (today, only `RecommendationRepository.ts`:457's
grouping error). **The common case does not reach it at all.** This is q1, and it is why q1 is
asked alone.

**4. The two tabs on this one screen disagree, which is the same shape plan 58 found.** Catch up
has `LoadFailure` wired properly at :630-640, with `userFacingMessage`, a retry and an
`isSessionError` branch offering "Go to Account". Recommended, one `SegmentedButtons` press away,
has the hole above. Plan 58 found Remove reporting on the Library and silent on Detail; this is the
same disagreement inside a single file.

**5. The messages the two failure paths can carry are not of the same quality, so the wording
question is not cosmetic.** A `FAILED` event's `message` originates in `DiscoverRepository.ts`:265-267,
which interpolates `e.message` into `Error while <action>: <message>` — a raw backend string of
exactly the kind `errorMessage.ts`'s header was written against ("A raw backend string tells the
user nothing they can act on and leaks schema details into the UI"). A caught rejection, by
contrast, is an error object and can go through `userFacingMessage`, which produces *"Can't reach
the server. Check your connection and try again."* offline. **The path with the better message is
the one that currently reports nothing.** It is q4.

**6. The slot already has a second tenant.** `state.generatorNotice` renders in the same place
(:692-696) in the same style. A stored list hydrated at :236 can carry a generator notice while a
recompute fails underneath it, so both lines can want the slot at once. It is q6.

**7. Two things found and deliberately left as notes, not candidates.**

- `onRetry={load}` (:702) is passed straight to `onPress` (`ForYouList`:1327), so `load` is in fact
  called with a `GestureResponderEvent` as its `opts`. It is harmless today — `opts.bypassCache` and
  `opts.keepVisible` both read as `undefined`, which is what the defaults want — but the prop's
  `() => void` type (:1308) is what hides it, and any option added to `load` that defaults to
  *truthy* would be read off a synthetic event. **A note. Not in scope** unless q1 makes `load`'s
  signature change anyway, in which case the one-character fix is `onRetry={() => load()}`.
- Every other swallow in `src/` carries a written reason (checked: 23 `catch` sites;
  `deviceConsent.ts`:44-47, `apiCache.ts`:149-151, `GeneratedCandidateRepository.ts`:197-200 each
  state theirs). **The exception is `EntryImageRepository.ts`:28-30**, which is q7's fold.

**8. The fold is real, and it is a false statement rather than a silence.**
`getEntryPreview` collapses any failure into `{ imageUrl: null, synopsis: null }` with no comment,
and `EntryImageDialog.tsx`:76-79 renders a `null` synopsis as **"No summary available for this
one."** — whose own comment says *"MAL has no synopsis at all for plenty of individual seasons."*
So a failed fetch is reported to the user as a **fact about MAL's data**. That is the same family as
`LoadFailure`'s founding complaint — three screens telling the user their data was gone when the
real answer was that the network dropped — and it is the last instance of it left in the app that
the reading could find.

**9. The precedent for where the decision goes.** `src/domain/` already owns four "what should this
screen say" decisions as pure, tested functions: `emptyReason.ts`, `discoverEmptyCause.ts`,
`addChoice.ts`, `statusLabel.ts`. This plan's decision — *given a failure, was it asked for, and is
there a list on screen* — is the same kind of thing, and putting it there is what gives the plan a
test rather than only a user check. It is q9.

## Problem

**"For you" cannot tell the user that a refresh failed, and when the failure is the common one it
cannot tell them anything ever again without a navigation.**

Three distinct failures, one screen:

1. A **requested** refresh whose pipeline reports `FAILED` clears the progress line and says
   nothing. The only visible difference between success and failure is that the list did not
   change — and the list is *designed* not to change (plan 9 step 3), so the two outcomes are
   indistinguishable by construction.
2. A **requested** refresh whose pipeline *rejects* (offline, expired session, any Postgres error)
   leaves the header spinning permanently, taking the refresh button with it. The user's only route
   back to a usable screen is to navigate away and return.
3. A **first load** that rejects shows "Loading…" forever, with no error and no "Try again", while
   the identical failure one tab to the left produces a correct `LoadFailure` with a retry.

## Success criteria

1. With the network off, opening "For you" on the Recommended tab reaches a **terminal, retryable
   state** — the existing `ForYouList` ERROR view with "Try again" — within seconds, and never sits
   on "Loading…".
2. With the network off and a list already on screen, pressing refresh leaves **the list in place**,
   returns the header to a **pressable refresh button**, and says — in one line, in the app's own
   language — that the refresh did not happen.
3. A **successful** refresh says nothing new; the screen looks exactly as it does today.
4. An **unrequested** staleness recompute that fails behaves as q3 decides, and that behaviour is
   decided by a named, tested function rather than by a boolean read two different ways.
5. No `Snackbar` is added to this screen (unless q2 overrules), and no Portal is added to a screen
   that already has five.
6. No raw backend string reaches the one-line notice.
7. The pipeline's rejection can no longer escape `load()` unhandled.
8. Zero change to what `fetchRecommendations` computes, to the stored-list format, or to
   `PERSISTED_CACHE_VERSION`.

## Scope

**In:**

- `app/(tabs)/recommend.tsx`: `load()`'s failure handling, the `FAILED` branch, the notice slot's
  JSX, and whatever `requested` threading q3 needs.
- One new pure module in `src/domain/` (q9) plus its `__tests__/` mirror.
- **If q1 is (a):** a `catch` at the `load()` boundary, in `app/`. *Not* inside
  `fetchRecommendations` — see Constraints.
- **If q7 is (a):** `EntryImageRepository.ts`'s third state and `EntryImageDialog.tsx`'s branch.

**Explicitly out:**

- **Any Snackbar on this screen**, barring q2 overruling the recommendation.
- **Any cross-screen message channel.** Plan 58's finding 5 stands: nothing lets a write fired on
  one screen address the screen it returns to, and this plan does not build it. Every message here
  is said on the screen that is already in front of the user.
- **The Catch up tab**, which reports correctly already.
- **`fetchRecommendations`'s own structure** — no `try`/`catch` added inside the pipeline, no change
  to `RecommendProgress`'s shape, no new progress kind.
- **The `onRetry={load}` typing hole** (finding 7), unless q1's answer moves that signature anyway.
- **`mal-discover`'s unvalidated path and `_shared/cors.ts`'s wildcard origin** — the two candidates
  this round offered and the user did not pick. They stay on the candidate list with the reading
  already done.
- **Retry-on-its-own.** No automatic second attempt, no backoff, no polling. The refresh button is
  the retry.
- **`DESIGN.md`.** The notice reuses an existing style (`styles.generatorNotice`); if a new visual
  treatment is wanted, that is a separate decision and this plan does not take it.

## Constraints

- **The list must survive the failure.** `keepVisible` exists because *"the list that is there is
  still the best answer we have until a better one arrives"* (:181-185). Nothing in this plan may
  replace a visible list with an error state. That rules out `LoadFailure` for the refresh case,
  which is why the notice slot is the recommendation and not the reuse of the component that
  already exists.
- **The catch goes in `app/`, not in the repository.** `fetchRecommendations` returns
  `Promise<void>` and reports through a callback; giving it an internal `try`/`catch` that emits
  `FAILED` would make every caller's error handling implicit and would change a shared repository
  for one screen's benefit. The screen that called it is the screen that must say so.
- **No Portal.** Five dialogs already compete here; `discover.tsx`:205-208 is the standing reasoning
  and it was written about a screen with one.
- **`errorMessage.ts` is the only mapper.** Anything derived from a thrown error goes through
  `userFacingMessage`; nothing reads `e.message` directly (its header is explicit about why).
- **The header spinner is load-bearing twice over** — it says work is happening *and* it suppresses
  a second refresh. Whatever this plan does must leave both true on the success path and must not
  leave the suppression in place after a failure.
- **Two registers, one behaviour.** Phone and wide web both render the notice slot and both render
  `ForYouList`; neither may report differently from the other.

## Edge cases

1. **A rejection and a `FAILED` event for the same run.** Not possible today (the pipeline returns
   immediately after emitting `FAILED` at :457-459), but the notice must be idempotent — the second
   writer wins and no line is duplicated.
2. **A refresh pressed, then the tab switched to Catch up, then back.** The screen does not unmount
   (both tabs are one component), so a notice written before the switch is still there after it.
   q5 decides whether that is right.
3. **A refresh that fails, then one that succeeds.** The notice must be gone, not merely
   overwritten — `report()` only writes on a progress event, so clearing has to happen at the
   *start* of a load.
4. **A failure while the stored list is empty but valid.** `fetchRecommendations` stores an empty
   list deliberately (:122-123), so "nothing to recommend" is a real READY state. A failed recompute
   underneath it must not turn an honest empty list into an error view.
5. **A guest account, and an account with no MAL link.** Neither changes this screen's failure
   paths — the pipeline reads Postgres and the shared `api_cache`, not the user's MAL list.
6. **An expired session.** `userFacingMessage` has its own sentence for it, and Catch up offers
   "Go to Account" on `isSessionError`. The one-line notice has no room for a button; whether the
   Recommended tab should offer the same escape is part of q4.
7. **A failure on a screen whose list was hydrated from disk** (`persistedQueries.ts` allows the
   library query). The list on screen is then last night's. The notice must not imply the list is
   fresh, and criterion 3's "says nothing on success" must not be read as "says nothing about
   staleness, ever" — plan 9 step 3's staleness recompute is what covers that case and it is
   unchanged.
8. **`EntryImageDialog` reopened on the same entry after a failure** (q7's half): the effect keys on
   `entry`, so re-tapping the same title with `entry` unchanged does not refetch. The third state
   must therefore not promise a retry the dialog cannot perform.

## Open questions

**q1 is to be asked and answered alone, before the other eight are put at all.** Four plans have
now had a q1 asked alone and all four changed something downstream (`build_plan.md`'s ordering
lesson); this one changes the plan's *shape*, not just an answer — if (b), the plan is one branch
and one line of JSX, and criteria 1 and 2's "within seconds" become unreachable.

| | question | recommendation |
|---|---|---|
| **q1** | Is finding 3 — the unhandled rejection — in scope? | **(a) yes** |
| **q2** | Where is a failure under a visible list said? | **(a) the existing notice slot** |
| **q3** | Does an unrequested staleness recompute speak when it fails? | **(a) no** |
| **q4** | What does it say, exactly? | **(a) a fixed sentence, not the pipeline's string** |
| **q5** | When does the notice clear? | **(a) at the start of the next load, and never on a timer** |
| **q6** | What happens when the generator notice wants the same slot? | **(a) both, failure first** |
| **q7** | Does the `EntryImageDialog` fold come in? | **(a) yes, as its own last step** |
| **q8** | What is the check? | **(a) network off, both failures, in one sitting** |
| **q9** | Does the decision live in `src/domain/`? | **(a) yes** |

**q1 — is the unhandled rejection in scope?**

- **(a) Yes.** `load()` gets a `.catch` that routes into the same two reporting paths as `FAILED`
  (ERROR view for a first load, notice for a keepVisible one), using `userFacingMessage`.
  **Recommended.** Offline is, in `LoadFailure`'s own words, *"the most common failure the app
  has"*, and offline is precisely the case that rejects at :113 before any `FAILED` can be emitted.
  A plan that fixes only the polite failure would be checked with the network **on**, and check T's
  own method — turn the network off — would fail the new behaviour on the day it landed.
- (b) No; file it as its own candidate. Cheaper, and it keeps this plan to one branch — but it
  leaves the permanent spinner in place, and the permanent spinner is the only symptom here that
  costs the user the screen.

**q2 — where is it said?**

- **(a) The existing notice slot** at :687-691, one `bodySmall` line above the list.
  **Recommended** — it is plan 9 step 3's own idiom, it needs no new component, it cannot be hidden
  behind a dialog, and it sits above the list it is about.
- (b) A new `Snackbar` on the screen, as the entry implied. Against: `discover.tsx`:205-208, and
  five Portals.
- (c) `LoadFailure` replacing the list. Rejected outright: it throws away the list the whole
  `keepVisible` design exists to preserve.
- (d) Nothing visible; q1's fix only, so the refresh button simply comes back. Honest about the
  cost, but the user who pressed refresh still cannot tell a failure from "nothing new".

**q3 — does an unrequested recompute speak?**

- **(a) No.** Only a failure the user asked for reports. Needs a `requested` flag threaded through
  `load` (the hydration call at :238 passes false, `refreshFromMal` true). **Recommended:** the
  stored list is rendered and usable, nobody asked for the recompute, and an error line on arrival
  is chrome the user cannot act on.
- (b) Yes, same sentence either way. One less piece of state, and strictly more honest — the list
  *is* stale and we *did* fail to fix it.
- (c) Yes, but a different, softer sentence. Two wordings in one slot; q4 would then need two
  answers.

**q4 — the wording.**

- **(a) A fixed sentence beside the list, and the pipeline's own string stays where it already is**
  (the full-screen ERROR view, which has the room for it). Proposed:
  **"Couldn't refresh — this is the list from last time."** For the q1(a) catch path,
  `userFacingMessage(e, "Couldn't refresh — this is the list from last time.")`, so offline gets
  *"Can't reach the server. Check your connection and try again."* and an expired session gets its
  own sentence. **Recommended.**
- (b) Surface `progress.message` verbatim in the notice. Against: `DiscoverRepository.ts`:265-267
  interpolates `e.message`, which is exactly what `errorMessage.ts` exists to keep off screen.
- (c) As (a), plus an "Account" escape on `isSessionError`, matching Catch up's branch at :637-639.
  A one-line notice has no room for a button, so this means a second row of UI — worth asking, not
  worth assuming.

**q5 — when does it clear?**

- **(a) At the start of every load, and on nothing else.** `report()` at :189-191 already writes on
  the first progress event; clearing has to be added at the top of `load` so a *failed* run's notice
  does not survive into the next run's progress. No timer, no ×. **Recommended** — a failure that
  disappears on its own is a failure the user can miss entirely, and this screen's notices are
  already persistent (`generatorNotice` has no timer either).
- (b) A dismissible × on the line. New affordance, new state.
- (c) A timeout, Snackbar-style. Against: the whole point is that the user may be looking at the
  list, not the line above it.

**q6 — the generator notice collision.**

- **(a) Both lines, failure first.** They say different things — one about the attempt, one about
  what the list is made of — and two `bodySmall` lines is the existing stacking (:687-696 already
  renders them as siblings). **Recommended.**
- (b) The failure replaces the generator notice while it is up. Tidier; loses a true statement about
  the list to make room for a true statement about the attempt.

**q7 — the fold.**

- **(a) Yes, as the last step.** `EntryPreview` grows a third state (a `failed` flag, or a
  distinguished `'UNAVAILABLE'` synopsis), `getEntryPreview`'s bare catch sets it with a written
  reason, and `EntryImageDialog.tsx`:76-79 says *"Couldn't load this one's details."* instead of
  asserting MAL has no summary. **Recommended:** it is the same defect class, it is the last
  instance of `LoadFailure`'s founding complaint left in the app, and it is one field and one
  branch. Note edge case 8 — the dialog cannot retry on the same entry, so the sentence must not
  promise one.
- (b) No; its own round. Keeps this plan to one screen, at the cost of leaving a screen that states
  a falsehood.

**q8 — the check.**

- **(a) One sitting, network off, both failures.** Turn the network off (the same method as check
  T); open "For you" → Recommended with no stored list and watch it reach "Try again" rather than
  spinning; then with a list on screen, press refresh and watch the list stay, the button come back,
  and one line appear. Then network on, press refresh, and watch the line go and nothing else
  change. **Recommended.** Three observations, one device, no MAL account, no SQL editor.
- (b) Split per step, as the Steps section proposes. More sittings; each step's check is weaker on
  its own.

**q9 — where the decision lives.**

- **(a) `src/domain/`,** as a pure function — working name `recomputeNotice.ts`, taking
  `{ requested, hasVisibleList }` and a message, returning what the screen should show (a notice
  line, a terminal error, or nothing). Tested in `__tests__/recomputeNotice.test.ts` with figures
  derived on paper. **Recommended:** it is the fourth of its kind (`emptyReason.ts`,
  `discoverEmptyCause.ts`, `addChoice.ts` are the precedents), and it is the only way this plan gets
  a regression net — a screen branch cannot be unit-tested here.
- (b) Inline in `recommend.tsx`. Two booleans and a ternary, and nothing to pin it.

## Steps

*Contingent on the sign-off; q1's answer may remove step 2 and q7's may remove step 5.*

1. **The decision, as a pure function.** `src/domain/recomputeNotice.ts` plus
   `__tests__/recomputeNotice.test.ts`, every expected value derived from the inputs on paper and
   mutation-checked (each mutation must fail its own case and no other). **Check:** the user runs
   `npx jest __tests__/recomputeNotice.test.ts` and sees it green, with the case count matching the
   number named in the commit.
2. **The rejection reaches a reporting path** (q1(a)). A `catch` at `load()`'s boundary in
   `recommend.tsx`, through `userFacingMessage`. **Check:** network off, "For you" → Recommended
   with no stored list — the screen reaches "Try again" within a few seconds instead of sitting on
   "Loading…". Failure looks like: still spinning after ten seconds.
3. **`requested` threaded through `load`** (q3(a)), with the hydration call at :238 passing false
   and `refreshFromMal` passing true. **Check:** network off, open the screen with a stored list —
   the list renders, nothing new is said, and the header returns to a refresh button. Failure looks
   like: an error line on arrival, or a spinner that stays.
4. **The notice renders** (q2/q4/q5/q6). **Check:** network off, list on screen, press refresh — the
   list stays, one line appears above it, the button comes back; network on, press refresh — the
   line goes and the list updates.
5. **The fold** (q7(a)): `EntryPreview`'s third state and the dialog's branch. **Check:** network
   off, open a tracked series, tap a season's title — the popup says the details couldn't be loaded
   rather than "No summary available for this one."

## SIGNED OFF 2026-11-19

**The day it was written. All nine questions, every one as recommended** — the first plan since 46
to take every recommendation, which is precisely the condition under which plan 47's lesson bit, so
the answers were re-read together and measured rather than filed.

| | question | answer |
|---|---|---|
| **q1** | the unhandled rejection in scope? | **(a) yes** — asked and answered alone |
| **q2** | where a failure under a visible list is said | **(a) the existing notice slot** |
| **q3** | does an unrequested recompute speak? | **(a) no** — `requested` threaded through `load` |
| **q4a** | what the line says | **(a) mapped cause + a standing clause about the screen** |
| **q4b** | a "Go to Account" escape on a session error | **(a) no — it stays one line** |
| **q5** | when the notice clears | **(a) at the start of the next load, no timer, no ×** |
| **q6** | the generator-notice collision | **(a) both lines, failure first** |
| **q7** | the `EntryImageDialog` fold | **(a) yes, as the last step** |
| **q8** | the check | **(a) one sitting, network off** — see the resolution below |
| **q9** | where the decision lives | **(a) `src/domain/`, pure and tested** |

**How it was run.** q1 alone, as the PRD required — the fifth plan to ask a q1 alone and the fifth
where it changed something downstream (it moved the plan from one branch of JSX to four steps and
brought `load`'s signature into scope, which q3 then needed). Then q2, q3 and q7 together, all
three independent of one another; then q4a and q4b, **held back deliberately because q2 decides what
q4b costs** — Paper's `Snackbar` takes an `action` button (verified in the installed package's
types; no `Snackbar` in this app uses one), so under q2(b) a "Go to Account" escape would have been
free, and under q2(a) it is a second row of UI. That is plan 46's dependency-first ordering applied
inside one question set, as plan 47 did with its q2/q3.

**Two claims re-measured before the questions went up, rather than taken from the PRD:**
- **q1's premise holds end to end.** `fetchLibrary` throws the PostgrestError
  (`AnimeRepository.ts`:52-53) → `fetchQuery` rejects → the pipeline has no `try`/`catch` → `load()`
  has no `.catch()`. **And there is no global rejection handler anywhere in `app/` or `src/`** — a
  grep for `unhandledrejection`, `ErrorUtils` and `setGlobalHandler` returns nothing, and
  `ErrorBoundary` catches render errors, not promise rejections. So nothing in the app observes it.
- **q4b's escape is genuinely one press away**, which is why the answer is "no escape" rather than
  "no room": an expired session breaks the library read, so the Catch up tab — the same screen, one
  `SegmentedButtons` press — fails into `LoadFailure` with its own "Go to Account" button
  (`recommend.tsx`:637-639).

### What the re-read of the answers together found — three things, and a builder must carry all three

**1. The failure line must NOT be written into `recomputeMessage`, and q2(a) read literally says it
should be.** The header's control is
`state.kind === 'LOADING' || recomputeMessage !== null ? <ActivityIndicator/> : <IconButton
icon="refresh"/>` (:411-414). So putting a *persistent* failure sentence into `recomputeMessage` —
which is what "reuse the existing notice slot" means on its face — **leaves a spinner where the
refresh button should be for as long as the message is up**, under q5(a) until the next load. That
is criterion 2 failing, and it re-creates the permanent-spinner symptom the plan exists to remove,
in a new form. **The resolution: a separate piece of state (working name `failureNotice`) rendered
in the same slot.** The slot is shared; the state is not. Neither q2 nor q5 contained this — it was
found only by reading :411-414 beside the answer, which is the fourth time a multi-answer sign-off
has produced a decision no question held.

**2. The standing clause from q4a is false when the list is empty, and an empty list is a real
state.** `fetchRecommendations` stores an empty list deliberately (:122-123) and renders it READY,
so "Showing the list from last time." can sit above an empty-state illustration. **The clause is
therefore conditioned on `hasVisibleList`** — which the PRD's own proposed signature already had,
without q4a noticing it would be load-bearing. **Defined as the READY state's own series count,
pre-filter**, not what survives the genre/type/length filters: a filtered-to-nothing list still
*has* a previous list, and filter emptiness has its own `EmptyList` message with a "Clear filters"
action. This is the test's sharpest case.

**3. q1(a) + q3(a) put `onRetry={load}` in scope, and the PRD said they would.** Finding 7 made it
conditional — out of scope "unless q1's answer moves that signature anyway" — and it does: `load`
now takes a *semantic* flag. `onRetry={load}` (:702) is passed straight to `onPress` (:1327), so
`load` is called with a `GestureResponderEvent` as its `opts`, and `event.requested` reads as
`undefined`, i.e. **falsy — an explicit Retry press classified as unrequested**. It does not bite
today (a Retry press happens from the ERROR state, where `keepVisible` is false and the ERROR view
reports regardless), but it is a semantic flag read off a synthetic event. **`onRetry={() => load({
requested: true })}` lands in the same step as the signature change**, not as a follow-up.

### Two resolutions recorded rather than asked

- **q8 vs `CLAUDE.md`.** q8(a) ("one sitting, network off") and the Steps section's per-step checks
  are not alternatives: `CLAUDE.md`'s standing rule is that **every step ends with a check the user
  runs**, and that rule wins. So **every step keeps its own check** and q8(a) is read as *how* they
  are run — in one sitting, with the network off, rather than as one combined check replacing four.
- **The fold's sentence is fixed, not mapped.** `getEntryPreview` catches inside the repository, so
  the dialog never holds the error object; routing it through `userFacingMessage` would make the
  popup say "Can't reach the server…" about one season, next to a cover image that also failed.
  **One fixed sentence covering both halves**, and no `errorMessage.ts` import in that repository.

### The signature the answers imply, so step 1 is not designed twice

`src/domain/recomputeNotice.ts` takes `{ requested, hasVisibleList, cause }` where **`cause` is
already a user-facing string** — the mapping happens at the boundary, never inside the pure
function, because the two failure paths carry different things: a **caught rejection** is an error
object and goes through `userFacingMessage`, while a **`FAILED` event** carries a string that
`DiscoverRepository.ts`:265-267 built out of `e.message` and q4a(c) rejected, so that path supplies
its own fixed cause sentence and the pipeline's text never reaches the slot. The function returns
what the screen shows: nothing, a notice line (cause, plus the standing clause only when
`hasVisibleList`), or a terminal error for the first-load case.

### The steps as signed off

1. **`src/domain/recomputeNotice.ts` + `__tests__/recomputeNotice.test.ts`.** Figures derived on
   paper, mutation-checked one at a time. The empty-READY case (finding 2) is mandatory.
   **Check:** the user runs `npx jest __tests__/recomputeNotice.test.ts`, green, case count matching
   the commit message.
2. **`load()` gets a `catch`** (q1(a)): a first-load failure reaches the existing ERROR view; a
   keepVisible failure clears `recomputeMessage` so **the spinner stops and the refresh button comes
   back**, saying nothing yet. **Check:** network off — a cold Recommended tab reaches "Try again"
   within seconds instead of sitting on "Loading…", and a refresh over a visible list returns the
   button. Failure: still spinning after ten seconds.
3. **`requested` threaded through `load`** (q3(a)), the hydration call at :238 passing false,
   `refreshFromMal` true, and **`onRetry={() => load({ requested: true })}`** (finding 3).
   **Check:** network off, open the screen with a stored list — the list renders, nothing new is
   said, the button is pressable.
4. **The notice renders** — its own state in the shared slot (finding 1), q4a's two parts with the
   clause conditioned on `hasVisibleList` (finding 2), cleared at the start of each load (q5),
   stacked above the generator notice (q6). **Check:** network off, list on screen, press refresh —
   the list stays, one line appears, **the refresh button is still a button**; network on, press
   refresh — the line goes and the list updates.
5. **The fold** (q7(a)). **Check:** network off, open a tracked series, tap a season's title — the
   popup says the details couldn't be loaded rather than "No summary available for this one."
