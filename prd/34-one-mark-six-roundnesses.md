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

## The measurement — step 2, taken 2026-11-21, and it is now the ceiling q3 is read against

**q1 was answered (a) on 2026-11-18 and this is what it bought.** Playwright against the local web
dev server, `deviceScaleFactor: 2`, light appearance, at `/onboarding/login` (the consent gate lives
in `app/(tabs)/index.tsx`, so the route is reachable directly with no session and no clicking). Every
figure below is a `getBoundingClientRect()` read, not an estimate.

**What "the column" means here, since the PRD's own estimate measured something slightly different:**
the mark's top edge to the lowest control's bottom edge — the `<button>` box of "Create an account or
log in", not its text box. The container's 24px padding sits outside that and is stated separately.

### At the 76px mark the app draws today

| | 390 wide | 1440 wide |
|---|---|---|
| Column content height | **400px** | **380px** |
| Mark top, at the capture frame | y=222 (390×844) | y=260 (1440×900) |
| Lowest control's bottom | 622 | 640 |
| Attribution top | 792 | 848 |
| **Clearance** | **170px** | **208px** |

The 20px difference between the two widths is the subtitle: it wraps to two lines at 390 and sets as
one at 1440. **So 400 is the binding figure** and the phone is the tighter frame, not the browser.

**The PRD's paper estimate was 406px of content plus 48px of padding. The measurement is 400.** The
estimate was right to within 6px and was still worth replacing, because what it could not produce is
the number below.

### Where the column stops fitting

The column is `justifyContent: 'center'` in a `flex: 1` parent, so it grows symmetrically about the
middle and the attribution is pinned at `bottom: 24` with a 28px box. That gives
**V_min = H + 104**, where H is the column content height and V_min is the viewport height at which
the lowest control's bottom edge exactly meets the attribution's top edge.

**Measured at 390 wide, six heights, at the current 76px mark:**

| Viewport height | Lowest control bottom | Attribution top | Clearance |
|---|---|---|---|
| 520 | 460 | 468 | +8px |
| **504** | **452** | **452** | **0px — exact contact** |
| 480 | 440 | 428 | −12px |
| 440 | 420 | 388 | −32px |
| 400 | 400 | 348 | −52px (and the mark is flush with the top edge) |
| 360 | 380 | 308 | −72px (and the control's text is **11px below the viewport**) |

Below 504 the lowest control sits under an element that **intercepts pointer events** — the defect
"What is still owed" recorded at a 200px viewport, reached here at 503. Below 400 the mark itself
starts leaving the top of the screen. **There is no scroll on this screen**, so neither state is
recoverable by the user.

### The same measurement at q3's candidate sizes

A fixed-size element in a fixed-gap column adds its own delta to the column, and that was **measured
rather than assumed**: three sizes, each predicted before it was run and each landing on the
prediction to the pixel.

| Mark | Column H (390) | V_min | Clearance at 390×844 | Clearance at 1440×900 | How |
|---|---|---|---|---|---|
| **76** (today) | 400 | **504** | 170px | 208px | measured |
| **110** (q3 (b)) | 434 | **538** | 153px | 191px | measured |
| **150** (q3 (c)) | 474 | **578** | 133px | 171px | derived |
| **170** (q3 (d)) | 494 | **598** | 123px | 161px | measured |

76 → V_min 504, 110 → 538 and 170 → 598 were each confirmed by a run at that exact height showing
0px clearance, with the height 8px below it showing −4px. 150 is the one interpolation, on a line
whose slope is exactly 1 and which is pinned at three points.

### What this means for q3, stated before q3 is asked

**No candidate size fails at either capture frame.** Even 170 keeps 123px of clearance at 390×844.
**What the size buys is a worse short-window floor**, and that is the whole trade: the viewport at
which the login screen becomes unusable moves from 504 to 538 (110), 578 (150) or 598 (170). A
1366×768 or 1920×1080 browser maximised is nowhere near any of them; a browser window dragged to
half-height on a 1080p screen is ~540 and is **already inside 110's failure band**.

**This does not pick a size** — q3 is the user's signature. It means criterion 4 can now be stated as
a number rather than as "fits", which is what q1 was asked for.

### Two things the sitting found that are not about the mark

- **The short-window defect is the attribution, not the column.** At every size, the first thing to
  break is a control sliding under `MalAttribution`, 100px before anything is clipped by the
  viewport. **A `ScrollView`, or an attribution that participates in layout instead of floating over
  it, would raise every V_min in the table at once** — a cheaper fix than any size choice, and it is
  **out of scope here** (it is a login-screen layout change, not a mark change). Recorded for "What
  is still owed".
- **Metro on this machine did not rebuild on a file change** — three measurement runs returned
  byte-identical bounds while the file on disk said otherwise, and only `expo start --clear` picked
  the change up. Worth knowing before anyone trusts a measurement taken against a warm dev server;
  the giveaway was the mark rendering 76×76 while the source read 110.

---

## The seven questions

**q1 is to be asked alone and answered alone, before q2–q7 are put at all.** This is plan 46's
sign-off lesson, in the form that sitting left it: *when one question's answer changes what another
question costs, ask them in separate rounds, dependency first* — and *a criterion that moves to
accommodate an answer is the failure this ordering prevents.* Here, success criterion 4 is the one at
risk: a size chosen first, then found not to fit, pressures criterion 4 into "fits on a phone"
rather than into "fits". q1 is the measurement that makes criterion 4 unmovable before q3 is asked.

### Q1 — Measure the login column's real height before any size is chosen? · **ANSWERED (a) 2026-11-18, AND TAKEN 2026-11-21 — see “The measurement” above. The column is 400px at 390 wide and the screen stops working below a 504px viewport.**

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

> **Read against the measurement above.** No option here fails at either capture frame — 170 still
> keeps 123px of clearance at 390×844. What each one costs is the short-window floor: V_min moves
> 504 → 538 (b) → 578 (c) → 598 (d). **So q1’s number does not eliminate any option**; it prices
> them, which is a different and better position than the one this question was written in.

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

---

## SIGNED OFF 2026-11-21 — all seven answered, and the re-read found q2's answer breaking criterion 1

**q1 was answered (a) on 2026-11-18 and taken on 2026-11-21** (see "The measurement" above).
**q2–q7 were put on 2026-11-21, once the number existed**, which is the ordering this PRD argued
for. Four went to the user; **q6 and q7 were settled by verification** under the method
`build_plan.md` records from the 2026-11-18 sitting — verify the premise, record the recommendation
as the answer where verification confirms it, and ask only the real ones.

| | Answer | How it was taken |
|---|---|---|
| q1 | **(a)** measure first | user, 2026-11-18; measurement taken 2026-11-21 |
| q2 | **(a)** `markRadius(size)` in `colors.ts`, banded over the scale, with `coverRadius`'s own boundaries | user |
| q3 | **(a) 76, unchanged** | user — the signature item 22 asked for since 2026-10-22 |
| q4 | **(b)** collapse 34 and 36 to one number | user |
| q5 | **(a)** anything up to 170 is still a mark; record the reason | user |
| q6 | **(a) + (c)** the arithmetic test, plus extending the size pins | verification |
| q7 | **(b)** the login screen in both appearances, the two share-page sites, and a short browser window | verification |
| **q8** | **extend the scale with `xs: 6`, and a `<32` band** | user — **a question this PRD did not contain**, forced by reading q2 and q3 together |

**Why q6 and q7 were not put.** q6's premise is `__tests__/coverRadius.test.ts`, which exists and
whose header is verbatim the template q6 describes — *"Every expected value below is read off the
rule's own statement … not off what the function returned"* — so the recommendation had nothing left
to decide. q7 is the user's check whatever is chosen, and (b)'s short-window clause went from the
weakest part of it to the most load-bearing once the measurement produced an exact threshold.

### The re-read, and what it changed

**1. q2's answer breaks success criterion 1 at one site, and the PRD never noticed.** This is q8
above. Under `coverRadius`'s boundaries the 26px share-page brand row takes **radius 8, a 0.3077
fraction**, and the ink measurement was re-run with this document's own definition (luminance < 100)
to check it: **56 clipped ink pixels, against today's 48.** Every other site clips zero. So the
chosen rule is *worse* than the formula it replaces at the one site a stranger sees without the app,
and criterion 1 ("clips zero ink pixels at every size the app draws") fails by construction.
`sm` 8 is the smallest token on the scale, so no existing token fixes it. **Resolved by extending
the scale** — criterion 2's own wording permits exactly this — with `xs: 6` and a `<32` band; 6/26 is
0.2308 and clips zero. The 32 boundary is clear of the 34/36 pair, as this document's edge case
requires.

**2. The ink table reproduces, to within a resampler's tolerance.** 0.08/0.107/0.158/0.20/0.25 clip
zero and **0.30 clips 48**, exactly as recorded. The ink count came out **29,458** against the
document's **29,955** — a 1.7% difference in WebP decode, which is **plan 57's lesson arriving a
second time**: a pixel count is resampler-dependent, so q6's test must assert *zero clipped* and the
band arithmetic, never an absolute ink total.

**3. `6` already exists in this codebase, and must not become `radii.xs`.** The For-you card's cover
radius is **`radii.lg - 10` = 6**, and `__tests__/coverRadius.test.ts`:48-51 pins it as the
*concentric* value (outer − inset) precisely because the width rule would have said 16. Adding
`xs: 6` creates two ways to write the same number with different meanings. **A builder must not
"simplify" the concentric 6 into the new token** — that would delete a documented exception to the
Cover-Art Shape Rule while leaving the pixels identical, which is the worst kind of silent
regression. Step 6 says this in the document; q6's test should pin the distinction.

**4. q3 = unchanged makes q5 nearly moot, and changes the number its comment records.** q5's
recommendation was argued from a 150px draw (22,500px², under 30% of the 200px band's area). **The
largest draw is staying 76**, which is 5,776px² — **about 7.4%** of that area, so the argument holds
with far more room than the version that was recommended. What the comment should record is
therefore the 76 figure, not the 150 one. The open question this PRD listed — *where between 36 and
200 a mark becomes a field* — **stays open and un-narrowed**, because nothing moved.

**5. The measurement no longer caps anything, and that is still the right order.** With q3 = 76 the
number it produced caps no size — but it is **the reason q3 could be answered at all**, and it
turned up a defect that outlives this plan (see 6). A session must not read this as "the measurement
was unnecessary": the asymmetry this document kept from `prd/33` is exactly that criterion 1 never
depended on q1, while criterion 4 could not be stated as a number without it.

**6. The short-window defect is the attribution, not the mark — and it is out of scope.** At every
size the first thing to break is a control sliding under the floating `MalAttribution`, a full 100px
before anything is clipped by the viewport. **The login screen is already unusable below a 504px
viewport, today, at 76.** A `ScrollView`, or an attribution that participates in layout instead of
floating over it, would raise that floor at a stroke. That is a login-screen layout change rather
than a mark change, so it goes to `build_plan.md`'s "What is still owed" and **not** into this plan.

**7. Step 5 nearly empties, and criterion 5 is met by the decision rather than by a change.** With
q3 = 76, step 5 is only q4's collapse. **Criterion 5 ("a number with a recorded reason and the
user's signature") is satisfied by the recorded decision to keep 76** — a signature on "unchanged"
is still the signature item 22 asked for, and a builder must not read the criterion as unmet and go
looking for a size to change.

### The rule, as signed

```ts
export const radii = { xs: 6, sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;

export function markRadius(size: number): number {
  if (size < 32) return radii.xs;    // the 26px share-page brand row; 8 here clips ink
  if (size < 72) return radii.sm;    // 36 header/sidebar, 48 empty state, 64 privacy notice
  if (size <= 140) return radii.md;  // the 76px login mark
  return radii.lg;                   // unreachable today; kept so the rule is a rule
}
```

| Site | Size | Today | Signed | Fraction | Clipped ink, was → now |
|---|---|---|---|---|---|
| Share page brand row | 26 | 7.8 | **6** | 0.2308 | 48 → **0** |
| Library header, wide register | 34 | 10.2 | **8** | 0.2353 | 48 → **0** |
| Library header / sidebar | 36 | 10.8 | **8** | 0.2222 | 48 → **0** |
| Share page "isn't being shared" | 48 | 14.4 | **8** | 0.1667 | 48 → **0** |
| Privacy notice | 64 | 19.2 | **8** | 0.1250 | 48 → **0** |
| Login screen | 76 | 22.8 | **12** | 0.1579 | 48 → **0** |

> **A correction this document owes itself, found running step 4's check (2026-11-21).** The Problem
> section reads as though the ink clip were one site's problem — *"0.30 clips 48"* beside a note
> that nobody has complained. But the old formula was a **constant** fraction of the side, so 0.30
> was the fraction at **every one of the seven call sites**, and all of them were clipping those 48
> pixels. The fix therefore removes clipping at six sites rather than at one, and the 26px site was
> only ever special in that it is the one where the *replacement* token would have clipped too.

**q4's "one number" is 36**, because it is already the value at two of the three header sites
(`WebSidebar.tsx`:54 and `index.tsx`:676) against 34 at one (`index.tsx`:548) — so it is the
one-line change, and the radius is 8 either way.

**The `>140` band is unreachable at every size the app draws.** It is kept for parity with
`coverRadius` and so the rule reads as a rule rather than a lookup table, and q6's test should pin
its edge explicitly rather than leave a band nothing exercises.

### The implementation plan, as the answers leave it

1. ~~Put q1 alone~~ — **done 2026-11-18.**
2. ~~Measure the login column~~ — **done 2026-11-21**, written into this document and into
   `build_plan.md`.
3. ~~Put q2–q7~~ — **done 2026-11-21**, plus the q8 the re-read forced.
4. ~~**Build the rule and its test**~~ — **LANDED 2026-11-21.** `radii.xs: 6`, `markRadius(size)`
   beside `coverRadius`, `AtLogoMark` calling it and importing the scale no longer, and
   `__tests__/markRadius.test.ts` — **28 assertions**, every expected value read off the rule's
   statement, all four band edges stated, the safe corner fraction pinned at **0.25** rather than as
   an ink count, the concentric-6 distinction pinned at its call site, and the seven draw sites
   pinned so a later size edit is deliberate. **1203 tests in 85 suites pass and `tsc --noEmit` is
   clean.** The ink measurement was re-run against the rule as built: **0 clipped at all six sizes**,
   where the old formula clipped 48 at every one. **Mutation-checked with thirteen mutants** — each
   boundary moved both ways, each token value changed, the flat 0.3 restored and one-token-everywhere
   — all thirteen caught, run against rebuilt copies of the rule rather than by editing source.
5. ~~**Apply q4**~~ — **LANDED 2026-11-21.** `index.tsx`:548 goes 34 → **36**, with a comment at
   the site recording that the pair was read as an accident. `consentBeforeSignup.test.ts`'s
   `size={64}` pin did **not** move, as predicted, because q3 changed no size. The pin step 4
   added moved with the literal in the same commit, which is what it was for — and it had to
   change shape to do it: one file now draws the mark **twice at the same size**, which
   `toContain` cannot tell from once, so the assertion counts occurrences. **Check W passed
   2026-11-22: nothing moved across the breakpoint, which is the pass.**
6. ~~**Correct the documents**~~ — **LANDED 2026-11-22**, and it was four edits rather than three.
   `DESIGN.md`:316's scale line gained `xs` 6; **the Scale-First Rule's own token list gained it
   too**, since that rule enumerates the scale and would otherwise have named five of six tokens
   while telling a reader to check the scale first; :318's one-off inventory keeps its two and now
   records **why it read "two" while eight sat outside the scale** — a multiplied radius is
   invisible to a design review, which reads rendered screens — with a standing instruction to
   re-derive the count rather than trust it; and the **Brand-Mark Shape Rule** was written beside
   the Cover-Art Shape Rule, naming `markRadius`, its four bands, the seven sites, and the one
   reason the two rules are not one function (**the mark is a baked raster with a ~0.25 ink
   ceiling; a photograph has no such edge**). The concentric-6 hazard is its own paragraph, as
   finding 3 asked, and the Do/Don't list at :456 gained `markRadius` for the Scale-First Rule's
   reason. **`AtLogoMark.tsx`'s header was right about the radius** — step 4 had already rewritten
   that paragraph — but **stale about two other things**: it named two of the seven draw sites and
   gave the drawn range as **34–76**, which step 5 ended when the 34 became 36. Both fixed; it now
   names all five sizes, 26 to 76. **1204 tests over 85 suites pass and `tsc --noEmit` is clean**,
   which proves only that nothing broke — no test reads `DESIGN.md`, so the check is a person
   reading the rule.
7. **The check** — q7 (b), now able to name 504 rather than "a short window". **Partly discharged
   already, and the arithmetic matters:** check V looked at 76 login, 64 privacy and 36
   header/sidebar in both appearances, and check W looked at the 36 pair across the breakpoint —
   **five of the seven draw sites.** Never looked at: the share page's **26px brand row** (the only
   site `xs` exists for) and its **48px "isn't being shared" state**, both of which a stranger sees
   without the app, and a **short browser window**. **Put to the user 2026-11-22 and answered: they
   took the short residual check, so that residue is now CHECK X in `CHECKS.md`** — the two
   share-page screens and the short window, and nothing else. V and W are closed and are not to be
   re-opened. **X passing closes this plan and deletes this document.**

**Steps 4 and 5 stay separate commits**, as this document asked — though with q3 unchanged, step 5
is now the smaller and less risky of the two, which is the reverse of what that paragraph assumed.
