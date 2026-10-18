# PRD 6 — Draw the rollup

**Status:** **signed off 2026-10-18.** All five §7 questions answered, each as recommended — the
answers are recorded there. **All five steps are built as of 2026-10-18**; step 2 is checked on
web and the rest are outstanding. This file is due for deletion once they clear — but five source
comments cite it by path, and `DESIGN.md` is where its reasoning was deliberately rehoused, so
re-point them there rather than leaving them pointing at nothing.
**Plan reference:** `build_plan.md` plan 7 step 2 — the design critique's central finding.

---

## 1. Problem

The dual seasons/movies rollup is the one thing this app has that no other tracker does. It is
computed correctly — `deriveSeriesStatus` keeps two independent counts, `WONT_WATCH` resolves a
half without breaking a streak, a standalone movie reads `0/1 movies` — and that correctness cost
plan 7 step 1, a dual-count rewrite of `seriesStatus.ts`, and 30-odd tests.

Its entire visual budget is **one comma in one string**. `statusLabel` returns
`"Watched 3/5 seasons, 2/3 movies"` as plain body text beside an 8px dot, in every place a tracked
series' status appears:

| Surface | What it draws today |
|---|---|
| Library list row (`app/(tabs)/index.tsx:742`) | 8px dot + `statusLabel` |
| Library wide-web grid card (`:810`) | 8px dot + `statusLabel` |
| Series Detail hero pill (`app/series/[id].tsx:320`) | 8px dot + `statusLabel` |
| Series Detail section counter | `progressPhrase`, text |
| Reconcile group header (`app/onboarding/reconcile.tsx:330`) | `statusLabel`, text |
| Public share page row (`app/s/[slug].tsx:558`) | dot + label + **a bar** |

### The finding that reframes this step

**The rollup is drawn in exactly one place — the public page built for strangers — and that is the
one place it is drawn wrong.** `app/s/[slug].tsx:541-543` sums both halves into a single fraction:

```
const done  = halves.seasons.watched + halves.movies.watched;
const total = halves.seasons.total   + halves.movies.total;
const fraction = total > 0 ? done / total : 0;
```

That is precisely the collapse the dual count exists to prevent. A show at 5/5 seasons and 0/3
films draws a 62%-full bar, which is the single number CLAUDE.md's data-model section says "hides
whichever half is unfinished". The owner, meanwhile, gets no bar at all. So this step is not only
"add a meter" — it is **one meter, correct, in both places**, replacing a wrong one.

Two smaller things fall out of the same reading:

- `GradientProgressBar` is the app's only progress form and is spent on import progress, the one
  moment nobody watches. The share page did not reuse it; it inlined a plain `track`/`fill` pair
  (`:662`). There is no shared progress component to adopt, so this step has to make one.
- A `WONT_WATCH` entry is counted as done (correct) and drawn as nothing (lossy). A series reading
  `4/5 seasons` where the 4th is "won't watch" is indistinguishable from one where it was watched.

## 2. Success criteria

1. A Library row shows **how far through each half** the user is without reading the text.
2. **No surface sums the two halves into one fraction.** The share page's current bar stops doing
   it; nothing new starts.
3. A `WONT_WATCH` entry is **visibly distinct** from a watched one, in the same place the count
   treats it as resolved.
4. A `0/0` half **draws nothing** — no empty track — matching `progressPhrase`, which already drops
   an empty half rather than printing `0/0 seasons`.
5. Every meter in the app reads **the same numbers as the label beside it**, enforced by taking one
   input type from one function rather than by each screen computing its own.
6. The Library's `COUNT` lens (`deriveScopedSeriesStatus`) **narrows the meter exactly as it
   narrows the status** — picking Seasons hides the movie track, it does not grey it out or leave it
   counting.
7. The wording of every existing label is **byte-identical** to before. This step draws; it does
   not re-word.
8. Every expected figure in the new tests is derived from inputs on paper, per `CLAUDE.md`.

## 3. Proposed direction

**One component, `ProgressMeter`, in `src/components/`**, taking the halves and a colour and
rendering **one track per non-empty half, stacked** — never one track for both.

```
Watched 3/5 seasons, 2/3 movies
SEASONS ████████████░░░░░░░░   (3 of 5 filled)
MOVIES  ████████▓▓▓▓░░░░░░░░   (1 watched, 1 skipped, of 3)
```

The decisions behind that shape, each of which is a thing that could have gone the other way:

- **Beside the dot, not instead of it.** The dot carries status *kind* — and four of the six kinds
  (`PLAN`, `CURRENTLY_WATCHING`, `DROPPED`, `WATCHED_FORGOT`) carry no counts at all, so a row that
  replaced the dot with a meter would leave every manual-status row with nothing. The dot answers
  "what is this", the meter answers "how far in".
- **Equal-width tracks, not proportional.** A half's track is full width regardless of how many
  entries it holds, so 3/5 seasons and 2/3 movies are comparable as *progress*. Proportional widths
  would draw a one-film half as a 20px stub and make the common case (many seasons, one film) read
  as "the film barely matters".
- **Flat fills, not `GradientProgressBar`.** A Library holds hundreds of rows in a `FlatList`, and
  each meter is up to two tracks; `LinearGradient` per track is a native view per row per half for
  a 5px stripe. The share page already uses flat `View` fills, so this is also the cheaper
  consistency.
- **The meter draws the plain tally, not the pill's consecutive run.** These differ, deliberately
  and already: `statusLabel` counts the leading resolved run from season 1 ("where am I up to"),
  while `entryProgress` and the share page's bar count a plain total ("how much have I got
  through"). A show watched out of order reads `Watched 1/3 seasons` beside a two-thirds-full
  track. That is the existing documented split, now visible side by side for the first time — so it
  needs a comment at the call site and a test, or the next person will "fix" it.
- **Skipped is drawn in the status hue at reduced opacity**, not hatched. The critique said
  "hatched"; a real hatch needs `react-native-svg` (not a dependency, and CLAUDE.md requires
  sign-off to add one) or a repeating-image shim. A dimmed segment of the same hue reads as
  "counted, but not watched" and costs nothing. §7 q3 can overrule.

### What this needs from the domain

`ProgressHalves` carries `{ watched, total }` per half, where `watched` means *resolved* — watched
**or** `WONT_WATCH`, via `isResolved`. Drawing skipped distinctly needs a third number.

**Recommendation: add `skipped` alongside, and leave `watched`'s meaning untouched.** `skipped` is
then a subset of `watched` (the resolved entries that were skipped rather than seen), so
`progressPhrase`, `statusLabel`, the Detail counter and the share page keep working byte-identically
and the only new arithmetic is `watched - skipped` inside the meter. Renaming `watched` to
`resolved` would be more honest about what it holds, but it touches every call site for a wording
win, and criterion 7 says this step does not re-word. The trap — that `watched` includes `skipped`
— gets a loud comment at the type.

Both producers already have the input they need: `entryProgress` (`src/domain/series.ts:60`) sees
`watchState`, and the share page's `tally` (`sharedLibraryMapping.ts:99`) sees the published
`watchState` on `SharedEntryPayload`. **No Edge Function change and no new published field** — the
share payload already carries per-entry watch state, so hatching the skipped segment publishes
nothing it did not already publish. It does make the distinction *visible* to a viewer for the
first time, which §7 q4 should confirm is wanted.

## 4. Scope

**In:**

- `skipped` on `ProgressHalves`, in both producers, with tests.
- `ProgressMeter` in `src/components/`, with palette tokens defined in **both** appearances and
  their contrast arithmetic added to `__tests__/themeContrast.test.ts` (plan 7 step 3's convention).
- Rendered on: Library list row, Library wide-web grid card, Series Detail section counter, and the
  public share page — which **replaces** its summed single-track bar.
- The `COUNT` lens narrowing the meter on both the Library and the share page, per criterion 6.

**Out, and why:**

- **Discover tiles and "For you" cards.** The plan listed this as an open question; the code answers
  it. Both surfaces show shows that are *not tracked* (CLAUDE.md §4: "filter out anything already in
  the local list"), so there is no status and no progress to draw — `statusLabel` is not called on
  either screen. Nothing to decide.
- **The reconcile group header.** It renders `statusLabel` and would take a meter happily, but
  `prd/5-reconcile-at-scale.md` may replace that screen wholesale, and its lead question is
  unanswered. Drawing a meter there now is work with a known chance of being deleted. Deferred to
  whichever of the two lands second.
- **The Series Detail hero pill.** The hero is a gradient banner with white text; a meter on it
  competes with the title and would need its own colour rules against a moving background (plan 7
  step 3's `heroGradientStart` pinning is exactly that hazard). The Detail *section counter*, a few
  hundred pixels below, is where Detail's meter goes.
- **`GradientProgressBar`'s import use.** Untouched. It stays the right form for a one-off
  determinate task with no halves.
- **Per-episode progress.** The app tracks whole entries, not episode counts within them. Nothing
  to draw.
- **Any change to derivation, wording, or `statusLabel`'s output.** Criterion 7.
- **WCAG conformance work.** Out of scope per plan 7's standing decision
  (`.impeccable/critique/ignore.md`). The meter still gets an accessible *label*, because the rows
  already spell their status into `accessibilityLabel` and a new visual must not be the only carrier
  of something.

## 5. Constraints

- **Status colours are appearance-invariant by design**, and `__tests__/themeContrast.test.ts` now
  holds them to it. The meter's fill is the status hue, so its *track* colour is the thing that must
  be defined in both palettes.
- **Both registers, both platforms.** Phone list row and wide-web grid card have different space;
  the meter has to survive a ~110px-wide column without becoming a 3-pixel stub, which is the one
  case §7 q2 might answer with "grid card gets the label only".
- **No new dependencies.** `expo-linear-gradient` is present but deliberately unused here (§3);
  `react-native-svg` is not present and adding it needs sign-off.
- **`react-native-web` turns some `accessibilityRole`s into real DOM elements**, and a meter lands
  inside the Library row's `Pressable` — which is already a `<button>` on web. `progressbar` is not
  in react-native-web's `roleComponents` map (checked against the installed 0.21.2), so it renders
  as a `div[role=progressbar]` and nests legally; but the row's existing `accessibilityLabel` already says the counts, so the meter should
  be `accessibilityElementsHidden` there rather than announcing a second time. Same call the
  `New season!` chip already makes on that row.
- **Performance:** the Library is one `FlatList` over the whole library. Up to two extra `View`s per
  half per row is acceptable; a gradient, an SVG or a layout measurement per row is not.

## 6. Edge cases

| Case | Expected |
|---|---|
| Standalone movie (`0/0` seasons, `0/1` movies) | One track, movies. No empty seasons track. |
| Series with no films (the common case) | One track, seasons. |
| Series with no entries at all | Derives to `WATCHED`; no counts; **no meter**. |
| Manual status (`PLAN`, `DROPPED`, …) | Dot and label as today. Progress is still drawn when the series has entries — a dropped show at 1/4 is exactly where the number is interesting (the share page already reasons this way; see `SharedSeries.progress`'s comment). §7 q5. |
| All entries `WONT_WATCH` | Status is `WATCHED`; the track is full, entirely in the skipped tone. |
| Half watched, half skipped, none left | Full track, two visibly different segments. |
| A gap in the seasons (1 and 3, not 2) | Label `1/3`, track two-thirds full. Deliberate (§3), commented, tested. |
| `COUNT` lens = Seasons on a standalone movie | The row is already filtered out of that lens by the Library; no meter question arises. |
| Lens = Movies on a series with no films | Same — filtered out. |
| New-season flip (`Watched` → `Watched 4/5`) | A previously meterless `WATCHED` row gains a track. Nothing special; it is just the normal derivation. |

## 7. Open questions — answered 2026-10-18

All five went with the recommendation. They are settled; a later session changes one of these by
raising it, not by quietly building something else.

1. **The `skipped` shape — add `skipped`, leave `watched` alone.** It is a subset of `watched` (the
   resolved entries that were skipped rather than seen), so no label's wording and no existing
   figure moves, and the meter does `watched - skipped` itself. The trap — that `watched` includes
   `skipped` — gets a loud comment at the type.

   **Corrected while building step 1 (2026-10-18):** "three existing test files pass **unedited**"
   was not achievable and was never the real criterion. Jest's `toEqual` fails on an *extra*
   defined property, so six assertions of the form `toEqual({ watched, total })` — two in
   `entryProgress.test.ts`, four in `sharedLibraryMapping.test.ts` — had to name the new field.
   What criterion 7 actually asks for is that **no existing figure changes**, which is checkable on
   the diff: those six lines gained a `skipped:` and nothing else. `statusLabel.test.ts` is
   untouched. The one real design consequence: `progressPhrase`/`statusLabel` now take a narrower
   `CountedHalf` (`{ watched, total }`) rather than `ProgressHalf`, so the code that *words* a
   rollup is structurally unable to read the skipped count — which is criterion 7 enforced by the
   compiler instead of by a promise, and is what keeps the existing phrase tests byte-identical.
2. **The wide-web grid card gets a meter**, same as the list row. It is the same `statusRow`, and a
   5px track at card width is legible.
3. **Skipped is dimmed, not hatched** — the same hue at reduced opacity. `react-native-svg` stays
   out of the project; a real hatch would mean an SVG per track in a `FlatList` over the whole
   library, which §5's performance constraint rules out anyway.
4. **The public page draws the skipped distinction too.** It publishes nothing new — the payload
   already carries per-entry `watchState` — so one component serves both, and the viewer's bar
   explains its own number.
5. **Manual-status rows get a meter whenever they have entries.** "1/4 seasons in and dropped" is
   exactly the row the number matters on, which is the reasoning `SharedSeries.progress` already
   records. The known cost, accepted: every plan-to-watch show draws an empty 0/N track. If that
   reads as noise once it is on screen, the cheap retreat is "only when something is resolved" — a
   one-line predicate, not a redesign.

## 8. Implementation plan

Each step ends with a check the user runs, and each is independently shippable.

**Step 1 — `skipped` in the domain.** **Done 2026-10-18.** `ProgressHalf` (new, extending
`CountedHalf`) carries it, `entryProgress` and `sharedLibraryMapping`'s `tally` produce it, and the
trap comment sits on the type. Seven new tests: none skipped, wholly skipped, mixed across both
halves, `skipped <= watched <= total` with `watched` still exactly the resolved count, the phrase
ignoring it, and the shared payload's two cases. *Check:* `npx jest` (409 pass) and
`npx tsc --noEmit`; `git diff` on the two edited test files adds `skipped:` to six assertions and
changes no `watched`/`total` figure. See §7 q1 for why "unedited" was the wrong check.

**Step 2 — the component, on one surface.** **Done 2026-10-18.** `src/domain/progressMeter.ts`'s
`meterTracks` holds the geometry (one track per non-empty half, `seen` and `skipped` as disjoint
slices covering the resolved part), `src/components/ProgressMeter.tsx` draws it, `meterTrack` is a
new palette token in both appearances, and both registers of the Series Detail section counter
render it. Eight new geometry tests and seven new contrast ones (424 total). *Check:* open Demon
Slayer — two tracks, the seasons one matching the counter's figures; open a standalone movie — one
track; open a show with a skipped season — a visibly different segment where the count says done.
Failure: a track for a half that has no entries, or a fill that disagrees with the number beside it.

**Checked on web 2026-10-18 for the two-track and skipped cases**, measured off the screenshot:
Demon Slayer's seasons track ran 555px green, 1px of bare `meterTrack`, 138px dimmed, of 694px —
4/5 seen and 1/5 skipped to the pixel — with the movies track solid beneath it, and the dimmed tone
exactly the `0.4 x green + 0.6 x meterTrack` composite this step's contrast test asserts. The
standalone-movie and plan-to-watch cases, and the phone register, are still owed.

Two things the build settled that §3 had left open:

- **The light appearance cannot reach 3:1 between a status fill and its track**, at any track
  value: the lightest possible track is white, and a mid-tone hue against white is 2.65:1 before
  the track has any colour of its own. It is a ceiling, not a value to tune, so the seen/skipped
  boundary is drawn with a **1px channel of track colour** between the two slices instead. Dark
  clears 3:1 on both status hues (3.82:1 blueAccent, 3.99:1 green). Every figure is in
  `__tests__/themeContrast.test.ts`, including the composited dimmed tone, so `meterSkippedOpacity`
  lives in the theme rather than the component — the test has to read the number the component
  draws with.
- **No per-half labels.** §3's sketch showed "SEASONS"/"MOVIES" down the left; a word per track
  would eat the width a ~110px grid card does not have, so the tracks are ordered
  seasons-then-movies to match the phrase above them and carry no text of their own. Cheap to
  revisit if two unlabelled tracks read as ambiguous on screen.

**Step 3 — the Library, both registers.** **Done 2026-10-18.** `SeriesRow` and `LibraryGridCard`
both take the lens as a prop and draw `scopedProgressHalves(entryProgress(entries), scope)`. Five
new tests. *Check:* on the wide-web Library and on the phone list, confirm every row's meter matches
its label, then switch the lens to Seasons and confirm the movie track disappears rather than greying
out. Failure: a summed single track, a meter that ignores the lens, or rows visibly slower to scroll.

**The lens the chips remember is not the lens that applies**, which is what this step had to get
right: `countScope` survives leaving the Watched X/Y tab, where its chip row is the only way to see
it, so the screen now computes one `effectiveScope` (the stored choice on that tab, `ALL`
everywhere else) and hands it to both the status re-derivation and every row's meter. The raw
`countScope` would have drawn one-track meters beside two-count labels on every other tab —
criterion 5 broken by criterion 6's own mechanism.

**Step 4 — the public page adopts it.** **Done 2026-10-18.** The summed `fraction` and the inline
bar are gone, and the page's own `EMPTY_HALF` narrowing with them — it calls the same
`scopedProgressHalves` the Library does, so the lens is one function rather than two that happen to
agree. The `track`/`fill` style keys are left orphaned for step 5 to delete, which keeps the two
steps independently revertible. *Check:* open your `/s/<slug>` beside your own Library and confirm the same
show draws the same two tracks in both, and that a 5/5-seasons-0/3-films show no longer reads as
60% done. Failure: the page and the Library disagreeing about one show.

**Step 5 — delete the dead inline styles.** **Done 2026-10-18.** `track`/`fill` are gone from
`app/s/[slug].tsx`, and `DESIGN.md` gained a "Progress — two forms" section (which form is which,
and the Meter's seven rules), a Don't against any new surface summing the two halves, and a named
**Track Sand** neutral. That last one is the step's one real decision: `#DCD2C2` is a *fourth* warm
neutral and DESIGN.md's own rule says not to mint one without checking the three that exist. It was
put to the user rather than slipped past; they kept it, and the file now records why (fill-against-track
is the contrast that carries the number, and every step lighter buys more of it — 1.77:1 under Sky
Blue against 1.59:1 if Pale Sand were reused) along with the alternative that was declined.

*Original wording:* delete the dead inline styles (`track`, `fill` in `app/s/[slug].tsx`) and update
`DESIGN.md` with the meter as the app's second progress form, so the next critique reads it as
intended rather than as a find. *Check:* `npx tsc --noEmit` and a page load; `grep` finds no
orphaned style keys.

## 9. What this does not solve

- **The reconcile screen's own progress signal** (PRD 5's criterion 4) is a different number — shows
  reviewed, not entries watched — and is PRD 5's to design.
- **`WONT_WATCH` is still invisible in the *label*.** `"4/5 seasons"` does not say one was skipped;
  only the meter will. Putting it in words is a wording change and criterion 7 forbids it here.
- **The 8px status dot and the ~32dp status chips** stay as they are; the chips are one of the three
  things `.impeccable/critique/ignore.md` deliberately left live, and they are not this step.
