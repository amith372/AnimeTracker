# prd/97 — The screens that outgrew their route file

**Plan 97. Round fifty-nine's pick, chosen by the user 2026-12-26** from three candidates the round
measured: this one (fresh), Phase 13's finding 1 carried in the pool, and `build_plan.md`'s 49 plan
sections at 67.8% of the file.

> ## ✅ SIGNED OFF 2026-12-26, the day it was written — **all seven questions as recommended, and NOTHING BUILT**
>
> **q1 (a)** `src/components/<screen>/`; **q2 (a)** `app/(tabs)/index.tsx` alone as a pilot; **q3 (a)** the
> pure derivation moves to `src/domain/` first; **q4 (a)** each extracted component gets its own
> `makeStyles`; **q5 (a)** a device walk with the "before" read off the installed app; **q6 (a)** a new
> `__tests__/componentSize.test.ts` holding a floor; **q7** resolved by q5 (a), so **`CJ` is spent** — the
> first letter to move in five rounds.
>
> **q1 was put to the user ALONE as a step-0 gate, all four options, and (d) — declining and closing this
> plan — was live and not taken.** ⚠️ **It was asked with a correction attached: §2.3's precedent claim for
> (a) was false and was withdrawn before the question went out**, which strengthened (b) rather than (a).
> The user chose (a) anyway, on the grouping argument alone. See §2.3.
>
> **STEPS 1-6 ARE ALL BUILDABLE AND NONE IS BUILT** — the signing sitting was a non-code sitting by the
> user's instruction. **Step 1 is a measurement, not a refactor**, and *"step 1 found nothing worth moving"*
> closes the plan (§9).
>
> ⚠️ **THIS PRD CORRECTS ITS OWN ROUND'S PITCH, AND THE CORRECTION IS IN §2.** The candidate was put
> to the user as *"973, 781 and 750 lines"*. Those are the component spans and they are right, but
> **~28% of each span is comments** — `LibraryScreen` is **680 lines of code**, not 973. The
> convention in `CLAUDE.md`'s *"Comment every non-trivial function"* is being **kept** in these files,
> at 30–32% of every line in all three, and a line count does not distinguish the convention working
> from a file sprawling. **The honest number is the code count**, and it is still the finding — but it
> is 1.4× smaller than the number that won the pick.

---

## 1. The problem

**Three route files hold one component function each that is too large to read in one sitting, and
one of them is two screens wearing one name.**

`CLAUDE.md`'s "What this is" states the reason this project exists in the form it does:

> It was first built as a native Kotlin/Jetpack Compose Android app **and rewritten in React Native so
> the person building it can read and explain the code themselves** — which is where `## Conventions`'
> comment-every-non-trivial-function rule comes from, and why it is not allowed to lapse.

The comment rule is kept. **The unit it was meant to make explainable is not**: a reader who opens
`app/(tabs)/index.tsx` to answer "what does the Library screen do" is answering, in one function,
*library list + search + status filter + count scope + grid columns + reconcile banner + MAL-link-lost
banner + monthly sync + push-to-MAL + share + remove-confirm + the login gate + the privacy-consent
gate*. Every one of those is commented. None of them can be read without the other twelve on screen.

**The sharpest form of it is not size at all.** `docs/layout.md` already records what happened,
in the map, as a parenthetical:

```
│   ├── index.tsx               // Library screen — AND the login-and-consent gate
```

That `AND` is the finding. The gate is **lines 397–435** — `consentInputsKnown`, `destination`
(`consentDestination(...)`), the one-shot `flushPendingPrivacyConsent` effect — followed by an early
`return` on `sessionLoading || isGuest === null || malLinked === null || destination === null`. It is
a **different screen with a different job**, reached by every route in the app because the gate is
here and `app/`'s other routes *"sit OUTSIDE `(tabs)/` on purpose: the gate is in `(tabs)/index.tsx`
and would bounce them"* (`docs/layout.md`). It is the most load-bearing thing in the repo's routing
and it lives at the top of the longest component in the repo.

**Why this is not pickable as housekeeping.** A pure refactor changes no behaviour, so it has nothing
to demonstrate; the check can only ask "does everything still work", which is the weakest check this
repo writes and the reason `CLAUDE.md` insists a step end with one. **That is the thing q3 exists to
fix** — the part of these components that is *pure derivation* can move to `src/domain/`, where a Jest
test holds it and the check stops being the only evidence.

---

## 2. The measurement — all of it 2026-12-26, with the instrument named

**Instrument:** `python` over the file's own bytes, splitting on `\n`; component spans taken from the
`^function `/`^export default function ` declaration to the line before the next one; "comment" = a
line whose first non-space characters are `//`, `*` or `/*`; "style" = every line from
`^const useStyles = makeStyles` to EOF. Byte figures from `git cat-file -s`. Routes from `find app -type f`.

### 2.1 The three files

| File | Lines | Bytes | Style block | Comment lines |
|---|---|---|---|---|
| `app/(tabs)/recommend.tsx` | 1,725 | 94,421 | 172 (10%) | 556 (32%) |
| `app/(tabs)/index.tsx` | 1,534 | 88,578 | 157 (10%) | 465 (30%) |
| `app/series/[id].tsx` | 1,221 | 68,402 | 120 (10%) | 397 (32%) |

**Styles are not the bulk** — ~10% in all three, because `makeStyles` keeps them to one object at the
foot of the file. **Comments are ~31% in all three**, and that is the convention being kept.

### 2.2 The three component functions — the number that matters

| Component | Span | **Code** | Comment | Blank | JSX `return` |
|---|---|---|---|---|---|
| `LibraryScreen` (`index.tsx`:97–1069) | 973 | **680** | 268 | 25 | 193 lines, from :877 |
| `SeriesDetailScreen` (`[id].tsx`:74–854) | 781 | **488** | 270 | 23 | 186 lines, from :669 |
| `RecommendScreen` (`recommend.tsx`:142–891) | 750 | **486** | 241 | 23 | 365 lines, from :527 |

**`LibraryScreen`'s 193-line `return` is misleading on its own.** Four JSX fragments are assigned to
local `const`s *before* it — `syncSnackbar` (:537), `moreMenu` (:563), `removeConfirmDialog` (:665),
`pushConfirmDialog` (:685) — so the real JSX is ~530 lines in five pieces, and **487 lines run before
the first one**. That is the pre-JSX logic: 13 `useState`, 6 `useMemo`, 2 `useCallback`, the gate, and
nine derivations (`gridColumns`, `filteredList`, `reconcileRemaining`, `malLinkHasBeenLost`,
`filterCounts`, `pushTargetCount`, `rollupPhrase`, `effectiveScope`, `clearFilters`).

`RecommendScreen` is the mirror image: **18 `useState`**, a 100-line local `load()`, and a 365-line
single `return`.

### 2.3 Where an extraction can go — and the constraint nobody can route around

**Every file under `app/` is a route.** `find app -type f` returns **17 files and 17 routes**; there
is not one non-route file in the tree, and Expo Router's contract (`CLAUDE.md`: *"the file tree under
`app/` **is** the navigation map"*) means adding `app/(tabs)/recommendParts.tsx` would add a
navigable screen. **So nothing can be colocated beside the route file. Every extraction lands in `src/`.**

And `docs/layout.md` says what `src/components/` is for:

> `components/` — **small UI pieces shared by 2+ screens** (poster tile, add-status dialog), plus `ShareListDialog` …

**A component extracted from one screen is not shared by two.** That is q1, and it is a gate rather
than a detail: it decides every path in every step.

⚠️ **THE PRECEDENT THIS PRD FIRST CLAIMED FOR `src/components/web/` IS FALSE, measured 2026-12-26 while
asking q1.** The first draft of this section called `web/` *"a subdirectory whose members are not 'shared
by 2+ screens' either"*. **They all are.** Importers, by grep: `WebShell` → `app/series/preview.tsx` and
`app/series/[id].tsx`; `DetailHeroCard` → the same two; `WebSidebar` → `app/(tabs)/_layout.tsx` and
`WebShell` itself. **Every member satisfies the 2+ rule**, so `web/` is a precedent for **grouping by
concern inside `components/`** — which is real, and carries its own line in `docs/layout.md`'s map — and
**not** a precedent for a single-screen component living there.

**This changes the shape of q1 and the change is not cosmetic.** (a) and (c) both require the *same*
relaxation of the `2+ screens` rule; they differ only in grouping versus flat. **(b) is now the only
option that leaves that rule intact**, which is a point in its favour this PRD did not originally give it.
The recommendation below is kept at (a) on the grouping argument alone, with the precedent claim
withdrawn — stated rather than quietly reconciled, which is the discipline this PRD's own §2 opens with.

### 2.4 What is already extractable, measured

`recommend.tsx` holds **13 sibling components and 3 helpers** beside `RecommendScreen`:

```
138 nonEmptySections<T>()              helper, pure
892 CatchUpKindTabs                    963 SectionHeader       979 CatchUpCard
1012 recommendationSubtitle()          helper, pure
1028 RecommendationCard               1076 WebCatchUpSections  1154 WebForYouSections
1243 useCappedGridWidth()              hook                    1267 WebRecCard
1325 EmptyList                        1351 GenreFilterControl  1439 SortFilterControl
1451 TypeFilterControl                1461 LengthFilterControl 1482 ForYouList
```

`index.tsx` holds **4**: `LibraryEmptyState` (:1070), `SeriesRow` (:1134), `LibraryGridCard` (:1237),
`WebFilterRow` (:1330). `[id].tsx` holds **3**: `HeroActionButton` (:855), `EntryRow` (:896),
`ArcListRow` (:1025).

### 2.5 The shared `useStyles`, which is the real cost of moving any of them

One `makeStyles` per file, called from every component in it:

| File | Style keys | `const styles = useStyles()` call sites |
|---|---|---|
| `recommend.tsx` | 51 | 11 |
| `index.tsx` | 63 | 5 |
| `[id].tsx` | 54 | 4 |

**Moving `CatchUpCard` out of `recommend.tsx` moves `card`, `cardContent`, `cardText`, `titleText`
and `muted` with it** — and `muted` is used by four other components in that file. **There is no clean
cut through a 51-key object**, which is q4 and the reason this plan is not "move 13 files".

### 2.6 Two clearances — do not re-run these

- **The two `EntryRow`s are deliberate, not duplication.** `src/components/EntryRow.tsx` and
  `app/series/[id].tsx`:896 are different components on purpose: the shared one's header says so in
  terms, citing `prd/12` §5 — Detail's rows carry ⓘ and × `IconButton`s, react-native-web renders an
  `accessibilityRole="button"` `Pressable` and each `IconButton` as real `<button>` elements, HTML
  forbids interactive content inside a button, and the nested version *"logged `validateDOMNesting` on
  every Detail render"*. The shared row is legal only because `accessibilityRole="checkbox"` is absent
  from react-native-web's `roleComponents` map and renders a `div`. **Folding Detail's row into the
  shared one is a known-broken move.**
- **`SectionHeader` is not a duplicate of `src/components/SectionLabel.tsx`.** `SectionLabel` is the
  app's one eyebrow treatment (12px, `letterSpacing: 0`, `textFaint`, replacing nine hand-rolled
  uppercase labels); `SectionHeader` is a `SectionList` sticky header at `variant="titleSmall"` whose
  opaque background is load-bearing. Different role, different type scale.

### 2.7 What this plan is NOT, measured

- **Not Phase 13's finding 1.** Re-measured the same day and holding exactly — **0 `React.memo`** in
  `app/` or `src/`, **13 inline `renderItem={`** closures across 8 files — and it stays in the pool.
  It overlaps these same three files, so **whichever lands first makes the other cheaper**; it is not
  folded in because its premise (that it costs anything on a real library) is still unmeasured and its
  step 0 is a device reading.
- **Not a comment cull.** The 31% stays. Extracting moves a comment to the top of the file it now
  explains; it does not delete one.

---

## 3. Success criteria

1. ~~**No component function in `app/` exceeds 400 lines of code**~~ ✅ **RESTATED 2026-12-26 BY STEP 1,
   AT THE USER'S DECISION — the 400 was unreachable by the steps this plan actually has.** Step 1 measured
   `LibraryScreen` at **680 code lines decomposing exactly**, of which steps 2-4 remove **99** (the gate's
   72 and the derivation's 27) and step 3 removes **zero**, all four of its targets already being sibling
   functions outside the component. **The remaining mass is 332 code lines of JSX in two render branches
   that no step in §8 names** — 49% of the component. **So the criterion is: `LibraryScreen` comes out of
   steps 2-4 at or under 600 code lines**, counted by §2's instrument, with the figure and its date written
   into the step that lands it. The expected landing is **581**. **The two render branches are NOT folded
   in** — they are a named, unbuilt candidate in `build_plan.md`'s *"What is still owed"*, so the next
   round inherits a measurement rather than a sweep. ⚠️ **This is a criterion weakened to what the work
   reaches, and it is recorded as that rather than as a target met.**
2. **The login-and-consent gate is readable without the Library screen around it** — whatever q1
   decides, a reader looking for "what decides where a cold start lands" opens one named thing.
3. **The pure derivation that moves is tested.** Every function extracted to `src/domain/` gains Jest
   cases with figures derived on paper from the inputs (`CLAUDE.md`), never read off what the current
   code returns.
4. **Behaviour is unchanged**, and the check in §8 is what establishes it on a device.
5. **`__tests__/setupPointers.test.ts` stays green.** It reads `docs/layout.md` and asserts paths **in
   both directions** — *"every path the tree below names resolves, and every directory under `app/` and
   `src/` is named here"* (plan 87 step 4, 2026-12-19). This criterion is **mechanically held**, which
   is the one place in this plan where that is true.
6. **`app/` still has exactly one file per route.** No extraction adds a navigable screen.

---

## 4. Scope

**In:**

- `app/(tabs)/index.tsx` — the pilot under q2 (a), whichever q2 answers.
- Whatever destination q1 names, plus its line in `docs/layout.md`.
- The pure derivation named by q3, plus its tests.
- One check, one letter (q7).

**Out, explicitly:**

- **`React.memo` and the 13 `renderItem` closures.** Pool entry, unmeasured premise, device reading first.
- **Any behaviour change.** If a seam cannot be cut without changing what the screen does, the seam is
  not cut; it is written up and put back to the user.
- **Folding `app/series/[id].tsx`'s `EntryRow` into `src/components/EntryRow.tsx`** — §2.6, known broken.
- **Touching the comments.** Not a reduction, not a rewrite, not a "while we are here".
- **`src/` itself.** The repositories and `src/domain/` are not swept; the pool records both directions
  as exhausted and this plan adds to `src/domain/`, it does not reorganise it.
- **The other two files**, unless q2 says otherwise.

---

## 5. Constraints

1. **Expo Router owns `app/`.** Any file added there is a route. Non-negotiable, §2.3.
2. **`docs/layout.md` must be edited in the same step as any new directory — and a step that forgets
   goes RED rather than silent.** ✅ `__tests__/setupPointers.test.ts` has read this file since
   2026-12-19 (plan 87 step 4) and asserts paths in both directions, so **a new `src/` directory that
   the map does not name fails the suite**. This is the opposite of the usual hazard here and it is
   worth stating plainly: the fail-safe direction is the good one. ⚠️ **It does NOT assert the map's
   counts** — the file says so itself, and *"`components/`"*'s own description is prose the test cannot
   read. So q1's rule-sentence edit is still on the session, even though the directory is not.
3. **A new rule about `CLAUDE.md`, `SPECS.md`, `build_plan.md` or `CHECKS.md` goes in
   `__tests__/specsPointers.test.ts`** (plan 95). A rule about `docs/layout.md` goes in
   **`setupPointers.test.ts`**, which already owns that document — one file per document family, and
   this family has its file. **No new test file is needed for the map**, only for q6's size arm.
4. **Comment density is a floor, not a ceiling.** A file that comes out of this at 15% commented has
   failed, whatever its line count.
5. **`CLAUDE.md` prefers small reviewable steps and says "when unsure how far to go, do less".** Three
   screens in one plan is the thing that rule is about.
6. **No step may leave the app uninstallable on Android** — the bar every phase was held to.

---

## 6. Edge cases

1. **A seam that is not there.** `LibraryScreen`'s `destination` is consumed by an early `return` and
   by the `flushPendingPrivacyConsent` effect; the effect's comment says *"on failure nothing retries
   it here"*, and `setFlushFailed` feeds JSX 400 lines below. **Extracting the gate means deciding what
   crosses the boundary**, and if that is six props the extraction has made things worse. Measure the
   prop count before committing to it.
2. **`muted` and the 51-key object.** §2.5. If splitting the style object means duplicating a key, the
   duplication is the new defect — `SectionLabel.tsx`'s own header is a 9-way version of exactly that.
3. **A "pure" derivation that is not pure.** `filteredList`, `filterCounts` and `rollupPhrase` look
   pure, but at least `rollupPhrase` already calls `libraryTotals` and `progressPhrase` from
   `src/domain/`. The extractable part may be thinner than it looks — **measure what is actually
   screen-local before promising a test**, or the test is a test of code that was already tested.
4. **The check's "before" cannot be re-read after a rebuild.** Check `AS`'s trap. The Library screen's
   current behaviour exists only in the installed app; **say so first, not last**, or the check
   establishes nothing.
5. **A concurrent session.** `build_plan.md` and `CHECKS.md` are the shared files; nine collisions are
   on record. Re-read before writing, and again before committing.
6. **The line count comes back.** Nothing in this repo counts component lines, and nothing will unless
   a test does. **If no test holds criterion 1, it is true on the day it lands and unverified after** —
   which is `CLAUDE.md`'s *"a false claim about a mechanism is invisible to any test"* pointed at this
   plan's own success criterion. Named, not solved; q6 is where it is decided.

---

## 7. Open questions

### q1 — ✅ ANSWERED (a). Asked ALONE, as a step-0 gate. Where does an extracted single-screen component live?

`src/components/` is documented as *"small UI pieces shared by 2+ screens"*; nothing can sit beside a
route file (§2.3). Every later step depends on the answer, so it is asked first and alone.

- **(a) `src/components/<screen>/` — a subdirectory per screen. ← recommended, on the grouping argument alone.**
  ⚠️ **THE PRECEDENT ARGUMENT FOR THIS OPTION IS WITHDRAWN — see §2.3.** `src/components/web/` groups by
  concern, but all three of its members are genuinely shared by 2+ screens, so it does **not** license a
  single-screen component under `components/`. What survives is narrower and still true: **a subdirectory
  under `components/` is an established shape**, with its own line in the map. Cost: one line in the map per
  subdirectory — **test-enforced per constraint 2, so it cannot be silently skipped** — **plus the same
  relaxation of the `2+ screens` sentence that (c) needs**, which is prose and is not enforced. The case
  over (c) is inventory: 13 extractions from `recommend.tsx` landing flat would take `src/components/` from
  28 files to 41 with nothing saying which screen each belongs to. No new top-level concept, no route risk,
  and a component that later *does* get a second caller moves up one directory rather than across the tree.
- **(b) `src/screens/<screen>/` — a new top-level directory; the route file becomes a thin shell that
  re-exports.** Architecturally the cleanest for a 973-line screen and the usual Expo Router answer.
  ✅ **STRENGTHENED by §2.3's correction: it is the ONLY option that leaves `src/components/`'s `2+ screens`
  rule intact**, because it never puts a single-screen component under `components/` at all. Cost: a new
  top-level concept in `src/`, a `docs/layout.md` section rather than a line, and 17 route files that now
  all lie about where their screen is — a half-migration is worse than either end.
- **(c) Flat in `src/components/`, and relax the rule to "shared by 2+ screens, or extracted from a
  screen that outgrew one file".** Smallest edit. Cost: `src/components/` is already 28 files and this
  removes the only thing keeping it from being 60; the rule is the only inventory control there is.
- **(d) Decline — keep them in the route files, and close this plan.** Live, and cheap. The files are
  comprehensively commented and the app works; "too long to read" is a judgment, not a defect, and §2's
  own correction cut the headline figure by 1.4×.

### q2 — ✅ ANSWERED (a). One screen or three, and which first?

- **(a) `app/(tabs)/index.tsx` alone, as a pilot, with its own check; then re-decide. ← recommended.**
  The worst of the three by code count (680) and the only one holding a second screen (§1). Constraint 5
  and `CLAUDE.md`'s *"do less and check in"*. Cost: two of three files stay as they are, and the plan
  does not finish what it names.
- **(b) All three, one step each.** Finishes the finding. Cost: three weak checks instead of one, and
  the third lands long after the first has been reviewed.
- **(c) `recommend.tsx` first** — 13 siblings already shaped like exports, so it moves most per step.
  Cost: it is the *easy* one, and the gate (the actual finding) waits.

### q3 — ✅ ANSWERED (a). Does pure derivation move to `src/domain/`, where a test can hold it?

The part of criterion 3 that turns a weak check into a real one.

- **(a) Yes, and it is the FIRST thing that moves in any step. ← recommended.** `filteredList`,
  `filterCounts` and `effectiveScope` are candidates; each becomes a function with paper-derived Jest
  cases. Cost: edge case 3 — some of it is already thin wrappers over tested `src/domain/` code, so the
  real yield is unknown until measured, and the step must report the measurement honestly even if the
  answer is "two functions, 30 lines".
- **(b) No — move presentational components only.** Smaller and more predictable. Cost: the plan keeps
  the weakest possible check and gains nothing a test can hold.
- **(c) Both, in one step.** Cost: a step that moves logic *and* JSX has no reviewable middle.

### q4 — ✅ ANSWERED (a). What happens to the shared `makeStyles` object?

51/63/54 keys, 11/5/4 call sites (§2.5).

- **(a) Each extracted component gets its own `makeStyles` with only the keys it uses; a key used by
  both sides is duplicated ONLY if it differs, otherwise it stays with the parent and is passed. ← recommended.**
  Keeps styles beside the component they style, which is what `makeStyles` is for. Cost: edge case 2 —
  the step must state how many keys it duplicated, and a non-zero count is a finding, not a detail.
- **(b) Pass `styles` down as a prop.** Zero duplication. Cost: every extracted component is coupled to
  its parent's 51-key object and cannot be read alone, which is the problem restated.
- **(c) One shared `makeStyles` module per screen directory, imported by parent and children.** Cost:
  the object stays 51 keys and moves one file over; nothing is actually cut.

### q5 — ✅ ANSWERED (a). The check

- **(a) A device walk of the Library screen, every control and every empty state, with the "before"
  read off the INSTALLED app first and the ordering trap stated in the first sentence. ← recommended.**
  It is the only thing that can establish "behaviour unchanged". Cost: it is broad and weak, and the
  plan should say so rather than dress it up.
- **(b) Tests and typecheck only, no device check.** Cost: `CLAUDE.md` — *"An agent verifying its own
  work only proves the code does what the agent thought, which is the half already known."* Not available.
- **(c) (a) plus a screenshot pair.** Cost: no baseline exists and this machine cannot make one after
  the fact (edge case 4).

### q6 — ✅ ANSWERED (a), AND ITS ARM'S SHAPE DECIDED 2026-12-26 BY STEP 1. Does a test hold criterion 1's line ceiling?

⚠️ **Step 1 found that (a) as worded could not be written green.** The census of all **56** component
functions in `app/` returns **four over 400** — `LibraryScreen` **680**, `SeriesDetailScreen` **488**,
`RecommendScreen` **486** and **`AccountScreen` 462** (`app/onboarding/account.tsx`:164), the last of which
this PRD never measured because §2 ranked by **file** and that file is 38,812 bytes / 764 lines, under half
the biggest, while holding **60% of itself in one component**. q2 (a) scoped the work to `index.tsx` alone,
so three of the four were never in scope to fix. **The user's decision: the arm asserts a floor over
today's four, NAMED** — no *new* `app/` component goes over 400, and the four current ones are listed as
dated exceptions that **may only shrink**. Green on landing, and each exception is a standing record of
unfinished work rather than a number the arm quietly tolerates.

Edge case 6: nothing counts component lines, so criterion 1 decays silently the day it lands.

- **(a) Yes — one arm in a new `__tests__/componentSize.test.ts`, asserting a FLOOR-shaped bound (no
  component function in `app/` over 400 code lines) rather than a pin on today's figures. ← recommended.**
  `build_plan.md`'s standing lesson: wrong predictions keep landing on the non-vacuity assertion, so use
  floors, never pins. Cost: a new test file, and a parser for component spans in a test — which is real
  code and can itself be wrong.
- **(b) No.** The figure is written once with its date and not re-verified, which is `CLAUDE.md`'s rule
  for a documentation fact no test can hold. Cost: it *can* be held by a test, so this is choosing not to.
- **(c) Fold the arm into `__tests__/deadCode.test.ts`.** Cost: that file's subject is leftovers, not
  size; one file per family (plan 95) and this is a different family.

### q7 — ✅ RESOLVED BY q5 (a): `CJ` IS SPENT. Check letter?

**`CJ` under q5 (a) or (c); none under q5 (b).** Re-read in the working tree twice before the claim and
`CJ` was free both times; `git status` held only this PRD and `git log` showed no commit this session did
not make. **Claimed conditionally** — if q5 (b) were taken this plan would spend no letter.

✅ **RESOLVED THE SAME DAY: q5 was answered (a), so `CJ` IS SPENT** and `build_plan.md`'s letter line
advanced to **`CK`** in the same edit that spent it. **`CJ` belongs to step 6** and is deliberately **not
yet written into `CHECKS.md`** — a check is written there when its step lands, not when its letter is
taken, and `build_plan.md` is the authority for what a check *is* until then.

⚠️ **This is the first letter to move in five rounds** (`prd/93`, `94`, `95` and `96` each claimed none),
which matters for one reason: **four rounds running have read this line expecting it to be unchanged.**
The next round must re-read it rather than carry `CJ` forward from memory.

---

## 8. Implementation plan

**Step 0 — q1, asked alone.** ✅ **DONE 2026-12-26.** All four options put, including (d); answered **(a)**, with §2.3's correction attached. No code, no files.

**Step 1 — measure the seam before cutting it.** For the screen q2 picks: count what actually crosses
each candidate boundary (edge case 1's prop count, edge case 3's already-pure derivation, q4's key
overlap). **Output is a measurement written into `build_plan.md`'s plan 97 heading, not a refactor** —
and if it says a seam costs more than it saves, that seam is dropped and the step says so. No check.

**Step 2 — the derivation, under q3 (a).** Move what step 1 found to `src/domain/`, with Jest cases
derived on paper. Ends with `npx jest` and `npx tsc --noEmit`. No device check; nothing user-visible moved.

**Step 3 — the components, into `src/components/library/` (q1 (a)).** Move them there, with q4 (a)'s key
rule applied and the duplicated-key count reported as a finding. **Edit `docs/layout.md` in the same
commit** — constraint 2, and `setupPointers` goes red otherwise, which is the enforcement working. **Also
relax `components/`'s `2+ screens` sentence in that same edit**, since q1 (a) needs it and §2.3 withdrew
the claim that `web/` already licensed it. Ends with `npx tsc --noEmit`.

**Step 4 — the gate (q2 (a) is taken, so this step exists).** The one extraction that is a finding rather
than a tidy: `index.tsx`:397-435, the login-and-consent gate. **Only if step 1's prop count says it is
worth it** — edge case 1, where six props means the extraction has made things worse.

**Step 5 — the test, under q6 (a), in the shape step 1's census forced.** `__tests__/componentSize.test.ts`:
no *new* component function in `app/` over **400** code lines, with today's four — `LibraryScreen`,
`SeriesDetailScreen` **488**, `RecommendScreen` **486**, `AccountScreen` **462** — named as dated exceptions
that may only shrink. **Floor-shaped in both halves**: the 400 cannot be relaxed and an exception cannot
grow. The span parser is real code and can be wrong, so **prove it by mutation** (plan 95's bar), and give
it a non-vacuity assertion anchored at index 0, not one a JSDoc can satisfy.

**Step 6 — the check (q5), and the bookkeeping.** Hand over `CJ` with the ordering trap in its first
sentence. Compress plan 97 to its heading, advance the letter line, and update the State-of-play block
and "One PRD per sitting" in the same commit.

---

## 9. What this PRD does not know

- ~~**Whether any seam is worth cutting.** Step 1 is a measurement precisely because this is unknown, and
  **"step 1 found nothing worth moving" is an acceptable outcome** that closes the plan.~~ ✅ **ANSWERED
  2026-12-26 BY STEP 1, AND NOT THAT WAY: three seams are worth cutting and the plan still could not reach
  its own criterion 1.** The gate costs **zero props in and three values out** (`session` crosses zero
  times; `malLinked` crosses only because `useMalLinkStatus` is not TanStack-cached), **3 of 63 style keys**
  cross a boundary and all three are one-liners, and `WebFilterRow`'s six are sole-owned. The honest
  outcome was neither "nothing worth moving" nor the criterion met — it was **cheap seams and a ceiling
  181 lines away**, which §9 had no word for.
- ~~**How much of the derivation is genuinely screen-local** (edge case 3).~~ ✅ **MEASURED: three functions,
  27 code lines** — `filteredList` 12, `gridColumns` 10, `filterCounts` 5. Four of the nine derivations are
  one-line wrappers over tested `src/domain/` code and `destination` is a fifth, so edge case 3's warning
  was right and q3 (a)'s own worst case (*"two functions, 30 lines"*) is met almost exactly.
- ~~**Whether `src/components/web/` is a precedent or a mistake nobody has revisited.**~~ ✅ **ANSWERED
  2026-12-26, BEFORE q1 WAS PUT: it is neither — all three members are genuinely shared by 2+ screens**
  (importers in §2.3), so it never licensed a single-screen component and the precedent argument was
  withdrawn. q1 (a) was chosen on grouping alone. The entry as written:
- **Whether `src/components/web/` is a precedent or a mistake nobody has revisited.** q1 (a) rests on it
  being a precedent; the user may know it was neither considered nor liked.
- **What a real library does to these screens.** Phase 13's finding 1 is in the pool for that reason,
  and this plan inherits the same ignorance about the device.
