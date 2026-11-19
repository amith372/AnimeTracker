# prd/42 — The half-watched show that votes like a finished one

> ## SIGNED OFF 2026-11-19, the day it was written — every question as recommended, and the re-read of the answers together found a third `WONT_WATCH` reading and a second place the negative half weakens
>
> **q1 — strict `WATCHED`.** Asked twice: the first answer was "yes", which q1 has no slot for (it
> picks between two readings, not a yes/no), so the distinguishing fact was put again rather than
> inferred — `build_plan.md`'s own lesson from plan 43's q1. **q2 — `DEPTH_BONUS = 1`.** **q3 —
> additive**, so the maximum weight is `LIKED_WEIGHT + DEPTH_BONUS = 4`. **q4 — all four taste axes**,
> MAL tally out. **q5 — required `entries`.** **q7 — plan 45 first.**
>
> **q6 and q8 were not asked, and that is deliberate:** verification confirmed both premises by
> direct quote (`tasteProfile.ts`:273 rules out "season progress short of completion on anything not
> dropped", so a tick cannot cost a Groq call; `dropReason.ts`:9-13 and `prd/7`:161-164 both bar
> reason codes from the ranker), so the recommendation **is** the answer — the "verify, then ask only
> the real ones" method. **Reopening either goes back to the user as its own plan.**
>
> ### What re-reading the answers together found. Neither is a reversal; both are things a builder would otherwise decide by accident.
>
> **1. There is a third `WONT_WATCH` reading, it looks like it dominates both of q1's options, and it
> must NOT be built.** q1 framed the choice as `watched/total` (strict) against `resolved/total`
> (`isResolved`), because those are the two readings the repo already contains. A third —
> `watched / (watched + unwatched)`, i.e. **excluding refused entries from the denominator too** —
> appears to beat both: the all-`WONT_WATCH` series divides `0/0`, so it stays at today's weight
> (strict's good property), and a show watched 5 of 6 with one recap refused reads 1.0 rather than
> 0.833 (`isResolved`'s good property). **Measured against the configuration that decides it, it
> fails:** a series with **1 season watched and 5 refused** also reads **1.0** under that rule — the
> full finished-bonus for what is in substance an **unrecorded bail**, a show the user watched one
> season of and then declined the rest of. Strict reads that same series at `1/6 = 0.167`, and **low
> depth is the correct taste reading there, not a cost.** So strict's "dilution" is only severe
> exactly where severity is right, and the "slight under-credit" the PRD names stays slight (0.833
> for the diligent recap-skipper). **Step 2's comment must close this door by name**, or the next
> reader improves the denominator into the defect.
>
> **2. The negative half also weakens at the `score > 0` filter, which criterion 4 did not name.**
> Criterion 4 states the `1/(1 + DEPTH_BONUS)` factor as an effect on *ordering*. But `normalize`
> divides every axis score by the pool's maximum, and raising the positive half raises that maximum —
> so a net-negative candidate's normalized score moves **closer to zero**, its combined score is more
> likely to clear `rankCandidates`' `.filter((r) => r.score > 0)`, and a candidate built from tags the
> user demonstrably bails on is **slightly more likely to survive** a filter whose comment calls it
> "the whole point of learning from dropped series". Same mechanism, second surface. **The check's
> step 4 already watches for exactly this symptom** ("a show you dropped in a genre you otherwise
> finish should not come back into the top ten"), which is now a named mechanism rather than a hunch,
> and `DEPTH_BONUS = 0.5` remains the answer if it fires.

Round twenty-eight's first of two, written 2026-11-19 under the suspension of the one-PRD-per-sitting
rule. **The one candidate on the list someone had already said yes to**: `prd/31` q3 was answered
*"(a) for this plan, (c) as a follow-up"*, and this is (c). **Unsigned.**

The code is `src/domain/recommendations.ts` (`buildTagAffinity`, `buildGenreAffinity`,
`buildEraCentre`, `droppedPenaltyWeight`, `DROPPED_GENRE_WEIGHT`) and its one caller,
`src/repositories/RecommendationRepository.ts`:224-244. All pure, all unit-tested. No payload, no
network, no stored column, no model call.

---

## Corrections to the carried entry, verified against the repo first

The entry reads: *"the signal is to come from `drop_reason`, `WONT_WATCH` marks and how far the user
got — all content generated in this app, so guardrail #6 does not reach any of it, and
`droppedPenaltyWeight` already proves the shape works."* **The compliance half is right and is not
re-litigated below. Everything else in that sentence needed correcting, and the fourth correction
inverts the design.**

1. **`drop_reason` is forbidden to the ranker by a decision already written down twice, so the
   signal has two inputs, not three — and this PRD does not get to choose otherwise.**
   `src/domain/dropReason.ts`:9-13 is unambiguous: *"**The ranker never reads these directly** (§4,
   plan 16 item 3). 'Boring' and 'repetitive' are verdicts on pacing and execution, not on genre,
   and the only thing a genre scorer can do with one is penalise Shounen — the same wipe-out
   `DROPPED_GENRE_WEIGHT`'s comment warns about, now with a justification attached."* `prd/7`:161-164
   carries the same thing in its **Explicitly out** list. The codes feed the *profile*, whose prose
   can say what a tally cannot. **Reopening that is the user's call, not a session's** — it is q8,
   and the recommendation is to leave it shut.

2. **"How far the user got" is already in the ranker — on the negative half — and already in the
   model payload for dropped shows.** `droppedPenaltyWeight` (`:354`) has scaled every drop by
   `1 - resolved/(total + 1)` since plan 16, and `dropPointBucket`
   (`src/domain/tasteProfile.ts`:106) sends a coarse bucket to the model. The entry reads as though
   the signal were absent from the app; it is absent from **one half of one consumer**. What is
   missing is the **positive** side: a watched series contributes `DEFAULT_WEIGHT = 1` whether the
   user finished it or has marked nothing on it at all.

3. **`WONT_WATCH` is not a new input either — it is a *decision* about which of two existing
   readings to copy, and the two precedents point opposite ways.** `isResolved` is
   `state !== 'UNWATCHED'`, so `WONT_WATCH` counts as progress in `droppedPenaltyWeight` and in
   `dropPointBucket`, both of which say in comments that this is deliberate ("the same reading
   `droppedPenaltyWeight` takes"). But `seedMalIds` (`:36`), written for the same pool six plans
   later, uses **strict `watchState === 'WATCHED'`** for entries. On the positive half the choice is
   not cosmetic: a series whose every entry is `WONT_WATCH` derives as **`WATCHED`**
   (`deriveSeriesStatus`'s `everythingResolved`), so an `isResolved` numerator would hand the
   *maximum* depth bonus to a show the user has never watched a frame of. q1.

4. **`droppedPenaltyWeight` proves more than the entry claims, and what it proves is that the shape
   must be copied *inverted*. This is the load-bearing correction.** That function runs *downward*
   from 1. A positive-half weight that runs downward from `DEFAULT_WEIGHT` — "a half-watched show
   counts 0.5" — breaks step 1 of `DROPPED_GENRE_WEIGHT`'s four-step proof (`:366-386`): *"`positive
   >= 1` whenever `w >= 1`, since every watched series contributes at least `DEFAULT_WEIGHT = 1` to a
   numerator divided by `w`."* With step 1 gone, step 4's bound goes, and a broad tag like `Shounen`
   can be driven negative by a few drops — **the exact wipe-out the entire negative half was
   designed around**, pinned by `__tests__/recommendations.test.ts`:702. So the depth signal has to
   be a **bonus upward from `DEFAULT_WEIGHT`, never a discount below it**. That constraint is what
   makes the whole plan cheap: a non-negative addend preserves step 1 *by construction*, with no
   branch to get wrong and no figure to re-tune.

5. **The best description of this plan is not "a new signal". It is "the ranker is made to agree
   with a judgement the repo has already made, in writing, about this exact question."**
   `tasteBucketOf` (`src/domain/tasteProfile.ts`:165-169) **excludes `WATCHED_PARTIAL` from the
   model's neutral bucket**, and says why: *"`WATCHED_PARTIAL` is deliberately excluded: it covers
   everything from 4/5 seasons down to 0/5, and a plan-to-watch import sitting at 0/5 is not a watch
   signal."* Twelve lines of the same file turn on that. Meanwhile `isRecommendationSource` (`:6`)
   hands that identical 0/5 series to the ranker as a full watch vote, equal to a show finished five
   seasons ago. **Two consumers of "what has this user watched", one library, opposite answers.**
   The model draws the line categorically because its fingerprint cannot afford to move; the ranker
   can afford a continuous version, which is this plan.

**One more asymmetry found in the same reading, out of scope and recorded so it is not re-derived:**
`WATCHED_FORGOT` is in the model's neutral bucket and is **not** a recommendation source at all
(`isRecommendationSource` tests `status.kind`, which a manual `WATCHED_FORGOT` overrides). So the two
source sets disagree in two directions, not one. The sibling of this is `prd/7` §9's
`CURRENTLY_WATCHING` finding. Neither is touched here.

## Problem

**Every watched series votes with the same weight, whatever the user has actually seen of it.**
`buildTagAffinity`'s positive loop reads one field — `liked` — and assigns `LIKED_WEIGHT = 3` or
`DEFAULT_WEIGHT = 1`. Nothing in the positive half reads a single `watchState`.

So on a freshly imported library:

- A show the user finished all six seasons of contributes **1**.
- A show imported with every season `plan_to_watch` beside one `completed` sibling — manual status
  `NONE`, derived `WATCHED_PARTIAL` 0/5, which `mergeSeriesManualStatus` produces routinely —
  contributes **1**.
- A show the user has never marked anything on, in a library they imported and never touched again,
  contributes **1**.

`liked` does not rescue this, and that is `prd/31`'s finding rather than a new one: `liked` is
written from exactly one place (the heart in Series Detail's hero), the MAL import never sets it, and
nothing in the app prompts for it. With no `liked` series every watched tag is exactly 1.0 and the
positive half orders nothing — it degrades from a preference measure to a familiarity one.
**`prd/31`/plan 45 makes that honest; it does not make it false.** Its own Scope says so: *"The
positive half's formula... **If it is ever changed it is its own plan with the proof re-derived in
it** — not a step here."* **This is that plan.**

The input the positive half is missing is not a new category of data and is not MAL's. It is the
ticks — the marks this app made when the user tapped a season, read through `isResolved`/`WATCHED`
exactly as five other functions already read them.

## Success criteria

1. **A finished show and an untouched one do not weigh the same in the taste half.** At the
   recommended `DEPTH_BONUS = 1`, a tag carried only by finished series scores **2.0** where one
   carried only by zero-progress series scores **1.0** — derived in Open question 2, not read off a
   run.
2. **`DROPPED_GENRE_WEIGHT`'s four-step proof is re-derived in the comment with the bonus in it, and
   step 1 holds by construction** because the addend is non-negative. No new assertion, no new
   tuning, and the four tests that pin the bound keep their figures.
3. **Every expected figure in `__tests__/recommendations.test.ts` today is unchanged.** `entries: []`
   means "no progress recorded" and weighs exactly `DEFAULT_WEIGHT`, the same way `[]` already means
   it on `DroppedTagSource`. A figure that moves is a defect in the change, not a cost of it.
4. **The negative half's relative force on a fully-watched tag falls by exactly
   `1/(1 + DEPTH_BONUS)`, and that factor is stated in the code** beside the ceiling argument it
   interacts with. It is the one side effect of this plan that is not simply an improvement, and
   `DROPPED_GENRE_WEIGHT`'s comment forbids compensating for it in the obvious direction
   ("treat this as a ceiling, not just a starting value... tune it down, never up").
5. **A zero-progress series' contribution is unchanged**, not removed. This plan adds a bonus; it
   never excludes a source series, so no pool and no list gets shorter (`prd/21`'s criterion 5).
6. **The ranker and the model stop disagreeing about a 0/5 partial** — categorically there,
   continuously here.
7. **Nothing reaches the model and nothing reaches MAL.** No new stored column, no migration, no new
   MAL field, no Edge Function change, and **no change to `tasteFingerprint`**, so the change cannot
   cost a Groq request. (Criterion, not an observation — see q6.)
8. **`src/domain/recommendations.ts` still names no `DropReason`**, which is `prd/7` §4's standing
   obligation and is asserted by nothing today.
9. **`SPECS.md` §7's genre bullet says what the weights now are**, replacing the old wording outright
   rather than growing a second sentence beside it.

## Scope

**In:**
- One new pure function beside `droppedPenaltyWeight` — the positive-half depth weight — plus
  `DEPTH_BONUS` with its reasoning, the same way `DROPPED_GENRE_WEIGHT` carries its own.
- `buildTagAffinity`'s positive loop, `buildGenreAffinity`'s source shape, and `buildEraCentre`'s
  weight: one weight expression, three call sites inside one file.
- The source interfaces (`GenreProfileSource`, `TagProfileSource`, and `buildEraCentre`'s inline
  shape) gain `entries`.
- `src/repositories/RecommendationRepository.ts`:224-244 — four call sites pass `s.entries`.
- The re-derived proof comment on `DROPPED_GENRE_WEIGHT`, and the positive half's own comment, which
  currently ends *"changing it alters the positive half's behaviour and is not this function's
  business today"* — the sentence this plan retires.
- `SPECS.md` §7's genre bullet.
- `__tests__/recommendations.test.ts`: `entries: []` on the 33 existing fixture sites (two one-line
  helpers at `:665` and `:794` cover most of them), plus the new derived cases.

**Out, each with its reason:**
- **`drop_reason` reaching the ranker.** Correction 1. Two written decisions, one of them in the
  file that defines the codes. q8.
- **The MAL tally.** `tallyMalRecommendations`' `liked` weight is `SPECS.md` §7's own rule, it sits
  in the 60% half the split says not to re-tune — **and the MAL half is already depth-aware**:
  `seedMalIds` seeds the root plus each `WATCHED` entry, so a 1-of-6 series already contributes
  fewer recommendation sources than a finished one. The taste half is the only one with no depth in
  it. q4.
- **The model payload and `tasteFingerprint`.** Forbidden in writing, which is why q6 is a formality:
  `tasteFingerprint`'s comment (`tasteProfile.ts`:273) says *"What is deliberately out of it:
  episode and season progress short of completion on anything not dropped (a tick from 3/5 to 4/5
  changes no bucket, so it must not cost a model call)"*. A depth term in the payload would fire a
  Groq call on an ordinary tick. `prd/7`'s criterion 7 is the same rule.
- **Excluding `WATCHED_PARTIAL` from the source set**, i.e. copying `tasteBucketOf`'s categorical
  answer. It would shrink the candidate pool and the tally, against `prd/21`'s criterion 5, and
  throw away a real signal to avoid weighting it. A continuous weight is strictly more information
  than an exclusion.
- **Making a *dropped* series contribute positively** for a show watched 5/6 of and then dropped.
  `prd/7`:166 already has this in its out list as *"its own step"*, and this plan does not become
  that step: the weight defined here is a function of the **positive** source set, and a dropped
  series lives in the other two maps, whose denominator bookkeeping is step 3 of the proof.
- **`AXIS_WEIGHTS`, `MAL_TALLY_WEIGHT`/`TASTE_WEIGHT`, `DROPPED_GENRE_WEIGHT`.** Criterion 4 names
  the one number that moves implicitly; none of these moves explicitly. `prd/20`'s open question 4
  still owns the tuning.
- **`isRecommendationSource`'s two known asymmetries** (`WATCHED_FORGOT` absent here and present in
  the model's bucket; `CURRENTLY_WATCHING` absent from both) — recorded above and in `prd/7` §9.
- **Any UI.** Nothing on a screen changes except which shows appear in "For you" and in what order.

## Constraints

- **The weight must be `DEFAULT_WEIGHT + (something >= 0)`.** Correction 4. Never a multiplier below
  1, never a discount, never a scale that can reach 0 — step 1 of the proof is the whole safety
  property of the negative half, and it is preserved here by arithmetic rather than by a test.
- **`liked` must stay strictly stronger than depth.** `tasteBucketOf` states the precedence this
  plan has to respect: *"A like is explicit, so it counts whatever the progress... someone who has
  pressed the like button has told us more than any derivation could."* So
  `DEPTH_BONUS < LIKED_WEIGHT - DEFAULT_WEIGHT = 2`, strictly, and a liked show at zero progress
  must keep out-weighing an unliked finished one. q2 and q3.
- **One definition of "how far", pooled across both halves.** The weight reads all of a series'
  entries flat, seasons and movies together, exactly as `droppedPenaltyWeight` does. That pooling is
  forbidden for anything *drawn* (`DESIGN.md`'s "Progress — two forms", and `entryProgress` keeps the
  halves apart for the meter) but a weight is not a drawn fraction, and splitting it would mean
  deciding what a 5/5-seasons, 0/3-films show weighs — a question with no better answer than the
  pooled one.
- **No rename of `DropProgressInput`.** It is structurally `{ watchState }`, so the new function
  accepts the same values with no churn. `prd/39`'s q1 answered the identical shape of question with
  *declare, do not rename* — two files and no code.
- **`entries` is required, not optional, on the positive source interfaces.** `DroppedTagSource`'s
  comment is the precedent and states the reason: *"Required rather than optional, so a caller
  cannot silently forget it and get the old flat penalty back with no error anywhere; `[]` is a real
  answer."* The typecheck is what makes criterion 3 provable rather than hopeful. q5.
- **Plan 45 (`prd/31`) should land first.** Signed off, smaller, and its criterion 4 is a
  *byte-identical-where-nothing-is-flat* guarantee pinned against today's figures. Building this one
  first does not break plan 45's tests, but it falsifies the **wording of plan 45's check** — "if you
  have never used the heart, `source` almost certainly was flat" stops being true once depth gives
  `source` a spread. See Edge cases for how the two interact; nothing in either plan's code
  conflicts.

## Edge cases

- **A series with no marks at all** (an imported 0/5, or a `NONE` "Track marks" series): depth 0,
  weight exactly `DEFAULT_WEIGHT`. **Today's behaviour, unchanged** — it is not demoted, everything
  else is promoted. This is also what keeps criterion 5 true by construction.
- **A series whose every entry is `WONT_WATCH`.** Derives as `WATCHED`, so it is a source. Under a
  strict-`WATCHED` numerator its depth is 0 and it weighs 1, exactly as today. Under an `isResolved`
  numerator it takes the **maximum** bonus for a show the user never watched. The whole of q1.
- **A mixed series — 5 watched, 1 `WONT_WATCH`, of 6.** Strict: 5/6. Resolved: 6/6. q1 again, and
  this is the case that argues for `isResolved`, which is why the question is real.
- **A one-entry series** (most standalone movies): depth is 0 or 1 with no middle. Correct, and the
  reason `dropPointBucket` returns `null` below two entries does not apply here — a bucket *label*
  over one entry is noise, a weight over one entry is just that entry.
- **A liked series at zero progress:** `3 + 0 = 3`, unchanged, and still above an unliked finished
  show's `2`. The Constraints' precedence, holding at the boundary.
- **A library where every source series has the same depth** (all finished, or all untouched): the
  positive half is a **constant** again, at `1 + DEPTH_BONUS` instead of 1.0. **The flattening is
  not eliminated by this plan, it is made contingent on the library** — and the libraries it helps
  are exactly the imported ones, which is nearly all of them. Worth stating plainly because it is
  the honest limit of the change, and because it is what the check's step 1 discriminates.
- **…and that uniform case is not quite inert**, which is the subtlety: a constant positive half with
  an unchanged penalty shifts the *balance* between the halves, by criterion 4's
  `1/(1 + DEPTH_BONUS)`. So on a uniformly finished library with drops in it, the list can still
  move — the drops bite less. Intended on a mixed library, and in the only direction
  `DROPPED_GENRE_WEIGHT`'s comment permits; stated here so it is not read as a bug in the check.
- **Interaction with plan 45's variance rule.** Plan 45 drops a zero-variance axis; this plan stops
  axes being zero-variance. Complementary, not duplicative — 45 stops a flat axis spending weight,
  42 stops the axis being flat. Two consequences to expect: 45's rule will fire **less often** after
  this lands, and because 45 chose **exact** equality over a tolerance on purpose, an axis made
  *nearly* flat by a large library's averaging will now keep its full weight. That is 45's own
  decision ("a tolerance would invite dropping an axis that genuinely discriminates by a little")
  playing out, not a new defect, and this plan does not reopen it.
- **`source`, the ten-value axis.** Its affinity per value becomes the mean weight of the series
  carrying it, so on a large library the means converge and the variance is real but small. Genre —
  ~70 tags, few series per tag — gets most of the benefit. Stated so nobody expects `source` to
  become a strong axis; it only stops being a constant.
- **`buildEraCentre` with no years:** `totalWeight === 0 → null` is reached by *absent years*, not by
  zero weights, and every source with a year still weighs at least 1. Unchanged.

## Open questions

**1. Does the depth numerator count `WONT_WATCH` as progress (`isResolved`, two precedents) or only
`WATCHED` (strict, one precedent)?**

*Recommended: **strict `WATCHED`**.* The failure modes are not symmetric. Strict under-credits a
skipped recap by a fraction of a bonus on a show that is already near the top of its range.
`isResolved` hands the **full** bonus to an all-`WONT_WATCH` series — a show the user told us they
are never going to watch — and puts it level with one they finished. Strict also leaves that
pathological series at exactly today's weight rather than at the new ceiling, which is the
conservative direction. `seedMalIds` already took this reading for the same pool and said why. **The
cost is real and should be named in the comment**: a user who marks recap seasons `WONT_WATCH`
diligently gets slightly less credit for shows they have in fact finished.

**2. What is `DEPTH_BONUS`?** Derived, per unliked tag, with the gap measured after `normalize` and
the combined-score movement at `AXIS_WEIGHTS.genre = 0.55` / `TASTE_WEIGHT = 0.4` with all four axes
present:

| `DEPTH_BONUS` | finished tag | finished : untouched | normalized gap `B/(1+B)` | combined-score movement | negative half's relative bite |
|---|---|---|---|---|---|
| 0.5 | 1.5 | 1.5 : 1 | 0.333 | 0.073 | × 0.667 |
| **1.0** | **2.0** | **2 : 1** | **0.500** | **0.110** | **× 0.500** |
| 2.0 | 3.0 | 3 : 1 | 0.667 | 0.147 | × 0.333 |

*Recommended: **1.0**.* It makes "finished" worth exactly one extra plain vote — a finished show
counts as two watched shows, a liked one as three — which is an ordering a person can say out loud
and a comment can state in one line. The movement it produces, **0.110**, is over half the typical
rank-1-to-rank-20 gap that `DIVERSITY_LAMBDA`'s comment measures at "often less than 0.2", so the
top ten visibly moves rather than jittering. **2.0 is the one to refuse**: it equals the liked gap,
and a heart is the only thing the user said on purpose. 0.5 is the choice to make if preserving the
drop penalty's bite matters more than the positive half's spread — the last column is the whole of
that trade, and criterion 4 is why it is in the table rather than discovered later.

**3. Additive or multiplicative with `LIKED_WEIGHT`?**

*Recommended: **additive** — `(liked ? 3 : 1) + DEPTH_BONUS × depth`.* The two are independent
statements ("I love this" and "I finished this"), the maximum is one number a comment can state
(`LIKED_WEIGHT + DEPTH_BONUS = 4`, replacing the current "up to +LIKED_WEIGHT" in
`buildGenreAffinity`'s range paragraph), and the per-tag arithmetic in the tests stays in halves and
whole numbers. Multiplicative (`3 × (1 + B·depth)`, max 6) makes depth matter *three times as much*
on a liked show, which inflates the very libraries that already have a working signal.

**4. Which consumers get the depth weight — all four taste axes, or genre alone?**

*Recommended: **all four taste axes; the MAL tally stays out**.* One weight expression, three call
sites in one file, and `buildTagAffinity`'s whole design is "the same algorithm with the axis's name
taken out of it" — a depth-aware genre axis beside a depth-blind studio axis would be two answers to
one question in one function. The tally is out for the three reasons in Scope, the strongest being
that it is **already** depth-aware through `seedMalIds`.

**5. Required or optional `entries` on the positive source interfaces?**

*Recommended: **required**, with `[]` meaning "no progress recorded", weighing `DEFAULT_WEIGHT`.*
The precedent is `DroppedTagSource`'s own comment, and the practical payoff is criterion 3: because
`[]` weighs exactly what today's code weighs, adding it to 33 fixture sites moves **no expected
figure**, while the compiler names every production call site that would otherwise silently lose the
signal. Optional would buy a smaller diff and a silent-degradation path, which is the trade that
comment was written to refuse.

**6. Does any of this reach the taste profile's payload or fingerprint?**

*Recommended: **no**, and the reason is in writing rather than in judgement.* `tasteFingerprint`'s
comment rules out "season progress short of completion on anything not dropped" because a tick from
3/5 to 4/5 "must not cost a model call", and `prd/7`'s criterion 7 says the same. Asked anyway
because the model is where a nuanced signal is cheapest to express, so the next round should not
re-derive it: **the answer is that the fingerprint, not the prompt, is what forbids it.**

**7. Build order against plan 45 (`prd/31`), which is signed and unbuilt?**

*Recommended: **45 first, then this.*** Nothing in the code conflicts and the tests of each survive
the other. What does not survive is the **wording of plan 45's check**, which tells the user "if you
have never used the heart, `source` almost certainly was flat" — true today, false once depth gives
`source` a spread. If this plan is built first, that check's step 2 has to be re-derived before it is
handed over, and a session doing that is re-opening a signed plan's text for no gain.

**8. Does `drop_reason` enter the ranker after all?**

*Recommended: **no — and this is the question the candidate entry forces rather than one the design
needs.*** Correction 1: `dropReason.ts`:9-13 and `prd/7`:161-164 both say the ranker never reads a
reason, and both give the same reason for it (a code is a verdict on pacing, and a genre scorer can
only convert it into a `Shounen` penalty). Nothing in this plan needs one: a reason says *why* a drop
happened, and the drop itself is already weighted. **If you want it reopened, it is its own plan with
those two decisions overturned explicitly in it** — not a step smuggled into this one.

## Steps

**Step 1 — the sign-off.** The eight questions above. q1 and q2 decide the numbers; q3–q5 decide the
shape; q6–q8 are each a *confirm the written decision* and can be answered together. Nothing is
written until they are answered.

**Step 2 — the weight, its three call sites, the proof, and `SPECS.md`.** One commit, because making
`entries` required breaks the typecheck until the repository passes it — `npx tsc --noEmit` is the
gate on this step, not an afterthought. Assuming q1 (strict), q2 (1.0), q3 (additive), q4 (four
axes), q5 (required):

- `watchedDepthWeight(entries)` beside `droppedPenaltyWeight`, taking the same structural
  `{ watchState }` shape: `entries.length === 0 ? 0 : watched / entries.length`, counting
  `watchState === 'WATCHED'` only. The comment carries q1's trade — and names the division by zero
  the empty case avoids, the way `droppedPenaltyWeight`'s `total + 1` does.
- `DEPTH_BONUS = 1`, with q2's table reduced to the two figures that matter (`2 : 1`, and the
  `× 0.5` on the negative half's relative bite) and the sentence that `2.0` is refused because it
  equals the liked gap.
- `buildTagAffinity`'s positive loop: `const weight = (source.liked ? LIKED_WEIGHT : DEFAULT_WEIGHT)
  + DEPTH_BONUS * watchedDepthWeight(source.entries)`. `buildGenreAffinity` passes `entries`
  through. `buildEraCentre` takes the same expression.
- `DROPPED_GENRE_WEIGHT`'s proof comment: step 1 re-derived with the addend in it — `positive >= 1`
  because the bonus is non-negative — and steps 2-4 explicitly marked untouched, since they are
  about the other map. Plus criterion 4's `1/(1 + DEPTH_BONUS)` factor and why compensating with a
  higher ceiling is forbidden.
- `buildGenreAffinity`'s own comment: the sentence *"changing it alters the positive half's
  behaviour and is not this function's business today"* goes, replaced by what the positive half now
  is; the range paragraph's "+LIKED_WEIGHT" becomes `LIKED_WEIGHT + DEPTH_BONUS`.
- `RecommendationRepository.ts`:224-244 — `entries: s.entries` on the genre source and on
  `tasteSources`, which the studio, source and era builders all read.
- `SPECS.md` §7's genre bullet: the weighting sentence replaced outright (`CLAUDE.md`'s rule), naming
  both inputs — `liked`, and how much of a series the user has marked watched.

**Step 3 — the tests.** Every figure derived on paper from the inputs.

- **`entries: []` on all 33 existing fixture sites, with no expected figure changed.** Criterion 3,
  and the regression net for the whole plan. The two `watched` helpers (`:665`, `:794`) carry most of
  it; the `describe` at `:1070` and `buildEraCentre`'s fixtures at `:1127` are the rest.
- **The core case, derived:** two unliked series, A fully watched (2 of 2 entries `WATCHED`) carrying
  `X`, B at 0 of 4 carrying `Y`. `positive(X) = 1 + 1×1 = 2`, `positive(Y) = 1 + 1×0 = 1`. A tag
  carried by both: `(2 + 1)/2 = 1.5`. Today all three are 1.0.
- **Strict `WATCHED` pinned against `isResolved`** (q1): a 6-entry series with 3 `WATCHED` and 3
  `WONT_WATCH` weighs `1 + 3/6 = 1.5`, not `1 + 6/6 = 2`. And the all-`WONT_WATCH` series weighs
  exactly **1** — the test that states what the other reading would have cost.
- **The proof's step 1, with the bonus in:** a tag with one watched series and 99 drops stays
  strictly positive. Today's figure is 0.01 (`:702`); with a finished watcher it is
  `2 - 99/100 = 1.01`, and with an untouched one it is unchanged at 0.01. Both asserted, because the
  *unchanged* one is what proves the floor did not move.
- **`liked` still outranks depth:** a liked zero-progress series (3) above an unliked finished one
  (2), at the boundary the Constraints set.
- **Uniform depth is not inert** (Edge cases): all-finished sources with one drop — the tag reads
  `2 - 0.1 = 1.9` against a never-dropped tag's 2, a relative penalty of 0.05 where today it is
  0.10. The side effect criterion 4 names, stated as a number rather than left to be found.
- **`buildEraCentre` moves toward finished shows:** two series, 2010 finished and 2020 untouched →
  `(2×2010 + 1×2020)/3 = 2013.33`, against today's 2015.
- **`recommendations.ts` names no `DropReason`** (criterion 8): one source-reading assertion in the
  shape `__tests__/tasteProfileFunction.test.ts` already uses for "imports no MAL helper".

**Check (the user's).** On your own library, in "For you":

1. **First, the discriminator — it decides what the rest of the check can mean.** Open the Library
   and look at the **Watched X/Y** chip and the **Watched** chip. **If both have rows, your library
   has depth spread and the list below should move.** If every show you have watched anything of is
   fully ticked, this change is a no-op for you by design (Edge cases), and *no movement is the
   pass*. Say which case you are in before reporting anything else.
2. **Press "Refresh picks" and write down the top ten.** This is the before. (If plan 45 landed
   first, you already did this once for its check — do it again; the lists are not comparable across
   two changes.)
3. **With the change in, refresh again and compare.** **Expected,** in the spread case: a modest
   shift, with shows sharing genres/studios/years of the series you have actually *finished* moving
   up, and shows that matched only your untouched imports moving down. **Failure looks like:** the
   top entries becoming obviously worse fits (the same symptom `DIVERSITY_LAMBDA`'s comment watches
   for), or no movement at all *while* step 1 said you have both kinds of row — which would mean the
   entries are not reaching the profile.
4. **One thing worth looking for by name:** a show you dropped in a genre you otherwise finish
   should **not** come back into the top ten. The drop penalty's relative bite halves at
   `DEPTH_BONUS = 1` (criterion 4), and this is the one place that could show up as something the
   list gets wrong. If it does, the answer is `DEPTH_BONUS = 0.5` from q2's table, not a higher
   ceiling.
5. Report both lists and which case step 1 put you in.
