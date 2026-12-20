# prd/59 — Four roles with no container

**✅ SIGNED OFF AND BUILT 2026-12-20 — q1 (a), the STEP 0 GATE RAN IN THE SAME SITTING, and every
step this plan has under that answer. Check `AK` handed over.** q1 (a) the MUST-level `tab` sites
only (three groups, two files); q2 (a) keep `tab`, add `tablist` — answerable only after the gate;
q3 (a) each container named; q4 (a) Count its own sibling `tablist`; q5 (a) a mutation-gated
source-text test; q6 moot; q7 the accessibility tree plus a look at the layout.

> ## ⚠️ THE GATE ANSWERED ALL THREE QUESTIONS, AND TWO WENT AGAINST THIS FILE'S EXPECTATIONS.
> Third reading, findings 16-18, `docs/research/aria-state-attributes.md`, 2026-12-20.
>
> **1. The rule finding 4 and q4 assume does NOT EXIST.** ARIA 1.2 §5.2.6 carries no requirement, at
> MUST or SHOULD, that a `tablist`'s other children be absent — its only author MUST is the
> `aria-busy` one, about owned elements being *missing*. **So "a tablist cannot go on that View — it
> would own a heading, a nested group and a prose paragraph" (finding 4) is not a conformance
> argument at all.** Both Library groups still get their own wrapper, but for q4 (a)'s reason — two
> independent single-choice sets must not be announced as one — not for finding 4's. **The code was
> right and the reason was wrong**, which no passing test would have caught.
>
> **2. §5.2.7 containment through an intervening roleless element is NOT underdetermined** (finding 5
> and step 0 called it unsettled). ARIA 1.2 §2 defines an owned element as *"any DOM descendant of the
> element"* — descendant, not child — so `recommend.tsx`'s `ScrollView` can carry the role with the
> tabs as grandchildren. **What would break it is a CONFLICTING role on an intervening wrapper, not
> the absence of one.** Edge case 5 is confirmed as a dead end from the other direction: the spec says
> *"If the relationship is represented in the DOM, do not use aria-owns."*
>
> **3. Finding 9's worry is answered: `tab` is conformant with no `tabpanel`.** It has **no Required
> States and Properties row at all**; association is a SHOULD. So q2 (b)'s re-roling was not needed.
> ⚠️ **But ARIA 1.3 WD adds a MUST that an active `tab` have a rendered `tabpanel`** — non-normative,
> and not cited in the source per this repo's rule, **yet if 1.3 lands with that sentence q2 (b)
> becomes the right answer and these three containers become the wrong shape.** 1.3 also adds the
> child-roles MUST from (1). Both are recorded as dated notes, not acted on.
>
> **Also: q5 (a)'s own proposal could not have cleared q5 (a)'s bar.** "Every file containing
> `accessibilityRole="tab"` must also contain `tablist`" cannot fail on each container removed
> separately, because `index.tsx` holds two groups and only ONE `tab` literal (the shared
> `WebFilterRow`). The test pairs each container with the name q3 (a) gave it instead. **One mutation
> survived — dropping the wrapper's `gap: 2`, criterion 4's hazard — and an arm was added asserting
> the wrapper's gap equals its parent's.**
>
> **Plan 70 landed 2026-11-26**, so finding 6's ordering constraint and q6 are discharged — but it
> **declined** to hide Paper's inner radio, so edge case 4 is permanent rather than pending, which is
> part of why q1 (a) and not (b). Every line number here had drifted: 1171→1336, 763→920, 580→644,
> 333→360. Finding 2 re-verified and now pinned to **react-native-web 0.21.2**.

Round forty, 2026-11-25. **Second PRD of the sitting**, written after `prd/58` at the user's
instruction ("continue to another once youre done") — the standing one-per-sitting rule relaxed by
the user for this sitting only, not amended. **Inherited candidate**, left by round thirty-eight with
its reading partly paid for: `prd/56` finding 7 recorded it, scoped it out of plan 70 deliberately,
and said in as many words to read "`prd/56` finding 5's role/attribute table before designing it".

**The entry, as round thirty-eight left it:**

> **No `tablist` and no `radiogroup` exists anywhere in the repo**, so every `role="tab"` and
> `role="radio"` in the app sits without the container role ARIA requires: `app/(tabs)/index.tsx`:1163,
> `app/(tabs)/recommend.tsx`:757, `src/components/AddSeriesDialog.tsx`:333 and
> `app/series/[id].tsx`:580 (`grep -rn "tablist\|radiogroup" app/ src/` returns nothing). **Found
> while writing `prd/56`, where it is finding 7, and scoped out of plan 70 there** — it blocks
> nothing that plan does, because `aria-selected` on a tab and `aria-checked` on a radio are valid
> whatever the parent is. **What makes it a PRD rather than a sweep:** the container role has to go
> on a layout wrapper on four screens, and react-native-web picks the DOM element from the role
> (`roleComponents`), so each one changes what element is emitted — the hazard class that
> `EntryRow.tsx`:13-19 records. **Read `prd/56` finding 5's role/attribute table before designing
> it**; the valid pairings are already derived there.

**The entry is right that the four sites exist and wrong about almost everything that decides the
plan.** Its named hazard does not exist, its "four screens, one class of defect" is two classes with
two different obligations, and it undercounts the groups. None of that makes the defect smaller — it
makes it a different plan, and one of the corrections is the only reason this is worth building at
all.

---

## What was verified in the sitting

Nine findings. Four change the plan.

**Finding 1 — the four sites are real and unchanged, with line drift.** `grep -rn "tablist\|radiogroup" app/ src/` still returns **nothing**. The four sites are `app/(tabs)/index.tsx`:**1171**
(was 1163), `app/(tabs)/recommend.tsx`:**763** (was 757), `app/series/[id].tsx`:580 and
`src/components/AddSeriesDialog.tsx`:333.

**Finding 2 — the entry's named hazard is FALSIFIED: neither container role changes the emitted DOM
element.** `node_modules/react-native-web/dist/modules/AccessibilityUtil/propsToAccessibilityComponent.js`:11-30
holds `roleComponents` in full — nineteen entries (`article`, `banner`, `blockquote`, `button`,
`code`, `complementary`, `contentinfo`, `deletion`, `emphasis`, `figure`, `insertion`, `form`,
`list`, `listitem`, `main`, `navigation`, `paragraph`, `region`, `strong`) — and **neither `tablist`
nor `radiogroup` is in it.** `propsToAccessibilityComponent` returns `roleComponents[role]`, i.e.
`undefined`, so the element stays what `View` renders: a `div` carrying `role="tablist"` as an
attribute. **So "each one changes what element is emitted" is false for exactly the two roles this
plan adds**, and `EntryRow.tsx`:13-19's hazard class is not reached. **That is the third inherited
entry running whose named hazard evaporated on a read** — round thirty-seven's `validateDOMNesting`
claim, round thirty-eight's Paper-forwarding claim, and now this one. The pool's own note that "a
pool entry's named hazard is a hypothesis" is holding up with depressing consistency.

**Finding 3 — the four sites are TWO classes with TWO different obligations, and this is already
cited in the repo.** `docs/research/aria-state-attributes.md` §8, from plan 70 step 0, quotes ARIA 1.2
directly:

- **`tab` has `Required Context Role: tablist`, at MUST level.** "Authors MUST ensure elements with
  role tab are contained in, or owned by, an element with the role tablist", plus §5.2.7: "If a role
  has a required context, authors MUST ensure that an element with the role is contained inside (or
  owned by) an element with the required context role."
- **`radio` has NO `Required Context Role` row at all.** Its grouping prose is a **SHOULD**: "Authors
  SHOULD ensure that elements with role radio are explicitly grouped… by enclosing the radio elements
  in an element with role radiogroup."

So `index.tsx`:1171 and `recommend.tsx`:763 are **MUST-level non-conformance**, and
`[id].tsx`:580 and `AddSeriesDialog.tsx`:333 are **SHOULD-level shortfalls**. The entry's "the
container role ARIA requires" is true of half the sites. **This is the finding that justifies the
plan** — and it is also why the two halves may deserve different answers rather than one sweep.
§5.2.7's escape hatches are cited in the same file and are live options: `aria-owns` counts as
containment, and "an element with the appropriate implicit WAI-ARIA semantic fulfills this
requirement."

**Finding 4 — the entry undercounts the groups, and one site has no wrapper to put the role on.**
`app/(tabs)/index.tsx`'s Status rows are rendered by `STATUS_FILTERS.map` at :663-671 inside
`<View style={styles.webFilterColumnContent}>`, which **also** holds a `SectionLabel` ("Status"), a
conditionally-rendered `webScopeBlock`, and a `Text` paragraph. A `tablist` cannot go on that View —
it would own a heading, a nested group and a prose paragraph. **And `webScopeBlock` renders a SECOND
set of `WebFilterRow`s** (`COUNT_SCOPES.map`, :674-682 — the same component, so the same
`accessibilityRole="tab"`), which the entry does not count at all. So it is **five groups, not four**,
and this site needs a **new wrapper element** rather than a prop on an existing one.

**Finding 5 — two sites have a clean existing wrapper, but one of them is a `ScrollView`.**
`[id].tsx`'s `<View style={styles.webStatusChipList}>` (:566) holds only the radio chips — one prop,
done. `recommend.tsx`'s kind tabs (:748-772) are the only children of a horizontal `ScrollView`,
which on web emits a scroll `div` **plus a contentContainer `div`** — so the tabs would be
grandchildren of whatever node carries `role="tablist"`. **Whether an intervening roleless element
breaks §5.2.7 containment is not settled by the existing reading** and is step 0's first question.

**Finding 6 — `AddSeriesDialog`'s wrapper is Paper's `RadioButton.Group`, not a View, and plan 70 is
unbuilt in the same file.** `AddSeriesDialog.tsx`:255-264 wraps the rows in `<RadioButton.Group>`, a
third-party component, so the role goes on a new wrapping `View` or not at all. `prd/56` finding 8
also records that each of these rows already announces **two** radios — ours on the `Pressable` and
Paper's own inside it — and plan 70 (signed, unbuilt, eight steps) touches this file. **Ordering
constraint, not a blocker:** this plan should land after plan 70, or the two will disagree about what
that row announces.

**Finding 7 — three of the five groups would be containers with no accessible name.** "Status"
(`index.tsx`:662), "Count" (:673), "Add as" (`AddSeriesDialog.tsx`:254) and "Status"
(`[id].tsx`:565) are all `SectionLabel` **siblings**, not labels. A named group is a second decision
per site, and the mechanisms differ by platform (`aria-labelledby` needs an id react-native-web does
not hand out for free; `accessibilityLabel` on the wrapper works on both but duplicates the visible
text).

**Finding 8 — on Android these roles are NOT silent, and the user cannot verify that half.** RN maps
both to a spoken `roleDescription`: `ReactAccessibilityDelegate.kt`:695-709 sets
`R.string.radiogroup_description` and `R.string.tablist_description`, whose English values are
**"Radio Group"** and **"Tab List"** (`ReactAndroid/.../values/strings.xml`:42-62). So on native this
change **adds an announcement**, it does not merely add a silent attribute. **But two of the five
groups are web-only and cannot be reached on native at all**: `useIsWideWeb` is
`Platform.OS === 'web' && width >= WEB_WIDE_BREAKPOINT` (`src/hooks/useWebLayout.ts`:15-18), and both
`index.tsx`'s sidebar (:620) and `[id].tsx`'s status column (:456) are inside that branch. The two
that do render on native are `recommend.tsx`'s kind tabs and `AddSeriesDialog`. **The user has no
device that can install TalkBack** (`build_plan.md`: check H's hearing clause was ticked without
one), so the added announcement is **unverifiable here** and must not be written up as though it were
heard.

**Finding 9 — the container role exposes a prior question: these tabs control no `tabpanel`.** The
Library sidebar rows filter a grid; the Catch-up kind tabs switch which section of one list is shown.
Neither has a `tabpanel`, and neither carries `aria-controls`. **If `tab` is the wrong role here, the
right fix is to change the child role rather than add a container** — and the existing reading does
not settle what `tablist` requires of its owned elements or whether `tab` requires `aria-controls`.
That is step 0's second question, and it is the one that could make this plan bigger than it looks.

---

## Problem

Four `role="tab"`/`role="radio"` sites sit outside the container role their role expects. For the two
`tab` sites this is a MUST-level ARIA conformance failure (finding 3); for the two `radio` sites it is
a SHOULD-level shortfall. A screen reader meeting an orphaned `tab` gets an element whose role
implies a set it cannot find, with no position-in-set information and no group boundary.

What makes it a plan rather than a four-line sweep: one site has no wrapper to carry the role and is
really two groups (finding 4), one site's wrapper is a third-party component (finding 6), one site's
wrapper puts a generic element between container and children (finding 5), three groups would be
unnamed (finding 7), and the change is audible rather than silent on native where it is also
unverifiable (finding 8).

---

## Success criteria

1. `grep -rn "tablist\|radiogroup" app/ src/` returns a line for every group this plan decides to
   contain, and the count matches the answer to q1.
2. Every `role="tab"` that remains in the app is contained in or owned by a `tablist` — or has been
   deliberately re-roled per q2, with the decision written into the source comment.
3. No DOM element changes on web. Finding 2 says none should; a step that changes one has done
   something the plan did not ask for.
4. No visual change on any screen, at any width, on either platform. A wrapper `View` added for a
   role must not introduce a layout box — `prd/56`'s own step constraint about Paper's radio
   (`prd/56`:321-322) is the precedent for the hazard.
5. The ARIA claims this plan relies on are cited to `docs/research/`, not asserted — including the two
   step 0 answers, which get added to the existing file rather than a new one.
6. No migration, no Edge Function change, no deploy. No new dependency.

---

## Scope

**In**

- `app/(tabs)/index.tsx` — the Status group (new wrapper) and the Count group (finding 4).
- `app/(tabs)/recommend.tsx` — the kind tabs' `ScrollView` (finding 5).
- `app/series/[id].tsx` — `webStatusChipList` (finding 5).
- `src/components/AddSeriesDialog.tsx` — the `RadioButton.Group` rows (finding 6), **after plan 70**.
- `docs/research/aria-state-attributes.md` — step 0's two answers appended, plus its index line in
  `docs/research/README.md` if the file's scope line changes.
- `__tests__/` — whatever q5 decides can be tested over source text.

**Out**

- **The state attributes themselves.** `aria-selected` on a tab and `aria-checked` on a radio are
  valid whatever the parent is (finding 3, cited), and they are **plan 70's**, signed and unbuilt.
  This plan must not touch them.
- **`AppChip`'s role prop and its eight roleless callers** (`prd/56` finding 6). A roleless
  `Pressable` has no role to contain, so it is not this plan's problem; it is plan 70's q3.
- Every other accessibility gap in the repo. This is one class of defect, deliberately.
- **Any new component-rendering test infrastructure.** `__tests__/` imports `@/components` zero
  times and this plan does not change that.
- Re-reading anything `docs/research/aria-state-attributes.md` already settles. Its §8 is the
  authority on findings 3's two halves and is cited, not re-derived.

---

## Constraints

- **`CLAUDE.md`'s comment convention.** Each container role is a non-obvious prop on a layout wrapper;
  each needs a comment saying which role it contains and, where it is a SHOULD rather than a MUST,
  which. Cite `docs/research/aria-state-attributes.md` §8, not `CLAUDE.md`.
- **Plan 70 shares `AddSeriesDialog.tsx`, `index.tsx`, `recommend.tsx` and `[id].tsx`** and is signed
  and unbuilt with eight steps. Finding 6 is the only hard ordering constraint, but the overlap is
  four files wide and this plan is rebased on plan 70, not the reverse.
- **The user cannot hear the native half** (finding 8). No check in this plan may require TalkBack,
  and no criterion may be written as though the announcement had been verified.
- **No observation of any browser or screen reader is available** — the existing reading's own
  limitation 2 says so, and nothing has changed. Conformance is argued from the spec; behaviour is
  not claimed.
- **Primary sources only for step 0**, via the `research` skill, appended to the existing file with
  its own date. A reading that cannot reach its source writes nothing.

---

## Edge cases

1. **The Count group only exists when `statusFilter === 'WATCHED_PARTIAL'`** (`index.tsx`:672). A
   container that mounts and unmounts with its children is fine, but it means the grep in criterion 1
   counts a group that is not always on screen.
2. **A group of one.** `recommend.tsx`:746 returns `null` when `sections.length < 2`, so that tablist
   never holds a single tab. `COUNT_SCOPES` and `EDITABLE_STATUS_CHOICES` are fixed-length and
   plural. `STATUS_FILTERS` likewise. So no group can degenerate to one — recorded so a sign-off does
   not go looking for a guard.
3. **Nested groups.** If the Status wrapper and the Count wrapper are both `tablist`s, they are
   siblings inside `webFilterColumnContent`, not nested — but only because finding 4's new wrapper
   goes around the Status rows alone. Getting that wrapper's boundary wrong nests one tablist inside
   another.
4. **Paper's inner radio inside a `radiogroup`.** `AddSeriesDialog`'s rows each contain Paper's own
   `role="radio"` (finding 6), so a `radiogroup` there would own **two** radios per row until plan 70
   hides one. That is the ordering constraint stated as a symptom.
5. **`aria-owns` as the answer for the `ScrollView`** (finding 5). It would need a stable id on the
   content container, which react-native-web does not expose. Listed because §5.2.7 names it and it
   is the obvious-looking escape that is not available.
6. **A group whose accessible name duplicates its visible label** (finding 7). An
   `accessibilityLabel="Status"` on a wrapper whose first visible child is the word "Status" may
   announce it twice.

---

## Open questions

**q1 is asked alone.** It decides how many sites this plan touches and whether it is one convention or
two, and every other question's cost follows from it.

**q1. Which of the two classes gets a container?**
- (a) **The MUST-level `tab` sites only** — `index.tsx`'s two groups and `recommend.tsx`'s. The
  `radio` sites are left as a recorded SHOULD-level shortfall with a comment citing §8. Three groups,
  three files. *(Recommended.)* It fixes the conformance failure, leaves the two sites entangled with
  plan 70 and Paper's inner radio alone, and does not commit the repo to a convention it has not
  needed.
- (b) **All five groups**, one uniform convention. Costs finding 6's ordering and edge case 4.
- (c) The `radio` sites only — inverts the obligation and is listed for completeness, not
  recommended.
- (d) None, recorded as a decision with the citation. The honest option if q2 says the roles are wrong.

**q2. Finding 9 — is `tab` even the right role on these two sites?** Gated on step 0.
- (a) Keep `tab` and add `tablist`. *(Recommended if step 0 says a `tablist` needs no `tabpanel`.)*
- (b) Re-role the Library sidebar filters as a `radiogroup` of `radio`s — they are a single-choice
  filter, not a tabbed view, and `radio` has no required context to violate.
- (c) Re-role as `listbox`/`option` — but note `option` carries the *same* MUST-level required
  context (cited, finding 3's source), so this trades one obligation for an identical one.
- (d) Keep `tab`, add `tablist`, and add `aria-controls` pointing at the grid.

**q3. Finding 7 — do the containers get an accessible name?**
- (a) Yes, via `accessibilityLabel` on the wrapper, accepting edge case 6's possible double
  announcement. *(Recommended)* — it works on both platforms and needs no id.
- (b) No: the visible `SectionLabel` is adjacent and sighted users have it; unnamed groups are
  conformant.
- (c) Yes, web-only via `aria-labelledby`, which needs an id mechanism this repo does not have.

**q4. Finding 4 — how is the Count group treated?**
- (a) Its own second `tablist`, sibling to Status. *(Recommended)* — it is a separate single-choice
  set and sharing a container would claim the two sets are one.
- (b) Folded into the Status tablist, which claims eight tabs where there are two independent
  choices.
- (c) Left alone, so the Status fix is partial and the grep in criterion 1 is asymmetric.

**q5. What can be tested, given no component-rendering infrastructure?**
- (a) A source-text test: every file containing `accessibilityRole="tab"` must also contain
  `"tablist"`. *(Recommended, with the repo's own bar attached)* — the four source-text-test rules in
  `build_plan.md`'s "Standing lessons" apply, and **the test is not written unless it fails on each
  site's container removed separately**, which is plan 53 q6's rule applied here.
- (b) No test; the grep in criterion 1 is the check.
- (c) A test that counts groups against a pinned number, which goes stale on the next screen added.

**q6. Does this plan wait for plan 70?** Finding 6 says the `AddSeriesDialog` edit should.
- (a) Only the `AddSeriesDialog` step waits; the rest proceeds. *(Recommended)* — and under q1 (a)
  that step does not exist, so nothing waits at all.
- (b) The whole plan waits for plan 70, four shared files being reason enough.

**q7. The check (AK) — what can the user actually observe?** The web half is observable: on a wide
window, with devtools' accessibility tree open, each group shows as `tablist`/`radiogroup` with its
tabs/radios as children, and no element's tag changed. **The native half is not** (finding 8). Confirm
at sign-off whether the devtools accessibility tree is an acceptable check, since every prior
accessibility check in this repo has been either a script or a look at the screen — and **the user
cannot run SQL and this repo has no dev or staging database**, so nothing here may depend on either.

---

## Steps (provisional until sign-off)

0. **GATE — the cited reading**, appended to `docs/research/aria-state-attributes.md`: whether
   `tablist` has required owned elements, whether `tab` requires `aria-controls` or a `tabpanel`, and
   whether an intervening roleless element satisfies §5.2.7 containment (findings 5 and 9). **q2 is
   not answerable before this lands**, and plan 70's step 0 is the precedent: its gate fired and
   corrected six of nine claims.
1. The `tablist` on `recommend.tsx`'s kind tabs — the one clean site, whichever way q1 goes.
2. `index.tsx`'s new Status wrapper plus the Count group per q4.
3. `[id].tsx`'s `webStatusChipList`, if q1 includes the radio class.
4. `AddSeriesDialog.tsx`, if q1 includes it — **after plan 70**.
5. The source-text test per q5, mutation-checked site by site.
6. **Check AK**, per q7.

Step count is not final: q1 (a) deletes steps 3 and 4, and q2 (b) replaces step 2 with a re-roling.
