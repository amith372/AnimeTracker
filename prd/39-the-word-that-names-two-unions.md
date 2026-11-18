# PRD 39 — The word that names two unions

> ## SIGNED OFF 2026-11-18 — all seven as recommended; it is a two-file plan with no code
>
> Part of the "sign off all" sitting.
>
> **q1 declare** — a third pair in `GLOSSARY.md`'s header note and in `docs/agents/domain.md`,
> exactly as *Watched* is handled. Not a rename: the only renameable side has no better name
> available (`type` and `state` are both taken by DB-backed vocabulary), and the glossary's
> reservation is a rule about **prose**, which is where the documented error actually happened.
> **q2** both files, following the *Watched* precedent verbatim, and **not** by running the
> domain-modeling skill this sitting — the wording is a two-sentence declaration this PRD already
> settled. The declaration must say these are **two concepts sharing a field name**, not one concept
> in two scopes like *Watched*. **q3 and q4 are moot** — they exist only under a rename.
> **q5** keep `GLOSSARY.md`:114's *Avoid* line where it is; it stops "kind" being used for **Half**,
> which is a third meaning and a genuine error. **q7** option 1, a read by the user.
>
> **q6 — the pointer test, conditionally.** Write it only if it fails for the right reason: assert
> the two files' pair lists match in count **and** both name `kind`, then **mutation-check by
> removing the declaration from each file separately**. **If it cannot be made to fail on both
> mutations, it is not written and the answer is q6 option 3** — a test over prose that cannot fail
> is theatre, and this plan would rather have none.


**Plan 53. Written 2026-11-16 by round twenty-five of the asking. NOT SIGNED OFF — seven questions,
each with a recommendation. q1 is to be asked and answered alone, because it decides whether q3, q4
and q5 exist at all.**

| | answer |
|---|---|
| **Q1** declare the collision deliberate, or rename one side | open — **ask this one alone** |
| **Q2** if declared: where it is declared, and in whose words | open |
| **Q3** if renamed: which side, and to what — `type` and `state` are both already taken | open |
| **Q4** whether the identifier tail moves with it | open |
| **Q5** whether `GLOSSARY.md`'s `Half` *Avoid* line changes, since it is what creates the reservation | open |
| **Q6** what a test can assert here, if anything | open |
| **Q7** what the check is, for a plan with no user-visible change | open |

**Round twenty-five's pick, and the first inherited candidate in seven rounds.** The user chose it
over a third `EntryKind`, the only other entry left on the list; both had been offered and passed
over four times before this.

**Said plainly:** `GLOSSARY.md`:114 reserves the word *kind* for an entry's season-or-movie, and
`src/domain/seriesStatus.ts`:15 uses it as the discriminant of the **status** union. It has already
caused one documented error. But the reason it is worth a plan rather than a rename is what the
reading found: **the cheap side to rename has no better name available, and the glossary has already
set a precedent for the other answer.**

---

## Problem

### The collision, stated exactly

Three facts, each verified in code 2026-11-16:

- **`GLOSSARY.md`:114**, under **Half**: *"_Avoid_: category, kind (that is an entry's
  season-or-movie)"*. So the glossary does not merely use *kind* for the entry — it **reserves** it,
  by telling a reader not to use it for anything else.
- **`src/domain/series.ts`:10** names the entry's `EntryKind` field `kind`. Consistent with the
  reservation, and backed by a **Postgres column**: `series_entries.kind`, with
  `check (kind in ('TV_SEASON', 'MOVIE'))` at `20260807000000_series_schema.sql`:44.
- **`src/domain/seriesStatus.ts`:15-25** discriminates `SeriesStatus` — a different union, six
  values, nothing to do with seasons or movies — on a field also named `kind`.

**The sharpest form of it is inside one file, sixteen lines apart.** `seriesStatus.ts`:15 opens the
status union with `{ kind: 'PLAN' }`, and `seriesStatus.ts`:30 declares
`interface EntryStatusInput { kind: EntryKind; … }`. One file, one word, both meanings, no comment
distinguishing them.

### What the entry on the list got wrong, and it undersells the problem

`build_plan.md`'s carried entry describes a word naming two unions and prices it at *"148
occurrences across 10 non-test files plus 26 test files"*. Re-measured today:

- **`status.kind` reads: 28 occurrences across 10 non-test files.**
- **Status-kind constructions (`kind: '<one of the six>'`): 12 non-test — all of them inside
  `seriesStatus.ts` — and 78 in tests.**
- **13 files construct a status kind at all**, counting tests.
- Entry-kind constructions, by contrast: **4 non-test, 56 in tests.**

So "148" is not a measure of the collision, and here is why it cannot be: **the two unions share
their values, not just the word.** `ManualStatus` is
`'PLAN' | 'CURRENTLY_WATCHING' | 'DROPPED' | 'WATCHED_FORGOT' | 'NONE'` (`types.ts`:35), and **four
of those five strings are character-identical to four of `SeriesStatus['kind']`'s six.** A grep for
`'DROPPED'` cannot tell a manual override from a derived status, which is exactly what a count of
literals was doing. **The value space overlaps too, and the entry never says so.**

### The documented error the entry does name, re-verified

`build_plan.md`'s third-`EntryKind` entry listed "the meter" and "the push" among `EntryKind`'s
consumers. Neither is one: `progressMeter.ts`:157 and `malPush.ts`:25 both read
`series.status.kind`, and **neither file imports `EntryKind`** (`progressMeter.ts`:5 imports
`SeriesStatus`; `malPush.ts`:1 imports `Series`). The field name is the whole reason that was an
easy mistake to make, and it was made in this repo's own work list.

### The finding that decides the plan: the glossary already owns the word

**`GLOSSARY.md`:71** — *"**Status**: Where the user stands on a whole series. Six of them, and a
series is always in exactly one."*

That is the headword for the thing `status.kind` holds. **The glossary has no term "status kind" at
all**, so the code has coined a word for a concept the vocabulary already names — which is the one
thing `docs/agents/domain.md` tells a reader not to do: *"don't quietly coin a term."*

**And the glossary has already answered the general question once, the other way.** Its header,
lines 11-13:

> *"One word is used in two namespaces, deliberately and unavoidably: **Watched** names both a mark
> on one entry and a status on a whole series. Each is defined once below, in its own section, and
> the qualifier in the heading is how they are told apart in prose."*

So the project's established answer to "one word, two namespaces" is **declare it and define each
once**, not rename. `docs/agents/domain.md` records two such pairs for the skills to respect.
This would be a third — and the entry on the list is right that it is *"a collision rather than a
distinction"* only if nobody ever declares it.

### Why renaming is harder than it looks, in the one direction that is available

The entry assumes a rename is just a big mechanical diff. It is narrower than that, in both
directions:

- **The entry's `kind` cannot move.** It is a Postgres column with a check constraint, it rides the
  share payload (`shared-library/index.ts`:52's `series_entries(kind, …)`, typed as a bare `string`
  at :55), `sharedLibraryMapping.ts`:22 casts it back, and `mal-monthly-sync` reads it. Migrations
  are append-only, and on this machine a constraint **cannot be read back** to confirm the change
  (`db dump` needs Docker). The glossary also says this is the *correct* use of the word.
- **The status discriminant can move freely — it is never persisted.** There is no `status` column
  anywhere; `SeriesStatus` is derived at runtime by `deriveSeriesStatus` and only `manual_status` is
  stored. So renaming it touches **no migration, no payload, no RLS** — 40 non-test occurrences in
  about eleven files, plus 78 mechanical test constructions.
- **But the words it could move to are taken.** `type` is `series.type` (`SeriesType`, a DB column).
  `state` is `watch_state`/`WatchState`, the entry-mark vocabulary. What is left is `status`
  (`series.status.status`), or a coined word — and coining is the thing being complained about.

**That asymmetry is the finding.** The side that is cheap to rename is the side with no better name;
the side with the right name is the side that cannot be renamed. That is a strong argument for the
glossary's own precedent, and it is not in the entry.

### Nothing a user can see

No behaviour, no pixel, no query. This is a domain-modeling plan, which is why it has sat on the
list through seven rounds while eleven sign-offs waited — and also why it is cheap to finish.

---

## Success criteria

1. A reader who meets `status.kind` in code can find out, from the documentation this repo already
   loads, which of the two meanings it carries — without reading `seriesStatus.ts`.
2. `GLOSSARY.md`:114's reservation of *kind* and the code's actual use of it no longer contradict
   each other, by whichever of the two routes q1 picks.
3. `docs/agents/domain.md`'s list of deliberate term pairs is complete — either three pairs, or two
   plus a rename that removed the third.
4. **Zero behaviour change, and it is a criterion rather than an aspiration:** `npx tsc --noEmit`
   clean and all 1,163 tests green with no expected figure edited. A changed expectation in this
   plan means a rename went wrong.
5. Nothing in `supabase/migrations/` is touched, and no payload shape changes.
6. The `ManualStatus` / `SeriesStatus['kind']` value overlap is written down somewhere a future
   round will find it, so the next person to count literals knows what they are counting.

---

## Scope

**In:**

- `GLOSSARY.md` — the `Half` *Avoid* line, the `Status` entry, and the header's two-namespace note.
- `docs/agents/domain.md` — the list of pairs this repo distinguishes on purpose.
- `build_plan.md`'s carried entry, corrected or closed.
- `src/domain/seriesStatus.ts` and its readers, **only if q1 says rename.**
- One test, if q6 finds something a test can honestly assert.

**Out, explicitly:**

- **A third `EntryKind`.** It is the last candidate on the list and wants deciding on its own
  merits; this plan must not pre-empt it. Note the dependency, though: if a third kind ever lands,
  the entry's `kind` gains a third value and the collision gets *worse*, not better — which is a
  reason to settle this one first, not a reason to merge them.
- **`series_entries.kind`, the check constraint, and the share payload.** Immovable for the reasons
  above, and any option that touches them is out of scope by construction.
- **Collapsing `SeriesStatus` to a plain string union** by moving `WATCHED_PARTIAL`'s four counts
  out. It would remove the discriminant and the collision with it, but it is a real refactor of
  status derivation with a behaviour risk this plan's criterion 4 forbids. Named here so it is
  visibly considered and visibly declined.
- **Reconciling `ManualStatus` with `SeriesStatus['kind']`** — the shared values are deliberate (a
  manual status *becomes* the series status), and `SPECS.md`'s status-derivation table owns that
  relationship. In scope is documenting the overlap, not changing it.
- **Any `SPECS.md` behaviour text.** If this plan finds itself editing the status-derivation table,
  it has gone wrong.

---

## Constraints

1. **`GLOSSARY.md` is a lookup, never a second opinion** (its own header). It can be corrected by
   `SPECS.md`, not the reverse — so nothing here may introduce a glossary claim that the spec does
   not already support.
2. **`__tests__/specsPointers.test.ts` and `__tests__/agentPointers.test.ts` both read these
   files** and pass today (48 tests across those two plus `vendorFacts`). A reworded heading can
   break a pointer, so heading text is not free.
3. **`docs/agents/domain.md` says there is no `docs/adr/` and none should be created.** This
   decision's home is the glossary plus the commit message, per that file's own four-homes list.
4. **The `domain-modeling` skill is installed** (`mattpocock-skills:domain-modeling`), and its stated
   job is exactly this: codebase terminology and `GLOSSARY.md` edits. Whether to run it is part of
   q2 rather than assumed.
5. **Comment every non-trivial function** (`CLAUDE.md` Conventions) — a rename that leaves a comment
   describing the old name is a defect, and `seriesStatus.ts`'s comments name the field in prose.
6. **Mutation-check anything a test asserts**, the standing bar since plan 46.

---

## Edge cases

- **`EntryStatusInput`** (`seriesStatus.ts`:30) — the one type that carries *both* meanings' worth of
  confusion in one place: its `kind` is an `EntryKind`, inside the status module. A rename of the
  status discriminant leaves this field untouched and correct, which looks wrong at a glance and
  needs a comment either way.
- **`StatusFilter`** (`app/(tabs)/index.tsx`:63) is `SeriesStatus['kind'] | 'ALL'` — a derived type,
  so it follows a rename automatically but its *name* does not.
- **`statusDotColor(series.status.kind)`** — called at nine sites; `src/theme/statusColors.ts` takes
  the kind as its parameter, so the word appears in a theme module too.
- **The 78 test constructions.** Mechanical, but they are also where the repo's expected figures are
  derived on paper; a careless codemod that "fixes" an expectation instead of a field name is the
  one way this plan can break criterion 4.
- **A declaration that nobody reads.** `GLOSSARY.md` is reached through `docs/agents/domain.md`,
  which is reached only because `CLAUDE.md`'s Agent-skills section points at it. A third pair added
  to the glossary but not to `domain.md`'s list is invisible to the skills, which is the specific
  failure mode `CLAUDE.md` warns about twice.
- **`WATCHED` already being a declared two-namespace word.** The new declaration must not read as if
  it were the same phenomenon: *Watched* is one concept in two scopes; *kind* is two unrelated
  concepts sharing a field name. Different things, and flattening them would make the glossary
  wrong in a new way.

---

## Open questions

### Q1 — Declare the collision deliberate, or rename one side? **Ask and answer this one alone.**

Everything else here is downstream: a declaration is two files and no code, a rename is eleven files
plus 78 test constructions, and q3, q4 and q5 only exist in the second case. **Asked alone because
one answer's cost is a paragraph and the other's is a codemod**, which is plan 46's lesson —
dependency first, or a criterion gets written to fit the answer that arrived.

1. **Declare it** — a third pair in `GLOSSARY.md`'s header note and in `docs/agents/domain.md`,
   defining each use once, exactly as *Watched* is handled.
2. **Rename the status discriminant** (the only renameable side — see q3).
3. **Declare it now, rename later** as its own plan if the declaration proves insufficient.

**Recommendation: 1.** Three reasons, in order of weight. The project has already answered this
question once and answered it this way, in the glossary's own header. The renameable side has **no
better name available** — `type` and `state` are both taken by DB-backed vocabulary, which leaves
`status.status` or a coinage. And the glossary's reservation at :114 is a rule about **prose**,
which is where the documented error actually happened: the mistake in `build_plan.md` was made in
English, not in TypeScript, and a declaration is aimed exactly there. 2 buys correctness in the
narrow sense and spends a codemod on it; 3 is 1 with a door left open, which is fine but should be
said out loud rather than implied.

### Q2 — If declared: where, and in whose words?

1. **Both files, following the existing precedent verbatim** — a sentence in `GLOSSARY.md`'s header
   beside the *Watched* note, a third bullet in `docs/agents/domain.md`'s pairs list, and a line
   under **Status** naming the field.
2. **`docs/agents/domain.md` only** — it is the file the skills read.
3. **`GLOSSARY.md` only** — it is the vocabulary.
4. **Run `mattpocock-skills:domain-modeling`** and let the skill shape the edit.

**Recommendation: 1, and not 4 for this sitting.** 2 and 3 each leave one of the two readers
uninformed, and the glossary is reached *through* `domain.md`, so the pair is not optional. On 4:
the skill's job is this exact task and it is worth using the day a term is genuinely being
*modelled* — but here the wording is a two-sentence declaration whose content this PRD has already
settled, and the skill would re-derive the measurement. **Worth offering, not worth waiting for.**
One thing the declaration must say, per the last edge case: these are two concepts sharing a field
name, **not** one concept in two scopes like *Watched*.

### Q3 — If renamed: which side, and to what?

1. **`SeriesStatus`'s discriminant → `status`** (`series.status.status`).
2. **→ a coined word** (`code`, `name`, `tag`).
3. **The entry's `kind`** — rejected on sight: a DB column, a check constraint, a payload field, a
   constraint that cannot be read back here, and the glossary says it is the correct use.
4. **Both, meeting in the middle** — no.

**Recommendation: 1 if q1 says rename**, because it is the glossary's own word for the thing and
because `series.status.status` is ugly in a way that is *honest* — it reads as "the status's
status", which is what a six-valued discriminant on a type called `SeriesStatus` actually is. 2
trades a documented collision for an undocumented coinage, which is the trade `domain.md` warns
against. **If 1's reading offends, that is an argument for q1 option 1, not for 2.**

### Q4 — Does the identifier tail move with it?

`statusKindLabel`, `STATUS_FILTER_KINDS`, `LIKEABLE_STATUS_KINDS`, `StatusFilter`, `StatusKind` and
`statusDotColor`'s parameter — **38 occurrences across 10 files**, measured today, all carrying the
word in a *name* rather than as a field access.

1. **Yes, in the same commit** — a rename that leaves `statusKindLabel` taking a `status` is half a
   rename.
2. **No** — field only, names later.
3. **Only in `src/domain/`**, leaving app-layer names alone.

**Recommendation: 1, and it is the reason q1's option 2 is more expensive than the entry's figures
suggest** — 40 field occurrences plus 38 identifier occurrences plus 78 test constructions. 2 leaves
the vocabulary half-moved, which is worse than either end state. **Moot if q1 answers "declare".**

### Q5 — Does `GLOSSARY.md`:114's *Avoid* line change?

It is the sentence that creates the reservation, so it is the sentence a declaration has to
reconcile with.

1. **Keep it, and add the declaration elsewhere** — *kind* stays discouraged in prose about halves,
   and the header explains the code's second use.
2. **Soften it** to name both uses where it stands.
3. **Delete it.**

**Recommendation: 1.** The *Avoid* line is doing real work where it is — it stops "kind" being used
for **Half**, a third meaning that would be a genuine error — and the declaration belongs with the
*Watched* note, which is where a reader already looks for this. 3 would remove a guard to fix a
different problem.

### Q6 — What can a test assert here, if anything?

1. **A pointer-style test**, in the shape of `agentPointers.test.ts` — assert that
   `docs/agents/domain.md` names as many pairs as `GLOSSARY.md` declares, so the two cannot drift.
2. **A type-level test** that `SeriesStatus` and `EntryStatusInput` are not assignable to each other
   (they are not today — different value spaces — so this pins the accident rather than a rule).
3. **Nothing.** The deliverable is prose, and a test over prose is theatre.

**Recommendation: 1, if and only if it can be made to fail for the right reason.** The honest
version asserts a **count match plus the presence of the word `kind` in both files' pair lists** —
which catches the specific failure the last edge case names, a declaration added to one file and not
the other. It must be **mutation-checked by removing the declaration from each file separately**,
and if it cannot fail on both mutations it should not be written, and the answer is 3. 2 asserts
something TypeScript already guarantees.

### Q7 — What is the check, for a plan with nothing to look at?

1. **A read, by the user:** open `GLOSSARY.md`'s header and `docs/agents/domain.md`'s pair list and
   confirm a reader meeting `status.kind` would be told which meaning it has. Pass = you can answer
   that question from the two files alone.
2. **`npx tsc --noEmit` and `npx jest`** green with no expected figure edited — the only check that
   matters if q1 says rename.
3. **Both.**

**Recommendation: 3 if renamed, 1 if declared.** This is the second plan in the set whose check
cannot be a look at the app (plan 50 is the other), and for the same reason: the deliverable is for
a *reader*, so the check has to be a reading. **Criterion 4 is what 2 enforces** — if a rename
lands, a green suite with an untouched expectation is the whole proof that nothing moved but names.

---

## Implementation plan

**Step 1 — the sign-off, q1 alone first.** Put q1 by itself; it decides whether this is a two-file
plan or an eleven-file one. Then q2 and q5–q7 (declare), or q2–q7 (rename), costed against it.

**Step 2a — declare** (if q1 = 1 or 3). `GLOSSARY.md`'s header note, its **Status** entry,
`docs/agents/domain.md`'s pair list, and the `ManualStatus` value-overlap note criterion 6 wants.
One commit, no code. Ends with q7's reading.

**Step 2b — rename** (if q1 = 2). The discriminant, then the identifier tail in the same commit,
then the test constructions; `seriesStatus.ts`'s prose comments updated in place. **No expected
figure is edited** — if one needs editing, stop and report it. Ends with q7 option 3.

**Step 3 — the test, if q6 found one that fails for the right reason**, mutation-checked against
each file's declaration removed separately.

**Step 4 — close the entry.** `build_plan.md`'s carried `kind`-collision entry is deleted rather
than corrected, since the decision it was waiting for will exist. The third-`EntryKind` entry stays,
with one line noting that a third value would widen this collision — the dependency named in Scope.
