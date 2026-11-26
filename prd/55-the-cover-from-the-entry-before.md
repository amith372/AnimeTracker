# prd/55 — The cover from the entry before

Round thirty-seven, 2026-11-22. Written together with `prd/54` (**deleted 2026-11-26** — it
resolves with `git show bd24110:prd/54-the-twins-that-carry-no-label.md`, its final revision) in one sitting, at the user's
instruction ("do the 2 prds that are left"), the way round thirty-one wrote plans 61 and 62 — so no
candidates were put up for a choice and none was brought in.

**Inherited entry, as round thirty-six left it:** "`EntryImageDialog` can draw the previous entry's
cover for one paint. A *different* mechanism from plan 67's and deliberately out of its scope.
`:30-44`'s effect sets `loading` **after** the render in which `entry` changed, so on that first
paint `loading` is still `false` from the last completed load and `imageUrl` is still the previous
entry's — and `:71` draws it at 200×280. One frame, state-update ordering rather than view recycling,
one file. Small; recorded so the reading is not paid for twice."

**The entry is right about the mechanism and understates the defect twice.** The stale paint carries
the previous entry's **summary paragraph** as well as its cover — and the *same* ordering produces a
different wrong first paint on the very first open of the dialog after mount, where the app states
"No summary available for this one" about a show whose summary it has not asked for yet. One fix
covers both, and the shape of that fix is what this PRD is for.

---

## What was verified in the sitting, and what it changed

### 1. The mechanism is exactly as the entry describes it

`src/components/EntryImageDialog.tsx`:24-26 holds three pieces of state — `imageUrl`, `synopsis`,
`loading` — and `:29-45` is a `useEffect` on `[entry]`. `useEffect` runs after commit, so in the
render where `entry` becomes a new non-null value all three still hold the previous load's values,
while `:58` already draws `entry.title` from the new props. The effect then sets `loading` true and
clears the other two, and the spinner appears on the *second* paint.

### 2. The synopsis is stale too, and that is the worse half

`:74-80` renders the summary whenever `!loading`. So the first paint of entry B shows:

- **B's title** (`:58`, straight from props),
- **A's cover art** (`:71`, `CoverImage url={imageUrl}` at 200×280),
- **A's summary paragraph** (`:78`).

The entry named only the cover. A paragraph of the wrong prose under the right title is a more
convincing wrong answer than a wrong image, because nothing about it looks like a loading artefact —
it looks like the app's answer to the question the user just asked.

### 3. The exact sequence, including why nothing is cleared on dismiss

`:30` is `if (!entry) return;` — so when the dialog closes and `entry` goes `null`, **the effect
returns before clearing anything**. The state keeps A's values for as long as the component stays
mounted. The full sequence is:

1. Open A. Effect loads. State holds A's cover and summary, `loading` false.
2. Dismiss. `entry` → `null`, dialog hides, effect returns early, **state untouched**.
3. Open B. Render paints B's title over A's cover and A's summary.
4. Effect runs, sets `loading`, clears both. Spinner.
5. Load completes. B's content.

### 4. One instance stays mounted per screen, which is what makes staleness possible at all

`EntryImageDialog` is written at four call sites — `app/series/[id].tsx`:576 and :721,
`app/series/preview.tsx`:209 and :316 — but the pairs are the two layout registers and are mutually
exclusive: `[id].tsx` has `if (isWideWeb) { return (...) }` at `:437` and the phone `return (` at
`:586`. So exactly **one** instance is mounted per screen, it is always rendered (visibility is
`visible={entry !== null}`, not a mount), and its state therefore survives every open and close.
Checked rather than assumed, because the whole defect depends on it.

### 5. The same ordering produces a second wrong first paint, on the first open after mount

With `imageUrl` at its initial `null` and `loading` at its initial `false`, the first open of the
dialog in a freshly mounted screen paints `CoverImage url={null}` **and** `:78`'s fallback sentence,
"No summary available for this one." — the app's wording for "MAL genuinely has no synopsis for this
season" (`:76-77`'s comment) — about an entry it has not fetched yet. For one paint the app states a
fact it does not have.

**This is not in the inherited entry, and it is the finding that makes the fix shape matter.** Any
fix that only reorders "clear before paint" fixes finding 2; only a fix that makes "this data belongs
to that entry" representable fixes finding 5 as well. See q1.

### 6. `getEntryPreview` cannot reject, so there is no permanent spinner here — and the reason that matters is a separate defect

`src/repositories/EntryImageRepository.ts`:21-31 wraps the whole body in `try`/`catch` and returns
`{ imageUrl: null, synopsis: null }` on failure. So the bare `.then()` at `:35` with no `.catch` is
safe, exactly as round thirty-six's sweep recorded, and `loading` can never stick true. **Recorded so
nobody re-raises it.**

But the consequence is that **a failed fetch is indistinguishable from "MAL has no summary"**: both
render an empty cover box and "No summary available for this one." A 401, a timeout, a dead MAL link
and a genuine absence all produce the same confident sentence. That is a different defect in a
different file, it is the same family as plan 64's ("the sweep that cannot say it failed"), and it is
**out of scope** — recorded as round thirty-eight's candidate in `build_plan.md`.

### 7. The `[entry]` dependency does not re-fire on a library refetch — checked so no option is designed around a fear

`entry` is held in screen state (`[id].tsx`:99 `imagePopupEntry`, `preview.tsx`:60) and set once, on
tap. A Realtime invalidation or a poll rebuilds `series.entries` with fresh object identities, but
nothing re-sets that state, so the captured object's identity is stable and the effect does not
re-run while the dialog is open. Plan 65 made this exact class of thing worth checking; it is clear
here.

### 8. How visible it is, stated honestly, because it decides what the check can be

Paper's `Dialog` animates in on `visible`, so the stale paint is composited while the dialog is still
transitioning, and the effect's second render lands roughly a frame later. By eye this is at best a
flicker, and on a fast machine with a warm `api_cache` row the whole spinner phase may be
imperceptible. Two consequences:

- **Re-opening the *same* entry shows the stale content, which is the correct content** — so the
  defect is invisible in the single most common interaction.
- **The check cannot be "look at it".** Verification has to be a test over the decision, plus an
  optional deliberate slow-down for anyone who wants to see it. See q4 and the Steps.

### 9. No test in this repo imports a component, so the verification route is a pure function

`__tests__/` imports `@/domain` 90 times, `@/repositories` 10, `@/theme` 8, and `@/components` zero —
the single apparent hit (`touchTargets.test.ts`:286) is a string inside a source-text assertion, not
an import. There is no `@testing-library/react-native` and no test calls `render(`. So a real
assertion about this component's behaviour requires the decision to live somewhere a test can import,
which is q4.

---

## Problem

`EntryImageDialog` holds three pieces of state that belong to one entry, and nothing in the component
records **which** entry they belong to. The component therefore has a representable state that is
always wrong — A's cover and A's summary under B's title — and it paints it, once, on every open after
the first. The same gap paints a second wrong answer on the first open after mount, where "No summary
available for this one" is printed about an entry whose summary has not been requested.

Neither is a crash, neither loses data, and both last about a frame. The reason it is worth fixing is
that the wrong state is *unnecessary*: the data the component holds either belongs to the entry it is
drawing or it does not, and the component has the `malId` to tell. Today that question cannot be
asked, which is why the answer is wrong one paint at a time.

## Success criteria

1. On opening the dialog for entry B after entry A, no paint ever shows A's cover art or A's summary.
2. On the first open after mount, no paint shows the "No summary available for this one" fallback
   before a fetch has resolved.
3. The loading indicator is shown whenever the held data does not belong to the entry being drawn —
   not merely while a fetch is in flight.
4. The fallback sentence at `:78` is reached **only** when a resolved fetch for *that* entry returned
   no synopsis. (It stays reachable; finding 6's defect is out of scope and must not be papered over
   by this plan.)
5. Re-opening the same entry still shows its content without a visible reload, if that is what q2
   decides; whichever way q2 goes, the behaviour is deliberate rather than incidental.
6. `npx tsc --noEmit` clean, `npx jest` green, with a test that fails if the entry-identity check is
   removed — and one assertion that the component actually calls it (finding 9's trap: a tested
   function nobody calls proves nothing).
7. `src/repositories/EntryImageRepository.ts` is unchanged.

## Scope

**In:**

- `src/components/EntryImageDialog.tsx` — its state shape, its effect and its two render branches.
- Whatever small, importable home q4 picks for the identity decision.
- One new test under `__tests__/`.

**Out, explicitly:**

- **The indistinguishable-failure defect** (finding 6) — a failed fetch reading as "no summary". Same
  file's repository, different question, round thirty-eight's candidate. This plan must not make it
  *worse* and must not silently fix it either, because "the fetch failed" needs wording the user signs
  off on.
- **`src/repositories/EntryImageRepository.ts`** and `apiCache.ts` in any form. No new cache key, no
  `fields` change, so no cache version bump (`CLAUDE.md`'s Conventions).
- **The four call sites.** Nothing about how the dialog is mounted or keyed changes unless q1 comes
  back as the remount option, which is not the recommendation.
- **Any visible redesign** of the dialog: no new wording a user reads, no layout change, no skeleton
  treatment, no transition work.
- **`CoverImage`**, including its `cachePolicy` (declined 2026-11-10, and in "What is still owed").
- **A general audit of effect-ordering elsewhere in the app.** One component.

## Constraints

- **No RTL, no component rendering in tests** (finding 9) — so the design has to put the decision
  where a test can reach it, or accept a source-text assertion as the whole of its proof.
- **The dialog must keep mounting once per screen and staying mounted.** Finding 4's structure is also
  what gives Paper's `Dialog` its exit animation; a fix that unmounts on dismiss changes behaviour
  beyond this PRD's scope.
- **`:49-54`'s Fragment constraint is load-bearing** — Paper clones children to inject a style, so the
  two `entry ? (...) : null` branches must stay separately guarded and must not be wrapped together.
  A refactor that tidies them re-introduces a console error that was already paid for once.
- **No new render pass in the common path.** The fix should remove a render, not add one.
- **The fallback sentence must survive** (criterion 4). It is the right answer to a real case and its
  comment at `:76-77` says why.

## Edge cases

- **Opening the same entry twice in a row.** The held data belongs to that entry, so by q2's
  recommended answer no spinner shows and no fetch is re-issued. This is the case where today's code
  is accidentally right; the fix should make it deliberately right.
- **Dismissing mid-flight, then opening a different entry.** `cancelled` at `:31`/`:43` already stops
  the first load from writing; the second load must still be the one that lands. The identity check
  makes this safe by construction rather than by the flag — but the flag stays, because it also stops
  a write into an unmounted tree.
- **Dismissing mid-flight, then re-opening the *same* entry.** The first load was cancelled, so no
  data was ever stored; the identity check must read this as "not mine" and show the spinner, not as
  "mine, and empty".
- **An entry whose fetch legitimately returns `{ null, null }`.** Must still reach the fallback
  sentence and an empty cover box (criterion 4) — the identity check has to distinguish "resolved for
  this entry, both fields empty" from "nothing held for this entry", which a nullable data object
  keyed by `malId` does and a pair of nullable fields does not.
- **Two different entries sharing a `malId`.** Not possible within a series — `seriesGrouping` keys
  entries by MAL id — but worth stating, since the whole fix rests on that id being the identity.
- **The wide and phone registers both rendering the dialog.** They do not render simultaneously
  (finding 4); if that ever changes, two instances each hold their own state and nothing here breaks.

## Open questions

### Asked alone — it decides the shape of everything else

**q1. Which fix?** All four remove finding 2; only the first removes finding 5 as well.

- **(a) Make the held data carry its own `malId`, and derive "loading" — RECOMMENDED.** Replace the
  three state variables with one nullable object `{ malId, imageUrl, synopsis }`, and compute `ready =
  held !== null && entry !== null && held.malId === entry.malId`. The wrong state stops being
  representable: data from A cannot be drawn for B because it is not *for* B. Finding 5 goes with it
  (nothing held → not ready → spinner), the common path loses a render rather than gaining one, and
  the decision is one expression a test can own (q4).
- (b) `useLayoutEffect` instead of `useEffect`. One word, clears before paint, fixes finding 2 — and
  **leaves finding 5 exactly as it is**, since on a first open there is nothing to clear and `loading`
  is already false. Rejected for that reason, not for cost.
- (c) Clear the state on dismiss (drop the `:30` early return, or clear in `onDismiss`). Same
  limitation as (b) on finding 5, and it makes re-opening the same entry always re-fetch.
- (d) Remount with `key={entry?.malId}` at the call sites. Rejected: four call sites for a one-file
  defect, it resets state to exactly the values finding 5 is about, and it interferes with the
  Dialog's mount-based exit animation (Constraints).

### Asked after q1

**q2. Should re-opening the same entry re-fetch, or paint the held data immediately?**

- **(a) Paint it immediately, no spinner, no fetch — RECOMMENDED.** It is the same entry and
  `getEntryPreview` is already cache-backed at a 30-day TTL, so a re-fetch buys nothing and costs a
  spinner flash. Falls out of (a) above for free.
- (b) Always re-fetch on open. Rejected: it spends a round trip to re-answer a question whose answer
  cannot have changed within a session, and it makes the dialog slower in its most common use.

**q3. Does the cover box keep its spinner, or does it get the dialog's whole area?** Today `:68-72`
puts `ActivityIndicator` inside `imageBox` (`minHeight: 220`) and `:74` hides the synopsis entirely
while loading. **RECOMMENDED: unchanged.** The layout is already stable at 220px while loading and the
summary's absence is the honest state. Named only so the step does not drift into a visual change
that Scope forbids.

**q4. Where does the identity decision live, so that a test can assert it?** (finding 9)

- **(a) A tiny exported pure function in `src/domain/`, unit-tested, plus one source-text assertion
  that the component calls it — RECOMMENDED.** It is the only route to a real assertion in this repo,
  it matches `CLAUDE.md`'s preference for small testable pure functions, and the paired source-text
  line is what stops the test from proving a function nobody calls. The cost is one thin module, which
  is the honest objection to it.
- (b) Inline in the component, with a source-text assertion only. Cheaper and adds nothing to
  `src/domain/`, but the test then pins the *text* of the fix rather than its behaviour, and would
  pass against a subtly wrong comparison.
- (c) Install `@testing-library/react-native` and test the component. Out of scope, and a dependency
  this repo has deliberately never taken.

**q5. Does the fallback sentence's wording change?** **RECOMMENDED no**, and criterion 4 says why: it
stays reachable and stays as written. Finding 6's "a failure looks like an absence" problem is the
candidate, and wording it is that plan's job, not this one's.

**q6. What is the user's check, given finding 8 says the defect is near-invisible?**

- **(a) A two-part check — RECOMMENDED.** First the behaviour: open one season's popup, close it, open
  a *different* season's, and watch that no cover or text from the first appears. Then the first-open
  case: cold-reload the screen and open any season's popup, watching that a spinner appears rather
  than the words "No summary available for this one". Failure is seeing either carry-over or that
  sentence before the cover arrives.
- (b) A test alone, with no user check. Rejected on `CLAUDE.md`'s standing rule — every step ends with
  a check the user runs — even though this is one of the cases where the test is the stronger evidence.

---

## Steps (provisional until sign-off)

1. **The identity decision** in whatever home q4 picks, with its unit test — expected values derived
   from the four cases named in Edge cases (nothing held; held for this entry; held for another entry;
   held for this entry but both fields empty), not from what the implementation returns.
2. **`EntryImageDialog.tsx`** — one state object replacing three, the effect storing `{ malId,
   imageUrl, synopsis }` together, and the two render branches reading `ready`. The `cancelled` flag
   stays (Edge cases), `:49-54`'s separate guards stay (Constraints), and the comment says which of
   the two wrong paints each half of the change removes.
3. **The source-text assertion** that the component calls the function from step 1 (q4's trap), added
   to step 1's test file rather than a second one.
4. **The user's check** (q6), written into the message and the commit.

---

## SIGNED OFF 2026-11-23 — **two of the six went to the user, both as recommended; four settled by verification. Reading the two answers together SETTLED q2 outright (it is no longer a decision) and changed what step 1's function returns — a boolean would not have earned a module, and the preview itself is the whole of what the component needs. Four steps, unchanged in count**

**Asked:** q1 (which fix) and q4 (where the identity decision lives). **Settled by verification before
asking:** q2, q3, q5, q6.

### 1. q1 came back (a) — the held data carries its own `malId`, and "loading" is derived

So the three state variables become one nullable object, and the component asks "is what I hold *for*
the entry I am drawing?" rather than "am I mid-fetch?". This is the only one of the four options that
covers finding 5 (the "No summary available for this one." paint on the first open after mount) as
well as finding 2, which is why the PRD recommended it and why the other three were not close.

### 2. q1's answer settles q2, which stops being a question at all

q2 asked whether re-opening the same entry should re-fetch or paint the held data immediately. With
data keyed by `malId`, re-opening entry A finds `held.malId === entry.malId` and is **ready by
construction** — there is no state in which the component could decide to re-fetch without being
given a second mechanism to do it. So q2's recommended answer (paint immediately, no spinner, no round
trip) falls out of q1 for free and is **not a decision this plan makes**. Recorded so nobody designs a
re-fetch path to satisfy a question that no longer exists.

### 3. q4 came back (a), and reading it with q1 changed what the function returns

q4 chose a small pure function in `src/domain/`. The PRD's own honest objection was that the function
would be thin — and it would have been, had it returned a boolean. **Read together with q1(a) it
should return the preview:**

```
previewFor(held: HeldPreview | null, entry: EntryImageTarget | null): EntryPreview | null
```

`null` means "nothing to draw for this entry" — which covers all three of nothing held, held for
another entry, and held for this entry but cancelled before it stored — and a non-null result is
exactly what both render branches need. The component becomes `const preview = previewFor(held,
entry)` with `preview === null` driving the spinner, and there is no second `ready` boolean beside it.
A function returning the thing the caller wants is a deeper seam than one returning a fact about it.

### 4. The "too thin for a module" objection is answered by the repo's own granularity

`src/domain/` holds 33 single-purpose modules and the smallest are `title.ts` at **21 lines** and
`seriesShape.ts` at **31**. A ~30-line `src/domain/entryPreview.ts` is squarely within the established
grain, so q4(a) costs nothing the repo has not already decided it is happy to pay. Recorded because the
objection was raised in the PRD and should not be re-raised in review.

### 5. The stored `malId` must be the **requested** one, captured in the closure

The effect must store `{ malId: entry.malId, ...preview }` where `entry` is the value the closure
captured when the fetch was issued — never a value read at resolve time from current props or from a
ref. Read the other way round, the identity check would validate A's data against B's id and approve
it, which is the original defect with extra steps. One line, and it is the line the whole fix rests
on, so it gets a comment.

### 6. `cancelled` changes meaning, keeps its flag, and needs its comment rewritten

With identity-keyed data a late write is already harmless: a write for a different entry fails the
check and a write for the same entry is the right data. So `cancelled` no longer prevents a wrong
*paint* — it prevents a `setState` on an unmounted tree, and that is all. It **stays** for that reason,
and its comment must say the new reason, or the next reader correctly observes it is redundant for
correctness and deletes it.

### 7. The fallback sentence becomes structurally honest — and this plan still does not fix the defect next door

With q1(a), `:78`'s "No summary available for this one." is reachable only when `previewFor` returned
a non-null preview whose `synopsis` is `null` — i.e. a resolved fetch for *this* entry that carried no
summary. Criterion 4 is then satisfied by construction rather than by care.

**It is still the wrong sentence after a failed fetch**, because `getEntryPreview` catches and returns
`{ null, null }`, which is indistinguishable from a resolved-and-empty preview. That is finding 6's
defect, it is round thirty-eight's candidate, and **this plan must not be read as having absorbed
it** — the identity fix makes the sentence true about *whose* data it is, not about whether the data
arrived.

### 8. The four settled by verification, so none is re-opened

- **q2** — settled by q1, per finding 2 above.
- **q3 (spinner placement) — unchanged.** `imageBox`'s `minHeight: 220` already keeps the layout
  stable while loading and the summary's absence during load is the honest state.
- **q5 (the fallback's wording) — unchanged**, per finding 7: wording a failure is the other plan's
  job.
- **q6 (the check) — the two-part one**, as recommended. The behaviour half (a second season's popup
  after a first) and the first-open half (cold reload, one popup, watch for the sentence before the
  cover). Finding 8 of the PRD stands: this is one of the cases where the test is the stronger
  evidence, and the check is run anyway because every step ends with one.

### The steps as signed off — **four, unchanged in count, with step 1's signature fixed**

1. `src/domain/entryPreview.ts` — `previewFor` per finding 3, plus
   `__tests__/entryPreview.test.ts` over the four cases named in Edge cases, every expected value
   derived from those cases rather than from what the implementation returns.
2. `src/components/EntryImageDialog.tsx` — one state object replacing three, the effect storing the
   **requested** `malId` with the preview (finding 5), both render branches reading `previewFor`'s
   result, `cancelled` kept with its comment rewritten (finding 6), and `:49-54`'s separately guarded
   children untouched.
3. The source-text assertion that the component calls `previewFor`, in step 1's test file.
4. The user's two-part check (q6).
