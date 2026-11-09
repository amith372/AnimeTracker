# PRD 20 — The types nobody groups

**Status: steps 1 and 2 done 2026-11-09, the day the PRD was written. Step 3 is next, and step 2's
check is unrun — it needs one For-you refresh with the Metro console visible.**

**Step 1 was signed off the same day, all four questions with their recommendation:** Discover's
third empty cause is **in**, as the last step; the MAL-tally half gets **one `research` reading and
a written refusal if the answer is no**, never the replacement pass; the measurement lands
**before** the free generator fix, so the model's share survives as a baseline; and the probe is
**removed by the step that acts on it**.

**Plan 36.** Carried in `build_plan.md`'s "What is still owed" since Phase 6; chosen by round
eleven of the asking over the §4(f) policy-change half (which needs a migration), the login
screen's mark (which wants the user's signature) and recommendation supply.

The entry asked for "the cheap half": do not offer a recommendation that cannot produce a row.
**Reading the path before writing this found that the cheap half, done where the entry implies,
recovers no yield at all** — and found two places where something cheaper does. That is finding 1,
and it is why this document's first step after the sign-off is a measurement rather than a fix.

---

## Problem

`groupIntoSeries` is the only thing that turns MAL ids into rows, and it keeps two media types.
Not by excluding others — by **allowlisting these**:

| `src/domain/seriesGrouping.ts` | What it keeps |
|---|---|
| `:50` (`tvIds`, union-find seed) | `mediaType === 'tv'` |
| `:102` (`movieIds`, attachment) | `mediaType === 'movie'` |
| `:267` (`missingSequelPrequelIds`) | `mediaType === 'tv'` |

So the dropped set is not the `ova`/`ona`/`special`/`music` the carried entry names — it is
**everything MAL's `media_type` enum holds or ever adds**, `tv_special`, `cm` and `pv` included. And
`EntryKind` is literally `'TV_SEASON' | 'MOVIE'` (`src/domain/types.ts`:7), so a grouped ONA has
nowhere to be put.

**What that costs, concretely.** A recommendation candidate that is an ONA is fetched, scored,
ranked, diversified and handed to grouping, which returns nothing for it. The candidate is paid for
in full and produces no row. On **Discover** the same drop is user-visible: search a title that is
an ONA and the screen says the list is empty, which names the wrong cause.

---

## Four things the carried entry does not say

Found 2026-11-09, reading `RecommendationRepository.ts`, `DiscoverRepository.ts`,
`GeneratedCandidateRepository.ts` and `supabase/functions/taste-candidates/` against the grouping
module. Three change what gets built; the fourth closes a worry.

**1. The budget is spent before the media type is known, so the prescribed fix recovers no yield.**
The pool is chosen by `selectCandidatePool` against `MAX_CANDIDATE_DETAILS` (160) from the MAL
tally, and the tally comes from `anime/{id}?fields=recommendations`, whose edge nodes are
`{ node: { id, title }, num_recommendations }` — **no media type**. It is first known when the
detail call lands, which is *after* the slot was spent. And `diversifyRanked` drops nothing and
`MAX_RECOMMENDATIONS` is applied to the **grouped rows** at the end, so an ONA that reaches ranking
does not displace a row from the final list either. **Filtering after the detail fetch therefore
saves a ranking slot and a grouping pass and nothing a user can see.** The yield loss is real but
it happens at pool selection, and nothing there can see a media type without either a vendor fact
(open question 2) or a replacement pass (ruled out, Scope).

**2. The generator pulls against the allowlist, and its fix is free.** `taste-candidates`' system
prompt says "Suggest lesser-known shows… no top-100-by-popularity titles" and names no media type —
and ONAs, OVAs and specials are **disproportionately obscure**, so the instruction that makes the
feature worth having is the one that steers it into the dropped set. Worse than the MAL half: a
generated pick carries `MODEL_PICK_BONUS` (0.5) and is described in `RecommendationRepository.ts` as
having "guaranteed visibility", so a generated ONA takes a *bonus-carrying* slot and then vanishes.
**And it can be filtered for nothing.** A generated title is resolved through `searchAnime`, whose
Edge Function already requests `media_type` in `BROWSE_FIELDS` (`supabase/functions/mal-discover`:9)
— so the resolver can drop a non-groupable title **before** a budget slot or a detail call is spent,
with no new field, no extra request and no cache-version bump. `AnimeNodeDto` does not declare
`media_type` today; declaring it is the whole of the plumbing.

**3. The same drop is on Discover, and there it is user-visible.** `fetchDetailsAndGroup` is shared,
so a seasonal page or a search whose results include ONAs silently returns fewer rows — and a search
*for* an ONA returns none. `DiscoverState` already distinguishes "MAL returned nothing" from
"everything is already tracked", because `src/domain/emptyReason.ts` opens with the rule that
**"naming the wrong cause is worse than naming none"**. A third cause — "MAL returned things this app
cannot group" — exists and is not named, which is that module's own rule broken on its own screen.

**4. There is no consolation row, which closes a worry rather than opening one.** An ONA in
`animeById` contributes nothing to anybody else's row: the closure expansion walks only `tv` ids'
sequel/prequel edges, so an ONA seed never pulls in its own TV chain, and movie attachment looks up
**TV** component roots, which an ONA id is not. So "the ONA still produces the TV series' row" is
not true and must not be assumed — one exception, when that TV id is independently in the same
batch, in which case the row exists on its own account and the ONA added nothing to it.

---

## Success criteria

1. **No candidate that cannot produce a row is given a scoring slot, a bonus or a ranking
   position.** Measured as a count, not asserted: criterion 2.
2. **The count is known before anything is tuned for it.** How many candidates per run are
   non-groupable, and how many of those are the generator's, is a figure read off a run — the whole
   yield claim is a guess until it is, and this project derives figures rather than guessing.
3. **The generator is told what it may name, and its picks are filtered where the data is already
   free.** No new MAL field, no extra MAL request, no cache-key version bump.
4. **A Discover list that is empty because nothing could be grouped says so**, or this plan's last
   step was dropped deliberately and that is recorded. Never a message naming the wrong cause.
5. **`groupIntoSeries` is unchanged, and so is every status, label, count and payload.** Whatever
   this plan does, it does by not asking grouping for the impossible — not by widening what a series
   can contain.
6. **No test figure is read off the implementation.** The media types in the tables here are MAL's
   own enum, cited to the reference, not to what a run happened to return.

---

## Scope

**In:**
- **A pure predicate** in `src/domain/` — "can this media type become a row?" — exported once and
  used by every caller, so the allowlist stops being three string comparisons in one module and a
  silence everywhere else.
- **A measurement step**, which is the step after the sign-off: how many candidates per run are
  non-groupable, split by source (MAL tally vs. generator). A probe, removed by the step that acts
  on it.
- **The generator half**: one line in `taste-candidates`' system prompt, and a `media_type` filter
  at resolve time in `GeneratedCandidateRepository`, where the field is already paid for.
- **The MAL-tally half, only if open question 2's reading says the field can ride along** on
  `fields=recommendations` at no extra cost.
- **Discover's third empty cause**, as the last step, droppable on its own.
- **Tests**: the predicate over MAL's whole `media_type` enum; the resolver dropping a non-groupable
  hit; a source sweep that the allowlist has one home.

**Explicitly out:**
- **A third `EntryKind`.** This is the expensive half and it is not this plan. It reaches the dual
  count, the status-derivation table, the meter, every label, the push payload and the share
  payload — a `SPECS.md` change, and one that wants deciding on its own merits rather than arriving
  as the tail of a yield fix.
- **Any change to `groupIntoSeries`.** Criterion 5.
- **A replacement pass over the candidate pool** — fetch 160, drop the non-groupable, select and
  fetch more. It is the only thing that would recover the pool-selection loss if question 2's answer
  is no, and it doubles a MAL-call stage to recover an unmeasured loss. If the measurement says the
  loss is large, it is a plan of its own with guardrail #3 argued properly.
- **Making ONAs trackable**, by any route. Out of this plan and out of the cheap half by definition.
- **Any new MAL field, request or cache-key version.** Criterion 3.
- **`MAX_RECOMMENDATIONS` and pool size.** A different owed entry, and conflating the two would make
  neither measurable.

---

## Constraints

- **Guardrail #3 binds the shape of every option here.** Nothing in this plan may add a request, a
  field or a loop. The generator fix qualifies because `media_type` is already in `BROWSE_FIELDS`;
  the tally fix qualifies only if the field is free there too, which is a vendor fact.
- **Whether `fields=recommendations` admits sub-field selection is not answerable from memory.**
  `docs/research/` is where it goes, read with the `research` skill from MAL's own reference, per
  `CLAUDE.md`'s "Vendor facts" — the standing rule being that a question already answered there is
  cited and never re-derived.
- **MAL's `media_type` enum is itself a dated fact.** The predicate must fail **toward** grouping
  nothing rather than toward admitting an unknown value: a type MAL adds tomorrow is not groupable
  by this app until someone decides what it is.
- **The probe logs no title, no id belonging to a user and no account data** — counts only
  (`CLAUDE.md`: no secrets, tokens or PII in logs).
- **The measurement must separate the two sources.** A single total cannot tell "the model keeps
  naming OVAs" from "MAL's recommendation graph is full of specials", and those have different
  fixes — one free, one possibly impossible.

---

## Edge cases

- **A generated title that resolves to an ONA, where the user meant the TV series of the same
  name.** Dropping the hit is right and losing the suggestion is wrong; the resolver takes the first
  hit today, so this is an argument for filtering the *hit list* rather than the resolved id.
- **A candidate MAL returns with no `media_type` at all.** Treated as not groupable, by the
  fail-toward-nothing rule above — and indistinguishable, at the resolve stage, from a type the app
  has never heard of.
- **A run whose entire pool is groupable.** The probe must say "0 of 160", not nothing at all, or a
  quiet log reads as a broken probe.
- **A library small enough that the pool never fills.** The non-groupable count is then a smaller
  absolute loss and a larger proportional one; the measurement records both numbers, not a ratio.
- **`tv_special`.** MAL distinguishes it from `special`, and it is the type most likely to be read
  as "basically TV". It is not groupable, and the predicate names it explicitly rather than falling
  through a default.
- **A Discover search where every hit is already tracked *and* some were non-groupable.** Two causes
  at once, and `emptyReason`'s rule is to name what the user can act on — the tracked one.

---

## Open questions

1. **Does this plan include Discover's third empty cause?** **Recommendation: yes, as the last
   step, so it can be dropped without touching anything before it.** It is the only user-visible
   half of the defect, it is one branch in a module written around exactly this rule, and a search
   for a show that returns a silent nothing is the worst reading of the three. The cost is that it
   is the one step touching a screen.
2. **Is the MAL-tally half fixable at all — does `fields=recommendations` admit `media_type` on its
   edge nodes?** **Recommendation: one `research` reading of MAL's reference, cited into
   `docs/research/`, before any code on this half** — and if the answer is no, **accept the loss**
   and record it, rather than build the replacement pass. An unmeasured loss does not buy a doubled
   MAL stage.
3. **Does the measurement step come before the free generator fix, or after it?**
   **Recommendation: before.** The generator fix is free and obviously right, which is exactly why
   it is tempting to land it first — and landing it first destroys the baseline, since the model's
   share of the non-groupable count is the number that says whether steps 4 and 5 are worth
   anything.
4. **Does the probe ship, as a permanent count, or is it removed?** **Recommendation: removed by
   the step that acts on it.** A counter nobody reads is the thing that rots; the number belongs in
   the commit message and in this document, where the next session reads it instead of re-measuring.

---

## Implementation plan

**Step 1 — sign-off.** The four questions above. **No check**: this step is a decision.

**Step 2 — the predicate, and the probe.** The pure "can this become a row?" function with its
tests over MAL's whole enum, `groupIntoSeries` left alone, plus a temporary count of non-groupable
candidates per run split by source. Nothing is filtered yet.
**Check the user runs:** `npx jest` and `npx tsc --noEmit` clean, then open **For you** and refresh
it once with the Metro console visible: it must print one line giving the total candidates, how many
could not be grouped, and how many of those came from the generator — and **the list on screen must
be identical to before**, because nothing is filtered at this step. **Failure** is any change to the
rows shown, a count that is obviously wrong (more non-groupable than total), or a log line carrying
a title or an id.

**Step 3 — the generator half.** The prompt line, and the resolve-time filter where `media_type` is
already free. Conditional on nothing; this is the step the measurement exists to be compared
against.
**Check the user runs:** refresh **For you** once more. The probe's generator share must have
dropped — ideally to zero — the total row count must not have fallen, and the notice line must read
as it did. **Failure** is a smaller list than before, a generated suggestion that vanishes without
being replaced, or an unchanged generator share.

**Step 4 — the MAL-tally half, or its refusal in writing.** Whatever open question 2's reading says,
recorded in `docs/research/` and cited, and the code only if the field is free.
**Check the user runs:** read the research file as the authority it will become, then the same
For-you refresh if code landed.

**Step 5 — Discover's third empty cause.** Only if question 1 says yes.
**Check the user runs:** in **Discover**, search for a title that is an ONA (one is named in the
step's commit) — the empty state must say the app cannot track that kind of entry yet, not that
nothing was found. Then search a nonsense string: it must still say nothing was found. **Failure** is
the two causes reading the same, or a tracked-only empty list that has started blaming media types.
