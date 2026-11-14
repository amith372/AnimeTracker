# prd/21 — The list that cannot fill itself

**Plan 37.** Written 2026-11-10, **signed off 2026-11-14** — step 1's four answers are recorded
under "Open questions" below. Two of the four were taken with the recommendation; **Q3 was not**,
and the correction came from reading the code rather than the PRD.

Carried in `build_plan.md`'s "What is still owed" since plan 1 step 8 landed (2026-10-14), offered
in round eleven of the asking and not taken, taken in **round twelve** (2026-11-10).

---

## Problem

`MAX_RECOMMENDATIONS` is 60. The list can only reach 60 if 60 rows exist to be ranked, and the pool
it is sliced from is **supply-limited before any budget or any ranking is involved**:

- `fetchRecommendations` filters the library to `sourceSeries` — `isRecommendationSource`, which is
  a derived status of `WATCHED` or `WATCHED_PARTIAL` (`src/domain/recommendations.ts`:6).
- It then makes **exactly one** `recs:` call per source series, on `series.rootMalId`
  (`RecommendationRepository.ts`:153, `:185`).
- MAL returns a bounded edge list per anime — **nine entries in the reference's own 200 example**
  for `/anime/{anime_id}` (`docs/research/mal-api-v2-fields.md` finding 2).

So the raw ceiling is roughly `10 × (watched series)` ids, *before* the already-tracked and dropped
exclusions, *before* `selectCandidatePool`'s budget, and *before* grouping collapses sequel chains
and the post-grouping exclusion drops anything touching the library. `MAX_CANDIDATE_DETAILS` was
raised 80 to 160 precisely because "the pool has to be comfortably larger than the row count it has
to produce" (`RecommendationRepository.ts`:75-79) — but no budget can enlarge a pool the library
never produced. A user with eight watched series has at most ~80 raw ids and will never see a full
list, however the ranking behaves.

**Nothing in the app says so.** The screen renders what it has. There is no "we only had 23 shows to
consider" anywhere, so a short list is indistinguishable from a well-filtered one.

## What the carried entry got wrong, and what reading the code added

The entry reads: *"Growing supply (second-degree recommendations, or every entry rather than each
series' root) is a real option and its own piece of work."* Four corrections, and the first is the
one that changes the design.

1. **"Every entry rather than each series' root" is not a parameter change — it breaks the
   round-robin's fairness property.** `selectCandidatePool` takes one `SourceCandidatePool` per
   source series and gives each **one turn per round**, which exists specifically to stop two or
   three big shows spending the whole budget (`src/domain/recommendations.ts`:201-221, plan 1's
   finding). Passing entries as sources would give a five-entry series **five turns a round** —
   reintroducing exactly the bias that function was written to remove, and silently. The same
   applies to `tallyMalRecommendations`, which accumulates `weight × strength` once per source
   (`:184-194`): a five-entry series would vote five times. **Entry recommendations must therefore
   be unioned into their series' single pool before either function sees them** — one vote, one
   turn, a wider pool. That union is the actual work of this plan.

2. **The supply multiplier is unknown and is probably well below the entry count.** MAL's
   recommendations for "Season 2" are drawn from the same neighbourhood as season 1's, so most
   non-root entries may contribute ids the root already contributed. The entry prices this work as
   if the gain were proportional to entries per series. **Nothing in the repo knows the real
   number**, which is why step 2 is a probe and not code.

3. **Merging `recommendations` into `DETAIL_FIELDS` looks free and is not.** The reference's only
   code sample for `/anime/{anime_id}` requests `media_type`, `related_anime`, `genres`, `studios`,
   `num_list_users`, `status`, `start_season`, `mean`, `synopsis`, `num_episodes`,
   `alternative_titles` **and flat `recommendations` in one `fields` list** — a documented superset
   of our `DETAIL_FIELDS` (`docs/research/mal-api-v2-fields.md` finding 2, read 2026-11-09). So one
   call *can* carry both, and because `mal-import` already fetches `anime/{id}` for every list
   entry, per-entry recommendations would arrive warm for an imported library at no extra MAL cost.
   **Three costs the entry never priced:**
   - `DETAIL_CACHE_VERSION` would go `v5` to `v6`, **and must move byte-identically in
     `mal-anime-detail` and `mal-import` together** (`CLAUDE.md` Conventions). `detail:` is the
     hottest key space in the app — Discover grouping, Import, and every candidate — so the bump
     discards a warm 30-day cache **for every account**, this one being a shared table.
   - Every one of up to 160 **candidate** rows would carry a recommendation list no caller ever
     reads. `malDataApi.ts`:132-134 states that as the original reason the two calls are separate:
     *"a separate, lighter call from getAnimeDetail since `recommendations` is only ever needed for
     the user's own watched series, not candidates."* The merge taxes the hot path to save calls on
     the cold one.
   - `"You cannot contain this field in a list"` — MAL's own description of the property
     (`docs/research/mal-api-v2-fields.md` finding 2). The merge cannot help any list endpoint, so
     Discover's browse rows and the monthly sync are untouched by it either way.
   **So the merge is option B, offered and not recommended.** Option A keeps the two key spaces
   apart and pays one `recs:` call per non-root entry, which is bounded, cached for 30 days, and
   costs nothing anyone has already warmed.

4. **Second-degree recommendations are a different feature, not a bigger version of this one.**
   Recommendations-of-recommendations would need a second wave of `recs:` calls over ids the user
   has never watched, and the tally's weighting (`liked` vs default) has no meaning for a show the
   user has no opinion of. Explicitly out of scope below.

## Success criteria

1. **A measured supply number exists**, for this library, before any supply code is written: raw
   candidate ids from roots alone, raw ids with every entry unioned in, and how many of the 60 rows
   each produces.
2. A multi-entry source series gets **one turn** in `selectCandidatePool` and **one vote** in
   `tallyMalRecommendations`, exactly as today — verified by a test whose expected values are
   derived on paper from the PRD, not read off the implementation.
3. The MAL request count per run rises by **at most one `recs:` call per non-root entry of a source
   series**, and by nothing at all on a warm cache.
4. No `detail:` cache version is bumped by this plan.
5. The ranked list is **no shorter** than before for any library, and a library that could already
   fill 60 rows sees no reordering caused by the plumbing itself (the pool grows; it does not
   re-weight what was already in it).
6. `npx jest` and `npx tsc --noEmit` clean.

## Scope

**In:**
- A probe that reports the numbers in criterion 1, read off the Metro console (the shape plan 36
  steps 2 and 3 used).
- Unioning per-entry MAL recommendations into each source series' single pool, behind that
  measurement.
- The tests that pin the one-turn/one-vote property.

**Explicitly out:**
- **Second-degree recommendations** (finding 4).
- **Merging `recommendations` into `DETAIL_FIELDS`** (option B, finding 3) unless step 1 chooses it.
- **Raising `MAX_CANDIDATE_DETAILS` or `MAX_RECOMMENDATIONS`.** Both are budgets over the pool; this
  plan changes the pool. If 160 turns out to bind after the pool grows, that is a one-constant
  follow-up with its own measurement, not a guess made here.
- **Telling the user the list is supply-limited.** A "we only had N shows to consider" line is a
  real idea and a screen change with its own copy; recorded here, not built.
- `buildGenreAffinity`'s positive-half correction, carried separately in "What is still owed".
- Any change to the generator (`taste-candidates`), whose twelve ids are added outside
  `MAX_CANDIDATE_DETAILS` on purpose and are unaffected by pool width.

## Constraints

- **Guardrail #3 / §6.** One extra `recs:` call per non-root entry, 30-day TTL, shared cache,
  `SOURCE_FETCH_CONCURRENCY` unchanged at 12. No tight loop, no new endpoint, no field change.
- **Guardrail #6 / §3(c) — nothing new is stored.** Recommendation edges are anime information, not
  personal information of a MAL user, and `api_cache` is named out of scope in that guardrail. This
  plan adds no column and no new category of MAL-obtained user data, so it needs no return to the
  user on that ground.
- **Domain logic stays client-side** (`CLAUDE.md` Conventions). The union happens in
  `RecommendationRepository`/`src/domain/`, never in an Edge Function.
- `RECS_CACHE_VERSION` stays `v1`: the `fields` requested on that call do not change, only *which
  ids* are asked for. A version bump would discard warm rows for no reason.
- Every expected test figure derived on paper from the inputs.

## Edge cases

- A source series with **one entry** must behave identically to today, including the order of ids
  within its pool — this is the majority case and the regression risk.
- A source series whose non-root entry recommendations are **entirely a subset** of the root's: the
  union must change nothing, not produce a duplicate.
- `num_recommendations` **disagreeing across entries** for the same candidate id. The union needs one
  number per id; open question 2.
- An entry whose `recs:` call **fails**. The bulk read leaves a failed id absent from the map, and
  the series must still contribute its root's pool rather than dropping out.
- A `WATCHED_PARTIAL` series — a source today — whose unwatched entries are the ones with the
  recommendations. Open question 3.
- `WONT_WATCH` entries inside a source series. They are resolved for status purposes but the user
  said no to them; open question 3 covers whether they seed.
- An arc-tracked entry (One Piece) is an ordinary entry here — one malId, one `recs:` call.
- A library with **zero** watched series still returns early at `sourceSeries.length === 0`,
  untouched.

## Open questions — ANSWERED 2026-11-14 (step 1)

**Q1 — Option A.** Separate `recs:` calls per entry. B was declined, and so was the offered
"A now, B as a follow-up", so **B is out of this plan and is not scheduled elsewhere**.
**One fact found during the sign-off, recorded so it is not re-derived as if it were new:** the
source stage already makes **two** bulk reads over the *same* `rootMalIds` —
`getAnimeRecommendationsCachedMany` and `getAnimeDetailCachedMany`, concurrently
(`RecommendationRepository.ts`:184-195) — so a merge would collapse two cache round trips into one
for every source series. That is a real point in B's favour which the PRD's own analysis never
counted, and it still did not carry the decision: the `v5`→`v6` bump discards a shared 30-day
`detail:` cache for **every account**, and the 160-candidate tax is paid on the hot path to save
calls on the cold one.

**Q2 — the maximum.** `log1p` of the strongest endorsement. Summing would let a five-entry series
inflate a candidate past what any single endorsement supports — finding 1's multiple-vote problem
moved inside one pool.

**Q3 — every `WATCHED` entry, PLUS the root always, whatever the root's own watch state.** **Not the
PRD's literal recommendation, which was `watchState === 'WATCHED'` and nothing else.** That rule
**shrinks** the pool on two reachable libraries, and **success criterion 5 forbids a shorter list**:
  - `isResolved` is `state !== 'UNWATCHED'` (`src/domain/types.ts`:20), so **`WONT_WATCH` counts as
    resolved**. A series whose season 1 is skipped and whose season 2 is watched is
    `WATCHED_PARTIAL` with a `WONT_WATCH` root — which seeds today and would stop.
  - `deriveSeriesStatus` returns `WATCHED_PARTIAL` whenever anything is unresolved, **including a
    series with nothing watched at all**. A `NONE` / "Track marks" series with zero marks is a
    recommendation source today (`isRecommendationSource` admits `WATCHED_PARTIAL`) and would seed
    nothing, dropping out of the pool entirely.
  So the rule is **additive by construction**: the root's pool is exactly today's, and watched
  non-root entries only ever add to it. That makes criterion 5 true by construction rather than by
  test, which is the reason to prefer it over amending the criterion.
  **A consequence to state plainly rather than discover later:** a show the user has not watched at
  all still seeds "shows like the ones you watched", because it does today. That is a supply
  *quality* question, it is **out of this plan's scope**, and it is not a bug introduced here.

**Q4 — no.** Step 3 does not ship if step 2's numbers are flat; the plan closes on the measurement,
exactly as plan 36 was prepared to. **Step 2 is read before step 3 lands** — plan 36's ordering
lesson, which this plan exists partly to avoid repeating.

---

## Open questions — the original wording, kept because the answers are read against it

1. **Option A (separate `recs:` calls per entry) or option B (merge `recommendations` into
   `DETAIL_FIELDS`)?** *Recommended: A.* B's warm-at-import appeal is real but it discards the
   shared `detail:` cache for every account and taxes 160 candidate rows to save roughly one call
   per watched series. A is additive, reversible, and bumps nothing.
2. **When two entries of one series both recommend candidate X with different
   `num_recommendations`, which number survives the union?** *Recommended: the maximum.* `log1p` of
   the strongest endorsement is the honest reading of "how hard do MAL's users point here from this
   show", and summing would let a five-entry series inflate a candidate past what any single
   endorsement supports — the same multiple-vote problem as finding 1, moved inside one pool.
3. **Which entries of a source series seed it?** *Recommended: every entry the user has resolved as
   watched* — i.e. `watchState === 'WATCHED'` — and not `UNWATCHED` or `WONT_WATCH` ones. "Shows
   like the ones you watched" is the feature; a season the user skipped or has not reached is not a
   statement of taste. The alternative (every entry regardless) is simpler and gives a wider pool,
   and is a defensible answer if width is what matters.
4. **Does step 3 ship if step 2's numbers show the union adds almost nothing?** *Recommended: no* —
   close the plan on the measurement, exactly as plan 36 was prepared to. The cost is one probe, and
   the alternative is building a pool widener that widens nothing. **Plan 36's ordering lesson
   applies**: step 2 must be run and read **before** step 3 lands, or its baseline stops existing
   and the probe has to carry both numbers in one run.

## Steps

**Step 1 — sign off the four questions above.** No code. **Check:** the four answers written into
this file.

**Step 2 — the probe, and nothing else.** A `[plan37 probe]` console line in
`fetchRecommendations`, after `selectCandidatePool` and again after the grouping slice, reporting:
`rootIds=…` (unique ids from roots alone, post-exclusion), `unionIds=…` (the same with every
qualifying entry unioned in, computed but **not used**), `pooled=…` (what the budget actually took)
and `rows=…` (the finished list length against 60). The union is computed behind the probe so both
numbers come from one run and one library. **Check (the user's):** open **For you**, refresh once
with the Metro console visible, and tell me the four numbers. **Failure** is `unionIds` below
`rootIds`, or `rows` differing from the run before — step 2 must change nothing a user can see.

**Step 3 — the union, gated on step 2's numbers.** Per-entry ids added to each source series'
`recs:` bulk read, unioned into one `SourceCandidatePool` per series by question 2's rule, with
`selectCandidatePool` and `tallyMalRecommendations` seeing exactly one source per series as they do
today. Tests: a one-entry series unchanged id-for-id; a five-entry series taking one turn and
casting one vote; a subset union changing nothing; a failed entry call leaving the root's pool
intact. **Check (the user's):** stated when the step is built, and it includes the probe line's
`rootIds`/`unionIds` being read once more to confirm the pool actually widened, then the probe
lines coming out.
