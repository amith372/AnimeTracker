# prd/54 — The twins that carry no label

Round thirty-seven, 2026-11-22. Written together with `prd/55` in one sitting, at the user's
instruction ("do the 2 prds that are left"), the way round thirty-one wrote plans 61 and 62 — so no
candidates were put up for a choice and none was brought in.

**Inherited entry, as round thirty-six left it:** `app/series/[id].tsx`:367 (the synopsis
expand/collapse) and `app/series/preview.tsx`:361 (the entry row that opens the cover/summary popup)
carry **no** `accessibilityRole`, `accessibilityLabel` or `accessibilityState` — while their exact
twins do. "This is not 'a11y is missing' — it is a documented convention with **exactly two holes**,
and the label text already exists in the repo."

**The entry survives verification, and the sitting found the convention's *other* half is dead on
web at every site that writes it.** That is the finding that shapes this plan: the two holes are
real and small, but `accessibilityState` — the prop the entry names third, and the prop the repo
uses at ten sites — is **dropped by react-native-web before it reaches the DOM**. So "fill the two
holes with what the twins do" would copy a no-op onto the one platform the inherited verification
was about.

---

## What was verified in the sitting, and what it changed

### 1. Both sites are exactly as described, with the line numbers off by a hair

`app/series/[id].tsx`:366-383 is `synopsisBlock`, a `Pressable` with `style` and `onPress` and
nothing else; it wraps two Paper `<Text>`s, the second toggling between "Read more" and "Show less".
`app/series/preview.tsx`:360 is `PreviewEntryRow`'s `Pressable` with `style` and `onPress`; it wraps
a `<View>` of two `<Text>`s plus a conditional `<AiringBadge />`. Neither carries a role, a label or
any state. The entry's 367/361 are the `onPress` lines rather than the elements'; nothing material.

### 2. The twins are real, and one of them says in a comment that it was matched to the site that has the hole

`preview.tsx`:92-96 — `SummaryBlurb` — carries `accessibilityRole="button"` **and**
`accessibilityLabel="Read the full summary"`, and the comment at `:107-111` says the visible wording
was chosen because "that is what the Detail screen's synopsis already says for the same job". So the
Detail screen's synopsis is the thing `preview.tsx`'s synopsis was written to match, and it is the
one that was never labelled.

`[id].tsx`:905 and :972 both label the ⓘ button `accessibilityLabel={"Cover art and summary for " +
entry.title}` (a template literal in the source) — the same dialog `preview.tsx`:360 opens. The
label text does already exist.

The asymmetry the entry quotes holds: `grep -c accessibility` gives **25** in `[id].tsx` and **3** in
`preview.tsx`.

### 3. The `validateDOMNesting` hazard the entry told a round to read first — read, and it does not fire at either site

This is a **correction to the inherited entry**, which said `preview.tsx`:360 "wraps `<AiringBadge />`
as well, which must be read first". It was read, and it clears, on mechanism rather than on
inspection:

- React warns for a `button` child only on `ancestorInfo.buttonTagInScope` —
  `react-dom-client.development.js`:2545-2546, `case "button": return ancestorInfo.buttonTagInScope`.
  The rule is **button inside button**, not "anything inside button".
- `AiringBadge` (`src/components/AiringBadge.tsx`) is a `View`, a `View` and a Paper `Text`. Nothing
  in it is interactive.
- react-native-web renders `Text` as `div` (or `span` under a text ancestor) —
  `dist/exports/Text/index.js`:100. `div` is in React's invalid-ancestor switch but returns
  `ancestorInfo.pTagInButtonScope` (`:2510`, `:2537`), and RNW emits `<p>` only for
  `accessibilityRole="paragraph"` (`propsToAccessibilityComponent.js`'s `roleComponents`), which
  nothing here uses.

So `accessibilityRole="button"` is legal at **both** sites. `EntryRow.tsx`:13-19 remains right about
its own case and must stay as it is — Detail's rows carry Paper `IconButton`s, which RNW *does* turn
into real `<button>`s, which is button-in-button. The distinction is "does the subtree contain a
`<button>`", and neither of this plan's two subtrees does.

### 4. The keyboard claim holds, and the consequence is worse than "Space does nothing"

`Pressable/index.js`:118-132 sets `_tabIndex = disabled ? -1 : 0`, so both controls are tabbable
today. `usePressEvents/PressResponder.js`:66-72 is `return key === 'Enter' || isSpacebar &&
isButtonish`, and `isButtonish` is `getElementType(target) === 'button' || isButtonRole(target)` —
false with no role. So Enter works and Space does not.

**What the entry did not say:** `:248-254` calls `event.preventDefault()` on a spacebar press *only*
when the role is `button` or `menuitem`. With no role the default action is not prevented, so
**Space scrolls the page** while the control stays focused — the user's keypress moves the document
out from under the thing they were trying to open. That is a visible wrong behaviour, not a silent
absence, and it is the strongest single argument in this PRD.

### 5. The decisive finding: `accessibilityState` reaches nothing on web, at any of the repo's ten sites

react-native-web 0.21.2's forwarded-prop allowlist (`dist/modules/forwardedProps/index.js`,
`accessibilityProps`) contains `'aria-expanded'`, `'aria-checked'`, `'aria-selected'`,
`accessibilityExpanded`, `accessibilityChecked`, `accessibilitySelected`, `accessibilityLabel` and
`accessibilityRole`. It does **not** contain `accessibilityState`. `View` builds its DOM props with
`pickProps = props => pick(props, forwardPropsList)` (`dist/exports/View/index.js`:26-33), and `pick`
(`dist/modules/pick/index.js`) copies **only** keys whose allowlist entry is `true`.

So `accessibilityState` is dropped silently. Every one of the repo's ten writers of it emits nothing
on web:

```
app/(tabs)/index.tsx:1164                 {{ selected: active }}
app/onboarding/new-shows.tsx:352          {{ expanded }}
app/reconcile.tsx:364                     {{ expanded }}
app/series/[id].tsx:874                   {{ checked: watched }}
app/series/[id].tsx:987                   {{ checked: watched }}
src/components/AddSeriesDialog.tsx:334    {{ checked: selected }}
src/components/AppChip.tsx:134            {{ selected, checked: selected, disabled }}
src/components/EntryRow.tsx:148           {{ checked }}
src/components/SquareCheckbox.tsx:44      {{ checked }}
src/components/web/WebSidebar.tsx:88      {{ selected: active }}
```

There are **zero** `aria-*` props anywhere in `app/` or `src/` today.

**And `aria-expanded` is the one form that works on both platforms.** React Native 0.86.2's
`View.js`:86-101 merges the `aria-*` props into `accessibilityState` for the native side, with `aria`
taking precedence (`expanded: ariaExpanded ?? accessibilityState?.expanded`), and
`ViewAccessibility.d.ts`:55-58 declares `'aria-expanded'?: boolean` on `AccessibilityProps`, which
`PressableProps` extends (`Pressable.d.ts`:36-37). So it typechecks, it is read natively, and it is
forwarded on web. `accessibilityState` is native-only; `aria-expanded` is both.

### 6. Two of those ten are this plan's own twins for the state half

`app/onboarding/new-shows.tsx`:352 and `app/reconcile.tsx`:364 both write `accessibilityState={{
expanded }}` on an expand/collapse control. So the convention for an `expanded` control **exists, is
written twice, and announces nothing on web at either site.** This is why finding 5 cannot simply be
recorded and left: the Detail synopsis is a third member of that exact class, and giving the new one
a working prop while its two twins keep a dead one would create a fresh inconsistency of the same
kind this PRD exists to close. The `checked`/`selected` seven are a different class and are **out of
scope** — see Scope and q1.

### 7. The `checked` sites are worse than dead, which is why they are a candidate and not a step

`[id].tsx`:873-874 and `EntryRow.tsx`:147-148 pair `accessibilityRole="checkbox"` with
`accessibilityState={{ checked }}`. On web the role survives (it is not in `roleComponents`, so it
renders a `div` carrying `role="checkbox"`) and the state does not — so those rows announce as
checkboxes **with no checked state at all**, which is an invalid ARIA pairing rather than a missing
nicety. Recorded as round thirty-eight's candidate in `build_plan.md`; seven sites, several behind
Paper components that need their own reading, and nothing in this plan's two files.

### 8. A label on a row replaces its subtree, and this repo has already paid for that lesson once

`prd/19-the-track-nobody-hears.md` / plan 35 exists because three rows' own `accessibilityLabel`
replaced what their subtree would have announced, silencing a `ProgressMeter` that was drawing a
half-filled track. `preview.tsx`:360 is the same shape: labelling the row suppresses the
announcement of its subtitle *and* of `AiringBadge`'s "Currently airing". So the label cannot just be
`[id].tsx`:905's string copied over — see q3.

### 9. There is no component-rendering test infrastructure, and the house convention is source-text assertions

No `@testing-library/react-native`, no `@testing-library/react`, and no test in `__tests__/` calls
`render(`. The convention for a claim about JSX is to read the file —
`__tests__/statusDotSurfaces.test.ts` ("the placement claim reads the source, the way
`sectionLabel.test.ts` does"), `touchTargets.test.ts`, `entryRowShape.test.ts`. This plan's test takes
that shape. Standing up RTL to assert two props is out of scope and is not proposed.

---

## Problem

Two tap targets have no accessible name, no role and no state, while their own twins elsewhere in the
repo have all three — one of those twins carrying a comment saying its wording was matched to the
site that has the hole.

Concretely, today:

- **`app/series/[id].tsx`:366 (the Detail synopsis).** Focusable by Tab, activates on Enter, and on
  Space **scrolls the page instead of expanding** (finding 4). It announces as a generic group whose
  computed name is the entire synopsis paragraph followed by "Read more", because with no
  `accessibilityLabel` the name is built by accumulating the subtree's text. Its expanded/collapsed
  state is announced nowhere — and the two other expand/collapse controls in the app that *do* write
  a state write one web drops (findings 5, 6).
- **`app/series/preview.tsx`:360 (the preview entry row).** Same keyboard story. It announces as a
  group reading "title, subtitle, Currently airing" with no indication that it is pressable or that
  pressing opens cover art and a summary — while the identical control on the Detail screen is
  labelled at `[id].tsx`:905.

This is narrow, client-visible, touches no data model and no MAL surface. It is worth a PRD rather
than a bare fix only because of finding 5: filling the holes requires choosing between a prop the
repo uses ten times and a prop that actually works, and that choice reaches two files this plan was
not scoped to touch.

## Success criteria

1. `app/series/[id].tsx`'s synopsis `Pressable` carries a role, a stable accessible name that is not
   the synopsis paragraph, and an expanded/collapsed state that is present in the DOM on web and in
   `accessibilityState` on native.
2. `app/series/preview.tsx`'s `PreviewEntryRow` `Pressable` carries a role and an accessible name
   that says both what the row is and what pressing it does — without silencing the subtitle or the
   airing badge (finding 8).
3. The `expanded` convention is one convention: all three sites that express it use the same prop,
   and that prop is one react-native-web forwards.
4. No `validateDOMNesting` warning appears on either screen on web, at any window width.
5. `npx tsc --noEmit` clean and `npx jest` green, with a new test that fails if either site loses its
   role or name again, and fails if an `expanded` site reverts to `accessibilityState`.
6. Nothing in `src/components/EntryRow.tsx` changes: its `checkbox` role is load-bearing and its
   header says so.

## Scope

**In:**

- `app/series/[id].tsx` — the `synopsisBlock` `Pressable` only.
- `app/series/preview.tsx` — the `PreviewEntryRow` `Pressable` only.
- `app/onboarding/new-shows.tsx`:352 and `app/reconcile.tsx`:364 — the `expanded` prop swap, one line
  each, no other change (gated on q1).
- One new test under `__tests__/`.

**Out, explicitly:**

- **The seven `checked`/`selected` sites** (finding 7). They are a larger class, two of them sit
  behind Paper components whose own prop handling has not been read, and none is in this plan's
  files. Round thirty-eight's candidate.
- **`src/components/EntryRow.tsx`** in any form, including "improving" its `checkbox` role —
  forbidden by its own header comment and by criterion 6.
- **Adding `@testing-library/react-native`** or any component-rendering test (finding 9).
- **`accessibilityHint`** anywhere. The repo uses it nowhere, and a hint is a second string to keep
  true; the name should say what pressing does.
- **Any visible change.** No wording a sighted user reads changes, no layout moves, no new control.
- **A general accessibility sweep.** Round thirty-six already cleared `IconButton` labels, and this
  plan is two sites plus a prop correction, not an audit.

## Constraints

- **Cross-platform correctness is the whole point of q1's answer.** This dev environment is
  Windows-only, so the native half is read from React Native's own source (finding 5) rather than
  run. Anything that works on exactly one platform is wrong here.
- **react-native-web 0.21.2 and React Native 0.86.2 as installed.** Findings 3, 4 and 5 are read out
  of `node_modules` at these versions; an upgrade could invalidate them, which is why the test pins
  the *props the repo writes* rather than asserting anything about the library.
- **A label replaces the subtree it sits on** (finding 8) — so every label this plan adds must carry
  everything its subtree was saying that still matters.
- **`[id].tsx`'s two layout registers.** `if (isWideWeb)` at `:437` returns one tree and `:586`
  returns the other; `synopsisBlock` is built once above both and rendered in each, so one edit
  covers both. `preview.tsx`'s `PreviewEntryRow` is likewise one component used by both registers.
  Neither site needs touching twice — confirm this rather than assume it when editing.
- **No `validateDOMNesting` regression**, which finding 3 establishes is safe at these two sites and
  nowhere licenses as a general rule.

## Edge cases

- **The synopsis is `null`.** `synopsisBlock` is `synopsis && (...)`, so the control does not exist;
  nothing to label. Covered by leaving the guard alone.
- **`SummaryBlurb` vs the Detail synopsis reveal differently.** Preview opens a dialog and can never
  be "collapsed"; Detail expands in place. So `aria-expanded` belongs on the Detail one **only** —
  adding it to `SummaryBlurb` would claim a state that control does not have. Do not "make them
  match" on this prop.
- **A `preview.tsx` row with no airing badge.** The label must not say "currently airing" when
  `entry.airingStatus !== 'AIRING'`; `[id].tsx`:875 already has the conditional shape to copy.
- **A row whose `detail` is `null`** (a movie, or `episodeCount <= 0`). `subtitle` is then just
  `kindLabel`, so a label built from `subtitle` degrades correctly with no extra branch.
- **Long titles.** The visible title is `numberOfLines={1}`; the label is the full string, which is
  correct and is what `[id].tsx`:905 already does.
- **Screen-reader focus on the Detail synopsis while it is expanded, then collapsed by a second
  press.** The name must not change with the state (q2), or the control appears to become a different
  control.

## Open questions

### Asked alone — it decides how many files this plan touches

**q1. `accessibilityState` is dropped on web at all ten sites (finding 5). How much of that does this
plan fix?**

- **(a) The two holes only.** Use `aria-expanded` on the Detail synopsis, leave `new-shows.tsx` and
  `reconcile.tsx` on `accessibilityState`, record all ten.
- **(b) The two holes plus the two `expanded` twins — RECOMMENDED.** Three sites express one
  convention; this plan adds the third. Leaving two of the three on a prop that emits nothing means
  shipping the inconsistency this PRD is about, in the same sitting that closes it. Two one-line
  edits, both in files with no other unbuilt plan against them, both covered by the same test.
- **(c) All ten.** Rejected as the recommendation: `AppChip` and `AddSeriesDialog` route through Paper
  components whose own forwarding has not been read, `checkbox`-role sites raise the separate
  ARIA-validity question of finding 7, and nothing there is in this plan's two files.

### Asked after q1

**q2. What is the Detail synopsis's accessible name?** With no label the name is the whole synopsis
paragraph plus "Read more".

- **(a) A static name, with the state carried by `aria-expanded` — RECOMMENDED.** e.g. "Read the full
  summary", which is the twin's exact string (finding 2). A button's name should not change when its
  state is separately exposed, and the twin's wording is already in the repo with a comment defending
  it.
- (b) A dynamic name mirroring the visible text ("Read more" / "Show less"). Rejected: duplicates the
  state into the name, and the name then changes under a focused control.
- (c) No label; rely on the visible text. Rejected: the name becomes the paragraph.

**q3. What is `preview.tsx`:360's accessible name, given that labelling it silences its subtitle and
its airing badge (finding 8)?**

- **(a) One string carrying the row and the action — RECOMMENDED.** The shape `[id].tsx`:875 already
  uses for its row, with the action appended: title, subtitle, "currently airing" when airing, then
  "Cover art and summary". It keeps everything the subtree said and adds what pressing does.
- (b) Role only, no label — subtree announces title, subtitle and "Currently airing", and the action
  is never stated. Rejected: the hole this plan is closing is precisely that nothing says the row is
  pressable.
- (c) `[id].tsx`:905's string verbatim ("Cover art and summary for {title}"). Rejected on finding 8:
  it drops the subtitle and the airing badge, which is the plan-35 defect reintroduced.

**q4. `accessibilityRole="button"` at both sites?** **RECOMMENDED yes** — finding 3 shows it is legal
at both, finding 4 shows it is what makes Space work and stops the page scrolling, and `button` is
what the labelled twin uses. The alternative (role omitted, label only) fixes the name and leaves the
keyboard defect in place.

**q5. Does `SummaryBlurb` (`preview.tsx`:92) change at all?** **RECOMMENDED no.** It is already
correct, and per the second Edge case it must not gain `aria-expanded`. Named here only so a session
does not "finish the set".

**q6. Test shape.** **RECOMMENDED:** one new `__tests__/` file in the source-text style of finding 9,
asserting (i) both new sites carry role and label, (ii) the Detail synopsis carries `aria-expanded`
and the string `accessibilityState` appears at neither `expanded` site, (iii) `EntryRow.tsx` still
contains `accessibilityRole="checkbox"` — the one assertion that guards criterion 6 against a future
tidy-up. Name it for the claim, not the files.

**q7. Does the `aria-expanded` swap need a device check, or is the user's web dev server enough?**
**RECOMMENDED: web is enough for this plan's check**, with the native half resting on finding 5's
reading of `View.js`:86-101. The check a user can actually run is a keyboard one in a browser — Tab to
the synopsis, press Space, see the text expand rather than the page scroll — which is the behaviour
change with the clearest failure mode.

---

## Steps (provisional until sign-off)

1. **`app/series/[id].tsx`'s synopsis** — role, name (q2), `aria-expanded` bound to
   `synopsisExpanded`. One element, with a comment saying why the prop is `aria-expanded` and not
   `accessibilityState` (finding 5) so the next reader does not "correct" it back.
2. **`app/series/preview.tsx`'s `PreviewEntryRow`** — role and name (q3), with a comment citing
   `prd/19` for why the label carries the subtitle and the badge.
3. **The `expanded` prop swap** at `app/onboarding/new-shows.tsx`:352 and `app/reconcile.tsx`:364 —
   gated on q1 coming back (b). Two lines.
4. **The test** (q6), with every assertion derived from the decisions above rather than from what the
   files happen to contain when it is written.
5. **The user's check** — the keyboard pass on the web dev server (q7), stated as what to press and
   what failure looks like.

---

## SIGNED OFF 2026-11-23 — **two of the seven went to the user, both as recommended; five settled by verification. The re-read found that this PRD's own Scope was FALSE about `accessibilityHint` — the repo uses it at five sites — and the exclusion survives on a better reason, which also decides where q3's action clause goes. Step 2's label changes form: array-join, not the ternary q3 pointed at. Still five steps**

**Asked:** q1 (scope) and q3 (the preview row's name). **Settled by verification before asking:** q2,
q4, q5, q6, q7.

### 1. q1 came back (b) — the two holes plus the two `expanded` twins, four files

So the plan swaps `app/onboarding/new-shows.tsx`:352 and `app/reconcile.tsx`:364 from
`accessibilityState={{ expanded }}` to `aria-expanded={expanded}`, and the Detail synopsis joins them
as the third site of one working convention. The seven `checked`/`selected` sites stay out, as
recorded.

### 2. Both twins already carry a role and a label, so step 3 really is one line each — checked because the alternative would have made it a bigger step

`new-shows.tsx`:349-354 is `accessibilityRole="button"` + `accessibilityState={{ expanded }}` +
`accessibilityLabel={series.title}`. `reconcile.tsx`:361-372 is the same three, with a joined label.
**This was worth checking rather than assuming:** `aria-expanded` on an element with no role that
supports it is invalid ARIA, not merely useless, and had either site been roleless, step 3 would have
had to add one and decide what it is. Neither is. The swap is one line at each site and nothing else
moves.

### 3. **This PRD's Scope is wrong: the repo uses `accessibilityHint` at five sites, not nowhere**

The Scope section says, under things excluded, "**`accessibilityHint`** anywhere. The repo uses it
nowhere". That is false. It is at `app/(tabs)/index.tsx`:1041 and :1113 ("Opens the series. Long press
to remove it from your library."), `app/reconcile.tsx`:373 ("Shows the seasons and films you can
tick"), `src/components/PosterTile.tsx`:32 ("Add this show to your library") and
`src/components/ReconcileBanner.tsx`:51. So the repo has a **division of labour** this PRD did not
know about: the row's *facts* go in the label, and *what pressing does* goes in the hint.

**The exclusion survives, on a reason that is stronger than the one it was given.**
`accessibilityHint` is **also absent from react-native-web's forwarded-prop allowlist** — `grep -c
accessibilityHint` over `dist/modules/forwardedProps/index.js` returns **0** — so it is dropped on web
exactly as `accessibilityState` is, at all five sites. `aria-describedby` is forwarded but needs the
id of a real element, so it is not a drop-in. **Therefore the action clause cannot live in a hint on
the one platform this plan's check runs on, and q3(a)'s "Cover art and summary" goes in the label.**

Two consequences recorded rather than acted on: the five hint sites announce nothing on web and belong
with the `accessibilityState` seven in round thirty-eight's candidate, which is widened from "ten
`accessibilityState` sites" to "the props react-native-web drops" (ten + five); and **this is the
second false claim about repo-wide prop usage in two days**, both in PRDs written by a round that
grepped for one prop and generalised. Grep for each prop named, not for the one the finding is about.

### 4. q3 came back (a), and the form of the label changes with it — array-join, not the ternary

The user took "row, then the action". The PRD proposed building it on `[id].tsx`:875's shape, which is
two whole template literals in a ternary on `airing`. **That is the older form.** The established
pattern is three `accessibilityLabel` sites — `index.tsx`:1033-1040, `index.tsx`:1105-1112 and
`reconcile.tsx`:370-372 — each `[...].filter(Boolean).join(', ')`, and each citing
`prd/19-the-track-nobody-hears.md` for the same reason: a clause that can be empty would otherwise
leave a trailing `", "` on every row that lacks it. The airing clause is exactly such a clause.

So the label is built as `[entry.title, subtitle, airing ? 'currently airing' : null, 'Cover art and
summary'].filter(Boolean).join(', ')` — the content q3(a) chose, in the form the repo settled on. **q3
was right about what to say and wrong about how to build it.** `[id].tsx`:875 is **not** converted:
out of scope, and noted here only so the divergence is deliberate.

### 5. q3's premise was not a new question — `reconcile.tsx` had already answered it once, in a comment

`reconcile.tsx`:365-369 says, of its own label, that "the meter is hidden from assistive tech and this
label replaces the subtree's announcement, so this is the only channel its counts have", citing
`prd/19`. That is the whole of q3's premise, written in the repo before this PRD restated it as a
question — and the answer it gave there is (a): put the subtree's facts in the label, because nothing
else will say them. The question was still worth asking, because what is *added* to those facts
differs (counts there, an action here), but the sign-off should record that the repo was already
consistent with the answer.

### 6. The five settled by verification, so none is re-opened

- **q2 (the synopsis's name) — (a), a static name, "Read the full summary".** The twin
  (`preview.tsx`:92-96) already uses that exact string with a comment defending the wording, and with
  the state carried by `aria-expanded` a changing name would be a second channel for the same fact.
- **q4 (role at both sites) — yes, `button`.** Finding 3 of the PRD establishes it is legal at both,
  and finding 4 establishes it is what stops Space scrolling the page.
- **q5 (`SummaryBlurb`) — unchanged, and it must not gain `aria-expanded`**: it opens a dialog and has
  no collapsed state to report.
- **q6 (test shape) — the source-text form**, with the `EntryRow.tsx` `checkbox` assertion included.
  **Plus one line finding 3 forces:** the test's header must state why the repo now holds three
  conventions at once — three working `aria-expanded` sites, seven dead `accessibilityState` ones and
  five dead `accessibilityHint` ones — or round thirty-eight reads the split as drift rather than as a
  scoped decision.
- **q7 (where the check runs) — web.** `accessibilityState` works on native, so native is the one
  platform where today's code is not broken; and Space is a key only a browser has. The check is a
  keyboard pass on the user's own dev server.

### The steps as signed off — **five, as written, with step 2 and step 4 amended**

1. `app/series/[id].tsx`'s synopsis `Pressable` — `accessibilityRole="button"`,
   `accessibilityLabel="Read the full summary"`, `aria-expanded={synopsisExpanded}`, with the comment
   saying why the prop is not `accessibilityState`.
2. `app/series/preview.tsx`'s `PreviewEntryRow` — role, and the label **array-joined** per finding 4,
   with a comment citing `prd/19` for why it carries the subtitle and the badge, and citing finding 3
   for why the action is in the label rather than in a hint.
3. The one-line `aria-expanded` swap at `new-shows.tsx`:352 and `reconcile.tsx`:364 (q1(b); finding 2
   confirms nothing else moves).
4. The test, plus the three-conventions note in its header (q6).
5. The user's check — Tab to the Detail synopsis on the web dev server, press **Space**, and watch the
   text expand rather than the page scroll.
