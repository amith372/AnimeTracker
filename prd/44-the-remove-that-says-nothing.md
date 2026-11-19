# prd/44 — The Remove that says nothing

Round twenty-eight's pick, brought by the round rather than inherited — the carried candidate list
was empty but for the gated ONA/OVA entry. Written 2026-11-19. **Unsigned.**

The surface is `app/series/[id].tsx` (one function and one branch), one test, and nothing else. No
domain logic, no repository change, no migration, no network path.

---

## What was verified in the sitting, and what it changed

**The entry as it was put up said "one write in the app fails in silence". Three things the reading
found make it a sharper defect than that, and one of them makes the code's own justification
false.**

**1. `deleteSeries` has two call sites, and only one of them reports.** They are
`app/(tabs)/index.tsx`:496 and `app/series/[id].tsx`:247.

- **The Library's** `handleRemove()` awaits inside a `try`/`catch` and sets `syncMessage` on **both**
  outcomes — `Removed "<title>"` on success, and on failure
  `Couldn't remove "<title>". It's still in your library.` through `userFacingMessage`.
- **The Detail screen's** `confirmRemove()` calls `back.onPress()` first and then
  `deleteSeries(series!.id).catch(() => {})`. Nothing is said on either outcome.

So this is not "a write with no reporting anywhere". It is **the same action reporting on one
surface and silent on the other**, which also means the two disagree about whether a *successful*
Remove is worth confirming.

**2. The comment that justifies the swallow is half false, and it contradicts itself inside its own
sentence.** `app/series/[id].tsx`:236-240 reads: *"Errors still surface — the Library screen this
returns to shows its own snackbar path... which it doesn't for this, so the alert is kept simple: a
failed delete rolls the row back into the list, which is itself the visible feedback."* The Library
**does** have the snackbar path and **does** use it for its own Remove (`setSyncMessage` at :497 and
:499). What is missing is not a surface but a **channel**: nothing lets a write fired from one
screen address the screen it returns to. The sentence talks itself out of the right answer by
naming the wrong obstacle.

**3. You do not necessarily return to the Library, and the other return surface has no Snackbar at
all.** `useBackDestination` maps exactly two routes — `(tabs)/index` and `(tabs)/recommend` — and
both push to Series Detail (`index.tsx`:649 and :824; `recommend.tsx`:653 and :668). A grep for
`Snackbar` in `app/(tabs)/recommend.tsx` returns **nothing**: Recommendations has no reporting
surface of any kind. `app/series/preview.tsx`:145 is a fourth way in, by `router.replace`. **This is
what makes "hand the message to the screen you land on" a bigger change than it looks**, and it is
the main input to q1.

**4. Every other write on the Detail screen reports, and the one other swallow is reasoned.**
`runWrite` (:128-131) wraps five paths — manual status (:265), liked (:447 and :554), drop reason
(:360), arc ticks (:932) — and snackbars *"That didn't save — your change was undone."*
`markAllEntriesWatched` has its own `try`/`catch` (:291-299). The only other `.catch(() => {})` on
the screen is `clearNewSeasonAvailable` (:139), and it carries a stated reason — the badge simply
reappears next visit. **Remove is the only write in `app/` whose failure is both invisible and not
re-offered.**

**5. There is no cross-screen message channel today.** `useLocalSearchParams` appears in exactly
three files — `app/auth.tsx`, `app/oauth-complete.tsx`, `app/reset-password.tsx` — and no tab screen
reads a param. Anything in the "report where you land" family is new machinery, not a wiring-up of
something that already exists.

**6. The "visible feedback" the comment falls back on is conditional, and the condition is usually
false.** A rolled-back row returns to its own position in a **virtualised** `FlatList` grid. In a
library of any size that position is off-screen as often as not, there is no scroll-to and no
highlight, and the user has by then been taken to a different screen than the one they pressed
Remove on. The claim is not wrong in a four-show library; it is wrong in a real one.

## Problem

**Pressing Remove on the Series Detail screen, confirming it, and having the write fail is
indistinguishable from pressing Remove and having it succeed.** The screen navigates away
immediately, the optimistic update takes the row out of the Library, the failure rolls it back into
a list the user is no longer looking at — and nothing is ever said. The user's belief is that the
show is gone. The truth is that it is still there, and they find out the next time they scroll past
it, with nothing connecting that to the tap they made.

**With no offline support, every tap is a network round trip**, so this is not an exotic path: it is
the ordinary behaviour of the app on a dropped connection, a Supabase hiccup, or an expired session
— the three things guardrail #5 names ("Handle errors, empty responses, and expired tokens without
crashing; surface a retry").

## Success criteria

1. **A failed Remove from Series Detail tells the user, in words, on a screen they are looking at
   when it is said.** Not a rolled-back row somewhere below the fold.
2. **The two Remove paths cannot word the same failure differently.** One sentence used by both, or
   a stated reason in the file for why they differ.
3. **No "Not found" flash.** Whatever keeps the user on the screen long enough to be told must not
   render the Detail screen's missing-series branch while the removal is in flight — the series
   leaves the cache the moment the optimistic write is made.
4. **The false claim at `app/series/[id].tsx`:236-240 is gone**, whichever branch q1 takes. It is
   false under the do-nothing branch too, which is why it is a criterion rather than a step.
5. **Nothing else about Remove changes**: the Library's own path keeps its optimism, its success
   message and its failure message; `deleteSeries` keeps one behaviour and gains no flag.
6. **A test fails if a new bare swallow appears on a write in `app/`**, with the one reasoned
   exception named in an allowlist beside its reason.

## Scope

**In:**
- `app/series/[id].tsx`: `confirmRemove()`, the removal-in-flight guard over the not-found branch,
  the confirm dialog's pending state, and the comment at :236-240.
- One test under `__tests__/`.

**Out, each with its reason:**
- **`app/(tabs)/recommend.tsx` having no Snackbar at all.** A real gap, found by this reading and
  recorded here so it is not lost — but under the recommended branch nothing needs to be said on
  that screen, and giving Recommendations a reporting surface is its own work with its own
  consumers. **It becomes a candidate, not a step.**
- **`clearNewSeasonAvailable`'s swallow** (:139). Reasoned in place, and its failure re-offers
  itself next visit.
- **`deleteSeries` itself** and its optimism. The Library's path wants exactly what it has.
- **Every other write path.** All five `runWrite` paths and `markAllEntriesWatched` already report;
  this plan does not restyle their copy.
- **A retry affordance on the failure.** Guardrail #5 asks for one and the app's answer here is that
  the control is still on screen — the user is still on the Detail screen with the Remove button
  under their thumb. **Stated rather than skipped**: no snackbar action button is added.

## Constraints

- **Remove can return you to the Library or to Recommended**, and Recommended has no Snackbar
  (verification 3). Any design that reports *after* the navigation has to solve this for two
  screens and a fallback.
- **The write is optimistic**, so the series is gone from the cache the instant the call is made.
  Keeping the user on the screen means guarding the not-found branch for the duration.
- **`back.onPress()` must stay the exit** — a bare `router.back()` was plan 43's bug, where a cold
  load of `/series/<id>` had nothing to pop. Whatever the shape of the fix, the navigation it
  eventually performs is this one.
- **The confirm dialog must not be dismissible mid-flight** under a branch that keeps it open, or
  the screen behind it is the not-found branch with no dialog over it.
- **No new cross-screen machinery without a decision** (verification 5). This is the kind of thing
  that gets built once and then has one consumer forever.

## Edge cases

- **Offline.** The most likely failure by far, and the one whose raw error is least readable —
  `userFacingMessage` is what stands between a PostgREST string and the user.
- **Another device removed it first.** The delete matches zero rows and Supabase returns no error,
  so it takes the success path. That is correct: the show is gone either way.
- **A cold load of `/series/<id>`.** `back.onPress()` falls back to the Library; nothing here
  changes that, because the navigation still happens through the same control.
- **Realtime echo.** A successful delete also arrives back as a `postgres_changes` event and
  invalidates the library query. Harmless, and unchanged by any branch.
- **A guest account.** Identical in every respect; the write is the same row in the same table.
- **A four-show library.** The branch the current comment relies on actually works here — the row
  really is visible when it comes back. This is the case the comment was written against, and
  probably why it survived review.
- **A very fast success.** Under a branch that holds the dialog open, a 60ms round trip shows a
  pending state for 60ms. Acceptable; the alternative is a dialog that flickers shut and back open
  on failure.

## Open questions

**1. What is the fix's shape?** The only real fork in this file.

- **(a) Report where you land.** A screen-independent channel — a module-level pending-message store
  the root layout renders, or one each return surface subscribes to. Cost: new machinery with
  exactly one consumer, **plus** a reporting surface on Recommendations, which has none.
- **(b) Say it before you leave.** `confirmRemove()` awaits the delete, keeps the confirm dialog
  open with a pending state while it runs, calls `back.onPress()` on success, and on failure stays
  put and snackbars through the screen's existing `setMessage` channel. Needs the not-found branch
  guarded for the duration (criterion 3).
- **(c) Leave the behaviour; fix the comment.** Two lines. The claim is false either way, so this is
  the floor rather than an option that does nothing.

*Recommended: **(b)**.* It puts the message where the user already is, it needs **no** new
cross-screen machinery and no change to Recommendations, and it reuses the Snackbar this screen
already renders for its other six write paths. It also matches the repo's own precedent that not
every write is optimistic — `addSeries` commits before the UI moves, deliberately, and for the same
reason: the user is about to be taken somewhere based on the result. **(c) is the honest floor** and
should be taken if you do not want the extra state on this screen — but it leaves criterion 1 unmet
by construction. **(a) is the one to refuse unless the Recommendations gap is being closed anyway**,
in which case it becomes cheaper than it looks today.

**2. Does a successful Remove from Detail confirm anything?** The Library's path says
`Removed "<title>"`; under (b) the Detail's success would be silent, landing you on a list the row
has already left.

*Recommended: **no confirmation**, with the asymmetry recorded in the file rather than left to be
found.* The Library confirms because the user **stays** on the screen where the card was, and a card
vanishing from a grid at the moment a dialog closes is ambiguous at a glance. After a navigation the
entire screen has changed, which is unambiguous on its own. The alternative — confirm in both
places — is defensible and costs one more hop through the channel (b) deliberately does not have,
which is the argument against it.

**3. What does the failure say?**

*Recommended: **the Library's sentence, verbatim** — `Couldn't remove "<title>". It's still in your
library.` — through `userFacingMessage`, like every other path on both screens.* It names the
outcome rather than the mechanism, which is the difference between it and `runWrite`'s generic *"That
didn't save — your change was undone."* Criterion 2 is what this answers; if the two sentences are
ever allowed to differ, the reason belongs in the file.

**4. What is the pending state, exactly?**

*Recommended: **keep the confirm dialog open, disable both its buttons, and put Paper's `loading` on
Remove**.* The dialog is already a modal over the screen, so it doubles as the thing that hides the
not-found branch — but **it does not replace the guard**, because the dialog is dismissible by
backdrop press and the branch underneath is real the moment the optimistic write lands. Both, not
either.

**5. What holds this?**

*Recommended: **a source-scanning test**, in the shape `deadCode.test.ts` and `touchTargets.test.ts`
already set — no bare `.catch(() => {})` on a write call anywhere in `app/`, with a one-entry
allowlist (`clearNewSeasonAvailable`) carrying its reason as a comment in the test.* A behavioural
test of `confirmRemove` would need the screen mounted and would pin the mechanism rather than the
property; the property here is *"a failed write is never swallowed without a stated reason"*, and
that is what a source scan can assert and a mounted test cannot.

**6. Anything written down outside the code?**

*Recommended: **nothing.*** This is one screen's behaviour, not a rule about the app. `CLAUDE.md`
says nothing about error reporting today and this is not the change that should start it; `SPECS.md`
§5 describes what Edit status does, not what a failed write says. The comment correction
(criterion 4) is inside the code, where the false claim is.

## Steps

**Step 1 — the sign-off.** The six questions. **q1 is the only real fork**: (c) makes this a two-line
plan, (b) a three-step one, (a) a plan with a second screen in it.
*Check: every answer written into this file, and any that went against a recommendation says why.*

**Step 2 — the fix.** Assuming (b): `confirmRemove()` becomes async — await `deleteSeries`, hold the
dialog with a pending flag, `back.onPress()` on success, `setMessage(userFacingMessage(e, …))` on
failure; the not-found branch gains its in-flight guard; the comment at :236-240 is replaced with
what is actually true. Under (c) this step is the comment alone.
*Check (the user's, on a device or the dev server): open a show, Remove, confirm — it disappears and
you land where you came from. Then **turn the network off** (airplane mode, or the browser's offline
mode on web), open another show, Remove, confirm. **Expected:** the dialog shows a brief pending
state, stays put, and a message says the show is still in your library — and it is, when you go
back. **Failure:** you are taken back with nothing said (the old behaviour), a "Not found" screen
flashes, or the message is a raw database error.*

**Step 3 — the test.** q5's source scan, with its allowlist and the reason beside it.
*Check (mechanical): `npx jest` passes; adding a bare `.catch(() => {})` to any write call in `app/`
makes it fail.*

---

## SIGNED OFF 2026-11-19

**Six questions, five as recommended and one changed by the sign-off's own measurement.** The
sitting read the screen rather than re-reading this file, which is what plan 47 step 3 paid for —
and that is what found q4's premise to be false and the census to be one entry short.

**The answers:**

1. **q1 — (b), say it before you leave.** `confirmRemove()` awaits the delete, the screen stays put
   while it runs, `back.onPress()` fires on success, and a failure is reported on the screen the
   user is still looking at. No cross-screen channel, no change to Recommendations.
2. **q2 — no success confirmation from Detail**, and the asymmetry with the Library's
   `Removed "<title>"` is deliberate: the Library confirms because the user stays on the screen the
   card left, and after a navigation the whole screen has already changed.
3. **q3 — the Library's sentence, verbatim**: `Couldn't remove "<title>". It's still in your
   library.`, through `userFacingMessage`. Criterion 2 is satisfied by the two paths sharing one
   sentence rather than by a rule saying they must.
4. **q4 — CHANGED. The dialog cannot hold itself open, and the guard is the mechanism rather than
   belt-and-braces.** See finding 1. The answer is: **while a removal is in flight the screen
   renders from the last known series instead of from the cache**, so nothing moves — the confirm
   dialog stays mounted with `loading` on Remove, both its buttons disabled and `dismissable={false}`
   for the duration. The user chose this over a screen-level "Removing…" state, which would have
   flashed a spinner on every removal and turned a failure into three states where this is one.
5. **q5 — a source-scanning test, with a TWO-entry allowlist, not one.** See finding 2. The
   precedent is real and was checked: `touchTargets.test.ts`, `pressFeedback.test.ts`,
   `sectionLabel.test.ts` and `deadCode.test.ts` all read the source tree, and `touchTargets`'s
   header states the reason this plan borrows — a property no render of one screen pins down.
6. **q6 — nothing outside the code.** Unchanged.

### What the sign-off's own measurement found

**1. The confirm dialog unmounts with the screen, so q4's premise was false — and a naive (b) would
have been worse than today.** `removeConfirmDialog` is rendered at `app/series/[id].tsx`:524 and
:669, both inside the main return. The screen has **three** distinct no-series branches ahead of
that return — `libraryLoading` (:144), `libraryError` (:151) and `!series` (:160) — and the delete
is optimistic, so the instant `confirmRemove()` calls it the series leaves the cache and the third
branch wins. **The dialog therefore disappears at exactly the moment it was supposed to be showing a
pending state**, and an implementation that only awaited the write would have shown the user
*"This show isn't in your library."* mid-flight and then flipped back to the show on failure. The
guard is not a safety net around the dialog; it is the only thing that keeps the dialog on screen.
**It goes ahead of the `!series` branch only** — loading and error stay where they are.

**2. The census was one short: there are THREE bare swallows in `app/`, not two.** The third is
`app/onboarding/privacy.tsx`:79, `await recordDeviceConsent().catch(() => {})`, and it is
**reasoned at length in place** — the account already carries the stamp, so a failure costs a repeat
of the notice rather than consent going unrecorded. This file's verification 4 is still true as
written (it spoke only of the Detail screen), but **criterion 6 and q5's one-entry allowlist were
wrong about `app/` as a whole**. The allowlist is `clearNewSeasonAvailable` (`series/[id].tsx`:139)
and `recordDeviceConsent` (`onboarding/privacy.tsx`:79). **The rule the test asserts is the
allowlist, not "has a comment nearby"** — proximity of a comment is weakly detectable and would
pass the first swallow someone writes under an unrelated comment.

**3. Three things verified and unchanged, so nobody re-checks them:** `react-native-paper` is
**5.15.3**, so `Dialog`'s `dismissable` and `Button`'s `loading`/`disabled` are all available;
`addSeries` really is non-optimistic (it calls the `add_series` RPC directly, with no
`optimisticLibraryUpdate` wrapper), so q1's precedent holds; and the Library's two messages are at
:497 and :499 exactly as verification 1 states.

### What step 2 must now contain, which the Steps section understates

- An `isRemoving` flag **and** a hold of the last non-null series, used by the render path while it
  is set.
- The guard ahead of `!series` (:160), **not** ahead of the loading or error branches.
- `dismissable={false}`, `disabled` on Cancel, and `loading` + `disabled` on Remove, for the
  duration.
- `setIsRemoving(false)` on the failure path **before** the snackbar, so the restored series renders
  from the cache again rather than from the hold.
- The comment at :236-240 replaced with what is true: the Library has a snackbar path and uses it;
  what was missing was a channel; this screen now says it itself.
