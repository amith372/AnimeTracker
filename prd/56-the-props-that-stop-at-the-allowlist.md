# prd/56 — The props that stop at the allowlist

**Twelve assistive-technology props across nine files reach nothing on web.** Seven write
`accessibilityState`, five write `accessibilityHint`, and react-native-web's forwarded-prop
allowlist carries neither — so on the one platform this app also ships to, four rows announce as
checkboxes with **no checked state at all**, two radios announce unchecked-and-unselectable, two
navigation controls never say which one is current, and five controls never say what pressing them
does.

Round thirty-eight's first candidate, inherited from round thirty-seven with its mechanism already
read and cited (`prd/54` findings 5 and 7 — that PRD was **deleted 2026-11-26**, this plan having
landed; all four citations of it in this file resolve with
`git show bd24110:prd/54-the-twins-that-carry-no-label.md`, its final revision). Plan 68 fixed the *`expanded`* third of the same family
on 2026-11-23 and **deliberately left these**, recording them as the residue of a decision rather
than an oversight; the hint half was added to the entry at that plan's sign-off, when its own Scope
claim that "the repo uses `accessibilityHint` nowhere" was falsified.

**The entry survives verification. Four of its claims do not.** The reading corrected the site count
upward in one place and the hazard list downward in another, found the fix cannot be uniform, and
found a *third* dead family nobody had named. All four are below.

---

## What was verified in the sitting, and what it changed

### 1. The seven state sites and five hint sites all still exist — at different lines than the entry gives

Plan 68's edits moved three of them. Re-measured 2026-11-23, after that plan landed:

```
state   app/(tabs)/index.tsx:1164              {{ selected: active }}      role="tab"
state   app/series/[id].tsx:893                {{ checked: watched }}      role="checkbox"
state   app/series/[id].tsx:1006               {{ checked: watched }}      role="checkbox"
state   src/components/AddSeriesDialog.tsx:334 {{ checked: selected }}     role="radio"
state   src/components/AppChip.tsx:134         {{ selected, checked: selected, disabled }}  role varies
state   src/components/EntryRow.tsx:148        {{ checked }}               role="checkbox"
state   src/components/SquareCheckbox.tsx:44   {{ checked }}               role="checkbox"
state   src/components/web/WebSidebar.tsx:88   {{ selected: active }}      role="link"
hint    app/(tabs)/index.tsx:1041   "Opens the series. Long press to remove it from your library."
hint    app/(tabs)/index.tsx:1113   "Opens the series. Long press to remove it from your library."
hint    app/reconcile.tsx:378       "Shows the seasons and films you can tick"
hint    src/components/PosterTile.tsx:32       "Add this show to your library"
hint    src/components/ReconcileBanner.tsx:51  "Opens the list of shows that may be missing watched seasons."
```

The entry's `[id].tsx`:874 and :987 are now **:893 and :1006**, and its `reconcile.tsx`:373 is now
**:378**. The three `expanded` sites are gone from the list, as plan 68 left them: `new-shows.tsx`,
`reconcile.tsx` and `[id].tsx`'s synopsis now carry `aria-expanded` instead.

### 2. The entry's one named hazard is FALSE: nothing here routes through a Paper component

The pool entry says to read, before designing anything, that "`AppChip` and `AddSeriesDialog` route
through Paper components whose own prop forwarding has **not** been read, so the count of
genuinely-dead sites may be smaller than eight." It was read. It does not hold:

- **`AppChip.tsx`:125-134 is a plain `Pressable` from `react-native`.** It *replaced* Paper's `Chip`
  — its own comment at :120-122 says "which is also how Paper's `Chip` behaved", past tense — and
  the prop sits on the `Pressable` itself.
- **`AddSeriesDialog.tsx`:327-334 is also a plain `Pressable`.** The Paper `RadioButton` is *inside*
  it and is presentational by design; the comment at :337-338 says so ("the press handler is on the
  row above, so this is a drawing of the state, not a control").

So **all seven state sites are plain `react-native` `Pressable`s**, the count is seven and not
"maybe fewer", and no Paper reading is owed by this plan. That matters beyond bookkeeping: every one
of the seven is reached by the same two mechanisms, so one convention covers all of them.

### 3. `AppChip`'s `disabled` key is redundant rather than dead — on **both** platforms

`AppChip.tsx`:134 sends three keys; one of them is already handled twice over, and the fix is
deletion rather than translation:

- **On web:** react-native-web's `Pressable` sets `"aria-disabled": disabled` itself, from its own
  `disabled` prop (`dist/exports/Pressable/index.js`:125). `AppChip`:128 passes
  `disabled={disabled}` to that very `Pressable`, so the attribute is in the DOM today.
- **On native:** React Native's `Pressable` merges its `disabled` prop into `accessibilityState`
  with **precedence over both** `aria-disabled` and `accessibilityState.disabled`
  (`Pressable.js`:235-236: `disabled != null ? {..._accessibilityState, disabled}`). So the key
  cannot change the announcement even in principle.

This is the one site of the twelve where the right edit adds nothing.

### 4. The decisive constraint, which is *not* in the entry: React Native types only five `aria-*` state props

The whole repo typechecks under `strict` with **zero `.d.ts` files of its own** (`tsconfig.json`,
`find . -name "*.d.ts" -not -path ./node_modules/*` → empty). What `aria-*` props exist for us is
therefore exactly what React Native 0.86.2 declares on `AccessibilityProps`, which `PressableProps`
extends (`Pressable.d.ts`:36-37). Enumerated from `ViewAccessibility.d.ts`:

| Declared by RN | Forwarded by RNW | |
|---|---|---|
| `aria-busy`, `aria-checked`, `aria-disabled`, `aria-expanded`, `aria-selected` | yes | the five state props |
| `aria-hidden`, `aria-label`, `aria-labelledby`, `aria-live`, `aria-modal`, `aria-value*` | yes | not state |
| — | `aria-pressed`, `aria-current`, `aria-describedby`, `aria-controls`, … | **forwarded but untyped** |

`accessibilityState` and `accessibilityHint` appear in **neither** of RNW's allowlists
(`grep -c accessibilityHint dist/modules/forwardedProps/index.js` → 0), and `View`'s `pickProps` is
a strict allowlist (`dist/exports/View/index.js`:26-33, `dist/modules/pick/index.js`), which is the
mechanism `prd/54` finding 5 established and this plan does not re-derive.

**So the usable vocabulary is five words, and three of the attributes a web developer would reach
for first — `aria-pressed`, `aria-current`, `aria-describedby` — are not among them.** Using one
means a cast, a `@ts-expect-error`, or the repo's first `.d.ts`. This single fact is what makes the
fix non-uniform, and it is the reason q2, q3 and q4 exist at all.

### 5. Which of the seven have a typed *and* valid translation, and which do not

`aria-checked` and `aria-selected` are not interchangeable: ARIA 1.2 supports `aria-checked` on
`checkbox`/`radio`/`menuitemcheckbox`/`switch`, and `aria-selected` on
`option`/`row`/`tab`/`gridcell`/`treeitem` and friends. Neither is valid on `link`, and neither is
valid on `button` (whose state attribute is `aria-pressed`). Against the roles actually present:

| Site | Role | Translation | Typed? | Valid? |
|---|---|---|---|---|
| `SquareCheckbox`:44 | checkbox | `aria-checked={checked}` | ✅ | ✅ |
| `EntryRow`:148 | checkbox | `aria-checked={checked}` | ✅ | ✅ |
| `[id].tsx`:893 | checkbox | `aria-checked={watched}` | ✅ | ✅ |
| `[id].tsx`:1006 | checkbox | `aria-checked={watched}` | ✅ | ✅ |
| `AddSeriesDialog`:334 | radio | `aria-checked={selected}` | ✅ | ✅ |
| `index.tsx`:1164 | tab | `aria-selected={active}` | ✅ | ✅ |
| `WebSidebar`:88 | **link** | `aria-selected` | ✅ | ❌ invalid on a link |
| `AppChip`:134 | **varies** | depends on the caller | — | — |

**Six of the seven are a one-line, typed, valid substitution. Two are not**, and they are the two
this plan has to decide rather than perform — which is the shape `prd/54` predicted when it called
them "several sites behind components that need their own reading."

### 6. `AppChip`'s role is a prop, most callers omit it, and a roleless `Pressable` gets no role at all on web

`AppChip.tsx`:106 declares `accessibilityRole?: 'button' | 'radio' | 'tab'`, and of its ten call
sites only two pass one — `recommend.tsx`:757 (`"tab"`) and `[id].tsx`:580 (`"radio"`). The other
eight (`index.tsx`:810 and :853, `s/[slug].tsx`:427, :471 and :494, `preview.tsx`:195 and :285,
`[id].tsx`:689, `DropReasonChips.tsx`:57) pass **none**, and every one of them passes a meaningful
`selected`.

react-native-web's `Pressable` adds **no default role** (`dist/exports/Pressable/index.js`:124-133
sets `aria-disabled`, handlers, style and `tabIndex` and nothing else), so those eight render a
focusable `div` with no role — and **no ARIA state attribute is valid on a roleless element.** One
`accessibilityState` line therefore cannot be translated once for all of `AppChip`; it has to branch
on the role, and for the majority case there is no attribute to branch to. That is q3.

### 7. No `tablist` and no `radiogroup` exists anywhere in the repo — recorded, and deliberately not this plan's problem

`grep -rn "tablist\|radiogroup" app/ src/` returns nothing, so the two `role="tab"` sites
(`index.tsx`:1163, `recommend.tsx`:757) and the two `role="radio"` sites (`AddSeriesDialog`:333,
`[id].tsx`:580) all sit without the container role ARIA expects. **This does not block anything
here**: `aria-selected` on a `tab` and `aria-checked` on a `radio` are valid attributes whatever the
parent is, so every row of the table in finding 5 stands. Adding container roles means touching
layout wrappers on four screens for a separate class of defect, and it is **out of scope** — read it
as round thirty-nine's candidate, not as a gap in this one.

### 8. `AddSeriesDialog` announces **two** radios per row, and the inner one is Paper's

Paper's `RadioButtonAndroid.js`:87-88 renders its own `accessibilityRole: "radio"` plus
`accessibilityState: { checked }`. So each status row in that dialog is a `role="radio"` div (the
`Pressable`, ours) containing a second `role="radio"` div (Paper's, dropped state and all), for one
choice. Giving the outer row a correct `aria-checked` makes the **inner** duplicate more conspicuous,
not less.

The honest fix is to hide the inner drawing from assistive technology — it is explicitly
presentational — and `aria-hidden` is both forwarded by RNW and declared by RN, so it is in the
usable five-word vocabulary's neighbourhood. But Paper's `RadioButton` props are not ours to trust
with forwarding, so it would mean a wrapping `View`. **In scope only as a single wrapped `View`, or
out of scope entirely** — see Scope and edge case 4.

### 9. The hint half: all five are real `<button>`s, and the obvious fix is both untyped and structurally impossible

Every one of the five hint sites carries `accessibilityRole="button"`, and `button` **is** in RNW's
`roleComponents` map (`dist/modules/AccessibilityUtil/propsToAccessibilityComponent.js`), so all five
render actual `<button>` elements. They are well-formed controls with a correct name and role that
simply never mention what they do.

`aria-describedby` is the attribute for a hint. It is forwarded by RNW — and it is **not declared by
RN** (finding 4), and it takes an **id reference**, not a string: discharging it means rendering a
visually-hidden element carrying the text, giving it a stable unique id, and pointing at it. **So the
fix is not a rename**, which is most of why the pool entry says this is a PRD rather than a sweep.

**The repo has already chosen a different answer, four days ago.** `preview.tsx`:367-371 puts its
action clause in the **label**, and its comment gives this exact reason — "`accessibilityHint` is
**also** absent from react-native-web's forwarded-prop allowlist, so on web it is dropped and the
action would never be announced at all". `__tests__/announcedControls.test.ts` pins that choice with
a negative assertion (`expect(row).not.toContain('accessibilityHint')`).

**The cost of extending that choice is real and is concentrated at two sites.** A hint is announced
after a pause and often optionally; a label is the control's *name*, read every time focus lands on
it. `preview.tsx` appended three words. The Library's two rows would append *ten* — "Opens the
series. Long press to remove it from your library." — onto a name that already carries title,
status, progress and possibly "New season available", on the row a user arrows through fifty times.
That is a genuine native regression, and it is why q4 offers a shortened clause rather than the
verbatim string.

### 10. A third dead family, found in passing — measured, then scoped out

`accessibilityElementsHidden` and `importantForAccessibility` are **also** absent from RNW's
allowlist (`grep -c` → 0), so the repo's two attempts to hide a subtree from assistive technology do
nothing on web: `ProgressMeter.tsx`:75-76 and the NEW badge `Chip` at `index.tsx`:1058.

**The consequence was measured rather than assumed, and it is small.** `ProgressMeter`'s hidden
subtree contains **no `Text` at all** — it is `View`s with background colours — so there is nothing
for it to announce on web, and the labels written "on the warrant that the meter is hidden"
(`progressMeter.ts`:116, `index.tsx`:1027-1029, `reconcile.tsx`:371-374) are not endangered: an
`aria-label` on an ancestor replaces its subtree for name computation anyway. The NEW badge does
render text, but its row's `aria-label` already contains "New season available", so the worst case is
a stray "NEW" reachable in a screen reader's browse mode.

**Recorded here so the next round need not re-derive it, and explicitly out of scope:** it is a
different fix (hiding, not stating), the measured harm is a stray word in one place, and folding it
in would put a third convention into a plan that already carries two.

---

## Problem

On web — phone browsers and the Render site both — the app tells assistive technology the wrong
thing or nothing at all at twelve controls:

1. **Four rows announce as a checkbox with no checked state.** `role="checkbox"` survives to the DOM
   (it is not in `roleComponents`, so it renders a `div` carrying the role) while the state is
   dropped, which is an **invalid** ARIA pairing rather than a missing nicety: `aria-checked` is
   required on `role="checkbox"`. A screen reader is left to guess, and the whole point of those four
   rows is the tick.
2. **A radio row says the same thing twice and neither copy carries state.**
3. **Two "which one is current" controls never say so** — the Library's web status filter and the
   sidebar's nav rows convey the current selection by a background wash alone.
4. **Eight chips convey selection by fill colour only**, because `AppChip`'s state line reaches
   nothing and most of its callers have no role for it to attach to.
5. **Five controls never announce what pressing them does**, including the only control that
   mentions the long-press gesture that removes a series — a gesture with no visible affordance
   anywhere in the app.

Natively all twelve work correctly today, which is why none of this has ever been visible: the props
are right, the platform the repo is usually measured on reads them, and the one that does not is the
one nobody runs a screen reader against.

## Success criteria

1. **Every state the app draws, it says** — at all seven state sites, on both platforms, with a
   prop each platform actually reads.
2. **No invalid ARIA pairing is left**: no `role="checkbox"` or `role="radio"` without
   `aria-checked`, and no state attribute on a role that does not support it. Fixing (1) carelessly
   can *create* this, which is why it is its own criterion.
3. **Every one of the five hints is announced on web**, by whatever channel q4 settles — or is
   deliberately and visibly removed, never left as a prop that silently does nothing.
4. **`npx tsc --noEmit` passes with no new `.d.ts`, no cast and no `@ts-expect-error`**, or the
   single exception is an answered question rather than a convenience.
5. **The repo holds one explainable story about assistive state, not four.** After plan 68 there are
   three conventions live at once (`aria-expanded`, `accessibilityState`, `accessibilityHint`), and
   `announcedControls.test.ts`'s header documents all three as a scoped decision. This plan ends two
   of them and must leave that header true.
6. **A test fails if any site reverts**, source-text as this repo's placement tests are, comments
   stripped before every assertion (the lesson plan 68 paid for).
7. **No visual change at all.** Not one pixel, in either register or either appearance.

## Scope

**In:**

- The six typed-and-valid state substitutions (finding 5's first six rows).
- Deleting `AppChip`'s redundant `disabled` key (finding 3).
- `AppChip`'s role-dependent translation and `WebSidebar`'s link state — subject to q3 and q2.
- The five hint sites — subject to q1 and q4.
- A comment at each edited site saying *why* the prop is not `accessibilityState`, in the form plan
  68 established at its three sites, so the next reader does not "correct" it back.
- Extending `__tests__/announcedControls.test.ts`, **including rewriting its header's conventions 2
  and 3**, which currently describe these twelve sites as untouched and as round thirty-eight's
  candidate.

**Out, and each for a stated reason:**

- **Any `accessibilityRole` change at any site.** `EntryRow.tsx`:13-19 forbids its own (a `button`
  role there nests Paper `IconButton`s inside a real `<button>` and logs `validateDOMNesting` on
  every render), the existing test asserts that, and a role change elsewhere alters which DOM element
  RNW emits — a different and riskier change than naming a state.
- **Container roles** (`tablist`, `radiogroup`) — finding 7.
- **The `accessibilityElementsHidden` / `importantForAccessibility` family** — finding 10.
- **`aria-pressed`, `aria-current` and `aria-describedby` as a *general* vocabulary**, i.e. a
  `.d.ts` augmenting RN's `AccessibilityProps`. A new ambient type file is a repo-wide change to how
  typechecking works and `CLAUDE.md` says that starts with its own sign-off. If q2 or q3 comes back
  wanting one, it becomes this plan's first step and the PRD is corrected.
- **Paper's own dropped props**, beyond the one wrapped `View` finding 8 contemplates. We cannot edit
  `node_modules`, and auditing every Paper control's forwarding is a sweep, not a step.
- **The three `aria-expanded` sites.** Plan 68 built them, they are correct, and its CHECK AA is
  still open on them.
- **Native verification.** `accessibilityState` works on native today and the `aria-*` form is read
  there through the documented merge; there is no native-visible change to look at.

## Constraints

1. **`aria-*` must be the form, not `accessibility*`.** RNW's allowlist does contain deprecated
   `accessibilityChecked` / `accessibilitySelected` keys, but RN declares neither in TypeScript and
   RN's native merge reads neither — so they would be web-only and untyped, the worst of both.
2. **Both platforms, from one prop.** RN's `View.js`:86-101 and `Pressable.js`:227-232 merge `aria-*`
   into `accessibilityState` with aria winning, which is what makes a single form safe. Any
   `Platform.select` here would be a second convention and needs a reason.
3. **Six sites are shared components** (`SquareCheckbox`, `EntryRow`, `AppChip`, `PosterTile`,
   `ReconcileBanner`, `AddSeriesDialog`) with multiple callers each, so an edit lands on screens this
   plan never opens. `SquareCheckbox` in particular is rendered *inside* three of the other state
   sites, presentationally and with no `onPress` — its own state prop only applies on the one path
   where it is interactive.
4. **A label on a row replaces its subtree's announcement** (`prd/19`). Any clause added to a label
   must not displace what that subtree was saying — and three of the five hint sites have labels
   built by `.filter(Boolean).join(', ')` precisely to carry subtree facts.
5. **A name that changes with state was explicitly rejected once** — plan 68's q2(a), for the Detail
   synopsis, "a name that changed with the state would carry it twice." That reasoning turned on the
   state being carried *elsewhere* (by `aria-expanded`). Where no attribute can carry it, the label
   is the only channel and the precedent does not reach. q3 must say so out loud if it goes that way.
6. **No test in this repo imports a component** (`__tests__/` imports `@/domain` 90 times and
   `@/components` zero, and there is no react-native testing library), so verification is source-text
   with comments stripped — `[^\r\n]*`, never `.*$`, because the repo has mixed line endings.
7. **`npx tsc --noEmit` is the only mechanical check that can see a mistake here.** A wrong attribute
   name is silently dropped by RNW rather than erroring, exactly as the twelve props are today.

## Edge cases

1. **`SquareCheckbox` with no `onPress`** returns the bare box and never reaches the `Pressable`
   (`:39`), so its state prop is unreachable on the three Detail/reconcile paths that wrap it. The
   edit is still correct for the one interactive path; it must not be read as the fix for those three
   rows, which carry their own state at their own `Pressable`.
2. **`AppChip` callers that pass no `selected`** — `selected` defaults in the component; whatever
   q3 settles must emit nothing (not `aria-selected={false}`) where there is no selection concept,
   or every chip in the app claims to be selectable.
3. **`aria-checked` is `boolean | 'mixed'`** in RN's types while `accessibilityState.checked` is the
   same union. No site needs `'mixed'`; none should acquire one.
4. **Paper's inner radio** (finding 8): if a wrapping `aria-hidden` `View` goes in, it must not
   change the row's layout — `RadioButton` sits in a flex row with a dot and a label, so the wrapper
   needs no style but must be checked for exactly that.
5. **`WebSidebar` is web-only** (`src/components/web/`), so whatever q2 settles has no native side to
   satisfy — but it still has to typecheck, since `tsc` does not know about the platform split.
6. **`ReconcileBanner` returns `null` when `count <= 0`** (`:44`), so its control does not exist most
   of the time; the check has to create a reconcile backlog to see it, or skip it.
7. **The two Library hint sites are different components** (list row and grid card) carrying the
   **identical** string. Whatever replaces it must stay identical at both, or the two registers start
   announcing different things — the class of drift `s/[slug].tsx`:415-419 exists to prevent.

## Open questions

### Asked alone — it decides how big the plan is

**q1. Does this plan take the hint half as well as the state half, or only the state half?**

- **(a) Both — all twelve sites.** *(recommended)* The precedent is four days old and directly on
  point: plan 68's q1(b) brought two unrelated files along rather than leave a convention half-dead,
  on the reasoning that "giving the new one a working prop while its two twins keep a dead one would
  create a fresh inconsistency of the same kind this PRD exists to close." Leaving five dead hint
  sites behind a plan named for the props web drops is that same inconsistency, and
  `announcedControls.test.ts`'s header would have to keep documenting it.
- **(b) State only, seven sites.** Smaller, and the hint half is arguably a wording change rather
  than a correctness one — nothing invalid is emitted by a missing hint, where a stateless
  `role="checkbox"` is invalid outright. Costs: a fourth sitting on the same allowlist, and the test
  header keeps a live exception.

### Asked after q1

**q2. `WebSidebar`:88's nav rows are `role="link"` with `{ selected: active }`, and `aria-selected`
is invalid on a link. What says "this is the page you are on"?**

- **(a) Fold it into the label** — `['Library', active ? 'current page' : null].filter(Boolean).join(', ')`.
  *(recommended)* Typed, valid, no new vocabulary, no new file, and it is the same channel q4 and
  possibly q3 use, so the plan ends with one fallback rather than three. A screen reader announces
  "Library, current page", which is what `aria-current` would have produced anyway.
- **(b) `aria-current="page"`** — the correct attribute, forwarded by RNW, **not declared by RN**, so
  it needs a cast at the site or the repo's first `.d.ts`. Right answer on the web's own terms; buys
  a typing decision that Scope currently puts out of bounds.
- **(c) `aria-selected` anyway.** One word, matches `index.tsx`:1164, and is invalid ARIA — which is
  the exact defect class this plan exists to end. Listed to be rejected.
- **(d) Drop the state.** Honest about there being no typed attribute, and leaves a sighted-only cue
  on a navigation control. Cheapest and worst.

**q3. `AppChip`:134 sends one state line for three possible roles and eight callers with none. What
does it emit?**

- **(a) Branch on the role, and fold the selection into the label where no role can carry it**
  — `role="tab"` → `aria-selected`, `role="radio"` → `aria-checked`, otherwise append "selected" to
  the label when `selected`. *(recommended)* Every chip announces its selection on both platforms,
  nothing invalid is emitted, nothing is cast. It does mean a name that changes with state, which
  Constraint 5 says needs saying out loud: here nothing else can carry it, so the label is the only
  channel and plan 68's objection ("it would carry it twice") does not apply.
- **(b) Branch on the role only; roleless chips announce nothing.** Strictly correct ARIA, no label
  churn — and it leaves the Library's status filter, the share page's three filter rows and the
  drop-reason chips conveying selection by fill colour alone, which is most of the user-visible half
  of this defect.
- **(c) Default `accessibilityRole` to `'button'` in `AppChip` and emit `aria-pressed`.** The
  textbook idiom for a filter chip, and a toggle button is what these are. Needs the untyped
  `aria-pressed` (q2(b)'s typing decision) *and* changes eight call sites' DOM element to a real
  `<button>` — which Scope puts out of bounds for a reason.
- **(d) Pass `accessibilityRole="tab"` at the single-select call sites.** Reuses the repo's own
  existing choice at `index.tsx`:1163 and `recommend.tsx`:757, and is a role change at eight sites.

**q4. The five hints — what channel, and in what words?** (If q1 is (b), this question lapses.)

- **(a) A shortened action clause in each label.** *(recommended)* The `preview.tsx` precedent, with
  finding 9's cost taken seriously: a hint is optional and late, a label is the name read on every
  focus. "Opens the series" is already implied by `role="button"` on a row named for the series, so
  the clause carries only what is not obvious. Proposed strings, which are **the part that needs
  your sign-off**:
  - Library list row and grid card → append **"long press to remove"** (identical at both, per edge
    case 7).
  - `reconcile.tsx`:378 → append **"shows its seasons and films"**.
  - `PosterTile.tsx`:32 → append **"adds it to your library"**.
  - `ReconcileBanner.tsx`:51 → append **"opens the list"**.
- **(b) The hint strings folded verbatim.** No wording decision, no new strings to review — and it
  puts ten words of instruction into the name of a row in a fifty-row list.
- **(c) `aria-describedby` pointing at a visually-hidden element.** The only option that keeps a hint
  *as* a hint on web. Needs the untyped attribute, a hidden node per control, and a unique stable id
  per instance — in a `FlatList` of rows, that is id generation, not a prop.
- **(d) Delete the five hints.** Ends the dead props with no new text anywhere, and loses the
  long-press affordance from the one place it is ever stated.

### Settled by verification, so not asked

- **Where the check runs — web.** The state props work on native today (finding 4's merge), so there
  is nothing new to hear there; the defect and the fix are both web-only in effect. Same answer as
  plan 68's q7, for the same reason.
- **The test's home — `__tests__/announcedControls.test.ts`, extended.** Its header is the document
  that currently explains why three conventions coexist and names these twelve as the exception. A
  new file would leave that explanation stale next door to the fix.
- **Whether `AppChip`'s `disabled` key needs a replacement — no** (finding 3). It is deleted.
- **Whether the Paper radio hazard blocks the `AddSeriesDialog` edit — no** (finding 8). The outer
  row's `aria-checked` is correct whatever happens to the inner drawing.

## Steps (provisional until sign-off)

1. **The six typed-and-valid substitutions** — `SquareCheckbox`:44, `EntryRow`:148, `[id].tsx`:893
   and :1006, `AddSeriesDialog`:334 → `aria-checked`; `index.tsx`:1164 → `aria-selected`. Each gets
   the plan-68-form comment saying why it is not `accessibilityState`.
2. **`AppChip`** — the `disabled` key deleted and q3's translation applied, with the role→attribute
   mapping documented in the component header where callers will read it.
3. **`WebSidebar`** — q2's answer, one site.
4. **The hint half** — q4's answer at five sites, two of which must stay character-identical.
5. **The test** — the new assertions, plus `announcedControls.test.ts`'s header rewritten: conventions
   2 and 3 end here, and what replaces them is one sentence each. Mutation-check every assertion
   singly, comments stripped first.
6. **CHECK AB** — web, in DevTools: inspect one row of each kind and read the attributes off the
   element, the way CHECK AA's four clauses are read rather than seen.

---

## SIGNED OFF 2026-11-23 — **the day it was written. All four questions went to the user and all four came back as recommended. But the re-read FALSIFIED THIS PRD'S OWN FINDING 6 TWICE, and the correction inverts what the hardest site's problem is: there are no roleless chips, there are nine chips whose role is `button`, on which both typed attributes are invalid. SEVEN steps, up from six — the answers bought one new module**

### 1. Finding 6 is wrong twice, and the second error was hiding the real defect

Finding 6 says `AppChip` has "ten call sites", that "only two pass one [a role]", and that "the other
eight … render a focusable `div` with no role, on which no ARIA state attribute is valid at all."
Measured again:

- **There are eleven call sites**, not ten: `index.tsx`:810 and :853, `recommend.tsx`:752,
  `s/[slug].tsx`:427, :471 and :494, `preview.tsx`:195 and :285, `[id].tsx`:573 and :689,
  `DropReasonChips.tsx`:57.
- **`AppChip.tsx`:82 declares `accessibilityRole = 'button'` as a default.** So **no call site is
  roleless.** All eleven carry a role, and `button` **is** in react-native-web's `roleComponents`
  map — so every chip in this app renders a **real `<button>` element**, and has all along.

**That inverts the problem rather than shrinking it.** The PRD's premise was "no role, so no valid
attribute exists". The truth is "a role that **forbids both** of the typed attributes":
`aria-checked` is for `checkbox`/`radio`, `aria-selected` is for `option`/`tab`/`row`, and a
`button`'s state attribute is **`aria-pressed`** — the one ARIA has for a toggle. Nine of the eleven
chips pass a meaningful `selected` and are therefore toggle buttons that never say so on web.

**How the error happened, which is worth more than the correction:** the roleless claim was derived
from the call sites (nine omit the prop) without reading the component's own default. **A prop's
value at a call site is not its value at the element.** Finding 2 in this same PRD was produced by
exactly the opposite discipline — reading what the element actually is rather than what the entry
said it was — and it was right.

### 2. `aria-pressed` and `aria-current` are **web-only**, not merely untyped — so "one form both platforms read" does not exist here

Finding 4 established that RN declares neither. The re-read went further, because q2 and q3 both
turned on it: a grep for `aria-pressed` and `aria-current` over **all** of
`node_modules/react-native/Libraries/`, `types/` and `types_generated/` returns **nothing at all** —
no type declaration *and no runtime handling*. RN's `View.js`:86-101 and `Pressable.js`:227-232 merge
exactly five `aria-*` keys into `accessibilityState`, and these two are not among them.

So unlike `aria-expanded`, `aria-checked` and `aria-selected`, these two are **inert on native**.
Constraint 2 ("both platforms, from one prop") **cannot be satisfied** at a toggle button — there is
no single prop. That is a real exception to this plan's own rule, and q3's answer takes it
deliberately rather than pretending otherwise.

### 3. q2 came back (a) — one small typed helper, not the repo's first `.d.ts`

`src/a11y/webAria.ts`: a new module whose only job is to hold **one** cast, with the comment
explaining why it exists, returning a spreadable object. A `.d.ts` augmenting `AccessibilityProps`
would have widened RN's types for every file in the repo so that two sites could use two attributes —
the cast stays visible and local instead, which is the same instinct `src/repositories/siteOrigin.ts`
and `src/hooks/useWebLayout.ts` were split out on.

**Two asymmetric rules, derived rather than copied, and they are what the module's test pins:**

- **`pressed: false` must be emitted.** A toggle button that is off announces "not pressed"; omitting
  the attribute makes it an ordinary button instead, which is a different control.
- **`currentPage: false` must NOT be emitted.** `aria-current="false"` is legal and is noise; absence
  is the idiom for "not the current page".

So `webAria({})` is `{}`, `webAria({ pressed: false })` is `{ 'aria-pressed': false }`, and
`webAria({ currentPage: false })` is `{}`. Those three figures are derived from the two rules above,
on paper, before the function exists — not read off what it returns.

### 4. q3 came back (a), and finding 1 forces it to branch three ways rather than two

`AppChip` becomes a **deliberate two-prop site**, with the comment saying why:

| Role | Web | Native |
|---|---|---|
| `button` (the default — 9 of 11 sites) | `webAria({ pressed: selected })` | `accessibilityState` |
| `tab` (`recommend.tsx`:757) | `aria-selected={selected}` — typed | merged from the same prop |
| `radio` (`[id].tsx`:580) | `aria-checked={selected}` — typed | merged from the same prop |

**`accessibilityState` is KEPT at this one site**, reduced to `{ selected, checked: selected }` with
the `disabled` key deleted (finding 3). It is the only native channel for the nine button-role chips,
since `aria-pressed` is inert there (§2), and its existing comment at :131-132 — "a radio announces
the former and a button the latter" — is already the reason both keys stay. **This is the one place
in the repo where `accessibilityState` survives on purpose, and the test must assert that rather than
forbid it.**

**One signature change falls out of q3, and it fixes a defect nobody had named:** `selected = false`
(`AppChip.tsx`:68) must lose its default. `preview.tsx`:195 and :285 pass **no `selected`** — they are
one-shot "add with this status" actions, not toggles — and with the default in place they would emit
`aria-pressed="false"`, announcing a toggle state they do not have. Dropping the default makes
`selected` `boolean | undefined`, which is still falsy for every style branch that reads it
(`!selected && hover && hovered`, and `check = selected && showCheck && !leading`), and lets the
component emit **nothing** where there is no selection concept. **Edge case 2 is therefore not an
edge case but a step.**

### 5. q2's answer settles `WebSidebar` without a separate decision — and its `accessibilityState` is **deleted**, not kept

`webAria({ currentPage: active })`, label untouched. Unlike `AppChip` there is no native half to
preserve: `useWebLayout.ts`:15-17 gates the sidebar on `Platform.OS === 'web' && width >=
WEB_WIDE_BREAKPOINT`, so **the component never renders on native at all** and the prop it writes
today could not be read even if it were forwarded. A web-only attribute in a web-only component is
free of the tension §2 describes.

This also retires the PRD's own q2(c): `aria-selected` on a `role="link"` is invalid and was listed
to be rejected, and it is rejected.

### 6. q4 came back (a) — the four shortened clauses, with one form correction

The strings are as proposed: **"long press to remove"** at `index.tsx`:1041 **and** :1113, character
for character (edge case 7); **"shows its seasons and films"** at `reconcile.tsx`:378; **"adds it to
your library"** at `PosterTile.tsx`:32; **"opens the list"** at `ReconcileBanner.tsx`:51.

**The form differs per site and two of the five are not a one-line append.** `index.tsx` and
`reconcile.tsx` already build their labels through `.filter(Boolean).join(', ')`, so the clause joins
the array — but **`PosterTile.tsx`:31 is a ternary template** and **`ReconcileBanner.tsx`:50 is a
template literal with a pluralised count**. Both become array-joins, which is the form `prd/19`
settled and `prd/54`'s sign-off re-affirmed; `PosterTile`'s ternary exists for precisely the
trailing-comma reason that makes the array the right shape.

### 7. What the answers did **not** change

- **The six typed-and-valid substitutions stand exactly as written** (finding 5's first six rows),
  re-verified against the merge at `Pressable.js`:229. Unchanged but for its step number.
- **Every "out" in Scope stays out**, including the container roles and the hide-a-subtree family —
  and `src/a11y/webAria.ts` is **not** the `.d.ts` that Scope forbids, which is what q2's answer
  turns on.
- **No role changes anywhere.** `AppChip`'s default role is now *known* rather than assumed, and it
  is still not touched: changing it would alter which DOM element nine call sites emit.
- **CHECK AB stays the only check**, on web, read in DevTools.

### The steps as signed off — **seven, and the first is new**

1. **`src/a11y/webAria.ts`** — the one cast, both asymmetric rules, and `__tests__/webAria.test.ts`
   pinning the three figures in §3.
2. **The six typed-and-valid substitutions** — `SquareCheckbox.tsx`:44, `EntryRow.tsx`:148,
   `app/series/[id].tsx`:893 and :1006, `AddSeriesDialog.tsx`:334 to `aria-checked`;
   `app/(tabs)/index.tsx`:1164 to `aria-selected`. Plan-68-form comment at each.
3. **`AppChip`** — the three-way branch of §4, `accessibilityState` kept and reduced, `disabled`
   deleted, `selected`'s default dropped, and the role-to-attribute table in the component header
   where its eleven callers will read it.
4. **`WebSidebar`**:88 — `webAria({ currentPage: active })`, `accessibilityState` deleted, with the
   web-only warrant in the comment.
5. **The hint half** — five labels, two character-identical, two converted to array-joins.
6. **`__tests__/announcedControls.test.ts` extended, header rewritten** — conventions 2 and 3 end
   here, and the header must record the one surviving `accessibilityState` site (§4) as deliberate,
   or the next reader deletes it. Comments stripped before every assertion, `[^\r\n]*` not `.*$`,
   every mutation check asserting its own mutation applied.
7. **CHECK AB** — web, DevTools, read off the element. No visual change anywhere is itself a clause.

---

## ADDENDUM 2026-11-23, after the sign-off above — **ONE STEP 0, decided by the user in a parallel sitting that re-verified this PRD independently. The sign-off above stands in full; nothing in it is re-opened**

**What happened, recorded because it is the only honest way to read two sign-off blocks on one PRD:**
round thirty-eight's second sitting was asked to sign this plan off without knowing the first sitting
was already doing it. It re-verified the PRD from scratch, put the four questions to the user again,
and got the same four recommendations — **and its reading of finding 6 was the WRONG one**: it
measured the eleven call sites and the nine that omit `accessibilityRole`, and concluded "nine
roleless chips" **without reading `AppChip.tsx`:82's `accessibilityRole = 'button'` default.** The
sign-off above got it right, and its own words are the reason: **a prop's value at a call site is not
its value at the element.** That block is the record for q2 and q3; this addendum does not touch them.

**What the second sitting did produce, and it is not in the block above: a fifth question.**

**q5. The ARIA validity claims are this plan's load-bearing facts and nothing cites them.** Which
attribute is legal on which role decides every row of finding 5's table, the whole of q3's three-way
branch, and both asymmetric rules in §3 above (`pressed: false` emitted, `currentPage: false` not).
The sign-off derives the *typing* and *forwarding* halves from primary sources — RN's
`ViewAccessibility.d.ts`, RNW's `forwardedProps`, `Pressable.js`'s merge, `roleComponents` — all
read in the repo's own `node_modules`, and **those are not in question.** What is asserted rather
than cited is the **ARIA specification's own** role→attribute support: that `aria-pressed` is the
toggle-button attribute, that `aria-checked` belongs to `checkbox`/`radio`, that `aria-selected`
belongs to `option`/`tab`/`row`, and that `aria-current="false"` is legal-but-noise.
**`docs/research/` holds ten readings and none of them is about ARIA.** And `tsc` cannot catch a
mistake here — Constraint 7 — because RNW drops an unknown attribute silently, which is the very
failure mode the twelve props are being fixed for.

**ASKED AND ANSWERED 2026-11-23: cite it first.** This becomes **STEP 0**, before
`src/a11y/webAria.ts`:

0. **`docs/research/aria-state-attributes.md`** — written with the `research` skill off the **W3C
   ARIA specification itself**, primary source only, indexed in `docs/research/README.md` in the same
   sitting (the index rule is in that file: "a file nobody is pointed at is a file nobody reads").
   It records the role→supported-state table for the five roles this plan touches — `button`,
   `checkbox`, `radio`, `tab`, `link` — plus whether `aria-current` has a defined "false" semantics.

**It is a gate, not a formality.** If the reading contradicts the table, **q2 and q3 re-open before
any code is written**, and so do §3's two rules. If it confirms it, every later step cites the file
instead of re-deriving it, which is what `CLAUDE.md`'s Vendor facts section asks for: "a fact that
decides a build choice is cited as of its date."

**The seven steps above keep their numbers and their content.** This one runs first, and the plan is
**eight steps** in total.

**Also settled here, because two sittings allocated the same letter:** this plan keeps **CHECK AB**,
which the block above already says is its only check. `prd/57`/plan 71 claimed AB too and is corrected
to **CHECK AC**, this PRD having been committed first. A–Z are spent and AA is plan 68's.

---

## STEP 0 RAN, AND Q2/Q3 WERE RE-ANSWERED — 2026-11-23, the same day the addendum above added it

**The gate fired.** [`docs/research/aria-state-attributes.md`](../docs/research/aria-state-attributes.md)
— the W3C ARIA 1.2 Recommendation (`REC-wai-aria-1.2-20230606`), read 2026-11-23 — **corrects or
qualifies six of the nine claims this PRD's finding 5 table and q3 branch rest on.** Every conclusion
survives; three of the *reasons* do not, and two of the claims were wrong about an emitted value.
**Cite that file, never this paragraph, and never ARIA 1.3** (consulted on four points, labelled
non-normative, agrees with 1.2 throughout).

**The three reasons to stop giving:**

1. **"The role forbids both typed attributes" is the wrong word.** ARIA's *Prohibited States and
   Properties* (§5.2.5) is a term of art used, across all of 1.2, for **nothing but naming
   attributes** — eleven roles carry it, every one listing `aria-label`/`aria-labelledby`. What
   actually bars `aria-checked` on a `button` is **§8.6**: authors MUST only use non-global states on
   a role supporting them, **and user agents MUST ignore** them otherwise — a conformance violation
   *and* a no-op. **Cite §8.6.**
2. **`aria-pressed="false"` is not special.** `aria-checked`'s own values table gives `false` the
   identical sentence. What is distinctive is that **`button` carries no *Implicit Value for Role***,
   so absence there really is `undefined`.
3. **`aria-current="false"` is not stated to be equivalent to absence.** §6.7's MUST-NOT-expose
   sentence names "not present or … an empty string or undefined" and **not** an authored `false`;
   §6.7's values table even gives it a meaning. Legal: settled. Noise: **not settled** — that is
   Core-AAM 1.2, which the reading did not fetch. The rule stands as a *choice*, not as a spec fact.

**Q2 AND Q3 RE-ANSWERED, because the reading put a fact in front of them that neither had.**
`aria-selected="false"` **adds nothing on `option` or `tab`** — both carry
`Implicit Value for Role: Default for aria-selected is false` — while **`row` has no implicit value**,
so there an explicit `false` is load-bearing and absence means "not selectable".

> **ANSWER, the user's, 2026-11-23: `selected` is emitted ONLY WHEN TRUE.** Omitted when false,
> because the two roles in scope already default to false. **This was taken over the recommendation**,
> which was to emit it symmetrically with `pressed`.
>
> **The condition that makes it wrong, recorded because it is the whole cost of the answer: a `row`.**
> On `role="row"` absence means *not selectable*, so a true-only rule cannot say "selectable but not
> selected" there. **No site in this repo uses `role="row"` today** (verified 2026-11-23), which is
> why the answer is safe now rather than merely cheaper. **If a `row` ever takes this prop, this rule
> is wrong and must change with it** — `webAria.ts`'s own comment and `__tests__/webAria.test.ts`
> carry that sentence, which is step 1's job.

**So `webAria`'s rules are THREE, and the asymmetry is not where the sign-off put it.** Not "two
asymmetric rules" with `pressed` against `currentPage`, but: **`pressed` emits false** (no implicit
value, and false means "supports being pressed, not currently pressed"), **`selected` does not**
(implicit default), **`currentPage` does not** (a choice, per correction 3). `pressed` is the odd one
out, not `currentPage`.

**One more constraint the reading added, which step 2 must not flatten:** `aria-checked` is
**Required**, not Supported, on `checkbox` and `radio` (and `aria-selected` is Required on `option`),
which carries §5.2.2's "MUST provide a non-empty value". **At those sites the attribute is not
optional** — a rule may never omit it. The five `aria-checked` substitutions are therefore not the
same shape as the `aria-selected` one.

## The finding step 0 produced that is NOT this plan's to fix — **a round 39 candidate, decided 2026-11-23**

**`tablist` appears nowhere in `app/` or `src/`** — grep over both trees, 2026-11-23 — while **two
sites declare `accessibilityRole="tab"`**: `app/(tabs)/index.tsx`:1163 (a plain `Pressable`, and
**step 2's own `aria-selected` site**) and `app/(tabs)/recommend.tsx`:757 (an `AppChip` — the Catch-up
kind chips check R was about). ARIA makes `tablist` a **MUST-level Required Context Role** for `tab`
("Authors MUST ensure elements with role tab are contained in, or owned by, an element with the role
tablist"), so **both sites are non-conformant today, independently of any attribute.** `radio` has
**no** Required Context Role — `radiogroup` is a SHOULD in prose — so `app/series/[id].tsx`:580 is
clear and is not part of this.

> **DECIDED, the user's, 2026-11-23: logged as a round 39 candidate; step 2 proceeds as signed.**
> Plan 70 stays about the twelve dropped props. Fixing the context means either wrapping both sites
> in a `tablist` or dropping the role, and **either changes what a screen reader announces**, so it
> wants its own PRD and its own check rather than riding this plan's.

**Step 0 is done and steps 1–7 are unblocked.** Nothing above re-opens q1 or q4.
