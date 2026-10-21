# design_review.md — the five-lens design review

**Temporary by design.** Five external design skills each read this file as it stands, the captures
in `.design-review/capture/`, and their own vendored skill text, then append one section holding a
take and its disagreement with the takes already here. When plan 27 has built, deferred or declined
every numbered item below, **this file and `.design-review/` are deleted** (plan 27 step 6) — and
not before: nothing is deleted while an item exists only here.

This file is tracked and visible in every `git status`, like `build_plan.md`. `.design-review/` is
gitignored.

---

## The lenses, pinned

Vendored 2026-10-20 from the exact commits below, so any take can be re-read later against the
bytes that produced it. Each lives at `.design-review/skills/<install name>/`, and the `name:` in
each `SKILL.md` frontmatter matches the folder it is filed under (verified, all five).

| Install name | Repo | Folder | Commit | Committed | Vendored |
|---|---|---|---|---|---|
| `frontend-design` | `anthropics/skills` | `skills/frontend-design` | `dbd4588f9e1033efb41dad4bef2f7947c8993d44` | 2026-10-09 | 2 files, 19 KB |
| `vercel-react-best-practices` | `vercel-labs/agent-skills` | `skills/react-best-practices` | `063bee94c3f4df8453406c830b0a7df0f2860278` | 2026-08-28 | 76 files, 225 KB |
| `design-taste-frontend` | `Leonxlnx/taste-skill` | `skills/taste-skill` | `63aba5f43b5056758b15bbe7d683da8c86a7a7ad` | 2026-10-19 | 26 files, 1.9 MB |
| `high-end-visual-design` | `Leonxlnx/taste-skill-classics` | `skills/soft-skill` | `5e08c9383dc4ad7fc0df70e1ac8cfa09ec356305` | 2026-10-19 | 2 files, 10 KB |
| `ui-ux-pro-max` | `nextlevelbuilder/ui-ux-pro-max-skill` | `.claude/skills/ui-ux-pro-max` | `56ea9cf174ed86786187daa9de0e6247cb0747e4` | 2026-10-15 | 42 files, 3.1 MB |

Every vendored file is byte-identical to the upstream blob size recorded in that commit's tree —
checked file by file, not sampled. No file is zero-byte.

**Three of the list's surprises, confirmed rather than recalled.** `high-end-visual-design` is no
longer in `Leonxlnx/taste-skill`; it resolved from `taste-skill-classics`' `soft-skill` folder and
carries `disable-model-invocation: true`, so it only ever runs when called by name.
`redesign-existing-projects` has no separate repo folder to fetch — `design-taste-frontend`'s own
`SKILL.md:470` carries the "Redesign, restyle or review of an existing page or app screen" route,
so it runs as that route and nothing asked for is lost. `ui-ux-pro-max` does ship
`data/stacks/react-native.csv` (14 KB) — the only React Native rule set among the five, which is
worth weighing when its take disagrees with the other four.

### Text only — nothing executable was vendored

43 of the 191 upstream files were deliberately **not** fetched: everything under each skill's
`scripts/` tree, plus `design-taste-frontend`'s three `assets/*.js`. That is `design-taste-frontend`'s
~250 KB of node (a CDP browser driver, an 81 KB `scripts/lib/probe.mjs`) and `ui-ux-pro-max`'s
~120 KB of Python with its test suite. Downloaded third-party code is untrusted input and the
browser pass in step 1 is our own Chrome invocation, already proven. The bulk fetch was in fact
refused as untrusted-code integration until the executable paths were filtered out, which is the
same conclusion arrived at from the other direction.

**Raised, not assumed — a lens will ask for a script that is not there.** `ui-ux-pro-max/SKILL.md`
references its `scripts/` 11 times and `design-taste-frontend/SKILL.md` 16 times, including a
`search.py` the latter treats as the normal way into its own catalogue. Step 2's sub-agents must be
told to work from the vendored text and the captures and to say so when a script-only route is
closed to them, rather than reporting nothing. If a vendored script is ever wanted, it is read in
full first and run only against the local build.

---

## What binds every lens

In both directions. A lens may argue against any of these — here, in writing, for the user to
settle — but may not quietly overturn one.

- **`DESIGN.md`** (repo root), the whole of it, including the **Track Sand sign-off**
  (`DESIGN.md:130` — the sanctioned fourth warm neutral in a Progress Meter's unfilled channel).
- **`.impeccable/critique/ignore.md`** — findings already settled and not to be re-raised.
- **The one trap worth naming in advance:** `DESIGN.md:309` bans any new surface that sums the
  seasons and movies halves into one number or one bar. A skill optimising for "one clear progress
  figure" will propose exactly that. The dual count is the product's one real idea and the thing it
  exists to enforce; a finding that asks for a single fraction is declined, with the reason, below.

### They are web-shaped and this app is not

Four of the five are built for landing pages, marketing sites and HTML/CSS/Tailwind — heroes,
Google Fonts, stock photography, a type scale for a page that scrolls once. This is React Native
Paper (Material 3) drawn on Android, iOS and web from one tree, where "pick a display face" means
shipping a font to three platforms and "add a gradient hero" means a native dependency. **A finding
that only makes sense for a marketing page is declined here with its reason**, not bent into an app
screen — so the next lens does not re-propose it.

---

## The output contract, identical for all five

Append one `## <install name>` section and nothing else. It holds:

1. A **verdict** — what this lens thinks of the app, in its own terms.
2. **Explicit agreement or disagreement with every take already in this file.** Silence about an
   earlier take is a failed contract, not consent.
3. **Numbered findings**, each anchored to a `file:line` or a named capture in
   `.design-review/capture/`. **Every finding is verified against the code before it is written
   down.** A take citing no file and no capture has produced nothing.
4. **The declines, with reasons** — web-shaped suggestions and anything the bindings above rule out.

Two standing limits on what this review may cost. It runs **before the check gate is emptied** so
one sitting covers both a fix and the check it invalidates; and it **triages rather than fixes
everything** — fix now only where a screen is already due a check, else defer to "What is still
owed" or decline. The gate is nineteen lines and plan 3 waits on it.

This review also does **not** finish plan 24: step 1's captures are the browser evidence Assessment
B owes and can be reused by it, but B is an `impeccable` deliverable with its own detector and
synthesis. The `security-review` is likewise still owed.

---

## The captures — plan 27 step 1, 2026-10-20

37 PNGs with a matching DOM dump each, in `.design-review/capture/`; **read its `README.md`
first** — it names every screen, the library behind them, and what the walk cost. Nine screens ×
two registers (390 phone, 1440 wide) × two themes, plus one labelled frame of the deployed site.

Captured from the **local working tree**, which is the only build that matches the code a lens
will be asked to anchor findings to. Driven by our own CDP client over headless Chrome; elements
located by measured DOM bounds, never by eyeballed coordinates; nothing from the vendored skills
executed. The guest account and its share link were deleted at the end, verified against the
server (`403 User from sub claim in JWT does not exist`), so **the captures cannot be re-taken
against this data** — a re-run builds a different library.

### Three things the capture pass noticed, as evidence and not as findings

Recorded here because each was reproduced against the running app while capturing, and because a
lens is likely to trip over the first two. They are **not** a take, carry no verdict, and none has
been fixed — step 3 decides whether they are already owned by plans 22/23/26.

1. **The Recommend tab reads "Recommended" while the route and sidebar read "For you."** One
   destination, two names. This is not cosmetic trivia: it sent the first capture run to the wrong
   tab four times over, because clicking "For you" hits the sidebar nav item, not the tab.
   Anchored to `recommend-foryou__*` and `app/(tabs)/recommend.tsx`.
2. **The segmented control is not exposed as tabs.** Both halves are `role="button"` with
   `aria-selected` absent, so a screen reader is told "button", not "tab 2 of 2, selected".
   Anchored to the DOM dumps beside any `recommend-*` frame.
3. **After the account is deleted, the client keeps a dead session token** in `localStorage` and
   the next load routes to `/onboarding/privacy` rather than the login screen — the gate trusts
   the stored token before the server rejects it. Reproduced immediately after the step-1 cleanup.

---

## Reconciliation

*Written 2026-10-21, after all five takes, as plan 27 step 3. Read this section and nothing else
if you are deciding what to build; the takes below are the evidence it was drawn from.*

**What it covers.** 54 numbered findings across the five takes (14 / 12 / 10 / 11 / 7), plus
`frontend-design`'s Progress Meter follow-up and the three capture-pass evidence items, and ~76
declines. Every item appears exactly once below, in exactly one of six dispositions:
**fixed** (already done), **owned** (an existing plan has it), **fix now** (clause (a) of the
triage rule — cheap, settled, and on a screen already due a gate check), **PRD** (goes to step 4),
**owed** (clause (b), into "What is still owed" with its reason), or **declined** (clause (c)).
Nothing is left without one, which is what lets step 6 delete this file.

**How the dedupe was done.** Each candidate was read against the live text of plans 19, 21, 22, 23,
24 and 26 and against `.impeccable/critique/ignore.md` — not against a memory of them. Where a lens
disputed an existing plan's premise, the premise was re-read in the source here before the dispute
was recorded. That turned up two corrections to work this file does not own, in §4.

---

### 1. What all five lenses agree on

**One defect, described five times.** Every take lands on the same sentence from a different
vantage: *the first register was designed and the second was shipped.* `frontend-design` named the
drift (wide web, dark, the words); `vercel-react-best-practices` found the same shape in render and
byte cost ("a carefully-reasoned codebase with an unreasoned performance surface");
`design-taste-frontend` measured it as leftover space; `ui-ux-pro-max` found the half nobody had
looked at (*designed for the web register and shipped to the native one* — four lenses had read the
app through headless Chrome); `high-end-visual-design` found the structural reason underneath it
(*a one-register, one-appearance system with a second of each bolted on* — and three things a
design system owes that were never written). `high-end-visual-design` looked specifically for
incompatible directions between the takes and did not find any. **There is no direction to choose
between.** That is the single most useful output of the exercise, and it is why step 4 is one PRD
rather than a fork.

**Five unanimous declines, which no future review may re-propose.** Each was declined independently
by every lens that could have proposed it, which is a stronger result than any finding:

1. **One progress figure / a single completion bar / a percentage / a ring.** Declined five times
   out of five, in advance, by skills that all pull toward it. `DESIGN.md:309` holds. The trap is
   real and the product's one genuine idea is that there are two counts.
2. **A fourth typeface.** Declined four times. Three families with three written roles and the
   Title Font Rule beat anything a lens would have dealt — and `high-end-visual-design` notes that
   one of its own skill's named premium faces (Plus Jakarta Sans) is already the body font here.
3. **Entrance animations, staggered reveals, scroll-driven motion.** Declined five times, two of
   them by skills whose own house rules ban it ("nothing on the screen performs an entrance") and
   two by skills that prescribe it and conceded. The only motion anyone asked for is *feedback* —
   a press state and a cover crossfade — neither of which needs a dependency (verified: zero
   `Animated`, zero reanimated in the tree).
4. **A full redesign, a dealt style, a new palette, a restructured IA.** Declined five times,
   including by the one lens built to produce exactly that, which declined it hardest.
5. **Everything in `.impeccable/critique/ignore.md`.** Raised by nobody. Three lenses said out loud
   which ignored items they had touched and deliberately not claimed.

**And one agreement that is itself a finding:** four lenses state, unprompted, that **`DESIGN.md`
is better than the implementation**, and three say they would have reported the Discover hero as a
violation reading `DESIGN.md:310` alone. The document is the asset; the gap is the work.

---

### 2. Decisions only you can make

Each is a real contradiction or a binding amendment. The lenses' own rulings are recorded; where
they settled it among themselves by majority I say so and give the resulting recommendation, but
**nothing here was resolved silently and nothing is built until you pick.**

**D1 — The phone Detail status chip row: reorder, or scroll the active chip into view?**
`frontend-design` F2 proposes putting `NONE` first in `EDITABLE_STATUS_CHOICES`; its own fallback
is to scroll the active chip into view on mount and show the scroll indicator. The other three
lenses all sided against the primary fix, on three separate grounds: it re-opens the decision
`statusChipLabels.ts:9-14` argues at length (`design-taste-frontend`); it moves the control the
user has learned (`ui-ux-pro-max`); and **it changes both registers to fix one** — on wide web all
five choices render as a stacked column with nothing clipped, where the order is a reading order
(`high-end-visual-design`). **3–1 for the fallback. Recommended: take the fallback** — scroll to
the active chip, drop `showsHorizontalScrollIndicator={false}` on this row, with
`app/(tabs)/index.tsx:603-607` as the in-repo precedent. Same edit at `app/series/preview.tsx:223`.
Gate lines 10 and 11.

**D2 — The font gate: keep blocking, or split it?**
`vercel-react-best-practices` F1's first three sub-steps (delete the dead weight — done 2026-10-21;
deep asset paths; Latin subsets on web) are supported by every lens with a view and need no
decision beyond the sign-off the subset step already carries. **The fourth — stop blocking first
paint on fonts — is contested.** `design-taste-frontend` argues the gate must stay, because a first
paint in the fallback face renders the Title Font Rule *invisible*; `high-end-visual-design`
sharpens that to *false* (both halves collapse to one face, so "what show is this" and "what the
app is saying" become the same thing on screen); `ui-ux-pro-max` reads `_layout.tsx:73-79` as FOIT
taken to its limit — not invisible text but an invisible *application*, behind ~23.8 MB on web.
**All three converge on the same compromise: block on the title face (Zen Kaku Gothic New), let
Plus Jakarta and Shippori swap in.** Recommended: take the compromise, with `ui-ux-pro-max`'s
implementation note that `useFonts` is all-or-nothing per call, so this means two `useFonts` calls
rather than a flag. Needs sign-off as a major change; pairs with the owed subpath-import work.

**D3 — Narrow the Progress Meter (amends `DESIGN.md:285`).**
Three lenses independently land on *narrow it, do not remove it*: draw the meter only on a series
that is part-way through, and when it draws, draw every half it has. The second clause is
load-bearing — a per-half rule deletes the flagship 5/5-seasons-over-0/3-films case. **The three
agree on the rule and rejected each other's reasons for it**, and the warrant matters because it is
what the PRD has to defend:

- `frontend-design`'s contrast warrant (the empty track is too quiet to be a baseline) was **ruled
  out twice**: darkening Track Sand is arithmetically self-defeating against `DESIGN.md:130`'s own
  sign-off, which chose that token by *maximising fill-against-track* contrast (`ui-ux-pro-max`);
  and the 1.33:1 figure is measured against Warm Paper while five of the six dead bars sit on a
  Pure White card, where the same token is 1.50:1 (`high-end-visual-design`, pixel-scanned).
- `design-taste-frontend`'s §7.9 warrant survives but leaves "thin and grey on every row" on the
  table as a live alternative a PRD would then have to close.
- **`ui-ux-pro-max`'s redundancy warrant is the one to carry** (ruled by `high-end-visual-design`,
  and I agree): `DESIGN.md:294` and `ProgressMeter.tsx:46-47` have already certified, in writing
  and in code, that the meter is redundant with the sentence beside it — and `progressMeter.ts`
  shows the one case where that certification is false (the label counts the consecutive run while
  the track draws the plain tally, so they can only disagree part-way through). The predicate is
  *derived* rather than asserted, and it closes the thin-and-grey alternative for free. Add one
  sentence to answer the baseline defence: in `library__390__light.png` the three dead tracks read
  as a continuous beige rule as each card's last element — a mark being read as a divider, not as a
  baseline.

**Recommended: approve the narrowing with the redundancy warrant**, take `frontend-design`'s
concrete build plan as written (one `isPartWayThrough` predicate gated inside `ProgressMeter`'s
existing `tracks.length === 0` early return, so all four call sites inherit it; four test cases;
a two-line amendment to `DESIGN.md:285`/`:289`), and keep the contrast figure out of the PRD
entirely. Gate line 8 was written to ask this very question ("the empty 0/N — does it read as
noise?").

**D4 — The share page: one decision, not two.** `design-taste-frontend` f8 would close the
330–450px void between a show's genres and its figures by dropping `MAX_WIDTH` from 1180 to ~900;
`high-end-visual-design` f5 would spend part of that slack on the artwork, because the 44×62 thumb
is the smallest cover in the app on the one page that is nothing but covers. **Both fixes are good
and they compete for the same pixels.** The joint answer both lenses endorse: a measure around
**900–960** *and* a **64×90** thumb — which is not a new size, it is `recommend.tsx:1020`'s
existing row cover, so the page gains no literal and the app gains no fifth cover size. Either at
full amplitude is defensible; both at full amplitude is not, and taking them in separate sittings
means doing the row twice. Gate line 9.

**D5 — `WATCHED_FORGOT`: suppress the counts phrase as well as the meter?** The meter half falls
out of D3 automatically (a `WATCHED_FORGOT` series has nothing resolved, so it fails the gate). The
*written* half survives it: `app/s/[slug].tsx` renders "Watched (forgot details)" over "**0/2
seasons**" as text, which is a contradiction no meter rule reaches. Three lenses endorse
suppressing it, on `design-taste-frontend`'s reason — an *unknown* printed as a zero, where the
convention is a dash or nothing. `DROPPED` keeps its meter and its counts, which are informative
("you dropped it at once") rather than contradictory. **Recommended: suppress both, for
`WATCHED_FORGOT` only.** It amends the same `DESIGN.md` rules as D3, so decide them together. Gate
lines 8 and 9.

**D6 — Does the Discover hero get a dark-register value?** `logoGradient` (`colors.ts:129`,
verified here) is a module const outside the `Palette` type, so the hero is byte-identical in both
appearances *by construction, not by choice* — a full-chroma coral→violet→sky band on a `#17130F`
page, by a wide margin the brightest area in the 37-frame capture set. Options: **(a)** a
`heroGradient` entry in `Palette` with a damped dark variant (better, more work); **(b)** an
`rgba(0,0,0,0.28)`-ish scrim in dark only (one `View`, no token); **(c)** leave it loud — a
defensible reading of `DESIGN.md:151`, and the lens says so itself. Two constraints on (a) and (b):
the "AT" logo mark must not change (it is the app icon, `DESIGN.md:146` use 1), and
`design-taste-frontend` f3's `onGradient` prop should land in the same sitting either way — it just
pins the search input to whatever the hero's dark ground turns out to be. Gate line 15.

**D7 — A measure for the wide register.** `high-end-visual-design` f1 is the finding it would spend
the whole review's budget on, and it is the **common cause** beneath four others: six wide screens
reach eight content right edges spread over **499px**, and on the Library the reconcile banner and
the grid beneath it end **162px apart** with nothing between them (pixel scans, with the arithmetic
re-derived from `ReconcileBanner.tsx:67`'s inset of 16 against `index.tsx:1021`'s 28, and
`gridCardFlexible`'s `maxWidth: 184` cap stopping four cards from absorbing 134px of slack). It also
**corrects `ui-ux-pro-max` f5's claim that the `flexWrap`-versus-measured-`numColumns` correlation
is complete**: the Library uses the measured primitive and still fails, so converting For you and
Catch up to `numColumns` removes their raggedness and *leaves the void*. The decision: **one
`layout.contentMeasure` token plus one rule — at ≥900px every block begins and ends on the
measure** — which retires `design-taste-frontend` f2/f4/f8, `frontend-design` F8 and the layout half
of `ui-ux-pro-max` f5. **This is a major change: it touches every wide screen at once and will
invalidate gate lines.** Recommended: approve it **as its own PRD, sequenced last**, and take the
lens's own cheap first slice now if you want a down payment — make the banner and the grid share
one inset, one line, checkable on the Library alone.

**D8 — "Watched X/Y": one vocabulary or two?** `statusLabel.ts:22` still returns the literal string
`'Watched X/Y'` (verified in the working tree) as a **live Library filter label**, while
`app/s/[slug].tsx:72` labels the identical bucket "Part-way through" with the reason written out:
*"The app's label is shorthand its owner learned; to a stranger it is a puzzle."* Two lenses call
the app's version a template with its variables unfilled, shipped on the home screen in both
registers. The counter-position is that the divergence is deliberate — two audiences, two
vocabularies. **Recommended: adopt "Part-way through" in the app.** One line; the per-series label
("Watched 2/3 seasons") is untouched and must stay — that one has its numbers, which is the whole
difference. If you hold the two-vocabulary position instead, `statusLabel.ts:5-7` should say so as a
decision, because today it reads as an apology. Gate lines 3 and 8.

**D9 — React Compiler, or hand-written `memo()`?** `vercel-react-best-practices` F5: `memo()`
appears zero times in `app/` and `src/`, React Compiler is off, and `babel-plugin-react-compiler` is
already on disk at 1.0.0 with the Expo preset already reading the flag. It recommends turning the
compiler on (`experiments: { reactCompiler: true }`) over a dozen hand-edits, and flags it as a
major change needing a real Android run plus `npx expo export` for both platforms. `ui-ux-pro-max`
adds where to look during that run: `_layout.tsx:33-45`'s hand-managed Paper icon callback and
hoisted context value, and `useTheme.ts`'s `makeStyles` building `StyleSheet` objects inside hooks.
Two lenses note that **none of their own findings is affected either way** — every layout, token and
copy finding survives the choice. **Recommended: decide it before any hand memoization**, since the
compiler would make that work moot.

---

### 3. Settled among the lenses — recorded, no decision needed

These were contested and are now closed. Recorded so step 4 does not re-litigate them.

- **`DESIGN.md:310` is the stale line, not the Discover hero** (`frontend-design` F14a, confirmed
  independently by two more lenses, each saying it would have reported the hero as a violation
  reading `:310` alone). A one-line document correction naming all four sanctioned uses. No app
  change.
- **`error: palette.red` keeps the Dropped hue** (F14b) — destructive-means-red is worth more than
  the rule here, and one lens's own rule set *requires* it. Record the exclusion at `DESIGN.md:137`
  beside the ratings badge; do not mint a second red.
- **The airing badge gives the hue back; "Mark all" keeps it** (`design-taste-frontend`'s split of
  F11, endorsed twice). The badge is chrome and already carries the words "Currently airing";
  `[id].tsx:289`'s green "Mark all" is the colour of the state it produces. Record both exclusions
  so the next reader does not re-raise the button.
- **The `onPrimary` collision in `ignore.md:44-46` is already resolved in the dark palette** —
  `useTheme.ts:43` makes dark `onPrimary` `#17130F`, not `#FFFFFF`, so F3's fix (fill `primary`,
  ink `onPrimary`, in dark) is safe. Checked by one lens, re-confirmed by another.
- **The `index.tsx:473`/`:572` "N entries watched" tally stays.** All four lenses with a view agree
  it is inside `DESIGN.md:309`'s letter and outside its harm — a bare tally with no denominator
  hides no unfinished half.
- **The Recommend tab keeps its name; the *sort* gets renamed** (F6). `recommend.tsx:358-359`
  defends the tab in writing and no lens reopened it; "Recommended" naming both a tab and a sort
  chip 60px below it is the defect. `'Best match'`, one string. **This closes capture-pass evidence
  item 1.**
- **`ui-ux-pro-max`'s "no Welcome back greeting" claim is wrong** — `WebSidebar.tsx:53` renders it,
  in the frame that lens measured. Corrected by two lenses. Whether "Welcome Guest" (no comma, so it
  reads as a verb phrase) is wanted is a separate, pre-existing question that plan 6 owns.
- **The 38px Discover hero title stays** — `DESIGN.md:151` earns it; declined by the lens whose own
  study says 18–32px.
- **The warm dark ground stays** — declined by the lens whose rule set wants true neutrals, on the
  grounds that a deliberately warm dark is the opposite failure mode from an unconsidered navy.
- **Capture-pass evidence item 2** (the segmented control not exposed as tabs) is `ignore.md`'s ARIA
  role nesting. Out of scope, raised by nobody. Closed.
- **Capture-pass evidence item 3** (a dead session token routes to `/onboarding/privacy`) is a
  correctness defect, not a design one; no lens claimed it, and it belongs with the correctness work
  rather than with this PRD. `vercel-react-best-practices` F7 is the structural half of it — five
  independent session readers, each with its own `getSession()` and its own `loading` flag.
  **It is not in plan 26 and nothing else owns it, so it needs a home.** Recommended: add it to
  plan 22 as a fix, since what the gate needs is to tell "403 user does not exist" from "dropped
  connection", which `useLibraryMetaFlag` deliberately cannot do today.

---

### 4. Already owned — and two things this review corrects

**Owned, with the plan that has it.** None of these needs a new line anywhere.

| Finding | Already owned by |
|---|---|
| `vercel` F6 — Discover's three list calls never touch `apiCache` | **Plan 19 step 1**, verbatim, including "leave `SEARCH` uncached". Buildable now, no sign-off. |
| `vercel` F1 — the font barrels pull every weight | **"What is still owed"**, added 2026-10-21 from wave A, with the ~39 MB figure and the subpath fix. D2 is the part that is new. |
| `frontend-design` F3 — the dark selected filter chip | **Plan 22b**, second half, which already asks for a palette value and a figure in `__tests__/themeContrast.test.ts`. Three lenses now agree on the fix. |
| `vercel` F7 — five `useAccountSession` instances on one screen | **Plan 22g**'s "five inline `getSession()` repeats"; also the structural half of evidence item 3. |
| `ui-ux-pro-max` f10 — `SquareCheckbox`'s dead `onPress`/`hitSlop` branch | **Plan 22g** (dead code, verified by reference sweep). Five call sites read; none passes `onPress`. |
| `ui-ux-pro-max` f2 — no press feedback on 33 `Pressable`s | **Plan 22f** owns one instance (the Detail hero's hover-only captions, and the `hovered \|\| Platform.OS !== 'web'` one-liner). The other 32 sites are new — item 13. |
| `design-taste-frontend` f1 — "Watched X/Y" | **D8**; the replacement string is already written and argued at `s/[slug].tsx:59-72`. |
| `vercel` F4 + `ui-ux` f5 + `design-taste` f2/f4 + `frontend-design` F8 | **One edit, under D7.** Both lenses say so explicitly: `numColumns` is simultaneously the virtualization primitive and the measured-columns primitive. |
| `frontend-design` F7's Detail-row half (`entryKindLabel` on the entry list) | **Plan 23** (one `EntryList` for the four screens) is where that row belongs. The Catch up card half is new and cheap — item 1 of the PRD list. |
| `high-end-visual-design` f2 — `shadows` is light-only | Interacts with **"What is still owed"**'s `shadow*`-deprecation entry: same file, same block, one sitting. Not the same finding — item 10. |

**Correction 1 — plan 22a's premise is half false, and the half that is true has a different
mechanism.** Plan 22a says `minHeight: 44` sits on the parent `ScrollView` while the chip sets no
height, so Paper sizes it to ~32dp, and calls the gap between that comment and the code "the
finding". **Verified in the source here:** on Series Detail, `statusChipRow` carries `minHeight: 44`
and `statusChipRowContent` carries **no `alignItems`** — so the chips stretch on the cross axis and
genuinely render at 44dp (`ui-ux-pro-max` f8 measured 88 device px at 2× DPR;
`high-end-visual-design` re-measured it independently). **The Detail screen is correct and its
comment is true.** What breaks the stretch is `alignItems: 'center'` on the content container, and
that is present at `preview.tsx:324` (over a `minHeight: 34` row) and at `index.tsx:933`
(`filterRowContent`, over a `minHeight: 42` row) — both verified — and absent-but-moot in
`DropReasonChips.tsx:82`, which is a `flexWrap` row with no `minHeight` at all. So plan 22a is right
about `preview.tsx`, `index.tsx` and `DropReasonChips`, **wrong about `[id].tsx`**, and its
one-wrapper `AppChip` fix should be re-derived from the real mechanism: at three of those sites the
fix is to stop cancelling the stretch (and raise 42 → 44), not to re-implement the chip.
`s/[slug].tsx:624` and `discover.tsx:218-220` still want checking against the same mechanism.

**Correction 2 — `.impeccable/critique/ignore.md:37-39` states a premise that is false in this
build.** Its "Deliberately NOT ignored" entry says `app/series/[id].tsx` "already carries a comment
claiming this was fixed to 44 while the `minHeight` sits on the parent `ScrollView` instead of the
chip". Two lenses measured the chip at 44dp and the style blocks are confirmed above. Touch targets
stay in scope — that part is unchanged, and three findings rely on it — but **that paragraph should
be rewritten**, so the next review does not spend a slot re-deriving it and so plan 22a's text is
not re-justified from it.

---

### 5. What is left, with a recommended disposition

**Fix now — clause (a): settled, one-line-ish, and on a screen already due a gate check.** Each
joins a gate line rather than inventing a sitting.

1. **`frontend-design` F6 — rename the sort to "Best match"** (`recommend.tsx:380`). One string.
2. **`frontend-design` F12 — guard the third "Data from MyAnimeList"** on wide Detail
   (`[id].tsx:585`), matching the two screens that already do. Counted in the DOM dumps by two
   lenses, not judged. The status-column footnote is the better of the two; keep that one. Gate
   line 4's screen.
3. **`frontend-design` F4 — suppress the "Describe your taste above" notice when the profile is
   unavailable for lack of data**, and drop "deterministic ranking" from user-facing copy. The card
   above already explains that case, and one explanation is enough. Gate line 19's screen.
4. **`design-taste-frontend` f6 — stop printing "0 episodes"** at `[id].tsx:683` and
   `preview.tsx:287`. MAL omits `num_episodes` for an unfinished season, `seriesGrouping.ts` turns
   that into `?? 0`, and the row then says "Season 3 · 0 episodes" beside a badge saying it is
   airing. The comment above the render site already argues the fix for the movie case. Gate lines
   10 and 13.
5. **`ui-ux-pro-max` f1 — theme the native header bar.** Four screens draw `#FFFFFF` over a
   `#17130F` page; nothing in the tree hands React Navigation a theme (zero `headerStyle`,
   `headerTintColor` or `DarkTheme` hits). One `screenOptions` object in `_layout.tsx:89`, using the
   `useThemeColors` the file already imports and never uses; light stays byte-identical. **Gate line
   15 is the dark sitting, and this is the cheapest item in the review.**
6. **`ui-ux-pro-max` f3 — give the tab-bar label an explicit `lineHeight: 14`.** Three labels
   clipped mid-glyph on every phone capture in both themes, measured at 1:1; the descender of the
   "y" is gone in two of three words. Do **not** hardcode `tabBarStyle.height` — `getTabBarHeight`
   returns a literal height verbatim and drops `insets.bottom`. Gate line 11.
7. **`ui-ux-pro-max` f8 + Correction 1 — `preview.tsx:325` → `minHeight: 44` *and* delete
   `alignItems: 'center'` from `:324`.** Without the second edit the first does nothing; that is the
   trap worth naming. Gate line 7's flow.
8. **`vercel` F12, `design-taste-frontend` f10, `ui-ux-pro-max` f10's comment half — three stale
   comments that will mislead the next reader.** `recommend.tsx:249-254` justifies a guard against a
   condition `RecommendationRepository.ts:97` fixed; four comments in `recommend.tsx` call both wide
   lists horizontal when neither has been for some time (and f2's conversion argument is quoted
   *from* one of them, so a reader checking the precedent is told it is narrower than it is);
   `SquareCheckbox.tsx:18-20` names a screen that uses a branch no screen uses. Comment-only, and
   `CLAUDE.md`'s own convention is the warrant.

**Into step 4's PRD.** These carry a design decision, touch several surfaces, or depend on a D
above. Listed in the order `high-end-visual-design` recommends if the gate is the binding
constraint (**tokens → component → measure**):

9. **The token sweep (and the rule under it).** `frontend-design` F5 — `secondaryContainer` is
   unthemed MD3 lavender, the largest non-palette colour field in the captures, in an app that bans
   cool greys; `hoverWash` / `textPrimary` are the system's own answer. Plus `ui-ux-pro-max`'s
   arithmetic for the dialog backdrop, solved on all three channels from a capture: Paper's default
   `rgba(51,47,55,0.4)` → `rgba(58,42,28,0.4)`, the shadow token at 40% — which matters because an
   open dialog's scrim is the largest single colour field in the app. Plus the remaining unset MD3
   tokens (`secondary`, `tertiary`, `surfaceVariant`, `primaryContainer`, `backdrop`). **One rule
   covers all of it and it is the one `high-end-visual-design` wants written:** *anything with a
   colour in it lives in `Palette`; nothing that draws lives in a module const beside it.* That one
   sentence is also the fix for item 10, D6 and item 5's root cause.
10. **`high-end-visual-design` f2 — the dark depth story.** Measured both ways: compositing
    `#3A2A1C` at `lg`'s 0.16 over `#17130F` gives `#1D1711`, *lighter than the page*, and a column
    scan puts a card's ground at −9 levels in light and **+2 in dark**, so the three-step scale
    `DESIGN.md` calls a Key Characteristic collapses to one halo. `shadows` moves into `Palette`
    (verified: it is a module const at `colors.ts:100`, and `darkColors` is a `Palette` spread, so
    it was never a candidate for the dark re-check). Either give dark true-near-black steps measured
    the way light's were, or make them surface steps as MD3 does and say so. Do it in the same
    sitting as the owed `shadow*`-vs-`boxShadow` platform split.
11. **`high-end-visual-design` f4 + f6 and `ui-ux-pro-max` f11 — one `CoverImage` component.**
    Thirteen `expo-image` sites, four corner radii with no relationship to size and one raw literal
    `8`; no `transition` at any of them, so every cover hard-cuts from the deliberate warm
    placeholder to artwork; and the For-you card's cover is 12 where concentricity wants 6 (16 outer
    − 10 inset). One component carries the radius-by-width rule, `transition={180}`, and the
    `coverPlaceholder` token `DESIGN.md:155` already minted. Pairs with D4's thumb size.
12. **`frontend-design` F9 — one `SectionLabel`, sentence case.** Nine hardcoded ALL-CAPS eyebrows
    at four sizes and three letter-spacings, in a system whose Typography section never mentions
    uppercase. Three rule sets independently read the tracked-caps eyebrow as a template tell, and
    the lens whose own skill *prescribes* it endorsed the removal. Two refinements both other lenses
    added: set it at **12px**, not the current 11/11.5, and take `letterSpacing` to 0 — tracking
    exists to rescue caps. The labels themselves are useful structure; it is the treatment that is
    borrowed.
13. **`ui-ux-pro-max` f2 — press feedback at the 32 sites plan 22f does not cover.**
    `DESIGN.md:306` already specifies the behaviour *and* the tokens (`hoverWash` for row-shaped
    pressables, 0.92 for cards, both with dark values), and the implementation reaches only web, so
    the document asserts a native story the code does not have. The tick row is the sharp case: it
    navigates nowhere, so between the finger landing and the optimistic repaint the app is
    indistinguishable from one that did not receive the tap — on the control `DESIGN.md:264` calls
    the primary verb. This *implements* a documented rule rather than changing one. Two notes to
    carry: prefer the `({ pressed })` style-callback form over `android_ripple`, which interacts
    badly with `removeClippedSubviews`; and a ~120ms ease-out on *release* only is the whole of the
    refinement anyone asked for.
14. **`ui-ux-pro-max` f4 — two error boundaries.** Zero in the tree, against `CLAUDE.md` guardrail
    #5 asking for exactly this in the app's own words. A root one wrapping the `<Stack>` with a
    retry, and one on `app/s/[slug].tsx`, whose visitor has no session, no app around the page and
    no retry but a reload. The exposure is not hypothetical: three other findings in this review are
    render-body reads of values the domain does not guarantee.
15. **`design-taste-frontend` f7 — the status dot on the two surfaces that drop it.** The phone
    Library filter chip (one control, two encodings 900px apart, against `DESIGN.md:104`'s "one
    system wearing two layouts") and the Add dialog's five rows — which is the one moment a user is
    asked to *learn* the six statuses and the only status surface that teaches them with no colour
    attached. **Explicitly not** the Detail chip row: its fifth choice has no hue, and four dots
    beside a blank fifth chip is worse than none. Composes with **`frontend-design` F13** (the Add
    dialog never asks its question — a group label matching `preview.tsx:157`, and drop the ASCII
    quotes from the title) in the same block.
16. **`design-taste-frontend` f3 — `onGradient` on `AppSearchbar`.** The one control the Discover
    hero exists for is the only element on it that follows the theme, so in dark it is a void
    punched in a coral field while every other element is pinned to white by an explicit written
    decision (`discover.tsx:321-322`). The component already has the shape for it (an `onSurface`
    boolean). The value depends on D6; neither blocks the other.
17. **`design-taste-frontend` f5 — the wide Detail hero's unfilled slot.** ~70% empty because
    `[id].tsx` never passes `summary` while `preview.tsx:140` does — and the comment justifying that
    ("on the real Detail screen a plot summary is filler") describes a decision the screen reversed:
    it renders the synopsis 40px lower, in a narrower column, clipped to three lines. **The comment
    must be corrected either way.** Two caveats: filling the slot moves body copy onto the gradient,
    where `heroMutedText` is out of scope per `ignore.md`; and an enclosure 70% empty reads as a
    frame around nothing, so the alternative is to shrink the hero rather than fill it.
18. **`design-taste-frontend` f9 + `ui-ux-pro-max` f6 — the Account screen, one sitting.** Two dead
    controls at rest with nothing saying why — on the guest-conversion surface, where both paths out
    read as unavailable while the destructive one reads as available — and a password field with no
    `autoComplete`/`textContentType` and no visibility toggle, so a guest who converts has no stored
    credential for the account they just created, on a screen whose own copy warns that a guest list
    "can't be reached again". **This is also plan 21's screen** (forgot password), so sequence the
    three together or the screen gets opened three times.
19. **`vercel` F2 — the 60-second library refetch.** `PERIODIC_MS = 60_000` (verified) invalidates
    the whole library every minute, forever, per open tab, with no visibility or foreground guard —
    contradicting `queryClient.ts:6-8`'s own stated design, and carrying over a cadence from a
    *watermark* poll against a deleted local mirror while dropping the cheapness that made the
    cadence affordable. `refetchOnWindowFocus` and the AppState listener already cover the case it
    exists for. Gate the interval on `active`, raise it to ~10 minutes, or invalidate with
    `refetchType: 'none'`. **Plan 19's family, not the design PRD's.**
20. **`vercel` F8 — the first-run import writes series one at a time.** Sequential `add_series`
    round trips at the codebase's own ~350ms figure is ~90 seconds of silence for a 250-show
    library, and `mapWithConcurrency` is already on disk and already used for this shape. Thread a
    progress callback so the save stage has the bar the fetch stage has. Gate line 16's sitting.
    **Plan 19's family.**
21. **`vercel` F9 / F10 / F11 — three smaller performance items.** `removeClippedSubviews` +
    `initialNumToRender` on the phone Library list, which its wide-web sibling and `reconcile.tsx`
    both carry (carry `ui-ux-pro-max`'s interaction warning with press feedback, and plan 26g's
    warning about that flag on rows that grow when expanded); `useMalLinkStatus` onto TanStack
    Query, which also replaces the hand-rolled `useFocusEffect` and gives the import gate something
    better than `false` to read on a failed request; and the whole `ReconcileSeries` JSON-serialised
    into a route param, which on a Render static site is a real URL-length risk — fix the transport,
    not the intent, with a module-level handoff keyed by `rootMalId`. **Plan 19's family**, and
    F10's second half (a transient failure sending a MAL-linked account past the import gate) is a
    correctness edge for plan 22.

**Owed — clause (b), into "What is still owed" with the reason.**

22. **`high-end-visual-design` f7 — the login screen as the app's least-designed arrival surface.**
    The lens raises it as a question and attaches its own answer: do **not** add a fifth gradient
    use. The two things it would do are free, and recommended as copy fixes inside item 18's
    sitting: give the two text links different weights, since they are different-consequence choices
    rendered identically; and fix "Or create/log into an account", the one label in the app with a
    slash doing a conjunction's work. Defer the rest — "let the mark be large" (96px on a 390px
    screen is a favicon) is a real option and wants your signature, not a lens's.
23. **The tablet register.** `ui-ux-pro-max` declines it with a note: `app.json:11` declares
    `supportsTablet: true` while `DESIGN.md:185` says native never crosses into the desktop
    register, so an iPad gets a stretched phone layout and the dev environment cannot check it. One
    line in `DESIGN.md` recording that a tablet deliberately gets the phone register. No app change;
    goes with the document work.

**Declined — clause (c), with the reason, so no future review spends a slot on it.** The five
unanimous declines in §1, plus: `content-visibility` in its CSS form (no DOM on two of three
targets — the applicable form is list virtualization, which is D7's edit); haptics on tick (a new
native dependency; item 13 is the right version of it, and if a device still feels unacknowledged
afterwards, haptics is the follow-on); skeleton screens (the app's loading states are tagged unions
carrying progress *messages*, which is strictly more informative, and the one place a skeleton would
win is better fixed by D2); `prefers-reduced-motion` (nothing to reduce — and still nothing after
item 13, since an opacity dip on press is feedback, not motion); labels above fields instead of
Paper's floating label (two independent rule sets agree it does not apply on this stack); landscape
(`app.json:6` is `portrait`, deliberately); `cachePolicy='memory-disk'` on covers (below the noise
floor, and the lens that owns that judgement did not raise it); a call to action on the share page
(`CLAUDE.md` §9's stance is deliberate and is also the compliance posture); a KPI strip or any chart
on a seven-show library (the lens's own chapter says to draw no chart when there are only a few
numbers); and every mechanic in `high-end-visual-design`'s own catalogue that needs
`backdrop-filter`, `IntersectionObserver`, CSS noise or magnetic hover physics — declined by that
lens itself, at the top of its take, rather than smuggled in as findings.

---

### 6. What step 4's PRD should say, and what it should not

**It should carry:** D3's narrowing with the **redundancy** warrant only; D5; the token rule from
item 9 (*anything with a colour in it lives in `Palette`*) with items 9 and 10 and D6 under it; the
`CoverImage` component (item 11) with D4's thumb; `SectionLabel` (item 12); press feedback (item 13)
and error boundaries (item 14); the status-dot and Add-dialog block (item 15 with F13); `onGradient`
(item 16); the Detail hero slot (item 17); the Account/login sitting (item 18 with item 22's two
copy fixes); and the document work — three missing paragraphs (a measure, a dark depth story, a
cover-art shape rule) plus the four one-line corrections from §3 and §4 and item 23's tablet line.

**It should not carry:** D7's measure, which wants its own PRD and will invalidate gate lines (take
only the one-line banner/grid inset slice if you want a down payment this cycle); plan 19's family
(items 19, 20, 21, and `vercel` F6, which plan 19 step 1 already owns verbatim); plan 22's family
(§4's table, plus the correctness halves of evidence item 3 and F10); plan 23's family (the Detail
entry row); and everything in §5's decline list.

**Sequencing, and why.** `high-end-visual-design`'s order — token work, then the component, then the
measure — because the first two check cheaply on one screen each while the measure touches every
wide screen at once. The review runs **before** the gate is emptied for the reason plan 20 recorded
and this plan inherited: a fix landed after a screen is checked invalidates that check. Eight of the
items above land on screens gate lines 4, 7, 8, 9, 10, 11, 15 and 16 already send you to, which is
the whole point of having run it now.

---

## The takes

**Wave A landed 2026-10-20**, both lenses writing into an empty takes section, so neither is
anchored by the other — which is why both sections say so in their own words rather than claiming
agreement with nobody. Each lens wrote `.design-review/takes/<install name>.md` and this file
appends it verbatim: `.design-review/` is gitignored, so **appending here is what preserves a
take at all**, and two agents appending to one tracked file concurrently can interleave or lose a
section. Wave B (`design-taste-frontend` with its redesign route, `ui-ux-pro-max`) and wave C
(`high-end-visual-design`, alone and last) append below, reading everything above them.

Two things the user should know before reading. `vercel-react-best-practices` **hit the account's
session limit** on its final hand-back; its file was already complete on disk and was verified
section by section before being appended — nothing is truncated. And `frontend-design` carries a
**sixth section its contract did not ask for**, `### Follow-up: the Progress Meter's information
value`: the user asked, after that take was written and frozen, whether the Library's meter lines
earn their place. It is filed there rather than as a finding because it answers a question put to
the lens, not one the lens found.

---

## frontend-design

*Wave A. Written against the 37 captures in `.design-review/capture/` and the working tree they were
taken from. Every claim below was opened in the source and confirmed; nothing is recalled.*

**One process note, since `design_review.md` asks for it:** no script route was closed to me.
`frontend-design` vendored as 2 text files (`SKILL.md`, `LICENSE.txt`) and ships no `scripts/`
tree, so unlike the other four lenses I lost nothing to the executable filter. I read the skill in
full and applied it directly.

---

### 1. Verdict

**This is a designed app, not a templated one, and that is unusual enough to say first.** The thing
my lens exists to catch — a product that reached for the defaults and called it a style — is not
what is here. The palette is a real decision with recorded arithmetic behind it (warm neutrals,
cool accent, six status hues each owning exactly one meaning). The type pairing is deliberate and
the Title Font Rule is a genuinely good idea: a show's name is set in a different face from the
chrome around it, everywhere, so "what show is this" and "what the app is saying" never blur. The
dual seasons/movies count is a real product idea rather than a visual one, and `DESIGN.md` defends
it harder than most design systems defend anything. The Progress Meter's rule list — equal-width
tracks, skipped entries at 40% in the same hue, a 0/0 half drawing nothing — is the kind of writing
that only comes from actually having drawn the thing.

**What is wrong is not taste. It is that the system has drifted away from its own document, and the
drift is concentrated in three places:** the wide-web register, the dark appearance, and the words.

- **The wide register is the weakest surface.** The same object — a show's poster in a grid — is
  drawn at three different widths on three screens (110 / 178 / 184px), with two different gutters,
  and `DESIGN.md:186` names only one of them. At 1440 the Discover grid is still the phone's 110px
  tile, so a desktop window renders phone furniture with the year clipped off every subtitle.
- **Dark is not a second appearance so much as a palette swap that was not re-checked against each
  component's neighbours.** The clearest case: the Library's selected filter chip, the most-pressed
  control on the home screen, drops from **16.1:1** distinguishable in light to **1.35:1** in dark.
  The `primaryDark` comment reasons about the token against *the page* and is right about that; the
  chip's actual neighbours are other chips, and against those it vanishes.
- **The words are the least-designed part of the app.** My skill treats copy as design content, and
  by that measure there is one instruction that points at a control the line above it says does not
  exist, one word used for two different controls 60px apart, one card that names the same show
  twice and truncates the half that answers the question, and nine hardcoded ALL-CAPS eyebrows — the
  single commonest tell on my own calibration list — in a system whose Typography section never
  mentions uppercase at all.

The decoration is already restrained. Chanel's accessory is not what needs removing here. **The work
is to make the second register and the second appearance as considered as the first of each, and to
give the copy one pass with the same discipline the colour got.**

---

### 2. Agreement / disagreement with takes already in `design_review.md`

**There are none.** `design_review.md`'s "The takes" section is empty — it holds only the step-2
instruction line. I am wave A writing into an empty file and am anchored by no one. I have not read
any other lens's output, and nothing below is a response to one.

I do engage with the three **capture-pass evidence items** (`design_review.md:124-134`), which are
explicitly *not* takes:

- **Evidence 1 ("Recommended" vs "For you")** — reproduced. I decline to re-raise it as a rename,
  because `app/(tabs)/recommend.tsx:358-359` defends the choice in writing and the reasoning holds.
  I raise the *new* half instead (finding 6): the word is used twice on one screen.
- **Evidence 2 (segmented control not exposed as tabs)** — a11y role nesting is in `ignore.md`. Not
  re-raised. My finding 5 is about that control's *colour*, which is a different claim.
- **Evidence 3 (dead session token after delete)** — a routing/state bug, outside my lens. No view.

---

### 3. Findings

#### 1. The share page sums seasons and movies into one fraction — the exact thing `DESIGN.md:309` bans

- **Anchor:** `app/s/[slug].tsx:144-145` and `app/s/[slug].tsx:239`; capture
  `shared-page__1440__light.png` (header line, reads "7 shows · **7 of 18 seasons and films
  watched**").
- **Verified how:** read the code. Lines 144-145 are literally
  `watchedEntries += series.progress.seasons.watched + series.progress.movies.watched` and
  `totalEntries += series.progress.seasons.total + series.progress.movies.total`. Line 239 renders
  them as one `X of Y`. Checked against `DESIGN.md:309` ("**Don't** add any new surface that sums
  the seasons and movies halves into one number or one bar") and `DESIGN.md:286` ("Summing them is
  the collapse the dual count exists to prevent... The share page drew exactly that until
  2026-10-18").
- **Confidence:** high. This is the one finding where I am *enforcing* a binding, not arguing with
  one.
- **Severity: high.** The share page is the only surface a stranger ever sees, and the first
  sentence on it performs the collapse the product exists to prevent. The Progress Meter directly
  below it was fixed on 2026-10-18; the summed sentence above it was left.
- **Change:** phrase the two halves, the way every other surface does — reuse `progressPhrase`
  rather than a second count. "7 shows · 7/14 seasons, 0/4 films watched", dropping an empty half
  exactly as the label rule already requires. If one number is wanted for the header's rhythm, it
  can only be the show count, which is already there.
- **Secondary, lower confidence:** `app/(tabs)/index.tsx:473` and `:572` render
  "`{n} series · {watchedEntryCount} entries watched`", and `watchedEntryCount`
  (`app/(tabs)/index.tsx:206`) is also a sum across both kinds. It is a bare tally with no
  denominator, so it does not hide an unfinished half the way a fraction does — I read it as inside
  the rule's letter but outside its harm. Flagging it for the user to settle rather than asserting
  it.

#### 2. On a phone, Series Detail shows no indication of which status is active

- **Anchor:** `app/series/[id].tsx:517`; `src/theme/statusChipLabels.ts:28-31`; capture
  `series-detail__390__light.png`.
- **Verified how:** read the ScrollView at :517 — `horizontal`,
  `showsHorizontalScrollIndicator={false}`, no `ref`, no `contentOffset`, no scroll-to-active. The
  chips render in `EDITABLE_STATUS_CHOICES` order with `NONE` ("Track marks") **last**. `NONE` is
  the status of every derived-status show — i.e. everything reading Watched or Watched X/Y, which is
  most of a library. The capture confirms it: four white unselected chips, and the selected fifth is
  a ~6px blue sliver at the screen edge. `statusChipLabels.ts:28-31` already knows this — "this
  fifth chip starts ~26px past the right edge of a 360px screen whatever it says" — but treats it as
  a cost of the *label*, not as the control losing its state.
- **Confidence:** high on the behaviour; the capture and the code agree and the code comment
  concedes the geometry.
- **Severity: high.** The screen's primary control cannot show its own value in the common case, and
  the one row in the app that *does* show a scroll indicator (`app/(tabs)/index.tsx:604`) is the
  Library filter row, where the active chip is already first. The setting is exactly backwards on
  the screen that needs it.
- **Change:** cheapest correct fix — put `NONE` **first** in `EDITABLE_STATUS_CHOICES` for the chip
  row. It is the default and the "stop overriding" option, so first is where a default belongs, and
  it is then on screen in every case. Failing that, scroll the active chip into view on mount
  (`ref` + `scrollTo`), and drop `showsHorizontalScrollIndicator={false}` on this row. Same applies
  to `app/series/preview.tsx:223`, which is the same component shape.

#### 3. In dark mode the Library's selected filter chip is 1.35:1 from the unselected ones (16.1:1 in light)

- **Anchor:** `app/(tabs)/index.tsx:934-937`; `src/theme/useTheme.ts:48` (`primaryDark: '#3B322A'`);
  `src/theme/colors.ts`; captures `library__390__dark.png` vs `library__390__light.png`.
- **Verified how:** `filterChipActive` fills with `colors.primaryDark`; `filterChip` fills with
  `colors.surface` and strokes with `colors.border`. In dark those are `#3B322A` on `#221C16` with a
  `#3A3128` border — the selected chip's **fill** and the unselected chip's **border** are the same
  tone. I computed the relative luminances by hand (WCAG formula, not read off a tool):
  L(#3B322A) = 0.0338, L(#221C16) = 0.0123 → **1.35:1**. In light the same pair is `#26201B` on
  `#FFFFFF` → L = 0.0153 vs 1.0 → **16.1:1**. The capture bears it out: in `library__390__dark.png`
  the selected "All (7)" chip reads as *less* present than its unselected neighbours, because the
  neighbours have a visible border and it does not.
- **Confidence:** high on the arithmetic; high on the visual, since the capture shows it directly.
- **Relation to `ignore.md`:** this is **not** the ignored WCAG 1.4.11 item. I am not claiming a
  conformance target. The claim is that the *selected state does not read as selected* — a hierarchy
  failure visible to everyone in the capture, which `ignore.md`'s own "Deliberately NOT ignored"
  section keeps in scope ("fails for every user"). If the user reads it otherwise, drop it.
- **Severity: high.** The Library is the home screen and this is its most-pressed control.
- **Change:** the dark `primaryDark` was chosen for the *inverted toast background* job
  (`useTheme.ts:46-47` says so explicitly) and is correct for that. Give the chip its own selected
  treatment in dark rather than borrowing that token: fill `colors.primary` (`#7BA6D6`) with
  `onPrimary` (`#17130F`) text, which is the system's own documented selected-chip state everywhere
  else (`DESIGN.md:245`) and which `useTheme.ts:42-44` already computed at 7.3:1. The Deep Ink
  one-off at `DESIGN.md:245` was minted for the light register; the honest resolution is to scope it
  to light rather than to find a fourth value.

#### 4. "Describe your taste above" instructs an action the line above it says is unavailable

- **Anchor:** `src/repositories/GeneratedCandidateRepository.ts:53`;
  `src/components/TasteProfileCard.tsx:69-70` and `:143`; capture
  `recommend-foryou__390__light.png`.
- **Verified how:** the card's empty branch (`:69-70`) renders *"Once you've finished or dropped
  about 5 series, this will describe what you actually go for. Right now there isn't enough to go
  on."* and renders **no button** — the "Describe my taste" action at `:143` is in the other branch.
  Immediately beneath, `NOTICE_NO_PROFILE` renders *"Describe your taste above to get fresh picks
  the deterministic ranking can't find."* The capture shows the two sentences consecutive. Two
  separate problems in one line: an instruction with no affordance, and **"deterministic ranking"**,
  which is internal vocabulary — `grep` shows the phrase otherwise appears only in domain comments
  and repository internals, never anywhere else a user can see.
- **Confidence:** high.
- **Severity: high** for copy, trivial to fix. My skill: "Name things by what users will understand
  in simple language, not by how the system is built," and "An empty screen is an invitation to
  act" — this one invites an act it has disabled.
- **Change:** suppress the notice entirely when the profile is unavailable *for lack of data* (the
  card above already explains that case, and one explanation is enough). Keep a notice only for the
  case where the user can act, and drop the machine word: "Describe your taste to get picks the
  ranking can't reach on its own."

#### 5. The most prominent selected state in the app is Material's unthemed lavender

- **Anchor:** `src/theme/theme.ts:10-30` (the `colors` override list); captures
  `recommend-foryou__390__light.png`, `recommend-foryou__390__dark.png`,
  `recommend-catchup__1440__light.png`.
- **Verified how:** `buildTheme` overrides `primary`, `background`, `surface`, `elevation.level1-3`,
  `onPrimary`, `outline`, `outlineVariant`, `onSurface`, `onSurfaceVariant`, `error` — and nothing
  else. `secondaryContainer` is therefore MD3's default, which Paper's `SegmentedButtons` uses for
  its selected half. The captures confirm: the selected half is a cool lavender in light and a
  desaturated violet-grey in dark, in an app whose `DESIGN.md:117-129` describes its neutrals as
  deliberately warm and which warns at `DESIGN.md:314` that "one cool grey in the middle of them
  reads as a bug".
- **Confidence:** high that the token is unset and that the colour on screen is not from this
  palette. Medium on the exact hex, since I did not render it — but it is visibly not any value in
  `src/theme/colors.ts`.
- **Severity: medium-high.** It is also a near-miss on the One Status One Color rule: a purple fill
  is the app's Plan-to-watch signal (Queue Violet), and this is the one large purple area in the UI
  that means nothing of the sort.
- **Change:** add `secondaryContainer: palette.hoverWash` and
  `onSecondaryContainer: palette.textPrimary` to `buildTheme`. `hoverWash` is already the system's
  documented "this one is chosen" wash (`DESIGN.md:160`, and `darkColors.hoverWash` at
  `useTheme.ts:57` exists for exactly this role), so the selected tab then matches the sidebar's
  active row and the Library's active filter row instead of inventing a third selected-state colour.
  Worth a sweep of the other unset MD3 tokens (`secondary`, `tertiary`, `surfaceVariant`,
  `primaryContainer`, `backdrop`) at the same time — any Paper component reaching for one is
  currently drawing from Material's default palette, not this one.

#### 6. "Recommended" names two different controls on the same screen, 60px apart

- **Anchor:** `app/(tabs)/recommend.tsx:360` (tab label) and `app/(tabs)/recommend.tsx:380` (sort
  chip label); captures `recommend-foryou__390__light.png`, `recommend-foryou__1440__light.png`.
- **Verified how:** read both lines. :360 is the segmented tab; :380 is
  `{sortMode === 'RATING' ? 'Top rated' : 'Recommended'}` on the sort chip. In the 390 capture they
  sit on consecutive rows: the selected tab reads "Recommended" and the chip directly below it also
  reads "Recommended".
- **Confidence:** high.
- **Severity: medium-high.** My skill: "An action keeps the same name through the whole flow... The
  vocabulary of an interface is the signposting." Here one word signposts two destinations — pick
  the list, and sort the list. This is plausibly part of what sent the capture run to the wrong tab
  (`design_review.md:124-128`), though I cannot verify that.
- **Change:** rename the **sort**, not the tab — `recommend.tsx:358-359`'s defence of the tab name
  is sound and I am not reopening it. The sort's sibling value is "Top rated", so "Best match"
  parallels it and says what the ordering is: `{sortMode === 'RATING' ? 'Top rated' : 'Best match'}`.
  One string.

#### 7. The Catch up card prints the show's name twice and truncates the part that answers the question

- **Anchor:** `app/(tabs)/recommend.tsx:659` (phone) and `:783` (wide);
  `src/domain/series.ts:154-162` (`entryKindLabel`); captures `recommend-catchup__390__light.png`,
  `recommend-catchup__1440__light.png`.
- **Verified how:** both call sites pass the raw MAL entry title as the card's second line. For a
  sequel that string is the series title plus a suffix, so the card renders "Mission: Yozakura
  Family" over "Mission: Yozakura Family Season 2 Part 2" — 24 of 39 characters repeated. On wide
  the second line is `numberOfLines={1}` at a 158px column, so it clips to "Mission: Yozakura Family
  …" and the season is gone entirely. Both captures show it. `src/domain/series.ts:154` already
  exists for precisely this — "The one wording of a numbered entry — 'Season 2' / 'Movie 1' — for
  the three screens that list entries (Detail, the not-yet-tracked Preview, Reconcile)". Catch up is
  the fourth screen that names an entry and it is not using it.
- **Confidence:** high.
- **Severity: medium-high.** The tab's entire job is "what do I watch next on this show", and the
  answer is the clipped substring.
- **Change:** pass `entryKindLabel(...)` as the card's meta line instead of `item.entry.title`, on
  both registers. The card already carries the series title above it, so "Season 3" is the whole of
  what the second line needs to say — and it then matches how Detail, Preview and Reconcile name the
  same entry.

#### 8. One card idea, three widths and two gutters

- **Anchor:** `src/components/PosterTile.tsx:45` (`width: 110`), `app/(tabs)/recommend.tsx:1092`
  (`width: 158 + 20`) and `:1081` (`gap: 16`), `app/(tabs)/index.tsx:75-76`
  (`GRID_CARD_WIDTH = 184`, `GRID_GAP = 22`); `DESIGN.md:186`; captures `discover__1440__light.png`,
  `library__1440__light.png`, `recommend-foryou__1440__light.png`.
- **Verified how:** read all four declarations. `DESIGN.md:186` names exactly one spec — "Poster/grid
  cards target a ~184px column with 22px gaps". Library matches it. The For-you web card is a 158px
  cover column at a 16px gap. `PosterTile` is a flat `width: 110` with no wide variant at all, so
  Discover draws the **phone tile** at 1440 — measurable in the capture, where a Discover cover is
  ~111px wide beside a Library cover at ~185px on the previous screen.
- **Confidence:** high on the numbers; they are literals.
- **Severity: medium.** Three sizes for the same object is what makes a two-register system read as
  two systems. It also produces a second, visible defect: at 110px the tile subtitle is
  `numberOfLines={1}` (`PosterTile.tsx:37`) and "1 season · Winter 2026" does not fit, so **every**
  Discover tile in both captures clips at the year — the one part of the string that distinguishes
  one tile from the next ("1 season · Winter …", six times over).
- **Change:** give `PosterTile` a wide-web width that matches `GRID_CARD_WIDTH` (184) behind the
  existing `useIsWideWeb`, and move the For-you web card's 158 to the same constant with the 22px
  gap. One exported token in `src/theme/colors.ts` next to the radius scale, three call sites. At
  184px the subtitle also fits, which removes the truncation without a second fix. If the narrow
  Discover row is wanted deliberately on wide web, `DESIGN.md:186` should say so and name the second
  width — my objection is to three undocumented values, not to there being two.

#### 9. Nine hardcoded ALL-CAPS eyebrow labels, at four sizes and three letter-spacings

- **Anchor:** `app/(tabs)/index.tsx:480` (`STATUS`), `:493` (`COUNT`); `app/s/[slug].tsx:440,446,454`
  (`STATUS`, `KIND`, `GENRE`); `app/series/[id].tsx:412` (`SEASONS & MOVIES`), `:433` (`STATUS`);
  `app/series/preview.tsx:144,157,241` (`SEASONS & MOVIES`, `ADD AS`, `SEASONS & MOVIES`). Styles:
  `index.tsx:999` (11px / ls 1.4), `series/[id].tsx:946` (11.5 / 1.4), `:952` (11.5 / 1.2), `:903`
  (labelLarge / 1), `:932` (ls 1), `recommend.tsx:1076` (12 / 1), `s/[slug].tsx:599` (labelSmall / 1),
  `preview.tsx:342` (11.5 / 1.4), `EntryPicker.tsx:212,215`, `DropReasonChips.tsx:80`.
  Captures: `series-detail__390__light.png`, `shared-page__1440__light.png`,
  `library__1440__light.png`.
- **Verified how:** grepped; the caps are **literal strings**, not `textTransform`, so there is no
  single switch. Counted the style declarations: nine near-identical eyebrow styles across four font
  sizes and three letter-spacing values. Cross-checked `DESIGN.md`'s Typography section — it defines
  Display / Headline / Title font / Title / Label / Body and **never mentions uppercase or tracking
  anywhere**. This treatment is in the app nine times and in the design system zero times.
- **Confidence:** high.
- **Severity: medium.** My skill names this twice on its own calibration list — "Using all caps for
  labels" under the default typographic treatments to avoid, and "a tracked-out ALL-CAPS eyebrow
  label above every heading" under template chrome that appears whatever the subject. It is the
  single most reliable generated-page tell, and the one unconsidered typographic move in an
  otherwise considered system. Literal caps also bake the casing into the string, which costs an
  i18n pass later and makes a screen reader guess at initialisms.
- **Change:** two steps, both small. (a) Sentence case the strings — "Status", "Count", "Kind",
  "Genre", "Seasons & movies", "Add as" — keeping the small size and Faint Ink, which is what is
  actually doing the work of making them recede; drop `letterSpacing` to 0, since tracking exists to
  rescue caps. (b) Collapse the nine styles into one `SectionLabel` component beside
  `SeriesTitleText`, so the four sizes become one and `DESIGN.md`'s Typography section can name it
  as a real role. The structure these labels encode is genuinely useful (my skill: "Visual structure
  is information") — it is the *treatment* that is borrowed, not the labels themselves.

#### 10. "Watched (forgot details)" always renders beside an empty 0/N progress meter

- **Anchor:** `app/(tabs)/index.tsx:803` and `:874`; `app/s/[slug].tsx:537` and `:549`; captures
  `library__390__light.png` (Magical Girl Raising Project — "Watched (forgot details)" over an empty
  sand track) and `shared-page__1440__light.png` (same show — "Watched (forgot details)" over
  "**0/2 seasons**").
- **Verified how:** read all four call sites; the meter and the counts phrase render with no status
  condition. `WATCHED_FORGOT` is a manual status whose entries are by definition unmarked, so the
  meter always reads 0/N for it. The share page states the contradiction in words: the status says
  watched, the number beneath says none watched.
- **Confidence:** high on the behaviour; medium on the fix being the right one, since it touches a
  binding.
- **Severity: medium.** It is the one place where the system's two best components — the status
  label and the Meter — say opposite things about the same show, and it is visible to a stranger on
  the share page.
- **Change, argued in writing rather than taken:** `DESIGN.md:285` says the Meter draws "wherever a
  tracked series' status appears", and `DESIGN.md:289` already carves out the case where a half has
  nothing to say ("A 0/0 half draws nothing at all, matching the label"). I am proposing a sibling
  of that existing rule, not an overturn: **a `WATCHED_FORGOT` series draws no meter and no counts
  phrase**, because the status explicitly asserts the per-entry marks are unknown. `DROPPED` should
  **keep** its meter — "Dropped / 0/4 seasons" is informative (you dropped it at once) and is not a
  contradiction. This is a decision for the user, not something I would have a lens change quietly.

#### 11. The "Currently airing" badge is Signal Green — the Watched hue — beside unticked checkboxes

- **Anchor:** `src/components/AiringBadge.tsx:43-44` (`backgroundColor: colors.green`,
  `color: colors.green`); `src/theme/colors.ts:46` (`green: '#10B981'`); `DESIGN.md:137`,
  `DESIGN.md:299`; capture `series-detail__390__light.png`.
- **Verified how:** read the component. The file's own comment at `:5-6` concedes it — "matches the
  green used for watched ticks elsewhere in the app" — treating the collision as a feature. The
  capture shows the cost: on the Season 3 row, a green "Currently airing" pill sits ~20px right of
  an **unticked** checkbox, with two green *ticked* checkboxes directly above it. `DESIGN.md:299` is
  unambiguous: "Never reuse Signal Green... for anything that isn't that status — including charts,
  badges, or one-off accents." `DESIGN.md:137` grants exactly one exclusion from the status palette
  and it is the recommendation ratings badge, not this one.
- **Confidence:** high.
- **Severity: medium.** Airing status and watch status are different axes, and this is the one row
  in the app where the two are adjacent and identically coloured.
- **Change:** the airing badge is chrome, not a watch status, so draw it in chrome colours — Faint
  Ink text with a Warm Hairline border, or Control Blue if it needs to be noticed. Alternatively,
  record a second explicit exclusion in `DESIGN.md:137` alongside the ratings badge. Either is fine;
  the current state is the rule being broken without being amended.

#### 12. Wide-web Series Detail says "Data from MyAnimeList" three times

- **Anchor:** `app/series/[id].tsx:444` (status-column footnote) and `:585` (unguarded
  `<MalAttribution />`); `src/components/web/WebSidebar.tsx` (sidebar footer); DOM dump
  `series-detail__1440__light.html`.
- **Verified how:** counted occurrences in the DOM dump — `grep -o 'Data from MyAnimeList' | wc -l`
  returns **3** for `series-detail__1440__light.html` and **1** for `library__1440__light.html`,
  `discover__1440__light.html` and `recommend-foryou__1440__light.html`. The difference is a missing
  guard: `app/(tabs)/discover.tsx:168` and `app/(tabs)/recommend.tsx:563` both wrap it in
  `{!isWideWeb && ...}`; `app/series/[id].tsx:585` does not. The comment at `:581-584` even notes
  "The wide-web branch above says the same thing in its status column footnote" — and then renders
  it anyway.
- **Confidence:** high — this is counted, not judged.
- **Severity: low-medium.** Guardrail #4 asks for attribution to be present, which one line
  satisfies; three is not more compliant, just noisier, and it undercuts the screen's one quiet
  footnote.
- **Change:** guard `app/series/[id].tsx:585` with `{!isWideWeb && ...}`, matching the two screens
  that already do. The status-column footnote at `:444` is the better of the two on wide — it says
  something extra ("watch marks stay in your account") — so keep that one.

#### 13. The Add dialog never asks the question it is asking

- **Anchor:** `src/components/AddSeriesDialog.tsx:162`; `app/series/preview.tsx:157`; capture
  `add-dialog__390__light.png`.
- **Verified how:** the dialog renders a title, a four-to-five-line synopsis with "Read more", then
  five bare radio rows. There is no label on the list — the capture shows the user going straight
  from a plot summary into "Plan to watch / Currently watching / Watched / Dropped / Watched (forgot
  details)" with nothing saying what the choice is *for*. The same choice on the wide Preview screen
  **does** carry a label (`preview.tsx:157`, "ADD AS"), so the dialog is the odd one out.
  Separately, `:162` builds the title as `` `Add "${series?.title}"` `` — straight ASCII quotes, and
  the one piece of punctuation in the app that renders a show's name as a quoted string rather than
  letting the title font do that job.
- **Confidence:** high.
- **Severity: low-medium.** My skill: "Let each written element do exactly one job," and the title is
  currently doing two (naming the show, and standing in for the missing question).
- **Change:** drop the quotes from `:162` — `Add The Ramparts of Ice` is unambiguous because the
  title is already set in a different face — and add a one-line label above the radio group,
  matching `preview.tsx:157`'s wording so the two paths say the same thing. Sentence case per
  finding 9.

#### 14. Two defects in the binding documents themselves, surfaced before another lens trips on them

- **(a) `DESIGN.md` contradicts itself on the brand gradient.** `DESIGN.md:146-150` lists **four**
  sanctioned uses, explicitly including "**The Discover hero** — the full banner fill" and the Catch
  up band's 3px edge. `DESIGN.md:310` says the gradient must appear "anywhere except the 'AT' logo
  mark and, on the wide-web sidebar, its adjacent wordmark — **never as a background fill**". The
  Discover hero in `discover__390__light.png` and `discover__1440__light.png` is simultaneously
  sanctioned by :149 and banned by :310. Any lens reading the Don'ts list alone will report the
  Discover hero as a violation; it is not, and :310 is the line that is out of date. **No change to
  the app — a one-line correction to :310 to name all four uses.** Confidence high; both lines read.
- **(b) `src/theme/theme.ts:28` maps `error: palette.red`, and `src/theme/colors.ts:49` is
  `red: '#D2493C'` — the Dropped status hue.** So every Paper error state, and the "Leave guest mode
  and delete this list" control in `account__390__light.png`, renders in the colour `DESIGN.md:136`
  reserves for one watch status. I am **not** proposing a second red; destructive-means-red is worth
  more than the rule here. I am proposing the rule say so, the way `DESIGN.md:137` already excuses
  the ratings badge. Confidence high on the mapping; the call itself is the user's.

---

### 4. Declines, with reasons

These are the moves my own skill would make on a normal brief. Each is declined here, so the next
lens does not spend a slot re-proposing it.

1. **"Choose a distinctive display typeface; set a type scale."** Declined. The app already carries
   three families (Zen Kaku Gothic New, Plus Jakarta Sans, Shippori Mincho) with three documented
   roles and a rule — the Title Font Rule — that is better than what I would have proposed. A fourth
   face is a font shipped to Android, iOS **and** web for a system that does not need it. The type
   work that *is* owed is finding 9, which removes a treatment rather than adding a face.
2. **"Open with a hero: the most characteristic thing in the subject's world."** Declined, and
   specifically as a proposal for the Library or For you. `DESIGN.md:151` records that a For-you hero
   was built and deliberately removed — "that screen opens onto a list you already own, and a
   full-bleed gradient in front of it is ceremony between the user and their own library." That is a
   better argument than the one I would have made for adding it. Discover already has the hero and
   is the right screen for it.
3. **"One clear progress figure / a single completion bar."** Declined, binding — `DESIGN.md:309`.
   This is the trap `design_review.md:67-70` names in advance and it is a real pull: with seven shows
   on screen, "62% through your library" is the number a dashboard instinct wants. It would hide
   exactly the thing the product was built to show. My finding 1 runs the *other* way — removing a
   summed figure that is already shipped.
4. **"Warm cream ground, high-contrast serif, terracotta accent."** Declined as already-considered,
   and worth saying out loud because `#F5F1EA` is within a hair of the `#F4F1EA` on my own
   generated-design calibration list. It survives scrutiny here: the accent is a steel blue, not the
   tell-tale `#D97757`; the serif is confined to three wide-web chrome spots by a written rule; and
   `DESIGN.md:117-129` reasons about *why* the neutrals are warm (they carry no meaning, so warming
   them costs nothing semantically) rather than reaching for the look. This is the cliché arrived at
   deliberately, which is allowed.
5. **"Add a page-load reveal / section entrance animations / hover transitions on every card."**
   Declined on two counts: my own skill calls scattered fade-and-slide-up entrances the generic
   default, and this is React Native across three platforms where each one is a real animation
   dependency and a real frame budget on a list over a whole library. The app's existing motion
   policy — hover wash on row pressables, a 0.92 opacity dip on cards (`DESIGN.md:226`) — is the
   right amount and is already consistent.
6. **"Meta strings joined with middle dots are template chrome."** Mostly declined. 14 of the 17
   `' · '` joins in the tree are homogeneous lists (genres, "Season 1 · 27 episodes"), where the
   middle dot is the correct separator and not a stylistic tic. The only instance I would change is
   `app/(tabs)/index.tsx:473` / `:572`, where the dot joins two unrelated facts — and that line has a
   bigger problem, covered in finding 1's secondary note.
7. **"Numbered markers (01 / 02 / 03) for the onboarding sequence."** Declined before proposing: my
   skill says check the content really is a sequence, and onboarding here is three *alternatives*
   (MAL / guest / email), not three steps. Numbering them would assert an order that does not exist.
8. **Everything in `.impeccable/critique/ignore.md`.** Not raised: text contrast below AA (including
   `textFaint` at 3.80:1, which sets every eyebrow in finding 9 — I propose changing their *casing*,
   not their colour), non-text contrast below 3:1, missing heading roles, ARIA role nesting (which
   covers capture-pass evidence item 2), focus-visible and keyboard paths on wide web, font-scale
   clipping, and decorative `accessibilityLabel`s. Finding 3 is adjacent to the second of these and I
   have said in the finding itself why I read it as a different claim; if the user disagrees, drop
   it.
9. **A call to action on the `/s/` share page.** Declined. Every marketing instinct wants a "Make
   your own list" button on a page a stranger lands on. `CLAUDE.md` §9's position — the page "asks
   for nothing... and offers no way into the app" — is a deliberate, non-commercial stance and also
   the compliance posture. Not mine to spend.
10. **A full visual redesign, a new palette, or a restructured information architecture.** Declined
    as the wrong shape of answer for this app at this moment. The system is sound; the findings above
    are drift *from* it. Every one of them is a few lines, and `design_review.md:95-98` is explicit
    that this review triages rather than rebuilds. The highest-value thing I can report is that the
    design document is better than the implementation, and the work is to close that gap — not to
    write a new document.

---

### Follow-up: the Progress Meter's information value

*Asked after the take above was written and on disk. Nothing above was altered.*

**Position: narrow it. Do not remove it, and do not keep it as it is.** The meter is a good
component drawn on the wrong set of rows. Five of six Library rows restate the label in a mark at
1.33:1 against the page; one row says something the label cannot. Draw it on that row.

**The rule I propose, exactly one predicate:** *a series draws its meter only when it is part-way
through — some entries resolved and some not — and when it draws, it draws **every** half it has.*

The second clause is load-bearing and is why a naive "only draw a half that is in progress" is
wrong. Take the case `DESIGN.md:286` is built around: 5/5 seasons, 0/3 films. Neither half is
individually in progress, so a per-half rule draws nothing at all and deletes the flagship case.
A per-*series* gate keeps it, and keeps it in the one form that carries the point — a full track
stacked over an empty one, which is the dual count as geometry rather than as a sentence.

Against the six rows in `library__1440__light.png`: Watched 1/2 draws; Currently watching (0/1),
Plan to watch (0/N) and the three Watched rows do not. One of six, which is the row the question
says earns it. Same rule applied to `shared-page__1440__light.png` clears five of seven.

**1. On the counter-argument (ragged `FlatList` heights) — it does not survive measurement.**

- **Conditional absence is already shipped.** `src/components/ProgressMeter.tsx:37` is
  `if (tracks.length === 0) return null;`, and `meterTracks`
  (`src/domain/progressMeter.ts`) skips any half with `total === 0`. A series with no entries
  already draws no meter today. This is not a new risk; it is the existing behaviour.
- **No `getItemLayout` exists** on either `FlatList` in `app/(tabs)/index.tsx` (grepped — the file
  has none), so there is no fixed-height contract to invalidate.
- **The phone list row's height does not change at all.** `index.tsx:957` sets the cover at
  `56×80`; the text column (`cardText`, `:958`) is a one-line `titleMedium` title + an ~20px status
  row + a 5px meter with `gap: spacing.xs` — about 57px against the cover's 80. The row is
  cover-driven. Measured in `library__390__light.png`: the text block spans roughly 320–370pt
  inside a cover spanning 297–382pt. Removing the meter from a phone row costs **zero** pixels of
  height.
- **The grid costs 12px, at the bottom edge only.** `gridCardMeter` is `marginTop: 7`
  (`index.tsx:1054`) over a 5px track, and it is the card's last child (`:874`). Cards in a
  `numColumns` row would end 12px apart at the bottom while cover art and titles — the elements the
  grid is actually aligned on, both fixed-height — stay flush. In the capture's own library that is
  one card out of seven.

**2. On the label-truncation premise — it is mistaken, on two counts.** The Library grid card is
**184px** (`GRID_CARD_WIDTH`, `index.tsx:75`), not ~110px; 110px is `PosterTile`
(`src/components/PosterTile.tsx:45`), which is Discover's tile and draws no meter. And the grid's
status label carries **no `numberOfLines`** (`index.tsx:872`), so it wraps rather than truncates.
In `library__1440__light.png` the longest label in the system, "Watched (forgot details)", renders
on one line inside its card. Nothing about removing the meter can clip a label, in either register.

**3. The bindings.** I am arguing in writing, not overturning.

- **`DESIGN.md:289`** already carves out the empty case — "A 0/0 half draws nothing at all,
  matching the label" — and `src/domain/progressMeter.ts` gives the reason: "an empty track would be
  noise on nearly every row." **That is the user's complaint, in the design system's own words.**
  My rule is that sentence applied one step further, to the half that *has* entries and has resolved
  none of them, and to the half that has resolved all of them. The document already contains the
  argument; it stopped one case short.
- **`DESIGN.md:285`** ("drawn wherever a tracked series' status appears") is the line being
  narrowed, and it needs the user's sign-off, exactly like finding 10.
- **`DESIGN.md:309`** is **not** engaged, and the distinction matters: the predicate sums the halves
  to decide a boolean and never renders a number or a bar from that sum. A gate is not a surface.
  The moment anything displays "5 of 8" it is banned, and the second clause above exists precisely
  so the drawn output is still two tracks, never one.
- **`DESIGN.md:130`** (Track Sand, the sign-off) is untouched. Its own text concedes "an empty track
  reads at 1.33:1 on Warm Paper, deliberately quiet". Nothing about the token changes — there are
  simply fewer places an empty track is drawn, which is a change to the *rule*, not to the colour
  that rule was minted for.

**4. Does this subsume finding 10? Half of it.** The meter half, yes: a `WATCHED_FORGOT` series has
zero entries resolved, so it falls out of the gate automatically and the empty bar disappears with
no special case. **The written half survives separately** — `app/s/[slug].tsx:549` renders
`progressPhrase` as *text*, and "Watched (forgot details)" over "**0/2 seasons**"
(`shared-page__1440__light.png`) is a contradiction in words that no meter rule can reach. Finding
10's second clause still needs its own decision.

**5. The strongest case for keeping all five dead bars**, as its advocate would put it:

> *The baseline is what makes the fill legible.* A mark you see only sometimes has nothing to be
> read against. When five rows carry an empty channel and one carries a half-filled one, the
> half-filled one is **loud** — the eye finds it pre-attentively, because it breaks an established
> rhythm. Delete the five and the sixth is just a line on a page. You have not removed noise, you
> have removed the comparison that made the signal a signal. Uniform rows also scan faster than
> ragged ones, and the meter is the bottom rule of each row's text block. And a full bar is not a
> restatement of "Watched" — it is the *evidence* for it, which is exactly what a user is after when
> the banner above has just told them "1 show looks unfinished" and asked them to audit the library.

**Why I still land on narrowing.** The first argument is the real one and I would concede to it if
the empty track were a baseline — but `DESIGN.md:130` already measures it at **1.33:1 on Warm
Paper** and calls it "deliberately quiet". At that contrast it is not establishing a rhythm for the
filled bar to break; it is a faint smudge under five of six rows, which is precisely the report that
prompted this question. A baseline too quiet to read as a baseline is paying the cost of a mark
without buying the comparison. The rhythm argument is answered by measurement rather than by
judgement: the phone list loses nothing, and the grid loses 12px under some cards while every
element that carries its alignment stays flush. The audit argument is real but belongs to the
reconcile banner, which already does that job in a sentence and does it better.

**And the case the meter uniquely earns is narrower than it looks.** `src/domain/progressMeter.ts`
records that the label counts the *consecutive run* from season 1 while the track draws the *plain
tally*, so a show with seasons 1 and 3 watched reads "Watched 1/3 seasons" beside a two-thirds-full
bar. That is the one configuration where the meter tells you something the label does not — and it
only arises on a part-way-through series, which is exactly the set my gate keeps. On a complete or
an unstarted series the two can never disagree, which is another way of saying those bars are
redundant by construction, not just by taste.

**What to build, concretely:** one pure predicate beside `meterTracks` in
`src/domain/progressMeter.ts` (`isPartWayThrough(halves)` — true when the resolved count across
both halves is strictly between zero and the total), gated inside `ProgressMeter` itself at the
existing `tracks.length === 0` early return so all four call sites
(`index.tsx:803`, `:874`, `s/[slug].tsx`, Series Detail) inherit it with no per-screen branch; a
case in `__tests__/progressMeter.test.ts` for each of 0/N, N/N, part-way, and the 5/5-seasons +
0/3-films case that must still draw two tracks; and a one-line amendment to `DESIGN.md:285` and
`:289` recording the narrowed rule and the reason. The user's check is the Library screen: five
bars gone, the Mission: Yozakura row's bar still there, and a show with every season watched but an
unwatched film still showing both tracks.

---

## vercel-react-best-practices

*Lens vendored at `vercel-labs/agent-skills@063bee94`. Read in full: `SKILL.md`, `metadata.json`,
`README.md`. Read individually from `rules/`: all 6 `async-`, all 6 `bundle-`, `client-swr-dedup`,
`client-event-listeners`, `client-localstorage-schema`, `client-passive-event-listeners`,
`rerender-memo`, `rerender-dependencies`, `rerender-derived-state-no-effect`,
`rerender-transitions`, `rerender-use-ref-transient-values`, `rerender-no-inline-components`,
`rerender-lazy-state-init`, `rerender-simple-expression-in-memo`, `rendering-content-visibility`,
`rendering-conditional-render`, `rendering-hoist-jsx`, `rendering-activity`,
`rendering-usetransition-loading`, `js-combine-iterations`, `js-set-map-lookups`, `js-index-maps`,
`advanced-init-once`, plus `rules/_sections.md`. The folder holds 72 files (70 rules + 2 `_`-prefixed),
confirming the vendoring note: trust the folder, not `metadata.json`'s "40+" or `SKILL.md`'s "70".*

**Routes closed to me, stated as the brief requires.** `SKILL.md:149` points at a compiled
`AGENTS.md` and `README.md:11,20` at `src/`, `pnpm build`, `pnpm validate` and a generated
`test-cases.json`. None of those were vendored (text only, no executables), so the compiled document
and the rule-validation/test-extraction paths were unavailable. I worked from the 70 individual rule
files, which are the same content the build concatenates — nothing was lost. Nothing from the skill
was executed. Baseline measured before writing anything: `npx tsc --noEmit` exits 0,
`npx jest` passes 537 tests across 38 suites on this working tree.

---

### 1. Verdict

**This is a carefully-reasoned codebase with an unreasoned performance surface.** The domain layer
(`src/domain/`) is pure, linear, and tested; the repository layer gets the genuinely hard things
right — `fetchLibrary` is one `Promise.all` not two hops, the whole library is one query key that
`useSeries` selects out of rather than N queries, writes are optimistic with rollback, Realtime
invalidation replaces polling, and `app/s/[slug].tsx:153-179` is a properly-memoized derivation
chain that the three tab screens should be copying. `startLibraryRealtime` is a textbook
`advanced-init-once`. The comment convention CLAUDE.md demands is real and it is what made this
review possible at the speed it happened.

What has not been thought about is the cost of a render and the cost of a byte. Three facts, each
verified against the tree:

- **`memo()` appears zero times in `app/` and `src/`**, and React Compiler is off
  (`babel.config.js` is the bare Expo preset; `app.json` carries no `experiments` key, and
  `babel-preset-expo/build/index.js:24` reads the flag from `api.caller`). So nothing is memoized,
  by hand or by compiler, in a 6,600-line `app/` tree whose three biggest files are 1,108, 1,056
  and 963 lines of single-component render body.
- **~53 MB of the 64 MB in `dist/assets/` is Google Fonts `.ttf`**, of which the app draws glyphs
  from at most 15.5 MB and one registered 8.3 MB face is drawn by nothing at all — behind a gate
  (`app/_layout.tsx:73`) that shows a spinner and nothing else until every one resolves.
- **The one convention CLAUDE.md states most insistently — cache MAL reads — has a hole in it.**
  Discover's three browse/ranking/season list calls are the only MAL reads in the app that never
  touch `apiCache`, and they are the three most cacheable responses it makes.

None of these is subtle, and none is a trade-off someone weighed and accepted — unlike, say, the
`SOURCE_FETCH_CONCURRENCY = 12` decision, which is argued for in eleven lines of comment. That is
the shape of the finding list below: not "this code is wrong" but "this code was reasoned about
everywhere except here."

A fourth, structural observation. The screens' comments repeatedly explain a *layout* pathology in
forensic detail (`index.tsx:588-601` on Yoga squeezing a chip row to 30dp, confirmed via
uiautomator) while the render-cost pathology next to it goes unremarked. `index.tsx:204-209` is the
one place a re-render cost was noticed and memoized — and the comment proves the author can see it
when they look ("an unmemoized nested reduce over every series *and* every entry ran on each
keystroke"). The habit just never generalized to the eight other derivations on the same screen, or
to the rows themselves.

---

### 2. Agreement / disagreement with every take already in `design_review.md`

**There are no takes in `design_review.md` to agree or disagree with.** I am wave A writing into an
empty "## The takes" section (`design_review.md:146-151`); the file holds the brief, the pinned
lens table, the bindings and the three capture-pass evidence items, and no `## <install name>`
section from any lens. I am not anchored by anyone and have not pretended to be.

On the capture pass's three evidence items (`design_review.md:124-134`), which are explicitly *not*
takes and carry no verdict — I was asked not to treat them as findings and I don't, but two touch
my lens and I note my position so step 3 has it:

- Item 1 (Recommend tab says "Recommended", route/sidebar say "For you") — naming, not my lens.
  Confirmed present at `app/(tabs)/recommend.tsx:328` ("For you" headline) and `:360`
  ("Recommended" segment label), with `:358-359` explaining the choice deliberately. No performance
  dimension. I defer entirely.
- Item 2 (segmented control not exposed as tabs) — `ignore.md`'s "Orphaned or invalid ARIA role
  nesting" covers `tab` without `tablist`, which is adjacent but not identical to `role=button` with
  no `aria-selected`. Not my lens either way; flagging only that the two overlap and step 3 should
  decide which side of `ignore.md` it falls on.
- Item 3 (dead session token in `localStorage` routes to `/onboarding/privacy`) — **this one is
  mine, partly.** The gate at `app/(tabs)/index.tsx:245-270` trusts `useAccountSession`'s stored
  session before any server call rejects it, and `usePrivacyConsent` returns `null` → spinner →
  then the consent redirect, because `useLibraryMetaFlag:586-591` deliberately answers "unknown"
  rather than "no" on a failed read. That is a correct decision for a dropped connection and the
  wrong one for a 403 "user does not exist" — the two are indistinguishable at that call site.
  Finding 7 below is the structural half of the same problem (five independent session readers);
  the error-discrimination half is a correctness matter I leave to the reconciliation.

---

### 3. Findings

Ordered most-important first. Every anchor was opened and confirmed; no line number is inferred.

---

#### Finding 1 — ~53 MB of CJK fonts are bundled, 23.8 MB are loaded, 8.3 MB are drawn by nothing, and all of it blocks first paint

**Severity: CRITICAL** (`bundle-barrel-imports`, `bundle-analyzable-paths`, `bundle-conditional` —
all three CRITICAL-tier in `SKILL.md:25-34`). Confidence: high on every number; they are `du -k`
output, not estimates.

**Anchors:** `src/theme/fonts.ts:10-21` (the three barrel imports), `:24-35` (`fontsToLoad`),
`:34` (the `Platform.OS === 'web'` guard), `:49` (`webSerifExtraBold`), `app/_layout.tsx:73-79`
(the blocking gate), `node_modules/@expo-google-fonts/shippori-mincho/index.js:5-10`,
`dist/assets/` (the measured export).

**What I verified, and how.**

1. `@expo-google-fonts/*` entry points are barrels of unconditional asset `require()`s. The Shippori
   package's `index.js` is five lines, one per weight:
   `export const ShipporiMincho_400Regular = require('./400Regular/ShipporiMincho_400Regular.ttf')`
   and so on through `800ExtraBold`. Metro resolves an asset `require()` eagerly into the asset
   graph, so importing *one* weight from the barrel pulls in *all five* `.ttf` files.

2. Measured file sizes in `node_modules`:

   | Family | On-disk weights | Total |
   |---|---|---|
   | Shippori Mincho | 8460 + 8460 + 8432 + 8348 + 8348 KB | **42,048 KB** |
   | Zen Kaku Gothic New | 2308 + 2276 + 2264 + 2248 + 2132 KB | **11,228 KB** |
   | Plus Jakarta Sans | 14 × 96 KB | 1,344 KB |

3. The existing Android export proves the barrel pull-through. `dist/assets/` holds every file over
   500 KB at exactly those sizes — 8460 ×2, 8432, 8348 ×2 (all five Shippori weights) and 2308,
   2276, 2264, 2248, 2132 (all five Zen Kaku weights) — **even though `fonts.ts:34` guards Shippori
   behind `Platform.OS === 'web'`.** The guard controls registration, not bundling; the static
   import at `:21` has already put all five in the graph. `du -sk dist/assets` = 64,046 KB, of
   which 53,276 KB is these ten files. The only other large asset is `MaterialCommunityIcons.ttf`
   at 1,280 KB, which *is* imported correctly — `@expo/vector-icons` is not the problem here.

4. `fontsToLoad` registers 9 faces: three Zen Kaku (6,788 KB) + four Plus Jakarta (384 KB) + two
   Shippori on web (16,696 KB) = **23,868 KB on web, 7,172 KB on native.**

5. **`ShipporiMincho_800ExtraBold` — 8,348 KB — is used by nothing.** `grep -rn webSerifExtraBold
   app src` returns exactly one hit: its own definition at `fonts.ts:49`. `webSerifBold` has five
   real call sites (`discover.tsx:362`, `index.tsx:992`, `recommend.tsx:1052`,
   `web/DetailHeroCard.tsx:123`, `web/WebSidebar.tsx:100`). The ExtraBold face is registered,
   downloaded, decoded, and never asked to draw a glyph. DESIGN.md's token block lists it
   (`web-serif: ShipporiMincho_700Bold, ShipporiMincho_800ExtraBold`) and the Web Serif Exception
   names three places, all of which use Bold.

6. `app/_layout.tsx:73-79` returns a bare `<ActivityIndicator/>` until `fontsLoaded`. So on web,
   **nothing renders until ~23.8 MB of fonts have been fetched and decoded** — including for the
   stranger who lands cold on `app/s/[slug].tsx`, which is a `Stack.Screen` under this same layout
   (`app/_layout.tsx:118`). The public share page is the one surface in the app with a visitor who
   has no reason to wait, and it is behind the heaviest gate.

7. The cost buys nothing at the width where it is spent. `useIsWideWeb` gates the serif at ≥900px
   (`src/hooks/useWebLayout.ts:9,15-18`) and DESIGN.md's Web Serif Exception says Shippori "never
   appears on native, never below the 900px breakpoint." A phone browser at 390px — the
   `*__390__*` captures — downloads 16.7 MB of full-coverage Japanese serif to draw zero glyphs
   from it.

**Why the fonts are this size:** both Shippori Mincho and Zen Kaku Gothic New ship full Japanese
glyph coverage (that is what 8.4 MB of TTF *is*). The app sets them on English UI chrome and
romaji/English anime titles.

**Concrete change.** Four steps, in cost-effectiveness order, the first two of which are small and
reversible:

- **Delete `ShipporiMincho_800ExtraBold`** from `fonts.ts:21`, `:34` and `:49`. Nothing references
  it. −8,348 KB registered. If DESIGN.md's token list is meant to keep it reserved, that is a
  comment, not a `useFonts` entry.
- **Replace every barrel import with the deep asset path**, which is `bundle-analyzable-paths`
  verbatim: `require('@expo-google-fonts/shippori-mincho/700Bold/ShipporiMincho_700Bold.ttf')`
  instead of a named import off `index.js`. The directories exist (`400Regular/`, `500Medium/`,
  `600SemiBold/`, `700Bold/`, `800ExtraBold/`). This takes one asset per face into the graph instead
  of five, dropping the export from 53.3 MB of fonts to the 15.5 MB actually registered — and,
  because the Shippori import is then genuinely conditional, native drops to 7.2 MB.
- **On web, serve Latin subsets rather than the bundled TTFs.** Google Fonts' own CSS endpoint
  serves `unicode-range`-split WOFF2; the Latin subset of either face is tens of KB, not megabytes,
  and the browser never fetches the CJK ranges unless a CJK codepoint is rendered. The app draws
  English and romaji. This is the single biggest win available and it changes no design token —
  same families, same weights, same look.
- **Stop blocking the whole app on fonts.** `app/_layout.tsx:73` already tolerates `fontError` by
  rendering with system fallbacks ("falling back to the system font beats never showing the app at
  all"). Apply the same reasoning to *slow*, not just *failed*: render the tree and let the fonts
  swap in. The public share page in particular should never hold a stranger behind a font.

**What I am not proposing.** Not a type change. Not dropping either family, not changing a weight,
not touching DESIGN.md's Typography rules or the Title Font Rule. Every byte above is a build and
loading concern, invisible to the design.

**Flagged as a major change under CLAUDE.md's "flag major changes before making them":** the
web-subset step changes *how* a font arrives on one platform and wants explicit sign-off. The first
two steps do not — they delete an unused face and change an import specifier.

---

#### Finding 2 — the whole library is refetched every 60 seconds, forever, contradicting `queryClient.ts`'s own stated design

**Severity: HIGH** (`client-swr-dedup`, MEDIUM-HIGH tier, but the contradiction raises it).
Confidence: high.

**Anchors:** `src/repositories/realtime.ts:17` (`PERIODIC_MS = 60_000`), `:79-83` (the interval),
`src/repositories/queryClient.ts:6-8` (the comment it contradicts), `:14` (`staleTime: Infinity`),
`:16` (`refetchOnWindowFocus: true`).

**What I verified.** `queryClient.ts:6-8` states the design in its own words:

> `staleTime: Infinity` is deliberate, not an oversight: freshness comes from Supabase Realtime
> invalidating queries when the server actually changes, not from polling. A finite staleTime would
> just mean occasionally refetching data that hasn't changed.

`realtime.ts:79-83` then polls:

```ts
const interval = setInterval(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) void queryClient.invalidateQueries({ queryKey: libraryKeys.library(session.user.id) });
  });
}, PERIODIC_MS);
```

This is a finite staleTime implemented worse. `invalidateQueries` defaults to `refetchType: 'active'`,
so on any screen with the library mounted it refetches unconditionally every 60 s — it does not
check whether anything changed, which is precisely what a finite `staleTime` would at least have
given the option of. One tick is two full table selects (`fetchLibrary:54-57`: `series` and
`series_entries`, every row, no watermark). For a 200-series library that is the entire library down
the wire 1,440 times a day per open tab, forever, to detect changes Realtime is already subscribed
to.

Three aggravating details, each confirmed:

- **There is no visibility or foreground guard on the interval.** `:72-77` carefully gates the
  AppState backstop on `state === 'active'` and explains why it re-reads the session rather than
  closing over it. The interval directly below has no such guard at all. On web the timer keeps
  firing in a background tab; on native it fires until the JS thread is actually suspended.
- **`refetchOnWindowFocus: true` (`queryClient.ts:16`) already covers the case the interval exists
  for.** "The user came back to this and might have missed an event" is exactly what focus
  refetching answers, and it answers it at the moment it matters instead of on a blind timer.
- **The comment justifying it carries over a cost argument that does not survive the port.**
  `realtime.ts:14-17` says this plays "the same role `src/sync/pull.ts`'s 60s poll played". But that
  poll was a *watermark* poll against a deleted local mirror — it asked for rows changed since a
  timestamp, which is cheap by construction. This asks for everything. The cadence was kept and the
  cheapness was not.

**Concrete change.** Keep the backstop, price it correctly: (a) gate the interval on
`AppState.currentState === 'active'` (the listener five lines above already models this), and
(b) raise `PERIODIC_MS` to ~10 minutes. With `refetchOnWindowFocus` and the AppState listener both
already in place, the interval's only remaining job is "a Realtime event was dropped while the user
sat on this screen untouched for ten minutes", which does not need a one-minute cadence. A sharper
version, if you want the cost near zero: invalidate with `refetchType: 'none'` so the data is
merely marked stale and refetches on the next mount or focus rather than immediately.

**Check the user runs:** open the Library on web, leave it, and watch the Network panel — today it
shows a `series` + `series_entries` pair every 60 s with the tab backgrounded. After the fix,
nothing until focus returns.

---

#### Finding 3 — the recommendation progress callback fires ~300 `setState`s through an unmemoized derivation chain, with the list on screen

**Severity: HIGH** (`rerender-use-ref-transient-values`, `rerender-transitions`). Confidence: high
on the mechanism and the call count; medium on the wall-clock cost, which I did not measure (doing so
needs a run against a real library, and the capture library is seven shows).

**Anchors:** `app/(tabs)/recommend.tsx:155-187` (`load` / `report`), `:197-207` (the hydrate effect
that calls it with `keepVisible: true`), `src/repositories/RecommendationRepository.ts:79`
(`MAX_CANDIDATE_DETAILS = 160`), `:144-158` (source-stage `onProgress`), `:279-296`
(candidate-stage `onProgress`, once per resolved id), `:358-380` (grouping-stage `onProgress`).

**What I verified.** `report()` at `recommend.tsx:157-160` calls `setRecomputeMessage(message)` when
`keepVisible` is true and `setState({kind:'LOADING'})` otherwise. It is wired as the progress sink
for `fetchRecommendations`, which calls `onProgress`:

- once per source series per key space — `countSettled` at `RecommendationRepository.ts:153-159`
  ticks on both bulk reads and reports once both settle, so once per watched series;
- **once per resolved candidate id** — `:292-295`, bounded by `MAX_CANDIDATE_DETAILS = 160` plus the
  generator's ids;
- once per grouping detail — `:363`, over the ranked list.

On a real library that is comfortably 250–350 `setState` calls for one run. Each one re-renders
`RecommendScreen`, and each render re-runs the whole derivation chain at `:269-313`, none of which
is memoized:

```
:269-270  matchesGenre          (closure, fine)
:271      filteredCatchUp       filter over catchUp
:275-277  filteredRecommended   filter over up to 60 rows × matchesGenre + matchesType + meetsMinimumEpisodes
:279-282  sortedRecommended     [...spread].sort() when sortMode === 'RATING'
:292      catchUpSplit          splitCatchUpByKind — four passes over the list (recommendations.ts:64-75)
:295-299  catchUpSections       fresh array + nonEmptySections filter
:304-305  activeCatchUpSection  .find over it
```

and then, on wide web, re-renders **every card in the list eagerly** (Finding 4). `sortedRecommended`
gets a new array identity every pass, so `ForYouList` and `WebForYouSections` cannot be memoized out
of it even if `memo()` existed, and `WebForYouSections:805` re-runs `splitRecommendationsByType`
each time too.

The `keepVisible: true` path is the one that matters, and it is not the rare case. `:197-207`
hydrates from the stored list and then, if `storedRecommendations.isStale`, calls
`load({ keepVisible: true })` — and CLAUDE.md's Data model says the fingerprint makes a profile
stale on "a like, a drop or a *finishing* episode tick". So the normal consequence of finishing a
show is: open For you, see 20–60 cards, and then have them re-rendered ~300 times over the following
minute while a progress string ticks. Plan 9 step 3's whole point was to keep that list visibly put;
the mechanism chosen to report progress is what jitters it.

**Concrete change.** `rerender-use-ref-transient-values` is written for exactly this ("when a value
changes frequently and you don't want a re-render on every update"). Hold the progress in a ref and
flush to state at most every ~250 ms (or on stage change only — four transitions instead of three
hundred). `startTransition` around the flush (`rerender-transitions`) is the belt-and-braces
version. Separately, and worth doing regardless: wrap `:271`–`:305` in `useMemo` with honest
dependency lists, which is cheap and removes the chain from the path of *every* other state change
on this screen too — and there are nine more pieces of state here (four dialog booleans among them),
each of which currently re-filters and re-sorts the whole list to open a dialog.

---

#### Finding 4 — the wide-web "Recommended" and "Catch up" grids render every card eagerly, while the Library's own wide-web grid is virtualized with a comment explaining why

**Severity: MEDIUM-HIGH** (`rendering-content-visibility`, HIGH tier — see the decline note on the
CSS form; the applicable form here is list virtualization). Confidence: high.

**Anchors:** `app/(tabs)/recommend.tsx:811-836` (`WebForYouSections`: `ScrollView` +
`section.data.map`), `:777-788` (`WebCatchUpSections`: same shape), versus
`app/(tabs)/index.tsx:524-545` (the Library's wide-web `FlatList` with `removeClippedSubviews` at
`:543` and `initialNumToRender` at `:544`) and `app/reconcile.tsx` (same two props, with the same
reasoning in its comment). Capture: `recommend-foryou__1440__light.html`.

**What I verified.** `WebForYouSections` is a plain `ScrollView` whose content is
`sections.map(... section.data.map(<WebRecCard/>) ...)`. Every card mounts an `expo-image` cover
(`recommend.tsx:879`) sized `height: 222` (`:1102`). `MAX_RECOMMENDATIONS = 60`
(`RecommendationRepository.ts:65`), so a full list is 60 cards and 60 covers mounted and fetched on
first paint. The DOM dump of `recommend-foryou__1440__light.html` holds 21 `<img>` for the capture's
20-series list — i.e. every single one, confirming nothing is deferred. The phone register of the
same screen uses a `SectionList` (`:954`) and *is* virtualized; it is specifically the wide-web
branch that is not.

The inconsistency is the point. `index.tsx:540-542` already argues the case, in the Library's own
voice:

> A library this size (a real user's had 200+ series) is exactly what virtualization is for — only
> rows near the viewport ever mount an Image, instead of every cover loading at once on first paint.

`reconcile.tsx` repeats it for its own list. Both conclusions apply verbatim to a 60-card
recommendation grid and were not carried across — and `recommend.tsx:794-801`'s own comment shows
the author was reasoning hard about this exact component ("this list is long (dozens of results...)")
while changing it from horizontal rows to a wrapping grid, and still reached for `.map`.

**Concrete change.** Make both wide-web grids `FlatList`s with `numColumns` + `removeClippedSubviews`
+ `initialNumToRender`, exactly as `index.tsx:524-545` does — which also means borrowing its
`onLayout`-measured `gridColumns` arithmetic (`index.tsx:142-151`) rather than `flexWrap`, since
`FlatList` takes a fixed `numColumns`. That is a real piece of work, so the cheap interim is
`initialNumToRender`-equivalent behaviour by hand: slice the rendered list and grow it on
`onEndReached`. Note `webCardGrid` (`:1081`) is `flexWrap: 'row wrap'`, and `index.tsx:1022-1026`
records a specific reason it moved *away* from `flexWrap` for the Library grid — read that comment
before porting, because it names a real failure mode.

**I am not proposing** `content-visibility: auto`, the CSS form the rule prescribes. See declines.

---

#### Finding 5 — `memo()` appears nowhere, React Compiler is off, and the plugin is already installed

**Severity: MEDIUM-HIGH** (`rerender-memo`, `rerender-no-inline-components`). Confidence: high on
the facts; the compiler proposal needs sign-off and a real measurement.

**Anchors:** `grep -rn "\bmemo(\|React.memo" app src` returns nothing. `babel.config.js` (the bare
`babel-preset-expo`), `app.json` (no `experiments` key),
`node_modules/babel-preset-expo/build/index.js:24` (`isReactCompilerEnabled = api.caller(getReactCompiler)`),
`node_modules/babel-plugin-react-compiler/package.json` (version 1.0.0, already on disk as a
transitive dependency). Versions: `react@19.2.3`, `react-native@0.86.2`, `expo@~57.0.10`.

**What I verified, and what it costs.** With no memoization of either kind, every `renderItem` in
the app is an inline arrow — `index.tsx:531-539`, `:651-658`, `discover.tsx:162`, `:235`, `:298`,
`recommend.tsx:513`, `:960`, `reconcile.tsx:259-...`, `s/[slug].tsx:268` — so every parent state
change gives `FlatList` a new `renderItem` identity and re-renders every mounted cell. On the
Library that means a long-press setting `pendingRemoval` (`index.tsx:119`), or a keystroke in the
search box, re-runs per mounted row: `useStyles()`, `useThemeColors()`, `hasVisibleNewSeasonAlert`,
`entryProgress`, `scopedProgressHalves`, `statusLabel`, a `statusDotColor` lookup, and a fresh
`[title, label, isNew].filter(Boolean).join(', ')` for the `accessibilityLabel` (`:787-789`). On
wide web each `LibraryGridCard` additionally mounts its own `useHover` `useState` (`:840`).

The author has already noticed this once, in exactly one place, and said so —
`index.tsx:204-209`'s `watchedEntryCount` memo exists because "it sits on the typing path... an
unmemoized nested reduce over every series *and* every entry ran on each keystroke." Everything in
Finding 3's chain, and every row body, is on that same typing path and was not given the same
treatment.

**Concrete change — two options, and they are genuinely alternatives.**

*(a) By hand.* `memo()` the row components (`SeriesRow`, `LibraryGridCard`, `CatchUpCard`,
`RecommendationCard`, `WebRecCard`, `QueuedShow`, the share page's `SeriesRow`), hoist each
`renderItem` into a `useCallback`, and change the per-item `onPress={() => router.push(...)}`
closures to take the item as an argument from a stable handler — otherwise the memo is defeated by
a fresh prop on every pass, which is the usual way this refactor fails. That is maybe a dozen
touched components and it is mechanical.

*(b) Turn on React Compiler.* `experiments: { reactCompiler: true }` in `app.json`. The plugin is
already on disk at 1.0.0, the preset already reads the flag, and React 19.2.3 + RN 0.86.2 is the
configuration it targets. This memoizes everything in Findings 3 and 5 — the derivation chains, the
row bodies, the `renderItem` identities — without a dozen hand-edits, and it is the option
`rerender-memo`'s own closing note points at ("If your project has React Compiler enabled, manual
memoization with `memo()` and `useMemo()` is not necessary").

**I recommend (b), and I flag it as a major change needing explicit sign-off** per CLAUDE.md's
"flag major changes before making them" — it is a build-pipeline change affecting every component in
the app, and it must be verified by a real Android run plus `npx expo export` for both platforms,
not by my reading. It would also make several of this review's other findings moot, which is an
argument for settling it before doing (a) anywhere.

---

#### Finding 6 — Discover's three browse list responses are the only MAL reads in the app that never touch `apiCache`

**Severity: MEDIUM-HIGH** (`client-swr-dedup`). Confidence: high. **This one is also a stated-convention
violation, not only a performance finding.**

**Anchors:** `src/api/malDataApi.ts:110-120` (`searchAnime`, `getRanking`, `getSeasonal` → straight
to `callMalDiscover`, no cache), versus `src/repositories/apiCache.ts:188-232` (detail, recommendations
and title resolution all cached). `src/repositories/DiscoverRepository.ts:48-57` (`fetchBrowseNodes`),
`:293-340` (`useDiscoverResults` — a bare `useEffect` + `useState`, no TanStack Query),
`app/(tabs)/discover.tsx:50-61` (the three sections), `:209` (one `useDiscoverResults` per section).

**What I verified.** CLAUDE.md's Conventions section is unambiguous: "**Per-anime MAL reads go
through `src/repositories/apiCache.ts`** — that's guardrail #3's 'cache results' in practice". The
per-anime reads do. The *list* reads do not: `getSeasonal`, `getRanking` and `searchAnime` call
`callMalDiscover` directly with nothing between them and the Edge Function. Nothing in `apiCache.ts`
has a key space for them (its exports are `getAnimeDetailCached(Many)`,
`getAnimeRecommendationsCached(Many)`, `getTitleResolutionCached` — that is the whole list).

And `useDiscoverResults` holds its result in component state only, so there is no second line of
defence either: the three section rows each re-run `runDiscoverQuery` on mount, every mount. Cold
app start, or any web page reload, costs three uncached MAL list calls — plus 3 × `PREVIEW_FETCH_COUNT`
(14) = 42 detail reads, which *are* cached, so that half is already handled.

What makes this the clear case rather than a judgement call: **these three responses are the most
cacheable in the entire app.** A season's listing changes on the order of weekly;
`ranking_type=all` ("All-time greats") changes essentially never. The app caches `anime/{id}` for
30 days and re-asks MAL for the all-time popularity ranking every single cold start. Search is the
one that genuinely should not be cached long — it is user-typed and unbounded — which is exactly why
the fix is per-query-kind rather than blanket.

**Concrete change.** Give `SEASON` and `RANKING` an `apiCache` key space with a long TTL and leave
`SEARCH` uncached (or on a very short TTL). Two constraints from CLAUDE.md that must be honoured and
are easy to miss: **bump the version segment of the cache key whenever the requested `fields`
change**, and do not share a key space with `detail:` — these are different field sets, and the
convention's own warning is that an old row is still valid JSON so nothing refetches it. The
`cachePartition.ts` module and `__tests__/cachePartition.test.ts` already exist for this kind of
reasoning; extend them rather than hand-rolling a key.

A second, independent improvement on the same code: move `useDiscoverResults` onto TanStack Query,
which is already a dependency and already the app's answer to this (`client-swr-dedup`'s rule text
is about exactly this substitution). That buys cross-mount dedup, the retry the hook currently
hand-rolls with a `retryNonce` (`:298`, `:301`), and `refetchOnWindowFocus` for free. I would do the
cache first and treat this as the follow-on, since it is the larger diff.

---

#### Finding 7 — `useAccountSession` runs five times on the Library screen, each with its own `getSession()` and its own auth subscription

**Severity: MEDIUM** (`client-event-listeners`, `client-swr-dedup`, `advanced-init-once`).
Confidence: high on the count; medium on the user-visible cost, since React 19 batches the resulting
updates.

**Anchors:** `src/account/accountRepository.ts:103-121` (local `useState` + its own
`getSession()` + its own `onAuthStateChange`). Call sites on the Library screen alone:
`app/(tabs)/index.tsx:89` (direct), `:90` → `guestMode.ts:35`, `:96` → `AnimeRepository.ts:70`,
`:92` → `AnimeRepository.ts:579`, `:95` → `AnimeRepository.ts:579` again. **Five instances.**

**What I verified.** Every call constructs independent state and an independent subscription:

```ts
const [session, setSession] = useState<Session | null>(null);
const [loading, setLoading] = useState(isSupabaseConfigured);
useEffect(() => {
  supabase.auth.getSession().then(...);
  const { data: subscription } = supabase.auth.onAuthStateChange(...);
  return () => subscription.subscription.unsubscribe();
}, []);
```

So the Library screen mounts five `getSession()` reads (each an AsyncStorage/`localStorage` read,
and in supabase-js each capable of triggering a token refresh) and five `onAuthStateChange`
listeners, holding five copies of the same `Session` object. `recommend.tsx` mounts four more by the
same route (`useCatchUp` → `useLibrary`, `useTrackedMalIds` → `useAllSeries` → `useLibrary`,
`useTasteProfile`, `useStoredRecommendations`).

**Honest about the cost.** This is less dramatic than the instance count suggests: React 19
auto-batches updates from promise callbacks, so five `setSession` calls in the same tick are one
render, and `useLibraryMetaFlag:575-577`'s comment correctly notes that the two meta gates share one
*query*. What it actually costs is N storage reads at every mount, N listeners to keep in step, and
N independent `loading` flags that can disagree for a frame — which is one plausible contributor to
the capture pass's evidence item 3, where a dead token routes to `/onboarding/privacy`.

**Concrete change.** `advanced-init-once`'s shape: resolve the session once at module level and let
every consumer subscribe to that one source. The cheapest version that changes no call site is to
move `useAccountSession`'s body onto the TanStack Query cache the app already has — one query key,
one `getSession`, one `onAuthStateChange` registered beside `startLibraryRealtime` (which already
does precisely this, correctly, at `realtime.ts:63-67`) writing into `setQueryData`. Every existing
`useAccountSession()` caller keeps its signature.

**Severity is MEDIUM, not higher, and I would defer this** unless the account/session screens are
due a check anyway — per `design_review.md:95-98`'s triage rule.

---

#### Finding 8 — the first-run import writes series one at a time, sequentially, with no progress during the save

**Severity: MEDIUM** (`async-parallel`, CRITICAL tier). Confidence: high on the mechanism; the
wall-clock figure is arithmetic from the codebase's own latency number, not a measurement.

**Anchors:** `src/repositories/AnimeRepository.ts:444-455` (`addImportedSeries`), the loop at
`:448-453`. Callers: `app/onboarding/import.tsx:65`, `app/onboarding/new-shows.tsx:130`. The helper
that already exists: `src/api/concurrency.ts:7-26` (`mapWithConcurrency`).

**What I verified.** The loop is strictly sequential:

```ts
for (const item of items) {
  const { error } = await supabase.rpc('add_series', { payload: toSeriesPayload(item) });
  if (!error) added++;
  else if (error.code !== '23505') failed++;
}
```

One awaited network round trip per series. `recommend.tsx:117` puts this backend at "~350ms" per
round trip, in the author's own words; CLAUDE.md's §2 describes real MAL libraries of 250 shows. At
that arithmetic a first import spends ~90 seconds in this loop — and `import.tsx:65` is a single
awaited call, so the progress bar covers the *fetch* stage and the save shows nothing at all. The
slowest thing a brand-new account does is also the one with no feedback.

`mapWithConcurrency` is already on disk, already used by `apiCache.ts:122`, and preserves the two
properties this loop needs: order (irrelevant here) and per-item isolation, so the best-effort
semantics at `:450-452` — and the deliberate "a 23505 is counted as neither added nor failed" rule —
carry over unchanged.

**Concrete change.** Run the loop through `mapWithConcurrency(items, 6, ...)` and tally from the
results. Six or eight wide against your own Supabase is nothing (the app already runs MAL fetches
twelve wide), and this touches Postgres rather than MAL so guardrail #3's "never hammer endpoints in
tight loops" is not in play — though the `add_series` RPC's own cost per call is worth a glance
before picking the width. While there, thread a progress callback so the save stage has a bar like
the fetch stage does. Keep the single `invalidateQueries` at `:453`, which is already correct and
commented for the right reason.

---

#### Finding 9 — the mobile Library list lacks the two virtualization props its own wide-web sibling and `reconcile.tsx` both carry

**Severity: LOW-MEDIUM.** Confidence: high.

**Anchor:** `app/(tabs)/index.tsx:646-668` (the phone `FlatList`), against `:524-545` (the wide-web
one, with `removeClippedSubviews` at `:543` and `initialNumToRender: gridColumns * 4` at `:544`) and
`app/reconcile.tsx`'s list (both props, same reasoning in its comment).

**What I verified.** The phone list passes `style`, `contentContainerStyle`, `data`, `keyExtractor`,
`renderItem` and `ListEmptyComponent` — and nothing else. `FlatList` does virtualize by default, so
this is a tuning gap rather than an absence: without `removeClippedSubviews` the off-screen cells
that have scrolled past keep their native views (and their `expo-image` covers) attached on Android,
which is exactly the cost the sibling list's comment is about. The 200+-series case the two other
lists were tuned for is the same library on the same device.

**Concrete change.** Add `removeClippedSubviews` and an `initialNumToRender` sized to the viewport
(~8, matching `reconcile.tsx`). Three lines. Worth doing in the same sitting as any other Library
change since the screen is already due a check.

---

#### Finding 10 — `useMalLinkStatus` is an uncached fetch per mount, re-fired on every Library focus

**Severity: LOW-MEDIUM** (`client-swr-dedup`). Confidence: high.

**Anchors:** `src/account/malLinkStatus.ts:27-39`, and `app/(tabs)/index.tsx:131-135` (the
`useFocusEffect` that re-runs it).

**What I verified.** The hook is a hand-rolled `useState` + `useEffect` querying `mal_link_status`,
with its own comment conceding the shape: "one-shot-plus-manual-refresh... (no realtime source to
subscribe to for this yet)". It is outside TanStack Query entirely, so nothing dedups it across the
two screens that mount it (`index.tsx:91`, `onboarding/account.tsx`), and the Library's
`useFocusEffect` fires another query on every return to the tab. The focus refresh itself is
*correct* and well-argued (`:121-130` describes a real bug it fixed) — the problem is that the
mechanism it drives has no cache under it, so "re-check on focus" means "another round trip on
focus", forever.

Also note `malLinkStatus.ts:31-34` has no error handling: `.then(({ data }) => setLinked(data !== null))`
treats a failed request as "not linked", and `index.tsx:279-290` then redirects on that answer. A
transient failure here sends a MAL-linked account past the import gate. That is a correctness edge
rather than performance; I note it because it sits in the same four lines.

**Concrete change.** Move it onto TanStack Query under `libraryKeys` (there is no `malLink` key yet
— add one under the same `['library', userId]` root, for the reason `queryClient.ts:30-44` gives
three times over). `refetchOnWindowFocus: true` is already the default here, which replaces the
hand-rolled `useFocusEffect` entirely, and the query's `error` state gives the gate something
better than `false` to read.

---

#### Finding 11 — the whole `ReconcileSeries` is JSON-serialised into the URL to open the preview screen

**Severity: LOW-MEDIUM** (`server-serialization`'s applicable half: minimise what crosses a
boundary). Confidence: high on the mechanism; I did not measure a URL against a real 12-season
series.

**Anchors:** `app/(tabs)/recommend.tsx:222-224` (`params: { data: JSON.stringify(series) }`),
`app/series/preview.tsx:42` and `:52` (`JSON.parse(data)`).

**What I verified.** The entire object crosses as a route param: title, `coverUrl`, `genres`, and
the full `entries` array with a per-entry `title`, `episodeCount`, `airingStatus`, `orderIndex` and
`malId`. On web that is URL-encoded into the address bar. The `JSON.parse` side is memoized
(`preview.tsx:52`) so parsing is not the cost; the cost is length. A long sequel chain with English
titles is plausibly several KB encoded, against a common ~8 KB practical URL ceiling on static
hosts — and the deployed target is a Render static site.

The decision is *documented and defended* at `preview.tsx:50-52` ("rather than re-fetching by id —
the caller already has it in memory"), and the reasoning is sound: avoiding a refetch is right. It
is the transport that is wrong, not the intent.

**Concrete change.** Pass the object through an in-memory module-level handoff keyed by a short id
(the same `rootMalId` works), with the route carrying only that key — the object is already in
memory on the only path that reaches this screen, so nothing is refetched and nothing is lost. If
reload-survivability of a preview URL is wanted, fall back to fetching by `rootMalId` when the
handoff is empty, which also makes a pasted `/series/preview?id=` link work, which it currently
cannot in any useful way.

---

#### Finding 12 — a comment justifies a defence against a condition that no longer exists

**Severity: LOW** (CLAUDE.md's comment convention, not a rule from my set). Confidence: high.

**Anchors:** `app/(tabs)/recommend.tsx:249-254` against
`src/repositories/RecommendationRepository.ts:92-97`.

**What I verified.** The comment at `recommend.tsx:249-254` says:

> `genreOptions` gets a new array identity on every render (useCatchUp's getCatchUpEntries isn't
> memoized), so this effect re-runs constantly

`useCatchUp` **is** memoized now — `RecommendationRepository.ts:97`:
`const items = useMemo(() => getCatchUpEntries(series), [series])` — with its own comment at
`:92-96` explaining that it was added for exactly this reason and naming the guard in `recommend.tsx`
as the thing it fixes. I traced the rest of the chain to be sure: `recommended` (`:233-236`) memoizes
over `loaded` and `trackedMalIds`; `trackedMalIds` memoizes over `series`
(`AnimeRepository.ts:122-125`); `loaded` is `state.series` or the hoisted `EMPTY_SERIES` (`:100`,
a nice `rerender-memo-with-default-value` catch already made). So `genreOptions` is stable and the
effect does *not* re-run constantly.

The guard itself should stay — returning `current` unchanged on a no-op prune is correct defensive
code and `rerender-derived-state`-shaped. It is the justification that has gone stale, and the risk
is specific: a future reader trusting this comment would conclude the memo chain is broken and
"fix" something that is already right. Two files each describe the other's state and only one of
them is current.

**Concrete change.** Rewrite the parenthetical to say what is now true: the guard exists because
`.filter()` returns a new array even with no removals, and `setState` must be allowed to bail out
via `Object.is`. Drop the claim about `getCatchUpEntries`.

---

#### One observation outside my lens, flagged rather than claimed

`app/s/[slug].tsx:236-238` renders `` `${summary.watchedEntries} of ${summary.totalEntries} seasons
and films watched` `` — one number summing both halves. `DESIGN.md:309` bans "any new surface that
sums the seasons and movies halves into one number or one bar", and DESIGN.md's Progress Meter rules
record that "the share page drew exactly that until 2026-10-18" — about the *meter*, which was
fixed. Whether this header *sentence* is the same defect, a surviving instance of it, or a
deliberately-kept entry tally that the ban was never about, I cannot settle from the code: it is a
design judgement and it is not my lens. I raise it only so the reconciliation can decide, and I
explicitly do **not** claim it as a finding or propose a change to it.

---

### 4. Declines, with reasons

Named individually so the next lens does not re-propose them. 29 of the 70 rules are declined
outright; the rest apply, and where they apply with no violation found I say so at the end.

#### Declined: presupposes React Server Components, Next.js data fetching, or a Next route handler (10 rules)

This is Expo Router over React Native — one tree rendered to Android, iOS, and, on web, a **static
SPA** emitted by `npx expo export --platform web` (CLAUDE.md's Phase 12 notes; `public/` holds only
`robots.txt`, so there is no custom HTML document either). There is no server component, no
`app/` route handler in the Next.js sense, no RSC payload, and no SSR. All of Section 3 is therefore
unreachable as written:

- `server-auth-actions` — server actions do not exist here.
- `server-cache-react` — `React.cache()` is an RSC per-request primitive; there is no request.
- `server-cache-lru` — cross-request caching presupposes a long-lived server process serving
  requests. *(The app's equivalent is `api_cache`, a shared Postgres table, which already exists and
  is already the right answer — see Finding 6 for where it is not reached.)*
- `server-dedup-props` — no RSC→client serialization boundary.
- `server-hoist-static-io` — no module-level server I/O; fonts arrive via `expo-font`, not `fs`.
- `server-no-shared-module-state` — no per-request server module state to corrupt.
- `server-serialization` — no RSC props. *(Its underlying idea — minimise what crosses a boundary —
  does apply, and is Finding 11.)*
- `server-parallel-fetching`, `server-parallel-nested-fetching` — about restructuring server
  components to parallelise their fetches.
- `server-after-nonblocking` — `after()` is a Next.js primitive.
- `async-api-routes` — "start promises early, await late in API routes"; there are no API routes.

**Stated explicitly:** `supabase/functions/` is a real server tier where several of these ideas
*would* transfer in spirit (an LRU in a warm Deno isolate; authenticating a function like a route
handler, which `getRequestUserId` already does). The brief scopes my evidence to `app/`, `src/` and
`__tests__/`, so **I did not audit `supabase/functions/` and make no claim about it.** A later lens
or a separate pass could; the forms in Section 3 would still need translating out of Next.js
primitives first.

#### Declined: presupposes SSR, hydration, or streaming (3 rules)

- `async-suspense-boundaries` — Suspense streaming needs a server render to stream from. The web
  build is a static SPA; TanStack Query is used in its non-suspense mode throughout.
- `rendering-hydration-no-flicker` — "use an inline script for client-only data" needs an HTML
  document to inline into and a hydration pass to avoid flickering. Neither exists.
- `rendering-hydration-suppress-warning` — `suppressHydrationWarning` is a react-dom hydration
  prop; no hydration mismatch to suppress.

#### Declined: web-platform or web-infrastructure primitives with no React Native equivalent (8 rules)

- `rendering-content-visibility` — `content-visibility: auto` / `contain-intrinsic-size` are CSS
  properties. React Native styles have no such keys and react-native-web will not emit them from a
  `StyleSheet.create` object; the one tree has to render on Android and iOS too, where there is no
  CSS at all. **The rule's intent is right and I have raised it as Finding 4 in the form this
  platform has — list virtualization.** Do not re-propose the CSS property.
- `rendering-resource-hints` — `react-dom`'s `preload`/`preinit`. The app does not depend on
  react-dom directly and these would be no-ops on two of three platforms.
- `rendering-script-defer-async` — there are no hand-written `<script>` tags; `public/` holds only
  `robots.txt`.
- `rendering-animate-svg-wrapper` and `rendering-svg-precision` — verified no SVG at all:
  `react-native-svg` is not in `package.json` (checked `dependencies` and `devDependencies`), and
  the brand mark and gradients are `expo-linear-gradient` views. No SVG coordinates to round and no
  SVG element to stop animating.
- `bundle-dynamic-imports` — `next/dynamic` specifically. *(Noted for the record: `React.lazy` does
  work on web and `src/components/web/*` plus the Shippori face are the obvious candidates; that is
  the same ground as Finding 1's conditional-import fix, reached by a route that doesn't need
  `next/dynamic`.)*
- `bundle-preload` — preload-on-hover for a route. Expo Router's web output is not route-split by
  default, so there is no per-route chunk to preload and no measurable win to collect.
- `bundle-defer-third-party` — "load analytics/logging after hydration." Verified there is nothing
  to defer: no analytics, no Sentry, no logging SDK anywhere in `package.json`. That is a product
  decision (CLAUDE.md's non-commercial, no-tracking stance) and the right one. **Nothing to do here,
  ever** — this rule should never be raised against this app.

#### Declined: no applicable code path in this app (5 rules)

- `client-passive-event-listeners` — no hand-written scroll/touch/wheel listeners anywhere; scroll
  is `ScrollView`/`FlatList`/`SectionList`, and react-native-web attaches its own listeners with its
  own passivity. Nothing to flag.
- `client-localstorage-schema` — verified the app writes no `localStorage` or `AsyncStorage` of its
  own: the only `AsyncStorage` reference outside comments is `supabaseClient.ts:33`, handing the
  store to supabase-js, which owns its own key and schema. There is no app-authored payload to
  version or shrink.
- `js-batch-dom-css` — no direct DOM style mutation; styling is `StyleSheet`.
- `rendering-activity` — React 19.2 does ship `<Activity>`, and the Recommend tab's two-list toggle
  would be a plausible fit. Declined because I could not verify it is supported by the React Native
  renderer or safe under React Native Paper at RN 0.86, and the brief forbids me verifying it on a
  device. **This is a decline for lack of evidence, not a judgement that it is wrong** — someone who
  can run an emulator should check it rather than take my word.
- `advanced-effect-event-deps` — `useEffectEvent` is not used anywhere in the tree (grepped), so
  there is nothing to keep out of a dependency array.

#### Declined by the bindings in `design_review.md`

- **`DESIGN.md:309`** (no new surface that sums the seasons and movies halves into one number or one
  bar). Nothing in my set asks for this — my lens optimises render cost, not information density —
  but I record it because the trap is real and adjacent: `ProgressMeter` draws up to two `View`
  stacks per Library row, which an optimisation pass could "simplify" into a single bar. **I decline
  that optimisation in advance.** It would save a handful of native views per row and destroy the
  product's one real idea, and `src/components/ProgressMeter.tsx:1-9` has already paid the cheap part
  of the cost (flat `View` fills, no `LinearGradient` per stripe, explicitly because "the Library is
  one list over the whole library"). The expensive version was already avoided; the meaningful one
  stays.
- **The Track Sand sign-off (`DESIGN.md:130`).** Nothing in my set touches it. No argument against.
- **`ignore.md`'s WCAG / assistive-technology scope.** I raise no accessibility finding. Two things
  I noticed and am *deliberately not* writing up, because they are on that list: the absence of
  heading roles on web, and `textFaint` contrast. Note that `ProgressMeter`'s
  `accessibilityElementsHidden` (`:46-47`) is a correct and well-reasoned choice on its own terms and
  I am not arguing with it.

#### Applies, checked, no violation found

Said explicitly so these are not re-proposed as open items:

- `async-parallel` — mostly already right: `fetchLibrary:54-57` is one `Promise.all`,
  `RecommendationRepository.ts:176-187` runs the two source-stage bulk reads concurrently and
  explains the concurrency width, and `:142` starts the generator early and awaits it late (which is
  `async-defer-await` done properly). The one real violation is Finding 8.
- `async-cheap-condition-before-await`, `async-dependencies` — no violations found worth a line.
  `SyncRepository.runMonthlySync` checks `isMalLinked()` before doing work, which is the pattern.
- `js-set-map-lookups`, `js-index-maps`, `js-combine-iterations`, `js-min-max-loop`,
  `js-tosorted-immutable`, `js-hoist-regexp`, `js-early-exit`, `js-length-check-first`,
  `js-flatmap-filter`, `js-cache-*`, `js-request-idle-callback` — I read the hot paths looking for
  these and found nothing worth reporting. `Map`/`Set` are used where they belong
  (`RecommendationRepository.ts:151,190-191,237-238,312,322,353`; `dedupeByRoot`'s `Set`;
  `useTrackedMalIds`' `Set`). Two cosmetic hits I checked and am dismissing on purpose:
  `splitCatchUpByKind` (`recommendations.ts:64-75`) makes four passes where one would do, and
  `recommend.tsx:257` / `s/[slug].tsx:176` do `array.includes` inside a `filter`. Both are
  O(tens × tens) on lists capped at 60 rows. **Not worth touching** — the cost on these screens is
  render count (Findings 3, 5), not iteration count, and "combine the loops" would make
  `splitCatchUpByKind` materially harder to read for no measurable gain.
- `rerender-lazy-state-init`, `rerender-functional-setstate`, `rerender-split-combined-hooks`,
  `rerender-defer-reads`, `rerender-derived-state`, `rerender-derived-state-no-effect`,
  `rerender-use-deferred-value`, `rerender-move-effect-to-event`, `rerender-simple-expression-in-memo`,
  `advanced-event-handler-refs`, `advanced-use-latest` — nothing I would raise above the noise floor
  once Finding 5 is settled either way. Positive notes: `recommend.tsx:100`'s hoisted `EMPTY_SERIES`
  is `rerender-memo-with-default-value` done deliberately and commented for the right reason;
  `app/_layout.tsx:43-45`'s hoisted `paperSettings` is the same catch, with the same reasoning, for a
  context value; `recommend.tsx:256-259`'s functional `setState` with an `Object.is` bail-out is
  `rerender-functional-setstate` applied correctly (see Finding 12 on its comment, not its code).
- `rerender-no-inline-components` — no component is *defined* inside another's body anywhere. The
  row components are module-level siblings, correctly. The inline arrows in `renderItem` are a
  distinct (and real) problem, covered by Finding 5.
- `rendering-hoist-jsx` — the `moreMenu`, `removeConfirmDialog`, `pushConfirmDialog` and `dropSheet`
  elements built in render bodies (`index.tsx:315`, `:417`, `:437`; `[id].tsx:317`, `:336`) are each
  *element* values holding live state and closures, not static JSX, so hoisting them out is not what
  this rule is about. They are also deliberate — `[id].tsx:313-316` explains that building them once
  is what stops the two registers drifting. No change proposed.
- `rendering-conditional-render` ("use ternary, not `&&`") — applies with *more* force in React
  Native than on web, since a falsy `0` or `''` left of `&&` renders a stray text node and RN throws
  on an unwrapped string. I grepped for the dangerous form (`.length &&`) and found **none**: every
  site uses an explicit comparison (`series.entries.length > 0 &&` at `[id].tsx:282`,
  `genres.length > 0 &&` at `recommend.tsx:661`, `:718`, `:890`). Already correct throughout.
- `rendering-usetransition-loading` — the app's loading states are explicit tagged unions
  (`ScreenState`, `DiscoverState`) carrying progress *messages*, which is strictly more informative
  than a `useTransition` boolean and deliberately so. Finding 3 is about the *cadence* of those
  updates, not their shape. No change to the pattern proposed.
- `advanced-init-once` — already done correctly for the one thing that needs it:
  `startLibraryRealtime` (`realtime.ts:63-67`) is called once from the root layout and manages its
  own resubscription across auth changes. Finding 7 is the case where that pattern should have been
  reused and wasn't.

---

## design-taste-frontend

*Wave B, running alone. Written against the 37 captures in `.design-review/capture/`, the working
tree they were taken from, and `references/app-screens.md` read whole. Every measurement below was
checked against a literal in the source before it was written down; nothing is eyeballed off a
screenshot alone.*

---

### 0. Which routes were closed to me, and what I did instead

My `SKILL.md` routes an app screen away from the page run entirely (`SKILL.md:52-55`) and into
`references/app-screens.md`, which I read in full (1,200 lines). The redesign route
(`SKILL.md:470-491`) then says a **review stops at step 2** — critique the "before", list the
findings with measurements, name the changes that move the screen most. That is where I stopped,
which is the correct terminus here.

Four routes were closed, all because no executable was vendored:

- **`scripts/draw.mjs --app`** (deals a style from `library/app.json`). Could not run. Instead I
  took the style table at `app-screens.md:246-253` directly, and treated `DESIGN.md` as the brand
  the special case at `SKILL.md:465-468` prescribes (`--keep palette,type`: map the brand onto the
  roles, take only composition from the chapter). I did **not** deal a style and do not claim one.
  I also did not read `library/app.json`, per `SKILL.md:529` — the §2.3 table already carries what
  the script would have printed.
- **`scripts/inspect.mjs --app`** (the measuring gate: `ragged-row`, `panel-void`, colour share,
  `no-data-hue`, radii count, canvas right edge). Could not run. Instead every geometric claim
  below is read off a source literal — `GRID_CARD_WIDTH = 184`, `PosterTile` `width: 110`,
  `statusColumn` `width: 216`, `MAX_WIDTH = 1180`, `heroTitle` `fontSize: 30` /
  `webHeroTitle: 38`, `webCatchUpBand` `padding: 22` — and only then held against the capture.
- **`scripts/lint.mjs --app`** (banned patterns in source). Replaced with targeted `grep` over
  `app/` and `src/`.
- **The redesign route's step 1** (`inspect.mjs <url> --out .taste-skill/before`). The brief is
  right that the captures *are* the before; I did not re-run anything against the app.

Nothing from the vendored tree was executed, and nothing was downloaded.

---

### 1. Verdict

**By my chapter's measure this is a genuinely good app screen set, and it fails in one specific,
repeated way: the wide-web register keeps drawing phone-shaped blocks at desktop size, so the
canvas fills with leftover space that reads as unfinished rather than as calm.**

What the chapter exists to catch is almost entirely absent. There is no tinted sidebar with a
coloured active pill (the sidebar sits on the page ground with a neutral wash — `app-screens.md:
1172` names the opposite as the single commonest tell). No KPI tiles with icons in circles, no
sparklines, no rainbow charts, no zebra tables, no gradient area charts, no "Welcome back 👋". The
colour share is low and it is spent on data — the six status hues each own exactly one meaning, and
`DESIGN.md:158` enforces it harder than most design systems enforce anything. The product has a
face, which §2.3 says is the step most screens skip: a warm paper ground, a mark drawn for this
product, show titles set in their own face by a written rule, and the dual seasons/movies count as
the one element only this product has. Cover art is the product's own objects shown as themselves,
which is the §2.3 instruction verbatim ("Products show their thumbnails, cover art shows the
cover"). That is a better starting position than almost anything this chapter was distilled from.

**Where it goes wrong is §4.2 and §10, and it goes wrong four times.** The chapter's commonest
measured failure — "dead space from a grid that does not fit the data", 10 of 23 studied screens —
is here in its purest forms:

- the wide **Catch up band** is a full-canvas bordered container holding one 178px card, roughly
  85% empty tinted ground;
- the wide **Series Detail hero** is 273px of flat gradient with a designated content slot that the
  screen never fills, running about 70% blank;
- the wide **share page** rows leave 330–450px between a show's genres and its status figures,
  which is §7.4's named "narrow blocks do not span the canvas" failure to the pixel;
- **Discover** is the one wide-web surface still drawing horizontal poster rows, so one row ends
  500px short of the canvas while the next clips mid-tile — and the project has *already written
  down*, in its own voice, the argument against exactly this.

§10 is the sentence that governs all four: *"Placed space reads as calm; leftover space reads as
unfinished."* None of this is a taste problem. Every one of them is a block sized to a phone being
asked to hold a desktop width, and every fix is a handful of style lines.

Two smaller themes. **The dark appearance has one element that theme-switched when it should not
have** — the Discover hero's search input, the one control the whole hero exists around, flips from
white to near-black on an unchanged saturated gradient, while every other element on that banner is
pinned to white by an explicit written decision. And **one live label is a template with its
variables unfilled**: "Watched X/Y" sits in the Library's filter column as production copy, and the
repo already wrote and defended its replacement sixty lines away in another file.

I found no chart, no KPI strip, no table and no form of any complexity, so most of §5, §6 and §7
simply has nothing to measure here. That is the right answer for this product, not a gap.

---

### 2. Agreement and disagreement with the takes already in `design_review.md`

Both wave A lenses wrote into an empty takes section and said so. I have read both in full.

#### 2.1 `frontend-design`

**Verdict agreement.** I agree with their framing — "a designed app, not a templated one", and the
drift is from the system rather than toward a template. My chapter reaches the same conclusion by a
different road: their test is whether the decoration was decided; mine is whether the grid's
arithmetic closes and whether every block shares the screen's edges. Both come back clean on
intent and dirty on the wide register, which is a stronger signal than either alone.

Finding by finding:

- **F1 (share page summed the halves).** Agree, and it is the one finding where enforcement rather
  than judgement was needed. Now fixed per the brief. On their lower-confidence secondary —
  `index.tsx:473`/`:572`'s "7 entries watched" — **I agree with their read for a different
  reason**: §11 would call a bare tally with no denominator a figure with no baseline, which is a
  weaker defect than a fraction that hides a half. Inside the letter of `DESIGN.md:309`, outside
  its harm. Leave it.
- **F2 (phone Detail shows no active status chip).** Agree on the defect — `series-detail__390__
  light.png` is decisive, the selected fifth chip is a ~6px blue sliver at the screen edge. **I
  disagree with their primary fix and prefer their fallback.** Putting `NONE` first in
  `EDITABLE_STATUS_CHOICES` re-opens a decision `src/theme/statusChipLabels.ts:9-14` argues at
  length: that chip is "deliberately the odd one in the row… the 'stop overriding' option rather
  than a fifth status", and leading the row with the odd one makes a weaker row, not a stronger
  one. Their fallback — scroll the active chip into view on mount, and drop
  `showsHorizontalScrollIndicator={false}` on this row — fixes the stated defect and nothing else,
  and the precedent is twenty lines away in the same codebase: `app/(tabs)/index.tsx:603-607` sets
  `showsHorizontalScrollIndicator` **and** `persistentScrollbar` on the Library's own chip row. The
  project already knows a clipped horizontal row needs a visible affordance; this row just did not
  get it.
- **F3 (dark filter chip at 1.35:1 from its neighbours).** Agree, **for a different reason than
  theirs**. Their grounds are the computed luminance pair; mine are visual and come straight off
  `library__390__dark.png` — the selected chip is the only one in the row with *no edge*. Its four
  neighbours carry a 1px border and it carries a fill alone, so the selected state reads as *less*
  present than the unselected ones. §9.3's rule is that on dark, emphasis comes from brightness or
  an outline, and this chip has neither. Their proposed fix (scope the Deep Ink one-off to light,
  use `colors.primary`/`onPrimary` in dark) is the right one. Note it collides with `ignore.md`'s
  "Deliberately NOT ignored" entry on `onPrimary` hardcoded `#FFFFFF` — the fix should settle both
  in one sitting or it ships white-on-`#7BA6D6` at 2.54:1.
- **F4 (taste card copy instructs a disabled action).** Agree, same reason. One addition from §2.2:
  that screen's "one finding" currently arrives as two stacked grey sentences below four filter
  chips. If the notice is suppressed as they propose, the remaining sentence belongs in the title
  row under "For you", not floating unframed under a card.
- **F5 (`secondaryContainer` is unthemed MD3 lavender).** Agree, same reason, and I confirm it
  visually in `recommend-foryou__1440__light.png` and `recommend-catchup__1440__light.png` — it is
  the largest single non-palette colour field in the capture set. Their recommended sweep of the
  other unset tokens is the valuable half: `add-dialog__390__light.png` shows the selected radio
  row carrying a neutral grey fill that is not `hoverWash` (`#EEF3F8`), which is the same bug on a
  second surface.
- **F6 ("Recommended" names a tab and a sort 60px apart).** Agree, same reason. "Best match" is the
  right fix and it is one string.
- **F7 (Catch up card repeats the title and truncates the answer).** Agree, same reason — **and the
  same defect is on a screen they did not check.** On Series Detail, `series-detail__390__light.
  png` shows two of three entry rows reading "Mission: Yozakura Family Se…" as their primary line
  while line 2 ("Season 2 · 12 episodes") carries the whole answer. §7.4 is explicit here: "The
  identity column gets the most width, and it is never the one cut off at desktop width: shorten
  names editorially first — **drop the issuer every row shares**." Every row on a Detail screen
  shares the series name by construction. Their `entryKindLabel` fix generalises to this row, and
  should be considered for it at the same time; it does touch `DESIGN.md:179`'s Title Font Rule, so
  it is the user's call, not a quiet edit.
- **F8 (one card idea, three widths and two gutters).** Agree, same reason, and I verified all four
  literals independently. My finding 2 sits downstream of it and is **not** fixed by it: widening
  `PosterTile` to 184 makes Discover's rows worse, not better, because the row is still horizontal
  and would then clip at tile six instead of ten. The two want fixing together.
- **F9 (nine hardcoded ALL-CAPS eyebrows).** Agree on both halves, and my chapter independently
  says the same thing — `app-screens.md:1128` allows small labels only as "12-14px, **sentence
  case**, grey at 4.5:1… At most one tracked uppercase label on a screen", and `:1152` bans
  "uppercase tracked table headers" outright. **One concrete addition to their fix:** three of the
  nine are set at 11px / 11.5px, which is sitting on §9.1's house floor ("Nothing under 11px").
  When the nine collapse into one `SectionLabel`, set it at **12px** — the study's median for this
  role and clear of the floor — rather than preserving the smallest of the current values.
- **F10 (`WATCHED_FORGOT` draws an empty 0/N meter).** Agree with the diagnosis and with their
  meter fix. On the *written* half, which they correctly say survives the meter rule — **I agree
  with suppressing the counts phrase too, and my finding 6 is the same principle applied to a
  different field.** §11: a real zero is printed as a zero; a value that is *unknown* is a grey
  dash and never a zero. `WATCHED_FORGOT` asserts the per-entry marks are unknown, so "0/2 seasons"
  is a zero standing in for a missing value, which §11 names as the thing not to do.
- **F11 (the airing badge is Signal Green).** Agree, same reason — and **there is a second site on
  the same screen they did not name.** `app/series/[id].tsx:289` sets the "Mark all" button to
  `textColor={colors.green}`. `series-detail__390__light.png` therefore carries three Signal Green
  objects within 300px: two ticked checkboxes (correct), a "Currently airing" pill (their finding),
  and a "Mark all" action. I read the two differently and would not fix them the same way: "Mark
  all" is green because green is the state it *produces*, which is defensible; the airing badge is
  green for no reason connected to watch status, which is not. Fix the badge; leave "Mark all"; and
  if `DESIGN.md:137` is amended to record exclusions, record both so the next reader does not
  re-raise the button.
- **F12 (three attributions on wide Detail).** Agree. I counted it independently from the same DOM
  dumps: `series-detail__1440__light.html` = 3, `library__1440__light.html` = 1,
  `discover__1440__light.html` = 1, `recommend-foryou__1440__light.html` = 1. Their fix is right.
- **F13 (the Add dialog never asks its question).** Agree, same reason. My finding 7 is about the
  same control from a different angle and the two fixes compose: add the missing label *and* give
  the five choices their status dots, so the dialog names the question and encodes the answers the
  way every other surface does.
- **F14a (`DESIGN.md:146-150` vs `:310` on the gradient).** Agree, and worth confirming out loud
  since they raised it pre-emptively for exactly this reason: **I would have reported the Discover
  hero as a violation.** My own chapter bans gradient grounds outright (`app-screens.md:1142`).
  Reading `:310` alone, the hero is banned; reading `:149` it is sanctioned and reasoned. `:310`
  is the stale line. Their one-line correction is the whole fix and I am not proposing anything
  against the hero — see my declines.
- **F14b (`error: palette.red` is the Dropped hue).** Agree, same reason. `account__390__light.png`
  shows it on "Leave guest mode and delete this list", and §8.2's destructive-action rule wants
  exactly that colour there. Record the exclusion rather than mint a second red.

**Their declines.** I re-propose none of them, and two deserve a note because my chapter *actively*
agrees rather than merely tolerating:

- Their decline 5 (no page-load reveals or section entrance animations) is **my chapter's house
  rule, stated in the same words**: `app-screens.md:349-350` — "App screens have no motion floor.
  Motion is feedback… **Nothing on the screen performs an entrance.**" Two skills arriving at the
  same ban from opposite directions is worth recording.
- Their decline 4 (the warm-cream-and-serif cliché, arrived at deliberately) is the judgement call
  my own tells registry would have had to make, and I agree with their resolution. The accent is a
  steel blue rather than the tell-tale terracotta, and `DESIGN.md:121` reasons about *why* the
  neutrals are warm instead of reaching for the look.

**Their Progress Meter follow-up: I agree with narrowing, with an independent warrant and one
disagreement about the reasoning that should go into the PRD.**

Their decisive argument is that the empty track at 1.33:1 is "too quiet to read as a baseline", so
it pays a mark's cost without buying the comparison. **I do not think that argument carries, and if
it were the only one I would come down the other way** — because a contrast that is too low to work
as a baseline is an argument for making the track *stronger*, not for deleting it, and `DESIGN.md:
130` already signed Track Sand off at that value on purpose.

The argument that does carry is §7.9, which governs bars drawn down a list rather than a single bar
answering a screen's question:

> **Inline bars in a list are thin and grey** unless they are the screen's main series: 2-3px at
> most… In testing, six 4px black bars were the loudest marks on the screen.

and §7.5: "Only the identity and the key number get the primary ink; everything else is grey." The
Library's meter is 5px in a full status hue on **every** row. By §7.9 there are exactly two
defensible resolutions: draw it on every row and make it thin and grey, or keep it at full weight
and status hue and draw it only on the rows that have something to say. **Narrowing is the better
of the two**, because thinning it to grey would destroy the one thing the meter is for — the dual
count as geometry, two tracks stacked, in the series' own hue beside its own dot.

So: same conclusion, better reason, and the PRD should carry §7.9 rather than the contrast
argument, because the contrast argument invites the counter-fix (darken Track Sand) that nobody
wants.

Three things I checked and can confirm in their favour:

- Their second clause (a series that draws, draws *every* half) is load-bearing and they are right
  that a per-half rule deletes the flagship 5/5-seasons + 0/3-films case. §6.1's "Has it drifted
  from its target?" row makes the same structural point: never compare by removing one of the two
  bars.
- Their reading of `DESIGN.md:309` — a gate is not a surface — is correct and I would defend it. A
  boolean computed from a sum renders nothing.
- Their measurement that the phone row loses zero height is consistent with what I read in
  `library__390__light.png`: the row pitch is cover-driven at 56×80, and the text column does not
  reach it.

One addition they can use. In `library__1440__light.png`, four of the seven grid cards carry a
full-width track in which the fill and the empty channel are hard to tell apart from the card's own
bottom edge at a glance. That is `app-screens.md:1138`'s thin-rule problem arriving by accident: a
mark that is not read as a mark becomes a divider. It is the same evidence as their 1.33:1, read as
geometry rather than as contrast, and it does not invite the darken-the-track counter-fix.

#### 2.2 `vercel-react-best-practices`

Their lens and mine barely overlap — they price a render and a byte, I price a pixel — so I defer
on almost everything. Three places where my evidence bears, and I say so rather than staying
silent:

- **Their Finding 1 (fonts): agree on the diagnosis, and I have a specific disagreement with the
  fourth sub-step.** The numbers are theirs and I do not dispute them. But "stop blocking the whole
  app on fonts" is the one step my chapter argues against: `app-screens.md:65-67` — "**The dealt
  typeface, really loaded.** A build that fell back to the default face landed on the default look;
  the inspector now fails it." This app's entire typographic identity is the Title Font Rule, and a
  first paint in the system font is a first paint with that rule invisible. **Split the gate rather
  than remove it:** block on Zen Kaku Gothic New (the title face, every register, the thing that
  separates "what show is this" from the chrome), and let Plus Jakarta and Shippori — wide-web
  chrome only, ≥900px only — swap in. Their first three sub-steps (delete the unused ExtraBold,
  deep asset paths, Latin subsets on web) I support without reservation; those are the steps that
  make the blocking gate cheap enough to keep.
- **Their Finding 4 (wide-web grids render every card eagerly): agree, and my captures corroborate
  it independently** — `recommend-foryou__1440__light.html` holds an `<img>` for every one of the
  20 series. One addition: **my finding 2 is the same component shape on the same register.**
  Discover's `SectionRow` (`app/(tabs)/discover.tsx:231-240`) is a horizontal `FlatList` of MAL
  results with no virtualization tuning, three of them mounted at once. If the For-you and Catch-up
  grids are converted, Discover's rows want converting in the same sitting — and my finding 2 says
  they want converting for layout reasons anyway, so the two changes are one change.
- **Their observation outside their lens** (`s/[slug].tsx:236-238`, the summed sentence) is the
  same thing `frontend-design` F1 claimed and it is now fixed. No open question.

On the rest I have no view and offer none: findings 2, 3, 5, 6, 7, 8, 9, 10, 11 and 12 are render
cost, cache policy, session plumbing and comment accuracy, none of which my chapter measures. Two
notes for the reconciliation only: if React Compiler (their Finding 5) lands, **none of my ten
findings is affected** — every one of mine is layout, copy or token, and no amount of memoization
moves a card's edge. And their decline of `rendering-content-visibility` in its CSS form is
correct for the same reason my brief gave me: there is no DOM here to apply it to.

---

### 3. Findings

Ordered most-important first. Every anchor was opened; no line number is inferred.

---

#### 1. "Watched X/Y" is a template with its variables unfilled, shipped as a live filter label — and the replacement is already written in this repo

- **Anchor:** `src/domain/statusLabel.ts:22` (`return 'Watched X/Y';`), rendered at
  `app/(tabs)/index.tsx:69-70` into `STATUS_FILTERS` and drawn at `:486` (wide column) and `:617`
  (phone chip). Captures: `library__1440__light.png` (left column, fifth row),
  `library__390__dark.png` (the chip row, scrolled off).
- **Verified how:** read `statusKindLabel`; its own doc comment at `:5-7` concedes the shape —
  "Note `WATCHED_PARTIAL` reads as the literal 'Watched X/Y' here, since there are no real season
  counts to fill in." Then read `app/s/[slug].tsx:59-72`, where the same bucket is labelled
  **"Part-way through"**, with the reason written out: *"The app's label is shorthand its owner
  learned; to a stranger it is a puzzle."*
- **Severity: medium-high.** `app-screens.md:1148` bans "Lorem ipsum, Acme, John Doe" — strings
  that look like a template that was never filled in. A literal `X/Y` in a navigation label is
  precisely that category, and it sits in the Library's primary filter, on the home screen, in both
  registers. `:390` adds the nav-specific version: a count whose noun is not clear from the label
  leaves the reader asking "nine of what" — here it is "one of X/Y what".
- **Confidence: high.** Both strings read; both captures show them.
- **Change:** one line. `statusLabel.ts:22` returns `'Part-way through'`. The string is already
  written, already argued for in a signed-off comment, and already shipped to the audience with
  *least* context — so adopting it in the app makes the owner's surface and the stranger's surface
  say the same words, which is what `DESIGN.md:104`'s "one system wearing two layouts" asks for one
  level up. The per-series label ("Watched 2/3 seasons") is untouched and must stay: that one has
  its numbers, which is the whole difference.
- **One thing for the user to settle:** `s/[slug].tsx:62` frames the divergence as deliberate (two
  audiences, two vocabularies). I am proposing collapsing it to one word, on the grounds that the
  app has an onboarding flow for people who have never used it and `CLAUDE.md` describes a circle
  of users rather than one owner. If the two-vocabulary position is held instead, the comment at
  `statusLabel.ts:5-7` should say so explicitly, because today it reads as an apology rather than a
  decision.

---

#### 2. Discover is the last wide-web surface drawing horizontal poster rows — against an argument this codebase has already written down and acted on twice

- **Anchor:** `app/(tabs)/discover.tsx:231-240` (`<FlatList ... horizontal>` with no `isWideWeb`
  branch on direction), `:32` (`PREVIEW_COUNT = 10`), `src/components/PosterTile.tsx:45`
  (`width: 110`). Against `app/(tabs)/recommend.tsx:794-801` and `:777` + `:1081`. Captures:
  `discover__1440__light.png`, `discover__1440__dark.png`.
- **Verified how:** read all three components. `recommend.tsx:798-801` states the criterion in the
  app's own voice:

  > "a horizontal row hides everything past the window edge behind a scroll gesture nobody makes on
  > a desktop page — so most of the recommendations were effectively invisible. Catch up keeps its
  > rows precisely because it's short enough to fit."

  That reasoning was applied to the For-you grid (`WebForYouSections`, `:803`, `styles.webCardGrid`
  = `flexWrap: 'wrap'` at `:1081`) **and to Catch up** (`WebCatchUpSections`, `:741`, same
  `webCardGrid` at `:777`). Discover never got it. The arithmetic says it fails the stated test:
  10 tiles × (110 + 8 margin) = 1,180px against a ~1,180px canvas at exactly 1440, and less at
  every window between 900 and 1440 — so the row is at or past "short enough to fit" at its best
  width and well past it at every other.
- **What the captures show:** "Airing this season" holds 5 tiles and stops ~500px short of the
  canvas, while "Coming next season" directly beneath it clips its tenth tile mid-cover at the
  window edge. Two rows of one component, one ending well short and the next bleeding off, with the
  section's own "View all" right-aligned at the canvas edge marking a right edge neither row
  reaches. That is `app-screens.md:443-444` ("cards stopping short of the sheet's right edge… the
  inspector warns when the content stops well short of the right edge") and §4.2's "One left edge,
  one right edge" in one frame.
- **Severity: medium-high.** It is the screen a user arrives at not knowing what they want, so what
  is behind the window edge is what they never see — which is the exact cost the For-you comment
  already measured and fixed.
- **Confidence: high** on the code and the arithmetic; **medium** on the scroll-affordance half —
  the capture shows no visible scrollbar, but an overlay scrollbar can be idle-hidden in a
  screenshot. Worth noting the project already treats this as a known hazard:
  `app/(tabs)/index.tsx:603-607` sets `showsHorizontalScrollIndicator` **and** `persistentScrollbar`
  on the Library's chip row for this reason.
- **Change:** on `isWideWeb`, render `SectionRow`'s list as the same wrapping grid the other two
  wide lists now use — `styles.webCardGrid`'s shape, capped to two rows with the existing "View
  all" carrying the rest. Keep the horizontal row on phone, where it is correct. This composes with
  `frontend-design` F8: once the row wraps, `PosterTile` can take the 184px wide-web width they
  propose, the subtitle stops clipping at the year, and Discover's covers finally match the
  Library's on the same screen size.

---

#### 3. On the Discover hero, the one control the hero exists for is the only element that follows the theme — so in dark it is a black hole punched in a bright banner

- **Anchor:** `src/components/AppSearchbar.tsx:46` and `:53-58` (`backgroundColor: colors.surface`),
  used at `app/(tabs)/discover.tsx:115-122` inside the `LinearGradient`. Against
  `discover.tsx:320` (`heroTitle` `color: '#fff'`) and `:321-323` (`heroSubtitle`
  `rgba(255,255,255,0.88)`). Captures: `discover__1440__light.png` vs `discover__1440__dark.png`,
  and the same pair at 390.
- **Verified how:** read the component and both style blocks. The hero is a fixed, un-themed,
  fully saturated gradient — `logoGradient` does not vary by appearance. Every text element on it
  is pinned to white **by an explicit written decision**, `discover.tsx:321-322`: *"White at 88%
  rather than a grey: on a saturated gradient a neutral grey goes muddy, while translucent white
  keeps the hue underneath."* `DESIGN.md:155` states the same principle for one more element:
  *"The gradient hero banners keep their own translucent-white placeholder instead; they already
  sit on color."* The search input is the one thing on the banner that was not given that
  treatment: it takes `colors.surface`, so it is white in light and near-black in dark.
- **Severity: medium-high.** `DESIGN.md:151` says the hero is *"built around the search input
  rather than decorating a title"* — so the element that breaks the banner's one stated rule is the
  element the banner was built for. Half the registers are affected and the capture shows it
  directly: in dark the input reads as a void cut out of the coral field rather than as a lifted
  surface sitting on it, which is the opposite of the `shadows.md`-on-no-border treatment
  `discover.tsx:326-327` chose for it ("No border, because this one sits inside the gradient hero
  where an outline reads as a seam").
- **Confidence: high.** Both captures, both style declarations.
- **Change:** `AppSearchbar` already has exactly the right shape for this — an `onSurface` boolean
  (`AppSearchbar.tsx:24-26`) that overrides the fill for one context. Add its sibling, `onGradient`,
  pinning the fill to white (or `rgba(255,255,255,0.96)`) and the input ink and placeholder to the
  hero's dark ink **in both appearances**, and pass it from `discover.tsx:115`. One prop, one
  branch, in the component built to hold exactly this kind of per-context override. Then record it
  in `DESIGN.md` beside the `:155` placeholder sentence, since it is the same rule — the hero is a
  fixed light-on-colour context, and everything that sits on it is theme-independent.

---

#### 4. The wide Catch up band is a full-canvas container holding one card, about 85% empty

- **Anchor:** `app/(tabs)/recommend.tsx:764-789` (`WebCatchUpSections`'s band), styles at
  `:1060-1072` (`webCatchUpBand`: `padding: 22`, `borderRadius: radii.xl`, `borderWidth: 1`,
  tinted fill, `shadows.sm`) and `:1081` (`webCardGrid`), card width at `:1089-1092`
  (`width: 158 + 20`). Capture: `recommend-catchup__1440__light.png`.
- **Verified how:** read the component and all three styles. `webCatchUpBand` has no width or
  `alignSelf`, so as a child of a `ScrollView` content container it takes the full canvas. Its
  height is its content's — one `WebRecCard` at 178 × ~325 plus 22px padding and the kind-tabs row.
  With one card that is a bordered, tinted, shadowed container roughly 1,158 × 375 holding a
  178-wide object in its top-left corner. The capture measures out at about 980 × 330 of empty
  tinted ground inside a drawn frame.
- **Severity: medium-high.** This is `app/app-screens.md:460-467` almost verbatim: *"A stretched
  card stretches only when it has content to fill… In testing, a cover card stretched to its
  neighbour with its legend pinned to the bottom left 60px of blank… **four rows over 270px of
  empty card is a hole.** The inspector warns on a blank band of over 40px inside a card
  (`panel-void`)."* Here it is one card over ~330px of empty card, nine times the warn threshold,
  and it is the *first* thing on the tab. §10 is the sentence that convicts it: leftover space from
  a frame that does not fit the data reads as unfinished, and a drawn border is what turns leftover
  space into an assertion that something is missing.
- **Confidence: high** on the geometry (no width on the band, fixed card width, capture agrees).
  **Medium** on how often it bites: the capture library has one catch-up item, and a real library
  with 6+ would fill the row. But §10's closing rule is the standing answer — *"Design for the data
  the account has as well as the data it will have… size the block to the question, not to the data
  the product hopes for"* — and "all caught up bar one" is the state this tab is *supposed* to
  trend toward.
- **Change:** `alignSelf: 'flex-start'` on `webCatchUpBand`, so the band wraps its grid instead of
  spanning the canvas. One property. With one card it becomes a 222px block; with six it is still
  full width; the gradient top edge, the border and the tint all survive because they are drawn on
  the band itself. If a band that changes width with its content reads wrong, the §4.2-sanctioned
  alternative is to size it to a whole number of card columns using the same `onLayout` arithmetic
  `app/(tabs)/index.tsx:142-151` already runs for the Library grid — more work, same outcome.
- **Not part of this finding:** the band carries no heading, which `:772-775` removed deliberately
  and argues for well ("the segmented button directly above already says it"). I read that as
  correct and am not reopening it. The void is the finding.

---

#### 5. The wide Series Detail hero runs ~70% empty because the screen never fills the content slot the hero was built with

- **Anchor:** `src/components/web/DetailHeroCard.tsx:36-38` (the `summary` prop and its rationale),
  `:91` (where it renders, inside `headerText`), `:110` (`header: { flexDirection: 'row', gap: 26,
  padding: 30 }`), `:122` (`cover: { width: 150, height: 214 }`), `:123` (`headerText: { flex: 1 }`).
  Against `app/series/[id].tsx:356-406` (no `summary` passed) and `:408` (the synopsis rendered in
  the body column instead), versus `app/series/preview.tsx:140` (`summary={<SummaryBlurb />}`).
  Capture: `series-detail__1440__light.png`.
- **Verified how:** read both call sites and the component. `DetailHeroCard` reserves a `flex: 1`
  text column beside a fixed 150 × 214 cover; the header's height is set by the cover, so the
  column is ~670 × 214. Mission: Yozakura Family fills its top ~117px (a one-line title, a status
  pill, a genre line) and leaves the rest blank. The capture bears this out: a ~450px-wide dead
  column to the right of the title and a ~92px-tall dead band below the genres, together about 70%
  of a 1040 × 273 header. `grep` confirms `[id].tsx` never passes `summary`; `preview.tsx:140`
  does.
- **The reason the slot is empty no longer holds.** `DetailHeroCard.tsx:36-37` says: *"Only the
  Preview screen passes one: on the real Detail screen you already know the show, so a plot summary
  there is filler."* But the Detail screen **does** render the plot summary — at `[id].tsx:408`,
  40px lower, in a narrower column, clipped to three lines. The comment describes a decision the
  screen reversed and did not come back for.
- **Severity: medium.** §2.2: "Everything the brief names is on the first screen." This hero spends
  297px of a 900px viewport on a title, a pill and three genre words, and pushes the screen's actual
  question — the counts phrase, the meter and the entry list — to y ≈ 460. §4.2's `panel-void` warns
  at a 40px blank band; this one is 92px tall across 820px, inside the screen's `shadows.lg` hero
  card.
- **Confidence: high** on the geometry and the empty slot; **medium** on the fix being the one the
  user wants, since it overturns a written decision.
- **Change, argued rather than taken:** pass `synopsisBlock` as `summary` on the wide branch of
  `[id].tsx`, exactly as `preview.tsx:140` does. The hero fills, the page shortens by the height of
  `webSynopsisBlock`, the entries list and the meter move up toward the fold, and two screens that
  already share this component start sharing its shape instead of diverging inside it. Two caveats
  to put in front of the user: it moves body copy onto the gradient, where `heroMutedText` measures
  3.53–4.05:1 — which `ignore.md` places out of scope, so I note it rather than claim it; and the
  `:36-37` comment must be corrected either way, because it is wrong about what the screen does
  today regardless of which side wins.

---

#### 6. "0 episodes" prints a number MyAnimeList never supplied, next to a badge saying the season is airing

- **Anchor:** `app/series/[id].tsx:683` and `app/series/preview.tsx:287` (both
  `` `${entry.episodeCount} episode${entry.episodeCount === 1 ? '' : 's'}` ``), origin at
  `src/domain/seriesGrouping.ts:131`, `:144`, `:162` (`episodeCount: anime.numEpisodes ?? 0`), DTO
  at `src/api/malDataApi.ts:53`, `:82` (`num_episodes?: number` — optional). Captures:
  `series-detail__1440__light.png` and `series-detail__390__light.png`, the Season 3 row.
- **Verified how:** traced the value end to end. MAL omits `num_episodes` (or returns 0) for a
  season that has not finished, the grouping collapses that to `0` with `?? 0`, and both render
  sites print it as a real figure. The capture shows the result on one row: a green "Currently
  airing" pill beside the words "Season 3 · 0 episodes".
- **Severity: medium.** `app-screens.md:1033-1037`: *"A **real zero** is printed in the normal
  style… **Missing or not applicable** is a grey dash."* This is a missing value printed as a real
  zero, and because the row also says the season is airing, the screen states two things that cannot
  both be true. §2.1's data rule — "a fact shown twice is one variable" — is the same point: airing
  status and episode count are two readings of the same fact and they disagree here.
- **Confidence: high.** Both render sites and the mapping read; the capture shows it.
- **Change:** one conditional at each of the two sites —
  `const detail = entry.kind === 'MOVIE' || entry.episodeCount === 0 ? null : …`. The subtitle then
  reads "Season 3" alone, which is already the established behaviour for a movie and is defended in
  the comment directly above (`[id].tsx:677-682`: *"There's no runtime or release year on a
  SeriesEntry to put there instead, so 'Movie 1' alone is what's left, and it is the part that was
  carrying the meaning anyway"*). The same sentence answers this case; it was written for the wrong
  one. §11's dash is the alternative, but omission is better here because the row already carries a
  badge saying why the count is unknown.

---

#### 7. The system's signature component is dropped on three of the five places a user picks a status — including the same control across the 900px breakpoint

- **Anchor, the five places:** `app/(tabs)/index.tsx:481-487` (wide Library filter — **dot**),
  `app/s/[slug].tsx:364` (share page filter — **dot**), versus `app/(tabs)/index.tsx:607-617`
  (phone Library filter — **no dot**), `src/components/AddSeriesDialog.tsx:217-221`
  (`<RadioButton.Item label={addChoiceLabel(choice)} …>` — **no dot**), and
  `app/series/[id].tsx:517-531` (Detail chip row — **no dot**). Rule at `DESIGN.md:296-297`.
  Captures: `library__1440__light.png` (dots) vs `library__390__light.png` (none),
  `shared-page__1440__light.png` (dots) vs `add-dialog__390__light.png` (none).
- **Verified how:** read all five call sites; `grep`ed every `statusDotColor` use in the tree (20
  hits, listed) and confirmed none reaches the phone filter chips, the Add dialog or the Detail chip
  row. `DESIGN.md:296-297` is unambiguous: the dot-plus-label pairing is *"the single most repeated
  pattern in the system… Any new surface that shows a show's watch-status should reuse this exact
  pairing rather than inventing a new status indicator."*
- **The sharpest form of it is the Library's own filter**, which is one control, one data set, two
  encodings 900px apart — dot-plus-label-plus-count on wide, label-plus-count on phone. `DESIGN.md:
  104` is the line it contradicts: *"It's one system wearing two layouts, not two systems."*
- **Severity: medium.** §2.3's identity rule — *"Its people and objects as themselves… One subject
  keeps one hue across the screen"* — and §6.4 flags a subject drawn in one encoding on one surface
  and another on the next. In the Add dialog it costs more than consistency: that dialog is the one
  moment a user is asked to *learn* the six statuses, and it is the only status surface in the app
  that teaches them with no colour attached, so the colour vocabulary every other screen relies on
  is introduced nowhere.
- **Confidence: high** on all five call sites.
- **Change:** two surfaces, both cheap. (a) The phone Library chip (`index.tsx:607-617`) takes a
  leading dot via Paper `Chip`'s `avatar`/`icon` slot, matching `WebFilterRow`'s `dotColor`. (b) The
  Add dialog's five rows (`AddSeriesDialog.tsx:217-221`) render a dot before each label — which
  pairs naturally with `frontend-design` F13's missing group label, since both are edits to the
  same block.
- **Explicitly not proposed: the Detail chip row** (`[id].tsx:517-531`). Its fifth choice is `NONE`
  ("Track marks"), which has no status hue to show, and four dots beside a fifth blank chip would be
  worse than none. `src/theme/statusChipLabels.ts:9-14` already argues that chip is deliberately
  unlike its neighbours; adding dots would make that odd-one-out louder, not quieter. Leave it.

---

#### 8. On the wide share page a row leaves 330–450px of nothing between a show's genres and its figures

- **Anchor:** `app/s/[slug].tsx:53` (`MAX_WIDTH = 1180`), `:658` (`rowText: { flex: 1, minWidth: 0 }`),
  `:661` (`statusColumn: { width: 216 }`), `:574-588` (the row: thumb, flexed text block, pinned
  status column). Capture: `shared-page__1440__light.png`.
- **Verified how:** read the styles and the row. `rowText` is `flex: 1`, so the title-and-genres
  block absorbs every spare pixel of a ~660px lane while the 216px status column stays pinned right.
  Both the title (`numberOfLines={2}`) and the genres (`numberOfLines={1}`) are far shorter than the
  lane for most shows, so the slack lands as a gap in the middle of the row. Measured in the
  capture: Ace of Diamond's genres end at x ≈ 721 with its status dot at x ≈ 1,053 (≈330px); Mission:
  Yozakura Family's end at x ≈ 601 (≈450px).
- **Severity: low-medium.** `app-screens.md:469-472` names this precisely: *"**Narrow blocks do not
  span the canvas.** A table of five columns or fewer, or a list of six rows or fewer, runs to about
  760px at 1440 and pairs with the next block; **stretched to 1300px it leaves 400-600px voids
  between a name and its first figure**."* The row carries three fields.
- **What the page gets right, and must keep:** every meter and every counts line ends on one right
  edge, which is §7.4's "One right edge per row or card" done properly. Any fix must not break that.
- **Confidence: high** on the literals and the mechanism; **medium** on the exact pixel gaps, which
  are read off the capture rather than computed.
- **Change:** drop `MAX_WIDTH` from 1180 to about 900 for the list region. The void closes, the
  right edge survives because the status column is still pinned, and 900 still sits inside §4.1's
  measured band for a centred data page (624–1208, median ~1126 — this page is at the sparse end of
  §10's density scale with three fields a row, so the narrow end is where it belongs). The sidebar
  column keeps its own 232. Alternative if the full width is wanted: give `rowText` a `maxWidth` and
  let the slack fall *outside* the row rather than inside it.

---

#### 9. The guest Account screen shows two dead controls at rest and says why for neither

- **Anchor:** `app/onboarding/account.tsx:283` (`disabled={busy || !email || !password}` on "Create
  account") and `:292` (the same predicate on "Log in to an existing account"); the same pair again
  at `:388` and `:394` on the signed-out branch. Capture: `account__390__light.png`.
- **Verified how:** read both branches. On arrival `email` and `password` are empty, so both
  controls render disabled. The capture shows the result: a grey filled pill reading "Create
  account" and a grey text button reading "Log in to an existing account", stacked, with nothing
  between them or beside them explaining the condition. The only live controls on the screen are
  "Link MyAnimeList" at the top and the delete button at the bottom.
- **Severity: low-medium.** `app-screens.md:835-836`: *"**Disabled** controls stay legible and say
  why they are disabled."* The secondary cost is specific to this screen's job: it is the
  guest-conversion surface, and the two paths out of guest mode both read as unavailable on arrival
  while the destructive one reads as available.
- **Confidence: high** on the code and the capture.
- **Change:** one line of helper text under the password field — "Enter an email and a password to
  create an account or log in" — placed where `:275-278`'s `message` already renders, so it uses an
  existing slot rather than a new one. §8.1's alternative (keep the controls enabled and validate on
  press) is the other correct answer and is arguably better here, since the second button's real job
  is to reach an *existing* account.
- **Not raised:** the disabled fill's contrast. `ignore.md` puts text contrast below AA out of
  scope and I am not reaching past it — the claim is only that nothing says *why*.

---

#### 10. Four comments in `recommend.tsx` describe both wide lists as horizontal rows; neither has been one for some time

- **Anchor:** `app/(tabs)/recommend.tsx:15-18` (*"Wide web… reshapes both lists from vertical rows
  into horizontal card rows (Catch up inside a tinted band)… just a different scroll direction"*),
  `:798` (*"…and that Catch up still uses"*), `:801` (*"Catch up keeps its rows precisely because
  it's short enough to fit"*), `:1080` (*"see WebForYouSections for why this list scrolls down and
  Catch up's still scrolls sideways"*). Against `:777` and `:817`, both rendering
  `styles.webCardGrid`, defined at `:1081` as `{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }`,
  inside the vertical `ScrollView`s at `:764` and `:810`.
- **Verified how:** read every line listed. `WebCatchUpSections` (`:741`) and `WebForYouSections`
  (`:803`) both use the same wrapping grid in a vertical scroll. Neither wide list scrolls
  sideways. `:15-18`'s "just a different scroll direction" is wrong twice over.
- **Severity: low.** It is a `CLAUDE.md` convention violation rather than a design defect, and the
  risk is specific: finding 2 above proposes converting Discover's rows using `recommend.tsx`'s own
  written argument as the warrant. A reader who checks that argument today is told Catch up is still
  horizontal, which makes the precedent look narrower than it is and invites the wrong conclusion.
  This is the same category as `vercel-react-best-practices` Finding 12, on a different file and a
  different pair of claims.
- **Confidence: high** — this is read, not judged.
- **Change:** rewrite the four to say what is true: both wide lists are wrapping grids in one
  vertical scroll, Catch up inside the tinted band, For you under Series/Movies headings; the
  horizontal row survives only on the phone register and on Discover. One edit per site.

---

### 4. Declines, with reasons

Named individually so no later lens spends a slot on them.

1. **"Deal a style from the library and restyle to it."** Declined. `SKILL.md:465-468`'s own special
   case governs: with an existing brand, pass `--keep palette,type`, map the brand onto the roles,
   take only composition. `DESIGN.md` is a more specific and better-argued brand than any of the
   seven styles in `app-screens.md:246-253`, and the composition findings above are what is left
   once palette and type are kept. I also could not run the draw, and I will not pretend to a sheet
   I do not have.
2. **"The h1 is over 32px / the hero title is a landing-page title."** Declined, with the
   measurement. `discover.tsx:362` sets `webHeroTitle` at **38px**, against §9.1's "The h1 stays at
   18-32px" and `:1157`'s ban on "A landing-page title (over 32px)". I decline it because
   `DESIGN.md:151` makes a specific, reasoned case that Discover alone is page-shaped — *"the one
   place the app asks a question instead of answering one"* — and §9.1 is a median of 23 dashboards
   that have no such surface. The Library and For-you titles are `headlineSmall` (24px,
   `index.tsx:568`, `recommend.tsx:327`), dead on the study's median. The system is right and the
   rule is the wrong measure here.
3. **"No gradient grounds."** Declined, binding. `app-screens.md:1142` bans gradients on grounds
   outright, and both hero banners would fail it. `DESIGN.md:146-151` sanctions exactly four uses
   with a written argument for each, and `frontend-design` F14a has already shown that `DESIGN.md:
   310` — not the hero — is the stale line. I am not proposing anything against either hero. (The
   one gradient note I *do* make is finding 3, which is about an element sitting on a hero, not
   about the hero.)
4. **"Replace the floating labels with labels above the fields."** Declined, and worth stating
   because §8.1 names it directly: *"Label above the field, 14px at 500… **No floating labels** and
   no placeholder standing in for a label."* `app/onboarding/account.tsx:255-272` uses Paper
   `TextInput mode="outlined"` with a `label`, which is a Material 3 floating label. That rule is a
   house rule drawn from 23 **web** product screens; on React Native Paper the floating label *is*
   the text field, and replacing it means hand-rolling a label row on every form field across three
   platforms to satisfy a preference. Not worth it. Finding 9 raises the half of §8.1 that costs one
   line instead.
5. **"True neutral darks — the dark ground is warm brown, not #000/#111/#171719."** Declined.
   §9.3 says dark grounds are true neutrals and `:1150` bans "a navy or slate dark theme". The app's
   dark ground is a warm brown-black, which is the system's single most consistent decision
   (`DESIGN.md:121`, `:314`) applied to the second appearance exactly as it was to the first. §9.3's
   real target is navy and slate — cool casts that read as unconsidered — and a deliberately warm
   dark is the opposite failure mode, i.e. not one. Correct as shipped.
6. **"One clear progress figure / a single completion bar."** Declined, binding — `DESIGN.md:309`.
   Flagging it anyway because my chapter pulls hard toward it: §6.1's "How far to the target? A
   progress bar, both ends labelled, the fill the true ratio" is written for one bar, and §5's "The
   answer figure leads" wants a single headline number. Both would collapse the dual count. §6.1
   also carries the answer — *"Has it drifted from its target? One row per part… **never two
   stacked bars to compare**"* reads as an argument against the Meter until you notice it is about
   comparing a value to its own target, not about two independent backlogs. Two stacked tracks is
   correct here. **Do not propose a single bar, a percentage, or a ring.**
7. **"Add a KPI strip to the Library — series count, episodes watched, completion rate."**
   Declined before proposing. §5 is the most load-bearing section of my chapter and it would fit
   mechanically, but §5 also says "7 screens have no KPI row at all and put each headline number in
   the card that explains it, which is often better", and §13 bans "vanity figures" and growth
   metrics on a small account. This is a personal tracker, not a dashboard; the status filter column
   already carries every count that means anything, with its noun on each row, which is §3.2's rule
   satisfied.
8. **"Charts: the airing calendar, a genre distribution, a watch-rate line."** Declined. §6.1's
   table has a form for each, and every one of them would be a chart about a library of seven shows.
   §6.1's closing line is the rule: *"When there are only a few numbers, draw no chart: four screens
   skip it."* This app correctly draws none.
9. **"Entrance animations, staggered reveals, hover transitions on every card."** Declined, and my
   chapter bans it rather than merely permitting the decline: `app-screens.md:349-350` — *"App
   screens have no motion floor. Motion is feedback… Nothing on the screen performs an entrance."*
   The existing policy (hover wash on row pressables, a 0.92 opacity dip on cards, `DESIGN.md:233`)
   is exactly what §13 asks for. Same conclusion as `frontend-design` decline 5, reached
   independently.
10. **"Images, archival pictures, a picture floor of four to twelve."** Declined. That is the page
    run (`SKILL.md:267-273`) and it does not apply to an app screen at all. It is also already
    answered better than the rule asks: §2.3 says "cover art shows the cover", and every screen in
    this app is built out of the user's own cover art.
11. **"Rename the 'Track marks' chip."** Declined, explicitly and on the record.
    `src/theme/statusChipLabels.ts:16-30` documents that the label was user-tested, that
    "Automatic" was tried and failed comprehension, and that *"a design review the same day
    recommended it anyway… **'Automatic' is settled and must not be proposed again.**"* I read that
    before forming a view and I am not re-proposing it, nor any sibling of it. The open tension that
    file records — the chip is defended as deliberately unlike its neighbours, which is a different
    goal from the parallelism a reword would serve — is the user's to settle, and my finding 7
    deliberately leaves that row alone for the same reason.
12. **Everything in `.impeccable/critique/ignore.md`.** Not raised. Three I touched and
    deliberately did not claim: the hero's `heroMutedText` contrast (named as a caveat inside
    finding 5, not as a finding), the disabled button's contrast on the Account screen (finding 9
    claims only the missing explanation), and the segmented control's ARIA roles. Finding 3's claim
    is about a colour token choice on an un-themed surface and makes no conformance assertion.
13. **A full redesign, a new palette, a restructured information architecture.** Declined, same
    conclusion as `frontend-design` decline 10 and for a reason my own chapter supplies:
    `app-screens.md:208-211` — *"**Do not rebuild a studied screen.** When the product is of the
    same kind as a screen in the study, its arrangement is the trap… Take the structure from the
    product's own things instead."* This app already took its structure from its own things — the
    dual count, the status palette, the Title Font Rule. Rebuilding it to a dealt style would be
    swapping a real idea for a kit, which is the exact failure §2.3 was written to prevent.

---

## ui-ux-pro-max

*Wave B, second lens, running alone. Written against the 37 captures in `.design-review/capture/`,
the working tree they were taken from, and the vendored skill at
`nextlevelbuilder/ui-ux-pro-max-skill@56ea9cf1`. Every number below was either read off a source
literal, computed from a dependency's own source, or measured out of a capture with a pixel scan —
nothing is eyeballed off a screenshot and nothing is recalled.*

---

### 0. Which routes were closed to me, and what I did instead

My `SKILL.md` has exactly one documented way into its own catalogue — `scripts/search.py`, referenced
11 times, for `--design-system`, `--domain`, `--stack`, the three design dials, and `--persist`. No
executable was vendored, so **every one of those routes was closed**. What I did instead:

- **`--stack react-native`** → read `data/stacks/react-native.csv` **in full** (51 rules). This is the
  file `design_review.md:40-42` singles out as the reason to weigh this lens separately, and it is the
  spine of findings 2, 4, 7, 8 and 11.
- **`--domain ux` / `--domain web`** → read `references/quick-reference.md` in full (all 10 categories,
  119 rules) and `references/pro-rules.md` in full, including its canonical Pre-Delivery Checklist,
  which `SKILL.md`'s closing line makes mandatory before delivering native app UI. Rule ids cited
  below (`press-feedback`, `hover-vs-tap`, `dark-mode-pairing`, `autofill-support`,
  `fixed-element-offset`, `touch-target-size`) are verbatim from those two files.
- **`--design-system [--persist]`** → declined twice over: no script, and the brief forbids writing any
  file but this one. It would have written `design-system/<slug>/MASTER.md`. `DESIGN.md` already *is*
  that file and is better argued than anything a dealt system would have produced — see decline 1.
- **`--motion <n>`'s GSAP preset attachment** → the dial is script-only and GSAP is a DOM library.
  Declined on the stack, not on the missing script.
- **Deliberately not read**, because the bindings decline the whole page/marketing run this app is not:
  `google-fonts.csv` (747 KB), `phosphor-icons-upstream.json` (824 KB), `styles.csv`, `products.csv`,
  `colors.csv`, `charts.csv`, `landing.csv`. `SKILL.md` says to read the `data/` tree selectively and
  the 3.1 MB tree is mostly answers to questions this app does not ask.

Nothing from the vendored tree was executed and nothing was downloaded. Where I needed a measurement
the closed `inspect`-style route would have given me, I wrote my own pixel-scan against the captures
(scratchpad only) and state the method in the finding.

Two baselines I did **not** take, and say so: I did not run `npx jest` or `npx tsc` (the two lenses
before me did, both clean, and nothing I propose is a logic change), and I did not start the app.

---

### 1. Verdict

**This app is designed for the web register and *shipped* to the native one.** That is the single
sentence my lens exists to produce, and it is not the sentence either wave-A lens produced.

The two takes above me and the one beside me all reached "the system has drifted from its own
document, and the drift is in the wide-web register, the dark appearance, and the words." I agree with
every word of that and I verified a dozen of their anchors. But all three lenses read this app through
a browser — captures taken from `localhost:8081` in headless Chrome, measured in CSS pixels, reasoned
about in terms of canvas width and right edges. Four of the five vendored skills have no native rule
set at all. So the half of this product that runs on a phone has been reviewed four times by a web
lens and zero times by a native one.

What the native lens finds is a consistent shape, and it is not taste:

- **The app has no touch-press feedback.** 33 hand-rolled `Pressable`s across 15 files, **zero**
  `android_ripple`, **zero** `({ pressed })` style callbacks, zero `TouchableOpacity`. The entire
  interaction-feedback system is `useHover` (`src/hooks/useHover.ts:1-4`), which its own first line
  calls "Web-only… silent no-ops on native." `DESIGN.md:306` asserts native is covered by "Paper's
  built-in ripple/press-opacity" — true for Paper components, and the app's primary verb is not one.
  My rule set names this twice in its CRITICAL band: `press-feedback` and `hover-vs-tap` ("don't rely
  on hover alone"). This is the purest possible instance of the second.
- **Dark mode was never checked on a native navigator.** Four screens render a **pure `#FFFFFF`**
  header bar over a `#17130F` page. I measured it. No lens caught it because three of the four screens
  carrying it were not captured, and the one that was (`account__*__dark`) was read for its buttons.
- **The primary navigation's labels are clipped mid-glyph** in every phone capture, both themes.
- **There is no error boundary anywhere in the tree**, against `CLAUDE.md` guardrail #5's "Handle
  errors… without crashing; surface a retry."

Each of these is a few lines to fix, and none is a design decision anyone made. They are the places
where "code it cross-platform-correct, verify on Android" (`CLAUDE.md`'s stated method) had the first
half done and the second half not reach.

**What is genuinely good, in my terms rather than theirs.** The touch-target reasoning in this
codebase is better than most shipped apps: `[id].tsx:744-745`, `index.tsx:962-963` and
`SquareCheckbox.tsx:38-42` each identify a 44pt/48dp problem, name the platform minimum, and fix it in
a way that survives text scaling. `app.json:8` sets `userInterfaceStyle: "automatic"` — the one line
that makes the entire dark palette reachable on native, and the one most apps with a dark theme
forget. `expo-image` is used at all 13 cover sites with explicit dimensions and `contentFit`, so
`image-dimension` and CLS are already right. `keyboardType`, `autoCapitalize` and
`KeyboardAvoidingView` are present on the one screen with a form. `_layout.tsx:86-88`'s
`<StatusBar style="auto" />` is reasoned in a comment. The problem is never that these ideas are
absent; it is that each was applied at the site where it was noticed and not swept.

---

### 2. Agreement and disagreement with every take already in `design_review.md`

I have read all three in full, and the three capture-pass evidence items.

#### 2.0 The capture-pass evidence items

- **Item 1 ("Recommended" vs "For you").** Confirmed on screen — `recommend-catchup__1440__light.png`
  shows the sidebar's "For you" row, the "For you" headline and the "Recommended" segment in one
  frame. I defer to `frontend-design` F6 entirely; naming is their lens, not mine.
- **Item 2 (segmented control not exposed as tabs).** `ignore.md:22-23` covers ARIA role nesting. Not
  raised. One note for step 3: my `state-clarity` rule is about the *visual* distinctness of
  selected/pressed/disabled, which is `frontend-design` F5's claim, not this one. The two are separate
  and only F5 is in scope.
- **Item 3 (dead session token).** Routing/state correctness. Outside my lens. No view.

#### 2.1 `frontend-design`

**Verdict: agree, and my own verdict is a layer underneath theirs rather than a competing one.** Their
test is whether the decoration was decided; mine is whether the thing works under a thumb. Both come
back "the document is better than the implementation," which is the finding.

- **F1 (share page summed the halves).** Agree, enforcement not judgement, now fixed per the brief. On
  their lower-confidence secondary (`index.tsx:473`/`:572`, "7 entries watched") — agree it is inside
  the letter and outside the harm. Leave it.
- **F2 (phone Detail shows no active status chip).** Agree on the defect, decisive in the capture.
  **I side with `design-taste-frontend` against their primary fix** and prefer their own fallback
  (scroll the active chip into view; show the indicator), for the reason that lens gives plus one of
  mine: reordering `EDITABLE_STATUS_CHOICES` moves the *default* to position 1, which under my
  `standard-gestures`/`platform-adaptive` reading is a different control than the one the user has
  learned, while a scroll-into-view changes nothing about what the row means. See my finding 8, which
  is the same row on the neighbouring screen and should be fixed in the same sitting.
- **F3 (dark filter chip at 1.35:1 from its neighbours).** Agree, **for a third reason neither lens
  gave**: my `state-clarity` rule requires hover/pressed/**selected**/disabled to be visually distinct
  *within the component*, not against the page — which is precisely the error `useTheme.ts:46-47`
  makes when it reasons about `primaryDark` against the page. This is not a contrast-conformance claim,
  so `ignore.md` does not reach it. Their fix (scope the Deep Ink one-off to light; use
  `primary`/`onPrimary` in dark) is right, and `design-taste-frontend` is right that it collides with
  `ignore.md:44-46`'s `onPrimary` entry — in **dark**, `onPrimary` is `#17130F`
  (`src/theme/useTheme.ts:43`), not `#FFFFFF`, so the collision is actually already resolved in the
  dark palette and the fix is safe. I checked the token; that resolves the open question between them.
- **F4 (taste card copy instructs a disabled action).** Agree, same reason. My `empty-states` rule
  ("helpful message **and action** when no content") says the same thing.
- **F5 (`secondaryContainer` is unthemed MD3 lavender).** Agree, and **I have measured a second,
  larger instance from the sweep they recommended, which I am filing here rather than as a finding of
  my own because the sweep is theirs.** The Paper `Dialog` scrim is MD3's default `backdrop`. In
  `add-dialog__390__light.png` the Discover hero's coral `(246,115,110)` composites to `(168,88,88)`;
  solving for a flat overlay gives exactly `rgba(51,47,55,0.4)` — Paper's unthemed MD3 backdrop, a
  **cool purple-grey**, verified on all three channels (0.6·246+0.4·51 = 168; 0.6·115+0.4·47 = 88;
  0.6·110+0.4·55 = 88). `DESIGN.md:314` bans cool greys outright and `DESIGN.md:209` already decided
  this exact question for shadows ("on a warm ground a neutral-grey shadow reads as dirt"), choosing
  warm `#3A2A1C`. When a dialog is open the scrim is the **largest single colour field in the app**,
  and it is the one surface where the warm-neutral decision was never applied. The fix is one more
  line in the same `buildTheme` override list: `backdrop: 'rgba(58,42,28,0.4)'` — the shadow token at
  40%. This is their finding's sweep, with the arithmetic done.
- **F6 ("Recommended" names two controls).** Agree, same reason. "Best match" is right.
- **F7 (Catch up card repeats the title and truncates the answer).** Agree, same reason. Confirmed in
  `recommend-catchup__1440__light.png`: the card's second line reads "Mission: Yozakura Family …".
- **F8 (one card idea, three widths and two gutters).** Agree on the literals. **My finding 5 is the
  mechanism underneath it and should be settled first**, because widening `PosterTile` to 184 inside a
  `flexWrap` row makes the ragged edge worse, not better — `index.tsx:1022-1025` says so in the
  project's own voice.
- **F9 (nine ALL-CAPS eyebrows).** Agree. One addition from my `readable-font-size`/`letter-spacing`
  rules that lands in the same place `design-taste-frontend` lands from its own study: **do not
  preserve the 11px/11.5px sizes when the nine collapse into one component.** My §6 also says "respect
  default letter-spacing per platform; avoid tight tracking" — tracking out caps is the move that
  requires the caps, so both halves of their fix are one decision, not two.
- **F10 (`WATCHED_FORGOT` draws an empty 0/N meter).** Agree on the diagnosis and both halves of the
  fix, for the reason `design-taste-frontend` gives (an unknown printed as a zero). My
  `color-not-decorative-only` / `visual-hierarchy` rules add nothing the two of them have not said.
- **F11 (airing badge is Signal Green).** Agree. My `color-not-only` rule is the general form: the
  badge already carries the words "Currently airing", so it does not need the hue to mean anything —
  which is exactly why it can afford to give the hue back. `design-taste-frontend`'s split (fix the
  badge, keep "Mark all") is the right call and I endorse it.
- **F12 (three attributions on wide Detail).** Agree; counted, not judged.
- **F13 (the Add dialog never asks its question).** Agree. `input-labels` and `field-grouping` say the
  same. I verified in `add-dialog__390__light.png`: five bare radio rows under a synopsis, no group
  label. The rows themselves measure ~52dp pitch, which clears `touch-friendly-input` — so the fix is
  purely the label, nothing structural.
- **F14a (`DESIGN.md:146-150` vs `:310` on gradients).** Agree, and confirming out loud as the second
  lens to do so: **reading `:310` alone I would also have reported the Discover hero as a violation.**
  `:310` is the stale line. One-line correction, no app change. My finding 5 has a structurally
  identical case on a different pair of files (`index.tsx:1022-1025` vs `recommend.tsx:1081`), which is
  worth noting as a pattern rather than two accidents.
- **F14b (`error: palette.red` is the Dropped hue).** Agree. My `destructive-emphasis` rule *requires*
  danger-red on a destructive action, so the rule should record the exclusion rather than the app
  change colour. Their framing is correct.

**Their declines:** I re-propose none. Two notes.

- **Their decline 5 (no page-load reveals or entrance animations) — I agree with the conclusion and
  reject half of the reasoning, and the difference matters for the PRD.** "Entrance animations" and
  "press feedback" are not the same category and my rule set separates them: `excessive-motion`
  ("animate 1-2 key elements per view max") bans the first, while `press-feedback`, `scale-feedback`
  and `tap-feedback-speed` ("visual feedback within 100ms of tap") **require** the second. Their
  sentence "the app's existing motion policy — hover wash on row pressables, a 0.92 opacity dip on
  cards — is the right amount and is already consistent" is the one claim in their take I can show is
  false: both named behaviours are `useHover`-gated and neither exists on a phone. It is not
  consistent; it is absent on two of three platforms. That is my finding 2, and it is not an argument
  for adding motion — it is an argument that one already-specified behaviour reaches only one target.
- **Their decline 10 (no full redesign).** Agree, and `app-screens.md`-style reasoning aside, my own
  `SKILL.md` Step 2 would have had me generate a design system. I decline it in decline 1 below for the
  same reason they do.

**(a) Their Progress Meter follow-up — I agree with narrowing, I find their warrant unsound,
`design-taste-frontend`'s warrant sound, and I have a third that is stronger than either.**

Asked to rule between the two warrants, I rule for `design-taste-frontend`'s, and I can make its
objection sharper than that lens made it.

`frontend-design`'s decisive argument is that the empty track at 1.33:1 is "too quiet to read as a
baseline," so it pays a mark's cost without buying the comparison. `design-taste-frontend` objected
that this invites the counter-fix (darken Track Sand) that nobody wants. **The objection is stronger
than "nobody wants it": darkening Track Sand is arithmetically self-defeating.** `DESIGN.md:130`
records that Track Sand was chosen by *maximising fill-against-track* contrast — "Track Sand gives
1.77:1 under Sky Blue and 1.70:1 under Signal Green, against 1.59:1/1.52:1 if Pale Sand were reused,"
with white named as the 2.65:1 ceiling. Every step darker therefore **reduces** the one ratio the
component exists to show, to buy a ratio against the page the component was explicitly told not to
optimise. So the contrast warrant does not merely invite a bad counter-fix; it invites a counter-fix
the sign-off already priced and rejected, and a PRD built on it would be arguing against
`DESIGN.md:130` without saying so.

`design-taste-frontend`'s §7.9 warrant — a full-weight status-hue bar on every row of a list is the
wrong half of a two-way choice; thin-and-grey-everywhere or full-weight-where-it-speaks — survives
that objection and does not touch the token. **Use that one.**

**My third warrant, which I think is the strongest of the three and is drawn from the app's own
written decisions rather than from any study:** `DESIGN.md:294` states that the Meter "says nothing to
a screen reader. Every surface that draws it already spells the same counts into the text next to it,"
and `src/components/ProgressMeter.tsx:46-47` implements that with `accessibilityElementsHidden` +
`importantForAccessibility="no-hide-descendants"`. **The system has already certified, in writing and
in code, that on every row the meter is fully redundant with the sentence beside it.** That is true for
one whole class of user by design. The narrowing question is therefore not "is the mark loud enough"
but "is there any row where the redundancy claim is false" — and `src/domain/progressMeter.ts` answers
it: the label counts the consecutive run from season 1 while the track draws the plain tally, so a show
with seasons 1 and 3 watched reads "Watched 1/3 seasons" beside a two-thirds-full bar. That divergence
can only arise on a part-way-through series. **`frontend-design`'s predicate is exactly the set where
the system's own redundancy claim stops holding**, which is a tighter fit than either lens claimed and
needs neither a contrast number nor a borrowed median.

Three confirmations in their favour, and one addition:

- Their second clause (a series that draws, draws *every* half) is load-bearing; a per-half rule
  deletes the 5/5-seasons + 0/3-films case, which is the flagship.
- Their `DESIGN.md:309` reading — a gate is not a surface — is correct and I would defend it.
- Their measurement that the phone row loses zero height is consistent with `library__390__light.png`;
  the row pitch is cover-driven.
- **Addition, measured.** In `library__390__light.png` the three dead tracks (Black Clover, Gintama,
  Magical Girl Raising Project) render as a continuous beige rule roughly 460px wide inside a 684px
  card, sitting as the card's last element. At that width and weight it reads as a divider under the
  title block, not as an empty channel — which is `design-taste-frontend`'s "a mark that is not read as
  a mark becomes a divider," confirmed from a second capture and a second lens. It also means the
  narrowed rule *removes a rule the card did not ask for*, which is a visual gain on top of the
  information one.

**(b) The wide-register claim — I agree with every observation and I dispute the diagnosis, which
matters because the diagnosis names the fix.**

`design-taste-frontend` says it four times: phone-shaped blocks at desktop width leave space that
reads as unfinished. I verified two of the four directly (the Catch up band in
`recommend-catchup__1440__light.png` — a bordered, tinted, gradient-topped frame spanning the full
~1,158px canvas around one 178px card; and Discover's horizontal rows). The observations are right.

**But "phone-shaped blocks" is a web diagnosis and it does not fit two of the four cases.** The share
page's `MAX_WIDTH = 1180` is a *cap*, not a phone block — it is too wide, which is the opposite
failure, and their fix (drop it to ~900) is right for a line-measure reason, not a block-shape one.
The Series Detail hero's dead column is an *unfilled slot*, not a phone block — the component was
built with the slot and the screen stopped passing it. Only two of the four are about block sizing.

**And for those two, the precise mechanism is one this stack has and the web does not.** React Native
has no CSS Grid — `DESIGN.md:189` says so ("React Native has no native CSS grid, so this is
approximated via flex-wrap"). There are exactly two ways to build a wide grid here: `flexWrap` with a
fixed card width, or measure the container with `onLayout` and compute `numColumns`. **The app uses
both, and the surfaces with ragged edges are precisely the ones using the first.** The Library — the
one wide grid no lens convicted — uses the second, and `index.tsx:1022-1025` records that it moved
*away* from `flexWrap` deliberately. That is my finding 5, and it converts four scattered
"space reads as unfinished" observations into one mechanical cause with a solved precedent 1,000 lines
away in the same file.

So: **agree with the symptom, four times out of four; dispute the diagnosis on two of the four; and
the fix for the other two is already written in this repo.**

One correction to that lens's verdict while I am here, since it is a factual claim about this app and
it is wrong. Its verdict says the chapter's tells are "almost entirely absent… no 'Welcome back 👋'."
`src/components/web/WebSidebar.tsx:53` renders `` `Welcome ${name}` `` or `'Welcome back'`, and
`recommend-catchup__1440__light.png` shows the sidebar reading **"Welcome Guest"** in the frame that
lens measured for its finding 4. It is reasoned about at `:47-50` and is a deliberate choice, so I am
not raising it as a finding — but the verdict should not claim it is absent, and the user may want to
look at it now that it has been named. ("Welcome Guest", without a comma, also reads as a verb phrase
rather than a greeting.)

#### 2.2 `vercel-react-best-practices`

Their lens prices a render and a byte; mine prices a thumb. The overlap is small but real and I have a
view on four things rather than deferring wholesale.

- **Finding 1 (fonts) — agree on the diagnosis, and on their fourth sub-step I side with them against
  `design-taste-frontend`.** That lens argued the blocking gate must stay because a first paint in the
  fallback face "landed on the default look." My rule set is explicit the other way, twice:
  `font-loading` — "Use font-display: swap/optional to avoid invisible text (**FOIT**); reserve space
  to reduce layout shift" — and `progressive-loading` — "skeleton screens / shimmer instead of long
  blocking spinners for >1s operations." `app/_layout.tsx:73-79` is FOIT taken to its limit: not
  invisible text, an invisible *application*, behind ~23.8 MB on web. The design-taste objection is
  about what the finished screen looks like; the rule is about what the first 1,500ms looks like, and
  those are not in conflict. **The compromise that lens proposed is the right shape** — block on the
  title face, swap the rest — and it is the one I would put in the PRD, with the note that on native
  `useFonts` is all-or-nothing per call, so "split the gate" means two `useFonts` calls, not a flag.
  Their first three sub-steps I support without reservation.
- **Finding 4 (wide-web grids render every card eagerly) — agree, and my finding 5 is the layout
  half of the same component.** If those two grids are converted to `FlatList` + `numColumns` for their
  reason, they get my fix for free, because `numColumns` *is* the measured-columns primitive. **These
  are one change, not two**, and that is worth saying plainly in the reconciliation: the performance
  fix and the layout fix are the same edit.
- **Finding 5 (React Compiler) — one native caveat they could not check and I can.** They flag it as
  needing a real Android run. I add the specific risk: `app/_layout.tsx:33-45` hand-manages a Paper
  icon callback and a hoisted context value with a 10-line comment about a hook-call crash, and
  `src/theme/useTheme.ts`'s `makeStyles` pattern builds `StyleSheet` objects inside hooks. Neither is
  wrong, both are the kind of shape a compiler pass changes the identity semantics of, and a
  `StyleSheet.create` whose identity changes is my `rendering`/`main-thread-budget` concern on a list
  over a whole library. **Still recommend (b), still needs the device run they asked for** — I am
  naming where to look during it.
- **Findings 2, 3, 6, 7, 8, 9, 10, 11, 12** — cache policy, session plumbing, refetch cadence,
  serialization and comment accuracy. No view; outside my lens. One note for step 3: if their Finding 9
  (`removeClippedSubviews` on the phone Library list) lands, it interacts with my finding 2 — on
  Android `removeClippedSubviews` detaches native views, and press feedback implemented as a style
  callback is unaffected while `android_ripple` on a detached-then-reattached view is the one form that
  has historically been flaky. **Prefer the style-callback form**, which is also what matches
  `DESIGN.md:306`'s existing 0.92 dip.
- **Their decline of `rendering-content-visibility` in its CSS form** — correct, and correct for my
  reason too: there is no DOM on two of three targets.
- **Their observation outside their lens** (`s/[slug].tsx:236-238`) is `frontend-design` F1 and is
  fixed. Closed.

---

### 3. Findings

Ordered most-important first. Every anchor was opened; no line number is inferred. Findings an earlier
lens made are theirs and are handled in §2 — nothing below duplicates one.

---

#### 1. Four screens render a pure-white native header bar in dark mode

- **Anchor:** `app/_layout.tsx:89` (`<Stack screenOptions={{ headerTitleAlign: 'center' }}>` — the
  whole of the screen options), and the four screens it leaves `headerShown` on: `:100`
  (`onboarding/account`, title "Account"), `:101` (`onboarding/privacy`, "Your data"), `:107`
  (`onboarding/new-shows`), `:112` (`reconcile`, "Unfinished shows"). Captures:
  `account__390__dark.png`, `account__1440__dark.png`.
- **Verified how:** sampled the captures. `account__390__dark`: header background **`(255,255,255)`**,
  page background `(23,19,15)`. `account__1440__dark`: identical. The light capture is `(255,255,255)`
  too — i.e. the header does not change between appearances at all. Then grepped `app/` and `src/` for
  `ThemeProvider`, `DarkTheme`, `headerStyle`, `headerTintColor`, `headerTitleStyle` and
  `@react-navigation/native`: **zero hits for every one of them.** So nothing in the app ever hands the
  navigator a theme, and React Navigation falls back to its built-in light `DefaultTheme` regardless of
  `useColorScheme()`. `PaperProvider` (`_layout.tsx:85`) themes Paper's components; it does not reach
  the navigator's chrome.
- **Confidence: high.** Measured in two captures, and the absence of every possible override is a grep
  with no hits rather than a judgement.
- **Severity: HIGH.** My rule set's `dark-mode-pairing` ("design light/dark variants together") and
  `color-semantic` ("semantic color tokens… not raw per-screen values"), plus the Pre-Delivery
  Checklist line "**Both themes are tested before delivery (not inferred from a single theme)**." The
  app has a fully-reasoned 15-token dark palette (`src/theme/useTheme.ts:38-63`) with a written
  rationale for every single value, and the one surface nobody wrote is the one Expo Router draws for
  you. It is the first thing on four screens, including the account screen, which is where a guest
  converts.
- **Change:** one object, no new dependency. In `RootLayout`, add `const colors = useThemeColors()` (the
  file already imports it at `:18` and uses it nowhere) and extend `:89` to
  `screenOptions={{ headerTitleAlign: 'center', headerStyle: { backgroundColor: colors.surface },
  headerTintColor: colors.textPrimary, headerTitleStyle: { fontFamily: fontFamilies.bodyBold },
  headerShadowVisible: false }}`. `colors.surface` is `#FFFFFF` in light (so light is byte-identical to
  today) and `#221C16` in dark. The `headerTitleStyle` is a second, smaller win: the four header titles
  are currently the only screen-level text in the app set in the system font rather than in
  `DESIGN.md`'s Typography hierarchy. **The user's check:** open Account with the OS in dark mode — the
  bar behind "Account" should be the same warm near-black as the page below it, and light mode should
  look exactly as it does now.

---

#### 2. The app has no touch-press feedback at all: 33 `Pressable`s, zero ripples, zero pressed styles — the whole feedback system is `useHover`, a documented native no-op

- **Anchor:** `src/hooks/useHover.ts:1-4` (the comment that concedes it) and `DESIGN.md:233`, `:306`.
  The highest-value sites: `app/(tabs)/index.tsx:781-786` (the Library row — the home screen's primary
  target), `app/series/[id].tsx:703-708` (the entry tick row — `DESIGN.md:264` calls ticking "the app's
  primary verb… the thing a reconcile pass does hundreds of times"), `:814-820` (the arc rows),
  `app/(tabs)/index.tsx:326`, `:341`, `:354`, `:371`, `:387` (the five overflow-menu rows, which carry
  Push to MAL, Share and Account), `src/components/PosterTile.tsx`, `src/components/EntryPicker.tsx`,
  `src/components/ReconcileBanner.tsx`, `app/reconcile.tsx`.
- **Verified how:** `grep -rn "android_ripple" app src` → **0 hits**. `grep -rn "({ pressed })" app src`
  → **0 hits**. `grep -rn "TouchableOpacity" app src` → **0 hits**. `grep -rc "<Pressable" app src
  --include=*.tsx` → **33 across 15 files**. Read the two most important call sites in full:
  `index.tsx:781-789` passes `style={styles.card}` — a static object, not a function — and
  `[id].tsx:703-708` passes `style={styles.entryToggle}`, likewise. React Native's `Pressable` has **no
  default visual feedback**; feedback requires a function `style`, `android_ripple`, or a
  feedback-providing child. None of the 33 has one. The only mechanism is `useHover`, whose own first
  line reads "Web-only 'is the pointer over this element' state… silent no-ops on native, where touch
  has no hover."
- **The tick row is the sharp case, and it is sharp for a reason nothing else is.** Tapping a Library
  row at least pushes a screen, so there is *eventual* feedback. Ticking an episode navigates nowhere:
  the only response is the checkbox colour changing after an optimistic write lands. Between the
  finger landing and that repaint, the app is indistinguishable from one that did not receive the tap —
  on the control `DESIGN.md:264` identifies as the one used hundreds of times in a row.
- **Confidence: high** on every fact (four greps with zero hits, two call sites read in full, and
  `Pressable`'s documented no-default-feedback behaviour). **Medium** on the perceived severity, which I
  cannot measure without a device — the brief forbids an emulator and I am not claiming a millisecond.
- **Severity: HIGH.** My rule set names this three times across two CRITICAL categories and one HIGH:
  `press-feedback` ("visual feedback on press (ripple/highlight)"), **`hover-vs-tap` ("don't rely on
  hover alone")** — this app is the textbook instance — and `tap-feedback-speed` ("provide visual
  feedback within 100ms of tap"). `references/pro-rules.md`'s Interaction table opens with it: "Tap
  feedback — provide clear pressed feedback (ripple/opacity/elevation) within 80-150ms / Don't: no
  visual response on tap." And the Pre-Delivery Checklist's Interaction section leads with "All
  tappable elements provide clear pressed feedback."
- **This is drift from the document, not a missing decision.** `DESIGN.md:306` already states the
  required behaviour — "**Do** give new interactive elements visible feedback on interaction — the
  Hover Wash background for row-shaped pressables, a 0.92 opacity dip for poster/grid cards, Paper's
  built-in ripple/press-opacity on native." The third clause is true only of Paper components (`Chip`,
  `Button`, `IconButton`, `RadioButton.Item` — all of which use `TouchableRipple` and are fine). None
  of the 33 is one. The document asserts a native story the implementation does not have.
- **Change — small, and it reuses tokens that already exist rather than inventing any.** Extend
  `useHover` into a `usePressFeedback` that returns the existing hover handlers *plus* a `style`
  function, and apply the treatment `DESIGN.md:233` already specifies, one platform over:
  row-shaped pressables take `colors.hoverWash` on `pressed`; poster/grid cards take `opacity: 0.92`.
  Both values are already in the palette and already signed off for this exact role, so **no new token,
  no new rule in `DESIGN.md`, and light/dark are both already covered** (`hoverWash` has a dark value
  at `useTheme.ts:56`). `style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}` at
  each site. My `scale-feedback` rule would also accept a 0.97 scale, but opacity is what this system
  already chose and consistency beats the alternative. **Flagged as needing sign-off** only because it
  touches a documented interaction rule — but it *implements* that rule rather than changing it, so I
  read it as a fix, not a design change. **The user's check:** on the Android device, press and hold a
  Library row and an episode row — each should visibly change before the finger lifts.

---

#### 3. The bottom tab bar's three labels are clipped mid-glyph on every phone screen, in both themes

- **Anchor:** `app/(tabs)/_layout.tsx:47` (`tabBarLabelStyle: { fontFamily:
  fontFamilies.bodySemiBold, fontSize: 11 }`), against
  `node_modules/expo-router/build/react-navigation/bottom-tabs/views/BottomTabItem.js:176-178`
  (`labelBeneath: { fontSize: 10 }` — size only, no `lineHeight`) and
  `.../BottomTabBar.js:47` (`TABBAR_HEIGHT_UIKIT = 49`). Captures: `library__390__light.png`,
  `library__390__dark.png`, `discover__390__light.png`, `recommend-foryou__390__light.png`,
  `recommend-catchup__390__light.png`.
- **Verified how:** pixel-scanned `library__390__light.png` (780×1688 at 2× DPR). The bar's top
  hairline is at y 1590-1591 and its surface runs 1592-1687 — **96 device px = 48 CSS px**, matching
  `TABBAR_HEIGHT_UIKIT = 49` less the border. Scanning the "Library" label's column band (x 60-220) for
  non-background ink: ink runs y 1663 → **1677** and then stops, with 10 device px of clean surface
  below it to the frame edge. A complete 11px line box cannot end there. Cropped the region 1:1 and
  read it: the bottom third of every glyph in "Library", "Discover" and "For you" is cut — the
  descender of "y" is gone in two of the three words. Repeated against `library__390__dark.png`:
  identical. Checked the other three phone tab captures: same bar geometry.
- **The likely cause, stated as likely.** React Navigation's own default is `fontSize: 10` with no
  `lineHeight`, sized so the glyph box fits the item's slot inside a 49pt bar. `_layout.tsx:47`
  raises the size 10%→11 **and** swaps in Plus Jakarta Sans SemiBold, whose line box is taller than the
  system face at the same size, without giving the label a matching `lineHeight`. The overflow is then
  clipped by the item container. I can prove the clipping and the override; I cannot prove the causal
  chain without running it, and I say so.
- **Confidence: high** on the defect (measured in two themes, visible at 1:1, present in all four phone
  tab captures). **Medium** on the mechanism.
- **Severity: HIGH.** This is the app's primary navigation — three words, three clipped, on every
  phone screen, in both appearances, from first launch. My `bottom-nav-limit` rule explicitly requires
  "labels **with** icons", `truncation-strategy` says prefer wrapping to truncation and never silent
  clipping, and `dynamic-type` warns against "truncation as text grows" — this one truncates at the
  *default* text size, so every step of Dynamic Type makes it worse. It is also the single most-seen
  pixel defect in the entire capture set and no lens caught it, which I think is because a 1:1 crop is
  the only way to see it.
- **Change:** give the label an explicit line box, so it no longer depends on the face's intrinsic
  metrics: `tabBarLabelStyle: { fontFamily: fontFamilies.bodySemiBold, fontSize: 11, lineHeight: 14 }`.
  If that still clips on device, the next step is an explicit `tabBarStyle.height` — but note
  `getTabBarHeight` (`BottomTabBar.js:100-112`) returns a literal `height` **verbatim and drops
  `insets.bottom`**, so a hardcoded height would break the safe area on every phone with a home
  indicator. Fix the line box, not the bar. **The user's check:** on the Android device and at 390px on
  web, the descender of the "y" in "Library" and "For you" must be fully drawn.

---

#### 4. There is no error boundary anywhere, so a single render error unmounts the whole app

- **Anchor:** `app/_layout.tsx` (the root layout, which wraps every screen and declares no boundary);
  `grep -rn "ErrorBoundary\|componentDidCatch" app src` → **0 hits**.
- **Verified how:** grepped `app/` and `src/` for `ErrorBoundary`, `componentDidCatch` and
  `ErrorUtils` — nothing, including the `export function ErrorBoundary` convention Expo Router
  supports per route file. Read `app/_layout.tsx` end to end: it handles exactly two failure modes,
  unconfigured Supabase (`:62-71`) and font load (`:73-79`), both with a bare early return. Nothing
  catches a render throw from any screen beneath it.
- **Confidence: high** — this is an absence proved by grep over the two directories the brief scopes me
  to, plus a full read of the one file that would carry it.
- **Severity: HIGH.** My RN rule set rates it HIGH verbatim (rule 41: "Use an error boundary for
  rendering failures… Don't: let a render error unmount the whole app"), and **`CLAUDE.md` guardrail
  #5 asks for exactly this in the app's own words**: "The API is unsupported and can change or be
  revoked at any time. Handle errors, empty responses, and expired tokens without crashing; surface a
  retry." Every repository path is defended — optimistic rollback, best-effort batches, graceful empty
  states — and then a single malformed row reaching a render body takes the whole tree. On web that is
  a blank page; on a native release build it is an app that closes.
- **The concrete exposure is not hypothetical.** `src/domain/` is pure and tested, but the screens
  read fields the domain does not guarantee: `app/series/[id].tsx:683` and `app/series/preview.tsx:287`
  interpolate `entry.episodeCount` (`design-taste-frontend` finding 6 shows it arriving as a bare
  `0` from `?? 0`), `app/(tabs)/recommend.tsx` parses a JSON route param (`vercel` finding 11), and
  `app/s/[slug].tsx` renders a payload from an Edge Function to a visitor who has no session, no app
  around the page, and no way to retry other than reloading.
- **Change:** two boundaries, both small. (a) A root one in `app/_layout.tsx` wrapping the `<Stack>`,
  rendering a plain Warm Paper screen with the failure and one "Try again" button that resets its own
  state — which is guardrail #5's "surface a retry", and `DESIGN.md` already has the components for it.
  (b) One on `app/s/[slug].tsx` specifically, since that route has a different audience and a different
  correct message ("This list couldn't be loaded"). Expo Router's per-route `ErrorBoundary` export is
  the cheapest form of (b). **The user's check:** temporarily `throw` inside a Library row's render and
  confirm the app shows the retry screen rather than going blank.

---

#### 5. Two of the three wide grids use `flexWrap` — the primitive this codebase already decided against, in writing, for a wide grid

- **Anchor:** `app/(tabs)/recommend.tsx:1081` (`webCardGrid: { flexDirection: 'row', flexWrap:
  'wrap', gap: 16 }`), used at `:777` (wide Catch up) and `:817` (wide For you). Against
  `app/(tabs)/index.tsx:1022-1025` (the comment ruling against it), `:1026` (`webGridRow`, no wrap),
  `:142-151` (`gridColumns`, the measured-columns arithmetic) and `:1033` (`gridCardFlexible`). Third
  surface: `app/(tabs)/discover.tsx:231-240`, a `horizontal` `FlatList` with no wide branch at all.
  Captures: `recommend-catchup__1440__light.png`, `recommend-foryou__1440__light.png`,
  `discover__1440__light.png`, against `library__1440__light.png`.
- **Verified how:** read all four declarations. `index.tsx:1022-1025` is the project ruling, in its own
  voice: *"Deliberately **not** flexWrap. It used to be, and that is what let a column count one too
  high render as a plausible-looking ragged grid — six cards, then a seventh alone on a line of its own
  — rather than as something obviously wrong."* `:138-151` then computes `gridColumns` from a measured
  `gridWidth`, with its own comment calling it "the same arithmetic a `repeat(auto-fill,
  minmax(184px,1fr))` grid would do, since FlatList only takes a fixed `numColumns`." That is the
  correct React Native answer and it exists, once, on one of three wide surfaces.
- **Why this is the mechanism and not a restatement.** React Native has no CSS Grid — `DESIGN.md:189`
  says so. `flexWrap` with a fixed card width cannot produce a flush right edge at an arbitrary canvas
  width; it produces exactly the artefacts `design-taste-frontend` measured on the two surfaces that
  use it, and the Library, which does not use it, is the one wide surface that lens did not convict.
  **The correlation is complete across all three.** A web lens reaches for "make the grid fit the
  canvas," which on this stack is not a property you set — it is an `onLayout` measurement, and the
  codebase already has it.
- **Confidence: high.** Four literals, a written ruling, and three captures that match it.
- **Severity: MEDIUM-HIGH.** Not because any single frame is unusable, but because it is one decision
  made once and not swept, and it is the common cause under `frontend-design` F8, `design-taste-
  frontend` findings 2 and 4, and `vercel` finding 4. Fixing the primitive makes four findings into one
  edit.
- **Change:** move `WebForYouSections` and `WebCatchUpSections` to the Library's shape —
  `onLayout`-measured width → `gridColumns` → `FlatList numColumns` with `gridCardFlexible`-style
  shrinkable cards. **This is literally the same edit `vercel` finding 4 asks for**, since `numColumns`
  is both the virtualization primitive and the measured-columns primitive; do them once. Discover's
  `SectionRow` (`discover.tsx:231-240`) takes the same treatment on `isWideWeb`, which is
  `design-taste-frontend` finding 2. **Read `index.tsx:1022-1026` before porting** — it names the
  failure mode the naive version produces. `frontend-design` F8's 184px width should land in the same
  sitting, because in a wrapping row a wider card makes the ragged edge worse and in a measured row it
  does not.

---

#### 6. The password field cannot be filled or saved by a password manager, on the one screen that has one

- **Anchor:** `app/onboarding/account.tsx:265-272` (the guest-conversion branch) and `:371-376` (the
  signed-out branch) — both `<TextInput … secureTextEntry autoCapitalize="none" />` with no
  `autoComplete`, no `textContentType`, and no visibility toggle. Against `:260-262` and `:365-367`,
  where the **email** field directly above correctly carries `autoComplete="email"`,
  `keyboardType="email-address"` and `autoCapitalize="none"`. Capture: `account__390__dark.png`.
- **Verified how:** grepped every `keyboardType|autoComplete|textContentType|secureTextEntry|
  autoCapitalize` in `app/` and `src/` — ten hits, all in this one file, and the two `secureTextEntry`
  lines are the only input props on either password field. Read both branches in full.
- **Confidence: high** — this is read, not judged.
- **Severity: MEDIUM.** It appears in three separate places in my rule set, one of them CRITICAL:
  §1 `accessible-authentication` ("**Allow password managers and paste**; provide a non-cognitive
  authentication path", WCAG 2.2 AA — and this is a *mechanism* failure, not a contrast one, so
  `ignore.md`'s scope does not reach it), §8 `autofill-support` ("Use autocomplete / textContentType
  attributes so the system can autofill"), and §8 `password-toggle` ("Provide show/hide toggle for
  password fields"). Without `autoComplete`, Android's autofill service and iOS's Keychain will not
  reliably offer to fill *or to save* the password — so a guest who converts has no stored credential
  for the account they just created, on an app whose own copy (`:293-296`) warns that a guest list
  "can't be reached again". The one path that makes a list permanent ends with a password the device
  did not record.
- **Change:** on both password fields, add `autoComplete="password"` and
  `textContentType="password"`, and a visibility toggle via Paper's own slot:
  `right={<TextInput.Icon icon={show ? 'eye-off' : 'eye'} onPress={() => setShow(s => !s)} />}` with
  `secureTextEntry={!show}`. Four lines each. **One thing for the user to settle:** one field serves
  both "Create account" and "Log in to an existing account", so the precise values would be
  `new-password` and `current-password` respectively and the field cannot be both. `"password"` is the
  correct generic answer and is what I propose; splitting the two paths into separate forms would be a
  bigger change than this finding is worth.

---

#### 7. Seven `IconButton`s render at 40×40 — under both platform minima — while this codebase's own 48×48 fix exists and is applied to three others

- **Anchor, the seven:** `app/(tabs)/index.tsx:475` and `:576` (the Library overflow menu, both
  registers), `app/(tabs)/recommend.tsx:338` (refresh), `app/series/preview.tsx:195` (back),
  `app/series/[id].tsx:639` (the hero action — rendered three times, for the heart, the bin and the
  close ×). The fix that exists: `app/series/[id].tsx:922`
  (`iconButtonTarget: { width: 48, height: 48, margin: 0 }`), applied at `:736`, `:746` and `:802`,
  with the reason written at `:744-745`. Captures: `series-detail__390__light.png` (the hero row),
  `library__390__light.png` (the overflow menu).
- **Verified how:** computed, not estimated. Paper 5.15.3's `IconButton` sizes its container as
  `buttonSize = size + 2 * PADDING` (`node_modules/react-native-paper/lib/commonjs/components/
  IconButton/IconButton.js:81`, with `PADDING = 8` at `:20`) and applies it as explicit `width`/`height`
  at `:96-97`. Paper's default `size` is 24, so an `IconButton` with no `size` and no `style` is
  **40×40**. Each of the seven passes neither. The three that *do* pass `style={styles.iconButtonTarget}`
  are overridden to 48×48; `[id].tsx:744-745` states the arithmetic correctly — "Paper sizes an
  IconButton's container from its icon, which at 22 lands well under the 44pt/48dp minimum."
- **Confidence: high** on the 40×40 (library source arithmetic). **Medium** on the adjacency figure
  below, which is read off a capture.
- **Severity: MEDIUM**, and in scope: `ignore.md:36-39` keeps touch targets explicitly **not** ignored
  — "A ~32dp status chip is a mis-tap for an average thumb, not only an assistive-technology concern."
  My `touch-target-size` rule (CRITICAL category) is 44×44pt / 48×48dp, and `pro-rules.md` repeats it
  in two tables. 40 misses iOS by 4pt and Android by 8dp.
- **The hero row is the one that matters.** In `series-detail__390__light.png` the heart, the bin and
  the × sit in one row with centres roughly 52dp apart — so three 40dp targets with ~12dp between them,
  which clears `touch-spacing`'s 8dp but means a 4-8dp miss on the bin lands on the heart or the close.
  **One of those three deletes a show.** `no-precision-required` ("avoid requiring pixel-perfect taps")
  and `safe-area-awareness` ("keep primary touch targets away from… screen edges") both apply: the ×
  is the right-most and is ~16dp from the screen edge.
- **Change:** `style={styles.iconButtonTarget}` on all seven, which is the fix already written at
  `[id].tsx:922`. For the four outside that file, lift the three-line style into the theme next to the
  radius scale so there is one declaration rather than four copies — `DESIGN.md`'s Scale-First Rule is
  the same instinct one component over. Nothing about the drawn glyph changes; only the container does.
  **The user's check:** on the device, tap 4-5mm below the bin icon on Series Detail — it should delete
  nothing today and should open the delete confirmation after.

---

#### 8. The Preview screen's status chips are 34dp where the identical control on Series Detail is 44dp — one style property apart

- **Anchor:** `app/series/preview.tsx:325` (`statusChipRow: { … minHeight: 34 }`) and **`:324`**
  (`statusChipRowContent: { … alignItems: 'center' }`), against `app/series/[id].tsx:888`
  (`statusChipRow: { … minHeight: 44 }`) and `:890` (`statusChipRowContent` — **no `alignItems`**),
  with the reason at `[id].tsx:886-887`. Capture: `series-detail__390__light.png`.
- **Verified how:** measured the Detail chip in the capture with a column scan at x=95
  (780×1688, 2× DPR): the chip's top border occupies y 480-481 and its bottom border y 566-567, so the
  chip spans y 480→567 = **88 device px = 44 dp**, exactly what `[id].tsx:888` asks for. The mechanism
  is the cross-axis stretch: `[id].tsx:890` sets no `alignItems`, so the chips stretch to the row's
  `minHeight: 44`. `preview.tsx:324` sets `alignItems: 'center'`, which cancels the stretch, so the
  chips there fall back to their intrinsic Paper MD3 height — `md3LabelText.marginVertical: 6` plus a
  20px line box plus two 1px borders = **34dp**, which is the exact number `[id].tsx:886` names as the
  thing that was wrong ("44 rather than 34 — these chips… were below both platforms' minimum touch
  target").
- **Confidence: high.** The Detail figure is measured; the Preview figure is Paper's own arithmetic and
  matches the number the Detail comment quotes for the pre-fix state.
- **Severity: MEDIUM**, same scope note as finding 7 — `ignore.md` keeps touch targets in review.
  Preview is the screen reached from a Catch up or a For-you card, so these five chips are how a show
  gets added to the library from the recommendation surface; it is not a corner.
- **Change:** `preview.tsx:325` → `minHeight: 44`, and **delete `alignItems: 'center'` from `:324`** —
  without the second edit the first does nothing, which is the trap worth naming, since the Detail
  screen's identical `minHeight` only works because that line is absent there. **It also corrects a
  second drift at no cost:** `ignore.md:37-39` records a belief that `[id].tsx`'s comment "claims this
  was fixed to 44 while the `minHeight` sits on the parent `ScrollView` instead of the chip." **That
  premise is false as of this build** — I measured the chip at 44dp, and the stretch is what delivers
  it. The Detail screen is correct; Preview is the one that is not. Worth correcting in `ignore.md` so
  the next review does not spend a slot re-deriving it.

---

#### 9. The bottom safe-area inset is paid twice on native: once by the root layout, again by the tab bar

- **Anchor:** `app/_layout.tsx:84` (`<SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left',
  'right']}>`, wrapping the whole `Stack`) against
  `node_modules/expo-router/build/react-navigation/bottom-tabs/views/BottomTabBar.js:107-111`
  (`return TABBAR_HEIGHT_UIKIT + inset`) and `:252` (`paddingBottom: tabBarPosition === 'bottom' ?
  insets.bottom : 0`), with the insets source at `.../BottomTabView.js:154-162`
  (`SafeAreaInsetsContext.Consumer`).
- **Verified how:** read `react-native-safe-area-context`'s `SafeAreaView.js` (v5.7) end to end — it is
  a pure native padding view (`NativeSafeAreaView` with an `edges` map) and **does not re-provide a
  reduced `SafeAreaInsetsContext` to its children**. So the tab bar's `SafeAreaInsetsContext.Consumer`
  still reads the full window bottom inset, after the root `SafeAreaView` has already padded that same
  inset away. The bar then sets its height to `49 + insets.bottom` *and* its own
  `paddingBottom: insets.bottom`. On a device with a 34pt home indicator that composes to: the bar's
  surface ends 34pt above the screen edge, with 34pt of surface inside the bar below the labels and 34pt
  of Warm Paper visible beneath the bar.
- **Confidence: medium.** Every line is read and the composition follows, but **insets are 0 on web, so
  no capture shows it and I could not run a device.** I am flagging this for a device check rather than
  asserting a defect — it is the one finding here whose symptom I have not seen.
- **Severity: MEDIUM.** `fixed-element-offset` ("fixed navbar/bottom bar must reserve safe padding for
  underlying content"), `safe-area-awareness`, and the Pre-Delivery Checklist's "Safe areas are
  respected for headers, tab bars, and bottom CTA bars." Worth raising even at medium confidence
  because the structural half is certain and is the real finding: **safe-area handling is spread across
  four owners with no single one** — the root takes bottom/left/right (`_layout.tsx:84`), the tabs
  group takes top (`(tabs)/_layout.tsx:33`), and two screens hand-roll `insets.top` themselves
  (`series/[id].tsx:465`, `series/preview.tsx:48`). A consequence I *can* state with confidence from
  that map: `app/s/[slug].tsx` is `headerShown: false`, sits outside `(tabs)`, and handles no inset —
  its header is `paddingTop: spacing.xl` (`:596`) — so on native it draws under the status bar. That is
  near-theoretical (the share page's audience is a browser) but it shows the gap is structural.
- **Change:** drop `'bottom'` from `_layout.tsx:84`'s `edges` and let the tab bar own the bottom inset,
  which it already does correctly and unconditionally. Screens outside `(tabs)` that need bottom
  clearance — `app/onboarding/login.tsx:126`'s `attribution: { position: 'absolute', bottom: 24 }` is
  the only one —
  should take it from `useSafeAreaInsets()` locally, the way `[id].tsx:465` already takes the top.
  **The user's check:** on an Android device with gesture navigation, there should be no strip of page
  background visible below the tab bar, and the labels should sit the same distance from the bar's
  bottom edge as from its top.

---

#### 10. `SquareCheckbox`'s `onPress` branch — and the 11-line `hitSlop` rationale inside it — is dead code, and its comment says a screen uses it that does not

- **Anchor:** `src/components/SquareCheckbox.tsx:21` (the optional `onPress`), `:31`
  (`if (onPress === undefined) return box;`), `:33-46` (the `Pressable` branch with `hitSlop={12}` and
  its `:38-42` rationale), and `:18-20` (the claim). All five call sites:
  `app/series/[id].tsx:710`, `:822`, `app/reconcile.tsx:487`, `app/onboarding/new-shows.tsx:321`,
  `src/components/EntryPicker.tsx:197`.
- **Verified how:** grepped every `SquareCheckbox` use in the tree and read each. **None of the five
  passes `onPress`.** So `:31` returns the presentational `View` at every site, and the `Pressable`
  branch — including `hitSlop={12}`, which the comment at `:38-42` calls the fix for "the app's primary
  verb… this is the control a reconcile pass taps hundreds of times" — never executes anywhere. The
  comment at `:18-20` states the opposite: *"Detail's rows still pass it: there the box is one of three
  independent sibling controls, not the row's only verb."* `[id].tsx:710` passes
  `<SquareCheckbox checked={watched} />`, and `[id].tsx:697` — thirteen lines above it — says so
  correctly: *"inside it is presentational (no onPress…)"*. Two comments in two files describe the same
  call site and only one is right.
- **Confidence: high** — five call sites read, one grep.
- **Severity: LOW-MEDIUM.** The touch-target *outcome* is fine: the rows that own the gesture are
  60dp (`[id].tsx:917`), 52dp (`reconcile.tsx:549`, `new-shows.tsx:354`) and 48dp
  (`EntryPicker.tsx:218`), all clearing `touch-target-size`. So nothing is mis-tappable today, and that
  is why this is not higher. The cost is the next person: the file's most prominent comment is the
  app's documented answer to touch sizing for its primary verb, it is attached to a branch that cannot
  run, and it names a screen that contradicts it. Whoever adds the sixth call site will read it and
  reach the wrong conclusion. This is the same category as `vercel` finding 12 and `design-taste-
  frontend` finding 10 — a stale comment that will mislead — on a third file.
- **Change:** pick one and make the file say it. Either delete the `onPress`/`hitSlop` branch and make
  `SquareCheckbox` unconditionally presentational — which is what every call site already asks for, and
  what `DESIGN.md:264-268`'s "The row is the tick target, not the 24px box" rule actually mandates — or
  keep the branch and correct `:18-20` to say no screen currently uses it and why it is kept. I prefer
  the first: the rule is written, every site follows it, and the dead branch is the only thing claiming
  otherwise.

---

#### 11. No cover image anywhere has a `transition`, so all 13 cover surfaces hard-cut from placeholder to artwork

- **Anchor:** the 13 `expo-image` sites — `app/(tabs)/index.tsx:792`, `:858`,
  `app/(tabs)/recommend.tsx:649`, `:700`, `:879`, `app/onboarding/new-shows.tsx:271`,
  `app/reconcile.tsx:348`, `app/s/[slug].tsx:575`, `app/series/preview.tsx:198`,
  `app/series/[id].tsx:497`, `src/components/PosterTile.tsx:33`,
  `src/components/EntryImageDialog.tsx:71`, `src/components/web/DetailHeroCard.tsx:74`. The token that
  exists for the other half of this: `DESIGN.md:155` (Cover Placeholder, `rgba(87,66,45,.08)`), with a
  dark value at `src/theme/useTheme.ts:57`.
- **Verified how:** grepped `placeholder=|transition=|contentFit=|cachePolicy` across `app/` and
  `src/`. Every one of the 13 passes `contentFit="cover"` and an explicit-dimension `style`; **none**
  passes `transition`, `placeholder` or `cachePolicy`. `expo-image` defaults `transition` to
  `undefined`, i.e. no cross-fade.
- **Confidence: high** on the code. **Low-medium** on it mattering much, which is why it is last.
- **Severity: LOW.** `state-transition` ("state changes should animate smoothly, not snap"),
  `fade-crossfade` ("use crossfade for content replacement within the same container") and
  `content-jumping`. The *layout* half is already right — dimensions are declared at every site, so
  there is no CLS and `image-dimension` passes — which is better than most apps manage. What is missing
  is only the perceptual half: on the Library, scrolling a 200-series list pops each cover in at full
  opacity the instant its bytes land, against a warm placeholder wash that was chosen deliberately.
- **Change:** `transition={180}` at the 13 sites, or once by wrapping `expo-image` in a tiny
  `CoverImage` component that carries the default plus `placeholder={colors.coverPlaceholder}`, which
  is the token `DESIGN.md:155` already minted for this exact job and which several of these sites
  currently draw as a static wrapper background instead. One component, 13 call sites, no new token.
  **Explicitly not proposed:** a stagger or an entrance — `stagger-sequence` exists in my rule set and
  both lenses before me declined it correctly. A crossfade on an image arriving is feedback about a
  load, not an entrance; it is the distinction `motion-meaning` draws.

---

### 4. Declines, with reasons

Named individually so no later lens spends a slot on one. Nothing declined by an earlier lens is
re-proposed; these are the moves **my** skill would make on a normal brief.

1. **`--design-system`: generate and persist a product-wide visual direction (`design-system/
   animetracker/MASTER.md`), with style, palette, typography, effects and anti-patterns.** Declined,
   three times over. The script is not vendored; the brief forbids writing any file but this one; and
   `DESIGN.md` is already that document and is better than what the generator produces — it reasons
   about *why* the neutrals are warm, it carries measured contrast arithmetic, and it has a named rule
   (the Title Font Rule) that no generated system would have invented. My own `SKILL.md` Step 2 calls
   this REQUIRED for a new project; this is not one. Same conclusion as `frontend-design` decline 10
   and `design-taste-frontend` declines 1 and 13, reached from the generator's side.
2. **"One clear progress figure / a single completion bar / a completion ring."** Declined, binding —
   `DESIGN.md:309`. Flagging it anyway because my own rule set pulls hard toward it: `visual-hierarchy`
   wants one dominant figure, and my `--domain chart` catalogue's progress forms are all single-track.
   Two stacked tracks is correct here. **Do not propose a single bar, a percentage or a ring.** Third
   lens to decline this in advance; the trap is real.
3. **"Add haptic feedback on tick and on status change."** Declined, though `haptic-feedback` is in my
   CRITICAL §2 band and ticking an episode is textbook for it. It needs `expo-haptics`, which is a new
   native dependency on a project whose `CLAUDE.md` says to flag a library addition before making it,
   and it would be dead weight on web and on a device with haptics off. **Finding 2 is the right
   version of this**: it fixes the same gap with tokens that already exist and no new package. If
   finding 2 lands and the tick still feels unacknowledged on a device, haptics is the follow-on to
   discuss then — not now.
4. **"Add skeleton screens for the Library, Discover and For you."** Declined on the evidence rather
   than on principle. `progressive-loading` prescribes skeletons over spinners for >1s waits, and 16
   files carry an `ActivityIndicator`. But the app's loading states are explicit tagged unions carrying
   *progress messages* ("Reading your list…"), which `vercel` is right to call strictly more
   informative, and the one place a skeleton would genuinely win — the font gate at
   `_layout.tsx:73-79` — is better fixed by not blocking at all (their Finding 1, my §2.2 ruling). A
   skeleton for a sub-second Postgres read would be ceremony.
5. **"Respect `prefers-reduced-motion` / `AccessibilityInfo.isReduceMotionEnabled`."** Declined as
   having nothing to apply to. `reduced-motion` is in my CRITICAL §1 band and the app implements it
   nowhere (grepped: zero `AccessibilityInfo`, zero `isReduceMotionEnabled`). But there is no
   author-written animation in the tree to reduce — the only motion is Paper's own component state
   layers and the navigator's screen transitions, both of which honour the OS setting themselves.
   **This becomes live the moment finding 2 lands**, at which point the right answer is still "no
   check needed": an opacity dip on press is feedback, not motion, and `motion-meaning` plus WCAG's own
   carve-out both exempt it. Recording the reasoning so the next reviewer does not raise it.
6. **"Support landscape; verify on tablet."** Declined with a note rather than silently.
   `orientation-support` is in my HIGH §5 band and my Pre-Delivery Checklist requires a landscape and a
   tablet pass. `app.json:6` sets `orientation: "portrait"`, which is a legitimate decision for a
   one-hand tracker and makes the landscape half moot. The tablet half is a real tension I am flagging
   for the user, not claiming: `app.json:11` declares `supportsTablet: true`, while `DESIGN.md:185`
   says "Native never crosses into the desktop register regardless of screen size" — so an iPad gets a
   stretched phone layout at 1024pt. That is deliberate and documented, the dev environment is
   Windows-only so it cannot be checked here, and the cheapest honest resolution is a line in
   `DESIGN.md` saying tablet deliberately gets the phone register. **No app change proposed.**
7. **"Visible label above every input instead of a floating label."** Declined, same conclusion as
   `design-taste-frontend` decline 4 and for the same reason — on React Native Paper the floating label
   *is* the text field. Recording that my `input-labels` rule would have demanded it, so two
   independent rule sets now agree it does not apply on this stack. Finding 6 is the part of §8 that is
   real here.
8. **"The search bars have placeholder-only labels."** Declined. `input-labels` names it, but a search
   field with a magnifier glyph is the one universally-understood exception, and all three
   (`index.tsx:465`, `:579`, `discover.tsx:116`, `reconcile.tsx:253`) carry one.
9. **"Use `cachePolicy='memory-disk'` on every cover."** Declined as not mine to claim. RN rule 28
   prescribes it and no site passes it, but `expo-image` already defaults to disk caching and the
   marginal win is a render/byte question — `vercel`'s lens, not mine, and they did not raise it, which
   I read as them having judged it below the noise floor.
10. **"Add a bottom-sheet / swipe-to-delete / pull-to-refresh."** Declined before proposing.
    `standard-gestures` says use platform conventions, but `gesture-alternative` says never rely on a
    gesture for a critical action, and every one of these already has a visible control (the overflow
    menu, the bin icon, the refresh `IconButton`). Adding a gesture path would be a second way to do
    each, and `gesture-conflicts` warns specifically against horizontal swipe on main content next to a
    horizontally-scrolling chip row — which this app has on two screens.
11. **Everything in `.impeccable/critique/ignore.md`.** Not raised. Four I touched and deliberately did
    not claim: `textFaint` and every other text-contrast figure (my `color-accessible-pairs` and
    `contrast-feedback` rules both want AA and I am not reaching past the recorded decision); non-text
    contrast below 3:1 (`focus-appearance`, `icon-contrast`); focus-visible and keyboard paths on wide
    web (`focus-states`, `keyboard-nav`, `focus-not-obscured` — four CRITICAL-band rules, all out of
    scope here); and ARIA role nesting. **Two deliberate scope calls to state plainly:** finding 6
    touches `accessible-authentication`, which is a WCAG 2.2 AA criterion — I claim it because the
    defect is a *missing autofill mechanism* and a missing toggle, not a contrast or conformance
    target, and because losing the credential on the guest-conversion path is a plain functional cost.
    Findings 7 and 8 are touch targets, which `ignore.md:36-39` keeps explicitly **in** review. If the
    user reads either differently, drop them.
12. **A full visual redesign, a new palette, or a restructured information architecture.** Declined,
    third lens to do so. In my terms: every one of my eleven findings is a platform behaviour the
    design document already specifies and the native build does not have. The gap is implementation,
    not direction, and nine of the eleven are under ten lines.

---

## high-end-visual-design

*Wave C, alone and last. Written against the 37 captures in `.design-review/capture/`, the working
tree they were taken from, `DESIGN.md`, `.impeccable/critique/ignore.md`, and all four takes
already in `design_review.md`, each read in full before a word of this was written. Every number
below is either a literal read out of the source, arithmetic done on paper, or a pixel scan I ran
against a named capture — nothing is eyeballed off a screenshot and nothing is recalled.*

---

### 0. What was closed to me, and the bigger thing worth saying first

**No script-only route was closed to me.** `high-end-visual-design` vendored as two files —
`SKILL.md` (10,503 bytes) and `agents/openai.yaml` (43 bytes, which is a policy flag,
`allow_implicit_invocation: false`, not an executable). I read both in full and applied the skill
directly. Nothing was downloaded and nothing was executed.

**What *is* closed is most of my skill's actual catalogue, and the honest thing is to say so at the
top rather than pretend around it.** `SKILL.md` is a Tailwind/DOM agency brief. Its §2 bans fonts
and borders by CSS class, its §3 deals a "Vibe Archetype" out of `backdrop-blur-2xl`, radial mesh
gradients and CSS noise overlays, its §4 builds every card as a Doppelrand with a
`rounded-[calc(2rem-0.375rem)]` inner core, and its §5 choreographs `IntersectionObserver` scroll
reveals and magnetic hover physics. On this stack:

- `backdrop-filter`, `content-visibility`, CSS noise overlays and `IntersectionObserver` do not
  exist on two of three targets. React Native has no CSS at all.
- hover is one of three platforms, and `src/hooks/useHover.ts:1-4` says so in its own first line.
  `ui-ux-pro-max` finding 2 is that the app is **already** hover-only; adding magnetic hover craft
  would deepen the exact defect that lens found.
- a display face is a font shipped to Android, iOS and web — `vercel-react-best-practices` finding
  1 measured the going rate at 8.4 MB per weight.
- my §4's ALL-CAPS tracked eyebrow tag is the single treatment `frontend-design` F9 is **removing**
  from nine sites. The app's evidence beats my skill's prescription, and I say so in the declines.

So I am not going to pretend this lens's catalogue applies and quietly smuggle three quarters of it
in as findings. What survives the translation is the part of a high-end treatment that is not made
of CSS: **a measure, a depth story that holds in both appearances, concentric shape discipline, and
one considered decision per saturated surface.** All four of those are available here, all four are
missing or half-written, and all four are findings below.

---

### 1. Verdict

**This app's design system is a one-register, one-appearance system with a second of each bolted
on, and the four lenses above me have been reporting the bolt marks one at a time.**

`frontend-design` got the shape of it right in words — "the system has drifted away from its own
document, and the drift is concentrated in the wide-web register, the dark appearance, and the
words." I can now say the same thing in measurements none of the four took, and the measurements
change the prescription.

The light phone register is genuinely well made. Warm Paper under Pure White with a warm hairline
and a warm shadow; six status hues each owning one meaning; the Title Font Rule; the dual count
defended harder than most design systems defend anything; a radius scale with a Scale-First Rule
over it. That register has a document, and the document reasons rather than asserts.

The other two registers do not have one, and the gap is not stylistic — it is that three things a
design system owes were never written:

- **There is no measure.** At 1440 I measured eight content right edges across six screens, spread
  across 499 pixels (finding 1). On the Library the reconcile banner and the poster grid
  immediately beneath it end **162px apart**. Nothing in this app decides how wide a page is;
  every surface decides for itself from a card width, a cap or a padding, and six surfaces reached
  six answers.
- **Depth is light-only, and in dark it points the wrong way.** `shadows` is a module-level const
  outside the `Palette` type, and `darkColors` spreads `lightColors`, so the warm near-black shadow
  (`#3A2A1C`) is drawn on a `#17130F` page — a colour **lighter than its own ground**. I measured
  it: below a Library card the page goes −9 levels in light and **+2 in dark**. The three-step
  scale `DESIGN.md` calls a Key Characteristic collapses to one faint halo (finding 2).
- **The one saturated surface in the app has no dark decision at all** (finding 3). `logoGradient`
  is not in the palette; it is a const. So Discover's hero is a full-chroma coral→blue slab on a
  near-black page, which is the loudest thing in the whole capture set and is chrome, not content.

Underneath those sits a fourth, smaller symptom of the same thing: **the one object this product is
made of — cover art — has no shape rule.** Thirteen sites, four different corner radii, no
relationship to size, one raw literal (finding 4), and the smallest cover in the app is on the one
page that is nothing but cover art (finding 5).

**What this is not.** It is not a taste problem, it is not a palette problem, and it is not a brief
for a redesign. Four lenses have now declined a redesign and I am the fifth; I decline it harder
than any of them, because my skill is the one that would have produced it. The right direction here
is **restraint plus three missing paragraphs in `DESIGN.md`**, and I argue that in §3.

---

### 2. Agreement and disagreement with every take already in `design_review.md`

I have read all four in full, plus the three capture-pass evidence items.

#### 2.0 The capture-pass evidence items

- **Item 1 ("Recommended" vs "For you").** Confirmed on screen in
  `recommend-foryou__1440__light.png` — the sidebar row, the headline and the segment are in one
  frame. `frontend-design` F6 owns it; I defer and add nothing.
- **Item 2 (segmented control not exposed as tabs).** `ignore.md:22-23`. Not raised. I note only
  that `frontend-design` F5's claim about that control is about its **fill colour**, which is a
  different claim and is in scope — I verified the lavender myself in
  `recommend-foryou__1440__light.png`.
- **Item 3 (dead session token).** Routing state. Outside my lens entirely. No view.

#### 2.1 `frontend-design`

**Agree with the verdict and with eleven of fourteen findings; I verified six of their anchors
myself.** Their framing — the document is better than the implementation, and the work is to close
the gap, not to write a new document — is the correct one and it is also mine.

- **F1 (share page summed the halves).** Agree; enforcement, not judgement. Fixed per the brief.
  On their lower-confidence secondary (`index.tsx:473`/`:572`): agree with the other three lenses —
  inside the rule's letter, outside its harm. Leave it.
- **F2 (phone Detail shows no active status chip).** Agree on the defect; **I side with
  `design-taste-frontend` and `ui-ux-pro-max` against their primary fix.** That is now 3–1 for
  scroll-into-view over reordering `EDITABLE_STATUS_CHOICES`, and I have a reason neither of the
  other two gave: **reordering changes both registers to fix one.** On wide web the same five
  choices render as a stacked column (`series-detail__1440__light.png` — Plan / Watching / Dropped
  / Forgot / Track marks, all five visible, nothing clipped), where the order is a *reading* order
  and "stop overriding" belongs last. The phone's problem is a viewport, not an ordering, and a
  viewport fix should not reach a register that has no viewport problem. Take the fallback.
- **F3 (dark filter chip at 1.35:1 from its neighbours).** Agree, and I confirm it visually: in
  `library__390__dark.png` the selected "All (7)" chip is the only chip in the row with **no
  edge** — its four neighbours carry a visible hairline and it carries a fill alone, so the
  selected state reads as *less* present than the unselected ones. Their fix is right, and
  `ui-ux-pro-max`'s check settles the `ignore.md:44-46` collision (`onPrimary` is `#17130F` in
  dark, not `#FFFFFF`) — I re-read `useTheme.ts:43` and confirm it.
- **F4 (taste card instructs a disabled action).** Agree, nothing to add.
- **F5 (`secondaryContainer` is unthemed MD3 lavender).** Agree, and this is the finding of theirs
  I rate highest after F1. It is also the same disease as my findings 2 and 3: a token nobody
  decided, drawing from a vendor default. Their recommended sweep of the other unset MD3 tokens is
  the valuable half, and `ui-ux-pro-max`'s arithmetic on the dialog backdrop
  (`rgba(51,47,55,0.4)` → fix to `rgba(58,42,28,0.4)`) is the right way to execute it. **Add
  `shadows` to that sweep** — it is the same class of object (a visual token that is not in the
  palette) and it is my finding 2.
- **F6 ("Recommended" names two controls).** Agree. "Best match" is right.
- **F7 (Catch up card repeats the title and clips the answer).** Agree; `entryKindLabel` is right.
- **F8 (one card idea, three widths and two gutters).** Agree on all four literals, which I
  re-read. **But see finding 1: widening `PosterTile` to 184 does not give the wide register one
  card idea, because the problem is not the card width — it is that no surface owns a measure.**
  The Library grid *already* uses 184 and *still* ends 162px inside the banner above it. Their fix
  is necessary and is not sufficient, and the sequencing the other two lenses argued about
  (`design-taste-frontend` f2, `ui-ux-pro-max` f5) is downstream of the measure, not upstream.
- **F9 (nine hardcoded ALL-CAPS eyebrows).** Agree, and I will go further than any of the three
  lenses that endorsed it: **this is the finding my own skill would have fought hardest, and it is
  right and my skill is wrong.** `SKILL.md` §4C prescribes the tracked uppercase eyebrow by name
  (`text-[10px] uppercase tracking-[0.2em]`) as a premium signal. Three independent rule sets now
  read it as a template tell on a product screen. One `SectionLabel` at 12px sentence case, letter
  spacing 0, Faint Ink, as `design-taste-frontend` and `ui-ux-pro-max` both refined it.
- **F10 (`WATCHED_FORGOT` draws an empty 0/N meter).** Agree on both halves, for the reason
  `design-taste-frontend` gave: an unknown printed as a zero. The meter half falls out of the
  narrowed Progress Meter rule automatically; the written half needs its own line.
- **F11 (airing badge is Signal Green).** Agree. `design-taste-frontend`'s split — fix the badge,
  keep "Mark all" — is correct and I endorse it.
- **F12 (three attributions on wide Detail).** Agree; counted, not judged.
- **F13 (the Add dialog never asks its question).** Agree, and it composes with
  `design-taste-frontend` f7's status dots in the same block.
- **F14a (`DESIGN.md:146-150` vs `:310` on the gradient).** Agree, and I am the **third** lens to
  confirm out loud that reading `:310` alone I would have reported the Discover hero as a
  violation — my §3's archetype list bans gradient grounds outright. `:310` is the stale line; the
  one-line correction is the whole fix. **My finding 3 is about that hero's dark appearance and is
  not an argument against it existing.**
- **F14b (`error: palette.red` is the Dropped hue).** Agree; record the exclusion, don't mint a
  second red.

**Their declines.** I re-propose none. Their decline 1 (no fourth typeface) and decline 5 (no
entrance animations) are the two my skill would have broken, and both are correctly reasoned — see
my declines 1 and 7. Their decline 10 (no redesign) I endorse as the fourth lens to reach it.

**One claim of theirs I can show is incomplete**, and it matters for how the dark register is
fixed: their verdict says "dark is not a second appearance so much as a palette swap that was not
re-checked against each component's neighbours." That is true and it understates the problem.
`src/theme/useTheme.ts:38` is `darkColors: Palette = { ...lightColors, ... }` — so dark is a
re-check of what is *in* the `Palette` type. The two things in my findings 2 and 3 are not in that
type at all (`shadows` and `logoGradient` are separate module consts in `src/theme/colors.ts:100`
and `:129`), so they were never even candidates for the re-check. The dark register's real gap is
not "some tokens were not re-examined"; it is "two visual systems are not tokens."

#### 2.2 `vercel-react-best-practices`

Their lens prices a render and a byte; mine prices a surface. I defer on findings 2, 3, 4, 6, 7, 8,
9, 10, 11 and 12 and offer no view. Three places my evidence bears:

- **Finding 1 (fonts): agree on the diagnosis, and on the fourth sub-step I rule for the
  compromise `design-taste-frontend` proposed and `ui-ux-pro-max` endorsed — block on the title
  face, swap the rest.** My own reason is narrower than either of theirs and I think it is the one
  for the PRD: **the Title Font Rule is this system's only real typographic idea**, and it is
  defined by *difference* — a show's name in Zen Kaku Gothic New against chrome in Plus Jakarta
  Sans. A first paint in the system fallback does not render that rule weakly; it renders it as
  **false**, because both halves collapse to one face and "what show is this" and "what the app is
  saying" become the same thing on screen. That is a worse failure than a blank second. Shippori
  is web chrome at ≥900px and can swap in invisibly; the four Plus Jakarta weights can too. Their
  first three sub-steps I support without reservation, and note that the one they flag as needing
  sign-off (Latin subsets on web) is the step that makes the remaining gate cheap enough to keep.
- **Finding 4 (wide-web grids render every card eagerly).** Agree, and `ui-ux-pro-max` is right
  that this and their own finding 5 are one edit. My finding 1 adds the third thing that edit must
  carry, or it will fix the raggedness and leave the void.
- **Finding 5 (React Compiler).** No view on the recommendation; I note only that **none of my
  seven findings is affected either way.** Every one is a token, a literal or a width.

**One correction to their decline list, in their favour.** They decline the `rendering-*` motion
rules partly on dependency grounds. For the record, verified by grep: `app/` and `src/` contain
zero `Animated`, zero `useSharedValue`/`withTiming`, zero `LayoutAnimation`, and `package.json`
carries no `react-native-reanimated`. So there is no motion layer to optimise — and equally, RN's
own `Animated` is in core, so the two motion items anyone *has* asked for (`ui-ux-pro-max`
findings 2 and 11) need no new dependency. That is worth stating because a reader could conclude
from four takes that any motion at all means a package.

#### 2.3 `design-taste-frontend`

**Agree with nine of ten findings and with the verdict's observations; I dispute the verdict's
diagnosis, and so does `ui-ux-pro-max`, on different grounds from mine.** Ruling in (b) below.

- **f1 ("Watched X/Y" shipped as a filter label).** Agree, and I confirm `statusLabel.ts:22` still
  returns the literal in the working tree. "Part-way through" is already written and argued in this
  repo. The open question they flag (two audiences, two vocabularies) is real; my view is that the
  share page's own comment is the better-argued of the two and the app should adopt it, not the
  reverse.
- **f2 (Discover is the last wide surface drawing horizontal rows).** Agree, and I measured it
  independently: in `discover__1440__light.png` the "Airing this season" row ends at **x=924**
  (pixel scan at y=336) while "Coming next season" at y=620 runs past **x=1415** and clips
  mid-tile. Two rows of one component, 491px short and bleeding off, under one header rule. Their
  fix is right and it is part of finding 1's measure.
- **f3 (the Discover hero's search input is the only element that theme-switches).** Agree, same
  reason, confirmed in `discover__1440__dark.png` — a near-black void punched in the coral field.
  **My finding 3 is the other half of that screen and the two should be fixed in one sitting**:
  they propose pinning the input to light-on-colour because the hero is a fixed light-on-colour
  context; I propose the hero stop being a *fixed* context in dark at all. If finding 3 is taken,
  their `onGradient` prop still wants to exist — it just pins to the hero's dark-register fill
  instead of to white. If finding 3 is declined, their fix stands unchanged. Neither blocks the
  other; the order matters only for which value `onGradient` carries.
- **f4 (the wide Catch up band is ~85% empty).** Agree; measured the band at 256→1415 (y=300).
  `alignSelf: 'flex-start'` is the one-property fix and it is right. See finding 1 for why the
  *other* option they name (size it to a whole number of card columns) is the one that generalises.
- **f5 (the wide Detail hero's content slot is never filled).** Agree on the geometry and on the
  stale comment. Measured the card at 293→1378 including its 22px `shadows.lg` blur, so ~316→1356
  of card. On the fix: agree it should be argued rather than taken, and I add one thing in its
  favour that is mine — the hero is the one surface in the app that is already drawn as a nested
  enclosure (a 22px-radius card holding a 16px-radius cover inside 30px of padding), and an
  enclosure that is 70% empty reads as a frame around nothing, which is the specific failure my
  §4A's Double-Bezel pattern exists to avoid. Fill it or shrink it; do not leave it framed.
- **f6 ("0 episodes" prints a number MAL never supplied).** Agree, clean catch, and it is visible
  in `series-detail__1440__light.png` beside a green "Currently airing" pill.
- **f7 (the status dot is dropped on three of five status surfaces).** Agree, and their explicit
  carve-out for the Detail chip row is correct.
- **f8 (330–450px between genres and figures on the share page).** Agree on the mechanism.
  **Their fix and my finding 5 are alternatives that want deciding together**, and this is the one
  place in the four takes where two good fixes genuinely compete: they would spend the slack by
  *removing* it (drop `MAX_WIDTH` 1180 → ~900); I would spend part of it on the artwork (the 44×62
  thumb is the smallest cover in the app, on the one page that is nothing but covers). The joint
  answer is both at a smaller amplitude — a ~900–960 measure **and** a 64×90 thumb matching
  `recommend.tsx:1020` — and the reconciliation should take it as one decision, not two.
- **f9 (two dead controls on the guest Account screen).** Agree, no addition.
- **f10 (four stale comments calling the wide lists horizontal).** Agree; read, not judged.

**Their declines.** I re-propose none, and three deserve a note. Their decline 2 (the 38px Discover
hero title is fine because that screen is deliberately page-shaped) is a judgement I endorse —
`DESIGN.md:151` earns it. Their decline 5 (the warm dark ground is the right failure mode, not the
wrong one) I endorse and will go further on: a warm dark is the only thing in the dark register
that *was* decided, and findings 2 and 3 are the two that were not. Their decline 9 (no entrance
animations) is my skill's §5C banned outright by their chapter; two skills banning my skill's
headline feature from opposite directions is the strongest signal in this review and I record it.

**One factual correction in `ui-ux-pro-max`'s favour, which I verified:** their verdict says "no
'Welcome back 👋'." `src/components/web/WebSidebar.tsx:53` renders `Welcome ${name}` / `'Welcome
back'`, and `library__1440__light.png` shows "Welcome Guest" in the top-left of the frame they
measured. The claim is wrong; the deliberateness of the line is a separate question for the user.

#### 2.4 `ui-ux-pro-max`

**The best-aimed of the four, and the one whose central claim I most want to endorse: this app is
designed for the web register and shipped to the native one.** I verified their four zero-hit greps
and their two most important anchors.

- **f1 (white native header bar in dark on four screens).** Agree. I did not re-measure the header,
  but I confirm the structural half independently: `src/theme/useTheme.ts:38` builds dark by
  spreading light, and nothing in the tree hands React Navigation a theme. **This is the same
  disease as my findings 2 and 3** — a visual system living outside the `Palette` type, so the
  dark re-check could never reach it. Three instances now: the navigator's chrome, the shadow
  scale, the brand gradient. That is a pattern, and the fix is structural, not three patches: see
  §3.
- **f2 (no touch-press feedback anywhere; the whole system is `useHover`).** Agree, and this is the
  finding I would promote above all the rest if only one landed. I confirm their greps
  (`android_ripple` 0, `({ pressed })` 0, `TouchableOpacity` 0) and I add my own: zero `Animated`,
  zero reanimated. **One refinement from my lens, not a disagreement.** My §2 bans instant state
  changes without interpolation. I am *not* asking for that on press-down — feedback inside 100ms
  is their rule and it is right, and an instant style swap is the correct way to get it. The place
  interpolation earns its keep is the **release**: an instant snap back from 0.92 to 1.0 is the one
  moment a tap reads as a glitch rather than as a press. If their finding lands, a ~120ms ease-out
  on release only, via core `Animated` (no dependency), is the whole refinement. If that is one
  thing too many, ship their version — an instant dip is enormously better than nothing.
- **f3 (tab bar labels clipped mid-glyph).** Agree, and this is the best piece of work in the four
  takes: a defect in the app's primary navigation, on every phone screen, in both themes, that
  four lenses walked past because it needs a 1:1 crop to see. Their `lineHeight: 14` fix and their
  warning about `getTabBarHeight` dropping `insets.bottom` are both right.
- **f4 (no error boundary).** Agree. Outside my lens; their `CLAUDE.md` guardrail #5 argument is
  the one that should carry it.
- **f5 (`flexWrap` vs measured `numColumns`).** **Agree that the mechanism is real and disagree
  that it is the cause.** Ruling in (b).
- **f6 (password field has no autofill and no visibility toggle).** Agree; outside my lens, but the
  "a guest converts and the device records no credential" framing is the right severity.
- **f7 (seven 40×40 `IconButton`s).** Agree, and the hero-row argument ("one of those three deletes
  a show") is correct — `series-detail__1440__light.png` shows the heart, bin and × in one row.
- **f8 (Preview chips 34dp vs Detail 44dp).** Agree, and **I measured the Detail chip myself** to
  check their correction to `ignore.md:37-39`: a column scan at x=95 in
  `series-detail__390__light.png` puts the chip's top border at y480-481 and its bottom at
  y566-567 — **88 device px at 2× DPR = 44 CSS px**, exactly. Their reading is right: the stretch
  delivers it, `ignore.md:37-39`'s premise is false as of this build, Preview is the broken one,
  and the `alignItems: 'center'` deletion at `preview.tsx:324` is the trap worth naming. I confirm
  both style blocks. **`ignore.md` should be corrected.**
- **f9 (double bottom safe-area inset).** No view — they say themselves it needs a device and the
  captures cannot show it. The structural half (safe-area handling spread across four owners) is
  the real finding and I endorse raising it.
- **f10 (`SquareCheckbox`'s `onPress` branch is dead code).** Agree; read, not judged.
- **f11 (no `transition` on any of 13 cover sites).** Agree, and it is correctly placed last. Their
  distinction — a crossfade on an image arriving is feedback about a load, not an entrance — is
  exactly the line my own §5C would otherwise blur, and I endorse it. **My finding 4 is the same 13
  sites seen as shape rather than as timing**, and a single `CoverImage` component is the natural
  home for both the `transition={180}` they want and the one radius rule I want.

**Their declines.** I re-propose none. Their decline 3 (haptics needs `expo-haptics`, so fix press
feedback with existing tokens first) is the right order of operations. Their decline 6 (tablet gets
the phone register deliberately; write the line in `DESIGN.md` rather than change the app) is the
same *shape* of answer as my §3 and I endorse it.

---

#### (a) Ruling: which Progress Meter warrant belongs in the PRD

**All three lenses land on "narrow it" and only one warrant should go in. I rule for
`ui-ux-pro-max`'s — the redundancy warrant — with one correction to it, and I rule
`frontend-design`'s contrast warrant out on a third ground none of the three found.**

**Why `frontend-design`'s contrast warrant is out.** `design-taste-frontend` objected that it
invites the counter-fix (darken Track Sand); `ui-ux-pro-max` sharpened that into "the counter-fix
is arithmetically self-defeating and `DESIGN.md:130` already priced it." Both are right. **I add a
third, which is that the number is measured against a background most of the dead bars do not sit
on.** `DESIGN.md:130`'s 1.33:1 is Track Sand against **Warm Paper** (`#F5F1EA`), and I reproduce
it on paper: L(#DCD2C2) = 0.6519, L(#F5F1EA) = 0.8825 → **1.33:1** ✓. But five of the six dead
bars the question was asked about are on the **phone list**, where the row is a **Pure White
card**. I scanned `library__390__light.png` at x=400, y=950-977: the track is exactly
`(220,210,194)` = `#DCD2C2`, ten device px tall (= 5 CSS px ✓), sitting on `(255,255,255)` — pure
white, not Warm Paper. Against white the same token is **1.50:1**, 13% more contrast than the
figure the warrant turns on. The warrant is not merely vulnerable to a counter-fix; its headline
number is the wrong number for the register it is being applied to. Keep it out.

**Why `design-taste-frontend`'s §7.9 warrant is good but not the one.** "An inline bar repeated
down a list is thin and grey unless it is the screen's main series" is sound, `ui-ux-pro-max`
endorsed it, and it survives the counter-fix objection. Its weakness is that it leaves a live
alternative on the table — *thin and grey on every row* — which a PRD would then have to spend a
paragraph closing. It is also a median drawn from 23 web dashboards, which is a weaker authority
inside this repo than this repo's own writing.

**Why `ui-ux-pro-max`'s is the one.** It is the only warrant that **derives the predicate** instead
of asserting it. `DESIGN.md:294` and `ProgressMeter.tsx:46-47` have already certified, in writing
and in code, that the meter is fully redundant with the sentence beside it on every row. The
narrowing question is therefore not "is the mark loud enough" but "where does that certification
stop holding" — and `src/domain/progressMeter.ts` answers it exactly: the label counts the
consecutive run from season 1 while the track draws the plain tally, so they can only disagree on a
part-way-through series. `frontend-design`'s predicate turns out to be precisely the set where the
system's own redundancy claim fails. A PRD that says *that* needs no contrast figure and no
borrowed median, and it closes the thin-and-grey alternative for free: thinning the bar would keep
drawing a mark the system has certified redundant on five of six rows.

**The one correction the PRD must carry, because the warrant is incomplete without it.** The
redundancy certification is made in an **assistive-technology** context — "it says nothing to a
screen reader; every surface that draws it already spells the same counts into the text next to
it." That proves *content* redundancy. It does not by itself answer `frontend-design`'s own
steel-man ("the baseline is what makes the fill legible"), which is a claim about *visual*
function, and content-redundancy cannot reach it. So the PRD should carry the redundancy warrant as
its spine **plus one sentence closing the baseline defence**, and the sentence should be
`ui-ux-pro-max`'s measured addition rather than a contrast ratio: in `library__390__light.png` the
three dead tracks render as a continuous beige rule ~460px wide as each card's last element, which
is a mark being read as a divider, not as a baseline. A baseline that is read as a divider is not
establishing a rhythm for anything to break.

**So, for the PRD:** the redundancy derivation (`DESIGN.md:294` + `progressMeter.ts`) as the
warrant; the divider observation as the one-line answer to the baseline defence; `DESIGN.md:130`
untouched and un-argued-with; the contrast figure left out entirely. `frontend-design`'s two-clause
rule and its concrete build plan (one `isPartWayThrough` predicate gated inside `ProgressMeter`'s
existing early return, four test cases, a two-line `DESIGN.md:285`/`:289` amendment) are correct
and should be taken as written — it is only the *warrant* that changes.

#### (b) Ruling: the wide register — and a measurement that moves it

`design-taste-frontend` says phone-shaped blocks at desktop width. `ui-ux-pro-max` says the symptom
is right 4/4, the diagnosis is wrong on 2/4, and the real mechanism is `flexWrap` versus measured
`numColumns` — with the Library named as the one wide grid nobody convicted and the correlation
called "complete across all three."

**I rule: `ui-ux-pro-max` is right to reject "phone-shaped blocks" and right that `flexWrap`
versus `numColumns` is a real mechanical difference with a solved precedent in this repo. They are
wrong that it is the cause, and the correlation is not complete — I measured the Library and it
fails too, differently.**

Pixel scans of `library__1440__light.png` (1440×900, 1× DPR):

| What | Measured at | Left | Right |
|---|---|---|---|
| Reconcile banner | y=135 | **448** | **1423** |
| Poster grid, top row | y=268 / y=497 | **460** | **1261** |

The banner and the grid directly beneath it share neither edge: **12px apart on the left, 162px
apart on the right**, on the home screen, in the register this review is about. The cause is in the
source and it is not `flexWrap` — the Library does not use `flexWrap`:
`ReconcileBanner.tsx:67` insets by `marginHorizontal: spacing.lg` (16) while
`index.tsx:1021` insets by `GRID_PADDING` (28); and `index.tsx:1033`'s `gridCardFlexible` caps each
card at `maxWidth: GRID_CARD_WIDTH` (184), so a measured row of four cards is 802px wide inside a
936px content box and **cannot** absorb the 134px of slack its own arithmetic left. The comment at
`:1030-1032` justifies that cap for the *last* row ("so a short last row leaves a gutter instead of
stretching into banners") — but `maxWidth` binds on every row, so the reasoning for one row became
the behaviour of all of them.

That matters practically: **converting For you and Catch up to `numColumns` will remove their
raggedness and leave the void**, because the void comes from a fixed card width with a cap, which
both primitives share. `ui-ux-pro-max`'s f5 is a correct and worthwhile edit that does not, on its
own, produce the outcome `design-taste-frontend` is asking for.

**The diagnosis that fits all four cases and the Library too is one level up, and it is finding 1:
no surface in this app owns a measure.** Every width in the wide register is decided locally — 1180
on the share page, 1040 on the Detail card, 184-with-a-cap on the Library grid, 158+20 on the
For-you card, 110 on a Discover tile, 480 on onboarding, 520 on the tabs, 440/480 on two
searchbars. Six screens reached eight different right edges spread over 499 pixels. "Phone-shaped
blocks" names two of four; "`flexWrap`" names two of four and misses the Library; "no measure"
names all of them, including the two the other diagnoses each got right, and it is the only one
that also explains why the Library — built correctly by the mechanism `ui-ux-pro-max` recommends —
still fails.

**So both lenses' fixes stay and gain a third requirement.** Keep the `numColumns` conversion
(`ui-ux-pro-max` f5 / `vercel` f4 — one edit, as they say). Keep Discover's wrap
(`design-taste-frontend` f2) and the band's `alignSelf` (f4). Add: one content measure, defined
once, that the banner, the grid, the header rule and the section rows all end on. Finding 1 says
what I think that is.

---

### 3. The direction

**The direction is: write three missing paragraphs in `DESIGN.md`, and change less of the app than
the four takes above propose.**

I am the lens that was supposed to arrive and say "here is what a $150k build would look like."
Having read the app and the four takes, I think that answer would be wrong, and I want to be
specific about why rather than just counselling restraint.

**What a high-end treatment of *this* app actually is.** The premium register my skill is built for
— a display face, a mesh-gradient ground, scroll-driven reveals, glass, a bespoke grid — is an
answer to a product with nothing to look at. This product has the single best raw material a visual
designer gets: a wall of professionally illustrated cover art, supplied by the content, different
on every screen, belonging to the user. `design-taste-frontend` is right that "cover art shows the
cover" is already the right instinct and `DESIGN.md` is right that colour here is meaning rather
than decoration. The high-end move on a product like this is not to add a voice; it is to **build a
frame disciplined enough that the artwork is the only loud thing in the room**, and then stop. The
Watch Room north star already says this. The app is three-quarters of the way there and the last
quarter is not decoration — it is dimensional discipline.

**What it would change.** Three things, each a rule rather than a screen:

1. **A measure.** One number in `src/theme/colors.ts`'s layout block — the content width of the
   wide register — and one rule beside it: *every block on a screen begins on the measure's left
   edge and ends on its right.* Today six screens reach eight right edges across 499px (finding 1).
   This single rule retires `design-taste-frontend` f2, f4 and f8, `frontend-design` F8, and the
   layout half of `ui-ux-pro-max` f5, because each of those is a different surface deciding its
   own width. It costs: one token, one paragraph in `DESIGN.md`'s Layout section, and a handful of
   style lines per wide surface. It is the highest-value change available in this review and the
   only one that is genuinely architectural.

2. **A dark depth story.** `shadows` moves into the `Palette` type so dark gets its own three
   steps, measured the way light's were (finding 2). Today the warm shadow is *lighter* than the
   dark page and the scale collapses to a halo. This is the same structural gap as
   `ui-ux-pro-max` f1 (the navigator's chrome) and my finding 3 (the gradient): **a visual system
   that is not a token cannot participate in the appearance switch.** The rule worth writing is
   one sentence: *anything with a colour in it lives in `Palette`; nothing that draws lives in a
   module const beside it.* Three bugs, one rule.

3. **A cover-art shape rule.** One radius per cover size band, written once and applied at the 13
   `expo-image` sites (findings 4 and 5), inside the `CoverImage` component `ui-ux-pro-max` f11
   already wants to exist for the crossfade. Today the app's one object takes four radii with no
   size relationship and its smallest instance is on the page made entirely of covers.

**What it would deliberately keep.** Everything the four lenses declined, and four more things:

- **The warm palette, all six status hues, the One Status One Color rule, and the Title Font
  Rule.** Four lenses have now examined these and none found a reason to touch them. My skill
  would have dealt a new palette out of an archetype; `DESIGN.md:117-129` reasons about *why* the
  neutrals are warm, which is better than any dealt sheet.
- **Three families, not four.** The cost is measured and it is 8.4 MB per weight on three
  platforms.
- **No motion layer.** Two of the other lenses banned entrance animations from opposite
  directions; my own skill prescribes them and is wrong here. The only motion the app should
  acquire is the two pieces of *feedback* `ui-ux-pro-max` asked for — a press state and a cover
  crossfade — neither of which needs a dependency.
- **The Discover hero, and only the Discover hero.** `DESIGN.md:151` argues the one-surface rule
  better than I would have. My finding 3 asks for a dark-register *value* for it, not a second
  hero and not a smaller one.

**What it costs, honestly.** The three rules are perhaps 150 lines of app changes and three
paragraphs of document, spread over four or five sittings with a user-run check each. There is a
real risk I should name: a measure rule touches every wide screen at once, which is the shape of
change `CLAUDE.md` says to flag before making, and it will invalidate several lines of the
nineteen-line check gate. If the gate is the binding constraint this cycle, the *order* to take
them in is 2 → 3 → 1: the dark depth story and the gradient value are token-level and check cheaply
on one screen each; the measure is the one that wants its own PRD.

**And the thing I am most confident about.** The four takes above contain 47 findings and ~64
declines, and they do **not** pull this app in incompatible directions — I looked for that and did
not find it. There are three genuine disagreements (the chip row's fix, the font gate, the Progress
Meter warrant), all of which have a 3–1 or 2–1 majority and all of which I have ruled on above; one
contested diagnosis, which I have ruled on with a new measurement; and one pair of competing good
fixes on the share page, which compose at a smaller amplitude. Everything else is four lenses
describing one defect — *the first register was designed and the second was shipped* — from four
vantage points. The right response to that is not a direction change. It is to finish the document
so the second register has something to be checked against, and then to work the list.

---

### 4. Findings

Ordered most-important first. Every anchor was opened; every measurement is a pixel scan of a named
capture or arithmetic on a source literal. Findings an earlier lens made are theirs and are handled
in §2 — nothing below duplicates one.

---

#### 1. Six wide screens reach eight content right edges, spread over 499px — and on the home screen two of them are 162px apart with nothing between them

- **Anchor:** `src/components/ReconcileBanner.tsx:67` (`marginHorizontal: spacing.lg` = 16) against
  `app/(tabs)/index.tsx:1021` (`webGridContent` `padding: GRID_PADDING` = 28) and `:1033`
  (`gridCardFlexible … maxWidth: GRID_CARD_WIDTH`), with the column arithmetic at `:142-151`.
  The other measures: `app/s/[slug].tsx:53` (`MAX_WIDTH = 1180`),
  `src/components/web/DetailHeroCard.tsx:101` (`CARD_MAX_WIDTH = 1040`),
  `app/(tabs)/recommend.tsx:1092` (`width: 158 + 20`) and `:1081` (`webCardGrid`),
  `src/components/PosterTile.tsx:45` (`width: 110`), `app/(tabs)/discover.tsx:231-240` (horizontal,
  no wide branch). Captures: `library__1440__light.png`, `discover__1440__light.png`,
  `recommend-foryou__1440__light.png`, `recommend-catchup__1440__light.png`,
  `series-detail__1440__light.png`, `shared-page__1440__light.png`.
- **Verified how — measured, not judged.** Pixel scans at 1440×900, 1× DPR, each row scanned
  against the page background sampled from the frame's own right margin:

  | Screen | Block | Scan row | Right edge |
  |---|---|---|---|
  | Library | reconcile banner | y=135 | **1423** |
  | Library | poster grid | y=497 | **1261** |
  | Discover | "Airing this season" row | y=336 | **924** |
  | Discover | "Coming next season" row | y=620 | **clipped past 1415** |
  | Series Detail | hero card | y=160 | **~1356** (1378 incl. 22px `shadows.lg` blur) |
  | For you | card grid | y=450 | **1410** |
  | Catch up | band | y=300 | **1415** |
  | Share page | list row | y=250 | **1277** |

  The arithmetic behind the Library pair, which is the sharpest instance: `webGrid` measures 1008px
  at this window; `gridColumns` = `floor((1008 − 16 − 56 + 22) / 206)` = `floor(4.65)` = **4**; a
  four-card row is `4×184 + 3×22` = **802** inside a 936px content box; `maxWidth: 184` stops the
  cards absorbing the remaining 134. The banner above is inset 16 where the grid is inset 28, which
  is the 12px left-edge difference. Both measured values match the arithmetic exactly.
- **Confidence: high** on every number (scans and literals). **Medium-high** on the prescription,
  since the `maxWidth` cap is a deliberate, commented decision and narrowing it is the user's call.
- **Severity: high**, and it is the finding I would spend the review's budget on. It is also the
  *common cause* beneath `design-taste-frontend` f2/f4/f8, `frontend-design` F8 and the layout half
  of `ui-ux-pro-max` f5 — see ruling (b). A screen with two right edges reads as unfinished however
  well each block is drawn, and `DESIGN.md:104`'s "one system wearing two layouts" is a claim about
  exactly this.
- **Change:** add one width token beside the radius and spacing scales — call it
  `layout.contentMeasure` — and one rule in `DESIGN.md`'s Layout section: *at ≥900px every block on
  a screen begins and ends on the measure.* Then: the reconcile banner takes the grid's inset
  rather than its own; the grid's row width becomes the measure (either by letting a **full** row
  distribute slack — drop `maxWidth` and keep the last-row behaviour with a trailing spacer — or by
  centring the row inside the measure and accepting a symmetric gutter, which is the smaller
  change); Discover's rows wrap to it; the Catch up band wraps its grid; the share page and the
  Detail card adopt it instead of 1180 and 1040. **Flagged as a major change under `CLAUDE.md`'s
  rule** — it touches every wide screen, wants its own PRD, and will invalidate several gate lines.
  The cheap, genuinely useful first slice, if the full version is too big this cycle: **make the
  banner and the grid share one inset** (one line in `ReconcileBanner.tsx`, or one `paddingHorizontal`
  on the wrapper), which removes the 12px left mismatch and is checkable on the Library alone.

---

#### 2. In dark mode every shadow in the app is lighter than the surface it falls on, so the three-step depth scale inverts and collapses to one

- **Anchor:** `src/theme/colors.ts:100-125` (`shadows` — a module-level `const` with a single
  `shadowColor: '#3A2A1C'` on all three steps), `src/theme/useTheme.ts:38`
  (`darkColors: Palette = { ...lightColors, … }` — `shadows` is not in `Palette`, so it is not in
  the spread), `background: '#17130F'` at `:44`. `DESIGN.md:200-213` (the Elevation section and the
  "shadow colour is warm near-black, never grey or pure black" rule) and `DESIGN.md:113` ("Warm,
  bordered surfaces with **real depth**" as a Key Characteristic). Captures:
  `library__390__light.png` and `library__390__dark.png`.
- **Verified how — measured.** Column scan at x=390 through the bottom edge of the first Library
  card, both themes, same pixel column:
  - **light:** card border `(230,221,207)` at y786-787, then the page beneath runs
    `(236,232,224) → (237,234,226) → (239,234,228) → (241,237,230) → (242,238,230) → (243,239,232)
    → (244,240,233)` before settling at Warm Paper `(245,241,234)` at y796. A **−9 level** falloff
    over ~9px: a real, readable shadow.
  - **dark:** card surface `(34,28,22)`, border `(58,49,40)` at y786-787, then `(25,20,15)`,
    `(24,20,15)`, `(24,19,16)`, `(24,20,16)`, `(24,20,15)` before settling at the page's
    `(23,19,15)` at y793. A **+2 level** rise over ~5px — the ground gets *lighter* under the card.

  The arithmetic says the same thing without the capture: compositing `#3A2A1C` at `lg`'s 0.16
  opacity over `#17130F` gives `0.16×(58,42,28) + 0.84×(23,19,15)` ≈ `(29,23,17)` = `#1D1711`,
  which is lighter than the page. The shadow colour is simply brighter than the dark background, so
  it can only ever glow.
- **Confidence: high** on the measurement and the arithmetic; **high** that it is unintended (the
  dark palette has a written rationale for all fifteen of its tokens and says nothing about depth,
  because depth is not one of them). **Medium** on severity, which is why it is second and not
  first: the effect is small in magnitude precisely because it is futile.
- **Severity: medium-high.** `DESIGN.md` lists "real depth" as one of five Key Characteristics and
  spends thirteen lines on a three-step scale with a named Depth-With-Borders Rule. In dark, `sm`,
  `md` and `lg` are perceptually identical — "the one or two things per screen that sit above
  everything else" is indistinguishable from "resting surfaces that separate without announcing
  themselves." Half the app's appearances have one elevation step, not three. On Android the
  `elevation` prop rides along and draws something, so this is sharpest on web and iOS; I say so
  rather than claiming all three platforms.
- **Change:** move `shadows` into the `Palette` type so it participates in the appearance switch,
  and give dark its own three steps measured the way light's were — a true near-black
  (`#000000`–`#0B0806`) at higher opacity, or, if a shadow on a near-black ground is judged not
  worth having at all, make the dark steps *surface* steps the way MD3 does (the theme already
  overrides `elevation.level1-3` at `theme.ts:18-22`) and say so in `DESIGN.md`. Either is a real
  decision; the current state is the light decision silently applied to a ground it was not
  measured against. **The user's check:** on the Library in dark, the hero-level and resting-level
  surfaces should be distinguishable from each other, and nothing should glow.

---

#### 3. The app's one saturated surface has no dark-mode decision, because the gradient is not a token

- **Anchor:** `src/theme/colors.ts:129`
  (`export const logoGradient = ['#FF6F61', '#C58FC0', '#4FA3F7'] as const` — a module const, not a
  member of `Palette`), `src/theme/useTheme.ts:38-63` (the entire dark palette; `logoGradient` is
  not in it and could not be), `app/(tabs)/discover.tsx:312-316` (`hero`) and `:115-122` (the
  gradient wrapping the search input). `DESIGN.md:146-151`. Captures: `discover__1440__light.png`
  vs `discover__1440__dark.png`, and the same pair at 390.
- **Verified how:** read the token and the dark palette. `darkColors` is a `Palette` spread, and
  `logoGradient` is outside that type, so the three stops are byte-identical in both appearances by
  construction, not by choice. Confirmed on screen: in `discover__1440__dark.png` the hero is the
  same full-chroma coral→violet→sky band it is in light, occupying the top ~211 CSS px of the
  content canvas above a `#17130F` page — by a wide margin the brightest and most saturated area in
  the entire 37-frame capture set, in the appearance where everything else was deliberately damped.
- **Confidence: high** that there is no dark decision (that is structural, not a judgement).
  **Medium** on the prescription — damping a brand gradient on dark is the conventional answer and
  it is what my own skill's darkest archetype does (deep ground, *subtle* glowing colour), but
  "leave it loud, it is the one place the app is allowed to shout" is a defensible reading of
  `DESIGN.md:151` and it is the user's call, not mine.
- **Severity: medium.** It is one screen's header. It matters more than that because it is the
  third instance of the same structural fault as finding 2 and `ui-ux-pro-max` f1 — a visual system
  living outside `Palette` cannot take part in the appearance switch — and because `discover` is
  the arrival screen for a user who does not know what they want.
- **Change, argued rather than taken.** Two options, both small, and the choice is a design
  decision:
  **(a)** Add a `heroGradient` entry to `Palette` with a dark-register variant — the same three
  hues at lower lightness and chroma, so the band still reads as the brand mark's family at a
  weight that belongs on a near-black page. **(b)** Keep the stops and lay a single
  `rgba(0,0,0,0.28)`-ish scrim over the hero in dark only, which is one `View` and changes no
  token. (a) is the better answer and the more work; (b) is the cheap one.
  **Two constraints either option must respect:** the "AT" logo mark must **not** change — it is
  the app icon and a fixed object (`DESIGN.md:146` use 1), so only the *hero fill* (use 3) and, if
  wanted, the Catch up band's 3px rule (use 4) take a dark variant; and whichever is chosen,
  `design-taste-frontend` f3's `onGradient` prop should land in the same sitting, pinning the
  search input's fill to whatever the hero's dark-register ground turns out to be. If this finding
  is declined, their fix stands unchanged and pins to white.

---

#### 4. Cover art — the one object this product is made of — takes four different corner radii across thirteen sites, with no relationship to size, and one of them is a raw literal

- **Anchor, all thirteen:** `radii.sm` (8) at `app/(tabs)/index.tsx:957` (56×80),
  `app/reconcile.tsx:534` (48×68), `app/onboarding/new-shows.tsx:353` (48×68),
  `app/s/[slug].tsx:657` (44×62), `src/components/PosterTile.tsx:49` (110×156);
  a **raw `8`** at `app/(tabs)/recommend.tsx:1020` (64×90); `radii.md` (12) at
  `app/(tabs)/recommend.tsx:1102` (158×222) and `src/components/EntryImageDialog.tsx:95` (200×280);
  `radii.lg` (16) at `app/(tabs)/index.tsx:1041` (184-column grid cover),
  `app/series/[id].tsx:879` and `app/series/preview.tsx:310` (both 104×148), and
  `src/components/web/DetailHeroCard.tsx:121` (150×214). Rules: `DESIGN.md:218` ("Cards and cover
  art lean on `lg`") and `DESIGN.md:224` (The Scale-First Rule — "don't add a one-off literal").
- **Verified how:** grepped every `borderRadius` on a cover/thumb/poster style in `app/` and `src/`
  and read all thirteen declarations. The mapping is not monotonic in size and not consistent by
  surface: a **104×148** cover takes 16 while a larger **158×222** cover takes 12 and the largest
  cover in the app (**200×280**, the entry-image popup) also takes 12, while a **184** grid cover
  takes 16. Four values, one of them duplicating a token it does not name.
- **Confidence: high** — thirteen literals, read.
- **Severity: medium.** My skill's §4A is built on concentric, deliberate radii, and the specific
  failure it names is a system where the same object is drawn at different roundnesses in different
  places: the eye reads that as three different objects, not one object at three sizes. This is the
  one shape rule a media app most needs, because cover art is on every screen and is the only
  element present on all of them. It is also two documented rules being broken quietly — the Shapes
  "lean on `lg`" and the Scale-First Rule.
- **Change:** one rule, written in `DESIGN.md`'s Shapes section and implemented in the `CoverImage`
  component `ui-ux-pro-max` f11 already wants to exist: **corner radius is a function of the
  cover's width** — `radii.sm` under ~72px (the list thumbs), `radii.md` from ~72 to ~140,
  `radii.lg` above (grids, heroes, the popup). That keeps every existing value that is already
  right, changes four sites, deletes the raw literal, and gives the next cover site an answer
  instead of a coin flip. If the `CoverImage` component is not wanted, the rule alone plus the four
  edits is still the whole of it.

---

#### 5. The smallest cover in the app is on the only page that is nothing but covers — the one surface a stranger sees

- **Anchor:** `app/s/[slug].tsx:657` (`thumb: { width: 44, height: 62 }`) against
  `app/(tabs)/index.tsx:957` (56×80, the phone Library row), `app/(tabs)/recommend.tsx:1020`
  (64×90, the Catch up row) and `app/(tabs)/index.tsx:75` (`GRID_CARD_WIDTH = 184`). The space it
  is competing for: `app/s/[slug].tsx:53` (`MAX_WIDTH = 1180`) and `:658` (`rowText: { flex: 1 }`).
  Capture: `shared-page__1440__light.png`.
- **Verified how:** read all four literals; measured the share page's content block in the capture
  at **418 → 1277** (pixel scan, y=250). So each row is ~859px wide and spends 44 of them on the
  artwork — 5% — while `design-taste-frontend` f8 measured 330–450px of it on nothing. The same
  object is 184px wide one screen over in the same window, and 110px on Discover.
- **Confidence: high** on the literals and the measurement; **medium** on the prescription, because
  it competes with `design-taste-frontend` f8's fix (see below).
- **Severity: medium.** `CLAUDE.md` §9 makes this page the app's only public surface and the only
  thing a person who does not use the app will ever see of it. Every row on it is one show, and the
  one element that makes a show recognisable at a glance — the cover — is rendered smaller here
  than anywhere else in the product, below the point where a reader recognises a poster without
  reading the title beside it. In my lens's terms the page is paying full price for a frame and
  showing none of the goods.
- **Change, and it must be decided together with `design-taste-frontend` f8, because the two fixes
  compete for the same pixels.** They propose spending the slack by removing it (`MAX_WIDTH`
  1180 → ~900). I propose spending some of it on the artwork. The joint answer is both at a smaller
  amplitude: a measure around **900–960** (still inside their cited band, still closing the void)
  **and** a thumb at **64×90**, which is not a new size — it is `recommend.tsx:1020`'s existing row
  cover, so the page gains no literal and the app gains no fifth cover size. Either fix alone is
  defensible; taking both at full amplitude is not, and taking them in separate sittings will mean
  doing the row twice. **One decision for the user, not two.**

---

#### 6. The For-you card's cover is not concentric with the card it sits in — 16 outside, 10 of inset, 12 inside where 6 is the value

- **Anchor:** `app/(tabs)/recommend.tsx:1089-1096` (`webCard`: `borderRadius: radii.lg` = 16,
  `padding: 10`, `width: 158 + 20`) and `:1102`
  (`webCardCover: { … borderRadius: radii.md }` = 12). Capture:
  `recommend-foryou__1440__light.png`.
- **Verified how:** read both styles. The cover is inset exactly 10px from the card's left, right
  and top edges (the comment at `:1085-1088` says so explicitly and is the reason the padding
  exists). For the two curves to be concentric the inner radius must be `outer − inset` = `16 − 10`
  = **6**; it is 12, i.e. double. The visible consequence is that the cover's corner bulges past
  the card's corner arc rather than nesting inside it, leaving a crescent of card surface that
  widens through the turn.
- **Confidence: high** on the arithmetic and the literals. **Medium** on how visible it is — at a
  10px inset and a 4–6px error the crescent is a few pixels, and I did not pixel-scan the corner,
  so I am not claiming it jumps out of the frame.
- **Severity: low**, and it is sixth for that reason. I raise it because this card is the **only**
  properly nested enclosure in the app — the one place the Double-Bezel shape my skill is built
  around already exists, arrived at independently and for a good written reason — and because
  concentric radii are the cheapest thing in the whole high-end vocabulary: one number. It is the
  difference between a card that looks machined and one that looks assembled.
- **Change:** `webCardCover` → `borderRadius: radii.sm` (8), which is the nearest scale value to 6
  and keeps the Scale-First Rule rather than minting a seventh radius; or add `xs: 6` to the scale
  if exactness is wanted. One line. The same check applies, and currently passes or is moot, at the
  other two nested sites: `DetailHeroCard.tsx:109`/`:121` (22 outer, 30 inset, 16 inner — the cover
  is nowhere near a corner, so concentricity does not bind) and `index.tsx:1041` (the grid cover is
  the card's own outer edge, nothing to nest inside).

---

#### 7. The app's only arrival surface is its least designed one — raised as a question, not a change

- **Anchor:** `app/onboarding/login.tsx` (the whole screen; `:120-125` are the only styles with any
  typographic intent on it), `src/components/AtLogoMark.tsx` via `logoGradient`
  (`src/theme/colors.ts:129`). Capture: `login__390__light.png`, `login__1440__light.png`.
- **Verified how:** read the screen and looked at the frame. At 390×844 the entire composition is a
  96px logo mark, a 32px wordmark, a two-line subtitle, one filled pill, and **two blue text links
  of near-identical weight** ("Continue without an account", "Or create/log into an account")
  separated by a three-line grey paragraph — centred in a column with roughly 220 CSS px of empty
  Warm Paper above it and 235 below. There is no ground treatment, no second surface, and nothing
  on the screen that is not a control or a sentence.
- **Confidence: high** on the description. **Low-medium** on this being worth changing, which is
  exactly why it is a question and last.
- **Severity: low**, and contested on purpose. The case *for* doing something: this is the only
  screen in the app that is a page rather than a list, the only one a person meets before they have
  any data, and the only one where `DESIGN.md:151`'s decisive argument against ceremony — *"that
  screen opens onto a list you already own, and a full-bleed gradient in front of it is ceremony
  between the user and their own library"* — **does not apply**, because there is no library yet.
  By that document's own reasoning, login is the second surface (after Discover) where the app
  asks rather than answers. The case *against*: four lenses have declined decoration, the screen
  works, and `DESIGN.md:146-150` says the gradient's four sanctioned uses are "the whole list", so
  a fifth needs the user's signature and not a lens's.
- **Change, as a question for the user with my own answer attached.** I would **not** add a fifth
  gradient use. I would do the two things that are free and leave the rest: (a) give the two text
  links different weights, since they are different-consequence choices rendered identically — one
  creates a disposable list, one reaches a permanent account, and as drawn they are the same
  control twice; and (b) fix "Or create/log into an account", which is the one label in the app
  with a slash doing the work of a conjunction. If the user *does* want this screen to carry a
  first impression, the cheapest honest version is not a hero — it is letting the mark be large.
  The "AT" mark is the single best-drawn object in the product, it is already a sanctioned use, and
  at 96px on a 390px screen it is a favicon. That is a change to one number, not a fifth gradient.

---

### 5. Declines, with reasons

These are the moves my skill would make on a normal brief, declined here individually so nothing
below is ever re-proposed. Several are things no earlier lens declined, because no earlier lens had
a reason to.

1. **A display typeface — "assume `Geist`, `Clash Display`, `PP Editorial New`, `Plus Jakarta
   Sans` are available" (`SKILL.md` §2).** Declined, fourth lens to decline a fourth face. The app
   already has three families with three written roles and a rule — the Title Font Rule — better
   than anything I would have proposed. One of my skill's own named premium faces, Plus Jakarta
   Sans, **is already the body font here**, which is worth saying: the app passed my skill's
   typographic bar before the review started. The going rate for a fourth face is measured and it
   is 8.4 MB per weight shipped to three platforms.
2. **Every "Vibe Archetype" in `SKILL.md` §3A — Ethereal Glass (`#050505` + radial mesh gradients
   + `backdrop-blur-2xl` vantablack cards), Editorial Luxury (CSS film-grain at `opacity-[0.03]`),
   Soft Structuralism (massive Grotesk + diffused ambient shadows).** Declined wholesale. The
   mechanics do not exist here: `backdrop-filter` is not a React Native style and would mean
   `expo-blur` (a native dependency, flagged under `CLAUDE.md`) plus a web-only CSS path; a noise
   overlay in RN is a full-screen `Image` compositing over every scrolling list; and a mesh-gradient
   ground means `expo-linear-gradient` views stacked behind the whole app. And the ground is
   **decided** — `DESIGN.md:117-129` argues why the neutrals are warm instead of reaching for a
   look, which is the thing archetypes exist to substitute for.
3. **The Double-Bezel / nested-enclosure pattern on every card (`SKILL.md` §4A).** Declined as a
   general pattern, kept as a single consequence. Applied app-wide it is one extra wrapper `View`
   per row on a list over a whole library — and `src/components/ProgressMeter.tsx:1-9` records that
   this codebase already counts native views per row for exactly this reason ("the Library is one
   list over the whole library; a gradient per half per row is a native view per 5px stripe"). What
   I kept is the part that costs nothing: where a nested enclosure **already exists**, make its
   radii concentric. That is finding 6, and it is one number.
4. **The Button-in-Button trailing icon and island CTA architecture (`SKILL.md` §4B).** Declined.
   The app's buttons are already `radii.pill` with Paper's own `icon` slot; nesting a second
   circular wrapper inside a 40px Paper `Button` means reimplementing `Button` for three platforms
   to gain an ornament. `DESIGN.md`'s button spec is complete and the captures show it holding.
5. **Macro-whitespace — "double your standard padding, `py-24` to `py-40`" (`SKILL.md` §4C).**
   Declined, and worth stating loudly because it is the exact **opposite** of what this app's
   evidence says. Three lenses measured *surplus* empty space here (an 85%-empty Catch up band, a
   70%-empty Detail hero, 330–450px voids in share-page rows, and my own 162px Library gutter).
   Prescribing more air to a product whose measured defect is unplaced air would be the review
   contradicting itself.
6. **Eyebrow tags — "precede major H1/H2s with a microscopic pill-shaped badge, `text-[10px]
   uppercase tracking-[0.2em]`" (`SKILL.md` §4C).** Declined, and I want this on the record as the
   clearest case of the app being right and my skill being wrong. `frontend-design` F9 is
   *removing* this treatment from nine sites; `design-taste-frontend` and `ui-ux-pro-max` both
   independently endorse the removal from their own rule sets. Three rule sets against one. I
   endorse the removal and will not propose the badge version of it either.
7. **Scroll-interpolated entry animations, staggered mask reveals, `IntersectionObserver` /
   `whileInView` (`SKILL.md` §5C), and the Fluid Island nav with its hamburger morph (§5A).**
   Declined, fifth lens on the entrances. Mechanically, `IntersectionObserver` is a DOM API absent
   on two of three platforms, and a floating pill nav would be a third navigation idea in an app
   that has a bottom tab bar (a platform convention `ui-ux-pro-max`'s `bottom-nav-limit` requires)
   and a fixed sidebar. Also verified by grep: there is no motion layer here at all (zero
   `Animated`, zero reanimated), so this would not be an enhancement — it would be building one.
8. **Magnetic button hover physics — `group-hover` diagonal icon translation, cursor-reactive
   scale (`SKILL.md` §5B).** Declined, and for a reason specific to this review: hover reaches one
   of three platforms, `useHover.ts:1-4` says so, and `ui-ux-pro-max` finding 2 established that
   hover is already the app's **only** feedback mechanism. Adding hover-only craft would widen the
   exact gap that finding is about. The press refinement I *do* support is theirs, noted in §2.4.
9. **"All transitions use custom cubic-bezier curves; no instant state changes" (`SKILL.md` §2,
   §5).** Declined as a blanket rule, partially endorsed as a detail. On press-down, instant is
   correct and `ui-ux-pro-max`'s `tap-feedback-speed` (≤100ms) beats my curve. The only place I
   would spend a curve is the release of a press and the arrival of a cover image — and both of
   those are already theirs (findings 2 and 11), so I claim neither.
10. **Any single progress figure, completion bar, percentage or ring.** Declined, binding —
    `DESIGN.md:309`. **Fifth lens to decline it in advance**, which at this point is less a decline
    than a demonstration that the trap is real: every one of the five skills pulls toward one
    headline number, and the product's one genuine idea is that there are two. Do not propose it.
11. **Everything in `.impeccable/critique/ignore.md`.** Not raised. Three I touched and
    deliberately did not claim: `textFaint`'s 3.80:1 (finding 4 and the §2 ruling on F9 concern
    size, casing and radius, never contrast), the hero gradient's white-text ratios (finding 3
    concerns the *fill*, not the text on it, and makes no conformance claim), and the segmented
    control's ARIA roles. **One correction rather than a decline:** `ignore.md:37-39`'s stated
    premise — that `app/series/[id].tsx`'s 44dp comment is contradicted by a `minHeight` sitting on
    the parent `ScrollView` — is **false as of this build**. I measured the chip at 88 device px /
    2× DPR = **44 CSS px** in `series-detail__390__light.png`, delivered by the cross-axis stretch
    that `[id].tsx:890`'s deliberate absence of `alignItems` produces. `ui-ux-pro-max` f8 is
    correct, Preview is the broken screen, and that paragraph of `ignore.md` should be rewritten so
    the next review does not re-derive it.
12. **A full visual redesign, a dealt style, a new palette, or a restructured information
    architecture.** Declined — fifth lens, and from the one position that makes it worth something.
    My skill's §1 carries a "Variance Mandate" instructing me never to produce the same aesthetic
    twice; applied to an existing product that is an instruction to churn a brand that is already
    better argued than anything I could deal it. `DESIGN.md` reasons where a generated system
    asserts. The gap here is between a good document and an implementation that outran it in two
    registers, and §3 is my answer to that: three paragraphs, not a new system.
