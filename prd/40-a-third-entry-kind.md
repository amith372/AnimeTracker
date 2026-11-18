# PRD 40 — A third entry kind

> ## SIGNED OFF 2026-11-18 — q1 answered as recommended, which is **not** the original proposal
>
> Part of the "sign off all" sitting. `build_plan.md` flagged q1 as the one question in the set whose
> recommendation deliberately departs from the entry that raised it, so it was put to the user with
> all four shapes and their costs rather than taken.
>
> **q1 — option 3, report only, plus the exhaustiveness work; option 1 (map by role) becomes its own
> step if the reported count earns it.** The reasoning the user took: nobody knows how many entries
> in their own library this affects, the complaint has never carried a number, and this is the only
> option that produces one cheaply from the real list. It also closes the half that is indefensible
> on its own terms — Discover names its cause and import does not.
> **Option 2, the third `EntryKind`, is not taken**: it makes the glossary's headword false, turns
> four numbers into six across nine files, and needs an irreversible migration whose widened `check`
> **cannot be read back from this machine**, so a live insert would be the only verification.
> **q2** the declined list is `ona`, `ova`, `special` as the three that are shows, with `music` and
> `unknown` out — and that list has to be stated correctly in `SPECS.md` **whatever q1 said**, since
> `SPECS.md`:166 is wrong today either way. **q3** moot unless and until mapping is chosen.
>
> **Criterion 3 stands under every answer, and it is the part that is a real defect rather than a
> want:** all fifteen kind sites are `===` tests and `everythingResolved` checks only the two
> filtered lists, so an unhandled kind reaching the derivation yields `{ kind: 'WATCHED' }` for a
> series **with an unticked entry in it**, and TypeScript cannot catch it. Step 2 lands regardless.


**Plan 54. Written 2026-11-16 by round twenty-six of the asking. NOT SIGNED OFF — seven questions,
each with a recommendation. q1 is to be asked and answered alone, because the four shapes it chooses
between cost a comment, a commit, and a migration respectively.**

| | answer |
|---|---|
| **Q1** what "support these shows" means — map, add a kind, report only, or decline | open — **ask this one alone** |
| **Q2** which `media_type` values are admitted at all | open |
| **Q3** if mapping: which role each type takes, and what an entry is *called* | open |
| **Q4** if a third kind: what happens to the two-halves vocabulary and the DB constraint | open |
| **Q5** whether the import stops being silent regardless of q1 | open |
| **Q6** what the tests assert, including the exhaustiveness guard | open |
| **Q7** what the check is | open |

**Round twenty-six's pick, and the last entry on the carried list** — offered and passed over five
times before this. With it gone the list is empty, and a future round brings its own candidate or
there is nothing to ask about.

**Said plainly:** `groupIntoSeries` admits two of MAL's seven `media_type` values, so a show that
exists only as an ONA, OVA or special **cannot be tracked in this app at all** — and the place that
costs something is not recommendations, it is **import**, where an entry on the user's own MAL list
produces no series, no reconcile row and no mention. **And the fix the entry names is not a
typecheck-clean refactor: adding a third value to `EntryKind` today compiles clean and produces a
wrong status**, because the fifteen sites that read the kind test it as a boolean.

**No vendor read in this one**, unlike plans 47, 49, 51 and 52. The fact it needs —
MAL's `media_type` values, verbatim — was read for plan 36 and is in
`docs/research/mal-api-v2-fields.md`: **seven values, `unknown, tv, ova, movie, special, ona,
music`**, stated as prose rather than an enum, with **no `tv_special`, `cm` or `pv` anywhere in the
page**. Cited, not re-fetched, which is what that directory is for.

---

## Problem

### What is actually dropped, and by what mechanism

`seriesGrouping.ts`:47 is `GROUPABLE_MEDIA_TYPES = new Set(['tv', 'movie'])`, and its own comment
makes the shape explicit: *"an **allowlist, not an exclusion list**, and that is the whole point."*
The two values are not interchangeable — `:85` and `:302` filter `mediaType === 'tv'` to seed and
order the union-find chain, `:137` filters `=== 'movie'` to attach by any relation or stand alone.

So the dropped set is **everything else MAL has or ever adds**, which by the research file is
`ova`, `ona`, `special`, `music` and `unknown` — five, not the four `SPECS.md`:166 names.

### The two things both the carried entry and the spec get wrong

`SPECS.md`:166 says: *"`ova`/`ona`/`special`/`music` entries are dropped entirely rather than
grouped. Fine for the user's library today, but it does mean an ONA recommendation silently produces
no row."*

- **The dropped set is wrong** for the reason above: an allowlist of two drops a sixth thing the
  moment MAL adds one, and already drops `unknown`.
- **The cost is in the wrong place.** The recommendation-yield framing was **settled and discarded
  by plan 36** (`prd/20` open question 6, signed off 2026-11-09): the candidate pool is chosen from
  `anime/{id}?fields=recommendations`, whose edge nodes carry no media type, so the budget slot is
  spent before the type is knowable, and `MAX_RECOMMENDATIONS` applies to grouped rows at the end —
  an ONA that reaches ranking displaces no row. Filtering saves a ranking slot and nothing a user
  can see. **The sentence survives in the spec a week after the plan that disproved it.**

### Where it does cost something: import

`ImportRepository.ts`:168 and :230 both run the user's whole MAL list through `groupIntoSeries`. An
ONA, OVA or special on that list therefore produces **no series at all** — not a short row, not a
one-entry row, nothing — and because the reconcile screen is built from the same grouped output,
there is no row saying so. **The one-time seed of the library silently omits part of the user's own
list**, and the user is never told which part.

Discover is better off and deliberately so: plan 36 step 5 gave it an empty state that names the
real cause (`discoverEmptyCause.ts`:26's `NONE_GROUPABLE`), so a search for an ONA says why it found
nothing. **Import has no equivalent.** That asymmetry is the strongest argument in this PRD, and it
is not in the entry.

### The finding that changes the shape of the work

**`EntryKind` is a union of two, but the code reads it as a boolean.** Fifteen sites, measured
2026-11-16, every one a `===`/`!==` comparison and not an exhaustive `switch`:

**Six fall through to "season", silently:**

| site | what it does with an unknown third value |
|---|---|
| `series.ts`:170 `numberEntriesByKind` | `kind === 'MOVIE' ? ++movieCount : ++seasonCount` — numbers it as a season |
| `series.ts`:214 `groupEntriesByKind` | `kind !== 'MOVIE'` — files it under the **Seasons** heading |
| `series.ts`:234 `entryKindLabel` | `kind === 'MOVIE' ? 'Movie n' : 'Season n'` — **renders it "Season 3"** |
| `preview.tsx`:355, `[id].tsx`:795 | `kind === 'MOVIE' \|\| episodeCount <= 0` — treats it as episodic |

**Nine fall through to nothing, silently:** the `=== 'TV_SEASON'` filters at
`recommendations.ts`:111 and :187, `seriesShape.ts`:25, `seriesStatus.ts`:70,
`ImportRepository.ts`:266, `recommend.tsx`:824, and their `=== 'MOVIE'` partners.

**Derived on paper from `seriesStatus.ts`:69-89, and this is the bug:** `everythingResolved` is
`seasons.every(resolved) && movies.every(resolved)`, where `seasons` is `kind === 'TV_SEASON'` and
`movies` is `kind === 'MOVIE'`. A third-kind entry is in **neither list**. So a series with two
watched seasons and one `UNWATCHED` third-kind entry evaluates `everythingResolved === true` and
returns **`{ kind: 'WATCHED' }`** — while `groupEntriesByKind` puts that same entry under *Seasons*
and `entryKindLabel` draws it as **"Season 3"** with an empty tick box. **A show that reads Watched
with a visibly unwatched season in it.** No type error, no test failure, no runtime warning:
TypeScript cannot help, because nothing switches on the union.

**That is why this plan has a step that is worth doing under every answer to q1**, including
"decline": make the fifteen sites exhaustive, so the next person who adds a value gets a compile
error instead of a wrong status.

### What a third kind reaches, measured

- **The two-halves vocabulary: 9 non-test files and 14 test files** carry
  `watchedSeasons`/`totalSeasons`/`watchedMovies`/`totalMovies`/`ProgressHalves`.
  `SeriesStatus`'s `WATCHED_PARTIAL` carries exactly **four numbers**; a third kind makes it six,
  through `statusLabel`, `progressMeter`, the Detail hero, the Library rollup and the share page.
- **`CountScope` is `'ALL' | 'SEASONS' | 'MOVIES'`** (`seriesStatus.ts`:96) — the Library's lens
  toggle gains a third value and a third chip.
- **The glossary defines the word as two.** `GLOSSARY.md`:110 — *"**Half**: One of the **two**
  independent backlogs a series' progress is counted in, seasons and movies."* A third kind makes
  the project's own headword false, and "third of three" has no name.
- **The database.** `20260807000000_series_schema.sql`:44 is
  `kind text not null check (kind in ('TV_SEASON', 'MOVIE'))`. Migrations are append-only, and on
  this machine the constraint **cannot be read back to confirm** (`db dump` needs Docker), so the
  change is write-and-hope-plus-a-live-check.
- **The server.** `shared-library/index.ts`:55 types the entry kind as a bare **`string`**, so a
  third value crosses the share boundary untyped and lands in the client's union as an unhandled
  case; `mal-monthly-sync` reads the kind too, which is the one place a widening would brush
  `CLAUDE.md`'s "Edge Functions are not a second home for domain logic" exception.
- **Plan 53.** A third value makes the `kind` collision (`prd/39`) worse, which is why that plan
  wants settling first — stated there, repeated here.

### The cheaper reading nobody has written down

The two existing kinds are not "television" and "film". They are **two roles in the grouping
algorithm**: `tv` is *chain-forming* (seeds the union-find, gets ordered into seasons), `movie` is
*attaching* (joins a chain by any relation, or stands alone). Read that way, the dropped types
already have homes:

- An **ONA** is chain-forming: episodic, sequels, exactly the shape `tv` has.
- An **OVA** or **special** is attaching: an extra hanging off a show, or a one-off — exactly the
  shape `movie` has.

**So "support ONAs" may not need a third kind at all**, and plan 36 already left one seam to do it
through (`GROUPABLE_MEDIA_TYPES` / `isGroupableMediaType`, with
`__tests__/groupableMediaType.test.ts` pinning the set against grouping's real behaviour). What it
costs is **truthfulness in labels**: an OVA that reads "Movie 2", and a counts phrase that says
"2/3 movies" about something that is not a film.

---

## Success criteria

1. A show that exists only as an ONA can be tracked — it appears from import, it can be added from
   Discover, and its entries can be marked — **or** the project has recorded a decision that it
   cannot, in `SPECS.md`, in words that survive the next round of the asking.
2. **No series can display a finished status while one of its entries is unresolved.** Criterion 1
   of this plan is useless without it, and it is the bug above.
3. **Adding a value to `EntryKind` later cannot compile silently.** Whatever q1 answers, the
   fifteen binary sites either switch exhaustively or are covered by a test that fails on an
   unhandled value.
4. `SPECS.md`:166 says what is true: the right dropped set, and no claim about recommendation yield
   that plan 36 disproved.
5. Nothing in the two-halves vocabulary (`GLOSSARY.md`:110, `CountScope`, `WATCHED_PARTIAL`'s
   numbers) is left half-moved — either it still means two, or every one of the nine files and the
   glossary headword moved together.
6. Zero change for a library of `tv`/`movie` shows: `npx tsc --noEmit` clean, 1,163 tests green, and
   **no existing expected figure edited**. An edited expectation means a mapping changed something it
   should not have.
7. If anything reaches Postgres, the live check in q7 confirms the constraint actually took — this
   machine cannot read it back.

---

## Scope

**In:**

- `src/domain/seriesGrouping.ts` — the allowlist and, under q1 options 1 and 2, the two role filters.
- The fifteen binary kind sites, for exhaustiveness (criterion 3) under **every** q1 answer.
- `src/domain/seriesStatus.ts`'s `everythingResolved`, which is where criterion 2 lives.
- `SPECS.md`:166 and §3's grouping text; `GLOSSARY.md`:110 only if q1 says a third kind.
- `ImportRepository.ts` and the reconcile screen, for q5's "stop being silent".
- `__tests__/seriesGrouping.test.ts`, `groupableMediaType.test.ts`, `seriesStatus.test.ts`, plus the
  exhaustiveness guard.
- One migration, **only** under q1 option 2, and called out as the one irreversible part.

**Out, explicitly:**

- **Recommendation yield.** Settled by plan 36 and not reopened; any option here that claims to
  improve it is wrong on a point already paid for.
- **`music` and `unknown`.** Named in q2 so the exclusion is a decision, not a silence, but no
  option admits them: a music video is not a show this app tracks, and `unknown` is MAL declining to
  say.
- **The `kind` collision** (`prd/39`, plan 53). Its dependency runs the other way: settle 53 first.
- **Episode-level progress**, for third-kind entries or any other. Guardrail #6's standing line.
- **Changing how `orderTvChain` orders a chain.** If a mapped ONA chain orders badly, that is a
  finding for a later plan, not a licence to touch the ordering algorithm here.
- **Re-reading MAL's reference.** `docs/research/mal-api-v2-fields.md` holds it; re-fetching is
  paying twice.
- **A new table or column.** `series_entries.kind` already exists; this plan at most widens its
  constraint.

---

## Constraints

1. **Migrations are append-only, and this machine cannot read a constraint back** (`db dump` needs
   Docker; `supabase migration list` works). So a `check` widening is verified live by the user or
   not at all — which is why it is isolated to one q1 option.
2. **`GROUPABLE_MEDIA_TYPES` and the two filters are deliberately *two statements of one fact***
   (`seriesGrouping.ts`:60-67), pinned against grouping's real behaviour by
   `groupableMediaType.test.ts` rather than against the set. Widening one without the other is
   exactly what that test exists to catch — so expect it to fail first, and that is correct.
3. **`isGroupableMediaType` fails toward rejection** by design, and four callers depend on that
   (`DiscoverRepository`:139, `GeneratedCandidateRepository`:133, `RecommendationRepository`:379,
   and `mal-recommendations`' comment). A widening must keep the fail-closed default.
4. **Expected figures are derived on paper, never read off the implementation** — the standing rule,
   and criterion 6 is how it is enforced here.
5. **Comment every non-trivial function.** The role reading above (chain-forming vs attaching) is
   the kind of thing that must end up in a comment, or the next reader rediscovers it.
6. **`SPECS.md`'s rule: a new decision replaces the old wording outright.** :166 is rewritten, not
   annotated.
7. **Mutation-check every assertion**, each half turned off separately.

---

## Edge cases

- **An ONA that is a side story of a TV show.** Its relation to the chain is usually `side_story` or
  `other`, not `sequel`/`prequel` — so under a chain-forming mapping it forms its **own** series row
  rather than joining the parent. Better than vanishing, worse than attaching, and the user should
  know that is what they are choosing.
- **A show that is part TV, part ONA** (a season released as ONA). Chain-forming mapping merges it
  only if MAL's relation is sequel/prequel; otherwise the library shows two rows for one show.
- **A `special` that is a recap.** Already has a home in the model: `WONT_WATCH` exists for exactly
  this ("a recap season, a filler movie" — `types.ts`:10), so an admitted special is skippable
  rather than a permanent blocker on a finished status.
- **An existing library, after a widening.** Nothing re-imports automatically. A user who imported
  before this lands still has no ONA rows, and the monthly sync only looks for new *seasons* of
  series already present — so the gap persists for existing accounts unless they re-import. **This
  must be said in the sign-off; it is not obvious and it decides how much the change is worth.**
- **A third-kind entry inside a `WATCHED_PARTIAL` series under a Count scope lens.** Under
  seasons-only, is it counted? Under movies-only? Every answer needs one, and "it depends on the
  mapping" is why q3 and q4 are different questions.
- **The share page.** A viewer's client derives status from a payload typed `string`; an unexpected
  kind must not crash a stranger's page. `sharedLibraryMapping.ts` is the one place to make it
  degrade rather than throw.
- **MAL adding an eighth `media_type`.** The research file notes the page carries **no date, no
  changelog and no `Last-Modified`**, so its own staleness cannot be assessed. The fail-closed
  default is what makes that safe, and it must stay.

---

## Open questions

### Q1 — What does "support these shows" mean here? **Ask and answer this one alone.**

The four shapes cost wildly different things, and three of the other six questions only exist under
one of them. **Asked alone for the same reason plan 46's ordering lesson exists:** ask it beside q2
and q3 and the answer arrives already assuming a shape.

1. **Map the dropped types onto the two existing kinds by role** — ONA chain-forming, OVA/special
   attaching. One seam, no migration, no new vocabulary. Cost: an OVA reads "Movie 2".
2. **Add a third `EntryKind`.** The entry's own proposal: truthful labels, a third count, and a
   `SPECS.md` + `GLOSSARY.md` + migration + nine-file change, with the constraint unverifiable from
   here.
3. **Report only.** Leave grouping as it is and make the *silence* stop: the import tells the user
   which of their list entries it could not track, the way Discover already names the cause.
4. **Decline, and write the refusal down** — `SPECS.md` says these shows are out of scope and why,
   and the entry closes.

**Recommendation: 3 plus the exhaustiveness work, then 1 as its own step if the reported count turns
out to be worth it.** Reasoning, in order. The honest truth is that **nobody knows how many entries
this affects in the user's own library** — the complaint has never had a number, and option 3 is the
one that produces one, cheaply, from the user's real list. It also closes the half that is
indefensible on its own terms: Discover names its cause and import does not. Option 1 is the right
*eventual* answer and is cheap, but it should be chosen against a count rather than a hunch, and its
label cost ("Movie 2" for an OVA) is paid on every screen. **Option 2 is not recommended**: it makes
the glossary's own headword false, turns four numbers into six across nine files, and needs an
irreversible migration this machine cannot verify — and it buys only truthful labels over option 1.
Option 4 is defensible but premature for the same reason as 1: it declines something unmeasured.

**Whichever is chosen, criterion 3 stands.** The exhaustiveness fix is worth doing under all four,
because the bug it prevents is already latent.

### Q2 — Which `media_type` values are admitted at all?

From the research file's seven: `tv` and `movie` are in; `unknown` and `music` are proposed out.

1. **`ona`, `ova`, `special`** — the three that are shows.
2. **`ona` only** — the one that is a show in its own right; OVAs and specials are extras.
3. **All five**, `music` and `unknown` included.

**Recommendation: 1 if q1 says map or add, and the *list* matters even under options 3 and 4** —
because "which types we decline" is what `SPECS.md`:166 has to say correctly either way. 3 is wrong:
a music video is not a thing to track, and `unknown` is MAL withholding the answer, which must stay
fail-closed (constraint 3).

### Q3 — If mapping: which role does each type take, and what is an entry *called*?

1. **ONA → chain-forming, OVA/special → attaching**, labels unchanged ("Season n" / "Movie n").
2. Same roles, but **`entryKindLabel` widens** to a neutral word for the attaching half ("Extra n",
   "Part n").
3. **All three attaching**, so nothing changes about how chains form.

**Recommendation: 1, with the label cost accepted and written into `SPECS.md`.** 2 is tempting and
is the wrong trade: "Movie" is correct for the overwhelming majority of that half today, and
renaming it to "Extra" to accommodate a minority makes every existing library read worse. **If the
labels matter more than that, the answer is q1 option 2, not a euphemism** — which is the honest
shape of this question. 3 would stop an ONA-only show forming a series, defeating the point.

### Q4 — If a third kind: what happens to the two-halves vocabulary and the constraint?

1. **Move it all** — `WATCHED_PARTIAL` to six numbers, `CountScope` to four values,
   `GLOSSARY.md`:110's **Half** redefined, nine files plus fourteen test files, one migration.
2. **Third kind in the model, folded into a half for counting** — truthful labels, two counts.
3. **Third kind with no count at all** — it shows, it ticks, it never contributes to progress.

**Recommendation: 2 if q1 somehow lands on option 2**, because it is the only version that does not
make the glossary's headword false, and because `WATCHED_PARTIAL`'s four numbers are read by the
share page and the rollup, where a sixth number has to be designed and not just added. **3 is
disqualified by criterion 2**: an entry that contributes to no count is an entry `everythingResolved`
will ignore, which is this PRD's bug with a different spelling.

### Q5 — Does the import stop being silent, regardless of q1?

1. **Yes** — the reconcile screen names the entries it could not track, and the count is the number
   this whole entry has been missing for six rounds.
2. **Yes, but as a plain count**, not a list.
3. **No** — only under q1 option 3.

**Recommendation: 1, and it is the step to build first under any answer.** It is small, it is
user-facing, it cannot break an existing library, and it produces the measurement every other option
should be chosen against. A list rather than a count because "3 entries skipped" does not tell the
user whether they care, and the titles are already in hand at that point.

### Q6 — What do the tests assert?

1. **An exhaustiveness guard** — a `never`-typed default on the kind switches, so adding a value
   fails `tsc` rather than a test, plus a unit test that a series with an unresolved entry of **any**
   kind never derives `WATCHED` (criterion 2).
2. **Grouping tests** for whichever types q2 admits, derived on paper from fixture relations.
3. **Both, plus a pin on the admitted set** — extending `groupableMediaType.test.ts`, which already
   checks the set against grouping's behaviour rather than against itself.

**Recommendation: 3.** The criterion-2 test is the one that must exist under every q1 answer, and it
is derivable on paper today: two watched seasons plus one unresolved entry of a kind nothing counts
→ currently `WATCHED`, correctly `WATCHED_PARTIAL`. **Mutation-check it against each of the fifteen
sites' two branches**, and if the guard cannot be made to fail, it is not a guard.

### Q7 — What is the check?

1. **The user's own re-import**, reading the skipped-entry list — which is the measurement, so the
   check and the finding are the same act.
2. **In the SQL editor:** insert a `series_entries` row with the new kind and confirm it is accepted
   — the only way to verify a widened constraint from here (constraint 1).
3. **A look at a known ONA** in Discover: it appears, adds, and its entries tick.

**Recommendation: 1 under q1 option 3; 1 then 3 under option 1; all three under option 2.** The
ordering matters: 1 produces the number, and the number is what decides whether 3 is ever worth
running. **Under option 2, check 2 is not optional** — a migration whose effect cannot be read back
from this machine is unverified until a live insert says otherwise.

---

## Implementation plan

**Step 1 — the sign-off, q1 alone first.** Four shapes; the others are costed only once one is
chosen. Nothing is written before this.

**Step 2 — the exhaustiveness fix and the derivation bug, and it lands under every q1 answer.** The
fifteen sites switch exhaustively; `everythingResolved` stops being a two-list test; q6's two tests,
mutation-checked. **No behaviour change for a `tv`/`movie` library** — criterion 6 is the proof.
Ends with a test run, not a look, because there is nothing yet to see.

**Step 3 — the import stops being silent** (q5). The skipped entries are named on the reconcile
screen. Ends with q7 check 1, which is also the measurement every later step is chosen against.

**Step 4 — the spec text.** `SPECS.md`:166 rewritten: the real dropped set, the yield claim plan 36
disproved removed, and whatever q1 decided stated as the decision. No behaviour.

**Step 5 — the widening, if q1 said map or add.** The allowlist and the role filters together
(constraint 2 means `groupableMediaType.test.ts` fails first and should), the grouping tests from
paper, and under option 2 only: the migration, the glossary, the vocabulary, and q7 check 2. **Not
started until step 3's number is in hand.**
