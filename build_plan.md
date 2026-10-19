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

## Current state, 2026-10-19

**What a session told "continue" should build: `prd/5-reconcile-at-scale.md`'s step 5** — retire
the destructive re-import: delete `replaceAllSeries` and the `replace_library` RPC, which nothing
has called since step 3, and confirm no path in the app can delete a library. Its steps 0–4 landed
(2026-10-17, then four on 2026-10-19). Build that one step, end with the check it names, and stop.

**Know before starting it:** dropping `replace_library` is a `drop function` migration, so this
step needs a live `supabase db push` — which only the user can run from here. The client-side half
(deleting `replaceAllSeries`) stands on its own and can land first, same as step 2 split its
migration from its mapping. Do **not** leave the client selecting something the remote no longer
has, which is the inverse of the mistake step 2 made in the other direction.

**Asked and answered 2026-10-19: finish plan 7 step 5 before writing any of the new PRDs.** Step 5
of `prd/5-reconcile-at-scale.md` is all that is left of it. **Once it lands, the next thing to
write is the PRD for plans 10, 12, 14 and 16**, which are one season picker, one "mark all" and one
drop dialog between them (see item 5 of the scheduled order) — note that plan 14's bulk write now
**exists**: step 4 built `markAllEntriesWatched` and `entriesToMarkWatched` for exactly that
reason, so those plans are a picker calling it, not a fourth hand-built copy.

**`20261019000000_reconcile_reviewed_at.sql` is pushed** (2026-10-19) and `npx supabase migration
list` shows all sixteen applied with no drift, so the live project is back in step with the code.
It mattered more than most: step 2 added `reconcile_reviewed_at` to `SERIES_COLUMNS`, so between
that commit and this push every library read asked Postgres for a column it did not have. **A
migration that adds a column the client immediately selects is one deploy, not two** — worth
remembering the next time a column lands.

**`prd/6-draw-the-rollup.md` is finished** — all five of its §8 steps landed 2026-10-18, so the
rollup is drawn on the Library's two registers, the Series Detail counter and the public share
page, and the share page no longer sums the two halves. Nothing in it is left to write; see its
section below for what its checks still owe and for the deletion it is now due.

Both PRDs were signed off 2026-10-18 — every one of their ten open questions answered as
recommended, each recorded in that PRD's own §7 — so for the first time since plan 4 closed there
is code to write that needs nothing from the user first. `prd/5-reconcile-at-scale.md` §8 holds the
remaining ordered step list — one entry long now.

Not buildable yet: plan 2, which is unscheduled, and plan 3, which is scheduled **last** as of
2026-10-19 and needs a PRD before any of it is touched. The nine fixes asked for that day
(plans 10-18) sit between plan 7 and plan 3; five of them need no PRD and are buildable the moment
plan 7's step 5's own last step is done. Everything else left in this file is a check waiting on the user.

**How to find the next blocked-but-not-really step: read the PRD, not just this file.** This
section claimed on 2026-10-17 that plan 7 step 5 was blocked outright by its five open questions,
and `prd/5-reconcile-at-scale.md` says of its own step 0 that it "lands whatever §7 decides". The
PRD wins, per `CLAUDE.md`, so step 0 was buildable all along and this file was simply wrong; it
landed the same day. **When this file says a step is blocked, check whether its PRD blocks all of it
or only the part that depends on the open question.**

**Eleven checks remain as of 2026-10-19**, the newest being plan 7 step 5's step 4 (the review
surface) — see its bullet below.

**The web register was checked 2026-10-18, and what is left is the phone one.** Cleared that day,
on web: plan 7 steps 1 and 4, plan 7 step 5's step 0, plan 5's onboarding column, all three of
plan 9's steps, plan 11's (it completes — see the monthly-sync paragraph below), plan 7 step 2's
step 2 (its two-track and skipped cases; see its bullet), and the two fixes that session produced. **Ten checks remain**, and three of them need the Android emulator:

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
  list is the usual second register. See its section for what failure looks like.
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

**The live project is in step with the code, and nothing is owed on it.**
`20261015010000_shared_libraries.sql` was pushed 2026-10-15 and `npx supabase migration list` shows
every migration applied with no drift. `delete-account` was deployed the same day (`--use-api`,
version 3), which cleared the one deploy that had been outstanding and picked up both
`recommendation_lists` and `shared_libraries` in its sweep.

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
2. **Plan 7** — execute what the design critique found. **This is where the buildable work is**:
   steps 2 and 5 were both signed off 2026-10-18 and their PRDs (`prd/6-draw-the-rollup.md`,
   `prd/5-reconcile-at-scale.md`) hold the ordered steps — **step 2 is finished (all five of its
   PRD steps landed 2026-10-18) and step 5's step 5, retiring the destructive re-import, is the
   last thing left to write in the whole plan**. Steps 1 and 4 landed 2026-10-15, step 3 on
   2026-10-17, step 5's step 0 the same day and its steps 1, 2, 3 and 4 on 2026-10-19; step 1 is
   checked, and 4 and 5's step 0 are checked on web with the phone register still owed. Read its section before any UI work anyway — it carries a map of every dialog and
   transient state the critique could not see.
3. **Plan 9** — make "For you" fast. **All three steps built and checked 2026-10-18**, nothing left
   to write, and its migration is applied. Changed nothing about what the list contains. Plan 3
   would multiply its gains rather than replace them.
4. **Plan 4** — the public share link. **Done and checked 2026-10-16.**
5. **Plans 10-18 — the fixes asked for 2026-10-19.** Nine of them, all on screens that already
   exist. **Scheduled before plan 3 on the user's instruction, 2026-10-19**: they are small, they
   are what the app is wrong about today, and not one of them is made easier by a faster region.
   Four need a PRD first (10, 12, 14, 16) and five do not (11, 13, 15, 17, 18), so the five can
   land while the PRDs are being written. Two groupings are not optional: **plans 11 and 17 are
   the same control**, and **plans 10, 12, 14 and 16 are one season picker, one "mark all" and one
   drop dialog between them**, with plan 15 a requirement on that picker rather than separate
   work. Build each group in one pass, or the screens end up disagreeing with each other.
6. **Plan 3** — move the Supabase project to a closer region. **Last, by the same instruction.**
   It is the largest change left and the only one that moves where the data lives. It multiplies
   plan 9's gains rather than replacing them and nothing above waits on it, so it loses nothing by
   going last. Needs a PRD before any of it is touched.

**Unscheduled:** plan 2 alone.

**The order was changed 2026-10-19 on the user's instruction**: the nine fixes asked for that day
(plans 10-18) go before plan 3's region move, which is now last. The numbered list above is the
order; the plan numbers are only the order they were written down in.

**Do not take "the first step not marked done" by file order** — this list is the order, not the
file, and the buildable work is **inside a PRD's §8**, not behind a `###` heading here. Plan 7
step 2 and step 5 are both signed off and part-built; the next step of each is named in its section
above. Every other `###` heading left in this file is unscheduled (plan 2's two) or waiting on a
PRD or a check.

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
- **`src/theme/colors.ts`'s `shadows` use the deprecated `shadow*` style props.** react-native-web
  warns on every web dev run ("shadow* style props are deprecated. Use boxShadow"). Nothing is
  broken — the shadows render — but it is not a find-and-replace either: `shadow*` is still the
  correct API for native iOS, while `boxShadow` is the web/new-architecture one, so a fix needs
  platform handling rather than a swap. Its own small piece of work.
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

# Plan 3 — Move the Supabase project to a closer region · **scheduled last, after the 2026-10-19 fixes; needs a PRD**

Asked for 2026-10-11: loading is slow, and the suspicion is that the Postgres region is far away.

**The measurement that says it is.** Five REST round trips to the current project, from this dev
machine:

```
connect 0.008-0.028s   tls 0.019-0.040s   total 0.372-0.412s
```

TCP connect and the TLS handshake both finish inside ~40ms, because those terminate at a CDN edge
that is already nearby. The remaining **~350ms is the edge → region → edge leg**, and it is paid on
every single request. That is the whole of the problem in one number, and it is worth stating what
makes it expensive here specifically: since the Phase 12 cutover there is no local database and no
offline support, so every screen read, every optimistic write's commit, and every MAL call (they
all go through Edge Functions, which run in that same region) is one of these round trips. A screen
doing three sequential ones spends a second before it can draw.

**Why this needs a PRD rather than just doing it.** A region is fixed at project creation, so this
is a migration to a new project, not a setting — *verify that against Supabase's current docs
first, as it may have changed, and the answer decides whether there is any work here at all.*
Assuming it holds, the new project means a new URL and anon key, and the following all have to move
or be redone, each of which can silently half-work:

- `supabase/migrations/` re-pushed, including `20260812000000_direct_postgres.sql` — which the
  "still owed" list above says may never have been pushed to the current project either, so settle
  that first or the two projects differ in ways nothing will tell you about.
- Edge Function secrets re-set: `MAL_CLIENT_ID`, `SITE_URL`, `CRON_SECRET`.
- **The MAL OAuth redirect URI changes**, because it is the `mal-oauth-callback` function's own URL
  (Feature specs §1). It must be re-registered on MAL's side, and until it is, every sign-in path
  breaks — this is the step with the largest blast radius and the one to sequence last.
- "Allow anonymous sign-ins" re-enabled (dashboard-only, no migration can do it).
- The `pg_cron` schedules re-created: the monthly sync and the daily `api_cache` prune.
- Data: `series` / `series_entries` / `user_library_meta` dumped and restored. `mal_accounts` is
  better left behind and re-linked by hand — copying live MAL refresh tokens between projects is
  the one piece of this that handles a real secret, and a re-link costs one OAuth round trip.
  `api_cache` needs nothing: it is shared, disposable, and measured empty on 2026-10-11 anyway.
- `.env` and the Render static site's environment both updated.

**Open question for the PRD:** whether a closer region is actually available for the plan the
project is on, and which one genuinely wins — pick it by measuring, not by looking at a map.
A throwaway project in each candidate region, timed with the same five-sample curl above, settles
it before anything is migrated.

**Check:** re-run that curl against the new project. `total` should fall toward the connect+TLS
floor — call it under ~120ms rather than ~390ms. Then open the app cold and confirm the Library
draws noticeably faster. Failure looks like an unchanged `total` (the new region is no closer), or
any sign-in path broken (the MAL redirect URI was not re-registered).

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

# Plan 7 — What the design critique found · **scheduled 2026-10-14, after plan 5**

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
- **`userInterfaceStyle: "light"` was not deliberate.** Step 3 turns it off.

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

**Ordering note — satisfied 2026-10-15.** Step 1 edits the same entry-row block that plan 5's
nested-`<button>` restructure rewrote (`app/series/[id].tsx` around :408–:412), and plan 5 has
landed, so step 1 is now the two-line change inside a structure that is already correct. Nothing
blocks it.

### Step 1 — Make the movie half of the rollup tell the truth · **done 2026-10-15, checked 2026-10-18**
All three defects fixed. The one decision worth carrying: `seasonProgress` became `entryProgress`
(both halves), and the counter is now worded by a **shared** `progressPhrase` in `statusLabel.ts`
that the status pill is also built from — so the counter and the pill cannot word the same counts
differently, which was the whole defect. They still differ in the seasons *number* on a show with a
gap in it (pill = consecutive run from season 1, counter = plain total); that is deliberate, is
commented in both places, and `__tests__/entryProgress.test.ts` pins it. The movie row's subtitle is
now just `Movie 1` — there is no runtime or release year on a `SeriesEntry` to put there instead.

**Check:** open a series with both seasons and films (Demon Slayer) and confirm the Detail counter
and the status pill agree, and that no row claims a movie doesn't count. Then open a standalone
movie and confirm it shows `0/1 movies` rather than nothing. Failure: the two numbers still
disagree, or the standalone movie's list still has no header.

### Step 2 — Draw the rollup · **done 2026-10-18 — all five PRD steps built; step 2 checked on web, the rest outstanding**
`prd/6-draw-the-rollup.md` holds it, and **all five of its §8 steps are built as of 2026-10-18**.
Nothing is left to write; what the PRD is still open for is its checks (above). **It is due for
deletion once they clear** (`CLAUDE.md`: a PRD is deleted when its last step lands) — but note
first that five source comments cite it by path (`src/domain/progressMeter.ts`,
`src/components/ProgressMeter.tsx`, `src/theme/colors.ts`, and the two it names in
`__tests__/`), so deleting it should either re-point those at `DESIGN.md` — which now carries the
Meter's rules, precisely so the reasoning outlives the PRD — or accept that they point into git
history. All five open questions were
answered 2026-10-18, each as recommended and each recorded in its §7: `skipped` is added as a
subset of `watched` so no existing label moves; the wide-web grid card gets a meter; skipped is
**dimmed, not hatched**, which keeps `react-native-svg` out of the project; the public page draws
the same distinction; and manual-status rows get a meter whenever they have entries, with "only
when something is resolved" noted as the cheap retreat if the empty plan-to-watch tracks read as
noise on screen.

**Step 5 put the Meter into `DESIGN.md`**, which forced one decision into the open: `meterTrack`
`#DCD2C2` is a **fourth** warm neutral, and that file's own Don't rule says not to mint one without
checking the existing three. Raised rather than slipped past, and the user chose to keep it and
record it — the reasoning is now under "Track Sand" in DESIGN.md's Neutral section, with the
alternative (reuse Pale Sand, lose ~12% of the fill/track contrast) named there too. DESIGN.md also
gained a "Progress — two forms" section and a Don't against any future surface summing the two
halves.

**Step 4 left the orphaned styles in place on purpose** — `track` and `fill` in `app/s/[slug].tsx`
are now referenced by nothing, and deleting them is step 5's first line, so the two steps stay
independently revertible.

**Step 3 added one thing worth knowing: the lens the chips remember is not the lens that
applies.** `countScope` persists after the user leaves the Watched X/Y tab, where its chip row is
the only way to see or change it, so the Library now derives an `effectiveScope` — the stored
choice on that tab, `ALL` everywhere else — and feeds *both* the status re-derivation and every
row's meter from it. Passing the raw `countScope` would have drawn one-track meters beside
two-count labels on every other tab. `scopedProgressHalves` (`src/domain/progressMeter.ts`) is the
narrowing itself, and step 4 reuses it on the share page, which hand-rolls the same blanking today.

**Step 2 landed with two choices steps 3-5 inherit.** The light appearance cannot clear 3:1 between a
mid-tone status hue and any track value — the ceiling is 2.65:1, against a white track — so the
seen/skipped boundary is bought with a 1px channel of track colour between the two slices rather
than with contrast; dark clears 3:1 comfortably, and all of that arithmetic is now in
`__tests__/themeContrast.test.ts`. And **the meter carries no per-half labels**: the PRD's §3 sketch
showed "SEASONS"/"MOVIES" down the left, but a word per track would eat the width a ~110px grid
card does not have, so the tracks are ordered seasons-then-movies to match the phrase above them
and nothing else. Both are cheap to revisit; neither is load-bearing for step 3.

**Its step 1's own check was impossible as written, and the correction is recorded in that PRD's
§7 q1** — worth reading before writing a check of the form "these tests pass unedited". Jest's
`toEqual` fails on an extra *defined* property, so adding `skipped` to a returned half necessarily
edits every structural assertion over it (six, across two files); what criterion 7 really asks is
that no existing figure moves, which is a property of the diff rather than of the test run. The
step shipped with `progressPhrase`/`statusLabel` narrowed to a `CountedHalf` (`{ watched, total }`)
so the wording code cannot read `skipped` at all.

The finding that reframed the step, and the two questions the code answered rather than the user:

**The rollup is already drawn in exactly one place — the public share page — and that is the one
place it is drawn wrong.** `app/s/[slug].tsx:541-543` sums both halves into a single fraction, the
exact collapse the dual count exists to prevent: 5/5 seasons and 0/3 films draws a 62%-full bar.
The owner's own Library gets no bar at all. So the step is "one correct meter in both places,
replacing a wrong one", not "add a meter".

Of the three questions this file listed: **Discover tiles and recommendation cards are settled by
the code** — both show *untracked* shows, which have no status and never call `statusLabel`, so
there is nothing to draw and nothing to decide. **The dot stays beside the meter**, because four of
the six status kinds carry no counts at all and a row that replaced the dot would leave every
manual-status row blank. **A 0/0 half draws nothing**, matching `progressPhrase`, which already
drops an empty half.

The PRD also records two deliberate exclusions — the reconcile group header (PRD 5 may delete that screen) and the Detail
hero pill (a meter on a gradient banner re-opens step 3's `heroGradientStart` hazard).

### Step 3 — Turn native dark mode on · **built 2026-10-17, check outstanding**
Signed off and built. **Its stated premise was half wrong, and the correction is the finding.**
`app.json`'s `"userInterfaceStyle": "light"` was said to pin `useColorScheme()` on both platforms,
making the whole dark palette unreachable on a phone. It does not, on Android: Expo's docs say the
key *"Requires `expo-system-ui` be installed in your project to work on Android"* and that
*"Otherwise, the `userInterfaceStyle` property is ignored"* — and `expo-system-ui` is not in
`package.json`. The generated `android/` project meanwhile uses `Theme.AppCompat.DayNight.NoActionBar`
with `uiMode` already in `MainActivity`'s `configChanges`, which is exactly the setup those docs
prescribe for `useColorScheme()` to report changes. **So Android has followed the system appearance
all along, and the 2.54:1 white-on-pale-blue was a live bug for any Android user with dark mode on,
not unreachable code.** Only iOS was genuinely pinned, and that cannot be verified from this
machine (no Mac — see "What this is"). The app.json value is now `"automatic"`, which is what
Android already did and what unpins iOS.

What shipped, and the one thing that was *not* a find-and-replace:
- **`onPrimary` is a palette token now** (`colors.ts` + a `darkColors` override), read by
  `theme.ts` instead of a hardcoded `'#FFFFFF'`. Light stays white on Control Blue (5.30:1); dark
  goes to the warm near-black `#17130F` on `#7BA6D6` (7.28:1) where white computed 2.54:1.
- **`heroGradientStart` is a new token, pinned in both palettes.** The three hero banners passed
  `[colors.primary, colors.heroGradientEnd]`, and `primary` lightens in dark — so switching
  appearances would have dragged the gradient's first half to `#7BA6D6` and put the white hero
  title, back arrow and status pill at that same 2.54:1, in the most prominent surface in the app.
  The step's own description missed this; it listed `heroGradientEnd` as appearance-invariant and
  never asked what the *start* was. Pinned by simply never overriding it in `darkColors`.
- **Only 4 of the 33 white/black literals actually needed converting** — the labels on a
  `colors.primary` fill (the NEW badge, the Catch-up kind tabs, both status-chip variants).
  Classified rather than swapped, and the arithmetic for each decision is now in
  `__tests__/themeContrast.test.ts`: white on `primaryDark` is correct in *both* appearances
  (12.5:1 in dark), the hero literals became invariant via the token above, `SquareCheckbox`'s tick
  sits on a status hue that by design does not move, and **both `StatusBar style="light"` are
  correct as-is** — they sit on the blue hero banner, not the page, so light content is right in
  either appearance. A blind replace would have put dark text on a blue gradient.
- `app/_layout.tsx`'s `PaperIcon` fallback was `'#000000'`, i.e. invisible on dark's surface; it
  reads `textPrimary` now.

**12 new tests** assert the palette's contrast obligations as arithmetic, with every figure derived
from the hexes by hand — including the 2.54:1 regression itself, so the old pairing can never ship
again. Two of those hand figures were wrong on first write and were corrected against an
independent recomputation, not against the helper under test.

**What this step deliberately did not do:** install `expo-system-ui`. Nothing needs it — the
desired behaviour is "follow the system", which Android does natively. **The trap it leaves:** a
future `"light"` or `"dark"` in `app.json` will be silently ignored on Android. Worth the package
only if forcing an appearance ever becomes a requirement.

**Check:** on the Android emulator, `adb shell cmd uimode night yes`, then reload Metro — **no
rebuild needed**, since the app.json key is ignored on Android and everything else is JS. Walk
Library → Series Detail (the hero is the one to look hardest at) → Discover → For you, then
`adb shell cmd uimode night no` and walk it again. Failure: white-on-pale-blue text on any filled
chip, badge or button; a washed-out light hero banner with unreadable white text on it; a
light-mode card stranded on a dark page; or a status dot that changes hue between appearances
(status colours are appearance-invariant by design, and a test now holds them to it).

### Step 4 — The empty Library's dead end, and the guest wipe · **done 2026-10-15; web checked 2026-10-18, phone register outstanding**
Both P1s fixed. Three things worth carrying:
- `LibraryEmptyState` in `app/(tabs)/index.tsx` is one component serving both registers and both
  cases, because they are different kinds of thing: an empty library is a dead end and gets the
  onboarding card, a filtered-empty one is not (the shows are there, a chip is hiding them) and
  gets only `Clear filters`. That button resets all three hiders — status chip, search box *and*
  the Watched X/Y count lens — since the empty state cannot tell which is to blame.
- **"Import from MyAnimeList" showing only when `malLinked === false` is not backwards**, and the
  comment in the file says so: once MAL *is* linked the import gate above this screen has already
  run, so there is no list left to offer. The button goes to Account, because linking comes first,
  and the `useFocusEffect` re-read plus the gate carry it to reconcile from there.
- The delete dialog now names the count, and is deliberately silent about it while the library read
  is in flight or failed rather than falling back to zero. The login screen's guest note stays one
  line rather than a dialog — continuing as a guest is the safe, reversible choice at the moment it
  is made, and it should stay one tap.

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

### Step 5 — Reconcile at real scale · **PRD signed off 2026-10-18; step 0 done 2026-10-17 (web checked 2026-10-18, phone register outstanding), steps 1-4 done 2026-10-19**
`prd/5-reconcile-at-scale.md` holds it, and its §8 is the step order — steps 0–4 landed, so what is
left is its step 5 (retire the destructive re-import). Step 1 put the queue predicate in
`src/domain/reconcileQueue.ts`: `WATCHED_PARTIAL`, never reviewed, more than one entry, ordered
most-entries-first. Step 2 gave it the column it reads — `series.reconcile_reviewed_at`, on
`Series` as `reconcileReviewedAtEpochMillis`. Its migration is **pushed and
verified** (2026-10-19); only the "does the Library still load" half of its check is outstanding.
Step 3 stopped the import gating and put the count on the Library, and step 4 built the screen that
drains it, so the feature is now whole and its last step is a deletion. All five open questions were answered
2026-10-18, each as recommended and each recorded in its §7. **The lead answer is B:** reconcile
stops being an onboarding gate and becomes a persisted, resumable queue over the real library —
import saves what MAL says immediately and lands the user on a working Library, with a banner
("48 shows look unfinished") as the only entry point, first run and every run after. The queue is
already computable (a show needing attention is just a `WATCHED_PARTIAL` series).

**The one data-model change is approved as specified:** `series.reconcile_reviewed_at timestamptz
null`, a nullable timestamp rather than a boolean so "when did I last confirm this" stays
answerable, with `service_role` granted alongside `authenticated` — the gap that silently broke
`mal-monthly-sync` for three phases. **The destructive full-replace re-import is removed outright**,
leaving additive sync as the only way to pull new shows from MAL, which is what makes "correcting a
mark never destroys a won't-watch mark, manual status or like" true by construction. A
monthly-sync-added season does **not** re-queue a dismissed show — `new_season_available` already
says that, and the counter must not rise on its own.

`app/onboarding/reconcile.tsx` hands the user a flat, collapsed list of their entire MAL
history with one instruction and one Confirm. No search, no filter, no sort, no bulk tick, no
reviewed counter — and nothing is persisted, since the only copy of the import lives in component
state, so abandoning it loses everything and the gate re-fires. For the audience PRODUCT.md
actually names (years-old list, only season 1 ever marked) that is 250-plus expand-tick-collapse
cycles in one sitting. It is the highest-probability total task failure in the app.

**Step 0 — the two cheap defects · done 2026-10-17, check outstanding.** Entry rows read
"Season 2" / "Movie 1" (`numberEntriesByKind`, plus a new shared `entryKindLabel` that Detail and
Preview now read too, so one wording serves all three), and the whole row is the tap target
instead of the 24px box and the title string. The one decision worth carrying: `SquareCheckbox`'s
`onPress` is now optional, and its absence means "the row above owns the gesture" — the box renders
as a plain `View` with no role. That is deliberate rather than nesting one Pressable in another:
Detail's `EntryRow` carries a comment about react-native-web turning an `accessibilityRole` into a
real DOM element, and two nested checkbox roles would announce the same entry twice to a screen
reader while two nested responders risk a double toggle (a tap that visibly does nothing). Detail's
rows still pass `onPress`, because there the box is one of three independent sibling controls
rather than the row's only verb.

**Check:** reach the reconcile screen (a MAL-linked account, Account → import) and expand a show
with both seasons and films — Demon Slayer. Each row's second line should read `Season 1`,
`Season 2`, `Movie 1` rather than `TV Season`/`Movie`, numbered within its own kind. Then tap a
row anywhere other than the checkbox or the title — the padding at the right edge is the test —
and confirm it ticks, and that tapping it again unticks rather than doing nothing. Do it in both
registers. Failure: a row still reading `TV Season`, a movie numbered as if it were a season, a
tap on the row's empty space doing nothing, or a tap toggling twice and so appearing inert.

**Step 3 — import stops gating · done 2026-10-19, check outstanding.** `app/onboarding/import.tsx`
is the first-run import now: a progress bar, its own additive save, `router.replace('/')`, and no
checklist anywhere in it. `onboarding/reconcile.tsx` kept only its additive half and became
`onboarding/new-shows.tsx` — the "Check for new shows" sync, checklist intact, minus the
replace-confirm dialog that guarded an import mode it no longer has. `ReconcileBanner` puts the
count on both of the Library's registers. Two decisions worth carrying: the import's write is
`addImportedSeries`, not `replaceAllSeries`, because with no confirmation step left there is
nowhere to warn an account that already has shows in it (a guest who used Discover, then linked
MAL) — which leaves `replaceAllSeries` uncalled, as step 5's deletion; and the banner sets the
Library's own Watched X/Y filter until step 4 exists, so it is a working control from the day it
ships rather than a dead end.

**Check:** on a **fresh MAL-linked account** — or an existing one with
`initial_import_completed_at` cleared — open the app. You should see "Fetching your
MyAnimeList...", then "Reading season and movie details (n/m)..." with a moving bar, then land
straight on a **populated Library**. No checklist, no Confirm button, nothing to tick. The amber
banner should read "N shows look unfinished" with a real number; tap it and the Watched X/Y chip
should select and the list narrow to exactly those shows. Then **force-close and reopen** — it
must come back to the Library, not to the import. Separately, from the three-dot menu, "Check for
new shows" should still open its own checklist (titled "New shows on MyAnimeList") and still say
"You're up to date" when there is nothing new. Do it in both registers. Failure: a reconcile
checklist appearing at all on first run; the import re-running on relaunch; the banner showing 0
or not appearing on a library that has half-watched multi-season shows; the banner's tap doing
nothing; "Check for new shows" 404ing on a route that moved.

Of the PRD's success criteria this step reaches 1 only in part, deliberately: the 250 ticks that
used to be lost are gone, but a first run force-closed **mid-fetch** still re-fetches, since
nothing is saved until the walk finishes. The refetch is cheap (`api_cache` is warm from the first
attempt) and lands the same rows, so it costs time rather than data — but it is not "re-fetches
nothing", and a session that wants that has to make the import save incrementally.

**Step 4 — the review surface · done 2026-10-19, check outstanding.** `app/reconcile.tsx`: the
queued list with search, a per-show "Watched everything", per-entry ticks, the remaining counter
and a per-show "Looks right" dismissal. The Library's banner now pushes it instead of selecting the
Watched X/Y chip. The PRD's §8 step 4 carries the four decisions worth keeping; the two that will
be asked about elsewhere are that **plan 14's bulk write now exists** —
`markAllEntriesWatched(seriesId)`, one statement, with `entriesToMarkWatched`
(`src/domain/series.ts`, 6 new tests) owning what "all" means: seasons and movies both,
`WONT_WATCH` never — and that a settled show moves to a "Settled just now" group with its
checkboxes live rather than vanishing, which is why nothing here has a confirmation dialog. New
width token: `layout.reviewColumn` (720), since §5 rules out the onboarding column.

**Check:** with a library that has half-watched multi-season shows, tap the amber banner on the
Library. The screen should list those shows, longest first, each with its status, its meter and two
buttons. On one show press **Watched everything** — its entries should all tick, its status should
read Watched, the row should move under a "SETTLED JUST NOW" heading with a green tick, and the
counter at the top should drop by one. On a second show expand it and tick one season by tapping
the row anywhere (not just the box) — it should stay in the list, since it is still partial. On a
third press **Looks right** — it should move to the settled group reading "Looks right · Watched
X/Y", and the counter should drop again. Type a show's name in the search box and confirm the list
narrows but the counter does **not**. Then **force-close and reopen the app**, tap the banner
again: every show you settled must still be gone from the queue and the counter must still read
what it read before. Do it in both registers. Failure: the banner still only selecting a chip; a
row vanishing the moment you settle it; the counter moving when you search; a "Watched everything"
that ticks a won't-watch entry or leaves a film unticked; anything you settled being back in the
queue after the relaunch.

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

# Plan 10 — Say how far you got, at the moment you drop a show · **not scheduled, needs a PRD**

Asked for 2026-10-19: *"When I click 'dropped' maybe worth adding instantly the options of what
you watched instead of going back to the library, clicking on it and then selecting what you
watched."*

**The round trip it removes.** Adding a show from Discover or Recommendations opens
`src/components/AddSeriesDialog.tsx`, a radio list of the five `ADD_STATUS_CHOICES`. Picking
**Dropped** writes `manualStatus = 'DROPPED'` and nothing else — `applyAddChoice`
(`src/domain/addChoice.ts`) only touches entries for the `WATCHED` pseudo-choice, which ticks
season 1. So a show you dropped three seasons in records zero watched seasons, and recording them
means leaving the dialog, going to the Library, finding the show, opening Detail and ticking. Five
navigations to say something the user knew at the moment they pressed the button.

**What the ticks are worth, so the PRD can weigh the cost.** Three things, and only the third is
hypothetical:

1. **The row tells the truth.** `entryProgress` and the rollup meter read entries, not status, so
   a dropped show draws its real progress on the Library row, the Detail counter and the public
   share page. Today every dropped show draws an empty meter regardless of how far it got.
2. **Nothing starts nagging.** Manual status wins over derivation, so ticks never move the pill off
   "Dropped"; dropped shows are excluded from Catch up, and `reconcileQueue` excludes every manual
   status. The marks are inert except where they are wanted — **which also means the dialog has to
   say so**, or ticking three seasons and watching the pill stay "Dropped" reads as a bug.
3. **A signal nothing reads yet.** `DroppedProfileSource` (`src/domain/recommendations.ts`) is
   `{ genres }` — how far the user got before bailing is not an input to anything. Dropping after
   one episode and dropping after three seasons are very different verdicts, and today they are
   the same row. Whether to use that is its own question and **out of scope here**; this plan only
   makes the data exist.

**Open questions for the PRD, none of them settled:**

- **Is this Dropped-only?** The same "how far did you get" applies to `CURRENTLY_WATCHING` (where
  am I up to?) and arguably to `WATCHED_FORGOT`, while `WATCHED` already half-answers it by ticking
  season 1. A picker that appears for one status and not its neighbours needs a reason.
- **Where does it appear?** The Add dialog is the case the request names, since that is the one
  with the Library round trip. The Detail screen's own status chips (`app/series/[id].tsx`, line
  269/343) write immediately and sit directly above the entry list, so there may be nothing to fix
  there — or the same picker may belong in both for consistency.
- **What does it look like for a 12-season show in a dialog already carrying a synopsis?** The
  entry list is unbounded and `AddSeriesDialog` is already a scrolling dialog.
- **Does it block the Add?** A picker the user must dismiss to add a show is worse than the round
  trip it replaces. Likely a second step that is skippable by default.
- **Both registers**, per plan 7: the phone dialog and the wide-web one are not the same layout.

No code before the PRD is signed off — this is a new flow, not a fix (`CLAUDE.md`'s PRD rule).

---

# Plan 11 — One corner for every Detail control · **not scheduled, no PRD needed**

Asked for 2026-10-19: *"in the right top corner where there's 'trash' and 'heart', add an 'x' that
pushes you back to the library"*, then *"or back button doesn't have to be x"*.

**Decided the same day: the top-left back arrow is replaced, not duplicated.** `app/series/[id].tsx`
already draws an `arrow-left` top-left on both registers — the phone banner's `IconButton`
(line 300) and the wide-web `DetailHeroCard`'s `onBack` (line 207) — so this is a move, not an
addition: the exit joins the heart and the trash in `styles.heroActions` and the left side of the
row empties. **The icon is open** — `close`, `arrow-left` or `chevron-left`, whichever reads as
"leave this screen" beside a heart and a bin; the user explicitly declined to pin it to an x.

**Settled 2026-10-19 by the report in plan 17:** it stays a *back* control, and the fix there is
that its label must name where back actually goes. The Library is the destination only when there
is no history to pop. Build the two together — same control, same pass. The paragraph below is
kept because it is still the reasoning behind that answer.

**What the single remaining control does.** Today's
arrow is `router.back()`, which returns you to wherever you came from — Discover, Recommendations,
Catch up. The request says "pushes you back to the library", which is a different action. Since
this becomes the *only* on-screen exit, the choice is not cosmetic:

- **To the Library** does what was asked, and is the more robust of the two: a cold load straight
  into `/series/<id>` (a refreshed or shared web URL) has no history to pop, and `router.back()`
  has nothing to do there. Worth confirming that is what actually happens before leaning on it.
- **Cost:** arriving from Discover and pressing it lands you on the Library rather than back in
  the grid you were browsing. The Android hardware back and the browser's own back still return
  there, so nothing is unreachable — but it is one fewer on-screen way home.
- A hybrid (`canGoBack()` ? back : Library) is the third option and is what most apps do, at the
  price of one control meaning two things.

**Both registers**, as always — the phone banner and the wide-web hero are the same pair of
buttons in different layouts, and `heroActions` is shared, so the move has to be made twice and
checked twice.

No PRD: this is a move of an existing control on one screen, not a new flow. Keep the
`accessibilityLabel` and the hover/long-press caption the other two carry — the design critique
flagged unlabeled IconButtons here once already.

---

# Plan 12 — "Watched partially" in the Add dialog · **not scheduled, needs a PRD**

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

# Plan 13 — Split seasons from movies on the Detail screen · **not scheduled, no PRD needed**

Asked for 2026-10-19: *"make a toggle here to separate the movies and the series"* — the
"SEASONS & MOVIES" section on `app/series/[id].tsx` (line 238 on wide web, line 367 on the phone),
which lists every entry of both kinds in one `orderIndex` run.

**The vocabulary already exists; this is a third user of it, not a new idea.** `CountScope`
(`'ALL' | 'SEASONS' | 'MOVIES'`) with `deriveScopedSeriesStatus` and `scopedProgressHalves` is the
Library's count lens, and Recommendations already splits both of its tabs into Seasons/Movies
sections for the same stated reason — a long list of one kind buries a couple of the other. Reuse
the existing scope rather than inventing a second one, or the Detail screen and the Library can
disagree about what "seasons only" means.

**The counter beside the header has to move with the list.** It is `entryProgress` →
`progressPhrase` (lines 148-149), and `scopedProgressHalves` exists precisely to be used in pairs
with a narrowed view — `src/domain/progressMeter.ts` says so: whatever scope narrows the status
has to narrow the halves too, or the header counts entries the list below is not showing.

**Hide the toggle when a half is empty.** Most series have no films and a standalone movie has no
seasons — the screenshot that prompted this is 6 seasons and no movies, where a Seasons/Movies
toggle offers one real choice and one empty screen. `progressPhrase` and `meterTracks` both
already drop an empty half; this should match them rather than render a dead control.

**Seasons + movies is the default**, decided 2026-10-19 with the request: the toggle opens on
everything and narrows only when asked, which is `CountScope`'s `ALL` and what the Library's lens
already defaults to. A screen that opens pre-filtered hides entries the user never asked to hide.

**The one open choice: a toggle, or two headed sub-sections?** The request says toggle, and that
matches Recommendations' `SegmentedButtons`. But Detail is a short screen with no pagination, and
two sub-headers ("Seasons", then "Movies") show everything at once with no state to hold and
nothing hidden — which is what Recommendations does *inside* each of its tabs. A toggle is the
better answer if the entry list can be long; sub-sections if it cannot. Worth a minute on a real
multi-film series before picking.

Both registers, as always — the wide-web section and the phone one are separate blocks in this
file. No PRD: it is a view over entries already on screen, with no data-model or write-path
change.

---

# Plan 14 — "Mark all" · **not scheduled, needs a PRD**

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

# Plan 15 — The row is the tap target, everywhere it isn't yet · **not scheduled, no PRD needed**

Asked for 2026-10-19: *"when you're able to check the box by clicking on the row of it instead of
only on the actual box"*, on a show in the library and in the Add flow.

**Reconcile already has this** — `prd/5-reconcile-at-scale.md` step 0, landed 2026-10-17 in
`c81c15e`. The request is to finish the job on the other screens. But the Detail screen is not the
same situation, and copying the reconcile fix across will not work:

**On Detail the row body is already a press target, and it is taken.** `app/series/[id].tsx`
line 503: the text block is a `Pressable` that opens the entry's cover-and-summary popup, decided
2026-10-14 and reasoned in the comment above it. So this is a **reassignment**, not an addition —
if the row toggles watched, the info popup needs a new home (its own icon, a long-press), and that
is the actual decision to make.

**And the whole row cannot simply become one button on web.** The same comment records why: the
row is three sibling controls rather than a `Pressable` wrapping them, because react-native-web
turns `accessibilityRole="button"` into a real `<button>`, the skip control inside it is a Paper
`IconButton` that renders another, and HTML forbids a button inside a button — the nested version
logged a `validateDOMNesting` error on every Detail screen. Reconcile's row had no such child; this
one does. Whatever shape the fix takes has to keep the skip button out of the tappable region, or
move it.

**The Add flow half is not separate work.** `AddSeriesDialog` has no entry rows today — it is a
radio list of statuses. The rows arrive with plans 10 and 12, so "the row is the target" is a
requirement *on that picker*, to be built in rather than retrofitted.

Both registers. No PRD: this is one screen's touch targets, not a new flow — but the info-popup
reassignment above should be agreed before anyone writes it.

---

# Plan 16 — Why a show was dropped, and how far in · **not scheduled, needs a PRD; reviewed 2026-10-19**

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
about.** `DROPPED_GENRE_WEIGHT = 1.0` (`src/domain/recommendations.ts`) is flat: every drop
counts the same, and `DroppedProfileSource` is `{ genres }`. The Black Clover example is exactly
the case that breaks — 60 episodes is strong evidence *for* the genre and a verdict against the
show, and today only the verdict registers, as a full -1.0 against Shounen and Action. That
constant's own comment warns about a "Shounen wipe-out" and says treat 1.0 as a ceiling.
**Scaling the penalty by how little was watched is arithmetic** — deterministic, unit-testable,
zero model calls, and it makes an existing number less wrong. Best value in the whole request.

**3. The "why" half is the opposite: model-shaped, and nearly useless to the genre scorer.**
"Boring", "repetitive", "didn't like the characters" are verdicts on pacing and execution, not on
genre. The only thing a genre scorer can do with "repetitive" is penalise Shounen — the same
wipe-out, now with a justification attached. A *model* can use it ("bails on long-running battle
shounen that repeat arcs"), which is precisely what `TasteProfile.avoids` is for. So the reason
codes should feed the profile and the ranker should not read them directly.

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

# Plan 17 — The back link names where it actually goes · **not scheduled, no PRD needed**

Reported 2026-10-19: *"when I'm in 'recommended' and add something to the library that I forgot,
then click to 'back to library' it keeps me in 'recommended' instead of actually going back to the
library. It should say back to recommended."*

**The behaviour is right and the label is wrong**, which is worth stating in that order: the
control calls `router.back()`, so it returns you to whatever screen you came from, which is what a
back control should do. What is broken is that the words say "library" whatever the destination
is. Four places, all hardcoded:

- `src/components/web/DetailHeroCard.tsx:53` and `:56` — the wide-web "‹ Back to library" link and
  its `accessibilityLabel`.
- `app/series/[id].tsx:121` — `LoadFailure`'s secondary action.
- `app/series/[id].tsx:133` — the "this show isn't in your library" empty state.

**The phone register has the same control with no words at all** (`app/series/[id].tsx:300`, a bare
`arrow-left` `IconButton`), so it cannot lie — but it also carries no `accessibilityLabel`, which
the design critique flagged for the other icon buttons on this screen and which is a one-line fix
to make in the same pass.

**How to know the origin.** Reading the navigator's previous route (`navigation.getState()`) is the
recommendation: no caller has to pass anything, and screens added later get it for free. Passing an
explicit `?from=` param from each caller is the alternative — more predictable, but every entry
point must remember, and a forgotten one silently reverts to the current bug. Either way the map is
small: Library, Discover, For you, Catch up.

**The cold-load case decides the fallback.** Opening `/series/<id>` directly — a shared link, a
web refresh — leaves no history to go back to, so `router.back()` has nothing to do. There the
label should read "Back to library" *and* actually navigate to the Library, which is both the
truthful wording and the only working destination.

**This settles plan 11's open question.** That plan moves this control into the top-right corner
and asked whether it means "back" or "always to the Library". The complaint here is about the
*label*, not the destination — so: back, with wording that names where back goes, and the Library
only when there is no back. **Build plan 17 and plan 11 together**; they are the same control.

---

# Plan 18 — "Auto" does not say what it does · **not scheduled, no PRD needed**

Asked for 2026-10-19: *"instead of 'auto' inside the card of series, it should show 'track by
list' or better wording to be clearer of its behavior"* — the fifth status chip on the Series
Detail screen.

**Two labels, both for `NONE`, and they are not consistent with each other today:**

- `src/theme/statusChipLabels.ts:8` — `NONE: 'Auto'`, the chip in the status column. This is the
  one the request is about.
- `src/domain/statusLabel.ts:133` — `'Auto — from watched seasons'`, the long form written for a
  dialog list.

**The long form is also now wrong, and should be fixed in the same pass.** Status derives from
*both* halves — seasons and movies — since the dual count landed, and a standalone movie derives
from its single movie entry (`CLAUDE.md`'s status-derivation table). "From watched seasons" names
one half. Something like "from what you've ticked" covers both without getting longer.

**The constraint on the short one is width, not meaning.** The chip row is five chips on a phone
("Plan · Watching · Dropped · Forgot · Auto") where the wide-web register has five full-width
buttons with room to spare. "Track by list" is three times the length of "Auto" and the phone row
is where it has to survive — check that register first, not the one in the screenshot. Candidates
worth seeing side by side at phone width: **Track by list**, **From seasons**, **From my ticks**,
**Follow list**. The word to avoid is "Auto" alone, which names the mechanism and not the
behaviour.

Whatever is chosen, the two constants above should agree — the chip being the short form of the
same sentence, not a different one. No PRD: wording, in two string constants.
