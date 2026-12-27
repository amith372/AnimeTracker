# Plan 99 — The backend nobody deployed

**Round sixty-one's pick, 2026-12-27.** Chosen by the user from four candidates the round measured —
this one fresh, the other three carried in the register (`LibraryScreen`'s two render branches, the
comment convention's missing check, Phase 13's finding 1).

**Status: SIGNED OFF 2026-12-27, all seven questions as recommended** — q1 asked alone as the step-0 gate, per §8. **Steps 1 and 2 are built**, both document edits, in the same non-code sitting as the sign-off. **Steps 3 and 4 remain.** ✅ **q5 WAS UNDERSPECIFIED AND IS NOW AMENDED, 2026-12-27** (`3c920b5`): it named **one** arm, while the plan writes rules into `docs/setup.md`, `CLAUDE.md` and `build_plan.md`. **Step 3 is TWO arms** — the deploy-order rule in `__tests__/setupPointers.test.ts`, `CLAUDE.md`'s repo-vs-deployed rule in `__tests__/specsPointers.test.ts` — and **`build_plan.md`'s write-no-number clause is left unheld**, on the shape of the assertion rather than its worth. **Read q5 and §8 step 3; this line is not the record.** No code has been written.

> ⚠️ **READ §2.6 BEFORE PRICING ANYTHING.** This round's own pitch was wrong twice in the same
> sitting, once in each direction, and both corrections are recorded there rather than hidden. The
> alarming reading — *"MAL linking is broken in production"* — is **false**, and the reassuring
> reading — *"a count in a document is stale"* — is **far too small**. What is actually true is
> narrower than the first and much sharper than the second.

---

## 1. The problem

**The deployed backend is 24 days behind the repo on both of its halves, nothing in the repo records
that, and the only reason production still works is a coincidence that one ordinary command would
end.**

Two facts, each read off the live project on 2026-12-27:

- **6 of 32 migrations are unapplied.** The last applied is `20261203000000_privacy_notice_version.sql`
  (2026-12-03). Pending behind it: plan 80's three (`refresh_failure_classified`,
  `model_call_quota_kind`, `mal_pending_links`), plan 81's `sweep_rotation`, plan 85's
  `discover_cache_and_ceiling`, and plan 88's `drop_series_drop_reason`.
- **11 of 13 Edge Functions have had their own source changed since they were last deployed.** The
  newest deploy in the project is 2026-12-06; `mal-oauth-start` was last deployed **2026-10-14**.
  All 13 have had `_shared/` changed under them.

**Neither half is broken, and they are not broken *because they are both behind by the same work*.**
The production `mal-oauth-callback` is the pre-plan-80 build: it does not touch `mal_pending_links`,
so it does not care that the table is absent. The repo's version does touch it.

**That is the defect: the safety is an accident.** `supabase functions deploy` is one command, it is
the *cheaper* of the two deploys, it needs no database decision, and running it alone would put a
function into production that inserts into a table production does not have —

```ts
// supabase/functions/mal-oauth-callback/index.ts:225
const { error } = await supabaseAdmin.from('mal_pending_links').insert({ … });
if (error) throw error;
```

— which fails closed, as `prd/80` q4 intended, and therefore makes **MAL account linking wholly
non-functional** until the migrations are pushed. The repo contains nothing that says migrations go
first. `docs/setup.md` opens with *"Read this before touching an env var, a secret, a redirect URL
**or a deploy**"* and then states no deploy order at all (`grep -c 'db push\|functions deploy'` → **0**).

**And the documents disagree about the gap's size, which is how it stayed invisible.**
`build_plan.md`:137 calls the outstanding push *"three pending files"*. `CHECKS.md`:1388 calls
`20261219000000` *"the sixth pending on the remote"*, read on 2026-12-19. The live answer today is
**six**, so `CHECKS.md` is right and `build_plan.md` is wrong by 2×. A session reading the work list
— the file `CLAUDE.md` sends it to — is told the deploy is half the size it is.

---

## 2. The measurement — all of it 2026-12-27, with the instrument named

### 2.1 The instruments, and why these two are trusted

Two read-only CLI calls against the linked production project, both of which return machine-readable
JSON rather than prose:

```
npx supabase migration list --remote      # local vs remote, per migration
npx supabase functions list               # slug, version, updated_at (epoch ms)
```

**These are trusted for the same reason `prd/98` §2.1 trusted `git`: they answer the question
exactly rather than approximately.** A migration either has a `remote` value or has `""`; a function
either has an `updated_at` or does not exist. Neither requires a regex over prose, which is the
instrument class that failed three times in one sitting on 2026-12-26 (`prd/98` §2.5).

⚠️ **Their one limitation, stated before any figure is read: they report the *control plane*, not the
schema.** `migration list` says which migration files the remote has recorded as applied. It does
**not** prove the column shapes match, and this project has no SQL editor and no dev or staging
database (`build_plan.md`'s standing constraints), so nothing here can check the schema itself. Every
schema claim below is therefore *"the repo and the remote disagree about this migration"*, never
*"the column is/is not there"*.

### 2.2 The six unapplied migrations, and which plan each belongs to

| Migration | Plan | What it does |
|---|---|---|
| `20261210000000_refresh_failure_classified` | 80 step 2 | a failed MAL token refresh is classified before the link is dropped |
| `20261210010000_model_call_quota_kind` | 80 step 3a | the daily model-call ceiling becomes per-feature |
| `20261211000000_sweep_rotation` | 81 | the monthly sweep continues where the last run stopped |
| `20261211010000_mal_pending_links` | 80 step 1 | the staging table and the binding secret |
| `20261215000000_discover_cache_and_ceiling` | 85 steps 2-3 | the Discover proxy's cache and its ceiling |
| `20261219000000_drop_series_drop_reason` | 88 step 1 | drops the column plan 40 replaced |

**Four plans' server-side work is written and undeployed.** Each of those plans is recorded in
`build_plan.md` as landed, and each landed in the repo — which is what "landed" has always meant
here. **This PRD does not propose changing that meaning**; see §4's Out.

### 2.3 The function half, measured the same way

Deploy date from `functions list`; "own" counts commits to that function's own directory after its
deploy timestamp; "`_shared`" counts commits to `supabase/functions/_shared/` in the same window.

| Function | Deployed | own | `_shared` |
|---|---|---|---|
| `mal-oauth-start` | 2026-10-14 | 5 | 16 |
| `shared-library` | 2026-10-15 | 5 | 14 |
| `mal-discover` | 2026-10-17 | 2 | 14 |
| `mal-push` | 2026-10-17 | 2 | 14 |
| `mal-session-exchange` | 2026-10-17 | 3 | 14 |
| `mal-oauth-callback` | 2026-11-08 | 8 | 13 |
| `taste-profile` | 2026-11-13 | 2 | 13 |
| `taste-candidates` | 2026-11-13 | 2 | 13 |
| `mal-monthly-sync` | 2026-11-24 | 5 | 11 |
| `delete-account` | 2026-11-26 | 4 | 10 |
| `mal-anime-detail` | 2026-12-06 | **0** | 6 |
| `mal-recommendations` | 2026-12-06 | **0** | 6 |
| `mal-import` | 2026-12-06 | 1 | 6 |

**11 of 13 have own-source changes since deploy; 13 of 13 have `_shared` changes.**

⚠️ **The first version of this table said 13 of 13 on the own-source column, and it was wrong.** The
instrument globbed the function's directory *and* `_shared` together, so one `_shared` commit
inflated every row — which is visible in the result as a contradiction (`mal-anime-detail` showed six
changes against a source last touched before its deploy) and is why it was caught. **The two columns
are separated here deliberately.** This is the same failure mode as `prd/98` §2.5: an instrument that
answers a slightly different question than the one asked, returning a number that looks like a finding.

### 2.4 Why nothing is broken today

`mal-oauth-callback` was last deployed **2026-11-08 18:20 UTC**. The `mal_pending_links` write entered
its source on **2026-12-11** (`2e2d7f1`, plan 80 step 5). **The production build predates the write by
33 days**, so the deployed function has no dependency on the absent table.

**The same shape holds for the rest:** the undeployed function code is the code that wants the
unapplied tables, because both came from the same four plans. **The halves are consistently behind,
and consistency is what is holding.**

### 2.5 The documented gap sizes, and which is right

| Says | Where | Count | Verdict |
|---|---|---|---|
| *"three pending files"* | `build_plan.md`:137 | 3 | **wrong** |
| *"the sixth pending on the remote"* (2026-12-19) | `CHECKS.md`:1388 | 6 | **right, and still right** |
| `migration list --remote`, 2026-12-27 | the project | 6 | — |

**`CHECKS.md`'s figure carries its reading date and `build_plan.md`'s does not** — which is plan 91's
rule working exactly as intended, on its first real test, and is evidence for the remedy in q3.

### 2.6 ⚠️ This round's pitch was wrong twice, in opposite directions

Recorded above the problem statement because the standing pattern is that a round's own framing is
falsified by measuring it — **six rounds running before this one**.

1. **The first pitch was too small.** It was *"a document states a stale count"*: `GLOSSARY.md`:188
   says the old `series.drop_reason` column *"still exists unwritten"*, which looked simply false
   because plan 88 dropped it. **It is not false.** The drop migration is one of the six unapplied, so
   the column still exists on the remote — **the sentence is true of production and false of the
   repo**, and the real question is which of those a document describes. That is q1.
2. **The second pitch was too large.** Having found that `mal-oauth-callback` writes a table
   production lacks, the obvious reading was *"MAL linking is broken in production right now"*. **It
   is not** — §2.4 — and the check that settled it was comparing one deploy timestamp against one
   `git log -S` date. **A finding that would have been alarming and wrong was two commands from being
   correct.**

**Neither error was in the data; both were in the inference.** The lesson is recorded in q6.

---

## 3. Success criteria

1. **The repo states, in exactly one place, that migrations are pushed before functions are
   deployed** — and says why, naming the `mal_pending_links` case as the live instance rather than as
   a hypothetical.
2. **No document states a pending-migration count that nothing keeps current.** Either the count goes
   (`prd/36`'s write-no-number remedy) or it carries its reading date (plan 91's rule), per q3.
3. **`GLOSSARY.md`:188 no longer asserts something whose truth depends on which database you mean**,
   per q2.
4. **Whatever q5 decides about a mechanism is built or recorded as declined with its reason** — the
   criterion `prd/98` added after `a289fa6` corrected a document and built nothing. This plan does not
   get to do that either.
5. **No behaviour changes and nothing is deployed by this plan.** Not one line under `src/`, `app/` or
   `supabase/` moves, and no push or deploy happens as part of it — see §4 and q4.

---

## 4. Scope

**In:**

- The deploy-order rule, in whichever file q1 and q4 put it.
- `GLOSSARY.md`:188's parenthetical (q2).
- `build_plan.md`:137's count (q3).
- Whatever q5 decides about a mechanism.
- One Standing-lessons entry (q6).

**Out, explicitly:**

- ⚠️ **Pushing the migrations or deploying the functions.** **This is the user's decision and it is
  not this plan's to take.** They declined a push on 2026-12-02; `build_plan.md` records `AX`, `BB`
  and `AM`'s re-run as one migration push awaiting them; and `CHECKS.md`:1388 says in terms *"whether
  to push at all is yours"*. **This plan makes the gap legible and safe to act on. It does not close
  it.** q4 asks only whether the plan *recommends* an order, not whether it executes one.
- **Redefining what "landed" means.** Four plans are recorded as landed with undeployed server
  halves. That is how this repo has always worked — the check gate is what establishes a thing works,
  and several of those checks are explicitly waiting on this very push. **Re-opening that convention
  is a much larger decision and is not offered here.**
- **The Render static site.** Phase 12's one still-owed item, and genuinely adjacent — `prd/88`'s
  own header leans on *"there is no deployed web build"* as load-bearing reasoning. It is tracked in
  `build_plan.md`'s "What is still owed" and needs dashboard work only the user can do. Not folded in.
- **Any schema claim beyond `GLOSSARY.md`:188.** §2.1's limitation means this plan cannot adjudicate
  schema facts, only migration-application facts.
- **The `drop_reason` / `drop_reasons` vocabulary itself.** `GLOSSARY.md`'s *"Avoid: drop reason,
  singular"* guidance is correct and stays; only its parenthetical justification is in scope.

---

## 5. Constraints

1. **No SQL editor, no dev database, no staging** (`build_plan.md`'s standing constraints). Every
   claim is a control-plane claim — §2.1.
2. **A push is the user's call**, and has been declined once. Nothing here may read as pressure to
   push; the honest framing is that the gap is safe *today* and that one ordinary command makes it
   unsafe.
3. **A check whose subject is a document is not written at all** (2026-11-27, as a class). Most of
   this plan's subject is documents — so the default is **no letter**, q7.
4. **A new rule about `CLAUDE.md`, `SPECS.md`, `build_plan.md` or `CHECKS.md` goes in
   `__tests__/specsPointers.test.ts`** (plan 95; `CLAUDE.md`'s Conventions name it). A rule about
   `docs/setup.md` goes in `setupPointers`. **Which file q5's arm belongs in therefore follows from
   q1's answer, not from q5's** — the one real coupling between this PRD's questions.
5. **A figure about a document's own state carries its reading date** (plan 91). Every count in this
   PRD does; §2.5 is the case that proves the rule earns its keep.
6. **Two sessions work this repo.** `build_plan.md` and `CHECKS.md` are shared — re-read on disk
   before writing and again before committing. One session committed three times during round sixty
   and sixty-one's own sittings.
7. **`CLAUDE.md` is already 65KB-adjacent and the user has ruled that a further large cut is theirs
   to make.** A rule added there costs something; q1 weighs that against reachability.

---

## 6. Edge cases

1. **The gap closes while this plan is unbuilt.** If the user pushes, every count written today
   becomes wrong — which is the whole argument for q3's write-no-number option, and the reason no
   step may hard-code `6`.
2. **A test cannot see production.** Any arm can read `supabase/migrations/` and the repo; nothing in
   Jest can know what is applied. **So an arm asserting "six are pending" is unbuildable, and an arm
   asserting the *rule* is stated is the only honest shape** — this is q5's real constraint and the
   reason (b) below is not simply better than (a).
3. **The ordering rule has one genuine exception and it must not be stated as absolute.** A migration
   that *drops* something a deployed function still reads — `20261219000000` is exactly this shape —
   is safe only in the other order, or in neither. Plan 88's own header reasons about precisely that
   window and concludes no code reads the singular column. **A flat "migrations always first" is
   wrong for a destructive migration**, and a rule that says so without the carve-out will be
   followed into a break.
4. **`mal-anime-detail` and `mal-recommendations` have zero own-source drift and are still behind**
   via `_shared/`. A rule or a reading that looks only at a function's own directory will call them
   current. They are not.
5. **The `_shared` column cannot be refined further from here.** A `_shared` commit may touch a module
   a given function never imports, so 13-of-13 is a ceiling, not a count of real staleness. §2.3 says
   so rather than implying the column is exact.
6. **`GLOSSARY.md`:188 flips on push.** Today it is true of production and false of the repo; after a
   push it is false of both. **A repair that merely corrects it to today's truth goes stale at the
   push** — which is q2's whole difficulty and why deleting the clause is a live option.

---

## 7. Open questions

### q1 — ASKED ALONE, as a step-0 gate. When a document states a backend fact, which backend does it mean?

**The gate, because every other question's answer depends on it**, and because it is the thing that
made §2.6's first error possible. `GLOSSARY.md`:188 is neither right nor wrong until this is settled.

- **(a) The repo is the subject, always; the deployed state is tracked separately and only in
  `CHECKS.md`. ← recommended.** One sentence in `CLAUDE.md`'s document-split section: a schema or
  behaviour claim in `SPECS.md`, `GLOSSARY.md`, `DESIGN.md` or `docs/layout.md` describes the repo,
  and a claim about what is *deployed* belongs in `CHECKS.md` with its reading date. Fits what the
  documents already do — `SPECS.md` has always described the code — and makes `GLOSSARY.md`:188
  simply false and freely fixable. Cost: it adds a rule to the file the user has ruled is already too
  long, and it makes every document silent about a production gap a reader might need.
- **(b) State it per document, in each one's own header.** More precise, and `docs/setup.md` genuinely
  is about the deployed thing while `SPECS.md` is not. Cost: five headers to keep in step, which is
  the duplication the sixth standing lesson exists to prevent.
- **(c) Say nothing; fix `GLOSSARY.md`:188 as a one-off.** Cheapest, and defensible — one reader, who
  knows. Cost: it is `a289fa6`'s move exactly, and `prd/98` criterion 4 was written because that move
  failed. **Choosing it means choosing it for the third time.**
- **(d) Decline the whole plan.** Live. Nothing is broken, the user knows the push is outstanding, and
  the deploy-order hazard is only reachable by a command they would be running deliberately. Cost:
  the hazard is one cheap command, the *cheap* half is the dangerous one, and the work list currently
  understates the push by half.

### q2 — `GLOSSARY.md`:188's parenthetical

Under q1 (a) it is false; under (b) or (c) it is ambiguous. Edge case 6: any correction to today's
truth goes stale at the push.

- **(a) Delete the clause. ← recommended.** The entry's job is *"Avoid: drop reason, singular"*; the
  column's fate is a justification the guidance does not need. Deleting it cannot go stale. Cost: a
  reader loses the history of why the singular term lingers — which is the commit's job, per
  `SPECS.md`'s no-narrative rule applied to its sibling.
- **(b) Correct it to "was dropped by `20261219000000`"**, with the migration named. True of the repo
  under q1 (a) and stable across the push. Cost: a vocabulary entry now cites a migration filename.
- **(c) State both states explicitly** — dropped in the repo, present on the remote until the push.
  Most informative today. Cost: guaranteed to go stale, and it imports the deployment question into a
  glossary, which q1 (a) exists to keep out.

### q3 — `build_plan.md`:137's *"three pending files"*

§2.5: wrong by 2×, and `CHECKS.md` has it right *because* it dated its reading.

- **(a) Write no number — point at `CHECKS.md` and at the command. ← recommended.** `prd/36`'s
  remedy, already applied in this repo to a count and a list for exactly this reason, and the one
  option that cannot go stale (edge case 1). Cost: a session loses the at-a-glance size of the push.
- **(b) Correct it to six, with the reading date.** Plan 91's rule, honestly applied. Cost: it is a
  figure about a mutable external state, which is worse than a figure about a file — it changes
  without anyone touching this repo at all.
- **(c) Correct it and add the command beside it.** Both. Cost: the number is still there to rot.

### q4 — Where does the deploy-order rule live, and does it recommend an order?

Constraint 4 couples the destination to q1. Edge case 3 says a flat rule is wrong for a destructive
migration.

- **(a) `docs/setup.md`, as a short ordered section, with edge case 3's carve-out stated. ← recommended.**
  That file already declares itself the thing to read before a deploy and currently says nothing about
  order, which is the gap. Cost: `CLAUDE.md` warns `docs/setup.md` is *"the one a session is most
  likely to skip and most likely to need"*, so a rule there may not be read.
- **(b) `CLAUDE.md`, beside the guardrails**, on the same reasoning that keeps guardrail #1 there —
  it must bind a session that never opens `docs/setup.md`. Cost: length, per constraint 7; and this
  is an operational rule, not a compliance one.
- **(c) Both — one line in `CLAUDE.md` pointing at the section in `docs/setup.md`.** The pattern the
  repo already uses for `docs/research/` and `docs/agents/`. Cost: two places, and the pointer is the
  thing that rots.

### q5 — Does a mechanism hold any of this, or only the prose?

⚠️ **RESTATED 2026-12-27, after the sign-off and after steps 1 and 2 landed: q5 (a) is TWO arms, not
one, and the third is declined in terms.** As signed off, this question counted the rules **its own
answer mentioned** rather than the rules **the plan writes**, and that is the defect. The plan writes
three: the deploy-order rule into `docs/setup.md` (q4 (a)), the repo-vs-deployed subject rule into
`CLAUDE.md` (q1 (a)), and the write-no-number rule into `build_plan.md` (q3 (a)). Constraint 4 and
`CLAUDE.md`'s Conventions route the first to `__tests__/setupPointers.test.ts` and **the other two to
`__tests__/specsPointers.test.ts`**. **Step 3 builds the first two and declines the third.** The
general form, for the next PRD that asks this question: **count the rules a plan writes, not the
rules its test question mentions.**

**The two that are built:**

1. **`setupPointers`** — the deploy-order rule is stated in `docs/setup.md`: the order, and edge case
   3's destructive-migration carve-out with it. The carve-out is the half a session would drop.
2. **`specsPointers`** — `CLAUDE.md`'s document-split section states the repo-vs-deployed rule and
   names `CHECKS.md` as where a deployed fact goes. **Anchored to the "Four rules about this split"
   paragraph** so a quotation elsewhere in the tree cannot satisfy it (plan 95's sentinel, and plan
   96 arm 11's shape), non-vacuity as a dated floor, and proved by mutation.

**The third is declined on a MECHANICAL ground, not on cost.** An arm over `build_plan.md`'s count
cannot distinguish a **live** count from a **quoted** or a **dated historical** one — and that
distinction is the whole of the rule, since plan 91 expressly permits a figure carrying its reading
date. The file holds **four** count sites as of 2026-12-27 and **all four are legitimate**: two
quotations of the retired *"three pending files"* (the check-grouping bullet, and round sixty-one's
register entry) and two dated readings (*"six were pending"* beside the rule itself, and *"six
migrations unapplied"* in plan 99's own heading). A negative arm fires on every one of them.
Narrowing it to an *undated, unquoted* count needs a quotation exemption plus a proximity test for a
date, and the exemption it would most need is one for **the rule's own announcement** — the carve-out
plans 93 and 94 both refused, on the ground that one carved for a rule's own announcement is the
first crack in it.

⚠️ **The same finding forced a wording fix to the rule itself, which is step 3's other half.** *"No
count of the pending migrations is written **here**"* read **file-wide**, under which `build_plan.md`
broke its own rule twice over. **"Here" is narrowed to the check-grouping bullet**, which leaves a
dated reading legal elsewhere — exactly what plan 91 permits and what `CHECKS.md`:1388 did right.
**A rule nothing can hold is still worth writing; a rule the file itself breaks is not.**

Edge case 2 bounds all of this hard: **no test can see production.** Both arms hold that a rule is
*written*, never that it is *followed*, and they say so.

**The options as signed off, kept for the record:**

- **(a) One arm asserting the deploy-order rule is stated where q4 put it, floor-shaped and
  mutation-proved. ← recommended.** Honest about the limit: it holds that the rule is *written*, not
  that it is *followed*. Cost: that is a weak guarantee, and the repo has learned to distrust arms
  that hold a link rather than a truth (`prd/98` q2 accepted the same limitation knowingly).
- **(b) No mechanism; the rule is written and not re-verified.** `CLAUDE.md`'s rule for a
  documentation fact no test can hold. Cost: criterion 4 then rests entirely on the Standing-lessons
  entry, and that is the move that failed twice.
- **(c) A `hooks/` pre-push reminder.** Advisory, fires at the moment of risk. Cost: this repo has one
  hook doing two things, nothing currently hooks push, and advisory output is what a session learns to
  ignore — the same objection `prd/98` q3 (c) carried.

⚠️ **ANSWERED (a) AND THEN AMENDED, 2026-12-27, in the non-code sitting after the one that built
steps 1 and 2 — because (a) as written named ONE arm and the plan as signed off wrote THREE rules.**
q5 asked only about q4's deploy-order rule, in `docs/setup.md`, which constraint 4 routes to
`__tests__/setupPointers.test.ts`. But q1 (a) put a subject rule into `CLAUDE.md`:159 and q3 (a) put a
write-no-number clause into `build_plan.md`:142, and **the same constraint routes both of those to
`__tests__/specsPointers.test.ts`** — so the signed answer under-counted its own consequence. The
sitting that found it recorded it rather than building three arms on its own authority, since the PRD
wins on what a step *is* and a change to q5 belongs here.

**The amendment, chosen by the user: TWO arms, the two POSITIVE rules.** One in
`__tests__/setupPointers.test.ts` for the deploy-order rule; one in `__tests__/specsPointers.test.ts`
for `CLAUDE.md`:159's subject rule. Both are affirmative statements, so both can be floor-shaped,
anchored against satisfaction by a quotation, and mutation-proved.

**`build_plan.md`:142's clause is deliberately LEFT UNHELD, and the reason is the shape of the
assertion rather than its worth.** It is a claim about the *absence* of a number from one prose block
— which goes red on the next legitimate dated figure written anywhere near it, and is then "fixed" by
editing the test. That is edge case 1's hazard and `prd/94` q6 (b)'s declined byte ceiling in a third
form. **Criterion 4 is satisfied for it by this paragraph**, which is the recorded decline the
criterion asks for, not by silence.

### q6 — One Standing-lessons entry, and what is it about?

- **(a) The inference, not the data: a round's pitch wrong in both directions in one sitting, and the
  two commands that settled each. ← recommended.** §2.6. It extends the instrument lesson rather than
  restating it — plan 98's entry is about *choosing* an exact instrument, and this one is about an
  exact instrument still supporting a wrong inference. Cost: a seventh consecutive entry about a
  round's own framing; the register is accumulating a genre.
- **(b) The consistently-behind-is-an-accident lesson** — two halves whose safety comes from both
  being stale. Cost: it is really a project fact, not a working lesson, and §1 already carries it.
- **(c) Both.** Cost: the register grows by two for one sitting.

### q7 — Check letter?

**None under any answer to any question.** The subject is documents and at most one test arm;
constraint 3 bars a document-subject check as a class; **and the one thing here that would merit a
check — a push or a deploy — is explicitly out of scope under §4 and stays the user's to run.** If
the user later pushes, the checks that ride on it are `AX`, `BB` and `AM`'s re-run, which already
exist and already belong to their own plans.

**`CK` is untouched and stays next.** Re-read in the working tree before this claim: the letter line
said `CK`, and `CHECKS.md`'s own trail agreed. A concurrent session committed `9392726` and `63a5a31`
during this sitting — plan 96 step 2 and its close — so the line was re-read after those landed, per
the two-read rule.

---

## 8. Implementation plan

**Step 0 — q1, asked alone.** All four options including (d). No code, no files.

**Step 1 — the deploy-order rule**, in the file q4 names, with edge case 3's destructive-migration
carve-out stated rather than implied. Ends by reading the rule back against
`mal-oauth-callback/index.ts`:225 and `20261219000000`'s header — the two cases it has to be right
about — **by a person, not by a regex** (`prd/98` step 1's gate, which caught a false sentence on its
first use).

**Step 2 — `GLOSSARY.md`:188 (q2) and `build_plan.md`:137 (q3).** One edit each. `build_plan.md` is
shared: re-read on disk immediately before writing and `git diff` it before committing.

**Step 3 — q5's TWO arms, as amended 2026-12-27.** Not one: q5's amendment above. **(i)
`__tests__/setupPointers.test.ts`** — the deploy-order rule is stated in `docs/setup.md`, including
edge case 3's destructive-migration carve-out, which is the half a session would drop first. **(ii)
`__tests__/specsPointers.test.ts`** — `CLAUDE.md` states which backend a document describes. Each one
floor-shaped, anchored so a quotation of the rule elsewhere cannot satisfy it (plan 95's sentinel),
and proved by mutation with every mutation and every survivor recorded. **`build_plan.md`:142's clause
gets no arm and its decline is already written**, in q5 rather than deferred to step 4's entry. Ends
with `npx jest`.

**Step 4 — the Standing-lessons entry (q6) and the bookkeeping.** Compress plan 99 to its heading,
return or advance the letter line, and update the State-of-play block and "One PRD per sitting" in
the same commit (the 2026-12-15 rule).

---

## 9. What this PRD does not know

- **Whether the remote schema actually matches its applied migrations.** §2.1's limitation. A
  migration recorded as applied could still have failed partway; `cron.schedule` and `create policy`
  are not idempotent and `build_plan.md` warns about exactly that. Unknowable without SQL.
- **Whether any of the 11 functions' undeployed changes would break on today's schema**, beyond
  `mal-oauth-callback`, which was checked by hand. The other ten were not individually adjudicated
  against the six pending migrations — **and a round that prices a deploy must do that work, which
  this plan scopes out.**
- **Whether the user intends to push at all.** Declined once, on 2026-12-02. If the answer is "not
  for now", q3 (a) becomes clearly right and q1 (a) becomes more valuable, not less.
- **How the functions were deployed.** `updated_at` is a control-plane timestamp; nothing proves the
  deployed bytes came from a commit, so "own source changed since deploy" is a statement about dates,
  not about content. `ezbr_sha256` is in the `functions list` output and is not compared to anything
  here, because nothing in this repo can compute the same digest.
- **Whether `_shared` staleness matters for any specific function** — edge case 5.
