# prd/61 — The probes whose gates closed

Round forty-two, 2026-11-29. **Second PRD of the sitting**, written after `prd/60` at the user's
instruction ("continue to another prd") — the standing one-per-sitting rule relaxed by the user for
this sitting only, **not amended**, exactly as round forty did it.

**A candidate the round brought**, not an inherited one. The pool's three surviving entries were
re-verified first and all three remain in it: `PERSISTED_CACHE_VERSION`'s missing test, the two
subtree-hiding props react-native-web drops, and the dead MAL link that silently drops an account
out of the monthly sweep (whose mechanism was traced end to end in this sitting —
`20260807000002_mal_accounts.sql`:177 deletes the row on a 400/401, `mal-monthly-sync`:404 draws its
work list from that table — so a round taking it does not re-derive that).

**This candidate exists because `build_plan.md` says it does not.** Line 804 records the
`console.log`s in these two repositories as **"deliberate, documented at their declarations, and
gated on checks the user still owes (check K and plan 36 step 3's)"**, and adds that the earlier
"no `TODO`/`FIXME`/`XXX`/`HACK`" sweep missed them because none of those four words appears in them.
That assessment was right when it was written and **is no longer true**: both gates closed on
2026-11-23, one of them by a step being abandoned. The sweep that would have caught it is a sweep
nobody runs, because the file says the answer is already known.

---

## The sign-off, 2026-12-19 — **all seven as recommended, and for once nothing in the PRD needed correcting**

Asked for a coding-only step when `build_plan.md`'s sweep came back empty again, the user signed this
plan off and every buildable step landed the same day.

- **q1 (b) — delete outright**, no capture in front of it. The recommendation's reasons were re-read
  and all four still hold: plan 37 step 3 is closed as *abandoned*, `prd/21` is reachable only
  through the citation key, finding 5's concurrency caveat makes the number least trustworthy on
  exactly the library that would produce it, and a reading taken now describes today's library rather
  than the one a revived plan would face. **So step 1 does not exist.**
- **q2 (a) — all four sites.** (b) would have deleted the two cheap log lines and kept the expensive
  half, which is the opposite of the point.
- **q3 (a) — the strong guard**, no `console.log` in any walked `src/`/`app/` source. Finding 8 held
  on re-measurement: five `console.*` in `src/` + `app/`, four of them these probes, the fifth
  `ErrorBoundary.tsx`'s `console.error`, so the count after deletion is **zero** and the blanket form
  costs nothing.
- **q4 (a) — both documents.**
- **q5 (a) — a user-run check**, check `BK`, with its shortfall named in the check itself.
- **q6 (a) — `sourceSeries` logged as a pool entry**, as a note and not as work.
- **q7 (a) — nothing about `prd/21`.** Confirmed by grep rather than assumed: the one comment citing
  it went with the block that held it, and the `prd/21` citations that remain are in
  `src/domain/recommendations.ts` and `__tests__/seedMalIds.test.ts`, both of which stay and both of
  which resolve through the citation key.

**Two things the build found that the PRD did not say.** The deleted blocks held two imports whose
only consumers they were — `seedMalIds` and `isGroupableMediaType` — so both went with them, which
`## Scope` does not name; and the same blocks held `RecommendationRepository.ts`'s **only two `prd/N`
citations**, which moved `specsPointers.test.ts`'s header census with nothing going red. That
correction was made in a commit of its own because it is outside this plan's scope.

**q5's ordering trap survived the speed.** Building in one sitting did not spend the baseline: the
deletion is committed and not installed, so `BK` clause 1 still reads the "before" list off the probe
build on the device, and uses the probe log lines as its own test of whether that baseline exists.

---

## What was verified in the sitting

Eight findings. Three change the plan, and one of them supplies the enforcement.

**Finding 1 — four sites, and each one names the step that was meant to delete it.**

| Site | Label | Its own deletion condition |
|---|---|---|
| `GeneratedCandidateRepository.ts`:187 | `[plan36 probe]` | "TEMPORARY PROBE — plan 36 step 3. Removed with the counter." |
| `GeneratedCandidateRepository.ts`:80 (+ :134, :178) | the counter itself | "removed together with `RecommendationRepository`'s `[plan36 probe]` line once that step's check has been run" |
| `RecommendationRepository.ts`:309 | `[plan37 probe]` | "TEMPORARY — plan 37 step 2. Delete with step 3" |
| `RecommendationRepository.ts`:384 | `[plan36 probe]` | (the pair of the first) |
| `RecommendationRepository.ts`:487 | `[plan37 probe]` | "TEMPORARY … Deleted with step 3." |

**Nothing here is undocumented or accidental.** Every one of them says what it is and when it goes.
That is precisely what makes this a plan rather than a cleanup: the code is honest and the
conditions it names have been met, so what is left is a decision about the measurement, not a
judgment about the code.

**Finding 2 — both deletion conditions closed on 2026-11-23, and this is the correction to
`build_plan.md`:804.**

- **`[plan37 probe]`'s step was abandoned.** `build_plan.md`'s plan 37 heading: "**STEP 3 CLOSED AS
  ABANDONED 2026-11-23. Check K — the probe reading that decided whether step 3 ships — was ticked
  without its numbers, so the measurement that would have justified building it does not exist.**"
  So the step that was to delete these two lines **will never run**, and the check they were waiting
  on is **ticked**.
- **`[plan36 probe]`'s step landed.** Plan 36 step 3 was built 2026-11-10, and its check `I` was
  ticked 2026-11-23 — also "without its probe numbers", per plan 36's own heading. The counter's
  declaration says it goes "once that step's check has been run". It has been.

**So all four are past their own expiry, by their own terms, and neither gate can close again.**

**Finding 3 — the cost is not a log line, and the code prices it itself.** `RecommendationRepository.ts`:289
**awaits a batched MAL fetch that exists only for the probe**:

```
const probeEntryIds = [...new Set(sourceSeries.flatMap((s) => seedMalIds(s).filter((id) => id !== s.rootMalId)))];
const probeEntryRecs = await getAnimeRecommendationsCachedMany(probeEntryIds, { concurrency: SOURCE_FETCH_CONCURRENCY, bypass: opts?.bypassCache });
```

`seedMalIds` returns the root plus **every `WATCHED` entry**, so after the root filter this is **one
`recs:` call per watched non-root entry across the whole library**. `sourceSeries` is
`allSeries.filter(isRecommendationSource)` and is **uncapped** — unlike `MAX_CANDIDATE_DETAILS`
(160) and `MAX_RECOMMENDATIONS` (60), which bound everything else in the pipeline. The comment at
:282-283 prices it without flinching: *"The extra `recs:` calls are exactly the cost option A would
pay in step 3 — one per watched non-root entry, same 30-day shared cache, same concurrency, no new
field and no version bump."* **That is the cost of a feature that was not built, paid on every full
`fetchRecommendations` run.** And :275-276 says the result is discarded on purpose: *"It computes
the union and deliberately does not use it."*

**What this is NOT, so the plan does not overstate it:** the calls go through the shared 30-day
`api_cache` at concurrency 12, so a warm cache makes them Postgres reads rather than MAL requests,
and this is not "hammering endpoints in tight loops". **No guardrail is breached.** But guardrail
#3's second list is *our* answer to §6's no-unreasonable-burden duty, and spending uncapped
per-entry calls to compute a number nobody will read is in tension with the spirit of it while
being inside the letter. **State it as ours, not as a violation** — the same discipline guardrail
#4 and the non-commercial rule are written with.

**Finding 4 — the numbers were never read, and deleting the probe is therefore not free. This is
the plan's actual decision.** Check `K` was ticked **without its numbers** and check `I` likewise,
so neither probe has ever produced a recorded reading. Plan 37's heading says re-opening step 3
means **"re-running the probe first"** — an instruction that assumes the probe exists. Delete it and
that instruction becomes "re-build the probe, then re-run it". **So the choice is: capture the
numbers once before the code goes, or accept that reviving plan 37 starts one step further back.**
Capturing them is not a session's act — it needs the user's dev server, a real library and a linked
MAL account — which is why it is q1 and why q1 is asked alone.

**Finding 5 — the plan 36 counter is module-level mutable state, and it is reset inside the function
that reads it.** `GeneratedCandidateRepository.ts`:80 declares `let probeDroppedForMediaType = 0` at
module scope; :178 resets it immediately before the concurrent resolve, and :134 increments it from
inside `resolveOne`. **Within one build this is correct.** Across two concurrent builds it is not —
the second reset lands while the first is still counting, and both lines report a number belonging
to neither. The file's own header (:23) notes that `fetchRecommendations` starts the generator
concurrently with its own fetching, so concurrency is already in this module's world. **Recorded as
a hazard with a bounded blast radius, not a bug**: nothing but a log reads it. Its real weight is on
q1 — **the probe's number cannot be fully trusted in the one situation where someone would want it**,
which is an argument for (b).

**Finding 6 — nothing in `__tests__/` pins any of this.** `grep -rn "probe\|plan36\|plan37" __tests__/`
returns one unrelated hit (`platformProbe.test.ts`'s test name). So the deletion breaks no test, and
no test currently prevents the class from returning.

**Finding 7 — `deadCode.test.ts` is already the right shape for the guard.** Its header states the
reason in exactly this plan's terms: *"Dead code does not come back as dead code — it comes back as
a second copy of something live, written by someone who did not know the first existed."* It walks
every `.ts`/`.tsx` under `src/` and `app/` (`clientSourceFiles()`, hand-rolled because
`readdirSync`'s `recursive` needs a newer Node than this repo pins) and asserts absences with the
live replacement named beside each. **A new assertion belongs there rather than in a new file.**

**Finding 8 — the strong guard is available, and it is derived rather than invented.** There are
**exactly five** `console.*` calls in `src/` + `app/`. Four are these probes. The fifth is
`ErrorBoundary.tsx`:69's `console.error`, which `__tests__/errorBoundary.test.ts`:35 **requires** to
be there. **So after this deletion the count of `console.log` in client source is zero, and a
blanket "no `console.log` in `src/` or `app/`" assertion collides with nothing the repo wants to
keep** — a far better guard than matching the string `[plan36 probe]`, which only catches these
four and would be satisfied by the next probe under a different label. Precedent for the shape is
already in the repo: `malAccountResolution.test.ts`:222 asserts `not.toMatch(/console\./)` over a
source file. **And it must strip comments first** — the repo's own standing lesson, learned twice
(plan 41 step 2's negative assertion broke on a comment naming the thing it banned), with the
helper to copy at `credentialFields.test.ts`:31 / `errorBoundary.test.ts`:25.

---

## Problem

Four diagnostic probes ship in the client. Each declares itself temporary and names the step that
would remove it; **both of those steps resolved on 2026-11-23** — one built, one abandoned
outright — so nothing will ever remove them on its own schedule. The file that would tell a session
to look still records them as live and gated, which is why three rounds of sweeping have walked past
them.

Two of the four are not log lines. `RecommendationRepository.ts`:286-306 computes a union of MAL
recommendation ids **and deliberately discards it**, having first awaited an **uncapped** batched
fetch of one `recs:` key per watched non-root entry in the library — a cost the comment itself
describes as the price of an option that was never taken. Every full "For you" build pays it, for a
measurement whose two checks were both ticked without recording a number, and whose deciding step
is closed.

## Success criteria

1. `grep -rn "console\.log" src/ app/` returns **nothing**, and `[plan36 probe]` / `[plan37 probe]`
   appear nowhere in `src/` or `app/`.
2. **No fetch survives whose result the pipeline does not use.** `probeEntryIds`, `probeEntryRecs`,
   `probeRootIds`, `probeUnionIds` and the `admissible` helper are gone, and with them the awaited
   `getAnimeRecommendationsCachedMany` call at :289.
3. `probeDroppedForMediaType` is gone, with both its mutation sites, and
   `GeneratedCandidateRepository.ts` holds **no module-level mutable state** afterwards.
4. **"For you" produces the identical list for the same library.** This is a pure deletion of
   computation whose output was discarded, so a changed list is a failure, not an improvement. The
   `countSettled` progress bar is unmoved — the probe was deliberately never wired into it
   (:284-285), so removing it cannot change the total.
5. Something prevents the class returning, per q3 — and it is a guard a *differently labelled*
   probe would also trip.
6. `build_plan.md`:804's assessment and plan 37's "re-run the probe first" instruction both say what
   is true after this lands, per q4.
7. If q1 says capture first, the two readings exist in a durable place **before** any code is
   deleted.

## Scope

**In:**

- `src/repositories/RecommendationRepository.ts` — the probe block at :271-312 and the line at :487,
  plus their comments.
- `src/repositories/GeneratedCandidateRepository.ts` — the counter at :80, its two mutation sites at
  :134 and :178, the log at :186-190, and the declaration comment at :72-79.
- One assertion in `__tests__/deadCode.test.ts`, per q3.
- `build_plan.md` — line 804's assessment and plan 37's heading clause, per q4.
- If q1 is (a): one measurement step whose output is a recorded reading, before any deletion.

**Out, explicitly:**

- **Plan 37 step 3 itself.** It is closed as abandoned and this plan does not re-open it, does not
  re-argue it, and does not build any part of it. If the captured numbers turn out to argue for it,
  that is a future round's candidate and `git show 0d91049:prd/21-recommendation-supply.md` is where
  its design is — a citation that resolves through the citation key and **must not be "fixed"**.
- **Plan 36.** Built, checked, closed. Only its probe is in scope.
- **The recommendation algorithm**, every cap (`MAX_RECOMMENDATIONS`, `MAX_CANDIDATE_DETAILS`,
  `SOURCE_FETCH_CONCURRENCY`, `RESOLVE_CONCURRENCY`), the scoring, the grouping, the stored-list
  digest and the taste-profile stamp. Nothing the pipeline *uses* is touched.
- **`sourceSeries` being uncapped.** Named in finding 3 because it sizes the probe's cost, but it
  bounds live work too and changing it is a behaviour change. Not this plan; it is a note.
- **`ErrorBoundary.tsx`'s `console.error`.** A test requires it; the guard in q3 is written so that
  it stays legal.
- **A lint rule or an ESLint config.** This repo has no lint step in its loop
  (`npx jest` / `npx tsc --noEmit`), and adding one to enforce one rule is a new convention rather
  than the end of one — the same reason plan 70 refused a fourth.

## Constraints

- **A capture needs the user**, if q1 asks for one: their dev server (cleared — Metro here does not
  rebuild on a file change), their real library, and a linked MAL account. A session must not start
  Metro or a device, and must check port 8081 before anything.
- **A cold cache is what makes the probe's cost visible**, and warming it costs real MAL requests.
  So a capture should be taken from an ordinary run rather than by forcing `bypassCache`, and the
  check must not ask for a wipe — `api_cache` is shared across every account and
  `clearApiCache` was deliberately removed.
- **No secrets or PII in logs**, which these probes already honour — counts only, no titles and no
  ids, as their own comments state. A capture therefore cannot be made more informative by adding
  identifiers to it.
- **`npx jest` and `npx tsc --noEmit` are the whole of the local gate**, so the guard has to be a
  test.
- **A negative source assertion is falsified by prose exactly as a positive one is satisfied by
  it** — strip comments before asserting, with the helper at `credentialFields.test.ts`:31.

## Edge cases

- **The deletion must not change the pipeline's output, and the only way to be sure is to read what
  it feeds.** `probeEntryRecs` is used solely at :304-307; `recommendedBySeries` and
  `deterministicIds` are the live structures and are untouched by the block. A deletion that takes a
  line the live path shares would be invisible to every test, because no test covers the pipeline's
  list end to end.
- **`admissible` is the probe's own helper, not a shared one.** It is declared inside the probe
  block (:296) and reads `trackedMalIds`/`droppedMalIds`, which the live path filters with
  `isExcludedCandidate` instead. Deleting the block takes it; nothing else should.
- **The counter's reset at :178 sits between two live statements**, and is the one deletion in this
  plan where an off-by-one line removal silently changes control flow around the concurrent resolve.
- **A second concurrent build** (finding 5) is also the case where a *capture* is least reliable, so
  if q1 asks for one the check must say to take it from a single quiet run.
- **An empty or tiny library** produces `probeEntryIds = []`, which `getAnimeRecommendationsCachedMany`
  presumably handles as a no-op. So the probe's cost is invisible on exactly the library a developer
  would test with, and visible only on the user's own — which is why this survived three sweeps.
- **The guard in q3 must not fire on `supabase/functions/`.** The Edge Functions log deliberately
  (plan 66's per-run summary, `describeSyncRun`), and `deadCode.test.ts`'s walk covers `src/` and
  `app/` only. Keeping that boundary is what makes the strong form safe.

## Open questions

**q1 is asked alone**, and it is a cost question only the user can answer: it decides whether this
plan has a user-run measurement step in front of it or is a two-file deletion plus a guard.

**q1. Are the two probe readings captured once before the code is deleted?** (a) Yes — one quiet
run on the user's own library, the two lines recorded in `build_plan.md` beside plan 37's entry,
*then* the deletion. (b) No — delete outright and accept that reviving plan 37 means re-building the
probe first. **Recommendation: (b)**, with the reason stated rather than assumed. Plan 37 step 3 is
closed as **abandoned**, not deferred; `prd/21` is already reachable only through the citation key;
finding 5 says the number is untrustworthy under concurrency, which is the condition a real library
run is most likely to meet; and a reading captured now describes today's library, not the one a
revived plan would face. **But (a) is cheap and one-time, and the user owns whether plan 37 is
genuinely dead** — if there is any intention of returning to it, (a) is right and the recommendation
is wrong.

**q2. All four sites, or the plan 36 pair only?** (a) All four — both gates closed, both steps
resolved. (b) The plan 36 pair only, leaving plan 37's two until plan 37 is formally buried.
**Recommendation: (a).** (b) keeps the expensive half — the uncapped fetch is plan 37's, not plan
36's — so it would delete the two cheap log lines and leave the whole of the cost in place, which is
the opposite of the point. If q1 comes back (a), the capture happens first and then (a) still
follows.

**q3. What guard goes in, and in what form?** (a) One assertion in `deadCode.test.ts`: no
`console.log` in any walked `src/`/`app/` source, comments stripped, with the live replacement named
in its comment (`ErrorBoundary.tsx`'s `console.error`, which is the only sanctioned client log and
has its own test). (b) A narrower assertion matching `/\[plan\d+ probe\]/`. (c) No guard.
**Recommendation: (a).** Finding 8 is what makes it available: the count after deletion is zero and
the one log the repo wants is an `error`, not a `log`. (b) catches only these four and misses the
next probe under a new label — and the next probe is the realistic failure, since this one was
documented, deliberate and still missed by three sweeps. (c) leaves a class that has already
recurred.

**q4. Which documents are corrected, and how far?** (a) Both — `build_plan.md`:804's "gated on
checks the user still owes" clause, and plan 37's "re-running the probe first", which becomes
"re-building and re-running it". (b) Line 804 only. (c) Neither; let the next sweep find the truth.
**Recommendation: (a).** 804 is the sentence that hid this for three rounds, and plan 37's clause is
an instruction that will be false the moment this lands — a session reading it would look for a
probe that is not there. **No check for this step**: its subject is documents, and document-checks
were dropped as a class on 2026-11-27.

**q5. Does the deletion get a user-run check, and what does it ask?** (a) Yes — open "For you" on
the user's own library and confirm the list is the same shows in the same order as before, with the
progress bar reaching its end as usual. (b) No — it is a deletion of discarded computation, and
`npx jest` plus `npx tsc --noEmit` is the whole of the evidence available. **Recommendation: (a),
with its shortfall named in the check itself.** `CLAUDE.md`'s "every step ends with a check the user
runs" is the standing rule, and criterion 4 is a claim about behaviour that no test in this repo can
reach — nothing covers the pipeline's output end to end. **The ordering trap must be stated first,
not last:** the "before" list has to be read off the app **as it stands** before the deletion is
built, because this plan removes the only code that could produce the old run. Same trap as check
`AS`, and the same reason.

**q6. Is the uncapped `sourceSeries` logged as a pool entry?** (a) Yes, one line — it bounds live
work (every source series' root `recs:` call) as well as the probe's, and every other stage of this
pipeline has a cap. (b) No; it has been this way since the pipeline was written and nothing has
complained. **Recommendation: (a), as a pool entry and not as work.** It is a *note* this plan found
while sizing something else, which is exactly what the pool is for, and the standing warning applies
to it as much as to any other entry: its named hazard is a hypothesis until someone measures a real
library.

**q7. Does anything need to happen about `prd/21`?** (a) Nothing — it is deleted, resolves through
the citation key, and the one comment citing it (`RecommendationRepository.ts`:273, "prd/21 Q4")
goes with the block that holds it. (b) Add a row or a note somewhere. **Recommendation: (a).** The
citation disappears with its code, so there is nothing left to resolve. **Recorded as a question
only because the standing rule is emphatic that a `prd/N` citation is never repaired by
substitution** — and the right move here is deletion-with-its-code, which is not a repair at all.

## Steps (provisional until sign-off)

**Step 0 is q1, asked alone.** Nothing is deleted before it comes back, because (a) requires a
reading taken from the code as it stands.

1. **(Only if q1 is (a).) The capture.** No code change: the user runs "For you" once on a quiet
   connection and reports the two `[plan36 probe]` / `[plan37 probe]` lines, which are recorded
   beside plan 37's entry in `build_plan.md`.
   **Check (the user's):** the two lines appear in the console with plausible numbers. Failure is
   either line absent, which would mean the probe does not run on the path anyone thought it did.
2. **The deletion.** Both repository files, per q2 — the block at :271-312, the line at :487, the
   counter and its two sites, and the four comments. **Read what the deleted block feeds before
   deleting it** (edge case 1): `probeEntryRecs` is consumed only at :304-307.
   **Check (the user's), and read its first clause first:** before building this step, open "For
   you" and note the first few shows and their order — **the old run cannot be reproduced
   afterwards.** Then build, reload, and open it again on the same library: the same shows in the
   same order, the progress bar reaching its end as usual, and nothing new in the console. Failure
   is a different list, a bar that stops short, or an error.
3. **The guard**, per q3 — one assertion in `deadCode.test.ts`, comments stripped, naming
   `ErrorBoundary.tsx`'s `console.error` as the one sanctioned client log.
   **Check:** `npx jest` green, and the assertion **mutation-checked** — it must fail when a
   `console.log` is added back to either repository, and fail for that reason rather than for
   another file's.
4. **The documents**, per q4 — `build_plan.md`:804 and plan 37's heading clause. **No check**;
   document-checks were dropped as a class on 2026-11-27.
5. **Bookkeeping.** Log q6's `sourceSeries` note as a pool entry, and compress this plan's section
   the day its last check reports.

**Check letter: `BK`.** Claimed 2026-11-29, with the letter line re-read in the working tree
**twice** — once before claiming and once immediately before writing it here, which is the practice
`prd/60` arrived at an hour earlier after losing `BG` between those two moments. `BJ` had gone to
plan 59 step 4 in between, from the sitting running alongside this one.
