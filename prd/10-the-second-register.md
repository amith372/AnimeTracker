# PRD 10 — The second register, shipped on purpose

**Status:** drafted 2026-10-22 from `design_review.md` §2 and §6 (plan 27 step 4) — that file was deleted
2026-11-27, read it with `git show cd147a8:design_review.md`,
**signed off the same day** — all nine decisions D1–D9 answered, each as recommended.
This file is the sign-off record; **no app code was written before it.**

Of the nine, **five land here** (D3, D4, D5, D6, and D7's one-line slice). Four were answered and
deliberately belong elsewhere — see "Explicitly out", which names the home of each. Two of the
steps below are major changes under `CLAUDE.md`'s "flag major changes" rule and carry the
sign-off that rule asks for: **step 1** (a new `Palette` entry plus a palette-wide token sweep) and
**step 2** (replacing the dark shadow scale). The rest are fixes or implement rules `DESIGN.md`
already states.

**Plan reference:** `build_plan.md` plan 27 step 4. Step 5 builds this; step 6 deletes
`design_review.md`.

---

## Problem

Five independent design reviews, run with no knowledge of each other, landed on one sentence:
**the first register was designed and the second was shipped.** `DESIGN.md` describes a system with
two registers (narrow/native and wide/web) and two appearances (light and dark). The
implementation has one of each, with a second bolted on — and the reviews agree, unprompted, that
**`DESIGN.md` is better than the implementation**. The document is the asset; the gap is the work.

The gap has one structural cause, and it is not a matter of taste:

**Anything that draws but does not live in `Palette` cannot have a second appearance.** It is
light-register-only *by construction, not by choice*. Three of this PRD's findings are the same
bug in three files:

- `logoGradient` (`colors.ts:129`) is a module const outside the `Palette` type, so the Discover
  hero is byte-identical in both appearances — a full-chroma coral→violet→sky band on a `#17130F`
  page, by a wide margin the brightest area in the 37-frame capture set.
- `shadows` (`colors.ts:100`) is a module const too, and `darkColors` is a `Palette` spread — so
  it was never a candidate for the dark re-check. Compositing `#3A2A1C` at `lg`'s 0.16 over
  `#17130F` gives `#1D1711`, **lighter than the page**: a column scan puts a card's ground at
  −9 levels in light and **+2 in dark**, so the three-step depth scale `DESIGN.md` calls a Key
  Characteristic collapses to a single halo.
- The unset MD3 tokens (`secondaryContainer`, `secondary`, `tertiary`, `surfaceVariant`,
  `primaryContainer`, `backdrop`) fall back to Paper's defaults — which is how unthemed lavender
  became the largest non-palette colour field in the captures, in an app that bans cool greys, and
  how an open dialog's scrim (the largest single colour field in the app) is
  `rgba(51,47,55,0.4)`.

Three smaller gaps are the same shape one level down — a rule stated in `DESIGN.md` that no code
implements, or a treatment with no rule at all:

- **`DESIGN.md:306` specifies press feedback and its tokens, and the implementation reaches only
  web.** The document asserts a native story the code does not have. The tick row is the sharp
  case: it navigates nowhere, so between the finger landing and the optimistic repaint the app is
  indistinguishable from one that did not receive the tap — on the control `DESIGN.md:264` calls the
  primary verb.
- **Thirteen `expo-image` sites, four corner radii with no relationship to size, one raw literal
  `8`, and no `transition` anywhere** — so every cover hard-cuts from the deliberate warm
  `coverPlaceholder` token `DESIGN.md:155` minted to artwork. There is no cover-art shape rule to
  violate; that is the defect.
- **Nine hardcoded ALL-CAPS eyebrows at four sizes and three letter-spacings**, in a system whose
  Typography section never mentions uppercase. Three rule sets independently read the tracked-caps
  eyebrow as a template tell, including the one whose own house style prescribes it.

And one thing the app draws that it has certified, in writing and in code, as redundant — see
"The Progress Meter, and why it narrows" below.

**Zero error boundaries exist in the tree**, against `CLAUDE.md` guardrail #5 asking for exactly
this in the app's own words. The exposure is not hypothetical: three other findings in this review
are render-body reads of values the domain does not guarantee.

### The Progress Meter, and why it narrows (D3, and the warrant that survived)

`ProgressMeter` draws an empty `0/N` track on series with nothing resolved. The reviews reached
"narrow it, do not remove it" three times independently and then rejected each other's reasons.
**This PRD carries exactly one warrant, the redundancy one, and the contrast argument is
deliberately excluded:**

**`DESIGN.md:294` and `ProgressMeter.tsx:46-47` have already certified, in writing and in code,
that the meter is redundant with the sentence beside it** — and `progressMeter.ts` shows the one
case where that certification is false: the label counts the **consecutive run** while the track
draws the **plain tally**, so they can only disagree part-way through. The predicate is therefore
*derived* from the system's own existing claim rather than asserted as a new judgement, and it
closes the "thin and grey on every row" alternative for free: there is nothing to draw thinly,
because on a finished or an untouched series the mark says nothing the sentence does not.

Two clauses are load-bearing and must both land:

1. **Draw only when the series is part-way through.**
2. **When it draws, draw *every* half it has.** A per-half rule would delete the flagship
   5/5-seasons-over-0/3-films case, which is the product's one genuine idea — that there are two
   counts.

One sentence answers the baseline defence (that an empty track reads as a zero baseline): in
`library__390__light.png` the three dead tracks read as a **continuous beige rule as each card's
last element** — a mark being read as a divider, not as a baseline.

**The contrast warrant is excluded on purpose.** Darkening Track Sand is arithmetically
self-defeating against `DESIGN.md:130`'s own sign-off, which chose that token by *maximising*
fill-against-track contrast; and the 1.33:1 figure was measured against Warm Paper while five of
the six dead bars sit on a Pure White card, where the same token is 1.50:1. No future revision of
this work may reintroduce it.

### `WATCHED_FORGOT` prints an unknown as a zero (D5)

The meter half falls out of D3 for free — a `WATCHED_FORGOT` series has nothing resolved, so it
fails the new gate. The **written** half survives it: `app/s/[slug].tsx` renders "Watched (forgot
details)" directly over "**0/2 seasons**" as text, a contradiction no meter rule reaches. The
status means *the count is unknown*; a zero is a claim about it. The convention for an unknown is a
dash or nothing.

**`DROPPED` keeps both its meter and its counts** — "you dropped it at once" is informative, not
contradictory. The suppression is `WATCHED_FORGOT` only.

---

## Success criteria

1. **No surface draws a colour that cannot have a dark value.** Every drawing colour in
   `src/theme/` lives in `Palette`; a grep for a module-level colour const beside it returns the
   non-drawing ones only. The Discover hero and the card shadows both have a dark value chosen by
   someone, not inherited.
2. **The dark depth scale has three distinguishable steps**, measured the way light's were, and a
   card's *cast* is never *lighter* than the page it sits on. **Reworded 2026-10-22, when q3 was
   answered and step 2 built**: the original read "a card's ground is never lighter than the page",
   which q3's chosen answer contradicts by construction — MD3 surface steps raise the ground on
   purpose, and in dark the three steps *are* the grounds, at 1.10 / 1.21 / 1.39 against the page.
   The defect that sentence was written about is the cast: compositing `#3A2A1C` at `lg`'s 0.16 over
   `#17130F` gave `#1D1711`, a halo lighter than the page, around every card in the app. That is
   what must never be lighter, and it is now held per step by `__tests__/themeContrast.test.ts`
   rather than by a look. Criterion 8 is why this line was corrected rather than quietly failed.
3. **A finished series draws no meter, and a 5/5-seasons-over-0/3-films series draws both halves.**
   Held by four test cases in `__tests__/`, each expectation derived on paper from the inputs.
4. **"Watched (forgot details)" is never followed by a count**, on any surface, and `DROPPED` still
   shows its own.
5. **Every cover in the app comes from one component**, with its radius derived from its width and
   a crossfade from the placeholder — and the app gains no fifth cover size.
6. **Pressing anything on a phone changes the screen before the data does**, including the tick row.
7. **A thrown render does not give a white screen** — at the root, or on `app/s/[slug].tsx`, whose
   visitor has no session, no app around the page and no retry but a reload.
8. **`DESIGN.md` makes no claim the code contradicts**, and carries the three paragraphs it is
   missing plus the four one-line corrections the review found.
9. **Light stays byte-identical** wherever a step says so. A dark fix that moves a light pixel is a
   failed step.

---

## Scope

**In** — in the order `high-end-visual-design` recommends, which is the order the check gate makes
cheapest (**tokens → component → measure**):

- **Step 1** — the token rule, the token sweep, `heroGradient` (**D6 option (a)**) and `onGradient`.
- **Step 2** — the dark depth story: `shadows` into `Palette`, with real dark steps.
- **Step 3** — the Progress Meter narrowing (**D3**) and the `WATCHED_FORGOT` counts suppression
  (**D5**), with the `DESIGN.md` amendment both share.
- **Step 4** — one `CoverImage` component, carrying **D4**'s 64×90 share thumb and the ~900–960
  measure on that one page.
- **Step 5** — one `SectionLabel`, sentence case, 12px, `letterSpacing: 0`.
- **Step 6** — press feedback at the 32 `Pressable` sites plan 22f does not cover.
- **Step 7** — two error boundaries.
- **Step 8** — the status dot on the two surfaces that drop it, with the Add dialog's missing
  question in the same block.
- **Step 9** — the wide Detail hero's unfilled slot (fill it or shrink it; the comment is corrected
  either way).
- **Step 10** — the Account/login sitting, with the two login copy fixes, sequenced with plan 21.
- **Step 11** — the document work: three missing paragraphs, four one-line corrections, the tablet
  line.
- **One line from D7, as a down payment:** make `ReconcileBanner.tsx:67`'s inset and
  `index.tsx:1021`'s inset the same number, checkable on the Library alone. It rides inside step 1's
  sitting.

**Explicitly out.** Each of these was decided; this names where it goes instead, so nothing is lost.

- **D7's measure — `layout.contentMeasure` and the ≥900px rule. Its own PRD, sequenced last.**
  Decided as recommended. It is the common cause beneath four other findings (six wide screens
  reach eight content right edges spread over **499px**; on the Library the reconcile banner and
  the grid end **162px apart** with nothing between them), and it retires
  `design-taste-frontend` f2/f4/f8, `frontend-design` F8 and the layout half of
  `ui-ux-pro-max` f5 when it lands. It is out of this PRD for one reason: **it touches every wide
  screen at once and will invalidate gate lines**, where every step above checks cheaply on one
  screen. Note the correction it carries: the Library already uses the measured `numColumns`
  primitive and still fails, so converting For you and Catch up to `numColumns` removes their
  raggedness and *leaves the void*. Only the one-line inset slice comes here.
- **D1 — the phone Detail status chip row. Decided: scroll the active chip into view** on mount and
  drop `showsHorizontalScrollIndicator={false}` on that row, at `app/series/[id].tsx` and
  `app/series/preview.tsx:223`, with `app/(tabs)/index.tsx:603-607` as the in-repo precedent. The
  reorder is rejected — it re-opens the decision `statusChipLabels.ts:9-14` argues at length, moves
  a control the user has learned, and changes both registers to fix one. **Goes to §5's "fix now"
  list**, not a step here: it is settled and cheap and it joins gate lines 10 and 11 rather than
  inventing a sitting.
- **D2 — the font gate. Decided: split it.** Block first paint on the title face (Zen Kaku Gothic
  New) only; let Plus Jakarta Sans and Shippori Mincho swap in. The warrant for not unblocking
  entirely: a first paint in the fallback face makes the Title Font Rule **false**, not merely
  invisible — both halves collapse to one face, so "what show is this" and "what the app is saying"
  become the same thing on screen. The warrant for not keeping it: `_layout.tsx:73-79` is FOIT at
  its limit, an invisible *application* behind ~23.8 MB on web. **Implementation note that must
  travel with it: `useFonts` is all-or-nothing per call, so this is two `useFonts` calls, not a
  flag. Goes to "What is still owed"**, with the subpath-import and Latin-subset work already
  there — same file, same sitting.
- **D8 — the literal `'Watched X/Y'` filter label. Decided: adopt "Part-way through" in the app**
  (`statusLabel.ts:22`), matching `app/s/[slug].tsx:72`, whose reason is already written out
  there. One vocabulary, not two. **The per-series label ("Watched 2/3 seasons") is untouched and
  must stay** — that one has its numbers, which is the entire difference. One line; **goes to §5's
  "fix now" list**, gate lines 3 and 8.
- **D9 — React Compiler. Decided: turn it on** (`experiments: { reactCompiler: true }`);
  `babel-plugin-react-compiler` is already on disk at 1.0.0 and the Expo preset already reads the
  flag. **Goes to plan 19's performance family**, not here — two reviews note that none of their
  own findings is affected either way. Two things must travel with it: it is a major change needing
  a real Android run plus `npx expo export` for both platforms, and **it must land before any hand
  memoization**, which it would make moot. Where to look during that run: `_layout.tsx:33-45`'s
  hand-managed Paper icon callback and hoisted context value, and `useTheme.ts`'s `makeStyles`
  building `StyleSheet` objects inside hooks.
- **Plan 19's family** — items 19, 20, 21 of the review (the 60-second library refetch, the
  one-at-a-time import write, and the three smaller performance items), plus `vercel` F6, which
  plan 19 step 1 already owns verbatim.
- **Plan 22's family** — §4's owned table, Correction 1's re-derivation of plan 22a's premise (the
  Detail screen is correct and its comment is true; the stretch-cancelling `alignItems: 'center'`
  is the real mechanism, at `preview.tsx:324` and `index.tsx:933`), and the correctness halves of
  capture-pass evidence item 3 and `vercel` F10.
- **Plan 23's family** — the Detail entry row and the one `EntryList` for the four screens.
- **Everything in §5's decline list, and the five unanimous declines in §1.** Named here so no
  revision of this work re-proposes them: **one progress figure / a single completion bar / a
  percentage / a ring** (declined five times out of five, in advance, by skills that all pull
  toward it — `DESIGN.md:309` holds); **a fourth typeface**; **entrance animations, staggered
  reveals, scroll-driven motion** (the only motion anyone asked for is *feedback*); **a full
  redesign, a new palette, a restructured IA** (declined hardest by the one lens built to produce
  it); and **everything in `.impeccable/critique/ignore.md`**.
- **Anything settled in §3** — `DESIGN.md:310` being the stale line rather than the Discover hero;
  `error: palette.red` keeping the Dropped hue; the airing badge and "Mark all" keeping theirs; the
  `index.tsx:473`/`:572` "N entries watched" tally; the Recommend tab's name; the 38px Discover
  hero title; the warm dark ground. Their *document* records are step 11; there is no app change.

---

## Constraints

- **The "AT" logo mark must not change.** It is the app icon (`DESIGN.md:146` use 1). D6's damped
  dark variant is the hero's gradient field, not the mark.
- **`DESIGN.md:151` earns the hero.** D6 option (a) damps it in dark; it does not quiet it in
  light, and the lens itself conceded leaving it loud was defensible. Light stays byte-identical.
- **`DESIGN.md:130`'s sign-off binds Track Sand.** That token was chosen by maximising
  fill-against-track contrast. Step 3 must not touch it, and the contrast warrant stays out of the
  rationale (see "The Progress Meter" above).
- **No fifth cover size.** D4's 64×90 thumb is `recommend.tsx:1020`'s existing row cover, reused.
  Step 4 introduces a radius *rule*, not a new literal.
- **Step 1's token rule is the real deliverable**, not the sweep: *anything with a colour in it
  lives in `Palette`; nothing that draws lives in a module const beside it.* It is simultaneously
  the fix for step 2, for D6, and for item 5's root cause, and it must be written into `DESIGN.md`
  in step 11 or it will be re-violated.
- **`onPrimary` is already safe in dark** — `useTheme.ts:43` makes it `#17130F`, not `#FFFFFF`
  (checked by one review, re-confirmed by another). Step 1 need not re-derive it.
- **Press feedback uses the `({ pressed })` style-callback form, not `android_ripple`**, which
  interacts badly with `removeClippedSubviews` — and plan 19's item 21 is about to add that flag to
  the phone Library list. A ~120ms ease-out on **release only** is the whole of the refinement
  anyone asked for; nothing performs an entrance.
- **`heroMutedText` is out of scope** per `ignore.md`, which constrains step 9: filling the hero
  slot moves body copy onto the gradient.
- **Touch targets stay in scope** (three findings rely on it) even though the premise
  `ignore.md:37-39` states for them is false in this build — step 11 rewrites that paragraph
  without narrowing the scope.
- **Every expected test figure in step 3 is derived on paper from the inputs**, per `CLAUDE.md`.
  A test written by reading `progressMeter.ts` would record whatever that code produces and fail
  the day someone corrects it.
- **Non-negotiable: no step touches the MAL guardrails.** Nothing here adds a MAL call, a cache
  key, or a `fields` list.

---

## Edge cases

- **A series with 0/0 seasons and 0/0 movies** (nothing grouped yet) — step 3's predicate must
  return false, not throw, and must not draw an empty frame.
- **5/5 seasons and 0/3 movies** — the flagship case. Part-way through at the series level, so both
  halves draw, including the full one. This is the case a per-half rule would delete.
- **A single-entry standalone movie, unwatched** — `Watched 0/1 movies`. Nothing resolved, so no
  meter; the sentence still carries it.
- **`WATCHED_FORGOT` with a resolved entry** (a user who marked a season, then set the status) —
  the status is a claim that the count is unknown, so step 3's suppression is keyed on the status,
  not on the counts. It must suppress regardless.
- **`DROPPED` at 0/5** — keeps its meter and its counts. Verify explicitly; it is one branch away
  from the suppressed case.
- **Dark mode on a cold start, mid-step-2** — a card whose shadow token has moved but whose surface
  has not must still be distinguishable from the page. Check the three steps against each other,
  not just against the page.
- **The native header bar on four screens** draws `#FFFFFF` over a `#17130F` page today (zero
  `headerStyle`, `headerTintColor` or `DarkTheme` hits in the tree). It is §5's cheapest fix-now
  item, on gate line 15's screen — the same dark sitting as step 1. If it has not landed by then,
  step 1's dark check will be read against a white bar; note which is being judged.
- **A cover whose image fails to load** — step 4's crossfade must land on the `coverPlaceholder`
  token and stay there, not flash.
- **The share page with one show, and with fifty** — step 4 changes the measure on that page; check
  both, since a short list is where a 900px measure could read as under-filled.
- **A thrown render inside the share page's own boundary** (step 7) — the visitor has no session
  and no app shell, so the only recovery is a reload. The boundary must say so in words.
- **A guest converting on the Account screen** (step 10) — both paths out read as unavailable while
  the destructive one reads as available, on a screen whose own copy warns a guest list "can't be
  reached again".

---

## Open questions

1. ~~**Does `DESIGN.md`'s missing *measure* paragraph (step 11) wait for D7's PRD?**~~ **Answered
   2026-10-23: it waits, as recommended.** `DESIGN.md`'s Layout section carries an **"Owed: the
   measure"** paragraph instead — the number that does not exist yet (`layout.contentMeasure`), the
   rule that will go with it, the measured defect it answers (six wide screens, eight content right
   edges, 499px of spread), and the explicit statement that it is deliberately not written. The
   placeholder comes out when D7's PRD lands. Original text follows.

   **Does `DESIGN.md`'s missing *measure* paragraph (step 11) wait for D7's PRD?** §6 assigns the
   paragraph here while D7 assigns the implementation to its own PRD. Writing the rule first means
   the document asserts a measure the code does not have — the exact failure mode this whole PRD
   exists to close. **Recommended: step 11 writes the dark-depth and cover-art-shape paragraphs
   now and leaves the measure paragraph to D7's PRD**, with a one-line placeholder naming it as
   owed. Confirm, or write all three now.
2. ~~**Step 9 — fill the wide Detail hero's slot, or shrink the hero?**~~ **Answered 2026-10-22: filled, with the figures** — not shrunk (the recommendation) and not filled with the synopsis (the review's proposal). The counts phrase and the meter moved into the slot, which fills it with what the screen is actually about and keeps body copy off the gradient entirely, so `heroMutedText` is not implicated either way. It cost two further decisions, both recorded in the step's own build-plan line: the wide pill drops to `statusKindLabel`, because the figures cannot be stated twice — and, with a gap in a series, would be stated in two different numbers — and the meter is drawn white on a white wash rather than in the status hue, because the gradient is appearance-invariant and the commonest hue there is blue on blue. Original text follows.

   **Step 9 — fill the wide Detail hero's slot, or shrink the hero?** It is ~70% empty because
   `[id].tsx` never passes `summary` while `preview.tsx:140` does, and the comment justifying that
   ("on the real Detail screen a plot summary is filler") describes a decision the screen reversed
   — it renders the synopsis 40px lower, in a narrower column, clipped to three lines. **The
   comment is corrected either way.** Filling it moves body copy onto the gradient where
   `heroMutedText` is out of scope; an enclosure 70% empty reads as a frame around nothing.
   Recommended: shrink it, and decide at the step with the screen open.
3. ~~**Step 2 — true-near-black steps, or surface steps?**~~ **Answered 2026-10-22: MD3 surface
   steps**, and `DESIGN.md` says so — its new "dark depth story" section, written in step 2's own
   sitting rather than left to step 11. The recommendation was right, and the arithmetic worked out
   while answering it is stronger than the reasoning behind it: a cast can only *darken*, and the
   dark page is already `#17130F`, so a **fully opaque** warm true black reaches just 1.09:1 against
   it — shallower than light's **shallowest** step (`sm`, 1.13:1). Three distinguishable levels
   cannot be cut out of a 1.00–1.09 band at any opacity, so the alternative was not merely a
   contradiction, it was unreachable. The grounds have the whole range: 1.10 / 1.21 / 1.39, with
   `lg` landing on light `lg`'s 1.35. That ceiling is an assertion in
   `__tests__/themeContrast.test.ts`, so a later revision cannot try to buy dark's depth back by
   raising the cast opacities.
4. **Step 5 — do the nine eyebrows all survive as labels?** The treatment is what is borrowed; the
   labels themselves are useful structure. Recommended: keep all nine, change only the treatment.
5. **Step 10's sequencing** — plan 21 owns forgot-password on the same screen. Recommended: build
   plan 21's step and this step in one sitting, or the screen is opened three times.

---

## Implementation plan

**Step 1 — the token rule, the sweep, `heroGradient`, `onGradient`.** Write the rule
(*anything with a colour in it lives in `Palette`; nothing that draws lives in a module const
beside it*) and make the code obey it: move `logoGradient` into `Palette` as `heroGradient` with a
**damped dark variant** (D6 (a)); theme `secondaryContainer` to the system's own answers
(`hoverWash` / `textPrimary`) instead of unthemed MD3 lavender; set the dialog `backdrop` to
`rgba(58,42,28,0.4)` — the shadow token at 40%, solved on all three channels from a capture; and set
the remaining unset MD3 tokens (`secondary`, `tertiary`, `surfaceVariant`, `primaryContainer`).
Add `onGradient` to `AppSearchbar` (it already has the shape — an `onSurface` boolean) and pin it to
whatever the hero's dark ground turns out to be. Leave the "AT" mark untouched. **Also in this
sitting, the D7 down payment:** make `ReconcileBanner.tsx:67` and `index.tsx:1021` share one inset.
**Check:** switch the device to dark and open Discover — the hero is no longer the brightest thing
on screen, the search field inside it is legible and not a void, and the "AT" mark is unchanged.
Open any dialog in dark: the scrim is warm, not violet-grey. Switch to light and compare against
the old capture: **byte-identical**. On wide web, the Library's reconcile banner and the grid
beneath it now end on the same edge. Failure: any light-mode pixel moved, a hero that now looks
muddy rather than damped, a mark that changed, or a search field that reads as a hole.

**Step 2 — the dark depth story.** Move `shadows` out of the module const at `colors.ts:100` into
`Palette`, and give dark its own three steps (q3 decides shadow-vs-surface). Do it in the same
sitting as the owed `shadow*`-vs-`boxShadow` platform split — same file, same block.
**Check:** in dark, put a card next to the page and next to a dialog: **three distinguishable
levels**, and a card's ground is never lighter than the page. Light unchanged. Failure: one halo
where three steps should be, a card lighter than its page, or a web console deprecation warning
still firing.

**Step 3 — narrow the meter, suppress the forgotten count.** One `isPartWayThrough` predicate,
gated inside `ProgressMeter`'s existing `tracks.length === 0` early return so **all four call sites
inherit it** with no call-site edits; when it passes, draw every half the series has. Suppress the
counts phrase for `WATCHED_FORGOT` on `app/s/[slug].tsx` and anywhere else it renders, keyed on the
status rather than the counts; `DROPPED` untouched. Four test cases in `__tests__/`, **every
expectation derived on paper from the inputs**, covering: finished (no meter), untouched (no meter),
5/5 seasons over 0/3 movies (both halves), and `WATCHED_FORGOT` (neither meter nor counts).
Two-line amendment to `DESIGN.md:285`/`:289` carrying the **redundancy** warrant and the
divider-not-baseline sentence; no contrast figure anywhere in it.
**Check:** `npx jest` green. Open the Library — a finished show draws no bar; a part-way show draws
one; the 5-seasons-no-films show draws **both**. Open the share page on a "Watched (forgot
details)" series — **no "0/2 seasons" beneath it**, and a dropped series still shows its own.
Failure: a disappeared bar on a part-way show, a surviving bar on a finished one, a lost half on
the flagship case, or `DROPPED` going quiet.

**Step 4 — one `CoverImage`, and the share row.** One component across the thirteen `expo-image`
sites, carrying the radius-by-width rule (so the For-you card's 12 becomes the 6 concentricity
wants — 16 outer − 10 inset — and the raw literal `8` goes), `transition={180}` to the
`coverPlaceholder` token, and no new size. On `app/s/[slug].tsx` take **D4 at damped amplitude**:
measure to ~900–960 **and** thumb to **64×90**, reusing `recommend.tsx:1020`'s existing size.
**Check:** scroll the Library and Discover with a cold image cache — covers **fade in** from the
warm placeholder, none hard-cuts, and no corner looks wrong against its neighbour. Open the share
page on wide web: the void between a show's genres and its figures is gone and the covers are
legible. Failure: a fifth cover size entering the app, a thumb that now crowds the row, a
mis-rounded corner, or a flash of white before a cover.

**Step 5 — one `SectionLabel`.** Nine hardcoded eyebrows become one component: **sentence case,
12px, `letterSpacing: 0`**. Tracking exists to rescue caps; with the caps gone it goes too.
**Check:** walk Discover, Recommend and the Library — every section heading reads as the same
element, in sentence case, at one size, and none is clipped or crowded. Failure: a heading that
now collides with what it labels, or a lost section boundary.

**Step 6 — press feedback at the 32 remaining sites.** Implement `DESIGN.md:306` as written — the
tokens are already specified (`hoverWash` for row-shaped pressables, 0.92 for cards, both with dark
values) and only web reaches them today. Use the `({ pressed })` style-callback form, **not**
`android_ripple`. ~120ms ease-out on release only. Plan 22f's one site (the Detail hero's hover-only
captions) is not touched here.
**Check:** on a phone, press and hold the **tick row** on Series Detail — the row changes before
the mark does. Then every card, row and chip in the app: nothing is silent under a finger, in
either theme. Failure: a site still silent, a ripple bleeding past a rounded corner, or a flicker
on a list that scrolls while pressed.

**Step 7 — two error boundaries.** One at the root wrapping the `<Stack>`, with a retry; one on
`app/s/[slug].tsx` whose message says *reload*, because its visitor has no session, no app around
the page and no retry to offer.
**Check:** temporarily throw in a render body behind the root boundary — **a readable screen with a
working retry, not a white one**. Do the same inside the share page: a readable message that names
reloading. Remove the throws. Failure: a white screen, a retry that does nothing, or a boundary
that swallows the error without logging it (no PII in the log).

**Step 8 — the status dot, and the Add dialog's missing question.** Add the dot to the phone
Library filter chip (one control, two encodings 900px apart, against `DESIGN.md:104`'s "one system
wearing two layouts") and to the Add dialog's five rows — the one moment a user is asked to *learn*
the six statuses, and the only status surface teaching them with no colour attached. **Explicitly
not** the Detail chip row: its fifth choice has no hue, and four dots beside a blank fifth chip is
worse than none. In the same block, give the Add dialog the group label it never had (matching
`preview.tsx:157`) and drop the ASCII quotes from its title.
**Check:** open Discover, press Add — the dialog **asks a question**, its five rows carry the same
dots the Library uses, and the title has no straight quotes. On the phone Library, the filter chip
carries its dot; on Series Detail, the chip row still carries **none**. Failure: a dot on the
Detail row, a mismatched hue between the two surfaces, or a dialog that now reads crowded.

**Step 9 — the wide Detail hero slot** (q2 decides fill vs. shrink). **The comment at `[id].tsx`
is corrected either way** — it justifies a decision the screen reversed.
**Check:** open Series Detail on wide web — the hero no longer reads as a frame around nothing, and
the synopsis is not told twice. Failure: body copy on the gradient in a colour nobody chose, or a
hero that now crowds the title.

**Step 10 — the Account and login sitting** (sequence with plan 21, q5). Explain the two dead
controls at rest rather than leaving the destructive path the only one that reads as available; give
the password field `autoComplete`/`textContentType` and a visibility toggle, so a guest who
converts has a stored credential for the account they just made — on a screen whose own copy warns a
guest list "can't be reached again". Plus the two login copy fixes: give the two text links
**different weights** (they are different-consequence choices rendered identically), and fix
**"Or create/log into an account"**, the one label in the app with a slash doing a conjunction's
work. **Not** a fifth gradient use, and **not** "let the mark be large" — that one wants your
signature, and stays owed.
**Check:** as a guest, convert to a real account — the password manager offers to save it, the
visibility toggle works, and no control is disabled without a reason beside it. Read the login
screen aloud: no slash, and the two links are visibly different choices. Failure: a disabled
control with no explanation, a credential the manager did not catch, or a new gradient.

**Step 11 — the document work.** Write the paragraphs `DESIGN.md` is missing — **a dark depth
story** (recording step 2's choice) and **a cover-art shape rule** (recording step 4's
radius-by-width rule) — plus the **measure** paragraph or its placeholder per q1. Write the token
rule from step 1. Then the four one-line corrections: `DESIGN.md:310` names **all four** sanctioned
gradient uses (the stale line, not the hero, was the defect); record the `error: palette.red`
exclusion at `DESIGN.md:137` beside the ratings badge, and **do not mint a second red**; record the
airing-badge and "Mark all" exclusions so the next reader does not re-raise the button; and rewrite
`.impeccable/critique/ignore.md:37-39`, whose premise is false in this build — the Detail chip
measures 44dp (88 device px at 2× DPR, measured twice) — **without narrowing touch-target scope**.
Finally, item 23's one line: a tablet deliberately gets the **phone** register, since `app.json:11`
declares `supportsTablet: true` while `DESIGN.md:185` says native never crosses into the desktop
register, and this dev environment cannot check an iPad.
**Check:** read `DESIGN.md` top to bottom against the app on both registers and both appearances —
**no claim the code contradicts, and no rule the code implements that the document omits.** Failure:
a paragraph describing something not built (q1's exact risk), a second red, or a narrowed
touch-target scope.

Each step ends with the user running its check. Nothing is pushed until confirmed.
