# prd/29 — The × should land you where you were

**Raised by the user 2026-11-10, while gate line 4 was passing.** Carried in `build_plan.md`'s
"What is still owed" until promoted 2026-11-14, when the user chose it over §4(f)'s minimum-age
gap, §4(f)'s policy-change version and the share row's double-printed figures. **Unsigned.**

The control is `src/hooks/useBackDestination.ts`, drawn as the × in Series Detail's hero corner
(and as the "‹ Back to …" text link in `src/components/web/DetailHeroCard.tsx`). It works
everywhere it was asked to — which is why line 4 is ticked. This is a want about *where* it goes.

---

## Corrections to the carried entry, found while writing this file

**The entry's central question is a three-way choice between (a) the cold-load fallback, (b) a
route that is right while its state is lost, and (c) the vague caption. Two of those three are
answered by reading the code, and one of them is answered "there is nothing there".** That is the
whole value of this file: the question the user has to answer is now two-way, not three-way, and
one of the two is cheap to settle.

1. **(c) is not a two-line map entry, because the bare "Back" fallback is unreachable in the
   shipped app.** Traced exhaustively, not sampled:
   - **Two screens push to `/series/<id>`**: `app/(tabs)/index.tsx:649/824` and
     `app/(tabs)/recommend.tsx:653/668`. Both are in `LABELS`.
   - **`series/preview` is pushed from exactly one place**, `recommend.tsx:255`, and it hands off
     with `router.replace` (`preview.tsx:145`) — so the route left underneath the Detail screen is
     `(tabs)/recommend`, which is mapped. The replacement removes preview from the stack rather
     than stacking Detail on top of it.
   - **Discover never navigates at all.** Its Add is `AddSeriesDialog`, a dialog;
     `discover.tsx:93-104`'s `handleAdd` awaits `addDiscoveredSeries` and then `setPendingAdd(null)`
     — no `push`, no `replace`. Its search results and expanded grid are local state, not routes
     (that is what `discover.tsx`'s `BackHandler` effect exists for). So **`(tabs)/discover` can
     never be the route underneath `series/[id]`**, however plausible it looks.
   - **The other three callers of `useBackDestination`** — `series/preview`, `reconcile`,
     `onboarding/new-shows` — are pushed only from `(tabs)/index` (`index.tsx:417/625/714`) or, for
     preview, from `recommend`. Both mapped.

   So every reachable origin of every one of the four callers is one of the two routes already in
   the map, and `backDestinationLabel`'s `?? 'Back'` is a guard that cannot fire today.
   **`backDestination.ts`'s own comment is right and this file's first draft doubted it** — "Only
   the two routes that actually push to /series/<id> are here… Add a case when a new screen starts
   pushing to Series Detail" is an accurate description of a complete map, not a note about a gap.
   `backDestination.test.ts:117/140` pinning `(tabs)/discover` → `"Back"` is a test of the guard,
   not evidence that a user ever sees it.
   **What follows: there is no caption work in this plan unless the user says they saw the word
   "Back".** If they did, the state that produced it is a navigation shape nothing in this repo
   accounts for, and finding it is worth more than the map entry.

2. **(b) is mostly false, and the repo already documents why — with a shipped bug as the
   evidence.**
   > **OVERTURNED 2026-11-15 by step 2's own probe — read step 2 before believing anything in this
   > correction.** The user ran it and reported the status filter, the search box **and** the scroll
   > all reset. This correction is left standing rather than deleted because it is a *correct
   > reading of a comment that is itself wrong*, and knowing which comment misled this file is worth
   > more than a tidy page. Either the Library does unmount on this register, or the × never calls
   > `router.back()` at all — step 2a is the 30-second observation that picks between them.

   `app/(tabs)/index.tsx:134-143`, the comment above the Library's `useFocusEffect`,
   says it in the repo's own words: *"the Account screen, which is pushed on top of this one — so
   the Library never unmounts and never re-fetched."* That was a real defect (a freshly linked MAL
   account showing as unlinked until relaunch), and the fix was a focus effect precisely **because
   the screen stays mounted**. So on `router.back()` from Detail, the Library's `searchQuery`,
   `statusFilter`, `countScope`, `gridWidth` and every other `useState` on the screen are still
   exactly as the user left them — all plain `useState` (`index.tsx:108-132`), none of them
   restored by anything, none of them lost either.
   **What is left of (b) is one thing: the FlatList's scroll offset**, which is not `useState` and
   is not held by this app at all — it lives in the list's own view. A view that is never unmounted
   normally keeps it, on native and on web, but that is the one claim here that is a reasonable
   expectation rather than a read fact, and it is the one thing step 2 measures.

3. **So the three-way question is two-way**: the cold-load fallback, and the scroll offset. Round
   thirteen's finding — that (a) and (b) collapse into one piece of work — is **half right for a
   different reason than it gave**: (b) does not collapse into (a), it mostly **evaporates**, and
   what is left of it is a different kind of problem (a view's own scroll offset) from what (a) is
   (a destination the navigator cannot supply).

4. **Missed, and it is the binding constraint on (a): the sibling tabs have no gate.**
   `app/(tabs)/index.tsx` is the only tab that tests `session`, `consentDestination`, `malLinked`
   and `hasImported` — greps of `discover.tsx` and `recommend.tsx` for `Redirect`, `session`,
   `useAccountSession` and `consentDestination` return **nothing**. So the Library's gate is the
   app's only front door, and `useBackDestination`'s `router.replace('/')` is what routes a cold
   load through it. **Any "remember where they were" that replaces to `/discover` or `/recommend`
   instead would walk a cold start around the login gate *and* around the privacy notice** — the
   latter being the compliance property plan 34 / `prd/18-consent-before-signup.md` exists to
   establish, and `src/domain/consentGate.ts`'s header calls that ordering "the compliance
   property". That is not a side effect to manage; it is a reason the obvious implementation of (a)
   is not available.

5. **Gate line 4 has already passed on six origins, including both candidates.** Its text:
   "Library, For you, Catch up, the preview link, **a cold `/series/<id>` tab**, and Remove from
   that tab". So whatever the want is, it is not a case nobody has looked at — the cold tab was
   checked, found to land on the Library, and ticked. The complaint came the same week. **That
   makes "which did you see?" the whole of step 1**, because the behaviour is known and confirmed
   and the want is about whether it is the behaviour we should have.

---

## Problem

The user pressed × and did not land where they were. The control's *route* is correct in every case
the navigator can answer, and the state on that route survives (correction 2), so the gap is in one
of two places and the entry never recorded which:

- **A cold load of `/series/<id>`** — a browser refresh, a typed or bookmarked URL, a native deep
  link. `routePathBelow` returns `null`, there is nothing to pop, and the control replaces to the
  Library. Truthful (the caption says "Back to library" and that is where it goes), and not where
  you were.
- **The Library's scroll position** on return from Detail — the one piece of that screen's state
  this app does not hold.

## Success criteria

1. **The symptom is named before anything is built.** This plan's first deliverable is knowing
   which of the two it is; a fix for the wrong one is worse than nothing, because it would tick a
   gate line against a complaint that is still live.
2. **The login gate and the privacy notice stay the only way in.** No destination this plan
   introduces reaches `(tabs)/discover` or `(tabs)/recommend` without passing `(tabs)/index`'s gate
   (correction 4). This is the criterion that can fail silently, so it gets a test rather than a
   look.
3. **`router.back()` stays the behaviour wherever there is a route underneath.** Nothing here
   replaces the working case with a remembered one; whatever is added touches only the `below ===
   null` branch.
4. **The caption and the action still cannot disagree.** `BackDestination` returns label, short
   label and action together for that reason (`backDestination.ts`'s type comment), and any new
   destination supplies all three or none.
5. **Gate line 4 is re-run on whichever origins the change touches**, and its six clauses are
   amended only if the destination they describe actually moves.
6. **No `useState` on any screen becomes a stored value.** Correction 2: nothing is lost today, so
   nothing needs persisting, and adding persistence to state that already survives is machinery
   that can only drift.

## Scope

**In:**
- `src/hooks/useBackDestination.ts` and `src/domain/backDestination.ts` — the `null` branch only.
- `__tests__/backDestination.test.ts` — whatever the change makes assertable, plus criterion 2's
  test.
- A probe, if step 2 needs one, removed in the step that lands the fix.

**Out, explicitly:**
- **The `LABELS` / `SHORT_LABELS` map.** Complete for every reachable origin (correction 1). It
  gains an entry only if a *new* screen starts pushing to Detail, and that is not this plan.
- **Removing the `?? 'Back'` fallback.** Unreachable is not the same as unnecessary: it is the
  guard that makes adding a screen safe, and its whole design rationale is "a vague-but-true name
  rather than a confident wrong one".
- **The three other `useBackDestination` callers' captions.** `series/preview`, `reconcile` and
  `onboarding/new-shows` all read "Back to library" or "Back to recommended" correctly today
  (correction 1), and the shared map is what keeps them honest. Nothing per-caller.
- **Persisting any Library state.** Correction 2 and criterion 6.
- **`src/domain/persistedQueries.ts`'s allowlist.** It holds `['library', userId]` and its `meta`
  row deliberately, and `CLAUDE.md` is explicit that what goes in it was the shape of plan 19 step
  3's whole decision. A remembered destination is not a query and does not go there.
- **Scroll restoration machinery**, unless step 2 measures the offset as actually lost *and* the
  user says that is the symptom. Even then it is likely its own plan: `initialScrollIndex` /
  `scrollToOffset` on a virtualised list whose row heights differ by register, against a list that
  may have changed length since.
- **Android's hardware back.** It already falls through to the navigator (`discover.tsx`'s
  `BackHandler` comment), and this plan does not touch what the navigator does.
- **Any new stored category of MAL-obtained data.** There is none here: a remembered tab is a fact
  about this device's own navigation, generated in this app, so guardrail #6 does not reach it and
  there is no compliance decision to take.

## Constraints

- **The sibling tabs have no gate** (correction 4). This is the constraint that decides what (a)
  can be built as.
- **`useBackDestination` has four callers**, so the `null` branch is shared by Detail, preview,
  reconcile and new-shows. A remembered destination applies to all four, and a cold load of
  `/reconcile` or `/onboarding/new-shows` is as reachable on web as a cold load of Detail.
- **`routePathBelow(root) === null` is the same fact as `router.canGoBack() === false`**, as the
  hook's own comment says, and one state read answers both. Anything added reads the same state
  rather than asking the router a second question.
- **`backDestination.ts` is a pure domain module on purpose** — it takes a loose structural slice
  of the navigation state rather than importing `NavigationState`, so the nesting descent is
  testable without mounting a navigator. A remembered destination must not drag a storage
  dependency into it; the hook is where I/O belongs, exactly as `deviceConsent.ts` sits outside
  `consentGate.ts`.
- **If something is remembered, `src/repositories/deviceConsent.ts` is the precedent to copy**:
  AsyncStorage, one namespaced key, deliberately **not per-user** (there may be no user), read
  through a TanStack query so every mounted reader sees a write, and **a throw read as absence**.
  Its header explains every one of those choices and the reasoning transfers whole.
- **On web, `router.back()` is browser history back**, so the forward/back buttons and the × are
  the same mechanism. A remembered destination does not change that, and must not try to.
- **Nothing in the app persists which tab you were on.** Verified: no `initialRouteName` in
  `app/(tabs)/_layout.tsx`'s screens beyond the file order, and the persisted query allowlist holds
  no navigation state. On web the URL is what carries the tab, which is why a refresh of
  `/series/<id>` has no tab to return to.

## Edge cases

- **A cold load with no session.** The control must not land the user anywhere the gate does not
  see (criterion 2). The Library route handles this correctly today precisely because it *is* the
  gate.
- **A cold load on a brand-new install**, with nothing remembered: the Library, as now.
- **A remembered destination that no longer exists** — a renamed route, a route behind a flag, a
  tab removed. Falls back to the Library, and the fallback is the common path rather than an error
  path.
- **A cold load of `/reconcile` with an empty queue**, or of `/onboarding/new-shows` with nothing
  new. Both already handle their own empty states; the exit control is the same one.
- **The Library's scroll offset after the list has changed length** — a show removed from Detail,
  or a Realtime invalidation from the monthly-sync cron, while Detail was open. Any scroll
  restoration has to survive this, which is half of why it is probably its own plan.
- **The wide-web register**, where the exit is `DetailHeroCard`'s text link rather than a corner ×,
  and where the Library draws a grid whose `numColumns` comes from a measured `gridWidth`. Same
  hook, same `null` branch; the grid measurement is `useState` and survives (correction 2).
- **Two devices.** Nothing here syncs: a remembered destination is per-device by design, like
  `deviceConsent.ts`'s record.

## Open questions

1. **Which did you see — the cold load, or the Library's scroll position?**
   *No recommendation: this is the one question in this file I cannot answer, and the two answers
   are different pieces of work with different costs.* The cold load is a destination problem and
   is constrained by correction 4; the scroll offset is a view-state problem and may not even be
   broken. **Three sub-answers are also useful:** "neither — the route itself was wrong" (then the
   probe in step 2 finds a navigation shape correction 1 says cannot exist, which would be the most
   valuable outcome in this file); "the caption said just *Back*" (same — correction 1 says that is
   unreachable); or "I do not remember" (then step 2 runs as written and the symptom is found
   rather than recalled).

2. **If it is the cold load: is it worth building at all, given the gate?**
   *Recommended: no — leave `router.replace('/')` as it is.* The honest case for leaving it: the
   caption already says "Back to library", the action already goes there, so the control is
   truthful and gate line 4 ticked it on exactly that behaviour. The honest case against: "truthful"
   is not "where you were", which is what the user asked for. **What it would cost, stated so the
   trade is visible:** the only gate-safe shape is to replace to `/` as now and have the *Library*
   hand off to the remembered tab **after** its gate clears — a second navigation, on a screen
   whose gate already has four branches and a spinner, firing on a cold start where the user is
   watching the app open. The shape that is one line (`router.replace(remembered)`) is the shape
   criterion 2 forbids.

3. **If it is the scroll position: measure first, or design first?**
   *Recommended: measure first, and the measurement is step 2.* It is the one claim in this file
   that is an expectation rather than a read fact (correction 2), and scroll restoration is
   expensive enough that building it against an offset that was never lost would be the worst
   outcome available.

4. **Does a remembered destination, if built, apply to all four callers or to Detail alone?**
   *Recommended: all four, because the `null` branch is shared and splitting it means a second
   source of truth for "where does a cold load go".* Worth asking because the complaint is about
   Detail, and three of the four callers are screens a user is unlikely to cold-load on purpose.

5. **Does anything in this plan touch gate line 4's wording?**
   *Recommended: only if the cold-tab clause's destination changes, and then only that clause.* Its
   other five clauses are about origins this plan does not touch (correction 1), and re-wording
   them would untick a line over a change that did not reach them.

6. **Is the probe in step 2 a code change, or a thing you do by hand?**
   *Recommended: by hand, with no code at all.* Every question it asks is answerable by pressing
   things and looking: set a filter, scroll, open a show, press ×. A `[plan29 probe]` log line
   would need a build, a Metro start and a removal commit, to learn something a person can see.
   Worth asking because plan 37's probe went the other way, and that was the right call there — it
   needed numbers off a real library, not a yes/no about a screen.

## Steps

**Step 1 — SIGNED OFF 2026-11-15.** All six answered or closed. **Question 1 resolved to the
scroll branch**, and getting there took one extra exchange worth recording:

- **Q1 — the scroll position, not the cold load.** The first answer given named the *landing* ("it
  went to the Library top"), which both branches produce, so the distinguishing fact was put
  separately: **how was the series page opened?** Answer: **tapped from a list.** So there *was* a
  route underneath, `router.back()` ran, the destination was right, and what was lost is the scroll
  offset. **The lesson for the next sign-off in this file's shape: a question whose two answers
  share a symptom has to be asked on the cause, not the symptom.** Criterion 1 is why it was worth
  a second question rather than a guess — "a fix for the wrong one is worse than nothing".
- **Q2 — leave the cold load as it is. DECIDED, not deferred.** A refresh or pasted URL still sends
  × to the Library captioned "Back to library"; gate line 4 ticked that behaviour and it is
  truthful. Recorded so a later round does not re-raise it.
- **Q3 — measure first, and the probe is narrowed to two parts** (below). Q1's answer retired the
  old parts 3 and 4 outright: the cold load is decided by q2 and the caption is q1's eliminated
  third option.
- **Q4 — moot.** It applies only to a remembered *destination*, which is the cold-load branch q2
  just closed. Taken by the session, not asked, since q1's answer settles it.
- **Q5 — no, nothing touches gate line 4's wording.** Scroll restoration moves no destination, so
  none of its six clauses describes anything that changed. Taken with the recommendation.
- **Q6 — by hand, no code.** Two minutes of pressing things against a build, a Metro start and a
  removal commit.

**Step 2 — the probe, by hand, no code.** Two things, down from four:

1. **Library state across the ×.** Set the status filter to something other than All, type
   something in the search box, and scroll a long way down. Tap a show, then press ×. **Report:
   filter still set? search text still there? list still scrolled where it was?** Correction 2
   predicts the first two are kept and only the scroll is in doubt — **if either of the first two is
   lost, that contradicts the code and is the most important thing this plan could find**, because
   it means the Library is unmounting and the scroll is a symptom rather than the cause.

   **The count lens was in this list and was cut 2026-11-15, while writing the check out in plain
   language.** The "Count" control renders only when `statusFilter === 'WATCHED_PARTIAL'`
   (`app/(tabs)/index.tsx`:590 wide, :770 phone), so asking for it forces the filter to one specific
   value and makes a two-step instruction conditional — for no extra information, since the question
   this part answers is "did the screen keep *anything*", which the filter and the search box settle
   between them. **A check the user cannot follow without a branch is a check that gets run wrong**,
   and `CHECKS.md` is the copy that is actually followed.
2. **Which register**, and this is now load-bearing rather than a footnote: **phone or browser, and
   if browser, roughly how wide** (above or below the 900px `WEB_WIDE_BREAKPOINT`). The two
   registers mount the Library differently, so the fix differs — and q1's answer means the probe no
   longer has a second origin to visit, which is what makes naming the register the step's other
   half rather than an aside.

**Check (the user's):** the two answers above. Nothing to pass or fail; the step delivers the cause,
which is what step 3 needs and what the entry never recorded.

**Step 2 — RUN 2026-11-15, and it returned the answer this plan was most afraid of.**

> **"the filter is no longer selected, its back to all, the search is empty and its back to the top
> of the library with no filters basically"**

**All three are lost. Correction 2 is overturned, and with it the premise the whole plan was built
on.** This file said the Library "stays mounted when a screen is pushed over it, so every `useState`
on it survives `router.back()`", citing `app/(tabs)/index.tsx:134-143`, which documents that claim
with a shipped bug as its evidence. The observation says otherwise. **Success criterion 1 is met —
the symptom is named before anything was built — and what it named is not the scroll offset.**

**Scroll restoration is now the wrong fix, and building it would have been the expensive mistake
this plan existed to avoid.** Restoring an offset onto a screen that has thrown away its filter and
its search box would put the user back at row 200 of a list that is no longer the list they were
looking at.

### Step 2a — the one observation that picks between the two causes. **Do this first; it is 30 seconds and there is no code in it.**

Two candidates remain, and **nothing in the source distinguishes them** — both produce exactly the
reported symptom, and both show the same caption, so neither reading nor looking at the screen can
tell them apart:

- **(a) The Library unmounts** when a screen is pushed over it, on this register. Then
  `router.back()` runs correctly and the state was gone before it was asked for.
  `app/(tabs)/_layout.tsx` and `app/_layout.tsx` set no `unmountOnBlur`, `freezeOnBlur` or
  `detachInactiveScreens`, so this would be framework default behaviour — and the native-stack's
  default differs between native and web, which is why the register matters and is still unreported.
- **(b) `router.back()` never runs.** `useBackDestination` calls `router.replace('/')` whenever
  `routePathBelow()` returns `null`, and **a replace remounts the Library by definition**, losing
  every `useState` on it. `routePathBelow` returns `null` when `root.index <= 0`
  (`src/domain/backDestination.ts`), so a root state that does not have the Library underneath — for
  whatever reason on this register — takes that branch silently.

**The caption cannot tell you which.** `backDestinationLabel(null)` returns `'Back to library'`, the
**same string** as `LABELS['(tabs)/index']`. So a user who came from the Library sees identical words
on both branches while the *action* differs — `replace` against `back`. That collision is not a
defect in itself (both wordings are true) but it is why this plan could not diagnose itself by
looking, and it is worth a comment wherever the fix lands.

**The discriminator, on web:** from Series Detail, press the **browser's own Back button** instead
of the ×. That is a pure history pop with none of this app's code in it.
- **State comes back** → the Library stays mounted, so the cause is **(b)**: the × is replacing when
  it should be popping. The fix is in `routePathBelow`/`useBackDestination`, and it is small.
- **State is lost either way** → the cause is **(a)**: the Library is being unmounted and the fix is
  about where that state lives, not about the ×.

**On native** the browser Back does not exist; the OS back gesture is the equivalent, and it routes
through the same navigator, so it is a weaker discriminator. **Report the register with the answer** —
it was asked for in step 2 and not given, and on this question it decides which default applies.

**Step 3 — the fix, once 2a says which.** Deliberately unspecified until then, because (a) and (b)
are different pieces of work in different files and only one of them is small. **What is no longer
in scope at all is scroll restoration**: it was the whole of this step an hour ago and it is now the
least of what is wrong. If (b) turns out to be the cause and the fix restores the filter and the
search, the scroll offset becomes a separate, much smaller want — and one worth re-asking about
rather than assuming, since a user who gets their filter back may not care where the list sat. **What is fixed regardless of the answer** is that this file replaces the
entry's three-way guess with two measured candidates and a named constraint, so step 3 is a day's
work rather than a week's.
**Check (the user's):** whatever step 3 turns out to be, written into the step and the commit when
it is, with the thing to press and what failure looks like — plus gate line 4's cold-tab clause
re-run if and only if its destination moved (question 5).
