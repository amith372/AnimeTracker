# prd/31 — The taste profile says "you have met this", not "you like this"

> ## SIGNED OFF 2026-11-18 — all six answered, q3 is the one that needed the user
>
> Part of the "sign off all" sitting. **q3 was flagged in `build_plan.md` as the only compliance
> decision among this group**, and it was put to the user with the §3(c) consequence stated rather
> than taken off the recommendation. **Verified first:** `mal-import` requests
> `fields: 'list_status,num_episodes,media_type'` but types the entry as
> `list_status: { status: string }` — so MAL's `score` genuinely does arrive in every import response
> today and is genuinely discarded, which is what made q3(d) cheap in requests and expensive in
> compliance.
>
> **q1** drop a zero-variance axis. **q2** both the comment corrections and the variance rule, in one
> step. **q4** yes, one test naming the flattening as a known property. **q5** yes — the check needs
> a MAL-linked library, say so and accept it. **q6** yes, state the ~70% figure on `AXIS_WEIGHTS`.
>
> **q3 — (a) for this plan, and (c) as a follow-up. (d) is refused.** No new preference signal is
> taken here; the plan makes the existing weights honest whatever the input is. A follow-up may
> derive a second signal from marks this app made itself — `drop_reason`, `WONT_WATCH`, how far the
> user got — all content generated here, so guardrail #6 does not reach them.
> **MAL's `list_status.score` is not stored.** It would be a new category of MAL-obtained user data
> in Postgres, entering §3(c)'s scope beside the identity fields, the tokens and the import seed, and
> the user declined it rather than deferring it. **If it is ever revisited it goes back to the user
> and into `prd/15`'s inventory first** — it is not a judgement a later session may make.


Carried in `build_plan.md`'s "What is still owed" since plan 1 step 3 built it, as
"`buildGenreAffinity`'s positive half cancels tag frequency rather than correcting for it". **Never
put up as a candidate until round sixteen, 2026-11-14**, which added it to the asking and then,
when the user took the share row instead, was asked for a second PRD the same sitting and given
this one. **Unsigned.**

The code is `src/domain/recommendations.ts` — `buildTagAffinity`, its genre entry point, and
`rankCandidates`'s `addAxis`. All pure, all unit-tested, no payload and no network.

---

## Corrections to the carried entry, and to round sixteen's own findings

**The entry is right that the positive half flattens and wrong about what follows from it. Round
sixteen's findings were closer but one of them was overstated, and correcting it is what located the
fix.** Three of the five below change the work.

1. **The entry says "Fixing it is a behaviour change to the positive half." Doing that is the one
   thing this plan must not do, and the reason is a proof that is already written down.**
   `DROPPED_GENRE_WEIGHT`'s comment (`src/domain/recommendations.ts`:368-386) carries a four-step
   argument that a tag with any watched series can be *neutralised* by drops but never *inverted*,
   and **its step 1 is the flattening**: "`positive >= 1` whenever `w >= 1`, since every watched
   series contributes at least `DEFAULT_WEIGHT = 1` to a numerator divided by `w`." The mean is what
   guarantees that floor. Lower `positive` below 1 for a watched tag and step 4 fails, so a broad
   tag like `Shounen` can be driven negative by a few drops — **the exact "`Shounen` wipe-out" the
   whole negative half was designed around**, and which
   `__tests__/recommendations.test.ts`'s "a tag with any watched series is never driven negative at
   the default weight" exists to prevent. So the positive half is **load-bearing for the negative
   half's safety**, which the entry does not know. Any change to it re-derives
   `DROPPED_GENRE_WEIGHT` in the same step or it ships that regression.

2. **A real TF-IDF correction is not available here, and the comment that asks for one says why
   without noticing.** It reads: the correction "needs the tag's frequency in the *corpus*, not in
   the user's own list." **This app has no corpus.** The only tag population in memory is the
   candidate pool, and that pool is built from MAL's recommendations *for the user's own shows* — so
   it over-represents exactly the tags the user watches, and an IDF computed against it would
   **suppress the user's favourite genres hardest**. Using the pool as the corpus is not a cheap
   approximation of the right answer; it is a sign-flip on it.

3. **A volume term — the obvious alternative — contradicts a tested decision, by name.**
   `__tests__/recommendations.test.ts`:312, "a genre on nearly every watched series counts for less
   than a rare one", asserts `Historical > Action` where Action is on three series and Historical on
   one, on the stated ground that ubiquity "says nothing about taste". So "make a tag on 20 series
   outrank a tag on 1" is not an unexplored improvement; it is the reverse of a decision this suite
   pins. Overturning it is allowed — but it is a decision for the user, not a formula tweak.

4. **Round sixteen's "tag count becomes the discriminator" was overstated. The honest statement is
   sharper and it is what points at the fix.** With every affinity at exactly 1.0, `scoreTagOverlap`
   (a mean: `total / candidateTags.length`) returns the **fraction of the candidate's tags the
   library has met**. So the axis still separates *met* from *unmet* — it does not stop
   discriminating entirely. What it stops doing is separating *liked* from *merely watched*: it
   degrades from a **preference** measure to a **familiarity** measure. The per-tag sensitivity is
   `1/n`, so one unmet tag costs a two-tag candidate 0.5 and an eight-tag candidate 0.125 — the
   "one-studio match scores 1.0 where a two-studio co-production scores 0.5" example holds, and
   `source`, a one-element list, is binary. Recorded as a correction because this file is where a
   wrong finding of mine gets fixed rather than inherited.

5. **The finding that is actually worth building, and neither the entry nor round sixteen has it: a
   flat axis is never dropped, so it spends its weight on nothing.** `rankCandidates`'s `addAxis`
   drops an axis and redistributes its weight when the axis has **no data** — and its comment states
   the doctrine in full: "a library whose candidates carry no studio credits would otherwise hand a
   fifth of the taste half to an axis that says nothing about anybody, quietly shrinking the genre
   signal for no reason." But the test is `profile non-empty && some candidate carries a value`,
   which a **constant** axis passes. `normalize` then divides by the max, turning every equal raw
   score into exactly 1.0, and a constant contributes identically to every candidate — changing no
   ordering while still consuming its share of `axisWeightTotal`.

   **Derived, with `AXIS_WEIGHTS` as it stands:** with `source` flat, genre carries 0.55/1.0 of the
   taste half's *spread* instead of the 1.0 it would carry if the axis were dropped — the spread
   between a candidate at genre 1.0 and one at genre 0.2 falls from 0.80 to 0.629, i.e. **78.6% of
   its intended size**. With **both** `studio` and `source` flat (the realistic no-`liked` case,
   below) only genre and era carry spread, so the taste half's dynamic range is **65%** of intended
   and the MAL tally's effective share of the ranking rises from **60% to about 70%** — against
   `MAL_TALLY_WEIGHT`'s own comment that "This split is deliberately *unchanged*" by the step that
   added these axes.

   **And the all-zero case is worse, because it is the very case the doctrine names.** A library of
   studios {A, B} against a pool entirely from studio {C} passes both halves of the "has data" test,
   scores every candidate 0, and `normalize` returns zeros — "a flat zero", which the comment says
   the redistribution exists to avoid. So `normalize`'s own claim that `max === 0` is "only
   reachable on the genre side, and only for a user whose dropped series condemn every candidate" is
   **false**: studio and source reach it with no negative number anywhere, just no overlap.

## Problem

The taste half of the ranking is described as four axes of preference. On an account with **no
`liked` series it is partly a familiarity measure and partly a constant**, and the constant part is
charged to the taste half's budget as though it were discriminating.

**The no-`liked` account is not an edge case — it is where every account starts and where it stays
by default.** `liked` is written from exactly one place: the heart in Series Detail's hero
(`app/series/[id].tsx`:437-447 and 549-554, `setSeriesLiked`). Nothing prompts for it, no onboarding
step mentions it, and **the MAL import never sets it** — `mal-import` requests
`fields: 'list_status,num_episodes,media_type'` and reads `list_status.status` only. So a user who
imports a 200-series library and opens "For you" has a profile in which:

- every genre's positive half is exactly 1.0, leaving the **negative half** (drop rates) as the only
  thing that orders genres at all;
- every studio the library has met is 1.0, so the axis cannot tell their most-watched studio from
  one they saw once;
- `source` has about ten possible values, so a library of any size has met nearly all of them and
  nearly every candidate scores exactly 1.0 — a **constant**;
- and the two flat axes still take 0.35 of the taste half, compressing its range to ~65% and
  handing the MAL tally roughly ten points of influence the split never allocated it.

**None of this is visible to the test suite.** Every figure the dropped-series describes pin is
written as "positive 9/9 = 1", "positive 1/1 = 1" — the flattening recorded as the expected
behaviour, by tests built from `liked: false` fixtures. The one test that exercises the positive half
as a preference measure (:304, "liked series weight genres higher") needs a liked series to pass.

## Success criteria

1. **No axis spends weight it cannot use.** An axis whose normalized scores are all equal —
   including all-zero — is dropped and its weight redistributed, exactly as an absent axis is.
2. **The 0.55 / 0.20 / 0.15 / 0.10 ratios mean what their comment says** on a no-`liked` account:
   whatever weight is in play is carried by axes that order candidates.
3. **`MAL_TALLY_WEIGHT` / `TASTE_WEIGHT` is not re-tuned**, and does not need to be. The point is to
   stop the 60/40 drifting, not to pick a new number — and that comment's own rule ("Re-tuning both
   at once would leave no way to tell which change moved the list") applies to this step too.
4. **The affinity formula is unchanged**, so `DROPPED_GENRE_WEIGHT`'s proof is untouched and every
   pinned figure in `__tests__/recommendations.test.ts` still holds. A run on a library where no axis
   is flat produces **byte-identical** scores to today's.
5. **The comment stops claiming a TF-IDF-style correction it does not implement**, and says what the
   positive half actually is and what it degrades to with no `liked` series.
6. **`normalize`'s "only reachable on the genre side" is corrected.**
7. No new MAL field, no new stored column, no Edge Function and no migration. (Criterion, not an
   observation — see question 3, where the tempting answer is all four.)

## Scope

**In:**
- `rankCandidates`'s `addAxis`: the drop test gains a variance clause.
- Comment corrections in three places: `buildTagAffinity`/`buildGenreAffinity` (the TF-IDF claim),
  `normalize` (reachability), and `AXIS_WEIGHTS` (what a flat axis did to the ratios).
- `__tests__/recommendations.test.ts`: new cases for the flat and all-zero axes, and for the
  byte-identical-when-nothing-is-flat guarantee.

**Out, each with its reason:**
- **The positive half's formula.** Correction 1: it is load-bearing for `DROPPED_GENRE_WEIGHT`'s
  proof, correction 2: the only correction worth making needs a corpus the app does not have, and
  correction 3: the obvious substitute reverses a tested decision. **If it is ever changed it is its
  own plan with the proof re-derived in it** — not a step here.
- **`MAL_TALLY_WEIGHT` / `TASTE_WEIGHT` and `AXIS_WEIGHTS`.** Criterion 3. This plan makes the
  existing numbers honest; tuning them is `prd/20`'s open question 4 and still unanswered.
- **Where a second preference signal comes from.** The real cause of the flatness is an empty input,
  not a wrong formula, and every answer to it is a product decision or a compliance decision.
  Question 3, and it is the user's.
- **A negative half for studio or source.** `buildTagAffinity`'s comment argues it down on its own
  terms — a drop rate over the handful of studios a library touches "would mostly be noise", and
  `source`'s ten values mean "a single dropped light-novel adaptation would condemn a quarter of
  everything MAL has". Unchanged, and this plan gives no new reason to revisit it.
- **`MAX_CANDIDATE_DETAILS` and pool supply.** Plan 37 owns that, and it is orthogonal: this is
  about what the scores mean, not how many there are.
- **The era axis.** Ordinal, built from `buildEraCentre`, and it carries spread on any library with
  years in it. It is a beneficiary of criterion 1, never a target.

## Constraints

- **`positive >= 1` for any watched tag is an invariant, not an implementation detail.** Correction
  1. Nothing in this plan may lower it, and a future plan that does owes a re-derivation of
  `DROPPED_GENRE_WEIGHT` and new figures for the four tests that pin the bound.
- **The variance test must be on the *normalized* scores, after `normalize`, not on the raw ones.**
  Raw equality and normalized equality are the same condition here only because `normalize` is a
  single division — but an all-zero raw axis normalizes to all-zero via a different branch
  (`max === 0`), so testing after it catches both cases with one predicate. Testing before it would
  need two.
- **Exact equality, not a tolerance.** The flat cases arise from identical arithmetic on identical
  inputs, not from accumulated float error: every score is `1/1`, `n/n` or `0`. A tolerance would
  invite dropping an axis that genuinely discriminates by a little, which is a worse failure than
  keeping one that discriminates by nothing.
- **An axis with one candidate is trivially flat.** A single-candidate pool makes *every* axis
  zero-variance, so the rule would drop all four and rank on the MAL tally alone. Harmless — with
  one candidate there is no ordering to get wrong — but it must be a stated consequence rather than
  a surprise, and the test should pin it. See Edge cases.
- **No behaviour change where nothing is flat.** Criterion 4 is what makes this reviewable: the
  check is a before/after on the same library, and a list that moves for any other reason means the
  change is wrong.

## Edge cases

- **Every axis flat** (a one-candidate pool, or a library whose profile matches nothing).
  `axisWeightTotal` becomes 0, which `rankCandidates` already handles — `tasteScore` is 0 and "the
  MAL tally then decides the whole ranking rather than everything collapsing to zero". The existing
  branch covers it; the test pins that it is reached.
- **One candidate in the pool.** As above. Nothing to order.
- **A flat axis at a value other than 1.0.** Unreachable *after* `normalize`, which maps any
  constant positive to 1.0 and any all-zero to 0. Stated so the predicate is not written to look for
  1.0 specifically.
- **A genre axis that is flat.** Possible on a library with no `liked` series *and* no dropped
  series: positive 1.0 everywhere, no drop rates, so every candidate carrying any met genre scores
  1.0. Then genre is dropped too and the ranking leans on studio/source/era and the tally. Correct
  by this plan's own rule, and worth seeing in the check, because it is the case where the user will
  most notice a difference.
- **`WATCHED_PARTIAL` with nothing watched** is a recommendation source (plan 37 step 1's finding)
  and contributes its genres at weight 1. Unchanged here; noted because it is one of the reasons a
  real profile has more 1.0s in it than a reading of the happy path suggests.
- **A candidate with no tags on an axis** scores 0 while others score 1.0 — variance is non-zero, so
  the axis is kept and correctly separates "has a known studio" from "has none". This is the case
  that must *not* be dropped, and it is why the predicate is variance and not "are all met".

## Open questions

**1. Is criterion 1 the right rule — drop a zero-variance axis — or should a flat axis contribute
its constant and keep its weight?**

*Recommended: **drop it**.* It is not a new doctrine but the existing one applied to a case its
author did not enumerate: `addAxis`'s comment already says an axis that "says nothing about anybody"
must not take "a fifth of the taste half", and a constant says nothing about anybody. The
alternative — keep it — is what ships today, and it has the measured cost in correction 5 (the taste
half's range at 65%, the 60/40 drifting to ~70/30) with no benefit, since a constant changes no
ordering by construction.

**2. Does this plan fix the comments and stop there, or build the variance rule too?**

*Recommended: **both, in one step**.* The comment corrections are the honest part and cost nothing,
but a PRD that only corrects comments delivers no change to the list — and the variance rule is ~3
lines inside one function with a test, protected by criterion 4's byte-identical guarantee. Splitting
them would mean opening the same function twice.

**3. Where does a second preference signal come from? This is the question that would actually change
what "For you" shows, and it is yours, not a session's.** The formula is defensible; its input is
empty on nearly every account. Four candidates, in ascending order of cost and of consequence:

 - **(a) Nothing — accept that `liked` is opt-in and the profile is blunt until the user hearts
   something.** Free. The honest status quo, and what criterion 5's comment would then describe.
 - **(b) Prompt for likes.** A product change, somewhere a user with a fresh import is asked to
   heart a handful of favourites. No new data category — `liked` is already ours.
 - **(c) Derive a second signal from marks this app already made.** `drop_reason`, `WONT_WATCH`
   marks and how far they got are all content generated here, so guardrail #6 does not reach them.
   Cheapest of the real options, and `droppedPenaltyWeight` already proves the shape works.
 - **(d) MAL's `list_status.score`.** It **rides along in the import response today and is
   discarded** — `mal-import` asks for `list_status` and reads only `.status` — so using it costs no
   new request. But storing it is **a new category of MAL-obtained user data in Postgres, which
   guardrail #6 says goes back to you rather than being a session's judgement call**, and it would
   enter §3(c)'s scope beside the identity fields, the tokens and the import seed. It is also the
   strongest signal available by a distance.

*Recommended: **(a) for this plan, and (c) if you want a follow-up** — and **not (d) without a
deliberate §3(c) decision**, recorded in `prd/15-server-side-storage.md`'s inventory if you take it.
This plan is written to need none of them: it makes the existing weights honest whatever the input
is. Naming all four here so that the next round asks about the input rather than re-deriving the
formula complaint a third time.*

**4. Should `__tests__/recommendations.test.ts`'s `liked: false` fixtures gain a sibling that pins the
flattening as a known property?**

*Recommended: **yes, one test, named for what it is.*** Those fixtures already encode it — "positive
9/9 = 1" — as arithmetic incidental to a drop-rate assertion. One test saying plainly "with no liked
series every watched tag is exactly 1.0, so the positive half orders nothing" turns an accident of
the fixtures into a documented property, and is what stops a future reader taking the flattening for
a bug and `DROPPED_GENRE_WEIGHT`'s proof down with it.

**5. Does the check need a MAL-linked library, and is that a problem?**

*Recommended: say so and accept it.* "For you" needs real candidates, so this check is the user's on
their own library — like owed check N, which is 8 of 9 clauses cleared by script with only the
Recommended grid left for the same reason. The byte-identical guarantee (criterion 4) is what the
*test* can prove without a device; whether the list visibly improves is what only the library can
say.

**6. Is "the MAL tally's effective share rises to about 70%" worth stating in the code, or only
here?**

*Recommended: in the code, on `AXIS_WEIGHTS`.* It is the one number that explains why the variance
rule is not cosmetic, and `AXIS_WEIGHTS`' comment already ends "They are stated here rather than
silently inlined precisely so the next person can move them with the reasoning in view." This is
part of that reasoning.

## Steps

**Step 1 — the sign-off.** The six questions above. Question 3 is the one that decides whether
anything follows this plan; questions 1 and 2 decide what this plan is. Nothing is written until they
are answered.

**Step 2 — the variance rule and the three comments.** Assuming 1 (drop) and 2 (both):

- `rankCandidates`'s `addAxis`: after `normalize`, drop the axis if every normalized score is equal.
  Exact equality, after normalization, for the reasons in Constraints. The comment carries the
  *why*: the existing doctrine extended from an absent axis to a constant one, the 65%/70% figures
  from correction 5, and the all-zero case that the doctrine already named but the test did not
  catch.
- `buildTagAffinity` and `buildGenreAffinity`: replace the TF-IDF-style claim with what the positive
  half is — the mean weight per carrying series, a *liked-ness* measure — and what it degrades to
  with no `liked` series. **Keep and sharpen the sentence that makes it load-bearing**: `positive >=
  1` is `DROPPED_GENRE_WEIGHT`'s step 1, so a future change to this half re-derives that weight.
- `normalize`: correct "only reachable on the genre side" — studio and source reach `max === 0` with
  no negative number at all, just no overlap between profile and pool.
- `AXIS_WEIGHTS`: the effective-share figure (question 6).

**Step 3 — the tests.** All figures derived on paper from the inputs, never read off a run.

- **Byte-identical where nothing is flat** (criterion 4): a fixture whose four axes all have spread,
  asserted against the scores the current code produces, computed by hand from the 0.6/0.4 split and
  the renormalized axis weights. This is the regression net for the whole step.
- **A constant axis is dropped and its weight redistributed.** Three candidates, genre spread
  {1.0, 0.5, 0.2}, `source` met by all three. Today each candidate's taste score is
  `0.55/0.70 × genre + 0.15/0.70 × 1.0`; after the change it is `genre` alone. Derived figures for
  both, so the test states the difference rather than asserting the new value only.
- **An all-zero axis is dropped**, with no negative number in the fixture — the case `normalize`'s
  comment says is unreachable.
- **An axis where one candidate has no tags is kept**, and still separates it from the rest. The
  false positive the predicate must not produce.
- **Every axis flat** → `axisWeightTotal === 0` → the MAL tally decides, via the branch that already
  exists.
- **The flattening itself, named** (question 4): with `liked: false` throughout, every watched tag is
  exactly 1.0 and `scoreTagOverlap` returns the fraction of a candidate's tags the library has met.
- **The invariant** (Constraints): a tag with any watched series stays above `1 - droppedWeight`.
  Already pinned at :702; add a line pointing at it from the positive half's new comment so the two
  are read together.

**Check (the user's).** On your own MAL-linked library, in "For you":

1. **Press "Refresh picks" and read the top ten.** Note them down before anything else — this is the
   before.
2. With the change in, **refresh again** and compare. **Expected:** the list moves only if one of
   your axes was flat. If you have never used the heart, `source` almost certainly was, so a change
   is expected and the top ten should shift modestly — genre and era deciding more, familiarity
   less. **Failure looks like:** the top entries becoming obviously worse fits, which is the same
   symptom `DIVERSITY_LAMBDA`'s comment watches for, or the list not changing at all *and* you having
   no liked series (which would mean the rule never fired).
3. **Heart three or four of your favourites and refresh once more.** **Expected:** the list moves
   again, and more than in step 2 — because hearting is what gives studio and source a spread to
   have, so the axes come back into play on their own. **Failure looks like:** no movement at all,
   which would mean `liked` is not reaching the profile.
4. Report all three lists. Step 3's movement is the one worth seeing whatever the rest says: it is
   the evidence for or against question 3's answer (a), and it costs you four taps.
