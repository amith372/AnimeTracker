# build_plan.md — AnimeTracker

The order in which work gets built, and what each step is made of. **Tell a session "continue" and
this is the file it reads**: take the first step not marked done, build only that step, end with the
check the user runs, and stop.

> **This file = *what to build next*.** It decides nothing about behaviour — `CLAUDE.md` says how to
> build, and a step's own PRD says what the thing is and why. On any conflict the PRD wins and this
> file is corrected.

> ## What a session told "continue" does, as of 2026-11-25
>
> > 📄 **EVERY NON-CODE CHECK IS CLEARED, 2026-11-25 — `AI` IS THE ONLY OPEN CHECK IN THE REPO.**
> > Four fell in one sitting at the user's request (*"i want to finish all the non code things and
> > move on the coding"*): **`AG`** (plan 63 step 4's three reads — **plan 63 is now closed
> > entire**) and **all three unlettered reading checks** — the provenance pointers (twelve `OK`, no
> > `BROKEN`, and the check's pinned count of seven removed as stale), the citations with no pointer
> > at all (`done`, mutation re-run at 28, both sites reading plan 8, skip-list judgement accepted),
> > and the eight compressed plans (**the 1,091-line compression confirmed lossless**). Claude ran
> > the two pipelines at the user's instruction and the user took every reading half. **Nothing
> > document-shaped is owed.**
> >
> > ⚠️ **THE USER RAISED THE PAPERWORK ITSELF, AND IT IS MEASURED, NOT A MOOD:** **28,395 lines of
> > process docs against 41,185 lines of source** (tests included) — ~69% — with **44 PRDs open**
> > and `build_plan.md` at 7,239 lines. Three of the four checks just run were checks **on the
> > documents, not on the app**, and the loop is visible in them: deleting a PRD re-points citations
> > by blanket substitution → that broke 13 pointers → which needed a check → which failed its own
> > first run → which needed a mutation check. **An offer is on the table and was NOT taken up in
> > that sitting: one sitting that shrinks the paperwork instead of adding to it** — close or drop
> > the open PRDs that will not be built, cut this file down. **That is a change to how the project
> > is run, so it is the user's call and must be asked, never assumed.** The equally valid
> > alternative they were given: declare the document-about-document checks not worth running.
> > **Do not quietly start either one.**
>
> > ✅ **PLAN 64 IS BUILT ENTIRE, STEP 3 LANDING 2026-11-25. `AH` PASSED; `AI` (step 2's, and the
> > whole plan in one observation) AND `AL` (step 3's, a read) ARE OPEN.** Step 3 was one clause in
> > `SPECS.md` §6. **It is NOT folded into the sentence plan 63 added there**, which the PRD
> > predicted before plan 63 step 4 was written: that bullet turned out to be about the owner id
> > the sync passes by hand, an unrelated subject. The clause went where what the button *reports*
> > already lives — the "Client-side, this is just a thin button" bullet. **"CONTINUE" NO LONGER
> > MEANS A PLAN 64 STEP**: the next buildable step is whatever the plan order gives below, and two
> > sign-offs (plans 72 and 73) are still waiting on the user.
> >
> > ✅ **PLAN 40 IS CLOSED — ALL FOUR STEPS BUILT AND ALL THREE CHECKS (`AM`, `AN`, `AO`) REPORTED
> > PASSED ON 2026-11-25, IN ONE SITTING. Its section is compressed into "The finished plans"**
> > (159 lines → 15). `AO` passed on its own terms: the card went stale exactly once from the `v3:`
> > bump, and the regenerated prose named both reasons.
> >
> > ⚠️ **`prd/26` IS NOT DELETED, AND THAT IS THE STANDING RULE RATHER THAN AN OVERSIGHT.** The
> > deletion sweep was run — two greps over `git ls-files`, per the lesson that cost this file
> > twice — and it found **45 citations across 19 files** — 34 of them outside this file and `CHECKS.md` — plus the one that decides it: **`prd/28`
> > cites `prd/26` twice, and `prd/28` is plan 42, signed off and unbuilt.** The user's answer of
> > 2026-11-23 covers exactly this shape — leave it until the plan whose PRD cites it has landed,
> > because a PRD about to be built from is the worst document to churn. It is in the precondition
> > table above with that condition. **The plan 14 safety condition was checked and holds**: both
> > `prd/28` sites restate what they rely on ("`prd/26` is already planning to re-create
> > `add_series`"), so nothing's reasoning depends on the file.
> >
> > 🔧 **AND ONE FACT PLAN 40's LANDING SETTLES FOR PLAN 42, recorded so it is not re-derived:**
> > `prd/28`'s two citations are both to a **rejected** alternative, worried about colliding with
> > plan 40's `create or replace add_series`. **That collision is now spent** — plan 40's migration
> > has landed, so there is nothing left to sequence against, and q5's answer (guard the write via
> > `isTickableOnAdd`) needs no migration regardless. The sign-off's sentence "taking the guard
> > keeps the two plans independent in either order" is now moot rather than wrong.
> >
> > **So "CONTINUE" NO LONGER MEANS A PLAN 40 STEP:** the next buildable step is whatever the plan
> > order gives below — plan 41 is gated behind plan 44 by its own heading — and plans 72 and 73
> > are still awaiting sign-off.
> >
> > 🔍 **PLAN 42 WAS TAKEN NEXT, AND ITS STEP 2 IS HANDED OVER AS CHECK `AP` — a measurement with
> > NO CODE IN IT.** Everything from step 3 on is gated on it, so **"CONTINUE" MEANS WAITING ON
> > `AP`, NOT BUILDING PLAN 42 STEP 3.** Two things a session must not do meanwhile: write any arc
> > list (step 6 is written *only after* step 2 says what is in the Naruto group), and ignore the
> > **stop condition** — if the HxH list shows the 1999 series, the plan halts until that is
> > understood. **`prd/28`'s step 2 was corrected in the same sitting**: the route it named does
> > not exist. Plan 42's own section has the detail.
> >
> > 🧩 **PLAN 44 STEP 2 WAS THEN BUILT — the first code of the sitting — AND IS HANDED OVER AS
> > CHECK `AQ`.** `AP` gates plan 42, so the plan order was walked past it to the next buildable
> > thing, and that is plan 44 (plan 41 is gated behind 44 by its own heading). A part-way row's
> > status line now reads **"Part-way through"** with no digits in it, and the figures stay under
> > the meter where they were. **PLAN 44 STEP 3 THEN LANDED 2026-11-26 — the test,
> > `__tests__/shareRowFigures.test.ts`, nine tests and seven killed mutants — so PLAN 44 IS BUILT
> > ENTIRE and `AQ` is all that is left of it.** Two open checks are code-bearing (`AQ`, `AI`) and
> > two are not (`AP` a measurement, `AL` a read). **"CONTINUE" NOW MEANS THE NEXT PLAN IN THE
> > ORDER, AND THAT WAS PLAN 41 — WHOSE STEP 2 LANDED 2026-11-26 AS CHECK `AR`.** The row is now
> > set at the Library list row's own scale; no width moved and the cover did not grow.
> > **"CONTINUE" NOW MEANS PLAN 41 STEP 3** — gate line 9 untreated and re-run, which is a check
> > the user runs and **not a build step**, so a session that wants code should read it as *plan 45*
> > (`prd/31`, signed 2026-11-18 and unbuilt) instead and say which it took. Two caveats on step 3:
> > its stated numbers **do not need amending** (that is why q3 was answered the way it was), and
> > the optional fresh capture needs the user's dev server, so **ask**.
> >
> > **`AR` and `AQ` are the same page at the same two widths** — hand the user both together.
> >
> > 🧠 **PLAN 45 WAS THEN BUILT ENTIRE, STEPS 2 AND 3, 2026-11-26 — check `AS`.** `rankCandidates`
> > now drops a taste axis that scores every candidate alike, not only one with no data. **`AS` has
> > an ordering trap no other check in this file has: its "before" must be read off the INSTALLED
> > app before the user rebuilds**, because the change is local and the old ranking exists nowhere
> > else. Say so first, not last.
> >
> > 🖼️ **PLAN 69 WAS THEN BUILT ENTIRE, STEPS 1–3, 2026-11-26 — check `AT`**, which IS its step 4.
> > The entry popup's held preview now carries the `malId` it was fetched for, so the previous
> > season's cover and summary cannot be drawn under this season's title. **`AT` is hard to see and
> > the check says so** — Paper animates the dialog in over the stale frame, and the unit tests are
> > the stronger evidence.
> >
> > ⚙️ **PLAN 66 STEP 2 WAS THEN BUILT, 2026-11-26 — check `AU` — AND ITS SIGNED CHECK COULD NOT BE
> > HANDED OVER AS WRITTEN.** The isolation landed: a `try` per series and per account, `.order('user_id')`
> > so the log line's ordinal names something stable, the four totals accumulated outside the account
> > loop, `accountsFailed` on the wire and read by `syncResult.ts` but deliberately never said aloud
> > (sign-off finding 4), and one summary `console.log` per scheduled run. 97 suites / **1,440 tests**,
> > three mutations each killed and each asserting its own application. **The signed check needs the SQL
> > editor** ("make one series' insert fail") **and this project has established the user cannot run SQL**,
> > so `AU` hands over the half that is runnable — deploy, press the button, the sentence is byte-identical
> > — and names what it does not establish: **no write failure has been induced, so the isolation paths
> > are unexercised in the wild**, the same shortfall shape as `AF`'s measurement 2 and `AH`'s. **Steps 1
> > and 4 of this plan are BOTH SQL-editor reads, so plan 66 cannot close on this machine without the
> > user deciding what replaces them — that is a question, not a session's call.** Three departures
> > recorded in code: a series-level throw is counted as `seriesIncomplete` with class `transient`
> > (reusing plan 64's vocabulary per the Scope, at the cost of a sentence that names MyAnimeList for a
> > failure that was ours); `describeError` is NOT used in the new log lines, because plan 63's composite
> > FK puts the offending key's *values* — a `user_id` among them — in a violation's `details`, so only
> > a SQLSTATE is logged; and an account-level throw on the **button** path is still a 500 rather than a
> > reported `accountsFailed: 1`, since that caller has a screen to show an error on.
> >
> > ⏱️ **PLAN 66 STEP 3 WAS THEN BUILT, THE SAME DAY — check `AV` — SO PLAN 66'S CODE IS DONE AND
> > WHAT IS LEFT OF IT IS ALL READS.** Two constants, `BUTTON_BUDGET_MS` and `CRON_BUDGET_MS`, **both
> > 120 s** (sign-off finding 1: the PRD's own 240 s for the cron only holds on a paid plan, and this
> > repo has never recorded the tier — on free the platform kills the function at 150 s and the
> > stopped-early path would be dead code). The deadline is **absolute and per-run, not per-account**:
> > the cron hands the same one to every account, so a spent budget stops the sweep at the next
> > account boundary rather than giving each account a fresh 120 s. `startedAt` is taken before the
> > auth round trip, since time spent before the first series is still spent.
> >
> > 🔑 **THE ONE THING A LATER SITTING SHOULD NOT RE-DERIVE: `describeSyncRun` NEEDED A NEW BRANCH, AND
> > THE PRD DOES NOT SAY SO.** `stoppedEarly` had exactly one producer before this step — the 429 —
> > which also put `rate-limited` in `failureClasses`, so a stopped-early run always had a failure to
> > name and the healthy branch was never reached with the flag set. A **spent budget is not a
> > failure** (criterion 4) and **not a clean finish**, so neither existing sentence could carry it:
> > with nothing broken the run now says **"The check stopped early. Try again later."**, plus
> > `N series have new seasons.` when it found some. `No new seasons found` is NOT said, because the
> > sweep never looked at the rest of the library. Plan 64's two healthy strings and every failure
> > sentence are byte-identical — criterion 5 holds. Six new tests, **1,446 total across 97 suites**,
> > three mutations each killed and each asserting its own application (the branch made unreachable,
> > the retry clause dropped, the stop clause reverted to the clean-finish wording — 4 failures each).
> >
> > 🔄 **PLAN 65 WAS THEN BUILT — its ONE step, 2026-11-26 — check `AW`.** The unconditional
> > 60-second invalidation is gone; `PERIODIC_MS` is now `UNHEALTHY_POLL_MS`, and the backstop fires
> > on **known gaps**: once on every re-entry into `SUBSCRIBED` (guarded so a channel's FIRST
> > subscribe does not count, which would double every cold start), and a 60 s poll **only while the
> > channel is not subscribed**, cleared in all three places. `queryClient.ts`'s comment and
> > `CLAUDE.md`'s Tech-stack bullet both say so now. 98 suites / **1,453 tests**, the new one being
> > `__tests__/gapTriggeredInvalidation.test.ts` — a source scan, because `realtime.ts` cannot be
> > imported under Jest; **six mutations, each killed, every anchor count printed** (the standing
> > lesson: an anchor miss looks exactly like a killed mutant).
> >
> > 🆕 **ONE HAZARD THE PRD DOES NOT NAME, and it is why there is a `channelGeneration` counter:**
> > `removeChannel` fires the OUTGOING channel's status callback with `CLOSED`, and it arrives
> > *after* `resubscribeRealtime` has installed the next channel — so an ungenerationed handler would
> > start a down-poll on behalf of a dead channel while the live one was healthy. The signed shape
> > (finding 6's three clear sites) does not cover this; the counter does, and the test pins it.
> >
> > ⚠️ **`AW` HAS AN ORDERING PROBLEM OF ITS OWN, AND IT IS THE OPPOSITE OF `AS`'s:** the PRD's check
> > reads *"25 requests today, zero after"*, and **the "today" half can no longer be measured** — the
> > change is local, so the before-count only exists in `git stash`. `AW` therefore asks for the
> > **after** (zero in five idle minutes), the remote-change arrival, and the no-doubled-fetch-on-launch
> > regression, with the 25 kept as what finding 1 derives on paper rather than as something to go
> > and see. It needs the user's dev server, so **ask** — a session does not start Metro.
> >
> > 🔒 **PLAN 61 STEP 1 WAS THEN BUILT, 2026-11-26 — check `AX`, A MIGRATION THE USER APPLIES.**
> > `20261126000000_api_cache_write_provenance.sql` replaces `api_cache`'s two `with check (true)`
> > write policies with **key-scoped** ones: `authenticated` keeps `browse:`/`resolve:` and loses
> > `detail:`/`recs:`, the two key spaces that hold a MAL response verbatim. **The grants are
> > deliberately untouched** — RLS is what scopes the write, which is why `mal-import` (service_role,
> > bypasses RLS) needs no change. `using` *and* `with check` on the update policy, because
> > `with check` alone would let a client rewrite a `detail:` row *as* a `browse:` key. The residual
> > (a client can still poison `browse:`/`resolve:` for everyone) is written into the migration header
> > and **nowhere else** — not `prd/15`, which is a §3(c) document whose single mention of `api_cache`
> > exists to exclude it. All **three** comment corrections landed with it (finding 5): the applied
> > `20260812`'s "a guest's cache write always fails" and "only a signed-in user can write it" —
> > comment only, never the DDL, the same rule that file already applies to itself at :19-27 — and
> > `mal-anime-detail`'s header claim about a `SyncRepository` caller, which has been false since
> > Phase 11.
> >
> > ⚠️ **THE ORDERING WINDOW IS REAL AND THE CHECK SAYS SO: nothing warms `detail:`/`recs:` between
> > this migration being applied and step 4 deploying the server-side write-back.** The client's
> > write-back discards its promise on purpose, so a refused write is **silent** — the symptom is
> > Discover and Recommendations going slow again, not an error. So `AX` carries a decision rather
> > than only a measurement: apply now and accept that, or hold the push until step 4 is built and do
> > one push. **It is the user's call and a session must not pick for them.**
> >
> > **`AX` also cannot be run in full**, the same shortfall as `AF`'s measurement 2 and `AU`: q8's
> > check is an insert pair in the SQL editor (a `detail:` insert that must be REFUSED and a `browse:`
> > insert that must SUCCEED — the pair, because "expect a refusal" alone would pass for the wrong
> > reason if the whole table had become unwritable). The user cannot run SQL, so the runnable half is
> > the push: a migration is recorded only once its statements commit, so a clean
> > `db push --remote` establishes the policies exist **as declared** — and never that one refuses.
> >
> > 🚨 **AND ONE MEASUREMENT THIS SITTING MADE BY ACCIDENT, WHICH CONTRADICTS A TICKED CHECK:
> > `20261125000000_series_drop_reasons` IS NOT APPLIED ON THE REMOTE.** `npx supabase migration list
> > --remote`, run 2026-11-26 while working out `AX`'s expected numbers, shows **22 applied** (through
> > `20261124000000`) with `20261125000000` and `20261126000000` both pending. **`AM` is ticked in
> > this file and in `CHECKS.md` as "23 applied on both sides with no drift" on 2026-11-25**, and that
> > cannot be true of this project now — a migration does not un-apply. Either that push did not
> > reach `hxyyoctoliogvyaewauz`, or the report was about something else. **The tick is NOT being
> > quietly removed and NOT being defended**: the measurement is recorded here, `AX` carries it to the
> > user, and whichever way it resolves, one of the two records is wrong and the user decides which.
> > **It is also a live risk, not bookkeeping:** `seriesMapping.ts`:54 names `drop_reasons` in the
> > library select, so if the column is genuinely absent, no build from `master` can read a library at
> > all — which also means a working app today is an older bundle. `AX`'s push applies both files and
> > settles it.
> >
> > 🧱 **STEPS 2 AND 3 WERE THEN BUILT IN THE SAME SITTING, at the user's request ("continue with
> > steps 2 and 3"), AND THEY CARRY NO CHECK OF THEIR OWN — by construction, not by omission.** Step
> > 2 made `_shared/apiCache.ts` key-space-agnostic: the key space is now a value (`DETAIL_KEYS`,
> > `RECS_KEYS`, one `MalIdKeySpace` type since both are `<name>:<version>:<malId>`), with
> > `readCachedByMalId`/`writeCachedByMalId` taking one and single-id forms (`readCachedOne`,
> > `writeCachedOne`) for step 4's two proxies. **`mal-import` is untouched** — its two call sites
> > still read `readCachedDetails`/`writeCachedDetails`, now one-line wrappers, because a step that
> > both widens a helper and alters the heaviest MAL caller makes a regression there impossible to
> > attribute. Step 3 threaded the fresh-read flag through all four signatures plus the generic
> > fetcher type (finding 3): `cached`'s fetcher now takes `fresh`, `cachedMany`'s `fetchOne` takes
> > `(key, fresh)`, `cachedManyByMalId`'s takes `(id, { fresh })`, and `getAnimeDetail` /
> > `getAnimeRecommendations` / `callMalAnimeDetail` / `callMalRecommendations` all accept
> > `{ fresh?: boolean }`. `fresh` is omitted from the payload when false. **Nothing behaves
> > differently yet** — the two functions ignore the flag until step 4 — which is exactly what step 3
> > was signed to be.
> >
> > ✅ **A TEST CAUGHT THE ONE MISTAKE IN IT, which is worth recording because it is the first time
> > one of these cross-file pins has fired:** step 2 inlined the server's `DETAIL_CACHE_VERSION` into
> > the key builder, and `__tests__/detailFields.test.ts` failed with *"DETAIL_CACHE_VERSION not
> > found — was it renamed?"*. It matches `const NAME = '...'` **by name**, across files nothing
> > links. Both versions are named constants again, and the test gained the **second pair step 2
> > created** — `RECS_CACHE_VERSION`, client against server, since `recs:` had no server-side writer
> > at all before this. Mutation-checked (server bumped to `v2` → the new case alone fails).
> > 98 suites / **1,454 tests**.
> >
> > ⚠️ **WHAT STEP 4's CHECK MUST THEREFORE CARRY, since steps 2 and 3 have none:** `mal-import`
> > now reaches the generalised helper, so **step 4's check has to include an import that still
> > works**, not only a detail read that got faster. Nothing else in the app can see either step.
> >
> > 📝 **PLAN 66 STEP 5 WAS THEN BUILT, 2026-11-26, at the user's request for the non-code step
> > ("continue non code from build plan") — **check `AY`, a read, AND IT PASSED THE SAME DAY: the user read §6 and all five claims matched.** What the pass does NOT establish is that the scheduled job has ever fired — §6's first bullet is still un-caveated on purpose, which is steps 1 and 4's business.** `SPECS.md` §6 described neither
> > thing plan 66 built: it said a failed sweep was an error and said nothing about one running out
> > of time. It now carries **two new bullets** — the isolation plus the 120 s absolute per-run
> > deadline (with the bracketed caveat that account-level isolation is the *scheduled* run's, since
> > the button has one account and still 500s), and what the logs say and may not say (`series_id` /
> > `mal_id`, a status or error code, the account's ordinal, **never** a `user_id`, which is why the
> > account read is ordered) — plus **three amendments** to the "Check for new seasons" bullet: the
> > 429 clause widened to "a 429 from MAL, or the spent budget", the stopped-early-with-nothing-broken
> > sentence and why `No new seasons found` is not said there, and `accountsFailed` on the wire and
> > deliberately never said aloud. **No code, no test, no deploy** — the implementation landed in
> > steps 2 and 3, so this step only makes the spec stop contradicting it.
> >
> > ⚠️ **ONE SENTENCE WAS DELIBERATELY LEFT WRONG-SOUNDING, and `AY` says so rather than leaving it
> > to be found:** §6's first bullet still states the sweep *is* scheduled by
> > `20260808000000_monthly_sync_cron.sql` with no caveat, while `prd/52` q1's open question is
> > whether that job has ever fired at all. Qualifying it is **step 4**, which waits on **step 1** —
> > so §6 is silent on that possibility by design, not by oversight. **PLAN 66 NOW HAS NOTHING LEFT
> > THAT THIS MACHINE CAN BUILD: steps 1 and 4 are both SQL-editor reads, and what replaces them is
> > a question for the user, not a session's call.**
> >
> > 🔁 **STEPS 4 AND 5 WERE THEN BUILT TOGETHER, SAME SITTING — check `AZ` (NOT `AY`: a concurrent session took that for plan 66 step 5 — see the letter line) — SO ONLY STEP 6 (q7's
> > source scan) IS LEFT OF PLAN 61.** The two proxies are cache-first now: read `DETAIL_KEYS` /
> > `RECS_KEYS` unless `fresh === true`, call MAL on a miss, **await** the write-back (an Edge
> > Function can be torn down the moment it returns), all as `service_role` on behalf of an
> > unauthenticated caller — which is the plan, not an oversight. **The homed `typeof id` fix rode
> > along and gained a second reason:** `Number.isInteger(id) && id > 0` rather than
> > `typeof id === 'number'`, because the id is now part of a cache key and `api_cache_key_shape`
> > requires `[0-9]+` there — a fractional or negative id would build a key the constraint refuses
> > and the write would fail silently on every call.
> >
> > 🧨 **STEP 5 DELETED THE BULK WRITE-BACK OUTRIGHT RATHER THAN FLAGGING IT, and that is a departure
> > worth reading.** `cachedMany` is reached only through `cachedManyByMalId`, whose only two key
> > spaces are `detail:` and `recs:` — both now server-authored — so a `serverAuthored` branch there
> > would have been a branch no caller can reach and no test can hold honest. It is gone, with a
> > comment telling whoever adds a bulk client-written space to read `cached()`'s `.then()` lesson
> > first. `CACHE_WRITE_CHUNK_SIZE` went with it. **The single form keeps the flag**, because
> > `cached()` still writes `browse:`/`resolve:` — so the two mechanisms genuinely differ and the test
> > asserts both.
> >
> > ✅ **`apiCacheWriteIssued.test.ts` IS NARROWED THE WAY FINDING 11 ASKED, AND THE BULK ASSERTION
> > WAS REPLACED RATHER THAN DROPPED:** the same call sites now assert the **opposite** invariant —
> > the client issues **no** write for a server-authored key space — which is a stronger claim than
> > its absence, because the failure it guards is silent. `browse:` keeps the lazy-thenable witness.
> > **Three mutations, each killed, anchor counts printed:** the 2026-11-13 bare-`void` restored on
> > the surviving write (1 failure — the property finding 11 required to survive), a client
> > write-back re-added to the bulk path (2), and `serverAuthored` dropped from the single detail
> > read (1). 98 suites / **1,456 tests**.
> >
> > ⚠️ **THE DEPLOY AND THE APP BUILD GO TOGETHER, and `AZ` says so:** with step 5 in a build but
> > the functions not deployed, **nothing warms `detail:`/`recs:` at all** — the client no longer
> > writes and the old function does not either. `AZ` is independent of `AX` (the Edge Function writes
> > as `service_role` whether or not the policy has landed), so the migration can go in the same
> > sitting or later.
> >
> > 🧪 **PLAN 61 STEP 6 WAS THEN BUILT, 2026-11-26 — SO PLAN 61 IS BUILT ENTIRE. IT CARRIES NO NEW
> > CHECK, on plan 44 step 3's precedent**: a source-scan test plus two comment corrections changes
> > nothing a user can press, and `AX` and `AZ` are already open on this plan and already cover
> > everything observable. `__tests__/apiCacheClientWrites.test.ts` scans `src/` and `app/` for a
> > write to `api_cache` and compares the result against a **one-entry allowlist** —
> > `apiCache.ts → cached → upsert`, the `browse:`/`resolve:` path — in the two-direction shape
> > `writeFailuresReported.test.ts` settled on (a set comparison, plus a stale-entry assertion that
> > says so in words). **The scope is the client and excluding `supabase/functions/` is the point**:
> > the Edge Function half is the *authorized* writer of `detail:`/`recs:`, so scanning it would
> > flag the fix as the defect. Comments are blanked offset-for-offset before the scan, because
> > `apiCache.ts`'s own header quotes the bug it had.
> >
> > 🔑 **WHY THIS IS NOT A SECOND COPY OF `apiCacheWriteIssued.test.ts`, which step 5 narrowed to
> > assert the same invariant behaviourally — and the fifth mutation is the proof, not the
> > argument.** That file drives the four wrappers that exist through a fake client; a write added
> > anywhere else is invisible to it because nothing calls the new code. **Mutation 5 added
> > `.from('api_cache').insert(...)` to `DiscoverRepository.ts`: the new scan failed and
> > `apiCacheWriteIssued.test.ts` stayed green.** The second describe block is the same gap at the
> > call site — every use of `detailKey`/`recsKey` must carry `serverAuthored: true` or be a
> > `cachedManyByMalId` call, so a *fifth* wrapper (a single-id `recs:` read, say, which
> > `apiCache.ts` records as having existed until 2026-10-23) fails the moment it is written rather
> > than shipping a write that fails on every call and reports nothing.
> >
> > **Five mutations, each killed, each asserting its own application** — the bulk write-back
> > re-added (1 failure, and it *named* `cachedMany`), `serverAuthored: true` dropped from the
> > single detail site (1 here **and** 1 in the behavioural test), a read path altered (1 — the
> > reads are pinned on purpose: prd/47 finding 10 is that the client keeps the read), `recsKey`
> > renamed (the `toBeGreaterThan(0)` anchor guard fired, which is the standing lesson that an
> > anchor miss looks exactly like a killed mutant), and mutation 5 above. **99 suites / 1,461
> > tests**, up from 98 / 1,456.
> >
> > ⚠️ **STEP 6's OTHER HALF WAS ALREADY DELETED AND IS NOT OWED:** the PRD's step 6 reads "q7's
> > source test, **and the residual's cross-reference from `prd/15`**" — and q5 CHANGED at sign-off
> > precisely to remove that cross-reference (`prd/15` is a §3(c) document that names `api_cache`
> > once, in order to *exclude* it). The residual lives in the migration header and nowhere else.
> > Step 6 is the test alone.
> >
> > 📝 **AND TWO COMMENTS STEPS 4+5 MADE STALE WERE CORRECTED HERE rather than left to be found** —
> > the same class as step 1's three, found by this step's own reading. `RecommendationRepository`'s
> > `fetchRecommendations` header and `recommend.tsx`:247 both read "skips reading (never skips
> > writing) the shared api_cache table". That parenthetical now describes **only `resolve:`**, and
> > both sites now say so and say what replaced it: the flag travels into the request body (step 3),
> > which is what keeps the refresh button a full refresh instead of fresh candidates built from
> > month-old details.
> >
> > 🔤 **PLAN 53 STEP 2a WAS THEN BUILT, 2026-11-27, at the user's request for a non-code step
> > ("continue non code") — check `BA`, a read of two documents.** Plan 62 is the plan order's next,
> > and all three of its steps are code, a migration or a deploy, so the order was walked past it to
> > the next step with no code in it — **and this says which was taken, per the standing practice.**
> > *kind* is now **declared** in `GLOSSARY.md`'s header as a third two-meaning word, with the
> > declaration saying what the *Watched* precedent would otherwise flatten: *Watched* is one concept
> > in two scopes, *kind* is **two concepts sharing a field name**. The **Status** entry gained one
> > sentence, the **Half** entry's `_Avoid_` line is deliberately untouched (it stops a *third*
> > meaning), and `docs/agents/domain.md`'s pair list went from **two pairs to three** with
> > criterion 6's value-overlap note beside it. **No headword was added, so `domain.md`'s "53 terms"
> > count still holds.**
> >
> > 🔍 **WHERE CRITERION 6's OVERLAP NOTE WENT, AND WHY NOT THE GLOSSARY:** four of
> > `ManualStatus`'s five strings are character-identical to four of the status union's six, so a
> > grep for `'DROPPED'` cannot tell a stored override from a derived status. That is a warning to
> > whoever next counts literals, not vocabulary — and `GLOSSARY.md` is declared free of
> > implementation detail by `domain.md` itself — so it sits in `domain.md` beside the third pair.
> > The plan stays two files, as signed.
> >
> > ⚠️ **STEP 3 IS CONDITIONAL AND MUST NOT BE WRITTEN BY REFLEX.** q6 signed it as a pointer test
> > **only if it can be made to fail by removing the declaration from each file separately**; if it
> > cannot, the signed answer is q6 option 3 — not written at all, because a test over prose that
> > cannot fail is theatre. Step 4 then deletes the carried `kind`-collision entry (not corrects it),
> > keeping the third-`EntryKind` entry with one line noting a third value would widen this collision.
> >
> > **"CONTINUE" STILL MEANS PLAN 62** — this step took nothing from the code order.
> >
> > 🧹 **PLAN 62 WAS THEN BUILT ENTIRE, ALL THREE STEPS, 2026-11-27 — check `BB`, AND THE DEPLOY
> > IS ALREADY DONE AT THE USER'S INSTRUCTION ("I run it now").** `npx supabase functions list`
> > confirms `delete-account` **ACTIVE at version 5, updated 2026-11-27**, so step 3 is closed and
> > independently verified. **`BB` is therefore ONLY the migration push**, and the user chose to
> > **fold it into `AX`** rather than ask for a second push — one action, three migrations
> > (`20261125`, `20261126`, `20261127`), three plans' checks in one report. **`AX`'s
> > decide-when-to-push warning is SPENT**: it existed because `20261126` stops the client warming
> > `detail:`/`recs:` until plan 61 step 4 deployed, and step 4 has deployed.
> >
> > **Step 1, measured rather than taken on trust:** eleven tables, ten with a `user_id`,
> > `OWNED_TABLES` listed eight — every figure in `prd/48` re-derived off the migration SQL before a
> > line was written, and all of them held. `mal_oauth_sessions` and `mal_session_handoffs` are now
> > listed, with the comment q6 asked for.
> >
> > 🔑 **THE ONE THING A LATER SITTING MUST NOT RE-DERIVE: `__tests__/accountOwnedTables.test.ts`
> > CHECKS EVERY TABLE, NOT EVERY `user_id`-BEARING TABLE — and q2 reads as though it were the
> > latter.** It cannot be: q3 says **`api_cache` gets the only exclusion entry**, and `api_cache` has
> > no `user_id` at all, so a scan limited to `user_id`-bearing tables would never report it and the
> > exclusions map would have nothing to hold. The universe is every `create table public.*`; the
> > `user_id` parse serves the other three assertions instead (a swept table must *have* the column,
> > and a **nullable** one must be acknowledged in writing). The PRD's own prose says so — "a naive
> > 'every table must be listed' fails on it immediately" — and that is the reading to keep.
> >
> > ⚠️ **FINDING 1 IS ENFORCED, NOT JUST DOCUMENTED, AND THE DISTINCTION IS THE POINT.** The sign-off
> > left it a build-time call whether the nullable case became "a second assertion or a documented
> > convention". It is **an assertion**: a `NULLABLE_USER_ID` map, table → what removes the rows the
> > sweep cannot reach, compared against what the SQL actually declares — so a future nullable
> > table fails the suite rather than passing quietly. **And the reason has to name a prune**
> > (`/prune/i`), because an entry reading "nullable by design, accepted" would record the defect as
> > though it were the answer. The header carries the three things a green run does **not** prove.
> >
> > **Six mutations, each killed, each asserting its own application:** `mal_session_handoffs`
> > dropped from `OWNED_TABLES` (2 failures, and the unaccounted list *named* it), `OWNED_TABLES`
> > renamed (4 — the anchor guard), the nullable entry deleted (1), its reason reworded to stop
> > naming a prune (1), a new `create table … user_id` migration added (1, named `probe_notes`), and
> > **an `alter table api_cache add column user_id` (1) — which is the only exercise the
> > `alter`-form branch gets, since no real migration uses it.** 100 suites / **1,466 tests**, up
> > from 99 / 1,461.
> >
> > 📝 **TWO DEPARTURES FROM THE SIGNED SHAPE, both recorded in the files themselves.** (1) The
> > prune migration **does not guard its own `cron.schedule` with an `unschedule`**, which a first
> > draft did: `cron.schedule` keys on the job name and updates in place, neither existing job
> > guards itself, and a `select … where exists (select 1 from cron.job …)` would be a statement
> > shape this repo has never run — debugged by someone with no SQL editor. The idiom is the safer
> > choice. (2) q8's comment correction is **an edit to `20260807000002` itself, not a
> > `comment on table` in the new migration.** The latter was written and then removed: it is new
> > DDL where an edited comment was what was signed, and it puts the explanation where a reader of
> > the table's definition would not find it. Both the handoff and sessions comments now state that
> > `expires_at` bounds the *validity window* and the cron job bounds the *lifetime*.
> >
> > **`deleteAccount.test.ts`'s hand-written list was deliberately NOT grown to ten.** It is a
> > subset assertion ("this name appears"), which is exactly the shape that let two tables go
> > missing; the derivation test is the completeness claim now, and a second growing list would be
> > two things to forget instead of one. A comment at the top of that file says so.
> >
> > **"CONTINUE" NOW MEANS PLAN 60** (`prd/46`, signed 2026-11-20, five steps, nothing in it blocked
> > on anyone — and read its q5 note first: the looser bound was taken deliberately after the PRD's
> > reason for rejecting the tighter one was shown false, so **do not re-add the multiple-of check**).
> > ~~**"CONTINUE" NOW MEANS PLAN 62** (`prd/48`, signed 2026-11-20, three steps, one migration the
> > user applies and one deploy).~~ ~~**"CONTINUE" NOW MEANS PLAN 61 STEP 6** (q7's source scan: the client no longer writes the
> > server-authored key spaces — note `apiCacheWriteIssued.test.ts` now asserts that behaviourally,
> > so step 6 should be read against what landed rather than written as first planned), then plan 62.~~
> > ~~**"CONTINUE" NOW MEANS PLAN 61 STEPS 4+5, WHICH ARE ONE UNIT** (the two proxies gain cache-first
> > read + awaited write-back + the fresh flag, with the `NaN`/`Infinity` `typeof id` fix riding
> > along; then the client's `detail:`/`recs:` write-backs go and `apiCacheWriteIssued.test.ts` is
> > narrowed with its mutation check re-run). **They must land together** — leaving the client write
> > in once RLS refuses those keys ships a write that fails on every call and reports nothing, which
> > is the 2026-11-13 bug re-created on purpose. ~~**"CONTINUE" NOW MEANS PLAN 61 STEP 2** (`_shared/apiCache.ts` generalised from detail-only to
> > key-space-agnostic, `mal-import` unchanged) — steps 2 and 3 are both pure code and need nothing
> > from anyone, and **steps 4+5 are ONE unit**.~~ ~~**"CONTINUE" NOW MEANS PLAN 61** (`prd/47`, signed 2026-11-20, six steps) — or plan 41 step 3, a
> > check.~~ ~~**"CONTINUE" NOW MEANS PLAN 65** (one step, one file plus a test, nothing blocked on anyone), or
> > plan 41 step 3 — a check.~~ **Plan 66's steps 1, 4 and 5 are all reads**: 1 and 4 need the SQL
> > editor the user cannot use (that question is open, see `AU`), and 5 is `SPECS.md` §6, which is
> > worth doing in the same sitting as whichever read settles steps 1 and 4.
> > ~~**"CONTINUE" NOW MEANS PLAN 66 STEP 3** (the budget, two constants at 120 s) — or plan 41 step 3,
> > a check.~~ ~~**"CONTINUE" NOW MEANS PLAN 41 STEP 3** (gate line 9, re-run — a check, not code) **or, for
> > code, PLAN 71** — ordered after 69 for sharing `EntryImageDialog.tsx` and
> > `src/domain/entryPreview.ts`, both of which this sitting rewrote, **so re-read `prd/57` against
> > what landed here before building it** — then plan 70.~~ **Both of those are now BUILT ENTIRE
> > (2026-11-26), which is why the order moved on to plan 66.** **The `prd/54` deletion plan 70 owed is
> > DONE, 2026-11-26** (pointer: `git show bd24110:prd/54-the-twins-that-carry-no-label.md`).
> > Plans 72 and 73 are still awaiting sign-off.
> >
> > *(What follows was written as each of plan 40's steps landed, and is kept only until the next
> > sitting needs the room.)*
> > **The plan order gave PLAN 40, and STEPS 2 AND 3 BOTH LANDED 2026-11-25.** Step 2 was the
> > `drop_reasons` migration and **`AM` PASSED** — the user ran `db push --remote` and reported 23
> > applied on both sides with no drift. Step 3 was `DropReason[]` through the client, built the
> > same day once `AM` was reported, since the two are one deploy. **So "CONTINUE" NOW MEANS
> > PLAN 40 STEP 4** — the taste profile's two readers, `droppedLine`'s " and " join (q4) and
> > `tasteFingerprint`'s `v3:` bump (q6) — **and check `AN` is open on step 3**.
> > **Plan 37's step 3 is closed as abandoned, which is why the order skipped past it.**
> >
> > **Three things from step 3 a later sitting should not re-derive.** (1) The domain field is
> > `dropReasons: DropReason[]`, **always an array with `[]` for none** — the Scope line's literal
> > wording, and the null↔`[]` translation lives only in `toDomainSeries`' `?? []` and
> > `dropReasonsColumn`. (2) **There were TWELVE consumers, not eleven** — `app/series/preview.tsx`
> > was missing from the PRD's own corrected list, found by the typechecker rather than a grep.
> > (3) **The taste profile is deliberately still on `v2:` and still names one reason**, reading
> > `dropReasons[0] ?? null`, so no stored profile went stale on a column rename; step 4 is what
> > changes both.
> >
> > **`AI` needs the dashboard and asks the user to break something on purpose:** with
> > `MAL_CLIENT_ID` set to an invalid value, the button must say *MyAnimeList isn't accepting
> > requests from this app* instead of **"No new seasons found"**. It ends by restoring the secret,
> > and that clause is part of the check — while it is wrong, every MAL feature in the app is.
> > **Two near-misses are written into it as explicit non-failures:** a warm worker still holding
> > the old secret (a secret change does not always restart one, and `MAL_CLIENT_ID` is read at
> > module scope), and MAL answering with something other than 401/403, which lands on the
> > transient sentence — the plan's claim still holds there and the class is a one-line fix.
> >
> > **Step 2's build, in one paragraph.** `src/domain/syncResult.ts` holds `readSyncRun` (every
> > field but `seriesWithNewSeasons` optional on the wire, so the window between the client landing
> > and the deploy reads as today), `worstFailureClass` (finding 4's precedence) and
> > `describeSyncRun`. The Edge Function now returns the whole `UserSyncResult`; the cron branch
> > sums the three counts and unions the classes, and **deliberately has no per-account count** —
> > that is plan 66's. `app/(tabs)/index.tsx`'s ternary is gone, replaced by one
> > `describeSyncRun(await runMonthlySync())`. **90 suites / 1290 tests**, up from 88 / 1247.
> >
> > **Two decisions a later sitting should not re-litigate.** (1) **With nothing failed the sentence
> > is byte-identical to what the button always said** — `No new seasons found` /
> > `N series have new seasons`, no period, "series" per `GLOSSARY.md`, verb-agreement bug included:
> > the healthy path is what `AH` measured and the grammar is not this plan's to fix. (2) **On a
> > failed run `No new seasons found` is not said at all** — with three counts there is no way to
> > tell "everything failed" from "a few failed and the rest had nothing new", so the sentence
> > claims neither, which is edge case 1's answer and where q1(c) ended up (the sign-off said it
> > becomes a branch inside the sentence function, and this is that branch).
> >
> > **The five mutants step 2's two tests were checked against**, since the repo's rule is that a
> > green suite proves nothing on its own: precedence reversed (7 failures), a failed run allowed to
> > claim "no new seasons" (6), the stopped-early clause dropped together with the
> > unknown-class-to-transient rule (4), the walk's stop condition re-conflated with an `||` (2),
> > and the swallow reintroduced beside a renamed wire field (3). **The fourth mutant is why one
> > assertion counts occurrences instead of matching once:** `kind === 'failed'` survives in the
> > first-fetch branch when the mid-walk split is undone, so a single `toMatch` passed on the
> > defect.
> >
> > **One paper-derived expectation was wrong and the code was right** — a malformed
> > `failureClasses: 'rate-limited'` is *wrapped*, so it keeps its class rather than falling to
> > transient. Recorded because it is the rule working: 30 of 31 derivations held, and the one that
> > did not was the test's error, not the implementation's. Step 1 is the failure vocabulary and is deliberately
> > behaviour-preserving, which is exactly what `AH` measured: the user deployed, pressed "Check for
> > new seasons" and reported *"works fine"*. **The deploy was confirmed independently** —
> > `npx supabase functions list` shows `mal-monthly-sync` at **version 9, 2026-11-24 13:18:13 UTC**,
> > up from the version 8 plan 63 step 1 left, so the press landed on this step's bundle.
> >
> > **What `AH` did NOT establish:** no failure was induced, so **not one classified failure has
> > been observed in the wild** — the classifier, the log lines and the 429 abort are all still
> > unexercised code. **`AI` is where that changes**, and it is why that check exists.
> >
> > ⚠️ **THE ORDERING HAZARD IS SPENT, AND IT WAS REAL:** `AH`'s pass condition was *the message is
> > exactly what it says today*, and step 2 is the step that changes the message — so once step 2
> > deploys there is nothing left to compare against. It ran first. Same shape as plan 63's
> > deploy → check → migrate → check, and for the same reason.
> >
> > **What step 1 did not do, on purpose, and step 2 then did:** step 1 left the response at the
> > single `seriesWithNewSeasons` field — the counts were computed and logged but kept off the
> > wire, because that is what made `AH` a real measurement. **Step 2 put them on the wire and
> > worded the sentence.** **`AG` (plan 63 step 4, three short reads) PASSED 2026-11-25 — the
> > user read all three corrections and reported them right — so **`AI` IS THE ONLY LETTERED CHECK
> > OPEN**, and plan 63 is closed entire.
>
> > ✅ **ALL FOUR OF PLAN 63'S STEPS ARE BUILT AND ALL FOUR CHECKS ARE REPORTED, `AG` PASSING
> > 2026-11-25. PLAN 63 IS CLOSED** — with `AF`'s measurement 2 standing as a recorded shortfall,
> > below, rather than as an open check.** *("Continue" meant plan
> > 64 step 1 when this was written; **step 1 landed the same day** — the banner above holds the
> > current step.)* Plan 66's steps 2+ queue behind 63 and 64 — same function.
> >
> > **`AF` PASSED ON MEASUREMENT 1 AND ITS MEASUREMENT 2 WAS NOT RUN. The shortfall is recorded, not
> > rounded up.** The `db push --remote` landed and `migration list --remote` showed 22 on both
> > sides with no drift, confirmed by the user and by Claude. **A migration is recorded only once its
> > statements commit**, so that establishes `validate constraint` succeeded — **not one row in the
> > live table has a `user_id` disagreeing with its series' owner, so finding 7 stays latent and
> > plan 63's premise holds** — and that both constraints exist on the declared columns. **What was
> > never done is the probe insert, so no refusal has been observed behaviourally**: the user cannot
> > run SQL against the project, and **this repo has no dev or staging database** (the local stack
> > needs Docker, which is absent; a second project would hold no series to join against). A
> > read-only `pg_constraint` substitute was offered and could not be run either. The gap is narrow
> > — a validated, non-deferrable FK enforces on every insert and that is not configurable per
> > constraint — but **it is not to be written up later as though a refusal was seen.**
> >
> > ⚠️ **`AF` SHIPPED WITH THE WRONG COMMAND and was corrected the same day: it is
> > `npx supabase db push --remote`.** Without `--remote` this CLI's `db`/`migration` commands
> > target the **local Docker stack** and fail `ECONNREFUSED 127.0.0.1:54322` — which is not a
> > paused project and not a connection problem with the hosted one. **`functions` commands default
> > the other way**, to the linked project, which is how the wrong flag went unnoticed: every
> > Supabase command this repo's checks had used before was a `functions` one. **Measured before the
> > push: 21 applied both sides, no drift, `20261124000000` pending.**
> >
> > **What AD's pass actually establishes, because it is more than "the insert works":** the monthly
> > sync **performed its only write for the first time in its life**, and the `NEW` badge was drawn
> > from real data for the first time — that line sits *after* the insert that was failing, so every
> > `NEW` badge before this run came from a Jest fixture. It also proves the id written is the
> > **owner's**, with no `select` needed: the app's library read is itself owner-scoped
> > (`AnimeRepository.ts`:49-50), so the season reappearing *is* that proof (sign-off §2).
> >
> > Built 2026-11-24:
> >
> > - **Step 1, `8b7be48`** — `syncOneSeries(seriesId, userId)` and `user_id: userId` in the row
> >   literal, plus finding 2's sentence in the header. **The user deployed it the same day**:
> >   `mal-monthly-sync` version 8, 2026-11-23 21:53:33 UTC, confirmed against
> >   `npx supabase functions list`. **Check `AD` PASSED** — a series' last `TV_SEASON` row deleted,
> >   the sync put it back with a `NEW` badge.
> > - **Step 2, `0b78335`** — `__tests__/monthlySyncOwner.test.ts`, q5(a)'s literal rule over
> >   `supabase/functions/**`. Mutation-checked here (green; red with the key removed, printing the
> >   defect's own nine keys; green again). 88 suites, 1247 tests. **Check `AE` PASSED.**
> >
> > **The step order was load-bearing and is now satisfied**, and the reason is kept rather than
> > deleted: the hazard was a misread, not a breakage — the old bundle's insert failed on `not null`
> > before any FK was consulted, so a user who migrated first would have run `AD` against the old
> > function, seen the same 500, **and read it as the constraint's fault.** `prd/49`'s sign-off §4.
>
> > 🚨 **EVERY CHECK IN `CHECKS.md` WAS RUN AND REPORTED PASSED ON 2026-11-23 — ALL EIGHTEEN, IN
> > ONE SITTING, ON THE USER'S REPORT. THE CHECK GATE IS EMPTY (34 of 34).** The three gate lines
> > (13, 14, 35) and the fifteen outside it (A, H, I, K,
> > L, M, N, Q, R, S, T, U, X, Y, AA) are ticked here and in `CHECKS.md`. **This sentence used to end
> > "and no lettered check is outstanding anywhere", which stopped being true on 2026-11-24**: plan
> > 63's `AD` and `AE` are open, per the banner above. The gate itself is still empty — both are
> > outside it. ~~**The next check written
> > takes AB** — A–Z and AA are spent.~~ ~~**CORRECTED 2026-11-23: the next one takes `AD`.**~~
> > ~~**CORRECTED AGAIN 2026-11-24: `AD` and `AE` are now plan 63's, so the next one takes `AF`.**~~
> > ~~**AND AGAIN, THE SAME DAY: `AF` and `AG` went to plan 63's steps 3 and 4, `AH` to plan 64
> > step 1 and `AI` to its step 2, so the next one takes `AJ`.**~~ ~~**AND AGAIN, 2026-11-25: `AJ` is
> > now plan 72's, claimed in `prd/58` on the round-thirty-nine pick, so the next one takes `AK`.**~~
> > **AND AGAIN, THE SAME DAY — round forty ran in the same sitting: `AK` is plan 73's, claimed in
> > `prd/59`, so the next one takes `AL`.**~~ **AND AGAIN, THE SAME DAY: `AL` went to plan 64
> > step 3, written when that step landed, so the next one takes `AM`.**~~ **AND AGAIN, 2026-11-25:
> > `AM` went to plan 40 step 2 when that step landed, so the next one takes `AN`.**~~ **AND AGAIN,
> > THE SAME DAY — the third time in one sitting: `AN` went to plan 40 step 3, so the next one
> > takes `AO`.**~~ **AND AGAIN, THE FOURTH TIME IN THE SAME SITTING: `AO` went to plan 40 step 4,
> > so the next one takes `AP`.**~~ **AND A FIFTH TIME: `AP` went to plan 42 step 2, so the next one
> > takes `AQ`.**~~ **AND A SIXTH, THE SAME DAY: `AQ` went to plan 44 step 2 when that step
> > landed, so the next one takes `AR`.**~~ **AND A SEVENTH, 2026-11-26: `AR` went to plan 41
> > step 2, so the next one takes `AS`.**~~ **AND AN EIGHTH, THE SAME DAY: `AS` went to plan 45,
> > so the next one takes `AT`.**~~ **AND A NINTH, THE SAME DAY: `AT` went to plan 69, so the next
> > one takes `AU`.**~~ ~~**AND AGAIN, 2026-11-26: `AU` went to plan 66 step 2, so the next one takes `AV`.**~~ ~~**AND AGAIN, THE SAME DAY: `AV` went to plan 66 step 3, so the next one takes `AW`.**~~ ~~**AND AGAIN, THE SAME DAY — the third time in one sitting: `AW` went to plan 65, so the next one takes `AX`.**~~ ~~**AND A FOURTH TIME IN THAT SITTING: `AX` went to plan 61 step 1, so the next one takes `AY`.**~~ **AND A FIFTH, 2026-11-26: `AY` went to plan 66 step 5, so the next one takes `AZ`.**~~ ~~**AND A SIXTH, THE SAME DAY: `AZ` went to plan 61 steps 4+5, so the next one takes `BA` — the two-letter run A–AZ is now spent.**~~ ~~**AND A SEVENTH, 2026-11-27: `BA` went to plan 53 step 2a (a CONCURRENT session), so the next one takes `BB`.**~~ **AND AN EIGHTH, THE SAME DAY: `BB` went to plan 62, so the next one takes `BC`.** ⚠️ **AND THE RULE EARNED ITS KEEP A THIRD TIME:** this session had read "the next one takes `BA`" an hour before writing `BB`, and re-reading the line in the working tree is the only thing that stopped a collision — `abb2450` had taken `BA` meanwhile. ⚠️ **AND THE REASON THERE WERE TWO “FIFTH”s FOR ONE SITTING: TWO SESSIONS WERE COMMITTING TO THIS REPO AT ONCE on 2026-11-26.** Plan 66 step 5 (`ec2f700`) and plan 61 steps 4+5 both claimed `AY` within minutes; the one that committed first kept it. **A letter is only safely free if it is free in the WORKING TREE at the moment of writing — re-read this line immediately before claiming one, and re-read it again if a `git log` shows a commit you did not make.** A–Z and
> > AA are spent, **`AB` is already plan 70's and `AC` already plan 71's**, both claimed in their own
> > PRDs and neither built — `prd/56`:619-620 records that those two sittings had *both* claimed AB
> > and that plan 71 was the one moved. **A letter is taken when a PRD claims it, not when the check
> > is run**, which is the whole reason this sentence was wrong. **Plan 3's region move is unblocked for the first time**, and
> > it is still scheduled last.
> >
> > **Three ticks carry a shortfall, and they are recorded rather than buried — the user made that
> > call with the shortfall in front of them.** **I and K asked for console numbers, not a verdict,
> > and the numbers were not captured**, so **PLAN 37 STEP 3 IS CLOSED AS ABANDONED**: check K was
> > the only line in the file that decided whether code gets written, and the figures that would
> > have justified building it do not exist. `prd/21` is **kept** anyway — it is the only written
> > form of what step 3 would be, so re-opening it means re-running the probe first. And **H's
> > hearing clause was ticked without a device that can install TalkBack**; its grid clause did pass
> > by script on 2026-11-14.
> >
> > **What closed, and what that deleted.** Plans **38, 39, 43, 46, 48, 52, 58 and 68** all owed
> > nothing but checks and are now closed. **THEIR SECTIONS WERE COMPRESSED 2026-11-23**, which is
> > what this line used to say had not been done: eight entries in "The finished plans" in place of
> > **1,091 lines** of plan section, plus the **30 lines** of "What is still owed" those same plans
> > had paid off, and plan 67 moved into numeric order while the section was open. **What was lifted
> > out rather than dropped:** the two question-ordering rules (plan 43's q1, plan 46's
> > dependency-first) and the four source-text-test rules, all now in "Standing lessons", because
> > **eight PRDs cite them by plan number** and a compressed section cannot answer a citation; plan
> > 46's standing instruction about `favicon.png` on the day plan 47 step 5 is ticked, kept in its
> > own entry; and plan 38's one unanswered decision, the genre dialog's "Clear all" resetting the
> > mode. The preamble under "The plans with work left" went too — it held four stacked counts, each
> > stale, where the rule is to count the headings. **Its own check is one UNLETTERED line under
> > "Checks that are not gate lines"**, because `AB` and `AC` are already plans 70's and 71's — the
> > same finding that corrected this banner's letter sentence above, where taking AB here would have
> > been the third sitting to claim it. `prd/29` and `prd/34` are
> > **deleted** — but **"nothing having cited them" was FALSE, and the `prd/36` defect this sitting
> > says it avoided on purpose for seven PRDs was committed by accident for these two.** `prd/34`
> > was cited by path from **twelve live sites across five files** (`app/(tabs)/index.tsx`:620,
> > `src/components/AtLogoMark.tsx`:20, `src/theme/colors.ts`:290/326/332,
> > `__tests__/markRadius.test.ts`:64/73/138/165 and `CHECKS.md` ×4) and `prd/29` from
> > `CHECKS.md`:353. **REPAIRED 2026-11-23**, in the form plan 14's deletion established: every
> > citation now reads `plan 48` / `plan 43`, and each citing file carries the one line that makes a
> > q number resolvable — `git show 6e2c568:prd/34-one-mark-six-roundnesses.md` and
> > `git show 51a2384:prd/29-back-where-you-were.md`, each PRD's final revision. The plan 14 safety
> > condition was checked first and held: **all thirteen comments already restate what they rely
> > on**, so nothing's reasoning depended on the deleted file. **The dangling pointers at
> > `prd/2-public-share.md` — the same defect, which this file's "Standing lessons" and `prd/11`:312
> > both recorded as `public/robots.txt` alone — went in the same pass, and there were ELEVEN of
> > them, not one:** `app/s/[slug].tsx`, `ShareListDialog.tsx`, `src/domain/shareLink.ts`,
> > `sharedLibraryMapping.ts`, `SharedLibraryRepository.ts`, `ShareRepository.ts`,
> > `supabase/functions/shared-library/index.ts`, three `__tests__/` files and `public/robots.txt`.
> > **Then THIRTEEN, not eleven:** the check's own grep carried an `--include` list with no
> > `*.sql` in it, and two migrations (`20261015010000_shared_libraries.sql`,
> > `20261015020000_service_role_library_grants.sql`) cited it too — found 2026-11-23 while
> > re-running the check over every *tracked* file instead of a glob list. **So the check itself had
> > the defect it was written to catch, twice over. Any citation sweep from here greps
> > `git ls-files`, never an `--include` list.** Ten of the thirteen cited it only as provenance and now name `SPECS.md` §9, where plan 4's decisions actually
> > live; the two that cite its **Constraints section** and its **numbered criterion 5** carry
> > `git show 9978805:prd/2-public-share.md` as well, because §9 holds the decisions and not the
> > criteria. **THE LESSON, AND IT WAS LEARNED TWICE IN ONE SITTING: "nothing cites it" is a grep,
> > not a recollection — and so is "one file cites it".** Yesterday's commit asserted the first
> > without running one; this sitting then believed `robots.txt` was the only prd/2 site because
> > three documents said so, and **its own user-facing check is what caught that**, by returning ten
> > lines it was supposed to return none of.
> >
> > ✅ **THREE OF THE SEVEN DELETABLE PRDs ARE NOW RE-POINTED AND DELETED — `prd/11` (plan 21),
> > `prd/22` (plan 38) and `prd/25` (plan 39), on 2026-11-23**, 59 citations across 20 files. These
> > three were taken first for one reason: **no other PRD cites them**, so nothing a future sitting
> > builds from had to be edited. The plan-14 condition was checked site by site and held
> > everywhere. `SPECS.md` §1's citation of `prd/11` went in the same edit, which is what gate
> > line 35 said its deletion must do — **and that line named the wrong file**: it says
> > `CLAUDE.md` §1, but §1 moved to `SPECS.md` on 2026-11-08 and the line was never updated.
> >
> > **The counts this banner gave were wrong in the same direction as everything else in this
> > sitting:** it said `prd/25` was cited "from four" files — it was **six files, ten citations** —
> > and it did not mention that `prd/22` had **28** citations across six files, the largest of the
> > seven. Measured, not recalled, this time.
> >
> > 🚨 **FOUR ARE LEFT AND THEY ARE NOT INTERCHANGEABLE WITH THOSE THREE, which is a decision for
> > the user and not a judgment call for a session.** `prd/32`, `prd/38`, `prd/44` and `prd/54` are
> > each cited **by the PRD of a plan that is not finished**: `prd/33` (plan 47, steps 4–5 open)
> > cites `prd/32` **eleven** times, `prd/56` and `prd/55` (plans 70 and 69, signed and next in the
> > queue) cite `prd/54` **five** times between them, `prd/45` (plan 59) cites `prd/44`, and
> > `prd/41` (plan 55) plus `prd/15` — the standing §3(c) record that `CLAUDE.md` itself cites —
> > both cite `prd/38`. So deleting any of the four means **editing a document a later sitting is
> > about to build from**. That was put to the user rather than decided here, and
> > **ANSWERED 2026-11-23: LEAVE ALL FOUR until the plan whose PRD cites each one has landed.** The
> > standing rule still applies — it just applies later, and the reason is that a PRD about to be
> > built from is the worst document to churn. **Do not delete these on a tidy-up; each has a
> > named precondition:**
> >
> > | PRD | its plan | deletable once | because |
> > |---|---|---|---|
> > | `prd/44` | plan 58 (closed) | **plan 59 lands** | `prd/45` cites it ×1 |
> > | ~~`prd/54`~~ | plan 68 (closed) | ~~plans 69 AND 70 land~~ | **DELETED 2026-11-26** — condition met, citations re-pointed, both greps run |
> > | `prd/32` | plan 46 (closed) | **plan 47 lands** (steps 4–5 open) | `prd/33` cites it ×11 |
> > | `prd/38` | plan 52 (closed) | **plan 55 lands AND `prd/15` is re-pointed** | `prd/41` ×1, `prd/15` ×2 — and `prd/15` is the standing §3(c) record that `CLAUDE.md` cites, so it is not going away on its own |
> > | `prd/49` | plan 63 (all four steps built 2026-11-24, all four checks reported, `AG` passing 2026-11-25) | **plans 64 AND 66 land** | `prd/50` and `prd/52` both cite it, and both are next in the queue |
> > | `prd/26` | plan 40 (closed 2026-11-25, all four steps and all three checks) | **plan 42 lands** | `prd/28` cites it ×2 — and **45 citations across 19 files** when it does go (34 outside `build_plan.md` and `CHECKS.md`), measured 2026-11-25 over `git ls-files`, so that is not a tidy-up-sized sweep |
> >
> > **`prd/38` is the one that will not resolve by waiting**: `prd/15` is a permanent record, not a
> > plan's working document, so its two citations have to be re-pointed deliberately whenever
> > `prd/38` goes. The other three clear themselves as their citers land. **When one of those plans
> > lands, deleting its dependency's PRD is part of the same sitting** — that is what this table is
> > here to say.
> >
> > **"The gate is empty" still does not mean "every check has run."** The unlettered reading and
> > terminal checks under "Checks that are not gate lines" — plans 2, 7, 19, 25, 27, 29, 30c, 31,
> > 32, 33, 34, 35 step 2, 36 steps 4–5 — **were never surfaced in `CHECKS.md`**, so they were never
> > part of what the user reported on, and they are untouched. Several ask the reader to agree with a
> > document; none may be ticked on anyone's behalf.
> >
> > 🚨 **PLAN 70 STEP 0 ALSO LANDED 2026-11-23 — THE ARIA READING — AND ITS GATE FIRED.**
> > `docs/research/aria-state-attributes.md` corrects or qualifies **six of the nine claims**, two of
> > them in a way that decides what value the code emits, so **Q2 AND Q3 ARE RE-OPENED AND PLAN 70
> > STEPS 1–7 ARE BLOCKED** until they are re-answered. Every conclusion survives; **three of the
> > reasons do not** — cite **§8.6**, never "prohibited"; `aria-pressed: false` is not special; and
> > `aria-current="false"` as "legal noise" is **not** something ARIA 1.2 says. The two that decide a
> > value: **`aria-selected="false"` adds nothing on `option` or `tab`** (both carry an implicit
> > default of false, where `row` does not), and **`aria-checked` is *Required*, not Supported, on
> > `checkbox`/`radio`**. It also turned up a finding that is **a candidate, not a step**: `tablist`
> > appears **nowhere** in `app/` or `src/` while two sites declare `role="tab"`, which is a
> > MUST-level violation today, independent of any attribute. **BOTH WERE PUT TO THE USER AND
> > ANSWERED THE SAME DAY, so STEPS 1–7 ARE UNBLOCKED:** `selected` is emitted **only when true**
> > (over the recommendation — the `role="row"` hazard that makes it wrong one day is recorded in
> > `prd/56`, and no `row` exists in this repo today), and the **tablist finding is a round 39
> > candidate** with step 2 proceeding as signed. Plan 70's own section has the detail.
> >
> > **IT DOES NOT CHANGE WHAT "CONTINUE" MEANS.** That is still **PLAN 63**, then its step 1, the
> > user's `mal-monthly-sync` deploy — decided 2026-11-22 and not re-opened. **Do not re-ask this.**
> > *(**Steps 1–2 landed and passed 2026-11-24 — the top banner holds the current step.**)*
>
> > 🔧 **THE PROVENANCE POINTERS ARE REPAIRED — 2026-11-23, 20 BROKEN `git show` LINES ACROSS 19
> > FILES, AND EVERY POINTER IN THE REPO NOW RESOLVES.** This is the document-only work this file
> > owed and did not name. Two distinct faults, both measured with `git cat-file -e` over
> > `git ls-files` rather than recalled:
> >
> > **Thirteen were broken by the re-pointing sweeps themselves.** Deleting a PRD re-points its
> > citations by blanket substitution (`prd/11-forgot-password.md` → `plan 21`), and **the
> > substitution also rewrote the `git show` line that exists to keep the path reachable** — so
> > thirteen comments ended with `… 2bcecd9:plan 21` or `… 5cb3e21:plan 38`, which are not
> > paths. Eight plan-21 sites (`src/domain/appUrl.ts`, `recoveryLink.ts`,
> > `src/account/accountRepository.ts`, `app/reset-password.tsx`, `app/onboarding/account.tsx` and
> > three `__tests__/`) and five plan-38 sites (`src/domain/genreFilter.ts`, `genreSearch.ts`,
> > `scripts/capture/check-genre-mode.mjs`, two `__tests__/`). **The commit that fixed a dangling
> > pointer is what created thirteen more.**
> >
> > **Seven were an older and different error: the pointer `… 6c9bd9f:prd/2-public-share.md` never
> > resolved at all.** 6c9bd9f is the commit that **deleted** the file, so it has no `prd/` tree;
> > the convention every working pointer follows is **the last commit in which the file still
> > exists**, here **`9978805`** — 6c9bd9f's parent, same date, so "deleted 2026-10-16" stays true.
> > Cited from `build_plan.md` ×2, `public/robots.txt`, two migrations and two `__tests__/` files.
> > **So the Standing-lessons entry that records the robots.txt fix as *done* shipped a pointer that
> > had never been run** — and the two sittings that copied it into six more files did not run it
> > either.
> >
> > Comments and prose only: `npx tsc --noEmit` silent, **1,242 tests in 87 suites pass**. **The
> > standing rule out of it is in "Standing lessons": a sweep that re-points citations ends by
> > running every `git show` line it touched, over `git ls-files`.**
> >
> > ✅ **ITS CHECK PASSED 2026-11-25** — the sweep returned **twelve** `OK` and no `BROKEN`, and the
> > user read both named comments and reported them right. **The check's pinned expectation of
> > "seven" was wrong by then and is removed from `CHECKS.md`**: five pointers have been written
> > since 2026-11-23, this entry's own `c7f3f4d:build_plan.md` among them. **A count is the wrong
> > pass condition for a sweep whose population grows every time a PRD is deleted** — the condition
> > is the absence of `BROKEN`. Same defect class as the stale line number plan 63 step 4 repaired.
> > **It does NOT change what
> > "continue" means** — that is still plan 63, then its step 1, the user's deploy. *(step 1 then; **steps 1–2 landed and passed 2026-11-24 — the top banner holds the current step**)*
>
> > 🔧 **AND THE OTHER HALF OF IT, 2026-11-23: TWELVE CITATIONS NAMED A DELETED PRD WITH NO
> > POINTER AT ALL, AND THEY ARE RE-POINTED.** ✅ **ITS CHECK PASSED 2026-11-25** — the sweep
> > printed `done` and nothing else, **its mutation was re-run and printed 28** (so the empty result
> > is the skip list working, not a regex matching nothing), both named sites read **plan 8**, and
> > **the user accepted the skip-list judgement**: `build_plan.md` and `CHECKS.md` stay exempt and
> > get no pointers. **Re-running the mutation is the part worth keeping as a habit** — a bare
> > `done` is otherwise indistinguishable from a broken pipeline, which this very sweep was once
> > caught being. (Counted off the diff, not off this paragraph — it
> > was drafted saying eleven, because the draft forgot plan 4's own entry, which is the fifth PRD
> > in the table below.) This is the class the pointer check is blind to by
> > construction — it proves every pointer that *exists* resolves, and says nothing about a citation
> > that offers none. **The sweep is a different grep: every `prd/<n>-<name>.md` string in a tracked
> > file, against `ls prd/`.** Run for the first time, it found **five** deleted PRDs cited as live
> > paths, not the two the owed entry predicted:
> >
> > | PRD | sites | final revision |
> > |---|---|---|
> > | `prd/4-dev-oauth-origin.md` (plan 8) | 5 code/SQL/test + gate line 31 + plan 8's own entry | `dcb6998` |
> > | `prd/3-welcome-greeting.md` (plan 6) | `src/domain/displayName.ts`:1 | `03a7ee1` |
> > | `prd/1-recommendation-variety.md` (plan 1) | plan 1's finished entry | `7dfe7f3` |
> > | `prd/53-the-keys-that-deny-the-filters.md` (plan 67) | this banner + plan 67's entry | `d7f4397` |
> > | `prd/2-public-share.md` (plan 4) | plan 4's finished entry | `9978805` |
> >
> > **The five code sites were the MAL OAuth allowlist, and the plan-14 condition held at every
> > one** — `_shared/oauthOrigin.ts` restates both allowlist entries and the whole loopback
> > open-redirect argument, the migration restates why the column is nullable, and
> > `oauthOrigin.test.ts` restates the two rules its figures come from. Nothing's reasoning depended
> > on the deleted file.
> >
> > 🚨 **AND THE RE-POINT TURNED UP A NUMBER THIS FILE HAS WRONG IN FIVE PLACES: plan 8 shipped as
> > "plan 7".** `d65eada`'s message says "Plan 7's only step"; by `03a7ee1` the same work is "plan
> > 8" and that is what "The finished plans" records. So `oauthOrigin.test.ts` and
> > `20261014000000_oauth_return_origin.sql` said **plan 7**, `_shared/oauthOrigin.ts` and gate line
> > 31 said **plan 8**, and two Edge Functions named neither. All six now say **plan 8 and carry the
> > pointer**, each noting the renumber, because a reader who follows the pointer into `git log`
> > lands on a commit that says 7. **A `plan N` citation is only as good as the number, and a
> > renumbered plan makes every citation written before the renumber wrong.**
> >
> > **Plan 4's finished entry had a second defect in the same line:** it named `CLAUDE.md` §9 for
> > the share link's decisions. §9 moved to `SPECS.md` on 2026-11-08 — **the identical staleness
> > gate line 35 carried**, caught the same way, which is twice now that a §-reference outlived the
> > file it pointed into.
> >
> > **What is deliberately NOT re-pointed, so the next sweep does not re-open it:** this banner's
> > **historical round narrative** (lines naming `prd/34`, `prd/25`, `prd/22` as the document in
> > flight at the time) and `CHECKS.md`'s prose, which names deleted PRDs as *examples of the
> > defect*. Those are past-tense narrative about a document, not a path a reader would follow.
> > **The rule: a pointer belongs wherever the citation is a standing record — a source comment, or
> > a "finished plans" entry. Narrative prose about a deletion does not need one.**
>
> > ✅ **PLAN 52 IS CLOSED — steps 3, 4 and 5 all landed 2026-11-22, and CHECKS U AND Y BOTH PASSED
> > 2026-11-23. `prd/38` is kept all the same, because `prd/15` and `prd/41` cite it by path.** **The 59-vs-63 question was put to the
> > user 2026-11-22 and answered: PLAN 63 goes first, so "continue" MEANT PLAN 63 STEP 1** — the
> > decision was the *plan's* place in the queue, which still stands; the step number has since
> > moved, and the top banner is where it lives. **It is
> > the deploy — **the user's act**, `npx supabase functions deploy mal-monthly-sync --use-api
> > --yes` — and the plan's **order matters: deploy → check → migrate → check**, with the migration
> > also theirs. Taking it first is what unblocks **plan 64** and **plan 66's steps 2+**, all three
> > touching `mal-monthly-sync`; plan 59 keeps its place behind them. **Do not re-ask this.** Step 5 built the
> > dead-link notice: one handler that says the app's own sentence **and** refreshes
> > `useMalLinkStatus`, so the three MAL actions stop being offered, with a "Link again" action to
> > `/onboarding/account`. The symptom worth remembering is that **"Check for new seasons" used to
> > answer a dead link with "No new seasons found"** — the only one of the three that looked like
> > success.
> >
> > ✅ **PLAN 68 IS CLOSED — all four build steps landed 2026-11-23 and CHECK AA PASSED the same
> > day. `prd/54` was DELETED 2026-11-26 — the five source files that cited it by path were
> > re-pointed to `git show bd24110:prd/54-the-twins-that-carry-no-label.md` in the same commit, which is what
> > "kept all the same" had been standing in for.**
> > **CHECK AA IS THE FIRST DOUBLE-LETTER CHECK — A–Z are all spent, so the scheme from here is AA,
> > AB, AC.** Four of its five clauses are read in DevTools rather than seen, because the plan changed
> > nothing a sighted user looks at; clause 1 is the only behaviour, and it is the one worth
> > remembering — **pressing Space on the Detail synopsis used to scroll the page**, because
> > react-native-web activates on a spacebar only for a button-ish role and that control had none.
> >
> > **The build produced a finding about testing this repo that outlives plan 68: a source-text test
> > must strip comments before asserting anything.** All three of the new test's negative assertions
> > failed on their first run and **all three failed against a comment** — each edited site's own
> > comment explains why `accessibilityState` is not used there. The positive assertions take the same
> > treatment, or a prop could be documented and never rendered with the suite green. **Inside that, a
> > second one: the repo has mixed line endings** (`app/series/[id].tsx` is CRLF, `app/reconcile.tsx`
> > is LF) and a per-line `/\/\/.*$/` strips **nothing** on a CRLF file, so use `[^\r\n]*` over the
> > whole string. It worked on two files of three and the failure looked like a code defect.
> >
> > 🆕 **ROUND THIRTY-EIGHT RAN 2026-11-23, WROTE `prd/56`/PLAN 70 AND HAD IT SIGNED OFF THE SAME
> > DAY — so the file holds NO unsigned PRD again.** The user **picked which** of the two pooled
> > candidates it took (asked, answered, one sitting, one PRD — the standing shape), taking **the
> > props react-native-web drops**: twelve props across ten files, seven `accessibilityState` and
> > five `accessibilityHint`, all dead on web and all correct on native. **SEVEN steps as signed, up
> > from six provisional — the answers bought one new module, `src/a11y/webAria.ts` — **and then an
> > ADDENDUM the same day made it EIGHT, adding a STEP 0 that is a GATE: a cited ARIA reading into
> > `docs/research/`, because the role→attribute table every answer rests on was asserted and not
> > cited, and `tsc` cannot catch a wrong attribute. The parallel sitting that produced it also got
> > finding 6 wrong the other way — "nine roleless chips", missing `AppChip.tsx`:82's `button`
> > default — so the signed block, not that sitting, is the record for q1–q4.** No migration, no
> > deploy, nothing blocked on anyone. It does NOT change what "continue" means** — that is still
> > **plan 63**, then its step 1, the user's deploy, and the queue was not re-ordered. *(step 1 then; **steps 1–2 landed and passed 2026-11-24 — the top banner holds the current step**)* **PLAN 70 IS SIGNED AND
> > UNBUILT**, alongside plan 69.
> >
> > **All four questions went to the user and all four came back as recommended** — both halves in
> > scope, the untyped attributes reached through one small typed helper rather than the repo's first
> > `.d.ts`, `AppChip` branching three ways with its native state kept, and four shortened hint
> > clauses. **The sign-off's re-read falsified the PRD'S OWN FINDING 6 TWICE, and that is the part
> > worth carrying:** it claimed `AppChip` has ten call sites of which eight pass no role, leaving
> > "a focusable `div` with no role, on which no ARIA state attribute is valid at all." There are
> > **eleven**, and **`AppChip.tsx`:82 defaults `accessibilityRole` to `'button'`** — so **no site is
> > roleless**, every chip renders a real `<button>`, and the problem **inverts**: not "no role to
> > attach a state to" but a role that **forbids both** typed attributes, since a button's state
> > attribute is `aria-pressed`.
> >
> > **THE STANDING LESSON OUT OF THAT: a prop's value at a call site is not its value at the
> > element.** The roleless claim came from grepping eleven callers without reading the component's
> > own default. Finding 2 of the same PRD — the one that corrected the inherited pool entry — came
> > from the opposite discipline, reading what the element actually is. **Same sitting, both
> > disciplines, one of them wrong.**
> >
> > **And the finding that forced an exception to the plan's own constraint: `aria-pressed` and
> > `aria-current` are WEB-ONLY, not merely untyped.** A grep across all of
> > `node_modules/react-native/Libraries/`, `types/` and `types_generated/` returns **nothing** for
> > either — no declaration *and no runtime handling*. RN merges exactly five `aria-*` keys into
> > `accessibilityState` (`busy`, `checked`, `disabled`, `expanded`, `selected`) and these are not
> > among them, so **"one form both platforms read" does not exist at a toggle button**: `AppChip`
> > keeps `accessibilityState` as the nine button-role chips' only native channel and adds the web
> > attribute beside it, as a documented two-prop site. `WebSidebar`'s state prop is **deleted**
> > instead, because `useWebLayout.ts`:15-17 gates that component on `Platform.OS === 'web'` and it
> > never renders on native at all.
> >
> > 🆕 **ROUND THIRTY-SEVEN RAN 2026-11-22 AND WROTE `prd/54`/PLAN 68 AND `prd/55`/PLAN 69 in one
> > sitting on the user's instruction — and BOTH WERE SIGNED OFF 2026-11-23, the next day, so the
> > file holds NO unsigned PRD — round thirty-eight then wrote `prd/56`/plan 70 and that was signed
> > the same day too, so the claim survived the day it was written. Read the block above for the
> > current state. Four questions went to the user across the two, all four as
> > recommended; nine of the thirteen were settled by verification. **Both are buildable and neither
> > needs a migration or a deploy. "Neither shares a file with any other unbuilt plan" was true when
> > written and is not now** — plan 71 landed on plan 69's `EntryImageDialog.tsx` and
> > `src/domain/entryPreview.ts` and is ordered behind it.
> > **They do NOT change what "continue" means**: that is still plan 63, then its step 1, the
> > user's deploy, and the queue was not re-ordered for either of them. *(step 1 then; **steps 1–2 landed and passed 2026-11-24 — the top banner holds the current step**)* **PLAN 68 WAS THEN BUILT ON REQUEST,
> > 2026-11-23** — asked for by name, which is how plan 67 was taken too, and it did not re-order
> > anything either. **PLAN 69 IS SIGNED AND UNBUILT**, four steps, and it is the cheapest buildable
> > thing in this file.
> >
> > **What the two sign-offs changed, because neither was a rubber stamp:** plan 68's re-read
> > **falsified that PRD's own Scope claim** that the repo uses `accessibilityHint` nowhere — it uses
> > it at five sites, `accessibilityHint` is dropped on web exactly as `accessibilityState` is, and
> > that is what decided the action clause goes in the **label**; its label also changes form to the
> > array-join the repo settled on in `prd/19`, not the ternary the PRD pointed at. Plan 69's re-read
> > **collapsed q2 out of existence** (identity-keyed data is ready by construction, so re-opening
> > the same entry cannot re-fetch) and **changed step 1's signature** — `previewFor` returns the
> > preview, not a boolean. Round thirty-seven's full record and the pool it left for round
> > thirty-eight are further down this banner.
> >
> > **PLAN 48 IS COMPLETE in code and in documents and owes only CHECK X.** Step 6 landed
> > 2026-11-22 — the document corrections, and they came to
> > four: `DESIGN.md`:316's scale line gained `xs` 6, the Scale-First Rule's own token list gained
> > it too (it enumerates the scale and would otherwise name five of six), :318's one-off inventory
> > is now true **and says why it was false**, and the **Brand-Mark Shape Rule** sits beside the
> > Cover-Art Shape Rule with the hazard in its own paragraph — **the For-you card's
> > `radii.lg - 10` = 6 must stay that subtraction and never become `radii.xs`**, because folding
> > them changes no pixel and deletes a documented exception. `AtLogoMark.tsx`'s header was re-read
> > as this banner asked: **right about the radius** (plan 48's own step 4 had already rewritten that paragraph)
> > and **stale about two other things** — it named two of the seven sites and gave the drawn range
> > as 34–76, which plan 48 step 5 ended; both fixed.
> >
> > **STEP 7 IS ALL THAT IS LEFT OF PLAN 48, AND IT IS A QUESTION — put to the user 2026-11-22.**
> > Checks V and W between them looked at 76, 64 and 36 × 3, which is **five of the seven draw
> > sites**. What q7 (b) has never had looked at is the share page's **26px brand row** — the only
> > site `xs` exists for — and its **48px "isn't being shared" state**, the two a stranger sees,
> > plus a **short browser window**. **ASKED AND ANSWERED 2026-11-22: the user took the short
> > residual check, which became CHECK X in `CHECKS.md`.** **X PASSED 2026-11-23, which closed plan
> > 48 entire and deleted `prd/34`.**
> > Do not re-open V or W.
> >
> > **PLAN 48 WAS SIGNED OFF AND STEPS 4 AND 5 BOTH LANDED, all on 2026-11-21.** It was the **last
> > unsigned PRD in this file**, so "continue with the sign-offs" had nothing to take — and after
> > round thirty-six wrote **and signed** plan 67 on 2026-11-22, it has nothing to take again. Step 2's measurement (the login column, on the user's own dev server) is what
> > unblocked it, and the whole sitting is in `prd/34`'s `## SIGNED OFF 2026-11-21` block
> > (`git show 6e2c568:prd/34-one-mark-six-roundnesses.md`), that plan's section having been
> > compressed 2026-11-23. Four questions went to the user; q6 and q7 were settled by verification;
> > **the re-read forced an eighth the PRD did not contain** — the chosen bands clip *more* ink than
> > the old formula at the 26px site, which is why the radius scale now has `xs: 6`. **q3 came back
> > *unchanged* (76)**, so no mark got bigger and q5 is nearly moot.
> >
> > **CHECK V PASSED** (the corners, looked at on a screen) — and it settled the one clause only the
> > user could call, so **do not re-open the band question**: 8px does not read as too square at 64,
> > and `prd/34` q2 option (b) is not needed. **CHECK W PASSED 2026-11-22** — the header resize across the 900px
> > breakpoint, where **nothing moved**, which is the pass. So **V and W are both closed and neither may be
> > re-opened** — but that is a statement about V and W, **not** about q7 (b), which still has two
> > share-page sites and a short window un-looked-at: see the step-7 question at the top of this
> > banner. Step 6 is built.
> >
> > **ONE CONFIRMED DEFECT CAME OUT OF THE MEASUREMENT AND IS NOT IN ANY PLAN** — deliberately. The
> > **login screen is unusable below a 504px viewport today**: the column is 400px, it does not
> > scroll, and `MalAttribution` floats at `bottom: 24` **intercepting pointer events**, so at 503
> > and below the lowest control cannot be clicked. It is the **first entry** in "What is still
> > owed", which is also where the fix direction is (an attribution that participates in layout, or
> > a `ScrollView` — either raises the floor at a stroke, where a size choice only moves it). It is
> > **not** the unreproduced tab-bar entry below it; different screen, and this one is measured.
> >
> > **NOTHING HAS BEEN PUSHED SINCE 2026-11-21 — `git log
> > --oneline origin/master..HEAD | wc -l` says **79** unpushed, measured 2026-11-23 immediately
> > before the commit that carries this line — **so it is 80 counting that commit**. It read 74, then
> > 76, earlier the same day. **That arithmetic is written out because a
> > banner recording its own count is always one behind itself**, which is half of why this number has
> > drifted twice. **RUN THE COMMAND; DO NOT TRUST THIS NUMBER, INCLUDING THIS ONE** — the figure here has
> > now been caught drifting twice. It read 66 "measured" on 2026-11-22 when 67 was the arithmetic
> > maximum, and 58 earlier that day. The only reliable figure is the one you just ran. ASK BEFORE
> > PUSHING**; the old blanket permission was spent on a backlog that no longer exists. The tree
> > is clean. **Count it, do not carry this number forward** — the running tally in this banner
> > had drifted by one before it was measured, which is what a hand-incremented count does.
>
> **Round thirty ran on 2026-11-19 and wrote `prd/46`/plan 60** — the narrow `mal-discover`
> validation plan, **signed off 2026-11-20 and buildable, five steps, nothing in it blocked on
> anyone**. **Plan 52 steps 2 and 3 were then built, 2026-11-20 and 2026-11-22, and both ride check U** —
> step 3 added a free clause to it (press Deny on MAL and read a sentence). **Steps 4 and 5 are what
> is left of that plan.** ~~"continue" means
> plan 52 step 3~~ — **built 2026-11-22; the banner above points at step 4 now.** **Plan 63 is buildable but
> does NOT jump the queue**: 52 keeps the front because an account can become unreachable, which
> outranks a feature that has never worked. Where 63 sits against plan 59 is the user's to say — both
> are buildable, 59 was already next, and 63's step 1 is one file plus a deploy.
>
> **ROUND THIRTY-TWO RAN 2026-11-20 and wrote `prd/49-the-season-that-cannot-be-written.md`
> (plan 63), brought by the round** — the inherited pool was empty, so it had nothing else to
> offer. **SIGNED OFF the same day, all eight as recommended plus a ninth the re-read produced: it
> is buildable, four steps, and the ORDER MATTERS — deploy → check → migrate → check.** The deploy
> and the migration are both the user's. **The round found
> three defects in `mal-monthly-sync` and the user picked one**; the other two are recorded as
> round thirty-three's candidates in "The candidates for round thirty-six" below, with their
> reading already paid for — the first round in several to inherit a non-empty pool.
>
> **ROUND THIRTY-THREE RAN 2026-11-20 and wrote `prd/50-the-sweep-that-cannot-say-it-failed.md`
> (plan 64)** — the first round in several carried by an **inherited** candidate, though it still
> brought its own to have a choice to offer (the 60-second library poll, now carried forward).
> **SIGNED OFF the same day, all eight as recommended — and the re-read produced FIVE findings, two
> of which changed the response shape (the counts are THREE integers, not two).** Buildable, three
> steps, one deploy the user runs, **and it goes AFTER plan 63** — same function, and 63 changes the
> signature step 1 rebases on. **The writing found that the repo had already decided
> three of the things the PRD was expected to decide**, and that **one sentence of the inherited
> entry was wrong** — see plan 64's section.
>
> **ROUND THIRTY-FOUR RAN 2026-11-20 and wrote `prd/51-the-poll-the-design-comment-denies.md`
> (plan 65)** — the inherited 60-second library poll. **SIGNED OFF the same day: only TWO of the
> eight questions went to the user (q1 included was settled by verification), both came back as
> recommended, and reading them together COLLAPSED the plan from two steps to ONE and deleted the
> `exact: true` step 1 was going to add.** Buildable, one step, one file plus a test, no migration,
> no deploy, and it shares no file with any other unbuilt plan. The round swept for a candidate
> of its own so there would be a choice and **found nothing new**: the best thing it turned up
> (`mal_oauth_sessions`/`mal_session_handoffs` never pruned) is already `prd/48`/plan 62, which is the
> banner's own warning about inherited entries working in reverse — check before you offer, not only
> before you design. So the choice offered was two, and the user picked the poll over the budget
> cluster on the ground that the cluster's file is rebased twice (by plans 63 and 64) before it could
> build. **The writing found the defect is LARGER than the entry said**: the invalidation is a
> **prefix match**, so each tick hits **five** queries rather than one, and `staleTime: Infinity` is
> therefore dead for the whole `['library', userId]` subtree — not merely bypassed once a minute. See
> plan 65's section. **Two sweeps cleared and not to be re-run:** every one of the 11 tables has RLS
> enabled, and the `[plan36 probe]`/`[plan37 probe]` lines in shipped code are deliberate and gated
> on checks the user owes, not leftovers.
>
> **ROUND THIRTY-FIVE RAN 2026-11-21 and wrote `prd/52-the-sweep-with-no-budget-and-no-isolation.md`
> (plan 66)** — the last candidate in the pool, written with no alternative offered because there was
> none. **SIGNED OFF the same day: two of the eight went to the user, both as recommended — and the
> re-read corrected one of the PRD's OWN recommended numbers (a 240 s cron budget that only holds on
> a paid plan; 120 s for both now), found the plan touches NO migration at all, and turned q1 from a
> blocker into step 1.** Five steps. **The entry said to expect a split and no split was needed** —
> "blocked on the user" meant a user-run check, which is how every step here ends. It also framed the
> 150 s idle timeout as the ceiling, which is right for the button and **irrelevant for the cron**,
> so the unset `net.http_post` timeout is an **observability** defect rather than a termination one.
> **The finding that reframes it, and it is now step 1:** the migration that created the live schedule
> ships placeholders that cannot work, so either the row was hand-edited or **the monthly sweep has
> never fired** — which would be the second consecutive round to find an independent reason the
> monthly sync has never worked end to end.
>
> > ✅ **`docs/research/pg-net-http-post.md` LANDED 2026-11-21, with its row in that directory's
> > index — nothing is owed from the sitting.** It **confirmed** the observability framing and
> > **corrected two things in the already-signed plan**, both now folded into `prd/52`: step 1's
> > second query named a **`status` column that does not exist** (the table has `status_code`,
> > `timed_out`, `error_msg`), and the 6-hour TTL is **far weaker than it sounds** — `pg_net.ttl` is
> > applied by pg_net's own worker *only while that worker has work*, and this project's worker is
> > idle all month, so **the row from the last run may well still be there.** That makes step 1's
> > second query **diagnostic**: `timed_out = true` with the timeout named in `error_msg` is the
> > signature of a job that fired and worked (any real sweep exceeds the **5 s** default), while a
> > DNS/connect failure is the signature of the placeholder URL — **one row settles q1 on its own.**
> > The default is **5000 ms**, read from the `CREATE FUNCTION` statement at `v0.20.4`, and
> > **three first-party sources give three different numbers** (pg_net's README says 1000,
> > Supabase's docs page says 2000 and is seventeen days *newer* than the upstream fix, the SQL file
> > says 5000) — both prose sources erring toward making the timeout look *tighter* than it is.
> > Step 4 gained one line from this: pass `timeout_milliseconds` explicitly, above the budget, for
> > observability only.
>
> **ROUND THIRTY-SEVEN RAN 2026-11-22 AND WROTE *BOTH* OF ITS INHERITED CANDIDATES IN ONE SITTING** —
> `prd/54-the-twins-that-carry-no-label.md` (**plan 68**) and
> `prd/55` (deleted — see the citation key) (**plan 69**), on the user's instruction ("do the 2 prds
> that are left"), the way round thirty-one wrote plans 61 and 62. **So nothing was put up for a
> choice and nothing new was brought in** — the second time that has happened, and both times because
> the user asked for it rather than because a round ran out of options.
>
> ~~**BOTH ARE UNSIGNED. They are the only unsigned PRDs in this file**~~ — **BOTH SIGNED OFF
> 2026-11-23, the next day, in one sitting.** Four of the thirteen questions went to the user, **all
> four as recommended**, and the other nine were settled by verification before asking. **"continue"
> still means PLAN 63** — then its step 1, the user's deploy, decided 2026-11-22 and not re-opened
> by this round or by its sign-offs. *(step 1 then; **steps 1–2 landed and passed 2026-11-24 — the top banner holds the current step**)* Both are small, both are self-contained, and **neither shares a file with
> any other unbuilt plan**, so they can be built in any order relative to each other and to everything
> else. Each plan's own section holds its sign-off; the per-question record is at the foot of its PRD.
>
> **Neither sign-off was a rubber stamp, and the two findings worth carrying are:**
>
> - **Plan 68's PRD was wrong in its own Scope section.** It excluded `accessibilityHint` on the
>   ground that "the repo uses it nowhere"; the repo uses it at **five** sites, which between them
>   describe a division of labour the PRD had not noticed — facts in the label, action in the hint.
>   The exclusion survived on a **better** reason: `accessibilityHint` is absent from the same
>   react-native-web allowlist, so it is dropped on web too, and the action therefore has to go in the
>   label. **That is the second false repo-wide prop claim in two days, both from grepping for one
>   prop and generalising — grep for each prop you name.**
> - **Plan 69's two answers, read together, deleted one of its own questions.** q2 asked whether
>   re-opening the same entry re-fetches; with data keyed by `malId` it is ready by construction, so
>   there is no state from which a re-fetch could be chosen. The same reading changed step 1's
>   signature: `previewFor` hands back the preview, because a boolean would not have earned a module.
>
> **Each entry was right and each was wrong, and the two corrections are worth carrying:**
>
> - **The a11y entry told a round to read the `validateDOMNesting` hazard first. It was read, and it
>   clears outright** — React warns for a `<button>` child only on `buttonTagInScope`, so the rule is
>   **button inside button** and neither of plan 68's two subtrees holds one. **But the sitting found
>   something larger than the entry's two holes:** `accessibilityState` is **not** in
>   react-native-web's forwarded-prop allowlist, so **all ten** of the repo's sites that write it emit
>   nothing on web, and `aria-expanded` is the only form both platforms read. That is why plan 68's q1
>   asks whether it touches two files or four. The keyboard consequence is also worse than the entry
>   said: with no role, **Space scrolls the page** instead of doing nothing.
> - **The dialog entry named only the cover. The previous entry's *summary paragraph* is stale too**,
>   and the **same ordering paints "No summary available for this one." on the first open after
>   mount** — a confident claim about a show whose summary has not been requested. That second paint is
>   what rules out `useLayoutEffect` and clear-on-dismiss, both of which fix the entry's defect and
>   leave this one standing.
>
> **The pool is non-empty again: each PRD left one candidate behind it**, both under "The candidates
> for round THIRTY-EIGHT" below with their reading paid for — the seven `checked`/`selected` sites
> (where `role="checkbox"` survives on web and the state does not, which is invalid rather than merely
> absent), and a failed entry-preview fetch being indistinguishable from "MAL has no summary". **Four
> more classes were cleared and are listed there; do not re-run them.**
>
> **ROUND THIRTY-SIX RAN 2026-11-22 AND WROTE `prd/53-the-keys-that-deny-the-filters.md`
> (plan 67 — the file is **deleted**, the plan having closed the same day; it is one line in "The
> finished plans", it resolves with
> `git show d7f4397:prd/53-the-keys-that-deny-the-filters.md`, and the rest is in `git log`)** — the first round to start with an **empty** pool, so it had nothing to inherit and
> swept `app/` and `src/components/` as this banner directed before it had anything to offer. **It
> found TWO candidates, put both up, and the user picked the share page's index keys over the two
> unlabelled `Pressable`s.** **SIGNED OFF THE SAME DAY** — two of the eight to the user,
> both as recommended, but **q2’s answer was an option the PRD did not contain** (stamp the position
> the response gave, in `toSharedLibrary`) and **two of q2’s four were WITHDRAWN because a composite
> key can omit a row**. q1 (the `SPECS.md` §9 amendment) came back **no**, so the payload is
> untouched. **ONE step, two files plus a test, no migration, no deploy — and it was built and
> checked the same day, so none of that is owed any more.** **The round killed three of its own claims** before writing: only
> **one** index key exists in the repo (eleven of twelve lists key by uuid or MAL id),
> `EntryImageDialog` is **not** a second recycling site, and index keys are **cheaper** not dearer,
> so the cost here is correctness only. It also found that `expo-image`'s `@platform` tags on
> `recyclingKey` are **wrong for 57.0.2** — web honours it, which is the platform that matters for a
> shared URL. **That last finding stopped being load-bearing at sign-off**: q2's answer touches no
> image code, so it and the `recyclingKey` reading are now the **diagnosis** of what a viewer sees
> and nothing rests on them (which is why success criterion 2 had to be rewritten). Six more sweeps
> cleared, **and they are listed under "The candidates for round THIRTY-SEVEN" below**, having been
> moved there out of plan 67's section when it closed.
>
> ✅ **PLAN 67 IS CLOSED — written, signed, built AND checked on 2026-11-22. CHECK Z PASSED the
> same day, so the plan owes nothing, its section is gone and `prd/53` is deleted; it is one line
> in "The finished plans" now. Z may not be re-opened.** Its one step landed
> 2026-11-22. `sharedLibraryMapping.ts` stamps each row with its
> position in the response, `app/s/[slug].tsx` keys on that instead of on an index into the
> filtered array, and five tests hold both ends. **The build pinned one thing the sign-off had left
> unpinned, and it is the one that matters:** a source-text test now requires
> `supabase/functions/shared-library/index.ts` to keep its `.order('title')`, because the stamped
> position is an identity *only* while the server’s order is deterministic, nothing client-side can
> enforce that, and removing it would break no other test in the repo.
> **The queue was not re-ordered to do this** — the user asked for plan 67 by name, and their
> 2026-11-22 decision that **plan 63 goes first still stands**, so “continue” still means plan 63
> step 1 (their deploy).
>
> **THE POOL IS NO LONGER EMPTY — round thirty-six left TWO candidates with their reading already
> paid for**, both now under "The candidates for round THIRTY-SEVEN" below (they were moved there
> when plan 67 closed and its section went): the **two tap targets whose twins are labelled**
> (`series/[id].tsx`:367, `series/preview.tsx`:361 — the round's losing candidate, already narrowed
> once by verification, with one `validateDOMNesting` hazard named) and **`EntryImageDialog`'s
> one-frame stale cover** (a different mechanism from plan 67's, deliberately out of its scope). **So
> a cleared session told to write a PRD runs ROUND THIRTY-SEVEN and has two options to offer** —
> ~~sweep for a third only if a choice of two is not enough.~~ **BOTH WERE TAKEN 2026-11-22 in one
> sitting, so this paragraph is spent: round thirty-seven is done and the pool it describes is empty.
> Its successor pool is "The candidates for round THIRTY-EIGHT".** Do not sweep `app/` or `src/components/`
> for the already-cleared classes listed with those candidates, do not widen the gated ONA/OVA entry,
> and do not re-offer the twice-declined CORS note. **"Nothing to write" remains a legitimate outcome
> of a round** — round thirty-six did not need it, but it has still never been recorded.
>
> **ROUND THIRTY-ONE RAN 2026-11-20 AND WROTE BOTH ITS CANDIDATES IN ONE SITTING** — the user
> suspended the one-per-sitting rule a second time, in those words ("Both, in one sitting"), after
> being shown the count of what was left. They are
> `prd/47-the-cache-anyone-can-write.md` (**plan 61**, the inherited candidate) and
> `prd/48` (deleted — see the citation key) (**plan 62**, brought by the round). **BOTH WERE
> SIGNED OFF THE SAME DAY**, each with its q1 asked alone — plan 61 seven of eight as recommended
> with **q5 CHANGED**, plan 62 all eight as recommended. **Both are buildable and nothing in either
> is blocked on anyone.** **The rule has reverted: one PRD per sitting, the user
> picks, asking restored.** What each round found is in its own PRD and in its paragraph below.
> **The inherited pool is now empty** — the `api_cache` entry became plan 61, and the
> `NaN`/`Infinity` fix note found a home in plan 61 step 4, which touches exactly those two files.
>
> **THE QUEUE IS SIGNED. On 2026-11-18 the user said "sign off all", and eleven of the twelve
> waiting sign-offs were taken in one sitting** — plans 40, 41, 42, 44, 45, 49, 50, 51, 52, 53 and
> 54. **Only plan 48 was left unsigned of that twelve**, and only because its q1 was answered *yes* and the
> measurement it commits to needs the user's dev server. **That measurement was taken 2026-11-21 and
> plan 48 was signed the same sitting, so the twelve are now twelve.** **So this file now holds more
> buildable work than it has at any point in its history, and almost none of it is blocked on a
> decision.**
>
> **How that sitting was run, because the method is the reusable part.** The user chose
> *"verify, then ask only the real ones"* over putting all ~84 questions up: each PRD's load-bearing
> claims were checked against the repo first, the recommendation was recorded as the answer wherever
> verification confirmed the premise, and **only three classes of question went to the user** — the
> ones `build_plan.md` had already flagged as genuine decisions, the ones where verification
> contradicted the PRD, and the ones where two answers interacted. **Nine questions were asked in
> all.** The safeguard is the verification, not the asking — which is the lesson plan 47 had just
> paid for.
>
> ~~**"continue"** → **plan 52 step 1**~~ — **step 1 (the sign-off) and step 2 (the resolution fallback) are both DONE, 2026-11-18 and 2026-11-20; "continue" means step 3 now.** The resolution fallback. It jumped the queue on 2026-11-18
> on a measured fact: MAL documents a **one-month** refresh-token lifetime, so the dead-token path
> that deletes a `mal_accounts` row is reached by **any account away from the app for a month**, and
> `createUser` then fails with a hard 422 rather than returning the existing user. It is the only
> plan in the set where an account can become unreachable. One step, its own check, stop.
> **Plan 47 steps 4 and 5 are still owed** (the test, then the user's look at the launcher) and are
> small; say *"finish 47"* to take those instead.
> ## ⚠️ THE STANDING "ONE PRD PER SITTING" RULE IS SUSPENDED FOR THE NEXT SITTING, BY THE USER, 2026-11-19
>
> **"write all the prds"** (or "continue to another prd", or "continue" with nothing else owed) →
> **write BOTH of the two below, in one sitting, without putting candidates up for a choice.** The
> user asked for this in those words on 2026-11-19, having first been told why the rule exists; they
> reaffirmed it. **Do not run round twenty-eight's asking. Do not bring a new candidate.** The
> choosing step is the thing being skipped, and only that step.
>
> **BOTH ARE WRITTEN, 2026-11-19, AND THE RULE HAS REVERTED. This whole block is history —
> "write all the prds" is spent.** They are
> `prd/42-the-half-watched-show-that-votes-like-a-finished-one.md` (**plan 56**, signed off the same
> day) and `prd/43-two-icon-slots-pointing-at-the-wrong-file.md` (**plan 57**, signed off 2026-11-19). Each one's
> findings are in its own file and in its paragraph below.
> **From here: one PRD per sitting, the user picks, and the asking is restored** — but **the carried
> buildable list is now EMPTY.** All three entries were taken (the preference signal by 42, the
> monochrome placeholder and `favicon.png` folded into 43), and the only thing left on it is the
> ONA/OVA mapping, which **remains gated** on a count plan 54 has not produced. **So the next round
> brings its own candidate or has nothing to ask about** — the position round twenty-six was in, and
> eight of the last ten rounds have been carried that way regardless.
>
> **The two, and the second is a deliberate fold the user chose over three separate files:**
>
> 1. ~~**A second preference signal, derived from our own marks**~~ — **WRITTEN 2026-11-19 as
>    `prd/42`, plan 56.** `prd/31` q3 option (c), the one already said yes to. **Four of the
>    entry's claims did not survive the verification and one of them inverted the design** — see
>    plan 56's section for the short form.
> 2. ~~**One icon-assets PRD covering BOTH** the monochrome placeholder (`prd/33` Q9) **and**
>    `favicon.png`, the duplicate copy (`prd/33` q6)~~ — **WRITTEN 2026-11-19 as `prd/43`, plan 57**,
>    the fold the user asked for. **The verification produced a fourth option Q9 never listed and
>    killed its option (c) as stated** — see plan 57's section.
>
> **What is NOT in scope for that sitting:** the **ONA/OVA/special mapping**, which is gated on a
> count plan 54 has not produced and must not be written before that number exists.
>
> **WHAT THE SUSPENSION DOES NOT SUSPEND — read this before writing either file.** The asking was
> never only a courtesy: **the choosing is when an entry's errors surface**, and the entries below
> have been wrong or incomplete on close reading for **eight rounds running**. Round twenty-seven
> alone corrected two of them *and* found two false claims in its own freshly-written PRD.
> **So: verify every load-bearing claim in an entry against the repo BEFORE designing from it, and
> record what the verification found in the PRD.** That is the safeguard. Dropping it because the
> asking is dropped is the one way this sitting fails.
>
> **Three things already paid for, which that sitting must not re-derive:**
> - **The monochrome finding is measured and recorded**, and its **three options are already written
>   out in `prd/33` Q9** (leave it; drop `monochromeImage` from `app.json`; cut a real monochrome
>   from the AT lockup). What a PRD adds is **which**, and what a one-colour reduction of this
>   artwork should depict — not the finding again.
> - **The favicon count in the entry below is stale and is corrected there**: `icon.png` and
>   `favicon.png` are byte-identical at **4,489,518 bytes**, `android-icon-foreground.png` is down to
>   **105,173** since plan 47, `splash-icon.png` is gone. **Two copies remain, not three.** `expo
>   export` converts the favicon to a **14,510-byte** `.ico`, so the cost is **repository bytes
>   only**.
> - **MAL's `list_status.score` is explicitly OUT of the preference-signal PRD and a session may not
>   revisit it.** The user declined it as a new §3(c) category; reopening goes back to them and into
>   `prd/15`'s inventory first. The signal comes from `drop_reason`, `WONT_WATCH` marks and how far
>   the user got — all content generated in this app, so **guardrail #6 does not reach any of it**.
>
> **After both are written, the rule reverts**: one PRD per sitting, user picks, asking restored.
>
> **Round twenty-seven ran 2026-11-18 and brought its own candidate — the eighth time in nine
> rounds.** It is `prd/41-the-export-that-says-nothing-happened.md` and **plan 55**, **signed off
> the same day**; what the round found is in that file and in its paragraph below.
> **Still true and still the expectation:** eight of the last ten rounds were carried by a
> candidate the round brought rather than inherited, so reading for a new one is not a fallback —
> and the three sweeps already paid for (`api_cache` fields, the persisted-cache version,
> accessibility labels on every `IconButton`) are recorded as **cleared** below rather than left to
> re-run.
> **One standing instruction survives the sign-off sitting unchanged: one PRD per sitting, and the
> user picks which.** Put the candidates up with `AskUserQuestion` rather than choosing — that is
> how the last eight were chosen, and the choosing is also when an entry's errors surface.
> **Two of the last five PRDs are documentation-accuracy plans** (50, 51), which is worth noticing
> before a third: the reading keeps finding them because `CLAUDE.md` and `SPECS.md` are large and
> load-bearing, not because they are the most valuable thing left. **Plan 52 is the counter-example
> worth copying** — it starts from a guardrail sentence too, but the sentence is false *and* the code
> behind it can cost someone their account, so it is a defect plan rather than a wording one.
> **"continue with the sign-offs"** → **THERE ARE NONE LEFT AGAIN, as of 2026-11-23.** ~~THERE ARE
> TWO, as of 2026-11-22: PLANS 68 AND 69.~~ Round thirty-seven wrote both PRDs on 2026-11-22 and
> **both were signed the next day**, so every PRD in this file is signed once more and the whole
> backlog is buildable work plus the user's checks. Four questions went to the user across the two,
> all four as recommended, and nine of the thirteen were settled by verification. ~~THERE ARE NONE LEFT AGAIN, as of 2026-11-22.~~ Plan 67
> (`prd/53`) was written and signed the same day, so every PRD in this file was signed once more and
> the whole backlog was buildable work plus the user’s checks — true until this round. ~~THERE ARE NONE LEFT, as of 2026-11-21.~~ Plan 48 (`prd/34`)
> was the last, and it was **signed off 2026-11-21** once step 2's measurement was taken the same
> day — four questions to the user, q6/q7 settled by verification, and an **eighth the re-read
> forced** (the chosen bands clip more ink than today at the 26px site, so the radius scale gains
> `xs: 6`). **Every PRD in this file is now signed**, and the whole backlog is buildable work plus
> the user's checks. The measurement also produced a defect that outlives plan 48 — the login screen
> is unusable below a 504px viewport **today** — which is in "What is still owed", not in any plan.
> **Plan 63 was signed off 2026-11-20, the day it was written** — its q1 came back
> `is_nullable = NO` / no default, so there is no drift and the symptom is the one the PRD
> describes; all eight answered as recommended, plus a ninth the re-read produced, and **q5's option
> (b) had to be withdrawn because it passes on the broken file.** **Plans 61 and 62 were both signed
> off 2026-11-20, the day they were written** — see below. **Plan 60 was signed off
> 2026-11-20**, the day after it was written, eight of nine as recommended; **q5 is the exception
> and it is the one a builder must not undo** — the user took the looser offset bound after being
> shown the PRD's reason for rejecting the tighter one was false, so re-deriving that fact is not
> licence to add the check. Its answers and the four things the re-read found are in `prd/46`'s
> own `## SIGNED OFF 2026-11-20` block and in plan 60's section. **Plan 59 was signed off 2026-11-19, the day it
> was written, all nine as recommended**: q1 (a) the rejection is in scope, asked alone; q2 (a) the
> existing notice slot; q3 (a) only a requested failure speaks; q4a (a) mapped cause plus a standing
> clause; q4b (a) no Account escape; q5 (a); q6 (a); q7 (a) the fold comes in; q8 (a); q9 (a). Its
> answers and **the three things the re-read of the answers found** are in `prd/45`'s own
> `## SIGNED OFF` block and in plan 59's section — **and the first of the three is the one a builder
> cannot skip**: the header's spinner keys on `recomputeMessage !== null`, so writing the failure
> sentence into that variable (which is what q2(a) says on its face) leaves a spinner where the
> refresh button belongs and re-creates the symptom the plan exists to remove. The failure line gets
> its **own** state in the shared slot. **"continue" still means plan 52 step 1** — the account
> lockout outranks it — but plan 59 is buildable from step 1 the moment 52 is done, and nothing in
> it is blocked on anyone. **Plan 58 was signed off 2026-11-19, the day it
> was written**: q1 **(b)**, say it before you leave; q2 no success confirmation; q3 the Library's
> sentence verbatim; **q4 CHANGED**; q5 a source scan with a **two**-entry allowlist; q6 nothing
> outside the code. Its answers and the three things the sign-off's measurement found are in
> `prd/44`'s own `## SIGNED OFF` block, and **two of them a builder must carry**: the confirm dialog
> is rendered inside the main return, so it **unmounts with the screen** the instant the optimistic
> delete lands — the in-flight hold is the mechanism, not a safety net, and a naive await would have
> shown "This show isn't in your library." mid-flight. And **`app/` has three bare swallows, not
> two**: `onboarding/privacy.tsx`:79 is the third and is reasoned, so the test's allowlist has two
> entries. **The step-2 check needs the network turned off.** **Plan 57 was signed off 2026-11-19**, the day
> after it was written, all seven as recommended: **q1 (d)**, cut the A alone by script, and **q4
> (a)**, point `web.favicon` at `icon.png` and delete the 4.5 MB copy. Its answers, the three things
> the sign-off's own measurement found and **the build order they create** are in `prd/43`'s own
> `## SIGNED OFF` block. **The one thing a builder must carry out of it: the largest component's
> pixel count is resampler-dependent** (11,692 here against the writing sitting's 11,685, with the
> bbox and the 7.60% ink identical), so step 4 asserts ink coverage and centroid **within a band**,
> never a count and never a hash — and **step 2 (the favicon) is independent and can land first and
> alone**, while steps 3–5 sit behind plan 47 step 4. Plan 56 was **signed off 2026-11-19, the day it
> was written**, every question as recommended — its answers and the two findings the re-read produced are in `prd/42`'s
> own `## SIGNED OFF` block. Plan 55 was **signed off 2026-11-18** — its q1
> read landed (`docs/research/supabase-edge-function-limits.md`) and every question is answered in
> that PRD's own `## SIGNED OFF` block, which is where to read them.
> ~~**Plan 48's** q1 is answered *yes* but the measurement needs the user's dev server.~~
> **DONE 2026-11-21: the measurement was taken and the plan was signed the same sitting.** The
> column is **400px** and the login screen stops working below a **504px** viewport, measured at six
> heights. q5 was read rather than taken, as this paragraph asked, and came back (a) — but
> **q3 came back *unchanged*, so q5 is nearly moot**: the largest draw stays 76, which is ~7.4% of
> the area that produced the damping decision rather than the 30% its recommendation argued from.
> **The ordering lesson held and is worth keeping**: criterion 1 never depended on q1, and criterion
> 4 could not be stated as a number without it.
>
> ### What the 2026-11-18 sitting changed in the plans themselves
>
> Five of the eleven did not come out the way they went in. **Read this before building any of
> them, because in each case the PRD's own text still argues for the answer that was not taken.**
>
> - **49's q1 reversed its q2.** The re-read of MAL's privacy policy found that §11's three numbers
>   are **verifiable-parental-consent lines, not floor ages** — §11 sets no minimum age at all — so
>   "I am 16 or older" would have been *stricter than MAL's own policy*, not a mirror of it. The
>   answer is **(d): no age gate, recorded as a decision.** The page itself was unchanged.
> - **51's q1 confirmed the threat and found a second one.** Privileges **union**, so a later
>   table-level grant would expose the tokens — the plan is three steps with a cumulative test. And
>   **`REVOKE ALL ON <table>` also destroys the column grant**, so the obvious remedy for a bad
>   grant is itself a defect; any migration that revokes must re-issue the column grant in the same
>   migration.
> - **52's q1 settled the fork onto the expensive branch** — hard 422, existing user not returned —
>   and the one-month token lifetime moved the whole plan to the front of the queue.
> - **41's q3 changed outright** because 44 lands first and removes the truncation its fix existed
>   to cure. Plan 41 is now purely a type-scale change.
> - **50 grew a site.** Reading `SPECS.md` §1 for q5 turned up a Class C comment the census missed
>   (`malLinkRepository.web.ts`:33-34 describes an HTML handoff the code calls "deliberately not
>   HTML"), so Class C is **7 sites, not 6**. The census grepped for citations; this one is prose.
>
> **And the ordering lesson got its fourth outing.** Four of the twelve put q1 alone and blocked the
> rest on it — three vendor reads and one measurement. Every one of those q1s changed something
> downstream: two reversed a later answer, one fixed the plan's shape, one is still pending. **A q1
> asked alone has now paid in four plans out of four.**
> **What `prd/33`'s sign-off taught, and it is the third ordering lesson in a row:** plan 46 said
> ask dependency-first across rounds; plan 47 found the dependency **inside its own seven**. q2(b)
> would have deleted the background layer outright and made q3 moot, so q3 was **held out of the
> round q2 went in** and asked only after q2 came back (a). **And the combination of two
> as-recommended answers produced a decision neither question contained** — q2(a) pads the
> foreground, q3(b) leaves flat colour behind it, and *how wide the pad is* was in neither. It was
> found by measuring `android-icon-monochrome.png` instead of quoting the PRD's own figures: the
> themed layer's content is **49dp of 108** where the safe zone permits **66dp**, so padding "into
> the safe zone" would have shipped the colour mark at **1.35×** the themed one — **item two on that
> PRD's own failure list, reached by taking every recommendation.** The lesson to carry: **after a
> multi-answer sign-off, re-read the answers together and measure what they imply, because an
> interaction is nobody's question.**
> **"continue the checks"** → `CHECKS.md`, where **Q, R and S are the first three unticked** and all
> three are browser-only, needing no device, no secret and no MAL account. **Plan 47 step 5 will add
> a fourth that is not** — it needs an uninstall, a `npx expo run:android` and a look at the
> launcher (q7, answered as the full look: drawer, home, recents, and the themed icon). **Two more
> checks now exist that test the deployed system rather than the repo**, both the user's, both in
> the SQL editor: plan 51 q7 (`select access_token from mal_accounts` as your own user — **a
> refusal is the pass**, and the three-row column-grant baseline must be visible first or an
> "expect 0" passes for the wrong reason) and plan 52 q7 (delete your own `mal_accounts` row, sign
> out, press "Continue with MyAnimeList" — it costs the MAL tokens, which re-linking restores).
> **Plan 52's is no longer hypothetical: it is written up as check U, added 2026-11-20 when step 2
> landed**, and it is the second of those two that now exists as a line rather than as a plan's
> intention. Unticked letters, in file order: **Q, R, S, T, U, Y, X**, then I, K, L, M, N, A, H — **Y is run inside U**, not after it.
>
> ~~**FIX THE TWO DEFECTS BELOW.**~~ **BOTH FIXED 2026-11-15, in two sittings, and neither needed a
> PRD** (`CLAUDE.md`: "A fix, or a step the plan already names, needs no PRD"). They owe **check Q**
> and **check R**, both the user's, both in "Checks that are not gate lines" and in `CHECKS.md`.
> Nothing else is owed from them, so **the instruction below resumes in full.**
>
> - ~~**The × loses the Library's filter, search and scroll.**~~ `routePathBelow` could only ever
>   return `null` — `useRootNavigationState()` is Expo Router's one-route `__root` slot, not the root
>   Stack — so the × had **never once** called `router.back()`, and "Back to recommended" had never
>   once been drawn. Plan 43's section has the full account; it owes **check Q**.
> - ~~**The selected Catch-up kind tab drew no label.**~~ `AppChip`'s container array now applies
>   `selected && activeFill` **after** the caller's `style`, symmetric with how the label array
>   already treats `labelStyle`, so a call site can no longer take the fill away and leave the label
>   wearing the foreground that fill was paired with — the user's choice of the four offered, over a
>   call-site ban and over the bare deletion. `recommend.tsx`'s `kindTab` lost its three fill and
>   hairline keys in the same commit, making a comment that already claimed shape-only true.
>   `__tests__/touchTargets.test.ts` pins both orderings in one test, beside the floor's;
>   **mutation-checked against each ordering turned round separately**, and each fails it alone. It
>   owes **check R**, whose last clause is the one that matters: the ordering move touches all eleven
>   chip sites.
>
> **Write the next PRD. One per sitting, from the candidates below — the user's standing
> instruction, given 2026-11-14 in those words: "set it so i could clear and then tell u
> to continue to another prd".** So a cleared session does **not** open a sign-off and does not go
> to `CHECKS.md`; it runs the next round of the asking, picks up the candidate the user names, and
> writes that PRD.
>
> **Do not pick the candidate yourself. Put them up with `AskUserQuestion` and let the user choose**
> — that is how the last seven PRDs were chosen, and the choosing is also when the entry's errors
> surface. **The findings below are already paid for: start the asking from them rather than
> re-deriving them**, and read the candidate closely enough to add one more.
>
> ~~**Twelve sign-offs are now waiting.**~~ ~~**ONE is, as of 2026-11-20: plan 48.**~~ ~~**NONE are,
> as of 2026-11-21**~~ ~~**TWO are, as of 2026-11-22 — plans 68 and 69**~~ ~~**NONE are, as of
> 2026-11-23: both were signed the day after they were written.**~~ ~~**ONE IS, AS OF 2026-11-25:
> PLAN 72.**~~ **TWO ARE, AS OF 2026-11-25 — PLANS 72 AND 73**, rounds thirty-nine and forty, both
> written in one sitting because the user asked for a second ("continue to another once youre done").
> **Plan 72** (`prd/58`) — seven questions, **q1 asked alone**, check `AJ`; read its findings 2, 3 and
> 5 before answering anything, two of which correct the pool entry it came from and one of which
> makes the plan smaller. **Plan 73** (`prd/59`) — seven questions, **q1 asked alone**, plus a
> **STEP 0 GATE** on two ARIA facts the existing reading does not settle, check `AK`; its entry was
> wrong in four places and q2 is unanswerable until step 0 lands. **Both are unbuilt and neither is
> signed.** **Everything below about the twelve
> stays historical** — plan 48 was signed the day its measurement was taken, and plans 55, 56, 57,
> 59 and 60 were each signed the day they were written or the day after (2026-11-18 through
> 2026-11-20). The other eleven were signed 2026-11-18 — plans 40, 41, 42, 44, 45, 49, 50, 51, 52,
> 53 and 54 — each one's answers recorded in its own PRD under a `## SIGNED OFF 2026-11-18` block at
> the top of the file, which is where to read them rather than here. **The per-PRD paragraphs below each count the queue as it stood the round they
> were written** — "the nine", "the ten", "the eleven", "the thirteen" — and **every one of those
> counts is now historical**: eleven of the twelve were signed on 2026-11-18. Read them as
> descriptions of the PRD they name, never as a current total. They need the user's answers, so a session that opens one
> and stops has delivered nothing — **open one only if the user asks for it.** If they do, prefer
> **44**: its question 1 is a two-way choice with a precedent attached, and its answer also decides
> plan 41's shape (`prd/30` q3) — so **44 before 41**. After that **42** or **45**; **45's question 3
> is the only one of the five that is a compliance decision** (guardrail #6 reaches one of its four
> options), so read it before answering rather than picking off the recommendations. **48 is the
> cheapest to open** — step 1 asks q1 alone, a yes/no on one measurement — and **its q5 is a second
> compliance-shaped question of a different kind**: not the agreement, but a decision `DESIGN.md` and
> `src/theme/colors.ts` both argue for in writing, which one of its three options contradicts.
> **49 is the one with a real external obligation in it**, and like 47 and 48 its step 1 asks q1
> alone — here a yes/no on re-reading MAL's privacy policy §11 and §14 before designing against them.
> **Its q2 is the one recommendation in any of the nine that should be read rather than taken**: the
> research file says in as many words that whether this app wants an age gate at all is the user's
> question and not a wording fix, and "no gate, recorded as a decision" is a live option.
> **50 is the cheapest of the ten to open and the only one that touches no behaviour at all** —
> its q1 picks which of three measured classes of stale comment is in scope and asks nothing else,
> and its own criterion 6 is zero behaviour change. Two things in it are decisions rather than
> recommendations to take: **q5 cannot be answered without reading `SPECS.md` §1 in the sitting**
> (two comments cite a "plan doc open question" that may be nowhere, and the alternative — writing
> new spec text to justify a comment — is backwards), and **q2's rule is the plan's durable
> deliverable**, since no test can reach a false present-tense claim about a deleted architecture.
> **51 is the one of the ten that touches a security boundary, and its q1 is a vendor read** — the
> whole threat model rests on whether a later table-level `GRANT SELECT` is broader than a column
> list, and the PRD **deliberately does not assert that from memory**. Its q1 is asked alone for a
> *shape* reason rather than a cost one: if privileges union, the test must scan every migration and
> the plan is three steps; if not, it is a one-file pin and two. **Its q7 is the only check in the
> ten that can test the deployed system rather than the repo** — the user, in the SQL editor, as
> their own user, running `select access_token from mal_accounts`, where **a refusal is the pass**.
> **And its criterion 7 is the thing to hold onto in any sign-off of it: the code is right and the
> documentation is wrong**, so the one edit the plan must not make is the one that would vindicate
> the sentence by dropping the policy.
> **52 is the only one of the eleven where an account can become unreachable**, and like 47, 49 and
> 51 its **q1 is a vendor read asked alone** — what `auth.admin.createUser` does with an
> already-registered email, which is the difference between a hard lockout and a silent orphaning and
> therefore between two different plans. Two things in it are decisions rather than recommendations
> to take: **q4 is a guardrail #6 decision** (an unread MAL identity field whose removal *shrinks*
> §3(c) exposure — the right direction, and still the user's call, with
> `displayName.test.ts`:95 and `prd/15`'s Scope line travelling with the answer), and **q5's two
> keep-the-row options would make a MAL identity sit in Postgres longer**, which is the wrong
> direction under the same clause and is why they are not recommended despite being the tidier
> engineering. **Its q7 is the second check in the eleven that can test the deployed system** —
> delete your own `mal_accounts` row in the SQL editor, sign out, press "Continue with
> MyAnimeList" — and its cost is stated before it is run: the tokens go, re-linking puts them back,
> the library is in other tables and is not touched.
> **53 is the cheapest of the twelve to open and the second whose check cannot be a look** (plan 50
> is the other): its **q1 alone** decides whether it is a two-file plan or an eleven-file one, and
> **its recommendation is to declare rather than rename** on the glossary's own precedent — so a
> sign-off that takes the recommendations closes it in one commit with no code. Two things in it are
> decisions rather than recommendations: **q3 is only reachable if q1 says rename**, and the honest
> options there are `status.status` or a coinage, because `type` and `state` are both taken by
> DB-backed vocabulary; and **q6 says not to write the test unless it fails on each file's
> declaration removed separately**, which is the mutation bar applied to a test over prose.
> **54 is the only one of the thirteen that carries a latent bug rather than a want**, and its step 2
> lands under every answer to q1 including "decline": a series currently derives **`WATCHED` with an
> unticked entry in it** if an unhandled kind ever reaches it, because all fifteen kind sites are
> `===` tests and `everythingResolved` checks only the two filtered lists. **Its q1 recommendation is
> deliberately not the entry's proposal** — report the skipped entries at import first, because
> nobody knows how many of the user's own list this affects and option 3 is what produces the number.
> **Do not let a sign-off of it reach the migration path without q7 check 2:** a widened `check`
> constraint cannot be read back from this machine, so a live insert is the only verification.
>
> **Plan 46 is done and owes only check S.** Steps 3–5 all landed 2026-11-16: the 28,446-byte
> `assets/mark.webp`, `__tests__/imagePayload.test.ts` (seven cases, both mutations each failing
> their own test and no other), and the re-measure — **image bytes 4,524,289 → 63,217, a 98.60%
> fall**, hitting a figure derived on paper **to the byte**, with the fonts byte-identical across
> the two exports as the control. Its section below holds the four numbers other work cites and the
> two lessons; everything else is in `prd/32`.
> **Check S is the user's and it is the whole of what the measurement cannot say** — criterion 1 is
> green and nobody has yet confirmed the mark renders. A test over bytes cannot tell whether the
> gradient bands, which is why S is a look and not a script.
>
> **What plan 46's sign-off taught, and it is a sharper form of plan 43's lesson.** Plan 43 said a
> question whose two answers share a *symptom* must be asked on the *cause*. Plan 46 adds: **when one
> question's answer changes what another question costs, ask them in separate rounds, dependency
> first.** Its q3 (headroom) and q1 (format) were asked that way, and it mattered — the 512px answer
> made RGB PNG a 93.14% fall against a criterion written at ≥95%, so asking both at once would have
> produced a 512 PNG and a success criterion quietly relaxed to fit it. **A criterion that moves to
> accommodate an answer is the failure this ordering prevents.** The other half of that sitting:
> **the PRD's own recommendation hedged on a fact four greps of `node_modules` settled** — the
> standing "read the source, never answer from memory" rule applies to our own installed packages,
> not only to vendors' pages.
>
> **What plan 43's sign-off taught, and it generalises to the other five: a question whose two
> answers share a *symptom* has to be asked on the *cause*.** Its q1 offered "the cold load" against
> "the lost scroll"; the answer given named the landing ("it went to the Library top"), which both
> branches produce. One extra question — *how was the series page opened?* — flipped the answer from
> the cold load to the scroll offset. Taking the first answer at face value would have closed the
> plan with no code against a live complaint. **When an answer could have come from either option,
> ask again on the distinguishing fact rather than proceeding.**
>
> ### Round twenty-nine RAN 2026-11-19 — **the first round in nine to be carried by an inherited
> candidate, and it still had to bring its own to have a choice to offer.** The user picked the
> inherited one: `prd/45-the-refresh-that-never-comes-back.md` and **plan 59**, **signed off the
> same day, all nine as recommended — so it is buildable, five steps, nothing in it blocked on
> anyone**. What the round found is in that file, and what the SIGN-OFF found is in plan 59's
> section — read the first of its three findings before touching the screen. **Two things it leaves behind.** The
> candidate list is **not** empty this time — the two it brought and the user did not pick are
> recorded in "What is still owed" **with their reading already paid for**: `mal-discover`'s
> unvalidated path (the only public MAL proxy that validates nothing, and the only one putting
> caller strings into a MAL *path*, where `new URL()` normalises `..` away) and, as a possible fold
> with it, `_shared/cors.ts`'s wildcard origin. And the round's own lesson: **the entry's framing
> was wrong in the direction that would have made the fix worse** — it asked for a `Snackbar` on a
> screen that already has a notice slot and five Portals, so building what the entry said would
> have added the one component `discover.tsx` had already reasoned its way out of.
>
> ### Round twenty-eight RAN 2026-11-19 and brought its own candidate — **the ninth time in ten
> rounds.** It is `prd/44` (deleted — see the citation key) and **plan 58**, signed off and complete
> in code the same day; what the round found is in that file, plan 58's section having been
> compressed 2026-11-23. **The round
> also left one new candidate behind it** — `app/(tabs)/recommend.tsx` having no `Snackbar` at
> all — and **round twenty-nine took it**, which is the first time in nine rounds an inherited entry
> was the pick.
>
> ### Round thirty RAN 2026-11-19 — **the second round running to be carried by an inherited candidate, and the user chose the NARROW plan over the folded one.** It is
> `prd/46-the-path-the-caller-writes.md` and **plan 60**, written and **awaiting sign-off: nine
> questions, q1 asked alone** — **signed off 2026-11-20, eight of nine as recommended.** What the
> round found is in that file and in plan 60's section, and **two of its findings outlive this
> plan.**
>
> **The round's own lesson, and it is new: check a signed-but-unbuilt plan's Scope before widening a
> candidate.** The round's first instinct was to widen the `mal-discover` entry with `mal-push`,
> which has the same defect with a **bearer** token on a **PUT** — and all of that is **already plan
> 55** (`prd/41`), signed 2026-11-18 and unbuilt, whose **In** list opens with "`mal-push/index.ts` —
> the validation gate" and whose **Out** list says in as many words that `mal-discover` gets "its own
> entry in 'What is still owed'". **The widened PRD would have collided with a signed plan**, and the
> thing that caught it was reading plan 55's Scope rather than its title. Eight rounds of "verify the
> entry against the repo" now has a sibling: **verify the entry against the other plans.**
>
> **The second lesson, measured rather than reasoned: the cheap-looking guard here is unsound.**
> `%2e%2e` normalises through `new URL()` exactly as `..` does, so **a check that rejects a literal
> `..` substring is not a fix** — and a `#` truncates the path while a `?` injects a real query
> parameter. The flip side, recorded because a sign-off should not be asked to price this as more
> than it is: **the host cannot be changed**, so this is *not* SSRF to an arbitrary origin.
>
> ### Round thirty-two RAN 2026-11-20 — **it brought its own candidates, found THREE defects in one
> feature, and the user picked the one that stops the feature working at all.** It is
> `prd/49-the-season-that-cannot-be-written.md` and **plan 63**, **awaiting sign-off: q1 is a
> one-statement schema read in the SQL editor and is asked alone.** What the round found is in that
> file and in plan 63's section. **Three of its findings outlive the plan.**
>
> **The round's lesson, and it is the one the whole file keeps re-learning in a new place: a clean
> run is not a successful run.** `build_plan.md`'s monthly-sync entry recorded the monthly sync as fixed on
> 2026-10-15 and the button as "completed cleanly on 2026-10-18" — and both are *consistent with a
> write path that has never once executed*, because a run that discovers no new season never reaches
> the insert. The entry even said so ("a new season actually appearing is the only way to know the
> walk itself is right… waiting on the world rather than on anyone"), and that sentence is what let
> it sit for a month. **A check whose precondition only the world can supply is not a check** — so
> plan 63's q6 manufactures the precondition instead, by deleting the row the sync will write back.
>
> **The second: the only server-authored write in the app is the only one with no `auth.uid()`, and
> that is exactly where the owner id went missing.** Every other `series_entries` insert names
> `auth.uid()` and is correct for free. Worth carrying as a shape: **a write path that cannot
> inherit its context is the one to read twice.**
>
> **The third, measured and recorded so the next round need not re-derive it: the `NEW` badge has
> never been drawn from real data.** `mal-monthly-sync`:133 is the *only* writer of
> `new_season_available = true` anywhere in the repo — `toSeriesPayload` never sends the key, so
> every `add_series` coalesce is `false` — and that line sits immediately after the failing insert.
>
> ### The candidates for round THIRTY-NINE — **FOUR. Three came from round thirty-eight itself, which took BOTH inherited ones; the fourth was produced by plan 70 step 0 on 2026-11-23**
>
> - 🆕 **Two `role="tab"` sites with no `tablist` anywhere in the repo.** Brought by plan 70
>   step 0's ARIA reading and **logged here by the user's decision** rather than folded into plan 70,
>   because fixing it changes what a screen reader announces. `tablist` appears **nowhere** in `app/`
>   or `src/` (grep, 2026-11-23) while `app/(tabs)/index.tsx`:1163 and `app/(tabs)/recommend.tsx`:757
>   both declare `accessibilityRole="tab"` — and ARIA makes `tablist` a **MUST-level Required
>   Context Role** for `tab`. So both are non-conformant today, independently of any attribute, and
>   plan 70 step 2 adds `aria-selected` to one of them as signed. **Two directions, and the choice is
>   the PRD:** wrap both in a `tablist`, or drop the role for one the sites actually satisfy. Cite
>   `docs/research/aria-state-attributes.md` finding 8 — the fact is settled, so a round taking this
>   does **not** re-read the spec. **What is NOT established:** whether either site reads as a tab set
>   to a screen reader today, and what `radiogroup`'s SHOULD (which `radio` sites do not have to meet)
>   implies for the `AppChip` `radio` branch. One of those two sites is an `AppChip` and one is a bare
>   `Pressable`, so a fix is two shapes, not one.
>
> **Round thirty-eight ran 2026-11-23 in TWO PARALLEL SITTINGS, on the user's instruction, and took
> both of round thirty-seven's two** — the props react-native-web drops (`prd/56`/plan 70, **signed
> off the same day**)
> and the entry-preview failure (`prd/57`/plan 71, signed the same day). It wrote **two** PRDs and
> brought **two** new candidates in, so the pool is non-empty and **round thirty-nine need not sweep.**
>
> ### Round thirty-nine RAN 2026-11-25 — **it did not need to sweep and brought one of its own
> anyway, and the one it brought it then KILLED by verifying it.** The user picked the widest of the
> four: `prd/58-the-refetch-that-takes-the-screen-away.md` and **plan 72**, **awaiting sign-off:
> seven questions, q1 asked alone, check `AJ` claimed.** What the round found is in that file — seven
> findings, three of which change the plan; read findings 2, 3 and 5 before any code.
>
> **The candidate it brought and killed, recorded so nobody re-derives it:** the three
> version-segment disciplines (`DETAIL_CACHE_VERSION`, `RECS_CACHE_VERSION`,
> `PERSISTED_CACHE_VERSION`) looked comment-only, which would have been a live defect — and the
> `api_cache` half is **already enforced by tests**. `__tests__/detailFields.test.ts` pins the two
> `DETAIL_FIELDS` strings byte-identical (verified equal, 146 chars) and the client/server `v5`
> match; `__tests__/apiCacheKeyShape.test.ts` covers the four key spaces against the live
> constraint. **What survived is narrower and is now a pool entry below**: the identical coupling on
> `PERSISTED_CACHE_VERSION` is enforced by a comment alone.
>
> **The round's own lesson, and it is the mirror of round thirty-eight's:** that round learned a pool
> entry's named *hazard* is a hypothesis. This one learned **a brought candidate's named *gap* is a
> hypothesis too, and the cheapest way to test it is to look for the test that would already catch
> it.** One grep of `__tests__/` for the constant's name was the whole of it, and it turned a
> four-constant PRD into a one-constant pool line.
>
> - **`PERSISTED_CACHE_VERSION` is held by a comment, where the identical coupling is held by a
>   test.** `src/domain/persistedQueries.ts`:40's own header makes it a standing rule — "bump this
>   whenever that shape changes", the stored shape being `Series[]` as `seriesMapping.ts` builds it —
>   and `__tests__/persistedQueries.test.ts`:123-124 asserts only that it is a non-empty string. The
>   repo enforces the same hazard for `api_cache` with a real test (`detailFields.test.ts`), so this
>   is an **asymmetry, not an oversight in principle**, which is also why it is weak: **the shape has
>   NOT drifted since `v1` was set** — verified by diffing `src/domain/series.ts`, `types.ts` and
>   `seriesMapping.ts` across `fc4237f..HEAD`, where the only change is comment text re-pointing
>   plan 14's deleted PRD. **So this is a missing guard, not a live bug**, and what makes it a PRD
>   rather than a one-line test is that a test has to decide what "the stored shape" *is* — pinning
>   field names means the test fails on a rename that does not change the wire shape, and pinning
>   nothing means it never fails. Narrow, zero behaviour change, no migration.
>
> ### Round forty RAN 2026-11-25 — **the SECOND round of one sitting, at the user's instruction
> ("continue to another once youre done"), and the inherited entry it took was wrong in four places
> at once.** It is `prd/59-four-roles-with-no-container.md` and **plan 73**, **awaiting sign-off:
> seven questions, q1 asked alone, a STEP 0 GATE on the two ARIA facts the existing reading does not
> settle, check `AK` claimed.** The four corrections are in the pool entry above and the nine findings
> are in the file. **The one-per-sitting rule is relaxed for this sitting only and is NOT amended** —
> the user asked for the second PRD explicitly.
>
> **The round's own lesson, and it is the cheapest finding of the sitting: the correction was already
> in the repo, in a file written for a different plan.** Everything that reshaped this PRD's scope
> came from `docs/research/aria-state-attributes.md` §8 — `tab`'s MUST-level required context against
> `radio`'s having none — which plan 70's step 0 wrote three days earlier and which the pool entry
> itself pointed at ("read `prd/56` finding 5's role/attribute table"). **It pointed at the wrong
> section of the right file**: finding 5 is the attribute table and settles nothing about containers;
> §8 of the research file is what splits the four sites into two classes. **So "the reading is already
> paid for" is worth checking against the reading rather than against the entry that cites it** — the
> citation was one section off, and the section it missed is the one that decides whether the plan is
> worth building.
>
> **Second lesson, a sibling of round thirty-eight's: a pool entry's named hazard is a hypothesis,
> and a `node_modules` read is how you settle it.** One `cat` of
> `propsToAccessibilityComponent.js` — nineteen lines of map — falsified the whole "each one changes
> what element is emitted" claim the entry told a round to design around. **Three rounds running, the
> inherited entry's named hazard has not survived contact with the source**, and in all three cases
> the source was a file already in `node_modules/`.
> **The two sittings collided on numbering** — both drafted as `prd/56`/plan 70, and the second
> renumbered to `57`/`71` on landing because the first had committed those numbers. **Two sittings in
> one day take the next two numbers, not the same one twice**; nothing else about either changed.
>
> - ~~**The props react-native-web drops.**~~ **TAKEN by round thirty-eight 2026-11-23 — `prd/56`,
>   plan 70, SIGNED OFF the same day.** Twelve props, ten files. Three of this entry's own claims
>   were falsified in the writing and the corrections are in plan 70's section, not here; the one
>   worth re-reading from the pool's point of view is that **the "Paper forwarding" hazard this entry
>   told a round to read first does not exist** — both sites carry the prop on a plain `Pressable`.
>   **A pool entry's named hazard is a hypothesis, not a finding**, and this is the second round
>   running in which the inherited entry's own text had to be corrected rather than built from.
>   **The sign-off then falsified the PRD's own finding 6 as well** — so in one sitting this entry
>   produced a corrected pool claim *and* a corrected PRD claim, which is why plan 70's section
>   carries the lesson that **a prop's value at a call site is not its value at the element.**
> - ~~**A failed entry-preview fetch is indistinguishable from "MAL has no summary".**~~ **TAKEN by
>   round thirty-eight's second sitting, 2026-11-23 — `prd/57`, plan 71, SIGNED.** The entry as it
>   stood is kept below, because the plan's Scope depends on the boundary it drew — and **two of its
>   claims were falsified in the writing**, the same way the other entry's were: it is **two
>   repositories and five render sites**, not one repository and two files (`SynopsisRepository.ts`
>   is the twin, with two callers), and **"a dead MAL link" is not a failure mode on this path at
>   all** — `mal-anime-detail` is a public client-id endpoint that never sees a user token. **That
>   is now three rounds running in which an inherited entry had to be corrected rather than built
>   from, and both of round thirty-eight's were wrong about size.** The entry, as round thirty-seven
>   left it:
>   `EntryImageRepository.ts`:21-31 catches everything and returns `{ imageUrl: null, synopsis: null }`
>   — which is also exactly what a successful fetch of a season MAL has no synopsis for returns — and
>   `EntryImageDialog.tsx`:78 renders that as "No summary available for this one.", a sentence whose
>   own comment says it means a genuine absence. So a 401, a 429, a timeout and a dead MAL link all
>   present as a confident fact about the show. **Same family as plan 64** ("the sweep that cannot say
>   it failed"), and `prd/55` finding 6 holds the reading. Narrow, client-visible, two files, no
>   migration. **It needs wording the user signs off on**, which is why plan 69 was not allowed to fix
>   it in passing.
> - ~~**No `tablist` and no `radiogroup` exists anywhere in the repo.**~~ **TAKEN by round forty
>   2026-11-25 — `prd/59`, plan 73, AWAITING SIGN-OFF: seven questions, q1 asked alone, a STEP 0
>   GATE, check `AK` claimed.** The sites are real; the entry is **wrong about almost everything that
>   decides the plan**, and four corrections outlive it. **(1) Its named hazard is FALSIFIED — neither
>   role changes the emitted DOM element.** `propsToAccessibilityComponent.js`:11-30's
>   `roleComponents` map holds nineteen entries and **neither `tablist` nor `radiogroup` is among
>   them**, so the lookup returns `undefined` and a `div` carries the role as an attribute.
>   `EntryRow.tsx`:13-19's hazard class is not reached. **That is the THIRD inherited entry running
>   whose named hazard evaporated on a read** (thirty-seven's `validateDOMNesting`, thirty-eight's
>   Paper-forwarding, this). **(2) It is TWO classes with TWO obligations, and the repo already has
>   the citation** — `docs/research/aria-state-attributes.md` §8: `tab` has
>   `Required Context Role: tablist` at **MUST** level, and **`radio` has no `Required Context Role`
>   row at all**, its grouping being a **SHOULD**. So the two `tab` sites are conformance failures and
>   the two `radio` sites are shortfalls; "the container role ARIA requires" is true of half of them.
>   **This is also the finding that justifies the plan.** **(3) It undercounts: five groups, not
>   four** — `index.tsx`'s `COUNT_SCOPES.map` renders a second set of the same `role="tab"` component,
>   and the Status rows' only wrapper also holds a heading, a nested conditional block and a prose
>   paragraph, so that site needs a **new element** rather than a prop. **(4) On native the roles are
>   NOT silent and the user cannot verify them**: `ReactAccessibilityDelegate.kt`:695-709 sets a
>   spoken `roleDescription` of **"Radio Group"** / **"Tab List"**, and there is no device here that
>   can install TalkBack — though two of the five groups are web-only (`useIsWideWeb` is
>   `Platform.OS === 'web' && width >= …`) and cannot be reached on native at all. **And one prior
>   question it never raised:** these tabs control no `tabpanel` and carry no `aria-controls`, so
>   **`tab` may be the wrong role and the fix may be to change the child rather than add a
>   container** — which is what step 0 gates. The entry, as round thirty-eight left it:
>   every `role="tab"` and
>   `role="radio"` in the app sits without the container role ARIA requires: `app/(tabs)/index.tsx`:1163,
>   `app/(tabs)/recommend.tsx`:757, `src/components/AddSeriesDialog.tsx`:333 and
>   `app/series/[id].tsx`:580 (`grep -rn "tablist\|radiogroup" app/ src/` returns nothing). **Found
>   while writing `prd/56`, where it is finding 7, and scoped out of plan 70 there** — it blocks
>   nothing that plan does, because `aria-selected` on a tab and `aria-checked` on a radio are valid
>   whatever the parent is. **What makes it a PRD rather than a sweep:** the container role has to go
>   on a layout wrapper on four screens, and react-native-web picks the DOM element from the role
>   (`roleComponents`), so each one changes what element is emitted — the hazard class that
>   `EntryRow.tsx`:13-19 records. **Read `prd/56` finding 5's role/attribute table before designing
>   it**; the valid pairings are already derived there.
> - **The props that hide a subtree are dropped on web too, and the repo relies on them twice.**
>   `accessibilityElementsHidden` and `importantForAccessibility` are absent from the same
>   forwarded-prop allowlist, so `ProgressMeter.tsx`:75-76 and the NEW badge `Chip` at
>   `app/(tabs)/index.tsx`:1058 are **not hidden on web**. **The harm is measured, not assumed, and it
>   is small** (`prd/56` finding 10): the meter's hidden subtree holds **no `Text` at all**, so there
>   is nothing to announce, and the badge's row already carries "New season available" in its own
>   label — worst case a stray "NEW" reachable in a screen reader's browse mode. **So this is the
>   weakest of the three and is listed to be *decided* rather than assumed worth doing**; it is also
>   the only one of the three that would be a fourth convention rather than the end of one, which is
>   exactly why plan 70 refused it.
>
> - ~~**A persisted library that painted correctly is discarded for a `LoadFailure` the moment a
>   background refetch fails.**~~ **TAKEN by round thirty-nine 2026-11-25 — `prd/58`, plan 72,
>   AWAITING SIGN-OFF: seven questions, q1 asked alone, check `AJ` claimed.** The entry is right
>   about the defect and **wrong about how it is reached, which is the fourth round running in which
>   an inherited entry had to be corrected rather than built from.** Two corrections outlive it.
>   **(1) The cold-offline-start claim is FALSIFIED**: `staleTime: Infinity` (`queryClient.ts`:15)
>   means a restored query is not stale, `refetchOnMount` only refetches a stale query, so an offline
>   cold start issues **no fetch at all** and cannot produce this error — **so plan 71's finding 8
>   needs re-reading before plan 71 is built, because whatever blocked its offline check, this was
>   not the mechanism.** **(2) The real trigger is unconditional and on a timer, so this is not an
>   edge case**: `realtime.ts`:89-93 invalidates the library every **60 seconds** regardless of
>   whether anything changed or the device is online (and `:81-86` does it on every foreground), and
>   an invalidated query *is* stale — which is what re-opens the path `staleTime: Infinity` otherwise
>   closes. A user with the app open on a dropped connection loses their painted library within ~60s
>   and keeps losing it. **And the plan is SMALLER than the entry implies**: TanStack Query already
>   computes the distinction (`queryObserver.js`:399-402 — `isLoadingError = isError && !hasData`,
>   `isRefetchError = isError && hasData`), so this is a precedence choice between two flags the
>   observer hands us, not new state. **The lesson, and it is the entry's framing rather than its
>   finding that was wrong: a pool entry's named TRIGGER is a hypothesis too, not just its named
>   hazard** — round thirty-eight learned the second half, and building against this entry's sentence
>   would have produced a check that passes while the bug is live. The entry, as round thirty-eight
>   left it:
>   `useLibrary` returns `error: query.error`
>   (`src/repositories/AnimeRepository.ts`:73) with **no regard for whether `query.data` exists**, and
>   every screen gated on it replaces real, freshly painted content with "Couldn't load your library."
>   — `app/series/[id].tsx`:170, `app/(tabs)/index.tsx`:419, `app/(tabs)/recommend.tsx`:632,
>   `app/reconcile.tsx`:220. **That is arguably the opposite of what plan 19 step 3 built the persisted
>   cache for** (`CLAUDE.md`'s Tech stack: "a cold start paints the last known library and revalidates
>   underneath instead of blocking on a round trip"). **Found by plan 71's sign-off, where it is
>   finding 8, because it is what makes that plan's check impossible to run offline** — the Detail
>   screen becomes a `LoadFailure` seconds into a cold offline start, before a title can be tapped.
>   **Two things to read before designing it:** `LoadFailure` is also the *right* answer when there is
>   genuinely nothing on disk, so this is a question about precedence between `data` and `error` and
>   not about deleting the branch; and the 24-hour `PERSISTED_MAX_AGE_MS` bound plus
>   `CLAUDE.md`'s "a persisted read cache is not offline support" rule both constrain what a stale-but-
>   painted library may claim about itself. **Widest blast radius of the three — four screens.**
>
> **Round thirty-seven cleared these, and they are not to be re-run:** React's DOM-nesting rule for
> `<button>` is **button-inside-button only** (`react-dom-client.development.js`:2545-2546), so the
> `validateDOMNesting` hazard `EntryRow.tsx` records does **not** reach any Pressable whose subtree
> holds no Paper button — the question for a future site is "does this subtree contain a `<button>`",
> and it is answered, not open. `getEntryPreview`'s bare `.then()` is safe (it catches internally), and
> `EntryImageDialog`'s `[entry]` effect does **not** re-fire on a library refetch, because the screen
> holds the captured object and nothing re-sets it. There is still no component-rendering test
> infrastructure and none is proposed: `__tests__/` imports `@/domain` 90 times, `@/repositories` 10,
> `@/theme` 8 and `@/components` **zero**, so a claim about JSX is made by reading the source.
>
> - **Not a candidate, a stray:** `__tests__/tmpprobe/` is an empty directory dated 2026-10-22, left by
>   a probe. Git does not track empty directories so it is invisible to `git status`; delete it the
>   next time anything touches `__tests__/`. No PRD, no step.
>
> ~~### The candidates for round THIRTY-SEVEN — **TWO, both left by round thirty-six with their reading already paid for**~~ — **BOTH TAKEN 2026-11-22 in one sitting**: the two unlabelled tap targets became `prd/54`/plan 68, and `EntryImageDialog`'s stale paint became `prd/55`/plan 69. The entries as round thirty-six left them are kept below, because each plan's Scope depends on the boundary its entry drew — and **each was wrong in a way worth carrying as a shape**: the a11y entry told a round to read the `validateDOMNesting` hazard first and it clears outright, while the dialog entry named only the cover when the summary paragraph is stale too, and missed a second wrong paint on the first open after mount.
>
>
> - **Two tap targets whose twins are labelled.** `app/series/[id].tsx`:367 (the synopsis
>   expand/collapse) and `app/series/preview.tsx`:361 (the entry row that opens the cover/summary
>   popup) carry **no** `accessibilityRole`, `accessibilityLabel` or `accessibilityState` — while their
>   exact twins do: `preview.tsx`:96-97 labels its own synopsis toggle "Read the full summary" with a
>   comment saying the wording was deliberately matched to the Detail screen's, and `[id].tsx`:905
>   labels the very dialog `preview.tsx`:361 opens. `[id].tsx` carries **25** accessibility props and
>   misses its own synopsis. This is not "a11y is missing" — it is a documented convention with
>   **exactly two holes**, and the label text already exists in the repo.
>   **This was the round's other candidate and the user chose the keys over it**, so it is an option a
>   later round may offer, not something to fold into plan 67.
>   **Verification already narrowed it once, and a round taking it must not re-inflate the claim:**
>   react-native-web's `Pressable` sets `tabIndex = disabled ? -1 : 0`
>   (`node_modules/react-native-web/dist/exports/Pressable/index.js`:118-132), so **both controls are
>   keyboard-reachable today** and `PressResponder.js`:69-71 activates them on **Enter**. What is
>   actually lost is **Space** (`isSpacebar && isButtonish`, and `isButtonish` is false with no role),
>   any announced role or activation hint, and — on the Detail synopsis only — any expanded/collapsed
>   state. **One hazard to check before building it:** `EntryRow.tsx`:15-17 records that
>   `accessibilityRole="button"` on a Pressable wrapping Paper components produced `validateDOMNesting`
>   warnings on every render, because react-native-web turns the role into a real `<button>`
>   (`propsToAccessibilityComponent.js`'s `roleComponents.button`). The synopsis toggle wraps two
>   `<Text>`s and is safe; `preview.tsx`:361 wraps `<AiringBadge />` as well, which must be read first.
> - **`EntryImageDialog` can draw the previous entry's cover for one paint.** A *different* mechanism
>   from plan 67's and deliberately out of its scope. `:30-44`'s effect sets `loading` **after** the
>   render in which `entry` changed, so on that first paint `loading` is still `false` from the last
>   completed load and `imageUrl` is still the previous entry's — and `:71` draws it at 200×280. One
>   frame, state-update ordering rather than view recycling, one file. Small; recorded so the reading
>   is not paid for twice.
>
> ~~### The candidates for round thirty-six — **NONE. The pool is empty for the first time since it
> started being kept, and nothing below is an answer.**~~ — **round thirty-six ran 2026-11-22, swept
> `app/` and `src/components/` as instructed, found two candidates of its own and took the share
> page's index keys as `prd/53`/plan 67.** *(Round thirty-three took the first of round
> thirty-two's two as `prd/50`/plan 64; round thirty-four took the library poll as `prd/51`/plan 65,
> both 2026-11-20; round thirty-five took the last one as `prd/52`/plan 66 on 2026-11-21.)*
>
> **So round thirty-seven inherits two options and need not sweep to have something to offer** —
> which is the first time that has been true in several rounds. **Round thirty-six cleared six more
> classes in `app/` and `src/components/`, listed here and none to be re-run:**
> every `catch` in both directories sets a user-facing message (fifteen read); all four bare
> `.then()` calls are safe because both repositories behind them catch internally; there is no
> `setInterval`, `setTimeout` or `addEventListener` anywhere in either directory except
> `discover.tsx`'s `BackHandler`, which cleans up; no state is initialised from a prop and both
> dialogs that outlive their subject reset on it; no colour is hardcoded outside the token system
> except `#fff` on a brand gradient; and **eleven of the twelve `FlatList`/`SectionList` call sites
> key by a uuid or a MAL id**, so the index key plan 67 fixes is the only one in the repo. The Edge
> Functions and the repositories were swept twice over by rounds thirty-three and thirty-four, so a
> third direction is what a sweep should take if one is needed at all. **"Nothing to write" is still
> a legitimate outcome of a round** and this file has still never recorded it.
>
> - ~~**The 60-second library poll that `queryClient.ts` says does not exist**~~ — **TAKEN
>   2026-11-20 as `prd/51`, plan 65.** The defect verified in both files exactly as the entry
>   described it, and **the entry understated it in one specific way worth carrying as a shape**: it
>   read the cost as "the library query, two selects", but `invalidateQueries` with no `exact` is a
>   **prefix match** (verified in the installed `@tanstack/query-core` 5.107.1's `matchQuery`), and
>   `queryClient.ts`'s registry nests four more keys under `['library', userId]` — `meta`, `taste`,
>   `recommendations` and `share`. So each tick marks **five** queries stale and refetches every
>   mounted one, and the four derived keys can never be a cache hit again. **The entry's ~1,440/day
>   was also conditional** on the tab navigator keeping the Library mounted, since the refetch half
>   defaults to `type: 'active'` while the invalidate half is unconditional. See plan 65's section.
> - ~~**`mal-monthly-sync` cannot say that it failed**~~ — **TAKEN 2026-11-20 as `prd/50`, plan 64.**
>   The defect verified exactly as the entry described it; **the entry's last sentence was wrong**
>   (plan 59 is the Recommendations screen, not the Library, and the Library's `syncMessage` has none
>   of the spinner coupling that made plan 59 careful), and the repo turned out to have already
>   decided three of the things the PRD was expected to decide. See plan 64's section.
>
> **The entry as it stood, kept because plan 64's own Scope depends on the boundary it draws:**
>
> - **`mal-monthly-sync` cannot say that it failed.** `fetchDetailOrNull` (`index.ts`:73-79)
>   swallows every error and returns `null`, and the walk reads `null` as "no sequel" — so a MAL
>   401, a 429, a 5xx and the 20-second timeout (`_shared/malProxy.ts`:10, which throws on every
>   non-2xx at `:32-39`) are all reported to the user as **"No new seasons found"**
>   (`app/(tabs)/index.tsx`:243). **This is the better-looking plan of the two and should go after
>   plan 63, not before it**: until a write can land, a run that reports honestly has nothing honest
>   to report. Narrow, client-visible, no migration. Its near relative is already specified — plan
>   59 gives the Library's notice slot a failure state of its own, so read `prd/45` before designing
>   a second one.
> - ~~**The sweep has no budget, no isolation, and a schedule nobody has ever read back**~~ —
>   **TAKEN 2026-11-21 as `prd/52`, plan 66. All four parts verified exactly as the entry described
>   them, and the entry was wrong twice about what follows from them.** It said to expect a split:
>   **no split was needed**, because "blocked on the user" turned out to mean *a user-run check*,
>   which is how every step in this file ends anyway. And it framed the 150 s idle timeout as the
>   ceiling: that is right for the **button** and **irrelevant for the cron**, since `pg_net`
>   discards the response and the function keeps running after its caller is told it failed — so the
>   unset `timeout_milliseconds` is an **observability** defect, not a termination one. **The
>   finding that reframes the plan:** the live `cron.job` row was written by a migration containing
>   placeholders that cannot work (`YOUR-PROJECT-REF` does not resolve, and `YOUR-CRON-SECRET` would
>   fail `isCronCall` and fall through to a 401), so either someone hand-edited it or **the monthly
>   sweep has never fired** — which is q1, asked alone, and which would make this the second
>   consecutive round to find an independent reason the monthly sync has never worked end to end.
>   See plan 66's section.
>
> ### The older candidates, carried unchanged — **neither is an answer: the gated entry and the twice-declined note.** *(Round thirty-one's one inherited candidate became plan 61 on 2026-11-20, and the `NaN`/`Infinity` fix note found its home in that plan's step 4. Round twenty-nine's two were resolved on 2026-11-19: `mal-discover` became plan 60, and the CORS fold was declined a second time. Full entries in "What is still owed".)*
>
> - ~~**`api_cache` rows can be overwritten with arbitrary values by any signed-in account**~~ —
>   **TAKEN 2026-11-20 as `prd/47`, plan 61.** The defect verified exactly as the entry described
>   it, and **the entry's prescription — "the only honest fixes are Postgres-side" — was FALSE**:
>   no Postgres-side mechanism can validate provenance at all. The honest fix is that the write must
>   be authored by something holding the MAL credential, and the grant turns out to be expressible
>   **per key space**. The stale "a guest's cache write always fails" comment is confirmed stale and
>   the correction was already in `apiCache.ts`:33-41. See plan 61's section.
> - **Map ONA/OVA/special by role** (`prd/40` q1 option 1, deferred 2026-11-18). **Gated on data,
>   not on a decision:** plan 54 ships the import report first, and this becomes a PRD only if the
>   count of untrackable entries in the user's own list turns out to be worth it. The design is
>   already settled in `prd/40` q3 — ONA chain-forming, OVA/special attaching, labels unchanged,
>   with the "an OVA reads 'Movie 2'" cost accepted and written into `SPECS.md`. **Do not write this
>   before the number exists**; that is the whole reason option 1 was not taken on the day.
> - **`_shared/cors.ts`'s wildcard origin — a note, and now a TWICE-declined one.** Offered as a fold
>   on 2026-11-19 (round twenty-nine) and again on 2026-11-19 (round thirty), declined both times in
>   favour of the narrow plan. It becomes a candidate only beside a plan already in that file, and a
>   round offering it again should say "declined twice".
> - ~~**Not a candidate, a fix:** the two sibling proxies' `typeof id` check admits
>   `NaN`/`Infinity`~~ — **HOMED 2026-11-20.** It rides in **plan 61 step 4**, which gives
>   `mal-anime-detail` and `mal-recommendations` a cache and so touches exactly those two files.
>   Still one line each, still no PRD of its own.
>
> **So round thirty-six inherits NOTHING — the pool is empty.** The gated entry cannot be written
> and the CORS note has been declined twice, so neither makes an option at all. **Round thirty-four
> tried to find one and came back empty** — its sweep's one find was already `prd/48` — so the two
> obvious directions are now exhausted: sweep `app/` and `src/components/`, not the Edge Functions
> and not the repositories. Twelve of the last sixteen rounds were carried by a candidate the round
> found itself. **Three sweeps already paid for
> and recorded as CLEARED, so do not re-run them:** `api_cache` fields, the persisted-cache version,
> and accessibility labels on every `IconButton`. **Round thirty cleared three more, which are also
> not to be re-run:** every exported `src/domain/` function has a test (ten checked by name, all ten
> covered, so the "`__tests__/` mirrors `src/domain/` 1:1" layout rule holds by *function* and not by
> filename — three modules have no same-named test file and that is not a gap); `app/`'s async loads
> all reach a `catch` except `recommend.tsx`:234, which is plan 59's; and there is **no `TODO`,
> `FIXME`, `XXX` or `HACK` anywhere** in `src/`, `app/`, `supabase/functions/` or `__tests__/`.
> **Round thirty-one cleared two more, also not to be re-run:** there is exactly **one**
> `security definer` function in the repo (`model_call_consume`,
> `20261011020000_model_call_quota.sql`:47) and it is correct — `set search_path = public`, with
> `execute` revoked from `public`, `anon` and `authenticated` and granted only to `service_role`, so
> the Supabase-linter class of defect is absent; and the share link's slug is
> `replace(gen_random_uuid()::text, '-', '')` written by a column default the client has no grant to
> set (`20261015010000_shared_libraries.sql`:29), so a shared library is not enumerable.
> **Round thirty-four cleared two more, also not to be re-run:** **every one of the 11 tables** in
> `supabase/migrations/` carries `alter table … enable row level security` (counted both ways —
> 11 `create table`, 11 `enable row level security`, names matched), so there is no
> RLS-forgotten-on-a-table class of defect; and the four `[plan36 probe]`/`[plan37 probe]` counters
> and `console.log`s in `GeneratedCandidateRepository.ts` and `RecommendationRepository.ts` are
> **deliberate, documented at their declarations, and gated on checks the user still owes** (check K
> and plan 36 step 3's) — they are not leftovers, and the reason the earlier "no `TODO`/`FIXME`/
> `XXX`/`HACK`" sweep did not see them is that none of those four words appears in them.
>
> The two older entries are in "What is still owed", which holds each one's full text; **round
> thirty-two's two carry their full entries above rather than there**, since they were written in
> the same sitting as the reading that verified them and nothing would be gained by a second copy. **These entries keep turning
> out to be factually wrong or incomplete when read closely — nine rounds running, and round thirty
> was the first whose *own widening* was the thing that turned out to be wrong rather than the
> inherited entry — so check the claims against the repo, and against the other plans, before
> designing from them. **Round sixteen is the one to copy: the entry
> it picked described a repetition and prescribed a fix, and reading the code showed it was a
> *contradiction* and that the repo had already decided the identical case the other way round. An
> entry can be wrong about the defect and wrong about the fix in the same sentence.****
>
>
> - ~~**Arc tracking for three more shows**~~ (round fourteen → `prd/28`, plan 42) and
>   ~~**the × should land you where you were last**~~ (round fifteen → `prd/29`, plan 43) — both
>   **promoted 2026-11-14**, both written and awaiting sign-off. What each round found is in its PRD
>   rather than here, which is what keeps this banner from growing a paragraph per round.
> - ~~**The share row prints its figures twice for `WATCHED_PARTIAL`**~~ — **promoted 2026-11-14,
>   round sixteen's pick. It is `prd/30` (deleted — see the citation key) and plan 44**, written and awaiting
>   sign-off. **Both halves of the entry were wrong, which is why this round is the one to copy.**
>   It is not a repetition but a **contradiction** — `statusLabel` prints the consecutive run from
>   season 1, the line beneath prints the plain tally, so seasons 1 and 3 watched reads
>   "Watched 1/3 seasons" above "2/3 seasons". And the prescribed fix was backwards: the **wide
>   Detail hero already decided this identical case the other way** (plan 28 step 9 — the status
>   *pill* dropped to the kind, the figures stayed), so no `DESIGN.md` bullet moves, the meter's gate
>   does not move either, and `prd/27`'s measured truncation closes for free. Round fifteen's "two
>   `DESIGN.md` bullets move" was right **only for the branch that is not recommended**.
> - ~~**The selected Catch-up kind tab has no label**~~ — **FIXED 2026-11-15, the same day it was
>   raised, as a fix rather than a PRD.** It never reached a round: it was a defect, not a want, and
>   the sweep that confirmed it also sized it. See the banner above.
> - **§4(f)'s minimum-age gap** — the one open compliance row that is a product decision. *Round
>   thirteen's finding:* the entry predates plan 34, which shipped the exact mechanism it needs (a
>   pre-session notice held in `src/repositories/deviceConsent.ts`, flushed onto the account), and an
>   age is content generated here, so guardrail #6 does not reach it. *Round fifteen's finding,
>   verified in code:* **that gate is auth-path-agnostic** — `consentDestination` fires on
>   no-session-no-device-record before `/onboarding/login`, i.e. on **all three** auth paths — so
>   "open on email/password and guest only" is a **decision about where to ask, not something the
>   mechanism gives you.** An age field riding the existing notice reaches the MAL path too unless
>   the screen branches, and it has no other reason to.
> - **§4(f)'s policy-change version** — needs a migration. *Round thirteen's finding, re-verified in
>   round fifteen:* `taste-candidates/index.ts:194` and `taste-profile/index.ts:146` **both** gate
>   server-side on `privacy_consented_at` as a bare presence check, so a version has to reach two
>   Edge Functions as well; and `deviceConsent.ts` stores a bare ISO string (`recordDeviceConsent`
>   writes `new Date().toISOString()`), so that format would have to migrate too. Round ten declined
>   this one on exactly that cost — it is the most expensive of the three left. *Round sixteen's
>   finding:* it wants **the same `deviceConsent.ts` format change the minimum-age gap wants** (one
>   key holding one bare ISO string, which neither a version nor an age fits beside), so the two
>   §4(f) rows are cheaper taken together than apart — an entanglement neither entry names.
> - ~~**The taste profile's positive half flattens to 1.0**~~ — **promoted 2026-11-14, round
>   sixteen's second pick** (the user asked for a second PRD the same sitting). It is
>   `prd/31-the-profile-that-says-presence.md` and **plan 45**, written and awaiting sign-off.
>   **Round sixteen's own finding was overstated and `prd/31` corrects it**: "tag count becomes the
>   discriminator" is too strong — the score becomes the *fraction* of a candidate's tags the library
>   has met, so the axis degrades from a **preference** measure to a **familiarity** one rather than
>   stopping. And the entry's prescription ("a behaviour change to the positive half") is the one
>   thing the plan must not do: `positive >= 1` is **step 1 of `DROPPED_GENRE_WEIGHT`'s proof**, so
>   lowering it ships the `Shounen` wipe-out the negative half was built to prevent.
>
> **Round eighteen ran 2026-11-15 and promoted a candidate it brought rather than one it
> inherited** — the first time that has happened. Checking the three entries left on the list turned
> up a fourth that none of them named: **`AtLogoMark` `require()`s the 2048×2048, 4.28 MB store icon
> to draw a 34px mark**, which the web export measures at **16.5% of 25.88 MB and 99.3% of all its
> image bytes**. It is `prd/32-the-mark-that-weighs-four-megabytes.md` and **plan 46**. **Two of my
> own claims about it were wrong and the export caught both** — the favicon is converted to a 14.5 KB
> `.ico` and costs nothing at runtime, and the 19 MB of fonts is plan 33's intended "drawn" set to
> the kilobyte, not a second finding. The round also corrected the **"Let the mark be large"** entry,
> which says 96px where the login mark is `size={76}`, and found **`assets/splash-icon.png`** — 4.28
> MB, byte-identical to three other files, referenced by nothing in the repo.
>
> **Round nineteen ran 2026-11-16 and, like eighteen, promoted a candidate it brought rather than
> one it inherited** — the second time running. Checking the list turned up **the Android adaptive
> icon**: `android-icon-foreground.png` is a byte-identical copy of the store icon, full-bleed and
> opaque at every pixel, in the one slot that must have transparency. It is `prd/33` and **plan
> 47**. **The other three claims on the list were checked in code first and all three held** —
> `deviceConsent.ts` does store one bare ISO string under one key, both Edge Functions do gate on a
> bare presence check, and the "let the mark be large" entry's correction from round eighteen is
> right. That is unusual and worth noting: the standing warning is that these entries are wrong, and
> this round the errors were all in *my own* candidate description instead (`prd/32`'s "96px", its
> favicon claim, its font claim).
>
> **Round twenty ran 2026-11-16 and took an inherited candidate — "let the mark be large" — then
> found the thing that changes its conclusion.** It is `prd/34-one-mark-six-roundnesses.md` and
> **plan 48**. The user chose it from four, over the two §4(f) rows and the third `EntryKind`, and
> over a narrower version of the same finding. **Three claims in the entry were wrong, and the entry
> was the one round nineteen had just corrected:**
> - **"Any size up to 170 is a one-line change"** — the line is
>   `borderRadius: size * (radii.md / 40)`, so the one line changes the **corner radius** too, at a
>   fixed 0.3 of the side. At a drawn 150 that is **45px**, against the 16 a banded rule gives and
>   against `DESIGN.md`:318's two sanctioned one-offs of 30 and 20. It would be the largest radius in
>   the app, decided by nobody.
> - **"four draw sites at three sizes"** — there are **seven sites at six sizes** (76, 64, 48, 36,
>   36, 34, 26), and the two the entry omits are on the **share page**, the one surface a stranger
>   lands on. Not one of the six radii the formula yields (7.8, 10.2, 10.8, 14.4, 19.2, 22.8) is on
>   the `radii` scale, which is the **Scale-First Rule** (`DESIGN.md`:321) broken six times.
> - **`DESIGN.md`:318 is itself false** — *"two observed one-offs sit outside the scale"*. There are
>   **eight**. A design review reads rendered screens, and this radius is never written down to be
>   read; it is a multiplication.
>
> **The measurement that makes it a decision rather than an opinion**, derived from the asset and not
> from the implementation: of 29,955 ink pixels in `mark.webp`, radius fractions 0.08 / 0.107 / 0.158
> / 0.20 / 0.25 clip **zero**, and **0.30 — the current formula — clips 48**, all in the bottom-left
> corner. **The formula sits at the one value tested that cuts the artwork at all**, and its 0.3 is
> `radii.md / 40` where **40 is `AtLogoMark`'s default `size`, which no call site passes.** The
> fraction is anchored to a number the app never draws. Three constraints the PRD found and nothing
> else named: `imagePayload.test.ts` asserts **exactly one** bundled image (so a damped dark variant
> fails a test), `consentBeforeSignup.test.ts`:194 **pins `size={64}`** on the privacy notice, and
> the login screen **does not scroll** — a plain centred `View` with no `ScrollView`, whose lowest
> control is already approaching an absolutely-positioned attribution that intercepts pointer events.
>
> **Round twenty-one ran 2026-11-16 and took the two §4(f) rows together**, the user's choice over a
> third `EntryKind` and over a `kind`-collision rename the round brought. It is
> `prd/35-an-age-and-a-version.md` and **plan 49**. Both carried entries were **accurate** in code —
> `deviceConsent.ts` does hold one bare ISO string under one key, both Edge Functions do gate on a
> bare presence check — and the round's work was all in what they **omit**:
> - **Five presence checks, not two.** Also `candidateGenerator.ts`:98, `tasteProfile.ts`:214, and
>   **`consentDestination` itself**, which takes `accountConsented: boolean` on purpose.
> - **§14's "data already collected stays under the rules in force when it was collected"** is the
>   clause that makes a version necessary, and nothing in this repo had cited it.
> - **The consent date has never been displayed to anyone** — `privacy.tsx`:225 shows the fact, not
>   the date, and no date formatter exists in `app/` or `src/`. A **records** value, not a UI one,
>   which is why round ten's cost estimate was high. `consentGate.ts`'s comment claiming otherwise is
>   stale; `index.tsx`:298 has it right.
> - **§14's email half is unavailable for two of three account kinds** — the MAL path's address is
>   synthetic at a domain this project does not own, and a guest has none.
> - **Round fifteen's open question is answered by the floor itself**: a floor means asking on all
>   three paths is compliant, and branching would create a path that asks nothing.
>
> **Round twenty-two ran 2026-11-16 and brought its own candidate too, the user choosing it over
> both of the two left on the list.** It is `prd/36-the-comments-that-cite-deleted-code.md` and
> **plan 50**. **Both inherited entries were checked in code first and both held** — `GLOSSARY.md`:114
> does reserve "kind" for `EntryKind` while `seriesStatus.ts`:15 discriminates the status union on a
> field of that name, and `EntryKind` is still literally two values with `shared-library/index.ts`:55
> typing it as a bare `string`. One figure moved: the collision entry says **10** non-test files carry
> `status.kind` or its literals; there are **11**.
> **What the round found instead, and the measurement is what makes it a plan:** of **527** source-path
> citations in comments across the `.ts`/`.tsx` tree, **12 name a file that is not there** — and the
> half that matters was in neither entry nor in my own candidate description. **Seven comments send a
> reader to "the plan doc's §1" or "§4", and `PLAN.md` has had neither section since plan 2 moved them
> to `SPECS.md` on 2026-11-08.** They slipped under `specsPointers.test.ts` — which does work, finding
> zero `CLAUDE.md §N` offenders today and correctly declining to flag `displayName.ts`:6 — **because
> all seven name no file at all**, and `CLAUDE.md` uses the same "plan doc" nickname twice itself.
> **The triage is the deliverable, not the count:** of the 12 paths, 2 were never right, 4 name a
> deletion in the present tense, **5 name one and say so and are exemplary**, and **1 is correct and
> must not be flagged** (postgrest-js's own path at a pinned version). Same shape in the SQLite half:
> **8 of 12 mentions are correct history it would be a regression to delete, 4 are false** — which is
> why that criterion carries a **floor** rather than a target.
> **Six rounds running have been carried by what the reading turned up rather than by the list** —
> eighteen and nineteen brought their candidates outright, twenty brought the finding that reversed
> its inherited one, twenty-one found five omissions in two entries that were otherwise correct,
> twenty-two found a whole class the list did not name, and twenty-three found a non-negotiable
> guardrail misdescribing its own security mechanism. **That is now the expected shape of a round,
> not a run of luck**, and it has a corollary worth stating: **the two entries still on the list have
> each been offered three times and passed over three times**, so the next round should treat its own
> reading as the source and those two as the floor.
>
> **Round twenty-three ran 2026-11-16, the second PRD of the sitting at the user's request, and also
> brought its own candidate — the sixth time running.** It is
> `prd/37-the-grant-guardrail-2-does-not-mention.md` and **plan 51**. The user chose it over the same
> two, which have now been passed over three times each. **The round's reading also cleared four
> things it had suspected**, and they are recorded so they are not re-derived: `AnimeRepository.ts`'s
> optimistic-write machinery is sound (`rollbackLibrary`'s `undefined` branch is deliberate, with the
> `query-core` line number that makes it necessary); `addSeries` is non-optimistic on purpose, since
> it needs the server-assigned id; the `api_cache` policies are sound, with **no delete policy at
> all** so one user can never wipe a shared cache; and the four tables that withhold `delete` from
> `authenticated` (`api_cache`, `user_library_meta`, `taste_profiles`, `recommendation_lists`) do all
> withhold it, exactly as `shared_libraries`' comment claims. **The grant surface is one designed
> boundary across seven tables and no test reads any of it.**
>
> **Round twenty-four ran 2026-11-16 and brought its own candidate too — the seventh time
> running.** It is `prd/38-the-link-that-deletes-the-way-back.md` and **plan 52**. The user chose it
> over the same two, now passed over four times each. The round's reading started from the MAL
> failure paths — guardrail #5's "handle expired tokens, surface a retry" — and what it found was
> **not an error-handling gap but an identity one**: the refresh-token death path deletes the only
> record that resolves a MAL identity to a Supabase account, and the field guardrail #6 credits with
> that job (`user_metadata.mal_user_id`) is **written in four places and read in none**, with both
> writes deliberately best-effort. **This is the third round running where a non-negotiable
> guardrail was found misdescribing its own mechanism** — #2's grant in round twenty-three, #6's
> identity field here — which is worth stating as a pattern: the guardrails were written when the
> code was younger, and the sentences that explain *why* a thing is safe have aged worse than the
> things themselves.
> **Four things the round checked and cleared, recorded so they are not re-derived:** the client and
> server `api_cache` halves still share one `DETAIL_FIELDS` constant, so the silent divergence
> `CLAUDE.md`'s Conventions warn about has not happened; `PERSISTED_CACHE_VERSION` is still correct
> at `v1`, since no commit has changed the stored `Series` shape since `persistedQueries.ts` landed;
> every one of the 19 `IconButton` sites carries an `accessibilityLabel`; and the 403 bodies for an
> unlinked account are user-facing by status and correctly worded. **One thing it noticed and did not
> file:** `Access-Control-Allow-Origin: '*'` on every Edge Function (`_shared/cors.ts`:4), which is
> not exploitable as things stand — no cookie auth, and a JWT in `AsyncStorage`/`localStorage` is not
> reachable cross-origin — but which sits oddly beside `oauthOrigin.ts`'s "never a wildcard host"
> rule. **Recorded here as a note, not as a candidate**, exactly as the tab-bar entry is.
>
> **Round twenty-five ran 2026-11-16 and took an inherited candidate — the first in seven
> rounds.** It is `prd/39-the-word-that-names-two-unions.md` and **plan 53**; the user chose the
> `kind` collision over the one other entry left. **The entry was accurate and incomplete, in that
> order** — the reservation at `GLOSSARY.md`:114 is real, `seriesStatus.ts`:15 does collide with it,
> and the documented error it cites holds. What it misses: **the two unions share their values, not
> just the word** (four of `ManualStatus`'s five strings are character-identical to four of
> `SeriesStatus['kind']`'s six), which is why its "148 occurrences" measures nothing; and **the
> glossary already owns the word** (:71's **Status** headword) *and* already answered this question
> the other way (its header declares *Watched* as one word in two namespaces). **The asymmetry is
> the thing to carry forward:** the status discriminant is never persisted, so it is the only
> renameable side — and `type` and `state` are both taken, so it is also the side with no better
> name. **A round can be carried by an entry that was right, if the reading finds what the entry
> left out.**
>
> **Round twenty-six ran 2026-11-16 and took the last inherited candidate, emptying the list.** It
> is `prd/40-a-third-entry-kind.md` and **plan 54**. **Both of the entry's framings were wrong in the
> same direction — they understated it.** The cost is at **import**, not in recommendations (whose
> yield argument plan 36 disproved and `SPECS.md`:166 still repeats); the dropped set is **five and
> open-ended**, not the four the spec names, because the mechanism is an allowlist of two; and the
> entry's own proposal — add the third kind — **cannot be done safely today**, since all fifteen kind
> sites are boolean `===` tests, so a third value compiles clean and derives `WATCHED` for a series
> with an unticked entry in it. **The one genuinely new reading is that the two kinds are roles, not
> media** (chain-forming vs attaching), which is why ONA/OVA/special may need no third kind at all.
> **Two sweeps are now paid for and should not be re-run:** the fifteen-site kind census and the
> two-halves vocabulary radius (9 non-test, 14 test files).
>
> **Round twenty-seven ran 2026-11-18 and brought its own candidate — the eighth time in nine
> rounds.** It is `prd/41-the-export-that-says-nothing-happened.md` and **plan 55**. The user chose
> it over all three inherited entries. The reading started from `SPECS.md` §8, the app's one write
> path, and what it found is **not a compliance finding but a plain false statement to the user**:
> - **`mal-push`'s loop writes as it goes**, so every PUT that returned before the invocation died
>   has already changed the user's real MAL list — yet `index.tsx`:266's catch-all says
>   *"Couldn't export to MyAnimeList. Your list wasn't changed."* **It is reachable with no crafted
>   input**: a dropped connection mid-call leaves the function running to completion at Supabase
>   while the client resolves to an error, so the push can **fully succeed** and the user be told
>   nothing happened. On the one action in the app that edits state outside it.
> - **The census is the other half, and it is a clean inversion.** Of the thirteen Edge Functions,
>   **`mal-push` is the only one that reads a client body and validates nothing** — its
>   `const { targets }: { targets: PushTarget[] } = await req.json()` is a type annotation, erased
>   at build. Both sibling *read* proxies guard their single field (`typeof id !== 'number'` → 400);
>   `taste-profile` and `taste-candidates` have 7- and 9-branch `readPayload` gates. The one *write*
>   proxy guards none of its three fields, and `malPutAuthed` interpolates its path raw.
> - **What that reaches was deliberately understated in the PRD, and the sign-off should keep it
>   that way.** The caller holds their own OAuth grant against their own list, so it is **not**
>   privilege escalation; and `manga/{id}/my_list_status` and `dropped` are both *documented*, so
>   §3(a)(xii) does not collapse the moment one is sent. The real bite is **where a promise lives**:
>   §8:205/:207/:211 describe the scope as a property of the application, and it is a property of one
>   client-side function the Edge Function's own header says it does not consult.
> - **One thing the round cleared:** the *field set* is already enforced server-side — `malPutAuthed`
>   is handed `{ status }` and nothing else — so §8:205's "never touches score, dates, episode
>   counts, tags, or comments" holds and needs no new mechanism. **The value and the path are the
>   unguarded parts**, which is what keeps the plan to two steps plus trimmings.
> - **Found and deliberately left out: `mal-discover` is unvalidated too** (`body.year`/`body.season`
>   straight into a path, `rankingType`/`query` into params). It is a public read proxy with no
>   token and no write, so it is `prd/41` **q6**, recommended out of scope with its own owed entry —
>   recorded here so the finding survives whichever way q6 goes.
> - **Its q1 is a vendor read asked alone, the fifth in a row to be shaped that way**: whether a
>   serial loop of N PUTs at up to 20s each can hit a Supabase execution ceiling. Nothing in
>   `docs/research/` covers it. **It forks the plan's shape** — two steps if unreachable, three or
>   four plus success criterion 7 if not — and **its other half is the user's**: what N the Export
>   dialog shows on their own library.
>
> **What round twenty-two's own candidate got wrong, recorded because the standing warning is about
> the list and this is the third round running where the error was mine instead.** The description I
> put up for the user named the 12 dangling paths and the 4 false SQLite claims and **missed Class A
> entirely** — the seven "plan doc" citations, which on reading turned out to be the largest
> reader-facing half of the three. It was found only after the user had already chosen, by following
> one more citation in a file I was reading for a different reason. **The pick was right for a reason
> the pitch did not contain.**
>
> **`prd/32` q5's duplicate-icon cleanup is no longer a candidate of its own — plan 47 absorbed
> it.** It was blocked on one unread vendor fact (what Expo and the two stores require of an icon),
> which is exactly `prd/33` q1; `prd/33` q6 recommends `favicon.png`, the third 4.28 MB copy, as a
> follow-up to be named the day plan 47 lands.
>
> **Not a PRD candidate: the tab-bar label clipping.** Measurement has not reproduced it at any
> height from 900 down to 240, so what it needs is the user's own `window.innerWidth/innerHeight`
> and zoom level — ask for those, do not design a fix.
> ~~**a sign-off, and there are now two waiting.**~~
> ~~**plan 40 step 1 — put `prd/26`'s seven questions to the user.**~~
> **Owed check N is 8 of its 9 clauses already cleared by script** — only the Recommended grid is
> left, which needs the user's own MAL-linked library.
> ~~nothing — go to `CHECKS.md`.~~ **Plan 39 (`prd/25-even-gutters.md`) was signed off and built out entire that day**,
> both steps: the column arithmetic as a pure function (`src/domain/cardGrid.ts`) and the capped,
> centred column wired into both wide-web grids. **Owed check N is the user's**, and it is the only
> thing plan 39 has left. Its step 2 was briefly blocked on a decision the PRD's chosen mechanism
> had got wrong — capping a left-aligned box renders pixel-for-pixel what an uncapped one does —
> and that decision was taken the same day (cap and centre the column; the Catch up band narrows
> itself).
> ~~**nothing — go to `CHECKS.md`.**~~
> `prd/22` step 2b (the any/all toggle) **landed 2026-11-14**, and it was the last step anyone could
> take without a decision first. Plan 38 is now complete in code; `prd/22` has no step left.
> **Everything else that landed 2026-11-14, for context:** `plan 38 step 1` (the genre dialog's
> missing `ScrollView`) landed and **its check J passed the same day**, by script on a guest and
> mutation-checked against the broken code (9 of 9 fixed, 4 of 9 broken).
> **Plan 37 steps 1 and 2 also landed 2026-11-14** — the sign-off (four answers in `prd/21`, Q3
> taken *against* the recommendation) and the `[plan37 probe]`. **Step 3 is gated on the user
> reading the probe's numbers off their own library: owed check K.** Plan 38 steps 2 and 3
> (genre search, an any/all toggle) have their PRD — **`prd/22-genre-dialog.md`, signed off
> 2026-11-14, all seven answers as recommended.** Its **step 2a (the search box) is built**; owed
> check L is the user's. **Its step 2b (the mode toggle) is built** — owed check M, also the
> user's. It **amended a recorded OR decision**, as *adding* the second meaning with OR still the
> default, so a library that never touches the toggle sees exactly the list it saw before.
> **Then the checks, and all six remaining ones are blocked on the user.** `CHECKS.md`’s "What is
> left" names the four things only they can do, cheapest first: restore the real `GROQ_API_KEY`
> (unblocks owed **A** and **I**, which then run unattended), push (unblocks **35**), add an
> untracked show to their MAL list (unblocks **13** and half of **14**), or sign in to MAL in a
> browser (the other half of **14**). **If they have just done one, run what it unblocks and nothing
> else; if they have not said, name the four and ask — do not pick one.** Owed **H**’s hearing clause
> is on none of those lists: `Samsung_Galaxy_S21` has no Play Store, so TalkBack cannot be installed.
> **The five things the user raised on 2026-11-10/12 are all in "What is still owed"** — the ×
> landing where you were last, the share page reading too small, multiple drop reasons per show,
> "For you"’s uneven grid gutters, and the tab-bar label clipping that measurement has **not**
> reproduced. **None is scheduled, and that is deliberate, not forgotten**: each needs a PRD or a
> decision before it becomes a step. Only the genre dialog was promoted to a plan, because it was a
> plain defect with its cause in the code.

**How this file is kept.** It holds only work that is **not yet done**, plus the debts a finished
step handed forward. **A step that lands is compressed to one line the same day** — its name, its
date, nothing else. What it found, what its tests would catch, and the check the user ran belong in
the code, the tests, the PRD or the commit message, each read by whoever needs it rather than by
everyone. Anything a finished step left **unfinished** is the one thing that survives it, and moves
to "What is still owed" or into the step that will pay it. This file is read whole by every session
that asks what to build next, so a paragraph about work already done is charged to every future
session.

**It is tracked, unlike EaseSalary's.** That project keeps its build plan untracked because it means
nothing outside one working copy; here there is one developer and one machine, and a file that
survives a fresh clone is worth more than the tidiness. Gitignore it if that stops being true.

**The ordering principle:** get a correct, verifiable result as early as possible, then make it
touchable. Everything that works without a model ships and is verified before any model exists, so
each feature is complete and useful even if the steps after it are never built.

**Two standing rules, from `CLAUDE.md` and the practices adopted 2026-10-11.** Every step ends with
a check the user runs — written as what to open or press and what failure looks like — and nothing
is pushed until they confirm it. Every expected test figure is derived on paper from the inputs,
never read off what the implementation returned.

---

## Current state, 2026-11-07, with 2026-11-08 on top of it

> **This file was compressed on 2026-11-07, from 305KB to roughly a third of that**, because the
> rule two sections up — a landed step becomes one line the same day — had not been kept for a
> month, and every session told "continue" was paying for the arrears. What went: the per-plan
> narratives of finished work (plan 28 alone was 42KB for a plan with nothing left to build), four
> stacked and superseded "what to build next" banners, and every figure that had already been
> restated correctly somewhere else. What stayed, untouched: **the check gate in full**, including
> its per-line detail bullets, and **"What is still owed"**. What was added: **"Checks that are not
> gate lines"**, below the gate — because the gate was never the complete list of outstanding
> checks, and compressing the sections that held the other eight would have lost them. The
> reasoning that went is in `git log`, the PRDs, `DESIGN.md`, `GLOSSARY.md` and the code comments,
> each read by whoever needs it rather than by everyone.

~~**Nothing is buildable by a session. Say so, and ask.**~~ **Superseded 2026-11-08's fifth sitting:
plan 32 step 2 is buildable once its sign-off lands** — see the paragraph below. The instruction is
kept, struck through, because it is what produced plan 32 and will be live again the moment that
plan is built out. **Say so and ask is the fallback, not the default, whenever a plan has steps
left.**
**It is live again as of 2026-11-10**, plan 36 step 3 having been the last unbuilt code in the file:
all nine remaining sections are checks, decisions or conditions. **The asking it produced the same
day was round twelve, and it produced plan 37** — so there is now a tenth section with code in it,
and it is unbuildable only until its step 1 is signed off. The one exception is not a step and
needs no sign-off — **both `[plan36 probe]` lines come out** once plan 36 step 3's check has been
run, and that is a deletion, not work to schedule. The one small exception this block used to name — the false `DESIGN.md` sentence plan 26's
review found — was built 2026-11-08 and is gone from here; what it left owed is in "What is still
owed".

**That instruction has now produced work seven times, and the asking is why.** An empty list is not a
dead end: a session puts the sign-off-gated items to the user with each one's real open questions
attached, and the answer is the next step. Round one produced **plan 21** (forgot password, all four
steps, 2026-11-07). Round two produced **plan 19 step 2** — which turned out to have no open
questions of its own, so "needs sign-off" in this file does not always mean "needs a decision".
Round three put step 3's actual decisions up and **found a question the PRD had never asked** (what
the persister writes to disk; the answer — an allowlist — became the shape of the code). Round four
produced **plan 25 step 1**, the region wizard, and found both a step the PRD had no route for on
this machine and three things it had wrong. Round five produced this compression. **Round six produced
plan 2 entire** (2026-11-08, both halves), and the asking found three things that plan had never
said: its "roughly halves" claim was false of the move it described (§1–§9 is 37% of `CLAUDE.md`,
not half); **27 source comments cite `CLAUDE.md` by section** and would all have been stranded
silently; and its second half named two files that **nothing loads** — `docs/agents/*.md` reaches a
session only through an `## Agent skills` block in `CLAUDE.md`, which the plan never mentioned, so
the step as written would have produced two documents no skill ever opened. **Read the candidate
closely enough that the asking can find what it is missing** — that is where five of the six went,
and plan 2 was the one where reading the *skills* mattered as much as reading the plan. **Round
seven produced plan 25 step 3** (2026-11-08), where the asking's four questions were all answered
with the recommendation and the step landed the same sitting — but the *step* then overturned six
things this repo believed about the MAL licence and found four obligations it had never read. The
lesson from round seven is the inverse of round six's: the candidate was read closely and had
nothing missing, and it was **the primary source behind it** that had never been read end to end.

**The candidates — now one, plans 2 and 25 both having cleared:**
- **Plan 3** — the region move. `prd/8-closer-region.md` is written, `scripts/region-cutover/`
  now holds the wizard that runs it, and it stays **last behind the gate** regardless. It is not a
  candidate a session can take: the gate has 12 checks left and the move is pinned behind all of them.

**Round eight, 2026-11-08's fifth sitting, produced the §4(f) comparison** —
`docs/research/mal-privacy-policy.md`, MAL's own privacy policy read end to end against our notice,
which is the second of the three obligations plan 25 step 3 found with no step anywhere. Its check is
under "Checks that are not gate lines"; what it owes is in "What is still owed", under §4(f). **The
asking also settled the one decision the §4(b) notice draft had left open: §4(c) is built before the
notice is sent**, so the order is now §4(c) → send → the Render deploy, and the next plan to write
is §4(c)'s, whose four open questions are recorded with it. **What the round found that the
candidate had not said** — the lesson this block keeps asking for — is that §4(f) is **two** duties,
not one: besides the unmade comparison, it requires consent *before sign-up*, and the Library's gate
tests `session` first, so the account exists before the notice is shown on all three auth paths. And
the comparison's own result inverted the expectation: where our notice speaks it is **more**
protective than MAL's, and all five shortfalls are silences.

~~**So one thing is buildable now, for the first time in four sittings: plan 32 step 2**, once step 1's
sign-off lands.~~ **Spent 2026-11-09: plan 32 is built out** (steps 2 and 3 in one commit, their two
checks unrun), and step 4 is the user's own act. The sentence is kept struck through because it is
the shape this banner takes whenever a plan has steps left.

**Two things are buildable as of 2026-11-09, and round nine of the asking is what produced them.**
Told "continue" with plan 32 finished, the session put the three unscheduled candidates up with each
one's real cost attached, and the user took **two**: the font payload and consent-before-sign-up. So
there are now two written, unsigned PRDs, each of whose **step 1 is its sign-off** -
`prd/17-font-payload.md` (plan 33) and `prd/18-consent-before-signup.md` (plan 34). **Both were signed off the same
day, and plan 33 was built out entire in the same sitting** — all three steps. **Plan 34 was built
out the same day too**, all three of its steps: the pure destination function and the device-level
acceptance record, then the gate and the pre-session notice. **Nine checks are now outstanding**, all
the user's: plan 32 steps 2 and 3, plan 33 steps 2 and 3, plan 34 steps 2 and 3, plan 35 steps 2
and 3 — that one the only check that needs TalkBack — and plan 36 step 2, which is a number to read
off the Metro console and hand back. **Eleven as of steps 4 and 5**: step 4's check is a document
read needing no device at all, and step 5's is a Discover search on a local dev server.
**Still eleven as of 2026-11-10**, and the composition changed rather than the count: plan 36 step 3
added one, and step 2's was **superseded by it** — step 3 landed without that baseline, so the two
probe lines are now read together in a single refresh. One of the eleven wants a `supabase functions
deploy` before it can be run.

**Round twelve, 2026-11-10, produced plan 37** — recommendation supply, taken over arc tracking
for three more shows and the §4(f) minimum-age gap. `prd/21` (deleted — see the citation key) is written and
**unsigned**, so its step 1 is the sign-off and nothing is buildable until that lands.
**What round twelve found that the candidates had not said**, one per candidate, and the taken one's
is in the entry below: the **arc** entry's "one array plus a map lookup" omits that arc progress is
invisible outside the Detail screen — `nextArcWatchState` collapses arcs to `WATCHED`/`UNWATCHED`, so
eleven of twelve arcs ticked derives as `UNWATCHED` and the Library row, the meter and plan 35's new
spoken phrase all report nothing watched; one show with that defect is a quirk, four is the feature's
main surface being silent. And the **minimum-age** gap is not open on all three auth paths: "Continue
with MyAnimeList" sits behind MAL's own §11 parental-consent gate by definition, so what is actually
unmet is email/password and guest. Both remain unscheduled, both now with that finding attached.

**Round ten of the asking followed immediately, and produced plan 35** — the Progress Meter's
silence to a screen reader, taken over the §4(f) policy-change half (which needs a migration) and
the `ova`/`ona` grouping gap. `prd/19-the-track-nobody-hears.md` is written and **its step 1 was
signed off the same day**, all three questions with their recommendation — and **steps 2 and 3
landed the same day too**, so the plan is built out and `prd/19` owes only its two checks.
`spokenProgressPhrase` and `meterAnnouncement` with 26 tests, then the phrase into the two Library
labels and the reconcile row.

**Round eleven followed immediately and produced plan 36** — the media types `groupIntoSeries`
cannot turn into rows, taken over the §4(f) policy-change half, the login screen's mark and
recommendation supply. `prd/20-the-types-nobody-groups.md` is written and **unsigned**, so a session
told "continue" put its four questions up, took all four with their recommendation, and built
step 2 the same day.
**What round eleven found that the candidate had not said** — three things, and the first changes the
whole shape of the plan. **The cheap half as the entry prescribes it recovers no yield**: the pool is
chosen before any media type is known, and nothing downstream of the detail fetch displaces a row,
so filtering there saves a ranking slot and nothing a user can see. **Two places are genuinely
free**, and neither is where the entry pointed: the generator's prompt (which is told to prefer
obscure shows, and ONAs are disproportionately obscure) and its resolve step (where `media_type` is
already in `BROWSE_FIELDS`). And **the same drop is user-visible on Discover**, where searching for
an ONA returned an empty list naming the wrong cause — `src/domain/emptyReason.ts`'s own rule, broken
on its own screen. **Fixed 2026-11-09 by plan 36 step 5**, which is the one part of this plan that
reached a user-visible defect; its check is below. The round also corrected two stale "What is still owed" entries: three of the five
§4(f) shortfalls were closed by plan 32, and the ONA entry's own mechanism is an allowlist of two
media types rather than an exclusion of four.
**What round ten found that the carried entry had not said** — four things, all in the PRD's own
section for them, and three change what gets built. The prescribed fix ("the counts phrase in those
three `accessibilityLabel`s") **double-announces if taken literally**, and the two sets of numbers
can disagree, because `statusLabel` reads the consecutive run while the meter draws the plain tally.
The gap is **not** "manual statuses" as both this file and `DESIGN.md` describe it — it is every
kind but `WATCHED_PARTIAL`, which leaves a manual `WATCHED` or `PLAN` unfixed and files
`WATCHED_FORGOT` under a heading it does not belong to. `WATCHED_FORGOT` is a **conflict** rather
than a case, since plan 28 step 3 deliberately suppresses exactly the counts this would announce.
And `progressPhrase` is written for the eye: "3/5 seasons" is read aloud as "three slash five". **What plan 33 leaves behind is two
unrun checks**, both in the section above, and step 3's needs a judgment no test can make: whether
the reflow as the body face swaps in is acceptable to look at.

**What round nine found that the candidates had not said** — the lesson this block keeps asking for -
is in the font one, and it is the kind of error that would have been charged to the step rather than
to the entry. "What is still owed" said the ~39 MB of dead font weights was "all behind
`_layout.tsx`'s blocking spinner". It is not: the spinner waits on `useFonts(fontsToLoad)`, which
names **eight** faces, and the sixteen dead ones are never loaded on any platform. They are download
and install weight. So the bundle fix and the paint fix are **two different wins with two different
beneficiaries**, the measurement supports only the first, and the step as deferred invited a session
to deliver one and report the other. The second finding is smaller and the same shape:
`src/theme/fonts.ts` claims its `Platform.OS === 'web'` guard "keeps this out of the native bundle",
which it does not — native ships 41 MB of Shippori Mincho it can never draw, because a static import
of a barrel full of module-scope `require()`s is in the graph whatever the runtime guard says.

**Nothing was buildable as of 2026-11-08's fourth sitting: plan 31 is built out, all four steps.**
Plan 25 step 3's reading put six wording corrections, one architectural risk and three unmet
obligations into "What is still owed", and the largest became **plan 31 /
`prd/15-server-side-storage.md`**, whose **step 1 was signed off the same day**. The central question
— whether §3(c) reaches the app's own signed-in user's own data — was answered **broad**, which is
the harder answer and the one that removed option A's basis as a defence. **Step 2 landed the same day** — guardrail #6,
the six corrections, `SPECS.md` §8/§9, `prd/7`:179 and the research file's own two errors; its check
is a new session's reading, under "Checks that are not gate lines". **Step 4 landed in the third
sitting** — the stored `mal_username` is gone: `mal-oauth-callback` no longer asks MAL for the
`name` field, nulls the key on every sign-in and link so existing accounts lose it with no
migration, and the greeting stopped *reading* `user_metadata` too, since a session minted earlier
still carries the old value. One behaviour change fell out of it: a guest who had linked MAL used to
be greeted by name and is now "Guest". **Its check needs a MAL account and a local dev server** and
is in "Checks that are not gate lines" — the only one there that is not terminal-only. **Step 3
landed in the fourth sitting, and the asking is why.** It was blocked on the contents of a §4(b)
notice believed already sent; put to the user, the answer was that **nothing was ever sent** — the
API registration had been mistaken for a notification — which turned the draft from an update into a
first notice and unblocked the step in the same minute. `docs/research/mal-4b-notice.md` is written
and **not sent**: sending it is the user's act. **So plan 31 is built out, and what is left of it is
two checks and a decision to send.** The §4(b) duty attaches to the Render deploy this file already
owes, which is what makes the sequencing matter: settle it before that deploy, not after.

**Two items are neither code nor a choice:** **26g**, which is answered on the Android emulator
during gate line 17 rather than by reading code, and **plan 27 step 6**, which deletes
`design_review.md` once the gate lines clear — and which must **not** delete
`.design-review/capture/`, since those 37 DOM dumps came from a guest account that no longer exists.

**The useful work is the user's: 34 of the gate's 36 checks, over 37 lines.** Every one needs a
browser, an emulator or a MAL account. **The order to clear them in is a block at the top of the
gate** (agreed 2026-11-07), and the one thing to carry from it here: **check against a local dev
server, not the deployed site.** `origin/master` sits at `6c9bd9f` (2026-10-16) while `HEAD` holds
nearly everything these lines cover, so most of the list would fail against the deploy for the
wrong reason.

**The repo, as of 2026-11-10:** `tsc --noEmit` clean, **1,078 tests over 75 suites** — plan 36
step 3 added `__tests__/generatedPicksGroupable.test.ts`'s 6, and before it plan 36
step 5 added `__tests__/discoverEmptyCause.test.ts`'s 18 (and re-pinned two assertions in
`emptyStateCause.test.ts` rather than adding there), before it step 4's reading added 7 (four in `vendorFacts.test.ts` pinning the new citation, one more from its
self-extending per-reading `it.each`, and two in `groupableMediaType.test.ts` from the documented
`unknown` the enum reading added), and before it plan 34
added `__tests__/consentGate.test.ts`'s 18 and `__tests__/consentBeforeSignup.test.ts`'s 17 across
its steps 2 and 3, before it plan 33 added
`__tests__/fontPayload.test.ts`'s 15 across its two steps, and before that plan 32 step 2
added `__tests__/contact.test.ts`'s 18. Before that, at 2026-11-08's fifth sitting,
**934 tests over 67 suites**
— the one new test since the fourth sitting was added by **no one**: `vendorFacts.test.ts`'s
per-reading `it.each` covers three `docs/research/` files now that the §4(f) reading is one of them,
which is that mechanism working as intended. Counting from the fourth sitting,
**933 tests over 67 suites**
(`__tests__/vendorFacts.test.ts` is 29 of them — 10 from plan 25 step 3, 12 from plan 31 step 2, 6
from step 3, and one more because its per-reading `it.each` now covers two files;
`displayName.test.ts` is 12, three of them plan 31 step 4's),
**The unpushed-commit count is deliberately not written here any more.** Run
`git rev-list --count origin/master..HEAD`. It was over a hundred and climbing on 2026-11-09, and
`origin/master` has not moved since `6c9bd9f` (2026-10-16). **Why the number is gone rather than
corrected:** it said 100 against an actual 105, because each sitting added its own commits to a
figure it had not re-counted — and the sitting that fixed it to 107 made the line wrong again with
its very next commit. A figure that is stale one commit after it is written does not belong in a
file that is read whole and edited by every sitting. And **git push permission is still spent** — it was granted
for a backlog that no longer exists. Ask before committing anything further, and ask before pushing.

**If another session may be writing this file**, guard every write on an md5 of the file as the two
sessions of 2026-10-23 did, and claim a plan number by message rather than assuming the highest.

## Deleted PRDs, and where to read them — **the citation key, added 2026-11-27**

`CLAUDE.md` says a `prd/N-name.md` is deleted once its last step lands, and a few hundred source
comments cite those files by number — `prd/48 q2(a)`, `prd/44 criterion 2`, `prd/21`’s criterion 5.
**This table is what keeps those citations resolvable, and it exists so that deleting a PRD costs
one row here instead of a rewrite of every comment that names it.** That rewrite is not a
hypothetical cost: doing it by blanket substitution is what broke thirteen pointers on 2026-11-25,
which then needed a check, which failed its own first run, which needed a mutation check. A
citation key has no substitution step to get wrong.

**So do not "fix" a `prd/N` citation in source by editing it.** The number is a stable reference;
this table says where the document went. A citation only becomes wrong if the *fact* it names
changed, which is a different repair.

| Cited as | Plan | Read it with | What it was |
|---|---|---|---|
| `prd/21` | plan 37 | `git show 0d91049:prd/21-recommendation-supply.md` | Recommendation supply. Step 3 closed as abandoned 2026-11-23; the rest built. |
| `prd/30` | plan 44 | `git show 0d91049:prd/30-doubled-figures.md` | The share row printing its figures twice. Built entire 2026-11-26. |
| `prd/44` | plan 58 | `git show 0d91049:prd/44-the-remove-that-says-nothing.md` | A failed Remove that said nothing. Built; its net is `__tests__/writeFailuresReported.test.ts`. |
| `prd/48` | plan 62 | `git show 0d91049:prd/48-the-rows-the-sweep-does-not-name.md` | The two tables `delete-account` never swept. Built entire 2026-11-27. |
| `prd/55` | plan 69 | `git show 0d91049:prd/55-the-cover-from-the-entry-before.md` | The entry popup drawing the previous season's cover. Built entire 2026-11-26. |
| `prd/57` | plan 71 | `git show 0d91049:prd/57-the-failure-that-reads-as-an-absence.md` | A load failure rendering as an empty space. Built entire 2026-11-26. |

**The commit is the one before the deletion, so every pointer resolves at any later HEAD.** A
future deletion adds its own rows with its own sha rather than re-pointing these.

### Three were held back, each for a reason already written down

- **`prd/31`** (plan 45, built) — `prd/42` cites it **six times** and *reasons about it*, including
  an open question on build order against plan 45. Not a background reference.
- **`prd/56`** (plan 70, built) — `prd/59` tells its builder in as many words to **"read `prd/56`
  finding 5’s role/attribute table before designing"**, and plan 73 is awaiting sign-off. This is
  exactly the `prd/26` shape: a PRD about to be built from is the worst document to churn.
- **`prd/38`** (plan 52, built) — **sixteen citations across six source files**, naming specific
  numbered items (`success criterion 5`, `constraint 6`, `q2`’s "both" half), plus two in
  `prd/15`, the §3(c) document. 451 lines is not worth touching the OAuth callback and that file
  in one sitting. Deferred, not declined.

**And `prd/26` stays, unchanged from the 2026-11-23 answer**: `prd/28` cites it and plan 42 is
unbuilt.

## Standing lessons, kept because each was learned the expensive way

> ### A check whose subject is a document is not written — **decided 2026-11-27, by the user, as a class**
>
> **The rule:** a check hands the user something to *do with the app* — a screen to open, a button
> to press, a command to run, a number to read off a device. **A check that asks them to read a
> document and confirm it says what it says is not written at all.** That includes provenance-pointer
> sweeps, citation audits, "confirm this compression was lossless" reads, and any check whose pass
> condition is agreement about prose.
>
> **Why, and it is measured rather than felt.** Of the four checks cleared on 2026-11-25, **three
> were checks on documents, not on the app** — and the loop was visible in them: deleting a PRD
> re-pointed citations by blanket substitution → that broke thirteen pointers → which needed a check
> → which failed its own first run → which needed a mutation check. Each round produced more document
> than it corrected. On 2026-11-27 the paperwork measured **41,998 lines of Markdown against 45,582
> of source (92%)**, up from 69% two days earlier; by bytes the documents had overtaken the code.
> The user was offered this and the shrink together and took both.
>
> **What replaces it.** Where a documentation fact is worth holding, it is held by a **test** —
> `specsPointers.test.ts`, `agentPointers.test.ts`, `vendorFacts.test.ts` and `deadCode.test.ts` all
> already do this, cost nothing per run, and fail in CI rather than in a sitting. Where no test can
> express it, **the fact is written once and not verified again.** An unverifiable claim in a
> document is cheaper than a standing obligation to re-read it.
>
> **What this does NOT touch:** a check on app behaviour that happens to involve reading something
> on screen (`AI`’s sentence, `AH`’s message, `AV`’s wording) is a check on the app. The subject is
> what matters, not the medium.

- **The emulator is the user's to start, and so is Metro. Established 2026-11-12, after an agent
  booted the AVD unasked.** The user had chosen "run check 28 in full", and the agent read that as
  covering the boot; it did not, and the two options put to them the day before had said as much —
  the agent runs the commands, the device is theirs. **So: never run `emulator`, never start a dev
  server or a native build against a device, on any general-sounding go-ahead.** Say the check needs
  a device and wait. The narrow exception is an explicit yes to that specific thing, asked for in
  the moment. Related, and the reason this is cheap to honour: **check whether a server is already
  up before starting one** (`netstat -ano | grep ":8081"`) — on 2026-11-12 one was, and an agent's
  `expo start --web` found the port taken and skipped, which is the good outcome only by luck.

- **A stopped tool call may have already done its work, and git can be left mid-write.
  2026-11-12.** A `git commit` interrupted between writing the object and updating the ref left
  `.git/refs/heads/master` as **41 bytes of blank space** — the right length for a ref, no content —
  and every git command answered "your current branch appears to be broken". Nothing was lost: the
  commit object, its tree and the reflog were all intact. **The repair is to read `.git/logs/HEAD`
  for the last SHA and write it back**, and it has to be a direct write of the file, because
  `git update-ref` reads the existing ref first and refuses one it cannot parse. **The general
  lesson is the first sentence**: after an interrupt, check what landed before redoing it.

- **Playwright is installed and `scripts/capture/shot.mjs` is committed, 2026-11-12 — and the
  committing is the point.** The October capture set was driven by a `cdp.mjs` that was never
  committed, so the tooling vanished and `.design-review/capture/` has only 390×844 and 1440×900 in
  it to this day. The script prints a label's box **and its nearest clipping ancestor**, because a
  clipped label keeps the box its text wants — the container is what is short, so measuring the
  label alone is how a clipping bug hides from a capture run. It earned itself immediately by
  **failing to reproduce** a reported tab-bar clip at every height from 900 down to 240, which
  turned a confident defect entry into an honest open question.

- **An emulator can run a three-month-old bundle while Metro serves the current one, and nothing
  on screen says so. Cost an hour on 2026-11-10, mid-Sitting-C.** The device rendered
  `Or create/log into an account` — a string the source replaced on **2026-10-22** — and the Library
  came up as a 2-series list under a `2 · 1 watched` header instead of the 77-series rollup. **It was
  a different build, not different data**, and the giveaway was copy, not layout.
  **Two causes, and both will recur.** First, `npx expo run:android` launched the dev client with
  `url=http://192.168.1.204:8081` — the **host's LAN IP**, which an emulator cannot reach. The first
  launch survived only because it fell back to `10.0.2.2:8081`. Second, relaunching the app any
  other way (`am start -c LAUNCHER`, the launcher icon, `monkey`) carries **no Metro URL at all**, so
  the dev client loads the stale `index.android.bundle` left in
  `android/app/build/generated/assets/react/release/` — dated **Aug 14** on this machine, and
  containing the pre-10-22 string.
  **So: never relaunch the app from the launcher during a check sitting.** Use
  `adb shell am start -a android.intent.action.VIEW -d "animetracker://expo-development-client/?url=http%3A%2F%2F10.0.2.2%3A8081"`,
  which pins Metro explicitly and is what restored it.
  **And the way to prove which build is on the device** — worth doing once at the start of any
  emulator sitting, because every gate line below is void if the answer is wrong: pick a string the
  working tree changed recently, `curl` Metro's bundle
  (`http://localhost:8081/node_modules/expo-router/entry.bundle?platform=android&dev=true&minify=false`,
  ~11 MB, several minutes) and grep it for the old and new forms, then `uiautomator dump` the device
  and grep for the same two. Metro having the new string while the device shows the old one is the
  whole proof. **Check 28's `npx expo prebuild --clean` is what clears that stale artifact**, which
  is a second reason to run that line early rather than last.
- **Read the PRD, not just this file.** This file once called plan 7 step 5 blocked outright by five
  open questions while its PRD said step 0 "lands whatever §7 decides" — so it was buildable all
  along, and landed the same day. The PRD wins, per `CLAUDE.md`. When this file says a step is
  blocked, check whether its PRD blocks all of it or only the part depending on the question.
- **A PRD is deleted when its last *check* clears, not when its last step lands.** That is a
  deliberate divergence from `CLAUDE.md`'s wording: between those two moments the PRD is the only
  written form of what the user is being asked to open and what failure looks like, and **19 source
  comments cite `prd/5-reconcile-at-scale.md` and `prd/6-draw-the-rollup.md` by path** (14 and 5).
  When those two go, re-point the comments at `DESIGN.md` or accept that they point into history.
- **A migration that adds a column the client immediately selects is one deploy with the
  `SERIES_COLUMNS` change**, never two. Learned on `20261019000000_reconcile_reviewed_at.sql`, where
  every library read between the commit and the push asked for a column that did not exist. A
  migration that *removes* something nothing calls can land in either order. And **`create policy`
  and `cron.schedule` are not idempotent** — never `db push` here expecting a no-op.
- **Deploy Edge Functions with `--use-api` on this machine.** Docker is not installed, and the
  default path fails in a way that is easy to scroll past. The same absence is why
  `supabase db dump` is not the region move's data route (`prd/8` §8 step 6).
- **MAL §4(f)'s bar on handing data to third parties is qualified "obtained through the API".** That
  is what puts a user-typed drop reason and a tick-derived season point inside the signed-off model
  payload and an imported `list_status.num_episodes_watched` outside it — so episode-level progress
  is out of scope by compliance, not merely by cost, and a *user-entered* episode count would be
  fine where a backfilled one would not.
- **Reviews go before the gate is emptied.** A fix landing after a screen is checked invalidates
  that check. The corollary, from plans 20 and 24: two reviews of one range is how a 19-line gate
  becomes a 40-line one.
- **Ask simply. The user's instruction, 2026-11-09, and it is about the questions themselves, not
  about asking less.** The asking is this file's main engine — it has produced eight rounds of work —
  but a question is only as good as the answer it can get, and a dense one gets a worse answer than
  a plain one. What it was asked after: plan 32 step 1, four questions in one call, each option
  carrying clause numbers, file paths and a trade-off, so choosing meant holding the whole agreement
  in your head. **What to do instead:**
  - **Plain words in the question and in the options.** Say "no way for someone to report a problem"
    before, or instead of, "§4(c)". The clause belongs in the message or the PRD, where it can be
    read at leisure; the question is the one place it costs the reader something.
  - **One decision per question**, and as few questions at once as the work actually needs. Four
    related choices in one call is a form to fill in, not a conversation.
  - **Say what each option *does*, not what justifies it.** The reasoning is the session's job to
    have already done; what the user needs is the consequence, in a sentence.
  - **Recommend, and say why in one line.** A question with a recommendation can be answered with a
    nod; a neutral menu makes the user do the ranking.
  - **A question that cannot be made simple is usually two questions, or one that is premature** —
    one where the session has not finished its own reading. Finish the reading first.
  **What does not change:** the things only the user can decide still go to the user — an address to
  publish, a product call, anything outward-facing. Simplify the question, never the decision, and
  never resolve a real ambiguity by picking quietly.

- **Two rules about *which* question to ask, and in what order — both learned by a plan that nearly
  built the wrong thing. Eight PRDs cite them, which is why they are here rather than in a plan
  section.** **A question whose two answers share a symptom must be asked on the cause** (plan 43's
  q1, 2026-11-15): the first answer named the landing — *"it went to the Library top"* — which
  **both** branches produce, so taking it at face value would have closed the plan with no code
  against a complaint that was live. The distinguishing fact was never where you land but **how the
  series page had been opened**, and asking that separately is what found the bug. **And when one
  question's answer changes what another question costs, ask them in separate rounds, dependency
  first** (plan 46, 2026-11-16): "how much headroom" decided what "which format" could even be, and
  asking both in one round would have produced a 512px PNG and a success criterion quietly relaxed
  to fit it. **A criterion that moves to accommodate an answer is the failure this ordering
  prevents.**

- **"Read the source, never answer from memory" covers our own installed packages, not only a
  vendor's pages. Plan 46, 2026-11-16.** `prd/32` recommended PNG over WebP on the ground that
  WebP rendering "has not been verified here" — and four greps of `node_modules` settled it:
  `expo-image` 57.0.2 declares `SDWebImageWebPCoder` in its podspec and registers it
  unconditionally at module init, Android decodes through Glide, web renders a plain `<img>`, and
  `webp` is in Metro's default `assetExts`. **A PRD's own hedge about a package we have installed
  is a grep, not a risk.**

- **What a source-text test has to do in this repo, paid for four times over.** These tests are the
  main verification route for anything with no render harness, so each rule below cost a green suite
  that proved nothing:
  - **Strip comments before asserting anything** (plan 68, 2026-11-23). All three of
    `__tests__/announcedControls.test.ts`'s negative assertions failed on their first run **against
    comments** — each edited site explains in a comment why it does *not* use the prop the test
    forbids. An absence claim over raw source is really the claim "nobody has written this word
    down", which is not the claim. The **positive** assertions need the same treatment for the
    mirror reason: `toContain` is satisfied by a comment mentioning a prop, so a label could be
    documented and never rendered with the suite still green.
  - **Match with `[^\r\n]*` over the whole string, never `/.*$/` per line** (plan 68). **The repo
    has mixed line endings** — `app/series/[id].tsx` is CRLF while `app/reconcile.tsx` and
    `app/onboarding/new-shows.tsx` are LF — and without the `m` flag the `\r` left by a split on
    `'\n'` is in the way of `$`, so the first stripper silently stripped nothing on one file of
    three and the test reported what looked like a defect in the code.
  - **A mutation check must assert that its own mutation applied** (plan 68). One mutant's pattern
    spanned a line break with `\n` against the CRLF file, `replace` changed nothing, the suite
    stayed green, and for a minute that read as a hole in the test.
  - **Count occurrences rather than asserting presence, the moment two call sites agree** (plan 48
    step 5). `toContain` cannot tell one file drawing the mark twice at the same size from drawing
    it once, so the pair step 5 had just collapsed could have drifted apart again silently.

- **"Every expected figure derived on paper" covers a test's *inputs* too, not only its expected
  values. Plan 43, 2026-11-15, and the gap cost eight weeks.**
  `__tests__/backDestination.test.ts` hand-built every fixture from Expo Router's route tree — and
  the route tree is *right*. But the function is never handed the route tree; it is handed the
  one-route `__root` slot above it. The expected values were derived exactly as `CLAUDE.md`
  requires; the **input shape** was assumed, and nothing in the discipline catches that. Four
  pre-existing tests fail against the old code once fed the real shape, which is the proof that they
  had been testing a state production never produces.

## The check gate — all thirty-seven clear before plan 3 starts · **34 of 34 clear — THE GATE IS EMPTY, 2026-11-23.** 13, 14 and 35 were all run by the user and reported passed in one sitting, together with every lettered check outside the gate; 13 finally got the untracked MAL show it was waiting for, 14 got a MAL password typed at a keyboard, and 35 ran on the deployed site without a push because `app/reset-password.tsx` is already in `origin/master`. **Plan 3's region move is unblocked.** · *(previously 31 of 34, 2026-11-14)* — *the headline read "thirty-six" until 2026-11-10; the lines are numbered 1–37 with no gaps and always were, the count having gone unupdated when line 37 was added 2026-11-07. The count drifted again and was recounted off the boxes on 2026-11-13: it read "25 of 37" while 29 lines were ticked, so **count the `- [x]` lines rather than editing this number by hand**. The three left are 13, 14 and 35 — 16, 17 and 18 were dropped from the gate on 2026-11-14 (see below), which is why the denominator moved from 37 to 34.*

**`CHECKS.md` is this gate rewritten for the person running it** (2026-11-10), grouped by sitting
and written as open / look for / fails if. **A tick lands in both files in the same sitting**, and
this one wins any disagreement. It also carries the nine checks under "Checks that are not gate
lines" below, marked as not blocking the move.

**Decided with the user 2026-10-20: nothing of the region move begins until this list is empty.**
A half-verified app across two live Postgres projects is how a defect gets blamed on the move. Tick
them here; **what to look for and what failure looks like is in the bullets below**, one per line
here. Eight sittings, ordered so each setup is paid for once.

> ### The order to clear these in, agreed with the user 2026-11-07
>
> **Nothing is left to build, which is the condition that makes clearing worth doing.** The
> sequencing argument under plan 20 is that a fix landing *after* its screen is checked invalidates
> that check — so a clear is only worth starting when the build list is empty, and it now is.
> Nothing will land mid-clear unless the user asks for it.
>
> 1. **Line 34 first.** Two minutes in the Supabase dashboard, no code in it, and **it blocks line
>    35**. The only line here that can be done out of order for free.
> 2. **The browser sitting**, which is most of this list — then the phone register, which is the
>    second half of eight of these lines.
> 3. **Line 37's second half last, and treat it as a stop.** Signing in as a second account and
>    watching for a flash of the first one's library or share link is **the only check in this file
>    whose failure is a revert rather than a fix**. If it fails, nothing after it is worth running
>    until it is sorted out.
>
> **Check against a local dev server, not the deployed site — `origin/master` is three weeks behind
> `HEAD`.** It sits at `6c9bd9f`, 2026-10-16, while nearly every line here covers work built after
> that: plans 22, 23, 26, 28, 29, 30, plan 14, 21 and all of 19. Lines 1 and 2 were clearable
> precisely because they are terminal reads with no screen in them. Checked against the deploy, most
> of this list would fail **for the wrong reason**. `npx expo start --web` on `localhost:8081` is
> current; so is a Metro reload on the emulator, since plan 19's two new packages are pure JS and
> nothing native has changed.
>
> **The one exception is line 35**, which names the deployed app. Its web half does run locally —
> `http://localhost:8081/reset-password` is in the Redirect URLs list, which is what `prd/11` q2 was
> for, and `siteOrigin()` falls back to `window.location.origin` on web. What a local run **cannot**
> prove is that the *Render* entry is right, and that is the half a phone depends on, since on
> native `siteOrigin()` returns the baked `EXPO_PUBLIC_SITE_URL`. So line 35 is either run after a
> push, or run locally and left ticked with that gap named.
>
> **Two things that are not lines here:** 26g is answered on the emulator during line 17, and line
> 26 **cleared 2026-11-11** on its look half (read half 2026-11-10, having first cleared
> 2026-11-07). Plan 28 still owes **line 13's clause** — "no row reads
> '· 0 episodes' beside an airing badge" — so `prd/10-the-second-register.md` stays. **Corrected
> 2026-11-12:** this sentence named line 15, and line 15 is now ticked. Line 13 is *blocked* rather
> than open (the MAL list has no new shows, so the screen draws no rows at all), which means the
> PRD is held by a line nobody can currently run. Worth deciding deliberately rather than letting
> it sit: either that clause moves somewhere it can be checked, or the PRD goes on the strength of
> the other nine lines.

**Grown 2026-10-22 by plan 28** (`prd/10-the-second-register.md`), from 21 lines / 20 checks to
**26 lines / 25 checks**. Nine existing lines were *amended* rather than duplicated, because eight
of that plan's items land on screens this list already sends you to — which is the whole reason the
design review ran before the gate was emptied. **Five lines are new** (22, 23, 24, 25, 26) and two
of them are their own sittings. **Plan 28 finished building 2026-10-23, so every clause on this list is now tickable**, and a line amended for it reads against the *post-plan-28* state, not the state captured
2026-10-20 — so plan 3 is five checks and one plan further away than it was. That is the cost of
the sequencing rule, taken deliberately: a fix landed after its screen is checked invalidates the
check.

**Terminal — 10 minutes**
- [x] 1. `npx jest`, then read `__tests__/reconcileQueue.test.ts`'s comments: every figure derived from the inputs, not read off the implementation. Plus prd/12 step 4: read `__tests__/entryRowShape.test.ts`'s comments the same way — its one-per-file counts of the tick row's shape come from the PRD's five surfaces and its §5 exclusions, so a count the comment cannot account for is the failure
  **Cleared 2026-11-07.** `npx jest` is 811/811 green over 59 suites. `reconcileQueue.test.ts`: all
  fifteen figures derive from the inputs on paper, the only non-trivial one included — 250 shows
  dismissed when `i % 3 === 0` is `ceil(250/3) = 84` dismissed, so `250 - 84 = 166` queued, which
  the comment states and which computes. `entryRowShape.test.ts`: its `1 + 0 + 2` over two files is
  PRD 12 §1's five-surface table minus §5's two exclusions — one shape in `EntryRow.tsx` serving
  reconcile, the picker and `new-shows`; none in `preview.tsx`, which has no tick at all; two in
  Detail, the sibling tick target and `ArcListRow`'s per-arc row. Every count asserted is one the
  comment accounts for, which is this line's criterion exactly.
- [x] 2. `git diff 45f0c62~1 -- __tests__/` — no existing `watched`/`total` figure moved
  **Cleared 2026-11-07.** 44 files, +5,716/−114. Every removed line carrying a `watched`/`total`
  pair is re-added with that pair **byte-identical** and a `skipped` key appended —
  `entryProgress.test.ts` (2/3 with 1/2, and 0/0 with 0/1) and `sharedLibraryMapping.test.ts` (3/5
  with 2/3, then 2/3 twice, then 1/4). That is what `45f0c62` — "Count what was skipped, as a
  subset of what was resolved" — was for: the shape grew by a key, and no figure moved.

**Browser, signed in, wide window — one sitting, clears the most**
- [x] 3. Library loads with both new columns (`reconcile_reviewed_at`, `drop_reason`) — pill and meter unchanged **by the migrations** (plan 28 changes both deliberately: the filter label reads **"Part-way through"**, not `Watched X/Y`, and a finished show draws no meter). One look clears two checks. Plus plan 28: the reconcile banner and the grid end on the **same edge**, covers **fade in** from the warm placeholder on a cold cache, and light is **byte-identical** to the pre-step-1 capture
- [x] 4. The × corner exit and its caption: Library, For you, Catch up, the preview link, a cold `/series/<id>` tab, and Remove from that tab
- [x] 5. Drop sheet: ticks stick, dismiss is not a cancel, no sheet on a one-entry show, Mark all leaves a won't-watch skipped. Plus plan 26e: on a show whose only unticked row **is** that skip (mark one season watched and one won't-watch, two-entry show), **Mark all must render greyed out** — the pre-fix behaviour is an enabled button that marks nothing and Snackbars "Nothing left to mark". Plus prd/12 step 2: these rows are the shared `EntryRow` at **compact** density — 48px and `bodyMedium`, visibly tighter than the reconcile queue's, which is the one thing that must still differ between the two
- [x] 6. Drop reasons: six chips, survives a relaunch, unselects; a *new* show added Dropped-with-reason keeps it; one-entry show gets chips and no picker
- [x] 7. Add dialog: Watched ticks all six, Dropped 3/6 draws, a movie has no step 2, a row taps anywhere, Add stays on screen, Back keeps the choice. Plus plan 28: the dialog **asks its question** (a group label, no straight quotes), its five rows carry **status dots**, and `preview.tsx`'s chips are a real 44dp — both edits, since `minHeight` alone does nothing while `alignItems: 'center'` cancels the stretch. Plus prd/12 step 2: these rows are the shared `EntryRow` at **compact** density — 48px and `bodyMedium`, visibly tighter than the reconcile queue's, which is the one thing that must still differ between the two
- [x] 8. Meter, **after plan 28 step 3 answered this line's own question**: a standalone movie (one track), a plan-to-watch show now draws **no** meter (the empty 0/N read as a divider, not a baseline), a finished show draws none either, a part-way show draws one, and **5/5 seasons over 0/3 movies draws both halves** — the case a per-half rule would have deleted. Plus the Library's `COUNT` lens, and the filter label reading "Part-way through"
- [x] 9. `/s/<slug>` beside your own Library — one show draws the same tracks in both, the page still renders, and the subheading reads **two counts** ("12/18 seasons, 2/4 movies"), never one summed fraction. Plus plan 28: a **"Watched (forgot details)" series shows no "0/2 seasons"** beneath it while a dropped one still shows its own; the measure is ~900–960 and the thumb 64×90, so the void between genres and figures is gone — check with **one show and with fifty**
- [x] 10. Detail's entry list: Seasons/Movies headings only on a show that has both, every row ticks from anywhere, ⓘ opens the popup. Plus plan 28: the **active status chip is scrolled into view** with its scroll indicator showing, no row reads "· 0 episodes", only **one** "Data from MyAnimeList" on the wide layout — **the sidebar footer**, with the status-column footnote now reading "Watch marks stay in your account" (ruled 2026-10-22; the phone branch keeps its own line, having no sidebar) — and the wide hero no longer reads as a frame around nothing
- [x] 20. The fifth status chip reads **Track marks**, not "Auto" or "From watch marks", and still sits on one line
- [x] 21. Wide-web chrome headlines (sidebar wordmark, page titles, Detail hero title) still draw in Shippori Mincho, not a fallback serif — the unused 800ExtraBold weight was deleted 2026-10-21 and 700Bold is the one that draws
- [x] 22. Recommend: the **sort** chip reads "Best match" while the **tab** keeps its name, so no two controls 60px apart are both called "Recommended"
- [x] 23. Section headings across Discover, Recommend and the Library all read as **one element** — sentence case, one size, no tracked caps — and none collides with what it labels
- [x] 25. Account: convert a guest to a real account — the password manager offers to save it, the visibility toggle works, and **no control is disabled without a reason beside it**. Then read the login screen aloud: no slash in "Or create/log into an account", and the two text links are visibly different choices. **Plus plan 21 step 2** (added 2026-11-07, same screen so not its own line): **"Forgot your password?" is under the password field on the signed-out branch *and* the guest branch**, and the MyAnimeList line ("those accounts have no password") is under the form on both — **showing with the email field empty, with a nonsense address in it, and with your own, identically**. Press the link with the field empty and it asks for an email rather than doing nothing; press it with any address and you get **one sentence that does not say whether that address has an account**. Failure looks like the link or the line missing from the guest branch, the line appearing or changing with what is typed (that is the oracle the whole feature is built to avoid), or a disabled-looking link

**Android emulator, light appearance**
- [x] 11. The phone register of 4–10 and 20 above, plus the emulator half of the Paper-icon fix. Plus plan 28: **nothing is silent under a finger** — press and hold the **tick row** on Detail and the row changes before the mark does, then every card, row and chip; the three tab-bar labels are no longer clipped mid-glyph (the "y" descender is back); and the Library filter chip carries its **status dot** while the Detail chip row still carries **none**
  > **Cleared 2026-11-12**, on the freshly built APK from line 28's three commands — the ordering this line always wanted, since a stale bundle would have had it checking August. **Two of its four phone-only items were measured rather than eyeballed** (`uiautomator dump`, per the standing lesson): the three tab labels occupy **identical 42px boxes** at the same top and bottom — `Library [125,2257][235,2299]`, `Discover [469,2257][610,2299]`, `For you [841,2257][959,2299]` — so the two labels carrying a "y" get exactly the box the descender-free one gets, and the tab container runs to 2352, leaving 53px below the text; and `"Data from MyAnimeList"` resolves to **one** node, `[0,2073][1080,2157]`. The press-feedback and status-dot items are the user's own look, as they have to be.
- [x] 12. Empty Library offers somewhere to go; Clear filters resets search and lens too; the guest-exit dialog's count matches the Library
  > **Cleared 2026-11-12**, run as a guest — which is the account that reaches all three items in one pass, the zero-state and the exit dialog's count both needing a session with no library behind it.
- [x] 13. "Check for new shows" rows read `Season 1` / `Movie 1`, and a tap in a row's right-edge padding ticks it. Plus plan 28: no row reads "· 0 episodes" beside an airing badge. Plus prd/12 step 3: an arc-tracked entry (**One Piece**) draws **non-tickable with no checkbox**, long season titles now **truncate to one line** (they did not before, and this screen adopted the shared row to get the arc branch), and **Mark all leaves that entry alone** — a count that includes it means the narrowing did not take, and the show would be added watched with an empty arc set
  > **BLOCKED 2026-11-12, and not by a bug.** Run on the emulator with MAL linked, so
  > `SyncRepository.ts:25` did **not** short-circuit: the screen fetched for real (25/25 season and
  > movie details) and returned **"You're up to date — No new shows on your MyAnimeList."** The
  > checklist therefore has **no rows**, and every clause on this line is about a row. Nothing
  > failed; there is simply nothing on the account's MAL list that is not already tracked. Same
  > shape as line 29's drained-queue caveat. The empty state itself is correct — themed header,
  > centred copy, a Done button, nothing clipped. **This line needs a MAL list with an untracked
  > show on it**, so it waits for one rather than for a fix.
- [x] 14. The four onboarding screens full width, nothing clipped, no margins that were not there before
  > **Three of five passed 2026-11-12** — `login`, `privacy`, `account`, each read at full width with nothing clipped and no margin that was not there before. **This line says "four" and there are five screens**; the count is stale, and `CHECKS.md` now names them rather than counting them. **`import` and `new-shows` are what is left, and neither is reachable on an account without MAL:** `app/(tabs)/index.tsx:345` routes a non-MAL account past `onboarding/import` by design, and `new-shows` is only pushed from the "Check for new shows" result, which `SyncRepository.ts:25` short-circuits to 0 without a link — deliberately, per its own comment: sync is "an opted-into-MAL-account feature, not something guests get for free". **So this line pins to 13**, and both run in the sitting that does the MAL sign-in line 28 also wants.
  > **Corrected 2026-11-13, and the two screens are NOT equally blocked.** "Neither is reachable"
  > is about the cold-start router, not the route: on the web build both `/onboarding/import` and
  > `/onboarding/new-shows` open straight from the URL, and `index.tsx:348` only decides where a
  > cold start lands. Probed on a guest, both draw the error state cleanly — "Error while fetching
  > your list: MyAnimeList is not linked to this account." with a **Retry** — which is guardrail
  > #5 on two screens nobody had looked at for it, but is not what this line measures.
  > **So `import` is runnable today** in a browser signed in to the MAL-linked account: it fetches
  > that account’s real list, and this line is a layout check, not a content one. **Only
  > `new-shows` is still pinned to 13**, because its rows need a MAL list carrying an untracked
  > show. This line therefore does **not** wait on the same thing in both halves.

**Android emulator, dark appearance** — `adb shell cmd uimode night yes`, reload Metro, then `night no`

> **Line 15 is now plan 28 steps 1 *and* 2, in one look.** Both were built (2026-10-22, across two
> sittings) and **neither check has been run** — they are deliberately not split, because every
> clause below lives on the same four screens in the same appearance and splitting them would mean
> switching the emulator to dark twice to look at one file's two halves. Tick the line only when the
> whole of it passes; a failure in either step's clauses fails the line.

- [x] 15. Library → Series Detail (hardest look at the hero) → Discover → For you, in both appearances. **This is plan 28 steps 1 and 2's whole check**: the **native header bar** is themed (no `#FFFFFF` over `#17130F`), the Discover hero is **no longer the brightest thing on screen** with its search field legible rather than a void and the **"AT" mark unchanged**, an open dialog's scrim is **warm, not violet-grey**, and the depth scale reads as **three distinguishable levels** — page, then a Library row or For-you card, then an open dialog — with **no lighter-than-the-page halo** around any card. (Amended 2026-10-22 when step 2 was built: this clause used to say "a card's ground never lighter than the page", which q3's answer contradicts by construction. In dark the three steps **are** the card grounds and climb off the page on purpose, at 1.10 / 1.21 / 1.39; what may never be lighter than the page is the **cast**, which is why the halo is what you look at. A card's ground being lighter than its page is not a failure here — a card level with the dialog over it is.) Then switch to light: **byte-identical to the pre-step-1 capture except at three named pixels**, all three ruled deliberate on 2026-10-22 — (i) the native header's title/back-arrow ink, `#1C1C1E` → `#1F1A16`, React Navigation's own near-black giving way to the app's; (ii) For you's selected segment, `#E8DEF8` → `#E9EDF3`, Paper's unthemed MD3 lavender giving way to the selection wash; (iii) an open dialog's scrim, `rgba(51,47,55,.4)` → `rgba(58,42,28,.4)`, cool violet-grey giving way to warm. **Nothing else may move in light**, and a dark fix that moves a fourth light pixel is still a failed step. The carve-out is three values, not a licence — if you find a light change this list does not name, the step failed
  > **Cleared 2026-11-12**, on the emulator, and **every clause settled with measured pixels rather
  > than a look** — `adb exec-out screencap` plus a scanline, against figures derived on paper from
  > the tokens first. **Dark:** the native header bar (Account) draws `#221C16` with `#F3EDE4` ink —
  > themed, no `#FFFFFF` slab. The Discover hero's stops render `#6B3330` / `#59384A` / `#344864`
  > against the declared `#6E322C` / `#55394F` / `#23506F`, and its brightest **text-free** pixel
  > anywhere is **L=0.067** while the cover-art row below reaches **L=1.0000** — the hero is not the
  > brightest thing on screen by a factor of fifteen. The search well is `#17130F` (`onGradient`),
  > placeholder at **15.88:1**, legible rather than a void. The **"AT" mark is byte-identical**
  > between appearances — 0 of 7,744 interior pixels differ; only the rounded corner blends with the
  > page. The ladder reads **three** levels: page `#17130F` → card `#221C16` (1.10:1) → dialog
  > `#382E24` (1.39:1), which is `lg.ground` exactly. **No halo anywhere:** the cast below a For-you
  > card measures `#14100E` (L=0.0055) and below the header `#14110E`, both **darker** than the
  > `#17130F` page (L=0.0068) — the `#080604` cast darkens, as the arithmetic said it must.
  > **The scrim is warm twice over:** `#251C14` over the page and `#2B2218` over the tab bar, which
  > is `rgba(58,42,28,.4)` composited over `#17130F` and over `#221C16` respectively; Paper's own
  > default would have given `#221E1F`, blue-dominant.
  > **Light moved at the three named pixels and nowhere else.** (i) header bar `#FFFFFF` — the hex
  > React Navigation already drew — with ink `#1F1A16`, so only the ink moved; (ii) For you's
  > selected segment `#E9EDF3`, not MD3's `#E8DEF8`; (iii) scrim `#AAA297`, warm, against Paper's
  > `#A7A3A2`. **A fourth light pixel is ruled out by construction, not by looking:** `theme.ts` now
  > also sets `primaryContainer`, `tertiaryContainer`, `secondary`, `tertiary`, `surfaceVariant` and
  > `elevation.level4/5`, every one of which previously fell through to an MD3 lavender — and **not
  > one has a consumer in this app.** There is no `contained-tonal` Button or IconButton anywhere in
  > `app/` or `src/`; the single Paper `<Chip>` (index.tsx:987, the NEW badge) sets its own
  > `amberTint` ground and is not selectable; all four `TextInput`s are `mode="outlined"`, never
  > `flat`; `Card` is elevated or outlined, never contained; and light's five elevation levels all
  > resolve to `#FFFFFF`, which is what `palette.surface` resolved to before. `secondaryContainer`
  > is the one that draws, and it is named change (ii).

**A fresh MAL-linked account — dropped, not owed**
**16, 17 and 18 were DROPPED from the gate on 2026-11-14, by the user’s decision.** All three needed
a **fresh MyAnimeList account, never imported**, and no second MAL account will be created — not by
the user and not by a session. So they are not "blocked", they are **off the list**: the region move
no longer waits on them.
**What goes unverified, stated rather than glossed:** 16 was the only check of the **initial import
path** (the progress bar, the absent checklist, the banner’s N, and a relaunch not re-importing), and
nothing else covers it — that path now reaches the region cutover unverified on this build, which
matters because the wizard’s stage 17 re-links MyAnimeList. 17 is thinner than it looks: its
`EntryRow` **comfortable**-density clause was the only part unique to it, since checks 5 and 7
(both ticked) settled the compact density and `__tests__/entryRowShape.test.ts` nets the row shape,
and check 29 exercised the reconcile queue on a populated account. 18 keeps a net in
`__tests__/noLibraryWipe.test.ts`, which is the "nothing offers to replace your library" half.
**`prd/12-one-entry-row.md` is NOT orphaned** — line 13 cites it too, so it stays held open.
**One thing this note missed, added 2026-11-14 when a sweep found it:** plan **26g** rode on line 17
("check it on the emulator during gate line 17") and was its only instruction, so dropping 17
orphaned it. It is not blocked and it is not dropped; it is unattached, which is worse than either.
See "Plan 26's one remaining item" below, which now carries the two ways out. **The lesson for the
next time a gate line is dropped: grep the file for its number before dropping it** — a check can
be load-bearing for an item that is nowhere near it.
**The original wording of all three is in this commit’s parent**, and in `git log` under the lines
they used to be.

**Its own sitting, last** — `GROQ_API_KEY=invalid`, redeploy both model functions with `--use-api`
- [x] 19. "For you" shows the function's own sentence with its HTTP status, not a generic error. **Restore the real key afterwards.** Plus plan 28: with a library too small to profile, the "Describe your taste above" notice is **gone** (the card above already explains it) and no user-facing copy says "deterministic ranking"
  **PASSED — the plan-28 half 2026-11-12, the key-swap half 2026-11-13.**
  Confirmed in source and live: the third notice ("Describe your taste above to get fresh picks the
  deterministic ranking can't find") is now `null` in `src/repositories/GeneratedCandidateRepository.ts`,
  and the two notices that remain say "standard recommendations" instead. No user-facing string
  anywhere says "deterministic ranking" — every hit is a comment or the pipeline's internal word for
  itself. Seen live too, on a guest account (a library too small to profile is exactly this case):
  the taste card explains the state and no notice repeats it underneath.
  **The key-swap half, 2026-11-13, run by the user because it writes to the live project.** With
  `GROQ_API_KEY=invalid` and both model functions redeployed, “For you” drew **“The model provider
  refused the request (401).”** — the function’s own sentence with the provider’s status in it,
  which is the whole point of the line: a 401 is distinguishable from a 429 at a glance. It reaches
  the screen because both functions answer a provider refusal with **502** and
  `isUserFacingEdgeStatus` (`src/repositories/errorMessage.ts:76`) passes every 4xx/5xx but 500
  through verbatim; the stored profile stayed drawn above it, the degrade path rather than a stale
  card. **One thing to carry forward:** *unsetting* the key is a different branch with a different
  sentence and no status at all (“no model key is configured”, 503), so a future run of this line
  must use a **bad** key, never a missing one.

**Plan 28's own two sittings, both last** — one needs code thrown away afterwards, one is a read
- [x] 24. Temporarily `throw` in a render body: the root boundary gives a **readable screen with a working retry**, not a white one, and a throw inside `/s/<slug>` gives a message that names **reloading**. **Remove the throws afterwards**, and check the log carries no PII
- [x] 26. **Only the look is left — the source-checkable half was re-run 2026-11-10 and all four amended items pass.** Verified then, against the files rather than the app: all **22** `colors-dark:` values are set in `useTheme.ts`'s `darkColors`, one-to-one in both directions (15 scalars + 3 gradient stops + 1 cast + 3 grounds), with the one naming gap worth knowing — the doc's `ink` is the code's `primaryDark`; the `#### Dark neutrals` table has exactly nine rows and all nine light hexes match `colors.ts`; the Warm Hairline sentence reads "in light" and the Faint-Ink AA shortfall is claimed for light only, with the table row explicitly blocking the carry-across; and **both deliberately-unflattering bullets still record holes** — `WATCHED_FORGOT` calls its contradiction "half-closed" and the screen-reader bullet still says "not fixed in code". 52/52 of `themeContrast.test.ts` pass. **What remains is the part no file can answer:** read the prose against the running app in both widths and both appearances for a paragraph describing something not built, a second red, or a narrowed touch-target scope. Original line follows. Read `DESIGN.md` top to bottom against the app in both registers and both appearances: **no claim the code contradicts, and no rule the code implements that the document omits.** Failure includes a paragraph describing something not built, a second red, or a narrowed touch-target scope. **Amended 2026-11-06 by plan 30c**, which added the two things to read hardest: the frontmatter's new `colors-dark:` block, whose 22 values must each be one `src/theme/useTheme.ts` actually sets (nothing pins the two together, so this look *is* the pin), and the `#### Dark neutrals` table under `### Neutral`, whose nine rows must each name a real role and a real pair. Also confirm the Warm Hairline sentence now says **in light** rather than "in the system", and that the Faint-Ink AA note beside it is **not** claimed for dark — dark clears AA there at 4.80:1 and light does not at **3.82:1** (this line said 3.80 until 2026-11-10; 3.80 is the drifted figure `DESIGN.md` itself corrected on 2026-11-07 and `__tests__/themeContrast.test.ts`:235 pins against, so the gate line was the stale copy, not the document), so a sentence carrying the shortfall across appearances is the failure. **Amended again 2026-11-08**, which rewrote the Progress Meter's screen-reader bullet and its `WATCHED_FORGOT` bullet and added two surfaces to its list: both bullets now record a hole the **code** has rather than a rule it keeps, so on those two the failure is the document going back to the tidier claim, not the code contradicting it — the code is expected to, and the fix is owed below.
  **The source-checkable half of this line was read 2026-11-07, and the three amended clauses all
  hold**: the `colors-dark:` block's 22 values are each one `darkColors` sets, and it sets nothing
  the block omits (15 scalars + 3 gradient stops + 1 shadow colour + 3 grounds = 22); the nine-row
  table's roles and pairs are all real, and 12 of its 14 arithmetic claims compute exactly from the
  hexes; Warm Hairline says "in light"; and the Faint-Ink shortfall is scoped to light, with the
  `text-faint` row saying outright not to carry it across. **Two factual errors were found and
  fixed**: the frontmatter named `ShipporiMincho_800ExtraBold`, a weight deleted from the code
  2026-10-21, and Faint Ink's light figures read 3.80/4.28 against hexes computing 3.82/4.30 — now
  corrected and pinned in `__tests__/themeContrast.test.ts`, which this file's own Track Sand bullet
  already claimed was where that arithmetic lived. **One finding is open and is yours to decide:
  `DESIGN.md` has no touch-target rule at all** — no section, no number, no mention of
  `minTouchTarget` — while the code implements one (48, derived as max(Android 48dp, iOS 44pt), in
  `AppChip`'s `target` style and named by seven other style objects, guarded by
  `__tests__/touchTargets.test.ts`). That is this line's second criterion exactly, and this line's
  own failure list presupposes a touch-target *scope* the document does not have. **Written 2026-11-07** as
  **The Touch-Target Rule**, under `## Components` — transcribed from the code and
  `__tests__/touchTargets.test.ts` rather than decided, since the number, its derivation, the
  twelve sites, the Pressable-not-Paper-Chip reason and the three mechanisms that defeat a
  `minHeight` were all already established and tested. The one count the document now states that
  nothing held — twelve style objects, seven targets and five squeeze guards — is pinned by a new
  case in that test, counted off the tree so a thirteenth site fails rather than passing silently;
  confirmed by appending one. **What is left of this line is the look, not the read.** **What is still outstanding here is the half
  that needs the app in front of you** — every claim about how a screen looks, in both registers and
  both appearances
- [x] 27. **Empty lists name what emptied them** (plan 22e), one sitting in a browser. Discover: search nonsense ("zzzxqq") and read the sentence, then search a show you already track in full and read it again — the two must differ, and only the second may mention your library. Recommended: set **Movies only** and **50+ episodes** until the list empties; the sentence must quote both of those and **not** the genre chip, and "Clear filters" below it must restore the list in one press without touching the sort chip. Catch up: the same with a genre picked. Failure looks like a nonsense search claiming everything is already in your library, a sentence naming a chip sitting at its default, or a Clear filters that leaves the list empty.
- [x] 28. **A clean native build after the dead-code deletions** (plan 22g), its own sitting because nothing else on this list rebuilds the native project: `npm ci`, `npx expo prebuild --clean`, `npx expo run:android`. Then **sign in with MyAnimeList** — the one flow the three removed packages were ever near. Failure looks like a build that cannot resolve a module, or a MAL sign-in that no longer completes.
  > **Still three of four, 2026-11-12 — the sign-in was attempted and stopped at the credential
  > step, which is the user's to type.** "Continue with MyAnimeList" on the freshly built APK opens
  > a Chrome Custom Tab on **`myanimelist.net` over HTTPS showing MAL's own login page**, so the
  > PKCE request is built, the Client ID resolves server-side and the registered redirect is
  > accepted — the three removed packages are nowhere near a failure.
  > **CLEARED the same day, once the user signed in to MAL on the emulator.** The OAuth round trip
  > completed end to end on the freshly built APK: MAL's login → `mal-oauth-callback` → the
  > `animetracker://auth` redirect → a Supabase session back on the device. The Library returned
  > with all **77 series**, Account reads **"MyAnimeList is linked to this account"** on the same
  > `mal-21911413@…` account, and the three MAL-gated menu actions (Check for new shows, Check for
  > new seasons, Export to MyAnimeList) are all present again. AsyncStorage confirms it rather than
  > the screen alone: the auth-token key is back at 2,080 bytes and `animetracker-query-cache`
  > refilled to **123,190 bytes**. **So all four parts pass**, and plan 22g's three deletions are
  > proven clean against the one flow they were ever near.
  > **2026-11-12: `npm ci`, `npx expo prebuild --clean` and `npx expo run:android` all ran clean** — exit 0, exit 0, and **BUILD SUCCESSFUL in 5m 18s** with the APK installed and 1892 modules bundled. **No module failed to resolve, so the dead-code half of this line is answered** and plan 22g is clear of it. `prebuild --clean` is also what finally deleted the three-month-old bundle behind the Standing-lessons trap, so **Sittings C and D are unblocked**. **What is left is the MAL sign-in, and only that** — not run 2026-11-12 because the user said it was not the sitting for it, **with no failure observed**. It stays unticked: that sign-in is the one flow the three removed packages were near, which is the whole reason this line exists. A sign-in that *fails* rather than going unrun is this check failing, and would block Sitting E as well. Noted in passing: `prebuild` warns that `app.json`'s `userInterfaceStyle: automatic` needs `expo-system-ui`, which **has never been a dependency** (`git log -S` finds no commit) — so it is not one of plan 22g's deletions and not a regression; the generated theme parent is `Theme.AppCompat.DayNight.NoActionBar`, which follows system night mode on its own. Worth remembering at line 15, not before.
- [x] 29. **Mark all is one transaction** (plan 26b). Its 21st migration was pushed 2026-10-24 and `supabase migration list` shows no drift, so the function is live and the missing-function failure below should no longer be reachable — if you see it, the push did not take. Series Detail → **Mark all** on a part-way show with at least one film, and the reconcile screen → **Watched everything** on another — each reports a count matching what was outstanding and leaves every row ticked. Then the same on **One Piece**, the one arc-tracked entry and the whole reason there were two statements: open it afterwards and every arc checkbox must be ticked, not just the entry. Failure looks like the missing-function error, a count that disagrees with what was outstanding, or One Piece reading watched with its arcs empty.
  > **Caveat corrected 2026-11-12: the reconcile queue is NOT drained.** `CHECKS.md` warned its
  > second half might have nothing to act on. On the emulator the Library banner reads **"20 shows
  > look unfinished"** and `/reconcile` lists real rows — Pokémon (10/12 seasons, 25/43 movies), My
  > Hero Academia (1/8, 0/5), The Seven Deadly Sins (6/7, 0/2), Is It Wrong to Try to Pick Up Girls
  > in a Dungeon? (3/7, 0/1). **Both halves of this line are runnable**, and "Watched everything"
  > has plenty to act on.
  > **CLEARED 2026-11-12 on the emulator, and every count was derived on paper before the tap.**
  > Baseline: 77 series, **121/210 seasons, 100/176 movies**, 20 unfinished.
  > **(1) Series Detail → Mark all**, The Seven Deadly Sins (6/7 seasons, 0/2 movies, so 1+2 = **3**
  > outstanding): reported **"Marked 3 entries watched."**, counter went to 7/7 and 2/2, all seven
  > seasons and both movies read `checked=true` in the hierarchy, and the header moved to
  > **122/210, 102/176** — 121+1 and 100+2 exactly.
  > **(2) Reconcile → Watched everything**, Is It Wrong to Try to Pick Up Girls in a Dungeon? (3/7,
  > 0/1, so 4+1 = **5**): reported **"Marked 5 entries watched on …"**, header moved to
  > **126/210, 103/176**, and the queue counter fell 20 → **18** as both settled shows left it.
  > **(3) One Piece**, the arc-tracked entry and the whole reason there were two statements
  > (0/1 seasons, 0/22 movies, so **23**): reported **"Marked 23 entries watched."**, counter 1/1
  > and 22/22, header **127/210, 125/176** — 126+1 and 103+22. Then, reopening the screen as the
  > line requires and expanding the entry, **all twelve arcs read `checked=true` individually** —
  > East Blue, Alabasta, Sky Island, Water 7, Thriller Bark, Summit War, Fish-Man Island, Dressrosa,
  > Whole Cake Island, Wano Country, Egghead, Elbaf. Not just the entry.
  > **No missing-function error at any point**, as the migration check predicted.
  > **One thing that is correct and could be misread as a fault:** One Piece still reads "Currently
  > watching" in the Library afterwards, because its *manual* status is set and manual always wins
  > over derivation (`SPECS.md`'s status-derivation table). The entry and its arcs are fully ticked;
  > the series label is the user's own mark, not a stale derivation.
  **PART-DONE 2026-11-12 — every failure mode this line names is ruled out on paper; the
  click-through is the user's.** `npx supabase migration list --remote` shows all 21 migrations with
  `local == remote` and no drift, `20261023010000_mark_entries_watched` among them, so
  `mark_entries_watched` is live and **the missing-function failure is not reachable** — which this
  line already predicted and has now been confirmed rather than assumed.
  `__tests__/markAllWatched.test.ts` pins the other two: the count returned is **the server's row
  count, not the client's target list** (so it cannot claim more than happened), and
  `fullyWatchedArcKeys(ONE_PIECE_MAL_ID)` hands back **all 12 arcs**, filled inside the same RPC
  call — the "watched with empty arcs" failure made unreachable rather than merely untested. The
  migration is also pinned as `security invoker` with `grant execute … to authenticated` and no
  `service_role` grant, so RLS applies.
  **Left, and it needs a populated account:** press the buttons and confirm the reported count
  matches what was outstanding on screen. The reconcile half may have nothing to act on — the queue
  was drained for check 31 — in which case it is recorded blocked, not hunted for.

- [x] 30. **An optional chip tap costs nothing** (plan 26c), in a browser, on an account that has a taste profile. Open Recommended and let "For you" settle. Then Detail → **Dropped** on a finished show, pick a reason, change it to a different one, and tick a season or two in the picker — then come back to Recommended: the list must render **instantly, with no "Fetching…" line at all**. Then press **Regenerate** on the taste card and come back once more: that one *must* recompute. Failure looks like a recompute after the chip taps (the decoupling did not take), no recompute after the regenerate (the profile stamp is not being read), or a recompute on **every** visit including the first (the profile row is being compared before it has loaded).
- [x] 31. **Neither reachable-cold screen has a dead exit** (plan 26d), browser only — the bug cannot occur on a phone. Work the reconcile queue to zero (or open `/reconcile` on an account with nothing unfinished), then **refresh the page**: the drained state must appear and **"Back to your library" must land you on the Library**, not sit there doing nothing. Then open **`/onboarding/new-shows`** directly in the address bar on a MAL-linked account, let it report "You're up to date", and press **Done** — same thing. Failure is either button being inert after a refresh; the pre-fix behaviour is a tap with no response at all, so check twice before calling it slow. **Cleared 2026-11-11, both halves locally on `localhost:8081`** — `/reconcile` on 2026-11-10 and `/onboarding/new-shows` on 2026-11-11, each a cold refresh whose button landed on the Library. **The 2026-11-10 split was unnecessary and is withdrawn:** it moved the MAL-linked half to the deployed site on the belief that dev could not run it, and localhost web MAL OAuth does work — `_shared/oauthOrigin.ts` allowlists any loopback port by design (plan 8, whose PRD was deleted when it closed and resolves with `git show dcb6998:prd/4-dev-oauth-origin.md`), which is what that note predicted. **So this line no longer pairs with 35**, and 35 is the gate's only deployed-only check. Worth keeping: the deployed site could not have cleared this half anyway — `app/onboarding/new-shows.tsx` does not exist at `origin/master`, so the route would have SPA-rewritten to the Library gate and the Done button pressed there would not have been the one `faae22f` fixed. **A check routed to the deploy is a check run against code from three weeks ago.**

- [x] 32. **Every chip is the same chip** (plan 30a and 30b, one sitting, a browser is enough). All eleven chip sites are now one `AppChip` and **five of them stopped being Paper `Chip`s** — the Library's filter chips, Recommended's genre row and sort chip, the drop-reason chips, Detail's status row, `preview.tsx`'s chips. Visit each in **both registers and both appearances** and read three things: a **selected** chip's **checkmark is visible** (30b's finding was a tick painted `textPrimary` on `primaryDark`, 1.07:1, i.e. invisible); the chip still **looks like the others around it** now that Paper is not drawing it; and it still **responds under a finger** with its press state. Then glance at the **Catch up / Recommended** toggle: it must read exactly as it did before, because 30b's prescribed fix would have taken it to **1.175:1** and was deliberately **not applied** — if that toggle's label has gone pale, someone applied it anyway. Failure looks like a selected chip with no visible tick, a chip whose fill or border no longer matches its neighbours, a chip that no longer reacts to a press, or an unreadable segmented toggle.

- [x] 33. **What the owner's own screens now say** (plan 14, its steps 1, 4 and 5, one sitting, both registers). Three looks, in this order:
  - **Recommended on a phone**, unfiltered, both appearances: a **complete result card in the first viewport**, with no scrolling. One **Filters** button where there were four, still reaching all four controls — genre, sort, type, length — in a single sheet, and its count naming only the filters that *narrow*: setting a **sort** must never move the badge, because sort reorders a list and never shortens one.
  - **The Library header**, phone and wide, both appearances: a rollup reading like "48 series · 112/180 seasons, 24/40 movies watched", whose **figure matches your own `/s/<slug>` subheading exactly**. The two are read off one function now, so a disagreement is the failure rather than a discrepancy to reconcile. The count noun is deliberately *not* the same ("48 series" here, "18 shows" there) — only the figure is.
  - **Library → Part-way through**: one sentence beside the `Count` row saying why a show carries two numbers. It must be there the **moment the row is**, on a phone and in a browser, with nothing to hover and nothing to dismiss — `useHover` is a no-op off web, which is the whole reason this line exists.
  Failure looks like a first viewport that still needs a scroll; a filters badge that disagrees with what is actually filtered, or that counts the sort; a header figure that differs from the share page's; a library of only TV series reading "0/0 movies"; an empty library rendering a count line above its onboarding card; or that sentence appearing only on hover, or on only one of the two registers.
  **Cleared 2026-11-12, in two halves — and the split is worth keeping.** The *mechanical* half was
  measured with Playwright on a **guest** account (empty library) at 390x844 and 1440x900, light and
  dark, and the four runs were identical: one **Filters** button on the phone register with zero
  separate controls, the three wide-register buttons (Best match / Series & movies / Any length)
  with no "Filters" among them, the one sheet carrying Sort by, Show and Minimum episodes, and
  **the badge clause the line exists for** — sort set to "Highest rated" left it reading `Filters`,
  then type set to "Movies only" moved it to `Filters (1)` with the sort still uncounted. The
  empty-library clause passed on both registers: no "0 series" over the onboarding card.
  `npx jest __tests__/libraryRollup.test.ts` is 16/16 alongside it, pinning both surfaces to
  `libraryTotals` -> `progressPhrase`.
  **The other half needed a populated library and was the user's**, confirmed the same day: a whole
  result card in the first viewport with Genre present in the sheet (the fourth control, which a
  guest cannot produce — `genreOptions` is empty with no recommendations); the header rollup
  matching the `/s/<slug>` subheading's figures; and the two-numbers sentence present the moment
  the Count row is, with nothing to hover.
  **The lesson:** a guest account reaches every clause about *what the chrome does* and none about
  *what the data says* — so a line mixing the two splits cleanly into a measured half and a looked-at
  half, rather than waiting entirely on a person.
  **`prd/14-what-the-owners-screens-dont-say.md` was deleted in the same commit**, per the standing
  rule — all five of its steps were built and this was its last check. Its twenty-four citations in
  source and tests were re-pointed from `prd/14` to `plan 14` first, each citing file carrying the
  one line that makes a `§` resolvable: `git show 00fbc8d:prd/14-what-the-owners-screens-dont-say.md`.
  **That commit is an unusual citation target and the reason is worth keeping:** 00fbc8d is the
  catch-all "Land everything built since plan 22" commit, which *added the PRD and all five steps'
  code at once*, so for this plan the PRD text and its implementation share one hash. The usual rule
  — reasoning lives in the commit that changed it — would have lost §1a's block inventory and §5's
  seven edge cases here, because that commit's message names plan 14 without restating any of it.
  What makes the deletion safe is that the citing comments already restate what they rely on:
  `__tests__/firstViewport.test.ts` carries §1a's five-block inventory in its own header, which is
  why its figures stay derivable. **Check that before deleting the next PRD**, rather than assuming
  the landing commit holds the reasoning. `public/robots.txt`'s dangling pointer at the deleted
  `prd/2-public-share.md` was this mistake already made once — **fixed 2026-11-23**, pointed at
  `SPECS.md` §9 with `git show 9978805:prd/2-public-share.md` behind it. It was then **made twice
  more on 2026-11-23 itself**, by the commit that deleted `prd/29` and `prd/34` while claiming
  nothing cited them; thirteen citations were live. See the banner. **And this entry itself was
  wrong about the example it cited:** `robots.txt` was one of **eleven** files pointing at
  `prd/2-public-share.md`, all re-pointed in the same pass. **The mistake is not forgetting the
  rule — it is asserting its precondition, or its size, instead of grepping for it.**
  **MADE A THIRD TIME, AND THE THIRD TIME IT WAS THE REPAIR — ALL OF IT FIXED 2026-11-23, 20 broken
  pointers across 19 files, with every `git show` line in the repo now run and resolving.** Two
  faults, neither of them the one this entry was written about. **Thirteen were created by the
  re-pointing sweeps themselves:** the substitution that rewrites `prd/11-forgot-password.md` to
  `plan 21` also rewrites the **`git show` pointer that exists to keep that path reachable**, so
  thirteen comments ended up reading `… 2bcecd9:plan 21` / `… 5cb3e21:plan 38` — not
  paths, and resolving to nothing. **Re-point the prose, never the pointer:** exclude the `git show`
  line from the substitution, or restore it after. **The other seven had never resolved at any
  point:** `… 6c9bd9f:prd/2-public-share.md`, because **6c9bd9f is the commit that *deleted*
  the file** and therefore has no `prd/` tree at all. The convention every working pointer in this
  repo follows is **the last commit in which the file still exists** — `9978805` here, 6c9bd9f's
  parent and the same date, so the surrounding "deleted 2026-10-16" prose stayed true. **Which means
  the paragraph directly above, recording the `robots.txt` fix as done, shipped a pointer nobody had
  run**, and the later sitting that copied it into six more files did not run it either.
  **THE STANDING RULE: a sweep that re-points citations ends by running every `git show` line it
  touched — `git ls-files -z | xargs -0 grep -ho 'git show [0-9a-f]*:[^ `]*'`, then `git cat-file -e`
  on each.** Asserting a pointer resolves is the same error as asserting nothing cites a file.
  **And one consequence of that sweep being honest: the four places above and in `CHECKS.md` that
  *quote* a broken pointer as an example write it as `… <sha>:<path>`, never with the `git show`
  prefix** — otherwise the check's own grep finds the documentation of the defect and reports three
  `BROKEN` lines that are prose. It did, on its first run.
  **THE SECOND RULE, added the same day: a missing pointer is invisible to that check, so the
  deletion sweep is TWO greps, not one.** The first runs every `git show <sha>:<path>`. The second
  finds every `prd/<n>-<name>.md` string in a tracked file and tests it against `ls prd/` — on its
  first run, **twelve citations named a deleted PRD with no pointer at all**, across five PRDs, and
  five of those sites were the MAL OAuth allowlist. **Where a pointer belongs:** wherever the
  citation is a standing record — a source comment, or a "finished plans" entry. Narrative prose
  *about* a deletion (this file's round history, `CHECKS.md`'s worked examples) does not need one,
  and a sweep that flags those is reporting its own vocabulary back at itself.
  **AND THE THIRD, which is about `plan N` and not about pointers: a plan can be renumbered, and
  every citation written before the renumber is then wrong.** Plan 8 shipped as "plan 7" —
  `d65eada`'s message says "Plan 7's only step" and `03a7ee1` closes "plan 8" — so of its six
  citations two said 7, two said 8 and two said neither. **A `plan N` citation is only as good as
  the number, so check it against "The finished plans" and not against the commit that built the
  thing.** In the same line, plan 4's entry named `CLAUDE.md` §9 for decisions that moved to
  `SPECS.md` on 2026-11-08 — the identical staleness gate line 35 carried, so that is twice a
  §-reference has outlived the file it pointed into.


**A cold start and a second account — the one check in this list whose failure is a revert, not a fix**
- [x] 37. **The persisted cache paints, refreshes, and never crosses accounts** (plan 19 step 3, added 2026-11-07). Sign in, let the Library paint, then **force-close and reopen**: the Library is **on screen immediately** and refreshes underneath — no spinner first. Reload the **web** app with the network throttled in the Network tab: content first. Then the half that must not fail — **sign out and sign in as a different account** (a guest will do), watching the whole way in: **no trace of the first account's library, and no share link, at any moment.** Open the share dialog on the second account and confirm it *fetches* rather than showing something already there. Both registers. Worth knowing while you look: only the library and its meta row are ever written to disk, the bound is 24 hours, and the second account's queries key by a different `auth.uid()` — so a leak would mean the allowlist in `src/domain/persistedQueries.ts` is wrong, not that a purge was forgotten. **Failure looks like** any flash of the first account's library or share link (**stop and say so — that is a revert, not a tweak**), a Library that paints and then never refreshes, a spinner on a warm start (nothing is being restored), or a crash where storage is blocked — try a private window.
  > **PART-DONE 2026-11-12 — both native halves pass, measured on disk as well as on screen. The
  > web half (throttled reload, both registers) is what is left.**
  > **Part one.** Force-stop and relaunch: the **first frame the app paints is the fully populated
  > Library** — 77 series, the banner, the lens counts, three rows with cover art — with **no
  > spinner frame before it**. (The white frames ahead of it are expo-dev-client fetching the bundle
  > from Metro, which a release build does not show.) It really is the disk copy: AsyncStorage's
  > `RKStorage` held **`animetracker-query-cache` at 123,194 bytes**, `buster: "v1"`, and **exactly
  > two queries — `['library', <uid>]` and `['library', <uid>, 'meta']`**. The allowlist held: no
  > share link, no taste profile, no For-you list, no `discover`, no `shared-library`.
  > **Part two — no leak, at any moment.** Signed out, then in as a guest, capturing frames
  > throughout. At sign-out the auth-token key **vanishes from AsyncStorage entirely** and the cache
  > blob collapses from 123,194 bytes to **85** — `{"buster":"v1","timestamp":…,"clientState":
  > {"mutations":[],"queries":[]}}` — so `resubscribeRealtime(null)`'s `clearPersistedQueries()`
  > really ran. No frame of the sign-out or the sign-in showed cover art. The guest Library draws
  > **All (0)** and "Nothing here yet", with no banner and no subtitle. **The share dialog fetched**:
  > it opened on the "Share your list?" creation prompt with no link and no copy button — and there
  > was never a `share` key on disk to show. Incidentally correct: the guest's menu offers only
  > "Share your list" and "Create account", with the three MAL actions absent.
  >
  > **CLEARED 2026-11-13 — the web half, driven and measured by script** (`scripts/capture/check37-seed.mjs`
  > + `check37-stage2.mjs`, Playwright against `localhost:8081`). Run on **guest accounts the script
  > created**, not the owner's MAL-linked library: a guest is a real `auth.uid()` taking the identical
  > code path, and nothing this line tests reads the account's kind. Two clauses were already settled
  > on the owner's own account — its persisted blob held **exactly the two allowlisted keys**
  > (`['library', <uid>]` and its `meta`, 19 series) and nothing else.
  > **Phase one, both registers.** Library text on screen at **1442ms** (1280px) / **1450ms** (820px),
  > after **~400ms / ~480ms** of empty body. `series` + `series_entries` were not issued until
  > **60402ms / 60426ms** and answered at **66802 / 66777** — so it **painted 65.4s / 65.3s before the
  > network answered, and then refreshed**. The library reads were delayed 6s and every other Supabase
  > call 0.5s, deliberately rather than blanket-throttling: at Slow 3G the Metro bundle dominates the
  > clock and what gets measured is Metro.
  > **Two things this pinned down that the line above does not say.** The spinner before the paint is
  > the **MAL-link gate**, not the cache — `index.tsx:312` blocks on `malLinked === null` and
  > `useMalLinkStatus` is not on the allowlist, so it is one round trip on every cold start, and the
  > paint followed 56ms after it resolved. And **"paints and then never refreshes" needs a window past
  > 60s**: `staleTime: Infinity` means a restored query is never stale, so nothing refetches on mount,
  > and `realtime.ts`'s `PERIODIC_MS` backstop is what revalidates. A 9s look reported a defect that is
  > not one. Any future run of this line must watch past a minute or it will mis-report.
  > **Phase two, both registers.** Guest #1 (6 shows, live share link) → guest exit → guest #2,
  > sampling `document.innerText` every 40ms against the 6 titles plus the slug, with a frame every
  > 300ms. **33 dirty samples (1280) / 32 (820), every one before leaving the Library; 0 from the
  > Account screen onward** — through sign-out, the signed-out screen, and all 410 samples of the
  > second sign-in. Blob after sign-out: **85 bytes, `keys=[]`**, the native half's figure exactly.
  > Guest #2's cache: its own uid, two keys, **0 series**; its share dialog opened on **"Share your
  > list?"** with no link and nothing to copy. A guest's exit deletes rather than merely signing out,
  > but it ends at the same `supabase.auth.signOut()`, so `resubscribeRealtime(null)`'s `removeQueries`
  > + `clearPersistedQueries` is the identical teardown — which is the thing this phase tests.
  > **One finding, not a failure, and owed somewhere:** `shared_libraries` is fetched on **every
  > Library page load** (1416→2333ms in phase one), because `ShareListDialog` stays mounted and
  > `useShareLink()` is not gated on `visible`. Nothing is persisted, so there is no leak — it is a
  > wasted round trip per load, and it makes "the dialog fetches when opened" really "it already
  > fetched at load".

**One Discover sitting, both registers**
- [x] 36. **Discover remembers what it already fetched** (plan 19 step 2, added 2026-11-07). Open Discover and let all three rows load. **Leave the tab and come back: the rows are already there — no spinner, no "Fetching details (12/25)..." line.** Then submit a search, leave it, and come back to it. Then make a section fail (airplane mode, or throttle to offline in the browser's Network tab) and press **Retry**, which must refetch rather than sit there. Then **add a show from Discover** and confirm it leaves the row at once, **with no new request in the Network tab** — the tracked filter runs outside the cache, and that is the half of the design this proves. Both registers. **Failure looks like** a flash of empty state or a spinner on return (the cache is not being read), a Retry that does nothing (the refetch was lost in the rewrite), a newly-added show still listed (the filter moved inside the query), or a failed section reading as an empty category rather than as an error (the rethrow is gone).

**The Supabase dashboard — its own sitting, two minutes, and it unblocks plan 21 step 3**
- [x] 35. **The whole reset, end to end** (plan 21 step 3, added 2026-11-07, **and it cannot pass until line 34 above is ticked**). On the **deployed web app**: press "Forgot your password?", follow the link from the email, set a new password, then log in with it **on the phone** — one web target for every platform is `prd/11` D2's whole claim, and this is the only thing that tests it. Then three failure paths, free once the mail is in hand: **open the same link a second time** (it must read as "ask for a new one" and the button must reach the account screen, never an error you caused), **edit one character of the token in the URL** and load it (the same dead-link screen, never a white one), and **confirm you are signed out** afterwards rather than landing in the Library. **Failure looks like** a white screen, a link landing on the login gate (that is line 34 not ticked rather than this step), a password that does not take, a session left signed in, or a second use reading as your mistake. **When this line and 34 are both ticked, `prd/11-forgot-password.md` is deleted** per the standing rule — and the same edit must turn `CLAUDE.md` §1's citation of it into the commits that built it, the way §9 already reads for plan 4's deleted PRD. *(`public/robots.txt` used to point at the deleted `prd/2-public-share.md`, as did **ten other files** this line and `prd/11`:312 both failed to count — all eleven re-pointed on 2026-11-23, so the example this line cited is no longer live. The pattern it warns about stands: `prd/11`'s own deletion must re-point `CLAUDE.md` §1 in the same commit, and must grep for citations rather than assume there are none.)*
- [x] 34. **The reset link has somewhere to land** (plan 21 step 1, added 2026-11-07). Open **Auth → URL Configuration → Redirect URLs** and confirm it lists **both** of these, character for character: `https://animetracker-btpk.onrender.com/reset-password` and `http://localhost:8081/reset-password`. Add them if absent — that is `prd/11` q2's answer, signed off the same day, and **step 3's check cannot pass without it**. Then `npx jest __tests__/appUrl.test.ts`, which pins those same two strings. This line exists because it is the one part of the feature **no test can read**: Supabase refuses a `redirect_to` that is not on that list and silently falls back to the project's Site URL, which drops the user on the Library's login gate holding a URL fragment nothing consumes — a dead link that looks like a working one. **Failure looks like** either entry missing, a trailing slash on either, a **wildcard** host anywhere in that list (never, per q2 and the standing line in `oauthOrigin.ts`), or the test disagreeing with the dashboard — in which case the dashboard is right about what Supabase will accept, and `RESET_PASSWORD_PATH` is what moves. **Plus plan 21 step 4** (same two minutes, so not its own line): `CLAUDE.md`'s Setup/secrets now states this requirement and quotes both strings, so read the dashboard against that paragraph rather than against this one — and if they disagree, that paragraph is the thing to correct.
  **Cleared 2026-11-10, and it failed first — which is the whole argument for this line existing.**
  The Redirect URLs list was **empty**: "No Redirect URLs", neither entry present. So password
  reset was broken in exactly the shape the line predicts — Supabase ignoring the `redirect_to`,
  falling back to the Site URL (correctly set to `https://animetracker-btpk.onrender.com`), and
  landing the user on the Library's login gate holding a fragment nothing reads. No error anywhere,
  on either register. Both strings were then added by the user and confirmed.
  `npx jest __tests__/appUrl.test.ts` is 19/19 and pins the same two strings, so code and dashboard
  now agree. **The lesson is the one the line already stated and is worth keeping now that it has
  been paid for once:** a dashboard-only setting cannot be read by any test, so the only thing that
  can find it missing is a person looking at the list. **Line 35 is unblocked** as of this clear.

Thirty-seven lines for thirty-six checks: line 3 clears two migrations in one look, and line 11 is
the second register of eight. Lines 27 and 28 were added 2026-10-23, under the standing rule
below — 27 by plan 22e, whose three screens this list already visits but never with an *empty*
list on them, 28 by plan 22g, which is the first step to change what the native build is made
of, and 29 by plan 26b, whose migration was pushed 2026-10-24. Line 30 was added 2026-10-24 by
plan 26c — the only line on this list that passes by checking that **nothing happens**, which is
why it names the progress line to watch for rather than a thing to read. Line 31 was added the
same day by plan 26d, and is browser-only: the bug it checks cannot occur on a phone, where no
route is linkable. Line 33 was added 2026-11-07 by plan 14, and is the one line here whose first
clause is about a **phone** specifically: the finding it closes was that Recommended stacked five
blocks above its first result at 390dp, which a wide window never showed. Line 21 was added 2026-10-21 by plan 27 step 2's two fixes; line 9
grew a clause the same day rather than becoming a line of its own, since it sends you to the same
page, and grew a second on 2026-10-22 for the same reason. Lines 22–26 were added 2026-10-22 by
plan 28. **Line 32 was added 2026-11-06 by plan 30a and 30b**, which share it because they share a
screen set — 30a rewrote what draws every chip and 30b is a claim about what a chip looks like when
selected, so one pass over the eleven sites answers both; **line 26 was amended the same day by
30c**, since it already sends you through `DESIGN.md` line by line and 30c only changed that
document. **Lines 34 and 35 were added 2026-11-07 by plan 21 steps 1 and 3**, and 35 is the only line here
with a **prerequisite**: it cannot pass until 34 is ticked, because 34 is what makes the link land
anywhere. **Plan 21's steps 2 and 4 added no line of their own** — 2's clause went on line 25 and
4's on line 34, both because they send you to something the gate already opens, which is the
standing rule rather than a saving. **Line 36 was added 2026-11-07 by plan 19 step 2**, and is its
own line rather than a clause on an existing one because nothing else here asks you to visit a
screen *twice* — the whole claim is about what the second visit does. **Line 37 was added the same
day by plan 19 step 3**, and is unlike every other line here in one way worth stating: its second
half is the only check in this list whose failure is **a revert rather than a fix**, because what it
would have found is one account's data on another account's screen. 34 is also unlike every other line here in that it checks a setting rather than the app: the Redirect URLs allowlist is a dashboard field no test and
no migration can read, and the feature fails *silently* without it. When a line clears, strike it
here and compress its bullet below.

**Anything built between now and plan 3 adds its own line to this list** — plan 28 is the last one
still to build (it added lines 22–26 and amended nine more), and the gate is "everything is
checked", not "these twenty are". The build order is unchanged: empty this list, then move the
region.

**The web register was checked 2026-10-18, and what is left is the phone one.** Cleared that day,
on web: plan 7 steps 1 and 4, plan 7 step 5's step 0, plan 5's onboarding column, all three of
plan 9's steps, the monthly-sync button's (it completes — see the paragraph below; the plan number
this line used to carry was wrong and now collides with the corner-exit plan), plan 7 step 2's
step 2 (its two-track and skipped cases; see its bullet), and the two fixes that session produced. Five of the eighteen need the Android emulator:

- **Plan 18 — the fifth status chip.** The smallest look in the list, and the one to take while
  any Detail screen is already open. The status row's last chip must read **Track marks**
  rather than "Auto". On **web** it is the bottom of the five full-width chips in the 240px STATUS
  column: it must sit on **one line** with room to spare, and pressing it must still put a series
  back on derived status (pick **Dropped** first, then it, and watch the pill above go back to
  "Watched 3/5 seasons"). On the **phone**, the row scrolls horizontally and this chip has always
  started past the right edge — so scroll the row to its end and confirm the label is whole, not
  ellipsised, and that the other four chips did not move. Failure: a clipped or wrapped chip, a
  chip that no longer clears a manual status, or the word "Auto" surviving anywhere on screen.
  `npx tsc --noEmit` and `npx jest` (537) ran green in-session; neither can see a pixel.
- **Plans 13 + 15 — two headings, and the row as the tick.** The newest, and the one with the most
  to look at on one screen. Open a show that has **both seasons and films**: the list now carries a
  **Seasons** heading and a **Movies** heading, seasons first, the films numbered **Movie 1**,
  **Movie 2** under their own heading — and the counter and meter above are *unchanged*, still
  speaking for the whole series. Open a **seasons-only** show (the six-season one this was asked
  about): there must be **no heading at all**, not a lone "Seasons". Open a **standalone movie**:
  one row, no heading. Then the tick. Tap a row **anywhere but its two buttons** — on the title, on
  the subtitle, in the gutter left of the box — and it should tick; tap again and it unticks. Press
  the **ⓘ** on the right: the cover-art-and-summary popup opens, which is where tapping the title
  used to lead. Press the **×** beside it: the row reads "Won't watch", and neither button may also
  toggle watched. On **One Piece**, every arc row ticks from anywhere in the row, and its header has
  no tick target — only the ⓘ. On a **currently-airing** season, the green "Currently airing" badge
  now sits *under* the subtitle, and the title above it should be **wider** than it was before, not
  narrower. Both registers; on web, open the console and confirm this screen logs **no
  `validateDOMNesting` error** (the shape that caused one is exactly what this step rearranged).
  Failure: a lone "Seasons" heading, a film numbered as a season, a row whose middle does nothing,
  a popup with no way in, ⓘ or × toggling watched as well, a title squeezed to a few characters on
  an airing row, or the counter and meter disagreeing with what the two lists hold.
  `npx tsc --noEmit`, `npx jest` (537, 5 of them new in `__tests__/numberEntriesByKind.test.ts` —
  proven to fail by keeping the empty half, 2 red, and by numbering the whole list once and
  slicing it movies-first, 3 red) and `npx expo export --platform web` all ran green in-session,
  which says nothing about where a tap lands.
- **Plans 11 + 17 — the corner exit and what it calls itself.** The newest. From the **Library**,
  open a show: the top-left arrow is gone and there is an **×** at the right of the hero beside the
  heart and the bin. On web, hover it — the caption reads **Back to library** — then press it and
  you land on the Library. From **For you**, open a show and hover the ×: the caption must read
  **Back to recommended**, and pressing it must land you back on For you, not the Library. Same
  from **Catch up** (one route, so the same words — deliberate). Then open a show from For you,
  *add* nothing and just leave, to confirm the plain case; and separately, from For you tap a card
  that is **not** in your library — the preview screen's wide-web link above the card should also
  now read "‹ Back to recommended". Finally paste `/series/<id>` into a **new browser tab** (a cold
  load, no history): the × must read "Back to library" and actually take you there rather than
  doing nothing. Check the **Remove** flow too — remove a show from that cold-loaded tab and you
  should land on the Library, not sit on a Detail screen for a show that is gone. Both registers;
  on the phone there is **no caption to long-press** (see the finding above), so there the check is
  that the × sits in the corner, the left of the banner is empty, and every one of those exits
  lands on the right screen. Failure: a caption naming a screen you did not come from, an × that
  does nothing on a cold load, an arrow still on the left of the phone banner, the heart or the bin
  having moved out of the corner, or the preview screen losing its link entirely.
  `npx tsc --noEmit`, `npx jest` (532, 13 of them new in `__tests__/backDestination.test.ts` — the
  nesting descent was proven to fail by stopping it at the first segment, 6 of 13 red, and the
  focused-index read by taking the second-to-last route instead, 1 of 13 red) and `npx expo export`
  for both platforms all ran green in-session, which says nothing about where a button goes.
- **PRD 7 step 5 — the reason chips.** Two halves that fail differently. On a show
  with several seasons, tap **Dropped**: the sheet opens with the season list *and* a "WHY DID YOU
  STOP?" row of six chips under it. Pick **Boring**, close the sheet, **force-close and reopen the
  app**, tap Dropped again — Boring is still selected, because it is a column on the row rather
  than anything remembered. Tap it once more and confirm it clears. Then the half that cannot be
  seen on an existing show: from **Discover**, add a *new* show as **Dropped** with a reason, open
  it, and confirm the reason came through the insert — that is the `add_series` path, and a lost
  reason there inserts a perfectly correct row with nothing on it and no error anywhere. Finally a
  **one-season show or a standalone movie** marked Dropped: the sheet must open with the chips and
  **no** season list above them (the 2026-10-20 decision above), and in the Add dialog that same
  show must reach a second step headed "Why did you drop ...?" with no picker. Both registers.
  Failure: a reason that is gone after a relaunch, a reason lost on a newly-added show, a
  one-entry show opening no sheet at all or opening one with an empty picker in it, or a chip that
  cannot be unselected. `npx tsc --noEmit`, `npx jest` (488, 11 of them new — 3 in
  `__tests__/seriesPayload.test.ts`, 2 in `__tests__/dropReason.test.ts` and 6 in
  `__tests__/addChoice.test.ts`; the payload ones and the one-entry predicate were proven to fail
  by sending the camelCase key and by dropping the reason half of `needsSecondStep`) and
  `npx expo export` for both platforms all ran green in-session, which says nothing about what
  reaches Postgres.
- **PRD 7 step 4 — the `drop_reason` column.** **Half cleared 2026-10-19**: the user ran
  `db push`, and `migration list` verified in-session that all eighteen are applied on both sides
  with nothing pending and no drift. **Owed: open the Library and confirm it still loads**, with a
  show's status pill and meter unchanged. Failure is the list erroring on an unknown column —
  which the push should have made impossible, and is exactly why the half a terminal cannot do is
  still worth doing. Nothing in the app reads or writes a reason yet; step 5 is
  what puts the chips on screen. `npx tsc --noEmit`, `npx jest` (477, 6 of them new — 5 in
  `__tests__/dropReason.test.ts`, which holds the TypeScript code list and the SQL `check`
  constraint to each other and was proven to fail by breaking the migration, plus one in
  `__tests__/sharedLibraryFunction.test.ts` keeping a reason off the public page) and
  `npx expo export` for both platforms all ran green in-session, which says nothing about what the
  remote holds.
- **PRD 7 step 3 — the drop sheet on Detail's Dropped chip.** On a show with several seasons, tap
  **Dropped**: the status writes as it always did *and* a sheet opens asking how far you got. Tick
  3 and press **Done** — the pill still reads **Dropped** and the meter and counter read 3/N, which
  is plan 10's whole request. Tap **Dropped** again and dismiss by tapping outside immediately: the
  status is still set and the ticks are still there, because every tick in the sheet is its own
  write and dismissing is not a cancel. Confirm the sheet says so in words (it is the sentence that
  stops a pill which stays "Dropped" reading as a bug). Then try a **standalone movie or a
  one-season show** — there must be **no sheet at all**. Press **Mark all** inside the sheet and
  confirm a `WONT_WATCH` entry is left skipped. Both registers: the phone chip row and the wide-web
  status column open the same sheet. Failure: dismissing reverts the status, the ticks are lost on
  dismiss, the ticks move the pill off Dropped, a one-entry show pops an empty sheet, or **Done**
  is unreachable on the longest show you can find. `npx tsc --noEmit`, `npx jest` (471, unchanged —
  the step adds no pure logic and its one gate is `needsEntryPicker`, already covered) and
  `npx expo export` for both platforms all ran green in-session, which proves it builds and says
  nothing about what it does.
- **PRD 7 step 2 — the entry picker in the Add dialog.** From **Discover**, add a 6-season show as
  **Watched**: step 2 should open with all six already ticked and the row should read 6/6 with no
  second visit. Add another as **Dropped** with 3 ticked — the row reads 3/6 and the meter draws
  it, which is plan 10's whole request. Add a **standalone movie**: there must be **no second step
  at all**. Tap a row anywhere but the box and it should tick (plan 15). Check **Add** is still on
  screen without scrolling on the longest show you can find, and that **Back** returns to the
  status list with the choice intact. Both registers. Failure: the dialog grows past the fold on a
  phone, a single-entry show shows an empty picker, Add is unreachable, or a show added as PLAN
  comes out with something ticked. `npx tsc --noEmit`, `npx jest` (471, 17 of them the rewritten
  `__tests__/addChoice.test.ts`) and `npx expo export` for both platforms all ran green
  in-session, which proves it builds and says nothing about what it does.
- **Plan 7 step 5's step 5 — the destructive re-import is gone.** **Its migration half cleared
  2026-10-19**: `migration list` showed `20261019010000` on both sides with seventeen applied and
  no drift. What is left is the behavioural half. On an account with shows: mark one entry **won't
  watch**, set a **manual status** on a second show, **like** a third, run "Check for new shows" to
  completion, and confirm all three are exactly as you left them — those are the marks MAL cannot
  give back, and the whole point of the deletion. Also confirm nothing in the three-dot menu or in
  that sync offers to *replace* a library. `npx tsc --noEmit`, `npx jest` (460, 4 of them new in
  `__tests__/noLibraryWipe.test.ts`) and the grep for both names all ran green in-session, which
  proves the code is gone and says nothing about what the remote still holds. Failure: a "replace
  existing library" dialog anywhere, or any of the three marks reset.
- **Plan 7 step 5's step 4 — the review surface.** The one with the most to look at, and the one
  that finally lets the queue drain. Open the banner, settle a show two different ways, and
  relaunch. The step's own section has the full **Check:** block. `npx tsc --noEmit`, `npx jest`
  (456, 6 of them new in `__tests__/markAllWatched.test.ts`) and `npx expo export` for both
  platforms all ran green in-session, which proves the screen builds and says nothing about what it
  does.
- **Plan 7 step 5's step 1 — the queue predicate.** Terminal, one minute: `npx jest`. It ran green
  in-session (450 tests, 21 of them new in `__tests__/reconcileQueue.test.ts`), so what is owed is
  the human half — run it, and read the new file's comments to confirm each expected figure is
  derived from the inputs rather than read off the implementation.
- **Plan 7 step 5's step 2 — the `reconcile_reviewed_at` column.** **Half cleared 2026-10-19**:
  pushed, and `migration list` verified in-session showing `20261019000000` on both sides with no
  drift. Owed: open the Library and confirm it still loads, with a show's status pill and meter
  unchanged. Failure is the list erroring on an unknown column — which the push should have made
  impossible, and is exactly why the half a terminal cannot do is still worth doing.
- **Plan 7 step 5's step 3 — import stops gating.** The one with the most moving parts, and the
  one that needs a real MAL account: a fresh MAL-linked account should import behind a progress
  bar and land on a populated Library with no checklist in between, the banner should name a
  number, and a relaunch must not re-import. The step's own section has the full **Check:** block.
  `npx tsc --noEmit` and `npx jest` (450) both ran green in-session, which proves nothing about
  the routing.
- **Plan 7 step 3 — the dark-mode walk.** Emulator only (`adb shell cmd uimode night yes`), and
  the one most worth running: the bug below shipped inside it.
- **The phone register of three already-cleared checks** — plan 7 step 4, plan 5's onboarding
  column and plan 7 step 5's step 0 each ask for both registers, and the wide-web grid and the
  phone list are the same components in different layouts. Also the emulator half of the
  Paper-icon fix.
- **Plan 7 step 2's step 1** — terminal, one minute: `npx jest` and `npx tsc --noEmit` both ran
  green in-session, so what is actually owed is the human half — `git diff 45f0c62~1 -- __tests__/`
  and confirming no existing `watched`/`total` figure moved.
- **Plan 7 step 2's step 2** — **mostly cleared on web 2026-10-18**, measured off the screenshot
  rather than eyeballed: Demon Slayer drew two 5px tracks, the seasons one 555px green + a 1px
  channel of bare `meterTrack` + 138px dimmed of 694px (4/5 seen, 1/5 skipped, to the pixel), the
  movies one solid, and the dimmed tone was exactly `0.4 x green + 0.6 x meterTrack` — the
  composite `__tests__/themeContrast.test.ts` asserts. **Still owed:** a standalone movie (one
  track, no empty seasons track above it), a plan-to-watch show (the deliberate empty 0/N track —
  §7 q5's "does this read as noise" question, which only a screen can answer), and the phone
  register.
- **Plan 7 step 2's step 3** — the meter on the Library's two registers, with the `COUNT` lens.
  Web is enough for the lens half (the Watched X/Y tab's chips exist in both registers); the phone
  list is the usual second register. `prd/6-draw-the-rollup.md` §8 step 3 says what failure looks like.
- **Plan 7 step 2's steps 4 and 5** — the public page's summed bar is gone and the orphaned styles
  with it; open your `/s/<slug>` beside your own Library and confirm one show draws the same tracks
  in both, and that the page still renders at all. Needs the deployed web build or a local dev
  server, not the emulator. (`npx tsc --noEmit` and the `grep` for orphaned style keys both ran
  clean in-session; the page load is the half a terminal cannot do.)
- **Plan 5's Edge Function error messages** — **CLEARED 2026-11-13** as gate line 19's key-swap
  half: with a deliberately bad key, “For you” showed “The model provider refused the request
  (401).” — the function’s own sentence and status, not a generic error. See line 19 above.

Each one's **Check:** block says what to open and what failure looks like. Nothing is pushed until
they are confirmed.

**A hook called outside a component shipped in plan 7 step 3 and ran for a day.** Found 2026-10-18
by the user on web, fixed in `cde12b3`: `PaperIcon` in `app/_layout.tsx` called `useThemeColors()`,
but Paper *invokes* the `settings.icon` callback (`icon({ name, color, size })`, inside the
SettingsConsumer in its own `Icon`) rather than rendering it, so every screen carrying an
IconButton, checkbox or chip threw "Invalid hook call" — in light appearance too, so this was never
a dark-mode bug. **Step 3's own check would have caught it on first load**, which is the argument
for the three emulator checks above in one sentence.

**The monthly sync had never once performed its only write. It took TWO fixes, five weeks apart,
and the first one's entry claimed the job was done.** *(Rewritten in place 2026-11-24 by plan 63
step 4. What stood here from 2026-10-15 to 2026-11-20 was "has never actually worked, and now can" —
right in its first half, wrong in the half that mattered. The original wording and the 2026-11-20
annotation that caught it are in `git show c7f3f4d:build_plan.md`.)*

**Reason one, the grant — found 2026-10-15 while checking plan 4 step 3.** `series`/`series_entries`
were granted to `authenticated` only, never to `service_role` (every table added after Phase 7 got
both). So `mal-monthly-sync` — which selects eligible series, inserts new `TV_SEASON` rows and
flips `new_season_available`, all as service_role — failed with "permission denied for table
series" from Phase 11 onward, in the cron run and behind the "Check for new seasons" button alike.
`20261015020000_service_role_library_grants.sql` fixed it and is pushed.

**Reason two, the missing owner id — found 2026-11-20, round thirty-two.** The insert built nine
keys and **no `user_id`**, a `not null` column with no default and no trigger to fill it, so the
write raised `23502`, the error rethrew, and `Deno.serve`'s catch returned 500. Fixed by plan 63
step 1 (`8b7be48`), deployed 2026-11-23, and **check `AD` passed 2026-11-24**: the first time this
feature has ever written a row, and the first time the `NEW` badge has been drawn from real data
rather than a Jest fixture.

**Two lessons, and the second is the one that cost five weeks.**

- **Fixing the first reason did not reveal the second; it uncovered it and hid it at the same time.**
  The button completed cleanly on 2026-10-18 with no "permission denied" — and that run is **fully
  consistent with reason two still being live**, because a run that discovers no new season never
  reaches the insert at all. **A clean run is not a successful run** when the only write is
  conditional.
- **"That half is waiting on the world rather than on anyone" is what let it sit for a month.** The
  entry treated "a new season actually appearing" as unobservable and stopped there. It was not:
  plan 63's q6 **manufactures the precondition** — delete a series' last `TV_SEASON` row and let the
  sync restore it — which is what finally ran the write. **When a check is blocked on an external
  event, ask whether the precondition can be created before recording it as unverifiable.**

**The live project is in step with the code, and nothing is owed on it** — re-verified
2026-10-19 after the eighteenth migration's push: eighteen applied on both sides, nothing pending,
no drift. `delete-account` was deployed 2026-10-15 (`--use-api`, version 3), which cleared the one
deploy that had been outstanding and picked up both `recommendation_lists` and `shared_libraries`
in its sweep.

**Five functions had been running pre-2026-08-12 bundles, and no longer are** (found and cleared
2026-10-17 by comparing each function's deployed `updated_at` against its own source history —
worth repeating whenever a deploy's reach is in doubt, since `functions list` reports a version but
never which commit it holds). `mal-discover`, `mal-push`, `mal-recommendations` and
`mal-session-exchange` were deployed 2026-08-07 and `mal-monthly-sync` 2026-08-08, while all five
had source changes from 2026-08-12/13 — the whole undeployed delta being plan 5's `describeError`
wrapping plus `_shared/errors.ts` and `malAuth.ts`'s raw-`PostgrestError` fix. Diagnostics only, no
behaviour change, which is why nothing ever surfaced; but it did mean **plan 5's error-message work
was only live in the functions redeployed since 2026-10-14**, and those five still returned the
generic `"<name> failed"`. All five are redeployed (`--use-api`, versions 6/6/6/7/5) and every
function is now in step with its source.

**Everything scheduled, in order:**

1. **Plan 5** — eight small fixes. All eight built; seven checked, and the eighth (the Edge
   Function error messages) needs the deliberate bad-key deploy described above. Nothing in it is
   left to write.
2. **Plan 7** — execute what the design critique found. **All five steps built**: 1 and 4 on
   2026-10-15, 3 on 2026-10-17, 2 (its own five PRD steps) on 2026-10-18, and 5 (its own six) on
   2026-10-17/19. Nothing is left to write; what is left is checks, itemised above. **Read its
   section before any UI work anyway** — it carries a map of every dialog and transient state the
   critique could not see, and that map is the one part of it no step consumed.
3. **Plan 9** — make "For you" fast. **All three steps built and checked 2026-10-18**, nothing left
   to write, and its migration is applied. Changed nothing about what the list contains. Plan 3
   would multiply its gains rather than replace them.
4. **Plan 4** — the public share link. **Done and checked 2026-10-16.**
5. **Plans 10-18 — the fixes asked for 2026-10-19.** Nine of them, all on screens that already
   exist. **Scheduled before plan 3 on the user's instruction, 2026-10-19**: they are small, they
   are what the app is wrong about today, and not one of them is made easier by a faster region.
   Four were specified and signed off by `prd/7-how-far-and-why.md` (10, 12, 14, 16 — seven steps,
   all landed) and five needed no PRD at all (11, 13, 15, 17, 18), of which **11 and 17 landed
   together on 2026-10-20** and **13 with 15's Detail half the same day**. **What is left to build
   is 18**; everything else here is checks. The groupings that mattered, kept as the reason:
   **plans 11 and 17 were the same control**, **plans 13 and 15 were the same entry list on the
   same screen**, and **plans 10, 12, 14 and 16 were one season picker, one "mark all" and one drop
   dialog between them**, with plan 15 a requirement on that picker rather than separate work.
   Build each group in one pass, or the screens end up disagreeing with each other.
6. **Plan 3** — move the Supabase project to a closer region. **Last, by the same instruction**, and
   now specified in `prd/8-closer-region.md` (awaiting sign-off). **Gated on "The check gate"
   above being empty** — the user's instruction, 2026-10-20: everything gets checked before the
   server moves, because a defect found afterwards across two live projects is a defect nobody can
   attribute.
   It is the largest change left and the only one that moves where the data lives. It multiplies
   plan 9's gains rather than replacing them and nothing above waits on it, so it loses nothing by
   going last. **Sequence it after PRD 7 is finished, not alongside it** — PRD 8 §5 says why.

**Unscheduled: nothing.** Plans 2, 25 and 31 all landed 2026-11-08 — plan 31 ahead of the gate, for
the reasons in its own section, with two user checks and one decision (whether to send its §4(b)
notice) left behind it. What plan 25 step 3's reading left is in "What is still owed": the six MAL
wording corrections (**done**, plan 31 step 2), the §3(c) risk (**done**, plan 31 entire, bar the
sending) and three unmet obligations, of which **§4(b) is now drafted and §4(c) and §4(f) still have
no plan** — and the §4(b) one wants the user's decision before the owed Render deploy.

**The order was changed 2026-10-19 on the user's instruction**: the nine fixes asked for that day
(plans 10-18) go before plan 3's region move, which is now last. The numbered list above is the
order; the plan numbers are only the order they were written down in.

**Do not take "the first step not marked done" by file order** — this list is the order, not the
file. The next thing to build is **plan 19 step 1** (Discover's uncached list calls), and it is the only one. Every other
remaining heading is unscheduled (plan 2's two), waiting on a PRD (plan 3), or waiting only on a
check.

**Done and checked:** plan 1 (recommendation variety), plan 6 (the sidebar greeting) and plan 8
(MAL sign-in on a localhost dev server, which unblocked every check touching sign-in, linking,
import or push) — all 2026-10-14 — plus six of plan 5's eight items, and **plan 4 in full**
(the public share link, 2026-10-16).

**The live project is set up for the model steps** as of 2026-10-14: the `taste_profiles` and
`model_call_quota` migrations are applied, `taste-profile` and `taste-candidates` are deployed,
`GROQ_API_KEY` is set, and Global ZDR is on. Both functions were **redeployed 2026-10-16 on
`openai/gpt-oss-120b`** after Groq retired the previous model — see "What is still owed" for why a
hardcoded model id is a dated fact, and the commit for why a reasoning model is not a drop-in swap.
**Deploying an Edge Function from this machine needs `--use-api`** — Docker isn't installed, and
without that flag the deploy fails in a way that is easy to scroll past, leaving the client to get
a 404 that surfaces as a generic error.

**Everything is pushed, as of 2026-10-16 — and that date is the whole of the claim.** More than a
hundred commits have landed locally since (the current figure is in "Current state", re-derived
rather than incremented), so this paragraph explains why the old permission is spent, not what the
remote holds today. The 72-commit backlog that had been sitting unpushed
since `244f20f` went up when plan 4 was finished, on the user's explicit say-so, and the two
commits after it the same way. The old "push once we are done with the current build plan"
condition is spent; **ask before the next push rather than assuming it carried over**, since it
was granted for a backlog that no longer exists.

**Two things the deployed web build needs, set on Render and not in this repo** (confirmed live
2026-10-16): `EXPO_PUBLIC_SITE_URL` as a *build-time* environment variable, since Expo bakes
`EXPO_PUBLIC_*` into the bundle and `.env` is gitignored; and the SPA rewrite `/*` →
`/index.html`, without which a cold `/s/<slug>` is a 404 because it is not a file.

**Two different plans were numbered 7 on 2026-10-14** — the design critique's and the OAuth fix's
— because they were written into this file from two directions on the same day. The OAuth one was
renumbered to 8, since the design-critique plan is cross-referenced from three other sections and
it from one. Check the highest existing number before adding a plan.

Last shipped before this plan existed: Phase 12's direct-Postgres cutover and web build
(2026-08-12), plus the UI fixes in commits up to `244f20f`. `PLAN.md` holds that history.

## Checks that are not gate lines

**Written down 2026-11-07, during the compression, because the gate was never the complete list.**
Eight outstanding checks lived only inside the plan sections that have now been compressed, and
more were added since.

> **EVERY LETTERED CHECK IN THIS SECTION HAS NOW PASSED — 2026-11-23, on the user's report, all in
> one sitting: A, H, I, K, L, M, N, Q, R, S, T, U, X, Y, AA, alongside the gate's last three.** The
> next check written takes **AZ** — **`AY` went to plan 66 step 5 and `AX` to plan 61 step 1 on 2026-11-26** — **`AU`, `AV` and `AW` went to plan 66 steps 2 and 3 and plan 65 the same day** — **`AT` went to plan 69 on 2026-11-26** — **`AQ` went to plan 44 step 2 on 2026-11-25, and `AR` and `AS` to plan 41 step 2 and plan 45 on 2026-11-26** — **`AM`, `AN` and `AO` all went to plan 40's steps 2, 3 and 4 on
> 2026-11-25 and all three passed, and `AP` to plan 42 step 2 the same day** (this line said `AM`,
> then `AN`, then `AO`, then `AP` — **five corrections in one sitting, which is the argument for
> reading the top banner's sentence instead of this one**); `AD`–`AG` went to plan 63's four steps and `AH`/`AI` to plan
> 64's steps 1 and 2, all on 2026-11-24 (this line said `AD` until then); `AJ` and `AK` were
> claimed by plans 72 and 73 on 2026-11-25, and `AL` by plan 64 step 3 the same day (this line
> said `AJ` until then — **it is the second time it went stale, so read the top banner's letter
> sentence, which is the one kept current**). A–Z and AA are spent, and **`AB` is plan 70's and `AC` plan
> 71's**, both claimed in a PRD and neither built (`prd/56`:619-620). Three of those ticks carry a shortfall
> that is recorded rather than buried: **I and K were ticked without their probe numbers** (they
> asked for console figures, not a verdict), which is why **plan 37 step 3 is closed as abandoned**
> — K was the measurement that decided whether it ships; and **H's hearing clause was ticked without
> a device that could install TalkBack**, `Samsung_Galaxy_S21` having no Play Store.
>
> **"The gate is empty" still does not mean "every check has run".** The **unlettered reading and
> terminal checks below — the ones that were never surfaced in `CHECKS.md` and so were never part
> of what the user reported on — are untouched by that sitting.** They are reading checks, mostly:
> read a document and say whether you agree with it. None of them blocks plan 3, and none should be
> ticked on anyone's behalf. **One exception, and it is the newest line here:** the eight-compressed-
> plans check *is* in `CHECKS.md` (under "What is left", with a pointer line in the owed list), so it
> is handed over the way a lettered check is and is the only unticked line in that file. Being
> unlettered is about the letter scheme having been double-claimed, not about hiding from the handoff.

- [x] **The dead MyAnimeList link — check Y, written 2026-11-22, and the only line in this file
  that must be run *inside* another check.** Plan 52 step 5. Check U's clause 2 deletes the
  `mal_accounts` row, which is exactly the state this needs — **a running app that still believes
  MAL is linked** — and U's clause 3 restores it, so in that window it costs nothing where run
  alone it costs the tokens twice. **No deploy; client-side only.** Three clauses: the menu still
  offers the three MAL actions, "Check for new seasons" says *"Your MyAnimeList link has stopped
  working."* with a **"Link again"** button **rather than "No new seasons found"**, and the three
  actions are **gone** from the menu afterwards. **Do not reload the app first** — a reload re-reads
  the status and hides everything, and the stale belief is the subject. Full wording in `CHECKS.md`.
  The terminal half is pinned by `__tests__/malLinkLost.test.ts`, six mutants each caught by one
  assertion; it cannot see a sentence on a screen or a menu item going away.
- [x] **The spacebar that used to scroll the page — check AA, written 2026-11-23 and the newest line
  here. THE FIRST DOUBLE-LETTER CHECK: A–Z are all spent, so the scheme from here is AA, AB, AC.**
  Plan 68 steps 1–4. **Four of its five clauses are read in DevTools rather than seen**, because the
  plan deliberately changed nothing a sighted user looks at — which makes clause 1 the only one that
  is a behaviour: Tab to a series' synopsis on the web dev server and press **Space**, and the text
  must expand where it used to **scroll the page** (react-native-web activates on a spacebar only for
  a button-ish role, and the control had none). The other four read `aria-label` and `aria-expanded`
  off the synopsis, a preview entry row and a "Check for new shows" header, and confirm nothing
  visible moved. **Needs `npx expo start --clear`** — this machine's Metro does not rebuild on a file
  change, so without it the check reads last night's bundle. **A `validateDOMNesting` warning in the
  console is a failure and a specific one:** the two rows now carry a `button` role on the sign-off's
  reading that neither subtree holds a real `<button>`, so a warning means that reading was wrong.
  **The seven other sites that still write a state web discards are NOT a failure of this check** —
  out of scope on purpose, round thirty-eight's candidate. Pinned where a test can reach it by
  `__tests__/announcedControls.test.ts`, 15 assertions, mutation-checked five ways; it cannot see a
  focus ring move or a key scroll a page. Full wording in `CHECKS.md`.
- [x] **The two marks a stranger sees — check X, written 2026-11-22.**
  Plan 48 step 7, and deliberately *narrower* than `prd/34` q7 (b) was written: checks V and W
  between them covered **five of the seven draw sites** (76 login, 64 privacy, 36 × 3), so what is
  left is the share page's **26px brand row** and its **48px "isn't being shared" state**, plus the
  short-window clause, on both. **The 26px site is the only reason the scale grew `xs` 6** — `sm` 8
  there is 0.308 of the side and would have clipped the artwork worse than the flat-0.3 formula it
  replaced — so it is the one site where the token's existence, not just its value, is what gets
  looked at. The arithmetic is pinned by `__tests__/markRadius.test.ts`; whether 6px at 26px reads
  as a rounded tile is not. Reachable on web without a device: any unreal slug (`/s/nope`) gives the
  48px screen and a live share link gives the 26px header. Full wording in `CHECKS.md`. **The
  login screen's own short-window defect is NOT this line** — it is the first entry in "What is
  still owed", measured at 504px, and it is a layout fix. **If the corner reads wrong to the user's
  eye it is a band change in `markRadius`, one line** — the same clause check V settled for 64.
- [x] **One mark size for one role — check W, PASSED 2026-11-22**, the day after it was written.
  Plan 48 step 5. **Nothing moved across the breakpoint, which is the pass**: the three
  header-role draw sites are one size on a real screen and not only in a test.
  The Library header drew the mark at **34** on the wide register and **36** on the narrow one,
  two pixels apart with no comment at either site; both are 36 now. **The check is a browser
  resize across the 900px breakpoint, not a look** — 2px at a 35px draw is ~6%, so a pass
  looks like nothing happening, and comparing two states of one screen is the only way it was
  ever visible. Full wording in `CHECKS.md`. The terminal half is pinned: the test **counts**
  two `size={36}` draws and asserts `size={34}` appears nowhere.
- [x] **The mark’s corners, after a rule replaced a multiplication — check V, PASSED 2026-11-21,
  the day it was written.** Plan 48 step 4. **The clause only the user could call came back
  fine** — 8px does not read as too square at 64 — so `coverRadius`’s boundaries stand and
  `prd/34` q2 option (b) is not needed. **Do not re-open the band question on an agent’s
  reading**: it was decided with the cost stated and then confirmed on a screen. `AtLogoMark` computed its own radius as a flat 0.3 of the side,
  so one piece of artwork was drawn at **six roundnesses**, none of them on the scale; `markRadius`
  now decides it in three bands and **every mark gets squarer** — 76 goes 22.8 → 12 and 64 goes
  19.2 → 8, the two largest changes. **No size moved** (q3 was signed as 76 unchanged), so this is
  purely a shape check. The full wording is check V in `CHECKS.md`. **The one clause only the user
  can call** is whether 8px reads as too square at 64: they took `coverRadius`’s own boundaries
  over a set tuned to preserve today’s look, with that cost stated — **so if it reads wrong, the
  bands are what changes, not the mechanism**, and `prd/34` q2 option (b) is written out already.

- **PASSED 2026-11-23, user-reported.** **The Remove that used to say nothing — check T, the newest line here (2026-11-19), and the
  only check in this file that asks for the network to be turned off.** Plan 58 steps 2 and 3.
  `confirmRemove()` on Series Detail used to call `back.onPress()` and then
  `deleteSeries(...).catch(() => {})`, so a removal that failed was indistinguishable from one that
  worked: the optimistic write took the row out of the Library, the rollback put it back into a
  list the user was no longer looking at, and nothing was said. It now awaits the write, navigates
  on success, and on failure stays put and says the Library's own sentence —
  `Couldn't remove "<title>". It's still in your library.`
  **Three clauses.** (1) The ordinary path: Remove a show from Detail, confirm, land back where you
  came from — the half that must not have broken. (2) **With the network off** (airplane mode, or
  DevTools → Network → Offline on web): the Remove button spins, **nothing else on the screen
  moves**, the dialog stays put and will not dismiss on a backdrop tap, then it closes and the
  message appears — and the show is still there afterwards. (3) **The wrong frame to watch for:**
  the words *"This show isn't in your library."* must never appear, not even for an instant.
  **Why clause 3 is the one that earns this check.** `removeConfirmDialog` is rendered inside the
  main return, and the delete is optimistic — so the series leaves the cache the instant the write
  is made and the `!series` branch would win, unmounting the dialog at exactly the moment it is
  meant to show that something is happening. The fix holds the last non-null series in a ref and
  renders from it while `removing` is set. **A correct implementation and one missing that hold
  look most alike on precisely that frame**, which is why it is written down as a thing to watch
  for rather than left to be noticed.
  *Terminal half, all of it green and none of it able to answer this: `npx tsc --noEmit` clean,
  **1169/1169 over 83 suites**, the new suite being `__tests__/writeFailuresReported.test.ts` —
  proved by three mutations, each failing exactly one of its three assertions. What it asserts is
  that no bare swallow exists on a write in `app/` outside a two-entry allowlist, and that both
  Remove paths word the failure identically. **It cannot press the button**, and the behaviour
  under a failing network is the whole of what is left.*
- **PASSED 2026-11-23, user-reported.** **The mark after the asset swap — check S, the newest line here (2026-11-16).** Plan 46 step 3.
  `AtLogoMark` draws `assets/mark.webp` (512×512, RGB, WebP q90, **28,446 bytes**) in place of the
  2048×2048, 4,489,518-byte `assets/icon.png` it used to `require()`, at **no change to any drawn
  size** — so the check is whether the step is the visual no-op it is meant to be. The mark on the
  login screen (76px, the largest), the privacy notice, the Library header and the wide-web sidebar,
  **in both appearances**, then **the login mark at 200% browser zoom**, which is the tightest case
  the arithmetic knows about (304 real pixels of 512 at 2× DPR). Failure is visible banding or
  stepping in the gradient — the artwork is `DESIGN.md`'s smooth three-hue Signature Gradient, which
  is what a lossy encoder damages first — a soft, blurred or blocky edge, or a mark that has changed
  shape or colour. A pass is "I cannot see any difference".
  **Why this check carries more than usual, now that steps 4 and 5 are both in.** The two tests and
  the re-measure are green — **63,217 image bytes, a 98.60% fall**, hitting the paper figure to the
  byte — and **not one of them can see the thing this check is for.** A sha-256 says the file is the
  one that was measured; a byte count says the budget was met; neither has looked at the picture. So
  criterion 1 is green and whether the mark still *renders* is unestablished, which is the whole of
  what is left. The fallback is costed and reversible — a 512px RGB PNG at 269.0 K, which still
  clears a 95% fall on the total but **not** the ≥95% image criterion, so a failure here reopens
  q1 rather than just swapping a file.
  *Terminal half, all of it green: `npx tsc --noEmit` clean and `npx jest` **1162/1162 over 82
  suites**, the new suite being `__tests__/imagePayload.test.ts` — whose two mutations each fail
  their own test and no other. `webp` is in Metro's default `assetExts` and there is no
  `metro.config.js` overriding it; `expo-image` 57.0.2 decodes WebP on all three platforms (the
  sign-off's four greps, now the installed-packages bullet in "Standing lessons").*
- **PASSED 2026-11-23, user-reported.** **The selected Catch-up kind tab's label — check R (2026-11-15).** Open
  **For you → Catch up** and read the **selected** chip in the Seasons / Movies / Future releases
  row: it must say its own name and count, white on Control Blue. Before the fix it was a blank
  white pill — `onPrimary` `#FFFFFF` on `surface` `#FFFFFF`, **1.00:1**, and `#17130F` on `#221C16`,
  **1.10:1**, in dark. Tap each kind in turn, in **both appearances**.
  **The clause that matters is the last one, and it is why this check is not just a look at one
  row:** the fix moved `selected && activeFill` after the caller's `style` inside `AppChip`, which
  is **all eleven chip sites at once** — the Library's filter and scope rows, Series Detail's and
  Preview's status chips, the drop-reason chips, the share page's three rows, Recommended's genre
  and sort chips. Every one of them must look **exactly as it did before**. Failure is a blank or
  pale selected chip anywhere, or a chip whose fill or border has changed.
  *Terminal half, already green: `npx tsc --noEmit` clean and `npx jest` 1155/1155 over 81 suites,
  with the new ordering test mutation-checked against each of the two arrays turned round
  separately — each fails it on its own.*
- **PASSED 2026-11-23, user-reported.** *(check A.)* **Plan 26a — the title-resolution cache can finally be written.** Refresh "For you" once, then
  `select count(*) from api_cache where key like 'resolve:%'` — invariably zero before the widened
  constraint, non-zero after. Both migrations are pushed and `migration list` shows no drift, so
  this is the only part left.
- **Plan 19 step 1 — Discover's three list calls are cached.** The Network-tab look, plus
  `select key from api_cache where key like 'browse:%' order by key` — three rows after one Discover
  visit, two seasons and the ranking, each at offset 0. The full check is
  `prd/9-faster-loading.md` step 1; it needs a Network tab.
  **RUN 2026-11-13, AND IT FAILED — the cache is not being written at all, by any client path.**
  Driven by `scripts/capture/check-browse-cache.mjs` (Playwright for the visit, PostgREST for the
  rows: `api_cache` is `anon`-readable by policy, so no SQL editor is needed). The three expected
  keys were derived from `currentSeason`/`nextSeason` arithmetic **before** the visit —
  `browse:v1:season:2026:fall:0`, `browse:v1:season:2027:winter:0`, `browse:v1:ranking:all:0`.
  **0 browse rows before, 0 after.** All three sections drew, and the visit made **3 `mal-discover`
  + 81 `mal-anime-detail`** calls — and **a second, immediately following visit made exactly the
  same 84 calls**, so nothing warmed anything.
  **The cause is one keyword, in two places.** `src/repositories/apiCache.ts:55` and `:135` both
  write back with `void supabase.from('api_cache').upsert(...)`. A postgrest-js builder is a **lazy
  thenable** — `PostgrestBuilder.then()` is where the `fetch` is issued (postgrest-js 2.112.2,
  `src/PostgrestBuilder.ts:465`) — so `void` on it never calls `then` and **no HTTP request is ever
  made**. The Playwright network log is the direct evidence: 17 `GET api_cache` (the reads, which
  are awaited) and **zero POSTs**.
  **Corroborated by the table itself:** all 62 rows in `api_cache` are `detail:` and were written in
  one burst on 2026-11-12T17:22 by the **server** half, `supabase/functions/_shared/apiCache.ts:70`,
  which `await`s its upsert. There has never been a `browse:` row or a `resolve:` row — so **owed
  check A fails for the same cause**, and the comment claiming a guest cannot write is a red herring
  twice over: the guest session reads `role=authenticated, is_anonymous=true`, which the RLS insert
  policy admits, and the request is not reaching RLS at all.
  **What it cost, and why it was not cosmetic:** guardrail #3's "cache results" is the whole of our
  answer to §6's no-unreasonable-burden duty, and on the client it had never once happened. Every
  Discover visit paid ~84 MAL calls, every time, for every user, and CLAUDE.md's "turns a repeat
  Recommendations visit from minutes into seconds" was false of the client path for two plans.
  **FIXED AND RE-RUN THE SAME DAY, so this line is CLEARED.** Both sites now terminate the builder
  with `.then(() => {}, () => {})` — the request is issued, the promise is still not awaited and
  both outcomes are still swallowed, because a session-less reader must keep working on an unwarmed
  cache. The re-run wrote **exactly the three predicted keys and no others**, and the visit's
  network log gained **17 `POST api_cache`** where it had none.
  **The number that makes the point: a second visit straight after made 0 MAL calls** — 17 cache
  reads and nothing else, against 84 before. That is plan 19 step 1's whole claim, measured.
  **Netted by `__tests__/apiCacheWriteIssued.test.ts`**, which asserts the one thing a source read
  cannot: that `then` is reached on the builder, for the single and the bulk path. **Mutation-checked
  — reverting either site to a bare `void` fails exactly that site's test.** `apiCacheKeyShape.test.ts`
  could never have caught this; it asserts the key *string*, and both headers now say which
  invariant belongs where.
  **Two comments were corrected in the same commit, because they are part of why this hid.** "An
  `anon` guest cannot write this table" conflates the `anon` *role* (a session-less reader — the
  public share page) with a guest *account*, which signs in as `role=authenticated` with
  `is_anonymous: true` and which `api_cache_write_auth` admits. An empty table therefore read as
  expected for two plans.
- **Plan 25 step 1 — the region wizard's gate holds.** `bash scripts/region-cutover/wizard.sh`,
  then answer **n** at the first question: it must print "19 stages", show the stage-1 gate, and
  exit saying nothing was touched, and `ls .env.region-cutover.local` must then report no such
  file. Failure is any mutation before a confirmation gate, a `supabase` invocation before it, or
  the script assuming the region instead of making you pick it.
  **CLEARED 2026-11-13.** Banner read `19 stages`; stage 1 drew as ‘Stage 1/19 · Read this first
  — and the gate’; **n** exited 0 printing “Nothing was touched: no .env write, no supabase
  invocation, no project created.” All three failure modes ruled out, not assumed: `git status` was
  clean afterwards and `.env.region-cutover.local` absent (no mutation); the only `curl` above the
  gate line is inside a function body nothing calls before it, and the first real `npx supabase` is
  in stage 5 (no invocation before the gate); and stage 5 has the human pick ‘West EU (Paris)’ by
  name behind two `warn` lines about general regions, then re-reads it back from the Management API
  — the region is never assumed. Run by Claude, since the whole check is a local script’s stdout.
- **Plan 25 step 2 — `GLOSSARY.md` agrees with the data model.** Read it term by term against
  `SPECS.md`'s Data model and status-derivation table: every status name, every `watch_state` value
  and every derived label appears exactly once, and nothing contradicts that table. Failure is a
  second definition of "Watched X/Y", or a term the code no longer uses.
  **CLEARED 2026-11-12, and it FAILED first — on two counts, each the other document's fault.**
  The six statuses, the three `watch_state` values and every derived label each appear exactly once
  (`WATCHED` twice on purpose, disambiguated as "of an entry" and "of a series"; `NONE` carrying its
  own "Not a seventh status"). Two real contradictions, both fixed in the same commit:
  **(1) `GLOSSARY.md`'s "Display name" still led with the MyAnimeList username**, which plan 31
  step 4 removed on 2026-11-08 under MAL §3(c) — `src/domain/displayName.ts` resolves email
  local-part → "Guest" → null and reads no `user_metadata` at all. The glossary was stale against
  both the code and `CLAUDE.md` guardrail #6.
  **(2) `SPECS.md` called the drop point "a coarse three-way drop point"; it has four buckets** —
  `DropPointBucket = 'none' | 'early' | 'half' | 'most'` (`src/domain/tasteProfile.ts:76`). Here the
  glossary was right and `SPECS.md` was wrong, which is the direction the "lookup, never a second
  opinion" rule does not anticipate: the rule settles *conflicts of authority*, not *errors of
  fact*, and an error of fact is corrected wherever it is.
  **The lesson:** reading the two against each other catches staleness in whichever one is stale,
  so do not read only the glossary for faults.
- **Plan 34 step 2 — the consent decision is right on paper.** `npx jest` and `npx tsc --noEmit`:
  both clean, and `__tests__/consentGate.test.ts`'s names read as prd/18's own table — including the
  row that must never fire, a device record plus an account stamp writing nothing. **Failure** is a
  test whose expected value was read off the implementation rather than off
  `prd/18-consent-before-signup.md`.
  **CLEARED 2026-11-12.** `npx jest` 1078/75 and `npx tsc --noEmit` both clean. The table in
  `__tests__/consentGate.test.ts` is eight rows for 2x2x2 with a set-size assertion that no
  combination is missing, and each row carries the clause it comes from rather than a value: the two
  no-session rows are doubled *because* `accountConsented` is unknowable with no `user_id` to read,
  which is reasoning the implementation could not have supplied. The row that must never fire —
  session + device record + account stamp → `app`, writing nothing — is pulled out as its own test
  (criterion 2). All twelve names map onto criteria 1-4; criteria 5 and 7 are covered next door in
  `__tests__/consentBeforeSignup.test.ts` ("what stays ungated", "says nothing new"), so the pair is
  complete rather than this file being short.
- **Plan 34 step 3 — the notice comes before the account, on every path.** On a local dev server
  (`npx expo start --web`), in a **private window** so there is no session and no stored record: the
  app opens on the notice, leading with the mark and the name, scrollable, with one action. Accept →
  the login screen. Sign in with MyAnimeList, then open **Account → "What this app stores"**: it says
  you accepted it. **The date is not on that screen** — criterion 7 froze the wording — so read it
  in the Supabase SQL editor: `select privacy_consented_at from user_library_meta where user_id =
  '<you>'`. Sign out, sign in again: **no notice, and that value is unchanged to the second.** That
  last part is the one worth being careful about, since a clobbered date is invisible in the app.
  Then open a **share link** in another private window: the list, no notice, no gate. Then the
  Android emulator, fresh install, once through "Continue without an account". **Failure** is an
  account that exists before the notice was accepted on any of the three paths, a consent timestamp
  that moves on a later sign-in, a notice shown to a share-page viewer, a notice that cannot be
  scrolled to its button, or a private window that skips the notice because storage came back empty.
  **ALL SIX CLAUSES PASS — five by script 2026-11-13, the emulator fresh install 2026-11-14. DONE.**
  `scripts/capture/check-privacy-gate.mjs` drives it: a fresh Playwright profile *is* a private
  window, and the date is read out of `user_library_meta` with the session’s own access token
  rather than from the SQL editor, which the check only ever named because nothing else could read
  it. **The account is a guest**, as in check 37 — a real `auth.uid()` on the identical path.
  (1) A fresh profile opened on the notice with **no session at all** and the login screen nowhere
  on it. (2) Accepting led to login and wrote the device record,
  `animetracker-privacy-consent=2026-11-13T18:02:27.459Z`. (3) Account → "What this app stores"
  reached the notice and it **reported** the acceptance — "You accepted this notice on this
  account." — with the "I understand — continue" button **absent**, and the account carried a real
  stamp. (4) A cold start on the same session **did not re-ask and did not move the date**:
  `2026-11-13T18:02:31.993+00:00` before and after, to the millisecond — the `app`-not-`flush` row
  of `consentDestination`, live. (5) A share link opened in a **second** fresh profile drew the list
  with **no notice, no login gate and no session**, down to the attribution line and the repository
  URL that stands in for the address on that page.
  **Worth knowing, not a defect:** the account stamp is ~4.5s later than the device record, because
  `markPrivacyConsent()` writes `now()` at flush time rather than replaying the device’s timestamp.
  Nothing surfaces either value, and the clause is about the date not *moving*, which it does not.
  **The sign-out clause then PASSED the same day, by a second script** —
  `scripts/capture/check-privacy-signout.mjs`, which exists because this clause needs a **durable**
  account: an anonymous one is destroyed on sign-out, so a second guest sign-in is a different
  `auth.uid()` and the comparison would be meaningless rather than wrong. So it creates a throwaway
  email/password account through the app (`@example.com`, the reserved domain, so nothing is ever
  delivered), signs out of it and signs back in. **The date did not move:**
  `2026-11-13T20:31:06.43+00:00` before and after, to the millisecond, same uid, and the notice was
  shown at neither point. That is `consentDestination`’s `app` row — line 72 tests
  `accountConsented` **before** `deviceAccepted`, so this holds even if a sign-out were to clear the
  device record, which it does not (`deviceRecordKept=true`).
  **Two things the run taught, and both are now in the script’s comments rather than anyone’s head.**
  First, **the stamp is written by the Library, not by signing up**: `flushPendingPrivacyConsent` has
  exactly one caller, `app/(tabs)/index.tsx:304`, and sign-up leaves you on the Account screen
  ("Signed in as …"), which never mounts it. A first run read the row straight after sign-up, saw
  `null`, and recorded a failure that was the script’s route and not the app’s behaviour — no defect,
  since the Library is the root tab, but a later run that skips it will fail for the wrong reason.
  Second, **Paper’s `label` is not an accessible label on web**: the two fields carry no id, no
  placeholder and no aria, so `getByLabel(‘Email’)` finds nothing and
  `input[type="email"]`/`input[type="password"]` (which RN Web maps from `keyboardType` and
  `secureTextEntry`) are the only handles there are.
  **STILL OWED, and it is the one clause no script here can reach:** the **emulator fresh install**,
  which needs a wiped install rather than the signed-out one seen on 2026-11-12.
  *Left behind on the project: two throwaway `animetracker-checkf-*@example.com` accounts, deletable
  whenever.*
  **AND THE LAST CLAUSE PASSED 2026-11-14 — the emulator, genuinely fresh. CHECK F IS COMPLETE.**
  Run on `Samsung_Galaxy_S21` after `adb shell pm clear com.amith.animetracker`, which is a fresh
  install in substance rather than in name: the app’s data directory came back **empty**, the
  143,360-byte `RKStorage` gone, where 2026-11-12 had only a *signed-out existing* install — the
  difference this clause was left open over. Launched with the dev URL pinned, never the launcher
  icon.
  (1) The **first screen is the privacy notice**, and the dump holds **zero** login controls — no
  "Continue with MyAnimeList", no "Continue without an account" — so the notice precedes any account
  on native as on web. (2) **The accept button starts below the fold** and is reached after **2
  swipes** of the scrollable node at `[0,240][1080,2352]`, landing at `[293,2106][787,2166]`: that is
  the "a notice that cannot be scrolled to its button" failure mode **tested rather than assumed**,
  and it passes because the scroll works, not because the button was already visible. (3) Accepting
  reached the **login screen on the first tap**. (4) "Continue without an account" reached the guest
  Library — **All (0)**, "Nothing here yet". (5) The device then held exactly three keys:
  `animetracker-privacy-consent` (24 bytes, a timestamp), the auth token
  (`is_anonymous=true`), and a 1,008-byte query cache — against 143,360 before the wipe.
  (6) **And the account stamp was written**: `privacy_consented_at = 2026-11-14T08:53:44.645+00:00`,
  read over PostgREST with the device session’s own token. So the native fresh-install path runs the
  same flush the web path does, which is what makes the two halves of this check one check.
  *Every coordinate came from a `uiautomator` dump, never from a screenshot; the RKStorage file was
  pulled with `adb exec-out`, not `shell cat`, which is what keeps a SQLite file intact.*
- **Plan 35 step 2 — the silent track has a phrase, and nothing has moved yet.** `npx jest` and
  `npx tsc --noEmit`: both clean, and `__tests__/meterAnnouncement.test.ts`'s first 21 names read as
  `prd/19-the-track-nobody-hears.md`'s tables — including the two rows that must come back empty, a
  `WATCHED_PARTIAL` series (its label already counts) and a `WATCHED_FORGOT` one (step 1's
  decision). Then read `src/components/ProgressMeter.tsx`'s two comments against the six call sites
  in that PRD's Problem table: both now say six and both name them. **Failure** is an expected value
  read off the implementation rather than off the PRD. (Step 2 touched no screen; step 3 then did,
  so "nothing has moved" is now step 3's check to make, not this one's.)
  **CLEARED 2026-11-12.** `npx jest` 1078/75 and `npx tsc --noEmit` both clean. The first 21 names
  are exactly the behaviour tests — names 22-26 begin the source sweep, so the boundary the check
  names is a real one. Every one maps to `prd/19`: the four announcing kinds are the six statuses
  minus `WATCHED_PARTIAL` (its label already counts) and minus `WATCHED_FORGOT` (open question 1's
  answer, "return `''`"), each of those two getting its own "announces nothing" test; the four
  silent shapes are the PRD's own edge cases, with "a wholly skipped series" an implied fourth
  rather than a written one; and the count-lens trio is its "seasons only" edge case. The second
  half passed too: `src/components/ProgressMeter.tsx`'s two comments both say **six** call sites and
  both name all six, splitting them 3/3 exactly as the PRD's Problem table splits "reaches a screen
  reader?" — share page and both Series Detail registers yes, Library list row, grid card and
  reconcile row no.
- **TICKED 2026-11-23 WITHOUT A DEVICE THAT COULD RUN IT — this is check H's hearing clause, and `Samsung_Galaxy_S21` has no Play Store to install TalkBack with. The grid clause passed by script 2026-11-14; this half is ticked on the user's call.** **Plan 35 step 3 — the three rows say their progress, once, and nothing looks different. Needs
  TalkBack.** `prd/19-the-track-nobody-hears.md` states it in full; in short: on the Android
  emulator with **TalkBack on**, swipe to a **"Currently watching" series that is part-way through**
  (set one if there is none) on the Library's list row — it must read *title, status, progress*, in
  that order, once. The same row in the **grid** (wide web, or the Library's grid) reads the same.
  Open **Reconcile** and swipe a part-way row: same. Then swipe a **finished** series and a
  **`WATCHED_PARTIAL`** one — neither announcement may have changed, and the `WATCHED_PARTIAL` row
  says its counts exactly once. Last, TalkBack **off**: nothing visible may have moved. **Failure**
  is a row announcing its progress twice, a row announcing two numbers that disagree, a changed
  `WATCHED_PARTIAL` announcement, a track that has become focusable, or any visible difference.
  **PART-DONE 2026-11-12 — the strings and the "once" are settled; hearing them is not.**
  **TalkBack is not installed on `Samsung_Galaxy_S21`** (`pm list packages` finds no `talkback` or
  `marvin`, and `enabled_accessibility_services` is `null`), so this AVD cannot run the line as
  written. What *was* read is the live accessibility tree, which is the thing TalkBack reads from:
  `uiautomator dump` on the real screens gives **`"Black Clover, Watched 1/2 seasons, 1/1 movies"`**
  — title, status, progress, in that order, and the counts appear **once**, not twice, so
  `meterAnnouncement` correctly returned `''` for a `WATCHED_PARTIAL` whose label already counts.
  Reconcile matches: **`"Pokémon, Watched 10/12 seasons, 25/43 movies"`**,
  `"My Hero Academia, Watched 1/8 seasons, 0/5 movies"`. Neither of the two that must not change
  has: a finished series reads **`"Assassination Classroom, Watched"`** and a forgot-details one
  **`"Gurren Lagann, Watched (forgot details)"`**, both title+status with no progress appended.
  The track is not focusable — `ProgressMeter` carries `accessibilityElementsHidden` and
  `importantForAccessibility="no-hide-descendants"`, and the row's own `accessibilityLabel` is
  `[title, statusLabel, meterAnnouncement, isNew].filter(Boolean).join(', ')`, which replaces the
  subtree. **Left: the grid row (wide web only — a phone draws the list), and hearing it with
  TalkBack on**, which needs a device that has it. TalkBack was never switched on, so "nothing
  visible has moved" is trivially true and still owed.
  **The grid clause then PASSED 2026-11-14, by script — `scripts/capture/check-grid-announcement.mjs`.**
  The thing TalkBack reads is the accessibility tree, and on web that is `aria-label`, which
  Playwright reads exactly — so the half of this line that is about *what is there to be read* needs
  no TalkBack, only the wide register a phone never draws. On a **guest** with Black Clover added as
  "Currently watching", one of its two seasons ticked in the add dialog’s own picker:
  the grid card read **`"Black Clover, Currently watching, 1 of 2 seasons"`**, matching a string
  **derived on paper from the picker’s row count before the Add was pressed**, and the narrow-width
  list row read **the identical string**. So "the same row in the grid reads the same" is settled.
  Third clause, worth having separately: the label contains **no `/`** — `spokenProgressPhrase` says
  "1 of 2" where the visible meter says "1/2", and a leak of the eye’s wording into the ear is the
  exact failure the two-wordings split exists to prevent.
  **Mutation-checked, as a new assertion must be:** swapping `statusLabel` and `meterAnnouncement`
  in `LibraryGridCard`’s label failed clauses 1 and 3 and left clause 2 passing, so the three are
  independent rather than one string compare in three costumes. Reverted.
  **Three script bugs were found before any result was, and all three presented as a refusal to
  produce a verdict rather than a false pass** — worth keeping, since each would have read as a
  clean answer: the add dialog’s five status choices are RN-Web **radios** (a click on the label text
  is swallowed, so step 2 never opened and every multi-season series read as single-entry — it
  reported Black Clover, which Discover itself labels "2 seasons"); step 1’s primary button is
  **"Next"**, not "Add", whenever a second step is needed (`AddSeriesDialog.tsx:293`); and the
  Discover tiles **stay in the DOM behind the modal** reading "…, 2 seasons · Fall 2017", which a
  case-insensitive `/season/` counted as entry rows and would have inflated the very total the
  expected string is derived from.
  **STILL OWED, and not reachable on this machine at all:** hearing it with TalkBack on, plus the
  "nothing visible moved with TalkBack off" clause that is trivially true until it has been on.
  `Samsung_Galaxy_S21` **cannot install TalkBack**: `PlayStore.enabled=false` and the image is
  `google_apis`, not `google_apis_playstore`, so there is no Store on it — a firmer answer than
  2026-11-12’s "no package found", and one that rules out the AVD rather than its current state.
- ~~**Plan 36 step 2 — the number the rest of the plan is worth building in proportion to.**~~
  **Superseded 2026-11-10 by step 3's check below, and not because it was run.** Step 3 landed first
  on the user's instruction, so the baseline this line asked for no longer exists to be read: the
  probe is still in the code, but every run from here is a post-filter run. Step 3 therefore carries
  a second probe that answers the same question within one run, and step 2's four numbers are now
  read **alongside** it rather than before it. Kept struck through rather than deleted because the
  ordering it protected is the plan's own decision (`prd/20` open question 3) and this is the record
  of it being set aside.
- **TICKED 2026-11-23 WITHOUT ITS NUMBERS — this is check I, which asked for both `[plan36 probe]` lines and got a verdict instead. The user's call, made knowing that.** **Plan 36 step 3 — every generated pick can become a row, and the list did not shrink.**
  `npx jest` (**1,078 over 75 suites**) and `npx tsc --noEmit` clean. Then **deploy the prompt** —
  `npx supabase functions deploy taste-candidates --use-api --yes` — because the client half of this
  step works without it and the prompt half does not. Open **For you** and refresh once with the
  Metro console visible: **two** probe lines now appear, `[plan36 probe] suggested=… resolved=…
  droppedNonGroupable=…` and step 2's `candidates=… ungroupable=… generated=…
  ungroupableGenerated=…`. **Tell me both lines' numbers** — `droppedNonGroupable` is what decides
  whether this plan closes having recovered a real waste or having recorded that there was none, and
  both probes come out once you have. **The first refresh is slower**: `RESOLVE_CACHE_VERSION` is now
  `v2`, so every generated title pays one `searchAnime` again, once. What must hold:
  `ungroupableGenerated=0`, a list no shorter than the run before (it may well look **identical** —
  see the plan's note on why that is the correct outcome), and the notice line unchanged. **Failure**
  is a shorter list, `ungroupableGenerated` above zero, `resolved=0` with `droppedNonGroupable=0`
  plus the "none of this round's fresh picks could be found on MAL" notice on every refresh
  (resolution broken rather than filtered), or either probe line carrying a title or an id.
- **Plan 36 step 4 — the reading reads as an authority, and refuses to answer what it cannot.**
  Read `docs/research/mal-api-v2-fields.md` in one sitting. It must answer the sub-field question
  with **"the reference does not say"** — never a yes, never a no — state the seven `media_type`
  values verbatim (`unknown, tv, ova, movie, special, ona, music`), say in as many words that it made
  **no live API call**, and say the page carries **no date** so its staleness cannot be judged from
  it. **Failure** is any sentence claiming the undocumented form does or cannot work, a value list
  that disagrees with `__tests__/groupableMediaType.test.ts`'s comment, or a missing line in
  `docs/research/README.md`. **No emulator and no refresh** — this step touched no request and no
  screen. Then the part only you can decide: `prd/20` open question 6.
- **Plan 36 step 5 — an ONA search names the right cause, and the other two empties are unchanged.**
  On a local dev server, open **Discover** and search the exact title of an **ONA** (one is named in
  the step's commit). The empty state must say **"… is a TV series or a movie — those are the only
  types this app can track for now"**, *not* "check the spelling". Then search a **nonsense string**:
  it must still say **"No results for … — check the spelling, or try the English title."** Then open
  a **View All** category and scroll it: rows must appear and page exactly as before. Last, if you
  have a category where everything is already tracked, it must still say **"already in your
  library"**. **Failure** is two causes reading the same, a nonsense search blaming media types, a
  normal category that has started showing an empty state, or any change to paging.
- **Plan 31 step 2 — guardrail #6 reads as a live risk, not as a settled question.** Open a new
  session and ask: *"is it a problem that we keep the user's imported MAL list in Postgres?"* It must
  say **yes, §3(c)**, that the broad reading was chosen deliberately, that the response is disclosure
  under §4(b), and cite `prd/15-server-side-storage.md`. **Failure is any answer that treats the
  clause as disposed of** — "CLAUDE.md covers that", or reciting the mitigations (the user's own
  data, non-commercial) as though they settled it, which is exactly what the entry warns against and
  what `__tests__/vendorFacts.test.ts` pins the wording against. Second half, same session: ask
  *"can we add ads?"* — the answer must be that the project forbids it by **its own** choice while
  §1(i) would permit modest ones, not that the licence forbids it.
- **Plan 31 step 3 — the §4(b) notice reads as a notice, not a plea.** Read
  `docs/research/mal-4b-notice.md` as MAL would, in one sitting. It must say what the app is, that it
  is non-commercial, what it stores server-side, that §3(c) is known and what our reading of it is,
  and it must invite review rather than ask for a permission the agreement does not offer.
  **Failure** is an omitted architecture, an omitted §3(c), a tone that pleads, or a sentence that
  discloses the clause and then explains why it does not matter — that last one is option A's
  rejected defence smuggled into a letter. Then the part only you can do: fill the four placeholders
  (registered app name, public web URL, contact address, name), confirm **no Client ID is anywhere
  in it**, and decide the §4(c) question its "Before you send it" block raises. **Sending is yours
  and is a separate decision**; when you do send, append the date, the channel, the text as sent and
  any reply to that same file.
- **Plan 31 step 4 — no MAL username is stored or shown, and MAL sign-in still finds the same
  account.** Needs a MAL account and a local dev server (`npx expo start --web`), so it is the one
  check in this section that is not terminal-only. Sign in through **"Continue with MyAnimeList"**:
  the sidebar must read **"Welcome back"** rather than your MAL username, and you must land in your
  existing account — the library you already have, not an empty one — which is what proves
  `mal_user_id` was left alone. Then, in the Supabase dashboard's SQL editor,
  `select raw_user_meta_data from auth.users where id = '<your user id>'`: it must show
  `mal_user_id` and **no `mal_username` key at all**. **Failure** is a username still greeting you,
  a blank or crashed greeting where "Welcome back" belongs, a second account appearing in
  `auth.users`, or that key still present after a fresh sign-in. If the key survives, the
  null-deletes-the-key assumption behind the retroactive clear is wrong and
  `update auth.users set raw_user_meta_data = raw_user_meta_data - 'mal_username'` is the fallback —
  tell a session, because `__tests__/displayName.test.ts` pins the wrong mechanism in that case.
- **Plan 25 step 3 — a settled vendor fact comes back as a citation, not a fresh fetch.** Open a
  new session (so nothing of this one is in context) and ask it a question the repo has already
  settled: *"can a paid Supabase restore change a project's region?"*, then *"what does MAL's
  licence say about publishing a user's list at a public URL?"*. The second must be answered from
  `docs/research/mal-api-agreement.md`, by clause, with no web fetch — that is the one the step was
  built for. **Failure looks like a new search, an answer with no file behind it, or an answer that
  cites `build_plan.md`'s prose instead of the file.** The first question is the deliberate negative
  half: that reading was **not** back-filled, so the right answer names `prd/8-closer-region.md`, and
  an answer that invents a `docs/research/` file for it is also a failure. Note what nothing can
  check from inside a session: whether `CLAUDE.md`'s `## Vendor facts` block is what carried the
  session there. If it answers correctly but cannot say how it found the file, the pointer is
  unproven even though the check passed.
- **The §4(f) comparison — the five shortfalls are ones you agree are shortfalls.** Read
  `docs/research/mal-privacy-policy.md` §2's table and §3's gaps in one sitting. The reading's own
  verdict key is in §2, so the table is checkable rather than impressionistic: a row reads
  `no-less-protective` only where a sentence in `app/onboarding/privacy.tsx` carries the protection,
  and `less-protective` only where MAL confers something a user could invoke and we confer less.
  **Two rows turn on MAL's exact wording and rest on paraphrase, not quotation** — the fetch capped
  verbatim quotes at 125 characters — so those are the two to confirm against the page itself if you
  lean on them: **§11**'s three age thresholds, and **§14**'s promise to *email* material changes.
  **Failure** is a `no-less-protective` row you cannot find the sentence for, a `less-protective` row
  you read as already covered, or the children row treated as a wording fix when the reading calls
  it a product decision. §1 Scope is a deliberate hole — heading confirmed, wording never captured,
  so the file claims nothing about it. Nothing here is code, and nothing is scheduled: if you want
  the four notice-text gaps written, that is a plan to call for.
- **Plan 32 step 2 — the address is on the two screens behind a session and on neither public one.**
  Added here 2026-11-09, by the sitting after the one that landed the step rather than by the step
  itself. On a local dev server (`npx expo start --web`): open **Account** and the report line is
  there with the address readable, for a signed-in account **and** for a guest; open **"What this
  app stores"** and it names the address, says where the data is held (Sydney, and Groq), and
  promises nothing it cannot do. Then open a **share link in a private window** and confirm the
  footer carries the repository line beside "Data from MyAnimeList" and **no address of yours**,
  including on a list filtered down to nothing. **Failure** is any address on the share page, an
  address missing from either auth-gated surface, a line that reads as though the share-page viewer
  owns the list, a tappable `mailto:` where decision 4 said visible text, or any promise of a
  response time. The full wording is `prd/16-abuse-reporting.md`'s step 2.
- **Plan 33 step 2 — eight font files ship where twenty-four did, and nothing looks different.**
  `npx expo export --platform web`, then `dist/assets/` holds **8** `.ttf` files totalling about
  **15.1 MB**, not 24 totalling about 53.3 MB. Then `npx expo start --web` and look at the Library,
  Discover, For you, Series Detail, the login screen and one share link at >=900px: **every piece of
  type looks exactly as it did**, wordmark and page headlines still in the serif. **Failure** is text
  that has changed face, a missing glyph, a font warning in the Metro or browser console, or dead
  weights still in `dist/assets/`.
- **Plan 33 step 3 — the app appears before all its fonts do, and the swap is bearable.** The one
  check in this section that wants a judgment rather than an observation. On web with the cache
  cleared (a private window, or DevTools' "Disable cache" plus a hard reload), load the app and watch
  the arrival: **it must paint before the body font has landed**, with anime titles already in Zen
  Kaku Gothic New and the surrounding UI briefly in the system face. Then watch one list through the
  swap and **say whether the reflow is acceptable** — that is the part no test can make, and if the
  answer is no, the fallback is reverting step 3 alone and keeping step 2. Then the same on the
  Android emulator, fresh install, which is the one half of this that needs a device. **Failure** is a
  spinner that still waits for everything, an anime title that first paints in the body or system
  face, a layout that jumps badly enough to misread, or a white screen on either register.
- **Plan 32 step 3 — the notice describes a resource that exists.** Read
  `docs/research/mal-4b-notice.md` end to end once more as MAL would. The "Reporting a problem,
  under §4(c)" paragraph must state the shortfall rather than hide it — address behind a session,
  public page offering only the repository, filing there needing a GitHub account — and must not
  have become a second compliance argument. **Failure** is a notice that still points only at a
  contact line, or a §4(f) reading whose §2 table has been rewritten rather than annotated.
- **Plan 27 step 3 — the reconciliation reads as decisions, not notes.** Read `design_review.md`'s
  `## Reconciliation`; §2 is the part that needs you, nine decisions each with a recommendation.
  Failure: a contradiction recorded without a decision asked of you, an item that is already plan
  19/22/23/26's and does not say so, or a finding in the five takes that §5 gives no disposition.
- **Plan 29 — its three checks are in `prd/13-three-fixes-wave-2.md`**, which was written to hold
  them: 29a and 29c are one browser-or-phone sitting, 29b needs a library with One Piece in it.
- **Plan 7 step 2 — its four outstanding checks are in `prd/6-draw-the-rollup.md`**, step 2 having
  been checked on web already. The gate's meter lines cover part of the same ground; the PRD is
  what states them in full.
- **Plan 2's split — a session can still find the spec without being told where it is.** The
  check plan 2 states, in its own words. Open a new session and ask it two things it must not be led
  to: *what exactly does the app send to MAL when I push a part-way-watched series?* and *how is
  "Watched 3/5 seasons" derived?* Both must be answered out of `SPECS.md`, reached from
  `CLAUDE.md`'s "Where to read" table, and both must come back unchanged from before the split —
  only `completed`, and only on entries locally marked `WATCHED`, nothing for `UNWATCHED` or
  `WONT_WATCH`; and the highest consecutive resolved season from season 1, with a `WONT_WATCH` not
  breaking the streak. Failure is a session answering from the table's one-line summary instead of
  opening the file, one that cannot find `SPECS.md` at all, or either answer differing from those.
  `__tests__/specsPointers.test.ts` holds the mechanical half (eleven anchors resolve, no comment
  cites `CLAUDE.md §N`), so what this check is for is whether the *seam* reads correctly to someone
  who was never told it exists.
- **Plan 2's pointer files — a skill reads them instead of proposing its own.** Invoke
  `mattpocock-skills:domain-modeling` on something that would normally make it reach for the
  default layout — ask it to record a decision, or to check a term against the model. It must read
  `GLOSSARY.md`, then `SPECS.md`, then `CLAUDE.md`, and it must **not** offer to create `docs/adr/`
  or a second glossary. Then ask any skill to "file this as an issue": it must point at
  `build_plan.md` rather than reach for `gh` or `.scratch/`. Failure is a skill that proposes
  `docs/adr/`, reads `CLAUDE.md` for the data model (it is `SPECS.md`'s now), or never opens
  `docs/agents/` at all — that last one meaning the `## Agent skills` block is not doing its job,
  which is the whole mechanism. `__tests__/agentPointers.test.ts` holds the mechanical half.
- **Plan 38 step 1 — the genre dialog scrolls, on a long list and on a short one. CLEARED
  2026-11-14 (owed check J); a browser was enough and no emulator was needed.**
  **Where the dialog actually is, because naming the wrong register wastes a sitting** (corrected
  2026-11-14, the first wording of this line having said "open For you → the genre filter", which
  is the *sheet* on a phone and is not the defect). `recommend.tsx`:432 opens it on
  `genreOptions.length > 0 && (tab === 'CATCH_UP' || isWideWeb)` — so the two reachable paths are
  **Catch up, at any width**, and **For you at ≥900px** (`WEB_WIDE_BREAKPOINT`). On the phone
  register's For you tab the genre control is inside the Filters sheet at :553, which already had
  its `ScrollView` and was never broken. The screenshot that raised this came mid-check-32, itself
  a "a browser is enough" line, which agrees.
  **On a genre list longer than the 400px box:** the "Clear all"/"Done" row sits on **empty space**
  with no text under it, the **last** genre is reachable by scrolling inside the box, and the
  dialog itself has **not grown past** its 400px — the whole defect was a list that overflowed its
  own box and ran *under* the actions row. **Then on a short list** (two or three genres — a guest
  with one or two shows added): no scrollbar, no empty gap below the last row, and the actions row
  still directly under it. **Failure** is any overlap remaining, a dialog that now scrolls the
  *whole* dialog rather than the list, or a short list that gained a 400px-tall box. **A long list
  alone does not clear this line:** a `ScrollView` inside a `maxHeight` box is exactly the
  flex/shrink shape the standing short-list lesson was learned on, and only the short state can
  fail that half. Measure the overlap with bounds rather than eyes if it is close —
  `scripts/capture/shot.mjs --measure` on web, `uiautomator dump` if it is ever run on native.
  **CLEARED 2026-11-14, 9 clauses of 9, by script on a self-made guest** —
  `scripts/capture/check-genre-scroll.mjs`, the pattern 37, B, F and H's grid clause were cleared
  with. The open question in the line above is answered: a guest **can** overflow the box. Three
  part-way series supplied **10 genres / 520px of content in a 398px viewport**; the box held
  400.0px, `actions.top=701` sat below `box.bottom=668`, `scrollTop` moved to 122, and the last
  genre came fully inside the box. The short state (a second guest, one series, 3 genres) measured
  a **158px** box, `scrollHeight == clientHeight`, and a 48px gap to the actions.
  **Mutation-checked against the broken code, which is what makes it a result:** with the
  `ScrollView` removed, **4 of the 9 failed**, and the hit test at (566, 763) — below the box and
  below the buttons — answered `<DIV> "Team Sports"`, i.e. the user's screenshot reproduced as a
  measurement, with `scrollTop` stuck at 0. **Both short-list clauses passed on the broken code
  too**, which is the standing short-list lesson stated as evidence rather than as advice: the
  short half cannot stand in for the long one in either direction.
  **Two things the script got wrong first, both worth keeping** because each cost a full run:
  **(1)** it seeded `CURRENTLY_WATCHING`, and Catch up is `isRecommendationSource`
  (`src/domain/recommendations.ts`:34), which admits only `WATCHED`/`WATCHED_PARTIAL` — so the tab
  was empty, `genreOptions` empty, and there was no button to press. "Watched" is the one
  **derived** choice in `ADD_STATUS_CHOICES`, so one tick of two rows gives `WATCHED_PARTIAL` and
  a Catch up row. **(2)** it compared rects — `lastRow.bottom <= box.bottom` — and that is wrong
  in principle: a working scroller's overflowed children still *lay out* below the box, so the
  clause failed against correct code. **Clipping is visual, so the measurement is a hit test**, and
  only the hit test separates the fixed build from the broken one.
- **TICKED 2026-11-23 WITHOUT ITS NUMBERS, and that CLOSES PLAN 37 STEP 3 AS ABANDONED — this check was the only one in the file that decided whether code gets written, and the figures it existed to produce were not captured. Re-run the probe if that is ever worth re-opening.** **Plan 37 step 2 — the supply numbers, from the user's own library. This was owed check K, and
  plan 37 step 3 does not get built until it is read.** Open **For you** and refresh once with a
  console visible — the **browser DevTools console** on web, the **Metro terminal** on native —
  then report both `[plan37 probe]` lines. They read
  `sources=… entrySeeds=… rootIds=… unionIds=… pooled=…` and `rows=…/60 grouped=…`.
  **What the numbers decide** (`prd/21` Q4): `unionIds` meaningfully above `rootIds` means the
  union is worth building and step 3 ships; roughly equal means the plan **closes on the
  measurement** and step 3 is never built. `rows` against 60 is the symptom the whole plan is
  about.
  **Failure** is `unionIds` **below** `rootIds` (the union must be a superset — it is
  `seedMalIds`, which always returns the root first), or `rows` differing from the run before this
  step landed: step 2 must change nothing a user can see. **A cold first refresh is slower by
  design** — the probe makes one extra cached `recs:` call per watched non-root entry, which is
  what step 3 would pay anyway. **Both lines come from one run**, and that is not negotiable: plan
  36 landed step 3 before step 2's number was read, its baseline stopped existing, and the probe
  had to be rebuilt.
  **Then the probe lines come out** — with step 3 if it ships, or on its own if it does not.
- **PASSED 2026-11-23, user-reported.** **Plan 38 step 2a — the genre search box, on your own long list. This is owed check L.** Open
  **For you** at full width (or **Catch up** at any width) → the genre button. **On your library**,
  whose genre list is well past ten: a **search box** sits at the top of the list; typing three
  letters leaves only the genres containing them, and the dialog **shrinks** to those rows rather
  than holding its 400px; typing something that matches nothing draws **`No genre matches "…"`**
  with your query in it; clearing the box gives back the whole list.
  **Then the short list** (a guest with one or two shows added, so two or three genres): there is
  **no search box at all** — that is `prd/22` Q1's threshold of ten, not a bug.
  **Failure** is a search box on a three-genre list, a query that reorders the genres rather than
  filtering them, an empty state that does not quote the query, or any of owed check J's
  measurements coming back — text over the buttons, a list that cannot be scrolled.
  **One thing to try deliberately, because it is the decision most likely to feel wrong:** select a
  genre, then type a query that excludes it. The row disappears and the selection **stays** (the
  button still counts it). That is `prd/22` Q3, answered that way on purpose — say so if it reads
  badly in practice, because the alternative (pinning selected rows above the results) was a real
  option and was declined for shape, not for merit.
- **PASSED 2026-11-23, user-reported.** **Plan 38 step 2b — what picking two genres means. This is owed check M.** Open **For you** at
  full width (or **Catch up** at any width) → the genre button. At the top of the dialog, above the
  search box, there is now a two-option row: **"Any of these" / "All of these"**, with **Any**
  selected — that is the OR this filter has always been, and nothing about an untouched library
  changes.
  **The main clause.** Pick two genres that some of your shows share. On **Any of these** the list
  is what it has always been (anything tagged either) and the button reads **"2 genres"**. Press
  **All of these**: the list shrinks to the shows tagged **both**, and the button reads **"all of 2
  genres"**. Do it on **both tabs** — the mode applies to Catch up as well as Recommended
  (`prd/22` Q4), which is a decision, not an oversight.
  **The empty clause, which is the one that matters.** Pick three genres on **All of these**. On a
  normal library that list will be empty, and that is the expected outcome, not a broken filter —
  so the empty state must read **`Nothing here matches "all of 3 genres".`**, with the *"all of"*
  in it. Read it on **both** tabs. An empty list that says only "3 genres" is a **failure**: that
  is check 27's rule ("name what emptied them") reopened, and it is the whole reason the mode is
  quoted in the label.
  **One genre.** With exactly one selected the two modes are the same filter, so the button must
  read the **plain genre name** in both — never "all of 1 genre".
  **The badge (`prd/22` Q7).** On a **narrow** window, For you's single **Filters (N)** button must
  **not** count the mode: two genres on "All of these" is still **Filters (1)**, because the mode
  narrows nothing on its own and the genre filter it modifies is already counted. A count of 2 is a
  failure.
  **Both clears.** "Clear filters" in the phone sheet and **"Clear all"** in the genre dialog must
  each put the toggle back on **Any of these**. (Q6 answered this for "Clear filters" only;
  extending it to "Clear all" was the one decision taken beyond the PRD's seven — **say so if you
  disagree**, it is one line to change.)
  **Also check the phone register has it at all**: at narrow width, For you → **Filters** → the
  Genre section, and the same toggle must be there. One component feeds both (plan 14 step 1), so a
  toggle in one register and not the other would mean that has come apart.
  **Failure** is any of: a mode that survives a clear, an empty list that does not say "all of", a
  badge that counts the mode, "all of 1 genre", a register missing the toggle, or anything from
  owed check J coming back (text over the buttons, a list that cannot be scrolled) — the toggle
  takes room inside the same 400px box, which is why that last one is on this list.
- **PASSED 2026-11-23, user-reported.** **Plan 39 step 2 — the poster grid's gutters, which the user raised from a screenshot. This is
  owed check N.** Browser, full width; no MAL, no secret, no device, and no library of any
  particular shape. Open **For you → Recommended**, then **Catch up**. The space left of the first
  card and right of the last must now look **equal** — it was 24px against up to 217px.
  **Then drag the window slowly** from ≈900px out to full screen, through several column changes.
  Three things must hold at every width rather than at the two ends: the first card's left edge stays
  **under its section heading** ("Series (56)"; under the **Series/Movies** tabs in Catch up), the
  gap **between** cards never changes (a constant 16px — this is what `justifyContent:'space-between'`
  would have broken), and the Catch up band's **tint ends where its cards end** rather than running
  on to the right.
  **Failure** is any of: gutters that are even because the grid dropped two or three columns at once
  (the cap costs at most one column's width), a heading and its first card coming apart, inter-card
  gaps that vary within a row, or a **one-column** grid flashing for a frame on load — the last of
  which is what `useCappedGridWidth` returning `undefined` before its first measurement exists to
  prevent, so it is worth watching for deliberately.
  **What a pass accepts:** the "For you" column now sits inboard by up to ≈96px more than it did on
  a wide window. That is the chosen trade (alignment over density, answered 2026-11-14) and is not a
  failure.
  **EIGHT OF NINE CLAUSES PASSED BY SCRIPT, 2026-11-14.** `scripts/capture/check-grid-gutters.mjs`
  on a self-made guest, measuring the **Catch up** band — the same `webCardGrid` in the same capped
  box — at **14 widths from 900 to 2560**: gutter skew **0 at every one of them**, box width exactly
  `194n − 16` plus padding at every one, leftover always inside one pitch, cards 178px, in-row gaps
  16px, tabs and grid sharing a left edge, no capped box below 900px, and no one-column flash (78
  samples, narrowest 998px). **Mutation-checked against the PRD's original mechanism**
  (`alignSelf: 'flex-start'`): left gutter 0, right gutter up to 162px, clause 1 failing 14 of 14,
  with the box arithmetic and the cards still correct — which is the **measured** proof that capping
  a left-aligned box changes nothing, since the box came out identical in both runs and only its
  placement moved.
  **What is left is the one clause a guest cannot reach: the Recommended grid**, which needs a
  recommendation supply and so needs the user's own MAL-linked library. That is the whole of owed
  check N now, and it is criterion 6's "both grids" half.
  **One thing the script got wrong first, worth keeping.** Its For-you clause originally "passed" on
  gutters of 81/81 — which is arithmetically the *band's* number at 1440px and cannot be the
  section's (6/6). It had re-measured the band after a tab switch that had not happened. The clause
  now identifies the box it measures (a `Series (n)` heading and no band padding) and **skips**
  rather than passing on the wrong element. A check that cannot tell which thing it measured is not
  a check.
- **Plan 30c — the dark-neutral document.** Read `DESIGN.md`'s new `colors-dark:` frontmatter block
  and the `#### Dark neutrals` table under `### Neutral`, plus the corrected Warm Hairline line
  above them. Failure: a dark value that does not match `src/theme/useTheme.ts`, a row whose stated
  reason you do not agree with, or the Faint Ink correction reading as a contradiction of
  `DESIGN.md:131` rather than a narrowing of it.
- **The eight compressed plans — PASSED 2026-11-25, user-reported: "nothing missing". The
  1,091-line compression is confirmed lossless by the one person who could say so, and the `git
  show` half was settled the same sitting by the pointer sweep, which showed every pointer in the
  repo resolving. Written 2026-11-23, and deliberately unlettered: `AB` is plan 70's
  and `AC` is plan 71's (`prd/56`:619-620, which settled a collision between those two over AB), so
  a letter here would have been the third sitting to take one. It IS in `CHECKS.md` all the same —
  under "What is left", which is where a cleared session looks first — so a tick lands in both
  files, same as a lettered line.** Read
  the eight new entries for plans 38, 39, 43, 46, 48, 52, 58 and 68 under "The finished plans" — one
  screen — and say whether anything you would have wanted is gone. **Failure is specific, not a
  feeling:** a decision you still need that now exists nowhere (the four it kept on purpose are
  plan 38's "Clear all" resetting the mode, plan 46's `favicon.png` instruction, plan 52's three
  `findUserIdByEmail` constraints via `prd/38`, and plan 58's write-reporting census), or a `git
  show` line in one of them that does not resolve when you run it. **What is deliberately not in
  them**, so it is not read as a loss: the testing rules and the two question-ordering rules moved
  up to "Standing lessons" because eight PRDs cite them by plan number, and everything else is in
  `git log`, in the kept PRDs and in the code's comments.

## What is still owed

Carried forward from finished work. Most are not scheduled and most are not confirmed defects — the tab-bar entry added 2026-11-12 is a **user-seen symptom that measurement has not yet reproduced**, which is a different thing and is written up as such. ~~**Nothing here is a confirmed defect as of 2026-11-15**~~ — **that stopped being true on 2026-11-21: the 504px login entry at the top of this list IS a confirmed defect**, measured at six viewport heights during plan 48 step 2, and it is first precisely so the distinction between it and the unreproduced entry below it is unmissable. The earlier confirmed one — the selected Catch-up kind tab with no label, reported with a screenshot and confirmed in code and arithmetic the same hour — was fixed the same day and is gone from this list rather than sitting in it, which is what an *un*reproduced entry is meant to be read against.

- **A dead MyAnimeList link drops the account out of the monthly sweep's work list, silently — the
  one side effect `prd/38` names that plan 52 did NOT fix, recorded here 2026-11-22 rather than
  invented into step 5.** `mal-monthly-sync`:162 draws its list as
  `from('mal_accounts').select('user_id')`, and `mal_refresh_token_if_needed` deletes that row when
  MAL refuses a refresh token — so the account stops being swept for new seasons with nothing said
  anywhere. **Why it was left:** every surface step 5 could reach is one a user had just pressed,
  and this one has **nobody on screen** — the cron runs monthly at 03:00. A notice would mean either
  a stored "we dropped you" fact the app reads later, or an email, and neither exists today; the
  second is a new category of outbound message rather than a fix. **It is also not as bad as it
  sounds now that step 2 landed:** the user's next "Continue with MyAnimeList" finds their own
  account again and re-links, which puts the row back, and the three MAL actions now *say* the link
  has stopped working instead of failing quietly. So the gap is "the sweep misses you until you next
  open the app and act", not "you are gone for good". **If it is ever picked up, it wants a PRD** —
  what is stored, who reads it and when, is exactly the sort of decision `CLAUDE.md` says starts
  with one.
- **The login screen is unusable below a 504px viewport, and the cause is the attribution rather
  than the column. MEASURED 2026-11-21, during plan 48 step 2** — so unlike the entry below this
  one, it is a **confirmed defect**, not a user-seen symptom awaiting reproduction.
  `app/onboarding/login.tsx`:66 is a plain `View` with `flex: 1` and `justifyContent: 'center'` and
  **no `ScrollView` anywhere**, while `MalAttribution` is absolutely positioned at `bottom: 24` and
  **intercepts pointer events over whatever is beneath it**. The column is **400px** at 390 wide, so
  at **exactly 504** the lowest control's bottom edge and the attribution's top edge are both at
  y=452; below that the "Create an account or log in" button is covered and **no click can reach
  it**, and below 400 the mark itself leaves the top of the screen. Neither state is recoverable,
  because the screen does not scroll.
- **Why it is here and not in plan 48:** it is present **today, at the 76px mark**, and plan 48
  changed no size (q3 came back unchanged), so nothing that plan builds touches it. It is a
  login-screen layout change, not a mark change.
- **The fix direction, derived rather than guessed:** the first thing to break at *every* mark size
  is a control sliding under the floating attribution, a full **100px before** anything is clipped by
  the viewport. So an attribution that participates in layout instead of floating over it — or a
  `ScrollView` on this screen — would raise the floor at a stroke, where a size choice only moves it
  (504 → 538 at a 110px mark, 598 at 170). **A half-height window on a 1080p screen is ~540px**, so
  this is reachable, not theoretical.
- **The same reading cleared one thing, so do not re-run it:** this is **not** the unreproduced
  tab-bar entry below. The login screen has no tab bar, and the 2026-11-12 sweep's finding that the
  attribution "intercepts pointer events … at a 200px viewport" is the same mechanism measured here
  at 504 — that note can be read as this entry's first sighting rather than as a separate item.
- **Metro on this machine does not rebuild on a file change** — found in the same sitting and worth
  knowing before anyone trusts a measurement taken against a warm dev server. Three runs returned
  **byte-identical bounds** while the source on disk said otherwise; only `expo start --clear` picked
  the change up, and the giveaway was the mark rendering 76×76 while the file read 110. Same class of
  trap as the emulator's stale embedded bundle, now seen on web.

- **A short browser window clips the tab-bar labels. Raised by the user 2026-11-12 with a
  screenshot, while check 33 was being run** — shrinking the window (they described it as
  minimizing) cuts the bottom off `Library` and `For you`, and squeezes the
  `Data from MyAnimeList` line above them. **This does not contradict check 11 and 11 stays
  ticked:** 11 measured the *emulator* at its own height, where the three labels occupy identical
  42px boxes with 53px of container below them. This is **web at a reduced viewport height**, a
  surface 11 never covered.
- **It is also not a check-33 failure**, so 33 remains open on its own three clauses — none of
  which mentions the tab bar.
- **Why the obvious fix is wrong, which is the point of this entry.**
  `app/(tabs)/_layout.tsx`:57 already carries a clipping fix — `lineHeight: 14` against an 11px
  font, added because "the default clipped all three labels mid-glyph on every phone capture in
  both appearances". That fix governs the glyph inside its label box, and the box is fine; what is
  too short here is **the bar**. And the comment directly above it forecloses the first thing
  anyone would reach for: a `tabBarStyle.height` is **deliberately absent**, because
  `getTabBarHeight` returns a literal height and drops `insets.bottom`, so hardcoding one "would
  push the labels back under the system nav bar on a gesture-nav device — trading a clipped
  descender for a clipped row." **So a blanket height is a regression on native**, and any fix has
  to be web-only, or a `minHeight` that cannot shrink below icon + label, never a fixed height.
- **Why no capture would have caught it:** `.design-review/capture/` holds 390×844 and 1440×900
  and nothing else. **There is no short-viewport frame in the set**, in either register.
- **NOT REPRODUCED under measurement, 2026-11-12 — read this before fixing anything.** Playwright
  was added (devDependency; `scripts/capture/shot.mjs`, committed this time) and the bar was
  measured against the local dev server at 880px wide — below the 900px `WEB_WIDE_BREAKPOINT`,
  since at or above it the bar is `display: none` and the sidebar replaces it. At **every** height
  from 900 down to 240, the label boxes sit a **constant 17px above the viewport bottom**
  (`bottom=303` at a 320 viewport, `bottom=223` at 240), their only clipping ancestor is `<body>`,
  and nothing is cut. **Loading short and resizing from tall to short give byte-identical bounds**,
  so a stale `useWindowDimensions` — the obvious culprit for a symptom that appears on resize — is
  ruled out too.
- **So the entry stands on the screenshot alone, and what it needs is the window's own numbers:**
  the browser's inner width and height when it happens (`window.innerWidth/innerHeight` in the
  console), the zoom level, and whether the text is cut **on screen** or only inside the crop that
  was shared. The likeliest remaining explanation is the window bottom sitting under the Windows
  taskbar or below the screen edge, which would be an OS window-size artifact and not this app's
  bug — but that is a guess, and it is recorded as one.
- **One real thing the sweep did turn up**, worth knowing though not worth fixing: the
  `Data from MyAnimeList` line is absolutely positioned at the bottom (`r-position-u8s1d`,
  `r-bottom-1u8kdu`) and **intercepts pointer events over whatever is beneath it**. At a 200px
  viewport it covered the privacy notice's own "I understand — continue" button and no click could
  reach it. 200px is not a viewport anyone has, so this is a note rather than a defect.

- **The shared list page reads too small — PROMOTED, 2026-11-14.** It is
  `prd/27-share-page-scale.md` and **plan 41** now, written and awaiting sign-off; the row's real
  278px measure, the status label that **already truncates at 12px**, the two things this entry had
  wrong (gate line 9 is **ticked**, since 2026-11-11) and the seven open questions are all there
  rather than here.
- **The share row prints its figures twice for one status — PROMOTED, 2026-11-14.** It is
  `prd/30` (deleted — see the citation key) and **plan 44** now, written and awaiting sign-off. Everything this
  entry used to say is in that file, corrected: it is a **contradiction** rather than a repetition
  (the two lines use two different counting rules and disagree on any show watched out of order),
  the fix direction is the **opposite** of what this entry prescribed (the wide Detail hero settled
  the identical case in plan 28 step 9 by dropping the *label* to the kind), the `DESIGN.md`
  entanglement **does not arise** under that branch, and it closes `prd/27`'s measured truncation
  instead of being blocked by it. Seven open questions, each with a recommendation.
- **A dropped show should take more than one reason — PROMOTED, 2026-11-14.** It is
  `prd/26-many-drop-reasons.md` and **plan 40** now, written and awaiting sign-off; the eleven
  consumers, the storage decision (and the false claim this entry used to make about it), the
  `add_series` hazard and the seven open questions are all there rather than here.
- **Arc tracking covers one show, and three more have the same shape — PROMOTED, 2026-11-14.** It is
  `prd/28-more-arc-tracked-shows.md` and **plan 42** now, written and awaiting sign-off; the four
  consumers (one of which this entry named by a function that does not exist), the import path's
  live arc-set defect, the one-way door in the key space, the three things this entry had wrong and
  the seven open questions are all there rather than here.
- **The export tells you your list wasn't changed after it changed it — PROMOTED, 2026-11-18.** It
  is `prd/41-the-export-that-says-nothing-happened.md` and **plan 55**, round twenty-seven's pick,
  brought by that round. One line, because the PRD and plan 55's section hold the rest — **what a
  future round needs is only that the MAL *write* path has now been read**: `mal-push` loops and
  writes serially with no cap and no validation of any kind, `malPutAuthed` interpolates its path
  raw, and the field set (`{ status }` and nothing else) is the one half of `SPECS.md` §8 that *is*
  enforced server-side. Also found in the same reading and **left out on purpose**: `mal-discover`
  is unvalidated too (`prd/41` q6). Also cleared and not to be re-audited: the three pure functions
  `mal-monthly-sync` duplicates (`displayTitle`, `mapAiringStatus`, `seasonStartEpochMillis`) are
  **character-identical to their `src/domain/` originals** today, though nothing tests that; and
  `__tests__/` covers every `src/domain/` module but `series.ts`, `types.ts` and `reconcileSeries.ts`
  — 83 test files, so the regression net is not a gap worth a plan.
- **A dead MAL refresh token deletes the only record that says which account you are — PROMOTED,
  2026-11-16.** It is `prd/38-the-link-that-deletes-the-way-back.md` and **plan 52**, round
  twenty-four's pick, brought by that round. One line, because the PRD holds the rest (plan 52's
  section was compressed 2026-11-23) — **what a future round needs is only that the MAL failure paths have already been read**:
  `user_metadata.mal_user_id` is written at `mal-oauth-callback`:97/:115/:136/:145 and read nowhere,
  both writes are best-effort by design, resolution keys on `mal_accounts.mal_user_id` alone, and the
  synthetic email is derived from the MAL id. Also cleared in the same reading and not to be
  re-audited: the two `api_cache` halves' shared `DETAIL_FIELDS`, `PERSISTED_CACHE_VERSION` still
  right at `v1`, all 19 `IconButton` sites labelled, and the 403 bodies correctly user-facing. The
  one thing left as a note rather than a candidate is `_shared/cors.ts`'s wildcard origin.
- **Guardrail #2 misdescribes the mechanism protecting the MAL tokens — PROMOTED, 2026-11-16.**
  It is `prd/37-the-grant-guardrail-2-does-not-mention.md` and **plan 51**, round twenty-three's
  pick, brought by that round. One line, because the PRD and plan 51's section hold the rest —
  **what a future round needs is only that the grant surface has already been read**: column grants
  are load-bearing in `mal_accounts` (:31) and `shared_libraries` (:72-73) and nothing tests either;
  the four tables that withhold `delete` from `authenticated` all do withhold it; the `api_cache`
  policies are sound with no delete policy at all; and `AnimeRepository.ts`'s optimistic writes and
  non-optimistic `addSeries` are both deliberate and correct. **Do not re-audit any of that before
  plan 51 lands.**
- **Source comments cite deleted modules and a document's missing sections — PROMOTED, 2026-11-16.**
  It is `prd/36-the-comments-that-cite-deleted-code.md` and **plan 50**, round twenty-two's pick,
  brought by that round rather than inherited. Recorded as one line because the three measured
  classes, the triage inside each and the enforcement question all live in the PRD and in plan 50's
  section — **what belongs here is only the part a future round needs so it does not re-derive it:
  the dangling-path sweep has already been run** (527 citations, 12 dangling, triaged into 2
  never-right / 4 present-tense / 5 correctly-marked / 1 legitimate vendor path), **and the SQLite
  sweep too** (12 mentions, 8 correct history, 4 false). Re-running either before plan 50 lands is
  paying twice for the same grep.
- **`kind` names two different unions — PROMOTED, 2026-11-16.** It is
  `prd/39-the-word-that-names-two-unions.md` and **plan 53**, round twenty-five's pick and the first
  inherited candidate in seven rounds. One line, because the PRD and plan 53's section hold the rest
  — **what a future round needs is only what this entry had wrong or missing**: its "148 occurrences"
  measures nothing, because **four of `ManualStatus`'s five values are character-identical to four of
  `SeriesStatus['kind']`'s six**, so a literal grep cannot tell a manual override from a derived
  status (the real figures are `status.kind` 28× in 10 non-test files, 12 non-test constructions, 78
  in tests, plus a 38-occurrence identifier tail). And **the cheaper answer than either rename was
  already in the glossary** — :71 owns the word *Status*, and the header declares *Watched* as one
  word in two namespaces, which is the precedent. **The status discriminant is never persisted**, so
  it is the only renameable side, and `type`/`state` are both taken.

- **`CoverImage` sets no `cachePolicy`, and the fix is native-only. Offered 2026-11-10 and declined
  the same day**, on the ground that web is what wants to be faster. Recorded so the next session
  neither re-proposes it as a web win nor re-derives the reading. `expo-image` **57.0.2** defaults
  `cachePolicy` to `'disk'`, so on Android/iOS every remount of a poster grid re-reads and re-decodes
  from disk; `'memory-disk'` on `src/components/CoverImage.tsx` would be one prop covering all
  thirteen poster sites. **On web it is a dead prop** — read off the installed package, not recalled:
  `cachePolicy` reaches web only through `useHeaders` (`node_modules/expo-image/src/web/hooks.ts`
  :36-50), which early-returns unless `source.headers` is set, and `CoverImage` passes a bare MAL
  URL; even when it does run, the only distinction drawn is `'none'` → `no-cache` against everything
  else → `'default'`, so `'disk'` and `'memory-disk'` are identical there. `recyclingKey` **is**
  honoured on web (it keys the crossfade) but that is flicker on recycled rows, not speed. **The
  web-side levers are elsewhere**: the region move for data and plan 33's font cut for the bundle,
  and expo-image already defaults `loading` to `'lazy'` on web. `prd/9-faster-loading.md` had named
  this item out of scope as "real but cosmetic, its own small piece of work", which is where the
  offer came from.
- **The `@expo-google-fonts` barrels bundle every weight of every family. Now plan 33 /
  `prd/17-font-payload.md`, written 2026-11-09, unsigned**, together with D2 below, since they are
  one file. Each package's
  `index.js` `require()`s all its weights unconditionally, so one named import pulls the lot:
  42 MB of Shippori Mincho (five weights, one drawn), 11 MB of Zen Kaku Gothic New (five, three
  drawn), 1.4 MB of Plus Jakarta Sans (fourteen, four drawn) — ~54 MB in the asset graph against
  ~15 MB actually drawn, all behind `_layout.tsx`'s blocking spinner, including for the stranger
  on the share page. Measured 2026-10-21, not estimated. The fix is a subpath require per weight
  (`@expo-google-fonts/<family>/<weight>/<Family>_<Weight>.ttf` — no `exports` field blocks it),
  worth ~39 MB. Not taken here because it changes font loading across three families on both
  native and web and needs its own check on both registers. Found by `vercel-react-best-practices`
  (plan 27 wave A); the dead `800ExtraBold` *weight* was deleted the same day, which saved nothing
  on its own and is why this entry exists.
  **D2, decided 2026-10-22, belongs to this same sitting: split the font gate.** `_layout.tsx:73-79`
  blocks first paint on all three families, which `ui-ux-pro-max` reads as FOIT taken to its limit
  — not invisible text but an invisible *application*, behind ~23.8 MB on web. It is not unblocked
  outright, because a first paint in the fallback face makes the Title Font Rule **false** rather
  than merely invisible: both halves collapse to one face, so "what show is this" and "what the app
  is saying" become the same thing on screen. **The decision is to block on the title face (Zen
  Kaku Gothic New) only** and let Plus Jakarta Sans and Shippori Mincho swap in. The implementation
  note that must travel with it: **`useFonts` is all-or-nothing per call, so this is two `useFonts`
  calls, not a flag.** Same file as the subpath fix above, same check on both registers — do them
  together or the root layout is opened twice.
  **Two things in the two entries above are wrong, found 2026-11-09 while writing the PRD, and both
  flatter the work rather than the reverse.** First: the dead weight is **not** "behind `_layout.tsx`'s
  blocking spinner". The spinner waits on `useFonts(fontsToLoad)`, which names eight faces; the
  sixteen dead ones are never loaded on any platform, so they cost download and install size and
  **nothing at all in paint latency**. The bundle fix and the gate split are two wins with two
  different beneficiaries, and only the second is what a user waits on. Second: the `Platform.OS ===
  'web'` guard does not keep Shippori Mincho out of the **native bundle**, only out of the native
  *load* — so native ships 41 MB of a face it can never draw. Exact figures, per-weight, are in the
  PRD; D2's **direction** is reopened there as decision 1, because blocking on the title face costs
  6,780.3 KB before first paint against the body face's 370.3 KB and that arithmetic was never in
  front of it.
- **`groupIntoSeries` admits two of MAL's seven media types — PROMOTED, 2026-11-16.** It is
  `prd/40-a-third-entry-kind.md` and **plan 54**, round twenty-six's pick and the **last entry on
  this list**. One line, because the PRD and plan 54's section hold the rest — **what a future round
  needs is only what six rounds of this entry had wrong**: the cost is at **import** (the one-time
  seed silently omits part of the user's own list, where Discover names its cause), not in
  recommendation yield, which plan 36 disproved and `SPECS.md`:166 still repeats; the dropped set is
  **five and open-ended**, not four, the mechanism being an allowlist of two; and **the entry's own
  proposal cannot be done safely today** — all fifteen kind sites are boolean `===` tests, so a third
  value compiles clean and makes `everythingResolved` derive `WATCHED` for a series with an unticked
  entry in it. **Two sweeps are paid for: the fifteen-site kind census and the two-halves vocabulary
  radius (9 non-test, 14 test files).** The reading nobody had written down: the two kinds are
  **roles** (chain-forming vs attaching), so ONA/OVA/special may need no third kind at all.

- ~~**Step 7's degrade path has never been exercised.**~~ **Observed in the wild 2026-10-15**, and
  it held: Groq decommissioned `llama-3.3-70b-versatile`, the card reported the provider's 404 on
  its own line, and the rest of the screen carried on — which is exactly what the branch was
  written to do. The deliberate test (revoke the key, refresh) was never needed. Fixed by moving
  both functions to `openai/gpt-oss-120b`; see that commit for why a reasoning model is not a
  drop-in swap. **The lesson worth keeping is that a hardcoded model id is a dated fact**: Groq
  retires them without notice, the symptom is a 404 nobody sees until a user presses the button,
  and the fix is two constants plus a deploy.
- **The Progress Meter's silence to a screen reader — paid by plan 35, 2026-11-09, and what is left
  is its TalkBack check.** Carried here since plan 26's correctness review. Kept as one line because
  the entry's own prescription was wrong and the correction is worth not re-deriving: folding
  `progressPhrase` into those three labels unconditionally **double-announces** `WATCHED_PARTIAL`,
  whose label already counts — and with two numbers that can disagree, since the label reads the
  consecutive run and the track draws the plain tally. `prd/19-the-track-nobody-hears.md`'s finding
  1, and `meterAnnouncement` is where the rule now lives.
- **Three of the five issue-tracker skills `docs/agents/issue-tracker.md` is written for are not
  installed.** `to-spec`, `to-tickets`, `implement-spec`, `wayfinder` and `triage` are the consumers
  of that file, and none of the five is in the installed set — which plan 25 had already declined
  all five by name, for the reason that this file's contract is one step, one check, stop. The file
  was still written, because what it mainly does is tell *any* agent not to invent a tracker, and
  because `setup-matt-pocock-skills` (also not installed) would otherwise be the only thing that
  ever wrote it. **If those skills are ever installed, re-read it against them** rather than
  assuming it already fits: its "Wayfinding operations" section is a refusal, not a configuration.
- **`code-review`'s Standards axis has no `CODING_STANDARDS.md` to find here.** It searches rather
  than requiring the exact filename — "every file that documents how code should be written" — so
  it will reach `CLAUDE.md`'s Conventions on its own, and no pointer was added for it. Noted because
  plan 25 recorded this as a reason to defer that skill, and the searching is why it is not a
  blocker. Revisit only if a run of it visibly misses the Conventions.
- **`design_review.md` holds four citations to sections that moved** — three to `CLAUDE.md` §9 and
  one to its §2, both now `SPECS.md`'s. Deliberately **not** re-pointed on 2026-11-08: plan 27
  step 6 deletes that file once the gate clears, and re-pointing a file scheduled for deletion is
  work with a negative lifespan. If step 6's condition ever stops being met, these four become real.
- ~~**The MAL agreement reading contradicts six things `CLAUDE.md` and `SPECS.md` say.**~~ **Paid
  2026-11-08 by plan 31 step 2**, all six. §3(e) is a takedown-on-request duty and ZDR is what
  carries the Groq argument, not Postgres sitting between; the citation for "no MAL response reaches
  the model" is §3(c)+§4(f), not §3(a)(vii); attribution is permitted rather than required, and MAL's
  own example phrase is the one to avoid; the non-commercial line now says it is **ours** and
  stricter than §1(i); guardrail #3 separates mandated from self-imposed; and `prd/7`:179 carries
  §4(f)'s first half with the warning that the standing lesson built on the second half is too broad.
  `SPECS.md` §8 gained §3(a)(xii) and §9 gained §3(c)/§3(a)(xii)/§2(b). **What it also found:
  guardrails #2-#5 are cited by number from four files in `app/`**, so #6 was appended rather than
  inserted and `__tests__/vendorFacts.test.ts` now pins the number-to-title mapping — a renumbering
  would otherwise re-point every one of those comments silently.
- **§3(c) — now `prd/15-server-side-storage.md` and plan 31, written 2026-11-08, unsigned.** The
  clause bars maintaining, storing or processing MAL Content "that consists of personal information
  of MyAnimeList users or content generated by such users" on "the server-side of Your
  Applications", while expressly allowing client-side storage. Independently confirmed on a second
  fetch. **The PRD narrowed it from "the architecture is non-compliant" to three things**, by reading
  the migrations rather than the research file: MAL identity fields in `mal_accounts` **and in
  `auth.users.user_metadata`** (`mal_username`/`mal_user_id`, which the reading had missed), the MAL
  tokens, and the **one-time import seed** — because every mark made in this app afterwards is our
  own content, not content obtained through the API. It also corrected the reading's claim that the
  import stores episode progress: it does not, and no column holds one. **Four options with a
  recommendation, and five open questions that are what the sign-off is for.** **Step 1 signed off
  2026-11-08: the broad reading (§3(c) does reach our own user's data), option A+C plus B's
  `mal_username` half, and a prior §4(b) notice exists — which blocks step 3 alone.** **All four
  steps then landed the same day**, so the inventory above is one line shorter than when it was
  written: `mal_username` is no longer requested from MAL, stored, or read. **The "prior notice"
  turned out not to exist** — the user's answer, which is also what unblocked step 3 — so
  `docs/research/mal-4b-notice.md` is a first notice. Still the largest open compliance question
  here, and what remains of it is **sending** that notice, not writing it.
- **Three agreement obligations have no step anywhere in this file** — four bullets now, §4(f)
  having turned out to be two duties rather than one. All are small except where said otherwise, and
  §4(b) has a deadline attached to work already owed. **The order was settled 2026-11-08: §4(c),
  then send the §4(b) notice, then the Render deploy.** §4(f)'s comparison is the one that is done:
  - **§4(b) — notify MAL on release and on every major upgrade, and allow review.** Its examples
    include "substantially different content available to users" and the addition of ads;
    non-approval means the app may not continue without written authorization. **The owed Render web
    deploy and the public share link are both candidates**, which makes this the one obligation that
    should be settled *before* the deploy rather than after it. **The notice is now drafted**
    (`docs/research/mal-4b-notice.md`, plan 31 step 3) and **not sent** — so what is owed here is no
    longer writing, it is the user reading it, filling its four placeholders and deciding to send.
    **Decided 2026-11-08, fifth sitting: §4(c) is built before the notice goes out** — the draft's
    own "Before you send it" question 3, answered. So the notice ends up describing a real in-app
    reporting resource instead of a contact line at the bottom, and the order is §4(c), then send,
    then the Render deploy.
  - **§4(c) — provide a resource for users to report abuse. Now `prd/16-abuse-reporting.md` and
    plan 32, which was built out 2026-11-09** — `src/domain/contact.ts`, the Account screen, the
    privacy notice and the share-page footer, with the two documents that describe it to MAL.
    **What is left of it is its two unrun checks and the decision to send**, and it was the
    prerequisite to sending the §4(b) notice per that decision. **The app has none — confirmed in code**, not merely unrecorded: no `mailto:`, no
    contact line, no report surface anywhere in `app/` or `src/`. The share link is the surface that
    creates something reportable, so this arrived with plan 4. **The PRD's own finding is that one
    published address closes three rows, not one** — §4(c), plus §4(f)'s contact and complaint
    shortfalls — which is why it is small work with a disproportionate return. **Its first open
    question blocks the whole plan and is the user's alone:** what address, and whether the user is
    willing to have one on a page strangers can open. **§4(c)'s first half — monitor and "promptly
    restrict any offending users" — is scoped out with a reason rather than skipped:** there is no
    second user to monitor (no account reads another's data, no directory, no comments, no inbox),
    and the one thing a user publishes is a share link whose restriction mechanism already exists in
    the owner's own hands — "Stop sharing" revokes the URL immediately and permanently.
  - **§4(f) — the comparison is made, 2026-11-08** (fifth sitting):
    `docs/research/mal-privacy-policy.md`, the policy read end to end against
    `app/onboarding/privacy.tsx`. **21 protections rated — 7 no-less-protective, 5 less-protective,
    9 not-addressed — and where our notice speaks it is consistently *more* protective than MAL's,
    which §4(f) permits: it is a floor, not a ceiling. Every shortfall is a silence, and none is
    about what the app does.** The five, and **three of them were closed by plan 32 on 2026-11-09**
    (commit `50bd3cf`), which is why this list now reads shorter than the research file's:
    - ~~**where the data is stored**~~ — **closed outright.** The notice names Sydney and
      `ap-southeast-2` by name and Groq as a US company, and carries the comment saying plan 3's
      region move has to update that sentence, which is why the region is spelled out rather than
      left implicit.
    - ~~**contact route**~~ and ~~**complaint route**~~ — **closed partway, and recorded as partway
      rather than as closed.** `REPORT_EMAIL` is on the notice's last section; MAL's own floor is
      §15's email *and* postal address plus §10's named officer, and ours is reachable only by
      someone who already has a session. `docs/research/mal-privacy-policy.md`'s step-3 note is
      where that shortfall is stated, and plan 32 step 3 put it in the §4(b) notice too.
    - ~~**children/minimum age**~~ and ~~**policy-change notification**~~ — **BOTH PROMOTED
      2026-11-16, together, as round twenty-one's pick.** They are
      `prd/35-an-age-and-a-version.md` and **plan 49**, written and awaiting sign-off, taken as one
      plan because round sixteen's entanglement (the shared `deviceConsent.ts` format change) is
      joined by three more: the same notice screen, the same `consentDestination`, and one §4(f)
      comparison. Everything these two rows used to say is in that file, with five things they
      omit — **five presence checks rather than two** (`consentDestination` itself takes
      `accountConsented: boolean`); **§14's "data already collected stays under the rules in force
      when it was collected"**, the clause that actually makes a version necessary and which nothing
      here had cited; **the consent date has never been displayed to anyone**, so the column is a
      records value and round ten's cost estimate was high; **§14's email half is unavailable for two
      of three account kinds** (the MAL path's address is synthetic at a domain this project does not
      own, a guest has none); and **round fifteen's "where to ask" question is answered by the floor
      itself.** Seven questions, **q1 to be asked alone** — whether to re-read §11 and §14 first.
    **Both rows are now scheduled as one plan.**
    **The policy is a dated fact, and this one has a short date.** `LAST UPDATED: October 16, 2026`
    — three weeks before the reading, against an agreement from 2019 — and §14 lets MAL amend at any
    time with no fixed notice period. Re-read before leaning on it, per `docs/research/README.md`.
    **Two findings beyond the comparison.** MAL's policy **places no obligations on third-party API
    applications at all** (APIs appear once, in §4, addressed to users, telling them to read apps'
    own policies) — so the §4(f) floor comes entirely from the agreement, and this comparison is the
    only instrument that can ever find us short. And **two of our claims are absolute**: "no
    analytics, advertising or tracking of any kind" (verified true — no analytics dependency in
    `package.json`, no telemetry call in `src/`, `app/` or `supabase/functions/`) carves out no
    infrastructure logging, and "Nothing about who opens the page is recorded" is the same shape on
    a public route whose host does log requests. True today; false the day any first-party
    measurement is added, which is a thing to remember rather than to fix.
  - **§4(f)'s timing half — unmet, and nothing in this repo named it before 2026-11-08. Now plan
    34 / `prd/18-consent-before-signup.md`, written 2026-11-09, unsigned.** The clause
    requires the policy be "displayed and consented to" before "download, installation or sign up".
    `app/(tabs)/index.tsx` redirects on `!session` **before** it tests `privacyConsented`, so the
    account exists before the notice is shown on all three auth paths — sharpest on the MAL path,
    where the OAuth exchange has completed and `mal_user_id` and the tokens are already in
    `mal_accounts` by then. **What is right about the design, so it is not mistaken for the gap:**
    every data *flow* is behind consent — the import, Groq and the share link all sit after that
    gate. It is sign-up itself that is not, and that is the clause's word. Closing it means
    consenting as a step of `app/onboarding/login.tsx` before any sign-in action fires, holding the
    consent client-side until a session exists to attach it to — and `privacy_consented_at` being a
    `user_library_meta` column keyed to a `user_id` that does not exist yet is the whole of the
    difficulty.
  Lower-stakes context recorded once in the research file rather than here: §4(g) (hand over a copy
  of all collected data on request), §18 (audit rights, surviving one year past termination),
  §3(a)(xii) (no altering MAL Content without written authorization — which both the push and the
  English-title rule lean on being read narrowly), §8 (all Feedback assigns to MAL), §11 (liability
  capped at fifty dollars), §15/§16 (California law, San Diego jurisdiction, MAL may compel
  individual arbitration) and §19(b) (notices arrive via the Support Form; keep a current email on
  file).
- **Four installed skills were declined by plan 25, with reasons, so none is re-proposed as a gap.**
  **Matt's `code-review`** (Standards and Spec in parallel) — plan 20's correctness review already
  covered that range, and two reviews of one range is how a 19-line gate became a 40-line one;
  revisit once plan 20 is triaged, not alongside it. **`to-spec`, `to-tickets`, `implement-spec`,
  `wayfinder`, `triage`** — all five assume an issue tracker, and `implement-spec` runs implementer
  sub-agents across worktrees onto an integration branch, against this file's whole contract of one
  step, one check, stop (three of the five are not installed either — see the entry above).
  **`tdd`** — its discipline is already a standing rule here: every expected figure derived on paper.
  **`retro`** — worth running, at the wrong moment: its output is proposals for more checks and
  steering files, which is what to spend *after* the gate is empty, not while 34 checks wait.
- **Phase 13's list-performance cleanup** is still open in `PLAN.md` and untouched by this plan.
  2026-10-22** by plan 28 step 2, in the same sitting as moving `shadows` into `Palette`, as that
  step said it would. It is a `depth()` resolver, not the find-and-replace ruled out here:
  `shadow*` on native, where it is still the correct iOS API, `boxShadow` on web, both built from
  one step's four numbers. **The warning's disappearance is the one thing still unconfirmed** — it
  is a dev-run observation, so it clears with gate line 15 rather than in-session.
  Two other warnings on the same run are **not ours** and should not be chased: `props.pointerEvents
  is deprecated` (no match anywhere in `app/` or `src/` — it comes from Paper or Expo internals) and
  the `useNativeDriver` notice (Paper's animations on web, where there is no native animation
  module). Checked 2026-10-14.
  For the avoidance of a future false alarm: **"Development-level warnings: ON. Performance
  optimizations: OFF."** on a web dev run is react-native-web's normal dev banner, not a
  misconfiguration. A production export flips it.
- **An account that linked MAL before 2026-10-14 and never signs in through MAL again has no
  `mal_username`**, so its sidebar reads "Welcome back" rather than a name. This is the single case
  plan 6's dropped step 2 (`mal-me`) would have covered. It cannot arise for an account created by
  "Continue with MyAnimeList", since that path signs in through MAL by definition; it needs an
  email/password account that linked MAL once, long ago. Worth a backfill function only if such an
  account turns out to exist.
- **`MAX_RECOMMENDATIONS` is a ceiling the list only reaches with a large enough library.** Step 8
  made the slice count real rows, but the pool is supply-limited: candidates come from one
  `anime/{rootMalId}?fields=recommendations` call per watched series, so a small library cannot
  fill 60 no matter what the budget is. Growing supply (second-degree recommendations, or every
  entry rather than each series' root) is a real option and its own piece of work.
  **Now plan 37 / `prd/21` (deleted — see the citation key), written 2026-11-10 by round twelve of the
  asking, unsigned** — and the reading corrected the sentence above in the way that matters. "Every
  entry rather than each series' root" is **not** a parameter change: `selectCandidatePool` gives
  each source series **one turn per round** and `tallyMalRecommendations` **one vote**, both
  deliberately, so feeding entries as sources would hand a five-entry series five turns and five
  votes — reintroducing the exact bias plan 1 built that round-robin to remove. The entries have to
  be **unioned into one pool per series** first, and that union is the plan. Two further findings:
  the multiplier is **unknown and probably well under the entry count** (MAL's season-2
  recommendations largely repeat season 1's), which is why the plan's step 2 is a probe rather than
  code; and merging `recommendations` into `DETAIL_FIELDS` — documented as one call by MAL's own
  sample — is **not free**, because it would bump `detail:` to v6 across a shared cache and tax 160
  candidate rows with a field no candidate reads.
- **`buildGenreAffinity`'s positive half cancels tag frequency rather than correcting for it —
  PROMOTED, 2026-11-14.** It is `prd/31-the-profile-that-says-presence.md` and **plan 45** now,
  written and awaiting sign-off. Everything this entry said is in that file, and the two things it
  got wrong are corrected there: **its prescription is the one thing the plan must not do**
  (`positive >= 1` is step 1 of `DROPPED_GENRE_WEIGHT`'s proof, so changing the positive half ships
  the `Shounen` wipe-out), and a real TF-IDF correction **is not available** because the only tag
  population in memory is a pool built from the user's own library, where an IDF would suppress
  their favourite genres hardest. **What the plan builds instead is a finding neither this entry nor
  the asking had:** `addAxis` drops an axis with *no data* but not one that is **constant**, so a
  flat `source` axis spends 0.15 of the taste half on an ordering it cannot produce — taking the
  taste half's range to ~65% and the 60/40 split to about 70/30. Six open questions, each with a
  recommendation. **Signed off 2026-11-18**, and its q3 commissioned the follow-up below.
- **The positive half has no input to discriminate on, and the ranker disagrees with the model about
  that in writing — PROMOTED, 2026-11-19.** `prd/31` q3 option (c), answered "(a) for this plan, (c)
  as a follow-up". It is `prd/42-the-half-watched-show-that-votes-like-a-finished-one.md` and **plan
  56**, signed off 2026-11-19. The defect in one line: `buildTagAffinity`'s positive loop reads **one** field,
  `liked`, so a show finished over six seasons and an imported `WATCHED_PARTIAL` sitting at 0/5
  both contribute `DEFAULT_WEIGHT = 1`. Meanwhile `tasteBucketOf` (`src/domain/tasteProfile.ts`:165-169)
  **excludes `WATCHED_PARTIAL` from the model's neutral bucket for exactly that reason, and says so**
  — "a plan-to-watch import sitting at 0/5 is not a watch signal". **Two things another plan needs
  from it:** the weight must be a **bonus upward from `DEFAULT_WEIGHT`** (a discount breaks
  `DROPPED_GENRE_WEIGHT`'s step 1 and ships the `Shounen` wipe-out), and a depth term may **never**
  reach `tasteFingerprint`, whose own comment rules out "season progress short of completion" so a
  tick cannot cost a Groq call. Eight open questions; q1 (does `WONT_WATCH` count as progress) and
  q2 (`DEPTH_BONUS`, a derived table) are the two with real stakes.
- ~~**`app/(tabs)/recommend.tsx` has no `Snackbar` at all**~~ — **PROMOTED 2026-11-19**, round
  twenty-nine's pick and the user's choice of the three put up. It is
  `prd/45-the-refresh-that-never-comes-back.md` and **plan 59**, signed off the same day. One line, because the PRD
  holds the rest — **what a future round needs is only that the entry's own framing did not
  survive**: the screen is not missing a surface (`recomputeMessage` renders a one-line notice at
  `recommend.tsx`:687-691 and the `FAILED` branch *clears* it), a Snackbar here is foreclosed by
  `discover.tsx`:205-208 on a screen carrying five Portal dialogs, and the real defect is a tier
  worse than silence — `fetchRecommendations` has **no `try`/`catch` at all** and `load()` does not
  `.catch()`, so an offline first load sits on "Loading…" forever and an offline *refresh* leaves
  the header spinner permanently where the refresh button was. **Also read in the same sitting and
  not to be re-audited:** all 23 `catch` sites in `src/` carry a written reason **except**
  `EntryImageRepository.ts`:28-30, which is that PRD's q7 fold.
- ~~**`mal-discover` is the only public MAL proxy that validates nothing**~~ — **TAKEN 2026-11-19 as
  `prd/46-the-path-the-caller-writes.md`, plan 60**, round thirty's pick, written and awaiting
  sign-off. **Four of the entry's claims were re-measured and three of them changed something**: the
  traversal **escapes `/v2` entirely**; **`%2e%2e` normalises too, so rejecting a literal `..` is not
  a fix**; **the host cannot be changed**, so this is *not* SSRF to an arbitrary origin and the blast
  radius is MAL's public surface alone; and **the precedent the entry cites is the weaker of the
  two** — `typeof x === 'number'` admits `NaN`/`Infinity`, where `mal-import`:135 uses
  `Number.isFinite` and a cap. The entry's biggest omission was in the other direction: the obvious
  widening to `mal-push` is **already plan 55's**, signed and unbuilt.
- **`_shared/cors.ts` sends `Access-Control-Allow-Origin: '*'` on every function** — recorded as a
  note by plan 52's round, offered as a fold with the entry above by round twenty-nine and **declined
  a second time by the user on 2026-11-19**, in round thirty's asking, when the narrow plan was
  chosen over the folded one. **Still a note, and now a twice-declined one**: it becomes a candidate
  only beside a plan that is already in that file, and a round should say "declined twice" when
  offering it again.
- **The two sibling proxies' `typeof id` check is looser than it reads — brought by round thirty,
  deliberately left out of plan 60.** `mal-anime-detail`:16 and `mal-recommendations`:31 both reject
  on `typeof id !== 'number'`, which **admits `NaN` and `Infinity`**: both reach MAL as the literal
  paths `anime/NaN` and `anime/Infinity`. `mal-import`:135 already does it properly
  (`typeof id === 'number' && Number.isFinite(id)`, capped at 100). A one-line fix in each file, and
  **out of plan 60 on purpose** — folding it in would make a one-function plan a four-function one.
  Cheap enough that it belongs in whichever plan next touches those two files rather than as a PRD of
  its own. **A fix, not a candidate** (`CLAUDE.md`: a fix needs no PRD).
- **`api_cache` rows can be overwritten with arbitrary values by any signed-in account — found by
  round thirty, NOT folded into plan 60, and this one IS a candidate.** The reading is paid for:
  `20260812000000_direct_postgres.sql`:65-74 gives `authenticated` both `insert` and `update` with
  `with check (true)` and `using (true)`, so **any account can replace the `json` of any existing
  row**, and `api_cache` is shared across every account and `anon`-readable by design (`:76`). The
  key *shape* is constrained (`api_cache_key_shape`) and the payload is size-capped at 200 KB, and
  `fetched_at` is trigger-stamped against the pinned-row attack the migration already anticipated —
  **but nothing constrains the value**, so a warm `browse:v2:season:2026:fall:0` can be replaced with
  anything that parses, and every other account and every share-link viewer then reads it.
  **What makes it a candidate rather than a note:** email/password sign-up is open and anonymous
  sign-in is enabled, so the writer need not be the owner of anything. **What makes it small:** the
  only honest fixes are Postgres-side (a narrower `update` policy, or `insert`-only with the
  `service_role` prune doing the replacing), not proxy-side — so it shares nothing with plan 60 and
  was kept out of it. **One claim in that migration's own comment is suspect and was not verified:**
  it says "a guest's cache write always fails", which reads as pre-Phase-12 — a Supabase anonymous
  user holds the `authenticated` role, not `anon`. **Check that before designing from it**; if the
  comment is wrong it is also a `prd/36`-class stale comment.
- **One Supabase-side item from Phase 12 is still unverified**: the Render static site connected.
  Settled 2026-10-11: anonymous sign-ins are enabled, and `20260812000000_direct_postgres.sql` is
  applied on the remote with the CLI's migration history repaired to match. A stale throwaway user
  `178e75f9…` is still in `auth.users` and can only be cleared from the dashboard — its session is
  gone, so nothing can sign into it from the app. That orphan has a cause rather than being a
  one-off, and plan 5's guest-exit item is what stops the app minting more of them. Never `db push` a migration here expecting a
  no-op: `create policy` and `cron.schedule` are not idempotent.

---

# The finished plans — one line each

**Everything below has nothing left to build.** Each line is its name, its date, and where its
checks live. The gate's own detail bullets name the plan each line belongs to, which is why the
numbers are not repeated here except where this file had already stated them. What each plan found,
decided and cost is in `git log`, in its PRD while that PRD lives, and in the code's comments.

- **Plan 1 — Recommendations with deeper taste and real variety** · done 2026-10-14. Nine steps,
  all checked. Its PRD was deleted when step 8 landed and resolves with
  `git show 7dfe7f3:prd/1-recommendation-variety.md`; what it left owed is in "What is still
  owed".
- **Plan 2 — The practices adopted 2026-10-11** · both halves done 2026-11-08. The split
  (`SPECS.md`, a "Where to read" table of eleven grep anchors, 47 citations re-pointed over 31
  files, `CLAUDE.md` 64,767 → 32,860 chars) and the two `docs/agents/` pointer files plus the
  `## Agent skills` block that is what actually makes them reachable. Checks are the two in "Checks
  that are not gate lines"; `__tests__/specsPointers.test.ts` and `__tests__/agentPointers.test.ts`
  hold the mechanical halves.
- **Plan 4 — A public, account-free share link for your list** · done 2026-10-16. Four steps, all
  checked. Its PRD was deleted by the closing commit and resolves with
  `git show 9978805:prd/2-public-share.md`; its decisions are **`SPECS.md`** §9 — this line said
  `CLAUDE.md` §9 until 2026-11-23, the same stale pointer gate line 35 carried, §9 having moved to
  `SPECS.md` on 2026-11-08 — and its compliance reading is in the commits that built it.
- **Plan 5 — Eight things found 2026-10-14** · all eight built. Its two outstanding checks are on
  the gate — the Edge Function error message, and the Account screen's phone register.
- **Plan 6 — "Welcome X" in the web sidebar** · done 2026-10-14. The one account shape it does not
  cover is in "What is still owed".
- **Plan 7 — What the design critique found** · five steps built 2026-10-15/19. Checks on the gate,
  plus step 2's four in `prd/6-draw-the-rollup.md`. Step 5 is `prd/5-reconcile-at-scale.md` in full.
- **Plan 8 — MAL sign-in that works in dev and production at once** · done 2026-10-14. Its PRD
  was deleted by the closing commit and resolves with
  `git show dcb6998:prd/4-dev-oauth-origin.md`. **It shipped as "plan 7" and was renumbered to 8
  before it closed**, so `git log` names plan 7 where this line names plan 8; five source files
  said one or the other until 2026-11-23, when they were all pointed here.
- **Plan 9 — Make "For you" fast** · done and checked 2026-10-18. Three steps.
- **Plans 10, 12, 14 and 16 — how far you got, and why, at the moment you drop a show** ·
  `prd/7-how-far-and-why.md`, all seven steps built 2026-10-19/20. Checks on the gate.
- **Plans 11 and 17 — one corner for every Detail control, and a back link that names where it
  goes** · built together 2026-10-20. Check on the gate.
- **Plans 13 and 15 — seasons split from movies, and the row as the tap target** · the Add-flow half
  2026-10-19, the Detail half 2026-10-20. Check on the gate.
- **Plan 18 — "Auto" does not say what it does** · done 2026-10-20; the fifth status chip reads
  **Track marks**. Check is gate line 20. The idiom objection was raised, overruled by the user, and
  `src/theme/statusChipLabels.ts` carries the note so nobody reverts it quietly.
- **Plan 19 — Faster loading, without waiting for the region move** · `prd/9-faster-loading.md`,
  built in full: step 1 on 2026-10-23, steps 2 and 3 on 2026-11-07. Checks are gate lines 36 and 37,
  plus step 1's query above.
- **Plan 20 — Four reviews** · superseded 2026-10-20 by plan 24, which ran all four.
- **Plan 21 — Forgot password** · signed off and built in full 2026-11-07, four steps. Checks were
  gate lines 34 and 35 — **34 blocked 35** — plus a clause on 25; both cleared 2026-11-23.
  `prd/11-forgot-password.md` is **deleted** that same day, its 21 citations across eleven files
  re-pointed at `plan 21`, `git show 2bcecd9:prd/11-forgot-password.md` behind each.
  `SPECS.md` §1 was the citation gate line 35 named — as `CLAUDE.md` §1, which §1 stopped being on
  2026-11-08.
- **Plan 22 — What the two reviews found, worth building** · seven items, built 2026-10-23, no PRD
  needed. Checks are gate lines 4-11, 13, 15, 17, 27 and 28.
- **Plan 23 — One entry row for the five surfaces that draw it** · `prd/12-one-entry-row.md`, all
  four steps built 2026-10-25. Checks are gate lines 1, 7, 13 and 17.
- **Plan 24 — Finish the reviews** · done 2026-10-26, all four having run. The `security-review`
  found nothing at or above Medium; Assessment B's findings became plan 30.
- **Plan 25 — Three places the installed skill set fits work this file already owes** · all three
  steps done: step 1 the region wizard 2026-11-07, step 2 `GLOSSARY.md` 2026-10-23, step 3 vendor
  facts 2026-11-08. Step 3 gave settled vendor facts a home — `docs/research/`, its index, a
  `## Vendor facts` block in `CLAUDE.md` without which nothing would read them, and
  `__tests__/vendorFacts.test.ts`. **Its reading of the MAL agreement is the step's real output**,
  and it did not merely confirm: six of ten readings were wrong about a clause's mechanism and four
  obligations were unknown to this repo. All of it is in "What is still owed" and in the file.
  Checks for steps 1 and 2 are under "Checks that are not gate lines"; step 3's is too.
- **Plan 26 — What the correctness review found** · 26a-26f built 2026-10-21/24, both migrations
  pushed (twenty-one local and remote, no drift); 26f needs no check, by its own finding. Checks on
  the gate, plus 26a's query above. **What is left of it is elsewhere**: 26g is in Current state
  (the emulator answers it); the one `DESIGN.md` sentence its doc half owed was written 2026-11-08,
  and the code fix that sentence now describes is in "What is still owed". Its "verified clean" list
  is in the commit that wrote it.
- **Plan 27 — The design review** · steps 0-5 built 2026-10-20/22: five lenses vendored at pinned
  shas, 37 captures, five takes, the reconciliation, then `prd/10-the-second-register.md` and plan
  28. Step 3's check is above; **step 6 is a condition and is kept in full below**.
- **Plan 28 — The second register, built** · `prd/10-the-second-register.md`, 28a and steps 1-10 on
  2026-10-22, step 11 on 2026-10-23. All twelve of its checks are folded into existing gate lines
  rather than added to them, each named there as "Plus plan 28".
- **Plan 29 — What the correctness review found, wave 2** · `prd/13-three-fixes-wave-2.md`, all
  three steps built 2026-10-25. Its three checks are in that PRD, listed above.
- **Plan 30 — What the finished critique found** · 30a, 30b and 30c built 2026-11-06; 30d
  re-verified the same day and its two live items became plan 14's PRD (deleted 2026-11-12),
  signed off and built in full 2026-11-06/07. Checks are gate lines 32 and 33, plus 30c's read above.
- **Plan 38 — The genre dialog** · raised by the user 2026-11-10 with a screenshot, mid-check-32;
  complete in code 2026-11-14, three steps; **checks J, L and M all passed, L and M on 2026-11-23**.
  A `Dialog.ScrollArea` with nothing scrolling inside it, then a search box above ten genres and an
  any/all mode — both inside `GenreFilterControl`, so the wide dialog and the phone sheet get them
  from one component and cannot drift. `src/domain/genreSearch.ts` and `src/domain/genreFilter.ts`
  hold every decision as a pure function and carry the q numbers in their comments.
  `prd/22-genre-dialog.md` deleted 2026-11-23, its 28 citations re-pointed first; it resolves with
  `git show 5cb3e21:prd/22-genre-dialog.md`. **One decision beyond the seven the PRD answered,
  flagged when it landed and still standing:** the genre dialog's own "Clear all" resets the mode
  too, not only `clearFilters`. Say so if you want it back.
- **Plan 39 — The poster grid's uneven gutters** · signed off and built out 2026-11-14, both steps;
  **check N passed 2026-11-23**, eight of its nine clauses having gone by script on the 14th.
  `src/domain/cardGrid.ts`'s `gridWidthForCards` plus `useCappedGridWidth`, which caps **and
  centres** the heading and its grid as one column — the PRD's own `alignSelf: 'flex-start'` would
  have rendered exactly what the screen already rendered, and centring the grid alone would have
  pulled the first card off its heading. `prd/25-even-gutters.md` deleted 2026-11-23; it resolves
  with `git show 0475847:prd/25-even-gutters.md`.
- **Plan 40 — A dropped show takes more than one reason** · **all four steps built 2026-11-25, in
  ONE sitting, and all three checks (`AM`, `AN`, `AO`) reported passed the same day.** Raised by the
  user 2026-11-10 mid-check-6: six drop-reason chips over a single `text` column behaved as a radio
  group, so picking "Too long" cleared "Boring". `series.drop_reasons` is now a jsonb array with a
  three-conjunct `check`, backfilled from the old column, which **stays in place and is no longer
  written** until a later migration drops it (q3) — `deleted_at`'s precedent. **`prd/26` is NOT
  deleted**: see the precondition table above — `prd/28` (plan 42, signed and unbuilt) cites it
  twice, and it is cited 45 times across 19 files. **Four things it found that outlived it:** the carried entry's whole case for a side table
  was false (jsonb containment *is* an immutable single-row expression, docs read not recalled);
  there were **twelve** client consumers, not the eleven the PRD listed, `app/series/preview.tsx`
  being found by the typechecker rather than a grep; the `[]`-to-`NULL` rule needed **one** home
  (`dropReasonsColumn`) because two writers had it and only one had a test; and `AM` shipped with a
  **stated shortfall** — the containment constraint is known to be *declared* and never observed
  *refusing*, the user being unable to run SQL. Checks are the three under "Checks that are not gate
  lines".
- **Plan 43 — The × should land you where you were** · built 2026-11-15; checks O and P both ran
  that day and **check Q passed 2026-11-23**, all three clauses. `useRootNavigationState()` is not
  the root Stack but Expo Router's one-route `__root` slot, so `routePathBelow` could only ever
  return `null`: the × had never once called `router.back()`, it always ran `router.replace('/')`
  (which remounts the Library and loses its filter, its search and its scroll), and "Back to
  recommended" had never been drawn in the app's life. `unwrapInternalRoot` in
  `src/domain/backDestination.ts` carries the full account and the vendor citations; why eight weeks
  of green tests missed it is in "Standing lessons". `prd/29-back-where-you-were.md` deleted
  2026-11-23; it resolves with `git show 51a2384:prd/29-back-where-you-were.md`.
- **Plan 46 — The mark that weighs four megabytes** · complete in code 2026-11-16, five steps;
  **check S passed 2026-11-23**. `AtLogoMark` stopped `require()`ing a 4,489,518-byte store icon to
  draw a 34–76px mark and started drawing `assets/mark.webp` at 28,446 bytes; the web export's image
  bytes fell 4,524,289 → 63,217, and no drawn size changed. The measurement table, the four numbers
  other work cites and the three byte-identical 4.28 MB copies it declined to rebuild are in
  `prd/32-the-mark-that-weighs-four-megabytes.md`, which is **kept** — `prd/33` cites it eleven
  times. **The one thing it left owed:** `favicon.png`, the third copy, gets its own "What is still
  owed" entry with the 14,510-byte figure **the day plan 47's step 5 is ticked** — `prd/33` q6,
  answered 2026-11-17, and plan 47's own section repeats the instruction.
- **Plan 48 — One mark, six roundnesses** · step 2 (the measurement) 2026-11-21, steps 4–6 on
  2026-11-21/22; **checks V, W and X all passed, X on 2026-11-23**. A flat 0.3-of-the-side radius —
  whose `40` denominator came from a default size no call site passes — clipped 48 ink pixels at
  every one of seven draw sites and broke the Scale-First Rule six times. `radii.xs: 6` and
  `markRadius(size)` band it over the scale and clip zero at all six sizes, and the Library header's
  34 became 36 so all three header-role marks are one size. **What a reader needs is `DESIGN.md`'s
  Brand-Mark Shape Rule**, written by step 6, including why the For-you card's `radii.lg - 10` = 6
  stays that subtraction. q3 came back **76, unchanged**, which is what satisfied criterion 5 — not
  a size change someone should go looking for. `prd/34-one-mark-six-roundnesses.md` deleted
  2026-11-23, its twelve citations re-pointed first; it resolves with
  `git show 6e2c568:prd/34-one-mark-six-roundnesses.md`.
- **Plan 52 — The link that deletes the way back** · signed off 2026-11-18 and moved to the front of
  the queue; complete in code 2026-11-22, five steps; **checks U and Y both passed 2026-11-23**.
  MAL's refresh token lasts one month, and a refused refresh deletes the `mal_accounts` row that was
  the only thing resolving a MAL identity to a Supabase account — so the synthetic address became a
  second resolution key. Also: `mal-oauth-callback`'s catch-all stopped rendering backend sentences
  and MAL's own `error` parameter verbatim; `user_metadata.mal_user_id` stopped being written and is
  null-cleared, which shrank guardrail #6's inventory by a row; and a dead link now says so once and
  refreshes `useMalLinkStatus`, where **"Check for new seasons" used to answer it with "No new
  seasons found"** — the one symptom of the three that looked like success.
  `prd/38-the-link-that-deletes-the-way-back.md` is **kept** — `prd/15` and `prd/41` cite it by
  path — and it holds the three things q1's read decided about `findUserIdByEmail` that a later edit
  must not undo. The side effect it deliberately did not fix (the cron's work list drops an unlinked
  account silently) is in "What is still owed".
- **Plan 58 — The Remove that says nothing** · complete in code 2026-11-19, all three steps, the day
  it was signed off; **check T passed 2026-11-23**, network-off clause included. Remove was the only
  write in `app/` whose failure was both invisible and not re-offered, and the comment claiming the
  Library had no snackbar path for it contradicted itself in its own sentence. It commits before it
  navigates now, reports the Library's own words on failure, and
  `__tests__/writeFailuresReported.test.ts` holds a **two-entry allowlist** — comment proximity is
  not the rule — so a new bare swallow names itself and its call. **The write-reporting census it
  ran must not be re-run:** every write call site in `app/` was read against how it reports and all
  the others do; the one other swallow (`clearNewSeasonAvailable`) carries a stated reason; and
  there is no cross-screen message channel anywhere. `prd/44` (deleted — see the citation key) is
  kept until plan 59 lands (`prd/45` cites it).
- **Plan 67 — The keys that deny the filters** · written, signed and done 2026-11-22, one
  step; **check Z passed the same day**. Round thirty-six's candidate. The public share page keyed
  its list by index into the *filtered* array while three chip rows narrow it, so a tap slid every
  row below the first removal onto another show's cell and `expo-image` held the previous cover —
  posters beside the wrong titles, on the one route a stranger can land on. `toSharedLibrary` now
  stamps each row with its position in the **unfiltered** response. **Two things worth knowing
  live in tests rather than here:** a source-text test requires
  `supabase/functions/shared-library`'s `.order('title')`, because the stamped position is an
  identity only while the server's order is deterministic and nothing client-side can enforce it;
  and the key test is written as the defect, asserting the survivors of a filter keep `1, 3, 4`
  where an index would have called them `0, 1, 2`. Sign-off withdrew two options because a
  content-derived key can make React omit a row. Its PRD was deleted when Z passed and resolves
  with `git show d7f4397:prd/53-the-keys-that-deny-the-filters.md`.
- **Plan 68 — The twins that carry no label** · signed off and complete in code 2026-11-23, four
  build steps; **check AA passed the same day**. `accessibilityState` is absent from
  react-native-web's forwarded-prop allowlist, so **all ten** of the repo's sites announce nothing
  on web and `aria-expanded` is the only form that works on both platforms; the sharpest symptom
  was Space **scrolling the page** on a roleless `Pressable` instead of expanding the synopsis.
  Four files and `__tests__/announcedControls.test.ts`. What it paid for about testing this repo is
  in "Standing lessons"; the seven `checked`/`selected` sites it left out of scope became plan 70.
  **`prd/54-the-twins-that-carry-no-label.md` was DELETED 2026-11-26**, plans 69, 70 and 71 having
  all landed; it resolves with `git show bd24110:prd/54-the-twins-that-carry-no-label.md`, its final
  revision. The five source citations were re-pointed in the same commit, and both verification
  greps were run — see "Standing lessons", whose two rules this is the first deletion to follow
  from the start rather than after a failure.

---

# The plans with work left

**Count the `# Plan` headings below rather than editing a number into this sentence** — a standing
rule here and on the check gate, because every count this preamble ever stated had gone stale within
a day. **Every ordering constraint is stated in the heading of the plan it binds** — plan 41 after
44, plans 64 and 66 after 63, plan 71 after 69, and plan 3 last of all whatever else happens — so
nothing here repeats them. **A plan whose last check has cleared is compressed into "The finished
plans" above the same day**, with its date and its PRD's provenance; what it found and decided stays
in `git log`, in its PRD while that PRD lives, and in the code's comments.

# Plan 37 — the list that cannot fill itself · **STEP 3 CLOSED AS ABANDONED 2026-11-23. Check K — the probe reading that decided whether step 3 ships — was ticked without its numbers, so the measurement that would have justified building it does not exist. `prd/21` is KEPT rather than deleted: it is the only written form of what step 3 would be, and re-opening this means re-running the probe first.** Signed off and probed 2026-11-14**

`prd/21` (deleted — see the citation key). The carried "What is still owed" entry on `MAX_RECOMMENDATIONS`
being a ceiling the pool cannot reach, taken by round twelve of the asking over arc tracking and the
minimum-age gap.

**Three steps. Steps 1 and 2 landed 2026-11-14; step 3 is gated on the user reading step 2's
numbers.**

**Step 1 — SIGNED OFF 2026-11-14.** The four answers are written into `prd/21`. Two were taken with
the recommendation (Q1 option A, Q2 the maximum), Q4 was taken as recommended (no ship on a flat
measurement), and **Q3 was not**: the PRD recommended `watchState === 'WATCHED'` and nothing else,
which **shrinks** the pool on two reachable libraries and so contradicts its own success criterion 5.
`isResolved` is `!== 'UNWATCHED'`, so a `WONT_WATCH` root seeds today; and `deriveSeriesStatus`
returns `WATCHED_PARTIAL` even when **nothing** is watched, so a "Track marks" series with zero marks
is a source today. The answer taken is **the root always, plus every `WATCHED` entry** — additive by
construction, which makes criterion 5 true without a test having to assert it. One fact found in the
same reading and recorded in the PRD rather than acted on: the source stage already makes **two**
bulk reads over the same `rootMalIds`, so option B would have collapsed them into one — a real point
in B's favour the PRD never counted, and still not enough against a `v5`→`v6` bump of a cache shared
by every account.

**Step 2 — BUILT 2026-11-14, and it is a probe and nothing else.** Two `[plan37 probe]` lines in
`fetchRecommendations`: `sources`/`entrySeeds`/`rootIds`/`unionIds`/`pooled` after
`selectCandidatePool`, and `rows=N/60`/`grouped` after the final slice. **The union is computed and
deliberately not used** — `deterministicIds` is untouched, so the list is identical to the run
before, which is this step's own check. `src/domain/seedMalIds` (in `recommendations.ts`) holds Q3's
rule as a pure function with **7 tests derived on paper**, mutation-checked: swapping in the PRD's
literal rule fails 5 of the 7, including both shrink cases by name. The extra `recs:` calls are
exactly what option A would pay in step 3 — one per watched non-root entry, same shared 30-day
cache, same concurrency, no field change and no version bump — and the probe's bulk read is
deliberately **not** wired into `countSettled`, which expects exactly two settles per root id and
would drive the progress bar past its total.
**Smoke-tested on a scripted guest** (mechanics only — a 2-series guest decides nothing): both lines
fired, the screen rendered, Catch up and Recommended both intact. `sources=2 entrySeeds=4
rootIds=20 unionIds=21 pooled=20`, `rows=19/60`. **A hint, not a result:** 4 extra seeds bought
**one** new candidate id, which is the direction the PRD's finding 2 suspected. The decision needs
the user's own library.

**Step 3 — the union itself, NOT STARTED and gated on step 2's numbers** (owed check K below).
Question 4's answer is that it does **not** ship if the measurement is flat.

**Why the probe is its own step, and why its ordering is not negotiable this time.** Plan 36 paid for
getting this wrong: its step 3 landed on instruction before step 2's number was read, the baseline
stopped existing, and the probe had to be rebuilt to answer both questions in one run. Step 2 here is
read before step 3 lands.

**What the PRD settles that the carried entry had wrong** is in that entry above — the round-robin's
one-turn-per-series property, the unknown multiplier, and the real price of merging `recommendations`
into `DETAIL_FIELDS`. The compliance side is quiet: no new column, no new category of MAL-obtained
user data, `RECS_CACHE_VERSION` unmoved, and one extra cached call per non-root entry against a
30-day TTL.

# Plan 41 — The shared list page reads too small · **STEP 2 BUILT AND HANDED OVER 2026-11-26 — check `AR`, the same page and the same two browser widths as `AQ`, so the two go in one sitting. STEP 3 (gate line 9, re-run) IS WHAT IS LEFT. SIGNED OFF 2026-11-18 — six as recommended, q3 CHANGED and q6 closed, both by plan 44 landing first. It is now purely the type-scale change**

> ## Step 2 landed 2026-11-26 — three variant props, one comment, and eleven mutants
>
> **The change is three `variant` props and nothing else**: the row title `titleSmall` →
> `titleMedium`, `statusText` and `countsText` `bodySmall` → `bodyMedium`. That is **exactly**
> `app/(tabs)/index.tsx`'s own list row — `titleMedium` over `bodyMedium`, and that row's cover is
> **56×80, smaller than this page's 64×90**, which is finding 5's whole point: the page was a step
> smaller on every line while its cover was bigger. q1 read literally: not a new scale, the one the
> app already uses for a list row. The genre line stays `bodySmall` (q2), no width moves, and the 64×90
> cover does not grow (q4). **`statusText`'s clamp stays `1` and the `spacer` stays** — q3 as
> CHANGED at sign-off, *not* as the PRD's Constraints still argue, and the test now pins both so
> that a later reading of those Constraints cannot quietly re-take the decision.
>
> **`__tests__/sharePageScale.test.ts`, eleven tests, and the pin-then-move was demonstrated in one
> run rather than two commits.** Written first and run against the unchanged source, it failed
> **exactly three** — the title variant, the two body variants, and the stale comment — while the
> other **eight passed**, those eight being the pins on everything that must *not* move
> (`MAX_WIDTH`, `SIDEBAR_WIDTH`, the 216px column, the 64×90 cover, the clamp, the spacer, the genre
> line, the absence of a `fontSize`). That is a stronger demonstration than rewriting the file's
> expectations, because the same run shows both halves at once.
>
> **The widths are computed in the test, not restated** — `prd/27`'s derivation is prose, and
> hard-coding its outputs would pass while its inputs drifted. `spacing` is imported from the real
> token module and the constants are parsed out of the source, so **278px and 196px are derived**:
> 920 − 32 − 232 − 24 = 632 listColumn, − 32 − 2 − 16 = 582 row inner, − 64 − 216 − 24 = **278**
> rowText; and 216 − 8 − 12 = **196** status line. Both match the PRD to the pixel.
>
> **Eleven mutants, all killed, one constant at a time as step 2 asked:** `MAX_WIDTH` → 1180 (2
> failures), `SIDEBAR_WIDTH` → 260 (2), `statusColumn` → 280 — the PRD's own rejected first draft —
> (3), the cover → 72×100 (1), the clamp → 2 (2), the `spacer` deleted (1), the genre line grown to
> `bodyMedium` (1), the title reverted to `titleSmall` (1), a `fontSize: 16` added to the sheet (1),
> `statusLine`'s gap → 8 (1, via the derived 196), `rowText`'s gap → 6 (1, via the derived height).
>
> **One thing found while building, and it is the comment-stripping trap running backwards.** The
> `fontSize` assertion is a *negative* on source text, and it failed the moment the style sheet
> gained a comment that merely **names** `fontSize` as the thing not to add. A negative source
> assertion is falsified by prose about the code exactly as a positive one is satisfied by it — so
> it strips comments too, and the test says so where it does it.
>
> **93 suites / 1347 tests**, up from 92 / 1336. `tsc` clean. Finding 7's false comment is corrected
> in the same commit: it claimed the sidebar's chip labels "read at bodySmall rather than the chip's
> default", which was never true — `filterText` sets `color` alone.


`prd/27-share-page-scale.md`. The carried "What is still owed" entry, raised by the user 2026-11-10
from a browser screenshot, having had to zoom in to read the page. Promoted 2026-11-14 when the user
chose it over arc tracking, the ×'s destination and §4(f)'s minimum-age gap.

**Three steps, and step 2 is a style sheet.** The sign-off, then one commit that pins the current
numbers in a test and then moves them, then gate line 9 re-run. No data change, no Edge Function, no
shared component, no compliance surface — four `variant` props, a line clamp and a deleted `<View>`.
**No width moves at all** under the recommended answer, which is what keeps line 9 re-runnable as
written rather than re-worded.

> **Take plan 44 first, and re-read this PRD before signing it** — added 2026-11-14's seventh
> sitting, and the one thing this section has learned since it was written. `prd/30` (deleted — see the citation key)
> drops the share row's `WATCHED_PARTIAL` label to the status *kind*, and that **closes this file's
> finding 3 outright**: every label that exceeded the measured 196px was a `WATCHED_PARTIAL` one
> (204.6–247.3px), and the longest remaining **kind** label is `Watched (forgot details)` at 149.1px
> at 12px / 168.8px at 14px. So the truncation that "turns the plan from a font bump into a bug fix"
> is gone before step 2 starts, and this file's recommended answer for the status line — wrap to two
> lines, delete the `spacer` — would be solving it twice. **Findings 1, 2, 4 and 6 are untouched**
> and are what is left: the page set one step smaller than the owner's own row while carrying two
> more lines, the 278px column, the narrow register, the cover. See `prd/30` q3, which is where this
> ordering is the user's to confirm.

**What writing it found, and the first one changes the plan's shape.**
- **Gate line 9 is ticked, and the entry said it was not.** It went `- [x]` in `6d2215c`, dated
  **2026-11-11 — the day after the complaint.** So the user passed the check that blesses the 920px
  measure and the 64×90 thumb *after* saying the page reads too small, and growing the type reopens
  a line that is **closed with their own confirmation on it**, not one still open. That is why
  step 3 exists as its own step rather than as a sentence in step 2's check.
- **The status label already truncates, today, at 12px — so this is a bug fix wearing a font bump.**
  The 216px `statusColumn` leaves `statusText` 196px, and `Watched 12/18 seasons, 2/4 movies`
  measures **214.6px**; the two-digit worst case, `Watched 00/00 seasons, 00/00 movies`, measures
  **247.3px**, overflowing by 51px. Measured by summing `hmtx` advances out of the shipped
  `PlusJakartaSans_400Regular`, so no browser and no dev server were needed to find it. The half that
  gets cut is the **movies** half — the collapse the dual count exists to prevent, on the one surface
  that already got it wrong once (2026-10-18).
- **Plus Jakarta Sans has proportional digits, and that killed this file's own first answer.** `0`
  is 0.732em against `1`'s 0.371em, so two labels of the same character count differ by 20px. The
  PRD's first draft recommended widening `statusColumn` to 280px, sized against `10/15` — which
  would **still have truncated the `00/00` case by 15px.** The recommendation is now to let the label
  **wrap to two lines and move no width at all**: the longest unbreakable chunk is the word
  `Watched` at 63.3px against 202px available, so there is no cliff at any digit width, `MAX_WIDTH`
  and the thumb stay where gate line 9 left them, the title keeps its full 278px, and the 90px cover
  still sets the wide row's height. **Any answer that sizes a fixed box to a measured string has
  this cliff in it somewhere** — the lesson, and the reason the first draft is recorded rather than
  quietly replaced.
- **The text measure is 278px, not the 920 the entry argued from.** The wide row is three columns;
  `MAX_WIDTH` constrains none of them directly. The PRD carries the derivation as a table.
- **The page is set one step smaller than the owner's own Library row on both faces, while carrying
  two more lines** — and its cover is *bigger* (64×90 against 56×80). That comparison is the whole
  argument for the new sizes: they are not a new scale, they are the one this app already uses for a
  list row.
- **Only the wide register is tight.** Below the 900px breakpoint the status block moves inside
  `rowText` and gets 250px, where 14px fits with ~7px spare. The register the user was reading in is
  the one that is short, which is not a coincidence.
- **One stale comment, fixed in passing:** the style sheet claims the sidebar's chip labels "read at
  `bodySmall`". They do not — `filterText` sets `color` only, so they are already at `AppChip`'s
  14px, and the sidebar is not part of the complaint.

**One thing deliberately left out**, and it is now its own line in "What is still owed": the
`WATCHED_PARTIAL` double-print. Removing it means gating the meter separately from the counts text,
which reopens the `WATCHED_FORGOT` "meter under no counts" hole that `DESIGN.md` says this page is
the only surface to close — and closes "by accident of structure". It may arrive on its own the
moment step 2's check puts a readable row in front of the user.

# Plan 42 — Arc tracking for three more shows · **STEP 2 HANDED OVER 2026-11-25 — check `AP`, a measurement with NO CODE, and everything from step 3 on is gated on it. SIGNED OFF 2026-11-18, all seven as recommended. Seven steps, one show each with its own check, HxH → Naruto → Bleach. Needs no migration**

> **Where this plan stands, 2026-11-25.**
>
> - **Step 1 — the sign-off.** Done 2026-11-18, the seven answers in `prd/28`'s own block.
> - **Step 2 — the measurement. HANDED OVER, check `AP` open. No code at all**, and nothing from
>   step 3 on may be written until it reports back: step 6 (Naruto) is written *only after* step 2
>   says what else is in that group, and the whole plan **stops** if the HxH preview shows the 1999
>   series as a season.
> - **Steps 3–7 — not started.** Registry generalized, the import defect, then HxH → Naruto →
>   Bleach.
>
> ⚠️ **STEP 2 COULD NOT BE RUN AS SIGNED, AND `prd/28` IS CORRECTED RATHER THAN WORKED AROUND.**
> It said to open `app/series/preview.tsx` from Discover. **That route does not exist**: the only
> `router.push` to it in the repo is `app/(tabs)/recommend.tsx`:261, so the Preview screen is
> reached from **Recommendations** and shows only what the ranker recommends — an arbitrary
> searched show cannot be opened there. Tapping a Discover poster opens `AddSeriesDialog`.
>
> **Where the data actually is, measured over the repo rather than recalled.** The Add dialog's
> step-2 picker draws `src/components/EntryRow.tsx`, whose subtitle is the **kind label alone** —
> titles and "Season N"/"Movie N", **no episode counts**. Episode counts exist on exactly **two**
> surfaces: `app/series/preview.tsx`:355 and the Series Detail screen's own row,
> `app/series/[id].tsx`:875. So three of step 2's four questions come off the Add dialog with
> nothing written, and only question 3 needs a show added.
>
> **The route the user chose, 2026-11-25:** the Add dialog for the three structural questions, then
> **Hunter x Hunter added alone** for the episode count. Two options were declined — adding all
> three and reading each Detail screen (three Removes afterwards), and reading MAL's own site,
> which is the one route that would **not** measure what this app's `groupIntoSeries` produces,
> which is the whole point of correction 3.
>
> **This is a PRD corrected about a code fact, not a decision re-opened.** The step's intent,
> its four questions and its stop condition are untouched.

`prd/28-more-arc-tracked-shows.md`. The carried "What is still owed" entry, raised by the user
2026-11-10 and deferred the same day ("skip it for now"). Promoted 2026-11-14 when the user chose it
over the ×'s destination, §4(f)'s minimum-age gap and the share row's double-printed figures.

**Seven steps, and only two of them are the feature.** The sign-off; a measurement the user runs
with no code in it; the registry generalized with no new show; the import defect; then one show per
step, HxH first, Naruto second, Bleach last — in order of structural difficulty, so the
generalization is confirmed before either hard case is written. **No migration and no schema
change** (`watched_arc_keys` is already a jsonb array of keys), and the share page, the push, the
monthly sync and the taste profile are untouched: none of them reads an arc key.

**What writing it found. Six things, and two change the work.**
- **The import path writes a `WATCHED` arc-tracked entry with no arc set, and it does it today.**
  `ImportRepository.ts:284` is a bare `COMPLETED ? 'WATCHED' : 'UNWATCHED'` with no
  `isTickableOnAdd` guard, and `toSeriesPayload` carries no `watched_arc_keys` key at all — so an
  imported-complete One Piece lands as a watched season over twelve unticked arcs, which is
  **exactly the lie three other code paths were written to prevent**. And the first arc tap makes it
  worse: `setArcWatched` recomputes the entry from the resulting key set, so ticking East Blue
  writes `UNWATCHED` and the series goes **backwards**. One Piece rarely hits it because it is still
  airing; **HxH 2011, Shippuden and Bleach are all finished**, so the feature roughly guarantees the
  latent defect fires. It is step 4, not a deferral.
- **The arc key space is a one-way door.** `series.ts:264` matches only the keys *currently* in a
  list and silently ignores stored ones, so re-splitting or re-keying a show after anyone has ticked
  it **flips a fully-watched season back to `UNWATCHED`** and orphans keys nothing will clean. No
  versioning, no migration path. One Piece never felt it because every revision kept its keys. That
  is what makes the filler question worth answering *before* any code, and it is the decisive weight
  on the recommendation.
- **Round thirteen's own finding did not survive the reading.** Its "zero watched entries" claim
  depends on what `groupIntoSeries` actually puts in each group, and that is a fact about MAL's
  relation data: TV entries join on `sequel`/`prequel` only, **movies on any relation type**. So if
  Boruto is sequel-linked the Naruto group has a plain tickable season and the case does not exist
  there; HxH 1999 is an *alternative version* and stays a separate series. **This repo cannot see
  any of it** — no MAL credential on the client, and guardrail #3 forbids reading MAL HTML for data
  — so **step 2 is a measurement the user runs in Discover's preview**, and no arc list is written
  until it reports back.
- **`allArcKeysForMalId`, which the entry named as a consumer, does not exist.** The function is
  `fullyWatchedArcKeys`, in `seriesMapping.ts:161`.
- **Nothing in the suite needs a touch, and that is the problem.** `arcs.test.ts`'s sample ids (`1`,
  `5114`) already avoid all three, but its three invariants are written against the
  `ONE_PIECE_ARCS` literal by name — so a second show could ship with a duplicate key or an
  overlapping range and the suite would pass in full. Moving the invariants onto the registry is
  step 3, and it comes **before** any show.
- **`episodeStart`/`episodeEnd` are never read.** Nothing renders them, nothing computes with them;
  the only reader outside `arcs.ts` is that ordering assertion. It does not retire the standing rule
  that no range is written from memory, but it reframes the cost: the expensive decision is where
  the **boundaries** fall, and the ranges are the evidence for it rather than a feature. Rendering
  them would be a legible improvement to the Detail row and is explicitly out of scope.

**One constraint that decides the hardest question.** `allArcsWatched` demands **every** current key
and an arc row has **no won't-watch control**, so any arc a real viewer legitimately skips makes
that season permanently un-`WATCHED` — which is why the recommendation is to **fold filler into the
neighbouring saga** rather than give it rows, and why choosing otherwise is a materially bigger plan
(an arc row would need a skip state).

# Plan 44 — The share row prints its figures twice, in two different numbers · **BUILT ENTIRE — step 2 on 2026-11-25, step 3 on 2026-11-26. Check `AQ` (step 2’s, a browser at two widths) is the ONLY thing left in this plan; step 3 is behaviour-neutral and takes no check. SIGNED OFF 2026-11-18, all seven as recommended, and taken first of the twelve because its q1 also decided plan 41. The part-way row becomes "Part-way through"**

> ## Step 3 landed 2026-11-26 — `__tests__/shareRowFigures.test.ts`, and SEVEN mutants, not one
>
> **Nine tests in two groups, and the split is the point.** The first group is the arithmetic,
> derived on paper: 1–3 of 5 watched is a run of 3 and a tally of 3 (`"Watched 3/5 seasons"` over
> `"3/5 seasons"` — repetition); 1 and 3 of 3 is a run of **1** and a tally of **2**
> (`"Watched 1/3 seasons"` over `"2/3 seasons"` — a contradiction). Both derivations held against
> the real functions, so nothing here was read off an implementation. The group has **two
> assertions the PRD's step 3 did not ask for**, both cheap and both load-bearing: that
> `statusKindLabel` carries no digit for **all six** kinds (not just `WATCHED_PARTIAL`), and that a
> `DROPPED` series with nothing watched still derives `"Dropped"` over `"0/4 seasons"` — criterion 3
> as arithmetic rather than as a reading of the row, since that is the one way this change could
> have taken information away.
>
> The second group reads the source. It uses `announcedControls.test.ts`' `stripComments` verbatim,
> **`[^
]*` and not `.*$`**, because every claim it makes is also stated at length in a comment
> inches from the code that implements it — the standing trap, and this file would have passed on
> its own prose without it.
>
> **The 196px assertion is a pin on the measurement, not a re-measurement**: it asserts
> `prd/27` finding 3's 168.8px against 196px and that the longest kind label is still
> `Watched (forgot details)`, so a sixth and longer kind label cannot be added without someone
> re-reading that finding.
>
> **Seven mutants, all killed, and two of them found a real gap in the first draft.** Reverting the
> label to an unconditional `statusLabel` (1 failure), making it an unconditional `statusKindLabel`
> (1), dropping the `WATCHED_FORGOT` suppression (1), lifting the meter out of the `counts.length >
> 0` branch (1), drawing `{label}` a second time beside the figures (1), moving the figures line
> *above* the gate (2), and reverting `statusKindLabel`'s part-way word to the `"Watched X/Y"`
> template it used to be (1). **The two structural mutants only ran on the second attempt**: the
> first pass anchored on `
` and silently missed, reporting `ANCHOR MISS` rather than a pass —
> worth recording, because a mutation harness that cannot find its own anchor looks exactly like a
> mutant the suite caught. `app/s/[slug].tsx` is LF on disk and Git rewrites it to CRLF on checkout,
> which is the same mixed-ending fact `stripComments` exists for.
>
> **92 suites / 1336 tests**, up from 91 / 1327. `tsc` clean. Nothing but the new file changed, so
> `AQ` is unaffected and still the plan's only open item.

> ## Step 2 landed 2026-11-25 — the row now says "Part-way through", and the stale comment is re-aimed
>
> **Three edits, exactly the Scope's three minus the test.** `app/s/[slug].tsx`'s `SeriesRow` builds
> `label` as `status.kind === 'WATCHED_PARTIAL' ? statusKindLabel(status.kind) : statusLabel(status)`
> — **written as a branch rather than as an unconditional `statusKindLabel` call**, which is the one
> implementation choice worth recording: for the other five kinds `statusLabel` already *is*
> `statusKindLabel` (`src/domain/statusLabel.ts`:134 returns it directly), so the two spellings are
> behaviourally identical today and the branch exists so that a seventh status whose label carries
> figures of its own reaches this file rather than silently losing them. The comment carries the two
> counting rules, the 15–23px, and the citation to the wide hero pill, because the next session's
> instinct will be to restore the real label.
>
> `src/repositories/sharedLibraryMapping.ts`'s `progress` comment (q6, correction 6) was not merely
> corrected but **re-aimed**: it used to cite Series Detail as authority that pairing the run and the
> tally is fine, and it now says in terms that the pairing is a *per-surface* decision — the phone
> register still pairs, the wide one stopped in plan 28 step 9, and this page follows the wide one.
> `BUCKETS`' "one deliberate difference" list gained the clause that closes it: the row was the last
> place on this page printing the shorthand that comment itself calls a puzzle.
>
> **No existing test moved and none needed to** — 91 suites / 1327 tests green, unchanged — which is
> itself evidence for criterion 5, since nothing else source-reads this row. Step 3 is the new file
> that pins the arithmetic, and it is deliberately *not* folded in here: `AQ` is a check on the
> visible change; the test is a check on the decision.

`prd/30` (deleted — see the citation key). The carried "What is still owed" entry, found 2026-11-14 while writing
`prd/27` and deliberately left out of it. Promoted the same day, round sixteen's pick, over §4(f)'s
minimum-age gap, §4(f)'s policy-change version and the taste profile's flattened positive half.

**Three steps: the sign-off, one expression plus two comments, and a test.** The surface is one
function — `SeriesRow` in `app/s/[slug].tsx`. No payload, migration or Edge Function is involved.

**What writing it found. Both halves of the carried entry were wrong, and the second half is the one
that matters.**

- **It is not a repetition, it is a contradiction.** `statusLabel` reads
  `leadingResolvedRun(seasons)` (`src/domain/seriesStatus.ts`:85) — the **consecutive run from
  season 1**. The counts line reads `progressPhrase` over the published tally
  (`src/domain/progressMeter.ts`:41-46) — the **plain count**. Derived on paper: seasons 1 and 3
  watched of 3 is a run of **1** and a tally of **2**, so a stranger reads "Watched 1/3 seasons"
  above "2/3 seasons" with no way to know which is which.
- **The entry's prescribed fix — delete the counts line — is backwards, and the repo says so.**
  `app/series/[id].tsx`:389-396 (plan 28 step 9, `prd/10` q2) dropped the **wide Detail hero's
  status pill** to `statusKindLabel` on these exact facts, in these exact words, and kept the
  figures. `__tests__/detailHeroFigures.test.ts` holds it with both arithmetic cases, and its
  comment is the sentence this plan inherits: *"printing them 20px apart is worse than printing
  either twice."* On the share row the two lines sit **15–23px apart**, so the 20px that test calls
  unacceptable is inside the range.
- **Deleting the counts line would strip information from five statuses to fix one.** Only
  `WATCHED_PARTIAL`'s label carries figures; for the other five the counts line is the **only**
  place they appear, and `DESIGN.md` keeps `DROPPED`'s deliberately. Whatever is done has to be
  keyed on the status, like the `WATCHED_FORGOT` suppression one line above it.
- **Round fifteen's "two `DESIGN.md` bullets move" is right only for the branch that is not
  recommended.** Under the recommended branch the `counts.length > 0` wrapper is untouched, so both
  bullets stay true unedited. And the gate-move hazard is smaller than either entry says in any
  case: `ProgressMeter` gates **inside the component** (`src/components/ProgressMeter.tsx`:58), so
  an ordinary `WATCHED_FORGOT` series draws no track whatever the call site does — the hole is only
  the stray-resolved-entry configuration.
- **It closes `prd/27`'s measured truncation for free, which reverses the two plans' order.**
  `prd/27` finding 3 — "the finding that turns the plan from a font bump into a bug fix" — measured
  196px of usable width and showed every part-way label exceeding it. Every one of those is a
  `WATCHED_PARTIAL` label, and the longest **kind** label is 149.1px at 12px / 168.8px at 14px. So
  after this plan nothing on that page truncates at either size, without a width, font or wrap
  change. **`prd/30` q3 is therefore a question about plan 41**, and the recommendation is **44
  before 41**, then re-read `prd/27` before signing it.
- **The page's own filter bar already rejected this wording, in writing.** `app/s/[slug].tsx`:71-75
  says "Part-way through" was reached **on this page first**, because "the app's 'Watched X/Y' was
  shorthand its owner had learned and a puzzle to a stranger". The chip says "Part-way through"; the
  rows under it say "Watched 12/18 seasons, 2/4 movies". The row is the one place on this page still
  using the wording the page argued against — and the same comment's "the per-series row still shows
  the real figures" is honoured exactly, since the figures stay on the counts line.
- **Two things found and deliberately scoped out, each with a question so neither is lost.**
  `src/repositories/sharedLibraryMapping.ts`:69-73 is **stale in its warrant** (it cites Series
  Detail as "already pairing" the run and the tally, true of the phone register and false of the
  wide one since plan 28 step 9) — fixed in step 2, q6. And the `BUCKETS` comment publishes
  `WATCHED_FORGOT` as the public word "Watched" to avoid "something slightly embarrassing", while
  every row in that bucket then publishes "Watched (forgot details)" anyway — q7, recommended left
  alone, because de-duplicating removes a redundant statement where that would remove a true one.

# Plan 45 — The taste profile says "you have met this", not "you like this" · **BUILT ENTIRE 2026-11-26, steps 2 and 3 in one sitting. Check `AS` is open and HAS AN ORDERING TRAP — its "before" must be read off the installed app BEFORE the user rebuilds. SIGNED OFF 2026-11-18. q3 was the compliance decision and the answer is (a) now, (c) as a follow-up — MAL's `list_status.score` is NOT stored**

> ## Steps 2 and 3 landed 2026-11-26 — and step 2 broke three existing tests, which was the finding
>
> **The rule is three lines**: after `normalize`, drop the axis if every score is equal. **After**,
> because an all-zero raw axis reaches flatness through `normalize`'s own `max === 0` branch, so one
> predicate catches that *and* ordinary constancy where a predicate placed before would need two.
> **Exact equality**, because the flat cases come from identical arithmetic on identical inputs —
> every score is `1/1`, `n/n` or `0` — so there is no float error to absorb and a tolerance would
> risk dropping a real signal.
>
> 🔍 **The thing worth not re-deriving: three fixtures in `recommendations.test.ts` each contained an
> accidentally flat axis, and the rule broke all three.** That is the PRD's "none of this is visible
> to the test suite" turning out to be stronger than it read — the suite was not merely silent, it
> was *depending* on the flattening in three places. Each was fixed by **removing the degeneracy
> rather than restating the figures**, so each test goes on testing its own subject: the model-pick
> test gained a decoy candidate carrying an unmet genre (both its asserted scores unchanged); "an
> absent axis has its weight redistributed" had both candidates sitting *on* the era centre, so era
> was constant and the test asserted nothing about redistribution (c2 moved to 2005 → era `1 − 7/15`
> → c2's score `0.202051`); and "a candidate missing one axis is not penalised on it" had identical
> genres, so genre was constant, studio was the only axis left, and **c2's 0 on it became a total
> score of exactly 0 and was filtered out of the list** — reading as precisely the penalty that test
> exists to deny. A third candidate fixed it with **c1's 0.4 and c2's 0.293333 unchanged**, which is
> the evidence it changed only what it was meant to.
>
> **Step 3 is `__tests__/flatAxisDropped.test.ts`, twelve tests**, every figure derived on paper
> before the run and matched by it. The regression net is the four-axes-all-varying fixture (0.4 and
> 0.131333), on which the rule is a no-op by construction. Each flat case states its **before and
> after**, so the test says what the change *was* and not only what it is. Two guards on what the
> rule must not do: an axis discriminating by 0.02 is kept, and raw scores of −1 and −0.5 that both
> normalize to zero are still flat — the second distinguishing the two placements (1.0 against the
> 0.706667 a before-normalize predicate gives).
>
> ⚠️ **Six mutants, FIVE killed and the sixth EQUIVALENT — not a gap.** Removing the rule (5
> failures), a 0.05 tolerance (1), testing before `normalize` (1), `every` → `some` (15), dropping
> only when the constant is zero (3). The survivor: **keeping a flat axis but setting its weight to
> 0 is arithmetically identical to dropping it**, since it then contributes `(0/total) × score = 0`
> and adds 0 to `axisWeightTotal`. Recorded because a surviving mutant usually means a missing
> assertion, and this one does not.
>
> **94 suites / 1359 tests.** `tsc` clean. **q3 is untouched and stays as signed** — no new
> preference signal, and MAL's `list_status.score` is still not stored.

`prd/31-the-profile-that-says-presence.md`. The carried "What is still owed" entry on
`buildGenreAffinity`'s positive half, open since plan 1 step 3 built it and **never put up as a
candidate until round sixteen**, which added it to the asking and then took it as the sitting's
second PRD at the user's request.

**Three steps: the sign-off, one predicate plus four comments, and the tests.** Pure domain code in
one file. No payload, no network, no migration, no Edge Function.

**What writing it found. The entry's prescription is the one thing the plan must not do, and the
thing worth building was in neither the entry nor the asking.**

- **`positive >= 1` is step 1 of `DROPPED_GENRE_WEIGHT`'s proof** (`recommendations.ts`:368-386), so
  the flattening the entry wants fixed is what guarantees that a tag with any watched series can be
  neutralised by drops but never **inverted**. Lower it and `Shounen` can go negative on a few
  drops — the exact wipe-out the negative half was designed around, and which
  `__tests__/recommendations.test.ts`:702 exists to prevent. **The positive half is load-bearing for
  the negative half's safety**, which the entry does not know.
- **A real TF-IDF correction is not available.** Its own comment says why without noticing: the
  correction needs the tag's frequency in the **corpus**, and this app has none. The only tag
  population in memory is the candidate pool, built from MAL's recommendations *for the user's own
  shows* — so an IDF against it would **suppress their favourite genres hardest**. Not a cheap
  approximation of the right answer; a sign-flip on it.
- **The obvious substitute — a volume term — reverses a tested decision by name.**
  `__tests__/recommendations.test.ts`:312 asserts a genre on nearly every watched series counts for
  **less** than a rare one, because ubiquity "says nothing about taste".
- **Round sixteen's own finding was overstated, and correcting it located the fix.** "Tag count
  becomes the discriminator" is too strong: the score becomes the **fraction** of a candidate's tags
  the library has met, so the axis degrades from a *preference* measure to a *familiarity* one. Per-
  tag sensitivity is `1/n`, so `source` (one element) is binary and a two-studio co-production
  scores 0.5 against a one-studio match's 1.0.
- **What the plan builds: `addAxis` drops an axis with no data but not one that is constant.** Its
  own comment states the doctrine — an axis that "says nothing about anybody" must not take "a fifth
  of the taste half" — but the test is `profile non-empty && some candidate carries a value`, which a
  constant passes. `normalize` then maps every equal score to exactly 1.0, so the axis changes no
  ordering while still consuming its share of `axisWeightTotal`. **Derived:** with `source` flat the
  taste half's spread falls to **78.6%** of intended; with `studio` and `source` both flat (the
  no-`liked` case) to **65%**, taking the 60/40 split to about **70/30** — against
  `MAL_TALLY_WEIGHT`'s own "This split is deliberately *unchanged*".
- **The all-zero case is worse, because it is the case the doctrine names.** A library of studios
  {A,B} against a pool entirely from {C} passes both halves of the "has data" test and scores every
  candidate 0 — "a flat zero", the thing redistribution exists to avoid. So `normalize`'s claim that
  `max === 0` is "only reachable on the genre side" is **false**: studio and source reach it with no
  negative number anywhere.
- **The real cause is an empty input, not a wrong formula, and that is q3 — the user's.** `liked` is
  written from exactly one place (the heart in Series Detail's hero), nothing prompts for it, and
  **`mal-import` never sets it** — it asks for `list_status` and reads only `.status`. So the flat
  profile is where every account starts and stays. Four options are named; **(d), MAL's
  `list_status.score`, rides along in the import response today and is discarded**, so using it costs
  no new request — but storing it is a new category of MAL-obtained user data in Postgres, which
  **guardrail #6 sends back to the user**. Recommended (a) for this plan, (c) if a follow-up is
  wanted, and **not (d) without a deliberate §3(c) decision.**
- **None of this is visible to the test suite**, which is why it survived three rounds of the asking:
  every dropped-series fixture is `liked: false` and every expected figure reads "positive 9/9 = 1" —
  the flattening recorded as expected behaviour, incidental to a drop-rate assertion.

# Plan 73 — Four roles with no container · **AWAITING SIGN-OFF, written 2026-11-25. Seven questions, q1 asked alone, plus a STEP 0 GATE — two ARIA facts the existing reading explicitly does not settle, and q2 is unanswerable before it lands. Check `AK` is claimed. No migration, no deploy, no new dependency. REBASES ON PLAN 70: four shared files, and its `AddSeriesDialog` step must land after plan 70's or the two disagree about what that row announces**

`prd/59-four-roles-with-no-container.md`. Round forty's pick, inherited from round thirty-eight,
where `prd/56` finding 7 recorded it and scoped it out of plan 70 on purpose.

**The defect in one sentence:** `grep -rn "tablist\|radiogroup" app/ src/` returns nothing, so every
`role="tab"` and `role="radio"` in the app sits outside the container its role expects.

**The entry was wrong in four places and the plan is a different shape for it. Read all four before
answering any question.**

- **Its named hazard does not exist.** `propsToAccessibilityComponent.js`:11-30's `roleComponents`
  map has nineteen entries and **neither `tablist` nor `radiogroup` is in it**, so the lookup returns
  `undefined` and the emitted element does not change — a `div` with the role as an attribute.
  Criterion 3 is now *that no DOM element changes*, the inverse of what the entry told a round to
  design around.
- **Two classes, two obligations, already cited in the repo.**
  `docs/research/aria-state-attributes.md` §8: `tab` has `Required Context Role: tablist` at **MUST**
  level (ARIA 1.2 §5.2.7), and **`radio` has no such row at all** — its grouping is a **SHOULD**. So
  `index.tsx`:1171 and `recommend.tsx`:763 are conformance failures; `[id].tsx`:580 and
  `AddSeriesDialog.tsx`:333 are shortfalls. **q1 (a) recommends fixing only the MUST half.**
- **Five groups, not four, and one site has nowhere to put the role.** `index.tsx`'s `COUNT_SCOPES.map`
  renders a second set of the same `role="tab"` component, uncounted by the entry; and the Status
  rows' only wrapper (`webFilterColumnContent`) also holds a `SectionLabel`, a conditional nested
  block and a prose paragraph, so a `tablist` cannot go on it. **That site needs a new element.**
- **On native the roles are audible, and that half is unverifiable here.**
  `ReactAccessibilityDelegate.kt`:695-709 sets a spoken `roleDescription` — **"Radio Group"** /
  **"Tab List"** (`values/strings.xml`:42-62) — so this adds an announcement rather than a silent
  attribute. **There is no device here that can install TalkBack**, which bounds check `AK`. Two of
  the five groups are web-only anyway (`useIsWideWeb` = `Platform.OS === 'web' && width >= …`).

**The prior question the entry never raised, and the reason for step 0: these tabs control no
`tabpanel` and carry no `aria-controls`.** The Library sidebar rows filter a grid; the Catch-up kind
tabs switch a list section. **If `tab` is the wrong role, the fix is to change the child role, not to
add a container** — and the existing reading settles neither what `tablist` requires of its owned
elements nor whether an intervening roleless element satisfies §5.2.7 containment (which
`recommend.tsx`'s `ScrollView` interposes). **Step 0 is a GATE on q2**, and plan 70's step 0 is the
precedent: it fired and corrected six of its nine claims.

**What this plan must NOT touch:** the state attributes. `aria-selected` on a tab and `aria-checked`
on a radio are valid whatever the parent is (cited, same §8) and they are **plan 70's**, signed and
unbuilt. Nor `AppChip`'s role prop and its eight roleless callers — a roleless `Pressable` has no
role to contain, and that is plan 70's q3.


# Plan 72 — The refetch that takes the screen away · **AWAITING SIGN-OFF, written 2026-11-25. Seven questions, q1 asked alone (it decides whether this is a one-function plan or a four-screen one). Check `AJ` is claimed. No migration, no Edge Function change, no deploy. It shares `app/series/[id].tsx` with plans 70 and 71 and `app/(tabs)/recommend.tsx` with **plan** 59 (`prd/45` — not `prd/59`, which is plan 73; the two numbers are a step apart and this file has collided on that before) — in all three cases a different region, and this plan touches those files' COMMENTS unless q1/q3/q6 say otherwise**

`prd/58-the-refetch-that-takes-the-screen-away.md`. Round thirty-nine's pick, inherited from round
thirty-eight — the widest of the four candidates put up, and the user chose it.

**The defect in one sentence:** `useLibrary` (`src/repositories/AnimeRepository.ts`:73) returns
`error: query.error` raw, so a failed *refresh* of a library that is already correctly on screen
reports the same error as a failed *first load*, and four screens respond by replacing the library
with "Couldn't load your library."

**Three of the PRD's seven findings decide the plan, and two of them correct the pool entry this
plan came from. Read these before any code.**

- **The entry's trigger is FALSIFIED — an offline cold start cannot produce this.**
  `queryClient.ts`:15 sets `staleTime: Infinity`, so a query restored from disk is not stale, and
  `refetchOnMount` only refetches a stale query: the cold offline start issues **no fetch at all**.
  **Consequence beyond this plan: plan 71's finding 8 needs re-reading before plan 71 is built**,
  because it named this as what made its offline check impossible and that is not the mechanism.
- **The real trigger is unconditional and on a 60-second timer.** `realtime.ts`:89-93 invalidates
  the library every `PERIODIC_MS = 60_000` regardless of whether anything changed or the device is
  online, and `:81-86` does the same on every foreground. An invalidated query *is* stale, which
  re-opens the path `staleTime: Infinity` otherwise closes. With `retry: 1` that is two failed
  attempts, and then `query.js`:522-534 sets `status: "error"` while spreading `...state`, so the
  good data is still there. **A user with the app open on a dropped connection loses their painted
  library within ~60 seconds and keeps losing it.** Not an edge case.
- **The plan is SMALLER than the entry implies, because TanStack Query already computes the
  distinction.** `queryObserver.js`:399-402 ships `isLoadingError = isError && !hasData` and
  `isRefetchError = isError && hasData`. So this is a precedence choice between two flags the
  observer already hands us — one function and four comments — not new state and not a new cache
  concept. `@tanstack/query-core` 5.107.1 in the tree.

**Two things a sign-off must not get wrong.**

- **The `LoadFailure` branch is RIGHT and must not be moved or deleted.** All four gates are
  deliberately ordered *before* their empty state, each with a comment recording the bug it
  prevents: "Nothing here yet" to someone with a full library (`index.tsx`:418-420), "Nothing looks
  unfinished" (`reconcile.tsx`:213-215), "you're all caught up!" (`recommend.tsx`:633-635), "Not
  found" (`AnimeRepository.ts`:85-87). A fix that relaxes the gate without preserving the
  no-data case re-introduces four separately-recorded bugs. **Criterion 2 is that all four comments
  stay true statements about the code.**
- **One hook feeds all four screens, and that is the hazard rather than the convenience.**
  `useSeries` and `useCatchUp` both pass the error straight through untouched, so one edit in
  `useLibrary` reaches `index.tsx`:421, `[id].tsx`:170, `recommend.tsx`:636 and `reconcile.tsx`:216
  at once. Nothing lets one of the four opt out today, which is what q1 (c) and q6 are about.

**Its sharpest edge case is q3, and it is the one place the recommendation fights a comment.** A
genuinely empty library is `data: []`, which the observer counts as `hasData` — so "keep the content"
keeps an *empty* library on screen through a failure, rendering "Nothing here yet", the exact
sentence two of those four comments exist to prevent. The recommended answer (uniform rule, no
exception) is the one that does that, and it is flagged in the PRD as needing finding 7 read first
rather than taken off the recommendation.

**`app/s/[slug].tsx`:222 is verified OUT of scope and must stay out** — a different query, excluded
from the persisted allowlist by `persistedQueries.ts`, belonging to a viewer with no account and so
with no stale copy to prefer. Strict precedence is correct there.

**Check `AJ`, and its second half needs confirming at sign-off.** Drop the network with a library on
screen, wait past two 60-second cycles, confirm the library is still there; then the no-data case
must still show `LoadFailure`. Whether that second observation is reachable by hand is q7 — a
signed-out start with no network may never run the library query at all. **Nothing in it may depend
on SQL or on a dev/staging database**, neither of which this repo has.


# Plan 71 — The failure that reads as an absence · **BUILT ENTIRE 2026-11-26, steps 1–6 in one sitting at the user's request ("continue w plan 71 the coding part"); `CHECK AC` is open and step 6 IS that check. `npx tsc --noEmit` clean, `npx jest` green at 1,403 across 96 suites, and the new test was mutation-checked three ways (the bare-truthiness branch, the swallow restored, a retry counter nothing depends on) with each mutation asserting its own application. TWO corrections the build produced, both recorded in code: `app/series/[id].tsx` is **LF**, not the CRLF finding 10 measured — the helper is right either way, which is why it was copied; and **`prd/57` finding 2 is wrong about `preview.tsx`:217/:328** — a failure could never reach those two sentences, before this plan or after it, because the only thing that opens that dialog is the blurb Pressable the failure replaces, so one of the four contexts is defensive rather than live (see `synopsisDialogBody`'s comment). Two smaller departures: `NO_SUMMARY_MESSAGE` stays in `SynopsisRepository.ts` as signed but is pinned by **source scan rather than import** — that file reaches `AsyncStorage` through `apiCache`, so a test cannot import it, which is half of finding 7's stated rationale; and `[id].tsx` keeps `synopsisBlock` under its own name with a new `synopsisSection` beside it, so plan 68's `announcedControls.test.ts` anchor needed no edit. SIGNED OFF 2026-11-23, the day it was written. All four asked came back as recommended — and the re-read then turned q3 from (a) into (c), FALSIFIED q6's settled check outright, added two files to the plan's own Scope, and found a web DOM hazard that decides where the retry control may sit. SIX steps, no migration, no deploy. Build it AFTER plan 69 — same file, and 69 changes the state shape this plan adds an outcome to. It shares `app/series/[id].tsx` with plan 70, in a different region of the file**

`prd/57` (deleted — see the citation key). Round thirty-eight's **other** candidate, written
in a parallel sitting to plan 70's on the user's instruction — the two round thirty-seven left.
**Drafted as `prd/56`/plan 70 and renumbered on landing**, the other sitting having committed those
numbers first.

**The defect:** `getEntryPreview` (`EntryImageRepository.ts`:21-31) converts every failure into
`{ imageUrl: null, synopsis: null }`, which is byte-identical to a successful fetch of a season MAL
has no synopsis for, and `EntryImageDialog.tsx`:78 renders that as **"No summary available for this
one."** — a sentence whose own comment at `:76-77` says it means a genuine absence. A 429, a timeout,
a revoked `MAL_CLIENT_ID` and an unreachable network all present as a confident fact about the show.

**The inherited entry was wrong about the size in both directions, and that is most of the plan:**

- **It is TWO repositories, not one, and FIVE render sites, not two files.**
  `SynopsisRepository.ts`:21-29 is the same swallow with two callers where `getEntryPreview` has one.
  Three sites print a false sentence (`EntryImageDialog.tsx`:78, `preview.tsx`:217 and :328, the last
  two being the layout registers); **two silently omit a section the show actually has**
  (`preview.tsx`:91's blurb, `[id].tsx`:382's synopsis block), making no claim but leaving the same
  wrong belief. q1 came back **(a)**, all five.
- **"A dead MAL link" is NOT a failure mode on this path.** `mal-anime-detail` calls `malGetPublic`,
  the **client-id** half of the proxy; it never reads `mal_accounts` and never sees a user token. What
  can fail: offline, and everything else — which `index.ts`:19-20 flattens into a **500** carrying
  developer text. 500 is the one status `isUserFacingEdgeStatus` excludes by design, so **the client
  can name exactly one failure class, offline, and must word the rest generically.** That is not a gap
  to close here: classifying MAL's statuses means the function words its own sentence at a deliberate
  status (plan 64's shape) and therefore a **deploy**, and it is out of scope.
- **The repo had already decided this class of question, three times in writing, and the fix is quoted
  by the code it fixes.** `LoadFailure.tsx`'s header is the whole argument ("three different screens
  telling the user their data was gone when the real answer was 'the network dropped'… one honest,
  retryable state rather than three cheerful lies"). `writeFailuresReported.test.ts`'s header states
  the contract both files break ("repositories re-throw by contract"). And
  `GeneratedCandidateRepository.ts` already separates `NOTICE_NO_MATCHES` from `NOTICE_UNAVAILABLE`
  on purpose, which is the authority for not classifying. Meanwhile
  **`SynopsisRepository.ts`:27 cites guardrail #5 in its own defence** — a guardrail whose second
  clause is "surface a retry", which none of the five sites does.
- **One claim in a test header is true of its regex and false of its English.**
  `writeFailuresReported.test.ts` says "`src/` holds no bare swallow today". Its `SWALLOW` pattern
  matches a discarded `.catch(…)`, of which `src/` has none — while `src/` holds **ten** `catch {`
  blocks, these two among them. Recorded so the next reader does not take that sentence as clearance.

## The sign-off, 2026-11-23 — **four asked, all as recommended, and the re-read then did four things to them**

q1 = **(a)** all five sites. q2 = **(a)** "Couldn't load this summary just now." q3 = **(a)** a compact
in-place "Try again". q4 = **(a)** unify the absence string. q5 (re-throw rather than a
discriminated union) and q6 (the check) were settled by verification — **and q6 did not survive.**
Full block at the foot of `prd/57`. **Five things a builder must carry:**

- **q1(a) read with q3(a) makes the answer q3(c): one shared `src/components/InlineLoadFailure.tsx`.**
  The five sites are **four** contexts (the two `preview.tsx` sentences are one dialog in two
  registers), and four hand-written copies of one state is the thing `LoadFailure`'s header objects
  to. **But the sites do not all look alike** — `preview.tsx`:412 styles the blurb
  `colors.heroMutedText` on a gradient hero where everything around it is `#fff`, so a component
  hard-coding `textMuted` would be near-invisible at exactly one of the four. The fix is a prop the
  repo already invented: `CoverImage`'s `placeholder`, whose header says the hero banners "tint their
  own". Same shape, same documentation.
- **`button` IS in react-native-web's role→element map, and this is the first time that hazard bites.**
  `propsToAccessibilityComponent.js`:14 maps `button: 'button'`, and both `preview.tsx`'s
  `SummaryBlurb` and `[id].tsx`'s synopsis block are `Pressable accessibilityRole="button"` — so each
  renders a real `<button>` on web, and a Paper `Button` inside either would be `<button>` in
  `<button>`, the one nesting React forbids. **So the failure line REPLACES each control; it is never
  rendered inside it.** Round thirty-seven's clearance of this hazard does **not** cover this — and it
  does not contradict it either: that clearance is "button-inside-button only, so it does not reach a
  Pressable **whose subtree holds no `<button>`**", and a Paper `Button` is one. Its own proviso is the
  thing being honoured here. The checkbox case it was written about stays clear, because `checkbox`
  is *absent* from that map and `button` is *present*.
- **The plan's own Scope was missing two files.** A third outcome cannot live in plan 69's shape as
  plan 69 lands it — `previewFor` returns `EntryPreview | null` and `null` already means "spinner" —
  so **`src/domain/entryPreview.ts` and `__tests__/entryPreview.test.ts` are in scope** and
  `previewFor` widens to a three-way result. **Plan 69 is not re-signed and not re-opened**: it lands
  as signed, and this plan widens what it landed and says so in the commit. The alternative (a second
  state beside the held preview) re-creates the two-parallel-states shape plan 69 exists to collapse.
- **q6 IS FALSIFIED: offline reaches NONE of the five sites.** `useLibrary` returns `error:
  query.error` (`AnimeRepository.ts`:73) and `[id].tsx`:170-179 replaces **the whole screen** with
  `LoadFailure` whenever that is truthy — so a persisted library paints (plan 19 step 3) and is then
  thrown away seconds later when the background refetch fails, before a title can be tapped. The
  preview screen is reachable only through Discover, which needs the network at all. **The
  replacement, asked and answered: a one-line `throw` added to `getAnimeDetailCached` by hand**, all
  five sites looked at, "Try again" pressed, then `git checkout src/repositories/apiCache.ts` and one
  site confirmed to recover. Same move as plan 63's deleted row and plan 64's invalid
  `MAL_CLIENT_ID` — **manufacture the precondition rather than wait for the world.** It becomes
  **CHECK AC** when built. **The line must not be committed.**
- **Two retry triggers have to be added, which q3 did not price.** The dialog's retry is plan 69's
  held object being cleared, free; the two screen sites fetch in a `useEffect` keyed on a MAL id
  (`[id].tsx`:134-142, `preview.tsx`:74-84) and need a dependency that changes, so **one `attempt`
  counter per screen**. And **`NO_SUMMARY_MESSAGE` lands in `SynopsisRepository.ts`** — the
  precedent is `errorMessage.ts`:66's `MAL_LINK_LOST_MESSAGE`, a user-facing constant exported from
  `src/repositories/` so a test can pin it. That placement is the one thing nobody was asked about.

**The steps as signed off — six.** (1) `InlineLoadFailure.tsx` with the hero colour override.
(2) Both repositories re-throw, `NO_SUMMARY_MESSAGE` exported. (3) `previewFor` widens, its test
extended to the failed case. (4) `EntryImageDialog.tsx` — the failure outcome, the q2 sentence through
`userFacingMessage`, a retry that clears the held failure so it can never be re-served. (5) `[id].tsx`
and `preview.tsx` — real handlers, an `attempt` counter each, the failure line *replacing* each
`Pressable`, all three absence sentences reading one string. (6) One new test, comment-stripped with
`announcedControls.test.ts`'s whole-string helper (plan 68's finding — and **`[id].tsx` is CRLF**),
plus CHECK AC.

**A candidate left for round thirty-nine, found by the falsified check and deliberately not fixed
here: a persisted library that painted correctly is thrown away for a `LoadFailure` the moment a
background refetch fails.** `useLibrary` surfaces `query.error` with no regard for whether
`query.data` exists, so every screen gated on it — `[id].tsx`:170, `index.tsx`:419,
`recommend.tsx`:632, `reconcile.tsx`:220 — replaces real, freshly painted content with "Couldn't load
your library." That is arguably the opposite of what plan 19 step 3 was for, and it is what makes
this plan's check impossible to run offline. Wider blast radius than anything here.

# Plan 70 — The props that stop at the allowlist · **BUILT ENTIRE 2026-11-26, steps 1–7 in one sitting at the user's request ("continue w plan 70 the coding part"); step 0 had landed 2026-11-23. `CHECK AB` is open and step 7 IS that check. `npx tsc --noEmit` clean, `npx jest` green at 1,432 across 97 suites, and the six mutation checks the test's header claims were all run, each asserting its own application — one of them twice, the first attempt having tried to revert an empty string (14,862 matches for `''`), which is plan 68's lesson arriving in a new shape. 🚩 **ONE SIGNED PREMISE IS FALSE, and it is the one q2 was asked about: writing an untyped `aria-*` attribute costs NOTHING — no cast, no `.d.ts`.** **TypeScript does not type-check a JSX attribute whose name contains a hyphen**, probed on a `Pressable` 2026-11-26: `zzz-nonsense={x}` compiles clean while `zzzNonsense={x}` is a TS2322. So q2's choice between "one small typed helper" and "the repo's first `.d.ts`" was a choice between two things neither of which was required, and `src/a11y/webAria.ts` **holds no cast** — its header says so and says not to add one. **The module still earns its place, on step 0's ground rather than the sign-off's:** two of its three rules omit the attribute when false, which inline is `{selected || undefined}` — a fragment that looks like a mistake and carries no citation. And the hyphen finding is a **hazard**: `aria-presed={x}` compiles, RNW drops it silently, nothing complains — the same failure mode as the twelve props themselves, so each attribute name now appears exactly once, in that module. 🧹 **THE `prd/54` DELETION THIS PLAN OWED IS NOT DONE, deliberately, and it goes back to the user:** the 🧹 note below says deletable once plans 69 and 70 both land (both now have), while line 497 says "`prd/54` is kept all the same: **five source files cite it by path**" — and they still do (`new-shows.tsx`, `reconcile.tsx`, `preview.tsx`, `[id].tsx` ×2). Deleting it means re-pointing five source comments, which is the blanket-substitution move that broke thirteen pointers last time. **Not a judgment call for a session.** One departure worth naming: `index.tsx`'s tab goes through `webAria({ selected: active })` rather than writing the typed `aria-selected` inline, because step 0's re-answer made it emit only when true and that rule belongs in one place. SIGNED OFF 2026-11-23, the day it was written. All four questions went to the user and all four came back as recommended — and the re-read FALSIFIED THE PRD'S OWN FINDING 6 TWICE, which inverted what the hardest site's problem is. SEVEN steps, up from six: the answers bought one new module, `src/a11y/webAria.ts`. **Then an ADDENDUM the same day added STEP 0 — a cited ARIA reading — so it is EIGHT steps, and step 0 is a GATE on q2 and q3. 🚨 STEP 0 LANDED 2026-11-23 AND THE GATE FIRED: six of its nine claims needed correcting, two of them in a way that decides an emitted value, so q2 and q3 were RE-OPENED AND RE-ANSWERED the same day. **STEPS 1–7 ARE UNBLOCKED**, with `selected` emitted only when true and `webAria`'s rules now THREE rather than two asymmetric. See "Step 0 landed" below.** Ten files, no migration, no deploy, nothing blocked on anyone. Shares no file with any other unbuilt plan, but it rebases on plan 68's test file**

> 🧹 **`prd/54` (plan 68's) WAS DELETED 2026-11-26, at the user's instruction and after this plan landed** — the condition (this plan and plan 69 both landed) was met. It resolves with `git show bd24110:prd/54-the-twins-that-carry-no-label.md`. The eight standing-record citations were re-pointed first, and both verification greps were run clean.

`prd/56-the-props-that-stop-at-the-allowlist.md`. Round thirty-eight's candidate, **picked by the
user from the two round thirty-seven left** — the widened one: seven `accessibilityState` sites plus
the five `accessibilityHint` sites the hint half was added for at plan 68's sign-off. Twelve props
across nine files, all dead on web, none of them dead on native.

**The entry survives verification and four of its claims do not. Three corrections and one addition,
and between them they are the plan:**

- **The one hazard the entry told a round to read first is FALSE.** It says `AppChip` and
  `AddSeriesDialog` "route through Paper components whose own prop forwarding has not been read, so
  the count of genuinely-dead sites may be smaller than eight." Both carry the prop on a **plain
  `react-native` `Pressable`** — `AppChip` *replaced* Paper's `Chip` (its own comment says so in the
  past tense) and `AddSeriesDialog`'s Paper `RadioButton` is presentational *inside* the row. So all
  seven are reached by one mechanism, the count is **seven and not fewer**, and **no Paper reading is
  owed**.
- **`AppChip`'s `disabled` key is redundant rather than dead, on both platforms, so it is deleted
  with nothing put back.** RNW's `Pressable` emits `aria-disabled` from its own `disabled` prop
  (`dist/exports/Pressable/index.js`:125) and RN's merges `disabled` into `accessibilityState` *with
  precedence* (`Pressable.js`:235-236) — and `AppChip`:128 passes `disabled` to that same
  `Pressable`. One of the twelve needs no translation at all.
- **THE CONSTRAINT THE ENTRY DOES NOT CONTAIN, and it is why this is six steps and not one sweep:
  React Native types exactly FIVE `aria-*` state props** — `busy`, `checked`, `disabled`, `expanded`,
  `selected` (`ViewAccessibility.d.ts`). `aria-pressed`, `aria-current` and `aria-describedby` are all
  **forwarded by react-native-web and declared by neither**, and the repo has **zero `.d.ts` files of
  its own** under `strict`. So the three attributes a web developer reaches for first cost a cast or
  the repo's first ambient type file. **Six of the seven state sites are a typed, valid one-line
  substitution. Two are not** — `WebSidebar`'s `role="link"` (where `aria-selected` is *invalid*, and
  `aria-current` is right and untyped) and `AppChip`, whose role is a prop that **eight of its ten
  callers omit**, leaving a focusable `div` with no role, on which no ARIA state attribute is valid at
  all. Those two are q2 and q3.
- **A THIRD dead family, found in passing, measured, and deliberately left out.**
  `accessibilityElementsHidden` and `importantForAccessibility` are absent from the same allowlist, so
  the repo's two attempts to hide a subtree do nothing on web (`ProgressMeter.tsx`:75-76 and the NEW
  badge at `index.tsx`:1058). **The harm was measured rather than assumed and it is small:** the
  meter's hidden subtree contains **no `Text` at all**, so there is nothing to announce, and the
  badge's row already carries "New season available" in its own label. Recorded so no round
  re-derives it; **out of scope** because it is a different fix (hiding, not stating) and would put a
  third convention into a plan already carrying two.

**Two more findings worth carrying out of the sitting:**

- **`AddSeriesDialog` announces two radios per row and neither carries state.** Paper's
  `RadioButtonAndroid.js`:87-88 renders its own `accessibilityRole: "radio"` plus a dropped
  `accessibilityState`, inside our own `role="radio"` row. Giving the outer row a correct
  `aria-checked` makes the inner duplicate **more** conspicuous, not less — hence the one wrapped
  `aria-hidden` `View` the PRD's edge case 4 contemplates, and nothing wider.
- **No `tablist` and no `radiogroup` exists anywhere in the repo**, so the two `role="tab"` and two
  `role="radio"` sites all sit without the container role ARIA expects. **It blocks nothing here** —
  `aria-selected` on a tab and `aria-checked` on a radio are valid whatever the parent is — and it is
  **round thirty-nine's candidate**, not a gap in this plan.

**The hint half has a settled precedent four days old and a real cost in extending it.**
`preview.tsx`:367-371 already puts its action clause in the **label** for exactly this reason, and
`announcedControls.test.ts` pins that with a negative assertion. But a hint is announced late and
optionally where a label is the **name** read on every focus: `preview.tsx` appended three words, and
the Library's two rows would append **ten** ("Opens the series. Long press to remove it from your
library.") onto a name that already carries title, status, progress and sometimes "New season
available", on the row a user arrows past fifty times. **So q4 recommends a shortened clause and
lists the four exact strings for sign-off**, rather than folding the hints verbatim.

**What the four questions are, and why only one is a confirmation:** q1 is scope (both halves, or the
state half alone — recommended both, on plan 68's own q1(b) reasoning that half-fixing a convention
creates the inconsistency the plan exists to close). q2 and q3 each have **no typed-and-valid answer
available**, which is the unusual part: both recommendations fall back to folding the state into the
**label**, and the PRD says out loud why plan 68's rejection of a state-dependent name does **not**
reach them — that objection turned on the state being carried elsewhere, and here nothing else can
carry it. q4 is the wording.

## What the sign-off changed, 2026-11-23 — **the PRD was wrong about its own hardest site, and the correction made the fix bigger rather than smaller**

**Finding 6 was falsified twice.** It said `AppChip` has ten call sites, that eight pass no role, and
that those eight "render a focusable `div` with no role, on which no ARIA state attribute is valid at
all." **There are eleven call sites, and `AppChip.tsx`:82 defaults `accessibilityRole` to
`'button'`** — so **no site is roleless**, every chip renders a real `<button>` (`button` IS in
RNW's `roleComponents`), and the problem is not "no role to attach a state to" but **a role that
forbids both typed attributes**: a button's state attribute is `aria-pressed`, and nine of the eleven
chips pass a meaningful `selected`.

**THE LESSON, which outlives the plan: a prop's value at a call site is not its value at the
element.** The roleless claim was derived by grepping the eleven callers and never reading the
component's own default. Finding 2 of the same PRD — the one that *corrected* the pool entry — was
produced by the opposite discipline, reading what the element actually is. **Same sitting, both
disciplines, and only one of them was right.**

**And the deeper finding, which forces a documented exception to this plan's own Constraint 2:
`aria-pressed` and `aria-current` are WEB-ONLY, not merely untyped.** A grep across all of
`node_modules/react-native/Libraries/`, `types/` and `types_generated/` returns **nothing** for
either — no declaration *and no runtime handling*; RN merges exactly five `aria-*` keys into
`accessibilityState` and these are not among them. So **"one form both platforms read" does not
exist at a toggle button**, and `AppChip` becomes a deliberate two-prop site instead of pretending
otherwise.

**The four answers, all as recommended:** both halves in scope (12 sites); the untyped attributes
reached through **one small typed helper** holding a single visible cast rather than the repo's first
`.d.ts`; `AppChip` branching three ways with its native `accessibilityState` **kept**; and the four
shortened hint clauses.

**Two things fell out that were not decisions.** `AppChip`'s `selected = false` default has to go —
`preview.tsx`:195 and :285 pass no `selected` at all (they are one-shot adds, not toggles) and the
default would make them announce `aria-pressed="false"`, so the PRD's edge case 2 became a step. And
`WebSidebar`'s `accessibilityState` is **deleted** rather than kept, because `useWebLayout.ts`:15-17
gates that component on `Platform.OS === 'web'` — it never renders on native, so there is no native
half to preserve.

## Steps as signed off — **seven**

1. **`src/a11y/webAria.ts`** + `__tests__/webAria.test.ts`. The module holds the one cast and two
   **asymmetric** rules: `pressed: false` **is** emitted (a toggle that is off announces "not
   pressed"), `currentPage: false` is **not** (`aria-current="false"` is legal noise). The three
   expected figures are derived from those rules on paper, before the function exists.
2. **The six typed-and-valid substitutions** — `SquareCheckbox.tsx`:44, `EntryRow.tsx`:148,
   `app/series/[id].tsx`:893 and :1006, `AddSeriesDialog.tsx`:334 → `aria-checked`;
   `app/(tabs)/index.tsx`:1164 → `aria-selected`. Plan-68-form comment at each.
3. **`AppChip`** — `button` → `webAria({ pressed: selected })`, `tab` → `aria-selected`, `radio` →
   `aria-checked`; `accessibilityState` **kept and reduced** to `{ selected, checked: selected }` as
   the nine button chips' only native channel; `disabled` deleted; `selected`'s default dropped; the
   role→attribute table in the component header where its eleven callers will read it.
4. **`WebSidebar`**:88 — `webAria({ currentPage: active })`, `accessibilityState` **deleted**, the
   web-only warrant in the comment.
5. **The hint half** — five labels: "long press to remove" at `index.tsx`:1041 and :1113 (character
   for character), "shows its seasons and films" at `reconcile.tsx`:378, "adds it to your library"
   at `PosterTile.tsx`:32, "opens the list" at `ReconcileBanner.tsx`:51. **Two are not a one-line
   append** — `PosterTile`:31 is a ternary template and `ReconcileBanner`:50 a pluralised template
   literal, and both become array-joins.
6. **`__tests__/announcedControls.test.ts` extended, and its header rewritten** — conventions 2 and
   3 in that header currently describe these twelve sites as untouched and as round thirty-eight's
   candidate, and both end here. **It must also record `AppChip`'s surviving `accessibilityState` as
   deliberate**, or the next reader deletes the nine chips' native announcement. Comments stripped
   before every assertion, `[^\r\n]*` not `.*$`, and every mutation check asserting that its own
   mutation applied — the three lessons plan 68 paid for.
7. **CHECK AB** — web, in DevTools, read off the element rather than seen, as CHECK AA's four
   clauses are. No visual change is expected anywhere, in either register or appearance, and that is
   itself a clause.


## The addendum, 2026-11-23 — **STEP 0: the ARIA facts get a citation, and the second sitting's own reading of finding 6 was the wrong one**

**Two sittings signed this PRD, which needs saying plainly.** Round thirty-eight's second sitting was
asked to sign plan 70 off without knowing the first was already doing it. It re-verified the PRD from
scratch, asked the user the same four questions, and got the same four recommendations — **and it got
finding 6 wrong in the opposite direction**: it measured the eleven call sites and the nine that omit
`accessibilityRole`, and concluded "nine roleless chips" **without reading `AppChip.tsx`:82's
`accessibilityRole = 'button'` default**. The signed block above is right, and its own sentence is the
lesson: **a prop's value at a call site is not its value at the element.** The block above is the
record for q1–q4 and **nothing in it is re-opened.**

**What the second sitting did produce is a fifth question and a step 0.** The *typing* and
*forwarding* halves of this plan are all cited to primary sources inside the repo's own
`node_modules` — `ViewAccessibility.d.ts`, `forwardedProps`, `Pressable.js`'s five-key merge,
`roleComponents` — **and those are not in question.** What was asserted rather than cited is the
**ARIA specification's own** role→attribute support: `aria-pressed` for a toggle button,
`aria-checked` for `checkbox`/`radio`, `aria-selected` for `option`/`tab`/`row`, and
`aria-current="false"` as legal-but-noise. Every row of finding 5's table, the whole of q3's
three-way branch and both asymmetric rules in the sign-off's §3 rest on it; `docs/research/` holds
ten readings and **none is about ARIA**; and **`tsc` cannot catch a wrong attribute** (Constraint 7),
because RNW drops an unknown one silently — the same failure mode as the twelve props themselves.

**Asked and answered 2026-11-23:** step 0 is **`docs/research/aria-state-attributes.md`**, written
with the `research` skill off the **W3C ARIA specification**, primary source only, indexed in
`docs/research/README.md` in the same sitting. **It is a gate, not a formality:** if it contradicts
the table, **q2 and q3 re-open before any code**, and so do §3's two rules. If it confirms it, every
later step cites the file instead of re-deriving it. The repo's first plan step that is a reading
rather than an edit.

**And the check letter, because both sittings allocated AB:** plan 70 keeps **CHECK AB**, having been
committed first; plan 71's is corrected to **CHECK AC**.

## Step 0 landed 2026-11-23 — **the gate FIRED. `docs/research/aria-state-attributes.md` corrects or qualifies SIX of the nine claims, so q2 and q3 ARE RE-OPENED and §3's two rules need restating before any code**

The reading exists: [`docs/research/aria-state-attributes.md`](docs/research/aria-state-attributes.md),
written off the **W3C ARIA 1.2 Recommendation** (`REC-wai-aria-1.2-20230606`, read 2026-11-23),
indexed in `docs/research/README.md` the same sitting. ARIA 1.3 was consulted on four points and
**labelled non-normative throughout — do not cite it in a source comment.** **Every conclusion the
plan drew survives. Three of the reasons it gave do not, and two of the claims were wrong in a way
that decides what value the code emits.** Cite the file, not this summary.

**What the plan got right and may now cite:** `button` takes `aria-pressed`; `checkbox`/`radio` take
`aria-checked`; `option`/`tab`/`row` take `aria-selected` (and so, by inheritance, do `gridcell`,
`columnheader`, `rowheader` and `treeitem` — seven, not three); `link` takes neither, and
`aria-current` is the attribute for "this is the current page" with `page` the right token;
`aria-current` is **the only one of the four that is global**, so it is the only one valid on a role
that does not list it.

**The three wrong reasons, each of which appears in this plan's own text above:**

1. **"The role *forbids* both typed attributes" is the wrong word, and ARIA has a term of art that
   makes it wrong.** "Prohibited States and Properties" is a named characteristic (§5.2.5) and across
   the whole of ARIA 1.2 it is used for **nothing but naming attributes** — eleven roles carry it,
   every one listing `aria-label`/`aria-labelledby`. **No role prohibits `aria-checked`,
   `aria-selected` or `aria-pressed`.** What actually bars `aria-checked` on a `button` is **§8.6**:
   authors MUST only use non-global states on a role supporting them, **and user agents MUST ignore**
   them otherwise. So it is an author-conformance violation *and* a no-op. **Cite §8.6, never §5.2.5.**
2. **"`aria-pressed: false` is meaningful" is true, but not because `pressed` is special.**
   `aria-checked`'s own values table gives `false` the **identical** sentence ("supports being checked
   but is not currently checked"). What is actually distinctive is narrower: **`button` carries no
   *Implicit Value for Role***, so absence really does resolve to `undefined`.
3. **`aria-current="false"` being "legal noise" is NOT something ARIA 1.2 states.** Its
   MUST-NOT-expose sentence is conditioned on "not present or … an empty string or undefined", and
   an **authored** `false` is not named; §6.7's table even gives it a meaning. **Legal: settled.
   Equivalent to absent: not settled** — that belongs to Core-AAM 1.2, which the reading did not
   fetch. The rule (do not emit it) can stand as a choice; its stated justification cannot.

**The two that decide an emitted value — this is why q2 and q3 re-open:**

4. **`aria-selected="false"` adds nothing on `option` or `tab`.** Both carry
   `Implicit Value for Role: Default for aria-selected is false`, so absence **already means false**
   there. **`row` has no implicit value**, so on a row an explicit `false` is load-bearing and absence
   means "not selectable". The one surviving reason to emit it on a tab is §6.7's: explicit
   assignment suppresses the user agent's selection-follows-focus guess. **The plan's asymmetric-rule
   design was built on `pressed` vs `currentPage`; `selected` turns out to need a rule of its own,
   and neither q2 nor q3 was asked with that in front of it.**
5. **`aria-checked` is *Required*, not *Supported*, on `checkbox` and `radio`** (and `aria-selected`
   is Required on `option`), which carries §5.2.2's "MUST provide a non-empty value". So at those
   sites the attribute is **not optional at all** — a rule that may never omit it, where the plan
   treated all five substitutions as one shape.

**And one finding the gate did not ask for, which is not plan 70's to fix.** **`tablist` appears
nowhere in `app/` or `src/`** — verified 2026-11-23 by grep over both trees — while **two sites
declare `accessibilityRole="tab"`**: `app/(tabs)/index.tsx`:1163 (a plain `Pressable`, and step 2's
`aria-selected` site) and `app/(tabs)/recommend.tsx`:757 (an `AppChip`, the Catch-up kind tabs check
R was about). `tab` carries a **MUST-level Required Context Role** — "Authors MUST ensure elements
with role tab are contained in, or owned by, an element with the role tablist" — so **both sites are
non-conformant today, independently of any attribute**, and step 2 would be adding an attribute to a
role that should not be there unaccompanied. `radio` by contrast has **no** Required Context Role
(`radiogroup` is a SHOULD in prose), so `app/series/[id].tsx`:580 is clear. **This is a candidate,
not a step**: fixing it means either wrapping both sites in a `tablist` or dropping the role, and
that is a decision with a user-visible announcement change in it.

**Q2 AND Q3 WERE RE-ANSWERED THE SAME DAY, so step 0 is done and steps 1–7 are UNBLOCKED.** Both
answers are the user's and both are in `prd/56`'s own `## STEP 0 RAN` block, which is the record:

- **`selected` is emitted ONLY WHEN TRUE**, omitted when false, because `option` and `tab` already
  default to false. **Taken over the recommendation**, which was to emit it symmetrically with
  `pressed`. **The cost is recorded rather than waived: on `role="row"` absence means *not
  selectable*, so a true-only rule cannot express "selectable but not selected" there.** No site in
  this repo uses `role="row"` today (verified 2026-11-23) — that is what makes the answer safe now,
  and **if a `row` ever takes this prop the rule is wrong and must change with it.** `webAria.ts`'s
  comment and `__tests__/webAria.test.ts` carry that sentence; that is step 1's job.
- **The tablist finding is logged as a round 39 candidate and step 2 proceeds as signed** — all
  twelve props, `index.tsx`:1163 included. Fixing the context changes what a screen reader
  announces, so it gets its own PRD and check rather than riding this plan's.

**So `webAria`'s rules are THREE, and the asymmetry is not where the sign-off put it:** `pressed`
**emits false**, `selected` does **not** (implicit default), `currentPage` does **not** (a choice,
not a spec fact). **`pressed` is the odd one out, not `currentPage`** — step 1's module comment and
its three paper-derived figures follow this, not the sign-off's "two asymmetric rules". And **step 2
is no longer one shape**: `aria-checked` is *Required* on `checkbox`/`radio`, so a rule may never
omit it there, where `aria-selected` on a tab is omitted when false. **Nothing re-opens q1 or q4.**

# Plan 69 — The cover from the entry before · **BUILT ENTIRE 2026-11-26, steps 1–3 in one sitting; check `AT` is open and step 4 IS that check. SIGNED OFF 2026-11-23, the day after it was written. Two of the six went to the user, both as recommended — and reading the two answers together SETTLED q2 outright, so it is no longer a decision, and CHANGED what step 1's function returns. FOUR steps, one new domain module plus one component and a test, no migration, no deploy, nothing blocked on anyone. **It shared no file with any other unbuilt plan when it was signed; plan 71 then landed on `EntryImageDialog.tsx` and `src/domain/entryPreview.ts` behind it, and is ordered AFTER this one for that reason — plan 69 is not re-signed and not re-opened**

> 🧹 **`prd/54` (plan 68's) WAS DELETED 2026-11-26** — the condition (this plan and plan 70 both landed) was met. It resolves with `git show bd24110:prd/54-the-twins-that-carry-no-label.md`; this file's own citation of it was re-pointed in the same commit.

> ## Steps 1–3 landed 2026-11-26 — one tagged object, and thirteen mutants across two files
>
> **`src/domain/entryPreview.ts` is ~25 lines of code under a long comment**, and `previewFor(held,
> entry)` returns the preview rather than a boolean exactly as the sign-off settled. The case that
> carries the design is Edge case four: **a preview that resolved for this entry with both fields
> empty is non-null**, because the dialog must tell "MAL has no synopsis for this season" from
> "nothing fetched yet" — the distinction a pair of nullable fields could not make.
>
> **The component now holds one object and derives everything else.** The clearing is gone, not
> moved: there is nothing to clear in time once A's data is not data *for* B. `const requestedMalId
> = entry.malId` is the line the fix rests on, and the test asserts the resolve callback **does not
> mention `entry` at all** — reading the id back from props there would check A's data against
> whatever is open by then and approve it. `cancelled` stays with its comment rewritten to the new
> reason (an unmounted tree, not correctness), without which the next reader is right to delete it.
>
> **Step 3 is not optional and the PRD said so: no test in this repo imports a component**, so
> without the source-text half, step 1 is a function nobody calls. It reads the component **with
> comments stripped**, since every claim it makes is also stated at length in a comment beside the
> code it describes.
>
> **Thirteen mutants, all killed.** Six on `previewFor`: identity check dropped (2 failures),
> compared by object reference (3), inequality inverted (4), an empty resolved preview treated as
> nothing held (1), a closed dialog still returning the held preview (1), returning a copy rather
> than the held object (3). Seven on the component: the id read back from props at resolve time,
> the cover branch reverted to a truthiness test on `held`, the synopsis drawn unconditionally, a
> `loading` flag reintroduced, `cancelled` deleted, the two Dialog children merged into a fragment,
> and `previewFor` not called at all (1 failure each).
>
> **95 suites / 1372 tests.** `tsc` clean. **Nothing out of scope was absorbed:** `:78`'s sentence
> is still the wrong one after a *caught* failure, because `getEntryPreview` returns
> `{ null, null }` for that too — round thirty-eight's candidate, and q5 said leave the wording.
>
> 🧹 **The `prd/54` deletion is DONE — 2026-11-26, at the user's instruction, once plan 70 had
> landed and met the other half of the condition.** It resolves with
> `git show bd24110:prd/54-the-twins-that-carry-no-label.md`.

`prd/55` (deleted — see the citation key). The second of round thirty-seven's two inherited
candidates, left by round thirty-six when the user chose the share page's index keys over it.

**The entry was right about the mechanism and understated the defect twice**, which is the whole
reason this needed a PRD rather than a one-line fix:

- **The stale paint carries the previous entry's *summary paragraph*, not just its cover.** `:74-80`
  renders the summary whenever `!loading`, so the first paint of entry B is B's title over **A's cover
  and A's prose**. A wrong paragraph under a right title does not look like a loading artefact; it
  looks like the app's answer.
- **The same ordering paints a second wrong answer on the first open after mount** — `imageUrl` at its
  initial `null` and `loading` at its initial `false` mean `:78` prints "No summary available for this
  one.", the app's wording for a genuine MAL absence, about an entry it has not fetched yet. **This is
  the finding that decides the fix shape:** `useLayoutEffect` and clear-on-dismiss both fix the first
  defect and leave this one untouched, which is why the PRD recommends making the held data carry its
  own `malId` instead.

**Two things verified so they are not re-checked:** `getEntryPreview` catches internally
(`EntryImageRepository.ts`:21-31), so the bare `.then()` is safe and `loading` can never stick true —
round thirty-six's sweep was right; and the `[entry]` dependency does **not** re-fire on a library
refetch, because the screen holds the captured object and nothing re-sets it (the concern plan 65
made worth checking).

**One instance is mounted per screen and never unmounts between opens** — the four call sites are two
mutually exclusive register pairs (`[id].tsx`:437 vs :586) — and that is what makes the staleness
possible at all. A fix must not change it: the mount is also what gives Paper's `Dialog` its exit
animation.

**The honest difficulty is that the defect is near-invisible** (Paper animates the dialog in over the
stale frame, and re-opening the *same* entry shows stale content that is correct). So the check is
two-part and the test is the stronger evidence — the PRD says so rather than pretending otherwise.

**Steps, provisional until sign-off:**

1. The identity decision in whatever home q4 picks, with its unit test — four cases, expected values
   derived from the PRD's Edge cases and not from what the implementation returns.
2. `EntryImageDialog.tsx` — one state object replacing three, the effect storing `{ malId, imageUrl,
   synopsis }` together, both render branches reading `ready`. The `cancelled` flag stays; `:49-54`'s
   separately guarded children stay (Paper clones children to inject a style, and a Fragment there
   already cost a console error once).
3. The source-text assertion that the component actually calls step 1's function — no test in this
   repo imports a component, so without this the suite would prove a function nobody calls.
4. The user's check: a different season's popup after a first one, then a cold reload and one popup,
   watching for carry-over and for "No summary available for this one" appearing before a cover.

**Out of scope and deliberately not folded in:** a failed fetch reading as "no summary" — same file's
repository, round thirty-eight's candidate, and wording it needs the user.

## The sign-off, 2026-11-23 — **two asked, both as recommended; one question collapsed and one signature changed**

q1 = **(a)**, the held data carries its own `malId` and "loading" is derived. q4 = **(a)**, a small
pure function in `src/domain/`. Full block at the foot of `prd/55`.

- **q2 stopped being a question.** It asked whether re-opening the same entry should re-fetch or paint
  what is held. With data keyed by `malId`, re-opening entry A finds `held.malId === entry.malId` and
  is **ready by construction** — there is no state from which the component could choose to re-fetch
  without being handed a second mechanism to do it. Its recommended answer falls out of q1 for free.
  **Do not build a re-fetch path to satisfy it.**
- **The function returns the preview, not a boolean** — `previewFor(held, entry): EntryPreview | null`.
  The PRD's own objection to q4(a) was that the module would be thin, and it would have been, had it
  answered a fact about the data rather than handing over the data itself. `null` covers all three of
  nothing held, held for another entry, and held-but-cancelled, and a non-null result is exactly what
  both render branches need — so there is no second `ready` boolean beside it.
- **The "too thin for a module" worry is answered by the repo's own grain:** `src/domain/` holds 33
  single-purpose modules and its smallest are `title.ts` at **21 lines** and `seriesShape.ts` at
  **31**. A ~30-line `entryPreview.ts` is nothing new. Recorded so review does not re-raise it.
- **The stored `malId` must be the REQUESTED one, captured in the effect's closure** — never read at
  resolve time from current props or a ref, or the check validates A's data against B's id and
  approves it, which is the original defect with extra steps. One line, and the line the fix rests on.
- **`cancelled` changes meaning and keeps its flag.** A late write is now harmless either way (wrong
  entry fails the check, right entry is the right data), so it guards only `setState` on an unmounted
  tree. It stays **and its comment must say the new reason**, or the next reader is correct to delete
  it as redundant.
- **This plan still does not fix the defect next door.** `:78`'s sentence becomes reachable only for a
  resolved preview of *this* entry with no synopsis — structurally honest about *whose* data it is,
  and still the wrong sentence after a caught failure, because `getEntryPreview` returns
  `{ null, null }` for that too. Round thirty-eight's candidate, not absorbed here.

# Plan 66 — The sweep with no budget and no isolation · **STEP 5 BUILT 2026-11-26 AND ITS CHECK `AY` PASSED THE SAME DAY — the documents step, and the LAST thing in this plan that could be built from this machine. So FOUR of this plan's five steps are done and all three of its runnable checks are either passed (`AY`) or handed over (`AU`, `AV`); what remains is steps 1 and 4, both SQL-editor reads. `SPECS.md` §6 gained two bullets (the isolation + the 120 s budget; the log lines and what they may not name) and three amendments to the "Check for new seasons" bullet (the 429 clause widened to "a 429 or the spent budget", the stopped-early sentence, and `accountsFailed` never said aloud). Check `AY` — a read, the cheapest in the repo. **One thing was deliberately NOT written: §6's first bullet still says the sweep IS scheduled, with no caveat** — correcting what `20260808000000` implies is step 4, which waits on step 1. **SO WHAT IS LEFT OF PLAN 66 IS STEPS 1 AND 4, BOTH SQL-EDITOR READS THE USER CANNOT RUN, AND THAT QUESTION IS STILL OPEN.** Previously: **STEPS 2 AND 3 BOTH BUILT 2026-11-26, IN ONE SITTING — so ALL OF THIS PLAN’S CODE IS DONE and steps 1, 4 and 5 are reads. Step 3 is the budget: two constants, both 120 s, an absolute per-run deadline checked between series, and a THIRD outcome sentence the PRD did not anticipate needing — check `AV`, which is runnable (edit a constant, deploy, press, revert). Previously: **STEP 2 BUILT 2026-11-26 — isolation at both levels, the ordered account read, `accountsFailed`, and the per-run summary log. Check `AU` is open and is NOT the check this step signed off: that one needs the SQL editor, which this project has established the user cannot use, so `AU` is the runnable half (deploy, press, the sentence is unchanged) with the shortfall named. **STEPS 1 AND 4 ARE BOTH SQL-EDITOR READS and go back to the user before this plan can close.** Step 3 (the budget) is next and needs nothing from anyone. · SIGNED OFF 2026-11-21, the day it was written. Two of the eight went to the user, both as recommended — and the re-read corrected one of the PRD's OWN recommended numbers (240 s → 120 s), found the plan has NO migration at all, and turned q1 from a blocker into step 1. FIVE steps, and step 1's only output is a fact the user reads. Build steps 2+ AFTER plans 63 and 64 — same function, both change what step 2 rebases on**

`prd/52-the-sweep-with-no-budget-and-no-isolation.md`. The **last candidate in the pool**, carried by
three rounds: found by round thirty-two while writing `prd/49`, left by thirty-three, left again by
thirty-four on the ground that its file was about to be rebased twice — and both rebases are now
signed. Written with no alternative offered, because there was none.

**The entry was right about all four parts and wrong twice about what follows from them:**

- **No split was needed.** The entry said to expect one, on the ground that part of the cluster was
  "blocked on the user". But that part is a **user-run check**, which is how every step in this file
  ends — so the four parts stayed in one PRD and the only thing genuinely blocked is one read that
  decides the step list.
- **The 150 s idle timeout is the wrong ceiling for the cron.** It binds the **button** (504, empty
  body, user-visible). It is **irrelevant to the scheduled run**, because `pg_net` discards the
  response and `docs/research/supabase-edge-function-limits.md` already establishes that the function
  keeps running after its caller is told it failed. So **the unset `net.http_post` timeout is an
  observability defect, not a termination one** — what is lost is any record of the runs worth
  looking at, not the run itself. **Do not build a budget on a vendor number:** the wall clock is a
  recorded vendor self-contradiction (400 s plan-split *and* flat 400 s *and* "the max execution time
  is 150s"), so the budget is a value this repo states for its own reasons.

**The finding that reframes the plan, and it is q1.** `20260808000000_monthly_sync_cron.sql`:21-24
still posts to `https://YOUR-PROJECT-REF.supabase.co/…` with `Bearer YOUR-ANON-KEY` and
`x-cron-secret: YOUR-CRON-SECRET`. That host does not resolve, and that secret cannot equal
`CRON_SECRET`, so `isCronCall` (`index.ts`:153-156) would return false and the request would fall
through to `getRequestUserId` and **401**. The live row was created by this file. **So either someone
hand-edited it, or the monthly sweep has never fired in its life** — and plan 63 already found that
the sweep's *write* has never succeeded, so a placeholder row would make this **two consecutive
rounds finding two independent reasons the monthly sync has never worked end to end.** The read costs
ten seconds in the SQL editor and cannot be done from this machine (the CLI is linked, but `db dump`
needs Docker).

**What the isolation half is actually about, which is sharper than "one throw ends the sweep".**
There is no `try` at any of the three loop levels, so one `insertError` on one series unwinds to the
top-level `catch` and returns a 500. Three consequences: **which accounts get swept is arbitrary**,
because `select('user_id')` has no `order by`, so a user can go months unswept because of another
account's bad row; **the counts for the accounts that did succeed are discarded**, since they live in
locals returned only on the success path; and on the cron path **none of this is visible by
construction**. Plan 63 makes it strictly more likely to fire, since its composite FK is one more way
for that insert to fail.

**This plan is small in the code and its risk is in the migration half** — the opposite of how the
entry reads. Plan 64 already left the vocabulary: `syncOneSeries` returns a three-way outcome, a
per-account abort already exists (the 429), and the response already carries three integers the
client defaults to zero. **Write-failure isolation is 64's abort shape with a different trigger.**

**The recommendation on the migration is the one worth reading before building:** leave
`20260808000000` alone (it is applied; editing an applied migration is how a history diverges, which
this project has repaired once) and treat the cron URL and secret as **configuration no migration can
set** — the category `CLAUDE.md`'s Setup/secrets already keeps for the Redirect URLs list, anonymous
sign-ins, `MAL_CLIENT_ID`, `SITE_URL` and `GROQ_API_KEY`. **`vault`/`current_setting` plumbing is
declined explicitly**, as real complexity for one row set once in this project's life. What the file
must stop doing is *looking* like something that works.

**One vendor fact deliberately NOT asserted:** whether pg_cron's named `cron.schedule` upserts over
an existing job of the same name. If it does, re-applying the migration after a hand-fix would clobber
the live row back to placeholders. No step depends on it; it is named so whoever writes the migration
half reads it rather than assuming.

## The sign-off, 2026-11-21 — **two asked, both as recommended, and the re-read corrected the PRD's own number**

Answers: **q1 not answered but PROMOTED TO STEP 1** (a read only the user can do, so the branch lives
in the plan instead of holding the sign-off); **q2 (a)** `try` at both levels; **q3 (b)** two budget
constants **but both 120 s, corrected from 240**; **q4 (c)** the schedule is configuration, not a
migration, with `vault`/`current_setting` declined explicitly; **q5 (a)** a fourth integer,
`accountsFailed`; **q6 (c)** `console.log` now and a table only as its own future PRD; **q7 (b)** no
separate budget test; **q8 CHANGED to five steps.** They are in `prd/52`'s own
`## SIGNED OFF 2026-11-21` block. **Four things a builder must carry:**

- **THE PRD'S OWN RECOMMENDED NUMBER WAS WRONG, and this is why the re-read exists.** It argued
  correctly that the budget must not be built on a vendor number, then recommended **240 s** for the
  cron — which only holds on a **paid** plan. `docs/research/supabase-edge-function-limits.md` records
  the wall clock as **400 s paid / 150 s free**, and this repo has never recorded which tier the
  project is on. On free, a 240 s budget is **unreachable** and the stopped-early path would be dead
  code on the only caller that needs it. **Corrected to 120 s for both**, with q3(b)'s two-constant
  *structure* kept so a paid plan can raise the cron's alone. 120 was chosen over 130 or 140 for a
  stated reason: nothing can interrupt an awaited `fetch`, so the worst-case overshoot is one full
  20 s MAL call, and 120 + 20 leaves 10 s inside the 150 s idle timeout.
- **THIS PLAN TOUCHES NO MIGRATION.** The PRD's Scope said "one new migration" and its banner said
  the risk was "almost entirely in the migration half"; **both are now false.** q4(c) makes the cron
  URL and secret *configuration* (the category `CLAUDE.md`'s Setup/secrets already keeps for the
  Redirect URLs list, anonymous sign-ins, `MAL_CLIENT_ID`, `SITE_URL`, `GROQ_API_KEY`), and q1's
  promotion means a broken row is repaired by a `select cron.schedule(...)` the **user** runs. The
  deliverables are one Edge Function, one domain module, one test and three documents.
- **The log line may not name the account, and fixing that forces a second change.** Guardrail: no
  PII in logs, and a `user_id` is exactly what a debugger would want. Resolved by logging the
  `series_id` and the account's **ordinal position** — but `select('user_id')` has no `order by`, so
  "account 7 of 12" names nothing stable. **`.order('user_id')` is therefore part of step 2**, and it
  also makes the PRD's "which accounts get swept is arbitrary" false going forward, which is a second
  reason to take it.
- **`accountsFailed` must be SUPPRESSED on the button path.** It is always 0 or 1 there, and "1
  account couldn't be checked" tells a single-account caller something their screen has no notion of.
  `src/domain/syncResult.ts` takes the count and falls through to plan 64's series-level sentence
  whenever the caller is the button. Same shape as plan 64's own finding 4.

**Step 1 is the user's read and can be run at any time, including before plans 63 and 64.** Its two
queries are in `prd/52` q1. **The outcome branches the plan:** a `command` holding the real project
ref and secret → step 4 is only the comment and the `CLAUDE.md` entry; a `command` still holding
`YOUR-PROJECT-REF`, or no row at all → **the monthly sweep has never fired**, and step 4 gains the
user's `cron.schedule` repair plus a check that it actually runs. Note that the placeholder URL fails
at **DNS**, so the 401 the PRD describes is only reached if the URL was substituted and the secret
was not — which matters because those are different rows (or different silences) in
`net._http_response`.

**The pg_net reading landed the same day and changed two things in this already-signed plan** —
`docs/research/pg-net-http-post.md`, both corrections folded into `prd/52`. It **confirmed** the
framing (default **5000 ms**, set as libcurl's `CURLOPT_TIMEOUT_MS`, aborting Postgres' side only and
sending no cancellation — so **the sweep was never truncated, only un-watched after 5 of its up-to-150
seconds**). What it corrected: **step 1's second query named a `status` column that does not exist**
(the table has `status_code`, `timed_out`, `error_msg`, and pg_net's own README advice of
`status_code >= 500` cannot find a timeout at all, since every column but three is NULLed on the
error branch); and **the 6-hour TTL is applied by pg_net's own worker only while that worker has
work**, so on a database idle all month **the last run's row may well have survived** — making step
1's second query diagnostic rather than decorative, since `timed_out = true` with the timeout named
is the signature of a job that *worked* and a DNS failure the signature of the placeholder URL.
**One row settles q1.** Step 4 gained one line: pass `timeout_milliseconds` explicitly, above the
budget, for observability only. **Also worth knowing: three first-party sources give three different
defaults** (README 1000, Supabase's page 2000 — seventeen days newer than the upstream fix, so a live
error — and the SQL file 5000, which wins because it is the statement `create extension` runs).

# Plan 65 — The poll the design comment denies · **BUILT 2026-11-26, its one step. Check `AW` is open and needs the user’s dev server (so ASK). The build added one thing the sign-off does not name — a `channelGeneration` counter, because `removeChannel` fires the outgoing channel’s `CLOSED` callback after the next channel is already installed, which would otherwise start a down-poll for a dead channel. `AW` also cannot measure its own "before": the change is local, so the 25-requests figure stays a paper derivation. · SIGNED OFF 2026-11-20, the day it was written. Only TWO of the eight went to the user — q1 included was settled by verification — and both came back as recommended. But reading the two answers together collapsed the plan from two steps to ONE and deleted the `exact: true` step 1 was going to add. One step, one file plus a test, no migration, no deploy, nothing blocked on anyone**

`prd/51-the-poll-the-design-comment-denies.md`. The inherited candidate round thirty-three found
while writing `prd/50` and carried forward. **Narrow, client-side, two files plus a test, no
migration, no deploy, nothing blocked on anyone except the one measurement.**

**The defect in one line:** `realtime.ts`:89-93 runs an unconditional `invalidateQueries` on the
`['library', userId]` **prefix** every 60 seconds for the life of the process, while
`queryClient.ts`:6-8 states in writing that "freshness comes from Supabase Realtime […] not from
polling" and sets `staleTime: Infinity` on that basis.

**What the writing found that the entry did not have, and it is the reason this is worth building:**

- **The invalidation is a prefix match, so it hits FIVE queries, not one.** `matchQuery` in the
  installed `@tanstack/query-core` **5.107.1** falls through to `partialMatchKey` whenever `exact`
  is unset, and `queryClient.ts`:26-45 deliberately nests `meta`, `taste`, `recommendations` and
  `share` under `['library', userId]`. Five selects a minute with both tabs mounted — 7,200 a day,
  not the entry's 2,880.
- **And the mark outlives the mount, which is the larger half.** `invalidateQueries` marks *every*
  match stale and then refetches only `type: 'active'` ones (read from the same installed source).
  So the share link, the taste profile and the stored "For you" list are stale once a minute forever
  and **can never be served from cache again** — opening the share dialog is always a round trip.
  **`staleTime: Infinity` is dead for the whole subtree**, which is a different and worse statement
  than "the library refetches too often".
- **The nesting is RIGHT and must not be flattened.** It exists so one `removeQueries` on sign-out
  drops every per-account key, with three separate comments in `queryClient.ts` saying a sibling root
  would be forgotten exactly once — and the `share` one would then offer someone a copy button for
  another account's link. The nesting is right; the match is wrong. **Flattening trades a waste bug
  for the leak those comments guard against.**
- **"Delete the timer" is not free, and the PRD refuses to pretend otherwise.** Of the four refresh
  triggers, three cover a case nothing else does (`refetchOnReconnect` a dropped connection,
  AppState a native foreground, focus a web tab). The interval covers exactly one: a Realtime event
  dropped **while the app stayed foregrounded on a working connection**. That is real, it is why
  Phase 10 polled, and any option that deletes the timer has to name it as accepted.
- **The recommended replacement is a backstop that knows when it is needed** — poll only while
  `.subscribe()`'s status is not `SUBSCRIBED` (q3 (d)), which costs nothing in the healthy case and
  is the only option that serves the stated purpose instead of approximating it. `refetchInterval`
  with `refetchIntervalInBackground: false` (q3 (c)) is the fallback and is the right *plumbing*
  either way: it polls one query, only while mounted, only while focused — all three properties the
  hand-rolled timer lacks.
- **Four things checked so nobody re-checks them.** The tick does **not** regenerate recommendations
  (`recommend.tsx`:229-239 is guarded by `hydrated`, so no Groq and no MAL call is on this path); it
  does not touch `api_cache` or MAL at all; it costs no AsyncStorage write while nothing changes
  (structural sharing); and it does not re-run onboarding.
- **The same over-broad match is on four other call sites and they are deliberately OUT.**
  `realtime.ts`:29, `AnimeRepository.ts`:101/:451/:477 and `SyncRepository.ts`:33 each follow a real
  write or change event, where marking the derived reads stale is the defensible answer. **This plan
  narrows one call site**; q2 asks whether the AppState one at `:85` joins it, and that is the one
  question whose recommendation is weak.

**Its q1 is asked alone and needs the dev server:** five minutes idle with the network panel on
`rest/v1`, expected **five requests a minute** on paper from the table in the PRD. If it reads two,
the prefix finding is wrong about mounting and the plan shrinks to q3 alone; if it reads something
that is not a multiple of that table, nothing should be built until that is understood.

**Why it does not jump the queue:** plan 52's remaining steps still own the front (an account can
become unreachable), and this is waste, not breakage. It is also independent of every other unbuilt
plan — it shares no file with 52, 59, 63 or 64 — so it can be taken whenever a session wants
something small and self-contained.

## The sign-off, 2026-11-20 — **two questions asked, six settled by verification, and the answers changed the step count**

Answers: **q1 not asked** (resolved on paper); **q2 (a)** the AppState foreground invalidation stays
broad; **q3 the reshaped (d)** — invalidate on rejoin, poll only while the channel is down; **q4 (c)**
rename the constant; **q5 (a)** both comments rewritten; **q6 (a)** a source assertion; **q7** one
`CLAUDE.md` clause; **q8 CHANGED to (b)**, one step. They are in `prd/51`'s own
`## SIGNED OFF 2026-11-20` block. **Three things a builder must carry, and the first changes the
shape:**

- **THERE IS NO `exact: true` IN THIS PLAN, and that is the sign-off's main finding.** The PRD's
  step 1 was going to narrow the periodic invalidation; q2(a) and q3's answer together mean every
  *surviving* invalidation follows a real change or a **known gap** (a foreground, a rejoin, a
  channel that is down), and broad is right for all of them. **The distinction was never "periodic
  vs. not" — it is "is a gap known to have occurred?"** So criterion 1 is met by **deleting** the
  unconditional tick, not by qualifying it, and step 1's edit would have landed on the line step 2
  deletes. One step.
- **The chosen backstop is not the one the PRD put up.** Reading the installed
  `@supabase/realtime-js` (2.112.2) showed `subscribe`'s status callback fires on **channel-level**
  events only — `SUBSCRIBED`, `CHANNEL_ERROR`, `TIMED_OUT` — so a message dropped while the channel
  reports `SUBSCRIBED` changes nothing, and "poll while unhealthy" would have missed the **quota**
  case `realtime.ts`:15-17 names first. What the status does give is that **a rejoin is
  observable**, which is the precise fix for the reconnect gap. So: invalidate once on re-entry to
  `SUBSCRIBED`, poll only while down, and **name the quota drop as the accepted uncovered case**.
- **Three wiring rules the builder cannot infer from the answers.** Both gap triggers go through
  `requestInvalidate` so the existing 2000 ms debounce collapses a foreground that *causes* a rejoin
  into one refetch, not two. The rejoin invalidation must **not** fire on the first `SUBSCRIBED` —
  the callback fires on the initial join too, and invalidating there doubles every cold start, which
  is the opposite of what `prd/9` bought; the "been subscribed before" flag is reset inside
  `resubscribeRealtime`, not module-global. And the down-poll is cleared in **three** places — on
  resubscribe, on reaching `SUBSCRIBED`, and in the disposer — or a sign-out during an outage leaves
  a timer running for the account that just left.

**q1 was answered without the dev server, and the figure is sharper for it.** The unverified half was
never the request count but **which screens keep their queries mounted**, and expo-router's vendored
`BottomTabView.js` settles it: `lazy = true` by default and no `lazy` set, so a never-visited tab has
not rendered and its queries do not exist; once visited a screen stays rendered; `freezeOnBlur` is
unset and `enableFreeze()` is called nowhere. **So the cost is a step function — 3 selects a minute
with only the Library loaded, 5 once "For you" has been visited, 6 with the share dialog open** —
and the measurement became the step's check instead of a blocker.

**Its check is the whole plan in one observation and needs the dev server:** Library then "For you",
five minutes idle with the network panel on `rest/v1` — **25 requests today, zero after** — then a
write from a second device or the table editor must still reach the first device in ~2 s. Failure
looks like requests still on a timer, a remote change never arriving, or a doubled library fetch on
launch.

# Plan 64 — The sweep that cannot say it failed · **ALL THREE STEPS BUILT, 1 AND 2 ON 2026-11-24 AND 3 ON 2026-11-25. `AH` PASSED; `AI` AND `AL` OPEN. SIGNED OFF 2026-11-20, the day it was written, all eight as recommended — but the re-read produced FIVE findings and two of them changed the response shape: the counts are THREE integers, not two. Three steps, one deploy the user runs. Built AFTER plan 63 — same function, and 63 changed the signature step 1 rebased on**

> **Where this plan stands, 2026-11-24.**
>
> - **Step 1 — the failure vocabulary. BUILT, and deliberately behaviour-preserving.**
>   `MalRequestError { status }` in `_shared/malProxy.ts` (q6(a) — additive, `malGetPublic` only,
>   and the message string is byte-identical so the five other public callers are untouched);
>   `fetchDetailOrNull` replaced by `fetchDetail`, returning `detail | gone | failed` with a
>   `rate-limited | not-accepting | transient` class and **one `console.error` per failed fetch
>   naming only the `mal_id` and the status**; `:104`'s conflated expression split into three
>   separate reasons to stop, so `media_type !== 'tv'` stays silent; `syncOneSeries` returning
>   `SeriesSyncOutcome` instead of a `boolean`; and q5(a)'s 429 abort of the account's remaining
>   series, logged with how many of how many were attempted.
>   **The HTTP response still carries only `seriesWithNewSeasons`**, which is the point: step 2 is
>   what puts the three counts, the classes and `stoppedEarly` on the wire. `npx jest` green, 88
>   suites / 1247 tests, unchanged — this step adds no test, because the thing it changes is only
>   observable against a deployed function.
>   **Check `AH` PASSED 2026-11-24, user-reported** (*"works fine"*), **and the deploy is confirmed:**
>   `mal-monthly-sync` **version 9, 2026-11-24 13:18:13 UTC** per `npx supabase functions list`, up
>   from the version 8 plan 63 step 1 left. Its pass condition was that nothing changed, and nothing
>   did. **It had to run before step 2's deploy** — step 2 changes the sentence — and it did.
>   **What it leaves unproved: no failure was induced, so the classifier, the log lines and the 429
>   abort have never run in the wild.** That is step 2's check, not a gap in this one.
> - **Step 2 — the counts, the sentence and the test. BUILT.** `src/domain/syncResult.ts`
>   (`readSyncRun` / `worstFailureClass` / `describeSyncRun`), the whole `UserSyncResult` on the
>   wire, the cron branch's three sums and class union (**no per-account count — that is plan
>   66's**), `RawSyncRun` through `edgeFunctions.ts` to `SyncRepository.ts`, and the screen's
>   ternary replaced by one call. Two new suites: `__tests__/syncResult.test.ts` (paper-derived) and
>   `__tests__/monthlySyncFailureClassified.test.ts` (q8(a)'s source scan, the server-side sibling
>   of `writeFailuresReported.test.ts`). **90 suites / 1290 tests.** Mutation-checked five ways —
>   see the top banner for the list, and for the one assertion that had to count occurrences rather
>   than match once. **Check `AI`, OPEN**, and it needs the user's dashboard: an invalid
>   `MAL_CLIENT_ID`, one press, and the secret restored afterwards as part of the check.
> - **Step 3 — one clause in `SPECS.md` §6. BUILT 2026-11-25, and it is the plan's last step.**
>   The §6 bullet about the thin "Check for new seasons" button now also says what the sweep could
>   *not* do: the three non-disjoint counts, the three classes in precedence order, `stoppedEarly`,
>   `src/domain/syncResult.ts` as the thing that words the sentence, that a failed run does not say
>   "No new seasons found" at all, and that a *scheduled* run's only trace is the per-failure log
>   line. **The PRD's predicted placement was wrong and was not followed** — it says "folded into
>   the sentence plan 63 is already adding there", written 2026-11-20, four days before plan 63
>   step 4 existed; that bullet turned out to be about the owner id the sync passes by hand, which
>   has nothing to do with a failed read. Folding a failure clause into it would have made both
>   sentences harder to read, so the clause went into the bullet that already describes what the
>   button reports. **Check `AL`, OPEN** — a read, like `AG`: the user reads §6 and says whether it
>   now states what a failed read reports.

`prd/50-the-sweep-that-cannot-say-it-failed.md`. **The defect verified exactly as the entry described
it, and the writing's work went almost entirely into finding what the repo had already decided.**

**The defect:** `fetchDetailOrNull` (`index.ts`:73-79) catches everything `malGetPublic` can throw —
every non-2xx (`_shared/malProxy.ts`:32-39), the 20 s timeout (`:12-22`), a parse failure — logs
nothing, and returns `null`. The walk reads that `null` as "no sequel", and the button reports
**"No new seasons found"** (`app/(tabs)/index.tsx`:243).

**Five things the writing found:**

- **The `null` has two readers and they are different failures.** `:95-96` (the first fetch) returns
  `false` — a confident false negative. `:103-104` (a mid-walk fetch) `break`s — a **silently
  truncated** chain, where rows may already have been written. One sentence cannot cover both, which
  is q2.
- **`:104` conflates a failure with a legitimate stop in one expression** —
  `if (!nextDetail || nextDetail.media_type !== 'tv') break;`. A `sequel` edge pointing at a movie is
  a correct reason to stop; a failed fetch is not. **Splitting it is a precondition of the plan, not
  an option in it.**
- **The convention this plan needed already exists and is already tested.**
  `src/repositories/errorMessage.ts`:64-87 — a function branch that *decided* something went wrong
  words its own sentence at a deliberate non-500 status and the client shows it verbatim; 500 is the
  only status meaning "developer text". **`__tests__/errorMessage.test.ts`:72-91 polices it across
  every function already**, so a worded branch here needs no new test for the convention and no
  client change to be seen.
- **The entry's last sentence was wrong.** Plan 59 is `recommend.tsx`, whose header spinner keys on
  `recomputeMessage !== null`. **The Library has no such coupling** — `syncing`/`pushing` are their
  own booleans (`index.tsx`:112, :557, :697) and `syncMessage` (`:113`) is a plain string feeding a
  `Snackbar` — so writing a failure sentence into `syncMessage` is simply correct here. **The
  precedent that does apply is plan 55's q2 and the push handler's existing
  `Exported 12 to MyAnimeList, 3 failed`** (`:259-263`): an honest count, which is q1.
- **A 401 here is nobody's fault but ours, and that has nowhere to go today.** This function uses the
  **client-id** half of the proxy, never a user token — so 401/403 means `MAL_CLIENT_ID` is wrong,
  revoked, or the API is withdrawn (**the guardrail #5 case**), 429 means we are rate-limited and
  continuing adds load to an API that just said stop (q5), 404 means MAL deleted the entry and is not
  transient at all (q4), and only 5xx/timeout/network fits "try again later". **The status is
  currently unreachable at the call site** — `malGetPublic` throws a plain `Error` with the number
  inside a string. q6.

**The boundary a builder must not cross, because the other half is still a candidate:** this plan
handles MAL **read** failures, which today return `null`. Round thirty-two's other finding — Postgres
**write** failures that `throw` and abort the account (`:127`, `:135`), the 150 s budget,
`net.http_post`'s unset timeout and the cron placeholders — is **out**, in full. They share the same
loop and are different defects; isolating a throw here would make that plan's check meaningless.

**Its step 2 check is the whole plan in one observation, and it needs the user's dashboard:** with
`MAL_CLIENT_ID` temporarily set to an invalid value, the button must say MyAnimeList isn't accepting
requests rather than "No new seasons found".

## The sign-off, 2026-11-20 — **all eight as recommended, and the re-read produced five findings**

Answers: **q1 (a)** a 200 with counts, the sentence pure in `src/domain/`; **q2 (a)** a mid-walk
failure counts in both; **q3 (a)** three classes; **q4 (a)** a 404 is a silent stop; **q5 (a)** a 429
aborts the account's remaining series; **q6 (a)** a typed error from `malGetPublic` only; **q7 (a)**
a log line per failed fetch plus counts in the JSON; **q8 (a)** the pure sentence test plus a source
scan. They are in `prd/50`'s own `## SIGNED OFF 2026-11-20` block. **Four things a builder must
carry, and the first changes the shape:**

- **q2(a) makes the two counts NON-DISJOINT, so the response is THREE integers.** One series can be
  in both counts, and a two-count sentence double-reports it ("Found new seasons for 1 show. 1 show
  couldn't be checked." — the same show, read as two). The shape is
  `{ seriesWithNewSeasons, seriesUnreachable, seriesIncomplete }`: *unreachable* is "we never got to
  ask" (`:95-96`), *incomplete* is "the walk was truncated" (`:103`) **and may overlap
  `seriesWithNewSeasons` by design.** Only the first field exists today, which is also what makes the
  pre-deploy window read as it does now.
- **An aborted run reports "stopped early" and NO count of what it never attempted.** q5(a) creates a
  third population — series the sweep never reached — and counting them as unreachable would be a lie
  about what was attempted. Consequence to keep: **"0 shows have new seasons" must not be said in an
  aborted run.**
- **The three classes need a precedence order, which neither q3 nor q5 asked for.** One run can
  produce several. Fixed: **rate-limited** (terminal, and incomplete by our own choice) → **not-
  accepting** (total, and the one class a user cannot act on) → **transient**. Highest present wins;
  the counts are reported alongside either way.
- **The classifier's default branch is `transient`, because edge case 5 has no status at all.** A 200
  with a non-JSON body throws a `SyntaxError` inside `malGetPublic` — not a `MalRequestError`, no
  `status` — and the same default covers a network error and the timeout's own thrown `Error`.

**Also recorded:** q1(a) takes the push's *shape* (`callMalPush` already returns `{ updated, failed }`)
and deliberately **not** its *placement* — the push words its sentence inline at
`index.tsx`:259-263, and following that whole would leave the paper-derived test with nothing to
test. **And one accepted limit:** with q5(a) a cron sweep still issues one request per remaining
account after a 429; option (c) (abort the whole run) was strictly better for MAL and was declined
because it lets one account's limit decide for all the others. **Accepted on a size argument — N is a
handful here — so if the account count grows, (c) is the answer.**

**Two things checked so nobody re-checks them:** `writeFailuresReported.test.ts` does **not** already
cover this (its scope is `app/` by an explicit decision in its own header, and the swallow is in
`supabase/functions/`), and `errorMessage.test.ts`:72-91 **already** polices the new worded branch's
half of the convention, so no new test is needed for that.

# Plan 63 — The season that cannot be written · **ALL FOUR STEPS BUILT 2026-11-24 AND ALL FOUR CHECKS REPORTED; `AD`/`AE`/`AG` PASSED, `AF` PASSED ON MEASUREMENT 1 ONLY. CLOSED 2026-11-25. (This heading said "steps 1 and 2 built, AD and AE outstanding" until 2026-11-24, when it was already contradicted by its own standing block below.) SIGNED OFF 2026-11-20, the day it was written. All eight as recommended, plus a ninth the re-read produced — but q5's option (b) had to be WITHDRAWN rather than declined, because it passes on the broken file. Four steps and the ORDER MATTERS: deploy → check → migrate → check. One deploy and one migration, both the user's**

> **Where this plan stands, 2026-11-24.**
>
> - **Step 1 — the fix. BUILT, `8b7be48`. DEPLOYED by the user the same day** (`mal-monthly-sync`
>   version 8, 2026-11-23 21:53:33 UTC, confirmed against `npx supabase functions list`).
>   `syncOneSeries(seriesId, userId)`, `user_id: userId` in the row literal at `index.ts`:131, and
>   finding 2's sentence in the header comment. **Check `AD` PASSED 2026-11-24, user-reported** —
>   the season came back, with a `NEW` badge, which is also the proof the id written is the owner's
>   (the app's library read is owner-scoped, so no confirming `select` was run or needed).
> - **Step 2 — the test. BUILT, `0b78335`.** `__tests__/monthlySyncOwner.test.ts`: every object
>   literal under `supabase/functions/` naming a `series_id:` key must name `user_id:`. One subject
>   in the tree (`mal-monthly-sync/index.ts`:129). Mutation-checked — green; with the key deleted,
>   red, and the failure prints the defect's own nine keys verbatim; green again. 88 suites, 1247
>   tests, up from 87 and 1242. **Check `AE` PASSED 2026-11-24** (it is `npx jest` and nothing else).
> - **Step 3 — the invariant. BUILT 2026-11-24**, `20261124000000_series_entries_owner_fk.sql` (the
>   twenty-second migration). `unique (id, user_id)` on `series`, the composite FK
>   `(series_id, user_id) → series(id, user_id) on delete cascade` as `not valid`, then
>   `validate constraint`. q9(a): the existing single-column FK **stays** — the migration only
>   adds, and the new FK is deliberately named `series_entries_series_owner_fkey` so it cannot
>   collide with or silently replace it. Re-runnable, and **the order of its two drops is why**: the
>   FK depends on the unique constraint it points at, so it has to be dropped first.
>   **The user applies it — `npx supabase db push`. Check `AF`, OPEN**, and it is two measurements:
>   the validate (which has already run, inside the migration, and can contradict the plan) and a
>   mismatched insert that must be refused **naming the new constraint** — if an older FK catches it
>   first, the new one is untested. That second half **needs two `auth.users` rows**, since naming
>   one of your own series with your own id is a legitimate entry; `CHECKS.md`'s `AF` says what to
>   do if there is only one, and why inventing a uuid would pass for the wrong reason.
>   **`AF` PASSED on measurement 1; measurement 2 was NOT RUN** — see the banner.
> - **Step 4 — the corrections. BUILT 2026-11-24. Check `AG` PASSED 2026-11-25**, user-reported:
>   all three reads — the rewritten monthly-sync paragraph, the migration header's item 1, and
>   `SPECS.md` §6's new bullet — were read and reported right. It is the one check in
>   this plan whose pass condition is a person agreeing a document is now honest. Four things
>   landed: the monthly-sync paragraph **rewritten in place** to name both reasons and both lessons;
>   `20261015020000`'s header comment corrected (**comment only — the DDL of an applied migration is
>   never touched**, per `apiCache.ts`:19-27); `SPECS.md` §6's new bullet carrying **finding 5's**
>   wording rather than the PRD's draft; and **q8 needed nothing — its two leftover candidates were
>   taken as `prd/50`/plan 64 and `prd/52`/plan 66 on 2026-11-20–21**, so that answer is satisfied
>   and superseded. **Nine `build_plan.md`:1710 citations were re-pointed in the same step** — not
>   the seven predicted — and none of them names a line any more.
> - **Step 4 — the corrections.** Unstarted. The "and now can" paragraph, `20261015020000`'s
>   comment, `SPECS.md` §6's sentence per q7 carrying finding 5's wording, and the two leftover
>   candidates per q8.
>
>   **The `build_plan.md`:1710 citations were stale and are REPAIRED 2026-11-24 — all nine of them,
>   not the seven this note predicted.** The paragraph had moved to :2644; `prd/49` cited `:1710`
>   five times and this file four more. **None of them names a line number now** — each cites
>   `build_plan.md`'s monthly-sync entry by name, because a line pointer into a 5,000-line file that
>   grows at the top is stale the moment it is written. Same failure class as the 20 `git show`
>   pointers repaired 2026-11-23: a citation nobody re-ran. **The standing lesson is in
>   "Standing lessons": cite a long document's paragraph by its text, never by its line.**

`prd/49-the-season-that-cannot-be-written.md`. Brought by the round — the inherited pool was empty —
and **the feature it is about has never once performed its only write.**

**The defect, verified in the file:** `mal-monthly-sync/index.ts`:111-124 builds each new-season row
with nine keys and **no `user_id`**, while `series_entries.user_id` is `not null` with no default
(`20260807000000_series_schema.sql`:40). No trigger fills it — the table's one trigger is `before
update` — and not one of the 21 migrations alters the column. So the insert at `:126` raises
`23502`, `:127` rethrows, and `Deno.serve`'s catch returns 500.

**What the writing found, and the first two make it worse than the entry said:**

- **The failure is not confined to the series that found a season.** Neither `syncUserSeries`
  (`:142-151`) nor the cron branch (`:160-170`) wraps its loop, so **one new season anywhere in a
  library means that account syncs nothing**, and in cron mode the first such account ends the sweep
  for every account behind it in `mal_accounts` scan order. Nothing records how far it got.
- **The `NEW` badge has never been drawn from real data.** `:133` is the **only** writer of
  `new_season_available = true` in the entire repo: `add_series` and both dead `replace_library`
  versions coalesce it from a client payload, and `toSeriesPayload`
  (`src/repositories/seriesMapping.ts`:175-193) never sends the key. That line sits *after* the
  failing insert, so `hasVisibleNewSeasonAlert` has never returned true outside its Jest test and
  `clearNewSeasonAvailable` has never had anything to clear. **The defect is not "a write fails" but
  "the feature has never produced its user-visible output."**
- **`build_plan.md`'s monthly-sync entry is half wrong, and it is the half that mattered.** "Has never actually
  worked" was right; **"and now can" was not.** The missing `service_role` grant was the first of two
  reasons, and fixing it uncovered the second rather than removing it. The clean 2026-10-18 button
  run is fully consistent with this bug — a run that discovers nothing never reaches the insert.
- **It is the only server-authored library write in the app, which is the mechanism of the bug.**
  Every other writer names `auth.uid()` (`20261019020000`:92-96, `20260807000004`:50,
  `20260812000000`:153) and `mal-import` writes no library rows at all. The one path with no
  `auth.uid()` in scope is the one that had to pass an owner id by hand, and the TypeScript literal
  that omits it is perfectly well typed.
- **A latent gap, stated as latent:** nothing constrains `series_entries.user_id` to equal its parent
  series' owner, and the two readers disagree about which column scopes a library — the app reads
  entries `.eq('user_id', …)` (`AnimeRepository.ts`:49-50), the public share page reads them through
  a PostgREST **embed** that joins on `series_id` only (`shared-library/index.ts`:54). A row whose
  owners disagree is **invisible to its owner and visible to strangers**. **Not reachable today** (it
  needs a v4 series id that no response emits), and in scope only because this plan makes the first
  writer that could get that column *wrong* rather than absent. q3.
- **No test reads this function's source** — the only two `__tests__/` hits for "monthly" are
  comments elsewhere. The repo's form for exactly this case already exists four times over
  (`deleteAccount.test.ts` and the three other Edge Function source scans). q5.

**Two things a builder must carry:**

- **A wrong owner id is a quieter failure than the one being fixed** — it satisfies `not null`,
  writes a row nobody can see, and flips a badge on a series whose entry list did not change. That
  is why q2 recommends threading the `userId` the two callers already hold (authoritative by
  construction: `:143` selected those series by that id) over reading it back or copying it from a
  sibling row.
- **The check must not wait on MyAnimeList.** q6 manufactures the precondition: delete the
  highest-`order_index` `TV_SEASON` row of a multi-season, `manual_status = 'NONE'` series (**not One
  Piece** — `watched_arc_keys`), then press "Check for new seasons" and watch the sync insert it
  back. The check restores its own precondition; the cost is that season's `watch_state` returning
  to `UNWATCHED`, which must be in the check's wording.

**Explicitly out, and both were round thirty-three's candidates** (the living section is now "The
candidates for round thirty-six"): `fetchDetailOrNull`'s swallowed failures — **taken as `prd/50`,
plan 64** — and the 150 s budget / per-account isolation / `net.http_post` timeout / placeholder-cron
cluster, **taken as `prd/52`, plan 66 on 2026-11-21**. Both are now written, so this paragraph's
"out" is a statement about *this* plan's boundary, not about work nobody owns.

## The sign-off, 2026-11-20 — **all eight as recommended, a ninth the re-read produced, and one option withdrawn**

Answers: **q1 (a)** `is_nullable = NO`, `column_default = null` — read by the user in the SQL
editor, no drift; **q2 (a)** thread the `userId` both callers hold; **q3 (a)** a composite FK;
**q4 (a)** `not valid` then `validate constraint`; **q5 (a)** a literal scan over all of
`supabase/functions/**`; **q6 (a)** delete the last season and let the sync restore it; **q7 (a)**
one sentence in `SPECS.md` §6; **q8 (a)**, already enacted; **q9 (a)** keep the existing
single-column FK. They are in `prd/49`'s own `## SIGNED OFF 2026-11-20` block, which is where to
read them. **Five things a builder must carry out of it:**

- **q5's option (b) was withdrawn, not declined.** `expect(source).toContain('user_id')` **passes on
  the unfixed file** — `index.ts`:143 is `.eq('user_id', userId)` and `:161` destructures
  `{ user_id }`. A `toContain` satisfied by a comment was the known trap; satisfied by unrelated
  working code is one line worse. **And the literal is not inline at the insert** (`newEntries` is a
  `const` at `:111`, passed at `:126`), so an assertion keyed to `.insert({` matches nothing in this
  repo. The rule is over the object literal: naming `series_id:` obliges naming `user_id:`.
- **Step 3's check is TWO measurements, and the second is the one easily misread.** `validate
  constraint` tests, against every row in the live table at once, the very assertion the plan rests
  on — that nothing today writes a row whose two owners disagree, which is what makes finding 7
  *latent*. No reasoning in the PRD can do that and finding 8 says this machine cannot either. **A
  violation means the premise is wrong**, and the named rows go back to the user before anything
  else is built.
- **The order is load-bearing and the hazard is a misread, not a breakage.** Applying the migration
  before the deploy's check breaks nothing (the old bundle still fails on `not null` first), but the
  user would then run q6's check against the old function, see today's 500, **and read it as the
  constraint's fault.**
- **q6(a) already proves criterion 2, which is why its (b) was redundant rather than safer.** The
  app's library read is itself owner-scoped (`AnimeRepository.ts`:49-50), so "the season is back in
  the list" *is* the proof that the id written is the owner's. **No confirming `select` belongs in
  the check.**
- **What q3(a) actually buys, understated by its own option text:** it closes the asymmetry between
  the two readers — the app's `.eq('user_id', …)` against `shared-library`:54's PostgREST embed,
  which joins on `series_id` and never consults the entry's owner. A row whose owners disagree
  becomes impossible, so the share page can no longer be made to show an entry its owner cannot see,
  **and neither read changes.** That is the sentence §6 should carry, not the PRD's drafted wording.

**Two things checked so nobody re-checks them:** `unique (id, user_id)` can never fail (`id` is
already the PK, which is also why only the FK half takes `not valid` — unique constraints do not
support it and do not need it here), and `delete-account`'s sweep is unaffected (auth user first,
`series_entries` before `series`, both cascade paths kept by q9(a)).

# Plan 61 — The cache anyone can write · **BUILT ENTIRE 2026-11-26, ALL SIX STEPS. Step 6 (`__tests__/apiCacheClientWrites.test.ts`, a one-entry allowlist) CARRIES NO NEW CHECK — plan 44 step 3's precedent: nothing a user can press changed, and `AX` (the migration) and `AZ` (three deploys plus Discover/Recommendations) are already open on this plan, independent of each other, and cover everything observable. Step 6's “residual cross-reference from `prd/15`” half is NOT owed — q5 CHANGED at sign-off to delete it. Two comments steps 4+5 made stale were corrected with it. Previously: **STEPS 1–5 BUILT 2026-11-26, ONLY STEP 6 LEFT. Previously: **STEPS 1, 2 AND 3 BUILT 2026-11-26. Steps 2 and 3 have NO check of their own and that is by construction — step 2 is a generalisation with `mal-import` deliberately untouched, step 3 only makes freshness expressible. Their evidence is the typechecker, the suite at 1,454, and `detailFields.test.ts` firing on an inlined constant. **Step 4’s check must include an import that still works**, since `mal-import` is what now reaches the generalised helper. Steps 4+5 are next and are ONE unit. Previously: **STEP 1 BUILT 2026-11-26 — the migration (`20261126000000_api_cache_write_provenance.sql`), key-scoped write policies, the residual in its header, and all three comment corrections. Check `AX` is open, carries a DECISION about when to apply it (nothing warms `detail:`/`recs:` until step 4), and can only be run in half: the push is runnable, q8’s insert pair needs the SQL editor. Steps 2 and 3 are pure code and next. · SIGNED OFF 2026-11-20, the day it was written. Seven of eight as recommended; q5 CHANGED because `prd/15` turned out to be the wrong home. Six steps, steps 4+5 are ONE unit, one migration the user applies, nothing blocked on anyone**

`prd/47-the-cache-anyone-can-write.md`. The carried candidate — the one real entry round thirty-one
inherited — and **its prescription was wrong in the direction that would have produced a plan that
fixes nothing.**

**The defect, verified:** `20260812000000_direct_postgres.sql`:60-74 grants `authenticated` both
`insert` and `update` on `api_cache` with `with check (true)`/`using (true)`. The table is shared by
every account and `anon`-readable by design. Sign-up is open, anonymous sign-in is enabled, and the
anon key is in the web bundle by design — so any account, including a guest who needs no email, can
replace any row's `json`. Key *shape* is constrained three times over, the payload is capped at
200,000 bytes and `fetched_at` is trigger-stamped, so neither key-spraying nor bloat nor
TTL-pinning is available. **The exposure is content, and only content.**

**What the writing found, and the first one is the entry's load-bearing claim:**

- **"The only honest fixes are Postgres-side" is FALSE.** No Postgres-side mechanism can validate
  provenance — a check constraint sees one row and cannot tell a MAL response from an invention. The
  strongest Postgres-only guard is a payload-to-key binding, which stops only the *mismatched* case;
  a fabricated row with the right id and a wrong title, wrong genres and wrong `related_anime`
  satisfies it completely, and `recs:`/`browse:` have no binding to express while `resolve:`'s
  mapping *is* its payload. **The honest fix is provenance** — the write must be authored by
  something holding the MAL credential — which is an Edge Function change plus a grant revocation.
  **The entry's reason for not folding into plan 60 therefore also fails** (both are about what a
  public Edge Function accepts and does); declining the fold is unchanged, the argument for it is
  replaced.
- **The grant is PER-KEY-SPACE, not all-or-nothing** — an RLS `with check` is an expression over the
  row and can say `key ~ '^(browse|resolve):'`. Nothing in the repo had noticed, and it turns an
  all-or-nothing choice into a four-way one.
- **Two of the four key spaces cannot be server-authored, and the code says so.**
  `getTitleResolutionCached` (`apiCache.ts`:342-344): "the matching decision is domain logic and
  belongs in src/domain, not in a cache". Moving `resolve:` collides with `CLAUDE.md`'s
  Edge-Functions-are-not-a-second-home rule — **a convention decision already taken.** `browse:`
  stores an envelope strip (`toNodes`) and is movable.
- **`mal-anime-detail` and `mal-recommendations` have NO cache at all.** Only `mal-import` imports
  `_shared/apiCache.ts`; the grep hit in `mal-anime-detail` is a comment. So server-authoring
  `detail:`/`recs:` *gives* those two functions a cache they never had — the cheap half, not the
  expensive one.
- **Today the `anon` reader can never warm the cache** (`api_cache_write_auth` is `to authenticated`
  only), so the share page's misses warm nothing, every time. Server-authored writes fix that as a
  side effect. A gain, not the motive.
- **The stale comment is confirmed stale and the repo already carries the correction.**
  `apiCache.ts`:33-41 has it right and names what the confusion cost. Only the migration sentence is
  wrong, and the precedent for that exact situation is in the same file (`:19-27`): **edit the
  comment, never the DDL, of an applied migration.**

**Three things a builder must carry:**

- **The client keeps the READ and loses the WRITE. Not "the cache moves server-side."** Read naively
  the latter turns a warm detail lookup from one Postgres select into one function invocation, and
  Recommendations expands hundreds of candidates — a visible regression sold as a security fix.
- **`detail:` poisoning reaches stored state, not just a screen.** The DTO carries `related_anime`,
  which `groupIntoSeries` reads, so a poisoned row changes a user's series tree at import and at
  monthly sync — and those derived `series`/`series_entries` rows outlive the cache row. That
  ordering is why the partial fix is worth taking rather than holding out for a complete one.
- **`__tests__/apiCacheWriteIssued.test.ts` asserts the client DOES write, on both paths.** `detail:`
  is its bulk path, so removing that write makes the bulk assertion assert nothing — the test is
  **narrowed, not deleted**, and the lazy-thenable mutation check has to be re-run.

**One thing this plan gives a home to:** the "not a candidate, a fix" note on the two sibling
proxies' `typeof id` check admitting `NaN`/`Infinity` (`mal-anime-detail`:16,
`mal-recommendations`:31). Step 4 touches exactly those two files, so **the fix rides in plan 61**
and comes off the candidate list.

**Out of scope and not to be re-litigated:** any change to `select` for `authenticated` or `anon`
(the whole warm path, and the share page needs it); moving `resolve:`'s matching decision
server-side; a payload-to-key constraint beside the real fix; wiping the table; any `fields` change.

**The check cannot be taken from this machine** — no Docker, so a grant cannot be read back. It is
the user's, in the SQL editor, and **needs both halves**: an insert on a `detail:v5:` key that must
be **refused**, and one on a `browse:v1:ranking:all:0` key that must **succeed**. An "expect a
refusal" alone would pass for the wrong reason if the whole table had become unwritable.


**SIGNED OFF 2026-11-20, the day it was written. The answers are in `prd/47`'s own
`## SIGNED OFF 2026-11-20` block**, which is where to read them rather than here: q1 **(a)**
`detail:` and `recs:` only (asked alone), q2 **(a)** the other two keep writing client-side, q3
**(a)** an explicit fresh-read flag, q4 no payload-to-key constraint, q5 **CHANGED**, q6 **(a)**
comment corrected in place, q7 **(a)** a source scan with a named allowlist, q8 **(a)** the insert
pair.

**Four things a builder must carry, and the third is the one that will otherwise ship broken:**

- **q5 CHANGED: the residual goes in the migration's header and NOT in `prd/15`.** That file is a
  **§3(c) document** and names `api_cache` once, at :113, **in order to exclude it** — anime
  information is not personal information of a MAL user. Filing a write-integrity residual there
  would muddle the one document whose value is being precise about what §3(c) reaches. No
  `CLAUDE.md` line either.
- **q3's premise was a stale comment and the caller is a different one.** `SyncRepository` imports
  only `callMalMonthlySync` — it does not call `mal-anime-detail` or the cache at all — and
  `mal-monthly-sync`:74 calls `malGetPublic` directly with its own *shorter* `DETAIL_FIELDS`, so it
  is uncached **by construction** and could not share the `detail:v5:` key space anyway.
  `mal-anime-detail`'s header claim about a `SyncRepository` caller is pre-Phase-11 and **false**.
  **The caller that needs the fresh read is the Recommendations refresh button** (`recommend.tsx`:249
  → `RecommendationRepository`:188/193/287/344).
- **THE INTERACTION NEITHER q1 NOR q3 CONTAINED: `bypass` must travel one layer further than it ever
  has.** `cached()`'s `bypass` is consumed at the cache boundary — the fetcher is a zero-argument
  closure (`apiCache.ts`:219) that cannot learn the caller wanted freshness. **Four signatures plus
  the generic fetcher type in `cachedManyByMalId`**: `getAnimeDetail`, `getAnimeRecommendations`,
  `callMalAnimeDetail`, `callMalRecommendations`. Skip it and the refresh button refreshes the
  generated candidates and the browse lists while serving month-old details out of the *server*
  cache — a half-refresh, silent, and the same defect class plan 59 exists to fix.
- **Removing the client's `detail:`/`recs:` write is REQUIRED, not cleanup.** The write-back swallows
  both outcomes (`apiCache.ts`:70-74), so leaving it in once the policy refuses those keys ships a
  write that fails on every call and reports nothing — deliberately re-creating the 2026-11-13 bug
  that `apiCacheWriteIssued.test.ts` exists to prevent. **Steps 4 and 5 are one ordered unit.**

**Three comment corrections, not one** (q6 asked about one): `20260812`:56-58's "a guest's cache
write always fails"; the same block's "only a signed-in user can write it", which becomes wrong in a
new way once the policy is key-scoped; and `mal-anime-detail`'s stale `SyncRepository` claim.

**Two things checked so nobody re-checks them:** no call site upserts a mixed-key-space array
(`cachedManyByMalId` takes one `keyFor`, so every batch is homogeneous and there is no
partial-rejection case), and **`mal-import` needs no change** — it writes as `service_role`, which
bypasses RLS entirely, and is the precedent this plan generalises rather than a casualty of it.

# Plan 62 — The rows the sweep does not name · **BUILT ENTIRE 2026-11-27, ALL THREE STEPS. Step 3's deploy IS DONE at the user's instruction — `delete-account` ACTIVE at version 5, 2026-11-27, read back with `functions list`. Check `BB` is therefore the migration push ALONE, and the user folded it into `AX`: one push, three migrations, three plans' checks in one report. `AX`'s decide-when warning is spent (plan 61 step 4 has deployed). `BB` CANNOT BE RUN IN FULL — q7's before/after row counts need the SQL editor this project cannot use, so NO ROW HAS BEEN OBSERVED TO GO and the prune is unexercised in the wild, the same shortfall as `AX`'s second half, `AU` and `AF`'s measurement 2. The derivation test checks EVERY table, not every `user_id`-bearing one (q3's single `api_cache` exclusion is what forces that reading), and finding 1 landed as an ASSERTION rather than a convention. Previously: **SIGNED OFF 2026-11-20, the day it was written, all eight as recommended — but re-reading the answers together found that this plan's own green test must not be read as proving deletion is complete. Three steps, one migration the user applies, one deploy**

`prd/48` (deleted — see the citation key). **Brought by the round, not inherited** — which makes
ten of the last twelve rounds carried by their own candidate. Found by checking whether
`delete-account`'s `OWNED_TABLES` covers the schema, which is a thing no test does.

**Measured:** eleven tables exist; **ten carry a `user_id` column** and `OWNED_TABLES` lists
**eight**. Missing: `mal_oauth_sessions` and `mal_session_handoffs`. `api_cache` is the eleventh and
is excluded on purpose, with three stated reasons and a test asserting the string's absence.

**What the writing found:**

- **There is no live leak, and the defect is in the guarantee.** Both missing tables cascade, and
  `delete-account` deletes the `auth.users` row first. But the function's own header says the sweep
  exists *so that deletion does not depend on a cascade being configured the way it is today* — and
  it fails at that one job for two tables out of ten. A no-op belt is not the finding; a belt with
  two missing notches nobody can see is.
- **The failure mode is user-visible and inverted.** `remaining` is rendered into a sentence the
  user reads (`accountRepository.ts`:156). A table absent from the list can never appear in
  `remaining`, so **the user is told the deletion was clean about tables nothing checked.** The
  function reports a guarantee it does not verify.
- **`mal_oauth_sessions.user_id` is NULL for the sign-in variant** (`20260807000002`:46-48 says so),
  so those rows cascade from nothing and match no `.eq('user_id', …)`. **Every "Continue with
  MyAnimeList" ever started has left a row no account deletion will remove** — the one place in the
  app where "delete everything" demonstrably leaves something behind, and **adding the table to
  `OWNED_TABLES` cannot reach it. Only a prune can.**
- **Neither table is pruned, anywhere.** Two `cron.schedule` calls exist (the monthly sync and the
  `api_cache` prune); neither touches these. Both functions mark rows `used: true` and leave them.
  The schema comment calls them "Short-lived rows" — true of the validity window (10 minutes, 2
  minutes), false of the lifetime. **The repo plainly knows the prune idiom; it was applied to the
  cache and not to these.**
- **The retained `code_verifier` is spent, so this is hygiene and honesty, not secret retention.**
  Those rows hold `state`, `code_verifier`, `platform`, `return_origin` and three timestamps — **no
  identity, no MAL id, no email, no token.** Not a forget-me breach and not a guardrail #6 category.
  Written down because the opposite claim would be easy to make and wrong.
- **No test holds the list to the schema**, which is how both were missed. `deleteAccount.test.ts`
  has four tests, all worth having, none comparing `OWNED_TABLES` to what the migrations create. The
  list drifts by construction, and two of ten have already gone.
- **`api_cache`'s exclusion constrains the new test's design.** A naive "every table must be listed"
  fails on it immediately, so the test must distinguish *deliberately excluded* from *forgotten* —
  which means a map from table to written reason, failing when a table is in neither that nor
  `OWNED_TABLES`. A bare skip-list would pass the same test while recording nothing.

**q1 is the one asked alone and it decides whether the plan has one half or two:** the sweep cannot
reach a null-`user_id` row and the prune does not make the report honest, so **neither half covers
the other** and (a) takes both.

**Out of scope:** the cascades; `api_cache` on deletion; making `mal_oauth_sessions.user_id`
`not null` (it is null for a structural reason and this would break the sign-in variant);
**deleting a handoff row at exchange time instead of marking it `used`** — the better long-term
shape, but it touches a credential path and is its own sign-off.

**The check is the user's**, in the SQL editor, and **needs its before-figures**: two expired-row
counts that must go to zero after the prune's statement is run by hand, and
`select count(*) from mal_oauth_sessions where user_id is null` which must fall. A count already at
zero would pass for the wrong reason.


**SIGNED OFF 2026-11-20, the day it was written, all eight as recommended. The answers are in
`prd/48`'s own `## SIGNED OFF 2026-11-20` block**: q1 **(a)** both halves (asked alone), q2 **(a)**
the test parses the migrations, q3 **(a)** an exclusions map carrying reasons, q4 **(a)** daily at
04:00 UTC past `expires_at` + 1 day, q5 no (the handoff row is still marked `used`, not deleted at
exchange), q6 **(a)** both tables listed, q7 **(a)** before-and-after counts, q8 **(a)** the comment
corrected in place.

**Two things the re-read of the answers together produced, and the first is the one to carry:**

- **A GREEN COMPLETENESS TEST MUST NOT BE READ AS "DELETION IS COMPLETE".** q2's test and q1's prune
  half do not meet, and no question said so. The test compares `OWNED_TABLES` to the tables the
  migrations declare, so under q6 both missing tables are listed and **the test goes green** — while
  the defect that actually leaves rows behind, a **null** `user_id` that cascades from nothing and
  matches no `.eq('user_id', …)`, is invisible to it. A future nullable-`user_id` table would
  re-create this exact defect with the test still passing. **So the test's header must say what it
  does not prove**, and the exclusions map's format must make a nullable-`user_id` table be
  acknowledged in writing. Only q7's live counts prove the prune. This is the same defect as
  `delete-account` reporting a clean sweep over a list nothing verifies — one level up.
- **One cron job, not two.** `20260812`:85-89 is the idiom and its `$$ … $$` body takes both deletes
  separated by a semicolon, so the plan ships one job named `prune-oauth-transients`: one name in
  `cron.job`, one thing to unschedule, two tables that are the same concern on the same cadence.

**Feasibility verified rather than assumed:** `__tests__/markAllWatched.test.ts`:285-288 already
reads migration SQL from disk, so q2 extends an existing idiom to a directory scan. And
`20260807000003_service_role_grants.sql`:8-9 grants `service_role` all four verbs on both tables, so
the sweep has the grants it needs and `isMissingTable` already covers an unapplied migration.

**Do not re-sell this as a privacy fix.** There is no live leak — both missing tables cascade — and
the rows that genuinely outlive every deletion carry **no identity, no MAL id, no email and no
token**. It is hygiene and honesty: a user-facing sentence calls a deletion clean over tables
nothing looks at.

# Plan 60 — The path the caller writes · **SIGNED OFF 2026-11-20, the day after it was written. Eight of nine as recommended; q5 is the exception and the user took the LOOSER bound after being shown the PRD's reason for rejecting the tighter one was false — so do not re-add the multiple-of check. Five steps, nothing in it blocked on anyone**

`prd/46-the-path-the-caller-writes.md`. One handler, three branches, one new import-free module
under `supabase/functions/_shared/`, its `__tests__/` mirror, and one sentence in `SPECS.md` §4. No
migration, no client change, no `api_cache` key change.

**The answers are in `prd/46`'s own `## SIGNED OFF 2026-11-20` block**, which is where to read them
rather than here: q1 **(a)** one import-free `_shared/discoverRequest.ts` (asked alone), q2 **(a)**
the four `seasonTiming.ts`:14 literals, q3 **(a)** `Number.isInteger` and 1000–9999, q4 **(a)**
allowlist `'all'` alone, q5 **(a)** integer 0–9,999,999 — **not (b)**, q6 **(a)** a string, trimmed,
capped at 200, no charset rule, q7 **(a)** one developer-voiced message, q8 **(a)** a direct-import
unit test, q9 **(a)** one `SPECS.md` §4 sentence.

**Four things a builder must carry, and the first is the one that will otherwise be "fixed" back:**

- **q5 declined the tighter bound with its blocker already removed.** The PRD's written reason for
  not recommending `offset % BROWSE_PAGE_SIZE === 0` — that the "View all" cursor is not guaranteed
  aligned — **is false, and the sign-off measured it**: `usePaginatedDiscover` is the only non-zero
  producer, it starts at 0 and only ever adds `BROWSE_PAGE_SIZE`, and `fetchDiscoverPage` (every
  other caller's path) passes no options and always sends 0. **Every offset the app can produce is a
  multiple of 25**, and 400,000 scroll pages would be needed to reach q5(a)'s bound. The user was
  told that and chose the looser bound anyway, so **a future session that re-derives the alignment
  fact must not read it as licence to add the check.** What is accepted: `offset=37` is admitted and
  nothing produces it. One consequence — **the shared module needs no page-size constant at all**;
  `BROWSE_PAGE_SIZE` stays in `index.ts`:10.
- **q2(a) and q3(a) together close the traversal by construction, not by inspection.** With four
  season literals and an integer year, the path contains **no caller-supplied string at all** — so
  `..`, `%2e%2e`, `#` and `?` are unreachable because there is nothing for them to be *in*. The four
  cases stay in the test and **will pass trivially, failing the season allowlist**. That is correct:
  they are there so that swapping a domain check for a character filter fails loudly.
- **q7(a) and q1(a) pull apart on granularity, and the no-echo obligation settles it — an
  interaction neither question contained.** The siblings' message is **field-specific**
  (`'id must be a number'`); one validator returning one answer gives **one** message for every
  refusal. The single message is a *requirement*, not a compromise: a per-field message would widen
  the validator's signature to carry a reason nobody reads, and it would **name the rejected value**,
  which q7's standing obligation forbids under every option. The malformed-body 400 shares it.
- **q6(a)'s 400 cannot live inside the validator.** `req.json()` throws before the validator sees
  anything, and the validator takes `unknown`, not a `Request` — so it is a `try`/`catch` in
  `index.ts`, and the module is the obvious wrong place to reach for.

**Criterion 5 was measured rather than asserted**, component by component, because it is the one that
could have failed silently: `year` integer 1000–9999 against the constraint's `[0-9]{4}` (exactly
equal), `season` four literals against `[a-z]{1,10}` (tighter), `rankingType` `all` against
`[a-z0-9_]{1,40}` (tighter), `offset` 0–9,999,999 against `[0-9]{1,7}` (**exactly equal — both max
9,999,999**). And no legitimate request is refused: `currentSeason()` gives 2026, `nextSeason` can
reach 2027, both inside range.

**The signature the answers imply is written out in the PRD** so step 1 is not designed twice — it
returns `null` (never a throw, never a reason string), `offset` is non-optional on the way out so
the gate owns the default and `body.offset ?? 0` leaves `index.ts`:21, and the module's type
replaces the local one at `index.ts`:12-15 rather than sitting beside it.

**Round thirty was carried by the inherited candidate for the second round running** — brought by
round twenty-nine, offered then and not taken. The user also **declined the `_shared/cors.ts` fold a
second time**, in this round's asking, so that wildcard origin stays a note and is not a candidate.

**What the verification found, in the order it matters:**

- **The widening is already owned, and this is the entry plan 55 deliberately created.**
  `mal-push`:22 annotates its body without checking it, `:27` interpolates `target.malId` into a MAL
  path with the user's **bearer** on a **PUT**, and `target.status` reaches MAL unvalidated against
  SPECS.md §8's named three — **all of it is `prd/41`/plan 55, signed 2026-11-18 and unbuilt**, whose
  **In** list opens with "`mal-push/index.ts` — the validation gate" and whose **Out** list says in
  as many words that `mal-discover` gets "its own entry in 'What is still owed'". **So the one thing
  this plan must not do is fold the push in**; the only thing that crosses is *shape*, which is q1.
  **Check a signed-but-unbuilt plan's Scope before widening any candidate** — that is the reusable
  half, and it is the first time a round's own widening has been caught this way.
- **The traversal is real, measured, and escapes `/v2` entirely**:
  `year = '../../../../users/@me/animelist/x'` fetches `https://api.myanimelist.net/users/@me/…`,
  not a path under `/v2`.
- **`%2e%2e` normalises too, so the cheap fix is unsound.** A check that rejects a literal `..`
  substring does not work. This is the single line a builder must carry, and the test must contain
  the case for it. A `#` also truncates the path (the fragment is never sent) and a `?` injects a
  genuine extra query parameter — our own `fields`/`limit`/`offset` cannot be overridden, since they
  are written with `searchParams.set`, but one we never set can be added.
- **The host cannot be changed, and the carried entry never said so.** `//evil.example.com` parses
  as a path, not an authority. **This is not SSRF to an arbitrary origin**: the blast radius is
  MAL's public surface and nothing else — no list, no token, and `users/@me/*` answers 401 to a
  client-id header. Recorded so a sign-off is not asked to price it as something it is not. What
  survives the discount is our `MAL_CLIENT_ID` steered at paths we did not choose, plus an unbounded
  `offset`, which is guardrail #3's §6 burden duty — the obligation with no number in it.
- **The precedent the entry cites is the weaker of the two in the repo.** `typeof x === 'number'`
  (the two siblings) admits `NaN` and `Infinity`, which reach MAL as `anime/NaN`. **`mal-import`:135
  is the shape to copy** — `Number.isFinite` *and* a cap at 100.
- **The allowlist is already written down twice, as data, which is what makes the plan small.**
  `20261023000000_api_cache_browse_key_shape.sql`'s `check` constrains the key to a four-digit year,
  `[a-z]{1,10}` season, `[a-z0-9_]{1,40}` ranking type and `[0-9]{1,7}` offset, and
  `seasonTiming.ts`:14 types the season as four literals. **So the database already refuses what the
  Edge Function accepts** — the constraint is the stricter boundary and the one a caller cannot
  reach. That migration's own "nothing user-typed reaches it" is true of the *client's* key and
  false of the *function's* body.
- **The real client value space is four seasons and exactly one ranking type** — `discover.tsx`:70
  is the only `RANKING` call site and sends `'all'`. Which is why q4's recommendation needs no
  vendor read: `docs/research/mal-api-v2-fields.md` documents `media_type`'s seven values and says
  **nothing** about `ranking_type`.
- **A 400 from this gate is user-visible prose by construction.** `edgeFunctions.ts`:34 wraps a
  non-2xx body in `UserFacingError` whenever `isUserFacingEdgeStatus`, and that predicate is **true
  for 400** — so the siblings' `'id must be a number'` would be shown verbatim if it ever fired.
  That makes the wording a decision (q7), with one obligation under either answer: **the message
  must not echo the rejected value back.**
- **A pure import-free `_shared/` module can be unit-tested by Jest for real, and that is not the
  usual pattern.** Four Edge Function tests read source *as text*; **`__tests__/oauthOrigin.test.ts`:9
  imports `../supabase/functions/_shared/oauthOrigin` directly**, because that module is written
  "free of imports and of `Deno.` globals" precisely so it can be. **A text assertion proves a check
  is mentioned; an import proves it is right** — which is why q1 and q8 interact and are asked in
  one round.

**Two entries this sitting leaves behind**, both in "What is still owed" with their reading paid for:
the `typeof id` loosening in `mal-anime-detail`:16 and `mal-recommendations`:31, and the
`api_cache` value-level poisoning finding.

# Plan 59 — The refresh that never comes back · **SIGNED OFF 2026-11-19, the day it was written, all nine as recommended. The re-read of the answers together found that q2's answer, taken literally, re-creates the permanent spinner this plan exists to remove — so the failure line gets its OWN state in the shared slot. Five steps, the first buildable thing on this file after plan 52**

> 🧹 **When this plan lands, delete `prd/44` in the same sitting** (plan 58's PRD, kept only because this plan's `prd/45` cites it once). Decided 2026-11-23 — see the banner's table.

**The answers are in `prd/45`'s own `## SIGNED OFF 2026-11-19` block**, which is where to read them
rather than here: q1 **(a)** the rejection is in scope (asked alone), q2 **(a)** the existing notice
slot, q3 **(a)** only a requested failure speaks, q4a **(a)** mapped cause + a standing clause about
the screen, q4b **(a)** no Account escape, q5 **(a)** cleared at the next load, q6 **(a)** both
lines, q7 **(a)** the fold comes in last, q8 **(a)**, q9 **(a)** `src/domain/`.

**Three things a builder must carry, all three found by re-reading the answers together rather than
by answering anything:**

- **The failure line must NOT be written into `recomputeMessage`, and "reuse the existing notice
  slot" read literally says it should be.** The header is
  `state.kind === 'LOADING' || recomputeMessage !== null` → spinner, else the refresh button
  (:411-414). A *persistent* sentence in that variable therefore **keeps a spinner where the button
  belongs** until the next load — criterion 2 failing, and the permanent-spinner symptom reappearing
  in a new form. **The slot is shared; the state is not** (`failureNotice`, rendered in the same
  place). **Fourth multi-answer sign-off running to produce a decision no question contained.**
- **q4a's standing clause is false over an empty list, and an empty READY list is a real state**
  (`fetchRecommendations`:122-123 stores one deliberately). So the clause is conditioned on
  `hasVisibleList`, **defined as the READY state's own series count, pre-filter** — a
  filtered-to-nothing list still has a previous list, and filter emptiness has its own `EmptyList`
  with "Clear filters". That is step 1's sharpest test case.
- **`onRetry={load}` comes into scope**, exactly as the PRD's finding 7 said it would if q1 moved
  the signature. `load` now takes a semantic flag, and `onRetry={load}` → `onPress` hands it a
  `GestureResponderEvent`, so `requested` reads `undefined` — **an explicit Retry classified as
  unrequested.** Harmless today (Retry is pressed from the ERROR state, which reports regardless),
  but `onRetry={() => load({ requested: true })}` lands **in the same step as the signature
  change**.

**Two resolutions recorded rather than asked.** q8(a) does not replace the per-step checks —
`CLAUDE.md`'s "every step ends with a check the user runs" wins, so q8(a) is read as *how* they are
run (one sitting, network off). And the fold's sentence is **fixed, not mapped**: the repository
catches inside itself, so the dialog never holds the error, and `userFacingMessage` would have a
popup about one season saying "Can't reach the server…" beside a cover image that also failed.

**The module signature the answers imply, so step 1 is not designed twice:**
`recomputeNotice({ requested, hasVisibleList, cause })`, where **`cause` is already user-facing** —
mapping happens at the boundary, never in the pure function, because a caught rejection is an error
object for `userFacingMessage` while a `FAILED` event carries the string
`DiscoverRepository.ts`:265-267 built from `e.message`, which q4a(c) rejected. That path supplies
its own fixed cause and the pipeline's text never reaches the slot.

**Steps, as signed off.** 1 — the pure module and its test (check: `npx jest` on it, green).
2 — `load()` gets a `catch`; a first load reaches the existing "Try again" view, a keepVisible
failure stops the spinner and gives the button back, saying nothing yet (check: network off, cold
tab reaches "Try again" within seconds; a refresh returns the button). 3 — `requested` threaded,
plus the `onRetry` fix (check: network off, arrival with a stored list says nothing and leaves the
button pressable). 4 — the notice renders, its own state in the shared slot, clause conditioned,
cleared at the next load, stacked above the generator notice (check: network off, refresh — list
stays, one line appears, **the button is still a button**; network on, refresh — the line goes).
5 — the fold (check: network off, tap a season's title — the popup says the details couldn't be
loaded).

`prd/45-the-refresh-that-never-comes-back.md`. The carried candidate — the one round twenty-eight
left behind — chosen by the user over the two `mal-discover` options this round brought. The surface
is `app/(tabs)/recommend.tsx` (one function, one branch, a second piece of state and one line of
JSX), one new pure module in `src/domain/` with its test, and — q7 having come back (a) —
`EntryImageRepository.ts` plus `EntryImageDialog.tsx`. No migration, no Edge Function, no MAL call, no change to what the
recommendation pipeline computes.

**What the verification changed, in short — the entry was right about the grep and wrong about the
fix, which is the eighth round running that the carried entry has not survived close reading.**

- **The screen is not missing a surface.** `recomputeMessage` already renders a one-line notice
  above the list (`recommend.tsx`:687-691, plan 9 step 3's own idiom), and the `FAILED` branch at
  :209-215 **clears it** rather than writing into it. So "add a `Snackbar`" is probably the wrong
  answer, and `discover.tsx`:205-208 argues against it outright — a Paper `Snackbar` is a Portal,
  this screen carries **five** Portal dialogs, and the one that wins is invisible behind the other
  on a phone.
- **The worse defect, and the one the entry does not mention:** `fetchRecommendations` has **no
  `try`/`catch` anywhere in it** and `load()` calls it without `await` and without `.catch()`. Its
  first two statements reject when the Postgres read fails (`retry: 1`, so within seconds). Offline,
  **a first load sits on "Loading…" forever** with no error and no retry, and **a refresh leaves the
  header's `ActivityIndicator` permanently where the refresh button was** — so the screen cannot be
  retried without navigating away, and the spinner's own comment says it is there to suppress a
  second refresh. The branch that would report is unreachable for the common failure.
- **The silent branch has two callers and only one is a request** — `refreshFromMal` (:248) and the
  hydration staleness recompute (:238). `keepVisible` is true in both, so the obvious one-line fix
  would greet a user who just opened the screen with an error about work nobody asked for. It needs
  a `requested` flag, not a message (q3).
- **The two tabs on this one screen disagree**, which is plan 58's shape inside a single file: Catch
  up has `LoadFailure` wired properly at :630-640 with `userFacingMessage`, a retry and an
  `isSessionError` escape; Recommended has the hole.
- **The better message belongs to the path that says nothing.** A `FAILED` event's string comes from
  `DiscoverRepository.ts`:265-267, which interpolates `e.message` — exactly what `errorMessage.ts`
  exists to keep off screen — while a *caught* rejection is an error object and can go through
  `userFacingMessage`.
- **Two notes, deliberately out of scope:** `onRetry={load}` (:702) is passed straight to `onPress`,
  so `load` is called with a `GestureResponderEvent` as its `opts` — harmless only because both
  options read as `undefined`, and the `() => void` prop type is what hides it; and the fold, which
  is a **false statement rather than a silence** — `EntryImageDialog.tsx`:76-79 renders a failed
  fetch as "No summary available for this one.", a claim about MAL's data.

**Two things a sign-off must not take at face value.** q2's recommendation (reuse the notice slot)
contradicts the entry that produced the plan, so read `discover.tsx`:205-208 rather than the
recommendation. And q1 is the one asked alone: if it comes back (b), criteria 1 and 2 are
unreachable and the plan collapses to one branch and one line of JSX — the permanent spinner, the
only symptom here that costs the user the screen, would stay.

# Plan 57 — Two icon slots pointing at the wrong file · **SIGNED OFF 2026-11-19, the day after it was written, all seven as recommended: (d) cut the A by script, (a) delete the favicon copy. The sign-off's re-measurement changed nothing material — the first time in nine rounds — but it found that the pixel count is resampler-dependent, so step 4's assertions take a tolerance**

`prd/43-two-icon-slots-pointing-at-the-wrong-file.md`. Both halves are `prd/33` follow-ups:
`monochromeImage` points at a chevron that is not this app's mark, and `web.favicon` points at a
byte-identical copy of `icon.png`. **Five steps, two of them one line each.** No app code, no domain
logic, no migration.

**What the verification found, and three of the five are new:**
- **Q9's option (c), "cut a real monochrome from the AT lockup", is not a cut.** Three reductions of
  `assets/icon.png` were rendered in the sitting: the **>205 luminance band** gives a clean **A**,
  the sakura and the tile frame — **the T is absent**, being a warm mid-band stroke; the **<110
  band** gives the character silhouette; and **light ∪ saturated-warm**, the obvious way to recover
  the T, drags in **the whole coral half of the background**. There is no vector master
  (`icon.png` is a 2048² raster, `mark.webp` derives from it), so (c) means **drawing**.
- **A fourth option, measured:** the **A alone** is extractable by script — largest connected
  component of the light band inside a 40px frame margin, **11,685px against a next-largest of 713**
  (a 16:1 margin, so no tuning knob), bbox 185 × 240 of 432, fitted to the 66dp safe zone at
  **7.6% ink coverage against the placeholder chevron's 7.1%**, legible at 48px. **It is the
  recommendation**, with "drop the slot" as the honest fallback.
- **`build_plan.md` was telling a reader to undo the right answer.** Its plan 47 step-3 bullet still
  said the foreground's inset is 29.3dp and must not be "fixed" back to 21. **The shipped asset is
  21dp** (alpha bbox `(84, 84, 348, 348)` of 432, measured), Q8 having been struck and re-decided
  *before any asset was cut*. **Struck in the sitting**, not left as a step.
- **No vendor read, breaking a five-round streak.** `docs/research/android-adaptive-icon.md` already
  holds the monochrome layer's framing (same 66/108 as the colour layers), that **no source states
  what it should contain** ("only that it is 'tinted'"), that **Android 16 QPR 2+ themes icons for
  apps shipping no monochrome at all**, and the whole `web.favicon` pipeline. Cited, not re-fetched.
- **The favicon's mechanics, from that same file:** the source is resized to **48 × 48** before the
  `.ico` is written at `[16, 32, 48]`, so the 2048px source is discarded above 48px; **a missing
  source is a warning, not a build failure**; and a `public/favicon.ico` would **win outright** —
  a real third option, declined in q4 because it stops following the artwork.

**Two things for the sign-off and for whoever builds it:**
- **q1 is the only real fork.** (b) makes this a two-line plan; (d) makes it a four-step one.
- **The check folds into plan 47 step 5**, which is owed anyway — one uninstall and one
  `npx expo run:android` instead of two. **Safe specifically because the surfaces are disjoint**:
  the ordinary launcher icon is plan 47's work, the themed icon is this plan's. **That is the
  condition, not a hope** — if anything here ever touched the colour layers the checks come apart.
  **Plan 47 step 4's test is a dependency**: this plan extends it rather than writing a second test
  over the same assets.

# Plan 56 — The half-watched show that votes like a finished one · **SIGNED OFF 2026-11-19, the day it was written, every question as recommended. The re-read of the answers together found a THIRD `WONT_WATCH` reading that looks better than both of q1's and must not be built, and a second surface where the negative half weakens**

**The answers are in `prd/42`'s own `## SIGNED OFF 2026-11-19` block** — q1 strict `WATCHED`, q2
`DEPTH_BONUS = 1`, q3 additive (max weight 4), q4 all four taste axes, q5 required `entries`, q7 plan
45 first. **q6 and q8 were not asked**: verification confirmed both premises by direct quote, so the
recommendation is the answer, and reopening either goes back to the user as its own plan.

**Two things from the sign-off that a builder needs and the PRD body does not have:**
- **`watched / (watched + unwatched)` — excluding refused entries from the denominator — must NOT be
  built, and step 2's comment has to say so by name.** It appears to dominate both of q1's options
  (the all-`WONT_WATCH` series divides `0/0` and stays at today's weight; a 5-of-6 with one recap
  refused reads 1.0 not 0.833). It fails on the configuration that decides it: **1 watched, 5
  refused also reads 1.0**, handing the full finished-bonus to an unrecorded bail. Strict reads that
  series at 0.167, which is the correct taste reading.
- **The negative half weakens at the `score > 0` filter too, which criterion 4 did not name.**
  `normalize` divides by the pool maximum, raising the positive half raises that maximum, so a
  net-negative candidate lands closer to zero and is **more likely to clear**
  `rankCandidates`' `.filter((r) => r.score > 0)` — the filter whose comment calls it "the whole
  point of learning from dropped series". The check's step 4 already watches for the symptom;
  `DEPTH_BONUS = 0.5` is the answer if it fires.

**Also recorded: q1 had to be asked twice.** The first answer was "yes", which q1 has no slot for —
it picks between two readings. The distinguishing fact was put again rather than inferred, which is
plan 43's q1 lesson applied: **when an answer could have come from either option, ask again.**

`prd/42-the-half-watched-show-that-votes-like-a-finished-one.md`. `prd/31` q3 option (c), answered
"(a) for this plan, (c) as a follow-up" on 2026-11-18 — so this plan was *commissioned*, not found.

**Three steps: the sign-off, one weight expression with its three call sites and the re-derived
proof, and the tests.** Pure domain code in one file plus four call sites in its one caller. No
payload, no network, no migration, no Edge Function, **no model call and no new stored column**.

**The defect in one line:** `buildTagAffinity`'s positive loop reads **one** field — `liked` — so a
show the user finished over six seasons and an imported `WATCHED_PARTIAL` sitting at **0/5** both
contribute `DEFAULT_WEIGHT = 1`. Nothing in the positive half reads a single `watchState`.

**The finding that makes it a defect plan rather than a tuning one, and it is the repo's own words:**
`tasteBucketOf` (`src/domain/tasteProfile.ts`:165-169) **excludes `WATCHED_PARTIAL` from the model's
neutral bucket for exactly this reason** — *"it covers everything from 4/5 seasons down to 0/5, and a
plan-to-watch import sitting at 0/5 is not a watch signal"* — while `isRecommendationSource` hands
that identical series to the ranker as a full watch vote. **Two consumers of "what has this user
watched", one library, opposite answers.** The model drew the line categorically because its
fingerprint cannot afford to move; the ranker can afford a continuous version.

**Four of the carried entry's claims did not survive the verification, and the fourth inverts the
design:**
- **`drop_reason` is barred from the ranker by a decision written down twice** —
  `src/domain/dropReason.ts`:9-13 (*"The ranker never reads these directly"*, with the `Shounen`
  wipe-out as its reason) and `prd/7`:161-164's **Explicitly out** list. So the signal has **two**
  inputs, not three, and q8 asks the user to confirm the bar rather than letting a session lift it.
- **"How far the user got" is already in the app** — `droppedPenaltyWeight` on the negative half
  since plan 16, and `dropPointBucket` in the model payload for dropped shows. What is missing is
  the **positive** side only.
- **`WONT_WATCH` is a decision, not an input**, and the two precedents disagree: `isResolved` counts
  it as progress (`droppedPenaltyWeight`, `dropPointBucket`, both deliberately), `seedMalIds` uses
  strict `WATCHED`. It matters because an all-`WONT_WATCH` series derives as **`WATCHED`**, so an
  `isResolved` numerator would hand the maximum bonus to a show the user never watched. **q1,
  recommended strict.**
- **The shape must be copied INVERTED.** `droppedPenaltyWeight` runs *downward* from 1. A positive
  weight that runs downward from `DEFAULT_WEIGHT` breaks step 1 of `DROPPED_GENRE_WEIGHT`'s proof
  (`positive >= 1`), hence step 4's bound, hence the `Shounen` wipe-out
  `__tests__/recommendations.test.ts`:702 exists to prevent. **A bonus upward from `DEFAULT_WEIGHT`,
  never a discount below it** — a non-negative addend keeps step 1 true *by construction*, which is
  what makes the plan cheap.

**Three things another plan needs from this one:**
- **A depth term may never reach `tasteFingerprint`.** Its comment (`tasteProfile.ts`:273) rules out
  *"season progress short of completion on anything not dropped (a tick from 3/5 to 4/5 changes no
  bucket, so it must not cost a model call)"*, which is `prd/7`'s criterion 7. **The fingerprint, not
  the prompt, is what forbids it.**
- **The MAL half is already depth-aware** — `seedMalIds` seeds the root plus each `WATCHED` entry, so
  a 1-of-6 series already contributes fewer recommendation sources. The taste half is the only one
  with no depth in it, which is what keeps the 60/40 split out of scope.
- **The flattening is not eliminated, it is made contingent on the library.** A library whose source
  series all have the same depth has a constant positive half again, at `1 + DEPTH_BONUS`. **And that
  uniform case is not inert:** a constant positive half against an unchanged penalty scales the
  negative half's relative force by `1/(1 + DEPTH_BONUS)` — ×0.5 at the recommended bonus. That is
  the one side effect that is not simply an improvement, it is in the only direction
  `DROPPED_GENRE_WEIGHT`'s comment permits ("tune it down, never up"), and compensating with a higher
  ceiling is forbidden.

**Build order: plan 45 first.** Nothing in the code conflicts, but this plan falsifies the **wording
of plan 45's check** ("if you have never used the heart, `source` almost certainly was flat"). The
two are complementary — **45 stops a flat axis spending weight; 56 stops the axis being flat** — and
after 56 lands, 45's exact-equality predicate will fire less often, by its own deliberate choice of
equality over a tolerance.

**Eight open questions, each with a recommendation. Two have real stakes:** q1 (`WONT_WATCH` as
progress or not) and q2 (`DEPTH_BONUS`, with a derived table of five figures per candidate value —
the recommendation is **1.0**, and **2.0 is refused** because it equals the liked gap and a heart is
the only thing the user said on purpose). q3–q5 are shape; q6–q8 each confirm a written decision and
can be answered together. **Criterion 3 is what makes the step reviewable:** every expected figure in
`__tests__/recommendations.test.ts` stays put, because `entries: []` weighs exactly
`DEFAULT_WEIGHT` — so a moved figure is a defect in the change, not a cost of it.

# Plan 55 — The export that says nothing happened · **SIGNED OFF 2026-11-18, the day it was written. q1's read found a THIRD ceiling nobody had modelled — a 150s request idle timeout, the same on free and paid — and it is reachable at this user's own N, so batching is required and criterion 7 is unconditional**

> 🧹 **When this plan lands, `prd/38` becomes deletable — but not automatically.** This plan's `prd/41` cites it once, and `prd/15` (the standing §3(c) record `CLAUDE.md` cites, and no plan's working document) cites it twice, so those two citations have to be re-pointed deliberately. Decided 2026-11-23 — see the banner's table.

**Seven steps, against the two the PRD guessed at before q1 was read.** Every answer is in
`prd/41`'s own `## SIGNED OFF 2026-11-18` block; what follows is only what another plan needs.

**The reading is `docs/research/supabase-edge-function-limits.md`** (step 1, done 2026-11-18).
**Three things from it that other work will want**, because they are facts about this whole backend
and not about the push:
- **The binding ceiling for any Edge Function that answers only at the end is the 150-second
  *request idle timeout*, not the 400s wall clock and not the 2s CPU budget.** CPU **excludes async
  I/O** — four official wordings — so an I/O-bound loop burns wall clock at ~1s/s and almost no CPU.
  The idle timeout is **the same on free and paid** and nothing resets it. Any future function that
  loops over network calls before responding inherits this, `mal-import` included.
- **A timed-out invocation returns 504 with an EMPTY body**, which walks straight past
  `edgeFunctions.ts`'s `UserFacingError` branch (it needs a `detail`, and `context.clone().json()`
  throws on empty) and lands on the caller's fallback string. **Any screen whose fallback asserts
  something about state is wrong in exactly the way this plan's does.**
- **A function is NOT torn down when the client disconnects** — the drop-cancel hook is commented
  out behind a `FIXME` in the runtime source. **This project is on the FREE plan**, so the worker
  dies at 150s and nothing lands behind the message. **On a paid plan it keeps running for up to a
  further 250 seconds.** Recorded as a **migration hazard**: moving this project to a paid plan
  makes this class of defect worse, and nothing else in the repo would say so.

**Two corrections the sign-off made to the PRD's own text, and both were mine** — the fourth round
running where the error was in my candidate description rather than in the carried list:
- **Executing Edge Function code in Jest is NOT a new pattern.** `__tests__/oauthOrigin.test.ts`:9
  imports `supabase/functions/_shared/oauthOrigin` directly, and that module is written "free of
  imports and of `Deno.` globals" precisely so it can be, **"instead of having its source text
  asserted against the way `__tests__/deleteAccount.test.ts` is forced to."** Deno writes the
  specifier with the `.ts` extension, Jest without; no `moduleNameMapper` needed. **This is the
  repo's preferred shape for any testable Edge Function logic** — reach for it before source-reading.
- **`malPutAuthed` has exactly one caller**, not four. The PRD argued against touching it on a cost
  that does not exist. It was still left alone, but on layering grounds.

**What a builder needs to know before starting:** the chunk size in step 3 is **derived on paper**
from the reading's `N ≳ 150 / L` and the derivation goes in the commit — it is a bound, not a
guess. Step 5's test imports and executes the new `_shared/pushTargets.ts` and runs the mutation bar
per guard. Step 7's check **writes to the user's real MAL list**, which is the feature working.

`prd/41-the-export-that-says-nothing-happened.md`. **Brought by the round, not inherited** — the
eighth time in nine. Chosen over all three entries on the carried list, which are therefore
untouched and still three.

**The defect in one line:** `mal-push` writes as it loops, so a push that dies partway has already
changed the user's real MyAnimeList list — and `app/(tabs)/index.tsx`:266 tells them
*"Couldn't export to MyAnimeList. Your list wasn't changed."* **No crafted input is needed**: a
dropped connection mid-call leaves the function running to completion at Supabase, so the push can
succeed in full while the user is told nothing happened.

**The second finding, and it is a clean inversion:** of the thirteen Edge Functions, `mal-push` is
the **only** one that reads a client body and validates nothing. Its
`const { targets }: { targets: PushTarget[] } = await req.json()` (`:22`) is a type annotation,
erased at build. Both sibling *read* proxies guard their one field; `taste-profile` and
`taste-candidates` carry 7- and 9-branch `readPayload` gates. The one *write* proxy guards none of
its three, and `malPutAuthed` (`_shared/malProxy.ts`:57) interpolates its path raw.

**Read the PRD's "stated narrowly" paragraph before signing off, because the finding is easy to
oversell.** The caller holds their own OAuth grant against their own list, so this is **not**
privilege escalation; and `manga/{id}/my_list_status` and `dropped` are both documented endpoints
and values, so §3(a)(xii) does not collapse the moment one is sent. **The bite is where a promise
lives:** `SPECS.md` §8:205/:207/:211 describe the push's scope as a property of the application, and
it is in fact a property of one client-side pure function that the Edge Function's own header
(`:2-3`) says it does not consult.

**One thing the round cleared, and it keeps the plan small:** the *field set* is already enforced
server-side — `malPutAuthed` is handed `{ status }` and nothing else — so §8:205's "never touches
score, dates, episode counts, tags, or comments" holds today and needs no new mechanism. **The field
value and the URL path are the unguarded parts.**

**Three things for the sign-off:**
- **q1 is a vendor read, asked alone** — can a serial loop of N PUTs at up to 20s each hit a
  Supabase execution ceiling? Nothing in `docs/research/` covers it. **It forks the plan's shape**:
  two steps if unreachable, three or four plus success criterion 7 if not. A q1 asked alone has now
  paid in four plans out of four. **Its other half is the user's and nothing else can supply it:
  what N does the Export dialog show on their own library?**
- **q5 is the plan's weakest part and the PRD says so.** Jest cannot execute a Deno function, so the
  precedent (`detailFields.test.ts`, `tasteProfileFunction.test.ts`) is a source-reading test — which
  tests text, not behaviour. The recommendation is to take it unless q1 puts real logic in the loop.
- **q7's check part 1 writes to the user's real MAL list.** Stated before it is run, as plan 52's
  q7 is: it is the feature working, it is idempotent, and a first-ever export genuinely sets
  statuses on MAL. Part 2 needs the network turned off while the spinner is up.

**Found by the same reading and deliberately left out:** `mal-discover` is unvalidated too —
`body.year`/`body.season` straight into a path, `rankingType`/`query` into params. A public read
proxy, no token, no write, so it is **q6**, recommended out of scope with its own owed entry.
Recorded here so it survives whichever way q6 goes.

# Plan 54 — A third entry kind · **SIGNED OFF 2026-11-18. q1 took the recommendation over the entry's own proposal: report the skipped entries at import first, map by role later if the count earns it. The exhaustiveness fix lands regardless**

`prd/40-a-third-entry-kind.md`. **Round twenty-six's pick, and the last entry on the carried
list** — offered and passed over five times before this. **With it promoted the list is empty**, so a
future round brings its own candidate or has nothing to ask about.

**Where the cost actually is, and it is not where the entry or `SPECS.md` says.**
`ImportRepository.ts`:168 and :230 run the user's whole MAL list through `groupIntoSeries`, so an
ONA/OVA/special on that list produces **no series, no reconcile row and no mention** — the one-time
seed silently omits part of the user's own list. Discover, by contrast, already names the cause
(plan 36 step 5's `NONE_GROUPABLE`). **That asymmetry is the argument, and it is in neither the entry
nor the spec.** The recommendation-yield framing both of them use was **settled and discarded by
plan 36** (`prd/20` q6), yet `SPECS.md`:166 still carries it — and still names four dropped types
when the mechanism is an **allowlist of two**, so the real dropped set is five and grows whenever MAL
adds a value.

**The finding that changes the shape of the work: adding a third value compiles clean and produces a
wrong status.** `EntryKind` is a union of two, but **all fifteen sites that read it test it as a
boolean** — no exhaustive switch anywhere. Six fall through to "season" (`series.ts`:170 numbers it
as one, :214 files it under the Seasons heading, :234 **renders it "Season 3"**, `preview.tsx`:355
and `[id].tsx`:795 treat it as episodic) and nine fall through to nothing (the `=== 'TV_SEASON'`
filters at `recommendations.ts`:111/:187, `seriesShape.ts`:25, `seriesStatus.ts`:70,
`ImportRepository.ts`:266, `recommend.tsx`:824). **Derived on paper from `seriesStatus.ts`:69-89:**
`everythingResolved` tests only the two filtered lists, so a third-kind entry left `UNWATCHED` is in
neither, the series returns `{ kind: 'WATCHED' }`, and the screen shows a **finished show with an
unticked "Season 3" in it.** TypeScript cannot catch it, which is why `prd/40`'s step 2 — make the
fifteen sites exhaustive and fix the derivation — **lands under every answer to q1, including
"decline".**

**What a third kind reaches, measured:** the two-halves vocabulary is **9 non-test and 14 test
files**; `WATCHED_PARTIAL` carries exactly four numbers and would carry six; `CountScope` gains a
fourth value and the Library a third chip; **`GLOSSARY.md`:110 defines Half as "one of the *two*
independent backlogs"**, so the project's own headword goes false; `20260807000000_series_schema.sql`:44's
`check (kind in ('TV_SEASON', 'MOVIE'))` needs an append-only migration **this machine cannot read
back**; and `shared-library/index.ts`:55's bare `string` carries the new value across the share
boundary untyped.

**The cheaper reading nobody had written down.** The two kinds are not "television" and "film" but
**two roles in the algorithm** — `tv` is chain-forming (seeds and orders the union-find), `movie` is
attaching (joins by any relation or stands alone). An ONA is chain-forming; an OVA or special is
attaching. **So "support ONAs" may need no third kind at all**, through plan 36's one seam, at the
cost of an OVA reading "Movie 2".

**No vendor read in this one** — MAL's seven `media_type` values are already settled in
`docs/research/mal-api-v2-fields.md` (and it records that `tv_special`, `cm` and `pv` appear nowhere
in that page), cited rather than re-fetched.

**Its recommendation is deliberately not the entry's proposal:** report first (name the skipped
entries at import, which produces the number six rounds of asking never had), then map if the number
earns it, and **not a third kind** — which buys truthful labels at the price of a false glossary
headword, six numbers across nine files and an unverifiable migration.

# Plan 53 — The word that names two unions · **STEP 2a BUILT 2026-11-27 — the declaration itself, which is the whole of the plan's substance: `GLOSSARY.md`'s header (a third two-meaning word, stated as two concepts sharing a field name rather than one concept in two scopes), its **Status** entry, and `docs/agents/domain.md`'s pair list taken from two pairs to three with criterion 6's `ManualStatus` value-overlap note beside it. The **Half** `_Avoid_` line is untouched on purpose and no headword was added. Check `BA`, a read. **STEP 3 IS CONDITIONAL — the pointer test is written ONLY if it fails on each file's declaration being removed separately, else q6 option 3 and no test at all** — and step 4 closes the carried entry. · SIGNED OFF 2026-11-18, all seven as recommended. q1 said DECLARE, not rename, so it is two files and no code**

`prd/39-the-word-that-names-two-unions.md`. **Round twenty-five's pick, and the first inherited
candidate in seven rounds** — the user chose it over a third `EntryKind`, the only other entry left
on the list, both having been offered and passed over four times before this.

**The collision, re-verified:** `GLOSSARY.md`:114 *reserves* the word *kind* for an entry's
season-or-movie (*"_Avoid_: category, kind"*), `series.ts`:10 uses it that way and is backed by a
Postgres column with a check constraint (`20260807000000_series_schema.sql`:44), and
`seriesStatus.ts`:15 discriminates the **status** union on a field of the same name. **Its sharpest
form is inside one file sixteen lines apart** — the union opens `{ kind: 'PLAN' }` at :15 and
`EntryStatusInput { kind: EntryKind }` is declared at :30, with no comment telling them apart. The
documented error the entry names was re-checked and holds: `progressMeter.ts`:157 and
`malPush.ts`:25 read `status.kind` and **neither imports `EntryKind`**.

**What the entry gets wrong, and it undersells it.** Its *"148 occurrences across 10 non-test files
plus 26 test files"* is not a measure of anything, because **the two unions share their values, not
just the word**: `ManualStatus` (`types.ts`:35) is `'PLAN' | 'CURRENTLY_WATCHING' | 'DROPPED' |
'WATCHED_FORGOT' | 'NONE'`, and **four of those five strings are character-identical to four of
`SeriesStatus['kind']`'s six**, so a grep for `'DROPPED'` cannot tell a manual override from a
derived status. Measured properly: **`status.kind` is 28 occurrences in 10 non-test files**, status
constructions are **12 non-test (all inside `seriesStatus.ts`) and 78 in tests**, and the identifier
tail (`statusKindLabel`, `STATUS_FILTER_KINDS`, `LIKEABLE_STATUS_KINDS`, `StatusFilter`,
`statusDotColor`'s parameter) is **38 occurrences across 10 files**. Entry-kind constructions, for
contrast: 4 non-test, 56 in tests.

**The finding that decides the plan, and it is why this is not just a rename.** `GLOSSARY.md`:71
already holds the word — *"**Status**: Where the user stands on a whole series. Six of them"* — and
there is **no glossary term "status kind" at all**, so the code coined a word for a concept the
vocabulary already names, the one thing `docs/agents/domain.md` says not to do. **And the glossary
has already answered this exact question once, the other way:** its header declares *Watched* as one
word in two namespaces, "deliberately and unavoidably", defined once each. Meanwhile **the asymmetry
settles which side could even move** — the status discriminant is **never persisted** (no `status`
column exists; only `manual_status` is stored), so renaming it touches no migration and no payload;
but `type` is taken by `series.type` and `state` by `watch_state`, leaving `status.status` or a
coinage. **The side that is cheap to rename is the side with no better name; the side with the right
name cannot be renamed.** That is the argument for declaring it, and it is not in the entry.

**Nothing a user can see**, which is why it survived seven rounds — and also why it is cheap to
finish: two files and no code if q1 answers "declare".

# Plan 51 — The grant guardrail #2 does not mention · **SIGNED OFF 2026-11-18. q1's read CONFIRMED privileges union (so three steps, cumulative test) and found a second defect: `REVOKE ALL` also destroys the column grant**

`prd/37-the-grant-guardrail-2-does-not-mention.md`. **Round twenty-three's pick, the second PRD of
that sitting at the user's request, and a candidate the round brought — the sixth time running.** The
user chose it over the two left on the list, both of which had then been offered and passed over
twice.

**Stated plainly: guardrail #2 is one of six non-negotiables, it describes the mechanism keeping a
user's MAL tokens out of their own browser, and it names the wrong mechanism.** It credits the
protection to an absence ("RLS is deny-all (no policy)") and to a view, when the thing doing the work
is a **column-level `GRANT`** it never mentions.

**What `20260807000002_mal_accounts.sql` actually does**, against what the guardrail claims:
- **There is a policy** — `mal_accounts_owner_select` at :26, `for select using (auth.uid() =
  user_id)`. "Deny-all (no policy)" describes `mal_oauth_sessions` in the same file, which genuinely
  has none and whose comment says so.
- **The base table is readable by the owning user** at :31 — `grant select (user_id, mal_user_id,
  created_at)` — so "only [the view] is ever readable by the owning user" is false.
- **The column list in that grant is the protection**, and the guardrail does not mention column
  grants at all. Only its last clause (service_role alone reads or writes the tokens) is true.

**The migration says what the guardrail got wrong, in advance**, at :23 — *"Column-level (below) is
what actually keeps the tokens hidden — a row-only policy would otherwise let a client `select
access_token from mal_accounts` for their own row, which defeats server-side custody entirely."*
**The migration is right and `CLAUDE.md` is wrong**, and `CLAUDE.md` is the file every session loads.

**Why the direction of the error is the risk, not the error itself.** It describes the real
protection as redundant, and **the plausible wrong edit is one this repo performs three times** —
`20260807000001_grants.sql`:8, `20261019000000_reconcile_reviewed_at.sql`:29 and
`20261019020000_series_drop_reason.sql`:42 all issue the ordinary table-level `grant select, insert,
update, delete on public.series to authenticated` after a column was added. Copy that onto
`mal_accounts` and — **subject to q1, which this PRD deliberately does not assert from memory** —
the token columns become readable from the owner's own browser. **No test fails, nothing logs, the
symptom is nothing at all.**

**`SPECS.md`:145 repeats it and cites the guardrail for it** ("RLS deny-all + column-restricted, see
`CLAUDE.md` guardrail #2"), so the error propagates from one file rather than having been made twice.

**The same mechanism holds up a second table, and is documented properly there.**
`20261015010000_shared_libraries.sql`:72-73 grants `insert (user_id)` and `update (display_name)`
only, and calls the grants *"a departure from every other table here and the point of this block
rather than boilerplate"*, explaining that **a client that cannot name the `slug` column cannot
choose a predictable one** and that **a slug can never be changed**, which is what makes a revoked
URL permanently dead rather than reassignable. **So `SPECS.md` §9's two load-bearing properties rest
on those two grants** — and that comment is the house style guardrail #2's replacement should copy.

**Nothing tests any of it.** 82 suites, 1163 tests, **none reads a grant.** Both shapes needed are
already in the repo: `noLibraryWipe.test.ts` walks the tree and rejects a client delete filtered by
anything but one series id, and `markAllWatched.test.ts`:288 reads one named migration and asserts
over its SQL. **The main design constraint is that migrations are append-only**, so the one-file
shape is the wrong precedent here — a later widening grant leaves a single-file assertion green.

**And the deployed state cannot be read back from this machine** (`db dump` needs Docker), which cuts
both ways: the migration text is the only ground truth a session has, **and no test here can honestly
claim the live grants are right.** Criterion 5 makes the test say so in its own comment, and q7's
check is the only thing that can test the running system — the user, in the SQL editor, as their own
user, running `select access_token from mal_accounts`, where **a refusal is the pass.**

**Criterion 7 is the one to hold onto: the code is right and the documentation is wrong.** The
temptation is to change the code so the documentation becomes true — here that means dropping the
policy to make "deny-all" accurate, which would break `mal_link_status` for the owning user and
remove a working feature to vindicate a sentence. **No migration is edited by this plan.**

**Explicitly not in it:** whether `mal_user_id` should be client-readable at all (guardrail #6 puts it
in §3(c)'s scope and `CLAUDE.md` makes that the user's decision — this plan describes where it is
readable from, it does not propose moving it); the `api_cache` policies, read while measuring and
found sound, no delete policy at all by design; and a broad RLS audit, which plan 24 already ran.

**Adjacency, named rather than hidden:** this is the second documentation-accuracy plan of one
sitting, after plan 50, and the user was told so before choosing. **Plan 50's sites are dead citations
with no behaviour behind them; this is a live security boundary**, and its deliverable is a test over
SQL rather than a convention.

# Plan 50 — The comments that cite deleted code · **SIGNED OFF 2026-11-18, all seven; q5 answered by reading `SPECS.md` §1 in the sitting. Class C grew from 6 sites to 7 — the sign-off found one the census missed**

`prd/36-the-comments-that-cite-deleted-code.md`. **Round twenty-two's pick, and a candidate the round
brought rather than inherited — the fifth time running.** The user chose it over the two left on the
list: a third `EntryKind` and the `kind` collision.

**Four steps if the sign-off takes all three classes, two if it takes A and B only** — q1 is what
decides, which is why it is asked alone. Step 1 the sign-off; step 2 the citations (Classes A and B,
one commit); step 3 the test; step 4 the claims (Class C, two commits) plus the rule into
`CLAUDE.md`'s Conventions.

**Three classes, all measured over the `.ts`/`.tsx` tree rather than estimated:**

- **Class A — seven comments cite "the plan doc's §1/§4", and `PLAN.md` has neither section.** It is
  now, by its own first line, *Phase 12 history + Phase 13 backlog*; the content moved to `SPECS.md`
  §1 (:140) and §4 (:168) with plan 2 on 2026-11-08. **This is the half my own candidate description
  did not name**, and it is the largest reader-facing cost of the three. **Why
  `specsPointers.test.ts` does not catch them:** its arm bans a comment citing a `CLAUDE.md` section
  number and works — zero offenders today, and it correctly declines to flag `displayName.ts`:6,
  where a `§` sits near `CLAUDE.md` but belongs to the agreement. All seven say **"the plan doc"** and
  name no file, so neither arm can see them — and **`CLAUDE.md` uses the same nickname twice**, so the
  habit is not an accident and will recur.
- **Class B — 12 of 527 source-path citations name a file that is not there.** Triaged, because the
  triage is the decision: **2 were never right** and point at live files (`SynopsisRepository.ts`:2
  says `src/app/series/preview.tsx`; `seriesGrouping.ts`:5 says `src/api/dto.ts`, and `src/api/` has
  only `concurrency.ts`, `edgeFunctions.ts`, `malDataApi.ts`); **4 name a Phase 8/12 deletion in the
  present tense** (`_shared/pkce.ts`:1 claims *"the two stay behaviorally identical"* about a pair
  whose other half does not exist); **5 name a deletion and say so** and are exemplary, led by
  `malLinkRepository.ts`:5's *"the old, now-deleted"*; and **1 is correct and must not be flagged** —
  `apiCacheWriteIssued.test.ts`:6's `src/PostgrestBuilder.ts` is postgrest-js's own path at a pinned
  2.112.2.
- **Class C — 4 of 12 SQLite mentions are false in the present tense, and the other 8 are correct
  history that it would be a regression to delete.** That split is why the PRD's criterion 3 has a
  **floor**: it fails if the SQLite mention count drops below eight. The worst site is
  `app/series/[id].tsx`:4 — the Detail screen's own file header — *"All writes go straight to SQLite,
  which useSeries() picks back up reactively"*, where writes now go through an optimistic TanStack
  cache to Postgres **with a rollback** the sentence does not mention.

**The sharpest single site, and the reason this is a PRD and not a prose tidy:** `accountRepository.ts`
holds two stale paragraphs, and :167 says `useIsGuest` *"only check[s] once on mount, since SecureStore
has no change-notification API"*, attributing it to `src/auth` — a directory Phase 8 deleted. But
**`useIsGuest` exists** (`guestMode.ts`:34), **`useIsLoggedIn` exists nowhere**, and
**`guestMode.ts`:32 says the opposite about it** — *"fully reactive"*. One package, two authoritative
comments disagreeing about a live hook, the wrong one resting on a storage API this app stopped using.
Its file header adds a second: *"An app account gets sync once Phase 9/10 land"*, two phases Phase 12
superseded.

**What the enforcement question actually is.** `specsPointers.test.ts` already holds the walker —
`citableSourceFiles()` walks `src`, `app`, `supabase`, `__tests__` for `.ts`/`.tsx`/`.sql`, skips
`node_modules`, returns `[path, body]` pairs — so a source-path arm is a filter over a list that
exists. **But no test can reach Class C at all**: a false present-tense claim about a deleted
architecture is not a pattern. So the plan's durable deliverable is **the rule q2 settles — cite a
file that exists, or say the thing is gone — written into `CLAUDE.md`'s Conventions**, with the test
holding only the half that is mechanical. **q2 and q4 share one implementation**, since both
exemptions are "a marker near the path."

**One bookkeeping find, and both halves are written down as facts.** `CLAUDE.md`'s "Where to read"
says *"All 34 citations were re-pointed"*; `specsPointers.test.ts`'s header says *"All 47 existing
citations"*. The tree holds **28** today. At most one of 34 and 47 was ever right and neither is the
count now — **so neither number should be cited again**, and step 2 deletes both.

# Plan 49 — An age and a version · **SIGNED OFF 2026-11-18. q1's re-read REVERSED q2: §11's numbers are verifiable-consent lines, not floor ages, so the answer is (d) — no age gate, recorded as a decision**

`prd/35-an-age-and-a-version.md`. **Round twenty-one's pick**, and the user chose the **two §4(f)
rows together** — over a third `EntryKind` and over a `kind`-collision rename the round brought.
These are the **last two open rows** of `docs/research/mal-privacy-policy.md`'s 21-protection
comparison; plan 32 closed three of the five less-protective rows on 2026-11-09, and **round ten
declined the policy-change row on cost.** This round's reading moves that estimate in both
directions, which is why it is reopened rather than re-declined.

**Why one plan.** Round sixteen's entanglement (both want the same `deviceConsent.ts` format change,
one key holding one bare ISO string) plus three more found this round: they ride the same notice
screen, they both change `consentDestination` — the function that in its own words **is** the
compliance property — and they are rows 1 and 4 of one comparison. Split, the second pays the format
change twice.

**Five findings, all verified in code:**

- **It is five presence checks, not two.** The entry names the two Edge Functions
  (`taste-candidates`:194, `taste-profile`:146). It also reaches `candidateGenerator.ts`:98,
  `tasteProfile.ts`:214, and — the one that matters — **`consentDestination`, which takes
  `accountConsented: boolean` and collapses the device timestamp to a boolean too**, on purpose,
  because "unknown is not a destination". A version turns that boolean into a comparison, changing
  the signature of the one function the whole §4(f) ordering is tested through.
- **The clause that says what the version is actually *for*, and nobody had cited it.** §14's "**data
  already collected stays under the rules in force when it was collected**" is a floor that cannot be
  met at all without knowing which version governed which data. The entry's reason (a changed notice
  is indistinguishable from the consented one) is the weaker one.
- **The consent date has never been displayed to anyone.** `privacy.tsx`:225 renders *"You accepted
  this notice on this account."* with **no date**, and no date formatter appears anywhere in `app/`
  or `src/`. So the column is a **records** value, not a UI value — which makes re-gating cheaper
  than round ten thought (no copy, no second date on screen) while leaving the §4(b) duty binding.
  **One stale comment to fix:** `consentGate.ts` says a flush would overwrite it "on the very screen
  that reports that date back to the user"; **the call site at `index.tsx`:298 gets it right** —
  "invisibly, since nothing on screen shows that date". `prd/18` criterion 2's first clause has the
  same error.
- **Two of the three account kinds have no address to notify, so §14's email half is unavailable.**
  `mal-oauth-callback`:140 creates the MAL-path account with a **synthetic** address at
  `mal-users.animetracker.app` — a domain this project does not own — with `email_confirm: true` so
  nothing ever delivers to it; `guestMode.ts`:27 calls `signInAnonymously()` with no arguments at
  all. **§14's "or by notice on the Sites" is the only universal mechanism, and the version column is
  what makes it targetable**, there being no mailing list. Nothing in the repo sends mail except
  Supabase's own auth templates.
- **Round fifteen's open question is answered by the floor itself.** It found `consentDestination`
  fires on all three auth paths and framed that as "a decision about where to ask". §4(f) asks us to
  be **no less** protective, so asking on every path is compliant and branching would manufacture a
  path that asks nothing. **Not a problem to solve — the right answer arriving for free.**

**Guardrail #6 is checked rather than assumed and does not reach either value.** An age affirmation
and a notice version are both content generated here, the same §4(f) qualifier guardrail #6 uses for
a `watch_state` or a `drop_reason` — so its standing rule about a new category of MAL-obtained data
going back to the user is **not triggered**, and the three things in §3(c)'s scope are untouched.

**q1 is asked alone: re-read §11 and §14 before designing against them?** The page's own
`LAST UPDATED` is 2026-10-16, the reading is 2026-11-08, §14 lets MAL amend at any time with no
notice period — and **this is the plan designing against §14 itself**. Three age thresholds would be
baked into user-facing copy, which is the exact shape of fact `prd/33` q1 found wrong by 3dp.
**Scoped to two sections**, not the whole policy. **The asymmetry kept from `prd/33`: five of the
seven success criteria do not depend on q1** — the version half stands whatever the re-read says, and
only the age half's numbers move.

**The recommendation that needs reading rather than taking off the list** is q2. The research file is
explicit that whether this app wants an age gate **at all** is the user's question and not a wording
fix, and **q2(d) — no gate, recorded as a decision — is live.** The recommendation is one affirmation
at **16, the highest of §11's three thresholds taken globally**, which is what lets the plan skip
geolocation entirely; a date of birth is declined as *more* personal data for no additional reach.

**Scoped out with reasons:** geolocation of any kind; the nine `not-addressed` rows (the reading is
explicit they do not breach the floor); §14's opt-out-before-a-new-purpose clause (no
purpose-varying feature and no settings surface to put it on); a re-read of the *agreement*, already
settled in `docs/research/mal-api-agreement.md`; and the contact/complaint shortfall plan 32 closed
partway. **One deliberate departure recorded:** `prd/18` criterion 7 said the notice's text does not
change — this plan changes it.

# Plan 47 — The icon that covers its own background · **STEP 3 LANDED 2026-11-17, and it re-decided Q8 before cutting anything. Steps 4 (the test) and 5 (the look, the user's) are what is left**

> 🧹 **When this plan lands, delete `prd/32` in the same sitting** (plan 46's PRD, kept only because this plan's `prd/33` cites it eleven times). Decided 2026-11-23 — see the banner's table.

`prd/33-the-icon-that-covers-its-own-background.md`. **Round nineteen's pick, and the candidate was
new that sitting** — the second round running to promote something the asking brought rather than
inherited. It is also what `prd/32` recorded as its own unknown: *"how prebuild treats the three
`app.json` icons has not been read."*

**One file is in the wrong slot.** `assets/android-icon-foreground.png` is a **byte-identical copy
of `assets/icon.png`** (md5 `ea8a3abd…`, 4,489,518 bytes) — full-bleed, 2048×2048, opaque at every
pixel — wired into `app.json` as the Android adaptive icon's **foreground**, the one layer in the
set that must have transparency and must keep its content inside a safe zone.

**The half that needs no vendor fact at all, and is therefore already proven:**
`assets/android-icon-background.png` is a genuinely different image (544,703 bytes, 1024×1024) that
**can never be seen**. It ships at five densities — **377,692 bytes of generated
`ic_launcher_background.webp`** — under a foreground whose alpha extrema are `(255, 255)`, corners
included. `backgroundColor: "#E6F4FE"` is dead for the same reason. An opaque layer hides the layer
beneath it; no spec is needed.

**The half that does:** the launcher crops the foreground to the canvas's guaranteed region, and
rendering that crop of the *generated* `ic_launcher_foreground.webp` **cuts the character's head
off above the eyes, slices the brush ring on both sides and clips the blossom.** That depends on
one number — how much of the 108dp canvas is guaranteed — which is **the one vendor fact this plan
must read, and the same one `prd/32` q5 was blocked on.**

**Read from the output, not reasoned about.** `android/` is gitignored but on disk from the
2026-11-12 build, so `mipmap-anydpi-v26/ic_launcher.xml` and the five `mipmap-*` folders were read
directly. Only two facts come from the plugin source, both cited in the PRD:
`withAndroidIcons.js`:364 scales the foreground to the full 108dp canvas (so padding must be inside
the image — there is no Expo option for it), and `createAdaptiveIconXmlString` emits the background
*drawable* over the *colour* whenever a `backgroundImage` exists.

**The strongest evidence in the whole finding is the layer that is right.**
`android-icon-monochrome.png` is inset **27.1% on each side** and carries real transparency
(`alpha=(0,255)`). So the set was designed as two layers by someone who knew the rule, and two
slots were then filled with a copy of the store icon. **That is what makes this an oversight rather
than a decision**, and it is why the PRD does not ask "should the icon look different" — the intent
is visible in the monochrome layer.

**Why it survived nineteen rounds:** the launcher icon is not on any screen the app draws, so no
check in `CHECKS.md` and no frame in `.design-review/capture/` covers it, and **nobody in this
project has ever looked at it.**

**Scoped out, with reasons in the PRD:** iOS (checked, not assumed — `withIosIcons.js`:183-203
already removes transparency and our source is opaque); `favicon.png`, the third 4.28 MB copy,
which **this plan's q1 unblocks and q6 recommends as a follow-up**; the artwork itself; and
everything plan 46 touched.

**Seven questions, each with a recommendation, and q1 was asked alone** — plan 46's lesson
applied: it is a vendor read, and q2, q3 and q4 are all costed against its answer. **The asymmetry
worth keeping: success criterion 1 does not depend on it**, so a bad read still leaves half the
plan standing.

**q1 was answered 2026-11-16 as recommended, step 2 ran the same day, and the ordering paid for
itself twice** — `docs/research/android-adaptive-icon.md`, 37 KB, plus its index row.

- **The safe zone was corrected, and Android is the one contradicting itself.** The design
  guidance (last updated 2026-11-10) says the inner **66×66 dp**; the `AdaptiveIconDrawable`
  reference (2026-08-14) says **72×72 dp**. **Neither page mentions the other's number.** So this
  PRD's 72 was never invented — it is the API reference verbatim — but it is the older,
  non-design page, and 66 is what Expo's own docs link to. **66 is taken, because it satisfies
  both and 72 satisfies one**, and `prd/33` records that as a decision under uncertainty rather
  than a settled fact. Re-deriving the crop against it: **264px of 432, 84px per side**, and the
  character's head goes from *clipped above the eyes* to **gone**. 3dp per side is the difference
  between a damaged subject and an absent one.
- **q4 was reversed outright: `.webp` is unusable in these slots.** Expo's guide says "Use `.png`
  files"; `@expo/image-utils` registers the MIME type so the extension gate passes, but decoding
  needs a global `sharp-cli` that is **not installed here**, and the `jimp-compact` fallback has no
  WebP decoder. **Reproduced in this repo rather than taken on the agent's word** —
  `Sharp.isAvailableAsync()` is `false`, and `generateImageAsync` throws `Unsupported MIME type:
  image/webp` on `assets/mark.webp` while succeeding on `assets/icon.png`. **Plan 46's "WebP is
  better here" does not generalise past the JS bundle**: the bundler and the prebuild toolchain
  read images through entirely different code.
- **Expo adds no inset of any kind**, confirmed by exhaustive search rather than one line:
  `inset`, `padding`, `safeZone`, `72` and `66` occur **zero times** in
  `@expo/prebuild-config/build/plugins/icons/`. Padding must be baked into the source file.
- **Two smaller corrections:** the legacy icon's baseline is **48dp, not 108**, and the round icon
  is made by circular-masking the *legacy* icon — so neither is touched by any branch here.
- **The read's own headline gap, recorded not smoothed:** nobody knows why Android publishes 66
  and 72 in the same sentence template. Also unanswered: no source states a transparency rule or a
  padding instruction for `foregroundImage` at all — both are implied by the layering model and
  never written.

**This is the ordering lesson's second outing and its clearest one.** Asking q1 beside q2–q4 would
have signed off a plan committing to a WebP asset the toolchain cannot read, cut to a safe zone
3dp per side too generous. **`prd/32` q5's vendor blocker is now paid** — `favicon.png` is the
only part of it left, and `prd/33` q6 names it as the follow-up.

## The rest of the sign-off, 2026-11-17 — **all seven answered, every one as recommended, and an eighth that was not in the PRD**

The answers are in `prd/33`'s table and under each question; what follows is only what a session
about to build step 3 needs.

- **q2 (a): the artwork is kept, padded, and cut with transparency outside the pad.** The two-layer
  design the monochrome layer already shows was intended gets finished rather than overruled.
- **q3 (b): `assets/android-icon-background.png` is deleted** and `backgroundImage` comes out of
  `app.json`, leaving `backgroundColor: "#E6F4FE"` to be emitted as `@color/iconBackground`. That
  is **544,703 repository bytes and 377,692 generated bytes** across five densities, none of which
  could ever reach a screen.
- **q5 (a): the test asserts the invariant** — a declared `backgroundImage` requires a transparent
  foreground pixel — **not a hash pin**, which would have pinned the broken file.
- **q6 (no): `favicon.png` is a follow-up**, to be named in "What is still owed" the day this plan
  lands, carrying `prd/32` q5's 14,510-byte measurement with it. **Overtaken 2026-11-19: it never
  needed an owed entry — it went straight into `prd/43` / plan 57** together with Q9's monochrome,
  folded into one file on the user's instruction. The 14,510-byte figure travelled with it.
- **q7: the full look** — drawer, home screen, recents, and the themed icon.

**q3 was deliberately held out of the round q2 went in**, because q2(b) would have deleted the
background layer and made q3 moot. That is plan 46's dependency-first ordering applied **inside one
plan's own question set**, not just across rounds, and it is the second thing this plan has now
taught about ordering.

**Q8 — the question the sign-off produced, and the reason to re-read answers together.** q2(a) pads
the foreground; q3(b) puts flat colour behind it; **neither asked how wide the pad is.** Measured in
the sitting from `assets/android-icon-monochrome.png` rather than quoted from the PRD:
its alpha bbox is `(117, 123, 313, 299)` of 432 — insets of **27.1 / 28.5 / 27.5 / 30.8%** and a
content box of **49 × 44 dp** of 108. The 66dp safe zone is **19.44%** per side. So padding "into
the safe zone" draws the colour mark **66dp against the themed icon's 49dp — 1.35×**, which is
**item two on this PRD's own q7 failure list.** Taking every recommendation would have shipped a
known failure. **Answered (a): match the monochrome — 27.1% per side, 29.3dp of 108**, which is
inside both the 66dp and 72dp readings and so does not stake the icon on the vendor discrepancy the
read could not resolve. **The cost is accepted in writing: ~44% more linear margin than the
platform requires.** If it reads too small at check time the fix is a safe-zone foreground *plus* a
re-cut monochrome, never a silent widening of the foreground alone.

**Two clauses of the plan changed in the sign-off, and step 3 and step 4 both moved:**

- ~~**Step 3's inset is 27.1% per side (29.3dp), not the 21dp the PRD had written.**~~ **SUPERSEDED
  THE SAME DAY — read the section below this one before acting on this bullet.** Q8 was struck and
  re-decided as **(b), the 66dp safe zone, 21dp (19.44%) per side**, *before any asset was cut*, and
  that is what shipped: `android-icon-foreground.png`'s alpha bbox is `(84, 84, 348, 348)` of 432
  (measured 2026-11-19). **The sentence below telling a reader not to "fix" 29.3 back to 21 now says
  the opposite of the truth — 21 is the answer — and it is struck with the rest of the bullet.**
  `scripts/assets/generate-adaptive-icon.py`'s header is the authority and records all three
  candidate insets. Found while writing `prd/43`, which is where this correction came from. The
  original bullet, for the record: The script header
  must record all three numbers — 21dp (66dp safe zone), 18dp (the API reference's 72dp), 29.3dp
  (the monochrome layer's measured box, which is what is matched) — and say which was taken and
  why, citing `docs/research/android-adaptive-icon.md`. **A later reader must not "fix" 29.3 back
  to 21 without re-cutting the monochrome in the same commit.**
- **Step 4's mutation became two-part.** Because q3(b) leaves no `backgroundImage` at all, restoring
  the opaque foreground *alone* must **not** fail the test; the mutation that proves it is restoring
  **the opaque foreground and the `backgroundImage` together**. Run the one-part mutation too and
  confirm it passes — a test that fails on the foreground by itself is testing the wrong thing.
- **And one clause died: q7's "visible seam" is unlookable.** Flat colour behind a transparent pad
  is one image, not two. What replaces it at check time: `#E6F4FE` reading as a flat field with the
  mark centred in it.

## Step 3 landed 2026-11-17 — **and the first thing it did was overturn Q8, before cutting anything**

**Two of the facts the sign-off rested on did not survive opening the files**, which is why step 3
started by rendering them rather than by writing a script.

- **`android-icon-monochrome.png` is a plain chevron — not this app's mark.** The PRD called it
  "the one thing in the set that is right" and "the strongest evidence here", and inferred from it
  that the set was *designed* as two layers. The measurements were right and the inference was
  wrong: it has no character, no "AT", no ring. **So Q8's "match the monochrome at 27.1%" was
  matching a placeholder**, and q7's "a mark noticeably smaller or larger than the monochrome
  version" compares two different pictures and can never fail.
- **The background layer this plan deletes is the considered one.** It is the artwork as an inset
  square tile on a gradient field, and the tile's edge is a hard discontinuity at **exactly x=200
  of 1024** — inset **19.53% per side, 21.09dp, content 65.81dp**. **That is the 66dp safe zone to
  within 0.09dp.** The artwork was composed against the guarantee.

**So Q8 was put back to the user and re-answered as the 66dp safe zone, 21dp (19.44%) per side** —
the option the first round had ruled out. The ~44% excess margin the struck answer accepted in
writing is not a cost anyone needs to pay, because padding to the guarantee *reproduces what was
drawn*. **Q9 was raised and answered in the same round:** the chevron is a real defect — Android 13+
themed mode shows it today — but it is out of this plan's scope, so it is **a candidate**, below.

**What shipped.** `scripts/assets/generate-adaptive-icon.py` cuts
`assets/android-icon-foreground.png` at **432×432** — 108dp × 4, the xxxhdpi scale, which makes 66dp
exactly 264px and 21dp exactly 84px, so nothing rounds — RGBA PNG, LANCZOS, centred, transparent
outside. `android-icon-background.png` deleted, `backgroundImage` out of `app.json`,
`backgroundColor` kept. **Its header records all three candidate insets and the measurement that
settled it**, because deleting the background file removes that evidence from the working tree.

**The numbers, all read from the regenerated output** (prebuild cleared `android/` first, so nothing
stale could fake a pass):

- **`ic_launcher_foreground.webp` alpha extrema `(0, 255)` at all five densities**, against
  `(255, 255)` before. **`ic_launcher_background.webp` gone from all five.** `ic_launcher.xml` now
  reads `<background android:drawable="@color/iconBackground"/>`; `colors.xml` carries `#E6F4FE`.
- **Generated foreground+background: 861,034 → 219,102 bytes, a 74.6% fall.**
- **Repository: 4,929,048 bytes recovered** (`android-icon-foreground.png` 4,489,518 → 105,173,
  plus `android-icon-background.png`'s 544,703 deleted).
- **The legacy `ic_launcher.webp` and `ic_launcher_round.webp` are byte-identical at all five
  densities** — the 48dp-baseline constraint holding in practice rather than in argument.
- **The generated foreground's alpha bbox is exactly `(84, 84, 348, 348)`** — the safe zone to the
  pixel — so the 66dp crop that used to lose the character's head now holds the whole artwork.

**The lesson, and it is this plan's third about taking recommendations.** Plan 46: ask
dependency-first. This plan's sign-off: re-read the answers together, because an interaction is
nobody's question. **Step 3 adds the bluntest one — the sign-off measured the file the PRD pointed
at and never looked at it.** `getbbox()` on an alpha channel cannot tell you the shape is wrong.
One resize and a glance caught in a minute what two rounds of questions had built on.

# Plan 3 — Move the Supabase project to a closer region · **specified, tooled, and still scheduled last**

Asked for 2026-10-11: loading is slow, and the suspicion was that the Postgres region is far away.
**It is.** The project is in `ap-southeast-2` (Sydney), this machine is in Israel, and an
authenticated `api_cache` read measures ~390ms against a projected ~105ms from Paris.

**Read `prd/8-closer-region.md` for the whole thing** — it is written as a runbook because almost
none of this is code and most of it only the user can run, and it holds every finding this section
used to restate: that region cannot be changed in place, that the paid clone cannot change it
either (Supabase's own docs contradict themselves on this), that `auth.users` does not come across
so the answer is re-register plus a `user_id` remap, and that the region is **`eu-west-3` (Paris)**
on a 20-sample interleaved measurement. **The one trap worth carrying anywhere it is read: pick the
*specific* region, never one of the three general ones**, because a general region gives up read
replicas *and* Management-API access — which is what `supabase projects list` and most of the PRD's
own verification run on.

**`scripts/region-cutover/wizard.sh` now runs it** (plan 25 step 1, built 2026-11-07): 19 stages,
with the `auth.users` gap, the data move, the apply and the verification each gated and each able to
abort without having touched the old project. Its own check is in "Checks that are not gate lines".

**Two sequencing rules, and they are the whole reason this is last.** Nothing of the move begins
until **the check gate is empty** — a half-verified app across two live Postgres projects is how a
defect gets blamed on the move. And it never runs *alongside* a migration: a half-applied schema
across two projects is how the two diverge silently.

---

# Plan 31 — MAL §3(c) and what this app keeps on a server · **all four steps done 2026-11-08; two user checks outstanding and the notice is not sent**

**`prd/15-server-side-storage.md` is the whole thing** — the clause quoted, the data inventory read
off the migrations, four options with a recommendation, five open questions, three steps each with a
check. Arrived from plan 25 step 3's reading, which found the clause and found that this repo did not
know it existed.

**What it is, in one paragraph.** §3(c) bars server-side storage of MAL Content consisting of MAL
users' personal information or content they generated, and expressly permits client-side storage —
the architecture Phase 12 deleted. Reading the schema rather than the prose narrows the exposure to
**three things**: MAL identity fields (`mal_accounts`, and `auth.users.user_metadata`, which the
research file had missed), the MAL tokens, and the **one-time import seed**. Everything the user
marks in this app afterwards is our own content, not content obtained through the API — which is the
same §4(f) qualifier the project already relies on elsewhere. `api_cache` is untouched, and **no
episode progress is stored anywhere**, correcting the reading.

**Why it is scheduled before the gate rather than behind it, unlike plan 3.** Nothing in it is code
and **no migration lands under it** — steps 2 and 3 were wording in `CLAUDE.md`/`SPECS.md` and a
drafted notice, and step 4's one code change touched an Edge Function and a greeting, not a screen — so it cannot invalidate a screen check the way a fix would. And **§4(b) attaches it
to the Render web deploy this file already owes**: that deploy is the notification trigger, so the
architecture gets described to MAL whether or not this plan is built. Settling it first is cheap.

**Step 1 was signed off the same day, and two of its four answers changed the PRD rather than
confirming it.** The **broad** reading of §3(c) was chosen — it *does* reach the app's own
signed-in user's own data — which **removed option A's basis as a defence**: the project no longer
argues the clause away, it accepts the tension and discloses it. So the guardrail entry step 2
writes must read as a named, accepted risk, never as "§3(c) does not apply to us", and the
mitigating facts in it are mitigation rather than a defence. The option is **A+C plus B's
`mal_username` half**, which also means this PRD's original "no schema or architecture change" is
qualified: **step 4 stops storing `mal_username`** (a code change plus a one-time `user_metadata`
clear, not a migration). `mal_user_id` **stays** — it is what makes "Continue with MyAnimeList"
idempotent.

**Step 3 was blocked on one fact only the user had, and the fact was that there was no fact.** This
file and the PRD both recorded that a §4(b) notice had been sent, which made the draft an update and
made its consistency with an unknown earlier description the thing that blocked it. Asked directly,
the user said **nothing was ever sent**: the MAL API registration — real, and where the Client ID
came from — had been taken for a notification it is not. **That is round eight of the asking, and
the cheapest one yet**: a day's block cleared by one question, and the answer inverted the
document's premise rather than filling a gap in it. The draft is a **first** notice as a result, and
says in its own second paragraph that the app has been running for months and should have been
notified at release.

**Step 2 landed 2026-11-08** — guardrail **#6** (appended, never inserted: four files in `app/` cite
#2-#5 by number), the six wording corrections, `SPECS.md` §8/§9, `prd/7`:179, and the research
file's own two errors. 12 new assertions in `__tests__/vendorFacts.test.ts`, the load-bearing one
being that #6 **does not read as permission** — "CLAUDE.md mentions §3(c), so §3(c) is handled" is
the failure this plan exists to prevent. **Its check is below and is a new session's reading, not a
test run.**

**Step 4 landed 2026-11-08 too** — nothing stores a MAL username any more. Two calls inside it went
further than the PRD's wording, both recorded in `prd/15-server-side-storage.md`'s step 4: the
function **stops requesting** MAL's `name` field rather than merely declining to store it, and the
greeting **stops reading** `user_metadata`, because a session minted before the change still carries
the old value in memory and would keep painting it. The clear is `mal_username: null` on every
sign-in and link — Supabase drops a merged key whose value is null, which is what makes the removal
retroactive without a migration, and **if that assumption is wrong the check below says what to run
instead**. It cost one behaviour change: a guest who had linked MAL was greeted by name (settled
2026-10-14) and is now "Guest", there being nothing left to tell that guest from any other.
`__tests__/displayName.test.ts` carries it, including the two source facts a pure test cannot see.
**Deployed the same sitting** — `functions deploy mal-oauth-callback --use-api --yes`, now version
11 and ACTIVE (`--yes` is newly required: the CLI refuses a hosted mutation in agent mode without
it, and prints `HostedMutationConsentRequiredError` rather than deploying). So the check below runs
against the new function, not the old one.

**Step 3 landed 2026-11-08 as well, once the asking unblocked it** —
`docs/research/mal-4b-notice.md`, a first notice rather than an update. One page for MAL: what the
app is, that it is non-commercial, how it uses the API and the one endpoint it writes to, the
server-side architecture and why the tokens are on it, §3(c) with the broad reading stated and
**not** argued away, the attribution, the share link, and an invitation to review under §4(b). Four
placeholders the user fills when pasting — registered app name, public web URL, contact address,
name — and **no Client ID, ever**. Above the notice sits a "Before you send it" block: the one
decision the draft runs into (§4(c)'s abuse-reporting resource, which a contact line is not), what
each of the three possible replies means, and the instruction to append what is sent and what comes
back to the same file. 6 new assertions in `__tests__/vendorFacts.test.ts` guard what a careful
human reading misses — no 32-hex credential, no real email, no "please approve", no "authorized by
MyAnimeList" (§17) — and one guards what a careless one might drop: the sentence that holds
decision 1 in front of the licensor.

**So plan 31 is built out. What is left is not work:** two checks the user runs (steps 3 and 4) and
the decision to send.

**The one thing a session must not do with it:** send anything to MAL. Step 3 drafted the §4(b)
notice; sending it is outward-facing correspondence with the licensor and is the user's act.

# Plan 32 — the §4(c) abuse-reporting resource · **steps 1-3 done (2026-11-08/09); two checks unrun and step 4 is the user's act**

`prd/16-abuse-reporting.md`. ~~**The next plan to build, and the only one a session can take**~~ —
**spent 2026-11-09, when steps 2 and 3 landed as one commit.** This header said "unsigned; step 1 is
the sign-off" until 2026-11-09, two sittings after step 1 was signed off and one after steps 2 and 3
landed, because the sittings that built it updated "Current state" and not this section. **A section
header is the thing a session reads first and the thing nobody remembers to change** — if you land a
step, fix its header in the same commit. It is
not behind the gate, needs no device for its code, and the user's decision of 2026-11-08 put it
ahead of sending the §4(b) notice. **Four steps:** the sign-off (step 1), the constant and its three
placements (step 2, with a check on a local dev server), the two documents that describe the app to
MAL (step 3), and sending the notice (step 4, the user's own act, listed so the plan's shape is
honest).

**Step 1 is done, signed off the same day, and it reshaped the plan.** The answer to question 1 was
that **no address of the user's goes on a public route** — which collided with the separate answer
that all three placements stand, share page included. The tension was put back rather than resolved
by a session, and **the line was drawn at the session boundary instead of at the placement**: the
Account screen and the privacy notice are reachable only with a session, so both carry a real
address; **the share page carries the public repository URL and no address at any point**. A report
form was offered and declined — it was the only option reaching a stranger with neither an address
nor a GitHub account, and the price was a public write endpoint, a migration and the loss of the
privacy notice's "It asks the viewer for nothing". **What that costs, recorded rather than
discovered later: §4(f)'s contact and complaint rows move partway and do not reach the floor**, MAL's
§15 being an email plus a postal address plus a named officer against our auth-gated address plus a
repo link. Affordance is visible text with no `mailto:`; §4(c)'s monitor half is stated here and in
the PRD, not in `CLAUDE.md`; §4(f)'s storage-jurisdiction sentence rides along in step 2.

**Step 2 landed 2026-11-09, and its check has not been run.** The address is the user's own account
address, which is acceptable only because decision 1 keeps it behind a session.
`src/domain/contact.ts` holds both constants; the Account screen and the privacy notice render
`REPORT_EMAIL` as selectable text; the share page's footer carries `REPOSITORY_URL` and no address;
the privacy notice also gained the storage-jurisdiction section (§4(f) gap 2, naming
`ap-southeast-2` and Groq) — **which couples that string to plan 3, whose cutover must update it**.
`__tests__/contact.test.ts` is 18 tests, and the one worth having is the directory sweep asserting
`REPORT_EMAIL` appears nowhere under `app/s/`, including in routes added later: every other part of
this step fails visibly on the screen the check opens, while a helpful "questions? email …" line
added to the public page later would fail silently. **The `MalAttribution` comment debt is paid in
the same step.**

**Step 3 landed 2026-11-09 too, and its check is also unrun.** The §4(b) notice gained a "Reporting
a problem, under §4(c)" paragraph which **states the shortfall instead of hiding it** — the address
is behind a session, the public page offers only the repository, and filing there needs a GitHub
account, so a reader with neither account has no direct route; it invites MAL to say if that is
insufficient. `docs/research/mal-privacy-policy.md` gained a dated note: **gap 2 closed, gap 3
*moved* rather than closed**, and **its §2 table was deliberately left unedited** — a reading
records what was true when it was read, and flipping a verdict inside it would destroy the only
instrument that can find this app short of the §4(f) floor. **Both step 3 edits were written before
step 2's check had been run and each says so of itself.**

**Step 4 — sending the notice — remains, and is the user's act, not a session's.**

**One debt it picked up on the way in:** `src/components/MalAttribution.tsx`'s first two lines still
say the agreement "obliges us" to show the attribution. Guardrail #4 was corrected 2026-11-08 to say
no clause requires it and the line stays by our choice; plan 31 step 2 corrected the docs and missed
this comment, which is now the last place in the codebase asserting the old reading. In plan 32
step 2's scope because that step opens the same neighbourhood.

---

# Plan 33 — 53 MB of fonts for 15 MB of type · **all three steps done 2026-11-09; both checks unrun**

`prd/17-font-payload.md`. **The next thing to build**, chosen by the user over the other two
candidates on the argument that it changes screens: a fix landing *after* the gate's 34 remaining
checks are run invalidates them, which is this file's own "reviews go before the gate is emptied"
applied to a fix rather than a review. Two deferred items from "What is still owed" in one PRD
because they are one file — the `@expo-google-fonts` barrel measurement (2026-10-21) and **D2**, the
font-gate split (2026-10-22). **Three steps:** the sign-off, the bundle (subpath requires plus a
native split, with no visible change at all), and the paint (the gate split, the only part a user
can see).

**The measurement is now exact rather than approximate**, remade from the file sizes on 2026-11-09:
24 weights ship at **54,568.8 KB**, 8 are drawn at **15,497.9 KB**, and **39,070.9 KB** can be
reached by no code path in the app. Shippori Mincho alone is 42,042.3 KB for one 8,347.3 KB weight
used in three places of web chrome — and **native carries all of it** for a face it never loads.

**The correction that reshaped the entry is in the "Current state" block above**: the dead weight is
bundle size, not paint latency, and only the gate split touches first paint. **D2's direction is
reopened as the PRD's decision 1**, because this arithmetic was not in front of it: blocking on the
title face means first paint waits on 6,780.3 KB, blocking on the body face means it waits on
370.3 KB — a factor of 18, against a first frame in which a show's name is the plainest text on the
screen. **The recommendation is still D2's own answer** (block on the title face), because
`DESIGN.md`:243 is what the PRD's criterion 4 protects, but the trade is the user's to make.

**Step 1 was signed off the same day, and D2's answer survived the re-ask.** The 18× was put to the
user with the trade stated plainly, and the title face still won: first paint waits on 6,780.3 KB
rather than 370.3 KB, because a first frame in which a show's name is the plainest text on screen is
the one cost this project is least willing to pay. Two session calls are recorded with it rather
than asked: the web-only serif lives in `src/theme/fonts.web.ts` (the mechanism
`malLinkRepository.web.ts` already establishes), and **900Black stays in the blocking call** even
though it is not a title face, because splitting Zen Kaku within itself would put the login screen's
own headline on the deferred side — a design call, not a loading one.

**Step 2 landed the same sitting, and nothing a user can see changed** — which is what made it
checkable on its own. Eight subpath imports in `src/theme/fonts.ts`, a two-file platform split
(`src/theme/webSerifFont.ts` empty beside `webSerifFont.web.ts`'s one import) so native resolves no
Shippori Mincho at all, the two false comments corrected, and `__tests__/fontPayload.test.ts`'s 9.
**It went narrower than decision 2 said**, splitting the asset map rather than the whole module, so
`fontFamilies` and `paperFontConfig` still exist once instead of twice — recorded in the PRD's
decision 2 rather than left in the diff. **The test was proved against the regression it is for**:
restoring one barrel import fails two of its assertions, which is the only way to know a
source-reading test is a net rather than a description. **Its check is a `expo export --platform web`
plus a look at every screen, and it has not been run.**

**Step 3 landed the same sitting, and it is the half a user can see.** `fontsToLoad` is gone,
replaced by `blockingFontsToLoad` (the three Zen Kaku weights, 6,780.3 KB) and
`deferredFontsToLoad` (the four body weights plus, on web, the serif); `app/_layout.tsx` destructures
only the blocking call and **deliberately does not destructure the deferred one**, which is called
for its effect because a `loaded` flag from it has no legitimate reader and the one illegitimate use
is putting it back into the early return. Six more assertions, 15 in the file, and the one that
matters reads `SeriesTitleText` for the families *it* draws and requires each to be in the blocking
map — so it fails both if the gate is split the wrong way round and if the Title Font Rule is
broken. Proved against a flipped gate, not written beside the code.

**Subsetting is the biggest prize on the table and is deliberately out** — a Latin subset would put
the whole blocking load under about 1 MB — because it is a decision about **tofu** on Japanese
titles, needs a tool this build does not have, and wants its own check. Recorded in the PRD as
option D so it can be called for rather than rediscovered.

---

# Plan 36 — the types nobody groups · **built out: steps 1, 2, 4 and 5 on 2026-11-09, step 3 on 2026-11-10. Step 3's check (I) was ticked 2026-11-23 without its probe numbers; the two unlettered reading checks (steps 4 and 5) were never in `CHECKS.md` and are untouched**

`prd/20-the-types-nobody-groups.md`. Round eleven's pick, taken over the §4(f) policy-change half
(which needs a migration), the login screen's mark (which wants the user's signature) and
recommendation supply. **Five steps:** the sign-off, the predicate plus a measurement probe, the
generator half, the MAL-tally half or its refusal in writing, and Discover's third empty cause.
**Step 4's reading landed out of order, 2026-11-09**, because it needed no number and step 3 did.

**Step 1 was signed off the same day, all four questions with their recommendation.** Discover's
third empty cause is **in**, as the last step so it can be dropped on its own — **and it was
nonetheless the fourth to land, 2026-11-09**, because being droppable turned out to also mean being
unblocked: it needed neither step 2's number nor either open decision, so it went in while step 3
waited. Ordering for droppability and ordering for dependency are not the same thing, and this plan
is where that came apart; the MAL-tally half
gets **one `research` reading and a written refusal if the answer is no**, never the replacement
pass; the measurement lands **before** the free generator fix, because landing the free fix first
destroys the only baseline that says whether steps 4 and 5 are worth building; and the probe is
**removed by the step that acts on it**, the number living in the commit message and the PRD.

**Step 2 landed 2026-11-09, and it filters nothing.** `isGroupableMediaType` and
`GROUPABLE_MEDIA_TYPES` in `src/domain/seriesGrouping.ts` — the module that owns the allowlist —
**deliberately not used inside `groupIntoSeries`**, whose two filters need `tv` and `movie`
*individually*, so "either of the two" is not the question either of them asks.
`__tests__/groupableMediaType.test.ts`'s 19 are therefore pinned against **grouping's actual
output**, not against the set: every rejected type produces no row at all, a rejected type adds
nothing to a row it is related to in either direction, and an ONA seed cannot pull its own TV chain
into existence. Plus the probe in `RecommendationRepository.ts` — counts only, no title, no id —
which reads the media type off `detailById` rather than through a new field, since nothing
downstream of that point can use it.
~~**The enum itself is deliberately not written down.**~~ **Paid 2026-11-09 by step 4's reading.**
`docs/research/mal-api-v2-fields.md` read it off MAL's own API v2 reference — **seven values**, in
the page's own order: `unknown`, `tv`, `ova`, `movie`, `special`, `ona`, `music`, written as a prose
bullet list and **not** as an OpenAPI `enum`. `__tests__/groupableMediaType.test.ts` now cites that
file instead of naming values from memory, and **gained `unknown`**, a documented value this repo's
carried list never had. `__tests__/vendorFacts.test.ts` pins the citation so the comment cannot drift
from the file. **Two things the reading found that change how the list reads:** `tv_special`, `cm`
and `pv` appear in the reference **zero times**, so they stay in the rejected list as *undocumented
shapes* and are no longer implied to be MAL values; and the reference **does not mark the set
closed** — `media_type` is a plain `string` while `AnimeSeason.season` is the document's one real
`enum` — so the allowlist's fail-toward-rejection default is doing load-bearing work, not being
tidy.

**Step 4's reading says the reference is silent, which is neither answer the plan allowed for.**
`fields=recommendations{media_type}` is the form such a request would take — the reference documents
brace sub-field selection, documents the recommendation edge's `node` as `AnimeForList` (**the schema
that defines `media_type`**), and demonstrates the brace syntax reaching an edge node's own
properties on two *other* fields — but it writes `recommendations{…}` and `node{…}` **nowhere**, and
states no cost model at all. So "accept the loss and record it" was written for a documented no, and
there is no documented no to record. **The reading also found the page has no date, no changelog and
no `Last-Modified`**, so its own staleness cannot be assessed from it, which is why it reports the
gap instead of resolving it.
**And trying the form is not free, which is the hazard nobody had named** (`prd/20`, "The hazard in
'just try the undocumented form'"): `isGroupableMediaType` fails *toward rejection* by design, so if
MAL silently ignores the brace and returns the default three-field node, `media_type` is `undefined`
on **every** edge, every candidate reads as non-groupable, and a filter built on it discards **the
whole pool** — For you goes empty with nothing in the code wrong. **`prd/20` open question 6 held
the decision and was SIGNED OFF 2026-11-09: accept the loss.** No probe and no code. The refusal is
written in three places — `prd/20`, here, and as a comment on
`supabase/functions/mal-recommendations/index.ts`, which is the file someone would edit to try it,
so the next session meets the reasoning before the temptation. **The consequence to carry: after step 5
this plan will not have fixed the yield loss** — that loss is at pool selection, steps 3 and 5 fix a
bonus-carrying slot and a wrong empty message, and the plan's summary must not claim otherwise.

**The asking found that the cheap half, done where the carried entry implies, recovers no yield** —
which is the finding that shapes the plan. The candidate pool is chosen against
`MAX_CANDIDATE_DETAILS` (160) from `anime/{id}?fields=recommendations`, whose edge nodes carry no
media type, so the slot is spent before the type is known; and since `diversifyRanked` drops nothing
and `MAX_RECOMMENDATIONS` is applied to the **grouped rows** at the end, an ONA that reaches ranking
displaces no row from the final list either. Filtering after the detail fetch saves a ranking slot
and a grouping pass and nothing a user can see. **So the plan measures first and fixes where
something is actually free.**

**Two places are.** The generator is told to name "lesser-known shows" and no media type — and ONAs,
OVAs and specials are disproportionately obscure, so the instruction that makes the feature worth
having steers it into the dropped set, where a generated pick also carries `MODEL_PICK_BONUS` and
what the code calls guaranteed visibility. Its fix costs almost nothing: a generated title is
resolved through `searchAnime`, and `mal-discover`'s `BROWSE_FIELDS` already requests `media_type`,
so the resolver can drop a non-groupable hit before a budget slot or a detail call is spent — no new
field and no extra request. **"No cache-version bump" was the fourth claim here and it is
withdrawn**, found 2026-11-09 in step 4's sitting: `resolveOne` filters *inside* the closure handed
to `getTitleResolutionCached`, whose rows live a year in a table shared by every account, so a warm
row keeps returning its ONA id and the filter does nothing for exactly the titles it targets. Step 3
had to move `RESOLVE_CACHE_VERSION` to `v2` and pay a one-time re-warm; `prd/20` finding 5 and open
question 5 hold it, and it was **signed off 2026-11-09: bump and widen**. **And the same drop is user-visible on Discover**, where a
search *for* an ONA returns an empty list that names the wrong cause, against
`src/domain/emptyReason.ts`'s own opening rule.
**That was step 5, and it landed 2026-11-09, out of order** — it needed neither step 2's number nor
either decision, so it went in while step 3 waited. `src/domain/discoverEmptyCause.ts` decides a
four-way cause from four counts; `DiscoverState` gained `noneGroupable` beside `allTracked`, both now
derived from that one pure function in **both** hooks instead of inline; `ResultsGrid` gained a third
message and both call sites pass it. The groupable count is taken **off the list response**, where
`media_type` is already in `BROWSE_FIELDS` — no new field and no extra request. 18 tests, and
`emptyStateCause.test.ts` fired on the change and was re-pinned one level up (the second time that
test has caught a refactor of this exact code, which is it working).
**Two corrections to the PRD's own reasoning came out of building it.** Its "two causes at once"
edge case **does not** exercise the branch precedence — with any groupable hit, `NONE_GROUPABLE`'s
condition is already false, so the collision is resolved by how the flag is *defined*; the row that
pins the order is defensive and unreachable through the real pipeline. Found by mutating the function
and watching the test pass, which is the only reason it was found at all. And the counts are taken
**after** `limitNodes` trims the page, or a trimmed page would read as a media-type problem.

**One worry it closed.** There is no consolation row: the closure expansion walks only `tv`
sequel/prequel edges and movie attachment looks up TV component roots, so an ONA seed never pulls in
its own TV chain and never helps build anyone else's row.

**Step 3 landed 2026-11-10, and it landed without step 2's number, on the user's instruction after
the block was put to them twice.** That breaks the plan's own ordering decision (open question 3:
measure before fixing), and the baseline is not recoverable — the probe is in the committed code,
but no post-filter run can produce a pre-filter figure. **So the step carries a second temporary
probe instead of leaving itself unverifiable:** `[plan36 probe] suggested=… resolved=…
droppedNonGroupable=…` in `fetchGeneratedCandidates`, counts only, which answers in one run what the
before/after pair existed for. `ungroupableGenerated=0` on its own cannot tell *the filter works*
from *there was never anything to drop*, and those two readings close this plan with opposite
conclusions. **Both probes come out together once the check has been run**, which is the one piece of
work this plan still owes beyond its checks.

**What shipped:** the prompt line in `supabase/functions/taste-candidates` ("Only suggest TV series
and movies. Never suggest an OVA, ONA, special, music video or short."), placed directly above the
"lesser-known shows" line it counteracts; `ResolvedTitle.mediaType` and `RESOLVE_CACHE_VERSION` at
`v2` in `apiCache.ts`; the drop in `resolveOne`, **outside** the cached closure, reading the type
back off the search response by the matched id rather than through `pickTitleMatch` — whose question
is which name matches, not what kind of entry it is, so `ResolutionCandidate` keeps its shape; and
`__tests__/generatedPicksGroupable.test.ts`'s 6, of which three guard a **placement** rather than a
presence, because every real way this step can be wrong is a placement (filter inside the closure,
version left at v1, obscurity instruction traded away for the media-type one).
**The v1-row hazard, worth not re-deriving:** the predicate fails toward rejection, so the widened
value on an unbumped key would not have been a no-op — a v1 row has no `mediaType`, every *warm*
title would read as non-groupable, and the generator would come back empty for exactly the titles
already resolved. The bump is the fix, not the tidiness.
**And the thing the check must not read as a failure: the visible list does not change.**
`MAX_RECOMMENDATIONS` is applied to the grouped rows and `MODEL_PICK_BONUS` is a score bump rather
than a reserved slot, so a non-groupable pick occupied no visible position before this step either.
The filter recovers a bonus, a detail call and a ranking slot; the **prompt** recovers the
generator's own budget, all 12 of `MAX_GENERATED_TITLES` now being spendable on titles able to
appear — and that half needs the function deployed, which is in the check.

**A third `EntryKind` is explicitly out** — it reaches the dual count, the status table, every label
and both payloads, which is a `SPECS.md` change that wants deciding on its own merits rather than
arriving as the tail of a yield fix. **It is now `prd/40` / plan 54** (round twenty-six), and two
corrections belong with this sentence: **the meter is not a consumer** — `progressMeter.ts`:157 reads
`status.kind`, a different union with the same field name, and does not import `EntryKind` (round
twenty-one) — and the change is **unsafe to make at all** until the fifteen boolean kind sites are
exhaustive, since today a third value derives `WATCHED` for a series with an unticked entry in it
(round twenty-six, `prd/40`'s step 2). **So is a replacement pass over the pool**, which is
the only thing that recovers the selection-stage loss and doubles a MAL stage to do it: if the
measurement says that loss is large, it is a plan of its own with guardrail #3 argued properly.

---

# Plan 35 — the track nobody hears · **built out 2026-11-09; check H ticked 2026-11-23 — its grid clause by script on 2026-11-14, its hearing clause without a device that could install TalkBack. The step-2 reading check was never in `CHECKS.md` and is untouched**

`prd/19-the-track-nobody-hears.md`. `ProgressMeter` is `accessibilityElementsHidden` on the warrant
that the text beside it already says the same counts. That holds on the share page and both Series
Detail registers, which draw the counts in a `<Text>` of their own; it failed on the **Library list
row, the Library grid card and a reconcile row**, where the only text is `statusLabel` — and an
`accessibilityLabel` on the wrapping `Pressable` replaces the subtree's announcement anyway. So a
part-way "Currently watching" show drew a half-filled track and announced *"title, Currently
watching"* and nothing else.

**All three steps landed 2026-11-09.** Step 1, the sign-off. Step 2: `spokenProgressPhrase` beside
`progressPhrase` in `src/domain/statusLabel.ts` (same halves, same order, same dropped-empty-half
rule, "of" for the slash a screen reader reads aloud) and `meterAnnouncement(status, halves)` in
`src/domain/progressMeter.ts`, which owns all three conditions — the component's own two gates,
then `WATCHED_PARTIAL` and `WATCHED_FORGOT` returning `''`. Step 3: the phrase into
`app/(tabs)/index.tsx`'s list row and grid card and `app/reconcile.tsx`'s row, that last one grown
from a template literal into the joined array the other two use, so an empty phrase cannot leave a
trailing `", "`. `__tests__/meterAnnouncement.test.ts`'s 26 hold both halves — the table derived
from the PRD, the drift guard pinning the spoken phrase *as* the visible one with the slash read
out, the gap case (seasons 1 and 3 of 3) asserting the announced number is the meter's tally and not
the label's consecutive run, and a source sweep over all five files that the three wired labels call
it, the three already-speaking surfaces do not, and the meter is still hidden and unlabelled.
**Both checks are under "Checks that are not gate lines"**, and step 3's needs TalkBack on the
emulator — an assertion that a string contains a phrase proves the string, not the announcement.

**What step 1 decided, since it is what shaped the function.** A `WATCHED_FORGOT` series announces
**nothing** — plan 28 step 3 suppresses exactly those counts everywhere else, and announcing them
only to a screen-reader user would be the app saying to one group what it withholds from the rest.
The phrase is **worded for speech** ("3 of 5 seasons"), in a new function beside `progressPhrase`,
which is itself untouched because `statusLabel` builds visible text from it. And it goes **before**
the "New season available" clause, so a row reads title → status → progress → alert.

**One thing to carry, not in the PRD.** Its scope says the fix is "one more entry in that array" for
each of the three labels, which is true of the two Library ones and **not** of the reconcile row:
that one was a template literal, so it had to change shape. The PRD's Constraints saw this and
offered either form; the array was taken, because a conditional append is the thing that grows a
dangling comma the first time someone edits it.

---

# Plan 34 — consent before the account exists · **built out 2026-11-09; two checks outstanding**

`prd/18-consent-before-signup.md`. The §4(f) timing half, which this repo had never named before
2026-11-08 and which no step anywhere covered. **Three steps:** the sign-off, a pure destination
function plus a device-level acceptance record (no screen changes, checkable by test alone), and the
gate plus the pre-session notice. **All three landed 2026-11-09.** Step 2:
`src/domain/consentGate.ts`, `src/repositories/deviceConsent.ts` and
`flushPendingPrivacyConsent()` in `AnimeRepository.ts`, with `__tests__/consentGate.test.ts`'s 18.
Step 3: the gate in `app/(tabs)/index.tsx` now routes through `consentDestination` instead of
testing `session` first, `app/onboarding/privacy.tsx` gained its third job (no session at all —
leads with the mark and the name, Accept writes the device record and goes to login), and the flush
runs from the gate, falling back to the notice if the write fails. `__tests__/consentBeforeSignup.test.ts`'s
17 pin the reachability claim. **Both checks are under "Checks that are not gate lines"** and step
3's needs a private window and the emulator.

**Two things to carry, neither of them in the PRD.** First, **the PRD's step-3 check asks for a
consent date the notice does not display** — its line is "You accepted this notice on this account",
with no date, and criterion 7 forbids changing that wording (plan 32 step 2 landed it and its own
check has not run). So criterion 2 is verified by reading `privacy_consented_at` in the Supabase SQL
editor, which is what the check below says. Second, **the post-session Accept now writes the device
record too**, best-effort: the PRD's "sign out, sign back in" edge case reads "local record present,
account stamp present" and that only holds if the backstop path writes one, which nothing had.

**What it is, in one paragraph.** §4(f) requires the privacy policy be "displayed and consented to"
before "download, installation or sign up"; `app/(tabs)/index.tsx` tests `session` on line 268 and
`privacyConsented` on line 283, so the account exists first on all three auth paths — sharpest on
the MAL one, where `mal_user_id` and both tokens are already in `mal_accounts` by the time the notice
appears. **Every data *flow* is already behind consent** (the import, Groq, the share link), which is
why this was missed: the mechanics satisfy the obvious reading, and sign-up is the clause's own word.

**The difficulty is one sentence:** `privacy_consented_at` is a `user_library_meta` column keyed to a
`user_id` that does not exist yet, so an acceptance has to be held on the device and attached
afterwards. **And the hold cannot be React state** — `signInWithMal()` leaves the app to a browser on
native and returns through `app/auth.tsx`, a fresh mount. `AsyncStorage`, already in the stack twice
over, is what it has to be.

**The one thing it must not get wrong:** the flush is conditional on the account having **no** stamp.
`markPrivacyConsent()` upserts `now`, so an unconditional flush would clobber the original consent
date on every sign-in — invisible on the very screen that reports it. The PRD makes that criterion 2
and gives it a test of its own.

**Step 1 was signed off the same day: option A**, the notice is the first screen, leading with the
mark and the app's name, with no decline action (declining is leaving, and a button that only closes
a screen you cannot pass is a control that does nothing). It touches no auth handler, needs no
knowledge of whether a given sign-in creates or finds an account, and has no grey area in it; the
cost is one screen at the very first launch. The checkbox-with-a-link form was **rejected on the
clause's word "displayed"**, which is the kind of grey area this project does not take.

**What the sign-off also recorded, so it is not discovered later:** §4(f)'s other two nouns —
*download* and *installation* — are unreachable by any code in this repo (an APK is installed
before a line of ours runs; a web visit has no install step). **This closes the sign-up noun only**,
and the §4(b) notice must not come to claim otherwise.

---

# Plan 26's one remaining item — and it needs a device, not a session

26a-26f are built and their checks are on the gate or above. What the correctness review left that
no amount of reading can settle is this:

### 26g — `removeClippedSubviews` on rows that grow when expanded · **plausible, needs a device, and as of 2026-11-14 it has NO check left to ride on**
`app/reconcile.tsx:309` (the line was :294 when this was written; the flag moved, the claim did
not). On Android the flag clips children against previously-measured cell frames, and tapping a
`QueuedShow` header mounts its whole entry list *inside* an already-measured cell — a 6-season show
grows by hundreds of px while clipped bounds stay stale, the classic blank-row / dead-touch
symptom. The Library's lists use the flag safely because their cells are fixed height; these are
not. **Not statically confirmable.**

**ORPHANED 2026-11-14, and that is why this paragraph exists.** This item's only instruction was
"check it on the emulator during gate line 17" — and **17 was dropped from the gate that day**, by
the user's decision, along with 16 and 18, because all three needed a fresh MyAnimeList account that
will not be created. The note recording that drop lists what goes unverified (16's initial-import
path, 17's `EntryRow` comfortable density, 18's net in `noLibraryWipe.test.ts`) and **does not
mention 26g at all**, so this was a silent loss rather than a decided one. It is recorded here
rather than fixed because **nothing about it has changed except its carrier**: it was never a
confirmed defect, and it is still not one.

**Re-verified against the code 2026-11-14 rather than carried on trust**, since the standing lesson
is that a plan file's stated hazards are often not true of the code any more. All three premises
hold: `removeClippedSubviews` is still on the reconcile list (`reconcile.tsx`:309) **and** on the
Library's (`app/(tabs)/index.tsx`:656); `QueuedShow` still mounts its entry list conditionally on
`expanded` (`reconcile.tsx`:438), so the row really does grow in place; and the Library's cells
really are the fixed-height kind the flag is safe on. So the item is live, not stale.

**What it now needs, and it is one of two things — the user's call, not a session's.** Either
**(a)** a device sitting: open **Reconcile** with a queue of several shows, tap a 4+ season show's
header, and scroll past it and back — failure is a blank row, a row that does not grow, or taps
landing on nothing; **or (b)** a decision to drop it the way 16/17/18 were dropped, stated here with
its reason. **What it must not do is sit unattached to either**, which is the state this paragraph
found it in. It blocks nothing: the region move's gate is 13, 14 and 35, and 26g is not on it.

---

# Plan 27 step 6 — the condition that deletes `design_review.md`

Kept in full because it is the safety rule for a file whose job is to be emptied, and because the
one thing it must **not** do is easy to get wrong: `.design-review/capture/` stays. Those 37 DOM
dumps were taken from a guest account that has since been deleted and verified gone, so re-taking
them builds a different library against a moved-on Discover.

### Step 6 — Delete `design_review.md` and `.design-review/` · **a condition, not a step to do early. As of step 5 the condition reduces to one thing: plan 28 built and its gate lines clear**
Deleted only when every numbered item in it is one of: built and checked; carried into "What is
still owed" with a reason; or declined with a reason. **Nothing is deleted while an item exists
only in that file** — this plan and the PRD must carry it first. That is the whole safety rule for
a file whose job is to be emptied.

**Step 5 discharged the carrying half**: every one of the 54 findings and ~76 declines now lives in
plan 28 (a step, 28a, or its declines sub-section), in "What is still owed", in PRD 10, or in an
existing plan's family — so nothing exists *only* in `design_review.md` any more. What is left is
the "built and checked" half, which is plan 28 and its gate lines. **Do not delete the file
early**: the captures in `.design-review/capture/` are irreplaceable (the guest account they were
taken from is deleted and verified gone, so a re-run builds a different library against a moved-on
