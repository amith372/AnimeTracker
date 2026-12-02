# prd/64 — The subtree nobody hides on web

Round forty-five, 2026-11-30. **Plan 78. Check `BO`.**

**An inherited candidate — the last live entry in the pool**, carried since round thirty-eight, put
up against three the round brought: the same two props read as a question about *what they are for*
(the repo holds two incompatible beliefs about a labelled `Pressable`'s subtree), the wildcard CORS
header against the repo's own never-a-wildcard rule, and `mal-import`'s `MAX_IDS_PER_REQUEST = 100`
sitting above the 150 s idle ceiling plan 55 measured. **The user chose this one**, and asked for
planning and no code in the sitting.

---

## SIGNED OFF 2026-12-02 — all seven as recommended, and the q1 read falsified this PRD's finding 5

**q1 = (a), read it.** Done in the sign-off sitting, as plan 78 **step 0**:
`docs/research/aria-state-attributes.md` gained a second dated reading (findings 10-15, +515 lines,
the existing nine **byte-identical**, `__tests__/vendorFacts.test.ts` 41/41 green), and
`docs/research/README.md`'s row was corrected because both halves of what it said had become false.
**Three things it settled, and the first two are corrections to this file:**

1. **Finding 5 named the wrong source.** **Core-AAM 1.2 does not mention "children presentational"
   at all** — zero occurrences, and it has no "Excluding Elements from the Accessibility Tree"
   section. The rule is **[ARIA12] §7.1**, which this repo's file already had open, and the mapping
   spec that carries it is **Core-AAM 1.1 §5.1.1** — the actual Recommendation on that track, where
   1.2 is a Candidate Recommendation Draft whose own Status section says "It is inappropriate to cite
   this document as other than a work in progress". **So the header's "a real limit" pointed at the
   wrong page**, and the gap it named closes from a direction nobody expected.
2. **`button`'s value is `True`, but it is a `SHOULD NOT` and it expressly keeps the text.**
   §5.2.9: "User agents SHOULD NOT expose descendants of this element through the platform
   accessibility API." And §7.1's bullet ends: **"However, the text content of any excluded
   descendants is included."** So the harm is **not** zero — the badge's "New season!" text is in the
   tree today. **q1's conditional premise fails on two independent grounds, either sufficient:** the
   strength is SHOULD NOT rather than MUST NOT, and the scope is descendant *elements* while their
   *text* is kept.
3. **And that is what justifies the plan, rather than consistency.** `aria-hidden` is a bullet of the
   **same** §7.1 SHOULD NOT sentence, with one asymmetry **in this plan's favour**: it says "including
   their descendants" and carries **no text-content carve-out**. So it is the one instrument that
   reaches what `button`'s own characteristic leaves behind. **Criterion 3 is therefore the point of
   this plan and not a side effect** — the opposite of what a zero-harm answer would have made it.

**q2 = replace both props with `aria-hidden`.** One attribute per site; the pair leaves the repo.
**q3 = inline, with a comment at each site.** `webAria.ts` untouched, on its own stated criterion.
**q4 = (a), all three sites**, the grid card's badge included — **and on native that clause is a
behaviour change, not a spelling one.**
**q5 = leave the status `Text`, and record the REAL reason.** ⚠️ **The reason q5's own text gave is
void**: it said "under q1 = zero-harm nothing inside the button is exposed anyway", and the read
falsified exactly that. **The reason that survives, and the one step 4 must write down:** by this
argument the row's *entire* subtree is redundant with its label — title, status, cover, chevron —
which is what children-presentational exists for, and §7.1 keeps the text precisely so a user agent
that ignores the characteristic still conveys something. Hiding one `Text` and not the other four
would be arbitrary. **The badge is separable because it is the only node that is decoration layered
*on* the content rather than part of it.**
**q6 = extend `__tests__/announcedControls.test.ts`.**
**q7 = the attribute AND the accessibility tree**, read in the browser devtools.

### Reading the answers together — two interactions no question contained

**1. q2's answer creates a spec tension, and q7's answer is the only thing that can observe it.**
`aria-hidden` is a **global** ARIA attribute, and Presentational Roles Conflict Resolution says an
element carrying global WAI-ARIA states **MUST** be exposed with its implicit role — while §7.2's
parallel MUST carves out "and do not have `aria-hidden` set to true" and Conflict Resolution carries
**no** equivalent qualifier. The read recorded the tension and **declined to resolve it**, which is
correct for that file. **It does not change q2's answer, and the derivation is what matters:** the
worst case on web is the badge element being exposed with its implicit role, which is **exactly the
status quo**, and on native `aria-hidden` is byte-for-byte what the two props do today — so this
cannot be worse than what ships now. **But it is why check `BO`'s tree clause earns its place.**

**2. The meter can never satisfy `BO`'s tree clause, so the check's ordering is wrong as drafted.**
Finding 4 measured that the meter's hidden subtree holds **no `Text` at all** — and what §7.1 keeps
in the tree is precisely the **text content** of excluded descendants. **So the meter's empty `View`s
were already SHOULD-NOT-exposed, and hiding them changes nothing observable.** The badge is the only
site where the tree can change, and the badge is the clause **edge case 6 says may be unreachable**:
`new_season_available` has never been written by real data, and setting it by hand needs SQL the user
cannot run. **So `BO` is restated at the end of this file:** clause 1 (the attribute) covers all
three sites and is what gates the code; clause 2 (the tree) applies to the badge alone, is the only
clause that observes an *effect*, and **may be unrunnable** — in which case the plan ships with the
attribute verified and the effect not, **stated now rather than discovered at the check**. **Plan 63
is what would make it reachable.**

**Nothing else moved.** Step 0 is done; steps 1-5 stand as written, with step 4 carrying q5's
corrected reason and step 1 carrying three sites rather than two.

> ## ⚠️ The entry's own verdict is wrong twice, and both corrections make the plan SMALLER
>
> The entry closes: "**So this is the weakest of the three and is listed to be *decided* rather than
> assumed worth doing**; it is also **the only one of the three that would be a fourth convention
> rather than the end of one, which is exactly why plan 70 refused it**."
>
> **1. It is not a fourth convention. It is plan 70's convention, one pair of props short of
> finished.** `aria-hidden` is forwarded by react-native-web (`forwardedProps/index.js`:41) **and**
> mapped by React Native itself onto the exact two props both sites write by hand
> (`View.js`:71-76 — finding 2). So there is a single spelling both platforms read, which is the
> premise plan 70's refusal lacked. Extending the convention **shrinks** the documented exception
> list in `__tests__/announcedControls.test.ts` instead of adding a fourth entry to it.
>
> **2. It prices a harm our own research file does not establish.** The entry says "worst case a
> stray 'NEW' reachable in a screen reader's browse mode". That is a claim about the accessibility
> *tree*, and `docs/research/aria-state-attributes.md`:193 names **Children Presentational** as one
> of `button`'s characteristic rows **without recording its value** — while that file's own header
> says Core-AAM 1.2, "where 'is this state *exposed* to the platform accessibility API' is actually
> specified", was **deliberately not read** and is "a real limit". The row's existence is ours; its
> value is not. So the harm is unestablished **in either direction**, which is what q1 asks. (And
> the stray node, if there is one, reads "New season!" — not "NEW".)
>
> **What survives intact:** both props really are dropped on web (finding 1), and the repo really
> does rely on them (findings 4 and 6). The defect is real; the entry is wrong about its size and
> about what fixing it costs.

---

## The carried entry, in full, as `build_plan.md` held it

> - **The props that hide a subtree are dropped on web too, and the repo relies on them twice.**
>   `accessibilityElementsHidden` and `importantForAccessibility` are absent from the same
>   forwarded-prop allowlist, so `ProgressMeter.tsx`:75-76 and the NEW badge `Chip` at
>   `app/(tabs)/index.tsx`:1058 are **not hidden on web**. **The harm is measured, not assumed, and it
>   is small** (`prd/56` finding 10): the meter's hidden subtree holds **no `Text` at all**, so there
>   is nothing to announce, and the badge's row already carries "New season available" in its own
>   label — worst case a stray "NEW" reachable in a screen reader's browse mode. **So this is the
>   weakest of the three and is listed to be *decided* rather than assumed worth doing**; it is also
>   the only one of the three that would be a fourth convention rather than the end of one, which is
>   exactly why plan 70 refused it.

**Line-number drift, for the record and because it is the third time on this one entry:** the badge
`Chip` is `app/(tabs)/index.tsx`:**1121**. The entry says 1058; round forty-one corrected that to
1085; it is 1121 as of `6c7461f`. **Cite the symbol, not the line, in anything durable** — the
`Chip` is identifiable by `styles.newBadge`, which is the only use of that style key in the repo.

---

## What was verified in the sitting

Ten findings. **Four change the plan** (2, 3, 6 and 8); finding 5 is what q1 exists to settle, and
finding 9 is what makes the guard mandatory rather than tidy.

Versions, because every claim below is a read of installed source: **react-native 0.86.2**,
**react-native-web 0.21.2**, **react-native-paper** as installed.

### Finding 1 — the entry's central claim holds, and it is stronger than "absent"

`node_modules/react-native-web/dist/modules/forwardedProps/index.js` is 165 lines and exports seven
groups. `accessibilityProps` carries **48 `aria-*` keys** and **46 deprecated `accessibility*`
aliases** — including `accessibilityHidden` (:89), the deprecated alias of `aria-hidden`. **Neither
`accessibilityElementsHidden` nor `importantForAccessibility` appears in any group**, deprecated
block included:

```
grep -n "accessibilityElementsHidden\|importantForAccessibility" \
  node_modules/react-native-web/dist/modules/forwardedProps/index.js   # -> nothing
```

So there is no alias and no fallback path: both props are dropped before the DOM, at every site, on
every web build. **This is the claim re-tested rather than the subject re-read** — the standing
lesson from round forty-four.

### Finding 2 — one prop does both halves, and React Native itself is what makes that true

`'aria-hidden': true` is forwarded (`forwardedProps/index.js`:41). And RN's own
`Libraries/Components/View/View.js`:71-76:

```js
if (ariaHidden !== undefined) {
  processedProps.accessibilityElementsHidden = ariaHidden;
  if (ariaHidden === true) {
    processedProps.importantForAccessibility = 'no-hide-descendants';
  }
}
```

That is **byte-for-byte what both sites write by hand**, and the hand-written pair is a *platform*
pair rather than a belt-and-braces one: `importantForAccessibility` is `@platform android`
(`ViewAccessibility.d.ts`:268) and `accessibilityElementsHidden` is `@platform ios` (:289). It is
also typed — `'aria-hidden'?: boolean | undefined` at `ViewAccessibility.d.ts`:93 — so it is not one
of the untyped web-only attributes `src/a11y/webAria.ts` was built for.

**So `aria-hidden` is a strict superset of what is written today: identical native behaviour, plus
the one web attribute the allowlist carries.** This is the finding that turns the plan from "pick a
convention" into a two-line replacement.

**One asymmetry, recorded because it is invisible:** `aria-hidden={false}` sets the iOS prop to
`false` and leaves Android's **unset**. Both sites are unconditional `true`, so it does not bite
here — but a future conditional site cannot assume the two halves move together. Edge case 3.

### Finding 3 — this is plan 70's convention, not a fourth one

`__tests__/announcedControls.test.ts`'s header states the rule and its exceptions:

> 1. **One `aria-*` prop per state, for every control in the repo.** `aria-expanded` (three sites),
>    `aria-checked` (five), `aria-selected` (two, via `webAria`), `aria-current` (one, via
>    `webAria`) … 2. **`accessibilityState` survives at exactly ONE site, `AppChip.tsx`, and that is
>    deliberate** … 3. **`accessibilityHint` is gone from the repo entirely.**

Plan 70's refusal of this pair rested on there being no single cross-platform spelling for it.
Finding 2 says there is one. **So the honest framing is the opposite of the entry's:** the pair is
the last place in the repo where a prop that the web build silently drops is still being written,
and replacing it ends the convention rather than starting a new one.

### Finding 4 — at the meter site the web harm is zero, measured

`ProgressMeter.tsx`'s hidden subtree is **`View`s only**: two `track` views, a `fill` view and a
`skipped` fill view, with **no `Text` anywhere** and no `CoverImage`. There is no name to compute, so
nothing is announced whether or not the attribute reaches the DOM. Six call sites draw it —
`app/(tabs)/index.tsx`:1117 and :1214, `app/reconcile.tsx`:413, `app/s/[slug].tsx`:657,
`app/series/[id].tsx`:543 and :782 — and the measurement holds at all six, because the subtree does
not vary by call site.

**So the meter's case rests entirely on finding 3's convention argument**, and this plan says so
rather than implying a user-visible win it cannot produce.

### Finding 5 — at the badge site the harm is unestablished, and our own file names the gap

The chain is: the row sets `accessibilityRole="button"` → react-native-web's `roleComponents.button`
emits a real `<button>` element (the `validateDOMNesting` hazard `EntryRow.tsx`:13-19 records) →
ARIA's `button` role carries a **Children Presentational** characteristic. If its value is `True`,
the badge's text is **not** exposed as a separate node on a conforming user agent and the entry's
"stray node in browse mode" does not exist. If it is not, the entry is right and the fix has a small
real payoff.

`docs/research/aria-state-attributes.md`:193 lists that row among `button`'s characteristics —
**the row, not its value** — and the file's header states the limit plainly: Core-AAM 1.2 "is where
'is this state *exposed* to the platform accessibility API' is actually specified", and it was
deliberately not read. **This is exactly the standing rule against answering a vendor question from
memory**, and it is why q1 is asked alone.

### Finding 6 — there is a THIRD site, and it is the one with no hiding at all

`app/(tabs)/index.tsx`:1198-1203, the grid card's NEW badge:

```jsx
{isNew && (
  <View style={styles.gridNewBadge}>
    <Text style={styles.gridNewBadgeText} maxFontSizeMultiplier={1.3}>New season!</Text>
  </View>
)}
```

**Neither prop.** Its twin at :1121 carries both, with a comment giving the warrant — "the row's own
`accessibilityLabel` already says 'New season available', so letting this announce again just
repeats it" — and the grid card's own label ends the same way (:1187, the same
`isNew ? 'New season available' : null` clause). Same flag, same string, same justification, and one
of the two surfaces does not act on it.

**So the two Library surfaces disagree today on *native* as well as on web**, which is outside the
entry's framing entirely (the entry is a web-allowlist entry). **It also widens the candidate, so it
is the user's call — q4.** And it is a second shape: a bare `View`, where the other is a Paper
`Chip`, so "three sites" is two kinds of edit, not three of one.

### Finding 7 — the Chip site's prop path crosses two components, and it still lands where the text is

`Chip` spreads `...rest` onto `Surface` (`Chip.js`:166); `Surface`'s V3 branch spreads its own rest
onto the **inner** of two nested `Animated.View`s (`Surface.js`:115-119); and
`Animated.createAnimatedComponent(View)` hands props to `View.js`, where finding 2's mapping lives.
Chip's `Props` are `$Omit<React.ComponentProps<typeof Surface>, 'mode'> & {...}` (`Chip.d.ts`:7), and
Surface's extend `ViewProps`, so `aria-hidden` **typechecks** at that call site rather than riding
through as an unknown key.

Two consequences: the attribute lands on the view that contains the label text (so the hiding
covers it), and the **outer** wrapper stays unhidden — which is harmless, holding no text of its
own. Whatever is true of `aria-hidden` here is already true of the two props written today: they
travel the identical path.

### Finding 8 — the "where does it live" question is already answered, by `webAria`'s own criterion

`src/a11y/webAria.ts`'s header excludes `aria-checked` and says why:

> **`aria-checked` is deliberately absent from this module.** It is typed by RN, so it needs no cast,
> and its rule is the opposite of the two above: it is **Required** rather than Supported … so a site
> may never omit it. Five sites write it directly for that reason, each with its own comment. **A
> function whose contract is "sometimes omits the key" is the wrong home for an attribute that may
> never be omitted.**

`aria-hidden` is typed by RN (finding 2) and is **unconditional** at every site in scope. By that
stated criterion it is written inline with a comment, exactly as `aria-checked`'s five sites are,
and **`webAria.ts` is not touched at all**. q3 puts this up anyway, because it is the one decision a
later reader is most likely to second-guess.

### Finding 9 — `tsc` cannot catch a misspelling, so the guard is not optional

`webAria.ts`'s header records the probe behind this: **TypeScript does not type-check a JSX attribute
whose name contains a hyphen** — `zzz-nonsense={x}` compiles clean where `zzzNonsense={x}` is a
TS2322 — and react-native-web drops an unknown `aria-*` silently.

So `aria-hiden={true}` would compile, drop on web, **and silently remove the native hiding the two
props provide today.** That is strictly worse than the status quo, and nothing in the toolchain
would say a word. **Replacing two typed props with one untypechecked attribute is a trade, and the
test is what pays for it.** Step 2 is not a nicety.

### Finding 10 — one prose citation names the prop and would go stale

`src/domain/progressMeter.ts`:116 opens its "Why this exists at all" paragraph with "The component is
`accessibilityElementsHidden` on the warrant that the text beside it already spells the same
counts" — a sentence that names a prop the component would no longer carry. The 13-line comment at
`ProgressMeter.tsx`:61-73 is the other half of the same explanation and is correct as written
(it argues about behaviour, not spelling). **One sentence, one file, in scope.**

---

## Success criteria

1. **Every site in scope carries exactly one hiding attribute, and it is `aria-hidden`.** No site
   keeps the two-prop spelling, and no site carries all three.
2. **Native behaviour is unchanged, and the claim is cited rather than asserted** — the comment at
   each site (or one shared comment plus pointers) names `View.js`'s mapping as the reason, the way
   `announcedControls.test.ts` convention 1 names the allowlist.
3. **On web, each site's rendered element carries `aria-hidden="true"`** where today it carries
   neither prop. This is check `BO`, and it is the only user-visible clause in the plan.
4. **A misspelled or deleted attribute fails a test, by name** — finding 9. Under the typecheck's
   blindness to hyphenated names, the test is the only guard there is.
5. **`announcedControls.test.ts`'s exception list SHRINKS**, and its counts are asserted rather than
   described: the hiding pair leaves the repo, and the one-`aria-*`-per-state rule covers it.
6. **Zero behaviour change on native, and zero visual change anywhere.** No migration, no Edge
   Function change, no new dependency, no new file, no screen's layout touched.
7. **Mutation-checked per site**: removing the attribute from each site in turn fails its own
   assertion and no other — the standing bar.
8. **Whatever q1 settles is written down where the next round will find it**, not only in this PRD:
   either into `docs/research/aria-state-attributes.md` (if it is read) or as a one-line "not
   established" note beside the claim (if it is not). A second round must not re-derive this.

---

## Scope

**In**

- `src/components/ProgressMeter.tsx`:74-77 — the two props become `aria-hidden`.
- `app/(tabs)/index.tsx`:1121 — the list row's NEW badge `Chip`, likewise.
- `app/(tabs)/index.tsx`:1198 — the grid card's NEW badge `View`, **if q4 says so** (finding 6).
- `__tests__/announcedControls.test.ts` — the guard and the convention text (finding 3, q6).
- `src/domain/progressMeter.ts`:116 — the one prose sentence naming the old prop (finding 10).
- `docs/research/aria-state-attributes.md` — **only if q1 = read**, as an added finding, never a
  rewrite of what plan 70 recorded.

**Out, explicitly**

- **`src/a11y/webAria.ts`.** Finding 8: by the module's own stated criterion this attribute does not
  belong there. Not touched, not extended, and its test is not reopened.
- **The status `Text` at `index.tsx`:1112 and :1211**, which duplicates `statusLabel` inside the
  same labelled row and is **not** hidden. The asymmetry is real and is recorded in q5, but hiding
  visible text a sighted user reads is a different decision from hiding a decoration, and it is not
  this plan's.
- **Whether a labelled `accessible` `Pressable` exposes its subtree on native at all.** Every
  `Pressable` is `accessible={true}` by default (`Pressable.js`:252), which means the hiding props
  may be redundant on native — the question the round's rival candidate was built on. **If that is
  ever answered "redundant", the answer is to DELETE these attributes, not to spell them
  differently** — and this plan is the cheaper move either way, because one attribute is less to
  delete than two. Out of scope, and it keeps its pool entry.
- **The four other `ProgressMeter` call sites' labels.** `meterAnnouncement` and its test are
  correct and untouched; this plan changes spelling, not what any row announces.
- **`EntryRow.tsx`'s `validateDOMNesting` hazard.** Named in finding 5 only as the mechanism that
  makes the row a real `<button>`. Round thirty-seven cleared it and it is not re-run.

---

## Edge cases

1. **A `Chip` whose `...rest` path changes in a Paper upgrade.** Finding 7's path is three components
   deep. It is the same path the current two props take, so an upgrade that breaks one breaks both —
   no new exposure, but worth the comment naming Surface rather than Chip as the destination.
2. **The outer `Surface` view is not hidden.** It holds no text; if Paper ever moves the label into
   it, the hiding would stop covering the badge **silently**. Only check `BO` would see it.
3. **`aria-hidden={false}`** sets the iOS prop and not the Android one (finding 2). No site in scope
   is conditional; a future one must not assume symmetry.
4. **A misspelled attribute is a regression, not a no-op** (finding 9) — it removes native hiding
   that works today. The mutation for criterion 7 must therefore include a *misspelling*, not only a
   deletion.
5. **`maxFontSizeMultiplier={1.3}` on the grid badge's `Text`** is a visual guard and has nothing to
   do with the hiding; do not fold the two edits into one "a11y cleanup" commit message.
6. **The `NEW` badge draws from a flag no production data has ever set.** `build_plan.md` records
   that `mal-monthly-sync`:133 is the only writer of `new_season_available = true` and that the
   insert above it has been failing — so **`isNew` may be false for every row on the user's own
   device**, and check `BO` needs a row where it is true. **That is the check's real constraint**:
   plan 63 exists to fix that write, and it is unbuilt. The meter site has no such precondition,
   which is why `BO`'s clauses are ordered meter-first.
7. **A screen reader is not available for either platform here** — no device can install TalkBack
   (standing), and nothing pins which browser screen reader the user has. So `BO` reads the
   accessibility tree in devtools instead of listening to it, and criterion 3 is a claim about the
   DOM rather than about speech. Said in the check, not discovered during it.

---

## Constraints

- **No SQL** (standing). This plan needs none.
- **No TalkBack** (standing) — edge case 7, and it is why criterion 2's native half is held by a
  citation rather than by a check.
- **Metro and any device are the user's to start** (standing). `BO` needs the web dev server, so
  **ask**, and `expo start --clear` is required rather than optional: the dev server on this machine
  **does not rebuild on a file change**, which has already invalidated one measurement (the 76×76
  mark). A warm server will show the old DOM and the check will pass or fail for the wrong reason.
- **A check whose subject is a document is not written** (standing, 2026-11-27). Criteria 5 and 8 are
  held by a test and by a file respectively; neither gets a check clause.
- **Cite `SPECS.md`, not `CLAUDE.md`**, for anything in that file. Nothing here is a `SPECS.md` fact:
  this is a how-it-is-built convention, so the citations are `announcedControls.test.ts` and
  `docs/research/aria-state-attributes.md`.
- **No figure read off an implementation.** The site counts here are 2 (the entry's), 3 (with
  finding 6) and 6 (meter call sites) — all from greps recorded above, and all to be re-run at
  build time rather than trusted from this file.

---

## Open questions

**q1 is asked alone.** The ordering lesson has now paid in five plans out of five, and here the
reason is specific: q1 decides what this plan is *for*, which decides whether criterion 3 is the
point of it or a side effect — and under one answer the honest success criterion is "no user-visible
change at all".

**q1. Is the web harm zero, or small-but-real — and do we read to find out?** Finding 5: `button`'s
Children Presentational row is named in our research file without its value, and Core-AAM 1.2, where
exposure is actually specified, was deliberately not read.

- **(a) Read it** — ARIA 1.2's `button` characteristics table for the value, and Core-AAM 1.2's
  Children Presentational mapping for whether the value is an exposure guarantee. Primary sources,
  via the `research` skill, appended to `docs/research/aria-state-attributes.md` as a new finding
  with its own read date. *(Recommended. The fix does not change under either answer, so this is not
  blocking — but the **justification** does, criterion 8 wants the answer written down, and the
  entry has already been carried through four rounds on a harm claim nobody has checked.)*
- **(b) Don't read; build on finding 3's convention argument alone**, and record the harm as
  explicitly unestablished beside the claim. Cheapest, and defensible precisely because the code is
  the same either way.
- **(c) Decline the plan.** Live option, and the entry itself invites it ("listed to be *decided*").
  If the harm turns out to be zero, what is left is a two-line consistency change — real, but it
  **is** the whole of it, and finding 9 means it costs a test to make safely.

**Asked after q1 comes back:**

**q2. One attribute, or three props?** Replace both props with `aria-hidden` (recommended — finding
2 makes it a strict superset, and it is what ends the exception rather than adding to it), or keep
the pair and *add* `aria-hidden` beside it (defensive, and it keeps the typecheck's grip on two of
the three spellings — but it is three props where RN derives two from one, and it leaves the
exception list unchanged), or web-only via `Platform.OS` (not recommended: `webAria.ts` argues
against exactly this branch — "on native these attributes are inert and spreading them is a no-op,
so there is nothing to branch on", and here they are not even inert, they are the native mechanism).

**q3. Inline at each site, or through a helper?** Recommendation **inline, with a comment at each
site**, on `webAria.ts`'s own stated criterion (finding 8) — an attribute that is typed by RN and
never omitted is written where it applies, like `aria-checked`'s five sites. The counter-case is
finding 9: a helper would put the attribute name in one place where a test can name it. **The answer
to that is step 2's test, not a second module**, but the trade is real and is yours.

**q4. Is the grid card's NEW badge in scope — finding 6?** It carries **neither** prop while its twin
carries both, and its row label makes the same claim. **(a) Yes, all three sites** *(recommended —
leaving it makes the plan ship a convention with a visible hole in it, on the surface a wide-web user
actually sees)*. **(b) No, the two the entry names, and the grid badge becomes its own pool entry**
— the conservative reading of "do not widen a candidate without asking", and it is why this is a
question rather than a step. ⚠️ **Note what (a) means: on native it is a behaviour change**, not a
spelling one — one node stops being announced on a phone, and that is the one clause of this plan a
screen reader would hear.

**q5. The status `Text` duplicates `statusLabel` inside the same labelled row and is not hidden.
Leave it?** Recommendation **leave**, and record the asymmetry in the test's convention text so the
next reader does not "finish the job": the badge is decoration, the status line is content a sighted
user reads, and under q1 = zero-harm nothing inside the button is exposed anyway. **The reason this
is a question at all:** it is the clearest evidence that the repo holds two beliefs about what a
labelled subtree announces, and this plan either records that or hides it.

**q6. Where does the guard live?** Recommendation **extend `__tests__/announcedControls.test.ts`** —
convention 1, its counts and its exception list are all already there, and plan 70's precedent is
that this subject has one file. A new file would make two tests that can disagree about what the
convention is. Alternative: a new `__tests__/hiddenSubtrees.test.ts`, which is cleaner to read and
is the wrong shape for the same reason `prd/63` q6 gives.

**q7. `BO`'s shape.** Proposed below: the web build, the browser's accessibility/elements pane, two
clauses, meter first. Confirm, or name a better one. **It needs the web dev server started with
`expo start --clear`, so it needs your go-ahead** — and under q4 = (a), clause 2 needs a library row
whose `new_season_available` is true, which edge case 6 says may not exist on your device.

---

## Implementation plan

Written for q1 = (a), q2 = one attribute, q3 = inline, q4 = (a) all three sites, q6 = extend.
**q1 = (b) drops step 0; q1 = (c) closes the plan after step 0 with no code; q2 = keep-and-add makes
step 1 additive and leaves step 3's sentence alone; q4 = (b) drops the third site from step 1 and
adds a pool entry to step 5.**

**Step 0 — the read. DONE 2026-12-02** (see the sign-off block above — findings 10-15, and it corrected finding 5 of this file). `button`'s Children Presentational value from ARIA 1.2, and
whether Core-AAM 1.2 turns it into an exposure guarantee. **Appended to
`docs/research/aria-state-attributes.md`** as a new finding with its own read date and the source's
own last-modified date — never a rewrite of plan 70's nine findings. **Gate: `npx jest`** (that file
is already covered by `vendorFacts.test.ts`, so a malformed addition fails there), **and the answer
written into this PRD's finding 5 before step 1 starts.** No check — its subject is a document.

**Step 1 — the attribute, at two sites or three.** `ProgressMeter.tsx`:74-77 and
`app/(tabs)/index.tsx`:1121, plus :1198 under q4 = (a). One comment per site naming `View.js`'s
mapping as the warrant for native parity (criterion 2), and the `Chip` site's comment naming
**Surface** as where the attribute lands (edge case 1). **Gate: `npx tsc --noEmit` clean and
`npx jest` green** — and because the typecheck is blind here (finding 9), **the real gate is step 2
and these two steps land together or not at all.**

**Step 2 — the guard**, in `__tests__/announcedControls.test.ts`: `aria-hidden` asserted present at
each site in scope **by name**, the two old props asserted **absent from the repo entirely**, and
convention 1's counts updated. **Gate: the mutation bar per site — delete the attribute at one site
and confirm its own assertion and no other fails; then MISSPELL it at one site and confirm the same**
(edge case 4, and the mutation that matters most, since it is the one the typecheck will not catch).

**Step 3 — the one stale sentence.** `src/domain/progressMeter.ts`:116 stops naming
`accessibilityElementsHidden` and names the attribute the component now carries. **No check — its
subject is a document.**

**Step 4 — the convention text.** `announcedControls.test.ts`'s header: the hiding pair leaves the
exception list, q5's asymmetry is recorded as deliberate, and the one-`aria-*`-per-state rule is
stated as covering hiding too. Same commit as step 2 if that is cleaner; it is bookkeeping, not
behaviour. **No check.**

**Step 5 — the pool.** Retire the entry, and record **both** corrections from the block at the top of
this file — it was not a fourth convention, and its harm claim was never established — plus the
third line-number drift. Under q4 = (b), add the grid badge as a new entry with finding 6's reading
attached so it is not paid for twice.

**Check `BO`** — written at step 1, run by the user, **web only. Restated at sign-off per
interaction 2: the attribute clause gates the code, the tree clause is the only one that observes an
effect, and the tree clause can only ever be satisfied at the badge.**

1. **The attribute, at all three sites.** With the web dev server started fresh
   (`npx expo start --clear` — **required**, see Constraints), open the **Library** and inspect, in
   the browser's **Elements** pane: one list row's progress track, and — switching to the wide-web
   grid — one grid card's track. **Expected:** the element wrapping the two track bars carries
   **`aria-hidden="true"`**, where before this change it carried no hiding attribute at all.
   **Failure is** the attribute absent, or present as
   `accessibilityElementsHidden`/`importantForAccessibility` (which would mean the old spelling is
   still being emitted and nothing changed). **This clause is what gates the code.**
2. **The tree, at the badge only — and it may be unrunnable.** If a row shows the **"New season!"**
   badge, inspect it in the Elements pane (same expectation as clause 1), then open the
   **Accessibility** pane and confirm the badge's **"New season!" text node is GONE** from the
   computed tree. **That is the one place an effect is observable**: §7.1 keeps the *text content* of
   excluded descendants, so the badge's text is in the tree today and the meter's — which holds no
   text at all — never was. **If no row on your Library shows the badge, say so and skip this
   clause.** `new_season_available` has never been written by real data (plan 63 is the fix), and
   setting it by hand needs SQL. The plan then ships with the attribute verified and the effect not.
3. **Nothing on any screen may look different.** A shifted badge, a changed track height or a
   missing chip is a failure of this step even if clause 1 passes.

*What this check does NOT establish, stated up front: it reads the DOM and the computed tree, not a
screen reader, and **no specification constrains whether a screen reader announces a button's
residual text at all** (the q1 read's own bottom line). It says nothing about native, where parity
rests on finding 2's citation of `View.js`:71-76 and on step 2's assertion. There is no device here
that can hear the difference.*
