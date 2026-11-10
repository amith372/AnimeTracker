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

## Five things the carried entry does not say

Findings 1-4 were found 2026-11-09 writing this document, reading `RecommendationRepository.ts`,
`DiscoverRepository.ts`, `GeneratedCandidateRepository.ts` and
`supabase/functions/taste-candidates/` against the grouping module: three change what gets built and
the fourth closes a worry. **Finding 5 was found later the same day, in step 4's sitting**, reading
`apiCache.ts` and `GeneratedCandidateRepository.ts` again — and it takes back half of finding 2's
claim that the generator fix is free. It is written here rather than left for step 3 to discover
because it changes what step 3 *is*, and because a cost found before a step is built is cheaper than
the same cost found inside it.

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
with no new field and no extra request. `AnimeNodeDto` does not declare `media_type` today;
declaring it is *most* of the plumbing. **"And no cache-version bump" was also claimed here and is
withdrawn — see finding 5**, which is the one thing in this plan that costs something.

**3. The same drop is on Discover, and there it is user-visible.** `fetchDetailsAndGroup` is shared,
so a seasonal page or a search whose results include ONAs silently returns fewer rows — and a search
*for* an ONA returns none. `DiscoverState` already distinguishes "MAL returned nothing" from
"everything is already tracked", because `src/domain/emptyReason.ts` opens with the rule that
**"naming the wrong cause is worse than naming none"**. A third cause — "MAL returned things this app
cannot group" — exists and is not named, which is that module's own rule broken on its own screen.

**5. The title-resolution cache would swallow the filter, and un-swallowing it is not free.**
`resolveOne` does not call `searchAnime` directly — it calls it inside the closure it hands to
`getTitleResolutionCached` (`src/repositories/apiCache.ts`:308), whose key is
`resolve:${RESOLVE_CACHE_VERSION}:${normalizedTitle}` with `RESOLVE_CACHE_VERSION` at **`v1`**, a
TTL of **365 days** (`RESOLVE_TTL_MS`), in the `api_cache` table **shared across every account**.
The cached value is a bare `{ malId }`. So filtering the hit list inside that closure — the natural
place, and the place edge case 1 argues for — is **invisible on every cache hit**: a title any
account has already resolved keeps returning its ONA id for up to a year, which is precisely the set
of titles the step exists to drop. The filter would appear to work on a fresh title and do nothing on
a warm one, and the probe's generator share would fall by some unpredictable fraction, which is the
worst possible result for a step whose check *is* that share falling.
**So step 3 has to move `RESOLVE_CACHE_VERSION` to `v2`** — the same discipline `CLAUDE.md` states
for a `fields` change, applied to a change in what a stored value *means* rather than what it
contains, which is the identical silent-stale failure. **That is a real cost and it is guardrail #3's
kind:** every title resolution for every account is discarded at once, so the next run of every
account's For you pays one `searchAnime` per generated title again. It is a one-time re-warm of a
key space whose TTL says it is cheap to keep and expensive to lose, not a free line.
**The alternative worth weighing is storing the type instead of discarding the row:** widen
`ResolvedTitle` to `{ malId, mediaType }` so a warm row carries what the filter needs and the filter
moves outside the closure. That still needs the `v2` bump (the stored shape changes), so it does not
avoid the one-time cost — it buys that the *next* such filter needs no bump at all. **Which of the
two, and whether the re-warm is acceptable, is open question 5.**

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
- **The one request this plan does add is a one-time re-warm, and it is not optional.** Bumping
  `RESOLVE_CACHE_VERSION` (finding 5) costs one `searchAnime` per generated title per account, once.
  Not doing it costs the step its own check. The honest statement of the trade is that this plan
  spends a bounded, one-time request budget to stop spending an unbounded recurring one, and
  guardrail #3's "never hammer endpoints in tight loops" is not what a single cache generation
  change does.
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
  name.** Dropping the hit is right and losing the suggestion is wrong, so this is an argument for
  filtering the *hit list* rather than the resolved id. **The premise under that was wrong, and the
  correction is in this plan's favour** (checked 2026-11-09, step 4's sitting): this said "the
  resolver takes the first hit today", and it does not — `resolveOne` builds every hit into a
  `ResolutionCandidate` and runs `pickTitleMatch` over the whole list
  (`GeneratedCandidateRepository.ts`:84-93). So filtering the hit list does not merely avoid losing
  the suggestion, it **recovers** it: a title whose ONA entry would have out-matched its TV entry now
  resolves to the TV series. The feared case cannot arise by this route at all.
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

## The hazard in "just try the undocumented form"

Found 2026-11-09, reading `docs/research/mal-api-v2-fields.md`'s findings against this repo's own
failure modes. It is not in that reading — the reading is about MAL's document, this is about what
our code would do with a guess — and it is the reason question 6 is a real decision rather than an
obvious yes.

**`isGroupableMediaType` fails *toward rejection*, deliberately** (`seriesGrouping.ts`:69, and the
Constraints above require it). That is the right default everywhere else and it is exactly what makes
an undocumented field request dangerous here, because the two ways MAL can decline the form are both
silent in the direction of catastrophe:

1. **If MAL rejects `fields=recommendations{media_type}` with a 400**, the whole
   `anime/{id}?fields=recommendations` call fails, and the MAL tally — the primary source of
   candidates — returns nothing. Loud, and caught by the first run.
2. **If MAL ignores the brace content and returns the default three-field node** (`id`, `title`,
   `main_picture` — what the reference's own example shows, finding 2), then `media_type` arrives
   `undefined` on **every edge**, the predicate correctly reads every one of them as not groupable,
   and a filter built on it discards **the entire candidate pool**. For-you goes empty, or falls back
   to generated picks alone, and nothing in the code is wrong: each part did what it was told.

So the undocumented form must never be *relied* on. If question 6 is taken, the only safe shape is
**probe, then branch**: issue the form once by hand, look at whether a node carries `media_type`, and
write the answer into `docs/research/mal-api-v2-fields.md` as a live-behaviour note dated separately
from the document reading. **Code that assumes it works, with a filter downstream of the assumption,
is the one thing this plan must not ship** — criterion 1 says no candidate that cannot produce a row
gets a slot, and a filter that drops all of them satisfies it vacuously.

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
   **Answered 2026-11-09, and the answer is a third thing this question did not allow for:
   `docs/research/mal-api-v2-fields.md` says the reference *does not document it either way*.** Not
   yes, not no. The page documents brace sub-field selection on `fields` (one sentence, one example,
   no grammar); it documents the recommendation edge's `node` as `AnimeForList`, **the schema that
   defines `media_type`**; it demonstrates brace syntax reaching an edge node's own properties on two
   *other* fields, in a manga code sample; and it writes `recommendations{…}`, `related_anime{…}` and
   `node{…}` **nowhere**. It states no cost model of any kind. So the form such a request would take
   is `fields=recommendations{media_type}`, on the same endpoint in the same single request — and
   the reference neither confirms nor forbids it.
   **This is why question 6 exists.** "Accept the loss and record it" was written for a documented
   no, and there is no documented no to record.
3. **Does the measurement step come before the free generator fix, or after it?**
   **Recommendation: before.** The generator fix is free and obviously right, which is exactly why
   it is tempting to land it first — and landing it first destroys the baseline, since the model's
   share of the non-groupable count is the number that says whether steps 4 and 5 are worth
   anything.
4. **Does the probe ship, as a permanent count, or is it removed?** **Recommendation: removed by
   the step that acts on it.** A counter nobody reads is the thing that rots; the number belongs in
   the commit message and in this document, where the next session reads it instead of re-measuring.
5. **Questions 1-4 were signed off 2026-11-09. This one was not, because it did not exist yet.**
   **How does step 3 get past the title-resolution cache (finding 5) — bump `RESOLVE_CACHE_VERSION`
   and keep the value as `{ malId }`, or bump it and widen the value to `{ malId, mediaType }`?**
   **Recommendation: bump and widen.** Both pay the identical one-time re-warm, because both change
   what a stored row means; the wide form additionally means a warm row can answer the question, so
   the *next* change of this kind needs no generation at all and the filter stops depending on where
   it sits relative to a cache boundary. The narrow form is less code today and buys nothing.
   **SIGNED OFF 2026-11-09: bump and widen.** The stored value becomes `{ malId, mediaType }` and
   the one-time re-warm is accepted. So step 3's shape is settled and only step 2's number still
   gates it.
   **The sub-question the user had to answer either way:** the re-warm discards every account's
   title resolutions at once, so is a one-time `searchAnime` per generated title acceptable, or
   should step 3 wait and ride along with some other change that already invalidates that key space?
   **If the answer is "not acceptable", step 3 does not get built as specified** — a filter that is
   invisible on warm rows fails its own check, so the honest alternatives are to pay the re-warm or
   to drop the step, not to land it and hope.
6. **Created by question 2's answer, and the only question step 4 leaves open: given that the
   reference is silent, does the MAL-tally half get a one-off live probe, or is the loss accepted
   now?** **Recommendation: accept the loss, and keep the probe as a named option rather than a
   step.** Three reasons, in order of weight. The **hazard above** — a silently-ignored brace returns
   nodes with no `media_type` and the fail-toward-rejection predicate then discards the entire pool,
   which is a worse outcome than the defect being fixed. The **size of the prize is still unmeasured**:
   step 2's check has not been run, so nobody knows how much of the pool is non-groupable, and this
   project does not buy an unknown with a guess (it is the same discipline that made the measurement
   step precede the free fix). And **`CLAUDE.md`'s vendor-facts rule points the other way** — a
   question answered by "the reference does not say" is recorded as such, not resolved by
   experiment and then relied on as though documented.
   **What accepting the loss costs, stated plainly so it is not discovered later:** the pool-selection
   loss (finding 1) is the *only* real yield loss in this plan, and it is the one half that stays
   unfixed. Steps 3 and 5 fix a bonus-carrying slot and a wrong empty message; neither recovers a
   row. **So "plan 36 fixed the ONA problem" will be false after step 5**, and the plan's own
   summary must not claim it.
   **SIGNED OFF 2026-11-09: accept the loss.** No probe, no code, and the refusal is written in
   three places — here, in `build_plan.md`'s plan 36 section, and as a comment on
   `supabase/functions/mal-recommendations/index.ts`, which is the file someone would edit to try it.
   **So step 4 is closed.** What it leaves behind is one unrun check (reading the research file) and
   the standing consequence below.
   **If this is ever reopened:** it is one hand-issued request, its result is a dated live-behaviour
   note in `docs/research/mal-api-v2-fields.md` kept separate from the document reading, and **the
   code is a separate decision after the note exists** — never in the same step as the probe.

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

**Step 3 — the generator half.** The prompt line, the resolve-time filter where `media_type` is
already free, **and the `RESOLVE_CACHE_VERSION` bump that makes the filter visible on a warm cache**
(finding 5 / open question 5 — without it the step cannot pass its own check). Conditional on
nothing in this plan; this is the step the measurement exists to be compared against. **It does
depend on step 2's check having been run**, since "the generator share must have dropped" has no
meaning without the share it dropped from.
**Landed 2026-11-10.** Four files: the prompt line in `supabase/functions/taste-candidates`
(`'Only suggest TV series and movies. Never suggest an OVA, ONA, special, music video or short.'`,
placed directly above the "lesser-known shows" line it counteracts), `ResolvedTitle.mediaType` plus
`RESOLVE_CACHE_VERSION` at `v2` in `apiCache.ts`, the drop in `resolveOne` **outside** the cached
closure, and `__tests__/generatedPicksGroupable.test.ts`'s 6. The media type is read back off the
search response by the matched id rather than carried through `pickTitleMatch`, whose question is
which name matches and not what kind of entry it is — so `ResolutionCandidate` keeps its shape.

**Step 2's number was never read, and step 3 landed anyway on the user's instruction** — which
breaks this document's own question 3 (measure before fixing). The baseline is unrecoverable: the
probe is in the committed code, but a post-filter run cannot produce a pre-filter figure. **So a
second temporary probe was added** rather than leaving the step unverifiable:
`[plan36 probe] suggested=… resolved=… droppedNonGroupable=…` in `fetchGeneratedCandidates`, counts
only. It answers in one run what the before/after pair was for — `ungroupableGenerated=0` alone
cannot tell "the filter works" from "there was never anything to drop", and those close this plan
with opposite conclusions. Both probes are removed together once the check below has been run.

**What the step does not change, stated because the check would otherwise read as a failure: the
visible list.** `MAX_RECOMMENDATIONS` is applied to the grouped rows (`RecommendationRepository.ts`
:430-433) and `MODEL_PICK_BONUS` is a score bump, not a reserved slot — so a non-groupable pick
occupied no visible position before this step either. What the filter recovers is a bonus, a detail
call and a ranking slot; what the **prompt** recovers is the generator's own budget, because all 12
of `MAX_GENERATED_TITLES` can now be spent on titles that are able to appear. That second half is
the only one a user can eventually see, and it needs the function deployed.

**Check the user runs:** `npx jest` (1,078 over 75 suites) and `npx tsc --noEmit` clean. Deploy the
prompt — `npx supabase functions deploy taste-candidates --use-api --yes` — since the client half
works without it but the prompt half does not. Then open **For you** and refresh once with the Metro
console visible, and report **both** probe lines' numbers. **The first refresh pays the one-time
re-warm** (one `searchAnime` per generated title, once per title ever) and will be slower. What must
hold: `ungroupableGenerated=0`, the row count not smaller than the run before, and the notice line
unchanged. **Failure** is a smaller list, `ungroupableGenerated` above zero (the filter is not
firing), `resolved=0` with `droppedNonGroupable=0` and the "none of this round's fresh picks could be
found on MAL" notice on every refresh (resolution broken outright, not filtered), or either probe
line carrying a title or an id.

**Step 4 — the MAL-tally half, or its refusal in writing.** Whatever open question 2's reading says,
recorded in `docs/research/` and cited, and the code only if the field is free.
**The reading landed 2026-11-09** — `docs/research/mal-api-v2-fields.md`, with its index line, plus
the enum citation it was deferred to make: `__tests__/groupableMediaType.test.ts` now cites the
reference for its rejected list instead of naming values from memory (and gained `unknown`, a
documented value the repo's own carried list never had), and
`__tests__/vendorFacts.test.ts` pins that citation so the comment cannot drift from the file.
**No code landed, and none should until question 6 is answered:** the reading says the reference is
silent, not that the field is unavailable, so "the code only if the field is free" has no trigger
either way. **Question 6 is what is left of this step**, and it is a decision, not work.
**Check the user runs:** read `docs/research/mal-api-v2-fields.md` as the authority it now is —
it must answer the sub-field question with **"the reference does not say"** and never with a yes or
a no, state the seven `media_type` values verbatim, and say in as many words that it made **no live
API call**. It must also say the page carries **no date** and that its own staleness therefore
cannot be assessed from it. **Failure** is any sentence claiming the undocumented form works or
cannot work, a seven-value list that disagrees with
`__tests__/groupableMediaType.test.ts`'s comment, or a missing line in
`docs/research/README.md`. No For-you refresh: nothing in this step touches a request.

**Step 5 — Discover's third empty cause.** Only if question 1 says yes. **Landed 2026-11-09**, out
of order, because it needed neither step 2's number nor either open decision.
`src/domain/discoverEmptyCause.ts` holds a four-way cause (`NOT_EMPTY`/`ALL_TRACKED`/
`NONE_GROUPABLE`/`NONE_FOUND`) decided from four counts; `DiscoverState` gained `noneGroupable`
beside `allTracked`, both now derived from that one function in both hooks rather than inline; and
`ResultsGrid` gained a third message, passed by both call sites. The groupable count is taken **off
the list response**, where `media_type` is already in `BROWSE_FIELDS` — no new field, no extra
request (criterion 3). `__tests__/discoverEmptyCause.test.ts` is 18, and
`__tests__/emptyStateCause.test.ts` fired on the change and was re-pinned one level up, which is the
second time that test has caught a refactor of exactly this code.
**Two things found while building it, both corrections to this document's own reasoning:** the
"two causes at once" edge case **does not** test the branch precedence, because with any groupable
hit `NONE_GROUPABLE`'s condition is already false — the collision is resolved by how the flag is
*defined*, not by branch order, and the row that pins the order is defensive and unreachable through
the real pipeline. And the counts are taken on the nodes **after** `limitNodes` trims the page: a hit
beyond the limit was never a candidate for a row, so counting it as one that failed to become one
would make a trimmed page read as a media-type problem.
**Check the user runs:** in **Discover**, search for a title that is an ONA (one is named in the
step's commit) — the empty state must say the app cannot track that kind of entry yet, not that
nothing was found. Then search a nonsense string: it must still say nothing was found. **Failure** is
the two causes reading the same, or a tracked-only empty list that has started blaming media types.
