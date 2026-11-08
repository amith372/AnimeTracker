# PRD 7 — Say how far you got, and why you stopped

**Status:** **SIGNED OFF in full, 2026-10-19**, written the same day. **q1 answered C**; **q2–q8
answered as recommended**; **§4's `series.drop_reason` approved as specified**, which is the
explicit data-model sign-off `CLAUDE.md` requires. All seven steps in §8 are buildable, in order;
**steps 1–4 landed 2026-10-19 and step 5 on 2026-10-20** (step 1 confirmed, the rest's checks
outstanding), so the next one to build is **step 6** — scaling the dropped penalty, which is pure
and needs no schema and no model. **No migration is owed**: the eighteenth is pushed and
`series.drop_reason` is live, so step 5 needed none and steps 6 and 7 need none either.
One decision was taken during step 5 that is not in §3/§6 above — a one-entry dropped show gets
the reason chips — and it is recorded in step 5's own section.
**Plan reference:** `build_plan.md` plans **10, 12, 14 and 16**, with **plan 15** a requirement on
the picker rather than separate work — the grouping item 5 of the scheduled order calls for. The
four plan sections stay in `build_plan.md` until their last step lands; on any conflict this file
wins and that file is corrected.

---

## 1. Problem

Four requests from 2026-10-19, and one missing control behind all of them: **the app has no way to
say how far through a show you got, except by hand, one entry at a time, from the Detail screen.**

- **Plan 10 — the drop round trip.** `AddSeriesDialog` offers five statuses. Picking **Dropped**
  writes `manualStatus = 'DROPPED'` and nothing else: `applyAddChoice` (`src/domain/addChoice.ts`)
  only touches entries for the `WATCHED` pseudo-choice. So a show you dropped three seasons in
  records zero watched seasons, and recording them costs five navigations — leave the dialog, open
  the Library, find the show, open Detail, tick — to say something the user knew at the moment they
  pressed the button.
- **Plan 12 — no way to say "partly".** `WATCHED` deliberately marks **season 1 only**, and
  `addChoice.ts`'s comment gives the reason: season 1 is all that is safe to assume from "I've seen
  this show". That reasoning is sound *only while there is no other way to say it* — which is what
  the request supplies.
- **Plan 14 — "mark all" asked for in a fourth place.** `prd/5-reconcile-at-scale.md` §8 step 4
  already built the bulk write for the review surface; plan 12 wants it for `WATCHED`; plan 10
  wants it for a dropped show; the request asks for it on the Library and in the Add flow.
- **Plan 16 — the verdict is recorded as one bit.** `DroppedProfileSource` is `{ genres }` and
  `DROPPED_GENRE_WEIGHT` is flat at 1.0, so bailing after one episode and bailing after three
  seasons are the same row. Black Clover at episode 60 of 170 is strong evidence *for* the genre and
  a verdict against the show, and today only the verdict registers — as a full −1.0 against Shounen
  and Action, which is the "Shounen wipe-out" that constant's own comment warns about.

### Three things found while writing this, which change what it costs

1. **"Where did you drop" needs no new column.** At *season* granularity the answer is already in
   the data: tick seasons 1–3, set Dropped, and "bailed during season 4" is the first unresolved
   entry. `entryProgress` and the Progress Meter read entries rather than status, so a dropped show
   would draw its real progress on the Library row, the Detail counter and the public share page
   the moment the ticks exist. The only genuinely new column in this whole PRD is the **reason
   code**. Plan 16's item 1 priced "where" as the single biggest cost in the request; at season
   granularity it is free.
2. **Plan 14's bulk write exists twice over, and the two halves are both needed.**
   `markAllEntriesWatched(seriesId)` (`AnimeRepository.ts:237`) is one statement with one
   optimistic update, and it reads the *cached library* — so it cannot serve the Add dialog, whose
   series is not in the library and whose entries have no ids yet. The pure half,
   `entriesToMarkWatched` (`src/domain/series.ts:129`), is already generic
   (`<T extends { watchState: WatchState }>`) and takes `ReconcileEntry[]` unchanged. So plan 14 is
   wiring two existing functions to two new buttons, not a fifth hand-built copy.
3. **`isRecommendationSource` is one predicate doing two jobs**, which is a trap for §7 q1.
   `getCatchUpEntries` (`recommendations.ts:36`) and the For-you seed pool
   (`RecommendationRepository.ts:111`) both filter on it, and it takes only `WATCHED` and
   `WATCHED_PARTIAL`. So a show manually marked **Currently watching** is in neither list — it
   never appears in Catch up, which is arguably wrong today for every such show, and "fix it by
   adding `CURRENTLY_WATCHING`" would silently change what seeds For-you. Two predicates, or
   neither. Out of scope here; recorded in §9.

## 2. Success criteria

1. Adding a show you are partway through records **how far** in the same dialog, with no Library
   round trip and no second visit to the Detail screen.
2. **Dropping** a show — in the Add dialog *or* on the Detail screen — offers the same two things
   in the same component: how far you got, and why you stopped.
3. Marking a multi-season show fully watched costs **one action**, from every surface that offers
   it, and the four surfaces share one definition of "all".
4. "All" **never overwrites a `WONT_WATCH` mark**, and never silently leaves the films behind.
5. A dropped show's **row tells the truth**: its meter and counter show the seasons actually seen.
6. The ranker's penalty for a dropped show **scales with how little was watched**, and the
   existing guarantee that a tag the user has watched anything in can be neutralised but never
   inverted **still holds by construction**, not by luck.
7. A reason code is a **fixed enum, never free text**, and nothing that changes during ordinary
   watching enters the taste fingerprint.
8. Every new expected test figure is **derived on paper from the inputs**, per `CLAUDE.md`.

## 3. Proposed direction

**One component, four callers.** A shared entry picker — the list of a series' seasons and movies
with a tick per row and a "Mark all" at the top — used by:

| Surface | Picker | Reason chips |
|---|---|---|
| `AddSeriesDialog` step 2 (Discover, Recommendations, Preview) | yes | Dropped only |
| Detail's **Dropped** status chip | yes | yes |
| Detail's SEASONS & MOVIES header | "Mark all" only | no |
| `app/reconcile.tsx` | **already has its own** — not retrofitted (§4) | no |

**The ask-then-write rule, which differs by surface and is the one thing to get right:**

- **In the Add dialog, ask then write.** Nothing is in the library until Add, so the picker is a
  genuine second step and the write is one `add_series` call carrying the ticks.
- **On Detail, write first then ask.** Tapping **Dropped** sets the status immediately, exactly as
  today, and *then* opens the sheet. Dismissing it leaves the status set. This is what keeps the
  sheet additive: a dialog that could swallow a status change the user already made would be a
  regression on a control that works.

**Two steps in the Add dialog, replacing rather than appending.** Step 2 takes the dialog over —
the status list and the synopsis go away, since both decisions are made by then — so a 12-season
show does not stack a 12-row list under a 4-line blurb inside a 460px `Dialog.ScrollArea`.

**Two rules that keep step 2 off the screen when it has nothing to say:**

- **A single-entry series skips it entirely**, for every choice. A standalone movie or a
  one-season show has nothing to pick, and a great many Discover adds are exactly that.
- **`PLAN` never shows it.** Plan-to-watch means nothing watched by definition; a picker there is a
  contradiction, not a convenience.

**No new status choice.** `ADD_STATUS_CHOICES` stays five. "Watched partially" is not a sixth
status — it is **an existing choice plus ticks**, and which existing choice is §7 q1. This is the
single biggest scoping decision in the PRD: a sixth choice would be a sixth thing for
`statusLabel.ts`, `statusChipLabels.ts`, the Detail chip row (already five chips wide on a phone),
the share page and the push targets to agree about, in exchange for a state the other five can
already express.

**Plan 15 is built in, not retrofitted.** The picker's rows follow `app/reconcile.tsx`'s `EntryRow`
— a single `Pressable` with a presentational `SquareCheckbox` inside it — and **not** Detail's
three-sibling shape. The reason is recorded in Detail's own comment (`[id].tsx:490`): a
`Pressable` with `accessibilityRole` wrapping a Paper `IconButton` renders a `<button>` inside a
`<button>` on react-native-web and logged a `validateDOMNesting` error on every Detail screen. The
picker row has no skip control inside it, so reconcile's shape is available here and Detail's is
not. That also makes it one checkbox to a screen reader rather than two announcing the same entry.

## 4. Scope

**In:**

- A shared entry-picker component under `src/components/`, whole-row targets, with "Mark all".
- `AddSeriesDialog` becomes two-step; `applyAddChoice` takes explicit ticks instead of inventing
  them; `WATCHED` means every entry (§7 q4).
- "Mark all" on the Detail screen's SEASONS & MOVIES header, calling the existing
  `markAllEntriesWatched`.
- A drop sheet on Detail's **Dropped** chip: the picker plus reason chips.
- **One data-model change, which needs explicit approval per `CLAUDE.md`:** `series.drop_reason`,
  nullable `text` with a `check` constraint listing the codes — matching `manual_status`'s own
  shape (`20260807000000_series_schema.sql:24`) rather than a Postgres enum, which would need a
  migration per added value. Its migration must also `create or replace` **`add_series`**, which
  enumerates its columns by name (`20260812000000_direct_postgres.sql:127`) and would otherwise
  drop a reason set at add time on the floor. `service_role` granted alongside `authenticated`, the
  gap that silently broke the monthly sync for three phases
  (`20261015020000_service_role_library_grants.sql`).
- Scaling the dropped-series penalty in `buildTagAffinity` by how little was watched.
- Carrying the reason code and a *bucketed* drop point into `TastePayload` and `tasteFingerprint`.

**Explicitly out:**

- **Episode-level granularity.** No `episodes_watched` column, and nothing in the app stores an
  episode number. This is plan 16's biggest cost, it is avoidable at season granularity (§1),
  **and it is the one field with a compliance problem** (§5). Black Clover records as "dropped
  during season 1 of 1" rather than "episode 60 of 170" — less precise, and the whole of what the
  ranker can act on.
- **Free-text reasons.** A fixed enum is bounded, carries no personal detail, and is what was
  asked for.
- **The ranker reading reason codes directly.** Plan 16's item 3 is right: "boring" and
  "repetitive" are verdicts on pacing, and the only thing a genre scorer can do with them is
  penalise Shounen — the same wipe-out with a justification attached. Reasons feed the *profile*;
  the deterministic ranker never sees them.
- **Backfilling a drop point from MAL** (`list_status.num_episodes_watched`). See §5.
- **Making `DroppedProfileSource` contribute *positively*** for a show watched 5/6 of and then
  dropped. Defensible, a bigger change than scaling a penalty down, and its own step.
- **Fixing `isRecommendationSource`'s two jobs** (§1 item 3) — recorded in §9.
- Plans 11, 13, 15 (as separate work), 17 and 18. **Plan 13 overlaps one surface**: it adds a
  Seasons/Movies toggle to the same SEASONS & MOVIES header this PRD puts "Mark all" on. Build them
  in one pass, or agree that header's layout once and build in either order.
- Retrofitting `app/reconcile.tsx` onto the new picker. Its rows already do the right thing, it has
  two non-tickable cases this picker does not need (`WONT_WATCH`, arc-tracked), and five
  outstanding checks sit on it.

## 5. Constraints

**MAL compliance, read off the agreement rather than recalled** (the standing practice;
https://myanimelist.net/static/apiagreement.html, last modified 2019-08-08). Quoted so the user can
check the reasoning rather than trust it. **Every clause `CLAUDE.md` already cites was re-read and
holds** — §3(a)(ii) really restricts the API rather than MAL Content, §2(b) really does anticipate
public pages, and §4(f) really is about people — so nothing below corrects the project's existing
position.

> **Two corrections, 2026-11-08**, from the end-to-end reading in
> `docs/research/mal-api-agreement.md`. **§3(e) is a 24-hour takedown-*on-request* duty, not a
> "24-hour duty" in the retention sense this section implied** — content removed on MAL must be
> deleted "within 24 hours after a request to do so", which is a different obligation with a
> different trigger. And **the §4(f) quote below is only the clause's second half.** Its first half
> reads: *"Your Applications will not collect or be enabled to collect or otherwise obtain any
> personal information of users **not obtained directly through the API**"* — which points the
> **opposite way** from the qualifier argument this PRD builds on it. The reason-code and
> season-point conclusions below still stand, because a reason the user types about their own
> watching is not "personal information of users" being collected in the sense §4(f)'s first half
> guards; but **the standing lesson that user-typed data is simply unreached by §4(f) is too broad,
> and should be re-read against both halves before it is leaned on again.**

Three clauses decide this PRD:

- **§4(f)** — *"...you agree that you will not sell, transfer or otherwise make available to any
  third parties any user personal information obtained through the API without the Company's
  express written authorization."* This is the clause that decides the payload, and the qualifier
  **"obtained through the API"** is what does the work:
  - A **reason code** is typed by the user into this app and exists nowhere on MAL. Not obtained
    through the API. Not reached by §4(f).
  - A **season-level drop point** is derived from the user's own ticks in our Postgres. Not
    obtained through the API.
  - **An imported `list_status.num_episodes_watched` would be** user personal information obtained
    through the API, and sending it to Groq would be making it available to a third party. **This
    is the reason episode-level progress is out of scope, not merely the cost.** It is also why a
    user-entered episode count would be fine and a backfilled one would not — a distinction too
    easy to lose later, hence the scope line.
  - §4(f) also requires a privacy policy shown and consented to before sign-up. Already satisfied:
    `app/onboarding/privacy.tsx`, `user_library_meta.privacy_consented_at`, and
    `buildTastePayload` throws rather than returning an empty payload without it.
- **§3(a)(vii)** — *"combine or integrate the API with any software, applications, technology,
  services, or materials not expressly authorized by Company in writing"*. Plan 16's review cites
  this for the existing position and the citation holds, though the clause is about integrating
  **the API**, not about MAL Content: we do not hand Groq the API, we hand it strings from our own
  database. Unchanged by this PRD.
- **§3(c)** — *"You may not maintain, store or process any MyAnimeList Content that consists of
  personal information of MyAnimeList users or content generated by such users... on the
  server-side of Your Applications"*. Anime metadata is neither, so `drop_reason` on `series` is
  outside it. Flagged because it is the clause that would bite an episode count hardest, and
  because it is a standing question about the whole Supabase backend rather than anything this PRD
  introduces.
- **Two things the agreement does *not* say, worth recording so they are not re-derived.** There is
  **no clause about machine learning, AI, training or analytics** — the words "machine learning",
  "AI", "artificial intelligence", "training" and "analytics" do not appear in it at all, and
  "data analysis" appears only in the §1(h)/1(i) examples of what counts as commercial. And there
  is **no clause naming subcontractors or processors**: "service provider" appears once, in §4(h),
  about advertising data. So the third-party question is governed by §4(f)'s "user personal
  information obtained through the API" and nothing narrower — which is exactly why the
  user-entered / API-obtained distinction above carries the whole argument.
- **What restricts use of MAL Content, for the record,** since §3(a)(vii) is often read as doing it
  and does not: §3(a)(xii) (no deleting, translating, editing or altering MAL Content without
  written authorisation) and §4(i) (no scraping; obtain MAL Content only through the API — this
  app's guardrail #3). Neither is touched here.

**The taste fingerprint.** `tasteFingerprint` is `rootMalId:bucket` per contributing series, and its
comment states the rule this PRD must not break: progress short of completion is deliberately out,
*because a tick from 3/5 to 4/5 must not cost a model call*. A reason code and a bucketed drop
point change rarely and may go in. **A continuous drop point may not** — it would regenerate the
profile *and* the recommendation list on every tick, which is exactly the "too heavy on the model"
the review was asked about. Bucket it, or leave it out.

**The dropped-weight ceiling, which must survive by construction.** `DROPPED_GENRE_WEIGHT = 1.0`
carries a short proof in its comment: a watched tag's positive term is at least 1 and its drop rate
is strictly below 1, so the result stays strictly above `1 − droppedWeight`, which at 1.0 is 0 —
hence "treat this as a ceiling, tune it down, never up". **Scaling each dropped series' contribution
to at most 1 preserves this automatically**, since it can only shrink the numerator of a rate whose
denominator still counts series. Any formula that can exceed 1 per series breaks the proof.

**`DESIGN.md`.** Reason chips are Chips as specified (md radius, hairline border, Control Blue when
selected). Any status shown in the sheet uses the Status Dot paired with its label, not a new
indicator. **Nothing new may sum the seasons and movies halves** — the picker shows them as the two
groups they are, and "Mark all" reports a count, not a percentage.

**No library wipe.** `__tests__/noLibraryWipe.test.ts` walks every `.ts`/`.tsx` under `src/` and
`app/` and fails on a `.delete()` against `series`/`series_entries` filtered by anything but a
single `id`. Nothing here deletes, but the picker's "untick everything" must be an update, never a
delete-and-reinsert.

**Both registers,** per plan 7 — the phone dialog and the wide-web one are different layouts, and
the Detail screen has two separate blocks for its hero. Every check names both.

**The migration lesson, stated in `build_plan.md` on 2026-10-19:** a migration that adds a column
the client immediately selects is **one deploy, not two**. `drop_reason` enters `SERIES_COLUMNS` in
the same step as its push, or every library read asks Postgres for a column it does not have.

## 6. Edge cases

| Case | Expected |
|---|---|
| Series with one entry | No step 2, any choice. Nothing to pick. |
| `PLAN` chosen | No step 2. |
| `WATCHED` chosen on a 6-season show | Step 2 opens with all six ticked; Add is one more tap. |
| Standalone movie added as `WATCHED` | One entry, so no picker; the movie is marked, which is what `markFirstSeasonWatched` already does for exactly this case. |
| Series with seasons **and** movies | Both groups shown, both tickable, "Mark all" covers both — the dual count is load-bearing. |
| An arc-tracked entry (One Piece) in the picker | Not tickable, labelled why, same as reconcile's row. A direct write is overwritten by the next arc tick. `markAllEntriesWatched` fills the arc set via `fullyWatchedArcKeys`; the Add path has no arc state to fill, so the entry is added `UNWATCHED`. |
| A `WONT_WATCH` entry and "Mark all" on Detail | Untouched. `entriesToMarkWatched` filters to `UNWATCHED` only. |
| "Mark all" with nothing outstanding | Returns 0, makes no round trip, says so. |
| Dropped with **zero** ticks | Valid and must stay valid: "I bailed in the first episode" is the strongest verdict there is, and the sheet must not require a tick to be dismissible. |
| Reason chosen, then status changed away from Dropped | The reason is stale. Clear it, or keep it against a future re-drop? → §7 q6. |
| Reason set on a show with no genres | The profile carries the reason, the ranker has no tag to scale. Harmless. |
| Fewer than `MIN_TASTE_VERDICTS` (5) verdicts | No model call at all, reasons stored and unused. Unchanged. |
| No privacy consent | `buildTastePayload` throws, as today. Reasons never leave. |
| Guest account | Identical. A guest has a real `auth.uid()` and writes like any account. |
| Offline / failed write | Optimistic update rolls back, per the Phase 12 contract. A rolled-back "Mark all" must restore **all** the prior states, which one `optimisticLibraryUpdate` already does. |

## 7. Open questions — **all answered 2026-10-19**

| | Question | Answer |
|---|---|---|
| q1 | Which status does "watched partially" land on? | **C** — the picker appears on every non-`PLAN` choice and sets no status of its own |
| q2 | Does Detail's Dropped chip open the sheet? | **Yes, Dropped only**, write-first-then-ask |
| q3 | Does the picker list movies too? | **Yes**, as two labelled groups |
| q4 | Does `WATCHED` now mean every entry? | **Yes** — reverses `addChoice.ts` and its test |
| q5 | Is "Mark all" confirmed? Any undo? | **Neither** — a Snackbar over a live list |
| q6 | Does a reason survive un-dropping? | **Keep it** — a historical verdict, inert when not dropped |
| q7 | May reason codes reach the model? | **Yes** — step 7 is in |
| q8 | What shape is the drop point in the fingerprint? | **A coarse bucket**, never a live count |
| q9 | Is `series.drop_reason` approved? | **As specified** |

Each question's full reasoning is kept below, because the cost of the answer is the part worth
re-reading when a step is built — not the answer itself, which the table already gives.

**q1 — ANSWERED: C.** The picker appears on every non-`PLAN` choice and never sets a status of its
own. So there is no sixth status, no reversal of what the five mean, and plans 10 and 12 are one
mechanism. The consequence accepted with it: a show the user marks **Currently watching** still
reads "Watching" rather than "Watched 3/6 seasons" and still sits outside Catch up — pre-existing
(§1 item 3), recorded in §9, and not fixed here.

**q1 (the lead question). Which existing status does "watched partially" land on?** The request says
*"then it's in the status of 'watching'"*. Three readings:

- **A — `CURRENTLY_WATCHING`, no new choice.** Literally what was asked. Cost, all from manual
  status winning over derivation: the pill reads "Watching" instead of "Watched 3/6 seasons", so the
  count the user just entered stops being shown; and the show leaves **Catch up**, the one list
  whose job is "what to watch next on it" (§1 item 3 — and note the show is *already* absent from
  Catch up today for anyone who picks Watching, so this is not a new defect, just a newly visible
  one).
- **B — leave `manualStatus` at `NONE`, ticks only.** The pill reads "Watched 3/6 seasons", the
  meter draws it, Catch up keeps it. This is precisely what `WATCHED` already does and for the same
  reason, and it needs no new choice either — but the user never sees the word "watching".
- **C — the picker on *every* non-`PLAN` choice, status untouched.** The user picks whichever status
  is true (Watching, Dropped, Watched-forgot, Watched) and the picker says how far, independently.
  "Watching + 3 of 6 ticked" is the partial state; no sixth status, no reversal, and plans 10 and 12
  become one mechanism rather than two.

**Recommendation: C.** It is the only one of the three that answers plan 10 and plan 12 with the
same control, it honours the request's literal wording (you do end up on "Watching"), and it makes
the status and the progress two independent statements — which is what they already are everywhere
else in the data model. It accepts A's cost, and §9 records the Catch-up consequence as pre-existing
rather than pretending this PRD fixes it.

**q2 — ANSWERED as recommended.** Does the Detail screen's Dropped chip open the sheet?** Plan 10 asks where the picker appears
and notes Detail's chips write immediately, so there may be nothing to fix. But plan 16's request is
*"when someone checks 'Dropped'"*, which for an existing show **is** that chip — and it is the only
place a reason can be set on a show already in the library. **Recommendation: yes, Dropped only**,
under the write-first-then-ask rule in §3; the other four chips keep writing silently. The asymmetry
is the point: Dropped is the only status with something more to say.

**q3 — ANSWERED as recommended.** Does the picker list movies as well as seasons?** **Recommendation: yes, as two labelled
groups.** The dual count is the product's one real idea; a picker that silently covered seasons only
would be the one place it is not, and a dropped show with an unseen film would read as finished on
the movies half.

**q4 — ANSWERED as recommended.** Does `WATCHED` now mean every entry? This reverses `addChoice.ts`'s comment, its behaviour
and `__tests__/addChoice.test.ts` together. **Recommendation: yes** — the comment's own reasoning
("season 1 is the only part that's safe to assume") was a hedge against having no way to say
anything else, and q1/q3 supply that way. Whichever option q1 takes must still allow q4, or the
hedge has no replacement.

**q5 — ANSWERED as recommended.** Is "Mark all" confirmed, and is there an undo?** `markAllEntriesWatched`'s own comment settled
this for reconcile: no confirmation, because a 48-show pass would be 48 dialogs, and what makes it
safe is that the live checkboxes stay on screen. **Recommendation: the same answer on Detail** — no
dialog, a Snackbar reporting "6 marked watched", and the entry list right below it with every box
live. The Add dialog needs neither, since nothing is written until Add.

**q6 — ANSWERED as recommended.** What happens to a reason when the status moves off Dropped?** **Recommendation: keep the row,
do not clear it.** It is a historical verdict, re-dropping is common, and `tasteBucketOf` only reads
a reason for a series currently in the `dropped` bucket — so a stale one is inert rather than wrong.
The alternative (clear on status change) is one more write path on a control that has none today.

**q7 — ANSWERED: yes.** Reason codes and a coarse drop bucket may reach the model, on §5's reading
of §4(f). Step 7 is in. The two obligations that come with the answer: the ranker still never reads
a reason directly (§4), and `__tests__/tasteProfileFunction.test.ts` gains an assertion that **no
episode-count field reaches the payload builder** — the imported `num_episodes_watched` is the one
field §5 finds genuinely barred, so the test is what keeps a later step from reintroducing it.

**q7. May reason codes reach the model?** §5 says §4(f) does not reach a user-authored code, and the
existing payload already carries dropped *titles*. **Recommendation: yes**, with
`__tests__/tasteProfileFunction.test.ts` extended — it asserts `taste-profile` imports no MAL helper
today, and the new assertion is that no field named for an episode count reaches the payload builder.
**This is the one question where a "no" is cheap**: steps 1–6 are unaffected, and step 7 is simply
not built.

**q8 — ANSWERED as recommended.** Which shape does the drop-point bucket take in the fingerprint?** Options: the resolved season
count as-is (changes when the user re-ticks a dropped show — rare, probably fine), a coarse bucket
(none / early / halfway / most), or nothing at all. **Recommendation: the coarse bucket** — it is
what the model can actually use, and it is the version that cannot be made to churn by ordinary
watching.

**q9 — ANSWERED: approved as specified.** `series.drop_reason`, nullable `text` + `check`,
`add_series` replaced in the same migration, `service_role` granted, and pushed in the **same
deploy** as its entry into `SERIES_COLUMNS`. This is the explicit data-model sign-off `CLAUDE.md`
requires, so step 4's migration may be written. **It is the eighteenth migration and only the user
can push it** — and unlike `20261019010000_drop_replace_library.sql`, which removes something
nothing calls and can therefore wait, this one adds a column the client immediately selects, so the
push and the `SERIES_COLUMNS` change are one deploy or the Library breaks.

## 8. Implementation plan

Each step ends with a check the user runs, and each is independently shippable. **Steps 1–3 need no
schema, no migration and no model** — the ordering principle in `build_plan.md`: everything that
works without a model ships and is verified before any model exists. Numbering restarts per this
PRD; `build_plan.md` carries the dates.

**Step 1 — "Mark all" on the Detail screen.** · **built 2026-10-19, check outstanding.** Wires the
existing `markAllEntriesWatched` to a control on the SEASONS & MOVIES header, both registers, with
a Snackbar reporting the count (q5). No new component, no schema. Two things it settled that the
next steps inherit: the phone header is now a **two-row block** (label + button, then the count
above the meter) because a 360px row cannot hold label, count and a button — which is the layout
plan 13's toggle lands into; and Detail's `errorMessage` state became one `message` channel
carrying both failures and the count, since two Snackbars are two Portals over one strip of
screen. *Check:* open a show with several unwatched seasons **and** at least
one `WONT_WATCH` entry; press it once; the counter, the status pill and the meter all move together
and the skipped entry is **still skipped**. Repeat on the phone register. Failure: the skip was
overwritten, the films were left behind, the meter and the counter disagree, or a 6-season show
produced six separate UI jumps.

**Step 2 — the picker, in the Add dialog.** · **built 2026-10-19, check outstanding.** What it
settled, for step 3 and anyone reading `src/components/EntryPicker.tsx`: the picker takes a
**ticked set of MAL ids** rather than a flag per entry, because the Add dialog's ticks exist
nowhere in the data until Add is pressed — a caller on real rows (step 3) passes the set its
entries already imply. Its `PickerEntry` is a structural type satisfied by both `ReconcileEntry`
and `SeriesEntry`, so neither caller converts. `applyAddChoice` now **guards** the arc-tracked
entry itself rather than trusting the picker to have hidden it. And the dialog's buttons moved out
of the `ScrollArea` into `Dialog.Actions` — with a radio list that was a distinction without a
difference, with a 12-season picker above them it is what keeps **Add** on screen. One thing worth
not rediscovering: a test fixture must not use MAL id **21**, which is One Piece's real id, or the
arc guard silently leaves that entry unwatched.

The original specification: the shared component (whole-row targets per plan 15),
the two-step dialog, `applyAddChoice` taking explicit ticks, `WATCHED` meaning all (q4), the
single-entry and `PLAN` skips, "Mark all" inside the picker via `entriesToMarkWatched`. Rewrites
`__tests__/addChoice.test.ts`; every expected figure derived on paper. *Check:* from Discover, add a
6-season show as **Watched** → it reads 6/6 with no second visit; add another with whichever status
q1 picks and 3 seasons ticked → the row reads 3/6 and the meter draws it; add a standalone movie →
**no second step at all**; tap a row anywhere but the box and it ticks. Both registers. Failure: the
dialog grows past the fold on a phone, a single-entry show shows an empty picker, or the Add button
becomes unreachable.

**Step 3 — the drop sheet on Detail, progress half only.** · **built 2026-10-19, check
outstanding.** Detail's **Dropped** chip writes the status, then opens the picker (q2). Dismiss
leaves the status set. What it settled, for step 5 and anyone reading
`src/components/DropSheet.tsx`:

- **The sheet holds no state, and every tick is its own write.** That is what makes dismissal
  harmless rather than a cancel — there is nothing pending to lose — and it is why the ticked set
  is read off the live library (`watchState === 'WATCHED'`) rather than copied into the sheet. The
  picker already took a *set of MAL ids* for the Add dialog's sake (step 2), and real rows imply
  one, so neither caller converts. Step 5's reason chips land in the same component.
- **Both registers share one sheet**, built once beside `removeConfirmDialog` and rendered in both
  branches, and both chip rows now go through one `onPickStatus`. Mounted before the Snackbar in
  both, so "Mark all"'s count lands on top of the sheet rather than behind it.
- **The sheet says out loud that the ticks do not move the status** (plan 10's own requirement). A
  manual status wins over derivation, so three ticks under a pill that stays "Dropped" reads as a
  bug unless the dialog says it is the design — and the same sentence is what tells the user
  closing the sheet loses nothing.
- **A one-entry series opens no sheet at all**, through `needsEntryPicker` rather than a second
  copy of the rule — `__tests__/addChoice.test.ts` already pins `('DROPPED', one) === false`,
  which is why this step added no test. Re-tapping an already-dropped show *reopens* the sheet:
  it is the only way back in to correct how far you got, and the repeated status write is
  idempotent.
- **`EntryPicker` gained one optional prop**, `markAllBusy`, because here "Mark all" is a real
  network write (`markAllEntriesWatched`) where the Add dialog's was local state. Its own
  `outstanding === 0` disable counts only *tickable* entries, so on a series whose one outstanding
  entry is arc-tracked the sheet's button is disabled while the Detail header's — which does reach
  it — is not. Nothing is unreachable; worth knowing before reading the two as disagreeing.

*Check:* on a show with 6
seasons, tap **Dropped**, tick 3, dismiss; the pill stays **Dropped** and the meter reads 3/6.
Then tap Dropped and dismiss immediately — the status is still set and nothing is lost. Failure:
dismissing reverts the status, or the ticks move the pill off Dropped.

**Step 4 — the reason column.** · **built and pushed 2026-10-19; the Library half of its check
outstanding.** Migration
adding `series.drop_reason` (nullable `text` + `check`), `create or replace function add_series`
carrying it, `service_role` granted; `SERIES_COLUMNS`, `seriesMapping.ts` and the `Series` type in
the **same** step as the push. What it settled, for step 5 and anyone reading
`src/domain/dropReason.ts`:

- **Six codes, settled with the user because the PRD never enumerated them** and a `check`
  constraint makes a seventh another migration: the four from plan 16's request — `BORING`,
  `REPETITIVE`, `STORY`, `CHARACTERS` — plus `TOO_LONG` and `LOST_INTEREST`. The first of those two
  is what the request's own example actually describes ("60 episodes out of 170") and the one
  verdict a model can act on without touching genre at all; the second is the honest common case
  that is *no verdict on the show*, and without it people pick `BORING` for it and `BORING` stops
  meaning anything. No `OTHER`: it tells the model nothing and swallows the specific answers beside
  it.
- **The set exists twice and one test holds the copies together.** `DROP_REASONS` is what the chips
  offer and the SQL `check` is what Postgres accepts; a code in one and not the other is a write
  that 400s at the moment of a tap, or a value the `DropReason` type says is impossible.
  `__tests__/dropReason.test.ts` reads the migration and compares — proven to fail by breaking the
  migration (three of its five), per the standing practice.
- **`service_role` is granted on the table and deliberately not on `add_series`.** §4's clause is
  about the table grants — the gap that broke the monthly sync for three phases — and those are
  table-wide, so they already cover a column added later; the migration re-states them anyway. The
  function is `security invoker` and raises without an `auth.uid()`, which is exactly what
  `service_role` is, so granting it execute would advertise a call that cannot work.
- **No constraint ties the column to `manual_status = 'DROPPED'`**, per q6: a reason survives
  un-dropping as a historical verdict, and `tasteBucketOf` only reads one for a series currently in
  the dropped bucket.
- **The public share page already excludes it**, by whitelist rather than by luck
  (`shared-library`'s `LIBRARY_SELECT`). `__tests__/sharedLibraryFunction.test.ts` now says so out
  loud: this is the first `series` column that is a verdict the user typed rather than tracking
  data, and widening that select is a one-line change that looks harmless.

*Check:* `db push` and `migration list` both ran 2026-10-19 — eighteen on both sides, nothing
pending, no drift. **Still owed:** open the Library and confirm it loads, with a show's status pill
and meter unchanged. Failure: the list erroring on an unknown column — which the push should have
made impossible, and is why the half a terminal cannot do still matters.

**Step 5 — the reason chips.** · **built 2026-10-20, check outstanding.** The fixed code set in
`src/components/DropReasonChips.tsx`, rendered in the sheet from step 3 and in the Add dialog's
Dropped path, written by `setSeriesDropReason` on the Detail side and through `add_series` on the
Add side. What it settled:

- **The single-entry rule had to split, and the PRD's own example is why.** §3 and §6 skip step 2
  and the sheet entirely for a one-entry series, which was right while the only question was how
  far you got — one row holds no decision — and wrong the moment there is also a *why*, which is a
  sentence about the whole show. Black Clover, the show plan 16's request was written about, is one
  entry (§9 says so: "season 1 of 1"), so the literal rule would have denied a reason to the
  feature's own example. **Decided with the user 2026-10-20: a one-entry dropped show gets the
  chips with no picker above them.** `needsSecondStep` is the union of `needsEntryPicker` and the
  new `needsDropReason`; the two halves stay separately callable because both surfaces draw them
  separately, and the drop sheet's gate moved from the first to the third.
- **One label per code, not a short form and a long form.** `DROP_REASON_LABELS` is a
  `Record<DropReason, string>`, so a seventh code cannot compile without one. Plan 18 is the bug
  report for the two-form split statuses have, and a reason is only ever a chip.
- **Which choices are *offered* a reason is the dialog's rule, not the domain's.**
  `applyAddChoice` writes a reason through exactly as handed over, including against a non-Dropped
  status, because the column carries no such constraint either (q6) and a guard there would be the
  domain disagreeing with the schema. The dialog's `reasonToSend` is the one place that nulls it,
  so Back-and-change-status cannot leak a verdict onto the wrong show.
- **`drop_reason` was missing from `toSeriesPayload`**, which is the silent half this step's check
  is pointed at: the key is read by `add_series` and was never sent, so a reason would have
  inserted a perfectly correct row with nothing on it, with no error anywhere.
  `__tests__/seriesPayload.test.ts` reads the migration and holds every key the builder sends to
  one the function reads — the direction that is a bug, since three keys the SQL `coalesce`s are
  deliberately not sent. Proven by sending `dropReason` instead: three of its tests fail.

*Check:* drop a show with the
reason "boring", relaunch the app, reopen it — the reason is still selected; add a *new* show as
Dropped with a reason and confirm it survived the insert too (that is the `add_series` half, and the
one most likely to be silently dropped). Then a **one-season show or a standalone movie** marked
Dropped: the sheet opens with the chips and **no** "how far did you get?" list above them. Tap the
selected chip again and confirm it clears. Both registers.

**Step 6 — scale the dropped penalty.** · **done 2026-10-20, checked the same day.** The weight is
`droppedPenaltyWeight` in `src/domain/recommendations.ts`: `1 - resolved/(total + 1)`, chosen with
the user on 2026-10-20 from three candidate curves (linear, concave, convex) over the same range.
What it settled:

- **The `+ 1` is the drop itself** — the one thing that is never resolved — and it is what makes
  the `(0, 1]` range hold *by construction* rather than by a clamp. Three things fall out of it
  with no special case anywhere: a series whose every entry is resolved still weighs `1/(n+1)`, so
  a drop can be made cheap but **never erased** (and a manual `DROPPED` over a fully-ticked show is
  legal — q6 ties nothing); a series with nothing resolved weighs exactly 1, which is the flat
  count this replaced, so the strongest verdict is bit-for-bit unchanged; and the denominator is at
  least 1, so the unreachable entry-less series divides fine.
- **The numerator sums weights, the denominator still counts series** — two maps in
  `buildTagAffinity`, not one, and this is the whole of §5's ceiling argument. Summing the weights
  into the denominator as well puts a half-watched drop's smaller penalty over a smaller base, so
  the rate barely moves: the scaling would compute and then cancel itself. `'the rate's denominator
  still counts series, not weights'` is the test that pins it, and it fails with a figure (7/9
  against 6/7) rather than by crashing.
- **The ceiling comment is now the proof in four numbered steps**, because the numerator stopped
  being a count and the old one-sentence version was no longer checkable. Step 3 (`p <= d`, so
  `dropRate < 1` whenever `w >= 1`) is the load-bearing one, and it is why the scaling needed no
  retuning of `DROPPED_GENRE_WEIGHT`.
- **`entries` is required on both dropped-source interfaces, not optional.** An optional field
  defaulting to "no progress" would have been the old behaviour returning silently on any caller
  that forgot it — the same silent-key failure step 5 found in `toSeriesPayload`. Required means
  `tsc` named the one production call site and every test fixture.
- **Progress is read through `isResolved`**, so a `WONT_WATCH` season counts as progress here
  exactly as it counted on the meter the user was looking at when they dropped the show.
- The existing dropped fixtures became `bailed(...)` (no entries, weight 1), which is why **not
  one** of the 81 pre-existing figures in that file moved. Both wrong implementations were run to
  prove the 11 new cases: a flat weight fails all 11 and nothing else; weights in the denominator
  fails the 7 affinity cases.

*Check:* ran and confirmed 2026-10-20 — `npx jest`, 499 tests, 37 suites.

**Step 7 — reasons into the profile.** · **built and deployed 2026-10-20, check outstanding.** It
is the one step in the PRD half of which is a prompt, so it needed the `taste-profile` function
redeployed before it could be checked at all; that was done the same day
(`functions deploy taste-profile --use-api`, version confirmed moved in `functions list`). What it
settled:

- **The dropped list stayed `string[]`.** A line is now `"Black Clover (Too long)"` or `"Zulu
  (Boring, dropped early on)"`, composed client-side by `droppedLine`, rather than `dropped`
  becoming `{ title, reason, point }[]`. The reason is the Edge Function's `readPayload` gate:
  three known keys, each an array of strings, every other key rejected before the provider key is
  spent. That gate is the thing actually standing between this app and a third party, and a richer
  wire type would have meant widening it. `__tests__/tasteProfileFunction.test.ts` now asserts the
  gate's narrowness out loud, since "make it an object" is the obvious next change and looks free.
- **The reason is sent as its chip label, not a second prompt-only wording.** One vocabulary per
  code — the rule `DROP_REASON_LABELS` was written under, and plan 18 is the standing bug report
  for what a short form and a long form do to each other.
- **A one-entry dropped show sends its reason and no how-far clause**, through `dropPointBucket`
  returning null below two entries. This is step 5's split rule applied one layer on: a single row
  holds no decision about how far, so claiming "nothing finished" for Black Clover would tell the
  model something false about the feature's own example — the 60 episodes are real, the app just
  cannot see them (§9).
- **The buckets are thirds, compared in integers** (`resolved * 3 <= total`), not a float fraction,
  so 1-of-3 and 4-of-6 land on the same side of a boundary every time rather than on whichever side
  binary rounding puts them. `none` is its own bucket rather than the bottom of `early`, because
  "I bailed in the first episode" is a different statement from "I watched one season of six".
- **The fingerprint is `v2:` and each dropped segment grew two slots** — `1002:dropped:BORING:early`,
  each `-` when absent. Every stored profile therefore reads stale once, which is what the version
  prefix exists for; the cost is one press of a button the user owns. q8's bucket is what makes
  this safe: on a dropped six-season show, ticks 1 and 2 are both `early` and cost nothing, and
  only the third crosses a boundary. A live resolved count in here would have been the "too heavy
  on the model" the review was asked about, and the test that pins it fails with a figure.
- **q6's "keep the reason when a show is un-dropped" is inert in both places**, asserted
  separately: the payload reads a reason only for a series currently in the dropped bucket, and so
  does the fingerprint — otherwise un-dropping a show would leave a profile permanently stale
  against a field nothing sends.
- **q7's two obligations both have tests now**, not just the one the step named. No episode-count
  field is read by the function or the payload builder (asserted as a property *read*, not as the
  bare name, because `tasteProfile.ts` names `num_episodes_watched` on purpose in the comment
  explaining why it is barred — a substring check would be satisfied by deleting the explanation).
  And `src/domain/recommendations.ts` names no reason at all, which is §4's "the ranker never reads
  one directly".
- Twenty new tests, every figure derived on paper. Four wrong implementations were run to prove
  them: dropping the single-entry guard fails 3; a live resolved count in the fingerprint fails 15,
  the tick-costs-nothing case among them; annotating every bucket rather than only `dropped` fails
  q6's inertness case; widening the payload gate fails the narrowness case.

*Check:* the deploy half is **done** — `functions deploy taste-profile --use-api`, version
confirmed moved, 2026-10-20. It had to come first because the payload change is client-side and
live immediately while the prompt that reads it is server-side, and the old prompt said "You are
given only titles", which the annotated lines contradict. What remains: with ≥5 verdicts
and a couple of reasons set, regenerate the profile and confirm `avoids` reflects them — it should
name the *shape* of what gets bailed on ("long-running series that repeat themselves") rather than
the genre it sat in. Then tick one entry on an unrelated, undropped show and confirm the card does
**not** say the profile is out of date; then tick a third entry on a dropped six-season show and
confirm it does. That pair is the whole "too heavy on the model" question, and a screen is the only
place it can be answered. Failure: `avoids` reading as a genre list, a reason from a show that is
no longer dropped turning up in the profile, or the staleness notice appearing on an ordinary tick.

## 9. What this does not solve

- **Episode-level precision.** "Dropped during season 1 of 1" is what Black Clover records, not
  "episode 60 of 170". Out by cost *and* by §5's reading of §4(f). Revisiting it means a
  user-entered count — never an imported one.
- **`isRecommendationSource` doing two jobs** (§1 item 3): a manually-marked **Currently watching**
  show appears in neither Catch up nor the For-you seed pool. Pre-existing, made more visible by q1
  option A or C, and a one-line "fix" would change what seeds For-you. Two predicates, its own
  piece of work.
- **A heavily-watched drop contributing positively** to its genres rather than merely weakly
  negatively. Step 6 only shrinks a penalty.
- **`buildGenreAffinity`'s positive half still cancels tag frequency** rather than correcting for
  it (already in `build_plan.md`'s "What is still owed"). Untouched.
- **`groupIntoSeries` dropping `ova`/`ona`/`special`/`music`** means some entries never reach the
  picker at all. Untouched.
- **Plan 13's toggle** on the same Detail header (§4). Coordination, not a blocker.
