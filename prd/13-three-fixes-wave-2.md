# PRD 13 — Three fixes from the correctness review's second wave

**Status:** **SIGNED OFF in full, 2026-10-25**, written the same day. **All three §6 questions
answered as recommended** — q1 **A** (the escape stamps the import complete and leaves), q2 **A**
(the failure appears inside the dialog), q3 **A** (a `marksArcs` boolean on `EntryPicker`).

**All three steps landed 2026-10-25** (`734ed3b`, `d574d91`, `ee1750a`): `tsc --noEmit` clean,
**732 tests** (714 + 18 new), `npx expo export --platform web` clean. **Nothing here is left to
build.** All three checks are outstanding and are the user's — see §8. **Nothing is pushed.**
Delete this file once those three clear.

Two things the writing of it got wrong, both corrected in place rather than quietly: **One Piece has
12 arcs, not 13** (step 2), and **the escape needs to catch its own write** (step 3, now §7 edge
case 8). Both were found by the work rather than by a reader, which is the argument for the two
conventions that found them — derive every figure on paper, and let the user run the check.

**Plan reference:** `build_plan.md` plan 29 (triaged 2026-10-25), findings 29a, 29b and 29c.

**That section says none of these needs a PRD**, and for 29a and 29c that is true — they are fixes
the size of plans 22 and 26. This file exists because **29b is not a fix, it is a decision**: the
plan's own triage says *"'go to my library anyway' and 're-import next launch' are different
promises"*, and that is a question about what the app owes a user whose import will never succeed,
not about which line to edit. Written for all three rather than for 29b alone so one sign-off
covers the wave and 29a/29c's shapes get pinned the same way.

**Written against the working tree**, as the review was — ~55 files of plans 22, 23 and 28 are
uncommitted, so `origin/master` does not contain `EntryRow.tsx` at all. Every line number below was
read in the tree on 2026-10-25, not taken from the review report.

---

## 1. Problem

Three independent defects, one theme in two of them: **a surface states a rule a second time, and
the second statement is the wrong one.**

### 1a. A failed Add in Discover says nothing at all

`app/(tabs)/discover.tsx:71-75`:

```ts
async function handleAdd(choice: AddChoice, watchedMalIds: number[], dropReason: DropReason | null) {
  if (!pendingAdd) return;
  await addDiscoveredSeries(pendingAdd, choice, watchedMalIds, dropReason);
  setPendingAdd(null);
}
```

No `try`/`catch`, and `Snackbar` does not appear in the file at all — the screen has no error
surface anywhere in it. `AddSeriesDialog` types `onConfirm` as returning `void` (`:64`) and calls it
unawaited at `:149` and `:263`, so a rejected write is an unhandled rejection: **the dialog stays
open, the show is not added, and nothing on screen changes.** The user taps Add again, which is the
only thing left to try.

**`app/series/preview.tsx:143-148` catches the same call** and renders `addError` (in a `Snackbar`
at `:217`/`:332` — that screen has no dialog to put it in). That is both the proof this is an
omission rather than a decision, and the shape of the fix:

```ts
} catch (e) {
  setAdding(false);
  setAddError(e instanceof Error ? e.message : 'Could not add this show. Please try again.');
}
```

(Note that even `preview.tsx` reads `e.message` directly, which `src/repositories/errorMessage.ts`
exists to stop — see §4.)

Not exotic to trigger: `add_series` raising anything but `23505`, an expired JWT, or a dropped
connection on a phone. A `23505` is the already-in-your-library case, which this path cannot
produce anyway — Discover filters tracked shows out of every section.

### 1b. One unsaveable show locks the account on the import screen, permanently

`app/onboarding/import.tsx:61-83`. `save` stamps `markInitialImportComplete()` **only** when
`failed === 0`, and `addImportedSeries` (`src/repositories/AnimeRepository.ts:466-477`) counts every
per-series error except `23505` as `failed`. So **one** series whose `add_series` fails
*repeatably* — a constraint the payload keeps violating, not a blip — leaves
`initial_import_completed_at` null for good. Then:

- `:122-136` renders the `SAVE_ERROR` branch with **one button, Retry**, on a route whose header is
  a plain title (`app/_layout.tsx`) with no back affordance into the app.
- `app/(tabs)/index.tsx:291` redirects any MAL-linked account with a null stamp **straight back
  here**: `if (!hasImported) return <Redirect href="/onboarding/import" />;`

There is no way to the Library, to Account, or out. The account is unusable, and a reinstall does
not help — the stamp is per-account in Postgres, which is the Phase 12 fix working as designed.

**The stamp-on-clean-save rule is deliberate and its reasoning is in the function header** ("so an
interrupted first run re-imports rather than stranding the user on a half-filled Library"). That
reasoning still holds. **What is missing is the escape, not the rule.**

And the recovery path the escape would hand off to **already exists and already fits**:
`ImportRepository.runAdditiveSync` — "Check for new shows", off the Library's ⋯ menu
(`app/(tabs)/index.tsx:343`) — reports "series with no overlap at all with the existing library",
and a series whose `add_series` failed is wholly absent, so it has no overlap and *will* be
reported. A user who leaves with 3 of 400 shows missing can fetch exactly those 3 from the Library.
That changes the honesty of an escape from "you lose them" to "they are one menu item away", and is
the single fact that makes §6 q1's recommendation defensible.

### 1c. "Mark all" is disabled on the one show it would actually help

`src/components/EntryPicker.tsx:62` counts outstanding rows through `isTickableInPicker`, which
excludes an **arc-tracked** entry (One Piece, `ONE_PIECE_MAL_ID = 21`), and `:75` disables the
button when that count is zero. One rule, two callers, and it is right for one and wrong for the
other:

| Caller | What its `onMarkAll` writes | Can it fill an arc set? |
|---|---|---|
| `AddSeriesDialog.tsx:192` | `setWatchedMalIds(new Set(entries.filter(isTickableInPicker)...))` — its own local set | **No.** No `series.id`, no arc write, nothing in the library yet |
| `DropSheet.tsx:97` → `app/series/[id].tsx:287` | `markAllEntriesWatched(series.id)` | **Yes.** `AnimeRepository.ts:262-273` fills `watched_arc_keys` through `fullyWatchedArcKeys` |

So dropping One Piece, whose only unresolved entry *is* its arc-tracked season, renders **"Mark
all" greyed out over a button that would have worked.**

Three things make the fix's shape clear rather than a judgement call:

- **The row exclusion is correct on both callers and must not change.** Verified, not assumed: the
  drop sheet's per-row tick goes `onToggle` → `DropSheet:93-96` → `[id].tsx:351` →
  `setEntryWatchState`, and `AnimeRepository.ts:170-183` writes `watch_state` **and nothing else**
  — no arc fill. A hand tick there genuinely would produce a `WATCHED` One Piece with 0 of 12 arcs
  checked. Only `markAllEntriesWatched` is arc-aware. **The asymmetry is real**: on the drop sheet
  the button reaches one row the rows themselves cannot, and the hand path for that row is the arc
  checkboxes on the screen underneath.
- **It is the mirror image of 26e** — there the count promised *more* than the button did (an
  enabled button that marked nothing and said so in a Snackbar); here it promises *less*.
- **The precedent is already written down.** `prd/12-one-entry-row.md` step 3 settled this exact
  asymmetry for `new-shows`, and `app/onboarding/new-shows.tsx:325` is the result: the surface
  computes its own count (`entriesToMarkWatched(series.entries).filter(isTickableOnAdd)`) because
  it is the one that knows it has no arc write. Its comment says so in as many words:
  *"`entriesToMarkWatched` stays arc-agnostic and the filter lives here, because the two callers
  genuinely differ."* The rule plan 23 step 3 wrote: **the narrowing belongs to the surface, not to
  the rule.**

Narrow by construction: MAL id 21 is the only arc-tracked id, and the row has to be the series'
last unresolved one.

---

## 2. Success criteria

1. An `add_series` failure in Discover's Add dialog puts a sentence **in front of the user**, in the
   app's own language (not PostgREST's), and does not lose the status and ticks they just chose.
2. No `SAVE_ERROR` state on `app/onboarding/import.tsx` has Retry as its only action.
3. On a series whose only unresolved entry is arc-tracked, the drop sheet's "Mark all" is
   **enabled**, and pressing it marks that entry with all 12 arcs filled.
4. On the Add dialog, the same series' "Mark all" stays **disabled** — unchanged, because that
   caller still cannot fill an arc set.
5. Each of the three is pinned by a test that fails if the surface restates the rule again.
6. `npx tsc --noEmit` clean, `npx jest` green, `npx expo export --platform web` clean.

---

## 3. Scope — in

- `app/(tabs)/discover.tsx` — catch, and an error surface.
- `app/onboarding/import.tsx` — a second action on `SAVE_ERROR`.
- `src/components/EntryPicker.tsx` + its two callers — where the outstanding count comes from.
- `src/domain/addChoice.ts` — if q3 lands on a named predicate rather than a flag.
- Three tests, in existing files where one fits.

## 4. Scope — explicitly out

- **Changing the stamp-on-clean-save rule.** §1b's escape is additive; `failed > 0` still means
  `SAVE_ERROR` and still means no stamp.
- **Retrying only the failed series.** `addImportedSeries` reports `{added, failed}` and not *which*
  failed, and re-sending all 400 is safe because the write is insert-only and a `23505` costs
  nothing. Narrowing it is a different piece of work, and "Check for new shows" already covers the
  user-visible need (§1b).
- **Fixing `preview.tsx`'s raw `e.message`.** It is the same `errorMessage.ts` omission one screen
  over and it is tempting while in here, but it is a third screen and a fourth check. Logged to
  "What is still owed" instead if it is not taken.
- **Awaiting `onConfirm` in `AddSeriesDialog` / giving it a busy state.** See §7 edge case 2 — the
  double-tap it would guard is already harmless, and typing it `Promise<void>` touches both call
  sites and `preview.tsx`'s contract. Out unless q2 lands on B.
- **Making an arc-tracked row tickable anywhere.** `prd/12` q2 settled that; §1c above re-verified
  why the exclusion is right on the row.
- Anything on the check gate. These land on gate lines 5 and 7, both unrun, so nothing already
  ticked is invalidated.

## 5. Constraints

- **`CLAUDE.md`: Edge Functions are not a home for domain logic.** All three fixes are client-side;
  nothing here touches `supabase/`. No migration, no deploy, no `--use-api`.
- **Every expected test figure derived on paper from the inputs** — never read off what the
  implementation returned.
- **Comment every non-trivial function** with what it does and why.
- **One rule, one expression.** 29c's whole lesson is that the second statement of a rule is where
  the drift lives, so the fix must not leave three surfaces each spelling out their own count.
- Nothing is pushed until the user confirms each step's check. The old blanket push permission was
  spent on the 2026-10-16 backlog — **ask**.

---

## 6. Open questions — **sign-off needed; q1 is the blocking one**

### q1 — What does the import screen's second action promise? *(blocks step 3 only)*

**A — "Go to my library" stamps the import complete and leaves. (Recommended.)**
A second, non-primary button on the `SAVE_ERROR` branch; Retry stays primary. Wording names the
cost and the remedy: *"N shows couldn't be saved. Go to my library — you can fetch them later with
Check for new shows."* Honest because §1b establishes `runAdditiveSync` really does report exactly
those shows. Cost: a user who taps it on a transient blip gets a Library missing a few shows and has
to use that menu item. Smallest change, and the only option with no new state anywhere.

**B — Leave without stamping.** Truer to the stamp's meaning (the import genuinely did not
complete), but `index.tsx:291` redirects straight back, so it needs a session-scoped "skip the gate
this launch" flag — new state in the one place a wrong answer re-traps the account. More machinery
for a worse promise: the user is back here on next launch.

**C — Bound the Retry, then offer A.** The escape appears only after the second failed attempt, so
the blip path never sees it. Strictly better than A on the blip case, strictly worse on
discoverability, and it is A plus a counter — takeable later without redoing A.

**D — Record which series failed and offer a targeted retry from the Library.** The complete
answer, and out of scope by §4: it needs `addImportedSeries` to report identities and somewhere to
persist them.

### q2 — Where does Discover's failure appear? *(blocks step 1)*

**A — Inside the dialog. (Recommended.)** `handleAdd` catches, keeps `pendingAdd` set so the dialog
stays open with the user's status and ticks intact, and `AddSeriesDialog` grows an `error?: string`
prop rendered above its actions. Retry is the Add button already on screen. It takes the *catching*
from the one surface that got that right (`preview.tsx`) without taking its widget: that screen
Snackbars because it has no dialog, and here a Paper `Snackbar` Portal stacked under a `Dialog`
Portal is exactly the kind of z-order that looks fine on a wide browser and sits behind the dialog
on a phone. Keeping the picker's ticks is the bigger half of the argument either way.

**B — Snackbar on Discover, dialog closes.** Matches `app/series/[id].tsx`'s `setMessage` habit and
needs no new prop, but throws away a 12-season picker's worth of ticks on a failure the user is
being invited to retry, and has the Portal-order risk above.

### q3 — How does `EntryPicker` learn which count applies? *(blocks step 2)*

**A — a `marksArcs?: boolean` prop, default `false`. (Recommended.)** The picker keeps owning the
count expression (one place, including the `!watchedMalIds.has(...)` half that 26e was about); the
flag selects between two named predicates in `src/domain/addChoice.ts`. `DropSheet` passes
`marksArcs` and says in a comment that `markAllEntriesWatched` fills the arc set. One new boolean,
one new predicate, no restated arithmetic.

**B — the caller passes `markAllOutstanding: number`.** Maximally explicit and exactly what
`new-shows` does — but `new-shows` has no choice, since it holds no `EntryPicker`. Here it would
push the `!watchedMalIds.has(...)` clause out to two callers that would each restate it, which is
the 26e drift reintroduced one level up. Rejected.

**C — the caller passes a predicate `canMarkAll?: (entry) => boolean`.** Equivalent to A with more
rope: a caller can pass something neither surface's write agrees with. A says the same thing in a
word the type system can check.

---

## 7. Edge cases the implementation must not lose

1. **A failed Add must not leave the dialog in a half-state.** On q2 A, `pendingAdd` stays set
   *and* the error clears on the next attempt — a stale sentence over a succeeding retry is its own
   bug.
2. **Double-tapping Add.** Unguarded today and left that way (§4): `addDiscoveredSeries` →
   `add_series` with `unique(user_id, root_mal_id)`, so the second insert raises `23505` and, after
   step 1, surfaces as an error on a show that *is* in the library. Acceptable because the
   first tap closes the dialog on success. **If the check shows otherwise, q2 B's busy state comes
   back into scope.**
3. **An empty MAL list still stamps.** `import.tsx:99-101` depends on it (`failed === 0` over zero
   series). Step 3 must not disturb that path.
4. **`FETCH_ERROR` is not `SAVE_ERROR`.** Only the save branch strands the user; a fetch failure
   has nothing saved to leave with and keeps Retry alone.
5. **The drop sheet's arc row stays non-tickable** after step 2. The count changes; the row does
   not. A test that only counted rows would miss this, which is why the check is a press.
6. **`markAllEntriesWatched` returning 0** must still read as "nothing left to mark" — plan 26b
   made 0 also mean "the server found none of the rows", and the Snackbar wording covers both.
7. **A series with an arc entry *and* unresolved seasons** is enabled today and must stay enabled —
   step 2 can only ever turn a disabled button on, never the reverse.
8. **The escape's own write can fail.** *Added during step 3, not foreseen here.*
   `markInitialImportComplete` is a network write, so on the failure most likely to have produced
   the save error — no connection — an escape that did not catch would do nothing and say nothing.
   That is 29a one screen over, in the fix for 29b. It reports through `userFacingMessage` and
   leaves the user on the branch to try again.

---

## 8. Implementation plan

Three independent steps. 1 and 2 are small and touch nothing in common; 3 is the one q1 gates.

### Step 1 — Discover's failed Add says what happened *(q2)* · **done 2026-10-25, check outstanding**

Landed as specified. `tsc --noEmit` clean, **717 tests** (714 + 3 new), `npx expo export --platform
web` clean. The scan was proved red against the committed pre-fix `discover.tsx` before being
accepted — two offenders, "not inside a try" and "no catch after it" — rather than written against
the fixed file and assumed to be load-bearing. One thing the test is *not*: a brace walk. See its
own comment for why, and for the `state.message` read it deliberately leaves alone.


- `handleAdd` wraps the call in `try`/`catch` and routes the error through
  `userFacingMessage(e, 'Could not add this show. Please try again.')` — not `e.message`, so
  "new row violates row-level security policy" never reaches a user.
- On q2 A: keep `pendingAdd`, add `error?: string` to `AddSeriesDialog`, render it above
  `Dialog.Actions`, and clear it when a retry starts.
- **Test** — `__tests__/errorMessage.test.ts`, which already reads source files: every screen that
  calls `addDiscoveredSeries` (`discover.tsx`, `preview.tsx`) does so inside a `try`, and
  `discover.tsx` routes the caught value through `userFacingMessage`. Pinned over the call sites
  rather than rendered, for the reason `entryRowShape.test.ts` states: "this screen reports its
  failures" is a property of the file, not of one render.
- **Check (user, browser or phone):** open Discover, pick an untracked show, and make the write
  fail — go offline (DevTools → Network → Offline, or airplane mode) and press **Add**. Expect a
  readable sentence on screen within a second or two, the dialog still open with your status and
  ticks as you left them, and — back online — the same **Add** press succeeding.
  **Failure looks like:** nothing happens at all (today's behaviour); or a sentence containing
  "JWT", "row-level security", "PGRST" or "Failed to fetch"; or the dialog closing and losing the
  picker.

### Step 2 — The outstanding count comes from the surface that knows *(q3)* · **done 2026-10-25, check outstanding**

Landed as specified, as `isMarkableWithArcWrite` + a `marksArcs` flag. `tsc --noEmit` clean,
**725 tests** (717 + 8 new), `npx expo export --platform web` clean. Both source-scan assertions
were proved red against the committed pre-fix `EntryPicker.tsx`/`DropSheet.tsx` first.

**One figure in this file was wrong and is corrected above: One Piece has 12 arcs, not 13.** It was
read off a `grep -c "key:"` over `src/domain/arcs.ts`, which counts the `Arc` type's own
declaration as a thirteenth. Caught by the test failing, which is the convention working — the
figure was asserted before the implementation was consulted. The test now names all twelve rather
than carrying the number alone.


- Add the arc-aware predicate beside `isTickableInPicker` in `src/domain/addChoice.ts`, commented
  with *why* two exist: one caller's "Mark all" fills `watched_arc_keys` and the other has no row
  to fill.
- `EntryPicker` takes `marksArcs?: boolean` (default `false`) and picks the predicate with it.
  Replace the `:56-61` comment — it currently asserts "Mark all can reach neither an arc-tracked
  entry nor one already marked won't watch", which after this step is true of one caller only.
- `DropSheet` passes it. `AddSeriesDialog` does not, and its `:181-192` comment gains the sentence
  saying why it is the surface that opts out.
- **Test** — `__tests__/markAllWatched.test.ts`'s second describe block. Fixture: One Piece,
  **2 entries** — a `WATCHED` movie and the `UNWATCHED` arc-tracked season (malId 21). Figures
  derived from that list, not from a run: the Add dialog's count is **0** (the arc entry is excluded,
  the movie is already ticked), the drop sheet's is **1** (the arc entry alone), and
  `entriesToMarkWatched` returns **1** either way because it is arc-agnostic and always was. A
  third case — the same series with an extra `UNWATCHED` season — is **1 and 2**, which is edge
  case 7: the Add dialog's button was already enabled and stays so.
- **Check (user, phone or browser, signed in):** on a library containing One Piece, mark every
  entry of it watched or skipped **except** its one arc-tracked season, then open Series Detail →
  **Dropped**. Expect **"Mark all" enabled**; press it, expect the Snackbar to say 1 entry marked,
  and expect the arc checkboxes on the screen underneath to come back **all 12 ticked** — not a
  watched season over an empty arc list. Then, in Discover, open the Add dialog for an untracked One
  Piece: its "Mark all" must still be **greyed out** on the same series shape.
  **Failure looks like:** the drop sheet's button still greyed (the fix did not land); or "Marked 1
  entry" with the arc boxes still empty (the arc fill is not happening and §1c's premise is wrong,
  which stops this step rather than being worked around); or the Add dialog's button now enabled
  (the narrowing leaked to the wrong caller).

### Step 3 — The escape from the import screen *(q1)* · **done 2026-10-25, check outstanding**

Landed as specified, as a `mode="text"` **"Go to my library anyway"** beside the unchanged primary
Retry. `tsc --noEmit` clean, **732 tests** (725 + 7 new), `npx expo export --platform web` clean.
Four of the five escape assertions were proved red against the committed pre-fix screen first.

**One thing this PRD did not ask for and the implementation needed: the escape catches its own
failure.** `markInitialImportComplete` is itself a network write, so on the failure most likely to
have caused the save error — no connection — an uncaught escape would do nothing and say nothing,
which is 29a's defect rebuilt one screen over. That is now in §7 as edge case 8, and the check below
gained a clause for it.

Shape below assumes **q1 A**; B/C/D change it.

- `save`'s `SAVE_ERROR` branch gains a second action, Retry still primary, that calls
  `markInitialImportComplete()` and `router.replace('/')`.
- Wording names the remedy: it must mention **Check for new shows**, or the promise §1b rests on is
  one the user cannot find.
- `save`'s header comment gains the paragraph on why the rule is kept and the escape added.
- **Test** — a new `__tests__/importEscape.test.ts`, source-read like `entryRowShape.test.ts`:
  `app/onboarding/import.tsx`'s `SAVE_ERROR` branch renders **more than one** `Button`, and
  `markInitialImportComplete` is reachable from somewhere other than the `failed === 0` path. The
  rule itself stays pinned: `failed > 0` still sets `SAVE_ERROR` and still does not stamp on its
  own. A render test would need the whole MAL import mocked to reach this branch, which is why the
  pin is on the source — stated here so the next reader does not take it for laziness.
- **Check (user, phone or browser):** the honest reproduction is a failing `add_series`, which this
  machine cannot provoke against the live project. So check it the way the trap is reached: on an
  account whose import has **not** run, go offline mid-save (DevTools → Offline while the progress
  bar is up, or airplane mode). Expect the error branch with **two** actions. Press the second:
  expect to land on the Library and **stay there** — reload the page and you must still be on the
  Library, not back on the import screen. While still offline the escape should **say it could not
  reach the server** rather than doing nothing (edge case 8); come back online and press it again.
  **Failure looks like:** one button (not landed); or landing on the Library and being redirected
  back to import on reload (the stamp did not commit, which is q1 B's problem arriving in q1 A's
  clothes); or the escape doing nothing at all while offline; or the primary action having moved
  off Retry.

**Terminal, after all three:** `npx tsc --noEmit`, `npx jest`, `npx expo export --platform web`.

---

## 9. What this costs if it is wrong

- **Step 1** is additive. The worst case is an error sentence shown where the add actually
  succeeded, which the check would catch.
- **Step 2** can only turn a disabled button on. Its real risk is §1c's premise — if
  `markAllEntriesWatched` does *not* fill arcs the way `AnimeRepository.ts:262-273` reads, the fix
  enables a button that writes a lie. That is why the check inspects the 12 arc boxes and not the
  Snackbar.
- **Step 3 is the one with a cost.** Under q1 A a user can leave with an incomplete library and a
  stamp saying otherwise. The whole defence is that "Check for new shows" reports exactly the
  missing shows (§1b), so if *that* is wrong, the escape strands a user differently rather than less
  — which is the reason it is q1 and not an implementation detail.

## 10. Delete this file when

All three steps have landed **and** their three checks have been run by the user. Plan 29's section
in `build_plan.md` is then compressed to one line with its date, and anything left unfinished — the
`preview.tsx` `e.message` cleanup, q1 C's counter — moves to "What is still owed".
