# PRD 12 — One entry row for the five surfaces that draw it

**Status:** **SIGNED OFF in full, 2026-10-25**, written the same day. **All three §7 questions
answered as recommended** — q1 **A** (share the row), q2 **A** (make `new-shows` consistent, which
reverses 22d's deferral with the user's say-so), q3 **A** (`src/components/EntryRow.tsx`). So all
four steps in §9 are buildable, in order.

**All four steps landed 2026-10-25** — steps 1-3 first (`tsc --noEmit` clean, 709 tests,
`npx expo export --platform web` clean), then step 4. **Nothing here is left to build.** All four
checks are outstanding and are the user's: see §9. Delete this file once they clear.

**Plan reference:** `build_plan.md` plan 23, which calls this "One `EntryList` for the four screens
that draw it". **Two things in that name are now wrong**, and both are findings of this PRD rather
than quibbles — see §2. It is five surfaces, not four, and what is duplicated is the **row**, not
the list. The plan section is corrected when this is signed off.

**Written against the post-plan-22 tree** (all seven items built 2026-10-23), not against the
2026-10-20 triage that proposed it. That matters more than usual here: 22c and 22d already
extracted the two *rules* this plan was going to extract, which is most of what it was for. What
is left is a narrower and more honest question.

---

## 1. Problem

Five surfaces draw "a show's seasons and films, one row each":

| Surface | Entry type | Tick comes from | Trailing controls |
|---|---|---|---|
| `app/series/[id].tsx` — Series Detail | `SeriesEntry` (row id) | its own `watchState`, written to Postgres | **ⓘ and ×** |
| `app/reconcile.tsx` — the review queue | `SeriesEntry` (row id) | its own `watchState`, written to Postgres | none |
| `src/components/EntryPicker.tsx` — Add dialog step 2, drop sheet | `PickerEntry` (MAL id) | an external `watchedMalIds` set | none |
| `app/onboarding/new-shows.tsx` — the monthly checklist | `ReconcileEntry` (MAL id) | its own `watchState`, local component state | none |
| `app/series/preview.tsx` — a not-yet-tracked show | `ReconcileEntry` (MAL id) | **nothing — no tick at all** | row opens ⓘ |

`DESIGN.md` § "Entry rows" states three rules for all five. Two of the three are now enforced in
one place and need nothing from this plan:

- **Grouping** — `groupEntriesByKind` is the single decision, all five route through it, and
  `__tests__/entryKindGroups.test.ts` fails if a site re-implements the split or labels a lone half.
  (22c, 2026-10-23. Before that the helper had **one** caller while the document asserted the rule
  for all of them.)
- **What "Mark all" means** — `entriesToMarkWatched` is the single rule across the four surfaces
  that have the button. (22d, 2026-10-23.)

So the rules are shared. **What is still duplicated is the rendering**, and in exactly one place it
is duplicated verbatim:

> `app/reconcile.tsx`'s `EntryRow` and `src/components/EntryPicker.tsx`'s `PickerRow` are the same
> ~60-line component twice — same two non-tickable branches, same icon choice, same subtitle
> construction, same `Pressable`/`SquareCheckbox`/`accessibilityRole="checkbox"` shape, same
> `usePressFeedback('row')`. This is the over-engineering audit's finding 3.

`EntryPicker`'s own header says so in as many words: *"copied from app/reconcile.tsx's EntryRow"*.

**The two differences between those two copies are deliberate and documented** (`bodyMedium` and
`minHeight: 48` in the dialog against `bodyLarge` and `52` on the screen, because the dialog is
capped at 460px and four pixels a row is most of a season on a six-season show). **The third is
not:**

> Reconcile asks whether an entry is arc-tracked with an inline `arcsForMalId(entry.malId) !==
> undefined`. The picker asks the same question through the named `isTickableOnAdd(entry)`, which
> *is* `arcsForMalId(entry.malId) === undefined`.
>
> **These agree today.** Verified by reading `src/domain/addChoice.ts:25-27`, not assumed. It is a
> latent drift, not a live bug: the predicate has two expressions, so a change to the named one
> silently misses reconcile.

And one divergence is a real behavioural difference, left open on purpose by the step that found it:

> **`new-shows` draws a tickable row for an arc-tracked entry. Reconcile and the picker do not.**
> 22d took that deliberately — "a button that stopped short of a row the user can tick by hand is
> the worse of the two inconsistencies" — and recorded that the underlying question is this plan's.

### What the problem is *not*

It is not that the rules are hard to follow; 22c and 22d answered that. It is not that the five
surfaces look inconsistent to a user; they do not, post-22c. **It is that one row component exists
twice, and the second copy is where a rule goes to disagree with itself.** That is a smaller
problem than plan 23 was written to describe, and §7 q1 asks whether it is big enough to be worth a
shared component at all.

---

## 2. Two corrections to plan 23's framing

**(a) Five surfaces, not four.** 22c's re-check found `DESIGN.md` itself undercounting: it listed
four and omitted `app/onboarding/new-shows.tsx`, the one a returning user meets every month. Both
documents were corrected on 2026-10-23. Plan 23 still says four.

**(b) The duplication is in the row, not the list.** Plan 23 proposes "one `EntryList`". But the
*list* layer is already five genuinely different things, and correctly so:

- Detail and preview use a `SectionList` with non-sticky headers.
- Reconcile and `new-shows` map groups inline **inside a `FlatList`** — over the review queue and
  over the newly-found shows respectively. In both, the entry rows are already nested in someone
  else's virtualised list, so an `EntryList` carrying its own scroll container cannot be used there
  at all.
- `EntryPicker` maps inline inside a dialog, which has no list container of its own.

A shared `EntryList` would have to be a non-scrolling fragment to be usable by reconcile, at which
point it is `groups.map(...)` with a heading — four lines, already identical everywhere because
`groupEntriesByKind` made it so, and already pinned by `entryKindGroups.test.ts`. **There is no
list abstraction left to extract.** Whatever this plan builds, it is a row.

---

## 3. Success criteria

1. `reconcile.tsx`'s `EntryRow` and `EntryPicker.tsx`'s `PickerRow` are **one component**, and
   `__tests__/` fails if a second copy of that row shape appears.
2. **The arc question has exactly one expression** in the tree, named, and every surface that asks
   it calls that one.
3. **The deliberate differences survive as named intent, not as a copy.** The dialog's `bodyMedium`
   and `48` are still in effect and still say why.
4. **No user-visible change on any of the five surfaces** — this is a refactor plus one explicitly
   decided behaviour change (q2). Gate lines 5, 7, 10, 13 and 17 already look at four of these five;
   none of their clauses may read differently afterwards.
5. The arc-tracked divergence between `new-shows` and the other two is **decided and consistent**,
   whichever way q2 goes.
6. `npx tsc --noEmit` clean, `npx jest` green, `npx expo export --platform web` clean.

---

## 4. Scope — in

- One shared tickable entry row, used by `reconcile.tsx` and `EntryPicker.tsx`.
- One named arc predicate, called by every surface that asks.
- Resolving q2's arc-tracked behaviour on `new-shows`.
- A test that fails if the row shape is copied a third time.

## 5. Scope — explicitly out

- **Series Detail's `EntryRow` is not folded in.** It is a row of *siblings* — a tick `Pressable`
  next to two Paper `IconButton`s — because react-native-web renders `accessibilityRole="button"`
  and each `IconButton` as real `<button>` elements, and nesting them logs `validateDOMNesting` on
  every render. `DESIGN.md` § "Entry rows" states this as a **rule**, not an accident: *"A row with
  another control in it stays a row of siblings, never one `Pressable` wrapping them."* Making one
  component serve both shapes means a prop that switches the component's entire DOM structure,
  which is two components wearing one name.
- **Preview's `PreviewEntryRow` is not folded in.** It has no tick and no checkbox at all; the row
  opens the info popup. A shared row whose tick is optional is a shared row with no tick.
- **The list layer.** See §2(b) — there is nothing left to extract.
- **Anything `groupEntriesByKind` or `entriesToMarkWatched` already own.** 22c and 22d are done;
  re-opening them is doing the work twice.
- **Virtualising any list that is not already virtualised**, and any performance work. That is
  Phase 13's open item in `PLAN.md` and plan 26g's emulator check.
- **The `DropReasonChips` / status-label short-vs-long drift** (`src/domain/dropReason.ts:44-54`).
  Related in spirit, different vocabulary, and that comment is already the bug report.

---

## 6. Constraints

- **The DOM-nesting constraint is hard, and is why §5 excludes Detail.** It is not a style
  preference; it is an HTML content model that react-native-web enforces at render.
- **`accessibilityRole="checkbox"` renders a `div`** on web (it is not in react-native-web's
  `roleComponents` map), which is what lets the single-`Pressable` shape exist at all. A shared row
  must keep that role, not "improve" it to `button`.
- **The two entry types cannot be unified.** `SeriesEntry` has a row `id`; `ReconcileEntry` and
  `PickerEntry` have only a `malId`, because a prospective series has no Postgres row yet. This is
  structural (Phase 12's uuid ids) and is exactly why `PickerEntry` exists as a structural minimum
  that both satisfy. The shared row must take that minimum, as `PickerEntry` already does, and let
  the caller key the list.
- **The tick source genuinely differs**: three surfaces read the entry's own `watchState`; the Add
  dialog reads an external pending set. `EntryPicker`'s header explains why — the Add dialog's ticks
  exist nowhere in the data until Add is pressed.
- **`CLAUDE.md`'s comment convention applies** — a shared row replacing two commented copies must
  carry the *union* of what they explain, not the intersection. Both current copies explain their
  two non-tickable branches at length; that reasoning is the most valuable thing in them.

---

## 7. Open questions — **sign-off needed, q1 first**

### q1 — Is this a shared component, or two fixes? *(decides whether the rest applies)*

The duplication is one ~60-line row, twice, with two deliberate differences and one latent drift.

- **A. Share the row** (recommended). One component taking the `PickerEntry` minimum, a
  `density: 'comfortable' | 'compact'` prop carrying the documented 52/`bodyLarge` against
  48/`bodyMedium` pair, and a ticked-state source. Two props of variation, both already written
  down as intentional. Retires audit finding 3 and the arc drift together.
- **B. Fix the drift, keep the copies.** One named arc predicate, a comment on each copy saying it
  is a deliberate twin, and a test pinning them as such. Smaller, and defensible: the copies have
  not actually diverged in behaviour.
- **C. Share the row *and* the non-tickable branches only**, leaving each caller its own tickable
  `Pressable`. Splits the component at the seam where the two copies are most identical.
- **D. Do nothing; record the duplication as accepted** and delete plan 23.

**Recommendation: A.** The two copies are identical in the part that encodes *rules* (which entries
are not tickable, and why, and what the subtitle says about it) and differ only in the part that
encodes *density*. That is the right seam. B leaves the rule stated twice, which is the exact shape
of defect 22c was created by and 26e was caused by. D is not available honestly while the arc
predicate has two expressions.

### q2 — Should `new-shows` keep drawing a tickable row for an arc-tracked entry?

Today it does; reconcile and the picker do not. 22d chose this deliberately and deferred the real
question here.

- **A. Make it consistent — `new-shows` stops ticking arc-tracked entries** and draws the same
  non-tickable row with "Tracked by story arc" in the subtitle. Consistent with the other four, and
  honest: the entry's watch state is *derived* from its arc checkboxes, so a direct write is
  overwritten by the next arc tick.
- **B. Keep it, and say why in the component.** 22d's argument stands on its own: this screen's
  "Mark all" reaches the entry, so a hand tick that could not would be stranger than the
  inconsistency.

**Recommendation: A**, on the derivation argument — a tick that the next arc tick silently reverts
is a control that lies, and that is worse than a row that explains itself. But this reverses a
decision taken 2026-10-23 with a stated reason, so it is yours. **If B, then 22d's divergence note
moves into the shared row as a permanent comment** and q1's component needs a prop for it.

### q3 — Does the shared row live in `src/components/`, and what is it called?

`EntryPicker.tsx` currently owns `PickerRow` privately. If q1 is A, the row outgrows that file —
reconcile is not a picker.

- **A. `src/components/EntryRow.tsx`**, exporting the row; `EntryPicker` and `reconcile.tsx` both
  import it. Plain, and matches what `DESIGN.md` already calls it.
- **B. Keep it inside `EntryPicker.tsx` and export it.** Fewer files, but `reconcile.tsx` importing
  a row from a picker it does not use reads wrong.

**Recommendation: A.** Note that `src/components/` is for "small UI pieces shared by 2+ screens"
per `CLAUDE.md`'s package layout, which this is by definition.

---

## 8. Edge cases the implementation must not lose

Each of these is currently handled and is a regression risk, not a new requirement.

1. **A won't-watch entry** renders a `close-circle-outline` glyph instead of a box, with
   `· Won't watch` in the subtitle, and is **not** tickable — a plain tick would be lossy in one
   direction (tapping back lands on `UNWATCHED`, not on the skip).
2. **An arc-tracked entry** renders `format-list-bulleted` with `· Tracked by story arc`.
3. **Both at once** — an arc-tracked entry also marked won't-watch. Both copies today resolve
   won't-watch **first** (the ternary order). The shared row must keep that precedence; it is
   currently load-bearing by accident and should become deliberate.
4. **The outstanding count and the row must use one predicate.** `EntryPicker`'s header records
   that stating the rule twice is what caused 26e — a skip counted as outstanding, and "Mark all"
   rendering enabled on a series with nothing left to mark.
5. **A long title truncates to one line** (`numberOfLines={1}`) in reconcile and the picker.
   `new-shows` did not. **Corrected 2026-10-25 while building step 3:** this entry originally said
   `new-shows` "deliberately does not truncate", which overstated it — nothing in that file
   recorded it as a decision and `numberOfLines` was simply never set, so it was an omission.
   Settled with the user when step 3 adopted the shared row: it now truncates like the other two.
6. **`entryKindLabel(kind, kindNumber)`** supplies "Season 2" / "Movie 1"; `kindNumber` comes from
   `groupEntriesByKind`'s `numberEntriesByKind` and is per-half, not per-list.
7. **Press feedback** is `usePressFeedback('row')` on the `Pressable` only, never on the
   non-tickable branch — a row that responds to a press it will not act on is the defect
   `pressFeedback.test.ts` exists to catch, inverted.

---

## 9. Implementation plan

Each step ends with a check the user runs. **Nothing starts until §7 is answered.** Written for
q1 = A and q2 = A; if either is answered differently, the step it lands in is rewritten before it
is built.

### Step 1 — One arc predicate · **done 2026-10-25, check outstanding**
Replace `reconcile.tsx`'s inline `arcsForMalId(entry.malId) !== undefined` with the named
`isTickableOnAdd`, so the question has one expression. Extend `__tests__/` to fail if a bare
`arcsForMalId` call returns to a screen.

**Built as specified.** The guard went into `__tests__/entryKindGroups.test.ts` rather than a file
of its own, because that file already owns `RENDER_SITES` — the five surfaces — and duplicating
that list is the same drift these tests exist to catch. Its header now says it holds two rules.

**Two things the step settled, each of which would otherwise be re-argued:**

- **Fetching the arcs is not asking the question, and the test must not conflate them.**
  `app/series/[id].tsx:214` does `const arcs = arcsForMalId(item.entry.malId)` and passes `arcs`
  to `ArcListRow` — it needs the list itself, so its truthiness check is a consequence of needing
  the data. Only an explicit `=== undefined` / `!== undefined` comparison is the predicate
  restated, so that is what the regex matches. Before this step exactly two such comparisons
  existed (`addChoice.ts:26` and `reconcile.tsx:479`); after it, one.
- **The guard was verified by reverting the fix**, not by watching it pass. With the predicate line
  put back and nothing else changed, `leaves no render site comparing arcsForMalId against
  undefined` fails and the other fifteen still pass — which is the only evidence that the test
  would catch a regression rather than merely agreeing with the code beneath it.

*Check (terminal, then browser):* `npx jest`. Then open the reconcile queue on an account that
tracks **One Piece** — its entry must still render the `format-list-bulleted` glyph with "Tracked
by story arc", and must still not tick. Failure is a One Piece row that has become tickable.

### Step 2 — Extract the shared row · **done 2026-10-25, check outstanding**
New `src/components/EntryRow.tsx` holding the union of both copies' comments, taking the
`PickerEntry` structural minimum plus `density` and a ticked-state source. `reconcile.tsx` and
`EntryPicker.tsx` both import it; `PickerRow` and reconcile's `EntryRow` are **deleted**.

**Built as specified.** `app/reconcile.tsx` 583 → 492 lines, `EntryPicker.tsx` 209 → 109, with 170
new in `EntryRow.tsx`. `PickerEntry` moved there as `EntryRowEntry` — nothing outside that file
imported the name, so it was renamed rather than re-exported.

**Three things the step settled:**

- **The density difference is three paired values, not the two §7 q1 assumed.** On top of the
  documented 52/`bodyLarge` against 48/`bodyMedium`, reconcile's row carries
  `paddingHorizontal: spacing.xl` and the picker's carries none — the queue's rows sit in a
  full-bleed card that does not pad its children, the picker's in an already-padded dialog. That
  is an argument *for* `density` rather than against it: three values that always move together
  are one decision, and a caller cannot now take one without the others. The §10 split-it-back
  trigger is unchanged, since this is still one prop.
- **Won't-watch now resolves before arc-tracked on purpose** (§8 edge case 3). Both copies
  happened to order the ternary that way; the shared row says why — a skip is a decision the user
  made by hand, where "tracked by story arc" is a standing property of the show, so the more
  specific statement wins.
- **Step 1's third assertion failed on this merge, which is what it was for.** It asserted that
  *both* rows asked the arc question through `isTickableOnAdd`; after the merge neither file
  contains the call, because there is one row and it lives elsewhere. The assertion was rewritten
  to follow the code (`EntryRow.tsx` must still ask through the predicate) rather than deleted, and
  a second one was added: neither caller may render a `SquareCheckbox` of its own, which is what
  growing a third copy would look like. The full shape guard, including Detail's sibling row, is
  still step 4's.

*Check (browser, signed in):* the reconcile queue and the Add dialog's second step, on one show
with at least one film. Rows must look exactly as they do now — reconcile's taller and `bodyLarge`,
the dialog's tighter and `bodyMedium` — and both must still tick. Failure is the two rendering at
the same density, a row that stopped ticking, or a heading appearing on a seasons-only show.

### Step 3 — The `new-shows` arc decision *(q2)* · **done 2026-10-25, check outstanding**
Apply q2's answer. If A: `new-shows` routes its arc-tracked entries through the shared
non-tickable branch, and 22d's divergence note is deleted rather than moved.

**Built, and it needed a decision this step did not anticipate.** The only way to get the
non-tickable branch without growing a third copy of it was for `new-shows` to adopt `EntryRow`
outright, which moved **three** visible things rather than one: arc rows became non-tickable (what
q2 asked for), long titles began truncating to one line, and the row inset moved 20 → 24
(`spacing.xl`). **Decided with the user 2026-10-25: adopt the shared row and take all three.**
§8 edge case 5 is corrected above — the no-truncation was an omission, not a decision.
`new-shows.tsx` 442 → 426 lines.

**And it is not only a rendering change, which the step as written missed.** With the arc row no
longer tickable, 22d's reason for letting "Mark all" reach it — *"a button that stopped short of a
row the user can tick by hand is the worse of the two inconsistencies"* — is gone, and leaving the
button alone would have been strictly worse than before: a row drawn as untickable whose underlying
state the button still sets to `WATCHED`, which on **Add to library** writes a watched One Piece
with an empty arc set. That is the exact failure gate line 29 looks for.

So both the write and the count that disables the button are narrowed by `isTickableOnAdd`.
**`entriesToMarkWatched` stays arc-agnostic and the filter lives at this call site**, deliberately:
reconcile's bulk action goes through `markAllEntriesWatched`, which fills the arc set server-side
and so *may* mark such an entry properly. This screen holds prospective rows with no `series.id`
and no arc write available to it. One rule, two surfaces, one of which can honour it and one of
which cannot — so the narrowing belongs to the surface, not to the rule.

*Check (browser):* Library → ⋯ → Check for new shows, on an account tracking One Piece with a new
season found. The One Piece entry must render as non-tickable with its reason, while "Mark all"
still reaches it and still reports a count that matches what was outstanding. Failure is a tickable
arc row, or a "Mark all" count that disagrees with the rows.

### Step 4 — Pin it · **done 2026-10-25, check outstanding**
`__tests__/entryRowShape.test.ts`: fails if a second `SquareCheckbox`-inside-`Pressable` row shape
is defined outside the shared component, if the arc predicate gains a second expression, or if
Detail's sibling shape is converted to a wrapping `Pressable` (which would reintroduce the
`validateDOMNesting` error). Correct `DESIGN.md` § "Entry rows" to say the tickable row is now one
component, and correct plan 23's heading in `build_plan.md` (four → five, list → row).

**Built as specified, in five assertions.** `DESIGN.md` § "Entry rows" gained a bullet naming the
component and its one `density` prop, and its sibling-rows rule now states why Detail and preview
are out of that component permanently. The `build_plan.md` heading correction had already landed
when this PRD was written, so what was left of it was the status line.

**Every assertion was verified by introducing the regression it claims to catch** — a fourth
hand-rolled copy, the role "improved" to `button`, an `IconButton` inside a press area, the sibling
container converted to a `Pressable`, and a second `arcsForMalId(...) !== undefined` — with each
file restored byte-identically afterwards. The container conversion fails **four** of the five at
once, press-area rule included, which is the §5 argument demonstrated rather than asserted.

**Two things the step settled:**

- **The shape exists three times, so the guard is an allowlist with counts, not a ban.** Detail
  holds two of its own — the tick half of its sibling row, and `ArcListRow`'s one row per story arc,
  which carries no other control and so can be a single `Pressable` outright. Both are §5's
  permanent exclusions, so the test counts per file (`EntryRow.tsx` 1, `[id].tsx` 2) and a third
  fails either way round: a new file, or a third inside Detail.
- **"No other button inside a press area" is asserted over every `Pressable` in the tree**, not
  over Detail's row, because nothing about `validateDOMNesting` is specific to that file. Zero
  today. It names `IconButton` and `Button` rather than "any control", because a *non-interactive*
  Paper `Chip` badge does sit inside the Library row's `Pressable` (`app/(tabs)/index.tsx`) —
  whether Paper's `TouchableRipple` makes that a nested `<button>` on web is a question about that
  row, unverified, and outside this PRD.

*Check (terminal):* `npx jest`, then read the new test's comments — every claim derived from the
tree, not read off the implementation.

---

## 10. What this costs if it is wrong

The honest downside of q1 = A: a shared row with two props today is a shared row with five props in
a year, at which point it is a configuration language and each surface would have been clearer
alone. The guard is §5 — Detail and preview stay out **permanently and for a stated structural
reason**, so the component has only two callers by construction and a third would have to argue its
way in. If a prop count ever reaches four, that is the signal to split it back, and this paragraph
is the permission to.
