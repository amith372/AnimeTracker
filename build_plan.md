# build_plan.md — AnimeTracker

The order in which work gets built, and what each step is made of. **Tell a session "continue" and
this is the file it reads**: take the first step not marked done, build only that step, end with the
check the user runs, and stop.

> **This file = *what to build next*.** It decides nothing about behaviour — `CLAUDE.md` says how to
> build, and a step's own PRD says what the thing is and why. On any conflict the PRD wins and this
> file is corrected.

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

## Current state, 2026-10-20

> ### Read this first, 2026-11-07: **nothing is buildable. Say so, and ask — three times over, that is what filled this list.**
>
> **Two whole PRDs were signed off and built on 2026-11-07, and every step of both started with
> that question.** `prd/11-forgot-password.md` (plan 21, all four steps) and
> `prd/9-faster-loading.md` (plan 19 steps 2 and 3, finishing a PRD drafted 2026-10-20).
>
> **The asking is not a formality, and the three rounds showed three different things.** Round one
> was "which of these four PRDs" and produced plan 21. Round two was the same question and produced
> plan 19 step 2 — which turned out to have **no open questions left of its own**, so "needs
> sign-off" in this file does not always mean "needs a decision". Round three put step 3's *actual*
> decisions up (q3, q4) and **found a question the PRD had never asked**: the persister writes
> everything to disk by default, the share link included, which the PRD's own edge-case list calls
> its sharpest failure mode while never asking what should be written. That answer — an allowlist —
> is the shape of the code.
>
> So: **an empty list is a prompt to put the sign-off-gated PRDs to the user with each one's real
> open questions, not to stop**, and reading the PRD closely enough to ask may turn up a question it
> is missing. Remaining candidates: **plan 25 steps 1 and 3**, **plan 2**, and **plan 3**, which
> stays last behind the gate regardless. What is *not* a session's to do is the useful work:
> **thirty-four gate checks over thirty-seven lines**, every one of them needing a browser, an
> emulator or a MAL account — and **the order to clear them in, with why the deployed site is the
> wrong thing to check against, is now a block at the top of the gate** (agreed 2026-11-07).
>
> **Plan 21's own two lines are the shortest on that gate**, and **34 comes before 35** — two
> minutes in the Supabase dashboard, and 35 cannot pass until it is ticked. Everything under the
> 2026-10-26 banner that follows is still true of everything *else*.
>
> ### The previous banner, 2026-10-26: **three fixes are buildable, and they are plan 30's 30a, 30b and 30c.** · all three built 2026-11-06
>
> **All four of plan 24's reviews have now run, so plan 24 is done.** The `security-review` found
> nothing at or above Medium. **Assessment B did find things**, and they are triaged into **plan
> 30**: **30a** (the touch-target fix landed on one of two adjacent styles, three times), **30b**
> (the selected chip's ✓ is 1.07:1 in light mode, and the contrast test covers the label beside it
> but not the glyph) and **30c** (a dark colour contradicts a sentence in `DESIGN.md`). All three
> are fixes the size of plans 22, 26 and 29's 29a — **no PRD and no sign-off**, in that order.
> **30d is not on that list**: it is A's open items carried forward, none of them new, and the
> largest of them is a question about teaching the dual count rather than a fix.
>
> **The critique is formally complete** — `.impeccable/critique/2026-10-26T16-41-36Z__app-tabs.md`
> synthesises A and B, scores 32/40 with no P0s, and the 2026-10-20 file now leads with a
> SUPERSEDED banner pointing at it. **Plan 27 step 6's condition is therefore half met**: the
> critique no longer blocks it, but it should not delete `.design-review/capture/` — B's browser
> evidence came out of those 37 DOM dumps with no browser, and re-taking them needs a new guest
> account and real MAL calls.
>
> **Plan 29 is fully built** — all three findings landed 2026-10-25 under
> `prd/13-three-fixes-wave-2.md`, 29b included. Its three checks are the user's.
>
> Everything else is **blocked on the gate clearing** (plan 27 step 6, plan 3), **waiting on
> sign-off** (plan 19 steps 2-3, plan 21, plan 25 steps 1 and 3, plan 2), or **answered only at a
> device** (26g, on the emulator during gate line 17).
>
> One incidental fix, 2026-10-26: `refs/remotes/origin/HEAD` was never set in this clone, which is
> what the `security-review` skill resolves its scope against — it now points at
> `refs/remotes/origin/master`. A local ref only; nothing was pushed.
>
> The banner below is what this said before plan 29, and it is still true of everything else.
>
> ### Everything that is not plan 29: **nothing is buildable. Say so and stop.**
>
> This said "one thing is buildable" for the length of 2026-10-25, which is how long plan 23 took:
> its PRD (`prd/12-one-entry-row.md`) was written and signed off that morning with all three
> questions answered as recommended, and **all four steps landed the same day**. Step 4 was the last
> of them — a pinning test plus two document corrections, nothing a user can see. **Plan 23's four
> checks are the user's** and are under plan 23 below; three are one browser sitting and the fourth
> rides on gate line 1.
>
> Plan 26 finished on 2026-10-24 except **26g**, which the review itself marked *not statically
> confirmable* — it is a `removeClippedSubviews` suspicion that is answered on the Android emulator
> during gate line 17, not by editing code. Everything else in this file is one of:
> **blocked on the gate clearing** (plan 27 step 6, plan 3), or **waiting on sign-off**
> (plan 19 steps 2-3, plan 21, plan 24's wave 2, plan 25 steps 1 and 3, plan 2).
>
> So a session told a bare "continue" **says so and stops**, rather than picking the next heading and
> starting. The useful work is the user's: the **31-line gate below, all thirty checks unrun**, and a
> sign-off on whichever PRD comes next. Offer to draft one; do not draft and build it in one go.
>
> ### Settled 2026-11-07: **`HEAD` stands on its own again.**
>
> This block said for two weeks that a fresh clone of `master` did not typecheck, because four
> untracked modules (`src/components/CoverImage.tsx`, `src/components/SectionLabel.tsx`,
> `src/hooks/usePressFeedback.ts`, `src/account/session.ts`) were imported by committed files while
> the working tree — which did typecheck — hid it. It said the call was the user's and not a
> session's. **They made it 2026-11-07**: `00fbc8d` landed all 73 files in one commit
> (+6,547/−836), `tsc` clean and 811 tests green through the pre-commit hook, and the tree is now
> empty. One commit rather than several because single files carried several plans' in-flight edits
> — the very thing that made the 26c-26f commits widen this — so splitting by plan would have
> meant splitting by hunk.
>
> **Nothing about the gate changed.** That commit was a typecheck and a test run, not a look at a
> screen, and `00fbc8d` says so itself. (Lines 1 and 2 were cleared later the same day, by reading
> rather than by committing.) **Nothing is
> pushed** — 77 commits now sit ahead of `origin/master`, and push permission is still spent.

**What a session told "continue" should build, in this order:**
1. ~~**Plan 26a — widen `api_cache`'s check constraint.**~~ **Built, and pushed 2026-10-23**
   (`20261021000000_api_cache_resolve_key_shape.sql`), together with plan 19 step 1's
   `20261023000000` and in that order. `npx supabase migration list` shows all twenty local and
   remote with no drift, which is the available evidence that both `ALTER`s committed — `db push`
   records a migration only on success, and the constraint text itself cannot be read back here
   (`db dump` needs Docker). **What remains is only the one-query check**: refresh "For you" once,
   then `select count(*) from api_cache where key like 'resolve:%'` — invariably zero before,
   non-zero after.
2. ~~**Plan 19 step 1 — cache Discover's three uncached MAL list calls.**~~ **Built 2026-10-23**,
   and its migration (`20261023000000_api_cache_browse_key_shape.sql`, the twentieth) **pushed the
   same day** with 26a's. **What remains is its check**: the Network-tab look, plus
   `select key from api_cache where key like 'browse:%' order by key` — three rows after one
   Discover visit. See plan 19 step 1 below.
3. ~~**Plan 25 step 2 — a `GLOSSARY.md`, written with `domain-modeling`.**~~ **Built 2026-10-23**
   (`GLOSSARY.md`, repo root). **What remains is its check**: read it against `CLAUDE.md`'s Data
   model and status-derivation table.
4. ~~**Plan 22's seven items, then plan 26's six fixes.**~~ **Built 2026-10-23 and 2026-10-24**,
   needing no PRD and no sign-off, as the triage said. **What remains are their checks**, which are
   gate lines 4-11, 13, 15, 17, 27-31 — and **26g**, which is not a code task: it is answered on the
   emulator during gate line 17.
5. ~~**Plan 23 — one entry row.**~~ **PRD'd, signed off and built in full on 2026-10-25.** Its four
   checks are under plan 23 below.

6. ~~**Plan 29's 29a, then 29c.**~~ **All three built 2026-10-25**, 29b included — it got its
   decision the same day and `prd/13-three-fixes-wave-2.md` covers the wave. **What remains are
   its three checks**, under plan 29.
7. ~~**Plan 24's `security-review`.**~~ **Ran 2026-10-26, no findings at or above Medium.**
   Nothing to triage from it.
8. ~~**Plan 24's Assessment B.**~~ **Ran 2026-10-26** and the critique is synthesised and complete.
   It *did* find things, so this list is not empty after all:
9. ~~**Plan 30's 30a, then 30b, then 30c**~~ — the finished critique's three plain fixes. **All
   three built 2026-11-06**, needing no PRD and no sign-off, as with plans 22, 26 and 29a. 30d was
   *not* on this list, being A's carried-forward open items whose largest piece is a product
   question rather than a fix — it was **re-verified** the same day (two of its four items were
   already built) and its two live items became `prd/14-what-the-owners-screens-dont-say.md`,
   signed off and **built in full across 2026-11-06/07**. Its three looked-at checks are gate
   line 33.

**Not empty any more, as of 2026-11-07: the answer to "continue" was plan 21 steps 2, 3 and 4 —
and all three landed that day, so it is empty again.**
This paragraph said for part of that day that nothing was buildable and a session should say so and
ask — which is what happened, and the asking is what changed it. Told "continue" with an empty
list, a session put the four sign-off-gated plans to the user with each one's real open questions
attached; they chose **plan 21**, and all three of `prd/11`'s questions were answered as
recommended in the same exchange. **Step 1 was built the same day.** So the standing instruction
held and produced work rather than a stop: an empty list is a prompt to ask which PRD to advance,
not a dead end.

10. ~~**Plan 21 steps 1, 2, 3 and 4**~~ — forgot password, `prd/11-forgot-password.md`. **Signed
    off and built in full on 2026-11-07**, the four steps in order; step 4 was documentation only
    and changed no app code. **What remains are its checks, all the user's**: gate lines 34 and 35,
    plus a clause on gate line 25.
11. ~~**Plan 19 steps 2 and 3**~~ — `prd/9-faster-loading.md`, which is now **built in full**
    (step 1 landed 2026-10-23). **Both signed off and built 2026-11-07**, the same day plan 21
    finished and for the same reason: each was put to the user with its open questions attached.
    Step 2 had none left of its own; step 3's round turned up **a question the PRD had never
    asked** — what gets written to disk — and the answer to it is the shape of the code. **Their
    checks are gate lines 36 and 37.** **This list is empty again** — see the banner above, and
    note that it has now been filled three times by asking.

Everything else in this file is still one of three kinds, and two of them are not a session's to
start.
- **Checks waiting on the user** — **thirty-four of the thirty-six**, over thirty-seven gate lines.
  Lines 1 and 2 were cleared 2026-11-07 and are ticked; both are terminal reads with no device and
  no appearance judgement in them, which is the whole reason a session could clear them at all.
  Line 26's read half went the same way, but that line stays open because its look half remains.
  **Line 34 was added the same day** by plan 21 step 1 and is the shortest on the list — two
  minutes in the Supabase dashboard — but it blocks that plan's step 3, so it is worth doing out
  of order. **Lines 36 and 37 were added the same day** by plan 19 steps 2 and 3 — 36 is one
  Discover sitting on each register, and 37 is the only line here whose failure means a revert
  rather than a fix.
  This is by far the largest outstanding category and the one blocking plan 3.
- **Work that needs a sign-off first** — plan 3 (`prd/8-closer-region.md`, written, also scheduled
  last behind the gate), plan 19 steps 2-3 (`prd/9-faster-loading.md`), plan 25 steps 1 and 3,
  plan 24's wave 2, and plan 2. **Plan 21 and the whole of plan 19 have both left this list**,
  signed off 2026-11-07. Of what remains, **none needs a PRD written** — `CLAUDE.md` exempts "a
  step the plan already names", and plan 25's steps 1 and 3 are named here with their decisions
  stated, so each wants an **answer**, not a document. (A commit on 2026-11-07 said they needed
  PRDs; that was wrong, and it matters, because it reads as weeks of work where there is one
  question.) **Plan 25 step 3 is the closest to free of them**: its one decision is where
  `docs/research/` files live and whether the three readings already done get back-filled. Plan 3's
  PRD is written and it stays last behind the gate regardless — so the gate is the only thing
  standing between this file and the region move.
- **Carried-forward debts under "What is still owed"**, which says of itself that none is a defect
  and none is scheduled — the font-barrel subpath fix and its D2 font-gate split being the largest,
  and explicitly one sitting rather than two.
Plus two items that are neither code nor a choice: **26g**, answered on the emulator during gate
line 17, and **plan 27 step 6**, which deletes `design_review.md` once the gate lines clear.

Everything *else* in this file needs a sign-off (plan 25
steps 1 and 3, plans 24's wave 2, 2 and 3) or is a check waiting on the user.
The check gate above is thirty-six checks over thirty-seven lines, **two of them now clear**; plan
3 does not start until it is empty. (That count read "thirty checks over thirty-one lines" until 2026-11-07, two lines
behind the list itself — the gate's own tail paragraph had been kept current and this sentence had
not.)

**Four things were added 2026-10-20** by a session asking what else could be made faster and what
could be reviewed before the region move. Read them where they live, not here:

- **Plan 19** (`prd/9-faster-loading.md`, drafted, awaiting sign-off) — three region-independent
  speed wins found by reading the code. Step 1 was built 2026-10-23; steps 2-3 need sign-off.
- **Plans 22, 23 and 26** — the findings of the three reviews that **did** complete that day. The
  two long-form reports are persisted under `.impeccable/critique/`; plan 26 is self-contained and
  is the whole record of the correctness review, including what it verified as *clean*.
- **Plan 24** — the two reviews still owed (`security-review` and the critique's Assessment B).
  Until B lands the design critique is formally incomplete and its snapshot says so. Read plan 24's
  sequencing argument before running them: reviews go **before** the gate is emptied, because a fix
  landed after a screen is checked invalidates that check.
- **Plan 21** — forgot password, which does not exist anywhere in the app. PRD written 2026-10-22 (`prd/11-forgot-password.md`); needs sign-off on its three questions. · **Since signed off and built in full, 2026-11-07** — like the plan 24 bullet above it, this entry is the 2026-10-20 triage as it read that day, not a live item.

**The working tree was committed on 2026-10-21, with the user's say-so, in three commits** — the
"Track marks" reword and the comment recording who settled it (`40c5000`); the three records of
2026-10-20, each saying what it is *not* (`428141e` — `prd/9-faster-loading.md` is awaiting
sign-off, the app-tabs critique is Assessment A only, the over-engineering audit is not an
`impeccable` artifact); and plan 27 wave A's file plus its two same-day fixes (`68e2192`). Each ran
the pre-commit hook: `tsc` clean, 537 tests green. **Gate line 20's earlier caveat is therefore
spent** — `HEAD` now holds `NONE: 'Track marks'`, so that check reads the same string in the tree
and in the commit. Step 3's reconciliation went in the same day as `b73e153`, so
`design_review.md` is committed too.

**Nothing is uncommitted as of 2026-11-07.** What this paragraph used to list — plan 26a's
migration, the corrected comment in `20260812000000_direct_postgres.sql`, and this file — went in
with everything else as `00fbc8d`; see the settled block above. `tsc` clean, **811** tests green
(537 when that sentence was written). Ask before committing anything further, and **git push
permission is still spent**: it was granted for a backlog that no longer exists, and 77 commits
ahead of `origin/master` is not a reason to spend it again unasked.

**A second session (`animetracker-46`) was working in this file the same day** and may still be.
It wrote plan 25 and verified plan 26a independently. Every write by both sessions was guarded on
an md5 of the file so neither could clobber the other — **do the same if another session is
active**, and claim a plan number by message before appending rather than assuming the highest.
- **Plan 18's chip was reworded to "Track marks"** — see its bullet below.

**Plan 25 was added the same day**, from a session that asked whether the `mattpocock-skills`
plugin needed updating. It does not: `1.3.1` is the only release, and upstream `main` is one
commit ahead of it inside an `in-progress/` skill the plugin does not ship. Three places the
already-installed set fits work this file owes were written up instead. Both the steps that needed no
sign-off have since been built — plan 19 step 1 and plan 25 step 2 (a `GLOSSARY.md`), both on
2026-10-23 — so what is left of this plan is its other two steps, each awaiting one.

**Plan 27 — the design review — is done through step 5 as of 2026-10-22, and its output is plan
28.** Five external design skills each read the same accumulating file and the same browser
captures and appended its own take; steps 0–3 landed 2026-10-21 (five lenses vendored at pinned
shas, 37 captures, five takes, and the `## Reconciliation` section giving each of 54 findings and
~76 declines exactly one disposition), step 4 produced `prd/10-the-second-register.md` (signed off
2026-10-22, all nine of its decisions answered), and step 5 turned that into **plan 28**. Only
step 6 is left, and it is a *condition* — delete the file once plan 28 has built and checked.
**Plan 28 is fully built as of 2026-10-23** — 28a plus all eleven steps, with the PRD's q1, q2 and
q3 answered as each came up (q1 on 2026-10-23, the other two on 2026-10-22). **What "continue" now
means:** plan 19 step 1 and plan 25 step 2, both buildable with no sign-off. Everything else wants
either a signature (plan 19 steps 2–3, plans 21 and 23, plan 3) or the user at a device — plan 28
ends with **ten of its own gate lines unrun**, and plan 27 step 6's condition (delete
`design_review.md` and `.design-review/`) is still unmet for exactly that reason: built is not
checked. Read plan 27's sequencing note before emptying the gate — like plans 20 and 24, plan 28
went **before** it, which is why it amended nine gate lines rather than adding nine.

**Plan 18 landed 2026-10-20, and was reworded the same day: the `NONE` chip reads "Track marks"** (its check is line 20 of
the gate). Four things it settled:

- **The width constraint the plan stated does not exist.** The phone chip row is a horizontal
  `ScrollView`, so a longer label does not clip. Measured against the real font — advance widths
  read out of `PlusJakartaSans_600SemiBold.ttf` at 14px rather than estimated — the five chips need
  **469px of a 360px screen before any rename**: "Forgot" is already cut at the edge and the fifth
  chip already starts ~26px past it. So length costs **scroll distance, not visibility**, which is
  what made the longest of the four candidates affordable. The wide-web register is a 240px
  vertical column where every candidate fit, "From watch marks" with 87px spare.
- **The app's own vocabulary chose the wording** (decided with the user 2026-10-20 from four
  candidates measured side by side). "Watch marks" is already on this screen — the status column's
  own footnote and "Mark all" above the entry list — while "ticks" appears in no user-facing string
  anywhere, and "list" is the word this app uses for the *MAL* list it imports from and pushes to
  (§2, §8), so "Track by list" and "Follow list" would both have read as "track this from
  MyAnimeList", the opposite of what the chip means. The plan's fourth candidate, "From seasons",
  was dropped outright: naming one half is the exact defect being fixed in the long form.
- **The long form was never reachable.** `ADD_STATUS_CHOICES` excludes `NONE`, so nothing renders
  `manualStatusLabel('NONE')` at all — "Auto — from watched seasons" was corrected to "Auto — from
  your watch marks" on principle, not because a user could read it. Three comments that used "Auto"
  as though it were the visible label were corrected alongside it.
- **The wording was revised the same day, and the second decision supersedes the first two bullets
  above.** "From watch marks" (123.7px) is now **"Track marks"** (80.6px), chosen by the user
  2026-10-20 from measured candidates — "Watch marks" 88.1px, "Automatic" 71.2px, "From marks"
  78.8px. What the first pass missed is that **the defect was grammatical, not lexical**: the
  other four chips name a state a show is *in* (Watching, Plan, Dropped, Forgot) and a
  prepositional phrase cannot complete "this show is …", so the fifth chip read as a different
  kind of thing from its own row. "Track marks" is a noun phrase and restores the parallel, while
  keeping the app's own verb and the screen's existing "marks" vocabulary. It is also 43px
  shorter than what it replaces. **One thing was raised and overruled, deliberately:** "track
  marks" is a fixed English idiom for the scars left by injecting drugs, which is the dominant
  reading of the phrase standing alone with no sentence around it. The user was told and chose it
  anyway — this is a private app for a known audience, so it is a judgement call that was made,
  not an oversight. `src/theme/statusChipLabels.ts` carries the same note so nobody reverts it
  quietly.

**Plans 13 and 15's Detail half landed 2026-10-20 as one step, and its check is outstanding**
(listed first in the gate above). The Detail screen's entry list is now two headed halves —
**Seasons** then **Movies**, through the new pure `groupEntriesByKind` (`src/domain/series.ts`) —
and the row, not the 24px box, is what ticks an entry, with the cover-and-summary popup moved to
its own ⓘ button.

**Four things that step settled or found, each of which would otherwise be re-argued:**

- **Sub-sections, not the toggle the request worded** (decided with the user 2026-10-20). This
  screen has no pagination, so headings show everything at once with no state to hold and nothing
  hidden — which is what `src/components/EntryPicker.tsx` already does in the Add dialog and the
  drop sheet. **The consequence is that plan 13's `CountScope` paragraph does not apply**: nothing
  is narrowed, so there is no lens, and the counter and meter still speak for the whole series.
  `scopedProgressHalves` is untouched.
- **A lone heading is the sub-section form of a dead control.** `groupEntriesByKind` drops an empty
  half, so `groups.length > 1` is the whole test for "the headings mean something" — a seasons-only
  show (most of them, including the screenshot this was asked about) renders exactly as it did
  before. Same rule `progressPhrase` and `meterTracks` already follow.
- **The info popup got its own ⓘ button rather than a long-press** (decided with the user
  2026-10-20), because a long-press is invisible on both registers — the same discoverability
  problem plans 11/17 hit with the hero's hover captions.
- **Two trailing buttons would not fit beside the airing badge, and that is what moved the badge.**
  A fixed 111px "Currently airing" between a flexing title and 2×48px of buttons left the title
  ~49px on a 360px phone. The badge is information, not a control, so it moved under the subtitle
  inside the text block, where it competes with nothing; an airing row's title is now *wider* than
  before this step. The alternative — the `compact` dot-only badge, which nothing in the app uses —
  was rejected because it makes colour the only channel, which `AiringBadge`'s own comment forbids.

**The nesting constraint plan 15 warned about held, and the shape that satisfies it is worth
knowing.** The row is still a plain `View` of siblings, not one `Pressable` wrapping the buttons:
react-native-web turns `accessibilityRole="button"` into a real `<button>` and Paper's two
`IconButton`s render two more. What is new is that the tick `Pressable` carries the row's own left
and vertical padding (so the gutter beside the box ticks too) and that its `accessibilityRole` is
`checkbox`, which is **not** in react-native-web's `roleComponents` map and so renders a `div` —
which is also why the two buttons must stay outside it rather than ride along inside the press
area. Arc rows, having no other control, use reconcile's single-`Pressable` shape outright.

**Plans 11 and 17 landed 2026-10-20 as one step, and its check is outstanding** (listed below).
The Detail screen's exit is now a single `close` button in the hero's top-right corner on both
registers, last in the action row after the heart and the bin, with the destination in its caption
and `accessibilityLabel` rather than in visible words. `src/domain/backDestination.ts` is the map
from "which route is under this one" to what to call it, `src/hooks/useBackDestination()` is the
navigator half, and every exit on the screen — the corner button, `LoadFailure`'s secondary action,
the not-in-library empty state, and leaving after a remove — goes through it.

**Three things that step found, each of which would otherwise be rediscovered:**

- **The nesting is the whole difficulty, and plan 17's table understated it.** The root Stack holds
  the entire bottom-tab group as one `(tabs)` route, so the previous route's *name* is only ever
  `(tabs)` and says nothing about which tab. `routePathBelow` descends into that route's own nested
  state to reach `(tabs)/index` or `(tabs)/recommend`; without the descent six of the thirteen new
  tests fail, which is how it was verified.
- **Plan 17's Discover case does not exist.** Discover never pushes to Series Detail by any route —
  `router` is declared and unused in `app/(tabs)/discover.tsx`, and `series/preview` is pushed only
  from `app/(tabs)/recommend.tsx:223`. So the "add a show from Discover through the preview screen"
  leg of its check is unreachable and is left out of the check below. Only two routes can sit under
  Detail today, and only those two are in the label map; an unmapped route reads a vague-but-true
  "Back" rather than a confident wrong name.
- **There is no long-press caption on a phone, and plan 11 assumed there was.** `HeroActionButton`'s
  caption rides `useHover`, which is a no-op off-web — its own header comment says so and says the
  `accessibilityLabel` is what carries the meaning on touch. So on the phone register the × reads
  as "leave this screen" from the icon and its destination is available to a screen reader only.
  **Decided with the user 2026-10-20: leave it.** The icons are conventional, the heart and the bin
  have always behaved this way, and a real long-press caption is a change to all three controls on
  two screens — its own small piece of work if the phone register ever makes it feel wrong, not a
  rider on a plan about something else.

**One deliberate extension beyond the two plans' wording:** `DetailHeroCard` is shared with
`app/series/preview.tsx`, which carried the same hardcoded "Back to library" and is reached only
from "For you". Deleting the link outright would have left that screen with no wide-web exit, so
`back` became an optional `{label, onPress}` prop — Detail passes none, Preview passes the hook's.

**`prd/7-how-far-and-why.md` is built in full as of 2026-10-20** — all seven steps. Plan 3 (the
region move) is specified in `prd/8-closer-region.md`, awaiting sign-off, and is deliberately
scheduled **last** because its §5 bars overlapping PRD 7. Nothing in the file is blocked.

**`taste-profile` was redeployed 2026-10-20** and the user confirmed the version moved in
`functions list`, so the two halves of step 7 are in step: the annotated dropped lines are read by
the prompt that knows about them. Nothing server-side is owed for this PRD any more — only its
checks. (The deploy needed `--use-api`, as always on this machine: without it the default path
wants Docker and fails quietly.)

**Steps 6 and 7 landed 2026-10-20.** Step 6 is `droppedPenaltyWeight` in
`src/domain/recommendations.ts` — a show abandoned five seasons in no longer condemns its genres as
hard as one abandoned in episode 1 — **and its check is confirmed** (`npx jest`, 499 tests). Step 7
carries the reason and a coarse drop bucket into the model payload, the `v2:` fingerprint and the
prompt; its deploy landed and its check is outstanding. **Steps 1–4 landed 2026-10-19
and step 5 on 2026-10-20**: "Mark all" on the Detail header, the
two-step Add dialog with the shared `src/components/EntryPicker.tsx`, the drop sheet
(`src/components/DropSheet.tsx`) behind Detail's **Dropped** chip, `series.drop_reason` with its
six signed-off codes (`src/domain/dropReason.ts`), and the reason chips
(`src/components/DropReasonChips.tsx`) in both surfaces. The checks for steps 1 and 6 are
confirmed; those for steps 2–5 and 7 are outstanding and listed below. That PRD was **written and signed off in full on 2026-10-19**
(q1 answered C, q2–q8 as recommended, `series.drop_reason` approved as specified), so all seven of
its steps are buildable in order and it covers plans 10, 12, 14 and 16 with plan 15 built into its
picker.

**One rule in that PRD had to split while step 5 was built, and it is worth knowing before the
next UI step reads §3.** `needsEntryPicker` skipped step 2 and the drop sheet for every
single-entry series, which was right while the only question was *how far* — one row holds no
decision — and wrong the moment there was also a *why*, which is a sentence about the whole show.
Black Clover, the show plan 16's request was actually written about, is one entry, so the literal
rule would have denied a reason to the feature's own example. **Decided with the user 2026-10-20:
a one-entry dropped show gets the chips with no picker.** `needsSecondStep` is now the union of
the two questions; the PRD's step 5 section carries the whole finding, including the
`toSeriesPayload` key that was missing and would have lost every reason silently.

**Step 1 chose the Detail header's layout, and plan 13 inherited it unchanged.** The phone register
is a two-row block — label and button on one row, the count above the meter on the next — because
360px cannot hold "SEASONS & MOVIES", "3/5 seasons, 2/3 movies" and a button on one line; the
wide-web row keeps all three. Plan 13 added nothing to it: the headings went *below* the meter,
with the rows they label, which is the only reason that block survived a second control.

Three things it found that change what those four plans cost: **"where did you drop" needs no new
column** at season granularity (the ticks already say it, so the reason code is the only new column
in the whole feature); **plan 14's bulk write exists twice over** and both halves are needed
(`markAllEntriesWatched` reads the cached library so it cannot serve the Add dialog, whose entries
have no ids yet — the pure `entriesToMarkWatched` is already generic enough to); and
**`isRecommendationSource` is one predicate doing two jobs**, so a show manually marked "Currently
watching" is in neither Catch up nor the For-you seed pool, and the one-line "fix" would silently
change what seeds For-you.

**One compliance finding worth keeping past that PRD's deletion:** §4(f)'s bar on handing data to
third parties is qualified **"obtained through the API"**. That is what puts a user-typed reason
code and a tick-derived season point inside the signed-off model payload, and an imported
`list_status.num_episodes_watched` outside it — so episode-level progress is out of scope by
compliance, not merely by cost, and a *user-entered* episode count would be fine where a backfilled
one would not. Every clause `CLAUDE.md` already cites was re-read against the live agreement and
holds.

**Plan 7 is finished**, and so are all five of the fixes that need no PRD — 11, 13, 15 and 17 on
2026-10-19/20, and 18 on 2026-10-20 (reworded the same day). **What is left to build is plan 26a, then plan 19 step 1** — see Current state above for the order.

**No push is owed. The remote is in step with the code** — `npx supabase migration list` on
2026-10-19 shows **eighteen applied on both sides, nothing pending, no drift**, verified after the
user ran `db push` for `20261019020000_series_drop_reason.sql`. That run also settled the other
one this section had listed as owed: `20261019010000_drop_replace_library.sql` had already landed,
which clears the terminal half of plan 7 step 5's step-5 check along with it.

**The lesson those migrations taught, stated once:** a migration that *removes* something
nothing calls can wait in either order, and the seventeenth did. A migration that *adds a column
the client immediately selects* cannot — it and the `SERIES_COLUMNS` change are **one deploy**.
That was learned on `20261019000000_reconcile_reviewed_at.sql`, where every library read between
the commit and the push asked for a column that did not exist, and the eighteenth is deliberately
sequenced that way rather than hoping.

**Both PRDs are finished and both are deliberately still here.** `prd/5-reconcile-at-scale.md`
(all six steps) and `prd/6-draw-the-rollup.md` (all five) have nothing left to write. `CLAUDE.md`
says a PRD is deleted when its last step lands, and the practice this file has settled on instead
is **deleted when its last check clears** — because between those two moments the PRD is the only
written-down form of what the user is being asked to open and what failure looks like, and because
19 source comments cite the two by path (14 and 5). Each says so in its own status header. When
they go, re-point those comments at `DESIGN.md` (which now carries the Meter's rules precisely so
the reasoning outlives the PRD) or accept that they point into git history.

Not buildable yet: plan 2, which is unscheduled, and plan 3, which is scheduled **last** and is
now specified in `prd/8-closer-region.md` awaiting sign-off. **No plan in this file still needs a
PRD written** — plans 10/12/14/16 have `prd/7`, signed off, and plan 3 has `prd/8`, drafted.
Everything left here is a check waiting on the user, and then plan 3.

**How to find the next blocked-but-not-really step: read the PRD, not just this file.** This
section claimed on 2026-10-17 that plan 7 step 5 was blocked outright by its five open questions,
and `prd/5-reconcile-at-scale.md` says of its own step 0 that it "lands whatever §7 decides". The
PRD wins, per `CLAUDE.md`, so step 0 was buildable all along and this file was simply wrong; it
landed the same day. **When this file says a step is blocked, check whether its PRD blocks all of it
or only the part that depends on the open question.**

**Nineteen checks remain as of 2026-10-20**, the newest being plan 18. PRD 7 step 1's was
confirmed in full, and step 4's terminal half cleared on 2026-10-19, leaving only the one thing a
terminal cannot answer.

## The check gate — all thirty-six clear before plan 3 starts · **2 of 36 clear, 2026-11-07**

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
> that: plans 22, 23, 26, 28, 29, 30, `prd/14`, 21 and all of 19. Lines 1 and 2 were clearable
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
> 26 stays open on its **look** half — its read half cleared 2026-11-07.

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
- [ ] 3. Library loads with both new columns (`reconcile_reviewed_at`, `drop_reason`) — pill and meter unchanged **by the migrations** (plan 28 changes both deliberately: the filter label reads **"Part-way through"**, not `Watched X/Y`, and a finished show draws no meter). One look clears two checks. Plus plan 28: the reconcile banner and the grid end on the **same edge**, covers **fade in** from the warm placeholder on a cold cache, and light is **byte-identical** to the pre-step-1 capture
- [ ] 4. The × corner exit and its caption: Library, For you, Catch up, the preview link, a cold `/series/<id>` tab, and Remove from that tab
- [ ] 5. Drop sheet: ticks stick, dismiss is not a cancel, no sheet on a one-entry show, Mark all leaves a won't-watch skipped. Plus plan 26e: on a show whose only unticked row **is** that skip (mark one season watched and one won't-watch, two-entry show), **Mark all must render greyed out** — the pre-fix behaviour is an enabled button that marks nothing and Snackbars "Nothing left to mark". Plus prd/12 step 2: these rows are the shared `EntryRow` at **compact** density — 48px and `bodyMedium`, visibly tighter than the reconcile queue's, which is the one thing that must still differ between the two
- [ ] 6. Drop reasons: six chips, survives a relaunch, unselects; a *new* show added Dropped-with-reason keeps it; one-entry show gets chips and no picker
- [ ] 7. Add dialog: Watched ticks all six, Dropped 3/6 draws, a movie has no step 2, a row taps anywhere, Add stays on screen, Back keeps the choice. Plus plan 28: the dialog **asks its question** (a group label, no straight quotes), its five rows carry **status dots**, and `preview.tsx`'s chips are a real 44dp — both edits, since `minHeight` alone does nothing while `alignItems: 'center'` cancels the stretch. Plus prd/12 step 2: these rows are the shared `EntryRow` at **compact** density — 48px and `bodyMedium`, visibly tighter than the reconcile queue's, which is the one thing that must still differ between the two
- [ ] 8. Meter, **after plan 28 step 3 answered this line's own question**: a standalone movie (one track), a plan-to-watch show now draws **no** meter (the empty 0/N read as a divider, not a baseline), a finished show draws none either, a part-way show draws one, and **5/5 seasons over 0/3 movies draws both halves** — the case a per-half rule would have deleted. Plus the Library's `COUNT` lens, and the filter label reading "Part-way through"
- [ ] 9. `/s/<slug>` beside your own Library — one show draws the same tracks in both, the page still renders, and the subheading reads **two counts** ("12/18 seasons, 2/4 movies"), never one summed fraction. Plus plan 28: a **"Watched (forgot details)" series shows no "0/2 seasons"** beneath it while a dropped one still shows its own; the measure is ~900–960 and the thumb 64×90, so the void between genres and figures is gone — check with **one show and with fifty**
- [ ] 10. Detail's entry list: Seasons/Movies headings only on a show that has both, every row ticks from anywhere, ⓘ opens the popup. Plus plan 28: the **active status chip is scrolled into view** with its scroll indicator showing, no row reads "· 0 episodes", only **one** "Data from MyAnimeList" on the wide layout — **the sidebar footer**, with the status-column footnote now reading "Watch marks stay in your account" (ruled 2026-10-22; the phone branch keeps its own line, having no sidebar) — and the wide hero no longer reads as a frame around nothing
- [ ] 20. The fifth status chip reads **Track marks**, not "Auto" or "From watch marks", and still sits on one line
- [ ] 21. Wide-web chrome headlines (sidebar wordmark, page titles, Detail hero title) still draw in Shippori Mincho, not a fallback serif — the unused 800ExtraBold weight was deleted 2026-10-21 and 700Bold is the one that draws
- [ ] 22. Recommend: the **sort** chip reads "Best match" while the **tab** keeps its name, so no two controls 60px apart are both called "Recommended"
- [ ] 23. Section headings across Discover, Recommend and the Library all read as **one element** — sentence case, one size, no tracked caps — and none collides with what it labels
- [ ] 25. Account: convert a guest to a real account — the password manager offers to save it, the visibility toggle works, and **no control is disabled without a reason beside it**. Then read the login screen aloud: no slash in "Or create/log into an account", and the two text links are visibly different choices. **Plus plan 21 step 2** (added 2026-11-07, same screen so not its own line): **"Forgot your password?" is under the password field on the signed-out branch *and* the guest branch**, and the MyAnimeList line ("those accounts have no password") is under the form on both — **showing with the email field empty, with a nonsense address in it, and with your own, identically**. Press the link with the field empty and it asks for an email rather than doing nothing; press it with any address and you get **one sentence that does not say whether that address has an account**. Failure looks like the link or the line missing from the guest branch, the line appearing or changing with what is typed (that is the oracle the whole feature is built to avoid), or a disabled-looking link

**Android emulator, light appearance**
- [ ] 11. The phone register of 4–10 and 20 above, plus the emulator half of the Paper-icon fix. Plus plan 28: **nothing is silent under a finger** — press and hold the **tick row** on Detail and the row changes before the mark does, then every card, row and chip; the three tab-bar labels are no longer clipped mid-glyph (the "y" descender is back); and the Library filter chip carries its **status dot** while the Detail chip row still carries **none**
- [ ] 12. Empty Library offers somewhere to go; Clear filters resets search and lens too; the guest-exit dialog's count matches the Library
- [ ] 13. "Check for new shows" rows read `Season 1` / `Movie 1`, and a tap in a row's right-edge padding ticks it. Plus plan 28: no row reads "· 0 episodes" beside an airing badge. Plus prd/12 step 3: an arc-tracked entry (**One Piece**) draws **non-tickable with no checkbox**, long season titles now **truncate to one line** (they did not before, and this screen adopted the shared row to get the arc branch), and **Mark all leaves that entry alone** — a count that includes it means the narrowing did not take, and the show would be added watched with an empty arc set
- [ ] 14. The four onboarding screens full width, nothing clipped, no margins that were not there before

**Android emulator, dark appearance** — `adb shell cmd uimode night yes`, reload Metro, then `night no`

> **Line 15 is now plan 28 steps 1 *and* 2, in one look.** Both were built (2026-10-22, across two
> sittings) and **neither check has been run** — they are deliberately not split, because every
> clause below lives on the same four screens in the same appearance and splitting them would mean
> switching the emulator to dark twice to look at one file's two halves. Tick the line only when the
> whole of it passes; a failure in either step's clauses fails the line.

- [ ] 15. Library → Series Detail (hardest look at the hero) → Discover → For you, in both appearances. **This is plan 28 steps 1 and 2's whole check**: the **native header bar** is themed (no `#FFFFFF` over `#17130F`), the Discover hero is **no longer the brightest thing on screen** with its search field legible rather than a void and the **"AT" mark unchanged**, an open dialog's scrim is **warm, not violet-grey**, and the depth scale reads as **three distinguishable levels** — page, then a Library row or For-you card, then an open dialog — with **no lighter-than-the-page halo** around any card. (Amended 2026-10-22 when step 2 was built: this clause used to say "a card's ground never lighter than the page", which q3's answer contradicts by construction. In dark the three steps **are** the card grounds and climb off the page on purpose, at 1.10 / 1.21 / 1.39; what may never be lighter than the page is the **cast**, which is why the halo is what you look at. A card's ground being lighter than its page is not a failure here — a card level with the dialog over it is.) Then switch to light: **byte-identical to the pre-step-1 capture except at three named pixels**, all three ruled deliberate on 2026-10-22 — (i) the native header's title/back-arrow ink, `#1C1C1E` → `#1F1A16`, React Navigation's own near-black giving way to the app's; (ii) For you's selected segment, `#E8DEF8` → `#E9EDF3`, Paper's unthemed MD3 lavender giving way to the selection wash; (iii) an open dialog's scrim, `rgba(51,47,55,.4)` → `rgba(58,42,28,.4)`, cool violet-grey giving way to warm. **Nothing else may move in light**, and a dark fix that moves a fourth light pixel is still a failed step. The carve-out is three values, not a licence — if you find a light change this list does not name, the step failed

**A fresh MAL-linked account** — the only sitting needing a clean account
- [ ] 16. Import runs behind a progress bar to a populated Library, no checklist, banner names a real N, and a relaunch does not re-import
- [ ] 17. The review surface: settle a show two ways, search narrows the list but not the counter, and a relaunch holds every settlement. Plus prd/12 steps 1-2: **One Piece** still draws "Tracked by story arc" and still does not tick, and these rows are the shared `EntryRow` at **comfortable** density (52px, `bodyLarge`, its own left inset)
- [ ] 18. A won't-watch, a manual status and a like all survive "Check for new shows", and nothing anywhere offers to *replace* a library

**Its own sitting, last** — `GROQ_API_KEY=invalid`, redeploy both model functions with `--use-api`
- [ ] 19. "For you" shows the function's own sentence with its HTTP status, not a generic error. **Restore the real key afterwards.** Plus plan 28: with a library too small to profile, the "Describe your taste above" notice is **gone** (the card above already explains it) and no user-facing copy says "deterministic ranking"

**Plan 28's own two sittings, both last** — one needs code thrown away afterwards, one is a read
- [ ] 24. Temporarily `throw` in a render body: the root boundary gives a **readable screen with a working retry**, not a white one, and a throw inside `/s/<slug>` gives a message that names **reloading**. **Remove the throws afterwards**, and check the log carries no PII
- [ ] 26. Read `DESIGN.md` top to bottom against the app in both registers and both appearances: **no claim the code contradicts, and no rule the code implements that the document omits.** Failure includes a paragraph describing something not built, a second red, or a narrowed touch-target scope. **Amended 2026-11-06 by plan 30c**, which added the two things to read hardest: the frontmatter's new `colors-dark:` block, whose 22 values must each be one `src/theme/useTheme.ts` actually sets (nothing pins the two together, so this look *is* the pin), and the `#### Dark neutrals` table under `### Neutral`, whose nine rows must each name a real role and a real pair. Also confirm the Warm Hairline sentence now says **in light** rather than "in the system", and that the Faint-Ink AA note beside it is **not** claimed for dark — dark clears AA there at 4.80:1 and light does not at 3.80:1, so a sentence carrying the shortfall across appearances is the failure.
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
- [ ] 27. **Empty lists name what emptied them** (plan 22e), one sitting in a browser. Discover: search nonsense ("zzzxqq") and read the sentence, then search a show you already track in full and read it again — the two must differ, and only the second may mention your library. Recommended: set **Movies only** and **50+ episodes** until the list empties; the sentence must quote both of those and **not** the genre chip, and "Clear filters" below it must restore the list in one press without touching the sort chip. Catch up: the same with a genre picked. Failure looks like a nonsense search claiming everything is already in your library, a sentence naming a chip sitting at its default, or a Clear filters that leaves the list empty.
- [ ] 28. **A clean native build after the dead-code deletions** (plan 22g), its own sitting because nothing else on this list rebuilds the native project: `npm ci`, `npx expo prebuild --clean`, `npx expo run:android`. Then **sign in with MyAnimeList** — the one flow the three removed packages were ever near. Failure looks like a build that cannot resolve a module, or a MAL sign-in that no longer completes.
- [ ] 29. **Mark all is one transaction** (plan 26b). Its 21st migration was pushed 2026-10-24 and `supabase migration list` shows no drift, so the function is live and the missing-function failure below should no longer be reachable — if you see it, the push did not take. Series Detail → **Mark all** on a part-way show with at least one film, and the reconcile screen → **Watched everything** on another — each reports a count matching what was outstanding and leaves every row ticked. Then the same on **One Piece**, the one arc-tracked entry and the whole reason there were two statements: open it afterwards and every arc checkbox must be ticked, not just the entry. Failure looks like the missing-function error, a count that disagrees with what was outstanding, or One Piece reading watched with its arcs empty.

- [ ] 30. **An optional chip tap costs nothing** (plan 26c), in a browser, on an account that has a taste profile. Open Recommended and let "For you" settle. Then Detail → **Dropped** on a finished show, pick a reason, change it to a different one, and tick a season or two in the picker — then come back to Recommended: the list must render **instantly, with no "Fetching…" line at all**. Then press **Regenerate** on the taste card and come back once more: that one *must* recompute. Failure looks like a recompute after the chip taps (the decoupling did not take), no recompute after the regenerate (the profile stamp is not being read), or a recompute on **every** visit including the first (the profile row is being compared before it has loaded).
- [ ] 31. **Neither reachable-cold screen has a dead exit** (plan 26d), browser only — the bug cannot occur on a phone. Work the reconcile queue to zero (or open `/reconcile` on an account with nothing unfinished), then **refresh the page**: the drained state must appear and **"Back to your library" must land you on the Library**, not sit there doing nothing. Then open **`/onboarding/new-shows`** directly in the address bar on a MAL-linked account, let it report "You're up to date", and press **Done** — same thing. Failure is either button being inert after a refresh; the pre-fix behaviour is a tap with no response at all, so check twice before calling it slow.

- [ ] 32. **Every chip is the same chip** (plan 30a and 30b, one sitting, a browser is enough). All eleven chip sites are now one `AppChip` and **five of them stopped being Paper `Chip`s** — the Library's filter chips, Recommended's genre row and sort chip, the drop-reason chips, Detail's status row, `preview.tsx`'s chips. Visit each in **both registers and both appearances** and read three things: a **selected** chip's **checkmark is visible** (30b's finding was a tick painted `textPrimary` on `primaryDark`, 1.07:1, i.e. invisible); the chip still **looks like the others around it** now that Paper is not drawing it; and it still **responds under a finger** with its press state. Then glance at the **Catch up / Recommended** toggle: it must read exactly as it did before, because 30b's prescribed fix would have taken it to **1.175:1** and was deliberately **not applied** — if that toggle's label has gone pale, someone applied it anyway. Failure looks like a selected chip with no visible tick, a chip whose fill or border no longer matches its neighbours, a chip that no longer reacts to a press, or an unreadable segmented toggle.

- [ ] 33. **What the owner's own screens now say** (`prd/14`, its steps 1, 4 and 5, one sitting, both registers). Three looks, in this order:
  - **Recommended on a phone**, unfiltered, both appearances: a **complete result card in the first viewport**, with no scrolling. One **Filters** button where there were four, still reaching all four controls — genre, sort, type, length — in a single sheet, and its count naming only the filters that *narrow*: setting a **sort** must never move the badge, because sort reorders a list and never shortens one.
  - **The Library header**, phone and wide, both appearances: a rollup reading like "48 series · 112/180 seasons, 24/40 movies watched", whose **figure matches your own `/s/<slug>` subheading exactly**. The two are read off one function now, so a disagreement is the failure rather than a discrepancy to reconcile. The count noun is deliberately *not* the same ("48 series" here, "18 shows" there) — only the figure is.
  - **Library → Part-way through**: one sentence beside the `Count` row saying why a show carries two numbers. It must be there the **moment the row is**, on a phone and in a browser, with nothing to hover and nothing to dismiss — `useHover` is a no-op off web, which is the whole reason this line exists.
  Failure looks like a first viewport that still needs a scroll; a filters badge that disagrees with what is actually filtered, or that counts the sort; a header figure that differs from the share page's; a library of only TV series reading "0/0 movies"; an empty library rendering a count line above its onboarding card; or that sentence appearing only on hover, or on only one of the two registers.

**A cold start and a second account — the one check in this list whose failure is a revert, not a fix**
- [ ] 37. **The persisted cache paints, refreshes, and never crosses accounts** (plan 19 step 3, added 2026-11-07). Sign in, let the Library paint, then **force-close and reopen**: the Library is **on screen immediately** and refreshes underneath — no spinner first. Reload the **web** app with the network throttled in the Network tab: content first. Then the half that must not fail — **sign out and sign in as a different account** (a guest will do), watching the whole way in: **no trace of the first account's library, and no share link, at any moment.** Open the share dialog on the second account and confirm it *fetches* rather than showing something already there. Both registers. Worth knowing while you look: only the library and its meta row are ever written to disk, the bound is 24 hours, and the second account's queries key by a different `auth.uid()` — so a leak would mean the allowlist in `src/domain/persistedQueries.ts` is wrong, not that a purge was forgotten. **Failure looks like** any flash of the first account's library or share link (**stop and say so — that is a revert, not a tweak**), a Library that paints and then never refreshes, a spinner on a warm start (nothing is being restored), or a crash where storage is blocked — try a private window.

**One Discover sitting, both registers**
- [ ] 36. **Discover remembers what it already fetched** (plan 19 step 2, added 2026-11-07). Open Discover and let all three rows load. **Leave the tab and come back: the rows are already there — no spinner, no "Fetching details (12/25)..." line.** Then submit a search, leave it, and come back to it. Then make a section fail (airplane mode, or throttle to offline in the browser's Network tab) and press **Retry**, which must refetch rather than sit there. Then **add a show from Discover** and confirm it leaves the row at once, **with no new request in the Network tab** — the tracked filter runs outside the cache, and that is the half of the design this proves. Both registers. **Failure looks like** a flash of empty state or a spinner on return (the cache is not being read), a Retry that does nothing (the refetch was lost in the rewrite), a newly-added show still listed (the filter moved inside the query), or a failed section reading as an empty category rather than as an error (the rethrow is gone).

**The Supabase dashboard — its own sitting, two minutes, and it unblocks plan 21 step 3**
- [ ] 35. **The whole reset, end to end** (plan 21 step 3, added 2026-11-07, **and it cannot pass until line 34 above is ticked**). On the **deployed web app**: press "Forgot your password?", follow the link from the email, set a new password, then log in with it **on the phone** — one web target for every platform is `prd/11` D2's whole claim, and this is the only thing that tests it. Then three failure paths, free once the mail is in hand: **open the same link a second time** (it must read as "ask for a new one" and the button must reach the account screen, never an error you caused), **edit one character of the token in the URL** and load it (the same dead-link screen, never a white one), and **confirm you are signed out** afterwards rather than landing in the Library. **Failure looks like** a white screen, a link landing on the login gate (that is line 34 not ticked rather than this step), a password that does not take, a session left signed in, or a second use reading as your mistake. **When this line and 34 are both ticked, `prd/11-forgot-password.md` is deleted** per the standing rule — and the same edit must turn `CLAUDE.md` §1's citation of it into the commits that built it, the way §9 already reads for plan 4's deleted PRD. `public/robots.txt` still points at the deleted `prd/2-public-share.md`, which is that mistake made once already.
- [ ] 34. **The reset link has somewhere to land** (plan 21 step 1, added 2026-11-07). Open **Auth → URL Configuration → Redirect URLs** and confirm it lists **both** of these, character for character: `https://animetracker-btpk.onrender.com/reset-password` and `http://localhost:8081/reset-password`. Add them if absent — that is `prd/11` q2's answer, signed off the same day, and **step 3's check cannot pass without it**. Then `npx jest __tests__/appUrl.test.ts`, which pins those same two strings. This line exists because it is the one part of the feature **no test can read**: Supabase refuses a `redirect_to` that is not on that list and silently falls back to the project's Site URL, which drops the user on the Library's login gate holding a URL fragment nothing consumes — a dead link that looks like a working one. **Failure looks like** either entry missing, a trailing slash on either, a **wildcard** host anywhere in that list (never, per q2 and the standing line in `oauthOrigin.ts`), or the test disagreeing with the dashboard — in which case the dashboard is right about what Supabase will accept, and `RESET_PASSWORD_PATH` is what moves. **Plus plan 21 step 4** (same two minutes, so not its own line): `CLAUDE.md`'s Setup/secrets now states this requirement and quotes both strings, so read the dashboard against that paragraph rather than against this one — and if they disagree, that paragraph is the thing to correct.

Thirty-seven lines for thirty-six checks: line 3 clears two migrations in one look, and line 11 is
the second register of eight. Lines 27 and 28 were added 2026-10-23, under the standing rule
below — 27 by plan 22e, whose three screens this list already visits but never with an *empty*
list on them, 28 by plan 22g, which is the first step to change what the native build is made
of, and 29 by plan 26b, whose migration was pushed 2026-10-24. Line 30 was added 2026-10-24 by
plan 26c — the only line on this list that passes by checking that **nothing happens**, which is
why it names the progress line to watch for rather than a thing to read. Line 31 was added the
same day by plan 26d, and is browser-only: the bug it checks cannot occur on a phone, where no
route is linkable. Line 33 was added 2026-11-07 by `prd/14`, and is the one line here whose first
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
- **Plan 5's Edge Function error messages** — needs the deliberate `GROQ_API_KEY=invalid` deploy
  and a restore afterwards, so it is its own sitting.

Each one's **Check:** block says what to open and what failure looks like. Nothing is pushed until
they are confirmed.

**A hook called outside a component shipped in plan 7 step 3 and ran for a day.** Found 2026-10-18
by the user on web, fixed in `cde12b3`: `PaperIcon` in `app/_layout.tsx` called `useThemeColors()`,
but Paper *invokes* the `settings.icon` callback (`icon({ name, color, size })`, inside the
SettingsConsumer in its own `Icon`) rather than rendering it, so every screen carrying an
IconButton, checkbox or chip threw "Invalid hook call" — in light appearance too, so this was never
a dark-mode bug. **Step 3's own check would have caught it on first load**, which is the argument
for the three emulator checks above in one sentence.

**The monthly sync has never actually worked, and now can.** Found 2026-10-15 while checking
plan 4 step 3: `series`/`series_entries` were granted to `authenticated` only, never to
`service_role` (every table added after Phase 7 got both). So `mal-monthly-sync` — which selects
eligible series, inserts new `TV_SEASON` rows and flips `new_season_available`, all as
service_role — has been failing with "permission denied for table series" since Phase 11, in the
cron run and behind the "Check for new seasons" button alike. `20261015020000_service_role_library_grants.sql`
fixes it and is pushed. **The button completed cleanly on 2026-10-18** — no "permission denied",
which is as far as a check can get on demand. A new season actually appearing is the only way to
know the walk itself is right, so that half is waiting on the world rather than on anyone.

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

**Unscheduled:** plan 2 alone.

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

**Everything is pushed, as of 2026-10-16.** The 72-commit backlog that had been sitting unpushed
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

## What is still owed

Carried forward from finished work. None of these is a defect, and none is scheduled.

- **The `@expo-google-fonts` barrels bundle every weight of every family.** Each package's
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
- **`groupIntoSeries` drops `ova`/`ona`/`special`/`music` entirely** rather than grouping them.
  Fine for the library today, but it means an ONA recommendation silently produces no row — which
  will quietly lower step 7's yield. Its own piece of work if it ever matters.
- ~~**Step 7's degrade path has never been exercised.**~~ **Observed in the wild 2026-10-15**, and
  it held: Groq decommissioned `llama-3.3-70b-versatile`, the card reported the provider's 404 on
  its own line, and the rest of the screen carried on — which is exactly what the branch was
  written to do. The deliberate test (revoke the key, refresh) was never needed. Fixed by moving
  both functions to `openai/gpt-oss-120b`; see that commit for why a reasoning model is not a
  drop-in swap. **The lesson worth keeping is that a hardcoded model id is a dated fact**: Groq
  retires them without notice, the symptom is a 404 nobody sees until a user presses the button,
  and the fix is two constants plus a deploy.
- **Phase 13's list-performance cleanup** is still open in `PLAN.md` and untouched by this plan.
- **"Let the mark be large" on the login screen.** `high-end-visual-design` f7 reads the login
  screen as the app's least-designed arrival surface and attaches its own answer to half of it: do
  **not** add a fifth gradient use, and the two free fixes (two text links at different weights,
  and the slash in "Or create/log into an account") are plan 28 step 10's copy work. What is
  deferred is the rest — **96px on a 390px screen is a favicon**, and making the mark large is a
  real option that wants the user's signature rather than a lens's. Carried here 2026-10-22 as
  `design_review.md` §5 item 22's clause (b).
- ~~**`src/theme/colors.ts`'s `shadows` use the deprecated `shadow*` style props.**~~ **Paid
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
- **`buildGenreAffinity`'s positive half cancels tag frequency rather than correcting for it**
  (found while building step 3). Dividing a tag's accumulated weight by how many of *the user's*
  series carry it yields the mean weight per carrying series, so in a library with no `liked`
  series every watched tag lands at exactly 1.0 and the profile only distinguishes which tags
  appear at all. Its comment claims a TF-IDF-style correction, which needs the tag's frequency in
  the *corpus*, not in the user's own list. Not a defect — "which tags appear in your library,
  weighted by what you liked" is a real if blunt signal, and step 3's negative half is built to be
  frequency-sensitive on its own terms. Fixing it is a behaviour change to the positive half and
  wants its own step, probably folded into step 5 when the other taste axes land.
- **One Supabase-side item from Phase 12 is still unverified**: the Render static site connected.
  Settled 2026-10-11: anonymous sign-ins are enabled, and `20260812000000_direct_postgres.sql` is
  applied on the remote with the CLI's migration history repaired to match. A stale throwaway user
  `178e75f9…` is still in `auth.users` and can only be cleared from the dashboard — its session is
  gone, so nothing can sign into it from the app. That orphan has a cause rather than being a
  one-off, and plan 5's guest-exit item is what stops the app minting more of them. Never `db push` a migration here expecting a
  no-op: `create policy` and `cron.schedule` are not idempotent.

---

# Plan 1 — Recommendations with deeper taste and real variety · **done 2026-10-14**

Nine steps (0–8, including 5½), all built and checked. `prd/1-recommendation-variety.md` was
deleted when step 8 landed, as planned, so `git log` is where its reasoning lives; what it left
owed is in "What is still owed" above.

---

# Plan 2 — The practices adopted 2026-10-11 · **not scheduled**

Approved alongside plan 1 and independent of it. Step 0 above is the fourth of these and is in
plan 1 only because it must exist before anything else is committed.

### Split the feature specs out of `CLAUDE.md`
Move §1–§8 into a `SPECS.md` read on demand, with a "Where to read" table and grep anchors in
`CLAUDE.md`; strip superseded-phase archaeology, which `PLAN.md` and git already hold. Roughly
halves what loads into every session. The rule that comes with it: a new decision replaces the old
wording outright, and how a rule came to be lives in the commit message.
**Check:** open a new session and confirm it can still find the push rules and the status-derivation
table without being told where they are.

### `docs/agents/domain.md` + `docs/agents/issue-tracker.md`
Two short files telling installed skills that `CLAUDE.md`/`SPECS.md` are the domain model and this
file is the work list, so `mattpocock-skills:domain-modeling` and friends stop looking for
`CONTEXT.md` and `docs/adr/`.
**Check:** invoke the domain-modeling skill and confirm it reads the right files instead of
proposing new ones.

---

# Plan 4 — A public, account-free share link for your list · **done 2026-10-16**

Four steps, all built and checked. `prd/2-public-share.md` was deleted when the last one cleared,
as planned; its decisions live in **CLAUDE.md §9** and the rest is in `git log`. What it left owed
is in "What is still owed" above.

---

# Plan 3 — Move the Supabase project to a closer region · **specified in `prd/8-closer-region.md`, awaiting sign-off; still scheduled last**

Asked for 2026-10-11: loading is slow, and the suspicion is that the Postgres region is far away.
**It is, and the PRD measured it rather than assuming it.** The project is in **`ap-southeast-2`
(Sydney)** and this machine is in Israel — close to the worst pairing available. Read
`prd/8-closer-region.md` for the whole thing; it is written as a **runbook**, because almost none of
this is code and most of it only the user can run. What that PRD settled, so none of it is
re-derived:

- **The premise holds: region cannot be changed in place.** Supabase's project-transfer page is
  explicit that transfers "cannot be used to transfer between different regions", and the CLI has
  no such command. So it is a new project plus a migration, as suspected.
- **The paid "Restore to a New Project" clone cannot change region** — "the data will remain in the
  same region as the source project". This matters because Supabase's own migration index says
  migration is "primarily for changing regions" and then points paid users at exactly that feature.
  **The docs contradict themselves**; the logical `db dump` route is the only one that moves region.
- **`auth.users` does not come across** on that route (`db dump` ignores the `auth` schema), and
  every `series.user_id` is an FK to it. That is the blocker, and the PRD's answer is re-register
  plus a `user_id` remap rather than hand-carrying a Supabase-managed schema between two platform
  versions.
- **The nearest AWS region is 12ms away and Supabase does not offer it** (`il-central-1`). **Region
  decided 2026-10-19: `eu-west-3` (Paris)**, on a 20-sample interleaved measurement — Paris p50
  60.7ms against Frankfurt 65.2ms, versus **Sydney's 349ms**. Either would have been fine; the gap
  is 1.6% of the saving. **The trap worth carrying: pick the *specific* region, never one of the
  three general ones** ("Central EU (Frankfurt)" is a different dropdown entry from `eu-central-1`),
  because a general region gives up read replicas *and* Management-API access — which is what
  `supabase projects list` and most of the PRD's verification run on.
- **Plan 3's old check was unmeasurable** and is corrected in the PRD: an unauthenticated
  `/rest/v1/` request is answered **at the edge** and never reaches the region, so it reads as a
  pass on a project that never moved. The probe has to be authenticated against `api_cache`, the
  one `anon`-readable table.
- **The `20260812000000_direct_postgres.sql` worry this section used to carry is settled** — it is
  applied with the migration history repaired (2026-10-11), and `migration list` showed no drift on
  2026-10-19. Nothing is owed there.
- **Three things the docs call manual, this repo already automates**: the Realtime publication, the
  extensions and both `pg_cron` schedules are all in `supabase/migrations/`, so re-pushing restores
  them. A real dividend of schema-as-code.

**Sequence it after PRD 7 entirely**, never alongside: that PRD landed and pushed the eighteenth
migration on 2026-10-19 and its step 7 may yet want another, and a half-applied schema across two
live projects is how the two diverge silently.

---

# Plan 5 — Eight things found 2026-10-14 · **all eight built; seven checked, the error-message one outstanding**

Found while checking plan 1 step 8, then while looking at the Account screen and the Library on a
wide monitor. Fixes and copy, not features, so none of them needed a PRD. **Nothing here is left
to write.** Six are built and checked, one line each below; the two that still carry a **Check:**
block are the only thing holding the plan open.

Nested `<button>` on Series Detail · **done + checked 2026-10-14**
The hero's heart and trash were unclickable · **done + checked 2026-10-14**
The ⓘ button duplicated the summary · **done + checked 2026-10-14**
Discover's Add dialog truncated the synopsis · **done + checked 2026-10-14**
A guest had two ways out and only one deleted anything · **done + checked 2026-10-15**
The wide-web Library grid laid out 6 cards, then 1 · **done + checked 2026-10-15**

### Edge Function error messages were unwrapped and then discarded · **built 2026-10-14, deployed everywhere 2026-10-17, check outstanding**
`invoke()` throws `UserFacingError` when the response status is anything but a catch-all 500, so
the sentence a function deliberately wrote for the user survives `userFacingMessage()` instead of
being replaced by a generic fallback. **The status is the tag**: every branch that worded its own
error returns a deliberate status, every handler's catch-all returns 500 with `describeError(e)` or
a raw PostgrestError message. `isUserFacingEdgeStatus` in `src/repositories/errorMessage.ts` is the
rule and `__tests__/errorMessage.test.ts` holds the functions to their half of it — a developer
string returned at 403 would otherwise land in a Snackbar with nothing to notice it. Both model
functions log Groq's body and return only the provider-refused sentence with its status, since the
status is what distinguishes a revoked key from a rate limit and the body is developer JSON.

**Check:** `supabase secrets set GROQ_API_KEY=invalid`, redeploy `taste-profile` and
`taste-candidates` (**with `--use-api`** — no Docker on this machine, and without the flag the
deploy fails quietly), then open "For you". The notice must be the function's own sentence, naming
the provider and carrying the HTTP status it got back. Put the real key back afterwards. Failure: a
generic "something went wrong" instead, or developer JSON reaching the screen.

### The Account screen stretched across a wide monitor · **built 2026-10-14; web checked 2026-10-18, phone register outstanding**
The four onboarding screens cap their content at `layout.onboardingColumn` (480) and centre it,
with the page background moved to a full-bleed parent so the cap doesn't paint a 480px stripe of
Warm Paper on the navigator's own background. **One number, not two**, settled by an `$impeccable`
run: the privacy notice is set at `bodyMedium`'s 14px, so 448 of content is ~64 characters, and 480
is the Discover searchbar's existing cap rather than a fifth unrelated width. Recorded in
`DESIGN.md`'s wide-web register, including why it is the one entry there *not* gated on the 900px
breakpoint — the same style is already correct on a phone. `login.tsx` needed no column (its
controls shrink-wrap) but its subtitle and error text did, which matters more now that an Edge
Function's own sentence reaches them verbatim. `reconcile.tsx` got the cheap version, one wrapper
around count, list and button, since plan 7 step 5 rewrites that screen.

Measured over CDP at 1920 / 900 / 390 / 320: the column is 480 and centred above the cap, full
width below it, `scrollWidth == clientWidth` at every one. **A headless screenshot at 390 looked
like it overflowed and the measurement says it doesn't** — the window-size screenshot crops a wider
layout viewport. Privacy and reconcile both need a session, so neither could be reached headlessly;
they share account's verified container exactly, which is why your check is what covers them.

**Check:** maximised browser, then the four onboarding screens — login, account, the privacy
notice and reconcile. Content sits in one centred column rather than stretching the full width, and
no screen scrolls sideways. Then the same screens on the Android emulator: there the column should
simply be full width, with nothing clipped. Failure: a screen whose text runs the whole width of the
monitor, a 480px stripe of a different background colour behind the column, or a phone layout that
now has margins it didn't have before.

# Plan 6 — "Welcome X" in the web sidebar · **done 2026-10-14**

Both halves checked. `prd/3-welcome-greeting.md` deleted. Step 2 (`mal-me`) was dropped on
evidence — "What is still owed" has the one case it would have covered.

# Plan 7 — What the design critique found · **all five steps built 2026-10-15/19; checks outstanding**

From the `$impeccable critique` run of 2026-10-14 over the whole user-facing UI, both registers.
Scored 23/40 against 24/40 in August — flat, but P0s went 2 → 1 and Error Recovery climbed on the
back of `errorMessage.ts` and the shared `LoadFailure`. Full report, with the per-heuristic table,
the persona walkthroughs and the arithmetic behind every contrast figure:
`.impeccable/critique/2026-10-14T10-58-29Z__app-tabs.md`. Read that rather than re-deriving it.

**Two decisions were taken the same day and are already written down, not pending:**
- **WCAG conformance is out of scope** for a private non-commercial app. `DESIGN.md`'s Faint Ink
  bullet now records the measured figures (3.80:1 on Warm Paper) instead of the false AA claim it
  carried, and `.impeccable/critique/ignore.md` lists what future critiques must stop raising.
  A future session must not "fix" these contrast values: leaving them is the decision.
  Three things were deliberately **not** ignored and are still live — the ~32dp status chips, the
  six unlabeled icon-only `IconButton`s, and `onPrimary` (step 3 below). Each fails for every
  user, not only an assistive-technology one; `ignore.md` says so in full.
- **`userInterfaceStyle: "light"` was not deliberate.** Step 3 turned it off, and found the premise half wrong on the way — see its section.

## What the critique never saw — point the next run at these

Asked for 2026-10-14. The run read the UI as it renders at rest, so **every transient surface was
invisible to it**: a dialog that is only mounted while a state flag is true, an error state that
needs a failure to produce, a hover style that needs a pointer. These are a large share of what the
app actually is, and several are the moments that matter most — a confirmation before a
hard-to-reverse action is exactly where clarity is worth the most. Hand the next run this list with
how to reach each, rather than asking it to find them.

**Dialogs, and what opens each:**

| Where | Dialog | How to open it |
|---|---|---|
| Library | More menu | the ⋯ button in the header |
| Library | Remove series | the remove action on a series card |
| Library | Push to MyAnimeList | the push button — only visible when MAL is linked |
| For you | Genre / Sort / Type / Length | the four filter chips above the list |
| Series Detail | Remove series | the trash icon in the hero |
| Series Detail | Entry image + summary | tap an entry's title (`EntryImageDialog`) |
| Preview | Full summary | tap the summary blurb (both registers) |
| Discover | Add series | tap any poster tile (`AddSeriesDialog`) |
| Reconcile | Replace existing library | import when a library already exists |
| Account | Delete everything | the delete action — the most destructive dialog in the app |

**Non-dialog states it also could not have seen:** every screen's loading and progress text
(Recommendations has three distinct stages with counts); empty states (an empty Library, a filtered
list with no matches, Catch up with nothing outstanding); error states and their Retry; Snackbars;
web hover styles on cards, nav rows and poster tiles; Discover's full-screen search mode; the taste
profile card in each of its four states (not enough signal, generating, generated-collapsed,
generated-expanded); and the reconcile screen at real scale, which step 5 below already covers.

**All five steps are built.** Compressed per this file's own rule — what each one found, decided
and nearly got wrong is in its commit, its tests and (for steps 2 and 5) its PRD, each read by
whoever needs it rather than by every session. What survives below is only the part a reader still
needs: the **Check:** blocks the outstanding checks above point at, and the forward-looking notes
no step consumed.

### Step 1 — Make the movie half of the rollup tell the truth · **done 2026-10-15, checked 2026-10-18**

### Step 2 — Draw the rollup · **done 2026-10-18 (`prd/6-draw-the-rollup.md`, all five steps); its step 2 checked on web, four checks outstanding**
The PRD holds the step list, all five answered §7 questions and every decision; `DESIGN.md` holds
the Meter's rules, its "Progress — two forms" section and the Don't against any future surface
summing the two halves — put there by step 5 precisely so the reasoning outlives the PRD. The four
outstanding checks are itemised above, and the PRD's §8 is where each one's detail is written. Two
cheap-to-revisit choices are recorded there rather than here: the meter carries no per-half labels
(a word per track does not fit a ~110px grid card), and the reconcile group header and the Detail
hero pill deliberately get no meter at all.

### Step 3 — Turn native dark mode on · **built 2026-10-17, check outstanding**
`"userInterfaceStyle"` is `"automatic"`, `onPrimary` and `heroGradientStart` are palette tokens,
and 12 tests in `__tests__/themeContrast.test.ts` hold the palette's contrast obligations as
arithmetic — including the 2.54:1 white-on-pale-blue regression itself, so that pairing can never
ship again. The commit carries the finding that reframed the step (Android had followed the system
appearance all along, because `expo-system-ui` is absent and the app.json key is ignored without
it, so this was a live bug rather than unreachable code) and the classification of all 33
white/black literals.

**The trap it leaves:** a future `"light"` or `"dark"` in `app.json` will be **silently ignored on
Android**, since `expo-system-ui` is deliberately not installed. Worth the package only if forcing
an appearance ever becomes a requirement.

**Check:** on the Android emulator, `adb shell cmd uimode night yes`, then reload Metro — **no
rebuild needed**, since the app.json key is ignored on Android and everything else is JS. Walk
Library → Series Detail (the hero is the one to look hardest at) → Discover → For you, then
`adb shell cmd uimode night no` and walk it again. Failure: white-on-pale-blue text on any filled
chip, badge or button; a washed-out light hero banner with unreadable white text on it; a
light-mode card stranded on a dark page; or a status dot that changes hue between appearances
(status colours are appearance-invariant by design, and a test now holds them to it).

### Step 4 — The empty Library's dead end, and the guest wipe · **done 2026-10-15; web checked 2026-10-18, phone register outstanding**

**Check:** sign in fresh as a guest and confirm the login screen now says, under the guest button,
that a guest list can't be signed back into. The empty Library should offer somewhere to go —
"Find shows to track" reaches Discover, and "Import from MyAnimeList" is offered and reaches
Account. Then on an account *with* shows, set a status filter that matches nothing and confirm
"Clear filters" brings every row back. Finally open Account and press the exit: the dialog names
how many shows would be lost, and the number matches the Library. Do the Library half in both
registers — the wide-web grid and the phone list are the same component but not the same layout.
Failure: an empty Library still offering nothing, "Clear filters" leaving the list empty (it must
reset the search box and the Watched X/Y lens too, not just the chip), or a dialog claiming zero
shows for a library that has some.

### Step 5 — Reconcile at real scale · **done; all six of `prd/5-reconcile-at-scale.md`'s steps landed (step 0 on 2026-10-17, steps 1-5 on 2026-10-19)**
Reconcile stopped being a 250-row onboarding gate and became a persisted, resumable queue over the
real library (that PRD's §3 option B, §7 q1): the import saves what MAL says immediately and lands
on a working Library, `ReconcileBanner` names the number, `app/reconcile.tsx` drains it, and
`series.reconcile_reviewed_at` is what lets it reach zero. The PRD holds every decision and all
five answered questions. Three things in it get asked about elsewhere, so they are here:

- **Plan 14's bulk write exists** — `markAllEntriesWatched(seriesId)`, one statement, with
  `entriesToMarkWatched` (`src/domain/series.ts`) owning what "all" means: seasons and movies both,
  `WONT_WATCH` never. Plans 10/12/14/16 call it rather than writing a fourth copy.
- **Nothing in the app can wipe a library any more.** Step 5 deleted `replaceAllSeries` and dropped
  the `replace_library` RPC, so the only delete the client makes is one series by id and the only
  wipe anywhere is the `delete-account` Edge Function. `__tests__/noLibraryWipe.test.ts` keeps it
  that way — it fails on either name reappearing, or on a `series`/`series_entries` delete filtered
  by anything but an `id`, which is a wipe wearing a different name. It caught one on its first
  run, in a comment written the same hour.
- **A first run force-closed mid-fetch still re-fetches.** Nothing is saved until the walk
  finishes, so this reaches the PRD's criterion 1 only in part. The refetch is cheap (`api_cache`
  is warm from the first attempt) and lands the same rows, so it costs time rather than data; a
  session that wants "re-fetches nothing" has to make the import save incrementally.

**Check (its step 0 — the two cheap defects, outstanding).** Reach the "Check for new shows"
checklist (`app/onboarding/new-shows.tsx`, from the Library's three-dot menu) and expand a show
with both seasons and films — Demon Slayer. Each row's second line should read `Season 1`,
`Season 2`, `Movie 1` rather than `TV Season`/`Movie`, numbered within its own kind. Then tap a row
anywhere other than the checkbox or the title — the padding at the right edge is the test — and
confirm it ticks, and that tapping it again unticks rather than doing nothing. Do it in both
registers. Failure: a row still reading `TV Season`, a movie numbered as if it were a season, a tap
on the row's empty space doing nothing, or a tap toggling twice and so appearing inert.

**Check (its step 3 — import stops gating, outstanding).** On a **fresh MAL-linked account** — or
an existing one with `initial_import_completed_at` cleared — open the app. You should see "Fetching
your MyAnimeList...", then "Reading season and movie details (n/m)..." with a moving bar, then land
straight on a **populated Library**. No checklist, no Confirm button, nothing to tick. The amber
banner should read "N shows look unfinished" with a real number. Then **force-close and reopen** —
it must come back to the Library, not to the import. Separately, from the three-dot menu, "Check
for new shows" should still open its own checklist (titled "New shows on MyAnimeList") and still
say "You're up to date" when there is nothing new. Do it in both registers. Failure: a reconcile
checklist appearing at all on first run; the import re-running on relaunch; the banner showing 0 or
not appearing on a library that has half-watched multi-season shows; "Check for new shows" 404ing
on a route that moved.

**Check (its step 4 — the review surface, outstanding).** With a library that has half-watched
multi-season shows, tap the amber banner on the Library. The screen should list those shows,
longest first, each with its status, its meter and two buttons. On one show press **Watched
everything** — its entries should all tick, its status should read Watched, the row should move
under a "SETTLED JUST NOW" heading with a green tick, and the counter at the top should drop by
one. On a second show expand it and tick one season by tapping the row anywhere (not just the box)
— it should stay in the list, since it is still partial. On a third press **Looks right** — it
should move to the settled group reading "Looks right · Watched X/Y", and the counter should drop
again. Type a show's name in the search box and confirm the list narrows but the counter does
**not**. Then **force-close and reopen the app**, tap the banner again: every show you settled must
still be gone from the queue and the counter must still read what it read before. Do it in both
registers. Failure: the banner still only selecting a chip; a row vanishing the moment you settle
it; the counter moving when you search; a "Watched everything" that ticks a won't-watch entry or
leaves a film unticked; anything you settled being back in the queue after the relaunch.

**Trailing housekeeping, not a step:** `.impeccable/design.json` (generated 2026-08-12) still
describes the pre-warm palette and a "Borders-Not-Shadows Rule" that 10 call sites now contradict,
and documents no dark palette. It is what the detector loads as design context. `$impeccable
doctor` reconciles it. Also worth knowing: the detector contributes **no signal** on this codebase
— proven with a positive control, an RN `.tsx` file with 1.6:1 text at 9px scans clean while the
same patterns as HTML/CSS fire two rules. Do not read a clean detector run here as a pass.

---

# Plan 8 — MAL sign-in that works in dev and production at once · **done 2026-10-14**

Both halves checked: a dev server on localhost completes MAL sign-in and the deployed site still
does. `prd/4-dev-oauth-origin.md` deleted. The one constraint it left behind — that
`oauthOrigin.ts`'s allowlist must never name a routable host, since what such a redirect carries is
a code exchangeable for a session — lives in that file's header and in `__tests__/oauthOrigin.test.ts`.

---

# Plan 9 — Make "For you" fast · **done and checked 2026-10-18**

Asked for 2026-10-14: the Recommendations list takes too long. Measured against the code rather
than guessed at, **the wall time is network round trips, not computation** — and most of them are
to our own Postgres, not to MAL. Plan 3's measurement is the unit: ~390ms per round trip to the
current region, of which ~350ms is the edge→region leg. `src/repositories/apiCache.ts`'s `cached()`
makes one of those *per anime*, and a warm run makes roughly `2 × watched series + 172 candidates +
grouping + closure` of them — several hundred. That is the whole problem, and none of it is MAL's
fault: the shared cache is doing its job, it is just being asked one key at a time.

**Nothing here changes what the list contains**, which is why it needs no PRD and why every step's
check is the same list, faster. `MAX_CANDIDATE_DETAILS` stays at 160 — plan 1 step 8 raised it
precisely so a 60-row list can fill, and lowering it would buy speed with yield. Plan 3 multiplies
all three steps below (~350ms → ~50ms a trip would cut whatever remains by roughly 7×) and is
independent of them; neither waits on the other.

### Step 1 — Stop fetching what the pipeline already holds · **done 2026-10-15, checked 2026-10-18**
`fetchDetailsAndGroup` now takes an optional `preloadedDetails` map and skips the detail fetch for
any id already in it; Recommendations passes the map it ranked from. Discover's callers pass
nothing and are unchanged. The closure-expansion passes still fetch, as planned — those ids are
genuinely new.

**Check:** open "For you" on a warm cache and watch the progress line. `Grouping results (n/N)`
should reach N almost immediately rather than crawling, and the finished list must be *the same
shows in the same order* as before the change — compare the first ten rows against a screenshot
taken first. Failure: a row that was there is missing, the order changed, or the stage still crawls
(the map isn't reaching it).

### Step 2 — One cache read per stage, not one per anime · **done 2026-10-15, checked 2026-10-18**
`cachedMany()` sits beside `cached()` in `apiCache.ts`: one chunked `select … in (keys)`, the
partition, MAL calls for the misses only at the caller's own concurrency, and one array upsert back.
All three stages are on it — the source stage's `recs:`/`detail:` pair (two bulk reads where there
were `2 × watched series`), the candidate detail stage, and each closure pass in
`fetchDetailsAndGroup`. Key space, TTL and version segments are untouched, so no warm cache was
thrown away, and the MAL request count is unchanged in both directions.

Three things worth carrying:
- **The partition is its own module**, `src/repositories/cachePartition.ts`, not a function inside
  `apiCache.ts`: importing `apiCache.ts` pulls in `supabaseClient.ts` and through it AsyncStorage's
  native module, which no Jest test can load. `__tests__/cachePartition.test.ts` pins it with an
  injected `now` and timestamps dated on paper, including a row *exactly* one TTL old — the case a
  `<=` would get wrong. Verified by flipping that comparison: three of its tests fail.
- **`concurrency` is a required option, not a default.** It is the pacing of real MAL requests
  (guardrail #3), so each call site states its own rather than inheriting a number from the cache.
- **The source stage counts a series done only once both its key spaces have settled.** Both bulk
  reads drive one counter, so without that pair count "Checking your watched series (n/N)" would
  reach N twice. A cold run still has 2 × 12 MAL requests in flight, exactly as the old
  twelve-series-wide loop making two calls apiece did.

**Check:** time "For you" end to end on a warm cache before and after. Open the browser Network tab
during a run: requests to `api_cache` should number in the handful, not the hundreds, and the stage
counters should jump in large increments rather than ticking up one at a time. The list is the same
list. Failure: a different list, hundreds of `api_cache` requests still, or a MAL call for
something that was cached a moment ago.

### Step 3 — Keep the finished list; recompute only when taste changes · **done 2026-10-15, checked 2026-10-18**
The finished list is stored in a new `recommendation_lists` table, one row per account, and the
screen hydrates from it on mount. A stored list whose fingerprint still matches the library renders
and costs nothing; one that no longer matches renders *anyway* and the recompute runs underneath
it; nothing stored computes from scratch as before. `useEffect(() => load(), [])` is gone.

The three shape decisions the step asked for, as settled:
- **Its own table, not a column on `taste_profiles`.** `taste_profiles.profile` is `not null`, so
  an account under `MIN_TASTE_VERDICTS` has no row there at all — and those are exactly the small
  libraries whose recommendations still work, since the MAL-tally and genre halves need no model.
  Sharing the row would have meant either denying them the cache or making `profile` nullable. The
  migration's header carries all three reasons.
- **A stale list stays on screen while the recompute runs**, which is the entire point. The
  progress line moves to a `bodySmall` line directly above the rows and the header's refresh
  button becomes a spinner; `ScreenState.LOADING` (which blanks the screen) is reached only when
  there is genuinely nothing to show. A recompute that *fails* underneath a list leaves that list
  alone rather than replacing it with an error — only a first load reports one. The manual refresh
  keeps the list up too: it was pressed on a list the user can see.
- **RLS owner-only**, same policy and grants as `taste_profiles`, and the table is in
  `delete-account`'s sweep — `__tests__/deleteAccount.test.ts` is what fails if a per-user table is
  ever added and the sweep isn't.

Two things worth carrying:
- **The fingerprint is `tasteFingerprint` plus a row-shape version segment** (`r1:`), the same
  convention as `apiCache`'s `DETAIL_CACHE_VERSION`: bump it when what a stored row *contains*
  changes and every stored list rebuilds itself, where otherwise an old row is still valid JSON
  and a new field would read as `undefined` for as long as the library sat still.
- **The taste fingerprint is enough even though the ranking also depends on which shows are
  tracked.** Adding a show to Plan to watch doesn't move it — but the screen already filters
  whatever list it holds against the live tracked-id set on every render, so a newly tracked show
  disappears from a restored list with no recompute at all. A *fresh ranking* after a removal still
  needs the refresh button, exactly as before this step.
  `__tests__/recommendationCache.test.ts` pins that division of labour rather than leaving it to
  the comment, along with the ticks that must and must not invalidate a list.

**The migration is applied** — pushed 2026-10-15 and confirmed against `npx supabase migration
list`, so the check below can run as written. `delete-account` still wants a redeploy (`--use-api`)
to pick up the new table in its sweep; that is belt-and-braces, since the table's `on delete
cascade` is what actually removes the row, and it blocks nothing.

**Check:** open "For you" and wait for the list, then reload the page — the same list appears with
no progress line at all. Now mark the last unwatched season of a show as watched (or like one) and
open "For you" again: it recomputes, and **the old list is on screen while it does**, with the
progress line above it and a spinner where the refresh button was. Press refresh on a loaded list
and confirm the same thing — the list stays put rather than blanking. Finally tick a season that
*doesn't* finish a show (3/5 → 4/5) and reopen "For you": it must render instantly with no
recompute. Failure: a reload still rebuilding from scratch, a like or a finishing tick not
producing a fresh list, a spinner replacing a list that was already there, or a mid-progress tick
costing a rebuild.


---

# Plan 10 — Say how far you got, at the moment you drop a show · **built in full 2026-10-19/20 by `prd/7-how-far-and-why.md` steps 2–5; checks outstanding**

Asked for 2026-10-19: *"When I click 'dropped' maybe worth adding instantly the options of what
you watched instead of going back to the library, clicking on it and then selecting what you
watched."* Five navigations, to say something the user knew at the moment they pressed the button.

The five open questions this section used to carry are **answered in `prd/7-how-far-and-why.md` §7**
(q1 C, q2–q8 as recommended), and what the ticks are worth is its §1 — read there, not here. What
survives for the steps still to come: the sheet has to **say in words that the ticks do not move
the status**, because manual status wins over derivation and a pill that stays "Dropped" after
three ticks otherwise reads as a bug. Step 3 put that sentence in `src/components/DropSheet.tsx`.
How far a user got is **read as of 2026-10-20** — the PRD's step 6 put `droppedPenaltyWeight` on
`DroppedProfileSource`, so the ticks this plan collects now scale the genre penalty instead of
sitting there. The reason still waits: step 5 records one, and step 7 is what carries it to the
taste profile.

---

# Plan 11 — One corner for every Detail control · **done 2026-10-20, with plan 17; check outstanding**

---

# Plan 12 — "Watched partially" in the Add dialog · **built 2026-10-19 by `prd/7-how-far-and-why.md` step 2, check outstanding**

Asked for 2026-10-19: *"when adding new show do add another option: something along 'watched
partially' -> pops up options for which seasons -> then you click on 'save' or 'confirm' and then
it's in the status of 'watching'. 'watched' -> auto checks all seasons."*

**Build it with plan 10, or not at all.** That plan wants the same component for the same reason —
a season picker inside `AddSeriesDialog`, shown after a status choice, so the user says how far
they got at the moment they know it rather than via the Library. Two plans, one picker; whichever
is built first should build it for both.

**It reverses a decision that is written down and tested, which is the part to sign off.**
`applyAddChoice` (`src/domain/addChoice.ts`) deliberately marks **season 1 only** for `WATCHED`,
and its comment gives the reason: "the user is saying 'I've seen this show', and season 1 is the
only part that's safe to assume from that" — a 6-season show would otherwise falsely claim to be
finished. The request's own logic answers that: **once there is an explicit "partially" option,
"Watched" can safely mean the whole thing**, because the user now has a way to say the other
thing. That is a good argument, but it changes `addChoice.ts`'s comment, its behaviour and
`__tests__/addChoice.test.ts` together — none of the three is incidental.

**The open question, and it is not small: should the partial choice really set
`CURRENTLY_WATCHING`?** Setting any manual status costs three things, because manual status wins
over derivation everywhere:

- The pill reads "Watching" instead of "Watched 3/6 seasons", so the count the user just typed in
  stops being shown.
- The show leaves **Catch up** — `getCatchUpEntries` takes only `WATCHED` and `WATCHED_PARTIAL`
  (`src/domain/recommendations.ts:6`), so "I'm 3 seasons into this" would remove it from the one
  list whose job is "what to watch next on it".
- It never enters the **reconcile queue** (plan 7 step 5 excludes every manual status), which is
  correct here — the user has just told us where they are — and worth stating so the two features
  are not read as disagreeing.

Leaving `manualStatus` at `NONE` instead gives "Watched 3/6 seasons", keeps Catch up, and is what
`WATCHED` already does for exactly this reason. The counter-argument is that "Watching" is what the
user asked for and is a truthful thing to say about a show you are partway through. **The PRD
decides; it should not be decided in passing while building.**

**Smaller questions:** does the picker list seasons only or movies too (a series can have both, and
the dual count is load-bearing)? What does a 12-season show look like inside a dialog that already
carries a synopsis? Is confirm required, or does Add commit whatever is ticked? Both registers.

---

# Plan 13 — Split seasons from movies on the Detail screen · **done 2026-10-20, with plan 15's Detail half; check outstanding**

---

# Plan 14 — "Mark all" · **specified in `prd/7-how-far-and-why.md`; both halves built 2026-10-19 (Detail checked, Add dialog outstanding)**

Asked for 2026-10-19: *"an option of 'mark all' for what you've watched of the anime on library or
when you're about to add one"*.

**This is the fourth place the same action has been asked for, and it should be built once.**
`prd/5-reconcile-at-scale.md` §8 step 4 already specifies a per-show bulk "watched everything" on
the review surface; plan 12 wants `WATCHED` in the Add dialog to tick every season; plan 10 wants
the same picker for a dropped show. Four surfaces, one action — a `markAllEntries(seriesId)` that
each calls. Building it a fourth time by hand is how four screens end up disagreeing about what
"all" means.

**It is not a UI-only change, which is the thing to know before scoping it.** There is no bulk
write: `setEntryWatchState(entryId, watchState)` (`src/repositories/AnimeRepository.ts:153`) takes
one entry, and since the Phase 12 cutover every write is a network round trip with its own
optimistic update and its own rollback. "Mark all" on a 6-season show is six of those, six
rollbacks, and six Realtime echoes. A single bulk write — one statement, one optimistic update,
one rollback — is almost certainly the right unit, and it is a repository change, not a button.

**What "all" means has to be decided, not assumed:**

- **Does it include movies?** The dual count is load-bearing everywhere else in the app; a button
  that silently ticks the films too would be the one place it is not.
- **Does it overwrite `WONT_WATCH`?** It must not. A skip is a deliberate decision and already
  counts as resolved — overwriting it would turn one tap into the destruction of several.
- **Is there an undo?** One tap replacing six is exactly where a misfire costs most, and the Detail
  screen already has a `Snackbar` for this kind of thing.

---

# Plan 15 — The row is the tap target, everywhere it isn't yet · **done: the Add-flow half 2026-10-19, the Detail half 2026-10-20 with plan 13; check outstanding**

---

# Plan 16 — Why a show was dropped, and how far in · **built in full 2026-10-20 by `prd/7-how-far-and-why.md` steps 5–7; the step 7 check needs `taste-profile` redeployed first**

Asked for 2026-10-19: *"when someone checks 'Dropped', maybe worth adding a 'where did you drop'
and a 'why did you drop' with a couple of options like 'boring' 'repetitive' 'didn't like the
story' 'didn't like characters' ... and add that to the algorithm of suggestions. I want to click
on Black Clover that I dropped it at episode 60, so I somehow want the algorithm to know that I
gave it 60 episodes out of 170 chance, realized it was boring and moved on."* Asked for a review
first, on the worry that it is too heavy on the model.

**Reviewed: it is not heavy on the model. The weight is in the data model, and the two halves of
the request have opposite costs.** Findings, in the order they matter:

**1. "Episode 60 of 170" cannot be stored today.** The app tracks per-*entry* watch state
(`UNWATCHED` / `WATCHED` / `WONT_WATCH`), never an episode number — `series_entries.episode_count`
is the season's total, and the only per-episode-ish state in the whole app is One Piece's
`watched_arc_keys`. So "where did you drop" is either a new column (`episodes_watched`, with every
write path and the import mapping that implies) or it is answered at **season** granularity
("dropped during season 3"), which the existing data already expresses for free. This is the
single biggest cost in the request and it has nothing to do with the model. **The season-level
version is the one to build first**, and it is nearly free.

**2. The "how far" half needs no model at all, and corrects a weakness the code already warns
about.** · **built 2026-10-20 (PRD step 6), check outstanding.** The finding, kept because it is
the argument for the shape that landed: `DROPPED_GENRE_WEIGHT = 1.0`
(`src/domain/recommendations.ts`) was flat — every drop counted the same, and
`DroppedProfileSource` was `{ genres }`. The Black Clover example is exactly the case that broke:
60 episodes is strong evidence *for* the genre and a verdict against the show, and only the
verdict registered, as a full -1.0 against Shounen and Action. That constant's own comment warns
about a "Shounen wipe-out" and says treat 1.0 as a ceiling. **Scaling the penalty by how little
was watched is arithmetic** — deterministic, unit-testable, zero model calls, and it made an
existing number less wrong. Best value in the whole request, and `droppedPenaltyWeight` is now
that scaling: `1 - resolved/(total + 1)`, a weight in `(0, 1]` that cheapens a deep drop without
ever erasing it. Black Clover, being one unwatched entry, still weighs the full 1 — the app cannot
see its 60 episodes, which is item 1 and is out of scope by compliance as well as by cost.

**3. The "why" half is the opposite: model-shaped, and nearly useless to the genre scorer.** ·
**built 2026-10-20 (PRD step 7), check outstanding.** "Boring", "repetitive", "didn't like the
characters" are verdicts on pacing and execution, not on genre. The only thing a genre scorer can
do with "repetitive" is penalise Shounen — the same wipe-out, now with a justification attached. A
*model* can use it ("bails on long-running battle shounen that repeat arcs"), which is precisely
what `TasteProfile.avoids` is for. So the reason codes feed the profile and the ranker does not
read them directly — the second half of that sentence is now a test
(`__tests__/tasteProfileFunction.test.ts` reads `src/domain/recommendations.ts` and finds no reason
in it) rather than a convention.

**4. Model cost of carrying them: effectively nil, with one trap.** `TastePayload` is three lists
of title strings; "Black Clover — boring, dropped in season 3" is a few tokens on a call that
already happens and is cached by `source_fingerprint`. The trap is the fingerprint itself:
`tasteFingerprint` is `rootMalId:bucket` per series, so whatever is added has to go into it, and
**anything that changes often then costs a model call every time it changes**. A reason code and a
season number change rarely — fine. A live episode counter would regenerate the profile *and* the
recommendation list on every episode ticked, which is the "too heavy" the question was about.
**Keep continuous progress out of the fingerprint, or bucket it** (quartile, say) so ordinary
watching costs nothing.

**5. One compliance question, to be signed off rather than assumed.** The PRD's position is that
the model receives title strings read from our own Postgres *and nothing else*, and
`__tests__/tasteProfileFunction.test.ts` asserts the function imports no MAL helper. An episode
count is MAL-derived data sitting in our database; the same argument very likely covers it, but it
widens a payload that was signed off as titles-only. Read the agreement again rather than
recalling it, per the standing practice.

**6. It shares a dialog with plan 10.** That plan is already "say how far you got, at the moment
you drop a show" — the "where" half of this request *is* plan 10, and the "why" half is one more
control in the same place. Build them together.

**A fixed set of reason codes, never free text** — the user proposed options rather than a text
box, which is also the right call for the payload: an enum is bounded, translatable and carries no
personal detail, where a free-text box would send whatever someone typed to a third-party model.

---

# Plan 17 — The back link names where it actually goes · **done 2026-10-20, with plan 11; check outstanding**

---

# Plan 18 — "Auto" does not say what it does · **done 2026-10-20; check outstanding**

Reworded 2026-10-20 to **"Track marks"** — see the Current state bullet for the reasoning and the
one objection that was raised and overruled.

---

# Plan 19 — Faster loading, without waiting for the region move · **specified in `prd/9-faster-loading.md`; step 1 built 2026-10-23, its check outstanding; steps 2-3 need sign-off**

Asked for 2026-10-20: are there other ways to speed up loading? Found by reading the code, not
guessed at. Three wins **independent of the region**, so none of them waits on plan 3 and all three
are multiplied by it. `prd/9-faster-loading.md` holds the evidence, the constraints, the edge cases
and the four open questions; read it rather than re-deriving. What matters here is the order:

### Step 1 — Cache Discover's three list calls · **done 2026-10-23 — `tsc --noEmit` clean, 613 tests pass (607 + 6 new), `npx expo export --platform web` clean. Its check is in `prd/9-faster-loading.md` step 1 and is NOT yet run: it needs a Network tab**
`getBrowsePageCached` in `apiCache.ts` owns the third key space (`browse:v1:ranking:all:0`,
`browse:v1:season:2026:fall:25`), and **q1 is answered as recommended — two TTLs, not one**: 7 days
for `ranking_type=all` (a lifetime ranking over tens of thousands of shows) and 6 hours for a
seasonal list (which really does move as shows are added and "Coming next season" fills in).
**Search is uncached, and now unaskable:** the cacheable kinds are a type in `apiCache.ts`
(`CacheableBrowseQuery`) and `DiscoverQuery` is that plus `SEARCH`, so the exclusion is the
compiler's rather than a convention two files keep agreeing on. **The key carries no node limit** —
`limitNodes` trims after the fetch, so the home row and the "View all" grid read one row and
expanding a section already seen costs nothing.

**It needed a twentieth migration, and that is the finding worth carrying forward.**
`20261023000000_api_cache_browse_key_shape.sql` widens `api_cache_key_shape` for the browse space.
Without it every browse write 23514s into the discarded promise and the cache never holds a row —
**plan 26a's bug exactly, for plan 26a's exact reason**, which is that the fire-and-forget write is
deliberate (an `anon` guest cannot write the table and Discover must survive it). Its branch is
*structural* where 26a's is charset-plus-cap, and deliberately so: every component is ours and
closed (MAL's ranking enum, `currentSeason()`'s four literals, a four-digit year, a page cursor),
and the structure makes **"a search is never cached" a database invariant** rather than only a
type-level one. **Both were pushed 2026-10-23, in order** — they rewrite the same constraint and the newest
definition wins, so the newest had to carry all three branches, which is why the order mattered.
`supabase migration list` shows twenty local and twenty remote with no drift.
`__tests__/apiCacheKeyShape.test.ts` is the test plan 26a should have had: it reads the key
templates out of `apiCache.ts` and the live constraint out of the newest migration that defines it,
and fails if a key space is added without a branch, if 26a's `resolve` branch is ever dropped on
the way past, or if a search key becomes spellable.

### Step 2 — `useDiscoverResults` onto TanStack Query · **signed off and built 2026-11-07** — `tsc --noEmit` clean, 871 tests pass (861 + 10 new) over 63 suites, `npx expo export --platform web` clean. **Its check is gate line 36 and is NOT yet run.** Signed off by being asked with its open questions attached and turning out to have none left of its own — prd/9's q1 and q2 were both already answered — so it was a go-ahead rather than a decision. Four things the build settled, all in `prd/9-faster-loading.md` step 2 rather than repeated here: **a failure now throws** (`runDiscoverQuery` reports failures through its progress callback and resolves anyway, so an outage would otherwise have rendered as an empty category with no retry — a regression the old state machine did not have); **`retry: false` explicitly**, because the client-wide `retry: 1` would silently re-run the whole MAL pipeline on any failure, against guardrail #3; **the progress line stays local state**, TanStack having no channel between pending and settled; and **the key went under a root of its own in `queryClient.ts`, not `libraryKeys`**, which sign-out wipes — safe only because the tracked-id filter stays outside the query, which is the same thing that lets a show added from this screen vanish with no refetch. Moving the key there is what made it unit-testable at all. **Deliberately not widened to `usePaginatedDiscover`**, the adjacent hook on the same screen: it accumulates pages rather than holding one result, so it is `useInfiniteQuery` and separate work, not the same edit twice — flagged rather than left to be noticed, since plan 30's through-line is that a fix landing on one of two adjacent sites is the defect

### Step 3 — Persist the query cache · **signed off and built 2026-11-07** — `tsc --noEmit` clean, 889 tests pass (871 + 18 new) over 64 suites, `npx expo export --platform web` clean. **Its check is gate line 37 and is NOT yet run.**
Three questions answered that day, the first two as recommended and the third one the PRD had
implied without ever asking: **24 hours** for the staleness bound, **both platforms with no
platform branch**, and — the one that shaped the code — **an allowlist of the library and its meta
row**, rather than persisting everything and extending sign-out's purge to the disk copy. That
alternative is what the PRD's edge-case list was written for, and it makes the leak impossible only
as long as nobody forgets the second half.

**It did not re-open "no offline support."** The line the sign-off turned on, from the PRD's
Constraints: a persisted *read* cache that always revalidates, with no local source of truth, no
writes served from disk, no conflict resolution and no sync engine, is categorically different from
the ~2,000 lines the 2026-08-12 cutover deleted. Nothing is read *instead of* Postgres — only
before it answers.

Three files, and the split is the design: `src/domain/persistedQueries.ts` holds the allowlist and
the two constants, pure (in `domain/` because it is the security-relevant half, and because
`queryPersister.ts` reaches AsyncStorage and cannot be imported under Jest — which would have left
the one decision that matters tested by reading its own source);
`src/repositories/queryPersister.ts` holds the persister, each of its three storage calls wrapped in
its own try/catch so a throw during restore cannot take the provider down on startup; and
`app/_layout.tsx` holds the provider and no policy at all. **Two details the plan did not say:**
`defaultShouldDehydrateQuery` is **ANDed** with the allowlist rather than replaced, or a *failed*
library query would be written to disk and painted next launch as though it were data; and `buster`
carries a cache version, the `api_cache` hazard from `CLAUDE.md`'s Conventions in a second place.
**The sign-out delete is belt-and-braces, not the protection** — the allowlist is that, and a
second account's queries key by a different `userId` regardless; what the delete removes is the copy
left at rest on a shared device. Full reasoning in `prd/9-faster-loading.md` step 3.

**Plan 19 is now built in full** — steps 1 (2026-10-23), 2 and 3 (both 2026-11-07). What remains
are its three checks, all the user's: gate lines 36 and 37, and step 1's Network-tab look.
`prd/9-faster-loading.md` stays on disk until they clear.

**Step 4, deliberately not here:** the two library indexes are shaped for the deleted Phase 9/10
sync engine. Worth single-digit ms against a 350ms RTT, and PRD 8 §5 bars overlapping migrations
with the region move, so it **rides with plan 3** rather than earning a migration of its own.

---

# Plan 20 - Four reviews · **superseded 2026-10-20: three ran, two are still owed**
**Kept for the sequencing argument below, which still governs.** The history: four read-only
reviews were approved and launched 2026-10-20 and **all four died on an account-level session
limit before producing a single finding**. They were resumed later the same day from their saved
transcripts rather than restarted, and **three completed** - the over-engineering audit, the
design critique's Assessment A, and the correctness code review. Their findings are **plans 22,
23 and 26**; the two long-form reports are persisted under `.impeccable/critique/`, and plan 26
is self-contained. **Plan 24 holds the two still owed** (`security-review` and Assessment B).
**The lesson from the failure:** five heavy agents launched at once exhausted the window and
returned nothing, so launch or resume them in waves of two or three.

Four read-only reviews were approved and launched 2026-10-20, and **all four died on an
account-level session limit before producing a single finding**. Nothing was reported, nothing was
triaged, nothing is on disk. They are: **`ponytail-audit`** (whole-repo over-engineering),
**`impeccable critique`** (design, against the recorded 23/40 baseline of 2026-10-14), a
**correctness `code-review`** over `origin/master..master`, and a **`security-review`** of the same
range. Re-run them; they need no user input while they work.

**The sequencing argument, which is the part worth keeping:** run them **before** the check gate is
emptied, not after. The gate's own rule is that anything built between now and plan 3 adds a line
to it — so a fix landed *after* a screen is checked invalidates that check, while a fix landed
before means one sitting covers both. The discipline that comes with it: **triage, do not fix
everything found** — (a) fix now if it touches a screen you are about to check anyway, (b) defer to
"What is still owed", (c) decline. A review that produces 30 fixes turns a 19-line gate into a
40-line one.

**Two prerequisites, already established so they are not rediscovered:**
- **`$impeccable doctor` was run 2026-10-20.** One finding, `design-sidecar-stale` (severity
  `mention`): `.impeccable/design.json` predates DESIGN.md's edits. **Deliberately not acted on** —
  the critique reads `DESIGN.md`, which is current, while the stale sidecar feeds the *detector*,
  which is mute here. Its offered fix is `document`, which regenerates DESIGN.md from code and
  would risk flattening the Track Sand sign-off and the "don't re-assert AA without re-measuring"
  warning that were put there precisely to outlive a PRD. Leave it.
- **A clean detector run is not a pass.** Proven with a positive control: an RN `.tsx` with 1.6:1
  text at 9px scans clean while the same patterns as HTML/CSS fire two rules.

**Wave 1 ran 2026-10-20 and two of the four landed.** The over-engineering audit and design
Assessment A are **persisted** — `.impeccable/critique/2026-10-20__over-engineering-audit.md` and
`.impeccable/critique/2026-10-20T16-30-00Z__app-tabs.md`. Their findings are plans 21-23 below.
**Still owed: the correctness `code-review`, the `security-review`, and Assessment B.** Until B
lands the critique is formally incomplete and its snapshot carries a banner saying so — plan 24.

**The design review scored 30/40, against 23/40 on 2026-10-14, with P0s now at zero.** Design
specificity 8/10 ("nothing here reads as a template"). Weakest axis: Consistency, **2/4**, which is
what plans 22c/22d/23 are about. The audit's verdict was that the codebase is in good shape — zero
unused exports bar three, no speculative abstraction, no reinvented stdlib.

---

# Plan 21 — Forgot password · **built in full 2026-11-07** (`prd/11-forgot-password.md`, written 2026-10-22, signed off and all four steps landed 2026-11-07)

Compressed the day it landed, per this file's own rule. The design — D1-D6, the three signed-off
questions, every step's reasoning and the two extractions an existing guard forced — is in
`prd/11-forgot-password.md`, which stays on disk until its checks clear. **Nothing here is left to
build.**

**What survives it: three checks, all the user's.**
- **Gate line 34** (step 1, and now step 4's too) — the Supabase dashboard's Redirect URLs list.
  Two minutes, and **it blocks line 35**.
- **Gate line 35** (step 3) — the whole reset end to end, the feature's real check.
- **A clause on gate line 25** (step 2) — the same screen that line already opens.

**And one debt, recorded on line 35**: when 34 and 35 clear, `prd/11` is deleted, and the same edit
must turn `CLAUDE.md` §1's citation of it into the commits that built it — `public/robots.txt`
still points at the deleted `prd/2-public-share.md`, which is that mistake made once already.

---

# Plan 22 — What the two reviews found, worth building · **triaged 2026-10-20; no PRD needed. All seven items built 2026-10-23; every check is the user's and all are unrun (gate lines 4-11, 13, 15, 17, 27, 28)**

Fixes and deletions, not features — none changes what the app does. **Every item was verified
against the code before being written down**, not taken from a report. Ordered so the ones touching
screens the gate already covers come first: a fix landing *after* its screen is checked invalidates
that check, which is the whole reason the reviews ran before the gate.

### 22a — Touch targets: three controls under 44dp · **done 2026-10-23** — `tsc --noEmit` clean, 619 tests pass (613 + 6 new), `npx expo export --platform web` clean. The three the 2026-10-23 re-triage left standing, and each by a different mechanism, which is why the item was mis-stated twice: `DropReasonChips`'s Paper Chip sits in a **wrapping View**, so it has no cross-axis stretch to carry a container `minHeight` down to the `TouchableRipple` - a `minHeight` there paints 44 and taps at 32 - and is grown from the inside instead, by a `chipLabel` style of `marginVertical: 12` over `labelLarge`'s lineHeight of 20; `app/s/[slug].tsx`'s `genreChip` and Discover's "View all" are bare `Pressable`s, where `minHeight: 44` plus `justifyContent: 'center'` is the whole fix. **One layout decision:** Discover's `sectionHeader` lost its `paddingVertical: 8`, because 44 is taller than the 36 that row was, so the target now sets the row height rather than adding 24 to every section header. `__tests__/touchTargets.test.ts` fails if the height moves onto the chip's own style, if the 6px padding comes back, or if the header pads on top of the target again. Its check is gate lines 4-11, and is NOT yet run: the user's finger on a device is the check - tap the six drop-reason chips in the Dropped path near their top and bottom edges, the genre chips on a share page, and "View all" on each Discover row. Failure looks like a tap that lands and does nothing, or a Discover header whose spacing reads wrong.

**Two things it did not change, both deliberate.** `app/(tabs)/index.tsx`'s `filterRow`/`scopeRow` at 42 stay 42 - the comment at `:598-608` records the clipping bug and the uiautomator measurement behind the number, and raising them to match `webFilterRow`'s 44 is a 2dp consistency call for the user, not a fix. And `app/s/[slug].tsx`'s **`chip`** style (the status filter pills, one style above `genreChip`) is `paddingVertical: spacing.sm` around one text line, about 34dp - the same defect as its neighbour, on the same page, missed by the re-triage, which named only `genreChip` at `:463`. Left for the user to add rather than taken on: it is one more two-line edit with the mechanism now written down beside it.

### 22b — Dark mode: the Catch-up band vanishes · **done 2026-10-23** — `tsc --noEmit` clean, 622 tests pass (619 + 3 new), `npx expo export --platform web` clean. Both halves, and both as palette values, which is what the item asked for. The band's hand-typed `rgba(87,66,45,0.05)` is now `bandTint`, overridden in dark as `rgba(255,255,255,0.05)` — flattened onto each page that is 1.07:1 in light and 1.12:1 in dark, against **1.02:1** for the light wash left on the dark page, which is the band that was in the stylesheet and not on the screen. The dark fill is a hair stronger on purpose: the band's depth step is a `#080604` shadow on a near-black page and does almost nothing there, so the fill carries more of the separation. And dark's `primaryDark` is raised from `#3B322A` to **`#7A6A58`**, because the old value was the token's own comment written down but not carried out: 1.35:1 against `surface` meant a selected chip's selection was present only in its label flipping white — one cue doing the work of two, on the Library's primary control and on the one page strangers read. The new value is 3.24:1 against `surface` and 3.55:1 against `background`, clearing 1.4.11's 3:1 for a non-text control, while white on it still computes 5.21:1. **The two bounds pull against each other and are both asserted**, since raising the fill until it reads against the surface is the same move as pushing white off it: white-at-4.5 caps the fill's luminance at 0.18333, fill-on-surface-at-3 floors it at 0.13687, and `#7A6A58` sits at 0.15152. `__tests__/themeContrast.test.ts` carries every figure derived from the hexes, plus a `flatten()` helper (a wash has no contrast of its own, only the composite does) anchored at both ends and the midpoint. Its check is gate line 15, and is NOT yet run: switch the device to dark and look at two things — the wide-web Catch up band is a visible tinted field with its gradient top edge, and a selected Library filter chip reads as filled, not merely as white text. Failure looks like either one still disappearing into the page.

**One thing it did not change.** `primaryDark` also grounds the three `webToast`s and the share page's `sideRowActive`, so those lift with it — intended (same selection/inversion role, and white on the new value still clears AA), but they are the other surfaces to glance at in dark while the check is open. The hardcoded `'#fff'`/`'#FFFFFF'` *label* colours on those chips (`index.tsx:975`, `[slug].tsx:669`) are deliberately still literals, and the test says why.

### 22c — `groupEntriesByKind` has one caller; `DESIGN.md` says four · **done 2026-10-23** — `tsc --noEmit` clean, 635 tests pass (622 + 13 new), `npx expo export --platform web` clean. All five sites now route through the helper, not four: the re-check the item asked for found `DESIGN.md` itself undercounting, because `app/onboarding/new-shows.tsx` draws the list too and was named nowhere — the surface a returning user meets every month. `EntryPicker`'s two `filter` calls and its `PickerGroup` are **deleted** (both of that component's jobs — drop an empty half, number within the kind — were already inside `groupEntriesByKind`), and it now suppresses a lone heading like the Detail screen beside it. `preview.tsx`'s phone list became a `SectionList` in the same shape as Detail's, with non-sticky headers for the same reason, and its web column puts each half in its own bordered list with the gap on a wrapper so the "Seasons & movies" label keeps its spacing. `reconcile.tsx` and `new-shows.tsx` map the groups inline, with the heading indented to their entry rows rather than to their cards. `__tests__/entryKindGroups.test.ts` holds all five: each imports the helper, each writes the `length > 1` comparison, none calls `numberEntriesByKind` directly any more, none partitions on `kind` itself, and none hand-types a half's name. **Two documents were corrected, which is what the re-check was for**: `DESIGN.md`'s "four screens" became five and its grouping bullet now says the rule was true of exactly one of them until this step, and `src/domain/series.ts`'s `entryKindLabel` header said "three screens" and named two of the five. Its check is gate lines 10, 13 and 17, and is NOT yet run: open a show **with at least one film** (Demon Slayer) on all five surfaces — Series Detail, Discover → a not-yet-tracked show, the reconcile queue, Check for new seasons, and the Add dialog's second step — and then any seasons-only show on the same five. Failure looks like a film sitting between two seasons, a "Seasons" heading on a show that has only seasons, or a heading missing where both halves exist.

### 22d — `new-shows` is the only tick surface with no "Mark all" · **done 2026-10-23** — `tsc --noEmit` clean, 644 tests pass (635 + 9 new), `npx expo export --platform web` clean. Plan 14's fourth place, as predicted. **One correction to the item's own premise:** `markAllEntriesWatched` is *not* what this surface could call — it writes rows by `series.id`, and nothing here has one, because these are prospective series that exist only in the component until "Add to library" is pressed. So the button is local state over the pending rows, exactly like the Add dialog's, and what is shared is the **rule**: `entriesToMarkWatched`, the one answer to what "all" means, which is also what the disabled predicate counts. One button per show, `mode="text"` with the `check-all` icon, and **visible while the show is collapsed** — that is the whole point, since the pain recorded is twelve expands. It sits outside the header `Pressable` because react-native-web turns both that and Paper's `Button` into real `<button>`s, the same `validateDOMNesting` constraint already written down on this file's entry rows. **One layout change that follows:** the card's bottom divider moved from the header onto an outer `show` wrapper — the shape `app/reconcile.tsx` already has — because with the border on the header the button sat *below* the line and read as belonging to the next show. No confirmation and no count reported back: the header's own status line ("Watched 5/5 seasons") is directly above it and updates on the press, collapsed or not. `__tests__/markAllWatched.test.ts` grows a second block holding all four surfaces, and its header no longer says the other three "want it next". Its check is gate line 13, and is NOT yet run: Library → ⋯ → Check for new shows, with at least one new show found. Press "Mark all" on a collapsed row and its status line should go to "Watched n/n"; expand it and every row should be ticked; the button should then be disabled. Failure looks like a button that needs the row open first, a row left unticked, or the divider reading as attached to the wrong show.

**One divergence left alone, and written down rather than resolved.** These rows tick an arc-tracked entry (One Piece); `EntryPicker` excludes those from its rows *and* its count. "Mark all" here therefore reaches that entry, because a button that stopped short of a row the user can tick by hand is the worse of the two inconsistencies. The real question — whether this screen should show an arc-tracked entry as tickable at all — is plan 23's, where the four lists become one.

### 22e — Empty states that name the wrong cause · **done 2026-10-23** — `tsc --noEmit` clean, 659 tests pass (644 + 15 new), `npx expo export --platform web` clean. All three halves, and the Library's own reasoning (`index.tsx:153-161`) is what they were carried across from: an emptiness caused by filters names them and offers the one control that undoes it; an emptiness on its own merits says so and offers nothing, because a button that reveals no rows reads as the app having nothing to give. **Discover**: `DiscoverState`'s READY variant now carries `allTracked`, set in both hooks from the *unfiltered* array (`state.series.length > 0 && shown.length === 0`) — the only place the distinction still exists, since after the filter runs both cases are `[]`. `ResultsGrid` takes two messages instead of one, so a mistyped search reads `No results for "x" — check the spelling, or try the English title.` and the old sentence is said only when it is true. **Recommendations**: the decision moved out of the screens into `src/domain/emptyReason.ts`'s `emptyListState`, which quotes each active filter back by **its own on-screen label** (`Nothing here matches "Action" and "24+ episodes".`) so the sentence points at the chip the user can press; the four hand-written empty branches became one `EmptyList` component across both registers and both tabs. `clearFilters` resets genre, type and length and **deliberately not the sort** — sorting reorders, it never shortens, so clearing it would undo a choice unrelated to the empty screen the button is pressed from, the same rule the Library's own `clearFilters` follows. **The session message**: `isAuthError` is exported as `isSessionError`, so the instruction ("Sign in again") and the control that carries it out are chosen by one predicate rather than drifting; the Library's and Catch up's `LoadFailure` gain a "Go to Account" secondary when and only when it fires. Try again stays primary on purpose — a Supabase session can refresh itself underneath that screen. `__tests__/emptyReason.test.ts` derives all six sentences on paper; `__tests__/emptyStateCause.test.ts` reads the three sources and fails if a single-cause string comes back, if a fourth copy of the empty state appears, if the sort joins `clearFilters`, or if either screen stops routing a session failure to Account. Its check is **gate line 27**, added by this step because no existing line looks at an *empty* list, and is NOT yet run: **(1)** Discover → search nonsense ("zzzxqq") and read the message, then search a show you already track in full and read it again — the two must differ; **(2)** Recommended → set "Movies only" and "50+ episodes" until the list empties, and the sentence must name both of those and not the genre chip, with "Clear filters" below it restoring the list in one press; **(3)** the same on Catch up with a genre picked. Failure looks like a nonsense search claiming everything is already in your library, a sentence naming a chip that is at its default, or a "Clear filters" that leaves the list empty.

### 22f — The Detail hero on a phone has no visible words · **done 2026-10-23** — `tsc --noEmit` clean, 668 tests pass (659 + 9 new), `npx expo export --platform web` clean. **The review's one-liner was unsound and was not applied.** `hovered || Platform.OS !== 'web'` would render all three captions at once, and they are `position: absolute, top: 40, right: 0` inside their own 40px wrapper — written on the premise the style's own comment states, "only one is ever visible at a time, so the two cannot collide." Three at once overlap into one unreadable line. Decided with the user instead: a **separate standing label in normal flow**, one word under its own icon, on touch only (`Like` / `Liked`, `Remove`, and the destination) — so each label is sized by its own slot and the long sentence stays the web register's, where hover can afford it. The heart's label is state rather than an action, alone among the three, because under a filled red heart "Liked" says what is true and the undo is obvious; the other two icons say nothing about what has happened. `back.shortLabel` is new on `BackDestination` (`backDestinationShortLabel`, "Library" / "Recommended" / the honest "Back"), kept beside `LABELS` rather than derived from it — stripping "Back to " would have to re-capitalise and would produce `""` for the one case with no destination to name. The three unlabelled controls are labelled: both Library ⋯ menus take `accessibilityLabel="More options"` (icon-only, and the app's only route to Account, the share link, both syncs and the export), and **Preview's back arrow now uses `back.onPress`/`back.label`** instead of a bare `router.back()` — its own web register 60 lines above was already using `useBackDestination`, so a cold load dead-ended on the phone one, the exact defect that module exists to remove. `__tests__/backDestination.test.ts` grows a block asserting the short form is specific exactly where the long one is; `__tests__/heroLabels.test.ts` fails if the standing label is folded back onto the absolute caption, if a hero button loses its word, if either ⋯ menu goes unlabelled, or if the bare `router.back()` returns. Its check is gate lines 4 and 11, and is NOT yet run: on the **phone**, open a Series Detail and read the hero's top-right — three icons with a word under each, nothing overlapping, and the third word naming where it actually goes (open Detail from the Library and it reads "Library"; from For you, "Recommended"). Then open a show from Discover (Preview) and press the back arrow. Failure looks like two labels sitting on top of each other, a label clipped by the gradient's edge, a row that grew enough to push the cover art down, or a Preview back arrow that does nothing on a cold load.

### 22g — Dead code, verified · **done 2026-10-23** — `tsc --noEmit` clean, 673 tests pass (668 + 11 new, − the 3 that went with `pkce.test.ts`), `npx expo export --platform web` clean. **Every claim was re-verified against the tree before anything was deleted**, and all seven held. Deleted: `src/domain/pkce.ts` and its test (59 + 42 lines — imported by nothing but each other since Phase 8 moved verifier minting into `supabase/functions/_shared/pkce.ts`, which `CLAUDE.md`'s MAL-PKCE-quirk line now names as the only copy); `getAnimeRecommendationsCached` singular (plan 9 step 2 replaced the per-anime loop with the bulk form and left it); `getEntryImageUrl` (survived as nothing but the name inside `getEntryPreview`'s own comment); and the two `.is(deleted_at, null)` filters, on a column nothing writes — a clause the planner carries for nothing that also reads as if soft deletes were a thing here. **Three dependencies left `package.json`**: `expo-crypto` (pkce.ts's RNG and nothing else's), `expo-auth-session` (alive only inside one of its comments) and `expo-constants` (declared, zero imports). All three stay installed transitively — `npm ls` puts `expo-constants` under `expo-router`, `expo-linking` and `expo` itself — so this removes what the app *declares*, and the lockfile was refreshed with `npm install --package-lock-only` rather than a prune, so this machine's `node_modules` is untouched. The duplicate-shape half became **`src/account/session.ts`**: the two private `requireUserId` copies (identical but for the sentence they throw — now a `message` argument) and four of the inline `getSession()` unwraps route through one `currentUserId`. The two that are **deliberately left alone** are the two that need the session rather than the id: `accountRepository.ts` reads `is_anonymous`, which is what makes a guest conversion an `updateUser` rather than a `signUp`, and `realtime.ts` resubscribes on the object itself. And `entryProgress` is now generic over `{ kind, watchState }`, so `sharedLibraryMapping.ts`'s verbatim `tally()` is gone — that file's own header says it derives nothing of its own, and a viewer and the owner reading a half-watched show differently is the one failure it exists to prevent. `__tests__/deadCode.test.ts` fails if a client-side pkce module returns, if any of the three packages is re-declared, if a second `requireUserId` is defined anywhere, if the share page starts counting for itself, or if a query filters on `deleted_at` again. Its check is **gate line 28**, added by this step because nothing on the list rebuilds the native project, and is NOT yet run: `npm ci` then `npx expo prebuild --clean` then `npx expo run:android`, and once it is up, **sign in with MyAnimeList** — that is the one flow the deleted packages were ever near. Failure looks like a build that cannot resolve a module, or a MAL sign-in that no longer completes.

### Declined, with the reason, so it is not re-proposed
**Deleting `src/domain/backDestination.ts`** (~180 lines). The audit raised it as its own
lowest-confidence item and supplied the counter-argument itself: a `?from=` param travels in a
shared URL and mislabels a cold load, which is precisely the defect the module was built to fix. It
shipped 2026-10-20 with 13 tests and **gate line 4 is its check**. Not a saving, a regression.

---

# Plan 23 — One entry row for the five surfaces that draw it · **fully built 2026-10-25 (`prd/12-one-entry-row.md`, all four steps, PRD written and signed off the same day with all three questions answered as recommended); nothing here is left to build, and four checks are outstanding — three in one browser sitting, one in the terminal**

Assessment A's closing question, answered in `prd/12-one-entry-row.md` — **read that, not this**.

**Two things this plan's old heading asserted were wrong**, and both are findings of the PRD rather
than quibbles. It is **five** surfaces, not four — 22c found `DESIGN.md` itself undercounting and
omitting `new-shows`, the one a returning user meets every month. And what was duplicated is the
**row**, not the list: reconcile and `new-shows` draw their rows inside someone else's `FlatList`,
so a shared `EntryList` carrying its own scroll container could never have served either.

**It retired what this plan predicted**: the over-engineering audit's finding 3 (reconcile's
`EntryRow` and `EntryPicker`'s `PickerRow` — the same ~60 lines twice) and 22d's deferred
arc-tracked divergence. The sequencing warning is spent: 22c and 22d landed first, which turned out
to help rather than cost, because they extracted the two *rules* and left only the rendering.

**Four checks are outstanding, all four the user's — the first three are one browser sitting, the
fourth is terminal and rides on gate line 1:**

- **Step 1** — the reconcile queue on an account tracking **One Piece**: its entry still draws the
  list glyph with "Tracked by story arc" and still does not tick. Failure is a tickable One Piece row.
- **Step 2** — the reconcile queue and the Add dialog's second step, on one show with at least one
  film: rows look as they did, reconcile's taller and larger-typed with its own left inset, the
  dialog's tighter and smaller, and both still tick. Failure is the two at one density, a row that
  stopped ticking, or a heading on a seasons-only show.
- **Step 3** — Library → ⋯ → Check for new shows, One Piece with a new season found: its entry
  draws **non-tickable with no checkbox**, long season titles now **truncate to one line**, and
  **Mark all leaves that entry alone** while reporting a count matching what it did mark. Failure is
  a tickable arc row, or a count that disagrees with the rows.

- **Step 4** — `npx jest` (five new assertions, 714 tests), then read
  `__tests__/entryRowShape.test.ts`'s comments: every count derived from the PRD's five surfaces and
  its §5 exclusions, not read off a grep of the tree. Failure is a figure the comments cannot
  account for.

**Step 4, built 2026-10-25.** `__tests__/entryRowShape.test.ts`, plus `DESIGN.md` § "Entry rows",
which described three separate tick rows where there is now one — it gains a bullet naming the
component and its one `density` prop, and its sibling-rows rule now says why Detail and preview are
out of that component permanently. The heading correction this step owed (four → five, list → row)
had already landed when the PRD was written; what was left of it is the status line above.

**Each of the five assertions was verified by introducing the regression it claims to catch**, not
by watching it pass — a fourth hand-rolled copy of the shape, the role "improved" to `button`, an
`IconButton` inside a press area, the sibling container converted to a `Pressable`, and a second
`arcsForMalId(...) !== undefined`. Every file was restored byte-identically afterwards (md5). The
container conversion is the one worth recording: it fails **four** of the five at once, including
the press-area rule, because folding Detail's siblings in is exactly what puts a real `<button>`
inside a `<button>`.

**Two things the step settled:**

- **The shape exists three times, not once, and the guard is an allowlist rather than a ban.**
  Detail has two of its own — the tick half of its sibling row, and `ArcListRow`'s one row per story
  arc, which holds no other control and so can be a single `Pressable` outright. Both are permanent
  under §5, so the test counts the shape per file (`EntryRow.tsx` 1, `[id].tsx` 2) and fails on a
  third in either direction: a new file, or a third inside Detail.
- **"No other button inside a press area" is asserted tree-wide**, over every `Pressable` in
  `src/` and `app/` rather than over Detail's row, because nothing about `validateDOMNesting` is
  specific to that file. Zero today. It names `IconButton` and `Button` rather than "any control":
  a *non-interactive* Paper `Chip` badge does sit inside the Library row's `Pressable`
  (`app/(tabs)/index.tsx`), and whether Paper's `TouchableRipple` makes that a nested `<button>` on
  web is a question about that row, unverified, and not this step's to answer.

---

# Plan 24 — Finish the reviews · **done 2026-10-26: all four have now run**

All four approved 2026-10-20 have run. Nothing here is left to do; the findings live in plan 30.

- ~~**Correctness `code-review`** over `origin/master..master` at effort high.~~ **Ran 2026-10-25**,
  at effort high, but over the **working tree against `origin/master`** rather than that range —
  decided with the user, because ~55 files of plans 22, 23 and 28 were uncommitted at the time, so
  the committed range contained none of the newest four plans' modules and did not typecheck alone
  (all of it landed as `00fbc8d` on 2026-11-07). Three findings,
  all three re-verified in the tree and triaged into **plan 29**; none built.
- ~~**`security-review`** of the same range.~~ **Ran 2026-10-26**, over the working tree against
  `origin/master` as this bullet instructed — 114 files, ~19,800 inserted lines. **No findings at
  or above Medium**, so there is nothing to triage and no plan 30. The skill's own false-positive
  pass had no input, which is the result rather than a shortcut.
  **What it read closely, so a later run does not spend the slot twice:** the two new SQL objects
  (`mark_entries_watched` is `security invoker`, carries `user_id = auth.uid()` on every statement
  on top of RLS, raises on a null `auth.uid()`, grants execute to `authenticated` only, and casts
  the jsonb arc id rather than interpolating it; `add_series` still writes `auth.uid()` as the
  owner and the new `drop_reason` check enforces the closed set server-side); the three migrations
  that only re-issue existing grants or widen the `api_cache` key-shape check, none of which grants
  `anon` anything new; `src/account/session.ts` as a pure unwrapping consolidation that moves no
  trust decision; the `service_role` share function, **unchanged in this diff**, with
  `sharedLibraryMapping.ts` emitting no new field; `taste-profile`'s three-string-array gate, with
  the new drop annotation composed from a closed label set and a tick-derived bucket, so no MAL
  response and no identifier reaches Groq; and the absence of dynamic PostgREST filters, `eval`,
  `innerHTML` and `dangerouslySetInnerHTML` anywhere in scope.
  **Three sub-threshold observations it recorded as context, none a finding.** `getBrowsePageCached`
  routes Discover's list pages through the shared `api_cache`, whose `authenticated` write grant —
  and therefore its cache-poisoning surface — is **pre-existing** (`20260812000000_direct_postgres.sql`)
  and was already reachable through the `detail:` key space; the `resolve:` rows that now actually
  persist carry no user identifier; and `app/series/preview.tsx`'s `JSON.parse` of a route param is
  unchanged by this diff and at worst lets a user populate their own preview screen.
- ~~**Assessment B** (detector + browser evidence) of the `$impeccable critique`.~~ **Ran
  2026-10-26**, as an isolated sub-agent kept blind to A, and **synthesised with A into
  `.impeccable/critique/2026-10-26T16-41-36Z__app-tabs.md`** rather than appended — the 2026-10-20
  file now leads with a SUPERSEDED banner pointing at it. **The critique is formally complete** and
  scores **32/40, 0 P0s** (A's unanchored A-only run said 30). Findings triaged into **plan 30**.
  **Three things worth keeping out of that file:**
  (a) **A's most-cited P1 was wrong.** `app/series/[id].tsx` was never the broken chip row — a
  horizontal ScrollView's content container stretches children on the cross axis, so the row's
  `minHeight: 44` does reach the chip. `app/series/preview.tsx:396-401` says so and names that
  review as the one that misread it; `ignore.md`'s 2026-10-22 correction had already verified it.
  (b) **The detector is near-blind on this codebase.** A positive control placed inside the tree —
  off-palette hexes, a 20×20 `Pressable`, a 24×24 clickable `div`, 9pt and 7pt text — fired on the
  colours *only*. Its effective rule set here is palette drift; it cannot see touch targets, type
  scale, contrast, focus, ARIA, overflow or copy. A `[]` on `app` and `src/components` means "no new
  hex literal was typed", nothing more. This is plan 24's "a clean detector run is not a pass",
  now proven rather than asserted.
  (c) **The browser half ran with no browser.** No automation tool is exposed and the old `cdp.mjs`
  rig is gone, so B mined the 37 PNG + DOM-dump pairs in `.design-review/capture/` instead, dated
  2026-10-20. react-native-web inserts its atomic rules via CSSOM so the dumps' `<style>` serialises
  empty; B recovered real px and rgba by reimplementing RNW's `murmurhash2` class-name hash and
  inverting 122/123 geometry and 46/46 colour classes, falling back to pixel measurement off the
  PNGs — which caught one of its own false positives. **No overlay was injected and none is
  claimed.** Fresh captures would need a new guest account and real MAL calls; that is the user's
  call, and it is why plan 27 step 6 should not delete `.design-review/capture/` without one.

**Two things already established, so they are not redone:** `$impeccable doctor` was run — one
`mention`-severity finding, `design-sidecar-stale`, **deliberately not acted on**, because the
critique reads `DESIGN.md` (current) while the stale sidecar feeds the detector, and its offered
`document` fix regenerates `DESIGN.md` from code and would risk flattening the Track Sand sign-off
and the "don't re-assert AA without re-measuring" warning. And **a clean detector run is not a
pass** here — proven by positive control.

~~**One cleanup the reviews produced:** `.impeccable/critique/ignore.md`'s "Deliberately NOT
ignored" list still names `onPrimary` hardcoded `#FFFFFF` … re-count the "6 unlabeled icon-only
IconButtons" in the same pass.~~ **Done 2026-10-25.** Both entries were **rewritten rather than
pruned**, following the precedent the same file set on 2026-10-22: the rule stays in review and the
closed instance is recorded under it, so a future run neither re-reports it nor reads the scope as
narrower than it is. Two corrections to what this paragraph asserted, both verified in the tree
rather than taken from the review: the `onPrimary` fix is at `colors.ts:98` / `useTheme.ts:60` /
`theme.ts:38`, not the line numbers above (and `theme.ts` routes `onSecondary` and `onTertiary`
through the same token); and the IconButton re-count is **zero remaining, not three** — all eight
carry a label, both `dots-vertical` menus read "More options", `preview.tsx`'s `arrow-left` takes
its label from `useBackDestination()`, and Detail's bare back arrow became the × corner exit
(plans 11/17). Counted over the working tree, which is what a critique reads.

---

# Plan 25 — Three places the installed skill set fits work this file already owes · **step 2 built 2026-10-23, its check outstanding; steps 1 and 3 need sign-off**

Asked for 2026-10-20: is the `mattpocock-skills` plugin out of date, and is there anything in it
worth using here. **There is no update** — installed `1.3.1` (sha `49dd158`) is the only released
version, upstream `main` is **one commit ahead**, and that commit touches a single
`skills/in-progress/` skill which the plugin's own manifest does not ship. So nothing below comes
from an update; all three are already on disk. **None of the three touches app code**, so none of
them adds a line to the check gate.

### Step 1 — Turn `prd/8-closer-region.md` into a wizard · **needs sign-off; building it is not running it**
That PRD is already written as a runbook because "almost none of this is code and most of it only
the user can run" — which is, near enough word for word, what the `wizard` skill is for: a bash
script that opens each URL, says exactly what to click and copy, captures the values, writes them
where they belong, confirms at every stage and shows how many are left. The skill's `template.sh`
already solves the progress gates, hidden secret entry and idempotent `.env` upserts; the work is
only scoping the stages. Four constraints, or it is worse than the hand-run runbook:
- **This step produces a reviewed script and stops.** The cutover is plan 3, and plan 3 does not
  begin until the check gate above is empty. Nothing in this step creates a project or moves data.
- **The `auth.users` gap and the `user_id` remap are the hard part**, and they are not dashboard
  clicking. They get their own stages with an explicit abort, not a comment telling the user to go
  re-read the PRD mid-cutover.
- **The region trap goes in the script's own words**: the *specific* `eu-west-3`, never the general
  "Western EU (Paris)" dropdown entry, because a general region gives up Management-API access —
  which is what most of the PRD's own verification runs on. A wizard that opens that dropdown and
  says nothing is how that mistake gets made.
- **A post-cutover verification stage, and plan 26a goes before the cutover, not after.** The
  correctness review found (and this session re-verified) that `api_cache`'s key-shape check,
  `^(detail|recs):v[0-9]+:[0-9]+$` (`20260812000000_direct_postgres.sql:21`), rejects every
  `resolve:v1:<title>` write the title-resolution cache makes — wrong prefix, non-numeric tail —
  and the write-back swallows the 23514 by design (`src/repositories/apiCache.ts:55`), so the
  failure is invisible and that cache has never stored a row. **A fresh project inherits it**,
  because the region move re-pushes that exact migration. So the wizard needs a stage that writes
  one key of each shape and reads it back, and the widening belongs *before* the cutover — landing
  it after means verifying the new project against a constraint already known to be wrong.

**Check:** run the script and confirm nothing at the first gate. It must print its stage count and
exit having touched nothing — no `.env` write, no `supabase` invocation, no project created.
Failure looks like any mutation landing before a confirmation gate, or the script assuming the
region instead of making you pick it.

### Step 2 — A `GLOSSARY.md`, written with `domain-modeling` · **done 2026-10-23 — `tsc --noEmit` clean, 613 tests pass (no code changed; the suite is bookkeeping, not the check). 53 terms in seven clusters. Two things the writing settled: `WATCHED` is one word in **two namespaces** (a mark on an entry, a status on a series), so it has two headwords qualified "of an entry" / "of a series" rather than one definition pretending to cover both; and **"Part-way through" and "Watched X/Y" are separate terms** — the bucket name and the per-series wording — which is what keeps the second from being a second definition of the first. It adds no gate line (documentation, no app code), so **its check lives here and is NOT yet run**: read it term by term against `CLAUDE.md`'s Data model and status-derivation table — every status name, every `watch_state` value and every derived label appears exactly once, and nothing contradicts that table. Failure looks like a second definition of "Watched X/Y", or a term the code no longer uses**

### Step 3 — Vendor facts get a home, read with `research` · **needs sign-off on where the files live**
The `research` skill puts a background agent on a question, makes it follow every claim back to the
primary source that owns it, and writes one cited Markdown file into the repo. This project already
does that reading, by hand, repeatedly: the MAL agreement reading behind §9
(§3(a)(ii), §2(b), §4(f)), the Groq retention-against-MAL-§3(e) argument, and plan 3's finding that
**Supabase's own docs contradict each other** on whether a paid restore can change region. Those
findings live in commit messages and in this file's prose today, so the next session either
re-derives them or trusts a paraphrase. One file per reading under `docs/research/`, each claim
cited to the page that owns it, is the artefact surviving the session that did the reading.
- **The standing rule it serves** is already recorded: read the licence page, never answer from
  memory. This is that rule with somewhere to put the answer.
- **The decision in it:** where the files live, and whether the three readings already done get
  back-filled. The MAL one is worth it — it is the one a future compliance question asks again.

**Check:** ask for a vendor fact already settled ("can a paid Supabase restore change region?").
The answer must come back as a citation to a file in the repo, with no fresh fetch. Failure looks
like a new search, or an answer with no file behind it.

**Deliberately not here, with the reason, so none of it is re-proposed:**
- **Matt's `code-review`** (Standards and Spec as parallel sub-agents). Plan 20 already has a
  correctness review queued over the same range, and the Standards axis looks for a
  `CODING_STANDARDS.md` this repo does not have — its standards are `CLAUDE.md`'s Conventions.
  Revisit once plan 20 is triaged, not alongside it: two reviews of one range is exactly how a
  19-line gate becomes a 40-line one.
- **`to-spec`, `to-tickets`, `implement-spec`, `wayfinder`, `triage`** — all five assume an issue
  tracker, and `implement-spec` runs implementer sub-agents across worktrees onto an integration
  branch. This file's whole contract is one step, one check, stop.
- **`tdd`** — its discipline is already a standing rule at the top of this file: every expected
  figure derived on paper, never read off the implementation.
- **`retro`** — worth running, and the wrong moment. Its output is proposals for deterministic
  checks and steering files; spend that after the gate is empty, not while nineteen checks wait.

---

# Plan 26 — What the correctness review found · **triaged 2026-10-20. 26a-26f are built — both migrations pushed (all twenty-one local and remote, no drift), 26c-26f needed none — and only their checks are outstanding (26f has none to run, by its own finding). 26g is all that is left, and it is not statically confirmable: it is checked on the emulator during gate line 17**

The third of the four reviews (`code-review`, effort high, over `origin/master..master` — 73 files,
+8,083 −719). **Every item below was re-verified against the code before being written here**, not
taken from the report. Ordered by severity. The review also verified a long list as *clean*, which
is recorded at the end because knowing what was checked is worth as much as knowing what failed.

### 26a — `api_cache`'s check constraint rejects every title-resolution write · **migration written 2026-10-21, **pushed 2026-10-23** alongside plan 19 step 1's; `supabase migration list` shows all twenty local and remote with no drift. Only the check is outstanding**

`supabase/migrations/20261021000000_api_cache_resolve_key_shape.sql` widens
`api_cache_key_shape` to admit `resolve:v<n>:<normalized title>`, and corrects the stale comment
over the original constraint (`20260812000000_direct_postgres.sql:19-27`, which named two key
shapes when there are three and cited `detail:v4` at `v5`). The whole reasoning — why a swallowed
write made a 23514 on every `resolve:` upsert invisible, why this is guardrail #3 and not
performance, and why the new branch is charset-plus-cap rather than the tighter word-sequence form
— is in that file's header, not here.

**Two things are still owed.** The user runs `npx supabase db push` (this environment cannot write
the live project), and then the check: refresh "For you" once, then
`select count(*) from api_cache where key like 'resolve:%'` — invariably zero before, non-zero
after. **It must land before plan 3**: `create table if not exists` means a fresh project inherits
the original constraint, and verifying a new region against a constraint already known to be wrong
is not verification.

### 26b — `markAllEntriesWatched` can roll the cache back over data that already landed · **done 2026-10-23** — `tsc --noEmit` clean, 678 tests pass (673 + 5 new), `npx expo export --platform web` clean. **Fixed as the item prescribed and as the user chose: one RPC, one transaction.** `supabase/migrations/20261023010000_mark_entries_watched.sql` adds `mark_entries_watched(p_plain_ids uuid[], p_arc jsonb)` — the bulk update and the per-arc-entry updates in a single `plpgsql` body, so either both land or neither does. The other two options were weighed and rejected: making `watch_state = 'WATCHED'` imply "all arcs watched" would have been one statement with no migration, but it mints a new invariant that `setArcWatched` then has to materialise against; and refetching instead of rolling back would have stopped the *lie* without making the write atomic. `entriesToMarkWatched` stays client-side, so this is **not** an exception to CLAUDE.md's "domain logic lives in `src/domain/`" — the caller still decides which rows, and the function only commits that decision. `security invoker`, so RLS is what scopes it (the `user_id = auth.uid()` predicate on each statement is defence in depth, not the protection); granted to `authenticated` only, since the function raises on a caller with no `auth.uid()` and that is exactly what `service_role` is. **The client now reports the server's row count** rather than its own `targets.length`, so the message can never claim more than happened. `__tests__/markAllWatched.test.ts` grows a fifth block: it fails if either replaced statement comes back into that function, if the two files stop agreeing on the argument names or the `{id, keys}` arc shape, if `security invoker` or the grant goes, or if the count reverts to the client's.

**Pushed 2026-10-24.** `supabase migration list` shows all **twenty-one** local and remote with no drift, so `mark_entries_watched` exists on the live project and the one-deploy-not-two window (the client calling a function that was not there yet) is closed. That is all the push proves — that the function exists, not that the button does the right thing; the behaviour is the check below.

Its check is **gate line 29**, and is NOT yet run (its push prerequisite cleared 2026-10-24): **Series Detail → Mark all** on a part-way show with at least one film, and **the reconcile screen → Watched everything** on another. Both should report a count that matches the rows that were outstanding, and every row should be ticked. Then do it on **One Piece** specifically — the one arc-tracked entry, which is the whole reason there were two statements — and open it: every arc checkbox must be ticked, not just the entry. Failure looks like "function does not exist" (the push did not land), a count that disagrees with what was outstanding, or One Piece reading watched with its arcs empty.

### 26c — The v2 taste fingerprint makes an optional chip tap discard the cached "For you" list · **done 2026-10-24** — `tsc --noEmit` clean, 685 tests pass (678 + 7 new), `npx expo export --platform web` clean. No migration, no deploy.

Fixed as the user chose: **decouple, and stamp the profile**. The item's mechanism was right and
its premise was incomplete — the list is computed from the *stored* profile (`GeneratedCandidateRepository` reads the row and never regenerates it), so a drop-reason chip moved the list's
fingerprint while every input the list actually consumed stood still, **and** regenerating the
profile over an unchanged library moved nothing, so the list kept being served from the profile
before it. The coupling was wrong in both directions. `tasteBucketDigest` (new, in
`src/domain/tasteProfile.ts`) is the bucket half alone; `recommendationListFingerprint` is now
`r2:<bucket digest>:profile=<the `taste_profiles` row's own `source_fingerprint`>`, which is the
pair the list genuinely depends on. `tasteFingerprint` keeps `v2:` and its two annotations —
the profile really does read them, so that half was never the bug. The two alternatives were
weighed and rejected: dropping the reason/point from the list digest *only* would have left the
regenerate direction broken, and narrowing `tasteFingerprint` itself would have contradicted
`prd/7-how-far-and-why.md` q8 and stopped the profile reading a drop point at all.

`recommendationCache.test.ts` grows four blocks (a reason change and a drop-point third costing
nothing, a regenerated profile costing a rebuild, and "no profile" being its own state rather than
a missing comparison); `tasteProfile.test.ts` grows a `tasteBucketDigest` block that fails if the
two digests are ever collapsed back into one. **`useStoredRecommendations` now waits on the
profile row as well as the library** — comparing against a profile that has not loaded reads as
"no profile", which is a different stamp, which would recompute on every visit for every account
that has one.

**Its check is gate line 30** (new): open Recommendations and let the list settle. Then Detail →
**Dropped** on a finished show, pick a reason, change it, tick a season or two in the picker, and
come back to Recommendations — the list must render **instantly, with no "Fetching..." progress
line at all**. Then press **Regenerate** on the taste card and come back: that one *must* recompute.
Failure looks like a recompute after the chip taps (the decoupling did not take), no recompute
after a regenerate (the stamp is not being read), or a recompute on every single visit (the
profile row is being compared before it has loaded).

### 26d — The reconcile drained state exits with a bare `router.back()` · **done 2026-10-24** — `tsc --noEmit` clean, 694 tests pass (685 + 9 new), `npx expo export --platform web` clean. No migration, no deploy.

Both screens, not one. `app/reconcile.tsx`'s drained-state button now calls
`useBackDestination()`'s `onPress`, whose null branch replaces to `/` — and **the same defect was
sitting in `app/onboarding/new-shows.tsx`**, which the item had not named: it is just as permanent
and just as linkable, and a cold `/onboarding/new-shows` runs the sync, finds nothing, and draws
"You're up to date" over a **Done** button with nothing to pop (its post-save return had it too).
Fixed in the same pass because it is the identical bug on the identical kind of route, and leaving
it would have had the next review re-find it.

The hook's `label` is taken for reconcile's `accessibilityLabel` and not for its visible copy: the
only route that pushes there is the Library, so both wordings name the same place, and "Back to
your library" is a deliberate primary-button sentence rather than an under-icon caption. new-shows
takes no label at all — "Done" names no destination.

`app/_layout.tsx`'s own comment claimed `/reconcile` "keeps the native header's back arrow
precisely because there is **always** something behind it to go back to", which is the premise this
item disproves; it now says *almost* always and names the case.

`__tests__/backDestination.test.ts` grows a source-reading block: each of the four screens outside
`(tabs)/` that offers an exit must mention `useBackDestination` and must contain no bare
`router.back()` call, and the hook must still be the one place that calls it. Comments are stripped
before the match, because three of those files explain in prose why they do not call it — a test
that could not tell an explanation from a call would fail on the documentation of its own fix.

**Its check is gate line 31** (new), and is two refreshes in a browser.

### 26e — `EntryPicker`'s "Mark all" is enabled when the only unticked rows are skips · **done 2026-10-24** — `tsc --noEmit` clean, 698 tests pass (694 + 4 new), `npx expo export --platform web` clean. No migration, no deploy.

The rule was stated twice and the two copies had drifted: `PickerRow` already excluded a
`WONT_WATCH` entry (drawing it as a non-tickable row with the reason in its subtitle) while the
header's `outstanding` count knew only about arc-tracked ids. So the fix is **one predicate both
call** — `isTickableInPicker` in `src/domain/addChoice.ts`, which is `isTickableOnAdd` plus "not
already a skip" — rather than a second clause added to the count, since a second clause is how it
got here. `entriesToMarkWatched`, which is what the button actually writes, only ever touches
`UNWATCHED`, so the count was the half that was wrong.

**A third caller went the same way:** `AddSeriesDialog`'s own `onMarkAll` ticked
`entries.filter(isTickableOnAdd)`, which would have ticked a skip the picker drew no box for. Inert
on that path — a prospective series' entries are all `UNWATCHED` until Add is pressed — but it is
now the same predicate, so the three places cannot come apart again.

`__tests__/addChoice.test.ts` grows four cases, including the invariant 26e broke: the count and
`entriesToMarkWatched` must agree over the same rows (both 1 on a four-row sheet of watched +
skipped + outstanding + One Piece), and both must read zero on the reported S1-watched +
S2-skipped series. A watched entry is deliberately still *tickable* — it is excluded by being in
`watchedMalIds`, which is what lets it be unticked — and that distinction is pinned too.

**Its check is gate line 5**, which already sends you to the drop sheet and already says "Mark all
leaves a won't-watch skipped"; it now also wants the button **greyed out** on a show where the only
unticked row is a skip. Amended rather than added, per the standing rule.

### 26f — `optimisticLibraryUpdate`'s rollback is a silent no-op with no cached library · **done 2026-10-24** — `tsc --noEmit` clean, 704 tests pass (698 + 6 new), `npx expo export --platform web` clean. No migration, no deploy.

The upstream fact was **re-read rather than taken from the report**: `queryClient.js:99` in
`@tanstack/query-core@5.101.4` is `if (data === void 0) return void 0`, so the write is skipped
entirely and the optimistic value survives the rollback.

Fixed with `removeQueries`, **not** the `previous ?? []` the item offered first: `Series[]` has no
value meaning "unknown", so writing `[]` would trade a wrong library for an empty one — a different
lie, and one a screen would render. Removing the entry restores what "nothing is cached" means and
the next read fetches from Postgres. (`ShareRepository`'s two rollbacks were checked and are
already safe for the mirror-image reason: `ShareLink | null` *has* such a value, they use `?? null`,
and `null` is not `undefined`, so it writes.) The branch lives in a named `rollbackLibrary` helper
rather than inline, so there is somewhere for the explanation to live.

`__tests__/libraryRollback.test.ts` is new and tests the **dependency** in its first block, with a
real `QueryClient`: an upgrade that makes `setQueryData(key, undefined)` clear the entry will fail
these tests and the branch can then be deleted, which is a signal a version number in a comment
cannot give. (It clears each client in `afterEach` — the gc timer `setQueryData` schedules is
otherwise an open handle, and Jest hangs after the last assertion passes.)

**No gate line, and deliberately none.** The item's own finding is that no reachable path exists —
every write renders behind `useLibrary`, and `getAllSeriesOnce` goes through `fetchQuery`, which
populates — so there is no screen state a user could put the app into to observe this, and a check
written anyway would be theatre. The suite is the verification; the standing rule is noted as
knowingly unmet here rather than satisfied on paper. The gate stays at 31 lines / 30 checks.

### 26g — `removeClippedSubviews` on rows that grow when expanded · **plausible, needs a device**
`app/reconcile.tsx:294`. On Android the flag clips children against previously-measured cell frames,
and tapping a `QueuedShow` header mounts its whole entry list *inside* an already-measured cell — a
6-season show grows by hundreds of px while clipped bounds stay stale, the classic blank-row /
dead-touch symptom. The Library's lists use the flag safely because their cells are fixed height;
these are not. **Not statically confirmable** — check it on the emulator during gate line 17.

### Doc fixes this review produced · **the `CLAUDE.md` half done 2026-10-24 with 26c**
Its Data model now carries `drop_reason` and `reconcile_reviewed_at`, and both fingerprint
paragraphs say what the two digests actually are. **Still owed:** `DESIGN.md`'s "Every surface that
draws it already spells the same counts into the text next to it" is factually wrong for
`app/(tabs)/index.tsx:802`/`:871` (`statusLabel` emits counts only for `WATCHED_PARTIAL`).

### Verified clean — recorded so it is not re-checked
Status derivation (`deriveSeriesStatus` untouched; the plain-tally vs consecutive-run divergence is
deliberate, documented in three places and pinned by `__tests__/progressMeter.test.ts`) · **the
drop-reason chain reaches Postgres under the right key**, end to end, with no other instance of
that shape anywhere · bulk writes never touch `WONT_WATCH` or `WATCHED` · **the public share page's
whitelist does not carry either new column**, so a column added later cannot leak · the new
migrations' six-code `check` matches `DROP_REASONS` exactly and `anon` gets nothing · the two
`apiCache` halves **do** still agree on `detail:v5:` and the 30-day TTL, held byte-identical by
`__tests__/detailFields.test.ts` · `droppedPenaltyWeight` preserves the `DROPPED_GENRE_WEIGHT <= 1`
non-inversion bound · the "Track marks" working-tree change is internally consistent, no defect.

---

# Plan 27 — The design review · **steps 0-5 built (0-3 on 2026-10-21: five takes + the reconciliation in `design_review.md`; step 4 on 2026-10-22: `prd/10-the-second-register.md`, signed off; step 5 the same day: plan 28 + the gate growth). Step 3's check is still outstanding. Step 6 deletes the file; plan 28 finished building 2026-10-23, so its condition now reduces to the gate lines clearing**

Five external design skills, each reading the same accumulating file and the same browser
captures, each appending its own take **and its disagreement with the takes already there**. The
file is `design_review.md` at the repo root — named like `build_plan.md`, visible in every
`git status`, and **deliberately temporary**: when this plan has built, deferred or declined every
item in it, it is deleted.

**The pipeline is the plan.** Vendor the lenses (step 0) → capture the running app (step 1) → five
takes in waves of two (step 2) → reconcile them against each other and against what this file
already holds (step 3) → one PRD (step 4) → build-plan steps with checks (step 5) → delete the
file (step 6). Steps 4–6 were asked for in the same breath as the review and are not a second plan.

### The list asked for is not the list that exists — resolved 2026-10-20
Six install names across three repos were given; **five lenses exist, and one repo is wrong.**
Verified against the GitHub API the same day, not recalled.

- **`frontend-design`** — `anthropics/skills`, folder `skills/frontend-design`. Already on disk at
  `~/.claude/skills/frontend-design` and **stale**: 8,260 bytes against 9,390 upstream.
- **`vercel-react-best-practices`** — `vercel-labs/agent-skills`, folder
  `skills/react-best-practices`. On disk as `~/.claude/skills/react-best-practices`, also diverged
  (local `AGENTS.md` 112,071 bytes, upstream 108,261), and its own files disagree about their size:
  `metadata.json` says 40+ rules, `SKILL.md` says 70, the `rules/` folder holds 72.
- **`design-taste-frontend`** — `Leonxlnx/taste-skill`, folder `skills/taste-skill`. Not on disk.
  The repo now holds exactly one skill; the folder name and the install name differ.
- **`high-end-visual-design`** — **not in `Leonxlnx/taste-skill` any more.** It moved to
  **`Leonxlnx/taste-skill-classics`**, folder `skills/soft-skill`, and carries
  `disable-model-invocation: true`, so it only ever runs when called by name. **Decided with the
  user 2026-10-20: fetch it from its new home** rather than drop it.
- **`redesign-existing-projects`** — **retired at 2.1.1 and folded into `design-taste-frontend`**,
  which now carries its own redesign/restyle/review route. **Decided: run it as that route**, not
  as a sixth lens. Nothing asked for is lost; there is simply no separate skill to fetch.
- **`ui-ux-pro-max`** — `nextlevelbuilder/ui-ux-pro-max-skill`, folder
  `.claude/skills/ui-ux-pro-max`. Not on disk. **The only one of the five shipping a React Native
  rule set** (`data/stacks/react-native.csv`), which is worth knowing before weighing its take
  against the other four.

### Two constraints the lenses do not know about, and are told
**They are web-shaped and this app is not.** Four of the five are built for landing pages,
marketing sites and HTML/CSS/Tailwind — heroes, Google Fonts, stock photography, a type scale for
a page that scrolls once. This is React Native Paper (Material 3) drawn on Android, iOS and web
from one tree, where "pick a display face" means shipping a font to three platforms and "add a
gradient hero" means a native dependency. **A finding that only makes sense for a marketing page
is declined in the file with the reason**, not bent into an app screen. The declines are part of
the output, so the same suggestion is not re-proposed by the next lens.

**`DESIGN.md`, the Track Sand sign-off and `.impeccable/critique/ignore.md` bind every lens**, in
both directions, exactly as they bind an `$impeccable critique` run. A lens may argue against any
of them — in the file, for the user to settle — but may not quietly overturn one. The specific
trap: `DESIGN.md:309` bans summing seasons and movies into one number, and a design skill
optimising for "one clear progress figure" will propose precisely that. It is the one rule the
product exists to enforce.

### The sequencing, inherited from plan 20 and unchanged
This runs **before the check gate is emptied**, for the reason plan 20 records: a fix landed after
a screen is checked invalidates that check, while a fix landed before means one sitting covers
both. **Triage, do not fix everything found** — (a) fix now if it touches a screen already due a
check, (b) defer to "What is still owed", (c) decline. The gate is nineteen lines and plan 3 waits
on it; a review that produces thirty fixes turns it into a fifty-line gate, which is how the
region move slips a month.

### What this is not
**It does not finish plan 24.** The step-1 captures are the browser evidence Assessment B owes and
can be reused by it, but B is an `impeccable` deliverable with its own detector and its own
synthesis into `2026-10-20T16-30-00Z__app-tabs.md`. Running this plan does not let that banner come
off. Nor does it replace the `security-review`, which is also still owed.

### Step 0 — Vendor the five lenses, pinned · **done 2026-10-20, checked 2026-10-20**

### Step 1 — Capture the running app, guest session, both registers · **done 2026-10-20, checked 2026-10-20**
37 PNGs with a matching DOM dump each in `.design-review/capture/`, whose `README.md` names every
screen, the seven-show library behind them and what the walk cost. Nine screens × two registers ×
two themes, from the **local** tree, plus one labelled frame of the deployed site.

**The step's own premise needed correcting.** "Headless Chrome is proven" rested on a one-shot
`--screenshot`, which cannot click — and this walk is a guest sign-in, six adds, a tab switch and
a theme toggle. Still no Playwright: `cdp.mjs` drives Chrome over CDP on Node 24's global
`WebSocket`, ~150 lines, our own code, nothing vendored executed. Elements are found by measured
DOM bounds and clicked with real input events, never by eyeballed coordinates.

**The library was built to put every status on screen at once**, which the walk as written does
not reach: no add path produces **Watched X/Y**, so a season was unticked on Series Detail to make
one, and a standalone movie was added for the single-track meter. Seven shows, six statuses, the
reconcile banner live.

**Cleanup done and verified, not assumed.** Account → "Leave guest mode and delete this list";
`GET /auth/v1/user` with that session's own JWT returns `403 User from sub claim in JWT does not
exist` and `/s/<slug>` reads "This list isn't being shared". No second orphan joined `178e75f9…`.
**The captures therefore cannot be re-taken against this data** — a re-run builds a different
library against a moved-on Discover.

**Three reproductions this pass produced**, written into `design_review.md` as evidence rather
than as findings, none fixed: the Recommend tab reads "Recommended" while the route and sidebar
read "For you" (which sent the first capture run to the wrong tab four times); the segmented
control is `role="button"` with no `aria-selected`, so it is not announced as tabs; and after
account deletion the client keeps a dead token and routes to `/onboarding/privacy` instead of
login. Step 3 decides whether plans 22/23/26 already own them.

**Check (you run it):** open `.design-review/capture/` and page through the PNGs. Failure: a white
or blank frame, a screen missing from the set, a signed-in screen that shows the login page, or a
dark-theme capture that is visibly the light one.

### Step 2 — Five takes, in waves of two · **signed off 2026-10-20; run one wave per sitting, wave A first**
**Three things the sign-off settled.** Step 1's check is cleared, so the captures are evidence a
lens may be pointed at. **One wave per sitting, not all three** — the step's own check is "read
each wave's sections as they land", and a thin wave A means a brief to fix rather than three more
agents spent on it. And **each lens writes `.design-review/takes/<install name>.md`, which this
session appends verbatim** into the takes section below — two concurrent agents appending to one
tracked file can interleave or lose a section, and a crashed agent must not leave half a take in
`design_review.md`. Later waves still read the full file with the earlier takes already in it, so
the output contract's "disagree with every take above you" is unchanged.
Each lens runs as an isolated sub-agent that reads its own vendored skill, `design_review.md` as
it stands, and the captures — so ~250KB of skill text never enters the session holding the plan.
**Waves of two, from plan 20's lesson**: five heavy agents launched at once exhausted the account
window and returned nothing.

- **Wave A — `frontend-design` + `vercel-react-best-practices`.** One visual-identity lens and one
  performance/code lens, the pair with the least overlap, writing into an empty file so neither is
  anchored by the other.
- **Wave B — `design-taste-frontend` (with its redesign route) + `ui-ux-pro-max`.** The two
  heaviest, and the two most likely to contradict wave A.
- **Wave C — `high-end-visual-design`, alone and last.** It is a *direction* rather than an audit,
  so it reads everything before it and says what a high-end treatment would change, knowing what
  the other four already asked for.

**Two of the five will ask for a script that is not on disk** — step 0's surviving debt.
`ui-ux-pro-max/SKILL.md` references its `scripts/` 11 times and `design-taste-frontend/SKILL.md`
16, including a `search.py` the latter treats as the normal way into its own catalogue; neither
tree was vendored, deliberately. Each sub-agent is told to work from the vendored text and the
captures and to **say** when a script-only route is closed to it, rather than returning nothing.
A vendored script may be run only after being read in full and only against the local build —
raise it, do not assume it.

**The output contract, identical for all five:** append one `## <install name>` section and nothing
else, holding a verdict, explicit agreement or disagreement with **every take already in the
file**, numbered findings each anchored to a `file:line` or a named capture, and the declines with
their reasons. **Every finding is verified against the code before it is written down** — the rule
plan 22 was built under, and the reason that plan's items were worth building. A take citing no
file and no capture has produced nothing.

**Check (you run it):** read each wave's sections as they land. Failure: a take that restates the
30/40 critique instead of its own lens, a finding with no anchor, or a later wave that ignores the
takes above it rather than agreeing or disagreeing with them.

**Wave A landed 2026-10-21 — 26 anchored findings, both takes appended to `design_review.md`.**
`frontend-design`: 14 findings, 10 declines; drift from `DESIGN.md` concentrated in the wide-web
register, dark mode and the copy. `vercel-react-best-practices`: 12 findings, 29 of 70 rules
declined individually; "a carefully-reasoned codebase with an unreasoned performance surface", and
it measured a `tsc`-clean / 537-test baseline before writing. **Appending is what preserves a take
at all** — `.design-review/` is gitignored, so a take left only in `takes/` dies with the folder.

**Two of wave A's findings were fixed the same day**, under the triage rule's clause (a) — both
touch a screen already due a gate check, so one sitting covers the fix and the check:
- **The share page summed the two halves into one fraction** (`app/s/[slug].tsx`), the exact shape
  `DESIGN.md:309` bans, on the one surface a stranger sees. The *meter* there was fixed 2026-10-18;
  the sentence above it was missed. Now worded by `progressPhrase`, the same helper every other
  rollup uses. Gate line 9 grew a clause.
- **`ShipporiMincho_800ExtraBold` was registered and drawn by nothing** — deleted from
  `src/theme/fonts.ts`. **It saved no bytes**, and the real finding survives it: the
  `@expo-google-fonts` barrels `require()` every weight unconditionally, so importing one weight
  pulls the family — 42 MB of Shippori, 11 MB of Zen Kaku, 1.4 MB of Jakarta, against ~15 MB
  actually drawn. Subpath imports would cut ~39 MB; that is a change across three font families
  needing its own check on both registers, so it is **owed, not done** — see "What is still owed".

**A sixth section exists that no contract asked for.** The user asked, after `frontend-design`'s
take was written and frozen, whether the Library's Progress Meter lines earn their place — five of
six rows draw a bar that is entirely empty or entirely full beside a label already saying so. The
lens answered in `### Follow-up: the Progress Meter's information value`: **narrow, don't remove**
— draw the meter only for a series that is *part-way through*, and when it draws, draw every half
it has (the per-series gate is what keeps the 5/5-seasons-over-0/3-films row, which a per-half rule
would delete). It measured away both counter-arguments: conditional absence already ships
(`ProgressMeter.tsx:37`), no `getItemLayout` exists, the phone row's height is cover-driven so the
change costs zero pixels there, and the grid card is 184px with no `numberOfLines` on its status
label, so nothing truncates. It narrows `DESIGN.md:285` and **needs sign-off**, so it goes to step
4's PRD rather than being built here. Half of its finding #10 survives it: the share page states
"Watched (forgot details)" over "0/2 seasons" as *text*, which no meter rule reaches.

**Wave B landed 2026-10-21, one lens at a time, and it is the half that paid for running five.**
`design-taste-frontend` (703 lines, 10 findings, 13 declines) ran its own audit *and* the retired
`redesign-existing-projects` route folded into it, stopping at that route's step 2 where a review
is meant to stop. Its verdict: a strong app-screen set by its own chapter's measure, failing in one
repeated way — the wide register. Its sharpest finding is that **`statusLabel.ts:22` ships the
literal template `"Watched X/Y"` as a live Library filter label**, while `app/s/[slug].tsx:72`
already labels the identical bucket "Part-way through" — the share page is kinder to a stranger
than the app is to its owner, and the fix is already written and defended in the repo.

`ui-ux-pro-max` (823 lines, 11 findings, 12 declines) is **the only lens of the five with a React
Native rule set**, and its verdict is why that mattered: *designed for the web register and shipped
to the native one* — three lenses had read the app through headless Chrome, and the half that runs
on a phone had never been reviewed by a native lens. Four of its findings were verified here and
all four hold: **zero `headerStyle`/`headerTintColor` anywhere** (so four screens draw a white
header over a `#17130F` dark page), **33 `Pressable`s with zero `android_ripple` and zero
`({pressed})`** (no touch feedback at all on native, while `DESIGN.md:306` asserts a native story
the code does not have), **zero error boundaries** against `CLAUDE.md` guardrail #5, and bottom tab
labels clipped mid-glyph in every phone capture.

**Two cross-lens rulings came out of wave B, both of which change what the PRD should say.**
- **The meter narrowing is now 3-for-3** — but on three different warrants, and the lenses rejected
  each other's. `ui-ux-pro-max` showed `frontend-design`'s contrast figure is *self-defeating*:
  `DESIGN.md:130` chose Track Sand by maximising fill-vs-track contrast, so "1.33:1 against the
  page" argues for darkening it, not deleting it. The warrant to carry into the PRD is that
  **`DESIGN.md:294` + `ProgressMeter.tsx:46-47` already certify the meter is fully redundant with
  the text beside it** — which is why it is hidden from screen readers — and the one case where
  that certification is false is exactly the part-way-through set. The app's own documents argue
  for the change.
- **The wide register: symptom right 4/4, diagnosis wrong on 2/4.** "Phone-shaped blocks at desktop
  width" is a web diagnosis and RN has no CSS Grid; the ragged surfaces are the ones using
  `flexWrap` rather than a measured `numColumns` — the primitive `index.tsx:1022-1025` already
  ruled against in writing. Four of `design-taste-frontend`'s findings collapse into **one edit**,
  and it is the same edit `vercel-react-best-practices`' finding 4 asks for.

**Lenses correcting each other is the output, not a mishap.** `ui-ux-pro-max` disputed both wave A
lenses' "motion policy is already consistent" (absent on two of three platforms) and corrected
`design-taste-frontend`'s claim that no "Welcome back" greeting exists (`WebSidebar.tsx:53` renders
it, in the frame that lens measured); `design-taste-frontend` found a second Signal Green misuse
`frontend-design` missed (`[id].tsx:289`) and took its *fallback* fix over its primary one. All
four independently declined the single-progress-bar trap before anyone proposed it — ~76 declines
across four takes, which is the mechanism that stops step 3 re-litigating settled ground.

**Launch one lens at a time, not two at once.** Two of the five (`vercel-react-best-practices`,
`high-end-visual-design`) exhausted the account's session limit on their final hand-back; both had
already written their file, and both were verified section by section before being appended.

**Wave C landed 2026-10-21 and step 2 is complete — five takes, 3,964 lines, ~58 findings.**
`high-end-visual-design` (823 lines) was the direction rather than an audit, and it opens by
refusing its own catalogue: its `SKILL.md` is a Tailwind/DOM agency brief whose `backdrop-filter`,
`IntersectionObserver`, CSS noise and magnetic-hover craft do not exist on two of three targets,
and whose ALL-CAPS tracked eyebrow is the one treatment `frontend-design` F9 is *removing* from
nine sites. It says so at the top rather than smuggling three quarters of it in as findings.

**Its verdict is the sentence the other four were circling:** *a one-register, one-appearance
system with a second of each bolted on* — and three things a design system owes were never written
for the second pair. **There is no measure** (eight content right edges across six wide screens,
spread over 499px; the Library's reconcile banner and the grid beneath it end 162px apart).
**Depth is light-only and in dark points the wrong way** — verified here: `shadows` is a
module-level const at `colors.ts:100` with `#3A2A1C` hardcoded three times, outside the `Palette`
type, so the warm shadow is *lighter than its own ground* and a card's page goes −9 levels in light
but **+2 in dark**. **The one saturated surface has no dark decision at all** — `logoGradient`
(`colors.ts:129`) is a const too, so Discover's hero is a full-chroma slab on near-black.

**The direction it actually gives: write three missing paragraphs in `DESIGN.md` and change *less*
of the app than the four takes above propose.** The premium register its skill is built for answers
a product with nothing to look at; this one has a wall of professional cover art, so the high-end
move is "a frame disciplined enough that the artwork is the only loud thing in the room", not a
voice of its own. Three rules, each retiring findings rather than adding them: **a measure**
(one layout token + one rule, which retires `design-taste-frontend` f2/f4/f8, `frontend-design` F8
and the layout half of `ui-ux-pro-max` f5); **a dark depth story** (`shadows` moves into `Palette`,
under the one-sentence rule *anything with a colour in it lives in `Palette`; nothing that draws
lives in a module const beside it* — which fixes three bugs at once); and **a cover-art shape
rule** (13 `expo-image` sites, four radii, no size relationship). ~150 lines plus three document
paragraphs, and it names the order to take them in if the check gate is the binding constraint:
**2 → 3 → 1**, since the measure touches every wide screen at once and wants its own PRD.

**The finding that matters most for step 3: the five takes do not contradict each other.** It
looked for incompatible directions and did not find them — three genuine disagreements (the chip
row's fix, the font gate, the meter warrant), each with a 3-1 or 2-1 majority and each already
ruled on; one contested diagnosis, settled with a new measurement; one pair of competing good
fixes that compose. Everything else is five lenses describing **one** defect — *the first register
was designed and the second was shipped* — from five vantage points. It also declined a redesign
"harder than any of them, because my skill is the one that would have produced it", and corrected
`ignore.md:37-39`, whose stated premise it measured as false in this build. `vercel-react-best-practices`
exhausted the account's session limit on its final hand-back and had to be resumed; its file was
already complete and was verified section by section before being appended. Wave B's two are the
heaviest of the five.

### Step 3 — Reconcile · **built 2026-10-21, check outstanding**
`design_review.md`'s `## Reconciliation` section, written after all five takes: six numbered
sub-sections holding **54 findings and ~76 declines, every one of them given exactly one
disposition** — fixed, owned by an existing plan, fix now, into step 4's PRD, owed, or declined.
That completeness is not tidiness: step 6 may only delete this file once every item in it is built,
carried or declined, so a disposition per item *is* the condition for deleting it.

**The reconciliation's own three results, which are what step 4 is built on:**
- **The five takes do not contradict each other.** Nine decisions are left for the user (§2), and
  every one is a majority the lenses reached themselves or a binding amendment, never a fork in the
  direction. `high-end-visual-design` looked for an incompatible direction and did not find one.
- **Five declines are unanimous** and are recorded as closed to future reviews — a single progress
  figure (five of five, in advance), a fourth typeface, entrance animations, a redesign, and
  everything in `ignore.md`.
- **Deduping found the review is smaller than it looks.** Ten findings are already owned (plan 19
  step 1 holds `vercel` F6 verbatim; plan 22b holds the dark chip; plan 22f and 22g each hold one
  instance of a larger finding; the font barrels are already in "What is still owed"), and four
  more collapse into a single edit under decision **D7**.

**Two corrections this step produced to work the design review does not own**, both verified in the
source rather than taken from a lens:
- **Plan 22a's premise is half false.** `app/series/[id].tsx`'s status chips genuinely render at
  44dp — `statusChipRow` sets `minHeight: 44` and `statusChipRowContent` sets **no `alignItems`**,
  so the chips stretch to it. The Detail screen is correct and its comment is true. What cancels
  the stretch is `alignItems: 'center'` on the content container (`preview.tsx:324` over a 34 row,
  `index.tsx:933` over a 42 row), so 22a is right about Preview, the Library row and
  `DropReasonChips` and wrong about Detail — and its one-wrapper `AppChip` fix wants re-deriving
  from that mechanism.
- **`.impeccable/critique/ignore.md:37-39` rests on the same false premise** and should be
  rewritten. Touch targets stay explicitly in scope; it is only that paragraph's evidence that is
  wrong, and leaving it there costs the next review a slot.

**Check (you run it):** read `design_review.md`'s `## Reconciliation` — §2 is the part that needs
you, nine decisions, each with a recommendation. Failure: a contradiction recorded without a
decision asked of you; an item that is already plan 19/22/23/26's and does not say so; or any
finding in the five takes below that §5 does not give a disposition.

### Step 4 — The PRD · **done 2026-10-22 — `prd/10-the-second-register.md`, signed off the same day with all nine decisions D1-D9 answered as recommended**
D3, D4, D5, D6 and D7's one-line inset slice land in that PRD, in 11 steps. Four were answered and
rehomed in its "Explicitly out": **D1** (scroll the active chip into view) and **D8** ("Part-way
through" in the app) to §5's fix-now list; **D2** (split the font gate — block on the title face
only, two `useFonts` calls) to "What is still owed"; **D9** (React Compiler on) to plan 19's
performance family, before any hand memoization. **D7's measure gets its own PRD, sequenced last**,
because it invalidates gate lines. Five open questions in §6 of that file, q1 and q3 blocking.

### Step 5 — Build-plan steps · **done 2026-10-22 — plan 28, plus the gate growth and three moves to "What is still owed"**
`Plan 28` carries every item PRD 10 takes: a ten-item fix-now block (28a) and eleven steps, each
ending in a check. **The gate grew from 21 lines / 20 checks to 26 / 25** — nine existing lines
amended rather than duplicated (3, 7, 8, 9, 10, 11, 13, 15, 19), five new (22, 23, 24, 25, 26), two
of those their own sittings. Line 8 is the one worth noting: it was written to ask "the empty 0/N —
does it read as noise?", and plan 28 step 3 is the answer, so the line now reads against the
narrowed meter. Moved out rather than left here: **D2** into the `@expo-google-fonts` entry under
"What is still owed" (same file, same sitting as the subpath fix), **item 22's "let the mark be
large"** as its own owed entry, and the **`shadow*`-deprecation** entry now points at plan 28 step 2
instead of being unscheduled. **D9** went to plan 19's family and **D7's measure** wants its own
PRD. Plan 28's own declines sub-section records the five unanimous ones plus ten more with reasons,
so no future review spends a slot on them.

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
Discover) and the takes exist verbatim nowhere else, since `.design-review/takes/` is gitignored.
---

# Plan 28 — The second register, built · **specified in `prd/10-the-second-register.md` (signed off 2026-10-22). **Fully built**: 28a and steps 1-10 on 2026-10-22, step 11 on 2026-10-23. Both blocking PRD questions were answered the same day they were reached (q2 on step 9, q1 on step 11). **Nothing here is left to build; all twelve of its checks are the user's and are unrun**

**Told "continue" with no other steer, this plan is no longer the work** — every step of it has
landed. 28a's and the eleven steps' edits are **in the working tree, uncommitted**. **None of
their checks has been run** — they are the user's, and they are gate lines 1, 3, 7, 8, 9, 10, 11,
15, 23, 24, 25 and 26. Nothing is pushed until those are confirmed, which is why the tree is one
unbroken WIP rather than twelve commits. **Plan 27 step 6 (delete `design_review.md` and
`.design-review/`) is now waiting on exactly one thing: those twelve lines clearing.**

Plan 27 step 5: every item that PRD carries, as steps with checks. **The PRD holds the reasoning
and wins on any conflict with this block** — what is here is the work and its check, not the
argument for it. The one sentence under all of it: *the first register was designed and the second
was shipped*, and its structural cause is that **anything which draws but does not live in
`Palette` cannot have a second appearance** — it is light-only by construction, not by choice.

**Order is the PRD's: tokens → component → measure.** The first two check cheaply on one screen
each, where the measure would touch every wide screen at once. This plan runs **before the gate is
emptied**, for the reason plans 20, 24 and 27 all inherited: a fix landed after a screen is checked
invalidates that check. **Eight of these items land on screens the gate already sends you to** —
which is the whole point of having run the review now, and why the amended lines carry them instead
of new ones.

**Two steps were blocked on an answer**, each a question written into the PRD rather than guessed
at: **step 9** on q2 (the wide Detail hero — fill the slot, or shrink it? *Filled, with the
figures*) and **step 11** on q1 (does `DESIGN.md`'s missing *measure* paragraph wait for the
measure's own PRD, or get written now? *It waits; the placeholder stands in*). Both were put to
the user when the step was reached. **Steps 1 and 2 were the two major changes**
and carried the sign-off `CLAUDE.md` asks for — step 1 took three rulings on the way through (see
28a); both are built, and the rest are fixes, or implement rules `DESIGN.md` already states.

### 28a — The fix-now block · **built 2026-10-22 — nine of ten landed, one was void. `tsc --noEmit` clean, 539 tests pass (537 + 2 new). Checks are the gate lines each item names**
**One item was void and nothing was changed for it.** Item 2 ("guard the third 'Data from
MyAnimeList' on wide Detail") rests on a miscount, which the review half-admitted by recording it
as "counted in the DOM dumps by two lenses, **not judged**". Verified here: `[id].tsx:356` is an
`if (isWideWeb) return (…)`, so the unguarded `<MalAttribution />` at `:585` is in the **phone**
branch, where there is no sidebar and guardrail #4 requires it. Wide Detail draws **two** lines,
not three — `WebSidebar.tsx:62` (the sidebar footer every wide screen defers to, which is exactly
why `discover.tsx:168` and `recommend.tsx:563` guard theirs) and `[id].tsx:444`'s status-column
footnote, which says more than attribution ("watch marks stay in your account"). Dropping either
one strips attribution from a screen that has none of its own. **Whether two on wide is still one
too many is a real question and is the user's**; it is not the fix the item described.

**Three of the review's claims were imprecise and the work was re-derived, not taken on trust** —
the house rule that every item is verified against the code first is what caught them:
- **The sort rename is two strings, not one.** The chip at `recommend.tsx:380` *and* the dialog
  radio at `:433` ("Recommended for you"), or a chip reading "Best match" opens a dialog offering a
  differently-named same option. The internal `SortMode` value `'RECOMMENDED'` is untouched — it
  never reaches the screen.
- **D1's scroll half does not apply to `preview.tsx`.** That row renders `ADD_STATUS_CHOICES` with
  nothing selected, so there is no active chip to scroll to; only the indicator half lands there.
  Detail got both.
- **`_layout.tsx` does use `useThemeColors`** (line 39) — the review said it "imports and never
  uses" it. It is used in `PaperIconGlyph`, a different component, so `RootLayout` needed its own
  call, placed above the two early returns.

**Three rulings taken 2026-10-22, all three the same trade** — a token that is wrong in *both*
appearances against a criterion asking light to be byte-identical. All three went the same way,
**themed in both, with the gate amended to name the pixel** rather than left half-themed:
- **Header ink.** `headerTintColor: colors.textPrimary` in both; light's `#1C1C1E` → `#1F1A16`.
  Ruled against the dark-only conditional: *a header themed in one appearance is the one-register
  defect this plan exists to close.*
- **`secondaryContainer`.** Found during step 1 to be the sweep's one *live* consumer and to draw in
  light too — it fills the selected segment of For you's Catch up / Recommended toggle, and every
  Chip in the app overrides its own background, which is why Paper's lavender surfaced in exactly
  one place. `#E8DEF8` → `hoverWash`. Same ruling, same reason: an unset token is not a neutral
  choice, it is a different designer's choice, shipped.
- **The dialog scrim.** Not asked separately — the principle the first two settled decides it, and
  the PRD gives one value for both appearances rather than two. `rgba(51,47,55,.4)` → the warm
  `rgba(58,42,28,.4)`. Recorded here because it moves a light pixel and so belongs in the carve-out,
  not because it was a fresh decision.

Gate line 15 now names exactly these three and says the list is not a licence; a fourth light change
still fails the step.

**The void item is closed by ruling, not by the fix it described.** Item 2 below rests on a miscount
(see above), but the question underneath it was real and was put: wide Detail drew "Data from
MyAnimeList" twice, in the sidebar footer and in the status-column footnote. Ruled **down to one** —
the footnote drops its attribution half and reads "Watch marks stay in your account", the half the
sidebar does not say, so the sidebar footer is the wide layout's single attribution line exactly as
on Discover and For you. The **phone branch is untouched**: it renders no sidebar, and guardrail #4
is not satisfied by a line on a layout that device never draws. Gate line 10 is corrected to expect
the sidebar's line rather than the footnote's.

Originally: ten one-line items, every one inside a gate line the amended list already carries.
`design_review.md` §5's clause (a) — settled, cheap, and on a screen already due a check — plus the
two decisions that turned out to belong here rather than in the PRD.

- **D1 — scroll the active status chip into view** on mount, and drop
  `showsHorizontalScrollIndicator={false}` from that row, at `app/series/[id].tsx` and
  `app/series/preview.tsx:223`; `app/(tabs)/index.tsx:603-607` is the in-repo precedent. **Not** the
  reorder — it re-opens what `statusChipLabels.ts:9-14` argues at length, moves a control the user
  has learned, and changes both registers to fix one. Lines 10 and 11.
- **D8 — `statusLabel.ts:22` returns "Part-way through"**, not the literal `'Watched X/Y'`, matching
  `app/s/[slug].tsx:72` whose reason is already written out there. **The per-series label ("Watched
  2/3 seasons") is untouched** — that one has its numbers, which is the entire difference. Lines 3
  and 8.
- **Rename the Recommend *sort* to "Best match"** (`recommend.tsx:380`). One string. The tab keeps
  its name, which `recommend.tsx:358-359` defends in writing and no lens reopened; "Recommended"
  naming both a tab and a sort chip 60px below it is the defect. Line 22.
- **Guard the third "Data from MyAnimeList" on wide Detail** (`[id].tsx:585`), matching the two
  screens that already do. Keep the status-column footnote — the better of the two. Line 10.
- **Suppress the "Describe your taste above" notice when the profile is unavailable for lack of
  data**, and drop "deterministic ranking" from user-facing copy. The card above already explains
  that case, and one explanation is enough. Line 19.
- **Stop printing "0 episodes"** at `[id].tsx:683` and `preview.tsx:287`. MAL omits `num_episodes`
  for an unfinished season, `seriesGrouping.ts` turns that into `?? 0`, and the row then reads
  "Season 3 · 0 episodes" beside a badge saying it is airing. The comment above the render site
  already argues the fix for the movie case. Lines 10 and 13.
- **Theme the native header bar.** Four screens draw `#FFFFFF` over a `#17130F` page, and the tree
  hands React Navigation no theme at all (zero `headerStyle`, `headerTintColor` or `DarkTheme`
  hits). One `screenOptions` object in `_layout.tsx:89`, using the `useThemeColors` that file
  already imports and never uses. **Light stays byte-identical.** The cheapest item in the whole
  review. Line 15.
- **Give the tab-bar label an explicit `lineHeight: 14`.** Three labels clipped mid-glyph on every
  phone capture in both themes, measured at 1:1 — the "y" descender is gone in two of three words.
  **Do not hardcode `tabBarStyle.height`**: `getTabBarHeight` returns a literal height verbatim and
  drops `insets.bottom`. Line 11.
- **`preview.tsx:325` → `minHeight: 44`, *and* delete `alignItems: 'center'` from `:324`.** Without
  the second edit the first does nothing — that is the trap worth naming, and §4's Correction 1 is
  why it was missed. Line 7.
- **Three stale comments that will mislead the next reader.** `recommend.tsx:249-254` justifies a
  guard against a condition `RecommendationRepository.ts:97` fixed; four comments in `recommend.tsx`
  call both wide lists horizontal when neither has been for some time (and a conversion argument is
  quoted *from* one of them, so a reader checking the precedent is told it is narrower than it is);
  `SquareCheckbox.tsx:18-20` names a screen that uses a branch no screen uses. Comment-only, and
  `CLAUDE.md`'s own convention is the warrant. **No gate line** — it is read in the diff.

**Check (28a).** Folded into the lines named above. Nothing in this block gets a sitting of its own,
which is the point of it.

### Step 1 — The token rule, the sweep, the brand gradients, `onGradient` · **done 2026-10-22 — `tsc --noEmit` clean, 546 tests pass (539 + 7 new). Its check is gate lines 15 and 3, and is NOT yet run: the user's look at a device is the check**
The rule is written at the head of `src/theme/colors.ts` and the code obeys it: *anything with a
colour in it lives in `Palette`; nothing that draws lives in a module const beside it.* `logoGradient`
is **gone**, split into two palette entries by role — `brandGradient` (the wordmark, pinned in both
appearances on purpose, since it is the app icon) and `brandHeroGradient` (the Discover hero and the
For-you band edge, **damped in dark**: `#6E322C / #55394F / #23506F`, each hue held within ~5° of its
light stop while lightness and chroma both come down, taking the band from 7.09:1 against the page
to 2.15:1 at its brightest stop). `onGradient` is a new token and a new `AppSearchbar` prop, the
neutral furthest from the band in each appearance — white in light, the page's own near-black in
dark, where `surface` had managed 1.67:1 and read as a hole. `theme.ts` now sets every MD3 slot the
app had left at Paper's defaults: `secondaryContainer`/`primaryContainer`/`tertiaryContainer` →
`hoverWash` with `textPrimary` on top, `secondary`/`tertiary` → `primary` (one accent system, and
emphatically not a borrowed status hue), `surfaceVariant` → `background`, `backdrop` → the new warm
scrim token. The **"AT" mark cannot have changed** — it is `assets/icon.png`, not a gradient.
The D7 down payment landed with it: `ReconcileBanner` takes a `style` and the wide Library passes
`marginHorizontal: GRID_PADDING`, so the banner and the grid read one number instead of 16-vs-28.

**One deliberate deviation from the PRD, which names the token `heroGradient`:** that name collides
with the pre-existing `heroGradientStart`/`heroGradientEnd`, which are the *Series Detail* hero's
blue — a reader would fairly assume `heroGradientStart` was `heroGradient[0]`. Built as
`brandHeroGradient` instead, with the disambiguation written into both tokens' comments. Same token,
same values, different name; say so if you want the PRD's spelling and it is a rename.

**Seven new tests in `__tests__/themeContrast.test.ts`**, every figure derived from the hexes on
paper per `CLAUDE.md` — and three of them came out wrong on the first pass (2.51 vs 2.60, 7.35 vs
7.09, 15.64 vs 15.86) and were **re-derived rather than corrected to what the run returned**, which
is the whole reason that rule exists. They hold: the mark byte-identical across palettes, the field
*not* (the point of the step), every stop damped rather than one, the band no longer brightest, white
hero copy at AA on all three dark stops, and the well separating from the band in both appearances.


### Step 2 — The dark depth story · **done 2026-10-22 — `tsc --noEmit` clean, 558 tests pass (546 + 12 new), `npx expo export --platform web` clean. Its check is gate line 15, shared with step 1, and is NOT yet run**
`shadows` is in `Palette`, so **no open token-rule violation is left** in `src/theme/` and the head
of `colors.ts` says so instead of naming this step. `theme.ts` maps the three steps onto Paper's
`elevation.level1/2/3`, and level4/5 onto the top step so nothing can reach Paper's cool-violet
defaults — which is what makes a dialog read as above the card beneath it rather than level with it.

**q3 answered: MD3 surface steps.** In light the scale is cast light; in dark it is raised ground.
That is one scale measured twice, and the arithmetic forced it rather than taste: a cast can only
*darken*, and the dark page is already `#17130F`, so a **fully opaque** warm true black reaches only
**1.09:1** against it — shallower than light's **shallowest** step (`sm`, 1.13:1). Three levels
cannot be cut out of a 1.00–1.09 band at any opacity, so the other option was unreachable, not
merely contradictory. The grounds have the range: **1.10 / 1.21 / 1.39** against the page, each
1.10–1.15 off the step below, `lg` landing on light `lg`'s 1.35. `sm`'s ground is dark's own
`surface` unchanged, so only `md` and `lg` are new values. **Light cannot move**: all three light
grounds are `#FFFFFF`, the hex `surface` already drew at those four call sites, and a test says so.

The cast stays in dark and keeps light's geometry *and* its opacities — only its colour moves, to the
warm true black `#080604`. That is the actual `#1D1711` defect fixed: a halo lighter than the page,
around every card in the app. It is the **cast** that may never be lighter than the page; a card's
ground is lighter on purpose, because that is the scale. PRD success criterion 2 said "ground" and
was reworded the same day rather than quietly failed — criterion 8 is the warrant.

**The owed `shadow*`-vs-`boxShadow` split landed with it**, as a `depth()` resolver rather than a
swap: `shadow*` on native (still the correct iOS API), `boxShadow` on web, built from the same four
numbers so the two cannot drift. Web is byte-identical by construction — react-native-web's own
`createBoxShadowValue` emits `<offsetX> <offsetY> <shadowRadius> rgba(…)` from exactly these values
with `(a * opacity).toFixed(2)`, so the local `rgba()` matches that formatting deliberately. A test
asserts no `shadow*` key survives on web: the deprecation fires on any one of the four being
present, so a resolver that helpfully kept them would re-introduce the warning it was written to
remove.

**One shape decision worth knowing:** a step carries its `ground`, but `depth()` does **not** return
it. Six of the ten call sites are a gradient, a cover wrapper or Paper's Searchbar, all of which
bring their own ground, so a `backgroundColor` inside the spread would have silently overridden
theirs in one appearance only — the same class of trap as 28a's `minHeight`-without-`alignItems`.
The four real surfaces read it explicitly (`backgroundColor: colors.shadows.md.ground`), and
`DESIGN.md` carries a named rule saying to take both halves of a step or say why not.

**Twelve new tests in `__tests__/themeContrast.test.ts`**, every figure derived from the hexes on
paper per `CLAUDE.md` before the implementation was run against them — and all twelve matched the
arithmetic first time, unlike step 1's three. They hold: the move into `Palette` itself, the geometry
shared across appearances, light's three grounds being `surface`, light's cast steps (1.13 / 1.20 /
1.35), the `#1D1711` glow as the defect it was, the cast darkening the page at *every* dark step,
**the 1.09:1 ceiling** (recorded so no later revision tries to buy dark's depth back by raising the
opacities), dark's three grounds against the page and against each other, `sm`'s anchor on
`surface`, and both halves of the platform split. Proven to bite: collapsing `md`'s ground onto
`sm`'s turns 2 red, reverting the dark cast to `#3A2A1C` turns 5 red.

### Step 3 — Narrow the meter, suppress the forgotten count · **done 2026-10-22 — `tsc --noEmit` clean, 562 tests pass (558 + 4 new). The counts suppression covers the Detail section counter as well as the share row (asked and answered the same day, PRD "anywhere else it renders"). Its check is gate lines 1, 8 and 9, and is NOT yet run**

**One open question it handed forward, for the user and nobody else.** The PRD and the review both
count **four** call sites; there is a **fifth**, `app/reconcile.tsx:370`, and because the gate was
put inside the component exactly as specified — no call-site branches — it inherits the rule too.
So a queued show with *nothing* resolved (0/5, still `WATCHED_PARTIAL`, so still in the queue by
`reconcileQueue.ts`) now draws no bar on the one screen whose whole question is "how far along does
this read". Left as specified rather than special-cased, since an exception there is a call-site
branch and the no-branches property is what stops the five surfaces drifting. **If the answer is
that reconcile should be the exception**, it is one `drawWhenEmpty`-style prop or an explicit
`meterTracks` call on that screen, plus a line in `DESIGN.md`'s Meter rules naming the exception
and why — not a quiet re-widening of the predicate, which would take the other four with it.

### Step 4 — One `CoverImage`, and the share row · **done 2026-10-22 — `tsc --noEmit` clean, 577 tests pass (562 + 14 new + 1), `npx expo export --platform web` clean. The rule is `coverRadius(width)` in `src/theme/colors.ts`, applied by `src/components/CoverImage.tsx` at all thirteen sites; four covers moved band (PosterTile 8→12, the two 104px heroes 16→12, the entry popup 12→16), the raw `8` is gone, the For-you card takes the concentric 6, the share thumb is 64×90 and that page's measure is 920. `DESIGN.md`'s cover-art shape rule is step 11's to write. Its check is gate lines 3 and 9, and is NOT yet run**
One component across the thirteen `expo-image` sites, carrying the radius-by-width rule (the
For-you card's 12 becomes the 6 concentricity wants — 16 outer − 10 inset — and the raw literal `8`
goes), `transition={180}` so a cover stops hard-cutting from the deliberate warm `coverPlaceholder`
token `DESIGN.md:155` already minted, and **no new size**. On `app/s/[slug].tsx` take both halves of
D4 damped: measure to **~900–960** *and* thumb to **64×90**, which is `recommend.tsx:1020`'s
existing row cover reused — so the page gains no literal and **the app gains no fifth cover size**.
Either fix at full amplitude is defensible; both at full amplitude is not, and taking them in
separate sittings means doing the row twice.

**Check.** Scroll the Library and Discover with a cold image cache — covers **fade in** from the
warm placeholder, none hard-cuts, and no corner looks wrong beside its neighbour. The share page on
wide web: the 330–450px void between a show's genres and its figures is gone and the covers are
legible. Check the page with one show **and** with fifty. Failure: a fifth cover size entering the
app, a thumb that crowds the row, a mis-rounded corner, or a flash of white before a cover.
Lines 3 and 9.

### Step 5 — One `SectionLabel` · **done 2026-10-22 — `tsc --noEmit` clean, 581 tests pass (577 + 4 new), `npx expo export --platform web` clean. `src/components/SectionLabel.tsx` is sentence case / 12px / `letterSpacing: 0` / Faint Ink, at **ten** sites: the review's nine plus `app/reconcile.tsx`'s, which upper-cased at render (`item.label.toUpperCase()`) and so was invisible to the grep that counted nine. `__tests__/sectionLabel.test.ts` reads the source tree and fails if a tracked or shouted heading comes back. **One thing to look at in the check:** reconcile's heading was `textMuted` and is now `textFaint` like the other nine — a real contrast drop on that one surface, taken deliberately rather than carved out, since an exception is how the nine became nine. Its check is gate line 23, and is NOT yet run**
Nine hardcoded ALL-CAPS eyebrows at four sizes and three letter-spacings become one component:
**sentence case, 12px, `letterSpacing: 0`**. Tracking exists to rescue caps; with the caps gone it
goes too. Three rule sets independently read the tracked-caps eyebrow as a template tell, including
the one whose own house style prescribes it, and `DESIGN.md`'s Typography section never mentions
uppercase. The labels themselves are useful structure — it is the treatment that is borrowed.

**Check.** Walk Discover, Recommend and the Library: every section heading reads as the same
element, in sentence case, at one size, none clipped or crowded. Failure: a heading that now
collides with what it labels, or a lost section boundary. Line 23.

### Step 6 — Press feedback at the 32 sites plan 22f does not cover · **done 2026-10-22 — `tsc --noEmit` clean, 585 tests pass (581 + 4 new), `npx expo export --platform web` clean. `src/hooks/usePressFeedback.ts` returns the two treatments `DESIGN.md:330` already names (`hoverWash` for row-shaped, 0.92 for cards and bare text links); 32 of the 33 `Pressable`s take it through the `({ pressed })` callback, the 33rd being `SquareCheckbox`'s own onPress branch, which no screen reaches and 22g owns deleting. `__tests__/pressFeedback.test.ts` fails if a new `Pressable` lands silent or an `android_ripple` appears. **The 120ms ease-out on release was dropped, asked and answered the same day:** RN 0.86 has no typed CSS-transition style props and the tree carries no `Animated` and no Reanimated, so press-in and release are both instant. Its check is gate line 11, and is NOT yet run**
`DESIGN.md:306` already specifies the behaviour **and** the tokens (`hoverWash` for row-shaped
pressables, 0.92 for cards, both with dark values) and the implementation reaches only web — so the
document asserts a native story the code does not have. This *implements* a documented rule rather
than changing one. The tick row is the sharp case: it navigates nowhere, so between the finger
landing and the optimistic repaint the app is indistinguishable from one that did not receive the
tap, on the control `DESIGN.md:264` calls the primary verb. Use the `({ pressed })` style-callback
form, **not `android_ripple`**, which interacts badly with `removeClippedSubviews` — and plan 19's
item 21 is about to add that flag to the phone Library list. ~120ms ease-out on **release only**;
that is the whole of the refinement anyone asked for, and nothing performs an entrance. Plan 22f's
one site (the Detail hero's hover-only captions) is not touched here.

**Check.** On a phone, press and hold the **tick row** on Series Detail — the row changes before the
mark does. Then every card, row and chip in the app: nothing is silent under a finger, in either
theme. Failure: a site still silent, a ripple bleeding past a rounded corner, or a flicker on a list
that scrolls while pressed. Line 11.

### Step 7 — Two error boundaries · **done 2026-10-22 — `tsc --noEmit` clean, 590 tests pass (585 + 5 new), `npx expo export --platform web` clean. `src/components/ErrorBoundary.tsx` is the one class component in the tree (`getDerivedStateFromError` + `componentDidCatch` have no hook equivalent); the root instance sits inside `PaperProvider` around the `<Stack>` so its fallback renders with the real theme, and `app/s/[slug].tsx`'s own instance takes `recovery="reload"`, whose copy names reloading instead of offering a retry that re-runs the same render. **Try again re-mounts rather than re-renders** — the subtree is keyed on an attempt counter, or a screen holding the bad value in `useState` throws again instantly and the button looks dead. The log is `error.name`, `error.message` and React's component stack and nothing else; `__tests__/errorBoundary.test.ts` fails if either wrapper is removed, if a crash is swallowed unlogged, if the retry stops re-mounting, or if the log line reaches for a session, an account or an error's `cause`. Its check is gate line 24, and is NOT yet run: throwing in a render body is the check**
Zero exist in the tree, against `CLAUDE.md` guardrail #5 asking for exactly this in the app's own
words. The exposure is not hypothetical — three other findings in this review are render-body reads
of values the domain does not guarantee. One at the root wrapping the `<Stack>`, with a retry; one
on `app/s/[slug].tsx`, whose message says **reload**, because its visitor has no session, no app
around the page and no retry to offer.

**Check.** Temporarily throw in a render body behind the root boundary — **a readable screen with a
working retry, not a white one**. Do the same inside the share page: a readable message that names
reloading. Remove the throws. Failure: a white screen, a retry that does nothing, or a boundary that
swallows the error without logging it — and **no PII in that log**. Line 24.

### Step 8 — The status dot, and the Add dialog's missing question · **done 2026-10-22 — `tsc --noEmit` clean, 595 tests pass (590 + 5 new), `npx expo export --platform web` clean. The phone Library's filter chips take the dot through Paper's `icon` **function source** (Paper calls it and renders what comes back, so the dot is the app's own 7px `View`, and `PaperProvider`'s `settings.icon` never sees it) — note that with an `icon` present Paper no longer draws its selected checkmark, so selection now reads off the filled `primaryDark` chip and white text alone, as it already does in the wide column. The Add dialog's five rows are hand-rolled (`AddStatusRow`) because `RadioButton.Item` has no slot but a label; they carry the dot, the whole 48px row taps, and `ADD_STATUS_CHOICES` is now typed `AddStatusChoice` (`Exclude<AddChoice,'NONE'>`) so a row maps straight to its hue — `statusDotColor` has no `NONE` case because `NONE` is not a status anyone is in. The group label is `SectionLabel` "Add as", `preview.tsx`'s words. **The quotes came off both of the dialog's titles, not just step 1's** — same dialog, same punctuation, same reason (the display face is already doing that job). The Detail chip row is untouched and `__tests__/statusDotSurfaces.test.ts` fails if a dot appears in it, if either Library layout loses its dot, if the group label or the quotes come back, or if two Add choices ever share a hue. Its check is gate lines 7 and 11, and is NOT yet run**
Add the dot to the phone Library filter chip (one control, two encodings 900px apart, against
`DESIGN.md:104`'s "one system wearing two layouts") and to the Add dialog's five rows — the one
moment a user is asked to *learn* the six statuses, and the only status surface that teaches them
with no colour attached. **Explicitly not the Detail chip row**: its fifth choice has no hue, and
four dots beside a blank fifth chip is worse than none. In the same block, give the Add dialog the
group label it never had (matching `preview.tsx:157`) and drop the ASCII quotes from its title — it
currently never asks its question.

**Check.** Discover → Add: the dialog **asks a question**, its five rows carry the same dots the
Library uses, and the title has no straight quotes. On the phone Library the filter chip carries its
dot; on Series Detail the chip row still carries **none**. Failure: a dot on the Detail row, a
mismatched hue between the two surfaces, or a dialog that now reads crowded. Lines 7 and 11.

### Step 9 — The wide Detail hero's unfilled slot · **done 2026-10-22 — `tsc --noEmit` clean, 601 tests pass (595 + 6 new), `npx expo export --platform web` clean. **q2 answered the same day, and not as recommended: filled with the figures, not shrunk and not filled with the synopsis.** The counts phrase and the meter moved out of the wide body column into a new `figures` slot on `DetailHeroCard` — the screen's headline figure, which was sitting below the fold at y ~460. No body copy went onto the gradient, so `heroMutedText`'s 3.53-4.05:1 never came into it. Two things follow that were decisions, not mechanics: **the wide pill now reads `statusKindLabel`** ("Part-way through") rather than `statusLabel`, because a pill reading "Watched 3/5 seasons" over a line reading "3/5 seasons" says it twice — and on a series with a gap says it in *two different numbers*, the label counting the consecutive run and the rollup the plain tally (`__tests__/detailHeroFigures.test.ts` derives both on paper); and **the meter is drawn white on a white wash** via a new `trackColor` prop, because the hero gradient is appearance-invariant and `blueAccent` — the hue of the status the meter draws for most of the time it draws at all — is a blue fill on a blue field. The phone register is untouched: its pill keeps the figures and its rollup stays beside the list it labels. `DetailHeroCard`'s `summary` comment is corrected. Its check is gate line 10, and is NOT yet run**
~70% empty, because `[id].tsx` never passes `summary` while `preview.tsx:140` does — and the comment
justifying that ("on the real Detail screen a plot summary is filler") describes a decision the
screen reversed: it renders the synopsis 40px lower, in a narrower column, clipped to three lines.
**The comment is corrected either way.** Filling the slot moves body copy onto the gradient, where
`heroMutedText` is out of scope per `ignore.md`; an enclosure 70% empty reads as a frame around
nothing. q2's recommendation is to shrink it, decided with the screen open.

**Check.** Series Detail on wide web: the hero no longer reads as a frame around nothing, and the
synopsis is not told twice. Failure: body copy on the gradient in a colour nobody chose, or a hero
that now crowds the title. Line 10.

### Step 10 — The Account and login sitting · **done 2026-10-22 — `tsc --noEmit` clean, 607 tests pass (601 + 6 new), `npx expo export --platform web` clean. **Built without plan 21 beside it**: its PRD (`prd/11-forgot-password.md`) was written the same day but its three questions are unsigned, and an auth-flow change cannot be assumed signed off. The sequencing note's cost is therefore paid — these two screens open once more when plan 21 lands — and the half that *reduces* it landed here: the password field is now one shared `PasswordField` with `autoComplete`/`textContentType="password"` (generic, because the one field serves both Create account and Log in) and an eye toggle whose label names the action, so plan 21's landing screen reuses it rather than writing a third copy. `CredentialsHint` says why the two dead controls are dead, in the slot `message` already used and only while it is true. Login: the slash label is "Create an account or log in", and the two text links are different weights (guest regular, account semibold) — they were the same control offered twice. No fifth gradient, and the mark was left at 96px, both still owed to the user's signature. `__tests__/credentialFields.test.ts` fails if a second password field appears anywhere in the tree, if the autofill attributes or the toggle label go, if the hint's predicate drifts from the buttons' four `disabled` predicates, or if the slash comes back. Its check is gate line 25, and is NOT yet run**
Two dead controls at rest with nothing saying why — on the guest-conversion surface, where both
paths out read as unavailable while the destructive one reads as available. Explain them. Give the
password field `autoComplete`/`textContentType` and a visibility toggle, so a guest who converts has
a stored credential for the account they just made, on a screen whose own copy warns that a guest
list "can't be reached again". Plus the two login copy fixes: give the two text links **different
weights** (they are different-consequence choices rendered identically), and fix **"Or create/log
into an account"**, the one label in the app with a slash doing a conjunction's work. **Not** a fifth
gradient use, and **not** "let the mark be large" — that one wants the user's signature and stays
owed.

**Check.** As a guest, convert to a real account: the password manager offers to save it, the
visibility toggle works, and no control is disabled without a reason beside it. Read the login
screen aloud — no slash, and the two links are visibly different choices. Failure: a disabled control
with no explanation, a credential the manager did not catch, or a new gradient. Line 25.

### Step 11 — The document work · **done 2026-10-23 — 607 tests pass (no code changed; the suite is the bookkeeping, not the check). q1 answered the same day as recommended: the measure is an explicit "Owed" placeholder in `DESIGN.md`'s Layout section, not a rule, so the document asserts nothing the app does not do.** Written: the Token Rule (step 1's), the Cover-Art Shape Rule (step 4's `coverRadius(width)`), the Section Label Rule (step 5's), the tablet-register line, and the three closed status-hue exclusions (`error: palette.red`, the airing badge, "Mark all") with **no second red minted**. Corrected: the stale gradient `Don't` now names all four sanctioned uses plus the two gradients that are *not* this one, and Overview's "used exactly once" with it; the `brandGradient`/`brandHeroGradient` split and dark damping; the Status Dot's real surfaces including the Detail chip row that deliberately has none; the interaction section, which claimed native got "Paper's built-in ripple/press-opacity" when `Pressable` has no default feedback at all; the meter's two Series Detail placements by register; and the stale "three close neighbours" neutral count, which Track Sand had already made four. `.impeccable/critique/ignore.md` keeps every sub-44 target in scope and drops only the one false example — the Detail chip's `minHeight: 44` does reach the chip, measured twice at 88 device px on a 2× DPR screen. **Two debts this step found and did not pay:** plan 22a's own premise cited that same corrected example as its headline — **paid 2026-10-23**: 22a was re-verified against the tree, two of its seven sites turned out to be void or already fixed, three stand, and its shared-wrapper recommendation was withdrawn; and `prd/10` is deliberately **not deleted** despite step 11 being its last step, because 25 gate checks are unrun and the PRD is the record they are read against. Its check is gate line 26, and is NOT yet run: the user reading `DESIGN.md` against the app is the check.

### Not in this plan, and where each went instead
- **D7's measure** (`layout.contentMeasure`, and "at ≥900px every block begins and ends on the
  measure") — **its own PRD, sequenced last**, because it touches every wide screen at once and will
  invalidate gate lines. It is the common cause beneath four other findings: six wide screens reach
  eight content right edges spread over **499px**. It retires `design-taste-frontend` f2/f4/f8,
  `frontend-design` F8 and the layout half of `ui-ux-pro-max` f5 when it lands. One correction it
  carries: **the Library already uses the measured `numColumns` primitive and still fails**, so
  converting For you and Catch up to `numColumns` removes their raggedness and *leaves the void*.
  Only the one-line inset slice is in step 1.
- **D2 — the font gate, split** → "What is still owed", folded into the `@expo-google-fonts` entry
  that already holds the barrel fix, since it is the same file and the same sitting.
- **D9 — React Compiler on** → plan 19's performance family, and **before any hand `memo()`**, which
  it would make moot.
- **Plan 19's family** — the 60-second library refetch, the one-at-a-time import write, the three
  smaller performance items, and `vercel` F6 which plan 19 step 1 already owns verbatim.
- **Plan 22's family** — §4's owned table, Correction 1's re-derivation of plan 22a's premise, and
  the correctness halves of capture-pass evidence item 3 and `vercel` F10.
- **Plan 23's family** — the Detail entry row and the one `EntryList` for the four screens. (Both
  halves of that phrasing turned out to be wrong when the PRD was written: it is a **row**, not a
  list, over **five** surfaces, and Detail's is the one that stays separate. Left as the review
  routed it, with the correction stated in plan 23.)
- **Item 22's "let the mark be large"** (96px on a 390px screen is a favicon) → "What is still
  owed". A real option that wants the user's signature, not a lens's.

### Declined, with the reason, so it is not re-proposed
**The five unanimous declines**, each declined independently by every lens that could have proposed
it — a stronger result than any finding, and closed to future reviews: **one progress figure / a
single completion bar / a percentage / a ring** (five out of five, in advance, by skills that all
pull toward it — `DESIGN.md:309` holds, and the product's one genuine idea is that there are *two*
counts); **a fourth typeface** (three families with three written roles and the Title Font Rule beat
anything on offer — and one lens's own named premium face, Plus Jakarta Sans, is already the body
font here); **entrance animations, staggered reveals, scroll-driven motion** (five of five, two of
them by skills whose house rules ban it and two by skills that prescribe it and conceded — the only
motion anyone asked for is *feedback*, and the tree has zero `Animated` and zero reanimated);
**a full redesign, a dealt style, a new palette, a restructured IA** (five of five, hardest by the
one lens built to produce exactly that); and **everything in `.impeccable/critique/ignore.md`**,
raised by nobody.

**Plus, each with its reason:** `content-visibility` in its CSS form (no DOM on two of three
targets — the applicable form is list virtualization, which is D7's edit); **haptics on tick** (a
new native dependency; step 6 is the right version of it, and haptics is the follow-on only if a
device still feels unacknowledged after it); **skeleton screens** (the app's loading states are
tagged unions carrying progress *messages*, which is strictly more informative, and the one place a
skeleton would win is better fixed by D2); **`prefers-reduced-motion`** (nothing to reduce — and
still nothing after step 6, since an opacity dip on press is feedback, not motion); **labels above
fields** instead of Paper's floating label (two independent rule sets agree it does not apply on
this stack); **landscape** (`app.json:6` is `portrait`, deliberately); **`cachePolicy='memory-disk'`
on covers** (below the noise floor, and the lens that owns that judgement did not raise it); **a
call to action on the share page** (`CLAUDE.md` §9's stance is deliberate and is also the compliance
posture); **a KPI strip or any chart on a seven-show library** (the lens's own chapter says to draw
no chart when there are only a few numbers); and every mechanic needing **`backdrop-filter`,
`IntersectionObserver`, CSS noise or magnetic hover physics** — declined by the lens that owns that
catalogue, at the top of its own take.

**Also settled among the lenses and not re-litigated here** (their document records are step 11,
and there is no app change): `DESIGN.md:310` is the stale line rather than the Discover hero;
`error: palette.red` keeps the Dropped hue; the airing badge and "Mark all" keep theirs; the
`index.tsx:473`/`:572` "N entries watched" tally stays, inside `DESIGN.md:309`'s letter and outside
its harm; the Recommend **tab** keeps its name; the 38px Discover hero title stays; the warm dark
ground stays; `ui-ux-pro-max`'s "no Welcome back greeting" claim is simply wrong
(`WebSidebar.tsx:53` renders it, in the frame that lens measured); the `onPrimary` collision in
`ignore.md:44-46` is already resolved in dark (`useTheme.ts:43` makes it `#17130F`); capture-pass
evidence item 2 is `ignore.md`'s ARIA role nesting, out of scope and raised by nobody; and
capture-pass evidence item 3 (a dead session token routing to `/onboarding/privacy`) is a
correctness defect that **needs a home in plan 22** — what the gate needs is to tell "403 user does
not exist" from "dropped connection", which `useLibraryMetaFlag` deliberately cannot do today.

---

# Plan 29 — What the correctness review found, wave 2 · **fully built 2026-10-25 (`prd/13-three-fixes-wave-2.md`, all three steps; PRD written and signed off the same day, all three questions answered as recommended). Nothing here is left to build, and three checks are outstanding — two in one browser-or-phone sitting, one needing a library with One Piece in it**

The second wave of plan 24, run 2026-10-25 at effort **high**, over the **working tree against
`origin/master`** rather than `origin/master..master` as plan 24 words it — decided with the user
that day, because ~55 files of plans 22, 23 and 28 were uncommitted at the time, so the committed
range contained no `EntryRow.tsx`, `CoverImage.tsx` or `session.ts` at all and a review of it would
have read a tree that did not typecheck on its own (all of it landed as `00fbc8d` on 2026-11-07). 93 code files, ~9k inserted lines. `tsc --noEmit` clean
and 714/714 tests green at the time it ran.

**All three findings were re-verified in the tree before being written down here**, not taken from
the report: each one below names the lines that were read. None is a crash.

**This triage said none needed a PRD, and `prd/13-three-fixes-wave-2.md` was written anyway on
2026-10-25, at the user's ask.** That was the right call and the triage was half wrong: 29a and 29c
really are fixes the size of plans 22 and 26, but **29b is a decision, not a fix** — this section's
own words are that *"go to my library anyway" and "re-import next launch" are different promises*,
which is a question about what the app owes a user whose import will never succeed. The PRD covers
all three so one sign-off clears the wave, and it holds the three steps, their user-run checks and
the derived test figures. **On any conflict with this section, the PRD wins and this is corrected.**

### 29a — A failed Add in Discover says nothing at all · **built 2026-10-25 (`prd/13-three-fixes-wave-2.md` step 1), check outstanding**

`app/(tabs)/discover.tsx:71-75`'s `handleAdd` awaits `addDiscoveredSeries` with no `try`/`catch`,
and the screen has no Snackbar anywhere in the file. `AddSeriesDialog` types `onConfirm` as
returning `void` and calls it at `:149`/`:263` without awaiting, so a rejected write is an
unhandled rejection: the dialog stays open, the show is not added, and nothing on screen changes.
**`app/series/preview.tsx:143-148` catches the same call** and renders `addError`, which is both
the proof that this is an omission rather than a decision and the shape of the fix.

The likeliest trigger is not exotic: `add_series` raising anything other than `23505`, or a dropped
connection on a phone. (A `23505` is the already-in-your-library case, which `addImportedSeries`
tolerates deliberately — see 29b.)

### 29b — One unsaveable show locks the account on the import screen, permanently · **built 2026-10-25 (`prd/13-three-fixes-wave-2.md` step 3), check outstanding**

`app/onboarding/import.tsx:61-83`: `save` stamps `markInitialImportComplete()` **only** when
`failed === 0`, and `addImportedSeries` (`AnimeRepository.ts:466-477`) counts every per-series error
except `23505` as `failed`. So one series that fails `add_series` *repeatably* — a constraint the
payload keeps violating, not a blip — leaves `initial_import_completed_at` null for good. The
`SAVE_ERROR` branch at `:122-136` offers **only Retry**, on a headerless route, and
`app/(tabs)/index.tsx:291` redirects any MAL-linked account with a null stamp straight back here.
There is no way to the Library, to Account, or out.

The stamp-on-clean-save rule is deliberate and its reasoning is in the function header (an
interrupted first run should re-import rather than strand a half-filled Library). **What is missing
is the escape**, not the rule: a second action on that branch, or a bound on how many times Retry
is the only answer. Worth settling with the user before building, since "go to my library anyway"
and "re-import next launch" are different promises.

### 29c — "Mark all" is disabled on the one show it would actually help · **built 2026-10-25 (`prd/13-three-fixes-wave-2.md` step 2), check outstanding**

`src/components/EntryPicker.tsx:62` counts `outstanding` through `isTickableInPicker`, which
excludes an arc-tracked entry, and `:74` disables the button when that count is zero. That is
correct for one of its two callers and wrong for the other:

- **`AddSeriesDialog.tsx:192`** sets the ticked set itself, from `entries.filter(isTickableInPicker)`.
  It has no arc write and no `series.id` to write against, so excluding the arc entry is right —
  this is the same asymmetry `prd/12-one-entry-row.md` step 3 settled for `new-shows`.
- **`DropSheet.tsx:97`** passes the Detail screen's `onMarkAll` (`app/series/[id].tsx:287`), which
  calls `markAllEntriesWatched` — and that **does** mark an arc-tracked entry, filling
  `watched_arc_keys` through `fullyWatchedArcKeys` (`AnimeRepository.ts:262-273`). So dropping One
  Piece, whose only unresolved entry is its arc-tracked season, renders "Mark all" greyed out over
  a button that would have worked.

Narrow by construction: One Piece is the only arc-tracked id, and the row has to be the series'
last unresolved one. **It is the mirror image of 26e** — there the count promised more than the
button did, here it promises less — and the fix follows the rule plan 23 step 3 already wrote down:
*the narrowing belongs to the surface, not to the rule*, so the count should come from the caller
that knows whether it can fill an arc set.

### What the review read and found sound

Kept because a future review that re-raises one of these is spending a slot twice, and because two
of them were pinned by the very migrations this file calls pushed: the `rollbackLibrary` `undefined`
fix; the `mark_entries_watched` transaction and the client/SQL argument agreement across it; the
`add_series` `create or replace` being byte-faithful to the original plus `drop_reason`; the
`api_cache` key-shape union across both new migrations against the keys `apiCache.ts` actually
writes; `droppedPenaltyWeight` against `DROPPED_GENRE_WEIGHT`'s ceiling proof; the `tasteFingerprint`
v2 / `tasteBucketDigest` / `r2` invalidation split (plan 26c); `entryProgress`'s `skipped` subset
semantics through `meterTracks` and `isPartWayThrough`; the removal of the `deleted_at` filters
(nothing writes that column, and `shared-library` still filters harmlessly); and `applyAddChoice`'s
"watchedMalIds is the complete statement" behaviour against both of its callers.

### What is still owed on plan 24 after this

Assessment B of the `impeccable` critique, with the synthesis plan 24 describes. `security-review`
ran 2026-10-26 over the same scope and found nothing at or above Medium — see plan 24.

---

# Plan 30 — What the finished critique found · **triaged 2026-10-26; 30a + 30b + 30c built 2026-11-06, their checks outstanding. 30d re-verified the same day: two of its four items were already done, and the other two are `prd/14-what-the-owners-screens-dont-say.md`, signed off the same day, all five steps built 2026-11-06/07; its three looked-at checks are gate line 33**

The findings of `.impeccable/critique/2026-10-26T16-41-36Z__app-tabs.md` — Assessment A
(2026-10-20) synthesised with Assessment B (2026-10-26). **Every item below was re-verified in the
working tree before being written here**, not taken from either assessment's report; the lines each
one names were read. Scores 32/40, no P0s.

**The through-line, and the reason these are one plan rather than six.** Plan 28 fixed what A
reported, per site, and each fix stopped at the first style key that matched. Three of the four
findings below are the *second* key — the wide-web sibling two lines under the mobile one, the two
filter rows beside the genre row that was lifted, the glyph beside the label that was tested. The
unit of work was wrong, not the work.

### 30a — The touch-target fix landed on one of two adjacent styles, three times · **built 2026-11-06; its check is gate line 32, shared with 30b, and is NOT yet run**

`src/components/AppChip.tsx` is the whole of it: one bare Pressable, the floor raised to 48 and
applied *after* the caller's style so a call site cannot lower it, and the eleven chip sites routed
through it — the five Paper `Chip`s and the six hand-rolled pills, in both registers. The three
mechanisms that made this item mis-stated twice are gone with the Paper Chip rather than documented
one more time, and the six remaining targets that are not chips (a text link, two borderless nav
rows, a menu row, an entry row, a dialog radio row) name `minTouchTarget` instead of a literal.

Two things found while building it, which outlive the step:

- **A second `minHeight: 42`**, in `app/series/preview.tsx`, identical to the `app/series/[id].tsx`
  one the critique named. Reported in neither assessment and not in the triage above. The
  through-line ran one file further than the finding did.
- **The `IconButton` bullet was a mis-measurement, and is closed.** Paper paints 40×40 (`size + 2 *
  PADDING`, `PADDING = 8`) but hands its `TouchableRipple` a `hitSlop` of 10 per side on Android and
  6 elsewhere. Three Series Detail corner buttons pass `size={22}`, which is the binding case: 38
  painted, **50 tappable** on the smaller slop. It clears 48 on every platform, so nothing was
  changed and `__tests__/touchTargets.test.ts` now pins the arithmetic — including that 22 is the
  smallest size any call site asks for, since a future `size={16}` would paint 32, tap at 44, and be
  invisible to every other assertion in the file. `ignore.md` is **not** yet updated to say so.

### 30b — The selected chip's checkmark is invisible in light mode · **built 2026-11-06 (gate line 32, shared with 30a, NOT yet run); the prescribed fix was wrong and was not applied**

The finding was real and is fixed. **Its prescribed fix was not, and must not be applied.**

What was true: Paper resolves a `Chip`'s selected-check glyph to `theme.colors.onSecondaryContainer`
when `selectedColor` is undefined, and `selectedColor` appeared at no call site. `src/theme/theme.ts`
routes `onSecondaryContainer` to `palette.textPrimary` (`#1F1A16`) while those chips filled with
`primaryDark` (`#26201B`) — **1.07:1**, computed in the parent. A mark in the render tree and not on
the screen, in light only, which is the tell.

What the finding got wrong is **where the break was**. It read as a miscalibrated theme token and
prescribed `theme.ts:56`/`:58` → `palette.onPrimary`. But Paper reads each container token as a
*pair* — `SegmentedButtons/utils.ts` takes its background from `theme.colors.secondaryContainer` and
its foreground from `checkedColor ?? theme.colors.onSecondaryContainer`, and no call site here passes
`checkedColor` — and theme.ts sets **both halves**, to `hoverWash` and `textPrimary`. That pair is
matched and reads at **14.68:1** in light. It was the five chip call sites that broke the pairing, by
overriding the fill and the label and leaving the glyph on a token meant for a different fill.

So the prescribed change would have put `onPrimary` on `hoverWash`: **1.175:1** in light, 1.482:1 in
dark, on the Catch up / Recommended toggle — the one control in the app that still reads the token,
and one that was never part of the finding. Worse than the 1.07:1 it set out to fix. The same bug,
moved to a different control.

**What was actually built:**

- **No change to `theme.ts`'s routing** — only a comment there saying why, naming the prescribed fix
  and the two figures, so the next reader who finds that prescription in this file does not apply it.
- **The fix was 30a**, a day earlier and for a different reason. No chip in the app is a Paper `Chip`
  any more, and `AppChip` colours its own checkmark to the same value as the label beside it, keyed
  off the same `tone` prop — so the pairing is structural at all eleven chip sites and the two
  cannot drift apart again. The one surviving `<Chip>` is the Library's "NEW" badge, which has no
  `onPress` and no selected state, so it draws no check.
- **`__tests__/themeContrast.test.ts`, eight new cases**: the glyph against each of its two fills in
  both appearances; the 1.07:1 recorded so the condition cannot return green; the toggle's pair at
  14.68:1 / 10.72:1, with the **routing read out of `theme.ts`'s source** and the values out of the
  palettes, since a case written over the palette alone would restate today's routing as its own
  premise and then pass whatever theme.ts did next; the 1.175:1 counterfactual; and the pairing
  asserted over all three container slots.
- **`__tests__/touchTargets.test.ts`, one new case**: that the glyph's colour expression is the same
  `tone`-keyed pair as the label's. Arithmetic over the palette can prove white reads on
  `primaryDark`; only the source can prove that white is what the glyph asks for, and that gap is
  exactly where the bug lived.

Two call sites in the original finding were already void: `index.tsx:638` passed an `icon`, and Paper
renders `icon ? <Icon/> : <check/>`, so that row never drew a tick at all; `preview.tsx:280` has no
selected state. The three that did draw one were the Library's scope chips, the Detail status chips
and the drop-reason chips.

### 30c — `#3A3128` contradicts a sentence in `DESIGN.md` · **built 2026-11-06; its check is the amended gate line 26, and is NOT yet run**

All of it in `DESIGN.md`; no code changed, and the suite is untouched at 765.

- **The false sentence.** `DESIGN.md:129` claimed Warm Hairline `#E6DDCF` was "the one border color
  used for every card, chip, and input outline **in the system**". It now says *in light*, and
  points at the dark hairline, framed the way the inks around it already are: one role, two values.
- **A `colors-dark:` block in the frontmatter**, listing all 22 values the dark palette overrides.
  Light is the base and dark is the diff, in the doc exactly as in the code — which also gives the
  critique's token detector a correct oracle, so the next run stops false-flagging `#17130F` and
  `#382E24` and stops missing the other eight.
- **A `#### Dark neutrals` subsection** under `### Neutral`: a nine-row table of role, light value,
  dark value, and why the dark one is not the light one flipped. Condensed from
  `src/theme/useTheme.ts`'s comments rather than restated — the section closes by saying the code is
  the record and the table is the index, so a disagreement resolves toward the code.

Two figures were computed while writing it and **corrected a claim this plan would otherwise have
copied forward**: Faint Ink's AA shortfall is a *light* shortfall. `#8D8071` computes **4.80:1** on
the dark page and 4.38:1 on the dark surface, where `#857868` on Warm Paper is 3.80:1 — so dark
clears AA for faint text and light does not, and the out-of-scope note at `DESIGN.md:131` must not be
carried across. The dark hairline also came out at **1.32:1** against its surface against light's
1.35:1, which is the quantitative version of "one role, two values": the edge reads at the same
strength in both appearances rather than at the same distance.

**Not done, deliberately:** nothing pins the new frontmatter block to `darkColors`, so it can go
stale. A test comparing the two is the obvious guard and was left out because this step was scoped
to the document.

### 30d — A's open items that three plans did not touch · **re-verified 2026-11-06: two were already done. The other two are `prd/14-what-the-owners-screens-dont-say.md`, which needs sign-off**

Carried from Assessment A (2026-10-20) so they are not lost when that file is deleted. **This
section claimed, with the rest of plan 30, that every item in it had been re-verified in the
working tree. For these four that was not true** — they were copied forward from A's report. Read
on 2026-11-06, two of the four are fixed:

- **The hero's three white glyphs name themselves only on hover** — **done.** `HeroActionButton`
  (`app/series/[id].tsx:720-757`) takes a `shortLabel` and renders it permanently under the icon
  when `Platform.OS !== 'web'`, so a phone shows "Like" / "Remove" / the back label. Not in `HEAD`:
  it is in the uncommitted working tree only, which is why `git log -S shortLabel` finds nothing.
- **The bin sits one 40px target from the exit ×** — **done, and committed.** `close` is last in
  `heroActions`, with the reason in a comment at `:450`: *"Last, so the exit is the corner itself —
  and so the destructive bin is no longer the button at the very edge."*
- **Recommended stacks five blocks before the first phone result** — **live.** Counted in render
  order: header band, toggle, four filter buttons wrapping to two rows at 390dp, the
  `TasteProfileCard`, and up to two notice lines. Three of the five carry a comment arguing for
  exactly where they sit, and each argument is sound — which is why it is a decision and not a fix.
- **Nothing in the app teaches the dual count** — **live, and worse than stated.** `progressPhrase`
  is called three times: the share page's library-wide subheading, a shared card, and the owner's
  Detail screen. **There is no library-wide call** — so a stranger is given the figure in the first
  line they read and the owner never is. The owner does have the *lens* without the figure:
  `COUNT_SCOPES` ("Seasons & movies / Seasons only / Movies only") renders only when the Watched X/Y
  filter is selected, so the one control that exists to read the two counts apart is reachable only
  once you already know there are two.

Both live items are specified in `prd/14-what-the-owners-screens-dont-say.md`, **signed off
2026-11-06** — q1 = A (the four filter buttons collapse into one on phone), q2 = A (the Library
header states the rollup and the explanation goes beside the `Count` row), q3 = no, q4 = yes.
**All five steps are built** (steps 1-4 on 2026-11-06, step 5 on 2026-11-07 — 808 tests), and
**the three that are looked at rather than run are gate line 33**. Step 4 found §1b's own claim
overstated: the Library header did not lack a rollup, it carried the wrong one —
`48 series · 136 entries watched`, one tally across both halves with no denominator, which is the
collapse `DESIGN.md:416` bans. It was replaced rather than added to. The PRD stays until that gate
line clears; delete it then.

### What the critique measured and found already fixed

So a later run does not re-report them: the bottom tab labels clipped mid-descender in every 390
capture (`app/(tabs)/_layout.tsx:57`, `lineHeight: 14`); the meter's empty track on Plan-to-watch
rows; Discover's 13.5dp "View all" and the share page's 28dp genre chips (both now 44);
`groupEntriesByKind`'s single caller, now six; `new-shows` having no Mark all. And the Series
Detail hero staying full Control Blue in dark is **not** a defect — `DESIGN.md:170` pins
`heroGradientStart` as appearance-invariant on purpose.

### The check, when any of this is built

**30a — the terminal half is done and green**: `npx jest __tests__/touchTargets.test.ts` is 30 cases
over the eleven sites, the ordering property that makes the floor a floor, a tree-wide scan for a
target height written as a literal, and the `IconButton` arithmetic. Full suite 756/756,
`npx tsc --noEmit` clean. Two of those assertions were confirmed to fail when the code under them is
broken, rather than only observed to pass.

**30a — what is still owed is the looking.** Eleven controls changed component, so the terminal
cannot answer whether they still look right. One sitting, light mode, then dark: the Library's
filter row and its Count row; a Series Detail status row on a phone and the status column on a wide
window; the Discover → preview "Add as" chips in both registers; the share page's three filter rows
narrow and wide; the drop-reason chips in the drop sheet; Catch up's Seasons/Movies tabs.
**Failure looks like** a chip that clips its label, a row that grew a scrollbar it did not have, a
selected chip whose label is unreadable on its fill, a sidebar row that sprouted a visible box, or a
tap that does nothing near a chip's top or bottom edge.

**30b — the terminal half is done and green**: `npx jest __tests__/themeContrast.test.ts` is 49 cases,
eight of them new, and the glyph case in `touchTargets` makes 31 there. Applying the fix 30b itself
prescribes was confirmed to turn the suite red — two cases — and so was letting the glyph's colour
drift from the label's.

**30b — what is owed is one look**, and it is not where the finding said. The chip sites closed
themselves in 30a, so the thing to look at is the **Recommend screen's Catch up / Recommended
toggle**, in light and in dark: the selected segment's label and its little play/sparkle icon should
both read clearly on the pale wash behind them. **Failure looks like** a selected segment whose text
or icon has gone faint or white-on-white. Nothing was changed there, so this is a confirmation that
it was already right rather than a check on new code — one glance, and if it reads, 30b is closed.

**30c — there is nothing to run.** It is a document, so the check is reading it: `DESIGN.md`'s new
`colors-dark:` frontmatter block and the `#### Dark neutrals` table under `### Neutral`, plus the
corrected Warm Hairline line above them. **Failure looks like** a dark value in the table that does
not match `src/theme/useTheme.ts`, a row whose stated reason you do not actually agree with, or the
Faint Ink correction reading as a contradiction of `DESIGN.md:131` rather than as a narrowing of it.
