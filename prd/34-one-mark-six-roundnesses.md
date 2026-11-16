# PRD 34 — One mark, six roundnesses, and how large it gets to be

**Plan 48. Written 2026-11-16 by round twenty of the asking. NOT SIGNED OFF — seven questions, each
with a recommendation. q1 is to be asked and answered alone, before the other six are put at all.**

| | answer |
|---|---|
| **Q1** measure the login column before choosing a size | open — **ask this one alone** |
| **Q2** what rule decides the mark's corner radius | open |
| **Q3** what size the login mark becomes | open |
| **Q4** whether the other six sites move | open |
| **Q5** the dark appearance at field scale | open |
| **Q6** what holds it | open |
| **Q7** the check | open |

**Round twenty's pick. The user chose "the mark's size + its radius" as one PRD** from four
candidates, over the two §4(f) rows, a third `EntryKind`, and the radius alone — on the ground that
the radius question becomes unavoidable the moment the size moves, so the two are one decision about
one component.

**The size half is inherited; the radius half is new this round.** "Let the mark be large" has been
carried since 2026-10-22 (`design_review.md` §5 item 22 clause (b)) and plan 46's sign-off
**unblocked** it by removing the asset work. The radius was found while reading that entry closely
enough to add a finding, which is what the asking is for — and it changes the entry's conclusion.

---

## Problem

### The entry says this is now a one-line change. It is not, and the reason is arithmetic

`build_plan.md`'s "let the mark be large" entry, as corrected 2026-11-15 by `prd/32`'s reading:

> plan 46's 512px `mark.webp` covers a drawn size up to **170px at 3× DPR**, so any size up to there
> is a one-line change with no asset work at all. What is left of this entry is the design decision
> itself.

The asset half of that is right and was verified again for this PRD. The "one line" half is not,
because the line in question is not only a size. `src/components/AtLogoMark.tsx`:25-31:

```tsx
borderRadius: size * (radii.md / 40),
```

The corner radius is **a function of the size**, at a fixed fraction of **0.3**. So the one line
changes two things, and the second of them is untested, off-scale at every site, and — at the sizes
"large" would mean — clips the artwork.

### Six roundnesses of one object

The entry names four draw sites at three sizes ("76, against 64 on the privacy notice and 34/36 in
the headers"). **There are seven sites at six sizes**, and the two it omits are on the page a
stranger lands on:

| site | size | radius the formula gives | nearest `radii` token |
|---|---|---|---|
| `app/onboarding/login.tsx`:67 | 76 | 22.8 | `xl` 22 |
| `app/onboarding/privacy.tsx`:108 | 64 | 19.2 | — (between `lg` and `xl`) |
| `app/s/[slug].tsx`:234 — the "isn't being shared" state | **48** | 14.4 | — (between `md` and `lg`) |
| `src/components/web/WebSidebar.tsx`:54 | 36 | 10.8 | — (between `sm` and `md`) |
| `app/(tabs)/index.tsx`:676 — phone Library header | 36 | 10.8 | — |
| `app/(tabs)/index.tsx`:548 — wide-web Library header | **34** | 10.2 | — |
| `app/s/[slug].tsx`:249 — share page brand row | **26** | 7.8 | `sm` 8 |

**Not one of the six values is on the scale.** `radii` is `{ sm: 8, md: 12, lg: 16, xl: 22, pill:
999 }`; the formula produces 7.8, 10.2, 10.8, 14.4, 19.2 and 22.8. Three land within a pixel of a
token and three sit between two of them.

**`DESIGN.md`:321 — The Scale-First Rule:** *"Before hardcoding a new corner radius, check whether
`sm`/`md`/`lg`/`xl`/`pill` already covers it, or extend the scale in `src/theme/colors.ts` — don't
add a one-off literal."* A computed literal is still a literal; it is six of them rather than one.

**And `DESIGN.md`:318 is now false.** It says *"Two observed one-offs sit outside the scale"* — the
mobile banner's 30px corners and `DetailHeroCard`'s 20px. There are **eight**. The six it misses are
the mark's, and they were missed for a reason worth recording: a design review reads rendered
screens, and this radius is never written down anywhere to be read. It is computed from a
multiplication.

### The rule this repo already built, against this exact failure

`src/theme/colors.ts`:288-305 and `DESIGN.md`:323 — the **Cover-Art Shape Rule**:

> Before this, those sites carried four radii with no relationship to size: a 104px hero cover took
> 16 while a 158px card cover took 12 and the 200px entry popup took 12 as well. **The same object
> drawn at three roundnesses reads as three objects** — that is the whole reason, and it is why a
> call site does not get to choose.

The mark is one object drawn at **six** roundnesses. The stated reason transfers verbatim; the
mechanism does not, and that is q2's whole content: `coverRadius` is documented as the **cover-art**
rule, applied by `CoverImage` alone at thirteen cover sites. A logo mark is not cover art. So this
is not "the mark forgot to call `coverRadius`" — it is "the repo has one radius rule, written for
one object, and a second object has quietly grown its own."

### What the current fraction costs, measured against the asset

Derived from `assets/mark.webp` directly (512×512, RGB), not reasoned about. "Ink" is the dark
linework and subject, thresholded at luminance < 100 — 29,955 of 262,144 pixels. The subject's
bounding box insets are **L 4.5%, T 14.5%, R 15.6%, B 6.1%**, so the artwork reaches close to the
left and bottom edges.

Counting ink pixels that fall **outside** a rounded-rect mask of fraction *f*:

| radius fraction | what it corresponds to | ink pixels clipped |
|---|---|---|
| 0.080 | `sm` 8 at a 100px draw | **0** |
| 0.107 | `lg` 16 at a 150px draw | **0** |
| 0.158 | `md` 12 at a 76px draw | **0** |
| 0.200 | — | **0** |
| 0.250 | — | **0** |
| **0.300** | **the current formula, at every size** | **48** — all four in the bottom-left corner |

**The formula sits at the one value tested that cuts the artwork at all.** Every token radius at
every plausible drawn size cuts nothing, and there is a 0.05 margin of slack above where the formula
already is. 48 pixels of 29,955 is 0.16% and nobody has complained about it — this is not presented
as a visible defect. It is presented as the sign that 0.3 was never derived: it is `radii.md / 40`,
and **40 is `AtLogoMark`'s default `size`, which no call site passes.** The fraction is anchored to a
number the app never draws.

### So the size question is not a design question on its own

At 76 the formula gives 22.8. At the sizes "large" would mean:

| drawn size | formula radius | what a banded rule would give |
|---|---|---|
| 110 | 33.0 | 12 |
| 150 | 45.0 | 16 |
| 170 (the asset's ceiling) | 51.0 | 16 |

A 45px corner on a 150px square is a squircle, not a rounded square, and it is **nearly triple** what
anything else in the app takes at that size. `DESIGN.md`:318's two sanctioned one-offs are 30px and
20px — a 150px mark would carry the largest corner radius in the app by half again, having been
decided by nobody.

**And the radius is load-bearing for the mark's shape, in writing.**
`scripts/assets/generate-mark.py`'s header, explaining why the asset is RGB with no alpha:

> `AtLogoMark` rounds its own corners with `borderRadius`, so transparency is not what makes the
> mark's shape.

The asset is a full-bleed square. The `borderRadius` is the entire shape of the mark. Nothing else
makes it.

### Two things this is *not*

- **It is not plan 46 reopened.** Plan 46 was about bytes and is closed — `AtLogoMark` draws a
  28,446-byte asset and the web export's images are 63,217 bytes. This PRD changes no asset, and
  its recommendations are chosen partly so that it does not have to.
- **It is not a fifth gradient use.** `high-end-visual-design` f7, which raised the login screen in
  the first place, attached its own answer to that half: **do not add a fifth sanctioned gradient
  use** (`DESIGN.md`:457 names the four). Making the existing mark larger is not a new use. Nothing
  here proposes one, and q5 is where the size brushes against the reason the fourth use is damped.

---

## Success criteria

1. **The mark's corner radius comes from one named rule, and that rule clips zero ink pixels at
   every size the app draws.** Falsifiable with the measurement in this document: the script that
   produced the table above, run against the chosen rule, returns 0 where the formula returns 48.
   **This criterion does not depend on q1** — it holds whatever the login size becomes, which is the
   asymmetry worth keeping (`prd/33`'s q1 had the same shape).
2. **Every radius the mark draws is a value on the `radii` scale**, or the scale is extended to
   contain it in `src/theme/colors.ts`. Today six of six are off-scale.
3. **`DESIGN.md`:318 is true again** — the one-offs outside the scale are the two it names, not
   eight.
4. **The login screen's content is fully visible and every control reachable** at every viewport in
   `.design-review/capture/` and at the short web heights q1's measurement names. No clipped glyph,
   no control under the absolutely-positioned attribution.
5. **The login mark's size is a number with a recorded reason and the user's signature on it** —
   which is what item 22 clause (b) asked for in those words ("wants your signature, not a
   lens's"), and the only criterion here that no script can check.

---

## Scope

### In

- The rule that decides `AtLogoMark`'s corner radius, and the dead `size = 40` default the current
  fraction is anchored to.
- The login screen's mark size.
- Whether the other six sites' sizes move, including the unexplained **34 vs 36** pair on the two
  registers of the same Library header.
- One test over the radius rule's arithmetic, and whatever pins the sizes.
- The two `DESIGN.md` lines this makes false or incomplete (318's one-off inventory, and whichever
  bullet states the mark's shape rule once there is one).

### Explicitly out

- **The artwork.** `assets/icon.png` and `assets/mark.webp` are not re-cut, and
  `__tests__/imagePayload.test.ts`'s pinned sha-256 pair does not move — unless q5 is answered the
  one way that needs a second asset, which is why q5 is a question rather than an assumption.
- **A fifth gradient use**, per f7's own answer and `DESIGN.md`:457.
- **`favicon.png` and the icon duplicates.** The third 4.28 MB copy is `prd/33` q6's named
  follow-up, to be scheduled the day plan 47 lands. Nothing here touches `app.json`'s icon slots.
- **The two copy fixes** from the same item 22 — different link weights and the slashed label.
  **Both landed 2026-10-22** (`login.tsx`:140-142 and the "Create an account or log in" label), and
  this PRD confirmed that rather than carrying them forward.
- **The short-viewport tab-bar clipping** in "What is still owed". It is a different surface (the
  tab bar, which the login screen does not have), it is **unreproduced under measurement at every
  height from 900 to 240**, and the standing instruction on it is to ask the user for their own
  `window.innerWidth/innerHeight` rather than design a fix. q1's measurement may incidentally
  produce numbers useful to it; that is a side effect and not a deliverable here.
- **Any other radius in the app.** `DetailHeroCard`'s 20px "should just become `radii.xl`"
  (`DESIGN.md`:318) is a real, tiny, separate thing and is not smuggled in.

---

## Constraints

- **The asset ceiling is 170px at 3× DPR**, from `prd/32`'s measured table and restated in
  `AtLogoMark.tsx`'s header and `generate-mark.py`'s. Above that, a new asset, a regenerated hash
  and a `PINNED` edit. **Any q3 answer at or below 170 costs no asset work; above it costs all of
  it**, which is the single most important number for q3 and the reason 170 is the ceiling in its
  options.
- **`__tests__/imagePayload.test.ts` asserts the bundle holds exactly one image**, by deep equality
  against a one-element list, and pins both `assets/icon.png` and `assets/mark.webp` by sha-256 with
  an error message that explicitly forbids editing a hash to make it pass. A second mark asset — the
  only mechanism by which a dark-appearance variant could exist — **fails that test and requires it
  to be edited deliberately.** That is the cost in q5, stated so the recommendation can be read
  against it.
- **`__tests__/consentBeforeSignup.test.ts`:194 pins the literal string `<AtLogoMark size={64} />`**
  in `privacy.tsx`. The privacy notice's size is already load-bearing for a different plan's test.
  If q4 moves it, that assertion moves with it, and the move has to be deliberate rather than a
  surprise in a failing suite.
- **The mark is a raster, so its gradient cannot be damped per appearance.** `brandGradient`
  (`colors.ts`:169) is pinned in both appearances **on purpose** — *"an icon that changes with the
  system appearance is a different icon"* — and the comment notes the mark *"cannot drift at all"*
  because it is the asset. One file, one appearance, by construction.
- **The 64 KiB image ceiling** (`imagePayload.test.ts`'s `CEILING_BYTES`) binds anything new.
- **The login screen does not scroll.** `login.tsx`:66 is a plain `View` with `flex: 1`,
  `justifyContent: 'center'`, `padding: 24` and `gap: 16` over eight children. There is no
  `ScrollView` anywhere on it, so content that does not fit is simply not reachable. **Arithmetic
  estimate, which is why q1 exists:** the column is roughly 406px of content plus 48px of padding at
  a 76px mark — comfortable at 844, and with no slack at all in a ~500px browser window. That
  estimate uses guessed font metrics and is **not** a measurement; treating it as one is the mistake
  q1 prevents.
- **`MalAttribution` on the login screen is absolutely positioned at `bottom: 24`** and, per the
  owed short-viewport entry, **intercepts pointer events over whatever is beneath it** — at a 200px
  viewport it covered a button and no click could reach it. A taller column pushes the lowest
  control toward that line.
- **`DESIGN.md`'s Scale-First Rule and Cover-Art Shape Rule** both bind, and the second one binds
  `coverRadius` to `CoverImage` and to covers. Widening it is a documented-contract change, not a
  free reuse.

---

## Edge cases

- **The share page's two sites are seen by people who do not have the app**, in a browser, possibly
  in dark mode, and one of them (48) is the whole visual content of the "this list isn't being
  shared" state. Any rule change shows up there first, on the one surface with no session behind it.
- **34 and 36 are the same role on the same screen** in two registers. A banded rule with a boundary
  anywhere between them would give the Library header two different roundnesses depending on window
  width — the exact defect the Cover-Art rule was written against, reintroduced by the fix. Under
  `coverRadius`'s own bands both fall in `sm` (< 72), so that rule is safe here; a mark-specific band
  set is only safe if its first boundary is kept clear of 26–36.
- **A 26px mark takes a radius that cannot exceed 13**, half its side. A single token (`md` 12) would
  make it almost a circle, which is why "one token everywhere" is not among q2's options.
- **3× DPR is the binding density**, not 2×. The 170 ceiling is already the 3× figure.
- **Web and native round corners through different code** — `borderRadius` on an `expo-image`
  becomes a CSS radius on web and a native clip on iOS/Android. The values are the same; the
  antialiasing at a 26px draw is not necessarily.
- **`AtLogoMark` has no `accessibilityLabel` or `alt` at any of the seven sites.** Noted, not fixed:
  it is decorative beside a wordmark at five of them, but at 48 on the share page's empty state it
  is the only graphic on the screen. If q4 touches that site, this is the sitting to decide it in;
  otherwise it belongs in "What is still owed", not here.

---

## The seven questions

**q1 is to be asked alone and answered alone, before q2–q7 are put at all.** This is plan 46's
sign-off lesson, in the form that sitting left it: *when one question's answer changes what another
question costs, ask them in separate rounds, dependency first* — and *a criterion that moves to
accommodate an answer is the failure this ordering prevents.* Here, success criterion 4 is the one at
risk: a size chosen first, then found not to fit, pressures criterion 4 into "fits on a phone"
rather than into "fits". q1 is the measurement that makes criterion 4 unmovable before q3 is asked.

### Q1 — Measure the login column's real height before any size is chosen?

The column does not scroll, is vertically centred, and the only height figure this PRD has is a
paper estimate from guessed font metrics. The harness exists already: Playwright is a devDependency
and `scripts/capture/shot.mjs` is committed, both added 2026-11-12 for the tab-bar sweep, which
measured bounds at every height from 900 down to 240.

- **(a) Yes — measure first, and let the number cap q3.** Report the column's height at a 76px mark
  at 390×844 and at 1440×900 (the two frames in `.design-review/capture/`), plus the shortest
  viewport at which every control is still above the attribution. q3's options then come with a
  ceiling that is measured rather than assumed.
- **(b) No — choose the size from the design and check it afterwards.** Cheaper by one step, and
  the check would catch a size that does not fit. It would catch it *after* sign-off, which is when
  a criterion gets relaxed instead of a size.

**Recommendation: (a).** Two reasons beyond the ordering lesson. The measurement is nearly free —
the script, the dependency and the precedent all exist. And it is the only one of this plan's facts
that cannot be derived on paper: every other number here was. **One cost to state plainly:** it needs
the Metro dev server running against a real browser, which is the user's own machine and the user's
own go-ahead — this plan does not start it unprompted.

### Q2 — What rule decides the mark's corner radius?

- **(a) A `markRadius(size)` in `src/theme/colors.ts`, banded over the existing scale** — the same
  shape as `coverRadius`, beside it, over the same tokens. Keeps `coverRadius`'s documented contract
  ("covers, applied by `CoverImage`") intact while obeying the Scale-First Rule, and puts the rule
  where radius decisions already live and where a test already reaches them.
- **(b) Call `coverRadius(size)` from `AtLogoMark`.** No new function. But it widens a rule whose
  own comment and `DESIGN.md` bullet say it is the *cover-art* rule applied by *one* component, so
  the saving is one function and the cost is two documents that stop being true.
- **(c) Keep it proportional, at a smaller fraction.** E.g. `size * 0.2`, which the table above shows
  clips nothing. Preserves the look at every current site to within a few pixels and is a
  one-character change. It leaves all six values off-scale, so criterion 2 fails by construction.
- **(d) One token everywhere.** Ruled out above by the 26px site, and listed only so it is on the
  record as considered.

**Recommendation: (a).** It is the only option that satisfies both standing rules at once, and the
precedent is exact — this is the Cover-Art Shape Rule's own situation, one object at too many
roundnesses, in a second object. **The band boundaries are a sub-decision to settle in the same
answer**: `coverRadius`'s own (`sm` < 72, `md` ≤ 140, `lg` above) put six of the seven sites on `sm`
8 and the login's 76 on `md` 12, which is a visible tightening at 64 and 76 — from 19.2 and 22.8
down to 8 and 12. If that reads too square, the bands are the thing to argue about, not the
mechanism.

### Q3 — What size does the login mark become?

The entry's whole remainder, and the thing item 22 said wants the user's signature. Today 76, the
app's largest draw; the lens's "96px on a 390px screen is a favicon" was **wrong about the number**
(corrected 2026-11-15) but the complaint it attaches to — the login screen as the least-designed
arrival surface — stands on its own.

- **(a) 76, unchanged.** The honest option: the complaint came from a lens, not from the user, and
  nobody has said the login screen feels thin. Costs nothing and closes the entry.
- **(b) ~110.** Half again. Still unambiguously a mark rather than a field, well inside the asset
  ceiling, and adds ~34px to a column with slack at phone height.
- **(c) ~150.** Nearly double, and the largest size the asset covers with real margin. This is where
  q5 starts to matter and where q1's measurement most likely binds.
- **(d) Up to 170**, the asset's exact ceiling at 3× DPR. No headroom left for a later change.

**Recommendation: (b), ~110**, held lightly and **subject to q1's number**. The reasoning: the login
screen's own hierarchy already has a `headlineMedium` title under the mark, and (c) makes the mark
the dominant element on a screen whose job is to offer three choices. (b) is the smallest change that
answers the complaint. **This is the one question here where the recommendation carries the least
weight** — it is a taste call on the app's arrival surface, and the entry has said since 2026-10-22
that it wants the user's signature rather than an agent's.

### Q4 — Do the other six sites move?

- **(a) No — only the login site's size changes.** Smallest diff; leaves 34-vs-36 as is.
- **(b) Collapse 34 and 36 to one number.** Two sizes for one role on two registers of the same
  header, differing by 2px, with no comment at either site explaining the difference. Almost
  certainly an accident rather than a decision.
- **(c) Put all seven sites on a named ladder** — e.g. three names (header / notice / arrival) in
  `colors.ts` beside the radius rule, so a new site picks a rung instead of a number.

**Recommendation: (b).** It fixes something that is demonstrably unexplained, in one line, with no
design decision attached. **(c) is declined for a stated reason rather than skipped:** seven sites in
four genuinely different contexts (a 26px brand row, a 48px empty state, two headers, two onboarding
surfaces) do not obviously reduce to three rungs, and inventing the ladder here would be the kind of
abstraction that outlives its own justification. **(a) is the fallback** if q2 lands on a banded rule
whose boundary makes 34 and 36 differ — in that case collapsing them stops being optional.

### Q5 — The dark appearance, once the mark is large

`colors.ts`:171-175, on why `brandHeroGradient` exists as a second token:

> a mark **36px** across can be full-chroma anywhere, where a **200px-tall band** of it on a
> `#17130F` page was by a wide margin the brightest area in the whole capture set.

That sentence draws the mark/field line between 36 and 200 and does not say where in between it
falls. **The login mark is already 76 — more than double the 36 the comment names** — and q3 would
push it further. The mark cannot be damped: it is a baked raster, one file, pinned in both
appearances by construction.

- **(a) Treat any size up to 170 as still a mark; record the reason and move on.** The supporting
  arithmetic: at 150px the mark is 22,500 px², against a 200px band across a 390px phone at ~78,000
  px² — **under 30% of the area that produced the damping decision.** The decision was about a
  bright region on a near-black page, and a region under a third the size is a materially different
  claim.
- **(b) Let the brightness measurement cap q3.** Add a dark-appearance frame of the login screen to
  `.design-review/capture/` and argue the cap from it rather than from area arithmetic.
- **(c) A second, damped asset for dark.** The only mechanism that actually damps it. Costs a second
  file, a second hash in `PINNED`, an edit to the "exactly one bundled image" assertion, and it
  breaks *"an icon that changes with the system appearance is a different icon"* — the stated reason
  the token is pinned.

**Recommendation: (a), with the area figure written into the code comment.** **(c) is the one option
that contradicts an existing decision rather than extending it**, and it should not be taken on an
agent's reading of a brightness question. **(b) is the right answer if and only if q3 lands on (c) or
(d)** — at 150 or 170 the area argument in (a) gets thin, and at that point a frame costs less than a
guess. **This question is flagged for the user to read rather than take off the recommendation**: it
is the only one here that touches a decision `DESIGN.md` and `colors.ts` both argue for in writing.

### Q6 — What holds it?

- **(a) An arithmetic test over the radius rule, in the shape of `__tests__/coverRadius.test.ts`** —
  every expected value read off the rule's own statement and off `radii`, never off what the function
  returned, plus the band edges stated explicitly. That file's own header is the template and says
  why.
- **(b) (a), plus the ink-clipping measurement as an executable assertion** — the script from this
  document's table, asserting 0 clipped ink pixels at every size the app draws. Pins criterion 1
  directly rather than by proxy, and needs Pillow or a JS decoder for a WebP in the test run.
- **(c) (a), plus extending the size pins** — `consentBeforeSignup.test.ts` already pins
  `size={64}`; the same shape could pin the login size so a later edit is deliberate.

**Recommendation: (a) plus (c).** (a) is the regression net that matters: it is the rule, and the
rule is what call sites can no longer override. (c) is nearly free and the precedent exists in the
suite. **(b) is declined with the reason recorded** — it would put an image decoder in the unit-test
path for a property that is a consequence of the rule rather than an independent fact, and the
measurement belongs in this PRD and in the commit message, which is where `prd/32`'s equivalent
figures live. **Whichever is built, each assertion must be mutation-checked separately** — plan 46
and plan 43 both ended with a test that failed for each mutation turned round *alone*, and that is
the bar.

### Q7 — What is the check?

A script cannot see roundness or scale. What the user runs:

- **(a) The login screen in both appearances, plus the share page's two sites.** Open the login
  screen on the emulator and in a browser; confirm the mark reads as the app's mark at its new size
  and that every control below it is visible and tappable. Then open a revoked share link to see the
  48px site, and the share page's header for the 26px one.
- **(b) (a) plus a short browser window** — the one state q1's measurement is about, confirmed by a
  human rather than by bounds.
- **(c) The login screen only.** Shortest; leaves the two share-page sites, which a stranger sees,
  unlooked-at.

**Recommendation: (b).** It is one browser and one emulator in a single sitting, and the short-window
clause is the only part of criterion 4 that a measurement at two fixed frames cannot settle.
**Criterion 5 is the user's by definition** — whether the mark's size is right is not checkable by
anyone else, and that is the whole reason this entry has waited since 2026-10-22 for a signature.

---

## Implementation plan

1. **Put q1 to the user, alone.** Nothing else is asked this sitting. (This step is the sign-off's
   first half and is what plan 48 step 1 is.)
2. **If q1 is (a): measure the login column**, with the user's go-ahead to start the dev server —
   `scripts/capture/shot.mjs` against 390×844, 1440×900, and down the heights until a control passes
   under the attribution. Write the numbers into this PRD and into `build_plan.md`'s plan 48 entry,
   the way `prd/33`'s step 2 wrote the adaptive-icon read back into itself. **Ends with no code.**
3. **Put q2–q7 to the user**, each costed against step 2's number.
4. **Build the radius rule** and its test (q2, q6). One function, one test file or one new `describe`
   in an existing one, every figure derived from the rule's statement. Ends with `npx jest` and `npx
   tsc --noEmit`, and with the ink measurement re-run to confirm 0 against the formula's 48.
5. **Apply the sizes** (q3, q4), including whichever existing test pins a size that moved.
6. **Correct the two documents**: `DESIGN.md`:318's one-off inventory, and a bullet stating the
   mark's shape rule wherever the Cover-Art Shape Rule sits, so the next review reads it instead of
   rediscovering it. Update `AtLogoMark.tsx`'s header, which currently explains a radius it will no
   longer compute.
7. **The check** (q7), written into the message and the commit, with nothing pushed until the user
   confirms it.

**Steps 4 and 5 are deliberately separate commits.** The radius rule is a correctness-shaped change
with a test behind it; the size is a taste decision with a signature behind it. They fail in
different ways and should be revertible independently.

---

## What this PRD does not know

- **Whether the login column fits at a larger mark.** That is q1, and the estimate in Constraints is
  explicitly not a measurement.
- **Where between 36 and 200 the mark becomes a field.** `colors.ts` draws the line with two numbers
  and no threshold; q5's area arithmetic is an argument, not the vendor-style fact `prd/33` was able
  to go and read. There is nothing to read here — it is this project's own judgement, made once at
  36 and never revisited.
- **Why the Library header is 34 on one register and 36 on the other.** No comment at either site
  says, and `git log` was not searched for it; q4 (b) treats it as an accident, which is an inference.
- **Whether anyone has ever looked at the 48px share-page mark.** It appears only in the
  "isn't being shared" state, which requires a revoked or mistyped slug to reach. No capture in
  `.design-review/` shows it. This is the same shape as `prd/33`'s "nobody in this project has ever
  looked at the installed launcher icon" — recorded, not acted on.
- **The 0.16% ink clip's visibility.** 48 pixels in a 512px asset, in one corner, scaled down to
  26–76px. The measurement says it happens; nothing here claims it is seen, and the case against 0.3
  rests on its being underived rather than on its being visible.
