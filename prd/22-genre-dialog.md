# prd/22 — Finding a genre, and meaning "all of them"

**Plan 38 steps 2 and 3.** Written 2026-11-14, **signed off the same day** — all seven answers
taken with the recommendation, recorded under "Open questions" below. Both steps are one screen and one
decision, so they share this file and one sign-off — a search box and a mode toggle landing in the
same dialog a week apart would be two chances to disagree about what that dialog is.

Raised by the user 2026-11-10, in the same breath as the scroll bug that became step 1 (landed
2026-11-14, owed check J passed the same day).

---

## Problem

**Step 2.** "Filter by genre" lists every genre present in the current list, alphabetically, as
checkbox rows. On a real library that is long enough that step 1 had to give it a scroller — and a
scroller is how you *reach* a genre, not how you *find* one. Picking "Supernatural" means scrolling
past twenty rows to the bottom of a 400px box, and the user asked for a search box.

**Step 3.** The filter is **OR**. Selecting Action and Comedy shows anything tagged either. The user
asked to be able to mean *both*. Today's behaviour is a **recorded decision**, not a default —
`recommend.tsx`:290-292 says so in as many words: *"OR, not AND — a show tagged both Action and
Comedy should show up whichever of those two the user picked… Matches how the genre chips read"*.

**So step 3 amends a documented choice**, and the honest framing is not "the old decision was
wrong". It was right about one thing and silent about another: OR is the correct *default*, because
the chips read as a list of things you are interested in. What it never offered was a way to say the
other thing. The amendment is **adding the second meaning, with OR still the default**, not flipping
the predicate.

## What reading the code corrected, before any of this was designed

`build_plan.md`'s plan 38 section raises three worries about steps 2 and 3. **Two of the three rest
on things that are not true of this codebase, and the third is prevented by an existing
short-circuit.** They are written out here so the design is not shaped around hazards that do not
exist.

1. **"The Library has its own genre filter with its own `clearFilters`
   (`app/(tabs)/index.tsx`)." It does not.** `grep -ic genre` on that file returns **0**. The
   Library's three narrowing controls are the status chip, the search box and the Watched X/Y count
   lens (`clearFilters`, `index.tsx`:170-174). There is no genre filter there to keep in step with,
   and no decision owed about one.

2. **"Three screens disagreeing about what selecting two genres means is the thing to avoid."
   There is only one screen that can disagree.** The share page's genre filter is **single-select**
   — `const [genre, setGenre] = useState<string | null>(null)` (`app/s/[slug].tsx`:133), one chip at
   a time, pressing a selected one clears it. "Any vs all" is meaningless over one genre. Combined
   with (1), the Recommend dialog is the **only** multi-select genre filter in the app, so the mode
   toggle has no sibling to contradict. The share page is also the one place a genre chip *cannot*
   match nothing, because its options are rebuilt from what the other filters already left
   (`[slug].tsx`:190-193).

3. **"If `all` survives a clear, 'Clear filters' can leave the list still empty — which check 27
   forbids." It cannot, and the reason is one `||`.** `matchesGenre` short-circuits:
   `selectedGenres.length === 0 || genres.some(…)` (`recommend.tsx`:293-294). `clearFilters` empties
   `selectedGenres`, so **with nothing selected the mode is inert** and every row matches whatever
   the mode says. The worry is real only if someone later removes that short-circuit, which is worth
   a comment and not a design constraint. Open question 6 still asks whether the mode *should*
   reset, but it is now a question about tidiness rather than about a broken "Clear filters".

**What the same reading added, which `build_plan.md` does not mention.**

4. **The genre filter is not Recommended-only.** `matchesGenre` is applied to **both** tabs —
   `filteredCatchUp` and `filteredRecommended` (`recommend.tsx`:295-300) — and the dialog is reached
   from Catch up at any width (`:432`). So a mode toggle silently changes **Catch up** too. That is
   a decision, not a detail: question 4.

5. **One label change carries the mode everywhere it needs to go.** `genreButtonLabel`
   (`recommend.tsx`:306-311) feeds three consumers: the button, `activeForYouFilters` (the
   Recommended empty state), and `catchUpEmpty`'s single label. So quoting the mode **inside that
   one string** satisfies check 27's "name what emptied them" on both tabs and updates the button,
   with no second code path. This is the cheap route and the design below takes it.

6. **There is already one search input to reuse.** `src/components/AppSearchbar.tsx` wraps Paper's
   `Searchbar` and exists precisely because three screens had configured their own and drifted — one
   ended up with an off-centre icon and the wrong font. **Step 2 uses `AppSearchbar` or it repeats
   that bug.**

## Success criteria

1. On a library whose genre list overflows the 400px box, a named genre is reachable **without
   scrolling**: typing part of its name leaves it visible among the remaining rows.
2. A genre that is **selected** does not disappear from the user's reach because of a query — see
   question 3, whichever answer is taken, the behaviour is deliberate and stated on screen.
3. With the query empty, the dialog is **byte-for-byte the dialog that exists today**, including the
   short-list state owed check J just measured (a box that shrinks to its content, no scrollbar, no
   gap above the actions).
4. A query matching nothing produces an empty state that **quotes the query** — check 27's rule,
   which passed 2026-11-10 and must not be reopened.
5. The default genre mode is **OR**, and a library that never touches the toggle sees the list it
   sees today, in the same order.
6. In `all` mode, the button label and **both** empty states (Recommended and Catch up) say so, so
   that "nothing matched" never reads as a broken filter. This is check 27 applied to the mode.
7. The filter badge's count continues to obey check 33 — it counts controls that **narrow** — and
   the decision about the mode is explicit rather than incidental.
8. `npx jest` and `npx tsc --noEmit` clean, with the predicate and the label tested as pure
   functions and their expected values derived on paper.

## Scope

**In:**
- A search box inside the "Filter by genre" dialog, filtering the checkbox rows live.
- An any/all mode for the genre predicate, defaulting to **any** (today's OR).
- The label and empty-state wording that makes the mode visible, via `genreButtonLabel`.
- The same two additions inside the **phone Filters sheet's** genre section, since the sheet and the
  dialog render the same `GenreFilterControl` and plan 14 step 1 exists to stop those two drifting.

**Explicitly out:**
- **Any change to the Library screen.** It has no genre filter (finding 1).
- **Any change to the share page's genre chips.** Single-select, and its options cannot match
  nothing (finding 2). Giving it a mode would mean first making it multi-select, which nobody asked
  for.
- **Persisting either the query or the mode** across visits. Both are `useState` in the screen, like
  every other filter there; a remembered mode is a different feature with its own surprise.
- **Fuzzy matching, synonyms or genre aliases.** Substring, case-insensitive, nothing else.
- **A genre taxonomy** — grouping, parents, "themes vs genres". MAL's flat list is what we have.
- Reordering the genre list (most-used first, selected-first-always). Question 3 touches the
  adjacent question and the answer there is deliberately the smallest one.

## Constraints

- **No MAL call and no new data.** Both features operate on `genreOptions`, which is derived from
  series already in hand (`recommend.tsx`:259-262). No cache key, no version bump, nothing stored,
  so guardrails #3 and #6 are untouched and this plan needs no return to the user on compliance.
- **The predicate and the label are domain logic** and belong in `src/domain/`, called from the
  screen — `CLAUDE.md`'s Conventions, and the reason they can be tested on paper at all.
- **`GenreFilterControl` stays one component.** It renders in two places (the wide dialog and the
  phone sheet) and plan 14 step 1 made it shared precisely so one register cannot offer a control
  the other lacks.
- **Owed check J's measurements must still hold** after this lands: a search box above a scroller
  changes the box's height budget, which is exactly the kind of change that re-breaks it.
- Every expected test figure derived on paper from the inputs.

## Edge cases

- **A query matching nothing.** Criterion 4. The empty state sits *inside* the scroll box, not where
  the list's own empty state goes.
- **A query matching one row**, which is the common success case: the box must shrink to it rather
  than keep a 400px scroller around a single checkbox — the short-list shape owed check J measured.
- **A selected genre filtered out by the query.** Question 3. It stays selected either way; what is
  at issue is whether it stays *visible*.
- **"Clear all" while a query is narrowing the list.** Question 2.
- **A genre list shorter than the box** (a two-genre library). The search box must not appear to be
  the point of a dialog with three rows — question 1.
- **`all` with three or more genres** returns almost nothing on a normal library. Not a reason to
  refuse it; criterion 6's wording is what stops it reading as broken.
- **`all` mode with exactly one genre selected** is identical to `any`. The label must not claim a
  distinction the predicate is not making — question 5.
- **The effect that prunes stale selections** (`recommend.tsx`:278-283) runs when `genreOptions`
  changes, e.g. switching tabs. It must keep working with a query active; the query narrows what is
  *drawn*, never what `genreOptions` contains.
- **Switching tabs with a query typed.** Catch up and Recommended have different genre sets, so the
  same query can match on one tab and not the other.

## Open questions — ANSWERED 2026-11-14

**All seven taken with the recommendation.** Written out as decisions rather than left as a pointer
to the options, since the options are what the code is read against:

1. **The search box appears only above a threshold** — 10 genres, roughly where the 400px box
   starts to scroll at the measured ~52px per row. A short list keeps exactly the dialog owed
   check J measured.
2. **"Clear all" clears every selected genre**, not only the ones a query leaves visible. The
   button says "all" and the selection is not scoped to the query.
3. **A selected genre excluded by the query is filtered out like any other.** It stays *selected* —
   only its row is gone — and the button's "N genres" is what says so. No pinned-selected section,
   so an empty query gives back today's dialog exactly (criterion 3).
4. **The mode applies to both tabs**, Catch up and Recommended, because it is one `selectedGenres`
   and one dialog serving both. The cost is accepted: `all` narrows a Catch up list that is usually
   short already.
5. **`"all of 3 genres"` for two or more, the plain genre name for exactly one.** With one genre
   selected the two modes are the same predicate, so the label claims no distinction: the empty
   state still reads *Nothing here matches "Action".*
6. **The mode resets with "Clear filters"** — not to avoid a stranded empty list (finding 3 shows
   it cannot be stranded) but because "Clear filters" means the list comes back as it was found,
   and a sticky `all` would change what the *next* genre picked means.
7. **The badge never counts the mode.** It narrows nothing on its own, and when it does narrow, the
   genre filter it modifies is already counted. Check 33's rule stays one sentence.

---

## Open questions — the original wording, kept because the answers are read against it

1. **Does the search box appear always, or only once the list is long enough to need it?**
   *Recommended: only above a threshold* (10 rows, i.e. roughly the point the 400px box starts
   scrolling at the measured ~52px per row). A search box over three checkboxes is clutter that
   makes a small dialog look like a big one. The alternative — always — is one fewer rule to explain
   and keeps the dialog's shape constant.

2. **What does "Clear all" clear while a query is narrowing the list: every selected genre, or only
   the ones currently visible?** *Recommended: every selected genre.* The button says "all", the
   selection it clears is not scoped to the query, and a button that silently means "all of the ones
   you can see" is the kind of thing nobody discovers until it loses a selection.

3. **A selected genre that the query excludes — does it stay on screen?** *Recommended: no, it is
   simply filtered out, and the button's "N genres" is what tells you the selection is still there.*
   The alternative, pinning selected rows above the results, is more informative and is a visibly
   different list shape that criterion 3 would then have to carve an exception for.

4. **Does the mode apply to Catch up as well as Recommended?** *Recommended: yes* — it is one
   `selectedGenres` and one dialog serving both tabs (finding 4), and a mode that applied to one tab
   would need its own control, its own label and its own empty-state wording. The cost of "yes" is
   that `all` narrows a Catch up list that is usually short to begin with.

5. **How does the label read in `all` mode?** *Recommended: `"all of 3 genres"` for two or more, and
   the plain genre name for exactly one* — so the empty states read *Nothing here matches "all of 3
   genres".* and, with one selected, *Nothing here matches "Action".*, which is both true and
   unchanged from today. The alternative is a mode suffix on every label including the single-genre
   case, which claims a distinction the predicate is not making (edge case above).

6. **Does the mode reset when "Clear filters" is pressed?** *Recommended: yes.* Not because leaving
   it would strand an empty list — finding 3 shows it cannot — but because "Clear filters" means the
   list comes back as it was found, and a sticky `all` changes what the *next* genre you pick means.
   The alternative (leave it, as sort is left) is defensible: sort is left alone precisely because it
   is not a filter, and the mode is arguably the same kind of thing. **Answering "no" here forces
   question 7 toward counting it.**

7. **Does the filter badge count the mode?** *Recommended: no.* Check 33's rule is that the badge
   counts controls that **narrow**, and the mode narrows nothing on its own — with no genres
   selected it is inert (finding 3), and with genres selected the genre filter is **already** being
   counted. Counting it would read as two filters where the user set one. The alternative is to
   count it when and only when it is on `all` *and* two or more genres are selected, which is
   accurate and is the first badge rule that needs a sentence to explain.

## Steps

**Step 2a — the search box.** `AppSearchbar` at the top of the genre dialog and of the sheet's genre
section, filtering `genreOptions` live by case-insensitive substring. The filtered list is computed
by a pure function in `src/domain/` so the empty-state wording and the threshold from question 1 are
testable. **Check (the user's):** on a long genre list, type three letters and confirm the matching
rows remain and the box shrinks to them; clear the query and confirm the dialog is the one owed
check J measured; type something matching nothing and confirm the empty state **quotes the query**.
On a short list, confirm the box behaves as question 1's answer says it should.

**Step 2b — the mode toggle.** A two-option control in the same dialog, defaulting to **any**. The
predicate moves to `src/domain/` as `matchesSelectedGenres(genres, selected, mode)`, with
`genreButtonLabel` taking the mode per question 5. Tests derived on paper: OR unchanged for every
existing case, AND over one/two/three genres, the single-genre equivalence, and the empty-selection
short-circuit in both modes. **Check (the user's):** stated when the step is built; it includes
reading the Recommended **and** Catch up empty states in `all` mode, and confirming the badge counts
what question 7 says it counts.

**Ordering.** 2a before 2b, and not for dependency reasons — they touch the same dialog, and landing
the one that cannot change any result first means a changed list after 2b has exactly one possible
cause.
