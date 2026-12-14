# prd/60 — The screen that cannot scroll

**SIGNED OFF AND BUILT 2026-12-14. Steps 1-4 are done; what is left is check `BH`, which is why this
file is still here.** All seven questions as recommended — q1 (a) scroll alone, q2 (a) into flow,
q3 (a) both platforms, q4 (a) the script, q5 (a) the with-error pass, q6 (a) `DESIGN.md` corrected
here, q7 (a) the 240px floor. ⚠️ **One deviation, decided by the user at the build rather than taken
by the session: q2 (a) and success criterion 4 cannot both hold**, because any in-flow attribution
takes height out of the box the column centres in, and as the last child of that column the line
climbs ~204px at a 900px window. The wrapper is therefore **replaced rather than deleted** — a
`flexGrow` column takes the controls, the line sits below it at `paddingBottom: 24` so its bottom
edge is still `H − 24`, and **the column sits 26px higher at every height**, which is the one
accepted visible change. See `build_plan.md`'s banner block for the arithmetic as it was put.

Round forty-one, 2026-11-29. **Inherited candidate**, and the oldest live entry in "What is still
owed": raised 2026-11-21 during plan 48 step 2, where it was measured at six viewport heights, and
carried at the **top** of that list ever since precisely so that it would not be read as one of the
unreproduced symptoms beneath it. The user chose it over three others — `PERSISTED_CACHE_VERSION`'s
missing test, the two subtree-hiding props react-native-web drops, and the dead MAL link that
silently drops an account out of the monthly sweep — all three of which were verified live in the
working tree before the asking and remain in the pool.

**The entry, as plan 48 step 2 left it:**

> **The login screen is unusable below a 504px viewport, and the cause is the attribution rather
> than the column. MEASURED 2026-11-21** — so unlike the entry below this one, it is a **confirmed
> defect**, not a user-seen symptom awaiting reproduction. `app/onboarding/login.tsx`:66 is a plain
> `View` with `flex: 1` and `justifyContent: 'center'` and **no `ScrollView` anywhere**, while
> `MalAttribution` is absolutely positioned at `bottom: 24` and **intercepts pointer events over
> whatever is beneath it**. The column is **400px** at 390 wide, so at **exactly 504** the lowest
> control's bottom edge and the attribution's top edge are both at y=452; below that the "Create an
> account or log in" button is covered and **no click can reach it**, and below 400 the mark itself
> leaves the top of the screen. Neither state is recoverable, because the screen does not scroll.
> **The fix direction, derived rather than guessed:** the first thing to break at *every* mark size
> is a control sliding under the floating attribution, a full **100px before** anything is clipped
> by the viewport. So an attribution that participates in layout instead of floating over it — or a
> `ScrollView` on this screen — would raise the floor at a stroke, where a size choice only moves it
> (504 → 538 at a 110px mark, 598 at 170). **A half-height window on a 1080p screen is ~540px**, so
> this is reachable, not theoretical.

**The entry is right about the defect, right about its arithmetic, and wrong about where the cause
lives — which is the fifth round running in which an inherited entry had to be corrected rather
than built from.** The correction makes the plan *smaller* (one screen, not a shared component),
and it clears a second recorded note at the same time. Its "or" is also the one word in it that
must not be built: the two fixes it offers as alternatives are **both required**, and the reason is
finding 4.

---

## What was verified in the sitting

Six findings. Three change the plan.

**Finding 1 — the defect is live, and the arithmetic derives exactly.** `login.tsx`:66 is still a
plain `<View style={styles.container}>`, `container` at :127 is still
`{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }`, there is **no
`ScrollView` in the file** (`grep -c ScrollView app/onboarding/login.tsx` → 0), and the wrapper at
:143 is still `{ position: 'absolute', bottom: 24 }`. The entry's y=452 was re-derived on paper
rather than read back: the attribution line is `labelSmall` with `paddingVertical: 6`, so ~28px
tall, and its top edge sits at `H − 24 − 28`. A 400px column centred in `H` has its bottom edge at
`(H − 400) / 2 + 400`. Setting them equal: `H/2 + 200 = H − 52` → **H = 504**, and both edges land
at **452**. Overlap therefore begins *below* 504 and grows 1px for every 2px of lost height.

**Finding 2 — the cause is one screen's style, not the shared component.** The entry says
"`MalAttribution` is absolutely positioned at `bottom: 24`". **`MalAttribution.tsx` contains no
positioning at all** — it is a `labelSmall` `Text` with `{ textAlign: 'center', color:
colors.textMuted, paddingVertical: 6 }`, and it participates in layout wherever it is used. The
absolute positioning is **`login.tsx`:143's own `attribution` wrapper**, and
`grep -rn "attribution:" app/ src/` returns **exactly one hit in the whole repo**. The other **nine**
call sites — `app/(tabs)/index.tsx`:924, `discover.tsx`:204, `recommend.tsx`:720,
`app/onboarding/privacy.tsx`:240, `app/s/[slug].tsx`:332, `app/series/[id].tsx`:806,
`src/components/web/WebSidebar.tsx`:73 and the two wide-web-gated ones — render it in flow.
**So this is a one-file, one-screen fix and no other screen can regress from it**, which is a
materially different blast radius from the one the entry implies.

**Finding 3 — the adjacent note that blames the same mechanism on a second screen cannot be right,
and should not be designed against.** The 2026-11-12 sweep recorded, under the tab-bar entry: "at a
200px viewport [the attribution] covered the privacy notice's own 'I understand — continue' button
and no click could reach it". `privacy.tsx`:240 renders `<MalAttribution />` **in flow inside a
`ScrollView`** (`:100`), and `git log -S"position: 'absolute'" -- app/onboarding/privacy.tsx`
returns **no commits**, so that screen has never had a floating attribution. Either the measurement
was taken on a different screen or its cause was something else. **Recorded as a correction to that
note, not as work**: 200px is not a viewport anyone has, and the note already calls itself a note.

**Finding 4 — a `ScrollView` alone does not fix the overlap; it relocates it. This is the finding
that makes the entry's "or" wrong.** An absolutely-positioned child of a `ScrollView`'s
`contentContainerStyle` is positioned against the **content** box, not the viewport. With
`flexGrow: 1` and content shorter than the window the content box *is* the window, so `bottom: 24`
lands in exactly the same place and the 504px overlap survives untouched. With content **taller**
than the window the content box is taller still, so the line sits 24px above the bottom of the
scrollable content — underneath the "Create an account or log in" button, which is the last child
in flow — and is now reachable only by scrolling to the very end. **Both ways the overlap persists,
and one of them is worse than today's.** So the fix is two changes in one step, not a choice
between two.

**Finding 5 — the sibling screens already hold the idiom to copy, and login is the only onboarding
screen without it.** `account.tsx`:364/441/481 (three branches), `privacy.tsx`:100 and
`reset-password.tsx` all use `ScrollView style={styles.screen} contentContainerStyle={styles.container}`
with `screen: { flex: 1, backgroundColor }` and `container: { flexGrow: 1, padding, gap, width:
'100%', maxWidth: layout.onboardingColumn, alignSelf: 'center' }`. `privacy.tsx`'s own comment at
:247 explains why the background and the cap are two styles ("a capped view carrying its own colour
would paint a 480px stripe of it"), and `account.tsx`:437-440's says in as many words that it became
a `ScrollView` "rather than the plain View this branch used to be". **`import.tsx` and
`new-shows.tsx` have no `ScrollView` either, and are out of scope** — neither centres a column and
neither has been measured; see Scope.

**Finding 6 — `DESIGN.md` describes a mechanism this screen does not use, and the plan must not be
chosen in order to make that sentence true.** `DESIGN.md`:261 reads: "The four onboarding screens —
account, privacy, **login**, reconcile — **cap their content at 480px and centre it**". `login.tsx`'s
`container` carries **no `maxWidth` and no `alignSelf`**; what it has is `alignItems: 'center'` plus
`maxWidth: layout.onboardingColumn` on the three *text* blocks individually (`subtitle` :132,
`error` :133, `guestNote` :137) and `minWidth: 240` on the pill. Its own comment at :129-131 says
why, and it is correct: "This screen already centred its column, so the controls were never the
problem — they shrink-wrap. The two text blocks do not." **The visible result matches DESIGN.md; the
mechanism does not.** That matters here only because q1's "adopt the sibling idiom wholesale" option
would make the sentence literally true as a side effect — and **plan 51's criterion 7 is the
standing rule against choosing it for that reason**: the one edit a plan must not make is the one
that vindicates a sentence rather than serving a user. If q1 comes back "scroll only", the
*documentation* is what is corrected, in a line, and no style moves.

---

## Problem

The login screen is the app's gate: `index.tsx` routes every session with no Supabase session and
no guest flag to it, and it carries all three ways into the app — "Continue with MyAnimeList",
"Continue without an account", and "Create an account or log in". **Below a 504px viewport the third
of those cannot be pressed**, because a floating attribution line covers it and swallows the tap;
**below 400px the brand mark leaves the top of the window.** Neither state can be recovered by the
user, because the screen does not scroll: there is nothing to drag, and the covered control stays
covered for as long as the window is that size.

A half-height window on a 1080p display is about 540px of viewport once browser chrome is taken
off, so **504 is a size a real window reaches** — and on web, which is the only platform where a
user chooses their own viewport height, this is the first screen they ever see. The failure is also
silent in the worst way: the button is drawn, in full, in the right place, and simply does not
respond.

## Success criteria

1. At **every** viewport height from 900px down to 240px, **all three** of the login screen's
   controls are hit-testable: a click at the centre of each reaches that control and nothing else.
   (The 240px floor is the one the tab-bar measurement used, so the two sets of numbers are
   comparable.)
2. At every height in that range, no part of the column is clipped and unreachable: content that
   does not fit is reachable by scrolling, and content that does fit is **not** scrollable.
3. The attribution line is still present on this screen at every height, and still reads
   "Data from MyAnimeList" — guardrail #4 is ours by choice, and a fix that drops the line to clear
   the overlap fails this plan.
4. **At every height at or above 504px the screen is pixel-identical to today**, in both
   appearances. This is a bug fix, not a redesign; a change visible at a height that works today
   is a regression, whatever else it improves.
5. `MalAttribution.tsx` is unchanged, and the nine other call sites are unchanged.
6. Zero behaviour change on native. No navigation change, no new dependency, no migration, no Edge
   Function change, no MAL call.

## Scope

**In:**

- `app/onboarding/login.tsx` — the container, the attribution wrapper, and whatever the chosen
  structure requires (one or two new style keys).
- A measurement script under `scripts/capture/`, in the shape the eleven existing `check-*.mjs`
  files already use, so criteria 1 and 2 are checked at every height rather than at the two or
  three a hand would drag to.
- One line of `DESIGN.md`:261 **or** the `container` style, depending on q1 — exactly one of the
  two, never both.

**Out, explicitly:**

- **`MalAttribution.tsx`.** Finding 2 puts the cause in one screen's style; the component is
  correct and is used in flow nine other times.
- **`import.tsx` and `new-shows.tsx`**, the two other onboarding screens with no `ScrollView`.
  Neither centres a column, neither has been measured, and adding scroll to a screen whose
  behaviour nobody has measured is how a bug fix becomes a sweep. If they are worth doing they are
  a pool entry, not this plan.
- **The tab-bar label clipping** (the unreproduced entry directly below this one in "What is still
  owed"). Different screen, no tab bar on login, and that entry's own measurement cleared it at
  every height from 900 to 240.
- **The 76px mark's size.** Plan 48's q3 came back "unchanged", and the entry's own derivation says
  a size choice only moves the floor (504 → 538 at 110px, 598 at 170) where this fix removes it.
- **A `KeyboardAvoidingView`.** `account.tsx` has one because it has text inputs; this screen has
  none.
- **Any visual change at heights that work today** — criterion 4 forbids it.

## Constraints

- **No dev server, device or emulator may be started without the user's consent**, and port 8081
  must be checked before anything starts. That is a standing constraint on this repo and it shapes
  the check: the script is written and handed over, and the user runs it.
- **Metro on this machine does not rebuild on a file change**, and this was found in the *same
  sitting* as the measurement this plan inherits: three runs returned byte-identical bounds while
  the source said otherwise, and only `expo start --clear` picked the change up. **Any measurement
  taken against a warm dev server here is void.** The script must therefore be run after a cleared
  start, and the check says so.
- **No component-rendering test infrastructure exists and none is proposed** — `__tests__/` imports
  `@/components` zero times. So nothing about this fix can be asserted by Jest, and a claim about
  the JSX is made by reading the source or by measuring the browser. This plan's verification is a
  browser measurement; there is no unit test to write.
- `playwright` is still a devDependency (`package.json`:39) and `scripts/capture/` still holds
  eleven `check-*.mjs` scripts plus `shot.mjs`, so the tooling the 2026-11-21 measurement used
  survives the 2026-11-27 deletion of `.design-review/`.
- **No TalkBack, no SQL.** Neither is needed here; recorded so the check is not drafted around one.
- Guardrail #4: the attribution stays, and its wording is ours and does not change.

## Edge cases

- **The error line is a fourth, conditional child.** `login.tsx`:74-78 renders a server error above
  the buttons, and it is `maxWidth: 480` text that can wrap to several lines. Every height
  threshold in this plan therefore **moves up** when an error is showing — which is the worst
  moment for the account link to become unclickable, because an error is exactly when the user
  wants the other path in. The measurement must include a with-error state, and the simplest way to
  reach one is the route param `login.tsx`:27 already reads: `/onboarding/login?error=…`.
- **Content shorter than the viewport must not scroll.** `flexGrow: 1` is what buys this; a plain
  `flex: 1` on a `contentContainerStyle` does not, and `justifyContent: 'center'` has to survive
  the move or the column pins to the top at every normal height — a visible change at a working
  height, i.e. a criterion 4 failure.
- **Overflow under `justifyContent: 'center'` cuts both ends.** Below 400px the column is centred
  on a viewport smaller than itself, so it overhangs top *and* bottom equally, and the top overhang
  is the one that cannot be scrolled back to in some engines. Whatever structure is chosen, the
  measurement at 240px must assert the **mark**'s top edge is reachable, not only the buttons'.
- **The three text blocks' own 480px caps interact with any new container cap.** If q1 adopts the
  sibling idiom, `maxWidth` appears twice on the same subtree; the inner caps become dead but not
  wrong. Dead style is worth removing in the same step or it reads as two competing rules.
- **Dark and light both.** `makeStyles` is theme-aware here and the attribution is `textMuted` on
  `background`; the overlap is a layout fact and theme-independent, but criterion 4's
  "pixel-identical" is asserted per appearance.
- **A very tall, very narrow window.** At 300px wide the `guestNote`'s three lines become five or
  six, so the column grows past 504's premise. The script sweeps heights at one width by default;
  it should take the width as an argument so the user can confirm one narrow case rather than
  trusting that height is the only variable.

## Open questions

**q1 is asked alone.** It decides whether this is a one-step bug fix with no visible change or a
step that also moves this screen onto the sibling idiom, and that changes what the other six
questions are about.

**q1. Does `login.tsx` adopt the sibling onboarding idiom wholesale (`ScrollView` + `flexGrow: 1` +
`maxWidth: 480` + `alignSelf: 'center'`), or take the scroll alone and keep its per-element caps?**
(a) Scroll alone: the container gains `flexGrow` and loses `flex`, keeps `justifyContent: 'center'`,
and the three text blocks keep their own caps. Nothing changes at any height ≥ 504 and
`DESIGN.md`:261 gets a one-line correction naming login's different mechanism. (b) Adopt the idiom:
one shape across all four onboarding screens, the inner caps come out, and `DESIGN.md`:261 becomes
literally true — but the pill button and the mark now sit inside a 480px box and the *centred*
column becomes a *capped* column, which is a visible change on a wide window and therefore needs
its own look. **Recommendation: (a).** Criterion 4 is the plan's own bar, (b) cannot meet it, and
finding 6 is the standing argument against taking (b) for the documentation's sake. **It is still a
question and not a finding**, because "four screens, one shape" is a real value and the user owns
design consistency on this app.

**q2. Where does the attribution go?** (a) Into flow as the last child, exactly as the nine other
sites render it — the wrapper and its one style key are deleted. (b) Out of the `ScrollView`, into
a sibling `View` pinned to the screen below it, so the line stays visible while the column scrolls.
(c) Keep it absolute inside the content container. **Recommendation: (a).** (c) is falsified by
finding 4. (b) keeps a bottom line on screen at all times, which is how the Library and the sidebar
read — but it also reintroduces the exact mechanism this plan exists to remove, just one level up,
and it costs a fixed strip of a viewport that is already too short. (a) makes this screen the tenth
site rendering the line the same way, which is the simpler rule.

**q3. Does the fix apply on native too, or web only?** (a) Both — one structure, no `Platform`
branch. (b) Web only, since a phone's viewport height is not user-chosen. **Recommendation: (a).**
A `ScrollView` whose content fits does nothing on a phone, so (a) costs nothing there and buys the
landscape case and the split-screen case for free; (b) is a `Platform.OS` branch on a screen that
has none, and this repo's own `layout` comment argues against a second layout to keep in step.

**q4. What does the check measure, and who runs it?** (a) A `scripts/capture/check-login-short.mjs`
in the eleven scripts' house shape: sweep heights 900→240, at each one hit-test the centre of all
three controls via `elementFromPoint`, assert the mark's top edge ≥ 0 or reachable by scroll, and
assert `scrollHeight === clientHeight` at heights where the content fits. The user starts a cleared
dev server and runs it. (b) A hand check: drag the window short, try to press the link.
**Recommendation: (a), with (b)'s one drag as its last clause.** The defect was found by
measurement and is invisible to a look — the button is drawn correctly and simply does not respond
— and 2026-11-21's lesson is that a warm dev server here lies. But a scripted hit-test proves the
DOM, and one human drag proves the app; the check asks for both, in that order.

**q5. Does the script also assert the with-error state?** (a) Yes — a second sweep at
`/onboarding/login?error=Something%20went%20wrong`, since the first edge case says every threshold
rises when the error line is present. (b) No; the error is conditional and rare.
**Recommendation: (a).** It is one more loop in a script that already exists by then, and the error
state is the one where losing the account link costs the user the most.

**q6. Is `DESIGN.md`:261 corrected in this plan, or left to a documentation plan?** (a) Corrected
here, in the same commit, as one line naming login's per-element mechanism. (b) Left alone and
logged as a pool entry. **Recommendation: (a)** if q1 is (a) — the sentence is wrong *because* this
plan chose not to make it right, so the correction belongs to this decision and nowhere else. If q1
is (b) the question does not arise.

**q7. Does the 240px floor stay, or stop at 400?** (a) 240, matching the tab-bar measurement's
range so the two sets of numbers can be read together. (b) 400, below which no real window goes.
**Recommendation: (a).** The cost is loop iterations in a script, and the value is that criterion 1
is then true at every height anyone can produce rather than at the heights we expect.

## Steps (provisional until sign-off)

**Step 0 is q1, asked alone.** No file is touched before it comes back.

1. **The structure.** `login.tsx` only: the `ScrollView`, the container's `flex` → `flexGrow`, and
   the attribution into flow (or pinned outside, per q2) with the `attribution` style key removed
   or replaced. One file, two or three style keys, no new import beyond `ScrollView`.
   **Check (the user's):** with a **cleared** dev server (`expo start --clear` — a warm one lies
   here), open the login screen, drag the window to roughly half the screen's height, and press
   "Create an account or log in". It must open the account screen. Failure looks like the press
   doing nothing at all while the button is drawn normally. Then drag it shorter still: the brand
   mark must stay reachable by scrolling, and at a comfortable height the screen must **not**
   scroll at all.
2. **The measurement.** `scripts/capture/check-login-short.mjs`, per q4/q5/q7 — the height sweep,
   the three hit-tests, the no-scroll-when-it-fits assertion, and the with-error second pass. Its
   header carries what it does **not** establish, in the house style: it proves the DOM on this
   machine's browser, not the app on a phone.
   **Check (the user's):** run it against the same cleared dev server; every height reports PASS.
   Failure is any height where a hit-test lands on something other than the control, or where a
   fitting column reports as scrollable.
3. **The documentation line**, per q6 — `DESIGN.md`:261 only, and only if q1 came back (a).
   **No check**: its subject is a document, and document-checks were dropped as a class on
   2026-11-27.
4. **Bookkeeping.** Close the entry in "What is still owed" — it is the first of that list and the
   only confirmed defect in it — carrying findings 2 and 3 forward as corrections rather than
   deleting them, since finding 3 corrects a *different* entry that stays.

**Check letter: `BH`.** Claimed 2026-11-29, and it took **two** re-reads of the letter line to land
on it: this sitting ran alongside the one building plan 59, which claimed `BF` for its step 1 and
`BG` for its step 2 while this PRD was being written. `BG` was drafted into this file and corrected
to `BH` after the line was re-read in the working tree — which is the fourth collision in four days,
and the first where re-reading **once** would not have been enough. **The rule as the warning states
it is right but incomplete: re-read the line immediately before claiming, and again immediately
before writing the claim down.**
