# PRD 19 — The track nobody hears

**Status: all three steps done 2026-11-09, the day the PRD was written. Both checks are unrun, and
step 3's needs TalkBack on the emulator** — which is why this file is still here: it is deleted once
its checks have been run, not merely once its last step lands. Step 2's check is `npx jest`,
`npx tsc --noEmit` and `ProgressMeter.tsx`'s comments read against the Problem table below; step
3's is the TalkBack pass at the end of this document.

**One correction to the Scope below, found in the building.** "Each already builds its label from an
array it joins with `', '`, so each is one more entry in that array" is true of the two Library
labels and **not** of the reconcile row, which was a template literal — as this document's own
Constraints say two sections down. It was grown into the array form rather than given a conditional
append, because a conditional append is what grows a dangling `", "` the first time someone edits
it.
**Plan 35.** Carried in `build_plan.md`'s "What is still owed" since 2026-11-07, where it arrived
from plan 26's correctness review; written into `DESIGN.md`:437 on 2026-11-08 as the hole it is,
which is what plan 26's documentation half owed. **The code fix is what is owed now.**

Asked for by the user 2026-11-09, chosen over the §4(f) policy-change half (which needs a migration)
and the `ova`/`ona` grouping gap.

---

## Decisions, 2026-11-09 — this is step 1, and it is done

All three open questions below were answered with their recommendation.

1. **A `WATCHED_FORGOT` series announces nothing.** The function returns `''` for it, so that one
   configuration keeps a silent track. The reasoning is the one that decided it: the app suppresses
   those counts on every surface that could show them, and announcing them only to a screen-reader
   user would be the app saying to one group of people what it deliberately withholds from
   everyone else. **This is the decision that shapes the function** — the other two are wording.
2. **The phrase is worded for speech: "3 of 5 seasons".** A new function beside `progressPhrase`,
   built from the same halves in the same module and tested alongside it. `progressPhrase` itself
   is untouched, because `statusLabel` builds visible text from it.
3. **The phrase goes before the "New season available" clause**, so a Library row reads title →
   status → progress → alert.

**What the sign-off also recorded, so it is not discovered later:** nothing here changes a
character of visible text, and the two counting rules are not reconciled. The announcement carries
**the meter's** numbers — the plain tally — because on every row this touches there is no visible
number to disagree with. Where there is one (`WATCHED_PARTIAL`), nothing is appended at all.

---

## Problem

`src/components/ProgressMeter.tsx` is `accessibilityElementsHidden` and
`importantForAccessibility="no-hide-descendants"`, on a warrant written into the component itself:

> Hidden from assistive tech on purpose: every surface that draws this already spells the same
> counts into the text beside it (and, on a Library row, into the row's own accessibilityLabel), so
> announcing it again would read the show's progress twice.

**The warrant holds on three of the six call sites and fails on the other three.**

| Call site | Text beside the track | Reaches a screen reader? |
|---|---|---|
| `app/s/[slug].tsx:607` (share page) | `counts`, its own `<Text>` | yes |
| `app/series/[id].tsx:651` (section counter) | `progressText`, its own `<Text>` | yes |
| `app/series/[id].tsx:412` (wide hero `figures`) | `progressText`, its own `<Text>` | yes |
| `app/(tabs)/index.tsx:969` (Library list row) | `statusLabel` only | **no** |
| `app/(tabs)/index.tsx:1041` (Library grid card) | `statusLabel` only | **no** |
| `app/reconcile.tsx:386` (reconcile row) | `statusLabel` only | **no** |

The first three put the counts in a `<Text>` node of their own, which assistive tech reads. The last
three wrap the whole thing in a `Pressable` carrying an explicit `accessibilityLabel`
(`index.tsx:952`, `index.tsx:1020`, `reconcile.tsx:360`) — and **an `accessibilityLabel` replaces
the subtree's announcement**, so the only thing read is the label, and the only thing in the label
is `series.title` and `statusLabel(series.status)`.

**`statusLabel` carries numbers for exactly one of the six statuses.** It is
`statusKindLabel(kind)` verbatim for every kind but `WATCHED_PARTIAL`, where alone it prints
"Watched 3/5 seasons, 2/3 movies" (`src/domain/statusLabel.ts:103`). And the meter's own gate,
`isPartWayThrough`, reads the *halves* and never the status — so a series can be part-way through,
draw a track, and sit under a label with no number in it at all.

**What that costs, concretely.** A show the user has set to "Currently watching" with four of its
seven seasons done draws a half-filled track on the Library row, and a screen reader says
*"Cowboy Bebop, Currently watching"*. The progress is on screen and is not in the announcement.
`CURRENTLY_WATCHING` is the common case here, not the `DROPPED` one plan 28 step 3 argued about.

---

## Four things the carried entries do not say

Found 2026-11-09, reading the call sites against `src/domain/progressMeter.ts` before writing this.
Three of the four change what gets built.

**1. The prescribed fix, done literally, double-announces.** Both `build_plan.md` and `DESIGN.md`
say the fix is "the counts phrase in those three `accessibilityLabel`s". Appended unconditionally,
a `WATCHED_PARTIAL` row would read *"Cowboy Bebop, Watched 1/3 seasons, 1/3 seasons"* — and worse
than the repetition, **the two numbers can disagree**. `statusLabel` reads
`status.watchedSeasons`, the consecutive run from season 1; the meter draws the plain tally
(`meterTracks`, and `index.tsx:942` says so in as many words). Seasons 1 and 3 watched is "Watched
1/3 seasons" beside a two-thirds-full track. So the phrase must be appended **only where
`statusLabel` carries no counts**.

**2. The gap is not "manual statuses".** Both entries describe it as a *manual* status problem.
It is every kind **except** `WATCHED_PARTIAL`: a manual `WATCHED` or `PLAN` over a part-way library
is affected in the same way, and `WATCHED_FORGOT` is affected while not being a manual status at
all. Stating it as "manual" would leave two cases unfixed and one misfiled.

**3. `WATCHED_FORGOT` is a conflict, not merely a case.** Plan 28 step 3 made its counts
**deliberately suppressed** on both Detail registers and the share page — `app/series/[id].tsx:407`
calls it out, and `progressMeter.ts`'s own comment notes the suppression is keyed on the status
rather than the numbers precisely so "a stray resolved entry must not be able to defeat it". Such a
stray entry is also the only way a `WATCHED_FORGOT` series passes `isPartWayThrough` and draws a
track at all. **Announcing a count there would tell a screen-reader user a number the app refuses to
show anyone else** — which is a worse failure than the silence this plan is fixing. Open question 1.

**4. `progressPhrase` is written for the eye, not the ear.** It produces `3/5 seasons`, which
TalkBack and VoiceOver read as *"three slash five seasons"*. An `accessibilityLabel` is the one
place in the app where the wording is read aloud and never seen, so it is the one place where that
matters. Open question 2.

**And one thing that is already right, so it is not disturbed.** The Library's row gets a status
*already narrowed by the count lens* (`index.tsx:195` re-maps every series through
`deriveScopedSeriesStatus`) and halves narrowed by the same lens (`scopedProgressHalves` at
`index.tsx:946`). A phrase built from **the halves the meter was handed** therefore follows the lens
exactly as the label does. A fix that reached for a fresh `entryProgress(series.entries)` would
announce movies the user had just asked the screen to stop counting. The reconcile row has no lens
and passes `entryProgress` directly, which is correct there.

---

## Success criteria

1. **On all six call sites, a drawn track's counts reach assistive technology** — either through
   visible text that is already announced (the three that work today, untouched) or through the
   row's own `accessibilityLabel` (the three that do not).
2. **No row announces its progress twice**, and no row announces two sets of numbers that disagree.
   `WATCHED_PARTIAL` keeps exactly the announcement it has today.
3. **Nothing visible changes.** Not a character of on-screen text, not a pixel of the meter. This is
   an announcement-only change, and a visual diff is a failure.
4. **No label is added to the track itself.** `DESIGN.md`'s "No per-track labels" stands: the meter
   stays `accessibilityElementsHidden`, and a second announcing node per row in a `FlatList` over a
   whole library is the thing that rule exists to prevent.
5. **The decision about what to announce is a pure, tested function**, not three copies of a
   condition in three screens. Three call sites is the number at which an inlined rule drifts.
6. **`ProgressMeter.tsx`'s comment names six call sites and lists six.** It says "the four call
   sites" and lists four; the same two omissions were in `DESIGN.md`'s surface list until
   2026-11-08.

---

## Scope

**In:**
- **A pure function** in `src/domain/` taking the status and the halves the meter was handed, and
  returning the phrase to append to an `accessibilityLabel`, or `''` when there is nothing to add.
  It owns all three conditions: the meter draws at all (`isPartWayThrough`), `statusLabel` carries
  no counts of its own (`kind !== 'WATCHED_PARTIAL'`), and whatever open question 1 decides about
  `WATCHED_FORGOT`.
- **Three `accessibilityLabel`s**: `app/(tabs)/index.tsx`'s list row and grid card, and
  `app/reconcile.tsx`'s row. Each already builds its label from an array it joins with `', '`, so
  each is one more entry in that array.
- **The comment fix** in `src/components/ProgressMeter.tsx` — six call sites, named.
- **Tests, every figure derived from this document**: the function over each status kind at
  part-way, finished and unstarted; the disagreement case (seasons 1 and 3 watched) asserting the
  announced numbers are the meter's and that no `WATCHED_PARTIAL` row is touched; and a source sweep
  that the three fixed labels call it and the meter is still hidden.

**Explicitly out:**
- **Any visible text change.** Criterion 3.
- **Un-hiding the meter, or giving the track a label.** Criterion 4.
- **The three call sites that already work.** Share page and both Detail registers are correct as
  they stand, and `WATCHED_FORGOT`'s suppression there is deliberate and stays.
- **The rest of the app's screen-reader coverage.** This plan closes one documented hole. A general
  audit is a different plan and a much larger one.
- **Changing `progressPhrase`.** It is correct for the eye and is used by `statusLabel`, which is
  visible text. Whatever open question 2 decides goes in a new function beside it, never in that
  one.
- **Reconciling the two counting rules.** The consecutive run and the plain tally differ by design
  (`progressMeter.ts` documents it, `__tests__/progressMeter.test.ts` pins it). This plan announces
  the meter's numbers where there are none; it does not adjudicate between them.
- **A migration or any schema change.** There is none.

---

## Constraints

- **The halves announced must be the halves the meter was handed**, including the count lens on the
  Library. Finding 5 above.
- **The meter stays `accessibilityElementsHidden`.** The function returns text for someone else's
  label; it never reaches the component.
- **`progressPhrase` keeps its current output**, because `statusLabel` builds visible text from it.
- **No test figure is read off the implementation.** The table in this document is written before
  the function exists.
- **`app/reconcile.tsx:360`'s label is a template literal**, not the `.filter(Boolean).join(', ')`
  array the two Library labels use. Either it grows into the array form or the phrase is appended
  conditionally; it must not gain a trailing `", "` on a row with nothing to add.
- **A real screen reader is the only check that counts.** TalkBack on Android and VoiceOver (or, on
  web, NVDA/VoiceOver in the browser) — an assertion that a string contains the phrase proves the
  string, not the announcement.

---

## Edge cases

- **A series with no entries.** `meterTracks` returns nothing, the meter renders `null`, and the
  function must return `''` — not "0/0 seasons", which `progressPhrase` already declines to word.
- **A finished or unstarted series.** `isPartWayThrough` is false, no track is drawn, nothing is
  announced. The label and the track cannot disagree there, which is the whole reason the gate was
  narrowed in the first place.
- **`WATCHED_PARTIAL`.** Nothing is appended. Its label already carries counts, and they are the
  consecutive run rather than the tally — appending the tally is the double-announcement of finding
  1.
- **`WATCHED_FORGOT` with a stray resolved entry.** Draws a track, has its counts suppressed
  everywhere else. Open question 1.
- **The count lens set to "seasons only" on a series with films.** The movies half is blanked, the
  label is already scoped, and the announced phrase must be scoped identically — "3/5 seasons", with
  no mention of the films.
- **A reconcile row that is settled and dismissed.** Its status line reads
  `Looks right · ${statusLabel(...)}` while its `accessibilityLabel` spells only
  `${title}, ${statusLabel(...)}`. The two already differ; this plan appends to the label and leaves
  the visible line alone.
- **A grid card at a narrow width.** The card's status text is `numberOfLines`-clipped in places;
  the label is not, and must not be shortened to match. An announcement is not laid out.
- **Dynamic type at maximum.** Nothing here is sized, so nothing here reflows.

---

## Open questions

1. **Does a `WATCHED_FORGOT` series announce its counts?** **Recommendation: no — return `''` for
   it.** Plan 28 step 3 suppresses those counts on every surface that could show them, on the ground
   that a "forgot details" series' marks are not a real tally; announcing them only to a
   screen-reader user would make the app say something to one group of people that it deliberately
   withholds from everyone else. The cost is that one rare configuration keeps a silent track, which
   is the behaviour it has today on five of six surfaces anyway.
2. **Is the announced phrase worded for speech — "3 of 5 seasons" — or reused verbatim from
   `progressPhrase` as "3/5 seasons"?** **Recommendation: worded for speech**, in a new function
   beside `progressPhrase` and sharing its structure. TalkBack and VoiceOver read `/` as "slash";
   this string is never seen, so there is no consistency to break, and "three of five seasons" is
   what the visible text means. The cost is a second wording function and the risk that the two
   drift — mitigated by building both from the same halves in one module and testing them together.
3. **Does the phrase go before or after the "New season available" clause** in the two Library
   labels? **Recommendation: before it.** The row reads title → status → progress → alert, which is
   specific-to-general and puts the two things about *this* show's progress next to each other. Only
   affects the Library's two labels; the reconcile row has no alert clause.

---

## Implementation plan

**Step 1 — sign-off.** The three questions above. Question 1 is the one that changes what gets
built; 2 and 3 are wording and order. **No check**: this step is a decision.

**Step 2 — the pure function, and the comment.** The function with its full table and its tests,
plus `ProgressMeter.tsx`'s "four call sites" corrected to six and both missing sites named. **No
screen is touched**, so the app behaves exactly as it does today.
**Check the user runs:** `npx jest` and `npx tsc --noEmit` — both clean, and the new suite's names
read as the table in this document, including the two rows that must return nothing (a
`WATCHED_PARTIAL` series, and whatever question 1 decides for `WATCHED_FORGOT`). Then read
`ProgressMeter.tsx`'s comment against the six call sites listed in the Problem table above.
**Failure** is any change in behaviour at this step, or an expected value read off the
implementation rather than off this document.

**Step 3 — the three labels.** The function wired into `app/(tabs)/index.tsx`'s list row and grid
card and `app/reconcile.tsx`'s row, plus the source sweep.
**Check the user runs, and it needs a real screen reader:** on the Android emulator with **TalkBack
on**, find a series set to "Currently watching" that is part-way through (set one if there is none)
and swipe to its Library row — it must read *title, status, progress*, in that order, once. Switch
to the grid (wide web or the Library's grid) and the same row must read the same way. Open
**Reconcile** and swipe a row with a part-way show: same. Then swipe a **finished** series and a
**`WATCHED_PARTIAL`** one: neither announcement may have changed from what it says today — the
`WATCHED_PARTIAL` row says its counts exactly once. Last, look at the screen with TalkBack off:
**nothing visible may have moved.**
**Failure** is a row that announces its progress twice, a row that announces two different numbers,
a `WATCHED_PARTIAL` row whose announcement changed at all, a track that has become focusable in its
own right, or any visible difference.
