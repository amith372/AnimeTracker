# prd/28 — Arc tracking for three more shows

> ## SIGNED OFF 2026-11-18 — all seven as recommended
>
> Part of the "sign off all" sitting. **Verified in code before the answers were taken**, because q1
> and q5 both turn on claims about the derivation: `allArcsWatched` is `arcs.every((a) =>
> watched.has(a.key))`, so it really does demand **every** key and a permanently-unticked filler row
> really would make a season permanently un-`WATCHED`; `ONE_PIECE_ARCS` really is **12** entries; and
> `isTickableOnAdd` exists and is exactly `arcsForMalId(entry.malId) === undefined`, so q5's
> recommended guard is one condition in a function that already exists.
>
> **q1** filler folded into the neighbouring saga, the range widened, the fold named in the comment.
> **q2** saga granularity, with a stated ceiling of One Piece's 12 rows. **q3** yes, HxH 2011
> qualifies and goes first — its real episode count read off MAL in step 2, not from any file.
> **q4** hand-picked, permanently. **q5** guard the write via `isTickableOnAdd`; an arc-tracked entry
> stays `UNWATCHED` at import. **q6** one show per step, in order HxH → Naruto → Bleach.
> **q7** yes — `ONE_PIECE_MAL_ID` and `ONE_PIECE_ARCS` keep their exported names.
>
> **Why q5's answer matters beyond this plan:** the alternative (filling the arc set at import) would
> have needed `add_series` re-created, which is exactly what **plan 40's** migration does. Taking the
> guard keeps the two plans independent in either order.


**Raised by the user 2026-11-10 and deferred the same day** ("skip it for now"), carried in
`build_plan.md`'s "What is still owed" until promoted 2026-11-14, when the user chose it over the
×'s destination, §4(f)'s minimum-age gap and the share row's double-printed figures. **Unsigned.**

`src/domain/arcs.ts` is hardcoded to One Piece (MAL id 21). **Hunter x Hunter (2011), Naruto
Shippuden and Bleach** are each a single MAL TV entry covering a very long run with no season split,
so each draws one useless "Season 1" checkbox today.

---

## Corrections to the carried entry, found while writing this file

The entry got three things wrong and missed three. Two of the misses change what the work is.

1. **`allArcKeysForMalId` does not exist.** The function the entry names as one of the four
   consumers is `fullyWatchedArcKeys`, and it lives in `src/repositories/seriesMapping.ts:161`, not
   in `src/domain/arcs.ts` — beside `nextArcWatchState`, which it is the inverse of. Worth
   correcting because the entry's cost estimate is "one array plus a map lookup", and a reader
   grepping for a name that is not there will conclude the file is stale rather than that the name
   is.

2. **"The only test needing a touch is `arcs.test.ts`'s 'returns undefined for any other malId',
   whose sample ids would have to avoid the new ones" — they already do.** The two ids it asserts
   are `1` and `5114`, neither of which is any of the three. **So nothing in the suite needs a
   touch at all**, and that is the problem rather than the relief: `arcs.test.ts`'s three
   invariants — ascending non-overlapping ranges, unique keys, a non-empty list — are all written
   against the `ONE_PIECE_ARCS` literal by name, so a second show could ship with overlapping
   ranges or a duplicate key and the suite would pass in full. The test that has to change is the
   one the entry does not mention, and it has to change **before** any show is added (step 3).

3. **"Adding that series from Discover as 'Watched' records zero watched entries" — unverified, and
   probably false for all three.** The mechanism the finding describes is real:
   `defaultWatchedMalIds` filters by `isTickableOnAdd` (`src/domain/addChoice.ts:155`), and
   `applyAddChoice` sets `manualStatus: 'NONE'` for `WATCHED`, so a series whose *every* entry is
   arc-tracked would be added with nothing ticked and no status — reading as entirely unwatched.
   But whether such a series exists depends on what `groupIntoSeries` actually puts in the group,
   and that is a fact about MAL's relation data, not about this code. Read off
   `src/domain/seriesGrouping.ts`: **TV entries join a chain on `sequel`/`prequel` only**
   (`SEQUEL_PREQUEL_TV`, line 36), and **movies attach by *any* relation type** (line 76). So:
   - **Naruto** — if Boruto is sequel-linked to Shippuden it is in the same series, is not
     arc-tracked, and the group has a plain tickable season. Naruto's films attach besides.
   - **Bleach** — the Thousand-Year Blood War cours are separate MAL entries; if they are
     sequel-linked they are plain tickable seasons in the same group.
   - **Hunter x Hunter** — the 1999 series relates to the 2011 one as an *alternative version*,
     which is **not** in `SEQUEL_PREQUEL_TV`, so it stays a separate series. The films attach.

   **None of that is checkable from this repo.** The client holds no MAL credential (it is an Edge
   Function secret), and guardrail #3 forbids reading `myanimelist.net` HTML for data. The one
   instrument that can answer it is the app itself — which is why **step 2 is a measurement the
   user runs and nothing else**, and why the arc lists are not written until it reports back.

4. **Missed, and this is the finding that adds a step: the import path writes a `WATCHED`
   arc-tracked entry with no arc set, and it does it today.** `src/repositories/ImportRepository.ts`
   :284 is `watchState: imported?.kind === 'COMPLETED' ? 'WATCHED' : 'UNWATCHED'` — no
   `isTickableOnAdd` guard, and `toSeriesPayload` (`seriesMapping.ts:184-192`) carries no
   `watched_arc_keys` key at all, so nothing fills one. That is **exactly the lie three other code
   paths were written to prevent**, arriving through the one path nobody guarded:
   - `isTickableOnAdd` guards the Add dialog's picker *and* `applyAddChoice`'s write.
   - `EntryRow` renders the row untickable on reconcile and in the picker.
   - `markAllEntriesWatched` fills the set through `fullyWatchedArcKeys` precisely so this cannot
     happen, and the comment on that function spells out the consequence: "its Detail screen would
     show twelve unticked arcs under a season the rollup counts as done".

   **And the first arc tap makes it worse, not better.** `setArcWatched` recomputes the whole entry
   from the resulting key set (`AnimeRepository.ts:210` → `nextArcWatchState`), so ticking East Blue
   on an imported-complete One Piece writes `watch_state: 'UNWATCHED'` — the series goes
   *backwards* on the user's first attempt to record progress.

   **Why it matters more for these three than for One Piece.** One Piece is still airing, so a MAL
   list rarely marks it `completed`. HxH 2011, Shippuden and Bleach's original run are all finished,
   and a long-running shounen that someone finished years ago is about as likely a `completed` as
   this app will ever see. The feature roughly guarantees the latent defect fires.

5. **Missed: `episodeStart` and `episodeEnd` are never read.** Nothing renders them and nothing
   computes with them; outside `arcs.ts` the only reader in the repo is `arcs.test.ts`'s ordering
   assertion. `ArcListRow` draws `arc.title` and a `{watched} of {total} arcs` subtitle, and that is
   all. This does **not** retire the standing rule that no episode range is written from memory —
   a wrong range is a wrong claim in a file whose whole job is to be the record of a hand-check —
   but it reframes the cost: the expensive, user-visible decision is **where the arc boundaries
   fall**, and the ranges are the evidence for it rather than a feature.

6. **Missed: the key space is a one-way door, and `allArcsWatched` is why.** `src/domain/series.ts`
   :264 is `arcs.length > 0 && arcs.every((a) => watched.has(a.key))` — it matches only the keys
   currently in the list and silently ignores stored ones (`arcs.test.ts` pins that: "the full set
   plus an unrelated stale key is still true"). So **re-splitting or re-keying a show's arc list
   after anyone has ticked it flips a fully-watched season back to `UNWATCHED`** and leaves orphan
   keys in `watched_arc_keys` that nothing will ever clean. There is no migration path and no
   versioning on the key space. One Piece has never felt this because every revision kept its
   existing keys and only extended a range or appended a new final arc. **That is what makes
   question 1 — the filler decision — worth asking before any code is written rather than after
   someone has used it.**

---

## Problem

Arc tracking exists because a 1000-episode MAL entry with one checkbox cannot express progress. Three
more shows in the user's reach have the same shape and get the same useless single box: a season row
that is either untouched or done, with nothing in between, on a show it takes a year to watch.

The mechanism already generalizes and the data does not. Every surface asks
`arcsForMalId(entry.malId)` rather than "is this One Piece" — the Detail screen's row renderer
(`app/series/[id].tsx:215`), `EntryRow`'s untickable branch via `isTickableOnAdd`,
`fullyWatchedArcKeys` on "Mark all", and `nextArcWatchState` in the Postgres mapping — so the shape
of the change is a registry where there is now an id comparison, plus three hand-sourced arc lists.

---

## Success criteria

1. `arcsForMalId` answers for all four shows, and **every surface that consults it behaves for the
   new ones exactly as it does for One Piece today**, with no surface asking which show it is.
2. **`arcs.test.ts`'s invariants hold over the registry, not over one literal** — ascending
   non-overlapping ranges, unique keys and a non-empty list, asserted for every show in the map, so
   a fourth show cannot ship with a malformed list.
3. **No imported entry is ever `WATCHED` with an incomplete arc set**, from any path. This is a
   defect fixed, not a capability added: it fails today for One Piece.
4. **One Piece is bit-for-bit unchanged** — 12 arcs, same keys, same order, same titles. The
   existing gate lines that name it by name (`CHECKS.md`'s "all 12 One Piece arcs", "Mark all leaves
   One Piece alone") must pass unaltered, and their wording must not need amending.
5. **No migration and no schema change.** `watched_arc_keys` is already a jsonb array of keys
   (`SPECS.md`'s Data model), so a new show needs no column, no RPC change and no Edge Function
   change — unless question 5 is answered against the recommendation, which is the one answer that
   re-creates `add_series`.
6. **Every episode range is hand-checked against a named, non-MAL source and cited in
   `arcs.ts`**, the way One Piece's are. No range from memory, and none from a `myanimelist.net`
   page (guardrail #3).
7. The share page, the push, the monthly sync and the taste profile are untouched and need no
   thought: none of them reads an arc key (verified — `shared-library`'s `LIBRARY_SELECT` takes
   `watch_state` and not `watched_arc_keys`, and no MAL-facing function mentions arcs).

## Scope

**In:**
- `src/domain/arcs.ts` — the registry, and the three new arc lists with their sources cited.
- `__tests__/arcs.test.ts` — the invariants, moved onto the registry (criterion 2).
- `src/repositories/ImportRepository.ts` — the unguarded `WATCHED` write (correction 4).
- `arcsForMalId`'s one line, and `ONE_PIECE_MAL_ID`'s three test-file importers if the registry's
  shape makes the constant redundant.
- The two documentation sentences that say "the one entry that has arcs": `SPECS.md:68` and
  `DESIGN.md:397`.
- One new gate-style check per show, since each has a different structural shape.

**Out, explicitly:**
- **The `Arc` interface.** `key`/`title`/`episodeStart`/`episodeEnd` is enough for all three; no
  field is added, and in particular no "filler" flag (see question 1).
- **Rendering the episode ranges.** They are unread today (correction 5) and showing
  "East Blue Saga · eps 1–61" is a legible improvement to the Detail row — and a design change to a
  shipped row, which is its own plan. It does not get smuggled in behind a data change.
- **A won't-watch control on an arc row.** `ArcListRow` deliberately has none: an arc is watched or
  not. Question 1's answer must live inside that constraint, not change it.
- **Any change to grouping.** Whatever `groupIntoSeries` does with Boruto, TYBW and the HxH films
  is what it keeps doing; step 2 reads it, it does not fix it.
- **Episode-level progress.** Not in scope, not ever — `CLAUDE.md` guardrail #6: "No episode-level
  progress is stored anywhere, and none should start being." An arc key is a bookmark, not an
  episode count, and that distinction is what keeps this feature outside the clause.
- **Any new MAL-obtained data.** Arc boundaries are not MAL Content and must not be read from a MAL
  page; nothing new is stored about the user. So guardrail #6's "adding a new category of
  MAL-obtained user data to Postgres" does not apply, and there is no compliance decision here.
- **A general per-series arc configuration mechanism**, a user-editable arc list, or arc data from
  an API. The file's own comment calls itself "deliberately a hardcoded, single-entry lookup, not a
  general per-series configuration mechanism"; this plan makes it four entries, not a system.

## Constraints

- **Every surface is already arc-generic, verified by grep, so the registry is the whole mechanism.**
  The four consumers are `app/series/[id].tsx:215` (`ArcListRow` vs `EntryRow`),
  `src/domain/addChoice.ts:26` (`isTickableOnAdd`, which `EntryRow`, `EntryPicker`, `new-shows` and
  `applyAddChoice` all route through), `src/repositories/seriesMapping.ts:145/162`
  (`nextArcWatchState`, `fullyWatchedArcKeys`) and `src/repositories/AnimeRepository.ts:273`
  (`markAllEntriesWatched`). **Two tests pin that genericity structurally** —
  `entryKindGroups.test.ts` ("leaves no render site comparing `arcsForMalId` against undefined")
  and `entryRowShape.test.ts` ("exactly one file compares `arcsForMalId` against undefined") — so
  the suite will fail loudly if a new show tempts anyone into a second comparison.
- **`ArcListRow`'s subtitle is `Season {kindNumber} · {n} of {m} arcs`, hardcoded to the word
  "Season".** Correct for all three (every arc-tracked entry here is a TV season), and a latent
  wrong label the day an arc-tracked *movie* is ever added. Worth knowing, not worth fixing here.
- **A mixed Detail screen already ships.** One Piece's screen draws an arc list for its TV season
  *and* plain tickable checkboxes for its films, so "arc rows beside checkbox rows" is shipped
  behaviour. What Bleach adds is a tickable row that is a **season** rather than a movie, which is a
  difference in how it reads, not in what the renderer does (`renderEntry` is per-entry).
- **`markAllEntriesWatched`'s comment is about to become false.** It says "in practice there is at
  most one such entry per series — One Piece is the only arc-tracked id". If Naruto and Shippuden
  are both arc-tracked in one group, that series has two, and the code already handles it — the
  per-entry `arcKeysByEntryId` map exists for exactly this and does not assume one. **The comment
  must be corrected in the same commit as the show that falsifies it**, or it becomes the kind of
  stale reassurance a later reader trusts.
- **The derivation is all-or-nothing per entry, with no skip.** `allArcsWatched` requires every
  current key, and an arc row has no won't-watch control. So **any arc a real viewer legitimately
  skips makes that season permanently un-`WATCHED`** — which is the decisive constraint on question
  1, and the reason it cannot be answered on taste.
- **No range is rendered, so folding costs nothing visible** (correction 5). A fold is a title and a
  wider range; a split is a row the user sees and must tick.
- **The arc sources are not MAL.** One Piece's are cited in the file: `api.api-onepiece.com` plus
  `animefillerguide.com` and dated news coverage. `animefillerguide.com` covers all three of these
  shows and is the one source already trusted here for exactly the filler question question 1 asks,
  which is the argument for using it again rather than for finding something new.
- **All three are finished**, so unlike One Piece's open-ended `elbaf` sentinel their ranges never
  go stale and no arc list needs a "will need manual review" caveat. HxH 2011 ended 2014, Shippuden
  2017, Bleach's original run 2012 — the one real advantage this work has over the show it copies.
- **`arcsForMalId` runs per entry on every library map** (`seriesMapping.ts:145/162`), so a `Map`
  lookup is the right generalization and a linear scan over four lists would also be fine. Not a
  performance consideration at this size; recorded so nobody designs for one.

## Edge cases

- **An imported `completed` arc-tracked entry.** Correction 4. Today: `WATCHED`, no arcs, and the
  first arc tap undoes it. Question 5 decides which way it goes.
- **An imported `watching` arc-tracked entry.** `mapMalListStatus` gives `CURRENTLY_WATCHING` as a
  *series* manual status and leaves the entry `UNWATCHED`, which is already right: the arc list is
  empty and the series says "Currently watching". Nothing to do, and worth stating so the fix in
  question 5 does not reach further than it needs to.
- **A series whose every entry is arc-tracked.** Added as "Watched" from Discover it would get
  nothing ticked and `manualStatus: 'NONE'` — correction 3's mechanism. Step 2 decides whether it
  exists. If it does, the Add dialog also offers a "Mark all" that is correctly greyed out
  (`isTickableInPicker`), so the user is not lied to — they simply cannot say "I've watched this"
  from the Add dialog, and must tick arcs on the Detail screen instead.
- **Naruto's Detail screen with two arc lists.** Two `ArcListRow`s, "Season 1 · 0 of N arcs" and
  "Season 2 · 0 of M arcs", one after the other, plus whatever plain seasons and films the group
  carries. Nothing breaks; whether that many collapse-free checkbox rows in one screen reads as a
  list or as a wall is question 2's business, and the screen has no collapse control to offer.
- **Bleach's TYBW cours as plain seasons.** Season 1 is an arc list, seasons 2+ are checkboxes.
  Expected and accepted (see Constraints), but it is the one shape no existing check covers, which
  is why it gets its own.
- **"Mark all" / "Watched everything" on a two-arc-list series.** `markAllEntriesWatched` builds
  `arcKeysByEntryId` per entry and issues one update each, so it is already correct for two; the
  thing to verify is the *reported count*, which comes from the server's commit closure and should
  include both arc entries.
- **A user who had ticked arcs before a list was revised.** Correction 6 — not a case to handle but
  a door to close before it opens. Once a show's keys are published, they are permanent.
- **A show whose MAL entry is not in the user's library at all.** `arcsForMalId` is keyed on
  `malId`, so the registry is inert until that id appears; nothing is shown, nothing is seeded, no
  cost.
- **The 1999 Hunter x Hunter, if the user tracks it.** Separate series (alternative version is not a
  sequel edge), one plain TV season, 0 arcs, unaffected.

## Open questions

1. **Filler: its own arc rows, or folded into the neighbouring saga?**
   *Recommended: folded, with the range widened to include it and the fold named in the comment, not
   in the row title.* The argument is not aesthetic. An arc row has **no won't-watch control** and
   `allArcsWatched` demands **every** key, so a "Filler (ep 136–219)" row that a viewer skipped —
   which is what most viewers of Shippuden and Bleach did — makes that season **permanently
   un-`WATCHED`**, and therefore makes the show permanently un-"Watched" in the Library. A row the
   feature's own users are expected to leave unticked is a row that breaks the derivation. Folding
   also matches the only precedent in the file: One Piece's Reverie/Zou run (747–782) was folded into
   Whole Cake Island rather than given a row, and that fold is cited to the same source these would
   be. **And it is close to irreversible** (correction 6): re-splitting later silently un-watches
   every show already ticked. *The alternative worth naming:* filler as rows is more honest about
   what the show contains, and it is what someone who *did* watch the filler would want. If it is
   chosen, question 1a follows immediately — an arc row needs a skip state, which is a new control
   on a shipped row and a change to `allArcsWatched`, and that is a materially bigger plan than this
   one.

2. **How many arcs per show, and does the number have a ceiling?**
   *Recommended: saga granularity, as One Piece has it — the level at which the show is commonly
   discussed, not every named sub-arc.* One Piece's 12 rows cover 1100+ episodes, which is the
   working precedent for "how coarse is useful". Worth asking because the three differ sharply in
   natural granularity, and because Naruto contributes **two** lists to one screen, where the row
   count is additive and the screen has no collapse. A ceiling stated now ("no show gets more rows
   than One Piece's 12") is a cheap guard against a Detail screen of forty checkboxes.

3. **Hunter x Hunter 2011: does it qualify at all?**
   *Recommended: yes, and it goes first.* But flag the entry's own framing: it calls all three "one
   MAL entry of hundreds of episodes", and HxH 2011 is materially shorter than the other two — its
   real episode count has to be read off MAL in step 2 rather than taken from this file or from
   anyone's memory. It goes first regardless of the answer to the rest, because it is the only one
   of the three with **no structural complication**: one TV entry, films attaching as movies, no
   second arc list, no sibling seasons, and essentially no filler question. **That makes it the
   clean test of the generalization itself**, with nothing else in the commit to confuse a failed
   check. If the answer is no, step 5 becomes Naruto and the first check carries two new problems at
   once.

4. **Hand-picked list, or a rule?**
   *Recommended: hand-picked, permanently.* A rule can only be written over data this app has —
   `episodeCount`, `media_type`, `kind` — and "a TV entry over N episodes gets arc tracking" would
   capture shows for which **no arc list exists**, and `arcsForMalId` must return a list or nothing.
   A rule that selects shows it cannot answer for is worse than no rule. The file already says so
   about itself; this plan should make it four entries and leave that sentence true in substance.

5. **The import path (correction 4): guard the write, or fill the arc set?**
   *Recommended: guard it — leave an arc-tracked entry `UNWATCHED` at import, through the same
   `isTickableOnAdd` the Add path uses.* It is one condition in one place, it makes all four paths
   agree on a single rule, it cannot produce a lie whatever MAL says, and it needs **no migration**
   — which is what keeps criterion 5 true. The cost is real and should be stated plainly: a user who
   finished Bleach years ago imports it as unwatched and ticks its arcs by hand once.
   *The alternative, and it is the faithful one:* `completed` on MAL genuinely does mean every arc,
   so filling the whole key set is correct rather than a guess. It costs a migration —
   `toSeriesPayload` carries no `watched_arc_keys` and `add_series` does not accept one, so the RPC
   has to be re-created — and `prd/26-many-drop-reasons.md` is **already** planning to re-create
   `add_series`, so the two would collide or want sequencing. A third shape (insert as today, then
   one follow-up update per arc-tracked entry, the way `markAllEntriesWatched` does) needs no
   migration but puts the fill outside the transaction plan 26b deliberately made atomic — and a
   failure between the two leaves exactly the state we have today, so it is not a regression, just
   not a guarantee.
   **Either way it is a defect fixed in this plan and not deferred:** the feature makes it far more
   likely to fire (correction 4), so shipping the shows without touching it is choosing to ship the
   bug three more times.

6. **One show per step with its own check, or all three in one?**
   *Recommended: one per step, in order of structural difficulty — HxH, then Naruto, then Bleach.*
   Each has a different shape and therefore a different failure mode, and a check that covers three
   shapes at once cannot tell which one failed. It also means the generalization is confirmed by
   HxH's check before either hard case is written. Worth asking because it is three sittings instead
   of one, and the user may prefer to source all three ranges in one go.

7. **Does the registry keep `ONE_PIECE_MAL_ID` and `ONE_PIECE_ARCS` as exported names?**
   *Recommended: yes, both, unchanged.* Three test files import them by name (`arcs.test.ts`,
   `addChoice.test.ts`, `markAllWatched.test.ts`, the last of which asserts the list is 12 long),
   and `CHECKS.md`'s gate lines name One Piece and its 12 arcs in prose. Keeping the names means
   criterion 4 is checkable by the suite being untouched, and it keeps the diff to the registry plus
   the new lists. Worth asking because a tidier registry would inline all four lists into one map
   literal and drop the per-show constants, which is prettier and would quietly rewrite three test
   files in a commit whose point is "nothing about One Piece changed".

## Steps

**Step 1 — the sign-off.** The seven questions above, answered. Nothing is written until they are.

**Step 2 — read what grouping actually produces, off the real data. No code.**
Correction 3: what is in each of these three series is a fact about MAL's relation data, and this
repo cannot see it. The app can.

> ⚠️ **CORRECTED 2026-11-25, and this step could not be run as written.** It said: "In Discover,
> search each of the three, open the preview screen for each (`app/series/preview.tsx` lists
> 'Seasons & movies' with each entry's own title and episode count)". **`app/series/preview.tsx` is
> not reachable from Discover.** The only `router.push` to that route in the repo is
> `app/(tabs)/recommend.tsx`:261, so the Preview screen is reached from **Recommendations** and
> shows only what the ranker happens to recommend — an arbitrary searched show cannot be opened
> there at all. Tapping a Discover poster opens `AddSeriesDialog`.
>
> **Two facts about where the data is, measured not recalled.** `AddSeriesDialog`'s step-2 picker
> draws `src/components/EntryRow.tsx`, whose subtitle is the **kind label alone** — so it gives
> titles and "Season N"/"Movie N" but **no episode counts**. Episode counts exist on exactly two
> surfaces: `app/series/preview.tsx`:355 and the Series Detail screen's own row,
> `app/series/[id].tsx`:875. So three of this step's four questions come off the Add dialog with
> nothing written, and the fourth needs the show added.
>
> **The route, as the user chose it 2026-11-25:** the Add dialog for the three structural
> questions, then Hunter x Hunter added alone for the episode count. The PRD's intent is unchanged
> — this is a correction to a claim about the code, not a re-decision.

In Discover, search each of **Hunter x Hunter**, **Naruto** and **Bleach**, tap the poster, pick any
status **except** Plan to watch, and press **Next** — the picker that appears lists every season and
film in the group with its own title and number. Nothing is written until Add is pressed, so
Cancel discards it. Then add **Hunter x Hunter** alone and read its Detail screen for the episode
count.
**Check (the user's):** for each of the three, the seasons and movies the preview shows, with their
titles and episode counts. Three things are being settled: whether **Boruto** is in the Naruto
chain (if it is, Naruto has a plain tickable season and correction 3's zero-tick case does not
exist there), whether the **Thousand-Year Blood War** cours are in the Bleach chain as seasons, and
**HxH 2011's real episode count** (question 3). A fourth thing comes free: if the HxH preview shows
the 1999 series as a season, then `alternative_version` is reaching the chain somehow and this plan
stops until that is understood.

**Step 3 — generalize the registry, with no new show and no behaviour change.**
`arcsForMalId`'s `malId === ONE_PIECE_MAL_ID` becomes a lookup in a `Map<number, Arc[]>` holding
exactly one entry, and `arcs.test.ts`'s three invariants move onto that map — iterating every
registered show for ascending non-overlapping ranges, unique keys and a non-empty list — rather than
over `ONE_PIECE_ARCS` by name (criterion 2). Expected figures derived on paper: the registry has
**1** show and **12** arcs, and every existing assertion keeps its current value, because nothing
about One Piece moves. Mutation-check by adding a throwaway second show with a duplicate key and an
overlapping range and confirming the invariant suite fails on both counts, then removing it.
**Check (the user's):** open One Piece's Detail screen. **All 12 arcs, in the same order, with the
same titles**, the subtitle still reading "Season 1 · N of 12 arcs" with your own N, and the header
still carrying no checkbox of its own. Tick an arc and untick it — the count moves by one both ways.
Then "Watched everything" on a show you do not mind marking, and confirm it still reports the same
count it did before. **Fails if:** any arc title or ordering changed, the count reads something
other than 12, or One Piece gains a plain checkbox.

**Step 4 — the import path's unfilled arc set** (question 5's answer). Under the recommended answer:
one `isTickableOnAdd` condition in `ImportRepository.ts`'s entry mapping, with a comment saying why
it matches the Add path, plus a unit test beside the existing import-mapping coverage asserting that
a `completed` arc-tracked MAL entry maps to `UNWATCHED` while a `completed` ordinary entry maps to
`WATCHED` — both figures derived from the rule, not from a run. Also correct
`markAllEntriesWatched`'s "One Piece is the only arc-tracked id" comment if step 6 is going to
falsify it.
**Check (the user's):** this one needs a MAL list, so it rides on the import. If One Piece is
`completed` on your MAL list, re-import onto a fresh account and open it: the season should read
**"0 of 12 arcs"** and the series should **not** claim Watched. **Fails if:** the series reads
Watched over an empty arc list — which is what it does today — or if ticking a single arc makes the
series go *backwards* from Watched to unwatched. If One Piece is not on your list, this check waits
and the unit test carries the step.

**Step 5 — Hunter x Hunter (2011)** (question 3's answer). One arc list, sourced by hand against
named non-MAL sources and cited in `arcs.ts` the way One Piece's are, with the fold decisions from
question 1 recorded in the comment rather than left implicit. Every boundary cross-checked against
at least two sources where they are available, and the file says which.
**Check (the user's):** add or open Hunter x Hunter. The TV season should draw **one row per arc
with no checkbox on the season header**, the films (if the group has them) should still draw plain
checkboxes, and the subtitle should read "Season 1 · 0 of N arcs" with N matching the list. Tick
every arc: the series should flip to **Watched** at the last one and not before. **Fails if:** the
season still draws a single checkbox (the registry did not take), the arcs appear under the wrong
season number, or the series reads Watched before every arc is ticked.

**Step 6 — Naruto and Naruto Shippuden** — the two-arc-lists-in-one-series case, written only after
step 2 has said what else is in that group. `markAllEntriesWatched`'s stale comment comes out here
if it has not already.
**Check (the user's):** open the Naruto series. **Two arc lists**, in the right order, each with its
own count, plus whatever plain seasons and films step 2 found. Press "Watched everything" and
confirm the reported count includes **both** arc entries and that opening the screen afterwards
shows **every arc in both lists ticked**. **Fails if:** one list is ticked and the other is not, the
reported count is short, or either list appears under the wrong season number.

**Step 7 — Bleach** — the mixed case: season 1 an arc list, the TYBW cours plain checkboxes.
**Check (the user's):** open Bleach. Season 1 draws arcs with no header checkbox; the later seasons
draw ordinary checkboxes. Tick a later season and confirm the series' count moves by one season
while the arc list is untouched. **Fails if:** an arc list appears under a TYBW cour, a cour loses
its checkbox, or the seasons count treats the arc season as anything other than one season.
