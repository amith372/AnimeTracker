# CHECKS.md — the list to work through

**This file is where a check's state lives, and it is the single authority for it** (2026-12-24,
`prd/92` q1 (a)). When a check passes, tell Claude and it gets ticked **here and nowhere else** — a
pass is recorded once. `build_plan.md` stays the authority for what each check *is* and which plan
owes it, and notes a pass as prose in that plan's own heading: prose, not a tickable line, so the two
files have no state to disagree about. It also holds the full text of every line, including the
reasoning this file compresses away.

**THE GATE IS EMPTY — 34 of 34, 2026-11-23.** The last three lines (13, 14, 35) were run by the
user and reported passed in one sitting, together with every outstanding lettered check. Nothing is
holding plan 3's region move any more.

**DEPLOYED STATE, READ 2026-12-28 — the remote is level with this tree for the first time in six
weeks, and a dozen checks below had exactly that as their precondition.** `migration list --remote`:
**32 of 32 applied, none pending**. `functions list`: **all 14 ACTIVE**, every one deployed that day
(`mal-oauth-finalize` at **version 1** — it had never been deployed before). `origin/master`: moved
from 2026-11-15 to `c0057d0`, **329 commits**, after which Render rebuilt itself from it unprompted
in about four minutes.

**What that does and does not mean.** Every check below opening *"one migration to push, one function
to deploy, and then…"* — `CA`, `BY`, `BZ`, `BW`, `CD`, `CG`, `BD`, `BE` and `BB` among them — **has
its precondition satisfied and is runnable now**. ⚠️ **Not one of them is passed, and none is ticked:
the push was always the prerequisite, never the check.** It also means a check whose subject is a
*screen* is finally looking at the same code the tests run against, which was not true of the web app
yesterday.

**Why it happened in this order, which nobody chose.** The six pending migrations were pushed to
clear a schema-parity blocker standing in front of plan 3's region move. One of them dropped
`series.drop_reason` — which the deployed Render bundle, built from **2026-11-15**, still named in its
`select`, and PostgREST rejects the whole select for one missing column. **The Library stopped
loading for every web user** until `master` was pushed and the site rebuilt; the user confirmed it
loads again the same day. The reasoning is `build_plan.md`'s **fifteenth** standing lesson. **This
deploy was a repair, not a plan**, and the state above is its side effect rather than its goal.

**Outside the gate, all fifteen were ticked too** — A, H, I, K, L, M, N, Q, R, S, T, U, X, Y, AA,
the last of them (AA) written the same day it passed. **Plan 63's `AD`, `AE` and `AF` were written and reported on
2026-11-24** — AD and AE passed, **AF passed on its first measurement with its second NOT RUN**
(recorded as a shortfall, not rounded up). **`AG`, plan 63 step 4's, PASSED 2026-11-25**, which
closes plan 63 entire — so **`AI` (plan 64 step 2's, written 2026-11-24) and **`AL`** (step 3's,
written 2026-11-25) were the two lettered checks open AS OF 2026-11-25**, which is why both carry
such low letters. *(Dated 2026-12-24, `prd/93` q3 (a) — 41 are open now, and this sentence is wrong
about neither letter it names: both are still open. It is a frozen subset, the same shape as the two
aggregate lists deleted from this file and from `build_plan.md` earlier the same day.)* **`AH`, plan 64 step 1's, was written and PASSED on 2026-11-24**, deploy confirmed at
version 9. All six are under
"Not part of the gate" below. **The letter trail's superseded head was retired here on 2026-12-24** (`prd/93` q2 (a)). It was **4,081 bytes** — a single unbroken run of corrections, *"AND A SIXTEENTH"* through *"AND A TWENTY-FIFTH"*, each a claim about which letter was next and almost all struck or overtaken, which is the accretion the user ordered cut from `build_plan.md` on 2026-11-27. **It is read with `git show 7b3bd05:CHECKS.md`**, where it begins *"The next check written takes `AJ`"*. **Three of its sentences were ⚠️ records of a real collision between two concurrent sessions, and those three are the reason it was retired behind a pointer rather than deleted** — the seven later ones are in the live paragraph below, which was not touched. The practice they all evidence is the live rule, and it is the paragraph after next.
**A letter is spent when a PRD claims it, not when the check is run.**

**CORRECTED 2026-11-30 — this trail had fallen five letters behind, and `build_plan.md` is right: `BM` went to plan 76, `BN` to plan 77, `BO` to plan 78, and `BP` is plan 54 step 2's, written 2026-11-30 and below. `BQ` went to plan 54 step 3 the same day.**

**AND A TWENTY-SIXTH, 2026-12-02: `BR` went to plans 47 step 5 and 57 step 5 together — one folded check for two plans (`prd/43` q6) — so the next one takes `BS`.** **AND A TWENTY-SEVENTH, THE SAME DAY: `BS` went to plan 50 step 3, so the next one takes `BT`.** **AND A TWENTY-EIGHTH, ALSO 2026-12-02: `BT` went to plan 50 step 4, which finished the plan, so the next one takes `BU`.** **AND A TWENTY-NINTH, STILL 2026-12-02: `BU` went to plan 51 step 3, so the next one takes `BV`.** **AND A THIRTIETH, 2026-12-03: `BV` went to plan 49 step 5, so the next one takes `BW`.** **AND A THIRTY-FIRST, 2026-12-05: `BW` went to plan 79 (`prd/65`), round forty-six's PRD, so the next one takes `BX`.** **`BW` GAINED ITS BODY 2026-12-06, when plan 79's steps 1-5 landed — the letter was claimed by the PRD a day earlier and carried a trail line and nothing else, which is the precedent for a letter claimed by an unsigned plan. No new letter was taken, so the next one is still `BY`.** **AND A THIRTY-SECOND, THE SAME DAY: `BX` went to plan 49 step 7 — the first runnable check that plan has produced since `BV`, and its body IS below — so the next one takes `BY`. Both reads were of the working tree and both said `BX`.** A letter claimed by an unsigned plan gets this line and no check body, the precedent `BK`, `BM` and `BN` set. **AND A THIRTY-FOURTH, 2026-12-10, THE SAME SITTING: `CA` went to plan 81 (the sweep rotation, built — its body IS below) and `CB` to `prd/82`, which awaits sign-off and so carries this line and NO BODY. The next one takes `CC`.** Both reads were of the working tree again and both said `CA`. **⚠️ FOUR LETTERS WERE CLAIMED BY ONE SITTING** (`BY`, `BZ`, `CA`, `CB`), which is a first — the letter line in `build_plan.md` was advanced twice and this trail twice, each time immediately before the claim was written into a file. **AND A THIRTY-THIRD, 2026-12-10: `BY` AND `BZ` BOTH WENT TO PLAN 80 — `BY` to its four landed fix steps as ONE FOLDED CHECK (all four need the same push and the same deploy before any of them can be looked at, the `BR` precedent of one check for more than one subject), and `BZ` to `prd/80`, which is awaiting sign-off and so carries this line and NO CHECK BODY. The next one takes `CA`. Both reads were of the working tree — `build_plan.md`'s letter line and this trail — and both said `BY`; `git log` held nothing a session here did not write, and the tree held no other session's files, committed or not.** **AND `BN` NOW NEVER GETS ONE: plan 77 was signed off and built 2026-12-07, and the step that owed `BN` — the cache-version bump — turned out to be already satisfied by plan 49 step 6's bump to `v2`, so nothing user-visible changed and there is nothing to look at. `BN` is spent as a claim, the plan is finished with no check, and the next letter is still `BY`.** Both reads said `BW` — `build_plan.md`'s letter line and this trail — and `git log` held nothing a session here did not write, **but the shared working tree held six modified source files and an untracked `supabase/functions/_shared/privacyNotice.ts` from a concurrent session mid-way through plan 49 step 6**, which the log could not have shown: the second read has to be of the tree. Both reads agreed again — `build_plan.md`'s letter line and this trail both read `BV` free — and the only uncommitted work in the tree belonged to this sitting plus one untracked research file a concurrent session had not yet indexed. Both reads agreed this time — the letter line and this trail — and `git log` held nothing a session here did not write. ⚠️ **`build_plan.md`'s own letter line was ONE BEHIND when this was claimed**: it still read `BQ` after plan 54 step 3 had taken it, so the heading was corrected and advanced in the same sitting. The line was read twice, as the rule requires, and `git log` showed no commit this session did not make — though a concurrent session had uncommitted work in three source files at the time. The trail above is left as it was rather than rewritten, because each ⚠️ on it records a real collision; this line is the live one. **Re-read `build_plan.md`'s own letter line in the working tree before claiming — it is the source of truth and it moved twice while plan 54 step 2 was being built.** **`CC` GAINED ITS BODY THE SAME DAY, 2026-12-11** — `prd/84` was signed off (every question as recommended, and q3 answered from the dashboard: "Confirm email" is OFF, now recorded in `docs/setup.md`) and all seven of its steps landed in the same sitting, so no new letter was taken and the next one is still `CD`. **AND A THIRTY-FIFTH, 2026-12-11: `CC` WENT TO `prd/84` — plan 84, the password for a MyAnimeList-created account — which is AWAITING SIGN-OFF and so carries this line and NO CHECK BODY. The next one takes `CD`.** Both reads were of the working tree and both said `CC` free. **`CB` GAINED ITS BODY 2026-12-11 TOO, when `prd/82` was signed off and all six of plan 82's sub-steps landed in the same sitting — again NO NEW LETTER, so the next one remains `CC`. It is the only check on this list needing no migration and no function deploy.** ****AND `CD` AND `CE` WERE BOTH CLAIMED ON 2026-12-14, BY `prd/85` AND `prd/86` RESPECTIVELY, EACH BY AN UNSIGNED PLAN AND SO EACH CARRYING A TRAIL LINE AND NO BODY — so the next free letter is `CF`.** **AND A THIRTY-SIXTH, 2026-12-15: `CF` WENT TO `prd/87` — plan 87, the two pointer documents no test can reach — which is AWAITING SIGN-OFF and so carries this line and NO CHECK BODY. The next one takes `CG`.** Both reads were of the working tree and both said `CF` free. **`CD` GAINED ITS BODY 2026-12-15**, when `prd/85` was signed off (q1 (c), the rest as recommended) and all six of plan 85's buildable steps landed in one sitting — the letter was claimed by the unsigned PRD on 2026-12-14 and carried a trail line and nothing else, the precedent `BW`, `BZ`, `CB` and `CC` each set. **NO NEW LETTER WAS TAKEN, so the next one is still `CG`.** It is the first check on this list to ask for **two** function deploys rather than one. **`build_plan.md`'s letter line was advanced in the SAME edit that spent the letter**, which is the thing the 2026-12-14 sitting broke by its own hand within the hour; the rule is now written into that file's "One PRD per sitting" block. The same sitting's repair of `docs/layout.md` took **no letter at all**, its subject being one document. The same day's documentation-correction sitting took **no letter at all**, its subject being one document, which is the rule and not an omission. `BZ` GAINED ITS BODY 2026-12-11, when `prd/80` was signed off and plan 80 step 5 landed — the letter was claimed by the unsigned PRD on 2026-12-10 and carried a trail line and nothing else, the same precedent `BW` followed. NO NEW LETTER WAS TAKEN, so the next one is still `CC`.** `prd/82` was signed off the same day and keeps `CB`, which gains its body when plan 82's code lands. **`BM` GAINED ITS BODY 2026-12-16**, when `prd/62` was signed off (q1 (a), q2 A, q3 both, q4 persist, q5 no, q6 no, q7 accepted) and plan 76's steps 1-3 landed in one sitting — the letter was claimed by the unsigned PRD on 2026-11-29 and carried a trail line and nothing else, the precedent `BW`, `BZ`, `CB`, `CC` and `CD` each set. **NO NEW LETTER WAS TAKEN, so the next one is still `CH`.** Step 4 closed EMPTY rather than being padded: its own condition was that the sweep's described behaviour changed, and under q2 = A it did not. **AND `CF` GAINED ITS BODY 2026-12-19**, when plan 87's steps 2, 3 and 4 landed in one sitting — the secrets table and `__tests__/setupPointers.test.ts` — so the test this letter was reserved for now exists. **NO NEW LETTER WAS TAKEN, so the next one is still `CH`**; the precedent is `BW`, `BZ`, `CB`, `CC`, `CD` and `BM`. Both reads were of the working tree and both said `CH` free, and `git diff` on this file and on `build_plan.md` held nothing a session here did not write — the read the seventh collision says to do immediately before committing either of these two shared files. **The same sitting's `docs/layout.md` count corrections took no letter at all**, their subject being one document. **Three stale `Pass:` totals were corrected in the same sitting** — `BW` said 1,777, `BY` 1,823 and `CA` 1,836, and the suite is now 1,888: each now says to read the figure as a floor, because a later plan adding tests was turning a correct run into a reported failure. **AND `BK` GAINED ITS BODY 2026-12-19**, when `prd/61` was signed off — all seven questions as recommended, q1 (b), delete the probes outright — and plan 75's steps 2, 3 and 4 landed in one sitting. The letter was claimed by the unsigned PRD on 2026-11-29 and carried a trail line and nothing else for three weeks, the longest such carry on this list; the precedent is `BW`, `BZ`, `CB`, `CC`, `CD`, `BM` and `CF`. **NO NEW LETTER WAS TAKEN, so the next one is still `CH`**, and `build_plan.md`'s letter line was re-read in the working tree and left alone rather than advanced. ⚠️ **Its first clause is an ORDERING TRAP and is written in caps for that reason**: the "before" list has to be read off the app as it is *currently installed*, because the deletion removes the only code that could produce the old run — the same trap as `AS`, and `prd/61` q5 says to state it first rather than last. **Plan 75's step 4 took no letter at all**, its subject being two documents. **AND `CG` GAINED ITS BODY 2026-12-19**, when `prd/88` was signed off — q1 (a), drop the column, every other question as recommended — and all four of plan 88's steps landed in one sitting. **Its conditional resolved SPENT**: only (a) produces a check, so the letter does not return. **NO NEW LETTER WAS TAKEN, so the next one is still `CH`**, and `build_plan.md`'s letter line was re-read in the working tree and left alone rather than advanced. Both reads were of the working tree and both said `CH` free; `git status` held only this sitting's six files and `git log` nothing another session wrote. ⚠️ **Its body is the first on this list to carry an irreversible DDL change AND an optional pre-push SQL read** — the `count(*)` that would turn the migration's paper argument into a verification, offered because this environment could not run it. **AND A THIRTY-SEVENTH, 2026-12-24: `CH` WENT TO PLAN 42 STEP 3** — the arc registry generalized, a signed-off step (2026-11-18) whose body IS below, written and claimed in the same sitting — **so the next one takes `CI`.** Both reads were of the working tree, `build_plan.md`'s letter line and this trail, and both said `CH` free; `git status` held only this sitting's two source files and `git log` nothing another session wrote. `build_plan.md`'s letter line was advanced in the SAME edit that spent the letter. ⚠️ **This is the first letter on the list spent on a step that FOURTEEN consecutive sweeps had reported unbuildable**: the gate was `build_plan.md`'s own paraphrase, wider than `prd/28`'s, and reading the PRD against the plan is what freed it. **AND A THIRTY-EIGHTH, THE SAME DAY: `CI` WENT TO PLAN 42 STEP 4** — the import path's unguarded `WATCHED` write, built in the same sitting as step 3, body below — **so the next one takes `CJ`.** ⚠️ **This one was claimed while a CONCURRENT SESSION held five uncommitted files in the tree**, `CLAUDE.md`, this file, `build_plan.md` and two PRDs, executing plan 92 — **and that session had already corrected `build_plan.md`'s letter line from `CH` to `CI` after watching step 3 spend `CH` hours earlier.** `git log` showed nothing, so the read of the **tree** is the only one that would have caught it. Two sessions edited the same letter line within the hour and neither clobbered the other, because both re-read it on disk immediately before writing. **AND `CJ` GAINED ITS BODY 2026-12-27, which is the THIRTY-NINTH entry and a different shape from the thirty-eighth: the letter was claimed CONDITIONALLY by `prd/97` q7 on 2026-12-26 — spent under q5 (a) or (c), returned under (b) — and q5 was answered (a) the same day, so it resolved SPENT at sign-off rather than at the claim.** Its body was written when plan 97's steps 2-5 had all landed, the precedent `BW`, `BZ`, `CB`, `CC`, `CD`, `BM`, `CF` and `BK` each set for a letter whose body arrives after its claim. **NO NEW LETTER WAS TAKEN, so the next one is still `CK`**, and `build_plan.md`'s letter line was re-read in the working tree and left alone rather than advanced — it had already been advanced to `CK` at plan 97's sign-off, which is the rule about advancing in the same edit as the claim working as intended. Both reads were of the working tree and both said `CK` free; `git status` held only this sitting's own files and `git log` nothing another session wrote. ⚠️ **Its first clause is an ORDERING TRAP in caps for the reason `BK`'s is, and `prd/97` q5 (a) required it stated FIRST rather than last.** ⚠️ **It is also the weakest check on this list and says so in its own body**: plan 97 intended no behaviour change anywhere, so there is nothing new to look at and no defect being fixed — `prd/97` q5 (a) chose it anyway, over tests-and-typecheck-only, on `CLAUDE.md`'s *"an agent verifying its own work only proves the code does what the agent thought."* **AND A FORTIETH, 2026-12-28: `CK` WENT TO PLAN 101** — Discover's wide-web grid, `prd/101` signed off the day it was written, all seven questions as recommended — **and it carries this line and NO CHECK BODY**, no step of the plan being built: the precedent is `BK`, `BM`, `BW`, `BZ`, `CB`, `CC`, `CD` and `CF`, each a letter whose body arrived after its claim. **The next one takes `CL`.** Both reads were of the working tree — `build_plan.md`'s letter line and this trail — and both said `CK` free, which is also what the trail's own thirty-ninth entry says; **`build_plan.md`'s letter line was advanced to `CL` in the SAME edit that spent the letter**, the rule the 2026-12-14 sitting broke by its own hand. ⚠️ **`git status` held SEVEN modified files from a concurrent session** — four tests, two `app/` screens and one `supabase/functions/_shared/` file — **and neither this file nor `build_plan.md` was among them**, which is the only reason both were safe to write; `git log` would not have shown any of it. ⚠️ **`prd/102` wants this letter too and did not get it**: its q7 names `CK` as well, so whichever of the two plans is signed off second takes `CL`, and **the letter is re-read off this trail rather than carried from either PRD** — both of them were written in one sitting and both state a letter that only one can have. **AND A FORTY-FIRST, THE SAME DAY: `CL` WENT TO PLAN 102** — the media types nobody groups, `prd/102` signed off 2026-12-28 with all seven questions as recommended and its q1 step-0 gate put ALONE — **and it carries this line and NO CHECK BODY**, no step of the plan being built: the precedent is `BK`, `BM`, `BW`, `BZ`, `CB`, `CC`, `CD`, `CF` and `CK`, each a letter whose body arrived after its claim. **The next one takes `CM`.** ✅ **The forty-first is the entry the fortieth predicted**: `prd/102` q7 names `CK`, `CK` was gone, and the letter was re-read off this trail immediately before q7 was put rather than carried out of the PRD — **the rule the fortieth entry states earned its keep within hours of being written.** ⚠️ **`build_plan.md`'s `### Letter for the next check written` HEADING WAS FOUND ONE BEHIND, still reading `CK` after the fortieth entry spent it** — plan 101's sign-off advanced the "One PRD per sitting" bullet, which declares itself the letter line, and not that heading, so **two records of one letter had drifted apart**; both were advanced to `CM` in the same edit that spent `CL`, and this trail stays the authority both of them paraphrase. It is the same failure as 2026-12-02, when that heading still read `BQ` after plan 54 step 3 had taken it. ⚠️ **This letter covers TWO halves under `prd/102` q3 (a)** — the standalone ONA landing via "Check for new shows" **and an Edge Function deploy**, the `BR` precedent of one folded check for more than one subject — and **that deploy ships plan 99's measured backlog with it**, which belongs in the body when it is written rather than being discovered on the day. ⚠️ **A concurrent session held the tree throughout**, mid-way through plan 101: it committed `097f730` between two reads of `build_plan.md` — **rewriting that file's banner from a state predating `52a57ff` and so dropping this sitting's own earlier edit to it** — and left `src/components/PosterTile.tsx` modified and `src/components/WebPosterCard.tsx` untracked. **Neither this file nor `build_plan.md` was among its uncommitted files when they were written**, which is the only reason both were safe; `git log` showed the commit, but only the read of the TREE showed the rest.

**Cleared, all 34:** 1–15, 19–37. **16, 17 and 18 were dropped from the gate on 2026-11-14** (the user will not create a second MAL account, and neither will a session), which is why 34 of 34 is the whole gate rather than 37. *(Rewritten 2026-11-12: the per-line
"Done" list moved out, since `build_plan.md` records each clearance with its date and its findings.
This file is now only what is left and how to run it.)*

**Two PRDs this file used to cite by path were deleted 2026-11-23**, each plan having cleared its
last check. Their q and step numbers are cited below as `plan 48` and `plan 43`, and they resolve
with `git show 6e2c568:prd/34-one-mark-six-roundnesses.md` and
`git show 51a2384:prd/29-back-where-you-were.md` — each PRD's final revision. **`prd/25` went the
same way on 2026-11-23**, its plan 39 having closed: its criteria are cited below as `plan 39`'s and
resolve with `git show 0475847:prd/25-even-gutters.md`.

---

# How to check, from now on

**Four rules, and the first two are new.**

**1. Claude does not start the emulator, Metro, or a native build on its own.** Ever, under any
phrasing of "go ahead" that is not about that specific thing. If a check needs a device, Claude says
so and waits. You start it:

```bash
emulator -avd Samsung_Galaxy_S21     # the only working AVD
npx expo run:android                 # or: npx expo start --dev-client
```

`Medium_Phone_API_36.1` is ARM and refuses to start; `Medium_S21`'s `config.ini` is unreadable.

> **State at the end of the 2026-11-14 sitting — verify it, do not assume it.** The emulator
> (`Samsung_Galaxy_S21`) is **no longer signed in to MyAnimeList**: check F’s last clause required a
> fresh install, so `adb shell pm clear com.amith.animetracker` wiped it and the device is now a
> **guest**. Restoring the MAL-linked account needs **your MAL password typed on the device** — a
> session cannot do it. Metro was last up as `expo start --web` on **`192.168.1.204:8081`** (and
> never pipe `expo start` into `head`: the closed pipe SIGPIPEs it, which killed it twice here). If both are still true, rule 1 is
> satisfied without starting anything — `adb devices` and `netstat -ano | grep ":8081"` answer it in
> two commands. If they are not, rule 1 applies again in full and you ask.
> Two other facts from that sitting that cost time to learn: **TalkBack is not installed on this
> AVD** (so check H cannot run here at all), and **`adb shell input tap` often needs a second tap
> plus `adb shell sleep` after a navigation** — the first tap frequently lands before the screen has
> settled, which silently reads as "the control did nothing".

**2. Never relaunch the app from the launcher icon.** That silently loads whatever bundle is
embedded in the APK — on 2026-11-10 it was three months old and cost an hour. Relaunch with the dev
URL pinned:

```bash
adb shell am start -a android.intent.action.VIEW \
  -d "animetracker://expo-development-client/?url=http%3A%2F%2F192.168.1.204%3A8081"
```

**3. Web checks run against a local dev server, never the deployed site.** `origin/master` is **81
commits behind** your working tree and last moved **2026-11-15** (measured 2026-11-23 — this
paragraph read "three weeks and 117 commits" and the four-things table said 145 since 2026-10-16,
both stale), so the live site fails most of these for the wrong reason — and sometimes cannot fail
them at all, because the screen does not exist in that build. Check 35 is the one line that is
*supposed* to run there; `app/reset-password.tsx` does exist in the pushed build, which is why it
could pass without a push.
Check **before** starting one, since one may already be up:

```bash
netstat -ano | grep ":8081"     # already listening? use it, don't start a second
npx expo start --web            # -> http://localhost:8081
```

**4. A layout claim is settled with measured bounds, not with eyes.** Two tools, and both print
numbers:

```bash
# Web — Playwright, added 2026-11-12. Writes a PNG and prints each label's box
# plus its nearest clipping ancestor, so "is it cut?" has an arithmetic answer.
node scripts/capture/shot.mjs --url http://localhost:8081 \
  --size 880x600 --guest --measure "Library,Discover,For you" --out shot.png

# Native — the view hierarchy, which is what check 11 was settled with.
MSYS_NO_PATHCONV=1 adb shell uiautomator dump /sdcard/ui.xml
MSYS_NO_PATHCONV=1 adb exec-out cat /sdcard/ui.xml > ui.xml
```

Two things worth knowing about `shot.mjs`: a fresh browser profile lands on the **privacy notice**,
not the login screen, so `--guest` clicks through both gates; and the bottom tab bar only exists
**below 900px wide** (`WEB_WIDE_BREAKPOINT`) — at or above it the sidebar replaces it.

**How to report:** say the number and "pass", or describe what you saw. Screenshots welcome —
Claude reads them. **There is no stored baseline to compare against any more**: the October
`.design-review/capture/` set was deleted 2026-11-27 at the user's instruction, and it was only ever
390x844 and 1440x900, which is the gap `scripts/capture/shot.mjs` exists to close. Take a fresh
frame with that script when a comparison is wanted. **If a check
has several parts, say which parts you ran.** Three lines have been recorded as part-done rather
than ticked, and that is the system working.

---

# What is left — **the list is the body of this file, and this heading does not name it**

**A fourteen-letter run stood here and is deleted rather than regenerated** (2026-12-24, `prd/92`
q2 (a)). It was frozen at 2026-11-27 and read as current for the 27 days after, because nothing in
this repo would have kept it current — the same reason the count in `build_plan.md`'s open-check
block was abandoned before it. **Scroll; do not trust a heading.** (`AY`, the one pass that
parenthetical recorded, is where every other pass is: in `build_plan.md`, on plan 66's heading.)

⚠️ **`CJ` HAS AN ORDERING TRAP: its "before" must be read BEFORE you rebuild.** (plan 97, 2026-12-27)
Plan 97 moved five pieces of the Library screen into files of their own, and the change is only in the
repo — your installed app is the only place the old arrangement still runs. It is a **walk, not a
verdict**: the plan intended no behaviour change at all, so anything you notice is the finding. The
same trap `AS` carries, a few paragraphs down.

**`BB`** (plan 62, 2026-11-27) — **one migration push, and it is the SAME push `AX` already asks you for**, now carrying a third file. Read `AX` first; the two are one action and one report.

**`BA`** (plan 53 step 2a, 2026-11-27) — **a read of two documents and nothing else**, and the only check here where nothing about the app changed at all. It is the cheapest thing on this list.

**`AZ`** (plan 61 steps 4+5, 2026-11-26) — three Edge Function deploys and then ordinary use of Discover and "For you". **It and `AX` are the same plan and can go in one sitting**, in either order.

**`AX`** (plan 61 step 1, 2026-11-26) — a migration to push, and **it asks you to decide *when*** rather than only to report what happened. Read it before pushing anything.

**`AW`** (plan 65, 2026-11-26) — **five idle minutes with a browser network panel open**, and it is the only check here that needs your dev server. It asks you to watch for requests that should no longer happen.

**`AV` and `AU`** (plan 66, 2026-11-26) **and they are one sitting**: both are the same button, and `AV`’s first press *is* `AU`. Do them together, in that order, and read `AV` before you deploy anything.

**`AU`** (plan 66 step 2, 2026-11-26) — a deploy and one button press, and it is the only check here that **asks you to confirm nothing changed**. Read its last paragraph: the check it replaces needed the SQL editor, so there is a question in it for you.

**`AT`** (plan 69, 2026-11-26) — two taps and a reload on Series Detail, and it is
the one check here where **the test is the stronger evidence**: the defect is near-invisible,
because Paper animates the dialog in over the stale frame. Watch the moment it opens.

⚠️ **`AS` HAS AN ORDERING TRAP: its "before" must be read BEFORE you rebuild.**
Plan 45 changed how "For you" ranks, and the change is only in the repo — your installed app is the
only place the old ranking still exists. Read the before off it first; once you rebuild, that
comparison is gone for good.

**`AR`** (plan 41 step 2, 2026-11-26) — and it is **the same page and the same two
browser widths as `AQ`**, so do the two in one sitting: open the share link once and read it for
both. `AR` asks whether the row is now legible; `AQ` asks whether it says its progress once.

**`AQ`** (plan 44 step 2, 2026-11-25) — a published share page in two browser widths,
three things to look at, no deploy and no dashboard. It is the only one of the four that checks a
change made in this sitting.

**`AP` is next and it is the one gating the most work**, because the whole of plan 42 is waiting
on it — and it is a **measurement**, not a verdict: you read four things off the screen and tell me
what they say. Nothing is written, no code changed, and I cannot run it (no MAL credential on this
machine, and guardrail #3 forbids reading MAL's pages for data).

**`AM` PASSED 2026-11-25, the day it was written** — plan 40 step 2's migration applied, 23 on both
sides with no drift, **with its stated shortfall standing**: the three SQL-editor statements
`prd/26` signed off could not be run, so the containment constraint is verified as *declared* and
never as *refusing*. **`AN` AND `AO` PASSED the same day too** — all three of plan 40's
checks in one sitting, so **PLAN 40 IS CLOSED**: the chips hold two reasons, and the taste card went
stale exactly once and then named both. **`AI` and `AL` are what is left**, both plan 64's and both
older than everything above. All of plan 40's three are ticked under "Not part of the gate" below.

**Everything that is not a live check is done, 2026-11-25.** `AG` passed (plan 63 closed), and so
did **all three unlettered reading checks** — the provenance pointers, the citations with no pointer
at all, and the eight compressed plans. **`AI`, plan 64 step 2's, is the only open check in this
file** that needs a deploy and the dashboard — and **`AL`, plan 64 step 3's, was written
2026-11-25 and is a read of `SPECS.md` §6, needing nothing at all.** Plan 64 is now built entire.

**The three reading checks' own wording is kept below** rather than deleted, because each records a
measurement worth not re-deriving: the pointer sweep returned **twelve** `OK` (not the seven it
predicted — the pinned count is gone), the bare-citation sweep returned `done` with its mutation
re-run at **28**, and the compression was confirmed lossless.

**Plan 63's first two steps are built and BOTH their checks PASSED 2026-11-24** — `AD` and `AE`,
ticked under "Not part of the gate" below. **AD's pass is the one that matters**: the monthly sync
performed its only write for the first time, and the `NEW` badge was drawn from real data for the
first time. **Step 3 — the migration — is unblocked**, and its own check carries a measurement
that can contradict the plan (`validate constraint` audits every row in the live table against the
premise plan 63 rests on).

**All four of plan 63's steps are built and all four checks are reported — `AG`, step 4's, PASSED
2026-11-25, so nothing in plan 63 is open.** It needed no device, no server and no SQL: three short
reads, with its pass condition being the user agreeing that a document is now honest. **`AF` passed on measurement 1** — the `db push` landed, so
`validate constraint` succeeded and plan 63's premise holds — **and its measurement 2 was NOT RUN**,
so no refusal was ever observed behaviourally. That is written into AF as a shortfall rather than
smoothed over.

**`AH` PASSED 2026-11-24, the day it was written — plan 64 step 1, which unblocked step 2.**
**Step 2 is now built, and its check `AI` is the whole plan in one observation:** with
`MAL_CLIENT_ID` set to an invalid value in the dashboard, the button must say MyAnimeList isn't
accepting requests instead of "No new seasons found". It is the one check in this file that asks you
to break something on purpose, so it ends by putting it back. The monthly sync used to report a MyAnimeList
outage, a rate limit and a revoked client id as **"No new seasons found"**; step 1 teaches it to tell
those apart, count them and log them, while deliberately changing **nothing** a user sees. So `AH`
is a deploy and one press of "Check for new seasons", and it passes if the message is exactly what it
has always said. **It has to be run before step 2 is deployed** — step 2 is what changes the
sentence, and after that there is nothing left to compare against.

**Every other lettered check is passed — the eighteen below plus plan 63's AD and AE.** The
eighteen, **all run and reported in one sitting** — the three gate lines (13, 14, 35) and the fifteen outside it (A, H, I, K, L, M,
N, Q, R, S, T, U, X, Y, AA). They were ticked here and in `build_plan.md` on the user's report,
2026-11-23 — **a record of what happened then, not of what to do now: `build_plan.md` still had a
tickable gate on that date, and it was compressed away four days later.** A pass is recorded here
alone (2026-12-24, `prd/92` q1 (a)). **The three reading checks below were never lettered and are untouched by that.**

**Both are unlettered, and neither needs a device, a server or a library. The first:**
The eight closed plans (38, 39, 43, 46, 48, 52, 58, 68) were compressed to one entry each the same
day — 1,091 lines of plan section out of `build_plan.md`, plus the 30 lines of "What is still owed"
those plans had already paid off. **Open `build_plan.md` at "The finished plans — one line each" and
read the eight new entries. One screen.** Then say whether anything you would have wanted is gone.
**It fails on something specific, not on a feeling:** a decision you still need that now exists
nowhere, or a `git show` line inside one of those eight entries that does not resolve when you run
it. The four decisions kept on purpose are plan 38's "Clear all" also resetting the genre mode,
plan 46's `favicon.png` instruction for the day plan 47 step 5 is ticked, plan 52's three
`findUserIdByEmail` constraints (via `prd/38`, which is kept), and plan 58's write-reporting census.
**Deliberately not in those entries, so it is not read as a loss:** the four source-text-test rules
and the two question-ordering rules moved up to `build_plan.md`'s "Standing lessons", because eight
PRDs cite them by plan number. **It is unlettered on purpose** — `AB` is plan 70's and `AC` plan
71's, so a letter here would have been the third sitting to claim one.

**The second is the same shape and needs nobody but you for one paragraph of it.** Twenty
`git show` provenance pointers across nineteen files did not resolve — they are the lines that keep a
deleted PRD readable — and they were repaired 2026-11-23. **Run this from the repo root. It must
print `OK` on every line and `BROKEN` on none:**

```bash
git ls-files -z | xargs -0 grep -hoE 'git show [0-9a-f]{7,40}:[A-Za-z0-9_./-]+' \
  | sed 's/^git show //' | sort -u \
  | while read -r p; do
      git cat-file -e "$p" 2>/dev/null && echo "OK     $p" || echo "BROKEN $p"
    done
```

**Every line `OK`, no `BROKEN` — whatever the count.** *(It read "seven distinct pointers, seven
`OK`" until 2026-11-25, when the run returned **twelve**: five pointers have been written since the
check, including plan 63 step 4's `c7f3f4d:build_plan.md` and `d7f4397:prd/53-…`. A pinned count
goes stale every time a PRD is deleted and turns a passing check into a false alarm — the condition
is the absence of `BROKEN`, not a number.)* **Then the half a command cannot do:** open
`src/domain/genreSearch.ts` and `public/robots.txt` and read the comment at the top of each. Each
names a PRD path you can actually run — `prd/22-genre-dialog.md`, `prd/2-public-share.md` — where
before one said `plan 38` and the other named a commit that does not contain the file.

**Failure is specific:** any `BROKEN` line, or a comment whose pointer ends `… <sha>:plan 21` or
`… <sha>:plan 38`, which is a plan number sitting where a filename belongs and resolves to nothing.
(Written that way on purpose: a quoted example carrying the real `git show` prefix would be found by
the command above and reported as a `BROKEN` line, which is how this check failed its own first run.)
**Worth knowing while you look, because it is why this check exists:** thirteen of the twenty were
*created* by the three commits that deleted those PRDs — re-pointing a citation is a blanket text
substitution, and it rewrote the pointer that was meant to survive it — and the other seven named
the commit that **deleted** `prd/2-public-share.md` instead of the last one that still held it, so
they had never resolved from the day they were written. **Nothing but comments, `CHECKS.md` and
`build_plan.md` changed: `npx tsc --noEmit` is silent and all 1,242 tests in 87 suites pass.**

**The third is the other half of the second, and the shorter of the two.** A pointer that is
*missing* is invisible to the command above — it proves every pointer that exists resolves and says
nothing about a citation that offers none. Twelve such citations named a deleted PRD as though it
were a file you could open, across five PRDs, and five of them were the MAL OAuth allowlist. **Run
this from the repo root:**

```bash
git ls-files -z | xargs -0 grep -nE 'prd/[0-9]+-[a-z0-9-]+\.md' \
  | awk '{ n = index($0, ":"); rest = substr($0, n+1); m = index(rest, ":");
           loc = substr($0, 1, n) substr(rest, 1, m-1); body = substr(rest, m+1);
           gsub(/git show [0-9a-f]+:prd\/[0-9]+-[a-z0-9-]+\.md/, "", body);
           while (match(body, /prd\/[0-9]+-[a-z0-9-]+\.md/)) {
             print loc " " substr(body, RSTART, RLENGTH);
             body = substr(body, RSTART + RLENGTH) } }' \
  | sort -u | while read -r loc f; do
      [ -f "$f" ] && continue
      case "$loc" in build_plan.md:*|CHECKS.md:*) continue ;; esac
      echo "BARE $loc -> $f"
    done; echo done
```

It must print `done` and nothing else. **The `awk` is there because the obvious version of this is
wrong and was caught being wrong:** `grep -o` prints the match without the line, so the step that
strips `git show <sha>:` never fires and every working pointer gets reported as a bare citation —
44 false positives on the first run. The line has to survive to the strip. **Mutation-checked, so
the `done` means something:** with the skip-list line removed the same pipeline prints **28** hits,
all of them the narrated mentions in the two documents, so it is the skip list suppressing them and
not a regex that matches nothing.

**Those two files are skipped on purpose and that is the part to agree or disagree with**, because
it is the one judgement in this check: `build_plan.md` and `CHECKS.md` *narrate* deletions — the
round history names `prd/34` as the document that was in flight at the time, and the check above
names `prd/2-public-share.md` as a worked example of the defect. Those are prose about a document,
not a path a reader would follow. **A pointer belongs wherever the citation is a standing record:
a source comment, or a "finished plans" entry.** Every one of those now has one.

**Then the part that is a reading, not a command.** Open
`supabase/functions/_shared/oauthOrigin.ts` and `supabase/migrations/20261014000000_oauth_return_origin.sql`.
Both now say **plan 8** and carry `git show dcb6998:prd/4-dev-oauth-origin.md`. **They said
different things before:** the migration and `__tests__/oauthOrigin.test.ts` said *plan 7*,
`oauthOrigin.ts` and gate line 31 said *plan 8*, and the two Edge Functions named no plan at all.
The record is plan 8 — `d65eada` built it calling it "Plan 7's only step" and `03a7ee1` closed it as
plan 8, so **the plan was renumbered and every citation written before that is wrong**. Each site
now notes the renumber, because following the pointer into `git log` lands you on a commit that says
7. **Failure is any `BARE` line, a site that still says plan 7, or the skip-list judgement above
being one you disagree with** — say so and the two documents get pointers too.

**Three of them are ticked with less behind them than the rest, written down here rather than left
to be discovered.** The user made that call with the shortfall in front of them:

- **I and K asked for numbers, not a verdict, and the numbers were not captured.** I wanted both
  `[plan36 probe]` lines; K wanted `[plan37 probe]`'s
  `sources/entrySeeds/rootIds/unionIds/pooled` and `rows=…/60 grouped=…`. **K was the only check
  in this file that decided whether code gets written** — plan 37 step 3 ships if `unionIds`
  meaningfully beats `rootIds` and closes if they are level — so with no numbers, **plan 37 step 3
  is closed as abandoned** rather than left waiting on a measurement that no longer exists. Re-run
  the probe if that is ever worth re-opening.
- **H's hearing clause never ran on hardware that could run it.** `Samsung_Galaxy_S21` has no Play
  Store, so TalkBack cannot be installed on it. The grid clause — *what there is to be read* —
  passed by script on 2026-11-14; the *hear it, and nothing visible moved* half is ticked without a
  device that could have proved it.

**What the empty gate unblocks:** plan 3's region move, which has been waiting on it since this file
was written. It does not change what a session told "continue" does — `build_plan.md`'s banner still
sends that to **plan 63 step 1**, the `mal-monthly-sync` deploy.

**One of the old four things is not spent, and nothing in this repo can read it back.** Check 19
deliberately set `GROQ_API_KEY` to `invalid` in the Supabase dashboard. If A and I were run against
a restored key, nothing is owed; if they were not, that secret is still `invalid` and the two model
functions will keep reporting the provider's error on their own line. The other three — push, a MAL
list holding an untracked show, a MAL password typed on a device — were what 35, 13 and 14 needed,
and those three are ticked.

**The push is still owed, and it is not a check.** 81 commits, `origin/master` last moved
2026-11-15, both measured 2026-11-23. Claude will not push unasked.


## The MyAnimeList group — all cleared, three dropped

**All ticked as of 2026-11-23.** Check 28 passed 2026-11-12, so the MAL flow itself was proven on
this build; 13 then got the thing it was actually waiting on — a MAL list holding a show this app
does not track — and 14 got a MAL password typed at a keyboard. Both are the user's report. **16, 17 and 18 are no longer here** — dropped from the gate
2026-11-14, since all three needed a fresh never-imported MAL account and none will be created.

- [x] **28. A clean native build. All four parts passed 2026-11-12.** The build half — `npm ci` (exit 0),
  `npx expo prebuild --clean` (exit 0, which is what deleted the stale bundle), and
  `npx expo run:android` (**BUILD SUCCESSFUL in 5m 18s**, APK installed, 1892 modules bundled, **no
  module failed to resolve**).
  Then the sign-in half: you signed in to MAL on the emulator and the round trip completed — MAL's
  login → the `animetracker://auth` redirect → a Supabase session on the device. The Library came
  back with all 77 series, Account reads "MyAnimeList is linked to this account", and the three
  MAL-gated menu actions are present again. Confirmed on disk too: the auth-token key is back and
  the query cache refilled to 123,190 bytes. **So plan 22g's three deletions are proven clean
  against the one flow they were ever near.**

- [x] **13. "Check for new shows".** Rows read `Season 1` / `Movie 1`; a tap in a row's right-edge
  padding ticks it; no row reads "· 0 episodes" beside an airing badge. **One Piece draws with no
  checkbox at all**, long titles truncate to one line, and **"Mark all" leaves One Piece alone**.
  **Fails if:** the count includes One Piece — it would be added watched with an empty arc list.
  **BLOCKED 2026-11-12, and not by a bug.** Run with MAL linked, so the screen did draw and did
  fetch for real (25/25 details) — and came back **"You're up to date — No new shows on your
  MyAnimeList."** Every clause here is about a row, and there are no rows. The empty state itself is
  correct. **This one needs a MAL list with an untracked show on it**, so it waits for one rather
  than for a fix — same shape as check 29's caveat.

- [x] **14. The onboarding screens at full width** — nothing clipped, no margin that was not there
  before. **Three of five passed 2026-11-12:** `login`, `privacy`, `account`.
  **Left: `import` and `new-shows`.** 2026-11-12 reached `new-shows` on the emulator, but only in
  its **empty** state (see check 13), which is not what this line is about — and this is a
  **full-width** check, so it belongs in a browser anyway. `import` stays unreachable on an account
  that has already imported: the library gate's `!hasImported` redirect (now
  `src/components/library/useLibraryGate.tsx`) routes it straight past.
  *(The line said "four screens" and there are five. Corrected 2026-11-12 to name them: a count
  cannot say which screen it is short of.)*

  **2026-11-13, one thing settled and one ruled out.** Both routes **are** reachable by URL on the
  web build (`/onboarding/import`, `/onboarding/new-shows`) — the library gate only
  decides where a *cold start* goes, it does not block the route — so this check does not need the
  router to cooperate, just a session with a MAL list. On a **guest** both render the error state
  cleanly: "Error while fetching your list: MyAnimeList is not linked to this account." with a
  **Retry**, which is guardrail #5 observed on two screens nobody had checked for it. But an error
  state is not what this line measures, so **14 still needs a MAL-linked session in a browser** —
  which the user’s own account is. That is the precise unblock condition: open those two URLs at
  full width while signed in to the MAL-linked account, not a fresh account and not the emulator.

**16, 17 and 18 — DROPPED 2026-11-14, not owed.** All three needed a **fresh MAL account, never
imported**, and none will be created. The region move no longer waits on them. What that leaves
unverified, and what still nets each one, is recorded under the same heading in
`build_plan.md`; the original wording of all three is in `git log`.


## Emulator, no MAL needed — *this section is now empty*

- [x] **15. Dark mode: Library → Series Detail → Discover → For you, in both appearances.**
  **PASSED 2026-11-12**, every clause settled with measured pixels rather than a look. In dark: the
  native header bar draws `#221C16` with `#F3EDE4` ink (no white slab); the Discover hero's
  brightest text-free pixel is **L=0.067** against cover art at **L=1.0000**, so it is nowhere near
  the brightest thing, and its search well is `#17130F` with the placeholder at **15.88:1**; the
  **"AT" mark is byte-identical** across appearances (0 of 7,744 interior pixels differ); the ladder
  reads three levels — page `#17130F` → card `#221C16` → dialog `#382E24`; and **there is no halo**,
  the cast measuring `#14100E` against a `#17130F` page, i.e. darker. The scrim is warm twice over
  (`#251C14` over the page, `#2B2218` over the tab bar). In light, exactly the three named pixels
  moved — header ink `#1F1A16`, segment `#E9EDF3`, scrim `#AAA297` — and a fourth is ruled out by
  construction: of the Paper slots `theme.ts` newly sets, only `secondaryContainer` has any consumer
  in this app. **`prd/10-the-second-register.md` is no longer held by this line** — see
  `build_plan.md`, which now records that line 13's clause holds it instead, and that this is worth
  a deliberate decision.

<details><summary>the original wording, for reference</summary>
  ```bash
  adb shell cmd uimode night yes      # then reload Metro
  adb shell cmd uimode night no       # to switch back
  ```
  **In dark:** the **native header bar is themed** (no white bar over the dark page); the Discover
  hero is **not the brightest thing on screen** and its search field is legible; an open dialog's
  scrim is **warm, not violet-grey**; depth reads as **three levels** — page, then a card, then a
  dialog — with **no lighter halo** around any card.
  **Then switch to light:** nothing may have changed **except three known pixels** — the header's
  text ink, For you's selected segment, and a dialog's scrim.
  **Fails if:** you find any *other* light-mode change. That is a failed step, not a tweak.
  **Worth knowing:** `prebuild` warns that `app.json`'s `userInterfaceStyle: automatic` wants
  `expo-system-ui`, which has never been a dependency here. Not a regression — the generated theme
  parent is `Theme.AppCompat.DayNight.NoActionBar` and follows system night mode on its own.
  **This was the line holding `prd/10-the-second-register.md` open.**
</details>

## Browser only — *this section is now empty too*

- [x] **29. "Mark all" is one transaction.** **Part-done 2026-11-12 — all three failure modes are
  now ruled out on paper, so only the click-through is left.** The remote has all 21 migrations with
  no drift (`mark_entries_watched` is live, so **the missing-function error is unreachable**); the
  count you are shown is the *server's* row count, not the client's list; and
  `fullyWatchedArcKeys` fills **all 12** One Piece arcs inside the same call.
  **What to do:** Series Detail → **Mark all** on a part-way show with at least one film. Then
  reconcile → **Watched everything** on another. Each reports a count matching what was outstanding
  and leaves every row ticked. Then the same on **One Piece** — open it afterwards and **every arc
  checkbox must be ticked**, not just the entry.
  **PASSED 2026-11-12 on the emulator**, every count derived on paper before the tap and matched
  exactly: Seven Deadly Sins via Series Detail → Mark all reported **3** (1 season + 2 movies
  outstanding); Is It Wrong via reconcile → Watched everything reported **5** (4 + 1); One Piece
  reported **23** (1 + 22) and came back with **all twelve arcs individually ticked**, checked after
  reopening the screen. The Library header tracked each one to the unit — 121/210 → 122 → 126 → 127
  seasons, 100/176 → 102 → 103 → 125 movies — and the unfinished count fell 20 → 18. No
  missing-function error. *(One Piece still reads "Currently watching" in the Library afterwards:
  that is its manual status winning over derivation, which is correct, not a stale label.)*
  **Earlier caveat withdrawn — the queue was NOT drained.** The Library banner reads **"20 shows
  look unfinished"** and `/reconcile` lists real rows: Pokémon (10/12 seasons, 25/43 movies), My
  Hero Academia (1/8, 0/5), The Seven Deadly Sins (6/7, 0/2), Is It Wrong to Try to Pick Up Girls in
  a Dungeon? (3/7, 0/1). **Both halves of this check are runnable**, and "Watched everything" has
  plenty to act on.

- [x] **19. The model’s error path. PASSED — second half 2026-11-12, first half 2026-11-13.**
  The key-swap half: with `GROQ_API_KEY=invalid` and both model functions redeployed, **“For you”
  showed “The model provider refused the request (401).”** — the function’s own sentence carrying
  the provider’s status, not a generic error. It reaches the screen because both functions return
  **502** for a provider refusal and `isUserFacingEdgeStatus` (`src/repositories/errorMessage.ts`)
  passes every 4xx/5xx but 500 through verbatim. The stored profile stayed drawn above it, which is
  the degrade path working rather than a stale card. **Worth carrying forward:** *unsetting* the key
  is a different path with a different sentence and no status (“no model key is configured”, 503),
  so this line has to be run with a **bad** key, never a missing one.
  The second half, 2026-11-12: no user-facing text says “deterministic ranking” (every hit is a
  comment), and the “Describe your taste above” notice is gone — `null` in source, and a guest
  account shows the taste card explaining the state with nothing repeating it underneath.

## Deployed site — cleared 2026-11-23

- [x] **35. The whole password reset, end to end.** On the **deployed** web app: "Forgot your
  password?" → follow the email link → set a new password → **log in with it on the phone**. Then
  three failure paths: **open the same link twice** (reads as "ask for a new one", button reaches
  the account screen); **edit one character of the token** (same dead-link screen, never white); and
  confirm you are **signed out** afterwards.
  **Fails if:** a white screen, a link landing on the login gate, a password that does not take, or
  a session left signed in.
  **PASSED 2026-11-23, user-reported.** It ran on the deployed site without a push first, which is
  possible because `app/reset-password.tsx` is already in `origin/master` — verified 2026-11-23,
  against this line's old claim that the deploy was 117 commits behind and the route therefore
  absent. One web target for every platform is plan 21 D2's whole claim, and this is the only line
  that tests it.
  **DONE 2026-11-23: 35 was ticked and plan 21's PRD is deleted** — and the same
  edit re-pointed the citation this line said was `CLAUDE.md` §1's. It is **`SPECS.md` §1's**:
  §1 moved to that file on 2026-11-08, and this line was not updated with it.

## Last, and treat it as a stop — now cleared

- [x] **37. The cache paints and never crosses accounts. PASSED — native 2026-11-12, web 2026-11-13.**
  **The web half was driven and measured by script** (`scripts/capture/check37-seed.mjs` +
  `check37-stage2.mjs`), on **guest accounts the script created** rather than your MAL-linked one —
  a guest is a real `auth.uid()` on the identical code path. Your own account settled two clauses
  directly: its blob held **exactly the two allowlisted keys** and nothing else.
  **Phase one, both widths:** the Library's text was on screen at **1442ms** (wide) / **1450ms**
  (narrow) after only ~400–480ms of empty body, while `series`/`series_entries` were not even issued
  until **60.4s** (the `PERIODIC_MS` backstop) and answered at **66.8s** — i.e. it **painted ~65s
  before the network answered, then refreshed**. Two things worth carrying forward: the brief
  spinner is the **MAL-link gate** (`useMalLinkStatus`, now read by
  `src/components/library/useLibraryGate.tsx`; not on the allowlist, one round trip per cold
  start), and **a run that watches less than 60s will wrongly report "never refreshes"**, because
  `staleTime: Infinity` means nothing refetches on mount.
  **Phase two, both widths:** guest #1 (6 shows + a live share link) → guest exit → guest #2, text
  sampled every 40ms and a frame every 300ms. **33 / 32 samples held the first account's titles,
  every one before leaving the Library; 0 afterwards**, through sign-out and all 410 samples of the
  second sign-in. Blob after sign-out **85 bytes, `keys=[]`** (the native figure exactly), and guest
  #2's share dialog opened on **"Share your list?"** with nothing to copy.
  **One finding, not a failure:** `shared_libraries` is fetched on *every* Library load, because
  `ShareListDialog` stays mounted and `useShareLink()` is not gated on `visible`. Nothing is
  persisted, so no leak — just a wasted round trip per load.

<details><summary>the native halves, 2026-11-12</summary>

  **BOTH NATIVE HALVES PASSED 2026-11-12.** On the emulator, part one: the **first frame
  the app paints is the fully populated Library**, 77 series with cover art, **no spinner before
  it** — and it genuinely came from disk, AsyncStorage holding `animetracker-query-cache` at
  **123,194 bytes** with **exactly the two allowlisted queries** in it, `['library', <uid>]` and its
  `meta`. No share link, no taste profile, no For-you list. Part two: signing out **emptied the blob
  to 85 bytes** (`"queries":[]`) and removed the auth-token key outright; no frame of the sign-out
  or of signing in as a guest showed any cover art; the guest Library drew **All (0)** / "Nothing
  here yet"; and **the share dialog fetched**, opening on the "Share your list?" creation prompt
  with no link and nothing to copy. **No flash, at any moment.**

  **The original wording, for reference:**

  **Part one:** sign in, let the Library paint, then **force-close and reopen** — the Library is on
  screen **immediately** and refreshes underneath, no spinner first. Reload the web app with the
  network throttled — content first.
  **Part two, the one that matters:** **sign out and sign in as a different account** (a guest will
  do), watching the whole way in. **No trace of the first account's library or share link, at any
  moment.** Open the share dialog on the second account — it must *fetch*, not show something
  already there. Both widths.
  **If you see any flash of the first account's data — stop everything and say so.** That is the one
  failure on this list that means reverting code, not fixing it.
</details>

---

# Not part of the gate, but still owed

These do not block the region move. Clear them whenever. **They are listed in reverse order of when they
were written, and the date in each entry is the authority for that — no sentence here asserts which
one came last** (2026-12-24, `prd/93` q1 (a) and q5 (a)): ten sentences in this file did assert it and
named eight different answers, so the form is gone and the dates stay. **This sentence is deliberately
worded to avoid the form it is retiring**, rather than earning an exemption from the rule it states. **Where two must be run in a given order, the entry says so** —
`AV` before `AU`, `BD` before `BE`, `BP` before `BQ` — and that ordering is not the same thing as
which was written last. **`BU`**
(2026-12-02, plan 51 step 3): two commands, two reads, and a fourth clause that needs the Supabase
SQL editor and may not be runnable — say so if it is not.** Then **`BT`
(2026-12-02, plan 50 step 4, which finished that plan): five short comments to read and one command,
no device and no browser. It is the only check in `prd/36` that no test could stand in for.** Then
**`BS` (2026-12-02, plan 50 step 3): two commands at the repo root and one piece of reading. Its
second clause asks you to break a file on purpose and put it back, because that is the only way to
know the new test bites.** Then **`BO`
(2026-12-02, plan 78): a browser, DevTools, and a dev server started with `--clear`. Its first
clause is what gates that plan's code; its second may be unrunnable on your own library, which
the line says up front.** Then **`BR`
(2026-12-02), which is ONE check standing in for plan 47 step 5 AND plan 57 step 5: an
uninstall, one `npx expo run:android`, and three looks at this app's icon. It is the only
thing either of those plans is still waiting on, and clause 2 looks at a surface nobody has
seen since the RN rewrite.** Then **plan 54's pair,
`BP` then `BQ` (both 2026-11-30, and in that order: `BP` is two commands at the repo root, `BQ` is
one menu item on your own library). `BQ` is the one worth doing out of turn — it is not really a
check, it is the measurement `prd/40` has been waiting six rounds of asking for, and what it prints
decides whether the rest of plan 54 is worth building at all.** — **plan 59's code is COMPLETE as of
2026-11-29 (its step 5 turned out to be already built by plans 71 and 57, so it was closed rather
than rebuilt — no check, nothing changed), which means these three are all that plan is waiting
on.** **Plan 59's `BG`,
`BI` and `BJ` (2026-11-29), and they are ONE sitting in that order: the same build, the same
device, your network off. `BG`'s "before" is the bug itself — a screen that spins forever — `BI` is
the opposite, a screen that must stay quiet, and `BJ` is the one where a sentence finally appears.
`BF`, step 1's one command, PASSED the same day it was written.**
Then **plan 60's `BC`,
`BD` and `BE` (2026-11-29). `BC` PASSED the same day, so the two left are `BD` (one Edge
Function deploy, then four looks at Discover) and `BE` (two curls, which mean nothing until
`BD`'s deploy has happened) — in that order, one sitting** — then **the two with low letters,
both reserved on 2026-11-23: `AB` (plan 70, 2026-11-26 — a browser and DevTools, no code to touch,
and "nothing changed on screen" is one of its clauses) and `AC` (plan 71, 2026-11-26 — the one check
here that asks you to add a line of code and then undo it)**, **`AZ` (plan 61 steps 4+5, 2026-11-26: three Edge Function deploys, then
ordinary use of Discover and For you — one sitting with `AX`, either order)**, then **`AX` (plan 61 step 1,
2026-11-26: a migration to push, and it asks you to decide WHEN — read it first)**, then **`AW` (plan 65, 2026-11-26: five idle
minutes with a network panel open, and it needs your dev server — ask me to start it or start it
yourself)**, then **`AV` and `AU` (plan 66, 2026-11-26: the
same button, one sitting — `AV` edits a constant, deploys, presses, and puts it back; `AU` is its
first press, and has a question for you in its last paragraph)**, **`AT` is next (plan 69,
2026-11-26: two taps and a reload, and the test is the stronger evidence)**, **`AS` is plan 45's
(2026-11-26) and its "before" must be read BEFORE you rebuild**, **`AR` is plan 41 step 2's (2026-11-26,
2026-11-26: the share row's type scale) and it reads the SAME page as `AQ`, so do both in one
sitting**, **`AQ` is plan 44 step 2's (2026-11-25,
2026-11-25: the share row's doubled figures, a browser at two widths)**, **`AP` is the one gating
the most real work (plan 42 step 2, 2026-11-25: read four things off the screen, no code)**; plan
40's three (`AM`, `AN`, `AO`) were all written AND passed on 2026-11-25, so after `AP` the oldest
open one is `AL`** (plan 64 step 3,
2026-11-25, a read), and `AI` is the other open one (plan 64 step 2,
2026-11-24: the invalid-secret observation). `AG` passed 2026-11-25 and this line said it was still
open until then**; everything after them is older. `AD`, `AE` and `AF` were all reported 2026-11-24,
**AF with half of it not run.** **Q and R each verify a real fix** — Q's second clause shows you a label this app has never drawn in its life, and R is
the blank Catch-up tab you sent the screenshot of. **O and P both
ran 2026-11-15**: O passed by failing, which is the best thing a check can do, and P named the cause
in thirty seconds. **I is the one that matters** —
it is all that stands between plan 36 and being closed. **L and M are both the genre dialog on your
own library** and are worth doing in one sitting, since they are the same dialog; **N is a browser
window and your eyes**, and needs no library of any particular shape. **B and C were cleared 2026-11-13, D, E and G on
2026-11-12**, and two of those five found something: B found that the client had never written
`api_cache` at all (fixed the same day), and D found two real contradictions between the docs.
**Three of the five needed nobody at the keyboard** — B and C were run by Claude, which is the
reason to read each of these for what it actually needs before assuming it needs you.

- [x] **BM. PASSED 2026-12-16, the day it was written — both clauses, and no flicker.**
  ~~Plan 76 — does the app tell the right people their MyAnimeList link died, and say
  nothing to everyone else?~~ Written 2026-12-16, when plan 76 was signed off and its steps 1-3
  landed. The letter was claimed by `prd/62` on 2026-11-29 and carried a trail line until today —
  the precedent `BW`, `BZ`, `CB`, `CC` and `CD` each set. **No migration and no function deploy:
  every line of this is client code.**

  **What the user reported: both clauses pass, and no flicker.** So the guest and the
  never-linked account see nothing on the Library and still read "Link MyAnimeList" on Account;
  the live-linked account sees nothing and keeps all three MyAnimeList actions in the ⋯ menu.
  **The flicker clause is the one that was not merely a re-run of the status quo** — it is the only
  part of this check that could have gone red, because row 6 (no link, stamp not yet back) is
  exactly the state a cold start passes through, and it is the state the predicate was shaped to
  stay silent in. It stayed silent. **So the negative half is now established on a device, which
  is the whole of what two negative clauses can establish.**

  **What the plan fixed.** When MyAnimeList refuses a refresh token, the server deletes the whole
  link row — correctly, because a row that looks linked and cannot be used is worse than none. But
  the monthly "new seasons" sweep draws its work list from that same table, so the account quietly
  stopped being swept, and nothing anywhere said so. MAL's refresh tokens last a month, so this is
  what happens to any account left alone for a month. There is now a notice on the Library, and the
  Account screen stops telling such an account to "link MyAnimeList to import your list" as though
  it had never had one.

  **⚠️ READ THIS FIRST, BECAUSE IT CHANGES WHAT THE CHECK IS.** The two clauses below are both
  **negative** — they ask you to confirm that the notice does *not* appear. **The case where it
  *does* appear cannot be produced on your machine**, and that is a known, stated limit rather
  than something that went wrong. Getting into that state means deleting a MyAnimeList link row,
  and there are only two routes to one: the Supabase SQL editor, which you cannot run and which
  already has checks `T`, `U` and `Y` stuck for the same reason, or waiting a month for a real
  token to expire. **So do not go looking for the notice — not seeing it is the whole of the pass.**

  **Clause 1 — a guest, or any account that never linked MyAnimeList.** Sign in as a guest (or with
  an email account that has never linked MAL) and open the **Library**. **Expected: no mention of
  MyAnimeList having stopped working anywhere on the screen.** Then open **Account** from the ⋯
  menu: it should offer **"Link MyAnimeList"** with the sentence about importing your list, exactly
  as it always has. **This is the clause that matters most** — a false positive here would tell
  every non-MAL user in the app that a link they never made had broken.

  **Clause 2 — your own MAL-linked account.** Sign in with it and open the **Library**.
  **Expected: no notice, and all three MyAnimeList actions still in the ⋯ menu.** On **Account** it
  should still read "MyAnimeList is linked to this account."

  **Failure looks like** a banner reading "Your MyAnimeList link has stopped working." on either
  account, an Account screen offering **"Link again"** instead of "Link MyAnimeList" to the guest,
  or — the quieter failure — the banner flickering onto the Library for a moment during a cold
  start before vanishing. **Tell me about a flicker even though it clears**: it would mean the
  notice is firing while the app still does not know whether you have a link, which is the one state
  the predicate was written to stay silent in.

  **What this does not establish, said up front:** that the notice ever appears for the account it
  was built for. That half rests entirely on `__tests__/sweepDropout.test.ts`, whose own header says
  so and names the three assertions it hangs on. **If check `U` is ever run, its second clause is
  this state** — read the Library while that row is deleted, exactly the way check `Y` is run
  inside `U`.

- [ ] **BL. Plan 56 step 2 — do the shows you actually finished count for more than the ones you
  never started?** Written 2026-11-29. **READ THIS WHOLE ENTRY BEFORE TOUCHING ANYTHING: the
  "before" list can only be captured from the app you have installed RIGHT NOW, and a rebuild
  destroys it.** The old ranking exists nowhere else — there is no stored copy of it — so step 2
  below comes first, in that order, or the check cannot be run at all.

  **Step 1 — which case is your library in? It decides what the rest of this can mean.** Open the
  **Library** and look at two chips: **Watched X/Y** and **Watched**. **If both have rows, your
  library has a spread of depth and the list below should move.** If everything you have watched
  anything of is fully ticked (or nothing is ticked at all), this change is a **no-op for you by
  design**, and *no movement is the pass*. Say which case you are in before reporting anything
  else.

  **Step 2 — the before, on the app you have installed now, BEFORE any rebuild.** Open
  **For you**, press **Refresh picks**, and write down the top ten. (If you already did this for
  plan 45's check, do it again — the two lists are not comparable across two changes.)

  **Step 3 — now rebuild (`npx expo run:android`), refresh again, and compare.** **Pass**, in the
  spread case: a **modest shift**, with shows sharing the genres, studios or years of the series
  you have actually *finished* moving **up**, and shows that matched only your untouched imports
  moving **down**. In the no-spread case: the list is unchanged, and that is the pass.

  **Failure looks like:** the top entries becoming obviously worse fits; or **no movement at all
  while step 1 said you have both kinds of row** — which would mean the entries are not reaching
  the profile at all, and is the one outcome that means the wiring is wrong rather than the tuning.

  **Step 4 — one thing to look for by name.** A show you **dropped** in a genre you otherwise
  finish should **not** come back into the top ten. Raising the positive half halves the drop
  penalty's *relative* bite, which is the one side effect of this change that is not simply an
  improvement, and this is where it would show. If it happens, the answer is **`DEPTH_BONUS = 0.5`**
  — written beside `DROPPED_GENRE_WEIGHT` in `src/domain/recommendations.ts`, which also says why
  raising that ceiling instead is forbidden.

  **Report both lists and which case step 1 put you in.**

- [ ] **BJ. Plan 59 step 4 — does a failed refresh say so, without taking the button or the
  list?** Written 2026-11-29. **The same build and the same network-off state as `BG` and `BI`,
  third and last in that sitting.** This is the one where something new appears on screen, and it
  is the plan's whole point: before it, a refresh that failed and a refresh that found nothing new
  looked identical, because the list is *designed* not to change.

  **With the network off and a list on screen** (network on, let it load, network off again), press
  the header's **refresh** icon. **Pass:** all three of these, and the third is the one the plan's
  first carried note is about —
  1. the **list stays** exactly where it was;
  2. **one new line** appears above it, reading something like *"Can't reach the server. Check your
     connection and try again. This is the list from last time."* — in the app's own words, never a
     backend message like "JWT expired" or anything with a code in it;
  3. the header's refresh icon is **still a pressable button**, not a spinner.

  **Then turn the network back on and press refresh again. Pass:** the line **goes**, and the list
  updates. **Failure looks like:** no line at all (step 4 is not wired), a spinner in place of the
  button while the line is up (the sentence went into the wrong piece of state — the exact thing
  this step was built to avoid), a line that survives the successful refresh, or two lines saying
  the same thing. **And if your list happens to be empty** when it fails, the line should say only
  that it couldn't refresh — the "list from last time" half must not appear over an empty list.

- [ ] **BO. Plan 78 — is the progress track actually hidden from a browser's accessibility tree,
  now that it is spelled the way the browser reads?** Written 2026-12-02. **Web only, and it needs
  your dev server** — tell me to start it or start it yourself, and it has to be
  `npx expo start --clear`, not a warm one. **The `--clear` is not optional here:** the web dev
  server on this machine does not rebuild on a file change, so a warm server will show you the old
  DOM and this check will pass or fail for the wrong reason. (That has already invalidated one
  measurement on this repo.)

  **What changed.** Two props were hiding these subtrees — `accessibilityElementsHidden` and
  `importantForAccessibility="no-hide-descendants"` — and **neither one exists on web**: both are
  absent from react-native-web's forwarded-prop allowlist, with no alias and no fallback, so they
  were dropped before the DOM at every site. They are now one `aria-hidden={true}`, which React
  Native maps back onto exactly that pair on phones and which the allowlist does carry. **Nothing
  should look different anywhere, on any platform** — if anything moved or changed size, that is a
  failure on its own.

  **1. The attribute, in the Elements pane. This is the clause that gates the code.** On the
  Library, find a show that is part-way through (one with a two-bar progress track under its
  status). Right-click the track → Inspect.
  **Pass:** the `div` wrapping the two track bars carries **`aria-hidden="true"`**. Then narrow the
  window below ~900px and widen it past that, so you see the **list row** and the **wide grid
  card** — the same track is drawn on both, and both should carry it.
  **Failure:** no hiding attribute at all (what it looked like before this change), or an
  `accessibilityElementsHidden` / `importantForAccessibility` attribute in the DOM, which would mean
  the old spelling is somehow still being emitted and nothing has moved.

  **2. The tree, at the "New season!" badge only — and it may be unrunnable.** This is the one place
  in the whole plan where an *effect* is observable rather than just an attribute, and it needs a row
  that shows the badge.
  **If no row on your Library shows "New season!", say so and skip this clause.** That is a result,
  not a failure: `new_season_available` has never been written by real data (plan 63 is the fix for
  that, and it is unbuilt), and setting it by hand needs SQL you cannot run. The plan then ships with
  the attribute verified and the effect not — said here rather than discovered mid-check.
  If a row does show it: inspect the badge (same expectation as clause 1 — note the attribute lands
  on an inner `div`, since Paper passes it through Chip to Surface's inner view, which is the one
  holding the text), then open DevTools' **Accessibility** pane and look at the computed tree for
  that row.
  **Pass:** the badge's **"New season!" text node is gone** from the computed tree, while the row
  itself still announces "… New season available, long press to remove" from its own label.
  **Failure:** the text still sitting in the tree as its own node.

  **Why that clause is worth running even though the meter cannot satisfy it.** The meter's hidden
  subtree holds **no text at all** — four empty `View`s — so hiding it changes nothing a tree can
  show; its case is that one spelling now serves both platforms. The badge is different: the row is a
  real `<button>`, whose ARIA role already carries "Children Presentational: True", **but that rule
  expressly keeps the text** ("However, the text content of any excluded descendants is included",
  ARIA 1.2 §7.1 and Core-AAM 1.1 §5.1.1), so the badge's words are in the tree today.
  `aria-hidden` is a bullet of the *same* sentence at the *same* strength, with one difference in our
  favour: it says "including their descendants" and says nothing about preserving text.
  **Whether a browser actually prunes the text node is the open end** — Core-AAM 1.1 §5.1.2 MUSTs an
  accessible object for text nodes, and the vendor read deliberately did not resolve the tension. So
  clause 2 measures what your browser does, not what the spec settles.

  **What this check cannot reach, stated rather than left implied.** No screen reader is involved:
  nothing here can install TalkBack and no browser screen reader is pinned, so this reads the tree in
  devtools instead of listening to it. The native half — that phones behave exactly as they did
  before — is held by React Native's own source (`View.js`:71-76 writes both old props from
  `aria-hidden`) and by a test, not by this check. And the grid card's badge is a **behaviour change
  on native too**: it carried no hiding at all before, which no check here can see.

- [ ] **BR. Plans 47 and 57, both step 5 — three looks at this app’s icon, in three
  places it is drawn.** Written 2026-12-02, and it is **one check for two plans on purpose**
  (`prd/43` q6): both end in an uninstall and a rebuild, and running them apart costs you two
  rebuilds for one rebuild’s worth of looking. **It is safe to fold specifically because the
  surfaces are disjoint** — clause 1 is plan 47’s work (the colour layers) and clause 2 is
  plan 57’s (the monochrome layer), and nothing in plan 57 touched the colour layers. So a
  failure still attributes cleanly to one plan.

  **Uninstall the app first, then rebuild. The uninstall is not optional:** Android caches a
  launcher icon per package, and an in-place reinstall will happily keep showing you the old one —
  which would make a passing icon look broken, or worse, a broken one look fine.

  ```
  adb uninstall com.amith.animetracker
  npx expo run:android
  ```

  **1. The ordinary launcher icon** (plan 47 step 5). Go to the home screen and the app drawer and
  look at the icon with themed icons **off**, which is the default. **Pass:** the mark sits centred
  on a flat pale-blue field (`#E6F4FE`), nothing is cropped, and **the character’s head is
  intact**. **Failure:** anything cut off at the mask edge — that is the defect plan 47 exists
  for, an opaque full-bleed foreground being cropped to the launcher’s guaranteed region.

  **2. The themed icon** (plan 57 step 5), **and this is the surface nobody has looked at since the
  RN rewrite.** Turn themed icons on — on a Pixel that is **Settings → Wallpaper & style
  → Themed icons**; other launchers put it elsewhere and some do not have it at all. Then look
  at the home screen and the drawer again.
  **Pass:** a single tinted **A** — a brush letterform, nothing else — in the system’s
  theme colour, at about the same visual weight as the themed icons beside it.
  **Three different failures, and each one means something different:**
  - **a chevron (∧)** — the old placeholder is still there, so the new asset did not reach
    the build. The fix is the build, not the artwork.
  - **a solid tinted blob** — the alpha did not survive the pipeline, and the shape is gone.
  - **an A noticeably heavier or lighter than its neighbours** — that is the ink-coverage
    number being wrong, and the fix is the fit in `prd/43` q3, not a redraw.

  **Expect it to say A where the app says AT, and that is not a failure** — it is the accepted
  cost of `prd/43` q1(d), recorded before the cut was made. The T is a warm mid-band brush stroke
  that no luminance threshold reaches, and there is no vector master to cut from, so a monochrome
  AT is a drawing commission rather than an extraction. **If your launcher has no themed-icon
  setting at all, say so and skip this clause** — that is a result, not a failure.

  **3. The browser tab** (plan 57 step 2). Open the deployed site, or `npx expo start --web --clear`
  locally, and look at the tab’s favicon. **Pass:** exactly what is there today. **Failure:** a
  blank or default favicon, which would mean the slot path is wrong.
  **Use `--clear`** — the web dev server here does not rebuild on a file change, so without it
  you may be looking at an older bundle. And note that `expo export` treats a **missing** favicon
  source as a *warning*, not a build failure, so a broken path here will not have told you anything
  at build time. (The export itself was already diffed byte for byte when the slot changed —
  14,510 bytes both sides — so what clause 3 is really checking is that the thing you are
  looking at picked that up.)

  **Report all three.** Clause 2 is the one worth a photograph.

  **What this check cannot reach, stated rather than left implied:** iOS has no themed-icon slot in
  this config and no favicon, and there is no Mac here, so nothing about this is verified on that
  platform. And clause 2 only exists on Android 13+; on 16 QPR 2+ the OS will *generate* a
  monochrome layer for apps that ship none, which is not what is being looked at here.

- [ ] **CA. Plan 81 — one migration to push, one function to deploy, and then confirm the sweep
  still sweeps.** Written 2026-12-10. **Read the last paragraph first: this check cannot observe the
  thing the plan fixes, and that is stated up front rather than buried.** The subject is the monthly
  sweep restarting from the top of the same list every run, so the accounts and series at the far
  end of that list were never reached at all.

  **1. The suite and the typecheck**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** 1,836 tests in 114 suites, all green, with `__tests__/sweepRotation.test.ts` holding
  **13**. **Failure:** any red, or that file missing. **⚠️ Treat that figure as a FLOOR, not an equality** — it was the total the day this check was written, and later plans add tests, so a higher number is a pass. As of 2026-12-11 the suite is **1,888 in 117**. Only a RED run, or the named file being absent or short, is a failure.

  **2. Push the migration.** `20261211000000_sweep_rotation.sql`.

  ```
  npx supabase db push
  ```

  **Pass:** applied, no error. It adds one nullable column to each of `mal_accounts` and `series`
  plus two indexes, and **backfills nothing** — so it cannot change what any screen shows.
  **Failure:** anything at all; tell me rather than retrying, because a half-applied migration here
  means the deploy in clause 3 would run against a database missing a column it orders by.

  **3. Deploy the function.**

  ```
  npx supabase functions deploy mal-monthly-sync --use-api --yes
  npx supabase functions list
  ```

  ⚠️ **Clause 2 before clause 3, and not the other way round.** The new code orders by
  `last_swept_at`; against a database without that column every sweep answers an error. The reverse
  order is safe (the old code ignores a column it does not know about), so if anything goes wrong
  mid-way, push the migration and re-run this clause.

  **Pass:** `mal-monthly-sync` shows a bumped version.

  **4. Press “Check for new seasons” in the app.** The button path, which shares the per-series
  ordering this plan changed.

  **Pass:** it completes and reports what it always reported — a count of series checked, and either
  new seasons found or none. **Failure:** an error, or a report of zero series checked on a library
  that has some. Either would mean the new `order` clause is not valid against the deployed schema,
  i.e. clause 2 and clause 3 happened in the wrong order.

  **What this check cannot reach, and it is most of the plan.** **A rotation is not observable in one
  run.** What clause 4 confirms is that the sweep still works with the new ordering and that the
  stamps are being written — it cannot confirm that a *second* run starts where the first stopped,
  because that needs two runs with a budget exhausted between them, and reaching the 120-second
  budget needs more accounts and more series than this project has. The starvation itself is covered
  only by `__tests__/sweepRotation.test.ts`, which pins the two orderings and the fact that both
  levels stamp on every attempted unit rather than only on the successful ones. **Nor can this check
  see the cron path at all**: clause 4 presses the button, which sweeps one account and never reads
  `mal_accounts.last_swept_at`. The account-level rotation is exercised for the first time by the
  scheduled run, whose only trace is the function logs — if you ever want to confirm it, the line to
  look for is `mal-monthly-sync: swept N of M accounts`, and the accounts it names should differ
  between two consecutive months when M exceeds what one budget can sweep.
- [ ] **BY. Plan 80 steps 1-4 — two migrations to push, five functions to deploy, and then four
  things to look at.** Written 2026-12-10. **One folded check for all four steps, because none of
  them can be looked at until the same push and the same deploy have happened.** The subjects are a
  token-refresh failure that used to unlink you, a model endpoint with no daily limit, and two
  library reads that silently stopped at 1,000 rows.

  ⚠️ **Push the migrations BEFORE deploying the functions, and deploy `taste-candidates` in the
  same sitting.** The new `model_call_consume` takes a `p_kind`; the old two-argument form is kept
  as a shim precisely so that this order cannot break anything, but the shim is there for safety,
  not as a licence to leave the deploy half-done.

  **1. The suite and the typecheck**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** 1,823 tests in 113 suites, all green, with `__tests__/libraryPaging.test.ts` holding
  **15**, `__tests__/refreshFailureClassified.test.ts` **9** and `__tests__/singleUseClaim.test.ts`
  **12**. **Failure:** any red, or any of those three files missing. **⚠️ Treat that figure as a FLOOR, not an equality** — it was the total the day this check was written, and later plans add tests, so a higher number is a pass. As of 2026-12-11 the suite is **1,888 in 117**. Only a RED run, or the named file being absent or short, is a failure.

  **2. Push the two migrations.** `20261210000000_refresh_failure_classified.sql` and
  `20261210010000_model_call_quota_kind.sql`.

  ```
  npx supabase db push
  ```

  **Pass:** both files listed as applied, no error. **Failure:** anything mentioning
  `model_call_quota_pkey` — that would mean the primary key was not what this migration expected,
  and it must stop rather than be forced; tell me and I will look at it before anything else runs.

  **3. Deploy the five functions.** `--use-api` because there is no Docker here, `--yes` because an
  agent run is refused without it.

  ```
  npx supabase functions deploy mal-session-exchange mal-oauth-callback taste-profile taste-candidates shared-library --use-api --yes
  npx supabase functions list
  ```

  **Pass:** all five show a bumped version in the list. **Failure:** any one of them unchanged.

  **4. The four things to look at, in the app.** None of these needs SQL.

  **(a) Your MyAnimeList link survives.** Open the app signed in to your MAL-linked account and do
  anything that touches MAL — "Check for new seasons" is the cheapest. **Pass:** it works, and the
  account is still shown as linked afterwards. **Failure:** the link is reported as gone, or you are
  asked to re-link. That would be the refresh classification refusing a healthy token, which is the
  one way step 2 could be worse than what it replaced, so **stop and tell me** rather than
  re-linking.

  **(b) The taste profile still generates, and twice in a row is fine.** On Recommended, generate a
  taste profile, then press regenerate once. **Pass:** both produce a profile. **Failure:** a
  message about a daily limit on either of the first two presses — the ceiling is ten a day, so two
  must never reach it.

  **(c) Fresh picks still work.** Press refresh on Recommended. **Pass:** the list rebuilds, with no
  notice about a limit. **Failure:** "Showing standard recommendations" plus a limit message, which
  would mean `taste-candidates` is calling a function signature the database no longer has — i.e.
  step 3 deployed wrong.

  **(d) Your library is all there, and so is the share page.** Open the Library and note the total it
  shows. Then open your public share link in a private window and count what it lists. **Pass:** the
  two agree, and both match what you expect. **Failure:** either one short.

  **What this check cannot reach, stated rather than left implied.** Clause 4(d) is the weakest
  clause here and you should know why: **your own library is almost certainly under 1,000 rows, so it
  fit in one page before this change and fits in one page now.** It therefore proves the paging did
  not *break* the common case — which is the real risk, since every library in existence today takes
  the one-page path — and it proves nothing whatever about the bug being fixed. The multi-page
  behaviour is covered only by `__tests__/libraryPaging.test.ts`, which drives the helper directly;
  there is no way to reach it from this machine without a 1,000-row library to read. Likewise
  clause 4(a) exercises a *successful* refresh, not a refused one: reaching the `invalid_grant` path
  needs a genuinely dead refresh token, which means leaving the account alone for a month or
  revoking the app in MyAnimeList's own settings. **Neither of those is being asked for here.** And
  nothing in this check reaches step 1 at all — a single-use race needs two simultaneous requests
  with one code, which cannot be produced by hand.
- [ ] **AJ. Plan 72 — does your library survive its own refresh failing?** Written 2026-12-15 (the
  letter was claimed 2026-11-25 by `prd/58` and carried no body until the PRD was signed off and the
  code landed — the precedent `BZ`, `CB`, `CC` and `BH` set). **⚠️ NO MIGRATION AND NO FUNCTION
  DEPLOY** — client code only, so a Metro reload or a web deploy is the whole of the setup.

  **What it changes.** The app replaced correct, on-screen data with "Couldn't load your library."
  because of a failure that cost it nothing. `useLibrary` reported the query's error with no regard
  for whether it still held the library, and four screens gate on that — the Library, the Detail
  screen, "For you"'s Catch up tab and the reconcile screen. **On a dropped connection this fires
  about once a minute**: `realtime.ts` re-reads the library every 60 s for as long as the Realtime
  channel is down, and a dropped connection is what puts it down. Now the failure is reported only
  when there is nothing to paint.

  **1. The suite and the typecheck**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** **1,964 tests in 121 suites**, all green, with `__tests__/libraryReadFailure.test.ts`
  holding **21**. Treat the total as a floor. **Failure:** any red, or that file missing.

  **2. The main event — a library on screen, and the network taken away.** Open the app with your
  library showing. Then cut the network: on web, devtools → Network → **Offline**; on the device,
  airplane mode. **Now wait a full two and a half minutes** without touching anything — the trigger
  is a 60-second timer, so one minute of waiting proves less than it looks. **Pass:** your library
  is still on screen, unchanged, for the whole wait. **Failure:** it is replaced by "Couldn't load
  your library." with a Try again button — that is the defect, alive.

  **3. The other three screens, still offline.** Tap into a show (Detail), then open **For you** and
  its **Catch up** tab, then the reconcile screen if you have one to open. **Pass:** each shows its
  content, from the library already in memory. **Failure:** any of them showing a failure message,
  or the Detail screen saying the show isn't in your library.

  **4. Back online.** Turn the network back on and wait up to a minute. **Pass:** everything carries
  on; any change you made elsewhere appears. **Failure:** a failure message appearing *after* the
  network returns, or the library never refreshing again.

  **5. The case that must still fail loudly — nothing to paint. ⚠️ WEB ONLY, and it needs devtools.**
  `prd/58` asked for "sign out and back in with the network down", and **that is not runnable**:
  signing in needs the network, so the library query never runs. The reachable substitute keeps your
  session and removes only the cached copy. In devtools → **Application → Local Storage** → your
  dev-server origin, **delete the key `animetracker-query-cache`** (that is the persisted query
  cache, stored under exactly that name) and **leave the `sb-…-auth-token` key alone**. Then set
  Network → Offline and **reload**. **Pass:** the Library shows "Couldn't load your library." with a
  **Try again** button — the first read failed and there was nothing to show, which is the one case
  this whole plan deliberately did not change. **Failure:** an empty-looking library, "Nothing here
  yet", or a blank screen.

  **6. One look at a healthy app.** Back online, with the key gone, reload once more. **Pass:** the
  library loads normally. **Failure:** anything else.

  **What this check cannot reach.** **The session-expiry exception is not producible by hand**: the
  rule keeps reporting a failure when the session has expired even with a library to paint (because
  stale content hides a state where every write will fail, and "Go to Account" is the only way out),
  but reaching it needs an invalid JWT, which this app refreshes automatically. It is held by the
  pure function's test and by reading the two gate sites, and clause 5 is the closest the real app
  gets. Also unreachable: the empty-but-real library during a failure — a genuinely empty library
  plus a failed refresh keeps showing "Nothing here yet", which is correct because the read
  *succeeded* and returned nothing, but producing it means an account with no shows at all. And
  nothing here tests offline support, because there is none: this is a read cache the app already
  had, and no write is served from disk.

- [x] **BH. PASSED 2026-12-21, user-reported.** ~~Plan 74 — the login screen in a short window:
  can you still press "Create an account or log in"?~~ Reported as part of a batch of three the user
  ran together (`CB`, `BH`, `CC`), with no clause-by-clause detail given, so the ~26px column rise
  this plan accepted on purpose is recorded as unobjected-to rather than as separately confirmed.
  **Plan 74 is finished.** Written 2026-12-14 (the letter was claimed 2026-11-29 by `prd/60` and carried no
  body until the PRD was signed off and the code landed — the precedent `BZ`, `CB` and `CC` set).
  **⚠️ NO MIGRATION AND NO FUNCTION DEPLOY** — one screen's layout and one new script, so a cleared
  dev server is the whole of the setup.

  **What it changes.** Below a 504px viewport the login screen's attribution line — "Data from
  MyAnimeList", floating at `bottom: 24` — covered the "Create an account or log in" button and
  **swallowed the tap**, and below 400px the brand mark left the top of the window. Neither was
  recoverable, because the screen did not scroll. It is now a `ScrollView`, and the line is in flow
  below the column instead of floating over it. **Half a 1080p screen is about 540px of viewport
  once browser chrome is off, so this is a size a real window reaches**, and on web this is the
  first screen anyone sees.

  **⚠️ THE FAILURE THIS EXISTS TO CATCH IS INVISIBLE TO A LOOK.** The button was always drawn, in
  full, in the right place. It simply did not respond. So clause 1 is a script that hit-tests it,
  and your own drag in clause 2 is the proof the script cannot give.

  **⚠️ A WARM DEV SERVER ON THIS MACHINE LIES.** Three runs during the 2026-11-21 measurement
  returned byte-identical bounds while the source on disk said otherwise. **Start it with
  `--clear`** or every number below is void.

  **1. The sweep, 900px down to 240px.** With the dev server started as
  `npx expo start --clear` (your call to start it), in a second terminal at the repo root:

  ```
  node scripts/capture/check-login-short.mjs
  ```

  It opens the login screen at one width (390px by default — `--width 300` for the narrow case) and
  at each of 22 heights scrolls each of the three controls into view, clicks the centre of it via
  `elementFromPoint`, and reports what was actually under the point. Then it does the whole sweep
  again with a server error showing (`?error=…`), because every threshold rises when that fourth
  line is on screen. **Pass:** `8 passed, 0 failed` — four clauses twice. **Failure:** any `FAIL`
  line. A hit test reading `HIT "Data from MyAnimeList"` is the original defect, alive.

  **2. The drag, which is the half the script cannot prove.** On web, open the login screen and drag
  the window down to roughly half your screen's height. Press **"Create an account or log in"**.
  **Pass:** the account screen opens. **Failure:** the press does nothing at all while the button
  looks completely normal.

  **3. Shorter still, and then back.** Drag it shorter than about 450px. **Pass:** the screen
  scrolls, and scrolling up reaches the brand mark's top edge — nothing is stranded above the
  window. Then drag back to a comfortable height: **Pass:** the screen does **not** scroll at all
  (no scrollbar, no rubber-band). **Failure:** either a screen that cannot reach the mark, or one
  that still scrolls when everything already fits.

  **4. Nothing moved at a height that works.** At a normal window height, compare against your
  memory of the screen (or a screenshot, if you have one): **Pass:** the "Data from MyAnimeList"
  line still sits at the very bottom of the window, 24px up, and the column is centred. **The one
  accepted change is that the column sits 26px higher than it used to** — it now centres in the
  space above the line rather than in the whole window. **Failure:** the line sitting in the middle
  of the screen just under the account link, which would mean the wrapper was deleted rather than
  replaced.

  **5. Android, once.** Build and open the app on the device: `npx expo run:android`. **Pass:** the
  login screen looks and behaves exactly as before — the `ScrollView`'s content fits a phone, so it
  should do nothing at all there. **Failure:** any scroll bounce, any shifted element, any change to
  the three controls.

  **What this check cannot reach.** The script proves the DOM in headless Chromium on this machine
  at one width per run; it says nothing about a phone, which is why clause 5 exists and why it is a
  look rather than a measurement. It also cannot prove the plan's criterion 4 — "pixel-identical to
  today" — because today's code is gone: what it asserts instead is the two invariants the fix
  promised in its place (the line's bottom edge at `H − 24`, the column centred in `H − 52`), and
  clause 4 is you judging the rest by eye. **No unit test stands behind any of this**: `__tests__/`
  imports `@/components` zero times and no component-rendering infrastructure exists, so a browser
  measurement and your own drag are the whole of the verification. `npx jest` and `npx tsc --noEmit`
  were run in the sitting — **1,943 tests in 120 suites green, unchanged, and the typecheck clean**
  — and they prove only that nothing else broke.

- [x] **CC. PASSED 2026-12-21, user-reported.** ~~Plan 84 — your MyAnimeList account can have a
  password of its own.~~ Reported as part of a batch of three the user ran together (`CB`, `BH`,
  `CC`), with no clause-by-clause detail given — including the silent-failure clause this entry
  flags, that the library must still be there afterwards, which is recorded as unobjected-to rather
  than as separately confirmed. **Plan 84 is finished.** Written
  2026-12-11 (the letter was claimed earlier the same day by `prd/84`, which was then signed off and
  built in the same sitting). **⚠️ NO MIGRATION AND NO FUNCTION DEPLOY** — client code only, so a
  Metro reload or a web deploy is the whole setup, same as `CB`.

  **What it changes:** an account created by "Continue with MyAnimeList" had no password, so signing
  in anywhere else meant a full MAL consent round trip every time. The account screen now offers
  that account class a password, and separately a real email address.

  **⚠️ THE ONE THING TO WATCH FOR, because it is the failure that would be silent: your library must
  still be there afterwards.** The obvious way to build this would have routed it through
  `signUpWithEmail`, which branches on whether the session is anonymous — and a MAL account is not —
  so it would have created a **new account** and left every show on the old one. The code
  deliberately does not do that and a test asserts it cannot, but **clause 3 is you confirming it
  with your own eyes**, and it is the reason this check exists.

  **1. The suite and the typecheck**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** **1,943 tests in 120 suites**, all green, with `__tests__/malAccountEmail.test.ts`
  holding **15** and `__tests__/malAccountPassword.test.ts` **14**. Treat the total as a floor.
  **Failure:** any red, or either file missing.

  **2. Open the account screen on your MyAnimeList account.** **Pass:** it reads **"Signed in as
  MyAnimeList"** — not `mal-123456@mal-users.animetracker.app` — and there is an "Add a password"
  section below, with a line underneath the button telling you the address you sign in as.
  **Failure:** the raw `mal-…` address under "Signed in as" (the old behaviour), or no new section at
  all, which would mean the account was not recognised as this class.

  **3. Set a password, then check your library is untouched.** Type one, press **Set password**,
  then go to the Library tab. **Pass:** the message says the password is set, and **every show is
  still there**. **Failure:** an empty library, or a different library — **stop immediately and tell
  me**; that is the orphaning described above and the fix is not something to improvise.

  **4. Sign out and sign in with it.** Log out, then log in using the address clause 2 showed you and
  the password you just set — **not** "Continue with MyAnimeList". **Pass:** you are signed in, same
  library. **Failure:** the credentials are rejected, which would mean the password did not attach to
  this account.

  **5. Now set a real email.** Back on the account screen, enter an address you own and press
  **Change email**. **Pass:** the message says it is updated, with no mention of a confirmation mail
  — this project has "Confirm email" off, which is why the email half of this feature works at all
  (recorded in `docs/setup.md`). **Failure:** a message about checking your email to confirm; that
  would mean the setting is on after all, and the change will not have taken effect — **tell me**,
  because it changes which of this feature's halves is usable.

  **6. Sign out and in again with the real address.** **Pass:** signed in, same library. **Failure:**
  rejected, which would mean the address change did not take.

  **7. Try an address that already belongs to another account** (your ordinary email/password
  account, if you have one). **Pass:** a message saying so, and nothing changes. **Failure:** a
  silent success, or a crash.

  **8. Confirm the surface is for this account class only.** Sign in to an ordinary email/password
  account and open the account screen; then do the same as a guest. **Pass:** **neither** shows the
  "Add a password" or "Use your own email instead" sections, and the ordinary account still shows its
  real address under "Signed in as". **Failure:** either section appearing — for a guest especially,
  since a guest has its own conversion path and this one would not preserve their list.

  **9. The login screen's hint.** Log out and read the small line under the login form. **Pass:**
  "Signed in with MyAnimeList? Use Continue with MyAnimeList, or your password if you've set one."
  **Failure:** the old wording ending "those accounts have no password", which this feature made
  false.

  **What this check cannot reach.** **The q1(c) risk it warns about is unreachable by design**: it
  needs the email changed, then a month of not opening the app so MAL's refresh token dies and the
  `mal_accounts` row is deleted, *then* a "Continue with MyAnimeList" — at which point a second empty
  account appears beside your library. **You accepted that risk knowingly** and the warning on the
  screen is the whole mitigation; nothing here can demonstrate it, and clause 5 is the point at which
  you should read that warning and decide you still mean it. Also unreachable: the "Confirm email on"
  branch of clause 5 (the setting is off, so `pending` is always false), and the `textContentType`
  behaviour that makes a password manager offer to save the credential — whether your manager
  actually prompts is its own business and not something this app can assert.

- [x] **CB. PASSED 2026-12-21, user-reported.** ~~Plan 82 — Discover's search takes you to a show
  you already track, instead of refusing to.~~ Reported as part of a batch of three the user ran
  together (`CB`, `BH`, `CC`), with no clause-by-clause detail given, so the later-season link
  target — the one clause this entry says is worth doing deliberately — is recorded as
  unobjected-to rather than as separately confirmed. **Plan 82 is finished.** Written 2026-12-11 (the letter was claimed 2026-12-10 by `prd/82` and carried no body until
  the PRD was signed and the code landed). **⚠️ NO MIGRATION AND NO FUNCTION DEPLOY — this is the
  cheapest check on this list.** Everything changed is client code, so a Metro reload on the device
  or a web deploy is the whole of the setup.

  **What it changes:** searching for a show you own used to say *"Every match is already in your
  library."* and stop. The sentence is now the heading over the matches themselves, each badged
  "In your library", and tapping one opens its series page.

  **1. The suite and the typecheck**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** **1,913 tests in 118 suites**, all green, with `__tests__/trackedMatches.test.ts`
  holding **24**. Treat the total as a floor. **Failure:** any red, or that file missing.

  **2. Search for a show you fully own.** Open Discover and search a title where you already track
  every season — "Frieren" or "Attack on Titan" if those are yours. **Pass:** you get the sentence
  as a heading with poster cards under it, each carrying an "In your library" badge over the cover.
  **Failure:** the bare sentence with no cards, which would mean `trackedMatches` is arriving empty.

  **3. Tap one of those cards.** **Pass:** the real series page opens — the one with your statuses
  and progress on it, the same screen the Library's own rows lead to. **Failure:** nothing happens,
  or you land on a read-only preview screen. The preview is what Recommendations pushes and it is
  the wrong target; **tell me if you see it**, because the test pins against exactly that.

  **4. The one worth doing deliberately: search a LATER season.** Search a title whose season 2 or 3
  you own — the search result is a *season*, and the library row is the *series*, so this is the case
  that fails if the lookup was keyed on the wrong id. **Pass:** tapping it opens the whole series'
  page, not an error and not a dead tap. **Failure:** the card is there and tapping does nothing,
  which is the exact bug this clause exists for.

  **5. The browse grid gets the same treatment.** Open a Discover row's "View All" for a list where
  you own everything — a seasonal list you have worked through. **Pass:** same heading, same badged
  cards, same tap. **Failure:** the old bare sentence there while search works, which would mean
  only one of the two paths populates the field.

  **6. The two other empty messages must be unchanged.** Two quick searches:

  - Something that cannot match anything — "zzzxqq". **Pass:** *"No results for ... — check the
    spelling, or try the English title."* **Failure:** anything about your library.
  - A title that is only an ONA or a special, never a TV series or a film. **Pass:** *"Nothing
    matching ... is a TV series or a movie ..."*. **Failure:** either of the other two sentences, or
    a grid of cards.

  **Both of these are the point, not padding:** the sentence that was fixed and these two name
  *different causes*, and turning one of them into a list would blame your typing for a limit of the
  app, or the reverse. Neither has matches to show.

  **7. Adding from Discover still makes the show vanish.** Search something you do *not* own, add it,
  and look at the results. **Pass:** it disappears from the addable list with no spinner and no
  refetch. **Failure:** it stays, or the grid reloads — that filter is what the whole arrangement is
  built around, and this change must not have cost it.

  **8. Do clauses 2 and 3 on the other platform.** If the first pass was on the phone, repeat in the
  browser, or the reverse. **Pass:** identical behaviour.

  **What this check cannot reach.** The badge's contrast was derived on paper (`primary` on
  `onPrimary`, 5.30:1, a pair `__tests__/themeContrast.test.ts` already asserts) rather than
  measured on a screen, so **tell me if it looks wrong over pale cover art** — a badge is readable
  or it is not, and that is a thing only your eyes settle. The deleted-between-fetch-and-tap race
  (where the lookup has no id and the grid falls back to the plain sentence) cannot be produced by
  hand. And **clause 6 cannot prove the two messages are byte-identical to before** — only that each
  still appears for its own cause; the identity is held by `__tests__/trackedMatches.test.ts`.

- [ ] **BK. Plan 75 — four diagnostic probes are gone; does "For you" still give you the same
  list?** Letter claimed 2026-11-29 by `prd/61-the-probes-whose-gates-closed.md`, which was
  **SIGNED OFF 2026-12-19, all seven questions as recommended**, and whose steps 2, 3 and 4 all
  landed the same day. **The body is now written, and no new letter was taken** — the precedent is
  `BW`, `BZ`, `CB`, `CC`, `CD`, `BM` and `CF`.

  **⚠️ READ THIS CLAUSE BEFORE YOU REBUILD ANYTHING. The old run cannot be reproduced once the new
  build is on the device**, because the code that produced it is deleted. The app currently
  installed on your phone is a *probe* build; the one you are about to make is not.

  **1. The "before" reading, on the app as it is installed right now.** Do not rebuild first. Open
  **For you** and let it finish, then write down the **first five or six shows, in order**, and
  whether the progress bar reached its end. **While it runs, watch the Metro console**: you should
  see `[plan36 probe]` and `[plan37 probe]` lines. **If you see no probe lines at all, stop and tell
  me** — it means the installed build predates them, there is no baseline to take, and clause 3
  becomes a weaker check that I should describe differently rather than have you run blind.

  **2. Build and reload.** `npx expo run:android`.

  **3. The "after" reading, same library, same account.** Open **For you** again and let it finish.
  **Pass:** the same shows in the same order as clause 1, the progress bar reaching its end as
  usual, and **nothing at all in the console** — no probe lines, no errors. **Failure** is a
  different list, a different order, a bar that stops short of its end, or any error.

  **Why order and not just membership:** the ranking is deterministic for a given library and cache,
  so a changed *order* is as much a finding as a changed *set* — and the deletion was supposed to
  change neither. It removed one extra MAL `recs:` call per watched non-root entry and a union that
  was computed and thrown away; `deterministicIds`, the live pool, was never fed by any of it.

  **It may be FASTER, and that is a pass, not a finding.** Those extra calls were real work on every
  run. A noticeably quicker "For you" is the saving showing up.

  **What this check cannot reach, stated rather than hidden.** Nothing in this repo covers the
  recommendation pipeline's output end to end, which is the whole reason this is a check and not a
  test — and if the cache was cold for one run and warm for the other, a *membership* difference can
  come from MAL rather than from the deletion. If the two lists differ, tell me before concluding
  anything: that is a thing to diagnose, not to interpret.

- [ ] **CK. Plan 101 — Discover's grid, after it stopped stopping at 708px.** Letter claimed
  2026-12-28 at sign-off as the fortieth trail entry, body written the same day once all seven steps
  had landed. **The letter was spent before the body existed**, the precedent `BK`, `BM`, `BW`, `BZ`,
  `CB`, `CC`, `CD` and `CF` each set.

  **⚠️ NO MIGRATION AND NO FUNCTION DEPLOY.** Everything changed is client code. **On web, run
  `npx expo start --clear` FIRST** — the web dev server does not rebuild on a file change, so a stale
  bundle will show you the old grid and read exactly like a failure.

  **At a wide window — 1400px or more — open Discover and check five things:**

  1. The results grid **ends on the same right-hand edge as "For you"** at that same window width.
     Open the two at one window size and compare them against each other, not against memory.
  2. ⚠️ **There is a visible gap BETWEEN the cards in a row.** This clause exists because every other
     clause here **is satisfied by a grid whose cards touch edge to edge** — a missing column gutter
     moves no edge, so the other four cannot see it. The gutter is drawn today, which makes this a
     clause that catches a regression rather than one reporting a known defect.
  3. Scroll an expanded section to the bottom: **a further page loads.**
  4. Narrow the window toward 900px: the **column count falls**, rather than the cards clipping.
  5. A section preview row **still scrolls sideways, with its tiles at their old width.**

  **Failure looks like** a grid that still stops short of the edge, cards flush against one another,
  titles still clipping at a wide window, a section row whose tiles have lost their width or
  stretched, or an expanded list that stops loading more.

  **What this check cannot reach, stated rather than hidden.** It is read off one window size at a
  time, so it cannot see the *remount* that `key={gridColumns}` performs when a column boundary is
  crossed — dragging a window across a ~206px boundary discards scroll position and the mounted
  covers. ⚠️ **That behaviour is NOT registered anywhere and is not checked here**: the six-lens
  handover named it (its "A4") expressly as a thing it was not proposing, and `build_plan.md`'s
  register entry from that handover covers A1, A2 and A10 only. **It is not a regression this plan
  introduced** — `key` derived from the count is constraint 2 — so it is recorded here as a known
  gap rather than promoted by a check that cannot see it.

- [ ] **CJ. Plan 97 — the Library screen, after four of its parts were moved out from under it.**
  Letter claimed 2026-12-26 at sign-off, body written 2026-12-27 when steps 2-5 had all landed.

  ⚠️ **THIS HAS AN ORDERING TRAP: read the "before" off the app as it is CURRENTLY INSTALLED, before
  you rebuild anything.** The same trap as `AS` and `BK`, and it is stated first rather than last on
  purpose. Plan 97 moved five pieces of the Library out of `app/(tabs)/index.tsx` — the list row, the
  wide-web grid tile, the empty state, the wide filter row and the login-and-consent gate — and
  **every one of those changes exists only in the repo.** Your installed build is the only place the
  old arrangement still runs. Once you rebuild, there is nothing left to compare against.

  **⚠️ NO MIGRATION AND NO FUNCTION DEPLOY.** Everything changed is client code. A `npx expo
  run:android` (or a Metro reload, since nothing native was added) is the whole setup.

  **What this check is, honestly: it is broad and it is weak, and that is the whole of what can be
  said for it.** Plan 97 was a refactor with **no intended behaviour change anywhere** — so there is
  no new thing to look at, no defect being fixed, and nothing that should be different. The reason it
  is a check and not a test is `CLAUDE.md`'s: *"An agent verifying its own work only proves the code
  does what the agent thought, which is the half already known."* **Anything you notice is the
  finding.** `prd/97` q5 (a) says to state the weakness rather than dress it up, so: this is a walk,
  not a verdict.

  **Before you rebuild — on the installed app, open the Library and note:**

  1. What a **row** looks like: cover, title, the status dot and its words, the progress track, and
     whether any show carries the orange **"New season!"** chip.
  2. What the **status chips** across the top say, with their counts, and what pressing one does.
  3. If you can open it in a **wide browser window**: what the poster grid looks like, and what the
     left-hand filter column says — the Status rows and the Count rows below them.

  **Then rebuild, and walk the same ground:**

  1. **The list row.** Cover, one-line title, dot and status, progress track, chip. It should be
     indistinguishable from what you noted.
  2. **The status chips and the count lens.** Press each chip; the counts should be the same numbers,
     and the list should narrow the same way. On the **Watched X/Y** chip the Seasons/Movies lens row
     appears under it — switch between the three and switch back to **All**: the labels and the
     progress tracks must come all the way back.
  3. **The search box.** Type something that matches nothing. You should get **"No series match your
     search/filter"** and a **Clear filters** button, and pressing it should restore everything —
     chip, query and lens together.
  4. **The empty state.** Only if you have an account with nothing in its library: the **"Nothing here
     yet"** card, with **Find shows to track**, and **Import from MyAnimeList** *only* when MAL is not
     linked.
  5. **A long-press on a row** should still offer to remove it, and the confirmation dialog should
     still name the show.
  6. **The ⋯ menu**: Account, and the MyAnimeList actions when MAL is linked.
  7. **Wide browser window**, if you have one: the poster grid and the left filter column. Resize the
     window and watch the grid change its column count — a row of cards that wraps raggedly, or a
     card that stretches oddly, is a finding.

  **And the gate, which is the part worth caring about most.** It decides where a cold start lands,
  and plan 97 step 4 moved the whole of it into a file of its own. **Fully close the app and reopen
  it.** You should land exactly where you landed before — the Library if you are signed in and past
  the notice, and the same screen as before if you are not. If you can, **sign out and back in**, and
  **open it as a guest**. A spinner that never resolves, a flash of the login screen before the
  Library, or landing on the privacy notice again when you have already accepted it are all findings.

  **Fails if:** anything above looks or behaves differently from what you noted, however small. A
  changed spacing, a missing chip, a status that reads differently, a filter that no longer clears, a
  cold start that lands somewhere new. **There is no change this plan intended that you should be
  able to see.**

  **What a pass does not establish.** It is one device, one account and one library. The three other
  screens plan 97 deliberately left alone (`prd/97` q2 (a)) are untouched and unwalked, and the
  `LibraryScreen` component is still 600 code lines — plan 97's criterion 1 was **weakened to what the
  work reached**, not met as originally written, and its last 332 lines are a named candidate in
  `build_plan.md`'s "What is still owed". **A pass here says the refactor was invisible, which is all
  it was ever meant to say.**

  **Pass (already run here, and a floor rather than a figure to match):** `npx jest` — **2,086 tests
  in 126 suites green**, from 2,058 before this plan — and `npx tsc --noEmit` clean.

- [ ] **CI. Plan 42 step 4 — an imported-complete One Piece should NOT claim Watched.** Letter
  claimed 2026-12-24, the same sitting the step was built. **This is a real defect being fixed, not a
  refactor** — unlike `CH`, which rides with it.

  **⚠️ NO MIGRATION AND NO FUNCTION DEPLOY**, but **this one needs a MAL list, so it rides on an
  import** — and that makes it the most conditional check on this list. Everything changed is client
  code (`src/domain/importStatus.ts`, `src/repositories/ImportRepository.ts`), so a Metro reload or a
  web deploy is the whole setup.

  **It only runs if One Piece is `completed` on your MyAnimeList list.** If it is not, **this check
  waits and the unit test carries the step** — that is `prd/28` step 4's own provision, not a
  shortcut. Do not add One Piece by hand to make the check runnable: the Add path has always had the
  guard, so adding it by hand exercises the code that was never broken and would tell you nothing.

  **If it is on your list:** re-import onto a **fresh account** and open One Piece.

  1. The season should read **"0 of 12 arcs"**.
  2. The series should **not** claim Watched.
  3. **Then tick one arc.** The series must go *forwards*, not backwards.

  **Fails if:** the series reads Watched over an empty arc list — **which is exactly what it did
  before this step** — or if ticking a single arc makes the series go **backwards** from Watched to
  unwatched. That second one is the tell that the guard did not take: the backwards jump is the old
  bug's signature, because the entry gets recomputed from the arc key set the moment any arc is
  touched.

  **The cost is deliberate and was signed off as such** (`prd/28` q5): someone who finished a
  long-running arc-tracked show years ago imports it **unwatched** and ticks its arcs by hand once.
  **That is not a failure of this check** — it is the price of the chosen answer, and the alternative
  (filling the whole arc set at import) needed a migration to carry `watched_arc_keys` through
  `add_series`, which `prd/26` is already planning to re-create.

  **What a pass does not establish.** Only One Piece is arc-tracked today, so this exercises one show
  on one path. The other three paths that share the rule — the Add dialog, the reconcile row, "Mark
  all" — are unchanged and were never broken.

  **Pass (already run here, and a floor rather than a figure to match):** `npx jest` — **2036 tests
  in 124 suites green**, from 2030, and `npx tsc --noEmit` clean.

- [ ] **CH. Plan 42 step 3 — One Piece's arcs after the registry was generalized.** Letter claimed
  2026-12-24, the same sitting the step was built. The step is a **refactor with no intended
  behaviour change at all**, which is exactly why it needs a look: nothing about One Piece is
  supposed to move, so **anything you notice is the finding.**

  **⚠️ NO MIGRATION AND NO FUNCTION DEPLOY — this is as cheap as a check on this list gets.**
  Two files changed, both of them client code (`src/domain/arcs.ts` and `__tests__/arcs.test.ts`), so
  a Metro reload on the device or a web deploy is the whole of the setup. **One Piece has to be in
  your library** for there to be a Detail screen to open — if it is not, add it first, and adding it
  is not part of what is being checked.

  **Open One Piece's Series Detail screen.** Four things, and the first two are the point:

  1. **All 12 arcs are there, in the same order, with the same titles** — East Blue first, Elbaf
     last.
  2. **The season header still carries NO checkbox of its own**, and its subtitle still reads
     "Season 1 · N of 12 arcs" with your own N — whatever it read before this change, unchanged.
  3. **Tick one arc, then untick it.** The count moves by one each way and lands back where it
     started.
  4. **"Watched everything"**, on a show you do not mind marking — it should still report the same
     count it reported before.

  **Fails if:** any arc title or the ordering changed, the count reads anything other than 12, One
  Piece gains a plain season checkbox, a tick does not move the count, or the arc list does not
  draw at all. **The last of those is the one the refactor could actually cause** — an empty or
  absent arc list means the lookup stopped finding the show, which is the whole mechanism this step
  replaced.

  **What a pass does NOT establish, and the test file says the same thing.** Reverting the lookup to
  its old form while leaving the new registry in place would pass this check and the whole suite, and
  that is provable rather than suspected: with one registered show the two forms cannot be told apart
  by any observation. What the step buys is a second show arriving as a row rather than a branch, and
  invariants that would catch a malformed list — neither of which this check can see. **The claim
  being made is "nothing moved", not "the generalization works".**

  **Pass (already run here, and it is a floor rather than a figure to match):** `npx jest` — **2030
  tests in 124 suites green**, from 2027, and `npx tsc --noEmit` clean. Read 2030 as a floor; a later
  plan adding tests turns a correct run into a reported failure otherwise.

- [ ] **CG. Plan 88 — the column kept for a reader that never existed.** Letter claimed 2026-12-15
  by `prd/88-the-column-kept-for-a-reader-that-never-existed.md`, **SIGNED OFF 2026-12-19 — q1 (a),
  drop the column, and every other question as recommended.** **✅ THE CONDITION IS RESOLVED AND THE
  BODY IS NOW WRITTEN, BELOW**: the letter is spent, since only (a) produces a check at all, and it
  was carried with a trail line and no body for four days — the precedent `BK`, `BM`, `BN`, `BZ`,
  `CB`, `CC`, `CD`, `CE` and `CF` each set.

  **⚠️ THIS ONE NEEDS A MIGRATION PUSH, AND IT IS THE SIXTH PENDING ON THE REMOTE.** The file
  `supabase/migrations/20261219000000_drop_series_drop_reason.sql` is written and applied nowhere.
  `20261210000000`, `20261210010000`, `20261211000000`, `20261211010000` and `20261215000000` are
  already waiting in front of it (read off `npx supabase migration list --remote` on 2026-12-19), so
  a push sends all six. **Whether to push at all is yours** — you declined a push on 2026-12-02 for
  a stated reason, and nothing here assumes otherwise. No function deploy is needed.

  **⚠️ AND THE DDL IS IRREVERSIBLE.** `drop column` cannot be undone, and this environment could not
  look at the column before writing the file: there is no staging database and no SQL editor here.
  The argument that no data is lost is a **paper argument** and the migration's own header says so —
  the 2026-11-25 backfill copied every value forward and nothing has written the column since, so no
  row can hold a reason `drop_reasons` does not. That is sound reasoning, not a verification. If you
  want it verified first, the read is
  `select count(*) from public.series where drop_reason is not null and drop_reasons is null;` in
  the Supabase SQL editor, and **0 is the pass** — do that before the push, not after.

  **Then, once pushed:** exercise the Dropped path end to end on one show — pick **two or three**
  drop reasons, save, reopen the series and confirm all of them are still there, then confirm the
  taste profile still regenerates. **Failure looks like** a save that errors, reasons that come back
  fewer than you chose, or a profile that stops updating. The point of the check is that dropping a
  column nothing reads should be invisible; **anything you notice at all is the finding.**
- [x] **CF. Plan 87 — the two documents no test can reach.** ✅ **PASSED 2026-12-19** — all 7 tests green, `npx tsc --noEmit` clean, and the secrets table read against the dashboard and confirmed right. **Plan 87 is finished.** Letter claimed 2026-12-15 by
  `prd/87-the-two-documents-no-test-can-reach.md`, which was **SIGNED OFF 2026-12-16, all seven questions, q1 (a)**. **No body
  yet, and that is deliberate** — the same way `BK`, `BM`, `BN`, `BZ`, `CB`, `CC`, `CD` and `CE`
  were each carried until their plan was signed and built. **There is nothing for you to do on this
  line today.**

  **✅ THE CONDITION IS RESOLVED AND THE BODY IS NOW WRITTEN, BELOW.** q1 was answered (a) on
  2026-12-16, so a test is owed, this letter is spent, and this line stays rather than being struck.
  **Step 1 — the four `docs/setup.md` corrections — landed 2026-12-16 and is deliberately not a
  check**, its subject being one document. **Steps 2, 3 and 4 landed 2026-12-19** — the secrets table
  and `__tests__/setupPointers.test.ts`, both arms — so the test this letter is for now exists and
  the check is runnable.
  Previously: **Why the letter exists before the check does:** the plan's q1 decides whether anything is built
  that could be checked. Under **(c)** — correcting the four wrong sentences in `docs/setup.md` and
  adding no test — the subject is a document, so by this repo's own rule no check is written and
  this line is struck and the letter returns. Under **(a)** or **(b)** a test exists, and then the
  check is the test.

  **What to do — two commands and one read.**

  **1. Run the new test.**
  ```bash
  npx jest __tests__/setupPointers.test.ts
  ```
  **Pass:** 7 tests, all green. **Failure looks like** any red: tell me which assertion name it was,
  because the two arms fail for opposite reasons and the name says which.

  **2. Typecheck.**
  ```bash
  npx tsc --noEmit
  ```
  **Pass:** no output at all. (The whole suite is a floor of 2,007 tests across 124 files as of
  2026-12-19 — read those as a floor, not a target, since later plans add tests.)

  **3. Read the secrets table** near the top of [docs/setup.md](docs/setup.md) — seven rows, four
  marked *Edge Function secret* and three *platform-injected* — **and compare it against what your
  Supabase dashboard actually holds.** This is the half of the check no test can reach: the test
  proves the table agrees with the *code*, and only you can see the *dashboard*.
  **Pass:** every row named as an Edge Function secret (`CRON_SECRET`, `GROQ_API_KEY`,
  `MAL_CLIENT_ID`, `SITE_URL`) is one you recognise as set there, and nothing is set there that the
  table does not name.
  **Failure looks like** either direction: a row you do not recognise, or — the one that matters
  more — **a secret you know is set which the table does not list**, because that is a name no file
  in this repo reads, and either it is dead or something reads it that this project does not know
  about. ⚠️ **Do not paste any value, here or anywhere.** The names are public; the values are not,
  and nothing in this check needs one.


- ~~**CE. Plan 86 — the timestamp nobody reads.**~~ — **STRUCK 2026-12-20. Plan 86 was signed off and
  built on q1 (b), and this line's own text said what that means: "the subject is two comments and a
  spec sentence, so by this repo's own rule no check is written and the line is struck as well."
  There is nothing here for you to do, now or later.**

  **`CE` is spent as a claim with no body ever written** — the `BN` precedent exactly. It does **not**
  return to the pool, because `CF` and `CG` were claimed after it, so it stays a permanent gap in the
  sequence. **`CH` is still the next free letter.**

  What it would have asked, had q1 gone (a) — dropping the column — is kept here for one reason: it
  is the only answer whose check depended on an act of yours, and the ordering it turns on is worth
  not losing. After the migration was pushed you would have run an onboarding import, or "Check for
  new seasons" on an account that had already imported, and confirmed it still completed; failure
  would have been a hard error at the end of the import rather than a wrong number, since a write
  naming a dropped column is a PostgREST rejection and not a silent no-op. **That is why the plan's
  edge case 4 insists the code change ships before the push and never after** — the dangerous order
  being the opposite of the usual one.

- [ ] **CD. Plan 85 — the public MyAnimeList proxies get a bound.** Signed off and built
  2026-12-15 (q1 (c), and every other question as recommended), so this line now has a body. It
  needs **a migration push and one function deploy**, both yours, and then two looks.

  **First, push and deploy.** The migration is
  `supabase/migrations/20261215000000_discover_cache_and_ceiling.sql` — it widens the `api_cache`
  key shape for a new `discover:` key space and creates `discover_call_quota` with its consume
  function. Then deploy **two** functions: `mal-discover` (the whole of this plan) and
  `delete-account` (it gained one explicit delete, because the new table keys on a bucket string
  rather than a `user_id` and so cannot ride its sweep loop).

  **Then the regression half, which matters more than the ceiling half.** Open Discover. The three
  sections — Popular This Season, Upcoming Next Season, All Time Popular — must fill exactly as
  they did before, "View All" must still page, and a search must still return results. **Failure
  looks like:** an empty section, a section that loads and then shows an error, paging that stops
  after the first page, or the sentence *"Too many Discover requests just now."* appearing during
  ordinary use. That last one would mean the ceiling is firing on a real user, which is the thing
  the whole derivation exists to prevent — report it rather than working around it.

  **Then, the same visit, open it a second time.** It should come up noticeably faster, because the
  season and ranking pages are now cached server-side and shared across every account.

  **Then the ceiling half, and this one is a shell command because it needs the anon key.** With
  `$ANON` set to `EXPO_PUBLIC_SUPABASE_ANON_KEY` and `$URL` to your project's functions URL, run
  this **twenty-five times** — a bare anon key, no user session, which is the shared bucket:

  ```bash
  for i in $(seq 1 25); do
    curl -s -o /dev/null -w "%{http_code}\n" -X POST "$URL/mal-discover" \
      -H "Authorization: Bearer $ANON" -H "apikey: $ANON" -H "Content-Type: application/json" \
      --data "{\"type\":\"search\",\"query\":\"frieren $i\"}"
  done
  ```

  Each line is one status code. **Expect roughly twenty `200`s and then `429`s for the rest.**
  (Twenty is the shared bucket's whole day, and a different query each time is deliberate — a
  repeat would be refused by nothing, searches never being cached.) **Failure looks like:** all
  twenty-five returning `200` (the ceiling is not firing at all — most likely the migration did not
  land, since the function fails *open* when it cannot reach the counter), or `429` from the very
  first call (the bucket was already spent, which only matters if it was not you who spent it).

  ⚠️ **It is a daily bucket and it does not reset until midnight UTC.** Once you have run this, the
  shared anon bucket is spent for the day — which costs nothing, since no part of the app uses it
  (Discover sits behind the Library gate, so every real visit carries a session). Your own account's
  allowance is a separate bucket of 900 and is untouched by the loop above.

  **What it will be, if the plan is signed in any building form:** Discover still pages normally
  after a function deploy — the **regression half, which matters more than the ceiling half** — plus
  one `curl` loop against `mal-discover` showing the refusal. ⚠️ **That second half needs the anon key
  in a shell and is therefore yours**, and it is the only clause of it a session could not run.

- [ ] **BZ. Plan 80 step 5 — a MAL link is now bound to the browser that started it; the push, the
  deploys and four real flows are yours.** Written 2026-12-11 (the letter was claimed 2026-12-10 by
  `prd/80` and carried no body until the PRD was signed and the code landed). **This is the security
  fix of the batch and the one with a real failure mode, so read the order before running anything.**

  **What it changes, in one sentence:** `mal-oauth-callback` used to attach MyAnimeList to an account
  on behalf of whoever finished MAL's consent screen; it now only *stages* the tokens, and a new
  `mal-oauth-finalize` commits them for a caller who can present both the secret the flow began with
  and a session for the right account.

  **⚠️ THE ORDER IS NOT ARBITRARY. Migration, then the app, then the functions.** Each step is safe
  to sit in for a while; two of the three orders are not.

  - The **migration** adds a table nothing writes yet and a nullable column nothing reads yet, so it
    changes no behaviour on its own and can be pushed days ahead. It must be first regardless: the
    new callback inserts into a table that would not exist.
  - **The app goes before the functions, and that is deliberate.** A *new* app against the *old*
    functions still works — `mal-oauth-start` simply returns no secret, the old callback still sends
    `linked=1`, and the app still has the branch that understands it. An *old* app against the *new*
    functions **silently fails to link**: the callback hands back a `finalize=` code the old app does
    not recognise, so it lands on the account screen with nothing linked and no error. So deploying
    the functions first is the one order that breaks the flow for real.

  **1. The suite and the typecheck**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** **1,888 tests in 117 suites**, all green, with `__tests__/oauthBinding.test.ts` holding
  **24**, `__tests__/bindingSecret.test.ts` **13** and `__tests__/pendingLinkTable.test.ts` **15**.
  Treat the total as a floor. **Failure:** any red, or any of those three files missing.

  **2. Push the migration.** `20261211010000_mal_pending_links.sql`.

  ```
  npx supabase db push
  ```

  **Pass:** the file is listed as applied, no error. **Failure:** anything about
  `mal_pending_links` already existing, or a permission error on `cron.schedule` — the migration
  re-issues the existing `prune-oauth-transients` job, and if that is refused, **stop and tell me**
  rather than editing it, because the job is shared with two other tables.

  **3. Deploy the app, before the functions.** Web is the Render static site; native is a Metro
  reload in dev or a rebuild for a real build — the binding store is plain JS, so there is no native
  module to link and no `npx expo run:android` strictly required unless you are testing a release
  build.

  **Pass:** the app loads as usual. Nothing about the link flow should look different yet — the old
  functions are still live and the old path still works. **Failure:** anything broken on load, which
  would be unrelated to this change and worth telling me about before going further.

  **4. Deploy the four functions, in one command.** One command so the window in which half the
  flow is new is as short as possible. `mal-oauth-finalize` is **new**, so this is the deploy that
  creates it.

  ```
  npx supabase functions deploy mal-oauth-start mal-oauth-callback mal-oauth-finalize mal-session-exchange --use-api --yes
  npx supabase functions list
  ```

  **Pass:** all four appear, with `mal-oauth-finalize` present for the first time. **Failure:** any
  one of them missing or unchanged — in particular, if `mal-oauth-finalize` is absent, **every link
  attempt will fail from this moment on** until it is deployed, so finish this step before moving on.

  **5. Four flows, in the app. None of these needs SQL.**

  **(a) Link MyAnimeList, on an account that already has it linked.** Open the account screen and
  link again (re-linking the same MAL account to the same app account is the ordinary path and is
  allowed — `mal-oauth-finalize` refuses only a MAL identity that belongs to a *different* app
  account). **Pass:** it completes and the account still reads as linked. **Failure:** the sentence
  "Couldn't finish linking MyAnimeList. Please start the link again." — that is the new refusal, and
  on this flow it should be impossible, so **stop and tell me**; it would most likely mean the
  binding secret is not surviving the round trip on your platform.

  **(b) The same thing on the other platform.** If (a) was on the phone, do it in the browser, or the
  reverse. **This clause is not padding:** the secret is kept in two completely different places —
  module memory on native, `sessionStorage` on web — and a platform whose store silently fails is
  the single most likely way this change breaks. **Pass:** completes on both. **Failure:** works on
  one and refuses on the other, which localises the fault immediately.

  **(c) Sign out, then "Continue with MyAnimeList".** The sign-in variant now also requires the
  secret, at `mal-session-exchange`. **Pass:** you end up signed in to the same account as before,
  with your library intact. **Failure:** "This login link has expired or was already used." on a
  first, prompt attempt — that is the binding check refusing a legitimate sign-in.

  **(d) Cancel at MAL's consent screen.** Start a link and press Deny (or close the popup/browser).
  **Pass:** "Linking MyAnimeList was cancelled." and nothing changes. **Failure:** a crash, a
  spinner that never ends, or a success message.

  **What this check cannot reach, stated rather than left implied — and the first item is the
  important one.**

  **It cannot test the attack, and it cannot test the part of the attack that is still open.**
  Reproducing the original defect needs two accounts and a second browser: start a link on account
  A, finish MAL consent as account B. That is doable but was not asked for here. More to the point,
  **prd/80 q1 accepted a residual risk that no check can close** — an attacker holds the secret for
  their *own* flow legitimately, so someone who has never linked MAL in this app can still have
  their tokens captured. The already-linked refusal in clause (a)'s note is the only mitigation, and
  it only bites when the victim had already linked here. **A clean pass on all four flows means the
  flow still works and the third-party variant is closed; it does not mean the hole is gone.**

  Also unreachable: the **atomic claim** on `mal_pending_links` (two simultaneous finalizes with one
  code, which cannot be produced by hand), the **ten-minute expiry** (short of waiting ten minutes
  mid-flow), the **already-linked refusal** itself without a second MAL account, and the
  **deploy-window** behaviour the order above exists to avoid — once all four functions are live
  there is no in-flight old row left to observe. Those are held by
  `__tests__/oauthBinding.test.ts`, `__tests__/pendingLinkTable.test.ts` and
  `__tests__/bindingSecret.test.ts`, whose own headers say what a green run does and does not prove.

- [ ] **BW. Plan 79 — the import's bounds are derived now; the deploy and one real import are
  yours.** Written 2026-12-06 (the letter was claimed 2026-12-05 by the PRD and carried no body
  until the code landed). **Three clauses: one command here, one deploy, one import.** The subject
  is what `mal-import` is *allowed* to ask for — a cap of 100 ids that could not possibly answer
  inside the platform's 150 s deadline, and a page loop with no bound at all.

  **1. The mechanical gate**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** 1,777 tests in 110 suites, all green, with `__tests__/importBudget.test.ts` holding
  **17** of them. **Failure:** any red, or that file missing. **⚠️ Treat that figure as a FLOOR, not an equality** — it was the total the day this check was written, and later plans add tests, so a higher number is a pass. As of 2026-12-11 the suite is **1,888 in 117**. Only a RED run, or the named file being absent or short, is a failure.

  **2. The deploy — and it is four functions, not one.** `_shared/malAuth.ts` changed, and it is
  imported by `mal-import`, `mal-oauth-callback`, `mal-oauth-start` and `mal-push`.

  ```
  npx supabase functions deploy mal-import mal-oauth-callback mal-oauth-start mal-push --use-api --yes
  ```

  **Only `mal-oauth-callback` executes the changed line** (the MAL token exchange now carries a 20 s
  timeout), and `mal-import` is the one that carries the new caps. The other two are redeployed to
  stay consistent rather than to gain anything, **so deploying `mal-import` and
  `mal-oauth-callback` alone is a legitimate choice** if you would rather leave the rest for your
  next deploy. ⚠️ `mal-oauth-callback` is the one function in the repo with `verify_jwt` off — that
  is deliberate and unchanged, but it means a broken deploy of it breaks sign-in, so if you are
  going to do one of these at a time, do that one when you have a minute to test clause 3.
  **Pass:** `npx supabase functions list` shows each one's version gone up by one.

  **3. One real import, against your own MyAnimeList account.** This is the only thing that
  exercises both phases end to end. Start an import the way you normally would. **Pass:** the same
  series count you had before, the progress bar moving in the same 25-id steps, and no new error.
  **Failure:** a lower count, an import that stops partway, or the "This app can import up to 5000
  entries" sentence — which should be impossible for a real library and would mean the page counter
  is wrong, not that your list is too long.

  **What this check cannot establish, stated plainly rather than left implied.** A budget's worst
  case is not reached by a healthy import, so **a pass means "unchanged", not "the bound works"**.
  The bound is the thing the suite proves; what you are confirming is that deriving it did not break
  the ordinary path. Two more limits: the page budget would need a library of over 5,000 entries to
  fire, and the 20 s token timeout would need MAL's token endpoint to hang — neither is something to
  arrange. And if you want to *see* the clamp rather than infer it, that needs a hand-built `curl`
  with the project's anon key asking for 60 ids; it was offered as a clause and declined for the
  reason `BE` records — a curl clause you cannot run is worth less than one you can.

- [ ] **BX. Plan 49 step 7 — the notice says two new things, and the device now remembers which
  notice it showed you.** Written 2026-12-05. **Two commands and a browser. No SQL, no deploy, no
  migration push, and nothing signed in.** Two halves: the words on the notice, which only you can
  read, and the fact that a record written in the new format reads back as an acceptance — which
  every test here proves against a string and none of them proves against real storage.

  ⚠️ **Do clause 2 before clause 3, and do not sign in at any point.** Clause 3 accepts the
  notice, which overwrites the record clause 2 is looking at, and there is no way back to the
  before-state. Signing in is covered under "what this cannot reach".

  **1. The suite and the typecheck**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** 1,760 tests in 109 suites, all green, with `__tests__/privacyNoticeVersion.test.ts`
  holding **4** of them and `__tests__/consentGate.test.ts` **80**. **Failure:** any red, or either
  of those two files missing.

  **2. Read the notice, signed out.** Start the web app and open it in a **private window** (so the
  device has no record of having shown you anything). You should get the privacy notice as the first
  screen. Read down it: between "Deleting it" and "Reporting a problem" there are now **two new
  sections** that were not there before — **"If you're a parent or guardian"** and **"If this notice
  changes"**. **What you are checking is whether they are true and whether they read as though a
  person wrote them**, because nothing else in this repo can check that. Specifically: the parent
  paragraph says this app asks nobody's age (it does not, and that is a decision — see below), names
  the report address as the route for a parent, and admits there is no settings screen; the change
  paragraph promises that a changed notice is shown to you again and that nothing is emailed.
  **Failure:** either section missing, a claim in them that is not true of the app, or wording you
  would not want standing as the notice.

  **3. Accept it, then reload.** Press "I understand — continue": you should land on the login
  screen. Now **reload the page** (same window, do not close it). **Pass:** the login screen again,
  with **no notice**. **Failure:** the notice a second time — which would mean the record this
  build writes is not one this build can read, and it is the one failure mode of the format change
  that no test can see, because the tests parse a string this app made in memory and never one that
  went through storage.

  **4. Optional, and the only clause that needs the developer console.** Before clause 3 (or in a
  second private window), paste this and reload:

  ```
  localStorage.setItem('animetracker-privacy-consent', '2026-11-01T00:00:00.000Z')
  ```

  That is a record in the **old** format — one bare timestamp with no version in it, which is what
  every device that ever accepted this notice is holding right now. **Pass:** the notice is shown
  **once** more, and after accepting it is not shown again. **Failure:** the login screen straight
  away (an old record credited with a notice it never displayed) or the notice on every reload (a
  record that can never be cleared).

  **What this check cannot reach, stated rather than left implied.** Three things. **Nothing signed
  in**, deliberately: since plan 49 step 6 the library-meta read names `privacy_notice_version`, and
  that column lives in a migration still pending on your remote — so a signed-in launch cannot
  complete at all until that push happens, and `BV`'s clause 2 ("land straight in the Library") is
  **no longer runnable** for the same reason. That is the known cost of building steps 6 and 7 ahead
  of the push, agreed when step 6 was built, and it is not a defect of this step. **Web only** —
  AsyncStorage is `localStorage` there and a real key-value store on Android, and the format change
  is the same code either way, but only one of them is being looked at. And **the age decision is
  not a thing to check, it is a thing to disagree with if you want to**: prd/35 q2 was answered (d),
  no age gate, after q1's re-read found MAL's own §11 numbers are the lines at which parental consent
  must be *verifiable* rather than minimum ages. If you would rather the app asked, that is a new
  plan and not a failure here.

- [ ] **BV. Plan 49 step 5 — the privacy gate changed shape; check it still lets you in.**
  Written 2026-12-03. **Two commands and one cold start. No SQL, no deploy, no migration push.**
  The subject is the one function that decides whether anyone sees the privacy notice, so the thing
  worth looking at is that nothing about *your* launch changed.

  **1. The suite and the typecheck**, at the repo root.

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** 1,737 tests in 108 suites, all green, with `__tests__/consentGate.test.ts` holding
  **71** of them. **Failure:** any red in that file or a typecheck error. **One red is expected and
  is not this step:** `the docs/research index stays complete` fails while
  `docs/research/react-native-accessible-descendants.md` sits unindexed — that is a concurrent
  session's file, untracked and not part of this commit.

  **2. Start the app as you normally do and go nowhere in particular.** An already-consented
  account (yours) should land straight in the Library, with **no privacy notice** and no spinner
  that never resolves. **Failure:** the notice appearing for an account that accepted it long ago,
  or appearing again after you accept it — a loop. That is the one way this change could bite, and
  it is invisible to every test above, because the tests read the decision and you are the only one
  who can see which screen it produced.

  **3. Optional, and cheapest on web:** open the app in a fresh private window, where the device has
  no record. **Pass:** the notice, then Accept, then the login screen — and if you sign in, the
  Library rather than the notice a second time. **Failure:** the login screen before the notice,
  which is the defect plan 34 existed to fix.

  **What this check cannot reach, stated rather than left implied.** Nothing yet writes or reads a
  notice version: the two columns exist only in a migration that is pending on your remote, and the
  device record is still one bare timestamp. So the comparison this step added is **not exercised by
  anything you can press** — plan 49 steps 6 and 7 are what make it observable, and this check is a
  regression check on the gate, not a test of the version. Behaviour is meant to be bit-for-bit what
  it was.

- [ ] **BU. Plan 51 step 3 — the test is written; the one thing it cannot prove needs your
  dashboard.** Written 2026-12-02. **Two commands and one read at the repo root, plus one optional
  query you may not be able to run.** The subject is the column grant that keeps your MyAnimeList
  access token out of a browser.

  **1. The suite and the typecheck.**

  ```
  npx jest && npx tsc --noEmit
  ```

  **Pass:** 1,683 tests in 108 suites, all green, and `__tests__/clientGrants.test.ts` is one of
  them with **14** assertions under four headings. **Failure:** any red, or that file missing.

  **2. Read the new test's rules and its ceiling.** Open
  [__tests__/clientGrants.test.ts](__tests__/clientGrants.test.ts). You are looking for two things.
  First, that the rules **fail closed** — they say "every client-role grant on `mal_accounts` must
  carry a column list, and that list must be a subset of three named columns", not "these particular
  bad statements are banned". The difference is whether a grant form nobody thought of goes red or
  slips past. Second, the boxed ⚠️ block, which says in the test itself that this reads files on
  disk and proves what the migrations *intend* — not what your deployed database does. **Failure:**
  a rule phrased as a list of known-bad forms, or a ceiling you have to infer from a pass.

  **3. Read guardrail #2 against the file it describes.** `CLAUDE.md`'s guardrail #2 names four
  mechanisms; open [20260807000002_mal_accounts.sql](supabase/migrations/20260807000002_mal_accounts.sql)
  and check that the four line numbers it cites — `:26`, `:36`, `:44-45`, `:208-209` — each land on
  the statement the guardrail says they do. **All four were wrong before today** (they still pointed
  where those statements sat before plan 51 step 2 added comment lines above them), so this clause is
  worth actually doing rather than assuming. **Failure:** a number landing on a comment or on the
  wrong statement.

  **4. The one that matters, and the one you may not be able to run.** Everything above confirms this
  repo is self-consistent. **None of it is evidence that a token is unreadable from a browser** — the
  remote is behind this repo's migration history, and nothing on this machine can read the live
  grants back (`supabase db dump` needs Docker, which is not installed here). If you can open the
  Supabase SQL editor, run this **as your own signed-in user, not as `service_role`**:

  ```sql
  select has_column_privilege('authenticated','public.mal_accounts','access_token','SELECT');
  ```

  **`false` is the pass.** **Failure is `true`** — which would mean the migrations in this repo are
  right and the deployed grants are not, and that is a different and much more urgent plan than this
  one. `prd/37`'s sign-off explains why this form beats reading `information_schema` directly: it
  tests the privilege-union property itself rather than the statement implementing it, and both
  `information_schema` privilege views filter to rows where your role is grantor, grantee or a
  member — so a connection that is none of those sees no rows and an "expect zero rows" passes for
  the wrong reason.

  **Report clauses 1 to 3 either way. Say plainly if clause 4 is not something you can run**, and it
  will be carried as owed rather than written off — this is the fifth check in this repo to hit the
  no-SQL limit, after `AU`, `AX`, `BB` and plan 66's two.

- [ ] **BT. Plan 50 step 4 — read five comments and say whether each one is true of the app you
  use.** Written 2026-12-02. **No device, no browser. Five short pieces of reading and one
  command.** This is the only check in `prd/36` that a test could never stand in for: every one of
  these sentences was syntactically perfect and factually false for three and a half months, and the
  only thing that catches that is a person who knows how the app actually behaves.

  **1. The five sites.** Open each, read the comment at the line given, and ask one question of it:
  *is this true of the app on my phone today?*

  - [app/series/[id].tsx:3-8](app/series/[id].tsx#L3-L8) — the Detail screen's header. It should say
    a write updates the cache first, commits to Postgres, and **rolls back on failure**. It used to
    say writes go straight to SQLite. **Pass:** it describes what happens when you tap a checkbox
    and the network is down.
  - [src/repositories/MalPushRepository.ts:3](src/repositories/MalPushRepository.ts#L3) — "everything
    else reads from MAL and writes only to its own Postgres rows". **Pass:** the contrast is still
    the right one — push is the single write path *out* of this app.
  - [src/domain/reconcileSeries.ts:17](src/domain/reconcileSeries.ts#L17) — one line, "before it's
    written to Postgres".
  - [src/domain/types.ts:3-5](src/domain/types.ts#L3-L5) — why the enums are string-literal unions.
    **Pass:** it now says *a text column*, names SQLite TEXT as the past and Postgres text as the
    present, and the fact it keeps — that the unions never had to change — reads as a better reason
    than the old one.
  - [src/account/accountRepository.ts:2-4](src/account/accountRepository.ts#L2-L4) — the file header.
    It used to promise "an app account gets sync once Phase 9/10 land", a future that was cancelled
    in August. **Pass:** it says an app account reads and writes Postgres directly.

  **Failure, for any of them:** a sentence still naming a mechanism that is gone, or a sentence that
  is now vague where it used to be specific. Being wrong is the defect; being empty is not the fix.

  **Two more that rode along, worth a glance but not the point.**
  [src/account/accountRepository.ts](src/account/accountRepository.ts)'s note on the session-derived
  hook and [src/account/guestMode.ts](src/account/guestMode.ts)'s `useIsGuest` are supposed to agree
  with each other now — one of them used to call it reactive and the other called it not, with the
  "not" resting on a storage API this app stopped using. And
  [supabase/migrations/20260807000000_series_schema.sql:3-11](supabase/migrations/20260807000000_series_schema.sql#L3-L11)
  is corrected in place, which is allowed for a comment and never for DDL.

  **2. The count that stops a fix from eating the history.** This is the clause with a **floor**, and
  the floor is the trap in this class: eight files mention SQLite or Drizzle *correctly*, as history,
  and each one tells a reader what changed and why the current shape is what it is. Deleting those
  would be a regression dressed as a cleanup.

  ```
  grep -rli "sqlite\|drizzle" src app supabase/functions --include=*.ts --include=*.tsx | wc -l
  grep -rni "to sqlite" src app supabase __tests__ --include=*.ts --include=*.tsx --include=*.sql
  ```

  **Pass:** the first prints **9** — the eight historical files plus `types.ts`, which kept its
  mention as history — and the second prints nothing at all. **Failure:** the first at **8 or
  below**, which would mean a correct historical comment went out with a false one, or the second
  printing any line.

  **What this check cannot reach, stated rather than left implied.** It is a read, so it is only as
  good as your memory of how the app behaves — and the one site where that matters most is the Detail
  screen's rollback, which you can only really confirm by having seen a failed tap undo itself. There
  is no test behind any of this and there cannot be: `prd/36`'s whole finding is that a false claim
  about a mechanism is invisible to a test. What *is* written down instead is the rule, in
  `CLAUDE.md`'s Conventions — cite a file that exists, or say the thing is gone — and the half of it
  that is mechanical is check `BS`'s test.

- [ ] **BS. Plan 50 step 3 — read the test that is supposed to stop a comment citing a file
  that is not there, and then try to get past it.** Written 2026-12-02. **Two commands and one
  piece of reading, all at the repo root, no device and no browser.** This is the one check in
  `prd/36` that is about whether a test *bites*, so the second command deliberately breaks the
  repo and puts it back.

  **1. The suite.**

  ```
  npx jest specsPointers
  ```

  **Pass:** 9 tests, all passing, and the last three are named
  `finds the census, not a fraction of it`,
  `every cited path exists, unless its sentence marks it gone or names a vendor version`, and
  `no comment sends a reader to "the plan doc"`. **Failure:** fewer than 9, or any red.

  **2. Break one citation and watch it fail.** This is the clause that matters — `prd/36`'s own
  words for a failed check here are *"an assertion that would still pass with the defect present"*,
  and the only way to know is to put the defect back.

  ```
  npx jest specsPointers
  git checkout -- src/domain/seriesGrouping.ts
  ```

  Between those two lines, open [src/domain/seriesGrouping.ts](src/domain/seriesGrouping.ts), find
  `src/api/malDataApi.ts` in the comment at the top (line 5), and change it to `src/api/dto.ts` —
  which is what it said until 2026-12-02 and is a file that has never existed. **Pass:** exactly
  **one** of the nine tests goes red, the path-existence one, and its message names
  `src/domain/seriesGrouping.ts -> src/api/dto.ts`. **Failure:** nothing goes red (the arm is
  theatre), or more than one does (it is entangled with something else). The `git checkout` line
  puts the file back; run `git status` after and expect a clean tree.

  **3. Read the derivation, which is the half a command cannot check.** Open
  [__tests__/specsPointers.test.ts](__tests__/specsPointers.test.ts) and read the header block,
  points 1 to 3 and the two paragraphs under them. **Pass:** every number in it says where it came
  from — 544 citations, 518 in `.ts`/`.tsx`, 26 in `.sql`, 11 dangling and all eleven exempt on
  purpose — and the one figure inside the test, the `toBeGreaterThan(400)` floor, has its reason
  beside it. **Failure:** a figure anywhere with no derivation next to it. That is the thing this
  repo has been bitten by twice already, which is why both of the old counts (34 and 47) were
  deleted in step 2 rather than updated.

  **What this check cannot reach, stated rather than left implied.** The arm runs over `.ts` and
  `.tsx` and **skips `supabase/migrations/`**, so a comment in a future migration can still cite a
  dead path with nothing to catch it. That hole is deliberate and the header says so: a migration is
  an append-only dated record, and its comments describe the schema at the moment it ran. The two
  dangling citations that live in migrations today were read by hand instead. And nothing here
  reaches **Class C** — a comment whose path is fine but whose *claim* is false, like the four that
  still say this app writes to SQLite. No test can; that is why step 4 ends in a read by you.

- [ ] **BQ. Plan 54 step 3 — how many shows on your MyAnimeList has this app been quietly
  dropping?** Written 2026-11-30. **This check IS the measurement.** `prd/40`'s whole sign-off
  turned on the fact that nobody knows the number: the app builds rows from MyAnimeList's `tv` and
  `movie` types only, so every ONA, OVA and special on your list has produced no row, no reconcile
  entry and — until this step — no mention at all. Whatever this check prints is the number the
  next decision gets made against, so **tell me the count and the titles even if the check passes**.

  **Reload the app** (a JS-only change, so a Metro reload is enough — no rebuild, and nothing to
  deploy). Then, on the Library: **⋯ menu → "Check for new shows"**.

  **What you should see.** It fetches, then draws one of two things:
  - If it found nothing new to add: **"You're up to date"**, and underneath it the second line
    reads **"Nothing new that this app can track."** rather than the old "No new shows on your
    MyAnimeList." — because a run that found three ONAs and could group none of them has not found
    nothing.
  - If it did find new shows: the usual checklist, with the notice **above** it, capped at five
    rows.

  Either way the notice is a bordered block reading **"N shows on your MyAnimeList couldn't be
  tracked"**, then one line per show — its title, an em dash, and what it is: `ONA`, `OVA`,
  `Special`, `Music video`, or `MyAnimeList didn't return its details` — and one sentence under
  them: *"This app tracks TV series and movies, so the rest are left out."*

  **If you see no notice at all, that is a result and not a failure.** It means every row on your
  list is a season or a film, and the answer to six rounds of asking is zero. Say so.

  **Failure looks like:** a show you know is a TV series or a film appearing in that list (the
  reason split is wrong — a tracked type must never be blamed on its type); a count that disagrees
  with the number of lines under it; "No new shows on your MyAnimeList." printed above a notice
  listing three of them; the notice saying **"Check for new shows"** will try them again for rows
  whose reason is a *type* (that sentence is only true for the "didn't return its details" rows);
  or the checklist being pushed off the screen by a notice longer than five rows.

  **One thing this check cannot reach, and it is not a defect.** The same notice is also on the
  **first-run** import screen, which stops on it after saving with a single "Go to my library"
  button. That screen only ever runs once per account and there is no way to re-trigger it from
  here without a fresh account, so what holds it instead is
  `__tests__/untrackedListEntries.test.ts`'s four screen assertions — that the notice is on both
  paths, that the import is stamped *before* the screen stops to show it, that the branch it stops
  on writes nothing, and that only the checklist screen caps the list.

- [ ] **BP. Plan 54 step 2 — does the exhaustiveness guard hold, and did anything move?**
  Written 2026-11-30. **Two commands, no device and no deploy** — this step changed how fifteen
  places answer "is this entry a season or a film" and fixed a status derivation, and its own PRD
  says it ends with a test run rather than a look, because there is nothing new on screen to see.
  Run both from the repo root:
  ```
  npx tsc --noEmit
  npx jest
  ```
  **Expected: `tsc` prints nothing at all, and Jest reports 1,626 passed in 105 suites** — 1,620
  in 104 before this step, plus the six in the new `__tests__/entryHalf.test.ts`. **Failure looks
  like:** any failing test, or any line out of `tsc`. A changed *count* is not a failure by
  itself (a concurrent session may have added tests), but a changed count with a failure in it is.
  **The thing this check is really for:** no existing expectation was edited, so 1,620 of those
  1,626 are the same figures that passed before the refactor — which is this step's criterion 6,
  *zero change for a library of seasons and films*. If a test that used to pass now fails, the
  routing changed behaviour somewhere the mutation bar did not reach.

  **Optional second part, and it is the guard itself.** The point of the step is that adding a kind
  can no longer compile silently. To see that: open `src/domain/types.ts`, change line 7 to
  `export type EntryKind = 'TV_SEASON' | 'MOVIE' | 'ONA';`, and run `npx tsc --noEmit` again.
  **Expected: exactly one error**, reading
  `src/domain/types.ts(45,35): error TS2345: Argument of type '"ONA"' is not assignable to
  parameter of type 'never'.` Then undo it with `git checkout src/domain/types.ts`. Before this
  step the same edit compiled clean and produced a show reading "Watched" with an unticked
  "Season 3" in it. **Failure looks like:** `tsc` saying nothing, which would mean the guard is
  not there.

- [ ] **BI. Plan 59 step 3 — does the screen stay quiet about a refresh nobody asked for?**
  Written 2026-11-29. **The same build and the same network-off state as `BG`, immediately after
  it** — one sitting, this one second, because it is the other half of the same decision: `BG`
  checks that a failure you *asked for* leaves the screen usable, and this one checks that a
  failure you did **not** ask for says nothing at all.

  **What to do, with the network off:** open "For you" → Recommended on an account that already
  has a stored list (if you have just run `BG`, you have one — turn the network on, let the list
  load, then off again), and **navigate away and back** so the screen hydrates from that stored
  list afresh.

  **Pass:** the stored list renders, **nothing new is said anywhere above it**, and the header's
  refresh icon is a **pressable button** rather than a spinner. The recompute that runs underneath
  on arrival is this screen's own idea, so its failure is not yours to be told about.
  **Failure looks like:** any error line on arrival, or a spinner that stays — the first means the
  flag is being ignored and an unrequested failure is speaking, the second means the catch is not
  clearing after the hydration path.

- [ ] **BG. Plan 59 step 2 — can "For you" be retried after it fails?** Written 2026-11-29.
  **A build of the app, and your network turned off** (the same method as check `T`). No deploy,
  no SQL, no MAL account. The app has to be rebuilt or reloaded first so that it is running this
  change — on web the dev server does **not** rebuild on a file change, so it has to be
  `npx expo start --clear`; on the emulator, pin the Metro URL after the relaunch. **Ask me to
  start either and I will, or start it yourself — I will not start a device or Metro without your
  say-so.**

  **Two observations, with the network off:**
  1. **A cold "For you" tab, Recommended, with nothing stored for this account.** It must reach the
     error view with its **"Try again"** button within a few seconds.
  2. **Then with a list on screen** (turn the network back on, let the list load, turn it off
     again), press the **refresh** icon in the header. The list must stay where it is, and the
     spinner that replaces that icon must **turn back into a pressable refresh button**.

  **Failure looks like:** still spinning after ten seconds in either observation, or a header that
  never gives the button back — that is the exact bug this step exists to remove, and before this
  change the only way out of it was to navigate away from the screen. **What this step deliberately
  does NOT do:** say anything about the failure in observation 2. The list stays, the button comes
  back, and no new line appears. That line is step 4, and if you see one now something is wrong.

- [x] **BF. PASSED 2026-11-29, the day it was written — 17 passed.** ~~Does the new decision
  module's test pass, and is it the file that was mutation-checked?~~ The user ran
  `npx jest __tests__/recomputeNotice.test.ts` and reported **17 passed**, the count the commit
  named — so the mutation result belongs to the file that is actually on disk, which is the only
  thing this check was for. **Step 2, built in the same sitting afterwards, changed one expectation
  in that same file** (the blank-cause/NONE row, which now expects the first-load sentence rather
  than the refresh one) **and added a seventh mutation; the total was still 17 and still green.**
  **Steps 3 and 4, later in the same sitting, took that file to 24** — seven file-level assertions
  over `recommend.tsx` (the catch and its one reporting funnel, the flag, which caller is a request,
  where `NONE` comes from, the failure line's own state, its order in the slot, and the `onRetry`
  lambda).
  Recorded rather than smoothed over: the pass belongs to the file as it was when it was run, and
  nothing re-runs it.

- [x] **BC. PASSED 2026-11-29, the day it was written — 61 passed.** ~~Does the new gate's test
  pass, and is it the file that was mutation-checked?~~ The user ran
  `npx jest __tests__/discoverRequest.test.ts` and reported **61 passed**, which is the count the
  commit named — so the fourteen-mutation result (each mutation caught, each failing only its own
  cases) belongs to the file that is actually on disk, which is the only thing this check was for.
  Plan 60 step 1 is closed; `BD` and `BE` are what is left of that plan.

- [ ] **BD. Plan 60 step 2 — after the deploy, does Discover still load everything it loaded
  before?** Written 2026-11-29. **A deploy, then the web app.** This is the check that would catch
  the gate refusing a request the app legitimately makes, which is the one way this plan can break
  something that worked. Deploy first — it is a live-project write, so it is yours to run:
  ```
  npx supabase functions deploy mal-discover --use-api --yes
  ```
  Then open Discover and look at four things: **Airing this season**, **Coming next season** and
  **All-time greats** each showing rows, and **one search** for a title you know exists returning
  results. Then press **View all** on any one row and scroll until it loads a second page.
  **Failure looks like:** any of the three rows empty, a search that finds nothing, an error line,
  or a second page that never arrives. Each of those means a legitimate value is being refused —
  and the error line, if you get one, will read *"Discover request is outside the accepted value
  space"*, which tells you it is the new gate and not the network.

- [ ] **BE. Plan 60 step 3 — is the refusal real, against the deployed function?** Written
  2026-11-29. **Two curl commands, after `BD`'s deploy** (this one proves nothing until that deploy
  has happened). Both values below are in `.env`: `EXPO_PUBLIC_SUPABASE_URL` and
  `EXPO_PUBLIC_SUPABASE_ANON_KEY`. The second command is there so a 400 cannot be mistaken for a
  broken deploy — run both, in this order:
  ```
  curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "<PROJECT-URL>/functions/v1/mal-discover" -H "Authorization: Bearer <ANON-KEY>" -H "Content-Type: application/json" --data "{\"type\":\"season\",\"year\":\"../../users/@me\",\"season\":\"x\"}"

  curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "<PROJECT-URL>/functions/v1/mal-discover" -H "Authorization: Bearer <ANON-KEY>" -H "Content-Type: application/json" --data "{\"type\":\"ranking\",\"rankingType\":\"all\"}"
  ```
  **Pass:** the first returns **HTTP 400** with the body
  `{"error":"Discover request is outside the accepted value space"}` and **no MyAnimeList JSON of
  any kind**; the second returns **HTTP 200** with a `data` array of anime. **Failure looks like:**
  a 200 or any MAL JSON on the first (the gate is not there, or not deployed), a 500 on the first
  (it is being refused by something else, somewhere later), or a 400 on the second (the gate is
  refusing a request the app really makes, which is `BD`'s failure seen from the other side).

- [ ] **AB. Plan 70 — do twelve accessibility props finally reach the browser?** Written
  2026-11-26. **A browser with DevTools, at a wide window.** No dashboard, no SQL, no deploy, and
  **no code to edit** — but it is all reading, not looking.

  ⚠️ **The low letter is not a mistake**, same as `AC`'s: `AB` was reserved on 2026-11-23.

  ⚠️ **Nothing should change on screen, in either register, and that is itself a clause.** If any
  chip, row, tab or sidebar link looks different after this, that is the failure, not the pass.

  **What was wrong.** Twelve props across ten files were writing accessibility state and hints in a
  form **react-native-web throws away before it reaches the page** — `accessibilityState` and
  `accessibilityHint` are both absent from its forwarded-prop allowlist. So on the web build every
  checkbox, radio, tab and filter chip in the app conveyed its checked/selected state by colour
  alone to a screen reader, and the long-press-to-remove gesture — stated in exactly one place in
  the whole app — was announced nowhere. All twelve worked on the phone the entire time, which is
  why nothing ever looked broken.

  **How to read an attribute.** Right-click the control → **Inspect**. DevTools highlights one
  element in the Elements panel; the attributes are on that line. You are reading the element, not
  the screen — same as `AA`'s four clauses.

  1. **A checkbox row.** Open a show in your library and inspect one season's row (the part with
     the tick box, not the title). **Expected:** `role="checkbox"` and `aria-checked="false"`.
     Tick it, and the same element now reads `aria-checked="true"`. **Failure looks like:** no
     `aria-checked` attribute at all, or one that does not change when you tick.
  2. **A filter tab in the sidebar column — wide window.** At a wide window the Library has a
     column of filter rows (All, Watching, Watched…). Inspect the **active** one. **Expected:** `role="tab"` and
     `aria-selected="true"`. Now inspect an **inactive** one. **Expected:** `role="tab"` and **no
     `aria-selected` attribute at all.** That asymmetry is deliberate and is the one thing here
     most likely to look like a bug: a tab with no attribute already counts as unselected, so
     saying so again adds nothing. **Failure looks like:** `aria-selected="false"` on the inactive
     one (harmless but not what was decided), or nothing on the active one.
  3. **A navigation link.** Inspect the sidebar entry for the page you are on. **Expected:**
     `role="link"` and `aria-current="page"`. Inspect another entry: **no `aria-current`.**
     **Failure looks like:** `aria-selected` anywhere on these — it is not a valid attribute on a
     link, and it is what they used to try to say.
  4. **A chip — and this one needs the window NARROW.** Drag the browser narrow enough that the
     Library swaps to its phone layout, with the row of status chips under the header (the same
     swap `AQ` and `AR` ask for). Inspect an unselected chip. **Expected:** a real `<button>`
     element with `aria-pressed="false"`; tap it and the same element reads `aria-pressed="true"`.
     **Failure looks like:** no `aria-pressed`, or `aria-checked`/`aria-selected` on a `<button>`.

     **Why the width matters, so you do not hunt for it wide:** at a wide window the Library draws
     that filter set as the `role="tab"` column from clause 2 instead, and the Series Detail status
     chips wide are `role="radio"` (so they carry `aria-checked`, not `aria-pressed`). Three roles,
     three attributes, one component — that is the whole of this plan's hardest part. If you would
     rather stay wide: open a show, pick **Dropped**, and the reason chips in the sheet that opens
     are `aria-pressed` buttons too.
  5. **The one chip that must say nothing.** Recommendations → **For you** → Recommended → tap a
     card, then inspect one of the "Plan to watch / Watched / …" chips on that preview screen.
     **Expected:** a `<button>` with **no `aria-pressed` attribute**. Those chips add a show; they
     are not toggles, and claiming a pressed state would be a lie about what they are.
  6. **A label that now carries its action.** Inspect a Library row (the whole card, not the
     cover). **Expected:** its `aria-label` ends with **"long press to remove"** — and the same
     four words whether you are looking at the list register or the grid register. **Failure looks
     like:** two different wordings on the two registers, or the old ten-word sentence "Opens the
     series. Long press to remove it from your library." anywhere.
  7. **The props that should be nowhere.** In DevTools press **Ctrl+F** inside the Elements panel
     and search for `accessibilitystate`, then `accessibilityhint`. **Expected:** no matches on any
     screen. They never reached the DOM, which was the whole defect, so this clause is really
     "nothing new leaked" rather than a removal you can watch.

  **Worth knowing so you do not report it:** `accessibilityState` deliberately survives in **one**
  source file (`AppChip.tsx`) and you cannot see it in the browser. It is there for phones, where
  `aria-pressed` does nothing at all — the one place in the app where the two platforms genuinely
  need two props. The test records it as deliberate so nobody deletes it later.

- [ ] **AC. Plan 71 — does a failed summary fetch still claim the show has no summary?** Written
  2026-11-26. **Three places you can see, and a one-line edit you then undo.** No dashboard, no
  SQL, no deploy. (The fix lands at four places; the fourth cannot be opened by hand — step 4.)

  ⚠️ **The low letter is not a mistake.** `AC` was reserved for this plan on 2026-11-23, before
  `AD`–`AT` were written, which is why it sorts near the top of a list its date does not match.

  ⚠️ **This one cannot be run by turning the network off, and that was checked rather than
  assumed.** Going offline makes the *whole* Series Detail screen say "Couldn't load your library."
  within seconds of a cold start — before you can tap anything — and the preview screen is only
  reachable through Discover, which needs the network to answer at all. So the failure has to be
  manufactured, exactly as plan 63's deleted row and plan 64's invalid secret were.

  **What was wrong.** Two functions caught every failure and returned the same value a *successful*
  fetch returns for a show MAL simply has no summary for. So three places printed **"No summary
  available."** — the app's wording for a genuine absence — about a request that had failed, and two
  more silently left out a summary the show actually has. A 429, a timeout, a wrong API key and a
  dropped connection all read as a confident fact about the show. Nothing offered a retry.

  1. **Make the fetch fail.** Open `src/repositories/apiCache.ts`, find `getAnimeDetailCached`, and
     add one line as the first line of its body:
     ```ts
     throw new Error('forced failure for CHECK AC');
     ```
     Save and let the app reload. **This line must not be committed** — step 5 puts it back.
  2. **Series Detail, the summary under the hero.** Open any show in your library. **Expected:** in
     place of the summary paragraph, one muted sentence and a **"Try again"** button.
     **Failure looks like:** no summary section at all (the old behaviour — silence), or the
     paragraph area simply empty.
  3. **A season's title popup.** Tap a season's title on that same screen. **Expected:** no cover
     box, the same sentence, and a "Try again". **Failure looks like:** the words *"No summary
     available."* or *"No summary available for this one."* — that is the sentence this whole plan
     exists to stop a failure from printing — or a spinner that never ends.
  4. **The preview screen's banner blurb.** Recommendations → **For you** → Recommended → tap a
     card. **Expected:** where the three-line summary sits on the blue banner, the sentence and a
     "Try again", both **legible against the gradient** — pale, like the genres line above them,
     not grey-on-blue. **Failure looks like:** nothing there at all, or text you have to squint at.

     **Not checkable by hand, and recorded so you do not go hunting for it:** that screen also has
     a full-summary dialog, and the only thing that opens it is tapping the blurb — which the
     failure line replaces. So the dialog's own version of this sentence cannot be made to appear.
     `prd/57` counted those two as sites that print the false sentence; they could not, before this
     plan or after it. The tests are the only evidence for that branch, and the code comment on
     `synopsisDialogBody` says so.
  5. **Put the line back and confirm a retry recovers.** Run:
     ```bash
     git checkout src/repositories/apiCache.ts
     ```
     Let the app reload, then go back to **one** of the places above and press **"Try again"**.
     **Expected:** the real summary appears in its place. **Failure looks like:** the sentence
     staying put, or the button doing nothing at all.

  **The sentence you should see** is *"Couldn't load this summary just now."* at all four places —
  or, if you happen to be genuinely offline, *"Can't reach the server. Check your connection and
  try again."*, which is the one failure the app can actually name. Two different wordings for the
  same failure at two different places is itself a failure of this check.

  **Still expected, and not a bug:** a show MAL genuinely has no summary for still says **"No
  summary available."** That half has to keep working — it is the right answer to a real case, and
  the whole plan is that the two stopped being the same thing.

- [ ] **BA. Plan 53 step 2a — does the glossary now tell you which `kind` you are looking at?**
  Written 2026-11-27. **A read of two documents. Nothing to run, nothing to deploy, no device, no
  SQL — and no behaviour changed anywhere**, which is this plan's whole point.

  **What it is.** The word *kind* names two unrelated things in this codebase. An **entry's** kind is
  its season-or-movie (`series_entries.kind`, a stored column constrained to `'TV_SEASON'` or
  `'MOVIE'`). A **status'** kind is the discriminant of the six-status union in
  `src/domain/seriesStatus.ts`, which is never stored at all. Nothing said so anywhere — and
  `GLOSSARY.md` actually *reserved* the word for the entry's meaning while the code used it both
  ways, which is the contradiction this step removes. It is declared rather than renamed because the
  side that could cheaply be renamed has no better name available: `type` and `state` are both
  already taken by database-backed vocabulary.

  1. **`GLOSSARY.md`, the header.** Read the first three paragraphs. **Expected:** after the
     *Watched*-in-two-namespaces paragraph there is now a second one declaring *kind*, and it says
     plainly that this is **not** the same phenomenon — *Watched* is one concept in two scopes,
     *kind* is two concepts sharing a field name. **Failure looks like:** the two reading as if they
     were the same kind of thing, which would make the glossary wrong in a new way.
  2. **`GLOSSARY.md`, the **Status** entry** (in "A series' status"). **Expected:** one added
     sentence saying the union is discriminated on a field named `kind`, and that it is never an
     entry's season-or-movie. **Failure looks like:** more than that — this file is a vocabulary and
     is meant to stay free of implementation detail.
  3. **`GLOSSARY.md`, the **Half** entry.** **Expected:** its `_Avoid_: category, kind` line is
     still there, untouched. It is deliberately kept: it stops *kind* being used for **Half**, which
     would be a third meaning and a genuine error.
  4. **`docs/agents/domain.md`, "Use the glossary's vocabulary".** **Expected:** the list now says
     **three** pairs rather than two, the third being `kind`, plus a short paragraph on a
     measurement trap — that `ManualStatus` and the status union share four of their *values*
     character for character, so a grep for `'DROPPED'` cannot tell a stored override from a derived
     status. **Failure looks like:** the lead still saying "Two pairs" (the list and its count
     disagreeing is exactly the drift this plan is about), or the third pair present in one file and
     missing from the other — the glossary is reached *through* this file, so a declaration in only
     one of them is invisible to the skills that read them.

  **What this check cannot tell you, and it is not a shortfall to be fixed later.** Nothing about
  the app changed, so there is nothing to press and nothing to see. The evidence that no behaviour
  moved is the suite and the typechecker, both green in the commit, with **no expected figure
  edited** — that last part being the criterion: a changed expectation in this plan would mean
  something was renamed when nothing was supposed to be.

  **Still open on this plan after you read it:** step 3, a pointer test, **and it only gets written
  if it can be made to fail for the right reason** — by removing the declaration from each file
  separately. If it cannot, the signed answer is that it is not written at all, because a test over
  prose that cannot fail is theatre. Step 4 then closes the carried entry in `build_plan.md`.

- [ ] **BB. Plan 62 — does the deletion sweep now cover every table, and does the prune job exist?**
  Written 2026-11-27. **One migration push from this machine, and nothing else.** No app, no
  dashboard, no device. ⚠️ **It is the same push `AX` asks for** — read that one first.

  **What changed, in plain terms.** When you delete your account, the function deletes your login
  (which cascades your rows) and then sweeps a hand-written list of tables as a belt to that
  braces. The list named **eight** tables. The schema has **eleven**, ten of them keyed to an
  account. Two had been missing since they were created: `mal_oauth_sessions` and
  `mal_session_handoffs`, the two short-lived rows that carry a MyAnimeList sign-in from one step
  to the next.

  **Nothing was leaking**, and that matters for how to read this: both missing tables delete
  themselves when the login goes, and the rows hold no name, no email, no MyAnimeList id and no
  token — just a one-time code, a spent verifier and some timestamps. What was wrong is the
  *promise*: the function's own comment says the sweep exists so deletion does not depend on those
  cascades staying as they are today, and it failed at that for two tables out of ten. And because
  the app tells you a deletion was clean based on that same list, **you were being told it was clean
  about tables nothing had looked at.**

  **One of the two cannot be fixed by listing it, and that is the other half of this plan.** A
  "Continue with MyAnimeList" sign-in starts before you have an account, so its row has no owner
  recorded. A row with no owner is deleted by nothing — not by the cascade, not by the sweep. **Every
  MyAnimeList sign-in you have ever started has left one behind.** Those are now removed by age
  instead: a new daily job, `prune-oauth-transients`, deletes anything more than a day past its
  expiry at 04:00 UTC, alongside the cache prune that already runs then.

  **Already done, and you do not need to check it:** I deployed `delete-account` and read the
  version back — `npx supabase functions list` shows it **ACTIVE at version 5**, updated
  2026-11-27. So the new list is live. The 1,466 tests pass, including a new one that derives the
  table list from the migration files and fails if a per-user table is ever added and the sweep is
  not.

  **What is yours is the push**, because the prune job is a migration:

  ```bash
  npx supabase db push --remote
  npx supabase migration list --remote
  ```

  **Expected:** the push applies **three** migrations in order —
  `20261125000000_series_drop_reasons`, then `20261126000000_api_cache_write_provenance`, then
  `20261127000000_prune_oauth_transients` — with no error, and the list then shows **25 on both
  sides with no drift**. **Failure looks like:** any error from any of the three, or local and
  remote disagreeing afterwards. `--remote` is **not optional**: without it these commands target a
  local Docker stack that does not exist on this machine and fail with
  `ECONNREFUSED 127.0.0.1:54322`.

  **Tell me which line of output belongs to which file**, because this is three plans' checks in
  one push: the first is `AM`'s re-run, the second is `AX`'s, and the third is this one's.

  ✅ **`AX`'s ordering worry is spent and you do not need to weigh it any more.** `AX` asked you to
  decide *when* to push, because `20261126` stops the app from warming two cache key spaces and
  nothing refilled them until plan 61 step 4 deployed. **Step 4 has since landed and been deployed**
  (that is `AZ`). So there is no longer a reason to hold this push.

  ⚠️ **What this cannot establish — the same gap as `AX`'s second half and `AU`'s.** The check as
  signed off was yours in the SQL editor: count the expired rows in both tables, run the prune's
  delete by hand, count again and see zero, plus
  `select count(*) from mal_oauth_sessions where user_id is null` falling. **You cannot run SQL on
  this project**, so what the push establishes is that the job was *created* exactly as declared —
  a migration is recorded only once its statements commit. It does **not** establish that the job
  has ever fired, or that one row has ever been deleted by it. **No row has been observed to go.**
  That is the same shortfall as `prd/52` q1's open question about whether the monthly-sync job has
  ever run at all, and it is the same unanswered question underneath: **what replaces a SQL-editor
  read on this project is a decision for you, not something a session should keep working around.**

  🔍 **And one thing a green test must not be read as proving, written here because it is easy to
  get backwards.** The new test compares the list against the tables the migrations declare. Under
  this change both missing tables are listed, so **it goes green** — while the defect that actually
  leaves rows behind, the owner-less row, is invisible to it. A future table with the same shape
  would re-create this exact bug with that test still passing. The test's own header says so, and
  it is why the prune is a separate half rather than a tidy-up.

- [ ] **AZ. Plan 61 steps 4+5 — does the cache still warm itself, now that only the server can
  write it?** Written 2026-11-26. **Three deploys, then ordinary use.** No SQL. It is the check for
  two steps at once, because they had to land together.

  ✅ **THE THREE DEPLOYS WERE RUN 2026-12-06** — `mal-anime-detail` (now v9), `mal-recommendations`
  (v8) and `mal-import` (v14), each with `--use-api --yes`, **no build failure on any**, all three
  `ACTIVE` in `functions list`. They were run in the same sitting as the migration push above and
  **immediately after it**, because this entry's ⚠️ and `AX`'s are the same warning from two sides:
  the migration makes `detail:`/`recs:` client-unwritable and only these functions refill them, so
  the gap between the two is a window where nothing warms that cache. **The window was minutes, not
  days.** What is left of this check is yours: clauses 1-3 below, which are looks at Discover and
  Recommendations and cannot be run from here.
  ⚠️ **One side effect worth knowing, because this check did not cause it and will be blamed for
  it**: `mal-import`'s bundle carries `_shared/malAuth.ts` and `_shared/importBudget.ts`, so this
  deploy also put **plan 79's steps 1-5** live on that function — the 50-id details cap, the 5-page
  list budget with its 413, and `postToken`'s 20 s timeout. That is one of check `BW`'s four
  functions already deployed, and `BW` clause 2 should be read against that.

  **What changed.** The two Edge Functions that serve anime details and MyAnimeList's
  "you might also like" lists had **no cache at all** — only the import did. They have one now, and
  the app stopped writing those two key spaces itself, because a shared table that any account can
  write is not somewhere a MAL response should come from. The app still **reads** the cache, which
  is what keeps a warm lookup fast.

  ⚠️ **The deploy and the app build go together.** With the new app code running against the old
  deployed functions, **nothing** refills those two key spaces — the app no longer writes them and
  the old functions do not either. So deploy first, or at the same time:

  ```bash
  npx supabase functions deploy mal-anime-detail --use-api --yes
  npx supabase functions deploy mal-recommendations --use-api --yes
  npx supabase functions deploy mal-import --use-api --yes
  ```

  The third is there because all three bundle the same shared cache helper, which this plan
  generalised. **A build failure on any of them is itself a result** — tell me which one and what it
  said.

  1. **Discover still shows shows.** Open Discover. **Expected:** the sections fill as usual.
     **Failure looks like:** empty sections, an error, or tiles with no titles — which would mean
     the new cache-first path is returning something the app cannot read.
  2. **A second visit is not slower.** Leave Discover, come back. **Expected:** it comes up at least
     as fast as the first time, and ideally faster. **Failure looks like:** every visit taking the
     slow first-visit time forever — that is the cache never being written, which is the one real
     risk in these two steps.
  3. **"For you" still ranks, and refresh still refreshes.** Open the **For you** tab, then use its
     refresh. **Expected:** a list, and a refresh that visibly re-fetches rather than returning
     instantly with the identical list. **Failure looks like:** an empty list, or a refresh that is
     instant and unchanged — the second would mean the fresh-read flag is not reaching the function
     and you are being served month-old data.

  **What this check does NOT cover, stated rather than glossed:** **no import was re-run.** The
  import's two call sites are unchanged and the deploy above is the only thing that proves its bundle
  still builds; a full re-import would mean signing in afresh and pulling your whole list again, and
  nothing in these two steps changes what it does. If you ever do re-import, that is the stronger
  evidence. `AZ` is also **independent of `AX`** — the function writes as `service_role` whether or
  not the policy migration has landed — so the two can be done in either order.

- [x] **AY. PASSED 2026-11-26, the day it was written — you read §6 and all five claims match.**
  **One thing this pass does NOT establish, and it is not to be rounded up later:** §6's first
  bullet still says the sweep *is* scheduled, with no caveat, so the pass says the spec matches the
  sweep's *behaviour* — not that the scheduled job has ever fired. That is still plan 66 step 1's to
  settle, and step 4's to write down.
  Plan 66 step 5 — does `SPECS.md` §6 describe the sweep you actually have? Written
  2026-11-26. **A read, and nothing else.** No app, no deploy, no dashboard, no device, no SQL.

  **What changed.** Plan 66 gave the monthly sync two things it did not have — isolation (step 2: one
  failure no longer ends the sweep) and a time budget (step 3: it can now stop early with nothing
  broken) — and **§6 described neither**, so the spec said a failed sweep was an error and said
  nothing about a sweep running out of time. Two new bullets, plus three amendments to the existing
  "Check for new seasons" bullet. No code was touched in this step.

  **What to read.** Open `SPECS.md` and find **§6. Monthly sync (server-side)** — it is seven
  bullets. Read it once end to end, then say whether these five claims match what you believe the
  app does:

  1. **A partial result is normal, not an error.** One series' failed write costs that series (it is
     counted as "not fully checked" and the walk goes on); one account's failure costs that account
     and the rest are still swept — with the caveat stated in brackets, that account-level isolation
     is the *scheduled* run's, and on the button there is one account so a failure is still an error
     on your screen.
  2. **A 120 s deadline, for both callers**, absolute per run — the scheduled run hands the same one
     deadline to every account rather than giving each a fresh 120 s — checked between series and
     never mid-request, so the worst overshoot is one in-flight MyAnimeList call. And that the
     number is **chosen here, not taken from the platform**.
  3. **What the logs may say.** A `series_id` or `mal_id`, a status or error code, and the account's
     **ordinal position** — never a `user_id`, which is the no-PII-in-logs rule, and which is why the
     accounts are read in order at all.
  4. **A run that stopped early with nothing broken gets its own sentence** — *"The check stopped
     early."*, plus the new-seasons count if it found any, plus *"Try again later."* — and it does
     **not** say "No new seasons found", because the sweep never looked at the rest of your library.
     This is the sentence `AV` has you produce on purpose.
  5. **`accountsFailed` is never said aloud** on the button path, deliberately — it is only ever 0 or
     1 there, and a sentence about accounts would be about something your screen has no notion of.

  **Expected:** all five read as true of the app, and nothing plan 66 built is still missing from §6.
  **Failure looks like:** a sentence that describes behaviour you have not seen (say which), or
  something you know the sweep now does that §6 still does not mention.

  **One thing deliberately NOT changed, so you do not read it as an oversight.** §6's first bullet
  still says the sweep *is* scheduled by `20260808000000_monthly_sync_cron.sql`, with no caveat.
  Correcting what that migration implies is **plan 66 step 4**, and step 4 waits on **step 1** — a
  read in the SQL editor you cannot run. So §6 is still silent on the open possibility that the
  scheduled job has never fired, and that silence is step 4's to close, not this step's.

- [ ] **AX. Plan 61 step 1 — can a signed-in stranger still overwrite the shared anime cache?**
  Written 2026-11-26. **One migration pushed from this machine.** No app, no dashboard, no device.

  ✅ **THE PUSH WAS RUN 2026-12-06, at the user's instruction, and its own figures were stale.**
  This check expected **two** migrations and *24 on both sides*; by 2026-12-06 four were pending, so
  the push applied **four** — `20261125000000_series_drop_reasons`, `20261126000000_api_cache_write_provenance`,
  `20261127000000_prune_oauth_transients`, `20261203000000_privacy_notice_version` — in that order,
  **no error on any**, and `migration list --remote` then read **26 local, 26 remote, none pending**.
  The two this check names are the first two; the other two belong to plans 62 and 49 and are
  recorded under `BB` and `BX`. **So the expected numbers here are superseded, not failed** — a
  migration check's figures go stale the moment another migration is written, which is why
  `build_plan.md` says to re-measure the remote before writing them.
  ⚠️ **`db push` now defaults to the LOCAL stack**: without `--remote` it fails with
  `ECONNREFUSED 127.0.0.1:54322`, exactly as this entry warned, and the CLI prints
  *"pass --remote for AnimeTracker"*. `--linked` still works but is deprecated. Agent runs also need
  `--yes`.
  **What this still does NOT establish is unchanged**: a clean push proves the two policies exist as
  declared and **not** that either refuses anything. The insert pair needs a SQL session nobody here
  has. Do not write this up later as though a refusal had been observed.

  **What changed.** `api_cache` is one table shared by every account. Its two write policies said
  `with check (true)`, so **any** signed-in account — including a guest, which needs no email
  address — could replace any row's contents, and the two worst rows to replace are the ones holding
  a MyAnimeList response word for word: `detail:` (which carries `related_anime`, read when your
  series tree is built, so a poisoned row outlives itself in rows you keep) and `recs:`. Those two
  are now **service_role only** — writable by the Edge Function that made the MAL call and nothing
  else. `browse:` and `resolve:` stay client-writable, because `resolve:` is computed on the device
  and cannot move; that residual is written into the migration's header.

  ⚠️ **Decide this first, because it is yours and not mine.** Nothing refills `detail:`/`recs:`
  between this migration landing and **step 4** deploying the server-side write. The refused write is
  **silent** by design, so the symptom is Discover and Recommendations going slow again — back to
  fetching everything every time — not an error anywhere. Two defensible choices: push now and live
  with that until step 4 lands, or **hold the push, let me build steps 2–4, and then push once.**
  Steps 2 and 3 are pure code with no checks of their own, so holding costs little.

  🚨 **AND READ THIS BEFORE YOU PUSH, because it changes what the push will do.** I measured the
  remote list while working out this check's expected numbers, and **`20261125000000_series_drop_reasons`
  is NOT applied on the remote.** Twenty-two are applied (through `20261124000000`); that one and
  this new one are both pending. **That contradicts `AM`, which is ticked here and in
  `build_plan.md` as "23 applied on both sides with no drift" on 2026-11-25** — so either that push
  did not reach this project or the report was about something else. The measurement is
  `npx supabase migration list --remote`, run 2026-11-26, and it is quoted in the commit.

  **Why it matters more than a bookkeeping slip:** the client's library read names `drop_reasons` in
  its column list (`src/repositories/seriesMapping.ts`:54), and plan 40 step 3 shipped that. If the
  column is genuinely absent, **any build from `master` cannot read the library at all** — so if the
  app is working for you today, you are running an older bundle. Pushing fixes it; **not pushing
  leaves it broken for the next build**, which is a reason to push that has nothing to do with plan
  61.

  When you do push it:

  ```bash
  npx supabase db push --remote
  npx supabase migration list --remote
  ```

  **Expected:** the push applies **two** migrations — `20261125000000_series_drop_reasons` first,
  then `20261126000000_api_cache_write_provenance` — with no error, and the list then shows
  **24 on both sides with no drift**. **Failure looks like:** any error from either (a policy name
  that does not exist, a syntax error, a constraint the backfill violates), or a list where local
  and remote disagree afterwards. `--remote` is **not optional**: without it these two commands
  target the local Docker stack, which does not exist on this machine, and fail with
  `ECONNREFUSED 127.0.0.1:54322`.

  **Tell me which of the two migrations each line of output belongs to**, because they are two
  plans' checks in one push: the first is `AM`'s, re-run, and the second is this one's.

  **What this cannot establish, and it is the same gap `AF`'s second measurement left.** A migration
  is recorded only once its statements commit, so a clean push proves the two policies exist exactly
  as declared — and **not** that one of them refuses anything. The check as signed was an insert
  **pair** in the SQL editor: `insert into public.api_cache (key, json) values ('detail:v5:1',
  '{}'::jsonb)` must be **refused**, and `('browse:v1:ranking:all:0', '[]'::jsonb)` must **succeed**.
  The pair matters — a refusal on its own would pass for the wrong reason if the whole table had
  become unwritable. You cannot run SQL against this project, so **no refusal has been observed
  behaviourally**, and this must not be written up later as though it had been. If you ever do get a
  SQL session, those two lines are at the bottom of the migration file.

- [ ] **AW. Plan 65 — does the app still poll the server once a minute for nothing?** Written
  2026-11-26. **Your dev server and a browser network panel, five idle minutes.** No deploy, no SQL,
  no code to touch. **I will not start Metro — say the word and I will, or start it yourself.**

  **What changed.** `src/repositories/realtime.ts` invalidated the library every 60 seconds for the
  life of the process, whether or not anything had happened — and because that invalidation matched
  the `['library', userId]` **prefix**, each tick marked five queries stale: the library, its
  counts, the taste profile, the stored "For you" list and your share link. So three to five
  `rest/v1` requests a minute while the app sat idle, and the share dialog could never be served
  from cache. The backstop now fires only when a gap is **known** to have happened: once whenever
  the Realtime channel rejoins, and on a 60 s timer **only while the channel is down**.

  1. **The idle minutes.** Open the app on web, visit **Library**, then the **For you** tab, then
     come back. Open DevTools → Network, filter to `rest/v1`, and leave it completely alone for five
     minutes. **Expected: no new requests at all** once the screens have loaded. **Failure looks
     like:** requests arriving on a regular beat — three, five or six a minute is the old behaviour
     exactly.
  2. **The data still arrives.** Now change something from somewhere else — a second device, or the
     Supabase table editor — and watch the idle tab. **Expected:** it updates within about two
     seconds. **Failure looks like:** nothing arriving, which would mean the backstop was removed
     without its replacement working.
  3. **The launch, which is the regression to watch for.** Reload the tab and watch the same panel.
     **Expected:** one library fetch. **Failure looks like:** two, back to back — that is the
     channel's *first* subscribe being mistaken for a rejoin, and it would undo what the persisted
     cache bought.

  **One thing this check cannot do, stated rather than glossed:** the "before" number is gone. The
  change is local, not deployed, so the old once-a-minute behaviour now only exists in
  `git stash` — unlike `AS`, there is nothing installed to read it off. The five-a-minute figure in
  the plan is derived on paper from how many queries are mounted, not measured, and **step 1 above
  is the whole check**: zero is the claim. If you want to see the before, I can stash the change for
  one run — ask, do not assume it is worth it.

- [ ] **AV. Plan 66 step 3 — when the sweep runs out of time, does it admit it?** Written
  2026-11-26. **One constant edited, two deploys, two presses, no SQL.** It is the check that asks
  you to break something on purpose and then put it back — the same shape as `AC`.

  **What changed.** The sweep had no time limit of its own: it ran until it finished or until the
  platform cut it off, and a run the platform cut off looked, from the app, exactly like a run that
  found nothing. There are now two budget constants in
  `supabase/functions/mal-monthly-sync/index.ts`, **both 120 s**, checked between series. A sweep
  that spends its budget stops itself and says so.

  **Do `AU` first — it is step 1 and 2 below with the constant left alone.**

  1. **The normal press.** Deploy as it stands and press "Check for new seasons":
     `npx supabase functions deploy mal-monthly-sync --use-api --yes`. **Expected:** the sentence it
     has always said. (That is `AU`. 120 s is far more than your library needs, so the budget must
     be invisible here.)
  2. **Now spend the budget on purpose.** In that file, change `const BUTTON_BUDGET_MS = 120_000;`
     to `const BUTTON_BUDGET_MS = 1;`, deploy again, and press the button once more.
     **Expected, word for word:** *The check stopped early. Try again later.*
     **Failure looks like:** *No new seasons found* (the old lie, now about series it never looked
     at), anything naming MyAnimeList or saying it couldn't reach it (a spent budget is not a
     failure and must not borrow a failure's wording), an error, a 500, or a spinner that never
     ends.
  3. **Put it back.** Restore `120_000` and deploy a third time. **Expected:** step 1's sentence
     again. **This clause is part of the check** — a 1 ms budget means the button can never check
     anything, so leaving it would quietly disable the feature.

  Worth knowing so you do not report it as a bug: if your library *did* have new seasons waiting,
  step 2's sentence is *The check stopped early. N series have new seasons. Try again later.* — the
  sweep reports what it found before it stopped, and still does not claim anything about the rest.

- [ ] **AU. Plan 66 step 2 — does the sweep still say exactly what it said, now that one bad row
  cannot end it?** Written 2026-11-26. **A deploy and one press of "Check for new seasons".** No SQL
  and no code to touch.

  **What changed.** `mal-monthly-sync` had no `try` at any of its three loop levels, so one failed
  write on one series of one account unwound to the top: every account after it in scan order went
  unswept, the counts for the accounts that had already succeeded were thrown away with the error,
  and on the scheduled path nobody could see any of it (`pg_net` discards the response). Now a
  series' failure costs that series, an account's failure costs that account, and each scheduled run
  writes one summary line to the function logs.

  **First, the deploy** — this is a hosted change, so it is yours to run (or say the word and I will):

  ```bash
  npx supabase functions deploy mal-monthly-sync --use-api --yes
  ```

  1. **The press.** On the Library screen, use "Check for new seasons". **Expected:** exactly the
     sentence it has always said — *No new seasons found*, or *N series have new seasons* — with no
     trailing period and nothing about accounts. **Failure looks like:** any new clause, a sentence
     about an account, an error, or a spinner that never ends. "Nothing changed" is the pass here.
  2. **Optional, and only if you want it:** the deploy's version number going up by one
     (`npx supabase functions list`) confirms the press landed on this bundle rather than the old one.

  **The part I could not hand you, stated rather than rounded up.** The check this step signed off
  was *"make one series' insert fail in the SQL editor, then press the button and watch the run report
  the other series"*. You cannot run SQL against this project and there is no dev or staging database,
  so **no write failure has been induced and the isolation paths have never run in the wild** — the
  same kind of gap as `AF`'s second measurement. What stands behind them instead is the code and
  three unit-test mutations. **Two steps of this plan are in the same position** (step 1 is a
  `cron.job` read, step 4's check re-reads it), so **plan 66 cannot close on this machine unless you
  decide what replaces those reads.** That is a question for you, not something a session should
  quietly answer.

- [ ] **AT. Plan 69 — does a season's popup ever show the previous season's cover?** Written
  2026-11-26. **Series Detail, on a series with several seasons.** Two parts, no dashboard, no SQL.

  **Be warned that this one is hard to see, and that is recorded rather than glossed.** Paper
  animates the dialog in over the first frame, so the wrong paint was always half-hidden — and
  re-opening the *same* season showed stale content that happened to be correct. **Watch the moment
  the popup opens, not how it looks once it has settled.** The unit tests are the stronger evidence
  here; this check is for the thing a test cannot see.

  **What was wrong.** The popup is built once and kept, so whatever it fetched for the last season
  was still in it when the next one opened. Tapping season 2 after season 1 drew **season 2's title
  over season 1's cover and season 1's summary paragraph** for a frame — and a wrong paragraph
  under a right title does not read as loading, it reads as the app's answer.

  1. **The carry-over.** Tap one season's title to open its popup. Close it. Now tap a **different**
     season's title. **Expected:** a spinner, then that season's own cover and summary.
     **Failure looks like:** the first season's cover or any of its summary text appearing, even for
     an instant, before the right one arrives.
  2. **The first open after a reload.** Fully reload the screen — close and reopen the app, or
     refresh the browser tab — then tap any **one** season's title. **Expected:** a spinner in the
     cover box first. **Failure looks like:** the words *"No summary available for this one."*
     appearing before the cover does. That sentence is the app's way of saying MAL has no summary
     for a season, and before this plan it was printed about seasons the app had not yet looked up.

  Worth knowing so you do not report it as a bug: **re-opening the same season twice in a row now
  shows its cover immediately with no spinner.** That is deliberate — the popup already has that
  season's data and the answer cannot have changed — and it is the plan's q2.

- [ ] **AS. Plan 45 — did dropping the flat taste axes change what "For you" recommends?** Written
  2026-11-26. **Your own MAL-linked library, the "For you" tab.** No dashboard and no SQL — but it
  **does** need a rebuild partway through, and it has an ordering trap.

  ⚠️ **Read step 1 off the app you already have installed, before you rebuild anything.** The change
  is in the repo and not on your device, so the app running right now is the only place the old
  ranking still exists. Once you rebuild, the "before" is unrecoverable.

  **What changed.** The taste half of the ranking has four axes — genre, studio, source, era — and
  their weights are shared out over whichever ones have data. An axis that scored *every* candidate
  the same still took its share while changing no ordering, so it quietly muted the axes that were
  actually saying something. That happens by default: `liked` is only ever set by the heart on a
  show's detail screen, nothing prompts for it, and the import never sets it — so on a library with
  no hearts, `studio` and `source` are both flat and only 65% of the taste half varies, which turns
  the intended 60/40 MAL-to-taste split into about 70/30. Such an axis is now dropped and its
  weight goes to the axes that discriminate.

  1. **Before rebuilding: press "Refresh picks" and write down the top ten.** Titles in order. This
     is the only step that cannot be redone.
  2. **Now rebuild with the change in, and refresh again.** Compare.
     **Expected:** the list moves *if and only if* one of your axes was flat. If you have never
     used the heart, `source` almost certainly was, so a shift is expected — and it should be
     modest, with genre and era deciding more and familiarity less.
     **Failure looks like:** the top entries becoming obviously worse fits for you, or the list not
     changing at all *while* you have no hearted series — the second would mean the rule never
     fired.
  3. **Heart three or four of your actual favourites, then refresh once more.**
     **Expected:** the list moves again, and *more* than it did in step 2 — because hearting is
     what gives studio and source a spread to have, so those axes come back into play on their own.
     **Failure looks like:** no movement at all, which would mean `liked` is not reaching the
     profile.
  4. **Report all three lists.** Step 3's movement is the one worth seeing whatever the rest says:
     it is the evidence for or against q3's answer — that no new preference signal needs taking
     from MAL — and it costs you four taps. **MAL's own score is deliberately not stored**, and
     step 3 is how we find out whether that was the right call.

- [ ] **AR. Plan 41 step 2 — does the shared list page read at a normal size now?** Written
  2026-11-26. **A desktop browser on your published share link, window wide, then narrow.** No
  deploy, no dashboard, no device. **Do this in the same sitting as `AQ` below** — it is the same
  page and the same two widths, and the two checks look at different things on the same row.

  **What changed, and what deliberately did not.** You raised this on 2026-11-10 from a screenshot,
  having had to zoom in to read the page. The cause turned out to be measurable: the page was set
  **one step smaller than your own Library row on every line** — title at 14px against the
  Library's 16px, status and figures at 12px against its 14px — while carrying *two more lines*
  than that row and a *bigger* cover. So the row's type is now exactly the Library list row's
  scale, and nothing else. **No width moved, and the 64×90 cover did not grow** — you passed gate
  line 9 on those two numbers the day after the complaint, so plan 41 was deliberately kept to a
  type change that leaves them alone. The genre line stays small on purpose: it is the row's one
  secondary line, and at 14px the row would have no hierarchy left.

  1. **Window wide (900px or more).** The title should read **noticeably larger** than the genre
     line beneath it, and the status line should read at **the same size as the status in your own
     Library row** — worth opening the app's Library in another tab and comparing directly, since
     that is the actual claim. **Failure looks like:** the status line still reading smaller than
     the Library's, or the title no larger than the genres.
  2. **Still wide, look at the row's shape.** A row must not have grown **taller than its cover
     art** — the cover should still be the tallest thing in the row and set its height.
     **Failure looks like:** rows noticeably taller than before, a gap of empty row below the
     cover, or a horizontal scrollbar anywhere on the page.
  3. **A title that was already long.** It gets two lines, as before, in a column whose width did
     not change — so a long title now fills more of those two lines. **Failure looks like:** a
     title cut off mid-word at the end of the second line on a show whose title fitted before.
  4. **Now shrink the window below 900px.** Everything should read at the same new sizes with
     nothing cut. **Rows here are expected to be taller than they were** — the status block stacks
     under the title in this layout, so bigger type means a taller row. That is not a failure.
     **Failure looks like:** text cut off with an "…", or a line overlapping another.

  The sidebar's filter chips are **not** part of this and should look unchanged — they were already
  at 14px, despite a comment in the style sheet that claimed otherwise for months. That comment is
  corrected in the same commit.

- [ ] **AQ. Plan 44 step 2 — does a shared row still say its progress twice?** Written
  2026-11-25. **A browser on the published share page, at two widths.** No deploy, no dashboard, no
  device, and nothing to set up beyond having a share link (Library → three-dot menu → Share list).

  **Plan 44 is now built entire** — step 3 added `__tests__/shareRowFigures.test.ts` on 2026-11-26,
  which pins the arithmetic and the decision but changes no behaviour, so this check is unaffected
  by it and is the only thing left in the plan.

  **What changed.** A part-way show's row used to print its progress on two lines 15-23px apart,
  and the two lines counted *different things*: the status line counted the consecutive run from
  season 1, the line under the meter counted the plain tally. Seasons 1 and 3 watched of 3 read
  "Watched 1/3 seasons" above "2/3 seasons" — both correct, and a stranger has no way to know which
  is which. The status line now says **"Part-way through"** with no numbers in it; the figures stay
  where they were, under the meter.

  Open your share link and do this **twice: once in a window narrower than 900px, once at 900px or
  wider.** The status block moves from under the title to beside it at that width, so both have to
  be looked at.

  1. **Find a part-way show.** Its row should read a status line with **no digits in it**
     ("Part-way through"), then the meter, then one line of figures ("12/18 seasons, 2/4 movies").
     **Failure looks like:** the figures appearing twice on the row, or the status line still
     reading "Watched 12/18 seasons", or the status line ending in an ellipsis (...).
  2. **Find a dropped show, or a currently-watching one.** Its figures line must **still be there**.
     **Failure looks like:** a row whose status carries no numbers losing its figures line
     altogether — that is the one way this change could take information away rather than
     de-duplicate it, and it is worth the extra look.
  3. **If you have a show you watched out of order** — an early season unwatched and a later one
     watched — look at that row specifically. The two numbers that used to disagree should now be
     one number. **Failure looks like:** any two figures on that row that are not the same.

  Nothing else on the page should have moved: the filter chips, the covers, the titles and the
  genre lines are untouched, and so is every other screen in the app.

- [ ] **AP. Plan 42 step 2 — what does grouping actually put in these three series?** Written
  2026-11-25. **No code in this step at all, and the rest of plan 42 cannot be written until it
  reports back.** Phone or browser, Discover tab.

  **Why it is yours and not mine.** What ends up in each of these groups is a fact about MAL's
  relation data — TV entries join on `sequel`/`prequel`, films on *any* relation type — and this
  repo cannot see any of it: there is no MAL credential on this machine, and guardrail #3 forbids
  reading MAL's own pages for data. The app can see it. **I am asking for the lists, not for a
  verdict.**

  ### Part 1 — the three lists. Nothing is written; Cancel discards everything.

  In **Discover**, search each of **Hunter x Hunter**, **Naruto** and **Bleach** in turn. Tap the
  poster, pick **any status except "Plan to watch"**, and press **Next**. The list that appears is
  every season and film the app grouped into that series, each with its own title and
  "Season N" / "Movie N". **Read it off and tell me what it says** — titles and numbers. Then
  Cancel.

  *(Plan to watch is the one status that skips this list, which is why the step says "except" it.
  And a single-entry series shows no list at all — if that happens on one of the three, that is
  itself the answer and worth saying.)*

  ### Part 2 — one episode count, and this one needs the show added

  **Add Hunter x Hunter** (any status), open it from the Library, and read the **episode count on
  its TV season** — the Detail screen's rows say "Season 1 · N episodes". Remove it afterwards if
  you would rather not keep it. **A row showing no count at all is a real answer**, not a blank: it
  means MAL did not publish `num_episodes` for that season, which the app deliberately renders as
  nothing rather than as "0 episodes".

  *(Only this one question needs the show in your library. `prd/28` originally said all four could
  be read off a preview screen without adding anything — that screen exists but is reachable only
  from Recommendations, and the Add dialog's list carries no episode counts. The PRD is corrected.)*

  ### What the four answers decide

  1. **Is Boruto in the Naruto list?** If it is, Naruto has an ordinary tickable season and the
     awkward "every entry is arc-tracked" case does not exist there — which makes step 6 simpler.
  2. **Are the Thousand-Year Blood War cours in the Bleach list as seasons?** This decides whether
     Bleach is one arc list or several.
  3. **Hunter x Hunter's real episode count.** The arc boundaries are written against it, and the
     standing rule is that no range is written from memory.
  4. 🚨 **Is the 1999 Hunter x Hunter series in the HxH list?** It should **not** be — it is an
     `alternative_version`, which the grouping is not supposed to follow. **If it is there, say so
     and stop: the whole plan halts** until that is understood, because it would mean the grouping
     is pulling in relation types nobody designed for.

  **This check cannot "fail" in the usual sense** — there is no expected answer to compare against,
  which is exactly why it is a step of its own rather than a sentence inside step 5. The only wrong
  outcome is a list reported from memory of what these shows contain rather than read off the
  screen.

- [x] **AO. PASSED 2026-11-25, the day it was written — the card went stale exactly once and the
  regenerated prose named both reasons. PLAN 40 IS CLOSED**, all four steps and all three checks in
  one sitting. *(`prd/26` is deliberately NOT deleted yet: `prd/28` — plan 42, signed and unbuilt —
  cites it twice, so the standing rule leaves it until plan 42 lands. `build_plan.md`'s
  precondition table holds that.)* Plan 40 step 4 — the taste card names every reason. Browser or
  device, your own library, no SQL and no deploy.

  **Expect the card to be stale once, and that is the check's first half.** The taste fingerprint's
  version moved from `v2:` to `v3:` (prd/26 q6), which invalidates every stored profile on purpose
  — the alternative was making a one-reason stamp and a one-element-set stamp produce the same
  string, which works and leaves a trap for whoever changes the format next. So:

  1. With **a dropped show carrying two reasons** in your library, open **For you**. The card
     should say the profile is **stale** and offer to regenerate. **Expected exactly once**, from
     the version bump.
  2. **Regenerate.** The generated prose should reflect a show dropped for **two** reasons rather
     than one — it is sent as e.g. `Bravo (Boring and Too long, dropped around halfway)`, so the
     profile should read as though it knows both.
  3. **Then toggle those two reasons into the opposite order** — clear both and re-select them the
     other way round. Reopen **For you**: the card must **NOT** go stale again. That is criterion
     6, and it is the one clause here that would cost you a model call every time you re-tapped a
     chip if it were wrong.

  **Fails if** the card goes stale on a reorder (criterion 6 broken), if it never goes stale at all
  after the bump (the version did not move, or the stored fingerprint is not being compared), or if
  the regenerated prose names only one of the two reasons.

  **Worth knowing before you read the prose:** the model writes what it writes, so judge whether it
  had *both* reasons available to it rather than whether it used them gracefully. The deterministic
  half — the exact string sent — is pinned by tests; what a language model does with "Boring and
  Too long" is not something a check can fail on.

  Claude has run `npx jest` (91 suites / 1327 tests) and `npx tsc --noEmit` clean, and
  mutation-checked step 4 with seven deliberate defects, all caught — including reverting the
  prefix to `v2:`, which broke 18 tests.

- [x] **AN. PASSED 2026-11-25, the day it was written — you tapped two chips and both stayed, which
  is the whole of what plan 40 was raised for.** Plan 40 step 3 — the drop-reason chips hold more
  than one. **The one check in the file that was purely tapping things in the app**: no device
  setup, no dashboard, no SQL, and no deploy beyond the migration applied for `AM`.

  **What it is.** The request you raised on 2026-11-10 mid-check-6: "Boring" and "Too long" are not
  alternatives, and picking the second cleared the first. The chips are a set now.

  **On a show you have dropped**, open the Series Detail screen and open the drop sheet:

  1. Tap **Boring**, then tap **Too long**. **Both must stay selected.** That is the whole request;
     if the second clears the first, nothing else here matters.
  2. Tap **Boring** again. **It alone clears**, leaving Too long selected.
  3. Tap **Too long** again, so nothing is selected, then **reload cold** (or relaunch the app) and
     reopen the sheet: **no chips selected**.
  4. Select two again and **reload cold**: **the same two come back**, and in the chips' own
     left-to-right order rather than the order you tapped them.

  **Then the Add path**, which writes through a different function entirely (`add_series`, not an
  update): add a show from **Discover** as **Dropped** with **two** reasons chosen, then open it
  from the Library and reopen its drop sheet — **the same two are selected**.

  **Fails if** a second tap clears the first, if a reload loses one or brings back one you cleared,
  if the Add path saves none or only one, or if **a chip stays selected that the database does not
  have** — which is what a rejected write looks like, since the screen updates optimistically and
  rolls back. The hint line under the chips should now read **"Optional. Tap one again to remove
  it."**; it said "Tap the chosen one again to clear it", which claimed there was exactly one.

  **What has NOT changed yet, so it is not a failure:** the **For you** taste card. A show with two
  reasons still has only its first one named in the generated prose, and adding a second reason
  does **not** make the card go stale. That is plan 40 **step 4**, deliberately behind this one — a
  wrong sentence in a prompt is cosmetic where a wrong column is a broken library. It also means
  **no stored profile should go stale from this step at all**: if the card asks to regenerate right
  after this release, that is worth reporting.

  Claude has run `npx jest` (91 suites / 1319 tests) and `npx tsc --noEmit` clean, and
  mutation-checked the new logic with six deliberate defects, all caught. None of that can tell you
  whether two chips stay lit, which is why this check exists.

- [x] **AM. PASSED 2026-11-25, the day it was written — you reported 23 applied on both sides with
  no drift. Its SHORTFALL STANDS and is not to be rounded up later** (the warning at the end of
  this entry): the constraint is known to be declared, and is not known to have refused anything.

  ⚠️ **AND ITS COUNT WAS WRONG, SETTLED 2026-12-06.** This entry reported *23 applied on both sides
  with no drift*; every measurement from 2026-11-26 onward read **22 applied through
  `20261124000000`**, with `20261125000000_series_drop_reasons` — the very migration this check is
  about — **pending**. `build_plan.md` said not to tidy either record away until the user decided
  which was wrong, and the push settles it: **the push this check records never reached this
  project.** Four migrations were applied 2026-12-06 (`20261125000000`, `20261126000000`,
  `20261127000000`, `20261203000000`) and `migration list --remote` now reads **26 local, 26 remote,
  none pending**. The tick stays — the migration is applied now and the shortfall above is unchanged
  — but **the number in it was never true**, and the lesson is that a reported count is a report,
  not a measurement.
  Plan 40 step 2 — apply the `drop_reasons` migration. No device, no emulator, no dashboard: two
  commands in this repo.

  **What it is.** `series.drop_reason` holds one code, so the six drop-reason chips behave as a
  radio group — picking "Too long" clears "Boring", which is the thing you raised on 2026-11-10
  mid-check-6. This migration adds `drop_reasons`, a jsonb array that can hold any subset of the
  six, backfills every existing single reason into a one-element set, and re-points `add_series` at
  the new column. **Nothing on screen changes yet** — the app still reads the old column until
  step 3, which ships with this one.

  **Run it — and `--remote` is not optional:**

  ```bash
  npx supabase db push --remote
  npx supabase migration list --remote
  ```

  `db push --remote` prints what it is about to apply and asks for confirmation — say yes. **It
  will name `20261125000000_series_drop_reasons.sql` and nothing else.** Without `--remote` these
  commands target the local Docker stack and fail `ECONNREFUSED 127.0.0.1:54322`, which says
  nothing about the hosted project (see `AF`, which shipped with the wrong flag).

  **Measured 2026-11-25, before the push:** `migration list --remote` showed **22 applied on both
  sides with no drift**, and `20261125000000` with an empty `remote` column — pending. **After the
  push it should read 23 on both sides**, that row filled in.

  **Passes if** the push completes without error and the list then shows 23 both sides, no drift.
  **Fails if** the push errors on any statement, if the list shows drift, or if `20261125000000`
  is still pending afterwards. Claude has already run `npx jest` (90 suites / 1295 tests) and
  `npx tsc --noEmit` clean, so a failure here is about Postgres and not about the repo.

  **Why a clean push is worth more than "the file ran".** A migration is recorded only once its
  statements commit — the lesson `AF` paid for — so this establishes that Postgres accepts the
  constraint expression on the column, that the backfill ran, and that the `create or replace` of
  `add_series` landed with the new column name in **both** halves of its insert. That last one is
  the only failure in this step with no symptom at all: the row would insert successfully and
  simply arrive with no reasons on it.

  ⚠️ **THE STATED SHORTFALL, YOUR DECISION 2026-11-25, RECORDED RATHER THAN SMOOTHED OVER.**
  `prd/26` step 2 signed off a check of three statements in the SQL editor: an insert of
  `'["NONSENSE"]'` **refused**, one of `'["BORING","TOO_LONG"]'` **accepted**, and
  `select count(*) from series where drop_reason is not null and drop_reasons is null` returning
  **0**. You cannot run SQL against the project and this repo has no dev or staging database, so
  none of the three will be run. **So the containment constraint is known to be declared and
  validated, and is NOT known to have refused anything — and the backfill's completeness is
  inferred from the statement committing rather than counted.** Same treatment as `AF`'s
  measurement 2, and the same rule applies: **do not write this up later as though an insert was
  seen to fail.** The nearest real exercise of the constraint is step 3's own check, where the
  chips write a set through the live path — though the chips cannot produce a code outside the six,
  so the refusal half has no user-runnable form at all.

- [x] **AD. PASSED 2026-11-24, user-reported — and it is the first time this feature has ever
  performed its only write.** Plan 63 step 1. **The `NEW` badge had never once been drawn from real
  data before this run**: its line sits after the insert that was failing, so every `NEW` badge in
  the app's history came from a Jest fixture. **Step 3 is unblocked.** *(If you have not already:
  the restored season came back `UNWATCHED` and needs re-ticking — that was the check's stated
  cost.)* The wording it passed on: `mal-monthly-sync`'s new-season insert built nine
  keys and no `user_id`, against a `not null` column with no default — so **the feature has never
  once performed its only write**, and the `NEW` badge has never been drawn from real data. The fix
  is `8b7be48`; **you already deployed it** (version 8, 2026-11-23 21:53 UTC, confirmed against
  `supabase functions list`).

  **Sign in on the account that has MyAnimeList linked** — "Check for new seasons" lives in the
  Library's three-dot menu and is only *drawn* when `malLinked`, so an unlinked account has no
  button to press. Then, in the SQL editor, pick a series with **two or more `TV_SEASON` entries**
  and `manual_status = 'NONE'`, **not One Piece** (its `watched_arc_keys` are the expensive ones to
  lose), whose `user_id` is the account you are signed in as:

  ```sql
  select s.user_id, s.id as series_id, s.title,
         count(*) as tv_seasons, max(e.order_index) as last_order_index
  from public.series s
  join public.series_entries e on e.series_id = s.id and e.kind = 'TV_SEASON'
  where s.manual_status = 'NONE' and s.root_mal_id <> 21 and s.deleted_at is null
  group by s.user_id, s.id, s.title
  having count(*) >= 2
  order by s.title;
  ```

  Delete its last season — a **hard** delete, not a `deleted_at` stamp, or `unique (series_id,
  mal_id)` makes the sync's re-insert collide with the tombstone — keeping what came out:

  ```sql
  delete from public.series_entries
  where series_id = '<paste series_id>' and kind = 'TV_SEASON'
    and order_index = (select max(order_index) from public.series_entries
                       where series_id = '<paste series_id>' and kind = 'TV_SEASON')
  returning mal_id, title, order_index, watch_state;
  ```

  Then press **"Check for new seasons"**. **Four outcomes, and only one is the fail:**

  - **Pass:** *"1 series have new seasons"*, the season back in the list, **and a `NEW` badge on the
    tile** — all three. The badge matters as much as the row: it is written on the line *after* the
    insert that was failing, so it has never fired from real data. And because the app's library
    read is itself owner-scoped (both `.eq('user_id', userId)` calls in `AnimeRepository.ts`), the season merely
    *appearing* proves
    the id written is yours — **no confirming `select` belongs in this check**, and none should be
    run.
  - **Fail:** *"Couldn't check for new seasons. Try again."* — today's symptom, unchanged.
  - **Neither:** *"No new seasons found"* means the precondition did not take — MAL's relation edge
    from the new last season is not `sequel`, or the season is not `media_type: tv`. Pick a
    different series; this is not a verdict on the fix.
  - **Also neither:** a "MyAnimeList isn't linked" message means the refresh token lapsed (they last
    a month). Re-link and press again.

  **Cost, and it is real:** the restored season comes back `UNWATCHED`, so the `watch_state` in
  your `returning` output is what you re-tick by hand. **Step 3's migration must not be applied
  before this passes** — nothing breaks if it is, but the old bundle fails on `not null` first and
  you would read today's 500 as the constraint's fault.

- [x] **AE. PASSED 2026-11-24, user-reported.** Plan 63 step 2 — the test. **It is just the
  suite.** `npx jest`:
  expect **88 suites and 1247 tests** passing, up from 87 and 1242. `__tests__/monthlySyncOwner.test.ts`
  (`0b78335`) holds one rule — every object literal under `supabase/functions/` naming a
  `series_id:` key must also name `user_id:` — because the two obvious assertions are worthless
  here: `toContain('user_id')` **passes on the unfixed file**, and anything keyed to `.insert({`
  matches nothing in this repo.

  **The mutation half, if you want it yourself** (Claude already ran it): delete the
  `user_id: userId` line from the new-season insert in
  `supabase/functions/mal-monthly-sync/index.ts`, re-run, and the
  failure should print `["series_id", "mal_id", "kind", "order_index", "title", "episode_count",
  "watch_state", "airing_status", "updated_by_device_id"]` — the nine keys of the original defect,
  verbatim — then `git checkout` the file. **Failure is a red suite on the unmodified tree, or a
  green one with that line removed.**

- [x] **AF. PASSED 2026-11-24 on measurement 1 — and measurement 2 was NOT RUN. The shortfall is
  recorded here rather than buried, the same way H's hearing clause is.**

  **What passed, and it is the half that could have contradicted the plan.** The user ran
  `npx supabase db push --remote`; `migration list --remote` then showed **22 applied on both sides
  with no drift**, confirmed independently by the user and by Claude. **A migration is recorded only
  once its statements commit**, so this establishes three things and not merely "the file ran":
  `validate constraint` succeeded — **not one row in the live table has a `user_id` disagreeing with
  its series' owner**, so finding 7 stays latent and plan 63's premise holds — and the two
  constraints exist, on the columns the file declares, since a `validate` naming a constraint that
  did not exist would have errored.

  **What was NOT run: the probe insert, so NO REFUSAL WAS EVER OBSERVED BEHAVIOURALLY.** The user
  cannot run SQL against the project at all, and this repo has no dev or staging database — the
  local stack needs Docker, which is not installed, and a second Supabase project would hold no
  series to join against. A read-only `pg_constraint` query was offered as a substitute and could
  not be run either. **So the constraint is known to be declared and validated, and is not known to
  have refused anything.** The gap is small — a validated, non-deferrable foreign key enforces on
  every insert and that is not configurable per constraint — but it is a gap, and it is not to be
  written up later as though a refusal was seen. **Re-run the probe below if it is ever worth
  closing.** The wording it would have used: `20261124000000_series_entries_owner_fk.sql`
  adds `unique (id, user_id)` on `series` and a composite FK
  `(series_id, user_id) → series(id, user_id) on delete cascade`, as `not valid`, then validates
  it. The existing single-column FK **stays** (q9(a)) — the migration only adds. It is re-runnable.

  **Apply it — and `--remote` is not optional:**

  ```bash
  npx supabase db push --remote
  npx supabase migration list --remote
  ```

  **Without `--remote`, every `db`/`migration` command in this CLI targets the LOCAL Docker stack**
  and fails with `ECONNREFUSED 127.0.0.1:54322` — which says nothing about the hosted project and
  is **not** a paused project. (`functions` commands are the other way round: those default to the
  linked project. See `reference_supabase_cli_access`.) Do not run `supabase start`: it is not on
  PATH, and it would want Docker, which this machine does not have.

  `db push --remote` prints what it is about to apply and asks for confirmation — say yes. It will
  name `20261124000000_series_entries_owner_fk.sql` and nothing else.

  **Measured 2026-11-24, before the push:** `migration list --remote` showed **21 applied on both
  sides with no drift**, and `20261124000000` with an empty `remote` column — pending. **After the
  push it should read 22 on both sides**, that row filled in.

  ### Measurement 1 — the validate, which can CONTRADICT the plan

  **It already ran, inside the migration.** `validate constraint` tests, against every row in the
  live table at once, the premise plan 63 rests on: that nothing today writes a row whose two
  owners disagree. Nothing in the PRD can establish that and this machine cannot read the remote
  data back. **A clean `db push` IS this measurement passing** — that is the bit easy to read as
  "the statement ran".

  **If the push fails on that statement, that is a FINDING, not a broken migration**: finding 7 is
  live rather than latent. Postgres names only the first offending row, so enumerate them all (this
  query is also in the migration's trailer, and is safe to run beforehand):

  ```sql
  select e.id, e.series_id, e.user_id as entry_owner, s.user_id as series_owner, e.title
  from public.series_entries e
  join public.series s on s.id = e.series_id
  where e.user_id <> s.user_id;
  ```

  **Bring those rows back to me before anything else gets built.** Nothing in plan 63 proceeds.

  ### Measurement 2 — a mismatched insert must be REFUSED

  **A refusal is the pass**, and **the error must name `series_entries_series_owner_fkey`** — if it
  names `series_entries_series_id_fkey` or `series_entries_user_id_fkey` instead, an older
  constraint caught it and the new one proved nothing.

  **This half needs two `auth.users` rows**, because naming one of your *own* series with your own
  id is a legitimate entry and is supposed to succeed. **Do not invent a uuid** to get around that:
  a random one fails on `user_id references auth.users(id)` first and would pass for the wrong
  reason. **First check a usable pair exists**, and this is not optional — see the trap below:

  ```sql
  select count(*) as usable_pairs
  from public.series s
  join auth.users u on u.id <> s.user_id;
  ```

  **If that is 0 there is only one account and the probe cannot run as written. Say so** — the cheap
  fix is pressing "Continue as a guest" in the app once, which mints a real anonymous `auth.users`
  row and carries zero MyAnimeList exposure (guardrail #6: a guest has never linked MAL).

  With a non-zero count, this picks a series and a *different* owner for you. The transaction rolls
  back either way, so nothing is left behind even if it wrongly succeeds:

  ```sql
  begin;
  insert into public.series_entries
    (series_id, user_id, mal_id, kind, order_index, title, episode_count, watch_state, airing_status)
  select s.id, u.id, 999999999, 'TV_SEASON', 999, 'constraint probe', 0, 'UNWATCHED', 'FINISHED'
  from public.series s
  join auth.users u on u.id <> s.user_id
  limit 1;
  rollback;
  ```

  **Pass:** the insert is refused, **naming `series_entries_series_owner_fkey`**.
  **Fail:** it succeeds (the constraint is not doing its job), or it is refused by a
  differently-named constraint — `series_entries_series_id_fkey` or `series_entries_user_id_fkey`
  means something older caught it first and the new one is untested.
  **NOT a pass: `INSERT 0`.** A `select`-driven insert that matches no rows reports success while
  writing nothing and testing nothing — which is exactly what happens with one account, and is why
  the count above runs first. **Only an error counts.**

  **Nothing about either read changes** — that is the point of the step, so it is also worth a
  glance: open your Library and confirm it still loads, and open your share link if you have one
  live. The share page resolves its entries on `series_id` exactly as before.

- [x] **AG. PASSED 2026-11-25, user-reported — all three reads right.** Plan 63 step 4 — the
  corrections. Written 2026-11-24, run 2026-11-25. No device, no server, no SQL: three short reads,
  and the first is the one the step exists for. **This was the last thing holding plan 63 open.**

  **1. The paragraph that was wrong for five weeks.** In `build_plan.md`, find the monthly-sync
  entry — grep **"never once performed its only write"**, and do not go by a line number, which is
  the defect this step also repaired. Read it. **It should name BOTH reasons** the sync had never
  worked: the missing `service_role` grant (found 2026-10-15) *and* the insert's missing `user_id`
  (found 2026-11-20), and it should say that fixing the first **uncovered** the second rather than
  removing it. **Failure is it naming only one, or reading as though the job were finished in
  October.** It should also carry the two lessons: that **a clean run is not a successful run** when
  the only write is conditional, and that *"waiting on the world rather than on anyone"* is what let
  this sit for a month — the precondition was manufacturable all along.

  **2. The migration comment.** `20261015020000_service_role_library_grants.sql`, item 1 of its
  header. Same test: it should now say the grant was the **first of two** reasons. **The DDL is
  untouched**, which is this repo's rule for an applied migration.

  **3. The new invariant, in `SPECS.md` §6.** One bullet. It should say that the monthly sync is the
  only server-authored library write and the only one passing an owner id by hand, that the
  composite FK makes a disagreeing-owner row impossible, and that **what this buys is closing the
  asymmetry between the two readers** — the app's owner-scoped select against the share page's
  `series_id` embed — **with neither read changing.** Failure is it describing a problem nobody
  has, or claiming a behaviour change.

  **Say so if you disagree with any of the three** — this is the one check in plan 63 whose pass
  condition is a person agreeing that a document is now honest, so a shrug is not a pass.

- [x] **AH. PASSED 2026-11-24, user-reported — and the deploy was confirmed independently.**
  Plan 64 step 1 — the failure vocabulary. **One deploy, one press, and the pass condition was that
  NOTHING CHANGED.** The user's report: *"works fine"*. `npx supabase functions list` then showed
  `mal-monthly-sync` at **version 9, 2026-11-24 13:18:13 UTC**, up from the version 8 plan 63 step 1
  left — so the bundle pressed against was this step's and not the previous one. **The refactor is
  behaviour-preserving on the ordinary path, which is the only thing this check could establish and
  the reason it had to run before step 2's deploy.** What it does NOT establish: no failure was
  induced, so no classified failure has been observed yet — that is step 2's check, and it is the
  one that needs an invalid `MAL_CLIENT_ID`.

  **1. Deploy.** `npx supabase functions deploy mal-monthly-sync --use-api --yes` (no Docker on this
  machine, so `--use-api`; `--yes` or the CLI refuses). Expect it to report a new version.

  **2. Press the button, on a healthy account** — MAL linked, nothing tampered with. Library →
  three-dot menu → **"Check for new seasons"**. The message must be **exactly one of the two
  sentences it says today**: `No new seasons found`, or `N series have new seasons` if you happen to
  have one.

  **That is the whole check, and the "nothing changed" is the measurement.** This step rewrote what
  the sweep does with a failed MyAnimeList read — it now classifies it as rate-limited, not-accepting
  or transient, counts it, and logs it — but it deliberately puts **none of that on the wire yet**,
  so the only honest thing to verify is that the refactor did not break the ordinary path. **Step 2
  is the step that changes the sentence**, which is why this has to be run first.

  **Failure is anything other than those two sentences.** In particular: *"mal-monthly-sync
  failed…"* (a 500 — the refactor threw), a spinner that never finishes, or the words
  *"Your MyAnimeList link has stopped working."* on an account you know is linked. **Also a failure,
  and the subtler one: a show you know has no new season suddenly getting one, or a `NEW` badge
  appearing where you did not expect it.** The walk's single stopping condition
  (`if (!nextDetail || nextDetail.media_type !== 'tv') break;`) was split into three separate
  reasons, and a wrong split shows up as the sweep walking past a stop it used to respect.

  **3. Optional, and it needs the dashboard:** Supabase → Edge Functions → `mal-monthly-sync` →
  Logs, right after the press. Lines beginning `mal-monthly-sync: anime/<id>` are the new failure
  logs. **A 404 line is not a failure** — it means MyAnimeList has deleted a show in your library
  and the sweep now says so instead of pretending the chain ended; it was always silent before.
  Many `could not be read` lines on a run that reported "No new seasons found" **are** worth telling
  me about, because that is the defect this plan exists for, finally visible.

  ⚠️ ~~**Do not deploy anything else before running this.**~~ **Satisfied: `AH` ran first, so step
  2's deploy is now free to land.** The hazard it guarded against was real — step 2 changes the
  sentence, and after that there is nothing left to compare against.

- [ ] **AI. Plan 64 step 2 — the sentence. Written 2026-11-24, and it is the whole plan in one
  observation. It needs the dashboard, and it needs you to break something on purpose and put it
  back.**

  **0. The terminal half — ✅ DONE 2026-11-25, no need to run it.** The pre-commit hook on `d57c6d5`
  ran the full suite and reported **exactly 90 suites and 1290 tests, all passing**, which is the
  figure this clause predicts (up from 88 and 1247). *(Originally written as `npx jest` for the user
  to run; it came free, so it is recorded rather than asked for twice.)* The clause as written:
  expect **90 suites and 1290 tests**, up from 88 and
  1247. Two new files — `__tests__/syncResult.test.ts` (the sentence, every expectation derived on
  paper) and `__tests__/monthlySyncFailureClassified.test.ts` (the source scan). Both were
  mutation-checked here; the mutants are listed in `build_plan.md` if you want to repeat them.

  **1. Deploy both halves.** `npx supabase functions deploy mal-monthly-sync --use-api --yes`, and
  start the app on a **fresh bundle** — on web that means `npx expo start --clear`, because this
  machine's Metro does not rebuild on a file change and without it you are reading last night's
  code. The sentence is built client-side, so an old bundle cannot show it.

  **2. Sanity: press "Check for new seasons" once while everything is healthy.** It must still say
  `No new seasons found` (or `N series have new seasons`). **If this does not hold, stop here** —
  the rest of the check cannot mean anything.

  **3. Now break it.** Supabase dashboard → Edge Functions → Secrets → set **`MAL_CLIENT_ID`** to
  something invalid (append `-nope` to it; **copy the real value somewhere first**). Press "Check for
  new seasons" again. The message must be:

  > **MyAnimeList isn't accepting requests from this app. N series couldn't be checked. Trying again won't help.**

  **and it must NOT be "No new seasons found".** That sentence is the entire point of plan 64: before
  it, a revoked or misconfigured client id was reported as a confident "nothing new" on every press,
  forever.

  **Four things that would otherwise read as failures and are not:**

  - **The first press still says "No new seasons found".** A secret change does not always restart a
    warm function worker, which reads `MAL_CLIENT_ID` once at startup. Wait ~30 seconds and press
    again. **If it never changes, that is a finding — tell me** rather than marking it a pass.
  - **It says `Couldn't reach MyAnimeList. N series couldn't be checked. Try again later.`** instead.
    Then MyAnimeList answered an invalid client id with something other than 401/403, and the plan's
    core claim still holds — a failure is no longer reported as "nothing new". **Send me the exact
    sentence**; the class is a one-line fix in the classifier, not a redesign.
  - **The Snackbar vanishes before you finish reading.** It is 4 seconds for every sync message and
    this sentence is longer than the old one. Press again, and tell me if it is genuinely too fast —
    the duration is a candidate, not part of this step.
  - **N is 0, or you see "No new seasons found" with the secret broken.** The sweep only looks at
    series whose status is **Auto** (`manual_status = 'NONE'`) — the same kind of series check `AD`
    used. If every series in your library has a manual status, nothing is attempted, nothing fails,
    and "No new seasons found" is the correct answer. Set one series back to Auto and press again.

  **4. Optional, and it is the second observation:** the function's Logs in the dashboard should now
  carry one line per failed read — `mal-monthly-sync: anime/<id> could not be read (HTTP 401) —
  classified not-accepting.` That is the only trace a *scheduled* failure can ever leave, so it is
  worth seeing once.

  **5. Put it back, and this clause is part of the check.** Restore the real `MAL_CLIENT_ID`, wait
  for the worker, and press the button once more: it must be back to `No new seasons found`.
  ⚠️ **While the secret is wrong, every MyAnimeList feature is broken** — Discover, Recommendations,
  import and push all use the same client id. Do not leave it that way, and do not do other MAL work
  in the window.

- [x] **AK. Plan 73 — are the filter rows in a group at all? PASSED 2026-12-20, both clauses — the three named tablists are in the tree and nothing moved.** Written 2026-12-20, when plan 73 was
  signed off and built. Letter claimed 2026-11-25 by `prd/59-four-roles-with-no-container.md`, which
  is why it sits out of order here: a letter is taken when a PRD claims it, not when the check is
  written. **Two clauses, one sitting, and both are on web.**

  **What changed.** Every `role="tab"` in this app used to sit in no group at all — there was no
  `tablist` anywhere in the repo. ARIA requires one, at MUST level, so a screen reader met a tab
  whose set did not exist. Three groups now have one: the Library sidebar's **Status** rows, its
  **Count** rows, and Catch up's **kind tabs**.

  **Clause 1 — the groups are there.** Open the Library on a **wide window (900px or more**, so the
  sidebar is showing rather than the bottom tab bar), open your browser's devtools, and look at the
  **Accessibility** tree (Chrome: Elements → Accessibility pane; Firefox: the Accessibility tab).
  Find the sidebar's Status rows. **Pass:** they sit under a node reported as a **tablist** named
  "Status", with the rows as its children. Then click **Watched (partial)** so the **Count** block
  appears, and confirm it too is a `tablist`, named "Count", **beside** the Status one and not inside
  it. **Failure looks like** rows with no group above them, one group swallowing both sets, or a
  group with no name.

  **Clause 2 — and this is the half a regression would actually show.** Nothing should have **moved**.
  Compare the sidebar to how you remember it: the gap between the Status rows should be unchanged,
  and the Count block should sit where it did. Then look at **Catch up**'s tab strip. **Failure looks
  like** the filter rows bunching up flush against each other, or the strip shifting. Both groups
  gained a wrapper element to carry the role, and a wrapper is exactly the thing that can quietly
  eat a row gap — it is the one mistake the test suite could not see until an assertion was added
  for it.

  ⚠️ **What this check CANNOT tell you, stated rather than discovered.** It does not tell you what a
  screen reader says. No device here can install TalkBack, and nothing in this repo has ever observed
  a screen reader, so the spoken result of this change is **unverified and is not claimed anywhere**.
  The argument that these roles are correct comes from the ARIA specification
  (`docs/research/aria-state-attributes.md`, three readings), not from hearing it. If you ever do get
  a device that can run TalkBack, Catch up's tab strip is the one of the three groups that renders on
  a phone at all — the other two are web-only.

- [ ] **AL. Plan 64 step 3 — the spec clause. Written 2026-11-25. A read, like `AG` was: no
  device, no server, no terminal.**

  Open `SPECS.md`, find **§6 Monthly sync**, and read the bullet that starts **"Client-side, this is
  just a thin ‘Check for new seasons’ button"**. It now has a second half. Say whether §6 states
  what a **failed** MyAnimeList read reports.

  Four things it should say, and the check is whether you can find all four:

  1. The sweep reports what it could **not** do, not just what it found — three counts (new seasons,
     never asked, chain truncated), and one series can be in two of them.
  2. The three failure classes, in the order one sentence picks between them: `rate-limited` →
     `not-accepting` → `transient`.
  3. A run that failed **does not say "No new seasons found" at all** — the sentence plan 64 exists
     to remove.
  4. A **scheduled** run can tell you nothing in the app; its only trace is one log line per failed
     read, with the `mal_id` and the HTTP status and nothing else.

  **Failure is the bullet reading as though the button only ever reports successes**, or any of those
  four being absent, or the clause contradicting what you actually see when you run `AI`. A shrug is
  not a pass — same as `AG`: the pass condition is you agreeing a document is now honest.

  *(One deviation, flagged rather than buried: `prd/50` said this clause would be folded into the
  §6 sentence plan 63 added. It is not. That sentence was written four days later and turned out to
  be about the owner id the sync passes by hand — a different subject — so the clause went into the
  bullet that already describes what the button reports. If you would rather it sat elsewhere, say
  so; it is one paragraph to move.)*

- [x] **The provenance pointers — PASSED 2026-11-25. Unlettered, written 2026-11-23.** Claude ran
  the command at the user's request (the user took the reading half): **twelve lines, every one
  `OK`, no `BROKEN`** — five more pointers than the check predicted, which is why the pinned count
  up there is now gone. The user then read the top comment of `src/domain/genreSearch.ts` and
  `public/robots.txt` and reported both right — each naming a PRD path that opens, not a
  `<sha>:plan 38` that resolves to nothing. **The full wording, the failure cases and why twenty
  pointers were broken are up there**, written once rather than twice.

- [x] **The citations with no pointer at all — PASSED 2026-11-25. Unlettered, written 2026-11-23,
  and it carried the one judgement call of the three.** Claude ran the sweep: **`done` and nothing
  else, no `BARE` lines** — **and re-ran its mutation, which printed 28**, so the empty result is
  the skip list suppressing the two documents' narrated mentions and not a regex matching nothing.
  *(Worth keeping as a habit: a bare `done` is indistinguishable from a broken pipeline, and the
  obvious version of this sweep was already caught being wrong once.)* The user read
  `_shared/oauthOrigin.ts` and `20261014000000_oauth_return_origin.sql` — **both say plan 8** — and
  **accepted the skip-list judgement**, so `build_plan.md` and `CHECKS.md` stay exempt and get no
  pointers. **The argument for the exemption is up there rather than here.**

- [x] **The eight compressed plans — PASSED 2026-11-25, user-reported: "nothing missing".**
  Unlettered, written 2026-11-23. The user read the eight entries (plans 38, 39, 43, 46, 48, 52, 58,
  68) and found no decision they still needed that now exists nowhere. The `git show` half was
  already settled by the pointer check run the same sitting — every pointer in the repo resolves,
  those eight entries' included. **So the 1,091-line compression is confirmed lossless by the one
  person who could say.** **The full wording, including what counts as a failure and the four
  decisions kept on purpose, is under "What is left" above** — written once there rather than
  twice, so the two cannot drift.

- [x] **O. RUN 2026-11-15, and it found the thing it was written to find.** Does the Library
  remember anything when you come back from a show? **No — it remembers nothing.** The user's
  report: *"the filter is no longer selected, its back to all, the search is empty and its back to
  the top of the library with no filters basically"*.

  **That contradicts the code.** `app/(tabs)/index.tsx`'s own comment documented then, with a shipped
  bug as its evidence, that the Library stays mounted when a screen opens over it — so its filter and search
  should have survived. They did not. **Plan 43's central premise is overturned and scroll
  restoration is off the table**: putting someone back at row 200 of a list that has lost its filter
  is worse than leaving it alone. Plan 43 step 2a (check P) is what picks the cause.

  *The count lens was deliberately left out of this check, though plan 43 step 2 listed it: the
  "Count" control only renders when the status filter is `WATCHED_PARTIAL`
  (its two `statusFilter === 'WATCHED_PARTIAL'` guards in `app/(tabs)/index.tsx`), so including it
  would have forced the filter to one
  specific value for no extra information.*

- [x] **P. RUN 2026-11-15 — "everything comes back."** The browser's Back button restores the
  filter, the search and the scroll, so the Library stays mounted and the **×** was the bug. Cause
  found and fixed the same hour: `useRootNavigationState()` is not the root Stack but Expo Router's
  one-route `__root` slot, so `routePathBelow` returned `null` on **every** call and the exit always
  ran `router.replace('/')` — which rebuilds the Library. **Now check Q.**

- [x] **Q. The × fix — three things, and the second one shows you a label this app has never
  drawn.** Plan 43 step 3, built 2026-11-15.
  1. **The one you reported.** Library → set a filter, type in the search box, scroll down → tap a
     show → press **×**. **Expected: filter still set, text still in the box, still scrolled where
     you were.** Fails if any of the three resets.
  2. **From "For you", tap a show and read the back control's words.** **Expected: "Back to
     recommended".** It has said "Back to library" from every screen since the feature was written,
     because the lookup it reads was unreachable. Fails if it still says "Back to library".
  3. **A cold load still works.** Paste a `/series/<id>` URL straight into the address bar, then
     press **×**. **Expected: it goes to the Library, captioned "Back to library".** Fails if the
     control does nothing — that dead end is what plans 11 and 17 existed to fix, and this is the
     branch that could regress it.

- [x] **R. The blank Catch-up tab — the one you sent the screenshot of, fixed 2026-11-15. Four
  things, and the fourth is the real one.**
  1. **Open "For you" → Catch up** and look at the kind row (Seasons / Movies / Future releases).
     **Expected: the selected chip says its own name and count** — `Seasons (4)` or whatever yours
     reads — in white on Control Blue. Fails if it is still a blank white pill.
  2. **Tap each kind in turn.** Expected: whichever one is selected is the readable one, and the
     others stay readable too. Fails if the label disappears at any point in the cycle.
  3. **Both appearances.** Switch the system theme to dark and do it again. The dark case was a
     different flavour of the same bug — near-black on near-black, 1.10:1 rather than 1.00:1 — so a
     light-only look would only have caught half of it.
  4. **Then glance at every other chip in the app, because the fix is component-wide.** What
     changed is `AppChip`'s own style order, which is **all eleven chip sites**: the Library's filter
     chips and its scope row, Series Detail's status chips, a show's preview, the drop-reason chips,
     the shared-list page's three rows, Recommended's genre and sort chips. **Expected: all of them
     look exactly as they did before.** Fails if any selected chip is blank or pale, or if any
     chip's fill or border has changed — and that is a stop, not a tweak, since it would mean the
     ordering move reached a site that was relying on the old one.

  *Nothing here needs a device, a secret, a push or a MAL account — a browser is enough. The
  terminal half is already green: typecheck clean, 1155/1155 tests, and the new ordering test was
  run against the broken code both ways round and fails each one on its own.*

- [x] **S. The mark, after its image got 158 times smaller — and the whole check is "can you tell?"**
  Plan 46 step 3, built 2026-11-16. `AtLogoMark` used to draw the 2048x2048, 4.28 MB store icon at
  34-76 px; it now draws `assets/mark.webp`, the same artwork at 512x512, RGB, WebP q90, 28,446
  bytes. **No drawn size changed**, so this step is meant to be a visual no-op and the check is
  whether it is one.
  1. **Look at the mark on all four surfaces it appears on**: the **login screen** (the big one,
     76px), the **privacy notice**, the **Library header**, and the **wide-web sidebar** (widen the
     browser until the sidebar appears). **Expected: indistinguishable from before** - same three
     hues, same smooth gradient, same rounded corners, same crispness.
  2. **Both appearances.** Switch the system theme to dark and look again. The mark is pinned across
     appearances on purpose, so it should look identical in both - which also means a fault shows up
     in both.
  3. **Then zoom the browser to 200% and look at the login mark again.** This is the tightest case
     the arithmetic knows about: 76px drawn at 200% on a 2x screen asks for 304 real pixels out of
     512, and it is the one place a 512px source could show. Fails if the edge goes soft or blocky
     here while it was fine at 100%.

  **Failure, for all three, is any of:** visible banding or stepping in the gradient (the artwork is
  a smooth three-hue blend, which is exactly what a lossy encoder damages first), a soft or blurred
  edge, blockiness, or a mark that has changed shape or colour. **A pass is "I cannot see any
  difference".** If you can see one, say which surface and which appearance - the format decision is
  reversible and the fallback (a 512px RGB PNG, 269 KB) is costed.

  *Nothing here needs a device, a secret, a push or a MAL account - a browser is enough, and the
  mark draws for a guest. **The terminal half is entirely green and that is the point of this
  line:** typecheck clean, **1162/1162 tests over 82 suites**, and the re-measured web export is
  down from 4,524,289 image bytes to **63,217, a 98.60% fall**, hitting a figure derived on paper to
  the byte. **None of that has looked at the picture.** A hash says the file is the one that was
  measured and a byte count says the budget was met; whether the mark still renders is the one thing
  only you can say.*

- [x] **T. The Remove that used to say nothing — and the real check needs the network off.**
  Plan 58 step 2, built 2026-11-19. Removing a show from the **Series Detail** screen used to
  navigate away and swallow any failure, so a removal that did not work looked exactly like one
  that did. It now waits for the write and tells you if it failed.
  1. **The ordinary path first.** Open any show from the Library, press **Remove**, confirm.
     **Expected:** it goes, and you land back on the screen you came from. Nothing new here — this
     is the half that must not have broken.
  2. **Then turn the network off** — airplane mode on the device, or the browser's offline mode
     (DevTools → Network → Offline) on web — open another show, press **Remove** and confirm.
     **Expected, in this order:** the Remove button shows a spinner; **nothing else on the screen
     moves**; the dialog stays put and will not close if you tap outside it; then the dialog closes
     and a message reads *"Couldn't remove "<show>". It's still in your library."* Turn the network
     back on, go back, and **the show is still there** — which is the point.
  3. **Watch for one specific wrong frame** while clause 2 runs: the words *"This show isn't in
     your library."* must **never** appear, not even for an instant. That screen flashing up is the
     exact failure the hold was built to prevent, and it is the one thing a passing implementation
     and a broken one look most alike on.

  **Failure is any of:** you are taken back with nothing said (the old behaviour), the
  not-in-library screen flashes at any point, the dialog closes or can be dismissed while the
  spinner is showing, or the message is a raw database error rather than the sentence above.

  *A browser is enough — no device, no MAL account, no push, and it works on a guest. Terminal side
  is green (typecheck clean, 1166/1166 over 82 suites), but **none of that has pressed the button
  with the network off**, which is the whole of this check. The matching test is **built**
  (`__tests__/writeFailuresReported.test.ts`, plan 58 step 3): it fails if a new bare
  `.catch(() => {})` appears on a write in `app/`, and it was proved by three mutations rather than
  by passing. **What it cannot see is whether the screen behaves**, which is why this line is still
  yours.*

- [x] **U. The way back into your own account — and this one costs you the MAL tokens, on purpose.**
  Plan 52 steps 2, 3 and 4 — built 2026-11-20, 2026-11-22 and 2026-11-22, **all three riding this
  one deploy**. Clause 4 below is step 3's half and clause 6 is step 4's; neither costs anything
  beyond the sitting you are already in. When MyAnimeList refuses a refresh token, the server deletes
  the whole `mal_accounts` row — deliberately, and **MAL's refresh tokens last one month**, so any
  account away from the app for a month reaches that path. That row *was* the only record of which
  Supabase account a MAL identity belongs to, so the next "Continue with MyAnimeList" could not
  find it, and creating one hit a hard 422 on the duplicate address instead of returning the
  account. **That is the lockout this step removes**, and nothing short of running it proves the way
  back works.

  **Read the cost before you start.** Step 1 below deletes that account's MAL **access and refresh
  tokens**. Re-linking MyAnimeList at the end is what puts them back. Your **library, your marks,
  your drop reasons and your taste profile are in different tables and are not touched** — the only
  thing being deleted is the link itself.

  1. **Deploy first** — a live-project write is yours to make, not a session's:
     `npx supabase functions deploy mal-oauth-callback --use-api --yes`
  2. **In the Supabase SQL editor, as yourself**, break the link the way a dead token would:
     `delete from mal_accounts where user_id = auth.uid();`
     (If that reports `DELETE 0` and you are sure it is the right account, `auth.uid()` is null
     because the editor is running as `postgres` — set the editor's **user-impersonation** dropdown
     to your account, or paste the literal `user_id` from `select user_id, mal_user_id from
     mal_accounts;` instead. The clause is about deleting *your own* row, not about `auth.uid()`.)
     **Expected:** `DELETE 1`. If it says `DELETE 0` you are signed in as a different user, or this
     account never linked MAL — either way, stop, because the check needs a MAL-path account.
  3. **Sign out of the app**, then press **"Continue with MyAnimeList"** and approve on MAL as
     usual.
     **Expected:** you land in **your own library, with your own shows in it.**
  4. **Then break it on purpose, which is step 3's half and costs nothing.** Press **"Continue with
     MyAnimeList"** again and, on MAL's own authorization page, press **Deny** (or close it without
     approving).
     **Expected:** you land back on the login screen reading **"MyAnimeList sign-in was
     cancelled."** — a sentence, in the app's own voice.
     **Failure is** seeing a **code** instead (`access_denied`), or any developer text at all: a
     Postgres sentence about a row violating a policy, a bare `JWT expired`, or "Could not finish
     checking existing accounts." Until this step every failed MAL login forwarded whatever the
     server threw, straight onto that screen.
  5. **Re-link MyAnimeList** from Account, to restore the tokens.
  6. **Then one query, which is step 4's half.** `user_metadata.mal_user_id` was a MAL identity
     field held on our server that **nothing in the app ever read** — guardrail #6 credited it with
     making "Continue with MyAnimeList" idempotent, and that was false; the `unique` constraint on
     `mal_accounts.mal_user_id` is what does that. It is gone, and the two sign-ins you just did are
     what clear it from an account that already had it. In the SQL editor:
     `select email, raw_user_meta_data from auth.users where email like 'mal-%@mal-users.animetracker.app';`
     **Expected:** for the account you just used, **no `mal_user_id` key and no `mal_username` key**
     — `{}`, or whatever else that account carries, but neither of those two.
     **Failure is** either key still present, which means the clearing write did not run (it is
     best-effort by design, so a failure here is silent) or was deployed without this change.

  **Failure is any of:** an **empty** library (you were put into a brand-new account — the old
  behaviour, and the whole defect), any error text on the login screen in clause 3, developer text
  rather than a sentence in clause 4, or a second account appearing in `auth.users` for the same MAL
  id.

  **One thing to know before you need it:** a failed MAL login now says the same sentence whatever
  went wrong, and **the cause is no longer recorded anywhere** — `prd/38` constraint 6 forbids
  logging it, because the MAL id travelling through that function is inside guardrail #6's scope.
  So if clause 3 fails, the next move is the SQL editor and `auth.users`, not a log.

  *This is one of three checks in the file that test the **deployed system** rather than the repo,
  and it cannot be anything else: the thing being verified is what Supabase's auth server does with
  an email it already holds, which no local test can reach. Terminal side is green — typecheck
  clean, 1209/1209 over 85 suites, and `__tests__/malAccountResolution.test.ts` was proved by
  mutations rather than by passing, five for step 2 and six more for step 3 — but **every one of
  those assertions is over source text**. They can see that resolution has two keys, that a
  `listUsers` failure is not read as "no such user", and that nothing the user is shown comes from
  an error's own `message`. **They cannot see whether you get back in, or whether the sentence reads
  like one**, which is the whole of this line.*

- [x] **V. The mark's corners, after a rule replaced a multiplication — PASSED 2026-11-21, the day
  it was built.** Plan 48 step 4. The clause only the user could call — whether 8px reads as too
  square at 64 — came back fine, so `coverRadius`'s own band boundaries stand and plan 48 q2
  option (b) is **not** needed. The original wording follows, kept because it is the evidence of
  what was looked at. `AtLogoMark` used to
  compute its own radius as `size * 0.3`, so the one piece of artwork was drawn at **six different
  roundnesses** and not one of them was a value on the radius scale. `markRadius(size)` now decides
  it in three bands, and **every mark in the app gets squarer** — by a little at the small sites and
  by a lot at two of them:

  | Where | Size | Corner was | Corner is now |
  |---|---|---|---|
  | Login screen | 76 | 22.8 | **12** |
  | Privacy notice | 64 | 19.2 | **8** |
  | Share page, "isn't being shared" | 48 | 14.4 | **8** |
  | Library header / sidebar | 36 | 10.8 | **8** |
  | Library header, wide register | 34 | 10.2 | **8** |
  | Share page brand row | 26 | 7.8 | **6** |

  **No size changed** — you signed off q3 as 76 unchanged, so the mark is exactly as large as it
  was. Only the corners moved.

  1. **Sign out** so you land on the login screen, and look at the 76px mark above "AnimeTracker".
     Its corners should be **visibly squarer than you remember** — 12px on a 76px square — but it
     should still read as a rounded tile, not as a hard-edged square.
  2. **Sign back in** and look at the mark in the **Library header** (phone) or the **sidebar**
     (a wide browser window). 36px at an 8px corner.
  3. **The one to look at hardest is the privacy notice's 64px mark**, which took the largest
     proportional change (19.2 → 8). It is pre-session, so the easiest way to it is a **private
     browser window** on the web build.
  4. **Both appearances**, since the mark is a baked raster and cannot change with the theme — so
     if it looks wrong in dark, it looks wrong because of the corner, not the colour.

  **What failure looks like:** the mark reading as a **different object** between two of those
  screens (which is the defect this rule exists to remove, so seeing it here would mean the rule is
  wrong rather than that it is working); a corner that looks **clipped or cut** rather than rounded;
  or the 64px notice mark looking **square enough to be a different logo** than the 76px login one.
  **Also a failure, and the only one that is yours alone to call:** 8px simply reading as too square
  for a 64px mark. You chose `coverRadius`'s own band boundaries over a set tuned to preserve
  today's look, having been shown this exact cost — **if it reads wrong in the app, the bands are
  the thing to change, not the mechanism**, and plan 48 q2's second option is written out and
  waiting.

  *Terminal side is green and is not what this line is for: 1203 tests over 85 suites pass, `tsc
  --noEmit` is clean, the rule's own test makes 28 assertions whose every expected value was read
  off the rule's statement rather than off what the function returned, and thirteen mutants — every
  boundary moved both ways, every token value changed, the old flat 0.3 restored — were each caught.
  The ink measurement was re-run against the rule as built: **0 clipped pixels at all six sizes**,
  where the old formula clipped 48 at every one of them. **None of that can see whether the mark
  looks right**, which is the whole of this line.*

- [x] **W. One mark size for one role — PASSED 2026-11-22, the day after it was built.** Plan 48
  step 5. The resize across the 900px breakpoint showed **nothing moving**, which is exactly what a
  pass looks like here. The original wording follows, kept because it is the evidence of what was
  looked at — and the honest version of it was *"you probably cannot see it, and that is the
  point."* The Library header drew
  the mark at **34** on the wide-web register and **36** on the narrow one — same role, same screen,
  two pixels apart, with no comment at either site saying why. Plan 48 q4 read that as an accident
  rather than a decision and you signed off collapsing it. Both are now **36**, the value the
  sidebar and the phone header already used.

  1. Open the **Library** in a browser and **drag the window across the 900px width** — wide enough
     for the sidebar, then narrow enough for the phone-shaped header, and back.
     **Expected:** the mark beside "Library" is **the same size in both layouts**. Nothing jumps.
  2. While you are there, the corner stays `sm` 8 at both — the radius never depended on this,
     since 34 and 36 both fall in the same band of `markRadius`.

  **Failure is** the mark visibly changing size as the layout switches (which would mean the wrong
  site was edited), or either header mark looking wrong *beside the sidebar's*, which is the one
  thing three draw sites at one size is supposed to guarantee.

  *Two pixels at a 35px draw is about 6%, so a pass here looks like nothing happening. That is why
  the check is a resize rather than a look: the comparison is between two states of the same screen,
  which is the only way 2px is visible at all. The terminal half is pinned —
  `__tests__/markRadius.test.ts` now counts **two** `size={36}` draws in the Library screen and
  asserts `size={34}` appears nowhere, so the pair cannot drift apart again without a test failing.*

- [x] **Y. The dead MyAnimeList link — and this one has to be run *inside* check U, between its
  clauses 2 and 3.** Plan 52 step 5. Check U's clause 2 deletes your `mal_accounts` row, which is
  exactly the state this check needs: **a live app that still believes MyAnimeList is linked.** Its
  clause 3 then signs you back in and restores it, so running this in that window **costs nothing
  extra** — run it on its own and you pay for the deleted row a second time. **No deploy:** this
  step is client-side only, so it needs the app running (`npx expo start --web`, or an installed
  Android build), not a function deploy.

  MAL's refresh tokens last **one month**, and when MAL refuses one the server deletes that row on
  purpose. So this is the ordinary state of any account that has been away for a month — and until
  this step the app answered it three different wrong ways.

  1. **Do not reload the app** after check U's clause 2. A reload would re-read the link status and
     correctly hide everything; the stale belief *is* what is being tested.
  2. Open the Library's **three-dot menu**. The three MyAnimeList actions should still be there
     — "Check for new shows", "Check for new seasons", "Export to MyAnimeList".
  3. Press **"Check for new seasons"**.
     **Expected:** *"Your MyAnimeList link has stopped working."*, with a **"Link again"** button on
     the message.
     **Failure is "No new seasons found"** — that was the old behaviour and it is the worst of the
     three, because a false negative about your own library is indistinguishable from the normal
     answer.
  4. **Open the three-dot menu again.** The three MyAnimeList actions should now be **gone**. The
     app re-read the link status when the action failed; before this step they stayed on offer until
     the app was restarted.
  5. **Press "Link again"** on the message (if it is still up) or re-open the menu — it should take
     you to the Account screen, which is where MyAnimeList is linked. **Then go back to check U's
     clause 3** and carry on; signing in there restores the link.

  **If you would rather see the push path instead**, press "Export to MyAnimeList" at step 3 and
  confirm: it gives the same sentence and the same button, and **it cannot touch your MyAnimeList
  list** — there is no link for it to write through, which is the whole point. That is the path
  `prd/38` is named after ("the link that deletes the way back").

  *The terminal half is pinned and cannot see any of this: `__tests__/malLinkLost.test.ts` makes 10
  assertions — four on the predicate, including the two shapes the message really arrives in, and
  six over source text — and **six mutants were each caught by exactly one of them** (the constant
  reworded, the sync gate returning 0 again, the push catch losing its branch, the handler no longer
  refreshing the status, the Snackbar's action made unconditional, the new-shows screen keeping
  Retry). What it cannot assert is that the sentence appears on a screen, that the menu items go
  away, or that the button lands anywhere — which is the whole of this line.*

- [x] **X. The two marks a stranger sees — and the one site the new `xs` token exists for.**
  Plan 48 step 7, and it is the part of it checks V and W did not reach. Between them they looked at
  **five of the seven places the mark is drawn**: 76 on login, 64 on the privacy notice, and 36 in
  the sidebar and both Library headers. The two left are both on the **public share page**, which is
  the one screen in this app someone can land on without the app — and the smaller of them, at
  **26px**, is the only reason the radius scale grew an `xs` 6 step at all. `sm` 8 there would have
  been 0.308 of the side and clipped the artwork *worse* than the old formula; 6 is 0.231 and clips
  nothing. That arithmetic is pinned by a test. **Whether 6px at a 26px mark reads as a rounded tile
  rather than a square is not.**

  1. **The 48px mark**, which is the easier one: open your own site with **a slug that was never
     real** — e.g. `https://animetracker-btpk.onrender.com/s/nope` (or `http://localhost:8081/s/nope`
     on the dev server). You should get the **"This list isn't being shared"** screen with a mark
     above it. That is the 48px site, now at an **8px** corner where it used to be 14.4.
  2. **The 26px mark:** open a **live** share link — the Library's three-dot menu → share controls
     will give you one if there isn't one already. The mark sits in the header's brand row, beside
     the word **AnimeTracker**. That is the 26px site, at a **6px** corner where it used to be 7.8.
     It is the smallest draw in the app, so look at it closely rather than in passing.
  3. **Then make the browser window short** — drag the bottom edge up until the window is roughly
     half the screen's height — on **both** of those two screens, and confirm nothing overlaps,
     clips or becomes unreachable. This is the clause plan 48 q7 (b) asked for and the one state a
     measurement at two fixed frames could not settle. **The login screen's own short-window defect
     is already known and is not this line** — it is the first entry in `build_plan.md`'s "What is
     still owed", measured at 504px, and it is a layout fix rather than a mark one.

  **What failure looks like:** the 26px mark reading as a **hard-edged square**, or with a corner
  that looks **cut** rather than rounded (which would mean the ink ceiling was mis-measured, not
  that the band is wrong); the 26px and 48px marks reading as **two different objects**, which is
  the whole thing the Brand-Mark Shape Rule exists to prevent; or either share-page screen breaking
  in a short window. **If the 26px corner is simply too round or too square for your eye, say which
  — that is a band change in `markRadius`, one line, and it is yours to call**, exactly as the
  band question in check V was.

- [x] **AA. The spacebar that used to scroll the page — and three props you read in DevTools rather than see.**
  Plan 68, built 2026-11-23. **The first double-letter check: A–Z are all spent**, so the scheme
  from here is AA, AB, AC. Two of the app's tap targets had no accessible name, no role and no
  expanded state while their own twins had all three, and the `expanded` state that two other
  controls *did* write was being thrown away before it reached the browser. **Most of this plan is
  invisible by design — nothing a sighted user reads changed — so four of the five clauses are an
  inspection, and only the first is a behaviour you can feel.**

  **On the web dev server, and start it with `npx expo start --clear`** — this machine's Metro does
  not rebuild on a file change, so without `--clear` you would be checking last night's bundle.

  1. **The one that is a real behaviour.** Open any series' Detail screen and press **Tab** until the
     **synopsis paragraph** takes focus (you will see the focus ring land on the block of summary
     text with "Read more" under it). Press **Space**. The text should **expand**, and pressing Space
     again should collapse it. **Before today that keypress scrolled the page** and left the synopsis
     alone — react-native-web only treats a spacebar as an activation on a button-ish role, and this
     control had no role at all, so the browser's default scroll ran instead. **Press Enter** too: it
     worked before and must still work.
  2. **The synopsis's name.** Right-click the same synopsis block → **Inspect**. The element should
     carry `aria-label="Read the full summary"` and `aria-expanded` reading **`true` when expanded
     and `false` when collapsed**. Toggle it once and watch the attribute change. The label is the
     *same string* the not-yet-tracked preview screen already used for the same job, which is the
     point — before this, a screen reader read out the entire synopsis paragraph as the control's
     name.
  3. **The preview row's name.** Find a show you are **not** tracking (Discover → tap one you have
     not added) to reach the preview screen, then **Inspect** one of the season/movie rows in its
     list. It should carry `aria-label` reading roughly **"<title>, Season · 12 episodes, currently
     airing, Cover art and summary"** — the airing clause only on a row that shows the green
     **Currently airing** badge, and the last clause on every row. **What it must not be** is a label
     that says only "Cover art and summary", because a label on a row replaces everything its
     contents would have announced, so the season number and the airing badge would go silent.
  4. **The two headers whose state was being dropped.** On the **"Check for new shows"** screen (or
     the reconcile queue, if you have one), **Inspect** a show's header row — the one you tap to
     expand its seasons. It should carry `aria-expanded`, flipping between `true` and `false` as you
     expand and collapse. **Before today those two wrote the state in a form react-native-web
     discards**, so the attribute was simply absent from the page.
  5. **And the whole plan should be invisible.** Nothing's wording, spacing, size or position should
     have moved on any of those screens. Look at the Detail synopsis, the preview rows and the
     "Check for new shows" headers and confirm they look exactly as they did.

  **What failure looks like:** Space scrolling the page instead of expanding the synopsis (clause 1
  is the one that matters most — it is the only user-visible defect this plan fixes); a missing
  `aria-label`, `aria-expanded` or wrong attribute value in any inspection; a preview row whose label
  has lost the season number or the airing clause; a `validateDOMNesting` warning in the browser
  console on either the Detail or the preview screen, at any window width — those two rows now carry
  a `button` role, and the sign-off's reading says that is legal here because neither contains a real
  `<button>`, so a warning would mean that reading was wrong; or anything at all looking different.

  **Not in this check, deliberately:** the seven other places the app still writes a state web
  discards, including the entry checkboxes on the Detail screen. They are out of plan 68's scope on
  purpose and are round thirty-eight's candidate — so a checkbox row that announces no checked state
  is **known**, not a failure of this check.

- [x] **Z. PASSED 2026-11-22, the day it was built — the covers on a shared list when a stranger taps a filter, and the pass was that nothing happened.**
  Plan 67, built 2026-11-22. The public share page used to key its list by position in the
  **filtered** array while three chip rows narrow that array, so removing one row slid every row
  below it onto a different show's cell. The text swapped instantly; the **cover did not**, because
  `expo-image` holds the previous image until the new one loads — so tapping a genre showed posters
  sitting beside the wrong titles. Each row now carries the position it held in the **unfiltered**
  response, which filtering cannot move.

  **This one needs the network throttled, and that is the whole reason it is a check rather than a
  test.** On a warm cache the new cover arrives fast enough to hide the old behaviour, so an
  unthrottled look would have passed *before* the fix too.

  1. Open a **live** share link in a browser — the Library's three-dot menu → share controls will
     give you one, and `http://localhost:8081/s/<slug>` off the dev server is fine (the page builds
     its own origin on web). The list wants **a good few shows on it** and ideally more than one
     genre; a three-row list has nothing to slide.
  2. Open DevTools → **Network** and set throttling to **Slow 4G** (or "Fast 3G" — anything that
     makes a cover take a visible moment). Then **hard-reload** so the covers load under the
     throttle rather than out of the cache.
  3. Tap a **genre** chip, then a **status** chip, then the **Series / Movies** lens — the three
     filters, one at a time. After each, look at the rows that are **still on the list**.

  **What a pass looks like: nothing.** A row that survives the filter should not change its cover
  at all — no flicker, no reload, no fade. That is stronger than "no mismatched poster" and it is
  the actual property: the surviving rows keep their identity, so React never touches them.

  **What failure looks like:** a cover that belongs to a show **no longer on the list**; a cover
  **swapping or re-fading on a row that did not move**; or — the one worth looking hardest for,
  because an option was withdrawn at sign-off over exactly this — **a show missing from the list
  entirely** after a filter. Report any of those with which chip you tapped.

  **Not a failure:** clearing a filter back to **All** may fade the re-appearing rows in from their
  warm placeholder. Those rows are genuinely new to the list and that fade is `CoverImage`'s normal
  180ms transition doing its job.

- [x] **I.** Deploy first: `npx supabase functions deploy taste-candidates --use-api --yes`. Then
  open **For you**, refresh once with the Metro console visible, and **tell Claude both
  `[plan36 probe]` lines' numbers**. The first refresh is slower by design. Fails if the list got
  shorter or `ungroupableGenerated` is above zero.
- [x] **J. PASSED 2026-11-14, both halves, 9 clauses out of 9.** The genre dialog you reported on
  2026-11-10 with the screenshot. Run by script on a self-made guest
  (`scripts/capture/check-genre-scroll.mjs`), so nobody was at the keyboard — and on **Catch up**,
  which is where that dialog lives at any width (For you needs ≥900px; the narrow For you keeps
  its genres in the Filters sheet, which was never the broken one).
  **The long half:** 10 genres, 520px of content in a 398px viewport. The box held its **400px**
  budget, the actions row sat at y=701 below a box ending at y=668, scrolling moved the list's own
  `scrollTop` to 122, and the last genre came fully inside the box. **The short half:** a second
  guest with one series, 3 genres — a 158px box rather than a reserved 400, nothing to scroll
  (`scrollHeight == clientHeight`), no gap above the actions.
  **What makes this a real pass rather than a green tick: it was run against the broken code too**,
  and 4 of the 9 clauses failed there. With the `ScrollView` removed, a hit test at (566, 763) —
  below the box *and* below the buttons — answered with the genre row **"Team Sports"**, which is
  your screenshot, measured. `scrollTop` stayed 0. **Both short-list clauses passed on the broken
  code as well**, which is exactly why the short half can never stand in for the long one.
- [x] **K. The supply numbers — one refresh of "For you", and it decides whether plan 37 step 3
  gets built at all.** Open **For you** and refresh once with a console open — **browser DevTools**
  on web, the **Metro terminal** on native — then tell me both `[plan37 probe]` lines:
  `sources=… entrySeeds=… rootIds=… unionIds=… pooled=…` and `rows=…/60 grouped=…`.
  **What they decide:** if `unionIds` is meaningfully bigger than `rootIds`, widening the pool is
  worth building and step 3 ships. If the two are roughly equal, the plan **closes on the
  measurement** and step 3 is never built — that was your Q4 answer.
  **The first refresh is slower than usual by design** (one extra cached call per watched non-root
  season). **Fails if** `unionIds` is *below* `rootIds`, or if the list itself changed — this step
  is a measurement and must change nothing you can see.
  *(On a 2-series guest it printed `rootIds=20 unionIds=21`, `rows=19/60` — mechanics only; a guest
  library decides nothing here.)*
- [x] **L. The genre search box — and it is the second half that is the real check.** Open
  **For you** at full width (or **Catch up** at any width) → the genre button.
  **On your library:** a **search box** at the top of the list. Type three letters — only the
  genres containing them stay, and the dialog **shrinks** to them instead of holding its 400px.
  Type nonsense — it says **`No genre matches "…"`** with your query in it. Clear it — the whole
  list comes back.
  **On a short list** (a guest with one or two shows, so two or three genres): **no search box at
  all.** That is deliberate — it appears only from ten genres up, because a search box over three
  checkboxes makes a small dialog look like a big one.
  **Fails if** a three-genre list has a box, a query reorders the list instead of filtering it, the
  empty state does not quote what you typed, or anything from check J comes back (text over the
  buttons, a list you cannot scroll).
  **Try this one on purpose:** select a genre, then type a query that excludes it. The row vanishes
  and the selection stays — the button still counts it. That was a deliberate call and the
  alternative (keeping selected rows pinned at the top) was declined for shape. **If it reads badly
  in your hands, say so** — that is the one answer here worth revisiting.
- [x] **M. "Any of these" vs "All of these" — the new toggle at the top of the same dialog.** Open
  **For you** at full width (or **Catch up** at any width) → the genre button. Above the search box
  there is now a two-option row, with **Any of these** selected. That is the filter you have always
  had; an untouched library sees exactly the list it saw yesterday.
  **Pick two genres some of your shows share.** On *Any of these* the list is anything tagged
  either and the button reads **"2 genres"**. Press *All of these*: the list shrinks to the shows
  tagged **both**, and the button reads **"all of 2 genres"**. Try it on **both tabs** — the mode
  changes Catch up as well as Recommended, on purpose.
  **Then the clause that matters.** Pick **three** genres on *All of these*. The list will probably
  be empty — that is the normal outcome of asking for all three, not a broken filter — so the empty
  state has to read **`Nothing here matches "all of 3 genres".`**, with the *"all of"* in it. Read
  it on both tabs. If it says only "3 genres", that is a **fail**.
  **One genre selected:** both modes are the same filter, so the button must read the genre's own
  name — never "all of 1 genre".
  **Narrow the window** (so For you shows the single **Filters** button): two genres on *All of
  these* must still read **Filters (1)**, not (2) — the mode is not a filter of its own. And open
  **Filters → Genre**: the same toggle must be in there too.
  **Both clears put it back on *Any of these***: "Clear filters" in the sheet, and **"Clear all"**
  in the genre dialog.
  **Fails if** the mode survives a clear, an empty list does not say "all of", the badge counts the
  mode, you see "all of 1 genre", one register has the toggle and the other does not, or anything
  from check J comes back (text over the buttons, a list you cannot scroll — the toggle takes room
  in that same 400px box).
  **One thing was decided beyond the seven questions you signed off:** "Clear all" resets the mode,
  not just "Clear filters". Same reasoning, applied to the genre filter's own clear. **Say so if
  you want it left alone** — it is one line.
- [x] **N. The poster grid's gutters — eight of nine clauses are already measured and PASSED by
  script 2026-11-14. What is left is one tab.** `scripts/capture/check-grid-gutters.mjs`, run on a
  self-made guest against the local dev server, so nobody was at the keyboard. It measured the
  **Catch up** band — the identical `webCardGrid` in the identical capped box — at **14 window
  widths from 900 to 2560**, and all eight of these held at every one of them: gutters **equal to
  the pixel** (0 skew at all 14, against 24-vs-up-to-217 before), box width **exactly** `194n − 16`
  plus the band's padding, leftover always inside one column pitch, cards still **178px**, in-row
  gaps still **16px**, the tabs row and the grid sharing a left edge, no capped box at all below
  900px, and **no one-column flash** (78 samples through the load, narrowest 998px).
  **It was mutation-checked, which is what makes that a pass rather than a green tick.** Setting the
  band back to the mechanism the PRD originally specified (`alignSelf: 'flex-start'`) produced the
  defect exactly — left gutter **0**, right gutter up to **162px**, clause 1 failing **14 of 14**
  — while the box arithmetic and the cards stayed correct. That is also the measured proof that the
  original mechanism changed nothing: the box came out the same width in both runs, and only its
  placement moved.
  **What is left for you, and it is the only thing: the "For you" → Recommended grid.** A guest has
  no recommendation supply (that needs a linked MyAnimeList account), so the script skipped it and
  it cannot be scripted. Open **For you** at full width on your own library and look at the
  **Recommended** sections: the space left of the first card and right of the last should be
  **equal**, and the first card's left edge should sit **under the "Series (56)" heading**. Drag the
  window once across a column change and the gap **between** cards must not move.
  **Fails if** the gutters are uneven there, if the heading and the first card come apart, or if the
  gaps within a row vary — any of which would mean the one style used twice reached only one of its
  two call sites, which is the drift plan 39's criterion 6 exists for.
  **What a pass accepts:** that column now sits inboard by up to ≈96px more on a wide window — the
  trade you chose, not a failure.
- [x] **A.** Refresh "For you" once, then in the SQL editor:
  `select count(*) from api_cache where key like 'resolve:%'` — must be **non-zero**.
- [x] **B. PASSED 2026-11-13 — after the bug it found was fixed.** Run by script
  (`scripts/capture/check-browse-cache.mjs`: Playwright for the visit, PostgREST for the rows,
  since `api_cache` is `anon`-readable by policy and needs no SQL editor). The three expected keys
  were derived from the season arithmetic **before** the visit.
  **It failed first, and the failure was real:** 0 `browse:` rows before *and* after, while the
  visit made 3 `mal-discover` + 81 `mal-anime-detail` calls — and a second visit straight after made
  the same 84. The client had **never** written this table: both write-backs in
  `src/repositories/apiCache.ts` were `void supabase.from(...).upsert(...)`, and a postgrest-js
  builder only issues its `fetch` inside `then()`, so nothing was ever sent. Every row in the table
  was a `detail:` one written by the Edge Function half, which `await`s.
  **After the fix** (`.then()` at both sites, still fire-and-forget): the visit wrote **exactly the
  three predicted keys and no others** — `browse:v1:season:2026:fall:0`,
  `browse:v1:season:2027:winter:0`, `browse:v1:ranking:all:0`, with 17 `POST api_cache` now in the
  network log. **And the second visit made 0 MAL calls** — 84 → 0, which is what this line was
  always about. Netted by `__tests__/apiCacheWriteIssued.test.ts`, mutation-checked: reverting
  either site fails exactly its own test.
  **Owed check A was failing for the same cause** and is now unblocked — but it still needs your
  own account, since a guest library is too small to profile and so generates no title to resolve.
- [x] **C.** ~~`bash scripts/region-cutover/wizard.sh`, answer **n**.~~ **Done 2026-11-13.**
  Printed `19 stages` in the banner, then `Stage 1/19 - Read this first - and the gate`, and on **n**
  exited 0 with "Nothing was touched: no .env write, no supabase invocation, no project created."
  Verified rather than taken on trust: `git status` clean afterwards, `.env.region-cutover.local`
  still absent, the only `curl` above the gate sits inside an uncalled function body, and stage 5
  makes **you** pick the region by name (two warn lines against a general region), not assuming it.
- [x] **D.** ~~Read `GLOSSARY.md` term by term against `SPECS.md`'s data model.~~ **Done
  2026-11-12 — and it found two contradictions, both now fixed.** `GLOSSARY.md`'s "Display name"
  still led with the MyAnimeList username (removed 2026-11-08 under MAL §3(c)); `SPECS.md` called
  the drop point "three-way" when it has four buckets. Every status name appears exactly once.
- [x] **E.** ~~`npx jest && npx tsc --noEmit`, then read `__tests__/consentGate.test.ts`.~~ **Done
  2026-11-12.** Both clean (1078 tests / 75 suites). Eight rows for 2x2x2, each carrying the clause
  it comes from; the row that must never write is its own test.
- [x] **F. DONE — all six clauses. Five by script 2026-11-13, the last on the emulator 2026-11-14.**
  The five browser clauses: `scripts/capture/check-privacy-gate.mjs` (a fresh Playwright profile *is*
  a private window) plus `check-privacy-signout.mjs` for the sign-out round trip, which needed a
  **durable** account — a guest is destroyed on sign-out, so a second guest sign-in is a different
  user and proves nothing. The date held **to the millisecond** across signing out and back in
  (`2026-11-13T20:31:06.43+00:00` both times). **The SQL editor was never needed**: the stamp reads
  out of `user_library_meta` with the session’s own token.
  The sixth, 2026-11-14: `adb shell pm clear` left the app’s data directory **empty** (the
  143,360-byte AsyncStorage gone — 2026-11-12 had only a signed-out install, which is why this stayed
  open). The notice drew **first**, with **zero** login controls on it; its accept button started
  **below the fold** and was reached in **2 swipes**, which tests the "cannot be scrolled to its
  button" failure rather than assuming it; accepting reached login on the first tap; and
  "Continue without an account" reached the guest Library at **All (0)**. The account stamp was
  written too — `2026-11-14T08:53:44.645+00:00` — so native flushes exactly as web does.
  *Two throwaway `animetracker-checkf-*@example.com` accounts are left on the project, deletable
  whenever.*
- [x] **G.** ~~`npx jest && npx tsc --noEmit`, then read `__tests__/meterAnnouncement.test.ts`.~~
  **Done 2026-11-12.** Both clean. The first 21 names are exactly the behaviour tests and all map to
  `prd/19`; `ProgressMeter.tsx`'s two comments both say six call sites and name all six.
- [x] **H. The grid clause PASSED 2026-11-14. What is left needs TalkBack, which this AVD cannot
  install.** `scripts/capture/check-grid-announcement.mjs` settled the half that is about *what is
  there to be read*: on a guest with Black Clover added as "Currently watching" and one of its two
  seasons ticked, the **grid card** read `"Black Clover, Currently watching, 1 of 2 seasons"` —
  matching a string derived on paper from the picker’s row count **before** Add was pressed — and the
  narrow-width **list row** read the identical string. The label also carries **no `/`**: the spoken
  wording says "1 of 2" where the meter shows "1/2", and that split is the point. Mutation-checked
  by swapping the label’s two middle elements, which failed two of the three clauses and left the
  third passing.
  **Left, and not runnable here:** hearing it with TalkBack on, and the "nothing visible moved with
  TalkBack off" clause that cannot mean anything until it has been on. `Samsung_Galaxy_S21` has
  **no Play Store** (`PlayStore.enabled=false`, image `google_apis` rather than
  `google_apis_playstore`), so TalkBack cannot be installed on it — this needs a different device,
  or a sideloaded APK nobody has asked for.

---

# What to do after all of this

**1. Confirm your Supabase plan allows two active projects at once.** You need the old one alive as
your only rollback.

**2. Run the region wizard** and answer **yes** at stage 1 this time:
```bash
bash scripts/region-cutover/wizard.sh
```
19 stages. It walks you through each one and checks after each.

**3. Set aside one evening with your phone or emulator to hand** — stage 17 re-links MyAnimeList,
and sign-in may be down between two stages.

**4. Bail at stage 6 if the speed test disappoints.** It probes the new project before any data
moves. Under ~120ms and you carry on; unchanged and you stop, having lost nothing.

**5. Three stages cannot be undone by git:** stage 5 creates the project, stage 14 writes your
library into it, stage 16 repoints the app. Everything else is reads and checks, and the old project
stays untouched the whole way.

**Separately, whenever you like:** send the MAL §4(b) notice
([docs/research/mal-4b-notice.md](docs/research/mal-4b-notice.md)). It does not block anything, and
it is not waiting on the gate.
