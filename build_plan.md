# build_plan.md — AnimeTracker

The order in which work gets built, and what each step is made of. **Tell a session "continue" and
this is the file it reads**: take the first step not marked done, build only that step, end with the
check the user runs, and stop.

> **This file = *what to build next*.** It decides nothing about behaviour — `CLAUDE.md` says how to
> build, and a step's own PRD says what the thing is and why. On any conflict the PRD wins and this
> file is corrected.

> ## → **"Continue" means PLAN 101's STEPS 1-7** — the live answer, and the only place one is written
>
> **Read this and nothing else to know what to build.** ✅ **PLAN 100 IS FINISHED — its step 6 landed
> 2026-12-28**, which is this bookkeeping and the **sixteenth standing lesson**; its steps 3, 4 and 5 landed
> the day before and each deliberately left this file alone, a concurrent session having held it, because
> step 6 owns the plan's bookkeeping. **So PLANS 94, 95, 96, 98, 99 AND 100 ARE ALL FINISHED, and PLAN 97
> is built entire and down to one check the user runs, `CJ`.**
> ✅ **PLAN 101 IS NOW THE LIVE ANSWER — signed off 2026-12-28, the day it was written, all seven as
> recommended and its q1 gate put ALONE: SEVEN STEPS, NONE BUILT, and steps 2-4 are the code**, so it is
> the first plan in four that cannot be finished without touching `src/` or `app/`. ✅ **AND PLAN 102 IS SIGNED OFF TOO — 2026-12-28,
> all seven as recommended, its q1 gate put ALONE in a call of its own: SIX STEPS, NONE BUILT**, so it is
> the SECOND live answer, behind plan 101, and a session told "continue" still takes plan 101. ⚠️ **Plan 102
> is the first live plan to SHIP AN EDGE FUNCTION DEPLOY** (q3 (a), widening `mal-monthly-sync`'s `'tv'`
> break), and that deploy carries **plan 99's measured backlog** with it — said out loud in its check, not
> discovered. ⚠️ **This banner was found claiming `prd/102`'s gate was UNASKED after it had been asked and
> answered**: `097f730` rewrote this block from a state predating `52a57ff`, which is the ninth collision's
> shape — a shared file taken FROM a session rather than by it. Nothing else is buildable, and the blockers are unchanged from the sweep at `bcfce81` —
> plan 42's steps 5-7 wait on `AP` by `prd/28`'s own gate, plan 37 step 3 is abandoned, plan 66 is two
> SQL-editor reads, plan 41 is a clause of `AR`, plan 26 needs a device, plan 3 is last, and every other
> plan with a heading here is down to a check the user runs.
>
> **PLANS 97, 98, 99 AND 100 EACH HELD A LIVE-ANSWER PARAGRAPH HERE AND ALL FOUR ARE GONE, 2026-12-28** —
> **59 lines of prose in four paragraphs** (62 removed, three of them `>` separators), for four plans that
> are not the answer any more and every one of which ended by telling its reader it was *"not the record"*. **Read each plan's own heading for its state, its findings
> and what each step was** (plan 89 q2 (b)); `git show 84fa5fc:build_plan.md` holds the paragraphs. This is
> the block's own instruction carried out rather than quoted — **append the live state and delete what it
> replaces** — and the eighth standing lesson is why four superseded paragraphs are not kept beside the
> headings that supersede them.
>
> ⚠️ **The heading above is the only place in this block that names what to build, and that is a rule.**
> This sentence deliberately avoids the phrasing it is retiring, rather than claiming an exemption for
> the sentence that announces the rule — plan 93 faced the identical choice in `CHECKS.md` and refused
> the exemption, **because one carved for a rule's own announcement is the first crack in it.** There were
> **seven**, six of them superseded, and the live one sat **2,219 lines below the first** — which was an
> undated heading naming plan 59. **Plan 94 q2 (a) deleted the six and moved the live one here**, and q6 (a)
> is a test arm that keeps it to one. **A sitting that moves it rewrites THIS paragraph; it does not add a
> second one below.** That is the whole of the eighth standing lesson, applied to the sentence that was its
> worst case.
>
> ## State of play — **2026-11-27**
>
> **This block replaced the running banner on 2026-11-27**, at the user's instruction to cut this file
> down. **That banner was 2,273 lines and 198,248 bytes, measured at `cd147a8^` on 2026-12-24** — *not*
> the "1,325 lines" this sentence asserted for the 29 days before plan 94 step 2 corrected it, which was
> a figure about a document's own size carrying neither a date nor a route to how it was got (`prd/91`'s
> class, in the sentence that justifies this block's existence). What it dropped was a log: every
> superseded claim about what to build next, the round-by-round candidate history, two
> suspended-and-reverted rules, and the sitting-by-sitting narration of plans that have since landed.
> **All of it is in `git log`**, and none of it decided anything any more. **Keep this block short —
> append the live state and delete what it replaces, rather than stacking a new banner on top of the old
> one.** Stacking is how the last one reached 2,273 lines — **and how this one reached 3,532, which is
> 1.55× the banner it replaced and is what plan 94 is for.**
>
> ### The sitting log — **COMPRESSED 2026-12-26, plan 94 step 3, q1 (a): 57 dated sections and 247,146 bytes removed**
>
> **What was here:** a section per sitting, from 2026-11-29 to 2026-12-24 — *"Asked for a coding step,
> 2026-12-05"*, *"A TENTH non-code sitting, 2026-12-14"*, *"Round forty-five RAN 2026-11-30"*, *"PLAN 79
> IS SIGNED OFF"* — **79.4% of a block whose own instruction is to keep itself short.** Each was true when
> written; collectively they answered *"what does continue mean"* seven times and buried the live answer
> 2,219 lines down. **This is the 2026-11-27 compression run a second time, on the structure that replaced
> the first one**, and it is the same four categories that commit said it was dropping.
>
> **Read them with `git show 919a14e:build_plan.md`** — the commit before this cut, verified by reading it
> rather than by regenerating a sha from `git log` (`CLAUDE.md`'s rule). **Every sitting also has its own
> commit, and the commit message is the better record**, having been written from inside the work.
>
> **Nothing load-bearing left with them, and step 1 is the evidence rather than this sentence.** The one
> thing that would have been lost — **this repo's entire concurrent-write protocol, which lived here and
> nowhere else** — was promoted first, to `CLAUDE.md`'s *"Committing"* section and to the ninth Standing
> lesson, which indexes all nine collisions to their commits. The `awk`-strips-CR trap went with it. Step 1
> also cleared the rest by measurement: all six `docs/research/` files named here still exist, the
> forms-of-the-lesson counter is enumerated in the ninth-form lesson, plan 83's byte derivation is in plan
> 83's own heading, and the accessibility premise is in the register's round-forty-five entry.
>
> **The four sittings something outside this file cites by ordinal**, so that those citations resolve
> (`CLAUDE.md`: cite a file that exists, or say the thing is gone):
>
> | Cited as | When | What it did |
> |---|---|---|
> | the **seventh** non-code sitting | 2026-12-13 | Swept, found nothing buildable, and corrected `SPECS.md` where plans 81, 82 and 84 had each landed without touching it. Cited by `prd/88`. |
> | the **eighth** non-code sitting | 2026-12-14 | Fixed the `drop_reason` promise, found six false sites by grepping the column rather than working a named list. Cited by `prd/88`. |
> | the **eleventh** non-code sitting | 2026-12-15 | Added the rule that a sitting writing a PRD updates the "One PRD per sitting" block and the letter line **in the same commit** — after breaking it by its own hand. **That rule survives below**; only the attribution was here. Cited by `prd/88` ×2 and `prd/89`. |
> | the **twelfth** non-code sitting | 2026-12-15 | Its sweep found the unread `last_sync_at` column that became `prd/86`. Cited by `prd/88`. |
>
> **Nine `git show fbd945d:build_plan.md` pointers elsewhere in this file are untouched** — they name the
> 2026-11-27 cut, not this one.
> ### The open checks live in `CHECKS.md`, and this block names none of them
>
> **Neither a count nor a list of them is maintained here** (2026-12-24, `prd/92` q1 (a) and q2 (a)).
> `CHECKS.md` is the authority for a check's **state**; this file is the authority for what a check
> *is* and which plan owes it, and it records a pass as **prose** on the owning plan's heading. Told
> "continue the checks", read that file and give the user the first unticked one.
>
> **A sixteen-letter list stood here and is deleted rather than regenerated.** Written 2026-11-29, it
> still read as current on 2026-12-21, by which time it omitted **twenty-six** open checks — and the
> heading above it had *already* abandoned its own count for exactly that reason (*"the number in this
> heading is not maintained … Read the list, not the number"*) while leaving standing the list the
> number was about. `prd/36`'s write-no-number remedy applies to a list as it does to a count, and
> regenerating it was declined because nothing in this repo would keep it current.
>
> ⚠️ **This block said *"every `- [x]` here is a pass already reported, and an open one exists only in
> `CHECKS.md`"* until 2026-12-24.** It was true when written and stopped being true on **2026-11-27**,
> three lines of heading above it, in this same file: `cd147a8` compressed the check gate and took all
> **39** of this file's `- [ ]`/`- [x]` lines with it. **There are none here at all now.** The
> sentence then stood for 27 days, because nothing in this repo can check a claim a file makes about
> itself — which is the lesson in "A compression owes a sweep of the documents that name what it
> deleted", below.
>
> **Four of them go together in one sitting:** `AX`, `BB` and `AM`'s re-run are **one migration
> push**, and `AZ` is the same plan as `AX`. ⚠️ **This bullet states no count of the pending
> migrations** (plan 99 q3 (a), 2026-12-27) — it is a figure about the *remote*, which goes wrong
> without anyone touching this repo. Read it with `npx supabase migration list --remote`;
> `CHECKS.md` holds the last dated reading, and `docs/setup.md`'s *Deploy order* section holds the
> order. This bullet said *"three pending files"* from 2026-11-27 until today, by which time **six**
> were pending. ⚠️ **The scope is this bullet, not the file, and that was settled the same day the
> rule was written** — it read *"is written **here**"*, which a reader takes file-wide, and under
> which this file breaks its own rule twice. **A count carrying its reading date stays legal
> everywhere**, which is plan 91's rule and what `CHECKS.md`:1388 did right; what is banned is an
> undated figure a session reads to size the push. The four count sites this file holds are all
> legitimate on that test — two quotations of the retired form (this bullet and round sixty-one's
> register entry) and two dated readings (the previous sentence, and plan 99's own heading) — **which
> is also why `prd/99` q5 declines to put an arm over this clause**: nothing mechanical separates a
> live count from a quoted or dated one.
> **`AR` and `AQ` are the same page at the same two widths.** **`AS` has an ordering trap** — its
> "before" must be read off the **installed** app before a rebuild, because the old ranking exists
> nowhere else; say so first, not last. **`AW` is the opposite trap**: its "before" can no longer be measured at all, so it
> asks only for the after.
>
> ### The open question nobody should keep working around
>
> **The user cannot run SQL on this project, and there is no dev or staging database.** That has
> now blocked the full version of `AU`, `AX` and `BB`, and both remaining steps of plan 66. Each of
> those checks hands over the runnable half and names what it does not establish. **What replaces a
> SQL-editor read here is a decision for the user, not something a session should route around
> again.** `prd/52` q1's open question — whether the monthly-sync cron has ever fired at all — is
> the same gap.
>
> ### Letter for the next check written: **`CM`** — **`CL` IS SPENT, 2026-12-28: plan 102's sign-off took it under `prd/102` q7 (a), one letter covering BOTH the ONA landing and the Edge Function deploy, so this line advances in the same edit that spends it.** ⚠️ **THIS HEADING WAS FOUND ONE BEHIND when plan 102 was signed off — it still read `CK` after plan 101 had spent `CK` on 2026-12-28.** Plan 101's sign-off advanced the bullet in "One PRD per sitting" and **not this heading**, though its commit message says the letter line was advanced; the bullet declares *"This bullet IS the letter line"* while this heading kept a second copy, and **two records of one letter is what drifted**. This is the same failure as 2026-12-02, when this line still read `BQ` after plan 54 step 3 had taken it. **Both sites now read `CM` and a letter is still re-read off `CHECKS.md`'s trail, which is the only authority either of them paraphrases.** Previously: **ROUND SIXTY-TWO'S CLAIM IS RESOLVED TO NONE BY THE SIGN-OFF, 2026-12-27: all seven questions were answered (a), not one of which is a spending answer, so plan 100 spends no letter and `CK` STAYS NEXT** — resolved rather than carried, as rounds fifty-six's, fifty-eight's, sixty's and sixty-one's were, and unlike fifty-nine's, still the only one in eight rounds to move a letter. **ROUND SIXTY-TWO CLAIMED NO LETTER, 2026-12-27: `prd/100` takes none under ANY answer to any of its seven questions**, the subject being comments, documents and at most one test arm; constraint 4 bars a document-subject check as a class and criterion 5 forbids a user-visible surface appearing. **Not claimed conditionally** — unlike rounds fifty-six, fifty-eight, fifty-nine and sixty, there is no answer anywhere in `prd/100` §7 that could produce a check, which is `prd/93`'s, `prd/94`'s, `prd/95`'s, `prd/96`'s and `prd/99`'s shape. **Read in the working tree twice, before and after a concurrent landing, and `CK` was free both times**: a session committed `b0ac01b` and `56000bc` — plan 97 steps 5 and 6, which FINISHED that plan — while `prd/100` was being written, which is why the second read was made (`prd/100` §2.8). — **ROUND SIXTY-ONE'S CLAIM IS RESOLVED TO NONE BY THE SIGN-OFF, 2026-12-27: all seven questions were answered (a), none of which is a spending answer, so plan 99 spends no letter and `CK` STAYS NEXT — resolved rather than carried, as rounds fifty-six's, fifty-eight's and sixty's were, and unlike fifty-nine's, still the only one in seven rounds to move a letter.** **ROUND SIXTY-ONE CLAIMED NO LETTER, 2026-12-27: `prd/99` takes none under ANY answer to any of its seven questions**, the subject being documents and at most one test arm, constraint 3 barring a document-subject check as a class — and **the one thing in it that would merit a check, a push or a deploy, is explicitly OUT OF SCOPE and stays the user's to run** (§4), the checks that ride on a push being `AX`, `BB` and `AM`'s re-run, which exist already and belong to their own plans. Like `prd/93`, `prd/94`, `prd/95` and `prd/96` there is no answer that could spend one. Read in the working tree twice over, this line and `CHECKS.md`'s own trail, and `CK` was free both times; **a concurrent session committed `9392726`, `63a5a31`, `2b4aec8` and `4487d5b` during this sitting** — plan 96 step 2, plan 96's close, and plan 97 step 2 and its record — which is why the second read was made. — **ROUND SIXTY'S CLAIM IS RESOLVED TO NONE BY THE SIGN-OFF, 2026-12-27: q5 was answered (a), so plan 98 spends no letter and `CK` STAYS NEXT — the conditional is resolved rather than carried, as rounds fifty-six's and fifty-eight's were, and unlike fifty-nine's, which is the only one in six rounds to move a letter.** **ROUND SIXTY CLAIMED `CK` CONDITIONALLY, 2026-12-26: `prd/98` spends it under q5 (c) ALONE and returns it untouched under every other answer to every other question**, the subject being one document and one test arm, and q5 (c) being **recommended against** on `build_plan.md`'s own no-TalkBack constraint — so this is expected to resolve to **none**, like rounds fifty-six's and fifty-eight's and unlike fifty-nine's. Read in the working tree twice before the claim, this line and `CHECKS.md`'s own trail, and `CK` was free both times; `git status` held only the new PRD and `git log` showed no commit this sitting did not make. — **`CJ` IS SPENT, 2026-12-26: plan 97's q5 was answered (a)**, the device walk of the Library screen, so the conditional claim below resolved to a real letter and this line advances in the same edit that spends it (the rule four bullets down, broken by hand on 2026-12-14 and kept since). **`CJ` belongs to plan 97 step 6** and is not yet written into `CHECKS.md`, because the check is handed over when the step lands, not when the letter is taken. — **ROUND FIFTY-NINE CLAIMED `CJ` CONDITIONALLY, 2026-12-26: `prd/97` spent it under q5 (a) or (c) and returned it untouched under q5 (b)**, and the sign-off the same day resolved it to (a). The conditional was deliberate, exactly as rounds fifty-six's and fifty-eight's were — and unlike those two it resolved to *spent* rather than to *none*, which is the first time in five rounds a letter has actually moved. Read in the working tree twice before the claim — before the pick and again immediately before the edit — and `CJ` was free both times; `git status` held only the new PRD and `git log` showed no commit that sitting did not make. — **ROUND FIFTY-EIGHT CLAIMS NO LETTER, 2026-12-26: **CONFIRMED BY THE SIGN-OFF, 2026-12-26: q7 was accepted as written, so plan 96 spends no letter and returns none — the conditional is resolved rather than carried.** `prd/96` takes none under ANY answer to any of its seven questions**, the subject being at most two documents and one test file and every gate mechanical (`npx jest`, `npx tsc --noEmit`, `git cat-file -s`), so `CJ` is untouched by it. Like `prd/93`, `prd/94` and `prd/95` there is no answer that could spend one, nothing in it having a user-visible surface at all. Read in the working tree twice over, this line and `CHECKS.md`'s own trail, and both said `CJ` free — and **a concurrent session committed `a10a91e` and `bcfce81` between this sitting's two reads**, closing plan 94 and rewriting the stale banner this sitting had found at the top of this file, which is why both reads were made. — **ROUND FIFTY-SEVEN CLAIMS NO LETTER, 2026-12-26: `prd/95` takes none under ANY answer to any of its seven questions**, the subject being one test file and at most two documents and every gate mechanical (`npx jest`, `npx tsc --noEmit`, `git cat-file -s`), so `CJ` is untouched by it. Like `prd/93` and `prd/94` there is no answer that could spend one, nothing in it having a user-visible surface at all. Read in the working tree twice over, this line and `CHECKS.md`'s own trail, and both said `CJ` free — and **a concurrent session committed plan 94's sign-off (`6f9ef2e`) between this sitting's first read of this file and its second**, which is why both were made and why the round-56 paragraph two sections up had to be re-read before it was replaced. — **ROUND FIFTY-SIX CLAIMS NO LETTER, 2026-12-24: **CONFIRMED BY THE SIGN-OFF, 2026-12-26: q7 was accepted as written, so plan 94 spends no letter and returns none — the conditional is resolved rather than carried.** `prd/94` takes none under ANY answer to any of its seven questions**, the subject being one document — this file's own State-of-play block — and every gate mechanical (`npx jest`, `npx tsc --noEmit`, `git cat-file -s`), so `CJ` is untouched by it. Like `prd/93` and unlike `prd/92` there is no answer that could spend one, nothing in it having a user-visible surface at all. Read in the working tree twice over, this line and `CHECKS.md`'s own trail, and `git status` held only this sitting's new PRD — and a concurrent session committed plan 93 step 3 between the two reads, which is why both were made. — **ROUND FIFTY-FIVE CLAIMS NO LETTER, 2026-12-24: `prd/93` takes none under ANY answer to any of its seven questions**, the subject being one document and every gate mechanical, so `CJ` is untouched by it — and unlike `prd/92` there is no answer that could spend one, nothing in it having a user-visible surface at all. Read in the working tree twice over, this line and `CHECKS.md`'s own trail, and `git status` held only this sitting's new PRD.
>
> ⚠️ **SPLIT 2026-12-26, plan 94 q3 (a) — the same remedy plan 93 applied to `CHECKS.md`'s trail on
> 2026-12-24, and for the same reason.** This section was **15,592 bytes across 111 lines**, of which the
> heading line alone was **5,969 bytes** carrying **31 struck letters** and a chain of superseded claims,
> plus **16 per-letter paragraphs** for `BH` through `BX`, each an account of a claim that is spent. **The
> operative content of all of it was one word.** What is kept is the live claim, the rules, and the
> collisions; what is retired is every spent claim.
>
> **Read the full trail with `git show 05e45a2:build_plan.md`** — verified by reading it there, not by
> regenerating a sha from `git log` (`CLAUDE.md`'s rule, and five of this repo's nine pointers name a
> commit that is not the parent of the deletion and are right anyway).
>
> **The rules, which are the part that is not state:**
>
> - **A letter is taken when a PRD claims it, not when the check is run.** A–Z, AA–AZ, `BA`–`CI` are spent.
> - ⚠️ **Re-read this line in the working tree immediately before claiming a letter, and again immediately
>   before writing the claim into a file** — and again if `git log` shows a commit you did not make. The
>   two-read rule exists because **two sessions have claimed the same letter within minutes** (plan 66 step
>   5 and plan 61 steps 4+5 both claimed `AY`; the earlier commit kept it) and because **`BA` was taken by
>   another session mid-build.** It held again on 2026-12-24, when two sessions edited this one line in the
>   same hour and neither clobbered the other, and on 2026-12-26, when a concurrent session committed plan
>   94's sign-off between this sitting's two reads.
> - **A line number is not a way to find this line.** A `sed -n '150p'` read found it at 150 once and at
>   153 an hour later. Grep the heading text.
> - **Advance this line in the SAME edit that spends the letter.** The 2026-12-14 sitting broke that by its
>   own hand, correcting the line to `CE` and then claiming `CE` in the same sitting.
>
> **The wider form of all of this is now `CLAUDE.md`'s "Committing" section and the ninth standing
> lesson**, which index all nine collisions to their commits. This section keeps only what is specific to
> claiming a letter.
> ### Standing constraints on what a check may ask for
>
> - **No SQL** — see above.
> - **No TalkBack.** No device here can install it, so a check must never need it. Check `H`'s
>   hearing clause was ticked without one; its grid clause did pass by script.
> - **Never start the emulator, a device or Metro without the user's consent.** A general
>   go-ahead does not cover it; check port 8081 before starting anything.
> - **A check whose subject is a document is not written at all** — decided 2026-11-27 as a class.
>   See "Standing lessons".
>
> ### Two decisions from 2026-11-27 that change how this repo is kept
>
> - **The citation key.** A `prd/N` citation whose file is gone resolves through "Deleted PRDs, and
>   where to read them" below. **Never repair such a citation by editing the comment.**
> - **Document-checks are dropped as a class**, and `prd/21`, `30`, `44`, `48`, `55`, `57` are
>   deleted. `prd/31`, `prd/38`, `prd/56` and `prd/26` were held back, each for a reason recorded
>   in that table. **The paperwork-shrinking offer is now TAKEN UP — do not re-offer it as open.**
>   **`prd/91` joins them 2026-12-19, held back though its last step landed the same day**, for two
>   reasons: `__tests__/specsPointers.test.ts` reasons about it in terms (the `prd/56` and `prd/87`
>   shape), and **deleting it would need a key row in the same commit or plan 90's new `prd/` arm
>   goes red** — which is that arm working, not an obstacle, but deletion was never in plan 91's
>   scope and plan 90 set the precedent that deleting a PRD is the user's call. **So the held-back
>   list is five.**
>
> ### One PRD per sitting, and the user picks
>
> The standing rule, restored after the one sitting it was suspended for. A session that writes one
> leaves this block telling the next session to write the next one — **it does not stack a new banner.**
> Any feature or setup change these two files do not already describe starts with a PRD, signed off before
> code; a fix, or a step the plan already names, needs none.
>
> ⚠️ **A SITTING THAT WRITES A PRD UPDATES THIS BLOCK AND THE LETTER LINE IN THE SAME COMMIT AS THE PRD
> ITSELF.** Both go stale by the act of writing one, and nothing else makes the two happen together. The
> rule was added 2026-12-15 by the sitting that had just broken it by its own hand. **It is the one thing
> in this section that is not state**, and it is why the rest of the section can be short.
>
> **State, 2026-12-26 — written in place rather than above what it replaces** (plan 94 q5 (a); this block
> carried 15 ⚠️, 8 parenthetical retractions and five admissions of its own staleness, 12,989 bytes of it,
> and all of it is in `git show 919a14e:build_plan.md`):
>
> - ✅ **`prd/101` IS SIGNED OFF — 2026-12-28, all seven as recommended, the day it was written. `prd/102`
>   IS WRITTEN AND AWAITS SIGN-OFF, so the next sitting puts ITS gate rather than writing a PRD.** Both were
>   written in one sitting, the user having asked for *"only non-coding parts … write prds"* — **the second
>   suspension of the one-per-sitting ask, and the verification pass was NOT suspended with it.** ✅ **`prd/101`'s
>   q1 WAS PUT ALONE, IN ITS OWN CALL, AND (b) WAS DECLINED WITH ITS CHEAPNESS VISIBLE** — the three shapes drawn
>   side by side with each one's cost inside its own option, which is the half plan 100's blanket sign-off could
>   not evidence. q1 (a) For you's card with the `FlatList` kept, q2 (a) 178/16 and `DESIGN.md`:260 corrected,
>   q3 (a) `src/components/WebPosterCard.tsx`, q4 (a) `PosterTile` keeps the horizontal section rows alone,
>   q5 (a) the shared card gains a badge, q6 (a) two arms in a new `__tests__/discoverGrid.test.ts`, q7 (a)
>   **`CK` spent**. **No code is written.**
> - ✅ **PLAN 100 IS FINISHED, 2026-12-28 — all six steps landed and it owes no check; read plan 100's own heading for its state and its seven findings, not this bullet** (plan 89 q2 (b)). **`prd/100` IS SIGNED OFF — 2026-12-27, all seven as recommended, the day it was written; round SIXTY-TWO's pick, so round SIXTY-THREE writes the next one.** ⚠️ **Its q1 step-0 gate was NOT put as a separate question** — the sign-off was one blanket instruction, so (d) was priced in the PRD's text and never refused in isolation; `prd/100`'s status line records that rather than claiming the gate ran. `prd/100-the-citation-that-resolves-to-the-wrong-line.md`, **plan 100** — the user picked it from four candidates the round measured, **two fresh and two carried in the register.** Subject: **16 of the 36 line-number citations in live source, documents and migrations point at a line that does not hold what the citing sentence says, and every one of them RESOLVES.** Hand-verified, all 36 opened. **The predictor is the TARGET, not the citer**: all 5 citations whose target is an append-only migration are correct, where source under `app/`/`src/`/`supabase/functions/` is 13 of 27. **Zero are past end of file**, which is the only mechanically detectable form and the whole reason nothing has ever reported this. ⚠️ **THIRD OCCURRENCE OF A CLASS ALREADY SEEN AND DEFERRED**: `bd5e609` (2026-12-02, plan 53) names one instance in `__tests__/kindDeclaration.test.ts`:23-27, decides against pinning line numbers in a test — **a decision `prd/100` constraint 3 treats as BINDING** — and ends *"the off-by-one is left for a documentation pass to fix"*. **Twenty-five days.** **Its q1 is a step-0 gate to be asked ALONE and (d), declining, is live**, its argument being that nothing is broken and that `bd5e609` already priced this once. **`CK` IS CLAIMED BY NOTHING** (q7). ⚠️ **A concurrent session finished plan 97 underneath this PRD** — §2.8, where the sweep is re-run and all 36 verdicts are re-confirmed because neither commit touched `src/`, `app/` or `supabase/`. **Read `prd/100` for what each step is; this bullet is not the record.**
> - ✅ **`prd/99` IS SIGNED OFF — 2026-12-27, all seven as recommended, its q1 step-0 gate asked ALONE with (d) live — so no PRD awaited sign-off and round SIXTY-TWO wrote the next one, `prd/100`, whose bullet is above this one.** ✅ **PLAN 99 IS FINISHED, 2026-12-28 — all four steps landed and it owes no check; read plan 99's own heading for its state, not this bullet** (plan 89 q2 (b)). ~~**Steps 1 and 2 both landed the same day, in the same non-code sitting as the sign-off**, which is the whole document half of the plan; steps 3 and 4 are code and bookkeeping.~~ **Read plan 99's own heading for the three findings** — q5's arm was underspecified by two further rules the plan writes into `CLAUDE.md` and this file (**put to the user and answered the same day: TWO arms**, the amendment in `prd/99` q5), the PRD's own `build_plan.md`:137 citation had drifted to 140 in one day, and *"Three rules about this split"* became *"Four"* and took a test comment's heading citation with it. **This paragraph is not the record.** Round sixty-one ran 2026-12-27 and
>   produced `prd/99-the-backend-nobody-deployed.md`, plan 99 — **the user picked it from four candidates the
>   round measured, one fresh and three carried in the register.** **Its q1 is a step-0 gate asked ALONE and
>   (d), declining, is live.** Subject: **the deployed backend is 24 days behind the repo on BOTH halves and
>   nothing records it** — **6 of 32 migrations unapplied** (last applied `20261203000000`, 2026-12-03) and
>   **11 of 13 Edge Functions changed in their own source since their last deploy**, read off
>   `npx supabase migration list --remote` and `functions list` on 2026-12-27. **Nothing is broken, and the
>   reason is a coincidence**: both halves are behind by the same four plans' work (80, 81, 85, 88), so the
>   deployed `mal-oauth-callback` (2026-11-08) predates the `mal_pending_links` write (2026-12-11) by 33 days.
>   ⚠️ **THE HAZARD IS THAT `functions deploy` ALONE — the cheaper command, needing no database decision —
>   WOULD BREAK MAL LINKING IN PRODUCTION**, that function inserting into a table the remote has not got; it
>   fails closed, as `prd/80` q4 intended, which makes it safe and non-functional. **A push is the user's and
>   is OUT of scope.** ⚠️ **THE ROUND'S PITCH WAS WRONG TWICE, ONCE IN EACH DIRECTION** — §2.6: *“a stale
>   count”* was far too small (`GLOSSARY.md`:188 is **true of production and false of the repo**, the drop
>   migration being one of the six) and *“MAL linking is broken”* was false. **Neither error was in the data;
>   both were in the inference**, which is the seventh round running to be corrected by measuring itself and
>   the first where the data was right throughout. **`build_plan.md`:137's *“three pending files”* is wrong by
>   2× and `CHECKS.md`:1388's *“sixth pending”* is right — because it dated its reading, which is plan 91's
>   rule passing its first real test.** The original bullet:
> - **`prd/98` IS SIGNED OFF — 2026-12-27, all seven as recommended — so NO PRD AWAITS SIGN-OFF and round
>   SIXTY-ONE writes the next one.** Round sixty ran 2026-12-26 and
>   produced `prd/98-the-mapping-the-code-stopped-following.md`, plan 98 — **the user picked it from four
>   candidates the round measured**, three of them fresh. ✅ **Its q1 was a step-0 gate, was asked ALONE on
>   2026-12-27 with (d) live, and the user answered (a).** Subject: **`SPECS.md`:189 states a MAL→app mapping the import deliberately stopped
>   following** — `completed → watched entry` is false for an arc-tracked entry since plan 42 step 4 — and
>   it is the **second occurrence of the class `a289fa6` fixed on 2026-12-13 as a one-off whose own title
>   says *"and no test could tell"*, with no test built.** ⚠️ **The round's pitch claimed TWO false
>   sentences and there is ONE**: `SPECS.md`:84's One Piece parenthetical is **true**, plan 42 step 3 having
>   changed the mechanism and not the data (*"ONE entry today"*, *"behaviour is unchanged"*). The fifth round
>   running to be falsified by measuring its own pitch, and again in the direction that made it look bigger.
> - ✅ **PLAN 97 IS BUILT ENTIRE AS OF 2026-12-27 and is down to one check the user runs, `CJ`.** Its steps
>   2, 3, 4, 5 and 6 all landed that day across three coding sittings; **read plan 97's own heading for the
>   findings, not this bullet** (plan 89 q2 (b)). ~~**NO PRD AWAITS SIGN-OFF, so round SIXTY writes the next one.**~~ Round fifty-nine ran 2026-12-26 and
>   produced `prd/97-the-screens-that-outgrew-their-route-file.md`, plan 97 — **the user picked it from three
>   candidates the round measured, then signed it off the same day, all seven questions as recommended** —
>   which makes it the **eighth round running** to spend itself on its own sign-off. ⚠️ **The commit that
>   wrote the PRD (`00dc6c5`) says the opposite, calling it *"the first round in eight not to spend itself on
>   its own sign-off"*.** That was true when written and was falsified an hour later by the user signing off;
>   **the message is left alone** (`CLAUDE.md`: *"A wrong commit message is better than a rebase … record the
>   correction in the next message instead"*), and this is that record. ~~**Steps 1-6 are all buildable** and
>   none of them is built**~~ — **corrected in place 2026-12-27 (plan 94 q5 (a)): ALL SIX ARE BUILT**, and
>   the plan is down to `CJ`. That clause was true the day it was written and false from the next;
>   read plan 97's own heading, not this bullet.
> - **Rounds fifty-six and fifty-seven are CLOSED: plans 94 and 95 are both FINISHED, 2026-12-26**; round
>   fifty-eight is signed off with its step 2 outstanding. **Read each plan's own heading for its state, not
>   this bullet** (plan 89 q2 (b)) — a plan's state is recorded once, and restating it here is the
>   duplication the sixth standing lesson is about.
> - **The candidate pool GAINED one entry 2026-12-28 — three wide-web layout candidates, `A1`, `A2` and
>   `A10`, from a six-lens cross-session review.** Read the register, not this bullet: every figure there is
>   re-derived on paper against the tree rather than carried from the review, **one of the three having
>   arrived with arithmetic that does not hold**. ⚠️ **No total is restated here, deliberately.** The bullet
>   below says **FOUR**, and its own list omits round sixty-two's `DESIGN.md`/`PRODUCT.md` candidate, added
>   2026-12-27 — **so that figure was already one behind before this entry existed.** A count written here
>   is a second record of something only the register settles, which is the sixth standing lesson, and this
>   sitting did not re-measure it. **Count the pool off the register.** The bullet this one supersedes:
> - **The candidate pool now holds FOUR entries, three of them measured 2026-12-26** — read the register,
>   not this bullet, for each one's claim. Phase 13's finding 1 (below); **`LibraryScreen`'s two render
>   branches**, 332 code lines, deferred by the user's decision on plan 97 step 1 rather than by ignorance;
>   and round sixty's two unpicked fresh candidates, **the absent linter** and **the comment convention's
>   missing check**. ⚠️ **Both of round sixty's were measured and BOTH figures collapsed under
>   hand-verification** — 52 → 1 and 82 → 39-and-soft — which is recorded with them so a later round
>   inherits the collapse and not the first number. The original bullet:
> - **The candidate pool still holds ONE entry: Phase 13's finding 1**, re-measured 2026-12-26 by round
>   fifty-nine and holding exactly — zero `React.memo` in `app/` or `src/`, 13 inline `renderItem={` closures
>   across 8 files. **Its premise is still unmeasured on a real library**, so its step 0 is a device reading
>   and it goes to the user first. ⚠️ **It overlaps plan 97's three files, so whichever lands first makes the
>   other cheaper** — `prd/97` §2.7 scopes it out rather than folding it in, and says why.
> - **`CL` IS SPENT AND THE NEXT LETTER IS `CM`.** Plan 102's sign-off took `CL` on 2026-12-28 under
>   `prd/102` q7 (a) — **one letter for both halves**, the standalone ONA landing and the Edge Function
>   deploy, which q3 (a) makes one sitting — and it is in `CHECKS.md` as the **forty-first** trail entry
>   with **no check body**, no step of plan 102 being built. ⚠️ **`prd/102` q7 named `CK` and did NOT get
>   it**, `CK` having gone to plan 101 hours earlier: both PRDs were written in one sitting and both
>   state a letter only one can hold, so **re-read the trail, never carry a letter out of a PRD** — the
>   rule earned its keep the same day it was written. ⚠️ **AND THE `### Letter for the next check
>   written` HEADING WAS FOUND ONE BEHIND at `CK`** when plan 102 was signed off, plan 101 having advanced
>   this bullet and not that heading. **Two records of one letter is what drifted; both now read `CM`,
>   and `CHECKS.md`'s trail is the authority both of them paraphrase.** Previously: **`CK` IS SPENT AND
>   THE NEXT LETTER IS `CL`.** Plan 101's sign-off took it on 2026-12-28 under
>   `prd/101` q7 (a), and it is in `CHECKS.md` as the **fortieth** trail entry with **no check body** — no step
>   of that plan being built, which is the `BK`/`BM`/`BW`/`BZ`/`CB`/`CC`/`CD`/`CF` precedent. **This bullet IS
>   the letter line** — the sentence below that calls it *"the letter line above"* has no referent and is
>   retired with this edit rather than left pointing nowhere. Previously: **`CK` IS FREE AND IS STILL NEXT.
>   ROUND SIXTY-TWO CLAIMED NONE AND THE SIGN-OFF RESOLVED IT TO NONE the same day** (`prd/100` q7, signed 2026-12-27) — **the claim was never conditional,
>   there being no answer in it that could produce a check** — so **four of the last five rounds returned
>   their letter and only round fifty-nine's moved one.** **`CJ` is SPENT and now has a body**, plan 97
>   step 6 having handed it to `CHECKS.md` on 2026-12-27. The letter line above is the authority for which
>   is next; re-read it there, never here. Previously:
> - **`CJ` IS SPENT and the next letter is `CK`.** Round fifty-eight claimed none (`prd/96` q7); **round
>   fifty-nine's conditional claim resolved to SPENT** when q5 was answered (a), which is **the first letter
>   to move in five rounds**. It is not in `CHECKS.md` yet — a check is written there when its step lands.
>   The letter line above is the authority for which is next.
>
> ⚠️ **Why this section is written as a list of four facts and not as prose: it went stale at the moment a
> session read it five times running, twice by its own author within the hour**, and the remedy that failed
> was keeping it current. Prose invites an append; a four-line list invites a replacement. **If you are
> adding a fifth bullet, check first whether it replaces one of these four.**
> ### Plan 37 step 3 is closed as abandoned
>
> Check `K` — the probe reading that decided whether step 3 ships — was ticked without its numbers,
> and the figures that would have justified building it do not exist. Re-opening it means re-running
> the probe first. **`prd/21` was deleted 2026-11-27 and is still the only written form of what step
> 3 would be: `git show 0d91049:prd/21-recommendation-supply.md`.**
>

> ### The rounds-13-to-36 candidate pool — **RETIRED 2026-12-26, plan 94 q4 (a): 34,716 bytes, and it said itself it was empty**
>
> It closed with *"So round thirty-six inherits NOTHING — the pool is empty"*, written for a round that was
> **twenty-one rounds ago**, and almost every entry in it was struck. **Read it with
> `git show 05e45a2:build_plan.md`** — verified by reading the section there and comparing it byte for byte
> with the working tree (34,716 bytes, identical), not by regenerating a sha from `git log`.
>
> **Its two unspent entries moved to `## What is still owed`**, which is where candidate state belongs and
> is the one place a round looks: the **gated ONA/OVA/special mapping** and the **twice-declined CORS
> wildcard note**. They are not copied here — a candidate's state is recorded once.
>
> **What is kept here instead, because it is live negative knowledge and not candidate state: the sweeps
> already paid for. DO NOT RE-RUN THESE.** A round that re-runs one spends its sitting confirming a
> clearance.
>
> - `api_cache` fields; the persisted-cache version; accessibility labels on every `IconButton`.
> - **Every exported `src/domain/` function has a test** — ten checked by name, all ten covered. The
>   *"`__tests__/` mirrors `src/domain/` 1:1"* layout rule holds **by function, not by filename**: three
>   modules have no same-named test file and that is not a gap.
> - **`app/`'s async loads all reach a `catch`** (the one exception, `recommend.tsx`:234, was plan 59's and
>   has landed).
> - **No `TODO`, `FIXME`, `XXX` or `HACK`** anywhere in `src/`, `app/`, `supabase/functions/` or
>   `__tests__/`.
> - **Exactly one `security definer` function in the repo** — `model_call_consume`
>   (`20261011020000_model_call_quota.sql`:47) — **and it is correct**: `set search_path = public`, `execute`
>   revoked from `public`/`anon`/`authenticated` and granted to `service_role` alone. The Supabase-linter
>   class of defect is absent.
> - **The share slug is not enumerable** — `replace(gen_random_uuid()::text, '-', '')`, written by a column
>   default the client has no grant to set (`20261015010000_shared_libraries.sql`:29).
> - **Every table carries RLS** — counted both ways in `supabase/migrations/`, 11 `create table` against 11
>   `enable row level security`, names matched. No RLS-forgotten-on-a-table defect exists.
> - **The two obvious sweep directions are exhausted:** sweep `app/` and `src/components/`, not the Edge
>   Functions and not the repositories.
>
> ⚠️ **One clearance in that list was WRONG for three rounds, and the lesson is about the instrument.**
> The four `[plan36 probe]`/`[plan37 probe]` counters were cleared as *"gated on checks the user still
> owes"* when **both gates had already closed** — check `I` ticked 2026-11-10, plan 37 step 3 abandoned
> 2026-11-23 — so they were leftovers in exactly the sense the sweep was looking for and the entry said the
> opposite. **A clearance resting on a gate being open must name the gate AND re-read whether it is still
> open**, because later rounds read a cleared entry as settled. All four are deleted (plan 75 step 2,
> `452bbc5`) and `__tests__/deadCode.test.ts` now holds the class, so the next probe cannot ship under a new
> label the way these shipped under a documented one.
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
| `prd/59` | plan 73 | `git show 1b6225b:prd/59-four-roles-with-no-container.md` | Four roles with no container. Built entire 2026-12-20; check `AK` passed the same day. **Its step-0 reading lives on in `docs/research/aria-state-attributes.md`, third reading** — that is where the ARIA argument is, not here. |
| `prd/56` | plan 70 | `git show 8e3e1f8:prd/56-the-props-that-stop-at-the-allowlist.md` | The props that stop at the allowlist. Built entire 2026-11-26; **check `AB` is still open**, which is why this row matters more than most — its finding 5 role/attribute table is cited 15 times. |
| `prd/87` | plan 87 | `git show 8e3e1f8:prd/87-the-two-documents-no-test-can-reach.md` | The two documents no test can reach. Finished 2026-12-19; check `CF` passed. Its q1 (a) is what `prd/89` reasoned from, and plan 89 landed 2026-12-20. |

**The commit is the one before the deletion, so every pointer resolves at any later HEAD.** A
future deletion adds its own rows with its own sha rather than re-pointing these.

### What this table is, and what it is not — **measured 2026-12-19, plan 90 step 1**

**Nine rows is the whole table and that is correct: it is the route for deletions FROM 2026-11-27 ON,
and the earlier ones are pointed at their citation sites instead** (plan 90 q3 (a)). The numbers,
so the table stops reading as an incomplete census of something: **21 PRD files have ever been
deleted; nine are listed above; `prd/1` and `prd/29` are cited nowhere in the tree and need no route
at all — so 19 need one, not 21.** The other ten are cited **50 times across 42 files**, and that
figure is about the pre-2026-11-27 deletions only, so none of the three rows added on 2026-12-20 moves it.
**Three rows were added on 2026-12-20** — `prd/59` when plan 73 finished, then `prd/56` and `prd/87`
once their holds were measured as spent. They are the first rows this table has gained since it was
measured, **so the six-row figures below are the state on 2026-12-19 and the row count is the one
thing in this section that has moved since.** `prd/56` is the largest route this table carries: **15
citations across 8 live files**, seven of them in `__tests__/announcedControls.test.ts` alone.
⚠️ **`prd/87`’s count was understated in the held-back list at SEVEN and is TEN** — three in
`docs/setup.md`, four in `__tests__/setupPointers.test.ts`, **and three more in
`__tests__/specsPointers.test.ts` added by plans 89 and 90 after the figure was written.** The entry
aged by being correct when written and never re-measured, which is the same failure plan 89 catalogued
one section up — and the count was re-derived here rather than copied forward.

**Those ten resolve at the citation site, under the convention this table replaced.** Its commits
name themselves: *"Delete plan 14's PRD, and re-point what cited it"* (`8ba8fe9`, 2026-11-12),
*"Re-point the thirteen citations to two PRDs deleted yesterday"* (`8c0efb0`, 2026-11-23), *"Point
the twelve citations that named a deleted PRD with no pointer"* (`af0cb4f`, 2026-11-23), *"Delete
three of the seven PRDs, 59 citations re-pointed first"* (`0beaee3`, 2026-11-23), *"Delete prd/54,
the deletion plan 70 owed"* (`8e96143`, 2026-11-26). **This table arrived one day after the last of
them**, to stop the *rewrite* they performed — and the pointers they had already written were
correctly left where they were. **49 of the 50 citations carried one when this was measured on
2026-12-19**, 47 within 12 lines of the number, **and step 2 points the fiftieth — so a reader of this
paragraph after that step should expect 50.** **The superseded convention is the majority of the tree,
and a rule naming only this table describes the minority**, which is why `CLAUDE.md`'s bullet names
both as of the same day — and why the bullet states it as *"every such citation but one"* rather than
as a count its own plan moves.

⚠️ **A POINTER IS VERIFIED BY CONTENT, NEVER BY REGENERATING IT.** All nine of the inline pointers
hash identically to the parent-of-deletion revision — **and five of the nine name a different commit
and are correct anyway**, the file having been untouched between. An audit that recomputes these
shas from `git log --diff-filter=D` would "fix" five working pointers, which is the trap for the next
hand that tries to tidy them.

⚠️ **ONE CITATION IN THE TREE RESOLVES NOWHERE** — `__tests__/sharedLibraryMapping.test.ts`:350's
bare `prd/53` — and **`af0cb4f` above is the sweep for exactly that, naming `prd/53` in its own
message.** It missed the site by construction: its instrument is *"every `prd/<n>-<name>.md` string
in a tracked file"*, and a bare number has no `-<name>.md` to match. **Plan 90 step 2 is the one
pointer that closes it**; step 3 is the arm that would have caught it.

### Three are held back, each for a reason already written down — **four as of 2026-12-19, and TWO OF
THOSE FOUR WERE DELETED ON 2026-12-20** once their reasons were measured as spent. `prd/87` and
`prd/56` are **gone, with rows in the table above**; `prd/31` and `prd/38` remain, and neither of their
reasons has lapsed; **`prd/94` joined them 2026-12-26**. **The heading was "Three", then "four as of
2026-12-19", then "Two", and is "Three" again — it is rewritten rather than appended to, which is this
file's rule for a count that moved, and the number going back up is the reason the trail is kept.**

- **`prd/31`** (plan 45, built) — `prd/42` cites it **six times** and *reasons about it*, including
  an open question on build order against plan 45. Not a background reference. **Still held: `prd/42`
  is unbuilt, so this is the one remaining hold of the original shape** — a PRD about to be reasoned
  from — rather than a hold about citation cost.
- **`prd/94`** (plan 94, built and finished 2026-12-26) — **the user's answer, taken against step 6's
  own default of deleting with a citation-key row.** 423 lines. **Six source citations, all in one
  place and all REASONING from the file rather than referencing it**: `__tests__/specsPointers.test.ts`
  arm 10's header, where three name `q6 (a)` and one `edge case 8` — the byte-ceiling alternative and
  the argument that killed it, which is the arm's whole justification for banning a form instead — and
  **two are bare `prd/94`**, the shape that dangles. Plus `prd/95`:123, which cites **`prd/94`:127 by
  line number**. **Stated as a COST, not a condition**, which the paragraph below makes the rule: a key
  row would resolve the two bare citations mechanically, but it would leave an arm's reasoning pointing
  into a file a reader has to reconstruct from `git show` — and **that cost does not fall as the tree
  moves, so nothing about this hold resolves on its own and no re-read is owed.** The day it is paid is
  a day someone chooses to pay it.
- **`prd/38`** (plan 52, built) — **sixteen citations across six source files**, naming specific
  numbered items (`success criterion 5`, `constraint 6`, `q2`’s "both" half), plus two in
  `prd/15`, the §3(c) document. 451 lines is not worth touching the OAuth callback and that file
  in one sitting. Deferred, not declined. **Still held, and the reason is unchanged** — it was never
  about another document reasoning from it, so nothing that happened on 2026-12-20 touches it.

**What the two deletions settled, written here because the lesson is about this list and not about
those files.** Both were held by a *condition*: `prd/87` "once plan 89 is decided", `prd/56` "while
plan 73 is awaiting sign-off". **Both conditions were met and neither entry said so** — plan 89 landed
and plan 73 finished within a day of each other, and this list went on reading as live. A hold stated
as a condition is a hold that goes stale silently, because nothing re-reads it when the condition
resolves; `prd/31`'s and `prd/38`'s holds are stated as *costs* instead, which is why neither has
aged. **If a future hold is written as a condition, the entry that writes it owes a re-read the day
the condition could resolve, and nothing in this repo will issue that reminder.**

**And `prd/26` stays, unchanged from the 2026-11-23 answer**: `prd/28` cites it and plan 42 is
unbuilt.

## Standing lessons, kept because each was learned the expensive way

> ### A citation that RESOLVES is not a citation that is right, and the predictor this plan was signed off on was FALSE — **learned 2026-12-28, plan 100 q6 (a), and it is the SIXTEENTH unswept surface**
>
> **The rule, now in `CLAUDE.md`'s *“Cite a file that exists”* bullet:** a citation names what it
> points at — an identifier, a quoted phrase, a heading. A line number may ride along as an aid to
> finding it, but is **never the identification itself**. Arm 14 of
> `__tests__/specsPointers.test.ts` holds the **form** and never a number.
>
> **What it cost to find: 102 line-number citations in this tree, and 52 of them pointed at a line
> that did not hold what the citing sentence said.** Every one was opened by hand, because **none of
> them is detectable by machine**: the one form a tool could catch is a number past end of file, and
> that is not the form these take. A stale number lands on real code and reads exactly like a working
> citation — **there is no error state anywhere**, which is why nothing had ever reported any of it
> and why the mechanism had to be about the **form** of a citation rather than the validity of a
> number. The twelfth lesson's `prd/N`-resolving-to-the-wrong-plan is the same failure shape.
>
> ⚠️ **THE PREDICTOR THE PRD NAMED WAS FALSE, AND THAT IS THE PART WORTH CARRYING.** On the first 36,
> §2.3 measured that *“all 5 citations whose target is an append-only migration are correct”* and
> concluded the predictor is the **target** and never the citer — so q1 was signed off on *“a citation
> whose target is edited in place carries no line number; one into an append-only file may.”*
> Finishing the sweep found **six wrong citations with an append-only target**, and the reasoning
> fails twice: **append-only protects a line from *drifting*, never from being wrong when it is
> written**, and **this repo's migrations are not append-only in their comments** —
> `20260807000000_series_schema.sql` has five commits. **The data was right and the inference was
> wrong**, which is the fourteenth lesson one day later; the live rule is target-independent, and the
> retired draft is written beside it because it is the obvious wrong rule to re-derive from the right
> data.
>
> ⚠️ **THE REPAIR BROKE A CORRECT CITATION BY ITS OWN HAND, which is the mechanism in miniature.**
> Lengthening a comment in `20261019020000_series_drop_reason.sql` pushed the `add column` below it
> down one line and falsified a citation in `20261219000000`'s header that had been correct until
> that minute. **A comment edit moves the code under it** — which is also the second reason the
> append-only premise fails. It was caught by diffing **every cited line's text** against `HEAD`
> after the repairs; **reading the diff would not have shown it**, the broken citation sitting in a
> file whose own diff looked clean. The fix was to **name the DDL**, renumbering to the new line
> having re-armed the same trap.
>
> **Two further properties of the class, both found by doing the work rather than by reasoning about
> it.** **It propagates by being copied** — 27 of the 39 distinct wrong numbers appeared at more
> than one site, `CLAUDE.md`:64 at **ten** and `SPECS.md`:145 at **twelve** — so a renumber by
> substitution breaks the sites where the same number is *correct* for a different claim, which is
> `CLAUDE.md`'s standing ban on substitution earning itself again. **And a derived figure rides along
> with the number:** *“fifteen lines apart”* was :30 minus :15, so correcting the citation alone would
> have left the subtraction wrong.
>
> ⚠️ **TWO CITATION FORMS WERE INVISIBLE TO EVERY SWEEP IN THE PLAN**, which is the fifth lesson
> about instruments: `CHECKS.md`'s markdown links, `[path:line](path#Lline)`, whose leading `[`
> defeats a path match — **eight sites inside one check that says *“read the comment at the line
> given”*, so a wrong number there does not mislead a reader, it makes a user-run check
> unrunnable** — and bare `:NNN` self-citations, two of which cited **different** lines for the same
> fact and disagreed with each other. **The population was 102, not the 67 the first finder saw.**
> And the test arm then read a **different population again**, finding six the resolution sweep could
> not see by construction: sentences whose numbers were all **correct** and in which the number was
> still the only thing identifying anything.
>
> ⚠️ **TWO MORE INSTANCES THE DAY THIS LESSON LANDED, 2026-12-28, recorded 2026-12-29.** Neither was
> found by a test and neither had an error state anywhere, which is this lesson's own claim holding
> rather than new knowledge. **(1) `prd/102`'s q7 named `CK` as its check letter when `CK` had gone to
> plan 101 hours earlier** — both PRDs were written in one sitting and both stated a letter only one
> could hold. **The reference RESOLVED**: `CK` is a real letter with a real trail entry, just another
> plan's, which is the twelfth lesson's `prd/N` shape exactly. It was caught only because the letter was
> re-read off `CHECKS.md`'s trail immediately before q7 was put, instead of being carried out of the PRD.
> **(2) A draft of `CK`'s OWN BODY said the `key={gridColumns}` remount was *"registered as a candidate
> (A4)"*, and it was not** — the six-lens handover named A4 expressly as a thing it was NOT proposing,
> and the register entry from that handover covers A1, A2 and A10 only. That citation would have resolved
> to a real entry not containing what it claimed, **inside a user-run check, where a wrong pointer makes
> the check unrunnable rather than merely wrong**. Caught in the draft.
> **What both share with the 52: the target existed.** And the instrument in both was a session re-reading
> its own draft or the tree against it — **never a test**, because the whole point of this lesson is that
> no test can see this.
>
> ⚠️ **A THIRD was proposed for this list and belongs to the TENTH lesson instead.** `097f730`'s rewrite
> of this file's banner from a state predating `52a57ff` restored a claim that `prd/102`'s gate was
> unasked after it had been asked and answered. **That is a stale forward-looking instruction, not a
> citation** — nothing in it points anywhere, so nothing about it resolves — and filing it here would
> have been **this lesson's own error committed inside the lesson**. Two sessions independently described
> the day as "three instances of one class"; it is two of this one and one of the tenth.
>
> ### A dropped column has THREE readers and the deploy rule names one — **learned 2026-12-28 by breaking the live site, and it is the FIFTEENTH unswept surface**
>
> **The rule:** before dropping a column, check the tree, the deployed Edge Functions, **and the
> deployed web bundle**. `docs/setup.md`'s deploy-order exception says a migration that drops
> something *"a deployed function still reads"* is safe only after that function's deploy. **It
> names two artifacts and there are three.** The Render bundle is built from `origin/master` at
> deploy time and then frozen, so it can read a column that neither the tree nor any function does.
>
> **What it cost.** Plan 88 argued `series.drop_reason` was safe to drop because nothing reads it,
> and that was **true of the repo**. `20261219000000` was pushed 2026-12-28 and the Library stopped
> loading for every web user the same minute. `origin/master` was at **2026-11-15** with local
> `master` **329 commits ahead**, and `SERIES_COLUMNS` switched to the plural `drop_reasons` on
> **2026-11-25 — after that push**. So Render was serving a bundle whose `select` still named the
> column, and **PostgREST rejects the whole select for one missing column** — not the column, the
> read. The user got "Couldn't load your library." behind a Retry that could never succeed.
>
> ⚠️ **The verification that passed and should not have.** `grep -rnw drop_reason` over `src/`,
> `app/` and `supabase/functions/` returned one comment, correctly. The question it answers is *"does
> this tree read the column"*; the question that mattered is *"does anything **serving users** read
> it"*. **A clean grep over the tree is no evidence at all about a frozen artifact built from a
> different commit.** The instrument was exact and the inference was wrong — the fourteenth lesson's
> shape, repeated one day after it was written.
>
> **What to do instead, and it is two commands.** `git rev-list --count origin/master..master`
> before any destructive migration: if it is not `0`, the deployed bundle **is not this tree** and
> has to be checked on its own terms — read `/` for its `entry-<hash>.js` and grep that file. A
> third: `npx expo export --platform web` reproduces Render's build locally and proves the
> replacement bundle is clean before anything is pushed.

> ### An exact instrument still supports a wrong inference, and a round's own framing is where that happens — **learned 2026-12-27, plan 99 q6 (a), and it is the FOURTEENTH unswept surface**
>
> **The rule:** the thirteenth entry is about *choosing* an instrument that answers the question
> exactly. This one is the half after it. **`migration list --remote` and `functions list` both return
> machine-readable JSON and both were right about every figure in `prd/99` — and the round built two
> wrong claims on top of them anyway.** Neither error was in the data. **A number is not a finding, and
> the step between them is the part nothing checks.**
>
> **Measured — the same sitting's pitch was wrong TWICE, in OPPOSITE directions.**
>
> 1. **Too small.** The pitch was *"a document states a stale count"* — `GLOSSARY.md`'s *Drop reasons*
>    entry said the dropped `series.drop_reason` column *"still exists unwritten"*, which reads as simply
>    false since plan 88 dropped it. **It was not false.** That drop migration is one of the six the
>    remote has never applied, so **the sentence was true of production and false of the repo**, and the
>    real question was which of the two a document describes. That became q1, and the rule it produced —
>    *a document here describes the REPO, never the deployed project* — is now in `CLAUDE.md`.
> 2. **Too large.** Having found that `mal-oauth-callback` writes a table production has not got, the
>    obvious reading was *"MAL linking is broken in production right now"*. **It is not.** The deployed
>    build predates the write by 33 days, so it has no dependency on the absent table. **What settled it
>    was comparing one deploy timestamp against one `git log -S` date** — ⚠️ **a finding that would have
>    been alarming and wrong was two commands away from being correct.**
>
> **Why the second one is the dangerous one.** An under-stated pitch gets a candidate picked and is
> corrected by the PRD that measures it, which is the ordinary path and has now run seven rounds
> running. **An over-stated one about production gets acted on** — and the act here would have been
> `functions deploy`, the cheaper command that needs no database decision, which **would have broken MAL
> linking for real** by shipping the function that wants the missing table. The repo's safety was an
> accident: **both halves are behind by the same four plans' work, and consistency is the whole of what
> is holding.**
>
> **What this costs in practice, and it is not a mechanism.** Nothing in this repo can see production
> (`prd/99` edge case 2), so the two arms plan 99 step 3 built hold only that a **rule is written** —
> never that it was followed. **The guard is the one `prd/98` step 1 produced and this round used:
> read the claim back against the thing it is about, by a person, and name the two commands that
> settled it.** Where a figure decides something, the derivation travels with it; where an inference
> decides something, so does the comparison that closed it.
>
> ⚠️ **And the register is now seven consecutive entries about a round's own framing, which is itself
> worth knowing before an eighth is added.** The genre is real and the lessons are not interchangeable —
> the thirteenth is *pick the exact instrument*, this one is *the exact instrument does not finish the
> job* — but an eighth that restates either belongs in the commit message instead.

> ### A document that has fallen behind the code asserts nothing, and no instrument in this repo can tell — **learned 2026-12-26, plan 98 q6 (a), and it is the THIRTEENTH unswept surface**
>
> **The rule:** a false sentence in a document is not a failing anything. `npx jest`, `npx tsc --noEmit`
> and the build all pass over it, and every citation mechanism this repo owns asks whether a pointer
> **resolves**, never whether what it resolves to is true. So a drift between a document and the code is
> found by a person reading the two against each other, or it is not found — and the only bound on how
> long it lasts is when somebody next thinks to look.
>
> **Measured.** `SPECS.md` §2's mapping bullet said `completed → watched entry`; plan 42 step 4
> (`554d342`, 2026-12-24) made `importedWatchState` return `UNWATCHED` for an arc-tracked entry MAL calls
> `completed`, which falsified it. **Three days of false sentence**, ended not by a mechanism but by a
> round going looking. ⚠️ **SECOND OCCURRENCE OF A CLASS ALREADY FIXED ONCE WITH NO MECHANISM:**
> `a289fa6`, 2026-12-13, titled ***"SPECS.md had fallen behind three plans, and no test could tell"*** —
> plans 81, 82 and 84 — **corrected the text, named the gap in its own title, and built nothing.**
> **Twelve days to the second occurrence**, which is what makes this a lesson rather than a fix.
>
> ⚠️ **A correction to this plan's own step-2 commit message, recorded here rather than rebased**
> (`CLAUDE.md`: *"A wrong commit message is better than a rebase … record the correction in the next
> message instead"*). **`c9d9b9c` says the document stated the false mapping *"for twelve days"*. It did
> not — twelve days is the gap between the two OCCURRENCES of the class, and the sentence's own life was
> three.** The figure was right and attached to the wrong subject, which is the same shape as plan 99's
> *"neither error was in the data; both were in the inference"*.
>
> **What was built, and exactly what it does not hold.** Arm 12 of `__tests__/specsPointers.test.ts`
> (plan 98 step 2, q2 (a)) asserts that `SPECS.md` §2 and `src/domain/importStatus.ts` **name the same
> predicate**, taking that name from the code's own `import` statement rather than writing it as a
> literal, so a rename follows the code and goes red at the document. **It holds the LINK, not the
> truth** — a sentence that names `isTickableOnAdd` and then lies about what it does still passes — and
> that limit was signed off in terms, the alternatives being a wording pin or nothing. **No mechanism was
> built for the class itself** (q3 (a)): this entry is the mechanism, which is a decision recorded with
> its reason and not a gap.
>
> **Two things step 1 found before its sentence was written, both of which change what the rule is
> about.** The predicate the PRD and criterion 2 both called *"the single predicate"* is **one of three**
> — `isTickableOnAdd`, `isTickableInPicker` and `isMarkableWithArcWrite` — and the live distinction is a
> **capability** (*can this path write the entry's arc set?*), not a status. And **a first draft asserting
> the PRD's own version reached the file and was rewritten before it was committed**, caught by §8 step
> 1's gate — *read the sentence back against the code by a person, not by a regex* — which is that gate
> earning its place on its first use. **A PRD's own prose is not a source about the code**, and a
> document-correcting step that trusts it writes a second false sentence into the list it came to fix.
>
> **The paragraph on the instrument, folded in from q6 (b) rather than kept as a second entry.** The
> question *"has the document fallen behind the code?"* is one **`git` answers exactly**, in two commands:
> `git log -1 --format=%H -- SPECS.md`, then `git log <that>..HEAD -- src/ app/ supabase/`, whose output
> is an **exhaustive list of the commits that could have falsified it**, not a sample. ⚠️ **Three of that
> sitting's four sweeps returned a figure that collapsed under hand-verification — 52 → 15 → 1 missing
> hook dependencies, and 82 → 39-and-soft undocumented functions — every one in the direction that made
> the finding look bigger, which is the direction that gets a candidate picked.** Same hand, same hour,
> same tree as the one that held. **The difference was not care**: a regex over prose in a repo that is
> ~31% comments measures the comments, and answers a near-by question approximately. This is plan 95 step
> 4's lesson met for the third and fourth time, and **the instrument is the thing to doubt first.**
>
> **One question closed so it is not re-asked** (q5 (a)): **accessibility stays out of `SPECS.md`'s
> scope.** Plan 73's ARIA state attributes owe that document no line — it describes what the app *is*,
> and an attribute is how a screen says it.

> ### A number that identifies a document is not the number that identifies its work — **learned 2026-12-26, plan 96 q6 (a), and it is the TWELFTH unswept surface**
>
> **The rule:** when two things are each numbered and the numbers are close, a reader treats one as the
> other's name. **`prd/N` is the file's number; the plan is numbered separately and the round separately
> again** — three sequences, no two agreeing before `prd/80`. The rule itself is now in `CLAUDE.md` under
> "What to build next", because this file does not reach a session that has not opened it.
>
> **Measured.** The notation is used **1,888 times across 284 files** and was never defined anywhere.
> **29 of 56 PRD files have a number that names a real but different plan**, and the worst pair
> mis-resolves both ways — `prd/47`→plan 61 against `# Plan 47`=`prd/33`'s plan, `prd/61`→plan 75 against
> `# Plan 61`=`prd/47`'s. **No test can see it**: arm 4 asks whether a citation *resolves*, and a number
> that reaches the wrong plan resolves — so all three of this repo's citation mechanisms, which are about
> **reachability**, are blind to a citation that reaches the wrong thing. ⚠️ **And the repo had already
> brushed it inside arm 4's own header**, which notes a site that *"cites 'plan 14' by plan number"* and
> never generalised the case.
>
> ⚠️ **THE SHARPER HALF: A CONFIDENTLY WRONG RULE IS WORSE THAN NO RULE, AND THIS ROUND PRODUCED ONE IN
> THE ACT OF REPORTING THE PROBLEM.** The candidate was pitched to the user as *"`prd/N` is a round
> number, not a plan number"*. **Of the 23 PRDs that state their round, ZERO have a filename number equal
> to it** — so the pitch named two sequences where there are three, and was wrong **in the direction that
> made the problem look smaller**, which is the direction that gets a candidate picked. **A round's pitch
> is an unmeasured claim until the PRD measures it**, and the correction belongs in the PRD above its
> problem statement rather than quietly folded in.
>
> **How this differs from the eleventh, which it otherwise resembles.** The eleventh is about a rule
> whose *scope* stopped at a file extension. This one is about a notation that **had no rule at all** and
> read as self-explanatory — nobody scoped it out, because nobody saw there was anything to scope.
> **Its remedy is a definition, where the eleventh's was an extension of one.**
>
> **The instrument warning that came with it, and it cost this sitting two wrong instruments.** A sweep
> that assumed the number was the plan returned **24 rows** of *"PRDs whose plan is finished, so delete
> them"*, every row wrong and no error state; a regex over a PRD's head returned *"Plan 76"* for `prd/86`.
> **Map by TITLE against the headings, by content.** This is plan 90's 50-vs-52 lesson and plan 95 step
> 4's 671-vs-544 in a third form: **the instrument is the thing to doubt first.**

> ### A test file is a document too, and every rule this repo wrote about documents stops at the `.md` boundary — **learned 2026-12-26, plan 95 q6, and it is the ELEVENTH unswept surface**
>
> **The rule:** a `.ts` file under `__tests__/` that reads documents *is* one of this repo's documents. Its
> header carries claims, figures and an index exactly as `CLAUDE.md` does, and **nothing in it asserts
> anything** — a comment is prose wherever it lives. So every rule here about documents applies to it, and
> as written not one of them reaches it.
>
> **Measured, and the measurement is three rules failing in the same place.** `__tests__/specsPointers.test.ts`
> went from **5,760 bytes and two arms** (2026-11-08) to **84,724 bytes, 1,367 lines, 8 arms and 33 tests**
> (2026-12-26) — the largest test file in the repo, ahead of `recommendations.test.ts` at 72,650, which tests
> the recommendation algorithm. **×14.7 in 48 days, 65.5% of it in five days.** Against that:
>
> - **Plan 91's dated-figure rule** was written 2026-12-19 and **scoped a test file out by name** — its
>   subject is a figure a document writes about *a document's* own size. **Three PRDs written after it then
>   wrote this file's size wrong**: `prd/92` said five `describe`s where it held six, `prd/93` corrected to
>   six on a day it reached eight, `prd/94` said five anchors and listed four.
> - **Plan 89's two-places rule** found a fact stated in a heading and a register. **Two of this file's six
>   numbered header entries were a second home for a banner sitting above the arm itself** — the same shape,
>   in the file that holds plan 89's own arms, unseen for six days.
> - **The "cite a file that exists" rule** is enforced by this very file, and **its own opening sentence
>   named two of the four documents it opens** for seven days. A header asserts nothing, so nothing went red.
>
> ⚠️ **And the home question is the cost, not the size.** Five plans in a row each paid to re-decide where a
> rule about a document goes — `prd/36` q3, `prd/87` q2 (a NEW file), plan 89, `prd/90` q4, `prd/92` q3,
> `prd/93` q4 — the last leaving it open in terms, **with the one written statement of the convention sitting
> inside the State-of-play block plan 94 was cutting in the same week.** The rule is now in `CLAUDE.md`'s
> "Cite a file that exists" bullet, which is the only place that reaches a session that has not already found
> the file.
>
> **What to do with it:** when a rule here says "a document", ask whether a test file is in scope, and say so
> either way. Three rules answered that question by accident and all three answered it wrong.

> ### The instruction that tells the next session what to do is the one whose staleness nobody sees — **learned 2026-12-26, plan 94 q5 (a), and it is the TENTH unswept surface**
>
> **The rule:** a document's *descriptive* claims are checked by anyone who reads them against the thing
> described. A **forward-looking instruction** has no such reader. The only person who reads it acts on it
> and moves on, so if it is wrong they do the wrong work and never come back to the sentence. **Being
> wrong and being right look identical from outside.**
>
> **Measured.** The "One PRD per sitting" block — whose entire job is to tell the next session which PRD to
> write — reached **12,989 bytes** carrying **15 ⚠️** and **8 parenthetical retractions**, and **said of
> itself, five times, that it had been stale at the moment a session read it**; twice the staleness was its
> own author's doing **within the hour**. On 2026-12-24 it claimed *"three candidates are left unpicked"*,
> named **two**, one of which had been spent by the plan that cited it hours earlier, and then ended
> mid-clause. **Nothing in this repo could see any of that**, because no test reads an instruction and no
> reader checks one.
>
> ⚠️ **The remedy that failed is "keep it current", and it failed because the rule requiring it is
> necessary and not sufficient.** *A sitting that writes a PRD updates this block in the same commit as the
> PRD* was added 2026-12-15 by a sitting that had just broken it by its own hand — and the block went stale
> four more times afterwards, because **a sitting can outlive its own bookkeeping.** What worked was
> changing the SHAPE: the block is now four bullets of state plus one rule, because **prose invites an
> append and a short list invites a replacement.** Form, not diligence — the same conclusion plan 93 reached
> about a superlative and plan 92 about two aggregate lists.
>
> **How this differs from the eighth surface, which it otherwise resembles.** The eighth is about an append
> accumulating claims that were each true once — a reader can at least see the contradiction. This one is
> about a single sentence that is simply **wrong about the future**, with no contradiction on the page at
> all. **The eighth is detectable by reading; this one is detectable only by acting on it.** That is why it
> is listed separately and why its remedy is structural rather than editorial.
>
> ⚠️ **ANOTHER INSTANCE, 2026-12-28, recorded 2026-12-29 — and it came from a CONCURRENT WRITE rather
> than from neglect.** `097f730` rewrote this file's banner from a state predating `52a57ff`, restoring a
> claim that `prd/102`'s step-0 gate was **UNASKED** hours after it had been asked and answered. The
> banner is this file's forward-looking instruction, the one block whose job is to tell the next session
> what to build, so the failure is this lesson's exactly: **being wrong and being right looked identical
> from outside**, and a session told "continue" would have read plan 102 as having no buildable step.
> ⚠️ **"Keep it current" could not have prevented it**, which is why it belongs beside the failed remedy
> above rather than under it: the block **was** current when `52a57ff` wrote it, and a later commit took
> it back. That is the ninth lesson's working-tree leak arriving through **this** lesson's surface, and it
> is why the two are listed separately rather than merged. **It was reported by the session whose edit was
> dropped, not by the one that dropped it** — the sixteenth lesson's instance list says why that asymmetry
> is the norm here and not an accident.
> ### Two sessions work this repo at once, and the WORKING TREE is what leaks — **promoted 2026-12-26, plan 94 step 1, and it is the NINTH unswept surface**
>
> **The rule is in `CLAUDE.md` under "Committing"; this entry holds the nine cases it was paid for.**
> It exists because step 1 measured where the rule lived and the answer was: **the State-of-play block
> and nowhere else.** `pathspec` ×10, `--only` ×9, `git add -A` ×5, `git commit -F - --` ×3 — every
> occurrence inside that block, **zero elsewhere in this file and zero in `CLAUDE.md`** — in a repo whose
> own signed plan was about to delete it. **A rule whose every statement sits in one deletable section is
> one commit from not existing**, and nothing would have gone red.
>
> **The nine cases, by what each newly established. This is a pointer list, not a retelling** — the
> eighth's own record says *"do not write a second account of it here"* and the sixth set that precedent,
> so each commit message is the authority and this is the index to them.
>
> - **1–4, from 2026-10-23.** Recorded only as the md5-guard note further down this file (*"guard every
>   write on an md5 of the file … and claim a plan number by message rather than assuming the highest"*).
>   **No case file survives for these four**, which is itself the argument for writing one.
> - **5th, 2026-12-03 — `git add -A` is unsafe here.** The other session's `-A` staged this sitting's six
>   files into `3d45b2c`, a plan-49 commit whose message names none of them; this sitting's own commit was
>   then refused as empty. `a0f0f8e`'s message is the correction, and that it is in the log rather than
>   only in this file **is the right way round**.
> - **6th, 2026-12-03 — `git add <your own paths>` is ALSO unsafe, which is the counterintuitive half.**
>   Both sides were already following "commit only your own paths" and it failed anyway: staging your own
>   two files puts them in the *shared* index, and the other session's `git commit` reads the index whole.
>   **The safe form is a pathspec commit**, `git commit --only -F - -- <paths>`.
> - **7th, 2026-12-05 — the pathspec form itself failing, in the direction nobody had modelled.**
>   `c6f8ef7` used the exact form the sixth argued for, and it worked as advertised on the index — then
>   committed `build_plan.md` *whole*, carrying the other session's uncommitted banner block (`de79f7c`
>   had deliberately deferred it). **A pathspec names a FILE, and a file is committed as the working tree
>   has it.**
> - **8th, 2026-12-19 — nothing protects the WRITER.** `973994c` took two of plan 76's `build_plan.md`
>   paragraphs; `167ed11` is the account to read, written from the committing side, which is the side that
>   can see what happened. The half added from the other side: reading a file's own diff before committing
>   it protects the **committer**, and a writer who edits a shared file and leaves it out of their own
>   `--only` list has handed that file to whoever commits next.
> - **9th, 2026-12-24 — the SEVENTH's mirror, and it completes the rule.** `44f2f91` carries four of plan
>   92's corrections that its own sitting never wrote. That sitting did everything prescribed — pathspec
>   throughout, never a bare `git add` — **and its work was taken anyway.** The exposure is symmetric:
>   **a pathspec commit protects you from taking someone else's work; nothing protects your work from
>   being taken by theirs.** The index is shared; the working tree is what actually leaks.
>
> ⚠️ **The quietest form is not a collision at all, and no protocol prevents it:** a read of a file
> another session holds open **returns a plausible number rather than an error**. Plan 92's heading said
> 40 open checks for one commit because it grepped `CHECKS.md` while another session was writing `CI`'s
> body into it. **Re-measure; never trust a count taken mid-write.** It happened again while this entry
> was being written: `build_plan.md` was 6,078 bytes larger than this sitting had left it, which is how
> round fifty-seven's `c5e5102` was noticed — **by a byte count, not by `git status`, which was clean.**
>
> **The measurement instrument has its own trap, promoted with the rest:** `awk` under Git Bash **strips
> CR**, so `awk '/\r$/{c++}'` returned **0 of 6,004** on a pure-CRLF file and a sitting believed it,
> nearly "correcting" a true standing note out of this file. Read bytes in Python; and with
> `core.autocrlf=true` here, never `git checkout` a source file to undo a change.
> ### Prose that is appended to is a claim nobody retracts — **learned 2026-12-24, plan 93 q6 (a), and it is the EIGHTH unswept surface**
>
> **The rule:** when a true statement is added above the last one and the last one is left standing,
> the document accumulates claims that were each correct when written and are collectively
> contradictory. **Nothing goes red, because every sentence in it was true once.**
>
> **Measured, in one file, on one day.** `CHECKS.md` answered *"which check is newest"* **ten times,
> naming eight different answers**, six of them inside one fifteen-line stretch and three inside one
> section — so that section contradicted itself twice without leaving it. The same file carried a
> **17,149-byte letter trail** in two paragraphs, an ordering chain built by prepending each new batch,
> and a frozen subset of the open set; `build_plan.md` and `CHECKS.md` carried an aggregate list each,
> deleted by plan 92 the same morning. **Four surfaces, one file, one mechanism.**
>
> **This is the SEVENTH entry's mirror, which is why it is a separate lesson and not a repeat:** that
> one is about a **deletion** leaving writers behind — `cd147a8` removed a gate and left four
> sentences instructing writes to it. This one is about an **append** leaving readers behind. The two
> are the same hazard approached from opposite ends, and **neither is visible to a test that reads
> only what a sentence asserts**, because each sentence asserts something that was true.
>
> ⚠️ **The remedy that worked is not "keep it current" — it is to delete the FORM.** q1 (a) removed the
> superlative clause at all ten sites and kept the date that was already beside it in nine of them:
> **the defective clause was pure redundancy**, which is the condition that makes deletion free. Where
> that condition does not hold, the answer is a pointer (q2 (a)) or a date (q3 (a)) — and
> **regenerating the claim was declined twice in one day**, by plan 92 for two lists and by this plan
> for a superlative, on the same ground: nothing in this repo would keep it current.

> ### A compression owes a sweep of the documents that name what it deleted — **learned 2026-12-24, plan 92 q5 (a), and it is the SEVENTH unswept surface**
>
> **The rule:** deleting a structure wholesale does not delete the sentences that tell someone to
> write to it. `cd147a8` compressed this file's check gate on 2026-11-27 and took all **39** of its
> `- [ ]`/`- [x]` lines; **four sentences in three documents and two PRDs went on instructing a tick
> or an untick in it for the 27 days after**, each one syntactically perfect and none of them red.
> `CLAUDE.md`:64 named the gate as the authority a disagreement is settled by; `CHECKS.md`:3 called
> itself a view of it; `prd/27`:375 and `prd/41`:442 each said to untick a line in it. **A compression
> is the one edit whose damage is entirely outside the file it edits.**
>
> **What makes this the same shape as the sixth surface below, and the same shape as a hold worded as
> a condition (2026-12-20):** nothing in this repo issues the reminder, so the sweep happens only if
> the person doing the deleting thinks to do it, and the cost of not doing it is invisible rather
> than red. **The three cases differ only in what goes stale** — a duplicated fact, a condition, a
> write target — and in every one of them the staleness reads as current.
>
> ⚠️ **And this plan found its own fourth site by sweeping rather than from its PRD's Scope list**,
> which is the rule proving itself inside the sitting that wrote it: `prd/92` had measured three
> sentences and named `CHECKS.md`:120, and the `CHECKS.md`:3 header — the first thing a user reads in
> that file — was found only because the phrase was grepped for. **A PRD's Scope list is a sweep that
> has already happened once; it is not the sweep.**

> ### A fact this repo keeps in two places goes stale in EITHER of them — **learned 2026-12-20, plan 89 q6, and it is the SIXTH unswept surface**
>
> **The rule:** `build_plan.md` records a plan's state twice — in its `# Plan N` heading and in the
> register entry promoted into it — and **nothing made them agree. Which copy is rotten varies**, so
> a reader cannot prefer one by rule and a repair cannot assume a direction. Held from 2026-12-20 by
> `__tests__/specsPointers.test.ts`'s two arms, and drained going forward by q2 (b): a register entry
> written from now on carries the pointer and **not** the state.
>
> **Twelve disagreements, and the count is the lesson.** `prd/89` measured eight on 2026-12-16; at
> sign-off on 2026-12-20 it was twelve. One of the four added had been written **the previous day**,
> by the session that closed the plan it describes — plan 90's entry said "awaiting sign-off" against
> a heading reading ✅ FINISHED. **An entry can go stale within twenty-four hours of being written, by
> its own author**, which is the whole case against holding this by diligence.
>
> ⚠️ **A WEAK INSTRUMENT ARGUED AGAINST ITS OWN SUBJECT, AND NEARLY WON.** `prd/89`'s first pass
> scored the obvious detector at *"7 flagged, only 2 real"* and built an argument that a test here is
> a trap. Re-run with a matcher that reads the headings' **state clause** instead of grepping the
> whole heading, the same flags held **six** real contradictions. The first pattern missed
> `all three steps done` and `STEP 8 BUILT`, so it scored four real defects as noise **and was about
> to be cited as the reason not to build the detector**. A measurement that argues against its own
> subject is the eighth form of this repo's standing lesson, and the only reason it is a correction
> rather than a signed-off mistake is that the sitting re-ran it.
>
> ⚠️ **AND THE PRD'S OWN EDGE CASE WAS BACKWARDS — the most expensive finding of the sign-off.**
> `prd/89` edge case 6 says a plan that is named but has no `# Plan N` heading must be scored
> **"unknown, not a failure."** Measured against the tree, **every** plan the register called
> awaiting-sign-off with no heading — 40, 44 and 45 — had **landed** and been compressed to a
> one-liner. **A plan is headingless here precisely BECAUSE it finished.** The rule as written
> discards three true positives and saves zero false ones, and the detector it describes is 9/12 by
> construction. **The general form: a rule that says "if the evidence is absent, assume nothing"
> needs to be asked why the evidence is absent** — here, absence was the strongest evidence there was.
>
> **Two mutations survived the first pass and both were the same shape:** a deleted sentence and a
> blanked clause, each reading as "no problem" to arms written to compare two statements that are
> both present. The exemption `prd/89` calls load-bearing was decoration until M5 proved it, and a
> heading with no state clause silently disarmed the check for that plan until M6 did. **Where a test
> compares two things, ask what it does when one of them is simply gone.**

> ### A figure a document writes about ITSELF has no reader who can check it — **learned 2026-12-19, plan 91 q5 (a), and it is the FIFTH unswept surface**
>
> **The rule:** a figure about one of this repo's own documents — its size, its composition, how
> much a trim removed — **is written only with the date it was measured**, and a ratio of a past
> edit is preferred to a byte count because it describes an event rather than a state. A size with
> no date is a claim nothing in this repo can check.
>
> **Why nothing catches it, which is the surface.** Every other class of documentary fact here has a
> reader. A pointer is checked by resolving it (`specsPointers`, `agentPointers`, `setupPointers`).
> A count of code is checked by counting the code. A citation count was removed outright because it
> could not be (`prd/36`). **A file's own size is checkable only by someone who thinks to run
> `git cat-file -s`, and nobody does** — so `CLAUDE.md` told every session for over a week that the
> plan 83 trim took it *"50KB → ~43KB"* when its own commit's subject line said **36KB**, its own
> 28% implied 36KB, and the bytes were 50,538 → 36,421. **Three sources against one, all of them in
> this repo, and no instrument that reads any of them.**
>
> **The sweep chain this extends:** 9th sitting = plan headings → 10th = the register nobody sweeps
> → 11th = the pointer documents → 12th = the documents a *skill* reads → **15th = the numbers a
> document writes about the documentation.** Each surface was invisible because it had no reader,
> and each was found by asking who the reader was rather than by sweeping harder.
>
> **The half that is a warning, not a licence: four of the six claims in this class HELD.** 65KB
> (twice), the nine feature specs (twice), *"almost exactly half the file"*, and the 85% — whose
> method turned out to be fully written down one file away. **A fifth, the *"four documents"*
> heading over a five-row table, was measured and WITHDRAWN.** So the class is a hazard and not a
> condemnation, and a round that sweeps it **must read each site rather than count them** — the
> instrument lesson below, which was three days old when this one was learned.

> ### A sweep's INSTRUMENT decides what it can find, and two of this repo's cannot see a bare `prd/N` — **learned 2026-12-19, plan 90 q6 (a)**
>
> **The rule:** when a sweep comes back clean, or comes back with a count, **read what its instrument
> can match before believing either.** A clean result from a grep that cannot express the defect's
> shape is not evidence of absence; it is evidence about the grep.
>
> **Two cases, from one measurement, and they fail in the same direction.** `af0cb4f` (2026-11-23) is
> this repo's sweep for citations of deleted PRDs, and its own commit message states its instrument:
> *"every `prd/<n>-<name>.md` string in a tracked file, against `ls prd/`"*. It found five such PRDs
> and pointed them — **including `prd/53`, which it names** — and still left
> `__tests__/sharedLibraryMapping.test.ts`:350 dangling, because that citation is a **bare number**
> and a bare number has no `-<name>.md` to match. **The sweep named the right PRD and missed one of
> its sites**, which is the shape that makes this invisible: a partial hit reads like a complete one.
> And `__tests__/specsPointers.test.ts`, the standing test that bans a comment citing a path that is
> not there, opens its `PATH_CITATION` with `(?:src|app|supabase|__tests__)/` — **so no `prd/` path
> has ever been in its 544-citation census.** The arm reports a clean tree over a class it never looks
> at.
>
> **The corollary, which is the half worth having:** an exemption must be the thing that actually
> discharges the obligation. `specsPointers`' `DELETION_MARKER` passes any sentence containing
> *deleted*, *removed* or *gone* — correct for a source path, where saying the file is gone **is** the
> repair, and **wrong for a `prd/N`**, where what resolves a citation is a pointer or a key row.
> **A word is not a route**, and an arm that reused that exemption would pass the single real defect
> it was written to catch.
>
> ### A measurement arguing FOR its subject is a hypothesis too — **learned 2026-12-19, plan 90 q6 (b), and it is the ninth form of the lesson below**
>
> **The rule:** the discipline already written here — re-measure a candidate's claim, cost, hazard,
> deciding fact, a plan's trigger, a signed answer's premise, a PRD's account of its own inputs — is
> usually invoked when a figure **undermines** a candidate. **It applies unchanged when the figure
> supports it**, and that is the case nobody stops to check, because the measurement and the
> conclusion agree.
>
> **The case.** Round fifty-two measured `CLAUDE.md`'s claim that a dangling `prd/N` citation
> *"resolves through `build_plan.md`'s Deleted PRDs"* and found **50 citations, across 42 files,
> naming ten PRDs with no row there**. **Every part of that count is correct**, and it was one pass
> from being the plan's subject: a missing table, nine rows to write. **The second pass asked what
> those 50 sites actually do, and 49 of them carry their own `git show` pointer** — so the count a
> reader cannot follow is **one**, the subject is a misdescribed convention rather than a missing
> table, and the nine rows would have duplicated what the comments already said.
>
> **The test is cheap and specific: ask what the thing you counted DOES, not just how many there
> are.** A count of sites that match a pattern is not a count of defects until something has read one.
>
> ⚠️ **AND IT HELD A THIRD TIME, in the same plan, when step 3 built the instrument.** Asking what
> the counted sites do a *second* time showed that for eight of the ten numbers **every site counted
> was the `git show` pointer itself** — the answer to a citation, not a citation — so 42 of the 50
> were the measurement counting its own answer. **A pointer is not a citation**, the arm excludes
> them by lookbehind, and the honest census is 600 with 53 dangling rather than 50. **Three passes
> over one figure, each one changing what the plan was about**: this is the cheapest lesson in this
> section to apply and the easiest to skip, because nothing about a correct count looks wrong.

> ### Re-verifying a pool entry means re-testing its CLAIM, not re-reading its subject — **learned 2026-11-29, round forty-four**
>
> **The rule:** when a round re-verifies a carried entry before offering it, the thing to re-test is
> **the sentence the entry is asserting**, not the file the entry is about. Confirming the subject
> still looks the way the entry describes is not verification; it is re-reading.
>
> **The case.** The `PERSISTED_CACHE_VERSION` entry asserted that the persisted `Series` shape **had
> not drifted** since `v1` was set, and recorded how it knew: a diff of three files across
> `fc4237f..HEAD` showing "only comment text". On that basis it concluded "a missing guard, not a
> live bug", and it was carried that way through at least two rounds. **The diff returns two
> commits.** The second, `7db10ea` (plan 40 step 3, 2026-11-25), renamed *and* retyped a field —
> `dropReason: DropReason | null` → `dropReasons: DropReason[]` — **eighteen days after `v1` was set**,
> with no bump. The entry had been wrong since the day that landed.
>
> **And the re-verification that should have caught it did not, which is the whole lesson.**
> `prd/61`'s sitting re-verified this entry on 2026-11-29 and reported: the version is still `v1`,
> and its test still asserts only a non-empty string. **Both statements were true.** Neither was the
> entry's claim. The constant and the test were the entry's *subject*; "the shape has not drifted"
> was its *claim*, and nothing re-ran the diff that produced it.
>
> **What this costs when it goes unnoticed:** the entry was ranked and offered as the weakest of its
> group, on the strength of the claim that there was no live defect behind it — so the ordering of
> the candidate pool was itself derived from the error. A guard that would have caught a real miss
> within three weeks of the constant existing was being described as a nice-to-have.
>
> **How to apply it.** If an entry says "X has not happened", re-run whatever established that, and
> say in the round's findings *which command you ran*. If an entry cites a diff, re-run the diff —
> the range is in the entry, so it costs one command. If it cites a grep, re-run the grep. An entry
> whose claim cannot be cheaply re-tested should say so, so the next round knows it is carrying
> trust rather than a measurement. **This is the sharper form of the lesson already here that a
> pool entry's named hazard and trigger are both hypotheses:** so is its named *all-clear*.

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

- **A concurrent session's commit can swallow your staged files. 2026-12-02, and it did.** This
  sitting's three files were `git add`ed, and in the seconds before its own `git commit` the session
  running alongside committed with everything staged — so plan 51 step 2's wording landed inside
  **`bd5e609`, "Plan 53 steps 3 and 4"**, and the message explaining it was lost. **The content is
  in the tree and no history was rewritten**, which is the right repair; the reasoning went into
  this file instead. **So: stage and commit in ONE command**, never leave files staged across a
  tool call, and when two sessions are live, expect `git log -1` to name work you did not do.
  Related to the two-read rule on the letter line, and the same cause.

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

## The check gate — **CLEARED. 34 of 34, 2026-11-23. Compressed 2026-11-27.**

**Decided with the user 2026-10-20: nothing of the region move began until this list was empty. It
is empty, so plan 3 is unblocked** — and still scheduled last.

**This section held 806 lines: thirty-seven numbered gate lines, each with what to open, what to
look for and what failure looked like, plus eight sitting groups and their ordering argument. Every
one is ticked.** Read the full text with `git show fbd945d:build_plan.md` — it is the completest
record there is, because `CHECKS.md` emptied its own groups as they cleared and is not a fallback
for it.

**Three things survive the compression because they still decide something:**

- **Three ticks carry a shortfall, and the user made that call with it in front of them.**
  **`I` and `K` asked for console numbers, not a verdict, and the numbers were never captured** —
  which is why **plan 37 step 3 is closed as abandoned**: `K` was the only line in this file that
  decided whether code gets written, and the figures that would have justified building it do not
  exist. **`H`'s hearing clause was ticked without a device that can install TalkBack**; its grid
  clause did pass by script on 2026-11-14.
- **The sequencing argument, which is reusable:** a fix that lands *after* its screen is checked
  invalidates that check, so clearing a gate is only worth starting when the build list is empty.
  The eight sittings were ordered so each setup was paid for once.
- **Count the `- [x]` lines rather than editing a headline number by hand.** This heading's count
  drifted twice — it read "thirty-six" until 2026-11-10 and "25 of 37" while 29 lines were ticked.
  The denominator moved 37 → 34 when lines 16, 17 and 18 were dropped from the gate on 2026-11-14.

## Checks that are not gate lines — **ALL PASSED, 2026-11-23. Compressed 2026-11-27.**

**Written down 2026-11-07, because the gate was never the complete list.** Nine lettered checks
that were owed but did not block the region move. **Every one passed on the user's report, in one
sitting**, including `Y` (the dead MyAnimeList link), `AA` (the spacebar that used to scroll the
page), `X` (the two marks a stranger sees), `W` (one mark size for one role) and `V` (the mark's
corners after a rule replaced a multiplication).

**This section held 734 lines of their full text. `git show fbd945d:build_plan.md` has it.** Nothing
in it is owed, and the lettered checks still open are in `CHECKS.md`, never here.


## What is still owed

**How to read this register — four conventions, written down 2026-12-20 by plan 89 q5 (b) because
every one of them was previously inferred from a single sentence somewhere in 970 lines.**

- **A bullet struck (`~~`) or closed (`✅`) at its opening is SPENT.** It is kept rather than deleted
  because something elsewhere cites it and a reader arriving from there has to land somewhere.
- **"PROMOTED" means a plan owns this entry now.** The entry stops being the authority at that point:
  **it does not restate the plan's state** (q2 (b), 2026-12-20) — read that from the plan's own
  `# Plan N` heading, or from `# The finished plans — one line each` if it has none, because a plan
  is headingless here precisely when it landed and was compressed.
- **An entry can be quoted twice on purpose.** The earlier copy ends by introducing the later one
  ("The entry, as … left it:"), and that sentence is the only thing separating a deliberate pair from
  a duplicate where one copy is spent and the other still offers the work. It is load-bearing prose:
  `__tests__/specsPointers.test.ts` exempts a pair on it and goes red if it is removed.
- **An abandoned plan is spent, not pickable.** Its PRD may be truthfully called "unsigned" — it was
  never signed — so the entry must say CLOSED AS ABANDONED beside the word, or a round reads
  "unsigned" as "available".

> ### Three wide-web layout candidates, from a six-lens cross-session review — **added 2026-12-28. Every
> figure below was re-derived on paper against the tree by the session that registered it rather than
> carried from the review, because one of the three arrived with arithmetic that does not hold.**
>
> **Provenance, because it changes how these are read.** A concurrent session ran a six-lens UI layout
> review of the wide-web register and handed the result over rather than writing here, this file having
> two other writers at the time. ⚠️ **Its lenses were fresh agents that could not read
> `.impeccable/critique/ignore.md`**, so that review also re-raised findings declined on 2026-10-14 as
> critical defects; **those are NOT registered here and must not be.** ✅ **Three of its four "needs no
> PRD" fixes landed as `9f96fcf`** — the grid card's one-line title, the filter column's missing scroll
> container, and `empty`'s off-centre pad. **A10 was the fourth and is below instead**, because building
> it is what proved it is not a fix.
>
> - **The Library's wide grid dumps every pixel of horizontal slack into its right gutter (A1).**
>   `app/(tabs)/index.tsx`'s `webGridContent` has no `maxWidth`, `webGridRow` no `justifyContent`, and
>   `LibraryGridCard`'s `gridCardFlexible` caps each card at `maxWidth: GRID_CARD_WIDTH` — so the slack
>   can neither be absorbed by the cards nor split between the two gutters. **Derived on paper from that
>   screen's own constants** (`GRID_CARD_WIDTH` 184, `GRID_GAP` 22, `GRID_PADDING` 28,
>   `GRID_SCROLLBAR_ALLOWANCE` 16): at a 1440px window the grid box is 1008, `gridColumnsForCards`
>   returns 4, and the row draws `4×184 + 3×22 = 802` inside a 937px content box — **135px stranded on
>   the right against a 28px pad on the left**. At 1920 it is 6 columns, 1214 drawn, **203px stranded**.
>   ⚠️ **Plan 39 already solved this for For you** — `gridWidthForCards` + `useCappedGridWidth` +
>   `alignSelf: 'center'` — **and the Library calls the COUNT sibling and never the WIDTH one**, which is
>   the whole of the defect. **THE CLAIM A LATER ROUND MUST RE-TEST IS THAT EITHER REMEDY IS WANTED, the
>   two being mutually exclusive**: cap-and-centre the box, OR drop the per-card cap so the cards absorb
>   the slack — not both. Four of the review's six lenses raised it independently.
>
> - **A 1024px laptop gets two poster columns and 42% chrome (A2).** `1024 − 232 sidebar − 200 filter
>   column = 592`; room `592 − 56 − 16 = 520`; `floor((520 + 22) / 206) = 2`. **432px of chrome at both
>   the commonest laptop width and a standard test width.** The cause is that `WEB_WIDE_BREAKPOINT` gates
>   the sidebar and `webFilterColumn` at **one** threshold, so the register is discontinuous — 899 gives
>   the phone layout, 900 a two-column desktop. Candidate shape: **stage** the breakpoints, sidebar at
>   ≥900 and the filter column at a second threshold around 1240, below which Status and Count fold back
>   into the phone register's existing `filterRowContent` chip row. **Nothing in plan 101 touches this.**
>
> - **A10 — the wide header's duplicate mark, searchbar floor and missing spacer — is two decisions
>   wearing a fix's clothes.** The review classed it a no-PRD fix in three parts: drop the wide header's
>   duplicate `AtLogoMark`, give `webSearchbar` a `minWidth`, and add a `flex: 1` spacer so the count and
>   the overflow button hold the right edge of a 1920px row. **It was built, both load-bearing halves
>   failed, and it was reverted.**
>   ⚠️ **`__tests__/markRadius.test.ts` pins TWO marks at 36 in that file**, from plan 48 step 5 / q4,
>   which read the old wide/narrow two-pixel difference as an accident and pinned the pair so it could
>   not silently drift apart again. Dropping one mark **moots half that adjudication rather than
>   violating it** — but editing the pin to match the deletion is a test rewritten to record what the new
>   code produced, which this repo bars by name. **That is a decision for the user, not a fix.**
>   ⚠️ **AND THE REVIEW'S OWN ARITHMETIC FOR THE `minWidth` DOES NOT HOLD**, which is why this register
>   re-derives rather than carries. Its case was that the freed 36px mark plus one `spacing.md` gap pays
>   for a 220px floor. Re-derived at a 900px window: content area `900 − 232 = 668`, less
>   `paddingHorizontal` 32 either side = **604 usable**; title ~85 + searchbar 220 + the count line ~240 +
>   `IconButton` ~48 + four 12px gaps = **641 > 604, with the mark already gone.** The count line is
>   intrinsic and unbounded, so the floor **relocates** the squeeze onto it instead of removing it.
>   **So A10 is wide-register slack and belongs with A1 and A2 rather than standing alone** — which is
>   why all three are one entry and not three.
>   ⚠️ **One second-order fact, found by building A10 and worth more than A10:**
>   `__tests__/componentSize.test.ts`'s code-line filter excludes `//`, `*` and `/*` but **not a
>   `{/* */}` JSX block**, so an explanatory comment written into JSX counts as code against
>   `LibraryScreen`'s 600-line ratchet from plan 97 step 4. The first pass of the three landed fixes took
>   it to **622** and went red; moving the note onto the style it describes, outside the component's span,
>   left the collapse at a net −2 and `LibraryScreen` at **598**. **Any future JSX-commented fix on that
>   screen pays the same rent**, and the cheap way to pay it is a `//` note on the style.
>
> **The check for the three landed fixes, handed over HERE because it has no letter** (the user's
> decision, 2026-12-28 — a letter was offered and declined, so `CM` is still free and
> `CHECKS.md`'s trail is untouched by this entry). ⚠️ **It is recorded against this entry and NOT
> against plan 101's heading**, which was the first home proposed and is wrong: plan 101 is
> Discover's grid, these three are Library-screen fixes, and prose there would tell a later session
> that plan 101 owes a check it does not. **Nothing in `CHECKS.md` tracks whether these were ever
> verified**, which is the accepted cost of skipping the letter and is written down rather than
> left to be discovered. On web at a wide window, after `npx expo start --clear` (the web dev server
> does not rebuild on a file change):
> **(1)** Library titles that used to end in an ellipsis now wrap to a second line, the cards growing
> by one line of height with the cover art unchanged in shape. **(2)** Drag the window SHORT and pick
> the "Watched X/Y" status filter so the Count block appears: the left filter column should scroll
> down to the hint beginning *"Seasons and movies are counted separately"*. **Failure:** that hint or
> the last Count rows are cut off with no way to reach them. **(3)** On an empty or still-loading
> library the spinner and the empty card sit at the optical centre of the grid area, not ~40px low.
> **(4)** The header is UNCHANGED — logo, search box and the three dots exactly where they were;
> **failure is anything having moved**, A10 having been reverted and so owing no visible difference.

> ### The candidate round fifty-eight brought and the user did not pick — **added 2026-12-26, measured rather
> than sketched, so round fifty-nine need not sweep for it. Its CLAIM is what a later round must re-test, not
> its subject.**
>
> - **`build_plan.md` holds 48 full `# Plan N` sections where `CLAUDE.md` says it holds only unbuilt work.**
>   ⚠️ **RE-MEASURED 2026-12-27 by round sixty-two, and the count MOVED IN ONE DAY: 52 sections holding
>   510,178 bytes, 67.7% of the file's 754,020** — four more sections and **88,896 more bytes in 24 hours**,
>   which is this entry's own warning holding exactly. The share barely moved; the absolute figure moved a lot.
>   The original reading: Measured 2026-12-26: **453,225 bytes across the 48, which is 68.1% of the file's 665,124** (section
>   bounds taken at the next top-level `# ` heading, bytes summed with newlines). **At least 16 of the 48
>   have nothing left to build and no open check** — plans 27, 55, 73, 74, 76, 77, 82, 83, 84, 86, 87, 89,
>   90, 91, 92, 93, 95 — **a floor of 120,317 bytes**, derived by cross-referencing every `- [ ]` letter in
>   `CHECKS.md` to the plan it names and intersecting with each heading's own completion marker. `CLAUDE.md`:
>   *"a landed step is compressed to one line with its date the same day."*
>   ⚠️ **THE CLAIM A LATER ROUND MUST RE-TEST IS THE FLOOR, because it moves in both directions** — a plan
>   closes and joins it, a check is ticked and another joins it. **Re-measure; do not read the 16 as current.**
>   **State the cost before anyone prices this as an obvious cleanup: plan 89 q2 (b) made each `# Plan N`
>   heading the SOLE authority for that plan's state**, and this file's register and State-of-play block both
>   defer to it in terms (*"read each plan's own heading for its state, not this bullet"*). So compressing a
>   section deletes the only record of what its plan found, decided and cost — which `# The finished plans`
>   accepts by design (*"what each plan found … is in `git log`"*) and which a round taking this must put to
>   the user as a loss and not as housekeeping.
>   **And the destination is already false of its own name:** *"The finished plans — **one line each**"* is
>   **22,971 bytes across 260 lines for 44 entries**, ~522 bytes an entry. **A round taking this inherits
>   that problem too**, and sizing the move without sizing the destination is the error plan 95 step 4 made.

> ### The candidate round sixty-two brought and the user did not pick — **added 2026-12-27, measured rather
> than sketched, so round sixty-three need not sweep for it. Its CLAIM is what a later round must re-test,
> not its subject.**
>
> - **`DESIGN.md` is bigger than `SPECS.md` and has no row in the table whose own text says it is the only
>   thing making a document reachable.** Measured 2026-12-27: **`DESIGN.md` is 63,444 bytes against
>   `SPECS.md`'s 56,681** — the second-largest document in the repo after the four every session is pointed
>   at — and `CLAUDE.md`'s *"The four documents this file points at"* table has no row for it. `CLAUDE.md`
>   names it **twice, both times as an aside** (:160 in the repo-vs-deployed rule's list of files, :228 in
>   *"in `DESIGN.md` for design"*), never as a route with an *"if you need"* beside it. **`PRODUCT.md`
>   (9,233 bytes) is named ZERO times.** Both are owned by the installed `impeccable` skill, and both are
>   cited from source comments and from three test suites (`fontPayload`, `libraryRollup`,
>   `statusDotSurfaces`), so they are load-bearing rather than vestigial.
>   ⚠️ **THE CLAIM A LATER ROUND MUST RE-TEST IS THAT A SESSION NEEDS EITHER ONE**, and it is a hypothesis,
>   not a measurement. Nothing was found that went wrong for want of the route — unlike `docs/research/`,
>   `docs/agents/` and `docs/history/`, each of which earned its pointer paragraph from a named incident.
>   **State the cost before anyone prices this as an obvious fix:** the remedy may be **one table row**,
>   which is a thin PRD, and `CLAUDE.md` is a file this repo has twice measured as too long and once cut by
>   28% — so adding to it is not free, and plan 83's own heading is where the byte derivation lives.
>   **And the skill-ownership cuts both ways**: a row pointing at a document the `impeccable` skill rewrites
>   is a pointer this repo does not control the far end of.

> ### Round sixty's two unpicked candidates — **added 2026-12-26, measured, and BOTH FIGURES COLLAPSED under hand-verification. The collapse is the entry; the first number is not.**
>
> **Read the collapse before pricing either.** Each was swept with a regex over source, each returned a
> figure that looked like a finding, and each shrank by an order of magnitude when the hits were opened one
> by one. **In a repo that is ~31% comments, a regex that does not strip comments measures the comments.**
> `prd/98` §2.5 holds the table; this is the candidate state.
>
> - **No linter in the repo at all.** No `.eslintrc`/`eslint.config.*`, no `lint` script — `package.json`'s
>   scripts are `prepare`, `start`, `android`, `ios`, `web`, `test` — and `hooks/` pre-commit runs
>   `tsc --noEmit` and `jest` only. **66 hook call sites** (24 `useEffect`/`useFocusEffect`, 16
>   `useCallback`, 25 `useMemo`, measured 2026-12-26), **13 with no dependency array**, and
>   `react-hooks/exhaustive-deps` has never run on any of them. ⚠️ **THE CLAIM A LATER ROUND MUST RE-TEST
>   IS THAT THERE IS ANYTHING TO FIX, AND TODAY THERE IS NOT.** The sweep returned **52 of 66 sites with a
>   suspected gap**; hand-verification left **ONE** — `app/(tabs)/index.tsx`:415's `acceptedNoticeVersion`,
>   absent from `[destination]` — and **that one is safe by derivation**, `destination` being computed from
>   it. The other 51 were `useRef`s (exempt), stable `setX` setters (exempt), body-local destructuring, and
>   identifiers matched inside comments. **So this buys a net, not a fix**, and it adds a dependency and a
>   toolchain step to a repo whose pre-commit already blocks on 2,054 tests. **A round taking this is
>   arguing for insurance; it must say so rather than quoting 52.**
> - **The comment convention has no mechanical check.** `CLAUDE.md` calls *"comment every non-trivial
>   function"* the reason the project was rewritten from Kotlin and says it **is not allowed to lapse**;
>   nothing in **124 test suites** reads it. Measured 2026-12-26 over `app/` and `src/`: **417 top-level
>   functions — 256 carry their own comment, 122 are a file's first declaration under a file header, 39
>   (9.4%) have neither**, and **11 files carry no header comment at all** (nine of them `src/domain/`, plus
>   `src/theme/colors.ts` and `theme.ts`). ⚠️ **THE CLAIM A LATER ROUND MUST RE-TEST IS THE 39, AND IT IS
>   SOFT BY CONSTRUCTION.** The instrument measures **adjacency**, which is a proxy for coverage: the two
>   largest entries — `RecommendScreen` (486 code) and `AccountScreen` (462) — are **false positives**,
>   their files' headers describing them from 4 and 71 lines above, past an intervening helper. An earlier
>   pass of the same sweep said **82**. **State the cost:** a test here must decide what "non-trivial" and
>   "covered" mean mechanically, and both the 15-line floor and the adjacency rule are inventions of the
>   sweep rather than of `CLAUDE.md`. **It is timely for one reason only** — plan 97's steps 2-4 move code
>   between files, which is exactly when a header stops covering what it described.

> ### The half of plan 97 the user kept OUT of it — **added 2026-12-26 by that plan's step 1, measured rather than sketched**
>
> **`LibraryScreen`'s two render branches — 332 code lines, 49% of the component, and the only mass left
> after plan 97's steps 2-4.** The `isWideWeb` branch is **166 code lines** (`app/(tabs)/index.tsx`:706-876,
> a whole alternate layout and the most self-contained cut in the file) and the main `return` is **166**
> (:877-1069). Measured 2026-12-26 by §2's instrument, the parts of the component summing to exactly 680.
> **Taking one lands `LibraryScreen` at 415; taking both lands it at 249.** **The user chose to restate plan
> 97's criterion 1 to ≤600 rather than add a step for these**, so they are deferred by decision and not by
> ignorance — the arithmetic is above and needs no re-derivation.
> ⚠️ **THE CLAIM A LATER ROUND MUST RE-TEST IS THE 332, because plan 97's steps 2-4 do not move it and a
> later step might.** Re-measure both spans before pricing this; do not read 166/166 as current.
>
> ✅ **AND IT IS MECHANICALLY HELD AS OF 2026-12-27**: plan 97 step 5's `__tests__/componentSize.test.ts`
> carries `LibraryScreen` as a dated exception at **600** that *may only shrink*, so a later step cannot
> grow it back and this entry cannot go quietly stale. **The 332 itself is still unasserted** — the arm
> counts components, not render branches — so the sentence above stands.

> ### The hole plan 97 step 5's arm cannot see — **added 2026-12-27 by that step, which built the arm and
> the escape route in the same plan**
>
> **`__tests__/componentSize.test.ts` walks `app/` and nothing else, so a component that outgrows the
> ceiling can leave its sight by moving to `src/components/<screen>/` — which is precisely what step 3
> did, four times.** Nothing exploits it today: the four components under `src/components/library/`
> measure **32 to 61 code lines** — `WebFilterRow` 32, `SeriesRow` 55, `LibraryGridCard` 59,
> `LibraryEmptyState` 61 (2026-12-27, by the arm's own instrument, so comparable with the figures it
> asserts) — and `useLibraryGate` is **71** and is not a component at all, which the arm's
> capitalised-name pattern is right not to match. So the hole is open and unused. The
> scope is `app/` because **q6 (a) decided it**, and `prd/97` is the authority for a criterion — so
> **widening the walk to `src/components/` is a criterion change and belongs in a PRD, not in a session.**
> ⚠️ **What a later round must re-test is whether it is still unused**, not whether the hole exists: the
> hole is structural and will not close on its own, and a sweep that only re-reads the five figures above
> has measured the wrong thing.
> **State the cost before anyone prices this as an obvious cleanup:** a render branch is not a seam like the
> gate was — step 1 measured the gate at **zero props in, three values out**, and made no such measurement
> for these two, which between them read **36 of the parent's 63 style keys**, every one of its 13 `useState`
> and all nine derivations. **A round taking this owes the prop count FIRST**, exactly as plan 97's step 1
> owed it for the gate, or it is pricing a cut it has not measured.
> **And it overlaps Phase 13's finding 1**, also in this register and also landing in these same files —
> whichever goes first makes the other cheaper, and `prd/97` §2.7 is where that was written down.

> ### The two entries rehomed from the rounds-13-to-36 pool — **moved 2026-12-26, plan 94 q4 (a); neither is an answer today**
>
> They were the only unspent entries in a 34,716-byte pool that declared itself empty. **Each one's CLAIM
> is what a later round must re-test, not its subject** — the standing rule for an inherited candidate, and
> round fifty-five's trail figure (wrong by 4.2×) and round fifty-six's own candidate note (*"three
> candidates"*, naming two) are the two most recent reasons to apply it.
>
> - **Map ONA/OVA/special by role** (`prd/40` q1 option 1, deferred 2026-11-18). **Gated on data, not on a
>   decision:** plan 54 shipped the import report first, and this becomes a PRD only if the count of
>   untrackable entries in the user's own list turns out to be worth it. The design is already settled in
>   `prd/40` q3 — ONA chain-forming, OVA/special attaching, labels unchanged, with the *"an OVA reads 'Movie
>   2'"* cost accepted and written into `SPECS.md`. **Do not write this before the number exists**; that is
>   the whole reason option 1 was not taken on the day. **The number comes from check `BQ`**, which is plan
>   54's and is the user's to run.
> - **`_shared/cors.ts`'s wildcard origin — a note, and a TWICE-DECLINED one.** Offered as a fold on
>   2026-11-19 (round twenty-nine) and again the same day (round thirty), declined both times in favour of
>   the narrow plan. **It becomes a candidate only beside a plan already in that file, and a round offering
>   it again must say "declined twice".** State the limit before anyone prices it as a breach: **CORS is
>   not access control** — curl ignores it — so the header is not itself an exposure, and plan 85 scoped it
>   out on that exact ground while fixing what sat under it.
> ### The note plan 75 found while sizing something else — **added 2026-12-19, `prd/61` q6 (a). It is a NOTE, not work.**
>
> - **`sourceSeries` is the one uncapped stage of the recommendation pipeline.**
>   `fetchRecommendations` takes every recommendation source in the library and makes a root `recs:`
>   call for each, with no ceiling — where every other stage of that pipeline has one
>   (`MAX_CANDIDATE_DETAILS`, `MAX_RECOMMENDATIONS`, `MAX_GENERATED_TITLES`, and the two concurrency
>   constants). Found while plan 75 was pricing the probe's cost, which is why it is here rather than
>   in a plan: the probe multiplied this number and the probe is gone, so **nothing changed about the
>   live path and nothing is broken today**.
>   ⚠️ **THE CLAIM A LATER ROUND MUST RE-TEST IS THAT IT MATTERS, and it is a hypothesis.** The calls
>   go through the shared 30-day `api_cache` at concurrency 12, so no guardrail is in play; what is
>   unmeasured is how many sources a real library has, and on this machine's test accounts it is two.
>   `prd/61` scoped it out in as many words — *"it bounds live work too and changing it is a
>   behaviour change"* — so a round taking this is **changing what the app recommends**, not tidying
>   a constant, and the standing warning applies in full: **measure a real library before designing
>   anything.** The same entry is also the one place a cap could make the list *worse* by starving a
>   large library's pool, which is the direction `prd/39`'s own finding 2 went.

> ### The two candidates round fifty-three brought and the user did not pick — **added 2026-12-19,
> measured rather than sketched, so round fifty-four need not sweep for them. Each one's CLAIM is what
> a later round must re-test, not its subject.**
>
> - **The open-check block names sixteen where forty-one are open, and the two files state opposite
>   answers to which of them is the authority — TAKEN, 2026-12-21.** It is `prd/92-the-tick-with-nowhere-to-land.md` and **plan 92** now, round fifty-four's pick; ✅ **CLOSED 2026-12-24 — SIGNED OFF AND ALL FOUR STEPS BUILT, step 3 in a second coding sitting the same day** — and **the heading is the authority for that, not this bullet** (plan 89 q2 (b)): read it for what measuring the entry turned up, including the two things this entry does not say — the tick target `CLAUDE.md` names was compressed away on 2026-11-27, and `CHECKS.md`:120 is a **third** aggregate list, the one a user reads first. **No open/ticked figure is restated here any more**, because this bullet has gone stale on exactly that figure twice; the heading carries the measurement and its date. Measured 2026-12-19: `CHECKS.md` holds **41 `- [ ]`
>   and 51 `- [x]`**, against this file's *"Fourteen checks are open"* block, whose own list names
>   **sixteen** (`AI`, `AL`, `AP`, `AQ`, `AR`, `AS`, `AT`, `AU`, `AV`, `AW`, `AX`, `AZ`, `BA`, `BB`,
>   plus `BD` and `BE`). **State the limit before anyone prices this as drift: it is NOT drift.** Every
>   open letter was cross-checked against this file's claims and **the two documents agree on every
>   one** — nothing is ticked in one and open in the other, and the single flag the cross-check
>   raised (`BC`) is a contradiction *inside* this file, which is `prd/89`'s class and not this one.
>   **So the subject is the aggregate list plus an authority sentence**: `CLAUDE.md` says *"on a
>   disagreement between the two, `build_plan.md` wins and `CHECKS.md` is corrected"*, while this
>   file's own block says *"an open one exists only in `CHECKS.md`"* and *"`CHECKS.md` is the live
>   list ... Read the list, not the number."* **Both cannot be the authority for check state**, and
>   the block has already applied the write-no-number remedy to its count while leaving its list.
>   ⚠️ **`prd/89` NAMED THIS AND SCOPED IT OUT** — *"`CHECKS.md`. Its trail has the same two-places
>   shape ... but it is a second document"* — so a round taking it is writing the plan `prd/89`
>   declined to be, **not** reopening a settled question. **The claim to re-test is the agreement**,
>   because it is the thing that would make this urgent and today it holds.
> - **`CHECKS.md`'s letter trail is the banner that was never cut — TAKEN, 2026-12-24, folded with the round's own finding.** It is `prd/93-the-newest-check-nine-times-over.md` and **plan 93** now, round fifty-five's pick; **read that plan's heading, not this bullet, for the state and the figures** (plan 89 q2 (b)). ⚠️ **This entry's headline figure was wrong by 4.2× and the error is the useful part: the trail is TWO paragraphs** — line 21 at 4,081 bytes, the one measured here, and line 28 at 11,870, never seen — **17,149 bytes across lines 14-28.** And **its tail is current rather than superseded**, written today, so "the banner that was never cut" is true of the head alone. The entry as 2026-12-19 left it: One paragraph of **4,082 bytes**
>   near the top of the file, a single unbroken run of superseded corrections — *"AND A SIXTEENTH"*,
>   *"AND A SEVENTEENTH"*, *"CORRECTED ONCE MORE"* — each one a claim about which letter is next,
>   almost all of them struck or overtaken. **This is the exact accretion the user ordered cut from
>   `build_plan.md` on 2026-11-27**, when a 1,325-line running banner was replaced by the State-of-play
>   block, and it is still standing in the sibling file. **What stops this being an obvious cleanup:**
>   every ⚠️ on that trail — **ten, measured 2026-12-24: three in the head and seven in the tail** — records a **real collision** between two concurrent sessions, and the file
>   says so in terms (*"the trail above is left as it was rather than rewritten, because each ⚠️ on it
>   records a real collision"*). So the compression is not lossless by default, and `CLAUDE.md` says a
>   cut of that size is the **user's** decision and not a session's. **Priced, not proposed.**

> ### The three candidates round forty-five brought and the user did not pick — **added 2026-11-30,
> reading already paid for, so round forty-six need not sweep. Each one's CLAIM is what a later round
> must re-test, not its subject.**
>
> - ~~**The repo holds two incompatible beliefs about what a labelled `Pressable` announces, and acts
>   on both.**~~ **THE VENDOR READ THIS ENTRY ASKED FOR IS DONE, 2026-12-03 —
>   `docs/research/react-native-accessible-descendants.md`, and it SPLITS the entry in two rather than
>   answering it.** What survives is sharper than what was written, and **what is left to decide needs a
>   TalkBack run this machine cannot do**, so re-read the file before pricing anything.
>   **The answer, per platform.** On **iOS** `accessible` maps to `isAccessibilityElement`, and
>   `RCTView.m`:243-245 returns an explicit `accessibilityLabel` *before* reaching
>   `RCTRecursiveAccessibilityLabel` — the only code on that path that reads
>   `accessibilityElementsHidden` — so hiding a descendant **changes nothing on iOS**. On **Android**
>   `accessible` is `View.isFocusable` **and nothing else** (`ReactViewManager.kt`:96-98, verified in
>   `node_modules` at RN 0.86.2), so descendants are **neither collapsed nor removed**, and
>   `aria-hidden` → `importantForAccessibility="no-hide-descendants"` is a **documented framework
>   guarantee** ("nor are any of its descendant views"). **So the three hidden subtrees are
>   load-bearing on Android and inert on iOS — they are NOT redundant, and the ⚠️ below is answered
>   "do not delete".** Plan 78 went the right way.
>   **What is still open is the OTHER half, and it is the defect candidate.** Whether a
>   `contentDescription` on a focusable `ViewGroup` **replaces** or merely **precedes** its children's
>   text is **stated by no primary source** — and Android supplies a THIRD state the entry's own
>   dichotomy does not name: children stay in the tree, are not independently focusable, and their
>   descriptions are *folded into* one announcement. **RN itself believes "replaces", in two comments,
>   and acts on it only behind `enableAccessibilityOrder()`** (`ReactViewGroup.kt`:1057-1058 returns
>   without adding the children; the default path adds them). Unanswerable without a screen reader.
>   **Four of this entry's claims had moved and one was false**, which is the fifth round running that
>   an inherited entry needed correcting rather than building from. `Pressable.js`:252 holds.
>   `ProgressMeter.tsx` is **:87**, one `aria-hidden` behind a ~16-line warrant;
>   `src/domain/progressMeter.ts` is **:120-121**; the list row's badge is **:1132**; the status `Text`
>   is **:1114**. **"The grid card's badge carries nothing" is FALSE** — plan 78 gave it
>   `aria-hidden={true}` at **:1218**. And **it is FOUR unhidden duplicates, not two**: both titles
>   repeat `series.title` verbatim and the grid card has its own status `Text` at **:1232**. Cite the
>   style keys (`styles.newBadge`, `styles.gridNewBadge`), not these lines — they have all moved twice.
>   **The "not in `docs/research/`" claim was also half false**: `aria-state-attributes.md`'s second
>   reading (2026-11-30) had already settled the **web** half, where the attributes ARE what hides the
>   subtree (§7.1 is a SHOULD NOT and descendant text is still included in the name). Only the native
>   half was owed, and it is the half now written.
>   ⚠️ **THE REAL FIND IS NOT IN THIS ENTRY AT ALL: the collapse belief is the unsourced premise of a
>   SHIPPED plan.** `src/domain/progressMeter.ts`:120-121 states "such a label **replaces** the
>   subtree's announcement" as fact, and `prd/19-the-track-nobody-hears.md`:69 asserts the same
>   sentence **flat, with no citation and no measurement** — its vivid consequence (a row announcing
>   only *"Cowboy Bebop, Currently watching"*) is **derived from the assertion, not observed**. That
>   PRD's own check says "a real screen reader is the only check that counts" and it has never been
>   run. **`meterAnnouncement` exists only because that premise is true**, and it has three call sites
>   (`app/(tabs)/index.tsx`:1096 and :1197, `app/reconcile.tsx`:384). If descendants are announced on
>   Android, those three append counts to a label whose subtree was already speaking them — **the exact
>   double-announcement `prd/19` success criterion 2 forbids**. So a plan here is not "tidy four
>   attributes"; it is "re-examine plan 61's premise", and **its step 0 is a TalkBack run** — which
>   means it goes to the user before it goes to a session.
> - **SHIPPED, 2026-12-15 — PLAN 85 IS BUILT and this entry is closed, down to check `CD`.** What
>   actually landed is wider than the entry and wider than the PRD: a server-side cache for
>   `season`/`ranking` **and** a daily ceiling on all three branches, spent per MAL request, because
>   the cache bounds repetition while only a counter bounds variety and `offset` is admitted to
>   9,999,999. **What is NOT fixed and is now the residual rather than the candidate:** the CORS
>   wildcard itself, untouched and deliberately so (it is not access control), and the fact that a
>   per-identity ceiling is bypassable by minting anonymous sessions at 30/hour/IP. See plan 85's
>   heading. Promoted 2026-12-14 as `prd/85-the-proxies-anyone-can-call.md`, round
>   forty-seven's pick. ⚠️ READ THE ENTRY BELOW ONLY WITH THE PRD'S CORRECTION
>   BESIDE IT, BECAUSE THIS ONE NAMES THE WRONG FUNCTION.** Three of its clauses did not survive
>   measurement: `mal-import`'s `details` phase is the **best-defended** MAL caller in the repo (real
>   `getRequestUserId`, cache-first, and capped at **50** since plan 79, not the 100 below); **three
>   MAL proxies need no session at all**, not even an anonymous one, resting on `verify_jwt` alone
>   while **the anon key is itself a signed JWT**, so the sign-in this entry's scenario turns on is
>   not needed; and the real surface is **`mal-discover`** — public, no server-side cache whatever
>   (the `browse:` keys are client-side), and a `search` branch whose key space is unbounded by
>   nature — which this entry never names. The PRD also found that **this repo already answered the
>   same question for the Groq key and built the mechanism** (`model_call_quota`, per-feature since
>   plan 80 step 3a), and that it **cannot be reused as-is**, being keyed on a `user_id` the public
>   proxies do not have. **The CORS half is scoped OUT there**, on this entry's own ground that CORS
>   is not access control. The entry, as 2026-12-03 left it:
> - **Every Edge Function answers `Access-Control-Allow-Origin: *`, where the repo argues the exact-match
>   rule in writing for the OAuth handoff.** `supabase/functions/_shared/cors.ts`:4, on all thirteen
>   functions, against `_shared/oauthOrigin.ts` and `CLAUDE.md`'s "never a wildcard host" for the
>   reset-link list. **State the limit before anyone prices this as a breach: CORS is not access
>   control** — curl ignores it — so the header is not itself the exposure. **What sits under it is**:
>   `mal-import`'s `details` phase requires only *a* Supabase session (`getRequestUserId`, so the anon
>   key alone gives 401, but an anonymous sign-in gives a real `auth.uid()`), anonymous sign-ins are
>   enabled, and the anon key ships in the public web bundle — so a stranger can mint a session and
>   drive **100 MAL `anime/{id}` fetches per call at concurrency 10** through our Client ID. That is
>   guardrail #3's §6 duty, which carries no number, **and it is ours to discharge rather than a clause
>   with a threshold in it.** ~~**NOT established from this machine, and it is the thing that decides
>   whether this matters: Supabase's own per-IP cap on anonymous sign-ups is a dashboard read.**~~
>   **THE READ IS DONE, 2026-12-03 — `docs/research/supabase-anonymous-signin-limits.md` — AND THE
>   FACT THIS ENTRY WAS WAITING ON DECIDES NOTHING.** The cap is real and documented four times over
>   (**30 per hour per IP**, default on, 429 on breach, and `supabase/auth` v2.199.0's own
>   `default:"30"` agrees), **but it bounds SESSIONS where the burden would come from INVOCATIONS** —
>   and **no first-party page documents any inbound rate limit on an Edge Function at all**, Supabase's
>   own answer being a bring-your-own-Redis tutorial. A session's JWT lasts an hour, so **one**
>   anonymous sign-in, far inside a limit of 30, drives this phase without bound; an abuser never
>   mints a 31st. **So do not design against the cap.** The dashboard read is still worth one glance
>   (Authentication → Rate Limits, expect 30) but it is no longer a gate on anything.
>   **TWO THINGS MEASURED IN THE REPO THE SAME DAY THAT NARROW THIS ENTRY, AND IT STATES NEITHER.**
>   First, **`fetchDetails` IS CACHE-FIRST** (`mal-import/index.ts`:104-120 fetches only the cache
>   *misses*), so replaying the same 100 ids costs MAL **nothing** after the first call, and the real
>   ceiling is **one request per id per 30-day TTL however many sessions ask** — the catalogue per TTL
>   window, not the call count. **What bounds MAL here is ours, not Supabase's.** Second, the obvious
>   fallback worry — fill `api_cache` instead — **is already a landed plan**: plan 61 made the
>   `detail:` key space **`service_role`-only** (`20261126000000`), so no client can write it.
>   **The code half of the entry holds exactly**: `:126-138` gates `details` on any `auth.uid()` with
>   a comment saying so deliberately, caps at 100 ids, and `verify_jwt` is on (only
>   `mal-oauth-callback` is exempt in `config.toml`). **What is left is a judgment about §6 with a
>   30-day cache in front of it, not a missing fact** — and CAPTCHA, not a lower cap, is Supabase's
>   own documented mitigation. ⚠️ **A further trap for whoever takes this: Supabase NEVER deletes
>   anonymous users, and its remedy is `delete from auth.users` — SQL this project cannot run.**
> - **`mal-import`'s own bound sits above the ceiling plan 55 measured.** `MAX_IDS_PER_REQUEST = 100`
>   with `DETAIL_CONCURRENCY = 10` is ten sequential waves, each capped at `_shared/malProxy.ts`'s
>   `REQUEST_TIMEOUT_MS` of 20 s — **200 s worst case against the 150 s request idle timeout**
>   `docs/research/supabase-edge-function-limits.md` records and plan 55 step 3 derived its chunk size
>   from. **NOT live**: the only caller batches 25 (`DETAIL_BATCH_SIZE`, `ImportRepository.ts`:**67** →
>   three waves, ~60 s), and the comment beside the constant says so ("the client batches to well under
>   this anyway"). So it is **a bound derived from nothing sitting above a measured platform ceiling**,
>   in the heaviest MAL caller in the app — the same defect plan 55 fixed on the push path, left
>   standing on the import path. Same family, same file: **`fetchWholeList`'s `while (page.paging.next)`
>   loop has no budget at all**, and `_shared/malAuth.ts`:20's refresh `fetch` still carries no
>   `AbortSignal` (plan 55 recorded that one as its own defect and did not fix it).
>   **RE-MEASURED 2026-12-03 and ALL FIVE CLAIMS HOLD** — `DETAIL_CONCURRENCY = 10` (:26),
>   `MAX_IDS_PER_REQUEST = 100` (:28) under the comment this entry quotes (:27),
>   `REQUEST_TIMEOUT_MS = 20_000` (`malProxy.ts`:11), the unbudgeted `while (page.paging.next)`
>   (`mal-import/index.ts`:66), and the refresh `fetch` with no signal — **but TWO LINE NUMBERS HAD
>   DRIFTED**: the batch size is `:67` not `:58`, and the refresh `fetch` is `malAuth.ts`:**21** not
>   :20. **Cite the constant names, not the lines.** This is the only one of the three candidates
>   whose claims all survived contact unchanged.
>
> **The third of those three is PROMOTED, 2026-12-05.** It is
> `prd/65-the-bound-above-the-ceiling.md` and **plan 79** now, round forty-six's pick, awaiting
> sign-off. **The entry above is kept in full and is read with one correction**, because the plan's
> Problem rests on it: the entry prices the 200 s worst case as "NOT live" on the ground that the
> only caller batches 25, and that is true of the **details** phase only — it says nothing about
> the **list** phase, whose `limit: 1000` may be ten times MAL's documented maximum, in which case
> the unbounded `while (page.paging.next)` loop is reached by an ordinary library today. That is
> `prd/65` q1, asked alone as step 0. The entry's five re-measured claims are otherwise unchanged
> and the PRD cites the constant names it recommends, not the lines.
>
> ✅ **AND BUILT, 2026-12-06 — steps 1-5 all landed, so the entry above is history rather than a
> candidate.** `MAX_IDS_PER_REQUEST` is **50** and derived; `fetchWholeList`'s loop has a 5-page
> budget and refuses with a worded sentence at 413 rather than a 504 with an empty body;
> `malAuth.ts`'s `fetch` is bounded. **Three of the entry's claims were right and its two framings
> were both wrong**, which is worth keeping: q1's read found `limit: 1000` is MAL's documented
> **maximum**, not ten times it, so the list phase is not reached by an ordinary library — and the
> sign-off then found the `AbortSignal` it names is not in the push or import preamble at all. What
> was left after both corrections was still a real defect, just a different one: a wire contract
> certifying 200 s of work against a 150 s deadline, and a page loop with no bound at any size.
> **What is left of plan 79 is check `BW`, which is a deploy and a real import.**
>
> **A NEW CANDIDATE, found at plan 79's sign-off, 2026-12-06 — and it is the term two budgets both
> assume away.** `mal-import`'s list phase and `mal-push`'s loop both begin with
> `getValidMalAccessToken`, which calls the Postgres RPC `mal_refresh_token_if_needed`; **that
> function makes MAL's token call itself**, synchronously inside one transaction, via
> `extensions.http_post` (`20260812010000_fix_mal_refresh_ambiguous_column.sql`:52). **No
> `http_set_curlopt` appears anywhere in `supabase/migrations/`**, so whatever that extension's
> default timeout is, it is the default and nothing in this repo sets it. ⚠️ **What that default IS
> is NOT established — do not answer it from memory**, and note the pattern this file keeps
> recording: a candidate's named deciding fact is a hypothesis too. **Both `PUSH_CHUNK_SIZE`'s 30 s
> preamble and `prd/65`'s are budgets against this term, and neither bounds it.** The fix is a
> migration — on a remote already four behind — so this is a decision about ordering before it is a
> plan. **The cheap half is a vendor read** (the `http` extension's own documentation on its default
> timeout and how to set one), which costs nothing and is what any plan here would have as its step
> 0.
>
> ✅ **THE READ IS DONE, 2026-12-06 — `docs/research/pgsql-http-timeout.md` — AND IT RETIRES THIS
> CANDIDATE AS A SAFETY QUESTION.** The default is **5000 ms**, as libcurl's `CURLOPT_TIMEOUT_MS`,
> **hardcoded in C** at `http.c`:864-867 and byte-identical at every tag from `v1.5.0` to `master`;
> a second, nested **1000 ms `CURLOPT_CONNECTTIMEOUT_MS`** bounds DNS+TCP+TLS alone. So "whatever
> that default is, it is the default" was exactly right, and **the default is five seconds rather
> than absent.** ⚠️ **The trap is the GUC, and it is the one a session would have fallen into:
> `http.timeout_msec`'s own default is `0`, under a `if (g_timeout_msec > 0)` guard** — so `show
> http.timeout_msec` returns `0` on an untouched database and the call is bounded anyway. Reading the
> GUC and stopping concludes "unbounded", which is the opposite of the truth.
> **And a SECOND bound sits over the whole statement, which looked false and is not.** Supabase
> documents `service_role` as inheriting `authenticator`'s **8 s** `statement_timeout`; pgsql-http
> cancels on **SIGINT only**, so a timer-based `statement_timeout` looks inert against a blocking
> `curl_easy_perform` — but Postgres' own `StatementTimeoutHandler` ends `kill(MyProcPid, SIGINT)`
> (`postinit.c`:1378-1394), which is exactly the signal the extension hooks. **So both budgets are
> budgeting ~30 s for a term that cannot exceed ~8 s, and the http call inside it cannot exceed 5 s:
> conservative, not unsound.** Two facts shrink it further — the `http_post` is reached only on the
> refresh branch (0 ms on most invocations), and a DNS/TLS failure costs one second, not five.
> **What is left is ownership of the number, not safety, and one unmeasured fact.** A migration can
> still own it, and the form the sources support is **`alter function public.mal_refresh_token_if_needed(uuid, text) set http.timeout_msec = '…'`** — function-scoped, `PGC_USERSET` so no superuser,
> no PostgREST hoisting needed — while **`http_set_curlopt` must NOT be used in the function body**
> (session-scoped and non-transactional, so it would leak onto the pooled connection). ⚠️ **The open
> question is whether five seconds is too SHORT**, and that is a measurement nobody here has made:
> **MAL's token-endpoint latency has never been timed.** A timeout **raises** (`XX000`, curl's own
> message), which rolls the transaction back, releases the `for update` lock and leaves the stored
> tokens untouched — the fail-safe direction, so there is no half-rotated row to clean up.
> **Six of the reading's claims were spot-checked against the sources themselves before any of this
> was written** — the two hardcoded `curl_easy_setopt` lines, the GUC definition and its guard,
> `http_error`'s bare `ereport`, `StatementTimeoutHandler`'s `kill`, Supabase's own role-timeout
> sentence, and `nix/ext/versions.json`'s two built versions — and **all six held**. A subagent's
> report is not a source.
> **Three silences to carry**, each unfixable from this machine: the **live** extension version
> (`select extversion from pg_extension`, SQL this project cannot run), whether the roles still
> carry Supabase's documented defaults (`pg_roles.rolconfig`, same wall), and MAL's latency above.
> **And the ordering premise this entry rests on went stale the same day, in this entry's favour:**
> it says the fix is "a migration — on a remote already four behind". `38e6363` pushed all four
> (26/26, no drift), so a migration here would now be the **first** pending rather than the fifth.
> That removes the reason to defer it; it does not supply a reason to write it, which is still the
> unmeasured latency above.
> **No letter: the subject is a document.**
> ✅ **AND THE TWO COMMENTS THIS READ FALSIFIED ARE NOW FIXED, 2026-12-14** — the ninth non-code
> sitting's block in the banner. `_shared/importBudget.ts`'s `PREAMBLE_BUDGET_MS` and
> `MalPushRepository.ts`'s `PUSH_CHUNK_SIZE` both called this term an unbounded assumption for eight
> days after the read settled it; both now name the 5 s C-hardcoded cap, the 8 s `statement_timeout`
> over it, the `http.timeout_msec = 0` guard that makes reading the GUC alone conclude the opposite,
> and the fail-safe raise. **The entry itself is unchanged and still stands as written**: what is
> owed here is ownership of the number and MAL's unmeasured token latency, not a correction.
>
> **And one candidate this round KILLED by measuring it, so nobody pays for it twice:** the persisted
> query blob and the Supabase session share one AsyncStorage store, whose Android backing has a default
> size cap — but the library query selects **no synopsis** (`seriesMapping.ts`'s `SERIES_COLUMNS` /
> `ENTRY_COLUMNS` are explicit lists), so a 300-series library is on the order of 300 KB. **Not a
> candidate.** `queryPersister.ts` also swallows every storage failure by design, so the fallback is a
> cache miss rather than a broken launch.

Carried forward from finished work. Most are not scheduled and most are not confirmed defects — the tab-bar entry added 2026-11-12 is a **user-seen symptom that measurement has not yet reproduced**, which is a different thing and is written up as such. ~~**Nothing here is a confirmed defect as of 2026-11-15**~~ — **that stopped being true on 2026-11-21: the 504px login entry at the top of this list IS a confirmed defect**, measured at six viewport heights during plan 48 step 2, and it is first precisely so the distinction between it and the unreproduced entry below it is unmissable. The earlier confirmed one — the selected Catch-up kind tab with no label, reported with a screenshot and confirmed in code and arithmetic the same hour — was fixed the same day and is gone from this list rather than sitting in it, which is what an *un*reproduced entry is meant to be read against.

- ✅ **CLOSED 2026-12-16 — BUILT. A dead MyAnimeList link drops the account out of the monthly
  sweep's work list, silently.** Plan 76's steps 1-3 landed in one sitting, which is all of its code;
  step 4 closed empty and step 5 is out (q6 declined). The entry and its promotion note are kept
  below, because the plan's Scope rests on what the entry did and did not claim and because the three
  claims that moved in the writing are the kind a later reader re-derives otherwise. **The build added
  a fourth, and it is the one worth carrying:** the entry, the PRD and the implementation plan all
  describe the predicate's inputs as a boolean plus a nullable timestamp, and **both of the app's
  actual reads are tri-state** — so the shipped function has nine rows, five of them unknown states,
  and in the one that matters (no link, stamp not yet known) a guest and a dropped account are
  indistinguishable. A predicate written to the PRD's own signature would have told every guest in the
  app their MyAnimeList link had stopped working for as long as the meta row took to arrive. **The gap
  is closed in the direction the entry asked for and NOT in the direction the sweep itself runs:** the
  cron still leaves no durable trace of any kind, so `prd/52` q1 — whether that cron has ever fired at
  all — stays open and stays unanswerable without the SQL editor. · Previously:
  **PROMOTED, 2026-11-29.** It is `prd/62-the-sweep-that-forgets-you.md` and **plan 76** now,
  round forty-three's pick, awaiting sign-off. The entry is kept below in full, because the
  plan's Scope rests on what it does and does not claim — and **three of its claims moved in the
  writing**: the work-list line is **:404**, not :162 (and the delete is
  `20260807000002_mal_accounts.sql`:**177**); a notice is **not** the fix on its own, because the
  work list cannot tell a dead link from a guest or an account that never linked, both of which
  are correctly absent from it; and the entry's "a stored 'we dropped you' fact" is **already
  there** — `user_library_meta.initial_import_completed_at` is stamped only from the MAL import
  screen, which only a MAL-linked account is ever sent to, and it survives the delete (the
  cascade is on `auth.users`). **No new column is needed for the recommended option.** One thing
  the entry could not have known: **the state cannot be produced on this machine**, since there
  is no unlink action anywhere in the app, so the plan's check is two negative clauses and says
  so. The entry, as 2026-11-22 left it:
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
- ✅ **CLOSED 2026-12-14 — BUILT. The login screen is unusable below a 504px viewport.** Plan 74's steps 1-4 all
  landed in one sitting, so this entry is history rather than a candidate: it was **the oldest live entry in this
  list and its only confirmed defect**, carried from 2026-11-21. What it got right: the 504, the arithmetic behind it,
  the mark leaving the top below 400, and the fix *direction*. What had to be corrected before anything was built,
  and both corrections are kept because a later reader needs them — **finding 2**, the absolute positioning is
  `login.tsx`'s own wrapper and **not** `MalAttribution`, which holds no positioning at all and is rendered in flow at
  nine other sites (so this was one screen, not a shared component); and **finding 3**, which corrects a DIFFERENT
  entry that stays — the 2026-11-12 sweep's note that the attribution covered `privacy.tsx`'s button at a 200px
  viewport cannot be right, since that screen renders the line in flow inside a `ScrollView` and
  `git log -S"position: 'absolute'"` over it returns no commits. **And the entry's one word that must not be built
  is "or"**: finding 4 shows a `ScrollView` alone relocates the overlap instead of removing it, so the two fixes it
  offered as alternatives were both required. What is left of plan 74 is check `BH`. The entry, as plan 48 step 2
  left it:
- **The login screen is unusable below a 504px viewport — PROMOTED, 2026-11-29.** It is
  `prd/60-the-screen-that-cannot-scroll.md` and **plan 74** now, round forty-one's pick, awaiting
  sign-off. The entry is kept below in full, because the plan's Scope depends on the boundary it
  drew — and **two of its claims were corrected in the writing**: the absolute positioning is
  `login.tsx`:143's own wrapper rather than `MalAttribution` (nine other call sites render the
  line in flow, and that component holds no positioning at all), so this is one screen and not a
  shared component; and its "or" is wrong, because a `ScrollView` alone **relocates** the overlap
  instead of removing it. The entry, as plan 48 step 2 left it:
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
  `prd/27-share-page-scale.md` and **plan 41** now, whose own heading carries the state; the row's real
  278px measure, the status label that **already truncates at 12px**, the two things this entry had
  wrong (gate line 9 is **ticked**, since 2026-11-11) and the seven open questions are all there
  rather than here.
- **The share row prints its figures twice for one status — PROMOTED, 2026-11-14.** It is
  `prd/30` (deleted — see the citation key) and **plan 44** now, and it has since landed. Everything this
  entry used to say is in that file, corrected: it is a **contradiction** rather than a repetition
  (the two lines use two different counting rules and disagree on any show watched out of order),
  the fix direction is the **opposite** of what this entry prescribed (the wide Detail hero settled
  the identical case in plan 28 step 9 by dropping the *label* to the kind), the `DESIGN.md`
  entanglement **does not arise** under that branch, and it closes `prd/27`'s measured truncation
  instead of being blocked by it. Seven open questions, each with a recommendation.
- **A dropped show should take more than one reason — PROMOTED, 2026-11-14.** It is
  `prd/26-many-drop-reasons.md` and **plan 40** now, and it has since landed; the eleven
  consumers, the storage decision (and the false claim this entry used to make about it), the
  `add_series` hazard and the seven open questions are all there rather than here.
- **Arc tracking covers one show, and three more have the same shape — PROMOTED, 2026-11-14.** It is
  `prd/28-more-arc-tracked-shows.md` and **plan 42** now, whose own heading carries the state; the four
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
  `prd/17-font-payload.md`, written 2026-11-09; its own heading carries the state**, together with D2 below, since they are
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
  **And a third value would widen the `kind` collision, which is the dependency plan 53 named from
  its own side (`prd/39` step 4).** Both declarations spell the entry kind's two values out —
  `GLOSSARY.md`'s header and `docs/agents/domain.md`'s pair list each name `'TV_SEASON' | 'MOVIE'`
  — and `__tests__/kindDeclaration.test.ts` asserts the check constraint's text, so a third kind
  is a documentation edit and a test edit as well as the nine-file count `prd/40` q1 declined it
  on.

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
- **NONE of the five issue-tracker skills `docs/agents/issue-tracker.md` is written for is
  installed — this entry said "three of the five" in its own heading while its own body said
  "none of the five", and the body is the one that is right. Re-measured against the installed set
  2026-12-14 (round forty-eight): zero of the five.** `to-spec`, `to-tickets`, `implement-spec`,
  `wayfinder` and `triage` are the consumers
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
- ~~**`design_review.md` holds four citations to sections that moved**~~ — **RESOLVED 2026-11-27 BY DELETION.** Was: three to `CLAUDE.md` §9 and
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
- **§3(c) — now `prd/15-server-side-storage.md` and plan 31, written 2026-11-08; its own heading carries the state.** The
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
    prerequisite to sending the §4(b) notice per that decision. ⚠️ **The next sentence is HISTORY,
    and it read as present tense until 2026-12-14** — it says the app has no report surface, two
    sentences after saying plan 32 built one, and it is false today: `src/domain/contact.ts` exists
    and the address is rendered at `app/onboarding/account.tsx` and `app/onboarding/privacy.tsx`.
    **As it stood on 2026-11-08, before plan 32:** the app had none — confirmed in code, not merely
    unrecorded: no `mailto:`, no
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
      `prd/35-an-age-and-a-version.md` and **plan 49**, whose own heading carries the state, taken as one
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
    34 / `prd/18-consent-before-signup.md`, written 2026-11-09; its own heading carries the state.** The clause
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
  **`PLAN.md` ITSELF WAS CORRECTED 2026-12-15** by the twelfth non-code sitting — six stale claims,
  including the Suggested order that had been sending readers to the already-fixed finding #2 for
  sixteen days while the entry below recorded it as fixed. The backlog's *findings* were not
  re-measured wholesale and are still this entry's subject; what changed is that the document no
  longer contradicts this register.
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
- ~~**An account that linked MAL before 2026-10-14 and never signs in through MAL again has no
  `mal_username`**~~ — **OBSOLETE, retired 2026-11-29. STRUCK HERE 2026-12-20 BY PLAN 89, which is
  the only thing this repair adds: the entry was already struck further down this register, under
  the same opening words, and live here.** The reason is on that copy and is not restated: plan 31
  step 4 removed the field outright, so every account now reads "Welcome back", and **the backfill
  this entry used to offer cannot be written without re-adding the §3(c) exposure guardrail #6
  records removing.** Struck rather than deleted, for that copy's reason.
  ⚠️ **This pair is what prd/89 was written about, and it is the one defect with teeth:** a round
  reading in file order met a candidate guardrail #6 forbids **184 lines before the strike that
  kills it** (187 when the PRD measured it on 2026-12-16; the gap moves with every insert, which is
  why nothing here is anchored on a line number). It is also the shape the TENTH non-code sitting
  found and fixed for `api_cache` — both copies struck — and did not notice a second time.
- **`MAX_RECOMMENDATIONS` is a ceiling the list only reaches with a large enough library.** Step 8
  made the slice count real rows, but the pool is supply-limited: candidates come from one
  `anime/{rootMalId}?fields=recommendations` call per watched series, so a small library cannot
  fill 60 no matter what the budget is. Growing supply (second-degree recommendations, or every
  entry rather than each series' root) is a real option and its own piece of work.
  **Now plan 37 / `prd/21` (deleted — see the citation key), written 2026-11-10 by round twelve of the
  asking, unsigned — and step 3 is CLOSED AS ABANDONED (2026-11-23), so this is spent work and not a
  pickable candidate** — and the reading corrected the sentence above in the way that matters. "Every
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
  and it has since landed. Everything this entry said is in that file, and the two things it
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
- ~~**`mal-discover` is the only public MAL proxy that validates nothing**~~ — **BUILT 2026-11-29.
  Plan 60's steps 1, 2, 4 and 5 landed in one sitting and the entry is retired; three user checks
  (`BC`, `BD`, `BE`) are what is left of it.** Taken 2026-11-19 as
  `prd/46-the-path-the-caller-writes.md`, round thirty's pick. **Four of the entry's claims were re-measured and three of them changed something**: the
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
- ~~**The two sibling proxies' `typeof id` check is looser than it reads**~~ — **FIXED, and this
  entry is resolved. Measured 2026-11-29 while building plan 60:** `mal-anime-detail`:50 and
  `mal-recommendations`:56 both now read `!Number.isInteger(id) || id <= 0`, with a comment giving
  the cache-key reason as well as the `NaN`/`Infinity` one. **Plan 61 step 4 is what did it** — it
  was the next plan to touch those two files, which is exactly where this entry said the fix
  belonged. Left in place, struck through, because the entry below it cites the same reading.
  Original wording: brought by round thirty, deliberately left out of plan 60. `mal-anime-detail`:16 and `mal-recommendations`:31 both reject
  on `typeof id !== 'number'`, which **admits `NaN` and `Infinity`**: both reach MAL as the literal
  paths `anime/NaN` and `anime/Infinity`. `mal-import`:135 already does it properly
  (`typeof id === 'number' && Number.isFinite(id)`, capped at 100). A one-line fix in each file, and
  **out of plan 60 on purpose** — folding it in would make a one-function plan a four-function one.
  Cheap enough that it belongs in whichever plan next touches those two files rather than as a PRD of
  its own. **A fix, not a candidate** (`CLAUDE.md`: a fix needs no PRD).
- ~~**`api_cache` rows can be overwritten with arbitrary values by any signed-in account — found by
  round thirty, NOT folded into plan 60, and this one IS a candidate.**~~ — **TAKEN AND SHIPPED as
  `prd/47` / plan 61, 2026-11-26. STRUCK HERE 2026-12-14 (round forty-eight), because this register
  still read it as live while the banner's own round-thirty-six pool had carried the struck,
  corrected copy since 2026-11-20** — the same entry, in the same file, in two states. **A future
  round sweeping this section would have designed from the wrong one**, which is the whole hazard
  "re-measure an owed entry before carrying it" exists for.
  **What shipped, and it is not what this entry prescribed.**
  `20261126000000_api_cache_write_provenance.sql` replaced both `with check (true)` policies with
  **key-scoped** ones (`key ~ '^(browse|resolve):'`, on `using` as well as `with check`, so a
  `detail:` row cannot be rewritten *as* a `browse:` key by the longer route), and plan 61 steps 2-4
  moved the `detail:`/`recs:` write-back into the Edge Functions that hold the MAL credential. Both
  were applied and deployed together on 2026-12-06 — the push and the deploy are a pair, and the
  banner says why.
  **Three of this entry's claims were false, and they are kept rather than deleted because each is
  the reasoning a session would repeat.** (1) *"The only honest fixes are Postgres-side"* — **no
  Postgres-side mechanism can validate provenance at all**: a constraint sees one row's `key` and
  `json` and cannot tell a response MAL served from one a client invented, so the strongest
  Postgres-only guard (bind `json->>'id'` to the key's id) is satisfied completely by a fabricated
  row with the right id and a wrong everything-else. The fix had to be *authorship*. (2) *"It shares
  nothing with plan 60"* — the two sibling proxies' loose `typeof id` check rode in on plan 61 step
  4 precisely because that step touched those two files. (3) The suspect comment was **right to be
  suspect and is already corrected**: a Supabase anonymous sign-in carries `role=authenticated` with
  `is_anonymous: true`, so a guest's writes land like anyone else's, and
  `20260812000000`:60-76 now says so in place (DDL untouched, that file being applied everywhere).
  **Its key example had drifted too** — `browse:v2:…`, where `BROWSE_CACHE_VERSION` is and was `v1`.
  **What is left is a RESIDUAL, not a candidate, and it is recorded where the grant is rather than
  here:** a client may still write `browse:` and `resolve:` rows for everyone, so a poisoned
  `browse:` row shows wrong tiles in Discover and a poisoned `resolve:` row mismaps one title. That
  is accepted, bounded and deliberate — `resolve:` is client-derived by a convention decision
  already taken (`CLAUDE.md`: Edge Functions are MAL proxies, never a second home for domain logic),
  and `browse:` was scoped out because poisoning it reaches one screen rather than *stored* state.
  **Read `20261126000000`'s header before widening those policies**; it is written for exactly that
  reader.
- ✅ **CLOSED 2026-12-20 — BUILT. `user_library_meta.last_sync_at` is written in two places and read
  in none — found by round forty-three, 2026-11-29, deliberately NOT folded into plan 76, promoted
  2026-12-14 after a re-measure that held.** It is `prd/86-the-timestamp-nobody-reads.md` and
  **plan 86**, round forty-eight's pick, and it has since been signed off and built; its heading
  carries the state, per the legend above.
  **Three things a later round needs from here rather than from the PRD.**
  **First, the answer was (b) — the column stays, written on purpose and read by nothing on
  purpose**, the `privacy_notice_accepted_at` precedent on this same table. So "written and never
  read" is now twice-decided here and is **not** by itself a defect to sweep; a future round finding
  a third such column should expect to argue, not assume.
  **Second, the real defect was the NEAR-SYNONYM, not the dangling write, and it is demonstrated
  rather than hypothetical.** `mal_accounts.last_swept_at` (plan 81) means "when the sweep last ran"
  and is *ordered by* in `mal-monthly-sync` to choose each run's work list; this one means "when the
  user last pressed a button". **Plan 76 step 1 then shipped `malLinkLoss.ts` one letter from an
  existing `malLinkLost.test.ts` and was renamed rather than committed — caught only because this
  PRD had been read the day before.** Both write sites and `SPECS.md` now name the other column by
  path.
  **Third, `prd/52` q1 (has the cron ever fired) survives for a DIFFERENT reason than this entry
  used to give.** It is no longer "nothing writes it" — the fact is recorded; the obstacle is that
  reading it needs the SQL editor nobody here has.
  **No check**: `CE` was claimed by this PRD on 2026-12-14 and is **spent as a claim with no body
  ever written**, the `BN` precedent exactly — not returned to the pool, since `CF` and `CG` were
  claimed after it. `CH` is still the next free letter.
- **`user_library_meta.updated_at` is `not null default now()` and read by nothing — RECORDED
  2026-12-20 by plan 86 q6, EXPLICITLY UNMEASURED.** The column exists
  (`20260812000000_direct_postgres.sql`:115) and no code in `src/` or `app/` selects it, which is as
  far as this line goes. **It is deliberately not plan 86's subject**: folding a second column into a
  one-column plan is how a plan becomes a schema audit, the standing lesson, and plan 88 is the
  demonstration that a second dead column deserves its own measurement rather than a ride on the
  first. **Whoever takes it must measure it from scratch** — in particular whether Postgres or
  PostgREST maintains it, which nobody has checked, and which would make "unread by our code"
  the wrong question.
  **PROMOTED 2026-12-14 — it is `prd/86-the-timestamp-nobody-reads.md` and plan 86 now, round
  forty-eight's pick. Read the PRD's findings beside this entry, not instead of it: three of its
  clauses did not survive measurement, and they are corrected above rather than deleted.**
- **`series.drop_reason` is a column nothing writes, nothing reads, and a migration promised to drop
  — found 2026-12-15 by the twelfth non-code sitting, PROMOTED the same day.** It is
  `prd/88-the-column-kept-for-a-reader-that-never-existed.md` and plan 88 now, round fifty's pick.
  Plan 40 replaced it with `drop_reasons jsonb` on 2026-11-25, backfilled every value forward, and
  left the old column in place **on a premise that is false twice over**
  (`20261125000000`:67-69): *"dropped in a later migration once the deployed web build has moved,
  which is a month behind and still reads it"* — **no code in the repo reads the singular column**,
  and **there is no deployed web build**, the Render site being the one item still owed from Phase
  12. The later migration was never written and nothing tracked it. **The promise has a second home
  in `__tests__/dropReason.test.ts`:7-8**, a test whose conclusion is right and whose premise is the
  false one. Meanwhile `SPECS.md`:47 and :90 still name the dead column as the live field, so the
  data-model authority tells a session to write it. **Read the PRD beside this entry, not instead of
  it**, and note what this entry does NOT claim: nothing is broken for a user, and declining is a
  live answer.
  **✅ CLOSED 2026-12-19 — SIGNED OFF q1 (a) AND ALL FOUR STEPS BUILT. The column is dropped, the
  promise is discharged in all THREE of its places, and `SPECS.md` names the live field.** The
  entry's own count of two homes was one short: `src/domain/dropReason.ts`:36-40 repeated the same
  promise and was corrected with the other two. What is left is check `CG`, which needs the
  migration pushed — the sixth pending on the remote.
- **Phase 13's finding 2 is ALREADY FIXED, and the entry above should not be read as live —
  measured 2026-11-29 by round forty-three.** `PLAN.md`:154-163 calls `useCatchUp` "unmemoized
  and the root cause of a bug already documented in-repo", and names it as the one finding to
  fix first because it has "an actual observed bug behind it". `RecommendationRepository.ts`:100
  now reads `useMemo(() => getCatchUpEntries(series), [series])`, with a comment that describes
  the **fix** rather than the bug and cites the same structural-sharing rule the backlog
  prescribes. **So Phase 13's own suggested order is spent**, and a round picking that candidate
  starts from finding 1, which IS live and was re-measured the same day: **zero `React.memo`
  anywhere in `app/` or `src/`**, against **13 inline `renderItem` closures** (12 when that
  sentence was written; re-measured 2026-12-14 and the zero still holds). Finding 3
  (`SquareCheckbox` building its style inline) is live too; finding 5's `elevation` bullet is
  mostly paid, plan 28 step 2 having moved it into `Palette`/`depth()` with only
  `app/(tabs)/_layout.tsx`:46 and `AppSearchbar.tsx`:71 left as raw literals.
- ~~**An account that linked MAL before 2026-10-14 and never signs in through MAL again has no
  `mal_username`**~~ — **OBSOLETE, retired 2026-11-29 by round forty-three.** The entry said such
  an account's sidebar "reads 'Welcome back' rather than a name" and was "worth a backfill
  function only if such an account turns out to exist". **Plan 31 step 4 removed the field
  outright** on 2026-11-08 — MAL's `name` is no longer requested, and `mal_username` is written
  `null` on every sign-in and link — so *every* account now reads "Welcome back", the case the
  entry singles out is no longer a case, and **the backfill it contemplates cannot be written
  without re-adding the §3(c) exposure guardrail #6 records removing.** Not a defect and not a
  candidate. Struck rather than deleted, because "the sidebar greeting falls back to 'Welcome
  back'" is cited from guardrail #6 and a reader arriving from there needs to find this.
- ✅ **CLOSED 2026-12-20 — BUILT. This file records a plan's state in two places and nothing makes
  them agree — PROMOTED, 2026-12-16, and the register it is about is this one.** It is
  `prd/89-the-fact-that-lives-in-two-places.md` and **plan 89** now, round fifty-one's pick, and it
  has since been signed off and built entire; its heading carries the state, per the legend above.
  **Three things a later round needs from here rather than from the PRD.**
  **First, this entry was itself a specimen of the defect, and that is why its old text is gone
  rather than struck.** It asserted *"Four measured disagreements"* and a *"false-positive rate"* of
  *"7 flagged, only 2 are real, so the obvious test is red on arrival against five healthy bullets"*
  — under the words *"what a later round needs from here rather than from the PRD"*. **The PRD
  retracted that rate in its own ⚠️ block and this entry was not corrected with it**, so for four
  days the register handed a later round the exact number the PRD existed to overturn. The real
  figures are **twelve disagreements** and **6/8 on the first pass's own flags**.
  **Second, the fix is a test, in two arms, and the second arm is the one with teeth.** Arm 1
  compares a register claim against a plan's state, reading the **state clause** of a heading rather
  than grepping the whole heading — the distinction the weak first pass missed. Arm 2 compares an
  entry with its own duplicate, which is where defect 1 lived: no claim about any plan is wrong in a
  duplicated entry, so arm 1 is blind to it.
  **Third, absence was the evidence.** `prd/89`'s edge case 6 told the detector to score a
  headingless plan as *"unknown, not a failure"*; every such plan — 40, 44, 45 — had **landed**. Ask
  why evidence is missing before deciding it means nothing. **No letter**: the subject is one
  document and every gate was mechanical, so `CH` stays free.
- **The rule for reading a deleted PRD names the mechanism the tree does not use — PROMOTED,
  2026-12-19, and the entry is written AFTER the figure it was going to rest on collapsed.** It is
  `prd/90-the-pointer-the-rule-does-not-name.md` and **plan 90** now, round fifty-two's pick,
  and it has since finished. **The measurement, in the order it has to be read:** `CLAUDE.md` says a `prd/N`
  citation whose file is gone *"resolves through `build_plan.md`'s 'Deleted PRDs'"*; **18 PRDs have
  been deleted, six have a key row, two more are cited nowhere (so the denominator is 16), and 50
  citations across 42 files name ten with no row.** ⚠️ **That figure is correct and it is NOT the
  defect** — **49 of the 50 carry an inline `git show <sha>:prd/N-name.md` pointer in the same file**,
  47 within 12 lines, under a convention older than the key and superseded by it only going forward.
  **So one citation resolves nowhere, not fifty**: `__tests__/sharedLibraryMapping.test.ts`:350's
  bare `prd/53` (`git show d7f4397:prd/53-the-keys-that-deny-the-filters.md`).
  **Three things a later round needs from here rather than from the PRD.** **The nine inline pointers
  were verified by CONTENT, not by resolving** — five of the nine name a commit that is not the
  parent of the deletion and are still right, so an audit that regenerates shas would "fix" five
  correct pointers. **The survivor survived by regex shape, not by inattention**: `af0cb4f` is the
  sweep for this, its message names `prd/53`, and its grep matches `prd/<n>-<name>.md` — which a bare
  number cannot be; **`specsPointers.test.ts` is blind the same way**, its `PATH_CITATION` opening
  `(?:src|app|supabase|__tests__)/`. And **its `DELETION_MARKER` exemption would pass the one real
  defect**, because a word is not a route. **No letter**: two documents and one comment, every gate
  mechanical.

- **The Render static site IS connected and DOES auto-deploy from `origin/master` — both proven
  2026-12-28, by watching it.** A push of 329 commits was followed by a rebuild with no dashboard
  action: the served bundle changed from `entry-22d41a11…` to `entry-e864269a…` about four minutes
  after the push, and the new one asks for `drop_reasons` where the old asked for the dropped
  `drop_reason`. **So the Phase 12 item below is satisfied for "connected" and the open half is
  narrower than it reads.** ⚠️ **What the same incident proves about the deploy, and it is the thing
  worth carrying:** the site had been serving a bundle built from **2026-11-15** for six weeks, so
  auto-deploy being on means *nothing* while nothing is pushed — the bundle tracks `origin/master`,
  not this tree, and the gap between them is invisible from inside the repo. The fifteenth standing
  lesson is what that cost.

- **One Supabase-side item from Phase 12 is still unverified**: the Render static site connected.
  Settled 2026-10-11: anonymous sign-ins are enabled, and `20260812000000_direct_postgres.sql` is
  applied on the remote with the CLI's migration history repaired to match. A stale throwaway user
  `178e75f9…` is still in `auth.users` and can only be cleared from the dashboard — its session is
  gone, so nothing can sign into it from the app. That orphan has a cause rather than being a
  one-off, and plan 5's guest-exit item is what stops the app minting more of them. Never `db push` a migration here expecting a
  no-op: `create policy` and `cron.schedule` are not idempotent.

- **A failed library read strands you on a screen with no way off it — raised by the user
  2026-12-28, while living through exactly that.** `src/domain/libraryReadFailure.ts`'s rule 3, *an
  error with nothing to paint*, yields `REPORT_FAILURE`, and what the gates render for it is
  "Couldn't load your library." and **a Retry and nothing else**. Rule 2, the expired session, is the
  only verdict carrying a route out — its own header says *"Two of the four gates offer 'Go to
  Account' off the back of it — the only route out"*. **So the escape hatch exists for the failure a
  user could wait out, and is missing for the one they cannot**: on 2026-12-28 the cause was
  server-side and six weeks old, so every Retry failed identically and there was no sign-out, no
  Account, no way back to a working screen. **What is wanted: a sign-out, or a route to a screen
  that works, on the `REPORT_FAILURE` branch.**
  ⚠️ **Not a one-liner, which is why this is an entry and not a fix.** Four screens gate on this
  verdict and the branch is shared between them, so the route has to read sensibly for a transient
  blip *and* for a permanent server-side break — and an offer to sign out, shown during a thirty-
  second network wobble, is its own defect. **Needs a PRD**: scope it against those four gates and
  settle whether the route is sign-out, the Account screen, or both. **No letter claimed.**

- **The notice's title says nothing about what it is, and its text scrolls the whole page — raised
  by the user 2026-12-28.** Two asks about `app/onboarding/privacy.tsx`, one of copy and one of
  layout. They are one entry because they land in the same file and in the same sitting, not because
  either depends on the other.
  - **The title.** The in-page heading is *"Your data"*; the user wants one that names the thing,
    **"privacy agreement" offered as the example and not as the decision**. ⚠️ **This screen already
    answers to four names**: the Account screen's button reads *"What this app stores"*
    (`app/onboarding/account.tsx`, the `dataSection` button), `app/_layout.tsx`'s `Stack.Screen` for
    `onboarding/privacy` sets `title: 'Your data'`, the in-page `headlineSmall` repeats *"Your
    data"*, and the notice's own first section heading is *"What this app stores"* again. So this is
    a rename across four surfaces, and deciding which of the four should agree is most of the work.
  - ⚠️ **One of those four is pinned to the consent version, and that is the part that is not
    free.** `__tests__/privacyNoticeVersion.test.ts`'s `noticeCopy()` strips comments and then
    extracts the body of **every** `<Text>` and `<Button>` on the screen — **the heading included**
    — so editing it moves the digest, and that file asserts the pairing both ways: the copy cannot
    move without `CURRENT_PRIVACY_NOTICE_VERSION` and the number cannot move without the copy.
    Bumping to 2 **re-gates every account and every device** through the notice
    (`src/domain/consentGate.ts`'s doc on the constant). Leaving it at 1 means re-recording the
    digest row for version 1, which the test's own `NOTICE_DIGESTS` doc says never to do (*"Add a
    row, never edit one"*). **So a heading rename forces a §14 materiality judgement that
    `CLAUDE.md` puts on the user, not on a session.** The header title in `app/_layout.tsx` and the
    Account button are **outside** the extraction and rename freely — only the in-page heading is
    caught.
    ⚠️ **And do not reuse plan 49 step 7's precedent without re-reading its premise.** That step
    rewrote the notice under an unchanged 1 deliberately, and the constant's doc gives the reason as
    *"no record anywhere names version 1 … the column is in a pending migration"*. `CHECKS.md`'s
    deployed-state block, **read 2026-12-28**, records 32 of 32 migrations applied with none pending
    — so the premise that licensed re-recording row 1 is the thing to check first, not the
    conclusion to carry.
  - **The scroll box.** Today the screen is a single `ScrollView`: the arrival mark, the heading,
    **670 words across 23 text blocks under 8 section headings (3,717 characters, measured
    2026-12-28)**, the Accept button and the MAL attribution all scroll as one page. Pre-session —
    where this is the app's *first* screen — that puts the only control on it below ~3,700
    characters of policy. **What is wanted: the notice body in its own scrolling box, with the
    heading above it and the button below, neither of them scrolling.**
  - ⚠️ **Not a one-liner either.** The outer `ScrollView` has to become a flexing `View` first — a
    nested scroller on the same axis is the hazard, not the design — and the box must flex rather
    than take a fixed height, or a short viewport leaves it a few lines tall, which is the class of
    the tab-bar-clipping entry above. The screen is `maxWidth: layout.onboardingColumn` centred and
    has three branches, only one of which draws the arrival block. ✅ **Nothing pins its structure**:
    `consentBeforeSignup`, `markRadius`, `contact` and `writeFailuresReported` all read this file,
    for the two consent writes, the `size={64}` mark, the address and the error path respectively —
    **none for its `ScrollView`** — so the layout half carries no test breakage.
  **Needs a PRD**, and the materiality call is its step-0 gate: a session that renames the heading
  on its own judgement has decided a §14 question. **No letter claimed.**

- **The import's progress bar counts toward a total that keeps rising, so the user watches a bar
  that never fills — raised by the user 2026-12-28, at `Reading season and movie details
  (1309/1458)`.** ⚠️ **Read this first: it is a request to REVERSE A RECORDED DECISION, not a bug
  report.** `fetchDetailClosure` in `src/repositories/ImportRepository.ts` carries a comment saying
  exactly this behaviour is intended — *"`total` grows as each pass discovers more related ids, so
  the bar can move backwards slightly … That's honest … and preferable to a bar that sits at 100%
  while work continues."* **The user's report is that honest and legible are not the same thing**,
  and a PRD here has to overturn that sentence rather than fix around it.
  - **The mechanism, measured 2026-12-28.** `total` starts at `seedIds.length` — the user's own MAL
    list, the one figure that *is* known — and `queue.length` is added to it at the end of every
    closure pass, of which there are up to six (`for (let pass = 0; pass <= MAX_CLOSURE_PASSES`,
    with `MAX_CLOSURE_PASSES = 5`). `completed` rises by `DETAIL_BATCH_SIZE = 25` per round trip,
    so at 1,458 ids the run is ~59 round trips. **The denominator is therefore true for pass 1 and a
    lower bound for every pass after it**, and the fraction jumps backwards at each pass boundary.
  - **Two screens show it, and only two.** `app/onboarding/import.tsx` (*"Reading season and movie
    details"*) and `app/onboarding/new-shows.tsx` (*"Fetching season/movie details"*), which share
    this one closure. ✅ **Discover's and Recommendations' own `(x/y)` messages are NOT in scope** —
    checked rather than assumed: `src/repositories/DiscoverRepository.ts` reports
    `total: nodes.length`, a fixed denominator, and `app/(tabs)/recommend.tsx`'s three messages come
    off a different progress type. **Do not let this widen into every progress string in the app.**
  - ⚠️ **The estimate is the hard half, and the arithmetic says why.** An ETA needs a denominator and
    a rate, and this run has neither reliably. The denominator is unknown by construction. The rate
    swings by orders of magnitude *within one run*, because the detail path is cache-first against a
    30-day TTL (`supabase/functions/_shared/apiCache.ts`): a fully warm batch returns in
    milliseconds, while a cold one costs up to `MAL_REQUEST_TIMEOUT_MS = 20_000` per wave at
    `DETAIL_CONCURRENCY = 10`, which is how `supabase/functions/_shared/importBudget.ts` derives its
    130,000 ms worst case for 50 ids. **So an ETA read off the last batch's throughput will be wrong
    most of the time**, and this repo already has the rule for that case in the privacy notice's own
    reasoning: *a missed promise is worse than an unmade one*. **What the PRD must choose between is
    at least: a derived forecast (discovery ratio from completed passes × observed rate), elapsed
    time and a throughput line with no total at all, or an indeterminate bar plus a count** — and it
    should say plainly which of the three it is buying.
  - **What the fix costs in code, measured.** `src/components/GradientProgressBar.tsx` takes
    `progress: number` and nothing else — **no indeterminate mode** — but `StatusView` in
    `import.tsx` already renders an `ActivityIndicator` whenever `progressFraction` is `undefined`,
    so the "total not known yet" rendering **exists today and costs nothing to reach**. ⚠️ **There
    is no duration formatter anywhere in `app/` or `src/`** (the same measurement plan 49 made for
    dates), and `src/domain/emptyReason.ts` records a deliberate refusal of `Intl` for user-facing
    strings — so *"about 2 minutes left"* is a new formatter, and `src/domain/` is where it belongs
    if it is pure. ⚠️ **And the `FETCHING_DETAILS` branch literal is a test boundary**:
    `__tests__/untrackedListEntries.test.ts` slices `import.tsx` up to
    `"if (state.kind === 'FETCHING_DETAILS')"`, so moving or renaming that branch moves another
    suite's window.
  **Needs a PRD**: it reverses a decision recorded in a comment, it chooses between three estimate
  shapes with different honesty costs, and it touches two screens plus a new pure formatter. **No
  letter claimed.**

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
  times. **The one thing it left owed is PAID OFF, 2026-12-02, and it never needed the entry it was
  promised.** `favicon.png`, the third 4.28 MB copy, was to get its own "What is still owed" line
  with the 14,510-byte figure the day plan 47 step 5 was ticked (`prd/33` q6, answered
  2026-11-17). Instead **plan 57 step 2 deleted it outright** — `prd/43` q4 took the same
  subject on its own terms, `app.json`'s `web.favicon` now points at `assets/icon.png`, and the
  14,510-byte `.ico` was re-measured before and after and is byte-identical. So the deferral is
  spent rather than carried, and plan 47 step 5 no longer owes it anything. **`CHECKS.md`:213
  still names this as one of the four decisions the compression sweep kept on purpose; it is now
  kept as history, not as an instruction.**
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

*(The ten below were compressed 2026-11-27, out of 1,196 lines of plan section. Each was BUILT
ENTIRE with only checks outstanding, and an open check lives in `CHECKS.md`, never here. What each
one found and decided is in `git log` and in the code's comments; the sections themselves are at
`git show fbd945d:build_plan.md`.)*

- **Plan 44 — The share row printed its figures twice, in two different numbers** · built entire,
  step 2 on 2026-11-25 and step 3 on 2026-11-26. A part-way row's status line now reads "Part-way
  through" with no digits, the figures staying under the meter. Its net is
  `__tests__/shareRowFigures.test.ts` (nine tests, seven killed mutants). **Check `AQ` open** — the
  same page and widths as `AR`, so the two go together. PRD deleted: see the citation key.
- **Plan 45 — The taste profile said "you have met this", not "you like this"** · built entire
  2026-11-26, steps 2 and 3. `rankCandidates` now drops a taste axis that scores every candidate
  alike, not only one with no data. **Check `AS` open, and it has an ordering trap**: its "before"
  must be read off the installed app before a rebuild, because the old ranking exists nowhere else.
  PRD deleted: see the citation key.
- **Plan 69 — The cover from the entry before** · built entire 2026-11-26, steps 1–3; step 4 *is*
  its check. The entry popup's held preview now carries the `malId` it was fetched for, so last
  season's cover and summary cannot be drawn under this season's title. **Check `AT` open, and it
  is hard to see** — Paper animates the dialog in over the stale frame, so the unit tests are the
  stronger evidence. PRD deleted: see the citation key.
- **Plan 70 — The props that stop at the allowlist** · built entire 2026-11-26, steps 1–7 in one
  sitting, step 0 having landed 2026-11-23 — and **step 0's gate FIRED**:
  `docs/research/aria-state-attributes.md` corrected or qualified six of the nine ARIA claims, which
  re-opened two questions and restated two rules before any code. **Check `AB` open.** ~~PRD held
  back from deletion: `prd/59` tells its builder to read finding 5's role/attribute table first.~~
  **PRD DELETED 2026-12-20: see the citation key.** That reason went when plan 73 finished and `prd/59`
  was deleted with it. **`AB` being open is not itself a reason to keep a PRD** — the check is written
  out in `CHECKS.md` and does not send its reader to the PRD.
- **Plan 71 — The failure that reads as an absence** · built entire 2026-11-26, steps 1–6 in one
  sitting. A load failure now renders as a failure rather than as empty space. **Check `AC` open.**
  PRD deleted: see the citation key.
- **Plan 61 — The cache anyone can write** · built entire 2026-11-26, all six steps. `detail:` and
  `recs:` became service_role-only (`20261126000000`), `_shared/apiCache.ts` went key-space-agnostic,
  freshness became expressible through four signatures, the two proxies went cache-first with an
  awaited write-back, and the client's write-back for those key spaces was deleted rather than
  flagged. Step 6 is `__tests__/apiCacheClientWrites.test.ts`, a one-entry allowlist. **Checks `AX`
  and `AZ` open**, independent of each other. PRD deleted: see the citation key.
- **Plan 62 — The rows the sweep does not name** · built entire 2026-11-27, all three steps, deploy
  included (`delete-account` ACTIVE at version 5). `mal_oauth_sessions` and `mal_session_handoffs`
  joined `OWNED_TABLES`, `prune-oauth-transients` bounds their lifetime, and
  `__tests__/accountOwnedTables.test.ts` derives the list from the migrations. **Check `BB` open —
  the migration push, folded into `AX`.** PRD deleted: see the citation key.
- **Plan 63 — The season that cannot be written** · all four steps built 2026-11-24, closed
  2026-11-25. All four checks reported; `AD`/`AE`/`AG` passed and `AF` passed on measurement 1 only
  — **no write failure was ever induced, so its isolation paths stay unexercised in the wild.**
- **Plan 64 — The sweep that cannot say it failed** · all three steps built, 1 and 2 on 2026-11-24
  and 3 on 2026-11-25. `src/domain/syncResult.ts` holds the failure vocabulary and the sentence;
  with nothing failed the wording is byte-identical to what the button always said. **Checks `AI`
  and `AL` open — `AI` needs the dashboard and asks the user to break `MAL_CLIENT_ID` on purpose,
  restoring it afterwards as part of the check.** PRD deleted: see the citation key.
- **Plan 65 — The poll the design comment denies** · built 2026-11-26, its one step. The
  unconditional 60-second invalidation is gone; the backstop now fires on known gaps — once per
  re-entry into `SUBSCRIBED`, and a 60 s poll only while the channel is not subscribed. A
  `channelGeneration` counter guards a hazard the sign-off did not name: `removeChannel` fires the
  outgoing channel's `CLOSED` after the next channel is installed. **Check `AW` open — it needs the
  user's dev server, so ask.** PRD deleted: see the citation key.

# The plans with work left

**Count the `# Plan` headings below rather than editing a number into this sentence** — a standing
rule here and on the check gate, because every count this preamble ever stated had gone stale within
a day. **Every ordering constraint is stated in the heading of the plan it binds** — plan 41 after
44, plans 64 and 66 after 63, plan 71 after 69, and plan 3 last of all whatever else happens — so
nothing here repeats them. **A plan whose last check has cleared is compressed into "The finished
plans" above the same day**, with its date and its PRD's provenance; what it found and decided stays
in `git log`, in its PRD while that PRD lives, and in the code's comments.

# Plan 101 — The grid that stops at 708px · ✅ **SIGNED OFF 2026-12-28, THE DAY IT WAS WRITTEN, ALL SEVEN QUESTIONS AS RECOMMENDED** — `prd/101-the-grid-that-stops-at-708px.md`. **Its q1 step-0 gate WAS put ALONE, in a call of its own**, with the three shapes drawn side by side and each one's cost inside its own option, so **(b) was declined with its cheapness visible and (c) with its lost virtualization visible** — the half a blanket sign-off cannot evidence, and written here because plan 100's heading is the counter-example. q1 (a) the same card as For you, which is §2.6's **shape 4** — `FlatList`, `onEndReached` and virtualization all kept, `numColumns` derived, For you's extracted card as `renderItem`; q2 (a) **For you's 178/16 kept and `DESIGN.md`:260 corrected** to name both widths and which grid wears each; q3 (a) `src/components/WebPosterCard.tsx`, exporting the card and its two constants; q4 (a) **`PosterTile` survives, serving the horizontal section rows alone**, and its header is rewritten to say so; q5 (a) the shared card gains an optional `badge` drawn over the cover, with the `aria-hidden` and label-join that `announcedControls.test.ts` asserts as one decision; q6 (a) **two arms in a new `__tests__/discoverGrid.test.ts`** — no numeric `numColumns` literal, and each grid's `key` derived from the same expression as its count; and q7 (a) **`CK` IS SPENT**, claimed in `CHECKS.md` as the fortieth trail entry and **given its body 2026-12-28**, once all seven steps had landed. ✅ **ALL SEVEN STEPS ARE BUILT, 2026-12-28, AND THIS PLAN IS DOWN TO `CK` — the check the user runs.** Steps 1-6 landed in one sitting (`86a792b`, `1a67929`, `e07d7e1`, `5d5a4cb`, `6c34575`, `9a0178d`), and **step 7 was SPLIT ACROSS TWO SITTINGS**: `27ee94f` took the half that needs no shared file — this file's PRD status line — and the two shared-file halves waited, `build_plan.md` and `CHECKS.md` both being held by a concurrent session for the whole of the coding sitting. That is `CLAUDE.md`'s cheapest avoidance taken deliberately (*"a step that does not need a shared file leaves it out of the commit entirely"*) rather than a step left unfinished, and `prd/101`'s own status line records it. ⚠️ **`CK`'s body carries ONE CLAUSE THE PRD'S §8 DRAFT DID NOT** — a visible gap between the cards in a row — because every drafted clause (the right-hand edge, paging, the falling count, the section rows) **is satisfied by a grid whose cards touch edge to edge**, a missing column gutter moving no edge. The gutter is drawn today, so that clause can see a regression rather than report a known defect. ⚠️ **Step 4 also repaired a SECOND defect nobody had named**: under `numColumns` a `FlatList` wraps each row in its own View, so a content-container `gap` resolves to `rowGap` alone and Discover's documented 18px horizontal gutter had **never been drawn** — without `columnWrapperStyle` the swap to `WebPosterCard`, which carries no margin, would have taken that gutter to zero. **And `3be12fa` closed two defects in this plan's own output**, one of them a comment citing a *"Borders-Not-Shadows Rule"* that does not exist in `DESIGN.md`, on record in a critique file for 75 days. **Steps 1, 6 and 7 are document and comment work, step 5 is the test arms, and steps 2-4 are the code** — so this plan is not finishable without writing code, and the sitting that signed it off wrote none. The three shapes were drawn side by side with their costs, so **(b) was declined with its cheapness visible and (c) with its virtualization loss visible** — which is what a blanket sign-off cannot show, and is written here because plan 100's heading is the counter-example. **(a) settles the shape and nothing else**: the column width is still open (q2 — For you's 178/16 against `DESIGN.md`'s 184/22), as are the card's home, `PosterTile`'s survival, the badge, the test arms and the letter. ⚠️ **Verification found a FOURTH shape the three below do not contain, and it is the PRD's recommendation** — keep the `FlatList` and derive `numColumns` (shape 1's mechanism) while rendering For you's extracted card as its `renderItem` (shape 2's card), because this heading treats "For you's card" and "For you's grid mechanism" as one choice when they are two. **Three stale document claims were also found and each is now a scope item**: `PosterTile`'s header says Recommendations uses it and Recommendations does not; `DESIGN.md`:260 specifies the wide-web grid as *"~184px column with 22px gaps"*, which is the **Library's** numbers and not For you's 178/16, so *"same layout as the for you"* and *"what the design doc says"* are two different widths; and `SPECS.md`:245 argues the rec cards exist because *"genres don't fit in a 110px column"*, which goes false for wide-web Discover the moment the column widens. **Read `prd/101` §2.6 and §2.7 before pricing anything; this heading is not the record.** **Raised by the user 2026-12-28 from a screenshot of Discover on a ~1650px window, and the target was named by them in the same breath: "the discover's grid should have the same layout as the for you".**

**The defect, measured rather than eyeballed.** `app/(tabs)/discover.tsx`'s wide-web grid takes a
constant column count — `const numColumns = isWideWeb ? 6 : 3` — and `PosterTile` is rigid, its
style being `{ width: 110, margin: 4 }` with the cover pinned at `width={110} height={156}`. So a
wide-web Discover grid is **6 × (110 + 8) = 708px**, left-aligned, at every window width above the
breakpoint. On the user's ~1650px window that leaves ~900px the cards can never reach. The tiles in
the screenshot measure 110×156, which is what confirms the arithmetic rather than a resemblance.
The clipped titles ("Even the Student Counc…", every truncated "· Fall 20…") are the same cause,
not a second defect: a 2-line title and a 1-line subtitle inside 110px.

**The file already says so**, in the comment above that constant: *"numColumns must stay a fixed
number (FlatList requirement), so this is a coarse step rather than true CSS auto-fill, but it
tracks the isWideWeb breakpoint closely enough."* It has been that way since `3f17f95`
(2026-08-12), the commit that first added wide web. **Nothing made it worse** — what changed is that
the Library grid got measured sizing and Discover did not, so the two now disagree on the same
screen.

**The target the user named.** "For you" is `app/(tabs)/recommend.tsx`: `webCardGrid` is
`{ flexDirection: 'row', flexWrap: 'wrap', gap: WEB_CARD_GAP }` — CSS wrapping, not a fixed column
count — sized by `useCappedGridWidth`, which measures an **uncapped** wrapper with `onLayout` and
caps the grid with `gridWidthForCards`. Its card is `WebRecCard` (cover, title, score, type, season,
genres) at `WEB_CARD_WIDTH = 158 + 20` and `WEB_CARD_GAP = 16`.

**THE TENSION THE PRD HAS TO SETTLE, STATED HERE SO IT IS NOT DISCOVERED IN CODE: the two layouts
are not interchangeable.** Discover's grid is a **virtualized, paging** `FlatList` —
`onEndReached` with `onEndReachedThreshold={0.5}`, and the comment beside that threshold explains
why it is not the default. For you's grid is a plain wrapping `View` with **no virtualization and no
paging**, because its list is bounded and Discover's is not. Three shapes, and the PRD picks one:

1. **Keep the FlatList; measure and derive `numColumns`** with `gridColumnsForCards`, and let
   `PosterTile` flex above the breakpoint. This is **exactly what the Library already does** —
   `app/(tabs)/index.tsx` measures its grid box with `onLayout` and feeds that function. Keeps
   paging and virtualization untouched. **Does not give the user For you's card**, so it answers the
   empty-space complaint and not the "same layout" request.
2. **Adopt `WebRecCard` and the wrapping grid wholesale.** Matches the screenshot. Costs
   virtualization and needs paging rebuilt on a scroll listener.
3. **Keep `PosterTile`, adopt only the wrapping grid and `gridWidthForCards`.** Same cost to paging
   as 2, without the richer card.

**Neither half needs new arithmetic.** `src/domain/cardGrid.ts` already exports both functions, and
its own header records why they are two rather than one with a flag: they answer different questions
— how wide a wrapping grid's box should be, versus how many columns a FlatList should be given.
Both take card width and gap **as arguments, not constants**, precisely so a second caller can pass
its own.

**One constraint that is easy to miss.** `PosterTile` has **three render sites, all in
`discover.tsx`**, and only two are grids (the main grid and the all-tracked matches grid). The
third is the **horizontal** section preview row. So a change that makes `PosterTile` itself flexible
reaches a horizontal scroller where a flexible width means something different — the tile must keep
a fixed width there, or the section rows collapse.

### Steps

1. **Write `prd/101-…` and get it signed off.** It settles the three shapes above against what the
   user actually wants, which is the richer card and not merely a wider grid. No code before it.
2. *(shape decided by the PRD)*
3. **The check the user runs:** open Discover on web at a wide window, confirm the grid fills to the
   same right-hand edge as "For you" at the same window width, then narrow the window to ~900px and
   confirm the column count falls rather than the cards clipping. Failure looks like a grid that
   still stops short, or a horizontal section row whose tiles have lost their width.

# Plan 102 — The types nobody groups, now counted · **PRD WRITTEN 2026-12-28 — `prd/102-the-types-nobody-groups-now-counted.md`. ✅ **SIGNED OFF 2026-12-28, ALL SEVEN AS RECOMMENDED** — q2 (a) `ona` is **chain-forming**, seeding a season chain and reading "Season n", so `Devilman: Crybaby` lands as a one-entry SERIES and not a `STANDALONE_MOVIE`; **q3 (a) the Deno `break` in `mal-monthly-sync` WIDENS TOO AND THE DEPLOY IS PART OF THE CHECK**, which makes this the first live plan to need one and ships plan 99's backlog with it; q4 (a) the allowlist stays a **bare `Set`** with no episode floor, a floor being the one figure here derived from neither a vendor document nor paper arithmetic and failing CLOSED on an unnumbered show; q5 (a) the notice's clause is **assembled from the admitted set** rather than typed as prose; q6 (a) a floor, the moved values and **the cross-runtime source-text arm**, the only thing that would catch §2.5 recurring; q7 (a) **one letter for both halves — `CL`, NOT the `CK` this PRD names**, `CK` having gone to plan 101 hours earlier. **SIX STEPS ARISE AND NONE IS BUILT.** ✅ ITS q1 STEP-0 GATE WAS PUT ALONE AND ANSWERED (a) THE SAME DAY: `ona` ONLY — `ova` and `special` are DEFERRED, with the deferral to be WRITTEN INTO `SPECS.md` the way `prd/40` wrote this one, so the next round inherits a reserved step rather than a silence. q2–q7 REMAIN OPEN and the plan is NOT signed off.** The four options were put with their costs in the options themselves, so **(b) — `prd/40` Q2's OWN recommendation — was declined with that provenance visible**, on edge case 7 and the never-costed volume of specials a long-running show carries. **(a) departs from `prd/40` Q2 and is recorded as a departure.** ⚠️ **The gate was answered WITHOUT the two unread titles**: §8 says to ask for them with the gate, they were asked for and were not supplied, so the answer rests on the one confirmed ONA plus the user's instruction and **§2.2's gap is still open** — it can no longer move the answer, (b) being the branch it would have supported. ⚠️ **Verification found a THIRD statement of the allowlist fact, server-side, that `prd/40` Constraint 2 does not name** — `supabase/functions/mal-monthly-sync/index.ts`'s `if (next.detail.media_type !== 'tv') break;`, whose own comment justifies the stop *in terms of* the allowlist (*"seriesGrouping.ts could not place it anyway"*) and so goes false the moment the allowlist widens. **That makes this a plan that needs an Edge Function DEPLOY**, which is not how this heading prices it. ⚠️ **And step 4's check is too broad as written**: `runAdditiveSync` applies `rejectSeriesOverlapping` after grouping, so an ONA that groups INTO an already-tracked series is grouped and then **dropped on purpose** — "Check for new shows" picks up a *standalone* ONA (which `Devilman: Crybaby` is, so the named check does pass) and never one that belongs to a show already in the library. ⚠️ **The "3" is also not three type-drops** — `untrackedReasonLine` prints a type label for a type-drop and *"MyAnimeList didn't return its details"* for a transient miss, so the type-dropped count is between 1 and 3 and **only one is confirmed**; the two unread titles were what q1 needed, were asked for with the gate and were never supplied, so **the count's remaining job is gone** — q1 chose the one type the one confirmed row establishes. **Read `prd/102` §2.2, §2.5 and §2.6; this heading is not the record.** **Raised by the user 2026-12-28 on a real number — "we should allow ona!" — after a first import on the new project named three shows it could not track, one of them `Devilman: Crybaby — ONA`.**

**THIS IS THE STEP `prd/40`'s SIGN-OFF RESERVED, NOT A REVERSAL OF IT.** That PRD's q1 was signed
off 2026-11-18 as **option 3, report only**, and the sign-off block says in terms: *"option 1 (map
by role) becomes its own step if the reported count earns it."* The reasoning recorded there is the
whole of why ONA is dropped today: *"nobody knows how many entries in their own library this
affects, the complaint has never carried a number, and this is the only option that produces one
cheaply from the real list."* **The report was then built** — `src/domain/untrackedListEntries.ts`
and `src/components/UntrackedListNotice.tsx` — and it has now produced the number it was built to
produce. So the gate is reached rather than jumped.

**WHAT WAS DECLINED IS A DIFFERENT OPTION, AND CONFLATING THE TWO IS THE ERROR THIS PARAGRAPH
EXISTS TO PREVENT.** The thing costed at *"makes the glossary's headword false, turns four numbers
into six across nine files, and needs an irreversible migration whose widened `check` **cannot be
read back from this machine**"* is **option 2, a third `EntryKind`** — a new format alongside
`TV_SEASON` and `MOVIE`. **Option 1, what the user is asking for, needs no migration and no new
vocabulary**: `ona` maps onto the existing **chain-forming** kind and `ova`/`special` onto the
**attaching** one, because `EntryKind`'s two values are **roles, not formats**. `SPECS.md` §3 states
the mapping already, and names its price: an OVA reading "Movie 2".

**The decisions the PRD re-asks, both already framed by `prd/40` and neither answered**, since q3
was recorded *"moot unless and until mapping is chosen"* and mapping was not chosen:

- **Which types.** `ona` only (the one that is a show in its own right); or `ona` + `ova` +
  `special` (the three that are shows, which is what q2 settled as the *declined list* whatever q1
  said); or all five. `music` and `unknown` were out under every answer, and `unknown` is dropped
  because it is **MAL withholding the answer**, not by oversight.
- **Which role.** ONA chain-forming (so it seeds a season chain and reads "Season n") or attaching
  (so it hangs off one and reads "Movie n").

**The edge case the count does not cover, and the strongest argument for `ona` only being too
coarse rather than too narrow.** "ONA" spans a 10-episode web series — `Devilman: Crybaby`, the
user's own case — and a 2-minute short. `GROUPABLE_MEDIA_TYPES` is a bare `Set` with no length test
and `num_episodes` is already requested on the detail call, so the PRD has to decide whether the
allowlist stays a set or acquires a predicate. **Nothing in the current design makes that choice for
it.**

**Where the change lands.** `GROUPABLE_MEDIA_TYPES` in `src/domain/seriesGrouping.ts` is one `Set`,
and `prd/40`'s Constraint 2 records that it and the two filters are **two statements of one fact** —
so a change in one place without the other is the shape of the mistake. `isGroupableMediaType`
**fails toward rejection** by design and four callers depend on that, which is the property to
preserve rather than relax. Widening the allowlist also changes three things that are not grouping:
the import's untracked notice, `discoverEmptyCause.ts`'s `NONE_GROUPABLE`, and the recommendations
candidate pool. `SPECS.md` §3's allowlist paragraph is **rewritten, not appended to**.

**What this plan does NOT reopen.** `prd/20`'s q6 — the MAL-tally pool-selection loss — was signed
off 2026-11-09 as *accept the loss*, with the refusal written in three places including a comment on
`supabase/functions/mal-recommendations/index.ts`. Widening the allowlist does not touch it, and a
session that reads "ONA is allowed now" must not conclude that the recommendations half was fixed.

### Steps

1. **State the number before anything else.** The "3" is one account's first import on one day, and
   the other two of those three have not been read. Record all three titles **with their reason
   lines** — the notice prints a media-type label for a dropped type and *"MyAnimeList didn't return
   its details"* for a transient miss, so some of the three may not be type-dropped at all.
2. **Write `prd/102-…` and get it signed off** against that number. No code before it.
3. *(steps set by the PRD)*
4. **The check the user runs:** with the widened allowlist, run "Check for new shows" from the
   Library's ⋯ menu — it seeds from every list id not already in the library, so it is exactly the
   path that picks up previously-dropped rows without a re-import. `Devilman: Crybaby` should land
   in the library with its episodes tickable. Failure looks like it still being named in the
   untracked notice, or landing as a series whose entries cannot be ticked.

# Plan 100 — The citation that resolves to the wrong line · ✅ **FINISHED 2026-12-28 — ALL SIX STEPS LANDED AND THE PLAN OWES NO CHECK**, q7 having been none under every answer to every question. **STEP 6 IS THIS BOOKKEEPING AND THE SIXTEENTH STANDING LESSON** — q6 (a), *a citation that resolves is not a citation that is right*, written with its own predictor marked **false** rather than as the PRD signed it off, which is the part of the class worth carrying. It also compressed **59 lines of prose** out of superseded live-answer paragraphs in the State-of-play block (plans 97, 98, 99 and 100, all four pointing at the headings that supersede them) and **returned the letter line unmoved** — `CK` was spent by plan 101 on the same day and this plan claims nothing. · ✅ **STEP 5 IS BUILT, 2026-12-27 (`f00d01b`) — `bd5e609`'s off-by-one, twenty-five days deferred, DROPPED RATHER THAN RENUMBERED.** `docs/agents/domain.md` cited `EntryStatusInput`:30 where the interface is at :29; the identifier already names what the number pointed at, so the number went. Its sibling `seriesStatus.ts`:15 **keeps** its number, the same sentence quoting `{ kind: 'PLAN' }`, which is what is there — both directions in one sentence. ⚠️ **A PROPAGATION q5 DID NOT NAME, and it is finding 3's class a second time: the same sentence said the two uses were *“fifteen lines apart”*, which is :30 minus :15.** The true distance is fourteen, so correcting the citation alone would have left a **derived** figure wrong — found only by doing the subtraction, and now written as *“a dozen-odd lines apart”* because an exact distance drifts with any edit above either anchor. · ✅ **STEP 4 IS BUILT, 2026-12-27 (`84fa5fc`) — ARM 14 OF `__tests__/specsPointers.test.ts`, FIVE ASSERTIONS, FLOOR-SHAPED, AND IT FOUND SIX THE SWEEP COULD NOT SEE.** It asserts the **form** and never a number: a `file:line` citation in comment prose must sit in a sentence that also **names** what it points at, so a number beside a name stays legal (edge case 3). **Four exemptions, and the append-only one is RETIRED AND SUBSUMED** — `20261211000000`'s citation of `mal_accounts.sql`:36 passes with no exemption at all, because the same sentence calls it *“a column grant naming exactly three columns”*; the other three are a vendor path at a pinned version (sharing `VENDOR_MARKER` with arm 3), a same-sentence historical citation, and a line number asserted as **output**, which is q4 (a)'s and is outside the census by construction. ⚠️ **SIX OFFENDERS ON ITS FIRST RUN AND NONE WAS AMONG THE 52** — step 1 scored whether a number *resolved*, this scores the form, so it reads a **different population**: six sentences whose numbers were all **correct** and in which the number was still the only thing identifying anything (`login.tsx`→`privacy.tsx`:321-322 for a style split, `discoverRequest.ts`→`seasonTiming.ts`:14 for the season union, `account.tsx`→`app-screens.md`:835, and three test files citing each other's helpers by line). All six repaired here by naming what is at the cited line. ⚠️ **A LIMIT FOUND BY THE FIXTURES RATHER THAN REASONED OUT, and it is in the arm's own docblock: the name has to be MARKED.** A sentence naming its target in plain prose satisfies a reader and not this predicate — the first draft of the *legal* fixture list wrote exactly that and the arm fired on it. No live site is affected and the remedy when one is, is a pair of backticks, not an exemption. **Unlike arm 3 this one does NOT skip `supabase/migrations`**, step 1 having falsified the append-only premise. **FIVE MUTATIONS, ALL FIVE CAUGHT**, each file restored from a scratchpad byte copy and verified back (`login.tsx` is **CRLF**, 182 lines in 11,193 bytes). M2 found a defect in the **failure message** — it printed an unbalanced `(privacy.tsx:321-322` because the charset must admit `(` for `app/(tabs)/`, and that string is the repair instruction. M3 (delete the rule from `CLAUDE.md`) was caught by the fourth assertion **alone, with the census staying green**, which is the point: the tree can comply with a rule nobody can read any more. M4 parked the rule verbatim inside arm 13's corpus and **arm 13 stayed green**, so the two do not cover for each other. **M5 was caught TWICE where the note predicted the floor alone** — giving `LINE_CITATION` arm 3's path prefix drops the census **29 → 8**, because two thirds of this population cites a **bare filename**, which is exactly how step 1's first finder under-counted 94 as 67. **`npx jest` 2,100 passed / 126 suites** (2,095 before, +5 for this arm), `npx tsc --noEmit` clean, and criterion 5 checked **mechanically** by diffing `-U0` and filtering comment openers rather than claimed. · ✅ **STEP 3 IS BUILT, 2026-12-27 (`17bf3f4`) — THE RULE, ONE SENTENCE, IN `CLAUDE.md`'s *“Cite a file that exists”* BULLET**, placed before the paragraph that routes a new rule to its test file because the form rule is about citations and that one is about where rules live. It states the **retired** append-only draft beside the live rule on purpose — that exemption is the obvious wrong rule to re-derive from the right data, and it was in fact derived once. **Read back in both directions by a person**, which is the gate `prd/100` step 3 names: `20261211000000`→`mal_accounts.sql`:36 keeps its number because the sentence names the grant, `20261219000000` now names the DDL with no number, `useLibraryGate.tsx` names `useMalLinkStatus` beside its line, and `pressFeedback.test.ts`:75 is a computed assertion value the rule does not reach. ⚠️ **TWO FALSE SENTENCES OF MY OWN, BOTH CAUGHT BY THAT GATE AND NOT BY EYE** — a third earning for `prd/98` step 1's read-it-back: (1) a first draft sited finding 5's lengthened comment in `20261219000000`, the **citing** file, where it was in `20261019020000`, the **cited** one; (2) a first draft claimed none of the 94 was past end of file, where §2.4 measured that on the **36** and step 1 never restated it for the larger population — **so the paragraph now gives the mechanism and asserts no count**, a figure about a population that grew being this plan's own subject. · ✅ **STEP 2 IS BUILT, 2026-12-27 — ALL 52 REPAIRED, AND THE REPAIR ITSELF BROKE A CORRECT CITATION, WHICH IS THE MECHANISM IN MINIATURE.** Every one of the 52 was fixed by reading the code it describes and then **naming** it under q1's amended rule — **30 files repaired, 31 in the commit counting this one** (the heading first said 29, corrected 2026-12-28 from `git show --stat`), **81 insertions / 64 deletions, every changed line under `src/`, `app/` and `supabase/` inside a comment** (checked mechanically, not claimed: the only two changed lines without a `//` are prose inside `app/series/[id].tsx`'s `{/* */}` block opened at :732). **The population is now 47 citations with none known wrong**, from 94 with 52 wrong. ⚠️ **FINDING 5 — ONE CORRECT CITATION WAS BROKEN BY THIS STEP AND CAUGHT BY INSTRUMENT, NOT BY EYE.** `20261219000000_drop_series_drop_reason.sql`:5 cited `20261019020000_series_drop_reason.sql`:33 **correctly**; repairing a *different* citation in that same migration lengthened a comment by one line and pushed the `add column if not exists drop_reason text` to :34. **A comment edit moved the SQL below it — which is precisely why step 1's “append-only” premise failed**, now demonstrated by this plan doing it. It was found by diffing every cited line's text against `HEAD` after the repairs; **reading the diff would not have shown it**, the broken citation being in a file whose own diff looked clean at that point. **That comparison is the step's real deliverable** and belongs in step 6's lesson. The repair was to name the DDL rather than renumber to :34 — renumbering would have re-armed the same trap. ⚠️ **FINDING 6 — A THIRD CITATION FORM THE FINDER CANNOT SEE, AND IT IS THE ONLY USER-VISIBLE COST IN THE WHOLE PLAN: `CHECKS.md` carries MARKDOWN-LINK citations**, `[path:line](path#Lline)`, which no sweep in this plan resolved (the leading `[` defeats the path match). **Eight sites, all in one check that says *“Open each, read the comment at the line given”*** — so a wrong number there does not mislead a reader, it makes a user-run check **unrunnable**. Six are correct; **two are wrong and they are the `useIsGuest` pair**, `src/account/accountRepository.ts`:167 and `src/account/guestMode.ts`:32, which land on password-reset 429 handling and on `signInAnonymously` — the real sites are :242 and :40. Both repaired by name. **With these the true population was 102, not 94**, and §2.1's blind-spot list was short by two forms, the bare `:NNN` and this. ✅ **Two bare `:NNN` self-citations also repaired** (`app/(tabs)/recommend.tsx`:171 cited `:474-478` and :219 cited `:411-414` **for the same spinner fact, disagreeing with each other, and both wrong** — the condition is the header's own `state.kind === 'LOADING' || recomputeMessage !== null`). ⚠️ **FINDING 7 — A REPAIR BROKE THE BUILD, AND ONLY `tsc` CAUGHT IT.** The citation in `__tests__/accountOwnedTables.test.ts`:71 sits **inside a single-quoted string literal**; a replacement containing an apostrophe (`` `mal_oauth_sessions`' ``) terminated it and produced 34 parse errors. **A citation is not always in a comment**, and q2's arm must not assume it is. ✅ **`clientGrants.test.ts`:76 ADJUDICATED AS A WRONG FACT, NOT A WRONG NUMBER** (finding 3 (ii) resolved): `prd/37`:32 q3 *chose* to reduce `SPECS.md`'s `shared_libraries` grant sentence to a pointer, and `SPECS.md`:143-146 **still holds the full enumeration** while naming no migration anywhere — so the comment was rewritten to say q3 **chose** it rather than that it happened. **The number was never the defect.** **Verified:** `npx tsc --noEmit` clean, `npx jest` **2,086 passed / 126 suites**, zero citations shifted under their citers, and every touched citation re-opened and read back. **No check** (constraint 4) and no behaviour change (criterion 5). · ✅ **STEP 1 IS BUILT, 2026-12-27 — AND THE COMPLETED SWEEP FALSIFIES §2.3, WHICH IS THE PREMISE q1 (a)'S RULE RESTS ON.** The step was *“finish the 31 test-file citations”*; finishing it found the **population itself was under-counted**. **94 resolvable citations, not 67: 60 outside `__tests__/` (not 36) and 34 inside (not 31).** The 24 the first finder never saw are **all nine in `CHECKS.md`, both in `PLAN.md`, and one each in `DESIGN.md`, `login.tsx` and `colors.ts`, plus ten in migrations** — `CHECKS.md` and `PLAN.md` were never excluded by §4, they were simply missed, so §2.1's three stated blind spots were not the only ones. **Every one of the 58 was opened and read by hand.** **Verdicts: the 24 new outside sites are 7 correct / 17 wrong; the 34 in `__tests__/` are 17 / 17.** ⚠️ **AND TWO OF §2.2'S OWN ✓ VERDICTS ARE WRONG**: `app/(tabs)/index.tsx`:223 and `app/s/[slug].tsx`:162 both cite `DESIGN.md`:416 for *“the collapse DESIGN.md:416 bans”*, and :416 is the tail of the EntryRow `Pressable` rule — the two-headed-halves rule they mean is **:417**. So §2.2's 36 is **18 correct / 18 wrong**, and the total is **94 citations, 52 WRONG, 42 correct — 55%, not the 44% the PRD counted.** ✅ **ZERO PAST END OF FILE still holds across all 94**, so §2.4 survives the larger population unchanged. ⚠️ **FINDING 1, AND IT IS A PRD AMENDMENT, NOT A MEASUREMENT: SIX WRONG CITATIONS HAVE AN APPEND-ONLY TARGET** — `20261019020000`:19 and :45, `20261124000000`:6, `20261125000000`:91, `__tests__/accountOwnedTables.test.ts`:71 and `__tests__/monthlySyncOwner.test.ts`:11. §2.3 said *“all 5 citations whose target is an append-only migration are correct”* and *“not one of the sixteen has an append-only target”*; with the complete population **the cut does not hold**, and **q1 (a)'s rule as worded would license exactly those six.** **Two reasons the premise fails, and the second is checkable:** append-only protects against a line *drifting*, never against a citation being **wrong when written** — and **migrations here are NOT append-only in their comments.** `20260807000000_series_schema.sql` has **five** commits, `20260807000002_mal_accounts.sql` four and `20260812000000_direct_postgres.sql` three, one of them titled ***“Plan 50 step 2's census gap: three citations in migrations, fixed in place”***; `20260807000002`:39-40 says in its own text that the comment there *“said until 2026-12-02”* something else. **A comment line inserted above the SQL moves the SQL.** So **step 3 cannot be built on §2.3's wording** and the rule needs restating — put to the user, as plan 99's q5 was. ⚠️ **FINDING 2 — THE PROPAGATION IS WORSE THAN §2.5 SAID AND IT CONCENTRATES: 27 of the 39 distinct wrong numbers appear at more than one site.** **`CLAUDE.md`:64 is cited TEN times** — four in `__tests__/specsPointers.test.ts` (:1106, :1110, :1163, :1315), twice in this file (:897, :2737) and four times in `prd/92` — **every one of them for the tick directive, which is at :77.** **`SPECS.md`:145 is cited TWELVE times** (one test, two here, nine in `prd/37`). `DESIGN.md`:416 has four sites, three of them live. And `20260812000000`:127 is cited by two migrations for *“`add_series` enumerates its insert columns”* — `add_series` begins at :137 and its insert at :149, while :127 is a `user_library_meta` grant — **yet `20261203000000`:36 cites :126-127 for those grants and is CORRECT**, so one line is right for one claim and wrong for two. **A renumber by substitution would therefore break the correct one**, which is `CLAUDE.md`'s standing ban earning itself again. ⚠️ **FINDING 3 — TWO CLASSES THAT ARE NOT WRONG NUMBERS AND MUST NOT BE RENUMBERED.** (i) **Dated or reported citations**, which read correctly and are counted correct: `specsPointers.test.ts`:959 (*“the ten sites were at `CHECKS.md`:130, :134 … when `prd/93` measured them on 2026-12-24”* — :130 is now blank, and the sentence carries its own as-of date) and `themeContrast.test.ts`:644, which quotes plan 30b's own prescription rather than asserting it. **Renumbering either destroys a record.** (ii) **A wrong FACT wearing a number**: `clientGrants.test.ts`:76 says q3 *“reduced `SPECS.md`:145 to a pointer”* — `prd/37`:32 did decide that, but :143-146 still holds the full enumeration, so **the false part may be the claim and not the number.** Step 2 must adjudicate these, not move them — `CLAUDE.md`: *“a citation is otherwise only wrong if the fact it names changed, which is a different repair again.”* ⚠️ **FINDING 4 — HAND VERIFICATION IS NECESSARY AND NOT SUFFICIENT, which is criterion 1's limit found by using it.** The two false ✓ were produced by the very by-a-person gate criterion 1 names. What caught them was **cross-checking the three citers of one number against each other** — three sentences citing `DESIGN.md`:416 cannot all be right when they claim different things. That method is not in criterion 1 and is the one step 2 should use. ✅ **`pressFeedback.test.ts`:75 re-confirmed correct and self-correcting** (q4 (a) stands), and **`npx jest` 2,086 passed / 126 suites** with nothing but documents touched. **NO REPAIR WAS MADE — this step is a measurement by its own terms.** ✅ **q1 (a)'s RULE WAS RESTATED THE SAME DAY AND STEP 3 IS UNBLOCKED** — ***a citation names what it points at; a line number may ride along as an aid to finding it, but is never the identification itself*** — target-independent, catching all 52 including the six append-only ones, and leaving §9's one-exact-line case alive. **§2.3 is marked falsified in place rather than rewritten**, its figures left as measured with the correction beside them. · ✅ **SIGNED OFF 2026-12-27, THE DAY IT WAS WRITTEN — ALL SEVEN QUESTIONS AS RECOMMENDED.** **q1 (a)** fix all sixteen **and** write the rule as one sentence — *a citation whose target is edited in place carries no line number; a citation into an append-only file may*; **q2 (a)** one arm that bans the **form**, its four exemptions enumerated (append-only targets, vendor paths with a pinned version, asserted output, same-sentence historical citations); **q3 (a)** fix the two copied numbers in test comments and state the propagation as the finding; **q4 (a)** leave `pressFeedback.test.ts`:75 — the one line number in the repo that cannot be wrong — and name it in the exemption *with its reason*; **q5 (a)** fix `bd5e609`'s deferred off-by-one and rewrite its parenthetical in the same edit; **q6 (a)** one Standing-lessons entry about the class; and **q7 spends no letter, so `CK` stays next** — round sixty-two's claim of none resolved by the sign-off rather than carried. **ALL SIX STEPS ARISE, which is unusual here**: no recommended answer in §7 removes a step, where plan 98 lost two to its answers and plan 99's step 3 doubled. ⚠️ **THE q1 GATE WAS NOT PUT AS A SEPARATE QUESTION, AND THAT IS A DEVIATION FROM §8 STEP 0 RECORDED RATHER THAN SMOOTHED OVER**: the user signed all seven in one instruction, with the PRD in front of them and **(d)'s argument stated in terms**, so declining was visibly priced but was never put and refused in isolation. **The gate's purpose was served and its form was not** — a blanket sign-off is the user's to give, and a later reader must not infer from this heading that (d) was weighed alone. ✅ **THE PREMISE WAS RE-VERIFIED AT `HEAD` BEFORE THE SIGN-OFF WAS RECORDED**, not taken from the PRD: `src/domain/recomputeNotice.ts`:100-103 still cites `recommend.tsx`:411-414 for the spinner condition, `app/(tabs)/recommend.tsx`:411 still reads `return Array.from(new Set(source.flat())).sort();`, and `docs/agents/domain.md`:65 still carries q5's `EntryStatusInput`:30. **The sweep needed no re-run** — the only commit between it and the sign-off is `505632c`, which wrote the PRD and this heading. **NOTHING IS BUILT.** · **WRITTEN 2026-12-27.** Round sixty-two's pick, chosen by the user from four candidates the round measured — **two fresh, two carried in the register.** Subject: **16 of 36 line-number citations in live source, documents and migrations resolve to a line that does not hold what the citing sentence says.** Every one of the 36 was opened and read by hand. **The worst is `src/domain/recomputeNotice.ts`:102**, citing `app/(tabs)/recommend.tsx`:411-414 for the spinner condition where :411 is `return Array.from(new Set(source.flat())).sort();` — **4 of that file's 5 citations are wrong**, all into `recommend.tsx`. **The cut that predicts it is the TARGET and never the citer: all 5 citations whose target is an append-only migration are correct; of the 31 whose target is edited in place, 16 are wrong** (source under `app/`/`src/`/`supabase/functions/` is 13 of 27 correct). The two *migrations* that cite wrongly both cite **source**, so a rule phrased "migrations are fine" would be the wrong rule drawn from the right data. ⚠️ **ZERO ARE PAST END OF FILE** — the only mechanically detectable form occurs **not once** in live source, which is why nothing has ever reported any of this and why any mechanism must be about the **form** of a citation rather than the validity of a number. ⚠️ **THIRD OCCURRENCE OF A CLASS ALREADY SEEN AND DEFERRED, AND THE FIRST TIME IT HAS BEEN COUNTED**: `bd5e609` (2026-12-02, plan 53 steps 3 and 4) names one instance, decides against pinning line numbers in a test *for a reason 16-of-36 strengthens rather than weakens*, and ends ***"the off-by-one is left for a documentation pass to fix; correcting a line number is not this test's subject."*** **Twenty-five days, and this plan is that pass.** The other two occurrences are `a289fa6` (the document-level twin, which recurred as plan 98) and the register's two local remedies — *"cite the style keys, not these lines"* and *"cite the constant names, not the lines"* — **written twice and never generalised.** `CLAUDE.md` already holds the preference (*"prefer describing to citing where the name adds nothing"*) and the enforcement reaches **the file only**. **Seven questions, q1 asked ALONE as a step-0 gate** — fix the sixteen and write the rule, fix without a rule, rule without a fix, or **(d) decline, which is LIVE**: nothing resolves to an error, no user is affected, and `bd5e609` looked at an instance and called it out of scope. **Recommendation is (a).** **NO CHECK LETTER UNDER ANY ANSWER** (q7), so `CK` stays next — `prd/93`'s, `prd/94`'s, `prd/95`'s, `prd/96`'s and `prd/99`'s precedent. **No behaviour change: not one executable line under `src/`, `app/` or `supabase/` moves** (criterion 5) — every edit is inside a comment, a document or a test's prose. No migration, no deploy, no dependency, no Edge Function, no screen and no domain logic. ⚠️ **A CONCURRENT SESSION FINISHED PLAN 97 WHILE THIS PRD WAS BEING WRITTEN** (`b0ac01b`, `56000bc`): §2.8 records it, the citation sweep was re-run and returns **67 before and after**, and **all 36 verdicts stand** because neither commit touched a file under `src/`, `app/` or `supabase/`. **It was caught by `git status` before this sitting's first write to a shared file.** **What this sitting also CLEARED, so a later round need not re-sweep:** `SPECS.md`'s drift instrument (zero source commits behind its last commit, re-run after the landing), `docs/layout.md` (current for every one of plan 97's moves, the hook included), `.impeccable/` (skill-owned, referenced from four files, not orphaned) and every `docs/research/` file's reachability through its index.

# Plan 99 — The backend nobody deployed · ✅ **FINISHED 2026-12-28 — STEPS 3 AND 4 BOTH LANDED AND THE PLAN OWES NO CHECK**, q7 having been none under every answer: the one thing in it that would merit one is a push or a deploy, which §4 keeps out of scope and the user's to run. **STEP 3 IS BOTH ARMS** (`51989e4`) — **arm 3 of `__tests__/setupPointers.test.ts`** holding that `docs/setup.md` states the deploy order, migrations before functions, **with the destructive-migration carve-out as a claim of its own**, the half a session drops first and the half a flat *"migrations always first"* gets wrong for every destructive migration plan 88 has already shipped; and **arm 13 of `__tests__/specsPointers.test.ts`** holding that `CLAUDE.md` states which backend a document describes, routes a deployed fact to `CHECKS.md`, and keeps the reading-date requirement — without which the rule licenses an undated production claim in the very file it sends those facts to. **Both anchor to a PARAGRAPH OPENER at column 0** rather than an `indexOf` of the sentence (plan 95's sentinel), the subject rule being quoted in this file, in `prd/99` and in the tests' own comments, so a corpus of the file — let alone of the tree — would be satisfied by any of them. **TEN MUTATIONS, ALL TEN CAUGHT**, each document restored from a scratchpad byte copy and verified back. ⚠️ **The opener rename fired ALL THREE of arm 13's assertions where the note predicted one** — an empty corpus satisfies nothing — recorded rather than smoothed, on arm 11 M1's and arm 12 M3's precedent. **Both banners record what NO test here can hold**: nothing in this repo can see production (edge case 2), so each arm holds that a rule is WRITTEN, never that it was followed. **STEP 4 IS THE FOURTEENTH STANDING LESSON PLUS THIS BOOKKEEPING** — q6 (a), *the inference and not the data* — with q6 (b)'s consistently-behind fact left out as that question recommends, §1 already carrying it. **`CK` was returned untouched at the sign-off and stays next**; the letter line is the authority, not this heading. `npx jest` 2,095 passed / 126 suites at the close. · ✅ **SIGNED OFF 2026-12-27, ALL SEVEN QUESTIONS AS RECOMMENDED, AND STEPS 1 AND 2 BOTH BUILT THE SAME DAY — the whole non-code half of the plan.** q1 was asked **alone** as `prd/99` §8 requires, with (d) live, and the premise was re-verified in the working tree before it was put: 32 migrations on disk with the six the PRD names last, `GLOSSARY.md`'s clause verbatim, `grep -c 'db push\|functions deploy' docs/setup.md` → **0**, and `mal-oauth-callback/index.ts`:225's insert with `if (error) throw error` on :234. The answers: q1 (a) the repo is always a document's subject and the deployed state lives in `CHECKS.md` with its reading date; q2 (a) delete `GLOSSARY.md`'s parenthetical; q3 (a) write no number; q4 (a) the deploy order goes in `docs/setup.md`; q5 (a) one arm that the rule is stated; q6 (a) the lesson is about the inference, not the data; and **q7 spends no letter, so `CK` stays next** — round sixty-one's claim of none is resolved by the sign-off rather than carried. **Steps 3 and 4 are what is left, and both are blocked on code this session was told not to write.**

⚠️ **THE SITTING FOUND q5's ARM UNDERSPECIFIED, AND THIS IS STEP 3'S REAL PROBLEM.** q5 (a) names **one** arm — that the deploy-order rule is stated where q4 put it, i.e. in `docs/setup.md`, which constraint 4 routes to `__tests__/setupPointers.test.ts`. But the plan as signed off writes **two further rules into two of the four documents `CLAUDE.md`'s Conventions name**: q1 (a)'s subject rule, in `CLAUDE.md`, and q3 (a)'s write-no-number rule, in `build_plan.md`. **That convention routes both to `__tests__/specsPointers.test.ts` and q5 asked about neither.** So step 3 is one arm by the PRD and up to three by the rule the PRD's own constraint 4 cites. **The PRD wins on what the step *is*, so this was a question for the user, not a licence to build three.** ✅ **PUT AND ANSWERED THE SAME DAY, in the next non-code sitting: TWO arms, the two POSITIVE rules** — the deploy-order rule in `__tests__/setupPointers.test.ts` and `CLAUDE.md`:159's subject rule in `__tests__/specsPointers.test.ts`, so `specsPointers` gains one arm rather than two. **`build_plan.md`:142's write-no-number clause is LEFT UNHELD on the shape of the assertion, not on its worth**: an arm over the *absence* of a number from one prose block goes red on the next legitimate dated figure near it and is then "fixed" by editing the test — edge case 1's hazard and `prd/94` q6 (b)'s declined byte ceiling in a third form. **The amendment landed in `prd/99` q5 and §8 step 3, not here**, because a change to q5 belongs in the PRD and this heading is not the record — and criterion 4's "recorded decline" is discharged there, in q5, rather than deferred to step 4's entry.

⚠️ **AND THE PRD'S OWN CITATION HAD ALREADY DRIFTED IN ONE DAY.** `prd/99` cites the count it fixes as `build_plan.md`:137 four times; it was at **140** when this sitting read it, written yesterday. That is this file's own *"a line number is not a way to find this line"* rule — the one written for the letter line — biting a PRD that cites this file. **Grep the text.** The PRD is left as written: the number is not wrong about anything that decides work, and `CLAUDE.md` bars repairing a citation by substitution.

**Step 1 (`9540ef9`) wrote two rules, one per file.** `docs/setup.md` gets a `## Deploy order` section under q4 (a) — order, the commands with the flags this machine actually needs (`--remote` on `db push` because it now defaults to the local stack, `--use-api --yes` on `functions deploy` because there is no Docker; both read off `CHECKS.md`, not guessed), why the order matters (**the cheap half is the dangerous one**), the live `mal_pending_links` instance named rather than hypothesised, edge case 3's destructive-migration carve-out stated rather than implied, and the two read-only commands **instead of** a count, with their control-plane-not-schema limit stated before any figure. **Its gate — read the rule back against the two cases it has to be right about, by a person, not by a regex — was run and both passed**: the insert and its `throw` at :225-234, and `20261219000000`'s header, which does establish that no code reads the singular column (measured twice, 2026-12-15 and 2026-12-19). `CLAUDE.md`'s document-split section gets q1 (a)'s sentence. ⚠️ **That took *"Three rules about this split"* to *"Four"*, which killed a heading citation at `__tests__/specsPointers.test.ts`:249 by substitution** — repaired in the same commit, no assertion touched.

**Step 2 (`1c20657`) deleted the clause and the count.** `GLOSSARY.md`'s *Drop reasons* parenthetical is gone — **both of its clauses**, which is q2 (a) read against its own stated cost (*"a reader loses the history of why the singular term lingers"*, which is the plan-40 clause, not the column clause) and against §4, which scopes *"only its parenthetical justification"*. Deleted rather than corrected because edge case 6 says a correction to today's truth flips again at the push. The *Avoid: drop reason, singular* guidance stays. `build_plan.md`'s *"(three pending files)"* is replaced by **no number at all** — the command, a pointer to `CHECKS.md` for the last dated reading, and a pointer to the new `docs/setup.md` section. **`CHECKS.md`:1388 was right throughout because it dated its reading**, which is plan 91's rule passing its first real test. `CLAUDE.md`'s new sentence cited the deleted clause as `GLOSSARY.md`:188, so it was re-pointed at the entry in the same commit, past tense, saying the clause is gone.

**Nothing was pushed and nothing was deployed** — criterion 5, and §4 puts both explicitly out of scope as the user's to run. The gap is unchanged: six migrations unapplied, eleven functions behind. **Original heading:** **AWAITING SIGN-OFF, written 2026-12-27.** Round sixty-one's pick, chosen by the user from four candidates the round measured — this one fresh, plus `LibraryScreen`'s two render branches, the comment convention's missing check and Phase 13's finding 1, all three carried in the register. Subject: **the deployed backend is 24 days behind the repo on BOTH halves and nothing in the repo records it.** Read off the live project 2026-12-27 with two read-only CLI calls that return JSON rather than prose: **`npx supabase migration list --remote` → 6 of 32 migrations unapplied**, the last applied being `20261203000000_privacy_notice_version.sql` (2026-12-03), the six belonging to plans **80 (×3), 81, 85 and 88**; and **`npx supabase functions list` → 11 of 13 Edge Functions have own-source commits after their last deploy**, newest deploy 2026-12-06, oldest `mal-oauth-start` at **2026-10-14**, and **13 of 13** have had `_shared/` change under them. ✅ **NOTHING IS BROKEN, AND THE REASON IS A COINCIDENCE WORTH STATING AS ONE:** both halves are behind by the same four plans' work, so the production `mal-oauth-callback` (deployed 2026-11-08) is the pre-plan-80 build and predates the `mal_pending_links` write (`2e2d7f1`, 2026-12-11) by **33 days** — it does not touch the table the remote has not got. ⚠️ **THE DEFECT IS THAT THE SAFETY IS AN ACCIDENT: `supabase functions deploy` ALONE — the cheaper command, needing no database decision — WOULD MAKE MAL LINKING WHOLLY NON-FUNCTIONAL IN PRODUCTION**, `index.ts`:225 inserting into `mal_pending_links` with `if (error) throw error`. It fails **closed**, as `prd/80` q4 intended, so the failure is safe and total rather than silent. **The repo states no deploy order anywhere**: `docs/setup.md` opens with *“Read this before touching an env var, a secret, a redirect URL **or a deploy**”* and `grep -c 'db push\|functions deploy'` over it returns **0**. **And the documents disagree about the gap's size, which is how it stayed invisible** — `build_plan.md`:137 says *“three pending files”* (**wrong by 2×**) where `CHECKS.md`:1388 says *“the sixth pending”* (**right, and still right**), the difference being that `CHECKS.md` dated its reading: **plan 91's rule passing its first real test.** ⚠️ **THE ROUND'S OWN PITCH WAS WRONG TWICE IN ONE SITTING, ONCE IN EACH DIRECTION, AND §2.6 RECORDS BOTH ABOVE THE PROBLEM STATEMENT.** *“A document states a stale count”* was **far too small** — `GLOSSARY.md`:188's *“the old `series.drop_reason` column still exists unwritten”* is **true of production and false of the repo**, the drop migration being one of the six unapplied, so the real question is which database a document describes (that is q1). *“MAL linking is broken in production”* was **false**, settled by one deploy timestamp against one `git log -S` date. **Neither error was in the data; both were in the inference** — the seventh round running whose framing was falsified by measuring it, and the **first in which the measurements were right throughout**. ⚠️ **A FIGURE IN §2.3 ALSO COLLAPSED AND THE TABLE SHOWS BOTH COLUMNS BECAUSE OF IT**: the own-source count first read **13 of 13** because the instrument globbed each function's directory together with `_shared`, and it was caught by its own contradiction — `mal-anime-detail` reporting six changes against a source last touched before its deploy. **Out of scope, explicitly: pushing or deploying anything** (the user declined a push on 2026-12-02 and `CHECKS.md`:1388 says *“whether to push at all is yours”*), **redefining what “landed” means** for the four plans with undeployed server halves, and the **Render static site**. **`CK` CLAIMED BY NOTHING** (q7) — no answer to any question spends one.

# Plan 98 — The mapping the code stopped following · ✅ **FINISHED 2026-12-28 — STEPS 2 AND 5 BOTH LANDED AND THE PLAN OWES NO CHECK AT ALL**, which is what q7 resolving to none means in practice: not one line under `src/`, `app/` or `supabase/` moved across the whole plan, so criterion 3 held by construction from first step to last. **STEP 2 IS ARM 12 OF `__tests__/specsPointers.test.ts`** (`c9d9b9c`), asserting that `SPECS.md` §2 and `src/domain/importStatus.ts` **name the same predicate** — **the name EXTRACTED from `importStatus.ts`'s own `import` statement and never written in the test**, so a rename follows the code and goes red at the document, which is the side that then owes a sentence. Three parts, so the assertion cannot be satisfied by a dead string: the import asks for it, `addChoice.ts` exports it as a function, and §2 names it. The corpus is **§2 alone**, heading to the next `### `, because the predicate is named exactly once in `SPECS.md` today and an arm over the whole file would pass on a mention in the status-derivation table — the home q1 (c) offered and q1 (a) rejected. **FOUR MUTATIONS, ALL FOUR CAUGHT**, each file restored from a scratchpad byte copy afterwards and verified back; **M3 was caught by BOTH halves where the note predicted the import side alone** — with nothing asked, nothing can be documented. **It holds the LINK, not the truth**, which q2 (a) was signed off as in terms: a sentence that names the predicate and then lies about it still passes. **STEP 5 IS THE THIRTEENTH STANDING LESSON PLUS THIS BOOKKEEPING**, with q6 (b) folded in as its paragraph on the instrument rather than kept as a second entry, and q3 (a)'s declined mechanism and q5 (a)'s closed question both recorded there so neither is re-asked. ⚠️ **ONE CORRECTION TO `c9d9b9c`'S OWN MESSAGE, RECORDED HERE RATHER THAN REBASED**: it says the document stated the false mapping *"for twelve days"*; **twelve days is the gap between the two OCCURRENCES of the class, and the sentence's own life was THREE** — `554d342` (2026-12-24) falsified it and step 1 (2026-12-27) corrected it. The figure was right and attached to the wrong subject. **`CK` was returned untouched at the sign-off and stays next**; the letter line is the authority, not this heading. `npx jest` 2,095 passed / 126 suites at the close. · ✅ **STEP 1 BUILT 2026-12-27 — AND IT FALSIFIED CRITERION 2'S OWN WORDING BEFORE THE SENTENCE WAS WRITTEN. THERE ARE TWO PREDICATES, NOT ONE, AND THE RULE IS A *CAPABILITY* RULE.** Criterion 2 and q1 (a) both asked the new text to name `isTickableOnAdd` as **the single predicate**. It is not: `src/domain/addChoice.ts` holds **three** functions on this question and the live distinction is *can this path write the entry's arc set?* — **`isTickableOnAdd` (:25) is `arcsForMalId(entry.malId) === undefined` and NOTHING ELSE**, so it does not exclude `WONT_WATCH` either; **`isTickableInPicker` (:48)** is that plus the `WONT_WATCH` clause, for picker rows; and **`isMarkableWithArcWrite` (:81) is `watchState !== 'WONT_WATCH'` ALONE** — the arc clause deliberately dropped — because **the drop sheet's "Mark all" reaches `markAllEntriesWatched`, which fills `watched_arc_keys` through `fullyWatchedArcKeys` and so marks an arc-tracked entry PROPERLY.** ⚠️ **SO §2.3'S CALL-SITE LIST NAMES THE WRONG "MARK ALL":** its *“'Mark all watched' (×2)”* is `app/onboarding/new-shows.tsx`:168 and :366, the flow that **cannot** write arcs — the Detail screen's mark-all, which the phrase most naturally reads as, is governed by the **other** predicate and is the one path in the app that ticks One Piece on purpose. ⚠️ **A FIRST DRAFT OF THE BULLET ASSERTED THE PRD'S VERSION, REACHED THE FILE, AND WAS REWRITTEN BEFORE IT WAS COMMITTED**: *“`isTickableOnAdd` … governs every path in the app that marks one … the Detail row's tick, 'Mark all watched'”* would have put a **second false sentence into the same bullet list this plan exists to correct**, and the thing that caught it was §8 step 1's own gate — **read the sentence back against the code by a person, not by a regex** — which is that gate earning its place on its first use. **What landed instead states the capability rule**, names all three predicates with their surfaces, and keeps `isTickableOnAdd` as the named answer, **so q1 (a) is unaffected and q2 (a)'s arm still has its anchor**: `SPECS.md` §2 and `importStatus.ts` both name that predicate. **`SPECS.md` grew by 1,562 bytes (55,120 → 56,682, measured 2026-12-27)** — one corrected bullet and one new one. Every path cited was opened and read: `importStatus.ts`:54, `addChoice.ts`:25/:48/:81, `EntryRow.tsx`:103/:121 (an arc-tracked entry draws as a **non-interactive** row, no tick and no press feedback, on all five surfaces that render it), `AddSeriesDialog.tsx`:213, `EntryPicker.tsx`:80, `new-shows.tsx`:168/:366 and `AnimeRepository.ts`:355. `npx jest` 2,054 passed / 124 suites; `npx tsc --noEmit` clean. **No code changed and no check is owed** — criterion 3 holds by construction, nothing under `src/`, `app/` or `supabase/` having been touched. · **WRITTEN 2026-12-26.** Round sixty's pick, chosen by the user from four candidates the round measured, three of them fresh. Subject: **`SPECS.md`:189 states a MAL→app status mapping the import deliberately stopped following.** The bullet says `completed → watched entry`; `importedWatchState` (`src/domain/importStatus.ts`:54, plan 42 step 4, `554d342`, 2026-12-24) returns **`UNWATCHED`** for an arc-tracked entry MAL calls `completed`, because without the guard an imported One Piece lands `WATCHED` over twelve unticked arcs and the first arc tap sends the series **backwards**. **The code is right and the document is wrong**, and the cost was signed off in terms (`prd/28` q5: *"someone who finished Bleach years ago imports it unwatched and ticks its arcs by hand once"*). ⚠️ **SECOND OCCURRENCE OF A CLASS ALREADY FIXED ONCE WITH NO MECHANISM**: `a289fa6`, 2026-12-13, titled ***"SPECS.md had fallen behind three plans, and no test could tell"*** — plans 81, 82 and 84 — which corrected the text, named the gap in its own title, and built nothing. **Twelve days.** **The instrument is `git`, and it is exact**: `git log -1 --format=%H -- SPECS.md` → `4769da1` (plan 86, 2026-12-20), then `git log 4769da1..HEAD -- src/ app/ supabase/` → **exactly three commits**, each adjudicated in §2.2 — plan 42 step 4 (**owes, and worse: the existing sentence is false**), plan 42 step 3 (**no**, §2.4), plan 73's ARIA attributes (**probably not**, q5). **The rule's real reach: `isTickableOnAdd` is ONE predicate with FIVE call sites across FOUR user-facing paths** — the Add picker, the Add write, `EntryRow`'s tick, "Mark all watched" (×2) and now the import — and **`SPECS.md` states it ZERO times** (`grep -cin 'tick'` returns 7, all §7 taste-profile accounting). So the document does not merely hold a false sentence; it has never described the rule that sentence is wrong about. ⚠️ **THE ROUND'S OWN PITCH CLAIMED TWO FALSE SENTENCES AND THERE IS ONE — the fifth round running to be falsified by measuring itself, and again in the direction that made the finding look bigger.** `SPECS.md`:84's *"the one entry that has arcs (One Piece)"* is **TRUE**: plan 42 step 3 generalized `ONE_PIECE_MAL_ID` to `ARC_REGISTRY` and its own header says *"ONE entry today"* and *"behaviour is unchanged by the swap"*. It goes false at **plan 42 step 5**, which is **q4** — pre-emption, not a defect. ⚠️ **AND THREE OF THIS SITTING'S FOUR SWEEPS OVER-COUNTED, WHICH IS WHY §2.1 NAMES ITS INSTRUMENT** (§2.5): the dependency sweep returned **52 → 15 → 1** and the comment sweep **82 → 39-and-soft**, both because a regex over prose in a ~31%-comment repo measures the comments. **The difference was not care — `git` answers this question exactly and a regex answers a near-by question approximately.** **Seven questions, q1 asked ALONE as a step-0 gate** — correct §2 and state the rule naming the predicate, correct §2 alone, give the rule its own home in the status-derivation table, or **(d) decline, which is live**: `SPECS.md` has exactly one reader, who signed off the guard that falsified the sentence. **Recommendation is (a).** ⚠️ **CHANGING THE CODE TO MATCH THE DOCUMENT IS OUT UNDER EVERY ANSWER** and is deliberately **not** offered as a q1 option — it reintroduces the exact defect plan 42 step 4 was built for, and offering it would imply it is live. **No behaviour change: not one line under `src/`, `app/` or `supabase/` moves** (criterion 3). **`CK` CLAIMED CONDITIONALLY** (q7) — spent under **q5 (c) alone**, which is recommended **against** because no device here can install TalkBack, so this is expected to resolve to **none**. No migration, no deploy, no dependency, no Edge Function, no screen, no domain logic, and no source file outside `__tests__/`. · ✅ **SIGNED OFF 2026-12-27 — ALL SEVEN QUESTIONS ANSWERED, EVERY ONE AS RECOMMENDED, AND q1 WAS ASKED ALONE AS A STEP-0 GATE BEFORE ANY OTHER QUESTION WAS PUT**, which is what §8 asks for. **q1 (a)** correct §2's mapping bullet **and** state the arc-tick rule once in §2, naming `isTickableOnAdd` as the single predicate — (d) was live and was put to the user in those terms, with its real argument (*“`SPECS.md` has exactly one reader, who signed off the guard that falsified the sentence”*) stated rather than softened. **q2 (a)** one arm in `__tests__/specsPointers.test.ts` asserting that §2's bullet and `importStatus.ts` name the same predicate — floor-shaped, mutation-provable, and holding the **link** rather than the truth, which the sign-off accepted in terms. **q3 (a)** no mechanism: §2.1's two-command instrument goes into the Standing-lessons entry, **so step 3 does not arise** — and criterion 4 is met by that entry rather than by a build, the decline being recorded with its reason as the criterion requires. **q4 (a)** leave `SPECS.md`:84 alone, so **step 4 does not arise**; the obligation lands on plan 42 step 5, which is blocked on check `AP`. **q5 (a)** accessibility stays out of `SPECS.md`'s scope, recorded in the lesson so the question is not re-asked. **q6 (a)** one Standing-lessons entry about the drift class, carrying q3's instrument as its paragraph on the instrument. **q7 — `CK` IS RETURNED UNTOUCHED AND STAYS NEXT**, q5 (c) having been its only spending answer: the conditional claim is resolved rather than carried, the fourth round in six to return its letter. **THE PLAN IS THEREFORE STEPS 1, 2 AND 5.** ✅ **THE PREMISE WAS RE-VERIFIED IN THE WORKING TREE BEFORE q1 WAS PUT, not taken from the PRD**: `SPECS.md`:189 does read `completed → watched entry`; `importStatus.ts`:54 returns `UNWATCHED` for a `COMPLETED` entry failing `isTickableOnAdd`; `addChoice.ts`:19-25 confirms arc-tracked entries are exactly the ones that fail it; and the five call sites across four paths hold. ⚠️ **ONE §2.3 FIGURE IS LOOSE AND IS CORRECTED HERE RATHER THAN LEFT**: `grep -cin 'tick'` does return **7**, but they are **not** *“all §7 taste-profile accounting”* — three sit outside it, at `SPECS.md`:159, :204 and :256. All three were read and **none describes the arc-tick rule**, so criterion 2's premise (the rule is stated zero times) stands untouched; it was the location note that was wrong, not the claim. That makes it **the sixth round running whose own prose needed correcting by measurement** — and the first in which the correction moved nothing, which is worth recording in itself, the standing lesson being about the instrument and not about the direction of the error.

# Plan 97 — The screens that outgrew their route file · ✅ **STEP 6 BUILT 2026-12-27 — EVERY STEP OF THIS PLAN IS NOW BUILT AND IT IS DOWN TO ONE CHECK THE USER RUNS.** **`CJ` is in `CHECKS.md`** with its body, its one-line summary at the head of the list and the thirty-ninth letter-trail entry. **Its first sentence is the ORDERING TRAP** — the "before" is read off the installed app before any rebuild, because five pieces of the Library now exist in files that only the repo has — stated first rather than last, as q5 (a) required and as `AS` and `BK` set the precedent for. ⚠️ **AND IT IS THE WEAKEST CHECK ON THAT LIST, WHICH ITS OWN BODY SAYS IN TERMS**: plan 97 intended **no behaviour change anywhere**, so there is nothing new to look at and no defect being fixed — *"anything you notice is the finding"*. q5 (a) chose it over tests-and-typecheck-only anyway, on `CLAUDE.md`'s *"an agent verifying its own work only proves the code does what the agent thought"*, and `prd/97` q5 (a) required the weakness stated rather than dressed up. **The body also records what a pass does NOT establish**: one device, one account, three screens left unwalked by q2 (a), and `LibraryScreen` still at 600 — **criterion 1 weakened to what the work reached, not met as written.** **THREE PIECES OF BOOKKEEPING, AND TWO OF THEM WERE ALREADY DONE** — reported rather than re-done, because doing them twice is how a record comes to disagree with itself. **(1) The letter line needed no advancing**: it has read `CK` since plan 97's sign-off on 2026-12-26, when q7's conditional resolved SPENT under q5 (a) — the rule about advancing it in the same edit as the claim working as intended. Re-read in the working tree and left alone. **(2) This section was ALREADY compressed to its heading** — §8 step 6 asks for a compression and there is no body under `# Plan 97` to compress, every record having been written into the heading as it landed, which is this file's own convention rather than an omission. **(3) The "One PRD per sitting" bullet is corrected IN PLACE** (plan 94 q5 (a)), its *"Steps 1-6 are all buildable and none of them is built"* having been true on 2026-12-26 and false since. ⚠️ **AND THE LETTER TRAIL'S ENTRY IS A DIFFERENT SHAPE FROM THE THIRTY-EIGHTH, which is why it is written out rather than appended as a date**: `CJ` was claimed **conditionally** by `prd/97` q7 — spent under q5 (a) or (c), returned under (b) — and resolved **at sign-off** rather than at the claim, where every earlier body-after-claim case (`BW`, `BZ`, `CB`, `CC`, `CD`, `BM`, `CF`, `BK`) was an unconditional claim by an unsigned plan. ⚠️ **AND THE CHECK'S OWN SUMMARY TRIPPED A LIVE INVARIANT WHILE BEING WRITTEN, WHICH IS WORTH MORE THAN THE SENTENCE IT COST**: it ended *"the same trap as `AS` and `BK`"*, and `__tests__/specsPointers.test.ts`' arm 2 went red — a letter **run** in `CHECKS.md`'s *"What is left"* heading must name **every** open letter or none, and two letters joined by *and* is a run. **The arm was right and the sentence was rewritten to name one letter**, the body naming both; the arm was not touched. Plan 92 step 3's detector catching a real case three days after plan 95 re-decided where such arms live. **`prd/97` IS NOT DELETED, and that is a decision rather than an omission**: `CLAUDE.md` deletes a PRD *"once its last step lands"*, every step has landed, and **the plan still owes a check** — `CJ`'s own body cites `prd/97` q5 (a) and q2 (a), and this file's convention is that what a plan decided stays *"in its PRD while that PRD lives"*. It goes when `CJ` clears and the plan is compressed into "The finished plans". Gates: `npx jest` **2,086 in 126 suites**, `npx tsc --noEmit` clean, both shared files re-read on disk immediately before writing and `git diff`-ed before committing, every touched file LF measured in bytes. · ✅ **STEP 5 BUILT 2026-12-27 — THE SIZE ARM, AND THE INSTRUMENT HAD TO DIVERGE FROM §2's TO BE RIGHT.** `__tests__/componentSize.test.ts`, **10 cases**, floor-shaped in all three halves under q6 (a): no *new* `app/` component over a `CEILING` asserted as its own constant (so relaxing it is a visible edit), today's four named as **dated exceptions that may only shrink** (`toBeLessThanOrEqual`), **and an exception that drops under the ceiling must leave the list** — the third arm, which §8 step 5 did not name and without which the four grandfather themselves into permanent rows claiming work that is done. ✅ **CRITERION 1 IS NOW MECHANICALLY HELD**: `LibraryScreen`'s exception figure **is** the ≤600, so edge case 6's *"true on the day it lands and unverified after"* is answered. ⚠️ **(1) §2's SPAN RULE IS NOW WRONG AND THIS STEP COULD NOT USE IT.** *"To the line before the next `^function`"* is right only while a component has a next function to stop at, and **step 3 removed the last one from `app/(tabs)/index.tsx`**: `LibraryScreen`'s span then ran to EOF and swallowed the 157-line `useStyles`, reading **700 code lines where the component is 600** — a 17% over-count that looks exactly like a measurement. The arm ends a span at the first **column-0 `}`** instead, which **reproduces step 1's three untouched figures exactly (488 / 486 / 462)** and is therefore comparable with every number in this heading. ⚠️ **(2) ONE FILE UNDER `app/` IS CRLF ON DISK AND IT BROKE THE FIRST RUN** — `app/onboarding/login.tsx`, **181 of 181 endings**, measured in bytes. `split('\n')` left every line ending in `\r`, so `line === '}'` was false throughout and `LoginScreen` parsed as a component that never closes. **The instrument was wrong in the direction that LOSES a component rather than mis-sizing one**, which no assertion about sizes would have caught. Tolerated with `/\r?\n/` and **never to be "fixed" by rewriting that file's endings** (`core.autocrlf=true`). **(3) STEP 1's "56 COMPONENT FUNCTIONS" RECONCILES, AND IT WAS 56 *FUNCTION DECLARATIONS*.** Today: **48 capitalised-name declarations and 4 lowercase helpers = 52**; before step 3 moved four components out, **52 + 4 = 56**. So the census was counting every `function` in `app/`, four of which are not components — stated because a later round reading 56 against 48 would think something was deleted. **(4) THE ESCAPE ROUTE IS NAMED, NOT CLOSED**: the walk is `app/` only, so a component can leave the arm's sight by moving to `src/components/<screen>/` — which step 3 did four times. Unused today (**32 to 61 code lines** across the four, `useLibraryGate` 71 and not a component), and **widening the scope is a criterion change that belongs in a PRD**; it is now an entry in "What is still owed". **SIX MUTATIONS, ALL CAUGHT** (plan 95's bar) — three on the instrument: §2's span rule (3 arms red), comment lines counted as code (4 red), the CRLF tolerance removed (1 red); and three on the tree: `LibraryScreen` +1 code line (its own arm red), a non-exception component pushed over 400 (the census arm red), a component rewritten as an arrow (the arrow arm red), plus a stale exception row (2 red). **The non-vacuity assertion is anchored at `lines[0]`** — every span must begin at its own declaration, which is the one thing a JSDoc cannot satisfy, and a parser that drifted onto the prose above a declaration would over-count every component by its own documentation. Gates: `npx jest` **2,086 in 126 suites** (2,076 in 125 before — 10 new), `npx tsc --noEmit` clean, LF measured in bytes; `docs/layout.md`'s dated test-file count re-measured to **126** (domain modules unchanged at 42). **No device check** — step 6 carries `CJ`. · ✅ **STEP 4 BUILT 2026-12-27 — THE GATE IS OUT, AS A HOOK, AND CRITERION 1 IS MET BY EXACTLY ZERO LINES.** `src/components/library/useLibraryGate.tsx`: the consent derivation, the flush effect, the focus effect and the whole ordered branch chain. **(1) A HOOK, NOT A COMPONENT, AND STEP 1'S OWN MEASUREMENT IS WHAT SAYS SO** — *zero props in, three values out* means the thing has to hand values back to its parent, which a component cannot do. The branch chain is an IIFE returning `ReactElement | null`, so the returns that used to end `LibraryScreen` end that instead, in the same order, with every branch comment moved unchanged. Edge case 1's six-prop tripwire is not hit. ⚠️ **(2) THE CENSUS MISSED A FOURTH CROSSING VALUE: `hasImported`**, which the dead-link banner's `droppedFromSweep` needs. Step 1 counted what crossed the *gate's span* and this one is a gate hook read by a derivation outside it, so the miss is in the instrument's scope rather than in its arithmetic. **It is handed back with the other three, on the CONSISTENCY argument and not a cost one** — unlike `malLinked` it would have been free to re-read, being a TanStack query over the `user_library_meta` row rather than a per-mount `useState`, and *free is what makes a second call site permissible, not what makes it right.* ⚠️ **(3) `LibraryScreen` IS 600 CODE LINES AGAINST A CEILING OF 600 — MET, WITH NO MARGIN AT ALL, AND THE NUMBER IS REPORTED BEFORE THE CHOICE THAT PRODUCED IT.** Re-reading `hasImported` in the screen gave **601** and was the shape built first; the gate returning it gives **600**. **The change was made on (2)'s consistency argument, and this entry records that the figure was known when it was made** — a decision taken for the number would be the wrong decision whichever way it landed. Step 1 priced the gate at 72 code lines and the screen shed **62** (662 → 600): the hook call, the four-value destructure and the `if (redirect) return redirect;` are lines the screen did not have before. **Criterion 1 is met and the margin is zero**, which is an argument for the two render branches — 332 code lines, already a named candidate in "What is still owed" — and not a reason to call the ceiling comfortable. ⚠️ **(4) THE SCREEN LOST ITS CONTROL-FLOW NARROWING OF `malLinked`, AND THAT IS A REAL COST OF THE SHAPE.** Inside one function the gate's own `malLinked === null` branch narrowed the tri-state for everything below it; TypeScript cannot carry that across a hook boundary, so the two `LibraryEmptyState` sites pass `malLinked === true`, stating a fact the compiler can no longer derive. **Named at the call site rather than fixed by widening `LibraryEmptyState`'s `boolean` prop**, which is the honest one. **(5) NINE COMMENTS THAT SAID THE GATE *LIVES IN* `app/(tabs)/index.tsx` WERE CORRECTED TO *RUNS ON*** — `app/reset-password.tsx`, `app/s/[slug].tsx`, `app/_layout.tsx`, `src/domain/appUrl.ts`, `src/domain/shareLink.ts`, `__tests__/resetPasswordScreen.test.ts`, `docs/layout.md` twice and `SPECS.md` §9. **Every one of them was reasoning about the ROUTE** — why `/s/` and `/reset-password` sit outside `(tabs)/` — so the mechanism they describe is untouched and only the word *lives* was false. `CLAUDE.md`'s *"when you change how something works, the comments that describe it are part of the change"*, and **no test could see any of them.** `consentBeforeSignup` is re-pointed at the hook, which is criterion 2 landing: every assertion in its `describe('the gate')` was already written about the gate rather than the screen, so re-pointing the read was the whole of the cost. Gates: `npx jest` **2,076 in 125 suites** (unchanged), `npx tsc --noEmit` clean, every touched file LF measured in bytes, no line-ending churn in the diff. Hook comment density **55%**, the screen's **28%**. **No device check, per §8** — step 5 is the test and step 6 carries `CJ`. · ✅ **STEP 3 BUILT 2026-12-27 — THE FOUR SIBLING COMPONENTS ARE OUT, AND IT COST ONE TEST INVARIANT A RESTATEMENT.** `LibraryEmptyState`, `SeriesRow`, `LibraryGridCard` and `WebFilterRow` moved to **`src/components/library/`** under q1 (a), each with its own `makeStyles` under q4 (a). **(1) THE DUPLICATED-KEY COUNT IS 3 KEYS, 3 LINES — one under step 1's forecast of "at most 4".** `empty` has two owners (the screen's login-and-consent gate centres its spinner with it, and the empty-state card), and `statusRow` + `statusDot` have two each (the list row and the grid tile) — **63 distinct keys across five objects where there were 63 in one**, so the split cost 3 definitions and no key was left behind unused. **`WebFilterRow`'s six keys were sole-owned, exactly as measured.** **(2) `LibraryScreen` IS 662 CODE LINES AND THIS STEP REMOVED ZERO FROM IT**, which is step 1's finding (4) holding to the line: the *file* went 1,522 → 1,120 lines and 88,605 → 66,560 bytes, the *component* did not move at all, and 662 is the figure step 2 predicted when it corrected finding (4)'s arithmetic. **Criterion 1's ≤600 is still 62 away and steps 4-6 are what close it.** ⚠️ **(3) THE RESTATEMENT, AND IT IS THE FINDING WORTH CARRYING: a file-scoped invariant can go red on a move that changes no rendered tree.** `announcedControls`' *"no file carries a tab role without a tablist"* was written over **one** file holding both the Library's tablist containers and the app's only `accessibilityRole="tab"` literal — the arm's own header says as much. `WebFilterRow` took the literal and left the containers, so the MUST was still kept by the rendered tree and broken by the arm. **It is now satisfied either by a tablist in the same file or by EVERY importer having one**, with an importerless bare tab role still an offender, so the exemption cannot be earned by extracting a tab into a file nobody mounts — and the arm carries a non-vacuity assertion that the exemption is in use, since otherwise it is the old form wearing new code. **Proven by mutation**: `tablist` → `group` in the screen goes red, restored goes green. **Six other suites were re-pointed rather than relaxed** — `sharePageScale`, `statusDotSurfaces`, `sectionLabel`, `meterAnnouncement`, `touchTargets` and `announcedControls` each named `app/(tabs)/index.tsx` for a claim about a *control*, and every one of them follows the control to its file; `meterAnnouncement`'s *"across four files"* is now five, and `announcedControls`' *"exactly these three files hide anything"* is now four, **both without a surface being added or removed**. `docs/layout.md` gained the `library/` row **and `components/`'s `2+ screens` sentence was relaxed in the same edit**, as §8 step 3 requires, which is what kept `setupPointers` green. **Comment density of the four new files: 36%, 41%, 25%, 36%** — constraint 4's floor is 15%. Gates: `npx jest` **2,076 in 125 suites** (unchanged, this step adding no case), `npx tsc --noEmit` clean, every touched file LF measured in bytes. **No device check, per §8.** · ✅ **STEP 2 BUILT 2026-12-27 — THE THREE PURE DERIVATIONS ARE OUT, AND IT CORRECTED STEP 1's OWN ARITHMETIC BY 9 LINES.** q3 (a)'s move landed in **two** files, not one: `filteredList` and `filterCounts` → **`src/domain/libraryFilter.ts`** (new, with the local `StatusFilter` type carried along as finding (3) said it must be; `filterLibrary` is **generic over the row shape** rather than typed to `Series`, because the lens replaces a row's status and has to hand back the caller's own type, and it takes the already-resolved `effectiveScope` so only one of the two places is the authority for that resolution), and `gridColumns` → **`cardGrid.ts` as `gridColumnsForCards`**, beside `gridWidthForCards`, **five arguments for one expression** exactly as finding (3) priced it. ⚠️ **THE HEADER SENTENCE FINDING (3) WARNED ABOUT WAS CORRECTED IN THE SAME COMMIT, AND ITS REASONING RESTATED RATHER THAN DROPPED**: `cardGrid.ts` had named this expression as the one it deliberately did **not** share (decided 2026-11-14), and that reasoning is *why `gridColumnsForCards` is a second function and not a flag on the first* — the two answer different questions and neither is the other with a parameter. **18 new cases, every figure derived on paper**: the Library's 184/22/28/16 give a 206px pitch and a flush five-column fit at a measured **1080**, which is where the boundary cases sit, and the discount's own case is **1070** — four columns, where the raw measurement would claim a fifth that cannot fit. The filter's fixtures carry **literal statuses with their derivations stated**, never statuses computed by calling the neighbour under test, and one property case ties the two grid functions together across every width from 900 to 2560. ⚠️ **(6) FINDING (4)'s ARITHMETIC FOR THIS STEP IS 9 LINES OPTIMISTIC, BECAUSE A CALL SITE STAYS BEHIND.** `LibraryScreen` goes **680 → 662 code lines, −18**, where finding (4) priced the derivation at **−27**: the three `useMemo`s still exist, each now holding a call. **So steps 2-4's projected landing of 581 is really ~590**, and criterion 1 as restated (≤600) holds with about **7 lines of margin rather than 19** — stated now rather than discovered at step 4. Gates: **`npx jest` 2,076 in 125 suites** (2,058 before — 14 in `libraryFilter`, 4 in `cardGrid`), `npx tsc --noEmit` clean, every touched file LF measured in bytes; `docs/layout.md`'s two dated counts re-measured to **125** test files and **42** domain modules. **No check, per §8** — nothing user-visible moved. · **STEP 1 BUILT 2026-12-26, in a non-code sitting — THE MEASUREMENT, WRITTEN HERE AS §8 ASKS, AND IT FOUND THAT STEPS 2-4 AS WRITTEN CANNOT REACH CRITERION 1.** Instrument: `python` over the file’s own bytes, spans from `^function`/`^export default function` to the line before the next, “comment” = a line whose first non-space characters are `//`, `*` or `/*` — §2’s instrument re-run, and it **reproduces §2.2 exactly** (973 span / 680 code / 268 comment / 25 blank), so every figure below is comparable with the PRD’s. **(1) THE GATE’S PROP COUNT IS ZERO IN, THREE OUT — edge case 1’s six-prop tripwire is not hit.** The gate is **:372-535**, **164 span / 72 code / 89 comment — 54% comment, the most heavily commented region of the file**, that being the §4(f) ordering argument. ⚠️ **`session` crosses the boundary ZERO times**: its only post-gate appearances are prose inside a JSX comment at :631-632. What crosses out is **`malLinked`, `refreshMalLinked` and `isGuest`** — and `malLinked` crosses *because* `useMalLinkStatus` (`src/account/malLinkStatus.ts`:27) holds a local `useState` and fires a `mal_link_status` read per mount: it is **not** TanStack-cached, so a second call site is a second network read on every Library mount. Everything else the gate needs it can own (`useRouter`, the four meta hooks) or import (`refetchLibrary`, `userFacingMessage`, `isSessionError`). **So the seam is cheap and step 4 is worth building.** **(2) THE 63-KEY CUT IS NEARLY CLEAN, AND §2.5’S WARNING DOES NOT TRANSFER.** **3 of 63 keys (4.8%)** are used by 2+ components and **all three are one-line definitions**: `statusRow` + `statusDot` (`SeriesRow` and `LibraryGridCard`), `empty` (the gate and `LibraryEmptyState`). **`WebFilterRow`’s 6 keys are sole-owned — a free cut.** `container` is the one key the gate shares with the parent’s own `return` (:509 vs :878). **Duplicated-key count under q4 (a) if every candidate moves: at most 4 keys, 4 lines.** Zero keys are unused anywhere. §2.5’s *“no clean cut through a 51-key object”* was measured on `recommend.tsx` (51 keys, 11 call sites, `muted` in five components) and **is false of `index.tsx`** (63 keys, 5 call sites). **(3) EDGE CASE 3 IS CONFIRMED AND THE YIELD IS THREE FUNCTIONS, 27 CODE LINES.** Of the nine derivations, **four are one-line wrappers over already-tested `src/domain/` code** — `reconcileRemaining`→`reconcileQueue`, `malLinkHasBeenLost`→`droppedFromSweep`, `pushTargetCount`→`buildPushTargets`, `rollupPhrase`→`progressPhrase`∘`libraryTotals` — and `destination` wraps `consentDestination`; `effectiveScope` is one ternary and `clearFilters` three `setState`s, so neither is pure. **Genuinely screen-local and pure: `filteredList` (12 code), `gridColumns` (10), `filterCounts` (5) = 27.** q3 (a)’s own worst case — *“two functions, 30 lines”* — is met almost exactly, and the step reports it rather than dressing it up. ⚠️ **`gridColumns` CARRIES A COST THE PRD DID NOT KNOW:** `src/domain/cardGrid.ts`’s header already names it — *“Not shared with the Library’s grid, which does its own column arithmetic inline (app/(tabs)/index.tsx’s `gridColumns`) … asked and decided 2026-11-14”* — so moving it **falsifies that sentence in a file nobody opening `index.tsx` would think to read** (`CLAUDE.md`: when you change how something works, the comments that describe it are part of the change), and that file’s own rule (*“`cardWidth` and `gap` are arguments, not constants read from here”*) makes the moved function take **five arguments for one expression**. Cheapest honest shape: it lands **in `cardGrid.ts` beside `gridWidthForCards`** and that header is corrected in the same commit. `filterCounts` takes the local `StatusFilter` type (`index.tsx`:69) with it. ⚠️ **(4) STEPS 2-4 TAKE OUT 99 OF 680 CODE LINES AND LEAVE 581 — 181 OVER CRITERION 1’S 400 — AND STEP 3 REDUCES `LibraryScreen` BY ZERO.** The component decomposes exactly, the parts summing to 680: hooks + 13 `useState` **31**, the nine derivations **37**, three MAL handlers **46**, the gate **72**, `syncSnackbar` **25**, `moreMenu` **87**, `handleRemove` **11**, `removeConfirmDialog` **19**, `pushConfirmDialog` **20**, the `isWideWeb` branch **166**, the main `return` **166**. **All four components step 3 moves are ALREADY sibling functions outside the 680**, so step 3 shrinks the *file* by 307 span lines and the *component* by nothing — each already takes a clean 4-5 prop interface and no `styles` prop, so the moves are cheap, but they are **not what criterion 1 measures.** The only remaining mass is JSX: the two render branches are **332 code lines, 49% of the component**, and ≤400 is unreachable without extracting at least one of them (680 − 99 − 166 = **415**, still over; both = **249**). **This goes back to the user** under §4’s own rule, and it is **not** *“step 1 found nothing worth moving”*: three seams are worth cutting and the ceiling still is not met. ⚠️ **(5) A FOURTH COMPONENT OVER 400 THAT THE PRD NEVER MEASURED, because §2 RANKED BY FILE AND CRITERION 1 IS ABOUT COMPONENTS.** Census of all **56** component functions in `app/`: four exceed 400 code lines — `LibraryScreen` **680**, `SeriesDetailScreen` **488**, `RecommendScreen` **486**, and **`AccountScreen` 462** (`app/onboarding/account.tsx`:164), which §2 never names because that file is **38,812 bytes / 764 lines**, under half the biggest — while holding **60% of itself in one component, the most concentrated of the four** (`index.tsx` is 44%). **So q6 (a)’s arm as worded — no component function in `app/` over 400 code lines — is RED on the day it is written**, for the two screens q2 (a) deliberately left out and one it never saw. That is a conflict between q2 (a) and q6 (a) rather than a defect in either, and it is **the fourth round running whose own framing was falsified by measuring it.** No code changed and no check — §8 gives step 1 none. ✅ **BOTH FINDINGS WENT BACK TO THE USER THE SAME DAY AND BOTH WERE DECIDED, and `prd/97` §3, q6, §8 step 5 and §9 carry the restatements, the PRD being the authority for a criterion and this heading not.** **(4) → KEEP STEPS 2-4 AND RESTATE CRITERION 1 TO WHAT THEY REACH: ≤600 code lines, expected landing 581**, with the two render branches kept as a **named, unbuilt candidate in “What is still owed”** rather than folded in — so the next round inherits a measurement and not a sweep, and the criterion is recorded as **weakened to what the work reaches**, not as a target met. **(5) → THE ARM ASSERTS A FLOOR OVER TODAY'S FOUR, NAMED**: no *new* `app/` component over 400, with `LibraryScreen`, `SeriesDetailScreen` 488, `RecommendScreen` 486 and `AccountScreen` 462 listed as **dated exceptions that may only shrink** — floor-shaped in both halves, green on landing, and each exception a standing record of unfinished work rather than a number the arm quietly tolerates. **Steps 2-6 are buildable again** and step 2 is the next code in this plan. · **SIGNED OFF 2026-12-26, THE DAY IT WAS WRITTEN — ALL SEVEN QUESTIONS AS RECOMMENDED.** q1 (a) `src/components/<screen>/`; q2 (a) `app/(tabs)/index.tsx` ALONE as a pilot; q3 (a) the pure derivation moves to `src/domain/` **first**; q4 (a) each extracted component gets its own `makeStyles`, with a duplicated-key count reported as a finding; q5 (a) a device walk of the Library screen with the **"before" read off the INSTALLED app** and that ordering trap stated first, not last; q6 (a) a new `__tests__/componentSize.test.ts` holding a **floor**, not a pin. **`CJ` IS SPENT** (q7, resolved by q5 (a)) — **the first letter to move in five rounds** — and it is **not in `CHECKS.md` yet**, a check being written there when its step lands. ~~**STEPS 1-6 ARE ALL BUILDABLE AND NONE IS BUILT**~~ — **STEP 1 IS BUILT (2026-12-26, at the head of this heading); STEPS 2-6 ARE NOT, and are now blocked on finding (4) rather than on code**; the sitting that signed this off and the sitting that built step 1 were both non-code sittings by the user's instruction. ~~⚠️ **STEP 1 IS A MEASUREMENT, NOT A REFACTOR** — count what actually crosses each candidate seam first — and **"step 1 found nothing worth moving" closes the plan**~~ — ✅ **RESOLVED 2026-12-26: it did NOT return that, and the plan is not closed.** Three seams are worth cutting; criterion 1 is still 181 code lines away. ⚠️ **ONE CLAIM IN THIS PRD WAS FALSE AND WAS CORRECTED WHILE q1 WAS BEING ASKED, BEFORE IT WAS ANSWERED.** §2.3 originally called `src/components/web/` *"a subdirectory whose members are not shared by 2+ screens either"* and offered that as q1 (a)'s precedent. **All three members are shared**: `WebShell` and `DetailHeroCard` by `app/series/preview.tsx` and `app/series/[id].tsx`, `WebSidebar` by `app/(tabs)/_layout.tsx` and `WebShell` itself. So `web/` licenses **grouping by concern inside `components/`** and **not** a single-screen component living there — which means **(a) and (c) both need the same relaxation of the `2+ screens` rule**, and **(b) was the only option that left it intact**. The user was shown the correction, the withdrawal of (a)'s precedent argument and (b)'s strengthening, and chose (a) anyway on the grouping argument: 13 extractions from `recommend.tsx` landing flat would take `src/components/` from 28 files to 41 with nothing saying which screen each belongs to. **Round fifty-nine's pick, chosen by the user from three candidates the round measured: this one (**fresh, brought by the round — the ninth running**), Phase 13's finding 1 carried in the pool, and this file's own **49 `# Plan N` sections at 461,725 bytes — 67.8% of its 681,416**, re-measured from round fifty-eight's 48/453,225/68.1% and **the floor moved up the same day, to 18 plans and 154,322 bytes** (plan 94 closed, plan 96's section was added). ⚠️ **THE ROUND'S OWN PITCH WAS FALSIFIED BY MEASURING IT, AND THE PRD RECORDS THAT ABOVE ITS PROBLEM STATEMENT — the fourth round running.** The candidate was put to the user as *"component functions of 973, 781 and 750 lines"*. Those spans are right and the **code** counts are **680 / 488 / 486** — `LibraryScreen` is 680, not 973 — because **~28% of every span and 30–32% of every one of the three files is comments**, which is `CLAUDE.md`'s comment convention being **kept**. **A line count cannot distinguish the convention working from a file sprawling**, and the pitch was wrong in the direction that made the finding look bigger. Subject: `app/(tabs)/index.tsx` (1,534 lines / 88,578 bytes), `app/series/[id].tsx` (1,221 / 68,402) and `app/(tabs)/recommend.tsx` (1,725 / 94,421), **styles only ~10% of each** because `makeStyles` keeps them to one object. **THE FINDING IS NOT SIZE: `LibraryScreen` IS TWO SCREENS WEARING ONE NAME.** `docs/layout.md` already records it in the map as a parenthetical — *"Library screen — AND the login-and-consent gate"* — and that gate is `index.tsx`:397-435, the thing every route in the app is routed around (*"the last four, and `series/*`, sit OUTSIDE `(tabs)/` on purpose: the gate is in `(tabs)/index.tsx` and would bounce them"*), sitting at the top of the longest component in the repo. **487 of its lines run before the first JSX**, and four more JSX fragments are assigned to local `const`s before the `return` at :877, so the 193-line `return` understates it. ⚠️ **AND THE CONSTRAINT NOBODY CAN ROUTE AROUND: every file under `app/` is a route** — `find app -type f` gives **17 files, 17 routes, not one non-route file** — so nothing can be colocated beside a route file and **every extraction lands in `src/`**, where `docs/layout.md` says `components/` is for *"small UI pieces shared by 2+ screens"* and **a component extracted from one screen is not shared by two.** That is **q1, a step-0 gate asked ALONE** — `src/components/<screen>/` on `src/components/web/`'s precedent, a new `src/screens/`, relaxing the rule flat, or **(d) decline, which is live**: the files are comprehensively commented, the app works, and §2's own correction cut the headline by 1.4×. **Recommendation is (a).** ✅ **ONE CRITERION IS MECHANICALLY HELD, which is rare here**: `__tests__/setupPointers.test.ts` has read `docs/layout.md` since 2026-12-19 (plan 87 step 4) and asserts paths **in both directions**, so a new `src/` directory the map does not name **fails the suite** — the fail-safe direction, for once. It does **not** read the map's prose, so q1's rule-sentence edit is still on the session. **Step 1 is a MEASUREMENT, not a refactor**, and *"step 1 found nothing worth moving"* closes the plan: the PRD does not know whether any seam is worth cutting, and names the two that may not be (the gate's prop count, and derivation that is already a thin wrapper over tested `src/domain/` code). ✅ **BOTH WERE MEASURED AND BOTH ANSWERED — findings (1) and (3) at the head: the gate costs ZERO props in and three values out, and the wrapper suspicion was RIGHT for four of the nine derivations plus `destination`, leaving three functions and 27 code lines.** **q3 is what turns a weak check into a real one** — pure derivation moving to `src/domain/` gains paper-derived Jest cases, where a pure refactor otherwise has nothing to demonstrate. **Two clearances, do not re-run:** the two `EntryRow`s are deliberate (`prd/12` §5 — nesting `IconButton`s inside an `accessibilityRole="button"` `Pressable` logged `validateDOMNesting` on every Detail render on web, and the shared row is legal only because `checkbox` is absent from react-native-web's `roleComponents` map), and `SectionHeader` is not a duplicate of `SectionLabel` (sticky `titleSmall` header vs. the app's one eyebrow treatment). **`CJ` CLAIMED CONDITIONALLY** (q7) — spent under q5 (a) or (c), returned under q5 (b). No migration, no deploy, no dependency, no Edge Function, no behaviour change, and **the comments are explicitly out of scope** — a file that comes out of this at 15% commented has failed, whatever its line count.

# Plan 96 — The citation that resolves to the wrong plan · ✅ **FINISHED 2026-12-27 — STEP 2, THE ARM, LANDED THE DAY AFTER THE OTHER THREE, AND ALL FIVE OF ITS MUTATIONS WERE CAUGHT.** Arm 11 of `__tests__/specsPointers.test.ts` under q2 (a), holding the step-1 statement: it asserts the bullet exists **exactly once**, sits in *"What to build next, and where the plan lives"* (the home q1 (a) picked), and still names all three sequences, the route as a title match against the `# Plan N —` headings, and the convergence at `prd/80` — criteria 2 and 3 in assertions rather than in prose. ⚠️ **THE READ IS ANCHORED TO A TOP-LEVEL BULLET OPENER (`^- \*\*`), WHICH IS EDGE CASE 6 TAKEN FROM PLAN 95'S SCAR**: an unanchored `indexOf` of the sentence would be satisfied by **this very heading**, which quotes it, and by the arm's own comment — plan 95's sentinel passed on the JSDoc that searched for it. **Mutations, all five caught, against the live `CLAUDE.md` restored from a scratchpad byte copy each time (43,434 bytes, 0 CRLF, sha256 verified back):** M1 delete the bullet, M2 drop `round` so two sequences are named, M3 delete the route sentence, M4 move the bullet two sections down, M5 a second copy in the same section. ⚠️ **M1's PREDICTION WAS WRONG ABOUT WHICH HALF FIRES** — both do, the count on zero sites and the content on an empty bullet — **and it is recorded beside the mutation rather than smoothed**, on plan 94 M6's precedent that a wrong prediction is what a mutation bar is for; **that is now the second consecutive plan whose wrong prediction landed in the non-vacuity half.** ⚠️ **AND A FIGURE IN THE ARM'S OWN COMMENT WAS FALSIFIED BY MEASURING IT:** a first draft wrote the section at **7,968 bytes** and this arm's own slice puts it at **5,559 characters / 5,599 bytes** (2026-12-27) — corrected before the commit, the fourth plan running to catch a size figure it had guessed. Gates: **`npx jest` 2,058 in 124 suites against criterion 5's floor of 2,054, up exactly the four `it`s**, `npx tsc --noEmit` clean, both edited files LF measured in bytes. **No check: the step's whole subject is a document, which constraint 3 bars as a class.** Step 3 did not arise under q3 (a). **q1 was put to the user ALONE at the step-0 gate, all four options, and (d) — declining — was live and not taken.** Then **q2 (a)** one arm in `__tests__/specsPointers.test.ts`, which will be **arm 11**; **q3 (a)** no backfill of the 33 PRDs that declare no plan; **q4 (a)** the rule, not the 29-row list; **q5 (a)** no fourth term pair in `docs/agents/domain.md`; **q6 (a)** one Standing-lessons entry, the **TWELFTH unswept surface**; **q7** accepted, so **NO LETTER and `CJ` stays free.** **Step 1 landed in `CLAUDE.md`'s "What to build next"** — `42,145 → 43,434` bytes, **+1,289** (`git cat-file -s`, 2026-12-26) — naming all three sequences, the convergence at `prd/80` so a reader of the recent PRDs is not left thinking their authors erred, the route (**title against the `# Plan N —` headings, by content**), and why arm 4 is structurally blind to this. ⚠️ **ONE FIGURE IN THE PRD IS CORRECTED BY BUILDING IT AND IS LEFT STANDING THERE**: §5 asked for *"sentences, not a section"* and q1 (a) for *"two or three sentences"*; what landed is a paragraph of 1,289 bytes, a **3.1%** increase — within the constraint, over the estimate, and named rather than reconciled. **Step 4's entry is distinguished from the eleventh in the entry itself** — the eleventh is a rule whose scope stopped at the `.md` boundary, this is a notation that had **no rule at all**, so its remedy is a definition rather than an extension. Gates: **`npx jest` 2,054 in 124 suites, `npx tsc --noEmit` clean**, every file LF measured in bytes. Nothing pushed. · Previously: **AWAITING SIGN-OFF, written 2026-12-26.** Round fifty-eight's pick, chosen by the user from three candidates the round measured: this one, this file's own **48 `# Plan N` sections at 453,225 bytes — 68.1% of its 665,124** — and Phase 13's finding 1 carried in the pool. **Brought by the round rather than inherited, the eighth running.** Subject: **the `prd/N` notation itself**, used **1,888 times across 284 files** (814 in `.ts`/`.tsx` over 200 files, 463 in this file, 416 in `prd/*.md`, 161 in other `.md`, 34 in `.sql`; measured 2026-12-26 as a raw string over four extensions, and ⚠️ **NOT comparable to arm 4's 600**, which counts comment prose only, skips `supabase/migrations` and excludes `<sha>:prd/N-` by a lookbehind — neither figure corrects the other, which is plan 95 step 4's lesson met again). ⚠️ **THE ROUND'S OWN PITCH WAS FALSIFIED BY MEASURING IT, AND THE PRD RECORDS THAT ABOVE ITS PROBLEM STATEMENT.** The candidate was put to the user as *"`prd/N` is a round number, not a plan number"*; it is neither. **Of the 23 PRDs that state their round, ZERO have a filename number equal to it**, so the file number is a **third sequence** — and the pitch was wrong in the direction that made the problem look smaller. **THE FINDING: 29 of 56 PRD files have a number that names a real but DIFFERENT plan**, and the worst pair mis-resolves both ways — `prd/47` is plan 61 while `# Plan 47` is *The icon that covers its own background* (`prd/33`'s plan), and `prd/61` is plan 75 while `# Plan 61` is *The cache anyone can write* (`prd/47`'s plan). **By title match: 32 diverge, 13 align, 11 the instrument could not resolve** — five of those 11 confirmed divergent by their own text, so **32 is a floor and not a pin** — and **all 13 aligned are `prd/80` or later**, so the two sequences converged at 80 and a session reading the five most recent PRDs learns the wrong rule. **Nothing in the four documents states which sequence `N` is**: six grep hits for *round number*/*PRD number*/*plan number* and none of them says it, while `CHECKS.md`:256 records a bite of the adjacent confusion in terms. **No test can see this** — arm 4 asks whether a citation *resolves*, and a number that reaches the wrong plan resolves. ⚠️ **AND THE REPO ALREADY BRUSHED IT INSIDE THAT ARM'S OWN HEADER**, which notes a site that *"cites 'plan 14' by plan number"* and never generalised it. **Seven questions, q1 asked ALONE as a step-0 gate** — `CLAUDE.md`, `GLOSSARY.md`, the citation key, or decline — **and (d), declining, is live**: nothing is red and all 1,888 citations resolve to something. **Recommendation is (a)**, because the failure is a reader of a *source comment* who may never open this file's citation key. ⚠️ **RENUMBERING IS OUT UNDER EVERY ANSWER** (criterion 4) — `CLAUDE.md` bans repairing a citation by substitution and doing it across the tree broke thirteen pointers on 2026-11-25; 1,888 citations is the blast radius. **DELETING A PRD IS ALSO OUT**, and the reason is this plan's own subject: the round's sweep produced a 24-row list of *"PRDs whose plan is finished, so delete them"* **by assuming the number was the plan number, and the list was wrong.** **NO CHECK LETTER under any answer** (q7), so `CJ` stays free — plan 83's precedent and `prd/87`'s, `89`'s, `90`'s, `91`'s, `92`'s, `93`'s, `94`'s and `95`'s. **No arm is deleted and no assertion weakened** (criterion 5, a floor and never a pin on today's tree). No migration, no deploy, no dependency, no Edge Function, no screen, no domain logic, and no source file outside `__tests__/`.

# Plan 95 — The eight rules under one name · ✅ **SIGNED OFF AND BUILT 2026-12-26, THE SAME DAY IT WAS WRITTEN — ALL SIX STEPS, AND THE PLAN IS FINISHED. NO LETTER TAKEN** (q7), so `CJ` stays free. **q1 (c)** at the step-0 gate, put to the user alone with all four shapes — keep the file and the name, fix what is false, write the home rule down — and **(d), declining, was live and not taken.** Then **q2 (a)** the rule goes in `CLAUDE.md`'s Conventions; **q3 (b)** the header becomes an index and each arm's reasoning moves beside it; **q4 (a)** one arm, asserting naming and not prose; **q5 (b)** the censuses dated and marked as floors; **q6** one Standing-lessons entry; **q7** accepted. ⚠️ **THE MUTATION BAR CAUGHT TWO DEFECTS IN THE ARM ITSELF BEFORE IT SHIPPED, AND THE FIRST IS THE DEFECT THE ARM EXISTS FOR SURVIVING ITS OWN DETECTOR.** Written over the whole 208-line header, M1 (drop `CHECKS.md` from the opening sentence) and M2 (misspell `SPECS.md` in it) were both **GREEN** — the numbered entries further down name every document in prose, so line 1 could go stale again and the arm would pass. **Narrowed to the scope sentence, M1 and M2 are RED, and that green-to-red flip is the window's whole proof.** Second: the sentinel appeared in the test that searched for it — with the header deleted, `indexOf('// Reads ')` fell through to the arm's own JSDoc, which quotes the string, and the non-vacuity assertion passed on the arm's own prose. **Now anchored with `startsWith` at index 0.** **Eight mutations across two rounds, one survivor left standing and recorded**: M6 removed the `^` anchor and the suite stayed green, because all three per-call reads pass a variable or a multi-segment path — **the anchor is insurance against an indented literal read nobody has written yet, not active protection**, which is plan 90's five-working-pointers lesson in a second form and the reason not to simplify it away. ⚠️ **AND STEP 4 ALMOST RE-DERIVED THE CENSUSES WITH THE WRONG INSTRUMENT.** A fresh sweep returned **671** path citations and **208** dangling against the header's 544 and 11, and **783** `prd/N` against 600 — **the second instrument was wrong, not the figures**, having swept whole non-comment lines and ignored `PATH_CITATION`'s lookbehind and `PRD_CITATION`'s `:` exclusion. **No figure was changed on its strength**, and the header now says these counts are not re-derivable by inspection. **Step 4 also CLOSED a question the file left open in terms** — *"whether a census figure should be written here at all is still open"* — the other way round from the guess that sentence made: `prd/36` bars a count written *instead of* a test, these are written *beside* the arm that computes them, so plan 91's rule governs. ⚠️ **TWO FIGURES IN THIS PLAN'S OWN PRD WERE FALSIFIED BY BUILDING IT:** q3 (b) priced the relocation at *"~13 KB"* where the numbered list is **5,476 bytes** (the 13 KB was the whole header, which is step 4's subject), and the step-1 narrative first credited the third and fourth document reads to plans 89 and 92 where the blobs say **plan 90 step 3 (`5b10a203`) and plan 93 step 3 (`efd14540`)**. Both corrected in the tree, both left standing in the PRD. **AND IT UNBLOCKS PLAN 94's STEP 5**, whose test arm that plan's own heading gates on this q1: under (c) the file keeps its name and `CLAUDE.md` now says that arm's home is this file. Gates: **`npx jest` 2,050 in 124 suites, up exactly the three `it`s arm 9 adds**, and `npx tsc --noEmit` clean. Six commits, each with a pathspec; one was blocked twice by a concurrent session's `index.lock` mid-way through plan 94 and **the lock was waited out rather than cleared**. · Previously: **AWAITING SIGN-OFF, written 2026-12-26.** Round fifty-seven's pick, chosen by the user from two candidates the round measured — this one and Phase 13's finding 1, the carried entry, re-measured the same day and holding exactly (zero `React.memo` in `app/` or `src/` against **13** inline `renderItem={` closures in **8** files). **Brought by the round rather than inherited, the seventh running**, and **the first in three rounds whose subject is a test file rather than a document.** Subject: **`__tests__/specsPointers.test.ts`**, born 2026-11-08 at **5,760 bytes with two arms**, both about `CLAUDE.md`'s "Where to read" table landing in `SPECS.md`. **Measured 2026-12-26: 84,724 bytes / 1,367 lines / 8 `describe`s / 33 tests — the LARGEST TEST FILE IN THE REPO**, ahead of `recommendations.test.ts` at 72,650, which tests the recommendation algorithm. **×14.7 in bytes and ×4 in arms in 48 days, and 55,478 bytes — 65.5% — landed in the five days 2026-12-19 to 24.** **Two of the eight arms are about the thing its name says** (6,041 bytes, **7.1%**); the header alone is **15,166 bytes across 208 lines, 17.9% of the file**. **It reads FOUR documents** (`CLAUDE.md`:147, `SPECS.md`:148, `build_plan.md`:157, `CHECKS.md`:166) plus the `prd/` directory and the source tree, **where every sibling reads one family** (`agentPointers` 4,830 B, `kindDeclaration` 6,888 B, `setupPointers` 11,442 B, `vendorFacts` 16,176 B). ⚠️ **AND ITS OPENING SENTENCE IS FALSE** — *"Reads CLAUDE.md, SPECS.md and the source tree"* — in the file whose own line 146 says *"a false claim about a mechanism is invisible to every test in this file."* **THE COST IS NOT THE SIZE, IT IS A HOME QUESTION RE-LITIGATED FIVE PLANS RUNNING WITH TWO PRECEDENTS POINTING OPPOSITE WAYS:** `prd/36` q3, `prd/87` q2 (which chose **a new file**), plan 89, `prd/90` q4, `prd/92` q3 and `prd/93` q4 — the last *"left open between plan 89's precedent and plan 87's"*. **The repo DOES state the convention** (`prd/87` q2: *"the existing guards are each one file per document family"*, and `build_plan.md`:1150 naming the three pairs) **and this file is its first named example and no longer satisfies it** — and ⚠️ **that sentence sits inside the State-of-play block PLAN 94 PROPOSES TO COMPRESS**, so the one written record of the rule could be deleted by the plan ahead of this one. **SECOND FINDING: its size has been written stale in THREE PRDs RUNNING** — `prd/92`:185 said *"50,959 bytes and five `describe`s"* (it held six), `prd/93`:329 corrected it to six and the file hit **seven** and then **eight** the same day, plan 92's heading said seventh then EIGHTH, and `prd/94`:127 says *"five `build_plan.md` anchors"* and lists **four**. **This is `prd/91`'s class and plan 91 SCOPED IT OUT BY NAME** — its scope is a figure a document writes about a *document's* own size — **so the rule was written 2026-12-19 and stops at the `.md` boundary**, which is q6's entry. **Seven questions, q1 asked ALONE as a step-0 gate** — split by document family, rename, fix-what-is-false-and-write-the-home-rule, or decline — **and (d), declining, is live**: nothing is red (33 passed in 2.671 s, 2026-12-26), nothing is broken for a user. **Recommendation is (c)**, because neither a split nor a rename pays the measured cost: a split separates the two helpers arms 1-3 share and needs **the first shared helper module in `__tests__/`** (124 files, all `.test.ts`, zero directories, zero non-test files), and a rename puts **96 citations** of the path in the tree — 94 across 15 Markdown files, 2 in sibling test headers — which is the plausible wrong edit in the repo whose rule is *"cite a file that exists"*. **NO CHECK LETTER under any answer** (q7), so `CJ` stays free — plan 83's precedent and `prd/87`'s, `prd/89`'s, `prd/90`'s, `prd/91`'s, `prd/92`'s, `prd/93`'s and `prd/94`'s. **No arm is deleted and no assertion weakened under any answer** (criterion 3, a floor of 2,047 tests and never a pin). No migration, no deploy, no dependency, no Edge Function, no screen, no domain logic, and no source file outside `__tests__/`.

# Plan 94 — The banner that grew back · ✅ **SIGNED OFF AND BUILT 2026-12-26, ALL SEVEN QUESTIONS AS RECOMMENDED AND ALL FIVE BUILDABLE STEPS — STEP 5 LANDED LAST, IN A CODING SITTING, AND THE PLAN IS FINISHED. NO LETTER TAKEN** (q7), so `CJ` stays free. **STEP 5 WAITED ON PLAN 95's q1 AND WAS BUILT THE MOMENT IT CLEARED**: under (c) `__tests__/specsPointers.test.ts` keeps its name and `CLAUDE.md`'s Conventions now say that arm's home is that file, so q6 (a) went in as **arm 10** rather than into a new file. **The arm bans a FORM** — the State-of-play block may hold at most one claim of the form *"continue means / is now / moved to X"*, and the preamble is where it lives — **and q6 (b)'s byte ceiling stays declined**, edge case 8's reasoning being that a size bound comes due on the next legitimate paragraph and then gets "fixed" by editing the test. **"At most one", never "exactly one"**: a preamble that names what to build without using the three verbs is a good answer and must not go red, so the arm proves nothing about whether an answer exists. **SEVEN MUTATIONS, SIX CAUGHT, ONE SURVIVOR RECORDED, ONE WRONG PREDICTION.** M1 (restore the plan-59 heading below the live one) and M2 (move the live claim out of the preamble, count still one) are the two halves — **M2 is the state the block spent 29 days in, and a count-only arm would have passed it.** M3 and M4 measure the verb list and the optional quoting. M5 (no claim at all) is GREEN by specification. ⚠️ **M6 was CAUGHT TWICE and the prediction about which half caught it was WRONG**: the `-1` preamble fallback, written as a guard against a silent half-disarm, makes the assertion red as well as the non-vacuity arm — recorded in the arm rather than smoothed over, and had the fallback been `text.length` the arm would have been the weaker one predicted. ⚠️ **M7 IS THE SURVIVOR: a claim written in the unquoted region BELOW the block is invisible to this arm**, and the scope is not widened because this plan's own heading and `prd/94` both quote the form legitimately and would go red — plan 90's lesson in a third form, the boundary that makes an arm quiet being the boundary that makes it correct. **No mention exemption, which is plan 93's precedent taken on purpose**: the pre-cut file's own mention of the form *would* have fired and step 3 reworded it. **Each mutation ran against the live `build_plan.md` and was restored from a byte copy, sha256 verified back to 665,124 bytes and 0 CRLF every time; the file was byte-identical and was not in step 5's commit.** The header's arm index goes 9 → 10 and *"Arm 9, at the foot of this file"* loses the positional clause arm 10 falsifies. Gates: `npx jest` **2,054 in 124 suites, up exactly the four `it`s arm 10 adds**, and `npx tsc --noEmit` clean. **STEP 6 IS CLOSED AND SO IS THE PLAN, 2026-12-26: THE USER CHOSE TO HOLD `prd/94` BACK RATHER THAN DELETE IT**, against the step's own default of deleting with a citation-key row. It is a third entry under *"Two are held back"* — now **Three** — and the heading there is rewritten rather than appended to, which is that section's own rule for a count that moved. **THE CUT LANDED: the State-of-play block is 20,771 bytes / 241 lines / 9 sections, from 313,283 / 3,532 / 65 — a 93.4% reduction**, and `build_plan.md` is **656,213 bytes**, from 929,052. **Criterion 2 is met with room: the block is now a tenth of the 198,248-byte banner it was created to replace, and under a quarter of the 90,613 it started at.** What went: **57 dated sitting sections (247,146 bytes)**, the **34,716-byte candidate pool that declared itself empty**, **11,191 bytes of spent letter trail**, and **10,570 bytes of the "One PRD per sitting" block**. What stayed: the live answer, the rules, and every clearance. **Six of the seven "continue means" claims are gone and the one that remains is the first thing in the file**, which is criterion 1. · ⚠️ **STEP 4 LANDED AS ONE COMMIT, NOT THE TWO THE PRD ASKED FOR, and it is named rather than quietly merged**: q3 and q4 are edits to adjacent sections of one file with a concurrent session live in the tree, which is the identical ground plan 92 gave for landing its steps 1, 2 and 4 together. The seventh collision's rule — two *unrelated* changes do not share a heading — is not breached, because both are the same decision applied to two spent structures. · ⚠️ **STEP 4 ALSO SWEPT THE POOL, WHICH STEP 1 DID NOT, AND FOUND A THIRD CLASS q4 (a) DOES NOT NAME.** That answer said "move the two live notes and retire the section"; the section also held **eight sweeps already paid for and recorded as CLEARED** — `security definer` (exactly one, and correct), RLS on all 11 tables, the share slug's non-enumerability, no `TODO`/`FIXME`/`XXX`/`HACK`, every exported `src/domain/` function tested, and more. **That is live negative knowledge, not candidate state**, so it is kept in the retired section's replacement rather than moved or deleted — a round that re-runs one of those spends its sitting confirming a clearance. **A PRD's Scope list is a sweep that has already happened once; it is not the sweep** (the seventh standing lesson, proving itself inside the plan that cites it). · **SIGNED OFF 2026-12-26, ALL SEVEN QUESTIONS AS RECOMMENDED — and STEP 1 RAN the same day. NO LETTER TAKEN** (q7), so `CJ` stays free. **q1 (a)** at the step-0 gate, put to the user alone — compress the dated sitting logs the way 2026-11-27 did — with **(d), declining outright, live and not taken.** Then **q2 (a)** six "continue means" claims deleted and the live one moved into the preamble; **q3 (a)** the letter trail SPLIT as plan 93 split `CHECKS.md`'s, not cut; **q4 (a)** the pool's two live notes rehomed to "What is still owed" and the section retired to a pointer; **q5 (a)** the "One PRD per sitting" block stripped to its live state plus one Standing-lessons entry; **q6 (a)** a test that bans a FORM, not a bound on a SIZE; **q7** accepted.
⚠️ **THE PREMISE STRENGTHENED DURING ITS OWN SIGN-OFF, measured rather than asserted.** Re-read at `97d90d3` on 2026-12-26, two days after the PRD was written: the block is **313,283 bytes / 3,532 lines / 65 sections / 93 ⚠️**, up **5,736 bytes, 49 lines and one whole section**, and `build_plan.md` is **929,052 bytes**, up 12,335. **The PRD's own log figures are therefore stale by two days and are corrected here: 57 log sections / 247,146 bytes / 73 ⚠️**, against the 56 / 243,737 it states, with live at 7 / 30,711 and the pool unchanged at 34,716. A figure in a document about accretion accreted; **re-measure before step 3 rather than working from either number.**
⚠️ **STEP 1 FOUND THE ONE THING THAT GATES STEP 3, AND IT IS EXACTLY WHAT EDGE CASE 1 WAS WRITTEN FOR: THIS REPO'S ENTIRE CONCURRENT-WRITE PROTOCOL LIVES IN THE BLOCK AND NOWHERE ELSE.** Counted across the whole file: **`pathspec` 10 occurrences, `--only` 9, `git add -A` 5, `git commit -F - --` 3 — every single one inside the State-of-play block, ZERO anywhere else in this file, and ZERO in `CLAUDE.md`** (which mentions neither `git add`, nor a pathspec, nor a concurrent session). **Nine collisions paid for that protocol** and q1 (a) as written would delete the only statement of it. What is at risk is not narrative: that `git add -A` is unsafe here (5th); that **`git add <your own paths>` into a SHARED index is also unsafe**, which is the counterintuitive half (6th); that the safe form is a pathspec commit (6th); that **the pathspec form protects the committer and not the file**, so it fails in the other direction too (7th and 9th); that a shared file a step does not need should be left out of the commit entirely (8th sitting); that shared history is not rewritten under a live session (the `a0f0f8e` precedent); and the 9th's quietest form, that **a grep of a file another session holds open returns a plausible number rather than an error**. **So step 3 is GATED on promoting this, and WHERE it goes — `## Standing lessons` or `CLAUDE.md` — is a decision for the user, not a session**, q5's single lesson being spoken for by the One-PRD block.
**A second sole-home item, smaller and real:** the measurement trap that **`awk` under Git Bash STRIPS CR, so it cannot measure line endings** — one occurrence, banner only. Standing lessons' source-text-test entry covers CRLF **inside a test**, not how to measure a file, and `CLAUDE.md` says nothing about either.
**What step 1 CLEARED, so step 3 need not carry it** — the half of the sweep worth as much as the finds. **All six `docs/research/` files the block names still exist** (`aria-state-attributes`, `mal-4b-notice`, `mal-api-v2-fields`, `pgsql-http-timeout`, `react-native-accessible-descendants`, `supabase-anonymous-signin-limits`), so every vendor finding in the logs is homed where "Vendor facts" says it should be. **The forms-of-the-lesson counter is enumerated in the abstract** by the ninth-form Standing lesson (*"a candidate's claim, cost, hazard, deciding fact, a plan's trigger, a signed answer's premise"*), so the individual cases in the logs are instances and not the rule. **Plan 83's per-section byte derivation** — the route behind `CLAUDE.md`'s 85% — sits in plan 83's own heading, outside the block. And **the accessibility premise** (`prd/19`:69 unsourced, `meterAnnouncement`'s three call sites) is held by the register's round-forty-five entry, not by the log that found it. **Edge case 2 resolves cheaply:** the five ordinal citations in `prd/88` and `prd/89` name the seventh, eighth, eleventh and twelfth non-code sittings, and all five are **attributions rather than facts** — the one rule among them (*update this block and the letter line in the same commit as the PRD*) survives q5 (a) in the block itself — so step 3's own "one dated line each where something cites them" arm discharges criterion 6 without keeping a section. ⚠️ **THE GATE IS CLEARED, 2026-12-26: the user chose BOTH homes, and the promotion LANDED before any deletion ran.** `CLAUDE.md` gains a **"Committing — two sessions work this repo at once"** section holding the rules (never `git add -A`, never `git add` your own paths either, commit with a pathspec, re-read a shared file on disk before writing and `git diff` it before committing, a mid-write read returns a plausible number, leave a shared file out of a commit that does not need it, never rewrite shared history under a live session, measure line endings by reading bytes), and `## Standing lessons` gains the **ninth unswept surface** holding the nine cases as a pointer list to their commits — `3d45b2c`/`a0f0f8e`, `c6f8ef7`/`de79f7c`, `167ed11`/`973994c`, `44f2f91` — **not a retelling**, the eighth's own record having said *"do not write a second account of it here"*. The duplication q5's sixth lesson warns about is accepted on a stated ground: **one place carries the RULE and the other the EVIDENCE**, which is not the same claim written twice. ⚠️ **AND THE PROTOCOL PROVED ITSELF WHILE BEING WRITTEN:** a concurrent session committed round fifty-seven's PRD (`c5e5102`) mid-sitting, and it was caught **by a byte count of `build_plan.md`, not by `git status`, which was clean** — the quietest form, observed for the second time in three days. ⚠️ **STEP 5'S TEST ARM IS NOW ENTANGLED WITH PLAN 95 AND MUST NOT BE BUILT AHEAD OF IT.** q6 (a) named `__tests__/specsPointers.test.ts` as the arm's home; `prd/95` (round fifty-seven, written the same day) is *about* that file being eight rules under one name, and **its q1 is a step-0 gate deciding where such an arm belongs**. A coding sitting that builds q6 (a) into that file before plan 95's q1 is answered is adding a ninth arm to the file whose arm count is the subject — so **step 5 waits on plan 95's q1**, and this is a gate stated in this file, which means `prd/95` outranks it and is the thing to open. · Previously: **AWAITING SIGN-OFF, written 2026-12-24.** Round fifty-six's pick, **brought by the round rather than inherited — the sixth running taken from a measured document rather than from "What is still owed"**, and the second running whose subject is a document this repo reads every session. Subject: **`build_plan.md`'s State-of-play block**, the structure created on 2026-11-27 to replace a running banner, whose own first instruction is *"Keep this block short."* **Measured at `efd1454`: 307,547 bytes / 3,483 lines / 64 `> ###` sections / 90 ⚠️ — against the 198,248-byte / 2,273-line / 9-section banner the user ordered cut and the 90,613 bytes that replaced it. ×3.39 in bytes, ×3.32 in lines, ×3.56 in sections, in 27 days, and 1.55× the banner it replaced.** `build_plan.md` is **916,717 bytes**, against 738,855 before the compression and 361,292 after — so the file is **24% larger than the thing the cut was made to shrink**. **79.4% of the block (56 sections, 243,737 bytes) is dated sitting logs**; **9.2% (7 sections, 28,385 bytes) is live and operative**; **11.3% (34,716 bytes) is a candidate pool that says in terms that it is empty**; and the preamble carrying the "keep it short" rule is **645 bytes, 0.2% of the block it governs**. **The block answers "what does continue mean" SEVEN times and the live answer is 2,219 lines below the first**, which is an undated `> ###` heading naming plan 59. **And this file holds the letter trail plan 93 split out of `CHECKS.md` hours earlier and nobody looked at** — 13,997 bytes across 111 lines, its heading line alone 4,374 bytes with 22 appended claims and 31 struck letters, plus 16 spent per-letter paragraphs, whose entire operative content is the word `CJ`. **Seven questions, q1 asked ALONE as a step-0 gate** — compress the logs, the harder cut, restructure without deleting, or decline — **and (d), declining, is a live option**: nothing is red, nothing is broken for a user, and `git log` holds the lot. **NO CHECK LETTER under any answer** (q7), so `CJ` stays free — plan 83's precedent and `prd/87`'s, `prd/89`'s, `prd/90`'s, `prd/91`'s, `prd/92`'s and `prd/93`'s. ⚠️ **TWO FIGURES THE ROUND'S OWN MEASUREMENT FALSIFIED, AND ONE IS IN THE SENTENCE THAT JUSTIFIES THE BLOCK'S EXISTENCE:** the preamble says it replaced *"a 1,325-line running banner"* where `cd147a8^` holds **2,273** lines — `prd/91`'s class exactly, a figure about a document's own size with no date and no route — and the "One PRD per sitting" block said *"three candidates are left unpicked"*, named **two**, one of which **plan 93 had spent hours before the sentence was written**, and then ended mid-clause. **That second one is REPLACED in the same commit as this PRD rather than corrected above itself**, which is the remedy this plan's whole subject argues for; the 1,325 is step 2's. ⚠️ **AND THE MECHANISM WAS CAUGHT IN THE ACT:** the seventh "continue means" claim was struck and rewritten **by a concurrent session while this PRD was being measured** (`efd1454`, plan 93 step 3), and the six above it did not move — an append leaving readers behind, observed rather than reconstructed. **No test reads this block at all**: `__tests__/specsPointers.test.ts`'s four `build_plan.md` anchors are the register, the finished list, the citation key and the `# Plan N` headings, so the block is the one part of this file nothing checks, which is both why it grew and why cutting it cannot go red. No migration, no deploy, no dependency, no Edge Function, no screen, no domain logic, and no source file outside `__tests__/` under any answer.

# Plan 93 — The newest check, nine times over · ✅ **SIGNED OFF AND BUILT 2026-12-24, ALL SEVEN QUESTIONS AS RECOMMENDED AND ALL FOUR STEPS — STEP 3 LANDED LAST, IN A CODING SITTING, AND THE PLAN IS FINISHED. NO LETTER TAKEN AND THIS HEADING NAMES NONE** (plan 92's says why). **q1 (a)** at the step-0 gate, put to the user alone — delete the superlative clause and keep the sentence, at all ten sites — with **(e), declining, live and not taken.** Then **q2 (a)** the trail is SPLIT rather than cut; **q3 (a)** the frozen subset is dated, not deleted; **q4 (b)** the STRICT arm, no superlative at all; **q5 (a)** the ordering stays and is named; **q6 (a)** one Standing-lessons entry; **q7** accepted. **`CHECKS.md` now holds ZERO of the three banned forms** — `newest`, `most recent`, `latest` — measured after the edit, so step 3's arm would be green on arrival rather than needing the file fixed under it. **STEP 3 BUILT 2026-12-24 AND THAT PREDICTION HELD: the arm was GREEN ON ARRIVAL**, so the mutation bar is the whole of its evidence — **five mutations, four caught, one wrong prediction, no survivors**, each run against the live `CHECKS.md` and restored from a byte copy (hash back to `01e15b2`, 302,687 bytes, 0 CRLF, re-measured every time). **Its home is `__tests__/specsPointers.test.ts`, not a new `checksPointers.test.ts`** — q4 left that open between plan 89's precedent and plan 87's, and the existing file won because it already reads three of the four documents a rule here can live in; this is the first arm in it to open `CHECKS.md` at all. **M2 is the mutation that earns q4 (b) over q4 (a)**: a *dated* superlative is caught too, which (a) would have allowed. ⚠️ **THE WRONG PREDICTION WAS IN THE NON-VACUITY ARM, AND IT IS A RULE THIS FILE ALREADY HOLDS APPLIED TO THE WRONG KIND OF FIGURE.** It was first written to pin the checkbox count at **96 exactly**, on the register-duplicate arm's reasoning that a changed count is an event somebody should have to look at. **That is right for a pair that groups and wrong for a count this project is supposed to move** — plan 92 made `CHECKS.md` the place a tick lands, so every passing check edits one of those 96 lines and every new letter adds one, and a pinned 96 would go red on the next check written for a reason with nothing to do with superlatives. The repair would then be to edit the test, which is how an arm gets disarmed. **It pins a floor instead**, and the floor is what proves the reader holds `CHECKS.md` rather than an empty string. **`prd/93` IS HELD BACK RATHER THAN DELETED**, the `prd/91` precedent exactly: the new arm's header reasons about this plan in terms, a deletion needs a citation-key row in the same commit or plan 90's own arm goes red, and deletion was in no step's scope. Gate: `npx jest` **2,039 in 124 suites green**, up **exactly three** — the arm's three `it`s and nothing else — and `npx tsc --noEmit` clean. **`CHECKS.md` is byte-identical to its pre-step-3 state**, so criterion 5's 41/55/96 split is untouched by this step. ⚠️ **THE RULE'S OWN ANNOUNCING SENTENCE TRIPPED THE RULE, AND WAS REWORDED RATHER THAN EXEMPTED.** q5 (a)'s new sentence first read *"They are listed newest-first … no sentence here says which is newest"* — a MENTION of the banned form, not a use, and exactly the mention-vs-use case `prd/92`'s own parser had to carve an exemption for. It now reads *"listed in reverse order of when they were written"* and says in terms that it avoids the form it is retiring, **because an exemption carved for the sentence announcing a rule is the first crack in it.** ⚠️ **AND THIS PRD'S ⚠️ COUNT WAS WRONG BY SEVEN, FOUND WHILE BUILDING STEP 2:** it said the trail carries **three** collision records; it carries **ten** — three in the 4,081-byte head, **seven in the 11,870-byte tail** — and the three was the head alone, the same scoping error that made the trail "4,082 bytes" in the first place. **It strengthens q2 (a) rather than weakening it:** the split leaves seven of the ten in the file and puts three behind a pointer, where a full cut would have moved all ten. **The head is retired to `git show 7b3bd05:CHECKS.md`, a pointer verified by CONTENT** (`CLAUDE.md`'s rule), not regenerated from `git log`. **One boundary call is left alone and named rather than taken silently:** the *"CORRECTED 2026-11-30"* note sits between head and tail and is superseded too, but q2 (a) named the head precisely and this is not it. · Previously: **AWAITING SIGN-OFF, written 2026-12-24.** Round fifty-five's pick, chosen by the user from **four candidates the round measured** — this one, the letter trail alone, the superlatives alone, and Phase 13's `React.memo` finding — and **the fifth running taken from a measured document rather than from "What is still owed"**. Subject: **how `CHECKS.md` orients a reader**, in the file plan 92 made the authority for check state nine hours earlier the same day. Seven questions, **q1 asked alone as a step-0 gate** — it decides the remedy for a *form of sentence* rather than ten edits — and **(e), declining outright, is a live option**, because nothing is broken for a user and a reader who scrolls past the prose reaches a correct list. **NO LETTER UNDER ANY ANSWER, and this heading names none** (q7, and plan 92's heading says why): the subject is one document and every gate is mechanical. No migration, no deploy, no dependency, no Edge Function, no screen, no domain logic, and no source file outside `__tests__/`.

**THE CANDIDATE NOTE WAS WRONG BY 4.2× ON ITS HEADLINE FIGURE, AND THE CAUSE IS THE INSTRUMENT.** Round fifty-three recorded the letter trail as *"one paragraph of **4,082 bytes**"*. It is **two** paragraphs — line 21 at **4,081 bytes**, which is the one it measured, and **line 28 at 11,870**, which it never saw — so lines 14-28 come to **17,149 bytes**. **And the trail is not uniformly stale, which is what decides the remedy:** its tail was written TODAY and records `CH`, `CI` and the ninth collision correctly, so a wholesale cut would delete working records. Its ordinals run sixteenth to thirty-eighth with none missing and **one inversion** — the thirty-fourth is written before the thirty-third.

**TEN SUPERLATIVES, NINE FALSE, AND THE ROUND'S OWN FIRST COUNT OF SEVEN WAS ALSO AN INSTRUMENT ERROR.** `grep -c 'is the newest'` returns seven and misses *"the newest is `BU`"* and *"The three newest are"* — `prd/90`'s lesson reaching a third surface. The file answers "which check is newest" ten times with eight different answers; the true answer is `CI`. **Six sit in one fifteen-line stretch** (:130-:144) and **three inside one section** (:536's *"Not part of the gate"*), which therefore contradicts itself twice without leaving it. ⚠️ **One of the ten is arguably RIGHT and it is the most instructive:** :538's *"the newest is `BU`"* is true of its own section and false of the file, and the sentence does not say which it means — **a superlative with an unstated scope is not a fact that went stale, it is a fact that was never checkable**, which is why q1 is about a form of sentence.

**A THIRD FROZEN SUBSET OF THE OPEN SET, and it survived plan 92's own sitting.** `CHECKS.md`:17-19 says *"`AI` … and `AL` … are the two lettered checks OPEN"*, unmarked and present-tense, against **41 open**. Both letters are still open, so it is wrong about nothing it names — the same shape as the two lists plan 92 deleted hours before, in a file that plan edited twice and whose Scope did not reach :17-19.

**What it does NOT claim, stated because the last three rounds each had to:** nothing is broken for a user, and **no check's state is wrong anywhere.** All 96 checkbox lines were re-read — 41 open, 55 ticked, no letter with two entries, none both open and ticked — and the letter arithmetic closes against `prd/92`'s reading. The defect is entirely in prose a reader passes on the way to a correct list.

`prd/93-the-newest-check-nine-times-over.md`.

# Plan 92 — The tick with nowhere to land · ✅ **SIGNED OFF 2026-12-24, ALL SEVEN QUESTIONS AS RECOMMENDED, ALL FOUR STEPS BUILT 2026-12-24 — steps 1, 2 and 4 in the sign-off sitting and STEP 3 IN A CODING SITTING THE SAME DAY, SO THE PLAN IS FINISHED AND HANDS OVER NO CHECK.** **Step 3 is a SEVENTH `describe` in `__tests__/specsPointers.test.ts`, three arms and eight `it`s** (2,047 tests from 2,039, 124 suites, typecheck clean, no source file touched). ⚠️ **ARM 1 IS NOT THE DETECTOR `prd/92` SPECIFIES, and the deviation is on the test’s own header rather than hidden.** The PRD’s form — any *sentence* naming `build_plan.md` together with tick/untick — **is red on fourteen sentences today and would be red forever**, because the documents that DESCRIBE this defect name both in the same breath: `prd/92`’s Problem section, its success criterion 2, its own description of this arm, and this very heading quoting all of it. **A plan cannot write a test its own text fails.** The arm bans the DIRECTIVE FORM instead — a bare `tick`/`untick`, a pronoun object, an `in`/`into` whose destination is `build_plan.md` — which is the shape all three real defect sentences had and none of the fourteen descriptions has; `prd/93` q4 (b)’s move, reached independently. Five live sites are found and all five are exemptions, each earned by a site in the tree. **ARM 4 stays declined** and **arm 2 detects a RUN rather than a letter**, so the one letter the repaired heading still names (`AY`) is correctly not a list. ⚠️ **NINE MUTATIONS, NO SURVIVORS, TWO WRONG PREDICTIONS — and the two are ONE SHAPE: a non-vacuity assertion over-fitted to the tree as it stood that morning.** M1’s first run failed a second test because the non-vacuity arm asserted *every* directive found is exempt, which **restates a conditional arm unconditionally** and would have gone red on the day a gate is legitimately rebuilt — edge case 5 defeated from inside. And M8’s second half wrote all 41 open letters into the heading: arm 2 went green and the region bound (*"fewer than five backticked letters"*) went red, **a non-vacuity assertion forbidding the very state its own arm permits.** Both are plan 93’s wrong prediction three commits earlier in a third and fourth form. **M6 is the one that paid for itself before shipping**: without a newline bound, arm 3’s pass-claim window returns `BT` and `BG` — both OPEN — from two hard-wrapped paragraphs where a pass claim ends one line and an unrelated letter opens the next, so the arm would have been red on arrival on two false positives. **Every mutated file was restored from a byte copy and re-verified by length, `\r\n` count and SHA-256 prefix**; `prd/27` is CRLF (389 in 28,238 B) and was written through a byte-mode read and write, which is constraint 3 doing its job. **And the PRD’s own count of the host file was stale by one**: constraint 5 says five `describe`s, it held six by the time step 3 was reached, so this is the seventh — left standing in the PRD and corrected in the test header. **NO LETTER TAKEN — AND THIS HEADING DELIBERATELY NAMES NO LETTER AS THE ONE IT RETURNS. It said `CH`, then `CI`, and both were overtaken inside this single sitting: a concurrent session spent `CH` on plan 42 step 3 hours before this sign-off and `CI` on plan 42 step 4 hours after it. The letter line is the authority for which letter is next and this heading is not, so naming one here buys nothing and goes stale by the hour — `prd/91`'s rule reaching the same place from a second direction: a figure another session can move is not a figure to restate.** **q1 (a)** at the step-0 gate, put to the user alone — `CHECKS.md` is the single authority for a check's **state**, `build_plan.md` for what a check *is* and which plan owes it, recorded as prose; **(d), declining, was live and was not taken.** Then **q2 (a)** both headline lists lose their letters rather than being regenerated; **q3 (a)** a sixth `describe` in `__tests__/specsPointers.test.ts` with arms 1-3 and arm 4 declined; **q4 (b)** plan 41 step 3 is cited through its archive pointer and reported inside `AR`; **q5 (a)** one Standing-lessons entry; **q6 (a)** the false self-description corrected in place and dated, not struck; **q7** accepted. ⚠️ **A FOURTH SITE OF THE DEFECT WAS FOUND BY SWEEPING AND IS NOT IN THIS PRD'S SCOPE LIST:** `CHECKS.md`:3-6 called itself *"a readable view of `build_plan.md`'s check gate, not a second source of truth"* and told a reader a pass *"gets ticked here and in `build_plan.md`"*. The Scope section names `CHECKS.md`:120 alone; **success criterion 2 reaches this one**, and it is the first thing a user reads in the file this plan makes the authority — **q5's own lesson, applied in the sitting that signed q5 off.** ⚠️ **AND ONE SCOPE-OUT ITEM WAS ALREADY DONE:** the stale register entry this PRD calls *"still carrying no PROMOTED marker"* at `build_plan.md`:4388 now reads *"✅ CLOSED 2026-12-16 — BUILT"* with the promotion note kept behind `Previously:`, so step 4's last bullet was discharged by someone else before it was reached. ⚠️ **TWO OF THIS PRD'S OWN FIGURES HAD MOVED BY THE SIGN-OFF, AND BOTH BY ORDINARY WORK RATHER THAN DRIFT:** `CHECKS.md` is **41 open / 55 ticked** (96 checkbox lines), not 42/52 — three ticks landed 2026-12-24 (`CB`, `BH`, `CC`, `b79e0b4`) and `CH` and `CI` were written the same day; the arithmetic closes, 42 − 3 + 2 = 41 and 52 + 3 = 55. ⚠️ **This heading said 40 for one commit, and the error is worth keeping because of HOW it happened: the count was read while a concurrent session was still writing `CI`'s body into the file.** A grep of a file another session holds open is a measurement of a half-written state, and it returns a plausible number rather than an error — which is the ninth collision's hazard in its quietest form. And `__tests__/specsPointers.test.ts` already holds **six** `describe`s, not the five Constraint 5 states, so step 3's arm is a **seventh**. **Step 3 is deferred to a coding sitting at the user's instruction**, this one being non-code by request. ⚠️ **Steps 1, 2 and 4 are ONE commit, not the three the PRD's step split implies**, and this heading claimed three for the length of one commit before being corrected by its own author: all three steps touch `build_plan.md`, and a concurrent session was working in the tree, so splitting them meant index surgery beside live work. **The one requirement that is NOT a stylistic preference was met** — step 2's `build_plan.md` heading and `prd/27`:375 moved together, because the PRD governs on a conflict and repairing only the plan heading would leave the dead instruction in force. · Previously: **AWAITING SIGN-OFF, written 2026-12-21.** Round fifty-four's pick, taken from the two candidates round fifty-three measured and left, and **the fourth running taken from a measured document rather than from "What is still owed"**. Seven questions, **q1 asked alone as a step-0 gate** — it decides which document is the authority for check state, and **(d), declining outright, is a live option** because nothing here is broken for a user and the two files agree on every letter today. **NO LETTER under any answer but q4 (a)**, the subject being three documents, two PRD sentences and one test file, and every gate mechanical (`npx jest`, `npx tsc --noEmit`, `git cat-file -s`) — plan 83's precedent, and `prd/87`'s, `prd/89`'s, `prd/90`'s and `prd/91`'s. So `CH` stays free unless q4 (a) spends it. No migration, no deploy, no new dependency, no Edge Function, no screen, no domain logic, and no source file at all outside `__tests__/`.

**THE FINDING THE CANDIDATE NOTE DID NOT HAVE: `CLAUDE.md`:64 tells a session to tick a passed check "in `CHECKS.md` and in `build_plan.md`'s gate together", and that gate has held no tickable line since 2026-11-27.** The sentence was written 2026-11-10 (`20a2535`) when this file held **39** `- [ ]`/`- [x]` lines; `cd147a8` compressed the gate and took all 39 with it, and this file holds **zero** today, 24 days on. So the rule is unexecutable in its first half, and its second half — *"`build_plan.md` wins and `CHECKS.md` is corrected"* — names as authority a file with no check state in the form the rule is written over. What this file actually records is a pass **in prose**, in the owning plan's heading, which no rule here describes.

**And the consequence is not cosmetic: plan 41's one remaining step cannot be carried out as written.** Its step 3 is *"gate line 9, re-run"* and `prd/27`:375 says to untick it *"in `build_plan.md` and `CHECKS.md` together"* — gate line 9 now exists only in `git show fbd945d:build_plan.md`, and `CHECKS.md` has no numbered line 9 (its eight ticked numbered checks are 13, 14, 15, 19, 28, 29, 35 and 37). ⚠️ **The repair is one edit in two files, because under `CLAUDE.md`'s own rule the PRD wins on a conflict** — correcting this file's plan 41 heading and leaving `prd/27`:375 alone leaves the dead instruction governing. `prd/41`:442 carries the same dead sentence with nothing blocked behind it.

**THREE aggregate lists say what is open and no two agree, and the candidate note named only one of them.** `CHECKS.md`:120's "What is left" heading names **14** letters, newest `BB` (2026-11-27); this file's block at :1919 says *"Fourteen checks are open"* and lists **16**, newest `BE` (2026-11-29); `CHECKS.md`'s body holds **42** `- [ ]` lines, newest `CG`. The two headline lists omit **28** and **26** open checks — both are frozen subsets rather than wrong about any letter they name, which is why nothing went red. **`CHECKS.md`:120 is the one a user reads first and the note does not mention it.** This file's :1930 also states a fact about itself that is false — *"every `- [x]` here is a pass already reported"*, where there are none; it was true until the compression three lines of heading above it.

**Re-measured 2026-12-21, and the note's own figures had moved:** 41 open / 51 ticked is now **42 / 52** (`AK` gained its body when plan 73 finished 2026-12-20). The letter arithmetic closes exactly — `A`..`CG` is 85, **83 have a checkbox line**, and the two with none are **`BN` and `CE`**, each claimed and struck without a body. No letter has two entries and none is both open and ticked. **The agreement is the claim a later round must re-test**: all 42 open letters were cross-checked against this file and **none is claimed as passed anywhere in it**, which is the whole of what keeps this a documentation defect. ⚠️ **Two figures in other PRDs are falsified by the byte read:** `prd/89`:181 and `prd/90`:209 both call `CHECKS.md` CRLF — **it is LF**, 0 CRLF in 296,655 bytes, as is this file — and `prd/89`:181's *"Every PRD is LF"* is false, **six of 52 are CRLF** (`prd/10`, `prd/13`, `prd/18`, `prd/27`, `prd/36`, `prd/47`), **one of them being `prd/27`, which this plan writes back**.

# Plan 91 — The figure that prices the next cut · ✅ **SIGNED OFF AND BUILT 2026-12-19, THE SAME DAY IT WAS WRITTEN — every step this plan has, and it hands over NO CHECK (q7 accepted, so `CH` stays free).** **FIVE of seven answers as recommended; q2 and q3 were OVERRIDDEN and q6's wording was AMENDED at sign-off.** **q1 (b)** asked alone as the gate — the `prd/36` remedy a fourth time, write no number — with (d), declining outright, offered as a live option and not taken. Then **q2 (b)** the trim parenthetical takes the corrected date plus a **ratio of the event** rather than the recommended date alone; **q3 (b)** the 32KB is **corrected in both places rather than removed**; **q4 (a)** the 85% keeps its figure and gains a pointer to its derivation; **q5 (a)** one Standing-lessons entry; **q6 (a)** `CLAUDE.md` gains a rule. ⚠️ **q1 (b) AND q3 (b) DIRECTLY CONTRADICTED EACH OTHER AND THE CLASH WAS PUT BACK TO THE USER RATHER THAN RESOLVED IN THE FILE** — the gate says remove the size figures and q3 (b) keeps one; **the user ruled that q3 (b) governs**, so the gate reaches the trim parenthetical alone and `SPECS.md`'s figure survives, corrected. ⚠️ **AND q6 (a)'S RULE AS DRAFTED WOULD HAVE BANNED WHAT q3 (b) WRITES, IN THE SAME COMMIT** — it read *"a figure about one of these files' own size is not written here"* against a kept 53KB. **The contradiction was raised, not shipped**, and the user chose the wording that is true of what landed: **a size figure is written only with the date it was measured, while a ratio of a past edit needs none.** That is the plan's durable deliverable and it is stronger than the ban would have been, because the ban was the one thing the signed answers could not support. **STEPS 1 AND 2 LANDED IN ONE COMMIT**, q3 (b) being a single decision about one figure in two files: `CLAUDE.md`'s trim parenthetical now reads *"(trimmed 2026-12-11, taking about 28% off **this** file)"* — the date agreeing with its own commit and `build_plan.md` at last, and the ratio disambiguated to **this** file because *"28% of the file"* reproduced the very ambiguity the plan is about; the `SPECS.md` sentence carries **53KB as of 2026-12-19** beside the ratio that was always true; the 85% points at plan 83's heading, where its per-section byte sizes and ~2.5KB narrative sweep live; and *"Two rules about this split"* is now **three**. `__tests__/specsPointers.test.ts`'s header takes the same figure and the reason sits beside the `prd/36` *"no count is stated here on purpose"* note it is kin to. ⚠️ **ONE FABRICATED FIGURE WAS CAUGHT IN THIS PLAN'S OWN STEP 2 BEFORE IT LANDED**: the header draft said the 32KB had been wrong for *"fourteen months"* when the split was **six weeks** earlier. **A plan about unchecked figures wrote an unchecked figure**, which is the sharpest possible form of its own lesson. **STEPS 3 AND 4 DO NOT EXIST under q1 (b)** — they were the test arm and its mutation bar, and edge cases 2 and 3 are why the gate did not go that way. **STEP 5 IS THIS**, and it holds `prd/91` BACK rather than deleting it — `specsPointers.test.ts` reasons about the plan in terms, and a deletion would need a citation-key row in the same commit or plan 90's own new arm goes red; deletion was not in this plan's scope and plan 90 ruled it the user's call. ⚠️ **ONE THING THE SIGN-OFF SETTLED THAT A CONCURRENT SESSION HAD DEFERRED TO IT, AND THE ANSWER IS "NOT THIS PLAN":** `specsPointers.test.ts`:98 had just recorded its census correction as *"not `prd/91` taken early — that plan asks whether such a figure should be written at all, which is still the user's to answer."* **Plan 91 does not reach that census** — its scope is a figure about a document's own SIZE and it excluded every other number by name — so the comment is corrected here to say the census is governed by `prd/36`'s rule instead, **and whether a census figure belongs in that header at all is left open as a candidate rather than quietly folded in.** Gate: `npx tsc --noEmit` clean, `npx jest` **2,012 in 124 suites green** — up one from 2,011 and **the one is NOT this plan's**: a concurrent session signed off and built plan 75 entire while this was being written. No source file touched, no test added, removed or renamed. · Previously: **AWAITING SIGN-OFF, written 2026-12-19.** Round fifty-three's pick, **brought by the round rather than inherited, and the first whose own class shrank from six claims to two under measurement — four of the six HELD and a fifth candidate defect was WITHDRAWN.** Seven questions, **q1 asked alone as a step-0 gate** — correct the figures, remove them, hold them with a test, or decline — and **q1 (d), declining, is a live option**, this being the cheapest defect the register has carried. **NO CHECK LETTER under any answer** (q7), the subject being one document and one test header and every gate mechanical, so **`CH` stays free**. No new dependency, no migration, no Edge Function touched, no screen changed, no domain logic moved, and no TypeScript at all under three of the four answers.

`prd/91-the-figure-that-prices-the-next-cut.md`.

**The defect in one sentence:** `CLAUDE.md` says the archive was *"(trimmed 2026-12-10, 50KB →
~43KB)"* and **three independent sources contradict it** — the trim commit's own date, that commit's
own subject line (*"CLAUDE.md 50KB to 36KB"*), and the **28%** this file states for the same cut,
which only works from 36KB.

**Read the ⚠️ block in the PRD before answering anything: four of the six claims in this class were
measured and SURVIVED**, and a round that edits them is making `prd/90`'s mistake of regenerating a
correct pointer. What holds: *"65KB once already"* (twice — `fc4237f` is 65,522 bytes, the
maximum ever), *"the nine feature specs"* (twice — `SPECS.md` has exactly nine), *"almost exactly
half the file"* (33,421 against 34,443 at the split, 50.8%), and the **85%**, whose method is in
plan 83's heading in this file rather than beside the figure — a missing **pointer**, not a missing
measurement. **WITHDRAWN:** the *"four documents this file points at"* heading over a five-row table,
because `docs/research/` is a directory and `__tests__/setupPointers.test.ts` already records both
halves in one sentence.

**What is wrong, and it is two sentences.** The trim parenthetical, false under every reading
available to it (the archive is 25,847 bytes; `CLAUDE.md` is 37,561 today; nothing was ever ~43KB at
that moment). And the **32KB** given for `SPECS.md`, which was 34,443 at birth and is **52,939** now
— **duplicated into `__tests__/specsPointers.test.ts`'s header**, where nothing can go red.

**Why two wrong sentences are worth a plan:** both sit in the paragraph ending *"a decision for the
user and not for a session"*. **The user is told to decide the next cut and handed a 7KB-wrong
starting point to decide from** — off `"50KB → ~43KB"` the last cut looks like it recovered 7KB
when it recovered 14.

**The remedy already exists here and was never applied to a size.** `specsPointers.test.ts`'s header
and `CLAUDE.md` both say *"No count is stated here on purpose (`prd/36` step 2): this header claimed
47 and `CLAUDE.md` claimed 34, at most one was ever right"*, and this file's open-check block says
*"the number in this heading is not maintained."* **Three precedents, none of them in scope of a
byte count.** q1 (b) is that decision taken a fourth time.

**What this plan must NOT touch:** the three true figures; the withdrawn heading; any count that
describes the **tree** rather than a document (three of six columns, the 30-day TTL, the 60 s poll),
which have their own guards; and **`CHECKS.md`'s open-check count**, measured the same sitting and
left in the register as a candidate — `prd/89` named it and scoped it out, and nothing here reopens
it. **Trimming `CLAUDE.md` further is not in scope either**: this plan makes that decision honest, it
does not take it.

# Plan 90 — The pointer the rule does not name · ✅ **FINISHED 2026-12-19, ALL FIVE STEPS IN ONE DAY — signed off, built and closed; NO CHECK UNDER ANY ANSWER (q7), so `CH` stays free.** Round fifty-two's pick, and **the first plan here whose headline figure collapsed twice: 50 dangling citations at the candidate stage, ONE once the sites were read, and then 42 of the 50 turned out to be the pointer rather than the citation.** Signed q1 (a) — a test over every `prd/N` citation plus the documentation, (c) declined — then q2 (a), q3 (a), q4 (a), q5 (a), q6 (a) AND (b), q7 accepted. **Step 1** (`258f345`, `1583e03`): `CLAUDE.md`'s bullet names both mechanisms, bans renumbering by *substitution* while stating that *adding* a pointer is the repair, and carries the content-not-regeneration rule; the key section gains the denominator (18 deleted, six listed, `prd/1` and `prd/29` cited nowhere, so **16** need a route) — **and it took q6's two Standing-lessons entries, which the implementation plan assigned to no step, leaving step 5 one item lighter.** **Step 2** (`cb63dd7`): `sharedLibraryMapping.test.ts`:350 gets `git show d7f4397:prd/53-…`, verified by content (hash-identical to `7b9ad6a^`, 513 lines), never by regenerating the sha. **Step 3** (`5b10a20`): the `prd/` arm — live file, same-file inline pointer, or key row, **the key's rows parsed out of this file so the next deletion extends the test by itself**, and `DELETION_MARKER` deliberately NOT consulted (criterion 3). **Step 4** (`ac72966`): six mutations, five caught, **M3 a survivor that must survive** — the arm asserts a route is PRESENT, never that a sha resolves, because five of the nine pointers name a commit that is not the parent of the deletion and are still right. ⚠️ **TWO CORRECTIONS THIS PLAN MADE TO ITSELF, both recorded in `__tests__/specsPointers.test.ts`'s header rather than only in a commit. (1) A POINTER IS NOT A CITATION, and step 3 overruled step 2's note to say so.** That note read *"a pointer is ITSELF a `prd/N-name.md` citation … the total went 50 → 51 … step 3's floor must be derived with that in mind"*; the arm instead **excludes** `<sha>:prd/N-` by lookbehind, because a pointer is the answer to a citation and resolves itself trivially. For **eight** numbers (`prd/2, 3, 4, 11, 14, 22, 25, 34`) every "citation" the PRD counted IS the pointer — `src/domain/series.ts`:118 cites *"plan 14"* by plan number and its only `prd/14` sits inside the `git show` string — **so the PRD's "49 of 50 carry an inline pointer" is circular for 42 of them.** The census is therefore **600 citations / 174 files / 54 numbers**, 547 live, and of the 53 dangling, 48 by key row and **5** by pointer; prd/90's 50 and this 53 differ by the three in `supabase/migrations` (+3, the skipped hole) and the 42 pointers (−42). **The PRD's q1–q7 and all six criteria stand — what is corrected is the count of citations there were to resolve, and the arm is sharper for it.** **(2) The arm cannot see its own PRD**: all eight `prd/90` citations live in `specsPointers.test.ts`, the one file the census exempts, so deleting `prd/90` would go uncaught — **which is moot and stays moot, because this plan's own Scope puts deleting any PRD out of scope, so `prd/90` is NOT deleted and that is a decision for the user rather than a session.** No new dependency, no migration, no Edge Function touched, no screen changed, no domain logic moved.

# Plan 89 — The fact that lives in two places · ✅ **SIGNED OFF AND BUILT 2026-12-20 — all seven questions answered, EVERY STEP LANDED, and NO CHECK HANDED OVER (q7), so `CH` stays free.** **q1 (a) at the step-0 gate** — a test holds the agreement — with **(c), holding it by neither, offered as a live option and declined**, and a fourth option, deferring the sign-off, offered and not taken. The rest: **q2 (b)** a register entry written from now on carries the pointer and NOT the state, so the guarded population shrinks rather than grows; **q3 (b)** test first, red on arrival; **q4 (a)** plan 37's sentence corrected rather than struck; **q5 (b)** the register gains a four-line legend; **q6** all three lessons; **edge case 5 (a)** the register gains a word for an abandoned plan. ⚠️ **RE-MEASUREMENT AT SIGN-OFF MOVED THE PLAN AND THE PRD IS WRONG IN THREE PLACES AS A RESULT.** **(1) EIGHT disagreements is TWELVE** — plans 40, 44 and 45 are called "awaiting sign-off" by the register and sit in "The finished plans", and **plan 90's entry went stale within twenty-four hours of being written, by the session that closed the plan**. **(2) EDGE CASE 6 IS BACKWARDS, and it is the finding that cost the most**: it says a headingless plan is "unknown, not a failure", but a plan is headingless here *because* it landed and was compressed — so the rule discards three true positives, saves zero false ones, and the detector it describes is 9/12 by construction. **(3) "No test reads `build_plan.md`'s contents at all" is FALSE** — plan 90 landed a parser for it on 2026-12-19, which is why q1 (a) became a new `describe` in `__tests__/specsPointers.test.ts` rather than a new file, reusing that read and its self-extending-table idiom. **And the PRD's "write `build_plan.md` back as CRLF" is false against the tree**: this file is LF in the working tree AND in every committed blob reachable from here (`core.autocrlf=true` normalises on commit), so it was written back as **LF**; only `GLOSSARY.md` is still CRLF. ⚠️ **TWO MUTATIONS SURVIVED THE FIRST PASS AND BOTH WERE THE SAME SHAPE — a deleted sentence and a blanked clause, each reading as "no problem" to an arm written to compare two statements that are both present.** M5 deleted the sentence `prd/89` calls load-bearing and the pair stayed exempt, because the exemption matched a marker *anywhere* in the bullet; M6 blanked a heading's state clause and silently disarmed the check for that plan. Both fixed, then all six mutations re-run with no survivors. **A third hole was found by the test itself**: step 4's legend quotes "`# The finished plans — one line each`" in prose, and the arm's bare `indexOf` boundary then ended inside the legend, so every duplicate-pair assertion passed on a near-empty register. Both boundaries are line-anchored now. Gate: `npx tsc --noEmit` clean, full suite green. · Previously: **AWAITING SIGN-OFF, written 2026-12-16.** Round fifty-one's pick, and **the third running taken from a measured document rather than from "What is still owed"** — except that this one's subject *is* that register, and measuring it turned the premise round. Seven questions, **q1 asked alone as a step-0 gate** — a test that flags the disagreement, removing the duplication, or neither — and **q1 (c), holding it by neither, is a live option.** **NO CHECK LETTER under any answer**, the subject being one document and every gate mechanical (plan 83's precedent), so `CH` stays free. No new dependency, no migration, no Edge Function touched, no screen changed, no domain logic moved, and **no TypeScript at all under two of the three answers**.

> ## Written as "the register goes stale" — and the premise did not survive its own measurement
>
> **The tenth non-code sitting's lesson (2026-12-14) was that the `# Plan` sweep and the register are
> different surfaces, and that nothing sweeps the second.** This plan was written to hold that. **The
> defect runs the other way too:** `build_plan.md`:4922 — **plan 37's own heading** — says *"`prd/21`
> is KEPT rather than deleted"*, and it is deleted (citation key :3112 with its `git show 0d91049:`
> pointer, the banner's 2026-11-27, and nothing on disk matching `prd/21-*`). **Three sources against
> one, and the stale copy is the heading.**
>
> **So the subject is neither a section nor a direction.** This file records a plan's state in **two
> places** — the `# Plan N` heading and the register entry promoted into it — and nothing makes them
> agree. **Which copy is rotten varies**, so a reader cannot prefer one by rule.
>
> ⚠️ **THE SECOND MEASUREMENT WAS WRONG TOO, AND IT IS THE ONE THAT WAS ABOUT TO DECIDE q1.** A first
> pass scored the naive heading cross-check at *"7 flagged, only 2 real"*; **re-run with a matcher
> that actually reads the headings, the same 7 flags hold SIX real contradictions**, the single false
> positive being **this plan's own register entry, flagged for quoting a stale claim rather than
> making one**. The first pattern missed `all three steps done` and `STEP 8 BUILT`, **so it scored
> four real defects as noise and was about to be cited as the reason not to build the detector.**
> q1's recommendation moved from (b) to **(a)** on the corrected rate, and both passes are in the PRD.
>
> **So it is EIGHT disagreements, not four**, and step 1 repairs them under every answer including the
> decline. **The one with teeth:** the `mal_username` backfill entry is struck as obsolete — in
> wording saying the backfill *"cannot be written without re-adding the §3(c) exposure guardrail #6
> records removing"* — and **live 187 lines earlier**, still closing *"Worth a backfill function only
> if such an account turns out to exist."* **A round reading in file order meets the forbidden
> candidate first.** Then six claims across five bullets, every one the register calling a built plan
> unsigned: the §3(c) bullet (plan 31, contradicted by its own body), plan 41's and plan 42's entries
> (both 28 days behind a SIGNED OFF heading), plan 33 / `prd/17`, and **one bullet carrying TWO** —
> plan 49 and plan 34 / `prd/18`. Plus plan 37's heading.
>
> **The register as it stands: 882 lines, 55 top-level bullets** (54 before this plan's own entry),
> **9 struck at the opening, 22 reading live, 43 naming a `plan N`, 11 carrying an unsigned/awaiting
> phrase.** q1 (b) — remove the duplication rather than guard it, `CLAUDE.md`'s "a fact belongs in
> exactly one of these files" applied *inside* this file — stays a real rival on cost (it edits 43
> bullets), and (c) is live; but **(a) is now the recommendation, because four of the eight were
> invisible to the first pass and to four sittings of hand-reading.**
> ⚠️ **The PRD quotes line numbers and this heading does not.** Every number moved twice inside the
> sitting that wrote them — this sitting's own 133-line insert, then a concurrent session's plan 76
> rewrite beneath it. **Anchor on quoted phrases**; the PRD's Constraints say so and its step 1 begins
> by re-measuring.
>
> ⚠️ **A deliberate duplicate must never be flagged:** :3611/:3625, both live on purpose, the first
> ending *"The entry, as 2026-11-22 left it:"* because plan 76's Scope rests on the original's
> claims. It is criterion 2, and the exemption sentence is load-bearing prose rather than a marker
> invented for a test — step 3's mutation deletes it and expects **red**.
> ⚠️ **This plan's q1 and `prd/87`'s q1 are the same question asked of two documents.** Answering them
> incoherently is the risk; neither blocks the other, but **whichever is signed second should be
> signed knowing the first's answer.** It is a Constraint in the PRD, not a hope.
> **Nothing here reopens the citation skip-list exemption** accepted 2026-11-25 — that is about
> narrated *citations* being exempt from `specsPointers`' bare-pointer sweep, and says nothing about
> any other property of this file. The PRD's Scope → Out says so in those words.

# Plan 88 — The column kept for a reader that never existed · ✅ **SIGNED OFF AND BUILT 2026-12-19 — q1 (a), DROP THE COLUMN, and every other question as recommended; all four steps in one sitting. WHAT IS LEFT IS CHECK `CG` ALONE, and it needs the migration PUSHED — the sixth pending on the remote, and the only check on the list whose DDL is irreversible.** **q1 CARRIED NO `Recommend` LINE AND WAS PUT BACK TO THE USER RATHER THAN READ AS ONE** — its three answers share almost no work, and (c), declining, was offered as the live option the PRD says it is. The rest signed as written: **q2 (a)** the paper argument, named as one in the migration's header; **q3 (a)** the migration comment plus `SPECS.md`; **q4 (a)**, which the PRD recommends *specifically under q1 (a)* — describe `drop_reasons` alone, a sentence about a column that is gone being the dead-path citation `CLAUDE.md`'s convention bans; **q5 (b)** the fingerprint sentence says a *set* feeds the profile, verified against `tasteProfile.ts`:266/:358 rather than assumed; **q6 (b)** the replay dependency stated in the new file's header; **q7 (a)** so `CG` is SPENT and returns nothing. ⚠️ **EVERY PREMISE OF THE PRD HELD ON RE-MEASUREMENT, AND TWO FIGURES AROUND IT DID NOT.** The zero-readers count, the two `SPECS.md` sites and the verbatim prose at `20261125000000`:67-69 were each re-measured against the tree on 2026-12-19 and each was right. **But the promise lives in THREE places, not the two this PRD and its register entry both counted** — `src/domain/dropReason.ts`:36-40 repeats it verbatim (*"until a later migration drops them"*), found by grepping for the phrase rather than by working the PRD's list, which is the same instrument lesson `prd/90` wrote down. It was corrected with the other two. **That file is named in Scope → Out** — for the reason that the app has been correct since plan 40 step 3, which is true of its *code* and says nothing about a false sentence in its *comment*; criterion 5 is untouched, no behaviour moved, and `CLAUDE.md`'s "when you change how something works, the comments that describe it are part of the change" decided it. **And q1 (a)'s stated cost was off by one**: it reads "a fifth or later migration pending", where `npx supabase migration list --remote` says **five are already pending** (`20261210000000` through `20261215000000`), so this one is the sixth. Measured before the question was asked, so the user answered q1 against the real number. **Edge case 4 held exactly as verified**: `MIGRATION` already names the new file, so nothing the test reads changed. **Gate: `npx tsc --noEmit` clean, `npx jest` 2,012 in 124 suites green — the count did NOT move**, which is this plan's own gate for having stayed in scope (2,012 was also plan 75's closing figure). Previously: **AWAITING SIGN-OFF, written 2026-12-15.** Round fifty's pick, reached by chasing a `GLOSSARY.md` sentence into `SPECS.md`'s Data model. Seven questions, **q1 asked alone as a step-0 gate** — drop the column, keep it as documented residue, or decline — and **q1 (c), declining, is a live option because this repo has twice decided an unread column on a user table is correct** (`deleted_at`, `privacy_notice_accepted_at`). Check `CG` claimed **conditionally: spent only under q1 (a), and it returns unspent under (b) and (c)**. No new dependency, no Edge Function touched, no screen changed, no domain logic moved, and **no TypeScript at all** — a migration only under q1 (a), written and not pushed.

> ## What writing it measured, and the premise that failed twice
>
> **`series.drop_reason` is read by nothing.** Measured 2026-12-15 across `src/`, `app/` and
> `supabase/functions/`: zero hits for the singular name once `drop_reasons` is excluded. The only
> mention in the whole suite asserts its **absence** (`sharedLibraryFunction.test.ts`:80, whose
> `not.toContain('drop_reason')` correctly forbids both spellings — named in the PRD so a later
> reader does not "fix" it to the plural and weaken it).
>
> **The sentence holding it open is false twice.** `20261125000000`:67-69 says the column is dropped
> *"in a later migration once the deployed web build has moved, which is a month behind and still
> reads it"*. **Nothing in the repo reads it** — one `AnimeRepository.ts` serves both platforms, and
> plan 40 step 3 changed it for both at once — **and there is no deployed web build**, the Render
> static site being the one item still owed from Phase 12. The condition cannot arrive.
>
> **The promise lives in two places, and the second is a test header.**
> `__tests__/dropReason.test.ts`:7-8 repeats it verbatim as its stated reason for pinning
> `20261125000000` rather than `20261019020000`. **Its conclusion is right and its premise is the
> false one** — a correct test, correct for a reason that is not true, which is why step 3 names that
> file as well as the migration. Checking it also **retired the PRD's own edge case 4 before
> sign-off**: `MIGRATION` (:43) is the new file, so q1 (a) breaks no test.
>
> **And `SPECS.md` went the other way.** :47 still describes `drop_reason`, "one of six codes", and
> :90 repeats the singular; `drop_reasons` appears nowhere in the file. So the authority `CLAUDE.md`
> names for what a `series` row holds tells a session to write the dead column. **That correction is
> step 2 and is owed under every answer, including the decline.**
>
> **Not plan 86, by that plan's own rule.** `prd/86` is a column written twice and read never; this
> is neither written nor read. `prd/86`'s Scope → Out: *"Dropping `updated_at`, which is also unread
> — a second column is a second plan."* This is that second plan, and a third column again.
>
> **`GLOSSARY.md`'s half is already done** — corrected 2026-12-15 in the sitting that wrote this
> PRD, as a one-sentence documentation fix needing no PRD, and listed under Scope → Out so it is not
> fixed twice (`prd/41`'s rule).

# Plan 87 — The two documents no test can reach · ✅ **FINISHED 2026-12-19 — every step built and CHECK `CF` PASSED** (7 tests green, typecheck clean, and the secrets table read against the Supabase dashboard and confirmed complete, which is the half no test can reach). ~~**`prd/87` is HELD BACK rather than deleted**~~ — **DELETED 2026-12-20, with a row in the citation key.** It was held because `prd/89` was awaiting sign-off and *reasoned about* this plan's q1, calling it the same question asked of two documents — the `prd/56` shape exactly. **Plan 89 was signed off and built 2026-12-20, so the condition was met that day.** Its **ten** live citations — not the seven the held-back list claimed: three in `docs/setup.md`, four in `__tests__/setupPointers.test.ts`, and three in `__tests__/specsPointers.test.ts` that plans 89 and 90 added after the figure was written — all resolve through that row. · **SIGNED OFF 2026-12-16, ALL SEVEN QUESTIONS; written 2026-12-15.** Round forty-nine's pick, and **the first since round forty-one taken from a measured document rather than from "What is still owed"**. **q1 was asked ALONE first, as the gate requires, and answered (a):** the facts are held by a machine-readable secrets table in `docs/setup.md` **and a test that reads it** — not by a test that parses prose, and not by the next session's diligence. **(c), holding them by neither, was offered as a live option and was declined.** The other six then went **as recommended**: q2 one test file (`__tests__/setupPointers.test.ts`, two `describe`s), q3 the three platform-injected Supabase vars listed and marked as such so there is **NO exemption list at all**, **q4 YES to the tree→document direction on `docs/layout.md` — a red the day someone adds `src/anything/` is correct rather than noise, which is the one answer here that buys a recurring cost on purpose**, q5 the corrections land first in their own commit and the test after, q6 no `SPECS.md` §6 sentence for `CRON_SECRET`, q7 check `CF` as two commands and one read. **`CF` IS THEREFORE SPENT UNCONDITIONALLY** — the only clause that would have returned the letter was q1 (c). **STEP 1 LANDED 2026-12-16, the same day the plan was signed** — the four `docs/setup.md` corrections, in their own commit as q5 requires, taking NO check (its subject is one document). The figures were **re-measured against the tree before the edit rather than copied from the PRD**, and all four held with their line numbers unchanged: `MAL_CLIENT_ID` 2 readers, `GROQ_API_KEY` 2, `SITE_URL` 2, `CRON_SECRET` 1 and absent from the document. The document now also carries the **count** (four Edge Function secrets, plus three platform-injected names that must NOT be set by hand) and the fact that **no client file reads any of them**, which is the orienting line whose absence let a missing secret go unnoticed. **Criterion 1 was verified mechanically in both directions after the edit** — every `Deno.env.get` name and every reader file named, and no secret named that the code does not read — but **that verification was a one-off script, not a test: steps 2-5 are what make it repeatable, and they are not built.** **STEPS 2, 3 AND 4 LANDED 2026-12-19, in one commit — so that verification IS repeatable now and the plan is DOWN TO CHECK `CF` ALONE.** Step 2 is a **seven-row** table, not the six q3 predicted (four Edge Function secrets plus three platform-injected is seven; the PRD's arithmetic was one short), with the `EXPO_PUBLIC_` three deliberately left out so the test needs no exemption list — which is what q3 actually wanted. Steps 3 and 4 are `__tests__/setupPointers.test.ts`, two `describe`s per q2, **both arms asserting both directions**; figures derived from the grep before the file existed (13 call sites under `supabase/functions/` and none elsewhere in the repo, 7 names, 13 directories under `app/` and `src/`). **Six mutations, no survivors** — and the four document ones all land on the *same* assertion, which is the finding rather than a weakness: all four of step 1's defects were one defect, a reader list shorter than the tree. The map parser was dumped once before any mutation ran — 51 paths, every one real — so neither map assertion is passing over an empty list. **Two things beyond the plan, both in `docs/layout.md` and both stated rather than slipped in.** Its ⚠️ block still said *"no test reads this file"* (plan 83's measurement, true when written); it now says what the test holds — **paths, both directions** — and what it pointedly does not. And **its own counts had drifted**: 120 test files is 124, 39 domain modules is 41. **A count assertion was considered and left out on measured grounds**, because it would go red on every test file added and teach a session to edit the test rather than the map — the same reasoning `prd/86` q5 used to decline a test. **Step 5 is therefore discharged (the mutations are in the test's own header) and step 6 is this line plus `CF`'s body**, which `CHECKS.md` now carries: two commands and one read, the read being the dashboard half no test will ever reach. No new dependency, no migration, no Edge Function touched, no screen changed, no domain logic moved.

**Three of the five destinations in `CLAUDE.md`'s pointer table carry a mechanical guard and two carry none.** `docs/layout.md` was found wrong in seven places on 2026-12-15 and **repaired the same sitting**; `docs/setup.md` is wrong in **four**, and every one is a secret — `MAL_CLIENT_ID` and `GROQ_API_KEY` and `SITE_URL` each name one reader where the tree has two, and **`CRON_SECRET` is absent from the file entirely**, documented only in a migration comment. All four understate; three take the "only X reads it" form. **Guardrail #1 is intact** — no client file reads any of them, verified over every `Deno.env.get` in the repo — so the defect is documentary, which is exactly why nothing catches it.

**What the plan builds under its recommended answers:** the four corrections (step 1, which lands under *every* answer including the decline), a small machine-readable secrets table, and `__tests__/setupPointers.test.ts` asserting it against `supabase/functions/` **in both directions** — every secret the code reads is in the document, and every reader the document names really reads it. Plus a `docs/layout.md` arm whose tree→document half goes red the day a directory is added without telling the map, which q4 argues is the point rather than the cost. **Four mutations, one per defect, run and recorded in the test's header.**

⚠️ **The PRD corrects plan 83's own measurement, in the direction that strengthens it.** That grep over `__tests__/` returned nothing on 2026-12-11 and returns one hit now: `__tests__/malAccountPassword.test.ts`:82 **depends on** `docs/setup.md`'s record that "Confirm email" is off, which is a test's correctness resting on an unguarded document. It landed the same day the grep was measured empty.


# Plan 86 — The timestamp nobody reads · ✅ **SIGNED OFF AND BUILT 2026-12-20 — all seven questions as recommended, q1 (b), and every step this plan has under that answer. NO CHECK, so `CE` is spent as a claim with no body ever written.** **q1 (b)** at the step-0 gate: `user_library_meta.last_sync_at` stays, **written on purpose and read by nothing on purpose** — the `privacy_notice_accepted_at` precedent on this same table applied a second time. **(a) dropping it, (c) declining outright and (d) giving it a reader were each offered as live options and none was taken**; (c) in particular is not a formality here, the repo having already decided once that an unread column on this table is correct. Then **q3 option 3** the disambiguation lands in BOTH the code and the spec, different halves for different readers; **q4** `SPECS.md` corrected; **q5 no test**; **q6** `updated_at` stays out as an explicitly unmeasured pool line; **q7 option 1** no check. No migration, no new dependency, no Edge Function touched, no domain logic moved, no screen changed, and the test count did not move — which is this plan's own gate for having stayed in scope. ⚠️ **THE DEFECT IS THE NEAR-SYNONYM, NOT THE DANGLING WRITE — AND IT IS DEMONSTRATED, WHICH THE PRD COULD NOT YET SAY.** `mal_accounts.last_swept_at` (plan 81) means "when the sweep last ran" and is **ordered by** in `mal-monthly-sync` to choose each run's work list; `last_sync_at` means "when the user last pressed a button" and has no reader. **Two days after this PRD was written, plan 76 step 1 shipped `src/domain/malLinkLoss.ts` ONE LETTER from the existing `__tests__/malLinkLost.test.ts` and was renamed rather than committed — caught only because this PRD had been read the day before**, and `src/domain/sweepDropout.ts`:11 cites `prd/86` by name for the class. So criterion 2 was the right thing to insist on under every answer, including the decline. ⚠️ **AND `SPECS.md`'s BULLET WAS WRONG IN BOTH DIRECTIONS, WHICH q4 AS WRITTEN DID NOT REACH.** It named `last_sync_at` — the one column nothing reads — and named **neither `privacy_consented_at` nor `privacy_notice_version`**, the two every privacy gate compares, anywhere in the file. The bullet now lists all seven columns by whether anything reads them. ⚠️ **Three of the PRD's figures had drifted AGAIN, the third drift this entry has had, and none changes the finding:** the writes are `AnimeRepository.ts`:**646** and :**820** (not :620/:794), the spec sentence was `SPECS.md`:**88** (not :81), and the records-value precedent is at **:632-633** (not :604-607). **A fourth figure is now false rather than drifted:** a migration under (a) would have been the **seventh** pending, not the "first" this file's register entry claimed — six are unpushed since the 26/26 push of 2026-12-06, including plan 88's own DROP, whose check `CG` is push-gated too. **That changed (a)'s price and is one reason (b) reads better now than it did on 2026-12-14.** **Plan 88 is NOT the precedent it looks like**: `prd/88` separates the cases in terms — its column was *neither written nor read*, this one is written twice. Gate: `npx tsc --noEmit` clean, full suite green, and `__tests__/persistedQueries.test.ts`'s three pinned `LibraryMeta` keys did not have to move, which is the evidence the column really was outside the persisted shape. · Previously: **AWAITING SIGN-OFF, written 2026-12-14.** Round forty-eight's pick. Seven questions, **q1 asked alone as a step-0 gate** — it decides whether this is a deletion, a documented records value, a decline or a new screen reader, and **q1 (c) is DECLINING, offered as a live option because this repo has already decided once that an unread column on this very table is correct.** Check `CE` claimed. No new dependency, no Edge Function touched, no domain logic moved, and under three of the four answers no screen changes at all. A migration only under q1 (a), written and not pushed.

`prd/86-the-timestamp-nobody-reads.md`. ⚠️ **IT CORRECTS THE POOL ENTRY IT CAME FROM — THE FIFTH ROUND RUNNING AN INHERITED ENTRY NEEDED CORRECTING RATHER THAN BUILDING FROM.** The core finding holds (`user_library_meta.last_sync_at` is written at `AnimeRepository.ts`:620 and :794 and read by nothing — `fetchLibraryMeta`:573 names three columns and this is not one of them). Three things around it did not hold.

**(1) Every figure in the entry had drifted** — both line numbers by ~160, the grep count from six to ten, `SPECS.md`:72 to :81 — **and not one drift changes the finding**, which is the distinction: a stale citation is a repair, a stale fact is a retirement.

⚠️ **(2) "The cron path writes no timestamp anywhere" IS NOW FALSE, AND THAT IS THE FIND.** Plan 81's `20261211000000_sweep_rotation.sql` added `mal_accounts.last_swept_at` and `series.last_swept_at`, stamped by `mal-monthly-sync`:330 and :355, and that migration's header says in terms that *"when was this account last looked at" is a question worth being able to answer*. **So the defect is sharper than the entry's title: not a dangling write but a NEAR-SYNONYM** — a column that means "when the sweep last ran" now exists on another table, while the similar-sounding one means "when the user last pressed a button" and has no reader. `prd/52` q1's conclusion survives for a **different reason**: the fact is recorded, and the obstacle is that reading it needs the SQL editor nobody here has.

✅ **(3) THE REPO ALREADY DECIDED THIS ONCE, ON THIS SAME TABLE, AND DECIDED THE OPPOSITE WAY** — found by reading the code, not by designing. `privacy_notice_accepted_at` is written on both consent branches, read by nothing, and `AnimeRepository.ts`:604-607 says that is deliberate: *"a records value with no reader, and selecting a column no gate consults would only invite one."* **So "written and never read" is not by itself a defect here**, which is why q1 (c) is a live option and why the entry's cited precedent (guardrail #6's `user_metadata.mal_user_id`, which was written `null`) is the further of the two rather than the nearer.

**Criterion 2 is the one thing the plan may not finish without, and it holds under EVERY answer including the decline:** a comment and a `SPECS.md` sentence that make it impossible to reach for the wrong one of the two columns. **q1 (d) — give it a reader — is priced rather than hinted at:** there is **no date formatter anywhere in `app/` or `src/`** (verified 2026-12-14: zero hits for `toLocaleDateString`, `toLocaleString`, `Intl.DateTimeFormat`, `date-fns`, `dayjs`), so a visible timestamp is a new formatting surface, a relative-time decision and an i18n question. **q5 declines a test on measured grounds**: a test asserting the *absence* of a read goes red the day someone legitimately adds one, so the fact is written once instead — `CLAUDE.md`'s rule, applied rather than cited.

# Plan 85 — The proxies anyone can call · **SIGNED OFF AND BUILT 2026-12-15, steps 1-6 in one sitting — every line of code this plan has, its migration, its two tests, its `SPECS.md` §4 paragraph and its bookkeeping. WHAT IS LEFT IS CHECK `CD`, which takes NO new letter (`prd/85` claimed it 2026-12-14), so `CG` stays free.** Signed q1 **(c)** and every other question as recommended, q1 asked alone as the step-0 gate the plan requires. Round forty-seven's pick. Seven questions, q1 asked alone as a **step-0 gate** — it decides whether this is a cache plan, a ceiling plan, both, or a paragraph — and **q1 (d) is DECLINING, offered as a live option rather than a formality.** Check `CD` claimed. One Edge Function, one import-free `_shared/` module with a test, one `SPECS.md` §4 sentence, and a migration only under q1 (a)/(c). No new dependency, no screen touched, no domain logic moved server-side.

> ## Signed off and built 2026-12-15 — and q1 (c)'s own premise did not survive measurement either
>
> **What landed.** The §6 reasoning (step 1, which lands under every answer including the decline);
> a server-side cache for `season`/`ranking` on a new `discover:` key space (step 2);
> `_shared/discoverBudget.ts`, import-free so Jest executes it (step 3); the gate wired into the
> handler ahead of every MAL call, answering a worded **429** (step 4); two tests (step 5); and the
> `SPECS.md` §4 paragraph (step 6). **Step 7 is the user's** — a migration push and two function
> deploys, written into `CHECKS.md` as `CD`.
>
> ⚠️ **THE CACHE DOES NOT BOUND A HOSTILE CALLER, AND q1 (c) ASSUMED IT DID — SO THE CEILING COVERS
> ALL THREE BRANCHES, NOT `search` ALONE.** The PRD's framing is that `season`/`ranking` are "a tiny,
> enumerable key space" needing only a cache. **That is true of what the app sends and false of what
> the function admits:** `_shared/discoverRequest.ts` takes any `offset` in 0..9,999,999 and any
> `year` in 1000..9999, so a sprayed offset is a fresh key, a guaranteed miss and one more MAL
> request every time. An abuser would simply never touch the `search` branch. **A cache bounds
> repetition; only a counter bounds variety.** The arithmetic was put to the user with three options
> rather than resolved in the code (plan 74's precedent) and **they widened the answer**: one ceiling,
> spent **per MAL request** — after the validator and after the cache read — so a refused request and
> a warm page both cost nothing, which is what keeps it off ordinary browsing. **The sixth round
> running that a PRD needed correcting rather than building from, and the seventh form of that lesson:
> after a candidate's subject, its claim, its hazard, its cost, its deciding fact and a plan's trigger,
> now a SIGNED ANSWER's own premise.**
>
> ✅ **TWO MEASUREMENTS THAT MADE THE PLAN CHEAPER, AND THE PRD HAS NEITHER.** First, **there is no
> logged-out Discover visitor**: the Library gate (`app/(tabs)/index.tsx`) is the app's initial route
> and redirects to onboarding without a session, so every legitimate search carries a JWT with a
> `sub`. **q4's stated cost — "a logged-out visitor browsing Discover on the web gets the shared
> bucket" — has an empty population**, and edge case 4 cannot arise from this app; the shared bucket
> is therefore set by *demonstrability* (check `CD` must reach it by hand) rather than by traffic.
> Second, **the search branch has a second consumer the PRD never names**:
> `GeneratedCandidateRepository.ts`:112 spends one `searchAnime` per generated title, up to
> `MAX_GENERATED_TITLES` (12) — and those refreshes are **already** capped at `DAILY_CALL_CEILING`
> (25/day) by `model_call_quota`. That turns a term of criterion 3's derivation from an estimate into
> a **hard cap**, and it is the single biggest piece of the figure.
>
> **The figure is 900, derived rather than chosen, and deliberately NOT rounded to 1000:**
> `4 submissions/min x 120 min = 480` from the box, `12 titles x 25 generations = 300` from the
> generator, `+120` cold browse pages. The sum is the claim — a round number would be a figure picked
> after the fact and dressed as a derivation. The shared `anon` bucket is **20**.
>
> ⚠️ **THE RESIDUAL, recorded in the module rather than left to be rediscovered:** a per-identity
> ceiling is bypassable by minting identities. Anonymous sign-in is capped at 30/hour/IP
> (`docs/research/supabase-anonymous-signin-limits.md`), so one address can hold 30 fresh buckets an
> hour. **That is the same finding that read already made from the other side** — the cap bounds
> sessions where the burden comes from invocations — and both mechanisms that would close it are
> scoped out by `prd/85` with reasons. What the ceiling buys is that abuse stops being free.
>
> ⚠️ **A STANDING TEST CAUGHT THE NEW TABLE, AND THE EASY ANSWER WAS THE WRONG ONE.**
> `__tests__/accountOwnedTables.test.ts` refuses any table that is neither swept by `delete-account`
> nor **excluded in writing**. The cheap move was an `EXCLUDED` entry; that file's own docstring
> forbids it in terms — *"a failure below is not a prompt to add an entry here; it is the question of
> whether an account leaves rows behind, asked again"* — and `delete-account`:46-49 states the rule
> above `model_call_quota`: **a row keyed to a deleted account's id is something left behind whatever
> it contains.** So it is swept. It could not join `OWNED_TABLES`, whose loop is an
> `.eq('user_id', …)` and whose sibling test asserts every listed table has that column — this one
> keys on a **bucket string**, because `anon` belongs to every session-less caller together and no
> `references auth.users(id)` can express that. It gets an explicit delete after the loop, an
> `EXCLUDED` entry saying *swept elsewhere*, **and a new assertion that the delete still exists** —
> an exclusion whose reason is a promise is the exact shape that file's header warns about.
>
> ✅ **AND THE KEY-SHAPE TEST CAUGHT A BUG IN THE MIGRATION'S OWN PROSE, which is worth more than the
> branch it was extended for.** `apiCacheKeyShape.test.ts` slices the live constraint from
> `add constraint` **to end of file** — bounded at the start so comments above cannot be mistaken for
> branches, and **not bounded at the end at all**. This migration quotes the RLS policy's own pattern
> while explaining why a `discover:` row needs no policy change, and that one line of prose silently
> became a fourth live branch admitting every `browse:` key of any shape. It reddened the "still
> refuses" test. **Both ends are fixed**: the extractor now stops at the statement's semicolon, and
> the comment no longer spells a regex. A latent trap for every future migration, not just this one.
>
> **No RLS change was needed and that is 20261126000000 paying off**: its client policies admit the
> browse and resolve prefixes alone, so a `discover:` row is unwritable by `authenticated` already —
> the fail-safe direction, the same property guardrail #2 relies on for a new column.
>
> **EIGHTEEN MUTATIONS RUN, EACH ALONE, EACH ASSERTED TO APPLY — ALL EIGHTEEN CAUGHT.** Four on the
> inputs (search rate 4→5, cold pages 120→200, and the two cross-boundary figures 12→20 and 25→30,
> which redden the text assertions against `candidateGenerator.ts` and `taste-candidates`), four on
> the decisions (the bucket loses its `user:` prefix, anon gets the signed-in ceiling, `search`
> becomes cacheable, the search half maxed instead of added), six on the handler (429→500, the gate
> deleted, the gate **relocated behind** the three MAL calls, the season TTL 6h→24h, the ceiling
> failing closed, the log naming the bucket), three on the migration (the `discover` branch narrowed,
> the `browse` branch dropped on the way, a `discover` search key made spellable), and one on the
> sweep (the bucket delete removed). ⚠️ **One assertion was written, run green and DELETED AS
> VACUOUS**: `clientSeason + oneDay > oneDay` holds for any positive client TTL, so it asserted
> nothing about this function's number. It is a budget comparison now, which reddens if the *client's*
> TTL widens too — and the test's own comment records why the first form was wrong.
>
> Gate: `npx tsc --noEmit` clean, `npx jest` **1,982 tests in 122 suites green** (from 1,964 in 121).
> Every file was written back in the line endings it had — the four `supabase/` files, the two tests
> and `SPECS.md` are LF like their neighbours, `build_plan.md` and `CHECKS.md` are CRLF — measured in
> **bytes** (`d.count(b'\r\n')` against `d.count(b'\n')`), never with `grep -c`.
`prd/85-the-proxies-anyone-can-call.md`. ⚠️ **IT CORRECTS THE POOL ENTRY IT CAME FROM ON THE TARGET ITSELF, WHICH IS THE FOURTH ROUND RUNNING AN INHERITED ENTRY NEEDED CORRECTING RATHER THAN BUILDING FROM** — and here it is not a line number or a cost but *which function the defect is in*.

**Three of the entry's clauses were measured against the tree and did not hold.** (1) **`mal-import`'s `details` phase is the WRONG TARGET and is the best-defended MAL caller in the repo** — it needs a real `getRequestUserId` (`:186-187`, so the anon key alone is a 401), it is cache-first (`:165-167`), and its cap is **50, not the entry's 100**, plan 79 having halved it on a derived figure. (2) **Three MAL proxies need NO SESSION AT ALL** — not an anonymous one, none. `mal-discover`, `mal-anime-detail` and `mal-recommendations` each say "public" in their first line and none calls `getRequestUserId`; `mal-anime-detail`:26-28 defends it outright ("runs as `service_role` on behalf of an **unauthenticated** caller … these proxies are public and must not start requiring a session"). They rest on `verify_jwt` alone — **and the anon key IS a signed JWT**, shipped in the web bundle. So the anonymous sign-in the entry's whole scenario is built on **is not needed**, which makes the exposure wider than the entry and the 30/hour/IP cap read even less relevant than that read concluded. (3) **`mal-discover` is the unbounded surface and the entry never names it**: public, no session, **no server-side cache of any kind** (the `browse:` key space is client-side, `apiCache.ts`:332, which an abuser does not use), and a `search` branch taking a caller-supplied query, so its key space is unbounded by nature. **One public function, no session, no cache, arbitrary query, our Client ID.**

✅ **AND THE REPO ALREADY ANSWERED THIS QUESTION ONCE, FOR A DIFFERENT KEY, AND BUILT THE MECHANISM** — found by reading the migrations, not by designing. `20261011020000_model_call_quota.sql`:3-7 states the problem in words needing **one substitution** to be this one: *"guest mode is on … so anyone who can open the app can reach a paid third-party API holding our key. One request per refresh caps a well-behaved client; it caps nothing about a client that calls the Edge Function in a loop with the anon key every bundle already carries."* The ceiling is atomic (`model_call_consume`'s `on conflict … where calls < limit`), survives a deploy, and is **already per-feature** since plan 80 step 3a widened its key to `(user_id, day, kind)`. ⚠️ **But it does not fit the functions that need it, and that IS q1:** it is keyed on `user_id` with a `references auth.users(id)`, and the three public proxies **have no user**. So it is available for the one caller that does not need it and unavailable for the one that does.

**The CORS header is scoped OUT and the PRD says why up front:** CORS is not access control — `curl` ignores it — so the wildcard is not the exposure and tightening it would stop nothing. One inversion worth recording anyway: **`mal-oauth-callback` is the only function that does NOT send the wildcard, and the only one with `verify_jwt` off.** Also out: making the proxies require a session (criterion 2), CAPTCHA (irrelevant — no sign-in is needed to reach them), deleting accumulated anonymous users (SQL this project cannot run), and any per-IP scheme in the function (`x-forwarded-for` is caller-controlled).

**The §6 framing is held to `CLAUDE.md` guardrail #3 throughout**: the agreement carries **no number**, the caching and loop discipline are **self-imposed as how we discharge §6**, and nothing in this plan may be argued from a threshold the agreement does not contain. Criterion 7 is that the reasoning gets written down once, as ours, where the next session finds it — and **step 1 lands under every answer to q1, including the decline**, which is the whole of the plan under (d).

# Plan 83 — 50KB in every session · **BUILT 2026-12-11, IN ONE SITTING — all of it. NO CHECK: the subject is a document, so `CC` stays free** (`CLAUDE.md`'s "A check whose subject is a document is not written", and the precedent two blocks up where `BY` stayed free for the same reason). The last item of the same external review: `CLAUDE.md` is 50,538 bytes and loads into **every** session, where `build_plan.md` (617KB) and `CHECKS.md` (237KB) are read on demand and cost nothing until they are. The ask was a trimmed file holding "rules and conventions only, history moved to an archive file".

**Result: 50,538 → 36,421 bytes, 28%.** `npx tsc --noEmit` clean, `npx jest` 1,836 in 114 suites green, which is the same count as before the trim — no test's subject moved.

**What moved, and where.** `docs/history/claude-md-archive.md` (25,847 bytes) took the whole `## Build phases` narrative and five dated passages (the Kotlin origin, the §4(f) reading, the `mal_user_id` correction, the §3(c) mitigation list, the GROQ/§3(e) correction). `docs/layout.md` (5,484) took `## Package layout` and `docs/setup.md` (6,688) took `## Setup / secrets`, both **verbatim** with a new header, following the `SPECS.md` split's own precedent that nothing is reworded in a move. Three new pointer sections went in: `## Where the history went`, `## The four documents this file points at` (a table), and the Conventions line that keeps the model rule loaded.

**⚠️ The headline finding, and it is the opposite of the premise: this file is not padded.** Section sizes before the cut were guardrails 11,787, setup 6,387, tech stack 5,672, build phases 5,149, package layout 4,617, conventions 4,323. A regex sweep for dated-narrative sentences found **~2.5KB in the whole file**, several of them rules in narrative clothing. Moving the build phases and all five passages — the entire "history" the ask names — saved **11%**. Compressing the guardrails section by hand, 11,084 → 9,163, saved another 1,921 bytes and took a day's care to do without losing a mechanism. **The 28% came from the structural move of two *reference* sections**, which are not history at all; they are facts a session needs occasionally and pays for always. **Measured: about 85% of what is left is rules, prohibitions and the mechanisms behind them.** That number is written into `## Where the history went` so the next trim starts from a fact instead of an impression, and the entry there states the consequence plainly — **a further large cut means deciding specific hazards no longer need explaining, which is the user's call and not a session's.**

**Two things the trim learned about its own safety net, both by being caught by it.** `__tests__/vendorFacts.test.ts` went red twice on **rewording**, not deletion: it requires the contiguous phrases `None of that is a defence that the clause does not apply` and `the one-time import seed`, and the compression had improved the prose of both. **That is the test doing exactly its job** — the guardrail-#2 and §3(c) wording is load-bearing, and a session compressing it cannot tell which clause is a sentence and which is a rule. And `__tests__/specsPointers.test.ts` went red on the **new pointer table**, because it parses anchor rows out of everything between `'## Where to read'` and `'**The rule that came with the split'` and read `` `docs/layout.md` `` as a `SPECS.md` heading. Fixed by giving the new table its own heading and **restoring the original `## Where to read — the product spec is in SPECS.md`** on the old one. **Lesson for the next person who adds a table to this file: the heading is parsed, so a new section between those two markers is a test failure by construction.**

**One rule was promoted rather than moved.** "No MAL API response may ever reach the model" lived in `## Setup / secrets`, which is now `docs/setup.md` — a file nothing auto-loads. It is a **compliance** rule (§3(c), §4(f)), so it went into `## Conventions` as its own bullet, pointing at `docs/setup.md` for the ZDR toggle. **It is deliberately NOT a seventh guardrail**: the count of six is pinned by `vendorFacts.test.ts`, so adding one is a deliberate act and not a side effect of a trim. Guardrail #1 (never commit the MAL Client ID) stayed put for the mirror-image reason — it must bind a session that never opens the setup file.

**A verification trap worth recording.** The rule inventory was checked by diffing rule-like sentences out of the old file against the new file plus the three new ones, and it reported **4 of 54 missing**. All four were **false positives** — the archive quotes the old wording inside blockquotes, so every line carries a `> ` prefix, and the compression rewrapped lines that a literal match then failed on. A second pass stripping `> ` and markdown emphasis, plus six distinctive-substring probes (the revoke trap, the revoke remedy, §4(f)'s third sentence, the §3(e) takedown, the model rule, the ZDR argument), resolved all six. **A literal-text inventory over a file that was rewrapped will always lie; probe by distinctive substring instead.**

**Nothing in `docs/` is reachable by accident.** Each of the three new files is reachable only because a section in `CLAUDE.md` names it, which is the same arrangement `docs/research/`, `docs/agents/` and `CHECKS.md` each already depend on, and each of those says so in its own pointer. A trim that moves a file out without writing the pointer in the same sitting has deleted it.

**⚠️ And that reachability is NOT pinned by any test — measured, not assumed.** `grep -rln
'docs/setup.md\|docs/layout.md\|docs/history' __tests__/` returns **nothing**, and
`specsPointers.test.ts`'s citable-path half does not reach `CLAUDE.md`'s own prose. So deleting
`## Where the history went` would strand 25,847 bytes of archive with **no test red, nothing logged,
no symptom** — the same failure mode `vendorFacts.test.ts` was given the `docs/research/` index to
prevent, and which that index assertion demonstrably catches. **A test was deliberately NOT written
here**: the user has the list of doc-wording tests in front of them to decide which to keep, and
adding a fourth unasked pre-empts that decision. **It is the obvious first thing to add if they
decide that category is worth keeping** — one assertion, that each of the three paths appears in
`CLAUDE.md` and that the file it names exists.

# Plan 84 — A password of your own · ✅ **CHECK `CC` PASSED 2026-12-21, user-reported — in a batch of three (`CB`, `BH`, `CC`) reported together with no clause-by-clause detail, so the silent-failure clause — that the library is still there afterwards — is recorded as unobjected-to rather than separately confirmed. THE PLAN IS FINISHED.** **Previously: SIGNED OFF AND BUILT 2026-12-11, all seven steps in one sitting. Like `CB`, it needed NO migration and NO function deploy.** Signed every question as recommended: q1 **(c) accept and warn**, q2 **two separate actions**, q4 **move the predicate** — and **q3 answered from the dashboard: "Confirm email" is OFF**, which is the one fact the repo did not hold anywhere and is now written into `docs/setup.md`, because `signUpWithEmail`'s `needsConfirmation` branch turns on it too.** The second half of the same external review: an account created by "Continue with MyAnimeList" has **no password**, so signing in on any other browser or device means a full MAL OAuth round trip through MAL's consent screen every time. Its only credential is held by MyAnimeList, and its only address is the synthetic `mal-<id>@mal-users.animetracker.app` — created with `email_confirm: true` **at a domain this project does not own**, which also makes password reset *structurally impossible* rather than merely unavailable.

**The PRD is mostly four findings from the code, none of which was in the review, and two of which change the shape of the feature.**

**(1) The synthetic address is already on screen.** `account.tsx`:453 renders `session.user.email` verbatim under "Signed in as", so a MAL account reads *"Signed in as mal-123456@mal-users.animetracker.app"* — while `src/domain/displayName.ts` carries a regex whose only job is keeping that exact string out of the greeting, its comment saying *"'Welcome mal-123456' is worse than no name at all"*. **The greeting is protected and the account screen is not**, which puts a one-line defect inside the feature's own surface.

**(2) ⚠️ Reusing `signUpWithEmail` would ORPHAN THE LIBRARY, silently.** It branches on `session?.user.is_anonymous` — the guest-conversion path — and a MAL account is **not** anonymous, so it falls through to `supabase.auth.signUp()`, which mints a new `auth.uid()`. Every `series`, `series_entries`, `user_library_meta` and `mal_accounts` row stays keyed to the old one. The user would appear to succeed, land in an empty account, and have no obvious way back. **This is the single most important line in the PRD.**

**(3) A password alone is sufficient, which makes the cheap version of this feature also the safe one.** The synthetic address is a real, confirmed value in `auth.users.email`, so `signInWithPassword` with it **works the moment a password exists** — no email change, no confirmation, nothing to deliver to a domain we do not own. A real email is still worth having (it is legible, and it is the only thing that makes reset possible) but it is a **separable second step** rather than a precondition.

**(4) ⚠️ There is already a sentence on the login screen that this feature makes FALSE.** `MalAccountHint` tells every signed-out visitor *"those accounts have no password."* — and it **cannot** simply be made conditional: `__tests__/credentialFields.test.ts`:145-158 pins the *absence of a guard* on both its call sites, because a sentence that appeared only for a MAL address would become the account-existence oracle the password-reset copy was written to refuse. **And no test pins its words**, only its placement — so the false sentence could ship green. The PRD makes the copy change its own step and adds the missing assertion.

**The question that most needs an answer is q1, and nothing in the review anticipated it: changing the email destroys MAL sign-in's SECOND recovery key and can silently create a duplicate account.** `mal-oauth-callback` resolves a MAL identity by the `mal_accounts` row and then by `findUserIdByEmail(malAccountEmail(id))`; plan 52 added that second key precisely because `mal_refresh_token_if_needed` deletes the row on a refused refresh and MAL's refresh tokens last a month. Change the email, lose the key — and a later refused refresh means the next "Continue with MyAnimeList" finds **neither**, falls through to `createUser`, and makes a **second empty account** while the library sits on the first. Not a lockout (they now have a password, which is the point of the feature) but a user would reasonably read it as data loss. **Option (b) — keeping a durable "created from MAL id N" record outside `mal_accounts` — is a NEW CATEGORY of MAL-obtained user data on the server and therefore a guardrail-#6 decision for the user, not a session; the PRD says so and does not recommend it.** Recommendation is **(c) accept and warn**, with **(a) password-only** as the fallback.

**q3 cannot be answered from here and may force (a):** nothing in the repo records the live project's **"Confirm email"** setting, and `accountRepository.ts` is written to handle both. The user answered "no confirmation" for this feature — but that is a **project-level setting that also governs ordinary sign-ups**, so it either is already off or would have to be turned off for everyone. With it **on**, `updateUser({ email })` parks the address in `new_email` and the change does not take, which makes the email half undeliverable and q1(a) the only workable answer.

**No server work at all**: no migration, no Edge Function, no new stored field, so §3(c) and guardrail #6 are untouched and no new disclosure is owed. Check `CC` would need a client deploy and nothing else, like plan 82's `CB`.

**Three findings shaped the build, and two of them were caught by tests rather than by foresight.**

**`credentialFields.test.ts` caught a hand-rolled password field.** The first draft of the new
section was a bare `TextInput` with `secureTextEntry`, an `autoComplete` and a visibility toggle —
and **no `textContentType`**, the attribute that makes a password manager offer to *save* the
credential. That file asserts exactly one file in the tree carries the secure-entry attribute,
precisely so a fourth surface cannot hand-roll one missing an attribute, and it did its job. The
section now uses the shared `PasswordField` with `purpose="new"`. **This is the clearest
demonstration that file has had of why it counts rather than greps**, and the irony is that the
missing attribute mattered *most* here: for this account class it is the user's first password.

**`specsPointers.test.ts` caught a forward reference.** `malAccountEmail.ts`'s header cites
`__tests__/malAccountEmail.test.ts` as the thing holding its coupling to the server — written before
that file existed, which is a citation to a path that is not there. Caught in the same sitting and
discharged by writing the file.

**⚠️ CRITERION 5 WAS REFINED WHILE BUILDING, and the original was impossible to keep.** It said *"the
account screen never shows the synthetic address to a person"* — but until the user changes their
address, **the synthetic one IS the username they type to sign in**, so hiding it would hand them a
password and no username and defeat finding 3 entirely. What the criterion is actually about is the
address reading as the account's *name* — the "Welcome mal-123456" failure `displayName.ts` carries a
regex to prevent. So it is gone from the "Signed in as" line and shown **exactly once**, labelled as
the thing you sign in with; the test pins both halves. **The PRD records the refinement rather than
the build quietly departing from it.**

**The finding that drove the whole design is still finding 2, and the suite now guards it.** Routing
this through `signUpWithEmail` would have taken its `signUp` branch — a MAL account is not anonymous
— minted a new `auth.uid()`, and left every row on the old one: an apparent success, an empty
library, and no obvious way back, with nothing thrown and no other test noticing.
`setAccountPassword` is a separate function whose header says so at length, and
`__tests__/malAccountPassword.test.ts` asserts `signUp` and `is_anonymous` appear nowhere in its
body. **That mutation initially appeared NOT to be caught, and the appearance was a bad mutation
rather than a gap** — a `perl` line-range guard that never matched, so nothing was changed. Re-run
properly, it fails two assertions including the critical one. **Worth recording: a mutation that
reports "no tests failed" has to be confirmed to have actually applied**, or it reports the opposite
of the truth.

**Finding 4 was a sentence that this feature made false.** `MalAccountHint` told every signed-out
visitor *"those accounts have no password."* It could not simply be made conditional —
`credentialFields.test.ts` pins the *absence of a guard* on both its call sites, because a line that
appeared only for a MAL address would be the account-existence oracle the password-reset copy was
written to refuse. **And no test pinned its words, only its placement, so the false sentence could
have shipped green.** It now reads "…or your password if you've set one" — unconditional, true in
both cases — and the missing assertion was added: not a literal of the new copy, but the absence of
the absolute claim, so the wording stays free to improve and the falsehood cannot return.

**29 tests added across two new files, five mutations run and all five caught** (the `signUp`
substitution, dropping the q1(c) warning, printing the raw address as the identity again, loosening
the predicate's anchors so it matches a *containing* address, and making it return true for no email
— which would offer a guest the wrong surface and skip the one that preserves their rows).
**1,943 tests in 120 suites green, `npx tsc --noEmit` clean. No server work at all**: no migration,
no Edge Function, no new stored field, so §3(c) and guardrail #6 are untouched and nothing is owed
in disclosure.

# Plan 81 — The sweep that starts from the top every month · **BUILT 2026-12-10, IN ONE SITTING — all of its code, its migration and its test. WHAT IS LEFT IS CHECK `CA` (the migration push and one function deploy, the user's).** The fairness defect the same external review brought: `mal-monthly-sync`'s cron read accounts with `.order('user_id')` under a 120-second budget, and each account's eligible series **with no `order` at all**. The budget stopping the sweep is correct (plan 66 step 3) — but the next run **started from the same place**, so the accounts at the far end of that order, and the series at the far end of a long library, were **never swept. Not late: never, month after month.** A user whose `user_id` sorted last would never be told about a new season. **The user chose two `last_swept_at` columns over reusing `user_library_meta.last_sync_at`**, so both levels rotate rather than only the account level.

**The mechanism is two nullable timestamps, ordered oldest-first with `nulls first`, stamped after each unit is *attempted*.** `20261211000000_sweep_rotation.sql` adds `mal_accounts.last_swept_at` and `series.last_swept_at`, both **nullable with no default** — which is what makes it deployable with no backfill: every existing row reads as “never swept”, `nulls first` puts them all at the front, and the first run after the migration behaves exactly as the old one did while establishing the rotation as it stamps its way through. **A `default now()` would have marked every row just-swept and skipped a whole cycle.** Two composite indexes in the direction each `order by` reads them, the series one leading with `user_id` because the query is always “oldest-swept series for *one* user”.

**GUARDRAIL #2 IS THE REASON THIS MIGRATION ISSUES NO GRANT, and the reason it is safe not to.** `mal_accounts`' tokens are withheld by a **column** grant naming exactly three columns (`20260807000002`:36), and table and column privileges **union** with no precedence — so a single `grant select on public.mal_accounts` here would hand both token columns to every signed-in user, silently. A new column on that table is unreadable by `authenticated` until a grant names it, which is the fail-safe direction the guardrail describes, and nothing client-side wants this value. `series` needed no grant for the **opposite** reason: it carries a table-level grant, so a new column is covered automatically, and `SERIES_COLUMNS` is an explicit list rather than `*`, so the column is invisible to every screen. `__tests__/sweepRotation.test.ts` asserts the absence of both a `grant` and a `revoke` on `mal_accounts` **over comment-stripped SQL** — the migration's own header quotes the forbidden statement in order to warn against it, so the raw-text assertion failed on the warning, which is `announcedControls.test.ts`'s comment-versus-code trap arriving in a third file.

**Stamping on failure as well as success is the decisive half, and it is not an edge case.** Stamping only successes would leave an account (or a series) that fails every run **permanently at the head of its own rotation**, spending part of the budget every month and starving everything behind it — which is this plan's own bug, one level in. So the account stamp is in a **`finally`**, deliberately rather than written into both branches: two call sites are two things to remember and the failure branch is the one a later edit drops. It sits **after** the budget `break`, so an account the run never reached is *not* stamped and keeps the head of the next run's order — without that, a budget-expired run would stamp every remaining account and invert the starvation. The series stamp sits after the `catch` that turns a throw into an `incomplete` outcome, for the same reason. Both helpers **swallow their own error**: the caller's result is about MyAnimeList, and a sweep that found a new season must not report failure because a bookkeeping write missed. The cost of a lost stamp is one row keeping its place and being retried next month, which is the old behaviour for one row.

**The two rotations compose, which is the property worth stating.** An account stopped part-way by the budget is stamped and moves to the back — but its *own* series rotation now holds the place it reached, so the next run resumes inside that account rather than restarting it. **`markAccountSwept` is NOT called on the button path**: the column means “when the cron last swept you”, and letting “Check for new seasons” write it would let someone move themselves to the back of a queue they are not in. The series stamp *is* shared by both paths, so a manual check does advance the within-account rotation.

**No check a person can run would ever have found this**, which is why the test is structural: every observable thing about a run looked correct — the accounts that were swept were swept properly, and the log honestly said it had stopped early. The starvation is visible only by comparing two runs a month apart. **Thirteen assertions, and two mutations run and caught**: `nullsFirst: true` → `false` on the account order (two assertions red) and the `finally` turned into a plain block (one red). **The test also found its own bug first**: `statement('mal_accounts')` took the *first* match, which is now `markAccountSwept`'s `update` rather than the cron's `select`, so the ordering assertion was being made against the wrong statement — the helper now selects by a marker, and its comment records why “the first `.from()`” is not good enough in a file with six of them.

1,836 tests in 114 suites green, `npx tsc --noEmit` clean. **NOTHING IS PUSHED AND NOTHING IS DEPLOYED** — check `CA` is one migration push and one `mal-monthly-sync` deploy, and **its weakness is stated in the check itself**: a sweep rotation cannot be observed in one run, so what `CA` can confirm is that the sweep still works and that the columns are being written, not that the starvation is gone.

# Plan 82 — The match it will not take you to · ✅ **CHECK `CB` PASSED 2026-12-21, user-reported — in a batch of three (`CB`, `BH`, `CC`) reported together with no clause-by-clause detail, so the later-season link target — q5’s named trap and the one clause the check says is worth doing deliberately — is recorded as unobjected-to rather than separately confirmed. THE PLAN IS FINISHED.** **Previously: SIGNED OFF AND BUILT 2026-12-11, all six sub-steps in one sitting. It was the only check on the list needing NO migration and NO function deploy, since every line of this is client code.** Signed every question as recommended: q1 (a) with a badge not a dim, q2 (a) the all-tracked state only, q3 include the browse grid, q4 a sibling hook.

**The fix was mostly a matter of not throwing the data away.** `useDiscoverResults` filtered on the way out — deliberately, so a show added from this very screen vanishes with no refetch — and `fetched`, the unfiltered array, derived the `allTracked` flag and was then dropped one line later. So the screen knew the show existed, knew you owned it, and would not take you to it. `READY` now carries `trackedMatches`, populated by `trackedMatchesFor` **in the all-tracked state and nowhere else** (q2(a)), and `ResultsGrid`'s empty branch renders the old sentence as a *heading* over badged cards instead of as a full stop. **No new MAL call** (criterion 4) and the out-filter is untouched (criterion 5).

**The one genuinely new piece of machinery was the link target, and q5 named the trap before any code was written.** The series page is keyed by **local series id**; a search result carries a `malId`; `useTrackedMalIds()` returns a `Set` with no id in it. So `useTrackedSeriesIdByMalId()` is a sibling hook (q4) over the same library query — and it maps **every entry's** MAL id, not the root's. A MAL result is a *season* and the library row is the *series*, so looking a result up by `rootMalId` would miss exactly the later-season case, **which is most of them**. That is the one clause of check `CB` worth doing deliberately, and the mutation that keys the map on `rootMalId` is caught.

**Badged, not dimmed, and the reason is in q1.** A dimmed control conventionally means "you cannot press this" — the opposite of the truth here, where the whole point of the variant is that it IS pressable, to somewhere else. `PosterTile` gained a `badge` and an `actionLabel`; the latter exists because the accessibility label used to end with the hardcoded *"adds it to your library"*, which a tracked tile would have announced about a show the user already owns. **The badge is solid `primary` on `onPrimary`, not a tint**: it sits over cover art of unknown colour, so a translucent fill has no predictable contrast behind it. That pair is already asserted at ≥ 4.5 by `themeContrast.test.ts` and measures **5.30:1** — derived on paper, and `CB` asks the user to say if it looks wrong anyway, because readability over pale art is a thing only eyes settle.

**TWO EXISTING TESTS WENT RED, BOTH CORRECTLY, AND BOTH WERE UPDATED RATHER THAN RELAXED.**
`announcedControls.test.ts` pins an **inventory** of every file using `aria-hidden` — "exactly these two files hide anything" — and the badge makes a third. Growing that list is a decision (`prd/64` q4 was exactly that decision), so the test now names `PosterTile.tsx`, asserts it hides **once**, and gained a second test pinning *why* the hide is legitimate: the tile's own `accessibilityLabel` already carries the badge text, so the two lines are one decision and are asserted together. **If the label ever stopped including `badge`, hiding it would silence it on both platforms with nothing saying so.** That is the strongest thing this plan added to the suite and it came from being caught, not from foresight.

**One self-inflicted error worth recording, because the test suite did not catch it and could not have.** Threading `onOpenTracked` through the two `ResultsGrid` call sites, the patch **deleted `notGroupableMessage` from both** — the prop whose message criterion 6 and the PRD's explicit out-of-scope list both say must stay untouched. `npx tsc` would have caught it eventually (the prop is required), but it was spotted by re-reading the call sites rather than by a tool, and restored in the same minute. **The lesson is the one plan 50 already recorded in a different form: a patch that replaces a block is not the same as a patch that inserts into one**, and the two call sites here differ by one line, which is what made the sloppy replacement look right.

**24 tests added, six mutations run, all six caught** — the lookup keyed on `rootMalId`, the q2(a) gate removed, the browse path dropping the field, navigating to `/series/preview` instead of the real page, the new branch widened to swallow the not-groupable cause, and the badge dimming instead of badging. **1,913 tests in 118 suites green, `npx tsc --noEmit` clean.**

**q2(b) is the recorded follow-up**, and it is deliberately not built: showing tracked matches under their own heading *whenever any exist* is strictly more useful, but it changes a screen that is working for everybody rather than fixing a dead end. It is **one condition** in `trackedMatchesFor` when someone wants it, which is why that helper filters rather than returning `fetched` directly. Discover's search dead-ends on a show you already track: it says “Every match is already in your library.” and declines to take you there, so the only route is backing out to the Library and searching again in a different box. **The data is already in hand and thrown away one line later** — `DiscoverRepository.ts`:479-480 keeps `fetched` only to derive the `allTracked` flag and renders `shown`. **What does not exist is the link target**: the series page is keyed by local series id, a search result carries a `malId`, and `useTrackedMalIds()` returns a `Set` with no id in it, so a `malId → series id` lookup is the one genuinely new piece of machinery. **⚠️ THIS IS THE SECOND PRD OF ONE SITTING, against the standing one-per-sitting rule** — a judgement call made at the user's direction (“keep going with the fairness migration and the Discover state”), on the grounds that coding it would have broken the harder rule to keep the softer one. **If the user would rather it had waited, it goes back on the pool.** Five questions, and **q2 is the real scope decision**: only the all-tracked state, or tracked matches always shown under their own heading — the second is strictly more useful and changes a screen nobody has complained about. q5 records the trap: the obvious implementation looks up by root MAL id and misses exactly the case where the match is a later season, which is most of them.

# Plan 80 — The link nobody asked for · **ALL FIVE STEPS NOW BUILT. Steps 1-4 landed 2026-12-10; STEP 5 — the whole OAuth binding fix — was SIGNED OFF AND BUILT 2026-12-11, in one sitting, all nine of its sub-steps. WHAT IS LEFT IS TWO CHECKS, both the user's: `BY` (steps 1-4's push and deploy) and `BZ` (step 5's migration, app deploy, four function deploys and four flows).** Four security and robustness fixes brought by an external review of the live app, **each verified against the tree before being believed** — and three of that review's other items were already fixed, so they are recorded below rather than rebuilt. No PRD for steps 1-4: they are fixes, and the one data-model change among them (the quota table's primary key) was put to the user and answered.

**Step 1 — the two one-time credentials are claimed atomically.** `mal-session-exchange` and `mal-oauth-callback` both did `select` → check `used` in TypeScript → `update` in a second statement, so two requests carrying one code or one state could both pass the check: one MAL authorization code spent twice, or one handoff minting two Supabase sessions. Both are now a single `update({used:true}).eq(key,…).eq('used',false).gt('expires_at',…).select()`, with the preconditions in the **write's own** `where` so Postgres evaluates them under the row lock, and `length !== 1` as the success test — **not** a truthiness check, because `[]` is truthy and would read a lost race as a win. `expires_at` is compared against the function's clock rather than Postgres' `now()`: PostgREST would need the literal `'now'` for that and **this project cannot verify that literal's behaviour through the client** (no staging DB, and the user cannot run SQL), so the obviously-correct form was taken over the clever one. The claim still precedes the MAL exchange, deliberately — a spent-then-failed state is better than one that stays replayable while MAL is unwell. `__tests__/singleUseClaim.test.ts` pins the **shape of the chain, not the file**: the broken version contained `used` and an `update` too, just not in one statement. One mutation run and caught.

**Step 2 — a refused token refresh is classified before the link is dropped.** `mal_refresh_token_if_needed` deleted the whole `mal_accounts` row, tokens and all, on **any** 400 or 401, recording nothing about why. RFC 6749 §5.2 gives `invalid_client` and `invalid_request` the same statuses as `invalid_grant`, so **a mistyped or rotated `MAL_CLIENT_ID` unlinked every account that refreshed while it was wrong**, and told each of them their MyAnimeList link was gone. Now only `invalid_grant` deletes; every other 4xx raises and keeps the row; an unparseable body keeps the row, because absence of evidence is not `invalid_grant`. `raise log` carries the status and MAL's error code and **no token, no `user_id` and no MAL id** (guardrail #2 and #6 — the same reason `mal-oauth-callback` prints nothing), which is accepted as meaning a log line cannot say *whose* refresh failed.

**⚠️ THE MOST USEFUL THING IN STEP 2 IS WHAT THE MUTATION RUN CAUGHT: the first draft was re-derived from `20260807000002_mal_accounts.sql` and would have reintroduced SQLSTATE 42702.** A `RETURNS TABLE` column is a plpgsql variable, `mal_accounts` has an `access_token` column, and an unqualified reference matches both — an error on **every** call, which takes mal-import, mal-push and mal-monthly-sync down together. The live definition was `20260812010000_fix_mal_refresh_ambiguous_column.sql`'s, carrying an `ma` alias. So `__tests__/refreshFailureClassified.test.ts` **finds the last `create or replace` across all migrations in apply order** rather than being pointed at a path — a path-pinned test would stay green while a later migration reinstated the old behaviour — and it **pins the alias**, which is the regression nothing else in the repo could see. Five of its nine assertions fail against the old definition; that was measured, not assumed.

**Step 3 — `taste-profile` gets a ceiling and payload caps.** It held `GROQ_API_KEY` and spent no quota at all: the consent check is not a ceiling, since it passes every time for an account that has consented once, so **a guest with the anon key every bundle ships could loop it**. The user chose its **own bucket** over taste-candidates' shared 25/day counter, so `20261210010000_model_call_quota_kind.sql` widens the primary key to `(user_id, day, kind)` and `model_call_consume` takes a `p_kind`; the column's `'candidates'` default **is** the backfill, every existing row having been written by that function. 10/day here against 25 there, because a profile is regenerated when the library moves rather than browsed.

**The two-argument `model_call_consume` is kept as a delegating shim, and that is deliberate debt.** A migration push and a function deploy are two manual steps here, so one of the two is stale whichever order they happen in; without the shim, the window where the migration led the deploy would be a quiet 500 on every fresh-pick request, which the client degrades to a notice and which therefore survives unnoticed for weeks. **Drop it once both functions are deployed and nothing calls the two-argument form.**

**Step 3's caps are `MAX_TITLES_PER_LIST = 1000` and `MAX_TITLE_LENGTH = 512`, generous on purpose because over-cap is a 400 rather than a truncation.** `buildTastePayload` sends titles uncapped by decision, so a cap set at what reads well to a model would hard-fail the heaviest real user — the cap's job is bounding one request, and what bounds cost is the ceiling. 512 is **derived on paper**: all six `DROP_REASON_LABELS` joined is 97 characters, the longest `DROP_POINT_PHRASES` entry is 35, the punctuation around them is 5, so the annotation tops out at 137 and 375 is left for a title. The test computes that from the **exported labels**, so a seventh, wordier drop reason fails Jest rather than quietly starting to refuse real libraries.

**Step 4 — the whole-library reads are paged.** `fetchLibrary` read `series` and `series_entries` with two unpaged `select`s, and `shared-library` read `series` the same way. **PostgREST answers with at most 1,000 rows and a short response is not an error**, so a large library silently lost rows — no throw, no log line, no partial flag, just shows missing from the Library or seasons missing from a show. **And the ceiling is far closer than “1,000 series” sounds: `series_entries` holds one row per season or film, so roughly 300 series reaches it.** `src/repositories/paging.ts` and its deliberate Deno twin `supabase/functions/_shared/paging.ts` (the arrangement `_shared/privacyNotice.ts` has with `src/domain/consentGate.ts`, both constants pinned equal by a test) page until a short page, throw on any page's error, and throw at a 50-page ceiling rather than return a truncation.

**Step 4's subtle half, which a naive fix would have left in place: `.range()` is `OFFSET`/`LIMIT`, and rows tying under the `ORDER BY` have no promised position.** So paging the series read — ordered only by `title`, which two shows can share — can return one row on two pages and skip another, and `series_entries` had **no `order` at all**, making its paging undefined outright. Every paged query now ends on `.order('id')`. `shared-library`'s error branch became a `catch`, because a page that fails halfway must not come back as a short library. `__tests__/libraryPaging.test.ts` is **half a real behavioural test** — the helper is pure control flow, so under-a-page, exactly-a-page, three-pages, a mid-read error and the ceiling are driven with a fake page source, every figure derived from `PAGE_SIZE` — and half source-shape, which is the half the user asked for: it fails if either query goes back to unpaged, **counted** so that paging one and not the other fails too. One mutation run and caught.

**Three of the review's items were ALREADY FIXED, and are recorded rather than rebuilt** — the re-measure rule earning its keep again. (1) The white-on-white selected Catch-up kind chip: `AppChip` applies `selected && activeFill` **after** the caller's `style` as of the fill-order fix, so `recommend.tsx`'s `kindTab` can no longer undo it, and `__tests__/touchTargets.test.ts`:202-216 pins that ordering **naming this exact defect**, while `themeContrast.test.ts`:622 already asserts the pairing. (2) `aria-selected` on the two `role="tab"` sites: both go through `src/a11y/webAria.ts` as of plan 70, emitted **only when true**, because `tab` carries an implicit default of false. (3) `taste-candidates` on every Recommended open: `recommend.tsx` hydrates from the stored list and recomputes only when the fingerprint is stale or nothing is stored, so an unchanged library costs no model call. It still spends one on a first-ever open and after any library change, which is what “actually stale” means here; narrowing it further is a change to `recommendationListFingerprint`, not a fix.

**And one of the review's claims is false in the direction that matters.** “Saving one season tick refetches the whole library” — `setWatchState` has gone through `optimisticLibraryUpdate` since the Phase 12 cutover and triggers no refetch at all. **The refetch is Realtime echoing the device's own write back**: the `postgres_changes` subscription fires on the user's own rows and invalidates `['library', userId]` (`realtime.ts`:84). So the fix is suppressing the self-echo, not adding an optimistic update, and it belongs with the performance work rather than here.

**⚠️ A LESSON WORTH MORE THAN ANY OF THE FOUR STEPS, now also in the session memory.** `core.autocrlf` is `true` here with no `.gitattributes`, so **`git checkout <file>` to undo an edit rewrites a committed-LF source file to CRLF** — and six assertions in `__tests__/consentGate.test.ts` slice a function out of `AnimeRepository.ts` with `indexOf('\n}\n')`, which cannot match `\r\n}\r\n`. The slice collapses to a single character and every assertion against it fails with `Received string: "e"`. One `git checkout` broke all six. **It also produced a false diagnosis that was nearly reported as fact**: re-running the test “proved” the failures were pre-existing at HEAD, but the `git stash` used to check that had itself already converted the file. A line-ending question is settled by comparing the blob to the tree (`git show HEAD:<path> | od -c | grep -c '\\r'`), never by stashing. **Never `git checkout` a source file in this repo** — re-edit it, or restore from the scratchpad.

1,823 tests in 113 suites green, `npx tsc --noEmit` clean. **NOTHING IS PUSHED AND NOTHING IS DEPLOYED**, which is the whole of check `BY`: two migrations to push and five Edge Functions to deploy — `mal-session-exchange`, `mal-oauth-callback`, `taste-profile`, `taste-candidates` and `shared-library` — all of it the user's.

**Step 5 — SIGNED OFF AND BUILT 2026-12-11, every question as recommended.** q1 = **(a) + (c)**, q2
= **sign-in keeps the handoff shape**, q3 = **no invalidation of existing links**, q4 = **the brief
broken-link window is accepted** rather than teaching the callback two shapes for one release. The
nine sub-steps of `prd/80`'s own implementation plan all landed: the migration, `_shared/binding.ts`,
`mal-oauth-start`, `mal-oauth-callback`, the new `mal-oauth-finalize`, `mal-session-exchange`, the
client on both platforms, the tests, and check `BZ`.

**The shape: the callback stages, finalize commits.** `mal-oauth-callback` no longer writes
`mal_accounts` for the link variant at all — it inserts `mal_pending_links` and redirects with
`finalize=`. `mal-oauth-finalize` is new, authenticated, and requires **both** the binding secret
(proving "same client") and `auth.uid() == pending.user_id` (proving "right account"). **Neither is
redundant**, and that is the whole analysis: the secret cannot prove which account, the session
cannot prove which flow, and the old defect was accepting a flow that proved only the second. The
sign-in variant got the mirror treatment at `mal-session-exchange`, which closes the login-CSRF
twin — complete consent with your own MAL account, send the `handoff=` redirect on, and the
recipient was silently signed in to your account.

**⚠️ THE RESIDUAL RISK IS ACCEPTED, NOT CLOSED, and three separate files say so** — the migration
header, `mal-oauth-finalize`'s header, and check `BZ` itself. An attacker holds the secret for their
*own* flow legitimately, so a victim who has **never linked MAL in this app** can still have their
tokens land on the attacker's account. q1(a)'s already-linked refusal catches only the case where
the victim had linked here. The real fix (confirming the MAL identity in the UI) costs the
guardrail-#6 reversal of putting a MAL identity field back on screen, and is written down as the
thing to do if this app ever has users who are not the developer.

**TWO CORRECTIONS THE BUILD MADE TO ITS OWN PRD, both from the code rather than from reasoning.**
(1) **`mal_pending_links.user_id` is `not null`, where the PRD's DDL wrote it nullable** "for the
sign-in variant" — but q2 was signed as *sign-in gets no pending table*, so there is no null case.
This is not tidying: a null owner cascades from nothing and matches no `.eq('user_id', …)`, which is
exactly what makes `mal_oauth_sessions`' rows permanently unreachable by `delete-account`'s sweep,
and plan 62 had to add a cron prune to compensate. `not null` means this table needs **no**
`NULLABLE_USER_ID` entry and cannot repeat that defect — and `accountOwnedTables.test.ts` proved the
coupling by going red when the column was mutated back to nullable. (2) **The PRD's step 8 asked for
`clientGrants.test.ts` to be extended to the new table, and it needed no change**: that file's
census names every client-reachable relation, so a grant on `mal_pending_links` turns it red
already. **Verified by mutation rather than assumed** — adding `grant select … to authenticated`
failed two tests across two files.

**One defect this step introduced and caught before committing.** The native finalize happens in
`app/auth.tsx`, which then navigates to the account screen — a **fresh mount**, so a failure put in
that screen's local `message` state would be gone before anyone could read it. The first draft
passed `params: { error }`; the account screen reads no such param, so **a failed link would have
looked like a silent success**. It now passes `linkError` and the screen seeds its `message` from
it, and `oauthBinding.test.ts` asserts both halves use the same name — a rename on one side alone
restores the silence. **The web half needs none of this**, because there the finalize runs in the
window that called `linkMalAccount()` and the result resolves straight back through the promise.

**`malAccountResolution.test.ts` went red, correctly, and was updated rather than relaxed.** It
counted **two** metadata clears and two `mal_accounts` upserts *inside the callback*, one per
variant. One of each moved to finalize, so the counts now read across both files, with each upsert
pinned in its own file because the value expression differs — `me.id` in the callback (straight from
MAL's `users/@me`) against `pending.mal_user_id` in finalize (read back off the staged row). **The
claim is unchanged in substance; only its address moved.**

**52 tests added across three files, and nine mutations run — every one caught.** Three on the
migration (a bare `grant select on public.mal_accounts`, which is the edit guardrail #2 names as
*the* plausible wrong one; a client grant on the new table; dropping the new table from the prune
job), two on the primitive (a missing stored hash treated as a pass — the silent-disable; SHA-256
swapped for SHA-1, visible only because the expectations are **published FIPS 180-4 vectors** rather
than values read off the implementation), and four on the functions (dropping `auth.uid()` from the
claim, moving the secret check after the write, dropping q1(a)'s refusal, and reverting the callback
to writing the link itself). **1,888 tests in 117 suites green, `npx tsc --noEmit` clean.**

**⚠️ CHECK `BZ` CARRIES A DEPLOY ORDER AND IT IS NOT ARBITRARY: migration, then the app, then the
functions.** A *new* app against *old* functions still works, because the legacy `linked=1` branch
was deliberately kept on both platforms. An *old* app against *new* functions **silently fails to
link** — the callback hands back a `finalize=` code the old client does not recognise, so it lands
on the account screen with nothing linked and no error. So functions-first is the one order that
breaks the flow, which is why the check states the reason rather than only the sequence.

**Three stale `Pass:` totals in `CHECKS.md` were corrected in the same sitting** — `BW` said 1,777,
`BY` 1,823, `CA` 1,836, against a live 1,888. Each now says to read the figure as a **floor**. This
was a live defect in the paperwork, not housekeeping: a later plan adding tests was quietly turning
a correct run into a reported failure, and all three checks are unrun.

**Still owed on this plan: prd/15's inventory should name `mal_pending_links`** as a second table
holding MAL tokens in transit. It adds no new *category* under §3(c) — the tokens are already
inventoried and disclosed — so it is a documentation follow-up rather than a decision, and it is
recorded here instead of being done silently.

# Plan 37 — the list that cannot fill itself · **STEP 3 CLOSED AS ABANDONED 2026-11-23. Check K — the probe reading that decided whether step 3 ships — was ticked without its numbers, so the measurement that would have justified building it does not exist. `prd/21` was **deleted 2026-11-27** and is read with `git show 0d91049:prd/21-recommendation-supply.md`, which is still the only written form of what step 3 would be; re-opening this means **re-building** the probe and then running it — plan 75 deleted *the probe* on 2026-12-19, so there is nothing left to run. (Corrected 2026-12-20 by plan 89: this sentence said `prd/21` was KEPT, against the citation key, the banner and the disk, and it was the one defect where the stale copy was the HEADING.)** Signed off and probed 2026-11-14**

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

**Step 3 — the union itself, NOT STARTED and gated on step 2's numbers** (owed check K below). **The probe that would produce those numbers is GONE as of 2026-12-19** (plan 75 step 2): step 2's code was deleted with plan 36's, so reviving this means re-building the probe before anything else. `seedMalIds` and its seven tests are what survive of step 2.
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

# Plan 41 — The shared list page reads too small · **STEP 2 BUILT AND HANDED OVER 2026-11-26 — check `AR`, the same page and the same two browser widths as `AQ`, so the two go in one sitting. STEP 3 (gate line 9, re-run — the line is read through `git show fbd945d:build_plan.md`, since the gate was compressed out of this file on 2026-11-27, and its result is reported inside `AR`, so it takes no letter: 2026-12-24, `prd/92` q4 (b)) IS WHAT IS LEFT. SIGNED OFF 2026-11-18 — six as recommended, q3 CHANGED and q6 closed, both by plan 44 landing first. It is now purely the type-scale change**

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

# Plan 42 — Arc tracking for three more shows · **STEPS 3 AND 4 BUILT 2026-12-24, in one sitting — the registry generalized (check `CH`) and the import path's unguarded `WATCHED` write guarded (check `CI`). STEP 2 HANDED OVER 2026-11-25 — check `AP`, a measurement with NO CODE. SIGNED OFF 2026-11-18, all seven as recommended. Seven steps, one show each with its own check, HxH → Naruto → Bleach. Needs no migration**

> ## ⚠️ THE GATE THIS HEADING USED TO STATE WAS WIDER THAN `prd/28`'S OWN, and it is corrected rather than worked around — 2026-12-24
>
> This heading said *"everything from step 3 on is gated on it"*, meaning check `AP`. **`prd/28`
> does not say that.** Read against the PRD itself, the measurement gates exactly two things: **step
> 6** (*"written only after step 2 has said what else is in that group"*, its own sentence) and the
> **stop condition** — if the HxH preview shows the 1999 series as a season, `alternative_version`
> is reaching the chain and the plan stops until that is understood. **Step 5** needs step 2 in
> substance too, since HxH's real episode count is question 3's answer and `prd/28` says twice it
> must be read off MAL rather than taken from any file. **Steps 3 and 4 read nothing from the
> measurement at all** — step 3 adds no show and changes no behaviour, and step 4 is a guard on the
> import path that fires for One Piece today.
>
> `CLAUDE.md` says the PRD wins on exactly this kind of conflict and the plan is corrected, which is
> what this block does. **The widening was this file's 2026-11-25 paraphrase, not a decision**, and
> it had kept an ungated step out of fourteen consecutive "nothing is buildable" sweeps. **The user
> was asked before it was acted on** rather than having the reading applied silently.
>
> **What is still gated: steps 5, 6 and 7.** **Step 4 was NOT, and it was built in the same sitting**
> — its own block is below. **So what is left of this plan is the measurement `AP` and the three
> shows behind it**, plus checks `CH` and `CI`.

> ## Step 4 landed 2026-12-24 — the rule got a name, and the mutation that mattered was the one a behavioural test could not reach
>
> **The defect, exactly as `prd/28`'s correction 4 describes it.** `ImportRepository`'s entry mapping
> was a bare `imported?.kind === 'COMPLETED' ? 'WATCHED' : 'UNWATCHED'` with no arc-tracked
> exclusion, so an imported-complete One Piece landed as a **`WATCHED` season over twelve unticked
> arcs** — and the first arc tap recomputed the entry from the resulting key set and sent the series
> **backwards**. The Add path, the reconcile row and "Mark all" have carried that exclusion all
> along; the import path never did. **q5 was signed as recommended: guard the write, do not fill the
> arc set.**
>
> **The rule is now `importedWatchState` in `src/domain/importStatus.ts`**, beside the other
> import-mapping rules, asking the same question through the same `isTickableOnAdd` predicate rather
> than restating it — four paths, one rule. **Routed rather than inlined, and the reason is plan 54
> step 2's**: `toReconcileSeries` is module-private and the repository pulls in the Supabase client,
> so an inline condition has nothing a test can point at. **No migration and no schema change** — the
> guarded entry imports `UNWATCHED` with no arc keys, so criterion 5 holds; the faithful alternative
> would have needed `add_series` re-created, which `prd/26` is already planning.
>
> **One condition in one place covers both import paths**: `runImport` and `runAdditiveSync` share
> `toReconcileSeries`. `DiscoverRepository`'s own mapper hardcodes `UNWATCHED` and cannot produce the
> lie. **21 is imported as `ONE_PIECE_MAL_ID` rather than written as a literal**, so the cases survive
> a second show being registered instead of needing an edit.
>
> ⚠️ **SEVEN MUTANTS RUN, ALL SEVEN KILLED — but only after an arm was added for the one a
> behavioural test cannot reach.** Reverting the **call site** to the old inline test, leaving
> `importedWatchState` defined, correct and **never called**, passed all five behavioural cases and
> the whole suite. **That survivor is the defect itself**, so unlike step 3's it is closed rather than
> recorded: a source-text arm pins the file's only `watchState` write to
> `importedWatchState(imported, entry)` exactly, and pins the bare composition as a negative. **It
> strips comments first, and that is not boilerplate** — a negative assertion over source text is
> falsified by prose *about* the code exactly as a positive one is satisfied by it (plan 41 step 2 hit
> this running backwards), and the call site's own comment names the inline form it replaced. The
> other six: guard removed, guard inverted, `COMPLETED` test dropped, always-`UNWATCHED`, `&&` to
> `||`, and a hardcoded tickable entry at the call site.
>
> **2036 tests in 124 suites green, from 2030. `npx tsc --noEmit` clean.**
>
> **`markAllEntriesWatched`'s "One Piece is the only arc-tracked id" comment is LEFT ALONE, and that
> is the PRD's instruction rather than an omission**: step 4 says to correct it *only if step 6
> falsifies it*, and step 6 is not built — `ARC_REGISTRY` still holds one row, so the comment is
> true. It is named here so it is not lost when Naruto lands.

> ## Step 3 landed 2026-12-24 — one map with one row, and four mutants killed with a fifth left standing
>
> **`arcsForMalId`'s `malId === ONE_PIECE_MAL_ID` comparison is now `ARC_REGISTRY.get(malId)`**, over
> a `ReadonlyMap<number, Arc[]>` holding exactly one row. No new show, no behaviour change: the same
> array *reference* comes back for id 21, which is why `arcs.test.ts`'s existing `toBe(ONE_PIECE_ARCS)`
> identity assertion still holds untouched — `seriesMapping.ts` and `app/series/[id].tsx` both rely
> on getting the registry's own array rather than a copy, so that assertion is now commented as the
> thing it pins.
>
> **The three invariants moved onto the map**, registered by a loop over its entries rather than
> written against `ONE_PIECE_ARCS` by name: ascending non-overlapping ranges, unique keys, a
> non-empty list, each in a `describe` named for its `malId` so a failure says which show broke.
> **Figures derived on paper from `arcs.ts`, not read off a run: 1 registered show, 12 arcs.**
> `arcs.test.ts` goes 8 tests → 11; the suite **124 suites / 2030 tests green**, from 2027, and
> `npx tsc --noEmit` clean.
>
> **The mutation `prd/28` step 3 asks for was run and it fails on BOTH counts separately**, which is
> the condition the step attached: a throwaway second show carrying a duplicate key *and* an
> overlapping range turns `malId 99 > has a unique key for every arc` and
> `malId 99 > has its arcs in ascending, non-overlapping episode order` red independently. Three more
> were run and all three are caught — a second show with an **empty** list (the non-empty invariant),
> an **empty registry** (the vacuity case), and **One Piece losing an arc** (the 12 figure).
>
> ⚠️ **ONE MUTANT PROVABLY SURVIVES, and it is written into the test's own header rather than
> papered over** — plan 55 step 5's precedent. Reverting `arcsForMalId`'s body to the old ternary
> **while leaving `ARC_REGISTRY` in place** passes all 11. With a one-entry registry the two forms
> are indistinguishable by any observation, so no test can kill it; what it would really cost is a
> **second show the invariants validate and the lookup never serves**. The guard for that is a new
> `is reachable through arcsForMalId` assertion, **vacuous today by exactly the same argument** and
> red the moment a second row is added — which is when the hazard becomes real.
>
> **The file header was false in a second way and is fixed in the same commit**: it said the lookup
> is consulted in *"the one place"*, `app/series/[id].tsx`. There are **three** callers —
> `src/domain/addChoice.ts`, `src/repositories/seriesMapping.ts` and that screen — and the claim
> predates two of them. `CLAUDE.md`'s rule is that when you change how something works, the comments
> describing it are part of the change.

> **Where this plan stands, 2026-11-25.**
>
> - **Step 1 — the sign-off.** Done 2026-11-18, the seven answers in `prd/28`'s own block.
> - **Step 2 — the measurement. HANDED OVER, check `AP` open. No code at all**, and nothing from
>   step 3 on may be written until it reports back: step 6 (Naruto) is written *only after* step 2
>   says what else is in that group, and the whole plan **stops** if the HxH preview shows the 1999
>   series as a season.
> - **Step 3 — the registry generalized. BUILT 2026-12-24**, check `CH`. See the block above for
>   the mutation result and for the gate correction that made it buildable.
> - **Step 4 — the import defect. BUILT 2026-12-24**, check `CI`, in the same sitting as step 3.
> - **Steps 5–7 — not started**, and all three wait on `AP`: HxH → Naruto → Bleach.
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

# Plan 79 — The bound that sits above the ceiling · **STEPS 1-6 ALL BUILT 2026-12-06, IN ONE SITTING — every line of code this plan has AND its documentation. THE PLAN IS DOWN TO CHECK `BW` ALONE** (this heading said "down to step 6's last bookkeeping" until 2026-12-14, while the same sentence described step 6 as done; `prd/65`'s step 6 has both its items and step 6 is now marked done in the PRD too). ⚠️ **AND ITS STEP 6 SHIPPED A FALSE SENTENCE, FIXED 2026-12-14** — see the ninth non-code sitting's block in the banner: the `PUSH_CHUNK_SIZE` paragraph it rewrote called the in-Postgres `http_post` unbounded, which the vendor read of the same day had already disproved. `_shared/importBudget.ts` is import-free and `Deno.`-free on `_shared/pushTargets.ts`'s precedent, so **Jest imports and EXECUTES it** — which is the whole of what q2 (a) bought, because the assertion that matters is the **inequality** and a comment cannot fail. The derivation, on paper: budget `150_000 - 20_000 = 130_000`; details `ceil(50/10) = 5` waves → `30_000 + 100_000 = 130_000` fits, six waves → `150_000` does not; list 5 pages → fits, 6 → does not. **So the cap is 50, not 100, and the page budget is 5 pages = 5,000 entries** at the documented `limit` maximum, with `DETAIL_CONCURRENCY` left at 10 (guardrail #3's self-imposed half, not an omission). Step 4 **fails honestly** (q3 (a)): `ListPageBudgetExceeded` is caught ahead of the catch-all and answered with a worded sentence at **413** — the status is the point, since `errorMessage.ts` discards a 500 in favour of the screen's generic fallback, so a budget returned at 500 would refuse the user without telling them why. It **throws rather than returning what it has**, criterion 6. Step 5 routes `postToken` through `malProxy.ts`'s now-**exported** `timedFetch`, so the 20 s figure stays in two places and not three, and **criterion 5 is held by a scan over the whole directory** rather than three named assertions (the two Groq calls are the stated exception, matched on `fetch(GROQ_URL` so a *second* bare fetch in either file is still caught). **TWENTY-ONE MUTATIONS RUN, TWENTY CAUGHT, AND THE ONE SURVIVOR IS THE FINDING**: deleting the page-budget guard from the loop left everything green, because that assertion was "the source contains `MAX_LIST_PAGES` and `LIST_TOO_LONG_MESSAGE`" — both still true with the bound gone, since the import line names the constant and the message is still declared. Rewritten to assert the guard's **position** (inside the loop, ahead of the fetch), which then also caught the off-by-one and the return-what-you-have mutations. **A source-text assertion that names a symbol rather than its place is the vacuity trap in this class.** Step 6 also rewrote `PUSH_CHUNK_SIZE`'s stale paragraph rather than deleting it as satisfied (the sign-off's instruction), gave `DETAIL_BATCH_SIZE` the server cap to cite, and added one clause to `SPECS.md` §2 — **a deliberate step-6 deviation**, since the step's condition named q3 (b): the sentence described the pagination as unbounded and q3 (a) changed what a 5,000-entry library gets, so criterion-driven scope wins over the sentence count in the plan line (plan 55 step 6's lesson). 1,777 tests in 110 suites green. **NOTHING IS DEPLOYED**: that is `BW`'s second clause, four functions carry the changed `malAuth.ts`, and only `mal-oauth-callback` executes the fixed line. Previously: **SIGNED OFF 2026-12-06 — q2, q5, q6 and q7 all as recommended, and q1/q3/q4 were settled by the step-0 read the day before, so the plan is fully signed and its steps 1-5 are ordinary buildable work. ⚠️ **READING THE FOUR ANSWERS TOGETHER FALSIFIED q6's PREMISE, and the false claim is INHERITED FROM PLAN 55**: `postToken` has exactly one caller, `exchangeAuthorizationCode`, reached only by `mal-oauth-callback`. The token REFRESH never touches it — `getValidMalAccessToken` calls the Postgres RPC `mal_refresh_token_if_needed`, which makes its own MAL call via `extensions.http_post` inside one transaction (`20260812010000`:52). So `PUSH_CHUNK_SIZE`'s comment is wrong twice (it is the authorization-code exchange, not a refresh, and it is not in `mal-push`'s path at all) and **step 6 must REWRITE that sentence rather than delete it as satisfied**. q6 stays (a) on a better argument — it bounds sign-in and MAL-linking, a real hang with no timeout — but **criterion 1's 30 s preamble budget is now a STATED ASSUMPTION this plan does not discharge**, and the thing that would is a migration (no `http_set_curlopt` anywhere in `supabase/migrations/`), recorded as a NEW CANDIDATE under "What is still owed" rather than smuggled in. Scope gains `malProxy.ts` exporting its `timedFetch` for `malAuth.ts` to reuse, and **`REQUEST_TIMEOUT_MS` does NOT move** — relocating it would touch eight functions. **`BW`'s deploy clause is four functions, not one** (`malAuth.ts`'s importers), only one of which executes the fixed line, and one of which is the only function with `verify_jwt` off. Previously: STEP 0 DONE 2026-12-05, THE SAME SITTING THE PLAN WAS WRITTEN — q1 is answered and it answers the cheap way: `users/{user_name}/animelist`'s documented `limit` maximum is **1000**, so `fetchWholeList` is correct and already at it, five pages is 5,000 entries, q3 takes branch (a) and q4 is moot. `docs/research/mal-api-v2-fields.md` Appendix A, with its index line, and **finding 4 of that file corrected in place**: the document states FOUR different `limit` maxima, not the one global 100 that finding generalised. Three things it found that nobody asked for are on the PRD: `default: 100` on every path including the 1000 one (so the ten-times page-count error is real for any caller that omits `limit`, which is now a Constraint); `paging.next` IS documented, so the loop reads a sanctioned field and only its budget is ours; and **`fields` is not a documented parameter on that path at all** though the app passes it and depends on it for `media_type`, whose failure mode is silent absence rather than an error. STILL AWAITING SIGN-OFF on q2 and q5-q7, written 2026-12-05. Round forty-six's pick, the third of the three candidates carried from round forty-five and the only one whose claims all held on re-measurement. Seven questions, q1 asked alone AS A STEP-0 GATE — a scoped MAL reference read that decides q3's shape and whether this defect is live or latent. Check `BW` claimed. Two Edge Function files, one new import-free `_shared/` module with a test, at most one client comment. No migration, no new dependency, no screen touched, and no domain logic moved server-side. It needs a `mal-import` deploy, which is the user's**

`prd/65-the-bound-above-the-ceiling.md`. **The defect plan 55 fixed on the push path, left standing
on the import path** — in the heaviest MAL caller in the app, against the same 150 s request idle
timeout `docs/research/supabase-edge-function-limits.md` measured for `prd/41`, and cited here
rather than re-measured.

**The three bounds, and what each is bounded by.** `MAX_IDS_PER_REQUEST = 100` with
`DETAIL_CONCURRENCY = 10` is `ceil(100/10) = 10` waves at `malProxy.ts`'s `REQUEST_TIMEOUT_MS` of
20 s = **200 s worst case against a 150 s deadline**, under a comment whose whole derivation is
"the client batches to well under this anyway". `fetchWholeList`'s `while (page.paging.next)` has
**no page budget and no elapsed budget at all**. And `_shared/malAuth.ts`:21's `postToken` `fetch`
carries **no `AbortSignal`**, so the preamble in front of the list phase is unbounded in principle
— the one term `PUSH_CHUNK_SIZE`'s own derivation says it cannot bound, recorded there and left.

**The derived answers, on paper, in plan 55's form** (30 s preamble + W × 20 s < 150 s ⇒ W < 6 ⇒
W = 5 at 130 s, a 20 s margin): **50 ids, not 100**, and **5 pages**. `DETAIL_CONCURRENCY` is
deliberately **not** raised to fit 100 into five waves — that is twenty concurrent MAL requests,
against guardrail #3's self-imposed "never hammer endpoints in tight loops". The live caller's 25
is three waves at 90 s and does not change.

**q1, alone and gating: what is the documented maximum `limit` on `users/@me/animelist`?**
`fetchWholeList` passes 1000; `docs/research/mal-api-v2-fields.md`'s finding 4 records the
reference's only quantitative limit as *"The maximum value is 100."*, default 100 — stated for
"list endpoints" generally, and the paths it enumerates for a different restriction do not include
this one. **If 100 governs it the page count is 10× what the code assumes and a 600-entry library
is at the deadline today**, which moves q3 from "fail honestly" to "make the list phase resumable"
and grows the plan a step. Reading MAL's own developer reference is guardrail #3's express
carve-out, and five of the eight success criteria stand whatever it says.

**The hazard found in the client while writing it, which decides q5:** `ImportRepository.ts`:119
adds every id absent from a `details` response to an `unavailable` set for the rest of that import,
and the grouping then runs without it. So a server-side **deadline** on the details phase would
silently drop shows from a library — criterion 6 forbids it, the recommendation is a count cap, and
the deadline option is named as rejected rather than left to be re-proposed.

**Scoped out with reasons:** raising the concurrency; the §6/anonymous-session question (the second
carried candidate — lowering the cap narrows that surface as a side effect and **must not be sold
as fixing it**, since `fetchDetails` is cache-first); `MAX_CLOSURE_PASSES`, which bounds rounds and
not any one request; the two Groq `fetch` calls, same family and a different function;
`mal-monthly-sync`'s loops, which no caller is waiting on; and streaming progress, which finding 3b
shows fails **silently with status 200** when it breaches the same timeout.
# Plan 78 — The subtree nobody hides on web · **STEPS 1-5 ALL BUILT 2026-12-02, and only check `BO` is left. The attribute is in at all three sites** — `ProgressMeter.tsx`'s stack `View`, the list row's badge `Chip`, and the grid card's badge `View` — **as `aria-hidden={true}`, written out rather than left bare because `aria-hidden={false}` sets only the iOS half** (edge case 3, and no site in scope is conditional). Each carries its own comment naming `View.js`:71-76 as the warrant for native parity, and the `Chip`'s names **Surface** as where the attribute lands (edge case 1). **Step 1 and step 2 landed together, as the PRD requires them to**, plus step 3 (the one prose sentence) and step 4 (the convention text) — the latter because `prd/41`-style, the PRD itself says step 4 may share step 2's commit, and the former because it names a prop that stopped existing the moment step 1 landed. **THE STEP FOUND A FALSE PASS, AND IT IS THE MOST USEFUL THING IN IT.** `__tests__/meterAnnouncement.test.ts`'s "the meter itself stays hidden and unlabelled" asserted `toContain('accessibilityElementsHidden')` over **raw** source — and stayed **green** after the prop was gone, because the new comment at the site *names* the old prop while explaining the mapping. So that assertion could not tell "this is rendered" from "somebody wrote the word down", which is exactly what `announcedControls.test.ts`'s own `stripComments` header records having learned from the other direction. It now reads comment-stripped source through a local `readCode`, asserts the new spelling, and asserts **both** old props absent. **`prd/64`'s Scope said that file was "correct and untouched" and finding 10 said "one sentence, one file" — both were wrong**: the census missed two live assertions there and a stale comment at `__tests__/touchTargets.test.ts`:244, which is fixed in the same commit. **The guard is six new assertions in `announcedControls.test.ts`**, anchored to a **style key rather than a line number** (`styles.newBadge` / `styles.gridNewBadge`, each used once) because this entry's badge line has already drifted 1058 → 1085 → 1121 — the third drift step 5 was told to record, and the reason the test does not repeat it. Asserted on the **element** via `block()`, not on the file, since two of the three sites are twenty lines apart in `index.tsx` and a file-level `toContain` would pass with one of them bare — which is how the grid card came to be the surface that hid nothing. Plus: both old props absent from the whole tree, the carrying-file set and a per-file count (so a fourth site cannot appear unnoticed), and **one assertion this plan's letter did not ask for** — the status `Text` is NOT hidden, pinning q5's asymmetry where a later sweep would otherwise "finish the job". **THE MUTATION BAR WAS RUN SIX WAYS, each alone, each asserting it had applied**: delete and **misspell** at each of the three sites. All six caught; each fails its own site's assertion plus the count assertion, and the two meter mutations also fail `meterAnnouncement`'s hidden-and-unlabelled test — **a cross-file double that is correct rather than a hole**, two files making two different claims about one attribute. **The misspelling half is the one that matters** (finding 9): `tsc --noEmit` is clean with `aria-hiden={true}` in place, so the test is the only guard between a typo and silently losing the native hiding that worked before. 1,660 tests in 106 suites pass (from 1,654), `tsc --noEmit` clean. **Step 5 done too**: the pool entry is retired below with the line-number drift recorded. **Check `BO` is written into `CHECKS.md` and takes no new letter** — it was claimed when the PRD was written, and `BS` is still the next free one. **Its clause 2 may be unrunnable on the user's own library**, which the line says up front rather than at the end. · Previously: **SIGNED OFF 2026-12-02, all seven as recommended — AND q1's READ FALSIFIED THIS PRD'S OWN FINDING 5. STEP 0 IS DONE** (`docs/research/aria-state-attributes.md` gained a second dated reading, findings 10-15, +515 lines with the existing nine byte-identical; `docs/research/README.md`'s row corrected because both halves of it had become false). **Core-AAM 1.2 does not mention "children presentational" at all** — zero occurrences, no exclusion section — so the rule is **ARIA 1.2 §7.1, which this repo's file already had open**, and the REC that carries it is **Core-AAM 1.1 §5.1.1** (1.2 is a Candidate Recommendation Draft that says it is inappropriate to cite as other than work in progress). **`button`'s value is True but the strength is SHOULD NOT, and §7.1's bullet ends "However, the text content of any excluded descendants is included"** — so the harm is **NOT zero**, the badge's text is in the tree today, and `aria-hidden` is a bullet of the *same* sentence with **no text-content carve-out**, which is the one asymmetry in this plan's favour. **So criterion 3 is the POINT of the plan rather than a side effect.** **Two interactions no question contained, both recorded in the sign-off block:** `aria-hidden` is a *global* attribute and Presentational Roles Conflict Resolution's MUST has no `aria-hidden` carve-out where §7.2's does — a tension the read declined to resolve, which does not change q2's answer because the worst case is the status quo; and **the meter can NEVER satisfy check `BO`'s tree clause** (its subtree holds no text, so it was already SHOULD-NOT-exposed), leaving the badge as the only observable site and therefore the check restated. **WHAT IS LEFT IS STEPS 1-5 AND CHECK `BO`**: three sites (q4 = all three), the attribute inline (q3), the guard in `announcedControls.test.ts` (q6), the status `Text` left alone with q5's CORRECTED reason (its own stated reason was void — it rested on the zero-harm premise the read killed), and `BO` as two devtools reads of which **clause 2 may be unrunnable** because `new_season_available` has never been written by real data. · Previously: **AWAITING SIGN-OFF, written 2026-11-30, round forty-five's pick and the LAST entry the pool held. Seven questions, q1 asked alone — and it is the only q1 in the seven waiting plans that asks whether to READ rather than what to build, because finding 2 makes the code identical under every answer to it. Check `BO` claimed. Two files, or three under q4. No migration, no Edge Function change, no new dependency, no new file, and nothing any screen draws differently. **IT CORRECTS THE POOL ENTRY IT CAME FROM TWICE — on the cost and on the harm — and both corrections make it smaller**

The entry said fixing this "would be a fourth convention rather than the end of one, which is exactly
why plan 70 refused it". **`aria-hidden` is one attribute that does both halves** — forwarded by
react-native-web's allowlist (`forwardedProps/index.js`:41) and mapped by React Native onto
`accessibilityElementsHidden` **and** `importantForAccessibility` (`View.js`:71-76), which is byte-for-byte
what the two sites write today. So this **ends** plan 70's convention instead of starting a fourth, and
`__tests__/announcedControls.test.ts`'s exception list shrinks by one.

**What the plan is**: replace the two props with `aria-hidden` at `src/components/ProgressMeter.tsx`:74-77
and the NEW badge `Chip` at `app/(tabs)/index.tsx`:1121 (plus the grid card's badge at :1198 under q4),
assert the attribute by name in `announcedControls.test.ts` with a **misspelling** mutation as well as a
deletion one, and fix the one prose sentence that names the old prop (`src/domain/progressMeter.ts`:116).

**Three things to read before answering anything.** **Finding 5** — the web harm is *unestablished*, not
small: `docs/research/aria-state-attributes.md`:193 names `button`'s Children Presentational row without
its value, and that file says Core-AAM 1.2, where exposure is specified, was deliberately not read. That
is q1. **Finding 6** — a **third** site carries neither prop, so q4 widens the candidate and under (a) it
is a *native behaviour change*, the one clause of this plan a screen reader would hear. **Finding 9** —
TypeScript does not type-check a hyphenated JSX attribute name at all, so `aria-hiden` would compile,
drop on web, **and remove the native hiding that works today**; the test is what pays for the trade, and
steps 1 and 2 land together or not at all.

**Check `BO`** is web-only and reads the DOM rather than listening to it — there is no screen reader here
on either platform. It needs `npx expo start --clear` (the dev server on this machine does not rebuild on
a file change) and therefore **the user's go-ahead**, and its badge clause may be unreachable: `isNew`
comes from `new_season_available`, which `build_plan.md` records as never having been written by real
data. **The clauses are ordered meter-first for that reason.**

---

# Plan 77 — The version a comment protects · **SIGNED OFF AND BUILT 2026-12-07, ALL FIVE STEPS IN ONE SITTING — THE PLAN IS FINISHED AND HANDS OVER NO CHECK.** Signed off on every recommended answer (q1 (c), q2 bump, q3 leave, q4 both shapes, q5 pin the key never the value, q6 extend the existing file, q7 `BN` as written). **Steps 1-2:** three `Record<keyof T, true>` literals in `__tests__/persistedQueries.test.ts` — `Series` (14), `SeriesEntry` (9) and `LibraryMeta` (**3, not the PRD's 2**) — so a field added, removed or renamed fails `npx tsc --noEmit` **naming the field**, plus the retype guard as a `@ts-expect-error` that goes *unused* if `dropReasons` is reverted to `DropReason | null`. **`LibraryMeta` had to be exported for its type alone**, since it lives in `AnimeRepository.ts` and nothing could reach it; the test imports it with `import type`, which babel erases, so Jest never loads that module. **Step 3:** the constant's doc comment gains the 2026-11-25 drift, the 24-hour bound as the real limit on any missed bump, and the two classes that must not fire; `seriesMapping.ts`:193 gains the comment finding 3 asked for, naming **both** reasons for the `?? []` (`ReconcileSeries.dropReasons` is *optional*, which the PRD did not say, and the stale-blob path, which it did). **Step 4 IS q2's answer, already satisfied: the version is `v2`** — plan 49 step 6 bumped it on 2026-12-05 for its own reason, which discarded every blob `v1` ever wrote, so a third bump would cost every device a slow cold start and protect nobody. The drift is recorded at the constant instead, which is criterion 5's other branch. **So no user-visible behaviour changed, `BN` gets NO BODY and is spent as a claim** — the one check this plan owed had a bump for its subject. **TEN MUTATIONS, ALL TEN ACCOUNTED FOR**: remove `Series.liked` (excess property, named), add an optional `nickname` (missing property, named — the acceptable-prompt class criterion 3 names rather than hides), retype `dropReasons` (unused directive, criterion 2), drop a key from the entry literal, remove `LibraryMeta.privacyNoticeVersion`, 14 → 13 in the count assertion (Jest red), rename `watchedArcKeys` (tsc even suggests the new spelling), delete the `@ts-expect-error` (red, so the directive is not vacuous), **and the two that MUST stay green and did**: a changed `deriveSeriesStatus` (tsc clean, suite green) and a compatible widening of `title` to `string | null` (fails in consumers, never names this test). 1,781 tests in 110 suites, `tsc --noEmit` clean. Previously: **AWAITING SIGN-OFF, written 2026-11-29, the second PRD of that sitting. Seven questions, q1 asked alone, check `BN` claimed. One test file, two comments, and one constant. No migration, no Edge Function change, no new dependency, no screen touched. **IT CORRECTS THIS FILE: the pool entry it came from asserts the persisted shape has not drifted, and it drifted eighteen days after the version was set**

`prd/63-the-version-a-comment-protects.md`. **An inherited candidate**, put up against Phase 13's
unmemoized list rows, the three untested `mal-monthly-sync` ports, and one the round brought (the
session-expired message a guest cannot act on), and chosen by the user.

🚨 **The entry was wrong about the one thing that decides the plan's shape.** It says the stored
shape "has NOT drifted since `v1` was set", verified by diffing `series.ts`, `types.ts` and
`seriesMapping.ts` across `fc4237f..HEAD` and finding "only comment text". **That range holds two
commits.** The one it missed is `7db10ea` — plan 40 step 3, 2026-11-25 — where
`dropReason: DropReason | null` became `dropReasons: DropReason[]`, **a rename and a retype in one
commit, eighteen days after `v1` was set on 2026-11-07**, with no bump. **So the guard the entry
calls weak would have caught a real miss within three weeks of the constant existing**, which is a
much stronger case for building it than the entry makes.

**And `prd/61` re-verified this entry on 2026-11-29**, reporting `PERSISTED_CACHE_VERSION` still `v1`
and its test still asserting only a non-empty string. **Both true; neither was the claim that was
wrong.** The round's durable lesson, and it belongs in Standing lessons rather than only here:
**re-verifying a pool entry means re-testing its CLAIM, not re-reading its subject.**

**Two findings cut the other way and the plan says so rather than overselling itself.** The harm is
a **crash**, not silent wrongness — a renamed field means an old blob holds no `dropReasons` key at
all, so it reads `undefined`, and `canonicalDropReasons`/`toggleDropReason` both call `.includes` on
it (`seriesMapping.ts`:193's `?? []` is the only one of four readers that guards, which makes that
line load-bearing in a way nobody wrote down). **But `PERSISTED_MAX_AGE_MS` discards any blob over
24 hours old**, so a pre-2026-11-25 blob could not reach today's code: the window was about a day
wide and **closed by itself**. It was live for a day; it is not live now. **That reframes the
guard — the bound already caps every missed bump at one day, so the version segment's job is
narrower than `CLAUDE.md`'s Conventions imply, and the case is for a CHEAP guard rather than a
thorough one.**

**Finding 8 is the design constraint and it is why this is a PRD and not a one-line test.** Two
classes must **not** fire, or the bump becomes a reflex and stops meaning anything: **`status` is
derived, not stored** (changing `deriveSeriesStatus` changes values, not shape, and revalidation
fixes a stale value on the same launch), and **an added *optional* field** is still satisfied by an
old blob. What must fire is a field **removed, renamed, or retyped so the old value misreads** —
exactly the one change that happened.

**Finding 6: two queries are persisted, not one**, and the constant's comment names only `Series[]`.
The allowlist also admits `['library', userId, 'meta']`, whose two nullable timestamps can drift
independently — so the comment is already wrong by omission, and whatever is pinned pins both
shapes.

**Four options, and the recommendation is deliberately not the most thorough one:** a golden-fixture
hash would catch the most and is **not** recommended, because it fires on both harmless classes with
the least informative failure. The recommendation is a compile-time `Record<keyof Series, true>` key
pin (free, runs on every `tsc`, names the field) plus one named assertion for the retype class that
has precedent.

# Plan 76 — The sweep that forgets you · **SIGNED OFF AND BUILT 2026-12-16, steps 1-3 in one sitting — every line of code this plan has. STEP 4 CLOSED EMPTY, which its own text permits: its condition was that the sweep's DESCRIBED behaviour changed, and under q2 = A nothing about the sweep changed at all, so no `SPECS.md` §6 sentence was written and none was padded in. STEP 5 IS OUT (q6 declined). CHECK `BM` PASSED THE SAME DAY — both negative clauses and no flicker — SO PLAN 76 IS COMPLETE. It took NO new letter (`prd/62` claimed it 2026-11-29 and it carried a trail line until the day it was written) and needed NO migration and NO function deploy. The flicker clause is the only part of it that could have gone red: row 6 is the state a cold start passes through, and the user reports it stayed silent there.** Signed q1 alone first as the step-0 gate requires: **(a)** the user is told in-app; then **q2 = A** (derive the fact, no column), **q3 both surfaces**, **q4 persist with no dismiss**, **q5 no**, **q6 no**, **q7 accepted**.

**Step 1 is `src/domain/sweepDropout.ts` plus `__tests__/sweepDropout.test.ts`, 18 cases, and the predicate is NINE rows rather than the PRD's four.** The PRD describes the two facts as `(malLinked: boolean, initialImportCompletedAt: string | null)`; **both of the app's actual reads are tri-state** (`useMalLinkStatus` and `useHasCompletedInitialImport` each return `boolean | null`, where `null` is "not known yet"), so the function is written over the hooks' own shapes and the five unknown rows are criterion 7 made testable instead of a `?? false` at two call sites. **Row 6 is the one that earns the shape**: with the link absent and the stamp not yet back, a guest and a dropped account are indistinguishable, so answering "notice" there would tell every guest in the app their MyAnimeList link had broken for as long as the meta row took to arrive. Silence while unknown is the fail-safe direction and the cost is one round trip.

⚠️ **THE MUTATION TABLE WAS WRITTEN FIRST AND WAS WRONG IN FOUR PLACES, AND THE CORRECTIONS ARE KEPT IN THE TEST'S OWN HEADER RATHER THAN QUIETLY FIXED.** Seven mutations were run, one at a time, and all seven are caught — but mutation 1 was predicted to fail rows 7 *and* 8 and fails only 7; mutation 2 was predicted to fail rows 6 and 9 and the guest case, and fails only row 6. **Rows 3, 8 and 9 are reached by no mutation except `return true`** — three states this predicate answers correctly for a structural reason (two tests ANDed) rather than a measured one, which is a thing a reader would otherwise assume the suite discriminates. **And `return false` is caught by exactly three assertions, all resting on one datum**: row 4 is the predicate's only positive case, `BM` cannot reach that state on a device, and the two properties that also catch it are COMPUTED FROM the same table — so all three go vacuous together the day row 4 leaves it, and criterion 1 would be unevidenced across the whole repo with nothing going red. That is written into the test header as the thing not to break.

**Step 2 added no query.** `malLinked` and `hasImported` were already both on the Library screen; the step is the join, plus a comment naming the focus effect as what keeps the notice fresh — it was load-bearing for the ⋯ menu already and is now load-bearing for this too, which is why a user who links from the banner returns to a Library with no banner and no dismiss needed (q4).

**Step 3 is `src/components/MalLinkLostBanner.tsx` on both Library registers plus the Account screen's two.** ⚠️ **The banner is NEUTRAL, not amber, and that is a rule rather than a taste** — DESIGN.md's One Status, One Color Rule reserves Warm Amber for Currently watching, names its three exceptions and says the list "does not grow by precedent", so `ReconcileBanner` sitting next door in amber is precisely not an argument for a second one. It takes `surface` on a `border` hairline with a Control Blue icon: no status hue borrowed, no token minted. **It goes ABOVE `ReconcileBanner`** — both can be on screen at once, and the one that explains why the list may be stale goes first. **The Account screen is where the distinction was already being got wrong**, which is why q3 took it: both `malLinked === false` branches told an account whose link had died to "Link MyAnimeList to import your list and update it from here", which addresses someone who has no list to import. That sentence is untouched for the population it is right about (criterion 4) and the button reads **"Link again"** only for the other one. **The guest branch got the same treatment, which is not obvious and is commented**: linking attaches to whichever session is signed in, including an anonymous one, so a guest who linked and imported has a stamp and can reach row 4 like anybody else.

**No new sentence for the fact itself.** `MAL_LINK_LOST_MESSAGE` is reused on its fourth surface rather than reworded — criterion 4 — and the one new string — `MAL_LINK_LOST_DETAIL` as first committed, `SWEEP_DROPOUT_DETAIL` after the rename below — carries the consequence a Snackbar never had to: the cron has nobody on screen, so what this reader needs is what has been happening while they were away. It names **no user** (guardrail #6: there is no `mal_username` to read, and re-requesting it to personalise a notice is the new category that guardrail reserves to the user) and **no date** (option A derives the fact and has none), both asserted.

⚠️ **AND THE FILE WAS RENAMED AFTER THE FIRST COMMIT, BECAUSE IT HAD LANDED AS THE DEFECT `prd/86` WAS WRITTEN ABOUT.** Step 1 shipped as `src/domain/malLinkLoss.ts` with a `malLinkLost` predicate and `__tests__/malLinkLoss.test.ts` — **one letter from `__tests__/malLinkLost.test.ts`, which already existed** as plan 52 step 5's test of the *pressed* path (the three MAL actions answering a dead link). Two filenames a character apart over two halves of one subject is exactly `prd/86`'s near-synonym finding (`last_sync_at` beside `last_swept_at`), **read one day earlier in this same file**, and committing it would have been that defect reintroduced by the sitting that had just read about it. Renamed to `sweepDropout` / `droppedFromSweep` / `SWEEP_DROPOUT_DETAIL`, and **all three files now carry a header saying which half they are** — the pressed path and the standing state are genuinely different and both stay. **The component keeps the name `MalLinkLostBanner`**: it draws the sentence the user reads, it collides with nothing, and renaming it would have cost the one honest name in the set.

Gate: `npx tsc --noEmit` clean, `npx jest` **2,000 in 123 suites green** (from 1,982 in 122).

· Previously: **AWAITING SIGN-OFF, written 2026-11-29. Seven questions, q1 asked alone AND IT IS THE ONLY q1 IN THE FIVE WAITING PLANS THAT OFFERS DECLINING AS A LIVE OPTION — the entry it comes from argues for the decline itself. Check `BM` claimed. One domain function, one notice, two document lines at most. No migration, no new dependency, and no sentence a user already sees is touched. **ITS CHECK CANNOT REACH ITS OWN SUCCESS CRITERION 1**, and that is stated in the plan rather than discovered at the check**

`prd/62-the-sweep-that-forgets-you.md`. **An inherited candidate — the third time in fifteen rounds
that the pick was already in the pool**, put up against Phase 13's unmemoized list rows and the three
untested domain-logic ports in `mal-monthly-sync`, and chosen by the user.

**The defect, which is not quite the one the entry describes.** `mal_refresh_token_if_needed`
(`20260807000002_mal_accounts.sql`:177) deletes the whole `mal_accounts` row when MAL refuses a
refresh token, and `mal-monthly-sync`:404 draws its cron work list from that table — so the account
stops being swept for new seasons with nothing said anywhere. MAL's refresh tokens last **one
month**, so this is routine rather than exotic.

**Finding 2 is what makes it a plan rather than a sentence.** A guest, and an email account that
never linked MAL, are *also* absent from `mal_accounts` and *also* not swept — **correctly**
(`app/(tabs)/index.tsx`:397 says so in as many words). The work list is a *link* list doing duty as
an *eligibility* list, and from inside it the two populations are identical. So anything that says
"we stopped checking" has to be shown to one and withheld from the other, and **supplying that
distinction is the plan's actual content.**

**Finding 3 is why it is cheap: the distinguishing fact already exists.**
`user_library_meta.initial_import_completed_at` is written from exactly one screen
(`app/onboarding/import.tsx`:88 and :126, the only two callers of `markInitialImportComplete`), only
a MAL-linked account is ever sent to that screen, and the row cascades from `auth.users` rather than
from `mal_accounts` — so it survives the delete. **"No `mal_accounts` row plus a non-null stamp"
already means "this account once had a working MAL link and no longer does", today, with no new
column and no write at the moment of the delete.** The inference holds because **there is no unlink
action anywhere in the app** (one comment, no code), and account deletion takes both rows together
(`delete-account`:52-53). ⚠️ **Adding an unlink feature later would falsify it**, which is why
criterion 6 requires a comment saying so at the predicate.

**Finding 7 is the constraint to read before writing any check for this.** Producing a dead link
needs the SQL editor or a month's wait, and **the user cannot run SQL** — the same wall that has
checks `T`, `U` and `Y` unticked. So `BM` is **two negative clauses** (a guest sees no notice; a
live-linked account sees no notice), both producible, with the positive case pinned by the step-1
unit test and **named in the check as not established**. That is the `AU`/`AX`/`BB` shape: hand over
the runnable half and say what it does not prove.

**It closes an open question if q6 takes it.** The cron writes **no timestamp anywhere**, which is
*why* `prd/52` q1 — has the monthly-sync cron ever fired at all — is unanswerable here. The plan
asks whether to answer it rather than letting it arrive by accident, because the recommended option
does **not**.

**What it does not re-argue:** `prd/50` already scoped this out by name, and `mal-monthly-sync`:452-455
carries its words — "inventing an in-app 'last sync failed' banner is a feature, not this fix."
**That was right, and this plan is that feature.** It is not a correction of `prd/50` and must not be
written as one.

**Two things the sitting cleared and this plan does not touch:** the 400/401 delete is **correct**
(`:181-184` already distinguishes a transient failure and raises instead of deleting), and the
user-pressed path is **already honest** — plan 52 step 5's `MAL_LINK_LOST_MESSAGE` plus a "Link
again" action. The gap is the cron alone.

**`last_sync_at` is deliberately OUT**, as its own new entry in "What is still owed" — written twice,
read nowhere, and misnamed for this purpose. q5 can pull it in; the default is no.

**Guardrail #6: no new category.** "Your link stopped working" is content generated here, not
obtained through the API — the same §4(f) qualifier that already covers a `watch_state` or a
`drop_reason`. **The one thing the plan must not do is address the user by their MAL name**: there is
no `mal_username` to read any more, and re-requesting it to personalise a notice would be exactly the
new category the guardrail reserves to the user.

# Plan 75 — The probes whose gates closed · ✅ **SIGNED OFF AND BUILT 2026-12-19 — all seven questions as recommended, q1 (b), and every buildable step in one sitting. WHAT IS LEFT IS CHECK `BK` ALONE, and its FIRST CLAUSE must be read before anything is rebuilt.** **Step 2** (`452bbc5`): all four probes gone — the counter, its two mutation sites and the `[plan36 probe]` log in `GeneratedCandidateRepository.ts`; the whole `[plan37 probe]` block, the `[plan36 probe]` block and the `rows=/grouped=` line in `RecommendationRepository.ts` — **plus two imports the PRD's scope did not name** (`seedMalIds` and `isGroupableMediaType`, the latter's only use in that file having been the probe's own filter; the FUNCTION `seedMalIds` and its seven tests stay, being all that survives of plan 37 step 2). Output unchanged by construction: `probeEntryRecs` fed only a union that was computed and discarded, and `deterministicIds` was never touched. **Step 3** (`5da05f0`): q3 (a)'s strong guard in `__tests__/deadCode.test.ts` — no `console.log` in any walked `src/`/`app/` source, comments stripped — with **five mutations**, three red (both repositories, plus a `console.log` TRAILING live code, the one a line-based strip could hide) and two deliberately green (a whole-line comment naming `console.log`, and `ErrorBoundary.tsx`'s sanctioned `console.error`). **Step 4** (`5765715`): q4 (a), both document sentences. **Step 5** (`a3eb149` and this): check `BK`'s body, q6's pool entry, this heading. ⚠️ **ONE CORRECTION OUTSIDE THE PLAN, IN ITS OWN COMMIT** (`6bfc523`): the deleted blocks held `RecommendationRepository.ts`'s only two `prd/N` citations, so `specsPointers.test.ts`'s header census was wrong the moment step 2 landed and **no assertion went red** — dangling 53→52, key-resolved 48→47, `prd/21` x6→x5, derived from the delta rather than read off the arm. That is `prd/91`'s shape arriving by accident, and it is upkeep rather than that plan taken early. ⚠️ **AND THE THING WORTH CARRYING: q5's ordering trap was NOT discharged by building fast.** The "before" list can still be taken, because the deletion is committed but not installed — so `BK` clause 1 reads the CURRENTLY INSTALLED probe build and uses the probe log lines as its own discriminator. Had a device build gone in first, the baseline would have been lost exactly as plan 36 lost step 2's, which is the lesson this plan was written from. Previously: AWAITING SIGN-OFF, written 2026-11-29, the second PRD of that sitting. Seven questions, q1 asked alone as a step-0 gate (it decides whether a user-run capture goes in front of the deletion), check `BK` claimed. Two repository files, one test assertion, two document lines. No migration, no Edge Function change, no new dependency, and nothing the recommendation pipeline USES is touched. **IT CORRECTS THIS FILE: line 804's assessment of these four sites is stale, and plan 75 step 4 is what fixes it**

`prd/61-the-probes-whose-gates-closed.md`. **Round forty-two's own candidate, and it exists because
this file said it did not.**

**Four diagnostic probes ship in the client, each declaring itself temporary and naming the step that
would remove it** — `GeneratedCandidateRepository.ts`:187 ("Removed with the counter", plan 36 step 3)
with its module-level counter at :80 and mutation sites at :134/:178, and
`RecommendationRepository.ts`:309, :384 and :487 ("Delete with step 3", plan 37). **Both of those
steps resolved on 2026-11-23** — plan 36 step 3 landed 2026-11-10 with check `I` ticked, and **plan
37 step 3 is closed as ABANDONED** with check `K` ticked without its numbers — so neither gate can
close again and nothing will remove them on its own schedule.

**The cost is not a log line, which is the finding that makes this a plan.**
`RecommendationRepository.ts`:289 awaits `getAnimeRecommendationsCachedMany` over **one `recs:` key
per watched non-root entry** across an **uncapped** `sourceSeries`, purely to compute a union that
:275 says is **deliberately discarded**. The comment prices it itself: *"the extra `recs:` calls are
exactly the cost option A would pay in step 3."* **So every full `fetchRecommendations` run pays for a
feature that was never built.** No guardrail is breached — shared 30-day `api_cache`, concurrency 12,
no tight loop — and the PRD says so rather than overstating it; the tension is with guardrail #3's
self-imposed half, which is **ours**.

**The decision, and it is q1 asked alone: deleting the probe is not free.** Neither check ever recorded
a number, and plan 37's heading says re-opening step 3 means "re-running the probe first", which
assumes the probe exists. So: capture the two readings once on the user's own library (their dev
server, a real library, a linked MAL account), or delete outright and accept that a revived plan 37
starts a step further back. **The recommendation is delete outright, and the PRD states the condition
under which that recommendation is wrong** — any intention of returning to plan 37.

**The guard is derived rather than invented, and it is worth not weakening at sign-off.** There are
**exactly five** `console.*` calls in `src/` + `app/`; four are these probes and the fifth is
`ErrorBoundary.tsx`:69's `console.error`, which `errorBoundary.test.ts`:35 **requires**. So a blanket
**"no `console.log` in `src/` or `app/`"** assertion in `deadCode.test.ts` — whose own header already
argues this plan's case ("dead code does not come back as dead code") — collides with nothing. A
narrower match on `[plan36 probe]` would catch these four and miss **the next probe under a new
label**, which is the realistic failure: this one was documented, deliberate, and still walked past
three times. **Comments must be stripped before asserting**, per the standing lesson; the helper is at
`credentialFields.test.ts`:31.

**Two things a builder must carry.** `probeEntryRecs` is consumed **only** at :304-307, so read what
the deleted block feeds before deleting it — nothing in `__tests__/` covers the pipeline's output end
to end, so a deletion that took a shared line would be invisible. And **step 2's check has an ordering
trap, the same class as `AS`:** the "before" list must be read off the app as it stands, because this
plan removes the only code that could produce the old run. Say it FIRST, not last.

**Explicitly not in it:** plan 37 step 3 (closed as abandoned; this plan does not re-open or re-argue
it, and `git show 0d91049:prd/21-recommendation-supply.md` is where its design is — a citation that
resolves through the citation key and **must not be "fixed"**), plan 36, the algorithm and every cap,
`ErrorBoundary.tsx`'s sanctioned `console.error`, the uncapped `sourceSeries` itself (a note, logged
by q6), and **a lint rule** — this repo's loop is `npx jest` + `npx tsc --noEmit`, and adding a lint
step to enforce one rule starts a convention rather than ending one.

# Plan 74 — The screen that cannot scroll · ✅ **CHECK `BH` PASSED 2026-12-21, user-reported — in a batch of three (`CB`, `BH`, `CC`) reported together with no clause-by-clause detail, so the ~26px column rise this plan accepted on purpose is recorded as unobjected-to rather than separately confirmed. THE PLAN IS FINISHED.** **Previously: SIGNED OFF AND BUILT 2026-12-14, all four steps in one sitting — every line of code this plan has, its `DESIGN.md` line and its bookkeeping. The check took NO new letter (the PRD claimed it 2026-11-29) and needed NO migration and NO function deploy.** All seven questions as recommended, q1 asked alone first. ⚠️ **AND THE ANSWERS CONTRADICTED CRITERION 4 — see the banner block for the arithmetic and the resolution the user chose.** q2 (a) moves the attribution line into flow; criterion 4 forbids any change at a height that works today; the 400px column centres in the whole of `H` while the line floats at `bottom: 24`, so **in flow as the last child of that column the line climbs ~204px at a 900px window.** Resolved by the user rather than in the code: the wrapper is **replaced, not deleted** — a `flexGrow` column takes the controls, the line sits below it with `paddingBottom: 24` so its bottom edge is still `H − 24`, and **the column sits 26px higher at every height**, the one accepted visible change, stated at the site, in `CHECKS.md` and in the banner. This screen is the **tenth** `MalAttribution` call site and the only one keeping a style key. **Finding 4 is what makes the two changes one step**: an absolutely-positioned child of a `ScrollView`'s content container is positioned against the CONTENT box, so a scroll alone either leaves the overlap exactly where it was or hides the line under the last button. Step 3 took q6 (a): `DESIGN.md`:261 now says **three** of the four onboarding screens cap and centre, and that login is the exception on purpose — q1 (b) was declined partly because it would have made that sentence true as a *side effect*, plan 51 criterion 7's named trap. Step 2 is `scripts/capture/check-login-short.mjs`: 22 heights 900→240 (q7 (a)), each control scrolled into view and hit-tested at its centre with `elementFromPoint`, then the whole sweep again with an error showing (q5 (a)). **Its one derived number is read at 900px where nothing overflows** — column height plus attribution block — and every "should it scroll?" is that figure against the window, never the page's own `scrollHeight` against itself, which would pass on any behaviour at all. Its header states what it cannot prove: headless Chromium at one width, not a phone, and **not criterion 4's pixel-identity, because today's code is gone** — the two promised invariants stand in for it. **No unit test, and none was possible**: `__tests__/` imports `@/components` zero times (`prd/60` Constraints). `npx jest` **1,943 in 120 suites**, unchanged, `tsc --noEmit` clean. · Previously: **AWAITING SIGN-OFF, written 2026-11-29. Seven questions, q1 asked alone and gating every file touched (step 0), check `BH` claimed. One screen, one script, and exactly one line of either `DESIGN.md` or the container style — never both. No migration, no Edge Function change, no new dependency, no native behaviour change. It is the first plan in this file whose subject is a CONFIRMED defect carried in "What is still owed" rather than a candidate brought by a round**

`prd/60-the-screen-that-cannot-scroll.md`. **Round forty-one's pick, and the oldest live entry in
that list** — raised and measured 2026-11-21 during plan 48 step 2, at six viewport heights, and
kept at the top of the list ever since so it would not be read as one of the unreproduced symptoms
beneath it. The user chose it over three others, all three verified live in the working tree first
and all three still in the pool.

**The defect, and its arithmetic re-derived on paper rather than read back.** The login screen is
the app's gate and carries all three ways into the app. `login.tsx`:66 is a plain `View` with
`flex: 1` and `justifyContent: 'center'` and **no `ScrollView`**, while :143's `attribution`
wrapper floats at `bottom: 24` and intercepts pointer events. The attribution line is ~28px tall
(`labelSmall` + `paddingVertical: 6`), so its top edge is at `H - 52`; a 400px column centred in
`H` has its bottom at `H/2 + 200`. Equal at **H = 504**, both at **y=452** — so below 504 the
"Create an account or log in" button is covered and **no click reaches it**, and the overlap grows
1px per 2px of lost height. Below 400 the mark leaves the top. **Neither state is recoverable,
because the screen does not scroll**, and a half-height window on a 1080p display is about 540px
of viewport.

**Three findings change the plan, and all three are in the PRD rather than here:** the cause is one
screen's style and not `MalAttribution` (finding 2 — nine other call sites, one `attribution:` key
in the repo); **a `ScrollView` alone relocates the overlap rather than fixing it** (finding 4 — an
absolutely-positioned child of a `contentContainerStyle` is positioned against the content box, so
it lands in the same place when content fits and under the last button when it does not, which is
why the entry's "or" must not be built); and `DESIGN.md`:261 names login among the four screens
that "cap their content at 480px and centre it" when this one caps its three *text blocks*
individually and shrink-wraps its controls instead (finding 6). **That last one is a trap as much
as a finding:** q1(b) would make the sentence literally true as a side effect, and **plan 51's
criterion 7 is the standing rule against choosing an edit in order to vindicate a sentence.**

**The sibling screens already hold the idiom**, which is why this is small: `account.tsx` (three
branches), `privacy.tsx` and `reset-password.tsx` all use
`ScrollView style={styles.screen} contentContainerStyle={styles.container}` with `flexGrow: 1`.
**`login.tsx` is the only onboarding screen that centres a column without one.** `import.tsx` and
`new-shows.tsx` have no `ScrollView` either and are **explicitly out of scope** — neither centres
a column and neither has been measured.

**Two constraints a builder must carry.** The check needs the user's dev server, **cleared**: this
machine's Metro does not rebuild on a file change, and that was found in the *same sitting* as the
measurement this plan inherits — three runs returned byte-identical bounds while the source said
otherwise. And **nothing here can be asserted by Jest**: `__tests__/` imports `@/components` zero
times and no component-rendering infrastructure exists or is proposed, so the verification is a
browser measurement (`playwright` is still a devDependency and `scripts/capture/` still holds its
eleven `check-*.mjs` scripts, both having survived the 2026-11-27 deletion of `.design-review/`).

**Criterion 4 is the one that bounds the whole plan: at every height at or above 504px the screen
is pixel-identical to today.** This is a bug fix, not a redesign, and a change visible at a height
that already works is a regression whatever else it improves.

# Plan 73 — Four roles with no container · ✅ **FINISHED 2026-12-20 — q1 (a), the STEP 0 GATE RAN IN THE SAME SITTING, every step this plan has under that answer, and CHECK `AK` PASSED THE SAME DAY, both clauses: the three named `tablist`s are in the accessibility tree and NOTHING MOVED, which is the clause the surviving mutation was about. `AK` gained its body and took no new letter, so `CH` stays free.** **q1 (a)** the MUST-level `tab` sites only — the Library's **Status** and **Count** groups and Catch up's **kind tabs**, three groups in two files. The two `radio` sites are left as a recorded SHOULD-level shortfall. Then **q2 (a)** keep `tab` and add `tablist`, **answerable only after the gate**; **q3 (a)** each container named with `accessibilityLabel`; **q4 (a)** Count gets its own second `tablist`, sibling to Status; **q5 (a)** a source-text test, mutation-gated; **q6** moot, plan 70 having landed; **q7** the accessibility tree plus a look at the layout. ⚠️ **THE GATE ANSWERED ALL THREE QUESTIONS AND TWO OF THEM WENT AGAINST THIS PLAN'S OWN EXPECTATIONS** — third reading, findings 16-18, `docs/research/aria-state-attributes.md`. **(1) The decisive one, §5.2.7 containment through an intervening roleless element, is NOT ambiguous and resolves in the app's favour:** ARIA 1.2 §2 defines an owned element as *"any DOM descendant of the element"* — descendant, not child — so `recommend.tsx`'s tabs being grandchildren of the `ScrollView` that carries the role is fine. **What would break it is a CONFLICTING role on an intervening wrapper, not the absence of one.** `aria-owns` is expressly the wrong route (*"SHOULD NOT use aria-owns as a replacement for the DOM hierarchy"*). **(2) `tab` does NOT require `aria-controls` or a `tabpanel`** — it has no Required States and Properties row at all, and association is a SHOULD — so both panel-less tab sets are conformant as tabs and q2 (b)'s re-roling was not needed. **(3) The rule this plan expected to find does NOT EXIST:** §5.2.6 carries no requirement, at MUST or SHOULD, that a `tablist`'s other children be absent, so a container holding a heading and prose violates nothing. **That falsified a finding made during this very sign-off** — the pre-build reading had concluded both Library groups *needed* new wrappers for conformance reasons; they get them, but for q4 (a)'s two-sets-are-not-one reason instead. **The code was right and the stated reason was wrong, which is the half a passing test would never have caught.** ⚠️ **TWO ARIA 1.3 DIVERGENCES, RECORDED AND DELIBERATELY NOT ACTED ON.** The draft adds the missing child-roles MUST, and adds a MUST that an active `tab` have a rendered `tabpanel` — **which would make `tab` the WRONG ROLE for a filter chip rather than an under-decorated one.** 1.3 is a Working Draft with no normative standing and this directory's own rule is not to cite it for anything 1.2 settles, so it is a dated note in the source and not a deviation. **If 1.3 lands with that sentence, q2 (b) — re-roling the Library filters as a `radiogroup` — becomes the right answer and this plan's three containers become the wrong shape.** ⚠️ **FIVE MUTATIONS, ONE SURVIVOR, AND IT WAS CLOSED.** Each of the three containers removed separately fails the test — which is the bar q5 (a) attached (plan 53 q6), and **the containment form the PRD proposed could not have cleared it**: `index.tsx` holds two groups but only ONE `accessibilityRole="tab"` literal, in the shared `WebFilterRow`, so deleting the Count container would have left the file still "having a tablist". Pairing each container with the name q3 (a) gave it is what makes all three independently falsifiable. A fourth mutation (colliding labels, nesting's signature) is caught. **The survivor was dropping the wrapper's `gap: 2`** — criterion 4's layout hazard, invisible to every assertion because nothing else reads a style — and an arm was added asserting the wrapper's gap EQUALS its parent's, which is the real invariant. **Every line number in the PRD had drifted:** 1171→1336, 763→920, 580→644, 333→360. **Finding 2 re-verified and now PINNED:** react-native-web **0.21.2**'s `roleComponents` holds 19 entries and neither role is among them, so no DOM element changes — the PRD never pinned that version. **Two of the four sites are now `AppChip`s** rather than bare Pressables, plan 70's doing. Gate: `npx tsc --noEmit` clean, full suite green; `grep -rn "tablist\|radiogroup" app/ src/` returns exactly three lines of code, matching q1 (a). · Previously: **AWAITING SIGN-OFF, written 2026-11-25. Seven questions, q1 asked alone, plus a STEP 0 GATE — two ARIA facts the existing reading explicitly does not settle, and q2 is unanswerable before it lands. Check `AK` is claimed. No migration, no deploy, no new dependency. REBASES ON PLAN 70: four shared files, and its `AddSeriesDialog` step must land after plan 70's or the two disagree about what that row announces**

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


# Plan 72 — The refetch that takes the screen away · **SIGNED OFF AND BUILT 2026-12-15 — all three of its steps in one sitting (step 4 does not exist under q1 (a)), which is every line of code this plan has. WHAT IS LEFT IS CHECK `AJ`, which takes NO new letter (`prd/58` claimed it 2026-11-25) and needs NO migration and NO function deploy.** All seven questions as recommended. **The fix is a precedence choice between two flags TanStack's observer already computes** (finding 5: `isLoadingError` vs `isRefetchError`), so it is `src/domain/libraryReadFailure.ts` + 21 cases in `__tests__/libraryReadFailure.test.ts`, `useLibrary` calling it, and **four gate-site comments corrected with not one line of their code touched** — the branch is RIGHT in the case it was written for, and relaxing it instead of feeding it a narrower error brings back all four of the separately-recorded bugs finding 7 lists. ⚠️ **ITS FINDING 3 WAS STALE AND RE-MEASURING IT BEFORE ANSWERING q4 IS WHAT KEPT THE PLAN HONEST**: the PRD calls the trigger an *unconditional* 60 s invalidate, **plan 65 had already removed that timer**, and what survives (`UNHEALTHY_POLL_MS`) runs only while the Realtime channel is down — which is exactly what a dropped network produces. So the trigger is narrower than written and fires precisely where it hurts, which makes q4 (a) stronger, not weaker; **no new pool candidate was recorded** because plan 65 already did that work, and the correction lives in the new module's header. **A plan's named trigger is a hypothesis too.** q3 (a) turns on a distinction kept deliberately: `hasData` is *"a read succeeded"*, never *"the result has rows"* — an empty library is a successful read of zero series, so "Nothing here yet" is true and stays, while a first read that fails leaves `data` undefined and still takes the screen. q6 (a) keeps ONE exception: an expired session reports even over a painted library, because stale content hides a state where every write fails and "Go to Account" is the only way out. **TEN MUTATIONS, EACH ALONE, ALL TEN CAUGHT — and two of them caught the TEST**: the "For you" ordering assertion as first written survived both a negated gate (`indexOf` matches inside `!catchUpError ? (`) and an element inserted ahead of the failure arm (a 200-character slice still contains `<LoadFailure`), so it is now one regex over the `&&`, the condition and the arm's opening tag together. **A positional assertion anchored on a substring a negation also contains is this class's vacuity trap.** Three of the four files also discuss "Nothing here yet" / "Not found" in prose ABOVE the code, so every ordering anchor is a render (`<LibraryEmptyState`, `if (!series) {`, the `<Text variant="titleMedium">`), checked against the file before it was written down. **q7 was answered by confirming the check is NOT runnable as written** — signing back in needs the network, so the substitute keeps the session and deletes the `animetracker-query-cache` key from Local Storage (async-storage 2.2.0 writes it under exactly that name, no prefix, read from `node_modules`). `npx jest` **1,964 in 121 suites** (from 1,943 in 120), `tsc --noEmit` clean. **`app/s/[slug].tsx` is untouched and a test pins that it stays so** (criterion 3): it reads a different query, excluded from the persisted allowlist, with no cached copy to fall back on. · Previously: **AWAITING SIGN-OFF, written 2026-11-25. Seven questions, q1 asked alone (it decides whether this is a one-function plan or a four-screen one). Check `AJ` is claimed. No migration, no Edge Function change, no deploy. It shares `app/series/[id].tsx` with plans 70 and 71 and `app/(tabs)/recommend.tsx` with **plan** 59 (`prd/45` — not `prd/59`, which is plan 73; the two numbers are a step apart and this file has collided on that before) — in all three cases a different region, and this plan touches those files' COMMENTS unless q1/q3/q6 say otherwise**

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

# Plan 60 — The path the caller writes · **STEPS 1, 2, 4 AND 5 BUILT 2026-11-29, IN ONE SITTING — all of this plan's code, its `SPECS.md` §4 sentence and this bookkeeping. CHECK `BC` PASSED THE SAME DAY — 61 tests, the count the commit named, so the fourteen-mutation result belongs to the file on disk and step 1 is closed. WHAT IS LEFT IS TWO CHECKS, BOTH THE USER'S: `BD` (step 2 — deploy `mal-discover`, then Discover's three rows, one search and one "View all" second page) and `BE` (step 3 — two curls against the deployed function, a 400 on the traversal and a 200 on a real request). They go in that order and `BE` means nothing before `BD`'s deploy. Neither step 4 nor step 5 was given a check: both of their subjects are documents, and document-checks were dropped as a class on 2026-11-27. · SIGNED OFF 2026-11-20, the day after it was written. Eight of nine as recommended; q5 is the exception and the user took the LOOSER bound after being shown the PRD's reason for rejecting the tighter one was false — so do not re-add the multiple-of check. Five steps, nothing in it blocked on anyone**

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

## What the build found, 2026-11-29 — **and the one behaviour change nobody's question contained**

`supabase/functions/_shared/discoverRequest.ts` (122 lines, no imports, no `Deno.` globals),
`__tests__/discoverRequest.test.ts` (**61 cases**), the gate wired into `mal-discover/index.ts`, and
`SPECS.md` §4's sentence. `npx tsc --noEmit` clean, `npx jest` 101 suites and **1,527 tests
green** — the whole suite, because `generatedPicksGroupable.test.ts` reads this function's source as
text and had to keep passing. Nothing in `src/`, `app/`, `supabase/migrations/` or the three
constants criterion 7 names was touched.

**The mutation check, which is criterion 4 and the reason to believe any of the above.** Fourteen
mutations, applied one at a time by script and reverted each time
(`.../scratchpad/mutate.js` for the shape of it): the null-body guard, the non-object guard, the
offset default, the offset integer check, both offset bounds, the year integer check, both year
bounds, the season allowlist, the `rankingType` allowlist, and the query's `typeof`, trim and
length checks. **Every one was caught, and every one failed only the cases that belong to it** — no
mutation failed a case belonging to another. Three results worth carrying:

- **Dropping the season allowlist fails eight cases**, four of them the finding-2 payloads *in the
  season position*. The PRD's own four rows put those payloads in `year`, where a non-integer is
  what refuses them — so the test carries **both** families, and it is the season-position four that
  a character filter would walk past. That is the case set the constraint in Constraints was written
  for.
- **Loosening `Number.isInteger` to `typeof x === 'number'` fails two cases, not three, on both
  `year` and `offset`**: `Infinity` survives that mutation because the upper bound refuses it
  independently. Both are kept — `Infinity` fails only when both checks go — but a session reading
  the mutation table should not expect three.
- **Changing the offset default from 0 to 1 fails thirteen cases.** The default is load-bearing
  across every branch, which is what makes `offset` non-optional on the way out safe.

**The one behaviour change neither q6 nor q7 asked about: the unknown-`type` 400 now says something
different.** `index.ts`:31 used to answer an unknown or absent `type` with
`'Unknown discover request type'`. The validator refuses it before the branch chain is reached, so
that fourth branch is unreachable and was removed — which is precisely what makes the remaining
three exhaustive over the returned union. The **status is unchanged** (400, as the PRD's edge case
required), and the **message is now the single one** every refusal shares, because q7(a) read
together with q1(a) permits exactly one. **It is not a regression and it is not in the PRD**: the
old message named a field, which is the thing the no-echo obligation and the one-validator shape
both rule out. Recorded here rather than left for someone to discover as a diff.

**Two things the signed answers imply that a reader will want stated.** `{ offset: null }` still
means 0 — `??` treated null and undefined alike and the gate had to keep doing so, which is a
test case rather than a judgment. And the non-object body guard turns out to be **observably
load-bearing** for exactly one input, `undefined`: every other primitive body (a string, a number,
an array) is already refused by the branch chain, because reading `.type` off a primitive yields
`undefined`. The null half is what stops a `TypeError`.

**What was NOT done, deliberately.** The two entries this plan left behind were already written into
"What is still owed" when the PRD was written, so step 5 added nothing — and the first of them, the
sibling proxies' `typeof id`, **has since been fixed by plan 61 step 4**; both files now read
`!Number.isInteger(id) || id <= 0`, so that entry is marked resolved below rather than left
standing. `mal-push`, `malPutAuthed` and `malProxy.ts` are untouched (plan 55 owns all three),
`offset % BROWSE_PAGE_SIZE` was not added, and `BROWSE_PAGE_SIZE` stayed in `index.ts`.

# Plan 59 — The refresh that never comes back · **STEPS 1 AND 2 BUILT 2026-11-29, IN ONE SITTING. STEP 1: `src/domain/recomputeNotice.ts` plus `__tests__/recomputeNotice.test.ts`, 17 cases, and SEVEN mutations of the function each caught with a signature no other mutation produces. CHECK `BF` PASSED THE SAME DAY — 17 tests, the count its commit named, so step 1 is closed. STEP 2: the `.catch` at `load()`'s boundary in `recommend.tsx`, which clears `recomputeMessage` unconditionally (that is what hands the refresh button back) and sends a first-load failure to the existing ERROR view through `userFacingMessage`; it says nothing yet about a failure under a visible list, which is step 4. CHECK `BG` IS OWED — the user's, and it needs a build with the network off. STEP 3: `requested` threaded through `load` (`prd/45` q3(a)) — the hydration staleness recompute passes `false` and the refresh button passes `true`, both spelled out rather than left to the default, and `onRetry` is a lambda now instead of being handed `load` itself (finding 7: the prop is typed `() => void` and goes straight to a `Button`'s `onPress`, so a `GestureResponderEvent` was arriving as `opts` and `requested` would have read `undefined` on an explicit Retry). THE FLAG IS WRITTEN AND NOT YET READ — step 4 is what reads it. STEP 3 ALSO ADDED FOUR FILE-LEVEL ASSERTIONS to `__tests__/recomputeNotice.test.ts` (21 cases now, not 17): which of the two `keepVisible` callers counts as a request is structural, invisible to the module's own tests, and the half a later edit would undo without noticing. CHECK `BI` IS OWED, and it runs in the same sitting as `BG`, after it. STEP 4: the notice renders — `failureNotice`, its OWN state (finding 1) in the slot `recomputeMessage` shares, written only through one `reportFailure` funnel that both failure paths go through, cleared at the start of every `load` (q5(a)) and stacked ABOVE the generator notice (q6(a)). The two causes are mapped at the boundary and the decision stays in `src/domain/`: a caught rejection goes through `userFacingMessage`, while a `FAILED` event under a visible list gets a FIXED sentence instead of the pipeline's `e.message`-derived string, which keeps its place in the full-screen ERROR view where there is room for it. ONE THING STEP 4 FOUND AND THE SIGN-OFF DID NOT: the hydration call runs in the same effect pass that sets the stored list READY, so the `state` that closure captured is the PRE-hydration one — reading the series count off it inside `load` would classify a freshly hydrated list as "nothing on screen" and replace it with an error view, which is edge case 4 reached by the very caller the edge case is about. The count is therefore PASSED IN (`visibleCount`), and `NONE` is derived from `keepVisible` alone so that two flags cannot disagree about whether a list exists. CHECK `BJ` IS OWED, third in the same sitting. **STEP 5 IS CLOSED WITHOUT BEING BUILT, 2026-11-29 — IT WAS ALREADY BUILT, by plan 71 (`b86ea79`) and plan 57 (`prd/55`, `prd/57`), and building it as written would have RE-ADDED the swallow those plans removed.** `getEntryPreview` throws, `EntryPreview` carries `outcome: 'failed'`, the dialog maps the sentence through `userFacingMessage` and offers a retry that works on the same entry (an `attempt` counter — this plan's edge case 8, solved rather than worked around), and a failure draws no cover box, which answers the sign-off's own reason for wanting a fixed sentence. So the shipped answer differs from this plan's sign-off in three places and is right in each; the one instruction that survived intact is that `errorMessage.ts` is not imported by that repository. NO NEW CHECK — no code changed, and a check whose subject is a document is not written. **SO PLAN 59 IS COMPLETE**, pending `BG`, `BI` and `BJ`. **Plan 14 §1a's first-viewport guard was amended, not worked around**: `__tests__/firstViewport.test.ts` now expects FOUR tags above the list, and carries a new assertion that at most TWO can render at once — `failureNotice` and `recomputeMessage` are mutually exclusive by construction, so the worst case above the list is unchanged from that inventory's "up to two notice lines". Six mutations of the screen were run, each caught. STEP 2 ALSO CORRECTED STEP 1's wording: the one fallback sentence became two (`REFRESH_FAILED_FALLBACK`, `LOAD_FAILED_FALLBACK`), because "Couldn't refresh." is false on the path that has nothing on screen to refresh, and the blank-cause substitute now picks by state — the seventh mutation, and the one blank-cause row whose expectation changed. ONE DEPARTURE FROM THE SIGN-OFF, DECIDED WITH THE USER THE SAME DAY: the module's second input is a tri-state `list: 'NONE' | 'EMPTY' | 'ROWS'`, not the `hasVisibleList` boolean the sign-off named — finding 2 needs "has rows" and edge case 4 needs "is there a list at all", an empty READY list answers those two differently, and one boolean cannot say both. The module header states this; STEP 4 CONSUMES IT. STEPS 2–5 UNBUILT, and the test's own header records that "each mutation fails its own case and no other" is not achievable where four cases are property sweeps. · SIGNED OFF 2026-11-19, the day it was written, all nine as recommended. The re-read of the answers together found that q2's answer, taken literally, re-creates the permanent spinner this plan exists to remove — so the failure line gets its OWN state in the shared slot. Five steps, the first buildable thing on this file after plan 52**

> 🧹 ~~**When this plan lands, delete `prd/44` in the same sitting**~~ **— ALREADY DONE, and this line is stale.** `prd/44` went in the 2026-11-27 paperwork sweep (`fbd945d`), four days after this note was written, and its pointer is in "Deleted PRDs, and where to read them" — so `prd/45`'s one citation of it resolves through the citation key, which is the mechanism that made the early deletion safe. **Nothing is owed here.** Left visible rather than cut, because a session told "delete `prd/44` when plan 59 lands" and finding no such file needs to know it was handled, not go looking.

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

# Plan 57 — Two icon slots pointing at the wrong file · **STEP 4 BUILT 2026-12-02, THIRD OF THIS PLAN IN ONE SITTING — q5’s three assertions, as nine new cases in `__tests__/imagePayload.test.ts` (20 in that file, 1654 in the repo from 1645). An EXTENSION of plan 47 step 4’s test, never a second file over the same assets, which is what q5 and q6 require. **THE THREE:** `assets/favicon.png` is gone and no slot names it; every path in `app.json`’s **six** icon slots resolves (an `expo export` with a missing `web.favicon` source is a WARNING, not a failure — it ships a site with no favicon and tells nobody, so this is the thing that tells somebody); and the monochrome’s canvas, alpha extrema, position and ink weight. **EVERY FIGURE IS DERIVED ON PAPER FROM FIVE NUMBERS AND THE ARITHMETIC BETWEEN THEM** — canvas 432, safe zone 264, the 185×240 source bbox (finding 4), the fit scale 264/240 = 1.1, round(185×1.1) = 204 — giving an expected ink box of (114, 84, 318, 348) whose centre IS the canvas centre; **and a sixth case asserts that derivation itself**, so the constants cannot quietly stop describing the cut. **BANDS, NOT EXACT FIGURES, WHICH IS FINDING 3 EXECUTED:** ±2px on the box, and **7.60% ± 0.20pp** on coverage at alpha > 127 — a band that holds BOTH independent derivations of that quantity (the component scaled geometrically gives 7.58%, criterion 3 states 7.60%) and still **excludes the chevron at 7.35%**, so criterion 1 has a number behind it and not just a file swap. **q5 ASKS FOR A “centroid” AND THIS ASSERTS THE INK BBOX’S CENTRE**, stated in the test: a mass centroid of a brush letterform cannot be derived on paper from the file, and a figure read off the implementation is the one thing this repo’s test rule forbids. **FOUR MUTATIONS RUN, EACH CAUGHT, EACH WITH ITS OWN SIGNATURE:** the chevron restored fails the box test and the coverage test (two, no other suite); `favicon.png` restored with the slot pointed back at it fails the favicon test alone; a slot pointed at a filename that is not there fails the resolve test alone; and the mark pasted **10px off centre** fails the centring test alone **with coverage still in band**, which is the two clauses measuring different things rather than one clause twice. **THE PNG DECODER WAS SPLIT IN THE SAME COMMIT** — `readPngHeader` (IHDR + IDAT payloads, no decode) and `decodeAlpha` (the whole alpha plane), with `hasTransparentPixel` now a three-line consumer of both; plan 47’s four cases are untouched and its two-part mutation requirement still holds. **SO ALL OF PLAN 57’S CODE IS DONE** and what is left is **step 5 alone, the device look, folded with plan 47 step 5** — one uninstall, one `npx expo run:android`, and three clauses (the ordinary launcher icon, the themed icon with Settings → Wallpaper & style → Themed icons ON, and the browser tab). **IT IS `BR`, WRITTEN INTO `CHECKS.md` 2026-12-02**, where the uninstall is spelled out as non-optional — Android caches a launcher icon per package, so an in-place reinstall can show you the old one and make a passing icon look broken. Previously: **STEP 3 BUILT 2026-12-02, IN THE SAME SITTING AS STEP 2 — the monochrome, which is this plan’s whole user-visible half. `scripts/assets/generate-monochrome.py` (new, beside the two that already exist and carrying their header convention) cuts the brush **A** out of `assets/icon.png` and writes `assets/android-icon-monochrome.png`: 432×432, one flat colour over an alpha mask, the A fitted to the 66dp safe zone and centred. `app.json` unchanged, as q1(d) specifies. The chevron that was never this app’s mark is gone. **EVERY FIGURE IN THE SIGN-OFF REPRODUCED EXACTLY**: the >205 luminance band inside a 40px frame margin yields **16** components, the letterform at **11,692px** against **714, 691, 691, 669** (finding 2’s family of petal fragments, not one speck) for a **16.4:1** margin, bbox **185×240**, fitted to 204×264 at (114, 84), **ink coverage 7.6035%** — criterion 3’s 7.60% to the digit. **8-CONNECTIVITY IS WHAT REPRODUCES THAT CENSUS** and the script says so: 4-connectivity splits the same band into 29 components, so the connectivity was a silent parameter of the sign-off’s measurement and is now a stated one. **AND ONE CORRECTION THE SIGN-OFF’S OWN NUMBERS NEEDED: ITS TWO INK FIGURES WERE NOT MEASURED THE SAME WAY.** 7.60% is the share of pixels with **alpha > 127**; the placeholder’s **7.1%** is its count of **fully opaque** pixels (13,332 of 186,624 = 7.1438%), and at alpha > 127 that same chevron is **7.35%**. The script reports both at alpha > 127, which is the definition finding 3 argues for — it moves by **0.004pp** across all four Pillow resampling filters (LANCZOS 7.6035, BICUBIC 7.6030, BILINEAR 7.6062, NEAREST 7.6051) where the fully-opaque count swings **6.61% to 7.21%** on identical geometry. **Under one definition the candidate is heavier than the placeholder and under the other it is lighter; under both they are within half a point**, which is all criterion 3 asked. **`prd/43`’s 7.1% IS NOT TO BE “FIXED” BY SUBSTITUTION** — it is a correct measurement of a different thing, and the script header says so. **BOTH HALVES OF THE STEP’S GATE WERE RUN AND PASSED:** re-running the script reproduces the committed file byte for byte (md5 `1fd6909e3d8911e49dece39965131d05`, under **Pillow 12.3.0**, which the header pins because finding 3 says byte reproduction is only true on the same build), and after `npx expo prebuild --platform android` the generated `ic_launcher_monochrome.webp` exists at all five densities with `mipmap-anydpi-v26/ic_launcher.xml` pointing at it — **and the regenerated xxxhdpi webp was decoded and looked at**: alpha extrema (0, 255), alpha bbox (114, 84, 318, 348), the A intact through the pipeline. **IT WAS ALSO LOOKED AT AT 48px**, which is the one claim in this plan arithmetic could not settle, and it reads as an A. **THE SCRIPT REFUSES RATHER THAN GUESSES** in four places: a non-square source, an empty band, a largest-to-next margin below **10:1** (measured at 16.4, so an artwork change that makes the pick ambiguous stops the script instead of cutting whatever is biggest), ink outside the 6–9% band, and alpha that is not (0, 255). **`DESIGN.md` GAINED ITS q7 LINE in the same commit** — what the themed icon depicts and why it is half the monogram, in the brand-mark section, which had no launcher-icon content at all before. **THE ASSET GREW, 4,140 → 9,635 BYTES**, which criterion 5 anticipated (“tens of KB either way”) and which is a real shape costing more than a chevron. **NO CHECK LETTER**: the gate is mechanical and was run here. **WHAT IS LEFT OF PLAN 57 IS STEP 4** (the test assertions, with the tolerance finding 3 forces — plan 47 step 4 landed earlier in this sitting, so its dependency is discharged) **AND STEP 5**, the folded device check. Previously: **STEP 2 BUILT 2026-12-02 — the favicon, which the sign-off’s build order says lands first and alone: `app.json`:24 → `./assets/icon.png` and `assets/favicon.png` deleted (it was md5-identical to `icon.png` at 4,489,518 bytes and named from that one line only). **ITS MECHANICAL GATE WAS RUN IN THE SITTING AND PASSED** — two `npx expo export --platform web` runs into separate scratch directories, before and after the change: `favicon.ico` is **14,510 bytes** in both and **byte-identical** (md5 `d3379e45da2af446bab705c9562cbd9b`), which is finding 11’s pipeline confirmed rather than assumed — the source is resized to 48 × 48 before the `.ico` is written, so swapping a 2048px source for a byte-identical 2048px source cannot move the output. `index.html` is identical too. **NO CHECK LETTER AND NOTHING HANDED OVER**: the PRD makes this step’s gate mechanical and its own, and it is spent. The repo is 4.5 MB lighter. **WHAT IS LEFT OF PLAN 57 IS STEPS 3, 4 AND 5, ALL THREE BEHIND PLAN 47 STEP 4** — q5 and q6 make that test a hard dependency — **and it LANDED THE SAME SITTING**, so the dependency is discharged and the order from here is this plan’s step 3 (the monochrome script) → step 4 (the assertions, with the tolerance finding 3 forces) → one folded device check. Previously: SIGNED OFF 2026-11-19, the day after it was written, all seven as recommended: (d) cut the A by script, (a) delete the favicon copy. The sign-off's re-measurement changed nothing material — the first time in nine rounds — but it found that the pixel count is resampler-dependent, so step 4's assertions take a tolerance**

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

# Plan 56 — The half-watched show that votes like a finished one · **STEP 3 BUILT 2026-11-29, IN THE SAME SITTING AS STEP 2 — eleven new cases in `__tests__/recommendations.test.ts` (1562 tests now, from 1551), every figure derived on paper from the inputs: the core 2.0/1.0/1.5 trio, the fraction itself with both of its non-division cases, strict `WATCHED` pinned at 1.5 against `isResolved`'s 2, the all-`WONT_WATCH` series at exactly 1 **and** the 1-watched-of-6-refused bail at 1.167 (the fixture that refuses the third reading), `liked` at 3 over finished at 2 with the `LIKED_WEIGHT + DEPTH_BONUS = 4` ceiling stated once, the proof's step 1 at 1.01 with the floor still at 0.01, the uniform-library case with the relative bite asserted as 0.05 against 0.10 **and** as a halving, the studio/source axes through `buildTagAffinity` directly, and the era centre at 2013.33 against a flat 2015. **EIGHT MUTATIONS OF THE IMPLEMENTATION WERE RUN AND EVERY ONE WAS CAUGHT**, with distinct signatures: `isResolved` for strict fails exactly the two q1 cases; `DEPTH_BONUS` at 0.5 and at 2 fail seven and eight; multiplicative-instead-of-additive fails exactly **one** (the liked/ceiling case, which is the only thing that distinguishes the two shapes); a discount below DEFAULT_WEIGHT takes **twenty-six** cases down including the floor assertions plan 16 has held since, which is the hazard correction 4 exists for; depth dropped from the shared builder fails seven; depth dropped from `buildEraCentre` fails exactly one; and the empty case dividing instead of returning 0 propagates `NaN` through the whole file. **CRITERION 8 WAS ALREADY ASSERTED AND THE PRD WAS STALE ABOUT IT** — `__tests__/tasteProfileFunction.test.ts` has read this file for `dropReason`/`DROP_REASON` since plan 16, so the type name `DropReason` was added to that existing test (mutation-checked) rather than a second source-reading test being written over the same file. **SO ALL OF PLAN 56'S CODE AND TESTS ARE DONE, and what is left is check `BL` alone.** Previously: **STEP 2 BUILT 2026-11-29 — the whole of this plan's substance: `watchedDepthWeight` and `DEPTH_BONUS = 1` in `src/domain/recommendations.ts`, the weight expression at all three taste call sites (`buildTagAffinity`'s positive loop, `buildGenreAffinity`'s mapper, `buildEraCentre`), `entries` made **required** on `GenreProfileSource`, `TagProfileSource` and `buildEraCentre`'s inline shape, the four call sites in `RecommendationRepository.ts`, the re-derived step 1 of `DROPPED_GENRE_WEIGHT`'s proof with steps 2-4 marked untouched, criterion 4's `1/(1 + DEPTH_BONUS)` factor written beside that ceiling, and `SPECS.md` §7's genre bullet replaced outright. **CHECK `BL` IS OWED — the user's, and it has `AS`'s ordering trap: the "before" list must be captured from the INSTALLED app before any rebuild, because the old ranking exists nowhere else.** **CRITERION 3 HELD, measured rather than hoped:** `entries: []` went onto every existing fixture site in `__tests__/recommendations.test.ts` **and** `__tests__/flatAxisDropped.test.ts` (a file the PRD's step 3 does not name — plan 45's, found by the typecheck), and **not one expected figure moved** — 1551 tests pass, 104 of them in those two files, and `npx tsc --noEmit` is clean. **That fixture pass was pulled forward out of step 3**, not skipped: making `entries` required breaks the typecheck until it is done, and the PRD names `npx tsc --noEmit` as *this* step's gate. **SO STEP 3 IS NOW ONLY THE NEW DERIVED CASES** — the core 2.0-against-1.0 pair, strict `WATCHED` pinned against `isResolved`, the all-`WONT_WATCH` series at exactly 1, the proof's step 1 with the bonus in (1.01 with a finished watcher, unchanged at 0.01 with an untouched one, **both** asserted), `liked` still outranking depth, uniform depth not being inert, `buildEraCentre` at 2013.33 against today's 2015, and criterion 8's source-reading assertion that this file names no `DropReason`. · SIGNED OFF 2026-11-19, the day it was written, every question as recommended. The re-read of the answers together found a THIRD `WONT_WATCH` reading that looks better than both of q1's and must not be built, and a second surface where the negative half weakens**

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

# Plan 55 — The export that says nothing happened · **STEP 6 BUILT 2026-12-02 — the documentation, and the conditional in its own Scope fired. **`MalPushRepository.ts`:3 was LEFT ALONE, deliberately**: `prd/41`'s Scope says to check `prd/36`'s census first and not double-fix, and that line **is** one of its four false SQLite claims (`prd/36` Class C item 2, whose own step 4 is specified as "keeping its contrast and losing its wrong term"). Plan 50 is signed off and unbuilt, so the fix is owed there, where it lands in one commit with the other four and with the mention-count check that depends on them moving together. **No `CLAUDE.md` change**, as the PRD also required. **What changed is `SPECS.md` §8, in three places rather than the one sentence the step names — because success criterion 4 is "§8 says where the scope is enforced **and is true of the code after this plan**", and this plan's own steps 3 and 4 had falsified two sentences of it.** (a) The new bullet: the scope is enforced in **two** places, `buildPushTargets` deciding what to push and `_shared/pushTargets.ts` holding the wire contract (array of `{ malId, status }`, positive-integer id, one of the three strings, each target rebuilt, `malListStatusPath` the only spelling of the endpoint, body refused **whole** and never filtered, one 400 the client words itself) — with the gate-not-a-decision distinction stated, and the finding that until step 2 the section's promise was a property of a client-side function the Edge Function says it does not consult. (b) The endpoint bullet no longer says the client **"sends the whole target list in one call"**: it is chunked, one invocation per `PUSH_CHUNK_SIZE`, against the 150 s idle timeout, with the derivation left in the constant's comment rather than copied. (c) The last bullet no longer says **"no more granular per-request progress ticks now that it's one server call"**: progress is per chunk, counting targets the server has answered for, per-*entry* ticks still gone; the success strings are the real ones (`Exported N to MyAnimeList`, plus `, M failed`); an interrupted push reports how far it got; and **"Nothing was sent to MyAnimeList" is noted as true in exactly one case** — a failure before the first invocation — which is the boundary `PUSH_NOT_STARTED_MESSAGE`'s truth rests on. **No check and no letter**: a check whose subject is a document is not written, and the first runnable check on this plan is still step 7's. `BR` stays free. 1,645 tests in 106 suites pass, `tsc --noEmit` clean. **Only step 7 is left — the deploy, which is the user's to run.** **One observation this step did NOT act on, because fixing it by substitution is the thing `CLAUDE.md` forbids:** the ten `§8:NNN` line-hinted citations in `pushTargets.ts`, `pushResult.ts` and `pushTargets.test.ts` are drifted — they were written against at least two older line bases, and `§8:204`/`:205`/`:206` now point above the section entirely. **Every fact they name is unchanged**, so none is wrong in the sense that matters; whether this repo keeps line hints in `§` citations at all is a decision for the user, not a sweep for a session.** · **STEP 5 BUILT 2026-11-30 — `__tests__/pushTargets.test.ts`, 48 assertions that IMPORT AND EXECUTE `supabase/functions/_shared/pushTargets.ts` rather than reading its source, the `oauthOrigin.test.ts` shape the sign-off named as this repo's preferred one for testable Edge Function logic. Every figure derived from two documents and not from the implementation: `SPECS.md` §8:209 for the path shape and the three literals, step 2's three shape rules for the rest. **The mutation bar was run per guard — thirteen mutations, each clause alone** (body-object, `Array.isArray`, target-object, each of the id check's three clauses, each of the status check's two, the rebuild, the path re-check, `return null` → `continue`, `anime` → `manga`, and a fourth value appended to `PUSH_STATUSES`) — and each fails its own assertions and no others. **Two survived, and neither has runtime behaviour to catch:** `typeof malId !== 'number'` is undetectable because `Number.isInteger` is false for every non-number (digit string, `null`, boxed `Number`, `bigint`), and `typeof status !== 'string'` likewise because `includes` compares by SameValueZero and never coerces. What both buy is **narrowing, not checking** — they are what let the rebuild push `{ malId, status: status as PushStatus }` with no cast on `malId` — so they stay and the honest bar result is "no survivor a test could have caught", written into the test header rather than papered over. **NO CHECK AND NO LETTER, same as steps 2, 3 and 4**: inert until step 7 deploys. 1,620 tests in 104 suites pass, `tsc --noEmit` clean. · STEPS 2, 3 AND 4 BUILT 2026-11-29. Step 4 is q2's sentence, and the wording went into a new pure module rather than into the screen — `src/domain/pushResult.ts`, `describePush`, for the reason `handleSync`'s own comment in `app/(tabs)/index.tsx` already gave about its neighbour: four outcomes with a precedence between them is not a thing a ternary in a screen can be tested on. **The false string is gone from the path entirely.** An interrupted push now reads `Exported 7 of 120 to MyAnimeList before the export was interrupted.` followed by the cause sentence — **composed with whatever `userFacingMessage` returns rather than with one blanket retry line**, because the network and session branches each end in an instruction of their own and "export again" is the wrong advice for someone who has to sign in first. The catch-all fallback is `Export again to finish the rest.`, which is q2's sentence verbatim once composed, and it is safe advice on the stated idempotence (every PUT sets `status`, nothing increments, §8:205 keeps every other field untouched). **`updated` is entries MAL confirmed, never `updated + failed` and never chunks sent**: targets in the chunk that threw are counted nowhere, because the function is not torn down when the client disconnects and so some of them may have landed — the same rule `syncResult.ts`'s `stoppedEarly` follows for series a sweep never reached. `updated: 0` takes the same wording rather than a special case, since every shorter phrasing would be a claim about the in-flight chunk. **The count survives the throw via `PushInterruptedError`** (`MalPushRepository`, carrying `updated`/`total`/`reason`; `reason` not `cause`, to stay clear of `Error`'s ES2022 property), and **every failure from the first `callMalPush` onward is wrapped — which is what leaves the screen's unwrapped catch able to say `Couldn't start the export. Nothing was sent to MyAnimeList.` truthfully.** That boundary is load-bearing and both the constant's comment and the test say so. `reportMalLinkLost` gained a defaulted `message` parameter so an interrupted push can put the count in front of `MAL_LINK_LOST_MESSAGE` while keeping the "Link again" action; `__tests__/malLinkLost.test.ts`'s slice was re-anchored and now pins that default. The push path still does not import `errorMessage.ts` from its own modules — classification stays in the screen, which is the one instruction of this plan that has survived intact since step 2. **`__tests__/pushResult.test.ts` is new, every figure derived on paper from the two assembly rules, and the mutation bar was run: reverting to the old false string, dropping the cause sentence, counting `updated + failed` as exported, and leaking "nothing was sent" into the interrupted fallback each fail their own assertions, no survivors.** **NO CHECK AND NO LETTER, same as steps 2 and 3** — the sentence cannot be seen until step 7 deploys, and q7 part 2 (network off while the spinner is up) is what will show it. 1,572 tests in 103 suites pass, `tsc --noEmit` clean. · STEPS 2 AND 3 BUILT 2026-11-29. Step 3 is the client-side chunk loop in `MalPushRepository.pushStatusesToMal`: `PUSH_CHUNK_SIZE = 5`, one `callMalPush` per chunk, `updated`/`failed` accumulated across them and a `PUSHING { completed, total }` tick per chunk — per-*batch* ticks back, per-*entry* ticks still gone, the deliberate partial reversal of a Phase 8 decision `prd/41`'s Scope names. **The size is a bound, derived in the constant's own comment and not read off anything**: the binding ceiling is the 150 s request idle timeout and `mal-push` sends nothing until its loop ends, `malProxy.ts`'s `REQUEST_TIMEOUT_MS` caps each PUT at 20 s so 20 s is a target's worst case rather than MAL's average, and the auth read plus `getValidMalAccessToken` take a 30 s preamble budget — so `30 + C x 20 < 150` gives `C < 6`, and C = 6 lands exactly on 150 s with no margin, hence 5 (130 s, a 20 s margin). At the dialog's own N of 50-200 that is 10-40 invocations, each bounded whatever MAL's latency does. **One term the derivation cannot bound and the comment records rather than fixes**: `malAuth.ts`'s token-refresh `fetch` carries no `AbortSignal` at all, so a hung MAL token endpoint can eat the whole 150 s before the first PUT — its own defect, not this step's. `completed` counts targets the server has *answered for*, not targets sent, so the tick never runs ahead of what is true. A failing chunk still throws exactly as the single call did; the honest "N of M" sentence that spends the running total is step 4's. Criterion 6 holds — same PUTs, same order, and a push needing one chunk makes one call. **NO CHECK AND NO LETTER, same as step 2**: inert until step 7 deploys. 1,562 tests pass and `tsc --noEmit` is clean. · STEP 2 BUILT 2026-11-29 — the wire gate, in `supabase/functions/_shared/pushTargets.ts`: `PUSH_STATUSES` (the three literals), `parsePushTargets` (array; per target a positive-integer `malId` and a `status` in that list; **the whole body refused and never filtered**, and each target **rebuilt** rather than passed through so nothing attached beside those two fields reaches the loop), `malListStatusPath` (the endpoint shape written once, **with the id re-checked at the point of interpolation** — unreachable through the real path, and what makes criterion 3 structural rather than sequential), and `INVALID_TARGETS_MESSAGE`, q4's sentence, which is shown to the user verbatim because `isUserFacingEdgeStatus` is true for any 4xx. `mal-push` imports it with the `.ts` extension and its two local declarations are gone — they were the erased type annotation that made this the only one of the thirteen functions to read a client body and check nothing. `malPutAuthed` keeps its generic signature (q3, on layering grounds). **The module is import-free and `Deno.`-free**, the `_shared/oauthOrigin.ts` shape, so step 5's test can EXECUTE it — the correction that PRD made to its own q5 premise. **NO CHECK AND NO LETTER: this step is inert until step 7 deploys**, and a step 2 check ("a normal export still reports the same N") cannot run before that. Verified as far as this machine allows instead — the module typechecks standalone under `--strict`, and a throwaway Jest run exercised all eight shapes before being deleted, because the real derived test with the mutation bar is step 5's work and not step 2's. · SIGNED OFF 2026-11-18, the day it was written. q1's read found a THIRD ceiling nobody had modelled — a 150s request idle timeout, the same on free and paid — and it is reachable at this user's own N, so batching is required and criterion 7 is unconditional**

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

# Plan 54 — A third entry kind · **STEP 4 BUILT 2026-12-02 — the spec text, and it is three corrections rather than one. (a) The mechanism is named as what it is: an **allowlist of two** (`GROUPABLE_MEDIA_TYPES`), with `tv` and `movie` also read individually inside `groupIntoSeries`, so the dropped set is **everything else** — the reference's other five values (`ova`, `ona`, `special`, `music`, `unknown`), plus any value MAL adds later, plus an absent or empty one — and not the four this line used to name. The openness is cited to `docs/research/mal-api-v2-fields.md` finding 7 (a prose bullet list on a plain `string`; the document uses `enum` exactly once, for `AnimeSeason.season`; the versioning policy does not class adding a value as breaking), **never re-fetched**. (b) The recommendation-yield claim plan 36 disproved is **gone**, and what replaced it is what that plan actually found: in Recommendations a dropped candidate costs **no visible row** (`MAX_RECOMMENDATIONS` applies to the grouped rows, `diversifyRanked` drops nothing), the real loss is a **candidate-pool slot** spent by `selectCandidatePool` before any media type is known, and that loss is **accepted with no probe** (`prd/20` q6) — so the spec no longer implies a fix that recovers something. The cost that *is* real is now stated where it belongs: the import omitted part of the user's own list, and since step 3 it **names** it on both paths, split `NOT_TRACKABLE_TYPE` / `NO_DETAILS`, the way Discover's `NONE_GROUPABLE` already did. (c) **q1's decision is written down** — report first, no third `EntryKind`, the two kinds are **roles not formats** (chain-forming / attaching), so a later mapping is `ona` to the first half and `ova`/`special` to the second through grouping's one seam at the price of an OVA reading "Movie 2"; a third kind is declined on its three named costs (`GLOSSARY.md`'s *Half* headword going false, four `WATCHED_PARTIAL` numbers becoming six across nine files, and an append-only `kind` check-constraint widening this machine cannot read back), with `entryHalf`'s exhaustiveness noted as the reason adding a value is a `tsc` error either way. **No check, and that is the rule rather than an omission**: a check whose subject is a document is not written, so step 4 takes no letter and `BR` stays free. `__tests__/specsPointers.test.ts` and `agentPointers.test.ts` pass unchanged, and no source comment cites a `SPECS.md` line number, so the two added lines move nothing. **What is left of plan 54 is check `BQ` alone** — step 5 must not be started until it reports.** · **STEP 3 BUILT 2026-11-30 — the import stops being silent, `prd/40` q5 answered as recommended (a LIST, not a count: "3 entries skipped" does not tell the user whether they care, and the titles are already in hand). New pure module `src/domain/untrackedListEntries.ts` — `untrackedListEntries` plus the three sentence functions — and `src/components/UntrackedListNotice.tsx`, shown on BOTH import paths. **The one decision the PRD could not make, because it was written before the screen it names existed**: `prd/40` says "the reconcile screen", and the first-run import has been progress-only since `prd/5`'s option B, navigating straight to the Library. **Asked and answered 2026-11-30 — both paths, as recommended**: the import screen stops on a terminal `UNTRACKED` state (the notice plus one "Go to my library", reached only AFTER `markInitialImportComplete`, so it commits nothing and cannot loop), and the checklist screen draws the same notice above its list, capped at five rows. **That is a notice, not a gate**: what option B took away was 250 expand-tick-collapse cycles between the user and a working library, not the import's ability to say what it did. **The reason split is the substance**, and it is `emptyReason.ts`'s rule ("naming the wrong cause is worse than naming none") applied to import: `NOT_TRACKABLE_TYPE` is read off the media type MAL puts on the *list* row and is permanent; `NO_DETAILS` is what a row whose type IS trackable can only be, since `retainSeriesOnUserList` keeps every series containing an on-list id — transient, and the only one of the two the explanation sends to "Check for new shows". `discoverEmptyCause.ts`'s last branch is the same judgement from the other side. **Two narrowings on the additive path, and both stop it crying wolf on a repeat run**: only the seed ids are candidates (everything else is already in the library), and the comparison is against `onUserList` BEFORE `rejectSeriesOverlapping` — a newly-added row that turns out to be season 4 of a tracked show IS grouped and is then dropped deliberately, which is a deferral and not an inability. **It costs no new MAL field and no extra request**: `mal-import`'s list call already asks for `media_type` and returns the list untrimmed, the same free ride `discoverEmptyCause`'s `groupableHitCount` takes. The title shown is MAL's own `node.title`, not `displayTitle` — the English title lives on the *detail* DTO, which for these rows is either absent or never consulted, and a title the user can match against their own list is worth more than one that would sometimes be nicer. **`__tests__/untrackedListEntries.test.ts`: 15 cases, every figure derived from `docs/research/mal-api-v2-fields.md`'s seven `media_type` values and from `seriesGrouping.ts`'s allowlist, never from running the module. The mutation bar was run per clause — nine mutations, each alone against the whole suite, eight caught, and the ninth is REPORTED rather than hidden**: `??` → `||` in `untrackedReasonLine` survives because the only input that separates them is a label of `''`, which `mediaTypeLabel` already maps to null itself. The `??` is the right operator for what it means and stays; the test asserts `mediaTypeLabel('')` directly so the premise fails first if that mapping ever changes. **Four of the fifteen are screen assertions** — the notice is on both paths, the stamp precedes the stop, the terminal branch writes nothing, only the checklist caps — each mutation-checked too, because all four are invisible to `tsc` and to any render. **One existing expectation was re-anchored, not relaxed**: `__tests__/importEscape.test.ts`'s "Retry is still the primary action" counted `mode="contained"` across the whole file, which was exact only while the file had one filled button anywhere; it now counts within the error branch's own slice, because what it is about is which of THOSE two buttons is filled. Relaxing the count to 2 would have passed for a screen whose escape had been promoted to primary, which is the one thing it exists to stop. 1,641 tests in 106 suites pass, `tsc --noEmit` clean. **Check `BQ`**, one menu item, and it is the number six rounds of asking never had — so report it even on a pass. **Step 4 is next** (the `SPECS.md`:166 rewrite); **step 5 is blocked on `BQ` by `prd/40`'s own instruction.** · **STEP 2 BUILT 2026-11-30 — the exhaustiveness fix and the derivation bug, `prd/40`'s step that "lands under every answer to q1, including decline". **One new function carries the whole of criterion 3**: `entryHalf` in `src/domain/types.ts`, which answers *which half is this kind counted in* and is the only place in the app that does. All fifteen binary kind sites now ask it — `series.ts`'s `entryProgress`/`numberEntriesByKind`/`groupEntriesByKind`/`entryKindLabel`, `seriesStatus.ts`'s two filters and `deriveScopedSeriesStatus`, `seriesShape.ts`, `recommendations.ts`'s `nextUnwatched`/`splitCatchUpByKind`/`meetsMinimumEpisodes`, `ImportRepository.ts`:266, `recommend.tsx`:980, and `preview.tsx`/`[id].tsx`'s episode-count tests — so `grep "kind === 'MOVIE'"` over `src/` and `app/` now returns nothing but a comment. **The split is the role reading `prd/40` set out** (seasons = chain-forming/episodic, movies = attaching), which is what lets one function serve the counting sites and the episode-count sites both. **Criterion 3, demonstrated rather than asserted: adding `| 'ONA'` to `EntryKind` now fails `tsc` with exactly one error, at the `default` arm** (`types.ts(45,35)`, argument not assignable to `never`) — before this step that edit compiled clean and produced a series reading "Watched" with an unticked entry labelled "Season 3" in it. **The `default` arm fails SOFT at runtime and that is deliberate**: `shared-library/index.ts`:55 sends `kind` as a bare `string`, so an unknown kind can reach a stranger's browser, and `prd/40`'s edge case says it must not crash their page — it is counted with the seasons, which is exactly what all six fall-through sites did before. **`everythingResolved` now reads over every entry rather than over the two halves** (criterion 2) — **and the mutation bar proved that line is NOT what fixed the bug**: reverting it fails no test and none could be written, because `entryHalf` is total and the two filters exhaust the list again. The filters are the fix; that line states the criterion. Both the code comment and the test header say so rather than taking credit. **Eight mutations, each alone**: swapping `entryHalf`'s cases → 80 failures; filing an unknown kind with the movies, or throwing → 4 each, the new file's own; reverting `entryProgress`' partition → 1; reverting `numberEntriesByKind` and `entryKindLabel` → **0 each, and that is criterion 6 rather than a hole** (both already treated an unknown kind as a season, so routing them is the same answer today and `tsc` is their guard). **No existing expectation was edited**, so 1,620 of the 1,626 passing tests are the same figures as before the refactor — criterion 6 held, not claimed. Check `BP`, two commands. **Step 3 is next and it is the one that produces q1's missing number** — the import naming the entries it could not track. · SIGNED OFF 2026-11-18. q1 took the recommendation over the entry's own proposal: report the skipped entries at import first, map by role later if the count earns it. The exhaustiveness fix lands regardless**

`prd/40-a-third-entry-kind.md`. **Round twenty-six's pick, and the last entry on the carried
list** — offered and passed over five times before this. **With it promoted the list is empty**, so a
future round brings its own candidate or has nothing to ask about.

**Where the cost actually is, and it is not where the entry or `SPECS.md` says.**
`ImportRepository.ts`:168 and :230 run the user's whole MAL list through `groupIntoSeries`, so an
ONA/OVA/special on that list produces **no series, no reconcile row and no mention** — the one-time
seed silently omits part of the user's own list. Discover, by contrast, already names the cause
(plan 36 step 5's `NONE_GROUPABLE`). **That asymmetry is the argument, and it is in neither the entry
nor the spec.** The recommendation-yield framing both of them use was **settled and discarded by
plan 36** (`prd/20` q6), yet `SPECS.md`:166 carried it until step 4 — and named four dropped types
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

# Plan 53 — The word that names two unions · **STEPS 3 AND 4 BUILT 2026-12-02 — and q6's condition was MET, so the test exists rather than being declined. `__tests__/kindDeclaration.test.ts`: six assertions over `GLOSSARY.md`'s header, `docs/agents/domain.md`'s pair list and the two code sites they name. **The condition q6 set was that it fail on each file's declaration being removed separately, and it does**: stripping the glossary's `kind` paragraph fails 2 of the 6, stripping domain.md's `kind` bullet fails 3 (its own assertion, the cross-file one, and the prose-count one — the file states "Three pairs" above a list that would then hold two). **Two code mutations were run as well, because a declaration describing a collision that had ended would be worth deleting rather than keeping**: renaming the status discriminant (`{ kind: 'PLAN' }` → `{ tag: 'PLAN' }`) and adding a bare `status text` column to `20260807000000_series_schema.sql` each fail the second describe. Four mutations, four caught. **One thing is deliberately NOT asserted and the test's header says why**: domain.md cites `EntryStatusInput`:30 and it is at :29, so pinning line numbers would buy a test that fails on unrelated edits above the interface and says nothing about the declaration — the anchors are matched by content, and the off-by-one is left for a documentation pass rather than fixed here. **Step 4 deleted the carried pool entry rather than correcting it** (`prd/39`'s instruction), and added the one line it asks for to plan 54's entry: a third `EntryKind` value widens this collision, and now costs a documentation edit and a test edit on top of `prd/40` q1's nine-file count. 1,666 tests in 107 suites pass, `tsc --noEmit` clean. **No letter claimed — both steps' gates are mechanical and were run in the sitting; `BS` stays free. What is left of plan 53 is check `BA`, a read.** · **STEP 2a BUILT 2026-11-27 — the declaration itself, which is the whole of the plan's substance: `GLOSSARY.md`'s header (a third two-meaning word, stated as two concepts sharing a field name rather than one concept in two scopes), its **Status** entry, and `docs/agents/domain.md`'s pair list taken from two pairs to three with criterion 6's `ManualStatus` value-overlap note beside it. The **Half** `_Avoid_` line is untouched on purpose and no headword was added. Check `BA`, a read. **STEP 3 IS CONDITIONAL — the pointer test is written ONLY if it fails on each file's declaration being removed separately, else q6 option 3 and no test at all** — and step 4 closes the carried entry. · SIGNED OFF 2026-11-18, all seven as recommended. q1 said DECLARE, not rename, so it is two files and no code**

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

# Plan 51 — The grant guardrail #2 does not mention · **STEP 3 BUILT 2026-12-02, SAME DAY AS STEP 2 — THE PLAN IS DOWN TO CHECK `BU`. `__tests__/clientGrants.test.ts`, 14 assertions in four describes over `supabase/migrations/`, q4 option 2 and q5 option 4.** **It fails CLOSED, which is what q4 rejected option 1 for**: not a list of known-bad forms but "every client-role grant on `mal_accounts` must carry a column list, and that list must be a subset of {user_id, mal_user_id, created_at}" — so `grant all`, a differently spelled privilege, or a seventh column all go red. **An allowlist, not a denylist of the two token columns**, because that is what makes a NEW column fail closed, which is the direction guardrail #2 already argues for. **COMMENTS ARE STRIPPED BEFORE PARSING AND THAT IS LOAD-BEARING, NOT HYGIENE**: `20260807000002`:23-24 explains the mechanism by quoting the attack — *"a row-only policy would otherwise let a client `select access_token` / `from mal_accounts`"* — across a line break, so a raw-text matcher flags the documentation that exists to prevent the defect. **prd/37's second finding is an assertion here, not only prose**: any migration that revokes on `mal_accounts` must re-issue the column grant in the same file. **EIGHT MUTATIONS, each alone, each reverted before the next, and no assertion fired that was not making a true claim about the mutation in front of it** — which is the useful reading of "and no other": M1 the plausible wrong edit (a table-level grant appended to a later migration) → **exactly one** red; M2 `grant all` → two, both true of it; M3 the column list dropped in place → two, the second being **the revoke-trap assertion**, because that file's `revoke all` is then no longer re-issued; M4 `access_token` added to the list → two (the allowlist and the cross-table token belt, deliberately a second statement of the same property); M5 `delete` restored on `api_cache` → **exactly one**; M6 `shared_libraries`' `update (display_name)` widened → two; **M7 the forbidden statement written as a COMMENT beside the real grant → GREEN, as it must be**, the false-positive check; M8 the parser pointed at an empty directory → **five vacuity guards at once**, which is why they exist, since every other assertion here passes trivially on an empty set. **FIGURES DERIVED BY GREP BEFORE THE PARSER EXISTED, and the parser then agreed: 16 grant statements naming a relation and a client role, over 8 tables and 1 view** — `series` 4 (re-issued every time a column was added, the pattern that makes the wrong edit plausible), `shared_libraries` 4, `api_cache` 2, one each for the rest. **`prd/37` SAYS "ALL SEVEN GRANTED TABLES" AND THERE ARE EIGHT** — corrected in the test's header rather than reproduced, the same repair plan 50 step 2 made to that PRD's citation table: a count of what is in the tree is a factual claim, not one of the PRD's decisions, and q5's substance is untouched. **THE CEILING IS IN THE TEST BECAUSE CRITERION 5 PUTS IT THERE**: it reads files on disk, the remote is behind this repo's history, and Docker's absence means the live grants cannot be read back from this machine at all. **Three things deliberately NOT asserted, each named in the header** so a green run is not mistaken for covering them: q4 option 4 (documentation/migration agreement — out because q3 removed the second description, and the sign-off says it returns if q3 is reversed); `mal_oauth_sessions` and `mal_session_handoffs`, deny-all and so with no granted surface; and `mal_refresh_token_if_needed`, protected by a function grant rather than a column grant. **Self-exemption needs no code**, unlike `sectionLabel.test.ts`'s precedent — this file scans `supabase/migrations/` only, so the forbidden statement in its own header is structurally unreachable, and a skip-list that excludes nothing reads as if it were doing something. **ONE FIX OUT OF SCOPE, IN ITS OWN COMMIT AND REPORTED: all four line numbers guardrail #2 cites had moved, every one of them by plan 51 step 2's own edit** — that step added comment lines above the statements the guardrail describes. `:21-42`→`:21-49`, the column grant `:31`→`:36`, `security_invoker` `:37-38`→`:44-45`, `revoke execute` `:201-202`→`:208-209`; `:26` and `20260807000003`:7 were right. A reader following `:31` landed on the revoke's comment, four lines above the statement that is the whole point. **Leaving q4 option 4's assertion out does not mean leaving the drift**, and guardrail #2 now also names the test and what it cannot reach. 1,683 tests in 108 suites (from 1,669 in 107), `tsc --noEmit` clean, no migration DDL touched — criterion 7. **Check `BU`**, and its fourth clause is the fifth in this repo to hit the no-SQL limit. · **STEP 2 BUILT 2026-12-02 — the wording, asked for as a non-code step. Guardrail #2 names four mechanisms now, each by what it prevents (`shared_libraries`' house style, q2 option 3): the **column grant** at `20260807000002`:31 and the union property that makes a table-level `grant select` catastrophic; the **row policy**, which exists and governs rows only; `mal_link_status`'s **`security_invoker`**; and the **revoke trap** — plus the new-column and guest edge cases the PRD asks for. `SPECS.md`:145 is reduced to the citation alone (q3 option 2), so there is one statement of this mechanism and one place to fix it next time. **IT CORRECTED THE PRD TWICE, FROM THE CODE:** there is no `security definer` back door (`mal_refresh_token_if_needed` is security *invoker*, protected by its `execute` grant at :201-202), and `service_role` does not "bypass column grants" (`20260807000003`'s own header is why that migration exists). Both **migration comments** corrected in place, DDL untouched — criterion 7 holds, no grant, policy or view is edited. **NO LETTER**: the PRD's step-2 check is a document read, which this file's own rule says is not written; `BS` stays free. **WHAT IS LEFT IS STEP 3, the test over the migrations** — walk every migration, fail closed, exempt itself, state what it cannot see — and that step carries q7's check, the only one that can reach the deployed grants. 107 suites green at the time of the edit. · SIGNED OFF 2026-11-18. q1's read CONFIRMED privileges union (so three steps, cumulative test) and found a second defect: `REVOKE ALL` also destroys the column grant**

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

# Plan 50 — The comments that cite deleted code · **ALL FOUR STEPS BUILT — THE PLAN IS DONE, and only check `BT` is left. STEP 4 BUILT 2026-12-02, two commits per q6 option 3.** **First commit: `accountRepository.ts`:167 alone**, the sharpest single site in the PRD. It said this hook was reactive *"unlike src/auth's useIsLoggedIn/useIsGuest (which only check once on mount, since SecureStore has no change-notification API)"* — three things wrong in one sentence: `src/auth/` went in Phase 8, **`useIsLoggedIn` exists nowhere and a grep now confirms that comment was its only mention in the repo**, and `useIsGuest` does exist with `guestMode.ts`:32 saying the *opposite* about it. The replacement states the positive fact rather than a contrast with nothing — this is the app's only session source, every session-derived hook is built on it rather than on storage — and says to keep the two files in step, which is criterion 4. **`SecureStore` survives in exactly one place**, `supabaseClient.ts`:17, where it is correct history (a session can run past its ~2048-byte per-item limit), and that mention stays. **No line number is cited across the file boundary, deliberately**: step 3's header records that this repo already carries an off-by-one citation, so paths are cited and positions are not. **Second commit: Class C, two headers, and the rule.** The four false SQLite claims — `app/series/[id].tsx`:4 now names the optimistic cache update, the Postgres commit and **the rollback the old sentence omitted**, keeping the Compose/Room principle that survived the cutover and adding the network round trip that version never had; `MalPushRepository.ts`:3 keeps its contrast (push is the one write path *out*) and loses its wrong term; `reconcileSeries.ts`:17 and `types.ts`:3, the latter rewritten so the rationale names a *text column* and keeps SQLite TEXT as its past, because the fact it records — the unions never had to change across the cutover — is a better argument for the design than the original was. Plus `accountRepository.ts`:2's *"gets sync once Phase 9/10 land"*, a future Phase 12 cancelled in August, and **`20260807000000_series_schema.sql`:3-5, the Class C site step 2's heading handed forward**: all three of its claims were true the day it was written, so the correction says so rather than erasing them, and names the in-place rule `20260812000000_direct_postgres.sql` states for its own wrong comment. **The eight correct historical mentions are untouched — that is criterion 3's floor, and the floor is the trap in this class**: 25 SQLite/Drizzle mentions before, 22 after, nine files still carrying one, and `grep -rni "to sqlite"` now empty. Deleting a correct historical mention would be a regression dressed as a cleanup. **ONE DEFECT MEASURED HERE AND DELIBERATELY NOT TAKEN**, so it is not lost: the same migration's :11-13 still says `version`/`updated_at`/`updated_by_device_id`/`deleted_at` exist for "the future sync protocol (Phase 9/10), not used by anything yet", and **`deleted_at` is read and filtered on by `supabase/functions/shared-library/index.ts`** while `mal-monthly-sync` records `updated_by_device_id` as vestigial. It is a false present-tense claim but it is not Class C and not in `prd/36`'s census, so the step kept the scope it was signed off with. **And the rule is in `CLAUDE.md`'s Conventions** (q7 option 4 asks for it in this commit): cite a file that exists, or say the thing is gone — stating that an *unmarked* dead path is what is banned and not a dead path, that the sentence is the unit, that `specsPointers.test.ts` holds the mechanical half, and naming the two halves no test can see. **This is the plan's durable deliverable**, and it is why the plan was worth four steps rather than a prose tidy. 1,669 tests in 107 suites, `tsc --noEmit` clean. **Check `BT`** — five comments read against the running app, plus one count with a floor under it. · **STEP 3 BUILT 2026-12-02, SAME DAY AS STEP 2 — the arm, on `specsPointers.test.ts` as q3 option 1 and q4 option 1 chose, and **q2 and q4 share one implementation** as the sign-off required: both exemptions are a marker in the same *sentence* as the path. Three assertions. (1) The census is found and not a fraction of it — a `> 400` floor under the **518** measured, which exists because every other assertion passes vacuously if the regex stops matching. (2) Every cited path exists unless its sentence marks it gone (`deleted|removed|gone|superseded|replacement|replaced|no longer`) or names a vendor version. (3) No comment says "plan doc". **The figures are derived by the same extraction the test performs, stated in its header**: 544 citations, 518 in `.ts`/`.tsx` and 26 in `.sql`, **eleven dangling and every one exempt on purpose** — eight deletion-marked, one the postgrest-js vendor path, two in migrations. **The sentence is the unit, not the line**, because every citation here wraps: a line reader would see "copied verbatim from" and "the now-deleted src/sync/pull.ts" as two claims and hold the second to a rule the first satisfies. **FOUR mutations, each alone, each failing exactly its own assertion and no other**: `src/api/malDataApi.ts` → `src/api/dto.ts` (assertion 2), "the plan doc's §4" back into `ImportRepository.ts` (assertion 3), the version stripped from `postgrest-js 2.112.2` (assertion 2, which is what proves the vendor exemption rests on the marker and not on an allowlist), and the extractor's prefix broken (assertion 1, the vacuity guard). **TWO deviations, both deliberate.** First, **`accountRepository.ts`:2's citation was fixed here, not in step 4** — it was the one dangling unmarked path left in the tree, so the arm would have been red on arrival; only the citation half moved (`then src/auth/authRepository.ts, deleted by Phase 8`), and both of that header's false claims are still step 4's. The census filed this site under Class C, which is why step 2 walked past it. Second, **the arm skips `supabase/migrations/` and that is a named hole**: `prd/36` measured over the `.ts`/`.tsx` tree, and a migration is an append-only dated record whose comments describe the schema at the moment it ran. The two dangling citations in migrations were read by hand instead. **Check `BS`** — two commands and one read, and its second command is a mutation the user runs themselves, because `prd/36`'s own definition of a failed check here is an assertion that would still pass with the defect present. 1,669 tests in 107 suites, `tsc --noEmit` clean. **Step 4 is what is left: Class C's four false SQLite claims, `accountRepository.ts`:167's contradiction of `guestMode.ts`, and q2's rule into `CLAUDE.md`'s Conventions — two commits, ending in q7 option 4's read.** **STEP 4 WAS BUILT 2026-12-02 BY THE SESSION RUNNING ALONGSIDE, and this session stood down rather than write into it — but it is MISSING ONE PARAGRAPH THIS PLAN'S OWN RECORD ASSIGNED TO IT.** Step 2's entry below named `20260807000000`:**2-4 and :10-11**; only :2-4 was taken. **:17 (the `:10-11` paragraph, moved down by the header rewrite) still reads *"version/updated_at/updated_by_device_id/deleted_at exist for the future sync protocol (Phase 9/10), not used by anything yet"*, and both halves are wrong today.** There is no future sync protocol — Phase 12 deleted it — and *"not used by anything"* is half false: `bump_series_version`, in that same file at :66-87, still fires on every UPDATE, so `version` and `updated_at` **are written and merely never read**, which is a different claim and the one worth writing. **CORRECTED WITHIN THE HOUR, BY THE OTHER SESSION'S OWN NOTE, AND THE CORRECTION IS THE BETTER FINDING:** this entry first said three comments already had it right and named `__tests__/deadCode.test.ts`:70 and `src/repositories/AnimeRepository.ts`:432 as calling `deleted_at` a dead leftover. **They are right about the client and wrong about the repo.** `deleted_at` **is read**: `supabase/functions/shared-library/index.ts` filters on it twice (:121's `.is('deleted_at', null)` and :143's per-entry `.filter`), :41 says it is selected on the child *"only so the filter below can use it"*, and `__tests__/sharedLibraryFunction.test.ts`:126-127 pins both. **So "not used by anything" is false in three different ways, one per column group, and that is what the rewrite should say.** `version`/`updated_at` are written and never read; `deleted_at` is read and never written; `updated_by_device_id` is the only genuinely unused one, and `supabase/functions/mal-monthly-sync/index.ts`:277 already calls it *"vestigial now"*. **The share page therefore filters on a column nothing in this app can set** — a permanent no-op guarding a tombstone that can no longer be created — and `deadCode.test.ts`'s arm is titled *"nothing filters a column nothing writes"* while exactly that happens, because its `sources` list does not reach `supabase/functions/`. **That is outside plan 50** (a claim in a test's own framing, not a comment citation) and is recorded here rather than acted on. **Correct it in place, DDL untouched**, the rule `20260812000000_direct_postgres.sql`:19-27 states for itself. **What was verified read-only before standing down, against `prd/36`'s criteria:** criterion 3's floor holds with room — SQLite mentions **21 → 18** and Drizzle **4 → 4** over `src`/`app`/`supabase`/`__tests__` (`.ts`/`.tsx`/`.sql`, case-insensitive), exactly one word dropped per rewritten claim and `types.ts` keeping its mention as history, against a floor of eight; and criterion 4 holds, `accountRepository.ts`:167 and `guestMode.ts`:32 now agreeing, with the dead `src/auth` path and the phantom `useIsLoggedIn` both gone. **The collision itself is the lesson:** that session closed `accountRepository.ts`'s header between two of this one's reads, so a measurement of a shared tree is only true at the instant it is taken. · **STEP 2 BUILT 2026-12-02 — Classes A and B, one commit, and the PRD's own table was wrong about one target. **Class A: five citations re-pointed, two deleted.** `malLinkRepository.ts`, `mal-oauth-callback`, `mal-oauth-start` and `mal-session-exchange` now cite `SPECS.md` §1; `mal-oauth-start` had cited `SPECS.md` §1 **and** "the plan doc's §1" in consecutive lines, so that one collapsed to a single citation. **`ImportRepository.ts` went to §2, NOT the §4 `prd/36`'s table names** — §4 is Discover and says nothing about domain logic in Deno, while `SPECS.md`:151 inside §2 *is* that sentence and cites `CLAUDE.md`'s Conventions for it. **The PRD was corrected rather than followed**, which is in scope because it is a factual claim about where text sits, not one of the PRD's decisions. **q5's two markerless citations are gone** and both sentences stand: §1 documents the popup as settled rather than open, and no line of `SPECS.md` mentions MAL's app-registration limit by any spelling. **The `web.ts` edit carried the Class C site the sign-off folded into this pass** — the "mal-oauth-callback's web HTML posts its result back" claim, false since the gateway's Content-Type downgrade and injected sandbox CSP forced the 302-to-`/oauth-complete` design. **Class B: B1's two never-right paths fixed** (`src/app/series/preview.tsx` → `app/...`, `src/api/dto.ts` → `src/api/malDataApi.ts`), **B2's four now name their deletions as gone** per q2 rule 1 — `pkce.ts` loses "the two stay behaviorally identical", a claim about a pair whose other half does not exist — and **B3's `realtime.ts`:6 got the marker its :2 already had.** The five correct historical mentions and `apiCacheWriteIssued.test.ts`:6's postgrest-js path are untouched. **Both written-down counts are deleted**: `CLAUDE.md`'s "All 34 citations" and `specsPointers.test.ts`'s "47" each now say why no number is written there and point at the test. **THE CENSUS GAP WAS THREE SITES, NOT ONE, AND ALL THREE ARE NOW FIXED** — same day, by the session running alongside this one, under this repo's own in-place rule. The sweep was over the `.ts`/`.tsx` tree, so `supabase/migrations/` was outside it by construction and held three: `20260807000004_replace_library_and_realtime.sql`:75's present-tense *"src/sync/pull.ts subscribes to both"* (now `src/repositories/realtime.ts`, with the deletion named beside it); `20260807000000_series_schema.sql`:1's markerless `src/db/schema.ts` (now names the Phase 12 cutover that deleted it and the SQLite database it described); and **a Class A site no `grep "plan doc"` can ever see** — `20260807000002_mal_accounts.sql`:51 wraps the phrase across two comment lines (*…and the plan* / *-- doc's two-variant OAuth design*), now `SPECS.md` §1. **That last one is why step 2's check passing is not the same as criterion 2 holding**, and it is worth carrying: a line-oriented grep cannot see a citation that wraps. **"Migrations are append-only" is about DDL, not comments.** `20260812000000_direct_postgres.sql`:19-27 corrects its own wrong comment in place and states the rule — *"this file is already applied everywhere, so only the comment is corrected here"* — `20260807000002`:58 cites it by name for the same reason, and plan 51 step 2 used it the same day. **Measured over the whole tree** (`src`, `app`, `supabase`, `__tests__`, `.ts`/`.tsx`/`.sql`, derived by grep and not read off anything): **180 distinct cited paths in 716 occurrences; 11 occurrences name a path that is not there**, of which 9 carry q2 rule 1's marker and one is `apiCacheWriteIssued.test.ts`:6's exempt postgrest-js path — **leaving exactly one non-compliant site, `accountRepository.ts`:2, which is step 4's by the PRD's own assignment.** Rule 1 bans an *unmarked* dead path, not a dead path, so that figure is the one step 3's test has to reproduce. **What is still owed in those migration files is Class C, not citations**, and step 4 should take it: `20260807000000`:2-4 and :10-11 still say *"Nothing writes here yet"*, *"before Phase 9/10 wire up the outbox/pull sync engine"*, and that `sync_meta` and `api_cache` *"stay local-only … and have no Postgres equivalent"* — `api_cache` has been a Postgres table since Phase 12. **Step 2's own check was run here** — `grep -rn "plan doc" src app supabase` returns nothing, `tsc --noEmit` clean, 1,666 tests in 107 suites unchanged — so **no letter was claimed and `BS` stays free. Step 3 (the test) is next; step 4 is Class C and the `CLAUDE.md` rule.** · SIGNED OFF 2026-11-18, all seven; q5 answered by reading `SPECS.md` §1 in the sitting. Class C grew from 6 sites to 7 — the sign-off found one the census missed**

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

# Plan 49 — An age and a version · **STEP 8 BUILT 2026-12-07 — the research-file appendix, and THE PLAN IS DOWN TO CHECK `BX` ALONE.** The blocker three sweeps had carried ("still blocked on rows 1 and 4 being closed") was **discharged rather than waived**: what closes those rows is this plan's own steps 4-7, all of which are in, and `20261203000000` reached production 2026-12-06 (26/26, no drift) — so the facts the appendix records existed before it was written. `docs/research/mal-privacy-policy.md` §8 re-rates the two rows **outside the table**, which stands as the 2026-11-08 record: that file's own convention and criterion 4's explicit instruction. **GAP 4 IS CLOSED (`no-less-protective`)**, on the *If this notice changes* paragraph, matched against §14 clause by clause in a five-row table — the revision-date half is unmatched but costs no protection (the user is stopped and asked, not left to notice), the email half was **unavailable rather than declined** (the MAL path's synthetic address at a domain this project does not own, a guest with none at all), §14's deemed-acceptance clause is beaten outright (continued use is not acceptance here), the opt-out clause is out of scope by decision, and "the rules in force when it was collected" is matched in substance with the two columns under it. **GAP 1 IS NOT CLOSED and stays `less-protective`, which is this step's real finding**: q2 (d) declined the verifiable-parental-consent gate, so **criterion 4's "rows 1 and 4 move off `less-protective`" CANNOT BE MET for row 1** — that criterion was written before q2 was answered and the two are inconsistent. The decision stands untouched and the factual claim is corrected, the line this repo already walks for a PRD, and **step 8's own wording anticipated it** by asking for the rows recorded "as closed **or declined**". What row 1 *did* gain is the parental route — review/correct/delete and revoke, by the same email mechanism §11 uses, with a **stronger** deletion half — against three named shortfalls it will not gain: the three thresholds, the unprompted-deletion-on-discovery commitment, and the children-specific retention promise. **The counts are DERIVED rather than carried — 9/3/9 if the table were re-rated today**, because the 2026-11-09 appendix had already closed gap 2 and nobody had done that arithmetic since. **Three limits are written into the appendix rather than left for a reader to find, and one was measured this sitting**: `npx supabase functions list` says `taste-profile` and `taste-candidates` are both at **v5, last deployed 2026-11-13**, while `_shared/privacyNotice.ts` landed 2026-12-05 — **so two of the five gates are not live**, and in production those two still ask whether consent exists rather than which notice it was for; `BX` is unrun; and whether the deployed web bundle carries this copy was not read. **NO LETTER — the subject is a document, so `BY` stays free.** Gate: `npx tsc --noEmit` clean, `npx jest` green at 1,781 tests in 110 suites. ⚠️ **The mutation was RUN rather than reasoned, because the sitting before last published a false claim of exactly this shape**: deleting this file's row from `docs/research/README.md` turns `__tests__/vendorFacts.test.ts` red (1 of 44), so the **reachability** half is held by a test and the appendix's **claims** are held by nothing — no test reads this file's content, and the only mention of its path under `__tests__/` is a comment. Previously: **STEP 7 BUILT 2026-12-05 — the notice's own text, and a device record that says which notice it showed.** Two sections were added to `app/onboarding/privacy.tsx`, which is prd/18 criterion 7's recorded departure finally taken: **q3 (a)**'s parental route (REPORT_EMAIL as the way to review, correct, remove or revoke on a named child's behalf, no response period promised, and the honest gap — there is no settings surface, so it is an address and not a screen) and **q6 (a)**'s notification mechanism (a changed notice is shown again, on every account kind; nothing is emailed, because two of the three have no address that delivers; and §14's "stays under the version you accepted", which is the promise the version column exists to keep). **No age is asked — q2 (d) — and the parent paragraph's first sentence is where that reads coherently**, since a route for a parent beside no age question otherwise looks like an oversight. **`CURRENT_PRIVACY_NOTICE_VERSION` STAYS 1, and that is the step's one judgement call**: a bump is how a *recorded* earlier acceptance gets re-gated, and no record anywhere names version 1 — nothing wrote a version before step 6 and step 6's write has not reached production — so every record in existence is `null`, which is behind, and is shown the new text whatever the number says; bumping would re-gate the same people twice and leave 1 as a version no human read. **The device record is structured** (`{"at":…,"version":…}` under the same key): `parseDeviceConsent`/`formatDeviceConsent` are in `src/domain/consentGate.ts` so the format is pure and directly testable, criterion 6's rule survives verbatim with **unparseable added as a fourth absence**, and **the shape decides the branch rather than a `try` around everything** — a legacy bare timestamp is not valid JSON either, so `JSON.parse` throwing cannot tell "the old format" from "half a byte of garbage", and those two want opposite answers (behind vs. absent). **Both placeholder lines are gone**: the gate and the flush each pass `deviceConsent?.version ?? null` rather than deriving the current version from a timestamp's presence, which is the same defect step 6 caught on the account side. **NINE MUTATIONS, ALL NINE CAUGHT, each with a signature no other produces** — and the tenth run was the false-positive check: a style changed with no copy touched leaves all 1,760 green, which is what stops the digest test being a tripwire on the whole file. `__tests__/privacyNoticeVersion.test.ts` is **q7 (a) at last** (one digest per version, add a row never edit one; three arms, because "you bumped and changed nothing", "you changed the notice" and "you copied the digest across" are three mistakes with three fixes). **CHECK `BX`** — two commands and a browser, signed out, with the clause order flagged because accepting overwrites the record the previous clause looks at. 1,760 tests in 109 suites green. Previously: **STEP 6 BUILT 2026-12-05 — the four other gates, and the write that stops losing the earliest acceptance. THE PLAN RESUMES AT STEP 7.** Every gate prd/35's table names now asks *which* notice an account accepted rather than whether it ever accepted one: `acceptedCurrentVersion` is exported from `consentGate.ts` and imported by `buildTastePayload` and `buildGeneratorPayload` (one `>=` across the three client gates, not three), and `supabase/functions/_shared/privacyNotice.ts` is the Deno duplicate both taste functions call — import-free and `Deno.`-free like `_shared/pushTargets.ts`, **so Jest imports and EXECUTES it and asserts the two constants are the same number**, which is the one thing a source-text test could never do and exactly the cost q4 accepted when it chose an integer over a content hash. **`markPrivacyConsent()` is earliest-preserving**: it was one unconditional upsert of `privacy_consented_at: now`, which is q5 (b) — the trap — unreachable only because nothing could yet be behind; it is two statements now rather than one upsert with a conditional value, the re-gate branch being an `update` whose column list does not name that column, so the trap is **unexpressible** rather than avoided, and the read it branches on is `fetchQuery` rather than the cached `ensureQueryData` because a stale `null` there cannot be undone. **`usePrivacyConsent()` is REMOVED**, not left beside `useAcceptedNoticeVersion()`. **TEN MUTATIONS, nine caught, and the tenth is why there is an extra assertion** — `accountAcceptedVersion: acceptedNoticeVersion != null ? CURRENT_… : null` passed all 1748 tests and reports an older notice as current. **Two things outside the step's list, both forced by it**: `privacy.tsx` would have shipped a dead end for the very accounts q5 (a) re-gates, and `PERSISTED_CACHE_VERSION` goes to v2. **NO LETTER AND NO DEPLOY** — `privacy_notice_version` is in one of FOUR migrations pending on production (re-measured 2026-12-05), so nothing here runs from this machine and the two Edge Functions would answer 500; the deploy joins the push. Building against the unpushed migration was put to the user and chosen. 1,749 tests in 108 suites green. Previously: **STEP 5 BUILT 2026-12-03, THE SAME DAY AS STEP 4 — `consentDestination` now asks *which notice* each side accepted, and the plan resumes at step 6.** `src/domain/consentGate.ts` carries `CURRENT_PRIVACY_NOTICE_VERSION = 1` and four inputs rather than three: `accountConsented: boolean` became `accountAcceptedVersion: number | null`, and the device side gained `deviceAcceptedVersion: number | null` beside its timestamp — **the device half is in because `prd/35`'s third edge case puts it there**, the `login` branch being the one path this plan exists to protect and so the one path a bare presence test would let skip a changed notice. `null` on either side is **behind, never absent**, and `>=` rather than `===` so an older bundle reading a record written by a newer one does not re-gate and then write the older version back over it. **`__tests__/consentGate.test.ts` is 71 tests from 20**: the full 2 × 7 × 4 matrix of the four inputs, 56 literal rows with every destination derived from `prd/18`'s criteria and `prd/35`'s q4/q5 and three edge cases — **and every row matched on the first run**, which is the only sense in which a hand-derived table can be checked. **Five mutations, each caught with a signature no other produces**: `>=`→`===` (14 red), the device side back to bare presence (14), an unrecorded version counting as current (16), the device consulted before the account (6), and the blank-record rule removed (7). **The sixth mutation SURVIVES AND IS MEANT TO**: bumping the constant alone leaves all 71 green, because the table is written relative to it — that is `prd/35` q7 (a)'s text-and-version pairing, **deliberately not written here**, since it must pin `app/onboarding/privacy.tsx`'s copy and step 7 is what rewrites that copy and bumps the number, so a pin written now would be rewritten by the same step that first exercises it. q7 (b)'s other half is moot: q2 was answered (d), so no age threshold reaches user-facing copy. **SCOPE WAS PUT TO THE USER AND NARROWED BY THEM**: the alternative was to pull the column read and an earliest-preserving `markPrivacyConsent()` forward out of steps 6 and 7, and it was declined — so **both call sites pass a placeholder with a date on it**, the current version wherever a record exists at all, which keeps the destinations bit-for-bit what they were and keeps this step off the pending migration entirely. The placeholder is commented as one at all three sites, and the reason a *real* `null` must not reach the gate before step 6 is written beside it: it would read as behind, correctly, and nothing could yet clear it, so every launch would show the notice again. **The write is still q5 (b), the trap, and that is stated in `flushPendingPrivacyConsent`'s own doc** — `markPrivacyConsent()` upserts `now` into `privacy_consented_at`, and it is only unreachable-in-practice because no caller can yet pass a version that would flush a stamped row; **step 6 is where that write becomes earliest-preserving.** **Two pinned assertions in `__tests__/consentBeforeSignup.test.ts` had to move with it** — the import line (now matched as a pattern, since a second named import arrived) and `flushPendingPrivacyConsent(false)` → `(null)`. **CHECK `BV`**: two commands and one cold start, and its own closing paragraph says what it cannot reach. `npx tsc --noEmit` green and `npx jest` at **1,737 tests in 108 suites, all green** (one red mid-sitting, a concurrent session's `docs/research/` file arriving before its index line, and green again by the commit). Previously: **STEP 4 — THE MIGRATION — BUILT 2026-12-03, the step this plan had been resting on. `20261203000000_privacy_notice_version.sql`: `privacy_notice_version integer` and `privacy_notice_accepted_at timestamptz`, both nullable with no default and no backfill, added to `user_library_meta` in one `alter table`. **The second column had no name in `prd/35`** — q5(a) says only "a second column" — so one was chosen and its semantics written into the file: `privacy_consented_at` stays the EARLIEST acceptance and is never overwritten (§4(b)'s records duty, §14's "rules in force when it was collected"), and the new column is the MOST RECENT, written together with the version on each re-gate. Writing the new date into the old column is q5(b), which `prd/35` names as the trap. **The migration states the three things a later session would otherwise get wrong**: that null means "accepted a version we cannot name", i.e. behind, and *not* "never accepted" (that is `privacy_consented_at` being null — the plan's first edge case); that the absence of an age column is q2(d) rather than an omission, so adding one is re-opening a signed-off question; and that **no grant is needed here for a reason specific to this table** — `user_library_meta`'s client grants are TABLE-level, so a column added here is readable by its owner the moment it exists, which is the exact opposite of `mal_accounts`, where the grant is column-level by design (guardrail #2, `__tests__/clientGrants.test.ts`). **IT IS APPLIED NOWHERE: it is the fourth file pending on a remote three behind**, which is the ground the user declined this step on 2026-12-02 — and writing the file was agreed this sitting as a separate act from pushing it. **NO CHECK LETTER**: nothing in it can be run from this machine (the user cannot run SQL, and there is no dev or staging database), and a step whose code cannot run yet does not get a check that cannot run either. `npx jest` green at 1683 tests in 108 suites and `npx tsc --noEmit` green is the whole of its mechanical gate. **THE PLAN RESUMED AT STEP 5, WHICH THEN LANDED THE SAME DAY — see this heading's first paragraph; it now resumes at step 6**, the four other presence checks (two domain functions, two Edge Functions, and the Edge Functions deployed with `--use-api --yes`), which is also where `markPrivacyConsent()` has to stop overwriting the earliest consent date. Previously: STEP 8's TWO STALE COMMENTS DONE 2026-12-02, OUT OF THE PRD'S ORDER and asked for as a non-code step — the other half of step 8, the research-file appendix, waits, because rows 1 and 4 are not closed yet.** `consentGate.ts`:56 claimed a flush would overwrite the consent date *"on the very screen that reports that date back to the user"*, and **nothing renders that date**: `privacy.tsx`:225's line carries none and there is no date formatter anywhere in `app/` or `src/`. The comment now says what the earliest stamp actually protects — the §4(b) records duty — and names `app/(tabs)/index.tsx`:375, the call site, as having had it right all along. **`prd/18` criterion 2's first clause said the same false thing and is removed; the criterion itself is unchanged**, which is the line this repo already walks for a PRD (a factual claim is corrected, a decision is not). **Both were re-measured before being carried and both were still stale.** (That block went on to say the plan resumes at step 4 and that step 4 was declined on 2026-12-02 — **both true when written and both superseded by this heading's first paragraph**, so they are cut rather than left to contradict it. The declining and the reason for it are kept above, where they belong to the step that was declined.) · SIGNED OFF 2026-11-18. q1's re-read REVERSED q2: §11's numbers are verifiable-consent lines, not floor ages, so the answer is (d) — no age gate, recorded as a decision**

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

# Plan 47 — The icon that covers its own background · **STEP 4 BUILT 2026-12-02 — the reintroduction guard, in `__tests__/imagePayload.test.ts` as q5(a) and q6 require (four new cases, 1645 tests now from 1641). It asserts the invariant and nothing more: *if `app.json` declares an adaptive-icon `backgroundImage`, the `foregroundImage` has at least one transparent pixel.* **IT IS VACUOUS TODAY ON PURPOSE** — q3(b) left a flat `backgroundColor`, so there is nothing for an opaque foreground to hide, and the guard is for the day someone pairs them again. **THE TWO-PART MUTATION WAS RUN AND BEHAVED EXACTLY AS THE 2026-11-17 AMENDMENT REQUIRES:** restoring the opaque foreground ALONE (`assets/icon.png` copied over `assets/android-icon-foreground.png`) leaves all 1645 tests passing, and restoring it TOGETHER WITH a `backgroundImage` fails ONE test — this one — and no other suite. **A THIRD MUTATION THE PRD DID NOT ASK FOR, AND IT IS THE ONE THAT PROVES THE GUARD READS PIXELS:** adding the `backgroundImage` while leaving the real transparent foreground in place PASSES, so the test is not a disguised ‘`backgroundImage` must be absent’ assertion. **THE DECODE IS HAND-ROLLED ON `zlib`, WHICH q5's ‘no new dependency’ forced** — `sharp` is not installed here (q4's read) and the only PNG decoders under `node_modules` are transitive dependencies of Expo's tooling, which is not a contract a test may lean on; so the helper does the signature, IHDR, the IDAT stream and all five PNG filter types, supports 8-bit greyscale+alpha and RGBA non-interlaced, and **THROWS rather than guessing** on any other shape (a decoder that answered ‘opaque, probably’ would make the guard a coin toss). **ITS NON-VACUITY CANNOT COME FROM THE SHIPPED ASSET** — asserting that file has transparency is precisely what would break the one-part mutation — so it comes from three PNGs the test builds itself from the spec, real CRCs included, with the answers derived on paper: `[255,255]` is opaque, `[255,0]` is not, and `[255,254]` is not either, which is the line a `=== 0` comparison dies on. **THE DECODER WAS VALIDATED AGAINST TWO OF `prd/33`'s OWN MEASURED FIGURES BEFORE BEING TRUSTED**: run over the shipped foreground it gives alpha extrema (0, 255) and an alpha bbox of exactly (84, 84, 348, 348) of 432 — step 3's numbers, reproduced independently. **NO CHECK LETTER**: the PRD's gate for this step is `npx jest && npx tsc --noEmit` green plus the mutation behaviour, all four run in the sitting. **ONE INCIDENTAL FACT WORTH KEEPING: the temp directory on this machine is on C: and the repo is on D:**, so a fixture path cannot be made repo-relative — the helper takes absolute or relative and branches on `isAbsolute`. **SO WHAT IS LEFT OF PLAN 47 IS STEP 5 ALONE, the user's look** — and it is folded with plan 57 step 5, one uninstall and one `npx expo run:android` between them. **THAT FOLDED CHECK IS `BR`, WRITTEN INTO `CHECKS.md` 2026-12-02**, three clauses: the ordinary launcher icon (this plan's), the themed icon (plan 57's), the browser tab. **STEP 4 LANDING ALSO UNBLOCKS PLAN 57 STEPS 3 AND 4**, which q5 and q6 made a hard dependency on this test existing. Previously: STEP 3 LANDED 2026-11-17, and it re-decided Q8 before cutting anything**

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

# Plan 27 step 6 — **DONE 2026-11-27. `design_review.md` is deleted.**

**The condition was met, and it was checked rather than assumed.** Step 6 allowed deletion only
when every numbered item in that file was built and checked, carried elsewhere with a reason, or
declined with a reason — **"nothing is deleted while an item exists only in that file."**

- **The "built and checked" half:** plan 28 is built (steps 1–10 on 2026-10-22, step 11 on
  2026-10-23), its twelve checks were folded into existing gate lines, and **the gate cleared 34 of
  34 on 2026-11-23.**
- **The "carried" half** was discharged by step 5, which moved all 54 findings and ~76 declines into
  plan 28's family, "What is still owed", or `prd/10`. **Spot-checked on deletion day** rather than
  taken on trust: `frontend-design` F6 (the sort renamed "Best match"), F4 (the taste notice) and
  `design-taste-frontend` f6 (the "0 episodes" guard) are each in the shipped code with the
  reasoning in the comment beside them — `app/series/[id].tsx`:920-922 is the clearest.
- **Only two text files cited a finding id** — `src/components/AppSearchbar.tsx` (f3) and `prd/10`
  (f2/f4/f8/F8/f5). Both now carry the pointer, as do `prd/18` and `prd/36`.

**Read the file with `git show cd147a8:design_review.md`.** It was 4,434 lines.

## `.design-review/` — **DELETED 2026-11-27 TOO, at the user's explicit instruction, and it is NOT RECOVERABLE**

Step 6 called for it, and this entry first recorded it as *kept* — because the tree was gitignored
and therefore untracked, so `git revert` could never bring it back. **The user was told that in
those terms and asked for the deletion anyway, so it is their decision and it is done.** There is no
copy. What follows is the only remaining record of what was in it.

| Was | Files | Size |
|---|---|---|
| `capture/` — the October 2026 DOM dumps (plan 27 step 1) | 75 (37 PNG, 37 HTML, 1 README) | 15 MB |
| `skills/` — five vendored third-party lenses, text only, fetched at pinned shas | 148 | 5.6 MB |
| `takes/` — one take per lens | 5 | 296 KB |

The five lenses were `design-taste-frontend`, `frontend-design`, `high-end-visual-design`,
`ui-ux-pro-max` and `vercel-react-best-practices`. **Nothing executable was ever vendored** — that
was the point of §"Text only" in the deleted `design_review.md`.

**What was checked before deleting, because unbuilt work could have depended on it:** `prd/33`:168
(plan 47, steps 4–5 owed) says in terms that **no capture covered its case**; `prd/27`:339 says the
frame its remaining step needs **was never in the set** and needs the dev server instead;
`prd/27`:156 cited one capture as corroboration for a claim that has since landed, and now says so;
`CHECKS.md`:107 offered the set as a comparison baseline and no longer does. `scripts/capture/shot.mjs`
only ever **wrote** frames — it is the committed replacement, and its own header records that the
October set was limited to 390x844 and 1440x900, which is the gap it exists to close.

**What is genuinely lost:** the 37 captured frames were taken from a guest account that has since
been deleted and verified gone, so an equivalent set cannot be re-taken — a fresh run builds a
different library against a moved-on Discover. Any future design review starts from new captures,
and `shot.mjs` is how.
