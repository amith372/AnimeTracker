# Plan 102 — The types nobody groups, now counted

**Raised by the user 2026-12-28** on a real number — *"we should allow ona!"* — after a first import
on the new project named three shows it could not track, one of them `Devilman: Crybaby — ONA`.

**Status: ✅ SIGNED OFF 2026-12-28, ALL SEVEN QUESTIONS AS RECOMMENDED. No code has been written.**

| q | Answer |
|---|---|
| q1 (a) | `ona` only — `ova`/`special` **deferred**, with the deferral written into `SPECS.md` |
| q2 (a) | **Chain-forming** — `ona` joins `tvIds` and reads "Season n" |
| q3 (a) | **Widen the Deno `break` too, and the deploy is part of the check** |
| q4 (a) | The allowlist stays a **bare `Set`** — no episode floor |
| q5 (a) | The notice's clause is **assembled from the admitted set**, not typed as prose |
| q6 (a) | Floor + explicit admitted set + **the cross-runtime source-text arm** |
| q7 (a) | **One letter, `CL`** — ⚠️ **NOT `CK`; see below** |

⚠️ **q7's letter is CORRECTED from this file's own text.** §7 q7 says *"`CHECKS.md`'s next free letter
is **`CK`**"*. **It is not** — plan 101's sign-off spent `CK` on 2026-12-28 as `CHECKS.md`'s
**fortieth** trail entry, and that entry says in terms that *"`prd/102` wants this letter too and did
not get it"*. **The letter was re-read off the trail before q7 was put, never carried from this
file**, which is what q7's own closing sentence instructs and is the standing lesson about a spent
letter. **`CL`.**

✅ **The gate was put ALONE, as §8 requires** — one question, the four shapes with their costs in the
options themselves: (b)'s status as `prd/40` Q2's own recommendation *and* the uncosted specials volume,
(c)'s fail-closed breach, and (d) as a real way out. So **(b) was declined with its provenance visible**,
which is the half a blanket sign-off cannot evidence. **This line is the record of that; plan 100's
heading is the counter-example it is written against.**

⚠️ **One §8 instruction was followed and did NOT return — recorded as a deviation rather than
glossed.** Step 0 says *"before q1 is put, the two unread titles and their reason lines are asked
for"*. **They were asked for, in the same message as the gate, and were not supplied.** The answer
therefore stands on the one confirmed row (`Devilman: Crybaby — ONA`) and the user's direct
instruction, **not on a completed count** — §2.2's gap is still open, and **§9's first bullet stays
true**. It no longer changes this answer: (b) was the branch the two titles could have supported, and
it was put and declined.

**What (a) settles, and what it does not.** It fixes *which types*: `GROUPABLE_MEDIA_TYPES` becomes
`{'tv','movie','ona'}` and `ova`/`special` acquire a written deferral in `SPECS.md` rather than a
silence. It does **not** settle `ona`'s role (**q2**), whether `mal-monthly-sync`'s `'tv'` break
widens and whether this plan ships a deploy (**q3** — §2.5, and the question the heading does not
contain), the allowlist's shape (**q4**), the notice's wording (**q5**), what holds it mechanically
(**q6**), or the check letter (**q7**, which must be re-read off `CHECKS.md`).

> ⚠️ **READ §2.5 BEFORE PRICING ANYTHING.** `prd/40` Constraint 2 says the allowlist and the two
> role filters are *"two statements of one fact"*. **There is a third, it is in a Deno Edge Function,
> and no document in this repo names it** — `supabase/functions/mal-monthly-sync/index.ts`'s
> `if (next.detail.media_type !== 'tv') break;`, whose own comment is written *in terms of* the
> allowlist and goes false the moment the allowlist widens. **It makes this a plan that needs a
> deploy**, which is not how the heading prices it.

---

## 1. The problem

**This is the step `prd/40`'s sign-off reserved, and the gate it named has been reached.**

That PRD's q1 was signed off **2026-11-18** as **option 3, report only**, and its sign-off block says
in terms: *"option 1 (map by role) becomes its own step if the reported count earns it."* The reasoning
recorded there is the whole of why ONA is dropped today — *"nobody knows how many entries in their own
library this affects, the complaint has never carried a number, and this is the only option that
produces one cheaply from the real list."*

**The report was then built** — `src/domain/untrackedListEntries.ts` and
`src/components/UntrackedListNotice.tsx` — and on 2026-12-28 it produced the number it was built to
produce: **three shows named on a first import, one of them an ONA.** So the gate is reached rather
than jumped, and the mechanism that reached it is the one `prd/40` chose for exactly this purpose.

**What was declined is a different option, and conflating the two is the error this section exists to
prevent.** The thing costed at *"makes the glossary's headword false, turns four numbers into six
across nine files, and needs an irreversible migration whose widened `check` cannot be read back from
this machine"* is **option 2, a third `EntryKind`** — a new format beside `TV_SEASON` and `MOVIE`.
**Option 1, what the user is asking for, needs no migration and no new vocabulary**: `ona` maps onto
the existing **chain-forming** kind and `ova`/`special` onto the **attaching** one, because
`EntryKind`'s two values are **roles, not formats**. `SPECS.md`:205 states that mapping already, and
names its price: an OVA reading "Movie 2".

---

## 2. The measurement — all of it 2026-12-28, instruments named

### 2.1 The instrument

`grep -n` and `sed -n` over the tree, reading each hit in place; `ls prd/` to confirm both cited PRDs
are still on disk (`prd/20-the-types-nobody-groups.md` and `prd/40-a-third-entry-kind.md` both are, so
every citation here resolves to a file and needs no `git show` pointer). **`prd/40`'s own sign-off
block, Q1, Q2 and Q3 were read rather than recalled**, and are quoted above and below from the file.

### 2.2 ⚠️ The number, stated as what is actually known — and it is not three type-drops

**This is step 1 of the plan, and it is only half done.**

| What is known | Source |
|---|---|
| **Three** shows were named on one account's first import, on one day | the user, 2026-12-28 |
| One of them is `Devilman: Crybaby`, labelled **ONA** | the user, 2026-12-28 |
| The other two titles, and their reason lines | ⚠️ **not read** |

**Why the gap matters and is not pedantry.** `untrackedReasonLine` prints **two different things**: a
media-type label (`ONA`, `OVA`, `Special`, `Music video`) for a row dropped on its *type*, and
*"MyAnimeList didn't return its details"* for a row whose type **is** trackable and whose detail call
failed. The second is transient and `NO_DETAILS`; the first is permanent and `NOT_TRACKABLE_TYPE`. **So
"three shows couldn't be tracked" is not "three shows were dropped for their type"** — it is between
one and three, and only one is confirmed.

**What the gap does and does not block.** It does **not** block the decision to widen: the user has
instructed that directly, and one confirmed ONA establishes the class. What it sizes is **q1** — if the
other two are an OVA and a Special, the three-type answer has evidence behind it; if they are
`NO_DETAILS`, then `ona` alone is the whole of the measured defect. **The honest statement of the gate
is therefore: the gate is reached by the user's instruction, and the count's remaining job is to choose
*which types*, not *whether*.** A heading that said the count earned it would be claiming more than was
measured.

### 2.3 Where the change lands, verified

`GROUPABLE_MEDIA_TYPES` in `src/domain/seriesGrouping.ts`:47 is one `Set`:

```ts
export const GROUPABLE_MEDIA_TYPES = new Set(['tv', 'movie']);
```

and `isGroupableMediaType` (:69) is `mediaType != null && GROUPABLE_MEDIA_TYPES.has(mediaType)` —
**failing toward rejection** by design, which is the property to preserve rather than relax.

Its real call sites, counted rather than carried:

| Site | What it does with the answer |
|---|---|
| `src/domain/untrackedListEntries.ts`:83 | picks `NO_DETAILS` vs `NOT_TRACKABLE_TYPE` for the notice |
| `src/repositories/DiscoverRepository.ts`:139 | `groupableHitCount`, which feeds `NONE_GROUPABLE` |
| `src/repositories/GeneratedCandidateRepository.ts`:123 | drops a model-suggested candidate MAL confirms is not groupable |
| `supabase/functions/mal-recommendations/index.ts`:15 | a **comment** citing the fail-closed default, not a call |

⚠️ **`prd/40` Constraint 3 names four callers and one of them is gone.** It lists
`RecommendationRepository`:379; that file no longer mentions the predicate at all. The count is still
"four sites" only if the Deno comment is counted as one. **Not a defect — a PRD records what was true
when written — but it is why the table above was recounted rather than copied.**

Widening also changes three things that are **not** grouping, all confirmed present:

- **the import's untracked notice** — fewer rows in it, and `untrackedExplanation`'s own sentence
  *"This app tracks TV series and movies, so the rest are left out."* becomes **false as written**
  (q5);
- **`discoverEmptyCause.ts`'s `NONE_GROUPABLE`** — *"MAL returned results and not one of them is a
  `tv` or a `movie`"*, decided at :62 by `hitCount > 0 && groupableHitCount === 0`;
- **the recommendations candidate pool**, via `GeneratedCandidateRepository`.

And `SPECS.md`:203's allowlist paragraph is **rewritten, not appended to** (`prd/40` Constraint 6 and
`CLAUDE.md`'s rule for that file).

### 2.4 Grouping's two filters, read in full, and what an ONA actually becomes

`groupIntoSeries` does not call the predicate — it reads the two values **individually**, which is
`prd/40` Constraint 2's "two statements of one fact":

- **:82** — `tvIds` = everything with `mediaType === 'tv'`. Union-find over these, joined by
  `SEQUEL_PREQUEL_TV` edges (`sequel`, `prequel`) **where both ends are in `tvIds`**.
- **:135** — `movieIds` = everything with `mediaType === 'movie'`. Each attaches to a TV component by
  **any** relation type, or becomes a `STANDALONE_MOVIE`.

So under q2's chain-forming answer, `ona` joins `tvIds` and three outcomes follow, derived from the
algorithm rather than from a run:

1. **A standalone ONA with no sequel/prequel edge** → a one-member component → `type: 'SERIES'` with
   one `TV_SEASON` entry, `orderIndex: 0`. **This is `Devilman: Crybaby`**, and it reads "Season 1".
2. **An ONA that is a `sequel`/`prequel` of a tracked TV show** → merges into that chain and reads
   "Season n". Desirable, and §2.5 is why it is also the expensive case.
3. **An ONA related to a TV show by any *other* edge** (side story, spin-off, other) → **its own
   separate series**, because the union only follows sequel/prequel. Today it is dropped; after the
   widening it is a second library row that looks like a duplicate of a show the user already has.
   **Nothing in the current design prevents this**, and it is the outcome a check is least likely to
   be looking for.

And the entries are tickable: `isTickableOnAdd` is `arcsForMalId(entry.malId) === undefined`, which has
nothing to do with media type, so a new ONA season ticks like any other.

### 2.5 ⚠️ FINDING — there is a THIRD statement of the fact, it is server-side, and it makes its own comment false

`supabase/functions/mal-monthly-sync/index.ts`:261:

```ts
if (next.detail.media_type !== 'tv') break;
```

**`prd/40` Constraint 2 names the client set and the two client filters. It does not name this.** Nor
does `SPECS.md`:203, nor `seriesGrouping.ts`'s own header, nor
`__tests__/groupableMediaType.test.ts` — which pins the predicate *against grouping's real behaviour*
precisely so the two cannot drift, and which cannot see Deno at all.

**And the comment five lines above it is written in terms of the allowlist:**

> *"a `sequel` edge pointing at a movie or an OVA is a **correct** reason to stop (seriesGrouping.ts
> could not place it anyway) and must stay silent, while a lost fetch truncates a chain we believed
> in."*

The parenthetical is the whole justification for that `break` being silent rather than counted, and
**widening the allowlist makes it false**. `CLAUDE.md`'s Conventions name this exact class: *"a false
claim about a mechanism is invisible to any test … when you change how something works, the comments
that describe it are part of the change."*

**Three consequences, and they are what re-price this plan:**

1. **It needs an Edge Function deploy.** Not a client-only change, and so not purely a "continue"
   step: a deploy is a user-run action (`docs/setup.md`), and plan 99 measured the deployed functions
   as 24 days behind the repo with **11 of 13** already changed under them. A deploy here ships that
   backlog too. **q3 is this question.**
2. **Leaving it alone is a silent half-widening.** A new ONA *season* of a tracked series would then
   be found by a fresh import but never by the monthly sweep — the two halves of the same fact
   disagreeing, which is exactly the failure mode `groupableMediaType.test.ts` was written to make
   impossible on the client.
3. **The new-season alert is the user-visible symptom**, not grouping: `new_season_available` would
   never flip for an ONA continuation.

### 2.6 ⚠️ FINDING — "Check for new shows" will NOT pick up every dropped ONA, and that is by design

The heading's step-4 check says *"it seeds from every list id not already in the library, so it is
exactly the path that picks up previously-dropped rows without a re-import."* **The seeding half is
exactly right** — `ImportRepository.ts`:227 is
`entries.map((e) => e.node.id).filter((id) => !trackedMalIds.has(id))`. **The conclusion is too broad.**

Two lines later `runAdditiveSync` applies `rejectSeriesOverlapping(onUserList, trackedMalIds)`, and its
own comment says what that costs:

> *"A newly-added row that turns out to be season 4 of something already tracked **is** grouped here
> and is then dropped on purpose (see this function's header — modifying existing rows is monthly
> sync's job). That is a deferral, not an inability."*

So after the widening:

- an ONA that groups **standalone** (§2.4 outcome 1) → added by "Check for new shows". ✅ **This is
  `Devilman: Crybaby`, so the heading's named check does pass.**
- an ONA that groups **into a series already in the library** (§2.4 outcome 2) → **grouped, then
  dropped**, and *"Check for new shows" will not add it, ever.* Its route is the monthly sync — which
  is §2.5's `break`, unwidened.

**The two findings compose into one gap**: the case the check cannot see is the same case the Edge
Function refuses. A check written as *"the ONA lands in the library"* over a standalone title would
pass while that gap stayed wide open, which is why §8's check names a second title and §6 edge case 3
names the shape.

### 2.7 What a widening costs the test suite, measured

Three files assert today's two values, and one of them does it as a **pin**:

- **`__tests__/groupableMediaType.test.ts`** — `expect(GROUPABLE_MEDIA_TYPES.size).toBe(2)`, and a
  `NOT_GROUPABLE` array that **contains `'ona'`, `'ova'` and `'special'` by name**, each with a cited
  comment explaining it is one of *"the five documented values that are neither `tv` nor `movie`"*.
  Whichever types are admitted move out of that array, and `.toBe(2)` becomes whatever the new size
  is. ⚠️ **`.toBe(2)` is a pin on today's tree, which `build_plan.md`'s standing lesson says to
  prefer a floor to** — and this is the legitimate change that makes it go red. **Replacing it with a
  floor is part of this plan, not a licence to delete it**: the assertion's real job is that the set
  and the algorithm agree, and the `describe('the predicate agrees with what groupIntoSeries actually
  does')` block below it is where that lives.
- **`__tests__/untrackedListEntries.test.ts`** — its header names *"`seriesGrouping.ts`'s allowlist
  (`tv`, `movie`)"*.
- **`__tests__/vendorFacts.test.ts`**:308-311 — validates every value in the set against MAL's own
  documented list, so a typo'd or invented addition (`'ONA'`, `'web'`) fails there. **This one is a
  net positive and needs no change**: it is the guard that makes a widening safe to write.

### 2.8 What this plan does NOT reopen

`prd/20`'s **q6** — the MAL-tally pool-selection loss — was signed off **2026-11-09** as *accept the
loss*, and the refusal is written in three places including a comment on
`supabase/functions/mal-recommendations/index.ts`. Widening the allowlist does not touch it. **A
session that reads "ONA is allowed now" must not conclude that the recommendations half was fixed.**

---

### 2.9 ⚠️ FINDING (2026-12-29, found while building step 1; **corrected while building step 2**) — a FOURTH statement of the fact, client-side, and this PRD counted three

§2.5 found the third, in Deno, and said no document in this repo named it. **There is a fourth, in
the same file as the first two.** `missingSequelPrequelIds` (`src/domain/seriesGrouping.ts`) gates
closure expansion on its own copy of the chain-forming filter:

```ts
const tvIds = Array.from(known.values())
  .filter((a) => a.mediaType === 'tv')
```

**It was deliberately NOT widened** — the user's decision on 2026-12-29, taken as a question rather
than a judgment call, because widening it expands the fetch closure and therefore the MAL request
count, which is a cost this PRD never priced and which touches `importBudget` and guardrail #3's §6
burden argument.

⚠️ **THE GAP IS NARROWER THAN THIS SECTION FIRST CLAIMED, and the correction is the useful part.**
The first draft said the gap meant an ONA sequel would not be fetched, implying the import path. **It
does not reach the import path at all.** Measured 2026-12-29 while building step 2:

| Path | How it expands the closure | ONA sibling fetched? |
|---|---|---|
| **Import** | `src/repositories/ImportRepository.ts`'s own pass — **every** `related_anime` node id, regardless of `media_type` *and* of `relation_type*`, until the closure is exhausted | **Yes** |
| **Discover** | `missingSequelPrequelIds`, i.e. `sequel`/`prequel` edges of **`tv` ids only** | **No** |

**So the gap is Discover-only.** On a first import §2.4 outcome 2 works: the ONA sibling is fetched by
a type-agnostic pass and grouping unions it, both ends being chain-forming now. In Discover, an ONA
in the results does not pull its TV siblings in, so it can come out a one-entry series beside a show
the user already has — §2.4 outcome 3's shape, reached by a different road.

**`missingSequelPrequelIds`' own header is stale on this point and was already stale before plan
102**: it says *"a single search/browse/**import** batch can easily miss a sibling season, so callers
should fetch these"*, and the import path has its own wider pass and does not call this function.
Only `src/repositories/DiscoverRepository.ts` does. **Not repaired here** — it is not this plan's
subject and the sentence is pre-existing — but it is named so the next reader does not re-derive it.

**Why nothing is false in the function itself.** Its header also says *"referenced by a sequel/prequel
edge from a known **TV** entry"*, which still accurately describes what it does. So this is a gap in
behaviour, not a stale mechanism claim. **And that is why no test went red**:
`__tests__/groupableMediaType.test.ts`'s ONA-seed arm asserts the ONA does not reach its TV parent,
which is true under both the narrow and the widened reading.

**Reserved step, not scope.** Widening it is **a step of its own**, so the extra MAL calls are costed
and the import budget checked on their own rather than riding in on a step about an allowlist. Until
that step is written this stands beside §2.6 as a known, named, accepted gap — now a correctly sized
one.

**The count to state from here is FOUR statements of one fact plus the Deno one**, not three:
`GROUPABLE_MEDIA_TYPES`, `groupIntoSeries`' chain-forming filter, `groupIntoSeries`' attaching
filter, `missingSequelPrequelIds`' own filter, and `mal-monthly-sync`'s — and `prd/40` Constraint 2's
*"two statements of one fact"* was already an undercount when it was written.

### 2.10 ⚠️ FINDING (2026-12-29, found while building step 4) — §2.3 names THREE prose sites and there are ELEVEN, and one of them is not prose

**Step 4 is "the three downstream prose sites". A sweep found eleven statements of the old pair**,
and §2.3's list is a sample rather than a census — the third time this PRD has undercounted a
population after going looking for it (§2.5 found a third filter, §2.9 a fourth, this a ninth-to-
eleventh prose site). **Corrected in step 4**, all of them:

| Site | What it said |
|---|---|
| `untrackedListEntries.ts`:6 | *"builds rows from `tv` and `movie` only"* — header |
| `untrackedListEntries.ts`:143 | **the user-facing clause** (q5 (a)) |
| `discoverEmptyCause.ts`:10 | *"builds rows from `tv` and `movie` only"* |
| `discoverEmptyCause.ts`:25 | *"not one of them is a `tv` or a `movie`"* — the one §2.3 names |
| `discoverEmptyCause.ts`:38 | *"how many of those are a `tv` or a `movie`"* |
| `DiscoverRepository.ts`:327 | *"is a `tv` or a `movie`"* |
| `mal-recommendations/index.ts`:7 | *"builds rows from `tv` and `movie` only"* |
| `taste-candidates/index.ts`:71 | *"allowlist of two"*, and an ONA named as producing no card |
| `__tests__/discoverEmptyCause.test.ts`:3, :156 | the same claim, twice |
| `__tests__/groupableMediaType.test.ts`:3 | *"keeps two MAL media types"* — in the file step 3 edited |

**Two of §2.3's three did not arise.** `GeneratedCandidateRepository`'s comment does not name the two
types (it says only *"fails toward rejection, like the predicate itself"*), and neither does
`mal-recommendations`' fail-closed paragraph — both verified by grep, both needing nothing. So the
step's real shape was *one named site, two that did not arise, and eight nobody had listed*.

---

⚠️ **AND ONE SITE IS BEHAVIOUR, NOT PROSE — it is left alone and it is a question for the user.**

`supabase/functions/taste-candidates/index.ts`:88, inside `SYSTEM_PROMPT`:

```
'Only suggest TV series and movies. Never suggest an OVA, ONA, special, music video or short.',
```

**This asks the model to withhold exactly what plan 102 just taught the app to show.** An ONA would
now produce a card; the prompt still names it as something never to suggest. The comment above it
explained the exclusion in terms of *"produces no card at all"*, which is now false for `ona`.

**Why it was not changed with the prose.** Three reasons, each of which makes it a step rather than a
correction: it changes **what the model is asked for**, and so the candidate pool and what a user
sees in "For you"; it needs **this Edge Function redeployed**, a second deploy beyond step 2's; and
`__tests__/generatedPicksGroupable.test.ts`:64 **pins the sentence**, so the change is code plus test
plus deploy. It is also genuinely arguable: the prompt's own comment says *"it asks; it does not
decide"*, and the authority is the client's resolve-time filter, which now admits ONAs regardless —
so the only cost of leaving it is suggestions not made, not wrong cards shown.

**The gap is recorded in the function's own comment** so the next reader does not find a prompt
disagreeing with the allowlist and no reason why.

---

## 3. Success criteria

1. **A standalone ONA on the user's MAL list reaches the library** with an entry that ticks —
   `Devilman: Crybaby` being the named instance.
2. **Every statement of the allowlist fact agrees**, including the Deno one (§2.5) if q3 admits it,
   and no site reads a media type the others do not.
3. **The fail-closed default survives.** `null`, `''`, `'TV'`, `'music'`, `'unknown'` and an
   undocumented future value all still read as not groupable. **`unknown` stays out and that is a
   decision, not an omission** — it is MAL withholding the answer (`prd/40` constraint 3).
4. **The untracked notice stops saying something false.** `untrackedExplanation`'s type clause names
   what the app actually tracks after the widening (q5).
5. **`SPECS.md`:203's allowlist paragraph is rewritten**, not annotated, and :205's reserved-mapping
   sentence is replaced by the decision that was taken.
6. **No new vocabulary and no migration.** `EntryKind` stays a union of two and
   `series_entries.kind`'s `check (kind in ('TV_SEASON', 'MOVIE'))` is untouched — verified at
   `supabase/migrations/20260807000000_series_schema.sql`:55.
7. **Every expected test figure is derived on paper from the inputs**, never read off a run
   (`prd/40` criterion 6, and the standing rule).
8. **No assertion in this plan pins a count that ordinary work moves.** §2.7's `.toBe(2)` is the
   example being corrected, not repeated.

---

## 4. Scope

**In:**

- `GROUPABLE_MEDIA_TYPES` and `groupIntoSeries`' two role filters (`src/domain/seriesGrouping.ts`).
- `supabase/functions/mal-monthly-sync/index.ts`:261 and its comment, **under q3 (a)**.
- `untrackedExplanation`'s type clause (`src/domain/untrackedListEntries.ts`).
- `discoverEmptyCause.ts`'s `NONE_GROUPABLE` doc comment, which names the two types.
- `seriesGrouping.ts`'s own header and `isGroupableMediaType`'s doc comment — both state the
  two-value fact and its reasoning in prose.
- `SPECS.md` §3's allowlist paragraph (:203) and the reserved-mapping sentence (:205).
- `__tests__/groupableMediaType.test.ts`, `__tests__/untrackedListEntries.test.ts`.

**Out, explicitly:**

- **A third `EntryKind`.** `prd/40` q1 option 2, declined 2026-11-18 and not reopened here (§1).
- **`music` and `unknown`**, under every answer to q1 (§3 criterion 3).
- **`prd/20` q6's pool-selection loss** (§2.8).
- **Any change to `EntryKind`'s labels** — no "Extra n" (`prd/40` Q3 option 2, declined with the
  reasoning that renaming the attaching half to accommodate a minority makes every existing library
  read worse).
- **Retro-fixing libraries already imported.** A widening changes what *future* grouping does;
  nothing re-groups an existing library, and §2.6 is the limit of what the two refresh paths reach.
  **A backfill is a different plan** and must not be smuggled in as "the check didn't pass".
- **The relation walk itself.** `retainSeriesOnUserList`'s header records that the import walks every
  `related_anime` edge and that a 40-show library once dragged in ~180 phantom rows; the retention
  filter is what holds that, and widening the allowlist widens the *input* to it, not its rule.
- **`GLOSSARY.md`'s *Half* headword**, which option 1 leaves true (*"one of the two independent
  backlogs"*) — this is the thing option 2 would have falsified.

---

## 5. Constraints

1. **`EntryKind`'s two values are roles, not formats** (`SPECS.md`:205). The whole plan rests on this,
   and it is what makes the change migration-free.
2. **The set and the two filters are statements of one fact**, pinned against grouping's real
   behaviour by `groupableMediaType.test.ts` — *"so expect it to fail first, and that is correct"*
   (`prd/40` Constraint 2). **Plus the third, in Deno** (§2.5), which that pin cannot see.
3. **`isGroupableMediaType` must keep failing toward rejection.** Widening the allowlist is adding
   members, never loosening the default.
4. **`SEQUEL_PREQUEL_TV` joins only ends that are both in the chain-forming set.** Admitting `ona` to
   that set therefore admits ONA↔TV sequel edges automatically — this is a consequence, not a second
   change, and §2.4 outcome 3 is what it does *not* cover.
5. **Comment every non-trivial function** — the role reading (chain-forming vs attaching) must land in
   a comment or the next reader rediscovers it (`prd/40` Constraint 5).
6. **`SPECS.md`: a new decision replaces the old wording outright.**
7. **Mutation-check every assertion**, each half turned off separately (`prd/40` Constraint 7).
8. **An Edge Function change needs a deploy, and the deploy is the user's.** `npx supabase functions
   deploy … --use-api --yes` from this machine (no Docker here); and the deployed backend is already
   behind, so the deploy ships more than this plan. **It is named in the check, not assumed.**
9. **No MAL field changes and no cache-key change.** `media_type` is already requested on both the
   list call and the detail call, so this costs no request and no `fields` edit — which means
   **guardrail #3's cache-version rule is not engaged**, and must not be bumped "to be safe".
10. **Nothing here is a new category of MAL-obtained user data.** Guardrail #6's inventory is
    unchanged: the import seed is already in scope and this widens which rows it covers, not what is
    stored about them.

---

## 6. Edge cases

1. **A standalone ONA** → one-entry `SERIES` reading "Season 1" (§2.4 outcome 1). The named case.
2. **An ONA that is a sequel of a tracked TV show** → merges into the chain (§2.4 outcome 2). **On a
   fresh import it lands as a season; on "Check for new shows" it is dropped** (§2.6); on the monthly
   sync it depends entirely on q3.
3. **An ONA related by a non-sequel edge** → **a second library row beside the show it belongs to**
   (§2.4 outcome 3). The one a check will not be looking for and the one most likely to read as a
   bug.
4. **A 2-minute ONA short.** "ONA" spans `Devilman: Crybaby`'s 10 episodes and a 2-minute promo short.
   `GROUPABLE_MEDIA_TYPES` is a bare `Set` with no length test, while `num_episodes` is **already**
   requested on the detail call — so admitting `ona` admits both. **This is the strongest argument
   that `ona` is too coarse rather than too narrow**, and it is **q4**.
5. **An ONA whose detail call fails.** Its type is now trackable, so `untrackedListEntries` flips it
   from `NOT_TRACKABLE_TYPE` to `NO_DETAILS` — and the notice's retry clause starts applying to it,
   correctly.
6. **An OVA or Special, under q1 (a).** Still dropped, still named in the notice — and the notice's
   sentence must now say *"TV series, movies and ONAs"* or equivalent, or it misdescribes its own
   list (q5).
7. **An OVA or Special, under q1 (b).** Each attaches to its TV chain as a `MOVIE`, reading "Movie n".
   A long-running show carries many: every one lands in the **movies half**, moving the user's
   `WATCHED_PARTIAL` counts, the share page's numbers and the Count-scope lens. **`prd/40` priced the
   label cost; it did not price the volume**, and this is why (a) is recommended.
8. **A `music` row, an `unknown` row, a `'TV'` row, an empty string, a future value.** All still
   rejected (criterion 3). `vendorFacts.test.ts` is what keeps an invented value out of the set.
9. **A guest account.** Has no MAL list at all, so nothing here reaches it — and guardrail #6's "zero
   exposure" is unchanged.
10. **An existing library, unchanged.** Nothing re-groups it. The user's own account already holds
    whatever the first import produced, and the widened allowlist reaches it only through the two
    refresh paths §2.6 bounds. **Saying so plainly is part of the check**, or a pass looks like a
    failure.

---

## 7. Open questions

### q1 — ✅ ANSWERED 2026-12-28: **(a), `ona` only.** Asked alone, as a step-0 gate.

> **The answer, recorded before the reasoning below it:** (a) — `ona` is admitted; **`ova` and
> `special` are deferred with a written deferral in `SPECS.md`**, the way `prd/40` wrote this one.
> The four options were put with their costs in the options themselves, so **(b) was declined while
> its standing as `prd/40` Q2's own recommendation was visible**, and (c) while its fail-closed
> breach was.
>
> ⚠️ **Answered WITHOUT the two unread titles.** They were asked for in the same message, per §8,
> and were not supplied; the answer rests on the one confirmed ONA plus the user's instruction.
> §2.2's gap and §9's first bullet are both still open — but they can no longer move this answer,
> because (b) is the branch they would have supported and it was put and declined.

**The question as it was put — which `media_type` values are admitted?**

`prd/40` Q2's three shapes, re-put against a number that now exists (§2.2) — and asked alone because
q2 and q4 are priced differently under each.

- (a) ✅ **`ona` only.** *Recommended.* It is the one the user named, the one confirmed in the count,
  and the one that is **a show in its own right** — so the chain-forming mapping is label-correct
  ("Season 1" is simply true of a 10-episode ONA) rather than a price paid. `prd/40` Q2 recommended
  all three, and **this is a departure from that recommendation, stated as one**: edge case 7 is the
  reason. An OVA or Special reading "Movie 2" was costed there as a label, and the volume was never
  costed — a long-running show carries many specials, every one of which would enter the movies half
  and move numbers the share page and the Count-scope lens both read. **`ova`/`special` are deferred,
  with the deferral written into `SPECS.md` the way this one was**, so the next round inherits a
  reserved step rather than a silence.
- (b) **`ona`, `ova`, `special`** — the three that are shows, and `prd/40` Q2's own recommendation.
  Pick this if the two unread titles (§2.2) turn out to be an OVA and a Special, which would make it
  the answer the measurement supports.
- (c) **All five.** Wrong under `prd/40`'s reasoning and this one's: a music video is not a thing to
  track, and `unknown` is MAL withholding the answer, which must stay fail-closed.
- (d) **Decline after all / the premise is wrong.**

### q2 — ✅ ANSWERED 2026-12-28: **(a), chain-forming.**

> `ona` joins `tvIds`, seeds a season chain and reads "Season n". `Devilman: Crybaby` lands as a
> one-entry **SERIES**, not a `STANDALONE_MOVIE`.

`prd/40` Q3, moot there and live now.

- (a) ✅ **Chain-forming** — it seeds a season chain and reads "Season n". *Recommended*, as `prd/40`
  Q3 recommended, and the reasoning is unchanged: *"3 would stop an ONA-only show forming a series,
  defeating the point."* `Devilman: Crybaby` as a one-entry **SERIES** is the correct shape; as an
  attaching entry with no chain to attach to it would be a `STANDALONE_MOVIE` — a ten-episode series
  filed as a film.
- (b) **Attaching** — reads "Movie n", and an ONA-only show becomes a standalone "movie". Defeats the
  purpose for the named case.

### q3 — ✅ ANSWERED 2026-12-28: **(a), widen it and ship the deploy.**

> The Deno `break` widens in the same plan, its comment is fixed with it, and **the deploy is part of
> the check**. **The honest cost is accepted, not discovered:** the deploy ships plan 99's measured
> backlog with it, and that is said out loud in the check body. **This is what makes step 2 arise and
> what makes q6 (a)'s third arm live.**

§2.5. The question the heading does not contain.

- (a) ✅ **Yes — widen it in the same plan, fix its comment, and the deploy is part of the check.**
  *Recommended.* Leaving it is a half-widening whose symptom is invisible (a new ONA season that never
  flips `new_season_available`), and its comment is false the moment step 2 lands, which is the class
  `CLAUDE.md` says no test can catch. **The honest cost is stated rather than hidden:** the deploy
  ships plan 99's measured backlog with it, and that is a thing to say out loud in the check, not a
  surprise to discover.
- (b) **No — client only, and the Deno `break` becomes a named, written-down gap**, with a reserved
  step. Keeps this plan deploy-free; leaves two statements of one fact disagreeing on purpose, which
  is the exact condition `groupableMediaType.test.ts` exists to prevent on the half it can see.
- (c) **Widen it, but defer the deploy to a later sitting.** The repo and production then disagree
  about grouping — which is `prd/99` q1's whole subject, and that plan put the deployed state in
  `CHECKS.md` with its reading date precisely so this could be said rather than assumed.

### q4 — ✅ ANSWERED 2026-12-28: **(a), a bare `Set`.**

> No episode floor. A short ONA that lands as a one-entry series is visible and removable; a floor
> would be this repo's one figure derived from neither a vendor document nor paper arithmetic, and it
> fails **closed** on a show MAL has not numbered yet — the defect this plan fixes, re-introduced
> with a threshold.

Edge case 4. `num_episodes` is already on the detail call, so a floor is free to ask for.

- (a) ✅ **Stays a bare `Set`.** *Recommended.* A 2-minute ONA short that lands as a one-entry series is
  **visible and removable** — the Library's long-press removal exists — whereas an episode floor is a
  new invented number with no source, it would be the one figure in this repo derived from neither a
  vendor document nor paper arithmetic, and it fails *closed* on a show MAL simply has not numbered yet
  (`num_episodes` is 0 for an unaired or unnumbered entry, which is `episodeCount: anime.numEpisodes ?? 0`
  in grouping today). **An allowlist that silently drops a real show for having too few episodes is the
  defect this plan is fixing, re-introduced with a threshold.**
- (b) **A length predicate** (`ona` groupable only at ≥ N episodes). Keeps shorts out. Needs N, needs a
  decision about `num_episodes: 0`, and turns a membership test into a judgement.
- (c) **Admit `ona` and filter shorts somewhere else** (the notice, Discover). Two places holding one
  rule, which §2.5 is a cautionary tale about.

### q5 — ✅ ANSWERED 2026-12-28: **(a), assembled from the admitted set.**

> The clause names what is tracked by building it from the allowlist rather than typing it as prose,
> so it cannot drift from `GROUPABLE_MEDIA_TYPES` a third time. The seam already exists.

Criterion 4. `untrackedExplanation`'s type clause is *"This app tracks TV series and movies, so the rest
are left out."* — false under every answer to q1 except (d).

- (a) ✅ **Rewrite the clause to name what is tracked**, assembled from the admitted set rather than
  typed as prose, so it cannot drift from the allowlist a third time. *Recommended* — it is the same
  "one fact, several statements" hazard this whole PRD is about, and the clause is already assembled
  rather than written out three times, so the seam exists.
- (b) **Rewrite it as a literal sentence.** Cheapest, and it is the thing that will be stale next time.
- (c) **Leave it** — it is wrong.

### q6 — ✅ ANSWERED 2026-12-28: **(a), all three arms.**

> The floor replacing `.toBe(2)`, the admitted types moved out of `NOT_GROUPABLE`, **and the
> cross-runtime source-text arm** asserting the Deno `break` and the client's chain-forming filter
> name the same values. **Live because q3 was answered (a)** — it is the only thing that would catch
> §2.5 recurring, and it is the finding this plan paid for. **A floor, never a pin on today's tree.**

§2.7.

- (a) ✅ **Replace `.toBe(2)` with a floor plus the explicit admitted set**, move the admitted types out
  of `NOT_GROUPABLE`, and **add one arm asserting that the Deno `break` and the client's chain-forming
  filter name the same values** (under q3 (a)) — a source-text arm, since no test can run Deno here.
  *Recommended.* The third arm is the only thing that would catch §2.5 ever happening again, and it is
  the finding this plan paid for.
- (b) **The first two only.** Leaves the Deno half held by nothing, which is how it got here.
- (c) **A new test file.** The rule is about grouping's allowlist and `groupableMediaType.test.ts` is
  the file for that family (`CLAUDE.md`'s one-file-per-document-family convention, applied to code).

### q7 — ✅ ANSWERED 2026-12-28: **(a), one letter — and it is `CL`, not `CK`.**

> One letter covering **both halves**: the standalone ONA landing via "Check for new shows" *and* the
> Edge Function deploy, which q3 (a) makes one sitting rather than two. The `BR` precedent of one
> folded check for more than one subject applies.
>
> ⚠️ **The letter below is WRONG and is left standing as the record of why the rule exists.**
> `CK` was spent by plan 101 on 2026-12-28. **`CL` was read off `CHECKS.md`'s trail immediately
> before q7 was put**, which is what the paragraph's own last sentence instructs.

**The question as it was put — one letter or two?**

`CHECKS.md`'s next free letter is **`CK`**, returned untouched by plans 98, 99 and 100. **Plan 101 also
asks for it** — if both are signed off, the later one takes `CL`; whichever is written second re-reads
`CHECKS.md` on disk rather than carrying a letter from this file (`CLAUDE.md`'s shared-file rule, and
the standing lesson that a spent letter must never be carried).

- (a) ✅ **One letter, covering both halves — the standalone ONA landing *and* the deploy.** *Recommended.*
- (b) **Two letters**, splitting grouping from the deploy. Defensible under q3 (c), where they are
  genuinely different sittings.

---

## 8. Implementation plan

**Step 0 — ask q1 alone**, then q2–q7. Record the answers in this file's status line before any code.
**And before q1 is put, the two unread titles and their reason lines are asked for** (§2.2) — they do
not decide *whether*, they decide *which*, so they belong with the gate and not before it.

1. **Widen the allowlist and the role filter**, together (constraint 2): `GROUPABLE_MEDIA_TYPES` and
   `groupIntoSeries`' chain-forming filter in one edit, with `isGroupableMediaType`'s and the file
   header's prose corrected in the same change (constraint 5). **Expect
   `groupableMediaType.test.ts` to go red here, which is correct** — step 3 is what makes it right
   rather than quiet.
2. **The Deno half**, under q3 (a): `mal-monthly-sync`'s `break` and its comment.
3. **The tests** (q6): the floor, the moved values, and the cross-runtime arm. Figures derived on
   paper (criterion 7), every assertion mutation-checked (constraint 7).
4. **The three downstream prose sites** (§2.3): `untrackedExplanation`'s clause (q5),
   `discoverEmptyCause`'s `NONE_GROUPABLE` comment, and `GeneratedCandidateRepository`'s if its
   comment names the two types.
5. **`SPECS.md` §3** — :203 rewritten, :205 replaced by the decision taken, and q1 (a)'s deferral of
   `ova`/`special` written down there as `prd/40` wrote this one.
6. **Bookkeeping**: `build_plan.md`'s plan 102 heading, `CHECKS.md`'s letter, this file's status line.
   Both are **shared files** — re-read on disk immediately before writing, `git diff` before
   committing.

**The check the user runs:** with the widened allowlist deployed, run **"Check for new shows"** from the
Library's ⋯ menu — it seeds from every list id not already in the library, so it is the path that picks
up a previously-dropped row without a re-import. **`Devilman: Crybaby` should land in the library as a
series with one tickable season.** Then open the import notice's count: it should name **fewer** shows
than before, and any ONA still named there should be named as *"MyAnimeList didn't return its details"*
rather than as a type. **Failure looks like**: `Devilman: Crybaby` still named in the untracked notice;
or landing as a series whose entry cannot be ticked; or landing as a *movie*; or the notice still
saying *"This app tracks TV series and movies"*. ⚠️ **What is NOT a failure** (§2.6, edge cases 2 and
10): an ONA that belongs to a show already in the library not appearing — that one is deferred to the
monthly sync by design, and the library already on the device is not re-grouped by anything.

---

## 9. What this PRD does not know

- **Two of the three titles, and all three reason lines** (§2.2). It is the one gap that changes an
  answer — q1 (b) is the measurement-supported choice if the other two are an OVA and a Special — and
  it is a question for the user, not a thing to derive.
- **How many ONAs are in the user's library's *relation closure*.** `retainSeriesOnUserList` drops
  anything not on the list, so the blast radius of §2.4 outcome 3 is bounded by the list — but not
  counted. The ~180-phantom-row anecdote in that function's header is the only figure anyone has, and
  it is about `tv`/`movie`.
- **Whether the live `mal-monthly-sync` is the build in this repo.** Plan 99 measured 11 of 13
  functions as changed-since-deploy on 2026-12-27; §2.5's `break` is in the **repo**, and what is
  running in production on the day of the deploy is a `CHECKS.md` fact with a reading date, not a
  claim this file can make (`CLAUDE.md`, plan 99 q1 (a)).
- **Whether any of the three MAL `media_type` strings has changed.** `docs/research/mal-api-v2-fields.md`
  was read **2026-11-09** and records seven values with no changelog on the source page. A widening
  writes a new string into the allowlist, and `vendorFacts.test.ts` validates it against that reading —
  so if the reading has gone stale, the test is confidently wrong in the same direction. **Re-reading
  that page before step 1 is cheap and is not in the plan above**; it should be, if q1 admits more than
  `ona`.
