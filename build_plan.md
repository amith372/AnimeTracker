# build_plan.md — AnimeTracker

The order in which work gets built, and what each step is made of. **Tell a session "continue" and
this is the file it reads**: take the first step not marked done, build only that step, end with the
check the user runs, and stop.

> **This file = *what to build next*.** It decides nothing about behaviour — `CLAUDE.md` says how to
> build, and a step's own PRD says what the thing is and why. On any conflict the PRD wins and this
> file is corrected.

**How this file is kept.** It holds only work that is **not yet done**, plus the debts a finished
step handed forward. **A step that lands is compressed to one line the same day** — its name, its
date, nothing else. What it found, what its tests would catch, and the check the user ran belong in
the code, the tests, the PRD or the commit message, each read by whoever needs it rather than by
everyone. Anything a finished step left **unfinished** is the one thing that survives it, and moves
to "What is still owed" or into the step that will pay it. This file is read whole by every session
that asks what to build next, so a paragraph about work already done is charged to every future
session.

**It is tracked, unlike EaseSalary's.** That project keeps its build plan untracked because it means
nothing outside one working copy; here there is one developer and one machine, and a file that
survives a fresh clone is worth more than the tidiness. Gitignore it if that stops being true.

**The ordering principle:** get a correct, verifiable result as early as possible, then make it
touchable. Everything that works without a model ships and is verified before any model exists, so
each feature is complete and useful even if the steps after it are never built.

**Two standing rules, from `CLAUDE.md` and the practices adopted 2026-10-11.** Every step ends with
a check the user runs — written as what to open or press and what failure looks like — and nothing
is pushed until they confirm it. Every expected test figure is derived on paper from the inputs,
never read off what the implementation returned.

---

## Current state, 2026-10-20

**What a session told "continue" should build: nothing.** Plan 18 landed 2026-10-20 and was the
last buildable step in this file. What remains is the check gate above — nineteen checks, every one
of them waiting on the user — and then plan 3 (the region move), which does not start until that
list is empty.

**Plan 18 landed 2026-10-20: the `NONE` chip reads "From watch marks"** (its check is line 20 of
the gate). Three things it settled:

- **The width constraint the plan stated does not exist.** The phone chip row is a horizontal
  `ScrollView`, so a longer label does not clip. Measured against the real font — advance widths
  read out of `PlusJakartaSans_600SemiBold.ttf` at 14px rather than estimated — the five chips need
  **469px of a 360px screen before any rename**: "Forgot" is already cut at the edge and the fifth
  chip already starts ~26px past it. So length costs **scroll distance, not visibility**, which is
  what made the longest of the four candidates affordable. The wide-web register is a 240px
  vertical column where every candidate fit, "From watch marks" with 87px spare.
- **The app's own vocabulary chose the wording** (decided with the user 2026-10-20 from four
  candidates measured side by side). "Watch marks" is already on this screen — the status column's
  own footnote and "Mark all" above the entry list — while "ticks" appears in no user-facing string
  anywhere, and "list" is the word this app uses for the *MAL* list it imports from and pushes to
  (§2, §8), so "Track by list" and "Follow list" would both have read as "track this from
  MyAnimeList", the opposite of what the chip means. The plan's fourth candidate, "From seasons",
  was dropped outright: naming one half is the exact defect being fixed in the long form.
- **The long form was never reachable.** `ADD_STATUS_CHOICES` excludes `NONE`, so nothing renders
  `manualStatusLabel('NONE')` at all — "Auto — from watched seasons" was corrected to "Auto — from
  your watch marks" on principle, not because a user could read it. Three comments that used "Auto"
  as though it were the visible label were corrected alongside it.

**Plans 13 and 15's Detail half landed 2026-10-20 as one step, and its check is outstanding**
(listed first in the gate above). The Detail screen's entry list is now two headed halves —
**Seasons** then **Movies**, through the new pure `groupEntriesByKind` (`src/domain/series.ts`) —
and the row, not the 24px box, is what ticks an entry, with the cover-and-summary popup moved to
its own ⓘ button.

**Four things that step settled or found, each of which would otherwise be re-argued:**

- **Sub-sections, not the toggle the request worded** (decided with the user 2026-10-20). This
  screen has no pagination, so headings show everything at once with no state to hold and nothing
  hidden — which is what `src/components/EntryPicker.tsx` already does in the Add dialog and the
  drop sheet. **The consequence is that plan 13's `CountScope` paragraph does not apply**: nothing
  is narrowed, so there is no lens, and the counter and meter still speak for the whole series.
  `scopedProgressHalves` is untouched.
- **A lone heading is the sub-section form of a dead control.** `groupEntriesByKind` drops an empty
  half, so `groups.length > 1` is the whole test for "the headings mean something" — a seasons-only
  show (most of them, including the screenshot this was asked about) renders exactly as it did
  before. Same rule `progressPhrase` and `meterTracks` already follow.
- **The info popup got its own ⓘ button rather than a long-press** (decided with the user
  2026-10-20), because a long-press is invisible on both registers — the same discoverability
  problem plans 11/17 hit with the hero's hover captions.
- **Two trailing buttons would not fit beside the airing badge, and that is what moved the badge.**
  A fixed 111px "Currently airing" between a flexing title and 2×48px of buttons left the title
  ~49px on a 360px phone. The badge is information, not a control, so it moved under the subtitle
  inside the text block, where it competes with nothing; an airing row's title is now *wider* than
  before this step. The alternative — the `compact` dot-only badge, which nothing in the app uses —
  was rejected because it makes colour the only channel, which `AiringBadge`'s own comment forbids.

**The nesting constraint plan 15 warned about held, and the shape that satisfies it is worth
knowing.** The row is still a plain `View` of siblings, not one `Pressable` wrapping the buttons:
react-native-web turns `accessibilityRole="button"` into a real `<button>` and Paper's two
`IconButton`s render two more. What is new is that the tick `Pressable` carries the row's own left
and vertical padding (so the gutter beside the box ticks too) and that its `accessibilityRole` is
`checkbox`, which is **not** in react-native-web's `roleComponents` map and so renders a `div` —
which is also why the two buttons must stay outside it rather than ride along inside the press
area. Arc rows, having no other control, use reconcile's single-`Pressable` shape outright.

**Plans 11 and 17 landed 2026-10-20 as one step, and its check is outstanding** (listed below).
The Detail screen's exit is now a single `close` button in the hero's top-right corner on both
registers, last in the action row after the heart and the bin, with the destination in its caption
and `accessibilityLabel` rather than in visible words. `src/domain/backDestination.ts` is the map
from "which route is under this one" to what to call it, `src/hooks/useBackDestination()` is the
navigator half, and every exit on the screen — the corner button, `LoadFailure`'s secondary action,
the not-in-library empty state, and leaving after a remove — goes through it.

**Three things that step found, each of which would otherwise be rediscovered:**

- **The nesting is the whole difficulty, and plan 17's table understated it.** The root Stack holds
  the entire bottom-tab group as one `(tabs)` route, so the previous route's *name* is only ever
  `(tabs)` and says nothing about which tab. `routePathBelow` descends into that route's own nested
  state to reach `(tabs)/index` or `(tabs)/recommend`; without the descent six of the thirteen new
  tests fail, which is how it was verified.
- **Plan 17's Discover case does not exist.** Discover never pushes to Series Detail by any route —
  `router` is declared and unused in `app/(tabs)/discover.tsx`, and `series/preview` is pushed only
  from `app/(tabs)/recommend.tsx:223`. So the "add a show from Discover through the preview screen"
  leg of its check is unreachable and is left out of the check below. Only two routes can sit under
  Detail today, and only those two are in the label map; an unmapped route reads a vague-but-true
  "Back" rather than a confident wrong name.
- **There is no long-press caption on a phone, and plan 11 assumed there was.** `HeroActionButton`'s
  caption rides `useHover`, which is a no-op off-web — its own header comment says so and says the
  `accessibilityLabel` is what carries the meaning on touch. So on the phone register the × reads
  as "leave this screen" from the icon and its destination is available to a screen reader only.
  **Decided with the user 2026-10-20: leave it.** The icons are conventional, the heart and the bin
  have always behaved this way, and a real long-press caption is a change to all three controls on
  two screens — its own small piece of work if the phone register ever makes it feel wrong, not a
  rider on a plan about something else.

**One deliberate extension beyond the two plans' wording:** `DetailHeroCard` is shared with
`app/series/preview.tsx`, which carried the same hardcoded "Back to library" and is reached only
from "For you". Deleting the link outright would have left that screen with no wide-web exit, so
`back` became an optional `{label, onPress}` prop — Detail passes none, Preview passes the hook's.

**`prd/7-how-far-and-why.md` is built in full as of 2026-10-20** — all seven steps. Plan 3 (the
region move) is specified in `prd/8-closer-region.md`, awaiting sign-off, and is deliberately
scheduled **last** because its §5 bars overlapping PRD 7. Nothing in the file is blocked.

**`taste-profile` was redeployed 2026-10-20** and the user confirmed the version moved in
`functions list`, so the two halves of step 7 are in step: the annotated dropped lines are read by
the prompt that knows about them. Nothing server-side is owed for this PRD any more — only its
checks. (The deploy needed `--use-api`, as always on this machine: without it the default path
wants Docker and fails quietly.)

**Steps 6 and 7 landed 2026-10-20.** Step 6 is `droppedPenaltyWeight` in
`src/domain/recommendations.ts` — a show abandoned five seasons in no longer condemns its genres as
hard as one abandoned in episode 1 — **and its check is confirmed** (`npx jest`, 499 tests). Step 7
carries the reason and a coarse drop bucket into the model payload, the `v2:` fingerprint and the
prompt; its deploy landed and its check is outstanding. **Steps 1–4 landed 2026-10-19
and step 5 on 2026-10-20**: "Mark all" on the Detail header, the
two-step Add dialog with the shared `src/components/EntryPicker.tsx`, the drop sheet
(`src/components/DropSheet.tsx`) behind Detail's **Dropped** chip, `series.drop_reason` with its
six signed-off codes (`src/domain/dropReason.ts`), and the reason chips
(`src/components/DropReasonChips.tsx`) in both surfaces. The checks for steps 1 and 6 are
confirmed; those for steps 2–5 and 7 are outstanding and listed below. That PRD was **written and signed off in full on 2026-10-19**
(q1 answered C, q2–q8 as recommended, `series.drop_reason` approved as specified), so all seven of
its steps are buildable in order and it covers plans 10, 12, 14 and 16 with plan 15 built into its
picker.

**One rule in that PRD had to split while step 5 was built, and it is worth knowing before the
next UI step reads §3.** `needsEntryPicker` skipped step 2 and the drop sheet for every
single-entry series, which was right while the only question was *how far* — one row holds no
decision — and wrong the moment there was also a *why*, which is a sentence about the whole show.
Black Clover, the show plan 16's request was actually written about, is one entry, so the literal
rule would have denied a reason to the feature's own example. **Decided with the user 2026-10-20:
a one-entry dropped show gets the chips with no picker.** `needsSecondStep` is now the union of
the two questions; the PRD's step 5 section carries the whole finding, including the
`toSeriesPayload` key that was missing and would have lost every reason silently.

**Step 1 chose the Detail header's layout, and plan 13 inherited it unchanged.** The phone register
is a two-row block — label and button on one row, the count above the meter on the next — because
360px cannot hold "SEASONS & MOVIES", "3/5 seasons, 2/3 movies" and a button on one line; the
wide-web row keeps all three. Plan 13 added nothing to it: the headings went *below* the meter,
with the rows they label, which is the only reason that block survived a second control.

Three things it found that change what those four plans cost: **"where did you drop" needs no new
column** at season granularity (the ticks already say it, so the reason code is the only new column
in the whole feature); **plan 14's bulk write exists twice over** and both halves are needed
(`markAllEntriesWatched` reads the cached library so it cannot serve the Add dialog, whose entries
have no ids yet — the pure `entriesToMarkWatched` is already generic enough to); and
**`isRecommendationSource` is one predicate doing two jobs**, so a show manually marked "Currently
watching" is in neither Catch up nor the For-you seed pool, and the one-line "fix" would silently
change what seeds For-you.

**One compliance finding worth keeping past that PRD's deletion:** §4(f)'s bar on handing data to
third parties is qualified **"obtained through the API"**. That is what puts a user-typed reason
code and a tick-derived season point inside the signed-off model payload, and an imported
`list_status.num_episodes_watched` outside it — so episode-level progress is out of scope by
compliance, not merely by cost, and a *user-entered* episode count would be fine where a backfilled
one would not. Every clause `CLAUDE.md` already cites was re-read against the live agreement and
holds.

**Plan 7 is finished**, and so are all five of the fixes that need no PRD — 11, 13, 15 and 17 on
2026-10-19/20, and 18 on 2026-10-20. **Nothing in this file is left to build.**

**No push is owed. The remote is in step with the code** — `npx supabase migration list` on
2026-10-19 shows **eighteen applied on both sides, nothing pending, no drift**, verified after the
user ran `db push` for `20261019020000_series_drop_reason.sql`. That run also settled the other
one this section had listed as owed: `20261019010000_drop_replace_library.sql` had already landed,
which clears the terminal half of plan 7 step 5's step-5 check along with it.

**The lesson those migrations taught, stated once:** a migration that *removes* something
nothing calls can wait in either order, and the seventeenth did. A migration that *adds a column
the client immediately selects* cannot — it and the `SERIES_COLUMNS` change are **one deploy**.
That was learned on `20261019000000_reconcile_reviewed_at.sql`, where every library read between
the commit and the push asked for a column that did not exist, and the eighteenth is deliberately
sequenced that way rather than hoping.

**Both PRDs are finished and both are deliberately still here.** `prd/5-reconcile-at-scale.md`
(all six steps) and `prd/6-draw-the-rollup.md` (all five) have nothing left to write. `CLAUDE.md`
says a PRD is deleted when its last step lands, and the practice this file has settled on instead
is **deleted when its last check clears** — because between those two moments the PRD is the only
written-down form of what the user is being asked to open and what failure looks like, and because
19 source comments cite the two by path (14 and 5). Each says so in its own status header. When
they go, re-point those comments at `DESIGN.md` (which now carries the Meter's rules precisely so
the reasoning outlives the PRD) or accept that they point into git history.

Not buildable yet: plan 2, which is unscheduled, and plan 3, which is scheduled **last** and is
now specified in `prd/8-closer-region.md` awaiting sign-off. **No plan in this file still needs a
PRD written** — plans 10/12/14/16 have `prd/7`, signed off, and plan 3 has `prd/8`, drafted.
Everything left here is a check waiting on the user, and then plan 3.

**How to find the next blocked-but-not-really step: read the PRD, not just this file.** This
section claimed on 2026-10-17 that plan 7 step 5 was blocked outright by its five open questions,
and `prd/5-reconcile-at-scale.md` says of its own step 0 that it "lands whatever §7 decides". The
PRD wins, per `CLAUDE.md`, so step 0 was buildable all along and this file was simply wrong; it
landed the same day. **When this file says a step is blocked, check whether its PRD blocks all of it
or only the part that depends on the open question.**

**Nineteen checks remain as of 2026-10-20**, the newest being plan 18. PRD 7 step 1's was
confirmed in full, and step 4's terminal half cleared on 2026-10-19, leaving only the one thing a
terminal cannot answer.

## The check gate — all nineteen clear before plan 3 starts

**Decided with the user 2026-10-20: nothing of the region move begins until this list is empty.**
A half-verified app across two live Postgres projects is how a defect gets blamed on the move. Tick
them here; **what to look for and what failure looks like is in the bullets below**, one per line
here. Six sittings, ordered so each setup is paid for once.

**Terminal — 10 minutes**
- [ ] 1. `npx jest`, then read `__tests__/reconcileQueue.test.ts`'s comments: every figure derived from the inputs, not read off the implementation
- [ ] 2. `git diff 45f0c62~1 -- __tests__/` — no existing `watched`/`total` figure moved

**Browser, signed in, wide window — one sitting, clears the most**
- [ ] 3. Library loads with both new columns (`reconcile_reviewed_at`, `drop_reason`) — pill and meter unchanged. One look clears two checks
- [ ] 4. The × corner exit and its caption: Library, For you, Catch up, the preview link, a cold `/series/<id>` tab, and Remove from that tab
- [ ] 5. Drop sheet: ticks stick, dismiss is not a cancel, no sheet on a one-entry show, Mark all leaves a won't-watch skipped
- [ ] 6. Drop reasons: six chips, survives a relaunch, unselects; a *new* show added Dropped-with-reason keeps it; one-entry show gets chips and no picker
- [ ] 7. Add dialog: Watched ticks all six, Dropped 3/6 draws, a movie has no step 2, a row taps anywhere, Add stays on screen, Back keeps the choice
- [ ] 8. Meter: a standalone movie (one track), a plan-to-watch show (the empty 0/N — does it read as noise?), and the Library's `COUNT` lens
- [ ] 9. `/s/<slug>` beside your own Library — one show draws the same tracks in both, and the page still renders
- [ ] 10. Detail's entry list: Seasons/Movies headings only on a show that has both, every row ticks from anywhere, ⓘ opens the popup
- [ ] 20. The fifth status chip reads **From watch marks**, not "Auto", and still sits on one line

**Android emulator, light appearance**
- [ ] 11. The phone register of 4–10 and 20 above, plus the emulator half of the Paper-icon fix
- [ ] 12. Empty Library offers somewhere to go; Clear filters resets search and lens too; the guest-exit dialog's count matches the Library
- [ ] 13. "Check for new shows" rows read `Season 1` / `Movie 1`, and a tap in a row's right-edge padding ticks it
- [ ] 14. The four onboarding screens full width, nothing clipped, no margins that were not there before

**Android emulator, dark appearance** — `adb shell cmd uimode night yes`, reload Metro, then `night no`
- [ ] 15. Library → Series Detail (hardest look at the hero) → Discover → For you, in both appearances

**A fresh MAL-linked account** — the only sitting needing a clean account
- [ ] 16. Import runs behind a progress bar to a populated Library, no checklist, banner names a real N, and a relaunch does not re-import
- [ ] 17. The review surface: settle a show two ways, search narrows the list but not the counter, and a relaunch holds every settlement
- [ ] 18. A won't-watch, a manual status and a like all survive "Check for new shows", and nothing anywhere offers to *replace* a library

**Its own sitting, last** — `GROQ_API_KEY=invalid`, redeploy both model functions with `--use-api`
- [ ] 19. "For you" shows the function's own sentence with its HTTP status, not a generic error. **Restore the real key afterwards**

Twenty lines for nineteen checks: line 3 clears two migrations in one look, and line 11 is the
second register of eight. When a line clears, strike it here and compress its bullet below.

**Anything built between now and plan 3 adds its own line to this list** — plan 18 was the last one
still to build (it landed 2026-10-20 and added line 20), and the gate is "everything is checked",
not "these nineteen are". The build order is unchanged: empty this list, then move the region.

**The web register was checked 2026-10-18, and what is left is the phone one.** Cleared that day,
on web: plan 7 steps 1 and 4, plan 7 step 5's step 0, plan 5's onboarding column, all three of
plan 9's steps, the monthly-sync button's (it completes — see the paragraph below; the plan number
this line used to carry was wrong and now collides with the corner-exit plan), plan 7 step 2's
step 2 (its two-track and skipped cases; see its bullet), and the two fixes that session produced. Five of the eighteen need the Android emulator:

- **Plan 18 — the fifth status chip.** The smallest look in the list, and the one to take while
  any Detail screen is already open. The status row's last chip must read **From watch marks**
  rather than "Auto". On **web** it is the bottom of the five full-width chips in the 240px STATUS
  column: it must sit on **one line** with room to spare, and pressing it must still put a series
  back on derived status (pick **Dropped** first, then it, and watch the pill above go back to
  "Watched 3/5 seasons"). On the **phone**, the row scrolls horizontally and this chip has always
  started past the right edge — so scroll the row to its end and confirm the label is whole, not
  ellipsised, and that the other four chips did not move. Failure: a clipped or wrapped chip, a
  chip that no longer clears a manual status, or the word "Auto" surviving anywhere on screen.
  `npx tsc --noEmit` and `npx jest` (537) ran green in-session; neither can see a pixel.
- **Plans 13 + 15 — two headings, and the row as the tick.** The newest, and the one with the most
  to look at on one screen. Open a show that has **both seasons and films**: the list now carries a
  **Seasons** heading and a **Movies** heading, seasons first, the films numbered **Movie 1**,
  **Movie 2** under their own heading — and the counter and meter above are *unchanged*, still
  speaking for the whole series. Open a **seasons-only** show (the six-season one this was asked
  about): there must be **no heading at all**, not a lone "Seasons". Open a **standalone movie**:
  one row, no heading. Then the tick. Tap a row **anywhere but its two buttons** — on the title, on
  the subtitle, in the gutter left of the box — and it should tick; tap again and it unticks. Press
  the **ⓘ** on the right: the cover-art-and-summary popup opens, which is where tapping the title
  used to lead. Press the **×** beside it: the row reads "Won't watch", and neither button may also
  toggle watched. On **One Piece**, every arc row ticks from anywhere in the row, and its header has
  no tick target — only the ⓘ. On a **currently-airing** season, the green "Currently airing" badge
  now sits *under* the subtitle, and the title above it should be **wider** than it was before, not
  narrower. Both registers; on web, open the console and confirm this screen logs **no
  `validateDOMNesting` error** (the shape that caused one is exactly what this step rearranged).
  Failure: a lone "Seasons" heading, a film numbered as a season, a row whose middle does nothing,
  a popup with no way in, ⓘ or × toggling watched as well, a title squeezed to a few characters on
  an airing row, or the counter and meter disagreeing with what the two lists hold.
  `npx tsc --noEmit`, `npx jest` (537, 5 of them new in `__tests__/numberEntriesByKind.test.ts` —
  proven to fail by keeping the empty half, 2 red, and by numbering the whole list once and
  slicing it movies-first, 3 red) and `npx expo export --platform web` all ran green in-session,
  which says nothing about where a tap lands.
- **Plans 11 + 17 — the corner exit and what it calls itself.** The newest. From the **Library**,
  open a show: the top-left arrow is gone and there is an **×** at the right of the hero beside the
  heart and the bin. On web, hover it — the caption reads **Back to library** — then press it and
  you land on the Library. From **For you**, open a show and hover the ×: the caption must read
  **Back to recommended**, and pressing it must land you back on For you, not the Library. Same
  from **Catch up** (one route, so the same words — deliberate). Then open a show from For you,
  *add* nothing and just leave, to confirm the plain case; and separately, from For you tap a card
  that is **not** in your library — the preview screen's wide-web link above the card should also
  now read "‹ Back to recommended". Finally paste `/series/<id>` into a **new browser tab** (a cold
  load, no history): the × must read "Back to library" and actually take you there rather than
  doing nothing. Check the **Remove** flow too — remove a show from that cold-loaded tab and you
  should land on the Library, not sit on a Detail screen for a show that is gone. Both registers;
  on the phone there is **no caption to long-press** (see the finding above), so there the check is
  that the × sits in the corner, the left of the banner is empty, and every one of those exits
  lands on the right screen. Failure: a caption naming a screen you did not come from, an × that
  does nothing on a cold load, an arrow still on the left of the phone banner, the heart or the bin
  having moved out of the corner, or the preview screen losing its link entirely.
  `npx tsc --noEmit`, `npx jest` (532, 13 of them new in `__tests__/backDestination.test.ts` — the
  nesting descent was proven to fail by stopping it at the first segment, 6 of 13 red, and the
  focused-index read by taking the second-to-last route instead, 1 of 13 red) and `npx expo export`
  for both platforms all ran green in-session, which says nothing about where a button goes.
- **PRD 7 step 5 — the reason chips.** Two halves that fail differently. On a show
  with several seasons, tap **Dropped**: the sheet opens with the season list *and* a "WHY DID YOU
  STOP?" row of six chips under it. Pick **Boring**, close the sheet, **force-close and reopen the
  app**, tap Dropped again — Boring is still selected, because it is a column on the row rather
  than anything remembered. Tap it once more and confirm it clears. Then the half that cannot be
  seen on an existing show: from **Discover**, add a *new* show as **Dropped** with a reason, open
  it, and confirm the reason came through the insert — that is the `add_series` path, and a lost
  reason there inserts a perfectly correct row with nothing on it and no error anywhere. Finally a
  **one-season show or a standalone movie** marked Dropped: the sheet must open with the chips and
  **no** season list above them (the 2026-10-20 decision above), and in the Add dialog that same
  show must reach a second step headed "Why did you drop ...?" with no picker. Both registers.
  Failure: a reason that is gone after a relaunch, a reason lost on a newly-added show, a
  one-entry show opening no sheet at all or opening one with an empty picker in it, or a chip that
  cannot be unselected. `npx tsc --noEmit`, `npx jest` (488, 11 of them new — 3 in
  `__tests__/seriesPayload.test.ts`, 2 in `__tests__/dropReason.test.ts` and 6 in
  `__tests__/addChoice.test.ts`; the payload ones and the one-entry predicate were proven to fail
  by sending the camelCase key and by dropping the reason half of `needsSecondStep`) and
  `npx expo export` for both platforms all ran green in-session, which says nothing about what
  reaches Postgres.
- **PRD 7 step 4 — the `drop_reason` column.** **Half cleared 2026-10-19**: the user ran
  `db push`, and `migration list` verified in-session that all eighteen are applied on both sides
  with nothing pending and no drift. **Owed: open the Library and confirm it still loads**, with a
  show's status pill and meter unchanged. Failure is the list erroring on an unknown column —
  which the push should have made impossible, and is exactly why the half a terminal cannot do is
  still worth doing. Nothing in the app reads or writes a reason yet; step 5 is
  what puts the chips on screen. `npx tsc --noEmit`, `npx jest` (477, 6 of them new — 5 in
  `__tests__/dropReason.test.ts`, which holds the TypeScript code list and the SQL `check`
  constraint to each other and was proven to fail by breaking the migration, plus one in
  `__tests__/sharedLibraryFunction.test.ts` keeping a reason off the public page) and
  `npx expo export` for both platforms all ran green in-session, which says nothing about what the
  remote holds.
- **PRD 7 step 3 — the drop sheet on Detail's Dropped chip.** On a show with several seasons, tap
  **Dropped**: the status writes as it always did *and* a sheet opens asking how far you got. Tick
  3 and press **Done** — the pill still reads **Dropped** and the meter and counter read 3/N, which
  is plan 10's whole request. Tap **Dropped** again and dismiss by tapping outside immediately: the
  status is still set and the ticks are still there, because every tick in the sheet is its own
  write and dismissing is not a cancel. Confirm the sheet says so in words (it is the sentence that
  stops a pill which stays "Dropped" reading as a bug). Then try a **standalone movie or a
  one-season show** — there must be **no sheet at all**. Press **Mark all** inside the sheet and
  confirm a `WONT_WATCH` entry is left skipped. Both registers: the phone chip row and the wide-web
  status column open the same sheet. Failure: dismissing reverts the status, the ticks are lost on
  dismiss, the ticks move the pill off Dropped, a one-entry show pops an empty sheet, or **Done**
  is unreachable on the longest show you can find. `npx tsc --noEmit`, `npx jest` (471, unchanged —
  the step adds no pure logic and its one gate is `needsEntryPicker`, already covered) and
  `npx expo export` for both platforms all ran green in-session, which proves it builds and says
  nothing about what it does.
- **PRD 7 step 2 — the entry picker in the Add dialog.** From **Discover**, add a 6-season show as
  **Watched**: step 2 should open with all six already ticked and the row should read 6/6 with no
  second visit. Add another as **Dropped** with 3 ticked — the row reads 3/6 and the meter draws
  it, which is plan 10's whole request. Add a **standalone movie**: there must be **no second step
  at all**. Tap a row anywhere but the box and it should tick (plan 15). Check **Add** is still on
  screen without scrolling on the longest show you can find, and that **Back** returns to the
  status list with the choice intact. Both registers. Failure: the dialog grows past the fold on a
  phone, a single-entry show shows an empty picker, Add is unreachable, or a show added as PLAN
  comes out with something ticked. `npx tsc --noEmit`, `npx jest` (471, 17 of them the rewritten
  `__tests__/addChoice.test.ts`) and `npx expo export` for both platforms all ran green
  in-session, which proves it builds and says nothing about what it does.
- **Plan 7 step 5's step 5 — the destructive re-import is gone.** **Its migration half cleared
  2026-10-19**: `migration list` showed `20261019010000` on both sides with seventeen applied and
  no drift. What is left is the behavioural half. On an account with shows: mark one entry **won't
  watch**, set a **manual status** on a second show, **like** a third, run "Check for new shows" to
  completion, and confirm all three are exactly as you left them — those are the marks MAL cannot
  give back, and the whole point of the deletion. Also confirm nothing in the three-dot menu or in
  that sync offers to *replace* a library. `npx tsc --noEmit`, `npx jest` (460, 4 of them new in
  `__tests__/noLibraryWipe.test.ts`) and the grep for both names all ran green in-session, which
  proves the code is gone and says nothing about what the remote still holds. Failure: a "replace
  existing library" dialog anywhere, or any of the three marks reset.
- **Plan 7 step 5's step 4 — the review surface.** The one with the most to look at, and the one
  that finally lets the queue drain. Open the banner, settle a show two different ways, and
  relaunch. The step's own section has the full **Check:** block. `npx tsc --noEmit`, `npx jest`
  (456, 6 of them new in `__tests__/markAllWatched.test.ts`) and `npx expo export` for both
  platforms all ran green in-session, which proves the screen builds and says nothing about what it
  does.
- **Plan 7 step 5's step 1 — the queue predicate.** Terminal, one minute: `npx jest`. It ran green
  in-session (450 tests, 21 of them new in `__tests__/reconcileQueue.test.ts`), so what is owed is
  the human half — run it, and read the new file's comments to confirm each expected figure is
  derived from the inputs rather than read off the implementation.
- **Plan 7 step 5's step 2 — the `reconcile_reviewed_at` column.** **Half cleared 2026-10-19**:
  pushed, and `migration list` verified in-session showing `20261019000000` on both sides with no
  drift. Owed: open the Library and confirm it still loads, with a show's status pill and meter
  unchanged. Failure is the list erroring on an unknown column — which the push should have made
  impossible, and is exactly why the half a terminal cannot do is still worth doing.
- **Plan 7 step 5's step 3 — import stops gating.** The one with the most moving parts, and the
  one that needs a real MAL account: a fresh MAL-linked account should import behind a progress
  bar and land on a populated Library with no checklist in between, the banner should name a
  number, and a relaunch must not re-import. The step's own section has the full **Check:** block.
  `npx tsc --noEmit` and `npx jest` (450) both ran green in-session, which proves nothing about
  the routing.
- **Plan 7 step 3 — the dark-mode walk.** Emulator only (`adb shell cmd uimode night yes`), and
  the one most worth running: the bug below shipped inside it.
- **The phone register of three already-cleared checks** — plan 7 step 4, plan 5's onboarding
  column and plan 7 step 5's step 0 each ask for both registers, and the wide-web grid and the
  phone list are the same components in different layouts. Also the emulator half of the
  Paper-icon fix.
- **Plan 7 step 2's step 1** — terminal, one minute: `npx jest` and `npx tsc --noEmit` both ran
  green in-session, so what is actually owed is the human half — `git diff 45f0c62~1 -- __tests__/`
  and confirming no existing `watched`/`total` figure moved.
- **Plan 7 step 2's step 2** — **mostly cleared on web 2026-10-18**, measured off the screenshot
  rather than eyeballed: Demon Slayer drew two 5px tracks, the seasons one 555px green + a 1px
  channel of bare `meterTrack` + 138px dimmed of 694px (4/5 seen, 1/5 skipped, to the pixel), the
  movies one solid, and the dimmed tone was exactly `0.4 x green + 0.6 x meterTrack` — the
  composite `__tests__/themeContrast.test.ts` asserts. **Still owed:** a standalone movie (one
  track, no empty seasons track above it), a plan-to-watch show (the deliberate empty 0/N track —
  §7 q5's "does this read as noise" question, which only a screen can answer), and the phone
  register.
- **Plan 7 step 2's step 3** — the meter on the Library's two registers, with the `COUNT` lens.
  Web is enough for the lens half (the Watched X/Y tab's chips exist in both registers); the phone
  list is the usual second register. `prd/6-draw-the-rollup.md` §8 step 3 says what failure looks like.
- **Plan 7 step 2's steps 4 and 5** — the public page's summed bar is gone and the orphaned styles
  with it; open your `/s/<slug>` beside your own Library and confirm one show draws the same tracks
  in both, and that the page still renders at all. Needs the deployed web build or a local dev
  server, not the emulator. (`npx tsc --noEmit` and the `grep` for orphaned style keys both ran
  clean in-session; the page load is the half a terminal cannot do.)
- **Plan 5's Edge Function error messages** — needs the deliberate `GROQ_API_KEY=invalid` deploy
  and a restore afterwards, so it is its own sitting.

Each one's **Check:** block says what to open and what failure looks like. Nothing is pushed until
they are confirmed.

**A hook called outside a component shipped in plan 7 step 3 and ran for a day.** Found 2026-10-18
by the user on web, fixed in `cde12b3`: `PaperIcon` in `app/_layout.tsx` called `useThemeColors()`,
but Paper *invokes* the `settings.icon` callback (`icon({ name, color, size })`, inside the
SettingsConsumer in its own `Icon`) rather than rendering it, so every screen carrying an
IconButton, checkbox or chip threw "Invalid hook call" — in light appearance too, so this was never
a dark-mode bug. **Step 3's own check would have caught it on first load**, which is the argument
for the three emulator checks above in one sentence.

**The monthly sync has never actually worked, and now can.** Found 2026-10-15 while checking
plan 4 step 3: `series`/`series_entries` were granted to `authenticated` only, never to
`service_role` (every table added after Phase 7 got both). So `mal-monthly-sync` — which selects
eligible series, inserts new `TV_SEASON` rows and flips `new_season_available`, all as
service_role — has been failing with "permission denied for table series" since Phase 11, in the
cron run and behind the "Check for new seasons" button alike. `20261015020000_service_role_library_grants.sql`
fixes it and is pushed. **The button completed cleanly on 2026-10-18** — no "permission denied",
which is as far as a check can get on demand. A new season actually appearing is the only way to
know the walk itself is right, so that half is waiting on the world rather than on anyone.

**The live project is in step with the code, and nothing is owed on it** — re-verified
2026-10-19 after the eighteenth migration's push: eighteen applied on both sides, nothing pending,
no drift. `delete-account` was deployed 2026-10-15 (`--use-api`, version 3), which cleared the one
deploy that had been outstanding and picked up both `recommendation_lists` and `shared_libraries`
in its sweep.

**Five functions had been running pre-2026-08-12 bundles, and no longer are** (found and cleared
2026-10-17 by comparing each function's deployed `updated_at` against its own source history —
worth repeating whenever a deploy's reach is in doubt, since `functions list` reports a version but
never which commit it holds). `mal-discover`, `mal-push`, `mal-recommendations` and
`mal-session-exchange` were deployed 2026-08-07 and `mal-monthly-sync` 2026-08-08, while all five
had source changes from 2026-08-12/13 — the whole undeployed delta being plan 5's `describeError`
wrapping plus `_shared/errors.ts` and `malAuth.ts`'s raw-`PostgrestError` fix. Diagnostics only, no
behaviour change, which is why nothing ever surfaced; but it did mean **plan 5's error-message work
was only live in the functions redeployed since 2026-10-14**, and those five still returned the
generic `"<name> failed"`. All five are redeployed (`--use-api`, versions 6/6/6/7/5) and every
function is now in step with its source.

**Everything scheduled, in order:**

1. **Plan 5** — eight small fixes. All eight built; seven checked, and the eighth (the Edge
   Function error messages) needs the deliberate bad-key deploy described above. Nothing in it is
   left to write.
2. **Plan 7** — execute what the design critique found. **All five steps built**: 1 and 4 on
   2026-10-15, 3 on 2026-10-17, 2 (its own five PRD steps) on 2026-10-18, and 5 (its own six) on
   2026-10-17/19. Nothing is left to write; what is left is checks, itemised above. **Read its
   section before any UI work anyway** — it carries a map of every dialog and transient state the
   critique could not see, and that map is the one part of it no step consumed.
3. **Plan 9** — make "For you" fast. **All three steps built and checked 2026-10-18**, nothing left
   to write, and its migration is applied. Changed nothing about what the list contains. Plan 3
   would multiply its gains rather than replace them.
4. **Plan 4** — the public share link. **Done and checked 2026-10-16.**
5. **Plans 10-18 — the fixes asked for 2026-10-19.** Nine of them, all on screens that already
   exist. **Scheduled before plan 3 on the user's instruction, 2026-10-19**: they are small, they
   are what the app is wrong about today, and not one of them is made easier by a faster region.
   Four were specified and signed off by `prd/7-how-far-and-why.md` (10, 12, 14, 16 — seven steps,
   all landed) and five needed no PRD at all (11, 13, 15, 17, 18), of which **11 and 17 landed
   together on 2026-10-20** and **13 with 15's Detail half the same day**. **What is left to build
   is 18**; everything else here is checks. The groupings that mattered, kept as the reason:
   **plans 11 and 17 were the same control**, **plans 13 and 15 were the same entry list on the
   same screen**, and **plans 10, 12, 14 and 16 were one season picker, one "mark all" and one drop
   dialog between them**, with plan 15 a requirement on that picker rather than separate work.
   Build each group in one pass, or the screens end up disagreeing with each other.
6. **Plan 3** — move the Supabase project to a closer region. **Last, by the same instruction**, and
   now specified in `prd/8-closer-region.md` (awaiting sign-off). **Gated on "The check gate"
   above being empty** — the user's instruction, 2026-10-20: everything gets checked before the
   server moves, because a defect found afterwards across two live projects is a defect nobody can
   attribute.
   It is the largest change left and the only one that moves where the data lives. It multiplies
   plan 9's gains rather than replacing them and nothing above waits on it, so it loses nothing by
   going last. **Sequence it after PRD 7 is finished, not alongside it** — PRD 8 §5 says why.

**Unscheduled:** plan 2 alone.

**The order was changed 2026-10-19 on the user's instruction**: the nine fixes asked for that day
(plans 10-18) go before plan 3's region move, which is now last. The numbered list above is the
order; the plan numbers are only the order they were written down in.

**Do not take "the first step not marked done" by file order** — this list is the order, not the
file. The next thing to build is **plan 18's `#` section**, and it is the only one. Every other
remaining heading is unscheduled (plan 2's two), waiting on a PRD (plan 3), or waiting only on a
check.

**Done and checked:** plan 1 (recommendation variety), plan 6 (the sidebar greeting) and plan 8
(MAL sign-in on a localhost dev server, which unblocked every check touching sign-in, linking,
import or push) — all 2026-10-14 — plus six of plan 5's eight items, and **plan 4 in full**
(the public share link, 2026-10-16).

**The live project is set up for the model steps** as of 2026-10-14: the `taste_profiles` and
`model_call_quota` migrations are applied, `taste-profile` and `taste-candidates` are deployed,
`GROQ_API_KEY` is set, and Global ZDR is on. Both functions were **redeployed 2026-10-16 on
`openai/gpt-oss-120b`** after Groq retired the previous model — see "What is still owed" for why a
hardcoded model id is a dated fact, and the commit for why a reasoning model is not a drop-in swap.
**Deploying an Edge Function from this machine needs `--use-api`** — Docker isn't installed, and
without that flag the deploy fails in a way that is easy to scroll past, leaving the client to get
a 404 that surfaces as a generic error.

**Everything is pushed, as of 2026-10-16.** The 72-commit backlog that had been sitting unpushed
since `244f20f` went up when plan 4 was finished, on the user's explicit say-so, and the two
commits after it the same way. The old "push once we are done with the current build plan"
condition is spent; **ask before the next push rather than assuming it carried over**, since it
was granted for a backlog that no longer exists.

**Two things the deployed web build needs, set on Render and not in this repo** (confirmed live
2026-10-16): `EXPO_PUBLIC_SITE_URL` as a *build-time* environment variable, since Expo bakes
`EXPO_PUBLIC_*` into the bundle and `.env` is gitignored; and the SPA rewrite `/*` →
`/index.html`, without which a cold `/s/<slug>` is a 404 because it is not a file.

**Two different plans were numbered 7 on 2026-10-14** — the design critique's and the OAuth fix's
— because they were written into this file from two directions on the same day. The OAuth one was
renumbered to 8, since the design-critique plan is cross-referenced from three other sections and
it from one. Check the highest existing number before adding a plan.

Last shipped before this plan existed: Phase 12's direct-Postgres cutover and web build
(2026-08-12), plus the UI fixes in commits up to `244f20f`. `PLAN.md` holds that history.

## What is still owed

Carried forward from finished work. None of these is a defect, and none is scheduled.

- **`groupIntoSeries` drops `ova`/`ona`/`special`/`music` entirely** rather than grouping them.
  Fine for the library today, but it means an ONA recommendation silently produces no row — which
  will quietly lower step 7's yield. Its own piece of work if it ever matters.
- ~~**Step 7's degrade path has never been exercised.**~~ **Observed in the wild 2026-10-15**, and
  it held: Groq decommissioned `llama-3.3-70b-versatile`, the card reported the provider's 404 on
  its own line, and the rest of the screen carried on — which is exactly what the branch was
  written to do. The deliberate test (revoke the key, refresh) was never needed. Fixed by moving
  both functions to `openai/gpt-oss-120b`; see that commit for why a reasoning model is not a
  drop-in swap. **The lesson worth keeping is that a hardcoded model id is a dated fact**: Groq
  retires them without notice, the symptom is a 404 nobody sees until a user presses the button,
  and the fix is two constants plus a deploy.
- **Phase 13's list-performance cleanup** is still open in `PLAN.md` and untouched by this plan.
- **`src/theme/colors.ts`'s `shadows` use the deprecated `shadow*` style props.** react-native-web
  warns on every web dev run ("shadow* style props are deprecated. Use boxShadow"). Nothing is
  broken — the shadows render — but it is not a find-and-replace either: `shadow*` is still the
  correct API for native iOS, while `boxShadow` is the web/new-architecture one, so a fix needs
  platform handling rather than a swap. Its own small piece of work.
  Two other warnings on the same run are **not ours** and should not be chased: `props.pointerEvents
  is deprecated` (no match anywhere in `app/` or `src/` — it comes from Paper or Expo internals) and
  the `useNativeDriver` notice (Paper's animations on web, where there is no native animation
  module). Checked 2026-10-14.
  For the avoidance of a future false alarm: **"Development-level warnings: ON. Performance
  optimizations: OFF."** on a web dev run is react-native-web's normal dev banner, not a
  misconfiguration. A production export flips it.
- **An account that linked MAL before 2026-10-14 and never signs in through MAL again has no
  `mal_username`**, so its sidebar reads "Welcome back" rather than a name. This is the single case
  plan 6's dropped step 2 (`mal-me`) would have covered. It cannot arise for an account created by
  "Continue with MyAnimeList", since that path signs in through MAL by definition; it needs an
  email/password account that linked MAL once, long ago. Worth a backfill function only if such an
  account turns out to exist.
- **`MAX_RECOMMENDATIONS` is a ceiling the list only reaches with a large enough library.** Step 8
  made the slice count real rows, but the pool is supply-limited: candidates come from one
  `anime/{rootMalId}?fields=recommendations` call per watched series, so a small library cannot
  fill 60 no matter what the budget is. Growing supply (second-degree recommendations, or every
  entry rather than each series' root) is a real option and its own piece of work.
- **`buildGenreAffinity`'s positive half cancels tag frequency rather than correcting for it**
  (found while building step 3). Dividing a tag's accumulated weight by how many of *the user's*
  series carry it yields the mean weight per carrying series, so in a library with no `liked`
  series every watched tag lands at exactly 1.0 and the profile only distinguishes which tags
  appear at all. Its comment claims a TF-IDF-style correction, which needs the tag's frequency in
  the *corpus*, not in the user's own list. Not a defect — "which tags appear in your library,
  weighted by what you liked" is a real if blunt signal, and step 3's negative half is built to be
  frequency-sensitive on its own terms. Fixing it is a behaviour change to the positive half and
  wants its own step, probably folded into step 5 when the other taste axes land.
- **One Supabase-side item from Phase 12 is still unverified**: the Render static site connected.
  Settled 2026-10-11: anonymous sign-ins are enabled, and `20260812000000_direct_postgres.sql` is
  applied on the remote with the CLI's migration history repaired to match. A stale throwaway user
  `178e75f9…` is still in `auth.users` and can only be cleared from the dashboard — its session is
  gone, so nothing can sign into it from the app. That orphan has a cause rather than being a
  one-off, and plan 5's guest-exit item is what stops the app minting more of them. Never `db push` a migration here expecting a
  no-op: `create policy` and `cron.schedule` are not idempotent.

---

# Plan 1 — Recommendations with deeper taste and real variety · **done 2026-10-14**

Nine steps (0–8, including 5½), all built and checked. `prd/1-recommendation-variety.md` was
deleted when step 8 landed, as planned, so `git log` is where its reasoning lives; what it left
owed is in "What is still owed" above.

---

# Plan 2 — The practices adopted 2026-10-11 · **not scheduled**

Approved alongside plan 1 and independent of it. Step 0 above is the fourth of these and is in
plan 1 only because it must exist before anything else is committed.

### Split the feature specs out of `CLAUDE.md`
Move §1–§8 into a `SPECS.md` read on demand, with a "Where to read" table and grep anchors in
`CLAUDE.md`; strip superseded-phase archaeology, which `PLAN.md` and git already hold. Roughly
halves what loads into every session. The rule that comes with it: a new decision replaces the old
wording outright, and how a rule came to be lives in the commit message.
**Check:** open a new session and confirm it can still find the push rules and the status-derivation
table without being told where they are.

### `docs/agents/domain.md` + `docs/agents/issue-tracker.md`
Two short files telling installed skills that `CLAUDE.md`/`SPECS.md` are the domain model and this
file is the work list, so `mattpocock-skills:domain-modeling` and friends stop looking for
`CONTEXT.md` and `docs/adr/`.
**Check:** invoke the domain-modeling skill and confirm it reads the right files instead of
proposing new ones.

---

# Plan 4 — A public, account-free share link for your list · **done 2026-10-16**

Four steps, all built and checked. `prd/2-public-share.md` was deleted when the last one cleared,
as planned; its decisions live in **CLAUDE.md §9** and the rest is in `git log`. What it left owed
is in "What is still owed" above.

---

# Plan 3 — Move the Supabase project to a closer region · **specified in `prd/8-closer-region.md`, awaiting sign-off; still scheduled last**

Asked for 2026-10-11: loading is slow, and the suspicion is that the Postgres region is far away.
**It is, and the PRD measured it rather than assuming it.** The project is in **`ap-southeast-2`
(Sydney)** and this machine is in Israel — close to the worst pairing available. Read
`prd/8-closer-region.md` for the whole thing; it is written as a **runbook**, because almost none of
this is code and most of it only the user can run. What that PRD settled, so none of it is
re-derived:

- **The premise holds: region cannot be changed in place.** Supabase's project-transfer page is
  explicit that transfers "cannot be used to transfer between different regions", and the CLI has
  no such command. So it is a new project plus a migration, as suspected.
- **The paid "Restore to a New Project" clone cannot change region** — "the data will remain in the
  same region as the source project". This matters because Supabase's own migration index says
  migration is "primarily for changing regions" and then points paid users at exactly that feature.
  **The docs contradict themselves**; the logical `db dump` route is the only one that moves region.
- **`auth.users` does not come across** on that route (`db dump` ignores the `auth` schema), and
  every `series.user_id` is an FK to it. That is the blocker, and the PRD's answer is re-register
  plus a `user_id` remap rather than hand-carrying a Supabase-managed schema between two platform
  versions.
- **The nearest AWS region is 12ms away and Supabase does not offer it** (`il-central-1`). **Region
  decided 2026-10-19: `eu-west-3` (Paris)**, on a 20-sample interleaved measurement — Paris p50
  60.7ms against Frankfurt 65.2ms, versus **Sydney's 349ms**. Either would have been fine; the gap
  is 1.6% of the saving. **The trap worth carrying: pick the *specific* region, never one of the
  three general ones** ("Central EU (Frankfurt)" is a different dropdown entry from `eu-central-1`),
  because a general region gives up read replicas *and* Management-API access — which is what
  `supabase projects list` and most of the PRD's verification run on.
- **Plan 3's old check was unmeasurable** and is corrected in the PRD: an unauthenticated
  `/rest/v1/` request is answered **at the edge** and never reaches the region, so it reads as a
  pass on a project that never moved. The probe has to be authenticated against `api_cache`, the
  one `anon`-readable table.
- **The `20260812000000_direct_postgres.sql` worry this section used to carry is settled** — it is
  applied with the migration history repaired (2026-10-11), and `migration list` showed no drift on
  2026-10-19. Nothing is owed there.
- **Three things the docs call manual, this repo already automates**: the Realtime publication, the
  extensions and both `pg_cron` schedules are all in `supabase/migrations/`, so re-pushing restores
  them. A real dividend of schema-as-code.

**Sequence it after PRD 7 entirely**, never alongside: that PRD landed and pushed the eighteenth
migration on 2026-10-19 and its step 7 may yet want another, and a half-applied schema across two
live projects is how the two diverge silently.

---

# Plan 5 — Eight things found 2026-10-14 · **all eight built; seven checked, the error-message one outstanding**

Found while checking plan 1 step 8, then while looking at the Account screen and the Library on a
wide monitor. Fixes and copy, not features, so none of them needed a PRD. **Nothing here is left
to write.** Six are built and checked, one line each below; the two that still carry a **Check:**
block are the only thing holding the plan open.

Nested `<button>` on Series Detail · **done + checked 2026-10-14**
The hero's heart and trash were unclickable · **done + checked 2026-10-14**
The ⓘ button duplicated the summary · **done + checked 2026-10-14**
Discover's Add dialog truncated the synopsis · **done + checked 2026-10-14**
A guest had two ways out and only one deleted anything · **done + checked 2026-10-15**
The wide-web Library grid laid out 6 cards, then 1 · **done + checked 2026-10-15**

### Edge Function error messages were unwrapped and then discarded · **built 2026-10-14, deployed everywhere 2026-10-17, check outstanding**
`invoke()` throws `UserFacingError` when the response status is anything but a catch-all 500, so
the sentence a function deliberately wrote for the user survives `userFacingMessage()` instead of
being replaced by a generic fallback. **The status is the tag**: every branch that worded its own
error returns a deliberate status, every handler's catch-all returns 500 with `describeError(e)` or
a raw PostgrestError message. `isUserFacingEdgeStatus` in `src/repositories/errorMessage.ts` is the
rule and `__tests__/errorMessage.test.ts` holds the functions to their half of it — a developer
string returned at 403 would otherwise land in a Snackbar with nothing to notice it. Both model
functions log Groq's body and return only the provider-refused sentence with its status, since the
status is what distinguishes a revoked key from a rate limit and the body is developer JSON.

**Check:** `supabase secrets set GROQ_API_KEY=invalid`, redeploy `taste-profile` and
`taste-candidates` (**with `--use-api`** — no Docker on this machine, and without the flag the
deploy fails quietly), then open "For you". The notice must be the function's own sentence, naming
the provider and carrying the HTTP status it got back. Put the real key back afterwards. Failure: a
generic "something went wrong" instead, or developer JSON reaching the screen.

### The Account screen stretched across a wide monitor · **built 2026-10-14; web checked 2026-10-18, phone register outstanding**
The four onboarding screens cap their content at `layout.onboardingColumn` (480) and centre it,
with the page background moved to a full-bleed parent so the cap doesn't paint a 480px stripe of
Warm Paper on the navigator's own background. **One number, not two**, settled by an `$impeccable`
run: the privacy notice is set at `bodyMedium`'s 14px, so 448 of content is ~64 characters, and 480
is the Discover searchbar's existing cap rather than a fifth unrelated width. Recorded in
`DESIGN.md`'s wide-web register, including why it is the one entry there *not* gated on the 900px
breakpoint — the same style is already correct on a phone. `login.tsx` needed no column (its
controls shrink-wrap) but its subtitle and error text did, which matters more now that an Edge
Function's own sentence reaches them verbatim. `reconcile.tsx` got the cheap version, one wrapper
around count, list and button, since plan 7 step 5 rewrites that screen.

Measured over CDP at 1920 / 900 / 390 / 320: the column is 480 and centred above the cap, full
width below it, `scrollWidth == clientWidth` at every one. **A headless screenshot at 390 looked
like it overflowed and the measurement says it doesn't** — the window-size screenshot crops a wider
layout viewport. Privacy and reconcile both need a session, so neither could be reached headlessly;
they share account's verified container exactly, which is why your check is what covers them.

**Check:** maximised browser, then the four onboarding screens — login, account, the privacy
notice and reconcile. Content sits in one centred column rather than stretching the full width, and
no screen scrolls sideways. Then the same screens on the Android emulator: there the column should
simply be full width, with nothing clipped. Failure: a screen whose text runs the whole width of the
monitor, a 480px stripe of a different background colour behind the column, or a phone layout that
now has margins it didn't have before.

# Plan 6 — "Welcome X" in the web sidebar · **done 2026-10-14**

Both halves checked. `prd/3-welcome-greeting.md` deleted. Step 2 (`mal-me`) was dropped on
evidence — "What is still owed" has the one case it would have covered.

# Plan 7 — What the design critique found · **all five steps built 2026-10-15/19; checks outstanding**

From the `$impeccable critique` run of 2026-10-14 over the whole user-facing UI, both registers.
Scored 23/40 against 24/40 in August — flat, but P0s went 2 → 1 and Error Recovery climbed on the
back of `errorMessage.ts` and the shared `LoadFailure`. Full report, with the per-heuristic table,
the persona walkthroughs and the arithmetic behind every contrast figure:
`.impeccable/critique/2026-10-14T10-58-29Z__app-tabs.md`. Read that rather than re-deriving it.

**Two decisions were taken the same day and are already written down, not pending:**
- **WCAG conformance is out of scope** for a private non-commercial app. `DESIGN.md`'s Faint Ink
  bullet now records the measured figures (3.80:1 on Warm Paper) instead of the false AA claim it
  carried, and `.impeccable/critique/ignore.md` lists what future critiques must stop raising.
  A future session must not "fix" these contrast values: leaving them is the decision.
  Three things were deliberately **not** ignored and are still live — the ~32dp status chips, the
  six unlabeled icon-only `IconButton`s, and `onPrimary` (step 3 below). Each fails for every
  user, not only an assistive-technology one; `ignore.md` says so in full.
- **`userInterfaceStyle: "light"` was not deliberate.** Step 3 turned it off, and found the premise half wrong on the way — see its section.

## What the critique never saw — point the next run at these

Asked for 2026-10-14. The run read the UI as it renders at rest, so **every transient surface was
invisible to it**: a dialog that is only mounted while a state flag is true, an error state that
needs a failure to produce, a hover style that needs a pointer. These are a large share of what the
app actually is, and several are the moments that matter most — a confirmation before a
hard-to-reverse action is exactly where clarity is worth the most. Hand the next run this list with
how to reach each, rather than asking it to find them.

**Dialogs, and what opens each:**

| Where | Dialog | How to open it |
|---|---|---|
| Library | More menu | the ⋯ button in the header |
| Library | Remove series | the remove action on a series card |
| Library | Push to MyAnimeList | the push button — only visible when MAL is linked |
| For you | Genre / Sort / Type / Length | the four filter chips above the list |
| Series Detail | Remove series | the trash icon in the hero |
| Series Detail | Entry image + summary | tap an entry's title (`EntryImageDialog`) |
| Preview | Full summary | tap the summary blurb (both registers) |
| Discover | Add series | tap any poster tile (`AddSeriesDialog`) |
| Reconcile | Replace existing library | import when a library already exists |
| Account | Delete everything | the delete action — the most destructive dialog in the app |

**Non-dialog states it also could not have seen:** every screen's loading and progress text
(Recommendations has three distinct stages with counts); empty states (an empty Library, a filtered
list with no matches, Catch up with nothing outstanding); error states and their Retry; Snackbars;
web hover styles on cards, nav rows and poster tiles; Discover's full-screen search mode; the taste
profile card in each of its four states (not enough signal, generating, generated-collapsed,
generated-expanded); and the reconcile screen at real scale, which step 5 below already covers.

**All five steps are built.** Compressed per this file's own rule — what each one found, decided
and nearly got wrong is in its commit, its tests and (for steps 2 and 5) its PRD, each read by
whoever needs it rather than by every session. What survives below is only the part a reader still
needs: the **Check:** blocks the outstanding checks above point at, and the forward-looking notes
no step consumed.

### Step 1 — Make the movie half of the rollup tell the truth · **done 2026-10-15, checked 2026-10-18**

### Step 2 — Draw the rollup · **done 2026-10-18 (`prd/6-draw-the-rollup.md`, all five steps); its step 2 checked on web, four checks outstanding**
The PRD holds the step list, all five answered §7 questions and every decision; `DESIGN.md` holds
the Meter's rules, its "Progress — two forms" section and the Don't against any future surface
summing the two halves — put there by step 5 precisely so the reasoning outlives the PRD. The four
outstanding checks are itemised above, and the PRD's §8 is where each one's detail is written. Two
cheap-to-revisit choices are recorded there rather than here: the meter carries no per-half labels
(a word per track does not fit a ~110px grid card), and the reconcile group header and the Detail
hero pill deliberately get no meter at all.

### Step 3 — Turn native dark mode on · **built 2026-10-17, check outstanding**
`"userInterfaceStyle"` is `"automatic"`, `onPrimary` and `heroGradientStart` are palette tokens,
and 12 tests in `__tests__/themeContrast.test.ts` hold the palette's contrast obligations as
arithmetic — including the 2.54:1 white-on-pale-blue regression itself, so that pairing can never
ship again. The commit carries the finding that reframed the step (Android had followed the system
appearance all along, because `expo-system-ui` is absent and the app.json key is ignored without
it, so this was a live bug rather than unreachable code) and the classification of all 33
white/black literals.

**The trap it leaves:** a future `"light"` or `"dark"` in `app.json` will be **silently ignored on
Android**, since `expo-system-ui` is deliberately not installed. Worth the package only if forcing
an appearance ever becomes a requirement.

**Check:** on the Android emulator, `adb shell cmd uimode night yes`, then reload Metro — **no
rebuild needed**, since the app.json key is ignored on Android and everything else is JS. Walk
Library → Series Detail (the hero is the one to look hardest at) → Discover → For you, then
`adb shell cmd uimode night no` and walk it again. Failure: white-on-pale-blue text on any filled
chip, badge or button; a washed-out light hero banner with unreadable white text on it; a
light-mode card stranded on a dark page; or a status dot that changes hue between appearances
(status colours are appearance-invariant by design, and a test now holds them to it).

### Step 4 — The empty Library's dead end, and the guest wipe · **done 2026-10-15; web checked 2026-10-18, phone register outstanding**

**Check:** sign in fresh as a guest and confirm the login screen now says, under the guest button,
that a guest list can't be signed back into. The empty Library should offer somewhere to go —
"Find shows to track" reaches Discover, and "Import from MyAnimeList" is offered and reaches
Account. Then on an account *with* shows, set a status filter that matches nothing and confirm
"Clear filters" brings every row back. Finally open Account and press the exit: the dialog names
how many shows would be lost, and the number matches the Library. Do the Library half in both
registers — the wide-web grid and the phone list are the same component but not the same layout.
Failure: an empty Library still offering nothing, "Clear filters" leaving the list empty (it must
reset the search box and the Watched X/Y lens too, not just the chip), or a dialog claiming zero
shows for a library that has some.

### Step 5 — Reconcile at real scale · **done; all six of `prd/5-reconcile-at-scale.md`'s steps landed (step 0 on 2026-10-17, steps 1-5 on 2026-10-19)**
Reconcile stopped being a 250-row onboarding gate and became a persisted, resumable queue over the
real library (that PRD's §3 option B, §7 q1): the import saves what MAL says immediately and lands
on a working Library, `ReconcileBanner` names the number, `app/reconcile.tsx` drains it, and
`series.reconcile_reviewed_at` is what lets it reach zero. The PRD holds every decision and all
five answered questions. Three things in it get asked about elsewhere, so they are here:

- **Plan 14's bulk write exists** — `markAllEntriesWatched(seriesId)`, one statement, with
  `entriesToMarkWatched` (`src/domain/series.ts`) owning what "all" means: seasons and movies both,
  `WONT_WATCH` never. Plans 10/12/14/16 call it rather than writing a fourth copy.
- **Nothing in the app can wipe a library any more.** Step 5 deleted `replaceAllSeries` and dropped
  the `replace_library` RPC, so the only delete the client makes is one series by id and the only
  wipe anywhere is the `delete-account` Edge Function. `__tests__/noLibraryWipe.test.ts` keeps it
  that way — it fails on either name reappearing, or on a `series`/`series_entries` delete filtered
  by anything but an `id`, which is a wipe wearing a different name. It caught one on its first
  run, in a comment written the same hour.
- **A first run force-closed mid-fetch still re-fetches.** Nothing is saved until the walk
  finishes, so this reaches the PRD's criterion 1 only in part. The refetch is cheap (`api_cache`
  is warm from the first attempt) and lands the same rows, so it costs time rather than data; a
  session that wants "re-fetches nothing" has to make the import save incrementally.

**Check (its step 0 — the two cheap defects, outstanding).** Reach the "Check for new shows"
checklist (`app/onboarding/new-shows.tsx`, from the Library's three-dot menu) and expand a show
with both seasons and films — Demon Slayer. Each row's second line should read `Season 1`,
`Season 2`, `Movie 1` rather than `TV Season`/`Movie`, numbered within its own kind. Then tap a row
anywhere other than the checkbox or the title — the padding at the right edge is the test — and
confirm it ticks, and that tapping it again unticks rather than doing nothing. Do it in both
registers. Failure: a row still reading `TV Season`, a movie numbered as if it were a season, a tap
on the row's empty space doing nothing, or a tap toggling twice and so appearing inert.

**Check (its step 3 — import stops gating, outstanding).** On a **fresh MAL-linked account** — or
an existing one with `initial_import_completed_at` cleared — open the app. You should see "Fetching
your MyAnimeList...", then "Reading season and movie details (n/m)..." with a moving bar, then land
straight on a **populated Library**. No checklist, no Confirm button, nothing to tick. The amber
banner should read "N shows look unfinished" with a real number. Then **force-close and reopen** —
it must come back to the Library, not to the import. Separately, from the three-dot menu, "Check
for new shows" should still open its own checklist (titled "New shows on MyAnimeList") and still
say "You're up to date" when there is nothing new. Do it in both registers. Failure: a reconcile
checklist appearing at all on first run; the import re-running on relaunch; the banner showing 0 or
not appearing on a library that has half-watched multi-season shows; "Check for new shows" 404ing
on a route that moved.

**Check (its step 4 — the review surface, outstanding).** With a library that has half-watched
multi-season shows, tap the amber banner on the Library. The screen should list those shows,
longest first, each with its status, its meter and two buttons. On one show press **Watched
everything** — its entries should all tick, its status should read Watched, the row should move
under a "SETTLED JUST NOW" heading with a green tick, and the counter at the top should drop by
one. On a second show expand it and tick one season by tapping the row anywhere (not just the box)
— it should stay in the list, since it is still partial. On a third press **Looks right** — it
should move to the settled group reading "Looks right · Watched X/Y", and the counter should drop
again. Type a show's name in the search box and confirm the list narrows but the counter does
**not**. Then **force-close and reopen the app**, tap the banner again: every show you settled must
still be gone from the queue and the counter must still read what it read before. Do it in both
registers. Failure: the banner still only selecting a chip; a row vanishing the moment you settle
it; the counter moving when you search; a "Watched everything" that ticks a won't-watch entry or
leaves a film unticked; anything you settled being back in the queue after the relaunch.

**Trailing housekeeping, not a step:** `.impeccable/design.json` (generated 2026-08-12) still
describes the pre-warm palette and a "Borders-Not-Shadows Rule" that 10 call sites now contradict,
and documents no dark palette. It is what the detector loads as design context. `$impeccable
doctor` reconciles it. Also worth knowing: the detector contributes **no signal** on this codebase
— proven with a positive control, an RN `.tsx` file with 1.6:1 text at 9px scans clean while the
same patterns as HTML/CSS fire two rules. Do not read a clean detector run here as a pass.

---

# Plan 8 — MAL sign-in that works in dev and production at once · **done 2026-10-14**

Both halves checked: a dev server on localhost completes MAL sign-in and the deployed site still
does. `prd/4-dev-oauth-origin.md` deleted. The one constraint it left behind — that
`oauthOrigin.ts`'s allowlist must never name a routable host, since what such a redirect carries is
a code exchangeable for a session — lives in that file's header and in `__tests__/oauthOrigin.test.ts`.

---

# Plan 9 — Make "For you" fast · **done and checked 2026-10-18**

Asked for 2026-10-14: the Recommendations list takes too long. Measured against the code rather
than guessed at, **the wall time is network round trips, not computation** — and most of them are
to our own Postgres, not to MAL. Plan 3's measurement is the unit: ~390ms per round trip to the
current region, of which ~350ms is the edge→region leg. `src/repositories/apiCache.ts`'s `cached()`
makes one of those *per anime*, and a warm run makes roughly `2 × watched series + 172 candidates +
grouping + closure` of them — several hundred. That is the whole problem, and none of it is MAL's
fault: the shared cache is doing its job, it is just being asked one key at a time.

**Nothing here changes what the list contains**, which is why it needs no PRD and why every step's
check is the same list, faster. `MAX_CANDIDATE_DETAILS` stays at 160 — plan 1 step 8 raised it
precisely so a 60-row list can fill, and lowering it would buy speed with yield. Plan 3 multiplies
all three steps below (~350ms → ~50ms a trip would cut whatever remains by roughly 7×) and is
independent of them; neither waits on the other.

### Step 1 — Stop fetching what the pipeline already holds · **done 2026-10-15, checked 2026-10-18**
`fetchDetailsAndGroup` now takes an optional `preloadedDetails` map and skips the detail fetch for
any id already in it; Recommendations passes the map it ranked from. Discover's callers pass
nothing and are unchanged. The closure-expansion passes still fetch, as planned — those ids are
genuinely new.

**Check:** open "For you" on a warm cache and watch the progress line. `Grouping results (n/N)`
should reach N almost immediately rather than crawling, and the finished list must be *the same
shows in the same order* as before the change — compare the first ten rows against a screenshot
taken first. Failure: a row that was there is missing, the order changed, or the stage still crawls
(the map isn't reaching it).

### Step 2 — One cache read per stage, not one per anime · **done 2026-10-15, checked 2026-10-18**
`cachedMany()` sits beside `cached()` in `apiCache.ts`: one chunked `select … in (keys)`, the
partition, MAL calls for the misses only at the caller's own concurrency, and one array upsert back.
All three stages are on it — the source stage's `recs:`/`detail:` pair (two bulk reads where there
were `2 × watched series`), the candidate detail stage, and each closure pass in
`fetchDetailsAndGroup`. Key space, TTL and version segments are untouched, so no warm cache was
thrown away, and the MAL request count is unchanged in both directions.

Three things worth carrying:
- **The partition is its own module**, `src/repositories/cachePartition.ts`, not a function inside
  `apiCache.ts`: importing `apiCache.ts` pulls in `supabaseClient.ts` and through it AsyncStorage's
  native module, which no Jest test can load. `__tests__/cachePartition.test.ts` pins it with an
  injected `now` and timestamps dated on paper, including a row *exactly* one TTL old — the case a
  `<=` would get wrong. Verified by flipping that comparison: three of its tests fail.
- **`concurrency` is a required option, not a default.** It is the pacing of real MAL requests
  (guardrail #3), so each call site states its own rather than inheriting a number from the cache.
- **The source stage counts a series done only once both its key spaces have settled.** Both bulk
  reads drive one counter, so without that pair count "Checking your watched series (n/N)" would
  reach N twice. A cold run still has 2 × 12 MAL requests in flight, exactly as the old
  twelve-series-wide loop making two calls apiece did.

**Check:** time "For you" end to end on a warm cache before and after. Open the browser Network tab
during a run: requests to `api_cache` should number in the handful, not the hundreds, and the stage
counters should jump in large increments rather than ticking up one at a time. The list is the same
list. Failure: a different list, hundreds of `api_cache` requests still, or a MAL call for
something that was cached a moment ago.

### Step 3 — Keep the finished list; recompute only when taste changes · **done 2026-10-15, checked 2026-10-18**
The finished list is stored in a new `recommendation_lists` table, one row per account, and the
screen hydrates from it on mount. A stored list whose fingerprint still matches the library renders
and costs nothing; one that no longer matches renders *anyway* and the recompute runs underneath
it; nothing stored computes from scratch as before. `useEffect(() => load(), [])` is gone.

The three shape decisions the step asked for, as settled:
- **Its own table, not a column on `taste_profiles`.** `taste_profiles.profile` is `not null`, so
  an account under `MIN_TASTE_VERDICTS` has no row there at all — and those are exactly the small
  libraries whose recommendations still work, since the MAL-tally and genre halves need no model.
  Sharing the row would have meant either denying them the cache or making `profile` nullable. The
  migration's header carries all three reasons.
- **A stale list stays on screen while the recompute runs**, which is the entire point. The
  progress line moves to a `bodySmall` line directly above the rows and the header's refresh
  button becomes a spinner; `ScreenState.LOADING` (which blanks the screen) is reached only when
  there is genuinely nothing to show. A recompute that *fails* underneath a list leaves that list
  alone rather than replacing it with an error — only a first load reports one. The manual refresh
  keeps the list up too: it was pressed on a list the user can see.
- **RLS owner-only**, same policy and grants as `taste_profiles`, and the table is in
  `delete-account`'s sweep — `__tests__/deleteAccount.test.ts` is what fails if a per-user table is
  ever added and the sweep isn't.

Two things worth carrying:
- **The fingerprint is `tasteFingerprint` plus a row-shape version segment** (`r1:`), the same
  convention as `apiCache`'s `DETAIL_CACHE_VERSION`: bump it when what a stored row *contains*
  changes and every stored list rebuilds itself, where otherwise an old row is still valid JSON
  and a new field would read as `undefined` for as long as the library sat still.
- **The taste fingerprint is enough even though the ranking also depends on which shows are
  tracked.** Adding a show to Plan to watch doesn't move it — but the screen already filters
  whatever list it holds against the live tracked-id set on every render, so a newly tracked show
  disappears from a restored list with no recompute at all. A *fresh ranking* after a removal still
  needs the refresh button, exactly as before this step.
  `__tests__/recommendationCache.test.ts` pins that division of labour rather than leaving it to
  the comment, along with the ticks that must and must not invalidate a list.

**The migration is applied** — pushed 2026-10-15 and confirmed against `npx supabase migration
list`, so the check below can run as written. `delete-account` still wants a redeploy (`--use-api`)
to pick up the new table in its sweep; that is belt-and-braces, since the table's `on delete
cascade` is what actually removes the row, and it blocks nothing.

**Check:** open "For you" and wait for the list, then reload the page — the same list appears with
no progress line at all. Now mark the last unwatched season of a show as watched (or like one) and
open "For you" again: it recomputes, and **the old list is on screen while it does**, with the
progress line above it and a spinner where the refresh button was. Press refresh on a loaded list
and confirm the same thing — the list stays put rather than blanking. Finally tick a season that
*doesn't* finish a show (3/5 → 4/5) and reopen "For you": it must render instantly with no
recompute. Failure: a reload still rebuilding from scratch, a like or a finishing tick not
producing a fresh list, a spinner replacing a list that was already there, or a mid-progress tick
costing a rebuild.


---

# Plan 10 — Say how far you got, at the moment you drop a show · **built in full 2026-10-19/20 by `prd/7-how-far-and-why.md` steps 2–5; checks outstanding**

Asked for 2026-10-19: *"When I click 'dropped' maybe worth adding instantly the options of what
you watched instead of going back to the library, clicking on it and then selecting what you
watched."* Five navigations, to say something the user knew at the moment they pressed the button.

The five open questions this section used to carry are **answered in `prd/7-how-far-and-why.md` §7**
(q1 C, q2–q8 as recommended), and what the ticks are worth is its §1 — read there, not here. What
survives for the steps still to come: the sheet has to **say in words that the ticks do not move
the status**, because manual status wins over derivation and a pill that stays "Dropped" after
three ticks otherwise reads as a bug. Step 3 put that sentence in `src/components/DropSheet.tsx`.
How far a user got is **read as of 2026-10-20** — the PRD's step 6 put `droppedPenaltyWeight` on
`DroppedProfileSource`, so the ticks this plan collects now scale the genre penalty instead of
sitting there. The reason still waits: step 5 records one, and step 7 is what carries it to the
taste profile.

---

# Plan 11 — One corner for every Detail control · **done 2026-10-20, with plan 17; check outstanding**

---

# Plan 12 — "Watched partially" in the Add dialog · **built 2026-10-19 by `prd/7-how-far-and-why.md` step 2, check outstanding**

Asked for 2026-10-19: *"when adding new show do add another option: something along 'watched
partially' -> pops up options for which seasons -> then you click on 'save' or 'confirm' and then
it's in the status of 'watching'. 'watched' -> auto checks all seasons."*

**Build it with plan 10, or not at all.** That plan wants the same component for the same reason —
a season picker inside `AddSeriesDialog`, shown after a status choice, so the user says how far
they got at the moment they know it rather than via the Library. Two plans, one picker; whichever
is built first should build it for both.

**It reverses a decision that is written down and tested, which is the part to sign off.**
`applyAddChoice` (`src/domain/addChoice.ts`) deliberately marks **season 1 only** for `WATCHED`,
and its comment gives the reason: "the user is saying 'I've seen this show', and season 1 is the
only part that's safe to assume from that" — a 6-season show would otherwise falsely claim to be
finished. The request's own logic answers that: **once there is an explicit "partially" option,
"Watched" can safely mean the whole thing**, because the user now has a way to say the other
thing. That is a good argument, but it changes `addChoice.ts`'s comment, its behaviour and
`__tests__/addChoice.test.ts` together — none of the three is incidental.

**The open question, and it is not small: should the partial choice really set
`CURRENTLY_WATCHING`?** Setting any manual status costs three things, because manual status wins
over derivation everywhere:

- The pill reads "Watching" instead of "Watched 3/6 seasons", so the count the user just typed in
  stops being shown.
- The show leaves **Catch up** — `getCatchUpEntries` takes only `WATCHED` and `WATCHED_PARTIAL`
  (`src/domain/recommendations.ts:6`), so "I'm 3 seasons into this" would remove it from the one
  list whose job is "what to watch next on it".
- It never enters the **reconcile queue** (plan 7 step 5 excludes every manual status), which is
  correct here — the user has just told us where they are — and worth stating so the two features
  are not read as disagreeing.

Leaving `manualStatus` at `NONE` instead gives "Watched 3/6 seasons", keeps Catch up, and is what
`WATCHED` already does for exactly this reason. The counter-argument is that "Watching" is what the
user asked for and is a truthful thing to say about a show you are partway through. **The PRD
decides; it should not be decided in passing while building.**

**Smaller questions:** does the picker list seasons only or movies too (a series can have both, and
the dual count is load-bearing)? What does a 12-season show look like inside a dialog that already
carries a synopsis? Is confirm required, or does Add commit whatever is ticked? Both registers.

---

# Plan 13 — Split seasons from movies on the Detail screen · **done 2026-10-20, with plan 15's Detail half; check outstanding**

---

# Plan 14 — "Mark all" · **specified in `prd/7-how-far-and-why.md`; both halves built 2026-10-19 (Detail checked, Add dialog outstanding)**

Asked for 2026-10-19: *"an option of 'mark all' for what you've watched of the anime on library or
when you're about to add one"*.

**This is the fourth place the same action has been asked for, and it should be built once.**
`prd/5-reconcile-at-scale.md` §8 step 4 already specifies a per-show bulk "watched everything" on
the review surface; plan 12 wants `WATCHED` in the Add dialog to tick every season; plan 10 wants
the same picker for a dropped show. Four surfaces, one action — a `markAllEntries(seriesId)` that
each calls. Building it a fourth time by hand is how four screens end up disagreeing about what
"all" means.

**It is not a UI-only change, which is the thing to know before scoping it.** There is no bulk
write: `setEntryWatchState(entryId, watchState)` (`src/repositories/AnimeRepository.ts:153`) takes
one entry, and since the Phase 12 cutover every write is a network round trip with its own
optimistic update and its own rollback. "Mark all" on a 6-season show is six of those, six
rollbacks, and six Realtime echoes. A single bulk write — one statement, one optimistic update,
one rollback — is almost certainly the right unit, and it is a repository change, not a button.

**What "all" means has to be decided, not assumed:**

- **Does it include movies?** The dual count is load-bearing everywhere else in the app; a button
  that silently ticks the films too would be the one place it is not.
- **Does it overwrite `WONT_WATCH`?** It must not. A skip is a deliberate decision and already
  counts as resolved — overwriting it would turn one tap into the destruction of several.
- **Is there an undo?** One tap replacing six is exactly where a misfire costs most, and the Detail
  screen already has a `Snackbar` for this kind of thing.

---

# Plan 15 — The row is the tap target, everywhere it isn't yet · **done: the Add-flow half 2026-10-19, the Detail half 2026-10-20 with plan 13; check outstanding**

---

# Plan 16 — Why a show was dropped, and how far in · **built in full 2026-10-20 by `prd/7-how-far-and-why.md` steps 5–7; the step 7 check needs `taste-profile` redeployed first**

Asked for 2026-10-19: *"when someone checks 'Dropped', maybe worth adding a 'where did you drop'
and a 'why did you drop' with a couple of options like 'boring' 'repetitive' 'didn't like the
story' 'didn't like characters' ... and add that to the algorithm of suggestions. I want to click
on Black Clover that I dropped it at episode 60, so I somehow want the algorithm to know that I
gave it 60 episodes out of 170 chance, realized it was boring and moved on."* Asked for a review
first, on the worry that it is too heavy on the model.

**Reviewed: it is not heavy on the model. The weight is in the data model, and the two halves of
the request have opposite costs.** Findings, in the order they matter:

**1. "Episode 60 of 170" cannot be stored today.** The app tracks per-*entry* watch state
(`UNWATCHED` / `WATCHED` / `WONT_WATCH`), never an episode number — `series_entries.episode_count`
is the season's total, and the only per-episode-ish state in the whole app is One Piece's
`watched_arc_keys`. So "where did you drop" is either a new column (`episodes_watched`, with every
write path and the import mapping that implies) or it is answered at **season** granularity
("dropped during season 3"), which the existing data already expresses for free. This is the
single biggest cost in the request and it has nothing to do with the model. **The season-level
version is the one to build first**, and it is nearly free.

**2. The "how far" half needs no model at all, and corrects a weakness the code already warns
about.** · **built 2026-10-20 (PRD step 6), check outstanding.** The finding, kept because it is
the argument for the shape that landed: `DROPPED_GENRE_WEIGHT = 1.0`
(`src/domain/recommendations.ts`) was flat — every drop counted the same, and
`DroppedProfileSource` was `{ genres }`. The Black Clover example is exactly the case that broke:
60 episodes is strong evidence *for* the genre and a verdict against the show, and only the
verdict registered, as a full -1.0 against Shounen and Action. That constant's own comment warns
about a "Shounen wipe-out" and says treat 1.0 as a ceiling. **Scaling the penalty by how little
was watched is arithmetic** — deterministic, unit-testable, zero model calls, and it made an
existing number less wrong. Best value in the whole request, and `droppedPenaltyWeight` is now
that scaling: `1 - resolved/(total + 1)`, a weight in `(0, 1]` that cheapens a deep drop without
ever erasing it. Black Clover, being one unwatched entry, still weighs the full 1 — the app cannot
see its 60 episodes, which is item 1 and is out of scope by compliance as well as by cost.

**3. The "why" half is the opposite: model-shaped, and nearly useless to the genre scorer.** ·
**built 2026-10-20 (PRD step 7), check outstanding.** "Boring", "repetitive", "didn't like the
characters" are verdicts on pacing and execution, not on genre. The only thing a genre scorer can
do with "repetitive" is penalise Shounen — the same wipe-out, now with a justification attached. A
*model* can use it ("bails on long-running battle shounen that repeat arcs"), which is precisely
what `TasteProfile.avoids` is for. So the reason codes feed the profile and the ranker does not
read them directly — the second half of that sentence is now a test
(`__tests__/tasteProfileFunction.test.ts` reads `src/domain/recommendations.ts` and finds no reason
in it) rather than a convention.

**4. Model cost of carrying them: effectively nil, with one trap.** `TastePayload` is three lists
of title strings; "Black Clover — boring, dropped in season 3" is a few tokens on a call that
already happens and is cached by `source_fingerprint`. The trap is the fingerprint itself:
`tasteFingerprint` is `rootMalId:bucket` per series, so whatever is added has to go into it, and
**anything that changes often then costs a model call every time it changes**. A reason code and a
season number change rarely — fine. A live episode counter would regenerate the profile *and* the
recommendation list on every episode ticked, which is the "too heavy" the question was about.
**Keep continuous progress out of the fingerprint, or bucket it** (quartile, say) so ordinary
watching costs nothing.

**5. One compliance question, to be signed off rather than assumed.** The PRD's position is that
the model receives title strings read from our own Postgres *and nothing else*, and
`__tests__/tasteProfileFunction.test.ts` asserts the function imports no MAL helper. An episode
count is MAL-derived data sitting in our database; the same argument very likely covers it, but it
widens a payload that was signed off as titles-only. Read the agreement again rather than
recalling it, per the standing practice.

**6. It shares a dialog with plan 10.** That plan is already "say how far you got, at the moment
you drop a show" — the "where" half of this request *is* plan 10, and the "why" half is one more
control in the same place. Build them together.

**A fixed set of reason codes, never free text** — the user proposed options rather than a text
box, which is also the right call for the payload: an enum is bounded, translatable and carries no
personal detail, where a free-text box would send whatever someone typed to a third-party model.

---

# Plan 17 — The back link names where it actually goes · **done 2026-10-20, with plan 11; check outstanding**

---

# Plan 18 — "Auto" does not say what it does · **done 2026-10-20; check outstanding**
